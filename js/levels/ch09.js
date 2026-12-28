// Chapter 9. Oscillations and waves
import { make, model, S, O, W, M, F, P, Q, D, X, Z, n, G, round, rnd, pickOne, clamp, last } from '../make.js';

const DAMP = 0.05, K0 = 20;
const slide = (k, m, c) => model(`<body name="bob" pos="0 0 .5"><joint name="z" type="slide" axis="0 0 1" stiffness="${k}" damping="${c}"/><geom type="sphere" size=".03" mass="${m}" contype="0" conaffinity="0"/></body>`, { dt: 0.001 });
const SP = { soft: ['Soft', 20], stiff: ['Stiff', 45] };
const STR = { thin: ['Thin', 0.8], thick: ['Thick', 2.4] };
const V = { deep: 0.25, shallow: 0.16 };
const f1 = p => Math.sqrt(p.m * G / (STR[p.w]?.[1] ?? p.mu) * 1000) / (2 * p.L / 100);
const swings = b => { const v = b.sim.v('z'), s = b.s; if (s.pv < 0 && v >= 0 && b.sim.time > 0.05) { s.N = (s.N || 0) + 1; s.tb = b.sim.time; } s.pv = v; };

export default [
make({
  id: 'massspring', ch: 9, name: 'Mass on a spring', tag: 'Weigh an astronaut where nothing has weight.',
  chalk: ['T = 2π√(m/k)', 'T² against m is straight', 'amplitude does not matter'],
  p: { m: 200, k: 'soft', A: 4, who: 'known' }, secret: () => ({ hid: rnd(230, 520, 10) }), view: { at: [0, 0, 0.36], w: 0.95, h: 0.78, el: 6 },
  ctl: [S('m', 'Hanging mass', 'g', 100, 600, 50), S('A', 'Pulled down by', 'cm', 2, 8, 1), O('k', 'Spring', [...Object.entries(SP).map(([q, v]) => [q, v[0]])]), O('who', 'Load', [['known', 'Weights'], ['x', 'Parcel']])],
  xml: p => slide(SP[p.k][1], (p.who === 'x' ? p.hid : p.m) / 1000, 0.004), init(b) { const m = (b.p.who === 'x' ? b.p.hid : b.p.m) / 1000; b.s.eq = -m * G / SP[b.p.k][1]; b.sim.q('z', b.s.eq); },
  go: 'Release, and time 10', start(b) { b.sim.q('z', b.s.eq - b.p.A / 100); }, tick: swings, end: b => b.s.N >= 10, done: 'chime', speeds: [1, 4],
  read: b => ({ load: b.p.who === 'x' ? 'parcel' : String(b.p.m), k: SP[b.p.k][0], A: b.p.A, T: n(b.s.tb / 10, 0.003, 3) }), cols: [['load', 'load / g'], ['k', 'spring'], ['A', 'A / cm', 0], ['T', 'T / s', 3]],
  show: (b, r) => [(r ? r.T * 10 : b.running ? b.sim.time : 0).toFixed(2), r ? 'seconds for 10' : `swing ${b.s.N || 0}`], sp: [0.36, -0.1, 0],
  scene(k, b) { k.stand([0, 0.14, 0], 0.82, 0.14, 0.8); const sp = k.coilspring(0.018, 16, 'steel', 0.002), bob = k.group(), w = k.cyl(0.035, 1, 'brass', [0, 0, 0], 'z', bob), box = k.rbox(0.08, 0.08, 0.07, k.paint('#a9825a'), [0, 0, -0.04], bob); k.cyl(0.002, 0.05, 'steel', [0, 0, 0.01], 'z', bob); k.ruler(0.7, 0.03, [-0.14, 0.02, 0.03], 'z'); const ln = k.box(0.1, 0.002, 0.002, 'red', [-0.09, 0, 0]);
    return () => { const z = 0.6 + b.sim.q('z'); sp.set([0, 0, 0.8], [0, 0, z + 0.03]); bob.position.set(0, 0, z); const x = b.p.who === 'x', h = b.p.m / 1000 * 0.13; w.visible = !x; box.visible = x; w.scale.z = h; w.position.z = -h / 2 - 0.01; ln.position.z = 0.6 + b.s.eq; }; },
  steps: [
    W('You hang four times the mass on a spring. Each bounce takes', ['the same time', 'twice as long', 'four times as long'], 1, 'The spring pulls just as hard but has four times the mass to move. Time goes as the square root.'),
    M('Time ten swings with five different masses on the soft spring.', 'load', 5, [100, 200, 300, 450, 600].map(m => ({ m })), { where: r => r.k === 'Soft' && r.load !== 'parcel', set: { k: 'soft', who: 'known', A: 4 }, lock: ['k', 'who'], reveal: true }),
    F('Square the period and plot it against the mass.', ['m / kg', r => r.load / 1000], ['T² / s²', r => r.T ** 2], true, 's² kg⁻¹', { where: r => r.k === 'Soft' && r.load !== 'parcel' }),
    Q('T² = (4π² ÷ k) m, so k = 39.48 ÷ gradient. What is the spring constant?', 'k', 'N m⁻¹', b => 4 * Math.PI ** 2 / b.fit.m, b => `k = 39.48 ÷ ${b.fit.m.toFixed(3)} = ${(39.478 / b.fit.m).toFixed(1)} N m⁻¹`, 'You measured a stiffness with a stopwatch.', { truth: 20, tt: 0.8 }),
    M('Does it matter how far you pull it? Keep 300 g and try three different amplitudes.', 'A', 3, [2, 5, 8].map(A => ({ A })), { where: r => r.load === '300' && r.k === 'Soft', set: { m: 300, k: 'soft', who: 'known' }, lock: ['m', 'k', 'who'], say: 'The same time, whether it goes far or little. Pull it further and it is pulled back harder. All good clocks rest on this.' }),
    D('Now “weigh” the parcel without a balance. Time ten swings.', [{}], { set: { who: 'x', k: 'soft', A: 4 }, lock: ['who', 'k'] }),
    Q('m = kT² ÷ 4π². Use k = 20.0 N m⁻¹. What is the mass of the parcel, in grams?', 'm', 'g', b => 20 * last(b).T ** 2 / (4 * Math.PI ** 2) * 1000, b => `m = 20.0 × ${last(b).T}² ÷ 39.48 = ${(20 * last(b).T ** 2 / 39.478).toFixed(3)} kg = ${(20000 * last(b).T ** 2 / 39.478).toFixed(0)} g`, 'In orbit, where no balance works, astronauts sit in a sprung chair and are weighed just so.', { truth: b => b.p.hid, tt: 10 }),
  ],
  lesson: [
    ['p', 'Pull a weight on a spring and let go. It rises, overshoots, falls back and does the same again. What drives it is a force that always points <i>home</i>, and grows with the distance from home.'], ['eq', 'F = −kx     a = −\\frac{k}{m}x'], ['p', 'Any motion with $a = −ω^{2}x$ is called <b>simple harmonic</b>. Its graph is a sine curve and its period does not depend on the size of the swing.'], ['fig', 'plot', 'Displacement against time in simple harmonic motion.', { k: 'sin', x: 't', y: 'x' }], ['eq', 'T = \\frac{2π}{ω} = 2π\\sqrt{\\frac{m}{k}}'],
    ['p', 'At the ends it stands still, and all the energy is in the spring. In the middle it moves fastest, and the energy is kinetic:'], ['eq', 'v_{max} = ωA     E = \\frac{1}{2}kA^{2}'],
    ['ex', 'A 0.50 kg mass on a spring swings with T = 0.80 s and A = 6.0 cm. Find k and the greatest speed.', '$ω = 2π ÷ 0.80 = 7.85$ s⁻¹. $k = mω^{2} = 30.8$ N m⁻¹. $v = 7.85 × 0.060 = 0.47$ m s⁻¹.'],
    ['tip', 'In the exam, two conditions define simple harmonic motion: the acceleration is <b>proportional to the displacement</b>, and it is <b>directed towards the middle</b>. Give both.'],
    ['tip', 'Gravity only moves the middle point down. It does not change the period.'],
    ['deep', 'Almost anything that is slightly disturbed from rest swings harmonically: a bridge, a guitar string, an atom in a crystal. Look closely enough at the bottom of any valley and it is a parabola. That is why physicists spend their lives with springs.'],
  ],
  exam: [
    ['A 0.25 kg mass hangs on a spring of k = 100 N m⁻¹. What is its period, in s?', 2 * Math.PI * 0.05, 's', '2π√(0.25 ÷ 100) = 0.314 s.'],
    ['In simple harmonic motion the acceleration is greatest', ['in the middle', 'at the ends', 'everywhere alike'], 1, 'a = −ω²x, and x is greatest there.'],
    ['An oscillator has ω = 5.0 s⁻¹ and amplitude 0.10 m. What is its greatest speed, in m s⁻¹?', 0.5, 'm s⁻¹', 'ωA = 5.0 × 0.10 = 0.50.'],
    ['A mass on a spring is taken to the Moon. Its period there is', ['longer', 'shorter', 'the same'], 2, 'g does not appear in the formula.'],
  ],
}),
make({
  id: 'damped', ch: 9, name: 'Damped oscillations', tag: 'Tune the shock absorber: no bouncing, but no dawdling.',
  chalk: ['A falls by the same fraction', 'each swing', 'critical: quickest, no bounce'],
  p: { c: 0 }, rec: true, view: { at: [0, 0, 0.36], w: 1.2, h: 0.78, el: 6 }, ctl: [S('c', 'Damper setting', 'N s m⁻¹', 0, 10, 0.2, 1)], speeds: [1, 4], xml: p => slide(K0, 0.4, DAMP + p.c), init(b) { b.s.eq = -0.4 * G / K0; b.sim.q('z', b.s.eq); b.s.tr = []; },
  go: 'Pull down 80 mm and release', start(b) { b.sim.q('z', b.s.eq - 0.08); if (b.p.c < 2) b.record({ c: b.p.c, n: 0, A: 80, ts: '–' }); b.s.N = 0; b.s.set = 0; b.s.over = 0; },
  tick(b) { if (b.s.fin) return; const x = (b.sim.q('z') - b.s.eq) * 1000, v = b.sim.v('z'), t = b.sim.time; if (b.s.tr.length * 0.02 <= t) b.s.tr.push([t, x]); if (Math.abs(x) > 2) b.s.set = t; if (x > b.s.over) b.s.over = x; if (b.s.pv < 0 && v >= 0 && t > 0.05) { b.s.N++; if (b.p.c < 2) b.record({ c: b.p.c, n: b.s.N, A: n(-x, 0.25, 1), ts: '–' }); } b.s.pv = v; },
  end: (b, t) => b.p.c < 2 ? b.s.N >= 10 : t > 5, read: b => b.p.c < 2 ? null : { c: b.p.c, n: '–', A: round(b.s.over, 1), ts: n(b.s.set, 0.004, 2) }, cols: [['c', 'damper', 1], ['n', 'swing', 0], ['A', 'swing or overshoot / mm', 1], ['ts', 'settled / s', 2]],
  scene(k, b) { k.stand([-0.3, 0.14, 0], 0.82, 0.14, 0.8); const sp = k.coilspring(0.018, 16, 'steel', 0.002); k.beaker([-0.3, 0, 0.0], 0.055, 0.22, '#c9a24e').fill(0.85); const bob = k.group(); k.cyl(0.035, 0.05, 'brass', [0, 0, 0], 'z', bob); k.cyl(0.003, 0.3, 'steel', [0, 0, -0.16], 'z', bob); const pad = k.cyl(1, 0.004, 'iron', [0, 0, -0.3], 'z', bob); const tr = k.trace([0.2, 0.08, 0.1], 0.6, 0.42, ['time / s', 10, 1], ['x / mm', 100, 50, -100]);
    return () => { const z = 0.6 + b.sim.q('z'); sp.set([-0.3, 0, 0.8], [-0.3, 0, z + 0.025]); bob.position.set(-0.3, 0, z); const r = 0.008 + 0.042 * Math.sqrt(b.p.c / 10); pad.scale.set(r, r, 1); tr.draw((b.s.tr || []).length + '|' + b.p.c, [{ p: [[0, 0], [10, 0]], c: '#8a7a5a', w: 2 }, { p: (b.s.tr || []).filter(q => q[0] <= 10) }]); }; },
  steps: [
    W('A weight bounces in air. The first swing is 80 mm and the fifth is about 60 mm. The tenth will be about', ['35 mm', '45 mm', '0 mm'], 1, 'It loses the same <i>fraction</i> each time, not the same amount: three quarters of 80 is 60, and three quarters of 60 is 45.'),
    M('With the damper at zero, let it swing ten times in air.', 'n', 11, [{}], { where: r => r.c === 0, set: { c: 0 }, lock: ['c'], reveal: true }),
    F('Plot the logarithm of the amplitude against the number of the swing.', ['swing', r => r.n], ['ln(A / mm)', r => Math.log(r.A)], false, 'per swing', { where: r => r.c === 0, say: b => `A straight line falling. Each swing keeps ${(100 * Math.exp(b.fit.m)).toFixed(1)}% of the one before.` }),
    Q('After how many swings has the amplitude halved? N = 0.693 ÷ (size of gradient).', 'N', 'swings', b => 0.693 / -b.fit.m, b => `0.693 ÷ ${(-b.fit.m).toFixed(4)} = ${(0.693 / -b.fit.m).toFixed(1)}`, 'It is another exponential, like the cooling cup.', { tol: 0.05 }),
    D('Now overdo it. Set the damper to 10 and let go.', [{ c: 10 }], { set: { c: 10 }, lock: ['c'], say: b => `No bounce at all, but it crept home in ${last(b).ts} s. This is called overdamped.` }),
    X('Tune the shock absorber. The overshoot must be under 2 mm and the weight must settle in less than 1.0 s.', [{ c: 5.2 }], r => typeof r.ts === 'number' && r.A < 2 && r.ts < 1, r => typeof r.ts !== 'number' ? 'It is still bouncing. Use much more damping.' : `Overshoot ${r.A} mm, settled in ${r.ts} s.`, 'That is <b>critical damping</b>, near c = 2√(mk) = 5.7. A good car, a good door and a good balance are all tuned like this.', { set: { c: 2 }, hint: 'Somewhere between bouncing and creeping.' }),
  ],
  lesson: [
    ['p', 'No swing lasts for ever. Friction and air take a little of its energy each time. This is <b>damping</b>.'], ['p', 'If the resisting force is proportional to the speed, then each swing is a fixed fraction of the last:'], ['eq', 'A = A_{0}e^{−t/τ}'], ['fig', 'plot', 'The envelope of a damped oscillation is an exponential.', { k: 'damp', x: 't', y: 'x' }],
    ['h', 'Three kinds'], ['p', '<b>Light damping.</b> It swings many times, dying slowly. The period is hardly altered.'], ['p', '<b>Critical damping.</b> It returns to rest in the shortest time that is possible without passing the middle.'], ['p', '<b>Heavy damping.</b> It crawls back without passing the middle, and takes longer.'],
    ['ex', 'A swing loses 10% of its amplitude each time. What fraction of its <i>energy</i> does it lose?', 'Energy goes as $A^{2}$. $0.90^{2} = 0.81$, so 19%.'],
    ['tip', 'Do not say that damping makes the oscillations slower. In light damping the <i>amplitude</i> falls and the period stays almost the same.'],
    ['p', 'Builders of tall towers hang a great weight near the top on springs and oil. As the tower sways the weight moves against it and the oil takes up the energy. In Taipei it is a steel ball of 660 tonnes.'],
    ['deep', 'Engineers measure the freedom of an oscillator by its quality factor Q, about the number of swings (times 2π) until the energy is gone. A car’s suspension has 1, a piano string 1000, a quartz watch 100 000, and an atom of an atomic clock over ten thousand million.'],
  ],
  exam: [
    ['The amplitude of a swing falls from 40 to 20 mm in 12 s. What is it after 24 s more, in mm?', 5, 'mm', 'Two more halvings: 20 → 10 → 5 mm.'],
    ['Car shock absorbers should be close to', ['undamped', 'critically damped', 'lightly damped'], 1, 'Quick return without bouncing.'],
    ['Light damping changes the period of an oscillator', ['greatly', 'very little', 'to zero'], 1, 'It is the amplitude that dies away.'],
    ['An oscillator keeps 80% of its amplitude at each swing. What percentage of its energy does it keep?', 64, '%', '0.80² = 0.64 = 64%.'],
  ],
}),
make({
  id: 'resonance', ch: 9, name: 'Resonance', tag: 'A gentle push at the right moment can bring down a bridge.',
  chalk: ['driver at natural frequency', '→ greatest amplitude', 'little damping: sharp peak'],
  p: { f: 0.5, m: 500, d: 'light' }, T: 14, dt: 0.002, go: 'Start the motor', speeds: [1, 4], done: 'tick', view: { at: [0, 0, 0.38], w: 1.0, h: 0.82, el: 6 },
  ctl: [S('f', 'Motor frequency', 'Hz', 0.4, 1.8, 0.05, 2), S('m', 'Mass', 'g', 300, 1000, 100), O('d', 'Damping', [['light', 'Light'], ['heavy', 'Heavy']])],
  init(b) { b.s.x = 0; b.s.v = 0; b.s.mx = 0; }, tick(b, dt) { const s = b.s, m = b.p.m / 1000, c = b.p.d === 'light' ? 0.38 : 1.05, t = b.sim.time; s.v += (-K0 * (s.x - 0.005 * Math.sin(2 * Math.PI * b.p.f * t)) - c * s.v) / m * dt; s.x += s.v * dt; if (t > 14 - 1 / b.p.f) s.mx = Math.max(s.mx, Math.abs(s.x)); },
  read: b => ({ m: b.p.m, d: b.p.d, f: b.p.f, A: n(b.s.mx * 1000, 0.25, 1) }), cols: [['m', 'm / g', 0], ['d', 'damping'], ['f', 'f / Hz', 2], ['A', 'amplitude / mm', 1]],
  scene(k, b) { k.box(0.04, 0.04, 0.86, 'walnut', [-0.16, 0.12, 0.43]); k.box(0.3, 0.1, 0.02, 'walnut', [-0.06, 0.1, 0.01]); k.box(0.2, 0.03, 0.03, 'walnut', [-0.07, 0.11, 0.8]); const mot = k.cyl(0.045, 0.05, 'iron', [0, 0.1, 0.8], 'y'), cr = k.group([0, 0.06, 0.8]); k.cyl(0.03, 0.01, 'brass', [0, 0, 0], 'y', cr); k.sph(0.006, 'red', [0.018, -0.01, 0], cr); const ar = k.box(0.006, 0.006, 0.08, 'steel', [0, 0, 0.7]), sp = k.coilspring(0.018, 16, 'steel', 0.002), bob = k.cyl(0.04, 1, 'brass'); k.ruler(0.3, 0.03, [0.1, 0.0, 0.2], 'z'); const hi = k.box(0.08, 0.002, 0.002, 'red'), lo = k.box(0.08, 0.002, 0.002, 'red');
    return () => { const s = b.s, t = b.running || b.s.fin ? b.sim.time : 0, d = 0.005 * Math.sin(2 * Math.PI * b.p.f * t), top = 0.7 + d * 2; cr.rotation.y = -2 * Math.PI * b.p.f * t; ar.position.set(0, 0.04, 0.74 + d); sp.set([0, 0.04, top], [0, 0.04, 0.37 + s.x * 2]); const h = 0.02 + b.p.m / 1000 * 0.06; bob.scale.z = h; bob.position.set(0, 0.04, 0.37 + s.x * 2 - h / 2); hi.visible = lo.visible = s.fin; hi.position.set(0.08, 0.02, 0.36 + s.mx * 2); lo.position.set(0.08, 0.02, 0.36 - s.mx * 2); }; },
  steps: [
    W('A motor jogs the top of a spring up and down by only 5 mm. The weight will swing most when the motor runs', ['as fast as possible', 'as slowly as possible', 'at the spring’s own frequency'], 2, 'Then every push comes at the right moment and adds to the last. Push a child on a swing and you know it.'),
    Q('The spring has k = 20 N m⁻¹ and the mass is 0.500 kg. What is the natural frequency?', 'f₀', 'Hz', () => Math.sqrt(40) / (2 * Math.PI), () => 'f = (1 ÷ 2π)√(20 ÷ 0.500) = 1.007 Hz', 'Remember it.'),
    M('Drive the 500 g mass, lightly damped, at eight frequencies. Crowd some of them round the one you calculated.', 'f', 8, [0.5, 0.75, 0.9, 1, 1.05, 1.15, 1.35, 1.7].map(f => ({ f })), { gap: 0.04, where: r => r.m === 500 && r.d === 'light', set: { m: 500, d: 'light' }, lock: ['m', 'd'], reveal: true }),
    P('This is the resonance curve. Where is its peak?', ['f / Hz', r => r.f], ['amplitude / mm', r => r.A], ['At 0.5 Hz', 'At about 1.0 Hz', 'At 1.7 Hz'], 1, 'Below it the weight follows the motor. Far above it the weight hardly stirs, and moves against the motor.', { where: r => r.m === 500 && r.d === 'light', curve: () => f => { const w = 2 * Math.PI * f, w0 = 40; return 5 * w0 / Math.hypot(w0 - w * w, 0.76 * w); } }),
    D('Now use heavy damping at 1.00 Hz.', [{ f: 1 }], { set: { d: 'heavy', f: 1, m: 500 }, lock: ['d', 'f', 'm'], say: 'The peak is lower and broader. Damping is what engineers add when they fear resonance.' }),
    X('Resonance on demand. With 800 g and light damping, get more than 44 mm of swing. Calculate first.', [{ f: 0.8 }], r => r.m === 800 && r.d === 'light' && r.A > 44, r => `The swing was ${r.A} mm at ${r.f.toFixed(2)} Hz.`, 'f = (1 ÷ 2π)√(20 ÷ 0.800) = 0.796 Hz.', { set: { m: 800, d: 'light', f: 1.5 }, lock: ['m', 'd'], hints: ['Put 0.800 kg into the formula of the second step.'] }),
  ],
  lesson: [
    ['p', 'In 1831 a troop of soldiers marched in step over a bridge at Broughton, near Manchester. The bridge began to bounce in time with their boots, and broke. Ever since then soldiers have broken step on bridges.'], ['h', 'Forced oscillations'], ['p', 'Leave a thing alone and it swings at its own <b>natural frequency</b>. Drive it, and it must swing at the frequency of the <b>driver</b>. How <i>widely</i> depends on how near the two are.'], ['fig', 'plot', 'Amplitude against driving frequency. Light damping gives a tall narrow peak.', { k: 'peak', x: 'driver frequency', y: 'amplitude', t: 'resonance', tx: 190, ty: 40 }],
    ['p', '<b>Resonance</b> is the large response when the driving frequency equals the natural frequency. The driver then pushes always in the direction of motion, and so puts in energy at every instant. The swing grows until damping takes out as much as the driver puts in.'],
    ['ex', 'A car’s body bounces at 1.2 Hz on its springs. The joints in a road are 15 m apart. At what speed is the ride worst?', '$v = 15 × 1.2 = 18$ m s⁻¹.'],
    ['p', 'It is useful as well as dangerous. A radio picks one station by resonance. An MRI scanner makes the atoms in your body resonate. A wine glass can be sung to pieces.'],
    ['tip', 'Exam points for more damping: the peak is <b>lower</b>, <b>broader</b>, and moves to a <b>slightly lower</b> frequency.'],
    ['tip', 'At resonance the driver is a quarter of a cycle ahead of the oscillator. Far below, they are in step. Far above, exactly out of step.'],
    ['deep', 'The Tacoma Narrows bridge, which twisted itself to pieces in 1940, is in all the books as resonance. It was subtler. The wind was steady and had no beat of its own. The motion of the deck itself shaped the wind that drove it, and so it fed itself.'],
  ],
  exam: [
    ['Resonance occurs when the driving frequency', ['is very high', 'equals the natural frequency', 'is zero'], 1, 'Each push then adds to the last.'],
    ['A system has k = 200 N m⁻¹ and m = 2.0 kg. What driving frequency makes it resonate, in Hz?', 10 / (2 * Math.PI), 'Hz', '√(200 ÷ 2.0) ÷ 2π = 1.59 Hz.'],
    ['Increasing the damping makes the resonance peak', ['higher and sharper', 'lower and broader', 'vanish at once'], 1, 'More of the energy is taken out in each swing.'],
    ['Which of these is a useful resonance?', ['A bridge in the wind', 'Tuning a radio', 'A rattling bus window'], 1, 'The circuit responds to one frequency and ignores the rest.'],
  ],
}),
make({
  id: 'coupled', ch: 9, go: 'Release them', name: 'Coupled pendulums', tag: 'One swings, one hangs still. Wait a little, and they change places.',
  chalk: ['two pendulums, two modes', 'energy goes to and fro', 'exchange rate = f₂ − f₁'],
  p: { how: 'same', k: 1 }, view: { at: [0, 0, 0.35], w: 0.95, h: 0.74, el: 6 }, ctl: [O('how', 'Start', [['same', 'Together'], ['opp', 'Opposite'], ['one', 'Only one']]), S('k', 'Spring between them', 'N m⁻¹', 0.6, 2, 0.2, 1)], speeds: [1, 4],
  xml: p => model([-1, 1].map((s, i) => `<body name="p${i}" pos="${s * 0.13} 0 .68"><joint name="j${i}" type="hinge" axis="0 -1 0" damping=".0002"/><geom type="sphere" size=".025" pos="0 0 -.5" mass=".2" contype="0" conaffinity="0"/><site name="s${i}" pos="0 0 -.5"/></body>`).join(''), { dt: 0.002, more: `<tendon><spatial stiffness="${p.k}" springlength=".26"><site site="s0"/><site site="s1"/></spatial></tendon>` }),
  init(b) { b.sim.q('j0', 0); }, start(b) { const a = 0.12; b.sim.q('j0', b.p.how === 'opp' ? -a : a); b.sim.q('j1', b.p.how === 'one' ? 0 : a); b.s.pk = []; b.s.N = 0; b.s.min = []; },
  tick(b) { const s = b.s, v = b.sim.v('j0'), q = b.sim.q('j0'), t = b.sim.time; if (s.pv !== undefined && s.pv * v < 0) { s.pk.push([t, q * q]); if (b.p.how === 'one') { const L = s.pk.length; if (L >= 3) { const [A, B, C] = s.pk.slice(-3); if (B[1] <= A[1] && B[1] < C[1]) { const d = (A[1] - C[1]) / (2 * (A[1] - 2 * B[1] + C[1])); s.min.push(B[0] + d * (C[0] - B[0])); } } } } if (s.pv > 0 !== v > 0 && v > 0 === (s.v0 ??= v > 0)) { s.N++; s.tb = t; } s.pv = v; },
  end: b => b.p.how === 'one' ? b.s.min.length >= 2 : b.s.pk.length >= 20, done: 'chime', read: b => ({ how: { same: 'together', opp: 'opposite', one: 'one' }[b.p.how], k: b.p.k, T: b.p.how === 'one' ? '–' : n(b.s.pk[19][0] / 10, 0.002, 3), Tx: b.p.how === 'one' ? n(b.s.min[1] - b.s.min[0], 0.03, 2) : '–' }), cols: [['how', 'start'], ['k', 'k / N m⁻¹', 1], ['T', 'one swing / s', 3], ['Tx', 'exchange / s', 2]],
  scene(k, b) { for (const s of [-1, 1]) k.box(0.03, 0.05, 0.72, 'walnut', [s * 0.32, 0, 0.36]); k.box(0.7, 0.05, 0.03, 'walnut', [0, 0, 0.71]); const r = [0, 1].map(() => k.rope(0.0018, 'string')), o = ['red', 'blue'].map(m => k.sph(0.027, m)), sp = k.coilspring(0.009, 16, 'steel', 0.001); const eb = ['#c4332b', '#2f62b5'].map((c, i) => k.box(0.05, 0.01, 1, k.lit(c, 0.3), [0.42 + i * 0.07, 0.1, 0])); k.plate('energy', [0.455, 0.09, 0.02], 0.12);
    return () => { const P0 = [0, 1].map(i => { const q = b.sim.q('j' + i), x = (i ? 0.13 : -0.13) + 0.5 * Math.sin(q), z = 0.68 - 0.5 * Math.cos(q); r[i].set([i ? 0.13 : -0.13, 0, 0.7], [x, 0, z]); o[i].position.set(x, 0, z); const v = b.sim.v('j' + i), E = 0.1 * 0.25 * v * v + 0.2 * G * 0.5 * (1 - Math.cos(q)), h = Math.max(0.002, E / 0.0072 * 0.3); eb[i].scale.z = h; eb[i].position.z = 0.05 + h / 2; return [x, 0, z]; }); sp.set([P0[0][0] + 0.025, 0, P0[0][2]], [P0[1][0] - 0.025, 0, P0[1][2]]); }; },
  steps: [
    W('Two equal pendulums are joined by a weak spring. You set only the red one swinging. After a while', ['both swing half as much and stay so', 'the red one stops and the blue one has all the swing', 'both stop'], 1, 'Then it all comes back again. Each pulls the other in time with its own swing, which is resonance.'),
    D('See it. Start only the red one and watch the bars of energy.', [{ how: 'one' }], { set: { how: 'one', k: 1 }, lock: ['how', 'k'], reveal: true }),
    D('Now start them together, side by side.', [{ how: 'same' }], { set: { how: 'same', k: 1 }, lock: ['how', 'k'], say: 'They swing for ever in step. The spring is never stretched, so it might as well not be there.' }),
    D('Now start them opposite, towards each other.', [{ how: 'opp' }], { set: { how: 'opp', k: 1 }, lock: ['how', 'k'], say: 'This also stays as it is, but it is quicker. The spring helps gravity to bring them back.' }),
    Q('These two are the <i>normal modes</i>. Work out the frequency of each from your periods. What is the difference, f₂ − f₁?', 'Δf', 'Hz', b => 1 / last(b, r => r.how === 'opposite' && r.k === 1).T - 1 / last(b, r => r.how === 'together' && r.k === 1).T, b => { const a = last(b, r => r.how === 'opposite' && r.k === 1).T, c = last(b, r => r.how === 'together' && r.k === 1).T; return `1 ÷ ${a} − 1 ÷ ${c} = ${(1 / a - 1 / c).toFixed(4)} Hz`; }, '', { tol: 0.05 }),
    Q('The energy should go across and come back once in 1 ÷ Δf. How long is that? Compare it with your first run.', 't', 's', b => 1 / (1 / last(b, r => r.how === 'opposite' && r.k === 1).T - 1 / last(b, r => r.how === 'together' && r.k === 1).T), b => { const d = 1 / last(b, r => r.how === 'opposite' && r.k === 1).T - 1 / last(b, r => r.how === 'together' && r.k === 1).T; return `1 ÷ ${d.toFixed(4)} = ${(1 / d).toFixed(2)} s`; }, b => `You timed ${last(b, r => r.how === 'one' && r.k === 1).Tx} s. The curious exchange is only two plain swings going in and out of step.`, { tol: 0.05, truth: b => last(b, r => r.how === 'one' && r.k === 1).Tx, tt: 0.6 }),
    X('Make the exchange quicker. Get it below 4.0 s.', [{ k: 2 }], r => typeof r.Tx === 'number' && r.Tx < 4, r => `The exchange took ${r.Tx} s.`, 'A stronger link means quicker trade.', { set: { how: 'one', k: 1 }, lock: ['how'], hint: 'What joins them?' }),
  ],
  lesson: [
    ['p', 'In 1665 Christiaan Huygens lay ill in bed and watched two clocks on his wall. Their pendulums had fallen into step, and if he disturbed them they did so again within the half hour. They were talking through the beam from which they hung.'], ['p', 'When two swinging things can pull on each other they are <b>coupled</b>. The motion can look very strange. But it is always made of a few simple ones, called <b>normal modes</b>, in which every part swings at a single frequency.'], ['fig', 'force3', 'Mode one: side by side. Mode two: against each other.', {}], ['eq', 'f_{1} = \\frac{1}{2π}\\sqrt{\\frac{g}{l}}     f_{2} = \\frac{1}{2π}\\sqrt{\\frac{g}{l} + \\frac{2k}{m}}'],
    ['p', 'Start one pendulum only and you have started both modes at once, equally. At first they add up for the red bob and cancel for the blue. But they run at different rates. After half a beat they have slipped, and it is the red that cancels.'],
    ['ex', 'Two modes have frequencies 0.70 and 0.80 Hz. How long is it until the energy has gone across and come back?', '$1 ÷ (0.80 − 0.70) = 10$ s.'],
    ['tip', 'The number of modes equals the number of independent moving parts. Two pendulums, two modes. Three, three. A string has infinitely many, and we call them harmonics.'],
    ['deep', 'A molecule of carbon dioxide has modes too. One of them, a bending, resonates with infra-red light from the warm ground. That is why this gas keeps the Earth warm, and why nitrogen and oxygen, which lack such a mode, do not.'],
  ],
  exam: [
    ['In a normal mode, all parts of the system', ['move at the same speed', 'oscillate at the same frequency', 'are at rest'], 1, 'That is the definition.'],
    ['Two modes at 1.00 Hz and 1.25 Hz are excited together. What is the time of the full exchange, in s?', 4, 's', '1 ÷ 0.25 = 4.0 s.'],
    ['When two equal coupled pendulums swing in step, the spring between them', ['is stretched and squeezed', 'keeps its natural length', 'breaks'], 1, 'So it has no effect, and the frequency is that of a single pendulum.'],
    ['Energy passes completely from one pendulum to the other only if they', ['have equal natural frequencies', 'are heavy', 'are far apart'], 0, 'It is a case of resonance.'],
  ],
}),
make({
  id: 'pulses', ch: 9, name: 'Pulses on a spring', tag: 'Flick a long spring and follow the hump. It comes back changed.',
  chalk: ['v = √(F/μ)', 'fixed end: upside down', 'pulses pass through each other'],
  p: { F: 1, end: 'fixed', two: 'one' }, dt: 0.004, T: b => b.p.two === 'one' ? 8 / Math.sqrt(b.p.F / 0.05) : 4.4 / Math.sqrt(b.p.F / 0.05), go: 'Flick', snd: 'spring', done: 'tick', view: { at: [0, 0, 0.2], w: 1.5, h: 0.5, el: 10 },
  ctl: [S('F', 'Tension', 'N', 0.5, 5, 0.5, 1), O('end', 'Far end', [['fixed', 'Fixed'], ['free', 'Free']]), O('two', 'Send', [['one', 'One pulse'], ['up', 'Two, alike'], ['down', 'Two, opposite']])],
  read: b => b.p.two === 'one' ? { F: b.p.F, end: b.p.end, t: n(8 / Math.sqrt(b.p.F / 0.05), 0.006, 3), back: b.p.end === 'fixed' ? 'upside down' : 'upright' } : { F: b.p.F, end: b.p.end, t: '–', back: b.p.two === 'up' ? 'met: doubled' : 'met: cancelled' }, cols: [['F', 'F / N', 1], ['end', 'end'], ['t', 'there and back / s', 3], ['back', 'result']],
  scene(k, b) { const X0 = -0.62, sc = 0.31, ln = k.line(420, '#d8dde0', 0), L2 = k.line(200, '#ffcf6a', 0.004); k.box(0.05, 0.12, 0.34, 'walnut', [X0 - 0.03, 0.04, 0.17]); const wall = k.box(0.05, 0.12, 0.34, 'walnut', [X0 + 4 * sc + 0.03, 0.04, 0.17]), rod = k.cyl(0.004, 0.4, 'steel', [X0 + 4 * sc, 0, 0.2]), rg = k.add(new k.THREE.TorusGeometry(0.01, 0.003, 8, 20), k.m('brass').clone()); k.ruler(1.24, 0.03, [X0, -0.08, 0.02], 'x');
    return () => { const v = Math.sqrt(b.p.F / 0.05), t = b.running ? b.sim.time : b.s.fin ? (b.p.two === 'one' ? 99 : b.sim.time) : -1, g = u => 0.075 * Math.exp(-((u / 0.17) ** 2)), sgn = b.p.end === 'fixed' ? -1 : 1; const y = x => t < 0 ? 0 : b.p.two === 'one' ? g(x - v * t) + sgn * g(x - (8 - v * t)) : g(x - v * t) + (b.p.two === 'up' ? 1 : -1) * g(x - (4 - v * t)); ln.set(u => { const a = u * 170 * Math.PI * 2, x = u * 4; return [X0 + x * sc, Math.cos(a) * 0.011, 0.2 + y(x) + Math.sin(a) * 0.011]; }); L2.set(u => [X0 + u * 4 * sc, 0, 0.2 + y(u * 4)]); L2.mesh.visible = false; wall.visible = b.p.end === 'fixed'; rod.visible = rg.visible = !wall.visible; rg.position.set(X0 + 4 * sc, 0, 0.2 + y(4)); }; },
  steps: [
    W('An upward hump runs along a spring whose far end is <i>fixed</i> to a wall. It comes back', ['still upward', 'turned upside down', 'not at all'], 1, 'The hump pulls the wall up. By the third law the wall pulls the spring down, and sends back a hump the other way up.'),
    D('Send one pulse to the fixed end.', [{}], { set: { end: 'fixed', two: 'one' }, lock: ['end', 'two'], reveal: true }),
    D('Now to a free end, where a ring can slide on a rod.', [{}], { set: { end: 'free', two: 'one' }, lock: ['end', 'two'], say: 'It came back upright. The free end overshoots like the tip of a whip, and pulls the spring up after it.' }),
    M('The spring is 4.0 m long. Time the journey there and back for five tensions.', 'F', 5, [0.5, 1, 2, 3.5, 5].map(F => ({ F })), { gap: 0.4, where: r => typeof r.t === 'number', set: { two: 'one' }, lock: ['two'] }),
    F('The speed is 8.0 m divided by the time. Plot v² against the tension.', ['F / N', r => r.F], ['v² / m² s⁻²', r => (8 / r.t) ** 2], true, 'kg⁻¹ m', { where: r => typeof r.t === 'number' }),
    Q('v² = F ÷ μ, so the gradient is 1/μ. What is the mass of each metre of the spring, in grams?', 'μ', 'g m⁻¹', b => 1000 / b.fit.m, b => `μ = 1 ÷ ${b.fit.m.toFixed(2)} = ${(1 / b.fit.m).toFixed(4)} kg m⁻¹ = ${(1000 / b.fit.m).toFixed(1)} g m⁻¹`, 'You have weighed the spring without lifting it.', { truth: 50, tt: 2 }),
    D('Send two pulses from the two ends, one up and one down, and watch the middle. Slow the film.', [{ two: 'down' }], { set: { two: 'down', F: 0.5 }, lock: ['two', 'F'], say: 'For an instant the spring is flat. Yet both humps come out unharmed. Where was the energy? In the motion: the flat spring was moving.' }),
  ],
  lesson: [
    ['p', 'A wave is a strange traveller. It crosses the sea but the water stays at home. What moves along is a <i>shape</i>, and with it energy.'], ['p', 'In a <b>transverse</b> wave the parts move across the line of travel, as on a rope, or in light. In a <b>longitudinal</b> wave they move along it, as in sound.'], ['h', 'How fast?'], ['p', 'On a string the speed depends on how tight it is and how heavy, and on nothing else. A harder flick makes a taller hump, not a quicker one.'], ['eq', 'v = \\sqrt{\\frac{F}{μ}}'], ['p', 'Here μ is the mass of each metre.'],
    ['fig', 'wave', 'The shape moves along. Each part of the string only goes up and down.', {}],
    ['ex', 'A 20 m rope has a mass of 4.0 kg and is pulled with 180 N. How long does a pulse take to run along it?', '$μ = 0.20$ kg m⁻¹. $v = \\sqrt{180/0.20} = 30$ m s⁻¹. $t = 0.67$ s.'],
    ['h', 'Superposition'], ['p', '<i>Where two waves meet, the displacement is the sum of the two.</i> After that each goes on as though it had met nobody. Stones cannot do this. It is the mark of a wave.'],
    ['tip', 'Reflection at a fixed end, or at a denser medium: <b>inverted</b>. At a free end, or at a lighter medium: <b>upright</b>. The same rule holds for light, as you will see with soap films.'],
    ['deep', 'Because ordinary waves pass through one another, a room can be full of a hundred conversations, a dozen radio stations and the light of every lamp, all at once in the same space, and each arrives as it was sent.'],
  ],
  exam: [
    ['A string has μ = 0.0050 kg m⁻¹ and tension 50 N. What is the wave speed?', 100, 'm s⁻¹', '√(50 ÷ 0.0050) = 100 m s⁻¹.'],
    ['Sound in air is a', ['transverse wave', 'longitudinal wave', 'standing current of air'], 1, 'The air moves to and fro along the direction of travel.'],
    ['Pulses of +3 cm and −2 cm meet. What is the displacement where they overlap exactly, in cm?', 1, 'cm', '+3 − 2 = +1 cm.'],
    ['To double the speed of waves on a string the tension must be', ['doubled', 'made four times as large', 'halved'], 1, 'v ∝ √F.'],
  ],
}),
make({
  id: 'standing', ch: 9, name: 'Standing waves on a string', tag: 'Turn the dial until the string bursts into loops.',
  chalk: ['f = n f₁', 'λ = 2L / n', 'nodes stand still'],
  p: { f: 20 }, secret: () => ({ f1: rnd(12, 18, 0.5) }), T: 0, go: 'Note this frequency', view: { at: [0, 0, 0.22], w: 1.4, h: 0.5, el: 8 }, ctl: [S('f', 'Vibrator frequency', 'Hz', 5, 100, 0.5, 1)],
  init(b) { const u = Math.PI * b.p.f / b.p.f1, d = Math.hypot(Math.sin(u), 0.07); b.s.A = 1 / d; b.s.n = Math.round(b.p.f / b.p.f1); b.s.on = b.s.n > 0 && Math.abs(b.p.f / b.p.f1 - b.s.n) < 0.03; }, read: b => ({ f: b.p.f, A: round(b.s.A * 2, 0), n: b.s.on ? b.s.n : '–' }), cols: [['f', 'f / Hz', 1], ['A', 'swing / mm', 0], ['n', 'loops', 0]], show: b => [Math.round(b.s.A * 2), 'mm of swing'], sp: [0.42, -0.14, 0],
  scene(k, b) { const X0 = -0.6, L = 1.1; k.box(0.1, 0.12, 0.17, 'iron', [X0 - 0.05, 0.03, 0.085]); const pin = k.cyl(0.004, 0.06, 'brass', [X0, 0, 0.2]); k.box(0.03, 0.06, 0.22, 'walnut', [X0 + L + 0.02, 0.02, 0.11]); k.cyl(0.03, 0.012, 'brass', [X0 + L + 0.02, 0, 0.215], 'y'); k.rope(0.0012, 'string').set([X0 + L + 0.05, 0, 0.215], [X0 + L + 0.05, 0, 0.08]); k.weight(200, [X0 + L + 0.05, 0, 0.02]); const G0 = Array.from({ length: 9 }, (_, i) => k.line(160, i === 8 ? '#fff6df' : '#e8dcc0', i === 8 ? 0.0018 : 0.0008)), nd = Array.from({ length: 10 }, () => k.sph(0.005, k.lit('#ff5a3a', 0.6))); k.ruler(1.1, 0.03, [X0, -0.06, 0.02], 'x'); let tt = 0;
    return (dt = 0) => { tt += dt; const kk = Math.PI * b.p.f / b.p.f1, A = b.s.A * 0.0062, ph = tt * Math.min(b.p.f, 9) * 2.2; G0.forEach((g, i) => { const c = i === 8 ? Math.cos(ph) : Math.cos(i / 7 * Math.PI); g.set(u => [X0 + u * L, 0, 0.23 + A * c * Math.sin(kk * (1 - u))]); }); pin.position.z = 0.2 + 0.004 * Math.cos(ph); nd.forEach((o, i) => { o.visible = b.s.on && i <= b.s.n; o.position.set(X0 + L * (1 - Math.min(1, i / b.s.n)), 0, 0.23); }); }; },
  steps: [
    W('A string shakes at its best at 15 Hz, in one loop. The next frequency at which it shakes wildly will be', ['16 Hz', '22.5 Hz', '30 Hz'], 2, 'Only whole numbers of loops fit between the ends: 15, 30, 45 and so on. Everything between is a feeble quiver.'),
    M('Turn the dial slowly. Find four frequencies at which the string stands in clear loops with sharp nodes, and note each.', 'n', 4, b => [1, 2, 3, 4].map(i => ({ f: i * b.p.f1 })), { where: r => typeof r.n === 'number', reveal: true, hint: 'Watch the lit figure and go for the largest swing. The lowest lies between 12 and 18 Hz, and the others are its multiples.' }),
    F('Plot the frequency against the number of loops.', ['loops n', r => r.n], ['f / Hz', r => r.f], true, 'Hz per loop', { where: r => typeof r.n === 'number', say: 'The gradient is the fundamental frequency, the note of the open string.' }),
    Q('The string is 1.10 m long. In its lowest mode, how long is the full wave?', 'λ₁', 'm', () => 2.2, () => 'One loop is half a wave: λ = 2 × 1.10 = 2.20 m', '', { hints: ['One loop is only half a wavelength.'] }),
    Q('So what is the speed of waves on this string?', 'v', 'm s⁻¹', b => b.fit.m * 2.2, b => `v = fλ = ${b.fit.m.toFixed(2)} × 2.20 = ${(b.fit.m * 2.2).toFixed(1)} m s⁻¹`, '', { truth: b => b.p.f1 * 2.2, tt: 1.2 }),
    X('Without searching, set the frequency for <b>five</b> loops.', b => [{ f: 5 * b.p.f1 }], r => r.n === 5, r => typeof r.n === 'number' ? `That is ${r.n} loops.` : 'The string is only quivering. Calculate it.', 'You predicted a sound before it was made. Pythagoras would have wept for joy.', { hints: ['Five times the gradient.'] }),
  ],
  lesson: [
    ['p', 'Shake one end of a string that is tied at the other. The waves run down, turn over at the end, and run back through those still coming. At most frequencies the result is a muddle. At a few it settles into a pattern that does not travel at all.'], ['fig', 'standing', 'The third harmonic: three loops, four nodes.', { n: 3, l: 1 }], ['p', 'Points that never move are <b>nodes</b>. Half-way between are the points that move most, the <b>antinodes</b>. From node to node is half a wavelength.'], ['h', 'What fits'], ['p', 'Both ends are nodes. So a whole number of half-waves must fit in the length:'], ['eq', 'L = n\\frac{λ}{2}     f_{n} = \\frac{nv}{2L}'], ['p', 'The lowest is the <b>fundamental</b>, or first harmonic. The rest are its whole-number multiples.'],
    ['ex', 'A 0.65 m guitar string sounds 196 Hz. What is the speed of waves on it?', '$v = 2Lf = 2 × 0.65 × 196 = 255$ m s⁻¹.'],
    ['tip', 'Standing against travelling: in a standing wave no energy moves along, the amplitude differs from place to place, and all points in one loop move <b>in phase</b>. Learn these three.'],
    ['tip', 'Count carefully. Three loops have four nodes, counting the ends.'],
    ['deep', 'In 1924 Louis de Broglie saw that if an electron is a wave, then only whole numbers of waves can fit round an atom. All at once the strange rule of Bohr, that only certain orbits are allowed, was no stranger than a violin.'],
  ],
  exam: [
    ['A 0.80 m string vibrates in 4 loops. What is the wavelength, in m?', 0.4, 'm', 'Each loop is 0.20 m, which is half a wave: λ = 0.40 m.'],
    ['The fundamental of a string is 110 Hz. What is the frequency of the third harmonic?', 330, 'Hz', '3 × 110 = 330 Hz.'],
    ['At a node, the string', ['moves most', 'never moves', 'moves at half amplitude'], 1, 'The two waves always cancel there.'],
    ['The distance between neighbouring nodes is', ['λ', 'λ/2', 'λ/4'], 1, 'One loop is half a wave.'],
  ],
}),
make({
  id: 'tension', ch: 9, name: 'Wave speed and tension', tag: 'Build an instrument: hang weights, slide the bridge, and tune it to concert pitch.',
  chalk: ['f₁ = v / 2L', 'v = √(F/μ)', 'tighter, shorter, thinner = higher'],
  p: { m: 3, L: 60, w: 'thin' }, secret: () => ({ mu: rnd(1.2, 2, 0.1) }), T: 1.2, go: 'Pluck the string', snd: 'click', start(b) { const f = f1(b.p); b.sound('notes', { f: [f, 2 * f, 3 * f, 4 * f], a: [1.6, 0.8, 0.5, 0.25], t: 1.6, type: 'triangle' }); }, view: { at: [0, 0, 0.08], w: 1.3, h: 0.36, el: 20 },
  ctl: [S('m', 'Hanging mass', 'kg', 1, 10, 0.1, 1), S('L', 'Sounding length', 'cm', 30, 80, 1), O('w', 'String', [['thin', 'Thin'], ['thick', 'Thick'], ['x', 'Mystery']])],
  read: b => ({ w: { thin: 'thin', thick: 'thick', x: 'mystery' }[b.p.w], m: b.p.m, L: b.p.L, f: n(f1(b.p), 0.002 * f1(b.p), 1) }), cols: [['w', 'string'], ['m', 'm / kg', 1], ['L', 'L / cm', 0], ['f', 'f / Hz', 1]], show: (b, r) => [r ? r.f.toFixed(1) : '–', 'hertz'], sp: [0.05, -0.26, 0],
  scene(k, b) { k.rbox(1.15, 0.13, 0.06, k.paint('#b9793a', { roughness: 0.4 }), [-0.05, 0, 0.05]); k.cyl(0.035, 0.002, 'black', [0.1, 0, 0.0805]); const a = k.box(0.008, 0.11, 0.03, 'walnut', [-0.5, 0, 0.095]), br = k.box(0.008, 0.11, 0.03, 'walnut', [0, 0, 0.095]); k.cyl(0.02, 0.05, 'brass', [0.55, 0, 0.1], 'y'); const s0 = k.line(60, '#e9e4d6', 0.0012), GH = Array.from({ length: 7 }, () => k.line(60, '#fff3d0', 0.0007)), s2 = k.rope(0.0012, 'string'), s3 = k.rope(0.0012, 'string'), wt = Array.from({ length: 10 }, () => k.cyl(0.034, 0.013, 'iron')); k.ruler(0.8, 0.025, [-0.5, -0.05, 0.081], 'x'); let tt = 0;
    return (dt = 0) => { tt += dt; const x1 = -0.5 + b.p.L / 100, z = 0.112, A = b.running ? 0.013 * Math.exp(-b.sim.time * 2.2) : 0; br.position.x = x1; s0.set(u => [-0.5 + u * b.p.L / 100, 0, z + A * Math.cos(tt * 40) * Math.sin(Math.PI * u)]); GH.forEach((g, i) => { g.mesh.visible = A > 0.0006; g.set(u => [-0.5 + u * b.p.L / 100, 0, z + A * Math.cos(i / 6 * Math.PI) * Math.sin(Math.PI * u)]); }); s2.set([x1, 0, z], [0.55, 0, 0.12]); s3.set([0.57, 0, 0.1], [0.57, 0, -0.06]); wt.forEach((o, i) => { o.visible = i < Math.ceil(b.p.m); o.position.set(0.57, 0, -0.2 + i * 0.014 + 0.0); }); }; },
  steps: [
    W('To make a string sound an octave higher, which is twice the frequency, you must pull it', ['twice as hard', 'four times as hard', 'half as hard'], 1, 'The speed of the wave goes as the square root of the tension.'),
    M('With the thin string at 60 cm, pluck it with five different weights.', 'm', 5, [1, 2.5, 4, 7, 10].map(m => ({ m })), { gap: 1, where: r => r.w === 'thin' && r.L === 60, set: { w: 'thin', L: 60 }, lock: ['w', 'L'], reveal: true }),
    F('The speed is v = 2Lf = 1.20 × f. Plot v² against the tension mg.', ['F / N', r => r.m * G], ['v² / m² s⁻²', r => (1.2 * r.f) ** 2], true, 'm kg⁻¹', { where: r => r.w === 'thin' && r.L === 60 }),
    Q('The gradient is 1/μ. How many grams does a metre of the thin string weigh?', 'μ', 'g m⁻¹', b => 1000 / b.fit.m, b => `1 ÷ ${b.fit.m.toFixed(0)} = ${(1 / b.fit.m).toExponential(2)} kg m⁻¹ = ${(1000 / b.fit.m).toFixed(2)} g m⁻¹`, '', { truth: 0.8, tt: 0.03 }),
    X('Tune the <i>thick</i> string to 110 Hz, the A string of a guitar, within 1 Hz. The length is 60 cm.', [{ m: 4.3 }], r => r.w === 'thick' && Math.abs(r.f - 110) <= 1.1, r => `It sounds ${r.f} Hz.`, 'It has three times the mass per metre, so it sounds much lower. That is why bass strings are wound with wire.', { set: { w: 'thick', L: 60, m: 6 }, lock: ['w', 'L'], hints: ['v = 1.20 × 110 = 132 m s⁻¹, and F = μv² with μ = 0.0024 kg m⁻¹.'] }),
    D('Pluck the mystery string with 5.0 kg and 60 cm.', [{}], { set: { w: 'x', L: 60, m: 5 }, lock: ['w', 'L', 'm'] }),
    Q('What is the mass per metre of the mystery string, in g m⁻¹?', 'μ', 'g m⁻¹', b => 5 * G / (1.2 * last(b).f) ** 2 * 1000, b => `v = 1.20 × ${last(b).f} = ${(1.2 * last(b).f).toFixed(1)}. μ = F ÷ v² = 49.05 ÷ ${((1.2 * last(b).f) ** 2).toFixed(0)} = ${(5 * G / (1.2 * last(b).f) ** 2 * 1000).toFixed(2)} g m⁻¹`, '', { truth: b => b.p.mu, tt: 0.04 }),
  ],
  lesson: [
    ['p', 'A player tunes a guitar with the pegs, chooses a note with the fingers, and buys strings of six different weights. Three ways to change a pitch, and Marin Mersenne, a friar in Paris, found the law of each in 1636.'], ['eq', 'f_{1} = \\frac{1}{2L}\\sqrt{\\frac{F}{μ}}'], ['p', '<b>Length.</b> Halve it and the note goes up an octave. That is the twelfth fret.'], ['p', '<b>Tension.</b> Four times the pull for an octave.'], ['p', '<b>Mass.</b> Four times the mass for an octave <i>down</i>.'], ['fig', 'standing', 'A plucked string in its fundamental mode.', { n: 1, l: 1 }],
    ['ex', 'A 0.33 m violin string, 0.50 g m⁻¹, must sound 440 Hz. What tension is needed?', '$v = 2 × 0.33 × 440 = 290$ m s⁻¹. $F = μv^{2} = 0.00050 × 290^{2} = 42$ N.'],
    ['p', 'The full set of strings in a grand piano pulls with the weight of some twenty tonnes. That is why it has an iron frame.'],
    ['tip', 'To check your graph: $v^{2}$ against $F$ is straight, and passes through zero. $v$ against $F$ is a curve. If you are asked for a straight line, square the $v$.'],
    ['deep', 'You can find the formula by thinking alone. Speed must be made from newtons and kilograms per metre. The only way to combine them into metres per second is $\\sqrt{F/μ}$. The method of dimensions gives everything but the number in front, and here that is one.'],
  ],
  exam: [
    ['The tension in a string is made nine times greater. The frequency becomes', ['3 times greater', '9 times greater', '81 times greater'], 0, 'f ∝ √F.'],
    ['A 0.50 m string has v = 300 m s⁻¹. What is its fundamental, in Hz?', 300, 'Hz', '300 ÷ (2 × 0.50) = 300 Hz.'],
    ['A guitarist presses a string at half its length. The note', ['falls an octave', 'rises an octave', 'does not change'], 1, 'Half the length, twice the frequency.'],
    ['What tension gives v = 200 m s⁻¹ on a string of 1.0 g m⁻¹, in N?', 40, 'N', '0.0010 × 200² = 40 N.'],
  ],
}),
make({
  id: 'ripple', ch: 9, name: 'The ripple tank', tag: 'A sea on the bench. Freeze it with a lamp and measure its waves.',
  chalk: ['v = f λ', 'shallow water: slower, shorter', 'narrow gap: waves spread'],
  p: { f: 8, dep: 'deep', src: 'plane' }, T: 0, go: 'Measure the wavelength', view: { at: [0, 0.02, 0.02], w: 1.05, h: 0.5, el: 46, az: 0 }, ctl: [S('f', 'Dipper frequency', 'Hz', 5, 20, 1), O('dep', 'Water', [['deep', 'Deep'], ['shallow', 'Shallow']]), O('src', 'Dipper', [['plane', 'Bar'], ['one', 'Point'], ['two', 'Two points'], ['gap', 'Bar and gap']])], change: (b, k) => { b.s = {}; return k === 'src'; },
  read: b => ({ dep: b.p.dep, f: b.p.f, lam: n(V[b.p.dep] / b.p.f * 100, 0.012, 2) }), cols: [['dep', 'water'], ['f', 'f / Hz', 0], ['lam', 'λ / cm', 2]], show: (b, r) => [r.lam.toFixed(2), 'cm wavelength'], sp: [0.4, -0.12, 0],
  scene(k, b) { const w = 0.6, h = 0.46, wv = k.waves([-0.08, 0.04, 0.03], w, h, { fade: 9 }); for (const s of [-1, 1]) { k.box(0.02, h + 0.06, 0.05, 'glassy', [-0.08 + s * (w / 2 + 0.02), 0.04, 0.03]); } k.box(w + 0.06, 0.02, 0.05, 'glassy', [-0.08, 0.04 + h / 2 + 0.02, 0.03]); k.ruler(0.5, 0.03, [-0.42, -0.19, 0.03], 'x').rotation.z = Math.PI / 2; const bar = k.box(w * 0.96, 0.012, 0.02, 'brass', [-0.08, 0, 0.05]), pt = [0, 1].map(() => k.sph(0.01, 'brass')), wl = [-1, 1].map(s => k.box(w / 2 - 0.02, 0.012, 0.03, 'walnut', [-0.08 + s * (w / 4 + 0.01), 0.04 - 0.06, 0.045])); let ph = 0;
    return (dt = 0) => { ph += dt * 5; const kk = 2 * Math.PI * b.p.f / V[b.p.dep], s = b.p.src, y0 = -h / 2 + 0.012; bar.visible = s === 'plane' || s === 'gap'; bar.position.y = 0.04 + y0; wl.forEach(o => o.visible = s === 'gap'); pt.forEach((o, i) => { o.visible = s === 'two' || (s === 'one' && i === 0); o.position.set(-0.08 + (s === 'two' ? (i ? 0.05 : -0.05) : 0), 0.04 + y0 + 0.03, 0.045); });
      wv.set(s === 'plane' ? { src: [[0, 99]], k: kk, ph, bar: 9 } : s === 'gap' ? { src: Array.from({ length: 5 }, (_, i) => [(i - 2) * 0.007, -0.06]), k: kk, ph, bar: -0.06, amp: 1.4 } : { src: s === 'two' ? [[-0.05, y0 + 0.03], [0.05, y0 + 0.03]] : [[0, y0 + 0.03]], k: kk, ph, amp: 1.5 }); }; },
  steps: [
    W('The dipper goes twice as fast. The ripples', ['travel twice as fast', 'are half as far apart', 'are twice as far apart'], 1, 'The water decides the speed. The dipper decides only how often. So the ripples crowd together.'),
    M('Use the straight bar in deep water. Measure the wavelength at five frequencies.', 'f', 5, [5, 7, 10, 14, 20].map(f => ({ f })), { where: r => r.dep === 'deep', set: { dep: 'deep', src: 'plane' }, lock: ['dep', 'src'], reveal: true }),
    F('v = fλ, so λ = v × (1/f). Plot the wavelength against 1/f.', ['1/f / s', r => 1 / r.f], ['λ / cm', r => r.lam], true, 'cm s⁻¹', { where: r => r.dep === 'deep', say: 'The gradient is the speed of the ripples. It is the same at every frequency.' }),
    D('Now use shallow water at 10 Hz.', [{ dep: 'shallow', f: 10 }], { set: { dep: 'shallow', f: 10, src: 'plane' }, lock: ['dep', 'f', 'src'] }),
    Q('How fast do ripples travel in the shallow water?', 'v', 'cm s⁻¹', b => 10 * last(b).lam, b => `v = fλ = 10 × ${last(b).lam} = ${(10 * last(b).lam).toFixed(1)} cm s⁻¹`, 'They are slower. When waves cross from deep to shallow at a slant, one side slows first and they turn. That is refraction, and light does it in glass.', { truth: 16, tt: 0.6 }),
    D('Set the bar and gap. Watch what happens beyond the gap, then try it at 5 Hz and at 20 Hz.', [{ src: 'gap' }], { set: { src: 'gap', dep: 'deep', f: 8 }, lock: ['src'], say: 'Straight waves go in and round ones come out. This is <b>diffraction</b>. It is strongest when the gap is no wider than the wave.' }),
    Z('Set two points. Between the beams there are lanes of still water. Why?', ['No waves reach them', 'There the crests of one meet the troughs of the other', 'The water is deeper there'], 1, 'The paths from the two dippers differ by half a wave, so they cancel. With light, this very pattern will prove that light is a wave.', { enter: b => b.set('src', 'two'), hint: 'Remember the two opposite pulses on the spring.' }),
  ],
  lesson: [
    ['p', 'A shallow tray of water with a lamp above it: each crest acts as a lens and throws a bright line. Thomas Young showed such a tank in 1801. Nearly all that is known about waves can be seen in it.'], ['h', 'Three numbers'], ['p', '<b>Frequency</b> $f$: how many crests pass each second. <b>Wavelength</b> λ: how far from crest to crest. <b>Speed</b> $v$. In one period the wave moves forward by one wavelength, so'], ['eq', 'v = fλ'], ['fig', 'wave', 'The wavelength is the distance from crest to crest.', {}],
    ['h', 'Four things that waves do'], ['p', '<b>Reflect.</b> They bounce at the angle at which they came.'], ['p', '<b>Refract.</b> They change speed, and so direction, when the depth changes. The frequency stays the same.'], ['p', '<b>Diffract.</b> They spread out after passing a gap.'], ['p', '<b>Interfere.</b> Two sets add where they arrive in step and cancel where they are out of step.'],
    ['ex', 'Waves of 12 Hz are 2.5 cm apart. How long do they take to cross a tank of 60 cm?', '$v = 12 × 2.5 = 30$ cm s⁻¹. $t = 60 ÷ 30 = 2.0$ s.'],
    ['tip', 'When a wave enters a new medium, <b>frequency never changes</b>. Speed and wavelength change together in the same ratio. This one sentence answers half the questions on refraction.'],
    ['deep', 'In the open sea long waves travel faster than short ones. A distant storm sends its long swell ahead, and by timing how the swell shortens from day to day, a sailor can tell how far off the storm was. Waves have been followed in this way from Antarctica to Alaska.'],
  ],
  exam: [
    ['Waves of wavelength 0.040 m have a frequency of 7.5 Hz. How fast are they, in m s⁻¹?', 0.3, 'm s⁻¹', '7.5 × 0.040 = 0.30 m s⁻¹.'],
    ['When water waves pass into shallower water, what stays the same?', ['Speed', 'Wavelength', 'Frequency'], 2, 'As many arrive each second as leave.'],
    ['Diffraction through a gap is greatest when the gap is', ['much wider than λ', 'about as wide as λ', 'closed'], 1, 'Then the waves spread into semicircles.'],
    ['Two dippers in step make waves of λ = 2.0 cm. At a point whose distances from them differ by 3.0 cm there is', ['constructive interference', 'destructive interference', 'no wave at all from either'], 1, '3.0 cm is one and a half waves: crest meets trough.'],
  ],
}),
];
