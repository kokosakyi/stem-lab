import { round, jitter } from '../bench.js';
const A0 = -0.72, HX = 0.075, GAP = 0.03, END = 0.98;
const since = (b, f) => b.rows.slice(b.flags.mark || 0).some(f);
const lastRow = b => b.rows.at(-1);

export default {
  id: 'collisions', chapter: 5, name: 'Colliding carts',
  tagline: 'Crash carts together and discover what survives every collision.',
  minutes: 10,
  params: { mA: 0.5, mB: 0.5, u: 0.6, bumper: 'spring', goal: 0 },
  secret: () => ({}),
  view: { at: [0, 0, 0.12], w: 2.25, h: 0.75, az: -8, el: 18 },
  chalk: ['p = mv', 'total p before = total p after', 'Eₖ = ½mv²'],

  xml(p) {
    const sticky = p.bumper === 'putty';
    const cart = (n, m, x, s) => `<body name="${n}" pos="${x} 0 .08"><joint name="${n}" type="slide" axis="1 0 0" limited="true" range="${-END + HX - x} ${END - HX - x}" solreflimit=".01 1"/>
      <geom type="box" size="${HX} .04 .02" mass="${m}" contype="0" conaffinity="0"/>
      <geom type="sphere" size=".015" pos="${s * (HX + GAP / 2 - 0.015)} 0 0" mass="0" ${sticky ? 'contype="0" conaffinity="0"' : `friction="0" solimp=".95 .95 .001" solref="-4000 -0.3"`}/></body>`;
    return `<mujoco><option timestep=".0005" integrator="implicitfast"/><worldbody>${cart('A', p.mA, A0, 1)}${cart('B', p.mB, 0, -1)}</worldbody>
      <equality><joint name="stick" joint1="A" joint2="B" polycoef="0 1 0 0 0" active="false" solref=".004 1" solimp=".99 .99 .001"/></equality></mujoco>`;
  },
  ready(b) { b.s = {}; },
  change: (b, k) => k === 'goal' ? true : undefined,
  tick(b) {
    const s = b.s, sim = b.sim, gap = sim.pos('B')[0] - sim.pos('A')[0] - 2 * HX - GAP;
    if (!s.hit && gap <= 0) {
      s.hit = sim.time;
      s.u = round(sim.v('A') * (1 + jitter(0.002)), 3);
      b.sound(b.p.bumper === 'putty' ? 'splat' : 'clack');
      if (b.p.bumper === 'putty') { sim.model.eq_data[0] = sim.q('A') - sim.q('B'); sim.data.eq_active[0] = 1; }
    }
    if (s.hit && !s.done && sim.time > s.hit + 0.12) {
      s.done = true;
      s.a = round(sim.v('A') * (1 + jitter(0.002)), 3); s.b = round(sim.v('B') * (1 + jitter(0.002)), 3);
      if (Math.abs(s.a) < 0.012) s.a = round(sim.v('A'), 3);
      b.record({ type: b.p.bumper, mA: b.p.mA, mB: b.p.mB, u: s.u, vA: s.a, vB: s.b });
    }
    if (s.done && (sim.time > s.hit + 2.5 || sim.pos('B')[0] > END - HX - 0.002)) { b.running = false; b.sound('thud', 0.3); }
  },
  controls: [
    { id: 'u', label: 'Launch speed of A', unit: 'm s⁻¹', min: 0.2, max: 1.2, step: 0.01, d: 2 },
    { id: 'mA', label: 'Cart A', opts: [[0.25, '¼ kg'], [0.5, '½ kg'], [1, '1 kg']] },
    { id: 'mB', label: 'Cart B', opts: [[0.25, '¼ kg'], [0.5, '½ kg'], [1, '1 kg']] },
    { id: 'bumper', label: 'Bumpers', opts: [['spring', 'Springs'], ['putty', 'Sticky putty']] },
  ],
  actions: [{ id: 'go', label: 'Launch cart A', run(b) { b.rebuild(); b.sim.v('A', b.p.u); b.running = true; b.sound('spring'); } }],
  columns: [['type', 'bumper'], ['mA', 'm A', 2], ['mB', 'm B', 2], ['u', 'A before', 3], ['vA', 'A after', 3], ['vB', 'B after', 3]],

  steps: [
    { k: 'predict', t: 'Two equal carts with spring bumpers. A runs into B, which is standing still. What happens?', opts: ['Both roll on together at half speed', 'A stops dead and B leaves with all the speed', 'A bounces back and B stays put'], a: 1,
      why: 'With equal masses and a springy collision, A hands everything over: its momentum and its kinetic energy. No other split of the speeds satisfies both laws at once.' },
    { k: 'do', t: 'Try it. Keep both carts at ½ kg with springs, and launch A.', set: { mA: 0.5, mB: 0.5, bumper: 'spring' }, focus: b => [b.sim.pos('A')[0], 0, 0.22], hint: 'Press “Launch cart A”.', done: b => since(b, r => r.type === 'spring' && r.mA === r.mB), reveal: true },
    { k: 'measure', t: 'Now make them unequal. Record three spring collisions with different pairs of masses. Watch the sign of A’s velocity: minus means it bounced back.', of: r => r.mA / r.mB, n: 3, gap: 0.01, where: r => r.type === 'spring' && r.mA !== r.mB, focus: b => [b.sim.pos('A')[0], 0, 0.22], hint: 'Try a light cart hitting a heavy one, then a heavy cart hitting a light one, then a different ratio.',
      say: 'A light cart rebounds from a heavy one. A heavy cart ploughs on and flings the light one ahead faster than itself.' },
    { k: 'calc', t: 'Take your last row. Work out the total momentum after the collision, mA × vA + mB × vB. Mind the signs.', unit: 'kg m s⁻¹', sym: 'p', ans: b => { const r = lastRow(b); return r.mA * r.vA + r.mB * r.vB; }, tol: 0.02, hints: ['Multiply each mass by its own final velocity, keep any minus sign, and add.'],
      work: b => { const r = lastRow(b); return `p = ${r.mA} × ${r.vA} + ${r.mB} × ${r.vB} = ${(r.mA * r.vA + r.mB * r.vB).toFixed(3)} kg m s⁻¹`; }, say: b => { const r = lastRow(b); return `Before the crash it was ${r.mA} × ${r.u} = ${(r.mA * r.u).toFixed(3)} kg m s⁻¹. The total did not change.`; } },
    { k: 'predict', t: 'Next, sticky putty: the carts join and move off together. What is conserved this time?', opts: ['Momentum and kinetic energy', 'Momentum, but not kinetic energy', 'Kinetic energy, but not momentum', 'Neither'], a: 1,
      why: 'The forces on the two carts are still equal and opposite, so momentum cannot change. But squashing putty turns kinetic energy into warmth, and that does not come back.' },
    { k: 'do', t: 'Fit the putty, set both carts to ½ kg, and launch A.', set: { bumper: 'putty', mA: 0.5, mB: 0.5 }, focus: b => [b.sim.pos('A')[0], 0, 0.22], hint: 'Bumpers on “Sticky putty”, both carts ½ kg.', done: b => since(b, r => r.type === 'putty' && r.mA === r.mB), reveal: true },
    { k: 'calc', t: 'What percentage of the kinetic energy was lost in that sticky collision?', unit: '%', sym: 'loss', ans: b => { const r = b.last(q => q.type === 'putty' && q.mA === q.mB); return 100 * (1 - (r.vA ** 2 + r.vB ** 2) / r.u ** 2); }, tol: 0.05,
      hints: ['Find ½mv² for A before, and for both carts after.', 'Lost percentage = (before − after) ÷ before × 100.'], work: b => { const r = b.last(q => q.type === 'putty' && q.mA === q.mB), k0 = 0.5 * r.mA * r.u ** 2, k1 = 0.5 * r.mA * r.vA ** 2 + 0.5 * r.mB * r.vB ** 2; return `before ${k0.toFixed(4)} J, after ${k1.toFixed(4)} J, lost ${(100 * (1 - k1 / k0)).toFixed(0)}%`; },
      say: 'Exactly half goes, whatever the speed, whenever equal masses stick together.' },
    { k: 'challenge', t: 'Billiards by numbers. A is 1 kg, B is ¼ kg, with springs. B must leave at 0.80 m s⁻¹, give or take 0.02. Calculate the launch speed, then fire.', set: { mA: 1, mB: 0.25, bumper: 'spring', goal: 1 }, lock: ['mA', 'mB', 'bumper'], focus: b => [b.sim.pos('B')[0], 0, 0.22],
      hint: 'For a springy collision with B at rest, vB = 2mA ÷ (mA + mB) × u.', done: b => since(b, r => Math.abs(r.vB - 0.8) <= 0.021 && r.mA === 1 && r.type === 'spring'), miss: b => `B left at ${lastRow(b).vB.toFixed(3)} m s⁻¹.`, say: 'vB = 2 × 1 ÷ 1.25 × u = 1.6u, so u = 0.50 m s⁻¹.' },
  ],

  scene(k, b) {
    k.box(2.04, 0.14, 0.03, 'steel', [0, 0, 0.025]);
    k.box(2.04, 0.02, 0.012, 'brass', [0, 0, 0.045]);
    for (const x of [-0.8, 0.8]) k.box(0.05, 0.2, 0.012, 'iron', [x, 0, 0.006]);
    for (const s of [-1, 1]) k.box(0.02, 0.12, 0.09, 'walnut', [s * (END + 0.012), 0, 0.085]);
    const mk = (colour, s, letter) => {
      const g = k.group();
      k.rbox(2 * HX, 0.09, 0.032, colour, [0, 0, 0], g);
      k.plate(letter, [0, -0.046, 0], 0.03, g);
      for (const x of [-0.045, 0.045]) for (const y of [-0.035, 0.035]) k.cyl(0.014, 0.01, 'black', [x, y, -0.02], 'y', g);
      const coil = k.spring(0.012, GAP / 2 + 0.002, 4, [s * HX, 0, 0], s, g);
      const putty = k.cyl(0.018, GAP / 2, 'putty', [s * (HX + GAP / 4), 0, 0], 'x', g);
      const w = [0, 1, 2, 3].map(i => k.box(0.1, 0.05, 0.014, 'iron', [0, 0, 0.024 + i * 0.0155], g));
      return { g, coil, putty, w };
    };
    const A = mk('red', 1, 'A'), B = mk('blue', -1, 'B');
    const dA = k.display([-0.5, 0.26, 0], 0.22), dB = k.display([0.5, 0.26, 0], 0.22);
    return {
      update() {
        for (const [n, c, m] of [['A', A, b.p.mA], ['B', B, b.p.mB]]) {
          c.g.position.set(b.sim.pos(n)[0], 0, 0.085);
          c.coil.visible = b.p.bumper === 'spring'; c.putty.visible = !c.coil.visible;
          c.w.forEach((w, i) => w.visible = i < (m === 0.25 ? 0 : m === 0.5 ? 1 : 3));
        }
        const live = b.running;
        dA.set((b.s.done ? b.s.a : live ? b.sim.v('A') : 0).toFixed(3), 'A  m/s'); dB.set((b.s.done ? b.s.b : live ? b.sim.v('B') : 0).toFixed(3), 'B  m/s');
      },
    };
  },
};
