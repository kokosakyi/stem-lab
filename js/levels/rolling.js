import { G, rad, round, jitter } from '../bench.js';
const R = 0.035, RUN = 1.0, X0 = 0.06, PIV = [-0.6, 0, 0.0];
const BODY = {
  sphere: ['Solid ball', 0.4], disc: ['Solid cylinder', 0.5], hoop: ['Hoop', 0.98], heavy: ['Steel ball', 0.4], light: ['Cork ball', 0.4],
};
const TINS = { 'solid metal': 0.5, 'hollow shell': 0.93, 'full of liquid': 0.08 };
const kOf = (n, p) => n === 'tin' ? TINS[p.tin] : BODY[n][1];
const massOf = n => n === 'heavy' ? 1.2 : n === 'light' ? 0.1 : 0.35;
const LANES = { three: ['sphere', 'disc', 'hoop'], balls: ['heavy', 'light'], tin: ['tin'] };
const label = n => n === 'tin' ? 'Sealed tin' : BODY[n][0];
const accel = r => 2 * r.s / r.t ** 2;

export default {
  id: 'rolling', chapter: 6, name: 'The rolling race',
  tagline: 'Ball, cylinder and hoop. Bet on the winner, then see inside a sealed tin.',
  minutes: 9,
  params: { theta: 8, set: 'three' },
  secret: () => ({ tin: Object.keys(TINS)[Math.floor(Math.random() * 3)] }),
  view: { at: [0, 0, 0.16], w: 1.5, h: 0.8, az: -20, el: 34 },
  chalk: ['mgh = ½mv² + ½Iω²', 'I = k mR²', 'a = g sin θ / (1 + k)'],

  xml(p) {
    const lanes = LANES[p.set];
    const one = (n, i) => {
      const m = massOf(n), k = kOf(n, p), y = (i - (lanes.length - 1) / 2) * 0.13, I = k * m * R * R, side = n === 'sphere' || n === 'heavy' || n === 'light' ? I : I * 0.7;
      const shape = n === 'sphere' || n === 'heavy' || n === 'light' ? `type="sphere" size="${R}"` : `type="cylinder" size="${R} .03" euler="90 0 0"`;
      return `<body name="${n}" pos="${X0} ${y} ${R}"><freejoint name="${n}"/><inertial pos="0 0 0" mass="${m}" diaginertia="${side} ${I} ${side}"/><geom ${shape} friction=".9 .0001 .00002" condim="4" solref=".004 1"/></body>`;
    };
    return `<mujoco><option timestep=".001" cone="elliptic" impratio="10" gravity="${G * Math.sin(p.theta * rad)} 0 ${-G * Math.cos(p.theta * rad)}"/><worldbody>
      <geom type="plane" size="3 1 .1" friction=".9 .0001 .00002"/>${lanes.map(one).join('')}</worldbody></mujoco>`;
  },
  ready(b) { b.s = { t: {}, names: LANES[b.p.set], order: [], prev: {} }; },
  tick(b) {
    const s = b.s, t = b.sim.time;
    for (const n of s.names) {
      if (s.t[n]) continue;
      const gone = b.sim.pos(n)[0] - X0;
      if (gone >= RUN) { s.t[n] = round(t - (gone - RUN) / b.sim.v(n, undefined, 0) + jitter(0.002), 3); s.order.push(n); b.sound('tick'); }
    }
    if (!s.done && s.order.length === s.names.length) {
      s.done = t;
      for (const n of s.order) b.record({ shape: label(n), th: b.p.theta, s: RUN, t: s.t[n] });
      b.flag('race_' + b.p.set);
    }
    if (s.done && t > s.done + 0.12) b.running = false;
  },
  controls: [
    { id: 'theta', label: 'Slope θ', unit: '°', min: 3, max: 18, step: 0.5, d: 1 },
    { id: 'set', label: 'On the start line', opts: [['three', 'Ball, cylinder, hoop'], ['balls', 'Steel and cork balls'], ['tin', 'Sealed tin']] },
  ],
  actions: [{ id: 'go', label: 'Lift the gate', run(b) { b.rebuild(); b.running = true; b.sound('click'); } }],
  columns: [['shape', 'runner'], ['th', 'θ / °', 1], ['s', 's / m', 2], ['t', 't / s', 3]],

  steps: [
    { k: 'predict', t: 'A solid ball, a solid cylinder and a hoop have the same mass and the same radius. They start level and roll down the same slope. Who wins?', opts: ['The hoop', 'The solid cylinder', 'The solid ball', 'A dead heat'], a: 2,
      why: 'Every runner gets the same energy from the hill, but must split it between moving along and spinning. The hoop keeps its mass at the rim, where spinning is costly. The ball keeps its mass near the middle and has the most left for speed.' },
    { k: 'do', t: 'Lift the gate and see. Use ¼ speed if it is close.', set: { set: 'three' }, lock: ['set'], focus: () => [-0.55, 0, 0.32], hint: 'Press “Lift the gate”.', done: b => b.flags.race_three, enter: b => delete b.flags.race_three, reveal: true },
    { k: 'calc', t: 'Find the acceleration of the solid ball. It starts from rest and covers s = 1.00 m, so s = ½at².', unit: 'm s⁻²', sym: 'a', ans: b => accel(b.last(r => r.shape === 'Solid ball')), tol: 0.02, hints: ['Rearranged, a = 2s ÷ t². Use the ball’s time from your notebook.'], work: b => { const r = b.last(q => q.shape === 'Solid ball'); return `a = 2 × 1.00 ÷ ${r.t}² = ${accel(r).toFixed(3)} m s⁻²`; },
      say: b => { const r = b.last(q => q.shape === 'Solid ball'); return `A block sliding without friction would manage g sin θ = ${(G * Math.sin(r.th * rad)).toFixed(3)} m s⁻². The ball reaches only five sevenths of that, because it has to spin as well.`; } },
    { k: 'predict', t: 'Next race: a steel ball against a cork one. Both are solid all through and equal in radius, but the steel has twelve times the mass. Who wins?', opts: ['The steel ball', 'The cork ball', 'A dead heat'], a: 2, why: 'In a = g sin θ ÷ (1 + k) there is no m and no R. All uniform solid balls accelerate alike. Only the way the mass is arranged matters.' },
    { k: 'do', t: 'Put the steel and cork balls on the line and lift the gate.', set: { set: 'balls' }, lock: ['set'], hint: 'Press “Lift the gate”.', focus: () => [-0.55, 0, 0.32], done: b => b.flags.race_balls, enter: b => delete b.flags.race_balls, reveal: true },
    { k: 'measure', t: 'A sealed tin with no label. It might be solid metal, a hollow shell, or full of thin liquid. Roll it at two different slopes and record the times.', of: 'th', n: 2, gap: 1, where: r => r.shape === 'Sealed tin', set: { set: 'tin' }, lock: ['set'], hint: 'Change the slope between runs. Gentle slopes give longer times, which are measured more precisely.', focus: () => [-0.55, 0, 0.32] },
    { k: 'calc', t: 'For your last run, find a, then k from k = g sin θ ÷ a − 1.', unit: '', sym: 'k', ans: b => { const r = b.last(q => q.shape === 'Sealed tin'); return G * Math.sin(r.th * rad) / accel(r) - 1; }, tol: 0.05, abs: 0.03, hints: ['a = 2s ÷ t² with s = 1.00 m.', 'Then k = 9.81 × sin θ ÷ a − 1.'], work: b => { const r = b.last(q => q.shape === 'Sealed tin'), a = accel(r); return `a = ${a.toFixed(3)}, so k = 9.81 × sin ${r.th}° ÷ ${a.toFixed(3)} − 1 = ${(G * Math.sin(r.th * rad) / a - 1).toFixed(2)}`; } },
    { k: 'choose', big: true, t: 'What is in the tin? A solid cylinder has k = 0.5. A thin shell has k close to 1. Thin liquid hardly spins at all, so k is close to 0.', opts: Object.keys(TINS).map(s => s[0].toUpperCase() + s.slice(1)), a: b => Object.keys(TINS).indexOf(b.p.tin), hint: () => 'Compare your k with 0, 0.5 and 1.', say: b => `The tin is ${b.p.tin === 'hollow shell' ? 'a hollow shell' : b.p.tin}. You have looked inside without opening it, which is just how geophysicists learned that the Earth has a dense core.` },
  ],

  scene(k, b) {
    k.box(0.06, 0.5, 0.03, 'iron', [0.62, 0, 0.015]);
    const LEN = 1.24, ramp = k.group();
    k.box(LEN, 0.46, 0.025, 'oak', [LEN / 2, 0, -0.0125], ramp);
    for (const y of [-0.225, 0.225]) k.box(LEN, 0.012, 0.045, 'walnut', [LEN / 2, y, 0.01], ramp);
    const line = (x, m) => k.box(0.006, 0.44, 0.002, m, [x, 0, 0.0012], ramp);
    line(X0 + R, 'paper'); line(X0 + R + RUN, 'red');
    const gate = k.box(0.008, 0.44, 0.05, 'brass', [X0 + R + 0.005, 0, 0.026], ramp);
    const prop = k.box(0.05, 0.4, 1, 'walnut', [0, 0, 0]);
    const mk = {
      sphere: g => { k.sph(R, 'red', [0, 0, 0], g); k.stripe(R, g); },
      heavy: g => { k.sph(R, 'steel', [0, 0, 0], g); k.stripe(R, g); }, light: g => { k.sph(R, 'cork', [0, 0, 0], g); k.stripe(R, g); },
      disc: g => { k.cyl(R, 0.06, 'blue', [0, 0, 0], 'y', g); k.box(R * 1.8, 0.0615, 0.006, 'paper', [0, 0, 0], g); },
      hoop: g => { k.hoop(R, 0.06, 'brass', g); },
      tin: g => { k.cyl(R, 0.06, 'steel', [0, 0, 0], 'y', g); k.cyl(R + 0.0004, 0.04, 'paper', [0, 0, 0], 'y', g); k.box(R * 1.7, 0.0612, 0.005, 'red', [0, 0, 0], g); },
    };
    const runners = {};
    for (const n in mk) { runners[n] = k.group([0, 0, 0], ramp); mk[n](runners[n]); }
    const clock = k.display([-0.2, -0.36, 0], 0.2);
    return {
      update() {
        const th = b.p.theta * rad;
        ramp.position.set(0.62 - LEN * Math.cos(th), 0, 0.03 + LEN * Math.sin(th)); ramp.rotation.y = th;
        const h = ramp.position.z - 0.03; k.stretch(prop, h); prop.position.set(ramp.position.x + 0.05, 0, h / 2);
        gate.position.z = b.running || b.s.done ? 0.13 : 0.026;
        for (const n in runners) {
          const on = b.s.names.includes(n); runners[n].visible = on;
          if (on) { const p = b.sim.pos(n), q = b.sim.quat(n); runners[n].position.set(...p); runners[n].quaternion.set(q[1], q[2], q[3], q[0]); }
        }
        const f = b.s.order[0];
        clock.set((b.s.done ? b.s.t[f] : b.running ? b.sim.time : 0).toFixed(3), b.s.done ? 'winner' : 'seconds');
      },
    };
  },
};
