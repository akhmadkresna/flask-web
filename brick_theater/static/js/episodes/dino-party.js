// Episode 3 — Rex Wants to Party  (≈11 min)
import * as THREE from 'three';
import * as B from '../bricks.js';
import * as P from '../props.js';
import { Director } from '../director.js';
import { makeSpelling } from '../spelling.js';
const { C } = B;

function bunting(x0, x1, y, z) {
  const g = new THREE.Group(), n = 12, cols = [C.red, C.yellow, C.blue, C.green, C.pink, C.orange];
  const sh = new THREE.Shape(); sh.moveTo(-0.7, 0); sh.lineTo(0.7, 0); sh.lineTo(0, -1.5); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: false });
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, f = B.mesh(geo, cols[i % cols.length], { rough: 0.6 }); f.position.set(x0 + (x1 - x0) * u, y - Math.sin(u * Math.PI) * 1.8 - 0.05, z); g.add(f); }
  const line = B.mesh(new THREE.CylinderGeometry(0.04, 0.04, x1 - x0, 6), C.white); line.rotation.z = Math.PI / 2; line.position.set((x0 + x1) / 2, y, z); g.add(line);
  return g;
}

export const voiced = true;   // has a voice-over, see static/voice
export function build(stage, tl) {
  const scene = stage.scene, D = new Director(stage, tl);
  const grp = () => { const g = new THREE.Group(); scene.add(g); return g; };
  const add = (o, x = 0, y = 0, z = 0, p = scene) => { o.position.set(x, y, z); p.add(o); return o; };
  // who reads what (null = a pure noise that already has its own sound effect)
  tl.voiceCast = { '': 'Narator', 'Kak Brik': 'Kak Brik', Kakak: 'Kakak', Adik: 'Adik', Rex: 'Rex', Pip: 'Pip', Mia: 'Mia', Leo: 'Leo', Dee: 'Dee', Surat: 'Rex', Tanah: 'Narator', Semua: 'Mia', Kue: 'Narator', Jauh: null, Jamur: null, Jembatan: null, Musik: null };
  tl.voices = { Mia: '#ff9ac8', Leo: '#8fc3ff', Dee: '#c9a0ff', Rex: '#8ff08a', Pip: '#7fd0ff', Frog: '#9cff8f' };
  const DAY = { sky: 0x9fd4ff, sun: 0xfff0d8, sunInt: 2.5, sunPos: [-30, 50, 40], hemi: 0.55, env: 0.55, exposure: 1.05 };
  const GOLD = { sky: 0xffc9a0, sun: 0xffb070, sunInt: 2.2, sunPos: [-40, 22, 30], hemi: 0.5, env: 0.5, exposure: 1.05 };
  tl.bg.color.set(DAY.sky);
  const mood = (m, dur = 0) => D.mood({ ...m, dur });
  const SP = makeSpelling({ stage, tl, D, scene });

  // =====================================================  LOCATIONS
  // ---- party meadow
  const meadow = grp();
  meadow.add(B.baseplate(130, 80, C.lime)); add(B.mesh(B.rbox(130, 0.3, 10, 0.05), C.tan, { rough: 0.9, cast: false }), 0, 0.15, 3, meadow);
  for (const [x, z, s, r] of [[-40, -20, 1.5, 0], [-30, -26, 1.3, 1], [-20, -24, 1.6, 0], [-8, -28, 1.2, 1], [8, -27, 1.5, 0], [22, -26, 1.3, 1], [34, -22, 1.6, 0], [44, -16, 1.4, 1], [-48, -10, 1.4, 1], [52, -4, 1.5, 0], [-52, 4, 1.3, 0]]) add(B.tree(s, { round: !!r }), x, 0, z, meadow);
  for (let i = 0; i < 40; i++) add(B.flower([C.pink, C.yellow, C.white, C.orange, C.purple][i % 5]), -50 + ((i * 53) % 100), 0.1, -14 + ((i * 29) % 36), meadow);
  for (const x of [-20, 20]) add(B.mesh(B.cyl(0.25, 0.3, 12, 10), C.brown), x, 6, -8, meadow);
  add(bunting(-20, 20, 11.6, -8), 0, 0, 0, meadow); add(bunting(-20, 20, 9.2, -7.9), 0, 0, 0, meadow);
  add(B.sign('PESTA!', 16, 3.2, { bg: '#7b3fb5', fg: '#f7d117' }), 0, 14.6, -8.4, meadow);
  const booth = new THREE.Group();
  booth.add(B.at(B.mesh(B.rbox(10, 3.4, 3.4, 0.2), C.black), 0, 1.7, 0));
  const plat = [-2.2, 2.2].map((x) => { const d = B.mesh(B.cyl(1.4, 1.4, 0.2, 28), C.dark); d.position.set(x, 3.5, 0.2); booth.add(d); const l = B.mesh(B.cyl(0.4, 0.4, 0.22, 14), C.red); l.position.set(0.7, 0.01, 0); d.add(l); return d; });
  const spk = [-8, 8].map((x) => { const sp = new THREE.Group(); sp.add(B.at(B.mesh(B.rbox(3.4, 6, 2.6, 0.25), C.black), 0, 3, 0)); const wf = B.mesh(B.cyl(1.0, 1.0, 0.3, 24), C.dark); wf.rotation.x = Math.PI / 2; wf.position.set(0, 2.2, 1.35); sp.add(wf); const tw = B.mesh(B.cyl(0.5, 0.5, 0.3, 18), C.gray); tw.rotation.x = Math.PI / 2; tw.position.set(0, 4.6, 1.35); sp.add(tw); sp.position.set(x, 0, 0); booth.add(sp); return wf; });
  add(booth, 0, 0, -9, meadow);
  tl.fn(0, 5000, (u, lt) => { plat.forEach((d, i) => (d.rotation.y = lt * (i ? 2.6 : -2.2))); spk.forEach((w, i) => w.scale.set(1 + Math.max(0, Math.sin(lt * 8 + i)) * 0.14, 1, 1 + Math.max(0, Math.sin(lt * 8 + i)) * 0.14)); });
  const table = new THREE.Group();
  table.add(B.at(B.mesh(B.rbox(12, 0.5, 4, 0.1), C.white), 0, 3.2, 0));
  for (const sx of [-5, 5]) for (const sz of [-1.4, 1.4]) table.add(B.at(B.mesh(B.cyl(0.25, 0.25, 3, 8), C.brown), sx, 1.6, sz));
  const cakeB = P.cakeBig(); cakeB.scale.setScalar(0.75); add(cakeB, 0, 3.4, 0, table);
  for (const x of [-3.8, 3.8]) table.add(B.at(B.mesh(B.cyl(1, 0.7, 0.8, 18), x < 0 ? C.red : C.blue), x, 3.9, 0));
  add(table, -17, 0.3, 1, meadow);
  const balloons = [];
  [C.red, C.yellow, C.blue, C.green, C.pink, C.orange, C.purple, C.teal].forEach((c, i) => { const b = B.balloon(c); const a = (i / 8) * Math.PI * 2; add(b, Math.cos(a) * 22, 0, Math.sin(a) * 9 - 1, meadow); balloons.push(b); b.visible = false; D.seen.add(b); });
  // ---- Rex's valley (home)
  const valley = grp();
  valley.add(B.baseplate(130, 80, 0x8fbf5a));
  add(P.cave(10), -22, 0, -18, valley); add(P.rockPile(7, 11), 16, 0, -10, valley); add(P.rockPile(5, 4), -40, 0, -6, valley);
  for (const [x, z, s] of [[-8, -6, 1.2], [8, -16, 1.4], [30, -4, 1.1], [-34, 4, 1.3], [24, 10, 1]]) add(P.fern(s), x, 0, z, valley);
  for (const [x, z] of [[-4, 8], [12, 6], [-28, 10]]) add(P.mushroom(1.3, C.orange), x, 0, z, valley);
  for (const [x, z, s] of [[40, -18, 1.8], [-46, -16, 1.6], [50, 2, 1.6]]) add(B.tree(s, { round: true }), x, 0, z, valley);
  add(B.sign('REX', 6, 1.8, { bg: '#4a7a2a', fg: '#fff' }), -22, 11, -9, valley);
  // ---- the jungle path
  const jungle = grp();
  jungle.add(B.baseplate(150, 80, 0x4f9d3f)); add(B.mesh(B.rbox(150, 0.3, 9, 0.05), 0xb89a68, { rough: 0.9, cast: false }), 0, 0.15, 4, jungle);
  const jr = B.mulberry(23);
  for (let i = 0; i < 22; i++) add(B.tree(1.4 + jr() * 1.1, { round: jr() > 0.4 }), -62 + jr() * 124, 0, -14 - jr() * 18, jungle);
  for (let i = 0; i < 18; i++) add(P.fern(0.9 + jr() * 0.8), -60 + jr() * 120, 0, -8 + jr() * 22, jungle);
  const shrooms = []; for (const x of [-14, 6, 26]) shrooms.push(add(P.mushroom(2.6, [C.red, C.purple, C.pink][shrooms.length]), x, 0, 12, jungle));
  add(P.rockPile(6, 7), -30, 0, -6, jungle); add(P.rockPile(4, 3), 44, 0, -8, jungle);
  const vine = add(B.mesh(B.rbox(0.5, 12, 0.5, 0.2), 0x2f7a30), 10, 10, -2, jungle);
  // ---- river crossing
  const riverSet = grp();
  riverSet.add(B.baseplate(160, 90, 0x6fb84a));
  const riv = add(P.river(160, 22), 0, 0, -2, riverSet); tl.fn(0, 5000, (u, lt) => riv.userData.pose(lt));
  const brg = add(P.bridge(30), 0, 0, -2, riverSet);
  for (let i = 0; i < 12; i++) add(B.tree(1.3 + (i % 3) * 0.4, { round: i % 2 }), -60 + i * 11, 0, -26 - (i % 3) * 4, riverSet);
  for (const x of [-34, 34]) add(P.rockPile(4, 6 + (x > 0)), x, 0, 12, riverSet);

  // =====================================================  CAST
  const dee = B.minifig({ torso: C.purple, legs: C.black, arms: C.purple, hair: { style: 'short', color: 0x1b1b1b }, face: 'smile', print: (x) => { x.fillStyle = '#f7d117'; x.font = 'bold 40px sans-serif'; x.fillText('DJ', 40, 70); } });
  const mia = B.minifig({ torso: C.pink, legs: C.blue, arms: C.pink, hair: { style: 'pony', color: 0xb5651d }, hat: 'party', face: 'smile' });
  const leo = B.minifig({ torso: C.blue, legs: C.dark, arms: C.blue, hat: 'cap', face: 'smile', scale: 0.85 });
  const rex = B.trex({ scale: 0.9 });
  const pip = P.bird(0x4fa3ff);
  [[dee, 'Dee'], [mia, 'Mia'], [leo, 'Leo'], [rex, 'Rex'], [pip, 'Pip']].forEach(([a, n]) => { scene.add(a); tl.cast(a, n); a.visible = false; D.seen.add(a); a.position.y = a === rex ? 0.2 : (a === pip ? 0 : 0.3); });
  const hat = B.mesh(new THREE.ConeGeometry(1.6, 4, 24), C.purple); hat.position.set(0, 3.0, 0.6); hat.rotation.x = 0.12; hat.scale.setScalar(0.75); rex.userData.rig.head.add(hat);
  const pom = B.mesh(new THREE.SphereGeometry(0.4, 10, 8), C.yellow); pom.position.set(0, 2.2, 0); hat.add(pom); pom.position.y = 2;
  for (let i = 0; i < 3; i++) { const st = B.mesh(B.cyl(1.55 - i * 0.45, 1.6 - i * 0.45, 0.2, 20), C.yellow); st.position.y = -1.2 + i * 1.1; hat.add(st); }
  hat.visible = false;
  const tear = B.mesh(new THREE.SphereGeometry(0.35, 10, 8), 0x7fd0ff, { opacity: 0.8 }); tear.scale.y = 1.4; rex.userData.rig.head.add(tear); tear.position.set(1.8, 1.0, 2.35); tear.visible = false;
  const note = B.balloon(C.red); scene.add(note); note.visible = false; D.seen.add(note);
  D.subject(note, 'balon'); D.subject(brg, 'jembatan'); D.subject(cakeB, 'kue', 'kuenya'); D.subject(shrooms, 'jamur');
  const sc = (...ls) => ls.forEach(([a, t, o]) => D.say(a, t, o));
  const conf = (x, y, z, seed) => { const c = B.confetti({ origin: new THREE.Vector3(x, y, z), spread: 12, up: 18, life: 5.5, seed }); scene.add(c); c.visible = false; return c; };
  const stomp = (n, vol = 0.6) => { for (let i = 0; i < n; i++) { D.tl.sfx('stomp', D.t + i * 0.75, { vol }); D.tl.shake(D.t + i * 0.75, 0.35, 0.18); } };

  // =====================================================  CH 1 — THE PARTY PLAN
  D.music('party'); mood(DAY); D.place(meadow);
  D.enter(dee, 0, -6.6, 0, 0.3); D.enter(mia, -7, 8, 0.2, 0.3); D.enter(leo, 7, 7, -0.2, 0.3);
  D.wide([0, 12, 46], [0, 6, 0], { fov: 36, drift: 6, to: [0, 9, 36] });
  D.chapter("Episode 3", "Rex Ingin Ikut Pesta", 4.2);
  D.actAll([mia, leo, dee], 'dance', 6, { speed: 8 });
  D.narrate("Hari ini, di padang rumput, bakal ada pesta besar!", { gap: 0.2 });
  sc([mia, "Asyik! Pesta kita pasti seru banget!", { anim: 'cheer' }], [leo, "Kuenya mana? Dari kemarin aku kepikiran kue terus."], [dee, "Sabar, Leo. Kuenya nggak bakal kabur, kok."]);
  D.frame([mia, leo], { dist: 22, lookH: 5 }); D.chat(mia, leo);
  sc([mia, "Balon, ada. Bendera, ada. Musik, ada!"], [leo, "Camilannya juga banyak banget!"], [dee, "DJ-nya juga paling jago sekota!", { face: 'wink' }]);
  sc([mia, "Iyalah, Dee. DJ di sini kan cuma kamu!"], [dee, "Oh iya, ya! Hahaha!", { face: 'laugh' }]);
  D.sfx('laughtrack'); D.cut([-4, 8, 30], [-8, 5, 1], 34);
  sc([leo, "Kuenya boleh dimakan sekarang, nggak? Krimnya saja, deh. Sedikit!"], [mia, "Belum boleh, Leo. Tunggu tamunya dulu."], [leo, "Aku jadi tamu saja, deh!"]);
  sc([mia, "Nggak bisa. Ini kan pesta kita. Sabar, ya!"], [leo, "Yah... padahal aku sudah lapar."], [dee, "Sudah, sudah. Kita joget dulu, yuk!"]);
  D.sfx('whoosh'); D.act(dee, 'cheer', 1.4); D.shout("Dum... ces... dum... ces...", 2.4, 'Dee');
  D.actAll([mia, leo], 'dance', 5, { speed: 9 });
  sc([mia, "Wah, ini lagu kesukaanku!", { anim: 'dance' }], [leo, "Lho, lagu yang tadi katanya kesukaanmu juga?"], [mia, "Aku suka semuanya!", { anim: 'dance' }]);
  D.cam([4, 8, 34], [0, 6, 0], 5, 'inOut');
  sc([dee, "Nanti kita main apa dulu, ya?"], [mia, "Main patung-patungan!"], [leo, "Tebak-tebakan juga! Hewan apa yang badannya paling gede?"], [mia, "Gajah! Eh, bukan. Dinosaurus!"]);
  D.sfx('tada'); sc([leo, "Wah, dinosaurus! Keren banget, tuh!", { anim: 'cheer' }]);
  sc([dee, "Gimana, ya, kalau ada dinosaurus datang ke pesta kita?"], [mia, "Waduh, bisa-bisa kuenya habis dimakan dia!"], [leo, "Ya, dibagi dua saja. Aku setengah, dia setengah!"]);
  sc([mia, "Pokoknya semua boleh datang. Yang pemalu juga boleh!", { face: 'smile' }]);
  D.narrate("Mereka nggak tahu, musiknya terdengar sampai jauh sekali.");
  D.sfx('sparkle');

  // =====================================================  CH 2 — REX AT HOME
  D.chapter("Bab 1", "Dinosaurus yang Kesepian", 3.0);
  D.music('lullaby'); D.place(valley); D.mood(GOLD); D.hide(dee); D.hide(mia); D.hide(leo);
  D.enter(rex, -4, 4, 0.5, 0.2); const wSad1 = D.open(rex, 'sad');
  D.wide([-4, 14, 64], [-8, 7, 0], { fov: 36, drift: 8, to: [-2, 12, 54] });
  D.narrate("Jauh di sana, di lembah yang sepi, ada seekor dinosaurus. Namanya Rex.", { gap: 0.2 });
  D.frame([rex], { dist: 40, lookH: 8, h: 8, side: 0.2 });
  sc([rex, "Graaar...", { anim: null }]);
  D.shout("(Rex tinggal sendirian. Nggak punya teman main.)", 3.2); D.sfx('sparkle');
  sc([rex, "Hoaaam... Pagi-pagi sudah sepi. Siang juga sepi.", { anim: null }], [rex, "Nggak ada yang bisa diajak main.", { anim: null }]);
  D.sfx('sparkle'); D.cut([14, 9, 42], [-4, 8, 0], 36);
  sc([rex, "Eh? Suara apa, tuh?", { anim: null }]);
  D.sfx('sparkle'); D.shout("...dum... ces... dum... ces...", 3.0, 'Jauh');
  D.act(rex, 'wow', 2.0); sc([rex, "Itu kan... MUSIK!", { anim: 'roar', face: 'wow' }]);
  D.sfx('roar'); D.shake(1.0, 0.3);
  sc([rex, "Dari balik bukit! Wah, ada yang lagi PESTA!"], [rex, "Aku pengin banget ikut! Tapi... nggak ada yang ngundang aku."]);
  D.narrate("Tiba-tiba, ada yang terbang terbawa angin.");
  D.put(note, -8, 2, 0, 16); D.show(note); D.tl.move(note, { x: 0, y: 8, z: 4 }, D.t, 4.2, 'inOut'); D.tl.turn(note, { y: 6 }, D.t, 4.2, 'linear');
  D.cut([-14, 10, 38], [-4, 10, 2], 34); D.sfx('whoosh', 0, { dur: 1.2 });
  sc([rex, "Eh, ada balon! Warnanya merah!", { anim: 'wow' }]);
  D.tl.move(note, { x: -1, y: 6, z: 7 }, D.t - 0.4, 1.0, 'inOut');
  sc([rex, "Eh, ada suratnya! Coba kubaca..."]);
  D.shout("SEMUA BOLEH DATANG! Hari ini ada pesta di padang rumput.", 3.4, 'Surat'); D.sfx('ding');
  sc([rex, "SEMUA?! Berarti aku juga boleh, dong!", { anim: 'cheer', face: 'wow' }]);
  D.act(rex, 'dance', 3.0, { speed: 8 }); sc([rex, "Aduh, aku harus siap-siap! Tapi siap-siap itu gimana?", { anim: 'dance' }]);
  D.hide(note); D.sfx('pop'); D.act(rex, 'wow', 1.8);
  sc([rex, "Pakai topi dulu, ah. Biar kayak orang pesta!"]);
  D.show(hat); D.tl.pop(hat, D.t, 0.5, false); D.sfx('ding'); D.sfx('sparkle');
  sc([rex, "Taraaa! Keren, kan?", { anim: 'cheer' }], [rex, "Terus, kadonya apa, ya? Masa aku datang nggak bawa apa-apa?"]);
  D.act(rex, 'wow', 1.6);
  sc([rex, "Bunga! Bawa bunga saja, deh!"], [rex, "Satu... dua... tiga! Cantik, kan?"], [rex, "Yah... bunganya gepeng kena cakarku."], [rex, "Nggak apa-apa, deh. Masih wangi, kok!"]);
  D.close(wSad1); D.narrate("Rex pun berangkat, pakai topi baru, sambil membawa bunga yang gepeng.");
  D.sfx('stomp'); D.sfx('stomp', 0.75);

  SP.lesson({ word: 'BALON', syl: ['BA', 'LON'], icon: 'balon', say: 'balon', fact: 'Balon bisa melayang kalau diisi gas yang lebih ringan dari udara.' });

  // =====================================================  CH 3 — PIP THE BIRD
  D.chapter("Bab 2", "Ketemu Pip", 2.8);
  D.music('playful'); D.place(jungle); D.mood(DAY); D.hide(note);
  D.enter(rex, -34, 8, Math.PI / 2, 0.2); D.act(rex, 'sad', 0.01);
  D.enter(pip, 8, 9, -0.6, 0); D.show(pip);
  D.wide([-16, 14, 58], [-6, 6, 4], { fov: 36, drift: 6, to: [-10, 11, 52] });
  D.go(rex, -8, 7.5, 7.0); D.act(rex, 'walk', 7.0); stomp(8, 0.5);
  D.narrate("Jalan di hutan itu lebar. Tapi badan Rex lebih lebar lagi!", { gap: 0.2 });
  D.shout("Gedebuk. Gedebuk. Gedebuk.", 2.2, 'Rex');
  D.cut([2, 8, 36], [6, 6, 8], 36);
  D.act(pip, 'hop', 2.4); D.sfx('squeak'); D.shout("Cuit! Cuit cuit!", 2.0, 'Pip');
  sc([pip, "Hei, hei! Awas! Cacingku keinjak, tuh!", { anim: null }]);
  D.act(rex, 'scared', 1.8); sc([rex, "Eh, maaf! Kamu kecil banget, aku nggak lihat!", { anim: 'scared' }]);
  D.frame([rex, pip], { dist: 36, lookH: 6, h: 7, side: 0.1 });
  sc([pip, "Aku Pip! Biar kecil, aku galak, lho!"], [rex, "Aku Rex. Badanku gede, tapi... aku nggak galak, kok."], [pip, "Masa, sih? Itu gigimu serem banget!"]);
  D.sfx('sparkle'); sc([rex, "Ini kan buat makan daun. Sama makan kue juga, sih!"], [pip, "Kue? Wah, aku juga suka kue!"]);
  D.act(pip, 'hop', 1.6); sc([pip, "Topimu bagus banget. Mau ke mana, sih?"], [rex, "Mau ke pesta di padang rumput! Katanya semua boleh datang."], [pip, "Oh, pestanya Mia! Aku tahu tempatnya. Dekat rumahku, kok!"]);
  sc([rex, "Kira-kira mereka mau main sama aku, nggak? Aku kan gede banget."], [pip, "Pasti mau, dong! Yang penting kan baik. Yuk, aku antar!"]);
  D.tl.walk(pip, 26, 10, D.t, 2.0, { kind: 'hop' }); D.act(pip, 'fly', 2.0);
  D.go(rex, 18, 8, 5.0); D.act(rex, 'walk', 5.0);
  sc([rex, "Pip, tungguin aku!"], [pip, "Ayo, kejar aku kalau bisa!"]);

  // =====================================================  CH 4 — THE BOUNCY MUSHROOMS
  D.chapter("Bab 3", "Jamur Trampolin", 2.8);
  D.music('sneaky');
  D.put(rex, -26, 8, Math.PI / 2); D.put(pip, -20, 9, 1.2, 0); D.cut([-8, 12, 50], [-8, 6, 8], 36);
  D.go(rex, 4, 8, 7.0); D.act(rex, 'walk', 7.0); stomp(8, 0.5);
  D.tl.walk(pip, 6, 9, D.t, 2.5, { kind: 'hop' }); D.act(pip, 'fly', 2.5);
  D.narrate("Di tengah jalan, ada tiga jamur besar. Jamurnya kenyal sekali!", { gap: 0.2 });
  sc([pip, "Awas, jangan diinjak! Nanti kamu terpental!", { anim: null }]);
  D.act(rex, 'wow', 1.6); sc([rex, "Hah? Terpental gimana?"]);
  sc([pip, "Kemarin ada tupai nginjak jamur itu. Dia terpental sampai ke bulan!"], [rex, "Ke bulan?! Terus pulangnya gimana?"], [pip, "Hehehe... bercanda! Cuma sampai ke atas pohon, kok."]);
  D.tl.walk(rex, 12, 8, D.t, 1.4); D.act(rex, 'walk', 1.4);
  sc([rex, "Aku lewat pinggir saja, deh. Pelan-pelan. Kaki kiri... kaki kanan..."]);
  D.sfx('boing'); D.shake(0.8, 0.45); D.tl.move(rex, { y: 14 }, D.t, 1.0, 'out'); D.tl.move(rex, { y: 0.2 }, D.t + 1.0, 1.0, 'in'); D.act(rex, 'scared', 2.0);
  D.shout("BOING!", 1.6, 'Jamur'); D.sfx('boing', 0.8);
  sc([rex, "WAAAAAAH!", { anim: null }]);
  D.sfx('boing'); D.tl.move(rex, { y: 18, x: 22 }, D.t, 1.2, 'out'); D.tl.move(rex, { y: 0.2, x: 26 }, D.t + 1.2, 1.2, 'in'); D.act(rex, 'scared', 2.4);
  D.tl.walk(pip, 18.5, 11, D.t + 0.4, 2.0, { kind: 'hop' });   // Pip chases along, so both fit in the next shot
  sc([rex, "Tolooong! Aku nggak bisa berhenti!", { anim: null }]);
  D.cut([18, 9, 40], [22.5, 4.5, 8], 34); sc([pip, "Awas, Rex! Berhenti!", { anim: null }]);
  D.sfx('thud'); D.shake(0.7, 0.5); D.sfx('boing', 0.6);
  sc([rex, "Aduh... kepalaku muter-muter."], [pip, "Hahaha, keren! Lagi, dong!"]);
  sc([rex, "Nggak mau lagi!", { face: 'laugh' }], [pip, "Tapi seru, kan? Ayo, ngaku!"], [rex, "Hehe... iya, sih. Seru.", { face: 'wink' }]);
  D.sfx('laughtrack'); sc([rex, "Sungainya masih jauh, nggak?"], [pip, "Sudah dekat, kok. Tinggal lewat bukit itu. Ayo!"]);

  SP.lesson({ word: 'JAMUR', syl: ['JA', 'MUR'], icon: 'jamur', say: 'jamur', fact: 'Jamur suka tumbuh di tempat yang lembap dan teduh.' });

  // =====================================================  CH 5 — THE RIVER
  D.chapter("Bab 4", "Jembatan Goyang", 2.8);
  D.music('sneaky'); D.place(riverSet);
  D.enter(rex, -52, 12, Math.PI / 2, 0.2); D.enter(pip, -44, 12, 1.4, 0); D.show(pip);
  D.wide([-24, 16, 62], [-4, 5, 0], { fov: 36, drift: 6, to: [-14, 12, 54] });
  D.go(rex, -26, 10, 6.0); D.act(rex, 'walk', 6.0); stomp(7, 0.5); D.tl.walk(pip, -20, 10, D.t, 4.5, { kind: 'hop' }); D.act(pip, 'fly', 4.5);
  D.narrate("Sekarang mereka harus menyeberang sungai. Sungainya lebar, tapi jembatannya kecil sekali.", { gap: 0.2 });
  D.frame([rex, pip], { dist: 38, lookH: 6, h: 7 });
  sc([rex, "Waduh. Jembatannya sempit banget!"], [pip, "Tenang, jembatannya kuat! Tapi sudah tua."]);
  sc([rex, "Tua banget, nggak?"], [pip, "Hmm... lebih tua dari kakekku!"], [rex, "Aku takut, Pip."], [pip, "Nggak usah takut. Aku temani, ya!"]);
  D.go(rex, -14, 10, 2.6); D.act(rex, 'walk', 2.6); D.tl.walk(pip, -11, 19, D.t, 2.6, { kind: 'hop' }); D.wait(2.6);
  sc([rex, "Kaki kanan... kaki kiri... jangan patah, ya..."]);
  D.cut([-6, 14, 34], [-4, 5, -2], 36);
  D.go(rex, -4, -2, 4.0); D.act(rex, 'walk', 4.0); D.tl.walk(pip, -3, 10.5, D.t, 4.0, { kind: 'hop' }); stomp(5, 0.6);
  sc([pip, "Tuh, kan, nggak apa-apa! Ayo, terus!"], [rex, "Aku bisa! Eh, aku beneran bisa!"]);
  D.sfx('creak'); D.shake(1.0, 0.25); D.shout("Kreeeek...", 2.0, 'Jembatan');
  sc([rex, "Eh, bunyi apa, tuh?", { anim: 'scared' }], [pip, "Bunyi apa? Sudah, jalan saja!"]);
  D.sfx('crash'); D.shake(0.8, 0.7);
  const planks = brg.userData.planks; planks.forEach((p, i) => { if (Math.abs(p.position.x) < 8) { D.tl.move(p, { y: -3 }, D.t + i * 0.05, 1.2, 'in'); D.tl.turn(p, { z: 1.2 }, D.t + i * 0.05, 1.2, 'in'); } });
  D.shout("KRAK! PATAH! BYUUR!", 2.2, 'Jembatan');
  D.act(rex, 'scared', 3.0); sc([rex, "Waduh, jembatannya patah!", { anim: 'scared' }], [pip, "Tenang, tenang! Aku cari akal dulu!", { anim: null }]);
  D.act(pip, 'fly', 2.6); D.sfx('squeak');
  sc([pip, "Pegangan yang kuat! Jangan lihat ke bawah!"], [rex, "Sudah telanjur lihat! Tinggi banget!"], [pip, "Rex, pakai ekormu!"]);
  D.cut([-6, 10, 28], [-4, 4, -2], 34); D.sfx('whoosh'); D.tl.move(pip, { y: 5 }, D.t, 0.8, 'out'); D.act(pip, 'fly', 6);   // up to where Rex can see Pip
  sc([rex, "Hah? Ekorku?"], [pip, "Iya! Ekormu kan panjang. Jadikan jembatan!"], [rex, "Oh iya! Pintar banget kamu, Pip!"]);
  D.tl.turn(rex, { y: Math.PI / 2 }, D.t, 0.5, 'out'); D.tl.move(rex, { x: 14, z: -2 }, D.t, 3.0, 'inOut'); D.act(rex, 'walk', 3.0); D.tl.move(pip, { y: 0 }, D.t, 0.8, 'in'); D.tl.walk(pip, 14, 10.5, D.t, 3.0, { kind: 'hop' }); stomp(4, 0.7);
  D.shout("Wiiii! Goyang! Goyang!", 2.2, 'Rex'); D.sfx('boing');
  D.act(rex, 'roar', 1.2); D.sfx('roar'); D.shake(1.0, 0.3);
  sc([rex, "Hore, berhasil! Aku sudah sampai!", { anim: 'cheer' }]);
  D.cut([22, 8, 28], [14, 6, 0], 34);
  sc([pip, "Wah, kamu hebat banget, Rex!"], [rex, "Makasih, Pip. Untung ada kamu!"], [pip, "Kan kamu sendiri yang berani."]);
  sc([rex, "Tapi kamu yang nolong aku. Kamu baik banget, deh!"], [pip, "Aduh, aku jadi malu. Cuit, cuit!"], [rex, "Ayo, Pip! Sebentar lagi sampai, nih!"]);

  SP.lesson({ word: 'JEMBATAN', syl: ['JEM', 'BA', 'TAN'], icon: 'jembatan', say: 'jembatan', fact: "Kalau ada jembatan, kita bisa menyeberang sungai tanpa basah." });

  // =====================================================  CH 6 — ARRIVAL
  D.chapter("Bab 5", "Tamu yang Nggak Disangka", 3.0);
  D.music('party'); D.place(meadow); D.mood(DAY);
  D.enter(dee, 0, -6.6, 0, 0.3); D.enter(mia, -7, 8, 0.2, 0.3); D.enter(leo, 7, 7, -0.2, 0.3);
  D.enter(rex, -56, -1, Math.PI / 2, 0.2); D.enter(pip, -52, -3, 1.4, 4); D.hide(pip);
  D.wide([0, 12, 46], [0, 6, 0], { fov: 36 });
  D.actAll([mia, leo, dee], 'dance', 8, { speed: 8 });
  sc([mia, "Asyik! Pestanya ramai banget!", { anim: 'dance' }], [leo, "Kuenya juga masih utuh, lho!", { anim: 'dance' }], [dee, "Lagu yang ini paling enak buat joget!", { anim: 'dance' }]);
  stomp(3, 0.4); D.sfx('stomp');
  D.act(mia, 'wow', 2.0); D.act(leo, 'wow', 2.0); D.act(dee, 'wow', 2.0); D.tl.lookAt(mia, -30, 0, D.t, 0.3); D.tl.lookAt(leo, -30, 0, D.t, 0.3);
  D.shake(0.5, 0.25); D.sfx('stomp'); sc([leo, "Eh, kok tanahnya goyang-goyang?"], [mia, "Suara musiknya kali, ya?"], [dee, "Bukan, ah. Musikku nggak sekencang itu."]);
  D.sfx('stomp'); D.shake(0.5, 0.35);
  D.tl.move(rex, { x: -22 }, D.t, 5.0, 'linear'); D.act(rex, 'walk', 5.0);
  D.cam([-6, 9, 36], [-14, 8, 0], 4.0, 'inOut'); stomp(5, 0.7);
  D.sfx('stomp'); sc([leo, "Tuh, goyang lagi!", { anim: 'scared' }], [mia, "Ada yang datang! Badannya GEDE banget!", { anim: 'scared' }]);
  D.shout("GEDEBUK... GEDEBUK... GEDEBUK...", 2.4, 'Tanah'); D.shake(2.0, 0.4);
  D.act(rex, 'roar', 1.4); D.sfx('roar'); D.shake(1.4, 0.5);
  D.cut([-4, 9, 34], [-14, 8, 0], 36);
  sc([rex, "Graaar! Halo! Aku mau ikut pesta!", { anim: 'roar' }]);
  D.actAll([mia, leo, dee], 'scared', 3.6); D.sfx('gasp');
  D.shout("AAAH!! ADA DINOSAURUS!!", 2.2, 'Semua');
  D.tl.walk(mia, 24, -14, D.t, 3.6, { run: true }); D.tl.walk(leo, 30, -10, D.t - 0.2, 4.2, { run: true }); D.tl.walk(dee, 6, -13, D.t + 0.1, 1.2, { run: true });
  D.shout("Lari! Ngumpet di balik pohon!", 2.4, 'Leo');
  D.tl.move(rex, { x: -6 }, D.t - 3, 5.0, 'linear'); stomp(5, 0.6);
  D.cam([-2, 10, 36], [-6, 7, -1], 5.4, 'inOut');
  sc([rex, "Eh, tunggu! Jangan lari! Aku cuma mau bilang halo!", { anim: 'sad' }], [rex, "Aku nggak gigit, kok!"]);
  const wSad2 = D.open(rex, 'sad');
  D.shout("...sunyi...", 2.2);
  sc([rex, "Yah, kabur lagi. Kok semuanya kabur, sih?", { anim: 'sad', face: 'sad' }]);

  // =====================================================  CH 7 — SAD REX
  D.chapter("Bab 6", "Ternyata Nggak Serem", 2.8);
  D.music('sad'); D.mood({ sunInt: 1.8, hemi: 0.5 });
  D.tl.face(rex, 0.5, D.t, 0.6); D.show(tear); D.tl.move(tear, { y: -1.8 }, D.t, 1.6, 'in');
  D.frame([rex], { dist: 40, lookH: 8, h: 8, side: 0.2 });
  sc([rex, "Tuh, kan. Gara-gara badanku kegedean, semua jadi takut.", { anim: null }]);
  sc([rex, "Ya sudah, aku pulang saja, deh.", { anim: null }], [rex, "Padahal aku cuma mau punya teman."]);
  D.hide(pip); D.enter(pip, -3, 9, 0.6, 0); D.act(pip, 'hop', 2);
  sc([pip, "Rex? Kok kamu nangis?"], [rex, "Nggak nangis, kok. Ini... keringat. Habis jalan jauh."]);
  sc([pip, "Mereka nggak benci sama kamu, Rex. Mereka cuma kaget."], [rex, "Tapi mereka lari semua, Pip."], [pip, "Tunggu saja. Nanti juga mereka balik lagi."]);
  D.tl.walk(mia, 4, 9, D.t + 1.0, 3.2); D.tl.lookAt(mia, -6, 0, D.t + 4.2, 0.3);
  D.cam([12, 6, 24], [0, 7, 0], 3.0, 'inOut');
  D.shout("(Eh, ada yang mengintip dari balik pohon.)", 2.8);
  D.show(mia); D.put(mia, 14, 6, -2.3); D.tl.walk(mia, 7, 8, D.t, 3.0);
  D.tl.walk(leo, 12, 10, D.t + 0.4, 2.8); D.tl.walk(dee, 3, -6.6, D.t + 0.6, 3.0);
  sc([mia, "Eh, lihat, deh. Dia nggak serem, kok."], [leo, "Lho, dia nangis?"], [dee, "Memangnya dinosaurus bisa nangis?"]);
  D.cut([14, 7, 22], [-2, 7, 0], 34); D.tl.lookAt(mia, -4, 0, D.t, 0.3);
  sc([mia, "Halo... kamu nggak apa-apa?"], [rex, "Maaf, ya, tadi bikin kalian kaget. Aku cuma mau ikut pesta."], [rex, "Soalnya di balon ini tulisannya semua boleh datang."]);
  sc([mia, "Lho, itu kan balonku yang lepas tadi pagi!"], [leo, "Semua boleh datang? Dinosaurus juga?"], [mia, "Iya, dong! Kan aku yang nulis."]);
  sc([rex, "Jadi... aku boleh ikut, nggak?"], [mia, "Boleh banget! Iya kan, Leo?"], [leo, "Iya, boleh! Tadi aku teriaknya cuma sedikit, kok."]);
  D.sfx('laughtrack'); sc([dee, "Kalau aku, teriaknya paling kencang! Hahaha!", { face: 'laugh' }]);
  D.sfx('sparkle'); D.hide(tear);
  sc([mia, "Kenalan dulu, yuk! Aku Mia. Ini Leo, itu Dee."], [rex, "Aku Rex! Kalau ini Pip, temanku."], [pip, "Cuit! Halo, semuanya!"]);
  D.sfx('ding'); sc([mia, "Rex, topimu lucu banget!"], [rex, "Makasih! Tapi kok agak miring, ya?"]);
  D.shout("(Mia membetulkan topi Rex. Nah, sekarang sudah pas!)", 2.6); D.sfx('click');

  // =====================================================  CH 8 — PARTY TIME
  D.chapter("Bab 7", "Pesta Paling Seru", 2.8);
  D.close(wSad2); D.music('party'); const wDance = D.open(rex, 'dance', { speed: 8 });
  const cf = conf(-2, 8, 2, 21); D.fn(6, (u, lt) => cf.userData.update(lt)); D.sfx('tada'); D.sfx('cheer');
  balloons.forEach((b, i) => { D.tl.show(b, D.t); D.tl.move(b, { y: 56 }, D.t + 0.2 + i * 0.25, 10, 'in'); });
  D.cut([14, 10, 34], [-3, 8, 0], 36); D.cam([-16, 7, 30], [-3, 9, 0], 6, 'inOut', 40);
  D.actAll([mia, leo, dee], 'dance', 16, { speed: 9 });
  sc([dee, "Ayo, semuanya! Musiknya kita kencangkan!", { anim: 'cheer' }], [mia, "Rex, kamu bisa joget, nggak?"], [rex, "Bisa, dong! Tapi biasanya aku joget sendirian.", { anim: 'dance' }]);
  sc([leo, "Sekarang bareng kita! Begini, nih. Goyang, goyang!", { anim: 'dance' }], [rex, "Begini? Goyang, goyang!", { anim: 'dance' }], [mia, "Wah, kamu jago banget, Rex!", { anim: 'dance' }]);
  D.sfx('roar'); sc([rex, "Graaar! Ini pesta PALING SERU!", { anim: 'roar' }]);
  D.narrate("Sekarang waktunya main!");
  D.music('playful');
  sc([dee, "Kita main patung, yuk! Kalau musiknya berhenti, semua harus diam!"], [leo, "Gampang! Aku paling jago diam."], [mia, "Masa? Nunggu kue saja kamu nggak bisa diam!"]);
  D.shout("♪ ♪ ♪ ♪ ♪", 2.0, 'Musik'); D.sfx('beep'); D.actAll([rex, mia, leo], 'dance', 3.6, { speed: 9 });
  D.shout("Stop!", 1.8, 'Dee'); D.sfx('beep'); D.tl.act(mia, 'cheer', D.t, D.t + 3); D.tl.act(leo, 'wow', D.t, D.t + 3);
  sc([dee, "Rex, ekormu masih goyang, tuh!"], [rex, "Aduh! Ekorku nggak mau diam, nih!"], [dee, "Hahaha! Ekornya masih mau joget!", { face: 'laugh' }]);
  D.sfx('laughtrack'); sc([mia, "Yah, Rex kalah, deh."], [rex, "Nggak apa-apa! Aku jadi juri saja, deh."]);
  D.act(rex, 'cheer', 2); sc([rex, "Yang menang... Mia! Patungnya paling bagus!"], [mia, "Hore! Makasih, Rex!", { face: 'wink' }]);
  D.go(dee, 17, 3, 2.6); D.act(dee, 'walk', 2.6);
  D.music('party'); sc([dee, "Sekarang lomba joget! Mia lawan Leo!"]);
  D.actAll([mia], 'dance', 6, { speed: 11 }); D.shout("♪ Mia muter-muter, cantik sekali! ♪", 2.6, 'Dee'); D.sfx('sparkle'); D.sfx('cheer');
  D.actAll([leo], 'dance', 6, { speed: 12 }); D.shout("♪ Leo joget kayak cacing kepanasan! ♪", 2.8, 'Dee'); D.sfx('boing');
  D.act(rex, 'dance', 6, { speed: 14 }); D.shout("♪ Rex joget, tanahnya ikut goyang! ♪", 2.4, 'Dee'); D.shake(1.2, 0.3); D.sfx('stomp'); D.sfx('stomp', 0.4);
  sc([dee, "Yang menang adalah... SEMUANYA!", { anim: 'cheer' }], [mia, "Hadiahnya medali cokelat! Semua kebagian!"], [leo, "Yang paling gede buat aku, ya?"], [mia, "Semuanya sama, Leo. Hehehe."]);
  D.sfx('laughtrack'); D.music('sneaky');
  sc([leo, "Hore, waktunya makan kue!", { anim: 'cheer' }], [mia, "Ayo, ambil piringnya!"]);
  D.close(wDance); D.go(rex, -14, 2, 2.4); D.act(rex, 'walk', 2.4);
  D.cut([-6, 10, 30], [-14, 6, 0], 36); sc([rex, "Permisi, ya... aku mau lewat..."]);
  D.tl.turn(rex, { y: -1.2 }, D.t, 0.3); D.sfx('whoosh'); D.shake(0.5, 0.2);
  sc([rex, "Aku putar badan dulu... pelan-pelan...", { anim: null }]);
  D.sfx('thud'); D.shake(0.8, 0.5); D.tl.move(cakeB, { y: 9, x: 1 }, D.t, 0.8, 'out'); D.tl.move(cakeB, { y: 3.4, x: -1, z: 6 }, D.t + 0.8, 0.8, 'in');
  D.shout("Goyang... goyang... PLAK!", 2.2, 'Kue'); D.sfx('crash');
  D.actAll([mia, leo, dee], 'wow', 2.4);
  sc([rex, "Waduh! Kuenya kena ekorku!", { anim: 'scared' }], [leo, "KUENYA!"], [mia, "Yah... kuenya jatuh di kepala Leo!"]);
  D.act(leo, 'laugh', 2); sc([leo, "Hahaha! Badanku penuh kue! Enak banget!", { face: 'laugh' }]);
  D.sfx('laughtrack'); sc([dee, "Hayo, Rex, kuenya harus diganti, lho!"], [rex, "Nanti aku bikinin, deh. Yang raksasa! Taburannya dinosaurus!"], [leo, "Taburannya yang banyak, ya! Sejuta!"], [rex, "Dua juta juga boleh!"]);

  SP.lesson({ word: 'KUE', syl: ['KU', 'E'], icon: 'kue', say: 'kue', fact: "Kue ulang tahun biasanya ada lilinnya. Sebelum ditiup, berdoa dulu, ya!" });

  // =====================================================  CH 9 — SUNSET
  D.chapter("Bab 8", "Matahari Terbenam", 2.8);
  D.music('lullaby'); D.mood(GOLD, 6);
  D.frame([mia, leo, dee, rex], { dist: 40, lookH: 7, h: 9 });
  D.tl.walk(mia, -4, 10, D.t, 2.0); D.tl.walk(leo, 6, 10, D.t, 2.0); D.tl.walk(dee, 12, 8, D.t, 2.0); D.tl.walk(rex, -16, 6, D.t, 2.4);
  D.narrate("Hari sudah sore. Mereka duduk bersama sambil melihat langit yang jingga.", { gap: 0.2 });
  sc([mia, "Rex, makasih, ya, sudah datang. Pestanya jadi tambah seru!"], [rex, "Aku yang makasih. Baru kali ini aku diajak pesta!"], [leo, "Tahun depan datang lagi, ya!"]);
  sc([rex, "Pasti! Kalian juga main ke rumahku, ya!"], [rex, "Di sana sepi banget. Kalau ada kalian, pasti ramai!"], [dee, "Nanti aku bawa musiknya!"]);
  D.hide(pip); D.enter(pip, -8, 12, 0.4, 0); D.act(pip, 'hop', 2.0);
  sc([pip, "Aku ikut juga, dong!"], [rex, "Harus, dong! Kamu kan teman pertamaku."], [pip, "Aduh, aku jadi mau nangis. Cuit!"]);
  sc([mia, "Rex, kamu tinggal di sini saja, yuk! Biar bisa main tiap hari."], [rex, "Hah, beneran? Aku boleh tinggal di sini?"], [leo, "Asyik! Tiap hari pesta!"]);
  sc([rex, "Mau! Aku mau banget!", { face: 'smile' }]);
  D.sfx('sparkle'); D.act(rex, 'roar', 1.6); D.sfx('roar'); D.shake(1.0, 0.2);
  sc([mia, "Eh, Rex, itu suara senang, ya?"], [rex, "Iya! Graaar itu artinya... makasih, teman-teman!"]);
  const cf2 = conf(-2, 8, 2, 33); D.fn(6, (u, lt) => cf2.userData.update(lt)); D.sfx('tada'); D.sfx('cheer');
  D.cam([0, 14, 44], [-2, 9, 0], 6, 'inOut', 36);
  D.narrate("Sejak hari itu, Rex nggak pernah kesepian lagi.");
  SP.lesson({ word: 'DINOSAURUS', syl: ['DI', 'NO', 'SAU', 'RUS'], icon: 'dino', say: 'dinosaurus', fact: "Dinosaurus hidup jutaan tahun yang lalu. Hebat, kamu sudah bisa mengeja kata yang panjang!" });
  SP.recap();
  D.chapter("Tamat", "Terima kasih sudah menonton!", 4.0);
  D.music(null); D.end(0.5);
}
