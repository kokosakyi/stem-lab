import { G, rad, round, jitter, lineFit } from '../bench.js';
const LEN = 1.1, HX = 0.06, HZ = 0.03, X0 = 0.42;
export const SURFACES = { oak: ['Oak', 0.42, 0.31], brass: ['Brass', 0.27, 0.2], felt: ['Felt', 0.58, 0.45], rubber: ['Rubber', 0.78, 0.6] };

export default {
  id: 'friction', chapter: 3, name: 'The angle of slip',
  tagline: 'Tilt the plank until the block lets go, and read friction off a protractor.',
  minutes: 9,
  params: { theta: 0, mass: 0.2, face: 'oak', deliver: 0 },
  secret: () => ({}),
  view: { at: [0.02, 0, 0.3], w: 1.7, h: 1.05, az: -12, el: 10 },
  chalk: ['down the slope:  mg sin θ', 'into the slope:  mg cos θ', 'at slipping:  μ = tan θ'],

  // The plank is the frame of reference: tilting it is the same as tilting gravity.
  xml: p => `<mujoco><option timestep=".001" cone="elliptic" impratio="100" iterations="50" noslip_iterations="10"/><worldbody>
    <geom type="plane" size="2 1 .1"/>
    <body name="block" pos="${X0} 0 ${HZ}"><freejoint name="block"/><geom name="block" type="box" size="${HX} .04 ${HZ}" mass="${p.mass}" priority="1" friction="${SURFACES[p.face][1]} .005 .0001"/></body>
    </worldbody></mujoco>`,
  ready(b) {
    b.s = { th: 0, limit: SURFACES[b.p.face][1] * (1 + jitter(0.008)), slip: null, v: [] };
    if (b.p.theta) { b.p.theta = 0; b.on('param', 'theta'); }
    b.sim.data.qvel.fill(0);
    b.sim.model.geom_friction[3] = b.s.limit;
    b.running = true;
  },
  change(b, k) { if (k === 'deliver') return true; if (k !== 'theta') return false; if (b.s.slip) { const t = b.p.theta; b.rebuild(); b.p.theta = t; } b.s.locked = false; b.running = true; return true; },
  pre(b) {
    const s = b.s, want = b.p.theta, step = (s.th < 12 ? 8 : 2.5) * b.sim.dt;   // the crank slows as things get interesting
    if (!s.slip) s.th += Math.max(-30 * b.sim.dt, Math.min(step, want - s.th));
    b.sim.gravity(-G * Math.sin(s.th * rad), 0, -G * Math.cos(s.th * rad));
  },
  tick(b) {
    const s = b.s, v = -b.sim.v('block');
    if (!s.slip && v > 0.004 && s.th > 3) {
      s.slip = { th: s.th, t: b.sim.time };
      b.sim.model.geom_friction[3] = SURFACES[b.p.face][2];         // once moving, kinetic friction takes over
      b.p.theta = round(s.th, 1); b.on('param', 'theta'); b.sound('slide');
      if (b.p.deliver) b.flag('spilt', (b.flags.spilt || 0) + 1);
    }
    if (s.slip && !s.stop) {
      s.v.push([b.sim.time, v]);
      if (b.sim.pos('block')[0] < -LEN / 2 + 0.12) {
        s.stop = true; b.running = false; b.sound('thud');
        const run = s.v.filter(q => q[0] > s.slip.t + 0.03);
        b.record({ face: b.p.face, mass: b.p.mass, th: round(s.slip.th + jitter(0.08), 1), a: round(lineFit(run).m + jitter(0.01), 2) });
      }
    }
  },
  controls: [
    { id: 'theta', label: 'Raise the plank to', unit: '°', min: 0, max: 50, step: 0.5, d: 1, live: b => `now ${b.s.th.toFixed(1)}°` },
    { id: 'mass', label: 'Block', opts: [[0.2, '0.2 kg'], [0.5, '0.5 kg'], [1, '1.0 kg']] },
    { id: 'face', label: 'Face underneath', opts: Object.entries(SURFACES).map(([k, v]) => [k, v[0]]) },
  ],
  actions: [
    { id: 'crank', label: 'Crank it up slowly', run(b) { if (b.s.slip) b.rebuild(); b.set('theta', 50); } },
    { id: 'reset', label: 'Lower and reset', quiet: true, run(b) { b.rebuild(); } },
    { id: 'lock', label: 'Clamp the plank here', when: b => b.p.deliver, run(b) { b.p.theta = round(b.s.th, 1); b.on('param', 'theta'); b.flag('clamped', b.s.slip ? null : round(b.s.th, 1)); b.sound('click'); } },
  ],
  columns: [['face', 'face'], ['mass', 'm / kg', 1], ['th', 'slips at / °', 1], ['a', 'a / m s⁻²', 2]],

  steps: [
    { k: 'predict', t: 'A block rests on a plank and you slowly raise one end. If the block were five times heavier, at what angle would it slip?', opts: ['A smaller angle, because it is pulled harder', 'The same angle', 'A larger angle, because it grips harder'], a: 1,
      why: 'Both halves of the argument are right, and they cancel. Five times the pull down the slope, five times the grip: the mass divides out and only the angle is left.' },
    { k: 'measure', t: 'Keep the oak face down. Crank the plank up slowly until the block lets go, for all three masses.', of: 'mass', n: 3, gap: 0.05, where: r => r.face === 'oak', focus: b => k3(b), hint: 'Press “Crank it up slowly”. When the block has slid, change the mass and go again.', reveal: true, set: { face: 'oak' } },
    { k: 'calc', t: 'At the instant of slipping, mg sin θ = μ mg cos θ, so μ = tan θ. What is the coefficient of static friction of oak on oak?', unit: '', sym: 'μ', ans: b => { const r = b.rows.filter(q => q.face === 'oak'); return Math.tan(r.reduce((s, q) => s + q.th, 0) / r.length * rad); }, tol: 0.03,
      hints: ['Average your three oak angles, then take the tangent. Check your calculator is in degrees.'], work: b => { const r = b.rows.filter(q => q.face === 'oak'), m = r.reduce((s, q) => s + q.th, 0) / r.length; return `μ = tan ${m.toFixed(1)}° = ${Math.tan(m * rad).toFixed(2)}`; } },
    { k: 'measure', t: 'Now turn the block on to its other faces: brass, felt and rubber. Find the slipping angle of each.', of: 'face', n: 4, hint: 'Choose a new face, then crank. All four faces should appear in your notebook.', focus: b => k3(b),
      say: 'Notice that once the block breaks free it does not creep, it runs. Sliding friction is weaker than sticking friction, so the instant it lets go there is a force to spare.' },
    { k: 'calc', t: 'Go deeper. Take the last row in your notebook. While sliding, a = g sin θ − μₖ g cos θ. Work out the kinetic coefficient μₖ.', unit: '', sym: 'μₖ', ans: b => muk(b.rows.at(-1)), tol: 0.05,
      hints: ['Rearrange to μₖ = (g sin θ − a) ÷ (g cos θ).', 'Use θ and a from the last row, with g = 9.81.'], work: b => { const r = b.rows.at(-1); return `μₖ = (9.81 × sin ${r.th}° − ${r.a}) ÷ (9.81 × cos ${r.th}°) = ${muk(r).toFixed(2)}`; }, say: 'Smaller than tan θ, as it must be: the block would never have sped up otherwise.' },
    { k: 'challenge', t: 'Special delivery. A crate on rubber feet must ride as steeply as possible without sliding. Raise the plank to within 2° of the slipping angle, then clamp it. If it slips, you start again.', set: { face: 'rubber', mass: 1, deliver: 1, theta: 0 }, lock: ['face', 'mass'], focus: b => k3(b),
      hint: 'You measured the angle for rubber already. Look it up in your notebook and stop just short.', done: b => b.flags.clamped > Math.atan(0.78) / rad - 2.4 && !b.s.slip,
      miss: b => b.s.slip ? 'It slipped. Reset and stop a little sooner.' : b.flags.clamped ? `Safe at ${b.flags.clamped}°, but it could go steeper.` : '', enter: b => { delete b.flags.clamped; }, say: 'Delivered. Engineers use this same margin when they bank a road or load a ramp.' },
  ],

  scene(k, b) {
    const piv = [-LEN / 2, 0, 0.06];
    k.box(0.1, 0.3, 0.05, 'iron', [piv[0], 0, 0.025]); k.cyl(0.01, 0.3, 'brass', piv, 'y');
    const ramp = k.group(piv);
    k.box(LEN, 0.22, 0.025, 'oak', [LEN / 2, 0, -0.0125], ramp);
    k.box(0.02, 0.22, 0.05, 'walnut', [0.03, 0, 0.012], ramp);
    const pro = k.protractor([piv[0], -0.125, piv[2]], 0.3);
    const needle = k.box(0.31, 0.003, 0.004, 'red', [0.155, -0.131, 0], ramp);
    const jack = k.cyl(0.009, 1, 'steel', [0.45, 0.14, 0.4]);
    k.cyl(0.05, 0.03, 'iron', [0.45, 0.14, 0.015]); k.cyl(0.02, 0.5, 'brass', [0.45, 0.14, 0.25]);
    const block = k.group([0, 0, 0], ramp);
    k.rbox(2 * HX, 0.08, 2 * HZ - 0.008, 'walnut', [0, 0, 0.004], block);
    const soles = Object.fromEntries(Object.keys(SURFACES).map(f => [f, k.box(2 * HX, 0.08, 0.008, f, [0, 0, -HZ + 0.004], block)]));
    const w1 = k.cyl(0.02, 0.03, 'brass', [-0.025, 0, HZ + 0.015], 'z', block), w2 = k.cyl(0.028, 0.045, 'brass', [0.028, 0, HZ + 0.022], 'z', block);
    const ang = k.display([-0.25, -0.24, 0], 0.17);
    return {
      update() {
        const th = b.s.slip ? b.s.slip.th : b.s.th;
        ramp.rotation.y = -th * rad;
        const p = b.sim.pos('block'), q = b.sim.quat('block');
        block.position.set(p[0] + LEN / 2, p[1], p[2]); block.quaternion.set(q[1], q[2], q[3], q[0]);
        for (const f in soles) soles[f].visible = f === b.p.face;
        w1.visible = b.p.mass > 0.3; w2.visible = b.p.mass > 0.7;
        const tip = piv[2] + 1.0 * Math.sin(th * rad), h = Math.max(0.05, tip - 0.03);
        jack.scale.z = 1; k.stretch(jack, h); jack.position.z = h / 2;
        ang.set(th.toFixed(1) + '°', 'angle');
      },
    };
  },
};
const muk = r => (G * Math.sin(r.th * rad) - r.a) / (G * Math.cos(r.th * rad));
const k3 = b => { const x = b.sim.pos('block')[0] + LEN / 2, t = b.s.th * rad; return [-LEN / 2 + x * Math.cos(t), 0, 0.06 + x * Math.sin(t) + 0.14]; };
