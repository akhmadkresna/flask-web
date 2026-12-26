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
  D.narrate("Hari itu hari pesta terbesar di seluruh padang rumput.", { gap: 0.2 });
  sc([mia, "Ini bakal jadi pesta TERSERU sepanjang masa!", { anim: 'cheer' }], [leo, "Kuenya sudah siap belum? Aku mikirin kuenya seminggu penuh."], [dee, "Tenang, Leo. Kuenya nggak akan kabur kok."]);
  D.frame([mia, leo], { dist: 22, lookH: 5 }); D.chat(mia, leo);
  sc([mia, "Kita punya balon. Kita punya bendera hias. Kita punya musik."], [leo, "Kita punya camilan. Banyak, banyak sekali."], [dee, "Dan kita punya DJ terbaik di kota.", { face: 'wink' }]);
  sc([mia, "Dee, kamu kan satu-satunya DJ di kota."], [dee, "Berarti aku juga yang terburuk. Hore!", { face: 'laugh' }]);
  D.sfx('laughtrack'); D.cut([-4, 8, 30], [-8, 5, 1], 34);
  sc([leo, "Sudah boleh makan belum? Aku cuma mau mencicipi krimnya."], [mia, "Belum, Leo. Tamu dulu."], [leo, "Tapi aku kan TAMU."]);
  sc([mia, "Kamu tuan rumah. Tuan rumah harus sabar."], [leo, "Itu aturan paling jelek sedunia."], [dee, "Oke, oke. Biar kuputar lagu pertama!"]);
  D.sfx('whoosh'); D.act(dee, 'cheer', 1.4); D.shout("Dum... ces... dum... ces...", 2.4, 'Dee');
  D.actAll([mia, leo], 'dance', 5, { speed: 9 });
  sc([mia, "Ini lagu favoritku!", { anim: 'dance' }], [leo, "Lagu yang tadi juga kamu bilang begitu."], [mia, "Semuanya favoritku!", { anim: 'dance' }]);
  D.cam([4, 8, 34], [0, 6, 0], 5, 'inOut');
  sc([dee, "Permainan pertama kita apa, ya?"], [mia, "Patung-patungan!"], [leo, "Pasang ekor di... hewan apa ya itu?"], [mia, "Keledai. Kayaknya. Atau mungkin dinosaurus."]);
  D.sfx('tada'); sc([leo, "Dinosaurus! Dinosaurus itu keren banget!", { anim: 'cheer' }]);
  sc([dee, "Bayangkan kalau ada dinosaurus sungguhan di pesta kita?"], [mia, "Pasti besar sekali. Dia akan menghabiskan semua kue."], [leo, "Ya sudah kita bagi. Mungkin aku suka juga."]);
  sc([mia, "Semua orang boleh datang ke pesta kita. Yang pemalu juga.", { face: 'smile' }]);
  D.narrate("Tapi mereka nggak tahu, ada yang jauh, jauh di sana, bisa mendengar musik mereka.");
  D.sfx('sparkle');

  // =====================================================  CH 2 — REX AT HOME
  D.chapter("Bab 1", "Dinosaurus yang Kesepian", 3.0);
  D.music('lullaby'); D.place(valley); D.mood(GOLD); D.hide(dee); D.hide(mia); D.hide(leo);
  D.enter(rex, -4, 4, 0.5, 0.2); const wSad1 = D.open(rex, 'sad');
  D.wide([-4, 14, 64], [-8, 7, 0], { fov: 36, drift: 8, to: [-2, 12, 54] });
  D.narrate("Di sebuah lembah yang sepi, di seberang sungai dan di balik pepohonan, tinggallah seekor dinosaurus bernama Rex.", { gap: 0.2 });
  D.frame([rex], { dist: 40, lookH: 8, h: 8, side: 0.2 });
  sc([rex, "Graaar...", { anim: null }]);
  D.shout("(Rex tinggal sendirian. Dia suka. Kebanyakan.)", 3.2); D.sfx('sparkle');
  sc([rex, "Pagi yang sepi lagi. Siang yang sepi lagi.", { anim: null }], [rex, "Semuanya... sepi lagi.", { anim: null }]);
  D.sfx('sparkle'); D.cut([14, 9, 42], [-4, 8, 0], 36);
  sc([rex, "Hmm. Suara apa itu?", { anim: null }]);
  D.sfx('sparkle'); D.shout("...dum... ces... dum... ces...", 3.0, 'Jauh');
  D.act(rex, 'wow', 2.0); sc([rex, "Itu... MUSIK?", { anim: 'roar', face: 'wow' }]);
  D.sfx('roar'); D.shake(1.0, 0.3);
  sc([rex, "Datangnya dari balik bukit. Ada yang lagi PESTA!"], [rex, "Wah, aku pengin sekali ikut pesta. Tapi nggak ada yang mengundangku."]);
  D.narrate("Lalu ada sesuatu yang melayang tertiup angin.");
  D.put(note, -8, 2, 0, 16); D.show(note); D.tl.move(note, { x: 0, y: 8, z: 4 }, D.t, 4.2, 'inOut'); D.tl.turn(note, { y: 6 }, D.t, 4.2, 'linear');
  D.cut([-14, 10, 38], [-4, 10, 2], 34); D.sfx('whoosh', 0, { dur: 1.2 });
  sc([rex, "Balon? Balon merah!", { anim: 'wow' }]);
  D.tl.move(note, { x: -1, y: 6, z: 7 }, D.t - 0.4, 1.0, 'inOut');
  sc([rex, "Ada surat kecil terikat di situ. Bunyinya..."]);
  D.shout("SEMUA ORANG BOLEH DATANG!  Ada pesta di padang rumput hari ini.", 3.4, 'Surat'); D.sfx('ding');
  sc([rex, "SEMUA ORANG?! Berarti termasuk aku!", { anim: 'cheer', face: 'wow' }]);
  D.act(rex, 'dance', 3.0, { speed: 8 }); sc([rex, "Sempat nggak ya aku bersiap? Aku nggak tahu cara bersiap!", { anim: 'dance' }]);
  D.hide(note); D.sfx('pop'); D.act(rex, 'wow', 1.8);
  sc([rex, "Aku butuh topi. Di pesta, semua orang pakai topi."]);
  D.show(hat); D.tl.pop(hat, D.t, 0.5, false); D.sfx('ding'); D.sfx('sparkle');
  sc([rex, "Lihat ini! Aku kelihatan keren banget!", { anim: 'cheer' }], [rex, "Sekarang aku butuh hadiah. Dinosaurus nggak datang dengan cakar kosong."]);
  D.act(rex, 'wow', 1.6);
  sc([rex, "Bunga! Yang paling cantik di lembah."], [rex, "Dan... dua bunga. Tiga! Satu buket."], [rex, "Aduh. Bunganya gepeng kena cakarku."], [rex, "Ya sudahlah. Yang penting niatnya."]);
  D.close(wSad1); D.narrate("Maka berangkatlah dia, dengan topi cerah, bunga gepeng, dan semuanya.");
  D.sfx('stomp'); D.sfx('stomp', 0.75);

  SP.lesson({ word: 'BALON', syl: ['BA', 'LON'], icon: 'balon', say: 'balon', fact: 'Balon bisa melayang kalau diisi gas yang lebih ringan dari udara.' });

  // =====================================================  CH 3 — PIP THE BIRD
  D.chapter("Bab 2", "Teman Bernama Pip", 2.8);
  D.music('playful'); D.place(jungle); D.mood(DAY); D.hide(note);
  D.enter(rex, -34, 8, Math.PI / 2, 0.2); D.act(rex, 'sad', 0.01);
  D.enter(pip, 8, 9, -0.6, 0); D.show(pip);
  D.wide([-16, 14, 58], [-6, 6, 4], { fov: 36, drift: 6, to: [-10, 11, 52] });
  D.go(rex, -8, 7.5, 7.0); D.act(rex, 'walk', 7.0); stomp(8, 0.5);
  D.narrate("Jalan setapak di hutan itu lebar, tapi Rex lebih lebar.", { gap: 0.2 });
  D.shout("Gedebuk. Gedebuk. Gedebuk.", 2.2, 'Rex');
  D.cut([2, 8, 36], [6, 6, 8], 36);
  D.act(pip, 'hop', 2.4); D.sfx('squeak'); D.shout("Cuit! Cuit cuit!", 2.0, 'Pip');
  sc([pip, "Hei! Kamu! Kamu menginjak cacingku!", { anim: null }]);
  D.act(rex, 'scared', 1.8); sc([rex, "Oh! Maaf! Aku nggak melihatmu di bawah sana.", { anim: 'scared' }]);
  D.frame([rex, pip], { dist: 36, lookH: 6, h: 7, side: 0.1 });
  sc([pip, "Aku Pip. Aku kecil, tapi galak."], [rex, "Aku Rex. Aku besar, tapi... nggak terlalu galak."], [pip, "Menurutku kamu galak banget kok. Lihat gigi-gigimu!"]);
  D.sfx('sparkle'); sc([rex, "Ini untuk mengunyah daun. Dan sesekali kue mangkuk."], [pip, "Kue mangkuk! Itu alasan terbaik untuk punya gigi."]);
  D.act(pip, 'hop', 1.6); sc([pip, "Mau ke mana pakai topi sebagus itu?"], [rex, "Ke pesta! Di padang rumput! Kata balonnya, semua orang boleh datang."], [pip, "Oh, aku tahu itu. Itu pestanya Mia! Aku tinggal tepat di sebelahnya."]);
  sc([rex, "Menurutmu mereka akan suka padaku? Aku kan... lumayan besar."], [pip, "Besar itu cuma cara untuk jadi ekstra ramah. Ayo, kutunjukkan jalannya."]);
  D.tl.walk(pip, 26, 10, D.t, 2.0, { kind: 'hop' }); D.act(pip, 'fly', 2.0);
  D.go(rex, 18, 8, 5.0); D.act(rex, 'walk', 5.0);
  sc([rex, "Tunggu aku, Pip!"], [pip, "Cuit! Kejar aku kalau bisa!"]);

  // =====================================================  CH 4 — THE BOUNCY MUSHROOMS
  D.chapter("Bab 3", "Jamur-jamur Pegas", 2.8);
  D.music('sneaky');
  D.put(rex, -26, 8, Math.PI / 2); D.put(pip, -20, 9, 1.2, 0); D.cut([-8, 12, 50], [-8, 6, 8], 36);
  D.go(rex, 4, 8, 7.0); D.act(rex, 'walk', 7.0); stomp(8, 0.5);
  D.tl.walk(pip, 6, 9, D.t, 2.5, { kind: 'hop' }); D.act(pip, 'fly', 2.5);
  D.narrate("Agak jauh di jalan setapak, Pip menunjuk tiga jamur besar yang kenyal.", { gap: 0.2 });
  sc([pip, "Jangan diinjak yang itu! Mereka kenyal sekali.", { anim: null }]);
  D.act(rex, 'wow', 1.6); sc([rex, "Kenyal? Seberapa kenyal?"]);
  sc([pip, "Sekali. Minggu lalu, seekor tupai terpental sampai ke bulan."], [rex, "Ke bulan?! Terus dia balik lagi?"], [pip, "...Akhirnya. Dia punya cerita yang seru banget."]);
  D.tl.walk(rex, 12, 8, D.t, 1.4); D.act(rex, 'walk', 1.4);
  sc([rex, "Aku jalan memutar saja. Hati-hati sekali. Kaki kiri... kaki kanan..."]);
  D.sfx('boing'); D.shake(0.8, 0.45); D.tl.move(rex, { y: 14 }, D.t, 1.0, 'out'); D.tl.move(rex, { y: 0.2 }, D.t + 1.0, 1.0, 'in'); D.act(rex, 'scared', 2.0);
  D.shout("BOING!", 1.6, 'Jamur'); D.sfx('boing', 0.8);
  sc([rex, "WAAAAAAH!", { anim: null }]);
  D.sfx('boing'); D.tl.move(rex, { y: 18, x: 22 }, D.t, 1.2, 'out'); D.tl.move(rex, { y: 0.2, x: 26 }, D.t + 1.2, 1.2, 'in'); D.act(rex, 'scared', 2.4);
  sc([rex, "Berhenti... memantul... akuuu!", { anim: null }], [pip, "Mendarat di yang empuk!", { anim: null }]);
  D.sfx('thud'); D.shake(0.7, 0.5); D.sfx('boing', 0.6);
  sc([rex, "Aduh. Uuh. Aku pusing. Kayaknya aku bisa melihat rumahku dari sini."], [pip, "Itu keren banget! Ulangi lagi!"]);
  sc([rex, "Nggak mau!", { face: 'laugh' }], [pip, "Oke, oke. Tapi akui saja. Itu seru, kan?"], [rex, "...Lumayan seru.", { face: 'wink' }]);
  D.sfx('laughtrack'); sc([rex, "Sungainya masih jauh?"], [pip, "Tinggal lewat bukit ini. Ayo!"]);

  SP.lesson({ word: 'JAMUR', syl: ['JA', 'MUR'], icon: 'jamur', say: 'jamur', fact: 'Jamur suka tumbuh di tempat yang lembap dan teduh.' });

  // =====================================================  CH 5 — THE RIVER
  D.chapter("Bab 4", "Jembatan yang Goyang", 2.8);
  D.music('sneaky'); D.place(riverSet);
  D.enter(rex, -52, 12, Math.PI / 2, 0.2); D.enter(pip, -44, 12, 1.4, 0); D.show(pip);
  D.wide([-24, 16, 62], [-4, 5, 0], { fov: 36, drift: 6, to: [-14, 12, 54] });
  D.go(rex, -26, 10, 6.0); D.act(rex, 'walk', 6.0); stomp(7, 0.5); D.tl.walk(pip, -20, 10, D.t, 4.5, { kind: 'hop' }); D.act(pip, 'fly', 4.5);
  D.narrate("Rintangan berikutnya adalah sungai yang sangat lebar. Dan jembatan yang sangat kecil.", { gap: 0.2 });
  D.frame([rex, pip], { dist: 38, lookH: 6, h: 7 });
  sc([rex, "Aduh. Jembatan itu sempit sekali."], [pip, "Aman kok. Kuat. Kokoh. Em... ya, memang agak tua."]);
  sc([rex, "Setua apa?"], [pip, "Lebih tua dariku. Dan aku sudah cukup tua. Untuk ukuran burung."], [rex, "Aku ragu, Pip."], [pip, "Percaya padaku. Itu cuma jembatan kecil."]);
  D.go(rex, -14, 10, 2.6); D.act(rex, 'walk', 2.6); D.tl.walk(pip, -11, 19, D.t, 2.6, { kind: 'hop' }); D.wait(2.6);
  sc([rex, "Kaki kanan... kaki kiri... tolong kuat..."]);
  D.cut([-6, 14, 34], [-4, 5, -2], 36);
  D.go(rex, -4, -2, 4.0); D.act(rex, 'walk', 4.0); D.tl.walk(pip, -3, 10.5, D.t, 4.0, { kind: 'hop' }); stomp(5, 0.6);
  sc([pip, "Tuh, kan! Aman! Terus jalan!"], [rex, "Aku bisa! Aku benar-benar bisa!"]);
  D.sfx('creak'); D.shake(1.0, 0.25); D.shout("Kreeeek...", 2.0, 'Jembatan');
  sc([rex, "Kamu dengar itu?", { anim: 'scared' }], [pip, "Dengar apa? Jalan terus!"]);
  D.sfx('crash'); D.shake(0.8, 0.7);
  const planks = brg.userData.planks; planks.forEach((p, i) => { if (Math.abs(p.position.x) < 8) { D.tl.move(p, { y: -3 }, D.t + i * 0.05, 1.2, 'in'); D.tl.turn(p, { z: 1.2 }, D.t + i * 0.05, 1.2, 'in'); } });
  D.shout("KRAK! PATAH! BYUUR!", 2.2, 'Jembatan');
  D.act(rex, 'scared', 3.0); sc([rex, "Jembatannya patah!", { anim: 'scared' }], [pip, "Jangan panik! Aku pikirkan sesuatu!", { anim: null }]);
  D.act(pip, 'fly', 2.6); D.sfx('squeak');
  sc([pip, "Pegangan! Jangan lihat ke bawah!"], [rex, "Semuanya di bawah! Di sini nggak ada atas!"], [pip, "Lihat ekormu!"]);
  D.cut([-6, 10, 28], [-4, 4, -2], 34); D.sfx('whoosh');
  sc([rex, "Ekorku?"], [pip, "Ayunkan ke seberang! Pakai seperti papan!"], [rex, "Oh! Jembatan ekor! Ide yang bagus sekali!"]);
  D.tl.turn(rex, { y: Math.PI / 2 }, D.t, 0.5, 'out'); D.tl.move(rex, { x: 14, z: -2 }, D.t, 3.0, 'inOut'); D.act(rex, 'walk', 3.0); D.tl.walk(pip, 14, 10.5, D.t, 3.0, { kind: 'hop' }); stomp(4, 0.7);
  D.shout("Wiiii! Goyang! Goyang!", 2.2, 'Rex'); D.sfx('boing');
  D.act(rex, 'roar', 1.2); D.sfx('roar'); D.shake(1.0, 0.3);
  sc([rex, "Aku berhasil! Aku menyeberangi sungai!", { anim: 'cheer' }]);
  D.cut([22, 8, 28], [14, 6, 0], 34);
  sc([pip, "Kamu hebat sekali, Rex. Aku serius."], [rex, "Terima kasih, Pip. Aku nggak akan bisa tanpamu."], [pip, "Tentu bisa. Kamu cuma butuh dorongan kecil."]);
  sc([rex, "Kamu yang menolongku. Kamu benar-benar teman yang baik, tahu."], [pip, "Aduh. Jangan bikin aku menangis. Burung nggak bisa menangis. Kami cuma berkicau."], [rex, "Kalau begitu berkicaulah, temanku. Kita hampir sampai!"]);

  SP.lesson({ word: 'JEMBATAN', syl: ['JEM', 'BA', 'TAN'], icon: 'jembatan', say: 'jembatan', fact: 'Jembatan membantu kita menyeberangi sungai tanpa basah.' });

  // =====================================================  CH 6 — ARRIVAL
  D.chapter("Bab 5", "Rex yang Datang ke Pesta", 3.0);
  D.music('party'); D.place(meadow); D.mood(DAY);
  D.enter(dee, 0, -6.6, 0, 0.3); D.enter(mia, -7, 8, 0.2, 0.3); D.enter(leo, 7, 7, -0.2, 0.3);
  D.enter(rex, -56, -1, Math.PI / 2, 0.2); D.enter(pip, -52, -3, 1.4, 4); D.hide(pip);
  D.wide([0, 12, 46], [0, 6, 0], { fov: 36 });
  D.actAll([mia, leo, dee], 'dance', 8, { speed: 8 });
  sc([mia, "Semua orang senang sekali!", { anim: 'dance' }], [leo, "Dan kuenya masih aman!", { anim: 'dance' }], [dee, "Oke, lagu berikutnya ini keren banget.", { anim: 'dance' }]);
  stomp(3, 0.4); D.sfx('stomp');
  D.act(mia, 'wow', 2.0); D.act(leo, 'wow', 2.0); D.act(dee, 'wow', 2.0); D.tl.lookAt(mia, -30, 0, D.t, 0.3); D.tl.lookAt(leo, -30, 0, D.t, 0.3);
  D.shake(0.5, 0.25); D.sfx('stomp'); sc([leo, "Kamu merasakan itu nggak?"], [mia, "Mungkin speakernya."], [dee, "Speakerku nggak sebagus itu."]);
  D.sfx('stomp'); D.shake(0.5, 0.35);
  D.tl.move(rex, { x: -22 }, D.t, 5.0, 'linear'); D.act(rex, 'walk', 5.0);
  D.cam([-6, 9, 36], [-14, 8, 0], 4.0, 'inOut'); stomp(5, 0.7);
  D.sfx('stomp'); sc([leo, "Tanahnya bergetar!", { anim: 'scared' }], [mia, "Ada yang datang! Sesuatu yang BESAR!", { anim: 'scared' }]);
  D.shout("GEDEBUK... GEDEBUK... GEDEBUK...", 2.4, 'Tanah'); D.shake(2.0, 0.4);
  D.act(rex, 'roar', 1.4); D.sfx('roar'); D.shake(1.4, 0.5);
  D.cut([-4, 9, 34], [-14, 8, 0], 36);
  sc([rex, "Graaar! Halo! Aku datang untuk pesta!", { anim: 'roar' }]);
  D.actAll([mia, leo, dee], 'scared', 3.6); D.sfx('gasp');
  D.shout("AAAH!! DINOSAURUS!!", 2.2, 'Semua');
  D.tl.walk(mia, 24, -14, D.t, 3.6, { run: true }); D.tl.walk(leo, 30, -10, D.t - 0.2, 4.2, { run: true }); D.tl.walk(dee, 6, -13, D.t + 0.1, 1.2, { run: true });
  D.shout("Lari! Sembunyi! Di balik pohon!", 2.4, 'Leo');
  D.tl.move(rex, { x: -6 }, D.t - 3, 5.0, 'linear'); stomp(5, 0.6);
  D.cam([-2, 10, 36], [-6, 7, -1], 5.4, 'inOut');
  sc([rex, "Tunggu! Kembali! Aku cuma mau menyapa!", { anim: 'sad' }], [rex, "Ini aku. Aku teman!"]);
  const wSad2 = D.open(rex, 'sad');
  D.shout("...sunyi...", 2.2);
  sc([rex, "Mereka kabur. Semua orang selalu kabur.", { anim: 'sad', face: 'sad' }]);

  // =====================================================  CH 7 — SAD REX
  D.chapter("Bab 6", "Nggak Seseram Itu", 2.8);
  D.music('sad'); D.mood({ sunInt: 1.8, hemi: 0.5 });
  D.tl.face(rex, 0.5, D.t, 0.6); D.show(tear); D.tl.move(tear, { y: -1.8 }, D.t, 1.6, 'in');
  D.frame([rex], { dist: 40, lookH: 8, h: 8, side: 0.2 });
  sc([rex, "Sudah kuduga. Aku terlalu besar. Terlalu berisik. Terlalu... semuanya.", { anim: null }]);
  sc([rex, "Sebaiknya aku pulang saja.", { anim: null }], [rex, "Setidaknya di sana sepi."]);
  D.hide(pip); D.enter(pip, -3, 9, 0.6, 0); D.act(pip, 'hop', 2);
  sc([pip, "Rex? Rex, kamu menangis?"], [rex, "Nggak. Aku cuma... berkeringat. Habis jalan jauh."]);
  sc([pip, "Mereka nggak bermaksud begitu. Mereka cuma kaget."], [rex, "Sama saja."], [pip, "Beda sekali. Orang yang kaget itu akan kembali."]);
  D.tl.walk(mia, 4, 9, D.t + 1.0, 3.2); D.tl.lookAt(mia, -6, 0, D.t + 4.2, 0.3);
  D.cam([12, 6, 24], [0, 7, 0], 3.0, 'inOut');
  D.shout("(ada langkah kecil sekali di balik pohon...)", 2.8);
  D.show(mia); D.put(mia, 14, 6, -2.3); D.tl.walk(mia, 7, 8, D.t, 3.0);
  D.tl.walk(leo, 12, 10, D.t + 0.4, 2.8); D.tl.walk(dee, 3, -6.6, D.t + 0.6, 3.0);
  sc([mia, "Tunggu. Dia nggak seram. Lihat wajahnya."], [leo, "Dia... menangis?"], [dee, "Dinosaurus bisa menangis?"]);
  D.cut([14, 7, 22], [-2, 7, 0], 34); D.tl.lookAt(mia, -4, 0, D.t, 0.3);
  sc([mia, "Permisi? Pak? Bapak nggak apa-apa?"], [rex, "Maaf sekali sudah menakuti kalian. Aku datang untuk pesta."], [rex, "Kata balonnya, semua orang boleh datang."]);
  sc([mia, "Itu balon kami! Tadi pagi lepas!"], [leo, "Beneran tertulis 'semua orang'? Dinosaurus juga?"], [mia, "Tentu saja. Aku sendiri yang menulisnya."]);
  sc([rex, "Jadi... boleh aku tinggal?"], [mia, "Kami senang sekali. Iya kan, Leo?"], [leo, "Iya. Pasti. Aku cuma teriak sedikit kok."]);
  D.sfx('laughtrack'); sc([dee, "Aku teriak banyak, tapi nggak apa-apa.", { face: 'laugh' }]);
  D.sfx('sparkle'); D.hide(tear);
  sc([mia, "Aku Mia. Ini Leo. Itu Dee, DJ kami."], [rex, "Aku Rex. Ini Pip, temanku."], [pip, "Cuit! Senang bertemu kalian semua!"]);
  D.sfx('ding'); sc([mia, "Rex, topimu bagus banget!"], [rex, "Terima kasih! Aku membuatnya sendiri. Agak miring sedikit."]);
  D.shout("(Mia membetulkan topinya. Sekarang sudah nggak miring.)", 2.6); D.sfx('click');

  // =====================================================  CH 8 — PARTY TIME
  D.chapter("Bab 7", "Pesta Terseru Sepanjang Masa", 2.8);
  D.close(wSad2); D.music('party'); const wDance = D.open(rex, 'dance', { speed: 8 });
  const cf = conf(-2, 8, 2, 21); D.fn(6, (u, lt) => cf.userData.update(lt)); D.sfx('tada'); D.sfx('cheer');
  balloons.forEach((b, i) => { D.tl.show(b, D.t); D.tl.move(b, { y: 56 }, D.t + 0.2 + i * 0.25, 10, 'in'); });
  D.cut([14, 10, 34], [-3, 8, 0], 36); D.cam([-16, 7, 30], [-3, 9, 0], 6, 'inOut', 40);
  D.actAll([mia, leo, dee], 'dance', 16, { speed: 9 });
  sc([dee, "Oke semuanya! Kita keraskan musiknya!", { anim: 'cheer' }], [mia, "Rex! Kamu bisa menari?"], [rex, "Aku belum pernah menari dengan siapa pun!", { anim: 'dance' }]);
  sc([leo, "Gampang. Goyang saja. Begini!", { anim: 'dance' }], [rex, "Goyang? Aku bisa goyang!", { anim: 'dance' }], [mia, "Kamu berbakat, Rex!", { anim: 'dance' }]);
  D.sfx('roar'); sc([rex, "Graaar! Ini pesta TERSERU sepanjang masa!", { anim: 'roar' }]);
  D.narrate("Maka permainan pun dimulai.");
  D.music('playful');
  sc([dee, "Oke. Permainan satu: patung musik. Begitu musik berhenti, semuanya membeku!"], [leo, "Itu keahlianku. Aku jago diam."], [mia, "Leo. Waktu antre kue pun kamu nggak bisa diam."]);
  D.shout("♪ ♪ ♪ ♪ ♪", 2.0, 'Musik'); D.sfx('beep'); D.actAll([rex, mia, leo], 'dance', 3.6, { speed: 9 });
  D.shout("Stop!", 1.8, 'Dee'); D.sfx('beep'); D.tl.act(mia, 'cheer', D.t, D.t + 3); D.tl.act(leo, 'wow', D.t, D.t + 3);
  sc([dee, "Rex. Ekormu masih bergerak."], [rex, "Aduh! Ekornya punya pikiran sendiri."], [dee, "Itu curang!", { face: 'laugh' }]);
  D.sfx('laughtrack'); sc([mia, "Dia kalah! Maaf ya, Rex."], [rex, "Nggak apa-apa. Aku jadi jurinya saja."]);
  D.act(rex, 'cheer', 2); sc([rex, "Mia menang! Eh... karena dia patung yang paling cantik."], [mia, "Terima kasih. Kuterima.", { face: 'wink' }]);
  D.go(dee, 17, 3, 2.6); D.act(dee, 'walk', 2.6);
  D.music('party'); sc([dee, "Permainan dua: lomba menari! Mia lawan Leo!"]);
  D.actAll([mia], 'dance', 6, { speed: 11 }); D.shout("♪ Mia berputar dan menari. ♪", 2.6, 'Dee'); D.sfx('sparkle'); D.sfx('cheer');
  D.actAll([leo], 'dance', 6, { speed: 12 }); D.shout("♪ Leo menari cacing. Kurang lebih. ♪", 2.8, 'Dee'); D.sfx('boing');
  D.act(rex, 'dance', 6, { speed: 14 }); D.shout("♪ Dan Rex... Rex menghentak. ♪", 2.4, 'Dee'); D.shake(1.2, 0.3); D.sfx('stomp'); D.sfx('stomp', 0.4);
  sc([dee, "Pemenangnya adalah... SEMUANYA!", { anim: 'cheer' }], [mia, "Semua dapat medali. Terbuat dari cokelat."], [leo, "Medalinya besar nggak?"], [mia, "Medalinya kecil sekali, Leo."]);
  D.sfx('laughtrack'); D.music('sneaky');
  sc([leo, "Waktunya makan kue!", { anim: 'cheer' }], [mia, "Semua ambil piring!"]);
  D.close(wDance); D.go(rex, -14, 2, 2.4); D.act(rex, 'walk', 2.4);
  D.cut([-6, 10, 30], [-14, 6, 0], 36); sc([rex, "Hati-hati dengan kuenya..."]);
  D.tl.turn(rex, { y: -1.2 }, D.t, 0.3); D.sfx('whoosh'); D.shake(0.5, 0.2);
  sc([rex, "Aku tinggal berbalik... permisi...", { anim: null }]);
  D.sfx('thud'); D.shake(0.8, 0.5); D.tl.move(cakeB, { y: 9, x: 1 }, D.t, 0.8, 'out'); D.tl.move(cakeB, { y: 3.4, x: -1, z: 6 }, D.t + 0.8, 0.8, 'in');
  D.shout("Goyang... goyang... PLAK!", 2.2, 'Kue'); D.sfx('crash');
  D.actAll([mia, leo, dee], 'wow', 2.4);
  sc([rex, "Aduh! Ekorku menyenggolnya! Kuenya!", { anim: 'scared' }], [leo, "KUENYA!"], [mia, "Nggak apa-apa. Nggak apa-apa. Jatuhnya... di Leo."]);
  D.act(leo, 'laugh', 2); sc([leo, "Aku memakai kue! Aku jadi kue! Hari terbaik sedunia!", { face: 'laugh' }]);
  D.sfx('laughtrack'); sc([dee, "Rex. Kamu harus mengganti kuenya."], [rex, "Aku akan membuatkan satu. Yang raksasa. Dengan taburan dinosaurus."], [leo, "Boleh pakai sejuta taburan?"], [rex, "Boleh dua juta."]);

  SP.lesson({ word: 'KUE', syl: ['KU', 'E'], icon: 'kue', say: 'kue', fact: 'Kue ulang tahun biasanya punya lilin. Jangan lupa buat permintaan!' });

  // =====================================================  CH 9 — SUNSET
  D.chapter("Bab 8", "Senja yang Emas", 2.8);
  D.music('lullaby'); D.mood(GOLD, 6);
  D.frame([mia, leo, dee, rex], { dist: 40, lookH: 7, h: 9 });
  D.tl.walk(mia, -4, 10, D.t, 2.0); D.tl.walk(leo, 6, 10, D.t, 2.0); D.tl.walk(dee, 12, 8, D.t, 2.0); D.tl.walk(rex, -16, 6, D.t, 2.4);
  D.narrate("Ketika matahari terbenam, para sahabat duduk bersama dan melihat warna langit berubah.", { gap: 0.2 });
  sc([mia, "Rex, terima kasih sudah datang. Kami nggak bisa minta tamu yang lebih baik."], [rex, "Terima kasih sudah mengizinkanku. Aku belum pernah ikut pesta."], [leo, "Kamu datang lagi tahun depan, kan?"]);
  sc([rex, "Mau banget. Dan kalian semua harus main ke lembahku!"], [rex, "Di sana sepi sekali. Tapi kalau ada kalian, pasti ramai."], [dee, "Bagiku, ramai itu bentuk tenang yang paling asyik."]);
  D.hide(pip); D.enter(pip, -8, 12, 0.4, 0); D.act(pip, 'hop', 2.0);
  sc([pip, "Jangan lupakan aku! Aku juga mau main!"], [rex, "Tentu, Pip. Kamu alasan aku ada di sini."], [pip, "Aduh. Sudah, ah. Nanti aku berkicau."]);
  sc([mia, "Rex, aku punya ide. Bagaimana kalau kamu tinggal di sini, di padang rumput?"], [rex, "Sungguh? Aku? Tinggal dekat kalian semua?"], [leo, "Berarti tiap hari jadi pesta!"]);
  sc([rex, "Aku mau. Aku mau sekali.", { face: 'smile' }]);
  D.sfx('sparkle'); D.act(rex, 'roar', 1.6); D.sfx('roar'); D.shake(1.0, 0.2);
  sc([mia, "Dia mengaum? Itu auman bahagia?"], [rex, "Iya! Graaar artinya... terima kasih, teman-teman!"]);
  const cf2 = conf(-2, 8, 2, 33); D.fn(6, (u, lt) => cf2.userData.update(lt)); D.sfx('tada'); D.sfx('cheer');
  D.cam([0, 14, 44], [-2, 9, 0], 6, 'inOut', 36);
  D.narrate("Sejak hari itu, padang rumput itu punya pesta terbesar, terheboh, dan terramah di dunia.");
  SP.lesson({ word: 'DINOSAURUS', syl: ['DI', 'NO', 'SAU', 'RUS'], icon: 'dino', say: 'dinosaurus', fact: 'Dinosaurus hidup jutaan tahun yang lalu. Hebat, kamu bisa mengeja kata yang panjang!' });
  SP.recap();
  D.chapter("Tamat", "Terima kasih sudah menonton!", 4.0);
  D.music(null); D.end(0.5);
}
