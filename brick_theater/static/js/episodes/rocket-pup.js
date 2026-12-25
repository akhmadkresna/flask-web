// Episode 2 — Zoe, Comet and the Missing Star Brick  (≈11 min)
import * as THREE from 'three';
import * as B from '../bricks.js';
import * as P from '../props.js';
import { Director } from '../director.js';
import { makeSpelling } from '../spelling.js';
const { C } = B;

function starBrick() {
  const sh = new THREE.Shape(), n = 5;
  for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.62 : 1.4; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
  sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.7, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 3 }); g.translate(0, 0, -0.35);
  return B.mesh(g, C.yellow, { emissive: 0xffc400, glow: 1.0, rough: 0.2 });
}
function earthTexture() {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const x = cv.getContext('2d');
  x.fillStyle = '#1f6fd6'; x.fillRect(0, 0, 512, 256);
  const rng = B.mulberry(5); x.fillStyle = '#3fae4f';
  for (let i = 0; i < 16; i++) { x.beginPath(); const cx = rng() * 512, cy = 40 + rng() * 176; for (let k = 0; k < 8; k++) { const a = (k / 8) * 7, r = 18 + rng() * 34; x.lineTo(cx + Math.cos(a) * r * 1.4, cy + Math.sin(a) * r); } x.closePath(); x.fill(); }
  x.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 26; i++) { x.beginPath(); x.ellipse(rng() * 512, rng() * 256, 20 + rng() * 40, 5 + rng() * 8, 0, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function build(stage, tl) {
  const scene = stage.scene, D = new Director(stage, tl);
  const grp = () => { const g = new THREE.Group(); scene.add(g); return g; };
  const add = (o, x = 0, y = 0, z = 0, p = scene) => { o.position.set(x, y, z); p.add(o); return o; };
  tl.voices = { Zoe: '#8fd3ff', Blip: '#9cff8f', Comet: '#ffd54a', Tikus: '#d8d8ee', Satelit: '#ffb347', 'Ubur-ubur': '#ff8fd1' };
  const SP = makeSpelling({ stage, tl, D, scene });
  scene.fog.near = 120; scene.fog.far = 330;
  const DUSK = { sky: 0xffc48c, sun: 0xffb070, sunInt: 2.4, sunPos: [-40, 26, 30], hemi: 0.5, env: 0.5, exposure: 1.05 };
  const NIGHT = { sky: 0x02030a, sun: 0xffffff, sunInt: 2.8, sunPos: [-30, 40, 30], hemi: 0.4, env: 0.35, exposure: 1.1 };
  tl.bg.color.set(DUSK.sky);

  // =====================================================  LOCATIONS
  // ---- backyard / launch pad
  const yard = grp();
  yard.add(B.baseplate(110, 80, C.green)); add(B.plate(18, 18, C.gray), 0, 0, -4, yard);
  add(B.sign('LANDASAN ROKET', 7, 1.4, { bg: '#23282e', fg: '#f7d117' }), -12, 3.2, -8, yard).rotation.y = 0.2;
  add(B.house({ w: 14, d: 9, floors: 2, color: C.tan, roof: C.red }), -28, 0, -30, yard);
  for (const [x, z, s] of [[24, -24, 1.3], [36, -10, 1.1], [-44, -14, 1.2], [14, -34, 1.5], [48, -26, 1.3]]) add(B.tree(s), x, 0, z, yard);
  add(B.fence(24), -30, 0, 22, yard);
  for (let i = 0; i < 18; i++) add(B.flower([C.pink, C.yellow, C.white, C.orange][i % 4]), -34 + ((i * 29) % 70), 0.1, 14 + ((i * 11) % 6), yard);
  add(B.lamp(), 14, 0, 6, yard); add(B.lamp(), -16, 0, 8, yard);
  // ---- workshop (inside the garage)
  const shop = grp();
  add(P.room({ w: 40, d: 22, h: 15, floor: 0xb9a37a, wall: 0xe8dcc0 }), 0, 0, 0, shop);
  add(P.workbench(), -2, 0, -7.5, shop); add(P.shelf(14, 3, 5), 13, 6, -10, shop); add(P.shelf(10, 2, 8), -15, 8, -10, shop);
  const bp = add(P.blueprint(), -2, 9, -10.2, shop);
  const model = B.rocket(); model.scale.setScalar(0.22); add(model, 3.4, 4.3, -7.5, shop); // small desk model
  const toolbox = add(B.mesh(B.rbox(4, 2, 2, 0.2), C.red), 14, 1.3, 3, shop);
  add(B.sign('BENGKEL ZOE', 9, 1.6, { bg: '#23282e', fg: '#8fd3ff' }), -14, 12.8, -10.4, shop);
  // ---- cockpit (own stars so it never clashes with the flight shots)
  const cock = grp();
  const cstars = B.starfield(800); cstars.material.fog = false; cstars.material.size = 2.2; cock.add(cstars);
  const cEarth = new THREE.Mesh(new THREE.SphereGeometry(34, 40, 28), new THREE.MeshStandardMaterial({ map: earthTexture(), roughness: 0.7, emissive: 0x0b2a66, emissiveIntensity: 0.35 })); add(cEarth, -70, 20, 150, cock);
  add(B.mesh(B.cyl(11, 11, 0.8, 32), C.dark), 0, -0.4, 1, cock);
  const ring = add(B.mesh(new THREE.TorusGeometry(14, 1.0, 10, 48), C.gray, { metal: 0.4 }), 0, 8, 14, cock);
  const dash = add(B.mesh(B.rbox(14, 2.6, 2.2, 0.3), C.dark), 0, 1.3, -4, cock); const blinkers = [];
  for (let i = 0; i < 8; i++) { const l = B.mesh(B.rbox(0.8, 0.3, 0.3, 0.05), [C.red, C.green, C.yellow, C.sky][i % 4], { emissive: [0xff3030, 0x30ff60, 0xffd030, 0x60c8ff][i % 4], glow: 1.1, cast: false }); add(l, -5.6 + i * 1.6, 2.7, -4.6, cock); blinkers.push(l); }
  tl.fn(0, 5000, (u, lt) => blinkers.forEach((l, i) => { l.scale.setScalar(0.5 + 0.5 * Math.abs(Math.sin(lt * 3 + i * 1.3))); }));
  for (const s of [-1, 1]) add(B.mesh(B.rbox(3.2, 0.8, 3.2, 0.2), C.blue), s * 4, 1.4, 1.5, cock);
  // ---- space (exterior flight)
  const space = grp();
  const stars = B.starfield(700); stars.material.fog = false; stars.material.size = 2.2; space.add(stars);
  const earth = add(new THREE.Mesh(new THREE.SphereGeometry(40, 48, 32), new THREE.MeshStandardMaterial({ map: earthTexture(), roughness: 0.7, emissive: 0x0b2a66, emissiveIntensity: 0.35 })), 38, -34, -150, space); earth.rotation.z = 0.35;
  const moonBall = add(B.mesh(new THREE.SphereGeometry(20, 32, 24), C.moon, { rough: 0.9 }), 70, 22, -90, space);
  const field = add(P.asteroidField(46, [90, 40, 30], 6), 0, 28, -30, space); tl.fn(0, 5000, (u, lt) => field.userData.update(lt));
  const sat = add(P.satellite(), 5, 30, -34, space); tl.fn(0, 5000, (u, lt) => { sat.rotation.y = lt * 0.4; });
  const jel = add(P.jelly(), 10, 24, -30, space); jel.scale.setScalar(2.4); tl.fn(0, 5000, (u, lt) => jel.userData.pose(lt));
  // ---- the Moon: landing site, crystal cave, cheese hill, star pond
  const moonSet = (seed, extra) => {
    const g = grp(); g.add(B.baseplate(130, 90, 0xa9adb6));
    const cs = B.starfield(500); cs.material.fog = false; g.add(cs);
    const rng = B.mulberry(seed);
    for (let i = 0; i < 4; i++) { const x = (rng() - 0.5) * 90, z = -30 + rng() * 55, r = 4 + rng() * 4; const c = B.mesh(new THREE.TorusGeometry(r, 0.8, 10, 32), 0x9ea2aa, { rough: 1 }); c.rotation.x = Math.PI / 2; add(c, x, 0.4, z, g); add(B.mesh(B.cyl(r, r, 0.1, 32), 0x8a8e96, { rough: 1, cast: false }), x, 0.22, z, g); }
    for (let i = 0; i < 16; i++) { const s = 0.8 + rng() * 2.2; const r = B.mesh(B.rbox(s * 1.4, s, s * 1.2, 0.3), 0x8c9099, { rough: 1 }); add(r, -55 + rng() * 110, s / 2, -40 + rng() * 22, g).rotation.set(rng(), rng() * 3, rng()); }
    const ge = add(new THREE.Mesh(new THREE.SphereGeometry(30, 40, 28), new THREE.MeshStandardMaterial({ map: earthTexture(), roughness: 0.7, emissive: 0x0b2a66, emissiveIntensity: 0.35 })), -60, 62, -120, g); ge.rotation.z = 0.35;
    if (extra) extra(g); return g;
  };
  const lightMat = new THREE.MeshStandardMaterial({ color: 0x555a66, emissive: 0x44ffcc, emissiveIntensity: 0.0, roughness: 0.3 });
  const saucer = new THREE.Group();
  { const disc = B.mesh(new THREE.SphereGeometry(4.6, 32, 16), C.teal, { metal: 0.2 }); disc.scale.y = 0.34; disc.position.y = 1.6; saucer.add(disc);
    const dome = B.mesh(new THREE.SphereGeometry(2.3, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), C.sky, { opacity: 0.55, rough: 0.05 }); dome.position.y = 2.2; saucer.add(dome);
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, l = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), lightMat); l.position.set(Math.cos(a) * 4.2, 1.45, Math.sin(a) * 4.2); saucer.add(l); }
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + 0.4; const lg = B.mesh(B.cyl(0.25, 0.25, 1.6, 8), C.dark); lg.position.set(Math.cos(a) * 3, 0.8, Math.sin(a) * 3); saucer.add(lg); }
    const ped = B.mesh(B.rbox(1.8, 0.9, 1.8, 0.2), C.dark); ped.position.set(0, 3.7, 3.0); saucer.add(ped); }
  D.subject(saucer, 'pesawat');
  const landing = moonSet(9, (g) => { const flag = new THREE.Group(); flag.add(B.mesh(B.cyl(0.12, 0.12, 7, 8), C.white)).position.y = 3.5; flag.add(B.at(B.mesh(B.rbox(3.2, 2, 0.15, 0.05), C.red), 1.7, 6, 0)); add(flag, -9, 0, -10, g); add(saucer, 21, 0.2, -9, g); saucer.rotation.z = 0.14; });
  const caveSet = moonSet(31, (g) => { add(P.cave(9), 0, 0, -16, g); const cr = add(P.crystals(9, 5), 0, 0, -9, g); cr.scale.setScalar(1.4); D.subject(cr, 'kristal'); const cr2 = add(P.crystals(6, 9), -14, 0, -6, g); cr2.scale.setScalar(1.1); add(P.rockPile(6, 3), 18, 0, -6, g); });
  const cheeseSet = moonSet(44, (g) => { D.subject(add(P.cheeseMoon(2.6), 6, 0, -36, g), 'keju', 'bukit'); for (const [x, z, s] of [[-16, -4, 0.8], [26, 4, 1.0]]) add(P.cheeseMoon(s), x, 0, z, g); });
  const pondSet = moonSet(57, (g) => { const pd = add(P.starPond(8), 0, 0, -4, g); D.subject(pd, 'kolam'); tl.fn(0, 5000, (u, lt) => pd.userData.pose(lt)); add(P.rockPile(5, 8), -16, 0, -10, g); add(P.rockPile(4, 5), 18, 0, -12, g); });
  const mice = [0, 1, 2, 3].map((i) => { const m = P.mouse(); m.scale.setScalar(1.4); add(m, 0, 0, 0, cheeseSet); m.visible = false; D.seen.add(m); return m; });
  // ---- bedroom (the end)
  const bedroom = grp();
  add(P.room({ w: 34, d: 22, h: 15, floor: 0xb08a5a, wall: 0x2c3a6a, trim: 0x6a4a2a, winSky: 0x03060f }), 0, 0, 0, bedroom);
  add(P.bed(), 0, 0, -3, bedroom); const nightLamp = add(B.mesh(new THREE.SphereGeometry(0.9, 14, 10), C.yellow, { emissive: 0xffd060, glow: 1.1, cast: false }), 9, 4.6, -8, bedroom);
  add(B.mesh(B.rbox(4, 4, 3, 0.2), 0x6a4a2a), 9, 2, -8, bedroom);

  // =====================================================  CAST
  const rocket = B.rocket(); scene.add(rocket); tl.cast(rocket); rocket.visible = false; D.seen.add(rocket);
  const zoe = B.minifig({ torso: C.white, legs: C.white, arms: C.white, helmet: true, backpack: 'space', hair: { style: 'long', color: 0x5a3417 }, face: 'smile',
    print: (x) => { x.fillStyle = '#d01012'; x.fillRect(30, 34, 22, 14); x.fillStyle = '#0a5ac2'; x.fillRect(64, 34, 22, 14); x.fillStyle = '#f7d117'; x.beginPath(); x.arc(64, 90, 8, 0, 7); x.fill(); } });
  const comet = B.dog({ color: C.white, ear: C.dark, scale: 0.95 });
  const blip = B.minifig({ torso: C.purple, legs: C.teal, arms: C.purple, hat: 'antenna', skin: 0x7ed957, face: 'sad' }); blip.userData.defaultFace = 'smile';
  [[zoe, 'Zoe'], [comet, 'Comet'], [blip, 'Blip']].forEach(([a, n]) => { scene.add(a); a.position.y = 0.2; tl.cast(a, n); a.visible = false; D.seen.add(a); });
  // zoe's helmet starts off in the workshop: helmet bubble is part of the minifig, so keep it (she is an astronaut-in-training!)
  const star = starBrick(); star.scale.setScalar(1.3); scene.add(star); star.visible = false; D.seen.add(star);
  D.subject(star, 'bata bintang', 'bata'); D.subject(rocket, 'roket', 'Pengejar Bintang'); D.subject(model, 'model'); D.subject(sat, 'satelit'); D.subject(jel, 'ubur-ubur');
  D.subject(mice, 'tikus');
  const sc = (...ls) => ls.forEach(([a, t, o]) => D.say(a, t, o));
  const conf = (x, y, z, seed) => { const c = B.confetti({ origin: new THREE.Vector3(x, y, z), spread: 8, up: 14, life: 4, seed }); scene.add(c); c.visible = false; return c; };
  const bark = (dt = 0) => D.sfx('bark', dt);

  // =====================================================  CH 1 — THE BIG IDEA (yard at sunset)
  D.music('wonder'); mood(DUSK);
  function mood(m, dur = 0) { D.mood({ ...m, dur }); }
  D.place(yard); D.wide([-48, 18, 56], [-4, 7, -4], { fov: 38, drift: 6, to: [-36, 13, 44] });
  D.chapter("Episode 2", "Zoe, Comet, dan Bata Bintang yang Hilang", 4.4);
  D.enter(zoe, -22, 12, 0.3, 0.2); D.enter(comet, -26, 13, 1.4, 0.2);
  D.narrate("Setiap malam, Zoe memandangi Bulan dari halaman belakang rumahnya.", { gap: 0.2 });
  D.go(zoe, -13, 8, 3.0); D.go(comet, -16, 9, 3.0, { run: true });
  D.frame([zoe, comet], { dist: 20, lookH: 3.6 }); D.chat(zoe, comet);
  sc([zoe, "Lihat, Comet. Bulannya muncul lagi."], [comet, "Guk!", { anim: 'excited' }], [zoe, "Pasti Bulan penuh rahasia."], [zoe, "Mungkin ada yang di atas sana sedang melihat kita juga."]);
  D.act(comet, 'sniff', 1.8); sc([comet, "Hmm, hmm... guk?"]);
  sc([zoe, "Kamu nggak mengira Bulan itu terbuat dari keju, kan?"], [comet, "...Guk!", { face: 'wow' }], [zoe, "Ha! Berarti jawabannya iya.", { face: 'laugh' }]);
  sc([zoe, "Bagaimana kalau kita ke sana? Benar-benar ke sana?", { anim: 'wow' }], [comet, "Guk guk!", { anim: 'jump' }], [zoe, "Kita butuh roket. Yang besar."], [zoe, "Ayo ke bengkelku. Aku punya ide!", { anim: 'cheer' }]);

  // =====================================================  CH 2 — THE WORKSHOP
  D.chapter("Bab 1", "Bengkel Zoe", 3.0);
  D.music('playful'); D.place(shop); mood({ sky: 0xe8dcc0, sun: 0xfff4e0, sunInt: 1.5, sunPos: [-10, 40, 40], hemi: 0.95, env: 0.9 });
  D.enter(zoe, -8, 11, 0, 0.2); D.enter(comet, -3, 12, 0.5, 0.2);
  D.wide([2, 12, 44], [0, 5.5, -2], { fov: 36, drift: 6, to: [-2, 11, 36] });
  D.go(zoe, -4, 4, 2.4); D.go(comet, 2, 4.5, 2.4, { run: true });
  D.narrate("Zoe sudah lama sekali menggambar roketnya.", { gap: 0.2 });
  D.frame([zoe], { dist: 20, lookH: 6, side: -0.2 });
  sc([zoe, "Ini dia. Cetak biru nomor satu!", { anim: 'point' }], [zoe, "Kepala roket, tiga sirip, jendela untukmu, dan mesin besar di belakang."], [comet, "Guk?", { anim: 'talk' }], [zoe, "Iya, ada tempat duduk untukmu. Yang empuk sekali."]);
  D.sfx('whoosh'); D.fn(1.2, () => {});
  sc([comet, "...", { anim: 'sniff' }]);
  D.show(toolbox); D.act(comet, 'jump', 0.8); D.sfx('boing');
  sc([zoe, "Comet! Itu kunci inggris andalanku. Kembalikan!", { anim: 'scared' }], [comet, "Mrrf mrrf mrrf.", { face: 'laugh' }], [zoe, "Kunci inggris nggak boleh digigit. Itu dari logam."], [comet, "Guk.", { anim: 'sad' }]);
  D.narrate("Jadi Zoe memberinya mainan karet yang berbunyi.");
  D.sfx('squeak'); D.sfx('squeak', 0.5); sc([comet, "Cit! Cit! Guk!", { anim: 'excited' }], [zoe, "Sempurna. Sekarang aku bisa membangun dengan tenang."]);
  D.frame([zoe], { dist: 20, lookH: 6, side: 0.2 });
  sc([zoe, "Pertama, model kecil. Kalau model ini bisa terbang, yang besar pasti bisa juga."], [zoe, "Sirip dulu. Lalu kepalanya. Lalu... bahan rahasianya.", { face: 'wink' }]);
  model.visible = true; model.userData.parts.forEach((p, i) => { D.tl.pop(p, D.t + 0.4 + i * 0.35, 0.35, i % 3 === 0); });
  D.wait(0.2); D.sfx('click', 0.6); D.sfx('pop', 1.2);
  D.act(zoe, 'cheer', 4.4); sc([zoe, "Taraa! Roket mungil!", { anim: 'cheer' }], [comet, "Guk! Guk!", { anim: 'jump' }]);
  sc([zoe, "Sekarang kita uji coba. Mundur, Comet."], [zoe, "Tiga... dua... satu..."]);
  D.sfx('whoosh'); D.tl.move(model, { y: 14 }, D.t, 1.4, 'in'); D.shake(0.6, 0.3);
  D.act(comet, 'scared', 1.8); sc([comet, "Auuuuu!", { anim: 'scared' }]);
  D.sfx('thud'); D.tl.hide(model, D.t); D.shout("...duk!", 1.6, 'Model');
  sc([zoe, "Aduh. Menabrak langit-langit.", { face: 'laugh' }], [zoe, "Nggak apa-apa. Namanya juga model percobaan."], [zoe, "Mesinnya harus dibuat lebih lembut sedikit."]);
  D.tl.show(model, D.t); D.tl.move(model, { y: 4.3 }, D.t, 0.01);
  sc([zoe, "Nah! Beres. Sekarang aku catat daftarnya."]);
  D.shout("Satu, sayap logam. Dua, camilan luar angkasa. Tiga, daftar yang panjaaang...", 3.6, 'Zoe');
  sc([comet, "Guk?", { anim: 'talk' }], [zoe, "Camilan! Untukmu juga. Biskuit anjing dan keju bulan."]);
  sc([comet, "!!!", { anim: 'excited', face: 'wow' }], [zoe, "Sudah kuduga kamu suka."]);
  D.narrate("Tapi roket yang asli terlalu besar untuk bengkel. Mereka harus membangunnya di luar.");
  sc([zoe, "Ayo, Comet. Ke landasan peluncuran!", { anim: 'cheer' }]);

  // =====================================================  CH 3 — BUILD DAY
  D.chapter("Bab 2", "Hari Membangun", 3.0);
  D.music('cozy'); D.place(yard); mood(DUSK);
  D.hide(model); rocket.visible = false;
  D.enter(zoe, -14, 11, 0.4, 0.2); D.enter(comet, -17, 12, 1.2, 0.2); D.put(rocket, 0, -4);
  D.wide([-34, 12, 46], [-2, 7, -4], { fov: 38, drift: 8, to: [-22, 10, 38] });
  D.go(zoe, -7, 6, 3.0); D.go(comet, -10, 7, 3.0, { run: true });
  D.narrate("Membangun roket itu kerja keras. Zoe mulai dari matahari terbit... atau mungkin dari makan siang.", { gap: 0.2 });
  D.frame([zoe], { dist: 22, lookH: 5.4 }); D.sfx('tada');
  const tw = rocket.userData.parts, order = [10, 7, 8, 9, 0, 1, 2, 3, 5, 6, 4];
  sc([zoe, "Pertama mesinnya. Itu bagian yang paling berat."]);
  D.show(rocket); rocket.position.y = -0.85;
  order.forEach((idx, i) => { D.tl.pop(tw[idx], D.t + 0.6 + i * 0.9, 0.4, false); D.tl.sfx(i % 2 ? 'click' : 'pop', D.t + 0.6 + i * 0.9); });
  D.cam([-20, 9, 36], [-2, 8, -4], 5, 'inOut');
  sc([comet, "Guk!", { anim: 'excited' }], [zoe, "Pegang baut ini, Comet. Eh, jangan dimakan.", { face: 'laugh' }], [zoe, "Berikutnya sirip. Harus pas sama panjangnya."], [comet, "Guk. (Hmm, hmm.) Guk.", { anim: 'sniff' }], [zoe, "Yang itu miring. Biar kuperbaiki."]);
  D.act(zoe, 'cheer', 1.6); sc([zoe, "Sekarang jendelanya! Supaya kamu bisa melihat bintang.", { anim: 'point' }]);
  sc([comet, "Auuu!", { anim: 'excited' }], [zoe, "Terakhir, kepala roketnya. Sebentar..."]);
  D.sfx('tada'); D.wait(0.4);
  sc([zoe, "Selesai! Roketku sendiri!", { anim: 'cheer' }], [comet, "Guk guk guk!", { anim: 'jump' }]);
  D.cam([-14, 12, 30], [0, 9, -4], 4, 'inOut');
  sc([zoe, "Tapi roketnya butuh bahan bakar. Bahan bakar sungguhan."], [zoe, "Aku sudah membuatnya. Rasa anggur dan lemon."], [comet, "Guk?", { face: 'wow' }], [zoe, "Tenang. Itu cuma untuk mesin."]);
  D.sfx('pop'); D.shout("gluk... gluk... gluk...", 2.4, 'Bensin');
  sc([zoe, "Nah. Tangkinya penuh!", { anim: 'cheer' }]);
  sc([zoe, "Roket butuh nama. Bagaimana kalau... Pengejar Bintang?"], [comet, "Guk!", { face: 'smile' }], [zoe, "Pengejar Bintang, deal!"]);
  D.narrate("Matahari mulai tenggelam, dan bintang-bintang muncul satu per satu.", { gap: 0.2 });
  D.tl.sky(0x3a2f66, D.t, 3.5); D.mood({ sunInt: 1.6, hemi: 0.35, dur: 3 });
  D.frame([zoe, comet], { dist: 22, lookH: 4 }); D.chat(zoe, comet);
  sc([zoe, "Comet, tahu nggak bagian terbaik dari luar angkasa?"], [comet, "Guk?"], [zoe, "Camilan luar angkasa! Dan keju luar angkasa!", { face: 'laugh' }], [comet, "Auuu!", { anim: 'excited' }]);
  sc([zoe, "Oke. Helm sudah dipakai. Sabuk sudah dipasang. Siap?"], [comet, "Guk!", { anim: 'jump' }]);
  D.go(zoe, 1.5, 3, 1.7); D.go(comet, -1.2, 3.6, 1.7, { run: true }); D.wait(1.8);
  D.act(zoe, 'jump', 0.5); D.act(comet, 'jump', 0.5); D.wait(0.5); D.hide(zoe); D.hide(comet); D.sfx('click');

  SP.lesson({ word: 'ROKET', syl: ['RO', 'KET'], icon: 'roket', say: 'roket', fact: 'Roket menyemburkan api supaya bisa terbang jauh ke luar angkasa.' });

  // =====================================================  CH 4 — LIFT-OFF
  D.chapter("Bab 3", "Lepas Landas!", 2.6);
  D.music('space'); D.mood({ sky: 0x0b0d2a });
  D.wide([-14, 9, 22], [0, 8, -4], { fov: 36 });
  for (const n of ['10', '9', '8', '7', '6', '5', '4', '3', '2', '1']) { D.tl.say('', n + '…', D.t, 0.95); D.sfx('beep'); D.t += 1.0; }
  D.tl.say('', "MELUNCUR!", D.t, 1.7); D.sfx('rocket', 0, { dur: 4.4 });
  D.tl.step(rocket.userData.flame, 'visible', true, D.t); D.shake(3.2, 0.7);
  tl.move(rocket, { y: -0.85 }, D.t, 0.01).move(rocket, { y: 170 }, D.t + 0.1, 3.4, 'inCubic');
  D.cam([-14, 9, 22], [0, 8, -4], 0.5, 'inOut'); D.t += 0.1;
  tl.cam([-8, 40, 34], [0, 70, -4], D.t + 0.2, 3.0, 'in');
  D.t += 3.6;

  // =====================================================  CH 5 — IN THE COCKPIT
  D.chapter("Bab 4", "Luar Angkasa Itu Luas", 2.8);
  D.music('wonder'); D.place(cock); D.mood({ sky: 0x02030a, sunInt: 1.6, hemi: 0.7 }); D.hide(rocket);
  D.enter(zoe, -3.6, 1.6, Math.PI, 0.2); D.enter(comet, 3.6, 1.8, Math.PI, 0.2); const wSitZ = D.open(zoe, 'sit'), wSitC = D.open(comet, 'sit');
  D.cut([0, 5.6, -16], [0, 4.2, 4], 34); D.cam([0, 5.2, -13], [0, 4.2, 4], 6, 'inOut');
  sc([zoe, "Wiiii! Kita di luar angkasa! Lihat bintang-bintangnya!", { anim: 'cheer' }], [comet, "Guk!", { anim: 'excited' }]);
  D.sfx('sparkle'); sc([zoe, "Banyak sekali. Aku nggak sanggup menghitungnya."], [zoe, "Bola biru di sana itu... rumah kita!"], [comet, "Auuuu.", { anim: 'talk' }]);
  D.cut([2, 6, -16], [-5, 5.2, 4], 34); sc([zoe, "Kecil sekali. Tapi cantik banget."], [zoe, "Comet, sadar nggak? Semua orang yang kita kenal ada di bola kecil itu."], [comet, "...", { anim: 'sniff' }], [zoe, "Sudahlah. Ayo ke Bulan."]);
  D.shout("Bip... bip... bip...", 2.6, 'Komputer'); D.sfx('beep'); D.sfx('beep', 1);
  sc([zoe, "Komputer, berapa lama lagi sampai ke Bulan?"], [zoe, "Komputer? Halo?"], [comet, "Guk?", { anim: 'talk' }]);
  D.shout("Silakan tekan tombol merah yang besar.", 2.4, 'Komputer'); D.sfx('beep');
  sc([zoe, "Yang mana tombol merah yang besar?"], [comet, "Guk!", { anim: 'jump', face: 'wow' }], [zoe, "Jangan, Comet! Jangan...!"]);
  D.sfx('boing'); D.sfx('whoosh', 0, { dur: 1 }); D.shake(1.2, 0.5);
  D.act(zoe, 'scared', 2); D.act(comet, 'scared', 2); sc([zoe, "AAAH!", { anim: null }], [comet, "Guk?! Guk!", { anim: null }]);
  D.mood({ sunInt: 1.0 }); D.sfx('rumble', 0, { dur: 3 });
  sc([zoe, "Itu tombol KECEPATAN. Aduh!", { face: 'laugh' }], [comet, "Kuing.", { anim: 'sad' }], [zoe, "Nggak apa-apa. Berarti kita sampai lebih cepat."]);
  D.narrate("Luar angkasa itu luas. Luas sekali. Dan sunyi sekali.");
  sc([zoe, "...Comet? Kayaknya aku lapar."], [comet, "Guk.", { anim: 'talk' }], [zoe, "Waktunya camilan luar angkasa!", { anim: 'cheer' }]);
  D.sfx('pop'); D.shout("Kriuk. Nyam. Kriuk.", 2.8, 'Comet');
  sc([zoe, "Ini biskuit terenak di dunia."], [comet, "Nyam nyam guk.", { face: 'laugh' }], [zoe, "Jangan habiskan sekantong penuh!"], [comet, "...Sendawa.", { face: 'wink' }]);
  D.sfx('laughtrack'); D.act(zoe, 'laugh', 2.2);

  // =====================================================  CH 6 — SPACE TRAFFIC
  D.chapter("Bab 5", "Lalu Lintas Luar Angkasa", 2.8);
  D.close(wSitZ); D.close(wSitC); D.hide(zoe); D.hide(comet); D.music('chase'); D.place(space); D.show(rocket); rocket.visible = true;
  D.tl.turn(rocket, { z: -1.25 }, D.t, 0.01); D.tl.move(rocket, { x: -60, y: 28, z: -30 }, D.t, 0.01);
  D.tl.move(rocket, { x: 60, y: 30, z: -30 }, D.t + 0.1, 8, 'linear'); D.tl.hide(moonBall, 0.01);
  D.show(moonBall); moonBall.position.set(70, 22, -90);
  D.cut([-4, 22, 50], [-6, 28, -30], 36); D.cam([6, 26, 50], [0, 30, -30], 8, 'inOut');
  D.sfx('whoosh', 0, { dur: 8 });
  D.shout("Wuuus!", 1.6, 'Roket');
  D.narrate("Pengejar Bintang melesat melewati satelit yang kesepian.", { gap: 0.2 });
  D.cut([8, 34, 42], [5, 30, -34], 34);
  D.shout("Bip bup. Halo, para pengelana! Aku Satelit Satu.", 3.4, 'Satelit'); D.sfx('beep');
  D.shout("Aku sudah menunggu di sini selama empat puluh tujuh tahun.", 3.2, 'Satelit');
  D.shout("Nggak ada yang pernah menyapa. Bup. Halo!", 3.2, 'Satelit'); D.sfx('beep', 0.6);
  D.cut([-6, 22, 50], [0, 28, -30], 36);
  D.shout("\"Halo, Satelit Satu!\" teriak Zoe dan Comet.", 3.0); D.sfx('pop');
  D.shout("Bup. Bip. Terima kasih!", 2.4, 'Satelit'); D.sfx('ding');
  D.narrate("Tapi di depan ada sesuatu yang sama sekali nggak ramah. Ladang asteroid!");
  D.music('chase');
  D.cut([-10, 24, 42], [-4, 28, -30], 36); D.sfx('rumble', 0, { dur: 6 }); D.shake(6, 0.35);
  D.tl.move(rocket, { x: 60, y: 30, z: -30 }, D.t, 0.01);
  tl.move(rocket, { x: -48, y: 26, z: -30 }, D.t + 0.1, 0.01); tl.move(rocket, { x: -10, y: 33, z: -30 }, D.t + 0.2, 2.2, 'inOut'); tl.move(rocket, { x: 18, y: 24, z: -30 }, D.t + 2.4, 2.2, 'inOut'); tl.move(rocket, { x: 58, y: 29, z: -30 }, D.t + 4.6, 2.0, 'inOut');
  D.shout("\"Batu! Batu di mana-mana!\" teriak Zoe.", 2.6); D.sfx('gasp');
  D.shout("\"Guk guk guk!\" gonggong Comet. (Artinya: belok kiri!)", 3.2); D.sfx('bark');
  D.cut([6, 34, 36], [10, 28, -30], 38); D.sfx('boing');
  D.shout("\"Kiri! Kanan! Atas! Bawah!\" seru Zoe.", 2.4);
  D.shout("Menghindar! Merunduk! Berputar!", 1.9); D.sfx('whoosh');
  D.cut([-14, 20, 40], [-2, 30, -30], 36);
  D.shout("\"Kita lolos!\" tawa Zoe.", 2.2); D.sfx('cheer');
  D.narrate("Seumur hidup, Zoe belum pernah mengemudi secepat itu.");

  D.music('wonder'); D.tl.move(rocket, { x: 30, y: 36, z: -30 }, D.t, 0.01); D.tl.move(rocket, { x: -60, y: 36, z: -30 }, D.t, 0.01);
  D.tl.turn(rocket, { z: 1.25 }, D.t, 0.01); D.tl.move(rocket, { x: -50, y: 30, z: -36 }, D.t + 0.05, 0.01);
  D.cut([-52, 28, 18], [-50, 30, -34], 36); D.tl.move(rocket, { x: -2, y: 31, z: -36 }, D.t + 0.1, 5, 'inOut');
  D.sfx('sparkle'); D.narrate("Tiba-tiba sesuatu yang besar, lembut, dan merah muda melayang di depan roket.");
  jel.position.set(-14, 31, -36);
  D.cut([-24, 33, -6], [-14, 31, -36], 36); D.tl.move(jel, { x: -4, y: 31 }, D.t, 6, 'inOut'); D.sfx('boing');
  D.shout("\"Ubur-ubur luar angkasa!\" Zoe tersentak.", 2.4); D.sfx('gasp');
  D.shout("Blub... blub... Halo, roket kecil.", 2.8, 'Ubur-ubur'); D.sfx('bloop');
  D.shout("Tenang saja. Aku cuma kelihatan seram. Aslinya empuk sekali.", 3.4, 'Ubur-ubur');
  D.shout("\"Halo, ubur-ubur!\" kata Zoe. \"Arah ke Bulan lewat mana?\"", 3.4);
  D.shout("Blub. Lurus saja, lalu belok kanan di batu abu-abu yang besar.", 3.4, 'Ubur-ubur');
  D.shout("Terima kasih! Main ke Bumi, ya!", 2.8, 'Zoe');
  D.shout("Blub. Aku mau sih, tapi badanku terlalu goyang untuk naik tangga.", 3.4, 'Ubur-ubur'); D.sfx('laughtrack');
  D.narrate("Ubur-ubur itu melambai pelan dengan satu tentakelnya yang panjang.");
  D.sfx('whoosh'); D.tl.move(rocket, { x: 60, y: 34, z: -36 }, D.t, 3.0, 'in'); D.tl.move(jel, { x: -14 }, D.t, 3.0);
  D.narrate("Bulan makin dekat. Makin besar. Makin abu-abu. Dan penuh kawah.", { gap: 0.2 });

  SP.lesson({ word: 'UBUR-UBUR', syl: ['U', 'BUR-', 'U', 'BUR'], icon: 'ubur', say: 'ubur-ubur', fact: 'Kata yang diulang seperti ubur-ubur disebut kata ulang. Pakai tanda strip di tengahnya!' });

  // =====================================================  CH 7 — THE MOON
  D.chapter("Bab 6", "Akhirnya, Bulan!", 2.6);
  D.music('space'); D.place(landing); D.mood(NIGHT); D.hide(rocket);
  tl.move(rocket, { x: 0, y: 60, z: -6 }, D.t, 0.01); tl.turn(rocket, { z: 0 }, D.t, 0.01); D.show(rocket);
  D.tl.hide(moonBall, D.t); // the landscape is the Moon now
  D.cut([-30, 12, 36], [0, 16, -6], 36);
  D.sfx('rocket', 0, { dur: 3.4 }); D.tl.move(rocket, { y: -0.65 }, D.t + 0.1, 3.4, 'out'); D.tl.step(rocket.userData.flame, 'visible', true, D.t);
  D.cam([-22, 9, 30], [0, 5, -6], 3.4, 'out'); D.t += 3.6; D.tl.step(rocket.userData.flame, 'visible', false, D.t);
  D.sfx('thud'); D.shake(0.5, 0.4);
  D.enter(zoe, 4, 3, 0, 0.2); D.enter(comet, 6.5, 4.5, 0.6, 0.2);
  D.sfx('pop');
  D.frame([zoe, comet], { dist: 24, lookH: 4 });
  sc([zoe, "Kita sampai! Bulan!", { anim: 'cheer' }], [comet, "Guk guk!", { anim: 'jump' }]);
  D.narrate("Zoe melangkah kecil. Lalu, karena gravitasinya lemah, dia melompat tinggi sekali.");
  D.walk(zoe, -6, 9, 3.0); D.act(zoe, 'jump', 0.8);
  sc([zoe, "Wah! Aku bisa melompat TINGGI banget!", { anim: 'cheer' }], [comet, "Guk? Guk! Guk guk!", { anim: 'jump' }], [zoe, "Adu cepat ke batu itu!"]);
  D.go(zoe, 14, 5, 2.4, { kind: 'hop' }); D.go(comet, 16, 6, 2.0, { run: true }); D.wait(2.8);
  sc([zoe, "Curang, kamu kan punya empat kaki!"], [comet, "Guk.", { face: 'wink' }], [zoe, "Ayo kita jelajahi. Jangan jauh-jauh."]);
  D.cut([12, 8, 22], [2, 4, 6], 34);
  D.act(zoe, 'wave', 2); sc([zoe, "Halo, Bulan! Ada orang di rumah?", { anim: 'wave' }]);
  D.shout("...rumah... rumah... rumah...", 2.6, 'Gema'); D.sfx('sparkle');
  sc([comet, "Guk?", { anim: 'sniff' }]); D.act(comet, 'sniff', 1.8); bark(1.8);
  sc([zoe, "Ada apa, Comet?"]);
  D.go(comet, 17, -2, 2.4, { run: true }); D.go(zoe, 15, -1, 2.6);
  D.cam([2, 8, 24], [10, 4.5, -2], 4, 'inOut');
  sc([comet, "Guk! Guk!", { anim: 'excited' }], [zoe, "Tunggu aku, aku nggak bisa melompat secepat itu!"]);
  D.sfx('alien');

  SP.lesson({ word: 'BULAN', syl: ['BU', 'LAN'], icon: 'bulan', say: 'bulan', fact: 'Bulan berputar mengelilingi Bumi.' });

  // =====================================================  CH 8 — MEET BLIP
  D.chapter("Bab 7", "Sahabat di Bulan", 2.8);
  D.music('sad'); D.enter(blip, 17.6, -5.8, 0.5, 0.2); const wBSit = D.open(blip, 'sit'), wBSad = D.open(blip, 'sad');
  D.put(zoe, 10.2, 0.4, 0.95); D.put(comet, 12.6, 2.0, 0.8);
  D.cut([15.5, 5.6, 9], [16.5, 4.0, -4.5], 34);
  D.sfx('alien'); D.act(blip, 'wow', 1.4);
  sc([blip, "Oh! Halo. Kamu mengagetkanku.", { anim: 'wow' }], [zoe, "Maaf! Aku Zoe. Ini Comet."], [comet, "Guk!", { anim: 'excited' }]);
  D.yaw(blip, -0.85, 0.2); D.chat(zoe, blip);
  sc([blip, "Aku Blip. Aku datang dari tempat yang sangat jauh."], [zoe, "Kamu kelihatan sedih. Ada apa?"], [blip, "Pesawatku rusak. Bata bintangnya hilang."], [blip, "Tanpa itu, mesinnya nggak bisa menyala."]);
  sc([zoe, "Bata bintang itu bentuknya seperti apa?"], [blip, "Kuning. Berkilau. Bentuknya seperti bintang. Itu yang membuat pesawatku jalan."], [blip, "Terlepas waktu aku mendarat. Aku sudah menunggu di sini... lama sekali."]);
  sc([comet, "Kuing.", { anim: 'sad' }], [zoe, "Jangan sedih. Kami bantu mencarinya."], [blip, "Sungguh? Kalian mau menolong orang asing?"]);
  sc([zoe, "Kamu bukan orang asing lagi. Kamu Blip.", { anim: 'cheer' }], [blip, "...Terima kasih. Belum pernah ada yang bilang begitu padaku."], [comet, "Guk!", { anim: 'jump' }]);
  D.close(wBSit); D.close(wBSad); D.act(blip, 'cheer', 2.0);
  sc([zoe, "Terakhir kamu lihat di mana?"], [blip, "Dia menggelinding. Mungkin ke gua kristal... atau bukit keju... atau kolam bintang."]);
  sc([zoe, "Tiga tempat! Kita periksa semuanya."], [comet, "Guk guk guk!", { anim: 'excited' }], [blip, "Aku tunggu di pesawatku. Aku nggak bisa jalan jauh."]);
  sc([zoe, "Ayo, Comet. Berburu harta karun!", { anim: 'cheer' }]);

  // =====================================================  CH 9 — CRYSTAL CAVE
  D.chapter("Bab 8", "Gua Kristal", 2.8);
  D.music('spooky'); D.place(caveSet); D.hide(blip); D.hide(rocket); D.mood({ sunInt: 1.5, hemi: 0.5 });
  D.enter(zoe, -4, 12, 0, 0.2); D.enter(comet, 0, 13, 0, 0.2);
  D.wide([-6, 11, 38], [0, 5, -8], { fov: 36, drift: 6, to: [-2, 9, 30] });
  D.go(zoe, -2, 4, 3.0); D.go(comet, 1, 5, 3.0, { run: true });
  D.narrate("Gua itu berkilau dengan segala warna pelangi.", { gap: 0.2 });
  D.frame([zoe, comet], { dist: 22, lookH: 4.4 });
  sc([zoe, "Wow... lihat kristal-kristal itu!", { anim: 'wow' }], [comet, "Guk.", { anim: 'sniff' }], [zoe, "Seperti pelangi yang tersangkut di tanah."]);
  D.shout("Zoe? Zoe? Zoe? ... Zoe?", 2.4, 'Gema'); D.sfx('sparkle');
  sc([zoe, "Siapa itu? ...Oh, cuma gema.", { face: 'laugh' }], [zoe, "Halo! Ada bata bintang di sini?"]);
  D.shout("...di sini... di sini... di sini...", 2.6, 'Gema');
  sc([comet, "Guk?", { anim: 'wow' }], [zoe, "Itu gema, Sayang. Dia cuma menirukanku."], [zoe, "Aku suka pizza. Aku suka keju. Aku suka—"]);
  D.shout("...keju... keju... keju...", 2.6, 'Gema');
  sc([comet, "Guk guk!", { anim: 'excited' }], [zoe, "Jangan teralihkan, Comet. Kita lagi mencari."]);
  D.go(comet, 4, -4, 2.4, { run: true }); D.go(zoe, 2, -2, 2.4); D.cam([8, 8, 14], [0, 3, -8], 4, 'inOut');
  D.act(comet, 'dig', 2.6); bark(0.4);
  sc([zoe, "Kamu menemukan sesuatu?", { anim: 'wow' }]); D.sfx('pop');
  sc([comet, "...(dengus)... Guk.", { anim: 'sad' }], [zoe, "Kristal kuning. Bukan bata bintang. Tapi bagus usahamu."]);
  D.go(zoe, -10, -2, 2.4); D.go(comet, -8, -4, 2.2, { run: true }); D.cut([-22, 8, 6], [-12, 3, -6], 34);
  sc([zoe, "Mungkin dia menggelinding ke sini."], [zoe, "Hmm. Kristal. Kristal lagi. Dan... kristal hijau."], [zoe, "Tunggu. Yang itu goyang."]);
  D.sfx('thud'); D.shake(0.8, 0.4); D.act(zoe, 'scared', 1.8); D.act(comet, 'scared', 1.8);
  sc([zoe, "Guanya bergetar!", { anim: 'scared' }], [comet, "Guk?!", { anim: 'scared' }]);
  D.sfx('rumble', 0, { dur: 2 }); D.shout("...gruduk... gruduk... DUK.", 2.4, 'Gua');
  sc([zoe, "Cuma batu. Batu yang jatuh.", { anim: 'talk', face: 'laugh' }], [comet, "...", { face: 'wink' }]);
  sc([zoe, "Nggak ada di sini. Bata Blip nggak ada di gua."], [zoe, "Tujuan berikutnya: bukit keju!", { anim: 'cheer' }], [comet, "Guk guk!", { anim: 'jump' }]);

  SP.lesson({ word: 'KRISTAL', syl: ['KRIS', 'TAL'], icon: 'kristal', say: 'kristal', fact: 'Kristal berkilau karena tersusun rapi dari bagian-bagian yang sangat kecil.' });

  // =====================================================  CH 10 — CHEESE HILL
  D.chapter("Bab 9", "Bukit Keju", 2.8);
  D.music('playful'); D.place(cheeseSet); D.hide(rocket); D.mood({ sunInt: 2.4, hemi: 0.6 });
  D.enter(zoe, -10, 14, 0, 0.2); D.enter(comet, -5, 15, 0, 0.2);
  D.wide([-14, 12, 38], [4, 6, -10], { fov: 38, drift: 6, to: [-8, 10, 32] });
  D.go(zoe, 0, 7, 3.0); D.go(comet, 5, 8, 3.0, { run: true });
  D.narrate("Dan di bukit berikutnya, ada kejutan terbesar dari seluruh perjalanan.", { gap: 0.2 });
  D.frame([zoe, comet], { dist: 22, lookH: 4.4 });
  sc([zoe, "Comet. Comet! Itu... itu...", { anim: 'wow' }], [zoe, "BENAR-BENAR TERBUAT DARI KEJU!", { anim: 'cheer' }], [comet, "GUK GUK GUK!", { anim: 'jump' }]);
  D.sfx('tada'); sc([zoe, "Aku nggak percaya. Semua cerita itu benar!"]);
  D.sfx('pop'); sc([comet, "Nyam nyam nyam guk.", { face: 'laugh' }], [zoe, "Comet! Kita mencari bata bintang, bukan makan siang."], [comet, "...Satu gigitan kecil saja?"], [zoe, "Oke. Satu gigitan kecil.", { face: 'wink' }]);
  D.sfx('pop'); D.shout("...gigit... gigit...", 2.2, 'Comet');
  D.put(zoe, 8, -0.5, 1.8); D.put(comet, 10.8, 1.4, 1.8);
  mice.forEach((m, i) => { const [mx, mz] = [[15.2, -2.2], [18, -4.2], [15.6, -6.4], [19, -7.6]][i]; D.show(m); D.put(m, mx, mz, -1.57 + (i % 2) * 0.4, 0.1); });
  D.cut([8, 7, 20], [14, 3, -6], 36); D.sfx('squeak'); D.sfx('squeak', 0.4);
  D.shout("Cit! Cit!", 1.6, 'Tikus');
  sc([zoe, "Oh! Kamu punya teman, Comet. Telinganya kecil-kecil.", { anim: 'wow' }]);
  D.shout("Cit! Siapa yang menggigiti rumah kami?!", 2.8, 'Tikus');
  sc([zoe, "Maaf banget! Kami nggak tahu ada yang tinggal di sini!", { anim: 'scared' }], [comet, "Kuing. Guk.", { anim: 'sad' }]);
  D.shout("Cit. Nggak apa-apa. Kami maafkan.", 2.8, 'Tikus');
  D.shout("Cit. Tapi kalian harus bayar dengan sebuah lagu!", 2.8, 'Tikus'); D.sfx('squeak');
  sc([zoe, "Lagu? Em... oke! Bagaimana kalau yang ini?", { anim: 'talk' }]);
  D.music('party'); D.shout("Bulan, bulan, bulan keju,", 2.2, 'Zoe'); D.shout("Bersinar di malam hari,", 2.0, 'Zoe');
  D.shout("Tikus, anjing, aku, dan bulan,", 2.4, 'Zoe'); D.shout("Semua senang hati!", 2.2, 'Zoe');
  D.actAll([zoe, comet], 'dance', 9, { speed: 8 }); mice.forEach((m, i) => D.tl.pop(m, D.t - 4 + i * 0.4, 0.4, false));
  D.sfx('cheer'); D.shout("Cit cit! Hore!", 2.2, 'Tikus');
  D.music('playful');
  sc([zoe, "Terima kasih. Ada yang lihat bata bintang berwarna kuning?"], [comet, "Guk?", { anim: 'talk' }]);
  D.shout("Cit. Ada! Tadi pagi dia menggelinding lewat sini.", 3.0, 'Tikus');
  D.shout("Cit. Turun bukit, menuju kolam yang bercahaya!", 3.0, 'Tikus');
  sc([zoe, "Kolam bintang! Terima kasih banyak!", { anim: 'cheer' }], [zoe, "Nanti kami bawakan lagu keju lagi."], [comet, "Guk!", { anim: 'wave' }]);
  D.shout("Cit cit. Dadah!", 1.8, 'Tikus'); mice.forEach((m) => D.hide(m));

  // =====================================================  CH 11 — STAR POND
  D.chapter("Bab 10", "Kolam Bintang", 2.8);
  D.music('lullaby'); D.place(pondSet); D.mood({ sunInt: 1.6, hemi: 0.55 });
  D.enter(zoe, -10, 14, 0, 0.2); D.enter(comet, -5, 15, 0, 0.2);
  D.wide([-12, 13, 38], [0, 3, -4], { fov: 38, drift: 7, to: [-6, 11, 32] });
  D.go(zoe, -4, 7, 3.0); D.go(comet, 0, 8, 3.0);
  D.narrate("Di kaki bukit ada kolam yang berkilau seperti langit malam.", { gap: 0.2 });
  D.frame([zoe, comet], { dist: 22, lookH: 3.6 });
  sc([zoe, "Oh. Seperti ada yang menjatuhkan semua bintang ke dalam air.", { anim: 'wow' }], [comet, "Guk.", { anim: 'sniff' }], [zoe, "Ini pemandangan tercantik yang pernah kulihat."]);
  D.sfx('sparkle'); sc([zoe, "Jangan-jangan, bata bintangnya ada di dasar kolam?"]);
  sc([comet, "Guk?", { anim: 'talk' }], [zoe, "Jangan, Comet. Jangan lompat!"], [comet, "...", { face: 'wink' }]);
  D.sfx('boing'); D.act(comet, 'jump', 0.8); D.sfx('bloop', 0.6); D.shake(0.4, 0.2); D.wait(1.0);
  sc([zoe, "COMET!", { anim: 'scared' }]);
  D.act(comet, 'excited', 1.4); sc([comet, "Guk! Guk! (Byuuur!)", { anim: 'excited', face: 'laugh' }], [zoe, "Kamu basah kuyup! Ayo naik!"]);
  D.go(comet, 10, 6, 2.4, { run: true }); D.cam([14, 7, 20], [6, 2, 1], 3.2, 'inOut');
  sc([zoe, "Comet, mau ke mana? Itu bukan jalan keluar."]);
  D.sfx('bark'); D.act(comet, 'dig', 2.8); D.shout("...gali... gali... gali...", 2.8, 'Comet');
  star.visible = false; D.show(star); star.scale.setScalar(1.3); D.put(star, 11.4, 4.6, 0, 0.3);
  D.tl.pop(star, D.t, 0.5, true); D.sfx('sparkle');
  D.cut([14, 7, 15], [11.4, 2, 4.6], 34); D.tl.turn(star, { y: Math.PI * 4 }, D.t, 3.4, 'out');
  sc([zoe, "COMET MENEMUKANNYA! Bata bintangnya!", { anim: 'cheer' }], [comet, "Guk guk guk guk!", { anim: 'jump' }]);
  D.tl.move(star, { y: 7, x: 11.4 }, D.t - 2.4, 1.0, 'out');
  sc([zoe, "Ternyata terkubur di pasir dekat kolam sejak tadi."], [zoe, "Kamu pemburu harta karun terhebat sedunia!", { anim: 'cheer' }], [comet, "Guk.", { face: 'laugh' }]);
  sc([zoe, "Sekarang kita antar ke Blip. Cepat!"]);
  D.tl.move(star, { y: 4.6 }, D.t, 0.8, 'in'); D.hide(star, 1.0);

  SP.lesson({ word: 'BINTANG', syl: ['BIN', 'TANG'], icon: 'bintang', say: 'bintang', fact: 'Bintang itu matahari yang sangat jauh, makanya kelihatan kecil.' });

  // =====================================================  CH 12 — FIXED!
  D.chapter("Bab 11", "Pulang", 2.8);
  D.music('triumph'); D.place(landing); D.show(rocket); D.mood(NIGHT); D.hide(comet); D.hide(zoe);
  D.enter(blip, 17.6, -5.0, 0.5, 0.2); const wB2 = [D.open(blip, 'sad'), D.open(blip, 'sit')];
  D.enter(zoe, 6, 8, 3.5, 0.2); D.enter(comet, 2, 9, 3.4, 0.2);
  D.wide([2, 10, 34], [14, 4, -6], { fov: 36 });
  D.go(zoe, 12.6, 0.6, 2.6, { run: true }); D.go(comet, 10.4, 2.4, 2.2, { run: true });
  D.shout("Blip! BLIP!", 1.8, 'Zoe');
  D.act(blip, 'wow', 1.8); D.sfx('alien');
  sc([blip, "Zoe? Comet? Kalian kembali!", { anim: 'wow' }]);
  D.cut([12, 6, 12], [16, 4, -3], 34);
  sc([zoe, "Kami menemukannya! Lihat!", { anim: 'cheer' }], [blip, "...Bata bintangku?! Kalian menemukannya?!", { anim: 'cheer', face: 'wow' }], [zoe, "Comet yang menemukannya. Dia menggalinya dari kolam."], [comet, "Guk.", { face: 'laugh' }]);
  sc([blip, "Terima kasih. Terima kasih. Terima kasih!", { anim: 'cheer' }], [blip, "Aku nggak tahu bagaimana mengatakan betapa senangnya aku."], [zoe, "Pasang dulu, yuk."]);
  const starS = star; D.put(starS, 21, -6, 0, 6.5); D.show(starS); D.tl.pop(starS, D.t, 0.4, false);
  D.cut([12, 7, 6], [20, 5, -7], 34);
  D.tl.move(starS, { y: 4.6 }, D.t, 1.2, 'in'); D.tl.turn(starS, { x: -Math.PI / 2 }, D.t, 1.2, 'inOut');
  D.wait(1.4); wB2.forEach((w) => D.close(w)); D.sfx('click'); D.sfx('tada');
  D.tl.tween(lightMat, null, { emissiveIntensity: 2.2 }, D.t, 0.6, 'out'); D.tl.turn(saucer, { z: 0 }, D.t, 0.8, 'outBack'); D.sfx('beep', 0.3);
  const cf = conf(21, 6, -7, 12); D.fn(5, (u, lt) => cf.userData.update(lt)); D.sfx('cheer');
  sc([blip, "BERHASIL! Lampunya menyala!", { anim: 'cheer' }], [zoe, "Kamu berhasil! Eh, kita berhasil!", { anim: 'cheer' }], [comet, "Guk guk guk!", { anim: 'jump' }]);
  D.cam([9, 6.5, 6], [20, 5, -7], 2.8, 'inOut');
  sc([blip, "Aku nggak akan pernah melupakan kalian. Nggak akan."], [zoe, "Kami juga nggak akan melupakanmu, Blip."]);
  sc([blip, "Ini. Hadiah dari planetku."], [zoe, "Ini... batu biru kecil?"], [blip, "Kalau kamu angkat ke arah Bulan, aku akan melihatmu."]);
  D.sfx('sparkle'); sc([zoe, "Oh, Blip. Terima kasih."], [comet, "Kuing.", { anim: 'sad' }], [blip, "Jangan khawatir, Comet. Aku paling kangen kamu."]);
  D.act(zoe, 'wave', 3.6); D.act(comet, 'excited', 3.6);
  sc([blip, "Sampai jumpa, sahabat-sahabatku!", { anim: 'wave' }], [zoe, "Sampai jumpa, Blip! Hati-hati di jalan!", { anim: 'wave' }]);
  D.go(blip, 21.4, -5.8, 0.7); D.wait(0.8); D.hide(blip); D.sfx('click');
  D.tl.move(saucer, { y: 0.2 }, D.t, 0.01).move(saucer, { y: 2 }, D.t + 0.1, 0.6, 'out').move(saucer, { x: 120, y: 80, z: -70 }, D.t + 0.7, 3.2, 'inCubic');
  D.tl.turn(saucer, { y: Math.PI * 6 }, D.t + 0.1, 3.8, 'in'); D.sfx('zoom', 0.7);
  D.tl.hide(starS, D.t); // its on the saucer's pedestal; out of the shot
  D.cam([6, 9, 22], [30, 12, -20], 3.8, 'inOut'); D.narrate("Lalu Blip melesat pergi ke antara bintang-bintang.", { gap: 0.2 });
  sc([zoe, "Petualangan. Terbaik. Sepanjang masa!", { anim: 'cheer' }], [comet, "Guk!", { anim: 'jump' }]);

  // =====================================================  CH 13 — HOME
  D.chapter("Bab 12", "Kembali ke Rumah", 2.6);
  D.music('cozy'); D.mood({ ...DUSK, sky: 0x1a1f45, dur: 0 });
  sc();
  D.hide(comet); D.hide(zoe);
  D.wide([-14, 8, 34], [0, 5, 0], { fov: 36 });
  D.tl.hide(landing, D.t); D.place(bedroom); D.mood({ sky: 0x0a1228, sun: 0x8fa8ff, sunInt: 0.5, sunPos: [20, 40, 30], hemi: 0.35, env: 0.25, exposure: 1.2 });
  D.hide(rocket); D.enter(zoe, 0, 2, 0, 5.2); D.open(zoe, 'sit'); D.enter(comet, 5, 3, 0.4, 0.2);
  D.cut([-4, 10, 30], [2, 6, -2], 34); D.cam([2, 9, 26], [3, 5, -2], 6, 'inOut');
  D.narrate("Malam itu, di tempat tidurnya yang hangat, Zoe menggenggam batu biru kecilnya.", { gap: 0.2 });
  sc([zoe, "Selamat malam, Comet. Hari ini hari yang besar."], [comet, "Guk.", { anim: 'talk' }], [zoe, "Menurutmu Blip sudah sampai di rumah?"], [comet, "Guk guk.", { anim: 'talk' }], [zoe, "Iya. Menurutku juga begitu."]);
  D.frame([zoe], { dist: 20, lookH: 5.4 });
  sc([zoe, "Bulan lebih besar dari dugaanku. Langit juga."], [zoe, "Dan aku akan menjelajahi setiap bagiannya."], [comet, "...Zzz.", { face: 'wink' }]);
  D.sfx('sparkle'); D.narrate("Jauh, jauh di sana, sebuah cahaya kecil berkedip di Bulan. Sekali. Dua kali. Tiga kali.");
  D.shout("...kedip... kedip... kedip...", 3.0, 'Bulan'); D.sfx('ding'); D.sfx('ding', 0.9); D.sfx('ding', 1.8);
  sc([zoe, "Selamat malam, Blip.", { anim: null }]);
  D.music('lullaby'); D.cam([-10, 14, 40], [4, 8, -4], 6, 'inOut', 38);
  D.narrate("Maka Zoe, Comet, dan Bulan yang mengantuk pun tertidur dan bermimpi.");
  SP.recap();
  D.chapter("Tamat", "Terima kasih sudah menonton!", 4.0);
  D.music(null); D.end(0.5);
}
