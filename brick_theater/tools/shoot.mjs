// Dev tool: screenshot an episode at given times.  node tools/shoot.mjs <slug> <t1,t2,...> <outdir> [w] [h]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import fs from 'node:fs';
const [slug, ts, out, W = '1280', H = '720'] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
const p = await b.newPage({ viewport: { width: +W, height: +H + 200 }, deviceScaleFactor: 1 });
p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log('[browser]', m.type(), m.text()); });
p.on('pageerror', (e) => console.log('[pageerror]', e.message));
await p.goto(`${process.env.BASE || 'http://127.0.0.1:5050'}/watch/${slug}`);
await p.waitForSelector('html[data-ready]', { timeout: 60000 });
await p.evaluate(() => { document.getElementById('bigplay').hidden = true; });
if (process.env.NOCAP) await p.addStyleTag({ content: '#caption{display:none!important}' });
for (const t of ts.split(',')) {
  await p.evaluate((t) => { window.brick.player.seek(+t); }, t);
  await p.waitForTimeout(250);
  await p.locator('#stage').screenshot({ path: `${out}/${slug}-${(+t).toFixed(1).padStart(5, "0")}.png` });
  console.log('shot', t);
}
await b.close();
