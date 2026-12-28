// Dev tool: does the script sound like Indonesian people talking, or like translated English?
//   node tools/language.mjs [slug ...]     exits 1 if a line needs rewriting. Rules and examples: tools/EPISODE_GUIDE.md
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { EPISODES } from './episodes.mjs';
const slugs = process.argv.length > 2 ? process.argv.slice(2) : EPISODES;
const RULES = [   // [pattern, why, only for these speakers]
  [/sepanjang masa|sepanjang waktu/i, '"of all time": pakai "paling ... di dunia" atau "paling ... yang pernah"'],
  [/omong kosong|demi tuhan|ya tuhan/i, 'terjemahan "nonsense / my goodness"'],
  [/\baku serius\b|tentu saja|\bsempurna\b|luar biasa|menakjubkan/i, 'kata seru terjemahan: pakai "beneran", "iya, dong", "pas banget", "keren"'],
  [/satu-satunya|sejujurnya|sebenarnya aku|bagaimanapun|mengecewakan|petualangan terbaik/i, 'susunan kalimat Inggris'],
  [/(^|[.!?] )kebanyakan[.!]|(^|[.!?] )(mungkin|hampir|selalu|persis)[.!]/i, 'potongan satu kata gaya Inggris ("Mostly.")'],
  [/tahu nggak, aku (belum|sudah|tidak)/i, 'terjemahan "you know, I..."'],
  [/aku lihat dengan mata/i, 'terjemahan "I spy with my little eye"'],
  [/hitungan ketiga/i, 'terjemahan "on three": pakai "Aku hitung, ya!"'],
  [/\b(itu|ini) adalah\b|\badalah sebuah\b|\bsebuah (lagu|ide|pesta|kejutan)\b/i, '"adalah/sebuah" jarang dipakai saat bicara'],
  [/\b(oleh karena itu|namun|sehingga|tersebut|merupakan|dapat (?:di|me|ber)\w+|apabila|agar|dikarenakan)\b/i, 'bahasa buku'],
  [/\b(tidak|sangat|ingin|bagaimana|mengapa|kenapa kamu tidak|hanya|sedang|telah|kalian semua|terima kasih banyak)\b/i, 'terlalu resmi untuk dialog: nggak, banget, mau, gimana, kenapa, cuma, lagi, sudah, makasih', 'dialog'],
  [/\b(sang|para sahabat|sahabat-sahabatku)\b/i, 'gaya dongeng terjemahan'],
  [/\bdi mana (kamu|dia|mereka) \w+/i, '"where you ...": bukan kata sambung di Indonesia'],
];
const NARR = new Set(['narrate', 'chapter', 'fakta', 'shout']); let bad = 0;
for (const slug of slugs) {
  const lines = execFileSync('node', [fileURLToPath(new URL('./script.mjs', import.meta.url)), slug], { encoding: 'utf8' }).trim().split('\n').map((l) => { const [n, who, ...t] = l.split('|'); return { n, who, text: t.join('|') }; });
  const hits = [];
  for (const l of lines) {
    for (const [re, why, only] of RULES) if ((!only || !NARR.has(l.who)) && re.test(l.text)) hits.push([l, why]);
    const longest = Math.max(...l.text.split(/[.!?…]+/).map((s) => s.trim().split(/\s+/).length)); if (longest > 14) hits.push([l, `kalimat ${longest} kata: pecah jadi dua`]);
  }
  // Spoken Indonesian leans on little words (ya, dong, deh, kok, sih, nih, yuk...). Almost none of them means it reads like a translation.
  const talk = lines.filter((l) => !NARR.has(l.who) && l.text.split(' ').length > 3), soft = talk.filter((l) => /\b(ya|dong|deh|kok|sih|nih|tuh|yuk|lho|kan|ah|eh|wah|aduh|yah|hayo|ayo|banget|nggak|gede|makasih|hore|asyik)\b/i.test(l.text)).length / talk.length;
  if (soft < 0.5) { bad++; console.log(`  ! ${slug}: cuma ${(soft * 100) | 0}% dialog memakai kata percakapan (minimal 50%)`); }
  console.log(`${slug}: ${lines.length} baris, ${hits.length} perlu dicek, ${(soft * 100) | 0}% dialog terdengar santai`);
  hits.forEach(([l, why]) => console.log(`   - ${l.n}|${l.who}|${l.text}   <- ${why}`)); bad += hits.length;
}
process.exit(bad ? 1 : 0);
