// Chapter 7. Fluids and matter
import { make, model, S, O, W, M, F, P, Q, D, X, Z, n, G, rad, round, jitter, rnd, pickOne, clamp, last, mean } from '../make.js';

const LIQ = { water: ['Water', 1000, '#7fb4c9'], oil: ['Olive oil', 910, '#c9b13a'], brine: ['Dead Sea water', 1240, '#a9c9c0'] };
const BIG = { c4: 4, c10: 10, c25: 25, c50: 50 };
const WIRE = { steel: ['Steel', 200, 'steel', 480], copper: ['Copper', 120, 'copper', 210], brass: ['Brass', 100, 'brass', 300] };
const ETA = { glycerine: ['Glycerine', 1.41, 1260, '#e6dcc0'], syrup: ['Golden syrup', 5.5, 1400, '#d08a2a'], castor: ['Castor oil', 0.98, 960, '#d9cf8a'] };
const DIST = { pure: ['Pure water', 0.0728], soap: ['Soapy water', 0.030] };
const vt = p => 2 * (7800 - ETA[p.liq][2]) * G * (p.r / 1000) ** 2 / (9 * ETA[p.liq][1]);
const band = (m, down) => { const u = m / 500; return 30 * (0.55 * u ** 0.75 + 0.45 * u ** 2.2) + (down ? 9 * Math.sin(Math.PI * u) ** 0.8 * (1 - 0.25 * u) + 0.9 * (1 - u) : 0); };
const jet = (p) => Math.sqrt(2 * G * (0.6 - p.z / 100)) * 0.985;

export default [
make({
  id: 'archimedes', ch: 7, name: 'Archimedes’ principle', tag: 'Why does a stone grow lighter in the bath?',
  chalk: ['upthrust = weight of fluid', 'pushed aside', 'U = ρVg'],
  p: { d: 0, liq: 'water' }, T: 0, go: 'Read the balance', view: { at: [0, 0, 0.3], w: 0.9, h: 0.66, el: 7 }, secret: () => ({ rho: rnd(780, 1190, 10) }),
  ctl: [S('d', 'Depth under water', 'cm', 0, 10, 0.5, 1), O('liq', 'Liquid', [['water', 'Water'], ['x', 'Unknown']])],
  read(b) { const rho = b.p.liq === 'x' ? b.p.rho : 1000, V = Math.min(b.p.d, 8) * 25; return { l: b.p.liq === 'x' ? 'unknown' : 'water', V, W: n(5 - rho * V * 1e-6 * G, 0.012, 2) }; }, cols: [['l', 'liquid'], ['V', 'V under / cm³', 0], ['W', 'balance / N', 2]],
  show: (b, r) => [r.W.toFixed(2), 'newtons'], sp: [0.32, -0.05, 0],
  scene(k, b) { k.stand([-0.02, 0.15, 0], 0.62, 0.15, 0.58); k.tube([-0.02, 0, 0.5], 0.018, 0.12); const sp = k.coilspring(0.01, 10), rod = k.rope(0.002, 'brass'), bk = k.beaker([-0.02, 0, 0.0], 0.075, 0.2), blk = k.box(0.05, 0.05, 0.08, 'alu'), U = k.arrow('#2f62b5', 0.005), Wt = k.arrow('#c22a18', 0.005);
    return () => { const rho = b.p.liq === 'x' ? b.p.rho : 1000, V = Math.min(b.p.d, 8) * 25; bk.tint(b.p.liq === 'x' ? '#b58ac0' : '#7fb4c9'); const lv = 0.135 + V * 1e-6 / (Math.PI * 0.072 ** 2); bk.fill(lv / 0.196); const z = 0.135 + 0.04 - b.p.d / 100 + V * 1e-6 / 0.0163; blk.position.set(-0.02, 0, z); const ext = 0.04 + 0.01 * (5 - rho * V * 1e-6 * G); sp.set([-0.02, 0, 0.56], [-0.02, 0, 0.56 - ext]); rod.set([-0.02, 0, 0.56 - ext], [-0.02, 0, z + 0.04]); Wt.set([0.03, -0.03, z], [0, 0, -0.1]); U.set([-0.07, -0.03, z], [0, 0, 0.02 * rho * V * 1e-6 * G]); }; },
  steps: [
    W('A metal block hangs from a spring balance. As it is lowered into water, the reading', ['stays the same', 'falls until it is covered, then stays steady', 'keeps falling the deeper it goes'], 1, 'The push of the water depends on how much water is moved aside. Once the block is covered it can move no more aside, however deep it goes.'),
    M('Lower the block in stages from 0 to 10 cm. It is 8 cm tall. Take six readings and include one below 8 cm.', r => r.V + (r.W % 0.001), 5, [0, 2, 4, 6, 8, 10].map(d => ({ d })), { gap: 20, set: { liq: 'water' }, lock: ['liq'], also: b => b.rows.length >= 6, reveal: true, hint: 'Try 0, 2, 4, 6, 8 and 10 cm.' }),
    F('Upthrust is the drop in the reading from 5.00 N. Plot it against the volume under water, in units of 10⁻⁶ m³ (cm³).', ['V / cm³', r => r.V], ['upthrust / N', r => Math.max(0, 5 - r.W)], true, 'N cm⁻³', { where: r => r.l === 'water' }),
    Q('One cubic centimetre of water has a mass of 0.00100 kg. What does it weigh, in newtons? Compare it with your gradient.', 'W', 'N', () => 0.00981, () => 'W = 0.00100 × 9.81 = 0.00981 N', b => `Your gradient was ${b.fit.m.toFixed(5)} N for each cm³. The water pushes up with exactly the weight of the water that would have been there.`),
    D('Now an unknown liquid. Put the block 8 cm or more under and read the balance.', [{ d: 9 }], { set: { liq: 'x' }, lock: ['liq'], done: b => b.rows.length > b.flags.mark && last(b).V === 200, hint: 'The block must be fully covered.' }),
    Q('Upthrust = ρVg with V = 2.00 × 10⁻⁴ m³. What is the density of the unknown liquid?', 'ρ', 'kg m⁻³', b => (5 - last(b).W) / (2e-4 * G), b => `ρ = ${(5 - last(b).W).toFixed(2)} ÷ (2.00 × 10⁻⁴ × 9.81) = ${((5 - last(b).W) / (2e-4 * G)).toFixed(0)} kg m⁻³`, '', { truth: b => b.p.rho, tt: 25, hints: ['The upthrust is 5.00 N less the reading.'] }),
  ],
  lesson: [
    ['p', 'Hiero, king of Syracuse, suspected his goldsmith. Archimedes, sent to find out, climbed into a full bath, felt himself lighten, saw the water spill, and ran home shouting. So the story goes. The physics, at least, is true.'], ['h', 'The principle'], ['p', '<i>A body in a fluid is pushed up with a force equal to the weight of the fluid it displaces.</i>'], ['eq', 'U = ρVg'], ['p', 'Here ρ is the density of the <b>fluid</b>, not of the body, and $V$ is the volume that is <b>under</b> the surface.'],
    ['fig', 'pressure', 'Pressure is greater at the bottom of a body than at the top. The difference is the upthrust.', {}], ['p', 'Why? Take the body away and let water fill the hole. That water would just hang there, so the rest of the water must be pushing it up with its own weight. The surroundings cannot tell water from iron, and give the iron the same push.'],
    ['h', 'Floating'], ['p', 'A floating body sinks only until the upthrust equals its weight. It displaces its own weight of water.'], ['ex', 'A 600 kg m⁻³ wooden block floats in water. What fraction is under?', 'Weight = upthrust: $600V = 1000V_{\\t{under}}$, so 60%.'],
    ['tip', 'If the body is fully covered, $V$ is its whole volume. If it floats, upthrust = weight. Decide which case you have before you write anything.'],
    ['deep', 'Air is a fluid too. You are buoyed up by about 0.8 N, the weight of the air you displace. A balloon of helium displaces more weight of air than it has, and so it rises.'],
  ],
  exam: [
    ['A 0.0020 m³ stone is fully under water (1000 kg m⁻³). What is the upthrust? (g = 9.81)', 19.62, 'N', '1000 × 0.0020 × 9.81 = 19.6 N.'],
    ['That stone weighs 52 N in air. What does a spring balance read when it is under water?', 52 - 19.62, 'N', '52 − 19.6 = 32.4 N.'],
    ['A ship sails from a river into the salty sea. It floats', ['higher', 'lower', 'at the same level'], 0, 'Salt water is denser, so less of it need be displaced to match the weight.'],
    ['A body is moved from 2 m to 10 m deep in water. The upthrust', ['increases five times', 'stays almost the same', 'falls'], 1, 'It depends on the volume displaced, not on the depth.'],
  ],
}),
make({
  id: 'pressuredepth', ch: 7, name: 'Pressure and depth', tag: 'Go down with a rubber drum and a column of coloured water.',
  chalk: ['p = ρgh', 'the shape does not matter', 'it pushes every way'],
  p: { h: 0, liq: 'water', pot: 'wide' }, T: 0, go: 'Read the gauge', view: { at: [0, 0, 0.27], w: 1.05, h: 0.6, el: 8 },
  ctl: [S('h', 'Depth', 'cm', 0, 40, 1), O('liq', 'Liquid', Object.entries(LIQ).map(([k, v]) => [k, v[0]])), O('pot', 'Vessel', [['wide', 'Wide'], ['thin', 'Narrow']])],
  read: b => ({ l: LIQ[b.p.liq][0], pot: b.p.pot, h: b.p.h, p: n(LIQ[b.p.liq][1] * G * b.p.h / 1e5, 0.006, 2) }), cols: [['l', 'liquid'], ['pot', 'vessel'], ['h', 'h / cm', 0], ['p', 'p / kPa', 2]], show: (b, r) => [r.p.toFixed(2), 'kilopascals'], sp: [0.4, -0.12, 0],
  scene(k, b) { const wide = k.beaker([-0.12, 0, 0], 0.14, 0.47), thin = k.beaker([-0.12, 0, 0], 0.045, 0.47); k.ruler(0.42, 0.03, [-0.29, 0, 0.02], 'z').rotation.z = 0; const pr = k.group(); k.cyl(0.018, 0.01, 'brass', [0, 0, 0], 'y', pr); k.cyl(0.0165, 0.011, 'red', [0, 0, 0], 'y', pr); const rod = k.rope(0.003, 'brass'), hose = k.line(60, '#5a2f22', 0.004); k.box(0.2, 0.02, 0.5, 'walnut', [0.2, 0.06, 0.25]); const L = k.cyl(0.006, 1, 'red'), R = k.cyl(0.006, 1, 'red'); k.tube([0.16, 0.04, 0.26], 0.008, 0.44); k.tube([0.24, 0.04, 0.26], 0.008, 0.44); k.cyl(0.006, 0.08, 'red', [0.2, 0.04, 0.045], 'x');
    return () => { const [, rho, col] = LIQ[b.p.liq]; for (const [q, o] of [['wide', wide], ['thin', thin]]) { o.group.visible = q === b.p.pot; o.tint(col); o.fill(0.95); } const z = 0.445 - b.p.h / 100; pr.position.set(-0.12, 0, z); rod.set([-0.12, 0, z], [-0.12, 0, 0.55]); hose.set(u => [-0.12 + 0.28 * u, 0.04 * u, 0.55 + 0.06 * Math.sin(u * 3.14) - 0.07 * u]); const d = rho / 1000 * b.p.h / 100 * 0.45, l = 0.2 - d, r = 0.2 + d; L.scale.z = l; L.position.set(0.16, 0.04, 0.045 + l / 2); R.scale.z = r; R.position.set(0.24, 0.04, 0.045 + r / 2); }; },
  steps: [
    W('A wide tank and a narrow tube are filled to the same height. At the bottom, the pressure is greater in', ['the wide tank', 'the narrow tube', 'neither, it is the same'], 2, 'Only the depth counts. The extra water in the wide tank rests on extra floor. Pascal burst a barrel in 1646 with a few cupfuls of water in a long thin pipe.'),
    M('Lower the drum into water in the wide vessel. Read the gauge at five depths.', 'h', 5, [0, 10, 20, 30, 40].map(h => ({ h })), { gap: 6, where: r => r.l === 'Water' && r.pot === 'wide', set: { liq: 'water', pot: 'wide' }, lock: ['liq', 'pot'], hint: 'Go down by about 8 to 10 cm each time.' }),
    F('Plot pressure in pascals against depth in metres.', ['h / m', r => r.h / 100], ['p / Pa', r => Math.max(0, 1000 * r.p)], true, 'Pa m⁻¹', { where: r => r.l === 'Water' && r.pot === 'wide' }),
    Q('The gradient is ρg. What is the density of water by this method?', 'ρ', 'kg m⁻³', b => b.fit.m / G, b => `ρ = ${b.fit.m.toFixed(0)} ÷ 9.81 = ${(b.fit.m / G).toFixed(0)} kg m⁻³`, '', { truth: 1000, tt: 30 }),
    D('Settle the wager. Go to 30 cm in the narrow vessel, still with water.', [{ h: 30 }], { set: { pot: 'thin', liq: 'water', h: 30 }, lock: ['pot', 'liq'], done: b => b.rows.length > b.flags.mark && last(b).h === 30, reveal: true }),
    X('In Dead Sea water, find the depth at which the pressure is 3.65 kPa.', [{ h: 30 }], r => r.l === 'Dead Sea water' && Math.abs(r.p - 3.65) <= 0.07, r => r.l !== 'Dead Sea water' ? 'Change the liquid to Dead Sea water.' : `It reads ${r.p.toFixed(2)} kPa here.`, 'A denser liquid reaches the same pressure sooner.', { set: { liq: 'brine', h: 0 }, lock: ['liq'], hints: ['h = p ÷ (ρg), with ρ = 1240 kg m⁻³.'] }),
  ],
  lesson: [
    ['p', 'Swim to the bottom of a pool and your ears tell you that something is pressing on them. It is the weight of all the water above, and it presses not only down but from every side.'], ['p', '<b>Pressure</b> is force per unit area. Its unit is the pascal, one newton on a square metre.'], ['eq', 'p = \\frac{F}{A}'], ['p', 'Think of a column of liquid of height $h$ on an area $A$. Its weight is $ρAhg$. Divide by the area:'], ['eq', 'p = ρgh'], ['fig', 'pressure', 'Water spurts further from the lower holes.', {}],
    ['ex', 'What is the total pressure 20 m down in a lake? The atmosphere gives 101 kPa.', '$ρgh = 1000 × 9.81 × 20 = 196$ kPa. Total: 297 kPa, about three atmospheres.'],
    ['p', 'About ten metres of water press as hard as the whole atmosphere. At the bottom of the deepest ocean trench the pressure is over a thousand atmospheres.'],
    ['tip', '$p = ρgh$ gives the pressure due to the liquid alone. If the question asks for <b>total</b> or absolute pressure, add that of the atmosphere.'],
    ['deep', 'Dams are thicker at the foot because the pressure is greater there. How far the lake stretches behind the dam makes no difference at all. A wall that holds back a lake would serve as well to hold back the sea.'],
  ],
  exam: [
    ['What is the pressure due to 5.0 m of water, in kPa? (g = 9.81)', 49.05, 'kPa', '1000 × 9.81 × 5.0 = 49 050 Pa = 49.1 kPa.'],
    ['A 600 N woman stands on heels of total area 2.0 cm². What pressure do they exert, in MPa?', 3, 'MPa', '600 ÷ 0.00020 = 3 000 000 Pa = 3.0 MPa.'],
    ['Pressure at a point in a liquid acts', ['downward only', 'sideways only', 'equally in all directions'], 2, 'If it did not, the liquid would flow until it did.'],
    ['Three vessels of different shape are filled to the same depth with water. The pressure at the bottom is', ['greatest in the one that holds most', 'the same in all', 'greatest in the narrowest'], 1, 'p = ρgh does not contain the shape.'],
  ],
}),
make({
  id: 'hydraulic', ch: 7, name: 'The hydraulic press', tag: 'Lift a motor car with one hand.',
  chalk: ['the same pressure everywhere', 'F₁/A₁ = F₂/A₂', 'work in = work out'],
  p: { F: 20, A: 'c10' }, T: 1.6, go: 'Push the small piston', snd: 'slide', view: { at: [0, 0, 0.24], w: 1.15, h: 0.56, el: 8 }, secret: () => ({ car: pickOne([600, 700, 800, 900]) }),
  ctl: [S('F', 'Force on small piston', 'N', 5, 50, 1), O('A', 'Large piston area', Object.entries(BIG).map(([k, v]) => [k, v + ' cm²']))],
  read: b => ({ F1: b.p.F, A: BIG[b.p.A], F2: n(b.p.F * BIG[b.p.A] / 2, 0.004 * b.p.F * BIG[b.p.A] / 2, 0), d: round(10 * 2 / BIG[b.p.A], 2) }), cols: [['F1', 'push / N', 0], ['A', 'A₂ / cm²', 0], ['F2', 'lift / N', 0], ['d', 'rises / cm', 2]], show: (b, r) => [r ? r.F2 : '–', 'newtons of lift'], sp: [0.45, -0.12, 0],
  scene(k, b) { const x1 = -0.28, x2 = 0.14; k.box(0.75, 0.16, 0.03, 'iron', [-0.05, 0, 0.015]); k.tube([x1, 0, 0.17], 0.028, 0.28); const T = Object.fromEntries(Object.entries(BIG).map(([q, a]) => [q, k.tube([x2, 0, 0.12], 0.024 * Math.sqrt(a / 2), 0.18)])); const l1 = k.add(new k.THREE.CylinderGeometry(0.027, 0.027, 1, 32).rotateX(Math.PI / 2), k.paint('#a63a22', { transparent: true, opacity: 0.8 })), l2 = k.add(new k.THREE.CylinderGeometry(1, 1, 1, 40).rotateX(Math.PI / 2), k.paint('#a63a22', { transparent: true, opacity: 0.8 })); k.cyl(0.012, 0.42, 'brass', [-0.07, 0, 0.04], 'x'); const p1 = k.cyl(0.027, 0.02, 'steel'), r1 = k.cyl(0.006, 0.2, 'steel'), kn = k.sph(0.018, 'red'), p2 = k.cyl(1, 0.02, 'steel'), car = k.group(); k.rbox(0.2, 0.09, 0.04, 'blue', [0, 0, 0.035], car); k.rbox(0.1, 0.08, 0.035, 'blue', [0, 0, 0.065], car); for (const x of [-0.06, 0.06]) for (const y of [-0.045, 0.045]) k.cyl(0.018, 0.014, 'black', [x, y, 0.018], 'y', car); const a1 = k.arrow('#ffb05a', 0.006), a2 = k.arrow('#ffb05a', 0.006);
    return () => { const f = b.s.fin ? 1 : Math.min(1, b.sim.time / 1.6), A = BIG[b.p.A], R = 0.024 * Math.sqrt(A / 2), z1 = 0.26 - 0.1 * f, z2 = 0.1 + 0.1 * f * 2 / A; for (const q in T) T[q].visible = q === b.p.A; l1.scale.z = z1 - 0.03; l1.position.set(x1, 0, 0.03 + (z1 - 0.03) / 2); l2.scale.set(R * 0.97, R * 0.97, z2 - 0.03); l2.position.set(x2, 0, 0.03 + (z2 - 0.03) / 2); p1.position.set(x1, 0, z1 + 0.01); r1.position.set(x1, 0, z1 + 0.12); kn.position.set(x1, 0, z1 + 0.225); p2.scale.set(R, R, 1); p2.position.set(x2, 0, z2 + 0.01); car.position.set(x2, 0, z2 + 0.02); const u = 0.0022; a1.set([x1 - 0.05, 0, z1 + 0.24], [0, 0, -Math.min(0.16, b.p.F * 0.004)]); a2.set([x2 + 0.15, -0.05, z2], [0, 0, Math.min(0.3, b.p.F * A / 2 * 0.0003)]); }; },
  steps: [
    W('The small piston has an area of 2 cm² and the large one 10 cm². You push the small one with 20 N. The large one pushes up with', ['4 N', '20 N', '100 N'], 2, 'A liquid passes pressure on unchanged. Five times the area at the same pressure gives five times the force.'),
    M('Push with 20 N and record the lift with all four large pistons.', 'A', 4, Object.keys(BIG).map(A => ({ A })), { set: { F: 20 }, lock: ['F'], reveal: true, hint: 'Choose each large piston in turn.' }),
    F('Plot the lift against the area of the large piston.', ['A₂ / cm²', r => r.A], ['F₂ / N', r => r.F2], true, 'N cm⁻²', { where: r => r.F1 === 20 }),
    Q('That gradient is the pressure in the liquid, in N per cm². What is it in kPa? One N cm⁻² is 10 kPa.', 'p', 'kPa', b => b.fit.m * 10, b => `${b.fit.m.toFixed(2)} × 10 = ${(b.fit.m * 10).toFixed(1)} kPa`, 'It is also 20 N ÷ 2 cm², the pressure under the small piston.', { truth: 100, tt: 4 }),
    X(b => `A model car needs a lift of <b>${b.p.car} N</b>, within 2%. Use any piston you like.`, b => [{ A: 'c50', F: b.p.car / 25 }], (r, b) => Math.abs(r.F2 / b.p.car - 1) <= 0.03, (r, b) => `The lift was ${r.F2} N. You need ${b.p.car} N.`, 'You hardly leaned on it. With pistons in the ratio of 1 to 1000, a child could raise a lorry.', { hints: ['Only the 50 cm² piston is large enough. It multiplies your force by 25.'] }),
    Q('In that last push the small piston went down 10 cm. How much work did you do?', 'W', 'J', b => last(b).F1 * 0.1, b => `W = ${last(b).F1} × 0.10 = ${(last(b).F1 * 0.1).toFixed(2)} J`, b => `The car gained ${last(b).F2} N × ${(last(b).d / 100).toFixed(4)} m = ${(last(b).F2 * last(b).d / 100).toFixed(2)} J. No energy was won. The press gives force and takes distance.`),
  ],
  lesson: [
    ['p', 'You cannot squeeze water into a smaller space. Push on it anywhere and it pushes back everywhere. Blaise Pascal saw that this makes a machine: “a vessel full of water is a new machine for multiplying forces to such degree as we choose.”'], ['h', 'Pascal’s principle'], ['p', '<i>Pressure applied to an enclosed fluid is passed on undiminished to every part of it.</i>'], ['eq', 'p = \\frac{F_{1}}{A_{1}} = \\frac{F_{2}}{A_{2}}'], ['fig', 'chain', 'The liquid carries the pressure from one piston to the other.', { t: 'small force|same pressure|large force' }],
    ['p', 'The price is distance. The volume that leaves one cylinder enters the other, $A_{1}d_{1} = A_{2}d_{2}$. So the work is the same on both sides.'],
    ['ex', 'A garage lift has pistons of 5.0 cm² and 400 cm². What force raises a 12 000 N car?', '$F_{1} = 12 000 × 5.0 ÷ 400 = 150$ N.'],
    ['p', 'The brakes of a car work so. One foot on one small piston presses four large ones, all equally hard and at the same instant.'],
    ['tip', 'You may leave both areas in cm², because only their ratio matters. But if you calculate the pressure itself in pascals, turn cm² into m² by dividing by 10 000.'],
    ['tip', 'Why is air in a brake pipe dangerous? A gas can be compressed, so the pedal squeezes the bubble and does not move the brakes.'],
    ['deep', 'Your heart is a pump in a branching network of pipes. A giraffe’s must push blood two metres up to its brain, which takes an extra 20 kPa. So its blood pressure is about double yours.'],
  ],
  exam: [
    ['A press has pistons of 4.0 cm² and 200 cm². A force of 30 N acts on the small one. What is the output force?', 1500, 'N', '30 × 200 ÷ 4.0 = 1500 N.'],
    ['In that press the small piston moves 25 cm. How far does the large one rise, in cm?', 0.5, 'cm', '25 × 4.0 ÷ 200 = 0.50 cm.'],
    ['Hydraulic systems use a liquid rather than a gas because liquids', ['are heavier', 'can hardly be compressed', 'have no pressure'], 1, 'All of the motion is passed on.'],
    ['An ideal hydraulic press multiplies', ['force', 'energy', 'both force and energy'], 0, 'Energy is conserved.'],
  ],
}),
make({
  id: 'bernoulli', ch: 7, name: 'Bernoulli’s principle', tag: 'Squeeze a stream and its pressure drops. Yes, drops.',
  chalk: ['A₁v₁ = A₂v₂', 'p + ½ρv² = constant', 'faster flow, lower pressure'],
  p: { q: 200, a: 2 }, T: 0, go: 'Read the columns', view: { at: [0, 0, 0.24], w: 1.35, h: 0.56, el: 8 }, ctl: [S('q', 'Flow', 'cm³ s⁻¹', 50, 300, 10), S('a', 'Throat area', 'cm²', 1.5, 4, 0.5, 1)],
  init(b) { const v1 = b.p.q / 5 / 100, v2 = b.p.q / b.p.a / 100; b.s.v1 = v1; b.s.v2 = v2; b.s.dp = 500 * (v2 * v2 - v1 * v1); }, read: b => ({ q: b.p.q, a: b.p.a, v1: round(b.s.v1, 2), v2: round(b.s.v2, 2), dp: n(b.s.dp, 6, 0) }), cols: [['a', 'throat / cm²', 1], ['v1', 'v₁ / m s⁻¹', 2], ['v2', 'v₂ / m s⁻¹', 2], ['dp', 'p₁ − p₂ / Pa', 0]],
  show: (b, r) => [r.dp, 'pascals difference'], sp: [0.55, -0.16, 0],
  scene(k, b) { const prof = a => { const r1 = 0.05, r2 = 0.05 * Math.sqrt(a / 5); return u => u < 0.28 || u > 0.72 ? r1 : u > 0.42 && u < 0.58 ? r2 : r1 + (r2 - r1) * (u < 0.5 ? (u - 0.28) / 0.14 : (0.72 - u) / 0.14); }; let pipe, key; const mk = a => { const f = prof(a), g = new k.THREE.LatheGeometry(Array.from({ length: 61 }, (_, i) => new k.THREE.Vector2(f(i / 60), i / 60 * 1.0)), 40).rotateZ(-Math.PI / 2); if (!pipe) { pipe = k.add(g, new k.THREE.MeshPhysicalMaterial({ color: '#8fc4d8', transparent: true, opacity: 0.35, side: 2, roughness: 0.05, depthWrite: false }), [-0.5, 0, 0.12]); } else { pipe.geometry.dispose(); pipe.geometry = g; } }; const cols = [0.14, 0.5, 0.86].map(u => { const x = -0.5 + u; k.tube([x, 0, 0.3], 0.011, 0.34); return { u, o: k.add(new k.THREE.CylinderGeometry(0.01, 0.01, 1, 20).translate(0, 0.5, 0).rotateX(Math.PI / 2), k.paint('#2b6fb0'), [x, 0, 0.12]) }; }); for (const x of [-0.42, 0.42]) k.box(0.04, 0.1, 0.07, 'walnut', [x, 0, 0.035]); const dots = Array.from({ length: 70 }, (_, i) => ({ u: i / 70, r: Math.sqrt((i * 0.618) % 1) * 0.85, a: i * 2.4 })), D0 = k.many(new k.THREE.SphereGeometry(0.0045, 8, 6), '#ffffff', 70);
    return (dt = 0) => { if (key !== b.p.a) mk(key = b.p.a); const f = prof(b.p.a), s = b.s; dots.forEach((d, i) => { const A = (f(d.u) / 0.05) ** 2 * 5; d.u += b.p.q / A / 100 * dt * 0.6; if (d.u > 1) d.u -= 1; const r = f(d.u) * d.r; D0.put(i, [-0.5 + d.u, r * Math.cos(d.a), 0.12 + r * Math.sin(d.a)]); }); D0.done(); cols.forEach(({ u, o }) => { const h = 0.3 - (u === 0.5 ? Math.min(0.24, s.dp / 1000 / G * 0.65) : u > 0.5 ? s.dp * 1.2e-6 : 0); o.scale.z = h; }); }; },
  steps: [
    W('Water flows through a pipe with a narrow throat. Where is the pressure <i>lowest</i>?', ['In the wide part', 'In the throat', 'It is the same all along'], 1, 'The water must speed up to get through the throat. Something must push it from behind harder than it is pushed back from in front, so the pressure behind is higher and the pressure in the throat is lower.'),
    D('Look at the three standing columns. Their height shows the pressure at each place.', [{ q: 200 }], { set: { q: 200, a: 2 }, lock: ['a'], reveal: true }),
    Q('The wide pipe has an area of 5.0 cm² and water runs in it at 0.40 m s⁻¹. How fast must it run in the 2.0 cm² throat?', 'v₂', 'm s⁻¹', () => 1, () => 'A₁v₁ = A₂v₂, so v₂ = 5.0 × 0.40 ÷ 2.0 = 1.0 m s⁻¹', 'What goes in must come out. This is the equation of continuity.'),
    M('Record the pressure difference for five rates of flow.', 'q', 5, [100, 150, 200, 250, 300].map(q => ({ q })), { gap: 25, where: r => r.a === 2, set: { a: 2 }, lock: ['a'], hint: 'Change the flow by 30 cm³ s⁻¹ or more.' }),
    F('Bernoulli says p₁ − p₂ = ½ρ(v₂² − v₁²). Plot the pressure difference against v₂² − v₁².', ['v₂² − v₁² / m² s⁻²', r => r.v2 ** 2 - r.v1 ** 2], ['p₁ − p₂ / Pa', r => r.dp], true, 'kg m⁻³', { where: r => r.a === 2 }),
    Q('The gradient is ½ρ. What density does it give for the liquid?', 'ρ', 'kg m⁻³', b => 2 * b.fit.m, b => `ρ = 2 × ${b.fit.m.toFixed(0)} = ${(2 * b.fit.m).toFixed(0)} kg m⁻³`, 'It is water.', { truth: 1000, tt: 40 }),
    Z('A gale blows over a pitched roof. Why may the roof lift <i>off</i>?', ['The wind pushes it from below', 'The fast air above has a lower pressure than the still air inside', 'The wind is warm'], 1, 'The still air indoors pushes up harder than the rushing air pushes down.', { hint: 'Where is the air moving fast, and where is it still?' }),
  ],
  lesson: [
    ['p', 'Blow between two sheets of paper and they do not fly apart. They clap together. Daniel Bernoulli explained it in 1738 with nothing more than the conservation of energy.'], ['h', 'Continuity'], ['p', 'Water cannot pile up in a pipe. The volume passing each second is the same everywhere:'], ['eq', 'A_{1}v_{1} = A_{2}v_{2}'], ['h', 'Energy in a stream'], ['p', 'To speed the water up, work must be done on it, and only a difference of pressure can do it. For a level pipe:'], ['eq', 'p_{1} + \\frac{1}{2}ρv_{1}^{2} = p_{2} + \\frac{1}{2}ρv_{2}^{2}'], ['fig', 'chain', 'Pressure is spent to buy speed, and bought back again.', { t: 'high p, slow|low p, fast|high p, slow' }],
    ['ex', 'Air of density 1.2 kg m⁻³ blows at 40 m s⁻¹ over a 100 m² flat roof. What is the lifting force, if the air inside is still?', '$Δp = \\frac{1}{2} × 1.2 × 1600 = 960$ Pa. $F = 960 × 100 = 96 000$ N, the weight of about seven cars.'],
    ['tip', 'The commonest wrong answer is that squeezing the water raises its pressure. Think of the force needed to <i>accelerate</i> it into the throat.'],
    ['tip', 'The law holds along a streamline, for steady flow, without friction, in a fluid that is not compressed. Quote these if you are asked for assumptions.'],
    ['deep', 'You will read that air going over a wing has further to travel and so “must catch up”. It need not, and it does not: the upper air arrives first. The full truth is that the wing turns the air downward, and by the third law the air pushes the wing up. Bernoulli and Newton give the same answer when both are applied with care.'],
  ],
  exam: [
    ['Water flows at 2.0 m s⁻¹ in a pipe of area 6.0 cm². How fast does it flow where the area is 1.5 cm²?', 8, 'm s⁻¹', '6.0 × 2.0 ÷ 1.5 = 8.0 m s⁻¹.'],
    ['Water (1000 kg m⁻³) speeds up from 1.0 to 3.0 m s⁻¹ in a level pipe. By how much does the pressure fall, in kPa?', 4, 'kPa', '½ × 1000 × (9 − 1) = 4000 Pa = 4.0 kPa.'],
    ['Two ships sail close together side by side. They tend to', ['drift apart', 'be drawn together', 'slow down'], 1, 'Water rushes faster between them, so the pressure there is lower.'],
    ['Bernoulli’s equation is a statement of the conservation of', ['momentum', 'mass', 'energy'], 2, 'Each term is an energy per unit volume.'],
  ],
}),
make({
  id: 'torricelli', ch: 7, name: 'Torricelli’s jet', tag: 'Three holes in a barrel. Which squirts the furthest?',
  chalk: ['v = √(2gh)', 'as if it had fallen', 'best hole: half-way down'],
  p: { z: 30 }, T: 1.4, go: 'Pull the plug', snd: 'slide', view: { at: [0.16, 0, 0.32], w: 1.45, h: 0.76, el: 7 }, ctl: [S('z', 'Height of the hole', 'cm', 5, 55, 5)],
  read: b => ({ h: 60 - b.p.z, z: b.p.z, R: n(jet(b.p) * Math.sqrt(2 * b.p.z / 100 / G) * 100, 0.4, 1) }), cols: [['z', 'hole up / cm', 0], ['h', 'water above / cm', 0], ['R', 'range / cm', 1]],
  scene(k, b) { const x0 = -0.32; k.beaker([x0 - 0.11, 0, 0], 0.11, 0.66).fill(0.915); k.ruler(0.66, 0.03, [x0 - 0.25, 0, 0], 'z'); k.box(1.05, 0.12, 0.006, 'steel', [x0 + 0.52, 0, 0.003]); k.ruler(1.0, 0.03, [x0, -0.075, 0.015], 'x'); for (let z = 5; z <= 55; z += 5) k.cyl(0.004, 0.008, 'black', [x0, 0, z / 100], 'x'); const plug = k.cyl(0.007, 0.02, 'cork', [x0 + 0.01, 0, 0], 'x'), drops = k.many(new k.THREE.SphereGeometry(0.005, 10, 8), '#a9dcf0', 160, { transparent: true, opacity: 0.85, roughness: 0.1 }); const old = k.many(new k.THREE.SphereGeometry(0.003, 8, 6), '#ffb05a', 400);
    return () => { const go = b.running || b.s.fin, v = jet(b.p), T = Math.sqrt(2 * b.p.z / 100 / G); plug.position.z = b.p.z / 100; plug.visible = !go; let N = 0; if (go) for (let i = 0; i < 160; i++) { const t = i / 160 * T; if (t > b.sim.time) break; drops.put(N++, [x0 + v * t, Math.sin(i * 7) * 0.001, b.p.z / 100 - 0.5 * G * t * t]); } drops.done(N); let m = 0; for (const r of b.rows.slice(-10)) { const w = jet(r), q = Math.sqrt(2 * r.z / 100 / G); for (let i = 0; i < 40; i++) { const t = i / 40 * q; old.put(m++, [x0 + w * t, 0.02, r.z / 100 - 0.5 * G * t * t]); } } old.done(m); }; },
  steps: [
    W('The water stands 60 cm deep and the barrel is on the bench. A hole at which height throws its jet furthest along the bench?', ['Near the bottom, where the pressure is greatest', 'Half-way up', 'Near the top, where it has furthest to fall'], 1, 'The bottom jet is fastest but has no time to travel. The top jet has time but no speed. Half-way is the best bargain.'),
    M('Open holes at five or more heights, from low to high.', 'z', 6, [5, 15, 25, 30, 45, 55].map(z => ({ z })), { gap: 4, hint: 'Cover the whole range. The old jets stay marked in orange.', reveal: true }),
    P('Here is the range against the height of the hole. What do you notice?', ['height / cm', r => r.z], ['range / cm', r => r.R], ['It rises steadily', 'It is highest in the middle and the same at equal distances either side', 'It falls steadily'], 1, 'Holes at 15 and 45 cm reach the same spot. The curve is half an ellipse.', { curve: () => x => 0.985 * 2 * Math.sqrt(Math.max(0, x * (60 - x))) }),
    Q('For a hole 30 cm up, there is 30 cm of water above it. How fast does Torricelli say the jet comes out?', 'v', 'm s⁻¹', () => Math.sqrt(2 * G * 0.3), () => 'v = √(2 × 9.81 × 0.30) = 2.43 m s⁻¹', 'It is the speed that a stone would have after falling the same 30 cm.', { hints: ['v = √(2gh), where h is the depth of water <i>above</i> the hole.'] }),
    F('Test the law. The speed of each jet is its range divided by the time to fall. Plot v² against the depth of water above the hole.', ['h / m', r => r.h / 100], ['v² / m² s⁻²', r => (r.R / 100) ** 2 / (2 * r.z / 100 / G)], true, 'm s⁻²', { say: b => `The gradient should be 2g = 19.6. You have ${b.fit.m.toFixed(1)}. Real water loses a little to friction at the hole.` }),
    X('Without a hole at 50 cm to look at, name the <i>other</i> height that would throw just as far, and prove it.', [{ z: 10 }], r => r.z === 10, 'Not that one. The two heights should be equally far from the middle.', 'Ten up and ten from the top: the range is 2√(hz), and swapping h and z changes nothing.', { hint: 'The water is 60 cm deep.' }),
  ],
  lesson: [
    ['p', 'Evangelista Torricelli was Galileo’s last pupil. He made a hole in the side of a barrel and saw that the water left it with just the speed it would have had if it had fallen from the surface.'], ['p', 'Follow the energy. As a little water leaves at the hole, the level at the top falls by the same little amount. It is as if that water had dropped from the top to the hole: $mgh = \\frac{1}{2}mv^{2}$.'], ['eq', 'v = \\sqrt{2gh}'], ['fig', 'pressure', 'The deeper the hole, the faster the jet.', {}],
    ['h', 'Where it lands'], ['p', 'A hole at height $z$ falls for $t = \\sqrt{2z/g}$. Multiply:'], ['eq', 'R = vt = \\sqrt{2gh} × \\sqrt{\\frac{2z}{g}} = 2\\sqrt{hz}'], ['p', 'Since $h + z$ is the fixed height of the water, the product $hz$ is greatest when the two are equal.'],
    ['ex', 'A tank is filled to 1.8 m. A hole is made 0.60 m above the ground. How far does the jet reach?', '$h = 1.2$ m. $R = 2\\sqrt{1.2 × 0.60} = 1.7$ m.'],
    ['tip', 'This is a two-stage problem. Stage one is energy (or Bernoulli) and gives the speed. Stage two is a horizontal projectile.'],
    ['deep', 'The stream narrows just outside the hole, to about 62% of its area, because the water comes in from the sides and cannot turn a sharp corner. Newton noticed it when his sums came out wrong. He called it the vena contracta.'],
  ],
  exam: [
    ['A hole is 5.0 m below the surface of the water in a tank. How fast does the water come out? (g = 9.81)', Math.sqrt(98.1), 'm s⁻¹', '√(2 × 9.81 × 5.0) = 9.90 m s⁻¹.'],
    ['The depth of water above a hole is made four times larger. The speed of the jet becomes', ['twice as great', 'four times as great', 'the same'], 0, 'v ∝ √h.'],
    ['Water stands 1.0 m deep in a barrel on the ground. A hole at what height gives the greatest range?', 0.5, 'm', 'Half-way: 0.50 m.'],
    ['Oil is put in the barrel in place of water, with no friction. The jet is', ['faster', 'slower', 'just as fast'], 2, 'The density cancels, as mass does for a falling stone.'],
  ],
}),
make({
  id: 'viscosity', ch: 7, name: 'Viscosity by falling sphere', tag: 'Drop a ball into syrup and measure how thick it is.',
  chalk: ['drag = 6πηrv', 'steady when forces balance', 'v ∝ r²'],
  p: { r: 1.5, liq: 'glycerine' }, T: b => Math.min(60, 0.3 / vt(b.p)), go: 'Release the ball', done: 'tick', speeds: [1, 4], view: { at: [0, 0, 0.3], w: 0.8, h: 0.68, el: 6 },
  ctl: [S('r', 'Ball radius', 'mm', 1, 3, 0.25, 2), O('liq', 'Liquid', Object.entries(ETA).map(([k, v]) => [k, v[0]]))], read: b => ({ l: ETA[b.p.liq][0], r: b.p.r, t: n(0.3 / vt(b.p), 0.012 * 0.3 / vt(b.p) + 0.005, 2) }), cols: [['l', 'liquid'], ['r', 'r / mm', 2], ['t', 't for 30 cm / s', 2]],
  show: (b, r) => [(r ? r.t : b.running ? b.sim.time : 0).toFixed(2), 'seconds'], sp: [0.28, -0.08, 0],
  scene(k, b) { const cyl = k.beaker([0, 0, 0.01], 0.045, 0.5), ball = k.sph(1, 'steel'); k.cyl(0.075, 0.012, 'walnut', [0, 0, 0.006]); k.ruler(0.5, 0.025, [-0.07, 0, 0.02], 'z'); for (const z of [0.1, 0.4]) { const t = k.add(new k.THREE.TorusGeometry(0.0465, 0.0018, 8, 48), k.m('red').clone(), [0, 0, z]); } const heap = k.sph(0.003, 'steel', [0.01, 0, 0.02]), Wt = k.arrow('#c22a18', 0.003), Dg = k.arrow('#2f62b5', 0.003);
    return () => { cyl.tint(ETA[b.p.liq][3]); cyl.fill(0.94); const R = b.p.r / 1000 * 2, go = b.running || b.s.fin, z = go ? 0.4 - vt(b.p) * b.sim.time : 0.52; ball.scale.setScalar(R); ball.position.set(0, 0, Math.max(0.1, z)); if (b.running) { Wt.set([0.02, -0.04, z], [0, 0, -0.06]); Dg.set([0.02, -0.04, z], [0, 0, 0.06]); } else { Wt.hide(); Dg.hide(); } }; },
  steps: [
    W('A steel ball sinks through glycerine. A ball of twice the radius sinks', ['at the same speed', 'twice as fast', 'four times as fast'], 2, 'Its weight grows as r³ but the drag at a given speed only as r. To balance them the speed must grow as r².'),
    M('In glycerine, time five sizes of ball between the red rings, 30 cm apart. They have reached terminal velocity before the first ring.', 'r', 5, [1, 1.5, 2, 2.5, 3].map(r => ({ r })), { gap: 0.2, where: r => r.l === 'Glycerine', set: { liq: 'glycerine' }, lock: ['liq'], reveal: true, hint: 'Change the radius each time.' }),
    F('Plot terminal velocity against r². The axis is in mm².', ['r² / mm²', r => r.r ** 2], ['v / cm s⁻¹', r => 30 / r.t], true, 'cm s⁻¹ mm⁻²', { where: r => r.l === 'Glycerine' }),
    Q('Stokes gives v = 2(ρ_s − ρ_l)g r² ÷ 9η. With densities 7800 and 1260 kg m⁻³, η = 1.426 × 10⁴ ÷ gradient, when the gradient is in m s⁻¹ per m². Your gradient × 10⁴ is in those units. What is η?', 'η', 'Pa s', b => 2 * 6540 * G / 9 / (b.fit.m * 1e4), b => `η = 14 260 ÷ ${(b.fit.m * 1e4).toFixed(0)} = ${(14257 / (b.fit.m * 1e4)).toFixed(2)} Pa s`, 'Water is about 0.001 Pa s, so glycerine is over a thousand times as thick.', { truth: 1.41, tt: 0.07 }),
    D('Now try the golden syrup with a 3 mm ball. Bring patience, or use 4× speed.', [{ r: 3 }], { set: { liq: 'syrup', r: 3 }, lock: ['liq', 'r'] }),
    Z('Honey runs much more easily when it is warmed. What does heating do to a liquid’s viscosity?', ['Raises it', 'Lowers it', 'Leaves it alone'], 1, 'Warm molecules slip past one another more easily. In gases it is the other way round.', { hint: 'Think of cold treacle and hot treacle.' }),
  ],
  lesson: [
    ['p', 'Treacle, oil and water all flow, but not alike. The inner friction of a fluid, layer dragging upon layer, is its <b>viscosity</b> η. It is measured in pascal-seconds.'], ['p', 'George Stokes worked out in 1851 the drag on a small ball moving slowly through a thick liquid:'], ['eq', 'F = 6πηrv'], ['p', 'It grows as the first power of the speed, not the square. That is the mark of smooth, layered flow.'],
    ['fig', 'forces', 'At terminal velocity the three forces balance.', { n: 'drag + upthrust', s: 'weight', m: 'ball' }], ['h', 'The balance'], ['p', 'Weight = upthrust + drag. With volume $\\frac{4}{3}πr^{3}$ this becomes'], ['eq', 'v = \\frac{2(ρ_{s} − ρ_{l})gr^{2}}{9η}'],
    ['ex', 'A raindrop in a mist has r = 0.010 mm. With η of air = 1.8 × 10⁻⁵ Pa s, how fast does it fall?', '$v = 2 × 1000 × 9.81 × (10^{−5})^{2} ÷ (9 × 1.8 × 10^{−5}) = 0.012$ m s⁻¹. That is why clouds stay up.'],
    ['tip', 'For good results: a wide tube, so that the walls do not interfere; timing well below the surface, so that the speed is steady; and a constant temperature, since η changes quickly with warmth.'],
    ['deep', 'Robert Millikan used this very formula in 1909 to find the size of an oil drop too small to measure, and through it the charge on the electron. You will repeat his experiment in Chapter 15.'],
  ],
  exam: [
    ['A ball of radius 2.0 mm moves at 0.050 m s⁻¹ in oil with η = 0.50 Pa s. What is the drag, in mN?', 6 * Math.PI * 0.5 * 0.002 * 0.05 * 1000, 'mN', '6π × 0.50 × 0.0020 × 0.050 = 9.4 × 10⁻⁴ N = 0.942 mN.'],
    ['For a ball at terminal velocity in a liquid,', ['weight = drag', 'weight = drag + upthrust', 'drag = upthrust'], 1, 'Two forces act up and one down.'],
    ['A ball of three times the radius, in the same liquid, falls', ['3 times as fast', '6 times as fast', '9 times as fast'], 2, 'v ∝ r².'],
    ['Engine oil is thinner when the engine is hot because', ['oil expands', 'viscosity falls as temperature rises', 'pressure falls'], 1, 'That is why motorists choose the grade of oil with care.'],
  ],
}),
make({
  id: 'surface', ch: 7, name: 'Surface tension', tag: 'Water climbs a hair-thin tube. How high, and why?',
  chalk: ['h = 2γ / (ρgr)', 'thinner tube → higher', 'soap weakens the skin'],
  p: { d: 1, liq: 'pure' }, T: 1.6, go: 'Dip the tube', view: { at: [0, 0, 0.23], w: 0.85, h: 0.52, el: 6 }, ctl: [S('d', 'Bore of the tube', 'mm', 0.4, 3, 0.2, 1), O('liq', 'Liquid', Object.entries(DIST).map(([k, v]) => [k, v[0]]))],
  read: b => ({ l: DIST[b.p.liq][0], d: b.p.d, h: n(4 * DIST[b.p.liq][1] / (1000 * G * b.p.d / 1000) * 1000, 0.25, 1) }), cols: [['l', 'liquid'], ['d', 'bore / mm', 1], ['h', 'rise / mm', 1]],
  scene(k, b) { const bk = k.beaker([-0.2, 0, 0], 0.075, 0.09); bk.fill(0.75); k.stand([-0.2, 0.12, 0], 0.4, 0.12, 0.3); const t = k.tube([-0.2, 0, 0.18], 0.006, 0.22); const c = k.cyl(0.0035, 1, 'blue', [0, 0, 0]), pan = k.panel([0.17, 0.05, 0.03], 0.36, 0.42, { px: 540, frame: 'brass' });
    return () => { const go = b.running || b.s.fin, f = b.s.fin ? 1 : go ? 1 - Math.exp(-b.sim.time * 3) : 0, h = 4 * DIST[b.p.liq][1] / (G * b.p.d), z = h * f; c.visible = go; c.scale.z = 0.065 + z / 1; c.position.set(-0.2, 0, (0.065 + z) / 2); t.position.z = go ? 0.18 : 0.24;
      pan.draw([b.p.d, b.p.liq, Math.round(z * 2000)].join(), (g, w, H) => { g.fillStyle = '#f4ecd6'; g.fillRect(0, 0, w, H); const s = 7, base = H - 70, R = 14 + b.p.d * 26, cx = w / 2 + 30, y = base - z * 1000 * s, col = b.p.liq === 'pure' ? '#7fb4c9' : '#b9cfe0'; g.fillStyle = col; g.fillRect(90, base, w - 120, 70); g.strokeStyle = '#2a1a0e'; g.lineWidth = 2; for (let i = 0; i <= 80; i += 5) { const Y = base - i * s; if (Y < 20) break; g.beginPath(); g.moveTo(52, Y); g.lineTo(i % 10 ? 66 : 78, Y); g.stroke(); if (i % 10 === 0) k.text(g, i, 30, Y + 8, 22); } k.text(g, 'mm', 34, 24, 22);
        if (go) { g.fillStyle = col; g.beginPath(); g.moveTo(cx - R, base + 40); g.lineTo(cx - R, y - R * 0.55); g.quadraticCurveTo(cx, y + R * 0.75, cx + R, y - R * 0.55); g.lineTo(cx + R, base + 40); g.fill(); } g.fillStyle = 'rgba(160,190,200,.55)'; for (const q of [-1, 1]) g.fillRect(cx + (q > 0 ? R : -R - 16), 24, 16, base + 16); g.strokeStyle = '#a6231c'; if (go && f > 0.95) { g.setLineDash([6, 6]); g.beginPath(); g.moveTo(52, y); g.lineTo(cx + R + 30, y); g.stroke(); g.setLineDash([]); } k.text(g, 'looking through a lens', w / 2 + 20, H - 18, 22, '#2a1a0e', 'center', 'italic'); }); }; },
  steps: [
    W('You dip two glass tubes into water, one with half the bore of the other. In the narrower one the water climbs', ['half as high', 'to the same height', 'twice as high'], 2, 'The skin pulls along the rim, which halves. But the weight of the column depends on the area, which is quartered. So it can hold up a column twice as high.'),
    M('Dip five tubes of different bore into pure water.', 'd', 5, [0.4, 0.6, 1, 1.6, 2.8].map(d => ({ d })), { gap: 0.15, where: r => r.l === 'Pure water', set: { liq: 'pure' }, lock: ['liq'], reveal: true, hint: 'Take more of the narrow ones.' }),
    F('Theory says h = 2γ ÷ (ρgr). Plot the rise against 1/r.', ['1/r / mm⁻¹', r => 2 / r.d], ['h / mm', r => r.h], true, 'mm²', { where: r => r.l === 'Pure water' }),
    Q('The gradient is 2γ ÷ (ρg). In SI units multiply it by 10⁻⁶. Then γ = gradient × 1000 × 9.81 ÷ 2. Give γ in mN m⁻¹.', 'γ', 'mN m⁻¹', b => b.fit.m * 1e-6 * 9810 / 2 * 1000, b => `γ = ${b.fit.m.toFixed(2)} × 10⁻⁶ × 9810 ÷ 2 = ${(b.fit.m * 1e-6 * 4905 * 1000).toFixed(1)} × 10⁻³ N m⁻¹`, 'The accepted value for water at 20 °C is 72.8. It is large for a liquid, because water molecules hold hands so firmly.', { truth: 72.8, tt: 2.5 }),
    D('Now use soapy water with a 0.4 mm tube.', [{ d: 0.4 }], { set: { liq: 'soap', d: 0.4 }, lock: ['liq', 'd'], say: 'Less than half as high. Soap sits at the surface and weakens the skin. Weak skin wets better, and that is why soap cleans.' }),
    Z('Why can an insect stand on a pond?', ['It floats, being less dense than water', 'The stretched surface pushes back like a trampoline', 'Its feet are magnetic'], 1, 'The dents under its feet stretch the surface, and the skin pulls upward to flatten itself.', { hint: 'Its feet do not go through the surface.' }),
  ],
  lesson: [
    ['p', 'A needle, laid gently on water, stays there. A drop pulls itself into a ball. Water behaves as if it wore a stretched skin.'], ['p', 'Inside the liquid each molecule is pulled equally on all sides. At the surface it is pulled only inward and sideways. Making more surface takes energy, so the surface shrinks as far as it can. The pull across each metre of it is the <b>surface tension</b> γ, in newtons per metre.'], ['fig', 'gas', 'Molecules at the edge feel an unbalanced pull inward.', {}],
    ['h', 'Capillary rise'], ['p', 'Water clings to clean glass. The skin pulls up all round the rim, with force $γ × 2πr$. It lifts a column of weight $πr^{2}hρg$. Set them equal:'], ['eq', 'h = \\frac{2γ}{ρgr}'],
    ['ex', 'How high does water (γ = 0.073 N m⁻¹) rise in a tube of radius 0.10 mm?', '$h = 2 × 0.073 ÷ (1000 × 9.81 × 10^{−4}) = 0.15$ m.'], ['p', 'Paper towels, wicks and brick walls are full of fine tubes. Damp courses are laid in houses to stop water climbing from the ground.'],
    ['tip', 'Mercury does not cling to glass. Its surface bulges upward, and in a narrow tube it is pushed <i>down</i>.'],
    ['deep', 'A tree 100 m tall lifts water by the same skin, in pores a few millionths of a centimetre wide in its leaves. The water in the trunk hangs from them under tension, stretched like a rope, at a pressure below zero.'],
  ],
  exam: [
    ['The pull of a liquid’s surface along a 0.050 m wire frame edge is 0.0036 N, on one surface. What is γ, in N m⁻¹?', 0.072, 'N m⁻¹', '0.0036 ÷ 0.050 = 0.072 N m⁻¹.'],
    ['Water rises 30 mm in one tube. In a tube with three times the radius it rises', ['90 mm', '30 mm', '10 mm'], 2, 'h ∝ 1/r.'],
    ['Small drops are round because a sphere has', ['the greatest volume for its surface area', 'no surface tension', 'the least weight'], 0, 'The surface shrinks to the least area possible.'],
    ['Adding detergent to water', ['raises its surface tension', 'lowers its surface tension', 'has no effect on it'], 1, 'The detergent molecules crowd into the surface and weaken it.'],
  ],
}),
make({
  id: 'young', ch: 7, name: 'Young’s modulus of a wire', tag: 'Hang weights on a wire as thin as a hair and measure a stretch you cannot see.',
  chalk: ['stress = F / A', 'strain = x / L', 'E = stress ÷ strain'],
  p: { m: 0, w: 'steel' }, secret: () => ({ hid: pickOne(['steel', 'copper', 'brass']) }), T: 0, go: 'Read the vernier', view: { at: [0, 0, 0.35], w: 1.0, h: 0.76, el: 6 }, ctl: [S('m', 'Load', 'kg', 0, 5, 0.5, 1), O('w', 'Wire', [['steel', 'Steel'], ['x', 'Unknown']])],
  init(b) { const w = WIRE[b.p.w === 'x' ? b.p.hid : b.p.w]; b.s.x = b.p.m * G * 2 / (Math.PI * 2e-4 ** 2 * w[1] * 1e9) * 1000; b.s.col = w[2]; }, read: b => ({ w: b.p.w === 'x' ? 'unknown' : 'steel', m: b.p.m, x: Math.max(0, n(b.s.x, 0.02, 2)) }), cols: [['w', 'wire'], ['m', 'load / kg', 1], ['x', 'stretch / mm', 2]], show: (b, r) => [r.x.toFixed(2), 'millimetres'], sp: [0.36, -0.08, 0],
  scene(k, b) { k.box(0.4, 0.1, 0.03, 'walnut', [-0.12, 0.05, 0.72]); k.cyl(0.008, 0.72, 'steel', [-0.3, 0.05, 0.36]); k.box(0.2, 0.14, 0.014, 'iron', [-0.3, 0.05, 0.007]); const A = k.rope(0.0009, 'steel'), B = k.rope(0.0009, 'steel'), C = k.rope(0.0009, 'copper'), D0 = k.rope(0.0009, 'brass'); A.set([-0.16, 0, 0.71], [-0.16, 0, 0.18]); const ref = k.weight(500, [-0.16, 0, 0.1]); const pan = k.panel([0.17, 0.06, 0.22], 0.34, 0.4, { px: 510, frame: 'brass' }); const w = Array.from({ length: 10 }, () => k.cyl(0.032, 0.012, 'iron')), hang = k.cyl(0.003, 0.2, 'brass');
    return () => { const x = b.s.x, z = 0.3 - x * 0.004; [['steel', B], ['copper', C], ['brass', D0]].forEach(([q, o]) => { o.mesh.visible = b.s.col === q; o.set([-0.08, 0, 0.71], [-0.08, 0, z]); }); hang.position.set(-0.08, 0, z - 0.1); w.forEach((o, i) => { o.visible = i < b.p.m * 2; o.position.set(-0.08, 0, z - 0.19 + i * 0.0125); });
      pan.draw(b.p.w + b.p.m, (g, W0, H) => { g.fillStyle = '#e9e2cf'; g.fillRect(0, 0, W0, H); const s = 46, y0 = 90; g.fillStyle = '#cfd6da'; g.fillRect(90, 30, 150, H - 80); g.fillStyle = '#b9c2c8'; g.fillRect(250, y0 - 40 + x * s, 150, 130); g.strokeStyle = '#1b2733'; g.lineWidth = 2; for (let i = 0; i <= 90; i++) { const y = y0 + i * s / 10; if (y > H - 56) break; const l = i % 10 === 0 ? 60 : i % 5 === 0 ? 40 : 24; g.beginPath(); g.moveTo(240, y); g.lineTo(240 - l, y); g.stroke(); if (i % 10 === 0) k.text(g, i / 10, 150, y + 9, 28); } g.strokeStyle = '#a6231c'; g.lineWidth = 4; g.beginPath(); g.moveTo(250, y0 + x * s); g.lineTo(330, y0 + x * s); g.stroke(); k.text(g, 'fixed wire', 160, 24, 22); k.text(g, 'loaded', 325, y0 - 50 + x * s, 22); k.text(g, 'mm, magnified', W0 / 2, H - 16, 22); }); }; },
  steps: [
    W('A steel wire 2 m long and 0.4 mm thick carries 5 kg. It stretches by about', ['a few millimetres', 'a few centimetres', 'nothing at all'], 0, 'Steel looks quite rigid, but nothing is. Every solid is a spring, only a stiff one.'),
    M('Load the steel wire in steps. Take six readings from 0 to 5 kg.', 'm', 6, [0, 1, 2, 3, 4, 5].map(m => ({ m })), { gap: 0.4, where: r => r.w === 'steel', set: { w: 'steel' }, lock: ['w'], reveal: true, hint: 'The second wire carries a fixed weight and holds the scale, so that sagging of the beam does not count.' }),
    Q('The wire is 0.40 mm in diameter. What is the stress under 5.0 kg? Area = 1.257 × 10⁻⁷ m². Answer in MPa.', 'σ', 'MPa', () => 5 * G / 1.2566e-7 / 1e6, () => 'σ = 5.0 × 9.81 ÷ 1.257 × 10⁻⁷ = 3.90 × 10⁸ Pa = 390 MPa', 'It is nearly four thousand atmospheres, in a wire that you can hardly see.', { hints: ['Stress = force ÷ area. One MPa is 10⁶ Pa.'] }),
    F('The wire is 2.00 m long. Plot stress against strain.', ['strain / 10⁻³', r => r.x / 2], ['stress / MPa', r => r.m * G / 0.12566], true, 'GPa', { where: r => r.w === 'steel', say: 'MPa divided by 10⁻³ is GPa. The gradient is Young’s modulus.' }),
    M('Now the unknown wire. It has the same length and thickness. Take at least three readings of 2 kg or more.', 'm', 3, [2, 3.5, 5].map(m => ({ m })), { gap: 0.4, where: r => r.w === 'unknown' && r.m >= 2, set: { w: 'x' }, lock: ['w'], hint: 'Large loads give the smallest percentage error.' }),
    Q('Use your reading with the largest load. What is Young’s modulus for this wire, in GPa?', 'E', 'GPa', b => { const r = b.rows.filter(q => q.w === 'unknown').reduce((a, q) => q.m > a.m ? q : a); return r.m * G / 0.12566 / (r.x / 2); }, b => { const r = b.rows.filter(q => q.w === 'unknown').reduce((a, q) => q.m > a.m ? q : a); return `stress ${(r.m * G / 0.12566).toFixed(0)} MPa ÷ strain ${(r.x / 2).toFixed(3)} × 10⁻³ = ${(r.m * G / 0.12566 / (r.x / 2)).toFixed(0)} GPa`; }, '', { truth: b => WIRE[b.p.hid][1], tt: 7, hints: ['Stress = mg ÷ 1.257 × 10⁻⁷ m². Strain = stretch ÷ 2000 mm.'] }),
    Z('Steel has 200 GPa, copper 120 and brass 100. What is the wire made of?', ['Steel', 'Copper', 'Brass'], b => ['steel', 'copper', 'brass'].indexOf(b.p.hid), b => `It is ${b.p.hid}.`, { hint: 'Compare with your own value.' }),
  ],
  lesson: [
    ['p', 'The spring constant of a wire depends on its length and thickness. That is a nuisance. Thomas Young wanted a number that belongs to <i>steel</i> and not to this or that piece of it.'], ['p', 'Divide the force by the area to get <b>stress</b>, and the stretch by the length to get <b>strain</b>. Their ratio is the same for every wire of that material.'], ['eq', '\\t{stress }σ = \\frac{F}{A}     \\t{strain }ε = \\frac{x}{L}     E = \\frac{σ}{ε} = \\frac{FL}{Ax}'], ['p', 'Strain has no unit. $E$ is in pascals, and for metals it is of the order of $10^{11}$ Pa.'], ['fig', 'plot', 'Stress against strain: first straight, then the metal begins to flow.', { k: 'rise', x: 'strain', y: 'stress', t: 'gradient = E', tx: 140, ty: 122 }],
    ['ex', 'A 1.5 m copper wire (120 GPa) of area 2.0 × 10⁻⁷ m² carries 40 N. How far does it stretch?', '$x = FL ÷ AE = 40 × 1.5 ÷ (2.0 × 10^{−7} × 1.2 × 10^{11}) = 2.5$ mm.'],
    ['h', 'The vocabulary of failure'], ['p', '<b>Strong</b>: a large breaking stress. <b>Stiff</b>: a large $E$. <b>Brittle</b>: breaks without flowing first. <b>Ductile</b>: can be drawn into wire. Glass is stiff and brittle. Copper is less stiff, and ductile.'],
    ['tip', 'Use a <b>long, thin</b> wire to make the stretch large enough to measure. The greatest uncertainty is in the diameter, because it is squared. Measure it with a micrometer in several places.'],
    ['deep', 'If you picture a solid as atoms joined by springs of constant $k$ and spacing $a$, then $E = k/a$. For steel this gives about 50 N m⁻¹ for one bond, about as stiff as a spring from a pen.'],
  ],
  exam: [
    ['A 200 N force acts on a rod of area 4.0 × 10⁻⁶ m². What is the stress, in MPa?', 50, 'MPa', '200 ÷ 4.0 × 10⁻⁶ = 5.0 × 10⁷ Pa = 50 MPa.'],
    ['A 2.5 m wire stretches by 1.0 mm. What is its strain, in units of 10⁻⁴?', 4, '×10⁻⁴', '0.0010 ÷ 2.5 = 4.0 × 10⁻⁴.'],
    ['Two wires of the same metal carry the same load. One is twice as thick across. Its strain is', ['a quarter as large', 'half as large', 'the same'], 0, 'Four times the area means a quarter of the stress.'],
    ['Young’s modulus measures how', ['strong a material is', 'stiff a material is', 'dense a material is'], 1, 'It says how much stress is needed for a given strain.'],
  ],
}),
make({
  id: 'hysteresis', ch: 7, name: 'Rubber bands and hysteresis', tag: 'Rubber remembers which way you were going.',
  chalk: ['loading ≠ unloading', 'area of the loop = heat', 'soft, then stiff'],
  p: {}, T: 0, view: { at: [0, 0, 0.36], w: 1.15, h: 0.78, el: 6 }, speeds: [], ctl: [], change: () => true,
  acts: [{ id: 'add', label: 'Add 50 g', run(b) { const L = b.flags.L ||= { m: 0, down: 0 }; if (L.down || L.m >= 500) return b.sound('wrong'); L.m += 50; b.sound('click'); b.record({ dir: 'loading', m: L.m, x: n(band(L.m, 0), 0.08, 1) }); } }, { id: 'off', label: 'Take 50 g off', quiet: true, run(b) { const L = b.flags.L ||= { m: 0, down: 0 }; if (L.m < 500 && !L.down) return b.sound('wrong'); if (L.m <= 0) return b.sound('wrong'); L.down = 1; L.m -= 50; b.sound('click'); b.record({ dir: 'unloading', m: L.m, x: n(band(L.m, 1), 0.08, 1) }); } }],
  read: () => null, cols: [['dir', 'going'], ['m', 'load / g', 0], ['x', 'stretch / cm', 1]], bot(b, t) { b.act(t._act); },
  scene(k, b) { k.stand([-0.3, 0.12, 0], 0.72, 0.12, 0.7); k.ruler(0.6, 0.03, [-0.22, 0.03, 0.08], 'z'); const B = [-1, 1].map(() => k.rope(0.003, 'red')), hk = k.rope(0.002, 'brass'), w = Array.from({ length: 10 }, () => k.cyl(0.024, 0.009, 'brass')), pan = k.panel([0.18, 0.1, 0.12], 0.62, 0.46, { px: 800 });
    return () => { const L = b.flags.L || { m: 0, down: 0 }, x = band(L.m, L.down) / 100, z = 0.6 - x; B.forEach((o, i) => o.set([-0.3 + (i ? 1 : -1) * 0.004, 0, 0.7], [-0.3 + (i ? 1 : -1) * 0.004, 0, z])); hk.set([-0.3, 0, z], [-0.3, 0, z - 0.12]); w.forEach((o, i) => { o.visible = i < L.m / 50; o.position.set(-0.3, 0, z - 0.115 + i * 0.01); });
      pan.draw(b.rows.length + '|' + L.m, (c, W0, H) => { k.axes(c, W0, H, 'stretch / cm', 'force / N'); const X = q => 60 + q / 32 * (W0 - 90), Y = q => H - 46 - q / 5.4 * (H - 80); [10, 20, 30].forEach(q => k.text(c, q, X(q), H - 18, 24)); [1, 2, 3, 4, 5].forEach(q => k.text(c, q, 40, Y(q) + 8, 24)); const up = b.rows.filter(r => r.dir === 'loading'), dn = b.rows.filter(r => r.dir === 'unloading'); if (dn.length === 10) { c.fillStyle = 'rgba(166,35,28,.2)'; c.beginPath(); c.moveTo(X(0), Y(0)); up.forEach(r => c.lineTo(X(r.x), Y(r.m / 1000 * G))); dn.forEach(r => c.lineTo(X(r.x), Y(r.m / 1000 * G))); c.fill(); } for (const [a, col, p0] of [[up, '#a6231c', [0, 0]], [dn, '#2f62b5', up.at(-1) ? [up.at(-1).x, up.at(-1).m / 1000 * G] : null]]) { if (!a.length) continue; c.strokeStyle = c.fillStyle = col; c.lineWidth = 4; c.beginPath(); c.moveTo(X(p0[0]), Y(p0[1])); a.forEach(r => c.lineTo(X(r.x), Y(r.m / 1000 * G))); c.stroke(); a.forEach(r => { c.beginPath(); c.arc(X(r.x), Y(r.m / 1000 * G), 6, 0, 7); c.fill(); }); } }); }; },
  steps: [
    W('You stretch a rubber band with weights, then take them off one by one. With the <i>same</i> weight on the way back, the band will be', ['shorter than on the way up', 'the same length', 'longer than on the way up'], 2, 'Rubber returns grudgingly. Its tangled molecules rub as they slide, and some of the work you did is kept back as heat.'),
    M('Add 50 g at a time until 500 g hangs from the band.', 'm', 10, Array(10).fill({ _act: 'add' }), { where: r => r.dir === 'loading', hint: 'Press “Add 50 g” ten times and watch the red curve.' }),
    M('Now take the weights off again, one at a time.', 'm', 10, Array(10).fill({ _act: 'off' }), { where: r => r.dir === 'unloading', reveal: true, hint: 'Press “Take 50 g off” ten times. The return path is in blue.' }),
    P('Look at the loading curve by itself. Does rubber obey Hooke’s law?', ['stretch / cm', r => r.x], ['force / N', r => r.m / 1000 * G], ['Yes, throughout', 'No, the curve is not straight', 'Only on the way back'], 1, 'At first the tangled molecules simply uncoil. When they are nearly straight, you must pull on the bonds themselves.', { where: r => r.dir === 'loading' }),
    Q('The area under the loading curve is the work you did, and the area under the unloading curve is the work you got back. Suppose they are 0.72 J and 0.50 J. How much was turned into heat, in one cycle?', 'E', 'J', () => 0.22, () => '0.72 − 0.50 = 0.22 J', 'It is the area of the shaded loop. Stretch a thick rubber band quickly against your lip and you can feel it.', { abs: 0.002 }),
    Z('Car tyres flex with each turn of the wheel. To save fuel, should the rubber have a large loop or a small one?', ['Large', 'Small', 'It does not matter'], 1, 'The loop is energy lost at every turn. But a large loop is just what you want in a shock absorber or in the sole of a running shoe.', { hint: 'What does the area of the loop mean?' }),
  ],
  lesson: [
    ['p', 'A steel spring is an honest banker. It gives back what you put in. Rubber takes a commission.'], ['p', 'Stretch a rubber band with weights and plot force against extension. Take the weights off and plot again. The second curve lies <i>below</i> the first. The two make a loop, and this behaviour is called <b>hysteresis</b>, from the Greek for lagging behind.'], ['fig', 'plot', 'Loading above, unloading below.', { k: 'root', k2: 'sq', x: 'extension', y: 'force' }],
    ['p', 'The area under a force–extension curve is work. So the area of the loop is the energy that you put in and did not get back. It has become heat in the rubber.'],
    ['ex', 'On a graph with 1 N and 1 cm for each square, a loop covers 22 squares. How much energy is lost per cycle?', 'One square is $1 × 0.01 = 0.01$ J. So 0.22 J.'],
    ['tip', 'To find an area under a curve, count squares: whole ones, plus those more than half covered. State the energy that one square stands for.'],
    ['p', 'Rubber is <b>elastic</b>, because it returns to its old length. But it is not <b>Hookean</b>, because the graph is not straight. The two words mean different things.'],
    ['deep', 'Warm a stretched rubber band and it <i>shrinks</i>, quite unlike a metal. Its pull comes not from stretched bonds but from disorder: there are far more ways for a chain to be tangled than straight. It pulls back because tangle is more likely. That is entropy, tugging at your finger.'],
  ],
  exam: [
    ['The area enclosed by a hysteresis loop represents', ['the stiffness', 'the energy lost as heat in one cycle', 'the greatest force'], 1, 'Work in less work out.'],
    ['A band takes 1.8 J to stretch and gives back 1.3 J. What percentage is lost?', 100 * 0.5 / 1.8, '%', '0.5 ÷ 1.8 = 27.8%.'],
    ['A material that returns to its original length but does not give a straight-line graph is', ['plastic', 'elastic but not Hookean', 'brittle'], 1, 'Rubber is the best-known example.'],
    ['A tyre gets warm on a long drive mainly because', ['the road is hot', 'its rubber is stretched and released again and again', 'the engine heats it'], 1, 'Each flexing leaves behind the energy of one loop.'],
  ],
}),
];
