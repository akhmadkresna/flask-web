// Episode 1 — Pizza Pete and the Runaway Pizza  (≈11 min)
import * as THREE from 'three';
import * as B from '../bricks.js';
import * as P from '../props.js';
import { Director } from '../director.js';
import { makeSpelling } from '../spelling.js';
const { C } = B;

export function build(stage, tl) {
  const scene = stage.scene, D = new Director(stage, tl);
  const grp = () => { const g = new THREE.Group(); scene.add(g); return g; };
  const add = (o, x = 0, y = 0, z = 0, p = scene) => { o.position.set(x, y, z); p.add(o); return o; };
  tl.voices = { Pete: '#ffd54a', Olive: '#7fb8ff', Max: '#ff9a9a', Gigi: '#d9a8ff', Carl: '#ffb347', Biscuit: '#e0c48a' };
  const DAY = { sky: 0x9fd4ff, sun: 0xfff1dc, sunInt: 2.6, sunPos: [-35, 55, 38], hemi: 0.55, env: 0.55, exposure: 1.05 };
  tl.bg.color.set(DAY.sky);

  // =====================================================  LOCATIONS
  // ---- Brick City street + park
  const street = grp();
  add(B.baseplate(150, 80, C.lime), 0, 0, -8, street);
  const road = B.mesh(B.rbox(112, 0.3, 9, 0.05), 0x3a3f47, { rough: 0.8 }); road.castShadow = false; add(road, -19, 0.15, 2, street);
  for (let x = -70; x < 34; x += 7) add(B.mesh(B.rbox(3, 0.05, 0.4, 0.02), C.white, { cast: false }), x, 0.32, 2, street);
  add(B.mesh(B.rbox(112, 0.45, 3, 0.05), C.tan, { rough: 0.7, cast: false }), -19, 0.22, -3.5, street);
  add(B.mesh(B.rbox(112, 0.45, 1.6, 0.05), C.tan, { rough: 0.7, cast: false }), -19, 0.22, 7.6, street);
  for (const [x, w, fl, col, kind] of [[-24, 14, 2, C.red, 'Pizza'], [-8, 10, 3, C.blue], [6, 10, 2, C.yellow], [21, 14, 3, C.white]])
    add(B.house({ w, d: 9, floors: fl, color: col, roof: kind ? C.dark : C.red, awning: kind ? C.red : null }), x, 0, -10.5, street);
  const sgPete = add(B.sign('PIZZA PETE', 10, 2.2, { bg: '#fff1c9', fg: '#d01012' }), -24, 5.9, -5.62, street);
  add(B.sign('POLISI', 7, 1.6, { bg: '#0a5ac2', fg: '#fff' }), 21, 8.2, -5.62, street);
  for (const x of [-32, -15, 0, 14, 30, 44]) add(B.lamp(), x, 0.45, -3.5, street);
  for (const [x, z, s] of [[-34, -16, 1.2], [-17, -20, 1.3], [0, -22, 1.2], [12, -20, 1.1], [32, -20, 1.4], [-45, -10, 1.2]]) add(B.tree(s), x, 0, z, street);
  for (let i = 0; i < 26; i++) add(B.flower([C.pink, C.yellow, C.white, C.orange][i % 4]), -40 + ((i * 37) % 80), 0.1, 10 + ((i * 13) % 6), street);
  for (const [x, z, s] of [[60, -4, 1.5], [67, 1, 1.3], [56, -14, 1.2], [70, -10, 1.4], [62, 8, 1.1]]) add(B.tree(s, { round: true }), x, 0, z, street);
  add(B.fence(12), 38, 0, 10.5, street); add(B.blanket(10, 7), 51, 0.15, -2.5, street); add(B.mesh(B.rbox(1.6, 1.2, 1.2, 0.2), C.brown), 54, 0.9, -1.5, street);
  const ramp = add(B.ramp(4, 8, C.orange), 26, 0.35, 2, street);
  const clouds = [[-30, 34, -40, 1.6], [20, 40, -50, 2], [60, 36, -38, 1.5]].map(([x, y, z, s]) => { const c = B.cloud(s); add(c, x, y, z, street); c.userData.x0 = x; return c; });
  tl.fn(0, 5000, (u, lt) => clouds.forEach((c, i) => { c.position.x = c.userData.x0 + lt * (0.5 + i * 0.2); }));
  const car1 = add(B.car(C.red), -50, 0.3, -0.2, street);
  tl.fn(0, 5000, () => car1.userData.wheels.forEach((w) => (w.rotation.z = -car1.position.x / 0.85)));
  // festival extras (visible at night)
  const fest = grp(); fest.visible = false;
  add(P.stringLights(-30, 34, 13.5, -1, 30, 2), 0, 0, 0, fest); add(P.stringLights(-30, 34, 11.5, 5, 30, 2), 0, 0, 0, fest);
  const fount = add(P.fountain(), -4, 0.3, 1.5, fest); const stg = add(P.festivalStage(22, 9), 26, 0.3, 0.5, fest);
  tl.fn(0, 5000, (u, lt) => { fount.userData.pose(lt); });
  for (const x of [8, 16]) { const t = add(B.mesh(B.rbox(7, 0.5, 3.4, 0.08), C.white), x, 2.9, 7.2, fest); for (const sx of [-2.8, 2.8]) add(B.mesh(B.rbox(0.5, 2.7, 0.5, 0.05), 0x8a5a2b), x + sx, 1.5, 7.2, fest); }
  const lights1 = fest.children[0].userData.pose, lights2 = fest.children[1].userData.pose; tl.fn(0, 5000, (u, lt) => { lights1(lt); lights2(lt + 1); });
  // ---- Gigi's garden + market
  const market = grp();
  add(B.baseplate(110, 70, C.lime), 0, 0, -8, market);
  const garden = add(P.tomatoGarden(3, 6), 16, 0, -2, market);
  add(P.stall({ awning: C.red, goods: 'tomato' }), -22, 0, -14, market); add(P.stall({ awning: C.yellow, goods: 'cheese', w: 12 }), -8, 0, -14, market); add(P.stall({ awning: C.green, goods: 'basil' }), 6, 0, -17, market);
  add(B.house({ w: 12, d: 9, floors: 2, color: C.tan, roof: C.red }), -36, 0, -26, market);
  add(B.fence(10), 4, 0, 6, market).rotation.y = 0; add(B.fence(10), 28, 0, 6, market);
  for (const [x, z, s] of [[-45, -6, 1.3], [36, -22, 1.4], [44, -4, 1.2], [-30, 8, 1.1]]) add(B.tree(s, { round: true }), x, 0, z, market);
  for (let i = 0; i < 20; i++) add(B.flower([C.pink, C.yellow, C.white, C.orange][i % 4]), -40 + ((i * 41) % 80), 0.1, 10 + ((i * 7) % 8), market);
  const pole = add(B.mesh(B.cyl(0.25, 0.25, 6, 8), 0x6a4a2a), 30, 3, -10, market); add(B.mesh(B.rbox(7, 0.3, 0.3, 0.05), 0x6a4a2a), 30, 5, -10, market);
  const wheelCheese = add(P.cheeseWheel(2.4), -8, 0, 2, market); wheelCheese.visible = false;
  const basket = group3(C); add(basket, 12, 0.3, 5, market); basket.visible = false;
  // ---- Pizzeria kitchen
  const kitchen = grp();
  add(P.room({ w: 38, d: 22, h: 15, floor: 0xd8c39a, wall: 0xfdf0d2 }), 0, 0, 0, kitchen);
  add(P.counter(24), 2, 0, -8, kitchen); const oven = add(P.oven(), -12, 0, -6.5, kitchen); tl.fn(0, 5000, (u, lt) => oven.userData.pose(lt)); oven.userData.fire.visible = false;
  add(P.shelf(12, 2, 9), 12, 7, -10, kitchen); add(B.sign('BUKA', 4, 1.4, { bg: '#2a9d4a', fg: '#fff' }), -8, 11.5, -10.4, kitchen);
  const clock = add(B.sign('WAKTU', 5, 1.5, { bg: '#23282e', fg: '#ffd23c' }), -12, 12.2, -10.4, kitchen);
  const tbl = add(group3(C, 'table'), 4, 0, 3, kitchen); const bowl = add(P.mixingBowl(), 4, 3.2, 3, kitchen);
  const pin = add(P.rollingPin(), 10, 3.7, 5.5, kitchen);
  // the pizza being built on the counter
  const board = add(new THREE.Group(), 2, 3.7, -8, kitchen);
  const bp = {}; bp.crust = B.mesh(B.cyl(3.5, 3.5, 0.6, 40), C.tan); bp.sauce = B.mesh(B.cyl(3.1, 3.1, 0.2, 40), C.red, { rough: 0.3 }); bp.cheese = B.mesh(B.cyl(3.0, 3.0, 0.22, 40), C.yellow, { rough: 0.5 });
  bp.crust.position.y = 0.3; bp.sauce.position.y = 0.65; bp.cheese.position.y = 0.78; [bp.crust, bp.sauce, bp.cheese].forEach((m) => board.add(m));
  const peps = [], leaves = [], rng = B.mulberry(12);
  for (let i = 0; i < 12; i++) { const a = rng() * 6.28, d = Math.sqrt(rng()) * 2.4, p = B.mesh(B.cyl(0.42, 0.42, 0.16, 14), C.red); p.position.set(Math.cos(a) * d, 1.0, Math.sin(a) * d); board.add(p); peps.push(p); }
  for (let i = 0; i < 8; i++) { const a = rng() * 6.28, d = Math.sqrt(rng()) * 2.5, p = B.mesh(new THREE.SphereGeometry(0.28, 8, 6), C.green); p.scale.y = 0.35; p.position.set(Math.cos(a) * d, 1.0, Math.sin(a) * d); board.add(p); leaves.push(p); }
  const doorway = add(B.mesh(B.rbox(0.8, 11, 7, 0.1), 0x7a4a24), 18.6, 5.5, 4, kitchen); doorway.visible = false;
  // =====================================================  CAST
  const pete = B.minifig({ torso: C.white, legs: C.dark, hat: 'chef', face: 'smile', arms: C.white, print: (x) => { x.fillStyle = '#d01012'; x.fillRect(46, 10, 36, 80); x.fillStyle = '#fff'; x.beginPath(); x.arc(64, 40, 8, 0, 7); x.fill(); } });
  const olive = B.minifig({ torso: C.blue, legs: C.black, hat: 'police', hair: { style: 'pony', color: 0x8a4b1d }, arms: C.blue, print: (x) => { x.fillStyle = '#f7d117'; x.beginPath(); x.arc(40, 36, 9, 0, 7); x.fill(); } });
  const max = B.minifig({ torso: C.green, legs: C.blue, hat: 'cap', arms: C.green, scale: 0.8 });
  const gigi = B.minifig({ torso: C.purple, legs: C.dark, hair: { style: 'bun', color: 0xdddddd }, arms: C.purple });
  const carl = B.minifig({ torso: C.orange, legs: C.brown, hat: 'crown', arms: C.orange, face: 'wink' });
  const scare = B.minifig({ torso: C.brown, legs: 0x6a4a2a, hat: 'hardhat', arms: C.brown, face: 'dino' });
  const biscuit = B.dog({ color: C.tan, ear: C.brown, scale: 0.9 });
  [[pete, 'Pete'], [olive, 'Olive'], [max, 'Max'], [gigi, 'Gigi'], [carl, 'Carl'], [biscuit, 'Biscuit'], [scare, 'Orang-orangan']].forEach(([a, n]) => { scene.add(a); tl.cast(a, n); a.visible = false; D.seen.add(a); });
  add(B.mesh(B.cyl(0.18, 0.18, 4, 6), 0x6a4a2a), 30, 2, -6, market);
  const R = 3.2, pz = B.pizza(R); scene.add(pz); pz.visible = false; D.seen.add(pz);
  const pzSpin = () => { pz.userData.spin.rotation.z = -(pz.position.x - pz.userData.x0) / R; };
  tl.fn(0, 5000, pzSpin);
  const conf = (x, y, z, seed) => { const c = B.confetti({ origin: new THREE.Vector3(x, y, z), spread: 11, up: 17, life: 5, seed }); scene.add(c); c.visible = false; return c; };
  D.subject(pz, 'pizza'); D.subject(wheelCheese, 'roda keju'); D.subject(oven, 'oven'); D.subject(bowl, 'adonan', 'mangkuk'); D.subject(ramp, 'tanjakan'); D.subject(fount, 'air mancur');
  const sets = { street, market, kitchen };
  const mood = (m, dur = 0) => D.mood({ ...m, dur });
  const SP = makeSpelling({ stage, tl, D, scene });

  // =====================================================  CH 1 — GOOD MORNING, BRICK CITY
  D.music('morning'); mood(DAY);
  D.place(street); D.wide([-70, 42, 84], [-20, 4, 0], { fov: 38 });
  D.tl.cam([-30, 12, 34], [-22, 4.5, 0], D.t + 0.05, 7, 'inOut', 35);
  D.tl.move(car1, { x: 14 }, D.t + 0.2, 8, 'linear'); D.sfx('honk', 3.2);
  D.chapter("Episode 1", "Pete dan Pizza Raksasa yang Kabur", 4.2);
  D.enter(pete, -24, -4.2, 0, 0.45); D.show(pete);
  D.narrate("Pagi itu, Kota Brick cerah sekali.", { gap: 0.2 });
  D.walk(pete, -18.5, 3.0, 2.4);
  D.act(pete, 'wave', 2.2); D.say(pete, "Selamat pagi, semuanya!");
  D.enter(olive, -46, 3.6, Math.PI / 2, 0.3); D.go(olive, -26, 3.6, 5.5, { run: true });
  D.say(pete, "Eh, itu Polisi Olive! Lagi lari pagi, ya?", { anim: null });
  D.cut([-24, 8, 28], [-23, 4, 3], 34); D.cam([-20, 7.5, 24], [-21, 4, 3], 6, 'inOut');
  D.go(pete, -21.5, 3.2, 0.6); D.turnTo(pete, -26, 3.6);
  D.say(olive, "Pagi, Pete! Satu, dua! Satu, dua!", { anim: null, gap: 0.2 });
  D.act(olive, 'run', 3.5); tl.walk(olive, -14, 3.6, D.t, 3.4, { run: true });
  D.say(pete, "Olive, tunggu! Aku punya kabar seru!");
  D.yaw(olive, 0.9, 0.2); D.tl.act(olive, 'wow', D.t, D.t + 3);
  D.say(olive, "Kabar apa? Ada pencuri, ya?!");
  D.say(pete, "Bukan! Nanti malam ada Festival Kota Brick!");
  D.say(pete, "Aku mau bikin pizza PALING BESAR di dunia!", { face: 'laugh' });
  D.say(olive, "Paling besar? Segede apa, tuh?");
  D.say(pete, "Segede... jalan ini! Eh, kebesaran. Segede roda truk, deh!");
  D.enter(max, 6, 5.8, -Math.PI / 2, 0.3); D.go(max, -10, 5.2, 3.2, { run: true });
  D.sfx('whoosh', 0, { dur: 0.6 });
  D.say(max, "Ada yang mau bikin pizza?! Aku ikut!", { anim: 'cheer' });
  D.cut([-14, 7, 26], [-17, 4, 3], 34);
  D.say(olive, "Eits, pelan-pelan, Max! Nanti nabrak!");
  D.say(max, "Tenang, aku kan pelari paling cepat di sini! Wuusss!");
  D.say(pete, "Kebetulan! Bantu aku belanja, yuk! Ada tiga yang harus dibeli.");
  D.shout("Satu, tomat yang segar!", 2.4, 'Pete'); D.shout("Dua, keju yang mulur!", 2.4, 'Pete'); D.shout("Tiga, daun kemangi yang wangi!", 2.2, 'Pete');
  D.say(olive, "Aku ikut juga! Biar pizzanya ada yang jaga.");
  D.say(max, "Memangnya bisa lari secepat aku? Sepatumu kan berat!");
  D.say(olive, "Oh, mau balapan, ya?", { face: 'wink' });
  D.say(pete, "Sudah, sudah! Kita ke kebun tomat Nenek Gigi dulu, yuk!");

  // =====================================================  CH 2 — THE TOMATO GARDEN
  D.chapter("Bab 1", "Kebun Tomat Nenek Gigi", 3.0);
  D.music('playful'); D.place(market); D.mood({ sky: 0xa7dcff, sunPos: [-30, 55, 30] });
  D.enter(gigi, 6, 3, 0.3, 0); D.enter(scare, 30, -6, 0, 3.0); scare.position.y = 3.0; D.act(scare, 'scared', 999);
  D.hide(pete); D.hide(olive); D.hide(max);
  D.enter(pete, -22, 14, 0, 0); D.enter(olive, -26, 15, 0, 0); D.enter(max, -18, 15.5, 0, 0);
  D.wide([-34, 12, 40], [0, 4, 0], { fov: 36, drift: 6, to: [-26, 10, 34] });
  D.go(pete, -3.5, 7.2, 4.5); D.go(olive, -10.5, 10.5, 4.8, { run: false }); D.go(max, -0.5, 11.5, 3.8, { run: true });
  D.narrate("Di kebun Nenek Gigi, tomatnya merah-merah dan segar-segar.", { gap: 0.2 });
  D.say(gigi, "Eh, ada Pete! Sini, sini!");
  D.frame([pete, gigi], { dist: 20 }); D.chat(pete, gigi);
  D.say(pete, "Halo, Nek! Aku mau beli tomat yang paling enak!");
  D.say(gigi, "Mau masak apa, Nak?", { anim: 'talk' });
  D.say(pete, "Mau bikin pizza paling besar di dunia!", { face: 'laugh' });
  D.say(gigi, "Wah, tomatnya harus banyak, dong! Ayo, kita petik sama-sama.", { face: 'wink' });
  D.go(gigi, 16, 4.5, 3, {}); D.go(pete, 9.5, 6, 3.2); D.go(olive, 5.5, 9.2, 3.2); D.go(max, 13.5, 9.5, 3.2); D.wait(3.2);
  D.cut([24, 9, 22], [16, 3.5, 0], 36);
  D.say(gigi, "Petik yang merah, ya. Yang hijau jangan dulu!");
  D.say(max, "Kenapa yang hijau nggak boleh, Nek?", { anim: 'wow' });
  D.say(gigi, "Masih mentah. Rasanya asam! Mukamu nanti jadi begini!");
  D.say(max, "Hahaha! Nenek lucu!", { face: 'laugh' });
  D.sfx('pop'); D.say(pete, "Lihat, nih! Tomatnya segede kepalaku!");
  D.say(olive, "Lho, Pete... itu kan topimu sendiri!", { face: 'laugh' });
  D.act(pete, 'laugh', 2.2); D.say(pete, "Oh iya, ya! Hahaha!", { gap: 0.2 });
  D.narrate("Mereka memetik tomat. Satu keranjang... dua keranjang... tiga keranjang!");
  // picking montage: hide tomatoes one by one (they "fly" to the basket)
  const toms = []; garden.userData.plants.forEach((p) => p.children.forEach((c) => c.userData.tomato && toms.push(c)));
  const T0 = D.t; toms.forEach((tm, i) => { const tt = T0 + (i / toms.length) * 12; tl.hide(tm, tt); if (i % 4 === 0) tl.sfx('pop', tt); });
  D.go(pete, 9.5, 3.5, 3); D.act(pete, 'wave', 4); D.go(olive, 20.5, 8.8, 3, {}); D.go(max, 23.5, 6, 3, { run: true });
  D.cam([30, 10, 20], [18, 3.5, 2], 12, 'inOut');
  D.say(max, "Tiga puluh satu... tiga puluh dua... tiga puluh tiga...", { anim: 'cheer' });
  D.say(olive, "Max, tomatnya kamu makan, ya?");
  D.say(max, "Hmm... nggak, kok.", { face: 'wink' });
  D.say(olive, "Terus, kok mulutmu merah?");
  D.say(max, "Hehe... cuma satu. Eh, tiga!", { face: 'laugh' });
  D.say(gigi, "Nggak apa-apa, makan saja! Tomatnya memang manis.");
  D.shout("Kriuk! Nyam!", 2.0, 'Biscuit');
  D.sfx('boing'); D.say(pete, "Lho, siapa yang makan tomatku? Biscuit?!", { face: 'wow' });
  D.enter(biscuit, 26, 8, 3.8); D.go(biscuit, 12, 4, 1.6, { run: true }); D.sfx('bark');
  D.say(olive, "Hayo, ketahuan! Sini kamu!", { anim: 'point' });
  D.go(olive, 11.5, 8, 1.6, { run: true }); D.go(biscuit, 7.5, 12.5, 1.4, { run: true }); D.sfx('bark', 0.6);
  D.wait(1.6);
  D.say(gigi, "Kasihan, dia lapar. Nih, buat kamu, Biscuit!");
  D.cut([4, 7, 26], [6, 3.5, 6], 34);
  D.say(max, "Eh, lihat! Orang-orangan sawahnya dadah ke kita!");
  D.say(olive, "Mana bisa, Max? Itu kan cuma boneka.");
  D.sfx('boing'); D.tl.turn(scare, { z: 0.5 }, D.t, 0.4); D.say(scare, "...", { anim: null, gap: 0, hold: -0.5 });
  D.say(max, "TUH, KAN! DIA DADAH LAGI! HALOOO!", { face: 'wow' });
  D.tl.turn(scare, { z: 0 }, D.t, 0.3); D.say(olive, "Itu tangannya kena angin, Max.", { gap: 0.2 });
  D.say(max, "Oh... kirain dia mau kenalan.", { face: 'wink' });
  D.say(gigi, "Ini, bawa daun kemanginya juga. Wangi, kan?");
  D.say(pete, "Wah, wangi banget! Makasih, Nek!");
  D.go(pete, 6, 6, 2.0); D.say(gigi, "Sama-sama! Nanti malam sisakan buat Nenek, ya!", { anim: 'wave' });
  D.say(pete, "Siap, Nek! Sekarang kita beli keju!", { anim: 'cheer' });

  SP.lesson({ word: 'TOMAT', syl: ['TO', 'MAT'], icon: 'tomat', say: 'tomat', fact: "Tomat itu ternyata buah, lho! Kalau sudah merah, rasanya manis dan segar." });

  // =====================================================  CH 3 — THE CHEESE STALL
  D.chapter("Bab 2", "Raja Keju", 3.0);
  D.music('sneaky'); wheelCheese.visible = false;
  D.enter(carl, -8, -11.5, 0, 0); D.hide(gigi);
  D.put(pete, -20, 9, 0.3, 0); D.put(olive, -23, 10, 0.3, 0); D.put(max, -17, 10.5, 0.3, 0);
  D.cut([-8, 8, 24], [-9, 4, -6], 34); D.cam([-6, 7.2, 20], [-9, 4, -6], 8, 'inOut');
  D.go(pete, -10, 4, 4); D.go(olive, -13, 5, 4); D.go(max, -6, 5, 4);
  D.say(carl, "Selamat datang di toko Raja Carl, si Raja Keju!");
  D.say(max, "Kok Bapak pakai mahkota?");
  D.say(carl, "Kan aku raja! Kejunya enak, rajanya juga ganteng!", { face: 'wink' });
  D.say(olive, "Hahaha, bisa saja Bapak ini!", { face: 'laugh' });
  D.say(carl, "Lho, memang ganteng, kan?", { face: 'laugh' });
  D.say(pete, "Raja Carl, aku mau beli keju yang PALING BESAR!");
  D.say(carl, "Paling besar? Hmm... ada nggak, ya?", { gap: 0.2 });
  D.say(carl, "Oh, ada! Tunggu, aku ambil dulu di gudang.");
  D.go(carl, -16, -13, 1.6); D.wait(1.6); D.hide(carl, 0.2);
  D.shout("...gruduk... gruduk...", 3.0, 'Keju');
  D.sfx('rumble', 0, { dur: 3 });
  D.say(olive, "Bunyi apa, tuh? Kok lantainya ikut goyang?", { anim: 'scared' });
  D.show(wheelCheese); D.show(carl); D.put(wheelCheese, -8, 2, 0, 0); wheelCheese.scale.setScalar(1);
  D.put(carl, -12, -13, 1, 0);
  D.say(carl, "Awas, awas! Kejunya MENGGELINDING!", { face: 'wow' });
  D.tl.move(wheelCheese, { x: -8 }, D.t, 0.01); wheelCheese.position.set(-8, 0, 2);
  // wheel rolls away comically, kids catch it
  D.wait(0.1); D.sfx('whoosh'); D.tl.move(wheelCheese, { x: 1.5 }, D.t, 3.0, 'in'); D.tl.turn(wheelCheese, { z: -8 }, D.t, 3.0, 'in');
  D.go(max, 3.4, 5.4, 2.6, { run: true }); D.go(olive, -0.8, 9.2, 2.8, { run: true }); D.go(carl, -4.5, 5.2, 4.6);
  D.say(max, "Biar aku tangkap! Hap! ...Yah, lepas!", { anim: 'run' });
  D.say(olive, "Kejar, Max! Kejar!", { anim: 'point' });
  D.sfx('thud'); D.shake(0.4, 0.3);
  D.act(max, 'scared', 1.8); D.say(max, "Hap! Dapat! Kejunya kupeluk!", { face: 'laugh' });
  D.say(carl, "Hebat! Kamu jago banget nangkap keju!");
  D.say(pete, "Makasih, Raja Carl! Harganya berapa?");
  D.say(carl, "Nggak usah bayar. Nyanyi saja, lagu tentang keju!", { face: 'wink' });
  D.say(pete, "Hmm... keju, keju, enak sekali...");
  D.say(olive, "...dimakan pagi, siang, dan malam hari!", { face: 'laugh' });
  D.say(max, "Keju, keju, keju! Hore!", { anim: 'cheer' });
  D.shout("Prok, prok, prok!", 2.2); D.sfx('laughtrack');
  D.say(carl, "Bagus sekali! Sampai ketemu di festival, ya!");
  D.say(pete, "Semua sudah lengkap! Ayo, kita ke dapur!", { anim: 'cheer' });
  D.walk(pete, -6, 12, 0.01); D.hide(carl);

  SP.lesson({ word: 'KEJU', syl: ['KE', 'JU'], icon: 'keju', say: 'keju', fact: "Keju dibuat dari susu. Kalau dipanaskan, kejunya meleleh dan bisa ditarik panjang!" });

  // =====================================================  CH 4 — KNEADING TIME
  D.chapter("Bab 3", "Bikin Adonan", 3.0);
  D.music('playful'); D.place(kitchen);
  mood({ sky: 0xf5e6c8, sun: 0xfff4e0, sunInt: 1.6, sunPos: [-10, 40, 40], hemi: 0.9, env: 0.9 });
  D.hide(wheelCheese); D.hide(gigi); D.hide(scare);
  D.enter(pete, -4, 8, 0, 0); D.enter(olive, 12, 8, 0, 0); D.enter(max, 0, 9, 0, 0);
  D.wide([2, 12, 42], [2, 5.5, -2], { fov: 36, drift: 6, to: [4, 11, 36] });
  D.go(pete, 0.5, 6, 2.5); D.go(max, 7.5, 6, 2.5); D.go(olive, 12, 5, 2.5);
  D.narrate("Sampai di dapur, mereka langsung bikin adonan.", { gap: 0.2 });
  D.say(pete, "Pertama, masukkan tepung, air, dan sedikit garam.", { gap: 0.2 });
  D.frame([pete, max], { dist: 22, lookH: 5 }); D.chat(pete, max);
  D.say(max, "Wah, mangkuknya lebih gede dari aku!");
  D.say(pete, "Pizzanya kan raksasa. Jadi mangkuknya juga raksasa!");
  D.say(olive, "Aku bagian nyicip saja, ya. Aku duduk di sini.", { face: 'wink' });
  D.say(pete, "Hahaha, boleh! Max, tolong ambil tepungnya!");
  D.sfx('whoosh'); D.act(max, 'cheer', 1.4); D.say(max, "Tepung datang! Awas, awas, permisi!", { anim: null });
  // flour cloud
  const puff = conf(4, 9, 3, 41); D.fn(2.2, (u, lt) => puff.userData.update(lt)); D.sfx('gasp', 0.2);
  D.say(olive, "HACIM! Max, tepungnya ke mana-mana!", { face: 'wow' });
  D.go(max, 6, 10, 0.6); D.wait(0.6); D.frame([pete, max], { dist: 20, lookH: 5 }); D.chat(pete, max);
  D.say(max, "Maaf... tepungnya tumpah semua.", { face: 'sad' });
  D.say(pete, "Nggak apa-apa, memang butuh banyak. Sekarang kita uleni!");
  D.say(pete, "Tekan, lipat, putar! Tekan, lipat, putar!", { anim: 'cheer' });
  // dough pulses
  const dough = bowl.userData.dough; const dT = D.t;
  tl.tween(dough.scale, null, { x: 1.05, y: 0.8, z: 1.05 }, dT, 0.4, 'out'); for (let k = 0; k < 6; k++) { tl.tween(dough.scale, null, { y: 0.55 }, dT + 0.5 + k * 1.2, 0.5, 'out'); tl.tween(dough.scale, null, { y: 0.82 }, dT + 1.1 + k * 1.2, 0.6, 'out'); }
  D.say(max, "Tekan! Lipat! Putar! Asyik banget!");
  D.say(olive, "Empuk banget! Kayak bantal!");
  D.say(pete, "Sekarang masukkan ragi, biar adonannya mengembang.", { face: 'wink' });
  D.say(max, "Mengembang itu apa?", { anim: 'point' });
  D.say(pete, "Jadi besar! Sekarang kita tutup dulu. Biar adonannya tidur siang.");
  D.act(max, 'sit', 0.01); D.shout("Zzzz... zzzz...", 2.4, 'Adonan');
  D.tl.size(dough, { x: 1.55, y: 1.35, z: 1.55 }, D.t - 2.4, 6, 'in');
  D.say(olive, "Pete... kok adonannya tambah gede?", { anim: 'wow' });
  D.say(pete, "Memang begitu. Itu namanya mengembang.");
  D.say(max, "Pete... itu GEDE BANGET, lho!", { anim: 'scared' });
  D.sfx('rumble', 0, { dur: 2.5 }); D.tl.size(dough, { x: 2.4, y: 2.2, z: 2.4 }, D.t, 2.6, 'in');
  D.say(olive, "Waduh, nanti dapurnya penuh!", { anim: 'scared' });
  D.go(pete, -3, 7.8, 1.0);
  D.say(pete, "Tenang, jangan panik! Eh... LARI!", { anim: 'scared', face: 'wow' });
  D.sfx('boing'); D.shake(0.6, 0.6); D.tl.size(dough, { x: 1.2, y: 0.7, z: 1.2 }, D.t, 0.5, 'out');
  D.act(max, 'scared', 2); D.say(max, "AAAH! Badanku kena adonan semua!");
  D.say(pete, "Wah, adonannya jadi empuk sekali! Bagus!", { face: 'laugh' });
  D.say(olive, "Bagus apanya? Itu nempel di atap!", { face: 'wow' });
  D.say(pete, "Ayo, kita tarik biar lebar. Pegang ujungnya, ya!");
  D.go(max, 1, 6.5, 1.2); D.go(olive, 8, 6.5, 1.2); D.wait(1.4);
  D.say(pete, "Aku hitung, ya. Satu... dua... TIGA!", { anim: 'cheer' });
  // toss: dough disc spins up and lands as crust on the counter
  D.sfx('whoosh'); D.hide(dough); const disc = B.mesh(B.cyl(3.5, 3.5, 0.5, 40), C.cream, { rough: 0.8 }); add(disc, 4, 6, 3, kitchen); D.show(disc);
  D.tl.move(disc, { y: 14, x: 2, z: -2 }, D.t, 1.1, 'out'); D.tl.turn(disc, { y: 25 }, D.t, 2.3, 'linear'); D.tl.move(disc, { y: 4.4, x: 2, z: -8 }, D.t + 1.1, 1.2, 'in');
  D.say(max, "WUUUSSS!", { anim: 'cheer', hold: 0.4 });
  D.say(olive, "Adonannya terbang!", { anim: 'wow' });
  D.sfx('thud', -0.4); D.tl.hide(disc, D.t + 0.1); D.tl.show(bp.crust, D.t + 0.1);
  D.say(pete, "Hap! Mendarat! Wah, bulat sekali!", { anim: 'cheer' });

  // =====================================================  CH 5 — SAUCE & TOPPINGS (a song!)
  D.chapter("Bab 4", "Lagu Pizza", 2.8);
  D.music('party');
  [bp.crust, bp.sauce, bp.cheese, ...peps, ...leaves].forEach((m, i) => { if (!D.seen.has(m)) { m.visible = false; D.seen.add(m); } });
  D.show(bp.crust);
  D.frame([pete, max, olive], { dist: 24, lookH: 5.5 });
  D.go(pete, -1.5, -2, 2.0); D.go(max, 3, -2.5, 2.0); D.go(olive, 7, -2.5, 2.0); D.wait(2.0);
  D.yaw(pete, 0, 0.2); D.yaw(max, 0, 0.2); D.yaw(olive, 0, 0.2);
  D.cut([3, 11, 22], [2, 5.5, -7], 34);
  D.say(pete, "Ayo, sambil nyanyi! Sausnya dulu!", { anim: 'cheer' });
  D.tl.pop(bp.sauce, D.t, 0.4, true); D.say(pete, "Oles saus, sampai rata!");
  D.say(max, "Warnanya merah, enak rasanya!");
  D.tl.pop(bp.cheese, D.t, 0.4, true); D.say(olive, "Tabur keju, kanan dan kiri!");
  D.say(pete, "Banyak-banyak, tabur lagi!");
  peps.forEach((p, i) => D.tl.pop(p, D.t + i * 0.22, 0.3, i % 2 === 0));
  D.say(max, "Taruh sosis, satu, dua, tiga!", { anim: 'dance' });
  D.say(olive, "Bulat-bulat, lucu bentuknya!", { anim: 'dance' });
  D.actAll([pete, max, olive], 'dance', 2.4, { speed: 9 });
  leaves.forEach((p, i) => D.tl.pop(p, D.t + i * 0.2, 0.3, i % 2 === 0));
  D.say(pete, "Daun kemangi, taruh di atasnya!");
  D.say(max, "Terus, terus! Tambah lagi, tambah lagi!", { anim: 'dance' });
  D.say(olive, "Sedikit lagi, sudah mau jadi!");
  D.say(pete, "Pizza, pizza, enak sekali!", { anim: 'cheer' });
  const conf2 = conf(2, 7, -8, 52); D.fn(5, (u, lt) => conf2.userData.update(lt)); D.sfx('tada'); D.sfx('cheer');
  D.say(max, "Ayo, makan sama-sama nanti!", { anim: 'cheer' });
  D.say(olive, "Wah... pizzanya cantik banget!", { face: 'laugh' });
  D.say(pete, "Sekarang tinggal dipanggang. Ayo, buka ovennya!");

  // =====================================================  CH 6 — INTO THE OVEN
  D.chapter("Bab 5", "Pizza Masuk Oven", 2.8);
  D.music('sneaky'); oven.userData.fire.visible = true; D.show(oven.userData.fire);
  D.cut([-4, 9, 22], [-8, 5, -6], 34); D.cam([-8, 8, 18], [-9, 5, -6], 6, 'inOut');
  D.go(pete, -5.5, -1, 1.6); D.go(max, -2.5, -2, 1.6); D.go(olive, -9, -1.5, 1.6); D.wait(1.8);
  D.say(olive, "Aduh, panas banget! Ovennya bunyi, tuh!");
  D.say(pete, "Tenang, itu tandanya ovennya sudah siap.");
  D.say(max, "Pete... pizzanya lebih gede dari pintu ovennya.", { anim: 'wow' });
  D.say(pete, "Masa, sih? Muat, kok! Eh... nggak muat, ya?", { anim: 'talk', face: 'wow' });
  D.say(olive, "Terus gimana? Didorong saja?");
  D.say(pete, "Iya, kita dorong! Satu, dua, tiga... DORONG!", { anim: 'cheer' });
  D.actAll([pete, max, olive], 'scared', 2.0); D.sfx('rumble', 0, { dur: 2 }); D.shake(1.8, 0.35);
  D.say(max, "Uuuh! Nyangkut!", { anim: null }); D.sfx('boing');
  D.say(olive, "Sedikit lagi! Ayo, dorong yang kuat!", { anim: null });
  D.sfx('pop'); D.tl.hide(board, D.t); D.say(pete, "Masuk! Cepat, tutup pintunya!", { anim: 'cheer' });
  D.say(max, "Matangnya masih lama, nggak?");
  D.say(pete, "Sepuluh menit. Kita pasang alarm, ya.");
  D.shout("10... 9... 8...", 2.2); D.sfx('beep');
  D.mood({ sunInt: 1.2, hemi: 0.7 });
  D.say(olive, "Aku belum pernah lihat orang bikin pizza segede ini.", { face: 'wink' });
  D.say(max, "Aku lapar banget. Perutku sudah bunyi!");
  D.say(pete, "Sambil nunggu, main tebak-tebakan, yuk! Coba cari yang warnanya merah!");
  D.say(max, "Aku tahu! Aku tahu!");
  D.say(olive, "Tomat, ya?");
  D.say(max, "Bukan! Mukanya Pete! Dia kepanasan!", { face: 'laugh' });
  D.say(pete, "Hahaha, bisa saja kamu! Eh, kok wangi, ya?", { anim: 'wow' });
  D.say(olive, "Wangi keju! Wangi roti! Hmm, enaknya!", { face: 'laugh' });
  D.sfx('sparkle'); D.say(max, "Tuh, kan, perutku bunyi lagi!", { anim: 'laugh' });
  D.shout("TING! TING! TING!", 2.4); D.sfx('ding'); D.sfx('ding', 0.6);
  D.say(pete, "Alarmnya bunyi! Pizzanya matang!", { anim: 'cheer' });
  D.say(pete, "Minggir dulu, ya. Panas, nih! Aku keluarkan!");
  D.sfx('rumble', 0, { dur: 2 }); D.shake(1.6, 0.4);
  D.say(olive, "Wah, GEDE banget! Kejunya meleleh!", { anim: 'wow' });
  D.say(max, "Hmm, wanginya! Boleh makan sekarang, nggak?", { anim: 'cheer' });
  D.say(pete, "Nanti, di festival. Buka pintunya, ya, biar dingin.", { anim: 'point' });
  D.say(olive, "Biar semua orang bisa lihat juga!");

  SP.lesson({ word: 'OVEN', syl: ['O', 'VEN'], icon: 'oven', say: 'oven', fact: "Oven itu alat buat memanggang. Awas, panas! Jangan dipegang, ya." });

  // =====================================================  CH 7 — THE GREAT CHASE
  D.chapter("Bab 6", "Pizzanya Kabur!", 2.8);
  D.music('chase'); mood({ ...DAY, dur: 0 }); D.place(street);
  const ch0 = D.t;
  D.enter(pete, -24, -4.2, 0, 0.45); D.enter(olive, -26.5, -3.5, 0.2, 0.45); D.enter(max, -21.5, -3.3, -0.1, 0.45);
  pz.userData.x0 = -15; D.enter(pz, -15, R + 0.3, 2.6); D.hide(biscuit); D.hide(wheelCheese);
  D.cut([-22, 9, 28], [-19, 4, 1], 34); D.cam([-20, 7.5, 25], [-17, 4, 2.5], 5, 'inOut');
  D.go(pete, -19, 3, 2.0); D.go(olive, -22.5, 4.6, 2.0); D.go(max, -17.5, 5.0, 2.0);
  D.sfx('tada'); D.say(pete, "Lihat, semuanya! Ini pizza PALING BESAR di Kota Brick!", { anim: 'cheer', gap: 0.2 });
  D.say(olive, "Keren banget! Awas, jangan sampai jatuh.");
  D.say(max, "Tenang saja. Pizza kan nggak bisa jalan sendiri.");
  D.say(pete, "Aku geser sedikit, ya...", { gap: 0.2 }); D.go(pete, -16.8, 3.4, 1.2); D.wait(1.0);
  D.tl.lookAt(pete, -15, 2.6, D.t, 0.2);
  const w0 = D.t; D.tl.turn(pz, { z: 0 }, w0, 0.01).turn(pz, { z: 0.05 }, w0 + 0.1, 0.25).turn(pz, { z: -0.05 }, w0 + 0.35, 0.3).turn(pz, { z: 0.05 }, w0 + 0.65, 0.3).turn(pz, { z: 0 }, w0 + 0.95, 0.3);
  D.act(pete, 'wow', 2.6); D.sfx('boing', 0.1); D.say(pete, "Eh... eh... waduh!", { anim: null, gap: 0.2 });
  D.say(max, "Pete, kok pizzanya goyang?", { anim: 'wow' });
  D.say(olive, "Pizzanya mau jatuh!", { anim: 'scared' });
  // ----- the roll: captions run in sequence (~19 s); motion and camera are keyed to the same clock -----
  const R0 = D.t; const at = (o) => R0 + o;
  tl.move(pz, { x: -3 }, at(0), 3.0, 'in').move(pz, { x: 24.5 }, at(3.0), 9.0, 'linear');
  tl.move(pz, { y: R + 0.3 + 2.75 }, at(11.6), 1.4, 'linear');
  tl.move(pz, { x: 38, y: R + 0.3 + 8.5 }, at(13.0), 1.6, 'out').move(pz, { x: 50, y: R + 0.3 }, at(14.6), 2.0, 'in').move(pz, { x: 60 }, at(16.6), 2.4, 'out');
  tl.sfx('rumble', R0, { dur: 12 }); tl.sfx('boing', R0 + 13.0).sfx('whoosh', R0 + 13.0, { dur: 1.6 });
  tl.walk(pete, 22.5, 3.0, at(1.0), 10.6, { run: true }); tl.walk(pete, 46.5, 3.2, at(13.0), 5.5, { run: true });
  tl.walk(max, 53.5, 3.8, at(3.0), 14.5, { run: true }); tl.walk(olive, 49.5, 7, at(2.0), 15.5, { run: true });
  D.cam([-8, 8, 26], [-6, 4, 2.5], 3.0, 'inOut');
  D.say(pete, "HEI, PIZZA! Mau ke mana?!", { anim: 'scared', gap: 0.2 });
  D.say(max, "Pizzanya kabur!", { anim: null, gap: 0.1 });
  D.say(olive, "Ayo, kejar!", { anim: null });
  tl.cam([2, 9, 28], [10, 4, 2.5], at(7.0), 4.0, 'linear');
  D.say(olive, "Lho, itu PIZZA?!", { anim: 'scared' });
  D.say(max, "Wah, keren! Pizza jalan-jalan!", { anim: 'cheer' });
  tl.cam([16, 7, 30], [24, 5, 2.5], at(11.6), 1.4, 'inOut');
  D.say(pete, "Aduh, jangan ke tanjakan itu!", { anim: 'scared' });
  tl.cam([36, 6, 28], [38, 8, 2], at(13.4), 2.6, 'inOut');
  D.say(max, "Pizzanya terbang!", { anim: 'cheer' }); D.say(olive, "Sejak kapan pizza bisa terbang?!", { anim: 'wow' });
  D.t = Math.max(D.t, at(17.0)); D.sfx('crash'); D.shake(0.5, 0.5);
  tl.turn(pz, { x: -Math.PI / 2 }, D.t, 0.9, 'bounce').move(pz, { y: 0.9 }, D.t, 0.9, 'bounce');
  D.cut([56, 10, 28], [54, 3, -1], 36); D.cam([50, 8, 22], [53, 3, 0], 4, 'out');
  D.enter(gigi, 51, -2.5, -0.4, 0.3); D.act(gigi, 'sit', 40); D.act(gigi, 'wow', 2.0);
  D.enter(biscuit, 45, 6, -1.6, 0.45); D.tl.walk(biscuit, 59.5, 1.5, D.t, 2.4, { run: true });
  D.say(gigi, "Ya ampun! Ada pizza jatuh dari langit!", { anim: 'talk' });
  D.say(pete, "Haaah... akhirnya... ketemu juga...", { anim: null, gap: 0.2 }); D.say(max, "Aduh... aku... capek banget...", { anim: 'laugh' });
  D.say(olive, "Pizzanya... masih utuh, nggak?", { anim: null });
  D.tl.walk(pete, 50, 4.6, D.t - 1, 1.0);

  SP.lesson({ word: 'PIZZA', syl: ['PIZ', 'ZA'], icon: 'pizza', say: 'pizza', fact: "Coba lihat! Di kata pizza, huruf zet-nya ada dua!" });

  // =====================================================  CH 8 — OH NO
  D.chapter("Bab 7", "Yah, Pizzanya Kotor", 2.6);
  D.music('sad');
  D.frame([pete, gigi, max, olive], { dist: 26, lookH: 3.4 }); D.hide(biscuit);
  D.say(pete, "Yah... pizzanya penuh rumput.", { anim: 'sad', face: 'sad' });
  D.say(olive, "Pinggirnya juga penyok kena pohon.");
  D.say(max, "Ini ada keranjang Nenek yang nyangkut juga.", { anim: 'sad' });
  D.say(pete, "Padahal sudah capek-capek bikin. Sekarang malah rusak.", { anim: 'sad', face: 'sad' });
  D.say(gigi, "Jangan sedih, Pete. Ini masih bisa dibetulkan, kok.");
  D.say(pete, "Tapi festivalnya sebentar lagi. Nggak sempat bikin baru!");
  D.say(olive, "Nggak usah bikin baru. Kita betulkan saja yang ini!");
  D.say(max, "Iya! Kita jadi dokter pizza!", { anim: 'cheer' });
  D.say(gigi, "Nenek bawa sayuran segar, nih. Coba lihat.");
  D.music('playful');
  D.sfx('pop'); D.say(gigi, "Ada tomat, ada paprika, ada daun seledri!");
  D.say(pete, "Wah, Nenek memang paling hebat!", { anim: 'cheer', face: 'laugh' });
  D.say(olive, "Aku yang ambil rumputnya, ya. Pelan-pelan...");
  D.say(max, "Kalau aku... bagian makan!", { anim: 'point' });
  D.say(olive, "Max...", { face: 'wink' }); D.say(max, "Hehe, bercanda! Aku bantu taruh tomatnya, deh.", { face: 'laugh' });
  D.narrate("Mereka pun bekerja sama-sama. Rumputnya diambil, tomatnya ditata lagi.");
  D.actAll([pete, olive, max, gigi], 'laugh', 3.0); D.sfx('sparkle');
  D.say(pete, "Wah, malah lebih cantik dari yang tadi!", { anim: 'cheer' });
  D.say(gigi, "Iya, dong! Kan dikerjakan sama-sama.", { face: 'wink' });
  D.say(olive, "Sekarang, bawanya ke festival gimana?", { anim: 'point' });
  D.say(max, "Digelindingkan saja!", { anim: 'cheer' });
  D.say(pete, "JANGAN!", { anim: 'scared' });
  D.say(olive, "Kita angkat berempat. Pelan-pelan, ya.");
  D.say(max, "Aku hitung, ya! Satu... dua... tiga!", { anim: 'cheer' });
  D.say(gigi, "Hati-hati, jangan sampai jatuh lagi!");

  // =====================================================  CH 9 — FESTIVAL NIGHT
  D.chapter("Bab 8", "Malam Festival", 3.0);
  D.music('party'); D.show(fest); fest.visible = false; D.place(street); D.hide(gigi);
  D.mood({ sky: 0x151a3d, sun: 0x8fa8ff, sunInt: 0.9, sunPos: [20, 40, 30], hemi: 0.35, env: 0.3, exposure: 1.2 });
  tl.show(fest, D.t);
  D.enter(pete, 9.5, 4, 0, 0.3); D.enter(olive, 5, 5.2, 0.3, 0.3); D.enter(max, 14, 6, -0.3, 0.3); D.enter(gigi, 18.2, 4.4, -0.5, 0.3);
  D.enter(carl, 22.4, 6, -0.6, 0.3); D.enter(biscuit, 1, 6.8, 0.5, 0.3);
  D.hide(pz); const bigPizza = new THREE.Group(); const bigDisc = B.pizza(3.2); bigDisc.userData.x0 = 0; add(bigDisc, 9, 3.2 + 0.3 + 4.6, -4.2, scene); bigDisc.rotation.x = Math.PI / 2; D.show(bigDisc); D.subject(bigDisc, 'pizza');
  tl.fn(0, 5000, () => { bigDisc.userData.spin.rotation.z = 0; });
  D.wide([-12, 14, 38], [9, 5, 0], { fov: 38, drift: 9, to: [-2, 12, 32] });
  D.narrate("Malam pun tiba. Semua orang datang ke festival.");
  D.say(carl, "Wah, baru kali ini aku lihat pizza segede ini!");
  D.say(gigi, "Ayo, ayo, ambil piringnya!");
  D.frame([pete, olive], { dist: 22 }); D.chat(pete, olive);
  D.say(pete, "Semuanya boleh makan! Pizza ini buat kita semua!");
  D.say(olive, "Antre, ya! Semuanya pasti kebagian.", { anim: 'point' });
  const sl = [0, 1, 2, 3, 4, 5].map((i) => { const s = P.slice(2.6); add(s, 6 + i * 1.5, 7.5, 2.7, scene); s.visible = false; D.seen.add(s); return s; });
  sl.forEach((s, i) => { D.tl.pop(s, D.t + i * 0.3, 0.3, true); });
  D.say(pete, "Ini buat kamu... ini buat kamu...", { anim: 'cheer' });
  D.say(max, "Aku mau yang paling gede, dong!", { anim: 'cheer' });
  D.say(pete, "Semuanya sama besar, Max.");
  D.say(max, "Kalau begitu, aku minta dua!", { face: 'laugh' });
  D.say(carl, "Hmm, enak! Kejunya siapa dulu, dong?", { anim: 'cheer', face: 'laugh' });
  D.say(gigi, "Tomatnya juga enak. Itu dari kebun Nenek!");
  D.say(olive, "Ini pizza paling enak yang pernah aku makan!", { anim: 'cheer' });
  D.say(pete, "Makasih, ya, semuanya. Untung ada kalian.", { face: 'smile' });
  D.say(max, "Eh, Pete nangis, ya?");
  D.say(pete, "Nggak, kok! Ini... kena asap pizza.", { face: 'laugh' });
  const cf = conf(9, 6, 3, 66); D.fn(5, (u, lt) => cf.userData.update(lt)); D.sfx('tada'); D.sfx('cheer');
  D.actAll([pete, olive, max, gigi, carl], 'dance', 6, { speed: 8 }); D.act(biscuit, 'excited', 6);
  D.cam([-4, 9, 30], [10, 5, 0], 6, 'inOut', 38);
  D.say(carl, "Ayo, kita nyanyi buat Pete!", { anim: 'dance' });
  D.say(max, "Pizza, pizza, enak sekali!", { anim: 'dance' });
  D.say(olive, "Ayo, makan sama-sama lagi!", { anim: 'dance' });
  D.say(gigi, "Hore, Pete!", { anim: 'dance' });
  D.say(pete, "Hore, SEMUANYA!", { anim: 'dance' });
  D.sfx('cheer'); D.shout("Hore!", 2.6);
  D.say(max, "Pete, besok mau bikin apa lagi?");
  D.say(pete, "Besok? Yang kecil saja, deh. Roti isi.", { face: 'laugh' });
  D.say(olive, "Beneran? Yang kecil?", { face: 'wink' });
  D.say(pete, "Hmm... roti isi RAKSASA, deh! Hehehe!", { face: 'laugh' });
  D.sfx('laughtrack'); D.actAll([pete, olive, max, gigi, carl], 'laugh', 3.6);
  D.cam([-18, 16, 42], [10, 6, 0], 5, 'inOut', 36);
  D.narrate("Malam itu, semuanya kenyang dan senang. Pizzanya habis, nggak ada sisa!");
  SP.lesson({ word: 'PESTA', syl: ['PES', 'TA'], icon: 'balon', say: 'pesta', fact: "Pesta paling seru kalau ramai-ramai sama teman." });
  SP.recap();
  D.chapter("Tamat", "Terima kasih sudah menonton!", 4.0);
  D.music(null);
  D.end(0.5);
  // fire / water flicker for the kitchen oven handled via fn above
}

// small helpers used above
function group3(C, kind) {
  const g = new THREE.Group();
  if (kind === 'table') {
    g.add(B.at(B.mesh(B.rbox(12, 0.6, 7, 0.1), 0xb98a4a), 0, 3.0, 0));
    for (const x of [-5.4, 5.4]) for (const z of [-3, 3]) g.add(B.at(B.mesh(B.rbox(0.8, 2.8, 0.8, 0.08), 0x6a4a2a), x, 1.4, z));
    return g;
  }
  g.add(B.at(B.mesh(B.rbox(3, 1.6, 2.2, 0.15), 0xb98a4a), 0, 0.8, 0));
  for (let i = 0; i < 8; i++) g.add(B.at(B.mesh(new THREE.SphereGeometry(0.5, 10, 8), C.red), -1 + (i % 4) * 0.7, 1.7, -0.5 + Math.floor(i / 4) * 1));
  return g;
}
