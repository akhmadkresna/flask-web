// Episode 1 — Pizza Pete and the Runaway Pizza
import * as THREE from 'three';
import * as B from '../bricks.js';
const { C } = B;

export function build(stage, tl) {
  const scene = stage.scene, add = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); scene.add(o); return o; };
  B.sunLight(stage, { pos: [-35, 55, 38] });
  tl.bg.color.set(0x9fd4ff); tl.duration = 54; tl.music = { bpm: 128, root: 220, scale: [0, 2, 4, 5, 7, 9, 11], chords: [[0, 2, 4], [3, 5, 0], [4, 6, 1], [0, 2, 4]], arp: [0, 1, 2, 1, 0, 2, 1, 2], lead: 'square', melody: null, hatAll: false };
  tl.voices = { Pete: '#ffd54a', Olive: '#7fb8ff', Max: '#ff9a9a', Gigi: '#d9a8ff' };

  // ---------- world ----------
  add(B.baseplate(150, 80, C.lime), 0, 0, -8);
  const road = B.mesh(B.rbox(112, 0.3, 9, 0.05), 0x3a3f47, { rough: 0.8 }); add(road, -19, 0.15, 2); road.castShadow = false;
  for (let x = -70; x < 34; x += 7) { const d = B.mesh(B.rbox(3, 0.05, 0.4, 0.02), C.white, { cast: false }); add(d, x, 0.32, 2); }
  add(B.mesh(B.rbox(112, 0.45, 3, 0.05), C.tan, { rough: 0.7 }), -19, 0.22, -3.5).castShadow = false;
  add(B.mesh(B.rbox(112, 0.45, 1.6, 0.05), C.tan, { rough: 0.7 }), -19, 0.22, 7.6).castShadow = false;

  const row = [[-24, 14, 2, C.red, 'Pizza'], [-8, 10, 3, C.blue], [6, 10, 2, C.yellow], [21, 14, 3, C.white]];
  for (const [x, w, fl, col, kind] of row) {
    const h = B.house({ w, d: 9, floors: fl, color: col, roof: kind ? C.dark : C.red, awning: kind ? C.red : null });
    add(h, x, 0, -6 - 4.5);
  }
  const sg = B.sign("PETE'S PIZZA", 10, 2.2, { bg: '#fff1c9', fg: '#d01012' }); add(sg, -24, 5.9, -5.62);
  const police = B.sign('POLICE', 7, 1.6, { bg: '#0a5ac2', fg: '#fff' }); add(police, 21, 8.2, -5.62);
  for (const x of [-32, -15, 0, 14, 30, 44, 70]) add(B.lamp(), x, 0.45, -3.5);
  for (const [x, z] of [[-34, -16], [-17, -20], [0, -22], [12, -20], [32, -20], [-45, -10]]) add(B.tree(1.1 + ((x * 7) % 3) * 0.1), x, 0, z);
  for (let i = 0; i < 26; i++) add(B.flower([C.pink, C.yellow, C.white, C.orange][i % 4]), -40 + ((i * 37) % 80), 0.1, 10 + ((i * 13) % 6));
  // park
  for (const [x, z, s] of [[60, -4, 1.5], [67, 1, 1.3], [56, -14, 1.2], [70, -10, 1.4], [62, 8, 1.1]]) add(B.tree(s, { round: true }), x, 0, z);
  add(B.fence(12), 38, 0, 10.5);
  add(B.blanket(10, 7), 51, 0.15, -2.5);
  add(B.mesh(B.rbox(1.6, 1.2, 1.2, 0.2), C.brown), 54, 0.9, -1.5); // picnic basket
  // clouds
  const clouds = [[-30, 34, -40, 1.6], [20, 40, -50, 2], [60, 36, -38, 1.5]].map(([x, y, z, s], i) => { const c = B.cloud(s); add(c, x, y, z); c.userData.x0 = x; return c; });
  tl.fn(0, tl.duration, (u, lt) => clouds.forEach((c, i) => { c.position.x = c.userData.x0 + lt * (0.5 + i * 0.2); }));

  // ramp (rises along +x), after the police station
  const ramp = B.ramp(4, 8, C.orange); add(ramp, 26, 0.35, 2); ramp.position.x = 26;
  // cars
  const car1 = B.car(C.red); add(car1, -50, 0.3, -0.2); car1.rotation.y = 0;
  tl.move(car1, { x: 10 }, 0.2, 5, 'linear');
  tl.fn(0, tl.duration, () => { car1.userData.wheels.forEach((w) => (w.rotation.z = -car1.position.x / 0.85));  });
  tl.sfx('honk', 1.5);

  // ---------- cast ----------
  const pete = B.minifig({ torso: C.white, legs: C.dark, hat: 'chef', face: 'smile', arms: C.white,
    print: (x) => { x.fillStyle = '#d01012'; x.fillRect(46, 10, 36, 80); x.fillStyle = '#fff'; x.beginPath(); x.arc(64, 40, 8, 0, 7); x.fill(); } });
  add(pete, -24, 0.45, -4.2); tl.cast(pete, 'Pete');
  const olive = B.minifig({ torso: C.blue, legs: C.black, hat: 'police', hair: { style: 'pony', color: 0x8a4b1d }, arms: C.blue, face: 'smile',
    print: (x) => { x.fillStyle = '#f7d117'; x.beginPath(); x.arc(40, 36, 9, 0, 7); x.fill(); } });
  add(olive, 3, 0.3, 3.2); olive.rotation.y = -0.6; tl.cast(olive, 'Olive');
  const max = B.minifig({ torso: C.green, legs: C.blue, hat: 'cap', face: 'smile', arms: C.green, scale: 0.8 });
  add(max, 11, 0.45, -1.4); tl.cast(max, 'Max');
  const gigi = B.minifig({ torso: C.purple, legs: C.dark, hair: { style: 'bun', color: 0xdddddd }, face: 'smile', arms: C.purple });
  add(gigi, 51, 0.3, -2.5); gigi.rotation.y = -0.4; tl.cast(gigi, 'Gigi'); tl.act(gigi, 'sit', 0, 99);
  const biscuit = B.dog({ color: C.tan, ear: C.brown, scale: 0.9 }); add(biscuit, 15, 0.45, 8.2); biscuit.rotation.y = Math.PI * 0.5; tl.cast(biscuit, 'Biscuit');
  const say = (a, text, s, d) => { tl.say(a.name, text, s, d); tl.act(a, 'talk', s, s + d); };

  // ---------- the pizza ----------
  const R = 3.2, pz = B.pizza(R); add(pz, -15, R + 0.3, 2.6); pz.userData.wheel = true;
  const x0 = -15;
  tl.fn(0, tl.duration, () => { pz.userData.spin.rotation.z = -(pz.position.x - x0) / R; });
  tl.pop(pz, 3.6, 0.5);

  // ---------- story ----------
  // 0: title + establishing shot
  tl.say('', 'Episode 1 · Pizza Pete and the Runaway Pizza', 0.4, 3.2);
  tl.cut([-70, 42, 84], [-20, 4, 0], 0, 38).cam([-26, 11, 32], [-20, 4.5, 0], 0.05, 4.55, 'inOut', 35);
  tl.walk(pete, -18.5, 3.0, 1.2, 2.6);
  tl.act(pete, 'wave', 3.9, 5.1);
  tl.lookAt(pete, -15, 2.6, 3.6);
  // 4: reveal
  tl.cam([-18, 7.5, 24], [-17, 4, 2.5], 4.6, 2.2, 'inOut');
  say(pete, "Behold! The BIGGEST pizza in Brick City!", 4.6, 3.0);
  tl.act(pete, 'cheer', 7.7, 9.2).sfx('tada', 4.2);
  tl.sfx('whoosh', 3.6, { dur: 0.4 });
  // 8: Pete steps in to admire — and bumps it
  tl.walk(pete, -17.2, 3.4, 9.3, 0.9);
  tl.lookAt(pete, -15, 2.6, 10.2, 0.2);
  tl.act(pete, 'wow', 10.6, 12.4);
  say(pete, 'Uh-oh...', 10.8, 1.4);
  // wobble then tip over into a roll
  tl.turn(pz, { z: 0 }, 9.9, 0.01).turn(pz, { z: 0.05 }, 10.0, 0.25).turn(pz, { z: -0.05 }, 10.25, 0.3).turn(pz, { z: 0.05 }, 10.55, 0.3).turn(pz, { z: 0 }, 10.85, 0.3);
  tl.sfx('boing', 10.8);
  tl.move(pz, { x: -3 }, 11.4, 2.4, 'in');
  tl.cam([-8, 8, 26], [-6, 4, 2.5], 11.1, 2.2, 'inOut');
  say(pete, 'STOP, PIZZA! Come back!', 11.9, 2.2);
  tl.walk(pete, 22.5, 3.0, 12.0, 6.2, { run: true });
  tl.act(pete, 'wow', 18.3, 19.3); say(pete, 'Not the ramp!', 18.4, 1.4);
  tl.walk(pete, 49.5, 3.4, 19.4, 6.0, { run: true });
  // roll down the street
  tl.move(pz, { x: 24.5 }, 13.8, 3.6, 'linear');
  tl.sfx('rumble', 12.0, { dur: 5 });
  tl.cam([2, 9, 28], [6, 4, 2.5], 13.3, 3.4, 'linear');
  // officer sidesteps
  tl.act(olive, 'scared', 14.0, 15.6);
  tl.walk(olive, 4.5, 7.8, 14.1, 0.6, { run: true });
  tl.lookAt(olive, 4.5, 2.6, 14.8, 0.2);
  tl.sfx('gasp', 14.0);
  say(olive, 'Whoa! Is that a PIZZA?!', 14.9, 2.0);
  // max
  tl.act(max, 'wow', 15.1, 17.4); tl.lookAt(max, 14, 2.6, 15.0);
  say(max, 'Cool! Can I have a slice?!', 15.9, 2.0);
  tl.walk(max, 55, 3.4, 17.1, 8.0, { run: true });
  // biscuit
  tl.sfx('bark', 16.4); tl.act(biscuit, 'excited', 15.8, 16.6); tl.walk(biscuit, 56, 4.2, 16.7, 6.0, { run: true });
  // ramp & flight (pizza climbs 0.35 + steps then flies)
  tl.move(pz, { y: R + 0.3 + 2.75 }, 16.4, 1.0, 'linear');
  tl.cam([16, 7, 30], [24, 5, 2.5], 16.7, 1.1, 'inOut');
  tl.move(pz, { x: 38, y: R + 0.3 + 8.5 }, 17.4, 1.2, 'out').move(pz, { x: 50, y: R + 0.3 }, 18.6, 1.4, 'in');
  tl.sfx('boing', 17.5).sfx('thud', 20.0).sfx('whoosh', 17.5, { dur: 1.2 });
  tl.cam([36, 6, 28], [38, 8, 2], 17.8, 2.6, 'inOut');
  tl.move(pz, { x: 60 }, 20.0, 1.8, 'out');
  // land, bonk the big tree and fall flat
  tl.sfx('crash', 21.7);
  tl.shake(21.7, 0.5, 0.5);
  tl.turn(pz, { x: -Math.PI / 2 }, 21.9, 0.9, 'bounce').move(pz, { y: 0.9 }, 21.9, 0.9, 'bounce');
  tl.cut([56, 10, 28], [54, 3, -1], 21.9, 36);
  tl.cam([50, 8, 22], [53, 3, 0], 22.0, 4.0, 'out');
  // Gigi reacts
  tl.act(gigi, 'wow', 22.2, 24.2); tl.sfx('gasp', 22.2);
  say(gigi, 'Oh my! Dinner has arrived!', 22.8, 2.4);
  // everyone catches up
  tl.act(max, 'laugh', 28, 31);
  tl.walk(olive, 50, 5, 18.5, 6.5, { run: true });
  say(pete, 'Phew! Found you, pizza!', 26.0, 2.2);
  say(max, 'Can we eat it NOW?', 28.5, 2.0);
  say(olive, 'I brought napkins!', 30.6, 2.0);
  tl.cam([48, 9, 26], [53, 3.5, 1.5], 29.5, 3, 'inOut');
  say(pete, 'Dinner is served!', 32.8, 2.2);
  tl.act(pete, 'cheer', 32.8, 35.2);
  // celebrate
  const conf = B.confetti({ origin: new THREE.Vector3(53, 4, 0), spread: 10, up: 17, life: 5 }); scene.add(conf); conf.visible = false;
  tl.fn(35.0, 6, (u, lt) => conf.userData.update(lt)); tl.sfx('tada', 35.0).sfx('cheer', 35.0);
  for (const [a, off] of [[pete, 0], [olive, 0.3], [max, 0.6], [gigi, 0]]) if (a !== gigi) tl.act(a, 'dance', 35.2 + off, 44, { speed: 8 + off * 3 });
  tl.act(biscuit, 'excited', 35, 44); tl.act(gigi, 'laugh', 35.2, 41);
  tl.walk(pete, 50, 4.6, 35.0, 0.01); tl.walk(olive, 47.8, 5.6, 35.0, 0.01);
  tl.cam([44, 6, 24], [53, 4, 0], 35.0, 8.5, 'inOut', 38);
  // gag ending
  say(pete, "Tomorrow... I'm making a SMALLER pizza!", 44.5, 3.4);
  tl.sfx('laughtrack', 47.2);
  tl.act(pete, 'laugh', 47.5, 50); tl.act(max, 'laugh', 47.5, 50); tl.act(olive, 'laugh', 47.5, 50);
  tl.cam([62, 14, 36], [53, 3, 0], 46.5, 5.5, 'inOut', 36);
  tl.say('', 'The End', 50.3, 3.4);
}
