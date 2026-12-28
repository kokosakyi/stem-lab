import { G, round, jitter } from '../bench.js';
const R = 0.012, TARGET = 0.4;
const since = (b, f) => b.rows.slice(b.flags.mark || 0).some(f);

export default {
  id: 'freefall', chapter: 2, name: 'Measuring g by free fall',
  tagline: 'Drop a steel ball and weigh the pull of the whole Earth.',
  minutes: 8,
  params: { h: 0.6, ball: 'steel' },
  secret: () => ({}),
  view: { at: [0, 0, 0.62], w: 0.9, h: 1.55, az: -14, el: 6 },
  chalk: ['s = ut + ½at²', 'u = 0   ⇒   h = ½gt²', 'plot h against t²'],

  xml(p) {
    const ball = (n, y, rho) => `<body name="${n}" pos="0 ${y} ${p.h + R}"><freejoint name="${n}"/>
      <geom type="sphere" size="${R}" density="${rho}" fluidshape="ellipsoid" friction=".5 .01 .001"/></body>`;
    const both = p.ball === 'both';
    return `<mujoco><option timestep=".0005" integrator="RK4" density="1.2" viscosity="1.8e-5"/><worldbody>
      <geom type="box" size=".09 .09 .01" pos="0 0 -.01" solref=".004 .35"/>
      ${both || p.ball === 'steel' ? ball('steel', both ? -0.03 : 0, 7800) : ''}
      ${both || p.ball === 'wood' ? ball('wood', both ? 0.03 : 0, 650) : ''}
      </worldbody></mujoco>`;
  },
  ready(b) { b.s = { t: {}, done: false, names: b.p.ball === 'both' ? ['steel', 'wood'] : [b.p.ball] }; },
  tick(b) {
    const s = b.s, time = b.sim.time;
    for (const n of s.names) {
      if (s.t[n]) continue;
      const gap = b.sim.pos(n)[2] - R;
      if (gap <= 0) {                         // back up to the instant of touching
        s.t[n] = round(time - gap / b.sim.v(n, undefined, 2) + jitter(0.0008), 3);
        b.sound('thud', 1);
      }
    }
    if (!s.done && s.names.every(n => s.t[n])) {
      s.done = time;
      if (b.p.ball === 'both') { b.flag('raced'); }
      else b.record({ h: b.p.h, t: s.t[b.p.ball], ball: b.p.ball });
    }
    if (s.done && time > s.done + 1.2) b.running = false;
  },
  controls: [
    { id: 'h', label: 'Height of drop', unit: 'm', min: 0.1, max: 1.2, step: 0.005, d: 3 },
    { id: 'ball', label: 'Ball', opts: [['steel', 'Steel'], ['wood', 'Wood'], ['both', 'Both at once']] },
  ],
  actions: [{ id: 'go', label: 'Cut the magnet', run(b) { if (b.s.done || b.running) b.rebuild(); b.running = true; b.sound('click'); } }],
  columns: [['h', 'h / m', 3], ['t', 't / s', 3], ['ball', 'ball']],
  clock: b => b.s.t?.[b.s.names[0]] ?? (b.running ? b.sim.time : 0),

  steps: [
    { k: 'predict', t: 'A steel ball and a wooden ball of the same size are let go together. The steel one is twelve times heavier. Which lands first?',
      opts: ['The steel ball, easily', 'The wooden ball', 'They land together, as near as you can tell'], a: 2,
      why: 'The Earth pulls the steel ball twelve times harder, but it is also twelve times harder to get moving. The two effects cancel exactly, so g is the same for both. Only the air spoils it, and over one metre the air hardly matters.' },
    { k: 'do', t: 'Test your wager. Choose “Both at once”, slide the magnet up near the top, and cut the current.', hint: 'Set the ball selector to “Both at once”, then press “Cut the magnet”. Slow the film to ¼ speed to see it better.',
      focus: b => [0, 0, b.p.h + 0.06], done: b => b.flags.raced, reveal: true, enter: b => delete b.flags.raced },
    { k: 'measure', t: 'Now measure. With the steel ball, time the fall from five different heights, spread as widely as the stand allows. Drag the magnet, or use the slider.', of: 'h', n: 5, gap: 0.08,
      where: r => r.ball === 'steel', hint: 'Heights at least 8 cm apart count as different. A wide spread, such as 0.20 m up to 1.20 m, gives a better line.', focus: b => [0, 0, b.p.h + 0.06], set: { ball: 'steel' },
      say: 'Look down the columns. Doubling h does not double t, so a plain graph of h against t would be a curve. We can do better.' },
    { k: 'fit', t: 'Since h = ½gt², a graph of h against t² should be a straight line through the origin. Drag the ruler until it lies along your points.',
      where: r => r.ball === 'steel', x: { f: r => r.t ** 2, label: 't² / s²' }, y: { f: r => r.h, label: 'h / m' }, origin: true, gunit: 'm s⁻²' },
    { k: 'calc', t: 'Compare h = ½g × t² with y = m × x. The gradient of your line is ½g. What value of g do you get?', unit: 'm s⁻²', sym: 'g', ans: b => 2 * b.fit.m, tol: 0.015,
      hints: ['The gradient equals half of g, so g is twice the gradient.'], work: b => `g = 2 × ${b.fit.m.toFixed(2)} = ${(2 * b.fit.m).toFixed(2)} m s⁻²`,
      say: b => `The accepted value is 9.81 m s⁻². Yours differs by ${(Math.abs(2 * b.fit.m - G) / G * 100).toFixed(1)}%.` },
    { k: 'challenge', t: 'Set a trap for time itself. Work out the height from which the ball takes exactly 0.400 s to fall, set the magnet there, and drop it. You must land within 6 thousandths of a second.',
      hint: 'h = ½gt² with t = 0.400 s. Work it out before touching the slider.', focus: b => [0, 0, b.p.h + 0.06],
      done: b => since(b, r => Math.abs(r.t - TARGET) <= 0.006), miss: b => { const r = b.rows.at(-1); return `That took ${r.t.toFixed(3)} s. You want 0.400 s, so go ${r.t > TARGET ? 'lower' : 'higher'}.`; },
      say: 'h = ½ × 9.81 × 0.400² = 0.785 m. You used the law to predict the future, which is what laws are for.' },
  ],

  scene(k, b) {
    k.box(0.34, 0.24, 0.03, 'walnut', [0, 0.05, 0.0155]);
    k.box(0.16, 0.16, 0.012, 'black', [0, 0, 0.026]); // pad stands proud, the zero of the scale is its top
    const lift = 0.032;                                  // everything measured is drawn from the pad's top
    k.cyl(0.011, 1.42, 'brass', [0, 0.12, 0.74]);
    k.sph(0.018, 'brass', [0, 0.12, 1.46]);
    k.ruler(1.25, 0.05, [-0.075, 0.115, lift], 'z');
    const arm = k.group();
    k.cyl(0.02, 0.05, 'brass', [0, 0.12, 0], 'z', arm);
    k.cyl(0.006, 0.12, 'steel', [0, 0.06, 0.018], 'y', arm);
    const coil = k.cyl(0.02, 0.05, 'copper', [0, 0, 0.032], 'z', arm);
    k.cyl(0.0225, 0.006, 'black', [0, 0, 0.056], 'z', arm);
    k.cyl(0.0225, 0.006, 'black', [0, 0, 0.008], 'z', arm);
    k.cyl(0.007, 0.012, 'steel', [0, 0, 0.0], 'z', arm);
    const pointer = k.box(0.05, 0.004, 0.003, 'red', [-0.045, 0.085, -0.003], arm);
    const wire = k.rope(0.0025, 'red');
    const steel = k.sph(R, 'steel'), wood = k.sph(R, 'oak');
    const clock = k.display([0.3, 0.06, 0], 0.2);
    const film = k.ghosts(R, 60);
    k.drag(coil, p => b.set('h', round(Math.min(1.2, Math.max(0.1, p[2] - lift - 0.035)), 2)), 0.07);
    let next = 0;
    return {
      reset() { next = 0; film.clear(); },
      update() {
        const top = lift + b.p.h + 2 * R;
        arm.position.z = top;
        wire.set([0, 0.135, top], [0.2, 0.13, 0.05]);
        for (const [n, m] of [['steel', steel], ['wood', wood]]) {
          m.visible = b.s.names.includes(n);
          if (m.visible) { const q = b.sim.pos(n); m.position.set(q[0], q[1], q[2] + lift); }
        }
        while (b.running && !b.s.done && b.sim.time >= next) { for (const n of b.s.names) { const q = b.sim.pos(n); film.add(q[0], q[1], q[2] + lift); } next += 0.04; }
        const t = b.s.t[b.s.names[0]] ?? (b.running ? b.sim.time : 0);
        clock.set(t.toFixed(3), b.p.ball === 'both' && b.s.t.wood ? `wood ${b.s.t.wood.toFixed(3)}` : 'seconds');
      },
    };
  },
};
