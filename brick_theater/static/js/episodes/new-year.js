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
  D.subject(tower.userData.faceGroup, 'Jam Besar', 'lonceng'); D.subject(frosty, 'Frosty', 'boneka salju'); D.subject(gearSnow, 'berkilau'); D.subject(gearBelly, 'pusar', 'matahari', 'perutnya Frosty');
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
  D.narrate("Malam ini malam tahun baru. Di Kota Brick, salju turun pelan-pelan.", { gap: 0.2 });
  D.narrate("Otto dan Ruby lagi membuat boneka salju yang besar.");
  D.frame([otto, ruby], { dist: 30, lookH: 6 });
  sc([otto, "Kepalanya tambah salju sedikit lagi!"], [ruby, "Otto, itu sudah ketinggian, lho!"], [otto, "Nah, segini pas! Halo, Frosty!", { anim: 'wave' }]);
  D.sfx('bark'); D.shout("Guk!", 1.6, 'Biscuit');
  sc([ruby, "Eh, Frosty belum pakai topi!"], [otto, "Pakai topi Kakek saja, nih. Tapi baunya kayak keju!"], [ruby, "Nggak apa-apa. Frosty kan suka keju!", { face: 'laugh' }]);
  sc([otto, "Sekarang matanya, hidungnya, sama syalnya. Terus, kancingnya!"], [ruby, "Oh iya, kancingnya jangan lupa!"], [otto, "Kancingnya cuma ada dua. Yang di perut belum ada."]);
  D.sfx('whoosh'); D.shout("Gali, gali, gali!", 2.2, 'Biscuit');
  sc([ruby, "Biscuit, kamu nemu apa?"], [biscuit, "Guk guk!", { anim: 'excited' }]);
  D.sfx('sparkle'); D.cut([-14, 5, 22], [-22.5, 1, 8.6], 34);
  sc([ruby, "Wah, warnanya emas! Berat, lagi!", { anim: 'wow' }], [otto, "Bentuknya kayak matahari. Pinggirnya bergerigi."]);
  sc([ruby, "Pas banget! Ini buat pusarnya Frosty!", { anim: 'cheer' }], [otto, "Wah, Frosty jadi keren banget!"]);
  D.sfx('pop'); D.tl.hide(gearSnow, D.t); D.tl.show(gearBelly, D.t);
  D.cut([-18, 9, 26], [-18, 7.4, 5], 32);
  sc([ruby, "Kayak pakai medali emas!", { face: 'laugh' }], [otto, "Hore, Frosty sudah jadi!"]);
  sc([ruby, "Otto, tahun baru nanti kamu mau apa?"], [otto, "Aku mau jadi berani. Soalnya aku masih takut gelap."], [ruby, "Nggak usah takut. Gelap kan cuma lampunya yang mati!"]);
  sc([otto, "Kalau kamu mau apa?"], [ruby, "Aku mau bisa bersiul! Dari kemarin belum bisa-bisa."], [otto, "Coba, coba!"]);
  D.sfx('whistle'); D.shout("Fuuu.... fuuuu.... fu!", 2.6, 'Ruby');
  sc([ruby, "Yah... belum bisa!", { face: 'wink' }], [otto, "Hahaha, malah kayak suara angin!", { face: 'laugh' }]);
  D.sfx('bark'); sc([biscuit, "Guk guk guk!", { anim: 'excited' }]);
  sc([otto, "Nanti dulu, Biscuit. Kita lagi main."]);
  D.narrate("Mereka belum tahu, benda emas itu ternyata penting sekali!");
  D.sfx('sparkle');

  // =====================================================  CH 2 — THE BIG CLOCK
  D.chapter("Bab 1", "Jam Besar Mati", 3.0);
  D.music('morning'); clockTo(20, 55);
  D.put(otto, -4, 9, 1.0, 0.3); D.put(ruby, -12, 11, 0.8, 0.3); D.put(biscuit, -8, 14, 0.5, 0.3);
  D.enter(nina, 6, 9, -1.2, 0.3); D.enter(winnie, 16, 7, -1.5, 0);
  D.wide([-4, 16, 56], [0, 12, -4], { fov: 38, drift: 6, to: [0, 14, 46] });
  D.narrate("Nenek Nina lewat sambil membawa lentera. Nenek Nina yang menjaga Jam Besar.", { gap: 0.2 });
  D.go(nina, 3, 9, 2.0);
  D.frame([nina, otto], { dist: 26, lookH: 6 }); D.chat(nina, otto);
  sc([nina, "Halo, Otto! Halo, Ruby! Belum tidur?"], [otto, "Belum, Nek! Kita mau begadang sampai tahun baru!"], [nina, "Wah, kuat, nggak? Ini baru jam sembilan, lho."]);
  sc([ruby, "Nek, kenapa semua orang suka Jam Besar?"], [nina, "Soalnya, nanti jam dua belas malam, loncengnya bunyi. Teng, teng, teng!"], [nina, "Habis itu, ada kembang api di mana-mana!"]);
  sc([otto, "Terus kita hitung mundur bareng-bareng!"], [nina, "Iya! Sepuluh, sembilan, delapan... Nenek paling suka bagian itu."]);
  sc([nina, "Nenek sudah empat puluh tahun menjaga jam ini."], [ruby, "Empat puluh tahun?! Berarti umur Nenek seratus, dong!"], [nina, "Hus, Ruby! Belum setua itu!", { face: 'laugh' }], [ruby, "Hehe, maaf, Nek!", { face: 'laugh' }]);
  D.sfx('laughtrack');
  sc([nina, "Coba dengar. Suaranya enak, kan?"]);
  D.cut([2, 16, 34], [0, 17, -14], 36);
  D.sfx('tick'); D.sfx('tick', 0.9); D.sfx('tick', 1.8); D.shout("Tik... tok... tik... tok...", 3.4, 'Jam'); D.sfx('tick', 0.6);
  clockTo(21, 0, 3.0, 'linear'); D.sfx('ding', 3.0);
  sc([ruby, "Wah, kencang banget!"], [otto, "Iya, enak didengar!"]);
  D.sfx('creak'); D.shake(0.8, 0.3); D.shout("Tik... tok... ti...", 2.4, 'Jam');
  D.sfx('thud'); D.shake(1.0, 0.4);
  D.narrate("Tiba-tiba, Jam Besar berhenti.", { gap: 0.6 });
  sc([nina, "Aduh! Kok jamnya mati?", { anim: 'scared', face: 'wow' }], [otto, "Kenapa, Nek?"], [ruby, "Rusak, ya?"]);
  D.frame([nina, otto], { dist: 24, lookH: 6 });
  sc([nina, "Ini karena Roda Gigi Emasnya nggak ada!"], [nina, "Kalau nggak ada itu, jamnya nggak bisa jalan. Loncengnya juga nggak bisa bunyi."]);
  sc([ruby, "Terus, tahun barunya nggak jadi?", { anim: 'wow' }], [otto, "Yah... masa nggak jadi?"], [nina, "Tahun barunya tetap ada, Nak. Tapi lonceng sama kembang apinya nggak ada."]);
  sc([otto, "Waktunya masih lama nggak, Nek?"], [nina, "Sebentar, Nenek lihat dulu."], [nina, "Masih tiga jam lagi."]);
  sc([ruby, "Kalau begitu, kita cari saja! Bentuknya kayak apa, Nek?"], [nina, "Warnanya emas, bulat, dan berat. Besarnya kayak piring."]);
  sc([otto, "Emas... bulat... oke, Nek!"], [nina, "Kemarin Nenek taruh di meja. Eh, sekarang hilang."]);
  D.sfx('bark'); sc([biscuit, "Guk! Guk guk!", { anim: 'excited' }]);
  sc([ruby, "Sebentar, Biscuit. Kita lagi buru-buru, nih."], [nina, "Hahaha, kayaknya dia mau ikut bantu."]);
  D.sfx('squeak'); D.act(winnie, 'hop', 2.0);
  sc([winnie, "Cuit! Kemarin aku lihat ada yang warna emas di kolam es!", { anim: 'talk' }]);
  sc([otto, "Di kolam es? Ayo, kita ke sana!"], [nina, "Bawa jam kecil Nenek, ya. Biar kalian tahu sekarang jam berapa."]);
  sc([nina, "Nenek tunggu di sini. Hati-hati di jalan, ya!"], [ruby, "Tenang, Nek! Pasti ketemu!", { anim: 'cheer' }]);

  SP.lesson({ word: 'JAM', syl: ['JAM'], icon: 'jam', say: 'jam', fact: "Jam memberi tahu kita waktu. Tahun baru mulai jam dua belas malam!" });

  // =====================================================  CH 3 — THE FROZEN POND
  D.chapter("Bab 2", "Kolam Es", 3.0);
  D.music('playful'); D.place(pond); D.hide(nina); D.hide(winnie);
  D.enter(otto, -8, 15, 0.6, 0.55); D.enter(ruby, 6, 15, -0.6, 0.55); D.enter(biscuit, 0, 21, 3.14, 0.55); D.enter(winnie, 14, 18, -1.2, 0);
  D.wide([-14, 14, 52], [0, 4, 6], { fov: 36, drift: 6, to: [-8, 11, 44] });
  D.narrate("Air di kolam sudah jadi es. Licin sekali!", { gap: 0.2 });
  D.frame([otto, ruby], { dist: 26, lookH: 5 });
  sc([otto, "Sekarang jam sepuluh. Masih dua jam lagi."], [ruby, "Winnie, kamu lihatnya di mana?"]);
  sc([winnie, "Di sana! Di tengah-tengah!", { anim: 'talk' }], [otto, "Ayo, kita jalan ke tengah!"]);
  D.sfx('whoosh'); D.tl.walk(otto, -5.5, 5.5, D.t, 2.4, { run: true }); D.tl.walk(ruby, 5.5, 5.5, D.t, 2.4, { run: true }); D.tl.walk(biscuit, 0, 12.5, D.t + 0.2, 2.4, { run: true }); D.wait(2.6);
  D.sfx('thud'); D.act(otto, 'scared', 1.4); D.act(ruby, 'scared', 1.4);
  sc([otto, "Eh... eh... waaah!", { anim: 'scared' }], [ruby, "Aduh, kok licin banget?!", { anim: 'scared' }]);
  D.sfx('laughtrack'); D.shout("Bruk!", 1.2, 'Biscuit');
  sc([ruby, "Ini kan es, Otto. Jalannya pelan-pelan!"], [otto, "Aduh, pantatku dingin!", { face: 'laugh' }]);
  D.cut([6, 6, 30], [0, 1, 6], 34);
  sc([ruby, "Lihat! Di bawah es ada yang warna emas!", { anim: 'wow' }], [otto, "Iya! Berkilau, tuh!"]);
  D.sfx('sparkle'); sc([otto, "Ketuk pelan-pelan, ya. Sedikit saja."]);
  D.sfx('thud'); D.shake(0.3, 0.2); D.sfx('crackle'); D.shout("Tuk... tuk... krak!", 2.4, 'Es');
  D.put(goldBall, 2.5, 8, 0, 1.1); D.show(goldBall);
  sc([ruby, "Bulat, warnanya emas!", { anim: 'cheer' }], [otto, "Hore, ketemu! Ketemu!"]);
  D.sfx('bark'); D.act(biscuit, 'jump', 1.4);
  sc([biscuit, "GUK! GUK GUK!", { anim: 'jump' }]);
  sc([ruby, "Eh, tapi kok nggak bergerigi? Ini kan bola!"], [otto, "Iya, bola. Di dalamnya ada loncengnya."]);
  sc([winnie, "Yah, salah, ya? Maaf, ya!", { anim: 'talk' }]);
  D.sfx('ding'); D.shout("Kring kring kring!", 2.2, 'Biscuit');
  sc([otto, "Biscuit, ini bola kamu?"], [ruby, "Oh iya, ini bolanya yang hilang! Lihat, dia senang banget!"]);
  sc([otto, "Nggak apa-apa, Winnie. Biscuit jadi senang, tuh.", { face: 'smile' }], [ruby, "Bola Biscuit ketemu. Tapi roda giginya belum!"]);
  sc([otto, "Ayo, cari lagi! Tinggal dua jam!"], [winnie, "Coba ke pasar! Di sana banyak barang berkilau!"]);

  // =====================================================  CH 4 — THE LANTERN MARKET
  D.chapter("Bab 3", "Pasar Lentera", 3.0);
  D.music('wonder'); D.place(market); D.tl.hide(goldBall, D.t); D.hide(winnie);
  D.enter(otto, -14, 14, 0.4, 0.3); D.enter(ruby, -6, 15, -0.2, 0.3); D.enter(biscuit, -10, 20, 3.14, 0.3); D.enter(bo, 8, 5, 0.0, 0.3);
  D.wide([-16, 15, 52], [0, 7, 0], { fov: 36, drift: 6, to: [-8, 12, 44] });
  D.narrate("Di pasar, lenteranya banyak sekali. Ada merah, kuning, dan biru!", { gap: 0.2 });
  D.go(otto, 2, 12, 2.6); D.go(ruby, 5, 14, 2.8); D.go(biscuit, 0, 19, 2.8);
  D.frame([otto, ruby], { dist: 26, lookH: 5 });
  sc([ruby, "Wah, cantik banget! Aku mau lihat semuanya!"], [otto, "Nanti saja, Ruby. Kita kan lagi cari roda gigi."], [ruby, "Oh iya! Tapi yang biru itu bagus banget!"]);
  sc([bo, "Ayo, ayo, silakan! Ada kue, ada cokelat panas, ada topi!", { anim: 'cheer' }]);
  sc([otto, "Halo, Paman Bo! Paman lihat roda gigi emas, nggak?"], [bo, "Roda gigi emas?", { face: 'wow' }], [bo, "Oh, ada! Sebentar, ya!"]);
  D.sfx('tada'); D.cut([6, 9, 26], [8, 3.5, -4], 34);
  sc([bo, "Taraaa! Ini dia!", { anim: 'cheer' }], [ruby, "Wah, besar! Bergerigi, lagi!", { anim: 'wow' }], [otto, "Itu dia! Pasti yang itu!"]);
  D.sfx('pop'); D.shout("Kriuk!", 1.4, 'Ruby');
  sc([ruby, "Hmm... kok manis? Ini cokelat!", { face: 'laugh' }], [otto, "Ruby! Kok dimakan?!"], [ruby, "Ini bukan punya Nenek Nina. Ini enak!"]);
  sc([bo, "Hahaha! Itu memang cokelat. Buat tahun baru nanti!"], [bo, "Bungkusnya saja yang warna emas. Bagus, kan?"]);
  sc([otto, "Pantas saja ringan banget."], [bo, "Lho, memangnya harusnya berat?"]);
  sc([ruby, "Kita cari roda gigi yang asli, Paman. Jam Besarnya mati!"], [bo, "Hah, mati?! Terus, kembang apinya gimana?", { anim: 'scared' }]);
  D.cut([4, 8, 28], [6, 5, 4], 34);
  sc([bo, "Paman bantu, deh! Yang warna emas... apa lagi, ya?"], [bo, "Eh, Ruby, itu di bajumu ada yang warna emas!"], [ruby, "Ini kan bros bunga, Paman. Bukan roda gigi."]);
  sc([otto, "Paman, ada orang yang nitip barang di sini, nggak?"], [bo, "Nggak ada. Tapi di toko roti Paman ada yang warna emas. Yuk, lihat!"]);
  sc([bo, "Sekalian makan roti hangat. Kalian pasti kedinginan!"], [ruby, "Asyik! Aku mau rotinya!", { anim: 'cheer' }]);
  D.sfx('bark'); sc([biscuit, "Guk! Guk guk!", { anim: 'excited' }]);
  sc([bo, "Biscuit juga boleh ikut. Ayo, semuanya!"]);

  SP.lesson({ word: 'LENTERA', syl: ['LEN', 'TE', 'RA'], icon: 'lentera', say: 'lentera', fact: "Lentera itu lampu yang bisa dibawa ke mana-mana. Jadi terang, deh!" });

  // =====================================================  CH 5 — BO'S BAKERY
  D.chapter("Bab 4", "Toko Roti Paman Bo", 3.0);
  D.music('cozy'); D.place(bakery); mood(INSIDE); D.hide(biscuit);
  D.enter(bo, -6, 4, 0.8, 0.3); D.enter(otto, 4, 9, -0.3, 0.3); D.enter(ruby, -10, 12, 0.5, 0.3); D.enter(biscuit, -2, 14, 3.14, 0.3);
  D.wide([-14, 12, 38], [-2, 6, -4], { fov: 36, drift: 5, to: [-8, 10, 32] });
  D.narrate("Di dalam toko, wanginya enak sekali. Hmm, wangi roti!", { gap: 0.2 });
  D.frame([bo, otto], { dist: 24, lookH: 5 });
  sc([bo, "Ini dia! Pegangan oven Paman. Warnanya emas, kan?", { anim: 'point' }], [otto, "Iya, tapi nggak bergerigi, Paman."]);
  sc([ruby, "Terus, nggak bisa dilepas juga."], [bo, "Ya iyalah. Namanya juga pegangan!", { face: 'laugh' }]);
  D.sfx('click'); sc([bo, "Kalau yang ini? Cetakan kue, bentuknya roda gigi!"]);
  D.cut([2, 8, 24], [9.4, 4.4, 3.4], 34);
  sc([otto, "Emas, bulat, bergerigi!", { anim: 'wow' }], [ruby, "Tapi kok kecil banget?"]);
  sc([otto, "Kata Nenek, besarnya kayak piring. Ini kayak kue kering."], [bo, "Oh, kekecilan, ya? Yah..."]);
  sc([ruby, "Padahal bentuknya sudah mirip."], [bo, "Waktu kecil, Paman suka banget lihat Jam Besar. Makanya bikin cetakan ini."]);
  sc([bo, "Dulu Paman mau jadi penjaga jam, lho!"], [otto, "Wah, sama! Aku juga mau!"]);
  D.sfx('whoosh'); D.sfx('click', 0.4);
  sc([bo, "Eh, sudah malam! Ayo, cari lagi, nanti keburu jam dua belas!"], [bo, "Nih, bawa roti hangat. Sama satu kue besar, bentuknya kancing!"]);
  D.sfx('pop'); sc([ruby, "Kue kancing? Buat apa, Paman?"], [bo, "Bawa saja. Siapa tahu nanti butuh!", { face: 'wink' }]);
  sc([otto, "Makasih, Paman Bo! Paman baik banget!"], [bo, "Sama-sama! Hati-hati, ya!", { face: 'laugh' }]);
  D.sfx('laughtrack');
  sc([ruby, "Sekarang cari ke mana lagi, ya?"], [otto, "Kolam, sudah. Pasar, sudah. Toko roti juga sudah."]);
  sc([otto, "Sudah hampir jam sebelas, nih. Gimana, dong?"], [bo, "Coba balik ke tempat tadi kalian main. Siapa tahu ada di sana!"]);
  D.sfx('sparkle'); sc([ruby, "Oh iya, ya! Makasih, Paman!", { face: 'laugh' }]);

  SP.lesson({ word: 'ROTI', syl: ['RO', 'TI'], icon: 'roti', say: 'roti', fact: "Roti dipanggang di oven sampai matang dan harum. Hmm, enak!" });

  // =====================================================  CH 6 — NOWHERE LEFT TO LOOK
  D.chapter("Bab 5", "Cari ke Mana Lagi?", 3.0);
  D.music('sad'); D.place(square); mood(EVE); D.hide(bo);
  D.enter(otto, -2, 12, 0.4, 0.3); D.enter(ruby, -10, 13, 0.0, 0.3); D.enter(biscuit, -6, 18, 3.14, 0.3); D.enter(winnie, 6, 14, -1.0, 0);
  const wSitO = D.open(otto, 'sit'), wSadR = D.open(ruby, 'sad');
  D.wide([-6, 14, 50], [-4, 8, 0], { fov: 36, drift: 6, to: [-4, 11, 42] });
  D.narrate("Salju masih turun. Jam Besar masih diam.", { gap: 0.2 });
  D.frame([otto, ruby], { dist: 28, lookH: 5 });
  sc([otto, "Sudah jam sebelas lewat, tapi belum ketemu juga."], [ruby, "Berarti tahun baru kali ini sepi, dong."]);
  sc([otto, "Tahun barunya tetap ada, kok."], [otto, "Tapi nggak ada lonceng. Nggak ada kembang api juga."]);
  sc([ruby, "Yah... aku jadi sedih.", { anim: 'sad' }], [winnie, "Cuit. Maaf, ya, tadi aku salah lihat.", { anim: 'talk' }]);
  sc([otto, "Nggak apa-apa, Winnie. Kamu kan sudah bantu."], [ruby, "Kasihan Nenek Nina. Pasti Nenek sedih."]);
  D.sfx('bark'); sc([biscuit, "Guk! Guk guk guk!", { anim: 'excited' }]);
  sc([ruby, "Kenapa, Biscuit? Sebentar, ya."]);
  D.sfx('bark'); D.sfx('bark', 0.5); sc([biscuit, "GUK! GUK!", { anim: 'jump' }]);
  sc([otto, "Kok dia lihat Frosty terus, ya?"], [ruby, "Frosty? Memangnya Frosty kenapa...?"]);
  D.cut([-10, 8, 26], [-18, 7, 4], 32);
  D.sfx('sparkle'); D.shout("...", 1.6);
  sc([ruby, "Otto... lihat perutnya Frosty!", { anim: 'wow' }], [otto, "Warnanya emas..."]);
  sc([ruby, "Bulat... terus bergerigi...", { anim: 'wow' }], [otto, "Yang tadi kita bilang kayak matahari..."]);
  D.close(wSitO); D.close(wSadR);
  D.sfx('gasp'); sc([otto, "Itu kan... RODA GIGINYA!", { anim: 'scared', face: 'wow' }], [ruby, "Hah?! Jadi dari tadi ada di perutnya Frosty!", { anim: 'jump' }]);
  D.sfx('tada'); sc([otto, "Roda Gigi Emas! Ketemu!", { anim: 'cheer' }], [biscuit, "Guk!", { anim: 'jump' }], [winnie, "Cuit! Dari tadi Biscuit mau kasih tahu kalian!"]);
  sc([ruby, "Aduh, maaf, ya, Biscuit! Kamu pintar banget!", { face: 'laugh' }], [otto, "Cepat! Sekarang jam berapa?"]);
  D.sfx('tick'); sc([ruby, "Jam setengah dua belas! Tinggal setengah jam lagi!"]);
  sc([otto, "Tapi nanti Frosty nggak punya pusar, dong."], [ruby, "Iya, kasihan. Kita minta izin dulu, yuk!"]);
  D.cut([-8, 8, 20], [-18, 7.2, 4], 34);
  sc([ruby, "Frosty, pusarnya kita pinjam, ya. Buat Jam Besar."]);
  sc([ruby, "Nih, kita ganti pakai kue kancing dari Paman Bo!"], [otto, "Makasih, Frosty! Kamu baik banget!"]);
  D.sfx('pop'); D.tl.hide(gearBelly, D.t);
  D.sfx('click'); sc([otto, "Uh, berat! Memang sebesar piring!"], [ruby, "Kuenya aku pasang, ya. Nah, pas banget!", { face: 'wink' }]);
  D.tl.show(cookieBelly, D.t - 1.6);
  sc([otto, "Ayo, lari!", { anim: 'cheer' }], [ruby, "Ke Jam Besar! Cepat, cepat!"]);

  SP.lesson({ word: 'RODA GIGI', syl: ['RO', 'DA', 'GI', 'GI'], icon: 'rodagigi', say: 'roda gigi', fact: "Roda gigi itu roda yang pinggirnya bergerigi. Kalau satu berputar, yang lain ikut berputar!" });

  // =====================================================  CH 7 — RACE TO THE TOWER
  D.chapter("Bab 6", "Ayo, Cepat!", 3.0);
  D.music('chase'); D.place(square);
  D.put(otto, -20, 14, 0.5, 0.3); D.put(ruby, -26, 16, 0.5, 0.3); D.put(biscuit, -22, 20, 0.5, 0.3); D.put(winnie, -14, 17, 0.5, 0);
  D.wide([-34, 12, 46], [-6, 7, 6], { fov: 38 });
  D.go(otto, 0, 6, 4.6, { run: true }); D.go(ruby, -6, 8, 4.8, { run: true }); D.go(biscuit, -3, 11, 4.4, { run: true }); D.go(winnie, 4, 9, 4.2);
  D.shout("Lari, lari, lari!", 2.4, 'Ruby');
  D.cam([-12, 10, 40], [0, 6, 8], 4.2, 'inOut');
  D.shout("Tinggal sebentar lagi!", 2.0, 'Otto');
  D.cut([8, 9, 32], [0, 8, -18], 34);
  sc([otto, "Yah, pintunya nggak bisa dibuka!", { anim: 'scared' }]);
  D.sfx('thud'); D.shake(0.4, 0.3);
  sc([ruby, "Ketutup salju!"], [otto, "Ayo, dorong!"], [ruby, "Ini sudah aku dorong!"]);
  D.sfx('thud'); D.shake(0.4, 0.3); D.sfx('creak');
  sc([otto, "Bareng-bareng, ya! Satu, dua, TIGA!", { anim: 'cheer' }]);
  D.sfx('crash'); D.shake(0.9, 0.5);
  sc([ruby, "Hore, kebuka!"], [otto, "Sekarang naik tangga!"]);

  D.chapter("Bab 7", "Di Dalam Jam Besar", 2.8);
  D.music('sneaky'); D.place(works); mood(DARKIN); D.hide(winnie);
  D.enter(otto, -12, 9, 0.8, 0.3); D.enter(ruby, -4, 10, 0.5, 0.3); D.enter(biscuit, -8, 14, 0.3, 0.3); D.enter(nina, 8, 6, -0.9, 0.3); D.enter(winnie, 16, 12, -1.5, 0);
  D.wide([-14, 10, 48], [0, 12, -6], { fov: 38, drift: 5, to: [-6, 12, 40] });
  D.narrate("Di dalam gelap sekali. Otto memegang lenteranya erat-erat.", { gap: 0.2 });
  D.frame([otto, ruby], { dist: 22, lookH: 5 });
  sc([ruby, "Otto, kamu takut, nggak?"], [otto, "Takut sedikit. Tapi aku jalan di depan, ya.", { face: 'smile' }]);
  sc([ruby, "Wah, katanya kamu takut gelap?"], [otto, "Iya, tapi aku mau coba berani!", { anim: 'cheer' }]);
  D.sfx('click'); D.sfx('tick', 0.5);
  D.cut([-2, 11, 34], [4, 8, -6], 36);
  sc([nina, "Otto! Ruby! Akhirnya kalian datang!", { anim: 'cheer' }], [ruby, "Nek, ketemu, Nek! Roda giginya ketemu!"]);
  sc([nina, "Wah! Ketemunya di mana?", { anim: 'wow' }], [otto, "Di perutnya Frosty! Hehehe."]);
  sc([nina, "Frosty? Siapa itu?", { face: 'wow' }], [ruby, "Boneka salju kita, Nek! Dia baik, mau minjamin."]);
  D.sfx('laughtrack'); sc([nina, "Hahaha! Ayo, cepat! Lima belas menit lagi!"]);
  D.cut([-6, 9, 24], [0, 14, -10], 34);
  sc([nina, "Pasang di sini. Pelan-pelan, yang lurus, ya!"]);
  D.sfx('click'); D.sfx('boing', 0.4); D.tl.show(bigGear, D.t); D.tl.pop(bigGear, D.t, 0.3, false); tFix = D.t + 8.0;
  sc([otto, "Pas!", { anim: 'cheer' }], [ruby, "Wah, rodanya berputar!"]);
  sc([nina, "Sekarang tarik roda yang besar! Ayo, semuanya!"], [otto, "Biscuit ikut juga, Nek?"], [nina, "Harus ikut, dong!"]);
  D.sfx('whoosh'); D.go(otto, 11, 4, 1.6); D.go(ruby, 15, 3, 1.6); D.go(nina, 20, 5, 1.6); D.go(biscuit, 14, 8, 1.6, { run: true }); D.wait(1.8);
  D.cut([10, 8, 22], [15, 5, -4], 36);
  D.sfx('creak'); D.tl.turn(wheel, { z: -Math.PI * 4 }, D.t, 6.0, 'inOut'); D.sfx('creak', 1.4); D.sfx('creak', 2.8);
  sc([nina, "Tarik! Tarik!", { anim: 'cheer' }], [otto, "Aduh, berat banget!"]);
  sc([ruby, "Winnie, bantu tarik juga!"], [winnie, "Cuit cuit! Ini aku tarik!", { anim: 'talk' }]);
  sc([nina, "Sedikit lagi! Ayo, yang kuat!"], [biscuit, "Guk! Guk!", { anim: 'excited' }]);
  D.sfx('tick'); D.sfx('tick', 0.5); D.sfx('tick', 1.0); D.sfx('tick', 1.5);
  sc([otto, "Eh, dengar! Jamnya bunyi!", { anim: 'cheer' }], [ruby, "Tik, tok, tik, tok!"]);
  D.sfx('tada'); sc([nina, "Hore! Jam Besar jalan lagi!"]);
  sc([nina, "Ayo, cepat keluar! Sebentar lagi hitung mundur!", { anim: 'cheer' }], [otto, "Turunnya lewat mana, Nek?"], [nina, "Lewat perosotan!"]);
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
  D.narrate("Semua orang sudah berkumpul. Mereka menunggu jam dua belas.", { gap: 0.2 });
  D.frame([otto, ruby], { dist: 28, lookH: 6 });
  sc([ruby, "Wah, ramai banget! Semuanya datang!"], [otto, "Dengar, Jam Besarnya sudah bunyi!"]);
  sc([nina, "Lima menit lagi, ya!"], [ruby, "Aduh, lama banget lima menitnya!"]);
  D.sfx('tick'); sc([otto, "Makasih, ya, Nek, kita boleh ikut bantu."], [nina, "Nenek yang makasih. Kalau nggak ada kalian, jamnya masih mati!"]);
  sc([nina, "Ini, Nenek punya hadiah. Lencana Penjaga Jam!"], [ruby, "Wah, bagus banget! Aku mau pakai terus!", { anim: 'cheer' }], [otto, "Padahal tadi roda giginya kita jadikan pusar, lho!"], [nina, "Hahaha! Yang penting kan ketemu!", { face: 'laugh' }]);
  D.sfx('laughtrack');
  D.narrate("Semuanya diam. Sebentar lagi jam dua belas!", { gap: 0.4 });
  clockTo(23, 59.83); D.wait(0.1);
  D.cut([6, 12, 44], [0, 22, -16], 38);
  sc([nina, "Ayo, hitung sama-sama!", { anim: 'cheer' }]);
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
  sc([otto, "Ruby, lihat! Kembang apinya!", { anim: 'cheer' }], [ruby, "Selamat Tahun Baru, Otto!", { anim: 'jump' }]);
  sc([otto, "Selamat Tahun Baru, Ruby! Selamat Tahun Baru, Biscuit!"], [biscuit, "Guk! Guk!", { anim: 'jump' }]);
  sc([nina, "Selamat Tahun Baru, anak-anak hebat!", { face: 'laugh' }], [winnie, "Cuit cuit! Selamat Tahun Baru!", { anim: 'talk' }]);
  D.cut([-6, 10, 36], [-6, 8, 8], 34);
  const cf = conf(-6, 8, 6, 31); D.fn(5, (u, lt) => cf.userData.update(lt)); D.sfx('tada');
  sc([otto, "Aku sudah nggak takut gelap, lho!"], [ruby, "Masa? Tadi di tangga nggak takut?"], [otto, "Takut, sih. Tapi tetap aku coba!", { face: 'laugh' }]);
  sc([ruby, "Itu namanya berani!"], [nina, "Ruby, katanya mau bersiul. Coba, dong!"]);
  D.sfx('whistle'); D.shout("Fiuuuuuuuuu!", 2.4, 'Ruby');
  sc([ruby, "AKU BISA! Aku bisa bersiul!", { anim: 'jump' }], [otto, "Hore, Ruby bisa bersiul!"]);
  D.sfx('cheer'); D.sfx('laughtrack');
  // Frosty at the end
  D.cut([-26, 9, 28], [-18, 7.5, 4], 34);
  sc([otto, "Eh, lihat Frosty, tuh!"], [ruby, "Dia pakai kue kancing! Lucu banget!"]);
  sc([otto, "Selamat Tahun Baru, Frosty!", { anim: 'wave' }], [ruby, "Selamat Tahun Baru, semuanya!", { anim: 'wave' }]);
  D.sfx('sparkle'); D.narrate("Berkat Otto, Ruby, Biscuit, dan Winnie, Jam Besar bunyi lagi.", { gap: 0.2 });
  D.narrate("Kalau dikerjakan sama-sama, yang susah pun jadi bisa!");
  D.cam([-4, 12, 52], [0, 30, -30], 6, 'inOut', 40);
  SP.lesson({ word: 'KEMBANG API', syl: ['KEM', 'BANG', 'A', 'PI'], icon: 'kembangapi', say: 'kembang api', fact: "Kembang api meledak di langit, warnanya indah sekali. Selamat Tahun Baru!" });
  SP.recap();
  D.chapter("Tamat", "Selamat Tahun Baru!", 4.0);
  D.end(1.5);
}
