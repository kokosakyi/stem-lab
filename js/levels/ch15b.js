// Chapter 15, second part. Quanta of charge, radioactivity and electron waves
import { make, S, O, W, M, F, P, Q, D, X, Z, n, rad, round, rnd, pickOne, clamp, last, mean } from '../make.js';
import { poisson } from './ch15.js';
import { still } from './light.js';

const QE = 1.602, GAP = 5e-3;                       // charge in 10⁻¹⁹ C, plate distance in m
const drop = b => (b.flags.drop ||= newDrop()), newDrop = () => { const k = pickOne([1, 2, 2, 3, 3, 4, 5]), V = rnd(180, 520, 1); return { k, m: round(k * QE * V / 9.81 / GAP * 1e-4, 3), no: Math.random() }; };   // mass in 10⁻¹⁵ kg
const hold = d => d.m * 9.81 * GAP / (d.k * QE) * 1e4;                       // the voltage that holds it still
const SRC = { a: ['Alpha', [1, 0, 0]], b: ['Beta', [0, 1, 0]], g: ['Gamma', [0, 0, 1]], x: ['Unknown', null] }, ABS = { none: ['Nothing', [1, 1, 1]], paper: ['Paper', [0, 0.97, 1]], al: ['3 mm aluminium', [0, 0.01, 0.97]], pb: ['20 mm lead', [0, 0, 0.3]] };
const mix = b => b.p.s === 'x' ? b.p.hid : SRC[b.p.s][1], RATE = [420, 520, 180], BG = 5;
const PLACE = { lab: ['Laboratory', 24], cellar: ['Granite cellar', 62], plane: ['Aeroplane', 330], mine: ['Salt mine', 2] };
const lam = V => 1.2264 / Math.sqrt(V * 1000) / Math.sqrt(1 + 9.78e-7 * V * 1000), ring = (V, d) => 2 * 135 * Math.tan(2 * Math.asin(lam(V) / 2 / d));  // nm, and mm across for a tube of 135 mm

export default [
make({
  id: 'millikan', ch: 15, name: 'Millikan’s oil drop', tag: 'Hold a drop of oil still in mid-air, and count the electrons on it.',
  chalk: ['qE = mg', 'E = V / d', 'charge comes in lumps of e'],
  p: { V: 300 }, T: 0, view: { at: [0.02, 0.05, 0.17], w: 1.0, h: 0.46, el: 13 }, ctl: [S('V', 'Voltage on the plates', 'V', 0, 600, 1)], change: still,
  acts: [{ id: 'go', label: 'It hangs still: note it', run(b) { const d = drop(b); if (Math.abs(b.p.V - hold(d)) > 7) return b.sound('wrong'); b.sound('tick'); b.record({ no: (b.rows.at(-1)?.no || 0) + (b.flags.seen === d.no ? 0 : 1) || 1, m: d.m, V: b.p.V, q: round(d.m * 9.81 * GAP / b.p.V * 1e4, 2) }); b.flags.seen = d.no; } }, { id: 'new', label: 'Another drop', quiet: true, run(b) { b.flags.drop = newDrop(); b.s.y = 0; b.s.held = null; b.sound('sand'); } }],
  bot(b, t) { if (t._act === 'new') b.act('new'); b.set('V', Math.round(hold(drop(b)))); b.act('go'); },
  tick() {}, read: () => null, cols: [['no', 'drop', 0], ['m', 'm / 10⁻¹⁵ kg', 3], ['V', 'V / volts', 0], ['q', 'q / 10⁻¹⁹ C', 2]],
  scene(k, b) {
    const box = k.display([0.4, -0.2, 0], 0.24), x = -0.26; for (const z of [0.1, 0.19]) k.cyl(0.11, 0.012, 'brass', [x, 0.02, z]); k.cyl(0.02, 0.1, 'glass', [x - 0.09, 0.05, 0.05]); for (let i = 0; i < 4; i++) k.cyl(0.006, 0.085, 'glass', [x + Math.cos(i * 1.57 + 0.78) * 0.09, 0.02 + Math.sin(i * 1.57 + 0.78) * 0.09, 0.145]); k.cyl(0.07, 0.09, 'walnut', [x, 0.02, 0.045]); k.sph(0.022, 'glass', [x + 0.02, 0.02, 0.26]); k.wire([[x + 0.02, 0.02, 0.25], [x, 0.02, 0.2]], 'steel', 0.003); k.sph(0.018, 'rubber', [x + 0.07, 0.02, 0.27]); const sc = k.cyl(0.014, 0.13, 'brass', [x + 0.02, -0.13, 0.145], 'y'); k.cyl(0.004, 0.14, 'brass', [x + 0.02, -0.13, 0.07]);
    const pan = k.panel([0.12, 0.14, 0.03], 0.36, 0.36, { px: 640, frame: 'black' }), dust = Array.from({ length: 16 }, (_, i) => [((i * 0.618) % 1) * 2 - 1, ((i * 0.414) % 1) * 2 - 1]); let y = 0, id, t = 0;
    return (dt = 0) => { t += dt; const d = drop(b); if (id !== d.no) { id = d.no; y = 0; } const f = b.p.V / hold(d) - 1; y += clamp(f, -1, 1) * 0.5 * dt; if (y < -1.05) y = 1; if (y > 1.05) y = -1; const calm = Math.abs(b.p.V - hold(d)) <= 7; box.set(calm ? 'STILL' : f > 0 ? 'rising' : 'falling', `mass ${d.m.toFixed(3)} × 10⁻¹⁵ kg`);
      pan.draw(Math.round(t * 30), (c, W, H) => { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); const g = c.createRadialGradient(W / 2, H / 2, 30, W / 2, H / 2, W / 2); g.addColorStop(0, '#3a3a2c'); g.addColorStop(1, '#15150f'); c.fillStyle = g; c.beginPath(); c.arc(W / 2, H / 2, W / 2 - 14, 0, 7); c.fill(); c.strokeStyle = 'rgba(220,220,180,.4)'; c.lineWidth = 2; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(W * 0.3, H / 2 + i * 62); c.lineTo(W * 0.7, H / 2 + i * 62); c.stroke(); } dust.forEach(([a, e], i) => { const yy = ((e - t * (0.12 + (i % 5) * 0.05)) % 2 + 3) % 2 - 1; c.fillStyle = 'rgba(255,240,190,.35)'; c.beginPath(); c.arc(W / 2 + a * W * 0.38, H / 2 - yy * H * 0.4, 2.5, 0, 7); c.fill(); }); const px = W / 2 + Math.sin(t * 3.1) * 3, py = H / 2 - y * H * 0.4 + Math.sin(t * 4.3) * 2; c.fillStyle = 'rgba(255,230,140,.3)'; c.beginPath(); c.arc(px, py, 18, 0, 7); c.fill(); c.fillStyle = '#fff6cf'; c.beginPath(); c.arc(px, py, 7, 0, 7); c.fill(); }); };
  },
  steps: [
    W('You measure the charges of many tiny drops of oil. They turn out to be', ['any amount at all, some more and some less', 'always whole multiples of one smallest charge'], 1, 'Charge comes in lumps, like money: there is no coin smaller than one penny.'),
    M('A charged drop floats in the microscope. Raise or lower the voltage until it neither rises nor falls. Do this for eight drops.', 'no', 8, Array(8).fill({ _act: 'new' }), { hint: 'It falls: more volts. It rises: fewer. Use the small − and + for the last steps. Then press “Another drop”.' }),
    Q('Work one out yourself. For your last drop, q = m g d ÷ V, with d = 5.0 mm. Answer in units of 10⁻¹⁹ C.', 'q', '× 10⁻¹⁹', b => last(b).m * 9.81 * GAP / last(b).V * 1e4, b => `q = ${last(b).m.toFixed(3)} × 10⁻¹⁵ × 9.81 × 0.0050 ÷ ${last(b).V} = ${(last(b).m * 9.81 * GAP / last(b).V * 1e4).toFixed(2)} × 10⁻¹⁹ C`, ''),
    Z('Look down the last column. All the charges are near multiples of', ['1.0', '1.6', '2.5'], 1, '1.6, 3.2, 4.8, 6.4, 8.0. Nothing between.', { hint: 'Try dividing each of them by the three numbers.', reveal: true }),
    Q('Divide each charge by its number of lumps and take the mean. The notebook has done the dividing. What do you find for e? A good guess is the total charge ÷ the total number of lumps.', 'e', '× 10⁻¹⁹', b => { const N = b.rows.map(r => Math.round(r.q / 1.6)); return b.rows.reduce((s, r) => s + r.q, 0) / N.reduce((s, x) => s + x, 0); }, b => { const N = b.rows.map(r => Math.round(r.q / 1.6)).reduce((s, x) => s + x, 0), q = b.rows.reduce((s, r) => s + r.q, 0); return `${q.toFixed(2)} ÷ ${N} lumps = ${(q / N).toFixed(3)} × 10⁻¹⁹ C`; }, 'The accepted value is 1.602. Every electron in the universe has just this charge, and none has ever been found with a little more.', { truth: 1.602, tt: 0.03 }),
    Q('How many electrons must a drop gain to carry −1.12 × 10⁻¹⁸ C?', 'N', '', () => 7, () => '11.2 ÷ 1.6 = 7', ''),
  ],
  lesson: [
    ['p', 'By 1909 people spoke of electrons, but some thought the word meant only an average. Perhaps charge was as smooth as water. Robert Millikan in Chicago settled it with a perfume sprayer.'], ['h', 'Floating a drop'], ['p', 'Fine drops of oil fall slowly in air. In the sprayer some gain a few electrons by rubbing. Between two flat plates they feel an electric force. Choose the voltage so that it just balances the weight, and the drop hangs still.'], ['eq', 'qE = mg     E = \\frac{V}{d}'], ['eq', 'q = \\frac{mgd}{V}'], ['fig', 'forces', 'Electric force up, weight down.', { n: 'qE', s: 'mg' }],
    ['p', 'The drop is too small to be weighed. Millikan switched off the plates and timed its fall. From the terminal velocity, by Stokes’s law, came its radius, and so its mass. Here that has been done for you.'],
    ['ex', 'A drop of 9.8 × 10⁻¹⁵ kg floats between plates 5.0 mm apart at 500 V. What is its charge?', '$9.8 × 10^{−15} × 9.81 × 0.0050 ÷ 500 = 9.6 × 10^{−19}$ C. That is six electrons.'],
    ['tip', 'The plate gap d must be in <b>metres</b>. And if the drop moves up at a steady speed, the forces are still balanced, but with the drag included.'],
    ['p', 'Millikan and his student Harvey Fletcher watched drops for hours. One was held for nearly five. “He who has seen that experiment,” said Millikan, “has literally <i>seen</i> the electron.”'],
    ['p', 'His notebooks survive. Beside some of the drops he wrote “Beauty. Publish!” and beside others “Something wrong”. He did not print all of them, though he said that he had. A lesson in honesty is hidden in one of the finest experiments ever made.'],
    ['deep', 'Protons and neutrons are made of quarks, with charges of one third and two thirds of e. For forty years people have looked for a third in drops of oil and balls of niobium. None has ever been seen alone. Pull two quarks apart, and the energy you put in makes a new pair.'],
  ],
  exam: [
    ['Which charge can not exist on an oil drop, in units of 10⁻¹⁹ C?', ['3.2', '4.0', '4.8'], 1, '4.0 ÷ 1.6 = 2.5, not a whole number.'],
    ['Plates 10 mm apart have 2000 V between them. What is the field, in kV per metre?', 200, 'kV m⁻¹', '2000 ÷ 0.010 = 200 000 V m⁻¹ = 200 kV m⁻¹.'],
    ['A drop of weight 4.8 × 10⁻¹⁴ N floats in a field of 1.0 × 10⁵ V m⁻¹. How many electrons has it gained?', 3, '', 'q = 4.8 × 10⁻¹⁹ C, and 4.8 ÷ 1.6 = 3.'],
    ['A floating drop suddenly loses one electron. It', ['rises', 'falls', 'stays'], 1, 'The upward force is now too small.'],
  ],
}),
make({
  id: 'dice', ch: 15, name: 'Half-life with dice', tag: 'Six hundred dice will teach you how atoms die.',
  chalk: ['chance for each: the same always', 'N falls by a fixed fraction', 'N = N₀ (5/6)ⁿ'],
  p: { k: 1 }, T: 0, view: { at: [0, 0, 0.06], w: 1.05, h: 0.52, el: 34 }, ctl: [O('k', 'A die “decays” if it shows', [[1, 'Six'], [2, 'Five or six'], [3, 'An even number']])],
  acts: [{ id: 'go', label: 'Throw them', run(b) { const f = b.flags; f.N ??= 600; if (f.N < 1) return b.sound('wrong'); if (!f.n) { f.n = 0; b.record({ k: KN[b.p.k], n: 0, N: 600, out: 0 }); } let o = 0; for (let i = 0; i < f.N; i++) if (Math.random() < b.p.k / 6) o++; f.N -= o; f.n++; f.seed = Math.random(); b.sound('clack', 0.8); b.sound('sand', 0.6); b.record({ k: KN[b.p.k], n: f.n, N: f.N, out: o }); } }, { id: 'new', label: 'Take all 600 again', quiet: true, run(b) { b.flags.N = 600; b.flags.n = 0; b.sound('click'); } }],
  bot(b, t) { b.act(t._act || 'go'); }, change: b => { b.flags.N = 600; b.flags.n = 0; return true; }, read: () => null, cols: [['k', 'rule'], ['n', 'throw', 0], ['N', 'left', 0], ['out', 'taken away', 0]],
  scene(k, b) {
    const box = k.display([0.42, -0.2, 0], 0.2); k.box(0.62, 0.42, 0.012, 'felt', [-0.06, 0.03, 0.006]); for (const s of [-1, 1]) { k.box(0.64, 0.014, 0.05, 'walnut', [-0.06, 0.03 + s * 0.215, 0.025]); k.box(0.014, 0.43, 0.05, 'walnut', [-0.06 + s * 0.317, 0.03, 0.025]); }
    const face = new k.THREE.BoxGeometry(0.0125, 0.0125, 0.0125), dice = k.many(face, '#f6efdc', 600, { roughness: 0.4 }), dots = k.many(new k.THREE.SphereGeometry(0.0016, 6, 5), '#5a1a14', 600); const S0 = Array.from({ length: 600 }, () => ({})); const lay = s => { let z = Math.floor(s * 2147483646) + 1; const r = () => (z = (z * 16807) % 2147483647) / 2147483647, cells = [...Array(30 * 20).keys()]; for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; } S0.forEach((d, i) => { const c = cells[i]; d.x = -0.06 + (c % 30 - 14.5) * 0.0195 + (r() - 0.5) * 0.004; d.y = 0.03 + (Math.floor(c / 30) - 9.5) * 0.0195 + (r() - 0.5) * 0.004; d.a = r() * 6.28; d.s = r(); }); }; lay(0.3); let seed, t = 9;
    return (dt = 0) => { t += dt; const f = b.flags; if (seed !== f.seed) { seed = f.seed; lay(seed ?? 0.3); t = 0; } const N = f.N ?? 600, h = t < 0.7; for (let i = 0; i < 600; i++) { const d = S0[i]; if (i >= N) continue; const u = clamp(t / 0.7, 0, 1), z = 0.0185 + Math.abs(Math.sin(u * Math.PI * 2 + d.s)) * (1 - u) * 0.12, x = d.x * u + (1 - u) * (-0.06 + (d.x + 0.06) * 0.4), y = d.y * u + (1 - u) * (0.03 + (d.y - 0.03) * 0.4); dice.put(i, [x, y, z], h ? [d.s * 20 * (1 - u), d.a * 3 * (1 - u), d.a] : [0, 0, d.a]); dots.put(i, [x, y, z + (h ? 0 : 0.0062)]); } dice.done(N); dots.done(N); box.set(N, 'dice left'); };
  },
  steps: [
    W('You throw 600 dice and take away every six. Then you throw the rest again, and so on. Each time you take away', ['about 100 dice', 'about one sixth of those that are left', 'more and more'], 1, 'A die has no memory. It does not know how often it has been thrown. Each time, one chance in six.'),
    M('Throw nine times.', 'n', 10, Array(9).fill({}), { where: r => r.k === 'six', set: { k: 1 }, lock: ['k'], reveal: true, enter: b => { b.flags.N = 600; b.flags.n = 0; } }),
    P('Look at the graph. After how many throws was half of the 600 gone?', ['throw', r => r.n], ['dice left', r => r.N], ['Between 1 and 2', 'Nearly 4', 'About 7'], 1, 'And after nearly 4 more, half of that half. A constant <b>half-life</b>, made out of nothing but chance.', { where: r => r.k === 'six', curve: () => x => 600 * (5 / 6) ** x }),
    F('Plot the logarithm of the number left.', ['throw', r => r.n], ['ln N', r => Math.log(r.N)], false, 'per throw', { where: r => r.k === 'six', loose: 0.05 }),
    Q('The half-life is 0.693 ÷ (size of gradient). What do you find, in throws?', 'T½', 'throws', b => 0.693 / -b.fit.m, b => `0.693 ÷ ${(-b.fit.m).toFixed(4)} = ${(0.693 / -b.fit.m).toFixed(2)} throws`, 'By pure thought: ln 2 ÷ ln(6/5) = 3.80. Your answer differs a little, for you had only 600 dice. In a gram of radium there are 10²¹.', { truth: 3.8, tt: 0.6 }),
    D('Change the rule: take away every five <i>and</i> six. Throw five times.', Array(5).fill({}), { set: { k: 2 }, lock: ['k'], enter: b => { b.flags.N = 600; b.flags.n = 0; }, done: b => b.rows.filter(r => r.k === '5 or 6').length >= 6, say: 'Twice the chance at each throw, and a half-life of only 1.7 throws. Some atoms are like this. They are just more impatient.' }),
    Z('Pick up one single die. When will it show a six?', ['On the sixth throw', 'After 3.8 throws', 'Nobody can say'], 2, 'So it is with one atom. It may go in the next second, or outlive the Sun. Only of the crowd can we speak with certainty.', { hint: 'Does a die remember?' }),
  ],
  lesson: [
    ['p', 'An atom of radium does not grow old. One that has lasted ten thousand years is as fresh as one made this morning. Then, for no reason, at no signal, it bursts. Physicists do not say that the reason is unknown. They say that there is none.'], ['h', 'Chance makes a law'], ['p', 'If every atom has the same chance of decaying in the next second, then the number that decay is proportional to the number there are:'], ['eq', '\\frac{ΔN}{Δt} = −λN'], ['p', 'λ is the <b>decay constant</b>: the chance per second. The number of decays each second is the <b>activity</b>, in becquerels.'], ['eq', 'N = N_{0}e^{−λt}     T_{½} = \\frac{0.693}{λ}'], ['fig', 'plot', 'Half, then half of the half.', { k: 'decay', x: 't', y: 'N' }],
    ['ex', 'A sample of 800 atoms has a half-life of 3 days. How many are left after 9 days?', 'Three half-lives: 800 → 400 → 200 → 100.'],
    ['tip', 'Two words that examiners love: radioactive decay is <b>random</b> (you cannot say which atom or when) and <b>spontaneous</b> (nothing outside changes it: not heat, not pressure, not chemistry).'],
    ['tip', 'After two half-lives a <b>quarter</b> is left, not nothing.'],
    ['p', 'With few dice the graph is ragged, and with many it is smooth. As a rule N random events have a scatter of about √N. With 100 it is 10%. With a million, a tenth of a per cent.'],
    ['deep', 'Einstein never made his peace with this. “God does not play dice,” he said. In 1964 John Bell found a way to ask whether the atom secretly knows its hour. The experiment has been done, many times, and with great care. It does not know. The dice are real.'],
  ],
  exam: [
    ['A sample has 6400 nuclei. How many are left after 4 half-lives?', 400, '', '6400 ÷ 16 = 400.'],
    ['Radioactive decay is called random because', ['it depends on the weather', 'no one can say when a given nucleus will decay', 'it is hard to measure'], 1, 'Only the chance is known.'],
    ['The decay constant is 0.0231 per second. What is the half-life, in s?', 30, 's', '0.693 ÷ 0.0231 = 30 s.'],
    ['Heating a radioactive source makes its half-life', ['shorter', 'longer', 'no different'], 2, 'Decay is spontaneous.'],
  ],
}),
make({
  id: 'halflife', ch: 15, name: 'Half-life of an isotope', tag: 'An element that lives for a minute, and the clicks it makes as it goes.',
  chalk: ['take away the background', 'ln A against t: straight', 'T½ = 0.693 / λ'],
  p: { s: 'pa' }, secret: () => ({ T: rnd(38, 62, 1) }), rec: true, dt: 0.05, T: 240.1, go: 'Shake it and start the clock', done: 'chime', speeds: [1, 4, 16], view: { at: [0.02, 0.06, 0.19], w: 1.05, h: 0.54, el: 13 }, ctl: [O('s', 'Source', [['pa', 'Protactinium'], ['x', 'Unknown'], ['none', 'None']])],
  tick(b) { b.s.nx ??= 30; if (b.s.nx <= 240 && b.sim.time >= b.s.nx - 1e-6) { b.record({ s: { pa: 'Pa-234', x: 'unknown', none: 'none' }[b.p.s], t: b.s.nx - 15, C: poisson(HL(b, b.s.nx - 15) * 10) }); b.s.nx += 30; b.sound('click', 0.4); } }, read: () => null, cols: [['s', 'source'], ['t', 't / s', 0], ['C', 'counts in 10 s', 0]], show: b => [Math.round(HL(b, b.running || b.s.fin ? Math.min(240, b.sim.time) : 0) * 10), 'counts in 10 s'], sp: [0.42, -0.18, 0],
  scene(k, b) {
    const x = -0.28; k.cyl(0.036, 0.11, k.paint('#cfe3d6', { transparent: true, opacity: 0.55, roughness: 0.1 }), [x, 0, 0.06]); const liq = k.cyl(0.033, 0.05, k.paint('#e6d86a', { transparent: true, opacity: 0.8 }), [x, 0, 0.034]), org = k.cyl(0.033, 0.045, k.paint('#e8efe8', { transparent: true, opacity: 0.6 }), [x, 0, 0.082]); k.cyl(0.02, 0.025, 'red', [x, 0, 0.128]); const gm = k.group([x + 0.11, 0, 0.09]); k.cyl(0.016, 0.1, 'steel', [0.05, 0, 0], 'x', gm); k.cyl(0.017, 0.006, 'black', [0, 0, 0], 'x', gm); k.box(0.02, 0.03, 0.07, 'walnut', [0.07, 0, -0.05], gm); k.wire([[x + 0.21, 0, 0.09], [x + 0.28, 0.04, 0.05], [x + 0.34, 0.14, 0.03]], 'black', 0.004); const fl = Array.from({ length: 14 }, () => k.sph(0.0035, k.lit('#8affa0', 2))), tr = k.trace([0.16, 0.24, 0.02], 0.56, 0.36, ['time / s', 240, 60], ['counts in 10 s', 900, 300]); let t = 0, live = [];
    return (dt = 0) => { t += dt; const T = b.running || b.s.fin ? Math.min(240, b.sim.time) : 0, A = HL(b, T); org.visible = liq.visible = b.p.s !== 'none'; if (b.running && Math.random() < A * dt * 0.8) { live.push({ a: Math.random() * 1.2 - 0.6, e: Math.random() * 1.2 - 0.4, t: 0 }); if (Math.random() < 0.4) b.sound('tick', 0.25); } live = live.filter(q => (q.t += dt) < 0.4).slice(-14); fl.forEach((o, i) => { const q = live[i]; o.visible = !!q; if (q) o.position.set(x + Math.cos(q.a) * (0.035 + q.t * 0.25), Math.sin(q.a) * (0.035 + q.t * 0.25), 0.085 + q.e * q.t * 0.2); });
      const set = { 'Pa-234': '#2f62b5', unknown: '#2e7d4f', none: '#8a7a5a' }; tr.draw(b.rows.length + b.p.s + Math.round(T / 6), [...Object.entries(set).map(([q, c]) => ({ dots: 1, c, p: b.rows.filter(r => r.s === q).map(r => [r.t, Math.min(900, r.C)]) })), { c: '#a6231c', w: 2, p: [[T, 0], [T, 900]] }]); };
  },
  steps: [
    W('Between 15 s and 85 s the counting rate of protactinium falls to a half. When will it be a quarter?', ['at 155 s', 'at 120 s', 'at 170 s'], 0, 'Another 70 seconds, for the second half takes as long as the first.'),
    M('First count with no source at all. This is the <b>background</b>.', 't', 8, [{}], { where: r => r.s === 'none', set: { s: 'none' }, lock: ['s'], hint: 'Use 16× speed.', say: b => `On average ${mean(b.rows.filter(r => r.s === 'none').map(r => r.C)).toFixed(1)} counts in 10 s, from rocks, air and space. It must be taken away from every later reading.` }),
    M('Shake the bottle, so that fresh protactinium rises into the upper layer, and count for four minutes.', 't', 8, [{}], { where: r => r.s === 'Pa-234', set: { s: 'pa' }, lock: ['s'], reveal: true }),
    F('Take away a background of 5 and plot the logarithm.', ['t / s', r => r.t], ['ln (C − 5)', r => Math.log(Math.max(1, r.C - 5))], false, 's⁻¹', { where: r => r.s === 'Pa-234' }),
    Q('What is the half-life, in seconds?', 'T½', 's', b => 0.6931 / -b.fit.m, b => `0.693 ÷ ${(-b.fit.m).toFixed(5)} = ${(0.6931 / -b.fit.m).toFixed(1)} s`, 'The tables say 70 s.', { truth: 70, tt: 10 }),
    M('Now the unknown source.', 't', 8, [{}], { where: r => r.s === 'unknown', set: { s: 'x' }, lock: ['s'] }),
    F('Plot it in the same way.', ['t / s', r => r.t], ['ln (C − 5)', r => Math.log(Math.max(1, r.C - 5))], false, 's⁻¹', { where: r => r.s === 'unknown', loose: 0.13 }),
    Q('And its half-life, in seconds?', 'T½', 's', b => 0.6931 / -b.fit.m, b => `0.693 ÷ ${(-b.fit.m).toFixed(5)} = ${(0.6931 / -b.fit.m).toFixed(1)} s`, b => `The true value is ${b.p.T} s. ${b.p.T < 58 ? 'It might be radon-220, or one of its neighbours.' : 'It is a close neighbour of protactinium.'}`, { truth: b => b.p.T, tt: b => b.p.T * 0.16 }),
  ],
  lesson: [
    ['p', 'In 1900 Rutherford, then at Montreal, found that thorium gives off a radioactive gas. He drew some into a flask and watched its power fade. In one minute it was a half, in two a quarter, in three an eighth. He had found the <b>half-life</b>, and with it a clock.'], ['p', 'The span is beyond belief. Polonium-214 has a ten-thousandth of a second. Uranium-238 has 4500 million years, the age of the Earth. No other property in physics runs over so many powers of ten.'], ['h', 'What to do'], ['p', '1. Count without a source, for a good while: the <b>background</b>.<br>2. Count with the source at regular times.<br>3. Subtract the background.<br>4. Plot ln(rate) against t. The gradient is −λ.'], ['eq', '\\t{ln }A = \\t{ln }A_{0} − λt     T_{½} = \\frac{0.693}{λ}'], ['fig', 'plot', 'The logarithm falls in a straight line.', { k: 'down', x: 't', y: 'ln A' }],
    ['ex', 'A source gives 420 counts a minute, and 6 hours later 125. The background is 20. What is the half-life?', '400 → 105 is nearly a quarter: two half-lives. So about 3 hours.'],
    ['tip', 'If a question gives a background, subtract it <b>first</b>. If you halve the raw number, everything after it is wrong.'],
    ['tip', 'From a curve, find several half-lives (900→450, 600→300, 400→200) and take the mean. Draw the lines on the graph: they carry a mark.'],
    ['p', 'Carbon-14 has 5730 years. Living things keep a fixed share of it. When they die it dwindles. By this we know when a tree was felled or a king buried.'],
    ['deep', 'The oldest rocks of the Earth, the stones of the Moon and the meteorites have all been read in this way, by several elements with different half-lives. They agree on 4.54 thousand million years. Lord Kelvin, by the cooling of the Earth, had got less than a hundredth of that. He did not know that there was a furnace inside, made of the same atoms that keep the clock.'],
  ],
  exam: [
    ['The activity of a source falls from 960 to 120 Bq in 15 minutes. What is its half-life, in minutes?', 5, 'min', '960 → 480 → 240 → 120 is three half-lives: 15 ÷ 3 = 5 min.'],
    ['With a background of 30 per minute a source gives 230. After one half-life the counter shows', ['115', '130', '100'], 1, '(230 − 30) ÷ 2 + 30 = 130.'],
    ['A half-life is 20 s. What is the decay constant, in s⁻¹?', 0.0347, 's⁻¹', '0.693 ÷ 20 = 0.0347 s⁻¹.'],
    ['An old bone has a quarter of the carbon-14 of a living one. Its age is about', ['5700 years', '11 500 years', '23 000 years'], 1, 'Two half-lives of 5730 years.'],
  ],
}),
make({
  id: 'abg', ch: 15, name: 'Alpha, beta and gamma', tag: 'Three kinds of rays. Paper stops one, tin stops another, and the third walks through walls.',
  chalk: ['α: paper', 'β: a few mm of aluminium', 'γ: thick lead, and then only some'],
  p: { s: 'a', ab: 'none', mg: 'off' }, secret: () => ({ hid: pickOne([[0, 1, 1], [1, 0, 1], [1, 1, 0]]) }), T: 2.2, go: 'Count for 10 seconds', done: 'tick', speeds: [], view: { at: [0, 0, 0.14], w: 1.05, h: 0.46, el: 21 }, ctl: [O('s', 'Source', Object.entries(SRC).map(([q, v]) => [q, v[0]])), O('ab', 'In the way', Object.entries(ABS).map(([q, v]) => [q, v[0]])), O('mg', 'Magnet', [['off', 'No'], ['on', 'Yes']])],
  read: b => { const m = mix(b), a = ABS[b.p.ab][1], g = b.p.mg === 'on' ? [0.95, 0.02, 1] : [1, 1, 1]; return { s: SRC[b.p.s][0], ab: b.p.ab === 'none' ? '–' : { paper: 'paper', al: 'aluminium', pb: 'lead' }[b.p.ab], mg: b.p.mg === 'on' ? 'magnet' : '–', C: poisson(m.reduce((q, v, i) => q + v * RATE[i] * a[i] * g[i], 0) + BG) }; }, cols: [['s', 'source'], ['ab', 'in the way'], ['mg', 'field'], ['C', 'counts', 0]], show: (b, r) => [r ? r.C : '–', 'counts in 10 s'], sp: [0.42, -0.2, 0],
  scene(k, b) {
    const x = -0.34, z = 0.13; k.box(0.08, 0.09, 0.09, 'lead', [x, 0, z]); k.cyl(0.008, 0.02, 'black', [x + 0.041, 0, z], 'x'); k.box(0.06, 0.06, z - 0.045, 'walnut', [x, 0, (z - 0.045) / 2]); const A = { paper: k.box(0.002, 0.13, 0.14, 'paper', [-0.06, 0, z]), al: k.box(0.008, 0.13, 0.14, 'alu', [-0.06, 0, z]), pb: k.box(0.035, 0.13, 0.14, 'lead', [-0.06, 0, z]) }; k.box(0.05, 0.14, 0.06, 'walnut', [-0.06, 0, 0.03]); const gm = k.group([0.2, 0, z]); k.cyl(0.026, 0.14, 'steel', [0.07, 0, 0], 'x', gm); k.cyl(0.027, 0.006, 'black', [0, 0, 0], 'x', gm); k.box(0.03, 0.04, z - 0.026, 'walnut', [0.08, 0, -(z + 0.026) / 2], gm); k.wire([[0.34, 0, z], [0.4, 0.06, 0.08], [0.42, -0.08, 0.05]], 'black', 0.004); const mg = k.group([-0.19, 0, z]); k.box(0.05, 0.07, 0.02, 'red', [0, 0, 0.055], mg); k.box(0.05, 0.07, 0.02, 'blue', [0, 0, -0.055], mg); k.box(0.04, 0.02, 0.13, 'steel', [0, 0.045, 0], mg);
    const T = k.THREE, ps = [k.many(new T.SphereGeometry(0.0065, 8, 6), '#ff5a3a', 30, { emissive: '#ff3a1a', emissiveIntensity: 1 }), k.many(new T.SphereGeometry(0.0035, 8, 6), '#4fa0ff', 30, { emissive: '#4fa0ff', emissiveIntensity: 1.4 }), k.many(new T.SphereGeometry(0.0045, 8, 6).scale(4, 0.5, 0.5), '#c98aff', 30, { emissive: '#c98aff', emissiveIntensity: 1.4 })]; let t = 0;
    return (dt = 0) => { t += dt; for (const q in A) A[q].visible = q === b.p.ab; mg.visible = b.p.mg === 'on'; const m = mix(b), ab = ABS[b.p.ab][1], show = b.running, hid = b.p.s === 'x' && !b.flags.told; ps.forEach((p, i) => { let c = 0; if (show && m[i]) for (let j = 0; j < 30; j++) { const u = (t * [0.7, 1.1, 1.5][i] + j / 30 + ((j * 0.618) % 1) * 0.03) % 1, pass = ((j * 0.754) % 1) < ab[i], d = u * 0.5; if (!pass && d > 0.24) continue; const bend = b.p.mg === 'on' && d > 0.1 ? (d - 0.1) ** 2 * [-0.25, 7, 0][i] : 0, sp = ((j * 0.414) % 1 - 0.5) * 0.04 * u, X = x + 0.04 + d; if (bend > 0.5) continue; p.put(c++, [X, bend + sp, z + ((j * 0.27) % 1 - 0.5) * 0.04 * u]); } p.done(hid ? 0 : c); }); };
  },
  steps: [
    W('Which of the three kinds of rays is stopped by a sheet of paper?', ['Alpha', 'Beta', 'Gamma'], 0, 'Alpha is the heavy one, with two charges. It tears at every atom that it passes, and is soon spent. So the strongest at tearing is the weakest at getting through.'),
    M('Take the alpha source, and count with nothing in the way, then with paper.', 'ab', 2, [{ ab: 'none' }, { ab: 'paper' }], { where: r => r.s === 'Alpha' && r.mg === '–', set: { s: 'a', mg: 'off', ab: 'none' }, lock: ['s', 'mg'], reveal: true }),
    M('Beta: with nothing, paper, and aluminium.', 'ab', 3, ['none', 'paper', 'al'].map(ab => ({ ab })), { where: r => r.s === 'Beta' && r.mg === '–', set: { s: 'b', mg: 'off', ab: 'none' }, lock: ['s', 'mg'] }),
    M('Gamma: with nothing, aluminium, and lead.', 'ab', 3, ['none', 'al', 'pb'].map(ab => ({ ab })), { where: r => r.s === 'Gamma' && r.mg === '–', set: { s: 'g', mg: 'off', ab: 'none' }, lock: ['s', 'mg'], say: 'Even 20 mm of lead stops only some. Gamma is never quite stopped, only thinned.' }),
    D('Put the magnet across a beam of beta rays.', [{ mg: 'on' }], { set: { s: 'b', ab: 'none', mg: 'on' }, lock: ['s', 'ab', 'mg'], say: 'They are swept aside and miss the counter. They are charged, and light. Alpha is hardly bent, being 7000 times heavier, and to the other side. Gamma is not bent at all.' }),
    M('The unknown source gives out <i>two</i> kinds. Test it with nothing, paper, aluminium and lead.', 'ab', 4, ['none', 'paper', 'al', 'pb'].map(ab => ({ ab })), { where: r => r.s === 'Unknown' && r.mg === '–', set: { s: 'x', ab: 'none', mg: 'off' }, lock: ['s', 'mg'] }),
    Z('Which two?', ['Beta and gamma', 'Alpha and gamma', 'Alpha and beta'], b => [[0, 1, 1], [1, 0, 1], [1, 1, 0]].findIndex(q => q.join() === b.p.hid.join()), 'Paper takes out alpha. Aluminium takes out beta. What is left is gamma.', { hint: 'Did paper make a difference? Was anything above the background of 5 left after the aluminium?' }),
  ],
  lesson: [
    ['p', 'Henri Becquerel left a uranium salt on a wrapped photographic plate in a drawer, in cloudy weather, in 1896. When he developed the plate, he found the shadow of the crystals. Something had come out of them in the dark. Marie Curie gave it a name: <i>radioactivity</i>.'], ['p', 'Rutherford wrapped uranium in foil and found two kinds of rays. He called them α and β, “for convenience”. Villard found the third.'], ['h', 'What they are'], ['p', '<b>Alpha</b>: a helium nucleus, two protons and two neutrons. Charge +2. About 5 cm of air.<br><b>Beta</b>: a fast electron, made in the nucleus as a neutron turns into a proton. Charge −1. About a metre of air.<br><b>Gamma</b>: a photon of very short wavelength. No charge. It has no limit in air.'], ['h', 'What they do to the nucleus'], ['eq', '^{238}_{92}U → ^{234}_{90}Th + ^{4}_{2}α'], ['eq', '^{14}_{6}C → ^{14}_{7}N + ^{0}_{−1}β'],
    ['ex', 'Radium-226, Z = 88, gives out an alpha. What is left?', 'Mass 222, Z = 86: radon.'],
    ['tip', 'In every nuclear equation the top numbers add up on both sides, and so do the bottom numbers. Check both. That is the whole art.'],
    ['h', 'Danger'], ['p', 'Outside the body alpha is harmless: your dead skin stops it. Swallowed or breathed in, it is the worst of the three. Gamma is the danger from outside. Be <b>quick</b>, stay <b>far</b>, and put something <b>heavy</b> between.'],
    ['tip', 'Smoke alarms use alpha: smoke stops it. Mills gauge the thickness of paper with beta. Hospitals kill germs and tumours with gamma. Give the <b>reason</b>, from what each can pass through.'],
    ['deep', 'Where did the energy go? Beta particles from one isotope come out with <i>any</i> energy up to a maximum, as if some were lost. Bohr was ready to give up the conservation of energy. In 1930 Wolfgang Pauli proposed instead a ghost, without charge and almost without mass, that carries off the rest. “I have done a terrible thing,” he said. “I have invented a particle that cannot be detected.” It took twenty-six years. It is the neutrino, and a hundred million million of them have passed through you while you read this.'],
  ],
  exam: [
    ['Which radiation is stopped by a few millimetres of aluminium but not by paper?', ['Alpha', 'Beta', 'Gamma'], 1, 'Alpha stops in paper, and gamma goes on.'],
    ['Uranium-238 (Z = 92) gives out an alpha particle. What is the mass number of what is left?', 234, '', '238 − 4 = 234.'],
    ['In beta decay the proton number', ['falls by 2', 'rises by 1', 'does not change'], 1, 'A neutron becomes a proton.'],
    ['Which is most dangerous inside the body?', ['Alpha', 'Beta', 'Gamma'], 0, 'It ionises most strongly, in a very small space.'],
  ],
}),
make({
  id: 'gammaisl', ch: 15, name: 'Inverse square law for gamma rays', tag: 'The cheapest protection against radiation is a step backwards.',
  chalk: ['C ∝ 1 / d²', 'subtract the background', 'distance protects'],
  p: { d: 20 }, secret: () => ({ A: rnd(0.8, 1.25, 0.01) }), T: 3, go: 'Count for one minute', done: 'tick', speeds: [1, 4], view: { at: [0, 0, 0.12], w: 1.2, h: 0.4, el: 16 }, ctl: [S('d', 'Source to counter', 'cm', 5, 60, 5)],
  read: b => ({ d: b.p.d, C: poisson(GI(b)) }), cols: [['d', 'd / cm', 0], ['C', 'counts in 60 s', 0]], show: (b, r) => [r ? r.C : b.running ? Math.round(GI(b) * Math.min(1, b.sim.time / 3)) : 0, 'counts'], sp: [0.44, -0.2, 0],
  scene(k, b) {
    k.rail(1.0, -0.5); const x = -0.4, z = 0.12; k.box(0.05, 0.06, 0.06, 'lead', [x - 0.02, 0, z]); k.cyl(0.006, 0.01, k.lit('#c98aff', 1.5), [x + 0.008, 0, z], 'x'); k.box(0.03, 0.04, z - 0.03, 'walnut', [x - 0.02, 0, (z - 0.03) / 2]); const gm = k.group(); k.cyl(0.024, 0.12, 'steel', [0.06, 0, z], 'x', gm); k.cyl(0.025, 0.005, 'black', [0, 0, z], 'x', gm); k.box(0.03, 0.04, z - 0.024, 'walnut', [0.06, 0, (z - 0.024) / 2], gm); const w = k.rope(0.003, 'black'), ph = k.many(new k.THREE.SphereGeometry(0.004, 8, 6), '#c98aff', 90, { emissive: '#c98aff', emissiveIntensity: 1.5 }); let t = 0;
    return (dt = 0) => { t += dt; const D = b.p.d / 100; gm.position.x = x + 0.01 + D; w.set([x + 0.13 + D, 0, z], [0.42, -0.14, 0.05]); let m = 0; if (b.running) for (let i = 0; i < 90; i++) { const u = (t * 1.3 + i * 0.618) % 1 * 0.75, c = 1 - ((i + 0.5) / 90) * 0.5, a = i * 2.4, s = Math.sqrt(1 - c * c), hit = Math.hypot(s / c * D) < 0.024 && u * c > D; if (hit) continue; ph.put(m++, [x + 0.01 + u * c, u * s * Math.cos(a), z + u * s * Math.sin(a)]); } ph.done(m); };
  },
  steps: [
    W('A gamma source gives 1600 counts a minute at 10 cm. You move back to 40 cm. The counter now shows about', ['400', '100', '800'], 1, 'Four times as far, a sixteenth of the rays. No shield is as cheap.'),
    M('Count for a minute at six distances. The background is 25 a minute.', 'd', 6, [5, 10, 15, 20, 30, 50].map(d => ({ d })), { gap: 4, reveal: true }),
    F('Subtract the background of 25, and plot the rest against 1/d².', ['1/d² / m⁻²', r => 1e4 / r.d ** 2], ['C − 25', r => Math.max(0, r.C - 25)], true, 'm²', {}),
    Q('Use your gradient. How many counts a minute, above background, would there be at 1.0 m?', 'C', '', b => b.fit.m, b => `gradient ÷ 1.0² = ${b.fit.m.toFixed(1)} counts a minute`, 'No more than the background itself.', { truth: b => 16 * b.p.A, tt: 1.2, tol: 0.05 }),
    Q('A worker may stay 10 minutes at 1.0 m from a source. How many minutes at 3.0 m for the same dose?', 't', 'min', () => 90, () => '10 × 3.0² = 90 min', ''),
    Z('One reading of 400 counts has a random error of about', ['4', '20', '100'], 1, '√400 = 20, or 5%. For 1% you would need 10 000 counts. So at large distances count for longer.', { hint: 'The scatter of random counts is about the square root of the number.' }),
  ],
  lesson: [
    ['p', 'Gamma rays are light. They have a hundred thousand times the energy of the light by which you read, but they obey the same geometry.'], ['eq', 'I = \\frac{I_{0}}{4πr^{2}}'], ['fig', 'sun', 'The same rays, spread over a larger sphere.', {}], ['p', 'They go straight, in every direction, and air hardly stops them. So twice as far means a quarter. Alpha and beta do <i>not</i> obey it well, since the air soaks them up as well.'],
    ['ex', 'The net count is 900 at 20 cm. What is it at 60 cm?', 'Three times as far: $900 ÷ 9 = 100$.'],
    ['h', 'Two traps'], ['p', '<b>The background.</b> Subtract it from every reading before you do anything else.'], ['p', '<b>The true distance.</b> The rays are not caught at the window of the counter but somewhere inside. If your line misses the origin, that is the likely reason. Plot $1/\\sqrt{C}$ against d: that is a straight line too, and where it cuts the axis is the hidden distance.'],
    ['h', 'Counting and chance'], ['p', 'If you count N events, the uncertainty is about $\\sqrt{N}$. The more you count, the smaller it is as a <i>fraction</i>.'], ['eq', '\\frac{ΔN}{N} = \\frac{1}{\\sqrt{N}}'],
    ['tip', 'Radiation safety in three words: <b>time, distance, shielding</b>. Hold the source in long tongs, pointing away, and put it back in its lead box as soon as you have done.'],
    ['p', 'In absorbers it is otherwise. Each centimetre of lead takes away the same <i>fraction</i>. That is an exponential, and has a half-thickness: about 1 cm for the gammas of cobalt-60.'],
    ['deep', 'In 1967 American satellites, set to watch for secret bomb tests, saw flashes of gamma rays. They came not from the Earth but from the sky. They were kept secret for six years. We now know that they are dying stars and colliding ones, thousands of millions of light-years off. If one of them, after such a journey under the inverse square law, still trips a counter, think what it must have been close by.'],
  ],
  exam: [
    ['A net count of 720 at 10 cm becomes what at 30 cm?', 80, '', '720 ÷ 9 = 80.'],
    ['1600 counts are recorded. What is the uncertainty, about, in counts?', 40, '', '√1600 = 40.'],
    ['The inverse square law holds best for gamma in air because gamma', ['is charged', 'is hardly absorbed by air', 'is slow'], 1, 'Only the spreading matters.'],
    ['To cut the dose from a small source to a quarter, stand', ['twice as far away', 'four times as far away', 'sixteen times as far away'], 0, '1 ÷ 2² = 1/4.'],
  ],
}),
make({
  id: 'background', ch: 15, name: 'Background radiation', tag: 'Switch on a counter in an empty room. It clicks.',
  chalk: ['it is always there', 'scatter ≈ √N', 'mostly radon'],
  p: { at: 'lab' }, T: 1.6, go: 'Count for one minute', done: 'tick', snd: 'tick', speeds: [1, 4], view: { at: [0, 0.06, 0.18], w: 1.05, h: 0.5, el: 12 }, ctl: [O('at', 'Where', Object.entries(PLACE).map(([q, v]) => [q, v[0]]))],
  read: b => ({ at: PLACE[b.p.at][0], i: b.rows.filter(r => r.at === PLACE[b.p.at][0]).length + 1, C: poisson(PLACE[b.p.at][1]) }), cols: [['at', 'place'], ['i', 'try', 0], ['C', 'counts a minute', 0]], show: (b, r) => [r ? r.C : b.running ? Math.round(PLACE[b.p.at][1] * Math.min(1, b.sim.time / 1.6)) : 0, 'counts'], sp: [0.42, -0.2, 0],
  scene(k, b) {
    const x = -0.26; k.rbox(0.16, 0.1, 0.12, 'green', [x, 0.02, 0.06]); k.cyl(0.03, 0.004, 'paper', [x - 0.03, -0.031, 0.07], 'y'); k.cyl(0.014, 0.012, 'black', [x + 0.045, -0.034, 0.07], 'y'); k.box(0.1, 0.012, 0.012, 'steel', [x, 0.02, 0.15]); k.cyl(0.018, 0.14, 'steel', [x - 0.02, -0.12, 0.02], 'x'); k.wire([[x + 0.05, -0.12, 0.02], [x + 0.11, -0.08, 0.02], [x + 0.08, 0.02, 0.04]], 'black', 0.004); const tr = k.trace([0.14, 0.2, 0.02], 0.5, 0.36, ['counts in one minute', 48, 8], ['how often', 10, 2]); const rays = Array.from({ length: 10 }, () => ({ r: k.ray('#a8ffb8', 0.0014), t: 9 })); let t = 0;
    return (dt = 0) => { t += dt; const rate = PLACE[b.p.at][1]; if (b.running && Math.random() < Math.min(0.9, rate / 60 * dt * 14)) { const q = rays.find(o => o.t > 0.25); if (q) { q.t = 0; const a = Math.random() * 6.28; q.a = [x + Math.cos(a) * 0.5, -0.12 + Math.sin(a) * 0.35, 0.1 + Math.random() * 0.5]; b.sound('tick', 0.3); } } rays.forEach(q => { q.t += dt; if (q.t > 0.25) return q.r.hide(); q.r.set(q.a, [x - 0.02, -0.12, 0.02]); q.r.alpha(1 - q.t * 4); });
      const L = b.rows.filter(r => r.at === 'Laboratory').map(r => r.C), bins = {}; L.forEach(c => { const q = Math.min(47, Math.floor(c / 4) * 4); bins[q] = (bins[q] || 0) + 1; }); tr.draw(L.length + b.p.at, [], (c, X, Y) => { for (const q in bins) { c.fillStyle = '#c8702a'; c.fillRect(X(+q) + 2, Y(Math.min(10, bins[q])), X(4) - X(0) - 4, Y(0) - Y(Math.min(10, bins[q]))); c.strokeStyle = '#2a1a0e'; c.lineWidth = 2; c.strokeRect(X(+q) + 2, Y(Math.min(10, bins[q])), X(4) - X(0) - 4, Y(0) - Y(Math.min(10, bins[q]))); } if (L.length) { const m = mean(L); c.strokeStyle = '#2f62b5'; c.lineWidth = 4; c.setLineDash([8, 6]); c.beginPath(); c.moveTo(X(m), Y(10)); c.lineTo(X(m), Y(0)); c.stroke(); c.setLineDash([]); k.text(c, 'mean', X(m), Y(10) - 6, 22, '#2f62b5'); } }); };
  },
  steps: [
    W('There is no radioactive source in the room. You switch on the Geiger counter. In a minute it gives', ['nothing', 'some twenty or thirty clicks', 'thousands of clicks'], 1, 'The rocks, the bricks, the air, the stars, and you yourself. You are giving out about 8000 rays each second.'),
    M('Count for one minute in the laboratory, twelve times over.', 'i', 12, Array(12).fill({}), { where: r => r.at === 'Laboratory', set: { at: 'lab' }, lock: ['at'], reveal: true, hint: 'Use 4×. Watch how the bars pile up.' }),
    Q('What is the mean, in counts a minute?', 'mean', '', b => mean(b.rows.filter(r => r.at === 'Laboratory').map(r => r.C)), b => { const L = b.rows.filter(r => r.at === 'Laboratory').map(r => r.C); return `${L.reduce((s, v) => s + v, 0)} ÷ ${L.length} = ${mean(L).toFixed(1)}`; }, '', { truth: 24, tt: 6 }),
    Z('Your numbers differ, though nothing has changed. By how much do they usually stray from the mean?', ['Not more than 1', 'About 5, the square root of the mean', 'About 24'], 1, 'About two in three lie within √N of the mean. This is the mark of chance. Not a fault in the counter.', { hint: 'Look at the width of the heap of bars.' }),
    M('Now visit the other three places.', 'at', 4, ['cellar', 'plane', 'mine'].map(at => ({ at })), {}),
    Z('Why is it so high in the aeroplane?', ['The engines are radioactive', 'There is less air above to stop rays from space', 'It is colder'], 1, 'At 11 km you have three quarters of the air below you. A flight across the Atlantic gives about as much as one chest X-ray.', { hint: 'What lies between you and the stars?' }),
    Q('A year of natural background gives you 2.7 mSv. A dental X-ray gives 0.005 mSv. How many of those make a year of background?', 'N', '', () => 540, () => '2.7 ÷ 0.005 = 540', 'About half of that background is radon, seeping from the ground into cellars.'),
  ],
  lesson: [
    ['p', 'You have never spent a second of your life without radiation. Nor had your grandmother, nor the first fish. Life grew up in it, and knows how to mend most of what it does.'], ['h', 'Where it comes from'], ['p', '<b>Radon</b> gas from the ground: about a half.<br><b>Rocks and buildings</b>, granite above all: a seventh.<br><b>Medicine</b>: a seventh.<br><b>Food and drink</b>, chiefly potassium-40: a tenth.<br><b>Cosmic rays</b>: a tenth.<br>Power stations and bomb tests: less than a hundredth.'], ['h', 'Dose'], ['p', 'The <b>sievert</b> measures harm to the body. In a year you receive 2 to 3 <i>thousandths</i> of one. One sievert at once makes you ill. Five kill.'], ['fig', 'plot', 'Many equal counts pile up in a heap about the mean.', { k: 'hump', x: 'count', y: 'how often' }],
    ['h', 'Random, but reliable'], ['p', 'No one can say when the next click will come. Yet in an hour there will be nearly 1440. The scatter of a count N is about $\\sqrt{N}$.'],
    ['ex', 'You count 900 in ten minutes. What is the rate and its uncertainty?', '900 ± 30 in ten minutes, so 90 ± 3 a minute.'],
    ['tip', 'To get a better background, count for a <b>long</b> time. One count of ten minutes is as good as ten of one minute.'],
    ['tip', 'Every experiment with a source begins with a measured background, and every reading has it taken away. Write that in the first line of your method.'],
    ['p', 'The salt mine is so quiet because salt holds little uranium, and hundreds of metres of rock hold off the sky. The most delicate experiments in physics are done down there.'],
    ['deep', 'One of the quietest metals is steel made before July 1945. Since the first atomic bombs all new steel has breathed in a trace of their dust. So for sensitive counters men cut plates from the German fleet that was sunk at Scapa Flow in 1919. The sea had kept it clean.'],
  ],
  exam: [
    ['The largest part of background radiation comes from', ['nuclear power', 'radon gas', 'mobile telephones'], 1, 'About a half.'],
    ['400 counts are recorded in a minute. The uncertainty is about how many counts?', 20, '', '√400 = 20.'],
    ['A counter shows 170 a minute with a source and 20 without it. What is the rate due to the source, per minute?', 150, '', '170 − 20 = 150.'],
    ['Background is higher in an aeroplane because of', ['cosmic rays', 'radon', 'the jet fuel'], 0, 'Less air stands above to absorb them.'],
  ],
}),
make({
  id: 'cloud', ch: 15, name: 'The cloud chamber', tag: 'See the path of a single atom, written in mist.',
  chalk: ['α: short and fat', 'β: thin and wandering', 'a track = a string of drops'],
  p: { s: 'a', B: 'off' }, secret: () => ({ E: rnd(4.6, 7.6, 0.1) }), T: 3, go: 'Open the shutter', done: 'tick', speeds: [0.25, 1], view: { at: [0, 0.02, 0.05], w: 0.95, h: 0.5, el: 52, az: 0 }, ctl: [O('s', 'Look for', [['a', 'Alpha source'], ['b', 'Beta source'], ['mu', 'Cosmic rays'], ['x', 'New alpha source']]), O('B', 'Magnet', [['off', 'Off'], ['on', 'On']])],
  read: b => { const s = b.p.s, al = s === 'a' || s === 'x'; return { s: { a: 'alpha', b: 'beta', mu: 'cosmic', x: 'new alpha' }[s], B: b.p.B === 'on' ? 'on' : '–', look: { a: 'short, thick, straight', x: 'short, thick, straight', b: b.p.B === 'on' ? 'thin, curled up' : 'thin, crooked', mu: b.p.B === 'on' ? 'thin, slightly bent' : 'thin, dead straight' }[s], L: al ? n(CR(s === 'x' ? b.p.E : 5.49), 0.04, 2) : '> 15' }; }, cols: [['s', 'source'], ['B', 'magnet'], ['look', 'tracks'], ['L', 'length / cm', 2]], show: (b, r) => [r ? (typeof r.L === 'number' ? r.L.toFixed(2) : 'long') : '–', 'centimetres'], sp: [0.4, -0.16, 0],
  scene(k, b) {
    const c = [-0.06, 0.02], R = 0.2; k.cyl(R + 0.02, 0.03, 'black', [...c, 0.015]); k.cyl(R + 0.012, 0.07, k.paint('#dfeef2', { transparent: true, opacity: 0.12, depthWrite: false, side: 2 }), [...c, 0.065]).renderOrder = 4; k.add(new k.THREE.TorusGeometry(R + 0.012, 0.005, 8, 64), k.m('brass').clone(), [...c, 0.1]); k.cyl(0.004, 0.05, 'steel', [c[0] - R * 0.8, c[1], 0.055]); const mg = k.add(new k.THREE.TorusGeometry(R + 0.045, 0.014, 10, 64), k.m('copper').clone(), [...c, 0.02]); for (let i = 0; i < 12; i++) { const a = i * 0.5236, w = k.box(0.05, 0.03, 0.016, 'white', [c[0] + Math.cos(a) * (R + 0.08), c[1] + Math.sin(a) * (R + 0.08), 0.008]); w.rotation.z = a; }
    const N = 2600, dr = k.many(new k.THREE.SphereGeometry(0.0013, 5, 4), '#f2f8ff', N, { emissive: '#dfeaff', emissiveIntensity: 0.8 }), P = Array.from({ length: N }, () => null); let head = 0, t = 0, next = 0; const g = () => (Math.random() + Math.random() + Math.random() - 1.5) * 0.9;
    const put = (x, y, z, fat) => { if (Math.hypot(x - c[0], y - c[1]) > R) return false; P[head] = { x: x + g() * fat, y: y + g() * fat, z: z + g() * fat * 0.6, t: 0 }; head = (head + 1) % N; return true; };
    const track = s => { const B = b.p.B === 'on'; if (s === 'a' || s === 'x') { const a = (Math.random() - 0.5) * 2.2, L = CR(s === 'x' ? b.p.E : 5.49) / 100 * 2, x0 = c[0] - R * 0.8, m = Math.round(L * 1900); for (let i = 0; i < m; i++) { const d = i / m * L; put(x0 + Math.cos(a) * d, c[1] + Math.sin(a) * d, 0.05, 0.0024 + 0.0012 * i / m); } } else if (s === 'b') { let a = (Math.random() - 0.5) * 1.6, x = c[0] - R * 0.8, y = c[1]; for (let i = 0; i < 340; i++) { a += B ? 0.032 : g() * 0.09; x += Math.cos(a) * 0.0024; y += Math.sin(a) * 0.0024; if (Math.random() < 0.4 && !put(x, y, 0.05, 0.0009)) break; } } else { let a = Math.random() * 6.28, q = (Math.random() - 0.5) * 0.3, x = c[0] - Math.cos(a) * R * 0.98 - Math.sin(a) * q, y = c[1] - Math.sin(a) * R * 0.98 + Math.cos(a) * q; for (let i = 0; i < 260; i++) { if (B) a += 0.0016; x += Math.cos(a) * 0.0017; y += Math.sin(a) * 0.0017; if (Math.random() < 0.6) put(x, y, 0.05, 0.0008); } } };
    return (dt = 0) => { t += dt; mg.visible = b.p.B === 'on'; next -= dt * (b.running ? 3 : 1); if (next < 0) { track(b.p.s); if (Math.random() < 0.08) track('mu'); next = (b.p.s === 'mu' ? 1.3 : 0.5) * (0.6 + Math.random()); } let m = 0; for (const p of P) { if (!p) continue; p.t += dt; const u = p.t / 2.6; if (u > 1) continue; dr.put(m++, [p.x, p.y, p.z - p.t * 0.012], 0, Math.min(1, p.t * 6) * (1 - u * u)); } dr.done(m); };
  },
  steps: [
    W('An alpha particle and a beta particle fly through cold mist. The <i>thicker</i> track belongs to', ['the alpha', 'the beta', 'neither'], 0, 'The alpha is slow and doubly charged, and tears apart thousands of molecules in each millimetre. Each broken one gathers a droplet.'),
    M('Watch the alpha source, the beta source, and the chamber with no source.', 's', 3, ['a', 'b', 'mu'].map(s => ({ s })), { where: r => r.B === '–', set: { B: 'off' }, lock: ['B'], reveal: true }),
    Z('Why are the beta tracks crooked?', ['Beta particles are light, and every electron they meet knocks them about', 'They are magnetic', 'The mist is moving'], 0, 'A bullet goes straight through a crowd. A ping-pong ball does not.', { hint: 'Compare the mass of a beta with that of the electrons it hits.' }),
    D('Switch on the magnet and look at the beta tracks again.', [{ s: 'b', B: 'on' }], { set: { s: 'b', B: 'on' }, lock: ['s', 'B'], say: 'They curl into circles. In 1932 Carl Anderson photographed a track of just this kind that curled the <i>wrong</i> way. He had found antimatter.' }),
    D('Now a new alpha source. Measure its tracks.', [{ s: 'x', B: 'off' }], { set: { s: 'x', B: 'off' }, lock: ['s', 'B'] }),
    Q('In air an alpha of energy E (in MeV) goes about 0.31 E^1.5 centimetres. What is the energy of these, in MeV?', 'E', 'MeV', b => (last(b).L / 0.31) ** (2 / 3), b => `E = (${last(b).L} ÷ 0.31)^(2/3) = ${((last(b).L / 0.31) ** (2 / 3)).toFixed(2)} MeV`, 'All the tracks have the same length. So all the alphas from one kind of nucleus start with the same energy.', { truth: b => b.p.E, tt: 0.12 }),
    Q('An alpha of 5.5 MeV spends about 34 eV on each pair of ions. How many pairs does it make, in thousands?', 'N', 'thousand', () => 161.8, () => '5.5 × 10⁶ ÷ 34 = 162 × 10³, or 162 thousand', 'In four centimetres. No wonder its path is thick.'),
  ],
  lesson: [
    ['p', 'Charles Wilson loved the clouds on the top of Ben Nevis, where he had worked one autumn: the glory round his own shadow, the sea of mist. He went back to Cambridge and tried to make a cloud in a glass jar. He got more than he had wished for.'], ['h', 'How it works'], ['p', 'Air that is over-full of vapour <i>wants</i> to form drops, but needs something to form them on. Dust will do. So will <b>ions</b>. A charged particle leaves a trail of ions behind it, and in a moment a line of tiny drops shows where it went, as a jet leaves a trail in a blue sky.'], ['p', 'Our chamber has a floor cooled with dry ice to −78 °C, and alcohol soaking a felt at the top. Just over the floor lies a thin layer, always ready.'],
    ['h', 'Reading the tracks'], ['p', '<b>Alpha</b>: thick, straight, all of one length.<br><b>Beta</b>: thin, crooked.<br><b>Gamma</b>: no track of its own, only the electrons it knocks loose here and there.<br><b>Muons</b> from the sky: thin and perfectly straight, right across.'], ['fig', 'circle', 'In a magnetic field a charged particle goes in a circle.', { f: 'Bqv' }], ['eq', 'r = \\frac{mv}{Bq}'],
    ['ex', 'Which curls more tightly in a magnet: a slow electron or a fast one?', 'The slow one: r is proportional to its momentum.'],
    ['tip', 'The track is not the particle. It is the drops on the ions that the particle left. Neutral particles leave none.'],
    ['p', 'As it slows down a particle ionises more. So an alpha’s track is thickest just before it ends.'],
    ['deep', 'Wilson’s chamber showed the positron, the muon and the first strange particles. In 1952 Donald Glaser used overheated liquid in place of cold vapour, and got bubbles instead of drops. It is told that he got the idea from a glass of beer. He denied it, but admitted to having tried beer.'],
  ],
  exam: [
    ['Alpha tracks are thick because alphas', ['are large', 'ionise strongly', 'are fast'], 1, 'Many ions, many droplets.'],
    ['A particle that leaves no track is probably', ['neutral', 'heavy', 'slow'], 0, 'It makes no ions of its own.'],
    ['In the same magnetic field, a particle with twice the momentum has a circle of', ['half the radius', 'the same radius', 'twice the radius'], 2, 'r = mv ÷ Bq.'],
    ['An alpha loses 34 eV for each ion pair and makes 150 000 pairs. What was its energy, in MeV?', 5.1, 'MeV', '34 × 150 000 = 5.1 × 10⁶ eV = 5.1 MeV.'],
  ],
}),
make({
  id: 'ediffraction', ch: 15, name: 'Electron diffraction', tag: 'The father showed that the electron is a particle. The son showed that it is a wave. Both got the Nobel Prize.',
  chalk: ['λ = h / mv', 'more volts: shorter wave', 'rings = interference'],
  p: { V: 3, d: 'in' }, secret: () => ({ dd: rnd(0.115, 0.215, 0.001) }), T: 0, go: 'Measure the ring', view: { at: [0, 0.04, 0.18], w: 1.0, h: 0.46, el: 10 }, ctl: [S('V', 'Voltage', 'kV', 1.5, 5, 0.5, 1), O('d', 'Ring', [['in', 'Inner'], ['out', 'Outer'], ['x', 'Unknown crystal']])], change: still,
  read: b => ({ d: { in: 'inner', out: 'outer', x: 'unknown' }[b.p.d], V: b.p.V, D: n(ring(b.p.V, ED(b)), 0.12, 1) }), cols: [['d', 'ring'], ['V', 'V / kV', 1], ['D', 'diameter / mm', 1]], show: (b, r) => [r.D.toFixed(1), 'mm across'], sp: [0.42, -0.2, 0],
  scene(k, b) {
    const x = -0.26, z = 0.19; const bl = k.sph(0.13, k.paint('#dfeef2', { transparent: true, opacity: 0.13, roughness: 0.02, depthWrite: false }), [x + 0.05, 0.04, z]); bl.renderOrder = 4; k.cyl(0.026, 0.16, k.paint('#dfeef2', { transparent: true, opacity: 0.25, depthWrite: false }), [x - 0.12, 0.04, z], 'x'); k.cyl(0.012, 0.05, 'steel', [x - 0.13, 0.04, z], 'x'); k.sph(0.005, k.lit('#ff8a2a', 2), [x - 0.16, 0.04, z]); const foil = k.cyl(0.013, 0.002, k.paint('#3a3a3c', { metalness: 0.4 }), [x - 0.045, 0.04, z], 'x'); k.box(0.16, 0.1, 0.02, 'walnut', [x, 0.04, 0.01]); k.box(0.02, 0.05, 0.05, 'walnut', [x + 0.05, 0.04, 0.04]); k.cyl(0.018, 0.04, 'black', [x - 0.2, 0.04, z], 'x'); const beam = k.ray('#7affc0', 0.0016), cone = [0, 1].map(() => k.line(65, '#7affc0')); const pan = k.panel([0.14, 0.12, 0.05], 0.32, 0.32, { px: 640, frame: 'black' });
    return () => { const V = b.p.V, xs = b.p.d === 'x', ds = xs ? [b.p.dd] : [0.213, 0.123]; beam.set([x - 0.155, 0.04, z], [x + 0.178, 0.04, z]); beam.alpha(0.5); cone.forEach((l, j) => { const D = ds[j]; l.mesh.visible = !!D; if (!D) return; const r = ring(V, D) / 2000, X = x + 0.05 + Math.sqrt(0.13 ** 2 - r * r); l.set(u => [X, 0.04 + Math.cos(u * 2 * Math.PI) * r, z + Math.sin(u * 2 * Math.PI) * r]); });
      pan.draw([V, b.p.d].join(), (c, W, H) => { c.fillStyle = '#04120c'; c.fillRect(0, 0, W, H); const s = W / 110, cx = W / 2, cy = H / 2, G = c.createRadialGradient(cx, cy, 0, cx, cy, 34); G.addColorStop(0, '#eafff4'); G.addColorStop(1, 'rgba(80,255,170,0)'); c.fillStyle = G; c.fillRect(0, 0, W, H); ds.forEach((D, i) => { const r = ring(V, D) / 2 * s, on = xs || (b.p.d === 'in') === (i === 0); for (const [w, a] of [[26, 0.1], [14, 0.2], [6, on ? 0.8 : 0.45]]) { c.strokeStyle = `rgba(110,255,180,${a})`; c.lineWidth = w; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke(); } if (on) { c.strokeStyle = '#ffd34a'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx - r, cy); c.lineTo(cx + r, cy); c.stroke(); } }); c.fillStyle = '#d8ccaa'; for (let i = -50; i <= 50; i += 10) c.fillRect(cx + i * s - 1, H - 22, 2, 14); k.text(c, '10 mm marks', W / 2, H - 30, 22, '#d8ccaa'); }); };
  },
  steps: [
    W('A beam of electrons goes through a thin film of graphite and falls on a glowing screen. If electrons were only small balls you would see a blur. You see', ['a blur', 'sharp rings', 'a picture of the atoms'], 1, 'Rings, as light makes through a fine mesh. There is no way out: electrons interfere. They are waves.'),
    M('Measure the inner ring at five voltages.', 'V', 5, [1.5, 2, 3, 4, 5].map(V => ({ V })), { where: r => r.d === 'inner', set: { d: 'in' }, lock: ['d'], reveal: true }),
    Z('As the voltage rose, the rings', ['grew', 'shrank'], 1, 'Faster electrons, more momentum, shorter waves, smaller angles.', { hint: 'Look at your table.' }),
    F('De Broglie says that λ is proportional to 1/√V. The ring should be too.', ['1/√V / kV⁻½', r => 1 / Math.sqrt(r.V)], ['D / mm', r => r.D], true, 'mm kV½', { where: r => r.d === 'inner', say: 'Straight, and through the origin.' }),
    Q('What is the wavelength of electrons at 4.0 kV? λ = 1.226 ÷ √V nm, with V in volts. Answer in picometres (1000 pm = 1 nm).', 'λ', 'pm', () => 19.4, () => '1.226 ÷ √4000 = 1.226 ÷ 63.2 = 0.0194 nm = 19.4 pm', 'Twenty-five thousand times shorter than green light. That is why an electron microscope can see an atom.'),
    D('Now the unknown crystal, at 3.0 kV.', [{}], { set: { d: 'x', V: 3 }, lock: ['d', 'V'] }),
    Q('The tube is 135 mm long, and d = 2 × 135 × λ ÷ D, with λ = 0.0224 nm at 3 kV. How far apart are the layers of its atoms, in nm?', 'd', 'nm', b => 270 * 0.02236 / last(b).D, b => `d = 270 × 0.0224 ÷ ${last(b).D} = ${(270 * 0.02236 / last(b).D).toFixed(3)} nm`, 'You have just measured the space between atoms, with a ruler on a screen.', { truth: b => b.p.dd, tt: 0.004, tol: 0.035 }),
  ],
  lesson: [
    ['p', 'In 1923 a French prince, Louis de Broglie, had an idea of childlike simplicity. Light, which is a wave, sometimes behaves as particles. Then should not particles sometimes behave as waves? He wrote it in his doctoral thesis. The examiners did not know what to make of it, and sent it to Einstein. “He has lifted a corner of the great veil,” said Einstein.'], ['eq', 'λ = \\frac{h}{p} = \\frac{h}{mv}'], ['p', 'Four years later Davisson and Germer in New York, and George Thomson in Aberdeen, saw the rings. He was the son of J. J. Thomson.'], ['h', 'From volts to wavelength'], ['p', 'A voltage V gives $\\frac{1}{2}mv^{2} = eV$, so $p = \\sqrt{2meV}$ and'], ['eq', 'λ = \\frac{h}{\\sqrt{2meV}} = \\frac{1.23\\t{ nm}}{\\sqrt{V}}'],
    ['h', 'Why rings?'], ['p', 'In graphite the atoms lie in regular layers, which act as a grating. The film is made of thousands of tiny crystals turned every way. So each spot is smeared into a circle. Two rings mean two different spacings of layers.'], ['fig', 'circle', 'Each spacing gives one ring.', {}],
    ['ex', 'What is the wavelength of a 0.15 kg cricket ball at 30 m/s?', '$6.6 × 10^{−34} ÷ 4.5 = 1.5 × 10^{−34}$ m. That is why no one has seen a ball diffract at a gate.'],
    ['tip', 'Higher voltage → greater momentum → <b>shorter</b> wavelength → <b>smaller</b> rings. Give the whole chain.'],
    ['tip', 'Electron diffraction is evidence for <b>waves</b>. The photoelectric effect is evidence for <b>particles</b>. Never mix up the two.'],
    ['deep', 'What is waving? Not the electron’s stuff, smeared out in space: it always arrives whole, at one point. Max Born said it in a footnote: the wave gives the <i>chance</i> of finding it there. Molecules of two thousand atoms have now been made to interfere. Somewhere between them and a cat the strangeness disappears from view, and nobody can yet say exactly where or why.'],
  ],
  exam: [
    ['What is the wavelength of electrons sped up by 100 V, in nm?', 0.1226, 'nm', '1.226 ÷ √100 = 0.123 nm.'],
    ['Electron diffraction shows that electrons', ['are particles', 'have wave properties', 'have no mass'], 1, 'Only waves interfere.'],
    ['If the accelerating voltage is raised, the rings', ['get larger', 'get smaller', 'vanish'], 1, 'The wavelength is shorter.'],
    ['A particle’s momentum is 3.3 × 10⁻²⁴ kg m/s. What is its wavelength, in units of 10⁻¹⁰ m?', 2, '× 10⁻¹⁰ m', '6.63 × 10⁻³⁴ ÷ 3.3 × 10⁻²⁴ = 2.0 × 10⁻¹⁰ m.'],
  ],
}),
];
const KN = { 1: 'six', 2: '5 or 6', 3: 'even' };
function HL(b, t) { return (b.p.s === 'none' ? 0 : 78 * Math.exp(-Math.LN2 * t / (b.p.s === 'x' ? b.p.T : 70))) + 0.5; }
function GI(b) { return 16 * b.p.A / (b.p.d / 100) ** 2 + 25; }
function CR(E) { return 0.31 * E ** 1.5; }
function ED(b) { return { in: 0.213, out: 0.123, x: b.p.dd }[b.p.d]; }
