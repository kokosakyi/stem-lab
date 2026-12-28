import { G, rad, round, jitter } from '../bench.js';
const R = 0.0125, X0 = -0.86, TOP = 0.27, D = 1.2;
const since = (b, f) => b.rows.slice(b.flags.mark || 0).some(f);

export default {
  id: 'projectile', chapter: 2, name: 'Range versus launch angle',
  tagline: 'Find the angle that throws furthest, then hit the bullseye by calculation.',
  minutes: 9,
  params: { angle: 20, target: 0 },
  secret: () => ({ v0: round(3.75 + Math.random() * 0.3, 3) }),
  view: { at: [0, 0, 0.46], w: 2.2, h: 1.1, az: -8, el: 14 },
  chalk: ['x = (v cos θ) t', 'y = (v sin θ) t − ½gt²', 'R = v² sin 2θ / g'],

  xml: () => `<mujoco><option timestep=".001" integrator="RK4" density="1.2" viscosity="1.8e-5"/><worldbody>
    <body name="ball" pos="${X0} 0 ${TOP + R}"><freejoint name="ball"/><geom type="sphere" size="${R}" density="7800" fluidshape="ellipsoid"/></body>
    </worldbody></mujoco>`,
  ready(b) { b.s = { landed: null }; },
  change: (b, k) => { if (k === 'target') return true; },
  tick(b) {
    const [x, , z] = b.sim.pos('ball');
    b.s.peak = Math.max(b.s.peak || 0, z - TOP - R);
    if (b.sim.time > 0.02 && z - R <= TOP) {
      const over = (z - R - TOP) / b.sim.v('ball', undefined, 2);
      const range = x - b.sim.v('ball', undefined, 0) * over - X0;
      b.s.landed = [X0 + range, 0, TOP + R * 0.4];
      b.running = false;
      b.sound('sand');
      b.record({ angle: b.p.angle, R: round(range + jitter(0.0015), 2 + 1), T: round(b.sim.time - over, 3) });
    }
  },
  controls: [{ id: 'angle', label: 'Launch angle θ', unit: '°', min: 10, max: 80, step: 0.5, d: 1 }],
  actions: [{ id: 'go', label: 'Fire', run(b) {
    b.rebuild();
    const v = b.p.v0 * (1 + jitter(0.0025)), a = b.p.angle * rad;   // no spring fires twice exactly alike
    b.sim.v('ball', v * Math.cos(a), 0); b.sim.v('ball', v * Math.sin(a), 2);
    b.running = true; b.sound('spring');
  } }],
  columns: [['angle', 'θ / °', 1], ['R', 'R / m', 3], ['T', 'time / s', 3]],

  steps: [
    { k: 'predict', t: 'The spring gun fires every ball at the same speed, on to sand level with its muzzle. Which angle throws the ball furthest?', opts: ['30°', '45°', '60°', '75°'], a: 1,
      why: 'A flat shot travels fast along the ground but lands too soon. A steep shot stays up but makes little headway. 45° is the exact compromise, because sin 2θ is greatest when 2θ is 90°.' },
    { k: 'measure', t: 'Fire at six different angles covering 15° to 75°. Tilt the barrel by dragging it, or use the slider.', of: 'angle', n: 6, gap: 4, focus: b => [X0, 0, TOP + 0.12],
      also: b => b.rows.some(r => r.angle >= 40 && r.angle <= 50) && b.rows.some(r => r.angle < 25) && b.rows.some(r => r.angle > 65),
      hint: 'Try 15°, 30°, 45°, 60° and 75°, then one more. You need at least one shot below 25°, one near 45° and one above 65°.', reveal: true },
    { k: 'plot', curve: pts => { const w = p => Math.sin(p * Math.PI / 90), k = pts.reduce((q, p) => q + p[1] * w(p[0]), 0) / pts.reduce((q, p) => q + w(p[0]) ** 2, 0); return v => k * w(v); }, t: 'Your shots on graph paper. What do you notice about angles that add up to 90°, such as 30° and 60°?', x: { f: r => r.angle, label: 'θ / °' }, y: { f: r => r.R, label: 'R / m' },
      opts: ['The larger angle goes further', 'They land in the same place', 'The smaller angle goes further'], a: 1,
      why: 'sin 2θ has the same value at θ and at 90° − θ. One ball goes low and fast, its partner high and slow, and they meet at the same mark.' },
    { k: 'calc', t: 'Fire once at 45°. There sin 2θ = 1, so R = v²/g. Use that range to find the launch speed v of the gun. Take g = 9.81 m s⁻².', unit: 'm s⁻¹', sym: 'v', ans: b => Math.sqrt((b.last(r => r.angle === 45)?.R ?? NaN) * G), tol: 0.01,
      need: b => b.rows.some(r => r.angle === 45), needText: 'Fire a shot at exactly 45° first.', hints: ['Rearrange R = v²/g to v² = Rg, then take the square root.'],
      work: b => { const R = b.last(r => r.angle === 45).R; return `v = √(${R.toFixed(3)} × 9.81) = ${Math.sqrt(R * G).toFixed(2)} m s⁻¹`; } },
    { k: 'challenge', t: `Bullseye. A target now lies in the sand ${D.toFixed(2)} m from the muzzle. Calculate the angle that hits it, set it, and fire. Trial and error costs ammunition.`, set: { target: 1 }, focus: () => [X0 + D, 0, TOP + 0.05],
      hint: 'sin 2θ = Rg/v². Find 2θ with the inverse sine, then halve it. There are two correct answers.',
      done: b => since(b, r => Math.abs(r.R - D) <= 0.045), miss: b => { const d = b.rows.at(-1).R - D; return `${Math.abs(d * 100).toFixed(0)} cm too ${d > 0 ? 'far' : 'short'}.`; },
      say: b => { const a = Math.asin(Math.min(1, D * G / b.p.v0 ** 2)) / rad / 2; return `Bullseye. Both ${a.toFixed(1)}° and ${(90 - a).toFixed(1)}° reach it. Try the other one if you like.`; } },
  ],

  scene(k, b) {
    k.box(2.0, 0.3, TOP - 0.03, 'oak', [0.16, 0, (TOP - 0.03) / 2]);
    k.box(1.94, 0.24, 0.03, 'sand', [0.16, 0, TOP - 0.015]);
    for (const y of [-0.14, 0.14]) k.box(2.0, 0.02, 0.045, 'walnut', [0.16, y, TOP - 0.015]);
    k.ruler(1.75, 0.035, [X0, -0.151, TOP - 0.035], 'x');
    k.cyl(0.05, 0.03, 'iron', [X0 - 0.09, 0.07, 0.015]);
    k.box(0.05, 0.02, TOP + 0.03, 'iron', [X0 - 0.02, 0.055, TOP / 2]);
    k.box(0.05, 0.02, TOP + 0.03, 'iron', [X0 - 0.02, -0.055, TOP / 2]);
    k.cyl(0.075, 0.012, 'brass', [X0 - 0.0, 0.062, TOP + R], 'y');
    const gun = k.group([X0, 0, TOP + R]);
    const barrel = k.cyl(0.022, 0.17, 'brass', [-0.095, 0, 0], 'x', gun);
    k.cyl(0.027, 0.015, 'brass', [-0.012, 0, 0], 'x', gun);
    k.cyl(0.027, 0.02, 'iron', [-0.18, 0, 0], 'x', gun);
    k.cyl(0.0135, 0.004, 'black', [-0.0035, 0, 0], 'x', gun);
    const rod = k.cyl(0.005, 0.07, 'steel', [-0.215, 0, 0], 'x', gun);
    const knob = k.sph(0.012, 'red', [-0.25, 0, 0], gun);
    k.cyl(0.008, 0.15, 'steel', [0, 0, 0], 'y', gun);
    const ball = k.sph(R, 'steel');
    const target = k.target([X0 + D, 0, TOP + 0.002], 0.045);
    const film = k.ghosts(R, 90), old = k.ghosts(R * 0.8, 60, 0.9);
    k.drag(barrel, p => b.set('angle', Math.min(80, Math.max(10, Math.round(Math.atan2(TOP - p[2], X0 - p[0]) / rad)))), 0.09);
    let next = 0;
    return {
      reset() { next = 0; film.clear(); },
      row(r) { old.add(X0 + r.R, 0, TOP + R * 0.3); },
      update() {
        gun.rotation.y = -b.p.angle * rad;
        const kick = b.running ? Math.min(1, b.sim.time / 0.03) : (b.s.landed ? 1 : 0);
        rod.position.x = -0.215 + kick * 0.03; knob.position.x = -0.25 + kick * 0.03;
        const at = b.s.landed ?? b.sim.pos('ball');
        ball.visible = b.running || !!b.s.landed;
        ball.position.set(...at);
        target.visible = !!b.p.target;
        while (b.running && b.sim.time >= next) { film.add(...b.sim.pos('ball')); next += 0.025; }
      },
    };
  },
};
