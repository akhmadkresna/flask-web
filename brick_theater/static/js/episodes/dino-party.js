// Episode 3 — Rex Wants to Party
import * as THREE from 'three';
import * as B from '../bricks.js';
const { C } = B;

function bunting(x0, x1, y, z, tl) {
  const g = new THREE.Group(), n = 12, cols = [C.red, C.yellow, C.blue, C.green, C.pink, C.orange];
  const sh = new THREE.Shape(); sh.moveTo(-0.7, 0); sh.lineTo(0.7, 0); sh.lineTo(0, -1.5); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: false });
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, f = B.mesh(geo, cols[i % cols.length], { rough: 0.6 }); f.position.set(x0 + (x1 - x0) * u, y - Math.sin(u * Math.PI) * 1.8 - 0.05, z); g.add(f);
  }
  const line = B.mesh(new THREE.CylinderGeometry(0.04, 0.04, x1 - x0, 6), C.white); line.rotation.z = Math.PI / 2; line.position.set((x0 + x1) / 2, y, z); g.add(line);
  return g;
}

export function build(stage, tl) {
  const scene = stage.scene, add = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); scene.add(o); return o; };
  B.sunLight(stage, { color: 0xfff0d8, intensity: 2.5, pos: [-30, 50, 40] });
  tl.bg.color.set(0x9fd4ff); tl.duration = 58;
  tl.music = { bpm: 124, root: 262, scale: [0, 2, 4, 7, 9], chords: [[0, 2, 3], [1, 3, 4], [2, 4, 0], [1, 3, 0]], arp: [0, 2, 1, 3, 2, 1, 0, 2], lead: 'square', hatAll: true, melody: [4, null, 3, null, 2, 3, 4, null, 2, null, 1, null, 2, 3, 2, null] };
  tl.voices = { Mia: '#ff9ac8', Leo: '#8fc3ff', Dee: '#c9a0ff', Rex: '#8ff08a' };

  // ---------- world ----------
  add(B.baseplate(130, 80, C.lime), 0, 0, -8);
  const path = B.mesh(B.rbox(130, 0.3, 10, 0.05), C.tan, { rough: 0.9, cast: false }); add(path, 0, 0.15, 3);
  for (const [x, z, s, r] of [[-40, -20, 1.5, 0], [-30, -26, 1.3, 1], [-20, -24, 1.6, 0], [-8, -28, 1.2, 1], [8, -27, 1.5, 0], [22, -26, 1.3, 1], [34, -22, 1.6, 0], [44, -16, 1.4, 1], [-48, -10, 1.4, 1], [52, -4, 1.5, 0], [-52, 4, 1.3, 0], [30, -34, 1.7, 1], [-14, -36, 1.8, 0]]) add(B.tree(s, { round: !!r }), x, 0, z);
  for (let i = 0; i < 40; i++) add(B.flower([C.pink, C.yellow, C.white, C.orange, C.purple][i % 5]), -50 + ((i * 53) % 100), 0.1, -14 + ((i * 29) % 36)).visible = ((i * 53) % 100) > 6 || true;
  // pole + bunting + banner
  for (const x of [-20, 20]) add(B.mesh(B.cyl(0.25, 0.3, 12, 10), C.brown), x, 6, -8);
  add(bunting(-20, 20, 11.6, -8), 0, 0, 0); add(bunting(-20, 20, 9.2, -7.9), 0, 0, 0);
  add(B.sign('PARTY TIME!', 16, 3.2, { bg: '#7b3fb5', fg: '#f7d117' }), 0, 14.6, -8.4);
  // DJ booth
  const booth = new THREE.Group();
  booth.add(B.at(B.mesh(B.rbox(10, 3.4, 3.4, 0.2), C.black), 0, 1.7, 0));
  const plat = [-2.2, 2.2].map((x) => { const d = B.mesh(B.cyl(1.4, 1.4, 0.2, 28), C.dark); d.position.set(x, 3.5, 0.2); booth.add(d); const l = B.mesh(B.cyl(0.4, 0.4, 0.22, 14), C.red); l.position.set(0.7, 0.01, 0); d.add(l); return d; });
  const spk = [-8, 8].map((x) => { const sp = new THREE.Group(); sp.add(B.at(B.mesh(B.rbox(3.4, 6, 2.6, 0.25), C.black), 0, 3, 0)); const wf = B.mesh(B.cyl(1.0, 1.0, 0.3, 24), C.dark); wf.rotation.x = Math.PI / 2; wf.position.set(0, 2.2, 1.35); sp.add(wf); const tw = B.mesh(B.cyl(0.5, 0.5, 0.3, 18), C.gray); tw.rotation.x = Math.PI / 2; tw.position.set(0, 4.6, 1.35); sp.add(tw); sp.position.set(x, 0, 0); booth.add(sp); return wf; });
  add(booth, 0, 0, -9);
  tl.fn(0, tl.duration, (u, lt) => { plat.forEach((d, i) => (d.rotation.y = lt * (i ? 2.6 : -2.2))); spk.forEach((w, i) => w.scale.set(1 + Math.max(0, Math.sin(lt * 8 + i)) * 0.14, 1, 1 + Math.max(0, Math.sin(lt * 8 + i)) * 0.14)); });
  // party table + cake
  const table = new THREE.Group();
  table.add(B.at(B.mesh(B.rbox(12, 0.5, 4, 0.1), C.white), 0, 3.2, 0));
  for (const sx of [-5, 5]) for (const sz of [-1.4, 1.4]) table.add(B.at(B.mesh(B.cyl(0.25, 0.25, 3, 8), C.brown), sx, 1.6, sz));
  const cake = new THREE.Group(); cake.add(B.at(B.mesh(B.cyl(1.7, 1.7, 1.2, 28), C.pink), 0, 4.1, 0)); cake.add(B.at(B.mesh(B.cyl(1.1, 1.1, 1.0, 28), C.white), 0, 5.2, 0));
  for (let i = 0; i < 3; i++) { cake.add(B.at(B.mesh(B.cyl(0.07, 0.07, 0.8, 6), C.blue), (i - 1) * 0.45, 6.1, 0)); cake.add(B.at(B.mesh(new THREE.SphereGeometry(0.14, 8, 6), C.yellow, { emissive: 0xffc400, glow: 1 }), (i - 1) * 0.45, 6.6, 0)); }
  table.add(cake);
  for (const x of [-3.8, 3.8]) table.add(B.at(B.mesh(B.cyl(1, 0.7, 0.8, 18), x < 0 ? C.red : C.blue), x, 3.9, 0));
  add(table, -17, 0.3, 1);
  for (const [x, z] of [[-36, -4], [34, 2], [40, -8]]) add(B.mesh(B.rbox(2, 2, 2, 0.2), C.red), x, 1, z);

  // ---------- cast ----------
  const dee = B.minifig({ torso: C.purple, legs: C.black, arms: C.purple, hair: { style: 'short', color: 0x1b1b1b }, face: 'smile', print: (x) => { x.fillStyle = '#f7d117'; x.font = 'bold 40px sans-serif'; x.fillText('DJ', 40, 70); } });
  add(dee, 0, 0, -6.6); tl.cast(dee, 'Dee');
  const mia = B.minifig({ torso: C.pink, legs: C.blue, arms: C.pink, hair: { style: 'pony', color: 0xb5651d }, hat: 'party', face: 'smile' });
  add(mia, -7, 0.3, 8); tl.cast(mia, 'Mia');
  const leo = B.minifig({ torso: C.blue, legs: C.dark, arms: C.blue, hat: 'cap', face: 'smile', scale: 0.85 });
  add(leo, 7, 0.3, 7); tl.cast(leo, 'Leo');
  const rex = B.trex({ scale: 0.9 }); add(rex, -85, 0.2, -1); rex.rotation.y = Math.PI / 2; tl.cast(rex, 'Rex');
  const hat = B.mesh(new THREE.ConeGeometry(1.6, 4, 24), C.purple); hat.position.set(0, 3.0, 0.6); hat.rotation.x = 0.12; hat.scale.setScalar(0.75); rex.userData.rig.head.add(hat);
  const pom = B.mesh(new THREE.SphereGeometry(0.4, 10, 8), C.yellow); pom.position.set(0, 2.2, 0); hat.add(pom); pom.position.y = 2;
  for (let i = 0; i < 3; i++) { const st = B.mesh(B.cyl(1.55 - i * 0.45, 1.6 - i * 0.45, 0.2, 20), C.yellow); st.position.y = -1.2 + i * 1.1; hat.add(st); }
  const say = (a, text, s, d) => { tl.say(a.name, text, s, d); tl.act(a, 'talk', s, s + d); };
  const tear = B.mesh(new THREE.SphereGeometry(0.35, 10, 8), 0x7fd0ff, { opacity: 0.8 }); tear.scale.y = 1.4; rex.userData.rig.head.add(tear); tear.position.set(1.8, 1.0, 2.35);

  // balloons (hidden until the party starts)
  const balloons = [];
  [C.red, C.yellow, C.blue, C.green, C.pink, C.orange, C.purple, C.teal].forEach((c, i) => { const b = B.balloon(c); const a = (i / 8) * Math.PI * 2; add(b, Math.cos(a) * 14, 0, Math.sin(a) * 4 - 1); balloons.push(b); b.visible = false; });

  // ---------- story ----------
  tl.say('', 'Episode 3 · Rex Wants to Party', 0.4, 3.0);
  tl.cut([0, 12, 46], [0, 6, 0], 0, 36).cam([0, 9, 36], [0, 6, -1], 0.05, 5.5, 'inOut');
  tl.act(mia, 'dance', 0.5, 8.5, { speed: 8 }); tl.act(leo, 'dance', 0.5, 8.5, { speed: 9 }); tl.act(dee, 'dance', 0.5, 8.9, { speed: 7 });
  say(mia, 'This is the BEST party ever!', 3.8, 2.8);
  tl.walk(mia, -7, 8, 0.1, 0.01);
  say(leo, 'Dee, play my favourite song!', 6.8, 2.4);
  tl.sfx('cheer', 3.0);
  // stomp...
  for (const t of [9.2, 9.9, 10.6]) { tl.sfx('stomp', t, { vol: 0.5 + (t - 9.2) * 0.4 }); tl.shake(t, 0.45, 0.25 + (t - 9.2) * 0.3); }
  tl.act(mia, 'wow', 9.2, 11.2); tl.act(leo, 'wow', 9.2, 11.2); tl.act(dee, 'wow', 9.2, 11.2);
  tl.cam([-4, 8, 34], [-14, 8, -2], 9.0, 2.2, 'inOut');
  tl.lookAt(mia, -30, 0, 9.4, 0.3); tl.lookAt(leo, -30, 0, 9.4, 0.3);
  // Rex appears from the left
  tl.walk(rex, -50, -1, 8.0, 0.01);
  const stomps = []; for (let t = 9.2; t < 19.5; t += 0.75) stomps.push(t);
  tl.act(rex, 'walk', 9.2, 19.8); tl.move(rex, { x: -22 }, 9.2, 4.5, 'linear');
  tl.sfx('roar', 12.6); tl.act(rex, 'roar', 12.6, 14.0);
  tl.shake(12.6, 1.4, 0.35);
  tl.act(mia, 'scared', 12.7, 14.6); tl.act(leo, 'scared', 12.7, 14.6); tl.act(dee, 'scared', 12.7, 14.6);
  tl.sfx('gasp', 12.7);
  tl.cam([-8, 9, 32], [-16, 8, 0], 11.3, 2.4, 'inOut');
  say(mia, 'AAAH! A DINOSAUR!', 13.0, 1.8);
  // kids flee behind the trees on the right
  tl.walk(mia, 24, -14, 14.2, 3.6, { run: true }); tl.walk(leo, 30, -10, 14.0, 4.2, { run: true });
  tl.walk(dee, 6, -13, 14.3, 1.2, { run: true });
  tl.move(rex, { x: -6 }, 13.7, 5.2, 'linear');
  stomps.filter((t) => t > 13.5 && t < 19).forEach((t) => { tl.sfx('stomp', t, { vol: 0.6 }); tl.shake(t, 0.35, 0.2); });
  stomps.filter((t) => t >= 11 && t <= 13.5).forEach((t) => tl.sfx('stomp', t, { vol: 0.55 }));
  tl.cam([-2, 10, 36], [-6, 7, -1], 13.7, 5.4, 'inOut');
  // Rex reaches the party and... sits down sadly
  tl.act(rex, 'sad', 19.4, 32.5); tl.face(rex, 0.5, 19.0, 0.6);
  tl.cam([8, 8, 30], [-4, 8, -1], 19.2, 2.5, 'inOut');
  tl.step(tear, 'visible', false, 0).show(tear, 20.2);
  tl.move(tear, { y: -1.8 }, 20.2, 1.6, 'in');
  say(rex, '...Rawr? Can I come to your party?', 20.4, 3.0);
  tl.sfx('whoosh', 23.2, { dur: 0.3 });
  // Mia comes back
  tl.walk(mia, 12, 8, 24.0, 3.0); tl.lookAt(mia, -6, 0, 27.2, 0.3);
  tl.cam([14, 6, 22], [0, 7, 0], 24.5, 3.0, 'inOut');
  say(mia, "Wait... he isn't scary. He's just shy!", 24.4, 3.2);
  tl.walk(leo, 14, 10, 24.8, 2.8);
  say(leo, 'Rex wants to dance!', 28.0, 1.8);
  tl.walk(dee, 3, -6.6, 25.0, 3.0);
  say(dee, "Then let's turn it UP!", 29.4, 2.0);
  // party hat for Rex
  tl.walk(mia, -2, 6, 29.4, 1.8);
  hat.visible = false; tl.pop(hat, 31.2, 0.5, false); tl.sfx('ding', 31.2); tl.sfx('sparkle', 31.2);
  say(mia, 'A party hat for you!', 30.2, 1.8);
  tl.cam([4, 8, 28], [-4, 9, 0], 29.8, 2.4, 'inOut');
  tl.hide(tear, 31.0);
  // PARTY!
  const conf = B.confetti({ origin: new THREE.Vector3(-2, 8, 2), spread: 12, up: 18, life: 5.5, seed: 21 }); scene.add(conf); conf.visible = false;
  tl.fn(32.4, 6, (u, lt) => conf.userData.update(lt)); tl.sfx('tada', 32.4).sfx('cheer', 32.4);
  tl.sky(0x9fd4ff, 0, 1).sky(0xffc9a0, 32.4, 8);
  tl.act(rex, 'dance', 32.5, 52.5); tl.act(mia, 'dance', 32.6, 52.5, { speed: 9 }); tl.act(leo, 'dance', 32.6, 52.5, { speed: 10 }); tl.act(dee, 'dance', 32.6, 52.5, { speed: 8 });
  tl.sfx('roar', 32.6, { vol: 0.5 });
  balloons.forEach((b, i) => { tl.show(b, 32.4); tl.move(b, { y: 60 }, 32.6 + i * 0.25, 9, 'in'); });
  tl.fn(32.4, 20, (u, lt) => balloons.forEach((b, i) => { if (lt > 0) b.rotation.z = Math.sin(lt * 1.5 + i) * 0.12; }));
  tl.walk(mia, -9, 6, 32.5, 0.5); tl.walk(leo, 8, 8, 32.5, 0.5); tl.act(leo, 'dance', 0, 0);
  tl.cam([14, 10, 34], [-3, 8, 0], 32.4, 5, 'inOut');
  tl.cam([-16, 7, 30], [-3, 9, 0], 37.4, 6, 'inOut', 40);
  say(rex, 'Best party EVER! Rawr!', 38.0, 2.6);
  tl.cam([0, 14, 44], [-2, 9, 0], 43.4, 5, 'inOut', 36);
  say(mia, 'Everyone is welcome at our party!', 45.0, 3.2);
  const conf2 = B.confetti({ origin: new THREE.Vector3(-2, 8, 2), spread: 14, up: 20, life: 5.5, seed: 33 }); scene.add(conf2); conf2.visible = false;
  tl.fn(48.4, 6, (u, lt) => conf2.userData.update(lt)); tl.sfx('tada', 48.4).sfx('cheer', 48.4);
  tl.act(rex, 'roar', 48.4, 49.6); tl.sfx('roar', 48.4, { vol: 0.5 });
  tl.cam([0, 10, 38], [-2, 9, 0], 48.4, 6, 'inOut');
  tl.say('', 'The End', 54.0, 3.6);
}
