// Chapter 13, second part. Batteries, power, and circuits that change with time
import { make, S, O, W, M, F, P, Q, D, X, Z, n, rad, round, rnd, pickOne, clamp, last } from '../make.js';
import { testbed, loop, flow, bulb, leads, VIEW } from './elec.js';
import { still } from './light.js';

const APP = { kettle: ['Kettle', 2200, '#b8bcc0'], heater: ['Fan heater', 1500, '#8a3a2a'], tv: ['Television', 90, '#20242a'], fil: ['Filament lamp', 60, '#ffe9b0'], led: ['LED lamp', 8, '#f4f8ff'], fridge: ['Refrigerator', 120, '#e8ecee'] };
const PLATE = { zn: ['Zinc', -0.76, '#9aa8b2'], mg: ['Magnesium', -1.66, '#cfd4d6'], fe: ['Iron nail', -0.36, '#5a5a5e'], cu: ['Copper', 0.0, '#c8713a'] };   // measured in lemon juice against copper
const lemon = p => ({ E: Math.abs(PLATE[p][1]) * 1.0 + (p === 'zn' ? 0.16 : 0), r: 1100 });
const LED = { E: 1.7, r: 50 };
// a small solar panel: photocurrent IL, two cells' worth of diode, solved for a load
const solar = (R, E, th) => { const IL = 0.6 * E / 1000 * Math.max(0, Math.cos(th * rad)); let lo = 0, hi = 3; for (let i = 0; i < 50; i++) { const V = (lo + hi) / 2, I = IL - 1e-9 * (Math.exp(V / 0.1105) - 1); if (I * R > V) lo = V; else hi = V; } return [lo, lo / R]; };

export default [
make({
  id: 'emf', ch: 13, name: 'EMF and internal resistance', tag: 'Why does a car’s headlamp dim when you turn the key?',
  chalk: ['V = E − I r', 'intercept: E', 'gradient: −r'],
  p: { R: 10 }, secret: () => ({ E: rnd(1.42, 1.62, 0.01), r: rnd(0.4, 1.4, 0.05) }), T: 0, go: 'Read both meters', view: VIEW, ctl: [S('R', 'Load', 'Ω', 0.5, 20, 0.5, 1)],
  read: b => { const I = b.p.E / (b.p.R + b.p.r); return { R: b.p.R, I: n(I, 0.0015, 3), V: n(I * b.p.R, 0.0025, 3), }; }, cols: [['R', 'R / Ω', 1], ['I', 'I / A', 3], ['V', 'V / volts', 3]], show: (b, r) => [r.V.toFixed(3), 'volts'], sp: [0.46, -0.1, 0],
  scene(k, b) { const c = testbed(k, ['Ammeter', 1.2, 'A'], ['Voltmeter', 2, 'V'], { src: false }); k.battery([-0.19, 0.2, 0.004], 1); k.box(0.17, 0.05, 0.02, 'walnut', [0, -0.14, 0.01]); k.coil([0, -0.14, 0.036], 0.014, 0.13, 26, 'x', 'steel'); const sl = k.rbox(0.02, 0.034, 0.02, 'red', [0, -0.14, 0.06]), halo = k.sph(0.03, k.paint('#ff8a3a', { transparent: true, opacity: 0.2, depthWrite: false, emissive: '#ff6a2a', emissiveIntensity: 1 }), [-0.19, 0.2, 0.026]); return (dt = 0) => { const I = b.p.E / (b.p.R + b.p.r); c.A.set(I); c.V.set(I * b.p.R); c.fl.move(dt, I * 0.4); sl.position.x = -0.06 + b.p.R / 20 * 0.12; halo.material.opacity = clamp(I * I * b.p.r * 0.3, 0, 0.45); halo.scale.set(1.8, 1, 1); }; },
  steps: [
    W('A torch cell is marked 1.5 V. While it drives a large current, a voltmeter across it reads', ['1.5 V, as marked', 'less than 1.5 V', 'more than 1.5 V'], 1, 'The cell has a resistance of its own. Some of the volts are spent inside, pushing the current through its own paste.'),
    M('Move the slider through six loads, from 20 Ω down to 0.5 Ω.', 'R', 6, [20, 8, 4, 2, 1, 0.5].map(R => ({ R })), { gap: 0.4, reveal: true, hint: 'Take several readings below 4 Ω, where the current is large.' }),
    F('Plot the voltage against the current. This time the line slopes down.', ['I / A', r => r.I], ['V / volts', r => r.V], false, 'Ω', {}),
    Q('Follow the line back to zero current. That voltage is the <b>EMF</b>. What is it?', 'E', 'V', b => b.fit.c, b => `The line meets the axis at ${b.fit.c.toFixed(3)} V`, '', { truth: b => b.p.E, tt: 0.02, hints: ['Read the height of your line at I = 0. If your ruler shows only a gradient, use E = V + I r with one of your points.'] }),
    Q('The gradient, without its minus sign, is the internal resistance. How large is it?', 'r', 'Ω', b => -b.fit.m, b => `r = ${(-b.fit.m).toFixed(3)} Ω`, '', { truth: b => b.p.r, tt: 0.04, tol: 0.04 }),
    Q('If someone short-circuits the cell with a thick wire, what current flows? I = E ÷ r.', 'I', 'A', b => b.fit.c / -b.fit.m, b => `${b.fit.c.toFixed(2)} ÷ ${(-b.fit.m).toFixed(2)} = ${(b.fit.c / -b.fit.m).toFixed(2)} A`, 'All the energy becomes heat inside the cell. A car battery, with 0.01 Ω, would give over a thousand amperes, and melt your spanner.', { tol: 0.05 }),
    X('For which load is the power delivered, V × I, the greatest? Set the load to the nearest value you can and read it.', b => [{ R: clamp(Math.round(b.p.r * 2) / 2, 0.5, 20) }], (r, b) => Math.abs(r.R - clamp(Math.round(b.p.r * 2) / 2, 0.5, 20)) < 0.01 || Math.abs(r.R - b.p.r) <= 0.25, r => `${(r.V * r.I * 1000).toFixed(0)} mW there. Work out V × I for your other rows. Compare the load with r.`, 'The power is greatest when the load equals the internal resistance. Even then, half is wasted in the cell.', { hints: ['It has to do with the internal resistance you have just found.'] }),
  ],
  lesson: [
    ['p', 'Turn the key of a car with the lamps on. The starter groans, and the lamps go dim for a second. The battery has not run down in that second. Something inside it is taking a share.'], ['h', 'EMF'], ['p', 'The <b>electromotive force</b> $E$ of a cell is the energy it gives each coulomb. It is not a force. The name is a mistake two hundred years old, and nobody has had the courage to change it. Its unit is the volt.'], ['h', 'Internal resistance'], ['p', 'The charge must also pass through the cell itself, whose resistance is $r$. There it loses $Ir$ volts. What remains between the terminals is the <b>terminal voltage</b>:'], ['eq', 'V = E − Ir'], ['fig', 'plot', 'Terminal voltage falls in a straight line as the current grows.', { k: 'down', x: 'I', y: 'V' }],
    ['ex', 'A cell of EMF 1.5 V drives 0.50 A through 2.6 Ω. What is r?', 'V = 0.50 × 2.6 = 1.3 V. The lost volts are 0.2 V. $r = 0.2 ÷ 0.50 = 0.40$ Ω.'],
    ['tip', 'Compare $V = −rI + E$ with $y = mx + c$. Intercept: E. Gradient: −r. That comparison, written out, is worth a mark by itself.'],
    ['p', 'With no current, no volts are lost. So a good voltmeter across a cell that drives nothing reads the EMF.'],
    ['h', 'Greatest power'], ['p', 'With too small a load the energy is wasted inside. With too large a load hardly any current flows. The best is $R = r$. Loudspeakers and aerials are <b>matched</b> in this way.'],
    ['deep', 'As a cell grows old, its EMF hardly changes. Its internal resistance rises. That is why an “empty” battery still shows 1.4 V on a meter and yet cannot light a lamp. To test a battery, always make it work.'],
  ],
  exam: [
    ['A cell of EMF 1.50 V has r = 0.50 Ω and drives 0.40 A. What is its terminal voltage, in V?', 1.3, 'V', '1.50 − 0.40 × 0.50 = 1.30 V.'],
    ['On a graph of V against I for a cell, the gradient is', ['the EMF', 'minus the internal resistance', 'the load'], 1, 'V = E − Ir.'],
    ['A 12 V battery with r = 0.05 Ω drives a starter that takes 80 A. What is the voltage at the terminals, in V?', 8, 'V', '12 − 80 × 0.05 = 8.0 V.'],
    ['A cell gives the greatest power to a load equal to', ['zero', 'its internal resistance', 'infinity'], 1, 'The two are then matched.'],
  ],
}),
make({
  id: 'divider', ch: 13, name: 'The potential divider', tag: 'Two resistors and a battery give you any voltage you please.',
  chalk: ['Vout = V R₂ / (R₁ + R₂)', 'larger R: larger share', 'a load spoils it'],
  p: { r1: 10, r2: 10, load: 'off' }, T: 0, go: 'Read the voltmeter', view: VIEW, ctl: [S('r1', 'R₁, upper', 'kΩ', 1, 20, 1), S('r2', 'R₂, lower', 'kΩ', 1, 20, 1), O('load', 'Load of 2 kΩ', [['off', 'Off'], ['on', 'On R₂']])],
  read: b => { const p = b.p, R = p.load === 'on' ? p.r2 * 2 / (p.r2 + 2) : p.r2, V = 12 * R / (p.r1 + R); return { r1: p.r1, r2: p.r2, load: p.load === 'on' ? '2 kΩ' : '–', V: n(V, 0.012, 2) }; }, cols: [['r1', 'R₁ / kΩ', 0], ['r2', 'R₂ / kΩ', 0], ['load', 'load'], ['V', 'Vout / V', 2]], show: (b, r) => [r.V.toFixed(2), 'volts'], sp: [0.4, -0.2, 0],
  scene(k, b) {
    const z = 0.024, w = (a, c, m = 'copper') => k.rope(0.0026, m).set([...a, z], [...c, z]), A = [-0.3, 0.16], B = [0.1, 0.16], C = [0.1, 0.02], E = [0.1, -0.14], G = [-0.3, -0.14]; w(A, B); w(B, E); w(E, G); w(G, A); [A, B, C, E, G].forEach(p => k.cyl(0.007, 0.028, 'brass', [...p, 0.014])); const bt = k.battery([-0.3, -0.04, 0.004], 1); bt.rotation.z = Math.PI / 2; k.plate('12 V', [-0.36, 0.0, 0.012], 0.045); const r1 = k.resistor([0.1, 0.09, 0], ''), r2 = k.resistor([0.1, -0.06, 0], '', undefined, 'blue'); r1.rotation.z = r2.rotation.z = Math.PI / 2; k.plate('R₁', [0.155, 0.085, 0.01], 0.035); k.plate('R₂', [0.155, -0.065, 0.01], 0.035);
    const V = k.meter([-0.08, 0.02, 0], 'Voltmeter', 12, 'V', 0.13); k.rope(0.0024, 'red').set([-0.06, -0.02, 0.02], [0.1, 0.02, 0.03]); k.rope(0.0024, 'black').set([-0.1, -0.02, 0.02], [0.1, -0.14, 0.03]); const ld = k.group([0.26, -0.06, 0]); const rl = k.resistor([0, 0, 0], '', ld, 'green'); rl.rotation.z = Math.PI / 2; k.plate('2 kΩ', [0.055, 0, 0.01], 0.045, ld); const w1 = [k.rope(0.0026, 'copper'), k.rope(0.0026, 'copper')], fm = flow(k, [[...G, z + 0.005], [...A, z + 0.005], [...B, z + 0.005], [...E, z + 0.005], [...G, z + 0.005]], 36);
    const bar = k.panel([0.32, 0.22, 0.02], 0.14, 0.26, { px: 260 });
    return (dt = 0) => { const p = b.p, on = p.load === 'on', R = on ? p.r2 * 2 / (p.r2 + 2) : p.r2, v = 12 * R / (p.r1 + R); V.set(v); ld.visible = on; if (on) { w1[0].set([...C, z], [0.26, -0.014, z]); w1[1].set([...E, z], [0.26, -0.106, z]); } else w1.forEach(q => q.set([0, 0, -2], [0, 0.01, -2])); fm.move(dt, 12 / (p.r1 + R) * 0.12); bar.draw(v.toFixed(2), (c, W, H) => { c.fillStyle = '#f4ecd6'; c.fillRect(0, 0, W, H); const y = H - 30 - (H - 60) * v / 12; c.fillStyle = '#b98b5a'; c.fillRect(70, 30, 80, y - 30); c.fillStyle = '#2f62b5'; c.fillRect(70, y, 80, H - 30 - y); c.strokeStyle = '#2a1a0e'; c.lineWidth = 4; c.strokeRect(70, 30, 80, H - 60); k.text(c, '12', 40, 44, 28); k.text(c, '0', 40, H - 28, 28); k.text(c, v.toFixed(1) + ' V', 200, y + 8, 28, '#2f62b5'); }); };
  },
  steps: [
    W('A 12 V battery feeds 10 kΩ and then 5 kΩ in series. Across the 5 kΩ you find', ['6 V, half', '4 V, a third', '5 V'], 1, 'It is one third of all the resistance, so it gets one third of the voltage.'),
    M('Leave R₁ at 10 kΩ. Read the output for six values of R₂.', 'r2', 6, [1, 3, 5, 10, 15, 20].map(r2 => ({ r2 })), { where: r => r.r1 === 10 && r.load === '–', set: { r1: 10, load: 'off' }, lock: ['r1', 'load'], reveal: true }),
    F('Plot the output voltage against the fraction R₂/(R₁ + R₂).', ['R₂/(R₁ + R₂)', r => r.r2 / (r.r1 + r.r2)], ['Vout / V', r => r.V], true, 'V', { where: r => r.r1 === 10 && r.load === '–', say: 'The gradient is the battery’s voltage.' }),
    X('A sensor needs 9.0 V, to within 0.1 V. Find a pair of resistors that gives it.', [{ r1: 5, r2: 15 }], r => r.load === '–' && Math.abs(r.V - 9) < 0.1, r => `${r.V} V. ${r.V > 9 ? 'Make R₂ a smaller share.' : 'Make R₂ a larger share.'}`, 'Three parts out of four. Any pair in the ratio 1 to 3 will do.', { set: { load: 'off', r1: 10, r2: 10 }, lock: ['load'], hints: ['9 is three quarters of 12.'] }),
    D('Now set both to 20 kΩ. That gives 6 V. Join a load of 2 kΩ across R₂ and read again.', [{ r1: 20, r2: 20, load: 'on' }], { set: { r1: 20, r2: 20, load: 'off' }, lock: ['r1', 'r2'], done: b => b.rows.length > b.flags.mark && last(b).load !== '–', say: b => `Down to ${last(b).V} V! The load sits in parallel with R₂ and drags it down.` }),
    Q('Check it. What are 20 kΩ and 2 kΩ in parallel, in kΩ?', 'R', 'kΩ', () => 40 / 22, () => '20 × 2 ÷ 22 = 1.82 kΩ', 'And 12 × 1.82 ÷ 21.82 = 1.00 V, as you measured.'),
    X('Keep the load on. Find resistors that still give it 3.9 V or more, but with R₁ + R₂ at least 5 kΩ, so as to spare the battery.', [{ r1: 2, r2: 6 }, { r1: 2, r2: 4 }], r => r.load !== '–' && r.V >= 3.9 && r.r1 + r.r2 >= 5, r => r.r1 + r.r2 < 5 ? 'Too hungry. The sum must be 5 kΩ or more.' : `Only ${r.V} V.`, 'The rule of the workshop: make the divider’s resistors much smaller than the load.', { set: { load: 'on', r1: 10, r2: 10 }, lock: ['load'] }),
  ],
  lesson: [
    ['p', 'A battery gives one voltage. You need another. The simplest answer is two resistors, and it is found in nearly every electronic thing ever made.'], ['h', 'Sharing'], ['p', 'In series the current is the same in both. So by $V = IR$ the voltages are shared <b>in proportion to the resistances</b>.'], ['eq', 'V_{out} = V_{in} × \\frac{R_{2}}{R_{1} + R_{2}}'], ['fig', 'circ', 'The output is taken across one of the two.', { s: 'B R', p: 'R V' }],
    ['ex', '9.0 V feeds 4.0 kΩ and 2.0 kΩ. What is the output across the 2.0 kΩ?', '$9.0 × 2.0 ÷ 6.0 = 3.0$ V.'],
    ['h', 'Sensors'], ['p', 'Put a thermistor or an LDR in place of one resistor, and the output follows the temperature or the light. This is how a circuit feels the world.'],
    ['ex', 'An LDR stands in the place of R₁ and the output is across the fixed R₂. What happens when it gets dark?', 'The LDR’s resistance rises. It takes a larger share. So the output <b>falls</b>.'],
    ['tip', 'Never explain with “more current flows, so more voltage”. Say: its resistance is now a larger <b>share</b> of the total, so it takes a larger share of the voltage.'],
    ['h', 'A slider'], ['p', 'If the two resistors are one long track with a moving contact, you have a <b>potentiometer</b>. The volume knob of a radio is one.'],
    ['deep', 'Look into any divider from outside, and you see a battery of voltage $V_{out}$ with an internal resistance equal to R₁ and R₂ in parallel. This is Thévenin’s theorem. It says that any network of batteries and resistors, however wild, behaves from outside as a single battery with a single resistor.'],
  ],
  exam: [
    ['12 V is put across 3.0 kΩ and 9.0 kΩ in series. What is the voltage on the 9.0 kΩ, in V?', 9, 'V', '12 × 9.0 ÷ 12.0 = 9.0 V.'],
    ['An NTC thermistor is the lower resistor of a divider, with the output across it. As it warms, the output', ['rises', 'falls', 'does not change'], 1, 'Its resistance falls, and so does its share.'],
    ['With R₁ = 10 kΩ and 5.0 V in, what R₂ gives 2.5 V out, in kΩ?', 10, 'kΩ', 'Half the voltage needs equal resistors: 10 kΩ.'],
    ['Joining a load across the output makes the output voltage', ['rise', 'fall', 'stay the same'], 1, 'The load is in parallel with R₂.'],
  ],
}),
make({
  id: 'bridge', ch: 13, name: 'The metre bridge', tag: 'The most exact measurement is the one where the needle shows nothing.',
  chalk: ['balance: no current', 'X / R = ℓ₁ / ℓ₂', 'a null needs no scale'],
  p: { l: 30, R: 10, side: 'no' }, secret: () => ({ x: rnd(6, 22, 0.1) }), T: 0, go: 'Press the jockey', snd: 'tick', view: { at: [0.02, 0.06, 0.08], w: 1.22, h: 0.46, el: 27 }, ctl: [S('l', 'Jockey at', 'cm', 5, 95, 0.5, 1), O('R', 'Known resistor', [[5, '5 Ω'], [10, '10 Ω'], [20, '20 Ω']]), O('side', 'X and R', [['no', 'X left'], ['yes', 'Swapped']])], change: still,
  read: b => { const g = GAL(b); return { R: b.p.R, side: b.p.side === 'no' ? 'left' : 'right', l: b.p.l, G: Math.abs(g) < 0.25 ? 0 : n(g, 0.04, 1) }; }, cols: [['R', 'R / Ω', 0], ['side', 'X on'], ['l', 'ℓ₁ / cm', 1], ['G', 'needle', 1]], show: (b, r) => [r.G === 0 ? '0' : (r.G > 0 ? '+' : '−') + Math.abs(r.G).toFixed(1), r.G === 0 ? 'balanced' : 'divisions'], sp: [0.5, -0.17, 0],
  scene(k, b) {
    k.box(1.08, 0.2, 0.014, 'walnut', [0, 0.02, 0.007]); k.ruler(1, 0.04, [-0.5, -0.03, 0.014], 'x'); k.rope(0.0016, 'steel').set([-0.5, 0, 0.024], [0.5, 0, 0.024]); for (const [x0, x1] of [[-0.52, -0.28], [-0.12, 0.12], [0.28, 0.52]]) k.box(x1 - x0, 0.02, 0.006, 'copper', [(x0 + x1) / 2, 0.09, 0.019]); for (const s of [-1, 1]) k.box(0.02, 0.1, 0.006, 'copper', [s * 0.51, 0.045, 0.019]); const X = k.resistor([-0.2, 0.09, 0.02], 'X', undefined, 'red'), R = k.resistor([0.2, 0.09, 0.02], 'R'), G = k.meter([0, 0.24, 0], 'Galvanometer', -10, '', 0.15), jk = k.group(); k.add(new k.THREE.ConeGeometry(0.006, 0.026, 12).rotateX(-Math.PI / 2), k.m('brass').clone(), [0, 0, 0.038], jk); k.cyl(0.007, 0.05, 'black', [0, 0, 0.074], 'z', jk); const lead = k.rope(0.0026, 'red'); k.wire([[0, 0.2, 0.03], [0.01, 0.14, 0.03], [0, 0.1, 0.025]], 'black', 0.0026); k.battery([-0.34, 0.24, 0], 1); k.wire([[-0.39, 0.24, 0.02], [-0.5, 0.2, 0.02], [-0.51, 0.09, 0.025]], 'black', 0.0026); k.wire([[-0.29, 0.24, 0.02], [0.2, 0.36, 0.02], [0.5, 0.26, 0.02], [0.51, 0.09, 0.025]], 'red', 0.0026);
    return () => { const s = b.p.side === 'no' ? 1 : -1; X.position.x = -0.2 * s; R.position.x = 0.2 * s; jk.position.x = -0.5 + b.p.l / 100; lead.set([jk.position.x, 0, 0.098], [0.02, 0.2, 0.05]); G.set(GAL(b)); };
  },
  steps: [
    W('When the bridge balances, the galvanometer shows', ['its greatest reading', 'nothing at all', 'exactly X ohms'], 1, 'Both ends of it are then at the same height, and no current has any reason to flow. An instrument that must show only “nothing” need not be a good one.'),
    X('X is on the left and R is 10 Ω on the right. Slide the jockey till the needle reads 0.', b => [{ l: Math.round(200 * b.p.x / (b.p.x + 10)) / 2 }], r => r.G === 0 && r.side === 'left', r => r.G > 0 ? 'Move the jockey to the right.' : 'Move the jockey to the left.', 'Balance.', { set: { R: 10, side: 'no', l: 50 }, lock: ['R', 'side'], reveal: true, hints: ['Halve the gap each time: try 50, then 25 or 75, and so on.'] }),
    Q('At balance X ÷ R = ℓ₁ ÷ (100 − ℓ₁). What is X, in ohms?', 'X', 'Ω', b => { const l = last(b, r => r.G === 0).l; return 10 * l / (100 - l); }, b => { const l = last(b, r => r.G === 0).l; return `X = 10 × ${l.toFixed(1)} ÷ ${(100 - l).toFixed(1)} = ${(10 * l / (100 - l)).toFixed(2)} Ω`; }, '', { truth: b => b.p.x, tt: b => b.p.x * 0.035 }),
    X('Now exchange X and R, and find the new balance.', b => [{ l: Math.round(200 * 10 / (b.p.x + 10)) / 2 }], r => r.G === 0 && r.side === 'right', r => r.G > 0 ? 'Move the jockey to the right.' : 'Move the jockey to the left.', b => `The two balance lengths add up to ${(b.rows.filter(r => r.G === 0 && r.side === 'left').at(-1).l + last(b).l).toFixed(1)} cm. They should make 100.`, { set: { R: 10, side: 'yes', l: 50 }, lock: ['R', 'side'] }),
    Z('Why exchange them at all?', ['It removes errors from the two ends of the wire', 'To use up the battery', 'The formula needs it'], 0, 'An error that adds on one side subtracts on the other. The mean is free of it. Weighing on a balance is done twice for the same reason.', { hint: 'What if the wire is not quite even, or its ends have some resistance?' }),
    Z('Where along the wire is the balance most exact?', ['Near an end', 'Near the middle'], 1, 'Near an end, a half millimetre is a large part of the shorter length. So choose R close to X.', { hint: 'Think of the percentage error in ℓ₁ and in 100 − ℓ₁.' }),
  ],
  lesson: [
    ['p', 'How do you weigh gold? You put it in one pan and known weights in the other, and add until the beam is level. You trust the <i>balance</i>, and not any spring. The Wheatstone bridge is a pair of scales for resistance.'], ['p', 'It was invented by Samuel Christie in 1833. Charles Wheatstone made it famous and always said that it was Christie’s. The world did not listen.'], ['h', 'Two hills, one height'], ['p', 'The current has two ways from A to B: through X and R, or along the wire. On each way the potential falls from top to bottom. Somewhere on the wire is a point of just the same height as the joint between X and R. Join those two through a galvanometer, and nothing flows.'], ['eq', '\\frac{X}{R} = \\frac{ℓ_{1}}{ℓ_{2}}'], ['fig', 'circ', 'Two potential dividers side by side.', { s: 'B R', p: 'R R' }],
    ['ex', 'With R = 15 Ω the balance is at 40.0 cm. Find X.', '$X = 15 × 40.0 ÷ 60.0 = 10$ Ω.'],
    ['tip', 'The balance does not depend on the battery’s voltage. A stale battery only makes the needle lazier near zero.'],
    ['tip', 'Tap the jockey. Do not drag it: that scrapes the wire thin, and then equal lengths no longer have equal resistance.'],
    ['p', 'Your kitchen scales work so. Four strips of foil are glued to a bar of metal and joined as a bridge. When the bar bends, two are stretched and two squeezed. The bridge tips by a few millionths, and an amplifier sees it.'],
    ['deep', 'Differences are easier to measure than sizes. The detectors that heard gravitational waves in 2015 compare two arms four kilometres long and look for a difference of a thousandth of a proton’s width. At heart they are a bridge, balanced for darkness.'],
  ],
  exam: [
    ['With R = 12 Ω, a metre bridge balances at 60.0 cm from the X end. What is X, in ohms?', 18, 'Ω', '12 × 60 ÷ 40 = 18 Ω.'],
    ['At balance, the galvanometer current is', ['greatest', 'zero', 'equal to the battery’s'], 1, 'Both its ends are at one potential.'],
    ['If the battery’s voltage is doubled, the balance point', ['moves to the middle', 'does not move', 'moves to one end'], 1, 'Only the ratio of the resistances matters.'],
    ['X and R are equal. At how many centimetres is the balance?', 50, 'cm', 'The lengths are equal too: 50 cm.'],
  ],
}),
make({
  id: 'epower', ch: 13, name: 'Electrical power', tag: 'What does it cost to boil a kettle? And to leave the television on?',
  chalk: ['P = I V', 'E = P t', '1 kWh = 3.6 MJ'],
  p: { a: 'kettle', t: 10 }, T: 1.6, go: 'Switch it on', done: 'tick', view: { at: [0.02, 0, 0.18], w: 1.1, h: 0.46, el: 12 }, ctl: [O('a', 'Appliance', Object.entries(APP).map(([q, v]) => [q, v[0]])), S('t', 'For', 'min', 5, 60, 5)], speeds: [],
  read: b => { const p = APP[b.p.a][1]; return { a: APP[b.p.a][0], t: b.p.t, I: n(p / 230, p / 230 * 0.004, p < 100 ? 3 : 2), E: n(p * b.p.t / 6e4, p * b.p.t / 6e4 * 0.004, p < 200 ? 4 : 3) }; }, cols: [['a', 'appliance'], ['t', 't / min', 0], ['I', 'I / A', 2], ['E', 'E / kWh', 3]], show: (b, r) => { const p = APP[b.p.a][1], f = b.running ? Math.min(1, b.sim.time / 1.6) : 0; return r ? [r.E.toFixed(r.E < 0.1 ? 4 : 3), 'kilowatt-hours'] : [(p * b.p.t / 6e4 * f).toFixed(3), 'kilowatt-hours']; }, sp: [0.34, -0.16, 0], sw: 0.24,
  scene(k, b) {
    k.rbox(0.22, 0.1, 0.26, 'black', [0.28, 0.14, 0.13]); const disc = k.group([0.28, 0.08, 0.1]); k.cyl(0.07, 0.004, 'alu', [0, 0, 0], 'z', disc); k.box(0.012, 0.03, 0.0046, 'red', [0.055, 0, 0], disc); k.plate('Electricity meter', [0.28, 0.089, 0.21], 0.17); k.wire([[0.18, 0.12, 0.03], [0.06, 0.1, 0.01], [-0.1, 0.06, 0.02]], 'black', 0.005); const X = [-0.2, 0.04], g = {}; const G = q => (g[q] = k.group([...X, 0]));
    G('kettle'); k.cyl(0.075, 0.13, k.paint('#b8bcc0', { metalness: 0.9, roughness: 0.25 }), [0, 0, 0.08], 'z', g.kettle); k.cyl(0.05, 0.015, 'black', [0, 0, 0.15], 'z', g.kettle); k.add(new k.THREE.TorusGeometry(0.05, 0.009, 10, 24, Math.PI).rotateX(Math.PI / 2), k.m('black').clone(), [0, 0, 0.15], g.kettle); const sp = k.cyl(0.012, 0.07, 'steel', [-0.085, 0, 0.11], 'x', g.kettle); sp.rotation.y = 0.8;
    G('heater'); k.rbox(0.2, 0.09, 0.18, 'white', [0, 0, 0.1], g.heater); const bars = [0, 1, 2, 3].map(i => k.cyl(0.005, 0.16, k.lit('#ff5a1a', 1), [0, -0.047, 0.05 + i * 0.032], 'x', g.heater)); G('tv'); k.rbox(0.32, 0.02, 0.19, 'black', [0, 0, 0.13], g.tv); const scr = k.box(0.3, 0.002, 0.17, k.lit('#3a7ad0', 0.8), [0, -0.012, 0.13], g.tv); k.box(0.12, 0.07, 0.01, 'black', [0, 0, 0.005], g.tv); k.box(0.02, 0.02, 0.04, 'black', [0, 0, 0.03], g.tv);
    const lampf = q => { G(q); k.cyl(0.05, 0.015, 'walnut', [0, 0, 0.008], 'z', g[q]); k.cyl(0.006, 0.1, 'brass', [0, 0, 0.06], 'z', g[q]); return k.sph(0.036, k.lit(q === 'fil' ? '#ffcf80' : '#f4f8ff', 1), [0, 0, 0.14], g[q]); }, L = { fil: lampf('fil'), led: lampf('led') }; G('fridge'); k.rbox(0.15, 0.13, 0.32, 'white', [0, 0, 0.17], g.fridge); k.box(0.152, 0.004, 0.004, 'steel', [0, -0.066, 0.23], g.fridge); k.cyl(0.004, 0.06, 'steel', [0.055, -0.072, 0.17], 'z', g.fridge); const steam = Array.from({ length: 8 }, () => k.sph(0.014, k.paint('#ffffff', { transparent: true, opacity: 0.2, depthWrite: false }))); let tt = 0;
    return (dt = 0) => { tt += dt; const on = b.running, p = APP[b.p.a][1]; for (const q in g) g[q].visible = q === b.p.a; if (on) disc.rotation.z -= dt * (0.6 + p / 110); bars.forEach(o => { o.material.emissiveIntensity = on ? 1.6 : 0; }); scr.material.emissiveIntensity = on ? 0.8 + 0.3 * Math.sin(tt * 9) : 0; for (const q in L) L[q].material.emissiveIntensity = on ? 1.8 : 0.05; steam.forEach((o, i) => { const u = (tt * 0.8 + i / 8) % 1; o.visible = on && b.p.a === 'kettle'; o.position.set(X[0] - 0.11 - u * 0.03, X[1], 0.14 + u * 0.2); o.scale.setScalar(0.5 + u); o.material.opacity = 0.3 * (1 - u); }); };
  },
  steps: [
    W('Which uses more energy?', ['A kettle for 10 minutes', 'A television for 60 minutes', 'An LED lamp for a whole day'], 0, 'Heating is what costs. Anything that makes much heat is hungry, and the rest hardly matters.'),
    M('Run the kettle for 10 min, the television for 60, and the LED lamp for 60.', 'a', 3, [{ a: 'kettle', t: 10 }, { a: 'tv', t: 60 }, { a: 'led', t: 60 }], { reveal: true }),
    Q('The LED used that much in one hour. How much in 24 hours, in kWh?', 'E', 'kWh', () => 0.192, () => '0.008 kW × 24 h = 0.192 kWh', 'Still only about half of what the kettle took in ten minutes.', { tol: 0.04 }),
    M('Now run the heater for five different times.', 't', 5, [5, 15, 30, 45, 60].map(t => ({ t })), { where: r => r.a === 'Fan heater', set: { a: 'heater' }, lock: ['a'] }),
    F('Plot the energy against the time in hours.', ['t / h', r => r.t / 60], ['E / kWh', r => r.E], true, 'kW', { where: r => r.a === 'Fan heater', say: 'The gradient of an energy–time graph is the power.' }),
    Q('The mains gives 230 V. What current does the heater take, in amperes? I = P ÷ V.', 'I', 'A', b => b.fit.m * 1000 / 230, b => `${(b.fit.m * 1000).toFixed(0)} ÷ 230 = ${(b.fit.m * 1000 / 230).toFixed(2)} A`, 'Compare it with the meter’s own reading in your table.', { truth: 1500 / 230, tt: 0.15 }),
    Q('A 60 W filament lamp is replaced by an 8 W LED of equal brightness. It burns for 1000 hours a year. How many kWh are saved?', 'E', 'kWh', () => 52, () => '(60 − 8) W × 1000 h = 52 000 Wh = 52 kWh', 'The filament turned 95% of its energy into heat. It was really a small heater that also glowed.'),
  ],
  lesson: [
    ['p', 'In the hall of the house, behind a small window, something counts every joule you use. It has been doing it since you were born, and it has never once forgotten.'], ['h', 'Power'], ['p', 'A volt is a joule per coulomb. An ampere is a coulomb per second. Multiply them, and the coulombs cancel: joules per second, which are <b>watts</b>.'], ['eq', 'P = IV = I^{2}R = \\frac{V^{2}}{R}'], ['h', 'Energy'], ['eq', 'E = Pt'], ['p', 'The joule is too small for the bill. So the companies count in <b>kilowatt-hours</b>: one kilowatt for one hour.'], ['eq', '1\\t{ kWh} = 1000 × 3600 = 3.6 × 10^{6}\\t{ J}'],
    ['ex', 'A 2.0 kW oven runs for 90 minutes at 30 pence per kWh. What does it cost?', '$2.0 × 1.5 = 3.0$ kWh. $3.0 × 30 = 90$ pence.'],
    ['tip', 'A kilowatt-hour is an amount of <b>energy</b>, not of power. For kWh put the power in kW and the time in hours. For joules, watts and seconds. Never mix them.'],
    ['fig', 'plot', 'Energy against time. The gradient is the power.', { k: 'line', x: 't', y: 'E' }],
    ['h', 'Fuses'], ['p', 'A fuse should be a little above the normal current. For a 900 W toaster on 230 V: 3.9 A, so take 5 A. The fuse guards the cable. The <b>earth</b> wire guards you.'],
    ['deep', 'Power is sent across the country at 400 000 volts. For the same power at higher voltage the current is smaller, and the loss in the wires goes as I². A hundred times the voltage makes a ten-thousandth of the loss. That one fact decided the war between Edison’s direct current and Tesla’s alternating.'],
  ],
  exam: [
    ['A 230 V drill takes 3.0 A. What is its power, in W?', 690, 'W', '230 × 3.0 = 690 W.'],
    ['How many kWh does a 500 W pump use in 6.0 hours?', 3, 'kWh', '0.500 × 6.0 = 3.0 kWh.'],
    ['One kilowatt-hour equals', ['1000 J', '3.6 × 10⁶ J', '3.6 × 10³ J'], 1, '1000 W × 3600 s.'],
    ['Power is sent over long distances at high voltage in order to', ['make it travel faster', 'reduce the current and so the heating loss', 'save copper by using insulators'], 1, 'The loss is I²R.'],
  ],
}),
make({
  id: 'jouleheat', ch: 13, name: 'Joule heating', tag: 'Double the current, and four times the heat comes out.',
  chalk: ['H = I²R t', 'I²: twice → four times', 'mcΔθ = I²Rt'],
  p: { I: 2 }, T: 3, go: 'Run for 5 minutes', done: 'chime', view: { at: [0.02, 0.05, 0.16], w: 1.05, h: 0.5, el: 14 }, ctl: [S('I', 'Current', 'A', 0, 5, 0.5, 1)],
  read: b => ({ I: b.p.I, t: 5, dT: Math.max(0, n(b.p.I ** 2 * 2.4 * 300 / (0.2 * 4180), 0.07, 1)) }), cols: [['I', 'I / A', 1], ['t', 't / min', 0], ['dT', 'Δθ / °C', 1]], show: (b, r) => [r ? r.dT.toFixed(1) : (b.p.I ** 2 * 0.8612 * (b.running ? Math.min(1, b.sim.time / 3) : 0)).toFixed(1), 'degrees warmer'], sp: [0.36, -0.12, 0], sw: 0.22,
  scene(k, b) {
    const x = -0.12; k.cyl(0.095, 0.2, k.paint('#d8b98a', { roughness: 1 }), [x, 0, 0.1]); const cut = k.beaker([x, 0, 0.012], 0.07, 0.19, '#9fd0e0'); cut.fill(0.8); const win = k.tube([x, 0, 0.1], 0.098, 0.2, 'z', 0.1); const coil = k.coil([x, 0, 0.29], 0.03, 0.09, 8, 'z', 'steel'), glow = k.coil([x, 0, 0.29], 0.0305, 0.09, 8, 'z', 'steel'); glow.material = k.lit('#ff5a1a', 0); k.box(0.14, 0.03, 0.012, 'walnut', [x, 0, 0.4]); for (const s of [-1, 1]) { k.rope(0.003, 'brass').set([x + s * 0.02, 0, 0.4], [x + s * 0.03, 0, s < 0 ? 0.25 : 0.335]); } k.supply([0.2, 0.26, 0]); const A = k.meter([0.4, 0.2, 0], 'Ammeter', 5, 'A', 0.15); k.wire([[x - 0.02, 0, 0.41], [x, 0.1, 0.44], [0.1, 0.2, 0.2], [0.14, 0.2, 0.04]], 'red', 0.003); k.wire([[x + 0.02, 0, 0.41], [x + 0.06, 0.12, 0.42], [0.16, 0.18, 0.2], [0.18, 0.2, 0.04]], 'black', 0.003); const th = k.thermo([x + 0.05, 0.03, 0.06], 0.32);
    coil.position.z = glow.position.z = 0.24; return () => { const f = b.running ? Math.min(1, b.sim.time / 3) : b.s.fin ? 1 : 0; th.set((20 + b.p.I ** 2 * 0.861 * f) / 60); A.set(b.running ? b.p.I : 0); glow.material.emissiveIntensity = b.running ? b.p.I ** 2 / 12 : 0; };
  },
  steps: [
    W('A current of 2 A warms the water by 3.4 degrees in five minutes. With 4 A for the same time it warms by about', ['3.4 °C', '7 °C', '14 °C'], 2, 'Twice the current means twice as many electrons, <i>and</i> each needs twice the push. Two times two.'),
    M('200 g of water, a coil, five minutes each. Try six currents, fresh water each time.', 'I', 6, [1, 2, 3, 4, 4.5, 5].map(I => ({ I })), { gap: 0.4, reveal: true }),
    P('Plot the warming against the current.', ['I / A', r => r.I], ['Δθ / °C', r => r.dT], ['A straight line', 'A curve that grows ever steeper', 'A curve that flattens'], 1, 'It looks like a parabola. There is only one way to be sure.', { curve: () => x => 0.8612 * x * x }),
    F('Plot the warming against the <i>square</i> of the current.', ['I² / A²', r => r.I ** 2], ['Δθ / °C', r => r.dT], true, '°C A⁻²', {}),
    Q('The heat is mcΔθ, and it equals I²Rt. So R = gradient × m c ÷ t. With m = 0.200 kg, c = 4180, t = 300 s, find R.', 'R', 'Ω', b => b.fit.m * 836 / 300, b => `R = ${b.fit.m.toFixed(3)} × 0.200 × 4180 ÷ 300 = ${(b.fit.m * 836 / 300).toFixed(2)} Ω`, 'You have measured a resistance with a thermometer and a clock.', { truth: 2.4, tt: 0.06 }),
    Q('A cable of 0.10 Ω carries 13 A to a heater. How much power is wasted in the cable, in watts?', 'P', 'W', () => 16.9, () => 'P = I²R = 13² × 0.10 = 16.9 W', 'It gets warm. Now roll the cable up tightly on its drum, so that it cannot cool, and you have started a fire.'),
  ],
  lesson: [
    ['p', 'James Joule was a brewer’s son, taught at home, who did his physics before breakfast and after work. In 1840, at twenty-two, he put a coil into a jar of water, sent a current through it, and watched a thermometer. He found the law in a few weeks.'], ['h', 'Where the heat comes from'], ['p', 'The electrons are driven on by the field, and keep running into the ions of the metal. At each knock they hand over some energy. The ions shake harder. That is what heat is.'], ['eq', 'H = I^{2}Rt'], ['p', 'Each coulomb gives up $V = IR$ joules, and $It$ coulombs pass. Multiply the two.'], ['fig', 'beaker', 'A heating coil in water.', { hot: 1 }],
    ['ex', 'A 5.0 Ω coil carries 3.0 A for two minutes. How much heat?', '$9.0 × 5.0 × 120 = 5400$ J.'],
    ['ex', 'How much would that warm 0.10 kg of water?', '$5400 ÷ (0.10 × 4180) = 12.9$ °C.'],
    ['tip', 'Choose the right form. If the <b>current</b> is the same (series), use $I^{2}R$: large R is hotter. If the <b>voltage</b> is the same (parallel, or at home), use $V^{2}/R$: <i>small</i> R is hotter.'],
    ['h', 'Servant and enemy'], ['p', 'Toasters, irons, fuses and old lamps all live by this heat. In transmission lines and computers it is pure loss. A large computer hall spends almost as much on carrying the heat away as on computing.'],
    ['deep', 'Joule measured not only this, but the heat from churned water, squeezed air and falling weights. Each time the same number of foot-pounds made the same heat. From that grew the <b>conservation of energy</b>. On his honeymoon he took a thermometer to a waterfall in the Alps, to see if the bottom was warmer. There was too much spray.'],
  ],
  exam: [
    ['How much heat does 2.0 A make in a 10 Ω resistor in 60 s, in joules?', 2400, 'J', '4.0 × 10 × 60 = 2400 J.'],
    ['The current in a wire is made three times as large. The heat produced per second is', ['three times', 'six times', 'nine times'], 2, 'It goes as I².'],
    ['A 2 Ω and a 4 Ω resistor are in series. Which gets hotter?', ['2 Ω', '4 Ω', 'Both the same'], 1, 'Same current, so P = I²R.'],
    ['What is the power lost in a 0.50 Ω cable that carries 10 A, in W?', 50, 'W', '100 × 0.50 = 50 W.'],
  ],
}),
make({
  id: 'rc', ch: 13, name: 'Charging a capacitor', tag: 'A quick start, and a long slow finish that never quite ends.',
  chalk: ['τ = R C', '63% after one τ', 'full after about 5τ'],
  p: { R: 20, m: 'charge', C: 'known' }, secret: () => ({ hid: rnd(350, 900, 10) }), rec: true, dt: 0.02, T: 60.01, go: 'Close the switch', done: 'chime', speeds: [1, 4], view: { at: [0.03, 0.14, 0.18], w: 1.12, h: 0.6, el: 19 }, ctl: [O('R', 'Resistor', [[10, '10 kΩ'], [20, '20 kΩ'], [40, '40 kΩ']]), O('m', 'Switch', [['charge', 'Charge'], ['dis', 'Discharge']]), O('C', 'Capacitor', [['known', '1000 µF'], ['x', 'Unknown']])],
  tick(b) { b.s.nx ??= 0; if (b.sim.time >= b.s.nx - 1e-6 && b.s.nx <= 60) { b.record({ R: b.p.R, m: b.p.m === 'dis' ? 'out' : 'in', C: b.p.C === 'x' ? '?' : 1000, t: b.s.nx, V: Math.max(0, n(rcV(b, b.s.nx), 0.012, 2)) }); b.s.nx += 10; } }, read: () => null, cols: [['R', 'R / kΩ', 0], ['m', 'charge'], ['C', 'C / µF', 0], ['t', 't / s', 0], ['V', 'V / volts', 2]], show: b => [rcV(b, b.running || b.s.fin ? Math.min(60, b.sim.time) : 0).toFixed(2), 'volts'], sp: [0.46, -0.1, 0],
  scene(k, b) {
    const fl = loop(k, -0.34, -0.14, 0.34, 0.1, { color: '#7fd4ff' }); k.battery([-0.27, 0.1, 0.004], 2); const r = k.resistor([-0.16, -0.14, 0], 'R'), c = k.group([0.1, -0.14, 0]); k.cyl(0.026, 0.075, 'blue', [0, 0, 0.045], 'z', c); k.cyl(0.0262, 0.004, 'steel', [0, 0, 0.083], 'z', c); k.plate('C', [0, -0.027, 0.04], 0.03, c); const sw = k.group([0.1, 0.1, 0.03]); k.box(0.09, 0.012, 0.006, 'brass', [0.045, 0, 0], sw); k.cyl(0.006, 0.024, 'black', [0.09, 0, 0.012], 'z', sw); const tr = k.trace([0.06, 0.3, 0.02], 0.6, 0.38, ['time / s', 60, 10], ['V / volts', 10, 2]);
    return (dt = 0) => { const go = b.running || b.s.fin, t = go ? Math.min(60, b.sim.time) : 0, tau = rcT(b), I = b.running ? Math.exp(-t / tau) / b.p.R * 20 : 0; sw.rotation.y += ((go ? 0 : -0.6) - sw.rotation.y) * 0.3; fl.move(dt, (b.p.m === 'dis' ? -1 : 1) * I * 0.4); const runs = {}; b.rows.forEach(q => { (runs[q.R + q.m + q.C] ||= []).push([q.t, q.V]); }); const cl = ['#2f62b5', '#2e7d4f', '#c8702a', '#6a4a9a', '#8a5a3a', '#2a1a0e'];
      tr.draw(Math.round(t * 2) + b.p.R + b.p.m + b.p.C + b.rows.length, [{ c: '#8a7a5a', dash: 1, w: 2, p: [[0, b.p.m === 'dis' ? 3.31 : 5.69], [60, b.p.m === 'dis' ? 3.31 : 5.69]] }, ...Object.values(runs).map((p, i) => ({ dots: 1, p, c: cl[i % 6] })), { c: '#a6231c', p: Array.from({ length: Math.round(t * 2) + 1 }, (_, i) => [i / 2, rcV(b, i / 2)]) }], (g, X, Y) => k.text(g, b.p.m === 'dis' ? '37%' : '63%', X(56), Y(b.p.m === 'dis' ? 3.31 : 5.69) - 8, 22, '#6b5a3a')); };
  },
  steps: [
    W('An empty capacitor is joined to a 9 V battery through a resistor. The current is greatest', ['at the first moment', 'half-way', 'when it is nearly full'], 0, 'At first nothing pushes back. As charge gathers, it repels what would follow, and the current dies away.'),
    M('Charge the 1000 µF capacitor through 20 kΩ and let the notebook take a reading every ten seconds.', 't', 7, [{}], { where: r => r.R === 20 && r.m === 'in' && r.C === 1000, set: { R: 20, m: 'charge', C: 'known' }, lock: ['R', 'm', 'C'], reveal: true, hint: 'Close the switch and let it run. Use 4× to save time.' }),
    Z('The dashed line marks 63% of full. After what time was it crossed?', ['10 s', '20 s', '40 s'], 1, 'That is R × C = 20 000 × 0.001 = 20 s. It is called the <b>time constant</b>, τ.', { hint: 'Look where the red curve meets the dashed line.' }),
    M('Now let it discharge through 20 kΩ.', 't', 7, [{}], { where: r => r.R === 20 && r.m === 'out' && r.C === 1000, set: { R: 20, m: 'dis', C: 'known' }, lock: ['R', 'm', 'C'] }),
    F('The logarithm makes it straight. Plot ln V against the time.', ['t / s', r => r.t], ['ln (V / 0.1 volt)', r => Math.log(Math.max(1, r.V * 10))], false, 's⁻¹', { where: r => r.R === 20 && r.m === 'out' && r.C === 1000, say: b => `One over the gradient is ${(-1 / b.fit.m).toFixed(1)} s, the time constant again.` }),
    M('Put in the unknown capacitor and discharge it through 40 kΩ.', 't', 7, [{}], { where: r => r.C === '?' && r.m === 'out' && r.R === 40, set: { R: 40, m: 'dis', C: 'x' }, lock: ['R', 'm', 'C'] }),
    F('Plot ln V for the unknown.', ['t / s', r => r.t], ['ln (V / 0.1 volt)', r => Math.log(Math.max(1, r.V * 10))], false, 's⁻¹', { where: r => r.C === '?' }),
    Q('C = τ ÷ R, and τ is one over the size of the gradient. What is C, in microfarads?', 'C', 'µF', b => -1 / b.fit.m / 40 * 1000, b => `τ = ${(-1 / b.fit.m).toFixed(2)} s, C = ${(-1 / b.fit.m).toFixed(2)} ÷ 40 000 = ${(-1 / b.fit.m / 40 * 1000).toFixed(0)} × 10⁻⁶ F`, '', { truth: b => b.p.hid, tt: b => b.p.hid * 0.035 }),
  ],
  lesson: [
    ['p', 'Fill a bath from a tank through a thin pipe. At first the water rushes. As the levels draw together it slows, and at the end it only trickles. A capacitor fills in the same way.'], ['h', 'Charging'], ['eq', 'V = V_{0}(1 − e^{−t/RC})'], ['fig', 'plot', 'Charging: steep, then flat.', { k: 'rise', x: 't', y: 'V' }], ['h', 'Discharging'], ['eq', 'V = V_{0}e^{−t/RC}'], ['fig', 'plot', 'Discharging: each equal time takes an equal fraction.', { k: 'decay', x: 't', y: 'V' }], ['h', 'The time constant'], ['p', '$τ = RC$. Ohms times farads make seconds. After one τ a discharging capacitor has 37% left. After five, less than 1%.'],
    ['ex', '470 µF discharges through 10 kΩ from 12 V. What is the voltage after 4.7 s?', '$τ = 470 × 10^{−6} × 10^{4} = 4.7$ s. One time constant: $12 × 0.37 = 4.4$ V.'],
    ['tip', '37% left when emptying, 63% gained when filling. Read τ from a graph at 0.37 V₀. Or draw the tangent at the start: it cuts the time axis at τ.'],
    ['p', 'The half-life is $0.69 RC$. It is the same mathematics as cooling coffee and radium.'],
    ['p', 'Flash lamps, windscreen wipers and heart pacemakers keep time with an R and a C. Camera flashes charge for seconds, and spend it all in a thousandth of one.'],
    ['deep', 'A nerve is such a circuit. The skin of the cell is the capacitor and the salt water the resistor, with a time constant of about a thousandth of a second. That is why you cannot think infinitely fast, and why thick nerves, with less resistance, are the quick ones. The squid has one as thick as a pencil lead, for running away.'],
  ],
  exam: [
    ['R = 5.0 kΩ and C = 200 µF. What is the time constant, in seconds?', 1, 's', '5000 × 200 × 10⁻⁶ = 1.0 s.'],
    ['A capacitor at 10 V discharges for one time constant. What is its voltage, in V?', 10 / Math.E, 'V', '10 × 0.37 = 3.68 V.'],
    ['While a capacitor charges through a resistor, the current', ['is steady', 'starts large and falls', 'starts small and grows'], 1, 'Its own voltage opposes the battery’s.'],
    ['The gradient of ln V against t for a discharge is', ['RC', '−1/RC', 'V₀'], 1, 'ln V = ln V₀ − t/RC.'],
  ],
}),
make({
  id: 'fruit', ch: 13, name: 'The fruit battery', tag: 'Light a lamp with lemons.',
  chalk: ['two different metals', 'in series: volts add', 'the zinc is the fuel'],
  p: { a: 'zn', N: 1, load: 'none' }, T: 0, go: 'Read the voltmeter', view: { at: [0.02, 0, 0.12], w: 1.15, h: 0.44, el: 18 }, ctl: [O('a', 'With copper, use', [['zn', 'Zinc'], ['mg', 'Magnesium'], ['fe', 'Iron nail'], ['cu', 'Copper']]), S('N', 'Lemons in a row', '', 1, 5, 1), O('load', 'Joined to', [['none', 'Nothing'], ['led', 'Red LED']])],
  read: b => { const c = lemon(b.p.a), E = c.E * b.p.N, on = b.p.load === 'led', I = on && E > LED.E ? (E - LED.E) / (c.r * b.p.N + LED.r) : 0; return { a: PLATE[b.p.a][0], N: b.p.N, load: on ? 'LED' : '–', V: Math.max(0, n(on && I ? E - I * c.r * b.p.N : E, E ? 0.008 : 0, 2)), I: round(I * 1000, 2) }; }, cols: [['a', 'metal'], ['N', 'lemons', 0], ['load', 'load'], ['V', 'V / volts', 2], ['I', 'I / mA', 2]], show: (b, r) => [r.V.toFixed(2), 'volts'], sp: [0.42, -0.2, 0],
  scene(k, b) {
    const X = i => -0.32 + i * 0.15, L = Array.from({ length: 5 }, (_, i) => { const g = k.group([X(i), 0.05, 0]); const o = k.sph(0.045, k.paint('#f2cf2a', { roughness: 0.55 }), [0, 0, 0.042], g); o.scale.set(1.3, 0.95, 0.92); k.sph(0.012, k.paint('#e2bb1c', { roughness: 0.6 }), [0.058, 0, 0.042], g); const z = k.box(0.004, 0.02, 0.07, k.paint('#9aa8b2', { metalness: 0.7, roughness: 0.4 }), [-0.022, 0, 0.09], g), c = k.box(0.004, 0.02, 0.07, 'copper', [0.022, 0, 0.09], g); return { g, z, c }; }), w = Array.from({ length: 6 }, () => k.rope(0.0022, 'green')), led = k.group([0, -0.17, 0]); k.box(0.07, 0.045, 0.012, 'walnut', [0, 0, 0.006], led); const bulbm = k.lit('#ff2a1a', 0); k.cyl(0.011, 0.02, bulbm, [0, 0, 0.026], 'z', led); const cap = k.sph(0.011, bulbm, [0, 0, 0.036], led), halo = k.sph(0.035, k.paint('#ff3a2a', { transparent: true, opacity: 0.25, depthWrite: false, emissive: '#ff3a2a', emissiveIntensity: 1 }), [0, 0, 0.036], led); k.plate('LED', [0, -0.023, 0.007], 0.035, led);
    return () => { const N = b.p.N, r = lemon(b.p.a), E = r.E * N, on = b.p.load === 'led'; L.forEach((o, i) => { o.g.visible = i < N; k.colour(o.z, PLATE[b.p.a][2]); }); w.forEach((q, i) => { if (i < N - 1) q.set([X(i) + 0.022, 0.05, 0.122], [X(i + 1) - 0.022, 0.05, 0.122]); else if (i === 4) q.set([X(0) - 0.022, 0.05, 0.122], [-0.03, -0.17, 0.02]); else if (i === 5) q.set([X(N - 1) + 0.022, 0.05, 0.122], [0.03, -0.17, 0.02]); else q.set([0, 0, -3], [0, 0.01, -3]); }); led.visible = on; if (!on) { w[4].set([0, 0, -3], [0, 0.01, -3]); w[5].set([0, 0, -3], [0, 0.01, -3]); } const I = on && E > LED.E ? (E - LED.E) / (r.r * N + LED.r) * 1000 : 0; bulbm.emissiveIntensity = clamp(I * 5, 0, 3); halo.visible = I > 0.02; halo.material.opacity = clamp(I, 0, 0.35); };
  },
  steps: [
    W('You push two strips into a lemon and join a voltmeter. You get a voltage', ['with any two pieces of metal', 'only if the two metals are different', 'only if both are copper'], 1, 'The battery lives on a difference. Two equal metals pull equally, and nothing wins.'),
    M('Use one lemon with copper as one strip. Try all four metals as the other.', 'a', 4, ['zn', 'mg', 'fe', 'cu'].map(a => ({ a })), { where: r => r.N === 1 && r.load === '–', set: { N: 1, load: 'none' }, lock: ['N', 'load'], reveal: true }),
    M('Now zinc and copper, with one to five lemons in a row.', 'N', 5, [1, 2, 3, 4, 5].map(N => ({ N })), { where: r => r.a === 'Zinc' && r.load === '–', set: { a: 'zn', load: 'none' }, lock: ['a', 'load'] }),
    F('Plot the voltage against the number of lemons.', ['lemons', r => r.N], ['V / volts', r => r.V], true, 'V each', { where: r => r.a === 'Zinc' && r.load === '–' }),
    X('Light the red LED. It needs at least 1.7 V. Use zinc and copper, and as <i>few</i> lemons as will do.', [{ N: 2, load: 'led' }], r => r.load === 'LED' && r.I > 0 && r.N === 2 && r.a === 'Zinc', r => r.load !== 'LED' ? 'Join the LED.' : r.I === 0 ? 'No light. Too few volts.' : 'It is lit, but it could be done with fewer.', 'A light from two lemons! Barely, but it glows.', { set: { a: 'zn', N: 1, load: 'none' }, lock: ['a'] }),
    D('Use five lemons on the LED, and look at the current.', [{ N: 5, load: 'led' }], { set: { a: 'zn', load: 'led', N: 5 }, lock: ['a', 'load'], done: b => b.rows.length > b.flags.mark && last(b).N === 5 && last(b).load === 'LED' }),
    Q('A torch bulb needs 300 mA. A lemon’s internal resistance is about 1100 Ω. At most, how many milliamperes can one lemon of 0.92 V give, even short-circuited?', 'I', 'mA', () => 0.836, () => '0.92 ÷ 1100 = 0.836 × 10⁻³ A = 0.836 mA', 'So for a torch bulb you would need some 360 lemons side by side, besides those in a row. Volts are not enough. A battery must also be able to deliver.', { tol: 0.04 }),
  ],
  lesson: [
    ['p', 'About 1780 Luigi Galvani hung dead frogs’ legs by copper hooks from an iron railing, and they kicked. He thought that the electricity was in the frog. Alessandro Volta thought that it came from the two metals. To prove it he left out the frog. In 1800 he piled up discs of zinc, silver and wet card, and had the first battery.'], ['h', 'What happens'], ['p', 'Zinc gives up electrons more readily than copper. In the acid juice zinc atoms go into solution as ions and leave their electrons on the strip. These run through the wire to the copper. There hydrogen ions from the juice take them up.'], ['p', 'So the lemon is only the path between. <b>The energy comes from the zinc</b>, which is eaten away. The lemon is not the fuel.'],
    ['h', 'The order of metals'], ['p', 'Magnesium, aluminium, zinc, iron, tin, lead, copper, silver, gold: from eager to unwilling. The further apart two metals stand, the greater the voltage.'],
    ['fig', 'chain', 'The path of the charge.', { t: 'zinc|wire|copper|juice' }],
    ['ex', 'Three cells of 0.9 V and 1000 Ω each are in series. What are the EMF and the internal resistance?', '2.7 V and 3000 Ω. Volts add, but so do the resistances.'],
    ['tip', 'Cells in <b>series</b> give more voltage. Cells in <b>parallel</b> give the same voltage but a smaller internal resistance, so they can deliver more current and last longer.'],
    ['tip', 'Do not eat the lemon afterwards. It has zinc and copper dissolved in it.'],
    ['deep', 'A piece of aluminium foil bitten on by an old silver filling makes a battery in your mouth, and you feel it. In a ship, blocks of zinc are bolted to the iron hull. In sea water the zinc is eaten and the iron spared. The ship has been turned into a battery, with something cheap to die for it.'],
  ],
  exam: [
    ['How many volts do four 0.90 V cells in series give?', 3.6, 'V', '4 × 0.90 = 3.6 V.'],
    ['In a zinc–copper cell the energy comes from', ['the lemon’s sugar', 'the zinc dissolving', 'the copper'], 1, 'The zinc is used up.'],
    ['Two identical cells in parallel, compared with one, have', ['twice the EMF', 'the same EMF and half the internal resistance', 'half the EMF'], 1, 'They share the current.'],
    ['Two copper strips in one lemon give', ['0 V', 'about 0.9 V', 'about 1.8 V'], 0, 'There is no difference between them.'],
  ],
}),
make({
  id: 'solarcell', ch: 13, name: 'The solar cell', tag: 'Catch sunlight, and find out how much of it you can keep.',
  chalk: ['P = V I', 'efficiency = out / in', 'face the Sun'],
  p: { R: 10, th: 0, E: 1000 }, T: 0, go: 'Read both meters', view: { at: [0.02, 0.04, 0.12], w: 1.06, h: 0.46, el: 19 }, ctl: [S('R', 'Load', 'Ω', 0.5, 20, 0.5, 1), S('th', 'Tilt from the light', '°', 0, 80, 10), O('E', 'Light, W per m²', [[250, '250'], [500, '500'], [1000, '1000']])],
  read: b => { const [V, I] = solar(b.p.R, b.p.E, b.p.th); return { E: b.p.E, th: b.p.th, R: b.p.R, V: n(V, 0.004, 2), I: n(I, 0.0008, 3), P: round(V * I * 1000 + (Math.random() - 0.5) * 3, 0) }; }, cols: [['E', 'light', 0], ['th', 'tilt / °', 0], ['R', 'R / Ω', 1], ['V', 'V / volts', 2], ['I', 'I / A', 3], ['P', 'P / mW', 0]], show: (b, r) => [r.P, 'milliwatts'], sp: [0.44, -0.18, 0],
  scene(k, b) {
    const g = k.group([-0.2, 0.02, 0.1]); k.box(0.3, 0.008, 0.2, k.paint('#16264a', { metalness: 0.4, roughness: 0.25 }), [0, 0, 0], g); for (let i = -2; i <= 2; i++) k.box(0.0015, 0.0002, 0.196, 'alu', [i * 0.06, -0.0044, 0], g); for (let i = -4; i <= 4; i++) k.box(0.296, 0.0002, 0.0008, 'alu', [0, -0.0044, i * 0.022], g); k.box(0.31, 0.01, 0.006, 'alu', [0, 0, 0.103], g); k.box(0.31, 0.01, 0.006, 'alu', [0, 0, -0.103], g); k.cyl(0.005, 0.36, 'brass', [-0.2, 0.02, 0.1], 'x'); for (const s of [-1, 1]) k.box(0.012, 0.03, 0.12, 'walnut', [-0.2 + s * 0.18, 0.02, 0.06]);
    const A = k.meter([0.2, 0.2, 0], 'Ammeter', 0.8, 'A', 0.14), V = k.meter([0.38, 0.17, 0], 'Voltmeter', 3, 'V', 0.14); k.wire([[-0.05, 0.03, 0.02], [0.05, 0.1, 0.01], [0.17, 0.16, 0.02]], 'red', 0.003); k.wire([[-0.05, 0.05, 0.02], [0.1, 0.02, 0.01], [0.3, 0.05, 0.01], [0.35, 0.13, 0.02]], 'black', 0.003); const R = Array.from({ length: 15 }, () => k.ray('#ffe28a', 0.0014));
    return () => { const [v, i] = solar(b.p.R, b.p.E, b.p.th), a = (35 + b.p.th) * rad; g.rotation.x = -(35 * rad) + b.p.th * rad * 1; A.set(i); V.set(v); const d = [0, -Math.cos(35 * rad), Math.sin(35 * rad)]; R.forEach((r, j) => { const x = -0.32 + (j % 5) * 0.06, u = (Math.floor(j / 5) - 1) * 0.06, c = Math.cos(b.p.th * rad), y0 = 0.02 + u * Math.sin(g.rotation.x) * -1, z0 = 0.1 + u * Math.cos(g.rotation.x); r.set([x, y0 - 0.006, z0], [x, y0 + d[1] * 0.42, z0 + d[2] * 0.42]); r.alpha(0.15 + b.p.E / 1600); }); };
  },
  steps: [
    W('A solar panel lies in full sun. To get the most <i>power</i> from it, join it to a load that is', ['as small as possible', 'as large as possible', 'neither: somewhere between'], 2, 'With no resistance there is current but no voltage. With too much there is voltage but no current. Power needs both.'),
    M('Face the light squarely, at 1000 W per m². Read seven loads from 0.5 to 20 Ω.', 'R', 7, [0.5, 2, 3, 3.5, 4.5, 8, 20].map(R => ({ R })), { gap: 0.4, where: r => r.E === 1000 && r.th === 0, set: { th: 0, E: 1000 }, lock: ['th', 'E'], reveal: true, hint: 'Take several between 2 and 6 Ω.' }),
    P('Plot power against load. What shape is it?', ['R / Ω', r => r.R], ['P / mW', r => r.P], ['It keeps on rising', 'It rises to a peak and falls'], 1, 'The top is called the <b>maximum power point</b>. The box on the wall of a solar house spends all day hunting for it.', { where: r => r.E === 1000 && r.th === 0, curve: () => x => { const [v, i] = solar(Math.max(0.05, x), 1000, 0); return v * i * 1000; } }),
    X('Find the best load. Get at least 1070 mW.', [{ R: 4 }, { R: 3.5 }], r => r.P >= 1070, r => `${r.P} mW. ${r.R < 3.5 ? 'Try a larger load.' : 'Try another load nearby.'}`, 'That is the maximum power point.', { set: { th: 0, E: 1000 }, lock: ['th', 'E'] }),
    Q('The panel has 100 cm², which is 0.0100 m². So 10 W of light falls on it. What is its efficiency, in per cent?', 'η', '%', b => last(b).P / 100, b => `${(last(b).P / 1000).toFixed(2)} ÷ 10 × 100 = ${(last(b).P / 100).toFixed(1)}%`, 'A good modern panel reaches 22%. The best ever made, with many layers, is under 50%.'),
    M('Set the load to 0.5 Ω, where the current simply follows the light. Tilt the panel to five angles.', 'th', 5, [0, 20, 40, 60, 80].map(th => ({ th })), { where: r => r.R === 0.5 && r.E === 1000, set: { R: 0.5, E: 1000 }, lock: ['R', 'E'] }),
    F('Plot the current against the cosine of the tilt.', ['cos θ', r => Math.cos(r.th * rad)], ['I / A', r => r.I], true, 'A', { where: r => r.R === 0.5 && r.E === 1000, say: 'A tilted panel catches a narrower beam, by just this factor. It is also why winters are cold.' }),
  ],
  lesson: [
    ['p', 'In one hour more energy falls on the Earth from the Sun than all mankind uses in a year. The trouble is to catch it.'], ['h', 'How a cell works'], ['p', 'A solar cell is a large, flat diode of silicon. A photon that strikes it with enough energy knocks an electron free and leaves a hole. The field at the border between the two kinds of silicon pulls the electron one way and the hole the other. Join the two sides by a wire, and a current flows.'], ['p', 'Each cell gives about 0.6 V, whatever its size. Many are joined in series. The <b>current</b> depends on the area and on the light.'], ['fig', 'plot', 'Power against load: there is a best value.', { k: 'peak', x: 'R', y: 'P' }], ['h', 'Efficiency'], ['eq', 'η = \\frac{P_{out}}{P_{in}} = \\frac{VI}{E A}'],
    ['ex', 'A 1.6 m² panel gives 320 W in sunlight of 1000 W per m². Find its efficiency.', '$320 ÷ 1600 = 0.20$, or 20%.'],
    ['tip', 'Change cm² to m² by dividing by <b>10 000</b>, not by 100.'],
    ['h', 'Tilt'], ['p', 'Turned from the light by θ, the panel catches only cos θ of the beam. So panels in the north are set steep and those at the equator lie flat.'],
    ['p', 'Where does the rest go? Red photons beyond 1100 nm are too weak to free an electron. Blue ones are too strong, and the surplus becomes heat. These two alone take more than half.'],
    ['deep', 'Shockley and Queisser worked out in 1961 that a single layer of the best possible material can never pass 34%. The way round is to stack different materials, each catching its own part of the spectrum. A leaf, by the way, keeps about 1 or 2%.'],
  ],
  exam: [
    ['A panel gives 18 V and 5.0 A. What is its power, in W?', 90, 'W', '18 × 5.0 = 90 W.'],
    ['A panel of 0.50 m² gives 75 W in light of 1000 W m⁻². What is its efficiency, in per cent?', 15, '%', '75 ÷ 500 = 0.15 = 15%.'],
    ['When the light is halved, the short-circuit current of a cell', ['is halved', 'stays the same', 'is quartered'], 0, 'Half as many photons free half as many electrons.'],
    ['A panel is turned 60° away from facing the Sun. The light it catches is', ['a half', 'a third', 'unchanged'], 0, 'cos 60° = 0.5.'],
  ],
}),
make({
  id: 'scope', ch: 13, name: 'The oscilloscope', tag: 'A window through which you can watch a thousandth of a second go by.',
  chalk: ['T = divisions × time/div', 'f = 1 / T', 'peak = √2 × rms'],
  p: { tb: 1, vd: 2, src: 'A' }, secret: () => ({ f: rnd(300, 900, 10), v: rnd(1.6, 3.6, 0.1) }), T: 0, go: 'Note the picture', view: { at: [-0.04, 0, 0.21], w: 0.95, h: 0.42, el: 8 }, ctl: [O('src', 'Input', [['A', 'Generator'], ['mains', 'Mains'], ['x', 'Unknown']]), O('tb', 'Time per division', [[0.2, '0.2 ms'], [0.5, '0.5'], [1, '1'], [2, '2'], [5, '5']]), O('vd', 'Volts per division', [[0.5, '0.5'], [1, '1'], [2, '2'], [5, '5']])], change: still,
  read: b => { const q = SIG(b), T = 1000 / q.f / b.p.tb; return { src: { A: 'generator', mains: 'mains', x: 'unknown' }[b.p.src], tb: b.p.tb, vd: b.p.vd, w: T > 10 ? 'over 10' : n(T, 0.02, 1), h: q.v / b.p.vd > 4 ? 'off' : n(q.v / b.p.vd, 0.015, 1) }; }, cols: [['src', 'input'], ['tb', 'ms/div', 1], ['vd', 'V/div', 1], ['w', 'one wave / div', 1], ['h', 'peak / div', 1]], show: (b, r) => [typeof r.w === 'number' ? r.w.toFixed(1) : '> 10', 'divisions per wave'], sp: [0.36, -0.16, 0], sw: 0.22,
  scene(k, b) {
    k.rbox(0.56, 0.24, 0.36, 'iron', [-0.06, 0.13, 0.19]); const s = k.panel([-0.17, 0.005, 0.06], 0.3, 0.24, { px: 640, frame: 'black' }), knob = (x, z, r) => { const g = k.group([x, 0.0, z]); k.cyl(r, 0.024, 'black', [0, -0.002, 0], 'y', g); k.box(0.003, 0.002, r * 0.9, 'white', [0, -0.015, r * 0.5], g); return g; }, K1 = knob(0.1, 0.26, 0.028), K2 = knob(0.1, 0.16, 0.028); k.plate('Time', [0.165, 0.0, 0.26], 0.045); k.plate('Volts', [0.165, 0.0, 0.16], 0.045); knob(0.09, 0.07, 0.012); knob(0.13, 0.07, 0.012); knob(0.17, 0.07, 0.012); let tt = 0;
    return (dt = 0) => { tt += dt; const p = b.p, q = SIG(b); K1.rotation.y = [0.2, 0.5, 1, 2, 5].indexOf(p.tb) * 0.6 - 1.2; K2.rotation.y = [0.5, 1, 2, 5].indexOf(p.vd) * 0.6 - 0.9;
      s.draw([p.tb, p.vd, p.src, q.f, q.v].join(), (c, W, H) => { const u = W / 10; c.fillStyle = '#07180e'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(120,220,150,.28)'; c.lineWidth = 2; for (let i = 0; i <= 10; i++) { c.beginPath(); c.moveTo(i * u, 0); c.lineTo(i * u, H); c.stroke(); } for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(0, i * u); c.lineTo(W, i * u); c.stroke(); } c.strokeStyle = 'rgba(150,240,170,.6)'; c.beginPath(); c.moveTo(0, 4 * u); c.lineTo(W, 4 * u); c.moveTo(5 * u, 0); c.lineTo(5 * u, H); c.stroke(); for (let i = 0; i <= 50; i++) { c.beginPath(); c.moveTo(i * u / 5, 4 * u - 5); c.lineTo(i * u / 5, 4 * u + 5); c.stroke(); if (i <= 40) { c.beginPath(); c.moveTo(5 * u - 5, i * u / 5); c.lineTo(5 * u + 5, i * u / 5); c.stroke(); } }
        for (const [lw, col] of [[14, 'rgba(120,255,150,.22)'], [5, '#a8ffb8']]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let i = 0; i <= 640; i++) { const t = i / 64 * p.tb / 1000, y = 4 * u - q.v / p.vd * u * Math.sin(2 * Math.PI * q.f * t); c[i ? 'lineTo' : 'moveTo'](i, y); } c.stroke(); } }); };
  },
  steps: [
    W('You change the time base from 1 ms to 2 ms per division. On the screen you see', ['twice as many waves', 'half as many waves', 'taller waves'], 0, 'The same screen now covers twice the time, so twice as many waves fit in. The signal itself has not changed.'),
    M('The generator is on. Note its picture at three settings of the time base.', 'tb', 3, [0.5, 1, 2].map(tb => ({ tb })), { where: r => r.src === 'generator', set: { src: 'A', vd: 2 }, lock: ['src', 'vd'], reveal: true }),
    Q('At 1 ms per division one wave covers how many divisions? From that, what is the frequency, in hertz?', 'f', 'Hz', () => 250, b => `One wave takes ${last(b, r => r.src === 'generator' && r.tb === 1)?.w ?? 4} × 1 ms = 0.0040 s, so f = 1 ÷ 0.0040 = 250 Hz`, '', { hints: ['f = 1 ÷ T, with T in seconds.'] }),
    X('Now the mains, made safe by a transformer. Set the scope so that <i>two or more</i> whole waves are on the screen, and the peaks are between 2 and 4 divisions high.', [{ tb: 5, vd: 5 }], r => r.src === 'mains' && typeof r.w === 'number' && r.w <= 5 && typeof r.h === 'number' && r.h >= 2 && r.h <= 4, r => r.h === 'off' ? 'The peaks are off the screen. Use more volts per division.' : typeof r.w !== 'number' || r.w > 5 ? 'Too few waves. Use more time per division.' : 'The wave is too small to read well.', 'A well-set screen. Always fill it.', { set: { src: 'mains', tb: 1, vd: 2 }, lock: ['src'] }),
    Q('What is the frequency of the mains, in hertz?', 'f', 'Hz', () => 50, () => 'T = 4.0 div × 5 ms = 20 ms, f = 1 ÷ 0.020 = 50 Hz', 'In America it is 60.'),
    Q('The peak is 17.0 V. A voltmeter shows the r.m.s. value, peak ÷ √2. What does it show?', 'V', 'V', () => 12.02, () => '17.0 ÷ 1.414 = 12.0 V', 'The r.m.s. is the steady voltage that would give the same heat. The mains of 230 V really swings up to 325.'),
    D('Last, the unknown signal. Choose the best settings yourself and note it.', b => [{ tb: 0.5, vd: 1 }], { set: { src: 'x', tb: 2, vd: 5 }, lock: ['src'], done: b => b.rows.length > b.flags.mark && typeof last(b).w === 'number' && last(b).w >= 2 && typeof last(b).h === 'number' && last(b).h >= 1.4, hint: 'One wave should cover at least 2 divisions, and the peak at least 1.4.' }),
    Q('What is its frequency, in hertz?', 'f', 'Hz', b => 1000 / (last(b).w * last(b).tb), b => `T = ${last(b).w} × ${last(b).tb} ms = ${(last(b).w * last(b).tb).toFixed(2)} ms, f = 1000 ÷ ${(last(b).w * last(b).tb).toFixed(2)} = ${(1000 / (last(b).w * last(b).tb)).toFixed(0)} Hz`, '', { tol: 0.04, truth: b => b.p.f, tt: b => b.p.f * 0.05 }),
  ],
  lesson: [
    ['p', 'Karl Ferdinand Braun, in 1897, let a beam of electrons draw a bright spot on a glass screen, and bent it to and fro with a magnet. The spot could follow changes that no needle ever could. From that tube came television, radar and this instrument.'], ['h', 'Two axes'], ['p', 'The spot runs steadily from left to right, so that <b>across</b> is time. The signal pushes it up and down, so that <b>up</b> is voltage. It draws a graph of V against t, thousands of times a second, always on top of itself.'], ['fig', 'wave', 'Across: the period. Up: the peak voltage.', {}], ['h', 'Reading it'], ['p', 'Count squares and multiply by the setting of the knob.'], ['eq', 'T = \\t{divisions across} × \\t{time/div}     f = \\frac{1}{T}'], ['eq', 'V_{0} = \\t{divisions up} × \\t{volts/div}'],
    ['ex', 'One wave covers 5.0 divisions at 0.20 ms per division, and the peak is 3.0 divisions up at 2 V per division.', 'T = 1.0 ms, so f = 1000 Hz. The peak is 6.0 V.'],
    ['tip', 'Measure from the <b>middle</b> line to the top, or take the whole height and halve it. Peak-to-peak is twice the peak. Many marks are lost by a factor of two.'],
    ['tip', 'To measure the period better, take several waves across the screen and divide.'],
    ['h', 'r.m.s.'], ['eq', 'V_{rms} = \\frac{V_{0}}{\\sqrt{2}}'], ['p', 'Power goes as the square of the voltage. The average of the square of a sine is one half. Take the root, and there is the √2.'],
    ['deep', 'Every measurement of a fast thing becomes, in the end, a picture on such a screen. The first pulsar was a “bit of scruff” on a chart. The first gravitational wave was a wiggle of a fifth of a second. When you learn to read a trace you learn to see what is too quick for eyes.'],
  ],
  exam: [
    ['One wave covers 4.0 divisions at 5.0 ms per division. What is the frequency, in Hz?', 50, 'Hz', 'T = 20 ms, f = 1 ÷ 0.020 = 50 Hz.'],
    ['The peak is 2.5 divisions up at 2.0 V per division. What is the peak voltage, in V?', 5, 'V', '2.5 × 2.0 = 5.0 V.'],
    ['A supply has a peak of 325 V. What is its r.m.s. value, in V?', 229.8, 'V', '325 ÷ 1.414 = 230 V.'],
    ['The time base is changed from 2 ms to 1 ms per division. The waves on the screen look', ['wider', 'narrower', 'taller'], 0, 'Each wave now covers twice as many divisions.'],
  ],
}),
];
function GAL(b) { const Rl = b.p.side === 'no' ? b.p.x : b.p.R, Rr = b.p.side === 'no' ? b.p.R : b.p.x; return clamp((Rl / (Rl + Rr) - b.p.l / 100) * 36, -10, 10); }
function rcT(b) { return b.p.R * (b.p.C === 'x' ? b.p.hid : 1000) / 1000; }
function rcV(b, t) { const e = Math.exp(-t / rcT(b)); return 9 * (b.p.m === 'dis' ? e : 1 - e); }
function SIG(b) { return { A: { f: 250, v: 5 }, mains: { f: 50, v: 17 }, x: { f: b.p.f, v: b.p.v } }[b.p.src]; }
