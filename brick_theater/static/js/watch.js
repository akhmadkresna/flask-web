import { Stage, Timeline, Player } from './engine.js';
import { Sound } from './audio.js';
import { ReactionRecorder } from './recorder.js';
import { fixDuration, fmt } from './util.js';
import { Awake } from './awake.js';

const $ = (id) => document.getElementById(id);
const root = document.querySelector('.watchwrap'), slug = root.dataset.slug, title = root.dataset.title;
const stageEl = $('stage'), canvas = $('view');
const sound = new Sound(), rec = new ReactionRecorder();
let player, tl, stage, pendingBlob = null, saved = false, recording = false, endTimer = null;

function showError(html) { $('loading').hidden = true; $('bigplay').hidden = true; const e = $('error'); e.innerHTML = html; e.hidden = false; }

// ---------- boot ----------
try {
  const mod = await import(`./episodes/${slug}.js`);
  stage = new Stage(canvas); tl = new Timeline();
  try { tl.baked = (await import(`./episodes/${slug}.baked.js`)).default; } catch { /* none yet: the episode audits itself */ }
  if (mod.voiced) try { tl.voiceClips = (await import(`/static/voice/${slug}.js`)).default; sound.voiceBase = `/static/voice/${slug}`; } catch { /* not recorded yet: silent, captions only */ }
  mod.build(stage, tl);
  $('voice').hidden = !tl.voiceCues.length; sound.preloadVoices(tl.voiceCues.filter((q) => q.t < 20).map((q) => q.id));
  player = new Player(stage, tl, sound);
} catch (e) {
  console.error(e);
  showError('<h2>😕 Episode ini tidak bisa dimulai</h2><p>Browser kamu mungkin belum mendukung 3D (WebGL). Coba Chrome, Edge, Safari, atau Firefox versi terbaru.</p>');
  throw e;
}
new ResizeObserver(() => { stage.resize(); player.render(); }).observe(stageEl);
const qT = parseFloat(new URLSearchParams(location.search).get('t'));
if (!Number.isNaN(qT)) player.seek(qT);
player.render();
$('loading').hidden = true; $('bigplay').hidden = false;
window.brick = { player, tl, stage }; // handy for debugging in the console
document.documentElement.dataset.ready = '1';

// ---------- player UI ----------
const awake = new Awake(stageEl);
const sync = () => {
  player.playing || recording ? awake.on() : awake.off(); showControls();
  $('pp').textContent = player.playing ? '❚❚' : '▶';
  if (player.playing) { $('bigplay').hidden = true; $('endcard').hidden = true; }
};
player.addEventListener('state', sync);
player.addEventListener('time', () => {
  $('seek').value = (player.t / player.duration) * 1000;
  $('time').textContent = `${fmt(player.t)} / ${fmt(player.duration)}`;
});
player.dispatchEvent(new Event('time'));
player.addEventListener('ended', () => {
  $('endcard').hidden = false;
  if (recording) endTimer = setTimeout(() => stopRecording(), 3500); // keep filming the end-of-episode reaction
});
player.afterRender = (cap) => {
  const c = $('caption');
  if (cap) { c.hidden = false; const col = tl.voices[cap.who] || '#ffd54a'; c.innerHTML = cap.who ? `<b style="color:${col}">${cap.who}:</b>` : ''; c.append(document.createTextNode(cap.text)); }
  else c.hidden = true;
  if (recording) rec.composite(canvas, cap, tl.voices);
};

// in full screen the buttons lie over the picture and slip away while it plays
let idle = null;
function showControls() { const f = $('player'); f.classList.remove('idle'); clearTimeout(idle); idle = setTimeout(() => { if (player.playing) f.classList.add('idle'); }, 3000); }
for (const e of ['pointermove', 'pointerdown', 'keydown', 'input']) addEventListener(e, showControls);

async function startPlayback() {
  sound.init();
  if ($('film').checked && rec.ready && !recording) return countdownThenFilm();
  $('endcard').hidden = true; player.play();
}
$('bigplay').onclick = startPlayback;
$('pp').onclick = () => (player.playing ? player.pause() : player.t >= player.duration - 0.05 && !recording ? (player.restart(), startPlayback()) : startPlayback());
canvas.onclick = () => $('pp').click();
$('restart').onclick = () => { player.seek(0); $('endcard').hidden = true; if (player.playing) player.play(); };
$('again').onclick = () => { $('endcard').hidden = true; player.seek(0); startPlayback(); };
$('seek').oninput = (e) => { player.seek((e.target.value / 1000) * player.duration); $('endcard').hidden = true; };
const toggleBtn = (id, fn) => { $(id).onclick = () => { const on = !$(id).classList.toggle('on'); fn(!on); }; };
toggleBtn('music', (on) => { sound.init(); sound.setMusic(on); });
toggleBtn('voice', (on) => { sound.init(); sound.setVoice(on); });
toggleBtn('sfx', (on) => { sound.init(); sound.setSfx(on); });
// real full screen where the browser has it; iPhones don't, so there the player fills the whole page instead (turned sideways if the phone is upright)
const FS = $('player'), realFS = () => document.fullscreenElement || document.webkitFullscreenElement;
const fill = (on) => { FS.classList.toggle('full', on); document.documentElement.classList.toggle('nofscroll', on); $('full').textContent = on ? '✕' : '⛶'; $('full').setAttribute('aria-label', on ? 'Keluar dari layar penuh' : 'Layar penuh'); if (on) scrollTo(0, 0); showControls(); stage.resize(); player.render(); };
$('full').onclick = async () => {
  if (realFS()) return (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  if (FS.classList.contains('full')) return fill(false);
  const ask = FS.requestFullscreen || FS.webkitRequestFullscreen;
  try { if (!ask) throw 0; await ask.call(FS); await screen.orientation?.lock?.('landscape').catch(() => {}); } catch { fill(true); }
};
for (const e of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(e, () => fill(!!realFS()));
addEventListener('keydown', (e) => {
  if (e.target.matches('input[type=text],input:not([type]),textarea')) return;
  if (e.code === 'Space' && !e.target.matches('button,input[type=checkbox]')) { e.preventDefault(); $('pp').click(); }
  else if (e.code === 'ArrowRight') player.seek(player.t + 5); else if (e.code === 'ArrowLeft') player.seek(player.t - 5);
  else if (e.key === 'f') $('full').click(); else if (e.key === 'Escape' && FS.classList.contains('full') && !realFS()) fill(false);
});
if (root.dataset.next) { const n = $('nextep'); n.hidden = false; n.href = '/watch/' + root.dataset.next; n.textContent = 'Episode berikutnya ▶'; }
sync();

// ---------- film my reaction ----------
const hint = $('filmhint'), HINT = hint.textContent;
const setHint = (t, warn) => { hint.textContent = t; hint.classList.toggle('warn', !!warn); };
if (!ReactionRecorder.supported) { $('film').disabled = true; setHint('Untuk merekam, butuh browser yang lebih baru (coba Chrome, Edge, Firefox, atau Safari 15+).', true); }
else if (!ReactionRecorder.secure) { $('film').disabled = true; setHint('Kamera hanya bisa dipakai lewat https:// atau localhost. Buka halaman ini di komputer yang menjalankan aplikasi, atau jalankan dengan HTTPS=1 (lihat README).', true); }

$('film').onchange = async (e) => {
  if (!e.target.checked) { rec.disableCamera(); $('bubble').hidden = true; setHint(HINT); return; }
  setHint('Meminta izin kamera… ketuk “Izinkan”.');
  try {
    await rec.enableCamera($('cam')); $('bubble').hidden = false; $('recdot').hidden = true;
    setHint('Kamera siap! Tekan ▶ — kita hitung 3‑2‑1 lalu mulai merekam. Tertawa yang keras, ya!');
  } catch (err) {
    e.target.checked = false; console.warn(err);
    setHint(err.name === 'NotAllowedError' ? 'Kamera diblokir. Izinkan kamera dan mikrofon untuk situs ini di bilah alamat browser, lalu coba lagi.' : 'Tidak bisa membuka kamera di perangkat ini.', true);
  }
};

async function countdownThenFilm() {
  $('bigplay').hidden = true; $('endcard').hidden = true; player.pause(); player.seek(0);
  const c = $('count'); c.hidden = false;
  for (const n of [3, 2, 1]) { c.innerHTML = `<span>${n}</span>`; sound.sfx('countdown'); await new Promise((r) => setTimeout(r, 900)); }
  c.hidden = true; sound.sfx('go');
  rec.start(sound, title); recording = true; player.alwaysRender = true; stageEl.classList.add('recording'); $('recdot').hidden = false;
  $('stoprec').hidden = false; $('film').disabled = true;
  player.play();
}
async function stopRecording() {
  if (!recording) return; clearTimeout(endTimer); recording = false; player.alwaysRender = false; stageEl.classList.remove('recording');
  player.pause(); $('stoprec').hidden = true; $('film').disabled = false; $('recdot').hidden = true;
  const blob = await rec.stop(); if (!blob || blob.size < 1000) { setHint('Hmm, belum ada yang terekam. Coba lagi, ya!', true); return; }
  openReview(blob);
}
$('stoprec').onclick = stopRecording;
addEventListener('beforeunload', (e) => { if (recording || (pendingBlob && !saved)) { e.preventDefault(); e.returnValue = ''; } });

// ---------- review / save ----------
const dlg = $('review'), pv = $('preview');
function openReview(blob) {
  pendingBlob = blob; saved = false; $('savemsg').textContent = ''; $('save').disabled = false; $('save').textContent = '💾 Simpan ke Reaksiku';
  pv.src = URL.createObjectURL(blob); fixDuration(pv);
  const ext = blob.type.includes('mp4') ? 'mp4' : 'webm'; const dl = $('download');
  dl.href = pv.src; dl.download = `reaksi-brick-theater.${ext}`;
  dlg.showModal();
}
function closeReview() { pv.pause(); URL.revokeObjectURL(pv.src); pv.removeAttribute('src'); pendingBlob = null; dlg.close(); }
$('discard').onclick = () => { if (saved || confirm('Buang reaksi ini?')) closeReview(); };
dlg.addEventListener('cancel', (e) => { if (!saved && !confirm('Buang reaksi ini?')) e.preventDefault(); else if (saved) pendingBlob = null; });
$('save').onclick = async () => {
  const fd = new FormData(); const ext = pendingBlob.type.includes('mp4') ? 'mp4' : 'webm';
  fd.append('video', pendingBlob, `reaction.${ext}`); fd.append('episode', slug); fd.append('name', $('who').value);
  $('save').disabled = true; $('savemsg').textContent = 'Menyimpan…';
  try {
    const r = await fetch('/api/reactions', { method: 'POST', body: fd });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || r.statusText);
    saved = true; $('savemsg').innerHTML = 'Tersimpan! 🎉 Lihat di <a href="/reactions"><u>Reaksiku</u></a>.'; $('save').textContent = '✔ Tersimpan';
  } catch (err) { $('save').disabled = false; $('savemsg').textContent = 'Gagal menyimpan: ' + err.message + ' — kamu masih bisa mengunduhnya.'; }
};
