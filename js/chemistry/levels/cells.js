import { CELLS, electrode, round, jitter, pickOne } from '../chem.js';
const METALS = ['Zn', 'Fe', 'Pb', 'Cu', 'Ag'], CONC = [1, 0.1, 0.01, 0.001];
const real = (b, m) => m === 'X' ? b.p.x : m;
export const emf = b => b.p.bridge ? electrode(real(b, b.p.R)) - electrode(real(b, b.p.L), CONC[b.p.dil]) : 0;
const vs = (b, m) => b.last(r => r.L === m && r.R === 'Cu' && r.dil === 0)?.V, ION = { Zn: 'Zn²⁺', Fe: 'Fe²⁺', Pb: 'Pb²⁺', Cu: 'Cu²⁺', Ag: 'Ag⁺', X: 'X²⁺' };
const LIQ = { Zn: ['#e2eeea', 0.3], Fe: ['#a5d08a', 0.6], Pb: ['#e6ece8', 0.3], Cu: ['#1463cf', 0.86], Ag: ['#e8eeec', 0.3], X: ['#dfe9d6', 0.35] }, PLATE = { Zn: ['#a9b4bb', 0.42, 0.85], Fe: ['#5b5f63', 0.55, 0.8], Pb: ['#6d7480', 0.6, 0.6], Cu: ['#c8703f', 0.32, 0.95], Ag: ['#eef1f3', 0.16, 1], X: ['#c9c6b8', 0.3, 0.9] };
const known = ['Cd', 'Ni', 'Sn'];

export default {
  id: 'cells', chapter: 13, name: 'Galvanic cells',
  tagline: 'Two metals, two solutions, and a wire full of electrons.',
  params: { L: 'Zn', R: 'Cu', dil: 0, bridge: 0 }, secret: () => ({ x: pickOne(known) }),
  view: { at: [0, 0, 0.105], w: 0.46, h: 0.27, az: 0, el: 12 },
  chalk: ['Oxidation at the anode', 'Reduction at the cathode', 'E(cell) = E(right) − E(left)'],
  speeds: [1],
  ready(b) { b.s = { run: true, t: 0, V: 0 }; },
  change(b, k) { if (k === 'L' || k === 'R') b.p.bridge = 0; },
  tick(b, dt) { b.s.V += (emf(b) - b.s.V) * Math.min(1, dt * 4); },
  controls: [
    { id: 'L', label: 'Left half-cell', opts: b => [...METALS, ...(b.flags.X ? ['X'] : [])].map(m => [m, m]) },
    { id: 'dil', label: 'Left ions / mol L⁻¹', opts: CONC.map((c, i) => [i, String(c)]), when: b => b.flags.dil },
    { id: 'R', label: 'Right half-cell', opts: METALS.map(m => [m, m]) }],
  actions: [
    { id: 'bridge', label: b => b.p.bridge ? 'Lift out the salt bridge' : 'Lower the salt bridge', quiet: true, run(b) { b.set('bridge', b.p.bridge ? 0 : 1); b.sound('click'); } },
    { id: 'read', label: 'Record the voltage', run(b) { if (!b.p.bridge) return b.tell('The meter reads zero. The circuit is not complete until the salt bridge joins the two solutions.'); if (Math.abs(b.s.V - emf(b)) > 0.002) return b.tell('The needle is still moving. Wait a moment.');
      b.record({ L: b.p.L, R: b.p.R, dil: b.p.dil, c: CONC[b.p.dil], V: round(emf(b) + jitter(0.0007), 3) }); } }],
  columns: [['L', 'left (−)'], ['c', 'its ions / M', 3], ['R', 'right (+)'], ['V', 'E / V', 3]],

  steps: [
    { k: 'predict', t: 'Metals differ in how eagerly they give up electrons. On your bench zinc is the keenest, copper comes in the middle, and silver is the most reluctant. Which pair will make the greatest voltage?', opts: ['Zinc and copper', 'Copper and silver', 'Zinc and silver'], a: 2,
      why: 'Voltage measures the <b>difference</b> in eagerness, so the two metals furthest apart win. The zinc–silver voltage is the other two added together.' },
    { k: 'do', t: 'Build the cell that John Daniell invented in 1836: zinc on the left, copper on the right. Look at the meter, then lower the salt bridge and record.', set: { L: 'Zn', R: 'Cu', dil: 0, bridge: 0 }, focus: () => [0, 0, 0.23], hint: 'Press “Lower the salt bridge”, wait for the meter, then “Record the voltage”.', done: b => b.rows.slice(b.flags.mark).some(r => r.L === 'Zn' && r.R === 'Cu'), say: 'About 1.10 volts, from two metals and some salty water. Without the bridge there was nothing, because charge would pile up on each side and stop the flow.' },
    { k: 'choose', t: 'Zinc gives up electrons more readily than copper. What is happening at the <b>zinc</b> plate?', opts: ['[[Zn → Zn^2+ + 2e^-]], which is oxidation', '[[Zn^2+ + 2e^- → Zn]], which is reduction', '[[Cu → Cu^2+ + 2e^-]], which is oxidation'], a: 0, hint: 'OIL RIG: oxidation is loss, reduction is gain, of electrons.', why: 'Zinc atoms lose electrons and slip into solution, so the plate slowly thins. The electrons run through the wire to the copper, where [[Cu^2+]] ions pick them up and copper grows.' },
    { k: 'measure', t: 'Keep copper on the right and test the other four metals against it. A minus sign means the electrons are running the other way.', of: 'L', n: 4, where: r => r.R === 'Cu' && r.dil === 0 && !['Cu', 'X'].includes(r.L), set: { R: 'Cu' }, lock: ['R'], hint: 'Try Zn, Fe, Pb and Ag on the left. The bridge must be rinsed and lowered again for each new metal.', reveal: true },
    { k: 'choose', t: 'Use your voltages to put the metals in order, from the most willing to lose electrons to the least.', opts: ['Ag, Cu, Pb, Fe, Zn', 'Zn, Fe, Pb, Cu, Ag', 'Zn, Pb, Fe, Cu, Ag', 'Cu, Zn, Fe, Pb, Ag'], a: 1, hint: 'The larger the voltage against copper, the more willing the metal. Silver was negative.', why: 'You have just rebuilt the <b>activity series</b> from nothing but a voltmeter.' },
    { k: 'calc', t: 'Without building it, predict the voltage of a cell with zinc on the left and silver on the right.', unit: 'V', sym: 'E', ans: b => vs(b, 'Zn') - vs(b, 'Ag'), tol: 0.01, hints: ['From zinc up to copper is one step, and from copper up to silver is another.', 'Your silver reading was negative because silver lies on the far side of copper. Subtract it.'], work: b => `E = ${vs(b, 'Zn').toFixed(3)} − (${vs(b, 'Ag').toFixed(3).replace('-', '−')}) = ${(vs(b, 'Zn') - vs(b, 'Ag')).toFixed(3)} V` },
    { k: 'do', t: 'Now build it, and see if your sum was right.', hint: 'Zinc on the left, silver on the right, lower the bridge, record.', done: b => b.rows.slice(b.flags.mark).some(r => r.L === 'Zn' && r.R === 'Ag'), say: b => `The meter says ${b.rows.at(-1).V.toFixed(3)} V. Because voltages add up like this, chemists need only one table, with every metal measured against hydrogen.` },
    { k: 'choose', t: 'Here is an unlabelled metal, <b>X</b>. Measure it against copper. The standard potential of copper is +0.34 V. Which metal is X?', enter(b) { b.flags.X = true; b.set('dil', 0); b.set('R', 'Cu'); b.set('L', 'X'); }, need: b => vs(b, 'X') !== undefined, needText: 'Measure X against copper first.', opts: ['Cadmium, −0.40 V', 'Nickel, −0.26 V', 'Tin, −0.14 V'], a: b => known.indexOf(b.p.x), hint: 'E(cell) = E(copper) − E(X), so E(X) = 0.34 − your reading.', why: b => `E(X) = 0.34 − ${vs(b, 'X').toFixed(2)} = ${(0.34 - vs(b, 'X')).toFixed(2).replace('-', '−')} V, which is ${CELLS[b.p.x].name.toLowerCase()}.` },
    { k: 'measure', t: 'So far every solution has been 1 mol L⁻¹. Go back to zinc and copper, and dilute the <b>zinc</b> solution ten times, a hundred times and a thousand times. Record all four.', of: 'dil', n: 4, where: r => r.L === 'Zn' && r.R === 'Cu', enter(b) { b.flags.dil = true; b.set('L', 'Zn'); b.set('R', 'Cu'); b.set('dil', 0); }, lock: ['L', 'R'], hint: 'Use the new control for the left ions. The changes are small, so record each one.' },
    { k: 'fit', t: 'Plot how far the voltage rose, in millivolts, against the number of tenfold dilutions.', where: r => r.L === 'Zn' && r.R === 'Cu', x: { f: r => r.dil, label: 'tenfold dilutions' }, y: { f: r => r.up, label: 'rise / mV' }, enter(b) { const v = vs(b, 'Zn'); b.rows.forEach(r => { r.up = round((r.V - v) * 1000, 1); }); }, origin: true, gunit: 'mV each' },
    { k: 'calc', t: 'Nernst showed that at 25 °C the rise for each tenfold dilution is 59.2 mV divided by <i>n</i>, the number of electrons each atom gives up. What is <i>n</i> for zinc?', unit: 'electrons', sym: 'n', ans: b => 59.2 / b.fit.m, tol: 0.03, abs: 0.06, hints: ['n = 59.2 ÷ gradient.'], work: b => `n = 59.2 ÷ ${b.fit.m.toFixed(1)} = ${(59.2 / b.fit.m).toFixed(2)}, so n = 2`, say: 'Two electrons for every atom, counted with a voltmeter. The same law lets a pH meter turn a voltage into a pH.' },
    { k: 'challenge', t: 'Can you get a voltage from the <b>same metal</b> on both sides? Make such a cell give more than 0.050 V.', hints: ['The two sides must differ in something. If the metal is the same, change the concentration.', 'Copper needs a hundredfold dilution. Silver gives up only one electron, so it needs less.'], done: b => b.rows.slice(b.flags.mark).some(r => r.L === r.R && r.V > 0.05), miss: b => { const r = b.rows.at(-1); return r.L !== r.R ? 'Those are two different metals. Use the same one on both sides.' : `Only ${(r.V * 1000).toFixed(0)} mV. Make the two solutions more different.`; }, say: 'This is a <b>concentration cell</b>. Your own nerves work this way, making about 70 mV from potassium that is crowded on one side of a membrane and scarce on the other.' },
  ],

  scene(k, b) {
    const X = 0.115, side = [-1, 1].map(d => { const bk = k.beaker([d * X, 0, 0], 150); const g = k.group([d * X + d * 0.012, 0, 0]); const pm = new k.THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.8 }); const pl = k.mark(k.rbox(0.026, 0.0024, 0.1, pm, [0, 0, 0.062], g)); const clip = k.rbox(0.012, 0.008, 0.016, d < 0 ? 'black' : 'red', [0, 0, 0.114], g); const lab = k.label('', [d * X, -0.0335, 0.03], 0.05, 0.026); const mt = k.label('', [d * (X + 0.075), -0.06, 0.018], 0.06, 0.032); k.rbox(0.06, 0.014, 0.036, 'walnut', [d * (X + 0.075), -0.05, 0.018]); return { d, bk, pm, lab, mt }; });
    const met = k.meter([0, 0.09, 0.0], 0.2, 0.105), curve = d => new k.THREE.CatmullRomCurve3([[d * (X + 0.012), 0, 0.12], [d * (X + 0.02), 0.01, 0.17], [d * 0.1, 0.06, 0.2], [d * 0.06, 0.09, 0.15], [d * 0.06, 0.09, 0.1]].map(p => new k.THREE.Vector3(...p)));
    const cs = [curve(-1), curve(1)]; cs.forEach((c, i) => k.put(new k.THREE.TubeGeometry(c, 50, 0.0022, 8), i ? 'red' : 'black'));
    const br = k.group([0, 0, 0]), pts = [[-0.085, 0, 0.03], [-0.085, 0, 0.09], [-0.075, 0, 0.12], [-0.04, 0, 0.135], [0.04, 0, 0.135], [0.075, 0, 0.12], [0.085, 0, 0.09], [0.085, 0, 0.03]].map(p => new k.THREE.Vector3(...p)), uc = new k.THREE.CatmullRomCurve3(pts); k.clear(k.put(new k.THREE.TubeGeometry(uc, 70, 0.0068, 14), 'clear', [0, 0, 0], br), 3); const gel = k.put(new k.THREE.TubeGeometry(uc, 70, 0.0052, 12), new k.THREE.MeshStandardMaterial({ color: '#e9dfc0', transparent: true, opacity: 0.55, depthWrite: false }), [0, 0, 0], br); k.mark(gel); k.clear(gel, 2); for (const x of [-0.085, 0.085]) k.cyl(0.0072, 0.008, 'paper', [x, 0, 0.031], 'z', br);
    const N = 16, el = k.mark(new k.THREE.InstancedMesh(new k.THREE.SphereGeometry(0.0036, 12, 10), new k.THREE.MeshBasicMaterial({ color: '#ffe27a', toneMapped: false }), N)); k.rig.add(el); el.frustumCulled = false; const mm = new k.THREE.Matrix4();
    k.tap(br, () => b.act('bridge'), 0.05, [0, 0, 0.13]); let T = 0, lift = b.p.bridge ? 0 : 1;
    return { update(dt) {
      lift += ((b.p.bridge ? 0 : 1) - lift) * Math.min(1, dt * 6); br.position.z = lift * 0.105; const V = b.s.V; met.set((V < -0.0005 ? '−' : '') + Math.abs(V).toFixed(3), 'volts');
      side.forEach((q, i) => { const m = i ? b.p.R : b.p.L, c = i ? 1 : CONC[b.p.dil], [col, a] = LIQ[m], [pc, ro, me] = PLATE[m]; q.bk.set(135, col, 0.22 + (a - 0.22) * Math.max(0.08, c ** 0.45)); q.pm.color.set(pc); q.pm.roughness = ro; q.pm.metalness = me; q.lab.set(`${ION[m]}  ${c} M`); q.mt.set(m === 'X' ? 'X = ?' : CELLS[m].name); });
      T += dt * Math.sign(V) * Math.min(0.55, 0.12 + Math.abs(V) * 0.35); const on = lift < 0.1 && Math.abs(V) > 0.004;
      for (let i = 0; i < N; i++) { if (!on) { el.setMatrixAt(i, mm.makeScale(0, 0, 0)); continue; } let u = (((i / N + T * 0.5) % 1) + 1) % 1; const p = u < 0.5 ? cs[0].getPointAt(u * 2) : cs[1].getPointAt(2 - u * 2); el.setMatrixAt(i, mm.makeTranslation(p.x, p.y - 0.002, p.z)); } el.instanceMatrix.needsUpdate = true;
    } };
  },
};
