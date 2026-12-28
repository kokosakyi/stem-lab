// Chapter 14. Magnetism and electromagnetism
import { make, S, O, W, M, F, P, Q, D, X, Z, n, rad, round, rnd, pickOne, clamp, last } from '../make.js';
import { flow, leads } from './elec.js';
import { still } from './light.js';

const MU = 4 * Math.PI * 1e-7;
// field of magnets on the paper: each pole is a point source. Units: cm, and a scale chosen so that readings come out in millitesla
const POLES = { one: [[-4, 0, -1], [4, 0, 1]], pull: [[-11, 0, -1], [-4, 0, 1], [4, 0, -1], [11, 0, 1]], push: [[-11, 0, -1], [-4, 0, 1], [4, 0, 1], [11, 0, -1]] };
const field = (m, x, y) => { let a = 0, c = 0; for (const [px, py, s] of POLES[m]) { const dx = x - px, dy = y - py, r3 = Math.max(1, Math.hypot(dx, dy)) ** 3; a += s * dx / r3 * 100; c += s * dy / r3 * 100; } return [a, c]; };
const CORE = { air: ['None', 1, 0], wood: ['Wood', 1, 0], iron: ['Soft iron', 60, 0], steel: ['Steel', 40, 0.35] };
const clips = (NI, core) => { const [, mu] = CORE[core]; const B = 1.6 * Math.tanh(NI * mu * 2.2e-5 / 1.6 * 14) ; return Math.floor(B * B * 18); };
const PIPE = { plastic: ['Plastic', 0], alu: ['Aluminium', 3.7], cu: ['Copper', 5.9], slit: ['Copper, slit', 0.45] };
const vt = b => { const s = PIPE[b.p.pipe][1] * b.p.w; return b.p.what === 'steel' || !s ? Infinity : 1.18 / s; };   // terminal speed, m/s
const fall = (b, t) => { const v = vt(b); if (v === Infinity) return 0.5 * 9.81 * t * t; const k = 9.81 / v; return v * (t - (1 - Math.exp(-k * t)) / k); };
const emB = I => 0.78 * I, emR = (V, I) => Math.sqrt(2 * V / 1.7588e11) / (emB(I) * 1e-3) * 100;   // mT, cm

export default [
make({
  id: 'magfield', ch: 14, name: 'Mapping magnetic fields', tag: 'Iron filings and a small compass make the invisible visible.',
  chalk: ['lines: N → S outside', 'close lines: strong field', 'like poles: a dead spot'],
  p: { m: 'one', x: 0, y: 5 }, T: 0, go: 'Mark the direction', snd: 'pencil', view: { at: [0, 0.02, 0.03], w: 1.0, h: 0.5, el: 56, az: 0 }, ctl: [O('m', 'Magnets', [['one', 'One'], ['pull', 'N facing S'], ['push', 'N facing N']]), S('x', 'Across', 'cm', -9, 9, 1), S('y', 'Up and down', 'cm', -7, 7, 1)], change: (b, q) => { b.s.held = null; return q !== 'm'; },
  read: b => { const [a, c] = field(b.p.m, b.p.x, b.p.y), B = Math.hypot(a, c); return { m: { one: 'one', pull: 'N–S', push: 'N–N' }[b.p.m], x: b.p.x, y: b.p.y, B: round(B, 1), a: B < 0.05 ? '–' : round((Math.atan2(c, a) / rad + 360) % 360, 0) }; }, cols: [['m', 'magnets'], ['x', 'x / cm', 0], ['y', 'y / cm', 0], ['a', 'points to / °', 0], ['B', 'B / mT', 1]], show: (b, r) => [r.B.toFixed(1), 'millitesla'], sp: [0.4, -0.2, 0],
  scene(k, b) {
    const U = 0.021, pan = k.panel([0, 0.02, 0.002], 0.62, 0.38, { flat: 1, px: 1240 }), Mg = [k.magnet([0, 0.02, 0.018], 8 * U, 'x', 0.026), k.magnet([-7.5 * U, 0.02, 0.018], 7 * U, 'x', 0.026), k.magnet([7.5 * U, 0.02, 0.018], 7 * U, 'x', 0.026)], cp = k.compass([0, 0, 0.012], 0.018); Mg.forEach((g, i) => { k.plate('N', [(i ? 3.5 : 4) * U - 0.014, 0, 0.0135], 0.02, g).rotation.x = -Math.PI / 2; k.plate('S', [-(i ? 3.5 : 4) * U + 0.014, 0, 0.0135], 0.02, g).rotation.x = -Math.PI / 2; });
    return () => {
      const p = b.p, [a, c] = field(p.m, p.x, p.y); Mg[0].visible = p.m === 'one'; Mg[1].visible = Mg[2].visible = p.m !== 'one'; Mg[2].rotation.z = p.m === 'push' ? Math.PI : 0; cp.group.position.set(p.x * U, 0.02 + p.y * U, 0.012); cp.set(Math.atan2(c, a));
      const sh = b.flags.fil, rows = b.rows.filter(r => r.m === { one: 'one', pull: 'N–S', push: 'N–N' }[p.m]); pan.draw(p.m + rows.length + sh, (g, w, H) => { g.fillStyle = '#f2e8cc'; g.fillRect(0, 0, w, H); const u = w * U / 0.62, X = x => w / 2 + x * u, Y = y => H / 2 - y * u;
        if (sh) { g.strokeStyle = 'rgba(40,34,30,.62)'; g.lineWidth = 2; let z = 7; const rn = () => (z = (z * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5200; i++) { const x = (rn() - 0.5) * 29, y = (rn() - 0.5) * 18, [q, v] = field(p.m, x, y), B = Math.hypot(q, v); if (rn() > 0.25 + B * 0.6) continue; const l = 7 + Math.min(6, B * 3), e = q / B * l, f = v / B * l; g.beginPath(); g.moveTo(X(x) - e, Y(y) + f); g.lineTo(X(x) + e, Y(y) - f); g.stroke(); } }
        g.strokeStyle = g.fillStyle = '#a6231c'; g.lineWidth = 5; rows.forEach(r => { if (r.a === '–') { g.beginPath(); g.arc(X(r.x), Y(r.y), 14, 0, 7); g.stroke(); return; } const e = Math.cos(r.a * rad) * 24, f = Math.sin(r.a * rad) * 24, x = X(r.x) + e, y = Y(r.y) - f; g.beginPath(); g.moveTo(X(r.x) - e, Y(r.y) + f); g.lineTo(x, y); g.stroke(); const h = Math.atan2(-f, e); g.beginPath(); g.moveTo(x + Math.cos(h) * 10, y + Math.sin(h) * 10); g.lineTo(x + Math.cos(h + 2.4) * 12, y + Math.sin(h + 2.4) * 12); g.lineTo(x + Math.cos(h - 2.4) * 12, y + Math.sin(h - 2.4) * 12); g.fill(); }); });
    };
  },
  steps: [
    W('A small compass stands beside the middle of a bar magnet. Its red end points', ['towards the magnet', 'alongside, back towards the magnet’s S pole', 'towards the magnet’s N pole'], 1, 'The field leaves the N pole, bends round through the air and enters at S. Half-way it runs exactly backwards.'),
    M('Put the compass in eight places round the magnet and mark which way it points.', r => r.x + ',' + r.y, 8, [[0, 5], [0, -5], [6, 4], [-6, 4], [8, 0], [-8, 0], [6, -4], [-6, -4]].map(([x, y]) => ({ x, y })), { where: r => r.m === 'one', set: { m: 'one' }, lock: ['m'], reveal: true }),
    D('Now shake iron filings over the paper. Do they agree with your arrows? Mark one more place.', [{ x: 3, y: 6 }], { set: { m: 'one' }, lock: ['m'], enter: b => { b.flags.fil = 1; }, say: 'Each filing becomes a small magnet and turns like your compass. Ten thousand compasses at once.' }),
    Z('Where are the lines closest together, and the field strongest?', ['Beside the middle', 'Near the poles', 'Far away'], 1, 'Crowded lines mean a strong field.', { hint: 'Look at your readings in millitesla.' }),
    D('Turn two N poles to face each other. Mark the place exactly half-way between them.', [{ x: 0, y: 0 }], { set: { m: 'push', x: 0, y: 4 }, lock: ['m'], done: b => b.rows.length > b.flags.mark && last(b).x === 0 && last(b).y === 0, say: 'Nothing! The two fields are equal and opposite there. It is a <b>neutral point</b>. The compass does not know where to turn.' }),
    D('Now N facing S. Mark the same place.', [{ x: 0, y: 0 }], { set: { m: 'pull', x: 0, y: 4 }, lock: ['m'], done: b => b.rows.length > b.flags.mark && last(b).x === 0 && last(b).y === 0, say: b => `${last(b).B} mT, straight across. Here the two fields help one another, and in the gap they are nearly uniform.` }),
    Z('Two field lines can cross', ['near a pole', 'at a neutral point', 'never'], 2, 'At a crossing the compass would have to point two ways at once.', { hint: 'What would a compass do at the crossing?' }),
  ],
  lesson: [
    ['p', 'In Magnesia, in Greece, there were stones that pulled at the iron nails of a shepherd’s shoe. In China, spoons of the same stone turned to the south by themselves. For a thousand years sailors trusted the compass, and nobody knew why it worked.'], ['p', 'In 1600 William Gilbert cut a ball out of lodestone and walked a little compass over it. It behaved just as a ship’s compass does on the sea. His conclusion took one line: <i>the Earth itself is a great magnet</i>.'], ['h', 'Poles'], ['p', 'Every magnet has two poles, N and S. Like poles repel and unlike attract. Cut a magnet in two and you have two whole magnets. Nobody has ever found a single pole.'], ['h', 'Field lines'], ['p', 'A magnetic field line shows the way the N end of a compass would point. Outside the magnet the lines go <b>from N to S</b>. They never cross and never end. Inside the magnet they come back.'], ['fig', 'field', 'The field of a bar magnet.', { k: 'bar' }],
    ['tip', 'Always put <b>arrows</b> on field lines. Without them the drawing loses a mark, however beautiful it is.'],
    ['p', 'The strength of a field is called B, and measured in <b>tesla</b>. The Earth’s is about 50 millionths. A magnet on a refrigerator has a hundredth. A hospital scanner has 3.'],
    ['ex', 'The N end of a compass points north. What kind of pole does the Earth have in the Arctic?', 'Unlike poles attract. So there is a magnetic <b>south</b> pole up there.'],
    ['deep', 'Why is iron magnetic? Each electron spins, and is a tiny magnet. In most atoms they are paired and cancel. In iron four are not. And neighbouring atoms make each other line up, in <b>domains</b> of a million million atoms. In a plain nail the domains point every way. Stroke it with a magnet, and they turn round and agree.'],
  ],
  exam: [
    ['Outside a bar magnet, field lines run', ['from S to N', 'from N to S', 'in circles'], 1, 'The way a compass needle’s N end points.'],
    ['At a neutral point', ['the fields cancel', 'the field is strongest', 'there is no gravity'], 0, 'They are equal and opposite.'],
    ['A bar magnet is cut in half. The result is', ['one N pole and one S pole', 'two magnets, each with N and S', 'two pieces of plain iron'], 1, 'Poles always come in pairs.'],
    ['Two fields of 3.0 mT and 4.0 mT act at right angles. How large is the resultant, in mT?', 5, 'mT', '√(3.0² + 4.0²) = 5.0 mT.'],
  ],
}),
make({
  id: 'wirefield', ch: 14, name: 'Field around a wire', tag: 'At the end of a lecture, Professor Oersted’s compass twitched.',
  chalk: ['B = μ₀I / 2πr', 'circles round the wire', 'right hand: thumb = current'],
  p: { I: 10, r: 2, dir: 1 }, T: 0, go: 'Read the probe', view: { at: [0, 0, 0.17], w: 1.0, h: 0.5, el: 24 }, ctl: [S('I', 'Current', 'A', 0, 20, 2), S('r', 'Probe to wire', 'cm', 1, 10, 0.5, 1), O('dir', 'Current goes', [[1, 'Up'], [-1, 'Down']])],
  read: b => { const B = 2e-7 * b.p.I / (b.p.r / 100) * 1e6; return { I: b.p.I, r: b.p.r, dir: b.p.dir > 0 ? 'up' : 'down', B: Math.max(0, n(B, B * 0.005 + (B ? 0.3 : 0), 1)) }; }, cols: [['I', 'I / A', 0], ['r', 'r / cm', 1], ['dir', 'current'], ['B', 'B / µT', 1]], show: (b, r) => [r.B.toFixed(1), 'microtesla'], sp: [0.42, -0.14, 0],
  scene(k, b) {
    const x0 = -0.06, z = 0.17; k.box(0.44, 0.34, 0.006, 'white', [x0, 0, z]); for (const x of [-0.2, 0.2]) for (const y of [-0.15, 0.15]) k.box(0.012, 0.012, z, 'walnut', [x0 + x, y, z / 2]); k.cyl(0.004, 0.4, 'copper', [x0, 0, 0.2]); k.wire([[x0, 0, 0.4], [x0 - 0.06, 0.06, 0.44], [-0.36, 0.16, 0.2], [-0.4, 0.2, 0.05]], 'red', 0.004); k.wire([[x0, 0, 0.0], [-0.2, 0.1, 0.01], [-0.36, 0.2, 0.03]], 'black', 0.004); k.supply([-0.42, 0.27, 0]);
    const C = Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 2 * Math.PI, r = i % 2 ? 0.075 : 0.135; return { a, c: k.compass([x0 + Math.cos(a) * r, Math.sin(a) * r, z + 0.003], 0.017) }; }), rings = [0.045, 0.075, 0.105, 0.14].map(r => { const o = k.add(new k.THREE.TorusGeometry(r, 0.0012, 6, 60), k.lit('#7fb4ff', 0.6), [x0, 0, z + 0.005]); return o; }), fl = flow(k, [[x0, 0, 0.0], [x0, 0, 0.4]], 14), pr = k.group([0, 0, z + 0.03]); k.box(0.2, 0.012, 0.01, 'black', [0.105, 0, 0], pr); k.box(0.012, 0.008, 0.004, 'gold', [0.004, 0, 0], pr); k.wire([[0.2, 0, z + 0.03], [0.3, -0.05, 0.12], [0.4, -0.1, 0.05]], 'black', 0.003);
    return (dt = 0) => { const s = b.p.dir, on = b.p.I > 0; C.forEach(o => o.c.set(on ? o.a + s * Math.PI / 2 : Math.PI / 2)); fl.move(dt, s * b.p.I * 0.012, on); rings.forEach((o, i) => { o.visible = on; o.material.emissiveIntensity = clamp(b.p.I / 20 * (1.4 - i * 0.3), 0.05, 1.4); }); pr.position.x = x0 + b.p.r / 100; };
  },
  steps: [
    W('A wire goes straight up through a card. Small compasses stand round it. When the current flows they point', ['towards the wire', 'away from the wire', 'round it in a ring'], 2, 'No force known before Oersted acted like that, sideways and round about. It is the most surprising thing in this chapter.'),
    M('Keep the probe at 2.0 cm. Read the field for five currents.', 'I', 5, [4, 8, 12, 16, 20].map(I => ({ I })), { where: r => r.r === 2, set: { r: 2 }, lock: ['r'], reveal: true }),
    F('Plot the field against the current.', ['I / A', r => r.I], ['B / µT', r => r.B], true, 'µT A⁻¹', { where: r => r.r === 2 }),
    M('Keep 20 A and move the probe. Six distances.', 'r', 6, [1, 1.5, 2.5, 4, 6, 10].map(r => ({ r })), { gap: 0.4, where: r => r.I === 20, set: { I: 20 }, lock: ['I'] }),
    F('Plot the field against 1/r.', ['1/r / m⁻¹', r => 100 / r.r], ['B / µT', r => r.B], true, 'µT m', { where: r => r.I === 20, say: 'Not 1/r² but 1/r. A long wire is a line, not a point.' }),
    Q('The gradient is μ₀I/2π with I = 20 A. Find μ₀, in units of 10⁻⁷ T m A⁻¹.', 'μ₀', '× 10⁻⁷', b => b.fit.m * 2 * Math.PI / 20 * 10, b => `μ₀ = ${b.fit.m.toFixed(3)} × 10⁻⁶ × 2π ÷ 20 = ${(b.fit.m * Math.PI).toFixed(2)} × 10⁻⁷`, 'The book says 4π × 10⁻⁷, or 12.57 × 10⁻⁷.', { truth: 12.566, tt: 0.3 }),
    D('Turn the current round and watch the compasses.', [{ dir: -1 }], { set: { dir: 1, I: 20 }, lock: ['I'], done: b => b.rows.length > b.flags.mark && last(b).dir === 'down', say: 'They all swing about. Point the thumb of your <b>right hand</b> along the current. Your fingers curl the way of the field.' }),
  ],
  lesson: [
    ['p', 'One evening in April 1820, in Copenhagen, Hans Christian Oersted was showing his students how a current heats a wire. A compass lay near by. When he closed the switch, the needle moved. The students were not impressed. Oersted did not sleep. For three months he said nothing and made experiments. Then he told Europe that electricity and magnetism belong together.'], ['h', 'Circles'], ['p', 'The field lines round a straight wire are <b>circles</b>, with the wire at the centre. They crowd close to it and spread further out.'], ['fig', 'field', 'Looking along the wire.', { k: 'wire' }], ['eq', 'B = \\frac{μ_{0}I}{2πr}     μ_{0} = 4π × 10^{−7}\\t{ T m A}^{−1}'],
    ['p', '<b>The right-hand grip rule.</b> Grip the wire with the right hand, the thumb along the conventional current. The fingers show the field.'],
    ['ex', 'What is the field 5.0 cm from a wire that carries 10 A?', '$B = 2 × 10^{−7} × 10 ÷ 0.050 = 4.0 × 10^{−5}$ T. That is about the same as the Earth’s.'],
    ['tip', 'In drawings, ⊙ is a current coming out at you: the tip of an arrow. ⊗ is one going in: its feathers.'],
    ['h', 'Two wires'], ['p', 'Each lies in the field of the other. Currents in the <b>same</b> direction attract. Opposite ones repel. For seventy years the ampere was defined by this force.'],
    ['deep', 'Here is a riddle that led Einstein to relativity. Run along beside the moving electrons, at their own speed. Now they are at rest, and there should be no current from them, and less magnetism. But the force is still there. The way out is that lengths shrink with motion, by a millionth of a millionth of a part. Then the wire seems slightly charged. Magnetism is that: relativity, at the pace of a snail.'],
  ],
  exam: [
    ['What is the field 2.0 cm from a wire carrying 5.0 A, in µT?', 50, 'µT', '2 × 10⁻⁷ × 5.0 ÷ 0.020 = 50 × 10⁻⁶ T = 50 µT.'],
    ['At twice the distance from a long straight wire, the field is', ['the same', 'a half', 'a quarter'], 1, 'B ∝ 1/r.'],
    ['The field lines round a straight current are', ['straight lines outward', 'circles round the wire', 'lines along the wire'], 1, 'Use the right-hand grip.'],
    ['Two parallel wires with currents in the same direction', ['attract', 'repel', 'do nothing'], 0, 'Each lies in the other’s field.'],
  ],
}),
make({
  id: 'solenoid', ch: 14, name: 'Field in a solenoid', tag: 'Wind the wire into a coil, and the small fields add to a strong one.',
  chalk: ['B = μ₀ n I', 'n = turns per metre', 'uniform inside'],
  p: { I: 2, nn: 1000, x: 0 }, T: 0, go: 'Read the probe', view: { at: [0, 0, 0.13], w: 1.1, h: 0.42, el: 18 }, ctl: [S('I', 'Current', 'A', 0, 5, 0.5, 1), O('nn', 'Turns per metre', [[250, '250'], [500, '500'], [1000, '1000'], [2000, '2000']]), S('x', 'Probe, from the middle', 'cm', 0, 30, 2.5, 1)],
  read: b => { const B = solB(b.p) * 1e3; return { nn: b.p.nn, I: b.p.I, x: b.p.x, B: Math.max(0, n(B, B * 0.005 + (B ? 0.003 : 0), 2)) }; }, cols: [['nn', 'n / m⁻¹', 0], ['I', 'I / A', 1], ['x', 'x / cm', 1], ['B', 'B / mT', 2]], show: (b, r) => [r.B.toFixed(2), 'millitesla'], sp: [0.44, -0.16, 0],
  scene(k, b) {
    const x0 = -0.1, L = 0.4, z = 0.12, coil = { 250: 12, 500: 20, 1000: 32, 2000: 52 }, cs = {}; for (const q in coil) cs[q] = k.coil([x0, 0, z], 0.05, L, coil[q], 'x'); k.tube([x0, 0, z], 0.045, L + 0.02, 'x', 0.16); for (const s of [-1, 1]) k.box(0.02, 0.11, z - 0.03, 'walnut', [x0 + s * L * 0.36, 0, (z - 0.03) / 2]); const pr = k.group([0, 0, z]); k.cyl(0.005, 0.4, 'black', [0.2, 0, 0], 'x', pr); k.box(0.016, 0.01, 0.006, 'gold', [0, 0, 0], pr); const ln = Array.from({ length: 7 }, () => k.line(60, '#7fb4ff')), dots = k.many(new k.THREE.SphereGeometry(0.0035, 6, 5), '#7fb4ff', 42, { emissive: '#7fb4ff', emissiveIntensity: 1.2 }); let t = 0; const at = (j, u) => { const y0 = (j - 3) * 0.012, s = u * 2 - 1, half = L / 2; if (Math.abs(s) < 0.55) return [x0 + s / 0.55 * half, 0, z + y0]; const e = (Math.abs(s) - 0.55) / 0.45, sg = Math.sign(s); return [x0 + sg * (half + 0.16 * Math.sin(e * Math.PI / 2)), 0, z + y0 * (1 + e * e * 9)]; }; k.supply([-0.44, 0.22, 0]);
    return (dt = 0) => { t += dt; for (const q in cs) cs[q].visible = +q === b.p.nn; pr.position.x = x0 + b.p.x / 100; const v = b.p.I; ln.forEach((l, j) => { l.mesh.visible = v > 0; l.set(u => at(j, u)); }); for (let i = 0; i < 42; i++) dots.put(i, at(i % 7, (t * 0.12 + Math.floor(i / 7) / 6 + (i % 7) * 0.05) % 1)); dots.done(v > 0 ? 42 : 0); };
  },
  steps: [
    W('The probe slides along inside a long coil, from the middle towards the end. The field', ['falls steadily all the way', 'is nearly the same until close to the end', 'is strongest at the end'], 1, 'Inside a long coil the field is uniform. Physicists prize that. Near the end it falls to just a half.'),
    M('With 1000 turns per metre and the probe in the middle, take five currents.', 'I', 5, [1, 2, 3, 4, 5].map(I => ({ I })), { where: r => r.nn === 1000 && r.x === 0, set: { nn: 1000, x: 0 }, lock: ['nn', 'x'] }),
    F('Plot the field against the current.', ['I / A', r => r.I], ['B / mT', r => r.B], true, 'mT A⁻¹', { where: r => r.nn === 1000 && r.x === 0 }),
    Q('The gradient is μ₀n. With n = 1000 per metre, what is μ₀ in units of 10⁻⁷?', 'μ₀', '× 10⁻⁷', b => b.fit.m * 10, b => `μ₀ = ${b.fit.m.toFixed(3)} × 10⁻³ ÷ 1000 = ${(b.fit.m * 10).toFixed(2)} × 10⁻⁷`, 'A little under 12.57, for our coil is not endless.', { truth: 12.4, tt: 0.35 }),
    M('Hold 5.0 A and try all four windings.', 'nn', 4, [250, 500, 1000, 2000].map(nn => ({ nn })), { where: r => r.I === 5 && r.x === 0, set: { I: 5, x: 0 }, lock: ['I', 'x'], say: 'Twice the turns in each metre, twice the field.' }),
    M('Now slide the probe from the middle outward: seven places. The coil ends at 20 cm.', 'x', 7, [0, 5, 10, 15, 20, 25, 30].map(x => ({ x })), { where: r => r.I === 5 && r.nn === 2000, set: { I: 5, nn: 2000 }, lock: ['I', 'nn'], reveal: true }),
    P('Where has the field dropped to a half?', ['x / cm', r => r.x], ['B / mT', r => r.B], ['At 10 cm', 'At 20 cm, the very end', 'At 30 cm'], 1, 'Put a second coil end to end with the first. By symmetry each gives half of the field at the join.', { where: r => r.I === 5 && r.nn === 2000, curve: () => x => solB({ I: 5, nn: 2000, x }) * 1e3 }),
  ],
  lesson: [
    ['p', 'Hearing of Oersted’s discovery, André-Marie Ampère went to work, and within a week had laid the foundation of a new science. If one wire makes a weak field, he thought, let a hundred wires make a strong one. He wound a coil and called it a <b>solenoid</b>.'], ['h', 'How the fields add'], ['p', 'Bend the wire into a ring. By the grip rule the field goes <i>through</i> the ring, in the same direction from every part of it. Set many rings in a row. Inside, all agree. Outside, they mostly cancel.'], ['fig', 'field', 'From outside, a solenoid looks just like a bar magnet.', { k: 'coil' }], ['eq', 'B = μ_{0}nI     n = \\frac{N}{L}'], ['p', 'Neither the radius nor the position matters, as long as you stay well inside.'],
    ['ex', 'A coil 25 cm long has 500 turns and carries 3.0 A. What is the field inside?', '$n = 500 ÷ 0.25 = 2000$ per m. $B = 4π × 10^{−7} × 2000 × 3.0 = 7.5 × 10^{−3}$ T.'],
    ['tip', 'Here n is turns <b>per metre</b>, not the number of turns. Divide by the length first.'],
    ['tip', 'Which end is N? Look at the end. If the current goes <b>a</b>nticlockwise, it is N. Or curl your right-hand fingers with the current: the thumb points to N.'],
    ['p', 'An MRI scanner is a solenoid large enough to lie in. Its wire is superconducting and carries hundreds of amperes round and round for years with nobody pushing.'],
    ['deep', 'Ampère went further. If a coil is a magnet, perhaps every magnet is a crowd of tiny coils, currents that circle for ever in each atom. His friends thought it fantastic. Atoms were not yet believed in, and the electron was seventy-seven years away. He was right.'],
  ],
  exam: [
    ['A solenoid 0.50 m long has 1000 turns and carries 2.0 A. What is B inside, in mT?', 4 * Math.PI * 0.4, 'mT', '4π × 10⁻⁷ × 2000 × 2.0 = 5.03 × 10⁻³ T = 5.03 mT.'],
    ['At the end of a long solenoid the field is', ['zero', 'half that in the middle', 'twice that in the middle'], 1, 'Half the coil is missing.'],
    ['Inside a long solenoid the field is', ['uniform, along the axis', 'circular', 'strongest at the wire'], 0, 'The lines are straight and even.'],
    ['Stretching a solenoid to twice its length, with the same turns and current, makes B', ['double', 'half', 'the same'], 1, 'n is halved.'],
  ],
}),
make({
  id: 'electromagnet', ch: 14, name: 'The electromagnet', tag: 'A magnet you can switch off is far more useful than one you cannot.',
  chalk: ['more turns, more amps', 'soft iron core', 'steel stays magnetic'],
  p: { I: 2, N: 50, core: 'iron' }, T: 1.6, go: 'Dip it in the clips', done: 'clack', view: { at: [0, 0, 0.2], w: 1.0, h: 0.5, el: 12 }, ctl: [S('I', 'Current', 'A', 0, 5, 0.5, 1), S('N', 'Turns', '', 10, 100, 10), O('core', 'Core', Object.entries(CORE).map(([q, v]) => [q, v[0]]))],
  read: b => { const c = clips(b.p.I * b.p.N, b.p.core); return { core: CORE[b.p.core][0], N: b.p.N, I: b.p.I, n: c ? Math.max(0, c + (c > 8 ? Math.round(Math.random() * 2 - 1) : 0)) : 0, off: Math.round(c * CORE[b.p.core][2]) }; }, cols: [['core', 'core'], ['N', 'turns', 0], ['I', 'I / A', 1], ['n', 'clips held', 0], ['off', 'after switching off', 0]], show: (b, r) => [r ? r.n : '–', 'clips'], sp: [0.4, -0.16, 0],
  scene(k, b) {
    const x = -0.08; k.stand([x + 0.16, 0.1, 0], 0.46, 0.16, 0.42); const g = k.group([x, 0, 0.3]), core = k.cyl(0.014, 0.17, 'iron', [0, 0, 0.0], 'z', g), cs = {}; for (let N = 10; N <= 100; N += 10) cs[N] = k.coil([0, 0, 0.01], 0.0185, 0.012 * N / 10 + 0.012, Math.round(N / 3.2) + 1, 'z', 'copper', g); k.wire([[x, 0, 0.36], [x - 0.08, 0.06, 0.4], [-0.3, 0.14, 0.2], [-0.35, 0.18, 0.05]], 'red', 0.003); k.supply([-0.36, 0.24, 0]); k.cyl(0.09, 0.02, 'walnut', [x, 0, 0.01]); const geo = new k.THREE.TorusGeometry(0.009, 0.0013, 6, 14).scale(0.55, 1.2, 1), cl = k.many(geo, '#c8ccd2', 90, { metalness: 0.9, roughness: 0.3 }); const seat = Array.from({ length: 90 }, (_, i) => ({ a: i * 2.4, r: Math.sqrt(i / 90) * 0.075, q: [i * 1.3, i * 2.1, i * 0.7] }));
    return () => {
      const t = b.running ? b.sim.time : b.s.fin ? 9 : 0, held = clips(b.p.I * b.p.N, b.p.core), dz = t < 0.5 ? -t / 0.5 * 0.17 : t < 0.8 ? -0.17 : t < 1.5 ? -0.17 + (t - 0.8) / 0.7 * 0.17 : 0; g.position.z = 0.3 + dz; for (const N in cs) cs[N].visible = +N === b.p.N; core.visible = b.p.core !== 'air'; k.colour(core, { wood: '#b98b5a', iron: '#5a5e64', steel: '#a9b0b8', air: '#fff' }[b.p.core]); const up = t > 0.55 ? Math.min(90, held) : 0;
      seat.forEach((s, i) => { if (i < up) { const row = Math.floor(i / 7), a = i * 0.9; cl.put(i, [x + Math.cos(a) * (0.013 + (row % 2) * 0.004), Math.sin(a) * 0.014, g.position.z - 0.092 - row * 0.011], [0.3 * Math.sin(i), 1.2, a]); } else cl.put(i, [x + Math.cos(s.a) * s.r, Math.sin(s.a) * s.r, 0.027 + (i % 4) * 0.003], s.q); }); cl.done();
    };
  },
  steps: [
    W('A coil lifts a few paper clips. You slide a rod of soft iron into it. It now lifts', ['the same, for the current is the same', 'a few more', 'many times more'], 2, 'The coil’s field makes the domains of the iron turn and join in. The iron does nearly all the lifting.'),
    M('Fifty turns and 2 A. Try no core, wood, soft iron and steel.', 'core', 4, ['air', 'wood', 'iron', 'steel'].map(core => ({ core })), { where: r => r.N === 50 && r.I === 2, set: { N: 50, I: 2 }, lock: ['N', 'I'], reveal: true }),
    Z('Look at the last column. Which core is best for a crane that must let go?', ['Soft iron', 'Steel', 'Wood'], 0, 'Soft iron forgets at once. Steel keeps some of it, and is what permanent magnets are made of.', { hint: 'How many clips stay when the current is off?' }),
    M('Soft iron, 50 turns. Raise the current through six values.', 'I', 6, [0.5, 1, 2, 3, 4, 5].map(I => ({ I })), { gap: 0.4, where: r => r.core === 'Soft iron' && r.N === 50, set: { core: 'iron', N: 50 }, lock: ['core', 'N'] }),
    P('Plot the clips against the current. What happens at large currents?', ['I / A', r => r.I], ['clips', r => r.n], ['It goes on growing evenly', 'It levels off'], 1, 'All the domains are now in line. The iron is <b>saturated</b>. More current helps hardly at all.', { where: r => r.core === 'Soft iron' && r.N === 50, curve: () => x => { const B = 1.6 * Math.tanh(x * 50 * 60 * 2.2e-5 / 1.6 * 14); return B * B * 18; } }),
    X('Lift at least 36 clips with a current of no more than 1.5 A.', [{ core: 'iron', I: 1.5, N: 100 }], r => r.n >= 36 && r.I <= 1.5, r => r.I > 1.5 ? 'Too much current.' : `Only ${r.n} clips.`, 'What counts is turns <i>times</i> current. Turns cost only wire. Current costs power, for ever.', { set: { core: 'iron', I: 1, N: 50 }, lock: ['core'] }),
  ],
  lesson: [
    ['p', 'William Sturgeon was a shoemaker’s son and a soldier who taught himself science at night by candlelight. In 1824 he bent an iron bar into a horseshoe, varnished it, wound eighteen turns of bare wire round it, and lifted nine pounds. The bar itself weighed seven ounces. When he broke the circuit, the weight fell.'], ['h', 'Three ways to make it stronger'], ['p', '1. More <b>current</b>. 2. More <b>turns</b> (closer together). 3. A <b>soft iron core</b>.'], ['fig', 'field', 'With a core, the lines crowd into the iron.', { k: 'coil' }], ['h', 'What the iron does'], ['p', 'Iron is full of small regions, <b>domains</b>, each a complete magnet. In plain iron they point all ways and cancel. The coil’s field, though weak, tips them into line, and their own field is hundreds of times stronger.'], ['p', 'When all are in line there is no more to gain. That is <b>saturation</b>, near 2 tesla.'],
    ['p', '<b>Soft</b> iron loses its magnetism when the current stops. <b>Hard</b> steel keeps it.'],
    ['ex', 'A coil of 200 turns carries 0.5 A. What current is needed with 50 turns for the same strength?', '$200 × 0.5 = 100$ ampere-turns. $100 ÷ 50 = 2.0$ A.'],
    ['tip', 'In the <b>relay</b> a small current moves an iron arm that closes the switch of a large one. In the <b>electric bell</b> the arm breaks its own circuit, springs back, and makes it again. Learn to tell both stories in order.'],
    ['p', 'Joseph Henry in America wrapped his wire in strips of silk from his wife’s petticoat, so that the turns could lie on top of each other. His magnet lifted a ton.'],
    ['deep', 'Heat iron to 770 °C and its magnetism vanishes in an instant, as ice vanishes at its melting point. The neighbours’ bargain to point the same way is broken by the jostling. This is the Curie point. Volcanic rock cools through it and freezes in the direction of the Earth’s field on that day. By this we know that the Earth’s poles have changed places, many times.'],
  ],
  exam: [
    ['The best core for an electromagnet in a scrapyard crane is', ['steel', 'soft iron', 'copper'], 1, 'It must lose its magnetism at once.'],
    ['Which change does not make an electromagnet stronger?', ['More turns', 'A larger current', 'Reversing the current'], 2, 'That only swaps its poles.'],
    ['A 60-turn coil at 2.0 A has the strength of a 40-turn coil at what current, in A?', 3, 'A', '60 × 2.0 = 120 ampere-turns; 120 ÷ 40 = 3.0 A.'],
    ['An iron core is saturated when', ['it is wet', 'all its domains are lined up', 'it melts'], 1, 'No more can be gained.'],
  ],
}),
make({
  id: 'earthfield', ch: 14, name: 'The Earth’s magnetic field', tag: 'Weigh the whole planet’s magnetism against a coil of ten turns.',
  chalk: ['tan θ = B(coil) / B(Earth)', 'B = μ₀NI / 2R', 'the field also dips'],
  p: { I: 0.4, how: 'coil' }, secret: () => ({ H: rnd(17, 23, 0.1), dip: rnd(58, 70, 0.5) }), T: 0, go: 'Read the needle', view: { at: [0, 0, 0.16], w: 0.95, h: 0.46, el: 38, az: 0 }, ctl: [S('I', 'Current', 'A', 0, 1, 0.1, 1), O('how', 'Needle', [['coil', 'Compass in the coil'], ['dip', 'Dip needle']])],
  read: b => b.p.how === 'dip' ? { how: 'dip', I: '–', th: n(b.p.dip, 0.25, 1) } : { how: 'coil', I: b.p.I, th: b.p.I ? n(Math.atan(coilB(b.p.I) / b.p.H) / rad, 0.25, 1) : 0 }, cols: [['how', 'needle'], ['I', 'I / A', 1], ['th', 'angle / °', 1]], show: (b, r) => [r.th.toFixed(1), r.how === 'dip' ? 'degrees down' : 'degrees from north'], sp: [0.38, -0.12, 0], sw: 0.23,
  scene(k, b) {
    const g = k.group([-0.08, 0, 0]); k.box(0.2, 0.28, 0.02, 'walnut', [0, 0, 0.01], g); for (let i = 0; i < 6; i++) k.add(new k.THREE.TorusGeometry(0.15 + (i % 2) * 0.004, 0.0022, 8, 60).rotateY(Math.PI / 2), k.m('copper').clone(), [(i - 2.5) * 0.004, 0, 0.18], g); k.cyl(0.055, 0.15, 'oak', [0, 0, 0.095], 'z', g); const cp = k.compass([0, 0, 0.172], 0.055, g); for (let i = 0; i < 36; i++) k.box(0.0012, i % 9 ? 0.005 : 0.01, 0.0005, 'black', [Math.sin(i * 10 * rad) * 0.043, Math.cos(i * 10 * rad) * 0.043, 0.1838], g).rotation.z = -i * 10 * rad; k.supply([-0.38, 0.24, 0]); k.wire([[-0.42, 0.18, 0.03], [-0.34, 0.06, 0.01], [-0.16, 0, 0.02]], 'red', 0.003);
    const d = k.group([-0.08, 0, 0]); k.box(0.16, 0.12, 0.02, 'walnut', [0, 0, 0.01], d); k.cyl(0.005, 0.1, 'brass', [0, 0.02, 0.07], 'z', d); const face = k.panel([0, 0.006, 0.1], 0.24, 0.24, { px: 480, frame: 'brass' }); d.add(face.group); face.draw('a', (c, W, H) => { c.fillStyle = '#f4ecd6'; c.fillRect(0, 0, W, H); c.translate(W / 2, H / 2); c.strokeStyle = '#2a1a0e'; c.lineWidth = 3; for (let i = 0; i < 72; i++) { const a = i * 5 * rad, r = i % 2 ? 205 : 192; c.beginPath(); c.moveTo(Math.cos(a) * 218, Math.sin(a) * 218); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.stroke(); } [0, 30, 60, 90].forEach(a => k.text(c, a, Math.cos(a * rad) * 165, Math.sin(a * rad) * 165 + 9, 26)); }); const nd = k.group([0, -0.006, 0.24], d); for (const s of [-1, 1]) k.add(new k.THREE.ConeGeometry(0.008, 0.095, 4).rotateZ(-s * Math.PI / 2).scale(1, 0.3, 1), k.m(s > 0 ? 'red' : 'steel').clone(), [s * 0.047, 0, 0], nd); k.sph(0.006, 'brass', [0, -0.002, 0], nd); let a = 0;
    return () => { const c = b.p.how === 'coil'; g.visible = c; d.visible = !c; cp.set(Math.PI / 2 - Math.atan(coilB(b.p.I) / b.p.H)); a += (b.p.dip * rad - a) * 0.1; nd.rotation.y = a; };
  },
  steps: [
    W('A compass stands at the centre of a coil. The Earth pulls the needle north. The coil pulls it east just as hard. It points', ['north', 'north-east, at 45°', 'east'], 1, 'Two equal pushes at right angles. The needle obeys their sum.'),
    M('Raise the current through six values and read the angle.', 'I', 6, [0.1, 0.2, 0.3, 0.5, 0.7, 1].map(I => ({ I })), { gap: 0.09, where: r => r.how === 'coil' && r.I > 0, set: { how: 'coil' }, lock: ['how'], reveal: true }),
    F('Plot the tangent of the angle against the current.', ['I / A', r => r.I], ['tan θ', r => Math.tan(r.th * rad)], true, 'A⁻¹', { where: r => r.how === 'coil' && r.I > 0 }),
    Q('A coil of 10 turns and radius 15 cm gives 41.9 µT for each ampere. The gradient is 41.9 divided by the Earth’s field. What is the Earth’s field, along the ground, in µT?', 'H', 'µT', b => 41.89 / b.fit.m, b => `H = 41.9 ÷ ${b.fit.m.toFixed(3)} = ${(41.89 / b.fit.m).toFixed(1)} µT`, 'A planet’s magnetism, measured with a yard of wire and a schoolboy’s compass.', { truth: b => b.p.H, tt: 0.6 }),
    D('That was only the part along the ground. Hang a needle so that it can tilt, and read the dip.', [{}], { set: { how: 'dip' }, lock: ['how', 'I'], say: b => `It dips by ${last(b).th}°. Here the field runs more into the ground than along it.` }),
    Q('The horizontal part is the whole field times cos(dip). How large is the whole field, in µT?', 'B', 'µT', b => 41.89 / b.fit.m / Math.cos(last(b).th * rad), b => `B = ${(41.89 / b.fit.m).toFixed(1)} ÷ cos ${last(b).th}° = ${(41.89 / b.fit.m / Math.cos(last(b).th * rad)).toFixed(1)} µT`, 'About fifty millionths of a tesla. A small magnet on a refrigerator door is two hundred times stronger, but the Earth’s field is 13 000 km wide.', { truth: b => b.p.H / Math.cos(b.p.dip * rad), tt: 2.6 }),
    Z('At the magnetic pole, in the Arctic, the dip needle would point', ['along the ground', 'straight down', 'to the Pole Star'], 1, 'In 1831 James Clark Ross stood where his dip needle showed 89° 59′, and planted a flag.', { hint: 'Think of the field lines near the end of a bar magnet.' }),
  ],
  lesson: [
    ['p', 'You cannot put the Earth on a balance. But you can set up a field whose strength you <i>know</i>, at right angles to the Earth’s, and let a compass needle judge between them. The instrument is called a <b>tangent galvanometer</b>. A hundred years ago every laboratory had one.'], ['h', 'Two fields'], ['p', 'At the centre of a flat coil the field is'], ['eq', 'B = \\frac{μ_{0}NI}{2R}'], ['p', 'Set the coil in the north–south plane, and its field points east. The Earth’s points north. The needle lies along the diagonal:'], ['eq', '\\t{tan }θ = \\frac{B_{coil}}{B_{Earth}}'], ['fig', 'forces', 'Two pushes at right angles.', { n: 'Earth', e: 'coil' }],
    ['ex', 'A coil field of 15 µT turns the needle by 37°. How strong is the Earth’s horizontal field?', '$15 ÷ \\t{tan }37° = 20$ µT.'],
    ['h', 'Dip'], ['p', 'The Earth’s field is not level. In Europe and North America it slants steeply into the ground. The angle below the horizontal is the <b>dip</b>. At the magnetic equator it is 0°, at the poles 90°.'],
    ['tip', 'Horizontal part: $B\\t{ cos}(\\t{dip})$. Vertical part: $B\\t{ sin}(\\t{dip})$. Vertical over horizontal: tan(dip).'],
    ['p', 'The compass also does not point to true north. The angle between is the <b>declination</b>. Columbus’s sailors found it growing as they went west, and were more afraid of that than of the sea.'],
    ['deep', 'Where does it come from? Not from a magnet: the core is far too hot. It is a <b>dynamo</b>. Liquid iron, 3000 km down, rises and sinks and is twisted by the spinning of the Earth, and its motion makes the currents that make the field. Without it the wind from the Sun would strip away our air, as it did that of Mars.'],
  ],
  exam: [
    ['A coil’s field at right angles to the Earth’s 20 µT turns a compass by 45°. How strong is the coil’s field, in µT?', 20, 'µT', 'tan 45° = 1, so they are equal: 20 µT.'],
    ['The total field is 50 µT and the dip is 60°. What is the horizontal part, in µT?', 25, 'µT', '50 × cos 60° = 25 µT.'],
    ['At the magnetic equator the dip is', ['0°', '45°', '90°'], 0, 'The field is level there.'],
    ['The Earth’s field is made by', ['a large magnet of iron', 'currents in its liquid outer core', 'the Moon'], 1, 'A dynamo.'],
  ],
}),
make({
  id: 'motorforce', ch: 14, name: 'Force on a current', tag: 'Put a current in a magnetic field and it is thrown out sideways.',
  chalk: ['F = B I L', 'left hand: F, B, I', 'force at right angles to both'],
  p: { I: 2, L: 4 }, secret: () => ({ B: rnd(0.08, 0.18, 0.005) }), T: 0, go: 'Read the balance', view: { at: [0, 0, 0.17], w: 0.95, h: 0.44, el: 16 }, ctl: [S('I', 'Current', 'A', -5, 5, 0.5, 1), S('L', 'Length in the field', 'cm', 1, 6, 1)],
  read: b => { const F = b.p.B * b.p.I * b.p.L * 10; return { I: b.p.I, L: b.p.L, F: n(F, F ? 0.05 : 0, 1) }; }, cols: [['I', 'I / A', 1], ['L', 'L / cm', 0], ['F', 'F / mN', 1]], show: (b, r) => [(r.F < 0 ? '−' : '') + Math.abs(r.F).toFixed(1), 'millinewtons'], sp: [0.38, -0.14, 0],
  scene(k, b) {
    const x = -0.08, bal = k.balance([x, 0, 0]), z0 = 0.085; const yoke = k.group([x, 0, z0]); k.box(0.09, 0.07, 0.012, 'steel', [0, 0, 0], yoke); k.box(0.08, 0.014, 0.05, 'red', [0, -0.028, 0.03], yoke); k.box(0.08, 0.014, 0.05, 'blue', [0, 0.028, 0.03], yoke); k.plate('N', [0, -0.0358, 0.03], 0.025, yoke); const w = [k.rope(0.0035, 'copper'), k.rope(0.0035, 'copper'), k.rope(0.0035, 'copper')], zz = z0 + 0.034; k.stand([x - 0.2, 0.1, 0], 0.3, 0, 0.2); k.stand([x + 0.2, 0.1, 0], 0.3, 0, 0.2); const Fw = k.arrow('#a6231c', 0.004), Fm = k.arrow('#2f62b5', 0.004), Br = Array.from({ length: 3 }, () => k.arrow('#7fb4ff', 0.0015)); const lt = k.supply([0.3, 0.26, 0]); k.wire([[x + 0.2, 0.1, zz + 0.09], [0.22, 0.18, 0.16], [0.26, 0.19, 0.04]], 'red', 0.003); k.wire([[x - 0.2, 0.1, zz + 0.09], [-0.1, 0.24, 0.2], [0.2, 0.24, 0.1], [0.22, 0.2, 0.04]], 'black', 0.003); const beads = k.many(new k.THREE.SphereGeometry(0.0042, 8, 6), '#ffd34a', 10, { emissive: '#ffd34a', emissiveIntensity: 1 }); let at = 0;
    return (dt = 0) => { const h = b.p.L / 100 / 2 + 0.004; w[0].set([x - h, 0, zz], [x + h, 0, zz]); w[1].set([x - h, 0, zz], [x - 0.2, 0.1, zz + 0.09]); w[2].set([x + h, 0, zz], [x + 0.2, 0.1, zz + 0.09]); const F = b.p.B * b.p.I * b.p.L * 10, l = clamp(Math.abs(F) * 0.0024, 0, 0.13) * Math.sign(F); if (Math.abs(l) > 0.004) { Fw.set([x, -0.004, zz], [0, 0, -l]); Fm.set([x + 0.055, -0.03, z0 + 0.03], [0, 0, l]); } else { Fw.hide(); Fm.hide(); } Br.forEach((a, i) => a.set([x + (i - 1) * 0.022, -0.02, zz + 0.012], [0, 0.036, 0])); at += dt * b.p.I * 0.05; for (let i = 0; i < 10; i++) { const u = ((at + i / 10) % 1 + 1) % 1; beads.put(i, [x - h + 2 * h * u, 0, zz + 0.004]); } beads.done(b.p.I ? 10 : 0); bal.set((-F / 9.81).toFixed(2) + ' g'); };
  },
  steps: [
    W('A wire carries a current across a magnetic field, from left to right, with the field going away from you. The force on the wire is', ['along the wire', 'along the field', 'up or down, at right angles to both'], 2, 'Neither along the one nor along the other. All electric motors live on this sideways push.'),
    M('The wire is held fast and the magnet stands on a balance, so the balance feels the push back. With 4 cm in the field, take five currents from 1 to 5 A.', 'I', 5, [1, 2, 3, 4, 5].map(I => ({ I })), { where: r => r.L === 4 && r.I > 0, set: { L: 4 }, lock: ['L'], reveal: true }),
    F('Plot the force against the current.', ['I / A', r => r.I], ['F / mN', r => r.F], true, 'mN A⁻¹', { where: r => r.L === 4 && r.I > 0 }),
    Q('The gradient is B × L. How strong is the magnet’s field, in millitesla?', 'B', 'mT', b => b.fit.m / 0.04, b => `B = ${b.fit.m.toFixed(2)} × 10⁻³ ÷ 0.040 = ${(b.fit.m / 0.04).toFixed(0)} × 10⁻³ T`, 'You have weighed a magnetic field on a kitchen balance.', { truth: b => b.p.B * 1000, tt: 4 }),
    M('Hold 5.0 A and change the length in the field. Four lengths.', 'L', 4, [1, 2, 4, 6].map(L => ({ L })), { where: r => r.I === 5, set: { I: 5 }, lock: ['I'] }),
    D('Turn the current round: set it to −5 A.', [{ I: -5 }], { set: { L: 6, I: 0 }, lock: ['L'], done: b => b.rows.length > b.flags.mark && last(b).I === -5, say: 'The push is just as large, but the other way. In a motor this reversal is done twice in every turn.' }),
    Q('An overhead cable carries 800 A across the Earth’s field of 50 µT. What is the force on 100 m of it, in newtons?', 'F', 'N', () => 4, () => 'F = BIL = 50 × 10⁻⁶ × 800 × 100 = 4.0 N', 'No more than the weight of a mug.'),
  ],
  lesson: [
    ['p', 'If a current pushes a magnet, said Newton’s third law, then a magnet must push a current. In September 1821 Michael Faraday, a bookbinder’s boy who had become an assistant at the Royal Institution, hung a wire so that its end dipped in mercury round a magnet. He switched on. The wire went round and round and did not stop. He danced round the table, and took his brother-in-law to the circus.'], ['h', 'The force'], ['eq', 'F = BIL\\t{ sin }θ'], ['p', 'θ is the angle between wire and field. The force is greatest when they are at right angles and zero when they are parallel.'], ['h', 'Its direction'], ['p', '<b>Fleming’s left-hand rule.</b> Hold thumb, first finger and second finger of the <i>left</i> hand at right angles. <b>F</b>irst finger: <b>F</b>ield. Se<b>c</b>ond finger: <b>C</b>urrent. Thu<b>m</b>b: <b>M</b>otion.'],
    ['ex', 'A wire 5.0 cm long carries 4.0 A at right angles to 0.20 T. Find the force.', '$0.20 × 4.0 × 0.050 = 0.040$ N.'],
    ['tip', 'Left hand for <b>m</b>otors, right hand for generators. If you hold up the wrong hand in the examination room, every answer will be exactly backwards.'],
    ['p', 'This equation defines the <b>tesla</b>: a field of one tesla pushes with one newton on each metre of a wire that carries one ampere.'],
    ['h', 'On a single charge'], ['eq', 'F = qvB'], ['p', 'A moving charge is a current. The force is always sideways to the motion, so it does no work. It only turns the path, into a circle. You will use that in the last experiment of this chapter.'],
    ['deep', 'A loudspeaker is this experiment played backwards and forwards. A coil sits in the gap of a magnet, glued to a paper cone. The current is the music. The cone obeys it twenty thousand times a second. Speak into it instead, and it makes a current, and is a microphone.'],
  ],
  exam: [
    ['A 0.10 m wire carries 3.0 A at right angles to 0.40 T. What is the force, in N?', 0.12, 'N', '0.40 × 3.0 × 0.10 = 0.12 N.'],
    ['A wire lies parallel to the field. The force on it is', ['greatest', 'zero', 'BIL'], 1, 'sin 0° = 0.'],
    ['In Fleming’s left-hand rule the first finger shows', ['the force', 'the field', 'the current'], 1, 'First finger: field.'],
    ['A force of 0.030 N acts on 0.20 m of wire in a field of 0.050 T. What is the current, in A?', 3, 'A', '0.030 ÷ (0.050 × 0.20) = 3.0 A.'],
  ],
}),
];
function coilB(I) { return MU * 10 * I / 0.3 * 1e6; }
function solB({ I, nn, x }) { const R = 0.02, L = 0.2, d = x / 100, f = u => u / Math.hypot(u, R); return MU * nn * I / 2 * (f(L + d) + f(L - d)); }
export { PIPE, vt, fall, emB, emR, MU };
