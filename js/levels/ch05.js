// Chapter 5. Momentum and collisions
import { make, model, S, O, W, M, F, P, Q, D, X, Z, n, G, rad, round, jitter, rnd, pickOne, clamp, last, mean } from '../make.js';

const WALL = { steel: ['Bare steel', 6000, 0.92, 'steel'], rubber: ['Rubber', 1500, 0.8, 'black'], spring: ['Soft spring', 220, 0.95, 'copper'], clay: ['Clay', 700, 0.02, 'putty'] };
const PAD = { none: ['Nothing', 0.0008, 'walnut'], paper: ['Tissue', 0.35, 'paper'], foam: ['Foam', 0.7, 'blue'] };
const FLOOR = { steel: ['Steel plate', 0.92, 'steel'], oak: ['Oak boards', 0.76, 'oak'], rubber: ['Rubber mat', 0.6, 'rubber'], felt: ['Carpet', 0.38, 'felt'] };
const crush = p => PAD[p.pad][1] * p.t / 100 + 0.0006;

export default [
make({
  id: 'explosion', ch: 5, name: 'Explosions between carts', tag: 'Two carts, one spring, and nothing to push against.',
  chalk: ['before: total momentum 0', 'after: m₁v₁ = m₂v₂', 'light one runs, heavy one strolls'],
  p: { m1: 0.5, m2: 0.5, x: 0 }, secret: () => ({ hid: rnd(0.8, 1.9, 0.05), my: 0 }), go: 'Release the spring', snd: 'spring', view: { at: [0, 0, 0.18], w: 1.55, h: 0.55 },
  ctl: [S('m1', 'Blue cart', 'kg', 0.5, 2, 0.25, 2), S('m2', 'Red cart', 'kg', 0.5, 2, 0.25, 2), S('x', 'Starting place', 'cm', -40, 40, 1)],
  xml(p) { const m2 = p.my ? p.hid : p.m2, m1 = p.m1; return model(`<body pos="0 0 .1"><joint name="a" type="slide" axis="1 0 0"/><geom type="box" size=".05 .03 .02" mass="${m1}" contype="0" conaffinity="0"/></body><body pos="0 0 .1"><joint name="b" type="slide" axis="1 0 0"/><geom type="box" size=".05 .03 .02" mass="${m2}" contype="0" conaffinity="0"/></body>`, { dt: 0.001 }); },
  pre(b) { const gap = b.sim.q('b') - b.sim.q('a'), f = gap < 0.04 ? 200 * (0.04 - gap) : 0, q = b.sim.data.qfrc_applied; q[0] = -f; q[1] = f; },
  tick(b) { for (const [j, s] of [['a', -1], ['b', 1]]) if (!b.s[j] && s * b.sim.q(j) + s * b.p.x / 100 >= 0.72) { b.s[j] = b.sim.time; b.sound('clack'); } }, end: (b, t) => (b.s.a && b.s.b) || t > 9,
  read: b => ({ m1: b.p.m1, m2: b.p.my ? '?' : b.p.m2, v1: n(Math.abs(b.sim.v('a')), 0.002, 3), v2: n(Math.abs(b.sim.v('b')), 0.002, 3), dt: round(b.s.b - b.s.a, 2) }), cols: [['m1', 'blue / kg', 2], ['m2', 'red / kg'], ['v1', 'v blue / m s⁻¹', 3], ['v2', 'v red / m s⁻¹', 3]],
  scene(k, b) { k.track(1.9); for (const s of [-1, 1]) k.box(0.02, 0.14, 0.1, 'walnut', [s * 0.9, 0, 0.09]); const C = ['blue', 'red'].map((c, i) => { const g = k.cart(c); return { g, w: Array.from({ length: 6 }, (_, j) => k.box(0.1, 0.06, 0.013, 'iron', [0, 0, 0.023 + j * 0.014], g)), tin: i ? k.cyl(0.035, 0.05, 'gold', [0, 0, 0.042], 'z', g) : null }; }), sp = k.coilspring(0.014, 8);
    return () => { const x0 = b.p.x / 100, x = ['a', 'b'].map((j, i) => clamp(x0 + b.sim.q(j) + (i ? 0.1 : -0.1), -0.81, 0.81)); C.forEach((c, i) => { c.g.position.set(x[i], 0, 0.085); const m = i ? b.p.m2 : b.p.m1; c.w.forEach((w, j) => w.visible = !(i && b.p.my) && j < (m - 0.5) * 4); if (c.tin) c.tin.visible = !!b.p.my; }); const gap = Math.min(0.09, b.sim.q('b') - b.sim.q('a') + 0.045); sp.set([x[0] + 0.076, 0, 0.09], [x[0] + 0.076 + gap, 0, 0.09]); }; },
  steps: [
    W('A spring flies open between a 0.5 kg cart and a 1.5 kg cart, both at rest. Afterwards the light one moves', ['at the same speed', 'three times as fast', 'nine times as fast'], 1, 'Before the explosion the total momentum is zero, so it must be zero after it. The two momenta are equal and opposite: a third of the mass, three times the speed.'),
    M('Record explosions with four different pairs of carts.', r => r.m1 * 10 + r.m2, 4, [{ m1: 0.5, m2: 1.5 }, { m1: 0.5, m2: 0.5 }, { m1: 1, m2: 2 }, { m1: 2, m2: 0.75 }], { set: { x: 0 }, lock: ['x'], reveal: true, hint: 'Change either load each time.' }),
    F('Plot the momentum of blue against the momentum of red. If nature is fair the line has gradient 1.', ['red mv / kg m s⁻¹', r => r.m2 * r.v2], ['blue mv / kg m s⁻¹', r => r.m1 * r.v1], true, '', { say: 'Equal every time, though the speeds were all different.' }),
    D('Now the red cart carries a sealed tin of unknown mass. Let blue be 1.00 kg and fire.', [{}], { set: { m1: 1 }, lock: ['m1', 'm2', 'x'], enter: b => { b.p.my = 1; b.rebuild(); } }),
    Q('What is the total mass of the red cart with its tin?', 'm', 'kg', b => { const r = last(b); return r.v1 / r.v2; }, b => { const r = last(b); return `m = 1.00 × ${r.v1} ÷ ${r.v2} = ${(r.v1 / r.v2).toFixed(2)} kg`; }, 'You weighed it without a balance and without gravity. Astronauts could do the same.', { truth: b => b.p.hid, tt: 0.05, hints: ['m₁v₁ = m₂v₂.'] }),
    X('Back to known loads: blue 0.5 kg, red 1.0 kg. Shift the starting place so that both carts hit their ends of the track at the same instant.', [{ x: 24 }], r => Math.abs(r.dt) <= 0.09, r => `They struck ${Math.abs(r.dt).toFixed(2)} s apart. ${r.dt > 0 ? 'Red was late: start nearer to its end, on the right.' : 'Blue was late: start further to the left.'}`, 'The distances run are in the ratio of the speeds, so the centre of mass never moved.', { set: { m1: 0.5, m2: 1, x: 0 }, lock: ['m1', 'm2'], enter: b => { b.p.my = 0; b.rebuild(); }, hints: ['Blue goes twice as fast, so it needs twice as far to run.', 'Each has 72 cm from the middle. Shift by s: 72 + s = 2 × (72 − s).'] }),
  ],
  lesson: [
    ['p', 'Two skaters stand still, face to face, and push. They glide apart. Where did the motion come from, when there was none before? From nowhere: they still have none, if you add it up properly.'], ['p', '<b>Momentum</b> is mass times velocity. It is a vector, so motion to the left counts as negative.'], ['eq', 'p = mv'],
    ['p', 'When no outside force acts, the total momentum stays the same. At rest the total is zero, and so it must be zero afterwards.'], ['eq', '0 = m_{1}v_{1} + m_{2}v_{2}'],
    ['fig', 'chain', 'The spring gives each cart an equal and opposite push.', { t: 'at rest: 0|spring opens|−p and +p' }],
    ['ex', 'A 60 kg astronaut throws a 1.5 kg wrench at 8.0 m s⁻¹. How fast does the astronaut drift?', '$60v = 1.5 × 8.0$, so $v = 0.20$ m s⁻¹ the other way.'], ['p', 'Guns recoil, balloons whizz about and rockets climb for this one reason. A rocket carries its own something-to-push-against, and throws it away as fast as it can.'],
    ['tip', 'Choose a positive direction and write it down. Then give every velocity its sign <i>before</i> you put it into the equation.'],
    ['deep', 'The kinetic energy is not shared equally. Since $E = p^{2}/2m$ and $p$ is the same for both, the light partner takes most of it. That is why a bullet does harm and a rifle only bruises.'],
  ],
  exam: [
    ['A 4.0 kg gun fires a 0.010 kg bullet at 400 m s⁻¹. What is the recoil speed of the gun?', 1, 'm s⁻¹', '0.010 × 400 ÷ 4.0 = 1.0 m s⁻¹.'],
    ['What is the momentum of a 1500 kg car at 12 m s⁻¹?', 18000, 'kg m s⁻¹', '1500 × 12 = 18 000 kg m s⁻¹.'],
    ['A stationary bomb bursts into two pieces. Their momenta are', ['equal and in the same direction', 'equal and opposite', 'in the ratio of their masses'], 1, 'They must add to zero.'],
    ['Two trolleys of 1 kg and 3 kg spring apart from rest. Which has the greater kinetic energy?', ['The 1 kg trolley', 'The 3 kg trolley', 'They are equal'], 0, 'E = p²/2m with equal p, so the lighter has three times as much.'],
  ],
}),
make({
  id: 'collide2d', ch: 5, name: 'Collisions in two dimensions', tag: 'Billiards for physicists.',
  chalk: ['Σpₓ and Σp_y both conserved', 'equal masses, elastic:', 'they part at 90°'],
  p: { off: 20, m2: 1 }, go: 'Shoot', snd: 'clack', view: { at: [0.04, 0, 0], w: 1.3, h: 0.72, el: 60, az: 0 }, speeds: [0.25, 1],
  ctl: [S('off', 'Aim off centre', 'mm', -50, 50, 2), O('m2', 'Blue puck', [[1, 'Same mass'], [2, 'Twice the mass']])],
  xml: p => model(['a', 'b'].map((q, i) => `<body name="${q}" pos="${i ? 0 : -0.45} ${i ? 0 : p.off / 1000} .03"><joint name="${q}x" type="slide" axis="1 0 0"/><joint name="${q}y" type="slide" axis="0 1 0"/><geom type="sphere" size=".03" mass="${i ? 0.1 * p.m2 : 0.1}" friction="0" condim="1" solref="-60000 0" solimp=".99 .99 .001"/></body>`).join(''), { dt: 0.0001, g: '0 0 0', opt: 'integrator="implicitfast"' }),
  start(b) { b.sim.v('ax', 0.8); }, tick(b) { const c = b.sim.v('bx') > 0.001; if (c && !b.s.hit) { b.s.hit = b.sim.time; b.s.at = [...b.sim.pos('a'), ...b.sim.pos('b')]; b.sound('clack'); } }, end: (b, t) => b.s.hit && t > b.s.hit + 0.75,
  read(b) { const a = [b.sim.v('ax'), b.sim.v('ay')], c = [b.sim.v('bx'), b.sim.v('by')], sp = v => Math.hypot(...v), an = v => Math.atan2(v[1], v[0]) / rad; return { m2: b.p.m2, off: b.p.off, v1: round(sp(a), 3), a1: sp(a) < 0.01 ? 0 : n(an(a), 0.2, 1), v2: round(sp(c), 3), a2: n(an(c), 0.2, 1) }; }, cols: [['off', 'aim / mm', 0], ['v1', 'red v', 3], ['a1', 'red / °', 1], ['v2', 'blue v', 3], ['a2', 'blue / °', 1]],
  scene(k, b) { k.box(1.35, 0.8, 0.012, 'felt', [0.05, 0, 0.006]).material = k.m('green'); for (const y of [-0.41, 0.41]) k.box(1.39, 0.025, 0.03, 'walnut', [0.05, y, 0.015]); for (const x of [-0.63, 0.73]) k.box(0.025, 0.84, 0.03, 'walnut', [x, 0, 0.015]); const A = k.cyl(0.03, 0.02, 'red'), B = k.cyl(0.03, 0.02, 'blue'), top = k.cyl(0.018, 0.012, 'iron'), gh = k.ghosts(0.006, 200, 0.7), aim = k.box(0.9, 0.002, 0.001, 'white', [0, 0, 0.0135]), v = k.arrow('#ffb05a', 0.004), w = k.arrow('#ffb05a', 0.004); let at = 0;
    return { reset() { gh.clear(); at = 0; }, update() { const p = b.sim.pos('a'), q = b.sim.pos('b'); A.position.set(p[0], p[1], 0.024); B.position.set(q[0], q[1], 0.024); top.position.set(q[0], q[1], 0.04); top.visible = b.p.m2 === 2; aim.position.y = b.p.off / 1000; aim.visible = !b.running && !b.s.fin; if (b.running && b.sim.time > at) { at = b.sim.time + 0.03; gh.add(p[0], p[1], 0.018); gh.add(q[0], q[1], 0.018); } if (b.s.hit) { v.set([p[0], p[1], 0.05], [b.sim.v('ax') * 0.3, b.sim.v('ay') * 0.3, 0]); w.set([q[0], q[1], 0.05], [b.sim.v('bx') * 0.3, b.sim.v('by') * 0.3, 0]); } else { v.hide(); w.hide(); } } }; },
  steps: [
    W('A red puck strikes an equal blue puck, slightly off centre. The two move off at different angles. What is the angle <i>between</i> their paths?', ['45°', '90°', '180°', 'It could be anything'], 1, 'Conserving momentum <i>and</i> kinetic energy for equal masses makes v₁² = v₂² + v₃² while the vectors add up to v₁. That is Pythagoras’s theorem, so the angle is a right angle.'),
    M('Shoot three times with different aim, not dead centre. Red starts at 0.800 m s⁻¹ along 0°. Angles below the line are negative.', 'off', 3, [10, 24, 40].map(off => ({ off })), { gap: 5, where: r => r.m2 === 1 && Math.abs(r.off) > 4, set: { m2: 1 }, lock: ['m2'], hint: 'Add the sizes of the two angles in each row.', reveal: true }),
    Q('For your last shot, find red’s speed <i>along</i> the original line: v cos θ.', 'vₓ', 'm s⁻¹', b => last(b).v1 * Math.cos(last(b).a1 * rad), b => `${last(b).v1} × cos ${Math.abs(last(b).a1)}° = ${(last(b).v1 * Math.cos(last(b).a1 * rad)).toFixed(3)} m s⁻¹`, b => `Blue has ${(last(b).v2 * Math.cos(last(b).a2 * rad)).toFixed(3)}. Together they make ${(last(b).v1 * Math.cos(last(b).a1 * rad) + last(b).v2 * Math.cos(last(b).a2 * rad)).toFixed(3)} m s⁻¹, which is what red had at first.`, { abs: 0.006, hints: ['Multiply the red speed by the cosine of the red angle.'] }),
    Q('And blue’s speed <i>across</i> the line: v sin θ. Give its size.', 'v_y', 'm s⁻¹', b => Math.abs(last(b).v2 * Math.sin(last(b).a2 * rad)), b => `${last(b).v2} × sin ${Math.abs(last(b).a2)}° = ${Math.abs(last(b).v2 * Math.sin(last(b).a2 * rad)).toFixed(3)} m s⁻¹`, 'Red has the same amount the other way. There was no sideways momentum before, and there is none after.', { abs: 0.006 }),
    X('Now a dead-centre shot at an equal puck. Make red stop completely.', [{ off: 0 }], r => r.v1 < 0.03, r => `Red still moves at ${r.v1.toFixed(2)} m s⁻¹. Aim at the very middle.`, 'Red hands over everything it has. It is the same trick as Newton’s cradle.', { hint: 'Set the aim to zero.' }),
    D('Last, make blue twice as heavy and shoot 24 mm off centre.', [{ m2: 2, off: 24 }], { set: { m2: 2, off: 24 }, lock: ['m2'], say: b => `Now the angle between them is ${Math.abs(last(b).a1 - last(b).a2).toFixed(0)}°, not 90°. The right angle was a gift of equal masses.` }),
  ],
  lesson: [
    ['p', 'On a track, momentum has only two directions. On a table it has all of them. But the rule needs no new idea. Momentum is a vector, so it is conserved <i>separately</i> along any two perpendicular lines.'],
    ['eq', 'Σp_{x} \\t{ before} = Σp_{x} \\t{ after}     Σp_{y} \\t{ before} = Σp_{y} \\t{ after}'], ['fig', 'force3', 'The momenta after the collision add up to the momentum before.', {}],
    ['p', 'Choose $x$ along the first motion. Then there is no $y$ momentum to begin with, and the two sideways parts afterwards must cancel.'],
    ['ex', 'A 0.20 kg puck at 3.0 m s⁻¹ strikes an equal one at rest. The first goes off at 2.6 m s⁻¹, 30° to its old line. How fast does the second move <i>sideways</i>?', 'The first has $2.6 \\t{sin }30° = 1.3$ m s⁻¹ sideways. The masses are equal, so the second has 1.3 m s⁻¹ the other way.'],
    ['tip', 'Make a table with one row for each body and columns for $mv \\t{cos }θ$ and $mv \\t{sin }θ$, before and after. Fill in what you know. The gap is the answer.'],
    ['p', 'If kinetic energy is conserved too, the collision is <b>elastic</b>. Air pucks and billiard balls come close. Cars do not, by design: their crumple zones are there to use energy up.'],
    ['deep', 'Physicists photograph the tracks of colliding protons. When two equal particles leave at exactly 90° the speeds are ordinary. When the angle is smaller, Einstein’s relativity is at work. When the momenta do not add up, something unseen has been made. That is how the neutrino was suspected.'],
  ],
  exam: [
    ['In a two-dimensional collision with no outside force, momentum is conserved', ['only along the original direction', 'along every direction separately', 'only if the collision is elastic'], 1, 'It is a vector law, and holds for each component.'],
    ['A 2.0 kg body moves east at 3.0 m s⁻¹ and a 1.0 kg body north at 8.0 m s⁻¹. What is the size of the total momentum?', 10, 'kg m s⁻¹', '√(6² + 8²) = 10 kg m s⁻¹.'],
    ['Those two stick together. What is their speed?', 10 / 3, 'm s⁻¹', '10 ÷ 3.0 = 3.33 m s⁻¹.'],
    ['An elastic collision between equal pucks sends one off at 35° to the original line. The other goes off at', ['35°', '55°', '145°'], 1, 'The angle between them is 90°: 90 − 35 = 55°.'],
  ],
}),
make({
  id: 'impulse', ch: 5, name: 'Impulse from a force–time graph', tag: 'Crash gently: the same stop, a softer blow.',
  chalk: ['impulse = F × t = Δ(mv)', 'area under the F–t graph', 'longer time → smaller force'],
  p: { wall: 'rubber', v: 0.6 }, dt: 0.0001, go: 'Run it into the wall', view: { at: [0.02, 0, 0.27], w: 1.3, h: 0.66, el: 8 }, speeds: [0.1, 0.25, 1],
  ctl: [O('wall', 'Wall covered with', Object.entries(WALL).map(([k, v]) => [k, v[0]])), S('v', 'Speed', 'm s⁻¹', 0.3, 1, 0.05, 2)], init: b => Object.assign(b.s, { x: -0.4, v: b.p.v, J: 0, pk: 0, log: [], on: 0 }),
  tick(b, dt) { const s = b.s, [, K, e] = WALL[b.p.wall], d = s.x; let f = 0; if (d > 0 && !s.off) { s.t0 ??= b.sim.time; f = s.v > 0 ? K * d : (e < 0.1 ? 0 : K * d * e * e); if (s.v <= 0 && e < 0.1) { s.v = 0; s.off = b.sim.time; } } else if (s.t0 && !s.off) s.off = b.sim.time; if (s.t0 && !s.hit) { s.hit = 1; b.sound(e < 0.1 ? 'splat' : 'clack'); } s.v -= f / 0.5 * dt; s.x += s.v * dt; s.J += f * dt; s.pk = Math.max(s.pk, f); if (s.t0 && b.sim.time < s.t0 + 0.09 && (s.i = (s.i || 0) + 1) % 5 === 0) s.log.push(f); },
  end: b => b.s.off && b.sim.time > b.s.off + 0.35, read: b => ({ w: WALL[b.p.wall][0], v: b.p.v, u: n(Math.abs(b.s.v), 0.003, 2), F: n(b.s.pk, 0.1, 1), J: n(b.s.J, 0.002, 3), t: round(1000 * (b.s.off - b.s.t0), 0) }), cols: [['w', 'wall'], ['v', 'in', 2], ['u', 'out', 2], ['F', 'peak / N', 1], ['t', 'ms', 0], ['J', 'area / N s', 3]],
  scene(k, b) { k.track(1.2, -0.12); k.box(0.05, 0.2, 0.2, 'iron', [0.5, 0, 0.14]); const pads = Object.fromEntries(Object.entries(WALL).map(([q, v]) => [q, k.box(1, 0.08, 0.07, v[3], [0, 0, 0.1])])), c = k.cart('red'), pan = k.panel([-0.02, 0.2, 0.09], 0.8, 0.42, { px: 900 });
    return () => { const s = b.s, x = 0.44 - 0.03 + s.x, face = Math.max(0.41, Math.min(x, 0.468)); c.position.set(x - 0.076, 0, 0.085); for (const q in pads) { const o = pads[q]; o.visible = q === b.p.wall; if (o.visible) { const w = q === 'clay' && s.off ? 0.475 - 0.41 - Math.min(0.05, s.x) : 0.475 - (s.t0 && !s.off ? face : 0.41); o.scale.x = Math.max(0.006, w); o.position.x = 0.475 - o.scale.x / 2; } }
      pan.draw(s.log.length + b.p.wall + s.fin, (g, w, h) => { k.axes(g, w, h, 'time / ms', 'force / N'); const FM = Math.max(10, s.pk) * 1.15, X = i => 60 + i / 180 * (w - 90), Y = f => h - 46 - f / FM * (h - 80); for (let i = 20; i <= 80; i += 20) k.text(g, i, X(i * 2), h - 18, 24); if (!s.log.length) return; g.beginPath(); g.moveTo(X(0), Y(0)); s.log.forEach((f, i) => g.lineTo(X(i), Y(f))); g.lineTo(X(s.log.length), Y(0)); g.fillStyle = 'rgba(166,35,28,.3)'; g.fill(); g.strokeStyle = '#a6231c'; g.lineWidth = 5; g.stroke(); k.text(g, `peak ${s.pk.toFixed(1)} N`, w - 40, 60, 30, '#a6231c', 'right'); if (s.off) k.text(g, `area ${s.J.toFixed(3)} N s`, w - 40, 100, 30, '#1f3650', 'right'); }); }; },
  steps: [
    W('A cart hits a wall twice at the same speed: once against bare steel, once against a soft spring. It bounces back nearly as fast both times. Which has the greater <i>impulse</i>, the area under the graph?', ['Steel', 'The spring', 'They are about equal'], 2, 'The impulse equals the change of momentum, and that was the same. Steel gives a tall thin graph and the spring a low wide one, with the same area.'),
    M('Run the 0.50 kg cart at 0.60 m s⁻¹ into all four walls.', 'w', 4, Object.keys(WALL).map(wall => ({ wall })), { where: r => r.v === 0.6, set: { v: 0.6 }, lock: ['v'], hint: 'Watch the shape of the graph as you change the wall. Slow the film to see it grow.', reveal: true }),
    Q('On the rubber, what was the change in momentum? The cart went in at 0.60 and came out the other way.', 'Δp', 'kg m s⁻¹', b => { const r = last(b, q => q.w === 'Rubber'); return 0.5 * (0.6 + r.u); }, b => { const r = last(b, q => q.w === 'Rubber'); return `Δp = 0.50 × (0.60 + ${r.u}) = ${(0.5 * (0.6 + r.u)).toFixed(3)} kg m s⁻¹`; }, b => `The area under the graph was ${last(b, q => q.w === 'Rubber').J} N s. It is the same number and the same unit.`, { hints: ['The direction reversed, so the change is u + v, not u − v.', 'Multiply by 0.50 kg.'] }),
    Q('The clay stopped the cart dead. What was the <i>average</i> force during the stop?', 'F', 'N', b => { const r = last(b, q => q.w === 'Clay'); return r.J / r.t * 1000; }, b => { const r = last(b, q => q.w === 'Clay'); return `F = Δp ÷ t = ${r.J} ÷ ${(r.t / 1000).toFixed(3)} = ${(r.J / r.t * 1000).toFixed(1)} N`; }, '', { tol: 0.04, hints: ['Force = impulse ÷ time, with milliseconds turned into seconds.'] }),
    X('A museum will lend you a vase to ride on the cart if the force never exceeds 6 N at 0.50 m s⁻¹ or faster. Prove it can be done.', [{ wall: 'spring', v: 0.5 }], r => r.F <= 6 && r.v >= 0.5, r => r.v < 0.5 ? 'That was too slow. Use at least 0.50 m s⁻¹.' : `The peak was ${r.F.toFixed(1)} N. The vase is in pieces.`, 'Spread the stop over a longer time and the force falls. Airbags, helmets and bent knees all work this way.', { hint: 'Which wall gave the longest contact time?' }),
  ],
  lesson: [
    ['p', 'Jump from a wall and you bend your knees without thinking. Your body knows a law of physics: to stop is unavoidable, but to stop <i>slowly</i> hurts less.'], ['p', 'Write Newton’s second law as he did himself, in terms of momentum:'], ['eq', 'F = \\frac{Δ(mv)}{Δt}     ⇒     FΔt = mv − mu'],
    ['p', 'The product $FΔt$ is the <b>impulse</b>. When the force varies, as it does in any real blow, the impulse is the area under the graph of force against time.'], ['fig', 'plot', 'Two stops with equal areas: one brief and fierce, one long and mild.', { k: 'peak', k2: 'hump', x: 't', y: 'F' }],
    ['ex', 'A 0.16 kg cricket ball at 30 m s⁻¹ is caught in 0.080 s. Find the average force.', '$F = 0.16 × 30 ÷ 0.080 = 60$ N. If the hands do not give, 0.010 s means 480 N.'],
    ['tip', 'If the body <b>bounces back</b>, the change is $m(u + v)$, which is larger than for a dead stop. Losing this sign is the classic mistake.'], ['tip', 'Full marks for a safety question: “The change in momentum is the same. The time is longer. Since $F = Δp/Δt$, the force is smaller.”'],
    ['deep', 'The law works for streams too. A hose that throws $μ$ kilograms of water per second at speed $v$ pushes back with $F = μv$. A rocket engine is a hose of fire.'],
  ],
  exam: [
    ['A force of 25 N acts for 0.40 s. What is the impulse?', 10, 'N s', '25 × 0.40 = 10 N s.'],
    ['A 0.060 kg tennis ball arrives at 20 m s⁻¹ and is hit straight back at 30 m s⁻¹. What is the change in momentum?', 3, 'kg m s⁻¹', '0.060 × (20 + 30) = 3.0 kg m s⁻¹.'],
    ['That hit lasts 5.0 ms. What is the average force?', 600, 'N', '3.0 ÷ 0.0050 = 600 N.'],
    ['An airbag reduces injury by', ['reducing the change in momentum', 'increasing the time taken to stop', 'increasing the force'], 1, 'The change in momentum is fixed by the crash. A longer time means a smaller force.'],
  ],
}),
make({
  id: 'ballistic', ch: 5, name: 'The ballistic pendulum', tag: 'Weigh the speed of a bullet with a block and a ruler.',
  chalk: ['impact: mv = (m + M)V', 'swing: V = √(2gh)', 'use each law in its place'],
  p: { M: 200 }, secret: () => ({ v: rnd(24, 38, 1) }), dt: 0.0005, go: 'Fire the pellet', snd: 'clack', view: { at: [0, 0, 0.34], w: 1.25, h: 0.75, el: 5 }, speeds: [0.1, 0.25, 1],
  ctl: [S('M', 'Mass of the block', 'g', 100, 400, 50)], init: b => Object.assign(b.s, { x: -0.5, th: 0, w: 0 }),
  tick(b, dt) { const s = b.s; if (!s.hit) { s.x += b.p.v * dt; if (s.x >= -0.035) { s.hit = 1; s.w = 5 * b.p.v / (5 + b.p.M) / 0.55; b.sound('thud'); } return; } s.w -= G / 0.55 * Math.sin(s.th) * dt; s.th += s.w * dt; if (s.w <= 0 && s.top === undefined) s.top = s.th; }, end: b => b.s.top !== undefined,
  read: b => ({ M: b.p.M, h: n(0.55 * (1 - Math.cos(b.s.top)) * 100, 0.03, 2) }), cols: [['M', 'block / g', 0], ['h', 'rise / cm', 2]], show: (b, r) => [r ? r.h.toFixed(2) : '–', 'cm risen'], sp: [0.42, -0.14, 0],
  scene(k, b) { for (const x of [-0.16, 0.16]) for (const y of [-0.08, 0.08]) k.cyl(0.005, 0.66, 'steel', [x, y, 0.33]); k.box(0.36, 0.2, 0.02, 'walnut', [0, 0, 0.66]); const bl = k.group(), wood = k.box(0.08, 0.07, 0.07, 'oak', [0, 0, 0], bl), w = Array.from({ length: 6 }, (_, i) => k.box(0.07, 0.06, 0.008, 'iron', [0, 0, 0.04 + i * 0.009], bl)); const R = [[-0.035, -0.03], [0.035, -0.03], [-0.035, 0.03], [0.035, 0.03]].map(() => k.rope(0.001, 'string')), pel = k.sph(0.007, 'lead'), gun = k.group([-0.58, 0, 0.105]); k.cyl(0.013, 0.16, 'black', [0, 0, 0], 'x', gun); k.box(0.05, 0.02, 0.1, 'walnut', [-0.05, 0, -0.05], gun); k.ruler(0.3, 0.03, [0.2, 0.09, 0.06], 'z');
    return () => { const s = b.s, x = 0.55 * Math.sin(s.th), z = 0.65 - 0.55 * Math.cos(s.th) + 0.005; bl.position.set(x, 0, z); w.forEach((q, i) => q.visible = i < (b.p.M - 100) / 50); [[-0.035, -0.03], [0.035, -0.03], [-0.035, 0.03], [0.035, 0.03]].forEach(([a, y], i) => R[i].set([a, y, 0.65], [x + a, y, z + 0.035])); pel.visible = b.running || b.s.fin; pel.position.set(s.hit ? x - 0.036 : s.x, 0, s.hit ? z : 0.105); }; },
  steps: [
    W('A pellet buries itself in a hanging block, and the two swing up together. In the instant of impact, which quantity is <i>not</i> conserved?', ['Momentum', 'Kinetic energy', 'Mass'], 1, 'Tearing into wood takes energy, and most of the pellet’s kinetic energy becomes heat. Momentum survives, because only the pellet and the block push on each other.'),
    M('The pellet has a mass of 5.0 g. Fire it into blocks of four different masses and note how far each rises.', 'M', 4, [100, 200, 300, 400].map(M => ({ M })), { gap: 40, hint: 'Change the mass of the block between shots.', reveal: true }),
    Q('Take your last shot. On the way <i>up</i>, energy is conserved. How fast did the block begin to move?', 'V', 'm s⁻¹', b => Math.sqrt(2 * G * last(b).h / 100), b => `V = √(2 × 9.81 × ${(last(b).h / 100).toFixed(4)}) = ${Math.sqrt(2 * G * last(b).h / 100).toFixed(3)} m s⁻¹`, '', { hints: ['V = √(2gh), with h in metres.'] }),
    Q('In the <i>impact</i>, momentum is conserved: 5.0 × v = (5.0 + M) × V. How fast was the pellet?', 'v', 'm s⁻¹', b => (5 + last(b).M) / 5 * Math.sqrt(2 * G * last(b).h / 100), b => `v = ${5 + last(b).M} × ${Math.sqrt(2 * G * last(b).h / 100).toFixed(3)} ÷ 5.0 = ${((5 + last(b).M) / 5 * Math.sqrt(2 * G * last(b).h / 100)).toFixed(1)} m s⁻¹`, 'A speed no stopwatch in the room could catch, found with a ruler.', { truth: b => b.p.v, tt: 1.6 }),
    F('Check it with all your shots. Since V = mv ÷ (m + M), plot V against 1/(m + M). The gradient is the momentum of the pellet.', ['1/(m+M) / kg⁻¹', r => 1000 / (5 + r.M)], ['V / m s⁻¹', r => Math.sqrt(2 * G * r.h / 100)], true, 'kg m s⁻¹', { say: b => `Divide by 0.0050 kg: v = ${(b.fit.m / 0.005).toFixed(1)} m s⁻¹, from every shot together.` }),
    Q('What percentage of the pellet’s kinetic energy was lost in your last shot? It is M ÷ (m + M).', 'loss', '%', b => 100 * last(b).M / (5 + last(b).M), b => `${last(b).M} ÷ ${last(b).M + 5} × 100 = ${(100 * last(b).M / (5 + last(b).M)).toFixed(1)}%`, 'Had you set ½mv² equal to mgh from the start, your answer would have been wildly wrong. That is the trap in this famous problem.'),
  ],
  lesson: [
    ['p', 'In 1742 Benjamin Robins hung up a heavy block of wood and shot at it. Until then nobody knew how fast a musket ball flew. The guesses were wrong by thousands of feet a second.'],
    ['h', 'Two acts, two laws'], ['p', '<b>Act one: the impact.</b> It is over in a thousandth of a second. Energy is squandered in splinters and heat, but momentum is conserved.'], ['eq', 'mv = (m + M)V'], ['p', '<b>Act two: the swing.</b> The strings pull at right angles to the motion and do no work. Now mechanical energy is conserved.'], ['eq', '\\frac{1}{2}(m + M)V^{2} = (m + M)gh'], ['p', 'Put them together:'], ['eq', 'v = \\frac{m + M}{m}\\sqrt{2gh}'],
    ['fig', 'chain', 'Keep the two stages apart.', { t: 'pellet flies|impact: mv|swing: energy' }],
    ['ex', 'A 10 g bullet lodges in a 1.99 kg block, which rises 5.0 cm. Find the speed of the bullet.', '$V = \\sqrt{2 × 9.81 × 0.050} = 0.99$ m s⁻¹. $v = 2.00 × 0.99 ÷ 0.010 = 198$ m s⁻¹.'],
    ['tip', 'Never write ½mv² = (m + M)gh for this problem. It treats the impact as elastic, and examiners set the question to catch exactly that.'],
    ['deep', 'Why may we ignore gravity and the strings during the impact? Their forces are finite and the time is nearly nothing, so their impulse $FΔt$ is nearly nothing. Only the enormous force of impact counts.'],
  ],
  exam: [
    ['A 0.020 kg dart at 15 m s⁻¹ sticks in a 0.28 kg block at rest. How fast do they move together?', 1, 'm s⁻¹', '0.020 × 15 ÷ 0.30 = 1.0 m s⁻¹.'],
    ['How high does that block swing, in cm? (g = 9.81)', 100 / 19.62, 'cm', 'h = V² ÷ 2g = 1.0 ÷ 19.62 = 0.051 m = 5.1 cm.'],
    ['In a perfectly inelastic collision the bodies', ['bounce apart', 'stick together', 'stop'], 1, 'They share one final velocity.'],
    ['When a pellet embeds in a block, most of its kinetic energy', ['goes into the swing', 'becomes heat and damage', 'disappears'], 1, 'The energy in the swing is only the small fraction m ÷ (m + M).'],
  ],
}),
make({
  id: 'eggdrop', ch: 5, name: 'The egg drop', tag: 'Save the egg with as little padding as you can.',
  chalk: ['Fd = mgh', 'more distance to stop', 'less force on the shell'],
  p: { h: 0.6, pad: 'foam', t: 2 }, dt: 0.0005, go: 'Drop the egg', view: { at: [0, 0, 0.62], w: 0.95, h: 1.35, el: 4 },
  ctl: [S('h', 'Height', 'm', 0.2, 1.2, 0.1, 1), O('pad', 'Padding', Object.entries(PAD).map(([k, v]) => [k, v[0]])), S('t', 'Thickness', 'cm', 1, 10, 0.5, 1)], init: b => Object.assign(b.s, { z: b.p.h, v: 0 }),
  tick(b, dt) { const s = b.s; if (s.z > 0) { s.v += G * dt; s.z -= s.v * dt; if (s.z <= 0) { s.vi = s.v; s.d = crush(b.p); s.F = 0.06 * s.vi ** 2 / 2 / s.d; b.sound(s.F > 35 ? 'splat' : 'thud'); } } else if (s.v > 0) { s.v -= s.vi ** 2 / 2 / s.d * dt; s.z -= Math.max(0, s.v) * dt; if (s.z < -s.d) s.z = -s.d; } }, end: b => b.s.d && b.s.v <= 0,
  read: b => ({ pad: PAD[b.p.pad][0], h: b.p.h, d: round(b.s.d * 100, 2), F: n(b.s.F, 0.01 * b.s.F, 1), r: b.s.F > 35 ? 'broken' : 'safe', t: b.p.t }), cols: [['pad', 'padding'], ['h', 'h / m', 1], ['d', 'gave / cm', 2], ['F', 'force / N', 1], ['r', 'egg']],
  scene(k, b) { k.ruler(1.25, 0.035, [-0.2, 0.04, 0.02], 'z'); const pads = Object.fromEntries(Object.entries(PAD).map(([q, v]) => [q, k.rbox(0.22, 0.18, 1, v[2], [0, 0, 0])])), egg = k.add(new k.THREE.SphereGeometry(0.024, 28, 20).scale(1, 1, 1.3), k.paint('#e9c9a4')), mess = k.group(); k.cyl(0.05, 0.003, 'white', [0, 0, 0], 'z', mess); k.sph(0.018, 'gold', [0.005, 0, 0.004], mess).scale.z = 0.4; for (let i = 0; i < 7; i++) { const s = k.box(0.014, 0.01, 0.002, k.paint('#e9c9a4'), [0.04 * Math.cos(i), 0.035 * Math.sin(i * 2), 0.004], mess); s.rotation.set(i, i * 0.4, i); } k.box(0.3, 0.24, 0.02, 'walnut', [0, 0, 0.01]);
    return () => { const T = b.p.pad === 'none' ? 0.002 : b.p.t / 100, c = b.s.d ? Math.min(T * 0.8, Math.max(0, -b.s.z)) : 0; for (const q in pads) { pads[q].visible = q === b.p.pad && q !== 'none'; pads[q].scale.z = T; pads[q].position.z = 0.02 + T / 2; } const dead = b.s.F > 35 && b.s.v <= 0; egg.visible = !dead; egg.position.z = 0.02 + T + 0.031 + Math.max(0, b.s.z) - c; mess.visible = dead; mess.position.z = 0.022 + T; }; },
  steps: [
    W('An egg falls on to foam. If the foam is twice as thick and gives twice as far, the force on the egg is', ['doubled', 'halved', 'unchanged'], 1, 'The same energy must be taken out over twice the distance. Since F × d is fixed, twice the d means half the F.'),
    D('First a sacrifice. Drop one from 0.6 m on to the bare board.', [{ pad: 'none' }], { set: { h: 0.6, pad: 'none' }, lock: ['h', 'pad', 't'], say: b => `The board gave less than a millimetre, so the force reached ${last(b).F.toFixed(0)} N. A shell breaks at about 35 N.` }),
    M('Now try four thicknesses of foam, all from 0.6 m.', 't', 4, [1, 2, 4, 6].map(t => ({ t })), { gap: 0.9, where: r => r.pad === 'Foam' && r.h === 0.6, set: { h: 0.6, pad: 'foam', t: 2 }, lock: ['h', 'pad'], reveal: true, hint: 'Change the thickness by 1 cm or more.' }),
    F('Plot the force against 1/d, where d is the distance that the foam gave.', ['1/d / m⁻¹', r => 100 / r.d], ['F / N', r => r.F], true, 'N m', { where: r => r.pad === 'Foam' && r.h === 0.6, say: 'A straight line, so F × d is constant. That constant is the energy which the foam had to absorb.' }),
    Q('Check it. The egg has a mass of 0.060 kg and falls 0.60 m. What is its energy on landing?', 'E', 'J', () => 0.06 * G * 0.6, () => 'E = mgh = 0.060 × 9.81 × 0.60 = 0.353 J', b => `Your gradient was ${b.fit.m.toFixed(3)} N m, and a newton-metre is a joule.`),
    X('The contest: save the egg from the full 1.2 m using no more than 4 cm of padding.', [{ pad: 'foam', t: 3.5 }], r => r.h === 1.2 && r.r === 'safe' && r.t <= 4, r => r.r === 'broken' ? `${r.F.toFixed(0)} N. Omelette. The shell can take 35 N.` : 'Safe, but the padding is too thick. Use 4 cm or less.', 'Saved! You could have cut it finer still. The very least that works is 3.0 cm.', { set: { h: 1.2, t: 2 }, lock: ['h'], hints: ['The energy is 0.060 × 9.81 × 1.2 = 0.71 J. Divide it by 35 N to get the distance needed.', 'Foam gives 70% of its thickness and tissue 35%.'] }),
  ],
  lesson: [
    ['p', 'An eggshell is a third of a millimetre thick, and yet it can survive a fall from a roof. It is not falling that breaks eggs. It is stopping.'], ['p', 'On landing, the egg’s kinetic energy must go to zero. The padding does negative work: a force $F$ through a stopping distance $d$.'], ['eq', 'Fd = \\frac{1}{2}mv^{2} = mgh     ⇒     F = \\frac{mgh}{d}'],
    ['p', 'You cannot change $m$, $g$ or $h$. The designer has only $d$ to play with. Everything soft, from straw and airbags to car bonnets, is a way to buy stopping distance.'],
    ['fig', 'plot', 'Force falls as the stopping distance grows.', { k: 'inv', x: 'd', y: 'F' }],
    ['ex', 'A 0.060 kg egg lands at 5.0 m s⁻¹ and stops in 4.0 cm. What is the average force?', '$F = \\frac{1}{2} × 0.060 × 25 ÷ 0.040 = 19$ N. It is safe.'],
    ['tip', 'You may explain it in two ways, and both earn full marks. By energy: larger distance, smaller force. By momentum: longer time, smaller force.'],
    ['tip', 'The other plan is to reduce the landing speed with a parachute, which lets air do the work on the way down.'],
    ['deep', 'A shell is far stronger pressed at its ends than at its side. The curve turns the load into pure squeezing, and shell, like stone, is strong in compression and weak in tension. Every dome and arch is an egg.'],
  ],
  exam: [
    ['A 70 kg person lands at 6.0 m s⁻¹ and bends their knees through 0.50 m. What is the average resultant force that stops them?', 2520, 'N', '½ × 70 × 36 ÷ 0.50 = 2520 N.'],
    ['Without bending, they would stop in 0.02 m. The force would be', ['25 times smaller', 'the same', '25 times larger'], 2, '0.50 ÷ 0.02 = 25.'],
    ['Crumple zones on cars protect passengers because they', ['make the car stiffer', 'increase the stopping distance and time', 'reduce the mass of the car'], 1, 'More distance and more time mean less force.'],
    ['An egg of mass 0.050 kg falls 2.0 m. What energy must the padding absorb? (g = 9.81)', 0.981, 'J', '0.050 × 9.81 × 2.0 = 0.98 J.'],
  ],
}),
make({
  id: 'restitution', ch: 5, name: 'Coefficient of restitution', tag: 'Give every floor a number for its bounciness.',
  chalk: ['e = speed after ÷ speed before', 'e = 1 perfectly elastic', 'e = 0 it sticks'],
  p: { f: 'steel', h: 80 }, secret: () => ({ hid: pickOne(['steel', 'oak', 'rubber', 'felt']) }), dt: 0.0005, go: 'Drop it', view: { at: [0, 0, 0.5], w: 0.95, h: 1.08, el: 6 },
  ctl: [O('f', 'Floor', Object.entries(FLOOR).map(([k, v]) => [k, v[0]])), S('h', 'Drop height', 'cm', 10, 90, 5)], init: b => Object.assign(b.s, { z: b.p.h / 100, v: 0, n: 0, tb: [] }),
  tick(b, dt) { const s = b.s, e = FLOOR[b.p.f][1]; s.v -= G * dt; s.z += s.v * dt; if (s.z <= 0 && s.v < 0) { if (!s.n) { s.v1 = -s.v; s.v2 = -s.v * e; } s.z = 0; s.v *= -e; s.n++; s.tb.push(b.sim.time); b.sound('clack', Math.min(1, s.v / 3)); } }, end: b => b.s.n >= 2, on: true,
  read: b => ({ f: FLOOR[b.p.f][0], v1: n(b.s.v1, 0.01, 2), v2: n(b.s.v2, 0.01, 2), t: round(b.s.tb[1] - b.s.tb[0], 3) }), cols: [['f', 'floor'], ['v1', 'down / m s⁻¹', 2], ['v2', 'up / m s⁻¹', 2], ['t', 'gap / s', 3]], show: (b, r) => [r ? r.v2.toFixed(2) : '–', 'm s⁻¹ after'], sp: [0.34, -0.1, 0],
  scene(k, b) { const fl = Object.fromEntries(Object.entries(FLOOR).map(([q, v]) => [q, k.rbox(0.32, 0.24, 0.03, v[2], [0, 0, 0.015])])); k.ruler(0.95, 0.035, [-0.12, 0.04, 0.03], 'z'); const ball = k.sph(0.02, 'steel'), pan = k.panel([-0.36, 0.1, 0.05], 0.36, 0.3, { px: 560 });
    return () => { for (const q in fl) fl[q].visible = q === b.p.f; if (b.s.n > 7) b.running = false; ball.position.set(0, 0, 0.05 + b.s.z); pan.draw(b.s.tb.length + b.p.f, (c, w, h) => { c.fillStyle = '#0f1c1a'; c.fillRect(0, 0, w, h); k.text(c, 'sound of the bounces', w / 2, 42, 30, '#bfe0c8'); c.strokeStyle = '#6fe09a'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, h * 0.6); const T = b.s.tb, t0 = T[0] || 0; for (let x = 0; x < w; x++) { const t = (x - 30) / (w - 40) * 2.6; let y = 0; T.forEach((q, i) => { const d = t - (q - t0); if (d >= 0 && d < 0.05) y = Math.sin(d * 700) * Math.exp(-d * 60) * 120 * FLOOR[b.p.f][1] ** i; }); c.lineTo(x, h * 0.6 - y); } c.stroke(); }); }; },
  steps: [
    W('A steel ball bounces on steel, then on carpet. Which floor gives back more of its speed?', ['Steel', 'Carpet', 'Both the same'], 0, 'Hard does not mean dead. Good steel springs back almost perfectly. Carpet bends easily and then fails to return what it took.'),
    M('Drop the ball from 80 cm on to all four floors.', 'f', 4, Object.keys(FLOOR).map(f => ({ f })), { set: { h: 80 }, lock: ['h'], reveal: true, hint: 'Choose each floor in turn.' }),
    Q('What is the coefficient of restitution on oak? It is the speed after the bounce divided by the speed before.', 'e', '', b => { const r = last(b, q => q.f === 'Oak boards'); return r.v2 / r.v1; }, b => { const r = last(b, q => q.f === 'Oak boards'); return `e = ${r.v2} ÷ ${r.v1} = ${(r.v2 / r.v1).toFixed(2)}`; }, 'It has no unit, because it is a ratio of two speeds.', { truth: 0.76, tt: 0.03 }),
    M('Is e the same at every speed? Use the rubber mat and four different heights.', 'v1', 4, [10, 30, 55, 90].map(h => ({ h })), { gap: 0.4, where: r => r.f === 'Rubber mat', set: { f: 'rubber' }, lock: ['f'], hint: 'Change the height by 20 cm or so.' }),
    F('Plot the speed after against the speed before.', ['before / m s⁻¹', r => r.v1], ['after / m s⁻¹', r => r.v2], true, '', { where: r => r.f === 'Rubber mat', say: 'One straight line through the origin, so e hardly depends on speed. It belongs to the pair of materials.' }),
    Q('A ball is dropped from 1.00 m on to a floor with e = 0.80. How high does it bounce, in cm?', 'h', 'cm', () => 64, () => 'v² ∝ h, so h₂ = e² × h₁ = 0.64 × 100 = 64 cm', 'Speed is kept in the ratio e, and height and energy in the ratio e².', { hints: ['Height goes as the square of speed.'] }),
  ],
  lesson: [
    ['p', 'Between the perfect bounce and the dead splat lies every real collision. Newton measured this with balls of glass, cork, wool and steel, and found that each pair of materials has its own fixed number.'],
    ['eq', 'e = \\frac{\\t{speed of separation}}{\\t{speed of approach}}'], ['p', '$e = 1$ is <b>perfectly elastic</b>: no kinetic energy is lost. $e = 0$ is <b>perfectly inelastic</b>: the bodies do not separate at all. For a ball on a fixed floor it is simply speed after over speed before.'],
    ['fig', 'plot', 'Speed after against speed before, for two floors.', { k: 'line', k2: 'flat', x: 'before', y: 'after', t: 'gradient = e', ty: 104 }],
    ['h', 'Listen to it'], ['p', 'You need no camera. After a bounce at speed $v$ the ball is away for a time $2v/g$. So the gaps between successive clicks shrink in the ratio $e$ also. A tape recorder is enough.'],
    ['ex', 'A ball hits the floor at 6.0 m s⁻¹ and leaves at 4.5. Find $e$ and the fraction of energy kept.', '$e = 4.5 ÷ 6.0 = 0.75$. Energy kept: $0.75^{2} = 0.56$.'],
    ['tip', 'Momentum is conserved in <i>every</i> collision between free bodies, elastic or not. Kinetic energy is conserved only when $e = 1$.'],
    ['deep', 'A ball bounces infinitely often, yet stops in a finite time. The gaps form a geometric series, $t + et + e^{2}t + …$, whose sum is $t/(1 − e)$. Zeno would have enjoyed that.'],
  ],
  exam: [
    ['A ball hits the ground at 8.0 m s⁻¹ and rebounds at 6.0 m s⁻¹. What is e?', 0.75, '', '6.0 ÷ 8.0 = 0.75.'],
    ['Two balls approach at a relative speed of 5 m s⁻¹ with e = 0.6. At what speed do they separate?', 3, 'm s⁻¹', '0.6 × 5 = 3 m s⁻¹.'],
    ['A collision with e = 1 conserves', ['momentum only', 'kinetic energy only', 'both momentum and kinetic energy'], 2, 'That is what elastic means.'],
    ['A ball dropped from 2.0 m returns to 0.50 m. What is e?', ['0.25', '0.50', '0.75'], 1, 'e = √(0.50 ÷ 2.0) = 0.50.'],
  ],
}),
];
