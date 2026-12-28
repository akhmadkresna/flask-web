// Dev tool: read or rewrite an episode's script as plain text, one numbered line per caption.
//   node tools/script.mjs <slug>              prints  number|speaker|text
//   node tools/script.mjs <slug> new.txt      puts back the lines in new.txt (number|text), leaves the rest
import fs from 'node:fs';
const [slug, file] = process.argv.slice(2), path = new URL(`../static/js/episodes/${slug}.js`, import.meta.url);
const src = fs.readFileSync(path, 'utf8'), start = src.search(/D\.chapter\(/);
const RE = /(?:(?:\[|D\.say\()(\w+), |D\.(narrate|shout|chapter)\(|(fact): )("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')(?:, ("(?:[^"\\]|\\.)*"))?(?:, [\d.]+, '([^']+)')?/g;
const val = (q) => (q[0] === '"' ? JSON.parse(q) : q.slice(1, -1).replace(/\\'/g, "'"));
const edits = file ? new Map(fs.readFileSync(file, 'utf8').split('\n').filter((l) => /^\d+\|/.test(l)).map((l) => [+l.slice(0, l.indexOf('|')), l.slice(l.indexOf('|') + 1).trim()])) : null;
let n = 0, used = 0;
const out = src.replace(RE, (m, who, call, fact, q, sub, by, at) => {
  if (at < start || (call === 'chapter' && !sub)) return m; const i = ++n, old = call === 'chapter' ? sub : q;
  if (!edits) { console.log(`${i}|${who || by || call || 'fakta'}|${val(old)}`); return m; }
  if (!edits.has(i)) return m; used++; return m.replace(old, () => JSON.stringify(edits.get(i)));
});
if (edits) { if (used !== edits.size) throw new Error(`${edits.size - used} line numbers do not exist`); fs.writeFileSync(path, out); console.log(`${used} of ${n} lines rewritten`); }
