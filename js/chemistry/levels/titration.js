import { pH, alkaline, INDICATORS, round, jitter, between } from '../chem.js';
export const BASE = 0.100, VA = 25, DROP = 0.05, KA = 1.75e-5;
export const acid = b => b.p.acid === 'hcl' ? { ca: b.p.c1, Ka: Infinity } : { ca: b.p.c2 / 10, Ka: KA };
export const endpoint = b => acid(b).ca * VA / BASE;
export const ph = (b, v) => pH({ ...acid(b), va: VA, cb: BASE, vb: v });
const good = (b, a = b.p.acid) => b.rows.filter(r => r.acid === a && r.ok === 'pale colour');
const pair = b => { const g = good(b, 'hcl').map(r => r.V).sort((x, y) => x - y); for (let i = 1; i < g.length; i++) if (g[i] - g[i - 1] <= 0.101) return [g[i - 1], g[i]]; return null; };
const titre = b => { const p = pair(b); return (p[0] + p[1]) / 2; };

export default {
  id: 'titration', chapter: 12, name: 'Acid-base titration',
  tagline: 'Add alkali drop by drop, and catch the one drop that changes everything.',
  params: { acid: 'hcl', ind: 'ph', tap: 0 }, secret: () => ({ c1: between(0.082, 0.118, 3), c2: between(0.76, 0.90, 2) }),
  view: { at: [0.06, 0, 0.32], w: 0.68, h: 0.76, az: 0, el: 7 }, close: { at: [0.09, 0, 0.115], w: 0.5, h: 0.28, az: 0, el: 9 },
  viewAt(b) { return b.s.V > 0 ? this.close : this.view; },
  chalk: ['HCl + NaOH → NaCl + H₂O', 'moles = concentration × volume', 'c₁V₁ = c₂V₂ (one to one)'],
  speeds: [1, 2],
  ready(b) { b.s = { run: true, t: 0, V: 0, Vm: 0, due: 0, wisp: 0, pts: [[0, round(ph(b, 0), 2)]], read: false }; if (b.p.tap) b.set('tap', 0); },
  change(b, k) { if (k === 'acid') b.rebuild(); if (k === 'ind') b.rebuild(); if (k === 'tap' && b.s.read && b.p.tap) { b.p.tap = 0; b.tell('This flask is finished. Take a fresh one.'); } },
  tick(b, dt) {
    const s = b.s, v0 = s.V, tap = b.p.tap; let add = 0;
    if (tap === 3) add = 2 * dt; else if (tap === 2) add = 0.3 * dt; else if (tap === 1) { s.due += dt / 0.6; if (s.due >= 1) { s.due -= 1; add = DROP; b.sound('drip'); } }
    if (add && s.V + add >= 50) { add = 50 - s.V; b.set('tap', 0); b.tell('The burette has run dry. Take a fresh flask.'); }
    s.V += add; if (add) s.wisp = Math.min(1, s.wisp + add * 14);
    s.wisp *= Math.exp(-dt / 0.5); s.Vm += (s.V - s.Vm) * Math.min(1, dt / 0.35); if (s.V - s.Vm < 0.002) s.Vm = s.V;
    const last = s.pts.at(-1); if (s.Vm - last[0] > 0.25 || (s.Vm - last[0] > 0.02 && Math.abs(ph(b, s.Vm) - last[1]) > 0.25)) s.pts.push([round(s.Vm, 2), round(ph(b, s.Vm), 2)]);
  },
  controls: [
    { id: 'tap', label: 'Burette tap', opts: [[0, 'Shut'], [1, 'Drops'], [2, 'Slow'], [3, 'Open']] },
    { id: 'ind', label: 'Indicator', opts: Object.entries(INDICATORS).map(([k, i]) => [k, i.name]) }],
  actions: [
    { id: 'drop', label: 'One drop', quiet: true, when: b => !b.s.read, run(b) { if (b.p.tap) b.set('tap', 0); if (b.s.V < 49.9) { b.s.V += DROP; b.s.wisp = Math.min(1, b.s.wisp + 0.7); b.sound('drip'); } } },
    { id: 'read', label: 'Read the burette', when: b => !b.s.read && b.s.V > 1, run(b) {
      if (b.p.tap) b.set('tap', 0); const s = b.s, off = s.V - endpoint(b), turned = alkaline(b.p.ind, ph(b, s.V));
      if (turned < (b.p.ind === 'mo' ? 0.4 : 0.06)) return b.tell('The indicator has not turned yet, so this is not the end point. Keep adding alkali.');
      s.read = true; b.record({ acid: b.p.acid, what: b.p.acid === 'hcl' ? 'HCl' : 'vinegar', ind: INDICATORS[b.p.ind].name.split(' ')[0].toLowerCase(), V: round(s.V + jitter(0.012), 2), ok: off < -0.12 ? 'too early' : off > 0.16 ? 'overshot' : 'pale colour' }); } },
    { id: 'fresh', label: 'Fresh flask', quiet: true, when: b => b.s.read || b.s.V > 1, run(b) { b.rebuild(); b.sound('pour'); } }],
  columns: [['what', 'flask'], ['V', 'titre / mL', 2], ['ok', 'end point']],
  live: b => ({ pts: b.s.pts, x: 'alkali added / mL', y: 'pH', note: 'From the pH meter in the flask.' }),

  steps: [
    { k: 'predict', t: 'You will run sodium hydroxide into 25 mL of hydrochloric acid at a steady pace, with a pH meter in the flask. How will the pH climb?', opts: ['Steadily, in a straight line', 'Fast at first, then slower and slower', 'Hardly at all, then in one great leap, then hardly at all'], a: 2,
      why: 'While acid is in excess, each drop makes little difference. Near the end there is almost none left, and one drop carries the pH from about 4 to about 10.' },
    { k: 'do', t: 'Do a quick rough run first. Open the tap, and shut it the moment the whole flask turns pink. Then read the burette.', set: { acid: 'hcl', ind: 'ph' }, lock: ['ind'], focus: () => [0.0, -0.02, 0.24], hint: 'Expect the colour somewhere between 20 and 30 mL. Pink wisps that vanish mean you are getting close.', done: b => b.rows.length > b.flags.mark, reveal: true,
      say: b => { const r = b.rows.at(-1); return r.ok === 'overshot' ? `You overshot a little, which is what a rough run is for. Now you know where to slow down.` : 'A fine first run. Now you know where to slow down.'; } },
    { k: 'do', kind: 'Take readings', t: 'Now do it properly. Take a fresh flask, run in alkali quickly until you are 2 mL short, then go drop by drop to the <b>palest pink that lasts</b>. Repeat until two good titres agree within 0.10 mL.', lock: ['ind'], hints: ['Open the tap to about 2 mL before your rough reading, then change to “Drops”, and finish with “One drop”.', 'Titres marked “overshot” do not count. One drop is only 0.05 mL.'], done: b => !!pair(b), say: b => `${pair(b).map(v => v.toFixed(2)).join(' and ')} mL. These are called <b>concordant</b> titres, and only concordant titres are averaged.` },
    { k: 'choose', t: 'The acid and alkali are exactly matched at pH 7, yet phenolphthalein only turns pink above about pH 8. Does that spoil the result?', opts: ['Yes, the titre is several millilitres too large', 'No, because one drop carries the pH straight past both 7 and 8', 'No, because phenolphthalein makes the solution neutral'], a: 1, hint: 'Look at your pH graph. How much alkali does it take to climb from 5 to 9?', why: 'The curve is almost upright there. Any indicator that changes on the steep part gives the same titre to within a drop.' },
    { k: 'calc', t: 'The alkali is 0.100 mol L⁻¹ NaOH and it reacts one to one with HCl. Find the concentration of the 25.0 mL of acid from your average concordant titre.', unit: 'mol L⁻¹', sym: 'c', ans: b => BASE * titre(b) / VA, tol: 0.008, hints: ['Moles of NaOH = 0.100 × titre in litres. The moles of HCl are the same.', 'Divide those moles by 0.0250 L.'], work: b => `c = 0.100 × ${titre(b).toFixed(2)} ÷ 25.0 = ${(BASE * titre(b) / VA).toFixed(4)} mol L⁻¹`, say: b => `The bottle was made up to ${b.p.c1.toFixed(3)} mol L⁻¹. Good glassware and patience beat most electronic meters.` },
    { k: 'choose', t: 'Next comes <b>vinegar</b>, a weak acid. When it is exactly neutralized the flask holds sodium ethanoate, which is slightly alkaline, near pH 8.6. Which indicator will you use?', opts: ['Methyl orange, which changes near pH 3.5', 'Phenolphthalein, which changes near pH 9', 'Any indicator will do'], a: 1, hint: 'The indicator must change on the steep part of the curve, around pH 8.6.', why: 'Methyl orange would turn when most of the acid was still there. A weak acid with a strong base needs phenolphthalein.' },
    { k: 'do', t: 'The vinegar has been diluted exactly ten times. Titrate 25.0 mL of it, and get one good end point.', set: { acid: 'vinegar', ind: 'ph' }, focus: () => [0.0, -0.02, 0.24], hint: 'Expect between 19 and 23 mL. Notice that this curve starts higher and its leap is shorter.', done: b => good(b, 'vinegar').some(r => r.ind === 'phenolphthalein'), say: 'Compare this curve with the last one. The weak acid starts nearer pH 3, climbs through a gentle <b>buffer</b> region, and leaps a shorter distance.' },
    { k: 'calc', kind: 'The challenge', big: true, t: 'Find the concentration of ethanoic acid in the <b>original, undiluted</b> vinegar.', unit: 'mol L⁻¹', sym: 'c', ans: b => 10 * BASE * good(b, 'vinegar').at(-1).V / VA, tol: 0.012, hints: ['Work out the diluted acid first, just as you did for the HCl.', 'Then multiply by ten to undo the dilution.'], work: b => `c = 10 × 0.100 × ${good(b, 'vinegar').at(-1).V.toFixed(2)} ÷ 25.0 = ${(10 * BASE * good(b, 'vinegar').at(-1).V / VA).toFixed(3)} mol L⁻¹`, say: b => `With a molar mass of 60.1 g mol⁻¹, that is ${(b.p.c2 * 60.05 / 10).toFixed(1)} g in every 100 mL. ${b.p.c2 * 6.005 >= 5 ? 'The label says 5%, and the label is honest.' : 'The label says 5%. You have caught the shopkeeper watering the vinegar.'}` },
  ],

  scene(k, b) {
    const BX = 0, FLOOR = 0.2, LEN = 0.4, st = k.stand([BX + 0.13, 0.06, 0], 0.7); for (const z of [0.36, 0.54]) { const c = k.clamp(st, z, 0.06, 0.008); c.position.x = -0.13; k.cyl(0.004, 0.13, 'steel', [0.065, 0, 0], 'x', c); }
    const r = Math.sqrt(50e-6 / (Math.PI * LEN)), TOP = FLOOR + LEN; const bur = k.vessel([BX, 0.06, FLOOR], [[0, -0.001], [0.0022, -0.001], [r, 0.008], [r, LEN + 0.03]], { wall: 0.0011, lip: 0.0012 });
    k.ticks([BX, 0.06 - r - 0.0022, FLOOR], LEN, r * 1.9, { n: 100, every: 10, max: 50, vertical: true, down: true });
    const tap = k.group([BX, 0.06, FLOOR - 0.012]); k.cyl(0.004, 0.03, 'clear', [0, 0, -0.004], 'z', tap); const key = k.group([0, 0, 0], tap); k.cyl(0.0045, 0.026, 'plaster', [0, 0, 0], 'y', key); k.rbox(0.028, 0.006, 0.009, 'blue', [0, -0.016, 0], key); k.lathe([[0.0008, -0.03], [0.0032, -0.012], [0.0032, 0]], 'clear', [0, 0, -0.006], tap);
    const fl = k.conical([BX, 0.06, 0.008], 250); k.rbox(0.12, 0.15, 0.008, 'plaster', [BX, 0.05, 0.004]);
    const drop = k.sph(0.0023, 'clear', [BX, 0.06, 0]), stream = k.rope(0.0011, 'clear');
    const wisp = k.mark(k.clear(k.put(new k.THREE.SphereGeometry(1, 24, 16), new k.THREE.MeshBasicMaterial({ color: '#e8318f', transparent: true, opacity: 0, depthWrite: false }), [BX, 0.06, 0]), 4));
    const phm = k.meter([0.29, 0.05, 0], 0.16, 0.085), probe = k.rope(0.0035, 'black'), wireA = k.put(new k.THREE.TubeGeometry(new k.THREE.CatmullRomCurve3([[BX + 0.009, 0.064, 0.17], [BX + 0.05, 0.05, 0.2], [0.18, 0.05, 0.12], [0.215, 0.06, 0.05]].map(p => new k.THREE.Vector3(...p))), 40, 0.0016, 8), 'black'); probe.set([BX + 0.009, 0.064, 0.17], [BX + 0.011, 0.062, 0.018]);
    const vol = k.meter([0.29, 0.05, 0.1], 0.16, 0.075), dA = k.reagent([-0.17, 0.12, 0], 'Acid'), dB = k.reagent([-0.23, 0.02, 0], 'NaOH\n0.100', '#e6f0ec'); const la = k.label('HCl', [-0.17, 0.0875, 0.037], 0.045, 0.031);
    k.tap(tap, () => b.set('tap', b.p.tap ? 0 : 1), 0.03); k.tap(fl.g, () => b.act('drop'), 0.045, [0, 0, 0.04]);
    const A = new k.THREE.Color(), B = new k.THREE.Color(); let fall = 0;
    return { reset() { fall = 0; }, update(dt) {
      const s = b.s, i = INDICATORS[b.p.ind], f = alkaline(b.p.ind, ph(b, s.Vm)), u = b.p.ind === 'ph' ? Math.pow(f, 0.7) : f; A.set(i.acid[0]).lerp(B.set(i.base[0]), u); const a = i.acid[1] + (i.base[1] - i.acid[1]) * u;
      fl.set(VA + 30 + s.Vm, A, Math.max(0.16, a)); bur.set(50 - s.V, '#dcebe6', 0.42); la.set(b.p.acid === 'hcl' ? 'HCl' : 'Vinegar\n÷ 10');
      key.rotation.y += ((b.p.tap ? [0, 0.6, 1.1, Math.PI / 2][b.p.tap] : 0) - key.rotation.y) * Math.min(1, dt * 12);
      const top = FLOOR - 0.05, lz = 0.01 + fl.level; stream.mesh.visible = b.p.tap >= 2; stream.set([BX, 0.06, top], [BX, 0.06, lz]); fall = s.wisp > 0.35 || b.p.tap === 1 ? (fall + dt * 3.2) % 1 : 0; drop.visible = fall > 0; drop.position.z = top + (lz - top) * fall * fall;
      wisp.position.z = lz - 0.006; wisp.scale.set(0.008 + 0.01 * s.wisp, 0.008 + 0.01 * s.wisp, 0.007); wisp.material.color.set(i.base[0]); wisp.material.opacity = s.wisp * 0.75 * (1 - u) * Math.min(1, 0.25 + s.V / endpoint(b));
      const w = b.p.tap || s.wisp > 0.05 ? 1 : 0; fl.g.position.x = BX + Math.cos(s.t * 9) * 0.0035 * w; fl.g.position.y = 0.06 + Math.sin(s.t * 9) * 0.0035 * w;
      phm.set(ph(b, s.Vm).toFixed(2), 'pH'); vol.set(s.V.toFixed(2), 'mL run in');
    } };
  },
};
