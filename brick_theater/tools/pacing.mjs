// Dev tool: check caption pacing + runtime of every episode.  node tools/pacing.mjs [slug ...]
// Fails (exit 1) when an episode is shorter than MIN seconds, a caption is read too fast, or a silent gap is too long.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const MIN = +(process.env.MIN || 600), BASE = process.env.BASE || 'http://127.0.0.1:5050';
const slugs = process.argv.length > 2 ? process.argv.slice(2) : ['runaway-pizza', 'rocket-pup', 'dino-party', 'new-year'];
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
let bad = 0;
for (const slug of slugs) {
  const p = await b.newPage({ viewport: { width: 640, height: 480 } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.goto(`${BASE}/watch/${slug}`);
  try { await p.waitForSelector('html[data-ready]', { timeout: 90000 }); } catch { console.log(slug, 'FAILED TO LOAD', errs.slice(0, 3)); bad++; await p.close(); continue; }
  const r = await p.evaluate(() => window.brick.tl.pacing());
  const m = (r.duration / 60) | 0, s = Math.round(r.duration % 60);
  console.log(`${slug}: ${m}:${String(s).padStart(2, '0')} (${r.duration.toFixed(1)}s) captions=${r.captions} avgCps=${r.avgCps.toFixed(1)} worstGap=${r.worstGap.toFixed(1)}s issues=${r.issues.length}`);
  r.issues.slice(0, 40).forEach((i) => console.log('   -', JSON.stringify(i)));
  if (r.duration < MIN) { console.log(`   ! shorter than ${MIN}s`); bad++; }
  if (r.issues.length) bad++;
  if (errs.length) { console.log('   ! page errors:', errs.slice(0, 3)); bad++; }
  await p.close();
}
await b.close(); process.exit(bad ? 1 : 0);
