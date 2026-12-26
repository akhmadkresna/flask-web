// Director: write an episode like a script. A cursor (D.t) moves forward as lines are spoken, so
// captions are always on screen long enough to read and there are no accidental silent gaps.
import * as THREE from 'three';
import { MUSIC } from './music.js';
import { toSpoken, clipId } from './voice.js';
import { polish, polishSig, applyBaked } from './polish.js';

// what the stage starts with, so a side trip (like a spelling lesson) can put the lighting back exactly
const STOCK_MOOD = { sun: 0xfff1dc, sunInt: 2.6, sunPos: [-30, 50, 30], hemi: 0.55, env: 0.55, exposure: 1.05 };

export class Director {
  constructor(stage, tl, { cps = 12 } = {}) {
    this.stage = stage; this.tl = tl; this.t = 0; this.cps = cps; this.seen = new Set(); this.loc = null; this.chapters = [];
  }
  // seconds a caption needs on screen: short base + chars at a kid-friendly reading speed
  readTime(text) { return Math.max(1.9, 0.85 + text.length / this.cps); }
  wait(s) { this.t += s; return this; }
  get at() { return this.t; }

  // ---------- speech ----------
  // Voice-over: tl.voiceCast maps a caption's speaker to a voice (null = no voice, e.g. a pure noise). Every line is noted in
  // tl.wanted so tools/voice_lines.mjs can list what to record; if the clip exists, its real length times the caption.
  voice(who, spoken, extra = {}) {
    const v = this.tl.voiceCast?.[who]; if (!v || !spoken) return null;
    const id = clipId(v, spoken); this.tl.wanted.set(id, { id, voice: v, text: spoken, ...extra });
    const c = this.tl.voiceClips?.[id]; return c ? { id, d: c.d, m: c.m || [] } : null;
  }
  cue(v, t = this.t) { if (v) this.tl.voiceCues.push({ t, id: v.id, d: v.d }); return this; }
  say(actor, text, { gap = 0.3, anim = 'talk', face = null, hold = 0, spoken = null } = {}) {
    const t = this.t, tl = this.tl, v = this.voice(actor ? actor.name : '', spoken ?? toSpoken(text)); this.cue(v);
    const d = v ? Math.max(v.d + 0.15, text.length / 13.5, 1) : this.readTime(text);
    tl.say(actor ? actor.name : '', text, t, d + hold);
    if (actor && anim) tl.act(actor, anim, t, t + d);
    if (actor && face) tl.act(actor, 'face', t, t + d, { face });
    this.t += d + hold + gap; return d;
  }
  narrate(text, o = {}) { return this.say(null, text, o); }
  // chapter title card (also fills the caption track)
  chapter(title, sub = '', dur = 3.2) { this.chapters.push({ t: this.t, title }); const v = this.voice('', toSpoken(sub ? `${title}. ${sub}` : title)); this.cue(v); if (v) dur = Math.max(dur, v.d + 0.4); this.tl.say('', sub ? `${title} · ${sub}` : title, this.t, dur); this.t += dur + 0.2; }
  // several short exclamations at once, e.g. a crowd: D.shout('Whoa!', 1.8)
  shout(text, dur = 1.8, who = '') { const v = this.voice(who, /sunyi/.test(text) ? '' : toSpoken(text));   // silence stays silent
      this.cue(v); dur = v ? Math.max(dur, v.d + 0.15, text.length / 13.5) : Math.max(dur, this.readTime(text)); this.tl.say(who, text, this.t, dur); this.t += dur + 0.2; }

  // ---------- visibility / staging ----------
  _init(o, show) { if (!this.seen.has(o)) { this.seen.add(o); if (show) o.visible = false; } }
  show(o, dt = 0) { this._init(o, true); this.tl.show(o, this.t + dt); return this; }
  hide(o, dt = 0) { this._init(o, false); this.tl.hide(o, this.t + dt); return this; }
  // switch location: hides the previous group and shows this one
  place(group) { if (this.loc && this.loc !== group) this.hide(this.loc); this.show(group); this.loc = group; return this; }
  // teleport an actor (instant) and make it visible
  enter(actor, x, z, yaw = null, y = null) { this.put(actor, x, z, yaw, y); this.show(actor); return this; }
  put(actor, x, z, yaw = null, y = null) {
    const tl = this.tl; tl.move(actor, { x, z, ...(y != null ? { y } : {}) }, this.t, 0, 'linear');
    if (yaw != null) tl.turn(actor, { y: yaw }, this.t, 0, 'linear'); return this;
  }
  // blocking walk (time advances); non-blocking: use tl.walk(actor, x, z, D.t, dur)
  walk(actor, x, z, dur, o = {}) { this.tl.walk(actor, x, z, this.t, dur, o); this.t += dur; return this; }
  go(actor, x, z, dur, o = {}) { this.tl.walk(actor, x, z, this.t, dur, o); return this; } // non-blocking
  turnTo(actor, x, z, dur = 0.25) { this.tl.lookAt(actor, x, z, this.t, dur); return this; }
  yaw(actor, y, dur = 0.25) { this.tl.face(actor, y, this.t, dur); return this; }
  // two characters face each other, angled a little toward the camera (looks natural in close-ups)
  chat(a, b) {
    const ax = this.tl.pen(a, 'position', 'x'), bx = this.tl.pen(b, 'position', 'x'), k = 0.85;
    this.yaw(a, ax <= bx ? k : -k, 0.2); this.yaw(b, ax <= bx ? -k : k, 0.2); return this;
  }
  act(actor, type, dur, o) { this.tl.act(actor, type, this.t, this.t + dur, o); return this; }
  // open-ended pose (e.g. sitting) that you close later with D.close(w)
  open(actor, type, o) { this.tl.act(actor, type, this.t, 1e9, o); const w = actor.userData.windows; return w[w.length - 1]; }
  close(w) { w.end = this.t; return this; }
  actAll(actors, type, dur, o) { actors.forEach((a) => this.act(a, type, dur, o)); return this; }
  sfx(name, dt = 0, o) { this.tl.sfx(name, this.t + dt, o); return this; }
  pop(o, dur = 0.4, sfx = true) { this.tl.pop(o, this.t, dur, sfx); return this; }
  shake(dur, amp = 0.4) { this.tl.shake(this.t, dur, amp); return this; }
  move(o, to, dur, ez = 'inOut') { this.tl.move(o, to, this.t, dur, ez); return this; }
  turn(o, to, dur, ez = 'inOut') { this.tl.turn(o, to, this.t, dur, ez); return this; }
  size(o, to, dur, ez = 'inOut') { this.tl.size(o, to, this.t, dur, ez); return this; }
  fn(dur, cb) { this.tl.fn(this.t, dur, cb); return this; }

  // ---------- camera ----------
  cut(pos, look, fov = 34) { this.tl.cut(pos, look, this.t, fov); this.shot = { pos, look, fov }; return this; }
  cam(pos, look, dur = 2, ez = 'inOut', fov = null) { this.tl.cam(pos, look, this.t, dur, ez, fov); this.shot = { pos, look, fov: fov ?? this.shot?.fov ?? 34 }; return this; }
  // frame actors from the front: centroid + distance chosen from their spread. drift>0 = slow push-in.
  frame(actors, { dist = null, h = 5.6, side = 0.28, lookH = 4.4, fov = 34, drift = 0, back = 0 } = {}) {
    const as = [].concat(actors); let cx = 0, cz = 0, minx = 1e9, maxx = -1e9;
    for (const a of as) { const x = this.tl.pen(a, 'position', 'x'), z = this.tl.pen(a, 'position', 'z'); cx += x; cz += z; minx = Math.min(minx, x); maxx = Math.max(maxx, x); }
    cx /= as.length; cz /= as.length;
    const d = dist ?? Math.max(15, (maxx - minx) * 1.25 + 12) + back;
    const pos = [cx + d * side, h + (d - 14) * 0.18, cz + d], look = [cx, lookH, cz];
    this.cut(pos, look, fov);
    if (drift) this.cam([cx + d * side * 0.8, h + (d - 14) * 0.15 - 0.3, cz + d * 0.82], look, drift, 'inOut');
    return this;
  }
  // wide establishing shot of a place
  wide(pos, look, { drift = 0, to = null, fov = 36 } = {}) { this.cut(pos, look, fov); if (drift) this.cam(to ?? [pos[0] * 0.9, pos[1] * 0.9, pos[2] * 0.88], look, drift, 'inOut'); return this; }

  // ---------- look & feel ----------
  mood({ sky, sun, sunInt, sunPos, hemi, env, exposure, dur = 0 } = {}) {
    const tl = this.tl, st = this.stage, t = this.t;
    this.lastMood = { ...STOCK_MOOD, ...(this.lastMood || {}), ...Object.fromEntries(Object.entries({ sky, sun, sunInt, sunPos, hemi, env, exposure }).filter(([, v]) => v != null)) };
    if (sky != null) tl.sky(sky, t, dur);
    if (sun != null) { const c = new THREE.Color(sun); tl.tween(st.sun, 'color', { r: c.r, g: c.g, b: c.b }, t, dur, 'inOut'); }
    if (sunInt != null) tl.tween(st.sun, null, { intensity: sunInt }, t, dur, 'inOut');
    if (sunPos) tl.tween(st.sunOffset, null, { x: sunPos[0], y: sunPos[1], z: sunPos[2] }, t, dur, 'inOut');
    if (hemi != null) tl.tween(st.hemi, null, { intensity: hemi }, t, dur, 'inOut');
    if (env != null) tl.tween(st.scene, null, { environmentIntensity: env }, t, dur, 'inOut');
    if (exposure != null) tl.tween(st.renderer, null, { toneMappingExposure: exposure }, t, dur, 'inOut');
    return this;
  }
  music(name) { this.lastMusic = name ?? null; this.tl.musicAt(this.t, name ? (typeof name === 'string' ? MUSIC[name] : name) : null); return this; }

  // register a prop that captions may talk about (so the camera has to show it): D.subject(obj, 'pizza')
  subject(obj, ...words) { this.tl.subjects.push({ obj, words }); return this; }
  // finish: sets the length, then checks every shot and repairs camera/facing problems (see polish.js)
  end(tail = 1) {
    this.tl.duration = this.t + tail;
    if (!globalThis.__NOPOLISH) {
      const b = this.tl.baked;   // repairs recorded by tools/bake.mjs: replaying them is instant, the live audit is slow on phones
      if (b && !globalThis.__NOBAKED && b.sig === polishSig(this.tl)) { applyBaked(this.tl, b); globalThis.__POLISH = { fixes: [], ops: b.ops, baked: true }; }
      else { if (b && !globalThis.__NOBAKED) console.warn('baked camera repairs are out of date for this episode; auditing live (run tools/bake.mjs)'); globalThis.__POLISH = polish(this.stage, this.tl); }
    }
    return this;
  }
}
