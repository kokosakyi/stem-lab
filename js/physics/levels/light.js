// Shared by the experiments on light: angles in degrees, colours of wavelengths, screens and small apparatus.
import { rad, clamp, n } from '../make.js';

export const sin = a => Math.sin(a * rad), cos = a => Math.cos(a * rad), asin = v => Math.asin(v) / rad;
export const NX = { glass: ['Crown glass', 1.52], water: ['Water', 1.33], perspex: ['Perspex', 1.49], diamond: ['Diamond', 2.42] };
export const LASER = { red: ['Red', 633, '#ff3a2a'], green: ['Green', 532, '#3dff5a'], blue: ['Blue', 450, '#4a7dff'], yellow: ['Yellow', 589, '#ffd23a'], violet: ['Violet', 410, '#9a5aff'] };
// share of the light reflected at a surface, for angles i and r on its two sides
export const fresnel = (i, r) => { if (i < 0.1) return 0.043; const a = sin(i - r) / sin(i + r), c = Math.tan((i - r) * rad) / Math.tan((i + r) * rad); return (a * a + c * c) / 2; };
export const nPrism = l => 1.502 + 4600 / (l * l);
// through a 60° prism: the two angles inside, the angle out and the deviation
export const through = (i, l) => { const N = nPrism(l), r1 = asin(sin(i) / N), r2 = 60 - r1, e = asin(Math.min(1, N * sin(r2))); return [r1, r2, e, i + e - 60]; };

export const rgbOf = l => { const g = (c, w) => Math.exp(-(((l - c) / w) ** 2)); return [g(620, 45) + 0.25 * g(420, 22), g(545, 42), g(455, 32)]; };
export const css = (v, a = 1) => `rgb(${v.map(q => Math.round(255 * Math.min(1, Math.max(0, q * a)) ** 0.7)).join(',')})`;
export const sinc2 = u => Math.abs(u) < 1e-6 ? 1 : (Math.sin(u) / u) ** 2;
// a screen painted column by column with the intensity I(x), x from −1 to 1
export const paintScreen = (c, w, I, rgb, y0, h) => { for (let i = 0; i < w; i += 2) { c.fillStyle = css(rgb, I(i / w * 2 - 1)); c.fillRect(i, y0, 2.5, h); } };
export const screenScale = (k, c, w, H, half, unit) => {
  c.fillStyle = '#e8cb8d'; c.fillRect(0, H - 44, w, 44); c.strokeStyle = '#2a1a0e'; c.lineWidth = 2;
  for (let i = -20; i <= 20; i++) { const x = w / 2 + i / 20 * w / 2; c.beginPath(); c.moveTo(x, H - 44); c.lineTo(x, H - (i % 5 ? 34 : 26)); c.stroke(); if (i % 5 === 0 && Math.abs(i) < 20) k.text(c, +(i / 20 * half).toFixed(2), x, H - 6, 20); }
  k.text(c, unit, w - 22, H - 6, 18);
};
export const candle = (c, x, y, s) => {
  const a = Math.abs(s);
  c.fillStyle = '#efe6cf'; c.fillRect(x - 12 * a, Math.min(y, y - 80 * s), 24 * a, 80 * a);
  c.fillStyle = '#ffb02e'; c.beginPath(); c.ellipse(x, y - 104 * s, 11 * a, 24 * a, 0, 0, 7); c.fill();
  c.fillStyle = '#fff4c8'; c.beginPath(); c.ellipse(x, y - 98 * s, 5 * a, 13 * a, 0, 0, 7); c.fill();
};
export const flame = (k, pos, parent) => { const g = k.group(pos, parent); k.cyl(0.009, 0.05, 'white', [0, 0, 0.025], 'z', g); const f = k.sph(0.008, k.lit('#ffb02e', 1.6), [0, 0, 0.066], g); f.scale.set(1, 1, 2); return g; };
export const laser = (k, pos, r = 0) => { const g = k.group(pos); k.cyl(0.014, 0.11, 'black', [-0.055, 0, 0], 'x', g); k.cyl(0.006, 0.006, 'brass', [0.002, 0, 0], 'x', g); k.cyl(0.004, pos[2], 'iron', [-0.055, 0, -pos[2] / 2], 'z', g); g.rotation.z = r; return g; };
// a round paper dial lying on the bench with a mark every ten degrees
export const dial = (k, c, r = 0.29) => {
  k.cyl(r, 0.006, k.paint('#efe4c6', { roughness: 0.9 }), [c[0], c[1], 0.003]);
  for (let i = 0; i < 360; i += 10) { const s = i % 30 ? 0.018 : 0.034, o = k.box(0.0022, s, 0.001, 'black', [c[0] + sin(i) * (r - 0.005 - s / 2), c[1] - cos(i) * (r - 0.005 - s / 2), 0.0068]); o.rotation.z = i * rad; }
  k.box(0.0016, r * 1.96, 0.001, 'red', [c[0], c[1], 0.0069]);
};

// where a candle at u is in focus, in cm, or null if the image is not on the bench
export const focus = p => { const v = 1 / (1 / p.F - 1 / p.u); return p.u > p.F * 1.02 && v > 0 && v <= 80 ? v : null; };
export const readImage = b => { const v = focus(b.p); return v ? { u: b.p.u, v: n(v, 0.05 + v * 0.002, 1), m: n(v / b.p.u, 0.008, 2) } : { u: b.p.u, v: 'none', m: '–' }; };
export const real = r => typeof r.v === 'number';
// candle, lens (or mirror) and a screen that slides to the focus, on a rail
export const imaging = mirror => (k, b) => {
  const x0 = mirror ? 0.35 : -0.12, zc = 0.15, zo = 0.166, V0 = 0.25, dir = mirror ? -1 : 1, side = mirror ? 0.07 : 0;
  k.rail(1.5);
  const c0 = flame(k, [0, 0, 0.1]); k.cyl(0.004, 0.1, 'brass', [0, 0, -0.05], 'z', c0); k.box(0.05, 0.05, 0.012, 'iron', [0, 0, -0.084], c0);
  if (mirror) { const g = k.group([x0, 0, zc]); k.add(new k.THREE.SphereGeometry(0.2, 32, 16, 0, 6.2832, 0, 0.29).rotateZ(-Math.PI / 2).translate(-0.2, 0, 0), k.paint('#e9f0f3', { metalness: 1, roughness: 0.06, side: 2 }), [0, 0, 0], g); k.cyl(0.004, 0.1, 'brass', [0.004, 0, -0.1], 'z', g); k.box(0.05, 0.05, 0.012, 'iron', [0, 0, -0.134], g); } else k.lens([x0, 0, zc], 0.055);
  const sc = k.group(); k.box(0.004, 0.13, 0.13, 'white', [0, side, zc], sc); k.cyl(0.004, 0.09, 'brass', [0, side, 0.05], 'z', sc); k.box(0.05, 0.05, 0.012, 'iron', [0, side, 0.016], sc);
  const pan = k.panel([0.36, 0.34, 0.06], 0.4, 0.3, { px: 520 }), rays = [0, 1].map(() => [k.ray('#ffd34a', 0.0014), k.ray('#ffd34a', 0.0014)]);
  return () => {
    const u = b.p.u / 100, v = focus(b.p), run = b.running || b.s.fin, f = b.s.fin ? 1 : run ? 1 - (1 - Math.min(1, b.sim.time / 1.2)) ** 2 : 0, end = v ? v / 100 : 0.8, now = V0 + (end - V0) * f, m = v ? v / b.p.u : 0;
    c0.position.set(x0 - u, 0, 0.1); sc.position.x = x0 + dir * now;
    rays.forEach(([a, c], i) => { const hit = i ? zc - 0.03 : zo + 0.02; a.set([x0 - u, 0, zo], [x0, 0, hit]); if (!v) return c.hide(); const zi = zc - (zo - zc) * m, q = now / end; c.set([x0, 0, hit], [x0 + dir * now, side * Math.min(1, q), hit + (zi - hit) * q]); });
    const blur = v ? Math.abs(now - end) * 60 : 30;
    pan.draw([Math.round(blur * 4), b.p.u, b.p.F, !!v, !!b.s.fin].join(), (c, w, H) => {
      c.fillStyle = '#1a1410'; c.fillRect(0, 0, w, H); const s = clamp((m || 0.6) * 1.5, 0.12, 2.6);
      if (v || !b.s.fin) { c.filter = blur > 0.6 ? `blur(${Math.min(24, blur * 2)}px)` : 'none'; candle(c, w / 2, H / 2 - 55 * s, -s); c.filter = 'none'; } else k.text(c, 'no image on the screen', w / 2, H / 2, 30, '#d8c8a0');
      k.text(c, 'on the screen', w / 2, H - 14, 24, '#d8c8a0', 'center', 'italic');
    });
  };
};
// a laser, something in the beam at x = −0.4, and an upright screen painted by draw(c, w, H, half)
export const fringes = (k, half, unit = 'mm') => {
  laser(k, [-0.55, 0, 0.14]); k.foot(-0.4, 0.095);
  const beam = k.ray('#ff3a2a', 0.0018), fan = Array.from({ length: 7 }, () => k.ray('#ff3a2a', 0.0009)), pan = k.panel([0.32, 0.22, 0.02], 0.62, 0.34, { px: 800 });
  return (key, l, spread, I) => {
    const rgb = rgbOf(l), col = css(rgb); beam.colour(col); beam.set([-0.548, 0, 0.14], [-0.4, 0, 0.14]);
    fan.forEach((r, i) => { r.colour(col); r.set([-0.396, 0, 0.14], [0.32 + clamp((i - 3) / 3 * spread / half, -0.95, 0.95) * 0.31, 0.2, 0.215]); r.alpha(0.3); });
    pan.draw(key, (c, w, H) => { c.fillStyle = '#080606'; c.fillRect(0, 0, w, H); paintScreen(c, w, u => I(u * half), rgb, H * 0.2, H * 0.45); screenScale(k, c, w, H, half, unit); });
  };
};
export const still = b => { b.s = {}; return true; };                 // a changed setting only clears the reading; nothing is rebuilt
