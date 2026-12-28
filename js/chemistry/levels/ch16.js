// Chapter 16. Biochemistry and food
import { make, S, O, W, M, P, Q, D, X, Z, n, round, clamp, ramp, last } from '../make.js';
import { tubes, pot, sheet } from '../families.js';

const wa = '#e6ecec';
// Foods: [name, colour of the mash, strength, starch, sugar 0 to 3, protein, fat]
const FOOD = { potato: ['Potato', '#efe8cc', 0.6, 1, 0, 0, 0], milk: ['Milk', '#fbfaf6', 0.92, 0, 2, 1, 1], egg: ['Egg white', '#eeeedd', 0.45, 0, 0, 1, 0], grape: ['Grape juice', '#e2d79a', 0.4, 0, 3, 0, 0], nut: ['Ground nuts', '#d9c398', 0.7, 1, 0, 1, 1] };
const FT = { iod: ['Iodine', '#a5682a', 0.7], ben: ['Benedict, hot', '#3f8fd8', 0.6, true], biu: ['Biuret', '#5aa3dc', 0.4], eth: ['Ethanol, then water', wa, 0.2] };
const food = (s, r) => {
  const [, c, , st, su, pr, fa] = FOOD[s];
  if (r === 'iod') return st ? { see: 'blue-black', c: ['#14183a', 0.96] } : { see: 'stays brown', c: ['#b07a3a', 0.6] };
  if (r === 'ben') return [{ see: 'stays blue', c: ['#3f8fd8', 0.6] }, { see: 'green', c: ['#6fa84a', 0.7] }, { see: 'orange', c: ['#d9822a', 0.8], ppt: '#c8602a' }, { see: 'brick-red solid', c: ['#b8401c', 0.88], ppt: '#a8381a' }][su];
  if (r === 'biu') return pr ? { see: 'violet', c: ['#7a4fb0', 0.7] } : { see: 'stays pale blue', c: ['#7ab4e0', 0.4] };
  return fa ? { see: 'milky white', c: ['#fbfbf8', 0.93] } : { see: 'no white cloud', c: [c, 0.25] };
};
const AG = { amy: 'Amylase (as in saliva)', acid: 'Hydrochloric acid', none: 'Nothing' };
const DYES = { y: ['Tartrazine', 0.62, '#e0b81a'], o: ['Sunset yellow', 0.48, '#e07a1c'], r: ['Carmoisine', 0.2, '#b81f3c'], b: ['Brilliant blue', 0.93, '#2a6fd0'], x: ['banned dye', 0.05, '#d8342a'] };
const SWEET = { green: ['Green', ['y', 'b']], brown: ['Brown', ['o', 'r', 'b']], orange: ['Orange', ['o']], red: ['Red', ['r']], violet: ['Violet', ['r', 'b']] }, SW = Object.keys(SWEET);
const inSweet = (b, id) => SWEET[id][1].concat(b.p.bad === SW.indexOf(id) ? ['x'] : []);
const FRUIT = { berry: ['Strawberries', '#d8485a', 1], kiwi: ['Kiwi fruit', '#9ab84a', 0.75], onion: ['Onion', '#ece6d2', 0.55], none: ['Only water', '#e2ecec', 0] };

export default [
make({
  ...tubes({ S: Object.fromEntries(Object.entries(FOOD).map(([a, v]) => [a, v.slice(0, 3)])), R: FT, sName: 'Food', rName: 'Test', sCol: 'food', rCol: 'test', p: { s: 'potato', r: 'iod' }, look: food }),
  id: 'foodtests', ch: 16, name: 'What is in our food?', tag: 'Potato, milk, egg, grape and nut. Four bottles will tell you what each of them is made of.',
  chalk: ['starch: iodine, blue-black', 'sugar: Benedict, brick red', 'protein: Biuret, violet'],
  steps: [
    W('Which of these gives a <b>brick-red</b> solid when heated with Benedict’s solution?', ['Potato', 'Egg white', 'Grape juice'], 2, 'Grapes are full of glucose, a reducing sugar. Potato holds starch, and that does not count.'),
    M('Test all five foods for <b>starch</b>, with iodine.', 's', 5, Object.keys(FOOD).map(s => ({ s })), { set: { r: 'iod', s: 'potato' }, lock: ['r'], where: r => r.rk === 'iod', reveal: true }),
    M('Now for <b>reducing sugars</b>, with Benedict’s solution.', 's', 5, Object.keys(FOOD).map(s => ({ s })), { set: { r: 'ben', s: 'potato' }, lock: ['r'], where: r => r.rk === 'ben' }),
    M('For <b>protein</b>, with Biuret.', 's', 5, Object.keys(FOOD).map(s => ({ s })), { set: { r: 'biu', s: 'potato' }, lock: ['r'], where: r => r.rk === 'biu' }),
    M('And for <b>fat</b>, with ethanol.', 's', 5, Object.keys(FOOD).map(s => ({ s })), { set: { r: 'eth', s: 'potato' }, lock: ['r'], where: r => r.rk === 'eth' }),
    Z('Which of the five holds sugar <b>and</b> protein <b>and</b> fat?', ['Milk', 'Ground nuts', 'Egg white', 'Grape juice'], 0, 'For a calf it is the whole menu. The sugar in it is lactose.', { big: true, hint: 'Read your table food by food.' }),
  ],
  lesson: [
    ['p', 'You are what you eat, quite literally. Every atom of your body, except for some of the oxygen, was once on a plate or in a glass.'],
    ['h', 'Four tests'],
    ['tab', ['Look for', 'Reagent', 'No', 'Yes'], [['starch', 'iodine', 'brown', 'blue-black'], ['reducing sugar', 'Benedict, heated', 'blue', 'green, orange, brick red'], ['protein', 'Biuret: NaOH and CuSO₄', 'pale blue', 'violet'], ['fat', 'ethanol, then water', 'clear', 'milky']]],
    ['fig', 'tubes', 'Benedict: none, a little, more, much.', { l: [{ c: 't1', t: 'none' }, { c: 't3', t: 'little' }, { c: 't2', t: 'more' }, { c: 't2', ppt: 't4', t: 'much' }] }],
    ['h', 'Why they work'],
    ['p', '<b>Iodine</b> slips into the coils of starch. In <b>Benedict’s</b> solution sugar reduces blue $Cu^{2+}$ to red copper(I) oxide.'], ['rx', '2Cu^2+ + 2e- + 2OH- → Cu2O + H2O'],
    ['p', 'In the <b>Biuret</b> test, copper ions sit down between the peptide bonds of a protein. In the last test the fat dissolves in ethanol, and when water is added, it falls out in tiny drops: an <b>emulsion</b>.'],
    ['ex', 'A drink stays blue with Benedict. After boiling with acid it gives a brick-red solid. What was in it?', '<b>Sucrose</b>. It is not a reducing sugar, but acid splits it into glucose and fructose, and they are.'],
    ['tip', 'Benedict needs <b>heat</b>, the others do not. Forgetting this is the most common mistake.'],
    ['safe', 'Never eat food that has been in a laboratory. Biuret contains sodium hydroxide: goggles. Ethanol away from flames.'],
    ['deep', 'For half a century doctors used Benedict’s solution to look for sugar in the urine of people with diabetes. Before that they had tasted it: the full name, <i>diabetes mellitus</i>, means honey-sweet.'],
  ],
  exam: [
    ['Biuret turns violet with', ['starch', 'glucose', 'protein', 'fat'], 2, 'It finds peptide bonds.'],
    ['Which test must be heated?', ['Iodine', 'Benedict', 'Biuret', 'Ethanol'], 1, 'In a water bath at about 80 °C.'],
    ['A cream-white emulsion with ethanol and water shows', ['sugar', 'fat', 'starch', 'salt'], 1, 'Tiny drops scatter the light.'],
    ['100 g of bread has 49 g of starch at 17 kJ/g. How many kJ come from the starch?', 833, 'kJ', '49 × 17 = 833 kJ.', 0.01],
  ],
}),
make({
  ...tubes({ S: { st: ['Starch solution', '#e8ece8', 0.35] }, R: Object.fromEntries(Object.entries(AG).map(([a, v]) => [a, [v, a === 'none' ? '#dcebee' : '#e6ecdc', 0.25]])), rName: 'Add', rCol: 'added', p: { s: 'st', r: 'amy', T: 37, t: 5 }, go: 'Wait, then add iodine', keep: 8, more: [S('T', 'Temperature', '°C', 7, 97, 1), S('t', 'Time', 'min', 0, 20, 1)], look: (s, r, b) => { const q = starch(b, r); return { see: q > 0.6 ? 'blue-black' : q > 0.25 ? 'violet' : q > 0.05 ? 'red-brown' : 'stays yellow', c: [q > 0.6 ? '#14183a' : q > 0.25 ? '#4a2a6a' : q > 0.05 ? '#8a4626' : '#dba03a', q > 0.6 ? 0.96 : 0.65] }; }, extra: b => ({ T: b.p.T, t: b.p.t, q: Math.round(100 * starch(b, b.p.r)), tag: `${b.p.T}°, ${b.p.t} min` }) }),
  id: 'starch', ch: 16, name: 'Breaking down starch', tag: 'Chew a piece of bread for a long time, and it turns sweet. Your spit is a better chemist than you think.',
  chalk: ['starch + water → maltose → glucose', 'amylase: 37 °C, minutes', 'acid: 100 °C, much longer'], cols: [['r', 'added'], ['T', 'T / °C', 0], ['t', 'min', 0], ['see', 'with iodine'], ['q', 'starch left / %', 0]],
  steps: [
    W('What breaks down starch faster at <b>body temperature</b>?', ['Hydrochloric acid', 'Amylase', 'Both alike'], 1, 'The enzyme holds the chain in just the right position for cutting.'),
    M('With amylase at 37 °C, test after 0, 2, 4, 6 and 10 minutes.', 't', 5, [0, 2, 4, 6, 10].map(t => ({ t })), { set: { r: 'amy', T: 37, t: 0 }, lock: ['r', 'T'], where: r => r.rk === 'amy' && r.T === 37, reveal: true }),
    P('How does the starch disappear?', ['time / min', r => r.t], ['starch left / %', r => r.q], ['Fast at first, then more slowly', 'Along a straight line', 'Slowly at first, then faster'], 0, 'The less there is, the less often a molecule meets the enzyme.', { where: r => r.rk === 'amy' && r.T === 37 }),
    M('Now 5 minutes each at 7, 37, 57 and 97 °C.', 'T', 4, [7, 37, 57, 97].map(T => ({ T })), { set: { r: 'amy', t: 5, T: 7 }, lock: ['r', 't'], where: r => r.rk === 'amy' && r.t === 5 }),
    Z('At 97 °C the enzyme did nothing. Put it back at 37 °C, and it will', ['work again', 'still do nothing', 'work twice as fast'], 1, 'It has lost its shape for good: it is <b>denatured</b>. In the cold it was only slow.', { hint: 'Can you unboil an egg?' }),
    X('Break down the starch <b>without an enzyme</b>: less than 10% left.', [{ r: 'acid', T: 97, t: 20 }], r => r.rk === 'acid' && r.q < 10, r => r.rk !== 'acid' ? 'Try the acid.' : `${r.q}% is left. ${r.T < 97 ? 'Hotter.' : 'Longer.'}`, 'Glucose syrup for sweets was made in this way for more than a century.', { set: { r: 'acid', T: 37, t: 5 }, big: true, hint: 'Acids need heat, and time.' }),
  ],
  lesson: [
    ['p', 'In 1811, when Britain’s ships cut Europe off from cane sugar, the chemist Kirchhoff in St Petersburg boiled starch with sulfuric acid, and got a sweet syrup. Your mouth does it cold, and without the acid.'],
    ['h', 'Hydrolysis'],
    ['p', 'Starch is a long chain of <b>glucose</b>. At each link one water molecule was lost when it was built. Put the water back, and the chain comes apart.'], ['rx', '(C6H10O5)n + nH2O → nC6H12O6'],
    ['tab', ['', 'With amylase', 'With acid'], [['temperature', '37 °C', 'near 100 °C'], ['product', 'maltose, two glucose units', 'glucose'], ['speed', 'minutes', 'much slower'], ['if too hot', 'the enzyme is destroyed', 'only faster']]],
    ['h', 'Following it'],
    ['p', 'Take out a drop now and then and add <b>iodine</b>. Blue-black, violet, red-brown, yellow: the shorter the chains, the less colour. The moment when no colour is left is called the <b>achromic point</b>.'],
    ['fig', 'tubes', 'As the chains get shorter.', { l: [{ c: 'ink', t: '0 min' }, { c: 't3', t: '2' }, { c: 't2', t: '4' }, { c: 'pp', t: '10' }] }],
    ['ex', 'What mass of glucose (180) comes from 81 g of starch (162 for each unit)?', '$81 ÷ 162 = 0.50$ mol, and $0.50 × 180 = 90$ g. The other 9 g are water.'],
    ['tip', 'Say that an enzyme is <b>denatured</b>, never “killed”. It was not alive.'],
    ['safe', 'Use amylase from a bottle, or only your own spit. Hot acid: goggles.'],
    ['deep', 'Cellulose is a chain of glucose too, linked the other way round. You have no enzyme for that link. If you had, you could dine on newspapers. Cows cannot do it either, but the bacteria in their stomachs can.'],
  ],
  exam: [
    ['Breaking a molecule by adding water is called', ['hydration', 'hydrolysis', 'condensation', 'oxidation'], 1, 'Lysis means splitting.'],
    ['Amylase turns starch into', ['maltose', 'cellulose', 'protein', 'fat'], 0, 'A sugar of two glucose units.'],
    ['Iodine stays yellow-brown. This shows that', ['no starch is left', 'the enzyme is dead', 'there is much starch'], 0, 'The achromic point has been reached.'],
    ['How many water molecules split a chain of 300 glucose units completely?', 299, '', 'There are 299 links, and each needs one.', 0.001],
  ],
}),
make({
  ...tubes({ S: { egg: ['Egg white, diluted', '#e8ead8', 0.3] }, R: { heat: ['Heat, 2 min', '#ffb060', 0.3, true], acid: ['Vinegar', '#eee6c4', 0.3], alc: ['Ethanol', wa, 0.2], cu: ['Copper sulfate', '#3f9fd8', 0.6], salt: ['Table salt, 10%', wa, 0.2] }, rName: 'Treat with', rCol: 'treated with', p: { s: 'egg', r: 'heat', T: 60 }, keep: 8, more: [S('T', 'Temperature of the bath', '°C', 20, 90, 10)], look: (s, r, b) => { const q = den(b, r); return { see: q < 0.08 ? 'stays clear' : q < 0.5 ? 'slightly cloudy' : q < 0.85 ? 'cloudy' : 'white flakes', c: [r === 'cu' ? '#a8cfe4' : k3('#e8ead8', '#fbfbf6', q), 0.3 + 0.66 * q], ppt: q > 0.85 ? '#fbfbf6' : undefined }; }, extra: b => { const q = den(b, b.p.r); return { T: b.p.r === 'heat' ? b.p.T : 20, tr: Math.max(1, n(96 * (1 - q) + 2, 0.4, 0)), tag: b.p.r === 'heat' ? b.p.T + ' °C' : undefined }; } }),
  id: 'denature', ch: 16, name: 'Denaturing proteins', tag: 'An egg goes into the pan clear and runny, and comes out white and firm. Nothing was added. What has happened?',
  chalk: ['a protein is a folded chain', 'heat, acid, alcohol unfold it', 'the chain itself stays whole'], cols: [['r', 'treated with'], ['T', 'T / °C', 0], ['see', 'it looks'], ['tr', 'light let through / %', 0]],
  steps: [
    W('When an egg is boiled, its protein chains are', ['cut into pieces', 'unfolded, and then tangled together', 'burnt'], 1, 'The peptide bonds hold. Only the weak bonds that keep the fold break.'),
    M('Heat it at 30, 50, 60, 70 and 90 °C.', 'T', 5, [30, 50, 60, 70, 90].map(T => ({ T })), { set: { r: 'heat', T: 30 }, lock: ['r'], where: r => r.rk === 'heat', reveal: true }),
    P('How does the light that comes through depend on the temperature?', ['T / °C', r => r.T], ['light / %', r => r.tr], ['It falls evenly', 'It falls steeply over a narrow range', 'It does not change'], 1, 'Many weak bonds hold together, and give way together.', { where: r => r.rk === 'heat' }),
    M('At room temperature, treat it with the other four.', 'rk', 4, ['acid', 'alc', 'cu', 'salt'].map(r => ({ r })), { set: { r: 'acid', T: 20 }, where: r => r.rk !== 'heat' }),
    Z('Alcohol at 70% kills bacteria on the skin. From your table, why?', ['It dries them', 'It unfolds their proteins', 'It poisons only their sugar'], 1, 'Pure alcohol works less well: it hardens the outside so fast that the inside is spared.', { hint: 'What did it do to the egg white?' }),
    Z('A person has swallowed a copper salt. An old first aid was <b>raw egg white</b>. Why?', ['It tastes good', 'The metal ions bind to the egg’s protein in place of the body’s own', 'It is an acid'], 1, 'Heavy metals are poisonous for just this reason: they bind to proteins. Today you would call the poison centre.', { big: true, hint: 'What did copper sulfate do in the tube?' }),
  ],
  lesson: [
    ['p', 'A protein is a string of beads, some hundreds long. It works only if it is folded in exactly one way, like a key. Boil the key, and it opens nothing any more.'],
    ['h', 'Four levels'],
    ['tab', ['Structure', 'What it is', 'Held by'], [['primary', 'the order of amino acids', 'peptide bonds, strong'], ['secondary', 'coils and pleats', 'hydrogen bonds'], ['tertiary', 'the whole fold', 'many weak forces, S–S bridges'], ['quaternary', 'several chains together', 'the same']]],
    ['p', '<b>Denaturing</b> destroys all but the first. The greasy parts, which had been hidden inside, come to the outside and stick to those of other chains. The tangle scatters light, and so it looks white.'],
    ['tab', ['What', 'How it unfolds'], [['heat', 'shakes the weak bonds apart'], ['acid or alkali', 'changes the charges'], ['alcohol', 'gets between the greasy parts'], ['heavy metals', 'bind to S and COO⁻'], ['beating', 'pulls at the chains: meringue']]],
    ['fig', 'plot', 'It gives way all at once.', { k: 'tstrong', x: 'temperature', y: 'unfolded' }],
    ['ex', 'Fish in lime juice turns white and firm without any heat. What has happened?', 'The <b>acid</b> has denatured its proteins. The dish is called ceviche.'],
    ['tip', 'Denaturing is not hydrolysis. If the <b>chain</b> is cut, as in your stomach, it is hydrolysis.'],
    ['safe', 'Acid does not kill all germs in raw fish. Copper sulfate is harmful: do not eat this egg.'],
    ['deep', 'A few proteins, once unfolded, find their fold again when things calm down. That is how Christian Anfinsen showed that the order of the beads alone fixes the fold. Computers can now work it out in minutes.'],
  ],
  exam: [
    ['Denaturing a protein breaks', ['its peptide bonds', 'its folding', 'its atoms'], 1, 'The chain stays whole.'],
    ['Which does <b>not</b> denature egg white here?', ['Heat', 'Vinegar', 'Ethanol', 'A little table salt'], 3, 'It stayed clear.'],
    ['Amino acids are joined by', ['ester bonds', 'peptide bonds', 'ionic bonds', 'double bonds'], 1, '–CO–NH–.'],
    ['How many peptide bonds are in a chain of 129 amino acids?', 128, '', 'One less than the number of beads: 128.', 0.001],
  ],
}),
make({
  id: 'dna', ch: 16, name: 'Seeing DNA', tag: 'Mash a strawberry, add washing-up liquid and salt, pour ice-cold alcohol on top. White threads rise, and they are the plan of a plant.',
  chalk: ['detergent opens the cells', 'salt hides the charges', 'cold alcohol: DNA falls out'],
  ...pot({ T: 5, size: 250, view: { at: [0, 0, 0.06], w: 0.4, h: 0.2 }, go: 'Pour the alcohol on top', bottles: [['Detergent\nand salt', '#cfe6cf', 0.4], ['Ethanol', wa, 0.2]], look: (b, u) => ({ ml: 70, c: FRUIT[b.p.f][1], a: b.p.f === 'none' ? 0.3 : 0.7, float: [60 * ramp(u, 0, 0.25), '#cfdfe4', 0.3] }),
    set(k, b, v) { const th = Array.from({ length: 26 }, (_, i) => { const a = i * 2.4, r = 0.021 * Math.sqrt((i % 9) / 9), pts = Array.from({ length: 6 }, (_, j) => [r * Math.cos(a) + 0.004 * Math.sin(j * 1.7 + i), r * Math.sin(a) + 0.004 * Math.cos(j * 2.1 + i * 2), j / 5]); const o = k.wire(pts, '#ffffff', 0.0011, v.g); return o; });
      return u => { const m = dnaY(b) / 14, g = ramp(u, 0.3, 1); th.forEach((o, i) => { o.visible = g > 0.02 && i < Math.round(26 * m); o.position.z = v.level + 0.002; o.scale.z = 0.03 * g * (0.5 + 0.5 * ((i * 7) % 10) / 10); }); }; } }),
  p: { f: 'berry', d: 'yes', s: 'yes', T: 5 }, done: 'tick', ctl: [O('f', '50 g of', Object.entries(FRUIT).map(([a, v]) => [a, v[0]])), O('d', 'Washing-up liquid', [['yes', 'Yes'], ['no', 'No']]), O('s', 'Salt', [['yes', 'Yes'], ['no', 'No']]), S('T', 'Alcohol at', '°C', -20, 25, 5)],
  read: b => { const y = dnaY(b); return { f: FRUIT[b.p.f][0], fk: b.p.f, d: b.p.d, s: b.p.s, T: b.p.T, y: y > 0.05 ? Math.max(0.1, n(y, 0.12, 1)) : 0, see: y > 7 ? 'thick white threads' : y > 2 ? 'some threads' : y > 0.3 ? 'a few flakes' : 'nothing' }; }, cols: [['f', 'from'], ['d', 'detergent'], ['s', 'salt'], ['T', 'alcohol / °C', 0], ['y', 'DNA, wet / mg', 1], ['see', 'you see']],
  steps: [
    W('DNA is a very strong acid with a negative charge on every link. In pure alcohol it', ['dissolves', 'falls out, if there is salt to cover the charges', 'burns'], 1, 'Alcohol draws the water away from it, and sodium ions cover the charges. Then the threads can lie together.'),
    D('Try it with <b>strawberries</b>, and with everything that belongs to it.', [{ f: 'berry', d: 'yes', s: 'yes', T: 5 }], { set: { f: 'berry', d: 'yes', s: 'yes', T: 5 }, lock: ['f', 'd', 's', 'T'], reveal: true }),
    D('Leave out the <b>washing-up liquid</b>.', [{ f: 'berry', d: 'no', s: 'yes', T: 5 }], { set: { f: 'berry', d: 'no', s: 'yes', T: 5 }, lock: ['f', 'd', 's', 'T'] }),
    Z('What does the washing-up liquid do?', ['It cleans the fruit', 'It breaks the membranes, which are made of fat, so that the DNA gets out', 'It dyes the DNA white'], 1, 'As it lifts grease from a plate, so it lifts the skin from a cell.', { hint: 'What are cell membranes made of?' }),
    M('With everything in it, try all three plants, and plain water as a <b>control</b>.', 'fk', 4, Object.keys(FRUIT).map(f => ({ f })), { set: { d: 'yes', s: 'yes', T: 5, f: 'berry' }, lock: ['d', 's', 'T'], where: r => r.d === 'yes' && r.s === 'yes' && r.T === 5 }),
    Q('One human cell holds 6.4 × 10⁹ base pairs, each 0.34 nm long. How long is its DNA, in <b>metres</b>?', 'L', 'm', 2.18, () => 'L = 6.4 × 10⁹ × 0.34 × 10⁻⁹ m = 2.18 m', 'And it is packed into a nucleus that is six thousandths of a millimetre wide.', { tol: 0.015, big: true }),
  ],
  lesson: [
    ['p', 'In 1869 Friedrich Miescher washed pus from the bandages of a hospital in Tübingen, and found in it a white stuff that nobody knew. He called it nuclein. It was DNA, and it took eighty years more to learn what it is for.'],
    ['h', 'What each step does'],
    ['tab', ['Step', 'Why'], [['mash', 'breaks the cell walls'], ['detergent', 'dissolves the membranes'], ['salt', 'covers the charges of the phosphates'], ['filter', 'holds back the pulp'], ['ice-cold alcohol', 'DNA does not dissolve in it, and falls out']]],
    ['h', 'The molecule'],
    ['p', 'DNA is two chains wound about each other. The backbone is sugar and phosphate, and between the chains, like the rungs of a ladder, lie pairs of bases: <b>A with T, G with C</b>, held by hydrogen bonds.'],
    ['fig', 'chain', 'One link of the chain.', { t: 'phosphate|sugar|base' }],
    ['ex', 'In a DNA 30% of the bases are A. How much is G?', 'T is 30% too. The other 40% is shared by G and C: <b>20%</b> each.'],
    ['p', 'Strawberries are good for this because each of their cells has <b>eight</b> sets of chromosomes, where you have two.'],
    ['tip', 'What you see is not a single molecule, but a rope of many thousands, with some protein in it. One double strand is only 2 nm thick.'],
    ['safe', 'Cold alcohol burns as well as warm. Do not eat the fruit afterwards.'],
    ['deep', 'The rule that A equals T and G equals C was found by Erwin Chargaff. Rosalind Franklin’s X-ray pictures showed the helix. In 1953 Watson and Crick put both together, and saw at once how such a molecule could be copied.'],
  ],
  exam: [
    ['The detergent is needed to', ['colour the DNA', 'break up the membranes', 'cool the mixture', 'feed the cells'], 1, 'They are made of fats.'],
    ['In DNA, A pairs with', ['G', 'C', 'T', 'A'], 2, 'And G with C.'],
    ['A DNA has 22% G. What percentage is T?', 28, '%', 'G + C = 44%, so A + T = 56%, and T = 28%.', 0.005],
    ['The control with water only shows that', ['the threads come from the fruit', 'water contains DNA', 'alcohol is white'], 0, 'Nothing appears without fruit.'],
  ],
}),
make({
  ...sheet({ bottles: [['Salt water\n1%', '#d6e8ec']], names: b => [SWEET[b.p.s][0], 'E102', 'E110', 'E122', 'E133'], spots: b => [...inSweet(b, b.p.s).map(q => [0.1, DYES[q][1], DYES[q][2]]), ...['y', 'o', 'r', 'b'].map((q, i) => [0.3 + 0.2 * i, DYES[q][1], DYES[q][2]])] }),
  id: 'fooddyes', ch: 16, name: 'The colours of sweets', tag: 'Five sweets, four dyes that are allowed, and one that is not. The food inspector is waiting for your report.',
  chalk: ['wool or alcohol lifts the dye', 'compare Rf with known dyes', 'a spot without a partner: beware'],
  p: { s: 'green' }, secret: () => ({ bad: Math.floor(Math.random() * SW.length) }), ctl: [O('s', 'Sweet', SW.map(q => [q, SWEET[q][0]]))],
  read: b => { const q = inSweet(b, b.p.s), r = q.map(x => n(DYES[x][1], 0.004, 2)).sort((x, y) => x - y); return { s: SWEET[b.p.s][0], sk: b.p.s, k: q.length, rf: r.map(v => v.toFixed(2)).join(', '), top: r.at(-1), low: r[0] }; }, cols: [['s', 'sweet'], ['k', 'spots', 0], ['rf', 'their Rf values']],
  steps: [
    W('The green of the green sweet will turn out to be', ['a single green dye', 'yellow and blue', 'leaf green'], 1, 'Few green dyes are allowed in food, so makers mix them.'),
    M('Run all five sweets beside the four permitted dyes.', 's', 5, SW.map(s => ({ s })), { reveal: true }),
    Q('The front has gone 80 mm, and a spot 74 mm. What is its R<sub>f</sub>?', 'Rf', '', 0.925, () => 'Rf = 74 ÷ 80 = 0.925', b => 'That is E133, brilliant blue.', { tol: 0.01 }),
    Z('In one sweet there is a spot, low down, that lies level with <b>none</b> of the four. Which sweet is it?', SW.map(q => SWEET[q][0]), b => b.p.bad, b => `The ${SWEET[SW[b.p.bad]][0].toLowerCase()} one has to come off the shelf.`, { hint: 'Look for an Rf of about 0.05.' }),
    Z('That spot hardly moved at all in salt water. The dye is probably', ['one that dissolves in fat and not in water', 'very light', 'a kind of sugar'], 0, 'So it was with <b>Sudan I</b>, which was found in chilli powder in 2003 and led to a great recall. It can cause cancer.', { hint: 'What carries a dye up the paper?' }),
    Z('To be <b>certain</b> what the strange dye is, you should', ['smell it', 'run it beside known samples in a second, different solvent, or take its spectrum', 'run it again in the same solvent'], 1, 'Two dyes may have the same Rf in one solvent by chance, but hardly in two.', { big: true, hint: 'How could two different dyes come to the same height?' }),
  ],
  lesson: [
    ['p', 'In the 1850s London’s sweets were coloured with red lead, copper arsenite and Prussian blue. A doctor, Arthur Hassall, looked at them under the microscope and printed the names of the shopkeepers. Soon there was a law.'],
    ['h', 'From sweet to paper'],
    ['tab', ['Step', 'Why'], [['a drop of water on the sweet', 'loosens the dye, and not the sugar inside'], ['many small spots, dried between', 'strong but small'], ['pencil line', 'ink would run too'], ['solvent below the line', 'or the spots dissolve in it'], ['mark the front at once', 'it dries']]],
    ['eq', 'R_{f} = \\frac{\\t{distance of the spot}}{\\t{distance of the front}}'],
    ['fig', 'rig', 'The unknown beside the known.', { k: 'chroma' }],
    ['h', 'E numbers'],
    ['tab', ['Number', 'Name', 'Colour'], [['E102', 'tartrazine', 'yellow'], ['E110', 'sunset yellow', 'orange'], ['E122', 'carmoisine', 'red'], ['E133', 'brilliant blue', 'blue'], ['E162', 'beetroot red', 'red'], ['E300', 'vitamin C', 'none']]],
    ['p', 'An <b>E number</b> means that the substance has been tested and allowed in Europe. It says nothing about whether it is natural or artificial.'],
    ['ex', 'A spot is 36 mm up when the front is at 75 mm. Which dye of our four is it?', '$36 ÷ 75 = 0.48$: <b>sunset yellow</b>.'],
    ['tip', 'R<sub>f</sub> is always less than 1. If yours is more, you have divided the wrong way round.'],
    ['safe', 'Do not eat sweets that have been in the laboratory, however sad that is.'],
    ['deep', 'Food laboratories let the solvent rush through a steel tube at several hundred times the pressure of air, and a detector watches the end. It is the same idea as your strip of paper, but it finds one part in a thousand million.'],
  ],
  exam: [
    ['The base line is drawn in pencil because', ['it is grey', 'graphite does not dissolve', 'it is easier to see'], 1, 'Ink would run with the dyes.'],
    ['A spot moves 30 mm and the front 75 mm. What is the Rf?', 0.4, '', '30 ÷ 75 = 0.40.', 0.01],
    ['A sweet gives three spots. It contains at least', ['one dye', 'two dyes', 'three dyes'], 2, 'One for each spot.'],
    ['An E number shows that a substance', ['is natural', 'has been approved for food', 'is dangerous'], 1, 'In Europe.'],
  ],
}),
];
function k3(a, b, t) { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = h(a), B = h(b), q = clamp(t); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * q).toString(16).padStart(2, '0')).join(''); }
// Starch left after b.p.t minutes
function starch(b, r) { const { T, t } = b.p, k = r === 'amy' ? (T >= 77 ? 0 : 0.42 * Math.exp(-(((T - 40) / (T > 40 ? 15 : 22)) ** 2))) : r === 'acid' ? 0.15 * 2.2 ** ((T - 97) / 10) : 0; return Math.exp(-k * t); }
function den(b, r) { return r === 'heat' ? 1 / (1 + Math.exp(-(b.p.T - 62) / 3.4)) : { acid: 0.72, alc: 0.95, cu: 0.93, salt: 0.02 }[r]; }
function dnaY(b) { return 12 * FRUIT[b.p.f][2] * (b.p.d === 'yes' ? 1 : 0.12) * (b.p.s === 'yes' ? 1 : 0.2) * clamp(1.05 - Math.max(0, b.p.T - 5) * 0.03); }
