// Episode 1 — Pizza Pete and the Runaway Pizza  (≈11 min)
import * as THREE from 'three';
import * as B from '../bricks.js';
import * as P from '../props.js';
import { Director } from '../director.js';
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
  const sgPete = add(B.sign("PETE'S PIZZA", 10, 2.2, { bg: '#fff1c9', fg: '#d01012' }), -24, 5.9, -5.62, street);
  add(B.sign('POLICE', 7, 1.6, { bg: '#0a5ac2', fg: '#fff' }), 21, 8.2, -5.62, street);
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
  add(P.shelf(12, 2, 9), 12, 7, -10, kitchen); add(B.sign('OPEN', 4, 1.4, { bg: '#2a9d4a', fg: '#fff' }), -8, 11.5, -10.4, kitchen);
  const clock = add(B.sign('TIMER', 5, 1.5, { bg: '#23282e', fg: '#ffd23c' }), -12, 12.2, -10.4, kitchen);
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
  [[pete, 'Pete'], [olive, 'Olive'], [max, 'Max'], [gigi, 'Gigi'], [carl, 'Carl'], [biscuit, 'Biscuit'], [scare, 'Scarecrow']].forEach(([a, n]) => { scene.add(a); tl.cast(a, n); a.visible = false; D.seen.add(a); });
  add(B.mesh(B.cyl(0.18, 0.18, 4, 6), 0x6a4a2a), 30, 2, -6, market);
  const R = 3.2, pz = B.pizza(R); scene.add(pz); pz.visible = false; D.seen.add(pz);
  const pzSpin = () => { pz.userData.spin.rotation.z = -(pz.position.x - pz.userData.x0) / R; };
  tl.fn(0, 5000, pzSpin);
  const conf = (x, y, z, seed) => { const c = B.confetti({ origin: new THREE.Vector3(x, y, z), spread: 11, up: 17, life: 5, seed }); scene.add(c); c.visible = false; return c; };
  D.subject(pz, 'pizza'); D.subject(wheelCheese, 'wheel'); D.subject(oven, 'oven'); D.subject(bowl, 'dough', 'bowl'); D.subject(ramp, 'ramp'); D.subject(fount, 'fountain');
  const sets = { street, market, kitchen };
  const mood = (m, dur = 0) => D.mood({ ...m, dur });

  // =====================================================  CH 1 — GOOD MORNING, BRICK CITY
  D.music('morning'); mood(DAY);
  D.place(street); D.wide([-70, 42, 84], [-20, 4, 0], { fov: 38 });
  D.tl.cam([-30, 12, 34], [-22, 4.5, 0], D.t + 0.05, 7, 'inOut', 35);
  D.tl.move(car1, { x: 14 }, D.t + 0.2, 8, 'linear'); D.sfx('honk', 3.2);
  D.chapter('Episode 1', 'Pizza Pete and the Runaway Pizza', 4.2);
  D.enter(pete, -24, -4.2, 0, 0.45); D.show(pete);
  D.narrate("It's a sunny morning in Brick City...", { gap: 0.2 });
  D.walk(pete, -18.5, 3.0, 2.4);
  D.act(pete, 'wave', 2.2); D.say(pete, 'Good morning, Brick City!');
  D.enter(olive, -46, 3.6, Math.PI / 2, 0.3); D.go(olive, -26, 3.6, 5.5, { run: true });
  D.say(pete, "Oh! Here comes Officer Olive on her morning run.", { anim: null });
  D.cut([-24, 8, 28], [-23, 4, 3], 34); D.cam([-20, 7.5, 24], [-21, 4, 3], 6, 'inOut');
  D.go(pete, -21.5, 3.2, 0.6); D.turnTo(pete, -26, 3.6);
  D.say(olive, 'Morning, Pete! One... two... one... two...', { anim: null, gap: 0.2 });
  D.act(olive, 'run', 3.5); tl.walk(olive, -14, 3.6, D.t, 3.4, { run: true });
  D.say(pete, "Olive! Wait! I've got big news!");
  D.yaw(olive, 0.9, 0.2); D.tl.act(olive, 'wow', D.t, D.t + 3);
  D.say(olive, 'Big news? Is it a crime? Is somebody stealing pies?!');
  D.say(pete, 'Better! Tonight is the Brick City Festival!');
  D.say(pete, "And I'm going to make the BIGGEST pizza in the world!", { face: 'laugh' });
  D.say(olive, 'The biggest in the world?! How big is that?');
  D.say(pete, "As big as... this street! Well. Almost. Maybe a wheel.");
  D.enter(max, 6, 5.8, -Math.PI / 2, 0.3); D.go(max, -10, 5.2, 3.2, { run: true });
  D.sfx('whoosh', 0, { dur: 0.6 });
  D.say(max, "Did somebody say BIGGEST pizza?!", { anim: 'cheer' });
  D.cut([-14, 7, 26], [-17, 4, 3], 34);
  D.say(olive, "Whoa, slow down, Max! You'll get a ticket!");
  D.say(max, "I can't! I'm the fastest kid in Brick City! Zoom!");
  D.say(pete, "Then you can help me shop. I need three things.");
  D.shout('1. Juicy tomatoes!', 2.4, 'Pete'); D.shout('2. Stretchy cheese!', 2.4, 'Pete'); D.shout('3. Fresh basil!', 2.2, 'Pete');
  D.say(olive, "A giant pizza needs security. I'm coming too!");
  D.say(max, "Ha! You'll never keep up in those boots!");
  D.say(olive, "Is that a challenge, Max?", { face: 'wink' });
  D.say(pete, "Easy, you two. First stop: Gigi's tomato garden!");

  // =====================================================  CH 2 — THE TOMATO GARDEN
  D.chapter('Chapter 1', "Gigi's Tomato Garden", 3.0);
  D.music('playful'); D.place(market); D.mood({ sky: 0xa7dcff, sunPos: [-30, 55, 30] });
  D.enter(gigi, 6, 3, 0.3, 0); D.enter(scare, 30, -6, 0, 3.0); scare.position.y = 3.0; D.act(scare, 'scared', 999);
  D.hide(pete); D.hide(olive); D.hide(max);
  D.enter(pete, -22, 14, 0, 0); D.enter(olive, -26, 15, 0, 0); D.enter(max, -18, 15.5, 0, 0);
  D.wide([-34, 12, 40], [0, 4, 0], { fov: 36, drift: 6, to: [-26, 10, 34] });
  D.go(pete, -3.5, 7.2, 4.5); D.go(olive, -10.5, 10.5, 4.8, { run: false }); D.go(max, -0.5, 11.5, 3.8, { run: true });
  D.narrate("Gigi's garden is the best place in town for tomatoes.", { gap: 0.2 });
  D.say(gigi, 'Hello, hello! Is that Pete I see?');
  D.frame([pete, gigi], { dist: 20 }); D.chat(pete, gigi);
  D.say(pete, "Hi Gigi! I need your very best tomatoes!");
  D.say(gigi, 'For what, dear?', { anim: 'talk' });
  D.say(pete, "For the biggest pizza in the world!", { face: 'laugh' });
  D.say(gigi, "Ooh! Then you'll need a LOT. Follow me.", { face: 'wink' });
  D.go(gigi, 16, 4.5, 3, {}); D.go(pete, 9.5, 6, 3.2); D.go(olive, 5.5, 9.2, 3.2); D.go(max, 13.5, 9.5, 3.2); D.wait(3.2);
  D.cut([24, 9, 22], [16, 3.5, 0], 36);
  D.say(gigi, "Pick the red ones. Not the green ones!");
  D.say(max, "Why not the green ones?", { anim: 'wow' });
  D.say(gigi, "They're not ready. Just like you in the morning!");
  D.say(max, "Hey!", { face: 'laugh' });
  D.sfx('pop'); D.say(pete, "Look at this one! It's as big as my head!");
  D.say(olive, "Pete, that IS your head. You've got a tomato hat on.", { face: 'laugh' });
  D.act(pete, 'laugh', 2.2); D.say(pete, "Ha! So I do!", { gap: 0.2 });
  D.narrate('So they picked... and picked... and picked.');
  // picking montage: hide tomatoes one by one (they "fly" to the basket)
  const toms = []; garden.userData.plants.forEach((p) => p.children.forEach((c) => c.userData.tomato && toms.push(c)));
  const T0 = D.t; toms.forEach((tm, i) => { const tt = T0 + (i / toms.length) * 12; tl.hide(tm, tt); if (i % 4 === 0) tl.sfx('pop', tt); });
  D.go(pete, 9.5, 3.5, 3); D.act(pete, 'wave', 4); D.go(olive, 20.5, 8.8, 3, {}); D.go(max, 23.5, 6, 3, { run: true });
  D.cam([30, 10, 20], [18, 3.5, 2], 12, 'inOut');
  D.say(max, "Thirty-one... thirty-two... thirty-three...", { anim: 'cheer' });
  D.say(olive, "Max, you're eating them, aren't you?");
  D.say(max, "Mmf. No.", { face: 'wink' });
  D.say(olive, "There's juice on your chin.");
  D.say(max, "...Maybe a few.", { face: 'laugh' });
  D.say(gigi, "Ha ha! That's allowed. A cook must taste!");
  D.shout('Crunch! Munch!', 2.0, 'Biscuit');
  D.sfx('boing'); D.say(pete, "Hey! Who's stealing my... Biscuit?!", { face: 'wow' });
  D.enter(biscuit, 26, 8, 3.8); D.go(biscuit, 12, 4, 1.6, { run: true }); D.sfx('bark');
  D.say(olive, "Stop right there, furry thief!", { anim: 'point' });
  D.go(olive, 11.5, 8, 1.6, { run: true }); D.go(biscuit, 7.5, 12.5, 1.4, { run: true }); D.sfx('bark', 0.6);
  D.wait(1.6);
  D.say(gigi, "Oh, Biscuit just wants a snack. Here, boy!");
  D.cut([4, 7, 26], [6, 3.5, 6], 34);
  D.say(max, "Look! The scarecrow! He's waving at us!");
  D.say(olive, "Max, scarecrows don't wave.");
  D.sfx('boing'); D.tl.turn(scare, { z: 0.5 }, D.t, 0.4); D.say(scare, "...", { anim: null, gap: 0, hold: -0.5 });
  D.say(max, "HE JUST WAVED! HELLO, SCARECROW!", { face: 'wow' });
  D.tl.turn(scare, { z: 0 }, D.t, 0.3); D.say(olive, "That was the wind, Max.", { gap: 0.2 });
  D.say(max, "...The wind is very friendly.", { face: 'wink' });
  D.say(gigi, "Here's my secret basil too. Don't tell anyone.");
  D.say(pete, "Gigi, you're a hero! Thank you!");
  D.go(pete, 6, 6, 2.0); D.say(gigi, "See you at the festival. Save me a slice!", { anim: 'wave' });
  D.say(pete, "Next stop... the cheese stall!", { anim: 'cheer' });

  // =====================================================  CH 3 — THE CHEESE STALL
  D.chapter('Chapter 2', 'King Carl and the Big Cheese', 3.0);
  D.music('sneaky'); wheelCheese.visible = false;
  D.enter(carl, -8, -11.5, 0, 0); D.hide(gigi);
  D.put(pete, -20, 9, 0.3, 0); D.put(olive, -23, 10, 0.3, 0); D.put(max, -17, 10.5, 0.3, 0);
  D.cut([-8, 8, 24], [-9, 4, -6], 34); D.cam([-6, 7.2, 20], [-9, 4, -6], 8, 'inOut');
  D.go(pete, -10, 4, 4); D.go(olive, -13, 5, 4); D.go(max, -6, 5, 4);
  D.say(carl, "Welcome, welcome! I am King Carl, the Cheese King!");
  D.say(max, "Why do you wear a crown?");
  D.say(carl, "Because I am royal! And very, very cheesy.", { face: 'wink' });
  D.say(olive, "That was a terrible joke.", { face: 'laugh' });
  D.say(carl, "Thank you!", { face: 'laugh' });
  D.say(pete, "Your Majesty, I need cheese. The BIGGEST wheel you have!");
  D.say(carl, "The biggest? Hmm. Hmmmm. HMMMMM.", { gap: 0.2 });
  D.say(carl, "Wait here. It is in the royal cheese cellar.");
  D.go(carl, -16, -13, 1.6); D.wait(1.6); D.hide(carl, 0.2);
  D.shout('...rumble... rumble...', 3.0, 'Cheese');
  D.sfx('rumble', 0, { dur: 3 });
  D.say(olive, "Is that normal? That sounds like a cheese earthquake.", { anim: 'scared' });
  D.show(wheelCheese); D.show(carl); D.put(wheelCheese, -8, 2, 0, 0); wheelCheese.scale.setScalar(1);
  D.put(carl, -12, -13, 1, 0);
  D.say(carl, "Here it comes! Careful! It likes to ROLL!", { face: 'wow' });
  D.tl.move(wheelCheese, { x: -8 }, D.t, 0.01); wheelCheese.position.set(-8, 0, 2);
  // wheel rolls away comically, kids catch it
  D.wait(0.1); D.sfx('whoosh'); D.tl.move(wheelCheese, { x: 1.5 }, D.t, 3.0, 'in'); D.tl.turn(wheelCheese, { z: -8 }, D.t, 3.0, 'in');
  D.go(max, 3.4, 5.4, 2.6, { run: true }); D.go(olive, -0.8, 9.2, 2.8, { run: true }); D.go(carl, -4.5, 5.2, 4.6);
  D.say(max, "I got it! I got it! ...I don't got it!", { anim: 'run' });
  D.say(olive, "Tackle it, Max!", { anim: 'point' });
  D.sfx('thud'); D.shake(0.4, 0.3);
  D.act(max, 'scared', 1.8); D.say(max, "Oof! I hugged the cheese!", { face: 'laugh' });
  D.say(carl, "Well done! You have caught the royal wheel!");
  D.say(pete, "Thank you, King Carl! How much do I owe you?");
  D.say(carl, "One song. Sing me a cheese song!", { face: 'wink' });
  D.say(pete, "Uh... cheese, cheese, melty and nice...");
  D.say(olive, "...stretchy and yummy, once or twice!", { face: 'laugh' });
  D.say(max, "Gouda, gouda, gouda! Hooray!", { anim: 'cheer' });
  D.shout('Cheers and giggles!', 2.2); D.sfx('laughtrack');
  D.say(carl, "Splendid! Now go. The festival awaits!");
  D.say(pete, "To the kitchen, team! We have a pizza to make!", { anim: 'cheer' });
  D.walk(pete, -6, 12, 0.01); D.hide(carl);

  // =====================================================  CH 4 — KNEADING TIME
  D.chapter('Chapter 3', 'Kneading Time', 3.0);
  D.music('playful'); D.place(kitchen);
  mood({ sky: 0xf5e6c8, sun: 0xfff4e0, sunInt: 1.6, sunPos: [-10, 40, 40], hemi: 0.9, env: 0.9 });
  D.hide(wheelCheese); D.hide(gigi); D.hide(scare);
  D.enter(pete, -4, 8, 0, 0); D.enter(olive, 12, 8, 0, 0); D.enter(max, 0, 9, 0, 0);
  D.wide([2, 12, 42], [2, 5.5, -2], { fov: 36, drift: 6, to: [4, 11, 36] });
  D.go(pete, 0.5, 6, 2.5); D.go(max, 7.5, 6, 2.5); D.go(olive, 12, 5, 2.5);
  D.narrate("Back in Pete's kitchen, the real work begins.", { gap: 0.2 });
  D.say(pete, "First, the dough. Flour, water, a pinch of salt...", { gap: 0.2 });
  D.frame([pete, max], { dist: 22, lookH: 5 }); D.chat(pete, max);
  D.say(max, "A PINCH? This bowl is bigger than me!");
  D.say(pete, "It's a giant pizza, Max. Giant bowl. Giant everything.");
  D.say(olive, "I'll be the quality inspector. I inspect... from here.", { face: 'wink' });
  D.say(pete, "Sure you will. Max, flour please!");
  D.sfx('whoosh'); D.act(max, 'cheer', 1.4); D.say(max, "Flour! Coming through! Heads up!", { anim: null });
  // flour cloud
  const puff = conf(4, 9, 3, 41); D.fn(2.2, (u, lt) => puff.userData.update(lt)); D.sfx('gasp', 0.2);
  D.say(olive, "ACHOO! Max, you've made it snow!", { face: 'wow' });
  D.say(max, "Sorry! I think I used... all of the flour.", { face: 'laugh' });
  D.say(pete, "Good! We needed the whole bag. Now we knead!");
  D.say(pete, "Push, fold, turn. Push, fold, turn!", { anim: 'cheer' });
  // dough pulses
  const dough = bowl.userData.dough; const dT = D.t;
  tl.tween(dough.scale, null, { x: 1.05, y: 0.8, z: 1.05 }, dT, 0.4, 'out'); for (let k = 0; k < 6; k++) { tl.tween(dough.scale, null, { y: 0.55 }, dT + 0.5 + k * 1.2, 0.5, 'out'); tl.tween(dough.scale, null, { y: 0.82 }, dT + 1.1 + k * 1.2, 0.6, 'out'); }
  D.say(max, "Push! Fold! Turn! This is fun!");
  D.say(olive, "It's like squishing a very big marshmallow.");
  D.say(pete, "Now the secret ingredient... a little love.", { face: 'wink' });
  D.say(max, "And yeast!", { anim: 'point' });
  D.say(pete, "And yeast! Let it rest. Dough needs a nap, too.");
  D.act(max, 'sit', 0.01); D.shout('Zzzz... zzzz...', 2.4, 'Dough');
  D.tl.size(dough, { x: 1.55, y: 1.35, z: 1.55 }, D.t - 2.4, 6, 'in');
  D.say(olive, "Pete... is the dough getting bigger?", { anim: 'wow' });
  D.say(pete, "That's what dough does when it rises.");
  D.say(max, "Pete... it's getting REALLY bigger!", { anim: 'scared' });
  D.sfx('rumble', 0, { dur: 2.5 }); D.tl.size(dough, { x: 2.4, y: 2.2, z: 2.4 }, D.t, 2.6, 'in');
  D.say(olive, "It's going to eat the kitchen!", { anim: 'scared' });
  D.go(pete, -3, 7.8, 1.0);
  D.say(pete, "Nobody panic! Everybody PANIC! No wait—", { anim: 'scared', face: 'wow' });
  D.sfx('boing'); D.shake(0.6, 0.6); D.tl.size(dough, { x: 1.2, y: 0.7, z: 1.2 }, D.t, 0.5, 'out');
  D.act(max, 'scared', 2); D.say(max, "AAAH! It exploded! I'm covered in dough!");
  D.say(pete, "That's... actually perfect!", { face: 'laugh' });
  D.say(olive, "Perfect? It's on the ceiling!", { face: 'wow' });
  D.say(pete, "Time to stretch it out. Everyone, take a corner!");
  D.go(max, 1, 6.5, 1.2); D.go(olive, 8, 6.5, 1.2); D.wait(1.4);
  D.say(pete, "On three. One... two... THREE!", { anim: 'cheer' });
  // toss: dough disc spins up and lands as crust on the counter
  D.sfx('whoosh'); D.hide(dough); const disc = B.mesh(B.cyl(3.5, 3.5, 0.5, 40), C.cream, { rough: 0.8 }); add(disc, 4, 6, 3, kitchen); D.show(disc);
  D.tl.move(disc, { y: 14, x: 2, z: -2 }, D.t, 1.1, 'out'); D.tl.turn(disc, { y: 25 }, D.t, 2.3, 'linear'); D.tl.move(disc, { y: 4.4, x: 2, z: -8 }, D.t + 1.1, 1.2, 'in');
  D.say(max, "WHEEEEE!", { anim: 'cheer', hold: 0.4 });
  D.say(olive, "It's flying!", { anim: 'wow' });
  D.sfx('thud', -0.4); D.tl.hide(disc, D.t + 0.1); D.tl.show(bp.crust, D.t + 0.1);
  D.say(pete, "...And it's a perfect landing! Beautiful crust!", { anim: 'cheer' });

  // =====================================================  CH 5 — SAUCE & TOPPINGS (a song!)
  D.chapter('Chapter 4', 'The Topping Song', 2.8);
  D.music('party');
  [bp.crust, bp.sauce, bp.cheese, ...peps, ...leaves].forEach((m, i) => { if (!D.seen.has(m)) { m.visible = false; D.seen.add(m); } });
  D.show(bp.crust);
  D.frame([pete, max, olive], { dist: 24, lookH: 5.5 });
  D.go(pete, -1.5, -2, 2.0); D.go(max, 3, -2.5, 2.0); D.go(olive, 7, -2.5, 2.0); D.wait(2.0);
  D.yaw(pete, 0, 0.2); D.yaw(max, 0, 0.2); D.yaw(olive, 0, 0.2);
  D.cut([3, 11, 22], [2, 5.5, -7], 34);
  D.say(pete, "Everyone, sing with me! Sauce first!", { anim: 'cheer' });
  D.tl.pop(bp.sauce, D.t, 0.4, true); D.say(pete, "Spread the sauce, spread it wide!");
  D.say(max, "Red and yummy, side to side!");
  D.tl.pop(bp.cheese, D.t, 0.4, true); D.say(olive, "Sprinkle cheese from left to right!");
  D.say(pete, "Make it melty, make it bright!");
  peps.forEach((p, i) => D.tl.pop(p, D.t + i * 0.22, 0.3, i % 2 === 0));
  D.say(max, "Pepperoni, one, two, three!", { anim: 'dance' });
  D.say(olive, "Round and red as they can be!", { anim: 'dance' });
  D.actAll([pete, max, olive], 'dance', 2.4, { speed: 9 });
  leaves.forEach((p, i) => D.tl.pop(p, D.t + i * 0.2, 0.3, i % 2 === 0));
  D.say(pete, "Basil leaves go on the top!");
  D.say(max, "Don't stop, don't stop, don't stop!", { anim: 'dance' });
  D.say(olive, "One more verse before we're done!");
  D.say(pete, "Pizza, pizza, number one!", { anim: 'cheer' });
  const conf2 = conf(2, 7, -8, 52); D.fn(5, (u, lt) => conf2.userData.update(lt)); D.sfx('tada'); D.sfx('cheer');
  D.say(max, "Everybody eats when we are done!", { anim: 'cheer' });
  D.say(olive, "It is... the most beautiful pizza I've ever seen.", { face: 'laugh' });
  D.say(pete, "Now it just needs to bake. Open the oven!");

  // =====================================================  CH 6 — INTO THE OVEN
  D.chapter('Chapter 5', 'The Big Bake', 2.8);
  D.music('sneaky'); oven.userData.fire.visible = true; D.show(oven.userData.fire);
  D.cut([-4, 9, 22], [-8, 5, -6], 34); D.cam([-8, 8, 18], [-9, 5, -6], 6, 'inOut');
  D.go(pete, -5.5, -1, 1.6); D.go(max, -2.5, -2, 1.6); D.go(olive, -9, -1.5, 1.6); D.wait(1.8);
  D.say(olive, "It's SO hot in here. The oven is roaring!");
  D.say(pete, "That's the sound of a happy oven.");
  D.say(max, "Pete? The pizza is bigger than the oven door.", { anim: 'wow' });
  D.say(pete, "Bigger? Nonsense! It's... exactly the same... mostly.", { anim: 'talk', face: 'wow' });
  D.say(olive, "Let me guess. We push?");
  D.say(pete, "We push! Ready? One, two, three... PUSH!", { anim: 'cheer' });
  D.actAll([pete, max, olive], 'scared', 2.0); D.sfx('rumble', 0, { dur: 2 }); D.shake(1.8, 0.35);
  D.say(max, "Mmmmpph! It's stuck!", { anim: null }); D.sfx('boing');
  D.say(olive, "A little more! Hup! Hup!", { anim: null });
  D.sfx('pop'); D.tl.hide(board, D.t); D.say(pete, "...and in it goes! Close the door!", { anim: 'cheer' });
  D.say(max, "How long do we wait?");
  D.say(pete, "Ten whole minutes. Let's set the timer.");
  D.shout('10... 9... 8...', 2.2); D.sfx('beep');
  D.mood({ sunInt: 1.2, hemi: 0.7 });
  D.say(olive, "Fun fact: I've never baked anything.", { face: 'wink' });
  D.say(max, "Fun fact: I've never been so hungry!");
  D.say(pete, "Let's play a game while we wait! I spy with my little eye...");
  D.say(max, "Something... red!");
  D.say(olive, "The oven?");
  D.say(max, "Nope! Pete's face. He's way too hot.", { face: 'laugh' });
  D.say(pete, "Ha ha. Very funny. Wait... what is that smell?", { anim: 'wow' });
  D.say(olive, "Cheese. And bread. And... happiness.", { face: 'laugh' });
  D.sfx('sparkle'); D.say(max, "My tummy is singing a song!", { anim: 'laugh' });
  D.shout('DING! DING! DING!', 2.4); D.sfx('ding'); D.sfx('ding', 0.6);
  D.say(pete, "That's the timer! It's done!", { anim: 'cheer' });
  D.say(pete, "Stand back, everyone! Here it comes!");
  D.sfx('rumble', 0, { dur: 2 }); D.shake(1.6, 0.4);
  D.say(olive, "It's HUGE! It's so shiny!", { anim: 'wow' });
  D.say(max, "It smells like a hug!", { anim: 'cheer' });
  D.say(pete, "Open the shop door. Let the sweet air out!", { anim: 'point' });
  D.say(olive, "Then everyone can see our masterpiece!");

  // =====================================================  CH 7 — THE GREAT CHASE
  D.chapter('Chapter 6', 'The Great Chase', 2.8);
  D.music('chase'); mood({ ...DAY, dur: 0 }); D.place(street);
  const ch0 = D.t;
  D.enter(pete, -24, -4.2, 0, 0.45); D.enter(olive, -26.5, -3.5, 0.2, 0.45); D.enter(max, -21.5, -3.3, -0.1, 0.45);
  pz.userData.x0 = -15; D.enter(pz, -15, R + 0.3, 2.6); D.hide(biscuit); D.hide(wheelCheese);
  D.cut([-22, 9, 28], [-19, 4, 1], 34); D.cam([-20, 7.5, 25], [-17, 4, 2.5], 5, 'inOut');
  D.go(pete, -19, 3, 2.0); D.go(olive, -22.5, 4.6, 2.0); D.go(max, -17.5, 5.0, 2.0);
  D.sfx('tada'); D.say(pete, "Behold! The BIGGEST pizza in Brick City!", { anim: 'cheer', gap: 0.2 });
  D.say(olive, "It's wonderful! Don't let anything happen to it.");
  D.say(max, "What could possibly happen? It's a pizza.");
  D.say(pete, "I'll just straighten it...", { gap: 0.2 }); D.go(pete, -16.8, 3.4, 1.2); D.wait(1.0);
  D.tl.lookAt(pete, -15, 2.6, D.t, 0.2);
  const w0 = D.t; D.tl.turn(pz, { z: 0 }, w0, 0.01).turn(pz, { z: 0.05 }, w0 + 0.1, 0.25).turn(pz, { z: -0.05 }, w0 + 0.35, 0.3).turn(pz, { z: 0.05 }, w0 + 0.65, 0.3).turn(pz, { z: 0 }, w0 + 0.95, 0.3);
  D.act(pete, 'wow', 2.6); D.sfx('boing', 0.1); D.say(pete, "Uh-oh...", { anim: null, gap: 0.2 });
  D.say(max, "Pete? It's wobbling.", { anim: 'wow' });
  D.say(olive, "It's WOBBLING!", { anim: 'scared' });
  // ----- the roll: captions run in sequence (~19 s); motion and camera are keyed to the same clock -----
  const R0 = D.t; const at = (o) => R0 + o;
  tl.move(pz, { x: -3 }, at(0), 3.0, 'in').move(pz, { x: 24.5 }, at(3.0), 9.0, 'linear');
  tl.move(pz, { y: R + 0.3 + 2.75 }, at(11.6), 1.4, 'linear');
  tl.move(pz, { x: 38, y: R + 0.3 + 8.5 }, at(13.0), 1.6, 'out').move(pz, { x: 50, y: R + 0.3 }, at(14.6), 2.0, 'in').move(pz, { x: 60 }, at(16.6), 2.4, 'out');
  tl.sfx('rumble', R0, { dur: 12 }); tl.sfx('boing', R0 + 13.0).sfx('whoosh', R0 + 13.0, { dur: 1.6 });
  tl.walk(pete, 22.5, 3.0, at(1.0), 10.6, { run: true }); tl.walk(pete, 46.5, 3.2, at(13.0), 5.5, { run: true });
  tl.walk(max, 53.5, 3.8, at(3.0), 14.5, { run: true }); tl.walk(olive, 49.5, 7, at(2.0), 15.5, { run: true });
  D.cam([-8, 8, 26], [-6, 4, 2.5], 3.0, 'inOut');
  D.say(pete, "STOP, PIZZA! Come back!", { anim: 'scared', gap: 0.2 });
  D.say(max, "It's rolling away!", { anim: null, gap: 0.1 });
  D.say(olive, "After it!", { anim: null });
  tl.cam([2, 9, 28], [10, 4, 2.5], at(7.0), 4.0, 'linear');
  D.say(olive, "Whoa! Is that a PIZZA?!", { anim: 'scared' });
  D.say(max, "Cool! Can I have a slice?!", { anim: 'cheer' });
  tl.cam([16, 7, 30], [24, 5, 2.5], at(11.6), 1.4, 'inOut');
  D.say(pete, "Not the ramp!", { anim: 'scared' });
  tl.cam([36, 6, 28], [38, 8, 2], at(13.4), 2.6, 'inOut');
  D.say(max, "It's flying!", { anim: 'cheer' }); D.say(olive, "Pizzas can't fly!", { anim: 'wow' });
  D.t = Math.max(D.t, at(17.0)); D.sfx('crash'); D.shake(0.5, 0.5);
  tl.turn(pz, { x: -Math.PI / 2 }, D.t, 0.9, 'bounce').move(pz, { y: 0.9 }, D.t, 0.9, 'bounce');
  D.cut([56, 10, 28], [54, 3, -1], 36); D.cam([50, 8, 22], [53, 3, 0], 4, 'out');
  D.enter(gigi, 51, -2.5, -0.4, 0.3); D.act(gigi, 'sit', 40); D.act(gigi, 'wow', 2.0);
  D.enter(biscuit, 45, 6, -1.6, 0.45); D.tl.walk(biscuit, 59.5, 1.5, D.t, 2.4, { run: true });
  D.say(gigi, "Oh my! Dinner has arrived!", { anim: 'talk' });
  D.say(pete, "...Phew... Found you... pizza...", { anim: null, gap: 0.2 }); D.say(max, "...Can't... breathe...", { anim: 'laugh' });
  D.say(olive, "Is it... still... in one piece?", { anim: null });
  D.tl.walk(pete, 50, 4.6, D.t - 1, 1.0);

  // =====================================================  CH 8 — OH NO
  D.chapter('Chapter 7', 'Oh No!', 2.6);
  D.music('sad');
  D.frame([pete, gigi, max, olive], { dist: 26, lookH: 3.4 }); D.hide(biscuit);
  D.say(pete, "Look at it. It's covered in grass.", { anim: 'sad', face: 'sad' });
  D.say(olive, "And there's a tree-shaped dent in the crust.");
  D.say(max, "And a bit of Gigi's basket is stuck to it.", { anim: 'sad' });
  D.say(pete, "I made the biggest pizza in the world... and I ruined it.", { anim: 'sad', face: 'sad' });
  D.say(gigi, "Oh, Pete. It isn't ruined.");
  D.say(pete, "The festival starts in an hour! There isn't time to make another!");
  D.say(olive, "Then we don't make another. We FIX this one.");
  D.say(max, "Yeah! Like a pizza doctor!", { anim: 'cheer' });
  D.say(gigi, "I have a picnic basket full of fresh stuff. Let's see.");
  D.music('playful');
  D.sfx('pop'); D.say(gigi, "Tomatoes... peppers... olives... a little parsley!");
  D.say(pete, "Gigi, you're a genius!", { anim: 'cheer', face: 'laugh' });
  D.say(olive, "I'll scrape off the grass. I've got very steady hands.");
  D.say(max, "And I'll... taste test!", { anim: 'point' });
  D.say(olive, "Max.", { face: 'wink' }); D.say(max, "Quality control! It's a very serious job!", { face: 'laugh' });
  D.narrate('So the friends got to work, with big smiles and tiny brushes.');
  D.actAll([pete, olive, max, gigi], 'laugh', 3.0); D.sfx('sparkle');
  D.say(pete, "It looks even better than before!", { anim: 'cheer' });
  D.say(gigi, "A little rustic. Like me!", { face: 'wink' });
  D.say(olive, "Now how do we get it to the festival?", { anim: 'point' });
  D.say(max, "We roll it!", { anim: 'cheer' });
  D.say(pete, "Absolutely not.", { anim: 'scared' });
  D.say(olive, "We'll carry it. All four of us. Slow and steady.");
  D.say(max, "On three! One... two... three!", { anim: 'cheer' });
  D.say(gigi, "Lift with your legs, dears!");

  // =====================================================  CH 9 — FESTIVAL NIGHT
  D.chapter('Chapter 8', 'Festival Night', 3.0);
  D.music('party'); D.show(fest); fest.visible = false; D.place(street); D.hide(gigi);
  D.mood({ sky: 0x151a3d, sun: 0x8fa8ff, sunInt: 0.9, sunPos: [20, 40, 30], hemi: 0.35, env: 0.3, exposure: 1.2 });
  tl.show(fest, D.t);
  D.enter(pete, 9.5, 4, 0, 0.3); D.enter(olive, 5, 5.2, 0.3, 0.3); D.enter(max, 14, 6, -0.3, 0.3); D.enter(gigi, 18.2, 4.4, -0.5, 0.3);
  D.enter(carl, 22.4, 6, -0.6, 0.3); D.enter(biscuit, 1, 6.8, 0.5, 0.3);
  D.hide(pz); const bigPizza = new THREE.Group(); const bigDisc = B.pizza(3.2); bigDisc.userData.x0 = 0; add(bigDisc, 9, 3.2 + 0.3 + 4.6, -4.2, scene); bigDisc.rotation.x = Math.PI / 2; D.show(bigDisc); D.subject(bigDisc, 'pizza');
  tl.fn(0, 5000, () => { bigDisc.userData.spin.rotation.z = 0; });
  D.wide([-12, 14, 38], [9, 5, 0], { fov: 38, drift: 9, to: [-2, 12, 32] });
  D.narrate("By nightfall, the whole town came to the festival.");
  D.say(carl, "Never have I seen such a big, round, beautiful pizza!");
  D.say(gigi, "Someone get the plates! Hurry!");
  D.frame([pete, olive], { dist: 22 }); D.chat(pete, olive);
  D.say(pete, "Everybody! Tonight's pizza is for all of Brick City!");
  D.say(olive, "No one goes hungry on my watch!", { anim: 'point' });
  const sl = [0, 1, 2, 3, 4, 5].map((i) => { const s = P.slice(2.6); add(s, 6 + i * 1.5, 7.5, 2.7, scene); s.visible = false; D.seen.add(s); return s; });
  sl.forEach((s, i) => { D.tl.pop(s, D.t + i * 0.3, 0.3, true); });
  D.say(pete, "Slices for everyone! One for you, one for you...", { anim: 'cheer' });
  D.say(max, "Can I have the biggest one?", { anim: 'cheer' });
  D.say(pete, "They're all the same size, Max.");
  D.say(max, "Then I'll have two!", { face: 'laugh' });
  D.say(carl, "Delicious! The cheese is royal quality!", { anim: 'cheer', face: 'laugh' });
  D.say(gigi, "And the tomatoes? From my garden!");
  D.say(olive, "I'd say this is a five-star pizza.", { anim: 'cheer' });
  D.say(pete, "I couldn't have done it without my friends.", { face: 'smile' });
  D.say(max, "Aww. Pete's gonna cry.");
  D.say(pete, "I am NOT crying. It's... pizza steam.", { face: 'laugh' });
  const cf = conf(9, 6, 3, 66); D.fn(5, (u, lt) => cf.userData.update(lt)); D.sfx('tada'); D.sfx('cheer');
  D.actAll([pete, olive, max, gigi, carl], 'dance', 6, { speed: 8 }); D.act(biscuit, 'excited', 6);
  D.cam([-4, 9, 30], [10, 5, 0], 6, 'inOut', 38);
  D.say(carl, "A song! A song for the pizza chef!", { anim: 'dance' });
  D.say(max, "Pizza, pizza, number one!", { anim: 'dance' });
  D.say(olive, "Everybody eats when we are done!", { anim: 'dance' });
  D.say(gigi, "Hooray for Pete!", { anim: 'dance' });
  D.say(pete, "Hooray for EVERYONE!", { anim: 'dance' });
  D.sfx('cheer'); D.shout('Hooray!', 2.6);
  D.say(max, "Pete? What are you making tomorrow?");
  D.say(pete, "Tomorrow? Something small. A sandwich.", { face: 'laugh' });
  D.say(olive, "Say that again in the morning.", { face: 'wink' });
  D.say(pete, "...Okay, maybe a medium pizza.", { face: 'laugh' });
  D.sfx('laughtrack'); D.actAll([pete, olive, max, gigi, carl], 'laugh', 3.6);
  D.cam([-18, 16, 42], [10, 6, 0], 5, 'inOut', 36);
  D.narrate("And that's how the biggest pizza in the world fed the whole town.");
  D.chapter('The End', 'Thanks for watching!', 4.0);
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
