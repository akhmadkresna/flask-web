"""Dev tool: record an episode's voice-over on a Mac with Apple silicon (needs mlx-audio, scipy and ffmpeg).

    node tools/voice_lines.mjs <slug> > lines.json
    python tools/make_voice.py lines.json voices.json static/voice/<slug>

voices.json lives outside the repo: {"Rex": {"ref": "/path/rex.wav"}, "Kak Brik": {"ref": [...], "spell_ref": "/path/a.wav"}, ...}
ZONOS3 copies each reference voice; spelling ("Be, a, el, o, en. Balon!") uses VoxCPM2, which keeps every letter;
a voice with "engine": "vox" uses it for everything (clearer for small children's voices).
"style": "very playful ..." directs a "vox" voice's acting (and the liveliest clear take wins); "deep": 0.68 makes the speaker's body bigger.
Several takes are made per line and the one a speech recogniser understands best, in the right voice, is kept.
Safe to stop and rerun: finished clips are skipped. A 4th argument, a JSON list of clip ids, records just those again and tries harder. The .mp3 files are git-ignored, only the manifest of lengths is committed.
"""
import json, re, shutil, subprocess, sys, tempfile
from pathlib import Path
import mlx.core as mx
import numpy as np
from mlx_audio.audio_io import write
from mlx_audio.stt.utils import load_model
from mlx_audio.tts import load
from scipy.signal import butter, find_peaks, resample_poly, sosfiltfilt

SR = 44100
lines = json.loads(Path(sys.argv[1]).read_text()); cast = json.loads(Path(sys.argv[2]).read_text()); out = Path(sys.argv[3]); out.mkdir(parents=True, exist_ok=True)
state = out / "takes.json"; done = json.loads(state.read_text()) if state.exists() else {}
# a line already recorded for another episode (Kak Brik's and the children's stock phrases) is reused, not recorded again
for other in out.parent.glob("*/takes.json"):
    if other == state: continue
    for k, v in json.loads(other.read_text()).items():
        if k not in done and any(L["id"] == k for L in lines) and (other.parent / f"{k}.mp3").exists(): shutil.copy(other.parent / f"{k}.mp3", out / f"{k}.mp3"); done[k] = v
retry = set(json.loads(Path(sys.argv[4]).read_text())) if len(sys.argv) > 4 else set()
tmp = Path(tempfile.mkdtemp())
zon = load("mlx-community/ZONOS3-Mini"); asr = load_model("mlx-community/whisper-large-v3-turbo-asr-fp16"); vox = None
mx.set_cache_limit(512 * 1024 * 1024)
NUM = {"10": "sepuluh", "1": "satu", "2": "dua", "3": "tiga", "4": "empat", "5": "lima", "6": "enam", "7": "tujuh", "8": "delapan", "9": "sembilan"}
NAMES = dict(zip("abcdefghijklmnopqrstuvwxyz", "a be ce de e ef ge ha i je ka el em en o pe ki er es te u ve we eks ye zet".split()))


def edits(a, b):
    p = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        q = [i]
        for j, cb in enumerate(b, 1): q.append(min(p[j] + 1, q[-1] + 1, p[j - 1] + (ca != cb)))
        p = q
    return p[-1]

def norm(s):
    s = s.lower()
    for k, v in NUM.items(): s = s.replace(k, v)
    s = s.replace("speaker", "spiker").replace("di jei", "dj").replace("enggak", "nggak").replace("pengen", "pengin")
    return re.sub(r"(.)\1+", r"\1", re.sub(r"[^a-z]", "", s))

def hear(x):
    f = tmp / "h.wav"; write(str(f), mx.array(x), SR); return asr.generate(str(f), language="id").text.strip()

def load_audio(f):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)

def embed(x):
    e = np.array(zon.extract_speaker_embedding(mx.array(x))).reshape(-1); return e

def cos(a, b): return float(a @ b / np.linalg.norm(a) / np.linalg.norm(b))

def trim(x):
    m = np.abs(x).max(); i = np.where(np.abs(x) > max(0.008, m * 0.03))[0]
    return x[max(0, i[0] - 1300):i[-1] + 6000] if len(i) else x[:1]

def cut(x):
    """does the voice stop dead at the end, in the middle of a sound? (the engines sometimes end a take too early)"""
    w = int(SR * .03); db = lambda a: 20 * np.log10(np.sqrt((a ** 2).mean()) + 1e-6); e = [db(x[i:i + w]) for i in range(0, len(x) - w, w)]
    return len(e) < 3 or db(x[-w:]) - np.percentile(e, 95) > -24

def first(x):
    """only the first phrase of a short line: the voice sometimes babbles on after a pause"""
    w = int(SR * .02); e = [np.abs(x[i:i + w]).max() for i in range(0, len(x) - w, w)]; top = max(e, default=0); q = 0
    for i, v in enumerate(e):
        q = q + 1 if v < top * .05 else 0
        if q >= 11 and i * .02 > .45: return x[:(i - 6) * w]
    return x

def beats(x):
    """times of the spoken syllables: peaks of the smoothed loudness in the vowel band"""
    y = sosfiltfilt(butter(3, [250, 3000], "band", fs=SR, output="sos"), x); w = int(SR * .01)
    e = np.array([np.sqrt((y[i:i + w] ** 2).mean()) for i in range(0, len(y) - w, w)])
    e = 20 * np.log10(np.convolve(e, np.hanning(7) / np.hanning(7).sum(), "same") + 1e-5)
    p, _ = find_peaks(e, height=e.max() - 22, prominence=2.5, distance=8); return [round(max(0, i * .01 - .07), 2) for i in p]

def syllables(t): return max(1, len(re.findall(r"[aeiou]+", t.lower())))

voices = {}
for name, c in cast.items():
    r = c["ref"] if isinstance(c["ref"], list) else [c["ref"]]; voices[name] = np.mean([embed(load_audio(f)) for f in r], 0)

def zonos(text, name, seed):
    p = zon.generate(text=text, speaker_embedding=voices[name], lang_code="id", seed=seed, speed=cast[name].get("speed", 1.0))
    return np.array(mx.concatenate([q.audio.reshape(-1) for q in p]), np.float32)

def lively(x):
    """how much the pitch moves, in semitones"""
    y = resample_poly(x, 160, 441); v = []
    for i in range(0, len(y) - 640, 320):
        z = y[i:i + 640] - y[i:i + 640].mean(); r = np.correlate(z, z, "full")[639:]
        if r[0] < 640 * 1e-4: continue
        k = 40 + int(np.argmax(r[40:320]))
        if r[k] > .5 * r[0]: v.append(16000 / k)
    return float(min(6, np.std(12 * np.log2(np.array(v) / np.median(v))))) if len(v) > 5 else 0

def deepen(x, k):
    w = tmp / "d.wav"; write(str(w), mx.array(x), SR)
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(w), "-af", f"asetrate={round(SR * k)},aresample={SR},atempo={.95 / k:.4f},bass=g=6:f=105", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)

def spell(text, name, seed):
    global vox
    if vox is None: vox = load("mlx-community/VoxCPM2-8bit")
    mx.random.seed(seed); p = list(vox.generate(text=text, ref_audio=cast[name].get("spell_ref") or cast[name]["ref"], inference_timesteps=cast[name].get("steps", 10), **({"instruct": cast[name]["style"]} if cast[name].get("style") else {})))
    return resample_poly(np.array(mx.concatenate([q.audio.reshape(-1) for q in p]), np.float32), 147, 160).astype(np.float32)

def wanted(text, spelled):
    if not spelled: return [norm(text)]
    names = {v: k for k, v in NAMES.items()}; w = re.findall(r"[a-z]+", text.lower()); a = "".join(names.get(q, q) for q in w)
    return [norm(a), norm(text)]

for n, L in enumerate(lines, 1):
    f = out / f"{L['id']}.mp3"
    if f.exists() and L["id"] in done and L["id"] not in retry: continue
    text, name = L["text"], L["voice"]; spelled = L.get("kind") in ("eja", "suku"); nb = L.get("beats"); best = None
    for seed in range(31, 71) if L["id"] in retry else range(1, 21 if spelled else 11):
        x = trim(spell(text, name, seed) if spelled or cast[name].get("engine") == "vox" else zonos(text, name, seed)); 
        if not spelled and len(re.findall(r"[.!?]+", text)) == 1 and len(text.split()) <= 2: x = first(x)
        sec = len(x) / SR
        if sec < .2: continue
        like = cos(voices[name], embed(x)); life = lively(x) if cast[name].get("style") else 0
        stub = cut(x)
        if cast[name].get("deep"): x = deepen(x, cast[name]["deep"]); sec = len(x) / SR
        h = hear(x); wrong = min(edits(norm(h), w) for w in wanted(text, spelled)); m = beats(x) if spelled else []
        pace = sec / (nb if spelled else syllables(text)); slow = .17 if name == "Narator" and re.match(r"(Bab|Episode) ", text) else .09; odd = 0 if (.3 <= pace <= .5 if spelled else slow <= pace <= .42 + .5 / syllables(text)) else 4
        score = wrong * 3 - like * 10 - life + odd * 3 + 12 * stub + (6 * abs(len(m) - nb) if spelled else 0)
        if best is None or score < best[0]: best = (score, x, wrong, like, sec, m, h, seed, odd, stub)
        ok = wrong <= max(1, len(norm(text)) // 25) and not odd and not stub and (not spelled or (len(m) == nb and like > .6))
        if ok and seed >= (3 if not spelled else 2) and (like > .55 or seed >= 5): break
    _, x, wrong, like, sec, m, h, seed, odd, stub = best; k = int(SR * .03); x = x.copy(); x[-k:] *= np.linspace(1, 0, k)
    w = tmp / "o.wav"; write(str(w), mx.array(x), SR)
    # short clips: measure loudness, then one plain gain (loudnorm would pump and pad)
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(w), "-af", "apad=pad_dur=1,volumedetect,ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    lufs = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1]); gain = float(np.clip(-17 - lufs, -12, 24))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(w), "-af", f"volume={gain:.1f}dB,alimiter=limit=0.8:level=0", "-ac", "1", "-ar", str(SR), "-b:a", "80k", str(f)], check=True)
    done[L["id"]] = {"d": round(sec, 2), **({"m": m} if spelled and len(m) == nb else {}), "voice": name, "text": text, "wrong": wrong, "like": round(like, 2), "heard": h, "seed": seed, "odd": odd, "cut": bool(stub), "beats": len(m)}
    state.write_text(json.dumps(done, ensure_ascii=False, indent=0))
    print(f"{n}/{len(lines)} {name} wrong {wrong} like {like:.2f} {sec:.1f}s take {seed}{' ODD' if odd else ''}{' CUT' if stub else ''}{f' beats {len(m)}/{nb}' if spelled else ''} | {text} | {h}", flush=True)
ids = {L["id"] for L in lines}
man = {k: ({"d": v["d"], "m": v["m"]} if "m" in v else {"d": v["d"]}) for k, v in done.items() if k in ids}
Path(str(out) + ".js").write_text("// lengths (s) and spelling beats of the voice clips - made by tools/make_voice.py\nexport default " + json.dumps(man, separators=(",", ":")).replace("},", "},\n") + ";\n")
print("DONE", len(man), "clips,", round(sum(v["d"] for v in man.values())), "s")
