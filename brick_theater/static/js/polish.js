// Shot QA + auto-fix. For every spoken caption this checks, at the moment it is on screen, that
//   - the speaker is in frame, big enough, and not hidden behind scenery,
//   - the speaker's face is turned toward the camera (not their back) and toward whoever they talk to,
//   - anything the line talks about (a character, the scarecrow, the pizza, the bridge…) is in frame.
// `audit()` only reports. `polish()` also repairs what it can with extra turns + camera cuts
// (the timeline is order-independent, so inserting them after the fact is safe).
import * as THREE from 'three';

const TAU = Math.PI * 2;
const wrap = (a) => ((a + Math.PI) % TAU + TAU) % TAU - Math.PI;
const yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const worldVisible = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
const MOVING = new Set(['walk', 'run', 'hop', 'fly', 'jump']);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

class Ctx {
  constructor(stage, tl) {
    this.stage = stage; this.tl = tl; this.scene = stage.scene;
    this.cam = new THREE.PerspectiveCamera(34, 16 / 9, 0.5, 700); this.ray = new THREE.Raycaster();
    this.meshes = []; this.t = -1;
  }
  setTime(t) {
    const { tl, cam } = this; tl.apply(t); this.t = t;
    this.setCam(tl.camPos, tl.camLook, tl.camFov.v);
    this.scene.updateMatrixWorld(true);
    this.meshes.length = 0;
    this.scene.traverseVisible((m) => { if (m.isMesh && !m.isInstancedMesh && m.material && !m.material.transparent && m.geometry && m.geometry.attributes.position.count < 4000) this.meshes.push(m); });
  }
  setCam(pos, look, fov = 34) {
    const c = this.cam; c.position.copy(pos); c.fov = fov; c.up.set(0, 1, 0); c.lookAt(look); c.updateProjectionMatrix(); c.updateMatrixWorld(true);
  }
  actors() { return this.tl.actors.filter((a) => a.name && worldVisible(a)); }
  byName(n) { return this.tl.actors.find((a) => a.name === n && worldVisible(a)) || null; }
}

function boxOf(o) {
  const b = new THREE.Box3(), t = new THREE.Box3();
  (Array.isArray(o) ? o : [o]).forEach((x) => x.traverseVisible((m) => {
    if (m.isMesh && m.geometry && !m.isInstancedMesh) { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); t.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld); b.union(t); }
  }));
  return b;
}
const corners = (b) => { const p = []; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) p.push(new THREE.Vector3(x, y, z)); return p; };

// How a box shows in the current camera. h = height as a fraction of the frame, frac = share of it inside the frame.
function view(ctx, b) {
  if (b.isEmpty()) return null;
  const cam = ctx.cam; let minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9, behind = 0;
  for (const p of corners(b)) {
    const v = p.clone().applyMatrix4(cam.matrixWorldInverse); if (v.z > -0.4) { behind++; continue; }
    const n = p.clone().project(cam); minx = Math.min(minx, n.x); maxx = Math.max(maxx, n.x); miny = Math.min(miny, n.y); maxy = Math.max(maxy, n.y);
  }
  if (behind === 8) return { behind: true, frac: 0, h: 0, head: null };
  if (behind) return { behind: true, frac: 0, h: 0, head: null };
  const ix = Math.max(0, Math.min(maxx, 1) - Math.max(minx, -1)), iy = Math.max(0, Math.min(maxy, 1) - Math.max(miny, -1));
  const area = (maxx - minx) * (maxy - miny) || 1e-6;
  const c = b.getCenter(new THREE.Vector3()), headP = new THREE.Vector3(c.x, b.min.y + (b.max.y - b.min.y) * 0.82, c.z);
  return { behind: false, cover: (ix * iy) / 4, frac: (ix * iy) / area, h: (maxy - miny) / 2, head: headP.clone().project(cam), headP, centre: c.clone().project(cam), x0: minx, x1: maxx, y0: miny, y1: maxy };
}
// head comfortably on screen (the caption box covers the bottom ~25%)
const headOk = (v) => v && !v.behind && Math.abs(v.head.x) < 0.88 && v.head.y > -0.45 && v.head.y < 0.8 && v.frac > 0.6;
const subjectOk = (v) => v && !v.behind && ((Math.abs(v.centre.x) < 0.9 && v.centre.y > -0.6 && v.centre.y < 0.95) || v.frac > 0.5);

// is the person hidden? their head must be clear, and so must the middle of their body
function hidden(ctx, from, b, v, own) {
  const c = b.getCenter(new THREE.Vector3());
  return occluded(ctx, from, v.headP, own) || occluded(ctx, from, c, own);
}
const describe = (m) => { const p = m.getWorldPosition(new THREE.Vector3()); let n = ''; for (let o = m.parent; o && !n; o = o.parent) n = o.name || ''; return `${m.geometry.type.replace('Geometry', '')}${n ? '/' + n : ''}@${Math.round(p.x)},${Math.round(p.y)},${Math.round(p.z)}`; };
function occluded(ctx, from, to, own) {
  const d = to.clone().sub(from), dist = d.length(); if (dist < 1) return false;
  ctx.ray.set(from, d.normalize()); ctx.ray.near = 0.2; ctx.ray.far = dist - 0.6;
  const hits = ctx.ray.intersectObjects(ctx.meshes, false);
  for (const h of hits) { let o = h.object, mine = false; for (; o; o = o.parent) if (own.includes(o)) { mine = true; break; } if (!mine) return h.object; }
  return null;
}
// someone standing right next to the lens, filling a good part of the frame (not meant to be in the shot)
function intruder(ctx, camPos, speaker, own) {
  const sb = boxOf(speaker); if (sb.isEmpty()) return null;
  const ds = camPos.distanceTo(sb.getCenter(new THREE.Vector3()));
  for (const o of ctx.actors()) {
    if (o === speaker || own.includes(o)) continue;
    const b = boxOf(o); if (b.isEmpty()) continue;
    if (camPos.distanceTo(b.getCenter(new THREE.Vector3())) >= Math.max(9, 0.5 * ds)) continue;
    const v = view(ctx, b); if (v && !v.behind && v.cover > 0.07 && v.h > 0.3) return o;
  }
  return null;
}
// the cast member (if any) that a blocking mesh belongs to
const ownerActor = (ctx, m) => { for (let o = m; o; o = o.parent) if (ctx.tl.actors.includes(o) && o.name) return o; return null; };

const radius = (a) => { const b = boxOf(a); return Math.min(1.8, Math.max(0.8, 0.4 * Math.max(b.max.x - b.min.x, b.max.z - b.min.z))); };
const isMoving = (a, t) => a.userData.windows?.some((w) => MOVING.has(w.type) && w.start <= t && t < w.end);

function subjectsFor(ctx, c) {
  const out = [], text = c.text;
  for (const a of ctx.actors()) { if (a.name === c.who) continue; if (new RegExp(`\\b${esc(a.name)}(?:nya)?\\b`, 'i').test(text)) out.push({ obj: a, label: a.name }); }
  for (const s of ctx.tl.subjects) {
    const objs = [].concat(s.obj); if (!objs.some(worldVisible)) continue;
    if (s.words.some((w) => new RegExp(`\\b${esc(w)}(?:nya)?\\b`, 'i').test(text))) out.push({ obj: objs.filter(worldVisible), label: s.words[0] });
  }
  return out;
}
function listenerFor(ctx, actor, prevWho, text) {
  const others = ctx.actors().filter((a) => a !== actor);
  const named = others.find((a) => new RegExp(`\\b${esc(a.name)}(?:nya)?\\b`, 'i').test(text)); if (named) return named;
  const near = (a) => Math.hypot(a.position.x - actor.position.x, a.position.z - actor.position.z);
  const prev = prevWho && others.find((a) => a.name === prevWho);
  if (prev && near(prev) < 30) return prev;
  const c = others.filter((a) => near(a) < 24 && a.name).sort((a, b) => near(a) - near(b));
  return c[0] || null;
}

// ------------------------------------------------------------------ inspection
function inspect(ctx, c, ts, prevWho) {
  ctx.setTime(ts);
  const issues = [], info = { actor: null };
  const actor = c.who ? ctx.byName(c.who) : null;
  if (actor) {
    info.actor = actor; const b = boxOf(actor), v = view(ctx, b);
    if (v) {
      if (!headOk(v)) issues.push({ type: 'speaker-offscreen' });
      else {
        if (v.h < 0.13) issues.push({ type: 'speaker-tiny', h: +v.h.toFixed(2) });
        if (v.h > (b.max.y - b.min.y > 12 ? 1.2 : 0.92)) issues.push({ type: 'speaker-too-big', h: +v.h.toFixed(2) });
        const blk = occluded(ctx, ctx.cam.position, v.headP, [actor]) || occluded(ctx, ctx.cam.position, b.getCenter(new THREE.Vector3()), [actor]);
        if (blk) { issues.push({ type: 'speaker-hidden', by: describe(blk) }); info.blocker = ownerActor(ctx, blk); }
      }
      const intr = intruder(ctx, ctx.cam.position, actor, []); if (intr) issues.push({ type: 'foreground-intruder', who: intr.name });
      const fwd = new THREE.Vector3(Math.sin(actor.rotation.y), 0, Math.cos(actor.rotation.y));
      const toCam = ctx.cam.position.clone().sub(actor.position).setY(0).normalize();
      const dot = fwd.dot(toCam); info.dot = dot;
      if (dot < 0.1) issues.push({ type: 'back-to-camera', dot: +dot.toFixed(2) });
      const L = listenerFor(ctx, actor, prevWho, c.text); info.listener = L;
      if (L && !isMoving(actor, ts)) {
        const want = yawTo(actor.position, L.position), diff = Math.abs(wrap(actor.rotation.y - want));
        if (diff > 2.0) issues.push({ type: 'faces-away-from-listener', who: L.name, deg: Math.round(diff * 57.3) });
      }
    }
  }
  if (actor && !isMoving(actor, ts)) {
    const ra = radius(actor);
    for (const o of ctx.actors()) {
      if (o === actor || isMoving(o, ts) || Math.abs(o.position.y - actor.position.y) > 3) continue;
      const d = Math.hypot(o.position.x - actor.position.x, o.position.z - actor.position.z);
      if (d < ra + radius(o)) { issues.push({ type: 'overlapping-people', with: o.name }); (info.overlaps = info.overlaps || []).push({ o, d, r: ra + radius(o) }); }
    }
  }
  info.subjects = subjectsFor(ctx, c);
  for (const s of info.subjects) { const v = view(ctx, boxOf(s.obj)); if (v && !subjectOk(v)) issues.push({ type: 'subject-offscreen', what: s.label }); }
  return { issues, info };
}

// ------------------------------------------------------------------ repair
// two looks at each caption: just after it appears, and near its end (a cut may happen in between)
function sampleTimes(c) { const o = [{ ts: Math.min(c.start + 0.9, (c.start + c.end) / 2), at: Math.max(0, c.start) }]; if (c.end - c.start > 3.4) o.push({ ts: c.end - 0.7, at: c.end - 0.85 }); return o; }

// two people standing inside each other: ease them apart
function fixOverlap(ctx, c, ts, at, res, log) {
  const a = res.info.actor; if (!a || !res.info.overlaps || a.userData.windows?.some((w) => w.type === 'sit' && w.start <= ts && ts < w.end)) return false;
  for (const { o, d, r } of res.info.overlaps) {
    const dx = a.position.x - o.position.x, dz = a.position.z - o.position.z, n = d > 0.05 ? Math.hypot(dx, dz) : 1, ux = d > 0.05 ? dx / n : 1, uz = d > 0.05 ? dz / n : 0;
    const tl = ctx.tl, done = (x) => Math.max(tl.lastEnd(x, 'position', 'x', ts), tl.lastEnd(x, 'position', 'z', ts));
    const push = (r - d + 0.8) / 2, when = Math.min(Math.max(0, at - 0.35, done(a), done(o)), Math.max(0, ts - 0.3));
    ctx.tl.move(a, { x: a.position.x + ux * push, z: a.position.z + uz * push }, when, 0.2, 'out');
    if (!o.userData.windows?.some((w) => w.type === 'sit' && w.start <= ts && ts < w.end)) ctx.tl.move(o, { x: o.position.x - ux * push, z: o.position.z - uz * push }, when, 0.2, 'out');
    log.push({ t: +c.start.toFixed(1), kind: 'apart', who: a.name, with: o.name });
  }
  return true;
}
// blocked by someone standing in front: step the speaker sideways (across the camera's view) so they show
function fixSidestep(ctx, c, ts, at, res, log) {
  const a = res.info.actor, blk = res.info.blocker; if (!a || !blk || isMoving(a, ts)) return false;
  if (a.userData.windows?.some((w) => w.type === 'sit' && w.start <= ts && ts < w.end)) return false;
  const toA = a.position.clone().sub(ctx.cam.position).setY(0).normalize(), right = new THREE.Vector3(-toA.z, 0, toA.x);
  const side = Math.sign(a.position.clone().sub(blk.position).dot(right)) || 1;
  const ra = radius(a); let dest = null;
  for (const [sd, dist] of [[side, 3.4], [-side, 3.4], [side, 5], [-side, 5]]) {   // first spot that is not on top of someone else
    const x = a.position.x + right.x * sd * dist, z = a.position.z + right.z * sd * dist;
    if (ctx.actors().every((o) => o === a || Math.abs(o.position.y - a.position.y) > 3 || Math.hypot(o.position.x - x, o.position.z - z) > ra + radius(o) + 0.6)) { dest = { x, z }; break; }
  }
  if (!dest) return false;
  ctx.tl.move(a, dest, Math.max(0, at - 0.35), 0.3, 'out');
  log.push({ t: +c.start.toFixed(1), kind: 'sidestep', who: a.name, from: blk.name }); return true;
}
function fixFacing(ctx, c, ts, at, res, log) {
  const a = res.info.actor; if (!a || isMoving(a, ts)) return false;
  const hasF = res.issues.some((i) => i.type === 'back-to-camera' || i.type === 'faces-away-from-listener'); if (!hasF) return false;
  const L = res.info.listener, camP = ctx.cam.position, toCam = yawTo(a.position, camP);
  let yaw;
  if (L) {
    yaw = yawTo(a.position, L.position);
    const dot = Math.sin(yaw) * Math.sin(toCam) + Math.cos(yaw) * Math.cos(toCam);   // would the face still show?
    if (dot < 0.3) { const side = Math.sign(wrap(yaw - toCam)) || 1; yaw = toCam + side * 1.15; }   // angled compromise: toward camera, tilted to the listener
  } else yaw = toCam + 0.3;
  if (Math.abs(wrap(a.rotation.y - yaw)) < 0.25) return false;
  const when = Math.max(Math.max(0, at - 0.1), ctx.tl.lastStart(a, 'rotation', 'y', ts));
  ctx.tl.face(a, yaw, when, 0.2); log.push({ t: +c.start.toFixed(1), kind: 'turn', who: a.name, to: L ? L.name : 'camera' });
  // the person being spoken to turns back toward the speaker too
  if (L && !isMoving(L, ts) && Math.abs(wrap(L.rotation.y - yawTo(L.position, a.position))) > 1.75) {
    let ly = yawTo(L.position, a.position); const lc = yawTo(L.position, camP); const d = Math.sin(ly) * Math.sin(lc) + Math.cos(ly) * Math.cos(lc);
    if (d < 0.3) ly = lc + (Math.sign(wrap(ly - lc)) || 1) * 1.15;
    ctx.tl.face(L, ly, Math.max(Math.max(0, at - 0.1), ctx.tl.lastStart(L, 'rotation', 'y', ts)), 0.2);
  }
  return true;
}

function candidateShots(ctx, targets, speaker) {
  const boxes = targets.map((t) => boxOf(t.obj)).filter((b) => !b.isEmpty()); if (!boxes.length) return [];
  const all = new THREE.Box3(); boxes.forEach((b) => all.union(b)); const centre = all.getCenter(new THREE.Vector3());
  let spread = 0; for (const p of boxes) for (const q of boxes) spread = Math.max(spread, Math.hypot(p.getCenter(new THREE.Vector3()).x - q.getCenter(new THREE.Vector3()).x, p.getCenter(new THREE.Vector3()).z - q.getCenter(new THREE.Vector3()).z));
  const big = Math.max(all.max.y - all.min.y, 6), d = Math.max(20, spread * 1.45 + 10, big * 3);
  const lookY = Math.max(3.4, centre.y - 0.6), look = new THREE.Vector3(centre.x, lookY, centre.z);
  const azs = []; const cam0 = ctx.cam.position; const cur = Math.atan2(cam0.x - centre.x, cam0.z - centre.z);
  if (speaker) { const y = speaker.rotation.y; azs.push(y + 0.35, y - 0.35, y + 0.8, y - 0.8); }
  azs.push(cur, 0.3, -0.3, 0.9, -0.9, Math.PI);
  const ds = [d, d * 1.3, d * 0.8, d * 0.65];
  const out = [];
  for (const hf of [0.2, 0.5]) for (const dd of ds) for (const az of azs) out.push({ pos: new THREE.Vector3(centre.x + Math.sin(az) * dd, Math.max(3.5, lookY + dd * hf), centre.z + Math.cos(az) * dd), look, d: dd });
  // a small speaker next to a huge subject (a bird beside a giant dinosaur): look mostly at the speaker
  if (speaker) {
    const sb = boxOf(speaker); if (!sb.isEmpty()) {
      const sc = sb.getCenter(new THREE.Vector3()), l2 = sc.clone().lerp(centre, 0.3); l2.y = Math.max(3.4, l2.y);
      for (const dd of [16, 22, 30]) for (const az of azs) out.push({ pos: new THREE.Vector3(l2.x + Math.sin(az) * dd, Math.max(3.5, l2.y + dd * 0.25), l2.z + Math.cos(az) * dd), look: l2, d: dd });
    }
  }
  return out;
}
function fixCamera(ctx, c, ts, at, res, log) {
  const wantsCam = res.issues.some((i) => ['speaker-offscreen', 'speaker-tiny', 'speaker-hidden', 'subject-offscreen', 'back-to-camera', 'foreground-intruder', 'speaker-too-big'].includes(i.type)); if (!wantsCam) return false;
  const a = res.info.actor, targets = [];
  if (a) targets.push({ obj: a });
  for (const s of res.info.subjects) targets.push({ obj: s.obj });
  const near = (t) => !a || [].concat(t.obj).every((o) => Math.hypot(o.position.x - a.position.x, o.position.z - a.position.z) < 34);
  let use = targets.filter(near); if (!use.length) use = targets.slice(0, 1); if (!use.length) return false;
  const shots = candidateShots(ctx, use, a); const saved = { pos: ctx.cam.position.clone(), quat: ctx.cam.quaternion.clone(), fov: ctx.cam.fov };
  let pick = null; const why = {}; const no = (k) => { why[k] = (why[k] || 0) + 1; };
  for (const sh of shots) {
    if (Math.abs(sh.pos.x) > 110 || Math.abs(sh.pos.z) > 110 || sh.pos.y > 60) { no('range'); continue; }
    ctx.setCam(sh.pos, sh.look, 34); let score = 0, bad = false;
    if (a && intruder(ctx, sh.pos, a, use.flatMap((t) => [].concat(t.obj)))) { no('intruder'); continue; }
    for (const t of use) {
      const b = boxOf(t.obj), v = view(ctx, b); if (!v) continue;
      const isSp = a && t.obj === a;
      if (isSp ? !headOk(v) : !subjectOk(v)) { no(isSp ? 'speaker-frame' : 'subject-frame'); bad = true; break; }
      if (v.h < (isSp ? 0.2 : 0.06)) { no('small'); bad = true; break; }
      if (v.h > ((b.max.y - b.min.y) > 12 ? 1.1 : 0.85)) { no('big'); bad = true; break; }
      const blk = occluded(ctx, sh.pos, v.headP, [].concat(t.obj)) || occluded(ctx, sh.pos, b.getCenter(new THREE.Vector3()), [].concat(t.obj));
      if (blk && (isSp || !ownerActor(ctx, blk))) { no('occluded:' + describe(blk)); bad = true; break; }
      score += 1;
    }
    if (bad) continue;
    if (a) { const fwd = new THREE.Vector3(Math.sin(a.rotation.y), 0, Math.cos(a.rotation.y)); const tc = sh.pos.clone().sub(a.position).setY(0).normalize(); if (fwd.dot(tc) < 0.25) { no('facing'); continue; } }
    pick = sh; break;
  }
  ctx.setCam(saved.pos, new THREE.Vector3(0, 0, -1).applyQuaternion(saved.quat).add(saved.pos), saved.fov);
  if (!pick) { log.push({ t: +c.start.toFixed(1), kind: 'cut-failed', who: c.who, issues: res.issues.map((i) => i.type), why }); return false; }
  const when = Math.max(at, ctx.tl.lastStart(ctx.tl.camPos, null, 'x', ts)); // land after any cut the script itself makes in this caption
  ctx.tl.cut([pick.pos.x, pick.pos.y, pick.pos.z], [pick.look.x, pick.look.y, pick.look.z], when, 34);
  log.push({ t: +c.start.toFixed(1), kind: 'cut', who: c.who, why: res.issues.map((i) => i.type + (i.what ? ':' + i.what : '')) });
  return true;
}

// ---- baking: the repairs below are slow on a phone (hundreds of shot checks), so they can be recorded once on a
// fast machine (tools/bake.mjs) and replayed on load.  A signature of the script guards against stale data.
export function polishSig(tl) {
  let h = 2166136261; const feed = (s) => { for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } };
  for (const c of [...tl.captions].sort((a, b) => a.start - b.start || (a.text < b.text ? -1 : 1))) feed(`${c.who}|${c.text}|${c.start.toFixed(2)}|${c.end.toFixed(2)};`);
  feed(`D${tl.duration.toFixed(2)}A${tl.actors.map((a) => a.name).join(',')}`);
  return (h >>> 0).toString(36);
}
const r4 = (n) => n;   // exact: the repairs sit right at the audit thresholds, so rounding would undo some of them
// an actor is named 'Pip', or 'Crowd#2' (third actor called Crowd) when several share a name
const refOf = (tl, o) => { const same = tl.actors.filter((a) => a.name === o.name), i = same.indexOf(o); if (!o.name || i < 0) throw new Error('polish: not a named actor: ' + o.name); return same.length === 1 ? o.name : `${o.name}#${i}`; };
const actorByRef = (tl, ref) => { const [n, i] = ref.split('#'); const same = tl.actors.filter((a) => a.name === n); return same[i === undefined ? 0 : +i]; };
export function applyBaked(tl, data) {
  for (const op of data.ops) {
    const a = op[0] === 'c' ? null : actorByRef(tl, op[1]); if (!a && op[0] !== 'c') throw new Error('baked polish: unknown actor ' + op[1]);
    if (op[0] === 'm') tl.move(a, { x: op[2], z: op[3] }, op[4], op[5], op[6]);
    else if (op[0] === 'f') tl.face(a, op[2], op[3], op[4]);
    else tl.cut(op[1], op[2], op[3], op[4]);
  }
}

function run(stage, tl, fix) {
  const ctx = new Ctx(stage, tl), caps = [...tl.captions].sort((a, b) => a.start - b.start);
  const log = [], remaining = []; let prevWho = null, checked = 0;
  const ops = [], orig = fix ? { move: tl.move, face: tl.face, cut: tl.cut } : null;
  if (fix) {   // record every repair so it can be baked
    const nm = (o) => refOf(tl, o);
    tl.move = function (o, to, s, d, e) { ops.push(['m', nm(o), r4(to.x), r4(to.z), r4(s), r4(d), e]); return orig.move.call(this, o, to, s, d, e); };
    tl.face = function (a, yaw, t, dur) { ops.push(['f', nm(a), r4(yaw), r4(t), dur === undefined ? 0.25 : r4(dur)]); return orig.face.call(this, a, yaw, t, dur); };
    tl.cut = function (pos, look, t, fov) { ops.push(['c', pos.map(r4), look.map(r4), r4(t), fov]); return orig.cut.call(this, pos, look, t, fov); };
  }
  for (const c of caps) {
    if (/^(Chapter |Episode |The End|Bab |Tamat)/.test(c.text) || (tl.lessonWindows || []).some((w) => c.start >= w.start - 0.01 && c.start < w.end)) { prevWho = null; continue; }   // title cards and the spelling studio (framed by hand)
    for (const { ts, at } of sampleTimes(c)) {
      let res = inspect(ctx, c, ts, prevWho); checked++;
      if (fix && res.issues.length) {
        if (fixOverlap(ctx, c, ts, at, res, log)) res = inspect(ctx, c, ts, prevWho);
        const changed = fixFacing(ctx, c, ts, at, res, log); if (changed) res = inspect(ctx, c, ts, prevWho);
        if (res.issues.some((i) => i.type === 'speaker-hidden') && res.info.blocker && fixSidestep(ctx, c, ts, at, res, log)) res = inspect(ctx, c, ts, prevWho);
        if (res.issues.length && fixCamera(ctx, c, ts, at, res, log)) res = inspect(ctx, c, ts, prevWho);
      }
      if (res.issues.length) remaining.push({ t: +ts.toFixed(1), who: c.who, text: c.text.slice(0, 60), issues: res.issues });
    }
    if (c.who) prevWho = c.who;
  }
  if (fix) { delete tl.move; delete tl.face; delete tl.cut; }
  ctx.setTime(0);
  return { checked, fixes: log, remaining, ops };
}
export const audit = (stage, tl) => run(stage, tl, false);
export const polish = (stage, tl) => run(stage, tl, true);
