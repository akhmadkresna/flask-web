// Episode 2 — Zoe, Comet and the Missing Star Brick
import * as THREE from 'three';
import * as B from '../bricks.js';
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
  const scene = stage.scene, add = (o, x = 0, y = 0, z = 0, p = scene) => { o.position.set(x, y, z); p.add(o); return o; };
  B.sunLight(stage, { color: 0xffb070, intensity: 2.4, pos: [-40, 26, 30], hemi: 0.5, env: 0.5 });
  tl.bg.color.set(0xffc48c); tl.duration = 67;
  tl.music = { bpm: 108, root: 196, scale: [0, 2, 3, 5, 7, 8, 10], chords: [[0, 2, 4], [5, 0, 2], [3, 5, 0], [4, 6, 1]], arp: [0, 2, 1, 2, 0, 3, 2, 1], lead: 'triangle', bass2: true };
  tl.voices = { Zoe: '#8fd3ff', Blip: '#9cff8f', Comet: '#ffd54a' };
  scene.fog.near = 120; scene.fog.far = 330;

  // ================= groups for each place =================
  const yard = new THREE.Group(), space = new THREE.Group(), moon = new THREE.Group(); scene.add(yard, space, moon);
  space.visible = false; moon.visible = false;

  // ---- backyard at dusk ----
  yard.add(B.baseplate(110, 80, C.green));
  add(B.plate(18, 18, C.gray), 0, 0, -4, yard);
  add(B.sign('LAUNCH PAD', 7, 1.4, { bg: '#23282e', fg: '#f7d117' }), -12, 3.2, -8, yard).rotation.y = 0.2;
  const hs = B.house({ w: 14, d: 9, floors: 2, color: C.tan, roof: C.red }); add(hs, -28, 0, -30, yard);
  for (const [x, z, s] of [[24, -24, 1.3], [36, -10, 1.1], [-44, -14, 1.2], [14, -34, 1.5], [48, -26, 1.3]]) add(B.tree(s), x, 0, z, yard);
  add(B.fence(24), -30, 0, 22, yard);
  for (let i = 0; i < 18; i++) add(B.flower([C.pink, C.yellow, C.white, C.orange][i % 4]), -34 + ((i * 29) % 70), 0.1, 14 + ((i * 11) % 6), yard);
  const lamp1 = add(B.lamp(), 14, 0, 6, yard), lamp2 = add(B.lamp(), -16, 0, 8, yard);

  // ---- space ----
  const stars = B.starfield(700); stars.material.fog = false; stars.material.size = 2.2; space.add(stars);
  const earth = new THREE.Mesh(new THREE.SphereGeometry(40, 48, 32), new THREE.MeshStandardMaterial({ map: earthTexture(), roughness: 0.7, emissive: 0x0b2a66, emissiveIntensity: 0.35 }));
  add(earth, 38, -34, -150, space); earth.rotation.z = 0.35;
  const moonBall = B.mesh(new THREE.SphereGeometry(20, 32, 24), C.moon, { rough: 0.9 }); add(moonBall, 70, 22, -90, space);
  for (const [x, y, z, r] of [[-5, 8, 17, 4], [8, -6, 18, 3], [-10, -9, 15, 5]]) { const c = B.mesh(new THREE.SphereGeometry(r, 12, 8), 0x9a9ea6, { rough: 1 }); c.scale.z = 0.25; c.position.set(x, y, z); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(x, y, z).normalize()); moonBall.add(c); }

  // ---- the moon ----
  moon.add(B.baseplate(130, 90, 0xa9adb6));
  const craters = [[-22, 10, 6], [30, -22, 7], [-34, -20, 8], [40, 12, 5], [6, -34, 6]];
  for (const [x, z, r] of craters) { const c = B.mesh(new THREE.TorusGeometry(r, 0.9, 10, 32), 0x9ea2aa, { rough: 1 }); c.rotation.x = Math.PI / 2; add(c, x, 0.4, z, moon); const d = B.mesh(B.cyl(r, r, 0.1, 32), 0x8a8e96, { rough: 1, cast: false }); add(d, x, 0.22, z, moon); }
  const rng = B.mulberry(9);
  for (let i = 0; i < 22; i++) { const s = 0.8 + rng() * 2.2, r = B.mesh(B.rbox(s * 1.4, s, s * 1.2, 0.3), 0x8c9099, { rough: 1 }); add(r, -50 + rng() * 100, s / 2, -36 + rng() * 40, moon).rotation.set(rng(), rng() * 3, rng()); }
  const flag = new THREE.Group(); flag.add(B.mesh(B.cyl(0.12, 0.12, 7, 8), C.white)).position.y = 3.5; flag.add(B.at(B.mesh(B.rbox(3.2, 2, 0.15, 0.05), C.red), 1.7, 6, 0)); add(flag, -9, 0, -10, moon);

  // saucer (Blip's ship)
  const lightMat = new THREE.MeshStandardMaterial({ color: 0x555a66, emissive: 0x44ffcc, emissiveIntensity: 0.0, roughness: 0.3 });
  const saucer = new THREE.Group();
  const disc = B.mesh(new THREE.SphereGeometry(4.6, 32, 16), C.teal, { metal: 0.2 }); disc.scale.y = 0.34; disc.position.y = 1.6; saucer.add(disc);
  const dome = B.mesh(new THREE.SphereGeometry(2.3, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), C.sky, { opacity: 0.55, rough: 0.05 }); dome.position.y = 2.2; saucer.add(dome);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, l = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), lightMat); l.position.set(Math.cos(a) * 4.2, 1.45, Math.sin(a) * 4.2); saucer.add(l); }
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + 0.4; const lg = B.mesh(B.cyl(0.25, 0.25, 1.6, 8), C.dark); lg.position.set(Math.cos(a) * 3, 0.8, Math.sin(a) * 3); saucer.add(lg); }
  const ped = B.mesh(B.rbox(1.8, 0.9, 1.8, 0.2), C.dark); ped.position.set(0, 3.7, 3.0); saucer.add(ped);
  const slot = new THREE.Mesh(new THREE.ShapeGeometry(starBrick().geometry.parameters.shapes), new THREE.MeshBasicMaterial({ color: 0x07090c })); slot.scale.setScalar(0.55); slot.rotation.x = -Math.PI / 2; slot.position.set(0, 4.17, 3.0); saucer.add(slot);
  add(saucer, 21, 0.2, -9, moon); saucer.rotation.z = 0.14;

  // ================= actors =================
  const rocket = B.rocket(); add(rocket, 0, -0.85, -4); scene.add(rocket); tl.cast(rocket);
  const zoe = B.minifig({ torso: C.white, legs: C.white, arms: C.white, helmet: true, backpack: 'space', hair: { style: 'long', color: 0x5a3417 }, face: 'smile',
    print: (x) => { x.fillStyle = '#d01012'; x.fillRect(30, 34, 22, 14); x.fillStyle = '#0a5ac2'; x.fillRect(64, 34, 22, 14); x.fillStyle = '#f7d117'; x.beginPath(); x.arc(64, 90, 8, 0, 7); x.fill(); } });
  add(zoe, -24, 0.18, 12); tl.cast(zoe, 'Zoe');
  const comet = B.dog({ color: C.white, ear: C.dark, scale: 0.95 }); add(comet, -28, 0.18, 13); comet.rotation.y = 1.4; tl.cast(comet, 'Comet');
  const blip = B.minifig({ torso: C.purple, legs: C.teal, arms: C.purple, hat: 'antenna', skin: 0x7ed957, face: 'sad' });
  add(blip, 17, 0.2, -5); blip.rotation.y = 0.5; tl.cast(blip, 'Blip'); blip.userData.defaultFace = 'smile';
  const star = starBrick(); add(star, 10, 0.2, -11, moon); star.scale.setScalar(1.3);
  const say = (a, text, s, d) => { tl.say(a.name, text, s, d); tl.act(a, 'talk', s, s + d); };

  // groups hold zoe/comet/blip: move them into the right scene via visibility steps
  moon.add(blip); blip.position.set(17, 0.2, -5);
  // Zoe/Comet live in `scene` (shared); show/hide them explicitly.

  // ================= story =================
  // --- ACT 1: build the rocket (0 - 17) ---
  tl.say('', 'Episode 2 · Zoe, Comet and the Missing Star Brick', 0.4, 3.4);
  tl.cut([-48, 18, 56], [-4, 7, -4], 0, 38).cam([-34, 11, 40], [-2, 7, -4], 0.05, 4.4, 'inOut', 35);
  const tw = rocket.userData.parts; // 0-4 body, 5 window, 6 ring, 7-9 fins, 10 nozzle
  const order = [10, 7, 8, 9, 0, 1, 2, 3, 5, 6, 4];
  rocket.visible = true; order.forEach((idx, i) => tl.pop(tw[idx], 4.6 + i * 0.42, 0.4, false));
  order.forEach((idx, i) => tl.sfx(i % 2 ? 'click' : 'pop', 4.6 + i * 0.42));
  tl.walk(zoe, -8, 7, 1.0, 3.2); tl.walk(comet, -12, 8.4, 1.2, 3.2, { run: true });
  tl.lookAt(zoe, 0, -4, 4.3, 0.3);
  say(zoe, "Today I'm building a rocket!", 4.2, 3.0);
  tl.act(comet, 'excited', 4.6, 9.6);
  tl.cam([-22, 9, 36], [-2, 8, -4], 4.6, 5.5, 'inOut');
  tl.act(zoe, 'cheer', 9.4, 10.8); tl.sfx('tada', 9.4);
  say(zoe, 'Ready, Comet? To the Moon!', 10.4, 2.6);
  tl.sfx('bark', 11.2).sfx('bark', 11.6);
  tl.walk(zoe, 1.5, 3, 12.0, 1.7); tl.walk(comet, -1.2, 3.6, 12.0, 1.7, { run: true });
  tl.act(zoe, 'jump', 13.9, 14.4); tl.act(comet, 'jump', 14.0, 14.5);
  tl.hide(zoe, 14.45).hide(comet, 14.5); tl.sfx('click', 14.45);
  tl.cam([-16, 12, 30], [0, 9, -4], 10.6, 3.8, 'inOut');
  // sunset to night
  tl.sky(0x3a2f66, 14.5, 3.5).sky(0x02030a, 18, 3);
  tl.tween(stage.sun, 'color', { r: 1, g: 1, b: 1 }, 17, 3.5, 'inOut').tween(stage.sun, null, { intensity: 3.0 }, 17, 3.5, 'inOut');

  // --- countdown + lift-off (14.5 - 21) ---
  for (const [n, t] of [['3', 14.9], ['2', 15.9], ['1', 16.9]]) { tl.say('', n + '…', t, 0.95); tl.sfx('beep', t); }
  tl.say('', 'BLAST OFF!', 17.9, 1.6);
  tl.cam([-14, 9, 22], [0, 8, -4], 14.5, 3.4, 'inOut');
  tl.step(rocket.userData.flame, 'visible', true, 17.7);
  tl.shake(15.0, 2.7, 0.18).shake(17.7, 3.0, 0.7);
  tl.sfx('rocket', 17.7, { dur: 4 });
  tl.move(rocket, { y: -0.85 }, 17.7, 0.01).move(rocket, { y: 160 }, 17.8, 3.2, 'inCubic');
  tl.cam([-14, 9, 22], [0, 8, -4], 17.8, 0.01).cam([-8, 40, 34], [0, 70, -4], 17.9, 3.0, 'in');

  // --- ACT 2: space flight (21 - 27) ---
  tl.hide(yard, 20.9).show(space, 20.9);
  rocket.rotation.z = 0;
  tl.turn(rocket, { z: -1.25 }, 20.9, 0.01).move(rocket, { x: -60, y: 20, z: -30 }, 20.9, 0.01).move(rocket, { x: 52, y: 38, z: -30 }, 21.0, 6.0, 'linear');
  tl.cut([-4, 20, 46], [-6, 24, -30], 20.9, 36).cam([6, 24, 46], [0, 30, -30], 21.0, 6.0, 'inOut');
  say(zoe, 'Wheee! Look at all the stars!', 21.6, 2.8);
  tl.say('Zoe', 'The Moon is getting closer!', 24.6, 2.2); tl.sfx('whoosh', 21.0, { dur: 3 });
  tl.sfx('sparkle', 22.5);

  // --- ACT 3: the Moon (27 - ...) ---
  tl.move(earth, { x: -55, y: 42, z: -120 }, 27.0, 0.01).size(earth, { x: 0.55, y: 0.55, z: 0.55 }, 27.0, 0.01);
  tl.show(moon, 27.0).hide(moonBall, 27.0).hide(rocket.userData.flame, 30.3);
  tl.turn(rocket, { z: 0 }, 27.0, 0.01).move(rocket, { x: 0, y: 60, z: -6 }, 27.0, 0.01).move(rocket, { y: -0.65 }, 27.1, 3.2, 'out');
  tl.sfx('rocket', 27.0, { dur: 3.2 }).sfx('thud', 30.3);
  tl.sky(0x02030a, 21, 1);
  tl.tween(stage.sun, null, { intensity: 2.6 }, 27, 0.01).tween(stage.hemi, null, { intensity: 0.4 }, 27, 0.01);
  tl.cut([-30, 12, 36], [0, 16, -6], 27.0, 36).cam([-22, 9, 30], [0, 5, -6], 27.1, 3.4, 'out');
  tl.shake(30.2, 0.4, 0.35);
  // Zoe & Comet step out
  tl.move(zoe, { x: 4, y: 0.2, z: 3 }, 30.3, 0.01).show(zoe, 30.4).move(comet, { x: 6.5, y: 0.2, z: 4.5 }, 30.3, 0.01).show(comet, 30.4);
  tl.sfx('pop', 30.4);
  say(zoe, 'We made it! The Moon!', 30.8, 2.2);
  tl.cam([-8, 8, 26], [2, 5, 2], 30.4, 2.6, 'inOut');
  tl.walk(zoe, -6, 9, 33.0, 3.0, { kind: 'hop' }); tl.walk(comet, -2, 8, 33.0, 3.0, { run: true });
  tl.cut([-14, 8, 30], [-3, 5, 8], 33.0);
  say(zoe, 'Whoa! I can jump SO high!', 33.4, 2.4);
  tl.act(zoe, 'cheer', 36.0, 37.0);
  // Comet notices something
  tl.act(comet, 'sniff', 36.0, 37.4); tl.sfx('bark', 37.4);
  tl.walk(comet, 11.5, -2.2, 37.6, 2.6, { run: true });
  tl.walk(zoe, 13.2, -3.6, 37.8, 2.6);
  tl.cam([2, 8, 24], [10, 4.5, -2], 36.5, 3.6, 'inOut');
  say(zoe, 'What is it, Comet?', 37.6, 1.8);

  // --- meet Blip (40 - 52) ---
  tl.cut([15.5, 5.6, 9], [16.5, 4.0, -4.5], 40.4, 34);
  tl.act(blip, 'sit', 0, 41.8); tl.act(blip, 'sad', 0, 50);
  tl.act(comet, 'excited', 40.4, 44);
  tl.sfx('alien', 40.8);
  tl.act(blip, 'wow', 41.0, 42.2);
  tl.face(zoe, 0.85, 40.3, 0.01); tl.face(blip, -0.85, 40.3, 0.01);
  tl.walk(comet, 10.2, -7.2, 40.3, 0.01); tl.face(comet, 0.6, 40.4, 0.01);
  say(blip, "Hello... I'm Blip. My ship is missing its star brick.", 41.6, 3.8);
  say(blip, "Now I can't fly home.", 45.5, 2.0);
  tl.cam([13.5, 5.8, 9.5], [17, 4.2, -4.8], 41.0, 6, 'inOut');
  say(zoe, "Don't worry, Blip. We'll help you!", 47.7, 2.6);
  tl.act(zoe, 'point', 49.0, 50.2);
  // Comet digs
  tl.cut([14, 6, 10], [11.5, 3, -8], 50.4, 36);
  tl.walk(comet, 10, -9.5, 50.4, 0.9, { run: true });
  tl.act(comet, 'dig', 51.4, 54.6); tl.sfx('bark', 51.2);
  star.visible = false; tl.pop(star, 54.6, 0.4);
  tl.sfx('sparkle', 54.6);
  say(zoe, 'Comet found it!', 54.8, 1.8);
  tl.move(star, { y: 7 }, 55.0, 1.0, 'out').turn(star, { y: Math.PI * 4 }, 54.6, 3.0, 'out');
  tl.cam([9, 8, 10], [14, 5, -8], 55.0, 2.0, 'inOut');
  tl.turn(star, { x: -Math.PI / 2 }, 56.2, 1.4, 'inOut').move(star, { x: 21, y: 8.5, z: -6.0 }, 56.0, 1.2, 'inOut').move(star, { y: 4.6, z: -6 }, 57.2, 0.7, 'in');
  star.rotation.y = 0;
  tl.cam([13, 7, 7], [21, 5, -8], 57.0, 0.9, 'inOut');

  // ---- fix & goodbye (58 - 67) ----
  tl.tween(lightMat, null, { emissiveIntensity: 2.2 }, 57.9, 0.6, 'out').turn(saucer, { z: 0 }, 57.9, 0.8, 'outBack');
  tl.sfx('tada', 57.9).sfx('beep', 58.2);
  tl.act(blip, 'cheer', 58.0, 60.4);
  tl.say('Blip', 'You did it! Thank you, friends!', 58.2, 2.6);
  const conf = B.confetti({ origin: new THREE.Vector3(21, 6, -7), spread: 8, up: 14, life: 4, seed: 12 }); moon.add(conf); conf.visible = false;
  tl.fn(57.9, 5, (u, lt) => conf.userData.update(lt)); tl.sfx('cheer', 58.0);
  tl.cam([9, 6.5, 6], [20, 5, -7], 58.0, 2.8, 'inOut');
  tl.act(zoe, 'wave', 60.4, 66); tl.act(comet, 'excited', 60.4, 66);
  tl.walk(blip, 21.4, -5.8, 60.4, 0.7); tl.hide(blip, 61.2); tl.sfx('click', 61.2);
  tl.move(saucer, { y: 0.2 }, 61.0, 0.01).move(saucer, { y: 2 }, 61.1, 0.6, 'out').move(saucer, { x: 90, y: 70, z: -60 }, 61.7, 2.8, 'inCubic');
  tl.turn(saucer, { y: Math.PI * 6 }, 61.1, 3.4, 'in');
  tl.sfx('zoom', 62.4);
  // the star brick rides on the saucer once it has landed in its slot
  const flat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), off = new THREE.Vector3(0, 4.4, 3.0);
  tl.fn(57.9, 12, (u, lt) => { if (lt < 0) return; star.position.copy(off).applyQuaternion(saucer.quaternion).add(saucer.position); star.quaternion.copy(saucer.quaternion).multiply(flat); });
  tl.cam([6, 9, 22], [30, 12, -20], 60.8, 3.6, 'inOut');
  say(zoe, 'Best. Adventure. Ever!', 63.4, 2.4);
  tl.cam([-4, 7, 22], [4, 11, -10], 64.5, 2.5, 'inOut');
  tl.say('', 'The End', 65.8, 1.2);
}
