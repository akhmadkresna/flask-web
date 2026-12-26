// Voice-over: which voice reads a caption, and what exactly it says. Clips are pre-rendered (tools/make_voice.py)
// into static/voice/<slug>/<id>.mp3 with a manifest of lengths, so captions can be timed to the real speech.
// The clips stay out of git (some copy a real person's voice); without them the episode plays silently with the same timing.
const DIGITS = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas', 'dua belas'];

// caption text -> plain words a voice can read ('' = nothing to say)
export function toSpoken(text) {
  let s = text.replace(/♪/g, ' ').replace(/[()]/g, ' ').replace(/\s·\s/g, '. ').replace(/—/g, ', ');
  s = s.replace(/\b\d+\b/g, (n) => DIGITS[+n] ?? n);
  s = s.replace(/\p{Lu}{2,}/gu, (w) => w.toLowerCase());                      // SHOUTED words are not acronyms
  s = s.replace(/\bdj\b/gi, 'di jei').replace(/speaker/gi, 'spiker').replace(/^\s*s+t+\b[\s.!]*/i, '');   // words a voice would misread
  s = s.replace(/([a-z])\1{2,}/gi, '$1$1').replace(/^[\s.]+/, '').replace(/\s+/g, ' ').replace(/([?!])[?!]+/g, '$1').trim();
  s = s.replace(/(^|[.!?]\s+)(\p{Ll})/gu, (m, a, c) => a + c.toUpperCase());
  if (!/\p{L}/u.test(s)) return '';
  return /[.!?]$/.test(s) ? s : s + '.';
}
export function clipId(voice, spoken) {
  let h = 2166136261; const s = `${voice}|${spoken}`;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
}
