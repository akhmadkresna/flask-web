// "Kata Hari Ini" — a short spelling lesson that can be dropped between chapters of any episode.
// Kak Brik (a brick-builder in a hard hat) shows a picture, spells the word letter by letter with
// brick letters, says the letter names, splits it into syllables and plays a "which letter is missing?" game.
// Nothing here needs audio files: the letters, pictures and sounds are all built in the browser.
import * as THREE from 'three';
import * as B from './bricks.js';
import { makeIcon } from './icons.js';
const { C } = B;

const FONT = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'], B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  C: ['.####', '#....', '#....', '#....', '#....', '#....', '.####'], D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'], F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.####', '#....', '#....', '#.###', '#...#', '#...#', '.###.'], H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '#####'], J: ['..###', '...#.', '...#.', '...#.', '...#.', '#..#.', '.##..'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'], L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'], N: ['#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'], P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  Q: ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'], R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'], T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'], V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '##.##', '#...#'], X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'], Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
  '-': ['.....', '.....', '.....', '#####', '.....', '.....', '.....'], '?': ['.###.', '#...#', '....#', '...#.', '..#..', '.....', '..#..'],
};
// how Indonesian children say the letters
const NAMES = { A: 'a', B: 'be', C: 'ce', D: 'de', E: 'e', F: 'ef', G: 'ge', H: 'ha', I: 'i', J: 'je', K: 'ka', L: 'el', M: 'em', N: 'en', O: 'o', P: 'pe', Q: 'ki', R: 'er', S: 'es', T: 'te', U: 'u', V: 've', W: 'we', X: 'eks', Y: 'ye', Z: 'zet', '-': 'strip' };
const NUM = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas', 'dua belas'];
const SYL_COLORS = [0xd01012, 0xf7d117, 0x12b5b0, 0xff8fb1, 0xa6d11c];
const NOTES = [523, 587, 659, 698, 784, 880, 988, 1047, 1175, 1319, 1397, 1568];
const cap1 = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// a letter built from studded bricks (5x7 grid), standing on y = 0, centred on x, facing +z
function letterGroup(ch, cell, color) {
  const g = new THREE.Group(), rows = FONT[ch];
  const body = B.rbox(cell, cell, cell * 0.9, cell * 0.16), stud = B.cyl(cell * 0.3, cell * 0.3, cell * 0.18, 12);
  rows.forEach((row, r) => [...row].forEach((c, k) => {
    if (c !== '#') return;
    const m = B.mesh(body, color, { rough: 0.3 }); m.position.set((k - 2) * cell, (6 - r) * cell + cell / 2, 0); g.add(m);
    const s = B.mesh(stud, color, { rough: 0.3 }); s.rotation.x = Math.PI / 2; s.position.set((k - 2) * cell, (6 - r) * cell + cell / 2, cell * 0.5 + cell * 0.07); s.castShadow = false; g.add(s);
  }));
  return g;
}

export function makeSpelling({ stage, tl, D, scene, x0 = 900 }) {
  const room = new THREE.Group(); room.position.set(x0, 0, 0); scene.add(room); room.visible = false; D.seen.add(room);
  const add = (o, x, y, z, p = room) => { o.position.set(x, y, z); p.add(o); return o; };
  // ---- the little stage
  room.add(B.baseplate(110, 46, 0x7a5430));
  add(B.mesh(B.rbox(110, 34, 2, 0.2), 0x23366a, { rough: 0.8 }), 0, 17, -15);
  for (let i = 0; i < 26; i++) add(B.mesh(new THREE.SphereGeometry(0.2 + (i % 3) * 0.08, 8, 6), C.yellow, { emissive: 0xffe08a, glow: 1.2, cast: false }), -44 + ((i * 37) % 88), 8 + ((i * 53) % 22), -13.8);
  for (const s of [-1, 1]) {
    add(B.mesh(B.rbox(7, 34, 4, 0.3), 0xb01822, { rough: 0.9 }), s * 38, 17, -6);
    add(B.mesh(B.rbox(7, 34, 4, 0.3), 0x8e1019, { rough: 0.9 }), s * 43, 17, -4);
  }
  add(B.mesh(B.rbox(90, 3.4, 4, 0.4), 0xb01822, { rough: 0.9 }), 0, 33, -6);
  add(B.sign('KATA HARI INI', 20, 3.6, { bg: '#d01012', fg: '#f7d117' }), 0, 19.6, -12.6);
  const shelf = add(B.mesh(B.rbox(36, 1.0, 3.8, 0.2), 0x5b6168), 0.5, 0.5, 0);
  const ped = add(B.mesh(B.cyl(3.6, 4.0, 1.2, 28), C.dark), 18, 0.6, 3);
  // ---- host
  const mascot = B.minifig({ torso: C.orange, legs: 0x1f3d7a, arms: C.orange, hat: 'hardhat', face: 'smile', scale: 1.45, print: (x) => { x.fillStyle = '#fff'; x.font = 'bold 34px sans-serif'; x.fillText('ABC', 28, 70); } });
  scene.add(mascot); mascot.visible = false; mascot.position.set(x0 - 17, 0, 4); D.seen.add(mascot); tl.cast(mascot, 'Kak Brik'); tl.voices['Kak Brik'] = '#ffb35c';
  // ---- two children who learn along: big sister answers the quiz, little brother guesses the picture
  const kakak = B.minifig({ torso: C.pink, legs: 0x6a4bc4, arms: C.pink, hair: { style: 'pony', color: 0x1b1b1b }, face: 'smile', scale: 1.0 });
  const adik = B.minifig({ torso: C.yellow, legs: 0x2f7fd6, arms: C.yellow, hair: { style: 'short', color: 0x1b1b1b }, face: 'smile', scale: 0.78 });
  const kids = [[kakak, 'Kakak', '#ff9fc8', 24.4], [adik, 'Adik', '#ffe26a', 27.6]];
  for (const [o, name, color, x] of kids) { scene.add(o); o.visible = false; o.position.set(x0 + x, 0, 5); D.seen.add(o); tl.cast(o, name); tl.voices[name] = color; }
  const kidsIn = () => kids.forEach(([o, , , x]) => { D.put(o, x0 + x, 5, -0.45, 0); D.show(o); });
  const kidsOut = () => kids.forEach(([o]) => D.hide(o));
  const CHEERS = [[kakak, 'Hore! Aku bisa mengeja!'], [adik, 'Mau lagi! Mau lagi!'], [kakak, 'Seru sekali! Aku suka kata ini.'], [adik, 'Hore! Aku pintar!'], [kakak, 'Gampang! Ayo, satu kata lagi.']];
  const note = (i) => ({ f: NOTES[i % NOTES.length] });
  const STUDIO = { sky: 0x16203e, sun: 0xfff1dc, sunInt: 2.5, sunPos: [-24, 46, 38], hemi: 0.7, env: 0.5, exposure: 1.08 };
  const CAM = { pos: [x0 + 4.6, 9, 50], look: [x0 + 4.6, 7.5, 0], fov: 36 };

  const appear = (o, t, d = 0.35) => { tl.show(o, t); tl.size(o, { x: 1, y: 1, z: 1 }, t, d, 'outBack'); };
  const vanish = (o, t) => { tl.size(o, { x: 0.001, y: 0.001, z: 0.001 }, t, 0.01, 'linear'); tl.hide(o, t); };
  const hop = (o, t, h = 1.3) => { tl.move(o, { y: o.userData.y0 + h }, t, 0.16, 'out'); tl.move(o, { y: o.userData.y0 }, t + 0.16, 0.34, 'bounce'); };
  const hidden = (o) => { o.visible = false; o.scale.setScalar(0.001); return o; };

  // lay out a word: returns the letter bricks (and a "?" block per letter slot is made on demand)
  function layWord(word, syl, W = 28) {
    const chars = [...word], units = chars.reduce((a, c) => a + (c === ' ' ? 3 : 6), -1), cell = Math.max(0.46, Math.min(1.12, W / units));
    let x = -units * cell / 2 + 2.5 * cell + 0.5; const letters = []; let k = 0, sIdx = 0, sLeft = syl[0]?.length || 99;
    const holder = new THREE.Group(); add(holder, 0, 1.0, 1.0);
    for (const ch of chars) {
      if (ch === ' ') { x += 3 * cell; continue; }
      const col = SYL_COLORS[sIdx % SYL_COLORS.length], g = hidden(letterGroup(ch, cell, col));
      g.position.set(x, 0, 0); g.userData = { ch, y0: 0, x, syl: sIdx, cell }; holder.add(g); letters.push(g);
      x += 6 * cell; k++; if (--sLeft === 0) { sIdx++; sLeft = syl[sIdx]?.length || 99; }
    }
    return { letters, holder, cell };
  }
  const slotFor = (letter) => { const g = hidden(letterGroup('?', letter.userData.cell, 0x8a9099)); g.position.copy(letter.position); g.userData = { y0: 0 }; letter.parent.add(g); return g; };

  const INTROS = [
    'Halo, teman-teman! Aku Kak Brik. Yuk, belajar kata baru!',
    'Kak Brik datang lagi! Siap mengeja?',
    'Ssst... dengarkan baik-baik, ya. Ada kata baru!',
    'Waktunya belajar! Satu kata seru lagi.',
    'Halo lagi! Ayo kita eja bersama.',
    'Hore, kita belajar lagi! Siap?',
    'Kak Brik di sini! Kata apa lagi, ya?',
  ];
  let lessonNo = 0;
  // what Kak Brik says when spelling; tools/make_voice.py stores the time of every spoken beat with these clips
  const beatsOf = (s) => (s.match(/[AEIOU]/g) || []).length;
  const low = (s) => s.replace(/[^A-Z]/g, '');
  const sukuText = (s, up = (x) => x) => { const a = [...low(s)]; return `${cap1(a.map((c) => NAMES[c]).join(', '))}${a.length > 1 ? ', ' + up(low(s)) : ''}.`; };
  const voiced = (kind, word, syl) => {
    const w = word.toLowerCase(), names = [...low(word)].map((c) => NAMES[c]);
    const text = kind === 'eja' ? `${cap1(names.join(', '))}. ${cap1(w)}!` : `${syl.map((s) => sukuText(s, (x) => x.toLowerCase())).join(' ')} ${cap1(w)}!`;
    const beats = names.length + beatsOf(word) + (kind === 'suku' ? syl.reduce((k, s) => k + (low(s).length > 1 ? beatsOf(s) : 0), 0) : 0);
    return D.voice('Kak Brik', text, { kind, word: w, beats });
  };

  // ------------------------------------------------------------------ one lesson
  function lesson(spec) {
    const word = spec.word, syl = spec.syl, plain = [...word].filter((c) => c !== ' ' && c !== '-'), n = plain.length, say = spec.say || word.toLowerCase();
    const prev = { loc: D.loc, mood: D.lastMood, music: D.lastMusic, shot: D.shot }, tStart = D.t;
    const { letters, holder } = layWord(word, syl);
    const icon = makeIcon(spec.icon, 8); add(icon, 18, 1.2, 3); hidden(icon);
    // enter the studio
    D.sfx('whoosh'); D.place(room); D.mood({ ...STUDIO }); D.music('belajar');
    D.put(mascot, x0 - 17, 4, 0.5, 0); D.show(mascot); kidsIn(); D.cut(CAM.pos, CAM.look, CAM.fov);
    const tIn = D.t; D.sfx('tada', 0.2, { vol: tl.voiceCast ? 0.4 : 0.8 }); D.chapter('Kata Hari Ini', '', 2.4);
    tl.fn(tIn, 400, (u, lt) => { icon.rotation.y = Math.sin(lt * 1.3) * 0.55; });
    // 1. meet the picture
    D.act(mascot, 'wave', 1.8); appear(icon, D.t + 0.4, 0.5); D.sfx('sparkle', 0.4);
    D.say(mascot, INTROS[lessonNo++ % INTROS.length], { anim: null, gap: 0.2 });
    if (lessonNo === 1) D.say(kakak, 'Halo! Aku Kakak, ini Adik. Kami ikut belajar, ya!', { anim: 'wave' });
    D.act(mascot, 'point', 3.0); D.say(mascot, 'Coba tebak, ini gambar apa?', { anim: null, hold: 0.9 });
    D.say(adik, `${cap1(say)}!`, { anim: 'cheer' });
    D.sfx('ding'); D.say(mascot, `Betul! Ini ${say}.`, { anim: 'cheer' });
    D.say(mascot, `Ayo kita eja kata ${word}!`, { anim: 'point' });
    // 2. spell it, one brick letter at a time
    D.yaw(mascot, 0.65);
    if (tl.voiceCast) {   // spelled in one breath: every brick letter pops up as its name is spoken
      const v = voiced('eja', word, syl), t = D.t, d = v ? v.d : 0.6 * n + 1.4; D.cue(v);
      letters.filter((L) => L.userData.ch !== '-').forEach((L, i) => { const at = t + (v?.m[i] ?? i * 0.5); appear(L, at, 0.25); tl.sfx('note', at, { ...note(i), vol: 0.35 }); });
      letters.forEach((L) => { if (L.userData.ch === '-') appear(L, t, 0.25); hop(L, t + (v?.m[n] ?? d - 1), 1.0); });
      tl.act(mascot, 'point', t, t + d); tl.say(mascot.name, `${cap1(plain.map((c) => NAMES[c]).join(', '))}. ${word}!`, t, d + 0.3); D.t += d + 0.5;
    } else letters.forEach((L, i) => {
      const t = D.t; appear(L, t, 0.4); tl.sfx('note', t, note(i)); hop(L, t + 0.3, 1.0);
      tl.say('', `${L.userData.ch}  (${NAMES[L.userData.ch]})`, t, 1.0); D.t += 1.05;
    });
    D.t += 0.25;
    D.act(mascot, 'cheer', 1.6);
    D.say(mascot, tl.voiceCast ? `Ada ${NUM[n]} huruf!` : `${cap1(plain.map((c) => NAMES[c]).join('... '))}... ${say}! Ada ${NUM[n]} huruf.`, { anim: 'point' });
    // 3. the missing-letter game
    if (n >= 3 && spec.quiz !== false) {
      const qi = spec.quiz ?? (n > 3 ? 1 : 1), Q = letters[qi], slot = slotFor(Q); const qy = Q.userData.ch;
      D.say(mascot, 'Main tebak-tebakan! Ada satu huruf yang bersembunyi.', { anim: 'point' });
      vanish(Q, D.t); appear(slot, D.t, 0.25); D.sfx('boing');
      D.say(mascot, 'Huruf apa yang hilang? Ayo jawab!', { anim: 'talk', hold: 0.6 });
      const count = D.voice('Kak Brik', 'Tiga, dua, satu!', { kind: 'hitung' }); D.cue(count);
      ['Tiga...', 'Dua...', 'Satu...'].forEach((w) => { tl.sfx('tick', D.t, { vol: 1.2 }); tl.say('', w, D.t, 1.0); D.t += 1.05; });
      vanish(slot, D.t); appear(Q, D.t, 0.45); tl.sfx('tada', D.t, { vol: 0.8 }); hop(Q, D.t + 0.4, 1.6);
      D.say(kakak, `Aku tahu! Itu huruf ${qy}!`, { anim: 'cheer', spoken: `Aku tahu! Itu huruf ${NAMES[qy]}!` });
    D.say(mascot, `Betul! Hurufnya ${qy} (${NAMES[qy]}). Hebat!`, { anim: 'cheer', spoken: `Betul! Hurufnya ${NAMES[qy]}. Hebat!` });
    }
    // 4. syllables
    const sy = syl.map((s) => s.replace('-', '').toLowerCase());
    D.say(mascot, tl.voiceCast ? 'Sekarang kita eja per suku kata!' : `Sekarang kita pisah jadi suku kata: ${sy.join('... ')}.`, { anim: 'point' });
    let li = 0;
    if (tl.voiceCast) {   // "be, a, ba. el, o, en, lon. balon!" with each syllable hopping as it is read
      const v = voiced('suku', word, syl), t = D.t, d = v ? v.d : 0.7 * n + 2; D.cue(v); let k = 0;
      syl.forEach((s) => { const nl = [...s].filter((c) => /[A-Z]/.test(c)).length, at = t + (v?.m[k] ?? (d * li) / letters.length); letters.slice(li, li + s.length).forEach((L) => hop(L, at, 1.3)); li += s.length; k += nl + (nl > 1 ? beatsOf(s) : 0); });
      const end = t + (v?.m[k] ?? d - 0.8); letters.forEach((L) => hop(L, end, 1.9)); tl.sfx('tada', t + d, { vol: 0.6 }); tl.act(mascot, 'point', t, t + d);
      tl.say(mascot.name, `${syl.map((s) => sukuText(s)).join(' ')} ${word}!`, t, d + 0.3); D.t += d + 0.6;
    } else syl.forEach((s, j) => {
      const t = D.t, ls = letters.slice(li, li + s.length); li += s.length;
      ls.forEach((L) => hop(L, t, 1.6)); tl.sfx('note', t, note(j * 2 + 1)); tl.say('', s, t, 1.1); D.t += 1.15;
    });
    if (!tl.voiceCast) { letters.forEach((L) => hop(L, D.t, 1.9)); D.sfx('tada'); tl.say('', word, D.t, 1.9); D.act(mascot, 'cheer', 1.6); D.t += 2.0; }
    { const [o, line] = CHEERS[(lessonNo - 1) % CHEERS.length]; D.say(o, line, { anim: 'cheer' }); }
    // 5. one more thing about the word, then back to the story
    if (spec.fact) D.say(mascot, spec.fact, { anim: 'talk' });
    D.act(mascot, 'wave', 2.0); D.say(mascot, 'Yuk, kembali ke cerita!', { anim: null, gap: 0.2 });
    D.sfx('whoosh');
    // leave
    letters.forEach((L) => vanish(L, D.t)); vanish(icon, D.t); D.hide(mascot); kidsOut();
    D.place(prev.loc); if (prev.mood) D.mood({ ...prev.mood }); if (prev.music !== undefined) D.music(prev.music); if (prev.shot) D.cut(prev.shot.pos, prev.shot.look, prev.shot.fov);
    D.t += 0.2; (tl.lessonWindows = tl.lessonWindows || []).push({ start: tStart, end: D.t });
    D.learned = D.learned || []; D.learned.push(spec);
  }

  // ------------------------------------------------------------------ recap at the end of an episode
  function recap(specs = D.learned || []) {
    if (!specs.length) return;
    const prev = { loc: D.loc, mood: D.lastMood, music: D.lastMusic, shot: D.shot }, tStart = D.t;
    D.sfx('whoosh'); D.place(room); D.mood({ ...STUDIO }); D.music('belajar');
    D.put(mascot, x0 - 17, 4, 0.5, 0); D.show(mascot); kidsIn(); D.cut(CAM.pos, CAM.look, CAM.fov);
    D.sfx('tada', 0.2, { vol: tl.voiceCast ? 0.4 : 0.8 }); D.chapter('Ayo Ulangi!', '', 2.4);
    D.act(mascot, 'wave', 2.0); D.say(mascot, `Hebat! Hari ini kita belajar ${NUM[specs.length]} kata. Ayo kita ulangi bersama!`, { anim: null });
    specs.forEach((sp, k) => {
      const plain = [...sp.word].filter((c) => c !== ' ' && c !== '-'), { letters } = layWord(sp.word, sp.syl), icon = makeIcon(sp.icon, 8); add(icon, 18, 1.2, 3); hidden(icon);
      const t = D.t; tl.fn(t, 4.2, (u, lt) => { icon.rotation.y = Math.sin(lt * 1.6) * 0.55; });
      appear(icon, t, 0.4); D.sfx('sparkle');
      letters.forEach((L, i) => { appear(L, t + 0.15 * i, 0.3); tl.sfx('note', t + 0.15 * i, note(i)); });
      const tt = t + 0.15 * letters.length + 0.2; letters.forEach((L) => hop(L, tt, 1.4)); tl.sfx('tada', tt, { vol: 0.7 });
      D.act(mascot, k % 2 ? 'cheer' : 'point', 2.6);
      if (tl.voiceCast) { const v = voiced('eja', sp.word, sp.syl), d = v ? v.d : 3; D.cue(v); tl.say(mascot.name, `${plain.join('-')}: ${sp.word}!`, t, d + 0.4); D.t = t + d + 0.6; }
      else D.say(mascot, `${plain.join('-')}: ${sp.word}!`, { anim: null, hold: 1.0 });
      letters.forEach((L) => vanish(L, D.t)); vanish(icon, D.t); D.t += 0.15;
    });
    D.sfx('tada'); D.act(mascot, 'cheer', 2.4); D.say(mascot, 'Kamu pintar sekali! Sampai jumpa di cerita berikutnya!', { anim: null });
    D.act(kakak, 'wave', 2.0); D.say(adik, 'Dadah, teman-teman!', { anim: 'wave' });
    D.hide(mascot); kidsOut(); D.place(prev.loc); if (prev.mood) D.mood({ ...prev.mood }); if (prev.music !== undefined) D.music(prev.music); if (prev.shot) D.cut(prev.shot.pos, prev.shot.look, prev.shot.fov);
    D.t += 0.2; (tl.lessonWindows = tl.lessonWindows || []).push({ start: tStart, end: D.t });
  }
  return { lesson, recap, mascot, room };
}
