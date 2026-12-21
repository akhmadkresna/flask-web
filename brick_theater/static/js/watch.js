import { Stage, Timeline, Player } from './engine.js';
import { Sound } from './audio.js';
import { ReactionRecorder } from './recorder.js';
import { fixDuration, fmt } from './util.js';

const $ = (id) => document.getElementById(id);
const root = document.querySelector('.watchwrap'), slug = root.dataset.slug, title = root.dataset.title;
const stageEl = $('stage'), canvas = $('view');
const sound = new Sound(), rec = new ReactionRecorder();
let player, tl, stage, pendingBlob = null, saved = false, recording = false, endTimer = null;

function showError(html) { $('loading').hidden = true; $('bigplay').hidden = true; const e = $('error'); e.innerHTML = html; e.hidden = false; }

// ---------- boot ----------
try {
  const mod = await import(`./episodes/${slug}.js`);
  stage = new Stage(canvas); tl = new Timeline(); mod.build(stage, tl);
  player = new Player(stage, tl, sound);
} catch (e) {
  console.error(e);
  showError('<h2>😕 This episode could not start</h2><p>Your browser may not support 3D (WebGL). Try an up-to-date Chrome, Edge, Safari or Firefox.</p>');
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
const sync = () => {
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
toggleBtn('sfx', (on) => { sound.init(); sound.setSfx(on); });
const FS = $('player'); const canFS = FS.requestFullscreen || FS.webkitRequestFullscreen;
if (!canFS) $('full').hidden = true;
$('full').onclick = () => (document.fullscreenElement || document.webkitFullscreenElement ? (document.exitFullscreen || document.webkitExitFullscreen).call(document) : (FS.requestFullscreen || FS.webkitRequestFullscreen).call(FS));
document.addEventListener('fullscreenchange', () => { stage.resize(); player.render(); });
addEventListener('keydown', (e) => {
  if (e.target.matches('input[type=text],input:not([type]),textarea')) return;
  if (e.code === 'Space' && !e.target.matches('button,input[type=checkbox]')) { e.preventDefault(); $('pp').click(); }
  else if (e.code === 'ArrowRight') player.seek(player.t + 5); else if (e.code === 'ArrowLeft') player.seek(player.t - 5);
  else if (e.key === 'f') $('full').click();
});
if (root.dataset.next) { const n = $('nextep'); n.hidden = false; n.href = '/watch/' + root.dataset.next; n.textContent = 'Next episode ▶'; }
sync();

// ---------- film my reaction ----------
const hint = $('filmhint'), HINT = hint.textContent;
const setHint = (t, warn) => { hint.textContent = t; hint.classList.toggle('warn', !!warn); };
if (!ReactionRecorder.supported) { $('film').disabled = true; setHint('Filming needs a newer browser (try Chrome, Edge, Firefox or Safari 15+).', true); }
else if (!ReactionRecorder.secure) { $('film').disabled = true; setHint('The camera only works on https:// or localhost. Open this page on the computer running the app, or start it with HTTPS=1 (see README).', true); }

$('film').onchange = async (e) => {
  if (!e.target.checked) { rec.disableCamera(); $('bubble').hidden = true; setHint(HINT); return; }
  setHint('Asking for the camera… tap “Allow”.');
  try {
    await rec.enableCamera($('cam')); $('bubble').hidden = false; $('recdot').hidden = true;
    setHint('Camera ready! Press ▶ — we count 3‑2‑1 and start filming. Laugh loud!');
  } catch (err) {
    e.target.checked = false; console.warn(err);
    setHint(err.name === 'NotAllowedError' ? 'Camera was blocked. Allow camera + microphone for this site in the browser address bar, then try again.' : 'Could not open a camera on this device.', true);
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
  const blob = await rec.stop(); if (!blob || blob.size < 1000) { setHint('Hmm, nothing was recorded. Try again!', true); return; }
  openReview(blob);
}
$('stoprec').onclick = stopRecording;
addEventListener('beforeunload', (e) => { if (recording || (pendingBlob && !saved)) { e.preventDefault(); e.returnValue = ''; } });

// ---------- review / save ----------
const dlg = $('review'), pv = $('preview');
function openReview(blob) {
  pendingBlob = blob; saved = false; $('savemsg').textContent = ''; $('save').disabled = false; $('save').textContent = '💾 Save to My reactions';
  pv.src = URL.createObjectURL(blob); fixDuration(pv);
  const ext = blob.type.includes('mp4') ? 'mp4' : 'webm'; const dl = $('download');
  dl.href = pv.src; dl.download = `brick-theater-reaction.${ext}`;
  dlg.showModal();
}
function closeReview() { pv.pause(); URL.revokeObjectURL(pv.src); pv.removeAttribute('src'); pendingBlob = null; dlg.close(); }
$('discard').onclick = () => { if (saved || confirm('Throw this reaction away?')) closeReview(); };
dlg.addEventListener('cancel', (e) => { if (!saved && !confirm('Throw this reaction away?')) e.preventDefault(); else if (saved) pendingBlob = null; });
$('save').onclick = async () => {
  const fd = new FormData(); const ext = pendingBlob.type.includes('mp4') ? 'mp4' : 'webm';
  fd.append('video', pendingBlob, `reaction.${ext}`); fd.append('episode', slug); fd.append('name', $('who').value);
  $('save').disabled = true; $('savemsg').textContent = 'Saving…';
  try {
    const r = await fetch('/api/reactions', { method: 'POST', body: fd });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || r.statusText);
    saved = true; $('savemsg').innerHTML = 'Saved! 🎉 Find it in <a href="/reactions"><u>My reactions</u></a>.'; $('save').textContent = '✔ Saved';
  } catch (err) { $('save').disabled = false; $('savemsg').textContent = 'Could not save: ' + err.message + ' — you can still download it.'; }
};
