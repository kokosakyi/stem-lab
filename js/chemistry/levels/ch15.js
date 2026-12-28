// Chapter 15. Organic chemistry
import { make, S, O, W, M, F, P, Q, D, X, Z, n, round, clamp, ramp, last } from '../make.js';
import { tubes, pot, gas, still } from '../families.js';

const wa = '#e6ecec';
// Hydrocarbons: [name, the carbon each carbon hangs on, number of double bonds (between the first two), boiling point, condensed formula]
const HC = {
  c1: ['Methane', [-1], 0, -162, 'CH₄'], c2: ['Ethane', [-1, 0], 0, -89, 'CH₃CH₃'], c3: ['Propane', [-1, 0, 1], 0, -42, 'CH₃CH₂CH₃'], c4: ['Butane', [-1, 0, 1, 2], 0, -1, 'CH₃CH₂CH₂CH₃'], i4: ['2-Methylpropane', [-1, 0, 0, 0], 0, -12, '(CH₃)₃CH'],
  c5: ['Pentane', [-1, 0, 1, 2, 3], 0, 36, 'CH₃CH₂CH₂CH₂CH₃'], i5: ['2-Methylbutane', [-1, 0, 0, 0, 1], 0, 28, '(CH₃)₂CHCH₂CH₃'], n5: ['2,2-Dimethylpropane', [-1, 0, 0, 0, 0], 0, 10, 'C(CH₃)₄'], e2: ['Ethene', [-1, 0], 1, -104, 'CH₂=CH₂'], e3: ['Propene', [-1, 0, 1], 1, -48, 'CH₂=CHCH₃'],
};
const nC = q => HC[q][1].length, nH = q => 2 * nC(q) + 2 - 2 * HC[q][2], sub = v => String(v).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
const ALK = { eth: ['Ethanol', 'primary', 21, 'ethanal', 118, 'ethanoic acid'], iso: ['Propan-2-ol', 'secondary', 56, 'propanone', 56, 'propanone'], ter: ['2-Methylpropan-2-ol', 'tertiary', 82, 'nothing new', 82, 'nothing new'] };
const ACID = { eth: 'Ethanoic acid', but: 'Butanoic acid', sal: 'Salicylic acid' }, OL = { me: 'Methanol', et: 'Ethanol', am: '3-Methylbutan-1-ol', oc: 'Octan-1-ol' };
const SMELL = { eth: { me: 'glue, sweet', et: 'nail varnish remover', am: 'bananas', oc: 'oranges' }, but: { me: 'apples', et: 'pineapple', am: 'ripe pears', oc: 'faintly fruity' }, sal: { me: 'wintergreen', et: 'mild wintergreen', am: 'clover, flowery', oc: 'almost nothing' } };
const WATER = { pure: ['Distilled water', wa, 0.2], tap: ['Hard tap water', wa, 0.2], sea: ['Sea water', '#dfeae6', 0.25], acid: ['Water with vinegar', wa, 0.2] }, FOAM = { soap: { pure: 6.2, tap: 1.1, sea: 0.2, acid: 0.3 }, det: { pure: 6.8, tap: 6.3, sea: 5.6, acid: 6.6 } };
const ORG = { ol: ['Ethanol', wa, 0.2], al: ['Ethanal', wa, 0.2], one: ['Propanone', wa, 0.2], acid: ['Ethanoic acid', wa, 0.2], ester: ['Ethyl ethanoate', wa, 0.2] };
const OT = { carb: ['Sodium carbonate', wa, 0.25], dic: ['Acid dichromate, warm', '#e8872a', 0.7], dnp: ['2,4-DNPH', '#e8b23a', 0.5], tol: ['Tollens’ reagent, warm', wa, 0.25] };

// Aspirin samples: the melting range in °C
const ASP = { sal: [158, 160], raw: [126, 131], rec: [132, 135], pure: [135, 136], old: [118, 129] };
const KD = 1.5; // caffeine between ethyl ethanoate and water
// Plants for the still: [name, oil in 50 g / mL, comes over at, colour of the brew, smell]
const PLANT = { lav: ['Lavender flowers', 0.9, 99.2, '#8f8aa0', 'of a July garden'], ora: ['Orange peel', 1.4, 97.5, '#e6b45a', 'of oranges'], clo: ['Cloves', 3.6, 99.8, '#8a5a34', 'of cloves, and sinks'], min: ['Peppermint leaves', 0.6, 99.4, '#7f9a5a', 'cool, of mint'] };
// Fermentation and distillation share one bench: b.p.w chooses which apparatus stands on it
const washV = V => 12 * (1 - Math.exp(-V / 15)), brew = b => 92 * yeast(b.p.T);
const brewV = (b, t) => brew(b) * clamp(t / 60);
const BREW = gas({ over: true, max: 100, V: brewV, dur: 60, color: () => '#e6d7a4', alpha: () => 0.55, solid: () => 1.2, sc: '#cdb98a', bottle: 'Sugar and\nyeast' });
const DIST = still({ max: b => b.p.V, pot: 100, temp: (b, V) => 100 - 21 * Math.exp(-V / 15), liquid: ['#e6d7a4', 0.5], rec: () => ['#e8eeee', 0.25] });
const isD = b => b.p.w === 'dist';

export default [
make({
  id: 'hydrocarbons', ch: 15, name: 'Building hydrocarbons', tag: 'Black balls with four holes, white balls with one. With these two you can build all of petroleum.',
  chalk: ['carbon: always four bonds', 'alkanes CₙH₂ₙ₊₂, alkenes CₙH₂ₙ', 'isomers: same formula, other shape'],
  p: { q: 'c1' }, T: 0, go: 'Count and look it up', snd: 'tick', view: { at: [0.05, 0, 0.13], w: 0.58, h: 0.31 }, form: b => b.p.q,
  ctl: [O('q', 'Molecule', Object.entries(HC).map(([a, v]) => [a, v[0]]))],
  read: b => ({ q: HC[b.p.q][0], qk: b.p.q, C: nC(b.p.q), H: nH(b.p.q), f: `C${nC(b.p.q) > 1 ? sub(nC(b.p.q)) : ''}H${sub(nH(b.p.q))}`, bp: HC[b.p.q][3], d: HC[b.p.q][2] }), cols: [['q', 'name'], ['C', 'C', 0], ['H', 'H', 0], ['f', 'formula'], ['bp', 'boils at / °C', 0]],
  scene(k, b) {
    const m = build(b.p.q), g = k.model([-0.06, 0, 0.13], m, 0.03); k.cyl(0.04, 0.012, 'walnut', [-0.06, 0, 0.006]); k.cyl(0.002, 0.06, 'steel', [-0.06, 0, 0.04]); const pan = k.panel([0.2, 0.05, 0], 0.22, 0.14, { px: 520 }); let t = 0;
    return (u, dt) => { t += dt; g.rotation.z = 0.35 * Math.sin(t * 0.6); pan.draw(b.p.q + u, (c, w, h) => { k.text(c, HC[b.p.q][0], w / 2, h * 0.3, 46); k.text(c, HC[b.p.q][4], w / 2, h * 0.55, 34); k.text(c, u >= 1 ? `C${sub(nC(b.p.q)).replace(/^₁$/, '')}H${sub(nH(b.p.q))}, boils at ${HC[b.p.q][3]} °C`.replace('-', '−') : '', w / 2, h * 0.8, 32); }); };
  },
  steps: [
    W('How many different molecules have the formula C₅H₁₂?', ['One', 'Three', 'Twelve'], 1, 'The five carbons can stand in a row, or with one branch, or as a cross.'),
    M('Count the atoms of the five <b>straight</b> alkanes, from one carbon to five.', 'C', 5, ['c1', 'c2', 'c3', 'c4', 'c5'].map(q => ({ q })), { set: { q: 'c1' }, where: r => ['c1', 'c2', 'c3', 'c4', 'c5'].includes(r.qk), reveal: true }),
    F('Plot the hydrogens against the carbons.', ['carbon atoms', r => r.C], ['hydrogen atoms', r => r.H], false, '', { where: r => ['c1', 'c2', 'c3', 'c4', 'c5'].includes(r.qk), say: 'Each carbon more brings two hydrogens, and the two ends have one more each: C<sub>n</sub>H<sub>2n+2</sub>.' }),
    Q('How many hydrogens has an alkane with <b>20</b> carbons, as in candle wax?', 'H', '', 42, () => 'H = 2 × 20 + 2 = 42', '', { tol: 0.001 }),
    M('Now the other two molecules with five carbons.', 'qk', 2, [{ q: 'i5' }, { q: 'n5' }], { where: r => ['i5', 'n5'].includes(r.qk) }),
    Z('The more branched the isomer, the <b>lower</b> it boils. Why?', ['It is lighter', 'Its rounder molecules touch each other less, so the forces between them are weaker', 'It has fewer bonds'], 1, '36, 28 and 10 °C, all with the same formula. Shape matters.', { big: true, hint: 'Which stack better: sticks or balls?' }),
  ],
  lesson: [
    ['p', 'There are well over a hundred million known compounds, and most of them are built on one element. Carbon can hold on to carbon, again and again, in chains, branches and rings. No other element does that so well.'],
    ['h', 'Alkanes'],
    ['p', 'Hydrocarbons are made of carbon and hydrogen only. In <b>alkanes</b> all bonds are single, and the general formula is'], ['eq', 'C_{n}H_{2n+2}'],
    ['tab', ['n', 'Name', 'Formula', 'Used for'], [['1', 'methane', 'CH₄', 'natural gas'], ['2', 'ethane', 'C₂H₆', 'making ethene'], ['3', 'propane', 'C₃H₈', 'camping gas'], ['4', 'butane', 'C₄H₁₀', 'lighters'], ['8', 'octane', 'C₈H₁₈', 'petrol']]],
    ['fig', 'mol', 'Propane, drawn flat.', { a: [[2, 1.5, 'C'], [4, 1.5, 'C'], [6, 1.5, 'C'], [0.5, 1.5, 'H'], [7.5, 1.5, 'H'], [2, 0.2, 'H'], [2, 2.8, 'H'], [4, 0.2, 'H'], [4, 2.8, 'H'], [6, 0.2, 'H'], [6, 2.8, 'H']], b: [[0, 1], [1, 2], [0, 3], [2, 4], [0, 5], [0, 6], [1, 7], [1, 8], [2, 9], [2, 10]] }],
    ['h', 'Isomers'],
    ['p', '<b>Structural isomers</b> have the same molecular formula, but their atoms are joined in a different order. Their number grows wildly: butane has 2, pentane 3, decane 75, and $C_{20}H_{42}$ has 366 319.'],
    ['p', 'To name one, find the <b>longest chain</b>, number it from the end nearest the branch, and put the branches in front: 2-methylbutane.'],
    ['p', '<b>Alkenes</b> have one double bond, and so two hydrogens less: $C_{n}H_{2n}$.'],
    ['ex', 'Is $CH_{3}CH(CH_{3})CH_{2}CH_{3}$ the same as pentane?', 'It has the same formula, $C_{5}H_{12}$, but a branch. It is an isomer: <b>2-methylbutane</b>.'],
    ['tip', 'If you can turn a model until it looks like another, they are the <b>same</b> molecule. A bend in the drawing is not a branch.'],
    ['safe', 'The small hydrocarbons are gases that burn. Natural gas has no smell of its own, so a smelly sulfur compound is added to warn you.'],
    ['deep', 'In 1861 the Russian Butlerov said that each substance has one structure that explains all it does. He predicted a second butane, and soon it was made: the 2-methylpropane you have just built.'],
  ],
  exam: [
    ['The formula of the alkane with 7 carbons is', ['C₇H₁₄', 'C₇H₁₆', 'C₇H₁₂', 'C₇H₇'], 1, '2 × 7 + 2 = 16.'],
    ['Structural isomers have the same', ['boiling point', 'molecular formula', 'shape', 'name'], 1, 'Only the order of the atoms differs.'],
    ['How many bonds does a carbon atom form in any of these molecules?', 4, '', 'Always 4. A double bond counts as two.', 0.001],
    ['Which boils highest?', ['Methane', 'Propane', 'Pentane', '2,2-Dimethylpropane'], 2, 'The longest chain that is not branched.'],
  ],
}),
make({
  ...tubes({ S: { hexane: ['Hexane', wa, 0.2], hexene: ['Hex-1-ene', wa, 0.2], sun: ['Sunflower oil', '#eed86a', 0.45], coco: ['Coconut oil', '#f2efda', 0.4], lim: ['Orange-peel oil', '#f0d890', 0.35] }, R: { br: ['Bromine water', '#d9822a', 0.65], sunbr: ['The same, in sunlight', '#d9822a', 0.65], mn: ['Alkaline permanganate', '#9a2a9a', 0.7] }, sName: 'Liquid', sCol: 'liquid', p: { s: 'hexane', r: 'br' }, look: (s, r) => { const c = { sun: '#eed86a', coco: '#f2efda', lim: '#f0d890' }[s] || wa, sat = s === 'hexane' || s === 'coco'; if (r === 'mn') return sat ? { see: 'stays purple', c: ['#9a2a9a', 0.6] } : { see: 'purple goes, brown solid', c: [c, 0.3], ppt: '#6a4326' }; if (r === 'sunbr' && s === 'hexane') return { see: 'fades slowly, acid fumes', c: [c, 0.22], gas: '#f4f4f4' }; return sat ? { see: 'stays orange', c: ['#d9822a', 0.6] } : { see: 'orange gone at once', c: [c, 0.25] }; }, extra: b => ({ dr: b.p.r === 'mn' ? '–' : { hexane: 0, hexene: 41, sun: 26, coco: 2, lim: 62 }[b.p.s] + (b.p.r === 'sunbr' && b.p.s === 'hexane' ? 5 : 0) }) }),
  id: 'alkenes', ch: 15, name: 'Alkanes and alkenes', tag: 'Two clear liquids that look and smell alike. Shake them with bromine water, and one of them drinks the colour.',
  chalk: ['C=C + Br₂ → BrC–CBr', 'alkenes: addition, fast', 'alkanes: substitution, needs light'], cols: [['s', 'liquid'], ['r', 'added'], ['see', 'what you see'], ['dr', 'drops used up', 0]],
  steps: [
    W('Bromine water is shaken with hexane and with hexene. The orange goes at once in', ['hexane', 'hexene', 'both'], 1, 'The double bond opens and takes both atoms of the bromine molecule.'),
    M('Shake all five liquids with <b>bromine water</b>.', 's', 5, ['hexane', 'hexene', 'sun', 'coco', 'lim'].map(s => ({ s })), { set: { r: 'br', s: 'hexane' }, lock: ['r'], where: r => r.rk === 'br', reveal: true }),
    Z('Which is the more <b>unsaturated</b>, sunflower oil or coconut oil?', ['Sunflower oil', 'Coconut oil', 'Both the same'], 0, 'It used up 26 drops against 2. That is also why it is liquid in the kitchen, while coconut oil sets.', { hint: 'Compare the drops of bromine water used up.' }),
    M('Confirm it with <b>permanganate</b>: hexane, hexene and orange-peel oil.', 's', 3, ['hexane', 'hexene', 'lim'].map(s => ({ s })), { set: { r: 'mn', s: 'hexane' }, lock: ['r'], where: r => r.rk === 'mn' && ['hexane', 'hexene', 'lim'].includes(r.sk) }),
    D('Now put hexane with bromine water in the <b>sunlight</b>.', [{ s: 'hexane', r: 'sunbr' }], { set: { s: 'hexane', r: 'sunbr' }, lock: ['s', 'r'] }),
    Z('In sunlight hexane reacted after all, and gave off acid fumes of HBr. This was', ['addition', 'substitution: one H was exchanged for one Br', 'combustion'], 1, 'C₆H₁₄ + Br₂ → C₆H₁₃Br + HBr. In an addition nothing is left over.', { big: true, hint: 'Where did the hydrogen in HBr come from?' }),
  ],
  lesson: [
    ['p', '“Rich in unsaturated fats,” says the bottle of oil. It means that there are places in the molecule where something could still be added. You can count them with bromine.'],
    ['h', 'Saturated and unsaturated'],
    ['tab', ['', 'Alkane', 'Alkene'], [['bonds', 'only single: saturated', 'one C=C: unsaturated'], ['general formula', 'CₙH₂ₙ₊₂', 'CₙH₂ₙ'], ['bromine water', 'stays orange', 'loses its colour'], ['typical reaction', 'substitution in light', 'addition']]],
    ['h', 'Addition'],
    ['p', 'The second bond of the pair is the weaker one. It opens, and each carbon gets a new partner.'], ['rx', 'C2H4 + Br2 → C2H4Br2'], ['rx', 'C2H4 + H2 → C2H6   (nickel, 150 °C)'], ['rx', 'C2H4 + H2O → C2H5OH   (acid, 300 °C)'],
    ['p', 'With hydrogen, liquid oils become solid fats: that is how margarine was invented. And ethene can add to itself, thousands of times over: <b>poly(ethene)</b>.'],
    ['fig', 'tubes', 'Bromine water with an alkane, and with an alkene.', { l: [{ c: 't2', t: 'alkane' }, { c: 'pp', t: 'alkene' }] }],
    ['ex', 'What is formed from propene and bromine?', '1,2-dibromopropane, $CH_{2}BrCHBrCH_{3}$.'],
    ['tip', 'Say that the bromine water turns <b>colourless</b>, not “clear”. It was clear all the time.'],
    ['safe', 'Bromine burns the skin and its vapour attacks the lungs. Bromine <b>water</b> is safer, but wear gloves. Hexane catches fire easily.'],
    ['deep', 'Ripening bananas give off ethene, and it makes other fruit ripen too. So one brown banana really does hurry the whole bowl. Traders ship them green and let them ripen in rooms with a trace of the gas.'],
  ],
  exam: [
    ['Which decolourizes bromine water in the dark?', ['Ethane', 'Ethene', 'Methane', 'Butane'], 1, 'It has a double bond.'],
    ['The reaction of ethene with bromine is', ['substitution', 'addition', 'neutralization', 'cracking'], 1, 'Two molecules become one.'],
    ['How many moles of H₂ saturate 1 mol of a molecule with three C=C bonds?', 3, 'mol', 'One for each double bond: 3 mol.', 0.001],
    ['Hexane and bromine in sunlight give C₆H₁₃Br and', ['H₂', 'HBr', 'H₂O', 'Br₂'], 1, 'It is a substitution.'],
  ],
}),
make({
  ...gas({ over: true, max: 100, go: 'Heat the catalyst', V: (b, t) => crackV(b) * (1 - Math.exp(-t / 90)) / (1 - Math.exp(-300 / 90)), dur: 300, color: () => '#f1ead0', alpha: () => 0.35, solid: () => 2, sc: b => b.p.c === 'al' ? '#f0efe8' : '#b8a07a', bottle: 'Paraffin\noil' }),
  id: 'cracking', ch: 15, name: 'Cracking', tag: 'Thick oil that nobody wants goes over hot stones, and out come petrol and the stuff of plastics.',
  chalk: ['long alkane →', 'shorter alkane + alkene', 'hot, with a catalyst'],
  p: { c: 'al', T: 500 }, ctl: [O('c', 'In the tube', [['al', 'Aluminium oxide'], ['sand', 'Clean sand']]), S('T', 'Temperature', '°C', 300, 700, 50)],
  read: b => { const v = crackV(b); return { c: b.p.c === 'al' ? 'aluminium oxide' : 'sand', ck: b.p.c, T: b.p.T, V: Math.max(0, n(v, 0.5, 1)), br: v > 4 ? 'loses its colour' : 'no gas to test', soot: b.p.T >= 650 ? 'much soot' : b.p.T >= 550 ? 'a little' : 'none' }; }, cols: [['c', 'in the tube'], ['T', 'T / °C', 0], ['V', 'gas / mL', 1], ['br', 'bromine water'], ['soot', 'soot']],
  steps: [
    W('Paraffin oil is an alkane. The gas that comes from cracking it', ['leaves bromine water orange', 'takes the colour out of bromine water', 'relights a splint'], 1, 'There are too few hydrogens to go round, so one of the pieces must have a double bond.'),
    M('With <b>aluminium oxide</b>, collect the gas of 5 minutes at five temperatures.', 'T', 5, [300, 400, 500, 600, 700].map(T => ({ T })), { set: { c: 'al', T: 300 }, lock: ['c'], where: r => r.ck === 'al', reveal: true }),
    M('Replace the catalyst with <b>sand</b>, at 500 and 700 °C.', 'T', 2, [{ T: 500 }, { T: 700 }], { set: { c: 'sand', T: 500 }, lock: ['c'], where: r => r.ck === 'sand' && [500, 700].includes(r.T) }),
    Z('What does the aluminium oxide do?', ['It is used up as fuel', 'It lets the bonds break at a lower temperature', 'It absorbs the gas'], 1, 'A catalyst. Refineries use zeolites, minerals full of tiny holes.', { hint: 'Compare the two at 500 °C.' }),
    Q('C₁₀H₂₂ → C₈H₁₈ + <b>X</b>. How many <b>hydrogen</b> atoms are in X?', 'H', '', 4, () => '22 − 18 = 4, and 10 − 8 = 2, so X = C₂H₄, ethene', 'Octane for the car, and ethene for plastic bags.', { tol: 0.001 }),
    X('Find a setting that gives more than <b>60 mL</b> of gas with <b>no soot</b> at all, or only a little.', [{ c: 'al', T: 550 }, { c: 'al', T: 600 }], r => r.V > 60 && r.soot !== 'much soot', r => r.V <= 60 ? `Only ${r.V} mL. Hotter, or with the catalyst.` : 'Too hot. The molecules fall apart into carbon.', 'A refinery is run on the same edge.', { set: { c: 'al', T: 400 }, big: true, hint: 'Look at your first five rows.' }),
  ],
  lesson: [
    ['p', 'Out of a barrel of crude oil comes a fair amount of petrol, but far more thick stuff than anyone can use. The answer is to break the long molecules into short ones.'],
    ['h', 'Breaking chains'],
    ['p', 'At high temperature the chains shake so hard that C–C bonds snap. An alkane gives a shorter <b>alkane</b> and at least one <b>alkene</b>.'], ['rx', 'C10H22 → C8H18 + C2H4'],
    ['tab', ['Kind of cracking', 'Conditions', 'Gives mainly'], [['catalytic', 'about 500 °C, zeolite', 'petrol, branched alkanes'], ['steam', 'about 850 °C, less than a second', 'ethene, propene'], ['hydrocracking', 'with hydrogen under pressure', 'diesel, jet fuel']]],
    ['fig', 'rig', 'The vapour passes over the hot catalyst.', { k: 'water', l: ['gas', 'water'] }],
    ['p', 'The atoms on both sides must be the same. That is how you find the missing product.'],
    ['ex', '$C_{16}H_{34} → C_{8}H_{18} + 2C_{3}H_{6} + X$. What is X?', 'C: 16 − 8 − 6 = 2. H: 34 − 18 − 12 = 4. So X is $C_{2}H_{4}$, ethene.'],
    ['p', 'Too hot, and the molecules fall apart entirely, into hydrogen and <b>soot</b>. In refineries the soot is burned off the catalyst, and that gives the heat for the next round.'],
    ['tip', 'Two reasons for cracking are always asked: short chains are in <b>demand</b> as fuel, and alkenes are needed to make <b>polymers</b>.'],
    ['safe', 'Take the tube out of the water <b>before</b> you stop heating, or the water is sucked back on to the hot glass, and it shatters.'],
    ['deep', 'The world makes well over 150 million tonnes of ethene a year, more than any other organic compound. The green banana shipped to you, the plastic bag it lies in and the antifreeze in the lorry all go back to it.'],
  ],
  exam: [
    ['Cracking an alkane always gives at least one', ['alcohol', 'alkene', 'acid', 'ester'], 1, 'There is not enough hydrogen for all to be alkanes.'],
    ['C₁₂H₂₆ → C₇H₁₆ + X. X is', ['C₅H₁₂', 'C₅H₁₀', 'C₅H₈', 'C₄H₁₀'], 1, '12 − 7 = 5 and 26 − 16 = 10.'],
    ['The catalyst in the school experiment is', ['aluminium oxide', 'platinum', 'iron', 'manganese dioxide'], 0, 'Broken porcelain works as well.'],
    ['How many molecules of ethene come from one C₁₀H₂₂, if the only other product is C₄H₁₀?', 3, '', '10 − 4 = 6 carbons, and 6 ÷ 2 = 3.', 0.001],
  ],
}),
make({
  ...tubes({ S: ORG, R: OT, rName: 'Test with', sCol: 'liquid', rCol: 'reagent', p: { s: 'ol', r: 'carb' }, look: (s, r) => r === 'carb' ? (s === 'acid' ? { see: 'fizzes', fizz: 0.8 } : { see: 'no change' }) : r === 'dic' ? (s === 'ol' || s === 'al' ? { see: 'orange to green', c: ['#3f9a6a', 0.7] } : { see: 'stays orange', c: ['#e8872a', 0.6] }) : r === 'dnp' ? (s === 'al' || s === 'one' ? { see: 'orange solid', ppt: '#e8792a', c: ['#eec25a', 0.45] } : { see: 'stays clear yellow', c: ['#eec25a', 0.4] }) : s === 'al' ? { see: 'silver mirror', c: ['#a9afb4', 0.95], ppt: '#8f959a' } : { see: 'no change' } }),
  id: 'groups', ch: 15, name: 'Tests for functional groups', tag: 'One colourless liquid makes a mirror, one fizzes, one gives orange crystals. The group makes the difference.',
  chalk: ['–COOH: fizzes with carbonate', 'C=O: orange with 2,4-DNPH', '–CHO: silver mirror'],
  steps: [
    W('Only one of these liquids fizzes with sodium carbonate. It is', ['ethanol', 'ethanoic acid', 'propanone'], 1, 'Only the –COOH group gives its hydrogen away easily enough.'),
    M('Test all five with <b>sodium carbonate</b>.', 's', 5, Object.keys(ORG).map(s => ({ s })), { set: { r: 'carb', s: 'ol' }, lock: ['r'], where: r => r.rk === 'carb', reveal: true }),
    M('Test all five with <b>2,4-DNPH</b>.', 's', 5, Object.keys(ORG).map(s => ({ s })), { set: { r: 'dnp', s: 'ol' }, lock: ['r'], where: r => r.rk === 'dnp' }),
    M('Two of them have a C=O that answers. Tell them apart with <b>Tollens’ reagent</b>.', 's', 2, [{ s: 'al' }, { s: 'one' }], { set: { r: 'tol', s: 'one' }, lock: ['r'], where: r => r.rk === 'tol' && ['al', 'one'].includes(r.sk) }),
    M('Two liquids have not answered yet. Warm both with <b>dichromate</b>.', 's', 2, [{ s: 'ol' }, { s: 'ester' }], { set: { r: 'dic', s: 'ol' }, lock: ['r'], where: r => r.rk === 'dic' && ['ol', 'ester'].includes(r.sk) }),
    Z('A liquid gives orange crystals with 2,4-DNPH, but no silver mirror. It is', ['an alcohol', 'an aldehyde', 'a ketone', 'a carboxylic acid'], 2, 'A ketone has no hydrogen on its C=O, and so is not easily oxidized.', { big: true, hint: 'Which of your five behaved like that?' }),
  ],
  lesson: [
    ['p', 'The glass balls on a Christmas tree used to be silvered inside with sugar and silver nitrate. It is the reaction you have just done.'],
    ['h', 'The groups'],
    ['p', 'The chain of an organic molecule is lazy. What reacts is the <b>functional group</b> that sits on it.'],
    ['tab', ['Family', 'Group', 'Name ends in', 'Example'], [['alcohol', '–OH', '-ol', 'ethanol'], ['aldehyde', '–CHO', '-al', 'ethanal'], ['ketone', 'C–CO–C', '-one', 'propanone'], ['carboxylic acid', '–COOH', '-oic acid', 'ethanoic acid'], ['ester', '–COO–', '-oate', 'ethyl ethanoate']]],
    ['h', 'The tests'],
    ['tab', ['Reagent', 'You see', 'It shows'], [['sodium carbonate', 'fizz', 'carboxylic acid'], ['2,4-DNPH', 'orange solid', 'aldehyde or ketone'], ['Tollens, warm', 'silver mirror', 'aldehyde'], ['Fehling, warm', 'brick-red solid', 'aldehyde'], ['acid dichromate, warm', 'orange to green', 'alcohol (not tertiary) or aldehyde']]],
    ['p', 'In Tollens’ test the aldehyde is oxidized, and the silver ions are reduced to the metal.'], ['rx', 'CH3CHO + 2Ag+ + 3OH- → CH3COO- + 2Ag + 2H2O'],
    ['fig', 'chain', 'Oxidation, step by step.', { t: 'alcohol|aldehyde|acid' }],
    ['ex', 'A liquid turns dichromate green, but gives nothing with 2,4-DNPH. What is it?', 'An <b>alcohol</b>, primary or secondary.'],
    ['tip', 'No single test is enough. 2,4-DNPH first, then Tollens: this order sorts four families in two steps.'],
    ['safe', 'Make Tollens’ reagent fresh and pour it away at once with acid. If it dries it can explode. Dichromate causes cancer: gloves, or let the teacher do it.'],
    ['deep', 'The first breathalysers held orange dichromate crystals. A driver blew through them, and the further the green crept along the tube, the more trouble there was.'],
  ],
  exam: [
    ['A silver mirror shows', ['a ketone', 'an aldehyde', 'an ester', 'an alkene'], 1, 'Aldehydes are easily oxidized.'],
    ['The name CH₃CH₂CHO ends in', ['-ol', '-al', '-one', '-oate'], 1, 'It is propanal.'],
    ['Which reacts with sodium carbonate?', ['CH₃CH₂OH', 'CH₃COOH', 'CH₃COCH₃', 'CH₃COOCH₃'], 1, 'The carboxylic acid.'],
    ['How many moles of silver come from 0.050 mol of ethanal?', 0.1, 'mol', '2 Ag for each: 0.10 mol.', 0.005],
  ],
}),
make({
  ...still({ max: 20, pot: 60, temp: (b, V) => { const q = ALK[b.p.a], T = b.p.m === 'dist' ? q[2] : q[4]; return T + 0.03 * V; }, liquid: b => ['#e8872a', 0.7], pots: (b, V) => b.p.a === 'ter' ? '#e8872a' : k3('#e8872a', '#2f8f5a', clamp(V / 14)), rec: () => ['#e6ecec', 0.25], go: 'Heat it with acid dichromate', plot: false }),
  id: 'alcohols', ch: 15, name: 'Oxidation of alcohols', tag: 'The same orange mixture, the same alcohol. Let the vapour go, and you get one thing. Hold it back, and you get another.',
  chalk: ['primary: aldehyde, then acid', 'secondary: ketone', 'tertiary: no reaction'],
  p: { a: 'eth', m: 'dist' }, ctl: [O('a', 'Alcohol', Object.entries(ALK).map(([a, v]) => [a, v[0]])), O('m', 'Method', [['dist', 'Distil off the product as it forms'], ['ref', 'Boil 30 min under reflux, then distil']])],
  read: b => { const q = ALK[b.p.a], r = b.p.m === 'ref', T = r ? q[4] : q[2], pr = r ? q[5] : q[3]; return { a: q[0], ak: b.p.a, kind: q[1], m: r ? 'reflux' : 'distilled', mk: b.p.m, col: b.p.a === 'ter' ? 'stays orange' : 'green', T: round(T + 0.6, 1), pr, lit: pr.includes('acid') ? 'red' : 'no change' }; }, cols: [['a', 'alcohol'], ['m', 'method'], ['col', 'mixture'], ['T', 'comes over at / °C', 1], ['pr', 'product']],
  steps: [
    W('Wine left open for some weeks turns sour. Its ethanol has become', ['ethanoic acid', 'propanone', 'ethene'], 0, 'Oxygen from the air oxidizes it, with the help of bacteria.'),
    M('Oxidize <b>all three</b> alcohols, and distil off what forms.', 'ak', 3, Object.keys(ALK).map(a => ({ a })), { set: { m: 'dist', a: 'eth' }, lock: ['m'], where: r => r.mk === 'dist', reveal: true }),
    D('Now boil <b>ethanol</b> under reflux.', [{ a: 'eth', m: 'ref' }], { set: { a: 'eth', m: 'ref' }, lock: ['a', 'm'] }),
    Z('Why does reflux give the acid, and distilling the aldehyde?', ['Reflux is hotter', 'Under reflux the aldehyde runs back into the mixture, and is oxidized once more', 'Water is added'], 1, 'Ethanal boils at 21 °C. If you let it, it escapes before the second step.', { hint: 'What does a condenser do if it stands upright on the flask?' }),
    D('Try the <b>secondary</b> alcohol under reflux as well.', [{ a: 'iso', m: 'ref' }], { set: { a: 'iso', m: 'ref' }, lock: ['a', 'm'] }),
    Z('Why can the <b>tertiary</b> alcohol not be oxidized?', ['It is too heavy', 'Its carbon with the –OH carries no hydrogen that could be taken away', 'It is already an acid'], 1, 'To make C=O, a hydrogen must go from the carbon as well as from the oxygen.', { big: true, hint: 'Draw (CH₃)₃C–OH, and count the hydrogens on the middle carbon.' }),
  ],
  lesson: [
    ['p', 'The word vinegar comes from the French for sour wine. For thousands of years people made it by letting wine go wrong on purpose.'],
    ['h', 'Three kinds of alcohol'],
    ['p', 'What counts is how many carbons hang on the carbon that bears the –OH.'],
    ['tab', ['Kind', 'Example', 'Distilled', 'Reflux'], [['primary', 'ethanol', 'aldehyde', 'carboxylic acid'], ['secondary', 'propan-2-ol', 'ketone', 'ketone'], ['tertiary', '2-methylpropan-2-ol', 'none', 'none']]],
    ['rx', 'CH3CH2OH + [O] → CH3CHO + H2O'], ['rx', 'CH3CHO + [O] → CH3COOH'], ['rx', 'CH3CH(OH)CH3 + [O] → CH3COCH3 + H2O'],
    ['p', '[O] stands for oxygen from the oxidizing agent. The agent itself is <b>reduced</b>: orange dichromate to green chromium(III).'], ['rx', 'Cr2O7^2- + 14H+ + 6e- → 2Cr^3+ + 7H2O'],
    ['p', '<b>Reflux</b> means boiling with an upright condenser. Vapours condense and run back, so you can heat for hours and lose nothing.'],
    ['fig', 'rig', 'Distilling off the aldehyde.', { k: 'still' }],
    ['ex', 'What do you get from butan-1-ol under reflux?', 'It is primary: <b>butanoic acid</b>, the smell of rancid butter.'],
    ['tip', 'To say which kind it is, look at the carbon with the –OH and count its <b>hydrogens</b>: two (or three) primary, one secondary, none tertiary.'],
    ['safe', 'Dichromate is poisonous and causes cancer. Many schools use acid permanganate instead. Alcohols burn: use an electric heater.'],
    ['deep', 'Your liver oxidizes ethanol in the same two steps. The aldehyde in between is what causes much of a hangover. In many people of East Asian descent the second enzyme is slow, and their faces flush after one glass.'],
  ],
  exam: [
    ['Propan-2-ol is oxidized to', ['propanal', 'propanone', 'propanoic acid', 'propene'], 1, 'It is a secondary alcohol.'],
    ['To make an aldehyde from a primary alcohol you should', ['use reflux', 'distil it off as it forms', 'use excess oxidant'], 1, 'So that it is not oxidized further.'],
    ['Which one leaves acid dichromate orange?', ['Ethanol', 'Butan-2-ol', '2-Methylpropan-2-ol', 'Methanol'], 2, 'It is tertiary.'],
    ['What mass of ethanoic acid (60) can 4.6 g of ethanol (46) give at most?', 6, 'g', '0.10 mol × 60 = 6.0 g.', 0.01],
  ],
}),
make({
  ...pot({ T: 4, hot: true, go: 'Warm it, then pour into carbonate solution', bottles: [['Alcohol', wa, 0.2], ['Acid', wa, 0.2], ['Sulfuric\nacid', wa, 0.2]], look: (b, u) => ({ ml: 100, c: '#dfe8e6', a: 0.35, heat: u > 0 && u < 0.6 ? 1 : 0, steam: u > 0.1 && u < 0.6 ? 0.5 : 0, fizz: u > 0.6 && u < 0.9 ? 0.5 : 0, float: [22 * estY(b) / 100 * ramp(u, 0.6, 0.95), '#eee6b4'] }) }),
  id: 'esters', ch: 15, name: 'Making esters', tag: 'An acid that stinks and an alcohol that stings. Together they smell of pineapple.',
  chalk: ['acid + alcohol ⇌ ester + water', 'conc. H₂SO₄ is the catalyst', 'it is an equilibrium'],
  p: { a: 'eth', o: 'et', c: 'yes', x: 1 }, done: 'tick', ctl: [O('a', 'Acid', Object.entries(ACID)), O('o', 'Alcohol', Object.entries(OL)), O('c', 'Drops of sulfuric acid', [['yes', 'Yes'], ['no', 'No']]), S('x', 'Alcohol for each acid', 'mol', 1, 5, 1)],
  read: b => ({ a: ACID[b.p.a], ak: b.p.a, o: OL[b.p.o], ok: b.p.o, c: b.p.c, x: b.p.x, Y: round(estY(b) + (Math.random() - 0.5) * 0.6, 1), smell: b.p.c === 'yes' ? SMELL[b.p.a][b.p.o] : 'still of the acid' }), cols: [['a', 'acid'], ['o', 'alcohol'], ['c', 'H₂SO₄'], ['x', 'alcohol : acid', 0], ['Y', 'yield / %', 1], ['smell', 'smells of']],
  steps: [
    W('One mole of ethanoic acid and one mole of ethanol are boiled for hours with a catalyst. The yield of ester is', ['100%', 'about 67%', 'about 10%'], 1, 'It is an equilibrium. The water that forms splits some of the ester again.'),
    M('With <b>butanoic acid</b> (rancid butter!), make esters with all four alcohols.', 'o', 4, Object.keys(OL).map(o => ({ o })), { set: { a: 'but', o: 'me', c: 'yes', x: 1 }, lock: ['a', 'c', 'x'], where: r => r.ak === 'but' && r.c === 'yes', reveal: true }),
    D('Leave out the <b>sulfuric acid</b> once.', [{ a: 'but', o: 'et', c: 'no', x: 1 }], { set: { a: 'but', o: 'et', c: 'no', x: 1 }, lock: ['a', 'o', 'c', 'x'] }),
    M('With ethanoic acid and ethanol, use 1, 2, 3, 4 and 5 moles of alcohol for each mole of acid.', 'x', 5, [1, 2, 3, 4, 5].map(x => ({ x })), { set: { a: 'eth', o: 'et', c: 'yes', x: 1 }, lock: ['a', 'o', 'c'], where: r => r.ak === 'eth' && r.ok === 'et' && r.c === 'yes' }),
    Q('With 1 : 1 the yield is two thirds. Work out K = [ester][water] ÷ ([acid][alcohol]).', 'K', '', 4, () => 'K = (⅔ × ⅔) ÷ (⅓ × ⅓) = 4', 'More alcohol pushes the balance towards the ester, as Le Chatelier says.', { tol: 0.02 }),
    X('A sweet maker wants the scent of <b>bananas</b>.', [{ a: 'eth', o: 'am', c: 'yes', x: 1 }], r => r.smell === 'bananas', r => `That smells of ${r.smell}.`.replace('of still of', 'still of'), 'Its name is 3-methylbutyl ethanoate. Bees use it too, to call each other to the attack.', { set: { a: 'eth', o: 'me', c: 'yes', x: 1 }, big: true, hint: 'Ethanoic acid is right. Try the alcohols.' }),
  ],
  lesson: [
    ['p', 'The strawberry in your yoghurt may never have seen a field. A ripe fruit makes its scent from dozens of esters, and a chemist can make them one by one.'],
    ['h', 'The reaction'],
    ['rx', 'CH3COOH + C2H5OH ⇌ CH3COOC2H5 + H2O'],
    ['p', 'The acid loses its –OH, the alcohol its H, and these two make water. That is a <b>condensation</b>. Backwards, with water, it is <b>hydrolysis</b>.'],
    ['p', 'The sulfuric acid is a <b>catalyst</b>, and as it takes up water it also draws the balance to the right.'],
    ['h', 'Names'],
    ['p', 'First the alcohol, then the acid: from <b>methan</b>ol and <b>butan</b>oic acid comes <b>methyl butanoate</b>.'],
    ['tab', ['Ester', 'Smells of'], [['methyl butanoate', 'apples'], ['ethyl butanoate', 'pineapple'], ['3-methylbutyl ethanoate', 'bananas'], ['octyl ethanoate', 'oranges'], ['methyl salicylate', 'wintergreen, muscle rub']]],
    ['p', 'The mixture is poured into <b>sodium carbonate</b>. This removes what is left of the acids, and the ester floats on top, for it does not dissolve in water.'],
    ['fig', 'chain', 'How to clean it.', { t: 'warm|carbonate|top layer|dry' }],
    ['ex', 'What is formed from ethanoic acid and propan-1-ol?', 'Propyl ethanoate, with a scent of pears, and water.'],
    ['tip', 'In the formula the part with <b>C=O</b> comes from the acid. $CH_{3}COOC_{2}H_{5}$ is ethyl <b>ethanoate</b>.'],
    ['safe', 'Concentrated sulfuric acid burns badly. The alcohols catch fire: a water bath, no flame.'],
    ['deep', 'Fats are esters as well, of the alcohol glycerol with three long acids. And if both the acid and the alcohol have two groups each, the esters join up into endless chains: polyester, the fibre of your fleece.'],
  ],
  exam: [
    ['Ethyl methanoate is made from', ['ethanol and methanoic acid', 'methanol and ethanoic acid', 'ethane and methane'], 0, 'Alcohol first, then acid.'],
    ['The other product of esterification is', ['hydrogen', 'water', 'carbon dioxide', 'salt'], 1, 'It is a condensation.'],
    ['12 g of ethanoic acid (60) gives 11.7 g of ethyl ethanoate (88). What is the yield in %?', 66.5, '%', 'Theory: 0.20 × 88 = 17.6 g; 11.7 ÷ 17.6 = 66.5%.', 0.012],
    ['An excess of alcohol raises the yield because', ['it is a catalyst', 'the equilibrium moves to the right', 'it lowers the temperature'], 1, 'Le Chatelier’s principle.'],
  ],
}),
make({
  ...BREW,
  id: 'fermentation', ch: 15, name: 'Fermentation and distilling ethanol', tag: 'Yeast eats sugar, and leaves alcohol and bubbles. A still then sorts the alcohol from the water.',
  chalk: ['C₆H₁₂O₆ → 2C₂H₅OH + 2CO₂', 'yeast, no air, 25 to 40 °C', 'above 50 °C the enzymes die'],
  p: { w: 'brew', T: 30, V: 20 }, form: b => b.p.w, go: 'Begin', snd: 'click', done: 'tick', view: { at: [0.02, 0.01, 0.19], w: 0.84, h: 0.45, az: -3, el: 10 },
  ctl: [O('w', 'What to do', [['brew', 'Ferment sugar for an hour'], ['dist', 'Distil 100 mL of finished brew, 12%']]), S('T', 'Brew at', '°C', 5, 65, 5), S('V', 'Collect', 'mL', 10, 50, 10)],
  read: b => { if (isD(b)) { const s = n(washV(b.p.V) / b.p.V * 100, 0.3, 1); return { w: 'distilled', wk: 'dist', T: '–', gas: '–', V: b.p.V, s, fire: s > 50 ? 'burns' : 'does not burn' }; } return { w: 'fermented', wk: 'brew', T: b.p.T, gas: brew(b) ? n(brew(b), 0.6, 1) : 0, V: '–', s: '–', fire: '–' }; },
  cols: [['w', 'done'], ['T', 'T / °C', 0], ['gas', 'CO₂ in 1 h / mL', 1], ['V', 'collected / mL', 0], ['s', 'alcohol / %', 1], ['fire', 'with a match']],
  sp: [0.36, 0.05, 0], show: (b, u, r) => isD(b) ? DIST.show(b, u, null) : [brewV(b, 60 * u).toFixed(0), `mL after ${(60 * u).toFixed(0)} min`],
  live: b => isD(b) ? DIST.live(b) : { ...BREW.live(b), x: 'time / min', note: 'Carbon dioxide in the cylinder.' },
  scene: (k, b) => (isD(b) ? DIST : BREW).scene(k, b),
  steps: [
    W('Yeast is kept at 65 °C. It makes', ['more gas than at 35 °C', 'as much gas', 'no gas'], 2, 'The heat has destroyed its enzymes. It is dead.'),
    M('Ferment for an hour at six temperatures.', 'T', 6, [5, 15, 25, 35, 45, 65].map(T => ({ T })), { set: { w: 'brew', T: 5 }, lock: ['w'], where: r => r.wk === 'brew', reveal: true }),
    Q('How many grams of ethanol (46) can 90 g of glucose (180) give at the most?', 'm', 'g', 46, () => 'n = 90 ÷ 180 = 0.50 mol, twice as much ethanol: 1.00 mol = 46 g', 'The other 44 g go off as carbon dioxide.', { tol: 0.005, hint: 'Each glucose gives two ethanol.' }),
    M('Yeast dies at about 15% alcohol. To get more, <b>distil</b>: collect 10, 20, 30 and 50 mL.', 'V', 4, [10, 20, 30, 50].map(V => ({ V })), { set: { w: 'dist', V: 10 }, lock: ['w'], where: r => r.wk === 'dist' }),
    Z('The more you collect, the weaker it is. Why?', ['The alcohol burns away', 'Alcohol boils at 78 °C and comes first, and more and more water follows', 'The glass leaks'], 1, 'The thermometer tells you: it climbs from 79 towards 100 °C.', { hint: 'Look at the curve of the temperature.' }),
    Z('Why must the flask of yeast be closed to the <b>air</b>?', ['The gas smells', 'With oxygen, yeast breathes and makes water, and bacteria turn alcohol into vinegar', 'The sugar would evaporate'], 1, 'Fermentation is life <b>without air</b>, as Louis Pasteur put it.', { big: true, hint: 'What would you do with sugar if you had all the oxygen you wanted?' }),
  ],
  lesson: [
    ['p', 'Bread and beer are twins. In both, yeast eats sugar and gives off gas and alcohol. The baker wants the gas and drives off the alcohol, and the brewer does nearly the opposite.'],
    ['h', 'Fermentation'],
    ['rx', 'C6H12O6(aq) → 2C2H5OH(aq) + 2CO2(g)'],
    ['tab', ['It needs', 'Because'], [['yeast', 'its enzymes are the catalyst'], ['25 to 40 °C', 'cold is slow, hot destroys the enzymes'], ['no air', 'or water and vinegar form'], ['water and sugar', 'the yeast lives in it']]],
    ['fig', 'plot', 'The best temperature for yeast.', { k: 'bell', x: 'temperature', y: 'rate' }],
    ['h', 'Distilling'],
    ['p', 'The vapour over a mixture is richer in the part that boils more easily. A tall column repeats this many times, up to <b>95.6%</b>. There the vapour and the liquid have the same mixture, and distilling helps no further.'],
    ['h', 'The other way'],
    ['tab', ['', 'Fermentation', 'Ethene and steam'], [['raw material', 'sugar, renewable', 'crude oil'], ['conditions', '30 °C, 1 bar', '300 °C, 65 bar'], ['speed', 'days', 'seconds'], ['purity', 'needs distilling', 'almost pure']]],
    ['ex', 'What volume of $CO_{2}$ (24.0 L/mol) comes from 9.0 g of glucose?', '$9.0 ÷ 180 = 0.050$ mol, twice that is 0.10 mol: 2.4 L.'],
    ['tip', 'Write <b>anaerobic</b> for “without oxygen”. It earns the mark.'],
    ['safe', 'Never distil at home. It is against the law in most countries, and the vapour explodes. In cellars full of fermenting wine, people have died of the carbon dioxide.'],
    ['deep', 'Yeast makes alcohol as a weapon. It can stand more of it than most microbes, and so poisons its rivals at the table. At 15% it falls victim to it itself.'],
  ],
  exam: [
    ['The gas from fermentation is', ['oxygen', 'carbon dioxide', 'hydrogen', 'nitrogen'], 1, 'It turns limewater milky.'],
    ['The best temperature is about', ['5 °C', '35 °C', '65 °C', '100 °C'], 1, 'Fast, and the enzymes survive.'],
    ['How many moles of ethanol come from 0.25 mol of glucose?', 0.5, 'mol', '2 × 0.25 = 0.50 mol.', 0.005],
    ['Ethanol and water are separated by', ['filtration', 'fractional distillation', 'chromatography', 'crystallization'], 1, 'They boil at 78 and 100 °C.'],
  ],
}),
make({
  ...pot({ T: 4.5, hot: true, go: 'Boil the fat with alkali', bottles: [['Olive oil', '#dcc84a', 0.6], ['Sodium\nhydroxide', wa, 0.2]], look: (b, u) => { const x = soapX(b) * ramp(u, 0.05, 0.6), salted = ramp(u, 0.65, 0.9); return { ml: 90, c: k3('#ece4ae', '#f3efdc', x), a: 0.45 + 0.35 * x * (1 - 0.6 * salted), stir: true, heat: u > 0 && u < 0.6 ? 1 : 0, steam: u > 0 && u < 0.6 ? 0.8 : 0, float: [b.p.salt === 'yes' ? 28 * soapX(b) * salted : 12 * (1 - x), b.p.salt === 'yes' && salted > 0 ? '#f6f1de' : '#dcc84a'] }; } }),
  id: 'soap', ch: 15, name: 'Making soap', tag: 'Olive oil and lye, two things you would never wash with. An hour later they are a bar of soap.',
  chalk: ['fat + 3NaOH', '→ glycerol + 3 soap', 'salt makes the soap float'],
  p: { m: 1.3, t: 60, salt: 'yes' }, done: 'tick', ctl: [S('m', 'NaOH for 10.0 g of oil', 'g', 0.8, 2, 0.1, 1), S('t', 'Boil for', 'min', 10, 90, 10), O('salt', 'Add salt at the end', [['yes', 'Yes'], ['no', 'No']])],
  read: b => { const x = soapX(b), free = Math.max(0, b.p.m - 1.355 * x); return { m: b.p.m, t: b.p.t, salt: b.p.salt, y: b.p.salt === 'yes' ? n(10.3 * x, 0.06, 1) : 0, fat: round((1 - x) * 10, 1), pH: free > 0.08 ? round(12.6 + 0.5 * Math.log10(free), 1) : 9.6, is: b.p.salt === 'no' ? 'a thick glue' : x < 0.9 ? 'greasy' : free > 0.12 ? 'burns the skin' : 'mild soap' }; }, cols: [['m', 'NaOH / g', 1], ['t', 'min', 0], ['y', 'soap / g', 1], ['fat', 'fat left / g', 1], ['pH', 'pH', 1], ['is', 'result']],
  steps: [
    W('Soap is made from fat and', ['an acid', 'a strong alkali', 'an alcohol'], 1, 'The alkali splits the fat into glycerol and the salts of its long acids. These salts are the soap.'),
    M('With 1.3 g of sodium hydroxide, boil for four different times.', 't', 4, [10, 30, 60, 90].map(t => ({ t })), { set: { m: 1.3, salt: 'yes', t: 10 }, lock: ['m', 'salt'], where: r => r.m === 1.3 && r.salt === 'yes', reveal: true }),
    D('What if you do <b>not</b> add salt?', [{ m: 1.3, t: 90, salt: 'no' }], { set: { m: 1.3, t: 90, salt: 'no' }, lock: ['m', 't', 'salt'] }),
    Z('Why does salt make the soap come out?', ['It reacts with the soap', 'Soap dissolves much less in water that is full of sodium ions', 'It cools the water'], 1, 'The common ion effect. The glycerol stays behind in the salt water.', { hint: 'Soap is a sodium salt.' }),
    Q('Olive oil is mostly triolein, 885 g/mol. How much NaOH (40.0) does 10.0 g need? Three for each molecule.', 'm', 'g', 1.356, () => 'n = 10.0 ÷ 885 = 0.0113 mol, × 3 × 40.0 = 1.356 g', '', { tol: 0.01 }),
    X('Make a <b>mild</b> soap: no more than 1 g of fat left, and no lye left over.', [{ m: 1.3, t: 60, salt: 'yes' }, { m: 1.3, t: 90, salt: 'yes' }], r => r.is === 'mild soap', r => r.is === 'greasy' ? 'Too much fat is left. Longer, or more alkali.' : r.is === 'burns the skin' ? 'There is lye left in it. Less alkali.' : 'It has not come out. Add salt.', 'Soap makers leave a little fat on purpose, as you did. It is kinder to the skin.', { set: { m: 1.6, t: 60, salt: 'yes' }, big: true, hint: 'A little less than the amount you have just worked out.' }),
  ],
  lesson: [
    ['p', 'Clay tablets from Babylon, more than four thousand years old, tell how to boil fats with ashes. The ashes gave the alkali. The recipe is still the same.'],
    ['h', 'Saponification'],
    ['p', 'A fat is an <b>ester</b> of glycerol with three long carboxylic acids. A strong alkali splits it for good.'], ['rx', '(C17H33COO)3C3H5 + 3NaOH → 3C17H33COONa + C3H5(OH)3'],
    ['h', 'How it cleans'],
    ['p', 'Each soap ion has two ends. The head, $COO^{−}$, loves water. The long tail hates it, but loves grease. So the tails stick into the grease, the heads into the water, and the dirt is carried off in little balls called <b>micelles</b>.'],
    ['tab', ['Part', 'Made of', 'Likes'], [['head', '–COO⁻ Na⁺', 'water'], ['tail', 'a chain of 12 to 18 carbons', 'grease']]],
    ['fig', 'chain', 'In the soap works.', { t: 'boil|salt out|wash|mould' }],
    ['p', 'With <b>potassium</b> hydroxide you get soft and liquid soaps, with sodium the hard bars.'],
    ['ex', 'How much NaOH (40) splits 442.5 g of a fat with 885 g/mol?', '$0.500 × 3 × 40 = 60$ g.'],
    ['tip', 'Remember the products: <b>soap and glycerol</b>. Exams ask for the second, since everybody forgets it.'],
    ['safe', 'Hot sodium hydroxide blinds and burns. Goggles, gloves, and never use home-made soap before its pH is below 10.'],
    ['deep', 'Soap has saved more lives than most medicines. The coat of many viruses is a film of fat. The tails of the soap push into it, and the virus falls to pieces. Twenty seconds are enough.'],
  ],
  exam: [
    ['The other product in making soap is', ['ethanol', 'glycerol', 'water only', 'methane'], 1, 'Three –OH groups on three carbons.'],
    ['The part of soap that dissolves in grease is', ['the –COO⁻ head', 'the long hydrocarbon tail', 'the Na⁺ ion'], 1, 'Like dissolves like.'],
    ['How many moles of NaOH split 0.20 mol of a fat?', 0.6, 'mol', '3 × 0.20 = 0.60 mol.', 0.005],
    ['Salt is added at the end in order to', ['neutralize the alkali', 'make the soap separate', 'give it a taste'], 1, 'It is called salting out.'],
  ],
}),
make({
  ...tubes({ foam: true, S: WATER, R: { soap: ['Soap solution', '#eee9d4', 0.35], det: ['Washing-up liquid', '#bfe0c0', 0.4] }, sName: 'Shake 10 mL of', rName: 'With 5 drops of', sCol: 'water', rCol: 'cleaner', p: { s: 'pure', r: 'soap' }, go: 'Shake for 10 seconds', look: (s, r) => { const f = FOAM[r][s] / 7; if (r === 'det') return { see: 'clear, much foam', foam: f, c: ['#dcecdc', 0.25] }; return { pure: { see: 'much foam', foam: f, c: ['#eceade', 0.35] }, tap: { see: 'scum, little foam', foam: f, ppt: '#d6d2c4' }, sea: { see: 'thick scum', foam: f, ppt: '#ccc8ba' }, acid: { see: 'milky, no foam', foam: f, ppt: '#f0eee6' } }[s]; }, extra: b => ({ f: Math.max(0, n(FOAM[b.p.r][b.p.s], 0.08, 1)) }) }),
  id: 'detergent', ch: 15, name: 'Soap against detergent', tag: 'The same shake, the same five drops. In one tube a tower of foam, in the other a grey scum.',
  chalk: ['2 soap⁻ + Ca²⁺ → scum', 'detergents: no scum', 'acid turns soap back to a fatty acid'], cols: [['s', 'water'], ['r', 'cleaner'], ['see', 'what you see'], ['f', 'foam / cm', 1]],
  steps: [
    W('Which one is still good for washing your hair in the sea?', ['Soap', 'A detergent such as shampoo', 'Neither'], 1, 'Its salts with calcium and magnesium dissolve, and so there is no scum.'),
    M('Shake <b>soap</b> with all four waters.', 's', 4, Object.keys(WATER).map(s => ({ s })), { set: { r: 'soap', s: 'pure' }, lock: ['r'], where: r => r.rk === 'soap', reveal: true }),
    M('Now the <b>washing-up liquid</b>.', 's', 4, Object.keys(WATER).map(s => ({ s })), { set: { r: 'det', s: 'pure' }, lock: ['r'], where: r => r.rk === 'det' }),
    Z('The scum in hard water is', ['dirt from the tap', 'the calcium salt of the soap, which does not dissolve', 'salt'], 1, '2C₁₇H₃₅COO⁻ + Ca²⁺ → (C₁₇H₃₅COO)₂Ca. All soap that goes into scum is lost for washing.', { hint: 'What makes water hard?' }),
    Q('What percentage of the <b>soap’s</b> foam was lost in hard tap water?', 'loss', '%', b => 100 * (1 - fm(b, 'tap') / fm(b, 'pure')), b => `(${fm(b, 'pure').toFixed(1)} − ${fm(b, 'tap').toFixed(1)}) ÷ ${fm(b, 'pure').toFixed(1)} × 100 = ${(100 * (1 - fm(b, 'tap') / fm(b, 'pure'))).toFixed(0)}%`, '', { tol: 0.03 }),
    Z('With vinegar, soap became milky and lost its foam. Why did the detergent not?', ['It is stronger', 'It is the salt of a strong acid, so H⁺ does not bind to it', 'It contains no carbon'], 1, 'Soap is the salt of a <b>weak</b> acid. Acid turns it back into the fatty acid, which does not dissolve.', { big: true, hint: 'Compare –COO⁻ with –SO₃⁻.' }),
  ],
  lesson: [
    ['p', 'In the First World War fat was scarce in Germany, for people needed it to eat. Chemists looked for something to wash with that needed no fat, and found the first synthetic detergents.'],
    ['h', 'The same plan, another head'],
    ['tab', ['', 'Soap', 'Detergent'], [['made from', 'fats and alkali', 'petroleum or plant oils and sulfuric acid'], ['head', '–COO⁻', '–SO₃⁻ or –OSO₃⁻'], ['in hard water', 'scum', 'works'], ['in acid', 'fails', 'works'], ['broken down in nature', 'easily', 'mostly easily, since the 1960s']]],
    ['rx', '2C17H35COO- + Ca^2+ → (C17H35COO)2Ca(s)'],
    ['p', 'Both lower the <b>surface tension</b> of water, so that it wets cloth in place of rolling off, and both lift grease in <b>micelles</b>.'],
    ['fig', 'tubes', 'Soap in soft and in hard water.', { l: [{ c: 'pp', t: 'soft' }, { c: 'pp', ppt: 't2', t: 'hard' }] }],
    ['ex', 'Why do washing powders contain zeolites?', 'They trade their sodium ions for <b>calcium</b> ions, and so soften the water.'],
    ['p', 'The first detergents had branched tails that bacteria could not eat, and white foam lay metres deep on rivers. Since then the tails have been made straight.'],
    ['tip', 'Foam looks good, but it does not clean. Dishwasher tablets hardly foam at all.'],
    ['safe', 'Dishwasher tablets are strongly alkaline. Keep them away from small children.'],
    ['deep', 'Your lungs make a detergent of their own. Without it, the surface tension of the water in the tiny air sacs would make them collapse. Babies born too soon do not have enough of it, and get it as a medicine.'],
  ],
  exam: [
    ['Scum forms when soap meets', ['Na⁺', 'Ca²⁺', 'Cl⁻', 'K⁺'], 1, 'Calcium soaps do not dissolve.'],
    ['The head of a typical detergent is', ['–COO⁻', '–SO₃⁻', '–CH₃', '–NH₂'], 1, 'A sulfonate.'],
    ['How many moles of soap ions does 0.010 mol of Ca²⁺ waste?', 0.02, 'mol', '2 × 0.010 = 0.020 mol.', 0.005],
    ['Early detergents caused foam on rivers because', ['they were acids', 'bacteria could not break down their branched tails', 'they contained calcium'], 1, 'Straight tails are biodegradable.'],
  ],
}),
make({
  ...pot({ T: 4.5, hot: true, size: 100, go: 'Warm it, then cool it in ice', bottles: [['Salicylic\nacid', '#f2f0ea', 0.7], ['Ethanoic\nanhydride', wa, 0.2], ['Phosphoric\nacid', wa, 0.2]], look: (b, u) => { const x = aspX(b); return { ml: 40, c: '#e4ebe8', a: 0.35, heat: u > 0 && u < 0.5 ? 1 : 0, solid: u === 0 ? 3 : u < 0.6 ? 3 * (1 - ramp(u, 0.05, 0.3)) : 7 * x * ramp(u, 0.65, 0.95), sc: '#f8f7f2' }; } }),
  id: 'aspirin', ch: 15, name: 'Making aspirin', tag: 'Two spoons of white powder, a sour liquid, ten minutes of warmth. Then cool it, and the most famous medicine in the world falls out like snow.',
  chalk: ['salicylic acid + ethanoic anhydride', '→ aspirin + ethanoic acid', '138 g/mol → 180 g/mol'],
  p: { V: 4, T: 60, t: 10 }, done: 'tick', ctl: [S('V', 'Ethanoic anhydride', 'mL', 1, 6, 1), S('T', 'Water bath', '°C', 30, 90, 10), S('t', 'Time', 'min', 5, 30, 5)],
  read: b => { const m = n(2.607 * aspX(b), 0.012, 2); return { V: b.p.V, T: b.p.T, t: b.p.t, m, Y: round(m / 2.607 * 100, 1) }; }, cols: [['V', 'anhydride / mL', 0], ['T', 'T / °C', 0], ['t', 'min', 0], ['m', 'dry crystals / g', 2], ['Y', 'yield / %', 1]],
  steps: [
    W('From 2.0 g of salicylic acid you can get, at the very most,', ['2.0 g of aspirin', 'about 2.6 g of aspirin', 'about 1.5 g of aspirin'], 1, 'Each molecule gains a CH₃CO group in place of an H, and so becomes heavier.'),
    Q('Work out this <b>theoretical yield</b>. (salicylic acid 138.1, aspirin 180.2 g/mol)', 'm', 'g', 2.61, () => 'n = 2.00 ÷ 138.1 = 0.01448 mol, m = 0.01448 × 180.2 = 2.61 g', '', { tol: 0.01, hint: 'One mole gives one mole.' }),
    M('With 4 mL of anhydride for 10 minutes, try four different temperatures.', 'T', 4, [30, 50, 70, 90].map(T => ({ T })), { set: { V: 4, t: 10, T: 30 }, lock: ['V', 't'], where: r => r.V === 4 && r.t === 10, reveal: true }),
    M('At 70 °C, try 5, 10, 20 and 30 minutes.', 't', 4, [5, 10, 20, 30].map(t => ({ t })), { set: { V: 4, T: 70, t: 5 }, lock: ['V', 'T'], where: r => r.V === 4 && r.T === 70 }),
    Z('Even at best some aspirin is missing. Where is it?', ['It has evaporated', 'Some stays dissolved in the cold water and on the filter', 'The balance is wrong'], 1, 'That is why you wash with <b>ice-cold</b> water, and with little of it.', { hint: 'Think of what you do after the crystals have formed.' }),
    X('Get a yield of <b>80%</b> or more in no more than <b>15 minutes</b>.', [{ V: 4, T: 80, t: 15 }, { V: 5, T: 80, t: 15 }], r => r.Y >= 80 && r.t <= 15, r => r.t > 15 ? 'That took too long.' : `${r.Y}%. ${r.T < 70 ? 'Warmer.' : r.V < 3 ? 'Too little anhydride.' : 'A little longer, or a few degrees more.'}`, 'A factory would add: and let the solvent go round again.', { set: { V: 3, T: 60, t: 15 }, big: true, hint: 'Which temperature was best?' }),
  ],
  lesson: [
    ['p', 'The Greeks chewed willow bark against fever. In 1763 the English clergyman Edward Stone gave the powdered bark to fifty people and reported to the Royal Society that it worked. But it tore at the stomach.'],
    ['h', 'A small change'],
    ['p', 'The bark leads to <b>salicylic acid</b>. In 1897, at Bayer, Felix Hoffmann put an ethanoyl group on its –OH, and the medicine became much easier to bear.'], ['rx', 'C7H6O3 + (CH3CO)2O → C9H8O4 + CH3COOH'],
    ['p', 'It is the making of an <b>ester</b>. The anhydride is used in place of ethanoic acid, since it reacts fully and forms no water.'],
    ['h', 'Yield'],
    ['eq', '\\t{yield} = \\frac{\\t{mass obtained}}{\\t{theoretical mass}} × 100%'],
    ['tab', ['Step', 'What is lost'], [['reaction', 'what has not reacted'], ['crystallizing', 'what stays in solution'], ['filtering', 'what sticks to paper and glass']]],
    ['ex', '5.00 g of salicylic acid gives 5.2 g of aspirin. What is the yield?', 'Theory: $5.00 ÷ 138.1 × 180.2 = 6.52$ g. $5.2 ÷ 6.52 = 80%$.'],
    ['fig', 'chain', 'The whole way.', { t: 'warm|add water|ice|filter|dry' }],
    ['tip', 'If no crystals come, scratch the glass with a rod. They need a place to begin.'],
    ['safe', 'Ethanoic anhydride burns and makes the eyes run: fume cupboard. Never swallow what you have made. It is not pure.'],
    ['deep', 'How aspirin works was found only in 1971, by John Vane. It hands its ethanoyl group on to an enzyme and so blocks it. That enzyme makes the messengers of pain and fever.'],
  ],
  exam: [
    ['Aspirin is made from salicylic acid by turning its –OH group into', ['an acid', 'an ester', 'an amine', 'an alkene'], 1, 'With ethanoic anhydride.'],
    ['The theoretical yield is 6.5 g, and 5.2 g is obtained. What is the yield in %?', 80, '%', '5.2 ÷ 6.5 × 100 = 80%.', 0.01],
    ['Crystals are washed with ice-cold water because', ['it kills germs', 'little of the product dissolves in it', 'it dries fast'], 1, 'Hot water would carry the product away.'],
    ['How many moles are 3.60 g of aspirin (180)?', 0.02, 'mol', '3.60 ÷ 180 = 0.0200 mol.', 0.005],
  ],
}),
make({
  ...tubes({ S: { sal: ['Salicylic acid', wa, 0.2, '#f4f2ec'], raw: ['Your raw aspirin', wa, 0.2, '#f1efe6'], rec: ['Recrystallized once', wa, 0.2, '#f8f8f5'], pure: ['Pure aspirin', wa, 0.2, '#fbfbf9'], old: ['Tablet, ten years old', wa, 0.2, '#eae4d4'] }, R: { fe: ['Iron(III) chloride', '#e6b84a', 0.45], mp: ['Melt it slowly', '#ffb060', 0.3, true] }, rName: 'Test', p: { s: 'sal', r: 'fe' }, look: (s, r) => r === 'mp' ? { see: 'melts', turns: '#dfe3dc' } : { sal: { see: 'deep violet', c: ['#5a1f8a', 0.95] }, raw: { see: 'light violet', c: ['#a583c4', 0.6] }, rec: { see: 'yellow, a hint of violet', c: ['#d8b88a', 0.4] }, pure: { see: 'stays yellow', c: ['#e6c25a', 0.4] }, old: { see: 'violet', c: ['#8455b0', 0.75] } }[s], extra: b => { const q = ASP[b.p.s]; return b.p.r === 'mp' ? { see: `${q[0].toFixed(0)} to ${q[1].toFixed(0)} °C`, rg: q[1] - q[0] } : {}; } }),
  id: 'aspirinpurity', ch: 15, name: 'Is the aspirin pure?', tag: 'White crystals can lie. A drop of iron chloride, and a thermometer, cannot.',
  chalk: ['Fe³⁺ + free phenol: violet', 'pure: melts sharply, at 135 °C', 'impure: lower, and over a range'],
  steps: [
    W('An impure solid melts', ['higher, and sharply', 'lower, and over several degrees', 'at the same temperature'], 1, 'The strangers disturb the order of the crystal, so it falls apart sooner.'),
    M('Test all five with <b>iron(III) chloride</b>.', 's', 5, Object.keys(ASP).map(s => ({ s })), { set: { r: 'fe', s: 'sal' }, lock: ['r'], where: r => r.rk === 'fe', reveal: true }),
    M('Now find the <b>melting range</b> of raw, recrystallized and pure aspirin.', 's', 3, ['raw', 'rec', 'pure'].map(s => ({ s })), { set: { r: 'mp', s: 'raw' }, lock: ['r'], where: r => r.rk === 'mp' && ['raw', 'rec', 'pure'].includes(r.sk) }),
    Z('The violet colour in your raw aspirin comes from', ['aspirin itself', 'salicylic acid that has not reacted', 'water'], 1, 'Only salicylic acid has the free –OH on the ring that iron(III) binds to.', { hint: 'Which of the five gave the deepest violet?' }),
    Z('Why does the ten-year-old tablet turn violet too, and smell of vinegar?', ['Moist air has split the ester again', 'It has gone mouldy', 'It has taken up iron'], 0, 'Hydrolysis gives salicylic acid and ethanoic acid. So medicines have a date on them.', { hint: 'What forms when an ester meets water?' }),
    Q('0.400 g of raw aspirin needs 22.0 mL of 0.100 mol/L NaOH in a quick cold titration. If all of the acid counts as aspirin (180), what percentage would that be?', 'w', '%', 99, () => 'm = 0.00220 × 180 = 0.396 g, and 0.396 ÷ 0.400 = 99.0%', 'And still it was not pure, for salicylic acid is titrated as well. One test alone may flatter you.', { tol: 0.01, big: true }),
  ],
  lesson: [
    ['p', 'In medicine it is not enough to have made the right thing. You must show that there is nothing else in it.'],
    ['h', 'Three ways of asking'],
    ['tab', ['Method', 'Pure aspirin', 'Impure'], [['iron(III) chloride', 'yellow', 'violet: salicylic acid'], ['melting point', '135 to 136 °C', 'lower, wider range'], ['thin-layer chromatography', 'one spot', 'two spots or more']]],
    ['p', 'Iron(III) gives a violet complex with a <b>phenol</b>, an –OH that sits right on a benzene ring. Aspirin has none left, as it has been made into an ester.'],
    ['p', 'The <b>melting point</b> is taken in a thin glass tube, heated slowly: 1 or 2 degrees a minute near the end. Write down when it begins, and when the last crystal has gone.'],
    ['fig', 'plot', 'Impure solids melt sooner, and over a range.', { k: 'heat', k2: 'impure', x: 'time', y: 'temperature' }],
    ['ex', 'A sample melts from 126 to 131 °C. What do you say?', 'It is <b>impure</b>: five degrees wide, and below 135 °C.'],
    ['tip', 'To check identity, mix your product with some that is known. If the melting point does not fall, they are the same.'],
    ['safe', 'Iron(III) chloride stains. The oil or metal block for melting is hot.'],
    ['deep', 'The violet test is so sensitive that hospitals have used it: a few drops of iron(III) in urine showed whether a child had swallowed a box of aspirin.'],
  ],
  exam: [
    ['Violet with iron(III) chloride shows', ['pure aspirin', 'salicylic acid', 'ethanoic acid', 'water'], 1, 'It has a free phenol group.'],
    ['Which melting range belongs to the purest sample?', ['120–128 °C', '130–134 °C', '135–136 °C', '125–135 °C'], 2, 'Sharp, and the highest.'],
    ['Old aspirin smells of vinegar because of', ['oxidation', 'hydrolysis', 'evaporation', 'cracking'], 1, 'The ester is split by moisture.'],
    ['A 0.500 g tablet holds 0.300 g of aspirin. What percentage by mass is that?', 60, '%', '0.300 ÷ 0.500 = 60.0%.', 0.005],
  ],
}),
make({
  ...pot({ T: 5, hot: true, go: 'Dissolve it hot, filter, and cool', bottles: [['Raw benzoic\nacid', '#e4d8b4', 0.8]], look: (b, u) => { const r = recr(b), hot = clamp(0.055 * b.p.V / 2); return { ml: b.p.V + 5, c: '#e6e6d6', a: 0.35, heat: u > 0 && u < 0.4 ? 1 : 0, steam: u > 0.1 && u < 0.45 ? 0.8 : 0, solid: u < 0.35 ? 4 - 4 * hot * ramp(u, 0.05, 0.3) : 4 * r.m / 1.9 * ramp(u, 0.5, 0.95), sc: u < 0.4 ? '#dccfa6' : r.pu > 98 ? '#fbfbf8' : '#ebe4cc', stir: u < 0.4 }; } }),
  id: 'recrystal', ch: 15, name: 'Recrystallization', tag: 'Dissolve everything, throw nothing away, wait. The crystals will sort out the dirt by themselves.',
  chalk: ['hot: just dissolved', 'filter hot, cool slowly', 'dirt stays in the liquid'],
  p: { V: 60, c: 'slow' }, done: 'tick', ctl: [S('V', 'Boiling water for 2.0 g', 'mL', 20, 100, 10), O('c', 'Cooling', [['fast', 'Straight into ice'], ['slow', 'Slowly, to 25 °C'], ['both', 'Slowly, and then in ice']])],
  read: b => { const r = recr(b); return { V: b.p.V, c: { fast: 'fast', slow: 'slow', both: 'slow, then ice' }[b.p.c], ck: b.p.c, m: n(r.m, 0.003, 2), pu: n(r.pu, 0.08, 1), size: b.p.c === 'fast' ? 'fine powder' : 'long needles' }; }, cols: [['V', 'water / mL', 0], ['c', 'cooling'], ['m', 'crystals / g', 2], ['pu', 'purity / %', 1], ['size', 'crystals']],
  steps: [
    W('To lose as little as possible, you dissolve the raw product in', ['as much hot solvent as you can', 'just enough hot solvent', 'cold solvent'], 1, 'Every extra millilitre keeps some of the product when it is cold.'),
    M('Cool slowly, with 40, 60, 80 and 100 mL of water.', 'V', 4, [40, 60, 80, 100].map(V => ({ V })), { set: { c: 'slow', V: 40 }, lock: ['c'], where: r => r.ck === 'slow' && r.V >= 40, reveal: true }),
    F('Plot the crystals you got against the water used.', ['water / mL', r => r.V], ['crystals / g', r => r.m], false, 'g/mL', { where: r => r.ck === 'slow' && r.V >= 40, say: 'The gradient is what each millilitre keeps back.' }),
    Q('So what is the <b>solubility</b> of benzoic acid at 25 °C?', 's', 'g/L', b => -b.fit.m * 1000, b => `s = ${(-b.fit.m).toFixed(5)} g/mL × 1000 = ${(-b.fit.m * 1000).toFixed(2)} g/L`, 'The tables say 3.4 g/L.', { truth: 3.4, tt: 0.6, tol: 0.02, hint: 'The gradient, without its minus sign, times 1000.' }),
    M('With 40 mL, cool in the two other ways.', 'ck', 2, [{ c: 'fast' }, { c: 'both' }], { set: { V: 40, c: 'fast' }, lock: ['V'], where: r => r.V === 40 && r.ck !== 'slow' }),
    Z('Why was the powder from fast cooling <b>less pure</b>?', ['Ice got into it', 'The crystals grew so fast that they closed in some of the dirt', 'It was weighed wet'], 1, 'In slow growth a wrong molecule has time to leave again. Slowly first, then ice: that is the best of both.', { big: true, hint: 'What happens if a wall is built in a great hurry?' }),
  ],
  lesson: [
    ['p', 'A crystal is choosy. It is built of millions of equal parts, and a molecule of another shape does not fit. This is the cheapest way of purifying anything that there is.'],
    ['h', 'Five steps'],
    ['tab', ['Step', 'Why'], [['dissolve in the least amount of hot solvent', 'little is lost later'], ['filter hot', 'removes what does not dissolve'], ['cool slowly', 'pure, large crystals'], ['filter cold, wash with a little cold solvent', 'removes what stayed dissolved'], ['dry', 'or you weigh water']]],
    ['h', 'The right solvent'],
    ['p', 'It must dissolve much of the product when <b>hot</b> and little when <b>cold</b>. It must not react with it, and should be easy to dry off.'],
    ['fig', 'plot', 'A good solvent, and a useless one.', { k: 'solub', k2: 'salt', x: 'temperature', y: 'solubility', t: 'good', t2: 'useless' }],
    ['ex', 'Benzoic acid: 56 g/L at 95 °C, 3.4 g/L at 25 °C. How much of 5.0 g comes back from 100 mL?', 'All dissolves hot, and 0.34 g stays dissolved cold: <b>4.66 g</b>, 93%.'],
    ['p', 'If much coloured dirt is in it, a spoon of <b>charcoal</b> is added to the hot solution, and filtered off with the rest.'],
    ['tip', 'Purity up, yield down. Every recrystallization costs you some of the product.'],
    ['safe', 'Never add charcoal to a <b>boiling</b> liquid. It foams over all at once. If the solvent is ethanol, no flames.'],
    ['deep', 'The silicon for computer chips is purified by melting a narrow zone that wanders along the rod. The dirt prefers the liquid, and travels to the end with it. It is recrystallization without any solvent, to nine nines and more.'],
  ],
  exam: [
    ['A good solvent for recrystallizing dissolves the product', ['well hot and badly cold', 'badly hot and well cold', 'equally well'], 0, 'Then it comes out on cooling.'],
    ['Slow cooling gives', ['small, impure crystals', 'large, pure crystals', 'no crystals'], 1, 'There is time to sort.'],
    ['4.0 g dissolves hot in 50 mL. Solubility when cold: 6.0 g/L. How many grams come back?', 3.7, 'g', '0.050 × 6.0 = 0.30 g stays, and so 3.7 g.', 0.01],
    ['Hot filtering removes', ['soluble dirt', 'insoluble dirt', 'the solvent', 'the product'], 1, 'Everything that has not dissolved.'],
  ],
}),
make({
  id: 'nylon', ch: 15, name: 'The nylon rope trick', tag: 'Two clear liquids, one on the other. Take hold of the skin between them with tweezers, and pull. And pull. And pull.',
  chalk: ['a diamine + a diacid chloride', '→ polyamide + HCl', 'only where the liquids meet'],
  p: { c: 5, v: 20 }, T: 6, go: 'Take hold and pull', snd: 'click', done: 'tick', view: { at: [0.05, 0, 0.13], w: 0.56, h: 0.34 },
  ctl: [S('c', 'Both solutions', '%', 1, 8, 1), S('v', 'Pull with', 'cm/s', 5, 60, 5)],
  read: b => { const L = nylonL(b); return { c: b.p.c, v: b.p.v, L: round(L * (1 + (Math.random() - 0.5) * 0.03), 1), end: L >= nylonMax(b) - 0.01 ? 'used up' : 'it snapped', d: round(nylonD(b), 2) }; }, cols: [['c', 'conc. / %', 0], ['v', 'cm/s', 0], ['L', 'thread / m', 1], ['d', 'thickness / mm', 2], ['end', 'the end']],
  scene(k, b) {
    const bk = k.beaker([-0.08, 0, 0], 250), top = k.mesh(new k.THREE.CylinderGeometry(1, 1, 1, 40).rotateX(Math.PI / 2), k.paint('#eae6cf', { transparent: true, opacity: 0.45, depthWrite: false }), [0, 0, 0], bk.g), film = k.cyl(1, 0.0012, k.paint('#fbfaf6', { roughness: 0.9 }), [0, 0, 0], 'z', bk.g), cone = k.mesh(new k.THREE.ConeGeometry(1, 1, 24, 1, true).rotateX(Math.PI / 2), k.paint('#fbfaf6', { transparent: true, opacity: 0.8, side: k.THREE.DoubleSide }), [0, 0, 0], bk.g), rope = k.rope(0.0012, k.paint('#fbfaf6')), reel = k.group([0.12, 0, 0.2]), spool = k.cyl(0.02, 0.05, 'walnut', [0, 0, 0], 'y', reel), wound = k.cyl(1, 0.036, k.paint('#fbfaf6', { roughness: 0.9 }), [0, 0, 0], 'y', reel), pin = k.box(0.006, 0.006, 0.05, 'steel', [0, -0.03, 0.012], reel);
    k.box(0.02, 0.02, 0.2, 'walnut', [0.12, 0.05, 0.1]); k.box(0.09, 0.09, 0.012, 'walnut', [0.12, 0.05, 0.006]); k.cyl(0.004, 0.06, 'steel', [0.12, 0.03, 0.2], 'y'); k.reagent([-0.24, 0.06, 0], 'Diamine\nin water', '#dfe8ea'); k.reagent([-0.31, 0.02, 0], 'Acid chloride\nin hexane', '#efe9cf'); spool.castShadow = pin.castShadow = true;
    return (u, dt) => {
      bk.set(90, '#d4e4ea', 0.4); const lo = bk.level, h = bk.height(170) - lo, r = bk.radius(lo + 0.01) * 0.985, on = u > 0 && u < 1; top.scale.set(r, r, h); top.position.z = lo + h / 2 + 0.002; film.scale.set(r, r, 1); film.position.z = lo + 0.0015;
      cone.visible = rope.mesh.visible = u > 0 && !(u >= 1); cone.scale.set(0.012, 0.012, 0.03); cone.position.z = lo + 0.016; rope.set([-0.08, 0, lo + 0.03], [0.1, 0, 0.215]); if (on) reel.rotation.y += dt * b.p.v * 0.35; const L = nylonL(b) * u; wound.visible = L > 0.05; wound.scale.set(0.02 + 0.0045 * Math.sqrt(L), 1, 0.02 + 0.0045 * Math.sqrt(L));
    };
  },
  steps: [
    W('The nylon forms', ['in the whole of the lower layer', 'only where the two liquids touch', 'in the air'], 1, 'One partner is dissolved in water, the other in hexane. They can meet only at the border.'),
    M('With 5% solutions, pull at four different speeds.', 'v', 4, [10, 20, 40, 60].map(v => ({ v })), { set: { c: 5, v: 10 }, lock: ['c'], where: r => r.c === 5, reveal: true }),
    Z('If you pull too fast, the thread snaps. Why?', ['The film has no time to grow thick enough', 'The liquid gets cold', 'Nylon is brittle'], 0, 'As you draw off the film, a new one has to grow at the border, and this takes a moment.', { hint: 'Look at the thickness.' }),
    M('At 20 cm/s, try 2, 4, 6 and 8%.', 'c', 4, [2, 4, 6, 8].map(c => ({ c })), { set: { v: 20, c: 2 }, lock: ['v'], where: r => r.v === 20 }),
    Q('One link of nylon-6,10 weighs 282 g/mol. A chain has 100 links. What is its molar mass?', 'M', 'g/mol', 28200, () => 'M = 100 × 282 = 28 200 g/mol', '', { tol: 0.005 }),
    X('Wind up <b>more than 15 metres</b> in one piece.', [{ c: 8, v: 20 }, { c: 8, v: 10 }, { c: 8, v: 15 }], r => r.L > 15, r => `${r.L} m, then ${r.end === 'used up' ? 'the solutions were used up. Make them stronger.' : 'it snapped. Slower, or stronger solutions.'}`, 'In 1938 they are said to have run down the corridor with it.', { set: { c: 5, v: 20 }, big: true, hint: 'Slow enough not to snap, and with enough in the beaker.' }),
  ],
  lesson: [
    ['p', 'In May 1940 nylon stockings went on sale across America, and some four million pairs were gone within days. Then came the war, and the nylon went into parachutes.'],
    ['h', 'Two hands each'],
    ['p', 'Think of people with two hands. One kind has two <b>amine</b> groups, the other two <b>acid chloride</b> groups. Each hand can grasp only the other kind, and so they join into a chain without end.'], ['rx', 'H2N(CH2)6NH2 + ClCO(CH2)8COCl → –NH(CH2)6NHCO(CH2)8CO– + 2HCl'],
    ['p', 'The new link is an <b>amide</b>, –CO–NH–, so nylon is a <b>polyamide</b>. As a small molecule is given off at each link, it is a <b>condensation polymerization</b>.'],
    ['tab', ['', 'Addition polymer', 'Condensation polymer'], [['starts from', 'alkenes', 'molecules with two groups each'], ['given off', 'nothing', 'H₂O or HCl'], ['examples', 'poly(ethene), PVC', 'nylon, polyester, proteins']]],
    ['fig', 'chain', 'A chain grows.', { t: 'amine|acid|amine|acid' }],
    ['p', 'The numbers in <b>nylon-6,10</b> count the carbons: six in the amine, ten in the acid.'],
    ['ex', 'What small molecule is given off if the acid itself is used, and not its chloride?', '<b>Water</b>. It needs more heat, and this is how industry does it.'],
    ['tip', 'The same link, –CO–NH–, holds <b>proteins</b> together, where it is called a peptide bond. Silk is nature’s nylon.'],
    ['safe', 'The acid chloride attacks skin and eyes, and hexane burns. Gloves, fume cupboard, and wash the thread before you touch it.'],
    ['deep', 'Between the chains lie hydrogen bonds, from each N–H to a C=O of the neighbour. If the thread is stretched, the chains line up, the bonds click into place, and the fibre becomes stronger than steel of the same weight.'],
  ],
  exam: [
    ['Nylon is', ['a polyester', 'a polyamide', 'an addition polymer', 'a protein'], 1, 'Its links are –CO–NH–.'],
    ['In condensation polymerization', ['nothing is given off', 'a small molecule is given off at each link', 'double bonds open'], 1, 'Here HCl.'],
    ['How many carbon atoms does the diamine of nylon-6,6 have?', 6, '', 'The first number: 6.', 0.001],
    ['The thread forms at the border because', ['it is warmest there', 'each layer holds only one of the partners', 'light falls on it'], 1, 'They meet only there.'],
  ],
}),
make({
  ...pot({ T: 4, size: 100, go: 'Pour the borax in and stir', bottles: [['PVA glue,\n4%', '#eef0ee', 0.5], ['Borax, 4%', wa, 0.2]], look: (b, u) => { const g = clamp(b.p.x / 10) * ramp(u, 0.2, 0.7); return { ml: 40 + b.p.x * ramp(u, 0, 0.2), c: k3('#e2eae8', '#8fd06a', ramp(u, 0, 0.3)), a: 0.4 + 0.5 * g, stir: true }; } }),
  id: 'slime', ch: 15, name: 'Slime', tag: 'Is it a liquid? It flows. Is it a solid? Pull it hard, and it snaps. It has not decided.',
  chalk: ['borate ions tie the chains', 'slow pull: flows', 'fast pull: breaks'],
  p: { x: 4, v: 'slow' }, done: 'tick', ctl: [S('x', 'Borax solution for 40 mL of PVA', 'mL', 0, 20, 2), O('v', 'Then pull it', [['slow', 'Slowly'], ['fast', 'With a jerk']])],
  read: b => { const x = b.p.x, s = slimeS(b), fl = 14 * Math.exp(-x / 5.5); return { x, v: b.p.v === 'slow' ? 'slowly' : 'with a jerk', vk: b.p.v, s: round(Math.max(0, n(s, 0.4, 0)), 0), fl: Math.max(0.2, n(fl, 0.1, 1)), is: x === 0 ? 'a liquid' : x <= 2 ? 'runny, sticks' : x <= 10 ? 'slime' : 'stiff, crumbles' }; }, cols: [['x', 'borax / mL', 0], ['v', 'pulled'], ['s', 'stretches to / cm', 0], ['fl', 'spreads in 1 min / cm', 1], ['is', 'it is']],
  steps: [
    W('Borax makes the glue solution stiff, because it', ['dries it out', 'ties the long chains together here and there', 'freezes it'], 1, 'These ties are called <b>cross-links</b>.'),
    M('Pull slowly, with 0, 2, 4, 8, 14 and 20 mL of borax.', 'x', 6, [0, 2, 4, 8, 14, 20].map(x => ({ x })), { set: { v: 'slow', x: 0 }, lock: ['v'], where: r => r.vk === 'slow', reveal: true }),
    P('How does the <b>spreading</b> change with the borax?', ['borax / mL', r => r.x], ['spread / cm', r => r.fl], ['It falls, quickly at first', 'It rises steadily', 'It stays the same'], 0, 'With each tie the chains can slide past each other less easily: the <b>viscosity</b> rises.', { where: r => r.vk === 'slow' }),
    D('Now take the slime with 8 mL, and pull it <b>with a jerk</b>.', [{ x: 8, v: 'fast' }], { set: { x: 8, v: 'fast' }, lock: ['x', 'v'] }),
    Z('Slowly it flows, and with a jerk it snaps. This is because the ties', ['are as strong as steel', 'keep opening and closing again, and need a moment for it', 'are made of ice'], 1, 'If you give them time, they let go and take hold elsewhere. A liquid like this is called <b>non-Newtonian</b>.', { hint: 'Are the ties permanent?' }),
    X('Make the slime that <b>stretches furthest</b>: at least 55 cm.', [{ x: 8, v: 'slow' }, { x: 6, v: 'slow' }], r => r.s >= 55, r => r.vk === 'fast' ? 'Pull it slowly.' : `Only ${r.s} cm. ${r.x < 6 ? 'It runs apart. A little more borax.' : 'Too stiff. Less borax.'}`, '', { set: { x: 2, v: 'slow' }, big: true, hint: 'Between 4 and 14 mL.' }),
  ],
  lesson: [
    ['p', 'Slime was sold in little green dustbins in 1976, and parents have been scraping it out of carpets ever since. You have just made it from glue and washing powder.'],
    ['h', 'Long chains, short ties'],
    ['p', 'PVA, <b>poly(ethenol)</b>, is a chain with an –OH on every second carbon, and so it dissolves in water. In solution the chains slide past each other like cooked spaghetti.'], ['rx', 'B(OH)3 + 2H2O ⇌ B(OH)4- + H3O+'],
    ['p', 'The <b>borate</b> ion can hold on to –OH groups of two chains at once. So a loose net forms, with much water inside it. Such a thing is a <b>gel</b>.'],
    ['tab', ['Ties between chains', 'Kind', 'Example'], [['none', 'flows when warm', 'PVA, poly(ethene)'], ['few, that open again', 'slime', 'PVA with borate'], ['few, for good', 'elastic', 'rubber with sulfur'], ['many, for good', 'hard, does not melt', 'epoxy resin, Bakelite']]],
    ['fig', 'chain', 'More ties, less flow.', { t: 'liquid|slime|rubber|resin' }],
    ['ex', 'What happens if you put vinegar on the slime?', 'The acid turns borate back into boric acid, which cannot tie the chains. The slime <b>runs</b>. Vinegar gets it out of carpets.'],
    ['tip', '<b>Viscosity</b> is how hard a liquid is to pour. Honey has much of it, water little.'],
    ['safe', 'Borax is harmful if swallowed, and is not for small children. Wash your hands. Do not put slime down the sink.'],
    ['deep', 'Charles Goodyear dropped rubber with sulfur on a hot stove in 1839 and found that it no longer melted. He had put in cross-links of sulfur. He died in debt, and the tyre company only borrowed his name.'],
  ],
  exam: [
    ['Cross-links between polymer chains make a material', ['more runny', 'stiffer', 'lighter', 'more soluble'], 1, 'The chains can no longer slide freely.'],
    ['In slime the ties are made by', ['borate ions', 'sodium ions', 'water', 'chlorine'], 0, 'Each holds two chains.'],
    ['A fluid that breaks if you pull it fast is called', ['Newtonian', 'non-Newtonian', 'ideal'], 1, 'Its viscosity depends on how fast it is moved.'],
    ['How many grams of borax are in 8.0 mL of a 4.0% solution (1.0 g/mL)?', 0.32, 'g', '8.0 × 0.040 = 0.32 g.', 0.01],
  ],
}),
make({
  ...pot({ T: 4.5, hot: true, go: 'Cook, pour out thin, dry and pull', bottles: [['Glycerol', '#eef0ea', 0.3], ['Vinegar', '#efe8cc', 0.3], ['Starch', '#fbfaf4', 0.9]], look: (b, u) => ({ ml: 60, c: k3('#f6f4ec', '#e4e6da', ramp(u, 0.3, 0.6)), a: 0.95 - 0.5 * ramp(u, 0.3, 0.6), stir: true, heat: u > 0 && u < 0.7 ? 1 : 0, steam: u > 0.25 && u < 0.75 ? 0.8 : 0 }) }),
  id: 'bioplastic', ch: 15, name: 'Plastic from starch', tag: 'A potato, a spoon of vinegar and a drop of glycerol. Out of the pan comes a clear film that you can bend, write on.',
  chalk: ['starch: a natural polymer', 'glycerol: the plasticizer', 'more of it: softer, but weaker'],
  p: { g: 1, a: 'yes' }, done: 'tick', ctl: [S('g', 'Glycerol for 4 g of starch', 'g', 0, 4, 0.5, 1), O('a', 'Vinegar', [['yes', '4 mL'], ['no', 'None']])],
  read: b => { const g = b.p.g, q = b.p.a === 'yes' ? 1 : 0.45; return { g, a: b.p.a, s: n(28 * Math.exp(-0.88 * g) * q, 0.05, 1), e: Math.max(1, n((3 + 24 * g ** 1.2) * q, 0.4, 0)), is: b.p.a === 'no' ? 'cloudy, lumpy' : g < 0.5 ? 'hard, cracks like glass' : g <= 2 ? 'clear, bends' : 'soft and sticky' }; }, cols: [['g', 'glycerol / g', 1], ['a', 'vinegar'], ['s', 'strength / MPa', 1], ['e', 'stretch / %', 0], ['is', 'the film']],
  steps: [
    W('A film of starch alone, without glycerol, would be', ['soft like rubber', 'hard and brittle', 'liquid'], 1, 'The chains hold on to each other tightly. Glycerol gets between them and lets them slide.'),
    M('With vinegar, make films with 0, 1, 2, 3 and 4 g of glycerol.', 'g', 5, [0, 1, 2, 3, 4].map(g => ({ g })), { set: { a: 'yes', g: 0 }, lock: ['a'], where: r => r.a === 'yes', reveal: true }),
    P('How does the <b>strength</b> change?', ['glycerol / g', r => r.g], ['strength / MPa', r => r.s], ['It falls, quickly at first', 'It rises', 'It falls along a straight line'], 0, 'Softer always means weaker. You cannot have both.', { where: r => r.a === 'yes' }),
    D('What does the vinegar do? Leave it out once.', [{ g: 1, a: 'no' }], { set: { g: 1, a: 'no' }, lock: ['g', 'a'] }),
    Z('The acid makes the film clear and strong, because it', ['colours it', 'breaks up the branches of the starch, so that the chains can lie side by side', 'kills bacteria'], 1, 'Potato starch is four fifths amylopectin, which is branched like a bush. The straight chains make the good film.', { hint: 'Which stack better: branches or poles?' }),
    X('For a <b>bag</b> you need a strength of at least 5 MPa and a stretch of at least 35%.', [{ g: 1.5, a: 'yes' }], r => r.s >= 5 && r.e >= 35, r => r.s < 5 ? `Too weak: ${r.s} MPa. Less glycerol.` : `It stretches only ${r.e}%. More glycerol.`, 'Poly(ethene) has 10 to 20 MPa and stretches by several hundred per cent. There is still some way to go.', { set: { g: 1, a: 'yes' }, big: true, hint: 'Between 1 and 2 grams.' }),
  ],
  lesson: [
    ['p', 'The first plastic of all was made from plants. In the 1860s there was a prize for a billiard ball without ivory, and the answer was celluloid, from cotton.'],
    ['h', 'What you did'],
    ['p', 'Starch is a <b>polymer</b> of glucose. In hot water its grains swell and burst, and the chains float free. When the water dries off, they lie down side by side, and hydrogen bonds hold them in a film.'],
    ['tab', ['Ingredient', 'What it does'], [['starch', 'the polymer'], ['water', 'lets the chains come free'], ['vinegar', 'cuts off branches'], ['glycerol', 'plasticizer: keeps the chains apart']]],
    ['fig', 'plot', 'More plasticizer, less strength.', { k: 'decay', x: 'glycerol', y: 'strength' }],
    ['h', 'Is it better for the world?'],
    ['p', 'Two words are often mixed up. <b>Bio-based</b> means made from living things. <b>Biodegradable</b> means that bacteria can eat it. There are plastics from sugar cane that never rot, and plastics from oil that do.'],
    ['ex', 'A bag weighs 5.0 g and holds 30% of glycerol. How much glycerol is in it?', '$5.0 × 0.30 = 1.5$ g.'],
    ['tip', 'The same word, <b>plasticizer</b>, stands for what makes PVC soft in a garden hose. When it leaks out over the years, the hose cracks.'],
    ['safe', 'The boiling mass sticks to the skin and burns badly. Stir with a long spoon.'],
    ['deep', 'Most “compostable” cups are of PLA, made from maize. They rot in a hot compost plant at 60 °C within weeks. In the garden or in the sea they can last for years.'],
  ],
  exam: [
    ['Glycerol in the film acts as', ['a catalyst', 'a plasticizer', 'a dye', 'an acid'], 1, 'It lets the chains slide.'],
    ['Starch is a polymer of', ['amino acids', 'glucose', 'ethene', 'glycerol'], 1, 'A polysaccharide.'],
    ['A material that bacteria can break down is called', ['bio-based', 'biodegradable', 'recycled'], 1, 'What it is made of does not matter for this.'],
    ['What percentage by mass is 1.5 g of glycerol with 4.5 g of starch?', 25, '%', '1.5 ÷ 6.0 = 25%.', 0.01],
  ],
}),
make({
  ...pot({ T: 5, hot: true, size: 250, go: 'Stir it warm, then let it settle', bottles: [['Rapeseed oil', '#e2c23a', 0.7], ['Methanol\nand KOH', wa, 0.2]], look: (b, u) => { const Y = bioY(b) / 100, set = ramp(u, 0.6, 0.95), g = 14 * Y * set; return { ml: set > 0 ? Math.max(6, g + 4) : 100 + b.p.V, c: set > 0 ? '#8a5220' : '#e6cc6a', a: set > 0 ? 0.85 : 0.75, stir: u < 0.58, heat: u > 0 && u < 0.58 ? 1 : 0, float: set > 0 ? [95 + b.p.V - g, k3('#e2c23a', '#f3e08a', Y)] : undefined }; } }),
  id: 'biodiesel', ch: 15, name: 'Biodiesel', tag: 'Frying oil from the chip shop goes in. An hour later there is fuel on top, and glycerol for soap at the bottom.',
  chalk: ['fat + 3CH₃OH', '⇌ glycerol + 3 biodiesel', 'KOH is the catalyst'],
  p: { V: 20, T: 50, t: 30 }, done: 'tick', ctl: [S('V', 'Methanol for 100 mL of oil', 'mL', 5, 40, 5), S('T', 'Temperature', '°C', 20, 60, 10), S('t', 'Stir for', 'min', 10, 60, 10)],
  read: b => ({ V: b.p.V, T: b.p.T, t: b.p.t, r: round(b.p.V / 4.15, 1), Y: n(bioY(b), 0.35, 1) }), cols: [['V', 'methanol / mL', 0], ['r', 'moles for each of oil', 1], ['T', 'T / °C', 0], ['t', 'min', 0], ['Y', 'yield / %', 1]],
  steps: [
    W('Why not simply pour vegetable oil into a diesel car?', ['It does not burn', 'It is far too thick, and clogs the pump', 'It is too expensive'], 1, 'The molecules are three times too big. Biodiesel is the same oil, cut in three.'),
    M('At 50 °C for 60 minutes, use 10, 20, 30 and 40 mL of methanol.', 'V', 4, [10, 20, 30, 40].map(V => ({ V })), { set: { T: 50, t: 60, V: 10 }, lock: ['T', 't'], where: r => r.T === 50 && r.t === 60, reveal: true }),
    Z('The equation needs three moles of methanol for each of oil, 12.5 mL. Why take about <b>twice</b> as much?', ['To make the fuel thinner', 'It is an equilibrium, and an excess pushes it towards the biodiesel', 'Methanol is a catalyst'], 1, 'What is left is distilled off and used again.', { hint: 'Think of the esters, and of Le Chatelier.' }),
    M('With 25 mL for 30 minutes, try 20, 40 and 60 °C.', 'T', 3, [20, 40, 60].map(T => ({ T })), { set: { V: 25, t: 30, T: 20 }, lock: ['V', 't'], where: r => r.V === 25 && r.t === 30 }),
    Q('100 mL of oil is 0.104 mol. How many grams of <b>glycerol</b> (92.1) form at 100% yield?', 'm', 'g', 9.58, () => 'm = 0.104 × 92.1 = 9.58 g', 'It sinks to the bottom, brown and thick.', { tol: 0.01 }),
    X('Reach a yield of <b>95%</b> with no more than <b>30 mL</b> of methanol.', [{ V: 30, T: 60, t: 60 }, { V: 30, T: 60, t: 50 }, { V: 25, T: 60, t: 60 }], r => r.Y >= 95 && r.V <= 30, r => r.V > 30 ? 'That is too much methanol.' : `${r.Y}%. ${r.T < 60 ? 'Warmer.' : 'Longer, or a little more methanol.'}`, 'Above 65 °C the methanol would boil away.', { set: { V: 20, T: 50, t: 60 }, big: true, hint: 'All three sliders help.' }),
  ],
  lesson: [
    ['p', 'When Rudolf Diesel’s engine was shown at the Paris exhibition of 1900, one of the engines on show ran on peanut oil.'],
    ['h', 'Swapping the alcohol'],
    ['p', 'Fats are esters of <b>glycerol</b>. If you offer them plenty of methanol, the acids change partners. This is called <b>transesterification</b>.'], ['rx', '(C17H33COO)3C3H5 + 3CH3OH ⇌ 3C17H33COOCH3 + C3H5(OH)3'],
    ['p', 'One big molecule becomes three thin ones, and the liquid flows ten times more easily.'],
    ['tab', ['', 'Biodiesel', 'Diesel'], [['made from', 'plants, old frying fat', 'crude oil'], ['energy', '33 MJ/L', '36 MJ/L'], ['sulfur', 'almost none', 'little'], ['in the cold', 'gets thick sooner', 'better'], ['its CO₂', 'was in the air last year', 'was under the ground']]],
    ['p', 'Water must be kept out. With water and KOH the fat turns into <b>soap</b>, and the layers never part.'],
    ['fig', 'chain', 'From frying pan to tank.', { t: 'filter|react|settle|wash|dry' }],
    ['ex', 'How far does 40 L of biodiesel go in place of diesel, if that gives 800 km?', '$800 × 33 ÷ 36 = 733$ km.'],
    ['tip', 'Is it <b>carbon neutral</b>? Not quite. Tractors, fertilizer and transport all burn something too.'],
    ['safe', 'Methanol is very poisonous, even through the skin, and can blind. It burns with a flame that you can hardly see.'],
    ['deep', 'A field of rapeseed gives about 1.5 tonnes of oil per hectare and year, oil palms more than twice that. Where forest is felled for them, the fuel does more harm than good. Old frying oil is the best source, but there is not enough of it.'],
  ],
  exam: [
    ['The by-product of biodiesel is', ['water', 'glycerol', 'ethanol', 'soap'], 1, 'It lies under the fuel.'],
    ['An excess of methanol is used to', ['cool the mixture', 'shift the equilibrium', 'dissolve the KOH'], 1, 'More product is formed.'],
    ['How many moles of methanol react with 0.50 mol of a fat?', 1.5, 'mol', '3 × 0.50 = 1.5 mol.', 0.005],
    ['Water in the oil is bad because it leads to', ['soap', 'acid rain', 'glycerol'], 0, 'The ester is split for good.'],
  ],
}),
make({
  ...pot({ T: 4.5, size: 250, go: 'Shake gently and let it part', bottles: [['Ethyl\nethanoate', wa, 0.2], ['Sodium\ncarbonate', wa, 0.25]], look: (b, u) => { const set = ramp(u, 0.45, 0.8); return { ml: 100, c: '#4a1f08', a: 0.92, stir: u < 0.45, float: [u < 0.45 && u > 0 ? 3 : b.p.V, b.p.na === 'no' ? k3('#eef0ea', '#c9a05a', set) : '#eef0ea'] }; } }),
  id: 'caffeine', ch: 15, name: 'Caffeine out of tea', tag: 'A cup of black tea holds a white secret. A solvent that floats on it will coax it out, spoon by spoon.',
  chalk: ['K = c(top) / c(tea)', 'carbonate holds the tannins back', 'then let the solvent dry off'],
  p: { V: 20, m: 1, na: 'yes' }, done: 'tick', ctl: [S('V', 'Ethyl ethanoate each time', 'mL', 10, 60, 10), S('m', 'How many times', '', 1, 6, 1), O('na', 'Sodium carbonate in the tea', [['yes', 'Yes'], ['no', 'No']])],
  read: b => { const m = 60 * (1 - (100 / (100 + KD * b.p.V)) ** b.p.m), tan = b.p.na === 'no' ? 22 : 0; return { V: b.p.V, m: b.p.m, tot: b.p.V * b.p.m, na: b.p.na, g: n(m + tan, 0.15, 1), look: tan ? 'brown and sticky' : 'white needles' }; }, cols: [['V', 'each / mL', 0], ['m', 'times', 0], ['tot', 'solvent / mL', 0], ['na', 'carbonate'], ['g', 'residue / mg', 1], ['look', 'it looks']],
  steps: [
    W('60 mL of solvent will take out the most caffeine if you use it', ['all at once', 'in three portions of 20 mL', 'it makes no difference'], 1, 'Each fresh portion starts empty, and can take up its full share.'),
    D('First <b>without</b> sodium carbonate: one portion of 60 mL.', [{ V: 60, m: 1, na: 'no' }], { set: { V: 60, m: 1, na: 'no' }, lock: ['V', 'm', 'na'], reveal: true }),
    M('With carbonate, use 60 mL in three ways: 1 × 60, 2 × 30, 3 × 20.', 'm', 3, [{ V: 60, m: 1 }, { V: 30, m: 2 }, { V: 20, m: 3 }], { set: { na: 'yes', V: 60, m: 1 }, lock: ['na'], where: r => r.na === 'yes' && r.tot === 60 }),
    Q('The 100 mL of tea held 60.0 mg. From your 1 × 60 mL, find <b>K</b>, the ratio of the concentrations.', 'K', '', b => { const g = one60(b); return g / 60 / ((60 - g) / 100); }, b => { const g = one60(b); return `K = (${g.toFixed(1)} ÷ 60) ÷ (${(60 - g).toFixed(1)} ÷ 100) = ${(g / 60 / ((60 - g) / 100)).toFixed(2)}`; }, 'It is called the <b>partition coefficient</b>.', { truth: KD, tt: 0.12, tol: 0.02, hint: 'Milligrams per millilitre on top, divided by the same for the tea.' }),
    X('Get out at least <b>46 mg</b> of white caffeine with no more than <b>120 mL</b> of solvent.', [{ V: 20, m: 6, na: 'yes' }], r => r.na === 'yes' && r.g >= 46 && r.tot <= 120, r => r.na === 'no' ? 'It is brown. Use the carbonate.' : r.tot > 120 ? 'That is too much solvent.' : `${r.g} mg. More, smaller portions.`, '', { set: { V: 60, m: 2, na: 'yes' }, hint: 'The same 120 mL, but in smaller portions.' }),
    Z('Decaffeinated coffee is often made with <b>carbon dioxide</b> at 100 times normal pressure. Its great advantage is that', ['it is black', 'it simply evaporates, and leaves nothing behind in the coffee', 'it gives a good taste'], 1, 'The caffeine is sold on to the makers of cola.', { big: true, hint: 'What happens to it when the pressure is let off?' }),
  ],
  lesson: [
    ['p', 'In 1819 the poet Goethe gave a young chemist, Friedlieb Runge, a box of rare coffee beans and asked him to find out what was in them. Runge found caffeine.'],
    ['h', 'Between two liquids'],
    ['p', 'Caffeine dissolves in water, but also in some organic solvents. If you shake the two together, it shares itself out, always in the same ratio:'], ['eq', 'K = \\frac{c_{\\t{solvent}}}{c_{\\t{water}}}'],
    ['p', 'After <i>m</i> portions the fraction that is left in the water is'], ['eq', '(\\frac{V_{w}}{V_{w} + KV_{s}})^{m}'],
    ['ex', '$K = 2$, 100 mL of water, two portions of 50 mL. What fraction is left?', '$100 ÷ (100 + 100) = 0.5$ each time, so $0.5^{2} = 0.25$, a quarter.'],
    ['p', '<b>Tannins</b> would come along and make it brown. Sodium carbonate turns them into salts, and these stay in the water.'],
    ['fig', 'rig', 'Let the lower layer out first.', { k: 'sep', l: ['solvent and caffeine', 'tea'] }],
    ['tab', ['A cup of', 'Caffeine'], [['filter coffee', '90 mg'], ['espresso', '60 mg'], ['black tea', '45 mg'], ['cola, 330 mL', '35 mg'], ['decaf', '2 to 5 mg']]],
    ['tip', 'Shake <b>gently</b>. If you shake hard, you get a froth that will not part for an hour.'],
    ['safe', 'Pure caffeine is poisonous: a few grams can kill. Nothing that you make here is for eating. No flames near the solvent.'],
    ['deep', 'In the brain, the molecule adenosine tells you that you are tired. Caffeine has nearly the same shape, and sits down in its chair without saying a word. So you do not know how tired you are.'],
  ],
  exam: [
    ['Several small extractions are better than one large one because', ['they are faster', 'each fresh portion can take its full share', 'less water is lost'], 1, 'The remaining fraction is multiplied each time.'],
    ['K = 4, 100 mL of water, 50 mL of solvent. What percentage stays in the water?', 33.3, '%', '100 ÷ (100 + 200) = 33.3%.', 0.01],
    ['Sodium carbonate is added so that', ['the tea stays warm', 'the tannins stay in the water', 'the caffeine turns white'], 1, 'As salts they do not dissolve in the solvent.'],
    ['CO₂ is a good solvent for food because it', ['leaves no residue', 'is acidic', 'is a solid'], 0, 'It evaporates completely.'],
  ],
}),
make({
  ...still({ max: b => b.p.V, pot: 110, temp: b => b.p.h === 'steam' ? PLANT[b.p.q][2] : 60 + 120 * clamp(b.p.V / 40), liquid: b => [PLANT[b.p.q][3], 0.6], rec: b => b.p.h === 'steam' ? ['#eef0e8', 0.65] : ['#8a6a3a', 0.7], go: 'Heat it', plot: false }),
  id: 'steamdist', ch: 15, name: 'Steam distillation', tag: 'Lavender oil boils far above 200 degrees. Yet with steam it comes over below 100, unharmed and smelling of July.',
  chalk: ['two liquids that do not mix:', 'their vapour pressures add up', 'so they boil below 100 °C'],
  p: { q: 'lav', V: 40, h: 'steam' }, ctl: [O('q', '50 g of', Object.entries(PLANT).map(([a, v]) => [a, v[0]])), S('V', 'Collect', 'mL', 20, 100, 20), O('h', 'Heat', [['steam', 'With water, as steam'], ['dry', 'Dry, without water']])],
  read: b => { const q = PLANT[b.p.q], st = b.p.h === 'steam'; return { q: q[0], qk: b.p.q, h: st ? 'steam' : 'dry', V: b.p.V, T: st ? q[2] : 180, oil: st ? n(q[1] * (1 - Math.exp(-b.p.V / 28)), 0.008, 2) : round(q[1] * 0.12, 2), is: st ? q[4] : 'burnt, brown' }; }, cols: [['q', 'plant'], ['h', 'heat'], ['V', 'collected / mL', 0], ['T', 'T / °C', 1], ['oil', 'oil / mL', 2], ['is', 'it smells']],
  steps: [
    W('Orange oil boils at 176 °C. Boiled together with water, the two come over at', ['about 138 °C, halfway between', '176 °C', 'a little below 100 °C'], 2, 'Both push against the air at the same time. Together they reach its pressure before water alone does.'),
    M('Collect 40 mL from all four plants with <b>steam</b>.', 'qk', 4, Object.keys(PLANT).map(q => ({ q })), { set: { h: 'steam', V: 40, q: 'lav' }, lock: ['h', 'V'], where: r => r.h === 'steam' && r.V === 40, reveal: true }),
    D('Now try to heat <b>lavender</b> dry.', [{ q: 'lav', h: 'dry', V: 40 }], { set: { q: 'lav', h: 'dry', V: 40 }, lock: ['q', 'h', 'V'] }),
    M('With orange peel and steam, collect 20, 40, 60, 80 and 100 mL.', 'V', 5, [20, 40, 60, 80, 100].map(V => ({ V })), { set: { q: 'ora', h: 'steam', V: 20 }, lock: ['q', 'h'], where: r => r.qk === 'ora' && r.h === 'steam' }),
    P('How does the oil grow with the volume collected?', ['collected / mL', r => r.V], ['oil / mL', r => r.oil], ['Quickly at first, then hardly at all', 'Along a straight line', 'Faster and faster'], 0, 'Soon the peel is empty, and you are only distilling water.', { where: r => r.qk === 'ora' && r.h === 'steam' }),
    Q('What percentage by mass of orange peel is oil? Take your 100 mL run, 50 g of peel and a density of 0.84 g/mL.', 'w', '%', b => ora(b) * 0.84 * 2, b => `m = ${ora(b).toFixed(2)} × 0.84 = ${(ora(b) * 0.84).toFixed(2)} g, and ÷ 50 × 100 = ${(ora(b) * 1.68).toFixed(2)}%`, '', { tol: 0.02, big: true }),
  ],
  lesson: [
    ['p', 'It takes some three to four tonnes of rose petals to make a single kilogram of rose oil. They are picked at dawn, before the sun can carry the scent away, and go into the still within hours.'],
    ['h', 'Why it boils so early'],
    ['p', 'A liquid boils when its vapour pressure equals that of the air. If two liquids <b>do not mix</b>, each gives off vapour as if the other were not there:'], ['eq', 'p = p_{\\t{water}} + p_{\\t{oil}}'],
    ['p', 'So the sum reaches 101 kPa a little below 100 °C. The oil comes over far below its own boiling point, and is not destroyed.'],
    ['tab', ['Plant', 'Main substance', 'Boils alone at'], [['lavender', 'linalool', '198 °C'], ['orange', 'limonene', '176 °C'], ['cloves', 'eugenol', '254 °C'], ['peppermint', 'menthol', '212 °C']]],
    ['fig', 'rig', 'The milky distillate parts into oil and water.', { k: 'still' }],
    ['ex', 'At 97.5 °C water has 93 kPa. How much does limonene add at 101 kPa of air?', '$101 − 93 = 8$ kPa.'],
    ['p', 'The oil floats, except for that of cloves, which sinks. The water below keeps a little scent, and is sold as rose water.'],
    ['tip', 'Use steam distillation if a substance is <b>volatile</b>, does <b>not dissolve</b> in water, and is <b>spoiled</b> by strong heat.'],
    ['safe', 'Undiluted oils irritate the skin and are poisonous to drink. Steam scalds worse than boiling water.'],
    ['deep', 'Limonene comes in two forms, mirror images of each other. One smells of oranges, the other of turpentine. Your nose is itself made of handed molecules, and so it can tell a left glove from a right one.'],
  ],
  exam: [
    ['In steam distillation the mixture boils', ['above 100 °C', 'below 100 °C', 'at the boiling point of the oil'], 1, 'The vapour pressures add up.'],
    ['It works for liquids that', ['mix with water', 'do not mix with water', 'react with water'], 1, 'Only then do both give their full pressure.'],
    ['At 99 °C water has 97.8 kPa. What must an oil add for boiling at 101.3 kPa?', 3.5, 'kPa', '101.3 − 97.8 = 3.5 kPa.', 0.015],
    ['Its great advantage for perfumes is that', ['it is cheap', 'the scents are not destroyed by heat', 'it needs no water'], 1, 'They come over below 100 °C.'],
  ],
}),
];
function k3(a, b, t) { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = h(a), B = h(b), q = clamp(t); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * q).toString(16).padStart(2, '0')).join(''); }

// The model of a hydrocarbon: each new atom takes the next free direction around the one that it hangs on
function build(id) {
  const [, on, dbl] = HC[id], pos = [], nb = [], bonds = [], add = (a, k, s = 1) => a.map((v, i) => v + k[i] * s), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), unit = a => a.map(v => v / Math.hypot(...a)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const flat = i => dbl && i < 2, side = (v, a) => add(v, a, -dot(v, a));
  const free = i => {
    const D = nb[i].map(j => unit(add(pos[j], pos[i], -1)));
    if (!D.length) return unit([1, 0, flat(i) ? 0 : 0.35]);
    if (flat(i)) return D.length > 1 ? unit(add(D[0], D[1]).map(v => -v)) : unit(add(D[0].map(v => -0.5 * v), cross(D[0], [0, 1, 0]), 0.866));
    if (D.length === 1) { const j = nb[i][0], o = nb[j].find(q => q !== i), a = D[0]; let p = o === undefined ? side([0, 0, 1], a) : side(add(pos[o], pos[j], -1), a).map(v => -v); if (Math.hypot(...p) < 0.01) p = side([0, 1, 0], a); return unit(add(a.map(v => -v / 3), unit(p), 0.943)); }
    if (D.length === 2) return unit(add(unit(add(D[0], D[1]).map(v => -v)).map(v => v * 0.577), unit(cross(D[0], D[1])), 0.816));
    return unit(add(add(D[0], D[1]), D[2]).map(v => -v));
  };
  const hang = (i, len, q = 1) => { const j = pos.length; pos.push(add(pos[i], free(i), len)); nb.push([i]); nb[i].push(j); bonds.push([i, j, q]); };
  on.forEach((i, c) => { if (i < 0) { pos.push([0, 0, 0]); nb.push([]); } else hang(i, dbl && c === 1 ? 1.34 : 1.54, dbl && c === 1 ? 2 : 1); });
  on.forEach((_, i) => { while (nb[i].length < (flat(i) ? 3 : 4)) hang(i, 1.09); });
  const mid = [0, 1, 2].map(i => (Math.max(...pos.map(p => p[i])) + Math.min(...pos.map(p => p[i]))) / 2);
  return { atoms: pos.map((p, i) => [i < on.length ? 'C' : 'H', ...add(p, mid, -1)]), bonds };
}
function crackV(b) { const T = b.p.T, al = b.p.c === 'al', k = Math.exp((T - (al ? 500 : 690)) / 45); return Math.min(92, 95 * k / (0.9 + k)); }
function estY(b) { if (b.p.c === 'no') return 4; const r = b.p.x, B = 4 * (1 + r), x = (B - Math.sqrt(B * B - 4 * 3 * 4 * r)) / 6; return 100 * x; }
function soapX(b) { return Math.min(1, b.p.m / 1.355) * (1 - Math.exp(-b.p.t / 14)); }
function fm(b, s) { return last(b, r => r.rk === 'soap' && r.sk === s).f; }
function yeast(T) { return T >= 55 ? 0 : Math.exp(-(((T - 36) / 15) ** 2)) * (T > 45 ? (55 - T) / 10 : 1); }
function aspX(b) { const k = 0.16 * 2 ** ((b.p.T - 70) / 10), enough = Math.min(1, b.p.V * 10.6 / 14.48 * 0.9); return 0.88 * enough * (1 - Math.exp(-k * b.p.t)) * (b.p.T >= 90 ? 0.93 : 1); }
// 2.0 g of raw benzoic acid, of which 1.9 g is pure
function recr(b) { const cold = b.p.c === 'slow' ? 0.0034 : 0.0017, left = Math.max(0, 1.9 - 0.056 * b.p.V); return { m: 1.9 - cold * b.p.V + left * 0.05, pu: (b.p.c === 'fast' ? 96.8 : 99.6) - 3 * left }; }
// Nylon: how much the solutions hold, how thick the film grows at this speed, and where it snaps. All in metres and millimetres.
function nylonMax(b) { return 2.4 * b.p.c; }
function nylonD(b) { return 0.32 * Math.sqrt(b.p.c / 5) * Math.sqrt(20 / b.p.v); }
function nylonL(b) { const d = nylonD(b); return Math.min(nylonMax(b), d > 0.24 ? 99 : 20 * (d / 0.24) ** 5); }
function slimeS(b) { const x = b.p.x, s = 4 + 58 * Math.exp(-(((x - 7.5) / 4) ** 2)); return b.p.v === 'slow' ? s : 2 + s * 0.12; }
function bioY(b) { const top = 98.5 * (1 - Math.exp(-((b.p.V / 11) ** 1.4))), k = 0.05 * 2 ** ((b.p.T - 40) / 12); return top * (1 - Math.exp(-k * b.p.t)); }
function one60(b) { return last(b, r => r.na === 'yes' && r.V === 60 && r.m === 1).g; }
function ora(b) { return last(b, r => r.qk === 'ora' && r.h === 'steam' && r.V === 100).oil; }
