// Dev tool: for every voiced episode, no two voices overlap and every line has a clip of known length.  node tools/voices.mjs [slug ...]
// (Whether a recording itself stops mid-word is checked by make_voice.py, which marks such a take CUT and tries again.)
import { createRequire } from 'node:module';
import { EPISODES } from './episodes.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:5050', slugs = process.argv.length > 2 ? process.argv.slice(2) : EPISODES;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
let bad = 0;
for (const slug of slugs) {
  const p = await b.newPage({ viewport: { width: 480, height: 300 } }); await p.goto(`${BASE}/watch/${slug}`); await p.waitForSelector('html[data-ready]', { timeout: 120000 });
  const r = await p.evaluate(() => { const tl = window.brick.tl; return { voiced: !!tl.voiceCast, cues: (tl.voiceCues || []).map((c) => ({ t: c.t, d: c.d, id: c.id })), missing: [...tl.wanted.values()].filter((w) => !tl.voiceClips?.[w.id]).map((w) => w.text) }; });
  await p.close(); if (!r.voiced) { console.log(`${slug}: tanpa suara`); continue; }
  const c = r.cues.sort((x, y) => x.t - y.t), over = c.filter((x, i) => i && x.t < c[i - 1].t + c[i - 1].d - 0.02);
  console.log(`${slug}: ${c.length} suara, ${over.length} bertabrakan, ${r.missing.length} belum direkam`); if (over.length || r.missing.length || !c.length) bad++;
}
await b.close(); process.exit(bad ? 1 : 0);
