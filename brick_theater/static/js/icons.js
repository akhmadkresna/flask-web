// Little brick-built pictures for the spelling lessons ("Kata Hari Ini"). Every icon is a Group that
// stands on y = 0, faces +z and is scaled to about the same size, so lessons can swap them freely.
import * as THREE from 'three';
import * as B from './bricks.js';
import * as P from './props.js';
const { C } = B;
const sph = (r, ws = 18, hs = 14) => new THREE.SphereGeometry(r, ws, hs);
const at = B.at;
const M = (geo, col, o) => B.mesh(geo, col, o);

function gear(r, teeth, color) {
  const g = new THREE.Group();
  const body = M(B.cyl(r, r, 0.9, 40), color, { metal: 0.7, rough: 0.3 }); body.rotation.x = Math.PI / 2; g.add(body);
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2, t = M(B.rbox(r * 0.34, r * 0.34, 0.9, 0.06), color, { metal: 0.7, rough: 0.3 });
    t.position.set(Math.cos(a) * (r + r * 0.1), Math.sin(a) * (r + r * 0.1), 0); t.rotation.z = a; g.add(t);
  }
  const hole = M(B.cyl(r * 0.28, r * 0.28, 1.0, 24), 0x3b2a08); hole.rotation.x = Math.PI / 2; hole.position.z = 0.05; g.add(hole);
  return g;
}
function star(R, depth, color) {
  const sh = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? R * 0.45 : R; (i ? sh.lineTo : sh.moveTo).call(sh, Math.cos(a) * r, Math.sin(a) * r); }
  sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelSize: 0.18, bevelThickness: 0.18, bevelSegments: 2 }); geo.translate(0, 0, -depth / 2);
  return M(geo, color, { rough: 0.3, emissive: color, glow: 0.25 });
}

export const ICONS = {
  tomat() {
    const g = new THREE.Group(), b = M(sph(2.3, 24, 18), C.red, { rough: 0.2 }); b.scale.y = 0.88; b.position.y = 2.1; g.add(b);
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2, l = M(new THREE.ConeGeometry(0.55, 1.6, 4), C.green); l.position.set(Math.cos(a) * 0.9, 4.0, Math.sin(a) * 0.9); l.rotation.set(Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2); g.add(l); }
    g.add(at(M(B.cyl(0.18, 0.2, 0.9, 8), C.green), 0, 4.25, 0)); return g;
  },
  keju() {
    const g = new THREE.Group(), sh = new THREE.Shape();
    sh.moveTo(-3.6, 0); sh.lineTo(3.6, 0); sh.lineTo(3.6, 2.6); sh.lineTo(-3.6, 4.4); sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 5, bevelEnabled: true, bevelSize: 0.15, bevelThickness: 0.15, bevelSegments: 2 }); geo.translate(0, 0, -2.5);
    g.add(M(geo, 0xf7c948, { rough: 0.5 }));
    for (const [x, y, r] of [[-1.8, 1.4, 0.55], [0.6, 1.2, 0.7], [2.5, 1.1, 0.45], [-0.4, 2.6, 0.45]]) { const h = M(B.cyl(r, r, 0.12, 14), 0xc99a1a, { rough: 0.9 }); h.rotation.x = Math.PI / 2; h.position.set(x, y, 2.68); g.add(h); }
    return g;
  },
  oven() {
    const g = new THREE.Group(); g.add(at(M(B.rbox(7, 5.4, 5, 0.4), C.red), 0, 2.7, 0));
    g.add(at(M(B.rbox(4.4, 2.8, 0.4, 0.12), C.black), 0, 2.5, 2.55)); g.add(at(M(B.rbox(3.6, 2.0, 0.3, 0.1), 0xff9a2e, { emissive: 0xff7a00, glow: 0.9 }), 0, 2.5, 2.75));
    g.add(at(M(B.cyl(0.5, 0.6, 2.4, 12), C.dark), 2.4, 6.4, -1));
    for (const x of [-2.4, -1.2, 1.2, 2.4]) { const k = M(B.cyl(0.25, 0.25, 0.3, 10), C.yellow); k.rotation.x = Math.PI / 2; k.position.set(x, 4.7, 2.6); g.add(k); }
    return g;
  },
  pizza() { const p = B.pizza(3.4); p.position.y = 3.6; const g = new THREE.Group(); g.add(p); return g; },
  balon() { const g = new THREE.Group(); const a = B.balloon(C.red); const b = B.balloon(C.blue); b.position.set(2.4, 0.6, -0.5); b.rotation.z = -0.2; a.position.x = -1.2; a.rotation.z = 0.15; g.add(a, b); return g; },
  bintang() { const g = new THREE.Group(), s = star(3.6, 1.2, C.yellow); s.position.y = 3.6; g.add(s); return g; },
  roket() { const r = B.rocket(); return r; },
  bulan() {
    const g = new THREE.Group(), m = M(sph(3.4, 28, 20), 0xd9dbe2, { rough: 0.8 }); m.position.y = 3.5; g.add(m);
    for (const [x, y, r] of [[-1.2, 4.6, 0.8], [1.3, 3.0, 1.0], [-0.6, 2.2, 0.55], [1.5, 5.0, 0.5]]) { const c = M(B.cyl(r, r, 0.2, 18), 0xb4b7c2, { rough: 0.9, cast: false }); c.rotation.x = Math.PI / 2; c.position.set(x, y, 3.02); g.add(c); }
    return g;
  },
  kristal() {
    const g = new THREE.Group();
    for (const [x, h, c, tilt] of [[-2, 4.2, 0xc08bff, 0.18], [0, 6, 0x6ee7ff, 0], [2.1, 4.6, 0xff8fd1, -0.2], [0.9, 3.0, 0x7dffb2, -0.35]]) {
      const k = new THREE.Group(); k.add(at(M(B.cyl(0.85, 1.0, h, 6), c, { emissive: c, glow: 0.45, rough: 0.1 }), 0, h / 2, 0)); k.add(at(M(new THREE.ConeGeometry(0.85, 1.6, 6), c, { emissive: c, glow: 0.45, rough: 0.1 }), 0, h + 0.8, 0));
      k.position.x = x; k.rotation.z = tilt; g.add(k);
    }
    return g;
  },
  tikus() { return P.mouse(); },
  satelit() { return P.satellite(); },
  ubur() { return P.jelly(); },
  burung() { return P.bird(0x4fa3ff); },
  jamur() { const g = new THREE.Group(); g.add(P.mushroom(2.4, C.red)); return g; },
  jembatan() {
    const g = new THREE.Group();
    for (let i = 0; i < 9; i++) { const u = i / 8, p = M(B.rbox(1.15, 0.35, 3.4, 0.08), 0x9a6a3a); p.position.set(-4.8 + u * 9.6, 0.5 + Math.sin(u * Math.PI) * 1.6, 0); p.rotation.z = Math.cos(u * Math.PI) * -0.35; g.add(p); }
    for (const x of [-4.8, 4.8]) for (const z of [-1.7, 1.7]) g.add(at(M(B.cyl(0.18, 0.2, 2.8, 8), C.brown), x, 1.4, z));
    for (const z of [-1.7, 1.7]) { const rail = M(B.cyl(0.07, 0.07, 9.6, 6), C.white); rail.rotation.z = Math.PI / 2; rail.position.set(0, 3.0, z); g.add(rail); }
    return g;
  },
  dino() { return B.trex({ scale: 0.7 }); },
  kue() {
    const g = new THREE.Group();
    g.add(at(M(B.cyl(3.4, 3.4, 1.7, 32), C.pink), 0, 0.85, 0)); g.add(at(M(B.cyl(2.5, 2.5, 1.6, 32), C.white), 0, 2.5, 0)); g.add(at(M(B.cyl(1.6, 1.6, 1.4, 32), C.pink), 0, 4.0, 0));
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; g.add(at(M(sph(0.38, 10, 8), C.red), Math.cos(a) * 3.4, 1.8, Math.sin(a) * 3.4)); }
    g.add(at(M(B.cyl(0.14, 0.14, 1.3, 8), C.blue), 0, 5.35, 0)); g.add(at(M(sph(0.3, 8, 8), C.yellow, { emissive: 0xffb000, glow: 1.4 }), 0, 6.2, 0));
    return g;
  },
  jam() {
    const g = new THREE.Group(), f = M(B.cyl(3.3, 3.3, 0.7, 40), C.white); f.rotation.x = Math.PI / 2; f.position.y = 3.6; g.add(f);
    const ring = M(new THREE.TorusGeometry(3.3, 0.38, 10, 40), 0xf5b800, { metal: 0.5, rough: 0.3 }); ring.position.set(0, 3.6, 0.2); g.add(ring);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, t = M(B.rbox(i % 3 ? 0.18 : 0.3, i % 3 ? 0.5 : 0.8, 0.12, 0.04), C.black); t.position.set(Math.sin(a) * 2.6, 3.6 + Math.cos(a) * 2.6, 0.42); t.rotation.z = -a; g.add(t); }
    g.add(at(M(B.rbox(0.3, 2.4, 0.18, 0.06), C.black), 0, 4.8, 0.5)); g.add(at(M(B.rbox(0.22, 2.8, 0.18, 0.06), C.red), 0, 5.0, 0.62)); g.add(at(M(sph(0.3, 10, 8), C.black), 0, 3.6, 0.6));
    g.add(at(M(B.rbox(5.4, 0.8, 2, 0.2), C.dark), 0, 0.4, 0));
    return g;
  },
  kolam() {
    const g = new THREE.Group(); g.add(at(M(B.cyl(4.2, 4.2, 0.5, 40), 0x9fe0ff, { rough: 0.05 }), 0, 0.3, 0)); g.add(at(M(B.cyl(3.5, 3.5, 0.2, 40), 0xe9fbff, { rough: 0.05 }), 0, 0.62, 0));
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; const s = M(sph(0.55 + (i % 3) * 0.12, 10, 8), 0x8c8a83); s.scale.y = 0.7; s.position.set(Math.cos(a) * 4.4, 0.5, Math.sin(a) * 4.4); g.add(s); }
    for (const [x, z] of [[-1.2, 0.8], [1.5, -0.6], [0.2, 1.6]]) g.add(at(M(B.cyl(0.55, 0.55, 0.1, 14), C.green), x, 0.75, z));
    return g;
  },
  lentera() {
    const g = new THREE.Group(), b = M(sph(2.4, 24, 18), 0xe8321f, { emissive: 0xff6a2a, glow: 0.7, rough: 0.5 }); b.scale.y = 1.15; b.position.y = 3.4; g.add(b);
    g.add(at(M(B.cyl(1.0, 1.0, 0.5, 20), 0xf5b800, { metal: 0.5 }), 0, 6.0, 0)); g.add(at(M(B.cyl(1.0, 1.0, 0.5, 20), 0xf5b800, { metal: 0.5 }), 0, 0.85, 0));
    g.add(at(M(B.cyl(0.07, 0.07, 1.8, 6), 0xf5b800), 0, 0.0, 0)); g.add(at(M(sph(0.3, 8, 8), 0xf5b800), 0, -0.9 + 0.9, 0));
    for (let i = -2; i <= 2; i++) { const s = M(B.cyl(0.07, 0.07, 4.6, 5), 0xffd27a, { cast: false }); s.position.set(i * 0.8, 3.4, 2.05 - Math.abs(i) * 0.35); s.scale.set(1, 1, 1); g.add(s); }
    return g;
  },
  roti() {
    const g = new THREE.Group(); g.add(at(M(B.rbox(6.4, 2.6, 3.4, 0.9), 0xd9a45b, { rough: 0.7 }), 0, 1.4, 0));
    const top = M(sph(1, 20, 14), 0xc98a3a, { rough: 0.7 }); top.scale.set(3.2, 1.5, 1.7); top.position.y = 2.6; g.add(top);
    for (const x of [-1.6, 0, 1.6]) { const c = M(B.rbox(0.25, 0.14, 1.9, 0.04), 0xf0cf90, { cast: false }); c.position.set(x, 4.1 - Math.abs(x) * 0.18, 0); c.rotation.set(0, 0.5, 0); g.add(c); }
    return g;
  },
  rodagigi() { const g = new THREE.Group(), r = gear(3.4, 12, 0xe0a416); r.position.y = 3.8; g.add(r); return g; },
  kembangapi() {
    const g = new THREE.Group(), cols = [0xff4d6d, 0xffd24a, 0x59c3ff, 0xc08bff, 0x7dffb2];
    g.add(at(M(B.cyl(0.12, 0.12, 2.8, 6), C.brown), 0, 1.4, 0));
    const pts = []; for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; pts.push([Math.cos(a), Math.sin(a), 0]); }
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.2; pts.push([Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0]); }
    pts.forEach(([x, y], i) => {
      const c = cols[i % 5], len = i < 14 ? 3.4 : 1.8, ray = M(B.cyl(0.1, 0.1, len, 5), c, { emissive: c, glow: 1, cast: false });
      const ang = Math.atan2(y, x); ray.position.set(x * (len / 2 + 0.6), 5.4 + y * (len / 2 + 0.6), 0); ray.rotation.z = ang - Math.PI / 2; g.add(ray);
      g.add(at(M(sph(0.28, 8, 6), c, { emissive: c, glow: 1.4, cast: false }), x * (len + 0.7), 5.4 + y * (len + 0.7), 0));
    });
    g.add(at(M(sph(0.6, 10, 8), 0xffffff, { emissive: 0xffffff, glow: 1.4, cast: false }), 0, 5.4, 0)); return g;
  },
  salju() {
    const g = new THREE.Group(); const mk = (a) => { const arm = new THREE.Group(); arm.add(at(M(B.rbox(0.5, 6.4, 0.5, 0.15), 0xcfeaff, { emissive: 0x9fd4ff, glow: 0.4 }), 0, 0, 0)); for (const s of [-1, 1]) { const b = M(B.rbox(0.3, 1.8, 0.3, 0.1), 0xcfeaff, { emissive: 0x9fd4ff, glow: 0.4 }); b.position.set(0, s * 2.1, 0); b.rotation.z = 0.8; const b2 = b.clone(); b2.rotation.z = -0.8; arm.add(b, b2); } arm.rotation.z = a; return arm; };
    for (let i = 0; i < 3; i++) g.add(mk((i * Math.PI) / 3)); g.position.y = 3.7; const w = new THREE.Group(); w.add(g); return w;
  },
};

// builds the icon, then normalises it: bottom on y = 0, centred, about `size` units tall/wide
export function makeIcon(name, size = 7) {
  const raw = (ICONS[name] || ICONS.bintang)(), g = new THREE.Group(); g.add(raw);
  const box = new THREE.Box3().setFromObject(raw), sz = box.getSize(new THREE.Vector3()), k = size / Math.max(sz.x, sz.y, sz.z * 0.8);
  raw.scale.multiplyScalar(k);
  const b2 = new THREE.Box3().setFromObject(raw), c = b2.getCenter(new THREE.Vector3());
  raw.position.set(-c.x, -b2.min.y, -c.z);
  return g;
}
