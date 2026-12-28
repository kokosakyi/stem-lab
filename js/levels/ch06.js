// Chapter 6. Circular motion and rotation
import { make, model, S, O, W, M, F, P, Q, D, X, Z, n, G, rad, round, jitter, rnd, pickOne, clamp, last, mean } from '../make.js';

const MOONS = { io: ['Io', 5.9, 1.769, '#e6c65a'], europa: ['Europa', 9.4, 3.551, '#d9d2c2'], ganymede: ['Ganymede', 15.0, 7.155, '#a89a86'], callisto: ['Callisto', 26.3, 16.69, '#7d7468'] };
const RJ = 7.15e7, GG = 6.674e-11;
const HOLES = [[-0.09, 0.07], [0.1, 0.06], [0.02, 0.13]];
const CARD = [[-0.12, 0.09], [-0.02, 0.15], [0.05, 0.15], [0.13, 0.07], [0.08, -0.02], [0.1, -0.13], [-0.03, -0.12], [-0.06, -0.02]];
const centroid = (() => { let A = 0, x = 0, y = 0; CARD.forEach(([a, b], i) => { const [c, d] = CARD[(i + 1) % CARD.length], q = a * d - c * b; A += q; x += (a + c) * q; y += (b + d) * q; }); return [x / 3 / A, y / 3 / A]; })();
const spin = p => 0.0125 + 2 * p.m / 1000 * (p.r / 100) ** 2;     // rod and hub, plus two sliding masses
const STOOL = p => 0.6 + 2 * p.m * (p.r / 100) ** 2;
const orbit = (r0, k) => { const v = k * 2 * Math.PI / Math.sqrt(r0), a = 1 / (2 / r0 - v * v / (4 * Math.PI ** 2)); return { v, a, T: a ** 1.5 }; };

export default [
make({
  id: 'whirl', ch: 6, name: 'The whirling stopper', tag: 'What does it cost to keep something going round?',
  chalk: ['a = v² / r, toward the centre', 'F = mv² / r', 'v = 2πr / T'],
  p: { M: 100, r: 60 }, secret: () => ({ m: rnd(14, 24, 0.5) }), T: 6, go: 'Whirl it, 20 turns', snd: 'slide', view: { at: [0, 0, 0.36], w: 1.45, h: 0.85, el: 20 },
  ctl: [S('M', 'Hanging weight', 'g', 50, 300, 25), S('r', 'Radius', 'cm', 30, 70, 5)], read(b) { const T = 2 * Math.PI * Math.sqrt(b.p.m * b.p.r / 100 / b.p.M / G); return { M: b.p.M, r: b.p.r, t: n(20 * T, 0.06, 2) }; }, cols: [['M', 'weight / g', 0], ['r', 'r / cm', 0], ['t', '20 turns / s', 2]],
  show: (b, r) => [r ? r.t.toFixed(2) : '–', 'seconds for 20 turns'], sp: [0.55, -0.28, 0], sw: 0.18,
  scene(k, b) { const z = 0.42; k.stand([0, 0, 0], 0.18, 0); k.cyl(0.011, 0.24, 'glass', [0, 0, 0.3]); const st = k.group(); k.cyl(0.018, 0.04, 'rubber', [0, 0, 0], 'x', st); const s1 = k.rope(0.0015, 'string'), w = k.weight(100), s2 = k.rope(0.0015, 'string'), tr = k.line(90, '#ffd98a'), F1 = k.arrow('#c22a18', 0.005); let a = 0;
    return (dt = 0) => { const go = b.running || b.s.fin, T = 2 * Math.PI * Math.sqrt(b.p.m * b.p.r / 100 / b.p.M / G), r = b.p.r / 100; if (b.running) a += dt * 2 * Math.PI / T * 0.5; const p = go ? [r * Math.cos(a), r * Math.sin(a), z] : [0.02, 0, z - 0.02]; st.position.set(...p); st.rotation.z = a; s1.set([0, 0, z], p); const c = Math.cbrt(b.p.M / 100), h = 0.05; w.group.scale.setScalar(c); w.group.position.set(0.0, -0.09, h); s2.set([0, 0, 0.185], [0, -0.09, h + w.h * c]); tr.mesh.visible = go; tr.set(u => [r * Math.cos(u * 6.283), r * Math.sin(u * 6.283), z]); if (go) F1.set([p[0] * 0.95, p[1] * 0.95, z], [-p[0] * 0.35, -p[1] * 0.35, 0]); else F1.hide(); }; },
  steps: [
    W('A stopper is whirled in a circle at steady <i>speed</i>. Is it accelerating?', ['No, the speed is steady', 'Yes, outward', 'Yes, toward the centre'], 2, 'Velocity has a direction, and the direction keeps changing. The change always points inward, and so does the force that causes it.'),
    M('The hanging weight pulls the string and supplies the inward force. Keep r at 60 cm and use five different weights. The film runs at half speed.', 'M', 5, [50, 100, 150, 200, 300].map(M => ({ M })), { gap: 20, where: r => r.r === 60, set: { r: 60 }, lock: ['r'], reveal: true, hint: 'Change the weight by 25 g or more.' }),
    Q('For your last run, find the speed of the stopper.', 'v', 'm s⁻¹', b => 2 * Math.PI * 0.6 * 20 / last(b).t, b => `T = ${last(b).t} ÷ 20 = ${(last(b).t / 20).toFixed(3)} s; v = 2π × 0.60 ÷ ${(last(b).t / 20).toFixed(3)} = ${(2 * Math.PI * 12 / last(b).t).toFixed(2)} m s⁻¹`, '', { hints: ['T is the time for one turn. Divide by 20.', 'v = 2πr ÷ T, with r = 0.60 m.'] }),
    M('Now keep the weight at 150 g and try at least three other radii.', 'r', 4, [30, 45, 60, 70].map(r => ({ r })), { gap: 4, where: r => r.M === 150, set: { M: 150 }, lock: ['M'], hint: 'Four radii in all with 150 g.' }),
    F('Put every reading on one graph: the force (weight in newtons) against v²/r.', ['v²/r / m s⁻²', r => (2 * Math.PI * r.r / 100 * 20 / r.t) ** 2 / (r.r / 100)], ['F / N', r => r.M / 1000 * G], true, 'kg', { say: 'One line for all weights and all radii. F = mv²/r.' }),
    Q('The gradient is the mass of the stopper in kilograms. What is it in grams?', 'm', 'g', b => 1000 * b.fit.m, b => `m = ${b.fit.m.toFixed(4)} kg = ${(1000 * b.fit.m).toFixed(1)} g`, 'You have weighed the stopper by whirling it.', { truth: b => b.p.m, tt: 0.8 }),
    Z('The string breaks. Which way does the stopper fly?', ['Straight outward', 'Along the tangent', 'Onward in a circle'], 1, 'With no force, it keeps the velocity that it had. That points along the tangent.', { hint: 'Which way was it moving at that moment?' }),
  ],
  lesson: [
    ['p', 'A body left to itself moves in a straight line. To bend its path you must keep pulling it aside. For a circle, the pull must always point to the centre.'], ['fig', 'circle', 'Velocity along the tangent, force toward the centre.', {}], ['p', 'The force changes only the direction of the motion and never the speed, because it is always at right angles to the velocity. The acceleration it produces is'], ['eq', 'a = \\frac{v^{2}}{r}     F = \\frac{mv^{2}}{r}'],
    ['p', 'This is called a <b>centripetal</b> (centre-seeking) force. It is not a new kind of force. It is whatever does the job: the tension in a string, the friction of tyres, the gravity of the Sun.'], ['eq', 'v = \\frac{2πr}{T} = ωr'],
    ['ex', 'A 900 kg car takes a bend of radius 50 m at 15 m s⁻¹. What friction does it need?', '$F = 900 × 225 ÷ 50 = 4050$ N.'],
    ['tip', 'Never draw a “centrifugal force” on the body. If you are asked what provides the centripetal force, name a real force.'], ['tip', 'Double the speed and the force needed is <i>four</i> times as great. That is why bends have speed limits.'],
    ['deep', 'You can get the formula with no more than similar triangles. In a short time the velocity arrow turns through the same small angle as the radius. So $Δv/v = vΔt/r$, and $Δv/Δt = v^{2}/r$.'],
  ],
  exam: [
    ['A 0.20 kg ball moves at 5.0 m s⁻¹ in a circle of radius 1.0 m. What force is needed?', 5, 'N', '0.20 × 25 ÷ 1.0 = 5.0 N.'],
    ['A point on a wheel of radius 0.30 m turns once in 0.50 s. What is its speed?', 0.6 * Math.PI / 0.5, 'm s⁻¹', '2π × 0.30 ÷ 0.50 = 3.77 m s⁻¹.'],
    ['What provides the centripetal force on the Moon?', ['The Moon’s own motion', 'The Earth’s gravity', 'A centrifugal force'], 1, 'Gravity pulls it always toward the Earth.'],
    ['The speed in a circle is doubled at the same radius. The force needed becomes', ['twice as great', 'four times as great', 'half as great'], 1, 'F depends on v².'],
  ],
}),
make({
  id: 'conical', ch: 6, name: 'The conical pendulum', tag: 'Spin a bob and it climbs. Why can it never quite go level?',
  chalk: ['T cos θ = mg', 'T sin θ = mω²r', 'cos θ = g / (ω²L)'],
  p: { rpm: 60, L: 50 }, T: 5, dt: 0.002, go: 'Start the motor', view: { at: [0, 0, 0.42], w: 1.2, h: 0.9, el: 14 },
  ctl: [S('rpm', 'Motor speed', 'rpm', 40, 120, 5), S('L', 'String length', 'cm', 30, 60, 10)],
  init(b) { const w = b.p.rpm * Math.PI / 30, c = G / (w * w * b.p.L / 100); b.s.w = w; b.s.th = c >= 1 ? 0 : Math.acos(c); b.s.a = 0; }, tick(b, dt) { const f = Math.min(1, b.sim.time / 2.5); b.s.a += b.s.w * f * dt; b.s.now = b.s.th * f * f * (3 - 2 * f); },
  on: true, read: b => ({ L: b.p.L, rpm: b.p.rpm, th: b.s.th ? n(b.s.th / rad, 0.07, 1) : 0 }), cols: [['L', 'L / cm', 0], ['rpm', 'rpm', 0], ['th', 'θ / °', 1]], show: (b, r) => [r ? r.th.toFixed(1) : '–', 'degrees'], sp: [0.42, -0.22, 0],
  scene(k, b) { k.stand([-0.42, 0.1, 0], 0.88, 0); k.cyl(0.005, 0.45, 'steel', [-0.2, 0.05, 0.86], 'x'); k.cyl(0.03, 0.06, 'black', [0, 0, 0.87]); k.cyl(0.004, 0.04, 'brass', [0, 0, 0.825]); const s = k.rope(0.0015, 'string'), bob = k.sph(0.024, 'red'), tr = k.line(90, '#ffd98a'), vert = k.rope(0.0008, 'ghost'), Wt = k.arrow('#c22a18', 0.004), T = k.arrow('#2f62b5', 0.004); k.cyl(0.003, 0.02, 'brass', [0, 0, 0.01]);
    return () => { const th = b.s.now || 0, L = b.p.L / 100, a = b.s.a || 0, r = L * Math.sin(th), z = 0.81 - L * Math.cos(th), p = [r * Math.cos(a), r * Math.sin(a), z]; bob.position.set(...p); s.set([0, 0, 0.81], p); tr.mesh.visible = th > 0.02; tr.set(u => [r * Math.cos(u * 6.283), r * Math.sin(u * 6.283), z]); Wt.set(p, [0, 0, -0.1]); const q = 0.1 / Math.cos(th) / L; T.set(p, [-p[0] * q, -p[1] * q, (0.81 - z) * q]); }; },
  steps: [
    W('The motor whirls the bob faster and faster. The string swings outward. Can it ever become quite horizontal?', ['Yes, at a high enough speed', 'No, never', 'Only with a light bob'], 1, 'Something must hold the bob up, and the string is the only thing that can. It must always slope a little, so that part of its tension points upward.'),
    M('With L = 50 cm, measure the angle at five speeds of 50 rpm or more.', 'rpm', 5, [50, 60, 75, 95, 120].map(rpm => ({ rpm })), { gap: 4, where: r => r.L === 50 && r.rpm >= 50, set: { L: 50 }, lock: ['L'], reveal: true, hint: 'Raise the speed by 10 rpm or more each time.' }),
    Q('In your last run, what was the angular speed ω in radians per second?', 'ω', 'rad s⁻¹', b => last(b).rpm * Math.PI / 30, b => `ω = ${last(b).rpm} × 2π ÷ 60 = ${(last(b).rpm * Math.PI / 30).toFixed(2)} rad s⁻¹`, '', { hints: ['One turn is 2π radians, and one minute is 60 s.'] }),
    F('Theory says 1/cos θ = ω²L ÷ g. Plot 1/cos θ against ω².', ['ω² / rad² s⁻²', r => (r.rpm * Math.PI / 30) ** 2], ['1/cos θ', r => 1 / Math.cos(r.th * rad)], true, 's²', { where: r => r.L === 50 && r.rpm >= 50 }),
    Q('The gradient is L ÷ g, with L = 0.50 m. What is g?', 'g', 'm s⁻²', b => 0.5 / b.fit.m, b => `g = 0.50 ÷ ${b.fit.m.toFixed(5)} = ${(0.5 / b.fit.m).toFixed(2)} m s⁻²`, '', { truth: G, tt: 0.25 }),
    X('Below a certain speed the bob will not swing out at all. With L = 30 cm, get an angle between 40° and 50°.', [{ rpm: 65 }], r => r.L === 30 && r.th >= 40 && r.th <= 50, r => `The angle was ${r.th}°.`, 'A shorter string needs a higher speed for the same angle.', { set: { L: 30 }, lock: ['L'], hints: ['ω² = g ÷ (L cos θ). Try θ = 45°.', 'Then rpm = ω × 60 ÷ 2π.'] }),
  ],
  lesson: [
    ['p', 'Hang a bob on a string and set it moving in a level circle. The string sweeps out a cone. Only two forces act on the bob, its weight and the tension, and between them they do two jobs.'], ['p', '<b>Upward</b>, the tension must hold the bob up. <b>Inward</b>, it must bend the path into a circle.'], ['eq', 'T \\t{cos }θ = mg     T \\t{sin }θ = mω^{2}r'],
    ['fig', 'circle', 'Seen from above. The sideways part of the tension points to the centre.', { f: 'T sin θ' }], ['p', 'With $r = L \\t{sin }θ$ the second gives $T = mω^{2}L$. Put it into the first and the mass vanishes:'], ['eq', '\\t{cos }θ = \\frac{g}{ω^{2}L}'],
    ['ex', 'A bob on a 0.80 m string goes round at 5.0 rad s⁻¹. What is the angle?', '$\\t{cos }θ = 9.81 ÷ (25 × 0.80) = 0.49$, so θ = 61°.'],
    ['p', 'The mass does not matter. On a fairground chair ride, grown-ups and children, and even empty seats, hang at the same angle.'],
    ['tip', 'Divide the two force equations and you get $\\t{tan }θ = v^{2}/rg$. The same line solves the banked road and the turning aeroplane. Learn it once.'],
    ['deep', 'James Watt used two such bobs to govern his steam engines. If the engine ran too fast, the bobs flew out and closed the valve. It was among the first machines to control itself, and Maxwell’s paper upon it founded control theory.'],
  ],
  exam: [
    ['What is 90 revolutions per minute in rad s⁻¹?', 3 * Math.PI, 'rad s⁻¹', '90 × 2π ÷ 60 = 9.42 rad s⁻¹.'],
    ['A 0.50 kg bob hangs at 60° to the vertical as it circles. What is the tension? (g = 9.81)', 9.81, 'N', 'T = mg ÷ cos 60° = 4.905 ÷ 0.5 = 9.81 N.'],
    ['If the mass of the bob is doubled at the same speed, the angle', ['increases', 'decreases', 'stays the same'], 2, 'Mass cancels.'],
    ['The horizontal part of the tension provides', ['the weight', 'the centripetal force', 'nothing'], 1, 'It is the only horizontal force on the bob.'],
  ],
}),
make({
  id: 'banked', ch: 6, name: 'Banked curves', tag: 'Tilt the road until even ice will hold the car.',
  chalk: ['tan θ = v² / (rg)', 'the road’s push leans inward', 'no friction needed'],
  p: { th: 20, v: 1, surf: 'ice' }, dt: 0.002, go: 'Send the car round', view: { at: [0, 0, 0.12], w: 1.5, h: 0.72, el: 34 }, secret: () => ({ r: 0.45 }),
  ctl: [S('th', 'Bank angle', '°', 0, 45, 1), S('v', 'Speed', 'm s⁻¹', 0.4, 2.6, 0.01, 2), O('surf', 'Road', [['ice', 'Wet ice'], ['dry', 'Dry rubber']])], init: b => Object.assign(b.s, { a: Math.PI, d: 0, u: 0 }),
  tick(b, dt) { const s = b.s, t = b.p.th * rad, r = 0.45, mu = b.p.surf === 'ice' ? 0 : 0.6; s.a += b.p.v / r * dt; const pull = b.p.v ** 2 / r * Math.cos(t) - G * Math.sin(t), hold = mu * (G * Math.cos(t) + b.p.v ** 2 / r * Math.sin(t)), net = Math.abs(pull) <= hold && !s.u ? 0 : pull - Math.sign(pull) * hold; s.u += net * dt * 0.1; s.d = clamp(s.d + s.u * dt, -0.12, 0.12); }, T: 2.2,
  read(b) { const d = b.s.d; return { th: b.p.th, v: b.p.v, surf: b.p.surf, res: Math.abs(d) < 0.022 ? 'holds' : d > 0 ? 'slid out' : 'slid in', d: round(d * 100, 1) }; }, cols: [['surf', 'road'], ['th', 'bank / °', 0], ['v', 'v / m s⁻¹', 2], ['res', 'result']],
  scene(k, b) { let ring, key; const mk = th => { const w = 0.14, t = th * rad, g = new k.THREE.LatheGeometry([[0.45 - w * Math.cos(t), 0], [0.45 + w * Math.cos(t), 2 * w * Math.sin(t)]].map(p => new k.THREE.Vector2(...p)), 72).rotateX(Math.PI / 2); if (!ring) { ring = k.add(g, new k.THREE.MeshStandardMaterial({ side: 2, roughness: 0.25, color: '#cfe3ea' })); ring.position.z = 0.012; } else { ring.geometry.dispose(); ring.geometry = g; } }; const line = k.line(120, '#a6231c'), car = k.group(); k.rbox(0.09, 0.045, 0.022, 'red', [0, 0, 0.02], car); k.rbox(0.045, 0.038, 0.018, 'black', [-0.005, 0, 0.038], car); for (const x of [-0.028, 0.028]) for (const y of [-0.02, 0.02]) k.cyl(0.01, 0.008, 'black', [x, y, 0.01], 'y', car); k.cyl(0.06, 0.03, 'green', [0, 0, 0.015]);
    return () => { if (key !== b.p.th) mk(key = b.p.th); k.colour(ring, b.p.surf === 'ice' ? '#cfe3ea' : '#5b5550'); const t = b.p.th * rad, mid = 0.14 * Math.sin(t) + 0.014, at = (d, a) => [(0.45 + d * Math.cos(t)) * Math.cos(a), (0.45 + d * Math.cos(t)) * Math.sin(a), mid + d * Math.sin(t)]; line.set(u => { const p = at(0, u * 6.283); p[2] += 0.002; return p; }); car.position.set(...at(b.s.d, b.s.a)); car.rotation.set(0, 0, 0); car.rotateZ(b.s.a + Math.PI / 2); car.rotateX(-t); }; },
  steps: [
    W('A flat road is covered with wet ice and has no friction at all. Can a car go round the bend?', ['Yes, if it goes slowly', 'No, at no speed', 'Yes, if it goes fast'], 1, 'Turning needs an inward force. On flat ice there is nothing to supply one, so the car goes straight on.'),
    D('Try it: no bank, on ice, at any speed.', [{ v: 1 }], { set: { th: 0, surf: 'ice' }, lock: ['th', 'surf'], reveal: true }),
    X('Now bank the road at 20°. The push of the road leans inward. Find the one speed at which the car keeps to the red line, even on ice.', [{ v: 1.27 }], r => r.th === 20 && r.res === 'holds', r => r.res === 'slid out' ? 'It slid out and up. Too fast.' : 'It slid in and down. Too slow.', 'At this speed the sideways part of the road’s push is exactly what the bend demands.', { set: { th: 20, surf: 'ice' }, lock: ['th', 'surf'], hints: ['tan θ = v² ÷ (rg), with r = 0.45 m.', 'v = √(0.45 × 9.81 × tan 20°).'] }),
    X('Find the right speed for 10° too.', [{ v: 0.88 }], r => r.th === 10 && r.res === 'holds', r => r.res === 'slid out' ? 'Too fast.' : 'Too slow.', '', { set: { th: 10 }, lock: ['th', 'surf'] }),
    X('And for 40°.', [{ v: 1.92 }], r => r.th === 40 && r.res === 'holds', r => r.res === 'slid out' ? 'Too fast.' : 'Too slow.', '', { set: { th: 40 }, lock: ['th', 'surf'] }),
    F('Take the runs that held. Plot v² against tan θ.', ['tan θ', r => Math.tan(r.th * rad)], ['v² / m² s⁻²', r => r.v ** 2], true, 'm² s⁻²', { where: r => r.res === 'holds' && r.surf === 'ice' && r.th > 0, loose: 0.1 }),
    Q('The gradient is rg. What is the radius of the bend?', 'r', 'm', b => b.fit.m / G, b => `r = ${b.fit.m.toFixed(2)} ÷ 9.81 = ${(b.fit.m / G).toFixed(2)} m`, 'Measure the model and you will find 0.45 m.', { truth: 0.45, tt: 0.035 }),
  ],
  lesson: [
    ['p', 'Railway curves tilt. So do velodromes, and aeroplanes when they turn. The tilt is there to make the push of the road, or the lift of the wing, do two jobs at once.'], ['p', 'On a slope the road pushes at right angles to its surface. That push $N$ has an upward part and an inward part.'], ['eq', 'N \\t{cos }θ = mg     N \\t{sin }θ = \\frac{mv^{2}}{r}'], ['p', 'Divide the second by the first:'], ['eq', '\\t{tan }θ = \\frac{v^{2}}{rg}'],
    ['fig', 'ramp', 'The surface pushes at right angles to itself, and so partly inward.', { t: 'N' }], ['p', 'This is the <b>design speed</b>. Slower than this, the car tends to slip down and inward. Faster, up and outward. Friction, when there is some, makes up the difference and gives a range of safe speeds.'],
    ['ex', 'A bend of radius 80 m is meant for 20 m s⁻¹. What should the bank be?', '$\\t{tan }θ = 400 ÷ (80 × 9.81) = 0.51$, so θ = 27°.'],
    ['tip', 'On a <i>flat</i> road friction alone gives the inward force: $μmg = mv^{2}/r$, so $v_{\\t{max}} = \\sqrt{μgr}$. The mass cancels: a lorry and a car may take the bend at the same speed.'],
    ['deep', 'Bird, aeroplane and motorcycle all lean to the same angle for the same speed and radius. So does water in a cup on the seat beside you. In a properly banked turn the tea does not spill, because “down” leans too.'],
  ],
  exam: [
    ['A road has a radius of 100 m and is banked at 15°. What is the design speed? (g = 9.81)', Math.sqrt(981 * Math.tan(15 * rad)), 'm s⁻¹', 'v = √(100 × 9.81 × tan 15°) = 16.2 m s⁻¹.'],
    ['On a flat bend of radius 50 m with friction coefficient 0.80, what is the greatest safe speed?', Math.sqrt(0.8 * 9.81 * 50), 'm s⁻¹', '√(0.80 × 9.81 × 50) = 19.8 m s⁻¹.'],
    ['On an icy banked curve, a car going slower than the design speed will', ['slide up and outward', 'slide down and inward', 'stay on its line'], 1, 'The slope gives more inward force than the bend requires.'],
    ['The design speed of a banked curve depends on', ['the mass of the car', 'the radius and the bank angle', 'the friction'], 1, 'v² = rg tan θ.'],
  ],
}),
make({
  id: 'centremass', ch: 6, name: 'Centre of mass', tag: 'Balance any shape on one point, and learn when things topple.',
  chalk: ['hang it: it settles below the pin', 'two lines cross at the centre', 'topples when G passes the edge'],
  p: { mode: 'hang', hole: 0, tilt: 0, tall: 20 }, view: { at: [0, 0, 0.34], w: 1.0, h: 0.72, el: 6 }, dt: 0.002,
  ctl: [O('hole', 'Hang the card from', [[0, 'Hole A'], [1, 'Hole B'], [2, 'Hole C']]), S('tall', 'Height of the block', 'cm', 10, 30, 5)],
  init(b) { const h = HOLES[b.p.hole], a = Math.atan2(centroid[0] - h[0], -(centroid[1] - h[1])); Object.assign(b.s, { a: 1.2, w: 0, a0: a, L: Math.hypot(centroid[0] - h[0], centroid[1] - h[1]), tilt: 0 }); },
  tick(b, dt) { const s = b.s; if (b.p.mode === 'hang') { s.w += (-90 * Math.sin(s.a) - 4.5 * s.w) * dt; s.a += s.w * dt; } else if (!s.fell) { s.tilt += 7 * dt; if (Math.tan(s.tilt * rad) > 8 / b.p.tall) { s.fell = s.tilt; b.sound('clack'); } } else s.roll = Math.min(90, (s.roll || 0) + 260 * dt); },
  end: (b, t) => b.p.mode === 'hang' ? t > 2.4 : b.s.roll >= 90, acts: [{ id: 'go', label: 'Let go', run(b) { b.rebuild(); b.running = true; b.sound('click'); } }],
  read(b) { if (b.p.mode === 'hang') { (b.flags.lines ||= {})[b.p.hole] = 1; return { what: 'Hole ' + 'ABC'[b.p.hole], h: '–', th: '–' }; } return { what: 'block', h: b.p.tall, th: n(b.s.fell, 0.15, 1) }; }, cols: [['what', 'test'], ['h', 'height / cm', 0], ['th', 'topples at / °', 1]],
  scene(k, b) { const pin = k.stand([0, 0.12, 0], 0.6, 0.13, 0.52), sh = new k.THREE.Shape(CARD.map(p => new k.THREE.Vector2(...p))), g = k.group([0, 0, 0.52]), card = k.group([0, 0, 0], g); const face = k.add(new k.THREE.ExtrudeGeometry(sh, { depth: 0.004, bevelEnabled: false }).rotateX(Math.PI / 2), k.paint('#e7b85a'), [0, 0, 0], card); HOLES.forEach((h, i) => { k.cyl(0.005, 0.006, 'black', [h[0], -0.002, h[1]], 'y', card); k.plate('ABC'[i], [h[0] + 0.018, -0.0052, h[1]], 0.018, card); });
    const lines = HOLES.map(h => { const o = k.box(0.002, 0.001, 0.34, 'red', [0, -0.0052, 0], card), d = [centroid[0] - h[0], centroid[1] - h[1]], l = Math.hypot(...d); o.scale.z = 0.7; o.position.set(h[0] + d[0] / l * 0.115, -0.0052, h[1] + d[1] / l * 0.115); o.rotation.y = Math.atan2(d[0], d[1]); return o; }), dot = k.cyl(0.006, 0.002, 'black', [centroid[0], -0.006, centroid[1]], 'y', card); const pl = k.rope(0.001, 'white'), pb = k.sph(0.009, 'lead');
    const bd = k.group([-0.2, 0, 0.012]); k.box(0.5, 0.2, 0.012, 'oak', [0.25, 0, 0], bd); k.box(0.01, 0.2, 0.012, 'brass', [0.18, 0, 0.012], bd); const bl = k.group([0.185, 0, 0.006], bd), box = k.box(0.08, 0.08, 1, 'blue', [0.04, 0, 0], bl), G0 = k.cyl(0.006, 0.002, 'gold', [0.04, -0.041, 0], 'y', bl), v = k.rope(0.0012, 'red'); const ang = k.display([0.36, -0.1, 0], 0.18);
    return () => { const H = b.p.mode === 'hang', s = b.s; pin.group.visible = g.visible = pl.mesh.visible = pb.visible = H; bd.visible = v.mesh.visible = ang.group.visible = !H; if (H) { const h = HOLES[b.p.hole], on = b.running || b.s.fin; card.position.set(-h[0], 0, -h[1]); g.rotation.y = s.a0 + (on ? s.a : 0) * 1 + (on ? 0 : 1.2); const q = Math.sin((b.sim.time) * 6) * 0.03 * Math.exp(-b.sim.time * 2); pl.set([0, -0.012, 0.52], [q, -0.012, 0.18]); pb.position.set(q, -0.012, 0.172); lines.forEach((l, i) => l.visible = !!b.flags.lines?.[i]); dot.visible = Object.keys(b.flags.lines || {}).length === 3; }
      else { const t = s.tilt * rad, hh = b.p.tall / 100; bd.rotation.y = -t; box.scale.z = hh; box.position.z = hh / 2; G0.position.z = hh / 2; bl.rotation.y = -(s.roll || 0) * rad; const lx = 0.225, lz = 0.006 + hh / 2, wx = -0.2 + lx * Math.cos(t) - lz * Math.sin(t), wz = 0.012 + lx * Math.sin(t) + lz * Math.cos(t); v.mesh.visible = !s.fell; v.set([wx, -0.045, wz], [wx, -0.045, 0.001]); ang.set(s.tilt.toFixed(1) + '°', s.fell ? 'toppled' : 'tilt'); } }; },
  steps: [
    W('An odd-shaped card hangs freely from a pin. Where does its centre of mass come to rest?', ['Level with the pin', 'Directly below the pin', 'At the middle of its longest side'], 1, 'If it were to one side, the weight would have a moment about the pin and swing it back. Only straight below is there no moment.'),
    M('Hang the card from all three holes. Each time, the plumb line is drawn on the card.', 'what', 3, [0, 1, 2].map(hole => ({ hole })), { lock: ['tall'], hint: 'Choose hole A, then B, then C, and let go each time.', reveal: true, say: 'The three lines cross at one point. That is the centre of mass. Two lines find it and the third is your check.' }),
    W('Now a block stands on a board that is slowly tilted. It is stopped from sliding. Which block topples first?', ['A tall one', 'A short one', 'Both together'], 0, 'A block goes over when the vertical through its centre of mass passes outside its base. In a tall block the centre is high, so that happens at a smaller tilt.'),
    M('Each block is 8 cm wide. Tilt blocks of four different heights and note when each goes.', 'h', 4, [10, 15, 20, 30].map(tall => ({ tall })), { where: r => r.what === 'block', lock: ['hole'], enter: b => { b.p.mode = 'tilt'; b.rebuild(); }, reveal: true, hint: 'Change the height and press the button.' }),
    F('Plot the tangent of the toppling angle against 1/height.', ['1/height / cm⁻¹', r => 1 / r.h], ['tan θ', r => Math.tan(r.th * rad)], true, 'cm', { where: r => r.what === 'block', say: 'The gradient is the width of the block. So tan θ = width ÷ height.' }),
    Q('A double-decker bus is 2.5 m wide with its centre of mass 1.8 m above the road. At what angle would it topple?', 'θ', '°', () => Math.atan(1.25 / 1.8) / rad, () => 'tan θ = half-width ÷ height of centre = 1.25 ÷ 1.8, so θ = 34.8°', 'London buses must pass a tilt test of 28° with the top deck loaded. The heavy engine and chassis are kept low on purpose.', { hints: ['The centre must move sideways by half the width to pass the edge.'] }),
  ],
  lesson: [
    ['p', 'A body is made of countless particles, each with its own weight. For most purposes we may pretend that all of it acts at a single point: the <b>centre of mass</b>.'], ['p', 'For an even ruler it is the middle. For a ring it is in the hole, where there is no matter at all.'], ['fig', 'force3', 'Moments decide which way a body will turn.', {}],
    ['h', 'Finding it'], ['p', 'Hang the body from any point. It swings until its centre of mass is straight below. Draw the vertical. Hang it from another point and draw again. The lines cross at the centre of mass.'], ['h', 'Toppling'], ['p', 'Tilt a body. As long as the vertical through its centre falls <i>inside</i> the base, its weight turns it back. Once outside, the weight turns it over.'], ['eq', '\\t{tan }θ = \\frac{\\t{half the base}}{\\t{height of centre of mass}}'],
    ['ex', 'A vase has a base 10 cm across and its centre of mass is 15 cm up. How far can it be tipped?', '$\\t{tan }θ = 5 ÷ 15$, so θ = 18°.'], ['tip', 'To make something stable: a <b>wide base</b> and a <b>low centre of mass</b>. Say both.'],
    ['p', 'For several masses along a line, the centre is their weighted average:'], ['eq', 'x = \\frac{m_{1}x_{1} + m_{2}x_{2}}{m_{1} + m_{2}}'],
    ['deep', 'A high jumper who arches backward over the bar can clear it while their centre of mass passes <i>underneath</i>. The body bends round the point that has to do the climbing.'],
  ],
  exam: [
    ['Masses of 2.0 kg at x = 0 and 6.0 kg at x = 1.0 m are joined by a light rod. Where is the centre of mass?', 0.75, 'm', '(0 + 6.0) ÷ 8.0 = 0.75 m.'],
    ['A block is 12 cm wide and 24 cm tall and uniform. At what angle does it topple?', Math.atan(0.5) / rad, '°', 'tan θ = 6 ÷ 12, so θ = 26.6°.'],
    ['A freely hanging picture comes to rest with its centre of mass', ['above the nail', 'below the nail', 'level with the nail'], 1, 'Only then is there no moment.'],
    ['Racing cars are built low and wide so that', ['they are lighter', 'they are hard to overturn', 'they have less friction'], 1, 'A low centre and a wide base raise the toppling angle.'],
  ],
}),
make({
  id: 'inertiarot', ch: 6, name: 'Rotational inertia', tag: 'The same mass, further out, is a great deal harder to spin.',
  chalk: ['torque = Iα', 'I = Σ mr²', 'twice the radius, four times I'],
  p: { r: 10, m: 200 }, view: { at: [0, 0, 0.4], w: 1.0, h: 0.88, el: 14 }, go: 'Let the weight fall', done: 'thud', secret: () => ({}),
  ctl: [S('r', 'Masses at radius', 'cm', 5, 25, 1), S('m', 'Each mass', 'g', 100, 300, 50)],
  xml: p => model(`<body pos="0 0 .6"><joint name="w" type="hinge" axis="0 1 0"/><inertial pos="0 0 0" mass="1" diaginertia=".02 ${spin(p)} .02"/></body><body pos=".03 0 .55"><joint name="z" type="slide" axis="0 0 1"/><geom type="sphere" size=".01" mass=".1" contype="0" conaffinity="0"/></body>`, { more: '<equality><joint joint1="z" joint2="w" polycoef="0 -.03 0 0 0" solref=".004 1"/></equality>' }),
  end: b => b.sim.q('z') <= -0.4, read(b) { const v = Math.abs(b.sim.v('z')); return { m: b.p.m, r: b.p.r, t: n(b.sim.time - (-b.sim.q('z') - 0.4) / v, 0.01, 2) }; }, cols: [['m', 'each / g', 0], ['r', 'r / cm', 0], ['t', 'fall / s', 2]], show: (b, r) => [(r ? r.t : b.running ? b.sim.time : 0).toFixed(2), 'seconds for 0.40 m'], sp: [0.36, -0.1, 0],
  scene(k, b) { k.stand([0, 0.12, 0], 0.62, 0.1, 0.6); const w = k.group([0, 0, 0.6]); k.cyl(0.03, 0.05, 'brass', [0, 0, 0], 'y', w); k.cyl(0.005, 0.56, 'steel', [0, -0.035, 0], 'x', w); const ms = [-1, 1].map(s => k.cyl(1, 0.03, 'red', [0, -0.035, 0], 'x', w)); const load = k.weight(100), str = k.rope(0.0013, 'string');
    return () => { const a = b.sim.q('w'); w.rotation.y = a; ms.forEach((o, i) => { const R = 0.014 * Math.sqrt(b.p.m / 100); o.scale.set(1, R, R); o.position.x = (i ? 1 : -1) * b.p.r / 100; }); const z = 0.53 + b.sim.q('z'); load.group.position.set(0.03, 0, z - load.h); str.set([0.03, 0, 0.6], [0.03, 0, z]); }; },
  steps: [
    W('Two lumps slide along a rod that is spun by a falling weight. You move them from 10 cm out to 20 cm. How much harder do <i>they</i> become to spin?', ['No harder, the mass is the same', 'Twice as hard', 'Four times as hard'], 2, 'Each lump must move twice as fast for the same turning rate, and its push has twice the leverage against you. Twice times twice is four.'),
    M('With 200 g lumps, time the fall at five radii.', 'r', 5, [5, 10, 15, 20, 25].map(r => ({ r })), { gap: 3, where: r => r.m === 200, set: { m: 200 }, lock: ['m'], hint: 'Move the lumps by 4 or 5 cm each time.', reveal: true }),
    Q('Take your last run. Find the acceleration of the weight from s = ½at², with s = 0.40 m.', 'a', 'm s⁻²', b => 0.8 / last(b).t ** 2, b => `a = 0.80 ÷ ${last(b).t}² = ${(0.8 / last(b).t ** 2).toFixed(4)} m s⁻²`),
    F('From each time we get I. The torque is close to mgR and the angular acceleration is a ÷ R, with R = 0.030 m, so I = mgR² ÷ a. The graph has done this for you. Plot I against r².', ['r² / m²', r => (r.r / 100) ** 2], ['I / 10⁻³ kg m²', r => 1000 * 0.1 * (G - 0.8 / r.t ** 2) * 0.0009 / (0.8 / r.t ** 2)], false, '10⁻³ kg', { where: r => r.m === 200 }),
    Q('The gradient should be the total mass of the lumps, since I = I₀ + (2m)r². What total do you find, in kg?', '2m', 'kg', b => b.fit.m / 1000, b => `${b.fit.m.toFixed(0)} × 10⁻³ = ${(b.fit.m / 1000).toFixed(3)} kg`, b => `The lumps make 0.400 kg. Your intercept, ${b.fit.c.toFixed(1)} × 10⁻³ kg m², is the inertia of the bare rod and hub.`, { truth: 0.4, tt: 0.025 }),
    Z('A skater wants to spin quickly. What should they do with their arms?', ['Stretch them out', 'Pull them in', 'It makes no difference'], 1, 'Mass near the axis hardly resists turning.', { hint: 'Which setting fell fastest?' }),
  ],
  lesson: [
    ['p', 'Mass resists being pushed. What resists being <i>turned</i>? Mass again, but now it matters where the mass is. A door is easy to swing at the handle, and a tightrope walker carries a long pole on purpose.'], ['p', 'Every law of straight motion has a twin in rotation. For force read <b>torque</b>, for acceleration read <b>angular acceleration</b> α, and for mass read <b>moment of inertia</b> $I$.'], ['eq', 'F = ma     ⇒     τ = Iα'], ['eq', 'I = Σmr^{2}'],
    ['fig', 'plot', 'Inertia grows as the square of the radius.', { k: 'sq', x: 'r', y: 'I' }],
    ['p', 'Common shapes of mass $M$ and radius $R$: hoop $MR^{2}$, solid disc $\\frac{1}{2}MR^{2}$, solid ball $\\frac{2}{5}MR^{2}$. The kinetic energy of spinning is $\\frac{1}{2}Iω^{2}$.'],
    ['ex', 'Two 0.50 kg balls are fixed 0.40 m either side of the middle of a light rod. What torque gives α = 6.0 rad s⁻²?', '$I = 2 × 0.50 × 0.16 = 0.16$ kg m². $τ = 0.16 × 6.0 = 0.96$ N m.'],
    ['tip', 'Moment of inertia always belongs to an <b>axis</b>. The same rod has four times the value about its end that it has about its middle.'],
    ['deep', 'A tightrope walker’s pole may triple their moment of inertia. They still topple, but slowly enough to correct it. The same reasoning says that a long broom is easier to balance on your palm than a pencil.'],
  ],
  exam: [
    ['A 2.0 kg mass moves in a circle of radius 0.50 m. What is its moment of inertia about the centre?', 0.5, 'kg m²', '2.0 × 0.25 = 0.50 kg m².'],
    ['A torque of 6.0 N m acts on a wheel of I = 1.5 kg m². What is the angular acceleration?', 4, 'rad s⁻²', '6.0 ÷ 1.5 = 4.0 rad s⁻².'],
    ['A hoop and a disc have the same mass and radius. Which is harder to spin up?', ['The hoop', 'The disc', 'They are the same'], 0, 'All of the hoop’s mass is at the rim.'],
    ['The distance of a small mass from the axis is trebled. Its moment of inertia becomes', ['3 times', '6 times', '9 times'], 2, 'I = mr².'],
  ],
}),
make({
  id: 'angmom', ch: 6, name: 'Angular momentum', tag: 'Sit on a spinning stool, and pull in your arms.',
  chalk: ['L = Iω', 'no outside torque → L stays', 'smaller I, bigger ω'],
  p: { r: 80, m: 2, w0: 1.5 }, dt: 0.01, view: { at: [0, 0, 0.38], w: 1.15, h: 0.86, el: 10 }, speeds: [1],
  ctl: [S('r', 'Dumb-bells held at', 'cm', 15, 80, 5), S('m', 'Each dumb-bell', 'kg', 1, 5, 1)],
  init(b) { b.s.r = 80; b.s.L = 1.5 * STOOL({ m: b.p.m, r: 80 }); b.s.a = 0; }, change(b, k) { if (k === 'm') return; if (!b.running) return; b.s.moved = b.sim.time; return true; }, on: true,
  acts: [{ id: 'go', label: 'Spin, arms out', quiet: false, run(b) { b.p.r = 80; b.rebuild(); b.on('param'); b.running = true; b.sound('slide'); } }, { id: 'note', label: 'Note the spin', run(b) { if (b.running) { const w = b.s.L / STOOL({ m: b.p.m, r: b.p.r }); b.record({ m: b.p.m, r: b.p.r, w: n(w, 0.01, 2) }); } } }],
  bot(b, t) { if (!b.running) b.act('go'); if (t.r) b.set('r', t.r); b.advance(0.5); b.act('note'); }, end: () => false,
  tick(b, dt) { const s = b.s; s.r += clamp(b.p.r - s.r, -120 * dt, 120 * dt); s.w = s.L / STOOL({ m: b.p.m, r: s.r }); s.a += s.w * dt; if (b.sim.time > 250) b.running = false; }, read: () => null, T: undefined, cols: [['m', 'each / kg', 0], ['r', 'arms / cm', 0], ['w', 'ω / rad s⁻¹', 2]],
  show: b => [b.running ? b.s.w?.toFixed(2) ?? '–' : '0.00', 'rad s⁻¹'], sp: [0.45, -0.15, 0],
  scene(k, b) { k.cyl(0.11, 0.015, 'iron', [0, 0, 0.0075]); k.cyl(0.016, 0.2, 'steel', [0, 0, 0.11]); const g = k.group([0, 0, 0.21]); k.cyl(0.08, 0.02, 'walnut', [0, 0, 0.01], 'z', g); k.cyl(0.042, 0.17, 'blue', [0, 0, 0.13], 'z', g); k.sph(0.04, 'putty', [0, 0, 0.27], g); k.cyl(0.018, 0.02, 'red', [0, -0.03, 0.26], 'y', g); for (const s of [-1, 1]) { const l = k.cyl(0.018, 0.12, 'black', [s * 0.025, -0.06, 0.045], 'y', g); k.cyl(0.016, 0.12, 'black', [s * 0.025, -0.115, -0.01], 'z', g); } const arms = [-1, 1].map(s => k.rope(0.012, 'blue')), db = [-1, 1].map(() => { const d = k.group([0, 0, 0], g); k.cyl(0.006, 0.07, 'steel', [0, 0, 0], 'y', d); for (const y of [-0.028, 0.028]) k.cyl(0.022, 0.018, 'iron', [0, y, 0], 'y', d); return d; }); arms.forEach(a => g.add(a.mesh));
    return () => { const s = b.s, R = 0.05 + s.r / 80 * 0.32; g.rotation.z = s.a; [-1, 1].forEach((q, i) => { arms[i].set([q * 0.04, 0, 0.19], [q * R, 0, 0.185]); db[i].position.set(q * R, 0, 0.18); db[i].scale.setScalar(0.75 + b.p.m * 0.12); }); }; },
  steps: [
    W('You spin slowly on a stool with heavy dumb-bells at arm’s length. You pull them in to your chest. What happens?', ['You slow down', 'Nothing changes', 'You spin faster'], 2, 'No outside torque acts, so Iω cannot change. Pulling the masses in makes I smaller, and ω must grow to match.'),
    M('Start the spin, then move the dumb-bells while you turn. Note the spin at five different arm positions.', 'r', 5, [80, 65, 50, 35, 15].map(r => ({ r })), { gap: 9, where: r => r.m === 2, set: { m: 2 }, lock: ['m'], reveal: true, hint: 'Press “Spin, arms out”, move the slider, wait a moment, then press “Note the spin”.' }),
    Q('You and the stool have I₀ = 0.60 kg m². Add two dumb-bells of 2.0 kg at 0.80 m. What is the total I?', 'I', 'kg m²', () => 0.6 + 4 * 0.64, () => 'I = 0.60 + 2 × 2.0 × 0.80² = 3.16 kg m²', '', { hints: ['Each dumb-bell adds mr².'] }),
    F('If L = Iω is conserved, ω must be proportional to 1/I. Plot it. The graph works out I for each arm position.', ['1/I / kg⁻¹ m⁻²', r => 1 / STOOL(r)], ['ω / rad s⁻¹', r => r.w], true, 'kg m² s⁻¹', { where: r => r.m === 2, say: 'The gradient is the angular momentum L, and it was the same throughout.' }),
    X('Choose the dumb-bells to make a <b>fivefold</b> gain in spin or better: from 1.50 to at least 7.5 rad s⁻¹.', [{ m: 5, r: 15 }], r => r.w >= 7.5, r => `Only ${r.w.toFixed(2)} rad s⁻¹. Heavier dumb-bells, pulled in further?`, 'The more of your inertia is in the dumb-bells, the more you gain by pulling them in.', { hint: 'Use the heaviest dumb-bells and the shortest reach.' }),
    Z('Your kinetic energy of rotation, ½Iω², went <i>up</i>. Where did the extra come from?', ['From nowhere: energy is not conserved here', 'From your arms, which did work pulling inward', 'From the stool'], 1, 'The dumb-bells tug outward. To draw them in, your muscles must pull through a distance, and that is work.', { hint: 'Was it hard to pull them in?' }),
  ],
  lesson: [
    ['p', 'A spinning skater draws in their arms and becomes a blur. A cat dropped upside down lands on its feet. A dying star the size of the Sun shrinks to the size of a city and turns thirty times a second. One law governs all three.'], ['eq', 'L = Iω = \\t{constant, if no torque acts from outside}'], ['p', '$L$ is <b>angular momentum</b>, the rotational twin of $p = mv$. As force changes momentum, so torque changes angular momentum.'],
    ['fig', 'plot', 'As the inertia falls, the spin rises.', { k: 'inv', x: 'I', y: 'ω' }], ['p', 'For a small body moving in a circle, $I = mr^{2}$ and $ω = v/r$, so $L = mvr$.'],
    ['ex', 'A skater spins at 2.0 rad s⁻¹ with I = 4.5 kg m². They pull in to I = 1.5. What is the new rate?', '$4.5 × 2.0 = 1.5 × ω$, so ω = 6.0 rad s⁻¹. Three times as fast.'],
    ['tip', 'Kinetic energy is <i>not</i> conserved when the arms move. It rises as I falls, and the muscles pay for it.'],
    ['tip', 'Angular momentum has a direction, along the axis. That is why a spinning top or a gyroscope keeps pointing the same way.'],
    ['deep', 'The Moon raises tides, and the tides rub against the turning Earth and slow it. Our day grows by about 2 milliseconds a century. The lost angular momentum goes to the Moon, which moves away from us by 3.8 cm each year.'],
  ],
  exam: [
    ['A disc with I = 0.80 kg m² spins at 5.0 rad s⁻¹. What is its angular momentum?', 4, 'kg m² s⁻¹', '0.80 × 5.0 = 4.0 kg m² s⁻¹.'],
    ['A star’s moment of inertia falls to 1/100 as it collapses. Its rate of rotation', ['falls to 1/100', 'rises 10 times', 'rises 100 times'], 2, 'Iω is constant.'],
    ['A second disc, I = 0.80 kg m², is dropped at rest on to that spinning disc and sticks. What is the new angular speed?', 2.5, 'rad s⁻¹', '4.0 ÷ 1.6 = 2.5 rad s⁻¹.'],
    ['A diver leaves the board slowly rotating and tucks up tightly in order to', ['fall more slowly', 'turn faster', 'gain angular momentum'], 1, 'The tuck reduces I. L cannot change in the air.'],
  ],
}),
make({
  id: 'kepler', ch: 6, name: 'Kepler’s laws', tag: 'Launch planets of your own and find the rule that binds them.',
  chalk: ['1. orbits are ellipses', '2. equal areas in equal times', '3. T² ∝ a³'],
  p: { r0: 1, k: 1 }, dt: 0.002, go: 'Launch the planet', view: { at: [0, 0, 0.02], w: 1.55, h: 0.85, el: 56, az: 0 }, speeds: [1, 4],
  ctl: [S('r0', 'Start at', 'AU', 0.4, 2, 0.1, 1), S('k', 'Speed, × circular', '', 0.7, 1.25, 0.05, 2)], init: b => Object.assign(b.s, { x: b.p.r0, y: 0, vx: 0, vy: orbit(b.p.r0, b.p.k).v, t: 0, tr: [], O: orbit(b.p.r0, b.p.k) }),
  tick(b, dt) { const s = b.s, h = dt * 0.35, K = 4 * Math.PI ** 2; for (let i = 0; i < 4; i++) { const q = h / 4; let r3 = Math.hypot(s.x, s.y) ** 3; s.vx -= K * s.x / r3 * q / 2; s.vy -= K * s.y / r3 * q / 2; s.x += s.vx * q; s.y += s.vy * q; r3 = Math.hypot(s.x, s.y) ** 3; s.vx -= K * s.x / r3 * q / 2; s.vy -= K * s.y / r3 * q / 2; } s.t += h; if ((s.i = (s.i || 0) + 1) % 4 === 0 && s.t <= s.O.T * 1.02) s.tr.push([s.x, s.y, s.t]); }, end: b => b.s.t >= b.s.O.T,
  read: b => ({ r0: b.p.r0, k: b.p.k, a: n(b.s.O.a, 0.002 * b.s.O.a, 3), T: n(b.s.O.T, 0.002 * b.s.O.T, 3) }), cols: [['r0', 'start / AU', 1], ['k', 'speed ×', 2], ['a', 'half-axis a / AU', 3], ['T', 'year T / yr', 3]],
  scene(k, b) { const s = 0.24, pan = k.panel([0, 0, 0.006], 1.45, 0.86, { flat: true, px: 1450 }), sun = k.add(new k.THREE.SphereGeometry(0.03, 28, 20), k.lit('#ffc23d', 1.4), [0, 0, 0.045]), pl = k.sph(0.014, 'blue'), v = k.arrow('#7be0a0', 0.003); pl.castShadow = false;
    return () => { const q = b.s, x = q.x * s, y = q.y * s; pl.position.set(x, y, 0.04); v.set([x, y, 0.04], [q.vx * 0.018, q.vy * 0.018, 0]); pan.draw(q.tr.length + '|' + b.p.r0 + b.p.k + q.O.T, (c, w, h) => { c.fillStyle = '#0d1430'; c.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(255,255,255,${0.15 + (i % 7) / 12})`; c.fillRect((i * 197) % w, (i * 113) % h, 2, 2); } const X = u => w / 2 + u * s * 1000, Y = u => h / 2 - u * s * 1000; c.strokeStyle = 'rgba(255,255,255,.14)'; for (const r of [0.5, 1, 1.5]) { c.beginPath(); c.arc(X(0), Y(0), r * s * 1000, 0, 7); c.stroke(); k.text(c, r + ' AU', X(r * 0.7) + 14, Y(-r * 0.72) + 14, 20, 'rgba(255,255,255,.4)'); }
        const N = 12, T = q.O.T; if (q.tr.length > 2) for (let j = 0; j < N; j += 2) { const seg = q.tr.filter(p => p[2] >= j * T / N && p[2] <= (j + 1) * T / N); if (seg.length < 2) continue; c.fillStyle = 'rgba(255,194,61,.28)'; c.beginPath(); c.moveTo(X(0), Y(0)); seg.forEach(p => c.lineTo(X(p[0]), Y(p[1]))); c.fill(); } c.strokeStyle = '#8fb8ff'; c.lineWidth = 3; c.beginPath(); q.tr.forEach((p, i) => i ? c.lineTo(X(p[0]), Y(p[1])) : c.moveTo(X(p[0]), Y(p[1]))); c.stroke(); }); }; },
  steps: [
    W('A planet moves round an oval orbit. Where does it travel fastest?', ['Closest to the Sun', 'Furthest from the Sun', 'It keeps the same speed'], 0, 'It is falling toward the Sun on the way in and climbing away on the way out. Speed is greatest at the lowest point.'),
    D('Launch from 1.5 AU at 0.70 of the circular speed. The golden slices each take one twelfth of the planet’s year.', [{ r0: 1.5, k: 0.7 }], { set: { r0: 1.5, k: 0.7 }, lock: ['r0', 'k'], reveal: true, say: 'The slices are short and fat near the Sun and long and thin far from it, but every one has the same area. That is Kepler’s second law.' }),
    M('Now gather a solar system. Launch five planets from different distances, at any speeds you like.', 'a', 5, [{ r0: 0.4, k: 1 }, { r0: 0.8, k: 1 }, { r0: 1.2, k: 1.05 }, { r0: 1.6, k: 1 }, { r0: 2, k: 1 }], { gap: 0.12, hint: 'Vary the starting distance from 0.4 to 2 AU. Use 4× speed for the slow outer ones.' }),
    P('Here is the length of each planet’s year against the size of its orbit. Which law fits?', ['a / AU', r => r.a], ['T / yr', r => r.T], ['T ∝ a', 'T² ∝ a³', 'T ∝ a²'], 1, 'Kepler tried law after law for years before he found it, on the 8th of March 1618.', { curve: () => x => x ** 1.5, hint: 'Test it at a = 1, where T = 1. Then try your largest planet.' }),
    F('Prove it with a straight line: T² against a³.', ['a³ / AU³', r => r.a ** 3], ['T² / yr²', r => r.T ** 2], true, '', { say: 'In years and astronomical units the gradient is exactly 1, because the Earth has a = 1 and T = 1.' }),
    Q('Jupiter’s orbit has a = 5.20 AU. How long is its year?', 'T', 'yr', () => 5.2 ** 1.5, () => 'T = √(5.20³) = √140.6 = 11.9 years', '', { hints: ['T² = a³.'] }),
  ],
  lesson: [
    ['p', 'For twenty years Tycho Brahe measured the planets by naked eye from an island in Denmark, better than anyone before him. When he died, Johannes Kepler inherited the notebooks and a war with Mars. Its orbit would not fit a circle. It missed by eight minutes of arc, about a quarter of the width of the Moon, and Kepler trusted Tycho enough to throw the circle away.'],
    ['h', 'The three laws'], ['p', '<b>1.</b> Each planet moves in an ellipse with the Sun at one focus.'], ['p', '<b>2.</b> The line from the Sun to the planet sweeps out equal areas in equal times.'], ['p', '<b>3.</b> The square of the period is proportional to the cube of the semi-major axis.'], ['fig', 'orbit', 'The two shaded slices take equal times.', {}], ['eq', '\\frac{T^{2}}{a^{3}} = \\t{the same for every planet}'],
    ['ex', 'An asteroid has a = 4.0 AU. How long does it take to go round the Sun?', '$T^{2} = 4.0^{3} = 64$, so T = 8.0 years.'], ['h', 'Newton explains'], ['p', 'For a circular orbit gravity is the centripetal force: $GMm/r^{2} = mv^{2}/r$. With $v = 2πr/T$ this becomes'], ['eq', 'T^{2} = \\frac{4π^{2}}{GM}r^{3}'],
    ['tip', 'The mass of the planet does not appear, but the mass of the Sun does. Measure $T$ and $r$ for anything in orbit, and you have weighed the thing it goes round.'],
    ['deep', 'The second law is the conservation of angular momentum in disguise. A pull that always points to one centre has no torque about it. So equal areas would hold for <i>any</i> central force, but closed ellipses only for the inverse square.'],
  ],
  exam: [
    ['A planet orbits a star like the Sun at 9.0 AU. How long is its year?', 27, 'yr', '√(9.0³) = √729 = 27 years.'],
    ['A comet moves fastest when it is', ['nearest the Sun', 'furthest from the Sun', 'crossing the Earth’s orbit'], 0, 'To sweep equal areas with a short radius, it must move quickly.'],
    ['Kepler’s third law holds with the same constant for all bodies that', ['have the same mass', 'orbit the same central body', 'have circular orbits'], 1, 'The constant is 4π²/GM, where M is the central mass.'],
    ['A satellite’s orbital radius is made 4 times larger. Its period becomes', ['4 times', '8 times', '16 times'], 1, 'T ∝ r^1.5, and 4^1.5 = 8.'],
  ],
}),
make({
  id: 'jupiter', ch: 6, name: 'Weighing Jupiter by its moons', tag: 'Galileo’s telescope, four points of light, and Newton’s law.',
  chalk: ['four moons, seen edge-on', 'M = 4π²r³ / (GT²)', 'no scales required'],
  p: { moon: 'io', day: 0 }, secret: () => ({ ph: [0, 1, 2, 3].map(() => Math.random() * 6.28) }), T: 3.2, go: 'Follow it for one orbit', speeds: [1], view: { at: [0.05, 0, 0.29], w: 1.3, h: 0.6, el: 8 },
  ctl: [O('moon', 'Follow', Object.entries(MOONS).map(([k, v]) => [k, v[0]])), S('day', 'Night, from the first', 'days', 0, 20, 0.25, 2)],
  read(b) { const [name, r, T] = MOONS[b.p.moon]; return { moon: name, r: n(r, r * 0.006, 1), T: n(T, T * 0.002, 2) }; }, cols: [['moon', 'moon'], ['r', 'radius / R_J', 1], ['T', 'period / days', 2]],
  scene(k, b) { const pan = k.panel([0.1, 0.18, 0.1], 1.2, 0.42, { px: 1200, frame: 'black' }), t = k.group([-0.5, -0.16, 0.0]); k.stand([-0.5, -0.1, 0], 0.22, 0); const tb = k.group([-0.5, -0.1, 0.23]); tb.rotation.z = 0.7; tb.rotation.y = -0.35; k.cyl(0.024, 0.3, 'brass', [0, 0, 0], 'x', tb); k.cyl(0.028, 0.02, 'black', [0.15, 0, 0], 'x', tb); k.cyl(0.018, 0.06, 'walnut', [-0.17, 0, 0], 'x', tb);
    return () => { const [, r, T] = MOONS[b.p.moon], run = b.running || b.s.fin, d = run ? T * Math.min(1, b.sim.time / 3.2) : b.p.day; pan.draw(b.p.moon + d.toFixed(3) + b.s.fin, (c, w, h) => { c.fillStyle = '#070a16'; c.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,255,255,${0.1 + (i % 6) / 14})`; c.fillRect((i * 173) % w, (i * 89) % h, 2, 2); } const X = u => w / 2 + u * 20, y = 170; c.strokeStyle = 'rgba(255,255,255,.3)'; c.fillStyle = '#c9bfa6'; c.lineWidth = 1.5; for (let u = -25; u <= 25; u += 5) { c.beginPath(); c.moveTo(X(u), 320); c.lineTo(X(u), 332); c.stroke(); k.text(c, Math.abs(u), X(u), 358, 22, '#c9bfa6'); } k.text(c, 'distance from the centre, in Jupiter radii', w / 2, 396, 24, '#c9bfa6');
        const J = c.createLinearGradient(0, y - 22, 0, y + 22); ['#e8d2a8', '#b98a5c', '#ead9b8', '#b07a4d', '#e2caa0'].forEach((q, i) => J.addColorStop(i / 4, q)); c.fillStyle = J; c.beginPath(); c.arc(X(0), y, 20, 0, 7); c.fill(); Object.entries(MOONS).forEach(([q, m], i) => { const a = b.p.ph[i] * (run && q === b.p.moon ? 0 : 1) + 2 * Math.PI * d / m[2], x = m[1] * Math.cos(a), hid = Math.sin(a) < 0 && Math.abs(x) < 1; if (hid) return; c.fillStyle = m[3]; c.globalAlpha = run && q !== b.p.moon ? 0.3 : 1; c.beginPath(); c.arc(X(x), y, 6, 0, 7); c.fill(); if (q === b.p.moon) k.text(c, m[0], X(x), y - 34, 24, '#ffe2a0'); c.globalAlpha = 1; }); if (run) { c.strokeStyle = 'rgba(255,194,61,.7)'; c.setLineDash([5, 7]); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(X(s * r), y - 26); c.lineTo(X(s * r), 326); c.stroke(); } c.setLineDash([]); } k.text(c, `day ${d.toFixed(2)}`, w - 24, 38, 28, '#ffb05a', 'right'); }); }; },
  steps: [
    W('Galileo first saw four specks beside Jupiter in January 1610. Night after night they shifted from side to side but always stayed on one line. What did he conclude?', ['They are stars behind Jupiter', 'They go round Jupiter, and we see the orbits edge-on', 'They are bright spots on Jupiter'], 1, 'Something in the sky did not go round the Earth. It was the end of the old astronomy.'),
    D('Slide the night back and forth to see them dance. Then follow Io through one whole orbit.', [{ moon: 'io' }], { set: { moon: 'io' }, lock: ['moon'], reveal: true }),
    M('Follow the other three moons too.', 'moon', 4, ['europa', 'ganymede', 'callisto'].map(moon => ({ moon })), { hint: 'Choose Europa, Ganymede and Callisto in turn.' }),
    F('Do they obey Kepler’s third law? Plot r³ against T². The axes are in Jupiter radii cubed and days squared.', ['T² / day²', r => r.T ** 2], ['r³ / 1000 R³', r => r.r ** 3 / 1000], true, '', { say: 'Four moons, one line. They all feel the same master.' }),
    Q('Now weigh Jupiter with Callisto. First its orbital radius in metres. One Jupiter radius is 7.15 × 10⁷ m. Answer in units of 10⁹ m.', 'r', '×10⁹ m', b => last(b, r => r.moon === 'Callisto').r * RJ / 1e9, b => `${last(b, r => r.moon === 'Callisto').r} × 7.15 × 10⁷ = ${(last(b, r => r.moon === 'Callisto').r * RJ / 1e9).toFixed(3)} × 10⁹ m`),
    Q('Its period is about 1.44 × 10⁶ s. Use M = 4π²r³ ÷ (GT²), with G = 6.67 × 10⁻¹¹. Answer in units of 10²⁷ kg.', 'M', '×10²⁷ kg', b => { const r = last(b, q => q.moon === 'Callisto').r * RJ; return 4 * Math.PI ** 2 * r ** 3 / GG / 1.442e6 ** 2 / 1e27; }, b => { const r = last(b, q => q.moon === 'Callisto').r * RJ; return `M = 4π² × (${(r / 1e9).toFixed(3)} × 10⁹)³ ÷ (6.67 × 10⁻¹¹ × (1.44 × 10⁶)²) = ${(4 * Math.PI ** 2 * r ** 3 / GG / 1.442e6 ** 2 / 1e27).toFixed(2)} × 10²⁷ kg`; }, 'Three hundred and eighteen Earths, weighed with a telescope and a calendar.', { tol: 0.04, truth: 1.9, tt: 0.08, big: true, hints: ['Cube the radius: the power of ten becomes 27.', 'G × T² is about 138. Then divide 4π²r³ by that.'] }),
  ],
  lesson: [
    ['p', 'How do you weigh something you can never touch, 600 million kilometres away? You watch something fall round it. The stronger the pull, the faster a moon must run to stay up.'], ['fig', 'orbit', 'A moon’s path tells of the planet’s mass.', { t: 'the same law for every moon' }], ['p', 'Gravity provides the centripetal force:'], ['eq', '\\frac{GMm}{r^{2}} = \\frac{m4π^{2}r}{T^{2}}     ⇒     M = \\frac{4π^{2}r^{3}}{GT^{2}}'],
    ['p', 'The mass $m$ of the moon cancels. All you need is how far and how long. The telescope gives the distance in Jupiter radii, the calendar gives the period, and Cavendish’s laboratory gives $G$.'],
    ['ex', 'The Moon is 3.84 × 10⁸ m from us and goes round in 2.36 × 10⁶ s. What is the mass of the Earth?', '$M = 4π^{2} × (3.84 × 10^{8})^{3} ÷ (6.67 × 10^{−11} × (2.36 × 10^{6})^{2}) = 6.0 × 10^{24}$ kg.'],
    ['tip', 'Period in <b>seconds</b>, radius in <b>metres</b>, measured from the <i>centre</i> of the planet. If you are given a height above the ground, add the radius.'],
    ['tip', 'Work out the powers of ten separately from the numbers. It saves many errors with a calculator.'],
    ['deep', 'Vera Rubin used this very formula on whole galaxies. The outer stars go round far too fast for the mass that we can see. Either gravity is wrong, or most of the matter in the universe is dark. We still do not know what it is.'],
  ],
  exam: [
    ['Which two measurements of a moon give the mass of its planet?', ['Its mass and radius', 'Its orbital radius and period', 'Its brightness and speed'], 1, 'M = 4π²r³ ÷ (GT²).'],
    ['A satellite orbits 400 km above the Earth, whose radius is 6370 km. What r should be used, in km?', 6770, 'km', '6370 + 400 = 6770 km.'],
    ['Two moons orbit the same planet. One is 4 times as far out. Its period is longer by a factor of', ['2', '4', '8'], 2, 'T ∝ r^1.5.'],
    ['If Jupiter’s mass were four times greater, a moon at the same radius would have a period', ['twice as long', 'half as long', 'four times shorter'], 1, 'T ∝ 1/√M.'],
  ],
}),
];
