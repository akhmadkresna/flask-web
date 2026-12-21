// MediaRecorder WebM files have no duration header, which breaks seeking in Chrome.
// Jumping to a huge time forces the browser to scan the file and learn the real duration.
export function fixDuration(v) {
  const go = () => {
    if (v.duration !== Infinity && !Number.isNaN(v.duration)) return;
    const back = () => { v.removeEventListener('timeupdate', back); v.currentTime = 0; };
    v.addEventListener('timeupdate', back); v.currentTime = 1e101;
  };
  if (v.readyState >= 1) go(); else v.addEventListener('loadedmetadata', go, { once: true });
}
export const fmt = (s) => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
