import { G, rad, round } from '../bench.js';
const PZ = 0.42, RULER = 0.15, DROOP = 0.027;
const since = (b, f) => b.rows.slice(b.flags.mark || 0).some(f);

export default {
  id: 'moments', chapter: 6, name: 'Balancing a metre stick',
  tagline: 'Balance a beam by calculation, weigh an apple, then make the ruler weigh itself.',
  minutes: 9,
  params: { mL: 200, xL: 30, mR: 200, xR: 10, pivot: 50 },
  secret: () => ({ apple: 5 * Math.round(24 + Math.random() * 20) }),
  view: { at: [0, 0, 0.3], w: 1.35, h: 0.8, az: -8, el: 8 },
  chalk: ['moment = force × distance', 'clockwise = anticlockwise', 'm₁x₁ = m₂x₂'],

  // xL and xR are centimetres from the pivot; pivot is the mark on the ruler where it is hung.
  xml(p) {
    const off = (50 - p.pivot) / 100, kg = m => (m === 'apple' ? p.apple : m) / 1000;
    const hang = (n, m, x) => m === 0 ? '' : `<geom name="${n}" type="sphere" size=".01" pos="${x} 0 0" mass="${kg(m)}" contype="0" conaffinity="0"/>`;
    return `<mujoco><option timestep=".002" integrator="implicitfast"/><worldbody><body name="beam" pos="0 0 ${PZ}">
      <joint name="beam" type="hinge" axis="0 1 0" damping=".012" limited="true" range="-14 14" solreflimit=".03 .6"/>
      <geom type="box" size=".5 .004 .0125" pos="${off} 0 ${-DROOP}" mass="${RULER}" contype="0" conaffinity="0"/>
      ${hang('L', p.mL, -p.xL / 100)}${hang('R', p.mR, p.xR / 100)}</body></worldbody></mujoco>`;
  },
  ready(b) {
    if (b.s?.th !== undefined) b.sim.q('beam', b.s.th);
    b.s = { calm: 0, th: b.sim.q('beam'), logged: false }; b.running = true;
  },
  tick(b) {
    const s = b.s, th = b.sim.q('beam'), v = b.sim.v('beam');
    s.th = th;
    if (Math.abs(th) > 13 * rad && Math.abs(v) > 0.4 && !s.knock) { s.knock = true; b.sound('thud', 0.25); }
    s.calm = Math.abs(v) < 0.02 ? s.calm + b.sim.dt : 0;
    if (s.calm > 0.7 && !s.logged) {
      s.logged = true; s.level = Math.abs(th) < 2.6 * rad;
      if (s.level && !b.dragging) { b.sound('chime', 0.4); b.record({ mL: b.p.mL, xL: b.p.xL, mR: b.p.mR, xR: b.p.xR, pivot: b.p.pivot }); }
    }
  },
  controls: [
    { id: 'mL', label: 'Hang on the left', opts: [[100, '100 g'], [200, '200 g'], [300, '300 g'], ['apple', 'Apple'], [0, 'Nothing']] },
    { id: 'xL', label: 'Left, distance from pivot', unit: 'cm', min: 2, max: b => Math.min(48, b.p.pivot - 1), step: 0.1, d: 1 },
    { id: 'mR', label: 'Hang on the right', opts: [[100, '100 g'], [200, '200 g'], [300, '300 g'], [0, 'Nothing']] },
    { id: 'xR', label: 'Right, distance from pivot', unit: 'cm', min: 2, max: b => Math.min(48, 99 - b.p.pivot), step: 0.1, d: 1 },
  ],
  actions: [],
  columns: [['mL', 'left / g', 0], ['xL', 'x left / cm', 1], ['mR', 'right / g', 0], ['xR', 'x right / cm', 1], ['pivot', 'pivot at', 0]],

  steps: [
    { k: 'do', t: 'A 200 g weight hangs 30 cm to the left. Slide the right-hand 200 g weight until the ruler rests level. Drag it along, or use the slider.', set: { mL: 200, xL: 30, mR: 200, pivot: 50 }, lock: ['mL', 'xL', 'mR'], focus: b => [b.p.xR / 100, 0, PZ + 0.08], hint: 'Equal weights balance at equal distances.', done: b => since(b, r => r.mL === 200 && r.mR === 200),
      say: 'When the ruler comes to rest level, the balance is written into your notebook by itself.' },
    { k: 'calc', t: 'Now replace the right-hand weight with 300 g. Before you touch it, calculate: how far from the pivot must 300 g hang to balance 200 g at 30 cm?', unit: 'cm', sym: 'x', ans: () => 20, tol: 0.01, hints: ['Clockwise moment = anticlockwise moment, so 200 × 30 = 300 × x.'], work: () => 'x = 200 × 30 ÷ 300 = 20 cm' },
    { k: 'do', t: 'Prove it. Hang 300 g on the right at the distance you calculated.', set: { mL: 200, xL: 30, mR: 300 }, lock: ['mL', 'xL', 'mR'], focus: b => [b.p.xR / 100, 0, PZ + 0.08], hint: '20.0 cm. Fine-tune with the arrow keys once the slider is selected.', done: b => since(b, r => r.mL === 200 && r.mR === 300) },
    { k: 'measure', t: 'Find two more balances of your own, using different weights on each side. Check m × x on both sides every time.', of: r => r.mL * 1000 + r.mR + r.xL / 100, n: 2, gap: 0.01, where: (r, i, b) => i >= b.flags.mark && r.mL !== r.mR && r.mL && r.mR && r.mL !== 'apple', hint: 'Try 100 g at 40 cm on the left. Where must 200 g go?', focus: () => [0, 0, PZ + 0.1] },
    { k: 'do', t: 'An apple hangs 25 cm to the left. Balance it with the 200 g weight.', set: { mL: 'apple', xL: 25, mR: 200, xR: 10 }, lock: ['mL', 'xL', 'mR'], focus: b => [-0.25, 0, PZ + 0.08], hint: 'Slide the 200 g weight outward until the ruler settles level.', done: b => since(b, r => r.mL === 'apple') },
    { k: 'calc', t: 'What is the mass of the apple?', unit: 'g', sym: 'm', ans: b => b.p.apple, tol: 0.03, hints: ['m × 25 = 200 × x, using the x from your notebook.'], work: b => { const r = b.last(q => q.mL === 'apple'); return `m = 200 × ${r.xR} ÷ 25 = ${(8 * r.xR).toFixed(0)} g`; } },
    { k: 'do', t: 'The hardest question: weigh the ruler with itself. It now hangs from its 30 cm mark, so the long side dips. Hang 200 g on the short left side and find where it balances.', set: { pivot: 30, mR: 0, mL: 200, xL: 5 }, lock: ['mL', 'mR', 'xR'], focus: b => [-b.p.xL / 100, 0, PZ + 0.08], hint: 'Nothing hangs on the right. The only clockwise moment comes from the ruler’s own weight.', done: b => since(b, r => r.pivot === 30 && r.mR === 0 && r.mL === 200) },
    { k: 'calc', big: true, t: 'A uniform ruler’s weight acts at its centre, the 50 cm mark, which is 20 cm from this pivot. What is the mass of the ruler?', unit: 'g', sym: 'M', ans: () => RULER * 1000, tol: 0.04, hints: ['200 × xL = M × 20.'], work: b => { const r = b.last(q => q.pivot === 30); return `M = 200 × ${r.xL} ÷ 20 = ${(10 * r.xL).toFixed(0)} g`; },
      say: 'You have used the idea of a centre of gravity: for turning purposes, the whole weight may be treated as acting at one point.' },
  ],

  scene(k, b) {
    k.cyl(0.09, 0.02, 'iron', [0, 0.06, 0.01]); k.cyl(0.01, PZ + 0.03, 'brass', [0, 0.06, PZ / 2 + 0.01]); k.sph(0.016, 'brass', [0, 0.06, PZ + 0.035]);
    k.cyl(0.004, 0.09, 'steel', [0, 0.02, PZ], 'y');
    for (const s of [-1, 1]) { k.cyl(0.007, PZ - 0.14, 'iron', [s * 0.44, 0.06, (PZ - 0.14) / 2]); k.cyl(0.004, 0.09, 'iron', [s * 0.44, 0.03, PZ - 0.142], 'y'); k.cyl(0.035, 0.012, 'iron', [s * 0.44, 0.06, 0.006]); }
    const beam = k.group([0, 0, PZ]);
    const stick = k.group([0, 0, 0], beam);
    k.ruler(1.0, 0.03, [-0.5, -0.006, -0.015 + 0.0], 'x', stick); k.box(1.0, 0.008, 0.03, 'oak', [0, 0, 0], stick);
    const weight = side => {
      const g = k.group(), loop = k.rope(0.0014, 'string');
      const w = Object.fromEntries([100, 200, 300].map(m => { const h = 0.02 + m * 0.00012, r = 0.016 + m * 0.00004; const c = k.cyl(r, h, 'brass', [0, 0, -0.13 - h / 2], 'z', g); k.cyl(0.004, 0.012, 'brass', [0, 0, h / 2 + 0.004], 'z', c); k.plate(String(m), [0, -r - 0.0005, 0], 0.022, c); return [m, c]; }));
      const apple = side === 'L' ? k.apple([0, 0, -0.16], 0.037, g) : null;
      const hit = k.cyl(0.03, 0.1, 'ghost', [0, 0, -0.13], 'z', g);
      const slide = p => { if ((b.locks || []).includes('x' + side)) return; const x = Math.abs(p[0]) * 100, lim = side === 'L' ? Math.min(48, b.p.pivot - 1) : Math.min(48, 99 - b.p.pivot); b.dragging = true; b.set('x' + side, round(Math.min(lim, Math.max(2, x)), 1)); };
      k.drag(hit, slide, 0.05, () => { b.dragging = false; b.s.logged = false; b.s.calm = 0; });
      return { g, loop, w, apple, hit };
    };
    const L = weight('L'), R = weight('R');
    return {
      update() {
        const th = b.sim.q('beam');
        beam.rotation.y = th; stick.position.x = (50 - b.p.pivot) / 100;
        for (const [o, m, x] of [[L, b.p.mL, -b.p.xL / 100], [R, b.p.mR, b.p.xR / 100]]) {
          const wx = x * Math.cos(th), wz = PZ - x * Math.sin(th);
          o.g.position.set(wx, 0, wz); o.g.visible = o.loop.mesh.visible = m !== 0;
          for (const n in o.w) o.w[n].visible = +n === m;
          if (o.apple) o.apple.visible = m === 'apple';
          o.loop.set([wx, -0.008, wz + 0.016], [wx, 0, wz - 0.125]);
        }
      },
    };
  },
};
