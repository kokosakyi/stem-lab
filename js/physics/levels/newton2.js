import { G, round, jitter, lineFit } from '../bench.js';
const START = -0.78, DROP = 0.72, F0 = 0.03, CART = 0.4, DISC = 0.02, N = 6;
const PX = 1.27, TRACK = 0.05;
const TOTAL = CART + N * DISC;

export default {
  id: 'newton2', chapter: 3, name: 'Newton’s second law',
  tagline: 'Pull a cart with falling weights and catch F = ma in the act.',
  minutes: 10,
  params: { discs: 2, crate: 0 },
  secret: () => ({ crateMass: round(0.18 + Math.random() * 0.2, 2) }),
  view: { at: [0.18, 0, -0.08], w: 2.75, h: 1.25, az: -10, el: 12 },
  chalk: ['resultant force = mass × acceleration', 'F = ma', 'F is the weight of the hanger'],

  xml(p) {
    const m = p.discs * DISC, M = CART + (N - p.discs) * DISC + (p.crate ? p.crateMass : 0);
    return `<mujoco><option timestep=".001" integrator="implicitfast"/><worldbody>
      <geom name="pulley" type="cylinder" size=".03 .01" pos="${PX} 0 ${TRACK + 0.02}" euler="90 0 0" contype="0" conaffinity="0"/>
      <site name="side" pos="${PX + 0.05} 0 ${TRACK + 0.07}"/>
      <body name="cart" pos="${START} 0 ${TRACK + 0.05}"><joint name="cart" type="slide" axis="1 0 0" frictionloss="${F0}" limited="true" range="0 1.8" solreflimit=".01 1"/>
        <geom type="box" size=".08 .04 .02" mass="${M}" contype="0" conaffinity="0"/><site name="hook" pos=".08 0 0"/></body>
      <body name="hanger" pos="${PX + 0.03} 0 -.08"><joint name="hanger" type="slide" axis="0 0 1" limited="true" range="${-DROP} .2" solreflimit=".01 1"/>
        <geom type="cylinder" size=".02 .01" mass="${m}" contype="0" conaffinity="0"/><site name="eye" pos="0 0 .03"/></body>
      </worldbody><tendon><spatial name="s" limited="true" range="0 5" solreflimit=".006 1"><site site="hook"/><geom geom="pulley" sidesite="side"/><site site="eye"/></spatial></tendon></mujoco>`;
  },
  ready(b) {
    b.sim.model.tendon_range[1] = b.sim.data.ten_length[0];     // string just taut at the start
    b.s = { v: [], next: 0, done: false };
  },
  tick(b) {
    const s = b.s, t = b.sim.time, x = b.sim.q('cart'), v = b.sim.v('cart');
    if (t >= s.next && !s.end) { s.v.push([round(t, 3), Math.max(0, v + jitter(0.004)), x < DROP - 0.02]); s.next += 0.03; }
    if (!s.hit && x >= DROP) { s.hit = t; b.sound('thud'); }
    if (!s.done && x > DROP + 0.25) {
      s.done = true;
      const pulled = s.v.filter(q => q[2] && q[0] > 0.05);
      const a = round(lineFit(pulled).m, 3);
      b.record({ m: round(b.p.discs * DISC, 3), F: round(b.p.discs * DISC * G, 3), a, crate: b.p.crate ? 'crate' : '–' });
    }
    if (x > 1.62 && !s.end) { s.end = t; b.sound('thud'); }
    if (s.end && t > s.end + 0.3) b.running = false;
  },
  controls: [{ id: 'discs', label: 'Discs moved to the hanger', unit: '× 20 g', min: 1, max: N, step: 1, d: 0 }],
  actions: [{ id: 'go', label: 'Release the cart', run(b) { b.rebuild(); b.running = true; b.sound('click'); } }],
  columns: [['m', 'hung / kg', 2], ['F', 'F / N', 3], ['a', 'a / m s⁻²', 3], ['crate', 'load']],
  live: b => ({ pts: b.s.v, x: 't / s', y: 'v / m s⁻¹', note: 'Motion sensor. The gradient while the string pulls is the acceleration.' }),

  steps: [
    { k: 'predict', t: 'Six 20 g discs are shared between the cart and the hanger, so the total mass being moved never changes. If you double the hanging weight, what happens to the acceleration?', opts: ['It stays the same', 'It doubles', 'It becomes four times as large'], a: 1,
      why: 'With the mass fixed, acceleration follows force in direct proportion. Double the pull, double the acceleration. Your numbers fall very slightly out of step because friction takes a small, constant toll.' },
    { k: 'measure', t: 'Release the cart with five different hanging weights. Watch the speed graph: it climbs steadily while the string pulls.', of: 'm', n: 5, gap: 0.015, focus: b => [b.sim.pos('cart')[0], 0, 0.2], where: r => r.crate === '–',
      hint: 'Move the slider to 1, 2, 3, 4, 5 or 6 discs, releasing the cart after each change.', reveal: true,
      say: 'Did you see the graph go flat after the hanger hit the floor? With nothing pulling it, the cart kept its speed. That is Newton’s first law, thrown in free.' },
    { k: 'fit', t: 'Plot force against acceleration and lay the ruler along your points. This time the line need not pass through the origin, so set both ends.', where: r => r.crate === '–', x: { f: r => r.a, label: 'a / m s⁻²' }, y: { f: r => r.F, label: 'F / N' }, origin: false, gunit: 'kg' },
    { k: 'calc', t: 'F = ma has the form y = mx, so the gradient of this graph is the total mass being accelerated. What total mass does your line give?', unit: 'kg', sym: 'm', ans: b => b.fit.m, tol: 0.015, hints: ['Simply read the gradient. In F against a, gradient = F ÷ a = mass.'], work: b => `m = gradient = ${b.fit.m.toFixed(3)} kg`,
      say: b => `The cart is 0.400 kg and the six discs are 0.120 kg, making ${TOTAL.toFixed(3)} kg in all. Your line does not quite reach the origin: it cuts the force axis near ${Math.max(0, b.fit.c).toFixed(2)} N, and that is the friction in the wheels.` },
    { k: 'do', t: 'A sealed crate has been bolted to the cart. Put all six discs on the hanger and release it.', set: { crate: 1 }, focus: b => [b.sim.pos('cart')[0], 0, 0.25], hint: 'Slide the discs to 6, then release.', done: b => b.rows.slice(b.flags.mark).some(r => r.crate === 'crate' && r.m === 0.12) },
    { k: 'calc', big: true, t: 'Without opening it, find the mass of the crate. Friction uses up about 0.03 N of the pull, and the cart with its discs is 0.520 kg.', unit: 'kg', sym: 'crate', ans: b => b.p.crateMass, tol: 0.08,
      hints: ['First find the total mass: (F − 0.03) ÷ a, using the crate row of your notebook.', 'Then take away 0.520 kg for the cart, hanger and discs.'],
      work: b => { const r = b.last(q => q.crate === 'crate' && q.m === 0.12), M = (r.F - F0) / r.a; return `total = (${r.F} − 0.03) ÷ ${r.a} = ${M.toFixed(3)} kg, so crate = ${M.toFixed(3)} − 0.520 = ${(M - TOTAL).toFixed(2)} kg`; },
      say: b => `The crate holds ${b.p.crateMass.toFixed(2)} kg. You weighed it without a balance. Astronauts are weighed this way in orbit.` },
  ],

  scene(k, b) {
    k.box(2.02, 0.12, 0.03, 'steel', [-0.0, 0, 0.035]);
    for (const x of [-0.85, 0.85]) k.box(0.05, 0.16, 0.02, 'iron', [x, 0, 0.01]);
    k.ruler(1.75, 0.03, [START + 0.0, -0.061, 0.035], 'x');
    k.box(0.03, 0.12, 0.09, 'red', [1.0, 0, 0.06]);
    k.box(0.28, 0.02, 0.015, 'iron', [PX - 0.13, 0.03, TRACK + 0.02]);
    k.cyl(0.03, 0.014, 'brass', [PX, 0, TRACK + 0.02], 'y');
    k.cyl(0.006, 0.07, 'steel', [PX, 0.015, TRACK + 0.02], 'y');
    k.box(0.09, 0.05, 0.1, 'walnut', [-1.02, 0, 0.1]); k.cyl(0.03, 0.01, 'brass', [-0.972, 0, 0.11], 'x');
    k.box(0.2, 0.2, 0.05, 'felt', [PX + 0.03, 0, -0.875]);
    const cart = k.group();
    k.rbox(0.18, 0.09, 0.028, 'green', [0, 0, -0.012], cart);
    for (const x of [-0.055, 0.055]) for (const y of [-0.04, 0.04]) k.cyl(0.018, 0.012, 'black', [x, y, -0.032], 'y', cart);
    k.cyl(0.004, 0.09, 'steel', [-0.04, 0, 0.04], 'z', cart);
    const onCart = [], onHook = [];
    for (let i = 0; i < N; i++) onCart.push(k.cyl(0.024, 0.009, 'brass', [-0.04, 0, 0.008 + i * 0.0105], 'z', cart));
    const crate = k.rbox(0.08, 0.075, 0.07, 'oak', [0.045, 0, 0.037], cart);
    const hanger = k.group();
    k.cyl(0.0025, 0.11, 'steel', [0, 0, -0.02], 'z', hanger);
    for (let i = 0; i < N; i++) onHook.push(k.cyl(0.024, 0.009, 'brass', [0, 0, -0.07 + i * 0.0105], 'z', hanger));
    const s1 = k.rope(0.0018, 'string'), s2 = k.rope(0.0018, 'string');
    return {
      update() {
        const c = b.sim.pos('cart'), h = b.sim.pos('hanger');
        cart.position.set(c[0], 0, c[2]); hanger.position.set(h[0], 0, h[2]);
        onCart.forEach((d, i) => d.visible = i < N - b.p.discs); onHook.forEach((d, i) => d.visible = i < b.p.discs);
        crate.visible = !!b.p.crate;
        const slack = b.s.hit ? Math.min(0.06, (b.sim.q('cart') - DROP) * 0.5) : 0;
        s1.set([Math.min(c[0] + 0.08, PX - 0.02), 0, c[2]], [PX, 0, TRACK + 0.05 - slack]);
        s2.set([PX + 0.03, 0, TRACK + 0.02], [h[0], 0, h[2] + 0.035]);
      },
    };
  },
};
