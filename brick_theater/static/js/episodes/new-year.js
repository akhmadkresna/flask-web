// Episode 4 — The Great New Year Countdown  (≈13 min)
// Otto and Ruby build a snowman on New Year's Eve... and the Big Clock stops three hours before midnight.
import * as THREE from 'three';
import * as B from '../bricks.js';
import * as P from '../props.js';
import { Director } from '../director.js';
import { makeSpelling } from '../spelling.js';
const { C } = B;

const SNOW = 0xeaf2fb;

// ---------------------------------------------------------------- set pieces
function gear(r = 1.4, teeth = 12, color = 0xf2b705) { // faces +z
  const g = new THREE.Group(), m = (geo, col) => B.mesh(geo, col, { metal: 0.55, rough: 0.28 });
  const disc = m(B.cyl(r * 0.82, r * 0.82, 0.7, 28), color); disc.rotation.x = Math.PI / 2; g.add(disc);
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2, t = m(B.rbox(r * 0.3, r * 0.3, 0.7, 0.05), color);
    t.position.set(Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92, 0); t.rotation.z = a; g.add(t);
  }
  const hole = B.mesh(B.cyl(r * 0.22, r * 0.22, 0.8, 16), 0x4a3a10); hole.rotation.x = Math.PI / 2; g.add(hole);
  return g;
}

function snowman() {
  const g = new THREE.Group(), ball = (r, y) => { const s = B.mesh(new THREE.SphereGeometry(r, 24, 18), SNOW, { rough: 0.9 }); s.position.y = y; g.add(s); return s; };
  ball(3.4, 3.2); ball(2.5, 7.8); ball(1.8, 11.3);
  const coal = (x, y, z, r = 0.3) => { const c = B.mesh(new THREE.SphereGeometry(r, 10, 8), C.black); c.position.set(x, y, z); g.add(c); };
  coal(-0.65, 11.8, 1.55); coal(0.65, 11.8, 1.55);
  for (let i = 0; i < 5; i++) { const a = -0.8 + i * 0.4; coal(Math.sin(a) * 1.0, 10.6 + Math.cos(a) * 0.35 - 0.35, 1.5, 0.15); }
  const nose = B.mesh(new THREE.ConeGeometry(0.28, 1.7, 10).rotateX(Math.PI / 2), C.orange); nose.position.set(0, 11.25, 2.4); g.add(nose);
  const brim = B.mesh(B.cyl(2.3, 2.3, 0.3, 24), C.black); brim.position.y = 12.9; g.add(brim);
  const top = B.mesh(B.cyl(1.4, 1.4, 2.3, 24), C.black); top.position.y = 14.1; g.add(top);
  const band = B.mesh(B.cyl(1.45, 1.45, 0.5, 24), C.red); band.position.y = 13.4; g.add(band);
  const scarf = B.mesh(new THREE.TorusGeometry(1.85, 0.5, 10, 28), C.red); scarf.rotation.x = Math.PI / 2; scarf.position.y = 9.9; g.add(scarf);
  const tail = B.mesh(B.rbox(0.9, 2.4, 0.5, 0.15), C.red); tail.position.set(0.9, 8.7, 1.8); tail.rotation.z = 0.1; g.add(tail);
  coal(0, 4.7, 3.2, 0.34); coal(0, 3.0, 3.4, 0.34);
  for (const s of [-1, 1]) { const arm = B.mesh(B.cyl(0.14, 0.2, 4.2, 6), C.brown); arm.position.set(s * 3.9, 9.2, 0); arm.rotation.z = -s * 1.0; g.add(arm); }
  return g;
}

function clockTower() {
  const g = new THREE.Group(), stone = (w, h, d, col, y) => { const m = B.mesh(B.rbox(w, h, d, 0.3), col, { rough: 0.8 }); m.position.y = y; g.add(m); return m; };
  stone(9, 12, 9, 0xb9a78a, 6); stone(7.4, 10, 7.4, 0xc8b69a, 17); stone(8.6, 6, 8.6, 0xb9a78a, 25);
  const roof = B.mesh(new THREE.ConeGeometry(6.6, 7, 4).rotateY(Math.PI / 4), C.red, { rough: 0.5 }); roof.position.y = 31.5; g.add(roof);
  const spire = B.mesh(B.cyl(0.12, 0.2, 3, 8), C.dark); spire.position.y = 36.5; g.add(spire);
  const star = B.mesh(new THREE.SphereGeometry(0.55, 12, 10), C.yellow, { emissive: 0xffd24a, glow: 1.2 }); star.position.y = 38.3; g.add(star);
  const door = B.mesh(B.rbox(3.4, 5.4, 0.4, 0.15), 0x5a3a1e); door.position.set(0, 2.7, 4.55); g.add(door);
  const arch = B.mesh(new THREE.CylinderGeometry(1.7, 1.7, 0.4, 20, 1, false, 0, Math.PI), 0x5a3a1e); arch.rotation.x = Math.PI / 2; arch.rotation.z = Math.PI / 2; arch.position.set(0, 5.4, 4.55); g.add(arch);
  const knob = B.mesh(new THREE.SphereGeometry(0.22, 8, 6), C.yellow); knob.position.set(1.0, 2.6, 4.85); g.add(knob);
  const cy = 16.5, fz = 3.95, fg = new THREE.Group(); g.add(fg); g.userData.faceGroup = fg;
  const face = B.mesh(B.cyl(3.5, 3.5, 0.5, 40), C.white); face.rotation.x = Math.PI / 2; face.position.set(0, cy, fz); fg.add(face);
  const ring = B.mesh(new THREE.TorusGeometry(3.5, 0.3, 10, 40), 0xf2b705, { metal: 0.5, rough: 0.3 }); ring.position.set(0, cy, fz + 0.05); fg.add(ring);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, t = B.mesh(B.rbox(i % 3 ? 0.22 : 0.4, i % 3 ? 0.55 : 0.8, 0.2, 0.05), C.dark); t.position.set(Math.sin(a) * 2.8, cy + Math.cos(a) * 2.8, fz + 0.3); t.rotation.z = -a; fg.add(t); }
  const pivot = (len, w, col, z) => { const p = new THREE.Group(); p.position.set(0, cy, fz + z); const h = B.mesh(B.rbox(w, len, 0.22, 0.05), col); h.position.y = len / 2 - 0.2; p.add(h); fg.add(p); return p; };
  g.userData.hr = pivot(2.0, 0.5, C.dark, 0.45); g.userData.mn = pivot(3.0, 0.34, C.dark, 0.7);
  const hub = B.mesh(new THREE.SphereGeometry(0.33, 10, 8), 0xf2b705); hub.position.set(0, cy, fz + 0.85); fg.add(hub);
  for (const s of [-1, 1]) { const w = B.mesh(B.rbox(1.4, 2.4, 0.3, 0.12), 0x2c3a5a); w.position.set(s * 2.0, 25, 4.35); g.add(w); }
  return g;
}

function lantern(color) {
  const g = new THREE.Group(), body = B.mesh(new THREE.SphereGeometry(0.95, 16, 12), color, { emissive: color, glow: 1.1, cast: false }); body.scale.y = 1.25; body.position.y = 3.2; g.add(body);
  for (const y of [2.0, 4.4]) { const cap = B.mesh(B.cyl(0.4, 0.4, 0.25, 10), C.dark); cap.position.y = y; g.add(cap); }
  const post = B.mesh(B.cyl(0.1, 0.12, 2.1, 6), C.dark); post.position.y = 1.05; g.add(post);
  return g;
}

function snowfall(n = 420, W = 70, H = 36, Z0 = -30, Z1 = 30, seed = 7) {
  const rng = B.mulberry(seed), d = [], pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) d.push({ x: (rng() - 0.5) * 2 * W, y: rng() * H, z: Z0 + rng() * (Z1 - Z0), sp: 1.6 + rng() * 2.2, ph: rng() * 6.3 });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.6, transparent: true, opacity: 0.92, depthWrite: false, fog: false }));
  pts.frustumCulled = false;
  pts.userData.update = (lt) => {
    for (let i = 0; i < n; i++) { const p = d[i]; pos[i * 3] = p.x + Math.sin(lt * 0.6 + p.ph) * 1.3; pos[i * 3 + 1] = (((p.y - lt * p.sp) % H) + H) % H + 0.3; pos[i * 3 + 2] = p.z + Math.cos(lt * 0.5 + p.ph) * 0.8; }
    geo.attributes.position.needsUpdate = true;
  };
  pts.userData.update(0); return pts;
}

// a rocket that climbs, then bursts. update(lt) is a pure function of time, so scrubbing works.
function firework({ x = 0, y = 36, z = -30, color = 0xffd24a, color2 = null, seed = 1, count = 150, life = 3.4, speed = 17, rise = 1.0, ring = false } = {}) {
  const rng = B.mulberry(seed), n = count, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), dirs = [];
  const c1 = new THREE.Color(color), c2 = new THREE.Color(color2 ?? color);
  for (let i = 0; i < n; i++) {
    let dx, dy, dz;
    if (ring) { const a = (i / n) * Math.PI * 2; dx = Math.cos(a); dy = Math.sin(a); dz = 0.15 * (rng() - 0.5); }
    else { const u = rng() * 2 - 1, a = rng() * Math.PI * 2, s = Math.sqrt(1 - u * u); dx = s * Math.cos(a); dy = u; dz = s * Math.sin(a); }
    dirs.push([dx, dy, dz, 0.55 + rng() * 0.45]);
    const c = i % 3 ? c1 : c2; col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({ size: 1.7, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.visible = false;
  pts.userData.life = rise + life;
  pts.userData.update = (lt) => {
    if (lt < 0 || lt > rise + life) { pts.visible = false; return; }
    pts.visible = true;
    if (lt < rise) {
      const u = lt / rise, e = 1 - (1 - u) * (1 - u), px = x, py = 0.5 + (y - 0.5) * e, pz = z;
      for (let i = 0; i < n; i++) { pos[i * 3] = px; pos[i * 3 + 1] = py - (i % 5) * 0.35 * (1 - u); pos[i * 3 + 2] = pz; }
      mat.opacity = 1; mat.size = 1.2;
    } else {
      const t = lt - rise, k = (1 - Math.exp(-t * 1.8)) / 1.8;
      for (let i = 0; i < n; i++) { const d = dirs[i], r = speed * d[3] * k; pos[i * 3] = x + d[0] * r; pos[i * 3 + 1] = y + d[1] * r - 0.5 * 3.4 * t * t; pos[i * 3 + 2] = z + d[2] * r; }
      mat.opacity = Math.max(0, 1 - Math.pow(t / life, 2.2)); mat.size = 1.9 - t * 0.2;
    }
    geo.attributes.position.needsUpdate = true;
  };
  return pts;
}

export function build(stage, tl) {
  const scene = stage.scene, D = new Director(stage, tl);
  const grp = () => { const g = new THREE.Group(); scene.add(g); return g; };
  const add = (o, x = 0, y = 0, z = 0, p = scene) => { o.position.set(x, y, z); p.add(o); return o; };
  tl.voices = { Otto: '#7fe0d6', Ruby: '#ff9ac8', Nina: '#c9a0ff', Bo: '#ffe08a', Winnie: '#ff8f7a', Biscuit: '#e2c48d', Crowd: '#cfe8ff', Jam: '#ffd24a' };
  const EVE = { sky: 0x3d4f8c, sun: 0xffd9b0, sunInt: 1.6, sunPos: [-30, 40, 40], hemi: 0.75, env: 0.55, exposure: 1.1 };
  const INSIDE = { sky: 0xf0d9a8, sun: 0xfff0d8, sunInt: 1.5, sunPos: [-10, 40, 40], hemi: 0.9, env: 0.8, exposure: 1.05 };
  const DARKIN = { sky: 0x2a2438, sun: 0xffc890, sunInt: 1.0, sunPos: [-10, 30, 40], hemi: 0.6, env: 0.5, exposure: 1.1 };
  const NIGHT = { sky: 0x070b24, sun: 0xb8c8ff, sunInt: 1.0, sunPos: [-30, 40, 30], hemi: 0.6, env: 0.4, exposure: 1.2 };
  tl.bg.color.set(EVE.sky);
  const mood = (m, dur = 0) => D.mood({ ...m, dur });
  const SP = makeSpelling({ stage, tl, D, scene });
  const snowGround = (w, d, col = SNOW) => B.baseplate(w, d, col);

  // =====================================================  LOCATIONS
  // ---- the town square
  const square = grp();
  square.add(snowGround(140, 90));
  add(B.mesh(B.rbox(140, 0.3, 12, 0.05), 0xb9b3a8, { rough: 0.9, cast: false }), 0, 0.15, 5, square);
  const tower = add(clockTower(), 0, 0, -18, square);
  for (const [x, z, s, r] of [[-44, -24, 1.5, 0], [-34, -30, 1.3, 1], [-52, -10, 1.4, 0], [34, -28, 1.6, 0], [46, -20, 1.3, 0], [54, -6, 1.5, 1], [-24, -32, 1.2, 0], [22, -34, 1.4, 0]]) add(B.tree(s, { round: !!r, color: 0xdceae6 }), x, 0, z, square);
  for (const x of [-14, 14, 30, -30]) add(B.lamp(), x, 0, -6, square);
  add(P.stringLights(-14, 14, 11, -6, 14, 1.4), 0, 0, 0, square);
  const sqLights = square.children[square.children.length - 1];
  tl.fn(0, 5000, (u, lt) => sqLights.userData.pose(lt));
  const frosty = add(snowman(), -18, 0, 3, square);
  const gearSnow = add(gear(1.4), -22.5, 0.5, 8.6, square); gearSnow.rotation.x = -Math.PI / 2 + 0.25;
  const gearBelly = add(gear(1.4), -18, 7.4, 5.65, square); gearBelly.visible = false;
  const cocoa = add(P.stall({ awning: C.blue, goods: 'none', w: 8 }), 22, 0, -3, square);
  add(B.sign('COKELAT PANAS', 7, 1.8, { bg: '#4a2a1a', fg: '#ffd9a0' }), 22, 8.6, -3, square);
  add(P.bench(6), -4, 0, -10, square); add(P.bench(6), 4, 0, -10, square);
  const snowSq = add(snowfall(420, 70, 36, -30, 30, 7), 0, 0, 0, square); tl.fn(0, 5000, (u, lt) => snowSq.userData.update(lt));
  const crowd = []; // night crowd (only appears at midnight)
  // ---- the frozen pond
  const pond = grp();
  pond.add(snowGround(140, 90));
  const ice = add(B.mesh(B.cyl(17, 17, 0.35, 48), 0xbfe6ff, { rough: 0.05, metal: 0.1, cast: false }), 0, 0.18, 2, pond);
  add(B.mesh(B.cyl(18.2, 18.4, 0.3, 48), SNOW), 0, 0.1, 2, pond);
  for (const [x, z, s, r] of [[-40, -14, 1.5, 0], [-30, -22, 1.4, 0], [-48, 6, 1.3, 1], [40, -16, 1.6, 0], [30, -26, 1.3, 0], [50, 4, 1.4, 0], [-8, -30, 1.4, 1], [12, -32, 1.5, 0]]) add(B.tree(s, { round: !!r, color: 0xdceae6 }), x, 0, z, pond);
  add(P.bench(6), 24, 0, 14, pond); add(P.rockPile(4, 3, 0xcfd6e0), -26, 0, 16, pond);
  const snowPd = add(snowfall(380, 70, 36, -30, 30, 11), 0, 0, 0, pond); tl.fn(0, 5000, (u, lt) => snowPd.userData.update(lt));
  // ---- the lantern market
  const market = grp();
  market.add(snowGround(150, 90));
  add(B.mesh(B.rbox(150, 0.3, 11, 0.05), 0xb9b3a8, { rough: 0.9, cast: false }), 0, 0.15, 6, market);
  const stalls = [[-24, 0xd01012], [-8, C.orange], [8, C.green]].map(([x, c]) => add(P.stall({ awning: c, goods: 'none', w: 10 }), x, 0, -6, market));
  add(B.sign('MANISAN BO', 8, 2, { bg: '#7a2e1a', fg: '#ffe9b0' }), 8, 9.6, -6, market);
  const lanternCols = [0xff4a3a, 0xffb02e, 0x5ad07a, 0x4aa8ff, 0xff7ad0, 0xffe45a];
  for (let i = 0; i < 14; i++) add(lantern(lanternCols[i % 6]), -38 + i * 5.8, 0, 12 - (i % 2) * 28, market);
  add(P.stringLights(-40, 40, 12.5, -14, 22, 2.2), 0, 0, 0, market);
  const mkLights = market.children[market.children.length - 1];
  tl.fn(0, 5000, (u, lt) => mkLights.userData.pose(lt));
  for (const [x, z, s] of [[-50, -22, 1.5], [-40, -28, 1.3], [46, -24, 1.5], [56, -10, 1.4]]) add(B.tree(s, { color: 0xdceae6 }), x, 0, z, market);
  const snowMk = add(snowfall(380, 75, 36, -30, 30, 13), 0, 0, 0, market); tl.fn(0, 5000, (u, lt) => snowMk.userData.update(lt));
  // ---- Bo's bakery (inside)
  const bakery = grp();
  add(P.room({ w: 40, d: 24, h: 15, floor: 0xb9895a, wall: 0xf3e6c8, trim: 0x8b5a2b, winSky: 0x1a2250 }), 0, 0, 0, bakery);
  add(P.oven(), -6, 0, -9, bakery); add(P.counter(16), 10, 0, 3, bakery); add(P.shelf(10, 2, 5), 14, 0, -10, bakery);
  add(B.mesh(B.rbox(9, 0.5, 4, 0.1), 0xd9a45b), -16, 3.2, 4, bakery); // baking table
  for (const x of [-18, -14]) for (const z of [2.6, 5.4]) add(B.mesh(B.cyl(0.25, 0.25, 3, 8), C.brown), x, 1.6, z, bakery);
  const trays = []; for (let i = 0; i < 5; i++) { const c = B.mesh(B.cyl(1.0, 1.0, 0.3, 20), 0xd49a52); add(c, -18.5 + i * 1.8, 3.7, 4 + ((i % 2) ? 0.7 : -0.7), bakery); trays.push(c); }
  const cutter = add(gear(1.0, 10, 0xb99a4a), 9.4, 4.4, 3.4, bakery); cutter.rotation.x = -Math.PI / 2 + 0.5; cutter.scale.setScalar(0.8);
  const buttonCookie = B.mesh(B.cyl(0.9, 0.9, 0.35, 24), 0xc98a3a, { rough: 0.7 }); buttonCookie.rotation.x = Math.PI / 2;
  for (const [x, z] of [[-0.25, 0.25], [0.25, -0.25]]) { const hh = B.mesh(B.cyl(0.1, 0.1, 0.4, 8), 0x6b3a1e); hh.rotation.x = Math.PI / 2; hh.position.set(x, z, 0); buttonCookie.add(hh); }
  buttonCookie.position.set(10, 4.6, 5.2); bakery.add(buttonCookie);
  const cookieBelly = add(B.mesh(B.cyl(1.0, 1.0, 0.4, 24), 0xc98a3a, { rough: 0.7 }), -18, 7.4, 5.5, square); cookieBelly.rotation.x = Math.PI / 2; cookieBelly.visible = false; D.seen.add(cookieBelly);
  for (const [x, y] of [[-0.3, 0.25], [0.3, -0.25]]) { const hh = B.mesh(B.cyl(0.12, 0.12, 0.5, 8), 0x6b3a1e); hh.position.set(x, 0, y); cookieBelly.add(hh); }
  // ---- inside the clock tower
  const works = grp();
  add(P.room({ w: 46, d: 26, h: 30, floor: 0x6a5a4a, wall: 0x7a6a58, trim: 0x4a3a2a, win: false }), 0, 0, 0, works);
  let tFix = 1e9; const phase = (t) => Math.max(0, t - tFix);
  const spinners = [];
  const wallGear = (r, teeth, x, y, k, col = 0xb08a3a) => { const g = add(gear(r, teeth, col), x, y, -11.4, works); spinners.push({ g, k }); return g; };
  wallGear(6.5, 18, -12, 15, 0.8); wallGear(4.2, 12, -3.4, 21, -1.2); wallGear(5.2, 14, -4, 7, -1.0); wallGear(3.4, 10, 8, 23, 1.4); wallGear(7.0, 20, 14, 9, 0.7);
  const slot = add(B.mesh(B.cyl(0.5, 0.5, 1.4, 12), C.dark), 0, 14, -11.1, works); slot.rotation.x = Math.PI / 2;
  const bigGear = add(gear(3.2, 14, 0xf2b705), 0, 14, -10.4, works); bigGear.visible = false; spinners.push({ g: bigGear, k: 1.0 });
  const pend = new THREE.Group(); pend.position.set(2, 26, -11); works.add(pend);
  pend.add(B.at(B.mesh(B.cyl(0.14, 0.14, 12, 8), C.dark), 0, -6, 0)); pend.add(B.at(B.mesh(B.cyl(1.8, 1.8, 0.5, 24), 0xf2b705, { metal: 0.5 }), 0, -12.4, 0)).rotation.x = Math.PI / 2;
  const wheel = add(new THREE.Group(), 15, 5, -4, works);
  wheel.add(B.mesh(B.cyl(4.0, 4.0, 0.7, 28), 0x6a4a2a)); wheel.children[0].rotation.x = Math.PI / 2;
  for (let i = 0; i < 6; i++) { const sp = B.mesh(B.rbox(0.5, 8.4, 0.5, 0.1), 0x8a5a2b); sp.rotation.z = (i / 6) * Math.PI; wheel.add(sp); }
  const handle = B.mesh(B.rbox(0.6, 0.6, 2.6, 0.1), C.red); handle.position.set(3.6, 0, 1.4); wheel.add(handle);
  wheel.rotation.y = -0.5;
  tl.fn(0, 5000, (u, lt, t) => { const p = phase(t); spinners.forEach(({ g, k }) => (g.rotation.z = k * p)); pend.rotation.z = 0.4 * Math.sin(p * 2.6); });
  add(B.mesh(B.rbox(3.2, 24, 3.2, 0.2), 0x4a3a2a), -20, 12, 0, works); // post
  add(B.mesh(B.rbox(9, 0.6, 6, 0.1), 0x6a4a2a), 12, 2.4, 8, works); // workbench
  const stairs = add(new THREE.Group(), -19, 0, 6, works); for (let i = 0; i < 8; i++) stairs.add(B.at(B.mesh(B.rbox(7, 0.6, 3.4, 0.08), 0x8a6a4a), 0, 0.5 + i * 0.7, -i * 1.2 + 4));

  // =====================================================  CAST
  const otto = B.minifig({ torso: C.teal, legs: C.dark, arms: C.teal, hair: { style: 'short', color: 0x5a3417 }, face: 'smile', scale: 0.88 });
  const ruby = B.minifig({ torso: C.red, legs: C.blue, arms: C.red, hair: { style: 'pony', color: 0xb5651d }, hat: 'party', face: 'smile', scale: 0.88 });
  const nina = B.minifig({ torso: 0x6b3fa0, legs: C.dark, arms: 0x6b3fa0, hair: { style: 'bun', color: 0xc9c9d6 }, face: 'smile' });
  const bo = B.minifig({ torso: C.white, legs: C.black, arms: C.white, hat: 'chef', face: 'laugh', print: (x) => { x.fillStyle = '#c0392b'; x.fillRect(34, 36, 60, 70); x.fillStyle = '#fff'; x.fillRect(48, 50, 32, 8); } });
  const biscuit = B.dog({ color: C.tan, ear: C.brown, scale: 0.95 });
  const winnie = P.bird(0xe0503a);
  [[otto, 'Otto'], [ruby, 'Ruby'], [nina, 'Nina'], [bo, 'Bo'], [biscuit, 'Biscuit'], [winnie, 'Winnie']].forEach(([a, n]) => { scene.add(a); tl.cast(a, n); a.visible = false; D.seen.add(a); a.position.y = a === winnie ? 0 : 0.3; });
  const goldBall = B.mesh(new THREE.SphereGeometry(0.9, 14, 10), 0xf2b705, { metal: 0.6, rough: 0.25 }); scene.add(goldBall); goldBall.visible = false; D.seen.add(goldBall);
  const digits = []; for (let i = 10; i >= 1; i--) { const s = B.sign(String(i), 8, 6, { bg: '#101840', fg: '#ffd23c' }); add(s, 24, 21, -16, square); s.visible = false; D.seen.add(s); digits.push(s); }
  const hny = B.sign('SELAMAT TAHUN BARU 2027', 22, 5, { bg: '#101840', fg: '#ffd23c' }); add(hny, 0, 46, -16, square); hny.visible = false; D.seen.add(hny);
  const stars = B.starfield(500, 200); stars.material.fog = false; square.add(stars);
  D.subject(tower.userData.faceGroup, 'Jam Besar', 'lonceng'); D.subject(frosty, 'Frosty', 'manusia salju'); D.subject(gearSnow, 'berkilau'); D.subject(gearBelly, 'pusar', 'matahari kecil');
  D.subject(bigGear, 'roda gigi', 'Roda Gigi Emas'); D.subject(cutter, 'cetakan'); D.subject(ice, 'kolam', 'es'); D.subject(cocoa, 'cokelat panas');
  const sc = (...ls) => ls.forEach(([a, t, o]) => D.say(a, t, o));
  const clockTo = (h, m, dur = 0.01, ez = 'inOut') => { const total = h * 60 + m; D.tl.turn(tower.userData.mn, { z: -total * Math.PI / 30 }, D.t, dur, ez); D.tl.turn(tower.userData.hr, { z: -total * Math.PI / 360 }, D.t, dur, ez); };
  const conf = (x, y, z, seed) => { const c = B.confetti({ origin: new THREE.Vector3(x, y, z), spread: 12, up: 18, life: 5.5, seed }); square.add(c); c.visible = false; return c; };
  clockTo(20, 30);

  // =====================================================  CH 1 — FROSTY
  D.music('frosty'); mood(EVE); D.place(square);
  D.enter(otto, -12, 9, -2.2, 0.3); D.enter(ruby, -25, 10, 2.2, 0.3); D.enter(biscuit, -18, 14, 3.14, 0.3);
  D.wide([-12, 14, 50], [-12, 8, 0], { fov: 36, drift: 7, to: [-16, 11, 40] });
  D.chapter("Episode 4", "Hitung Mundur Tahun Baru yang Seru", 4.4);
  D.narrate("Malam terakhir tahun ini di Kota Brick, dan salju turun pelan-pelan.", { gap: 0.2 });
  D.narrate("Otto dan Ruby sedang membuat manusia salju terbaik yang pernah ada di kota.");
  D.frame([otto, ruby], { dist: 30, lookH: 6 });
  sc([otto, "Oke. Satu sekop salju lagi di kepalanya."], [ruby, "Otto, dia sudah lebih tinggi dari tiang lampu."], [otto, "Berarti ukurannya pas. Halo, Frosty!", { anim: 'wave' }]);
  D.sfx('bark'); D.shout("Guk!", 1.6, 'Biscuit');
  sc([ruby, "Kata Biscuit, Frosty butuh topi."], [otto, "Aku bawa satu. Punya Kakek. Baunya agak seperti keju."], [ruby, "Pas sekali. Frosty suka keju. Kelihatan kok.", { face: 'laugh' }]);
  sc([otto, "Sekarang mata, hidung, dan syal. Dan kancing."], [ruby, "Manusia salju pasti butuh kancing."], [otto, "Kita cuma punya dua kancing arang. Perutnya butuh yang besar."]);
  D.sfx('whoosh'); D.shout("Gali, gali, gali!", 2.2, 'Biscuit');
  sc([ruby, "Biscuit, kamu menemukan apa?"], [biscuit, "Guk guk!", { anim: 'excited' }]);
  D.sfx('sparkle'); D.cut([-14, 5, 22], [-22.5, 1, 8.6], 34);
  sc([ruby, "Wah. Berkilau. Emas. Dan berat!", { anim: 'wow' }], [otto, "Kayak matahari kecil dari emas yang punya gigi."]);
  sc([ruby, "Aku nggak peduli itu apa. Itu pusar yang sempurna!", { anim: 'cheer' }], [otto, "Frosty akan jadi manusia salju paling mewah di kota."]);
  D.sfx('pop'); D.tl.hide(gearSnow, D.t); D.tl.show(gearBelly, D.t);
  D.cut([-18, 9, 26], [-18, 7.4, 5], 32);
  sc([ruby, "Lihat dia. Dia memakai medali emas!", { face: 'laugh' }], [otto, "Frosty, kamu resmi selesai."]);
  sc([ruby, "Apa harapan Tahun Baru-mu, Otto?"], [otto, "Aku ingin jadi lebih berani. Aku nggak terlalu suka gelap."], [ruby, "Gelap itu cuma siang yang lampunya dimatikan."]);
  sc([otto, "Kalau kamu?"], [ruby, "Aku ingin bisa bersiul. Aku sudah berlatih setahun penuh."], [otto, "Ayo coba!"]);
  D.sfx('whistle'); D.shout("Fuuu.... fuuuu.... fu!", 2.6, 'Ruby');
  sc([ruby, "Hampir!", { face: 'wink' }], [otto, "Itu suara angin yang bagus sekali.", { face: 'laugh' }]);
  D.sfx('bark'); sc([biscuit, "Guk guk guk!", { anim: 'excited' }]);
  sc([otto, "Jangan sekarang, Biscuit. Kami lagi merayakan."]);
  D.narrate("Tapi keputusan kecil berwarna emas itu akan menimbulkan masalah yang sangat besar.");
  D.sfx('sparkle');

  // =====================================================  CH 2 — THE BIG CLOCK
  D.chapter("Bab 1", "Jam Besar Berhenti", 3.0);
  D.music('morning'); clockTo(20, 55);
  D.put(otto, -4, 9, 1.0, 0.3); D.put(ruby, -12, 11, 0.8, 0.3); D.put(biscuit, -8, 14, 0.5, 0.3);
  D.enter(nina, 6, 9, -1.2, 0.3); D.enter(winnie, 16, 7, -1.5, 0);
  D.wide([-4, 16, 56], [0, 12, -4], { fov: 38, drift: 6, to: [0, 14, 46] });
  D.narrate("Nina, penjaga Jam Besar, berjalan melintasi alun-alun membawa lentera.", { gap: 0.2 });
  D.go(nina, 3, 9, 2.0);
  D.frame([nina, otto], { dist: 26, lookH: 6 }); D.chat(nina, otto);
  sc([nina, "Selamat malam, Otto! Selamat malam, Ruby! Sudah siap menunggu tengah malam?"], [otto, "Kami akan begadang semalaman!"], [nina, "Semalaman? Berani sekali. Baru pukul sembilan, lho."]);
  sc([ruby, "Nina, kenapa semua orang suka sekali pada Jam Besar?"], [nina, "Karena tepat tengah malam, dia berdentang dua belas kali."], [nina, "Lalu kembang api menyala di seluruh kota."]);
  sc([otto, "Dan semua orang menghitung mundur bersama-sama!"], [nina, "Sepuluh, sembilan, delapan... Itu menit favoritku sepanjang tahun."]);
  sc([nina, "Sudah empat puluh tahun aku memutar Jam Besar setiap malam Tahun Baru."], [ruby, "Empat puluh tahun! Berarti umur Nenek seratus."], [nina, "Ruby!", { face: 'laugh' }], [ruby, "Maaf! Sembilan puluh?", { face: 'laugh' }]);
  D.sfx('laughtrack');
  sc([nina, "Dengar. Ini suara jam terbaik di dunia."]);
  D.cut([2, 16, 34], [0, 17, -14], 36);
  D.sfx('tick'); D.sfx('tick', 0.9); D.sfx('tick', 1.8); D.shout("Tik... tok... tik... tok...", 3.4, 'Jam'); D.sfx('tick', 0.6);
  clockTo(21, 0, 3.0, 'linear'); D.sfx('ding', 3.0);
  sc([ruby, "Kencang sekali!"], [otto, "Dan merdu!"]);
  D.sfx('creak'); D.shake(0.8, 0.3); D.shout("Tik... tok... ti...", 2.4, 'Jam');
  D.sfx('thud'); D.shake(1.0, 0.4);
  D.narrate("Lalu Jam Besar itu berhenti.", { gap: 0.6 });
  sc([nina, "Oh tidak. Ini nggak benar.", { anim: 'scared', face: 'wow' }], [otto, "Kenapa dia berhenti?"], [ruby, "Rusak, ya?"]);
  D.frame([nina, otto], { dist: 24, lookH: 6 });
  sc([nina, "Ini gara-gara Roda Gigi Emas. Yang di tengah-tengah."], [nina, "Tanpa itu, jamnya nggak bisa bergerak. Dan tengah malam nggak bisa berdentang."]);
  sc([ruby, "Tengah malam nggak akan datang?", { anim: 'wow' }], [otto, "Tapi tengah malam selalu datang!"], [nina, "Tengah malam datang sendiri, Sayang. Lonceng dan kembang apinya yang nggak."]);
  sc([otto, "Berapa lama lagi waktu kita?"], [nina, "Biar Nenek hitung dengan tepat."], [nina, "Tiga jam lagi sebelum pukul dua belas."]);
  sc([ruby, "Kalau begitu kita cari! Bentuknya seperti apa?"], [nina, "Emas. Berat. Bulat, dengan gigi di sekeliling tepinya. Sebesar piring makan."]);
  sc([otto, "Roda emas yang bergigi?"], [nina, "Minggu lalu Nenek lepas untuk dipoles. Nenek taruh di meja kerja... dan sekarang hilang."]);
  D.sfx('bark'); sc([biscuit, "Guk! Guk guk!", { anim: 'excited' }]);
  sc([ruby, "Biscuit, kita lagi buru-buru."], [nina, "Dia bersemangat. Dia mau membantu."]);
  D.sfx('squeak'); D.act(winnie, 'hop', 2.0);
  sc([winnie, "Cuit! Kemarin aku lihat sesuatu yang keemasan di kolam beku!", { anim: 'talk' }]);
  sc([otto, "Kolam beku! Itu petunjuk terbaik kita."], [nina, "Bawa jam saku Nenek. Jam ini nggak pernah berhenti, dan selalu tepat."]);
  sc([nina, "Nenek tunggu di sini dan menyiapkan semuanya. Pergilah, kalian berdua. Bawakan roda gigi Nenek."], [ruby, "Kami nggak akan mengecewakan tengah malam!", { anim: 'cheer' }]);

  SP.lesson({ word: 'JAM', syl: ['JAM'], icon: 'jam', say: 'jam', fact: 'Jam menunjukkan waktu. Tahun Baru dimulai tepat pukul dua belas malam.' });

  // =====================================================  CH 3 — THE FROZEN POND
  D.chapter("Bab 2", "Kolam yang Membeku", 3.0);
  D.music('playful'); D.place(pond); D.hide(nina); D.hide(winnie);
  D.enter(otto, -8, 15, 0.6, 0.55); D.enter(ruby, 6, 15, -0.6, 0.55); D.enter(biscuit, 0, 21, 3.14, 0.55); D.enter(winnie, 14, 18, -1.2, 0);
  D.wide([-14, 14, 52], [0, 4, 6], { fov: 36, drift: 6, to: [-8, 11, 44] });
  D.narrate("Kolam beku itu berkilauan di bawah cahaya lentera.", { gap: 0.2 });
  D.frame([otto, ruby], { dist: 26, lookH: 5 });
  sc([otto, "Sekarang pukul sepuluh. Dua jam lagi."], [ruby, "Di mana Winnie melihat benda emas itu?"]);
  sc([winnie, "Di sana! Di tengah-tengah es!", { anim: 'talk' }], [otto, "Kalau begitu kita main seluncur!"]);
  D.sfx('whoosh'); D.tl.walk(otto, -5.5, 5.5, D.t, 2.4, { run: true }); D.tl.walk(ruby, 5.5, 5.5, D.t, 2.4, { run: true }); D.tl.walk(biscuit, 0, 12.5, D.t + 0.2, 2.4, { run: true }); D.wait(2.6);
  D.sfx('thud'); D.act(otto, 'scared', 1.4); D.act(ruby, 'scared', 1.4);
  sc([otto, "Wah! Wah! Waaah!", { anim: 'scared' }], [ruby, "Kenapa lantainya licin banget?!", { anim: 'scared' }]);
  D.sfx('laughtrack'); D.shout("Bruk!", 1.2, 'Biscuit');
  sc([ruby, "Itu es, Otto. Kolamnya terbuat dari es."], [otto, "Sekarang aku tahu.", { face: 'laugh' }]);
  D.cut([6, 6, 30], [0, 1, 6], 34);
  sc([ruby, "Lihat! Ada yang keemasan di bawah es!", { anim: 'wow' }], [otto, "Aku lihat! Berkilau!"]);
  D.sfx('sparkle'); sc([otto, "Hati-hati. Pelan-pelan. Ketuk sedikit saja."]);
  D.sfx('thud'); D.shake(0.3, 0.2); D.sfx('crackle'); D.shout("Tuk... tuk... krak!", 2.4, 'Es');
  D.put(goldBall, 2.5, 8, 0, 1.1); D.show(goldBall);
  sc([ruby, "Bulat, emas, dan berkilau!", { anim: 'cheer' }], [otto, "Itu dia! Kita menemukannya! Kita berhasil!"]);
  D.sfx('bark'); D.act(biscuit, 'jump', 1.4);
  sc([biscuit, "GUK! GUK GUK!", { anim: 'jump' }]);
  sc([ruby, "Tunggu. Nggak ada giginya sama sekali. Ini bola."], [otto, "Bola emas dengan lonceng di dalamnya."]);
  sc([winnie, "Aduh. Salah benda emas. Maaf!", { anim: 'talk' }]);
  D.sfx('ding'); D.shout("Kring kring kring!", 2.2, 'Biscuit');
  sc([otto, "Biscuit, ini punyamu?"], [ruby, "Dia kehilangan ini musim dingin lalu! Lihat ekornya bergoyang!"]);
  sc([otto, "Jangan minta maaf, Winnie. Lihat betapa senangnya dia.", { face: 'smile' }], [ruby, "Satu misteri selesai. Cuma bukan yang kita cari."]);
  sc([otto, "Ayo. Tinggal dua jam. Kita harus menemukan yang asli."], [winnie, "Coba ke pasar lentera! Bo menjual semua benda berkilau!"]);

  // =====================================================  CH 4 — THE LANTERN MARKET
  D.chapter("Bab 3", "Pasar Lentera", 3.0);
  D.music('wonder'); D.place(market); D.tl.hide(goldBall, D.t); D.hide(winnie);
  D.enter(otto, -14, 14, 0.4, 0.3); D.enter(ruby, -6, 15, -0.2, 0.3); D.enter(biscuit, -10, 20, 3.14, 0.3); D.enter(bo, 8, 5, 0.0, 0.3);
  D.wide([-16, 15, 52], [0, 7, 0], { fov: 36, drift: 6, to: [-8, 12, 44] });
  D.narrate("Ratusan lentera kertas menyala di atas kios-kios pasar.", { gap: 0.2 });
  D.go(otto, 2, 12, 2.6); D.go(ruby, 5, 14, 2.8); D.go(biscuit, 0, 19, 2.8);
  D.frame([otto, ruby], { dist: 26, lookH: 5 });
  sc([ruby, "Cantik sekali. Aku bisa di sini semalaman."], [otto, "Kita cuma punya waktu sampai tengah malam, Ruby."], [ruby, "Aku tahu. Tapi lihat yang biru itu!"]);
  sc([bo, "Ho ho ho! Pembeli! Mau apa? Kue kering? Cokelat panas? Topi hangat?", { anim: 'cheer' }]);
  sc([otto, "Halo, Bo! Pernah lihat roda emas bergigi?"], [bo, "Roda emas bergigi?", { face: 'wow' }], [bo, "Oh, ada! Persis di sini!"]);
  D.sfx('tada'); D.cut([6, 9, 26], [8, 3.5, -4], 34);
  sc([bo, "Taraa! Roda gigi emasku yang terkenal!", { anim: 'cheer' }], [ruby, "Besar sekali! Berkilau! Bergigi!", { anim: 'wow' }], [otto, "Itu dia! Pasti itu!"]);
  D.sfx('pop'); D.shout("Kriuk!", 1.4, 'Ruby');
  sc([ruby, "Hmm. Ini cokelat.", { face: 'laugh' }], [otto, "Ruby! Kamu memakan roda gigi Nina!"], [ruby, "Ini bukan roda gigi Nina. Ini enak."]);
  sc([bo, "Ha ha ha! Itu roda gigi cokelat emas untuk camilan tengah malam!"], [bo, "Dibungkus kertas emas. Setiap Tahun Baru aku membuatnya satu."]);
  sc([otto, "Bentuknya pas sekali. Tapi sama sekali nggak berat."], [bo, "Berat? Kenapa cokelat harus berat?"]);
  sc([ruby, "Kami mencari Roda Gigi Emas yang asli. Jam Besar berhenti!"], [bo, "Jam Besar?! Tapi hitung mundurnya! Kembang apinya! Kue tengah malamku!", { anim: 'scared' }]);
  D.cut([4, 8, 28], [6, 5, 4], 34);
  sc([bo, "Aku bantu. Pikir. Emas. Berat. Bulat."], [bo, "Ruby, ada benda emas di mantelmu!"], [ruby, "Itu bros-ku. Bentuknya bunga, bukan roda gigi."]);
  sc([otto, "Bo, ada yang meninggalkan benda berkilau di kiosmu?"], [bo, "Hmm. Nggak ada di sini. Tapi ovenku punya gagang emas! Ayo ke toko roti."]);
  sc([bo, "Kue panas akan menghangatkan kalian. Malam ini panjang dan dingin."], [ruby, "Itu ide terbaik sejauh ini.", { anim: 'cheer' }]);
  D.sfx('bark'); sc([biscuit, "Guk! Guk guk!", { anim: 'excited' }]);
  sc([bo, "Biscuit juga mau kue. Semuanya ikut aku!"]);

  SP.lesson({ word: 'LENTERA', syl: ['LEN', 'TE', 'RA'], icon: 'lentera', say: 'lentera', fact: 'Lentera memberi cahaya yang hangat di malam hari.' });

  // =====================================================  CH 5 — BO'S BAKERY
  D.chapter("Bab 4", "Toko Roti Bo", 3.0);
  D.music('cozy'); D.place(bakery); mood(INSIDE); D.hide(biscuit);
  D.enter(bo, -6, 4, 0.8, 0.3); D.enter(otto, 4, 9, -0.3, 0.3); D.enter(ruby, -10, 12, 0.5, 0.3); D.enter(biscuit, -2, 14, 3.14, 0.3);
  D.wide([-14, 12, 38], [-2, 6, -4], { fov: 36, drift: 5, to: [-8, 10, 32] });
  D.narrate("Toko roti itu berbau gula hangat dan kayu manis.", { gap: 0.2 });
  D.frame([bo, otto], { dist: 24, lookH: 5 });
  sc([bo, "Ini ovenku. Dan ini gagang emasnya!", { anim: 'point' }], [otto, "Berkilau. Tapi nggak punya gigi."]);
  sc([ruby, "Dan menempel di oven."], [bo, "Ya iyalah. Namanya juga gagang.", { face: 'laugh' }]);
  D.sfx('click'); sc([bo, "Kalau yang ini? Cetakan kueku yang berbentuk roda gigi!"]);
  D.cut([2, 8, 24], [9.4, 4.4, 3.4], 34);
  sc([otto, "Emas. Bergigi. Bulat.", { anim: 'wow' }], [ruby, "Ukurannya segenggaman tanganku."]);
  sc([otto, "Kata Nina sebesar piring makan. Ini sebesar kue kering."], [bo, "Sebesar kue kering. Sebesar piring makan. Aduh."]);
  sc([ruby, "Tapi bentuknya pas."], [bo, "Karena aku menirunya dari gambar Jam Besar waktu aku kecil."]);
  sc([bo, "Aku selalu ingin punya roda gigi seperti itu."], [otto, "Kalau begitu kamu orang yang tepat untuk membantu kami."]);
  D.sfx('whoosh'); D.sfx('click', 0.4);
  sc([bo, "Lihat waktunya! Kalian harus terus mencari."], [bo, "Ini. Bawa kue panas. Dan satu yang istimewa, kalau-kalau kalian butuh kancing."]);
  D.sfx('pop'); sc([ruby, "Kue kancing? Buat apa kami butuh kancing?"], [bo, "Karena malam seperti ini selalu punya kebutuhan tak terduga.", { face: 'wink' }]);
  sc([otto, "Terima kasih, Bo. Kamu tukang roti paling baik di Kota Brick."], [bo, "Ah, bisa saja. Aku kan satu-satunya tukang roti di Kota Brick.", { face: 'laugh' }]);
  D.sfx('laughtrack');
  sc([ruby, "Kita cari ke mana lagi?"], [otto, "Aku nggak tahu. Kita sudah ke kolam, pasar, dan toko roti."]);
  sc([otto, "Hampir pukul sebelas. Apa yang harus kita lakukan?"], [bo, "Kembalilah ke alun-alun. Kadang jawabannya ada di tempat kalian mulai."]);
  D.sfx('sparkle'); sc([ruby, "Bijak sekali, padahal yang bicara lagi memegang penggilas adonan.", { face: 'laugh' }]);

  SP.lesson({ word: 'ROTI', syl: ['RO', 'TI'], icon: 'roti', say: 'roti', fact: 'Roti dipanggang di dalam oven sampai harum dan cokelat keemasan.' });

  // =====================================================  CH 6 — NOWHERE LEFT TO LOOK
  D.chapter("Bab 5", "Ke Mana Lagi Mencari?", 3.0);
  D.music('sad'); D.place(square); mood(EVE); D.hide(bo);
  D.enter(otto, -2, 12, 0.4, 0.3); D.enter(ruby, -10, 13, 0.0, 0.3); D.enter(biscuit, -6, 18, 3.14, 0.3); D.enter(winnie, 6, 14, -1.0, 0);
  const wSitO = D.open(otto, 'sit'), wSadR = D.open(ruby, 'sad');
  D.wide([-6, 14, 50], [-4, 8, 0], { fov: 36, drift: 6, to: [-4, 11, 42] });
  D.narrate("Salju terus turun. Jam Besar tetap diam.", { gap: 0.2 });
  D.frame([otto, ruby], { dist: 28, lookH: 5 });
  sc([otto, "Sekarang pukul sebelas lewat dua puluh. Kita sudah mencari ke mana-mana."], [ruby, "Mungkin tahun ini nggak ada Tahun Baru."]);
  sc([otto, "Tentu ada. Kalender nggak butuh lonceng."], [otto, "Tapi nggak akan ada lonceng. Nggak ada kembang api. Nggak ada hitung mundur."]);
  sc([ruby, "Itu hal tersedih yang pernah kudengar.", { anim: 'sad' }], [winnie, "Cuit. Maaf aku menyuruh kalian ke kolam.", { anim: 'talk' }]);
  sc([otto, "Bukan salahmu, Winnie. Kamu sudah berusaha membantu."], [ruby, "Nina pasti sedih sekali. Dia sudah menunggu setahun."]);
  D.sfx('bark'); sc([biscuit, "Guk! Guk guk guk!", { anim: 'excited' }]);
  sc([ruby, "Biscuit, tolong. Jangan sekarang."]);
  D.sfx('bark'); D.sfx('bark', 0.5); sc([biscuit, "GUK! GUK!", { anim: 'jump' }]);
  sc([otto, "Dia menggonggong ke Frosty terus."], [ruby, "Frosty? Kenapa dia menggonggong ke... Frosty...?"]);
  D.cut([-10, 8, 26], [-18, 7, 4], 32);
  D.sfx('sparkle'); D.shout("...", 1.6);
  sc([ruby, "Otto. Lihat perutnya.", { anim: 'wow' }], [otto, "Berkilau kena cahaya lentera."]);
  sc([ruby, "Benda emas. Bulat. Bergigi.", { anim: 'wow' }], [otto, "Tadi kubilang bentuknya seperti matahari kecil bergigi."]);
  D.close(wSitO); D.close(wSadR);
  D.sfx('gasp'); sc([otto, "Sebuah... RODA EMAS!", { anim: 'scared', face: 'wow' }], [ruby, "Itu RODA GIGINYA! Kita membuat pusar Frosty dari roda gigi jam!", { anim: 'jump' }]);
  D.sfx('tada'); sc([otto, "Roda Gigi Emas!", { anim: 'cheer' }], [biscuit, "Guk!", { anim: 'jump' }], [winnie, "Cuit! Dari tadi dia berusaha memberitahu kalian!"]);
  sc([ruby, "Biscuit, kamu jenius. Maaf banget, ya.", { face: 'laugh' }], [otto, "Cepat! Sekarang pukul berapa?"]);
  D.sfx('tick'); sc([ruby, "Pukul sebelas tiga puluh. Tinggal tiga puluh menit!"]);
  sc([otto, "Tapi Frosty butuh pusarnya."], [ruby, "Kita nggak bisa asal mengambilnya. Dia memang manusia salju, tapi dia teman kita."]);
  D.cut([-8, 8, 20], [-18, 7.2, 4], 34);
  sc([ruby, "Frosty, kami minta maaf. Seluruh kota butuh kancingmu malam ini."]);
  sc([ruby, "Kami kasih gantinya. Yang enak. Dari Bo."], [otto, "Terima kasih, Frosty. Kamu manusia salju paling berani yang kukenal."]);
  D.sfx('pop'); D.tl.hide(gearBelly, D.t);
  D.sfx('click'); sc([otto, "Berat. Memang sebesar piring makan."], [ruby, "Biar kupasang kuenya. Nah. Sempurna.", { face: 'wink' }]);
  D.tl.show(cookieBelly, D.t - 1.6);
  sc([otto, "Sekarang lari!", { anim: 'cheer' }], [ruby, "Ke menara! Ayo ayo ayo!"]);

  SP.lesson({ word: 'RODA GIGI', syl: ['RO', 'DA', 'GI', 'GI'], icon: 'rodagigi', say: 'roda gigi', fact: 'Roda gigi punya gigi yang saling mengait, supaya jam bisa berputar.' });

  // =====================================================  CH 7 — RACE TO THE TOWER
  D.chapter("Bab 6", "Berlomba ke Menara", 3.0);
  D.music('chase'); D.place(square);
  D.put(otto, -20, 14, 0.5, 0.3); D.put(ruby, -26, 16, 0.5, 0.3); D.put(biscuit, -22, 20, 0.5, 0.3); D.put(winnie, -14, 17, 0.5, 0);
  D.wide([-34, 12, 46], [-6, 7, 6], { fov: 38 });
  D.go(otto, 0, 6, 4.6, { run: true }); D.go(ruby, -6, 8, 4.8, { run: true }); D.go(biscuit, -3, 11, 4.4, { run: true }); D.go(winnie, 4, 9, 4.2);
  D.shout("Lari, lari, lari!", 2.4, 'Ruby');
  D.cam([-12, 10, 40], [0, 6, 8], 4.2, 'inOut');
  D.shout("Sebelas tiga puluh tiga!", 2.0, 'Otto');
  D.cut([8, 9, 32], [0, 8, -18], 34);
  sc([otto, "Pintunya! Macet!", { anim: 'scared' }]);
  D.sfx('thud'); D.shake(0.4, 0.3);
  sc([ruby, "Penuh salju!"], [otto, "Dorong!"], [ruby, "Aku SUDAH mendorong!"]);
  D.sfx('thud'); D.shake(0.4, 0.3); D.sfx('creak');
  sc([otto, "Bersama! Satu, dua, TIGA!", { anim: 'cheer' }]);
  D.sfx('crash'); D.shake(0.9, 0.5);
  sc([ruby, "Berhasil!"], [otto, "Sekarang naik semua tangga!"]);

  D.chapter("Bab 7", "Di Dalam Jam Besar", 2.8);
  D.music('sneaky'); D.place(works); mood(DARKIN); D.hide(winnie);
  D.enter(otto, -12, 9, 0.8, 0.3); D.enter(ruby, -4, 10, 0.5, 0.3); D.enter(biscuit, -8, 14, 0.3, 0.3); D.enter(nina, 8, 6, -0.9, 0.3); D.enter(winnie, 16, 12, -1.5, 0);
  D.wide([-14, 10, 48], [0, 12, -6], { fov: 38, drift: 5, to: [-6, 12, 40] });
  D.narrate("Tangganya curam dan gelap. Otto memegang lentera erat-erat.", { gap: 0.2 });
  D.frame([otto, ruby], { dist: 22, lookH: 5 });
  sc([ruby, "Otto, kamu baik-baik saja?"], [otto, "Di sini gelap. Agak seram. Tapi aku yang jalan duluan.", { face: 'smile' }]);
  sc([ruby, "Katanya kamu ingin lebih berani."], [otto, "Iya. Aku lagi melakukannya sekarang.", { anim: 'cheer' }]);
  D.sfx('click'); D.sfx('tick', 0.5);
  D.cut([-2, 11, 34], [4, 8, -6], 36);
  sc([nina, "Otto! Ruby! Kalian datang!", { anim: 'cheer' }], [ruby, "Kami menemukannya, Nina!"]);
  sc([nina, "Di mana?", { anim: 'wow' }], [otto, "Itu pusar Frosty. Ceritanya panjang sekali."]);
  sc([nina, "Frosty?", { face: 'wow' }], [ruby, "Manusia salju. Dia meminjamkannya pada kami. Dia manusia salju yang sangat baik."]);
  D.sfx('laughtrack'); sc([nina, "Sudah pukul sebelas empat puluh lima. Nggak ada waktu terbuang."]);
  D.cut([-6, 9, 24], [0, 14, -10], 34);
  sc([nina, "Ini lubangnya. Pegang roda giginya lurus. Lurus!"]);
  D.sfx('click'); D.sfx('boing', 0.4); D.tl.show(bigGear, D.t); D.tl.pop(bigGear, D.t, 0.3, false); tFix = D.t + 8.0;
  sc([otto, "Pas!", { anim: 'cheer' }], [ruby, "Dia berputar!"]);
  sc([nina, "Masih harus diputar. Roda yang besar! Semuanya bersama-sama!"], [otto, "Biscuit juga?"], [nina, "Terutama Biscuit."]);
  D.sfx('whoosh'); D.go(otto, 11, 4, 1.6); D.go(ruby, 15, 3, 1.6); D.go(nina, 20, 5, 1.6); D.go(biscuit, 14, 8, 1.6, { run: true }); D.wait(1.8);
  D.cut([10, 8, 22], [15, 5, -4], 36);
  D.sfx('creak'); D.tl.turn(wheel, { z: -Math.PI * 4 }, D.t, 6.0, 'inOut'); D.sfx('creak', 1.4); D.sfx('creak', 2.8);
  sc([nina, "Hup! Hup!", { anim: 'cheer' }], [otto, "Berat sekali!"]);
  sc([ruby, "Ayo, Winnie! Tarik tuasnya!"], [winnie, "Cuit cuit! Aku menarik!", { anim: 'talk' }]);
  sc([nina, "Lebih cepat! Hampir sebelas lima puluh lima!"], [biscuit, "Guk! Guk!", { anim: 'excited' }]);
  D.sfx('tick'); D.sfx('tick', 0.5); D.sfx('tick', 1.0); D.sfx('tick', 1.5);
  sc([otto, "Dengar! Dia berdetak!", { anim: 'cheer' }], [ruby, "Tik, tok, tik, tok!"]);
  D.sfx('tada'); sc([nina, "Berhasil! Jam Besar hidup lagi!"]);
  sc([nina, "Cepat! Ke luar! Kalian harus melihat hitung mundur dari alun-alun!", { anim: 'cheer' }], [otto, "Tapi bagaimana turunnya?"], [nina, "Pakai perosotan!"]);
  D.sfx('whoosh'); D.shout("Wiii!", 2.0, 'Ruby');

  // =====================================================  CH 8 — MIDNIGHT
  D.chapter("Bab 8", "Tengah Malam", 3.0);
  D.music('wonder'); D.place(square); mood(NIGHT); D.hide(winnie);
  clockTo(23, 52);
  const crowdCols = [[C.red, C.blue], [C.green, C.dark], [C.orange, C.black], [C.purple, C.blue], [C.pink, C.dark], [C.yellow, C.black], [C.blue, C.dark], [C.teal, C.black], [C.red, C.dark], [C.green, C.blue]];
  crowdCols.forEach(([t, l], i) => { const m = B.minifig({ torso: t, legs: l, arms: t, hair: { style: i % 2 ? 'short' : 'pony', color: [0x2a1a0a, 0x8a5a2b, 0xd9a45b][i % 3] }, hat: i % 3 === 0 ? 'party' : null, face: 'smile', scale: 0.9 }); scene.add(m); tl.cast(m, 'Crowd'); m.visible = false; D.seen.add(m); crowd.push(m); });
  crowd.forEach((m, i) => { const x = -34 + (i % 5) * 16 + (Math.floor(i / 5) ? 8 : 0), z = -6 - Math.floor(i / 5) * 6; D.enter(m, x, z, 0, 0.3); D.act(m, 'dance', 140, { speed: 6 + (i % 4) }); });
  D.enter(nina, 6, 9, -0.5, 0.3); D.enter(otto, -6, 10, 0.3, 0.3); D.enter(ruby, -14, 11, 0.4, 0.3); D.enter(biscuit, -10, 15, 3.14, 0.3); D.enter(winnie, 2, 14, -1.3, 0);
  D.wide([-10, 14, 56], [0, 14, -10], { fov: 38, drift: 8, to: [-6, 16, 46] });
  D.narrate("Semua orang di Kota Brick berkumpul di alun-alun menunggu tengah malam.", { gap: 0.2 });
  D.frame([otto, ruby], { dist: 28, lookH: 6 });
  sc([ruby, "Lihat seluruh kota! Semuanya datang!"], [otto, "Dan Jam Besar berdetak!"]);
  sc([nina, "Sekarang pukul sebelas lima puluh lima. Lima menit lagi."], [ruby, "Ini lima menit terpanjang sepanjang masa."]);
  D.sfx('tick'); sc([otto, "Nina, terima kasih. Sudah mengizinkan kami membantu."], [nina, "Kalian bukan cuma membantu. Kalian menyelamatkan tengah malam."]);
  sc([nina, "Nenek punya hadiah untuk kalian. Dua lencana Penjaga Kehormatan."], [ruby, "Akan kusimpan selamanya!", { anim: 'cheer' }], [otto, "Walaupun kami mengubah Roda Gigi Emas jadi pusar?"], [nina, "Justru karena itu.", { face: 'laugh' }]);
  D.sfx('laughtrack');
  D.narrate("Lalu seluruh alun-alun menjadi hening.", { gap: 0.4 });
  clockTo(23, 59.83); D.wait(0.1);
  D.cut([6, 12, 44], [0, 22, -16], 38);
  sc([nina, "Saatnya! Semuanya! Bersama-sama!", { anim: 'cheer' }]);
  // countdown: ten digits, ten seconds, hands sweeping to twelve
  D.music('countdown'); clockTo(24, 0, 10, 'linear');
  digits.forEach((d, i) => { D.sfx('countdown', i); D.tl.show(d, D.t + i); if (i) D.tl.hide(digits[i - 1], D.t + i); });
  D.cam([4, 18, 46], [8, 21, -16], 10, 'inOut', 36);
  D.tl.say('Crowd', "SEPULUH... SEMBILAN... DELAPAN... TUJUH...", D.t, 4); D.tl.say('Crowd', "ENAM... LIMA... EMPAT...", D.t + 4, 3); D.tl.say('Crowd', "TIGA... DUA... SATU...", D.t + 7, 3); D.wait(10.2);
  D.tl.hide(digits[9], D.t);
  D.music('triumph'); D.sfx('go'); D.sfx('tada'); D.shake(0.6, 0.2);
  // midnight: twelve chimes and a sky full of fireworks
  D.tl.show(hny, D.t + 0.2);
  const burstCols = [[0xffd24a, 0xff7a3a], [0xff5a8a, 0xffffff], [0x5ab4ff, 0xa8ffea], [0x7aff7a, 0xffff6a], [0xc07aff, 0xff9ad0], [0xff6a3a, 0xffd24a]];
  const spots = [[-26, 40, -34], [0, 48, -40], [26, 40, -34], [-40, 32, -30], [40, 32, -30], [-12, 54, -44], [14, 56, -44], [0, 36, -30], [-30, 50, -40], [30, 50, -40], [-4, 44, -36], [18, 38, -32]];
  const f0 = D.t; const fws = [];
  for (let i = 0; i < 12; i++) { const [x, y, z] = spots[i], [a, b] = burstCols[i % 6]; const fw = firework({ x, y, z, color: a, color2: b, seed: 40 + i, ring: i % 4 === 3, count: 150 }); scene.add(fw); fws.push([fw, f0 + i * 0.95]); }
  fws.forEach(([fw, t0]) => { tl.fn(0, 5000, (u, lt, t) => fw.userData.update(t - t0)); tl.sfx('whistle', t0, { vol: 0.5 }); tl.sfx('boom', t0 + 1.0, { vol: 0.7 }); tl.sfx('crackle', t0 + 1.5, { vol: 0.5 }); });
  for (let i = 0; i < 12; i++) D.sfx('ding', i * 0.95);
  D.cam([-4, 8, 50], [0, 38, -30], 11, 'inOut', 42);
  D.shout("SELAMAT TAHUN BARU!", 3.4, 'Crowd'); D.sfx('cheer');
  sc([otto, "Ruby! Lihat! Kembang api!", { anim: 'cheer' }], [ruby, "Selamat Tahun Baru, Otto!", { anim: 'jump' }]);
  sc([otto, "Selamat Tahun Baru, Ruby! Selamat Tahun Baru, Biscuit!"], [biscuit, "Guk! Guk!", { anim: 'jump' }]);
  sc([nina, "Selamat Tahun Baru, para Penjaga yang berani.", { face: 'laugh' }], [winnie, "Cuit cuit! Selamat Tahun Baru!", { anim: 'talk' }]);
  D.cut([-6, 10, 36], [-6, 8, 8], 34);
  const cf = conf(-6, 8, 6, 31); D.fn(5, (u, lt) => cf.userData.update(lt)); D.sfx('tada');
  sc([otto, "Aku sama sekali nggak takut. Seujung kuku pun nggak."], [ruby, "Di tangga yang gelap juga?"], [otto, "Oke. Mungkin seujung kuku. Tapi aku tetap melakukannya.", { face: 'laugh' }]);
  sc([ruby, "Itulah arti berani."], [nina, "Ruby, kamu janji mau bersiul untuk kami."]);
  D.sfx('whistle'); D.shout("Fiuuuuuuuuu!", 2.4, 'Ruby');
  sc([ruby, "AKU BERHASIL! Aku bisa bersiul!", { anim: 'jump' }], [otto, "Itu siulan terbaik yang pernah kudengar!"]);
  D.sfx('cheer'); D.sfx('laughtrack');
  // Frosty at the end
  D.cut([-26, 9, 28], [-18, 7.5, 4], 34);
  sc([otto, "Dan lihat Frosty!"], [ruby, "Dia memakai kue kancing. Kelihatan tampan sekali."]);
  sc([otto, "Selamat Tahun Baru, Frosty!", { anim: 'wave' }], [ruby, "Selamat Tahun Baru!", { anim: 'wave' }]);
  D.sfx('sparkle'); D.narrate("Begitulah dua sahabat, satu anjing, satu burung, dan seorang manusia salju menyelamatkan tengah malam.", { gap: 0.2 });
  D.narrate("Karena setiap tahun baru dimulai oleh seseorang yang terus mencoba.");
  D.cam([-4, 12, 52], [0, 30, -30], 6, 'inOut', 40);
  SP.lesson({ word: 'KEMBANG API', syl: ['KEM', 'BANG', 'A', 'PI'], icon: 'kembangapi', say: 'kembang api', fact: 'Kembang api meledak di langit dan warnanya indah sekali. Selamat Tahun Baru!' });
  SP.recap();
  D.chapter("Tamat", "Selamat Tahun Baru!", 4.0);
  D.end(1.5);
}
