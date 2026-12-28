// Chapter 17. Environment and materials
import { make, S, O, W, M, F, P, Q, D, X, Z, n, round, clamp, ramp, last, between } from '../make.js';
import { tubes, pot, titrate, titre } from '../families.js';

const wa = '#e6ecec';
const WAT = { t5: ['Stream, 5 °C', 12.8, 5], t15: ['Stream, 15 °C', 10.1, 15], t25: ['Stream, 25 °C', 8.3, 25], t35: ['Below a power station, 35 °C', 6.9, 35], sew: ['Below a sewage pipe, 15 °C', 2.6, 15] };
const SOIL = { peat: ['Peat bog', '#4a3a2a', 4.2, 1, 0], pine: ['Pine forest', '#6a5038', 5.0, 0, 0], gard: ['Garden', '#5a4530', 6.6, 2, 2], chalk: ['Chalk down', '#b8aa90', 8.0, 1, 1], field: ['Tired field', '#8a6a48', 6.0, 0, 1] };
const SR = { pH: ['Universal indicator', '#5fa84a', 0.5], no: ['Nitrate test', wa, 0.2], po: ['Phosphate test', '#e6e2b4', 0.3] };
const LEVEL = ['none', 'some', 'much'];
const GASES = { air: ['Dry air (N₂ and O₂)', 0], ar: ['Argon', 0], co2: ['Carbon dioxide', 7.2], h2o: ['Water vapour', 9.5], ch4: ['Methane', 5.6] };
const RIV = { up: ['River above the farm', 0.12], down: ['River below the farm', 1.35], pond: ['Village pond', 0.84], tap: ['Tap water', 0.03] };
const PLA = { PP: ['PP, bottle cap', 0.905, '#d8452e'], PE: ['PE, milk bottle', 0.955, '#f2f2ea'], PS: ['PS, yoghurt pot', 1.05, '#e8c43a'], PET: ['PET, water bottle', 1.38, '#9fd0e0'], PVC: ['PVC, pipe', 1.4, '#8d9499'] };
const LIQ = { eth: ['Ethanol and water', 0.93, '#dfe9e6'], wat: ['Water', 1.0, '#a9cfda'], salt: ['Strong salt water', 1.19, '#c4d6d2'] };
// Four ways to copper sulfate: [name, atom economy %, yield %, energy kJ/g, waste note, harm 0 to 10, colour at the start, solid]
const ROUTE = {
  conc: ['Copper + hot concentrated acid', 61.5, 78, 9.5, 'sulfur dioxide', 9, '#c26a3a'], carb: ['Copper carbonate + dilute acid', 72.0, 91, 3.1, 'carbon dioxide', 3, '#5fa88a'],
  ox: ['Copper oxide + dilute acid', 89.9, 90, 4.2, 'water', 2, '#22201e'], per: ['Copper + hydrogen peroxide + acid', 81.6, 84, 2.4, 'water', 4, '#c26a3a'],
};

export default [
make({
  ...titrate({ p: { w: 't15' }, liquid: '#e2ecea', Ve: b => WAT[b.p.w][1] * b.p.f * 1.25, over: 0.35, tint: (b, V) => { const e = WAT[b.p.w][1] * b.p.f * 1.25, q = clamp(1 - V / e); return V >= e ? ['#e8efee', 0.25] : q < 0.3 ? ['#1d2350', 0.8] : [k3('#ecd690', '#c98a2a', q), 0.35 + 0.35 * q]; }, wisp: '#e8efee', ctl: [O('w', '100 mL of fixed sample', Object.entries(WAT).map(([a, v]) => [a, v[0]]))], cols: [['w', 'water'], ['T', 't / °C', 0]], row: b => ({ w: WAT[b.p.w][0], wk: b.p.w, T: WAT[b.p.w][2] }), flask: 'Sample', bur: 'Na₂S₂O₃\n0.0100', vol: 100 }),
  id: 'dissolvedoxygen', ch: 17, name: 'Oxygen for the fish', tag: 'A trout breathes what the water has dissolved, and that is little enough. How much, you can count in drops.',
  chalk: ['O₂ → 2MnO(OH)₂ → 2I₂', 'I₂ + 2S₂O₃²⁻ → 2I⁻ + S₄O₆²⁻', '1 O₂ needs 4 thiosulfate'],
  secret: () => ({ f: between(0.98, 1.02, 3) }),
  steps: [
    W('Cold water or warm: which can hold more oxygen?', ['Cold', 'Warm', 'Both the same'], 0, 'Gases dissolve better in the cold. That is why trout live in mountain streams.'),
    M('Titrate the four waters that are clean, at 5, 15, 25 and 35 °C.', 'T', 4, ['t5', 't15', 't25', 't35'].map(w => ({ w })), { set: { w: 't5' }, where: r => r.ok === 'good' && r.wk !== 'sew', reveal: true }),
    Q('For the stream at 15 °C, how many <b>micromoles of oxygen</b> were in 100 mL? The thiosulfate is 0.0100 mol/L.', 'n', 'µmol', b => dox(b, 't15') * 10 / 4, b => `n = ${dox(b, 't15').toFixed(2)} mL × 10.0 µmol/mL ÷ 4 = ${(dox(b, 't15') * 2.5).toFixed(1)} µmol`, '', { tol: 0.012, hint: 'Four thiosulfate ions stand for one O₂.' }),
    Q('So how many <b>milligrams per litre</b> is that? (O₂ is 32.0 g/mol.)', 'c', 'mg/L', b => dox(b, 't15') * 0.8, b => `c = ${(dox(b, 't15') * 2.5).toFixed(1)} × 32.0 ÷ 1000 × 10 = ${(dox(b, 't15') * 0.8).toFixed(1)} mg/L`, 'Trout need at least 6, carp get by with 3.', { tol: 0.015, hint: 'Micromoles × 32 are micrograms, in a tenth of a litre.' }),
    D('Now the water <b>below the sewage pipe</b>.', [{ w: 'sew' }], { set: { w: 'sew' }, lock: ['w'], where: r => r.ok === 'good' }),
    Z(b => `Only ${(dox(b, 'sew') * 0.8).toFixed(1)} mg/L, at the same 15 °C. Where has the oxygen gone?`, ['The sewage has reacted with the thiosulfate', 'Bacteria feast on the sewage, and use up the oxygen', 'It was driven out by the heat'], 1, 'How much they use in five days is called the <b>BOD</b>. It is the best single number for how dirty a river is.', { big: true, hint: 'Who eats sewage?' }),
  ],
  lesson: [
    ['p', 'A litre of air holds about 300 mg of oxygen. A litre of water holds 10, on a good day. A fish has to work hard for every breath, and small changes can decide about its life.'],
    ['h', 'Winkler’s method'],
    ['p', 'Lajos Winkler found it in 1888 for his doctorate, and it is in use to this day. The oxygen is caught at once, on the river bank:'], ['rx', '2Mn^2+ + O2 + 4OH- → 2MnO(OH)2(s)'], ['rx', 'MnO(OH)2 + 2I- + 4H+ → Mn^2+ + I2 + 3H2O'], ['rx', 'I2 + 2S2O3^2- → 2I- + S4O6^2-'],
    ['p', 'So each $O_{2}$ frees two $I_{2}$, and they take <b>four</b> thiosulfate.'],
    ['tab', ['Temperature', 'Oxygen, at most'], [['0 °C', '14.6 mg/L'], ['10 °C', '11.3 mg/L'], ['20 °C', '9.1 mg/L'], ['30 °C', '7.6 mg/L']]],
    ['fig', 'plot', 'The warmer, the less.', { k: 'decay', x: 'temperature', y: 'oxygen' }],
    ['h', 'Too much of a good thing'],
    ['p', 'Fertilizer runs into a lake, and algae bloom. When they die, bacteria eat them and use up the oxygen, and the fish suffocate. This is <b>eutrophication</b>.'],
    ['ex', '100 mL of water needs 7.50 mL of 0.0100 mol/L thiosulfate. How much oxygen is in it?', '$75.0 ÷ 4 = 18.75$ µmol, × 32.0 = 600 µg in 100 mL: <b>6.0 mg/L</b>.'],
    ['tip', 'Fill the bottle to the brim, and let no bubble in. One bubble brings more oxygen than the water has.'],
    ['safe', 'The alkaline iodide burns, and river water carries germs. Gloves.'],
    ['deep', 'Water from a power station is quite clean, and may still kill. The warm water holds less oxygen, and at the same time fish need more of it when they are warm.'],
  ],
  exam: [
    ['When water gets warmer, the dissolved oxygen', ['rises', 'falls', 'stays the same'], 1, 'As for all gases.'],
    ['How many moles of thiosulfate stand for 1 mol of O₂?', 4, 'mol', '1 O₂ → 2 I₂ → 4 S₂O₃²⁻.', 0.001],
    ['A high BOD means that the water', ['is clean', 'holds much that bacteria can eat', 'is cold', 'has many fish'], 1, 'They use up the oxygen.'],
    ['Eutrophication is started by', ['too many nutrients', 'too much oxygen', 'cold'], 0, 'Nitrates and phosphates.'],
  ],
}),
make({
  ...tubes({ S: Object.fromEntries(Object.entries(SOIL).map(([a, v]) => [a, [v[0], '#cfc4ae', 0.35, v[1]]])), R: SR, sName: 'Soil from', rName: 'Test', sCol: 'soil', rCol: 'test', p: { s: 'peat', r: 'pH', lime: 0 }, more: [S('lime', 'Lime dug in before', 'g/kg', 0, 6, 1)], look: (s, r, b) => { if (r === 'pH') { const p = soilpH(s, b.p.lime); return { see: p < 4.8 ? 'red' : p < 5.6 ? 'orange' : p < 6.2 ? 'yellow' : p < 7.3 ? 'green' : p < 8.3 ? 'blue-green' : 'blue', c: [p < 4.8 ? '#d0452e' : p < 5.6 ? '#e08a2a' : p < 6.2 ? '#dcc23a' : p < 7.3 ? '#5fa84a' : p < 8.3 ? '#3a9a8a' : '#2f62b8', 0.7] }; } const q = SOIL[s][r === 'no' ? 3 : 4]; return r === 'no' ? { see: ['stays clear', 'pink', 'deep red'][q], c: [['#e6ecec', '#e58aa4', '#c4264e'][q], [0.25, 0.5, 0.8][q]] } : { see: ['stays pale', 'light blue', 'deep blue'][q], c: [['#e6e8d8', '#8ab8e0', '#1f4fa8'][q], [0.25, 0.5, 0.85][q]] }; }, extra: b => ({ lime: b.p.lime, v: b.p.r === 'pH' ? n(soilpH(b.p.s, b.p.lime), 0.03, 1).toFixed(1) : LEVEL[SOIL[b.p.s][b.p.r === 'no' ? 3 : 4]] }) }),
  id: 'soil', ch: 17, name: 'What the soil has to say', tag: 'Why does nothing grow here, and everything there? Shake a spoon of earth with water, and ask it.',
  chalk: ['most crops: pH 6 to 7.5', 'too sour? dig in lime', 'N, P, K: the big three'], cols: [['s', 'soil'], ['lime', 'lime / g kg⁻¹', 0], ['r', 'test'], ['see', 'colour'], ['v', 'result']],
  steps: [
    W('A field is too acidic. The farmer spreads', ['vinegar', 'lime', 'salt'], 1, 'Calcium carbonate or hydroxide neutralizes the acid.'),
    M('Find the <b>pH</b> of all five soils, without lime.', 's', 5, Object.keys(SOIL).map(s => ({ s })), { set: { r: 'pH', lime: 0, s: 'peat' }, lock: ['r', 'lime'], where: r => r.rk === 'pH' && r.lime === 0, reveal: true }),
    M('Test them all for <b>nitrate</b>.', 's', 5, Object.keys(SOIL).map(s => ({ s })), { set: { r: 'no', lime: 0, s: 'peat' }, lock: ['r', 'lime'], where: r => r.rk === 'no' }),
    Z('The tired field has a bearable pH, but no nitrate. A farmer without fertilizer could', ['plant wheat again', 'grow clover or beans for a year', 'water it more'], 1, 'In knots on their roots live bacteria that make nitrogen compounds out of air.', { hint: 'Some plants bring their own fertilizer factory.' }),
    X('Make the <b>peat</b> soil fit for potatoes, with a pH between <b>5.5 and 6.5</b>.', [{ s: 'peat', r: 'pH', lime: 3 }], r => r.sk === 'peat' && r.rk === 'pH' && +r.v >= 5.5 && +r.v <= 6.5, r => r.sk !== 'peat' ? 'That is not the peat.' : r.rk !== 'pH' ? 'Measure the pH.' : `pH ${r.v}. ${+r.v < 5.5 ? 'More lime.' : 'Less lime.'}`, '', { set: { s: 'peat', r: 'pH', lime: 0 }, lock: ['s', 'r'], hint: 'Go up a gram or two at a time.' }),
    Q('You needed about 3 g of lime for 1 kg of soil. One hectare, dug 20 cm deep, holds 2600 tonnes of soil. How many <b>tonnes</b> of lime is that?', 'm', 't', 7.8, () => 'm = 2600 t × 3 kg/t = 7800 kg = 7.8 t', 'Soils resist a change of pH. They are buffers.', { tol: 0.02, big: true }),
  ],
  lesson: [
    ['p', 'A spoonful of good earth holds more living things than there are people on the planet. It is also a chemical works, and pH is the setting on its main switch.'],
    ['h', 'pH decides'],
    ['tab', ['pH', 'What it means', 'Who likes it'], [['4 to 5', 'aluminium dissolves and harms roots', 'blueberries, heather'], ['5.5 to 6.5', 'slightly acidic', 'potatoes'], ['6 to 7.5', 'most nutrients can be taken up', 'wheat, most vegetables'], ['above 8', 'iron is locked up, leaves turn yellow', 'lavender']]],
    ['rx', 'CaCO3 + 2H+ → Ca^2+ + H2O + CO2'],
    ['h', 'Three letters on the sack'],
    ['tab', ['Element', 'As', 'Used for', 'If it is missing'], [['N, nitrogen', 'NO₃⁻, NH₄⁺', 'leaves, protein', 'pale, small'], ['P, phosphorus', 'phosphate', 'roots, energy, DNA', 'dark, purple leaves'], ['K, potassium', 'K⁺', 'water balance, fruit', 'brown edges']]],
    ['fig', 'ph', 'Where some soils lie.', { m: [[4.2, 'peat'], [6.6, 'garden'], [8, 'chalk']] }],
    ['ex', 'A sack of ammonium nitrate, $NH_{4}NO_{3}$ (80 g/mol): what percentage is nitrogen?', '$28 ÷ 80 = 35%$.'],
    ['p', 'Nitrate is not held by the soil. What the plants do not take up, the rain washes into the ground water.'],
    ['tip', 'Shake soil with <b>distilled</b> water, and add barium sulfate to make it settle. It does not change the pH.'],
    ['safe', 'Wash your hands after touching soil, and keep wounds covered.'],
    ['deep', 'Hortensias tell the pH with their flowers. In sour soil aluminium dissolves, gets into the petals and turns them blue. On lime they are pink. Gardeners use alum to change them.'],
  ],
  exam: [
    ['Lime raises the pH because it', ['is a base', 'is an acid', 'is a salt of iron'], 0, 'It neutralizes H⁺.'],
    ['The nutrient that is most important for leaves is', ['nitrogen', 'calcium', 'iron', 'sodium'], 0, 'It is needed for protein.'],
    ['What percentage of urea, CO(NH₂)₂ (60 g/mol), is nitrogen?', 46.7, '%', '28 ÷ 60 = 46.7%.', 0.01],
    ['Clover improves soil because bacteria on its roots', ['make lime', 'fix nitrogen from the air', 'eat pests'], 1, 'They turn N₂ into ammonia.'],
  ],
}),
make({
  ...pot({ T: 5, go: 'Bubble the gas through', snd: 'fizz', bottles: [['Sea water', '#bcd8dc', 0.35]], look: (b, u) => ({ ml: 180, c: k3('#4a7fc0', '#7fae5a', clamp((8.2 - seaPH(b, u)) / 0.75)), a: 0.5, fizz: u > 0 && u < 1 ? 0.5 : 0, solid: 2.4 * (1 - shell(b) / 100 * ramp(u, 0.3, 1)), sc: '#f4efe2' }) }),
  id: 'ocean', ch: 17, name: 'Carbon dioxide and the sea', tag: 'A quarter of what our chimneys give off is swallowed by the sea. It does not complain. It turns a little more acid.',
  chalk: ['CO₂ + H₂O ⇌ H⁺ + HCO₃⁻', 'H⁺ + CO₃²⁻ → HCO₃⁻', 'less carbonate, thinner shells'],
  p: { c: 280, w: 'sea' }, done: 'tick', ctl: [S('c', 'CO₂ in the air above', 'ppm', 280, 1120, 140), O('w', 'Water', [['sea', 'Sea water'], ['pure', 'Distilled water']])],
  read: b => { const p = seaPH(b, 1); return { c: b.p.c, w: b.p.w === 'sea' ? 'sea' : 'distilled', wk: b.p.w, pH: n(p, 0.003, 2), H: b.p.w === 'sea' ? round(10 ** (9 - p), 1) : round(10 ** (9 - p), 0), om: b.p.w === 'sea' ? n(4.4 * (280 / b.p.c) ** 0.78, 0.02, 2) : 0, sh: Math.max(0, n(shell(b), 0.15, 1)) }; }, cols: [['w', 'water'], ['c', 'CO₂ / ppm', 0], ['pH', 'pH', 2], ['H', 'H⁺ / nmol L⁻¹', 1], ['om', 'carbonate index Ω', 2], ['sh', 'thin shell lost / %', 1]],
  steps: [
    W('Since the year 1800, the pH of the sea has fallen from about 8.2 to 8.1. The concentration of H⁺ has thereby', ['risen by about 1%', 'risen by more than a quarter', 'fallen'], 1, 'pH is a logarithm: 10<sup>0.1</sup> = 1.26.'),
    M('In sea water, try 280, 420, 560, 840 and 1120 ppm.', 'c', 5, [280, 420, 560, 840, 1120].map(c => ({ c })), { set: { w: 'sea', c: 280 }, lock: ['w'], where: r => r.wk === 'sea', reveal: true }),
    F('Plot the H⁺ concentration against the carbon dioxide.', ['CO₂ / ppm', r => r.c], ['H⁺ / nmol L⁻¹', r => r.H], false, '', { where: r => r.wk === 'sea', say: 'Nearly a straight line: with every bit of CO₂ the sea gets more acidic.' }),
    Q('By what percentage does H⁺ rise from <b>280</b> ppm to <b>560</b> ppm, when the CO₂ is doubled?', 'rise', '%', b => 100 * (sea(b, 560).H / sea(b, 280).H - 1), b => `(${sea(b, 560).H.toFixed(1)} − ${sea(b, 280).H.toFixed(1)}) ÷ ${sea(b, 280).H.toFixed(1)} × 100 = ${(100 * (sea(b, 560).H / sea(b, 280).H - 1)).toFixed(0)}%`, '', { tol: 0.04 }),
    D('Now bubble 560 ppm through <b>distilled</b> water.', [{ c: 560, w: 'pure' }], { set: { c: 560, w: 'pure' }, lock: ['c', 'w'] }),
    Z('Mussels have trouble in more acidic water, because', ['the acid burns their skin', 'H⁺ takes the carbonate that they need for their shells', 'they cannot breathe CO₂'], 1, 'H⁺ + CO₃²⁻ → HCO₃⁻. If Ω sinks below 1, the shell dissolves faster than it grows.', { big: true, hint: 'What are shells made of?' }),
  ],
  lesson: [
    ['p', 'The sea is not sour. With a pH of 8.1 it is a weak base. But it is on its way towards sour, faster than at any time in many millions of years, and we know who pushes.'],
    ['h', 'Three steps'],
    ['rx', 'CO2 + H2O ⇌ H2CO3'], ['rx', 'H2CO3 ⇌ H+ + HCO3-'], ['rx', 'H+ + CO3^2- ⇌ HCO3-'],
    ['p', 'The last step is the bad one. The new $H^{+}$ takes away the <b>carbonate</b> that corals, mussels and many tiny algae need to build with.'],
    ['tab', ['', '1800', 'now', 'if CO₂ doubles again'], [['CO₂', '280 ppm', 'about 425 ppm', '850 ppm'], ['pH', '8.2', '8.05', '7.8'], ['carbonate', '100%', 'about 80%', 'about 45%']]],
    ['p', 'The sea is a <b>buffer</b>, and that is why its pH falls so little. Distilled water, which has nothing to resist with, drops at once to 5.6.'],
    ['fig', 'chain', 'From chimney to shell.', { t: 'CO₂|more H⁺|less CO₃²⁻|thin shells' }],
    ['ex', 'The pH falls from 8.2 to 7.8. By what factor does $[H^{+}]$ rise?', '$10^{0.4} = 2.5$.'],
    ['tip', 'Say “more <b>acidic</b>”, not “acid”. The sea will stay above pH 7.'],
    ['safe', 'Dry ice makes the gas quickly, but burns the skin, and must never be shut up in a bottle.'],
    ['deep', 'In the Bay of Naples CO₂ from a volcano bubbles through the sea floor. Where it is strongest, there are no corals and hardly a snail with a whole shell, but plenty of sea grass. There you can look into the future.'],
  ],
  exam: [
    ['When CO₂ dissolves in the sea, the carbonate ions', ['increase', 'decrease', 'stay the same'], 1, 'They are turned into hydrogencarbonate.'],
    ['The pH falls by 0.30. By what factor does [H⁺] rise?', 2, '', '10^0.30 = 2.0.', 0.02],
    ['Shells and corals are made of', ['CaCO₃', 'CaSO₄', 'NaCl', 'SiO₂'], 0, 'Calcium carbonate.'],
    ['The pH of the sea changes less than that of distilled water because sea water', ['is salty', 'is a buffer', 'is cold'], 1, 'It holds hydrogencarbonate and carbonate.'],
  ],
}),
make({
  id: 'greenhouse', ch: 17, name: 'Which gases catch heat?', tag: 'Send warmth, which no eye can see, through a tube full of gas. With air it all arrives. With others, it does not.',
  chalk: ['N₂, O₂, Ar: let heat rays pass', 'CO₂, H₂O, CH₄: absorb them', 'each doubling adds the same again'],
  p: { g: 'air', c: 400 }, T: 3, go: 'Open the shutter', snd: 'click', done: 'tick', view: { at: [0, 0, 0.09], w: 0.62, h: 0.28 },
  ctl: [O('g', 'Gas mixed into dry air', Object.entries(GASES).map(([a, v]) => [a, v[0]])), O('c', 'Concentration', [100, 200, 400, 800, 1600].map(c => [c, c + ' ppm']))],
  read: b => ({ g: GASES[b.p.g][0], gk: b.p.g, c: b.p.c, A: Math.max(0, n(absorb(b), GASES[b.p.g][1] ? 0.06 : 0.015, 2)), d: Math.log2(b.p.c / 100) }), cols: [['g', 'gas'], ['c', 'ppm', 0], ['A', 'heat rays caught / %', 2]],
  show: (b, u, r) => [(100 - (r?.A ?? absorb(b) * ramp(u, 0.3, 0.8))).toFixed(2), '% arrives'], sp: [0.27, 0.0, 0], sw: 0.15,
  scene(k, b) {
    k.rbox(0.06, 0.07, 0.11, 'iron', [-0.25, 0, 0.055]); const hot = k.cyl(0.022, 0.004, k.paint('#5a2a1a', { emissive: '#ff4a14', emissiveIntensity: 0.7 }), [-0.218, 0, 0.075], 'x'), gl = k.glow([-0.205, -0.01, 0.075], 0.05, '#ff6a2a'), beam = k.clear(k.cyl(0.016, 0.31, k.paint('#ff7a3a', { transparent: true, opacity: 0.2, depthWrite: false }), [-0.02, 0, 0.075], 'x'), 2);
    k.clear(k.cyl(0.024, 0.3, k.m('clear').clone(), [-0.02, 0, 0.075], 'x'), 3); for (const x of [-0.17, 0.13]) { k.cyl(0.027, 0.012, 'brass', [x, 0, 0.075], 'x'); k.box(0.014, 0.04, 0.05, 'walnut', [x, 0, 0.025]); } k.rbox(0.03, 0.06, 0.1, 'black', [0.165, 0, 0.05]); k.cyl(0.012, 0.004, 'steel', [0.149, 0, 0.075], 'x'); const lb = k.label('', [-0.02, -0.06, 0.016], 0.13, 0.028);
    const N = 26, dots = k.grains(N, 0.0026), P0 = Array.from({ length: N }, (_, i) => [-0.15 + 0.27 * ((i * 0.618) % 1), 0.015 * Math.sin(i * 2.4), 0.075 + 0.015 * Math.cos(i * 1.7)]); let t = 0; hot.castShadow = false;
    return (u, dt) => { t += dt; const act = GASES[b.p.g][1] > 0, m = act ? Math.round(4 + 5 * Math.log2(b.p.c / 100)) : 0; P0.forEach((p, i) => { const w = u > 0 && i < m ? 0.0016 * Math.sin(t * 30 + i) : 0; dots.at(i, i < m || !act ? p[0] + 0.004 * Math.sin(t + i) : 9, p[1] + w, p[2] + 0.003 * Math.cos(t * 1.2 + i)); dots.color(i, act ? '#e8a23a' : '#b9c6cc'); }); dots.done(); beam.material.opacity = 0.22 * ramp(u, 0, 0.2); gl.set(0.35 + 0.5 * ramp(u, 0, 0.2)); lb.set(GASES[b.p.g][0]); };
  },
  steps: [
    W('99% of dry air is nitrogen and oxygen. How much of the Earth’s heat rays do they catch?', ['Most of them', 'About half', 'Practically nothing'], 2, 'Their molecules are two equal atoms. When they swing, no charge is moved, and the rays find nothing to take hold of.'),
    M('At <b>400 ppm</b>, compare all five gases.', 'gk', 5, Object.keys(GASES).map(g => ({ g })), { set: { c: 400, g: 'air' }, lock: ['c'], where: r => r.c === 400, reveal: true }),
    M('Take <b>carbon dioxide</b>, and double it again and again, from 100 to 1600 ppm.', 'c', 5, [100, 200, 400, 800, 1600].map(c => ({ c })), { set: { g: 'co2', c: 100 }, lock: ['g'], where: r => r.gk === 'co2' }),
    F('Plot what is caught against the <b>number of doublings</b>.', ['doublings from 100 ppm', r => r.d], ['caught / %', r => r.A], false, '% each', { where: r => r.gk === 'co2', say: 'A straight line. Each doubling adds the same amount, and not each gram.' }),
    Q('For the whole Earth each doubling of CO₂ traps 3.7 W/m² more. How much is it from 280 to 420 ppm?', 'ΔF', 'W/m²', 2.16, () => 'ΔF = 3.7 × log₂(420 ÷ 280) = 3.7 × 0.585 = 2.16 W/m²', 'That is as if a small Christmas light burned on each square metre of the planet, day and night.', { tol: 0.015, hint: 'log₂(1.5) = 0.585.' }),
    Z('Without any greenhouse effect the Earth would be', ['about the same', 'about 33 °C colder, on average −18 °C', 'warmer'], 1, 'The effect itself is what keeps us alive. The trouble is how quickly we are making it stronger.', { big: true, hint: 'The Moon has the same Sun, and no air.' }),
  ],
  lesson: [
    ['p', 'In 1856 Eunice Foote put glass cylinders with different gases in the sun, and saw that the one with carbon dioxide grew hottest. An atmosphere of that gas, she wrote, would give our Earth a high temperature. Three years later John Tyndall measured with a tube like yours.'],
    ['h', 'Light in, heat out'],
    ['p', 'Sunlight passes through the air and warms the ground. The warm ground sends out <b>infrared</b> rays. Some gases absorb these and send a part of them back.'],
    ['tab', ['Gas', 'Share of dry air', 'Catches infrared?'], [['nitrogen', '78%', 'no'], ['oxygen', '21%', 'no'], ['argon', '0.9%', 'no'], ['carbon dioxide', '0.04%', 'yes'], ['methane', '0.0002%', 'yes, very strongly for each molecule'], ['water vapour', '0 to 4%', 'yes, the most in total']]],
    ['p', 'To absorb, a molecule must shift its <b>charge</b> when it swings. $CO_{2}$ can bend and stretch unevenly. $N_{2}$ and $O_{2}$ cannot.'],
    ['h', 'Why doubling counts'],
    ['p', 'In the middle of its band $CO_{2}$ already catches nearly everything. More of it works mostly at the edges, and so each <b>doubling</b> has about the same effect.'], ['eq', 'ΔF = 5.35 × \\ln\\frac{c}{c_{0}}'],
    ['ex', 'What is $ΔF$ if 280 ppm is doubled?', '$5.35 × \\ln 2 = 3.7$ W/m².'],
    ['fig', 'plot', 'More gas, but a smaller and smaller step.', { k: 'rise', x: 'CO₂', y: 'heat caught' }],
    ['tip', 'Do not mix it up with the <b>ozone hole</b>. Ozone keeps out ultraviolet light. That is another story.'],
    ['safe', 'The hot plate is a black surface at several hundred degrees. It looks cold.'],
    ['deep', 'Water vapour catches the most, but it does not decide. It rains out within days. If CO₂ warms the air, the air can hold more water, and that warms it again. So water makes the push stronger, but it does not begin it.'],
  ],
  exam: [
    ['Which of these is <b>not</b> a greenhouse gas?', ['CO₂', 'CH₄', 'N₂', 'H₂O'], 2, 'Two equal atoms.'],
    ['Greenhouse gases absorb mainly', ['ultraviolet', 'visible light', 'infrared', 'radio waves'], 2, 'The heat rays from the ground.'],
    ['Each doubling adds 3.7 W/m². What do two doublings add?', 7.4, 'W/m²', '2 × 3.7 = 7.4 W/m².', 0.005],
    ['Burning 1 mol of methane gives how many grams of CO₂ (44)?', 44, 'g', 'CH₄ + 2O₂ → CO₂ + 2H₂O: 1 mol, 44 g.', 0.005],
  ],
}),
make({
  id: 'nitrates', ch: 17, name: 'Phosphate in the river', tag: 'The water looks clear above the farm and below it. A few drops of reagent, and the river blushes blue.',
  chalk: ['phosphate + molybdate → blue', 'known samples first: a line', 'then read off the unknown'],
  p: { s: 0.5 }, secret: () => ({ f: between(0.93, 1.07, 3) }), T: 2, go: 'Measure the cell', snd: 'click', done: 'tick', view: { at: [0, 0, 0.07], w: 0.68, h: 0.3 },
  ctl: [O('s', 'In the cell', [...[0, 0.5, 1, 1.5, 2].map(c => [c, `Standard, ${c.toFixed(1)} mg/L`]), ...Object.entries(RIV).map(([a, v]) => [a, v[0]])])],
  read: b => { const c = phos(b), st = typeof b.p.s === 'number'; return { s: st ? 'standard' : RIV[b.p.s][0], sk: b.p.s, c: st ? c : '?', cc: st ? c : -1, A: Math.max(0, n(0.36 * c, 0.002, 3)) }; }, cols: [['s', 'sample'], ['c', 'phosphate / mg L⁻¹'], ['A', 'absorbance', 3]],
  scene(k, b) { const c = k.colorimeter([0, 0, 0], '#d8452e'); [0, 0.5, 1, 1.5, 2].forEach((q, i) => k.beaker([-0.21 - (i % 2) * 0.07, 0.09 - 0.045 * i, 0], 50).set(30, '#2a5fc0', 0.1 + 0.4 * q)); k.reagent([0.25, 0.05, 0], 'Molybdate\nreagent', '#e8e4b8', { alpha: 0.4 });
    return u => { const A = 0.36 * phos(b), T = 10 ** -A; c.set('#2a5fc0', 0.05 + 0.9 * A, u > 0 ? T : 0, '#d8452e'); c.cell.position.z = 0.051 + 0.05 * (1 - ramp(u, 0, 0.3)); c.meter.set(u >= 1 && b.rows.length ? last(b).A.toFixed(3) : u > 0.4 ? A.toFixed(3) : '- - -', 'absorbance'); }; },
  steps: [
    W('The solution is <b>blue</b>. To measure how blue it is, you use light that is', ['blue', 'red', 'white'], 1, 'A blue solution swallows red light. Blue light would go straight through and tell you nothing.'),
    M('Measure the five <b>standards</b>.', 'cc', 5, [0, 0.5, 1, 1.5, 2].map(s => ({ s })), { set: { s: 0 }, where: r => r.s === 'standard', reveal: true }),
    F('Draw the calibration line.', ['phosphate / mg L⁻¹', r => r.cc], ['absorbance', r => r.A], true, 'per mg/L', { where: r => r.s === 'standard', say: 'Beer’s law: twice the phosphate, twice the absorbance.' }),
    M('Now all <b>four</b> real samples.', 'sk', 4, Object.keys(RIV).map(s => ({ s })), { set: { s: 'up' }, where: r => r.s !== 'standard' }),
    Q('How much phosphate is in the river <b>below the farm</b>?', 'c', 'mg/L', b => riv(b, 'down') / b.fit.m, b => `c = ${riv(b, 'down').toFixed(3)} ÷ ${b.fit.m.toFixed(3)} = ${(riv(b, 'down') / b.fit.m).toFixed(2)} mg/L`, 'Above about 0.1 mg/L, algae begin to thrive in lakes.', { truth: b => RIV.down[1] * b.p.f, tt: 0.05, tol: 0.02, hint: 'Absorbance divided by the gradient.' }),
    Z('Phosphate itself poisons no fish. Why is it still a danger to them?', ['It makes the water sour', 'It feeds algae, and when these rot, the oxygen is used up', 'It colours the water'], 1, 'In many lakes phosphorus is what the algae are short of. One gram of it can grow hundreds of grams of algae.', { big: true, hint: 'It is a fertilizer. For whom?' }),
  ],
  lesson: [
    ['p', 'In the 1960s Lake Erie was declared dead. Slime lay on the beaches, and the fish were gone. Laws took the phosphate out of washing powder and sewage, and within some years the lake began to breathe again.'],
    ['h', 'Making the invisible visible'],
    ['p', 'Phosphate ions have no colour. With <b>molybdate</b> and a reducing agent, they form “molybdenum blue”. The more phosphate, the deeper the blue.'],
    ['h', 'The calibration line'],
    ['p', 'No instrument knows by itself what 0.36 means. First you measure samples whose content you <b>know</b>, and draw a line. Then you read off the unknown.'], ['eq', 'A = εcl'],
    ['fig', 'plot', 'Go across, and then down.', { k: 'line', x: 'concentration', y: 'absorbance' }],
    ['tab', ['Pollutant', 'Comes from', 'Harm'], [['phosphate', 'manure, sewage', 'algae bloom'], ['nitrate', 'fertilizer', 'algae; in drinking water a danger to babies'], ['heavy metals', 'mines, industry', 'poison, gather in the food chain'], ['pesticides', 'fields', 'kill insects and what eats them']]],
    ['ex', 'The gradient is 0.36 per mg/L, and a sample gives 0.27. How much is in it?', '$0.27 ÷ 0.36 = 0.75$ mg/L.'],
    ['tip', 'If a sample lies <b>above</b> your highest standard, dilute it. Never trust the line beyond its last point.'],
    ['safe', 'The reagent contains sulfuric acid, and molybdate is harmful. Collect the waste.'],
    ['deep', 'Phosphorus cannot be made, and nothing can take its place in DNA. The rock from which fertilizer comes lies in a few countries only, most of it in Morocco and Western Sahara. So it makes sense to win it back from sewage, and some cities have begun.'],
  ],
  exam: [
    ['A blue solution is best measured with', ['blue light', 'red light', 'white light'], 1, 'The colour that it absorbs.'],
    ['Gradient 0.40 per mg/L, absorbance 0.30. What is the concentration in mg/L?', 0.75, 'mg/L', '0.30 ÷ 0.40 = 0.75 mg/L.', 0.01],
    ['A calibration line is made with', ['unknown samples', 'standards of known concentration', 'pure water only'], 1, 'Then the unknown can be read off.'],
    ['A sample reads higher than all standards. You should', ['extend the line', 'dilute the sample', 'ignore it'], 1, 'And multiply afterwards.'],
  ],
}),
make({
  id: 'plastics', ch: 17, name: 'Sorting plastics by density', tag: 'All of them light, all of them bright, all in the same bin. Throw them into three liquids, and they sort themselves.',
  chalk: ['less dense than the liquid: floats', 'PP, PE float on water', 'PVC in a flame: green'],
  p: { p: 'PP', l: 'wat' }, T: 2.4, go: 'Drop it in', snd: 'drip', done: 'tick', view: { at: [0.02, -0.02, 0.07], w: 0.46, h: 0.22, el: 20 },
  ctl: [O('p', 'Piece of', Object.entries(PLA).map(([a, v]) => [a, v[0]])), O('l', 'Test', [...Object.entries(LIQ).map(([a, v]) => [a, `${v[0]}, ${v[1].toFixed(2)} g/cm³`]), ['fire', 'Hot copper wire, in a flame']])],
  read: b => { const f = b.p.l === 'fire'; return { p: PLA[b.p.p][0], pk: b.p.p, l: f ? 'hot copper wire' : LIQ[b.p.l][0], lk: b.p.l, see: f ? b.p.p === 'PVC' ? 'bright green flame' : 'ordinary yellow flame' : PLA[b.p.p][1] < LIQ[b.p.l][1] ? 'floats' : 'sinks' }; }, cols: [['p', 'plastic'], ['l', 'in'], ['see', 'what happens']],
  scene(k, b) { const bs = Object.keys(LIQ).map((q, i) => { const v = k.beaker([-0.13 + i * 0.09, 0, 0], 250); k.label(LIQ[q][0].replace(' ', '\n'), [-0.13 + i * 0.09, -0.1, 0.014], 0.07, 0.03); return v; }), fire = k.burner([0.17, 0, 0]), pc = k.rbox(0.017, 0.012, 0.006, k.paint('#fff', { roughness: 0.4 }), [0, 0, 0]), gl = k.glow([0.17, -0.02, 0.15], 0.05), ids = Object.keys(LIQ); let t = 0; fire.g.scale.setScalar(0.8);
    return (u, dt) => { t += dt; ids.forEach((q, i) => bs[i].set(150, LIQ[q][2], 0.4)); const f = b.p.l === 'fire', i = ids.indexOf(b.p.l), x = f ? 0.17 : -0.13 + i * 0.09; pc.material.color.set(PLA[b.p.p][2]); fire.set(f ? 0.8 : 0); fire.update(dt); const L = f ? 0 : bs[i].level, fl = !f && PLA[b.p.p][1] < LIQ[b.p.l][1], top = 0.17, d = ramp(u, 0.1, 0.4); let z = f ? 0.17 - 0.03 * d : fl ? top + (L - 0.012 - top) * d * d + 0.012 * ramp(u, 0.4, 0.6) + 0.001 * Math.sin(t * 3) * d : top + (L - top) * Math.min(1, ramp(u, 0.1, 0.3)) ** 2 - (L - 0.006) * ramp(u, 0.3, 0.8); pc.position.set(x + (f ? 0 : 0.006), -0.004, z); pc.rotation.y = f ? 0.4 : 0.5 * (1 - ramp(u, 0.4, 0.8)); gl.set(f && u > 0.35 ? 0.85 : 0, b.p.p === 'PVC' ? '#3aff7a' : '#ffc040'); }; },
  steps: [
    W('Which of these floats on water?', ['The bottle', 'The cap of the bottle', 'Neither'], 1, 'The cap is of poly(propene), 0.90 g/cm³. The bottle is of PET, 1.38 g/cm³. In recycling works they are parted in just this way.'),
    M('Drop all five into <b>water</b>.', 'p', 5, Object.keys(PLA).map(p => ({ p })), { set: { l: 'wat', p: 'PP' }, lock: ['l'], where: r => r.lk === 'wat', reveal: true }),
    M('Two floated. Try these two in the <b>ethanol and water</b>.', 'p', 2, [{ p: 'PP' }, { p: 'PE' }], { set: { l: 'eth', p: 'PP' }, lock: ['l'], where: r => r.lk === 'eth' && ['PP', 'PE'].includes(r.pk) }),
    M('Three sank. Try them in <b>strong salt water</b>.', 'p', 3, ['PS', 'PET', 'PVC'].map(p => ({ p })), { set: { l: 'salt', p: 'PS' }, lock: ['l'], where: r => r.lk === 'salt' && ['PS', 'PET', 'PVC'].includes(r.pk) }),
    X('PET and PVC still lie together at the bottom. Find a test that tells you which one is <b>PVC</b>.', [{ p: 'PVC', l: 'fire' }], r => r.pk === 'PVC' && r.lk === 'fire', r => r.lk === 'fire' ? 'An ordinary flame. Try the other one.' : 'Their densities are too close. No liquid will part them well.', 'Copper with chlorine makes the flame green. It is the Beilstein test.', { set: { p: 'PET', l: 'salt' }, hint: 'Only one of them contains chlorine.' }),
    Z('An unknown plastic sinks in water, but floats in strong salt water. It is', ['PP', 'PE', 'PS', 'PET'], 2, 'Between 1.00 and 1.19 g/cm³. You have shut it in from both sides.', { big: true, hint: 'Look at your two rows for each.' }),
  ],
  lesson: [
    ['p', 'Mixed plastics are worth almost nothing. Sorted, they are a raw material. One PVC bottle among ten thousand of PET can spoil the whole melt. So the sorting must be good, and it must be cheap.'],
    ['h', 'Who floats on what?'],
    ['tab', ['Sign', 'Plastic', 'Density / g cm⁻³', 'Used for'], [['1', 'PET', '1.38', 'drink bottles, fleece'], ['2', 'HDPE', '0.95', 'milk bottles, pipes'], ['3', 'PVC', '1.4', 'window frames, floors'], ['4', 'LDPE', '0.92', 'bags, film'], ['5', 'PP', '0.90', 'caps, tubs, ropes'], ['6', 'PS', '1.05', 'yoghurt pots, foam']]],
    ['fig', 'chain', 'A works with three basins.', { t: 'shred|wash|water|salt water|melt' }],
    ['p', 'With two liquids whose densities lie on both sides of it, you can <b>fence in</b> a plastic without ever weighing it.'],
    ['h', 'Three ways to use it again'],
    ['tab', ['Way', 'How', 'But'], [['mechanical', 'melt and mould', 'the chains get shorter each time'], ['chemical', 'split into monomers', 'costs energy'], ['burning', 'heat and power', 'gives off CO₂']]],
    ['ex', 'A piece weighs 2.76 g and has a volume of 2.00 cm³. Which plastic is it?', '$2.76 ÷ 2.00 = 1.38$ g/cm³: <b>PET</b>.'],
    ['tip', 'Rub the bubbles off with a finger. One small bubble can make a heavy piece float.'],
    ['safe', 'Burning plastic, and PVC above all, gives off poisonous fumes: only a tiny bit, and in the fume cupboard.'],
    ['deep', 'About nine tenths of the plastic that has ever been thrown away has never been recycled. The best bottle is still the one that is filled again.'],
  ],
  exam: [
    ['Which plastic floats on water?', ['PET', 'PVC', 'PS', 'PE'], 3, 'Its density is less than 1.00.'],
    ['A plastic of 1.05 g/cm³ in salt water of 1.19 g/cm³', ['floats', 'sinks', 'dissolves'], 0, 'It is less dense.'],
    ['4.2 g of a plastic has a volume of 4.42 cm³. What is its density in g/cm³?', 0.95, 'g/cm³', '4.2 ÷ 4.42 = 0.95 g/cm³.', 0.01],
    ['A green flame on hot copper shows', ['oxygen', 'chlorine', 'nitrogen', 'carbon'], 1, 'The Beilstein test for halogens.'],
  ],
}),
make({
  ...pot({ T: 4.5, hot: true, go: 'Make it, crystallize and weigh', bottles: [['Sulfuric\nacid', wa, 0.2]], look: (b, u) => { const q = ROUTE[b.p.r], x = ramp(u, 0.05, 0.6), hot = b.p.r !== 'per'; return { ml: 110 - 40 * ramp(u, 0.6, 1), c: k3('#dfeaea', '#2f86d0', x), a: 0.3 + 0.4 * x, solid: u < 0.62 ? 3 * (1 - x) : 5 * q[2] / 100 * ramp(u, 0.75, 1), sc: u < 0.62 ? q[6] : '#2a6fc4', fizz: b.p.r === 'ox' ? 0 : x > 0 && x < 1 ? 0.6 : 0, heat: hot && u > 0 && u < 0.75 ? 1 : 0, steam: u > 0.55 && u < 0.85 ? 0.8 : 0 }; } }),
  id: 'green', ch: 17, name: 'Green chemistry: four ways to one salt', tag: 'The same blue crystals in the end. But look at what has gone up the chimney, down the drain and through the meter.',
  chalk: ['atom economy = M(product) ÷ M(all)', 'yield says how well you worked', 'best waste: none'],
  p: { r: 'conc' }, done: 'tick', ctl: [O('r', 'Way to copper sulfate', Object.entries(ROUTE).map(([a, v]) => [a, v[0]]))],
  read: b => { const q = ROUTE[b.p.r], Y = n(q[2], 0.4, 1); return { r: q[0], rk: b.p.r, ae: q[1], Y, w: round(100 / (q[1] * Y / 100) - 1, 2), E: q[3], by: q[4], h: q[5] }; }, cols: [['r', 'way'], ['Y', 'yield / %', 1], ['w', 'waste / g per g', 2], ['E', 'heat / kJ per g', 1], ['by', 'by-product'], ['h', 'hazard, 0 to 10', 0]],
  steps: [
    W('A reaction has a yield of 100%. Does it therefore make no waste?', ['Yes', 'No: by-products are made even if everything reacts'], 1, 'Yield counts only the product. Where the other atoms go, it does not say.'),
    M('Make copper sulfate in all <b>four</b> ways.', 'rk', 4, Object.keys(ROUTE).map(r => ({ r })), { set: { r: 'conc' }, reveal: true }),
    Q('[[CuO]] + [[H2SO4]] → [[CuSO4]] + [[H2O]]. What is the <b>atom economy</b>? (79.5 + 98.1 → 159.6 + 18.0)', 'AE', '%', 89.9, () => 'AE = 159.6 ÷ (79.5 + 98.1) × 100 = 89.9%', 'And the other 10% is only water.', { tol: 0.005, hint: 'The mass of the wanted product, over the mass of all that goes in.' }),
    Q('And for Cu + 2[[H2SO4]] → [[CuSO4]] + [[SO2]] + 2[[H2O]]? (63.5 + 2 × 98.1)', 'AE', '%', 61.5, () => 'AE = 159.6 ÷ (63.5 + 196.2) × 100 = 61.5%', '', { tol: 0.006 }),
    Z('Someone says: “Copper oxide is always the greenest.” What have they forgotten to ask?', ['What colour it is', 'Where the copper oxide comes from, and what it cost to make it', 'How heavy it is'], 1, 'If it has to be made first by roasting copper at 800 °C, that must be counted too. Scrap copper with peroxide may then win.', { hint: 'A product has a life before your beaker.' }),
    Z('Of the twelve principles of green chemistry, which stands <b>first</b>?', ['Clean up waste well', 'Prevent waste, so that there is nothing to clean up', 'Use only natural substances'], 1, 'Paul Anastas and John Warner wrote them down in 1998. Natural is not the same as harmless.', { big: true, hint: 'What is better than a good cure?' }),
  ],
  lesson: [
    ['p', 'For a long time chemists asked only one thing: how much do I get? Today they ask a second: and what else do I leave behind?'],
    ['h', 'Two numbers'],
    ['eq', '\\t{atom economy} = \\frac{\\t{molar mass of wanted product}}{\\t{molar mass of all reactants}} × 100%'],
    ['p', '<b>Yield</b> tells how well the work was done. <b>Atom economy</b> tells how good the plan was. An addition, where two molecules become one, has 100%.'],
    ['tab', ['Product', 'Waste for each kg'], [['petrol', '0.1 kg'], ['bulk chemicals', 'up to 5 kg'], ['fine chemicals', '5 to 50 kg'], ['medicines', '25 to 100 kg']]],
    ['p', 'The painkiller <b>ibuprofen</b> was first made in six steps, with an atom economy of 40%. In the 1990s a new way needed only three, with 77%. It saves thousands of tonnes of waste a year, and money as well.'],
    ['h', 'Some of the twelve principles'],
    ['tab', ['Principle', 'For instance'], [['prevent waste', 'choose another reaction'], ['use catalysts', 'less heat, fewer reagents'], ['safer solvents', 'water or CO₂'], ['renewable raw materials', 'plants, scrap'], ['save energy', 'work at room temperature'], ['make it break down', 'no traces that stay for ever']]],
    ['ex', '$C_{2}H_{4} + H_{2}O → C_{2}H_{5}OH$. What is the atom economy?', 'There is only one product: <b>100%</b>.'],
    ['fig', 'bars', 'Atom economy of the four ways, in %.', { v: [['conc. acid', 61.5], ['carbonate', 72], ['peroxide', 81.6], ['oxide', 89.9]] }],
    ['tip', 'A high yield can go with a low atom economy, and the other way round. Exams love to ask for the difference.'],
    ['safe', 'Hot concentrated sulfuric acid and sulfur dioxide are the reason why nobody uses the first way at school.'],
    ['deep', 'You have now been through the whole laboratory, from the first flame to this last question. It is the one that will be asked of your generation: not only what can we make, but what should we make, and how.'],
  ],
  exam: [
    ['An addition reaction with a single product has an atom economy of', ['50%', '75%', '100%', 'it depends on the yield'], 2, 'All atoms are in the product.'],
    ['CaCO₃ → CaO + CO₂. What is the atom economy for CaO? (100 → 56 + 44)', 56, '%', '56 ÷ 100 = 56%.', 0.005],
    ['A catalyst makes a process greener because it', ['adds atoms', 'saves energy and is not used up', 'raises the atom economy to 100%'], 1, 'And it is needed only in small amounts.'],
    ['The best thing to do about waste is to', ['burn it', 'prevent it', 'bury it', 'dilute it'], 1, 'The first principle.'],
  ],
}),
];
function k3(a, b, t) { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = h(a), B = h(b), q = clamp(t); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * q).toString(16).padStart(2, '0')).join(''); }
function dox(b, w) { return titre(b, r => r.wk === w); }
function soilpH(s, lime) { const p = SOIL[s][2]; return Math.min(8.4, p + (p < 7 ? 0.55 * lime * (1 - 0.03 * lime) : 0.05 * lime)); }
// Sea water at equilibrium with the air above it, starting at 280 ppm
function seaPH(b, u) { const c = 280 + (b.p.c - 280) * u; return b.p.w === 'sea' ? 8.18 - 0.87 * Math.log10(c / 280) : 5.68 - 0.5 * Math.log10(b.p.c / 280) + 1.3 * (1 - ramp(u, 0, 0.4)); }
function shell(b) { return b.p.w === 'sea' ? 26 * ((b.p.c - 280) / 840) ** 1.3 : 48; }
function sea(b, c) { return last(b, r => r.wk === 'sea' && r.c === c); }
function absorb(b) { const k = GASES[b.p.g][1]; return k ? k * (1 + 0.24 * Math.log2(b.p.c / 400)) : 0; }
function phos(b) { return typeof b.p.s === 'number' ? b.p.s : RIV[b.p.s][1] * b.p.f; }
function riv(b, s) { return last(b, r => r.sk === s).A; }
