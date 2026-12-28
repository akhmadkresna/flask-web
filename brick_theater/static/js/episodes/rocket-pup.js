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
  D.subject(star, 'bata bintang', 'bata'); D.subject(rocket, 'roket', 'Pengejar Bintang'); D.subject(model, 'roket kecil'); D.subject(sat, 'satelit'); D.subject(jel, 'ubur-ubur');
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
  D.narrate("Setiap malam, Zoe suka duduk di halaman sambil melihat bulan.", { gap: 0.2 });
  D.go(zoe, -13, 8, 3.0); D.go(comet, -16, 9, 3.0, { run: true });
  D.frame([zoe, comet], { dist: 20, lookH: 3.6 }); D.chat(zoe, comet);
  sc([zoe, "Comet, lihat! Bulannya bulat banget!"], [comet, "Guk!", { anim: 'excited' }], [zoe, "Di sana ada apa, ya?"], [zoe, "Jangan-jangan ada yang lagi lihat kita juga!"]);
  D.act(comet, 'sniff', 1.8); sc([comet, "Hmm, hmm... guk?"]);
  sc([zoe, "Kata orang, bulan itu terbuat dari keju. Kamu percaya, nggak?"], [comet, "...Guk!", { face: 'wow' }], [zoe, "Hahaha! Kamu percaya, ya?", { face: 'laugh' }]);
  sc([zoe, "Kita ke sana, yuk! Kita lihat sendiri!", { anim: 'wow' }], [comet, "Guk guk!", { anim: 'jump' }], [zoe, "Tapi kita harus punya roket. Yang besar!"], [zoe, "Ayo ke bengkel! Kita bikin roketnya!", { anim: 'cheer' }]);

  // =====================================================  CH 2 — THE WORKSHOP
  D.chapter("Bab 1", "Bengkel Zoe", 3.0);
  D.music('playful'); D.place(shop); mood({ sky: 0xe8dcc0, sun: 0xfff4e0, sunInt: 1.5, sunPos: [-10, 40, 40], hemi: 0.95, env: 0.9 });
  D.enter(zoe, -8, 11, 0, 0.2); D.enter(comet, -3, 12, 0.5, 0.2);
  D.wide([2, 12, 44], [0, 5.5, -2], { fov: 36, drift: 6, to: [-2, 11, 36] });
  D.go(zoe, -4, 4, 2.4); D.go(comet, 2, 4.5, 2.4, { run: true });
  D.narrate("Di bengkel, Zoe sudah punya gambar roketnya.", { gap: 0.2 });
  D.frame([zoe], { dist: 20, lookH: 6, side: -0.2 });
  sc([zoe, "Taraaa! Ini gambar roketku!", { anim: 'point' }], [zoe, "Ini kepalanya, ini sayapnya, ini jendela buat kamu. Mesinnya di belakang!"], [comet, "Guk?", { anim: 'talk' }], [zoe, "Tenang, kamu dapat kursi juga. Empuk, lho!"]);
  D.sfx('whoosh'); D.fn(1.2, () => {});
  sc([comet, "...", { anim: 'sniff' }]);
  D.show(toolbox); D.act(comet, 'jump', 0.8); D.sfx('boing');
  sc([zoe, "Comet! Itu kan kunci inggrisku. Sini, kembalikan!", { anim: 'scared' }], [comet, "Mrrf mrrf mrrf.", { face: 'laugh' }], [zoe, "Jangan digigit, dong. Itu besi, nanti gigimu sakit!"], [comet, "Guk.", { anim: 'sad' }]);
  D.narrate("Akhirnya, Zoe memberi Comet mainan yang bisa bunyi.");
  D.sfx('squeak'); D.sfx('squeak', 0.5); sc([comet, "Cit! Cit! Guk!", { anim: 'excited' }], [zoe, "Nah, begitu, dong! Sekarang aku bisa kerja."]);
  D.frame([zoe], { dist: 20, lookH: 6, side: 0.2 });
  sc([zoe, "Kita bikin yang kecil dulu, ya. Kalau bisa terbang, baru bikin yang besar."], [zoe, "Pasang sayapnya... pasang kepalanya... terus, mesinnya!", { face: 'wink' }]);
  model.visible = true; model.userData.parts.forEach((p, i) => { D.tl.pop(p, D.t + 0.4 + i * 0.35, 0.35, i % 3 === 0); });
  D.wait(0.2); D.sfx('click', 0.6); D.sfx('pop', 1.2);
  D.act(zoe, 'cheer', 4.4); sc([zoe, "Taraaa! Roket kecilnya sudah jadi!", { anim: 'cheer' }], [comet, "Guk! Guk!", { anim: 'jump' }]);
  sc([zoe, "Kita coba, yuk! Mundur dulu, Comet."], [zoe, "Tiga... dua... satu..."]);
  D.sfx('whoosh'); D.tl.move(model, { y: 14 }, D.t, 1.4, 'in'); D.shake(0.6, 0.3);
  D.act(comet, 'scared', 1.8); sc([comet, "Auuuuu!", { anim: 'scared' }]);
  D.sfx('thud'); D.tl.hide(model, D.t); D.shout("...duk!", 1.6, 'Model');
  sc([zoe, "Aduh! Nabrak atap!", { face: 'laugh' }], [zoe, "Nggak apa-apa. Namanya juga baru coba."], [zoe, "Mesinnya terlalu kencang. Aku kecilkan sedikit, ya."]);
  D.tl.show(model, D.t); D.tl.move(model, { y: 4.3 }, D.t, 0.01);
  sc([zoe, "Nah, beres! Sekarang, kita harus bawa apa saja, ya?"]);
  D.shout("Satu, helm. Dua, camilan. Tiga... camilan lagi!", 3.6, 'Zoe');
  sc([comet, "Guk?", { anim: 'talk' }], [zoe, "Buat kamu juga ada, kok! Ada biskuit, ada keju."]);
  sc([comet, "!!!", { anim: 'excited', face: 'wow' }], [zoe, "Hahaha! Kamu pasti suka, kan?"]);
  D.narrate("Tapi roket yang besar nggak muat di bengkel. Jadi, mereka membuatnya di luar.");
  sc([zoe, "Ayo, Comet! Kita ke lapangan!", { anim: 'cheer' }]);

  // =====================================================  CH 3 — BUILD DAY
  D.chapter("Bab 2", "Ayo, Bikin Roket!", 3.0);
  D.music('cozy'); D.place(yard); mood(DUSK);
  D.hide(model); rocket.visible = false;
  D.enter(zoe, -14, 11, 0.4, 0.2); D.enter(comet, -17, 12, 1.2, 0.2); D.put(rocket, 0, -4);
  D.wide([-34, 12, 46], [-2, 7, -4], { fov: 38, drift: 8, to: [-22, 10, 38] });
  D.go(zoe, -7, 6, 3.0); D.go(comet, -10, 7, 3.0, { run: true });
  D.narrate("Zoe dan Comet bekerja dari pagi sampai sore.", { gap: 0.2 });
  D.frame([zoe], { dist: 22, lookH: 5.4 }); D.sfx('tada');
  const tw = rocket.userData.parts, order = [10, 7, 8, 9, 0, 1, 2, 3, 5, 6, 4];
  sc([zoe, "Mesinnya dulu, ya. Uh, berat banget!"]);
  D.show(rocket); rocket.position.y = -0.85;
  order.forEach((idx, i) => { D.tl.pop(tw[idx], D.t + 0.6 + i * 0.9, 0.4, false); D.tl.sfx(i % 2 ? 'click' : 'pop', D.t + 0.6 + i * 0.9); });
  D.cam([-20, 9, 36], [-2, 8, -4], 5, 'inOut');
  sc([comet, "Guk!", { anim: 'excited' }], [zoe, "Comet, tolong pegang bautnya. Eh, jangan dimakan!", { face: 'laugh' }], [zoe, "Sekarang sayapnya. Kiri dan kanan harus sama."], [comet, "Guk. (Hmm, hmm.) Guk.", { anim: 'sniff' }], [zoe, "Yang ini miring, ya? Oke, aku betulkan."]);
  D.act(zoe, 'cheer', 1.6); sc([zoe, "Sekarang jendelanya! Biar kamu bisa lihat bintang.", { anim: 'point' }]);
  sc([comet, "Auuu!", { anim: 'excited' }], [zoe, "Terakhir, kepalanya. Sebentar... sedikit lagi..."]);
  D.sfx('tada'); D.wait(0.4);
  sc([zoe, "Hore, jadi! Roket kita sudah jadi!", { anim: 'cheer' }], [comet, "Guk guk guk!", { anim: 'jump' }]);
  D.cam([-14, 12, 30], [0, 9, -4], 4, 'inOut');
  sc([zoe, "Eh, tapi bensinnya belum diisi!"], [zoe, "Ini bensin buatanku. Wangi jeruk, lho!"], [comet, "Guk?", { face: 'wow' }], [zoe, "Eits, jangan diminum! Ini buat roketnya."]);
  D.sfx('pop'); D.shout("gluk... gluk... gluk...", 2.4, 'Bensin');
  sc([zoe, "Nah, sudah penuh!", { anim: 'cheer' }]);
  sc([zoe, "Roketnya kita kasih nama, yuk! Hmm... Pengejar Bintang?"], [comet, "Guk!", { face: 'smile' }], [zoe, "Oke! Namanya Pengejar Bintang!"]);
  D.narrate("Hari mulai gelap. Satu per satu, bintang mulai kelihatan.", { gap: 0.2 });
  D.tl.sky(0x3a2f66, D.t, 3.5); D.mood({ sunInt: 1.6, hemi: 0.35, dur: 3 });
  D.frame([zoe, comet], { dist: 22, lookH: 4 }); D.chat(zoe, comet);
  sc([zoe, "Comet, kamu tahu nggak, yang paling asyik di luar angkasa itu apa?"], [comet, "Guk?"], [zoe, "Makan camilan sambil melayang!", { face: 'laugh' }], [comet, "Auuu!", { anim: 'excited' }]);
  sc([zoe, "Helm, sudah. Sabuk, sudah. Kamu siap?"], [comet, "Guk!", { anim: 'jump' }]);
  D.go(zoe, 1.5, 3, 1.7); D.go(comet, -1.2, 3.6, 1.7, { run: true }); D.wait(1.8);
  D.act(zoe, 'jump', 0.5); D.act(comet, 'jump', 0.5); D.wait(0.5); D.hide(zoe); D.hide(comet); D.sfx('click');

  SP.lesson({ word: 'ROKET', syl: ['RO', 'KET'], icon: 'roket', say: 'roket', fact: "Roket bisa terbang karena menyemburkan api yang kuat sekali dari bawah." });

  // =====================================================  CH 4 — LIFT-OFF
  D.chapter("Bab 3", "Roketnya Terbang!", 2.6);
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
  D.chapter("Bab 4", "Sampai di Luar Angkasa", 2.8);
  D.music('wonder'); D.place(cock); D.mood({ sky: 0x02030a, sunInt: 1.6, hemi: 0.7 }); D.hide(rocket);
  D.enter(zoe, -3.6, 1.6, Math.PI, 0.2); D.enter(comet, 3.6, 1.8, Math.PI, 0.2); const wSitZ = D.open(zoe, 'sit'), wSitC = D.open(comet, 'sit');
  D.cut([0, 5.6, -16], [0, 4.2, 4], 34); D.cam([0, 5.2, -13], [0, 4.2, 4], 6, 'inOut');
  sc([zoe, "Wiiii! Kita di luar angkasa! Bintangnya banyak banget!", { anim: 'cheer' }], [comet, "Guk!", { anim: 'excited' }]);
  D.sfx('sparkle'); sc([zoe, "Satu, dua, tiga... aduh, nggak bisa dihitung!"], [zoe, "Lihat bola biru itu! Itu Bumi, rumah kita!"], [comet, "Auuuu.", { anim: 'talk' }]);
  D.cut([2, 6, -16], [-5, 5.2, 4], 34); sc([zoe, "Dari sini kelihatan kecil, ya. Tapi cantik!"], [zoe, "Ayah, Ibu, teman-teman... semuanya ada di sana, lho."], [comet, "...", { anim: 'sniff' }], [zoe, "Yuk, kita lanjut ke bulan!"]);
  D.shout("Bip... bip... bip...", 2.6, 'Komputer'); D.sfx('beep'); D.sfx('beep', 1);
  sc([zoe, "Komputer, ke bulan masih jauh, nggak?"], [zoe, "Komputer? Halo? Kok diam saja?"], [comet, "Guk?", { anim: 'talk' }]);
  D.shout("Silakan tekan tombol merah yang besar.", 2.4, 'Komputer'); D.sfx('beep');
  sc([zoe, "Tombol merah? Yang mana, ya?"], [comet, "Guk!", { anim: 'jump', face: 'wow' }], [zoe, "Eh, Comet! Jangan dipencet dulu!"]);
  D.sfx('boing'); D.sfx('whoosh', 0, { dur: 1 }); D.shake(1.2, 0.5);
  D.act(zoe, 'scared', 2); D.act(comet, 'scared', 2); sc([zoe, "AAAH!", { anim: null }], [comet, "Guk?! Guk!", { anim: null }]);
  D.mood({ sunInt: 1.0 }); D.sfx('rumble', 0, { dur: 3 });
  sc([zoe, "Aduh, itu tombol buat NGEBUT!", { face: 'laugh' }], [comet, "Kuing.", { anim: 'sad' }], [zoe, "Nggak apa-apa, deh. Jadi lebih cepat sampai!"]);
  D.narrate("Di luar angkasa, sepi sekali. Nggak ada suara apa-apa.");
  sc([zoe, "Comet... perutku bunyi. Aku lapar."], [comet, "Guk.", { anim: 'talk' }], [zoe, "Waktunya makan camilan!", { anim: 'cheer' }]);
  D.sfx('pop'); D.shout("Kriuk. Nyam. Kriuk.", 2.8, 'Comet');
  sc([zoe, "Hmm, biskuitnya enak banget!"], [comet, "Nyam nyam guk.", { face: 'laugh' }], [zoe, "Eh, jangan dihabiskan! Sisakan buat aku!"], [comet, "...Eeek!", { face: 'wink' }]);
  D.sfx('laughtrack'); D.act(zoe, 'laugh', 2.2);

  // =====================================================  CH 6 — SPACE TRAFFIC
  D.chapter("Bab 5", "Ketemu Teman di Jalan", 2.8);
  D.close(wSitZ); D.close(wSitC); D.hide(zoe); D.hide(comet); D.music('chase'); D.place(space); D.show(rocket); rocket.visible = true;
  D.tl.turn(rocket, { z: -1.25 }, D.t, 0.01); D.tl.move(rocket, { x: -60, y: 28, z: -30 }, D.t, 0.01);
  D.tl.move(rocket, { x: 60, y: 30, z: -30 }, D.t + 0.1, 8, 'linear'); D.tl.hide(moonBall, 0.01);
  D.show(moonBall); moonBall.position.set(70, 22, -90);
  D.cut([-4, 22, 50], [-6, 28, -30], 36); D.cam([6, 26, 50], [0, 30, -30], 8, 'inOut');
  D.sfx('whoosh', 0, { dur: 8 });
  D.shout("Wuuus!", 1.6, 'Roket');
  D.narrate("Pengejar Bintang terbang melewati sebuah satelit.", { gap: 0.2 });
  D.cut([8, 34, 42], [5, 30, -34], 34);
  D.shout("Bip bup. Halo! Namaku Satelit Satu.", 3.4, 'Satelit'); D.sfx('beep');
  D.shout("Aku sendirian di sini. Sudah lama sekali.", 3.2, 'Satelit');
  D.shout("Bup. Belum pernah ada yang bilang halo ke aku.", 3.2, 'Satelit'); D.sfx('beep', 0.6);
  D.cut([-6, 22, 50], [0, 28, -30], 36);
  D.shout("\"Halo, Satelit Satu!\" kata Zoe dan Comet.", 3.0); D.sfx('pop');
  D.shout("Bip bup! Terima kasih! Aku senang sekali!", 2.4, 'Satelit'); D.sfx('ding');
  D.narrate("Eh, di depan ada apa itu? Waduh, batunya banyak sekali!");
  D.music('chase');
  D.cut([-10, 24, 42], [-4, 28, -30], 36); D.sfx('rumble', 0, { dur: 6 }); D.shake(6, 0.35);
  D.tl.move(rocket, { x: 60, y: 30, z: -30 }, D.t, 0.01);
  tl.move(rocket, { x: -48, y: 26, z: -30 }, D.t + 0.1, 0.01); tl.move(rocket, { x: -10, y: 33, z: -30 }, D.t + 0.2, 2.2, 'inOut'); tl.move(rocket, { x: 18, y: 24, z: -30 }, D.t + 2.4, 2.2, 'inOut'); tl.move(rocket, { x: 58, y: 29, z: -30 }, D.t + 4.6, 2.0, 'inOut');
  D.shout("\"Awas, batu! Banyak banget!\" teriak Zoe.", 2.6); D.sfx('gasp');
  D.shout("\"Guk guk guk!\" kata Comet. (Artinya: belok kiri!)", 3.2); D.sfx('bark');
  D.cut([6, 34, 36], [10, 28, -30], 38); D.sfx('boing');
  D.shout("\"Kiri! Kanan! Atas! Bawah!\" teriak Zoe.", 2.4);
  D.shout("Awas! Nunduk! Muter!", 1.9); D.sfx('whoosh');
  D.cut([-14, 20, 40], [-2, 30, -30], 36);
  D.shout("\"Hore, kita selamat!\" kata Zoe.", 2.2); D.sfx('cheer');
  D.narrate("Wah, hampir saja! Untung Zoe jago menyetir.");

  D.music('wonder'); D.tl.move(rocket, { x: 30, y: 36, z: -30 }, D.t, 0.01); D.tl.move(rocket, { x: -60, y: 36, z: -30 }, D.t, 0.01);
  D.tl.turn(rocket, { z: 1.25 }, D.t, 0.01); D.tl.move(rocket, { x: -50, y: 30, z: -36 }, D.t + 0.05, 0.01);
  D.cut([-52, 28, 18], [-50, 30, -34], 36); D.tl.move(rocket, { x: -2, y: 31, z: -36 }, D.t + 0.1, 5, 'inOut');
  D.sfx('sparkle'); D.narrate("Tiba-tiba, ada yang besar dan merah muda lewat di depan roket.");
  jel.position.set(-14, 31, -36);
  D.cut([-24, 33, -6], [-14, 31, -36], 36); D.tl.move(jel, { x: -4, y: 31 }, D.t, 6, 'inOut'); D.sfx('boing');
  D.shout("\"Wah, ada ubur-ubur terbang!\" kata Zoe.", 2.4); D.sfx('gasp');
  D.shout("Blub... blub... Halo, roket kecil!", 2.8, 'Ubur-ubur'); D.sfx('bloop');
  D.shout("Jangan takut, ya. Badanku besar, tapi aku baik, kok.", 3.4, 'Ubur-ubur');
  D.shout("\"Halo, Ubur-ubur! Mau ke bulan lewat mana, ya?\" tanya Zoe.", 3.4);
  D.shout("Blub. Lurus saja. Kalau ada batu besar, belok kanan!", 3.4, 'Ubur-ubur');
  D.shout("Makasih, ya! Kapan-kapan main ke Bumi!", 2.8, 'Zoe');
  D.shout("Blub. Mau, sih. Tapi di sana aku nggak bisa melayang!", 3.4, 'Ubur-ubur'); D.sfx('laughtrack');
  D.narrate("Ubur-ubur melambaikan tangannya yang panjang. Dadah!");
  D.sfx('whoosh'); D.tl.move(rocket, { x: 60, y: 34, z: -36 }, D.t, 3.0, 'in'); D.tl.move(jel, { x: -14 }, D.t, 3.0);
  D.narrate("Bulan makin dekat. Wah, ternyata besar sekali! Banyak lubangnya, lho!", { gap: 0.2 });

  SP.lesson({ word: 'UBUR-UBUR', syl: ['U', 'BUR-', 'U', 'BUR'], icon: 'ubur', say: 'ubur-ubur', fact: "Coba lihat! Ubur-ubur itu katanya diulang dua kali. Di tengahnya ada garis kecil!" });

  // =====================================================  CH 7 — THE MOON
  D.chapter("Bab 6", "Hore, Sampai di Bulan!", 2.6);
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
  sc([zoe, "Kita sampai! Kita di bulan!", { anim: 'cheer' }], [comet, "Guk guk!", { anim: 'jump' }]);
  D.narrate("Di bulan, badan jadi ringan. Zoe melompat sedikit, tapi jadi tinggi sekali!");
  D.walk(zoe, -6, 9, 3.0); D.act(zoe, 'jump', 0.8);
  sc([zoe, "Wah! Lompatanku TINGGI banget!", { anim: 'cheer' }], [comet, "Guk? Guk! Guk guk!", { anim: 'jump' }], [zoe, "Balapan sampai batu itu, yuk!"]);
  D.go(zoe, 14, 5, 2.4, { kind: 'hop' }); D.go(comet, 16, 6, 2.0, { run: true }); D.wait(2.8);
  sc([zoe, "Yah, kamu curang! Kakimu kan empat!"], [comet, "Guk.", { face: 'wink' }], [zoe, "Jalan-jalan, yuk! Tapi jangan jauh-jauh, ya."]);
  D.cut([12, 8, 22], [2, 4, 6], 34);
  D.act(zoe, 'wave', 2); sc([zoe, "Halooo! Ada orang di sini?", { anim: 'wave' }]);
  D.shout("...di sini... di sini... di sini...", 2.6, 'Gema'); D.sfx('sparkle');
  sc([comet, "Guk?", { anim: 'sniff' }]); D.act(comet, 'sniff', 1.8); bark(1.8);
  sc([zoe, "Kenapa, Comet? Ada apa?"]);
  D.go(comet, 17, -2, 2.4, { run: true }); D.go(zoe, 15, -1, 2.6);
  D.cam([2, 8, 24], [10, 4.5, -2], 4, 'inOut');
  sc([comet, "Guk! Guk!", { anim: 'excited' }], [zoe, "Tungguin aku, dong! Jangan cepat-cepat!"]);
  D.sfx('alien');

  SP.lesson({ word: 'BULAN', syl: ['BU', 'LAN'], icon: 'bulan', say: 'bulan', fact: "Bulan berputar mengelilingi Bumi. Makanya, malam-malam kita bisa melihatnya." });

  // =====================================================  CH 8 — MEET BLIP
  D.chapter("Bab 7", "Teman Baru di Bulan", 2.8);
  D.music('sad'); D.enter(blip, 17.6, -5.8, 0.5, 0.2); const wBSit = D.open(blip, 'sit'), wBSad = D.open(blip, 'sad');
  D.put(zoe, 10.2, 0.4, 0.95); D.put(comet, 12.6, 2.0, 0.8);
  D.cut([15.5, 5.6, 9], [16.5, 4.0, -4.5], 34);
  D.sfx('alien'); D.act(blip, 'wow', 1.4);
  sc([blip, "Eh! Aduh, kamu bikin kaget!", { anim: 'wow' }], [zoe, "Maaf, ya! Aku Zoe. Ini Comet."], [comet, "Guk!", { anim: 'excited' }]);
  D.yaw(blip, -0.85, 0.2); D.chat(zoe, blip);
  sc([blip, "Aku Blip. Rumahku jauh sekali dari sini."], [zoe, "Kok kamu sedih? Kenapa?"], [blip, "Pesawatku mogok. Bata bintangnya hilang."], [blip, "Kalau nggak ada itu, aku nggak bisa pulang."]);
  sc([zoe, "Bata bintang itu kayak apa?"], [blip, "Warnanya kuning, bentuknya bintang. Kalau malam, dia menyala!"], [blip, "Waktu mendarat, batanya lepas. Aku sudah cari, tapi nggak ketemu."]);
  sc([comet, "Kuing.", { anim: 'sad' }], [zoe, "Jangan sedih, ya. Kita bantu cari!"], [blip, "Beneran? Kamu mau bantu aku? Kita kan baru kenal."]);
  sc([zoe, "Nggak apa-apa. Sekarang kita kan sudah jadi teman!", { anim: 'cheer' }], [blip, "Teman? Wah... makasih, ya!"], [comet, "Guk!", { anim: 'jump' }]);
  D.close(wBSit); D.close(wBSad); D.act(blip, 'cheer', 2.0);
  sc([zoe, "Batanya hilang di sebelah mana?"], [blip, "Tadi menggelinding ke sana. Mungkin ke gua, ke bukit keju, atau ke kolam bintang."]);
  sc([zoe, "Oke! Kita cari di tiga tempat itu, ya!"], [comet, "Guk guk guk!", { anim: 'excited' }], [blip, "Aku tunggu di sini, ya. Kakiku pendek, jalannya lama!"]);
  sc([zoe, "Ayo, Comet! Kita cari bata bintang!", { anim: 'cheer' }]);

  // =====================================================  CH 9 — CRYSTAL CAVE
  D.chapter("Bab 8", "Di Dalam Gua", 2.8);
  D.music('spooky'); D.place(caveSet); D.hide(blip); D.hide(rocket); D.mood({ sunInt: 1.5, hemi: 0.5 });
  D.enter(zoe, -4, 12, 0, 0.2); D.enter(comet, 0, 13, 0, 0.2);
  D.wide([-6, 11, 38], [0, 5, -8], { fov: 36, drift: 6, to: [-2, 9, 30] });
  D.go(zoe, -2, 4, 3.0); D.go(comet, 1, 5, 3.0, { run: true });
  D.narrate("Di dalam gua, batunya berkilau. Ada merah, biru, dan hijau!", { gap: 0.2 });
  D.frame([zoe, comet], { dist: 22, lookH: 4.4 });
  sc([zoe, "Wah... batunya cantik-cantik banget!", { anim: 'wow' }], [comet, "Guk.", { anim: 'sniff' }], [zoe, "Warna-warni, kayak pelangi!"]);
  D.shout("...pelangi... pelangi... pelangi...", 2.4, 'Gema'); D.sfx('sparkle');
  sc([zoe, "Siapa itu? Oh, itu suaraku sendiri. Namanya gema!", { face: 'laugh' }], [zoe, "Halooo! Bata bintangnya di sini, nggak?"]);
  D.shout("...nggak... nggak... nggak...", 2.6, 'Gema');
  sc([comet, "Guk?", { anim: 'wow' }], [zoe, "Hahaha! Gemanya niru omonganku!"], [zoe, "Aku suka pizza! Aku suka keju!"]);
  D.shout("...keju... keju... keju...", 2.6, 'Gema');
  sc([comet, "Guk guk!", { anim: 'excited' }], [zoe, "Eh, kok malah main. Ayo, kita cari lagi!"]);
  D.go(comet, 4, -4, 2.4, { run: true }); D.go(zoe, 2, -2, 2.4); D.cam([8, 8, 14], [0, 3, -8], 4, 'inOut');
  D.act(comet, 'dig', 2.6); bark(0.4);
  sc([zoe, "Kamu nemu apa, Comet?", { anim: 'wow' }]); D.sfx('pop');
  sc([comet, "...(dengus)... Guk.", { anim: 'sad' }], [zoe, "Kuning, sih. Tapi ini bukan bintang. Nggak apa-apa, cari lagi, yuk!"]);
  D.go(zoe, -10, -2, 2.4); D.go(comet, -8, -4, 2.2, { run: true }); D.cut([-22, 8, 6], [-12, 3, -6], 34);
  sc([zoe, "Coba kita lihat di sebelah sini."], [zoe, "Batu merah... batu biru... batu hijau..."], [zoe, "Eh, kok batunya goyang?"]);
  D.sfx('thud'); D.shake(0.8, 0.4); D.act(zoe, 'scared', 1.8); D.act(comet, 'scared', 1.8);
  sc([zoe, "Waduh, guanya ikut goyang!", { anim: 'scared' }], [comet, "Guk?!", { anim: 'scared' }]);
  D.sfx('rumble', 0, { dur: 2 }); D.shout("...gruduk... gruduk... DUK.", 2.4, 'Gua');
  sc([zoe, "Fiuh... cuma batu jatuh.", { anim: 'talk', face: 'laugh' }], [comet, "...", { face: 'wink' }]);
  sc([zoe, "Di gua ini nggak ada, ya."], [zoe, "Kalau begitu, kita ke bukit keju!", { anim: 'cheer' }], [comet, "Guk guk!", { anim: 'jump' }]);

  SP.lesson({ word: 'KRISTAL', syl: ['KRIS', 'TAL'], icon: 'kristal', say: 'kristal', fact: "Kristal itu batu yang bening dan berkilau. Cantik, ya!" });

  // =====================================================  CH 10 — CHEESE HILL
  D.chapter("Bab 9", "Bukit Keju", 2.8);
  D.music('playful'); D.place(cheeseSet); D.hide(rocket); D.mood({ sunInt: 2.4, hemi: 0.6 });
  D.enter(zoe, -10, 14, 0, 0.2); D.enter(comet, -5, 15, 0, 0.2);
  D.wide([-14, 12, 38], [4, 6, -10], { fov: 38, drift: 6, to: [-8, 10, 32] });
  D.go(zoe, 0, 7, 3.0); D.go(comet, 5, 8, 3.0, { run: true });
  D.narrate("Sampai di bukit, Zoe dan Comet kaget sekali.", { gap: 0.2 });
  D.frame([zoe, comet], { dist: 22, lookH: 4.4 });
  sc([zoe, "Comet, lihat! Ini kan... ini kan...", { anim: 'wow' }], [zoe, "INI KEJU! BENERAN KEJU!", { anim: 'cheer' }], [comet, "GUK GUK GUK!", { anim: 'jump' }]);
  D.sfx('tada'); sc([zoe, "Ternyata bulan memang ada kejunya!"]);
  D.sfx('pop'); sc([comet, "Nyam nyam nyam guk.", { face: 'laugh' }], [zoe, "Comet, jangan makan dulu! Kita kan lagi cari bata bintang."], [comet, "...Satu gigitan kecil saja?"], [zoe, "Ya sudah, sedikit saja, ya!", { face: 'wink' }]);
  D.sfx('pop'); D.shout("...gigit... gigit...", 2.2, 'Comet');
  D.put(zoe, 8, -0.5, 1.8); D.put(comet, 10.8, 1.4, 1.8);
  mice.forEach((m, i) => { const [mx, mz] = [[15.2, -2.2], [18, -4.2], [15.6, -6.4], [19, -7.6]][i]; D.show(m); D.put(m, mx, mz, -1.57 + (i % 2) * 0.4, 0.1); });
  D.cut([8, 7, 20], [14, 3, -6], 36); D.sfx('squeak'); D.sfx('squeak', 0.4);
  D.shout("Cit! Cit!", 1.6, 'Tikus');
  sc([zoe, "Eh, ada tikus! Telinganya lucu banget!", { anim: 'wow' }]);
  D.shout("Cit! Hei, siapa yang makan rumahku?!", 2.8, 'Tikus');
  sc([zoe, "Aduh, maaf! Aku nggak tahu ini rumahmu!", { anim: 'scared' }], [comet, "Kuing. Guk.", { anim: 'sad' }]);
  D.shout("Cit. Ya sudah, nggak apa-apa.", 2.8, 'Tikus');
  D.shout("Cit. Tapi kamu harus nyanyi dulu buat aku!", 2.8, 'Tikus'); D.sfx('squeak');
  sc([zoe, "Nyanyi? Hmm... oke! Dengar, ya!", { anim: 'talk' }]);
  D.music('party'); D.shout("Bulan, bulan, bulan keju,", 2.2, 'Zoe'); D.shout("Bersinar di malam hari,", 2.0, 'Zoe');
  D.shout("Ada tikus, ada aku,", 2.4, 'Zoe'); D.shout("Ayo kita menari!", 2.2, 'Zoe');
  D.actAll([zoe, comet], 'dance', 9, { speed: 8 }); mice.forEach((m, i) => D.tl.pop(m, D.t - 4 + i * 0.4, 0.4, false));
  D.sfx('cheer'); D.shout("Cit cit! Hore, bagus!", 2.2, 'Tikus');
  D.music('playful');
  sc([zoe, "Makasih! Eh, kamu lihat bata bintang warna kuning, nggak?"], [comet, "Guk?", { anim: 'talk' }]);
  D.shout("Cit. Lihat! Tadi menggelinding lewat sini.", 3.0, 'Tikus');
  D.shout("Cit. Ke bawah sana, ke kolam yang airnya menyala!", 3.0, 'Tikus');
  sc([zoe, "Itu pasti kolam bintang! Makasih, ya!", { anim: 'cheer' }], [zoe, "Kapan-kapan aku nyanyi lagi buat kamu!"], [comet, "Guk!", { anim: 'wave' }]);
  D.shout("Cit cit. Dadah!", 1.8, 'Tikus'); mice.forEach((m) => D.hide(m));

  // =====================================================  CH 11 — STAR POND
  D.chapter("Bab 10", "Kolam Bintang", 2.8);
  D.music('lullaby'); D.place(pondSet); D.mood({ sunInt: 1.6, hemi: 0.55 });
  D.enter(zoe, -10, 14, 0, 0.2); D.enter(comet, -5, 15, 0, 0.2);
  D.wide([-12, 13, 38], [0, 3, -4], { fov: 38, drift: 7, to: [-6, 11, 32] });
  D.go(zoe, -4, 7, 3.0); D.go(comet, 0, 8, 3.0);
  D.narrate("Di bawah bukit, ada kolam. Airnya berkelap-kelip seperti bintang.", { gap: 0.2 });
  D.frame([zoe, comet], { dist: 22, lookH: 3.6 });
  sc([zoe, "Wah, bintangnya kayak jatuh ke air!", { anim: 'wow' }], [comet, "Guk.", { anim: 'sniff' }], [zoe, "Cantik banget, ya, Comet?"]);
  D.sfx('sparkle'); sc([zoe, "Jangan-jangan bata bintangnya ada di dalam situ!"]);
  sc([comet, "Guk?", { anim: 'talk' }], [zoe, "Eh, Comet, jangan nyebur!"], [comet, "...", { face: 'wink' }]);
  D.sfx('boing'); D.act(comet, 'jump', 0.8); D.sfx('bloop', 0.6); D.shake(0.4, 0.2); D.wait(1.0);
  sc([zoe, "COMET!", { anim: 'scared' }]);
  D.act(comet, 'excited', 1.4); sc([comet, "Guk! Guk! (Byuuur!)", { anim: 'excited', face: 'laugh' }], [zoe, "Yah, kamu basah semua! Ayo, naik!"]);
  D.go(comet, 10, 6, 2.4, { run: true }); D.cam([14, 7, 20], [6, 2, 1], 3.2, 'inOut');
  sc([zoe, "Comet, mau ke mana? Kok malah ke situ?"]);
  D.sfx('bark'); D.act(comet, 'dig', 2.8); D.shout("...gali... gali... gali...", 2.8, 'Comet');
  star.visible = false; D.show(star); star.scale.setScalar(1.3); D.put(star, 11.4, 4.6, 0, 0.3);
  D.tl.pop(star, D.t, 0.5, true); D.sfx('sparkle');
  D.cut([14, 7, 15], [11.4, 2, 4.6], 34); D.tl.turn(star, { y: Math.PI * 4 }, D.t, 3.4, 'out');
  sc([zoe, "COMET, KAMU NEMU BATANYA!", { anim: 'cheer' }], [comet, "Guk guk guk guk!", { anim: 'jump' }]);
  D.tl.move(star, { y: 7, x: 11.4 }, D.t - 2.4, 1.0, 'out');
  sc([zoe, "Ternyata ada di dalam pasir. Pantas saja nggak kelihatan!"], [zoe, "Hebat banget kamu, Comet! Anjing pintar!", { anim: 'cheer' }], [comet, "Guk.", { face: 'laugh' }]);
  sc([zoe, "Ayo, kita kasih ke Blip!"]);
  D.tl.move(star, { y: 4.6 }, D.t, 0.8, 'in'); D.hide(star, 1.0);

  SP.lesson({ word: 'BINTANG', syl: ['BIN', 'TANG'], icon: 'bintang', say: 'bintang', fact: "Bintang itu sebenarnya besar sekali. Kelihatan kecil karena jauh." });

  // =====================================================  CH 12 — FIXED!
  D.chapter("Bab 11", "Blip Bisa Pulang", 2.8);
  D.music('triumph'); D.place(landing); D.show(rocket); D.mood(NIGHT); D.hide(comet); D.hide(zoe);
  D.enter(blip, 17.6, -5.0, 0.5, 0.2); const wB2 = [D.open(blip, 'sad'), D.open(blip, 'sit')];
  D.enter(zoe, 6, 8, 3.5, 0.2); D.enter(comet, 2, 9, 3.4, 0.2);
  D.wide([2, 10, 34], [14, 4, -6], { fov: 36 });
  D.go(zoe, 12.6, 0.6, 2.6, { run: true }); D.go(comet, 10.4, 2.4, 2.2, { run: true });
  D.shout("Blip! BLIP!", 1.8, 'Zoe');
  D.act(blip, 'wow', 1.8); D.sfx('alien');
  sc([blip, "Zoe! Comet! Kalian sudah balik!", { anim: 'wow' }]);
  D.cut([12, 6, 12], [16, 4, -3], 34);
  sc([zoe, "Blip, lihat! Kita nemu ini!", { anim: 'cheer' }], [blip, "Itu kan... bata bintangku!", { anim: 'cheer', face: 'wow' }], [zoe, "Comet yang nemu. Dia gali di pinggir kolam!"], [comet, "Guk.", { face: 'laugh' }]);
  sc([blip, "Makasih! Makasih! Makasih banyak!", { anim: 'cheer' }], [blip, "Aku senang banget! Aku bisa pulang!"], [zoe, "Ayo, coba dipasang dulu!"]);
  const starS = star; D.put(starS, 21, -6, 0, 6.5); D.show(starS); D.tl.pop(starS, D.t, 0.4, false);
  D.cut([12, 7, 6], [20, 5, -7], 34);
  D.tl.move(starS, { y: 4.6 }, D.t, 1.2, 'in'); D.tl.turn(starS, { x: -Math.PI / 2 }, D.t, 1.2, 'inOut');
  D.wait(1.4); wB2.forEach((w) => D.close(w)); D.sfx('click'); D.sfx('tada');
  D.tl.tween(lightMat, null, { emissiveIntensity: 2.2 }, D.t, 0.6, 'out'); D.tl.turn(saucer, { z: 0 }, D.t, 0.8, 'outBack'); D.sfx('beep', 0.3);
  const cf = conf(21, 6, -7, 12); D.fn(5, (u, lt) => cf.userData.update(lt)); D.sfx('cheer');
  sc([blip, "MENYALA! Lampunya menyala!", { anim: 'cheer' }], [zoe, "Hore! Kita berhasil!", { anim: 'cheer' }], [comet, "Guk guk guk!", { anim: 'jump' }]);
  D.cam([9, 6.5, 6], [20, 5, -7], 2.8, 'inOut');
  sc([blip, "Aku nggak bakal lupa sama kalian."], [zoe, "Aku juga nggak bakal lupa sama kamu, Blip."]);
  sc([blip, "Ini, buat kamu. Dari planetku."], [zoe, "Wah, batu biru! Cantik banget!"], [blip, "Kalau kamu kangen, angkat batu itu ke arah bulan. Nanti aku kedip!"]);
  D.sfx('sparkle'); sc([zoe, "Makasih, ya, Blip."], [comet, "Kuing.", { anim: 'sad' }], [blip, "Jangan sedih, Comet. Nanti aku main ke rumahmu!"]);
  D.act(zoe, 'wave', 3.6); D.act(comet, 'excited', 3.6);
  sc([blip, "Dadah, Zoe! Dadah, Comet!", { anim: 'wave' }], [zoe, "Dadah, Blip! Hati-hati di jalan, ya!", { anim: 'wave' }]);
  D.go(blip, 21.4, -5.8, 0.7); D.wait(0.8); D.hide(blip); D.sfx('click');
  D.tl.move(saucer, { y: 0.2 }, D.t, 0.01).move(saucer, { y: 2 }, D.t + 0.1, 0.6, 'out').move(saucer, { x: 95, y: 50, z: -130 }, D.t + 0.7, 3.6, 'inCubic');
  D.tl.turn(saucer, { y: Math.PI * 6 }, D.t + 0.1, 3.8, 'in'); D.sfx('zoom', 0.7);
  D.tl.hide(starS, D.t); // its on the saucer's pedestal; out of the shot
  D.cam([6, 9, 22], [30, 12, -20], 3.8, 'inOut'); D.narrate("Pesawat Blip terbang tinggi, makin lama makin kecil.", { gap: 0.2 });
  sc([zoe, "Seru banget, ya, hari ini!", { anim: 'cheer' }], [comet, "Guk!", { anim: 'jump' }]);

  // =====================================================  CH 13 — HOME
  D.chapter("Bab 12", "Sampai di Rumah", 2.6);
  D.music('cozy'); D.mood({ ...DUSK, sky: 0x1a1f45, dur: 0 });
  sc();
  D.hide(comet); D.hide(zoe);
  D.wide([-14, 8, 34], [0, 5, 0], { fov: 36 });
  D.tl.hide(landing, D.t); D.place(bedroom); D.mood({ sky: 0x0a1228, sun: 0x8fa8ff, sunInt: 0.5, sunPos: [20, 40, 30], hemi: 0.35, env: 0.25, exposure: 1.2 });
  D.hide(rocket); D.enter(zoe, 0, 2, 0, 5.2); D.open(zoe, 'sit'); D.enter(comet, 5, 3, 0.4, 0.2);
  D.cut([-4, 10, 30], [2, 6, -2], 34); D.cam([2, 9, 26], [3, 5, -2], 6, 'inOut');
  D.narrate("Malam itu, Zoe sudah di tempat tidur. Batu birunya dipegang terus.", { gap: 0.2 });
  sc([zoe, "Comet, hari ini seru banget, ya."], [comet, "Guk.", { anim: 'talk' }], [zoe, "Kira-kira Blip sudah sampai rumah belum, ya?"], [comet, "Guk guk.", { anim: 'talk' }], [zoe, "Iya. Pasti sudah."]);
  D.frame([zoe], { dist: 20, lookH: 5.4 });
  sc([zoe, "Ternyata bulan itu besar banget. Langitnya juga luas."], [zoe, "Besok-besok kita jalan-jalan lagi, ya."], [comet, "...Zzz.", { face: 'wink' }]);
  D.sfx('sparkle'); D.narrate("Di atas sana, ada cahaya kecil yang berkedip. Satu kali... dua kali... tiga kali.");
  D.shout("...kedip... kedip... kedip...", 3.0, 'Bulan'); D.sfx('ding'); D.sfx('ding', 0.9); D.sfx('ding', 1.8);
  sc([zoe, "Selamat tidur, Blip.", { anim: null }]);
  D.music('lullaby'); D.cam([-10, 14, 40], [4, 8, -4], 6, 'inOut', 38);
  D.narrate("Zoe tidur. Comet juga tidur. Bulannya masih menyala di luar jendela.");
  SP.recap();
  D.chapter("Tamat", "Terima kasih sudah menonton!", 4.0);
  D.music(null); D.end(0.5);
}
