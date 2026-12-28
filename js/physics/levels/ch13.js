// Chapter 13. Electric circuits, first part
import { make, S, O, W, M, F, P, Q, D, X, Z, n, rad, round, rnd, pickOne, clamp, last } from '../make.js';
import { testbed, loop, flow, bulb, leads, VIEW } from './elec.js';
import { still } from './light.js';

const lampI = v => 0.35 * Math.sign(v) * (Math.abs(v) / 6) ** 0.55, diodeI = v => v < 0 ? 0 : 0.6 * Math.log1p(Math.exp((v - 0.68) / 0.045)) * 0.045 / 0.3;
const COMP = { res: ['Resistor', v => v / 15], lamp: ['Filament lamp', lampI], dio: ['Diode', diodeI] };
const SER = [10, 20], par = r => 1 / r.reduce((s, q) => s + 1 / q, 0), BR = [12, 24, 36];
const METAL = { con: ['Constantan', 49, '#c9b08a'], nic: ['Nichrome', 110, '#a8a29a'], cu: ['Copper', 1.72, '#c8713a'], x: ['Unknown', 0, '#9aa4ac'] }, HIDE = [['iron', 9.7], ['tungsten', 5.6], ['manganin', 43], ['platinum', 10.6], ['tantalum', 13.1], ['nickel', 6.99], ['lead', 20.8]];
const rho = b => b.p.met === 'x' ? b.p.hid[1] : METAL[b.p.met][1], wireR = b => rho(b) * 1e-8 * b.p.L / 100 / (Math.PI * (b.p.d / 2000) ** 2);
const ntc = T => 10000 * Math.exp(3950 * (1 / (T + 273.15) - 1 / 298.15)), pt = T => 100 * (1 + 0.00385 * T), ldr = r => 4000 * (r / 100) ** 1.6 * 2.5;
const twoCells = (E1, E2) => { const I1 = (E1 * (20 + 30) - E2 * 30) / (10 * 20 + 10 * 30 + 20 * 30), I2 = (E2 * (10 + 30) - E1 * 30) / 1100; return [I1, I2, I1 + I2]; };

export default [
make({
  id: 'ohm', ch: 13, name: 'Ohm’s law', tag: 'A schoolmaster’s law, so simple that his minister called it “naked fancies”.',
  chalk: ['V = I R', 'gradient of V against I = R', 'at steady temperature'],
  p: { V: 2, r: 'A' }, secret: () => ({ hid: rnd(8, 60, 1) }), T: 0, go: 'Read both meters', view: VIEW, ctl: [S('V', 'Supply', 'V', 0, 12, 1), O('r', 'Resistor', [['A', 'A'], ['B', 'B']])],
  read: b => { const R = b.p.r === 'A' ? 22 : b.p.hid; return { r: b.p.r, V: n(b.p.V, b.p.V ? 0.03 : 0, 2), I: Math.max(0, n(b.p.V / R, b.p.V ? 0.0015 : 0, 3)) }; }, cols: [['r', 'resistor'], ['V', 'V / volts', 2], ['I', 'I / amps', 3]], show: (b, r) => [r.I.toFixed(3), 'amperes'], sp: [0.42, -0.06, 0],
  scene(k, b) { const c = testbed(k, ['Ammeter', 1, 'A'], ['Voltmeter', 12, 'V']), A = k.resistor([0, -0.14, 0], 'A'), B = k.resistor([0, -0.14, 0], 'B', undefined, 'blue'); return (dt = 0) => { const R = b.p.r === 'A' ? 22 : b.p.hid, I = b.p.V / R; A.visible = b.p.r === 'A'; B.visible = !A.visible; c.A.set(I); c.V.set(b.p.V); c.fl.move(dt, I * 0.5); }; },
  steps: [
    W('A resistor passes 0.1 A at 2 V. You turn the supply up to 6 V. The current becomes', ['0.1 A, for the resistor is the same', '0.3 A', '0.9 A'], 1, 'Three times the push, three times the flow. That is all there is to Ohm’s law, and it took ten years to be believed.'),
    M('Take resistor A through six voltages from 0 to 12 V.', 'V', 6, [0, 2, 4, 7, 10, 12].map(V => ({ V })), { gap: 0.6, where: r => r.r === 'A', set: { r: 'A' }, lock: ['r'], reveal: true }),
    F('Plot voltage against current.', ['I / A', r => r.I], ['V / volts', r => r.V], true, 'Ω', { where: r => r.r === 'A' }),
    Q('The gradient is the resistance. What current would a 230 V supply drive through A, if it did not burn?', 'I', 'A', b => 230 / b.fit.m, b => `230 ÷ ${b.fit.m.toFixed(1)} = ${(230 / b.fit.m).toFixed(1)} A`, 'It would burn. That is 2400 watts in a thing the size of a bean.', { truth: 230 / 22, tt: 0.4 }),
    M('Now resistor B, at five voltages.', 'V', 5, [2, 4, 6, 9, 12].map(V => ({ V })), { gap: 0.6, where: r => r.r === 'B', set: { r: 'B' }, lock: ['r'] }),
    F('Plot B.', ['I / A', r => r.I], ['V / volts', r => r.V], true, 'Ω', { where: r => r.r === 'B' }),
    Q('What is the resistance of B, in ohms?', 'R', 'Ω', b => b.fit.m, b => `The gradient is ${b.fit.m.toFixed(1)} Ω`, b => b.p.hid > 22 ? 'Steeper than A: more volts are needed for each ampere.' : 'Less steep than A: fewer volts are needed for each ampere.', { truth: b => b.p.hid, tt: 1.6 }),
  ],
  lesson: [
    ['p', 'Georg Ohm taught mathematics in a school at Cologne, and made his own wires and his own meters. In 1827 he published his law. The Minister of Education said that a professor who preached such heresies was unworthy to teach science. Ohm resigned and lived poorly. Fourteen years later the Royal Society gave him its highest medal.'], ['h', 'Three quantities'], ['p', '<b>Current</b> $I$ is the flow of charge, in amperes: coulombs per second. <b>Voltage</b> $V$ is the push, in volts: joules per coulomb. <b>Resistance</b> $R$, in ohms, tells how many volts are needed for each ampere.'], ['eq', 'V = IR'], ['fig', 'circ', 'The ammeter stands in the line. The voltmeter stands across.', { s: 'B A R', p: 'R V' }],
    ['ex', 'A 12 V battery drives 0.40 A through a lamp. What is its resistance?', '$R = V/I = 12 ÷ 0.40 = 30$ Ω.'],
    ['h', 'Two meters, two places'], ['p', 'An <b>ammeter</b> goes <i>in series</i>, so that all the current passes through it. Its own resistance is very small. A <b>voltmeter</b> goes <i>in parallel</i>, across the part you ask about. Its resistance is very large.'],
    ['tip', 'State the law with its condition: current is proportional to voltage <b>if the temperature does not change</b>. No condition, no mark.'],
    ['p', 'Watch the yellow beads. They go the way of <b>conventional current</b>, from plus to minus. Franklin guessed that direction, and guessed wrong. The electrons in the wire go the other way.'],
    ['deep', 'How fast do the electrons go? In a common wire carrying one ampere, slower than a tenth of a millimetre a second. A snail would leave them far behind. Yet the lamp lights at once, for the wire is full of electrons already, like a pipe full of water. It is the push that travels, almost as fast as light.'],
  ],
  exam: [
    ['What voltage drives 0.25 A through 48 Ω?', 12, 'V', '0.25 × 48 = 12 V.'],
    ['How much charge passes in 2.0 minutes at 0.50 A, in coulombs?', 60, 'C', 'Q = It = 0.50 × 120 = 60 C.'],
    ['An ideal voltmeter has a resistance that is', ['zero', 'very large', 'equal to the resistor'], 1, 'It must draw almost no current.'],
    ['Ohm’s law holds for a metal wire only if', ['the temperature is constant', 'the wire is straight', 'the current is small and alternating'], 0, 'Resistance changes with temperature.'],
  ],
}),
make({
  id: 'ivcurves', ch: 13, name: 'I–V curves', tag: 'Every component has a signature. Learn to read three of them.',
  chalk: ['straight: a resistor', 'S-shape: a lamp', 'one way only: a diode'],
  p: { c: 'res', V: 1 }, T: 0, go: 'Read both meters', view: { at: [0.02, 0.1, 0.16], w: 1.1, h: 0.62, el: 20 }, ctl: [O('c', 'Component', Object.entries(COMP).map(([q, v]) => [q, v[0]])), S('V', 'Voltage', 'V', -6, 6, 0.1, 1)],
  read: b => { const V = b.p.c === 'dio' ? Math.min(b.p.V, 0.86) : b.p.V, I = COMP[b.p.c][1](V) * 1000; return { c: COMP[b.p.c][0], V: round(V, 2), I: n(I, Math.abs(I) * 0.004 + (I ? 0.2 : 0), 0) }; }, cols: [['c', 'component'], ['V', 'V / volts', 2], ['I', 'I / mA', 0]], show: (b, r) => [r.I, 'milliamperes'], sp: [0.42, -0.1, 0],
  scene(k, b) {
    const c = loop(k, -0.34, -0.14, 0.34, 0.12); k.supply([-0.27, 0.19, 0]); const R = k.resistor([0, -0.14, 0], '15 Ω'), L = bulb(k, [0, -0.14, 0], '6 V'), Dd = k.group([0, -0.14, 0]); k.box(0.11, 0.05, 0.01, 'walnut', [0, 0, 0.005], Dd); k.cyl(0.011, 0.04, 'black', [0, 0, 0.026], 'x', Dd); k.cyl(0.0115, 0.006, 'white', [0.012, 0, 0.026], 'x', Dd); k.plate('Diode', [0, -0.0255, 0.0065], 0.045, Dd);
    const tr = k.trace([0.08, 0.3, 0.02], 0.56, 0.36, ['V / volts', 6, 2, -6], ['I / mA', 400, 200, -400]);
    return (dt = 0) => { const r = b.p.c, V = r === 'dio' ? Math.min(b.p.V, 0.86) : b.p.V, I = COMP[r][1](V); R.visible = r === 'res'; L.group.visible = r === 'lamp'; Dd.visible = r === 'dio'; L.set(Math.abs(V * I) / 2.1); c.move(dt, I * 1.2);
      const cs = { Resistor: '#2f62b5', 'Filament lamp': '#c8702a', Diode: '#2e7d4f' }; tr.draw(r + V + b.rows.length, [{ c: '#8a7a5a', w: 2, p: [[-6, 0], [6, 0]] }, { c: '#8a7a5a', w: 2, p: [[0, -400], [0, 400]] }, ...Object.entries(cs).map(([m, col]) => { const p = b.rows.filter(q => q.c === m).map(q => [q.V, clamp(q.I, -400, 400)]); return { c: col, dots: 1, p }; }), { c: '#a6231c', dots: 1, p: [[V, clamp(I * 1000, -400, 400)]] }], b.flags.curves ? (g, X, Y) => { Object.values(COMP).forEach(([m, f]) => { g.strokeStyle = cs[m]; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 120; i++) { const v = -6 + i / 10; g[i ? 'lineTo' : 'moveTo'](X(v), Y(clamp(f(v) * 1000, -400, 400))); } g.stroke(); }); } : null); };
  },
  steps: [
    W('You double the voltage on a filament lamp from 3 V to 6 V. The current', ['doubles', 'grows, but by less than double', 'does not change'], 1, 'The filament grows white-hot, and its shaking atoms get in the way of the electrons. Hot metal resists more.'),
    M('The resistor first. Five readings, some with the voltage reversed.', 'V', 5, [-6, -3, 1, 3, 6].map(V => ({ V })), { gap: 0.9, where: r => r.c === 'Resistor', also: b => b.rows.some(r => r.c === 'Resistor' && r.V < 0), set: { c: 'res' }, lock: ['c'], hint: 'Take at least one with a negative voltage.' }),
    M('Next the filament lamp. Seven readings, reversed ones too.', 'V', 7, [-6, -3, -1, 1, 2, 4, 6].map(V => ({ V })), { gap: 0.4, where: r => r.c === 'Filament lamp', also: b => b.rows.some(r => r.c === 'Filament lamp' && r.V < 0), set: { c: 'lamp' }, lock: ['c'], reveal: true, hint: 'Take at least one with a negative voltage.' }),
    Q('What is the resistance of the lamp at 6.0 V, in ohms?', 'R', 'Ω', () => 6 / 0.35, () => '6.0 ÷ 0.350 = 17.1 Ω', 'At 1 V it is only about 8 Ω. R is V divided by I <i>at that point</i>. It is not the gradient of the curve.', { tol: 0.04 }),
    M('Last the diode. Take six readings between −2 V and +1 V. A guard keeps it from burning out.', 'V', 6, [-2, 0, 0.5, 0.7, 0.8, 0.9].map(V => ({ V })), { gap: 0.045, where: r => r.c === 'Diode', set: { c: 'dio', V: 0 }, lock: ['c'], also: b => b.rows.some(r => r.c === 'Diode' && r.V < 0) && b.rows.some(r => r.c === 'Diode' && r.I > 50), hint: 'One negative, and several between 0.5 and 0.9 V, where things happen.' }),
    Z('At about what voltage does the diode begin to conduct?', ['0 V', '0.6 V', '3 V'], 1, 'This is so for every silicon diode. Below it almost nothing passes, and backwards nothing at all.', { hint: 'Compare your readings at 0.5 and 0.7 V.' }),
    X('Predict, then test: find a voltage at which the lamp and the 15 Ω resistor carry the <i>same</i> current, to within 12 mA. Show it with the lamp.', [{ c: 'lamp', V: 4.5 }], r => r.c === 'Filament lamp' && Math.abs(r.V) > 1 && Math.abs(Math.abs(r.I) - Math.abs(r.V) / 15 * 1000) < 12, r => r.c !== 'Filament lamp' ? 'Show it with the lamp.' : `The lamp carries ${r.I} mA. The resistor would carry ${round(r.V / 15 * 1000, 0)} mA.`, 'There the two curves meet.', { enter: b => { b.flags.curves = 1; }, set: { c: 'lamp', V: 2 } }),
  ],
  lesson: [
    ['p', 'Ohm’s law is not a law of all nature. It is the good behaviour of some materials. Many useful things disobey it, and are useful <i>because</i> they do.'], ['h', 'Three signatures'], ['p', '<b>A resistor</b> at steady temperature gives a straight line through the origin. It is <b>ohmic</b>.'], ['fig', 'plot', 'Resistor: straight.', { k: 'line', x: 'V', y: 'I' }], ['p', '<b>A filament lamp</b> gives a curve that bends over. As it heats, the metal ions shake harder, the electrons collide more often, and the resistance rises.'], ['fig', 'plot', 'Lamp: the curve bends towards the V-axis.', { k: 'bulb', x: 'V', y: 'I' }], ['p', '<b>A diode</b> lets current pass one way only, and only above about 0.6 V.'], ['fig', 'plot', 'Diode: nothing, and then a great deal.', { k: 'diode', x: 'V', y: 'I' }],
    ['ex', 'A lamp takes 0.20 A at 1.0 V and 0.50 A at 6.0 V. Find its resistance at each.', '$1.0 ÷ 0.20 = 5$ Ω and $6.0 ÷ 0.50 = 12$ Ω.'],
    ['tip', 'On a curved graph find R by $V ÷ I$ at the point. Do <b>not</b> draw a tangent. The mark scheme says so every year.'],
    ['tip', 'Look which quantity is on which axis. If V is on the y-axis, a lamp’s curve bends <b>up</b>.'],
    ['deep', 'In a diode two kinds of silicon meet: one with spare electrons, one with places for them. At the border they fill up and leave a no-man’s-land. A forward voltage thins it, a backward one widens it. Put two such borders back to back, and you have a transistor. The device in front of you has several thousand million.'],
  ],
  exam: [
    ['A lamp takes 0.40 A at 12 V. What is its resistance at that point, in ohms?', 30, 'Ω', '12 ÷ 0.40 = 30 Ω.'],
    ['The resistance of a filament lamp rises with current because', ['the filament gets hotter', 'electrons are used up', 'the voltage falls'], 0, 'The ions vibrate more.'],
    ['A diode connected in reverse has a resistance that is', ['zero', 'very large', 'the same as forward'], 1, 'Almost no current flows.'],
    ['An ohmic conductor has an I–V graph that is', ['a straight line through the origin', 'any straight line', 'a curve through the origin'], 0, 'Current is proportional to voltage.'],
  ],
}),
make({
  id: 'series', ch: 13, name: 'Series circuits', tag: 'One road, no turnings. Every electron must pay every toll.',
  chalk: ['same current everywhere', 'voltages add up', 'R = R₁ + R₂ + R₃'],
  p: { v: 'cell', a: 'P' }, secret: () => ({ r3: rnd(12, 50, 1) }), T: 0, go: 'Read both meters', view: VIEW, ctl: [O('a', 'Ammeter at', ['P', 'Q', 'T']), O('v', 'Voltmeter across', [['cell', 'Battery'], ['r1', '10 Ω'], ['r2', '20 Ω'], ['r3', 'R₃']])],
  read: b => { const I = 12 / (30 + b.p.r3), V = { cell: 12, r1: 10 * I, r2: 20 * I, r3: b.p.r3 * I }[b.p.v]; return { a: b.p.a, v: { cell: 'battery', r1: '10 Ω', r2: '20 Ω', r3: 'R₃' }[b.p.v], I: n(I * 1000, 0.4, 0), V: n(V, 0.012, 2) }; }, cols: [['a', 'ammeter'], ['I', 'I / mA', 0], ['v', 'across'], ['V', 'V / volts', 2]], show: (b, r) => [r.V.toFixed(2), 'volts'], sp: [0.5, -0.16, 0],
  scene(k, b) {
    const fl = loop(k, -0.34, -0.14, 0.34, 0.2), I = 12 / (30 + b.p.r3); k.battery([-0.1, 0.2, 0.004], 3); k.resistor([-0.2, -0.14, 0], '10 Ω'); k.resistor([0, -0.14, 0], '20 Ω', undefined, 'blue'); k.resistor([0.2, -0.14, 0], 'R₃', undefined, 'green'); const A = k.meter([0, 0, 0], 'Ammeter', 300, 'mA', 0.11), V = k.meter([0.03, 0.06, 0], 'Voltmeter', 12, 'V', 0.13), r = [k.rope(0.0025, 'red'), k.rope(0.0025, 'black')], at = { P: [-0.34, 0.03], Q: [0.1, -0.14], T: [0.34, 0.03] };
    Object.entries(at).forEach(([q, p]) => k.plate(q, [p[0] + (q === 'P' ? -0.045 : q === 'T' ? 0.05 : 0), p[1] - 0.045, 0.01], 0.03));
    return (dt = 0) => { const p = at[b.p.a]; A.group.position.set(p[0], p[1] + (b.p.a === 'Q' ? 0.03 : 0), 0); A.group.rotation.z = 0; A.set(I * 1000); const v = b.p.v; V.set({ cell: 12, r1: 10 * I, r2: 20 * I, r3: b.p.r3 * I }[v]); const [x, y, w] = { cell: [0, 0.2, 0.14], r1: [-0.2, -0.14, 0.05], r2: [0, -0.14, 0.05], r3: [0.2, -0.14, 0.05] }[v]; r[0].set([0, 0.03, 0.02], [x - w, y, 0.03]); r[1].set([0.06, 0.03, 0.02], [x + w, y, 0.03]); fl.move(dt, 0.12); };
  },
  steps: [
    W('Three resistors stand one after another. The current just before the first is 0.2 A. After the third it is', ['less, for some has been used up', 'just the same', 'zero'], 1, 'Current is not used up. What went in must come out. Energy is what is spent.'),
    M('Put the ammeter at P, then Q, then T.', 'a', 3, ['P', 'Q', 'T'].map(a => ({ a })), { reveal: true }),
    M('Now move the voltmeter: across the battery, then across each resistor.', 'v', 4, ['cell', 'r1', 'r2', 'r3'].map(v => ({ v })), {}),
    Q('Add the three resistor voltages. What is the sum, in volts?', 'V', 'V', b => ['10 Ω', '20 Ω', 'R₃'].reduce((s, q) => s + last(b, r => r.v === q).V, 0), b => { const v = ['10 Ω', '20 Ω', 'R₃'].map(q => last(b, r => r.v === q).V); return `${v.map(x => x.toFixed(2)).join(' + ')} = ${v.reduce((s, x) => s + x, 0).toFixed(2)} V`; }, 'The battery’s voltage, neither more nor less. The volts are shared out.', { truth: 12, tt: 0.12 }),
    Q('How large is R₃, in ohms? Use its voltage and the current.', 'R₃', 'Ω', b => last(b, r => r.v === 'R₃').V / last(b).I * 1000, b => `R₃ = ${last(b, r => r.v === 'R₃').V} ÷ ${(last(b).I / 1000).toFixed(3)} = ${(last(b, r => r.v === 'R₃').V / last(b).I * 1000).toFixed(1)} Ω`, '', { truth: b => b.p.r3, tt: 0.6 }),
    Q('What is the total resistance of the circuit, in ohms?', 'R', 'Ω', b => 30 + b.p.r3, b => `12 V ÷ ${(12 / (30 + b.p.r3)).toFixed(4)} A = ${(30 + b.p.r3).toFixed(0)} Ω, or 10 + 20 + ${b.p.r3}`, 'In series, resistances simply add.', { tol: 0.03 }),
    Z('One resistor burns out and leaves a gap. The current in the others', ['stops', 'rises', 'is the same'], 0, 'One road, and the bridge is down. Old strings of Christmas lights died in this way, all together.', { hint: 'Is there any other path?' }),
  ],
  lesson: [
    ['p', 'Think of a mountain railway. An engine hauls trucks up to a height, and they roll down through one station after another to the bottom, where the engine takes them again. The battery is the engine. Height is voltage. The trucks are the charge.'], ['h', 'Current: one value'], ['p', 'There is only one way round, and charge cannot pile up or vanish. So the current is <b>the same at every point</b>.'], ['fig', 'circ', 'Three resistors in series.', { s: 'B R R R' }], ['h', 'Voltage: shared'], ['p', 'Each coulomb is given 12 joules by a 12 V battery, and must spend precisely 12 joules on its way round. So the voltages <b>add up</b> to that of the battery. The largest resistor takes the largest share.'], ['eq', 'V = V_{1} + V_{2} + V_{3}     R = R_{1} + R_{2} + R_{3}'],
    ['ex', '10 Ω and 30 Ω are in series on 8.0 V. Find the current and the voltage on each.', '$I = 8.0 ÷ 40 = 0.20$ A. The voltages are 2.0 V and 6.0 V. Check: they add to 8.0 V.'],
    ['tip', 'Work in this order: (1) total resistance, (2) the current, (3) each voltage by V = IR. Then check that they add up.'],
    ['tip', 'In series the <b>larger</b> resistor gets hotter: $P = I^{2}R$ with the same I. In parallel it is the smaller.'],
    ['deep', 'How does the first resistor “know” that there are two more behind it? It does not, at the first instant. When the switch closes a wave runs round, and charges heap up a very little at every place where the way is too narrow. In some thousand-millionths of a second these heaps have arranged the fields so that the same current flows everywhere. Then nothing changes any more.'],
  ],
  exam: [
    ['15 Ω and 25 Ω are in series on 12 V. What is the current, in A?', 0.3, 'A', '12 ÷ 40 = 0.30 A.'],
    ['In that circuit, what is the voltage across the 25 Ω resistor, in V?', 7.5, 'V', '0.30 × 25 = 7.5 V.'],
    ['Adding a further resistor in series makes the current', ['larger', 'smaller', 'the same'], 1, 'The total resistance has grown.'],
    ['In a series circuit, which is the same for every component?', ['Voltage', 'Current', 'Power'], 1, 'There is only one path.'],
  ],
}),
make({
  id: 'parallel', ch: 13, name: 'Parallel circuits', tag: 'Open a second door and more people get through, not fewer.',
  chalk: ['same voltage everywhere', 'currents add up', '1/R = 1/R₁ + 1/R₂'],
  p: { on: 1, a: 'main' }, T: 0, go: 'Read the ammeter', view: { at: [0.02, 0.08, 0.06], w: 1.02, h: 0.52, el: 32 }, ctl: [O('on', 'Lamps joined', [[1, '1'], [2, '2'], [3, '3']]), O('a', 'Ammeter in', [['main', 'Main wire'], ['0', 'Lamp 1'], ['1', 'Lamp 2'], ['2', 'Lamp 3']])], change: still,
  read: b => { const I = i => i < b.p.on ? 6 / BR[i] : 0, v = b.p.a === 'main' ? I(0) + I(1) + I(2) : I(+b.p.a); return { on: b.p.on, a: b.p.a === 'main' ? 'main wire' : `lamp ${+b.p.a + 1}`, I: v ? n(v * 1000, 0.6, 0) : 0 }; }, cols: [['on', 'lamps', 0], ['a', 'ammeter in'], ['I', 'I / mA', 0]], show: (b, r) => [r.I, 'milliamperes'], sp: [0.42, -0.06, 0],
  scene(k, b) {
    const z = 0.024, X0 = -0.34, X1 = 0.28, Y = [-0.16, -0.04, 0.08], yb = 0.22, rail = (a, c) => k.rope(0.0026, 'copper').set([...a, z], [...c, z]); rail([X0, yb], [X1, yb]); rail([X0, Y[0]], [X0, yb]); rail([X1, Y[0]], [X1, yb]); Y.forEach(y => { rail([X0, y], [X1, y]); for (const x of [X0, X1]) k.cyl(0.006, 0.03, 'brass', [x, y, 0.015]); }); k.battery([-0.12, yb, 0.004], 2); const L = Y.map((y, i) => bulb(k, [0.02, y, 0], `${BR[i]} Ω`)), A = k.meter([0, 0, 0], 'Ammeter', 1200, 'mA', 0.1);
    const F1 = Y.map((y, i) => flow(k, [[X0, yb, z + 0.005], [X0, y, z + 0.005], [X1, y, z + 0.005], [X1, yb, z + 0.005], [X0, yb, z + 0.005]], [30, 15, 10][i])); const lev = Y.map(y => { const g = k.group([-0.2, y, z]); k.box(0.07, 0.008, 0.005, 'brass', [0.035, 0, 0], g); k.cyl(0.006, 0.02, 'black', [0.07, 0, 0.01], 'z', g); return g; });
    return (dt = 0) => { const at = b.p.a === 'main' ? [0.28, 0.155] : [0.18, Y[+b.p.a]]; A.group.position.set(at[0], at[1] + 0.02, 0); let t = 0; Y.forEach((y, i) => { const on = i < b.p.on; L[i].set(on ? 0.9 * 12 / BR[i] + 0.25 : 0); F1[i].move(dt, 6 / BR[i] * 0.35, on); lev[i].rotation.y += ((on ? 0 : -0.7) - lev[i].rotation.y) * 0.2; if (on) t += 6 / BR[i]; }); A.set((b.p.a === 'main' ? t : +b.p.a < b.p.on ? 6 / BR[+b.p.a] : 0) * 1000); };
  },
  steps: [
    W('One lamp is lit by a 6 V battery. You join a second lamp beside it, in parallel. The current from the battery', ['falls, for there is more to push through', 'is shared, and so stays the same', 'rises'], 2, 'Every new path is one more way through. So the total resistance goes <i>down</i>.'),
    M('With the ammeter in the main wire, join one, two and three lamps.', 'on', 3, [1, 2, 3].map(on => ({ on })), { where: r => r.a === 'main wire', set: { a: 'main' }, lock: ['a'], reveal: true }),
    M('With all three lit, put the ammeter in each branch in turn.', 'a', 3, ['0', '1', '2'].map(a => ({ a })), { where: r => r.on === 3 && r.a !== 'main wire', set: { on: 3 }, lock: ['on'] }),
    Q('Add the three branch currents, in mA.', 'I', 'mA', b => [1, 2, 3].reduce((s, i) => s + last(b, r => r.on === 3 && r.a === 'lamp ' + i).I, 0), b => { const v = [1, 2, 3].map(i => last(b, r => r.on === 3 && r.a === 'lamp ' + i).I); return `${v.join(' + ')} = ${v.reduce((s, x) => s + x, 0)} mA`; }, 'The same as in the main wire. At a junction nothing is lost.', { truth: 6 / 12 * 1000 + 250 + 1000 / 6, tt: 4 }),
    Q('What single resistor would draw the same current from 6.0 V, in ohms?', 'R', 'Ω', () => par(BR), () => '6.0 ÷ 0.917 = 6.55 Ω, and 1/12 + 1/24 + 1/36 = 0.1528 = 1/6.55', 'It is smaller than the smallest of the three. Always check that.', { tol: 0.03, hints: ['R = V ÷ I, with the current in the main wire.'] }),
    Z('When the second and third lamps were joined, lamp 1 became', ['dimmer', 'brighter', 'neither'], 2, 'It has the whole 6 V, whatever its neighbours do. That is why houses are wired in parallel.', { hint: 'Look at lamp 1 as you change the number of lamps.' }),
  ],
  lesson: [
    ['p', 'In the first days of electric lighting nearly everyone thought that a town must be lit in series, like beads on a string. Edison saw that this was hopeless. If one lamp went out, the street went dark. He put them side by side.'], ['h', 'Voltage: one value'], ['p', 'Both ends of every branch are joined to the same two points. So each branch has the <b>same voltage</b>, that of the supply.'], ['fig', 'circ', 'Side by side.', { s: 'B A R', p: 'R R' }], ['h', 'Current: it divides'], ['p', 'At a junction the current splits, and at the next it joins again. The easiest path gets the most.'], ['eq', 'I = I_{1} + I_{2} + I_{3}     \\frac{1}{R} = \\frac{1}{R_{1}} + \\frac{1}{R_{2}} + \\frac{1}{R_{3}}'],
    ['ex', 'What are 6 Ω and 3 Ω in parallel?', '$1/6 + 1/3 = 1/2$, so R = 2 Ω. For two, product over sum is quicker: $18 ÷ 9 = 2$ Ω.'],
    ['tip', 'The last step is the one that is forgotten. Having found 1/R, <b>turn it over</b>. And the answer must be smaller than the smallest resistor.'],
    ['h', 'At home'], ['p', 'Every socket is in parallel on 230 V. Join too many things and the current in the main wire grows until it would heat the wall. A <b>fuse</b> is a thin wire that melts first.'],
    ['ex', 'A 2300 W kettle and a 1150 W toaster run on 230 V. Will a 13 A fuse hold?', '$10 + 5 = 15$ A. It will blow.'],
    ['deep', 'n equal resistors in parallel make R/n. So a thick wire is only many thin ones side by side, and resistance goes down as the area goes up. You will prove that in two experiments’ time.'],
  ],
  exam: [
    ['What is the resistance of 20 Ω and 30 Ω in parallel, in ohms?', 12, 'Ω', '600 ÷ 50 = 12 Ω.'],
    ['Three branches carry 0.20, 0.35 and 0.45 A. What is the main current, in A?', 1, 'A', 'They add: 1.00 A.'],
    ['Adding another lamp in parallel makes the total resistance', ['larger', 'smaller', 'the same'], 1, 'There is one more path.'],
    ['In a house, lamps are in parallel so that each', ['takes less current', 'has the full voltage and its own switch', 'has the same resistance'], 1, 'One can be off while others are on.'],
  ],
}),
make({
  id: 'kirchhoff', ch: 13, name: 'Kirchhoff’s laws', tag: 'Two batteries fighting over one resistor. Two rules settle everything.',
  chalk: ['into a junction = out of it', 'round a loop: ΣE = ΣIR', 'charge and energy are kept'],
  p: { E2: 6, m: 'I1' }, secret: () => ({ hid: rnd(4, 11, 0.5) }), T: 0, go: 'Read the ammeter', view: { at: [0.02, 0.06, 0.06], w: 1.02, h: 0.5, el: 34 }, ctl: [S('E2', 'Right battery', 'V', 0, 12, 0.5, 1), O('m', 'Ammeter in', [['I1', 'Left, I₁'], ['I2', 'Right, I₂'], ['I3', 'Middle, I₃']])], change: still,
  read: b => { const u = b.flags.unk, I = twoCells(9, u ? b.p.hid : b.p.E2)[+b.p.m[1] - 1] * 1000; return { E: u ? '?' : b.p.E2, m: { I1: 'I₁', I2: 'I₂', I3: 'I₃' }[b.p.m], I: n(I, 0.4, 0) }; }, cols: [['E', 'right / V', 1], ['m', 'current'], ['I', 'I / mA', 0]], show: (b, r) => [r.I < 0 ? '−' + -r.I : r.I, 'milliamperes'], sp: [0.52, -0.18, 0],
  scene(k, b) {
    const z = 0.024, L = [-0.36, 0.02, 0.4 - 0.04], y0 = -0.15, y1 = 0.2, w = (a, c) => k.rope(0.0026, 'copper').set([...a, z], [...c, z]); w([L[0], y0], [L[2], y0]); w([L[0], y1], [L[2], y1]); L.forEach(x => { w([x, y0], [x, y1]); for (const y of [y0, y1]) k.cyl(0.007, 0.028, 'brass', [x, y, 0.014]); });
    const g1 = k.battery([0, 0, 0], 1), g2 = k.battery([0, 0, 0], 1); g1.position.set(L[0], 0.04, 0.004); g1.rotation.z = Math.PI / 2; g2.position.set(L[2], 0.04, 0.004); g2.rotation.z = Math.PI / 2; k.plate('9.0 V', [L[0] - 0.05, 0.0, 0.012], 0.05); const p2 = k.panel([L[2] + 0.055, 0.0, -0.01], 0.05, 0.022, { px: 220 }); k.resistor([-0.17, y1, 0], '10 Ω'); k.resistor([0.19, y1, 0], '20 Ω', undefined, 'blue'); const r3 = k.resistor([L[1], 0.06, 0], '30 Ω', undefined, 'green'); r3.rotation.z = Math.PI / 2; k.plate('30 Ω', [L[1] + 0.055, 0.06, 0.008], 0.045);
    const Z1 = z + 0.005, f = [flow(k, [[L[1], y0, Z1], [L[0], y0, Z1], [L[0], y1, Z1], [L[1], y1, Z1]], 16), flow(k, [[L[1], y0, Z1], [L[2], y0, Z1], [L[2], y1, Z1], [L[1], y1, Z1]], 16, '#7fd4ff'), flow(k, [[L[1], y1, Z1], [L[1], y0, Z1]], 8, '#8ff08a')], A = k.meter([0, 0, 0], 'Ammeter', 600, 'mA', 0.09), pos = { I1: [-0.17, y0 + 0.01], I2: [0.2, y0 + 0.01], I3: [L[1], -0.07] };
    return (dt = 0) => { const u = b.flags.unk, I = twoCells(9, u ? b.p.hid : b.p.E2); f.forEach((q, i) => q.move(dt, I[i] * 0.9)); A.group.position.set(...pos[b.p.m], 0); A.set(Math.abs(I[+b.p.m[1] - 1]) * 1000); p2.draw(u ? '?' : b.p.E2, (c, W, H) => { c.fillStyle = '#e9dcb6'; c.fillRect(0, 0, W, H); k.text(c, u ? '? V' : b.p.E2.toFixed(1) + ' V', W / 2, H * 0.72, 60); }); };
  },
  steps: [
    W('Two batteries, of 9 V on the left and 6 V on the right, both feed a middle resistor. The current in the middle is', ['the sum of the currents from left and right', 'only that of the stronger battery', 'always zero'], 0, 'Kirchhoff’s first law. A junction has no storeroom. What flows in flows out.'),
    M('Leave the right battery at 6 V. Read all three currents.', 'm', 3, ['I1', 'I2', 'I3'].map(m => ({ m })), { where: r => r.E === 6, set: { E2: 6 }, lock: ['E2'], reveal: true }),
    Q('Go round the left loop: 9.0 V = 10 I₁ + 30 I₃. What do your readings make of the right-hand side, in volts?', 'ΣIR', 'V', b => (10 * last(b, r => r.m === 'I₁').I + 30 * last(b, r => r.m === 'I₃').I) / 1000, b => { const a = last(b, r => r.m === 'I₁').I, c = last(b, r => r.m === 'I₃').I; return `10 × ${(a / 1000).toFixed(3)} + 30 × ${(c / 1000).toFixed(3)} = ${((10 * a + 30 * c) / 1000).toFixed(2)} V`; }, 'Kirchhoff’s second law. Go once round any loop and you are back at the height you started from.', { truth: 9, tt: 0.1 }),
    X('Find a voltage for the right battery at which I₂ is nearly zero, less than 5 mA either way. The two then balance.', [{ E2: 7, m: 'I2' }, { E2: 6.5, m: 'I2' }], r => r.m === 'I₂' && Math.abs(r.I) < 10, r => r.m !== 'I₂' ? 'Read I₂.' : r.I > 0 ? 'The right battery still pushes. Lower it.' : 'The right battery is being overpowered. Raise it.', 'At that point the 30 Ω has the same voltage as the right battery, so there is nothing left to drive a current through 20 Ω.', { set: { m: 'I2', E2: 9 }, lock: ['m'] }),
    D('Set the right battery to 3.0 V and read I₂.', [{ E2: 3, m: 'I2' }], { set: { E2: 3, m: 'I2' }, lock: ['E2', 'm'], say: b => `${last(b).I} mA. The minus sign means that the current runs <i>backwards</i>, into the battery. That is how a battery is charged.` }),
    D('A battery without a label is put on the right. Read I₃.', [{}], { set: { m: 'I3' }, lock: ['m', 'E2'], enter: b => { b.flags.unk = 1; b.rebuild(); }, done: b => last(b)?.E === '?' && last(b).m === 'I₃' }),
    Q('From the left loop, I₁ = (9.0 − 30 I₃) ÷ 10. Then I₂ = I₃ − I₁, and E₂ = 20 I₂ + 30 I₃. What is E₂, in volts?', 'E₂', 'V', b => { const c = last(b).I / 1000, a = (9 - 30 * c) / 10; return 20 * (c - a) + 30 * c; }, b => { const c = last(b).I / 1000, a = (9 - 30 * c) / 10; return `I₁ = ${a.toFixed(3)} A, I₂ = ${(c - a).toFixed(3)} A, E₂ = 20 × ${(c - a).toFixed(3)} + 30 × ${c.toFixed(3)} = ${(20 * (c - a) + 30 * c).toFixed(2)} V`; }, 'One reading and two rules, and you have measured a battery that you never touched.', { tol: 0.05, truth: b => b.p.hid, tt: 0.35 }),
  ],
  lesson: [
    ['p', 'In 1845 a student of twenty-one at Königsberg was set an exercise on circuits by his professor. His answer has been used by every electrician since. His name was Gustav Kirchhoff. Later, with Bunsen, he found out what the Sun is made of.'], ['h', 'First law: junctions'], ['p', '<i>The sum of the currents flowing into a point equals the sum flowing out.</i> This is the conservation of <b>charge</b>.'], ['eq', 'I_{1} + I_{2} = I_{3}'], ['h', 'Second law: loops'], ['p', '<i>Round any closed loop, the sum of the EMFs equals the sum of the voltage drops.</i> This is the conservation of <b>energy</b>.'], ['eq', 'ΣE = ΣIR'], ['fig', 'circ', 'Two loops share the middle resistor.', { s: 'B R C R', p: 'R R' }],
    ['ex', 'At a junction 0.30 A and 0.50 A flow in. 0.60 A flows out along one wire. What is in the last?', '$0.80 − 0.60 = 0.20$ A, flowing out.'],
    ['h', 'How to use them'], ['p', '1. Draw an arrow on each branch. Guess, if you do not know.<br>2. Write the first law at a junction.<br>3. Go round a loop. Count IR as plus if you go with the arrow. Count E as plus if you go from − to + through the battery.<br>4. Solve.'],
    ['tip', 'If a current comes out negative, your arrow was the wrong way. <b>Leave it.</b> The size is right. Do not go back and change the signs.'],
    ['tip', 'You need as many equations as unknown currents. Do not use every loop: one of them will only repeat the others.'],
    ['deep', 'The second law has a limit. It holds as long as no changing magnetic field threads the loop. When one does, going once round does <i>not</i> bring you back to the same height. Faraday made his living from that failure, and so does every power station.'],
  ],
  exam: [
    ['3.0 A and 1.5 A enter a junction and 2.0 A leaves by one wire. What leaves by the other, in A?', 2.5, 'A', '4.5 − 2.0 = 2.5 A.'],
    ['Kirchhoff’s second law expresses the conservation of', ['charge', 'energy', 'momentum'], 1, 'Energy per coulomb, round a loop.'],
    ['A loop has a 12 V and a 3 V battery opposing each other, and 18 Ω in all. What is the current, in A?', 0.5, 'A', '(12 − 3) ÷ 18 = 0.50 A.'],
    ['A calculated current is −0.2 A. This means that', ['the calculation is wrong', 'it flows opposite to the assumed direction', 'the battery is flat'], 1, 'Its size is 0.2 A.'],
  ],
}),
make({
  id: 'resistivity', ch: 13, name: 'Resistivity of a wire', tag: 'Long and thin resists. Short and fat lets through. But copper beats them all.',
  chalk: ['R = ρL / A', 'gradient = ρ / A', 'measure d many times'],
  p: { L: 50, d: 0.3, met: 'con' }, secret: () => ({ hid: pickOne(HIDE) }), T: 0, go: 'Read the ohmmeter', view: { at: [0.02, 0.02, 0.1], w: 1.3, h: 0.44, el: 20 }, ctl: [S('L', 'Length used', 'cm', 10, 100, 10), S('d', 'Diameter', 'mm', 0.2, 0.6, 0.1, 1), O('met', 'Wire', Object.entries(METAL).map(([q, v]) => [q, v[0]]))],
  read: b => { const R = wireR(b); return { met: METAL[b.p.met][0], L: b.p.L, d: b.p.d, R: n(R, R * 0.006 + 0.002, R < 1 ? 3 : 2) }; }, cols: [['met', 'wire'], ['L', 'L / cm', 0], ['d', 'd / mm', 1], ['R', 'R / Ω', 3]], show: (b, r) => [r.R.toFixed(r.R < 1 ? 3 : 2), 'ohms'], sp: [0.0, 0.2, 0],
  scene(k, b) {
    k.ruler(1, 0.05, [-0.5, 0, 0], 'x'); const w = k.rope(0.002, k.paint('#c9b08a', { metalness: 0.7, roughness: 0.35 })); for (const x of [-0.5, 0.5]) { k.box(0.02, 0.05, 0.03, 'walnut', [x, 0, 0.025]); k.cyl(0.004, 0.02, 'brass', [x, 0, 0.045]); } const jk = k.group(); k.add(new k.THREE.ConeGeometry(0.008, 0.03, 12).rotateX(-Math.PI / 2), k.m('brass').clone(), [0, 0, 0.055], jk); k.cyl(0.008, 0.05, 'black', [0, 0, 0.09], 'z', jk); const a = k.rope(0.003, 'red'), c = k.rope(0.003, 'black'), gl = k.rope(0.0032, k.lit('#ff9a3a', 0.5)), pan = k.panel([0.34, 0.24, 0.02], 0.2, 0.2, { px: 300 });
    return () => { const x = -0.5 + b.p.L / 100; w.mesh.scale.x; const r = 0.0012 + b.p.d * 0.004; w.set([-0.5, 0, 0.04], [0.5, 0, 0.04]); w.mesh.scale.x = r / 0.002; w.mesh.scale.y = r / 0.002; k.colour(w.mesh, METAL[b.p.met][2]); gl.set([-0.5, 0, 0.041 + r * 0.6], [x, 0, 0.041 + r * 0.6]); jk.position.x = x; a.set([-0.5, 0, 0.05], [-0.06, 0.16, 0.03]); c.set([x, 0, 0.11], [0.06, 0.16, 0.03]); pan.draw(b.p.d + b.p.met, (g, W, H) => { g.fillStyle = '#f4ecd6'; g.fillRect(0, 0, W, H); g.fillStyle = METAL[b.p.met][2]; g.strokeStyle = '#2a1a0e'; g.lineWidth = 3; g.beginPath(); g.arc(W / 2, H / 2 - 14, b.p.d * 170, 0, 7); g.fill(); g.stroke(); k.text(g, `cut across: ${b.p.d.toFixed(1)} mm`, W / 2, H - 14, 26); }); };
  },
  steps: [
    W('A wire is replaced by one of the same metal and length but <i>twice the diameter</i>. Its resistance is', ['a half', 'a quarter', 'double'], 1, 'Twice the diameter is four times the area: four wires side by side.'),
    M('Constantan wire, 0.3 mm thick. Read the resistance of six lengths.', 'L', 6, [10, 30, 50, 70, 90, 100].map(L => ({ L })), { where: r => r.met === 'Constantan' && r.d === 0.3, set: { met: 'con', d: 0.3 }, lock: ['met', 'd'] }),
    F('Plot the resistance against the length.', ['L / m', r => r.L / 100], ['R / Ω', r => r.R], true, 'Ω m⁻¹', { where: r => r.met === 'Constantan' && r.d === 0.3 }),
    Q('The area is π(0.15 × 10⁻³)² = 7.07 × 10⁻⁸ m². What is the resistivity, in units of 10⁻⁸ Ω m?', 'ρ', '× 10⁻⁸', b => b.fit.m * 7.069, b => `ρ = ${b.fit.m.toFixed(2)} × 7.07 × 10⁻⁸ = ${(b.fit.m * 7.069).toFixed(1)} × 10⁻⁸ Ω m`, 'The book gives 49.', { truth: 49, tt: 0.8 }),
    M('Now keep 100 cm and change the thickness. Four diameters.', 'd', 4, [0.2, 0.3, 0.4, 0.6].map(d => ({ d })), { where: r => r.met === 'Constantan' && r.L === 100, set: { met: 'con', L: 100 }, lock: ['met', 'L'], reveal: true }),
    F('Plot the resistance against 1/d².', ['1/d² / mm⁻²', r => 1 / r.d ** 2], ['R / Ω', r => r.R], true, 'Ω mm²', { where: r => r.met === 'Constantan' && r.L === 100 }),
    D('The unknown wire is 100 cm long and 0.2 mm thick. Read it.', [{}], { set: { met: 'x', L: 100, d: 0.2 }, lock: ['met', 'L', 'd'] }),
    Q('Its area is 3.14 × 10⁻⁸ m². What is its resistivity, in units of 10⁻⁸ Ω m?', 'ρ', '× 10⁻⁸', b => last(b).R * 3.1416, b => `${last(b).R} × 3.14 × 10⁻⁸ ÷ 1.00 = ${(last(b).R * 3.1416).toFixed(2)} × 10⁻⁸ Ω m`, b => `In the table that is ${b.p.hid[0]}, ${b.p.hid[1]}.`, { truth: b => b.p.hid[1], tt: b => b.p.hid[1] * 0.03 }),
  ],
  lesson: [
    ['p', 'Ohm’s law tells you what a wire does. It does not say why one wire resists more than another. For that you must look at its shape, and then at its stuff.'], ['h', 'Shape'], ['p', 'Twice as long is two wires in series: <b>twice</b> the resistance. Twice the area is two wires in parallel: <b>half</b>.'], ['h', 'Stuff'], ['p', 'What is left is a number that belongs to the material alone, its <b>resistivity</b> ρ.'], ['eq', 'R = \\frac{ρL}{A}     A = \\frac{πd^{2}}{4}'], ['p', 'Its unit is the ohm-metre, Ω m. For copper it is $1.7 × 10^{−8}$. For glass about $10^{12}$. No other property of matter spans so vast a range.'],
    ['ex', 'What is the resistance of 20 m of copper wire of 1.5 mm² area?', '$1.7 × 10^{−8} × 20 ÷ 1.5 × 10^{−6} = 0.23$ Ω.'],
    ['h', 'Doing it well'], ['p', 'Use a small current, or switch off between readings, so that the wire stays cool. Keep it straight. Measure the diameter with a micrometer at several places and in two directions at each, and take the mean. The diameter is squared, so its error counts double.'],
    ['tip', 'mm² to m² is <b>10⁻⁶</b>, not 10⁻³. And if you are given the diameter, halve it before squaring. These two slips lose more marks here than all the physics.'],
    ['fig', 'plot', 'R against L: the gradient is ρ/A.', { k: 'line', x: 'L', y: 'R' }],
    ['deep', 'In 1911 Kamerlingh Onnes cooled mercury with liquid helium and watched its resistance fall, slowly, as expected. Then, at 4.2 K, it vanished. Not small: zero. A current started in such a ring has gone on for years with no battery. He named it <b>superconductivity</b>. It took forty-six years to explain it.'],
  ],
  exam: [
    ['A wire 2.0 m long has area 1.0 × 10⁻⁷ m² and resistivity 5.0 × 10⁻⁷ Ω m. What is its resistance, in ohms?', 10, 'Ω', '5.0 × 10⁻⁷ × 2.0 ÷ 1.0 × 10⁻⁷ = 10 Ω.'],
    ['A wire is stretched to twice its length, its volume unchanged. Its resistance becomes', ['twice as large', 'four times as large', 'the same'], 1, 'Twice the length and half the area.'],
    ['The gradient of a graph of R against L is', ['ρA', 'ρ/A', 'A/ρ'], 1, 'R = (ρ/A) L.'],
    ['The diameter of a wire is known to 2%. What is the percentage error in its area?', 4, '%', 'It is squared, so 2 × 2 = 4%.'],
  ],
}),
make({
  id: 'thermistor', ch: 13, name: 'The thermistor', tag: 'A bead that turns temperature into electricity.',
  chalk: ['hot thermistor: low R', 'hot metal: higher R', 'more charge carriers'],
  p: { T: 20, c: 'ntc' }, T: 0, go: 'Read the ohmmeter', view: { at: [0.02, 0, 0.2], w: 1.05, h: 0.5, el: 12 }, ctl: [S('T', 'Water', '°C', 0, 100, 5), O('c', 'Sensor', [['ntc', 'Thermistor'], ['pt', 'Platinum wire']])],
  read: b => { const R = b.p.c === 'ntc' ? ntc(b.p.T) : pt(b.p.T); return { c: b.p.c === 'ntc' ? 'thermistor' : 'platinum', T: b.p.T, R: n(R, R * 0.004, R > 999 ? -1 : 1) }; }, cols: [['c', 'sensor'], ['T', 'θ / °C', 0], ['R', 'R / Ω', 0]], show: (b, r) => [r.R > 999 ? round(r.R / 1000, 2) + 'k' : r.R.toFixed(r.R < 500 ? 1 : 0), 'ohms'], sp: [0.36, -0.12, 0],
  scene(k, b) {
    const x = -0.1; k.tripod([x, 0, 0], 0.16, 0.09); const bk = k.beaker([x, 0, 0.166], 0.07, 0.15, '#9fd0e0'), fire = k.burner([x, 0, 0]), th = k.thermo([x + 0.045, 0.01, 0.19], 0.3), ice = Array.from({ length: 5 }, (_, i) => k.rbox(0.024, 0.024, 0.02, k.paint('#e8f6ff', { transparent: true, opacity: 0.8 }), [x - 0.03 + (i % 3) * 0.028, (i > 2 ? 0.02 : -0.02), 0.285])); const bead = k.sph(0.009, 'black', [x - 0.02, -0.02, 0.21]), coil = k.coil([x - 0.02, -0.02, 0.215], 0.008, 0.04, 9, 'z', 'steel'); k.wire([[x - 0.024, -0.02, 0.215], [x - 0.03, -0.02, 0.36], [0.12, -0.02, 0.32], [0.3, -0.06, 0.03]], 'red', 0.0022); k.wire([[x - 0.016, -0.02, 0.215], [x - 0.012, -0.02, 0.37], [0.14, 0, 0.33], [0.4, -0.06, 0.03]], 'black', 0.0022); bk.fill(0.8); let T = 20;
    return () => { T += (b.p.T - T) * 0.08; th.set(T / 105); fire.set(b.p.T > 25 ? 1 : 0); ice.forEach(o => { o.visible = b.p.T < 10; }); bead.visible = b.p.c === 'ntc'; coil.visible = !bead.visible; };
  },
  steps: [
    W('You heat a thermistor, a bead of metal oxide. Its resistance', ['rises, as a lamp’s did', 'falls greatly', 'does not change'], 1, 'In a metal all the electrons are free already, and heat only gets in their way. In a semiconductor heat <i>sets electrons free</i>.'),
    M('Read the thermistor at seven temperatures from 0 to 100 °C.', 'T', 7, [0, 10, 25, 40, 60, 80, 100].map(T => ({ T })), { gap: 9, where: r => r.c === 'thermistor', set: { c: 'ntc' }, lock: ['c'], reveal: true }),
    P('Look at the curve. Where is it most sensitive?', ['θ / °C', r => r.T], ['R / kΩ', r => r.R / 1000], ['When cold', 'When hot', 'The same everywhere'], 0, 'It is steepest there: the most ohms per degree.', { where: r => r.c === 'thermistor', curve: () => t => ntc(t) / 1000 }),
    M('Now the platinum wire, at five temperatures.', 'T', 5, [0, 25, 50, 75, 100].map(T => ({ T })), { gap: 9, where: r => r.c === 'platinum', set: { c: 'pt' }, lock: ['c'] }),
    F('Plot the platinum wire. Is it straight?', ['θ / °C', r => r.T], ['R / Ω', r => r.R], false, 'Ω °C⁻¹', { where: r => r.c === 'platinum', say: 'Very straight, and very steady from year to year. Platinum is used to define the scale of temperature between −259 and 962 °C.' }),
    Q('The platinum wire reads 123.1 Ω in a warm oven. At what temperature is it?', 'θ', '°C', () => 60, () => '(123.1 − 100.0) ÷ 0.385 = 60 °C', '', { hints: ['It is 100.0 Ω at 0 °C and grows by 0.385 Ω for each degree.'] }),
    X('A frost alarm must ring when the thermistor passes 25 kΩ. At which temperature is that? Set it to within 2 kΩ.', [{ T: 5 }], r => r.c === 'thermistor' && Math.abs(r.R - 25000) < 2000, r => r.c !== 'thermistor' ? 'Use the thermistor.' : `${(r.R / 1000).toFixed(1)} kΩ. ${r.R > 25000 ? 'Warmer.' : 'Colder.'}`, 'At 5 °C the gardener has still time to fetch a blanket.', { set: { c: 'ntc', T: 50 }, lock: ['c'] }),
  ],
  lesson: [
    ['p', 'Faraday noticed in 1833 that silver sulphide conducts <i>better</i> when it is warmed. All other conductors he knew did the opposite. He wrote it down as an extraordinary case. It was the first sight of a semiconductor.'], ['h', 'Two effects at war'], ['p', 'When any conductor is heated, its ions shake more and electrons are scattered more. That raises the resistance.'], ['p', 'But in a <b>semiconductor</b> most electrons are bound to their atoms, and heat shakes some of them loose. More carriers, less resistance. This second effect wins easily.'], ['fig', 'plot', 'Thermistor: R falls steeply, then flattens.', { k: 'decay', x: 'θ', y: 'R' }], ['p', 'A thermistor of this kind is called <b>NTC</b>, for negative temperature coefficient.'],
    ['ex', 'A thermistor of 2.0 kΩ is in series with 1.0 kΩ on 9.0 V. What is the voltage on the thermistor?', '$9.0 × 2.0 ÷ 3.0 = 6.0$ V. When it warms, this voltage falls.'],
    ['tip', 'The full answer has <b>two</b> parts: temperature up → <i>more charge carriers are freed</i> → resistance down. “The atoms vibrate more” is the answer for metals, and wrong here.'],
    ['p', 'Thermistors watch over ovens, car engines, telephone batteries and incubators. A platinum thermometer is slower and dearer but keeps its calibration for a lifetime.'],
    ['deep', 'The number of freed electrons goes as $e^{−E/2kT}$, where E is the energy needed to free one. So the logarithm of R plotted against 1/T is a straight line, and its slope gives E. You can measure a gap between the energy levels of a crystal with an ohmmeter and a pan of water.'],
  ],
  exam: [
    ['As an NTC thermistor is warmed, its resistance falls because', ['its atoms vibrate less', 'more charge carriers are freed', 'it expands'], 1, 'It is a semiconductor.'],
    ['A thermistor of 6.0 kΩ is in series with 3.0 kΩ on 12 V. What is the voltage on the thermistor, in V?', 8, 'V', '12 × 6.0 ÷ 9.0 = 8.0 V.'],
    ['A metal wire’s resistance rises on heating because', ['its ions scatter electrons more', 'it loses electrons', 'its voltage rises'], 0, 'The ions vibrate more strongly.'],
    ['A platinum wire is 100 Ω at 0 °C and 139 Ω at 100 °C. What is it at 50 °C, in ohms?', 119.5, 'Ω', 'Half-way: 100 + 19.5 = 119.5 Ω.'],
  ],
}),
make({
  id: 'ldr', ch: 13, name: 'The light-dependent resistor', tag: 'It tells the street lamps when to go on.',
  chalk: ['bright: low R', 'dark: high R', 'light frees electrons'],
  p: { r: 50 }, T: 0, go: 'Read the ohmmeter', view: { at: [0, 0, 0.14], w: 1.35, h: 0.42, el: 15 }, ctl: [S('r', 'Lamp to LDR', 'cm', 10, 100, 5)],
  read: b => { const R = ldr(b.p.r); return { r: b.p.r, R: n(R / 1000, R / 1000 * 0.006, 2) }; }, cols: [['r', 'r / cm', 0], ['R', 'R / kΩ', 2]], show: (b, r) => [r.R.toFixed(2), 'kilohms'], sp: [0.34, -0.22, 0],
  scene(k, b) {
    k.rail(1.3); k.lamp([-0.55, 0, 0.08], '#ffe9b0', 0.03).set(1); k.cyl(0.02, 0.07, 'iron', [-0.55, 0, 0.05]); const c = k.group(); k.cyl(0.03, 0.012, 'white', [0, 0, 0.13], 'x', c); k.cyl(0.026, 0.002, k.paint('#d8a850', { roughness: 0.4 }), [-0.007, 0, 0.13], 'x', c); for (let i = 0; i < 6; i++) k.box(0.001, 0.036, 0.003, 'red', [-0.0085, 0, 0.112 + i * 0.0072], c); k.cyl(0.004, 0.1, 'brass', [0, 0, 0.065], 'z', c); k.box(0.05, 0.05, 0.012, 'iron', [0, 0, 0.016], c); const q = k.many(new k.THREE.SphereGeometry(0.0035, 6, 5), '#ffe06a', 60, { emissive: '#ffd34a', emissiveIntensity: 1.5 }), w = [k.rope(0.0025, 'red'), k.rope(0.0025, 'black')]; let t = 0;
    return (dt = 0) => { t += dt; const R = b.p.r / 100, x = -0.55 + R; c.position.x = x; w[0].set([x + 0.006, 0.01, 0.12], [0.3, -0.16, 0.03]); w[1].set([x + 0.006, -0.01, 0.12], [0.38, -0.16, 0.03]); for (let i = 0; i < 60; i++) { const u = (t * 0.6 + i * 0.618) % 1, a = (i * 0.754) % 1 * 1.2 - 0.6, e = (i * 0.569) % 1 * 0.9 - 0.45, d = u * R; q.put(i, [-0.55 + d * Math.cos(a), d * Math.sin(a), 0.13 + d * Math.sin(e)]); } q.done(); };
  },
  steps: [
    W('A light-dependent resistor is taken from a bright room into a dark cupboard. Its resistance', ['falls to nothing', 'rises a hundredfold or more', 'does not change'], 1, 'With no light to free them, its electrons stay at home.'),
    M('Read the LDR at six distances from the lamp.', 'r', 6, [10, 15, 25, 40, 65, 100].map(r => ({ r })), { gap: 5, reveal: true }),
    P('Plot the resistance against the distance.', ['r / cm', r => r.r], ['R / kΩ', r => r.R], ['It is a straight line', 'It curves upward'], 1, 'Some power of the distance, then. But which power? There is a trick for finding out.', { curve: () => x => ldr(x) / 1000 }),
    F('Plot the logarithm of R against the logarithm of r. A power law turns into a straight line, and its gradient is the power.', ['log₁₀ (r / cm)', r => Math.log10(r.r)], ['log₁₀ (R / 100 Ω)', r => Math.log10(r.R * 10)], false, '', {}),
    Q('Light falls off as 1/r². So if R goes as r to this power, R goes as the brightness to minus <i>half</i> of it. What is that number, without its sign?', 'γ', '', b => b.fit.m / 2, b => `${b.fit.m.toFixed(3)} ÷ 2 = ${(b.fit.m / 2).toFixed(3)}`, 'The makers print this number, called gamma, on the data sheet.', { truth: 0.8, tt: 0.025 }),
    X('A street lamp should switch on when its LDR reaches 5.0 kΩ. Find the distance at which this one does, to within 0.4 kΩ.', [{ r: 65 }], r => Math.abs(r.R - 5) < 0.4, r => `${r.R} kΩ. ${r.R > 5 ? 'Too dark.' : 'Too bright.'}`, 'You have calibrated a light meter.', { set: { r: 20 } }),
    Z('To make a lamp come on in the dark, which voltage should trigger it? The LDR is in series with a fixed resistor.', ['That across the LDR, which rises in the dark', 'That across the fixed resistor, which rises in the dark'], 0, 'In the dark the LDR takes the larger share. That voltage opens a transistor, and the lamp lights.', { hint: 'In a series circuit, which part takes the larger voltage?' }),
  ],
  lesson: [
    ['p', 'In 1873 Willoughby Smith was testing a cable to be laid under the sea. He used rods of selenium as resistors, and they would not give the same reading twice. At last he saw why. It depended on whether the lid of the box was open.'], ['h', 'Light frees electrons'], ['p', 'An <b>LDR</b> is a winding strip of cadmium sulphide, a semiconductor. When a photon with enough energy strikes it, an electron is torn loose and can carry current. More light, more carriers, <b>less resistance</b>. In the dark it may be a million ohms, in sunshine a hundred.'], ['fig', 'plot', 'Resistance falls as the light grows.', { k: 'inv', x: 'light', y: 'R' }],
    ['h', 'Finding a power law'], ['p', 'Suppose $y = Cx^{n}$. Take logarithms:'], ['eq', '\\t{log }y = n\\t{ log }x + \\t{log }C'], ['p', 'That is a straight line whose <b>gradient is the power</b>. It is the most useful trick in all of data analysis.'],
    ['ex', 'A log–log graph passes through (1.0, 2.0) and (3.0, 5.0). What is the power?', '$(5.0 − 2.0) ÷ (3.0 − 1.0) = 1.5$.'],
    ['tip', 'LDR: <b>L</b>ight up, <b>R</b>esistance down. Thermistor: hotter, down. Both free charge carriers. Learn one sentence and use it twice.'],
    ['p', 'LDRs are slow, taking a tenth of a second to forget the light. For a camera or an optical fibre, photodiodes are used instead.'],
    ['deep', 'There is a sharp limit. If the photons are too weak, each one alone, then no crowd of them will free an electron. Red light may do nothing where faint green does much. Light comes in lumps. You will meet this again, in Chapter 15, with Einstein.'],
  ],
  exam: [
    ['When light falls on an LDR its resistance', ['increases', 'decreases', 'is unchanged'], 1, 'More charge carriers are freed.'],
    ['An LDR of 9.0 kΩ is in series with 1.0 kΩ on 5.0 V. What is the voltage on the LDR, in V?', 4.5, 'V', '5.0 × 9.0 ÷ 10.0 = 4.5 V.'],
    ['If y ∝ xⁿ, a graph of log y against log x has gradient', ['n', '1/n', 'log n'], 0, 'log y = n log x + constant.'],
    ['An LDR and a thermistor are both', ['superconductors', 'semiconductors', 'insulators'], 1, 'Energy frees electrons in them.'],
  ],
}),
];
