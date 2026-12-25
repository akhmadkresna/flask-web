// Mood presets for the background music. Episodes switch between them per chapter: D.music('chase').
// scale: semitone steps; chords: scale degrees; arp: pattern of chord-tone indices per eighth note (null = rest).
const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10], PENT = [0, 2, 4, 7, 9];
export const MUSIC = {
  playful:  { bpm: 124, root: 262, scale: MAJ, chords: [[0, 2, 4], [3, 5, 0], [4, 6, 1], [0, 2, 4]], arp: [0, 1, 2, 1, 0, 2, 1, 2], lead: 'square', vol: 0.9 },
  morning:  { bpm: 104, root: 294, scale: PENT, chords: [[0, 2, 3], [1, 3, 4], [2, 4, 0], [1, 3, 0]], arp: [0, null, 1, 2, null, 1, 2, null], lead: 'triangle', kick: false, vol: 0.9 },
  sneaky:   { bpm: 92, root: 196, scale: MIN, chords: [[0, 2, 4], [0, 2, 4], [3, 5, 0], [4, 6, 1]], arp: [0, null, 2, null, 1, null, 2, null], lead: 'triangle', kick: false, vol: 0.85 },
  chase:    { bpm: 152, root: 220, scale: MIN, chords: [[0, 2, 4], [5, 0, 2], [3, 5, 0], [4, 6, 1]], arp: [0, 2, 1, 2, 0, 2, 1, 3], lead: 'square', hatAll: true, vol: 1 },
  wonder:   { bpm: 84, root: 330, scale: PENT, chords: [[0, 2, 3], [2, 4, 0], [1, 3, 4], [0, 2, 4]], arp: [0, 1, 2, 3, 2, 1, null, null], lead: 'sine', kick: false, vol: 0.8 },
  space:    { bpm: 100, root: 196, scale: MIN, chords: [[0, 2, 4], [5, 0, 2], [3, 5, 0], [4, 6, 1]], arp: [0, 2, 4, 2, 0, 2, 4, 2], lead: 'triangle', vol: 0.85 },
  sad:      { bpm: 68, root: 220, scale: MIN, chords: [[0, 2, 4], [5, 0, 2], [3, 5, 0], [0, 2, 4]], arp: [0, null, null, 1, null, null, 2, null], lead: 'sine', kick: false, vol: 0.8 },
  cozy:     { bpm: 76, root: 262, scale: MAJ, chords: [[0, 2, 4], [5, 0, 2], [3, 5, 0], [0, 2, 4]], arp: [0, null, 1, null, 2, null, 1, null], lead: 'sine', kick: false, vol: 0.75 },
  party:    { bpm: 128, root: 262, scale: PENT, chords: [[0, 2, 3], [1, 3, 4], [2, 4, 0], [1, 3, 0]], arp: [0, 2, 1, 3, 2, 1, 0, 2], lead: 'square', hatAll: true, melody: [4, null, 3, null, 2, 3, 4, null, 2, null, 1, null, 2, 3, 2, null], vol: 1 },
  triumph:  { bpm: 116, root: 262, scale: MAJ, chords: [[0, 2, 4], [4, 6, 1], [5, 0, 2], [3, 5, 0]], arp: [0, 1, 2, 1, 2, 1, 0, 1], lead: 'square', bass2: true, vol: 0.95 },
  spooky:   { bpm: 88, root: 165, scale: MIN, chords: [[0, 2, 4], [1, 3, 5], [0, 2, 4], [4, 6, 1]], arp: [0, null, 1, null, null, 2, null, null], lead: 'triangle', kick: false, vol: 0.8 },
  frosty:   { bpm: 108, root: 330, scale: MAJ, chords: [[0, 2, 4], [3, 5, 0], [4, 6, 1], [0, 2, 4]], arp: [0, 2, 4, 2, 1, 3, 4, 3], lead: 'triangle', vol: 0.8 },
  countdown:{ bpm: 132, root: 247, scale: MIN, chords: [[0, 2, 4], [0, 2, 4], [5, 0, 2], [4, 6, 1]], arp: [0, 1, 0, 1, 2, 1, 2, 1], lead: 'square', hatAll: true, vol: 0.95 },
  belajar:  { bpm: 108, root: 392, scale: MAJ, chords: [[0, 2, 4], [3, 5, 0], [4, 6, 1], [0, 2, 4]], arp: [0, null, 1, null, 2, null, 1, null], lead: 'triangle', kick: false, vol: 0.55 },
  lullaby:  { bpm: 62, root: 294, scale: PENT, chords: [[0, 2, 3], [1, 3, 4], [0, 2, 4], [0, 2, 3]], arp: [0, 1, 2, null, 1, 2, 3, null], lead: 'sine', kick: false, vol: 0.7 },
};
