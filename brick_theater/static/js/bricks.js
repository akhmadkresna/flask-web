// Brick toolkit: glossy plastic materials, bricks, minifigs, animals and set pieces.
// 1 unit = 1 stud pitch. A brick is 1.2 units tall, a plate 0.4.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const C = {
  red: 0xd01012, blue: 0x0a5ac2, yellow: 0xf7d117, green: 0x2a9d4a, white: 0xf4f4f0,
  black: 0x23282e, orange: 0xff8a1c, pink: 0xff8fb1, lime: 0xa6d11c, tan: 0xe2c48d,
  gray: 0xa0a5a9, dark: 0x5b6168, brown: 0x6b3a1e, sky: 0x8fc4f0, purple: 0x7b3fb5,
  teal: 0x12b5b0, skin: 0xffd23c, cream: 0xfff1c9, moon: 0xb9bcc4,
};

// ---- materials & geometry caches ----
const matCache = new Map();
export function mat(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (!matCache.has(key)) {
    const m = new THREE.MeshStandardMaterial({
      color, roughness: o.rough ?? 0.32, metalness: o.metal ?? 0, envMapIntensity: 0.9,
      transparent: o.opacity != null, opacity: o.opacity ?? 1, depthWrite: o.opacity == null,
      emissive: o.emissive ?? 0x000000, emissiveIntensity: o.emissive != null ? (o.glow ?? 1) : 0,
    });
    matCache.set(key, m);
  }
  return matCache.get(key);
}
const geoCache = new Map();
function cached(key, make) { if (!geoCache.has(key)) geoCache.set(key, make()); return geoCache.get(key); }
export const rbox = (w, h, d, r = 0.12) =>
  cached(`rb${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2) * 0.99));
export const cyl = (rt, rb, h, seg = 20) => cached(`cy${rt},${rb},${h},${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg));
const studGeo = cyl(0.3, 0.3, 0.18, 14);

export function mesh(geo, color, o = {}) {
  const m = new THREE.Mesh(geo, color instanceof THREE.Material ? color : mat(color, o));
  m.castShadow = o.cast !== false; m.receiveShadow = o.receive !== false;
  return m;
}
export const group = (...kids) => { const g = new THREE.Group(); kids.forEach((k) => k && g.add(k)); return g; };
export const at = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); return o; };

// ---- bricks ----
// Brick with its footprint centered on x/z and its bottom sitting at y = 0.
export function brick(w, d, color, { h = 1.2, studs = true, o = {} } = {}) {
  const g = new THREE.Group();
  const body = mesh(rbox(w, h, d, 0.14), color, o); body.position.y = h / 2; g.add(body);
  if (studs) {
    for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) {
      const s = mesh(studGeo, color, o); s.castShadow = false;
      s.position.set(-w / 2 + 0.5 + i, h + 0.08, -d / 2 + 0.5 + j); g.add(s);
    }
  }
  return g;
}
export const plate = (w, d, color, opts = {}) => brick(w, d, color, { ...opts, h: 0.4 });
export function roundBrick(r, color, { h = 1.2, stud = true } = {}) {
  const g = new THREE.Group();
  const b = mesh(cyl(r, r, h, 28), color); b.position.y = h / 2; g.add(b);
  if (stud) { const s = mesh(studGeo, color); s.position.y = h + 0.08; s.castShadow = false; g.add(s); }
  return g;
}

// Large baseplate whose studs are instanced (cheap even for 80x80).
export function baseplate(w, d, color, { y = 0 } = {}) {
  const g = new THREE.Group();
  const slab = mesh(rbox(w, 0.8, d, 0.2), color); slab.position.y = y - 0.4; slab.castShadow = false; g.add(slab);
  const n = w * d;
  const inst = new THREE.InstancedMesh(studGeo, mat(color), n);
  inst.receiveShadow = true;
  const m = new THREE.Matrix4(); let k = 0;
  for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) {
    m.makeTranslation(-w / 2 + 0.5 + i, y + 0.09, -d / 2 + 0.5 + j); inst.setMatrixAt(k++, m);
  }
  g.add(inst);
  return g;
}

// A wall/building: stacked layers, windows, door, stepped roof.
export function house({ w = 8, d = 8, floors = 3, color = C.red, roof = C.dark, door = C.brown, awning = null, windows = true } = {}) {
  const g = new THREE.Group();
  const layers = floors * 3;
  for (let i = 0; i < layers; i++) {
    const b = mesh(rbox(w, 1.2, d, 0.12), i % 2 ? color : color, { rough: 0.35 });
    b.position.y = 0.6 + i * 1.2; g.add(b);
    // subtle seam between layers
    if (i > 0) { const s = mesh(rbox(w + 0.02, 0.05, d + 0.02, 0.02), 0x000000, { opacity: 0.18, cast: false }); s.position.y = i * 1.2; g.add(s); }
  }
  const H = layers * 1.2;
  // stepped roof
  let rw = w + 0.6, rd = d + 0.6, y = H;
  while (rw > 1.5) {
    const p = mesh(rbox(rw, 0.8, rd, 0.1), roof); p.position.y = y + 0.4; g.add(p);
    y += 0.8; rw -= 2; rd -= 0.0; if (rw < 1.5) break;
  }
  const chim = mesh(rbox(1.2, 2.2, 1.2, 0.1), C.dark); chim.position.set(w / 4, H + 1.2, -d / 4); g.add(chim);
  if (windows) {
    for (let f = 0; f < floors; f++) {
      const cols = Math.max(1, Math.floor(w / 3.2));
      for (let c = 0; c < cols; c++) {
        if (f === 0 && c === Math.floor((cols - 1) / 2) && cols % 2) continue; // door slot
        const x = (c - (cols - 1) / 2) * 3.2;
        const win = group(
          mesh(rbox(1.9, 2.0, 0.25, 0.05), C.white, { cast: false }),
          at(mesh(rbox(1.5, 1.6, 0.3, 0.04), C.sky, { rough: 0.05, metal: 0.1, emissive: 0x4aa3ff, glow: 0.15, cast: false }), 0, 0, 0.04),
          at(mesh(rbox(0.12, 1.6, 0.34, 0.02), C.white, { cast: false }), 0, 0, 0.06),
        );
        win.position.set(x, f * 3.6 + 2.6, d / 2 + 0.05); g.add(win);
      }
    }
  }
  const dr = mesh(rbox(1.8, 2.8, 0.3, 0.06), door); dr.position.set(0, 1.4, d / 2 + 0.1); g.add(dr);
  const knob = mesh(cyl(0.12, 0.12, 0.1, 8), C.yellow, { metal: 0.6 }); knob.rotation.x = Math.PI / 2; knob.position.set(0.55, 1.4, d / 2 + 0.3); g.add(knob);
  if (awning) {
    for (let i = 0; i < 6; i++) {
      const s = mesh(rbox(w / 6, 0.3, 2, 0.05), i % 2 ? C.white : awning); s.position.set(-w / 2 + w / 12 + i * (w / 6), 3.4, d / 2 + 1.0); s.rotation.x = 0.25; g.add(s);
    }
  }
  return g;
}

export function tree(size = 1, { color = C.green, trunk = C.brown, round = false } = {}) {
  const g = new THREE.Group();
  const t = mesh(cyl(0.55, 0.7, 3.2 * size, 12), trunk); t.position.y = 1.6 * size; g.add(t);
  if (round) {
    for (const [x, y, z, r] of [[0, 5.2, 0, 2.4], [1.3, 4.4, 0.6, 1.6], [-1.2, 4.6, -0.5, 1.7]]) {
      const s = mesh(new THREE.SphereGeometry(r * size, 20, 14), color, { rough: 0.55 }); s.position.set(x * size, y * size, z * size); g.add(s);
    }
  } else {
    [[2.8, 2.6, 3.4], [2.2, 2.4, 5.4], [1.5, 2.0, 7.3]].forEach(([r, h, y]) => {
      const c = mesh(new THREE.ConeGeometry(r * size, h * size * 1.15, 6), color, { rough: 0.5 }); c.position.y = y * size; g.add(c);
    });
  }
  return g;
}

export function flower(color = C.pink) {
  const g = group(at(mesh(cyl(0.06, 0.06, 1, 6), C.green), 0, 0.5, 0));
  for (let i = 0; i < 5; i++) {
    const p = mesh(new THREE.SphereGeometry(0.22, 8, 6), color); const a = (i / 5) * Math.PI * 2;
    p.position.set(Math.cos(a) * 0.28, 1.05, Math.sin(a) * 0.28); g.add(p);
  }
  g.add(at(mesh(new THREE.SphereGeometry(0.2, 8, 6), C.yellow), 0, 1.07, 0));
  return g;
}

export function lamp() {
  return group(
    at(mesh(cyl(0.15, 0.2, 5, 10), C.dark), 0, 2.5, 0),
    at(mesh(new THREE.SphereGeometry(0.55, 16, 12), C.yellow, { emissive: 0xffd24a, glow: 0.8, rough: 0.2 }), 0, 5.3, 0),
  );
}

export function fence(len, color = C.white) {
  const g = new THREE.Group();
  for (let i = 0; i < len; i++) g.add(at(mesh(rbox(0.5, 1.8, 0.4, 0.06), color), i * 1.1, 0.9, 0));
  g.add(at(mesh(rbox(len * 1.1, 0.3, 0.3, 0.05), color), (len - 1) * 0.55, 1.3, 0));
  return g;
}

// Stepped brick ramp (rises along +x).
export function ramp(steps = 4, w = 6, color = C.orange) {
  const g = new THREE.Group();
  for (let i = 0; i < steps; i++) g.add(at(brick(2, w, color, { h: 0.6 * (i + 1), studs: i === steps - 1 }), i * 2 - steps, 0, 0));
  return g;
}

// ---- faces for minifigs ----
const faceCache = {};
function faceTexture(kind) {
  if (faceCache[kind]) return faceCache[kind];
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128;
  const x = cv.getContext('2d'); x.clearRect(0, 0, 256, 128);
  x.fillStyle = '#23282e'; x.strokeStyle = '#23282e'; x.lineCap = 'round'; x.lineWidth = 7;
  const eye = (cx, r = 7) => { x.beginPath(); x.arc(cx, 52, r, 0, 7); x.fill(); };
  const mouth = (fn) => { x.beginPath(); fn(); x.stroke(); };
  switch (kind) {
    case 'laugh':
      eye(88); eye(168);
      x.beginPath(); x.moveTo(78, 76); x.quadraticCurveTo(128, 128, 178, 76); x.closePath(); x.fillStyle = '#23282e'; x.fill();
      x.fillStyle = '#e8506a'; x.beginPath(); x.ellipse(128, 100, 22, 11, 0, 0, 7); x.fill(); break;
    case 'wow':
      eye(88, 8); eye(168, 8); x.lineWidth = 6; x.beginPath(); x.arc(88, 36, 15, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); x.beginPath(); x.arc(168, 36, 15, Math.PI * 1.1, Math.PI * 1.9); x.stroke();
      x.fillStyle = '#23282e'; x.beginPath(); x.ellipse(128, 92, 16, 20, 0, 0, 7); x.fill(); break;
    case 'sad':
      eye(88); eye(168); mouth(() => { x.moveTo(98, 98); x.quadraticCurveTo(128, 74, 158, 98); });
      x.lineWidth = 5; x.beginPath(); x.moveTo(66, 36); x.lineTo(106, 30); x.moveTo(190, 36); x.lineTo(150, 30); x.stroke(); break;
    case 'wink':
      eye(168); x.lineWidth = 6; x.beginPath(); x.moveTo(72, 52); x.lineTo(104, 52); x.stroke();
      mouth(() => { x.moveTo(88, 82); x.quadraticCurveTo(128, 118, 168, 82); }); break;
    case 'dino': // closed happy eyes, big grin
      x.lineWidth = 6; x.beginPath(); x.arc(88, 56, 12, Math.PI, 0); x.stroke(); x.beginPath(); x.arc(168, 56, 12, Math.PI, 0); x.stroke();
      mouth(() => { x.moveTo(78, 82); x.quadraticCurveTo(128, 124, 178, 82); }); break;
    default: // smile
      eye(88); eye(168); mouth(() => { x.moveTo(80, 80); x.quadraticCurveTo(128, 120, 176, 80); });
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return (faceCache[kind] = t);
}

// ---- Minifigure ----
// Faces +z. userData.pose(t) animates the rig from userData.windows.
export function minifig({
  torso = C.red, legs = C.blue, skin = C.skin, hair = null, hat = null, face = 'smile',
  print = null, scale = 1, arms = null, backpack = null, helmet = false,
} = {}) {
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const hips = mesh(rbox(2.5, 0.4, 1.3, 0.1), legs); hips.position.y = 1.7; body.add(hips);
  const mkLeg = (sx) => {
    const p = new THREE.Group(); p.position.set(sx * 0.62, 1.65, 0);
    const l = mesh(rbox(1.2, 1.65, 1.2, 0.14), legs); l.position.y = -0.8; p.add(l);
    const foot = mesh(rbox(1.2, 0.3, 1.5, 0.1), legs); foot.position.set(0, -1.5, 0.15); p.add(foot);
    body.add(p); return p;
  };
  const legL = mkLeg(-1), legR = mkLeg(1);
  const tor = mesh(rbox(2.5, 2.0, 1.3, 0.2), torso); tor.position.y = 2.9 + 0.3; body.add(tor);
  if (print) {
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128; const x = cv.getContext('2d');
    print(x); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.5 }));
    p.position.set(0, 3.2, 0.665); body.add(p);
  }
  const mkArm = (sx) => {
    const p = new THREE.Group(); p.position.set(sx * 1.55, 3.9, 0);
    const col = arms ?? torso;
    const a = mesh(rbox(0.8, 1.8, 0.8, 0.28), col); a.position.y = -0.8; p.add(a);
    const h = mesh(new THREE.SphereGeometry(0.46, 14, 10), skin); h.position.y = -1.8; p.add(h);
    body.add(p); return p;
  };
  const armL = mkArm(-1), armR = mkArm(1);
  const neck = mesh(cyl(0.4, 0.4, 0.3, 10), skin); neck.position.y = 4.35; body.add(neck);
  const head = new THREE.Group(); head.position.y = 4.5; body.add(head);
  const skull = mesh(cyl(0.95, 0.95, 1.5, 28), skin); skull.position.y = 0.75; head.add(skull);
  const topStud = mesh(studGeo, skin); topStud.position.y = 1.58; topStud.castShadow = false; head.add(topStud);
  const faceMat = new THREE.MeshBasicMaterial({ map: faceTexture(face), transparent: true, polygonOffset: true, polygonOffsetFactor: -2 });
  const faceMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.965, 0.965, 0.95, 24, 1, true, -0.78, 1.56), faceMat);
  faceMesh.position.y = 0.72; head.add(faceMesh);

  const hairMat = (c) => mat(c, { rough: 0.45 });
  if (hair) {
    const { style = 'short', color = C.brown } = typeof hair === 'string' ? { color: hair } : hair;
    const hm = mat(color, { rough: 0.4 }); hm.side = THREE.DoubleSide;
    // top "puck" that covers the skull, plus a shell down the back (leaves the face free)
    const top = mesh(new THREE.CylinderGeometry(0.97, 1.03, 0.5, 28), hm); top.position.y = 1.45; head.add(top);
    const cap = mesh(new THREE.SphereGeometry(0.97, 24, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), hm); cap.position.y = 1.68; cap.scale.y = 0.35; head.add(cap);
    const h = style === 'long' ? 1.9 : 1.05, cy = style === 'long' ? 0.5 : 0.82;
    const back = mesh(new THREE.CylinderGeometry(1.03, 1.03, h, 28, 1, true, Math.PI - 2.0, 4.0), hm); back.position.y = cy; head.add(back);
    if (style === 'long') { const l = mesh(rbox(2.0, 1.9, 0.3, 0.12), hm); l.position.set(0, 0.5, -0.9); head.add(l); }
    if (style === 'pony') { const p = mesh(new THREE.SphereGeometry(0.5, 12, 10), hm); p.position.set(0, 1.1, -1.25); p.scale.set(1, 1.7, 1); head.add(p); }
    if (style === 'bun') { const p = mesh(new THREE.SphereGeometry(0.55, 12, 10), hm); p.position.set(0, 2.1, -0.1); head.add(p); }
  }
  if (hat === 'chef') {
    const band = mesh(cyl(1.0, 1.0, 0.6, 24), C.white); band.position.y = 1.5; head.add(band);
    for (const [x, z, r] of [[0, 0, 1.15], [0.7, 0.2, 0.75], [-0.7, 0.2, 0.75], [0, -0.6, 0.75], [0, 0.65, 0.7]]) {
      const p = mesh(new THREE.SphereGeometry(r, 16, 12), C.white, { rough: 0.5 }); p.position.set(x, 2.3 + (x || z ? -0.1 : 0.2), z); head.add(p);
    }
  } else if (hat === 'police') {
    const crown = mesh(cyl(1.0, 1.05, 0.8, 24), C.blue); crown.position.y = 1.65; head.add(crown);
    const top = mesh(cyl(1.15, 1.0, 0.25, 24), C.blue); top.position.y = 2.1; head.add(top);
    const brim = mesh(rbox(1.9, 0.12, 1.1, 0.05), C.black); brim.position.set(0, 1.35, 0.95); head.add(brim);
    const badge = mesh(cyl(0.22, 0.22, 0.08, 6), C.yellow, { metal: 0.6 }); badge.rotation.x = Math.PI / 2; badge.position.set(0, 1.7, 1.03); head.add(badge);
  } else if (hat === 'cap') {
    const dome = mesh(new THREE.SphereGeometry(1.03, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), C.red); dome.position.y = 1.0; head.add(dome);
    const brim = mesh(rbox(1.9, 0.12, 1.1, 0.05), C.red); brim.position.set(0, 1.12, 1.0); head.add(brim);
  } else if (hat === 'party') {
    const cone = mesh(new THREE.ConeGeometry(0.85, 2.0, 20), C.purple); cone.position.y = 2.4; cone.rotation.z = 0.12; head.add(cone);
    const pom = mesh(new THREE.SphereGeometry(0.2, 10, 8), C.yellow); pom.position.set(-0.2, 3.4, 0); head.add(pom);
    for (let i = 0; i < 3; i++) { const s = mesh(cyl(0.85 - i * 0.2, 0.9 - i * 0.2, 0.12, 20), C.yellow); s.position.set(-0.04 * i, 1.75 + i * 0.5, 0); s.scale.set(0.98 - i * .12, 1, 0.98 - i * .12); head.add(s); }
  } else if (hat === 'crown') {
    const b = mesh(cyl(0.95, 0.95, 0.5, 20), C.yellow, { metal: 0.7, rough: 0.25 }); b.position.y = 1.7; head.add(b);
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; const p = mesh(new THREE.ConeGeometry(0.2, 0.5, 4), C.yellow, { metal: 0.7, rough: 0.25 }); p.position.set(Math.cos(a) * 0.8, 2.15, Math.sin(a) * 0.8); head.add(p); }
  } else if (hat === 'antenna') {
    for (const sx of [-1, 1]) {
      const st = mesh(cyl(0.07, 0.07, 1.3, 6), C.dark); st.position.set(sx * 0.4, 2.2, 0); st.rotation.z = -sx * 0.25; head.add(st);
      const b = mesh(new THREE.SphereGeometry(0.28, 12, 10), C.pink, { emissive: 0xff5a8a, glow: 0.6 }); b.position.set(sx * 0.62, 2.85, 0); head.add(b);
    }
  } else if (hat === 'hardhat') {
    const dome = mesh(new THREE.SphereGeometry(1.04, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), C.orange); dome.position.y = 1.0; head.add(dome);
    const brim = mesh(cyl(1.25, 1.25, 0.12, 24), C.orange); brim.position.y = 1.05; head.add(brim);
  }
  if (helmet) {
    const bub = mesh(new THREE.SphereGeometry(1.5, 28, 20), 0xbfe6ff, { opacity: 0.28, rough: 0.05, metal: 0.2, cast: false });
    bub.position.y = 0.85; head.add(bub);
    const ring = mesh(new THREE.TorusGeometry(1.2, 0.2, 10, 28), C.white); ring.rotation.x = Math.PI / 2; ring.position.y = -0.1; head.add(ring);
  }
  if (backpack === 'space') {
    const bp = mesh(rbox(1.8, 2.2, 0.9, 0.2), C.white); bp.position.set(0, 3.5, -1.1); body.add(bp);
    const t1 = mesh(cyl(0.3, 0.3, 1.4, 10), C.gray); t1.position.set(-0.5, 3.5, -1.7); body.add(t1);
    const t2 = t1.clone(); t2.position.x = 0.5; body.add(t2);
  }

  root.scale.setScalar(scale);
  const rig = { body, legL, legR, armL, armR, head, tor, faceMat, root };
  root.userData = {
    rig, windows: [], baseY: 0,
    setFace(k) { faceMat.map = faceTexture(k); faceMat.needsUpdate = true; },
    pose(t) { poseMinifig(root, t); },
  };
  return root;
}

const easeOut = (u) => 1 - (1 - u) ** 3;
function poseMinifig(root, t) {
  const { rig: r, windows } = root.userData;
  let bob = 0, lean = 0, twist = 0, headRoll = 0, headNod = 0, face = null;
  let lL = 0, lR = 0, aLx = 0, aRx = 0, aLz = 0, aRz = 0, squash = 1;
  for (const w of windows) {
    if (t < w.start || t > w.end) continue;
    const lt = t - w.start, o = w.o || {};
    switch (w.type) {
      case 'walk': case 'run': {
        const run = w.type === 'run', f = run ? 13 : 9, a = run ? 0.95 : 0.6, ph = lt * f;
        lL = Math.sin(ph) * a; lR = -lL; aLx = -lR * 0.9; aRx = -lL * 0.9;
        bob += Math.abs(Math.sin(ph)) * (run ? 0.35 : 0.2); lean += run ? 0.22 : 0.05; break; }
      case 'dance': {
        const f = o.speed || 9, ph = lt * f;
        bob += Math.abs(Math.sin(ph)) * 0.55; twist += Math.sin(ph * 0.5) * 0.45;
        aLx = -2.6 + Math.sin(ph) * 0.7; aRx = -2.6 - Math.sin(ph) * 0.7; aLz = -0.3; aRz = 0.3;
        lL = Math.sin(ph * 0.5) * 0.35; lR = -lL; headRoll += Math.sin(ph * 0.5) * 0.25; face = 'laugh'; break; }
      case 'cheer': {
        const ph = lt * 10; bob += Math.abs(Math.sin(ph)) * 0.7; aLx = aRx = -3.0 + Math.sin(ph) * 0.3; aLz = -0.35; aRz = 0.35; face = 'laugh'; break; }
      case 'wave': {
        aRx = -0.3; aRz = 2.3 + Math.sin(lt * 12) * 0.35; headRoll += 0.08; break; }
      case 'scared': {
        const sh = Math.sin(lt * 40) * 0.08; aLx = aRx = -2.2; aLz = -0.5 + sh; aRz = 0.5 - sh; bob += Math.abs(sh) * 2; lean -= 0.18; face = 'wow'; break; }
      case 'talk': {
        headNod += Math.sin(lt * 11) * 0.07; aRx = -0.5 + Math.sin(lt * 5) * 0.4; aRz = 0.25; break; }
      case 'point': { aRx = -1.57; aRz = 0.1; break; }
      case 'jump': {
        const u = Math.min(1, lt / (w.end - w.start)); bob += Math.sin(u * Math.PI) * (o.h || 2.2); aLx = aRx = -2.8 * Math.sin(u * Math.PI); break; }
      case 'laugh': {
        const ph = lt * 14; bob += Math.abs(Math.sin(ph)) * 0.25; headNod += Math.sin(ph) * 0.12; aLx = aRx = -0.4; face = 'laugh'; break; }
      case 'sad': { headNod += 0.3; lean += 0.08; face = 'sad'; break; }
      case 'wow': { face = 'wow'; aLx = aRx = -0.3; aLz = -0.4; aRz = 0.4; bob += Math.max(0, 0.3 - lt) * 2; break; }
      case 'sit': { lL = lR = -1.45; bob -= 1.1; break; }
      case 'hop': { // low-gravity bounding
        const ph = lt * (o.speed || 3.2); bob += Math.abs(Math.sin(ph)) * (o.h || 3); lL = Math.sin(ph) * 0.4; lR = -lL; aLx = aRx = -1.3 * Math.abs(Math.sin(ph)); break; }
      case 'face': face = o.face; break;
      case 'squash': squash = 1 - 0.18 * Math.sin(Math.min(1, lt / (w.end - w.start)) * Math.PI); break;
    }
  }
  r.legL.rotation.x = lL; r.legR.rotation.x = lR;
  r.armL.rotation.x = aLx; r.armR.rotation.x = aRx; r.armL.rotation.z = aLz; r.armR.rotation.z = aRz;
  r.body.position.y = bob; r.body.rotation.x = lean; r.body.rotation.y = twist; r.body.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
  r.head.rotation.z = headRoll; r.head.rotation.x = headNod;
  const want = face || root.userData.defaultFace || 'smile';
  if (root.userData._face !== want) { root.userData._face = want; root.userData.setFace(want); }
}

// ---- Dog (brick-built) ----
export function dog({ color = C.tan, ear = C.brown, scale = 1 } = {}) {
  const root = new THREE.Group(); const body = new THREE.Group(); root.add(body);
  const torso = mesh(rbox(1.6, 1.5, 3.0, 0.3), color); torso.position.y = 1.9; body.add(torso);
  const legs = [];
  for (const [x, z] of [[-0.55, 1.0], [0.55, 1.0], [-0.55, -1.0], [0.55, -1.0]]) {
    const p = new THREE.Group(); p.position.set(x, 1.4, z); const l = mesh(rbox(0.55, 1.4, 0.55, 0.15), color); l.position.y = -0.7; p.add(l); body.add(p); legs.push(p);
  }
  const head = new THREE.Group(); head.position.set(0, 2.9, 1.55); body.add(head);
  head.add(at(mesh(rbox(1.4, 1.3, 1.3, 0.3), color), 0, 0, 0.25));
  head.add(at(mesh(rbox(0.8, 0.6, 0.7, 0.2), C.cream), 0, -0.25, 1.0));
  head.add(at(mesh(new THREE.SphereGeometry(0.2, 10, 8), C.black), 0, -0.05, 1.37));
  for (const sx of [-1, 1]) {
    head.add(at(mesh(new THREE.SphereGeometry(0.13, 8, 8), C.black), sx * 0.38, 0.2, 0.9));
    const e = mesh(rbox(0.4, 0.9, 0.5, 0.15), ear); e.position.set(sx * 0.82, 0.1, 0.2); e.rotation.z = sx * 0.25; head.add(e);
  }
  const tail = new THREE.Group(); tail.position.set(0, 2.4, -1.5); const tb = mesh(rbox(0.3, 1.1, 0.3, 0.1), color); tb.position.y = 0.5; tail.add(tb); tail.rotation.x = -0.5; body.add(tail);
  root.scale.setScalar(scale);
  root.userData = { windows: [], pose(t) {
    let bob = 0, wag = Math.sin(t * 9) * 0.25, run = 0, headX = 0, dig = 0;
    for (const w of root.userData.windows) {
      if (t < w.start || t > w.end) continue; const lt = t - w.start;
      if (w.type === 'run') { run = Math.sin(lt * 16) * 0.8; bob += Math.abs(Math.sin(lt * 16)) * 0.35; wag = Math.sin(lt * 20) * 0.5; }
      if (w.type === 'jump') { const u = (t - w.start) / (w.end - w.start); bob += Math.sin(u * Math.PI) * (w.o?.h || 2.5); }
      if (w.type === 'dig') { dig = Math.sin(lt * 18); bob += 0; headX = 0.7; }
      if (w.type === 'sniff') { headX = 0.5 + Math.sin(lt * 10) * 0.1; }
      if (w.type === 'excited') { wag = Math.sin(lt * 26) * 0.7; bob += Math.abs(Math.sin(lt * 9)) * 0.5; }
    }
    legs[0].rotation.x = run + dig * 0.9; legs[1].rotation.x = -run + dig * 0.9; legs[2].rotation.x = -run; legs[3].rotation.x = run;
    tail.rotation.z = wag; tail.rotation.x = -0.5 + (run ? 0.2 : 0); body.position.y = bob; head.rotation.x = headX;
  } };
  return root;
}

// ---- T-Rex ----
export function trex({ color = C.green, belly = C.lime, scale = 1 } = {}) {
  const root = new THREE.Group(); const body = new THREE.Group(); root.add(body);
  const torso = mesh(rbox(5, 5, 8, 0.6), color); torso.position.set(0, 7.5, 0); body.add(torso);
  const bel = mesh(rbox(4.5, 2.6, 8.3, 0.5), belly); bel.position.set(0, 6.2, 0.15); body.add(bel);
  const legs = [];
  for (const sx of [-1, 1]) {
    const p = new THREE.Group(); p.position.set(sx * 1.9, 5.2, 0);
    p.add(at(mesh(rbox(1.9, 4.2, 2.6, 0.5), color), 0, -2.1, 0)); p.add(at(mesh(rbox(2.0, 0.8, 3.6, 0.3), color), 0, -4.4, 0.5));
    for (let i = -1; i <= 1; i++) p.add(at(mesh(new THREE.ConeGeometry(0.28, 0.7, 6), C.white), i * 0.6, -4.5, 2.5).rotateX(Math.PI / 2));
    body.add(p); legs.push(p);
  }
  const neck = mesh(rbox(3, 3.2, 3, 0.5), color); neck.position.set(0, 9.6, 3.2); neck.rotation.x = -0.35; body.add(neck);
  const head = new THREE.Group(); head.position.set(0, 11.2, 4.8); body.add(head);
  head.add(at(mesh(rbox(3.6, 2.6, 4.2, 0.5), color), 0, 0.2, 1.2));
  const jaw = new THREE.Group(); jaw.position.set(0, -0.8, 0.4); head.add(jaw);
  jaw.add(at(mesh(rbox(3.2, 1.0, 3.8, 0.3), color), 0, -0.3, 1.5));
  for (let i = 0; i < 5; i++) { for (const sx of [-1, 1]) {
    jaw.add(at(mesh(new THREE.ConeGeometry(0.2, 0.55, 4), C.white), sx * 1.4, 0.35, 0.5 + i * 0.7));
    head.add(at(mesh(new THREE.ConeGeometry(0.2, 0.55, 4), C.white).rotateX(Math.PI), sx * 1.5, -0.7, 0.3 + i * 0.8)); } }
  for (const sx of [-1, 1]) {
    head.add(at(mesh(new THREE.SphereGeometry(0.55, 14, 10), C.white), sx * 1.55, 1.2, 1.9));
    head.add(at(mesh(new THREE.SphereGeometry(0.28, 12, 10), C.black), sx * 1.68, 1.2, 2.3));
    head.add(at(mesh(new THREE.SphereGeometry(0.17, 8, 8), C.dark), sx * 0.7, 1.2, 3.35));
  }
  for (let i = 0; i < 4; i++) head.add(at(mesh(rbox(0.5, 0.7, 0.5, 0.1), C.orange), 0, 1.9 + (i % 2) * 0.05, -0.4 + i * 0.9));
  const arms = [];
  for (const sx of [-1, 1]) { const a = new THREE.Group(); a.position.set(sx * 2.6, 8.0, 3.2); a.add(at(mesh(rbox(0.7, 1.9, 0.7, 0.2), color), 0, -0.8, 0.3)); a.rotation.x = -0.6; body.add(a); arms.push(a); }
  const tailSegs = []; let parent = body, px = 0, py = 7.2, pz = -3.8;
  for (let i = 0; i < 4; i++) {
    const s = new THREE.Group(); s.position.set(px, py, pz); const w = 3.6 - i * 0.8;
    s.add(at(mesh(rbox(w, w * 0.95, 3.0, 0.4), color), 0, 0, -1.4)); parent.add(s); tailSegs.push(s); parent = s; px = 0; py = 0; pz = -2.6;
  }
  root.scale.setScalar(scale);
  root.userData = { windows: [], rig: { jaw, head, body }, setFace() {}, pose(t) {
    let bob = 0, wag = 0, stomp = 0, roar = 0, hx = 0, sway = Math.sin(t * 1.5) * 0.04, armW = 0;
    for (const w of root.userData.windows) {
      if (t < w.start || t > w.end) continue; const lt = t - w.start;
      if (w.type === 'walk') { stomp = Math.sin(lt * 4.2); bob += Math.abs(Math.sin(lt * 4.2)) * 0.5; wag += Math.sin(lt * 4.2) * 0.1; }
      if (w.type === 'roar') { const u = lt / (w.end - w.start); roar = Math.sin(Math.min(1, u) * Math.PI) * 0.7; hx = -roar * 0.35; }
      if (w.type === 'sad') { hx = 0.35; sway = 0; }
      if (w.type === 'dance') { const ph = lt * 6; bob += Math.abs(Math.sin(ph)) * 0.9; wag += Math.sin(ph * 0.5) * 0.5; hx = Math.sin(ph) * 0.15; armW = Math.sin(ph * 2) * 0.7; stomp = Math.sin(ph * 0.5) * 0.8; }
    }
    legs[0].rotation.x = stomp * 0.45; legs[1].rotation.x = -stomp * 0.45;
    tailSegs.forEach((s, i) => { s.rotation.y = Math.sin(t * 2 - i * 0.7) * 0.18 + wag * (1 + i * 0.2); });
    body.position.y = bob; body.rotation.z = sway; head.rotation.x = hx; jaw.rotation.x = roar;
    arms[0].rotation.x = -0.6 + armW; arms[1].rotation.x = -0.6 - armW;
  } };
  return root;
}

// ---- Pizza (rolls like a wheel; axis is z) ----
export function pizza(r = 3.2) {
  const outer = new THREE.Group(); const spin = new THREE.Group(); outer.add(spin);
  const disc = new THREE.Group(); disc.rotation.x = Math.PI / 2; spin.add(disc);
  disc.add(mesh(cyl(r, r, 0.9, 40), C.tan));
  for (const s of [-1, 1]) {
    const cheese = mesh(cyl(r * 0.84, r * 0.84, 0.12, 40), C.yellow, { rough: 0.5 }); cheese.position.y = s * 0.47; disc.add(cheese);
    const rng = mulberry(7 + s);
    for (let i = 0; i < 9; i++) {
      const a = rng() * Math.PI * 2, d = Math.sqrt(rng()) * r * 0.62;
      const p = mesh(cyl(0.42, 0.42, 0.14, 14), C.red); p.position.set(Math.cos(a) * d, s * 0.55, Math.sin(a) * d); disc.add(p);
    }
    for (let i = 0; i < 5; i++) {
      const a = rng() * Math.PI * 2, d = Math.sqrt(rng()) * r * 0.65;
      const p = mesh(new THREE.SphereGeometry(0.2, 8, 6), C.green); p.position.set(Math.cos(a) * d, s * 0.58, Math.sin(a) * d); p.scale.y = 0.4; disc.add(p);
    }
  }
  outer.userData = { spin, r };
  return outer;
}

// ---- Rocket ----
export function rocket() {
  const g = new THREE.Group(); const parts = [];
  const add = (o) => { g.add(o); parts.push(o); return o; };
  add(at(mesh(cyl(1.9, 2.2, 3, 28), C.white), 0, 3.5, 0));
  add(at(mesh(cyl(1.95, 1.95, 0.8, 28), C.red), 0, 5.4, 0));
  add(at(mesh(cyl(1.85, 1.95, 3.2, 28), C.white), 0, 7.4, 0));
  add(at(mesh(cyl(1.6, 1.85, 2.4, 28), C.white), 0, 10.2, 0));
  add(at(mesh(new THREE.ConeGeometry(1.6, 3.4, 28), C.red), 0, 13.1, 0));
  const win = add(at(mesh(cyl(0.95, 0.95, 0.5, 20), C.sky, { rough: 0.05, emissive: 0x4aa3ff, glow: 0.3 }), 0, 7.6, 1.75)); win.rotation.x = Math.PI / 2;
  add(at(mesh(new THREE.TorusGeometry(0.95, 0.18, 8, 24), C.dark), 0, 7.6, 1.95));
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 2; const fin = new THREE.Group();
    fin.add(at(mesh(rbox(0.5, 3.6, 2.6, 0.15), C.red), 0, 0, 2.7)); fin.rotation.y = a; fin.position.y = 2.2; add(fin);
  }
  add(at(mesh(cyl(1.0, 1.5, 0.9, 20), C.dark), 0, 1.7, 0));
  // flame (hidden until needed)
  const flame = new THREE.Group(); flame.position.y = 1.0;
  const f1 = mesh(new THREE.ConeGeometry(1.1, 4, 14).rotateX(Math.PI), C.orange, { emissive: 0xff7a00, glow: 1.2, cast: false }); f1.position.y = -2; flame.add(f1);
  const f2 = mesh(new THREE.ConeGeometry(0.6, 3, 14).rotateX(Math.PI), C.yellow, { emissive: 0xffe066, glow: 1.5, cast: false }); f2.position.y = -1.5; flame.add(f2);
  g.add(flame); flame.visible = false;
  g.userData = { parts, flame, pose(t) { if (flame.visible) { const f = 0.8 + Math.sin(t * 50) * 0.18 + Math.sin(t * 31) * 0.12; flame.scale.set(1, f, 1); } } };
  g.userData.windows = [];
  return g;
}

// ---- deterministic helpers ----
export function mulberry(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// Confetti: ballistic instanced boxes — a pure function of time, so scrubbing works.
export function confetti({ count = 240, origin = new THREE.Vector3(), spread = 9, up = 16, life = 4, seed = 3 } = {}) {
  const geo = new THREE.BoxGeometry(0.35, 0.05, 0.6);
  const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.5 }), count);
  const rng = mulberry(seed), cols = [C.red, C.yellow, C.blue, C.green, C.pink, C.orange, C.purple];
  const data = [];
  for (let i = 0; i < count; i++) {
    m.setColorAt(i, new THREE.Color(cols[i % cols.length]));
    const a = rng() * Math.PI * 2, s = rng() * spread;
    data.push({ vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: up * (0.5 + rng() * 0.6), rx: rng() * 9, ry: rng() * 9, rz: rng() * 9, flut: rng() * 6 });
  }
  m.frustumCulled = false; m.castShadow = false;
  const dummy = new THREE.Object3D();
  m.userData.update = (lt) => {
    if (lt < 0 || lt > life) { m.visible = false; return; }
    m.visible = true;
    for (let i = 0; i < count; i++) {
      const d = data[i], g = 11, drag = Math.exp(-lt * 0.9);
      dummy.position.set(origin.x + d.vx * (1 - drag) * 1.1 + Math.sin(lt * 3 + d.flut) * 0.3, Math.max(0.1, origin.y + d.vy * lt - 0.5 * g * lt * lt * (lt > 1 ? 0.35 : 1) * 0.6), origin.z + d.vz * (1 - drag) * 1.1);
      dummy.rotation.set(d.rx * lt, d.ry * lt, d.rz * lt); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  };
  return m;
}

export function balloon(color = C.red) {
  const g = new THREE.Group();
  const b = mesh(new THREE.SphereGeometry(1.1, 18, 14), color, { rough: 0.15 }); b.scale.y = 1.2; b.position.y = 4; g.add(b);
  g.add(at(mesh(new THREE.ConeGeometry(0.2, 0.3, 8).rotateX(Math.PI), color), 0, 2.6, 0));
  const line = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.6, 4), mat(C.white)); line.position.y = 1.3; g.add(line);
  return g;
}

export function starfield(n = 600, radius = 260) {
  const pos = new Float32Array(n * 3), rng = mulberry(11);
  for (let i = 0; i < n; i++) {
    const u = rng() * 2 - 1, a = rng() * Math.PI * 2, r = Math.sqrt(1 - u * u);
    pos.set([Math.cos(a) * r * radius, Math.abs(u) * radius * 0.8 + 10, Math.sin(a) * r * radius], i * 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false }));
}

export function cloud(s = 1) {
  const g = new THREE.Group();
  for (const [x, y, r] of [[0, 0, 2.2], [2.2, -0.3, 1.7], [-2.1, -0.4, 1.6], [0.9, 0.9, 1.5]]) {
    const b = mesh(new THREE.SphereGeometry(r * s, 14, 10), C.white, { rough: 0.9, cast: false }); b.position.set(x * s, y * s, 0); g.add(b);
  }
  return g;
}

// ---- more set pieces ----
export function sign(text, w = 8, h = 2, { bg = '#d01012', fg = '#fff', font = 900 } = {}) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = Math.round(512 * h / w); const x = cv.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, cv.width, cv.height); x.strokeStyle = fg; x.lineWidth = 10; x.strokeRect(10, 10, cv.width - 20, cv.height - 20);
  let fs = cv.height * 0.55; x.font = `${font} ${fs}px "Arial Rounded MT Bold", "Trebuchet MS", Arial, sans-serif`;
  while (x.measureText(text).width > cv.width - 50) { fs -= 4; x.font = `${font} ${fs}px "Arial Rounded MT Bold", "Trebuchet MS", Arial, sans-serif`; }
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, cv.width / 2, cv.height / 2 + 4);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.4), [mat(C.white), mat(C.white), mat(C.white), mat(C.white), new THREE.MeshStandardMaterial({ map: t, roughness: 0.4 }), mat(C.white)]);
  m.castShadow = true; return m;
}

export function car(color = C.red) {
  const g = new THREE.Group(); const wheels = [];
  g.add(at(mesh(rbox(7.5, 1.6, 3.6, 0.35), color), 0, 1.5, 0));
  g.add(at(mesh(rbox(3.9, 1.5, 3.3, 0.4), color), -0.3, 3.0, 0));
  g.add(at(mesh(rbox(3.5, 1.1, 3.4, 0.3), C.sky, { rough: 0.05, metal: 0.1 }), -0.3, 3.0, 0));
  for (const sz of [-1, 1]) { g.add(at(mesh(rbox(0.5, 0.45, 0.3, 0.1), C.yellow, { emissive: 0xffe066, glow: 0.7 }), 3.8, 1.7, sz * 1.1)); g.add(at(mesh(rbox(0.3, 0.4, 0.5, 0.1), C.red, { emissive: 0xff2020, glow: 0.4 }), -3.8, 1.7, sz * 1.2)); }
  for (const [x, z] of [[-2.4, 1.8], [2.4, 1.8], [-2.4, -1.8], [2.4, -1.8]]) {
    const w = new THREE.Group(); w.position.set(x, 0.85, z);
    const t = mesh(cyl(0.85, 0.85, 0.8, 20), C.black); t.rotation.x = Math.PI / 2; w.add(t);
    const hub = mesh(cyl(0.4, 0.4, 0.84, 10), C.gray, { metal: 0.5 }); hub.rotation.x = Math.PI / 2; w.add(hub);
    w.add(at(mesh(rbox(0.2, 0.2, 0.9, 0.04), C.white), 0.35, 0, 0));
    g.add(w); wheels.push(w);
  }
  g.userData = { wheels, windows: [], pose() {} }; return g;
}

export function blanket(w = 9, d = 7) {
  const g = new THREE.Group(); const n = 6;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) g.add(at(mesh(rbox(w / n, 0.25, d / n, 0.04), (i + j) % 2 ? C.white : C.red), -w / 2 + (i + 0.5) * w / n, 0.12, -d / 2 + (j + 0.5) * d / n));
  return g;
}

export function sunLight(stage, { color = 0xfff1dc, intensity = 2.6, pos = [-30, 50, 30], hemi = 0.55, exposure = 1.05, env = 0.55 } = {}) {
  stage.sun.color.set(color); stage.sun.intensity = intensity; stage.sunOffset.set(...pos); stage.hemi.intensity = hemi;
  stage.renderer.toneMappingExposure = exposure; stage.scene.environmentIntensity = env;
}
