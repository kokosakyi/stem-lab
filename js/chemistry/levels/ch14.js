// Chapter 14. Qualitative analysis
import { make, O, W, M, D, X, Z, ramp } from '../make.js';
import { tubes } from '../families.js';

const NONE = { see: 'no change' };
// What a little sodium hydroxide, much of it, and much ammonia do to each ion: [seen, colour of the solid, does it dissolve]
const CAT = {
  Cu: ['Cu²⁺', '#3f9fd8', 0.5, ['pale blue solid', '#6fb4dc'], ['blue solid stays', '#6fb4dc'], ['deep blue solution', null, '#2238b0']],
  Fe2: ['Fe²⁺', '#cfe0c0', 0.4, ['dirty green solid', '#6d8a62'], ['green solid stays', '#6d8a62'], ['green solid stays', '#6d8a62']],
  Fe3: ['Fe³⁺', '#e0b45a', 0.5, ['rust-brown solid', '#9a4a1e'], ['brown solid stays', '#9a4a1e'], ['brown solid stays', '#9a4a1e']],
  Al: ['Al³⁺', '#e6ecec', 0.25, ['white solid', '#f3f3f0'], ['solid dissolves', null], ['white solid stays', '#f3f3f0']],
  Zn: ['Zn²⁺', '#e6ecec', 0.25, ['white solid', '#f3f3f0'], ['solid dissolves', null], ['solid dissolves', null]],
  Ca: ['Ca²⁺', '#e6ecec', 0.25, ['white solid', '#f3f3f0'], ['white solid stays', '#f3f3f0'], ['no solid', null]],
  NH4: ['NH₄⁺', '#e6ecec', 0.25, ['no solid'], ['no solid'], ['no solid']],
  Na: ['Na⁺', '#e6ecec', 0.25, ['no solid'], ['no solid'], ['no solid']],
};
const FLAME = { Cu: ['blue-green flame', '#3fd0a0'], Fe2: ['a few gold sparks', '#e0a040'], Fe3: ['a few gold sparks', '#e0a040'], Al: ['no colour'], Zn: ['no colour'], Ca: ['brick-red flame', '#e0562a'], NH4: ['no colour'], Na: ['strong yellow flame', '#ffc020'] };
const CR = { few: ['A little NaOH', '#e6ecec', 0.25], much: ['Much NaOH', '#e6ecec', 0.25], nh3: ['Much ammonia', '#e6ecec', 0.25], warm: ['Warm with NaOH', '#ffb060', 0.3, true], flame: ['Flame test', '#ffb060', 0.3, true] };
const cat = (s, r) => {
  if (r === 'flame') return { see: FLAME[s][0], glow: FLAME[s][1] };
  if (r === 'warm') return s === 'NH4' ? { see: 'gas turns litmus blue' } : { see: 'no gas' };
  const q = CAT[s][{ few: 3, much: 4, nh3: 5 }[r]]; return { see: q[0], ppt: q[1] || undefined, c: q[2] ? [q[2], 0.9] : undefined };
};
const AN = { Cl: 'Cl⁻', Br: 'Br⁻', I: 'I⁻', SO4: 'SO₄²⁻', CO3: 'CO₃²⁻', NO3: 'NO₃⁻' };
const AR = { acid: ['Dilute acid', '#e6ecec', 0.25], ag: ['Acid, then AgNO₃', '#e6ecec', 0.25], ba: ['Acid, then BaCl₂', '#e6ecec', 0.25], al: ['Warm, Al and NaOH', '#ffb060', 0.3, true] };
const an = (s, r) => {
  if (s === 'CO3' && r !== 'al') return { see: r === 'acid' ? 'fizzes: CO₂' : 'fizzes, then clear', fizz: 0.9 };
  if (r === 'ag') return { Cl: { see: 'white solid', ppt: '#f5f5f2' }, Br: { see: 'cream solid', ppt: '#ece2b8' }, I: { see: 'yellow solid', ppt: '#e6d050' } }[s] || NONE;
  if (r === 'ba') return s === 'SO4' ? { see: 'white solid', ppt: '#f8f8f6' } : NONE;
  if (r === 'al') return s === 'NO3' ? { see: 'gas turns litmus blue', fizz: 0.4 } : { see: 'hydrogen only', fizz: 0.4 };
  return NONE;
};
const SALT = [['NH4', 'Cl', 53.5, 'NH₄Cl'], ['NH4', 'SO4', 132.1, '(NH₄)₂SO₄'], ['NH4', 'CO3', 96.1, '(NH₄)₂CO₃'], ['Zn', 'SO4', 161.5, 'ZnSO₄'], ['Zn', 'I', 319.2, 'ZnI₂'], ['Al', 'SO4', 342.2, 'Al₂(SO₄)₃'], ['Al', 'Cl', 133.3, 'AlCl₃'], ['Ca', 'Cl', 111.0, 'CaCl₂'], ['Ca', 'Br', 199.9, 'CaBr₂'], ['Na', 'I', 149.9, 'NaI'], ['Na', 'CO3', 106.0, 'Na₂CO₃']];
const KC = ['NH4', 'Zn', 'Al', 'Ca', 'Na'], KA = ['Cl', 'Br', 'I', 'SO4', 'CO3'];
const GAS = { H2: ['Hydrogen', null], O2: ['Oxygen', null], CO2: ['Carbon dioxide', null], Cl2: ['Chlorine', '#d3de5a'], NH3: ['Ammonia', null], N2: ['Nitrogen', null] };
const GT = { burn: 'Burning splint', glow: 'Glowing splint', lime: 'Limewater', lit: 'Damp litmus paper' };
const GSEE = { burn: { H2: 'squeaky pop', O2: 'burns brighter', CO2: 'goes out', Cl2: 'goes out', NH3: 'goes out', N2: 'goes out' }, glow: { H2: 'faint pop or nothing', O2: 'bursts into flame', CO2: 'goes out', Cl2: 'goes out', NH3: 'goes out', N2: 'goes out' }, lime: { CO2: 'turns milky' }, lit: { CO2: 'faintly red', Cl2: 'red, then white', NH3: 'turns blue' } };
const gsee = (g, t) => GSEE[t][g] || 'no change';
// Household powders
const POW = { soda: ['Baking soda', '#f6f6f3'], starch: ['Corn starch', '#fbfaf4'], sugar: ['Icing sugar', '#fdfdfb'], salt: ['Fine salt', '#f0f2f2'], chalk: ['Chalk', '#f4f2ea'] };
const PT = { water: ['Water', '#dcebee', 0.25], vin: ['Vinegar', '#eee6c4', 0.3], iod: ['Iodine', '#a5682a', 0.7], heat: ['Strong heat', '#ffb060', 0.3, true] };
const PAIRS = [['soda', 'starch'], ['chalk', 'sugar'], ['starch', 'salt'], ['soda', 'sugar'], ['chalk', 'starch']];
const parts = (s, b) => s === 'x' ? PAIRS[b.p.mix] : [s];
const plook = (s, r, b) => {
  const has = q => parts(s, b).includes(q);
  if (r === 'vin') return has('soda') ? { see: 'fizzes wildly', fizz: 1, eats: 0.8 } : has('chalk') ? { see: 'fizzes', fizz: 0.6, eats: 0.5 } : { see: 'no fizz' };
  if (r === 'iod') return has('starch') ? { see: 'blue-black', c: ['#161a3c', 0.95], turns: '#1c2148' } : { see: 'stays brown', c: ['#a5682a', 0.6] };
  if (r === 'heat') return has('sugar') ? { see: 'melts, brown, caramel', turns: '#6a3512' } : has('starch') ? { see: 'chars, smells of toast', turns: '#3a2616' } : { see: 'stays white' };
  return has('starch') || has('chalk') ? { see: 'milky, settles', c: ['#f0f0ea', 0.7] } : { see: 'dissolves', c: ['#e6eeee', 0.25], eats: 1 };
};

export default [
make({
  ...tubes({ S: Object.fromEntries(Object.entries(CAT).map(([a, v]) => [a, v.slice(0, 3)])), R: CR, sName: 'Solution of', rName: 'Do this', sCol: 'ion', rCol: 'test', p: { s: 'Cu', r: 'few' }, keep: 8, look: cat }),
  id: 'cations', ch: 14, name: 'Finding positive ions', tag: 'Every metal has its handwriting. Add a little alkali, and it signs its name.',
  chalk: ['NaOH: which solid, what colour?', 'more NaOH: does it dissolve?', 'NH₄⁺: warm it, sniff, litmus blue'],
  steps: [
    W('A few drops of sodium hydroxide are added to a solution of <b>iron(III)</b>. You will see', ['a white solid', 'a rust-brown solid', 'nothing'], 1, 'Fe³⁺ + 3OH⁻ → Fe(OH)₃. The colour alone is almost proof.'),
    M('Add <b>a little sodium hydroxide</b> to all eight ions.', 's', 8, Object.keys(CAT).map(s => ({ s })), { set: { r: 'few', s: 'Cu' }, lock: ['r'], where: r => r.rk === 'few', reveal: true }),
    M('Three gave the same white solid. Test those three with <b>much</b> sodium hydroxide.', 's', 3, ['Al', 'Zn', 'Ca'].map(s => ({ s })), { set: { r: 'much', s: 'Al' }, lock: ['r'], where: r => r.rk === 'much' && ['Al', 'Zn', 'Ca'].includes(r.sk) }),
    M('Aluminium and zinc are still alike. Give both of them much <b>ammonia</b>.', 's', 2, ['Al', 'Zn'].map(s => ({ s })), { set: { r: 'nh3', s: 'Al' }, lock: ['r'], where: r => r.rk === 'nh3' && ['Al', 'Zn'].includes(r.sk) }),
    D('Two gave no solid at all. <b>Warm</b> one of them with sodium hydroxide to find the ammonium.', [{ s: 'NH4', r: 'warm' }], { set: { r: 'warm', s: 'Na' }, lock: ['r'], where: r => r.sk === 'NH4' }),
    Z('A white solid forms, dissolves in much sodium hydroxide, and also in much ammonia. The ion is', ['Al³⁺', 'Zn²⁺', 'Ca²⁺', 'Fe²⁺'], 1, 'Zinc forms a soluble complex with ammonia. Aluminium does not.', { big: true, hint: 'Look at your last two ammonia tubes.' }),
  ],
  lesson: [
    ['p', 'Before there were machines for it, a chemist could take a pinch of an unknown salt and tell you in an hour what was in it. The tools were test tubes, a few bottles and a good memory for colours.'],
    ['h', 'Hydroxides'],
    ['p', 'Most metal hydroxides do not dissolve. Each falls out with its own colour.'], ['rx', 'Cu^2+(aq) + 2OH-(aq) → Cu(OH)2(s)'],
    ['tab', ['Ion', 'A little NaOH', 'Much NaOH', 'Much ammonia'], [['Cu²⁺', 'pale blue', 'stays', 'deep blue solution'], ['Fe²⁺', 'dirty green', 'stays', 'stays'], ['Fe³⁺', 'rust-brown', 'stays', 'stays'], ['Al³⁺', 'white', 'dissolves', 'stays'], ['Zn²⁺', 'white', 'dissolves', 'dissolves'], ['Ca²⁺', 'white', 'stays', 'no solid'], ['NH₄⁺', 'none; ammonia on warming', '', '']]],
    ['fig', 'tubes', 'Copper, iron(II), iron(III), and one of the white ones.', { l: [{ c: 't1', ppt: 't1', t: 'Cu²⁺' }, { c: 'pp', ppt: 't3', t: 'Fe²⁺' }, { c: 'pp', ppt: 't2', t: 'Fe³⁺' }, { c: 'pp', ppt: 'pp', t: 'Al³⁺' }] }],
    ['p', 'Aluminium and zinc hydroxide are <b>amphoteric</b>: they react with acids and with strong bases.'], ['rx', 'Al(OH)3(s) + OH- → [Al(OH)4]-(aq)'],
    ['ex', 'A green solid forms with NaOH and turns brown at the top on standing. Which ion?', '$Fe^{2+}$. The air oxidizes the hydroxide to that of iron(III).'],
    ['tip', 'Add the reagent <b>drop by drop</b>. If you pour it all in at once, you miss the solid that dissolves again.'],
    ['safe', 'Sodium hydroxide attacks the eyes. Goggles on, and waft gases to your nose with a hand.'],
    ['deep', 'Today a spectrometer reads seventy elements from one drop. Yet field kits for water and soil still use colour reactions of this kind, since they cost pennies and need no plug.'],
  ],
  exam: [
    ['A pale blue solid that dissolves in much ammonia to a deep blue solution shows', ['Fe²⁺', 'Cu²⁺', 'Zn²⁺', 'Ca²⁺'], 1, 'The deep blue is a copper–ammonia complex.'],
    ['The gas from warming an ammonium salt with NaOH turns damp litmus', ['red', 'blue', 'white'], 1, 'Ammonia is the common alkaline gas.'],
    ['Which reagent tells Al³⁺ from Zn²⁺?', ['Much NaOH', 'Much ammonia', 'Water', 'Dilute acid'], 1, 'Only the zinc hydroxide dissolves in it.'],
    ['How many moles of OH⁻ precipitate 0.020 mol of Fe³⁺?', 0.06, 'mol', '3 × 0.020 = 0.060 mol.', 0.005],
  ],
}),
make({
  ...tubes({ S: Object.fromEntries(Object.entries(AN).map(([a, v]) => [a, [v, '#e6ecec', 0.25]])), R: AR, sName: 'Solution of', rName: 'Do this', sCol: 'ion', rCol: 'test', p: { s: 'Cl', r: 'acid' }, look: an }),
  id: 'anions', ch: 14, name: 'Finding negative ions', tag: 'Six colourless solutions, as alike as water. Three little bottles will tell them apart.',
  chalk: ['CO₃²⁻: acid, fizz', 'SO₄²⁻: Ba²⁺, white', 'Cl⁻ Br⁻ I⁻: Ag⁺, white cream yellow'],
  steps: [
    W('Before silver nitrate goes in, you add <b>nitric acid</b>. This is done to', ['speed up the reaction', 'remove carbonate, which would also give a solid', 'keep the silver from turning black'], 1, 'Silver carbonate is a pale solid too, and would fool you. The acid destroys the carbonate first.'),
    M('Add <b>dilute acid</b> to all six.', 's', 6, Object.keys(AN).map(s => ({ s })), { set: { r: 'acid', s: 'Cl' }, lock: ['r'], where: r => r.rk === 'acid', reveal: true }),
    M('Now acid and then <b>barium chloride</b>, to all six.', 's', 6, Object.keys(AN).map(s => ({ s })), { set: { r: 'ba', s: 'Cl' }, lock: ['r'], where: r => r.rk === 'ba' }),
    M('And acid and then <b>silver nitrate</b> to the three halides and the nitrate.', 's', 4, ['Cl', 'Br', 'I', 'NO3'].map(s => ({ s })), { set: { r: 'ag', s: 'Cl' }, lock: ['r'], where: r => r.rk === 'ag' && ['Cl', 'Br', 'I', 'NO3'].includes(r.sk) }),
    X('One ion has answered to nothing yet. Find the test that <b>shows it</b>.', [{ s: 'NO3', r: 'al' }], r => r.sk === 'NO3' && r.rk === 'al', r => r.sk === 'NO3' ? 'Still nothing. All nitrates dissolve, so no solid will ever form.' : 'That one has already been found.', 'Aluminium turns nitrate into ammonia, and litmus gives the ammonia away.', { set: { s: 'NO3', r: 'ag' }, hint: 'It has to be reduced. Which test uses a metal?' }),
    Z('Cream or white? The two silver solids are hard to tell apart. Which reagent helps?', ['Dilute ammonia: only silver chloride dissolves', 'More acid', 'Hot water'], 0, 'Silver bromide needs concentrated ammonia, and silver iodide does not dissolve even in that.', { big: true, hint: 'Silver forms a complex with a substance that has a sharp smell.' }),
  ],
  lesson: [
    ['p', 'In the nineteenth century food was often faked: chalk in the milk, alum in the bread, sulfuric acid in the vinegar. The first public analysts went out with these same bottles, and shopkeepers feared them.'],
    ['h', 'Three questions'],
    ['tab', ['Test', 'A yes looks like this', 'Ion'], [['dilute acid', 'fizz; the gas turns limewater milky', 'CO₃²⁻'], ['HCl, then BaCl₂', 'white solid', 'SO₄²⁻'], ['HNO₃, then AgNO₃', 'white solid', 'Cl⁻'], ['HNO₃, then AgNO₃', 'cream solid', 'Br⁻'], ['HNO₃, then AgNO₃', 'yellow solid', 'I⁻'], ['Al and NaOH, warm', 'ammonia', 'NO₃⁻']]],
    ['rx', 'CO3^2-(aq) + 2H+(aq) → H2O(l) + CO2(g)'], ['rx', 'Ba^2+(aq) + SO4^2-(aq) → BaSO4(s)'], ['rx', 'Ag+(aq) + Cl-(aq) → AgCl(s)'],
    ['fig', 'tubes', 'With silver nitrate: chloride, bromide, iodide.', { l: [{ c: 'pp', ppt: 'pp', t: 'Cl⁻' }, { c: 'pp', ppt: 't2', t: 'Br⁻' }, { c: 'pp', ppt: 't4', t: 'I⁻' }] }],
    ['h', 'Which acid?'],
    ['p', 'The acid must not bring in the ion you are looking for. So use <b>nitric</b> acid before silver nitrate, and never hydrochloric. Before barium chloride, never use sulfuric.'],
    ['ex', 'A solution fizzes with acid. After the fizzing, barium chloride gives a white solid. What was in it?', 'Both <b>carbonate and sulfate</b>. The acid had removed the carbonate, so the solid must be barium sulfate.'],
    ['tip', 'Always test for carbonate first, because it spoils the other two tests.'],
    ['safe', 'Soluble barium salts are poisonous. Barium sulfate is not, for it does not dissolve: patients drink it before an X-ray of the stomach.'],
    ['deep', 'Silver halides darken in light, because it splits them into silver and halogen. For a century and a half, that was photography.'],
  ],
  exam: [
    ['With acidified silver nitrate a yellow solid shows', ['chloride', 'bromide', 'iodide', 'sulfate'], 2, 'Silver iodide is yellow.'],
    ['Sulfate is found with', ['AgNO₃', 'BaCl₂', 'NaOH', 'litmus'], 1, 'White BaSO₄ falls.'],
    ['Hydrochloric acid must not be used before silver nitrate because', ['it is too weak', 'it brings chloride ions', 'it is coloured'], 1, 'Every sample would then test positive.'],
    ['What mass of BaSO₄ (233) forms from 0.010 mol of sulfate?', 2.33, 'g', '0.010 × 233 = 2.33 g.', 0.01],
  ],
}),
make({
  id: 'gastests', ch: 14, name: 'Testing for gases', tag: 'Six tubes, five of which seem to hold nothing at all. A splint and a strip of paper know better.',
  chalk: ['H₂ pops, O₂ relights', 'CO₂ turns limewater milky', 'NH₃: blue; Cl₂: bleached'],
  p: { g: 'H2', t: 'burn' }, T: 2.6, go: 'Do the test', snd: 'click', done: 'tick', view: { at: [0.02, 0, 0.1], w: 0.54, h: 0.27 },
  ctl: [O('g', 'Gas in the tube', Object.entries(GAS).map(([a, v]) => [a, v[0]])), O('t', 'Test', Object.entries(GT))],
  read: b => ({ g: GAS[b.p.g][0], gk: b.p.g, t: GT[b.p.t], tk: b.p.t, see: gsee(b.p.g, b.p.t) }), cols: [['g', 'gas'], ['t', 'test'], ['see', 'what happens']],
  scene(k, b) {
    const rk = k.rack(6, [-0.02, 0, 0]), ids = Object.keys(GAS), hz = ids.map((id, i) => k.haze([rk.tubes[i].x, 0, 0.014], 0.0085, 0.116, GAS[id][1] || '#ffffff')), sp = k.group([0, 0, 0]), stick = k.box(0.003, 0.003, 0.14, k.paint('#c9a36a'), [0, 0, 0.07], sp), tip = k.sph(0.0028, k.paint('#2a1a12', { emissive: '#ff4a10', emissiveIntensity: 1 }), [0, 0, 0], sp), fl = k.glow([0, 0, 0], 0.026, '#ffb040'), pop = k.glow([0, 0, 0], 0.07, '#9fd0ff'), pap = k.box(0.007, 0.001, 0.06, k.paint('#b89ac0'), [0, 0, 0]), dr = k.dropper(); k.reagent([0.2, 0.05, 0], 'Limewater', '#e6eeee'); stick.castShadow = true; let t = 0;
    ids.forEach((id, i) => { rk.tubes[i].tag.set({ H2: 'H₂', O2: 'O₂', CO2: 'CO₂', Cl2: 'Cl₂', NH3: 'NH₃', N2: 'N₂' }[id]); });
    return (u, dt) => {
      t += dt; const i = ids.indexOf(b.p.g), x = rk.tubes[i].x, T = b.p.t, splint = T === 'burn' || T === 'glow', on = u > 0, down = ramp(u, 0, 0.45), hit = ramp(u, 0.45, 0.6), see = gsee(b.p.g, T);
      hz.forEach((h, j) => h.set(GAS[ids[j]][1] ? 0.45 : 0.04)); rk.tubes.forEach((q, j) => { const milk = j === i && T === 'lime'; q.set(milk ? 3 * ramp(u, 0.35, 0.5) : 0, milk && b.p.g === 'CO2' ? k.mixc('#e6eeee', '#fbfbf8', hit) : '#e6eeee', milk && b.p.g === 'CO2' ? 0.25 + 0.65 * hit : 0.25); });
      const z = 0.22 - 0.11 * down, bright = see === 'burns brighter' || see === 'bursts into flame', out = see === 'goes out', f0 = T === 'burn' ? 0.75 : 0, f = bright ? f0 + (1 - f0) * hit : out ? f0 * (1 - hit) : see === 'squeaky pop' ? f0 * (1 - hit) : f0;
      sp.visible = splint && on; sp.position.set(x, 0, z); tip.material.emissiveIntensity = out ? 1.5 * (1 - hit) : 1.5; fl.o.position.set(x, -0.012, z + 0.006); fl.set(splint && on ? f * (0.9 + 0.1 * Math.sin(t * 21)) : 0, '#ffb040', bright ? 1 + 0.6 * hit : 1); pop.o.position.set(x, -0.012, 0.14); pop.set(splint && see === 'squeaky pop' ? Math.sin(Math.PI * ramp(u, 0.45, 0.62)) : 0);
      pap.visible = T === 'lit' && on; pap.position.set(x, -0.002, z + 0.02); pap.material.color.set(b.p.g === 'NH3' ? k.mixc('#b89ac0', '#3a58c0', hit) : b.p.g === 'Cl2' ? (u < 0.62 ? k.mixc('#b89ac0', '#d0453a', hit) : k.mixc('#d0453a', '#f8f6f0', ramp(u, 0.62, 0.85))) : b.p.g === 'CO2' ? k.mixc('#b89ac0', '#c87a92', hit) : '#b89ac0');
      dr.g.visible = T === 'lime' && on && u < 0.6; dr.g.position.set(x, 0, 0.15 + 0.05 * (1 - ramp(u, 0, 0.2))); dr.set('#e6eeee', 1 - ramp(u, 0.25, 0.5)); dr.drop(u > 0.25 && u < 0.5 ? 0.1 * ((u * 24) % 1) : 0);
    };
  },
  steps: [
    W('A burning splint <b>goes out</b> in a gas. The gas is', ['certainly carbon dioxide', 'any gas that neither burns nor feeds a fire', 'hydrogen'], 1, 'Nitrogen puts it out as well. So for carbon dioxide you need limewater.'),
    M('Hold a <b>burning splint</b> in all six gases.', 'g', 6, Object.keys(GAS).map(g => ({ g })), { set: { t: 'burn', g: 'H2' }, lock: ['t'], where: r => r.tk === 'burn', reveal: true }),
    D('Show that the second gas is oxygen, with a <b>glowing</b> splint.', [{ g: 'O2', t: 'glow' }], { set: { t: 'glow', g: 'O2' }, lock: ['t'], where: r => r.gk === 'O2' }),
    M('Four gases put the flame out. Try <b>limewater</b> on all four.', 'g', 4, ['CO2', 'Cl2', 'NH3', 'N2'].map(g => ({ g })), { set: { t: 'lime', g: 'CO2' }, lock: ['t'], where: r => r.tk === 'lime' && ['CO2', 'Cl2', 'NH3', 'N2'].includes(r.gk) }),
    M('Now <b>damp litmus paper</b> on the last three.', 'g', 3, ['Cl2', 'NH3', 'N2'].map(g => ({ g })), { set: { t: 'lit', g: 'Cl2' }, lock: ['t'], where: r => r.tk === 'lit' && ['Cl2', 'NH3', 'N2'].includes(r.gk) }),
    Z('One gas has given no sign in any test. How do you conclude that it is nitrogen?', ['By its smell', 'By ruling out the others', 'By its colour'], 1, 'There is no simple test for nitrogen. It is what is left when all others have been excluded.', { big: true, hint: 'What have you learned from the tests that failed?' }),
  ],
  lesson: [
    ['p', 'Joseph Priestley kept mice under glass bells, to learn which “airs” were good to breathe. You can use a glowing splint, which is easier on the mice.'],
    ['h', 'The tests'],
    ['tab', ['Gas', 'Test', 'Result'], [['hydrogen', 'burning splint', 'squeaky pop'], ['oxygen', 'glowing splint', 'it relights'], ['carbon dioxide', 'limewater', 'milky'], ['ammonia', 'damp red litmus', 'turns blue'], ['chlorine', 'damp litmus', 'bleached white'], ['sulfur dioxide', 'acid dichromate paper', 'orange to green']]],
    ['rx', '2H2 + O2 → 2H2O'], ['rx', 'CO2 + Ca(OH)2 → CaCO3(s) + H2O'],
    ['p', 'The paper must be <b>damp</b>, because the gas has to dissolve before it can act as an acid or a base.'], ['rx', 'NH3 + H2O ⇌ NH4+ + OH-'],
    ['fig', 'tubes', 'Limewater before, and after carbon dioxide.', { l: [{ c: 'pp', t: 'clear' }, { c: 'pp', ppt: 'pp', t: 'milky' }] }],
    ['ex', 'A gas turns limewater milky, and if you go on bubbling, the liquid clears. Why?', 'The carbonate becomes soluble hydrogencarbonate: $CaCO_{3} + CO_{2} + H_{2}O → Ca(HCO_{3})_{2}$.'],
    ['tip', '<b>Burning</b> splint for hydrogen, <b>glowing</b> splint for oxygen. Swap them, and you lose the mark.'],
    ['safe', 'Never put your nose over a tube. Waft a little towards you. Chlorine and ammonia belong in the fume cupboard.'],
    ['deep', 'Limewater was used to show that a burning candle and a breathing person give off the same gas. That was one of the first signs that life is a slow kind of burning.'],
  ],
  exam: [
    ['Which gas relights a glowing splint?', ['H₂', 'N₂', 'O₂', 'CO₂'], 2, 'It feeds the burning.'],
    ['Damp litmus is bleached by', ['ammonia', 'chlorine', 'nitrogen', 'hydrogen'], 1, 'It turns red first, then white.'],
    ['Limewater is a solution of', ['CaCO₃', 'Ca(OH)₂', 'CaCl₂', 'CaSO₄'], 1, 'Its carbonate is what falls out.'],
    ['Litmus paper must be damp because the gas', ['must dissolve to react', 'is too hot', 'is too light'], 0, 'Dry ammonia does nothing to dry litmus.'],
  ],
}),
make({
  ...tubes({ S: { u: ['Unknown salt', '#e6ecec', 0.25] }, R: { ...CR, ...AR }, rName: 'Do this', sCol: 'sample', rCol: 'test', p: { s: 'u', r: 'few' }, keep: 9, look: (s, r, b) => { const [c, a] = SALT[b.p.u]; return CR[r] ? cat(c, r) : r === 'al' && c === 'NH4' ? { see: 'gas turns litmus blue', fizz: 0.4 } : an(a, r); }, extra: b => ({ tag: { few: 'NaOH', much: 'NaOH+', nh3: 'NH₃', warm: 'warm', flame: 'flame', acid: 'acid', ag: 'Ag⁺', ba: 'Ba²⁺', al: 'Al' }[b.p.r] }) }),
  id: 'unknownsalt', ch: 14, name: 'The unknown salt', tag: 'The label has come off. White crystals, a clear solution. Now you are the detective.',
  chalk: ['one test at a time', 'write down what you see,', 'and also what you do not see'],
  secret: () => ({ u: Math.floor(Math.random() * SALT.length) }),
  steps: [
    W('For an unknown salt, how many ions must you find at least?', ['One', 'Two', 'Four'], 1, 'One positive and one negative. Every salt has both.'),
    D('Begin with <b>a little sodium hydroxide</b>.', [{ r: 'few' }], { set: { r: 'few' }, where: r => r.rk === 'few' }),
    M('Now do <b>four more tests</b> for the positive ion.', 'rk', 5, ['few', 'much', 'nh3', 'warm', 'flame'].map(r => ({ r })), { where: r => !!CR[r.rk], reveal: true }),
    Z('Which positive ion is it?', KC.map(c => CAT[c][0]), b => KC.indexOf(SALT[b.p.u][0]), b => `Yes. ${ { NH4: 'It gave ammonia on warming.', Zn: 'The white solid dissolved in much alkali, and in ammonia too.', Al: 'The white solid dissolved in much alkali, but not in ammonia.', Ca: 'The white solid stayed, and the flame was brick red.', Na: 'No solid, and a strong yellow flame.' }[SALT[b.p.u][0]]}`, { hint: 'White solid or none? Did it dissolve again? What did the flame show?' }),
    M('Now the negative ion: do all <b>three</b> tests, with acid, silver and barium.', 'rk', 3, ['acid', 'ag', 'ba'].map(r => ({ r })), { set: { r: 'acid' }, where: r => ['acid', 'ag', 'ba'].includes(r.rk) }),
    Z('And which negative ion?', KA.map(a => AN[a]), b => KA.indexOf(SALT[b.p.u][1]), b => `So the label should read <b>${SALT[b.p.u][3]}</b>, molar mass ${SALT[b.p.u][2]} g/mol.`, { big: true, hint: 'Fizz? White with barium? White, cream or yellow with silver?' }),
  ],
  lesson: [
    ['p', '“When you have eliminated the impossible,” says Sherlock Holmes, “whatever remains, however improbable, must be the truth.” Holmes was a chemist too, and Watson first met him over a test for blood.'],
    ['h', 'A plan'],
    ['tab', ['Step', 'What to do', 'What it tells'], [['1', 'look: colour, crystals', 'blue: copper? green: iron(II)?'], ['2', 'flame', 'Na, K, Ca, Cu …'], ['3', 'NaOH, a little, then more', 'most metals'], ['4', 'warm with NaOH', 'ammonium'], ['5', 'acid', 'carbonate'], ['6', 'Ba²⁺, then in a fresh tube Ag⁺', 'sulfate, halides']]],
    ['fig', 'chain', 'A test is a question to which nature says yes or no.', { t: 'look|flame|alkali|acid|Ba²⁺, Ag⁺' }],
    ['p', 'Take a <b>fresh portion</b> for each test, and keep some of the sample to the end.'],
    ['p', 'A test that shows nothing is a result as well. No solid with sodium hydroxide rules out a whole crowd of metals at once.'],
    ['ex', 'White crystals: no solid with NaOH, lilac flame, and a yellow solid with acidified silver nitrate. What are they?', '$K^{+}$ and $I^{−}$: <b>potassium iodide</b>.'],
    ['tip', 'When you write it up, give <b>test, observation and conclusion</b>, in this order. “It is chloride” is not an observation. “A white solid” is.'],
    ['safe', 'Treat every unknown as if it were poisonous. Never taste.'],
    ['deep', 'A chemist checks a finding with a second, different test, and with a blank: the same test with pure water. If the blank also gives a white solid, it is your water that has the secret.'],
  ],
  exam: [
    ['Green flame, pale blue solid with NaOH, white solid with BaCl₂ and acid. The salt is', ['CuCl₂', 'CuSO₄', 'FeSO₄', 'ZnSO₄'], 1, 'Copper, and sulfate.'],
    ['Brown solid with NaOH, white solid with acidified AgNO₃. The salt is', ['FeCl₂', 'FeCl₃', 'CuCl₂', 'FeBr₃'], 1, 'Fe³⁺ and Cl⁻.'],
    ['A “blank” is a test', ['with pure water in place of the sample', 'that failed', 'without a label'], 0, 'It shows what the reagents do alone.'],
    ['What is the molar mass of NH₄Cl? (N 14.0, H 1.0, Cl 35.5)', 53.5, 'g/mol', '14.0 + 4.0 + 35.5 = 53.5.', 0.005],
  ],
}),
make({
  ...tubes({ S: { ...Object.fromEntries(Object.entries(POW).map(([a, v]) => [a, [v[0], '#e6ecec', 0.2, v[1]]])), x: ['Evidence bag', '#e6ecec', 0.2, '#f6f5f0'] }, R: PT, sName: 'White powder', rName: 'Test', sCol: 'powder', rCol: 'test', p: { s: 'soda', r: 'water' }, look: plook }),
  id: 'powders', ch: 14, name: 'Forensic mystery powders', tag: 'White dust on the window sill of a robbed bakery. In the evidence bag are two powders. Which two?',
  chalk: ['fizzes: a carbonate', 'iodine blue-black: starch', 'caramel on heating: sugar'],
  secret: () => ({ mix: Math.floor(Math.random() * PAIRS.length) }),
  steps: [
    W('Which of these five kitchen powders turns <b>blue-black</b> with iodine?', ['Salt', 'Corn starch', 'Icing sugar'], 1, 'The iodine slips into the coils of the starch.'),
    M('First learn to know them. Drip <b>vinegar</b> on all five.', 's', 5, Object.keys(POW).map(s => ({ s })), { set: { r: 'vin', s: 'soda' }, lock: ['r'], where: r => r.rk === 'vin' && r.sk !== 'x', reveal: true }),
    M('Now <b>heat</b> all five.', 's', 5, Object.keys(POW).map(s => ({ s })), { set: { r: 'heat', s: 'soda' }, lock: ['r'], where: r => r.rk === 'heat' && r.sk !== 'x' }),
    M('And see which of them dissolve in <b>water</b>.', 's', 5, Object.keys(POW).map(s => ({ s })), { set: { r: 'water', s: 'soda' }, lock: ['r'], where: r => r.rk === 'water' && r.sk !== 'x' }),
    M('Now open the <b>evidence bag</b>, and do all four tests on it.', 'rk', 4, Object.keys(PT).map(r => ({ r })), { set: { s: 'x', r: 'water' }, lock: ['s'], where: r => r.sk === 'x' }),
    Z('Which two powders are in the bag?', PAIRS.map(q => q.map(s => POW[s][0]).join(' and ')), b => b.p.mix, 'Every test fits this pair, and none of the others. That is what a court wants to hear.', { big: true, hint: 'How hard did it fizz? Did iodine find starch? Did it smell of caramel?' }),
  ],
  lesson: [
    ['p', '“Every contact leaves a trace,” is how people sum up the teaching of Edmond Locard, who opened a police laboratory in two attic rooms in Lyon in 1910. Dust from a sleeve could place a man in a mill.'],
    ['h', 'Known first, unknown second'],
    ['p', 'You cannot recognise a face you have never seen. So first test <b>known</b> samples and write down their fingerprints. Only then test the unknown.'],
    ['tab', ['Powder', 'Water', 'Vinegar', 'Iodine', 'Heat'], [['baking soda', 'dissolves', 'fizzes wildly', 'brown', 'stays white'], ['corn starch', 'milky', 'nothing', 'blue-black', 'chars'], ['icing sugar', 'dissolves', 'nothing', 'brown', 'caramel'], ['salt', 'dissolves', 'nothing', 'brown', 'stays white'], ['chalk', 'milky', 'fizzes', 'brown', 'stays white']]],
    ['rx', 'NaHCO3 + CH3COOH → CH3COONa + H2O + CO2'],
    ['p', 'In a <b>mixture</b> the signs add up. But one powder can hide another: salt gives no sign of its own here, and shows itself only because nothing else is seen.'],
    ['ex', 'A powder fizzes with vinegar and is milky in water, and iodine stays brown. What is it?', '<b>Chalk</b>. Baking soda would have dissolved, and starch would have gone blue-black.'],
    ['fig', 'tubes', 'Iodine on salt, and on starch.', { l: [{ c: 't2', t: 'salt' }, { c: 'ink', t: 'starch' }] }],
    ['tip', 'A test that <b>excludes</b> is worth as much as a test that confirms.'],
    ['safe', 'Never taste a powder in a laboratory, even if you are sure that it is sugar.'],
    ['deep', 'Real icing sugar often has a little starch in it to keep it from caking, and so turns blue-black with iodine as well. Ours is pure. Forensic chemists know such traps, and that is why they use a mass spectrometer in the end.'],
  ],
  exam: [
    ['A white powder fizzes with acid. It is probably', ['a chloride', 'a carbonate', 'a sugar', 'starch'], 1, 'Carbon dioxide comes off.'],
    ['Known samples are tested first in order to', ['clean the tubes', 'have something to compare with', 'use up old powder'], 1, 'They are called controls.'],
    ['A powder dissolves, does not fizz, stays white on heating, and leaves iodine brown. It is', ['starch', 'sugar', 'salt', 'chalk'], 2, 'It is the only one of the five that shows none of the signs.'],
    ['What volume of CO₂ comes from 0.84 g of NaHCO₃ (84 g/mol) at 24.0 L/mol, in mL?', 240, 'mL', '0.010 mol × 24 000 = 240 mL.', 0.01],
  ],
}),
];
