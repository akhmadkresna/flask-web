// Keep the screen on while an episode plays. The proper way (Wake Lock) only exists on https:// and localhost;
// on plain http:// (tablet, TV) a silent looping video behind the stage does it: browsers don't dim during a video.
export class Awake {
  constructor(holder) {
    this.want = false; this.lock = null; this.holder = holder; this.video = null;
    document.addEventListener('visibilitychange', () => { if (this.want && document.visibilityState === 'visible') this.on(); });
  }
  async on() {
    this.want = true;
    if (navigator.wakeLock) try {
      if (!this.lock || this.lock.released) this.lock = await navigator.wakeLock.request('screen');
      if (!this.want) this.off();
      return;
    } catch { /* refused (battery saver, for one): use the video */ }
    if (!this.video) {
      const v = this.video = document.createElement('video'); v.className = 'awake'; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1; v.disableRemotePlayback = true;
      for (const [t, e] of [['video/mp4', 'mp4'], ['video/webm', 'webm']]) { const s = document.createElement('source'); s.type = t; s.src = `/static/media/awake.${e}`; v.append(s); }
      this.holder.prepend(v);
    }
    const v = this.video; try { await v.play(); } catch { v.muted = true; v.play().catch(() => {}); }
    if (!this.want) v.pause();
  }
  off() { this.want = false; this.lock?.release().catch(() => {}); this.lock = null; this.video?.pause(); }
}
