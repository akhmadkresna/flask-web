// Episode 2 — Zoe, Comet and the Missing Star Brick  (≈11 min)
import * as THREE from 'three';
import * as B from '../bricks.js';
import * as P from '../props.js';
import { Director } from '../director.js';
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
  tl.voices = { Zoe: '#8fd3ff', Blip: '#9cff8f', Comet: '#ffd54a', Mouse: '#d8d8ee', Sat: '#ffb347', Jelly: '#ff8fd1' };
  scene.fog.near = 120; scene.fog.far = 330;
  const DUSK = { sky: 0xffc48c, sun: 0xffb070, sunInt: 2.4, sunPos: [-40, 26, 30], hemi: 0.5, env: 0.5, exposure: 1.05 };
  const NIGHT = { sky: 0x02030a, sun: 0xffffff, sunInt: 2.8, sunPos: [-30, 40, 30], hemi: 0.4, env: 0.35, exposure: 1.1 };
  tl.bg.color.set(DUSK.sky);

  // =====================================================  LOCATIONS
  // ---- backyard / launch pad
  const yard = grp();
  yard.add(B.baseplate(110, 80, C.green)); add(B.plate(18, 18, C.gray), 0, 0, -4, yard);
  add(B.sign('LAUNCH PAD', 7, 1.4, { bg: '#23282e', fg: '#f7d117' }), -12, 3.2, -8, yard).rotation.y = 0.2;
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
  add(B.sign('ZOE\'S WORKSHOP', 9, 1.6, { bg: '#23282e', fg: '#8fd3ff' }), -14, 12.8, -10.4, shop);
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
  D.subject(saucer, 'ship', 'saucer');
  const landing = moonSet(9, (g) => { const flag = new THREE.Group(); flag.add(B.mesh(B.cyl(0.12, 0.12, 7, 8), C.white)).position.y = 3.5; flag.add(B.at(B.mesh(B.rbox(3.2, 2, 0.15, 0.05), C.red), 1.7, 6, 0)); add(flag, -9, 0, -10, g); add(saucer, 21, 0.2, -9, g); saucer.rotation.z = 0.14; });
  const caveSet = moonSet(31, (g) => { add(P.cave(9), 0, 0, -16, g); const cr = add(P.crystals(9, 5), 0, 0, -9, g); cr.scale.setScalar(1.4); D.subject(cr, 'crystal', 'crystals'); const cr2 = add(P.crystals(6, 9), -14, 0, -6, g); cr2.scale.setScalar(1.1); add(P.rockPile(6, 3), 18, 0, -6, g); });
  const cheeseSet = moonSet(44, (g) => { D.subject(add(P.cheeseMoon(2.6), 6, 0, -36, g), 'cheese', 'hill'); for (const [x, z, s] of [[-16, -4, 0.8], [26, 4, 1.0]]) add(P.cheeseMoon(s), x, 0, z, g); });
  const pondSet = moonSet(57, (g) => { const pd = add(P.starPond(8), 0, 0, -4, g); D.subject(pd, 'pond'); tl.fn(0, 5000, (u, lt) => pd.userData.pose(lt)); add(P.rockPile(5, 8), -16, 0, -10, g); add(P.rockPile(4, 5), 18, 0, -12, g); });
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
  D.subject(star, 'star brick', 'brick'); D.subject(rocket, 'rocket', 'Star Chaser'); D.subject(model, 'model'); D.subject(sat, 'satellite'); D.subject(jel, 'jellyfish');
  D.subject(mice, 'mouse', 'mice');
  const sc = (...ls) => ls.forEach(([a, t, o]) => D.say(a, t, o));
  const conf = (x, y, z, seed) => { const c = B.confetti({ origin: new THREE.Vector3(x, y, z), spread: 8, up: 14, life: 4, seed }); scene.add(c); c.visible = false; return c; };
  const bark = (dt = 0) => D.sfx('bark', dt);

  // =====================================================  CH 1 — THE BIG IDEA (yard at sunset)
  D.music('wonder'); mood(DUSK);
  function mood(m, dur = 0) { D.mood({ ...m, dur }); }
  D.place(yard); D.wide([-48, 18, 56], [-4, 7, -4], { fov: 38, drift: 6, to: [-36, 13, 44] });
  D.chapter('Episode 2', 'Zoe, Comet and the Missing Star Brick', 4.4);
  D.enter(zoe, -22, 12, 0.3, 0.2); D.enter(comet, -26, 13, 1.4, 0.2);
  D.narrate('Every night, Zoe looked up at the Moon from her backyard.', { gap: 0.2 });
  D.go(zoe, -13, 8, 3.0); D.go(comet, -16, 9, 3.0, { run: true });
  D.frame([zoe, comet], { dist: 20, lookH: 3.6 }); D.chat(zoe, comet);
  sc([zoe, 'Look, Comet. The Moon is out again.'], [comet, 'Woof!', { anim: 'excited' }], [zoe, "I bet it's full of secrets."], [zoe, "I bet someone up there is looking back at us."]);
  D.act(comet, 'sniff', 1.8); sc([comet, 'Sniff, sniff... woof?']);
  sc([zoe, "You don't think it's made of cheese, do you?"], [comet, "...Woof!", { face: 'wow' }], [zoe, "Ha! That's a yes, then.", { face: 'laugh' }]);
  sc([zoe, 'What if we went there? Really went there?', { anim: 'wow' }], [comet, 'Woof woof!', { anim: 'jump' }], [zoe, "We'd need a rocket. A big one."], [zoe, "Let's go to my workshop. I have an idea!", { anim: 'cheer' }]);

  // =====================================================  CH 2 — THE WORKSHOP
  D.chapter('Chapter 1', "Zoe's Workshop", 3.0);
  D.music('playful'); D.place(shop); mood({ sky: 0xe8dcc0, sun: 0xfff4e0, sunInt: 1.5, sunPos: [-10, 40, 40], hemi: 0.95, env: 0.9 });
  D.enter(zoe, -8, 11, 0, 0.2); D.enter(comet, -3, 12, 0.5, 0.2);
  D.wide([2, 12, 44], [0, 5.5, -2], { fov: 36, drift: 6, to: [-2, 11, 36] });
  D.go(zoe, -4, 4, 2.4); D.go(comet, 2, 4.5, 2.4, { run: true });
  D.narrate('Zoe had been drawing her rocket for a very long time.', { gap: 0.2 });
  D.frame([zoe], { dist: 20, lookH: 6, side: -0.2 });
  sc([zoe, "Here it is. Blueprint number one!", { anim: 'point' }], [zoe, 'Nose cone, three fins, a window for you, and a big engine at the back.'], [comet, 'Woof?', { anim: 'talk' }], [zoe, "Yes, there's a seat for you. A very comfy one."]);
  D.sfx('whoosh'); D.fn(1.2, () => {});
  sc([comet, '...', { anim: 'sniff' }]);
  D.show(toolbox); D.act(comet, 'jump', 0.8); D.sfx('boing');
  sc([zoe, 'Comet! That is my best wrench. Give it back!', { anim: 'scared' }], [comet, 'Mrrf mrrf mrrf.', { face: 'laugh' }], [zoe, "We don't chew the wrench. It's metal."], [comet, 'Woof.', { anim: 'sad' }]);
  D.narrate('So Zoe found her a squeaky toy instead.');
  D.sfx('squeak'); D.sfx('squeak', 0.5); sc([comet, 'Squeak! Squeak! Woof!', { anim: 'excited' }], [zoe, "Perfect. Now I can build in peace."]);
  D.frame([zoe], { dist: 20, lookH: 6, side: 0.2 });
  sc([zoe, 'First, a small model. If the model flies, the big one will too.'], [zoe, 'Fins on first. Then the nose. Then... the secret ingredient.', { face: 'wink' }]);
  model.visible = true; model.userData.parts.forEach((p, i) => { D.tl.pop(p, D.t + 0.4 + i * 0.35, 0.35, i % 3 === 0); });
  D.wait(0.2); D.sfx('click', 0.6); D.sfx('pop', 1.2);
  D.act(zoe, 'cheer', 4.4); sc([zoe, 'Voila! A tiny rocket!', { anim: 'cheer' }], [comet, 'Woof! Woof!', { anim: 'jump' }]);
  sc([zoe, 'Now we test it. Stand back, Comet.'], [zoe, 'Three... two... one...']);
  D.sfx('whoosh'); D.tl.move(model, { y: 14 }, D.t, 1.4, 'in'); D.shake(0.6, 0.3);
  D.act(comet, 'scared', 1.8); sc([comet, 'Aroooo!', { anim: 'scared' }]);
  D.sfx('thud'); D.tl.hide(model, D.t); D.shout('...bonk!', 1.6, 'Model');
  sc([zoe, 'Oops. It hit the ceiling.', { face: 'laugh' }], [zoe, "That's okay. That's what models are for."], [zoe, 'I need to make the engine a little softer.']);
  D.tl.show(model, D.t); D.tl.move(model, { y: 4.3 }, D.t, 0.01);
  sc([zoe, 'There! Fixed it. Now let me write down the list.']);
  D.shout('1. Metal wings.  2. Space snacks.  3. A very long list...', 3.6, 'Zoe');
  sc([comet, 'Woof?', { anim: 'talk' }], [zoe, 'Snacks! For you, too. Dog biscuits and moon cheese.']);
  sc([comet, '!!!', { anim: 'excited', face: 'wow' }], [zoe, "I knew you'd like that."]);
  D.narrate("But the real rocket was too big for the workshop. They'd have to build it outside.");
  sc([zoe, "Come on, Comet. To the launch pad!", { anim: 'cheer' }]);

  // =====================================================  CH 3 — BUILD DAY
  D.chapter('Chapter 2', 'Build Day', 3.0);
  D.music('cozy'); D.place(yard); mood(DUSK);
  D.hide(model); rocket.visible = false;
  D.enter(zoe, -14, 11, 0.4, 0.2); D.enter(comet, -17, 12, 1.2, 0.2); D.put(rocket, 0, -4);
  D.wide([-34, 12, 46], [-2, 7, -4], { fov: 38, drift: 8, to: [-22, 10, 38] });
  D.go(zoe, -7, 6, 3.0); D.go(comet, -10, 7, 3.0, { run: true });
  D.narrate("Building a rocket is hard work. Zoe started at sunrise... or maybe lunch.", { gap: 0.2 });
  D.frame([zoe], { dist: 22, lookH: 5.4 }); D.sfx('tada');
  const tw = rocket.userData.parts, order = [10, 7, 8, 9, 0, 1, 2, 3, 5, 6, 4];
  sc([zoe, "First the engine. It's the heaviest part."]);
  D.show(rocket); rocket.position.y = -0.85;
  order.forEach((idx, i) => { D.tl.pop(tw[idx], D.t + 0.6 + i * 0.9, 0.4, false); D.tl.sfx(i % 2 ? 'click' : 'pop', D.t + 0.6 + i * 0.9); });
  D.cam([-20, 9, 36], [-2, 8, -4], 5, 'inOut');
  sc([comet, 'Woof!', { anim: 'excited' }], [zoe, "Hold this bolt, Comet. No, don't eat it.", { face: 'laugh' }], [zoe, "Fins next. They need to be perfectly even."], [comet, 'Woof. (Sniff.) Woof.', { anim: 'sniff' }], [zoe, "That one's crooked. Let me fix it."]);
  D.act(zoe, 'cheer', 1.6); sc([zoe, 'Now the window! So you can see the stars.', { anim: 'point' }]);
  sc([comet, 'Awoo!', { anim: 'excited' }], [zoe, 'Last, the nose cone. Hold on...']);
  D.sfx('tada'); D.wait(0.4);
  sc([zoe, 'It is done! My very own rocket!', { anim: 'cheer' }], [comet, 'Woof woof woof!', { anim: 'jump' }]);
  D.cam([-14, 12, 30], [0, 9, -4], 4, 'inOut');
  sc([zoe, 'But it needs fuel. Real rocket fuel.'], [zoe, "I made some. It's grape and lemon."], [comet, 'Woof?', { face: 'wow' }], [zoe, "Don't worry. It's just for the engine."]);
  D.sfx('pop'); D.shout('glug... glug... glug...', 2.4, 'Fuel');
  sc([zoe, 'There. Tank full!', { anim: 'cheer' }]);
  sc([zoe, "A rocket needs a name. How about... 'Star Chaser'?"], [comet, 'Woof!', { face: 'smile' }], [zoe, "Star Chaser it is!"]);
  D.narrate('The sun began to set, and the stars came out, one by one.', { gap: 0.2 });
  D.tl.sky(0x3a2f66, D.t, 3.5); D.mood({ sunInt: 1.6, hemi: 0.35, dur: 3 });
  D.frame([zoe, comet], { dist: 22, lookH: 4 }); D.chat(zoe, comet);
  sc([zoe, "Comet, do you know what's the best part of space?"], [comet, 'Woof?'], [zoe, 'Space snacks! And space cheese!', { face: 'laugh' }], [comet, 'Arrooo!', { anim: 'excited' }]);
  sc([zoe, 'Okay. Helmet on. Seatbelt on. Ready?'], [comet, 'Woof!', { anim: 'jump' }]);
  D.go(zoe, 1.5, 3, 1.7); D.go(comet, -1.2, 3.6, 1.7, { run: true }); D.wait(1.8);
  D.act(zoe, 'jump', 0.5); D.act(comet, 'jump', 0.5); D.wait(0.5); D.hide(zoe); D.hide(comet); D.sfx('click');

  // =====================================================  CH 4 — LIFT-OFF
  D.chapter('Chapter 3', 'Lift-Off!', 2.6);
  D.music('space'); D.mood({ sky: 0x0b0d2a });
  D.wide([-14, 9, 22], [0, 8, -4], { fov: 36 });
  for (const n of ['10', '9', '8', '7', '6', '5', '4', '3', '2', '1']) { D.tl.say('', n + '…', D.t, 0.95); D.sfx('beep'); D.t += 1.0; }
  D.tl.say('', 'BLAST OFF!', D.t, 1.7); D.sfx('rocket', 0, { dur: 4.4 });
  D.tl.step(rocket.userData.flame, 'visible', true, D.t); D.shake(3.2, 0.7);
  tl.move(rocket, { y: -0.85 }, D.t, 0.01).move(rocket, { y: 170 }, D.t + 0.1, 3.4, 'inCubic');
  D.cam([-14, 9, 22], [0, 8, -4], 0.5, 'inOut'); D.t += 0.1;
  tl.cam([-8, 40, 34], [0, 70, -4], D.t + 0.2, 3.0, 'in');
  D.t += 3.6;

  // =====================================================  CH 5 — IN THE COCKPIT
  D.chapter('Chapter 4', 'Space Is Big', 2.8);
  D.music('wonder'); D.place(cock); D.mood({ sky: 0x02030a, sunInt: 1.6, hemi: 0.7 }); D.hide(rocket);
  D.enter(zoe, -3.6, 1.6, Math.PI, 0.2); D.enter(comet, 3.6, 1.8, Math.PI, 0.2); const wSitZ = D.open(zoe, 'sit'), wSitC = D.open(comet, 'sit');
  D.cut([0, 5.6, -16], [0, 4.2, 4], 34); D.cam([0, 5.2, -13], [0, 4.2, 4], 6, 'inOut');
  sc([zoe, "Wheeee! We're in space! Look at the stars!", { anim: 'cheer' }], [comet, 'Woof!', { anim: 'excited' }]);
  D.sfx('sparkle'); sc([zoe, "They're so many. I can't count them all."], [zoe, "That blue ball over there is... home!"], [comet, 'Awoooo.', { anim: 'talk' }]);
  D.cut([2, 6, -16], [-5, 5.2, 4], 34); sc([zoe, "It's so small. And so beautiful."], [zoe, 'Comet, do you realise everyone we know is on that one little ball?'], [comet, '...', { anim: 'sniff' }], [zoe, "Never mind. Let's get to the Moon."]);
  D.shout('Beep... beep... beep...', 2.6, 'Computer'); D.sfx('beep'); D.sfx('beep', 1);
  sc([zoe, 'Computer, how long to the Moon?'], [zoe, 'Computer? Hello?'], [comet, 'Woof?', { anim: 'talk' }]);
  D.shout("Please press the big red button.", 2.4, 'Computer'); D.sfx('beep');
  sc([zoe, "Which button is the big red one?"], [comet, 'Woof!', { anim: 'jump', face: 'wow' }], [zoe, "No, Comet! Don't...!"]);
  D.sfx('boing'); D.sfx('whoosh', 0, { dur: 1 }); D.shake(1.2, 0.5);
  D.act(zoe, 'scared', 2); D.act(comet, 'scared', 2); sc([zoe, 'AAAAH!', { anim: null }], [comet, 'Woof?! Woof!', { anim: null }]);
  D.mood({ sunInt: 1.0 }); D.sfx('rumble', 0, { dur: 3 });
  sc([zoe, 'That was the SPEED button. Oops!', { face: 'laugh' }], [comet, 'Whimper.', { anim: 'sad' }], [zoe, "It's okay. It means we get there faster."]);
  D.narrate('Space is big. Space is very, very big. And space is very, very quiet.');
  sc([zoe, "...Comet? I think I'm hungry."], [comet, 'Woof.', { anim: 'talk' }], [zoe, "Space snacks time!", { anim: 'cheer' }]);
  D.sfx('pop'); D.shout('Crunch. Munch. Crunch.', 2.8, 'Comet');
  sc([zoe, 'These are the best biscuits ever.'], [comet, 'Munch munch woof.', { face: 'laugh' }], [zoe, 'Do not eat the whole bag!'], [comet, '...Burp.', { face: 'wink' }]);
  D.sfx('laughtrack'); D.act(zoe, 'laugh', 2.2);

  // =====================================================  CH 6 — SPACE TRAFFIC
  D.chapter('Chapter 5', 'Space Traffic', 2.8);
  D.close(wSitZ); D.close(wSitC); D.hide(zoe); D.hide(comet); D.music('chase'); D.place(space); D.show(rocket); rocket.visible = true;
  D.tl.turn(rocket, { z: -1.25 }, D.t, 0.01); D.tl.move(rocket, { x: -60, y: 28, z: -30 }, D.t, 0.01);
  D.tl.move(rocket, { x: 60, y: 30, z: -30 }, D.t + 0.1, 8, 'linear'); D.tl.hide(moonBall, 0.01);
  D.show(moonBall); moonBall.position.set(70, 22, -90);
  D.cut([-4, 22, 50], [-6, 28, -30], 36); D.cam([6, 26, 50], [0, 30, -30], 8, 'inOut');
  D.sfx('whoosh', 0, { dur: 8 });
  D.shout('Zoom!', 1.6, 'Rocket');
  D.narrate('The Star Chaser zoomed past a lonely satellite.', { gap: 0.2 });
  D.cut([8, 34, 42], [5, 30, -34], 34);
  D.shout('Beep boop. Hello, travellers! I am Satellite One.', 3.4, 'Sat'); D.sfx('beep');
  D.shout('I have been waiting here for forty-seven years.', 3.2, 'Sat');
  D.shout("Nobody ever says hello. Boop. Hello!", 3.2, 'Sat'); D.sfx('beep', 0.6);
  D.cut([-6, 22, 50], [0, 28, -30], 36);
  D.shout('"Hello, Satellite One!" shouted Zoe and Comet.', 3.0); D.sfx('pop');
  D.shout('Boop. Beep. Thank you!', 2.4, 'Sat'); D.sfx('ding');
  D.narrate("But ahead was something that wasn't friendly at all. An asteroid field!");
  D.music('chase');
  D.cut([-10, 24, 42], [-4, 28, -30], 36); D.sfx('rumble', 0, { dur: 6 }); D.shake(6, 0.35);
  D.tl.move(rocket, { x: 60, y: 30, z: -30 }, D.t, 0.01);
  tl.move(rocket, { x: -48, y: 26, z: -30 }, D.t + 0.1, 0.01); tl.move(rocket, { x: -10, y: 33, z: -30 }, D.t + 0.2, 2.2, 'inOut'); tl.move(rocket, { x: 18, y: 24, z: -30 }, D.t + 2.4, 2.2, 'inOut'); tl.move(rocket, { x: 58, y: 29, z: -30 }, D.t + 4.6, 2.0, 'inOut');
  D.shout('"Rocks! Rocks everywhere!" cried Zoe.', 2.6); D.sfx('gasp');
  D.shout('"Woof woof woof!" barked Comet. (That means: go left!)', 3.2); D.sfx('bark');
  D.cut([6, 34, 36], [10, 28, -30], 38); D.sfx('boing');
  D.shout('"Left! Right! Up! Down!" shouted Zoe.', 2.4);
  D.shout('Dodge! Duck! Spin!', 1.9); D.sfx('whoosh');
  D.cut([-14, 20, 40], [-2, 30, -30], 36);
  D.shout("\"We're through!\" laughed Zoe.", 2.2); D.sfx('cheer');
  D.narrate('Zoe had never steered so fast in her whole life.');

  D.music('wonder'); D.tl.move(rocket, { x: 30, y: 36, z: -30 }, D.t, 0.01); D.tl.move(rocket, { x: -60, y: 36, z: -30 }, D.t, 0.01);
  D.tl.turn(rocket, { z: 1.25 }, D.t, 0.01); D.tl.move(rocket, { x: -50, y: 30, z: -36 }, D.t + 0.05, 0.01);
  D.cut([-52, 28, 18], [-50, 30, -34], 36); D.tl.move(rocket, { x: -2, y: 31, z: -36 }, D.t + 0.1, 5, 'inOut');
  D.sfx('sparkle'); D.narrate("Suddenly something big, soft and pink floated in front of the rocket.");
  jel.position.set(-14, 31, -36);
  D.cut([-24, 33, -6], [-14, 31, -36], 36); D.tl.move(jel, { x: -4, y: 31 }, D.t, 6, 'inOut'); D.sfx('boing');
  D.shout('"A space jellyfish!" gasped Zoe.', 2.4); D.sfx('gasp');
  D.shout('Blub... blub... Hello, little rocket.', 2.8, 'Jelly'); D.sfx('bloop');
  D.shout("Don't worry. I only look scary. I'm very squishy.", 3.4, 'Jelly');
  D.shout('"Hello, jellyfish!" said Zoe. "Which way is the Moon?"', 3.4);
  D.shout('Blub. Straight on, then right at the big grey rock.', 3.4, 'Jelly');
  D.shout('Thank you! Come and visit us on Earth!', 2.8, 'Zoe');
  D.shout("Blub. I'd love to, but I'm a bit too wobbly for the stairs.", 3.4, 'Jelly'); D.sfx('laughtrack');
  D.narrate('The jellyfish gave a gentle wave with one very long tentacle.');
  D.sfx('whoosh'); D.tl.move(rocket, { x: 60, y: 34, z: -36 }, D.t, 3.0, 'in'); D.tl.move(jel, { x: -14 }, D.t, 3.0);
  D.narrate("The Moon was getting closer. Bigger. Greyer. And a lot craterier.", { gap: 0.2 });

  // =====================================================  CH 7 — THE MOON
  D.chapter('Chapter 6', 'The Moon!', 2.6);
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
  sc([zoe, 'We made it! The Moon!', { anim: 'cheer' }], [comet, 'Woof woof!', { anim: 'jump' }]);
  D.narrate("Zoe took one small step. Then, because gravity was weak, a very big hop.");
  D.walk(zoe, -6, 9, 3.0); D.act(zoe, 'jump', 0.8);
  sc([zoe, 'Whoa! I can jump SO high!', { anim: 'cheer' }], [comet, 'Woof? Woof! Woof woof!', { anim: 'jump' }], [zoe, "Race you to that rock!"]);
  D.go(zoe, 14, 5, 2.4, { kind: 'hop' }); D.go(comet, 16, 6, 2.0, { run: true }); D.wait(2.8);
  sc([zoe, "No fair, you've got four legs!"], [comet, 'Woof.', { face: 'wink' }], [zoe, "Let's explore. Stay close."]);
  D.cut([12, 8, 22], [2, 4, 6], 34);
  D.act(zoe, 'wave', 2); sc([zoe, 'Hello, Moon! Anyone home?', { anim: 'wave' }]);
  D.shout('...home... home... home...', 2.6, 'Echo'); D.sfx('sparkle');
  sc([comet, 'Woof?', { anim: 'sniff' }]); D.act(comet, 'sniff', 1.8); bark(1.8);
  sc([zoe, 'What is it, Comet?']);
  D.go(comet, 17, -2, 2.4, { run: true }); D.go(zoe, 15, -1, 2.6);
  D.cam([2, 8, 24], [10, 4.5, -2], 4, 'inOut');
  sc([comet, 'Woof! Woof!', { anim: 'excited' }], [zoe, "Wait up, I can't hop that fast!"]);
  D.sfx('alien');

  // =====================================================  CH 8 — MEET BLIP
  D.chapter('Chapter 7', 'A Friend on the Moon', 2.8);
  D.music('sad'); D.enter(blip, 17.6, -5.8, 0.5, 0.2); const wBSit = D.open(blip, 'sit'), wBSad = D.open(blip, 'sad');
  D.put(zoe, 10.2, 0.4, 0.95); D.put(comet, 12.6, 2.0, 0.8);
  D.cut([15.5, 5.6, 9], [16.5, 4.0, -4.5], 34);
  D.sfx('alien'); D.act(blip, 'wow', 1.4);
  sc([blip, 'Oh! Hello. You scared me.', { anim: 'wow' }], [zoe, "I'm sorry! I'm Zoe. This is Comet."], [comet, 'Woof!', { anim: 'excited' }]);
  D.yaw(blip, -0.85, 0.2); D.chat(zoe, blip);
  sc([blip, "I'm Blip. I'm from very far away."], [zoe, 'You look sad. Is something wrong?'], [blip, 'My ship is broken. It is missing its star brick.'], [blip, 'Without it, the engine cannot start.']);
  sc([zoe, 'What does a star brick look like?'], [blip, "Yellow. Shiny. Shaped like a star. It's what makes my ship go."], [blip, "It fell off when I landed. I've been waiting here for... a long time."]);
  sc([comet, 'Whimper.', { anim: 'sad' }], [zoe, "Don't be sad. We'll help you find it."], [blip, 'Really? You would do that for a stranger?']);
  sc([zoe, "You're not a stranger anymore. You're Blip.", { anim: 'cheer' }], [blip, '...Thank you. Nobody has ever said that to me.'], [comet, 'Woof!', { anim: 'jump' }]);
  D.close(wBSit); D.close(wBSad); D.act(blip, 'cheer', 2.0);
  sc([zoe, 'Where did you last see it?'], [blip, "It rolled away. I think it went to the crystal cave... or the cheese hill... or the star pond."]);
  sc([zoe, "Three places! We'll check all three."], [comet, 'Woof woof woof!', { anim: 'excited' }], [blip, "I'll wait with my ship. I can't walk very far."]);
  sc([zoe, 'Come on, Comet. Treasure hunt!', { anim: 'cheer' }]);

  // =====================================================  CH 9 — CRYSTAL CAVE
  D.chapter('Chapter 8', 'The Crystal Cave', 2.8);
  D.music('spooky'); D.place(caveSet); D.hide(blip); D.hide(rocket); D.mood({ sunInt: 1.5, hemi: 0.5 });
  D.enter(zoe, -4, 12, 0, 0.2); D.enter(comet, 0, 13, 0, 0.2);
  D.wide([-6, 11, 38], [0, 5, -8], { fov: 36, drift: 6, to: [-2, 9, 30] });
  D.go(zoe, -2, 4, 3.0); D.go(comet, 1, 5, 3.0, { run: true });
  D.narrate('The cave glowed with every colour of the rainbow.', { gap: 0.2 });
  D.frame([zoe, comet], { dist: 22, lookH: 4.4 });
  sc([zoe, 'Wow... look at those crystals!', { anim: 'wow' }], [comet, 'Woof.', { anim: 'sniff' }], [zoe, "It's like a rainbow that got stuck in the ground."]);
  D.shout('Zoe? Zoe? Zoe? ... Zoe?', 2.4, 'Echo'); D.sfx('sparkle');
  sc([zoe, 'Who said that? ...Oh, just the echo.', { face: 'laugh' }], [zoe, "Hello! Is there a star brick in here?"]);
  D.shout('...in here... in here... in here...', 2.6, 'Echo');
  sc([comet, 'Woof?', { anim: 'wow' }], [zoe, "That's an echo, silly. It's just repeating me."], [zoe, "I like pizza. I like cheese. I like—"]);
  D.shout('...cheese... cheese... cheese...', 2.6, 'Echo');
  sc([comet, 'Woof woof!', { anim: 'excited' }], [zoe, "Don't get distracted, Comet. We're searching."]);
  D.go(comet, 4, -4, 2.4, { run: true }); D.go(zoe, 2, -2, 2.4); D.cam([8, 8, 14], [0, 3, -8], 4, 'inOut');
  D.act(comet, 'dig', 2.6); bark(0.4);
  sc([zoe, 'Did you find something?', { anim: 'wow' }]); D.sfx('pop');
  sc([comet, '...(snort)... Woof.', { anim: 'sad' }], [zoe, "A yellow crystal. Not a star brick. Good try, though."]);
  D.go(zoe, -10, -2, 2.4); D.go(comet, -8, -4, 2.2, { run: true }); D.cut([-22, 8, 6], [-12, 3, -6], 34);
  sc([zoe, 'Maybe it rolled in here.'], [zoe, "Hmm. A crystal. Another crystal. And... a green crystal."], [zoe, "Wait. That one's wobbly."]);
  D.sfx('thud'); D.shake(0.8, 0.4); D.act(zoe, 'scared', 1.8); D.act(comet, 'scared', 1.8);
  sc([zoe, 'The cave is shaking!', { anim: 'scared' }], [comet, 'Woof?!', { anim: 'scared' }]);
  D.sfx('rumble', 0, { dur: 2 }); D.shout('...rumble... rumble... CLUNK.', 2.4, 'Cave');
  sc([zoe, 'It was a rock. Just a falling rock.', { anim: 'talk', face: 'laugh' }], [comet, '...', { face: 'wink' }]);
  sc([zoe, "It's not here. Blip's brick isn't in the cave."], [zoe, 'Next stop: the cheese hill!', { anim: 'cheer' }], [comet, 'Woof woof!', { anim: 'jump' }]);

  // =====================================================  CH 10 — CHEESE HILL
  D.chapter('Chapter 9', 'The Cheese Hill', 2.8);
  D.music('playful'); D.place(cheeseSet); D.hide(rocket); D.mood({ sunInt: 2.4, hemi: 0.6 });
  D.enter(zoe, -10, 14, 0, 0.2); D.enter(comet, -5, 15, 0, 0.2);
  D.wide([-14, 12, 38], [4, 6, -10], { fov: 38, drift: 6, to: [-8, 10, 32] });
  D.go(zoe, 0, 7, 3.0); D.go(comet, 5, 8, 3.0, { run: true });
  D.narrate("And there, on the next hill, was the biggest surprise of the whole trip.", { gap: 0.2 });
  D.frame([zoe, comet], { dist: 22, lookH: 4.4 });
  sc([zoe, "Comet. Comet! It's... it's...", { anim: 'wow' }], [zoe, 'IT REALLY IS MADE OF CHEESE!', { anim: 'cheer' }], [comet, 'WOOF WOOF WOOF!', { anim: 'jump' }]);
  D.sfx('tada'); sc([zoe, "I can't believe it. All those stories were true!"]);
  D.sfx('pop'); sc([comet, 'Nom nom nom woof.', { face: 'laugh' }], [zoe, "Comet! We're looking for a star brick, not lunch."], [comet, '...One tiny nibble?'], [zoe, 'Okay. One tiny nibble.', { face: 'wink' }]);
  D.sfx('pop'); D.shout('...nibble... nibble...', 2.2, 'Comet');
  D.put(zoe, 8, -0.5, 1.8); D.put(comet, 10.8, 1.4, 1.8);
  mice.forEach((m, i) => { const [mx, mz] = [[15.2, -2.2], [18, -4.2], [15.6, -6.4], [19, -7.6]][i]; D.show(m); D.put(m, mx, mz, -1.57 + (i % 2) * 0.4, 0.1); });
  D.cut([8, 7, 20], [14, 3, -6], 36); D.sfx('squeak'); D.sfx('squeak', 0.4);
  D.shout('Squeak! Squeak!', 1.6, 'Mouse');
  sc([zoe, 'Oh! You have company, Comet. They have little ears.', { anim: 'wow' }]);
  D.shout("Squeak! Who's nibbling our house?!", 2.8, 'Mouse');
  sc([zoe, "We're so sorry! We didn't know anyone lived here!", { anim: 'scared' }], [comet, 'Whimper. Woof.', { anim: 'sad' }]);
  D.shout("Squeak. It's all right. We forgive you.", 2.8, 'Mouse');
  D.shout('Squeak. But you must pay with a song!', 2.8, 'Mouse'); D.sfx('squeak');
  sc([zoe, 'A song? Um... okay! How about this one?', { anim: 'talk' }]);
  D.music('party'); D.shout('Moon, moon, cheesy moon,', 2.2, 'Zoe'); D.shout('Shining down at night,', 2.0, 'Zoe');
  D.shout('Mouse and dog and girl and moon,', 2.4, 'Zoe'); D.shout('Everything is right!', 2.2, 'Zoe');
  D.actAll([zoe, comet], 'dance', 9, { speed: 8 }); mice.forEach((m, i) => D.tl.pop(m, D.t - 4 + i * 0.4, 0.4, false));
  D.sfx('cheer'); D.shout('Squeak squeak! Hooray!', 2.2, 'Mouse');
  D.music('playful');
  sc([zoe, 'Thank you. Have any of you seen a yellow star brick?'], [comet, 'Woof?', { anim: 'talk' }]);
  D.shout("Squeak. Yes! It rolled past this morning.", 3.0, 'Mouse');
  D.shout('Squeak. Down the hill, towards the glowing pond!', 3.0, 'Mouse');
  sc([zoe, 'The star pond! Thank you so much!', { anim: 'cheer' }], [zoe, "We'll bring you more cheese songs soon."], [comet, 'Woof!', { anim: 'wave' }]);
  D.shout('Squeak squeak. Goodbye!', 1.8, 'Mouse'); mice.forEach((m) => D.hide(m));

  // =====================================================  CH 11 — STAR POND
  D.chapter('Chapter 10', 'The Star Pond', 2.8);
  D.music('lullaby'); D.place(pondSet); D.mood({ sunInt: 1.6, hemi: 0.55 });
  D.enter(zoe, -10, 14, 0, 0.2); D.enter(comet, -5, 15, 0, 0.2);
  D.wide([-12, 13, 38], [0, 3, -4], { fov: 38, drift: 7, to: [-6, 11, 32] });
  D.go(zoe, -4, 7, 3.0); D.go(comet, 0, 8, 3.0);
  D.narrate("At the bottom of the hill lay a pond that sparkled like the night sky.", { gap: 0.2 });
  D.frame([zoe, comet], { dist: 22, lookH: 3.6 });
  sc([zoe, 'Oh. It looks like somebody dropped all the stars in the water.', { anim: 'wow' }], [comet, 'Woof.', { anim: 'sniff' }], [zoe, "It's the most beautiful thing I've ever seen."]);
  D.sfx('sparkle'); sc([zoe, 'I wonder... could the star brick be at the bottom?']);
  sc([comet, 'Woof?', { anim: 'talk' }], [zoe, "No, Comet. Don't jump in!"], [comet, '...', { face: 'wink' }]);
  D.sfx('boing'); D.act(comet, 'jump', 0.8); D.sfx('bloop', 0.6); D.shake(0.4, 0.2); D.wait(1.0);
  sc([zoe, 'COMET!', { anim: 'scared' }]);
  D.act(comet, 'excited', 1.4); sc([comet, 'Woof! Woof! (Splash!)', { anim: 'excited', face: 'laugh' }], [zoe, "You're soaking! Come out!"]);
  D.go(comet, 10, 6, 2.4, { run: true }); D.cam([14, 7, 20], [6, 2, 1], 3.2, 'inOut');
  sc([zoe, "Comet, where are you going? That's not the way out."]);
  D.sfx('bark'); D.act(comet, 'dig', 2.8); D.shout('...dig... dig... dig...', 2.8, 'Comet');
  star.visible = false; D.show(star); star.scale.setScalar(1.3); D.put(star, 11.4, 4.6, 0, 0.3);
  D.tl.pop(star, D.t, 0.5, true); D.sfx('sparkle');
  D.cut([14, 7, 15], [11.4, 2, 4.6], 34); D.tl.turn(star, { y: Math.PI * 4 }, D.t, 3.4, 'out');
  sc([zoe, 'COMET FOUND IT! The star brick!', { anim: 'cheer' }], [comet, 'Woof woof woof woof!', { anim: 'jump' }]);
  D.tl.move(star, { y: 7, x: 11.4 }, D.t - 2.4, 1.0, 'out');
  sc([zoe, "It was buried in the sand by the pond all along."], [zoe, "You're the best treasure hunter in the world!", { anim: 'cheer' }], [comet, 'Woof.', { face: 'laugh' }]);
  sc([zoe, 'Now to bring it to Blip. Hurry!']);
  D.tl.move(star, { y: 4.6 }, D.t, 0.8, 'in'); D.hide(star, 1.0);

  // =====================================================  CH 12 — FIXED!
  D.chapter('Chapter 11', 'Home Again', 2.8);
  D.music('triumph'); D.place(landing); D.show(rocket); D.mood(NIGHT); D.hide(comet); D.hide(zoe);
  D.enter(blip, 17.6, -5.0, 0.5, 0.2); const wB2 = [D.open(blip, 'sad'), D.open(blip, 'sit')];
  D.enter(zoe, 6, 8, 3.5, 0.2); D.enter(comet, 2, 9, 3.4, 0.2);
  D.wide([2, 10, 34], [14, 4, -6], { fov: 36 });
  D.go(zoe, 12.6, 0.6, 2.6, { run: true }); D.go(comet, 10.4, 2.4, 2.2, { run: true });
  D.shout('Blip! BLIP!', 1.8, 'Zoe');
  D.act(blip, 'wow', 1.8); D.sfx('alien');
  sc([blip, 'Zoe? Comet? You came back!', { anim: 'wow' }]);
  D.cut([12, 6, 12], [16, 4, -3], 34);
  sc([zoe, 'We found it! Look!', { anim: 'cheer' }], [blip, '...My star brick?! You found it?!', { anim: 'cheer', face: 'wow' }], [zoe, 'Comet did. He dug it out of the pond.'], [comet, 'Woof.', { face: 'laugh' }]);
  sc([blip, 'Thank you. Thank you. Thank you!', { anim: 'cheer' }], [blip, "I don't know how to say how happy I am."], [zoe, "Let's put it back first."]);
  const starS = star; D.put(starS, 21, -6, 0, 6.5); D.show(starS); D.tl.pop(starS, D.t, 0.4, false);
  D.cut([12, 7, 6], [20, 5, -7], 34);
  D.tl.move(starS, { y: 4.6 }, D.t, 1.2, 'in'); D.tl.turn(starS, { x: -Math.PI / 2 }, D.t, 1.2, 'inOut');
  D.wait(1.4); wB2.forEach((w) => D.close(w)); D.sfx('click'); D.sfx('tada');
  D.tl.tween(lightMat, null, { emissiveIntensity: 2.2 }, D.t, 0.6, 'out'); D.tl.turn(saucer, { z: 0 }, D.t, 0.8, 'outBack'); D.sfx('beep', 0.3);
  const cf = conf(21, 6, -7, 12); D.fn(5, (u, lt) => cf.userData.update(lt)); D.sfx('cheer');
  sc([blip, 'IT WORKS! The lights are on!', { anim: 'cheer' }], [zoe, "You did it! Well, we did it!", { anim: 'cheer' }], [comet, 'Woof woof woof!', { anim: 'jump' }]);
  D.cam([9, 6.5, 6], [20, 5, -7], 2.8, 'inOut');
  sc([blip, "I'll never forget you. Never."], [zoe, "We'll never forget you either, Blip."]);
  sc([blip, 'Here. A gift from my planet.'], [zoe, "It's a... little blue stone?"], [blip, 'When you hold it up to the Moon, I will see you.']);
  D.sfx('sparkle'); sc([zoe, "Oh, Blip. Thank you."], [comet, 'Whimper.', { anim: 'sad' }], [blip, "Don't worry, Comet. I'll miss you most of all."]);
  D.act(zoe, 'wave', 3.6); D.act(comet, 'excited', 3.6);
  sc([blip, 'Goodbye, my friends!', { anim: 'wave' }], [zoe, "Goodbye, Blip! Safe travels!", { anim: 'wave' }]);
  D.go(blip, 21.4, -5.8, 0.7); D.wait(0.8); D.hide(blip); D.sfx('click');
  D.tl.move(saucer, { y: 0.2 }, D.t, 0.01).move(saucer, { y: 2 }, D.t + 0.1, 0.6, 'out').move(saucer, { x: 120, y: 80, z: -70 }, D.t + 0.7, 3.2, 'inCubic');
  D.tl.turn(saucer, { y: Math.PI * 6 }, D.t + 0.1, 3.8, 'in'); D.sfx('zoom', 0.7);
  D.tl.hide(starS, D.t); // its on the saucer's pedestal; out of the shot
  D.cam([6, 9, 22], [30, 12, -20], 3.8, 'inOut'); D.narrate('And Blip zoomed away into the stars.', { gap: 0.2 });
  sc([zoe, 'Best. Adventure. Ever!', { anim: 'cheer' }], [comet, 'Woof!', { anim: 'jump' }]);

  // =====================================================  CH 13 — HOME
  D.chapter('Chapter 12', 'Back Home', 2.6);
  D.music('cozy'); D.mood({ ...DUSK, sky: 0x1a1f45, dur: 0 });
  sc();
  D.hide(comet); D.hide(zoe);
  D.wide([-14, 8, 34], [0, 5, 0], { fov: 36 });
  D.tl.hide(landing, D.t); D.place(bedroom); D.mood({ sky: 0x0a1228, sun: 0x8fa8ff, sunInt: 0.5, sunPos: [20, 40, 30], hemi: 0.35, env: 0.25, exposure: 1.2 });
  D.hide(rocket); D.enter(zoe, 0, 2, 0, 5.2); D.open(zoe, 'sit'); D.enter(comet, 5, 3, 0.4, 0.2);
  D.cut([-4, 10, 30], [2, 6, -2], 34); D.cam([2, 9, 26], [3, 5, -2], 6, 'inOut');
  D.narrate('That night, back in her own cosy bed, Zoe held her little blue stone.', { gap: 0.2 });
  sc([zoe, "Goodnight, Comet. Today was a big day."], [comet, 'Woof.', { anim: 'talk' }], [zoe, 'Do you think Blip is home yet?'], [comet, 'Woof woof.', { anim: 'talk' }], [zoe, "Yes. I think so too."]);
  D.frame([zoe], { dist: 20, lookH: 5.4 });
  sc([zoe, "The Moon's bigger than I thought. And so is the sky."], [zoe, "And I'm going to explore every bit of it."], [comet, '...Snore.', { face: 'wink' }]);
  D.sfx('sparkle'); D.narrate("Far, far away, a tiny light blinked on the Moon. Once. Twice. Three times.");
  D.shout('...blink... blink... blink...', 3.0, 'Moon'); D.sfx('ding'); D.sfx('ding', 0.9); D.sfx('ding', 1.8);
  sc([zoe, 'Goodnight, Blip.', { anim: null }]);
  D.music('lullaby'); D.cam([-10, 14, 40], [4, 8, -4], 6, 'inOut', 38);
  D.narrate('And so, Zoe, Comet and a very sleepy moon all drifted off to dream.');
  D.chapter('The End', 'Thanks for watching!', 4.0);
  D.music(null); D.end(0.5);
}
