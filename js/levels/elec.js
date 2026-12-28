// Things shared by the electrical experiments: charges you can see, and currents that move along wires.
import { clamp } from '../make.js';

export const K = 8.99e9, E0 = 8.854e-12, QE = 1.602e-19;

// plus and minus signs, drawn as small beads. put(list of [x, y, z, sign])
export function charges(k, count, r = 0.006) {
  const T = k.THREE, make = (color, up) => { const bar = new T.BoxGeometry(r * 2, r * 0.6, r * 0.6), m = k.lit(color, 0.7), g = Array.from({ length: count }, () => { const o = k.group(); k.add(bar, m.clone(), [0, 0, 0], o); if (up) k.add(new T.BoxGeometry(r * 0.6, r * 0.6, r * 2), m.clone(), [0, 0, 0], o); return o; }); return g; };
  const pos = make('#ff4030', true), neg = make('#3f7bff', false);
  return list => { let p = 0, q = 0; for (const [x, y, z, s] of list) { const o = s > 0 ? pos[p++] : neg[q++]; if (o) { o.visible = true; o.position.set(x, y, z); } } for (; p < count; p++) pos[p].visible = false; for (; q < count; q++) neg[q].visible = false; };
}

// beads that drift along a chain of straight wires. move(dt, speed) with speed in metres of wire per second
export function flow(k, pts, count = 24, color = '#ffd34a', r = 0.0045) {
  const seg = pts.slice(1).map((p, i) => Math.hypot(...p.map((v, j) => v - pts[i][j]))), len = seg.reduce((a, b) => a + b, 0), beads = k.many(new k.THREE.SphereGeometry(r, 8, 6), color, count, { emissive: color, emissiveIntensity: 0.8 }); let at = 0;
  const where = u => { let s = ((u % 1) + 1) % 1 * len, i = 0; while (i < seg.length - 1 && s > seg[i]) s -= seg[i++]; const f = seg[i] ? s / seg[i] : 0; return pts[i].map((v, j) => v + (pts[i + 1][j] - v) * f); };
  return { len, where, move(dt, speed, show = true) { at += dt * clamp(speed, -0.6, 0.6) / len; if (!show) return beads.done(0); for (let i = 0; i < count; i++) beads.put(i, where(at + i / count)); beads.done(); } };
}

// a rectangular circuit lying on the bench, wires and moving beads together
export function loop(k, x0, y0, x1, y1, o = {}) {
  const z = o.z ?? 0.024, c = [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [x0, y0, z]];
  for (let i = 0; i < 4; i++) k.rope(0.0026, o.mat || 'copper').set(c[i], c[i + 1]);
  for (let i = 0; i < 4; i++) { k.cyl(0.009, 0.012, 'walnut', [c[i][0], c[i][1], 0.006], 'z'); k.cyl(0.005, 0.022, 'brass', [c[i][0], c[i][1], 0.018], 'z'); }
  return flow(k, c.map(p => [p[0], p[1], z + 0.005]), o.n || 36, o.color);
}
// a pair of leads from a meter down to two points
export const leads = (k, a, b, p, q) => { k.wire([a, [(a[0] + p[0]) / 2, (a[1] + p[1]) / 2 - 0.02, 0.02], p], 'red', 0.003); k.wire([b, [(b[0] + q[0]) / 2, (b[1] + q[1]) / 2 - 0.02, 0.02], q], 'black', 0.003); };
// a filament bulb in a holder; set(0..1.4)
export function bulb(k, pos, name) {
  const g = k.group(pos); k.box(0.07, 0.05, 0.012, 'walnut', [0, 0, 0.006], g); k.cyl(0.013, 0.022, 'brass', [0, 0, 0.022], 'z', g); if (name) k.plate(name, [0, -0.0255, 0.007], 0.045, g);
  const gl = k.sph(0.024, k.paint('#fff4d0', { transparent: true, opacity: 0.35, roughness: 0.05, depthWrite: false }), [0, 0, 0.054], g), fil = k.sph(0.007, k.lit('#ffb84a', 1), [0, 0, 0.052], g), halo = k.sph(0.05, k.paint('#ffcf6a', { transparent: true, opacity: 0.2, depthWrite: false, emissive: '#ffcf6a', emissiveIntensity: 1 }), [0, 0, 0.054], g); let at = 0;
  return { group: g, set(v) { at += (v - at) * 0.2; const u = Math.max(0, at); fil.material.emissiveIntensity = 0.05 + u * 4; fil.material.color.setRGB(1, 0.5 + 0.4 * Math.min(1, u), 0.2 + 0.5 * Math.min(1, u)); halo.visible = u > 0.04; halo.material.opacity = Math.min(0.32, u * 0.24); halo.scale.setScalar(0.7 + 0.5 * Math.min(1.4, u)); gl.material.opacity = 0.3 + 0.35 * Math.min(1, u); } };
}
// the common arrangement: supply and ammeter at the back, voltmeter in the middle, the thing under test in front
export function testbed(k, am, vm, o = {}) {
  const fl = loop(k, -0.34, -0.14, 0.34, 0.2, o), A = k.meter([0.2, 0.26, 0], am[0], am[1], am[2], 0.15), V = vm && k.meter([0, 0.08, 0], vm[0], vm[1], vm[2], 0.14);
  if (o.src !== false) k.supply([-0.19, 0.27, 0], o.src || 'Supply'); if (vm) leads(k, [-0.04, 0.04, 0.03], [0.04, 0.04, 0.03], [-0.055, -0.14, 0.032], [0.055, -0.14, 0.032]);
  return { fl, A, V };
}
export const VIEW = { at: [0.02, 0.06, 0.06], w: 0.94, h: 0.44, el: 27 };
