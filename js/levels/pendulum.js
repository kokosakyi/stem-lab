import { G, rad, round, jitter } from '../bench.js';
const PZ = 1.16;
export const WORLDS = { Moon: 1.62, Mars: 3.71, Venus: 8.87, Neptune: 11.15, Jupiter: 24.79 };
const MASS = { wood: 0.03, brass: 0.28 };

export default {
  id: 'pendulum', chapter: 9, name: 'The simple pendulum',
  tagline: 'Time a swing, measure the Earth, then work out which planet you have woken up on.',
  minutes: 10,
  params: { L: 0.6, amp: 10, bob: 'brass', alien: 0 },
  secret: () => ({ world: Object.keys(WORLDS)[Math.floor(Math.random() * 5)] }),
  view: { at: [0.02, 0, 0.62], w: 1.25, h: 1.5, az: -10, el: 5 },
  chalk: ['T = 2π √(L / g)', 'T² = (4π² / g) L', 'small swings only!'],

  xml(p) {
    const g = p.alien ? WORLDS[p.world] : G;
    return `<mujoco><option timestep=".001" integrator="RK4" gravity="0 0 ${-g}"/><worldbody>
      <body name="arm" pos="0 0 ${PZ}"><joint name="arm" type="hinge" axis="0 1 0" damping="${(0.0006 * MASS[p.bob] * p.L * p.L / 0.05).toFixed(7)}"/>
      <body name="bob" pos="0 0 ${-p.L}"><geom type="sphere" size=".022" mass="${MASS[p.bob]}" contype="0" conaffinity="0"/></body></body></worldbody></mujoco>`;
  },
  ready(b) { b.s = { n: 0, t0: null, T10: null }; b.sim.q('arm', -b.p.amp * rad); },
  tick(b) {
    const s = b.s, q = b.sim.q('arm'), v = b.sim.v('arm');
    if (s.prev !== undefined && s.prev < 0 && q >= 0) {        // the light gate counts left-to-right passes
      const t = b.sim.time - q / v;
      b.sound('tick', 0.5);
      if (s.t0 === null) s.t0 = t; else s.n++;
      if (s.n === 10 && !s.T10) {
        s.T10 = round(t - s.t0 + jitter(0.004), 2);
        b.record({ L: b.p.L, amp: b.p.amp, bob: b.p.bob, T10: s.T10, T: round(s.T10 / 10, 3), g: b.p.alien ? '?' : 'Earth' });
      }
    }
    s.prev = q;
    if (b.sim.time > 60) b.running = false;
  },
  controls: [
    { id: 'L', label: 'Length to centre of bob', unit: 'm', min: 0.15, max: 1.05, step: 0.005, d: 3 },
    { id: 'amp', label: 'Pull back to', unit: '°', min: 3, max: 70, step: 1, d: 0 },
    { id: 'bob', label: 'Bob', opts: [['brass', 'Brass, 280 g'], ['wood', 'Wood, 30 g']] },
  ],
  actions: [{ id: 'go', label: 'Let it swing', run(b) { b.rebuild(); b.running = true; b.sound('click'); } }],
  columns: [['L', 'L / m', 3], ['amp', 'swing / °', 0], ['bob', 'bob'], ['T10', '10T / s', 2], ['T', 'T / s', 3], ['g', 'where']],
  speeds: [0.25, 1, 4],

  steps: [
    { k: 'predict', t: 'Two pendulums have the same length. One bob is brass, the other is wood and nine times lighter. Which has the longer period?', opts: ['The brass one', 'The wooden one', 'Neither, their periods are equal'], a: 2,
      why: 'It is free fall over again. The heavier bob is pulled harder and resists more, in the same ratio. The mass cancels, so T depends on length and gravity alone.' },
    { k: 'measure', t: 'Without changing the length, time ten swings of the brass bob, then ten of the wooden one. The counter starts itself. Speed the film to 4× if you are impatient.', of: 'bob', n: 2, focus: b => [-b.p.L * Math.sin(b.p.amp * rad), 0, PZ - b.p.L * Math.cos(b.p.amp * rad) + 0.08], hint: 'Let it swing until ten swings are counted, then swap the bob and repeat.', reveal: true, set: { amp: 10 },
      say: 'We time ten swings because the same small timing error is then shared between ten periods. Examiners love this point.' },
    { k: 'measure', t: 'Go on with the brass bob at 10°. Time ten swings at five different lengths, as widely spread as you can.', of: 'L', n: 5, gap: 0.08, where: r => r.g === 'Earth' && r.amp <= 15, focus: b => [0, 0, PZ + 0.08], hint: 'Try 0.2, 0.4, 0.6, 0.8 and 1.0 m. Keep the swing at 15° or less, or the row will not count.', set: { bob: 'brass', amp: 10 } },
    { k: 'fit', t: 'Square the formula and T² = (4π²/g) × L, a straight line through the origin. Lay the ruler along your points.', where: r => r.g === 'Earth' && r.amp <= 15, x: { f: r => r.L, label: 'L / m' }, y: { f: r => r.T ** 2, label: 'T² / s²' }, origin: true, gunit: 's² m⁻¹' },
    { k: 'calc', t: 'The gradient of your line is 4π²/g. What is g?', unit: 'm s⁻²', sym: 'g', ans: b => 4 * Math.PI ** 2 / b.fit.m, tol: 0.015, hints: ['g = 4π² ÷ gradient, and 4π² = 39.48.'], work: b => `g = 39.48 ÷ ${b.fit.m.toFixed(3)} = ${(39.478 / b.fit.m).toFixed(2)} m s⁻²` },
    { k: 'do', t: 'A question for the curious: is the period really the same for a wild swing? Pull the bob back to 60° or more and time ten swings.', focus: b => [0, 0, PZ + 0.08], hint: 'Raise “Pull back to” above 60°, then let it swing.', done: b => b.rows.some(r => r.amp >= 60 && r.g === 'Earth'),
      say: b => { const r = b.last(q => q.amp >= 60 && q.g === 'Earth'), T = 2 * Math.PI * Math.sqrt(r.L / G); return `The formula predicts ${T.toFixed(3)} s and you measured ${r.T.toFixed(3)} s, about ${((r.T / T - 1) * 100).toFixed(0)}% longer. The formula assumes sin θ ≈ θ, which fails for large swings.`; } },
    { k: 'measure', t: 'Now something strange. You wake to find the laboratory has been moved to another planet. Time one small swing here.', of: 'L', n: 1, set: { alien: 1, amp: 10, bob: 'brass', L: 0.6 }, where: r => r.g === '?' && r.amp <= 15, hint: 'One timing at 15° or less is enough. Then use g = 4π²L/T².', focus: b => [0, 0, PZ + 0.08] },
    { k: 'choose', big: true, t: 'Calculate g from g = 4π²L/T². Which world is this?', opts: Object.entries(WORLDS).map(([n, g]) => `${n}, g = ${g.toFixed(2)}`), a: b => Object.keys(WORLDS).indexOf(b.p.world),
      hint: b => { const r = b.last(q => q.g === '?'); return `Your row has L = ${r.L} m and T = ${r.T} s. Work out 39.48 × L ÷ T².`; },
      say: b => { const r = b.last(q => q.g === '?'); return `g = 39.48 × ${r.L} ÷ ${r.T}² = ${(39.478 * r.L / r.T ** 2).toFixed(2)} m s⁻². Welcome to ${b.p.world === 'Moon' ? 'the Moon' : b.p.world}.`; } },
  ],

  scene(k, b) {
    k.box(0.5, 0.3, 0.03, 'walnut', [0, 0.1, 0.015]);
    k.cyl(0.012, 1.24, 'brass', [0, 0.2, 0.63]); k.sph(0.019, 'brass', [0, 0.2, 1.255]);
    k.cyl(0.008, 0.24, 'brass', [0, 0.1, PZ + 0.02], 'y'); k.box(0.03, 0.03, 0.03, 'iron', [0, 0, PZ + 0.015]);
    k.arcScale([0, 0.05, PZ], 0.3);
    const gate = k.group();
    k.cyl(0.006, 0.1, 'iron', [0, -0.05, -0.0], 'y', gate); k.box(0.02, 0.012, 0.05, 'black', [0, -0.045, 0.02], gate); k.box(0.02, 0.012, 0.05, 'black', [0, 0.045, 0.02], gate); k.cyl(0.005, 0.02, 'iron', [0, 0, -0.01], 'z', gate);
    const post = k.cyl(0.006, 1, 'iron', [0, 0.07, 0.5]);
    k.cyl(0.006, 0.05, 'iron', [0, 0.05, 0], 'y', gate);
    const string = k.rope(0.0016, 'string');
    const brass = k.sph(0.024, 'brass'), wood = k.sph(0.024, 'oak');
    const count = k.display([0.36, 0.08, 0], 0.2);
    const grab = p => { const a = Math.atan2(-p[0], PZ - p[2]) / rad; b.set('amp', Math.min(70, Math.max(3, Math.round(Math.abs(a))))); };
    k.drag(brass, grab, 0.06); k.drag(wood, grab, 0.06);
    return {
      update() {
        const p = b.sim.pos('bob');
        string.set([0, 0, PZ], p);
        brass.position.set(...p); wood.position.set(...p);
        brass.visible = b.p.bob === 'brass'; wood.visible = !brass.visible;
        gate.position.z = PZ - b.p.L - 0.05; const h = gate.position.z; k.stretch(post, h); post.position.z = h / 2;
        const s = b.s, t = s.T10 ?? (s.t0 !== null && b.running ? b.sim.time - s.t0 : 0);
        count.set(t.toFixed(2), `${Math.min(10, s.n)} swings`);
      },
    };
  },
};
