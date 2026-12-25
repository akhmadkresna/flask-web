// Dev tool: end-to-end test of the reaction flow with a fake webcam/mic.  node tools/e2e.mjs
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:5050';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
const ctx = await b.newContext({ viewport: { width: 1100, height: 900 }, permissions: ['camera', 'microphone'] });
const p = await ctx.newPage();
const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
const ok = (c, msg) => { console.log(c ? 'PASS' : 'FAIL', msg); if (!c) process.exitCode = 1; };

await p.goto(`${BASE}/watch/dino-party`); await p.waitForSelector('html[data-ready]', { timeout: 60000 });
ok(!(await p.locator('#film').isDisabled()), 'film toggle enabled on localhost');
await p.locator('.switch').click();                          // toggle (the input itself is visually hidden)
await p.waitForFunction(() => !document.getElementById('bubble').hidden, null, { timeout: 15000 });
ok(true, 'camera bubble shown');
await p.screenshot({ path: '/tmp/claude-0/s/185599281512/scratchpad/e2e-1-camera.png' });
await p.click('#bigplay');
await p.waitForSelector('#count:not([hidden])', { timeout: 5000 }); ok(true, 'countdown shown');
await p.waitForSelector('#stoprec:not([hidden])', { timeout: 10000 }); ok(true, 'recording started (stop button visible)');
await p.waitForTimeout(1500);
await p.evaluate(() => window.brick.player.seek(window.brick.player.duration - 2.5)); // jump near the end so the test is quick
await p.waitForTimeout(1000);
await p.screenshot({ path: '/tmp/claude-0/s/185599281512/scratchpad/e2e-2-recording.png' });
await p.waitForSelector('#review[open]', { timeout: 40000 }); ok(true, 'review dialog opened after the episode ended');
const info = await p.evaluate(async () => { const v = document.getElementById('preview'); await new Promise((r) => (v.readyState >= 1 ? r() : v.addEventListener('loadedmetadata', r, { once: true }))); const r = await fetch(v.src); const blob = await r.blob(); return { size: blob.size, type: blob.type }; });
ok(info.size > 20000, `preview blob has data (${info.size} bytes, ${info.type})`);
await p.fill('#who', 'Maya & Dad <test>');
await p.screenshot({ path: '/tmp/claude-0/s/185599281512/scratchpad/e2e-3-review.png' });
await p.click('#save'); await p.waitForFunction(() => document.getElementById('save').textContent.includes('Tersimpan'), null, { timeout: 20000 }); ok(true, 'saved to server');

const list = await (await fetch(`${BASE}/api/reactions`)).json();
ok(list.length >= 1 && list[0].name === 'Maya & Dad <test>' && list[0].episode === 'dino-party', 'listed via API with name + episode');
const r = await fetch(BASE + list[0].url); ok(r.ok && (await r.arrayBuffer()).byteLength === list[0].size, 'file served, size matches');
const rr = await fetch(BASE + list[0].url, { headers: { Range: 'bytes=0-99' } }); ok(rr.status === 206, 'HTTP Range supported (seeking works)');

await p.goto(`${BASE}/reactions`); await p.waitForSelector('.card.react', { timeout: 10000 });
ok((await p.locator('.card.react h2').first().textContent()) === 'Maya & Dad <test>', 'reactions page shows it, HTML-escaped');
await p.screenshot({ path: '/tmp/claude-0/s/185599281512/scratchpad/e2e-4-gallery.png' });
p.once('dialog', (d) => d.accept()); await p.locator('.card.react .del').first().click(); await p.waitForTimeout(800);
ok((await (await fetch(`${BASE}/api/reactions`)).json()).length === 0, 'delete removes it');
ok(errs.length === 0, 'no page errors ' + JSON.stringify(errs.slice(0, 3)));
await b.close();
