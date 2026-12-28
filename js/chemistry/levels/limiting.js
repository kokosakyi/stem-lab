import { AR, VM, round, jitter, between, lineFit } from '../chem.js';
export const PER_CM = 0.0100, VOL = 0.025;                       // grams of magnesium per cm of ribbon; litres of acid
export const moles = b => ({ mg: b.p.len * PER_CM / AR.Mg, h: b.p.c * VOL });
const flat = b => b.rows.filter(r => r.left === 'magnesium'), rise = b => b.rows.filter(r => r.left === 'acid');
const level = b => flat(b).reduce((s, r) => s + r.V, 0) / flat(b).length;

export default {
  id: 'limiting', chapter: 6, name: 'The limiting reactant',
  tagline: 'Keep adding magnesium. Sooner or later the gas refuses to grow.',
  params: { len: 4 }, secret: () => ({ c: between(0.24, 0.31) }),
  view: { at: [0.035, 0, 0.09], w: 0.76, h: 0.3, az: 0, el: 14 },
  chalk: ['Mg + 2HCl → MgCl₂ + H₂', 'moles = mass ÷ molar mass', 'Whichever runs out first decides'],
  speeds: [1, 3],
  ready(b) { b.s = { run: false, t: 0, phase: 'ready', mg: 0, h: 0, gas: 0, pts: [[0, 0]] }; },
  change(b) { b.rebuild(); },
  tick(b, dt) {
    const s = b.s, n = moles(b); if (s.phase !== 'react') return;
    // The surface of the ribbon and the strength of the acid both set the pace
    const q = Math.min(s.mg, s.h / 2, 0.0024 * Math.cbrt(s.mg / n.mg) * (b.p.len / 9 + 0.35) * (s.h / VOL) * Math.min(1, s.t) * dt); s.mg -= q; s.h -= 2 * q; s.gas += q * VM;
    if (s.t >= s.pts.length * 0.4) s.pts.push([round(s.t, 2), s.gas]);
    if (s.mg < n.mg * 0.004 || s.h < n.h * 0.008) {
      const ratio = n.mg / (n.h / 2); s.gas = Math.min(n.mg, n.h / 2) * VM; s.mg = Math.max(0, n.mg - n.h / 2); s.h = Math.max(0, n.h - 2 * n.mg); s.phase = 'done'; s.run = false; s.pts.push([round(s.t, 2), s.gas]);
      b.record({ len: b.p.len, m: round(b.p.len * PER_CM, 3), V: round(s.gas + jitter(0.25), 1), left: Math.abs(ratio - 1) < 0.026 ? 'neither' : ratio > 1 ? 'magnesium' : 'acid' });
    }
  },
  controls: [{ id: 'len', label: 'Magnesium ribbon', unit: 'cm', min: 2, max: 18, step: 0.1, d: 1 }],
  actions: [{ id: 'drop', label: b => b.s.phase === 'done' ? 'Fresh acid, and drop it in' : 'Drop the ribbon in', when: b => b.s.phase !== 'react', run(b) { const n = moles(b); b.rebuild(); Object.assign(b.s, { phase: 'react', run: true, mg: n.mg, h: n.h }); b.sound('fizz', 0.7); } }],
  columns: [['len', 'ribbon / cm', 1], ['m', 'Mg / g', 3], ['V', 'gas / mL', 1], ['left', 'left over']],
  live: b => ({ pts: b.s.pts, x: 't / s', y: 'hydrogen / mL', note: 'Gas in the syringe. It stops when one reactant is used up.' }),

  steps: [
    { k: 'predict', t: 'Every flask holds the same 25.0 mL of the same acid. You drop in longer and longer pieces of magnesium and collect the hydrogen. What happens to the volume of gas?', opts: ['It keeps growing in step with the magnesium', 'It grows at first, then stops growing', 'It is the same every time, because the acid is the same'], a: 1,
      why: 'While acid is plentiful, more magnesium means more gas. Once there is enough magnesium to use up all the acid, extra ribbon just sits there.' },
    { k: 'measure', t: 'Every centimetre of this ribbon has a mass of 0.0100 g. Try six different lengths, and look in the flask each time to see what is left over.', of: 'len', n: 6, gap: 0.8, focus: () => [-0.13, 0, 0.19], also: b => flat(b).length >= 2 && rise(b).length >= 2, hint: 'You need at least two runs with acid left over and two with magnesium left over. Go from a short piece to a very long one.', reveal: true },
    { k: 'plot', t: 'Here is gas against magnesium. On the flat part of the graph, which reactant is <b>limiting</b> the gas?', x: { f: r => r.m, label: 'Mg / g' }, y: { f: r => r.V, label: 'gas / mL' }, opts: ['The magnesium', 'The hydrochloric acid', 'Neither of them'], a: 1, hint: 'The limiting reactant is the one that has all been used. What did you see lying in the flask on the flat part?', why: 'Magnesium was left over, so the acid had run out. The acid is limiting and the magnesium is in <b>excess</b>.',
      curve: b => { const m = lineFit(rise(b).map(r => [r.m, r.V]), true).m, top = level(b); return x => Math.min(m * x, top); } },
    { k: 'calc', t: 'One mole of any gas fills about 24 000 mL at room temperature. How many moles of hydrogen were made on the flat part?', unit: '× 10⁻³ mol', sym: 'n', ans: b => level(b) / 24, tol: 0.015, hints: ['Average the volumes from the runs that left magnesium behind.', 'Moles = volume ÷ 24 000. Multiply your answer by 1000 to put it in units of 10⁻³ mol.'], work: b => `n = ${level(b).toFixed(1)} ÷ 24 000 = ${(level(b) / 24).toFixed(2)} × 10⁻³ mol` },
    { k: 'calc', big: true, t: 'The label has fallen off the acid. In [[Mg + 2HCl → MgCl2 + H2]] two moles of HCl make one mole of hydrogen. Find the concentration of the 25.0 mL of acid.', unit: 'mol L⁻¹', sym: 'c', ans: b => 2 * level(b) / 24000 / VOL, tol: 0.02, hints: ['Moles of HCl = 2 × moles of hydrogen.', 'Concentration = moles ÷ volume in litres, and 25.0 mL is 0.0250 L.'], work: b => `c = 2 × ${(level(b) / 24).toFixed(2)} × 10⁻³ ÷ 0.0250 = ${(2 * level(b) / 24000 / VOL).toFixed(3)} mol L⁻¹`, say: b => `The bottle was made up to ${b.p.c.toFixed(2)} mol L⁻¹. You read a label that was not there.` },
    { k: 'challenge', t: 'Waste nothing. Cut the ribbon so that magnesium and acid run out <b>together</b>, with neither left over. The molar mass of magnesium is 24.3 g mol⁻¹.', hints: ['One mole of magnesium makes one mole of hydrogen, so moles of Mg needed = moles of hydrogen on the flat part.', 'Turn those moles into grams, then into centimetres at 0.0100 g per cm.'], done: b => b.rows.slice(b.flags.mark).some(r => r.left === 'neither'), miss: b => { const r = b.rows.at(-1); return `Some ${r.left} was left over. ${r.left === 'acid' ? 'Use a longer piece.' : 'Use a shorter piece.'}`; }, say: 'A perfect match. Chemists call these <b>stoichiometric</b> amounts, and a chemical factory lives or dies by them.' },
  ],

  scene(k, b) {
    const F = [-0.13, 0, 0], fl = k.conical(F, 100), top = 0.1; const bung = k.group([F[0], 0, top - 0.012]); k.lathe([[0, 0], [0.0095, 0], [0.0135, 0.022], [0, 0.022]], 'rubber', [0, 0, 0], bung);
    const Z = 0.165, SX = 0.09, sy = k.syringe([SX, 0, Z], { max: 100, len: 0.125, every: 10, n: 50 });
    const tube = k.clear(k.put(new k.THREE.TubeGeometry(new k.THREE.CatmullRomCurve3([[F[0], 0, top - 0.02], [F[0], 0, top + 0.05], [F[0] + 0.03, 0, Z], [0, 0, Z], [SX - 0.012, 0, Z]].map(p => new k.THREE.Vector3(...p))), 50, 0.0032, 10), 'clear'), 3);
    const st = k.stand([0.15, 0.07, 0], 0.24); k.clamp(st, Z, 0.13, 0.017);
    k.reagent([-0.28, 0.12, 0], 'Acid\n? mol/L', '#dfece6'); const ruler = k.group([0.0, -0.13, 0.013]); ruler.rotation.x = -0.9; k.ruler(0.2, 0.026, [-0.1, 0, 0.004], 'x', ruler);
    const strip = k.mark(k.put(new k.THREE.PlaneGeometry(1, 0.0045, 60, 1).translate(0.5, 0, 0).rotateX(Math.PI / 2), new k.THREE.MeshStandardMaterial({ color: '#b9bec4', metalness: 0.75, roughness: 0.4, side: k.THREE.DoubleSide }), [-0.1, -0.002, 0.022], ruler));
    const pts = []; for (let i = 0; i <= 200; i++) { const a = i / 200 * 6.283 * 5, r = 0.006 + 0.007 * Math.abs(Math.sin(i * 0.031)); pts.push(new k.THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0.002 + i / 200 * 0.014)); }
    const coil = k.put(new k.THREE.TubeGeometry(new k.THREE.CatmullRomCurve3(pts), 260, 0.0011, 6), strip.material, [F[0], 0, 0.004]), full = coil.geometry.index.count;
    const bub = k.bubbles(140, 0.0014, '#ffffff', 0.6); k.tap(fl.g, () => b.act('drop'), 0.05, [0, 0, 0.05]);
    k.tap(strip.parent, () => b.act('drop'), 0.03, [0, 0, 0]);
    return { update(dt) {
      const s = b.s, n = moles(b), idle = s.phase === 'ready', left = idle ? 1 : s.mg / n.mg; fl.set(25, '#a9cfda', 0.5); sy.set(s.gas);
      strip.visible = idle; strip.scale.x = b.p.len / 100; coil.visible = !idle && s.mg > n.mg * 0.004; const k0 = b.p.len / 18; coil.geometry.setDrawRange(0, Math.floor(full * k0 / 3) * 3); const w = s.phase === 'react' ? 0.004 * Math.min(1, s.t) : 0.003; coil.position.z = 0.003 + w * (1 + Math.sin(s.t * 5)); coil.scale.set(1, 1, 0.5 + 0.5 * Math.cbrt(left)); coil.rotation.z = s.t * 0.7;
      const drop = s.phase === 'react' ? Math.max(0, 1 - s.t * 3) : 0; coil.position.z += drop * 0.07;
      const rate = s.phase === 'react' ? (s.mg / n.mg) * (s.h / n.h) : 0; bub.update(dt, rate * 190 * (0.3 + b.p.len / 12), [F[0], 0, 0.004], 0.002 + fl.level, 0.016);
    } };
  },
};
