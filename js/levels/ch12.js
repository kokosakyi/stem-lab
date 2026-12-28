// Chapter 12. Electrostatics
import { make, S, O, W, M, F, P, Q, D, X, Z, n, rad, round, rnd, pickOne, clamp, last } from '../make.js';
import { K, E0, QE, charges } from './elec.js';

const ROD = { poly: ['Polythene', 'wool', -1, '#e8ecee'], glass: ['Glass', 'silk', 1, '#bfe3dc'], perspex: ['Perspex', 'wool', 1, '#f2e2b0'], ebonite: ['Ebonite', 'fur', -1, '#1c1a1c'], metal: ['Brass, unrubbed', '–', 0, '#c89a3a'], x: ['Mystery', 'wool', 0, '#8a5a9a'] };
const sgn = b => b.p.rod === 'x' ? b.p.hid : ROD[b.p.rod][2];
const DIEL = { air: ['Air', 1, '#ffffff'], paper: ['Paper', 3.5, '#efe3c4'], glass: ['Glass', 6, '#a8d8d0'], x: ['Unknown', 0, '#b08ac0'] };
const plateC = (A, d, e) => E0 * e * A * 1e-4 / (d * 1e-3) * 1e12;   // cm², mm → pF

// two electrodes on carbon paper: strips 10 cm apart, or two round studs. x and y in cm from the left-hand electrode and the middle
const volt = (kind, x, y) => { if (kind === 'plates') return 10 * x / 10; const r1 = Math.max(0.4, Math.hypot(x, y)), r2 = Math.max(0.4, Math.hypot(x - 10, y)); return clamp(5 + 5 * Math.log(r1 / r2) / Math.log(9.6 / 0.4), 0, 10); };

export default [
make({
  id: 'rubbing', ch: 12, name: 'Charging by friction and induction', tag: 'Amber, rubbed with fur, picks up straw. The Greek for amber is elektron.',
  chalk: ['like charges repel', 'unlike charges attract', 'only electrons move'],
  p: { rod: 'poly' }, secret: () => ({ hid: pickOne([-1, 1]) }), T: 4, go: 'Rub it and bring it near', view: { at: [0, 0, 0.2], w: 1.1, h: 0.52, el: 15 }, ctl: [O('rod', 'Rod in your hand', Object.entries(ROD).map(([q, v]) => [q, v[0]]))],
  read: b => ({ rod: ROD[b.p.rod][0], cloth: ROD[b.p.rod][1], does: sgn(b) === -1 ? 'repels' : 'attracts', much: sgn(b) ? 'strongly' : 'weakly' }), cols: [['rod', 'rod'], ['cloth', 'rubbed with'], ['does', 'hanging rod'], ['much', '']], show: (b, r) => r ? [r.does, r.much] : ['–', 'the hanging rod'], sp: [0.42, -0.2, 0], sw: 0.24,
  scene(k, b) {
    k.stand([0, 0.12, 0], 0.46, 0.12, 0.44); const th = k.rope(0.001, 'string'); th.set([0, 0, 0.44], [0, 0, 0.2]); const hang = k.group([0, 0, 0.19]); k.cyl(0.011, 0.34, k.paint('#e8ecee', { roughness: 0.4 }), [0, 0, 0], 'x', hang); k.add(new k.THREE.TorusGeometry(0.014, 0.002, 6, 16).rotateY(Math.PI / 2), k.m('brass').clone(), [0, 0, 0], hang);
    const held = k.group(), body = k.cyl(0.011, 0.34, k.paint('#e8ecee', { roughness: 0.4 }), [0, 0, 0], 'y', held); const cloth = k.rbox(0.06, 0.07, 0.04, 'felt', [0, 0, 0], held), q = charges(k, 14), v3 = new k.THREE.Vector3(); let w = 0, a = 0;
    return (dt = 0) => {
      const t = b.running ? b.sim.time : b.s.fin ? 9 : 0, s = sgn(b), rub = t > 0 && t < 1.6 && b.p.rod !== 'metal', near = clamp((t - 1.7) / 0.9, 0, 1), c = ROD[b.p.rod]; k.colour(body, c[3]); cloth.visible = b.p.rod !== 'metal' && t < 1.7; cloth.position.y = rub ? Math.sin(t * 16) * 0.12 : -0.1;
      held.position.set(0.17, -0.36 + near * 0.13, 0.19); const f = near * (s === -1 ? 0.9 : s === 1 ? -0.55 : -0.28); w += (f - a) * 9 * dt - w * 1.6 * dt; a += w * dt * 3; hang.rotation.z = a; hang.updateMatrixWorld(); held.updateMatrixWorld();
      const list = []; for (let i = 0; i < 6; i++) { v3.set((i - 2.5) * 0.055, 0, 0.016).applyMatrix4(hang.matrixWorld); list.push([v3.x, v3.y, v3.z, -1]); }
      const amt = t > 1.6 ? 6 : Math.floor(t / 1.6 * 6); if (s) for (let i = 0; i < amt; i++) list.push([held.position.x, held.position.y + 0.14 - i * 0.05, 0.206, s]); else if (near > 0.5) for (let i = 0; i < 3; i++) { list.push([held.position.x + (i - 1) * 0.008, held.position.y + 0.165, 0.206, 1]); list.push([held.position.x + (i - 1) * 0.008, held.position.y - 0.15, 0.206, -1]); }
      q(list);
    };
  },
  steps: [
    W('A polythene rod rubbed with wool hangs from a thread. You rub a second polythene rod in the same way and bring it near. The hanging rod', ['comes towards it', 'swings away from it', 'does not stir'], 1, 'Two things treated alike must get the same kind of charge. So like charges repel.'),
    M('Bring each of four rubbed rods near: polythene, glass, Perspex and ebonite.', 'rod', 4, ['poly', 'glass', 'perspex', 'ebonite'].map(rod => ({ rod })), { where: r => ['Polythene', 'Glass', 'Perspex', 'Ebonite'].includes(r.rod), reveal: true }),
    Z('How many kinds of charge do you need to explain what you have seen?', ['One', 'Two', 'Four'], 1, 'Every rubbed thing behaves either like polythene or like glass. Franklin called glass’s kind positive and the other negative.', { hint: 'Sort the rods into groups that behave alike.' }),
    D('Now try a brass rod that has <i>not</i> been rubbed.', [{ rod: 'metal' }], { set: { rod: 'metal' }, lock: ['rod'], say: 'It attracts, weakly, though it has no charge at all. The hanging rod drives electrons to the far end of the brass. The near end is left positive, and it is nearer. This is <b>induction</b>.' }),
    Z('A rod attracts your charged polythene. Does that prove the rod is charged?', ['Yes', 'No. Only repulsion proves it'], 1, 'Neutral things are attracted as well. This is the most popular trap in the chapter.', { hint: 'What did the unrubbed brass do?' }),
    D('Rub the mystery rod and bring it near.', [{ rod: 'x' }], { set: { rod: 'x' }, lock: ['rod'] }),
    Z('It has certainly been charged by the wool. What sign is it?', ['Positive', 'Negative'], b => b.p.hid > 0 ? 0 : 1, 'The hanging rod is negative. Like repels, unlike attracts.', { hint: 'Did the negative hanging rod come or go?' }),
    Q('A rod carries a charge of −32 nC. How many extra electrons is that? Each has 1.6 × 10⁻¹⁹ C. Answer in units of 10¹¹.', 'N', '× 10¹¹', () => 2, () => '32 × 10⁻⁹ ÷ 1.6 × 10⁻¹⁹ = 2.0 × 10¹¹', 'Two hundred thousand million, and yet they weigh less than a million-millionth of a gram.'),
  ],
  lesson: [
    ['p', 'Thales of Miletus knew, about 600 BC, that rubbed amber draws bits of straw to itself. For two thousand years nobody did much about it. Then William Gilbert, doctor to Queen Elizabeth, found that glass, sulphur and many other things do the same. He called them <i>electrics</i>.'], ['h', 'Two kinds'], ['p', 'There are two kinds of charge. <b>Like charges repel. Unlike charges attract.</b> Protons carry the one and electrons the other. Ordinary matter has equal numbers of each.'], ['fig', 'force3', 'Two like charges push each other apart, equally hard.', {}],
    ['h', 'Rubbing'], ['p', 'When wool rubs polythene, some <b>electrons</b> leave the wool and cling to the polythene. The polythene is negative. The wool is left just as positive. No charge is made, only moved. This is the <b>conservation of charge</b>.'],
    ['tip', 'Only electrons move. Never write that “positive charges move to the glass”. Say that electrons leave the glass.'],
    ['h', 'Induction'], ['p', 'Bring a negative rod near a neutral metal. Its free electrons flee to the far side. The near side is left positive. Opposite charges are now the nearer, so attraction wins. In an insulator the charges only shift within each molecule, but the result is the same. That is how a comb lifts paper, and a balloon sticks to a wall.'],
    ['ex', 'How many electrons make up a charge of 1.0 coulomb?', '$1 ÷ 1.6 × 10^{−19} = 6.25 × 10^{18}$.'],
    ['deep', 'Why should wool give up electrons and polythene take them? People have made tables of which rubs which, the triboelectric series, for two centuries. And yet the full reason is still argued over. The oldest experiment in electricity is not quite understood.'],
  ],
  exam: [
    ['A polythene rod becomes negative on being rubbed because', ['protons leave it', 'electrons move on to it', 'electrons are created'], 1, 'Electrons come from the cloth.'],
    ['A charge of −8.0 × 10⁻¹⁹ C is how many extra electrons?', 5, '', '8.0 ÷ 1.6 = 5.'],
    ['A charged balloon sticks to a neutral wall because of', ['induction', 'gravity', 'magnetism'], 0, 'It shifts the charges in the wall.'],
    ['The only sure test that a body is charged is', ['attraction', 'repulsion', 'its weight'], 1, 'Neutral bodies are attracted too.'],
  ],
}),
make({
  id: 'electroscope', ch: 12, name: 'The electroscope', tag: 'A strip of gold leaf that tells you what is happening to electrons.',
  chalk: ['leaf rises: charged', 'finger = path to earth', 'induced charge is opposite'],
  p: { rod: 'poly', d: 30 }, T: 0, go: 'Note the leaf', view: { at: [0.06, 0, 0.27], w: 0.95, h: 0.6, el: 8 }, ctl: [O('rod', 'Rod', [['poly', 'Polythene (−)'], ['glass', 'Glass (+)']]), S('d', 'Rod to cap', 'cm', 2, 30, 2)], change: (b, q) => { b.s.held = null; return q === 'd'; },
  acts: [{ id: 'go', label: 'Note the leaf', run(b) { b.sound('click'); b.record(LEAF(b)); } }, { id: 'earth', label: 'Touch the cap with a finger', quiet: true, run(b) { b.flags.Q = round(-infl(b), 3); b.flags.touch = 1; b.sound('tick'); b.record({ ...LEAF(b), did: 'finger' }); } }, { id: 'share', label: 'Rub the rod on the cap', quiet: true, run(b) { b.flags.Q = b.p.rod === 'poly' ? -0.8 : 0.8; b.set('d', 30); b.sound('slide'); b.record({ ...LEAF(b), did: 'contact' }); } }],
  bot(b, t) { b.act(t._act || 'go'); }, read: b => LEAF(b), cols: [['did', 'last act'], ['rod', 'rod'], ['d', 'at / cm', 0], ['ang', 'leaf / °', 0]],
  scene(k, b) {
    k.box(0.16, 0.12, 0.012, 'walnut', [0, 0, 0.006]); const gl = k.cyl(0.085, 0.17, k.paint('#dff0f2', { transparent: true, opacity: 0.18, depthWrite: false, side: 2 }), [0, 0, 0.1]); gl.renderOrder = 3; k.cyl(0.088, 0.008, 'brass', [0, 0, 0.186]); k.cyl(0.02, 0.03, 'cork', [0, 0, 0.2]); k.cyl(0.004, 0.2, 'brass', [0, 0, 0.17]); k.cyl(0.04, 0.008, 'brass', [0, 0, 0.272]); k.box(0.014, 0.003, 0.075, 'brass', [0, 0, 0.1]);
    const leaf = k.group([0, -0.004, 0.135]); k.box(0.012, 0.0012, 0.07, 'gold', [0, 0, -0.035], leaf); const rod = k.group(), body = k.cyl(0.011, 0.3, k.paint('#e8ecee', { roughness: 0.4 }), [0, 0, 0], 'x', rod), fin = k.group([0.2, 0, 0.29]); k.stretch && 0; k.cyl(0.011, 0.11, k.paint('#d9a585', { roughness: 0.8 }), [0.055, 0, 0], 'x', fin); k.sph(0.011, k.paint('#d9a585', { roughness: 0.8 }), [0, 0, 0], fin); k.cyl(0.02, 0.07, 'felt', [0.13, 0, 0], 'x', fin); const q = charges(k, 16, 0.005); let a = 0, tf = 0;
    return (dt = 0) => {
      const s = b.p.rod === 'poly' ? -1 : 1, z = 0.29 + b.p.d / 100; k.colour(body, ROD[b.p.rod][3]); rod.position.set(-0.03, 0, z); if (b.flags.touch) { tf = 1; b.flags.touch = 0; } tf = Math.max(0, tf - dt * 0.7); fin.visible = tf > 0.02; fin.position.set(0.03 + (tf > 0.4 ? 0 : (0.4 - tf) * 0.5), 0, 0.287);
      const L = leafQ(b), ang = angle(L); a += (ang - a) * 0.12; leaf.rotation.y = -a * rad; const list = []; for (let i = 0; i < 6; i++) list.push([-0.12 + i * 0.045, -0.012, z, s]);
      const top = Math.round(clamp(((b.flags.Q || 0) - infl(b)) * 5, -5, 5)), low = Math.round(clamp(L * 5, -5, 5)); for (let i = 0; i < Math.abs(top); i++) list.push([(i - (Math.abs(top) - 1) / 2) * 0.014, -0.042, 0.272, Math.sign(top)]); for (let i = 0; i < Math.abs(low); i++) { const u = 0.012 + i * 0.012; list.push([-0.012, -0.004, 0.135 - u, Math.sign(low)]); list.push([Math.sin(a * rad) * u + 0.01, -0.008, 0.135 - Math.cos(a * rad) * u, Math.sign(low)]); } q(list);
    };
  },
  steps: [
    W('A charged rod comes near the cap of an electroscope but never touches it. The gold leaf', ['stays down, for nothing has passed over', 'rises'], 1, 'Nothing has passed over. But the electrons inside have been driven from the cap to the leaf, or the other way. The leaf and its stem are then alike, and repel.'),
    M('Bring the polythene rod down towards the cap and note the leaf at four heights.', 'd', 4, [30, 16, 8, 4].map(d => ({ d })), { gap: 3, where: r => r.rod === 'polythene', set: { rod: 'poly', d: 30 }, lock: ['rod'], enter: b => { b.flags.Q = 0; }, reveal: true }),
    D('Take the rod right away again, to 30 cm, and note the leaf.', [{ d: 30 }], { done: b => b.rows.length > b.flags.mark && last(b).d === 30 && last(b).ang < 6, set: { d: 4 }, enter: b => { b.flags.Q = 0; }, say: 'It falls. No charge was gained, only sorted.' }),
    D('Now charge it by <b>induction</b>. Bring the rod to 4 cm. Touch the cap with a finger for a moment. Then take the rod away to 30 cm and note the leaf.', [{ d: 4, _act: 'earth' }, { d: 30, _act: 'go' }], { set: { rod: 'poly', d: 30 }, lock: ['rod'], enter: b => { b.flags.Q = 0; }, done: b => b.rows.length > b.flags.mark && last(b).d === 30 && last(b).ang > 12 && b.flags.Q > 0, hint: 'Order matters: finger off first, rod away second. Here the finger lifts by itself.', say: 'The leaf stays up. The electroscope has a charge of its own, and the rod has lost none.' }),
    Z('The rod was negative. What charge has it left on the electroscope?', ['Negative', 'Positive'], 1, 'While the rod was near, electrons escaped through your finger to the earth. They were not allowed back.', { hint: 'Look at the little signs on the cap. Which particles moved, and where?' }),
    D('Prove it. Bring the <i>glass</i> rod, which is positive, down to 6 cm and note the leaf.', [{ rod: 'glass', d: 6 }], { done: b => b.rows.length > b.flags.mark && last(b).rod === 'glass' && last(b).d <= 8, set: { rod: 'glass', d: 30 }, lock: ['rod'], say: 'It rises further. More rising means the same sign as the electroscope. A charge of the other sign would make it fall at first.' }),
    D('Last, charge by contact. Rub the polythene rod on the cap itself.', [{ rod: 'poly', _act: 'share' }], { set: { rod: 'poly', d: 10 }, lock: ['rod'], done: b => last(b)?.did === 'contact' && b.rows.length > b.flags.mark, say: 'Contact gives the <i>same</i> sign as the rod. Induction gives the <i>opposite</i>. Learn that sentence.' }),
  ],
  lesson: [
    ['p', 'In 1787 the Reverend Abraham Bennet hung two strips of gold leaf in a glass jar. Gold leaf is so thin that a breath destroys it, and so light that a few million electrons will lift it. For a hundred years it was the best detector of charge in the world. With one, the Curies found radium.'], ['h', 'How it works'], ['p', 'The cap, the stem and the leaf are one piece of metal, held in an insulating plug. If charge reaches the leaf and the stem, they have the same sign, and the leaf is pushed out.'], ['h', 'Charging by induction'], ['p', '1. Hold a negative rod near the cap. Electrons are driven down.<br>2. Touch the cap. Electrons escape through you to the earth.<br>3. Take away the finger. <br>4. Take away the rod. The electroscope is short of electrons: it is <b>positive</b>.'],
    ['tip', 'The finger must go <b>before</b> the rod. If the rod goes first, the electrons come straight back up your finger. This order is asked for again and again.'],
    ['h', 'What else it can do'], ['p', 'To test an unknown charge, bring it near a charged electroscope. If the leaf rises further, the signs are the same. To test an insulator, touch the cap with it. Copper lets the charge go at once. Damp wood lets it go slowly. Dry plastic does not let it go at all.'],
    ['ex', 'A flame held near a charged electroscope makes the leaf fall. Why?', 'The flame is full of ions. Ions of the opposite sign are drawn to the cap and neutralise it.'],
    ['fig', 'atom', 'Radiation tears electrons from atoms of the air. The air conducts, and the leaf falls.', {}],
    ['deep', 'In 1912 Victor Hess took electroscopes up in a balloon, expecting the leaks to stop as he left the radioactive earth behind. Above two kilometres they grew <i>faster</i>. Something was raining in from space. He had found cosmic rays, with gold leaf in a jar.'],
  ],
  exam: [
    ['A positive rod is used to charge an electroscope by induction. The electroscope becomes', ['positive', 'negative', 'neutral'], 1, 'Induction gives the opposite sign.'],
    ['In charging by induction, which must be removed first?', ['The rod', 'The earth connection', 'Either'], 1, 'Else the charge flows back.'],
    ['A negative electroscope’s leaf falls a little when a body is brought near. The body', ['is certainly negative', 'may be positive or neutral', 'is certainly neutral'], 1, 'Both draw electrons back up to the cap.'],
    ['The leaf of a charged electroscope is up because', ['like charges repel', 'air pushes it', 'gold is magnetic'], 0, 'The leaf and the stem have the same sign.'],
  ],
}),
make({
  id: 'coulomb', ch: 12, name: 'Coulomb’s law', tag: 'The force that holds every atom together, measured on a balance.',
  chalk: ['F = k q₁q₂ / r²', 'k = 8.99 × 10⁹', 'same shape as gravity'],
  p: { q: 60, r: 8 }, secret: () => ({ hid: rnd(30, 95, 1) }), T: 0, go: 'Read the balance', view: { at: [0, 0, 0.2], w: 1.05, h: 0.5, el: 10 }, ctl: [S('r', 'Between centres', 'cm', 4, 20, 1), S('q', 'Upper ball', 'nC', 20, 100, 10)],
  read: b => { const u = !!b.flags.unk, q = u ? b.p.hid : b.p.q, F = K * q * 60 * 1e-18 / (b.p.r / 100) ** 2 * 1000; return { q: u ? '?' : b.p.q, r: b.p.r, F: n(F, 0.004 * F + 0.004, 2) }; }, cols: [['q', 'q / nC', 0], ['r', 'r / cm', 0], ['F', 'F / mN', 2]], show: (b, r) => [r.F.toFixed(2), 'millinewtons'], sp: [0.4, -0.18, 0],
  scene(k, b) {
    const bal = k.balance([0, 0, 0]), z0 = 0.15; k.cyl(0.006, 0.08, 'glass', [0, 0, 0.1]); const low = k.sph(0.017, k.paint('#d8dde2', { metalness: 0.9, roughness: 0.2 }), [0, 0, z0]); k.stand([0.16, 0.1, 0], 0.5, 0, 0.4); const rod = k.cyl(0.006, 0.2, 'glass', [0, 0, 0]), up = k.sph(0.017, k.paint('#d8dde2', { metalness: 0.9, roughness: 0.2 })), arm = k.rope(0.005, 'brass'), f1 = k.arrow('#a6231c'), f2 = k.arrow('#a6231c'), q = charges(k, 20, 0.004), sc = k.ruler(0.3, 0.03, [-0.07, 0.03, z0], 'z'); let z = 0.25;
    return () => { const u = b.flags.unk, Q1 = u ? b.p.hid : b.p.q; z += (z0 + b.p.r / 100 - z) * 0.2; up.position.set(0, 0, z); rod.position.set(0, 0, z + 0.115); arm.set([0, 0, z + 0.2], [0.16, 0.1, z + 0.2]); const F = K * Q1 * 60 * 1e-18 / (b.p.r / 100) ** 2 * 1000, L = clamp(Math.sqrt(F) * 0.028, 0.012, 0.13); f1.set([0.03, 0, z], [0, 0, L]); f2.set([0.03, 0, z0], [0, 0, -L]); const list = [], ring = (zz, m) => { for (let i = 0; i < m; i++) { const a = i * 2.4; list.push([Math.cos(a) * 0.012, -0.018, zz + Math.sin(a) * 0.012, 1]); } }; ring(z0, 5); ring(z, clamp(Math.round(Q1 / 12), 2, 9)); q(list); bal.set((F / 9.81).toFixed(3) + ' g'); };
  },
  steps: [
    W('Two charged balls repel with a certain force at 5 cm. You move them to 10 cm. The force is now', ['a half', 'a quarter', 'the same'], 1, 'The same law as for light and for gravity. Coulomb found it in 1785 with a fibre so fine that it felt the weight of a hundred-millionth of a gram.'),
    M('Both balls have 60 nC. The lower sits on a balance, and the push shows as extra weight. Take six readings at different distances.', 'r', 6, [4, 5, 7, 10, 14, 20].map(r => ({ r })), { where: r => r.q === 60, set: { q: 60 }, lock: ['q'], reveal: true }),
    F('Plot the force against 1/r².', ['1/r² / m⁻²', r => 1e4 / r.r ** 2], ['F / mN', r => r.F], true, 'mN m²', { where: r => r.q === 60 }),
    Q('The gradient is k q₁q₂, where q₁q₂ = (60 × 10⁻⁹)² = 3.6 × 10⁻¹⁵ C². Find k, in units of 10⁹ N m² C⁻².', 'k', '× 10⁹', b => b.fit.m / 3.6 * 1000, b => `k = ${b.fit.m.toFixed(5)} × 10⁻³ ÷ 3.6 × 10⁻¹⁵ = ${(b.fit.m / 3.6 * 1000).toFixed(2)} × 10⁹`, 'The accepted value is 8.99 × 10⁹.', { truth: 8.99, tt: 0.15 }),
    M('Keep the distance at 6 cm and change the charge on the upper ball. Four readings.', 'q', 4, [20, 40, 70, 100].map(q => ({ q })), { where: r => r.r === 6 && r.q !== '?', set: { r: 6 }, lock: ['r'], say: 'In direct proportion. Twice the charge, twice the force.' }),
    D('The upper ball is given a new charge, and nobody noted it. Read the force at 5 cm.', [{}], { set: { r: 5 }, lock: ['r', 'q'], enter: b => { b.flags.unk = 1; b.rebuild(); }, done: b => last(b)?.q === '?' }),
    Q('How much charge is on it, in nC? q = F r² ÷ (k × 60 × 10⁻⁹).', 'q', 'nC', b => last(b).F * 1e-3 * 0.0025 / (8.99e9 * 60e-9) * 1e9, b => `q = ${last(b).F} × 10⁻³ × 0.050² ÷ (8.99 × 10⁹ × 60 × 10⁻⁹) = ${(last(b).F * 1e-3 * 0.0025 / 539.4 * 1e9).toFixed(1)} × 10⁻⁹ C`, '', { truth: b => b.p.hid, tt: 1.5 }),
  ],
  lesson: [
    ['p', 'Charles Coulomb was an engineer of fortresses who retired early because of his health and took up twisting threads. He found that the twist of a fine wire measures tiny forces exactly. In 1785 he hung a charged ball on such a wire and brought another near.'], ['h', 'The law'], ['eq', 'F = \\frac{kq_{1}q_{2}}{r^{2}}     k = 8.99 × 10^{9}\\t{ N m}^{2}\\t{ C}^{−2}'], ['p', 'The distance is between centres. A positive answer means repulsion. By Newton’s third law each ball feels the same force, however unequal their charges.'], ['fig', 'force3', 'Equal and opposite, whatever the charges.', {}],
    ['ex', 'Two charges of 2.0 µC are 30 cm apart. Find the force.', '$F = 8.99 × 10^{9} × (2.0 × 10^{−6})^{2} ÷ 0.30^{2} = 0.40$ N.'],
    ['tip', 'Change µC to 10⁻⁶ C and cm to m <b>before</b> you do anything else. And do not forget to square r.'],
    ['h', 'Against gravity'], ['p', 'It has the same form as Newton’s law of gravitation. But look at the sizes. Between an electron and a proton the electric force is about $10^{39}$ times the stronger. You do not notice it because matter is so nicely balanced between plus and minus. If you and a friend at arm’s length had each 1% more electrons than protons, the push would lift a weight equal to the whole Earth.'],
    ['h', 'Fields'], ['p', 'It is often easier to say that a charge fills the space around it with a <b>field</b>, and the field pushes on others:'], ['eq', 'E = \\frac{F}{q} = \\frac{kQ}{r^{2}}'],
    ['deep', 'Is the power exactly 2? If it were 2.0001, there would be a small field inside a charged hollow metal box. Cavendish looked for it and found none. Modern tests put the difference below one part in 10¹⁶. If the photon had any mass at all, this law would fail.'],
  ],
  exam: [
    ['Two charges repel with 0.90 N. The distance is made three times as large. What is the force, in N?', 0.1, 'N', '0.90 ÷ 9 = 0.10 N.'],
    ['Charges of 3.0 µC and 4.0 µC are 0.60 m apart. What is the force, in N?', 0.3, 'N', '8.99 × 10⁹ × 12 × 10⁻¹² ÷ 0.36 = 0.30 N.'],
    ['Both charges are doubled and the distance is doubled. The force is', ['the same', 'twice as large', 'four times as large'], 0, '2 × 2 ÷ 2² = 1.'],
    ['A large charge Q repels a small charge q. The force on Q is', ['larger than on q', 'the same size as on q', 'zero'], 1, 'Newton’s third law.'],
  ],
}),
make({
  id: 'fieldmap', ch: 12, name: 'Mapping electric fields', tag: 'Draw the contour map of an invisible hill.',
  chalk: ['E = ΔV / Δx', 'field runs downhill', 'lines cross at 90°'],
  p: { el: 'plates', x: 2, y: 0 }, T: 0, go: 'Press the probe', snd: 'pencil', view: { at: [0, 0.02, 0.03], w: 1.0, h: 0.5, el: 52, az: 0 }, ctl: [O('el', 'Electrodes', [['plates', 'Two bars'], ['studs', 'Two studs']]), S('x', 'Across', 'cm', 0, 10, 0.5, 1), S('y', 'Up and down', 'cm', -4, 4, 0.5, 1)], change: (b, q) => { b.s.held = null; return q !== 'el'; },
  read: b => ({ el: b.p.el === 'plates' ? 'bars' : 'studs', x: b.p.x, y: b.p.y, V: clamp(n(volt(b.p.el, b.p.x, b.p.y), 0.015, 2), 0, 10) }), cols: [['el', 'with'], ['x', 'x / cm', 1], ['y', 'y / cm', 1], ['V', 'V / volts', 2]], show: (b, r) => [r.V.toFixed(2), 'volts'], sp: [0.4, -0.14, 0],
  scene(k, b) {
    const U = 0.036, pan = k.panel([0, 0.02, 0.004], 0.46, 0.4, { flat: 1, px: 920 }), P0 = [-0.18, 0.02], hand = k.group(), M2 = k.group(); k.cyl(0.004, 0.15, 'red', [0, 0, 0.085], 'z', hand); k.add(new k.THREE.ConeGeometry(0.004, 0.02, 12).rotateX(-Math.PI / 2), k.m('steel').clone(), [0, 0, 0.01], hand); hand.rotation.x = 0.3;
    const bars = [0, 10].map(x => k.box(0.012, 0.34, 0.012, x ? 'red' : 'black', [P0[0] + x * U, P0[1], 0.014])), studs = [0, 10].map(x => k.cyl(0.0144, 0.02, x ? 'red' : 'black', [P0[0] + x * U, P0[1], 0.016])); k.battery([-0.12, 0.29, 0], 3); k.wire([[-0.16, 0.29, 0.02], [-0.24, 0.25, 0.01], [-0.23, 0.05, 0.02], [P0[0], P0[1], 0.026]], 'black', 0.003); k.wire([[0.12, 0.29, 0.02], [0.27, 0.25, 0.01], [0.25, 0.05, 0.02], [P0[0] + 10 * U, P0[1], 0.026]], 'red', 0.003);
    return () => {
      const p = b.p, pl = p.el === 'plates'; bars.forEach(o => { o.visible = pl; }); studs.forEach(o => { o.visible = !pl; }); hand.position.set(P0[0] + p.x * U, P0[1] + p.y * U, 0.008); const rows = b.rows.filter(r => (r.el === 'bars') === pl), full = !pl && b.flags.map;
      pan.draw(p.el + rows.length + full, (c, w, H) => { c.fillStyle = '#e4dcc4'; c.fillRect(0, 0, w, H); const u = w * U / 0.46, X = x => w / 2 + (x - 5) * u, Y = y => H / 2 - y * u; c.strokeStyle = 'rgba(60,40,20,.16)'; c.lineWidth = 1.5; for (let i = -1; i <= 11; i++) { c.beginPath(); c.moveTo(X(i), 0); c.lineTo(X(i), H); c.stroke(); } for (let i = -5; i <= 5; i++) { c.beginPath(); c.moveTo(0, Y(i)); c.lineTo(w, Y(i)); c.stroke(); }
        if (full) { c.strokeStyle = '#2f62b5'; c.lineWidth = 3; for (let v = 2; v <= 8; v++) { const g = Math.exp((v - 5) / 5 * Math.log(24)), pts = []; for (let i = 0; i <= 60; i++) { if (v === 5) { pts.push([5, -6 + i / 5]); continue; } const ce = 10 * g * g / (g * g - 1), R = 10 * g / Math.abs(g * g - 1), a = i / 30 * Math.PI; pts.push([ce + R * Math.cos(a), R * Math.sin(a)]); } c.beginPath(); pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](X(x), Y(y))); c.stroke(); } c.strokeStyle = '#a6231c'; for (let i = -3; i <= 3; i++) { const h = Math.tan(i * 0.42) || 0; c.beginPath(); if (!i) { c.moveTo(X(0), Y(0)); c.lineTo(X(10), Y(0)); } else { const cy = (h * h - 1) / (2 * h) * 5 , R = Math.hypot(5, cy), a0 = Math.atan2(-cy, -5), a1 = Math.atan2(-cy, 5); for (let j = 0; j <= 40; j++) { let d = a1 - a0; if (h > 0) { while (d > 0) d -= 2 * Math.PI; } else while (d < 0) d += 2 * Math.PI; const a = a0 + d * j / 40; c[j ? 'lineTo' : 'moveTo'](X(5 + R * Math.cos(a)), Y(cy + R * Math.sin(a))); } } c.stroke(); } }
        rows.forEach(r => { c.fillStyle = `hsl(${220 - r.V * 21} 75% 40%)`; c.beginPath(); c.arc(X(r.x), Y(r.y), 8, 0, 7); c.fill(); k.text(c, r.V.toFixed(1), X(r.x), Y(r.y) - 14, 26); }); });
    };
  },
  steps: [
    W('Two metal bars on carbon paper, 10 cm apart, are joined to 0 and 10 volts. You touch the paper exactly half-way. The voltmeter reads', ['0 V, for nothing is there', '5 V', '10 V'], 1, 'The potential falls evenly from bar to bar, like the ground on an even slope.'),
    M('Read the voltage at six places along the middle line, y = 0.', 'x', 6, [0, 2, 4, 6, 8, 10].map(x => ({ x })), { where: r => r.el === 'bars' && r.y === 0, set: { el: 'plates', y: 0 }, lock: ['el', 'y'], reveal: true }),
    F('Plot the potential against the distance.', ['x / cm', r => r.x], ['V / volts', r => r.V], true, 'V cm⁻¹', { where: r => r.el === 'bars' && r.y === 0, say: 'The gradient is the <b>field strength</b>. A straight line means a uniform field.' }),
    Q('What is the field in volts per <i>metre</i>?', 'E', 'V m⁻¹', b => b.fit.m * 100, b => `${b.fit.m.toFixed(3)} V per cm × 100 = ${(b.fit.m * 100).toFixed(0)} V m⁻¹`, 'And that is the same as newtons per coulomb.', { truth: 100, tt: 2 }),
    M('Change to the two studs. Find three points, at different heights, where the voltage is 5.0 V.', 'y', 3, [{ x: 5, y: 0 }, { x: 5, y: 2 }, { x: 5, y: -3 }], { where: r => r.el === 'studs' && Math.abs(r.V - 5) < 0.12, set: { el: 'studs', x: 3, y: 0 }, lock: ['el'], hint: 'By symmetry, they lie half-way between the studs.', say: 'They make a line of equal potential, an <b>equipotential</b>. A charge could walk along it for nothing.' }),
    X('Now find a point <i>above</i> the middle line, with y at least 2.0 cm, where the voltage is between 3.4 and 3.9 V.', [{ x: 2.5, y: 2.5 }, { x: 2.5, y: 2 }, { x: 3, y: 2.5 }, { x: 2, y: 2 }], (r, b) => { const ok = r.el === 'studs' && r.y >= 2 && r.V >= 3.4 && r.V <= 3.9; if (ok) b.flags.map = 1; return ok; }, r => r.y < 2 ? 'Go at least 2 cm above the middle.' : `${r.V} V there. ${r.V < 3.4 ? 'Move away from the black stud.' : 'Move nearer to the black stud.'}`, 'The whole map is now drawn for you: equipotentials in blue, field lines in red.', { set: { el: 'studs', x: 5, y: 2 }, lock: ['el'] }),
    Z('Look at the finished map. Where red lines meet blue ones, they cross', ['at any angle', 'always at right angles'], 1, 'The field points straight down the steepest slope, and the steepest way is always square to the contour. It is so on every hill.', { hint: 'Look closely at any crossing.' }),
    Q('An electron, 1.6 × 10⁻¹⁹ C, sits between the bars where E = 100 V m⁻¹. What force does it feel, in units of 10⁻¹⁷ N?', 'F', '× 10⁻¹⁷ N', () => 1.6, () => 'F = qE = 1.6 × 10⁻¹⁹ × 100 = 1.6 × 10⁻¹⁷ N', 'That is 10¹² times its weight.'),
  ],
  lesson: [
    ['p', 'Michael Faraday had almost no mathematics. So he thought in pictures. He saw space full of lines, running from charge to charge, pulling like stretched rubber and pushing one another aside. The mathematicians smiled. Then Maxwell put the pictures into equations, and out came light.'], ['h', 'The field'], ['p', 'The <b>electric field strength</b> at a point is the force on each coulomb put there.'], ['eq', 'E = \\frac{F}{q}'], ['p', 'Field lines show the way a <i>positive</i> charge would be pushed: away from plus, towards minus. Where they crowd, the field is strong. They never cross.'], ['fig', 'field', 'The field between parallel plates is uniform.', { k: 'plates' }],
    ['h', 'The potential'], ['p', 'The <b>potential</b> is the energy per coulomb. It is a height, and the field is the slope.'], ['eq', 'V = \\frac{W}{q}     E = \\frac{ΔV}{Δx}'], ['p', 'Points at one potential make an <b>equipotential</b>, like a contour on a map. Along it no work is done. Therefore the field must be square to it.'],
    ['ex', 'Plates 5.0 mm apart are joined to 2000 V. Find the field, and the force on an electron.', '$E = 2000 ÷ 0.0050 = 4.0 × 10^{5}$ V/m. $F = 1.6 × 10^{−19} × 4.0 × 10^{5} = 6.4 × 10^{−14}$ N.'],
    ['fig', 'field', 'Two studs, one positive and one negative.', { k: 'point' }],
    ['tip', 'When you draw field lines: arrows from + to −, meeting every surface at right angles, never touching each other. Three marks for thirty seconds.'],
    ['deep', 'Your heart is a pair of moving charges, and there is a field map on your skin, a thousandth of a volt from hill to valley, that changes with every beat. A doctor’s electrocardiogram is twelve voltmeters doing what you have done here.'],
  ],
  exam: [
    ['Plates 4.0 cm apart have 200 V between them. What is the field, in V m⁻¹?', 5000, 'V m⁻¹', '200 ÷ 0.040 = 5000 V m⁻¹.'],
    ['Work done in moving a charge along an equipotential is', ['zero', 'qV', 'greatest'], 0, 'There is no change of potential.'],
    ['Electric field lines point', ['from negative to positive', 'from positive to negative', 'along equipotentials'], 1, 'The way a positive charge is pushed.'],
    ['How much work moves 3.0 µC through 50 V, in µJ?', 150, 'µJ', 'W = qV = 3.0 × 50 = 150 µJ.'],
  ],
}),
make({
  id: 'vandegraaff', ch: 12, name: 'The Van de Graaff generator', tag: 'Two hundred thousand volts, and your hair stands on end.',
  chalk: ['V = kQ / R', 'air breaks at 30 kV per cm', 'V = 30 000 × gap'],
  p: { gap: 4, R: 15 }, secret: () => ({ I: rnd(0.8, 1.6, 0.05) }), T: b => 4 * Math.PI * E0 * b.p.R / 100 * 3e4 * b.p.gap / (b.p.I * 1e-6) + 0.6, go: 'Run the belt', done: null, speeds: [0.25, 1], view: { at: [0.02, 0, 0.3], w: 1.15, h: 0.72, el: 8 }, ctl: [S('gap', 'Spark gap', 'cm', 1, 10, 1), O('R', 'Radius of the dome', [[10, '10 cm'], [15, '15 cm']])],
  tick(b) { const t0 = 4 * Math.PI * E0 * b.p.R / 100 * 3e4 * b.p.gap / (b.p.I * 1e-6); b.s.t0 = t0; if (!b.s.hit && b.sim.time >= t0) { b.s.hit = 1; b.sound('clack', 1); b.sound('thud', 0.5); } },
  read: b => ({ R: b.p.R, gap: b.p.gap, V: b.p.gap * 30, t: n(b.s.t0, 0.02, 2) }), cols: [['R', 'R / cm', 0], ['gap', 'gap / cm', 0], ['V', 'V / kV', 0], ['t', 'time to spark / s', 2]], show: (b, r) => r ? [r.t.toFixed(2), 'seconds'] : [b.running ? Math.min(b.sim.time, b.s.t0 || 99).toFixed(1) : '0.0', 'seconds'], sp: [0.42, -0.2, 0],
  scene(k, b) {
    const x = -0.08, z = 0.42; k.cyl(0.07, 0.03, 'walnut', [x, 0, 0.015]); k.cyl(0.03, 0.34, k.paint('#e9d9b0', { transparent: true, opacity: 0.45 }), [x, 0, 0.18]); const belt = [-1, 1].map(() => k.box(0.004, 0.03, 0.34, 'felt', [x, 0, 0.18])); belt.forEach((o, i) => { o.position.x = x + (i ? 0.016 : -0.016); }); const dome = k.sph(1, k.paint('#dfe4e8', { metalness: 0.95, roughness: 0.14 }), [x, 0, z]), ball = k.sph(0.035, k.paint('#dfe4e8', { metalness: 0.95, roughness: 0.14 })), post = k.rope(0.006, 'brass'); k.wire([[0.42, 0, 0.02], [0.4, 0.1, 0.01], [0.1, 0.1, 0.01], [x + 0.05, 0.02, 0.02]], 'green', 0.004);
    const hair = Array.from({ length: 26 }, () => k.line(7, '#efe3c4')), up = charges(k, 14, 0.005), bolt = Array.from({ length: 3 }, () => k.line(14, '#cfe0ff')), glow = k.sph(0.05, k.paint('#cfe0ff', { transparent: true, opacity: 0.5, emissive: '#cfe0ff', emissiveIntensity: 2, depthWrite: false })); let tt = 0, fl = 0;
    return (dt = 0) => {
      tt += dt; const R = b.p.R / 200 + 0.03, t = b.running || b.s.fin ? b.sim.time : 0, t0 = b.s.t0 || 1e9, V = t < t0 ? clamp(t / t0, 0, 1) : 0, lev = V * b.p.gap / 10, gx = x + R + b.p.gap / 100; dome.scale.setScalar(R); ball.position.set(gx + 0.035, 0, z); post.set([gx + 0.035, 0, z], [0.42, 0, 0.02]);
      hair.forEach((h, i) => { const a = (i / 26) * 2 * Math.PI, el = 0.75 + 0.25 * (i % 3), ox = Math.cos(a) * Math.cos(el), oy = Math.sin(a) * Math.cos(el), oz = Math.sin(el), s = clamp(lev * 2.2, 0, 1); h.set(u => { const L = u * 0.075, dr = (1 - s) * L * u * 9; return [x + ox * (R + L * (0.35 + 0.65 * s)) + Math.sin(tt * 9 + i) * 0.002 * u * s, oy * (R + L * (0.35 + 0.65 * s)), z + oz * (R + L * s) - dr * 0.12]; }); });
      const list = []; if (b.running && !b.s.hit) for (let i = 0; i < 4; i++) list.push([x + 0.016, -0.02, 0.03 + ((tt * 0.4 + i / 4) % 1) * 0.3, 1]); for (let i = 0; i < Math.round(lev * 10); i++) { const a = i * 2.4, r = R * 0.75 * Math.sqrt((i + 0.5) / 10); list.push([x + Math.cos(a) * r, -Math.sqrt(R * R - r * r) - 0.004, z + Math.sin(a) * r, 1]); } up(list);
      if (b.s.hit && t - t0 < 0.03) fl = 1; fl = Math.max(0, fl - dt * 2.4); bolt.forEach((l, j) => { l.mesh.visible = fl > 0.05; if (fl > 0.05) l.set(u => [x + R + (gx - x - R) * u, 0, z + (u > 0 && u < 1 ? Math.sin(u * 23 + j * 2 + Math.floor(tt * 30)) * 0.006 : 0)]); }); glow.visible = fl > 0.05; glow.position.set((x + R + gx) / 2, 0, z); glow.scale.set(b.p.gap / 8 + 0.2, 0.3, 0.3); glow.material.opacity = fl * 0.6;
    };
  },
  steps: [
    W('The air breaks down and a spark jumps when the field reaches 30 000 volts for each centimetre. If the gap is twice as wide, the spark comes', ['at the same moment', 'after twice the time', 'never'], 1, 'The belt brings charge at a steady rate, so the voltage climbs steadily. Twice the gap needs twice the voltage.'),
    M('With the 15 cm dome, run the belt for five different gaps and time the wait for the spark.', 'gap', 5, [1, 3, 5, 7, 10].map(gap => ({ gap })), { where: r => r.R === 15, set: { R: 15 }, lock: ['R'], reveal: true }),
    F('Plot the voltage against the time.', ['t / s', r => r.t], ['V / kV', r => r.V], true, 'kV s⁻¹', { where: r => r.R === 15 }),
    Q('The dome holds charge Q = V R ÷ k. For R = 0.15 m that is 1.67 × 10⁻¹¹ C for each volt. What current does the belt carry, in microamperes?', 'I', 'µA', b => b.fit.m * 0.01669, b => `I = 1.67 × 10⁻¹¹ × ${b.fit.m.toFixed(1)} × 10³ V s⁻¹ = ${(b.fit.m * 0.01669).toFixed(2)} × 10⁻⁶ A`, 'About a millionth of an ampere. That is why the machine frightens but does not kill.', { truth: b => b.p.I, tt: 0.04 }),
    D('Now the smaller dome, with a gap of 5 cm.', [{}], { set: { R: 10, gap: 5 }, lock: ['R', 'gap'], say: 'It sparks sooner. A small dome needs less charge to reach the same voltage.' }),
    Q('How much energy is in a spark from the 15 cm dome at 300 kV? The charge is 5.0 µC, and W = ½QV. Answer in joules.', 'W', 'J', () => 0.75, () => '½ × 5.0 × 10⁻⁶ × 300 000 = 0.75 J', 'As much as an apple falling 75 cm. You would feel it.'),
    Z('Why must the dome be round and smooth?', ['It looks better', 'Charge crowds on points, and leaks away there', 'To hold the belt'], 1, 'At a sharp point the field is so strong that the air conducts. A lightning rod uses this on purpose.', { hint: 'Where are the charges packed closest on a pear-shaped body?' }),
  ],
  lesson: [
    ['p', 'In 1929 Robert Van de Graaff, a young engineer from Alabama, built a machine out of a silk ribbon, a small motor and a tin can. It gave 80 000 volts. He soon had one with domes four metres wide in an airship hangar, that sent sparks to the walls.'], ['h', 'How it works'], ['p', 'A belt runs over a roller and is charged by rubbing. It carries the charge up inside a hollow metal dome. There a comb of points takes it off. And here is the trick: charge on a hollow conductor goes at once to the <b>outside</b>. So inside there is never any field to stop more from arriving.'], ['eq', 'V = \\frac{kQ}{R}'],
    ['ex', 'A dome of radius 0.15 m holds 3.0 µC. What is its potential?', '$V = 8.99 × 10^{9} × 3.0 × 10^{−6} ÷ 0.15 = 1.8 × 10^{5}$ V.'],
    ['h', 'Sparks'], ['p', 'In a strong field the few free ions in air are driven so hard that they knock electrons from the molecules they meet, and these knock off more. In a millionth of a second there is an avalanche. In dry air it begins at about $3 × 10^{6}$ V/m, or 30 kV per centimetre. So the length of a spark tells the voltage.'],
    ['fig', 'field', 'The field of a charged ball points straight outward.', { k: 'point' }],
    ['tip', 'Why does hair stand on end? Each hair gets the <b>same sign</b> of charge, so hairs repel one another, and the head. Two sentences, two marks.'],
    ['tip', 'High voltage is not itself the danger. What harms you is the current and the charge that flows. Here both are tiny. The mains, at only 230 V, can give a million times as much current.'],
    ['deep', 'Thunderclouds are Van de Graaff machines with falling ice for a belt. A cloud a kilometre up reaches a hundred million volts. The stroke carries 30 000 amperes, and heats a path as thick as your thumb to five times the temperature of the surface of the Sun. The thunder is that air, getting out of the way.'],
  ],
  exam: [
    ['Air breaks down at 3.0 × 10⁶ V m⁻¹. A spark jumps 2.0 cm. What was the voltage, in kV?', 60, 'kV', '3.0 × 10⁶ × 0.020 = 60 000 V = 60 kV.'],
    ['Charge placed on a hollow metal sphere is found', ['on its outer surface', 'at its centre', 'spread through the metal'], 0, 'Like charges get as far apart as they can.'],
    ['A dome gains 4.0 µC in 5.0 s. What is the current, in µA?', 0.8, 'µA', '4.0 ÷ 5.0 = 0.80 µA.'],
    ['A lightning conductor has a sharp point because', ['charge leaks easily from a point', 'it is easier to make', 'it attracts rain'], 0, 'The field is greatest there.'],
  ],
}),
make({
  id: 'capacitance', ch: 12, name: 'Capacitance', tag: 'Two metal plates and nothing between them can hold electricity.',
  chalk: ['C = Q / V', 'C = ε₀εᵣA / d', 'closer plates: more charge'],
  p: { A: 400, d: 2, m: 'air' }, secret: () => ({ hid: rnd(2.2, 7.5, 0.1) }), T: 0, go: 'Read the capacitance', view: { at: [0.1, 0, 0.17], w: 0.9, h: 0.42, el: 14, az: -26 }, ctl: [S('A', 'Area of overlap', 'cm²', 100, 900, 100), S('d', 'Gap', 'mm', 1, 10, 0.5, 1), O('m', 'Between them', Object.entries(DIEL).map(([q, v]) => [q, v[0]]))],
  read: b => { const C = plateC(b.p.A, b.p.d, b.p.m === 'x' ? b.p.hid : DIEL[b.p.m][1]); return { m: DIEL[b.p.m][0], A: b.p.A, d: b.p.d, C: n(C, 0.004 * C + 0.2, C < 1000 ? 1 : 0) }; }, cols: [['m', 'filling'], ['A', 'A / cm²', 0], ['d', 'd / mm', 1], ['C', 'C / pF', 1]], show: (b, r) => [r.C.toFixed(r.C < 1000 ? 1 : 0), 'picofarads'], sp: [0.42, -0.18, 0],
  scene(k, b) {
    const P1 = k.box(0.004, 1, 1, 'alu'), P2 = k.box(0.004, 1, 1, 'alu'), die = k.box(1, 1, 1, k.paint('#ffffff', { transparent: true, opacity: 0.55 })), f = [k.group(), k.group()]; f.forEach(g => { k.cyl(0.006, 0.06, 'glass', [0, 0, 0.03], 'z', g); k.box(0.05, 0.12, 0.012, 'walnut', [0, 0, 0.006], g); }); const w = [k.rope(0.003, 'red'), k.rope(0.003, 'black')], q = charges(k, 40, 0.0045); k.box(0.16, 0.1, 0.05, 'iron', [0.0, 0.33, 0.025]);
    return () => { const s = Math.sqrt(b.p.A) / 100 * 0.95, g = b.p.d * 0.007 + 0.004, z = 0.06 + s / 2, c = DIEL[b.p.m]; [P1, P2].forEach((p, i) => { p.scale.set(1, s, s); p.position.set((i ? 1 : -1) * (g / 2 + 0.002), 0, z); f[i].position.x = p.position.x + (i ? 0.012 : -0.012); w[i].set([p.position.x, s / 2, z], [(i ? 1 : -1) * 0.04, 0.29, 0.05]); }); die.visible = b.p.m !== 'air'; die.scale.set(g, s * 0.98, s * 0.98); die.position.set(0, 0, z); k.colour(die, c[2]); const N = clamp(Math.round(Math.sqrt(plateC(b.p.A, b.p.d, b.p.m === 'x' ? b.p.hid : c[1])) * 0.55), 2, 38), list = []; for (let i = 0; i < N; i++) { const u = ((i * 0.618) % 1 - 0.5) * s * 0.9, v = ((i + 0.5) / N - 0.5) * s * 0.9; list.push([-g / 2 - 0.006, u, z + v, 1]); list.push([g / 2 + 0.006, u, z + v, -1]); } q(list); };
  },
  steps: [
    W('Two plates face each other in air. You halve the gap between them. For the same voltage, they now hold', ['half the charge', 'the same charge', 'twice the charge'], 2, 'The plus on one plate holds the minus on the other in place, and more strongly when they are close.'),
    M('Keep the gap at 2.0 mm in air. Read the capacitance for five areas.', 'A', 5, [100, 300, 500, 700, 900].map(A => ({ A })), { where: r => r.m === 'Air' && r.d === 2, set: { m: 'air', d: 2 }, lock: ['m', 'd'] }),
    F('Plot the capacitance against the area.', ['A / cm²', r => r.A], ['C / pF', r => r.C], true, 'pF cm⁻²', { where: r => r.m === 'Air' && r.d === 2 }),
    M('Now keep the area at 400 cm² and use five gaps.', 'd', 5, [1, 1.5, 2.5, 5, 10].map(d => ({ d })), { gap: 0.4, where: r => r.m === 'Air' && r.A === 400, set: { m: 'air', A: 400 }, lock: ['m', 'A'], reveal: true }),
    F('Plot the capacitance against 1/d.', ['1/d / mm⁻¹', r => 1 / r.d], ['C / pF', r => r.C], true, 'pF mm', { where: r => r.m === 'Air' && r.A === 400 }),
    Q('The gradient is ε₀A. With A = 0.0400 m², find ε₀ in units of 10⁻¹² F m⁻¹. (1 pF mm = 10⁻¹⁵ F m.)', 'ε₀', '× 10⁻¹²', b => b.fit.m / 40, b => `ε₀ = ${b.fit.m.toFixed(0)} × 10⁻¹⁵ ÷ 0.0400 = ${(b.fit.m / 40).toFixed(2)} × 10⁻¹²`, 'The accepted value is 8.85 × 10⁻¹². This number belongs to empty space. With its magnetic twin it fixes the speed of light.', { truth: 8.854, tt: 0.15 }),
    D('Slide the unknown sheet between the plates, with A = 400 cm² and d = 2.0 mm.', [{}], { set: { m: 'x', A: 400, d: 2 }, lock: ['m', 'A', 'd'] }),
    Q('In air these plates have 177 pF. What is the relative permittivity of the sheet?', 'εᵣ', '', b => last(b).C / 177.1, b => `${last(b).C} ÷ 177 = ${(last(b).C / 177.1).toFixed(2)}`, 'Its molecules turn a little in the field, and their ends cancel part of the charge on the plates. So more can come.', { truth: b => b.p.hid, tt: 0.15 }),
  ],
  lesson: [
    ['p', 'In 1746 at Leiden, a friend of Professor Musschenbroek was charging a jar of water held in his hand. With his other hand he touched the wire. “I thought it was all up with me,” wrote the professor after trying it himself. “I would not take a second shock for the kingdom of France.” They had invented the <b>capacitor</b>.'], ['h', 'What it does'], ['p', 'A capacitor is two conductors with an insulator between them. Join it to a battery. Electrons are pulled off one plate and pushed on to the other until its voltage equals the battery’s.'], ['eq', 'C = \\frac{Q}{V}'], ['p', '<b>Capacitance</b> is the charge stored per volt. Its unit is the farad. One farad is huge. Most are measured in micro- or picofarads.'], ['fig', 'field', 'Plus on one plate, minus on the other, and a uniform field between.', { k: 'plates' }],
    ['h', 'What it depends on'], ['eq', 'C = \\frac{ε_{0}ε_{r}A}{d}'], ['p', 'Larger plates have more room. Closer plates hold on harder. And an insulator, or <b>dielectric</b>, multiplies the lot by $ε_{r}$.'],
    ['ex', 'Plates of 0.020 m² are 0.50 mm apart in air. Find the capacitance, and the charge at 12 V.', '$C = 8.85 × 10^{−12} × 0.020 ÷ 0.00050 = 3.5 × 10^{−10}$ F. $Q = CV = 4.2 × 10^{−9}$ C.'],
    ['h', 'Energy'], ['eq', 'W = \\frac{1}{2}QV = \\frac{1}{2}CV^{2}'], ['p', 'Why the half? The first charge crosses against no voltage and the last against all of it. The average is half.'],
    ['tip', 'In parallel, capacitors <b>add</b>: $C = C_{1} + C_{2}$. In series the reciprocals add. It is just the opposite of resistors.'],
    ['deep', 'The screen of a telephone is a sheet of capacitors. Your finger is a conductor, and steals a little of the field. The telephone knows where. Its memory, too, is a few thousand million capacitors, each holding about forty thousand electrons for a one and none for a nought, and refreshed every few hundredths of a second because they leak.'],
  ],
  exam: [
    ['A capacitor holds 60 µC at 12 V. What is its capacitance, in µF?', 5, 'µF', '60 ÷ 12 = 5.0 µF.'],
    ['How much energy does a 200 µF capacitor store at 10 V, in mJ?', 10, 'mJ', '½ × 200 × 10⁻⁶ × 100 = 0.010 J = 10 mJ.'],
    ['Doubling both the area and the gap of a capacitor makes C', ['the same', 'twice as large', 'four times as large'], 0, 'C ∝ A ÷ d.'],
    ['Two capacitors of 3 µF and 6 µF are in parallel. What is the total, in µF?', 9, 'µF', '3 + 6 = 9 µF.'],
  ],
}),
];

// the electroscope: how strongly the rod drives charge down to the leaf, the leaf's own charge, and its angle
function infl(b) { return b.p.d >= 30 ? 0 : (b.p.rod === 'poly' ? -1 : 1) * 1.25 / (1 + (b.p.d / 7) ** 2); }
function leafQ(b) { return (b.flags.Q || 0) + infl(b); }
function angle(q) { return 55 * (1 - Math.exp(-Math.abs(q) * 1.1)); }
function LEAF(b) { return { did: '–', rod: b.p.rod === 'poly' ? 'polythene' : 'glass', d: b.p.d, ang: round(angle(leafQ(b)) , 0) }; }
