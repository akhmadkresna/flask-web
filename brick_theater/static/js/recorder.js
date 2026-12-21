// Records the episode + the viewer's webcam bubble + episode sound + microphone into one video.
const W = 1280, H = 720;
const MIMES = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4'];

export class ReactionRecorder {
  constructor() {
    this.camStream = null; this.rec = null; this.chunks = []; this.micNode = null;
    this.canvas = document.createElement('canvas'); this.canvas.width = W; this.canvas.height = H;
    this.g = this.canvas.getContext('2d'); this.video = null; this.title = '';
  }
  static get supported() { return !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder && HTMLCanvasElement.prototype.captureStream); }
  static get secure() { return window.isSecureContext; }
  get ready() { return !!this.camStream; }
  get recording() { return this.rec?.state === 'recording' || this.rec?.state === 'paused'; }

  async enableCamera(videoEl) {
    let s;
    try { s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch (e) {
      if (e.name === 'NotAllowedError' || e.name === 'SecurityError') throw e;
      s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } }); // no mic: still film the face
    }
    this.camStream = s; this.video = videoEl; videoEl.srcObject = s; await videoEl.play().catch(() => {});
  }
  disableCamera() { this.camStream?.getTracks().forEach((t) => t.stop()); this.camStream = null; if (this.video) this.video.srcObject = null; }

  start(sound, title) {
    this.title = title; this.chunks = [];
    const tracks = [...this.canvas.captureStream(30).getVideoTracks(), ...sound.recordStream.getAudioTracks()];
    const mic = this.camStream.getAudioTracks();
    if (mic.length) { this.micNode = sound.ctx.createMediaStreamSource(new MediaStream(mic)); this.micNode.connect(sound.rec); }
    const mimeType = MIMES.find((m) => MediaRecorder.isTypeSupported(m));
    this.rec = new MediaRecorder(new MediaStream(tracks), { ...(mimeType ? { mimeType } : {}), videoBitsPerSecond: 4_000_000, audioBitsPerSecond: 128_000 });
    this.rec.ondataavailable = (e) => e.data.size && this.chunks.push(e.data);
    this.rec.start(1000); this.startedAt = performance.now();
  }
  stop() {
    return new Promise((resolve) => {
      const rec = this.rec; if (!rec || rec.state === 'inactive') return resolve(null);
      rec.onstop = () => {
        this.micNode?.disconnect(); this.micNode = null;
        const type = (rec.mimeType || 'video/webm').split(';')[0];
        resolve(new Blob(this.chunks, { type })); this.rec = null;
      };
      rec.stop();
    });
  }

  // Called after every 3D render while recording.
  composite(stageCanvas, cap, voices) {
    const g = this.g; g.drawImage(stageCanvas, 0, 0, W, H);
    // camera bubble (mirrored, centre-cropped to a circle)
    const v = this.video;
    if (v && v.videoWidth) {
      const size = 240, x = W - size - 36, y = H - size - 36, rad = size * 0.26, s = Math.min(v.videoWidth, v.videoHeight);
      g.save(); g.beginPath(); g.roundRect(x, y, size, size, rad); g.clip(); g.translate(x + size, y); g.scale(-1, 1);
      g.drawImage(v, (v.videoWidth - s) / 2, (v.videoHeight - s) / 2, s, s, 0, 0, size, size); g.restore();
      g.lineWidth = 9; g.strokeStyle = '#fff'; g.beginPath(); g.roundRect(x, y, size, size, rad); g.stroke();
    }
    if (cap) this._caption(cap, voices);
    g.font = '800 24px ui-rounded, "Trebuchet MS", sans-serif'; g.textAlign = 'left'; g.fillStyle = '#fffd'; g.shadowColor = '#000a'; g.shadowBlur = 6;
    g.fillText(`🧱 Brick Theater · ${this.title}`, 28, 44); g.shadowBlur = 0;
  }
  _caption(cap, voices) {
    const g = this.g, size = 36; g.font = `800 ${size}px ui-rounded, "Trebuchet MS", sans-serif`; g.textAlign = 'left';
    const maxW = 700, words = (cap.who ? `${cap.who}: ` : '') .concat(cap.text).split(' '), lines = []; let line = '';
    for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
    lines.push(line);
    const bw = Math.min(maxW, Math.max(...lines.map((l) => g.measureText(l).width))) + 44, bh = lines.length * (size + 6) + 22;
    const x = 40, y = H - 40 - bh;
    g.fillStyle = '#000b'; g.beginPath(); g.roundRect(x, y, bw, bh, 20); g.fill();
    g.fillStyle = '#fff'; lines.forEach((l, i) => g.fillText(l, x + 22, y + 14 + size + i * (size + 6) - 6));
  }
}
