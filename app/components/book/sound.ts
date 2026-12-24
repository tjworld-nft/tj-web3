/** 紙をめくる音。音のファイルは使わず、その場で作る。最初は鳴らさない */
let on = false, ac: AudioContext | null = null, buf: AudioBuffer | null = null, last = 0;
export function setSound(v: boolean) { on = v; if (v && !ac) { ac = new AudioContext(); const n = ac.sampleRate * 0.6; buf = ac.createBuffer(1, n, ac.sampleRate); const d = buf.getChannelData(0); let g = 0; for (let i = 0; i < n; i++) { if (Math.random() < 0.004) g = Math.random(); g *= 0.9985; d[i] = (Math.random() * 2 - 1) * (0.25 + g); } } ac?.resume(); }
export function rustle(v: number, now = false) {
    if (!on || !ac || !buf) return; if (ac.state !== "running") void ac.resume(); /* 裏に回すと止まるので、起こす */ const t = ac.currentTime; if (!now && t - last < 0.07) return; last = t;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), h = ac.createBiquadFilter(), g = ac.createGain(), L = 0.12 + v * 0.36; s.buffer = buf; s.playbackRate.value = 0.8 + Math.random() * 0.4;
    f.type = "bandpass"; f.Q.value = 0.7; f.frequency.setValueAtTime(1500, t); f.frequency.exponentialRampToValueAtTime(5200, t + L * 0.6); f.frequency.exponentialRampToValueAtTime(2200, t + L); h.type = "highpass"; h.frequency.value = 500;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.22 * v, t + L * 0.35); g.gain.exponentialRampToValueAtTime(0.0008, t + L); s.connect(f).connect(h).connect(g).connect(ac.destination); s.start(t, Math.random() * 0.1, L + 0.05);
}
