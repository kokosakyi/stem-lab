// Small synthesised noises, so there is nothing to download.
let ac, out, muted = false;
const wake = () => { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = 0.5; out.connect(ac.destination); } if (ac.state === 'suspended') ac.resume().catch(() => {}); return ac.currentTime; };
const tone = (f, len, vol, type = 'sine', to = f, at = 0) => { const t = wake() + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0005, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len); };
const hiss = (len, vol, f0, f1, q = 0.8, at = 0) => { const t = wake() + at, n = Math.floor(ac.sampleRate * len), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n); const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.value = vol; s.connect(f).connect(g).connect(out); s.start(t); };
const bank = {
  page: () => { hiss(0.34, 0.5, 900, 3600); hiss(0.16, 0.3, 2600, 900, 0.7, 0.3); },
  thud: v => { tone(150, 0.16, 0.5 * v, 'sine', 55); hiss(0.05, 0.4 * v, 700, 200); },
  sand: v => hiss(0.22, 0.6 * v, 1900, 400), click: v => { tone(1500, 0.03, 0.18 * v, 'square', 700); tone(320, 0.06, 0.2 * v); },
  tick: v => tone(2100, 0.035, 0.22 * v, 'triangle', 1500), spring: v => tone(190, 0.22, 0.32 * v, 'triangle', 620),
  clack: v => { tone(1250, 0.07, 0.35 * v, 'triangle', 800); hiss(0.03, 0.4 * v, 3000, 1500); }, splat: v => { tone(180, 0.12, 0.4 * v, 'sine', 70); hiss(0.1, 0.5 * v, 500, 160); }, slide: v => hiss(0.5, 0.45 * v, 420, 900, 1.4),
  sizzle: v => { hiss(1.1, 0.3 * v, 5200, 3400, 0.6); hiss(0.4, 0.3 * v, 3000, 6000, 1); }, fizz: v => { hiss(1.6, 0.35 * v, 6500, 3800, 0.5); for (let i = 0; i < 9; i++) tone(900 + Math.random() * 900, 0.04, 0.05 * v, 'sine', 2200, Math.random() * 1.2); },
  pour: v => { hiss(0.9, 0.3 * v, 500, 1300, 2.5); for (let i = 0; i < 10; i++) tone(320 + i * 35 + Math.random() * 90, 0.07, 0.07 * v, 'sine', 620 + i * 40, i * 0.075); },
  stir: v => { for (let i = 0; i < 4; i++) tone(2300 + Math.random() * 500, 0.09, 0.07 * v, 'triangle', 2100, i * 0.24); hiss(0.9, 0.15 * v, 700, 1000, 2); },
  light: v => { hiss(0.35, 0.55 * v, 300, 1200, 0.8); tone(90, 0.25, 0.25 * v, 'sine', 60); }, drip: v => tone(620, 0.08, 0.2 * v, 'sine', 1300),
  door: v => { tone(210, 0.05, 0.3 * v, 'square', 120); hiss(0.05, 0.4 * v, 2400, 900, 1.2, 0.06); for (let i = 0; i < 5; i++) tone(150 + i * 14 + Math.random() * 12, 0.16, 0.035 * v, 'sawtooth', 190 + i * 16, 0.18 + i * 0.13); hiss(0.8, 0.1 * v, 260, 520, 1.5, 0.15); },
  pencil: () => { for (let i = 0; i < 4; i++) hiss(0.07, 0.22, 3200, 4600, 1.5, i * 0.085); }, chime: v => { tone(784, 0.7, 0.18 * v); tone(1175, 0.8, 0.12 * v, 'sine', 1175, 0.08); },
  right: () => [523, 659, 784].forEach((f, i) => tone(f, 0.4, 0.16, 'triangle', f, i * 0.08)), wrong: () => { tone(220, 0.16, 0.2, 'triangle', 196); tone(175, 0.24, 0.2, 'triangle', 150, 0.14); },
  fanfare: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.8, 0.17, 'triangle', f, i * 0.12)), stamp: () => { tone(110, 0.2, 0.7, 'sine', 45); hiss(0.05, 0.5, 900, 200); },
  // notes({ f: [hertz…], a: [loudness…], t: seconds, to: end pitch, type })
  notes: ({ f, a = [], t = 1.2, to, type = 'sine' }) => f.forEach((q, i) => tone(q, t, 0.16 * (a[i] ?? 1), type, to ?? q)),
};
export const play = (name, vol = 1) => { if (muted) return; try { bank[name]?.(vol); } catch { /* sound is optional */ } };
export const mute = v => { muted = v; };
