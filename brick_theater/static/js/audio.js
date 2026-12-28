// Tiny synth: sound effects + looping chiptune-ish music. No audio files needed.
// Everything is routed to the speakers AND to `recordStream`, so reaction videos include the episode sound.
export class Sound {
  constructor() { this.ctx = null; this.musicOn = true; this.sfxOn = true; this.voiceOn = true; this._timer = null; this.voiceBase = null; this._clips = new Map(); this._raw = new Map(); this._ready = new Set(); this._vo = 0; }

  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AC();
    this.master = this.ctx.createGain(); this.master.gain.value = 0.8;
    this.rec = this.ctx.createMediaStreamDestination();
    this.master.connect(this.ctx.destination); this.master.connect(this.rec);
    this.musicBus = this.ctx.createGain(); this.musicBus.gain.value = this.musicOn ? 0.35 : 0;
    this.duck = this.ctx.createGain(); this.musicBus.connect(this.duck); this.duck.connect(this.master);   // music dips while someone speaks
    this.voiceBus = this.ctx.createGain(); this.voiceBus.gain.value = this.voiceOn ? 1.15 : 0; this.voiceBus.connect(this.master);
    this.sfxBus = this.ctx.createGain(); this.sfxBus.gain.value = 0.9; this.sfxBus.connect(this.master);
    // shared noise buffer
    const len = this.ctx.sampleRate * 1.5, buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.noise = buf;
  }
  get recordStream() { return this.rec?.stream; }
  setMusic(on) { this.musicOn = on; if (this.musicBus) this.musicBus.gain.setTargetAtTime(on ? 0.35 : 0, this.ctx.currentTime, 0.05); }
  setSfx(on) { this.sfxOn = on; if (this.sfxBus) this.sfxBus.gain.setTargetAtTime(on ? 0.9 : 0, this.ctx.currentTime, 0.05); }

  setVoice(on) { this.voiceOn = on; if (this.voiceBus) { this.voiceBus.gain.setTargetAtTime(on ? 1.15 : 0, this.ctx.currentTime, 0.05); if (!on) this._duck(false); } }

  // --- voice-over clips (static/voice/<slug>/<id>.mp3) ---
  _clip(id) {
    if (!this._clips.has(id)) {
      const p = (this._raw.get(id) || this._fetch(id)).then((b) => this.ctx.decodeAudioData(b)); this._raw.delete(id);
      p.then(() => this._ready.add(id), () => this._clips.delete(id)); this._clips.set(id, p);
    }
    return this._clips.get(id);
  }
  _fetch(id) { return fetch(`${this.voiceBase}/${id}.mp3`).then((r) => { if (!r.ok) throw new Error('voice clip ' + r.status); return r.arrayBuffer(); }); }
  // before the first tap there is no audio context yet: download the opening clips so the first words are not late
  preloadVoices(ids) { if (this.voiceBase) ids.forEach((id) => { const p = this._fetch(id); p.catch(() => this._raw.delete(id)); this._raw.set(id, p); }); }
  voiceReady(id) { return !this.voiceOn || !this.ctx || !this.voiceBase || this._ready.has(id); }
  // keep only the clips needed soon: a whole episode decoded at once would be too much memory for a phone
  wantVoices(ids) { if (!this.ctx || !this.voiceBase) return; const keep = new Set(ids); for (const k of this._clips.keys()) if (!keep.has(k)) { this._clips.delete(k); this._ready.delete(k); } ids.forEach((id) => this._clip(id).catch(() => {})); }
  _duck(on) { if (this.duck) this.duck.gain.setTargetAtTime(on ? 0.4 : 1, this.ctx.currentTime, on ? 0.06 : 0.25); }
  async playVoice(id, offset = 0) {
    this.stopVoice(); if (!this.ctx || !this.voiceBase) return;
    const me = this._vo, t0 = this.ctx.currentTime; let buf; try { buf = await this._clip(id); } catch (e) { console.warn(e); return; }
    const late = this.ctx.currentTime - t0, off = offset + (late < 0.4 ? 0 : late); if (me !== this._vo || off >= buf.duration) return;
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = buf; s.connect(g); g.connect(this.voiceBus);
    s.start(0, off); this._voice = { s, g }; if (this.voiceOn) this._duck(true);
    s.onended = () => { if (this._voice?.s === s) { this._voice = null; this._duck(false); } };
  }
  stopVoice() {
    this._vo++; const v = this._voice; if (!v) return; this._voice = null;
    v.g.gain.setTargetAtTime(0, this.ctx.currentTime, 0.015); v.s.stop(this.ctx.currentTime + 0.08); this._duck(false);
  }

  // --- low-level voices ---
  tone(type, f0, f1, dur, vol = 0.3, when = 0, bus = this.sfxBus) {
    const c = this.ctx, t = c.currentTime + when, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.05);
  }
  noiseBurst(dur, vol, f0, f1, when = 0, q = 1, type = 'bandpass') {
    const c = this.ctx, t = c.currentTime + when, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.05, dur / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.sfxBus); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }

  sfx(name, o = {}) {
    if (!this.ctx || !this.sfxOn) return;
    const v = o.vol ?? 1;
    switch (name) {
      case 'pop': this.tone('sine', 380, 900, 0.12, 0.35 * v); break;
      case 'click': this.tone('square', 900, 700, 0.05, 0.12 * v); this.tone('square', 1400, 1200, 0.04, 0.08 * v, 0.04); break;
      case 'boing': this.tone('sine', 200, 700, 0.35, 0.4 * v); this.tone('triangle', 260, 90, 0.3, 0.2 * v, 0.2); break;
      case 'whoosh': this.noiseBurst(o.dur || 0.7, 0.4 * v, 300, 3000, 0, 0.8); break;
      case 'zoom': this.noiseBurst(0.5, 0.35 * v, 3200, 300, 0, 0.9); break;
      case 'ding': this.tone('sine', 1320, 1320, 0.8, 0.3 * v); this.tone('sine', 1980, 1980, 0.6, 0.1 * v); break;
      case 'tada': [523, 659, 784, 1047].forEach((f, i) => this.tone('triangle', f, f, 0.35, 0.28 * v, i * 0.1)); this.tone('triangle', 1047, 1047, 0.8, 0.3 * v, 0.4); break;
      case 'sparkle': for (let i = 0; i < 6; i++) this.tone('sine', 1200 + i * 260, 1500 + i * 300, 0.18, 0.15 * v, i * 0.05); break;
      case 'thud': this.tone('sine', 120, 38, 0.35, 0.8 * v); this.noiseBurst(0.2, 0.3 * v, 400, 60, 0, 0.7, 'lowpass'); break;
      case 'stomp': this.tone('sine', 90, 30, 0.45, 0.9 * v); this.noiseBurst(0.3, 0.35 * v, 300, 50, 0, 0.7, 'lowpass'); break;
      case 'crash': this.noiseBurst(0.7, 0.6 * v, 4000, 200, 0, 0.5, 'highpass'); this.tone('square', 180, 50, 0.3, 0.2 * v); break;
      case 'roar': { // growl: detuned saws with a wobble
        const c = this.ctx, t = c.currentTime;
        for (const base of [90, 93, 140]) {
          const osc = c.createOscillator(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
          osc.type = 'sawtooth'; osc.frequency.setValueAtTime(base * 1.6, t); osc.frequency.exponentialRampToValueAtTime(base * 0.7, t + 1.3);
          lfo.frequency.value = 28; lg.gain.value = 22; lfo.connect(lg); lg.connect(osc.frequency);
          g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22 * v, t + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
          const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
          osc.connect(lp); lp.connect(g); g.connect(this.sfxBus); osc.start(t); lfo.start(t); osc.stop(t + 1.5); lfo.stop(t + 1.5);
        }
        this.noiseBurst(1.2, 0.2 * v, 1200, 300, 0, 0.6); break; }
      case 'bark': this.tone('sawtooth', 420, 220, 0.12, 0.3 * v); this.tone('sawtooth', 380, 200, 0.12, 0.25 * v, 0.2); break;
      case 'honk': this.tone('square', 330, 330, 0.25, 0.2 * v); this.tone('square', 415, 415, 0.25, 0.15 * v); break;
      case 'beep': this.tone('square', 880, 880, 0.12, 0.15 * v); this.tone('square', 1175, 1175, 0.18, 0.15 * v, 0.14); break;
      case 'alien': this.tone('sine', 700, 1400, 0.25, 0.25 * v); this.tone('sine', 1400, 600, 0.3, 0.25 * v, 0.25); this.tone('triangle', 900, 1200, 0.2, 0.15 * v, 0.55); break;
      case 'gasp': this.noiseBurst(0.3, 0.3 * v, 600, 2400, 0, 1.2); break;
      case 'countdown': this.tone('sine', 660, 660, 0.15, 0.3 * v); break;
      case 'go': this.tone('sine', 990, 990, 0.4, 0.35 * v); break;
      case 'laughtrack': for (let i = 0; i < 6; i++) this.tone('triangle', 520 + (i % 2) * 90, 380 + (i % 2) * 70, 0.12, 0.2 * v, i * 0.14); break;
      case 'rumble': this.noiseBurst(o.dur || 2, 0.45 * v, 200, 60, 0, 0.7, 'lowpass'); break;
      case 'rocket': this.noiseBurst(o.dur || 3, 0.5 * v, 500, 140, 0, 0.5, 'lowpass'); break;
      case 'boom': this.tone('sine', 160, 34, 0.7, 0.9 * v); this.noiseBurst(0.6, 0.45 * v, 2200, 180, 0, 0.6, 'lowpass'); break;
      case 'note': { const f = o.f || 523; this.tone('triangle', f, f, 0.34, 0.3 * v); this.tone('sine', f * 2, f * 2, 0.22, 0.07 * v); break; }
      case 'whistle': this.tone('sine', 520, 2600, 0.75, 0.16 * v); break;
      case 'crackle': for (let i = 0; i < 9; i++) this.noiseBurst(0.05, 0.22 * v, 5200, 3000, i * 0.07 + (i % 3) * 0.02, 1, 'highpass'); break;
      case 'tick': this.tone('square', 1500, 1100, 0.04, 0.12 * v); break;
      case 'squeak': this.tone('sine', 1500, 2300, 0.09, 0.18 * v); this.tone('sine', 1900, 2600, 0.07, 0.14 * v, 0.1); break;
      case 'creak': this.tone('sawtooth', 140, 190, 0.5, 0.12 * v); this.tone('sawtooth', 190, 120, 0.4, 0.1 * v, 0.3); break;
      case 'cheer': for (let i = 0; i < 5; i++) { this.noiseBurst(0.5, 0.18 * v, 1500 + i * 200, 900, i * 0.05, 2); this.tone('triangle', 500 + i * 60, 700 + i * 60, 0.4, 0.1 * v, i * 0.04); } break;
    }
  }

  // --- music: bass + arp + hat on a look-ahead scheduler ---
  playMusic(m, fromBeat = 0) {
    if (!this.ctx || !m) return;
    this.stopMusic();
    this._m = m; this._step = fromBeat | 0; this._next = this.ctx.currentTime + 0.05;
    const stepDur = 60 / m.bpm / 2; // eighth notes
    const tick = () => {
      while (this._next < this.ctx.currentTime + 0.25) { this._note(this._step++, this._next, stepDur); this._next += stepDur; }
    };
    tick(); this._timer = setInterval(tick, 60);
  }
  stopMusic() { if (this._timer) { clearInterval(this._timer); this._timer = null; } }
  _note(step, t, dur) {
    const m = this._m, vol = m.vol ?? 1, c = this.ctx, S = m.scale, bar = Math.floor(step / 8) % m.chords.length, chord = m.chords[bar];
    const f = (deg, oct = 0) => { const n = deg + S.length * oct; const o = Math.floor(n / S.length); return m.root * 2 ** ((S[((n % S.length) + S.length) % S.length] + 12 * o) / 12); };
    const s = step % 8;
    const voice = (type, freq, d, mv) => {
      const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * mv, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(this.musicBus); o.start(t); o.stop(t + d + 0.05);
    };
    if (s % 4 === 0) voice('triangle', f(chord[0], -1), dur * 3.6, 0.5);               // bass
    if (s === 4 && m.bass2) voice('triangle', f(chord[2], -1), dur * 1.8, 0.4);
    const pat = m.arp[s % m.arp.length]; if (pat != null) voice(m.lead || 'square', f(chord[pat % chord.length], 1 + (pat >= 3 ? 1 : 0)), dur * 0.9, 0.11);
    if (m.melody) { const mel = m.melody[(step % (m.melody.length))]; if (mel != null) voice('square', f(mel, 1), dur * 1.5, 0.09); }
    if (step % 2 === 1 || m.hatAll) { const sBuf = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); sBuf.buffer = this.noise; fl.type = 'highpass'; fl.frequency.value = 7000;
      g.gain.setValueAtTime(0.1, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05); sBuf.connect(fl); fl.connect(g); g.connect(this.musicBus); sBuf.start(t, Math.random()); sBuf.stop(t + 0.08); }
    if (s % 4 === 0 && m.kick !== false) { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.15); g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18); o.connect(g); g.connect(this.musicBus); o.start(t); o.stop(t + 0.2); }
  }
}

export const SCALES = { major: [0, 2, 4, 5, 7, 9, 11], pent: [0, 2, 4, 7, 9], minor: [0, 2, 3, 5, 7, 8, 10] };
