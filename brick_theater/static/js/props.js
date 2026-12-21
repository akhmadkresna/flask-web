// Extra set pieces shared by the episodes: rooms, kitchen, market, festival, space and jungle props.
import * as THREE from 'three';
import * as B from './bricks.js';
const { C, mesh, rbox, cyl, at, group } = B;
const sph = (r, ws = 16, hs = 12) => new THREE.SphereGeometry(r, ws, hs);

// An open-fronted room (floor + back wall + left wall) so the camera can look in from the front.
export function room({ w = 28, d = 18, h = 13, floor = C.tan, wall = 0xf3e6c8, trim = 0xb88a4a, win = true, winSky = 0xbfe3ff } = {}) {
  const g = new THREE.Group();
  g.add(at(mesh(rbox(w, 0.6, d, 0.1), floor, { cast: false }), 0, -0.3, 0));
  g.add(at(mesh(rbox(w, h, 0.8, 0.1), wall), 0, h / 2, -d / 2));
  g.add(at(mesh(rbox(0.8, h, d, 0.1), wall), -w / 2, h / 2, 0));
  g.add(at(mesh(rbox(w, 0.9, 0.5, 0.05), trim, { cast: false }), 0, 0.45, -d / 2 + 0.55));
  g.add(at(mesh(rbox(0.5, 0.9, d, 0.05), trim, { cast: false }), -w / 2 + 0.55, 0.45, 0));
  if (win) {
    const wx = w * 0.18, wy = h * 0.58;
    g.add(at(mesh(rbox(7.4, 6.4, 0.4, 0.1), C.white), wx, wy, -d / 2 + 0.55));
    g.add(at(mesh(rbox(6.4, 5.4, 0.45, 0.05), winSky, { emissive: winSky, glow: 0.7, rough: 0.1, cast: false }), wx, wy, -d / 2 + 0.6));
    g.add(at(mesh(rbox(0.3, 5.4, 0.5, 0.03), C.white, { cast: false }), wx, wy, -d / 2 + 0.66));
    g.add(at(mesh(rbox(6.4, 0.3, 0.5, 0.03), C.white, { cast: false }), wx, wy, -d / 2 + 0.66));
    g.userData.window = [wx, wy, -d / 2 + 0.6];
  }
  g.userData.size = { w, d, h };
  return g;
}

export function counter(len = 14, top = C.white, base = 0xa8743a) {
  return group(at(mesh(rbox(len, 3.2, 2.6, 0.12), base), 0, 1.6, 0), at(mesh(rbox(len + 0.5, 0.45, 3.0, 0.1), top), 0, 3.4, 0));
}
export function oven() {
  const g = new THREE.Group();
  g.add(at(mesh(rbox(9, 3, 7, 0.2), 0x8d3b2a), 0, 1.5, 0));
  const dome = mesh(new THREE.SphereGeometry(4.4, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), 0xb4472f); dome.scale.set(1, 0.9, 0.85); dome.position.set(0, 3, 0); g.add(dome);
  g.add(at(mesh(rbox(3.4, 2.6, 0.6, 0.15), 0x1a0f0b, { cast: false }), 0, 4.6, 3.1));
  const fire = new THREE.Group(); fire.position.set(0, 3.6, 3.0);
  const fm = new THREE.MeshStandardMaterial({ color: 0xff7a00, emissive: 0xff5a00, emissiveIntensity: 1.6 });
  for (const [x, s] of [[-0.8, 0.8], [0, 1.1], [0.8, 0.7]]) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.55 * s, 1.5 * s, 10), fm); f.position.set(x, 0.7 * s, 0); fire.add(f); }
  g.add(fire); g.add(at(mesh(cyl(0.55, 0.65, 4, 12), 0x6a2a1d), 2.8, 7.4, -1));
  g.userData.fire = fire; g.userData.pose = (t) => fire.children.forEach((f, i) => { f.scale.y = 0.85 + Math.sin(t * 14 + i * 2) * 0.22; });
  return g;
}
export function shelf(w = 10, rows = 2, seed = 3) {
  const g = new THREE.Group(), rng = B.mulberry(seed), cols = [C.red, C.green, C.yellow, C.orange, C.blue];
  for (let r = 0; r < rows; r++) {
    g.add(at(mesh(rbox(w, 0.4, 1.8, 0.06), 0x8a5a2b), 0, r * 3.2, 0));
    for (let i = 0; i < Math.floor(w / 1.8); i++) g.add(at(mesh(cyl(0.6, 0.6, 1.5 + rng(), 14), cols[Math.floor(rng() * cols.length)]), -w / 2 + 1 + i * 1.8, r * 3.2 + 1.1, 0));
  }
  g.add(at(mesh(rbox(0.4, rows * 3.2, 1.8, 0.05), 0x8a5a2b), -w / 2, (rows - 1) * 1.6, 0), at(mesh(rbox(0.4, rows * 3.2, 1.8, 0.05), 0x8a5a2b), w / 2, (rows - 1) * 1.6, 0));
  return g;
}
export function mixingBowl() {
  const g = new THREE.Group();
  const bowl = mesh(new THREE.SphereGeometry(3.6, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), C.white, { rough: 0.25 }); bowl.material = bowl.material.clone(); bowl.material.side = THREE.DoubleSide; bowl.position.y = 3.4; g.add(bowl);
  g.add(at(mesh(cyl(3.65, 3.65, 0.5, 28), C.blue), 0, 3.3, 0));
  const dough = mesh(sph(2.5, 22, 14), C.cream, { rough: 0.8 }); dough.position.y = 3.2; dough.scale.set(1, 0.72, 1); g.add(dough);
  g.userData.dough = dough; return g;
}
export function rollingPin() { const g = new THREE.Group(); g.add(mesh(cyl(0.5, 0.5, 4, 12), 0xd9a45b)).rotation.z = Math.PI / 2; for (const s of [-1, 1]) { const h = mesh(cyl(0.22, 0.22, 1.2, 8), 0xb9803a); h.rotation.z = Math.PI / 2; h.position.x = s * 2.5; g.add(h); } return g; }

export function stall({ awning = C.red, goods = 'tomato', w = 9 } = {}) {
  const g = new THREE.Group();
  g.add(at(mesh(rbox(w, 2.6, 3, 0.12), 0xa8743a), 0, 1.3, 0)); g.add(at(mesh(rbox(w + 0.6, 0.35, 3.4, 0.08), 0xd9a45b), 0, 2.7, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(at(mesh(cyl(0.18, 0.18, 7.2, 8), 0x6a4a2a), sx * (w / 2 + 0.1), 3.6, sz * 1.5));
  const n = 7; for (let i = 0; i < n; i++) { const s = mesh(rbox(w / n + 0.02, 0.3, 4.4, 0.05), i % 2 ? C.white : awning); s.position.set(-w / 2 + (i + 0.5) * w / n, 7.3 - 0.15 * Math.abs(i - 3) * 0, 0); s.rotation.x = 0.16; g.add(s); }
  const rng = B.mulberry(5);
  for (let i = 0; i < 18; i++) {
    const x = -w / 2 + 1 + (i % 9) * ((w - 2) / 8), z = i < 9 ? -0.5 : 0.7;
    if (goods === 'tomato') { const t = mesh(sph(0.55, 12, 8), C.red, { rough: 0.2 }); t.position.set(x, 3.4, z); g.add(t); }
    else if (goods === 'basil') { const l = mesh(sph(0.5, 8, 6), C.green, { rough: 0.7 }); l.scale.set(1, 0.4, 1.3); l.position.set(x, 3.2 + rng() * 0.3, z); g.add(l); }
    else if (goods === 'cheese' && i < 4) { g.add(at(cheeseWheel(0.9 + rng() * 0.3), -w / 2 + 1.6 + i * 2.2, 3.4, 0)); }
  }
  return g;
}
export function cheeseWheel(r = 1.6) {
  const g = new THREE.Group(); g.add(at(mesh(cyl(r, r, r * 0.8, 24), 0xf7c63a, { rough: 0.5 }), 0, r * 0.4, 0));
  const rng = B.mulberry(Math.floor(r * 100));
  for (let i = 0; i < 5; i++) { const a = rng() * 6.28, d = rng() * r * 0.8; const hole = mesh(cyl(r * 0.16, r * 0.16, 0.06, 10), 0xb8860b, { cast: false }); hole.position.set(Math.cos(a) * d, r * 0.81, Math.sin(a) * d); g.add(hole); }
  return g;
}
export function tomatoGarden(rows = 3, cols = 6) {
  const g = new THREE.Group(); g.add(at(mesh(rbox(cols * 3 + 2, 0.5, rows * 4 + 1, 0.1), 0x6b4423, { rough: 1, cast: false }), 0, 0.25, 0));
  const rng = B.mulberry(8), plants = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const p = new THREE.Group(); p.position.set(-cols * 1.5 + 1.5 + c * 3, 0.5, -rows * 2 + 2 + r * 4);
    p.add(at(mesh(cyl(0.12, 0.12, 2.6, 6), C.green), 0, 1.3, 0));
    for (let k = 0; k < 4; k++) { const l = mesh(rbox(1.3, 0.12, 0.8, 0.04), 0x2f8a3a); l.position.set(Math.cos(k * 1.6) * 0.8, 1 + k * 0.5, Math.sin(k * 1.6) * 0.8); l.rotation.y = k; p.add(l); }
    const nT = 2 + Math.floor(rng() * 2); for (let k = 0; k < nT; k++) { const t = mesh(sph(0.5, 12, 8), C.red, { rough: 0.2 }); t.position.set((rng() - 0.5) * 1.4, 0.9 + rng() * 1.5, (rng() - 0.5) * 1.4); t.userData.tomato = true; p.add(t); }
    g.add(p); plants.push(p);
  }
  g.userData.plants = plants; return g;
}
export function fountain() {
  const g = new THREE.Group();
  g.add(at(mesh(cyl(6.5, 6.8, 1.6, 36), 0xb6bcc4), 0, 0.8, 0));
  const water = mesh(cyl(5.9, 5.9, 0.2, 36), 0x4fb4ff, { emissive: 0x2a8cff, glow: 0.5, rough: 0.05, cast: false }); water.position.y = 1.5; g.add(water);
  g.add(at(mesh(cyl(0.9, 1.3, 3.6, 16), 0xb6bcc4), 0, 2.6, 0)); g.add(at(mesh(cyl(2.8, 1.2, 0.8, 24), 0xb6bcc4), 0, 4.4, 0));
  const jets = []; for (let i = 0; i < 14; i++) { const d = mesh(sph(0.22, 8, 6), 0xcfeaff, { opacity: 0.85, cast: false }); jets.push(d); g.add(d); }
  g.userData.water = water;
  g.userData.pose = (t) => jets.forEach((d, i) => { const u = ((t * 0.9 + i / 14) % 1), a = (i / 14) * 6.28 * 3; const r = u * 2.4; d.position.set(Math.cos(a) * r, 4.8 + Math.sin(u * Math.PI) * 3.4 - u * 1.2, Math.sin(a) * r); });
  return g;
}
export function stringLights(x0, x1, y, z, n = 18, sag = 1.6) {
  const g = new THREE.Group(), cols = [0xff5a5a, 0xffd23c, 0x5ab4ff, 0x6cdc6a, 0xff8fd1], mats = [];
  g.add(at(mesh(new THREE.CylinderGeometry(0.04, 0.04, x1 - x0, 6), 0x222222, { cast: false }), (x0 + x1) / 2, y - sag * 0.1, z)).rotation.z = Math.PI / 2;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, m = new THREE.MeshStandardMaterial({ color: cols[i % 5], emissive: cols[i % 5], emissiveIntensity: 1.5 }); mats.push(m);
    const b = new THREE.Mesh(sph(0.3, 10, 8), m); b.position.set(x0 + (x1 - x0) * u, y - Math.sin(u * Math.PI) * sag - 0.2, z); g.add(b);
  }
  g.userData.pose = (t) => mats.forEach((m, i) => { m.emissiveIntensity = 1.1 + Math.sin(t * 3 + i * 1.3) * 0.5; });
  return g;
}
export function festivalStage(w = 22, d = 10) {
  const g = new THREE.Group();
  g.add(at(mesh(rbox(w, 1.6, d, 0.15), 0x7a4a24), 0, 0.8, 0));
  for (let i = 0; i < 4; i++) g.add(at(mesh(rbox(5, 0.4 * (i + 1), 1.2, 0.06), 0x9a6a3a), w / 2 - 4, 0.2 * (i + 1), d / 2 + 0.6 + (3 - i) * 1.2));
  g.add(at(mesh(rbox(w, 11, 0.6, 0.1), 0x5b2a86), 0, 7, -d / 2 + 0.3));
  for (const sx of [-1, 1]) g.add(at(mesh(rbox(3.2, 11, 0.9, 0.1), C.red), sx * (w / 2 - 1.6), 7, -d / 2 + 1));
  g.add(at(mesh(rbox(w, 1.6, 1, 0.1), C.red), 0, 12.4, -d / 2 + 1));
  return g;
}
export function bench(len = 6) { return group(at(mesh(rbox(len, 0.5, 1.8, 0.08), 0x9a6a3a), 0, 1.7, 0), at(mesh(rbox(len, 1.4, 0.4, 0.08), 0x9a6a3a), 0, 2.7, -0.8), at(mesh(rbox(0.4, 1.7, 1.6, 0.05), C.dark), -len / 2 + 0.6, 0.85, 0), at(mesh(rbox(0.4, 1.7, 1.6, 0.05), C.dark), len / 2 - 0.6, 0.85, 0)); }
export function slice(r = 3.2) { // one pizza slice (triangle) for sharing scenes
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(-r * 0.42, r); sh.quadraticCurveTo(0, r * 1.12, r * 0.42, r); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 }); g.rotateX(-Math.PI / 2);
  const m = new THREE.Group(); m.add(mesh(g, C.yellow, { rough: 0.5 })); for (const [x, z] of [[0, 1.9], [-0.5, 1.1], [0.55, 1.2]]) m.add(at(mesh(cyl(0.3, 0.3, 0.12, 12), C.red), x, 0.65, -z)); return m;
}

// ---------- space ----------
export function asteroidField(n = 40, spread = [60, 30, 40], seed = 4) {
  const geo = new THREE.IcosahedronGeometry(1, 0), m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: 0x8b8378, roughness: 1, flatShading: true }), n);
  m.frustumCulled = false; const rng = B.mulberry(seed), d = [];
  for (let i = 0; i < n; i++) d.push({ p: new THREE.Vector3((rng() - 0.5) * spread[0], (rng() - 0.5) * spread[1], (rng() - 0.5) * spread[2]), s: 0.8 + rng() * 2.6, r: [rng() * 2, rng() * 2, rng() * 2], v: new THREE.Vector3((rng() - 0.5) * 1.5, (rng() - 0.5) * 0.8, 0) });
  const dum = new THREE.Object3D();
  m.userData.update = (t) => { d.forEach((a, i) => { dum.position.set(a.p.x + a.v.x * t, a.p.y + a.v.y * t, a.p.z); dum.rotation.set(a.r[0] * t, a.r[1] * t, a.r[2] * t); dum.scale.set(a.s, a.s * 0.85, a.s * 1.1); dum.updateMatrix(); m.setMatrixAt(i, dum.matrix); }); m.instanceMatrix.needsUpdate = true; };
  m.userData.update(0); return m;
}
export function satellite() {
  const g = new THREE.Group(); g.add(mesh(rbox(2.4, 2.4, 2.4, 0.2), 0xd9b13a, { metal: 0.6, rough: 0.3 }));
  for (const s of [-1, 1]) { const p = mesh(rbox(5.6, 0.15, 2.6, 0.03), 0x1f4fa8, { metal: 0.4, rough: 0.2 }); p.position.x = s * 4.6; g.add(p); g.add(at(mesh(cyl(0.1, 0.1, 1.2, 6), C.gray), s * 1.8, 0, 0)).rotation.z = Math.PI / 2; }
  const dish = mesh(new THREE.SphereGeometry(1.1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), C.white); dish.position.set(0, 1.4, 0); dish.rotation.x = 0.5; g.add(dish);
  return g;
}
export function jelly(color = 0xff8fd1) {
  const g = new THREE.Group(), top = mesh(new THREE.SphereGeometry(2.4, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), color, { opacity: 0.75, emissive: color, glow: 0.5, rough: 0.1, cast: false });
  g.add(top); const ten = [];
  for (let i = 0; i < 7; i++) { const t = new THREE.Group(); const a = (i / 7) * 6.28; t.position.set(Math.cos(a) * 1.5, 0, Math.sin(a) * 1.5); t.add(at(mesh(cyl(0.16, 0.08, 4, 6), color, { opacity: 0.7, emissive: color, glow: 0.4, cast: false }), 0, -2, 0)); g.add(t); ten.push(t); }
  for (const s of [-1, 1]) { g.add(at(mesh(sph(0.3, 8, 6), C.black, { cast: false }), s * 0.8, 1.2, 2.15)); }
  g.userData.pose = (t) => { ten.forEach((q, i) => { q.rotation.x = Math.sin(t * 2 + i) * 0.25; q.rotation.z = Math.cos(t * 1.7 + i * 1.3) * 0.25; }); top.scale.y = 1 + Math.sin(t * 2) * 0.08; };
  return g;
}
export function crystals(n = 7, seed = 2) {
  const g = new THREE.Group(), rng = B.mulberry(seed), cols = [0x6ee7ff, 0xc08bff, 0x7dffb2, 0xff8fd1];
  for (let i = 0; i < n; i++) { const c = cols[i % 4], k = mesh(new THREE.ConeGeometry(0.5 + rng() * 0.5, 2.5 + rng() * 3.5, 6), c, { emissive: c, glow: 0.9, rough: 0.1, cast: false }); k.position.set((rng() - 0.5) * 5, 1.2, (rng() - 0.5) * 3); k.rotation.set((rng() - 0.5) * 0.7, 0, (rng() - 0.5) * 0.7); k.position.y = k.geometry.parameters.height / 2; g.add(k); }
  return g;
}
export function mouse() {
  const g = new THREE.Group(), body = mesh(sph(0.7, 12, 8), 0xb9b9c2); body.scale.set(1, 0.8, 1.5); body.position.y = 0.6; g.add(body);
  g.add(at(mesh(sph(0.45, 10, 8), 0xb9b9c2), 0, 0.8, 0.9)); g.add(at(mesh(sph(0.1, 6, 6), C.pink), 0, 0.8, 1.35));
  for (const s of [-1, 1]) { g.add(at(mesh(cyl(0.3, 0.3, 0.1, 10), C.pink), s * 0.4, 1.3, 0.8)); g.add(at(mesh(sph(0.07, 6, 6), C.black), s * 0.2, 1.0, 1.25)); }
  const tail = mesh(cyl(0.05, 0.05, 1.4, 5), C.pink); tail.rotation.x = 1.2; tail.position.set(0, 0.5, -1.4); g.add(tail);
  return g;
}
export function cheeseMoon(scale = 1) {
  const g = new THREE.Group(), body = mesh(new THREE.SphereGeometry(9 * scale, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), 0xf7d055, { rough: 0.6 }); g.add(body);
  const rng = B.mulberry(14);
  for (let i = 0; i < 12; i++) { const a = rng() * 6.28, e = 0.2 + rng() * 1.1, r = (0.9 + rng() * 1.2) * scale, R = 9 * scale; const h = mesh(sph(r, 12, 8), 0xc99a1a, { rough: 0.9, cast: false }); h.scale.y = 0.45; h.position.set(Math.cos(a) * Math.cos(e) * R * 0.99, Math.sin(e) * R * 0.99, Math.sin(a) * Math.cos(e) * R * 0.99); g.add(h); }
  return g;
}
export function starPond(r = 7) {
  const g = new THREE.Group(); g.add(at(mesh(cyl(r + 0.7, r + 0.9, 0.5, 40), 0x8f9299), 0, 0.25, 0));
  const w = mesh(cyl(r, r, 0.4, 40), 0x14296b, { emissive: 0x1d3fa8, glow: 0.7, rough: 0.05, cast: false }); w.position.y = 0.38; g.add(w);
  const rng = B.mulberry(21), stars = []; for (let i = 0; i < 16; i++) { const s = mesh(sph(0.16, 6, 6), C.white, { emissive: 0xffffff, glow: 1.5, cast: false }); const a = rng() * 6.28, d = Math.sqrt(rng()) * (r - 0.6); s.position.set(Math.cos(a) * d, 0.62, Math.sin(a) * d); g.add(s); stars.push(s); }
  g.userData.pose = (t) => stars.forEach((s, i) => s.scale.setScalar(0.7 + 0.6 * Math.abs(Math.sin(t * 2 + i))));
  return g;
}
export function bed() {
  const g = new THREE.Group();
  g.add(at(mesh(rbox(9, 1.2, 14, 0.15), 0x8a5a2b), 0, 1.4, 0)); g.add(at(mesh(rbox(8.4, 1.4, 13.2, 0.3), C.white), 0, 2.4, 0.1));
  g.add(at(mesh(rbox(8.6, 0.5, 8.4, 0.2), C.blue), 0, 3.2, 2.2)); g.add(at(mesh(rbox(5.4, 0.9, 2.6, 0.35), C.cream), 0, 3.4, -4.4));
  g.add(at(mesh(rbox(9, 5.4, 0.8, 0.15), 0x8a5a2b), 0, 3.3, -7)); for (const x of [-4.2, 4.2]) for (const z of [-6.5, 6.5]) g.add(at(mesh(rbox(0.8, 1.4, 0.8, 0.1), 0x8a5a2b), x, 0.7, z));
  return g;
}
export function workbench() {
  const g = new THREE.Group(); g.add(at(mesh(rbox(14, 0.6, 5, 0.1), 0xb98a4a), 0, 4, 0));
  for (const x of [-6.5, 6.5]) for (const z of [-2, 2]) g.add(at(mesh(rbox(0.7, 3.8, 0.7, 0.08), 0x6a4a2a), x, 1.9, z));
  g.add(at(mesh(rbox(3, 0.35, 2, 0.08), C.red), -4.5, 4.5, 0)); g.add(at(mesh(cyl(0.3, 0.3, 2, 10), C.gray, { metal: 0.6 }), 1.5, 4.9, 0.8)).rotation.z = Math.PI / 2;
  g.add(at(mesh(rbox(1.8, 1.2, 1.8, 0.1), C.yellow), 4.5, 4.9, -0.5)); g.add(at(mesh(cyl(0.9, 0.9, 1.4, 14), C.blue), -1.2, 4.9, 0.4));
  return g;
}
export function blueprint() {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 384; const x = cv.getContext('2d');
  x.fillStyle = '#1b4fa0'; x.fillRect(0, 0, 512, 384); x.strokeStyle = '#ffffff44'; x.lineWidth = 1; for (let i = 0; i < 512; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 384); x.stroke(); } for (let j = 0; j < 384; j += 32) { x.beginPath(); x.moveTo(0, j); x.lineTo(512, j); x.stroke(); }
  x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.moveTo(256, 40); x.lineTo(300, 150); x.lineTo(300, 290); x.lineTo(350, 340); x.lineTo(300, 330); x.lineTo(212, 330); x.lineTo(162, 340); x.lineTo(212, 290); x.lineTo(212, 150); x.closePath(); x.stroke();
  x.beginPath(); x.arc(256, 190, 24, 0, 7); x.stroke(); x.fillStyle = '#fff'; x.font = 'bold 30px sans-serif'; x.fillText('ROCKET #1', 160, 372);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.BoxGeometry(9, 6.75, 0.4), [mat0(), mat0(), mat0(), mat0(), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 }), mat0()]); m.castShadow = true; return m;
}
const mat0 = () => B.mat(0xb98a4a);

// ---------- jungle / meadow ----------
export function bird(color = 0x4fa3ff) {
  const g = new THREE.Group(), body = mesh(sph(1, 16, 12), color); body.scale.set(0.9, 0.9, 1.15); body.position.y = 1; g.add(body);
  g.add(at(mesh(sph(0.62, 14, 10), color), 0, 2.0, 0.7)); g.add(at(mesh(new THREE.ConeGeometry(0.25, 0.7, 8).rotateX(Math.PI / 2), C.orange), 0, 1.95, 1.5));
  for (const s of [-1, 1]) g.add(at(mesh(sph(0.1, 6, 6), C.black, { cast: false }), s * 0.3, 2.15, 1.15));
  g.add(at(mesh(new THREE.ConeGeometry(0.35, 1.3, 6).rotateX(-Math.PI / 2), color), 0, 1.0, -1.4));
  const wings = [-1, 1].map((s) => { const w = new THREE.Group(); w.position.set(s * 0.8, 1.2, 0); w.add(at(mesh(rbox(1.6, 0.14, 1.1, 0.05), 0x2f7be0), s * 0.8, 0, 0)); g.add(w); return w; });
  g.add(at(mesh(cyl(0.05, 0.05, 0.6, 5), C.orange), -0.3, 0.2, 0), at(mesh(cyl(0.05, 0.05, 0.6, 5), C.orange), 0.3, 0.2, 0));
  g.userData = { windows: [], pose(t) {
    let f = 0, bob = 0; for (const w of g.userData.windows) { if (t < w.start || t > w.end) continue; if (w.type === 'fly') { f = Math.sin((t - w.start) * 22) * 0.9; bob = Math.sin((t - w.start) * 11) * 0.25; } if (w.type === 'hop') { bob += Math.abs(Math.sin((t - w.start) * 9)) * 0.6; } if (w.type === 'talk') { body.rotation.x = Math.sin((t - w.start) * 12) * 0.1; } }
    wings[0].rotation.z = f; wings[1].rotation.z = -f; g.children[0].position.y = 1 + bob;
  } };
  return g;
}
export function river(w = 60, d = 14) {
  const g = new THREE.Group(), wm = mesh(rbox(w, 0.5, d, 0.1), 0x3aa0ff, { emissive: 0x1f7ee8, glow: 0.35, rough: 0.05, cast: false }); wm.position.y = 0.05; g.add(wm);
  const rng = B.mulberry(4), foam = []; for (let i = 0; i < 16; i++) { const f = mesh(rbox(1.4 + rng() * 2, 0.08, 0.35, 0.03), C.white, { opacity: 0.6, cast: false }); f.position.set((rng() - 0.5) * w, 0.35, (rng() - 0.5) * d); g.add(f); foam.push(f); }
  g.userData.pose = (t) => foam.forEach((f, i) => { f.position.x += 0; f.scale.x = 0.8 + 0.3 * Math.sin(t * 2 + i); f.position.z += Math.sin(t * 1.5 + i) * 0.003; });
  return g;
}
export function bridge(len = 18) {
  const g = new THREE.Group(), planks = []; const n = Math.floor(len / 1.5);
  for (let i = 0; i < n; i++) { const p = mesh(rbox(1.3, 0.35, 5, 0.06), i % 2 ? 0x9a6a3a : 0xa8743a); p.position.set(-len / 2 + 0.75 + i * 1.5, 1.4, 0); g.add(p); planks.push(p); }
  for (const s of [-1, 1]) { g.add(at(mesh(rbox(len, 0.3, 0.3, 0.05), 0x6a4a2a), 0, 3.0, s * 2.4)); for (let i = 0; i <= 4; i++) g.add(at(mesh(rbox(0.3, 1.8, 0.3, 0.05), 0x6a4a2a), -len / 2 + 0.5 + i * ((len - 1) / 4), 2.1, s * 2.4)); }
  g.userData.planks = planks; return g;
}
export function cave(r = 9) {
  const g = new THREE.Group(), rng = B.mulberry(7);
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI - Math.PI, rr = r + rng() * 1.4; const rk = mesh(rbox(5 + rng() * 3, 5 + rng() * 4, 5 + rng() * 3, 0.9), 0x7b7468, { rough: 1 }); rk.position.set(Math.cos(a) * rr, 2.6 + rng() * 2, Math.sin(a) * rr * 0.6 - 2); rk.rotation.set(rng(), rng() * 3, rng() * 0.5); g.add(rk); }
  for (let i = 0; i < 7; i++) { const rk = mesh(rbox(6 + rng() * 3, 4, 5, 0.9), 0x7b7468, { rough: 1 }); rk.position.set(-r + i * (2 * r / 6), 9 + rng(), -2 - rng() * 2); rk.rotation.set(rng() * 0.3, rng() * 3, rng() * 0.4); g.add(rk); }
  return g;
}
export function fern(s = 1) { const g = new THREE.Group(); for (let i = 0; i < 7; i++) { const l = mesh(new THREE.ConeGeometry(0.4 * s, 3.4 * s, 4), 0x2f9a45, { rough: 0.6 }); l.position.y = 1.4 * s; l.rotation.z = 0.9; l.rotation.y = (i / 7) * 6.28; l.translateY(0.3); g.add(l); } return g; }
export function mushroom(s = 1, c = C.red) { const g = new THREE.Group(); g.add(at(mesh(cyl(0.45 * s, 0.6 * s, 1.6 * s, 10), C.cream), 0, 0.8 * s, 0)); const cap = mesh(new THREE.SphereGeometry(1.4 * s, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), c); cap.position.y = 1.5 * s; g.add(cap); for (let i = 0; i < 5; i++) { const d = mesh(sph(0.2 * s, 6, 6), C.white, { cast: false }); const a = i * 1.3; d.position.set(Math.cos(a) * 0.8 * s, 2.2 * s - (i % 2) * 0.3 * s, Math.sin(a) * 0.8 * s); g.add(d); } return g; }
export function rockPile(n = 5, seed = 1, color = 0x8c8a83) { const g = new THREE.Group(), r = B.mulberry(seed); for (let i = 0; i < n; i++) { const s = 1 + r() * 2.2; const k = mesh(rbox(s * 1.3, s, s * 1.1, 0.35), color, { rough: 1 }); k.position.set((r() - 0.5) * 4, s / 2, (r() - 0.5) * 4); k.rotation.set(r() * 0.4, r() * 3, r() * 0.4); g.add(k); } return g; }
export function cakeBig() {
  const g = new THREE.Group(); g.add(at(mesh(cyl(2.6, 2.6, 1.6, 32), C.pink), 0, 0.8, 0)); g.add(at(mesh(cyl(1.9, 1.9, 1.4, 32), C.white), 0, 2.3, 0)); g.add(at(mesh(cyl(1.2, 1.2, 1.2, 32), C.yellow), 0, 3.6, 0));
  for (let i = 0; i < 4; i++) { const a = i * 1.57; g.add(at(mesh(sph(0.25, 8, 6), C.red), Math.cos(a) * 2.1, 1.75, Math.sin(a) * 2.1)); }
  g.add(at(mesh(cyl(0.08, 0.08, 1, 6), C.blue), 0, 4.7, 0), at(mesh(sph(0.2, 8, 6), C.yellow, { emissive: 0xffc400, glow: 1 }), 0, 5.35, 0));
  return g;
}
