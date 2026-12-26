// Dev tool: list every line an episode needs spoken (app running).  node tools/voice_lines.mjs <slug> > lines.json
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const slug = process.argv[2], b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
const p = await b.newPage(); await p.addInitScript(() => { globalThis.__NOPOLISH = true; });
await p.goto(`${process.env.BASE || 'http://127.0.0.1:5050'}/watch/${slug}`); await p.waitForSelector('html[data-ready]', { timeout: 120000 });
console.log(JSON.stringify(await p.evaluate(() => [...window.brick.tl.wanted.values()]), null, 1)); await b.close();
