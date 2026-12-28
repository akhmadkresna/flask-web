// Dev tool: really play the opening of every voiced episode, on a normal and a very slow connection.  node tools/playback.mjs [slug ...]
// Every line must start at its first sound and never be stopped before its last. Needs the clips in static/voice/<slug>/.
import { createRequire } from 'node:module';
import { EPISODES } from './episodes.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:5050', slugs = process.argv.length > 2 ? process.argv.slice(2) : EPISODES;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
let bad = 0;
const run = async (slug, name, delay) => {
  const p = await b.newPage({ viewport: { width: 480, height: 300 } }); let missing = 0;
  p.on('response', (r) => { if (/\/voice\/.*\.mp3$/.test(r.url()) && r.status() >= 400) missing++; });
  await p.route('**/static/voice/**/*.mp3', async (r) => { await new Promise((f) => setTimeout(f, delay)); r.continue().catch(() => {}); });
  await p.addInitScript(() => {
    globalThis.heard = []; const clips = new WeakSet(), decode = BaseAudioContext.prototype.decodeAudioData, start = AudioBufferSourceNode.prototype.start, stop = AudioScheduledSourceNode.prototype.stop;
    BaseAudioContext.prototype.decodeAudioData = async function (x) { const u = await decode.call(this, x); clips.add(u); return u; };
    AudioBufferSourceNode.prototype.start = function (w, off, ...r) { if (clips.has(this.buffer)) { this.line = { off: off || 0, d: this.buffer.duration, t: this.context.currentTime }; heard.push(this.line); } return start.call(this, w, off ?? 0, ...r); };
    AudioScheduledSourceNode.prototype.stop = function (w) { if (this.line && this.line.lost === undefined) { const played = this.context.currentTime - this.line.t; this.line.lost = played < 0.1 ? 0 : this.line.d - this.line.off - played; } return stop.call(this, w); };   // < 0.1 s: started twice in the same blink
  });
  await p.goto(`${BASE}/watch/${slug}`, { waitUntil: 'commit' }); await p.waitForSelector('html[data-ready]', { timeout: 90000 });
  if (!(await p.evaluate(() => !!window.brick.tl.voiceCast))) { if (!delay) console.log(`${slug}: tanpa suara`); return p.close(); }
  await p.click('#bigplay'); await p.waitForTimeout(20000);
  const heard = await p.evaluate(() => globalThis.heard); await p.close();
  const late = heard.filter((l) => l.off > 0).length, cut = heard.filter((l) => l.lost > 0.05).length;
  console.log(`${slug} (${name}): ${heard.length} suara diputar, ${late} hilang awalnya, ${cut} terpotong, ${missing} file tidak ada`); if (late || cut || missing || !heard.length) bad++;
};
await Promise.all(slugs.flatMap((s) => [run(s, 'normal', 0), run(s, 'lambat', 3000)]));
await b.close(); process.exit(bad ? 1 : 0);
