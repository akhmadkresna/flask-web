// Engine: seekable keyframe Timeline, 3D Stage, and Player (play / pause / scrub).
// A Timeline is a pure function of time t, so scrubbing and replaying always look identical.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const bounce = (t) => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375; return n * (t -= 2.625 / d) * t + 0.984375; };
export const ease = {
  linear: (t) => t, in: (t) => t * t, out: (t) => 1 - (1 - t) ** 2, inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
  outBack: (t) => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2, bounce,
  outElastic: (t) => (t === 0 || t === 1 ? t : 2 ** (-10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI / 3)) + 1),
  arc: (t) => Math.sin(Math.PI * t), inCubic: (t) => t * t * t,
};

const ids = new WeakMap(); let idN = 0;
const idOf = (o) => { if (!ids.has(o)) ids.set(o, ++idN); return ids.get(o); };

export class Timeline {
  constructor() {
    this.groups = new Map(); this.steps = new Map(); this.fns = []; this.events = []; this.captions = []; this.actors = [];
    this.voiceCast = null; this.voiceClips = null; this.voiceCues = []; this.wanted = new Map();   // voice-over, see voice.js
    this.voices = {}; this.subjects = []; this.shakes = []; this.duration = 60; this.musicTracks = []; this.title = '';
    this.camPos = new THREE.Vector3(0, 12, 40); this.camLook = new THREE.Vector3(0, 4, 0); this.camFov = { v: 35 };
    this.bg = { color: new THREE.Color(0x9fd4ff) }; // scene background/fog colour, tweenable
    this.bgKeys = [];
  }
  // generic tween of obj[prop][axis] (or obj[axis] when prop is null)
  tween(obj, prop, to, start, dur = 0.5, ez = 'inOut') {
    const holder = prop ? obj[prop] : obj;
    for (const axis of Object.keys(to)) {
      const key = `${idOf(obj)}|${prop}|${axis}`;
      let g = this.groups.get(key);
      if (!g) { g = { holder, axis, init: holder[axis], tracks: [] }; this.groups.set(key, g); }
      const tr = g.tracks, last = tr[tr.length - 1];
      tr.push({ start, dur, from: last ? last.to : g.init, to: to[axis], ez: typeof ez === 'function' ? ez : ease[ez] });
      if (last && start < last.start - 1e-6) { // inserted out of order: keep tracks sorted and re-chain every 'from'
        tr.sort((a, b) => a.start - b.start); tr.forEach((q, i) => { q.from = i ? tr[i - 1].to : g.init; });
      }
    }
    return this;
  }
  move(o, to, s, d, e) { return this.tween(o, 'position', to, s, d, e); }
  turn(o, to, s, d, e) { return this.tween(o, 'rotation', to, s, d, e); }
  size(o, to, s, d, e) { return this.tween(o, 'scale', to, s, d, e); }
  // step (instant) property: visible, etc.
  step(obj, prop, value, start) {
    const key = `${idOf(obj)}|${prop}`; let g = this.steps.get(key);
    if (!g) { g = { obj, prop, init: obj[prop], list: [] }; this.steps.set(key, g); }
    g.list.push({ start, value }); return this;
  }
  show(o, t) { return this.step(o, 'visible', true, t); }
  hide(o, t) { return this.step(o, 'visible', false, t); }
  // building-block "pop in": object is hidden, then springs to its current scale
  pop(o, start, dur = 0.4, sfx = true) {
    const s = o.scale.clone(); o.visible = false; o.scale.setScalar(0.001);
    this.step(o, 'visible', true, start); this.tween(o, 'scale', { x: s.x, y: s.y, z: s.z }, start, dur, 'outBack');
    if (sfx) this.sfx('pop', start); return this;
  }
  // value of the last-queued tween (the "pen"): lets us compute headings
  // target value of the last tween that has started by time t (what the object is heading to / resting at)
  penAt(obj, prop, axis, t) {
    const g = this.groups.get(`${idOf(obj)}|${prop}|${axis}`); if (!g) return obj[prop][axis];
    let v = g.init; for (const q of g.tracks) if (q.start <= t + 1e-6) v = q.to; return v;
  }
  // start time of the latest tween on that value that begins at or before t (-Infinity if none)
  lastStart(obj, prop, axis, t) {
    const g = this.groups.get(`${idOf(obj)}|${prop}|${axis}`); if (!g) return -Infinity;
    let r = -Infinity; for (const q of g.tracks) if (q.start <= t + 1e-6) r = Math.max(r, q.start); return r;
  }
  // time the latest tween that begins at or before t finishes (-Infinity if none)
  lastEnd(obj, prop, axis, t) {
    const g = this.groups.get(`${idOf(obj)}|${prop}|${axis}`); if (!g) return -Infinity;
    let r = -Infinity; for (const q of g.tracks) if (q.start <= t + 1e-6) r = Math.max(r, q.start + q.dur); return r;
  }
  pen(obj, prop, axis) { const g = this.groups.get(`${idOf(obj)}|${prop}|${axis}`); return g ? g.tracks[g.tracks.length - 1]?.to ?? g.init : obj[prop][axis]; }

  cast(actor, name) { if (!this.actors.includes(actor)) this.actors.push(actor); if (name) actor.name = name; return actor; }
  act(actor, type, start, end, o) { this.cast(actor); actor.userData.windows.push({ type, start, end, o }); return this; }
  // face a direction (yaw) at time t, taking the short way round
  face(actor, yaw, t, dur = 0.25) {
    let cur = this.penAt(actor, 'rotation', 'y', t); let d = ((yaw - cur + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    return this.turn(actor, { y: cur + d }, t, dur, 'out');
  }
  lookAt(actor, x, z, t, dur = 0.25) { return this.face(actor, Math.atan2(x - this.penAt(actor, 'position', 'x', t), z - this.penAt(actor, 'position', 'z', t)), t, dur); }
  walk(actor, x, z, start, dur, { run = false, y = null, kind = null } = {}) {
    const px = this.penAt(actor, 'position', 'x', start), pz = this.penAt(actor, 'position', 'z', start);
    if (Math.hypot(x - px, z - pz) > 0.01) this.face(actor, Math.atan2(x - px, z - pz), Math.max(0, start - 0.2), 0.2);
    this.move(actor, { x, z, ...(y != null ? { y } : {}) }, start, dur, 'linear');
    return this.act(actor, kind || (run ? 'run' : 'walk'), start, start + dur);
  }
  // per-frame callback; u = 0..1 progress (clamped), lt = seconds since start
  fn(start, dur, cb) { this.fns.push({ start, dur, cb }); return this; }
  sfx(name, t, o) { this.events.push({ t, name, o }); return this; }
  say(who, text, start, dur = 2.5) { this.captions.push({ who, text, start, end: start + dur }); return this; }
  cam(pos, look, start, dur = 1.5, ez = 'inOut', fov = null) {
    this.tween(this.camPos, null, { x: pos[0], y: pos[1], z: pos[2] }, start, dur, ez);
    this.tween(this.camLook, null, { x: look[0], y: look[1], z: look[2] }, start, dur, ez);
    if (fov) this.tween(this.camFov, null, { v: fov }, start, dur, ez);
    return this;
  }
  cut(pos, look, t, fov = null) { return this.cam(pos, look, t, 0, 'linear', fov); }
  shake(start, dur, amp = 0.4) { this.shakes.push({ start, end: start + dur, amp }); return this; }
  sky(hex, start, dur = 1) {
    const c = new THREE.Color(hex), last = this.bgKeys[this.bgKeys.length - 1]?.c ?? this.bg.color.clone();
    this.bgKeys.push({ start, dur, from: last.clone(), c }); return this;
  }

  apply(t) {
    for (const g of this.groups.values()) {
      const tr = g.tracks; let v = tr[0].from;
      for (let k = tr.length - 1; k >= 0; k--) if (tr[k].start <= t) { const q = tr[k]; const u = q.dur <= 0 ? 1 : Math.min(1, (t - q.start) / q.dur); v = q.from + (q.to - q.from) * q.ez(u); break; }
      g.holder[g.axis] = v;
    }
    for (const g of this.steps.values()) {
      let v = g.init; for (const s of g.list) if (s.start <= t) v = s.value;
      g.obj[g.prop] = v;
    }
    for (const f of this.fns) f.cb(f.dur <= 0 ? (t >= f.start ? 1 : 0) : Math.min(1, Math.max(0, (t - f.start) / f.dur)), t - f.start, t);
    for (const a of this.actors) a.userData.pose?.(t);
    if (this.bgKeys.length) {
      let c = this.bgKeys[0].from; for (const k of this.bgKeys) if (k.start <= t) c = k.from.clone().lerp(k.c, k.dur <= 0 ? 1 : Math.min(1, (t - k.start) / k.dur));
      this.bg.color.copy(c);
    }
  }
  // music can change per chapter: musicAt(t, config) — null config = silence
  musicAt(t, cfg) { this.musicTracks.push({ t, cfg }); return this; }
  musicFor(t) { let m = null; for (const k of this.musicTracks) if (k.t <= t) m = k; return m; }
  // Pacing report: captions must be readable (chars/sec) and never leave a long caption-free gap.
  pacing({ maxCps = 14, maxGap = 4.5 } = {}) {
    const caps = [...this.captions].sort((a, b) => a.start - b.start), issues = [];
    let cover = 0, chars = 0, worstGap = 0, secs = 0;
    for (const c of caps) {
      const d = c.end - c.start, cps = c.text.length / d; chars += c.text.length; secs += d;
      if (cps > maxCps) issues.push({ type: 'too-fast', at: +c.start.toFixed(1), cps: +cps.toFixed(1), text: c.text });
      if (c.start < cover - 0.01) issues.push({ type: 'overlap', at: +c.start.toFixed(1), text: c.text });
      if (c.start - cover > maxGap) issues.push({ type: 'gap', from: +cover.toFixed(1), to: +c.start.toFixed(1), len: +(c.start - cover).toFixed(1) });
      worstGap = Math.max(worstGap, c.start - cover); cover = Math.max(cover, c.end);
    }
    if (this.duration - cover > maxGap) issues.push({ type: 'gap', from: +cover.toFixed(1), to: +this.duration.toFixed(1), len: +(this.duration - cover).toFixed(1) });
    return { duration: +this.duration.toFixed(1), captions: caps.length, avgCps: +(chars / secs).toFixed(1), worstGap: +worstGap.toFixed(1), issues };
  }
  caption(t) { return this.captions.find((c) => t >= c.start && t < c.end) || null; }
  shakeAt(t) { let a = 0; for (const s of this.shakes) if (t >= s.start && t < s.end) { const u = (t - s.start) / (s.end - s.start); a = Math.max(a, s.amp * (1 - u)); } return a; }
}

export class Stage {
  constructor(canvas) {
    this.canvas = canvas;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.outputColorSpace = THREE.SRGBColorSpace;
    this.scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(r);
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; this.scene.environmentIntensity = 0.55;
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x8a9bb0, 0.55); this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xfff1dc, 2.6); this.sun.position.set(-30, 50, 30);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.04;
    const sc = this.sun.shadow.camera; sc.left = -50; sc.right = 50; sc.top = 50; sc.bottom = -50; sc.near = 1; sc.far = 220;
    this.scene.add(this.sun, this.sun.target); this.sunOffset = this.sun.position.clone();
    this.camera = new THREE.PerspectiveCamera(35, 16 / 9, 0.5, 700);
    this.scene.background = new THREE.Color(0x9fd4ff); this.scene.fog = new THREE.Fog(0x9fd4ff, 90, 260);
    this.resize();
  }
  resize() {
    const p = this.canvas.parentElement, w = p.clientWidth || 1280, h = p.clientHeight || 720;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
  }
  render(tl, t) {
    const c = this.camera, sh = tl.shakeAt(t);
    c.position.copy(tl.camPos); if (sh) c.position.add(new THREE.Vector3(Math.sin(t * 61) * sh, Math.sin(t * 47 + 1) * sh, Math.sin(t * 53 + 2) * sh * 0.5));
    c.lookAt(tl.camLook); if (c.fov !== tl.camFov.v) { c.fov = tl.camFov.v; c.updateProjectionMatrix(); }
    this.sun.target.position.copy(tl.camLook); this.sun.position.copy(tl.camLook).add(this.sunOffset);
    this.scene.background.copy(tl.bg.color); if (this.scene.fog) this.scene.fog.color.copy(tl.bg.color);
    this.renderer.render(this.scene, c);
  }
}

export class Player extends EventTarget {
  constructor(stage, tl, sound) {
    super(); this.stage = stage; this.tl = tl; this.sound = sound; this.t = 0; this.playing = false; this.afterRender = null; this.alwaysRender = false;
    this._last = performance.now(); this._lastT = 0; this._dirty = true;
    const loop = (now) => { const dt = Math.min(this.tl.voiceCues.length ? 0.25 : 0.05, (now - this._last) / 1000);   // slow devices drop frames instead of falling behind the voices
      this._last = now; this._frame(dt); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  get duration() { return this.tl.duration; }
  _frame(dt) {
    if (this.playing) {
      const prev = this.t; if (this._voiceLate(dt)) dt = 0; this.t = Math.min(this.duration, this.t + dt);
      for (const e of this.tl.events) if (e.t > prev && e.t <= this.t) this.sound.sfx(e.name, e.o);
      if (this.t >= this.duration) { this.playing = false; this.sound.stopMusic(); this.sound.stopVoice(); this.dispatchEvent(new Event('ended')); this.dispatchEvent(new Event('state')); }
      this._syncMusic(false); if (this.playing) this._syncVoice(false); this.dispatchEvent(new Event('time'));
    }
    if (this.playing || this._dirty || this.alwaysRender) {
      this._dirty = false; this.tl.apply(this.t); this.stage.render(this.tl, this.t); this.afterRender?.(this.tl.caption(this.t), this.t);
    }
  }
  render() { this._dirty = true; }
  play() {
    if (this.t >= this.duration - 0.01) this.t = 0;
    this.sound.init(); this.playing = true; this._last = performance.now(); this._syncMusic(true); this._syncVoice(true);
    this.dispatchEvent(new Event('state'));
  }
  _syncMusic(force) {
    const seg = this.tl.musicFor(this.t);
    if (!force && seg === this._seg) return;
    this._seg = seg;
    if (seg?.cfg) this.sound.playMusic(seg.cfg, Math.round((this.t - seg.t) * seg.cfg.bpm / 30)); else this.sound.stopMusic();
  }
  // play the clip that belongs to this moment (joining mid-sentence after a seek or resume) and fetch the next ones
  // a line whose clip is still downloading: hold the story for a moment (4 s at most) rather than lose its first words
  _voiceLate(dt) {
    const c = this.tl.voiceCues.find((q) => q.t > this.t - 0.05 && q.t <= this.t + dt); if (!c || this.sound.voiceReady(c.id)) { this._held = 0; return false; }
    this._held = (this._held || 0) + dt; return this._held < 4;
  }
  _syncVoice(force) {
    const cues = this.tl.voiceCues; if (!cues.length) return;
    const t = this.t, c = cues.find((q) => q.t <= t && t < q.t + q.d) || null;
    if (force || c !== this._cue) { this._cue = c; // a line always starts at its first sound and rings out by itself: cutting it at the exact second clips the last letter
      if (c) this.sound.playVoice(c.id, () => (this.t - c.t < 0.4 ? 0 : this.t - c.t)); else if (force) this.sound.stopVoice(); }
    if (force || Math.abs(t - (this._ahead ?? -99)) > 2) { this._ahead = t; this.sound.wantVoices(cues.filter((q) => q.t + q.d > t - 1 && q.t < t + 25).map((q) => q.id)); }
  }
  pause() { this.playing = false; this.sound.stopMusic(); this.sound.stopVoice(); this.dispatchEvent(new Event('state')); }
  toggle() { this.playing ? this.pause() : this.play(); }
  seek(t) { this.t = Math.max(0, Math.min(this.duration, t)); this._dirty = true; if (this.playing) { this._syncMusic(true); this._syncVoice(true); } this.dispatchEvent(new Event('time')); }
  restart() { this.seek(0); }
}
