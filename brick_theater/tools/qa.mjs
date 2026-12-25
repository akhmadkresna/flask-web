// Dev tool: shot QA for every episode.  node tools/qa.mjs [slug ...]   (env OUT=file.json to save details)
// Reports, per spoken caption: speaker off-screen / tiny / hidden, back to camera, facing away from the
// listener, and things a line talks about being out of frame. Runs once with the auto-fixer off (raw
// script) and once with it on (what viewers get). Exit code 1 if anything is left after fixing.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:5050';
const slugs = process.argv.length > 2 ? process.argv.slice(2) : ['runaway-pizza', 'rocket-pup', 'dino-party', 'new-year'];
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
const count = (list) => list.reduce((m, r) => { r.issues.forEach((i) => (m[i.type] = (m[i.type] || 0) + 1)); return m; }, {});
const out = {}; let left = 0;
for (const slug of slugs) {
  const res = {};
  for (const mode of ['raw', 'fixed']) {
    const p = await b.newPage({ viewport: { width: 640, height: 480 } });
    const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    if (mode === 'raw') await p.addInitScript(() => { globalThis.__NOPOLISH = true; });
    else if (process.env.LIVE) await p.addInitScript(() => { globalThis.__NOBAKED = true; });   // LIVE=1: audit live instead of replaying the baked repairs
    await p.goto(`${BASE}/watch/${slug}`);
    await p.waitForSelector('html[data-ready]', { timeout: 120000 });
    res[mode] = await p.evaluate(async () => { const { audit } = await import('/static/js/polish.js'); const r = audit(window.brick.stage, window.brick.tl); return { ...r, fixes: (globalThis.__POLISH && globalThis.__POLISH.fixes) || [] }; });
    res[mode].errs = errs; await p.close();
  }
  out[slug] = res;
  console.log(`\n${slug}: checked ${res.raw.checked} looks`);
  console.log('  raw   :', res.raw.remaining.length, 'problem looks', JSON.stringify(count(res.raw.remaining)));
  console.log('  fixed :', res.fixed.remaining.length, 'problem looks', JSON.stringify(count(res.fixed.remaining)), `(${res.fixed.fixes.length} repairs: ${res.fixed.fixes.filter((f) => f.kind === 'cut').length} cuts, ${res.fixed.fixes.filter((f) => f.kind === 'turn').length} turns, ${res.fixed.fixes.filter((f) => f.kind === 'cut-failed').length} unfixable)`);
  res.fixed.remaining.slice(0, +(process.env.SHOW || 12)).forEach((r) => console.log('   -', r.t, r.who || '(narration)', JSON.stringify(r.issues.map((i) => i.type + (i.what ? ':' + i.what : ''))), r.text));
  if (res.fixed.errs.length) console.log('  page errors:', res.fixed.errs.slice(0, 2));
  left += res.fixed.remaining.length + res.fixed.errs.length;
}
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(out, null, 1));
await b.close(); process.exit(left ? 1 : 0);
