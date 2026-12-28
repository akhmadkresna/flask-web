// Dev tool: everything an episode must pass before anyone is asked to watch it. App running, then:
//   node tools/check.mjs [slug ...]        language, camera and facing, caption pacing, voices never cut or overlapping
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const slugs = process.argv.slice(2), failed = [];
for (const [tool, what] of [['language', 'Bahasa'], ['qa', 'Kamera dan arah tokoh'], ['pacing', 'Tempo caption'], ['voices', 'Suara'], ['playback', 'Suara saat diputar']]) {
  console.log(`\n=== ${what}`);
  if (spawnSync('node', [fileURLToPath(new URL(`./${tool}.mjs`, import.meta.url)), ...slugs], { stdio: 'inherit' }).status) failed.push(what);
}
console.log(failed.length ? `\nBELUM SIAP: ${failed.join(', ')}` : '\nSIAP DITONTON');
process.exit(failed.length ? 1 : 0);
