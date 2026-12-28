import { R, arrhenius, round, jitter, lineFit } from '../chem.js';
export const K25 = 0.0055, EA = 52000, PER = 0.020, THIO = 0.0010, STOCK = 0.40;   // mol/L in the mixture; Ea in J/mol
export const iodide = b => STOCK * b.p.vI / 50, theory = b => THIO / 2 / (arrhenius(K25, EA, b.p.T) * PER * iodide(b));
const CUE = 45, at15 = b => b.rows.filter(r => r.vI === 15).sort((x, y) => x.T - y.T), ends = b => { const a = at15(b); return [a[0], a.at(-1)]; };
const energy = b => { const [c, h] = ends(b); return R * Math.log(c.t / h.t) / (1 / (c.T + 273) - 1 / (h.T + 273)) / 1000; };

export default {
  id: 'clock', chapter: 10, name: 'The iodine clock',
  tagline: 'Two clear liquids, a silent wait, and then midnight in an instant.',
  params: { vI: 15, T: 25 },
  view: { at: [0.02, 0.05, 0.07], w: 0.54, h: 0.28, az: 0, el: 23 },
  chalk: ['S₂O₈²⁻ + 2I⁻ → 2SO₄²⁻ + I₂', 'I₂ + 2S₂O₃²⁻ → 2I⁻ + S₄O₆²⁻', 'rate = k [S₂O₈²⁻][I⁻]'],
  speeds: [1, 5, 20],
  ready(b) { b.s = { run: false, t: 0, phase: 'ready', S: THIO, P: PER, I2: 0, pts: [[0, 100]] }; },
  change(b) { b.rebuild(); },
  tick(b, dt) {
    const s = b.s; if (s.phase === 'ready') return;
    const r = arrhenius(K25, EA, b.p.T) * s.P * iodide(b); s.P -= r * dt;          // iodide is handed back until the thiosulfate is gone
    if (s.S > 0) s.S = Math.max(0, s.S - 2 * r * dt); else s.I2 += r * dt;
    if (s.phase === 'wait' && s.t >= s.pts.length * Math.max(0.5, theory(b) / 60)) s.pts.push([round(s.t, 1), s.S / THIO * 100]);
    if (s.phase === 'wait' && s.I2 > 2.5e-6) { s.phase = 'blue'; s.pts.push([round(s.t, 1), 0]); s.stop = s.t; b.sound('chime'); const t = round(s.t + jitter(0.12), 1); b.record({ vI: b.p.vI, I: round(iodide(b), 3), T: b.p.T, t, rate: round(THIO / 2 / t * 1e6, 2) }); }
    if (s.phase === 'blue' && s.t > s.stop + Math.max(4, 0.4 * s.stop)) s.run = false;
  },
  controls: [
    { id: 'vI', label: 'Iodide solution', unit: 'mL', min: 5, max: 25, step: 0.5, d: 1 },
    { id: 'T', label: 'Water bath', unit: '°C', min: 10, max: 50, step: 1, d: 0 }],
  actions: [{ id: 'mix', label: b => b.s.phase === 'ready' ? 'Mix the solutions' : 'Fresh solutions, and mix', run(b) { b.rebuild(); b.s.phase = 'wait'; b.running = true; b.sound('pour'); } }],
  columns: [['I', '[I⁻] / M', 3], ['T', 'T / °C', 0], ['t', 't / s', 1], ['rate', 'rate / 10⁻⁶ M s⁻¹', 2]],
  live: b => ({ pts: b.s.pts, x: 't / s', y: 'thiosulfate left / %', note: 'The hidden chemical. When it runs out, the blue appears.' }),

  steps: [
    { k: 'predict', t: 'Solution A holds iodide, starch and a little thiosulfate. Solution B holds persulfate. Mixed, they stay clear, then turn blue-black all at once. If you <b>double</b> the iodide, the wait will be', opts: ['the same', 'half as long', 'twice as long', 'a quarter as long'], a: 1,
      why: 'Twice the iodide means twice as many meetings with persulfate each second. The same job is done in half the time.' },
    { k: 'do', t: 'Mix them and watch. Do not look away. The film can be run faster, but take the first one at full length.', set: { vI: 15, T: 25 }, focus: () => [0, 0, 0.13], hint: 'Press “Mix the solutions” and wait about 38 seconds.', done: b => b.rows.length > b.flags.mark, say: 'All that time iodine was being made, and thiosulfate was destroying it just as fast. The instant the thiosulfate ran out, iodine met starch and the flask went dark.' },
    { k: 'measure', t: 'Find out how the rate depends on iodide. Keep the bath at 25 °C and time five different amounts of iodide solution. Water makes every mixture up to 50 mL.', of: 'vI', n: 5, gap: 1.9, where: r => r.T === 25, set: { T: 25 }, lock: ['T'], hint: 'Try 5, 10, 15, 20 and 25 mL. Use the 5× film speed for the slow ones.', reveal: true },
    { k: 'fit', t: 'Each run uses up the same thiosulfate, so rate = 5.0 × 10⁻⁴ ÷ time. Plot the rate against the iodide concentration and lay your ruler.', where: r => r.T === 25, x: { f: r => r.I, label: '[I⁻] / mol L⁻¹' }, y: { f: r => r.rate, label: 'rate / 10⁻⁶ M s⁻¹' }, origin: true, gunit: '× 10⁻⁶ s⁻¹' },
    { k: 'choose', t: 'The rate against [[I^-]] is a straight line through the origin. What is the <b>order</b> of the reaction with respect to iodide?', opts: ['Zero order', 'First order', 'Second order'], a: 1, hint: 'Double the concentration and see what the rate does. Does it stay, double, or go up four times?', why: 'Rate is proportional to concentration to the power one. Zero order would give a level line and second order a curve.' },
    { k: 'measure', t: 'Now change the temperature instead. Hold the iodide at 15 mL and time the clock at four temperatures, at least 25 degrees apart from coldest to hottest.', of: 'T', n: 4, gap: 4, where: r => r.vI === 15, set: { vI: 15 }, lock: ['vI'], also: b => { const [c, h] = ends(b); return h.T - c.T >= 25; }, hint: 'Try 10, 20, 30, 40 °C. You already have 25 °C. The coldest and hottest must be at least 25 degrees apart.' },
    { k: 'plot', t: 'Here is the rate against temperature. What does the curve show?', where: r => r.vI === 15, x: { f: r => r.T, label: 'T / °C' }, y: { f: r => r.rate, label: 'rate / 10⁻⁶ M s⁻¹' }, opts: ['The rate rises by equal steps for equal steps in temperature', 'The rate roughly doubles for every 10 °C', 'The rate does not depend on temperature'], a: 1, hint: 'Compare the rate at one temperature with the rate about ten degrees higher.', why: 'Heating by 10 °C makes molecules move only about 2% faster, yet the rate doubles. What grows so quickly is the share of collisions with enough energy to react.',
      curve: (b, pts) => { const f = lineFit(pts.map(([T, r]) => [1 / (T + 273), Math.log(r)])); return T => Math.exp(f.c + f.m / (T + 273)); } },
    { k: 'calc', big: true, t: b => { const [c, h] = ends(b); return `Find the <b>activation energy</b> from your coldest and hottest runs: ${c.t.toFixed(1)} s at ${c.T} °C and ${h.t.toFixed(1)} s at ${h.T} °C. The rates are in the inverse ratio of the times, and R = 8.314 J K⁻¹ mol⁻¹.`; }, unit: 'kJ mol⁻¹', sym: '$E_{a}$', ans: energy, tol: 0.03,
      hints: ['$E_{a} = R \\t{ ln}(t_{1}/t_{2}) ÷ (\\frac{1}{T_{1}} − \\frac{1}{T_{2}})$ with both temperatures in kelvin.', b => { const [c, h] = ends(b); return `ln(${c.t.toFixed(1)} ÷ ${h.t.toFixed(1)}) = ${Math.log(c.t / h.t).toFixed(3)}, and 1/${c.T + 273} − 1/${h.T + 273} = ${((1 / (c.T + 273) - 1 / (h.T + 273)) * 1e4).toFixed(3)} × 10⁻⁴.`; }],
      work: b => { const [c, h] = ends(b); return `Eₐ = 8.314 × ${Math.log(c.t / h.t).toFixed(3)} ÷ ${((1 / (c.T + 273) - 1 / (h.T + 273)) * 1e4).toFixed(3)} × 10⁻⁴ = ${energy(b).toFixed(1)} kJ mol⁻¹`; }, say: 'The accepted value is close to 52 kJ mol⁻¹. That is the height of the hill every pair of ions must climb before it can react.' },
    { k: 'challenge', t: `The conjuror bows, and the glass must turn black at <b>${CUE} seconds</b> exactly. You may choose any iodide and any temperature. You are allowed 2 seconds either way.`, hints: ['Time × iodide volume stays constant at one temperature. Use a run you already have to find that constant.', 'At 25 °C the constant is about 570 mL s, so divide 570 by 45.'], done: b => b.rows.slice(b.flags.mark).some(r => Math.abs(r.t - CUE) <= 2), miss: b => { const r = b.rows.at(-1); return `It turned at ${r.t.toFixed(1)} s, too ${r.t > CUE ? 'late. Use more iodide or more heat' : 'soon. Use less iodide or less heat'}.`; }, say: 'Right on the cue. The audience gasps, and only you know that it was arithmetic.' },
  ],

  scene(k, b) {
    const bk = k.beaker([0, 0, 0.022], 62), tile = k.rbox(0.13, 0.13, 0.006, 'plaster', [0, 0, 0.02]);
    const bath = k.group([0, 0, 0]); k.rbox(0.2, 0.18, 0.018, 'walnut', [0, 0, 0.009], bath); const pour = k.beaker([0.09, 0, 0], 50), clock = k.meter([0.225, 0.06, 0], 0.2, 0.1), temp = k.meter([-0.18, 0.06, 0], 0.16, 0.08);
    k.reagent([-0.09, 0.32, 0], 'Iodide\nstarch', '#e9efe6', {}); k.reagent([0, 0.32, 0], 'Thio-\nsulfate', '#e9efe6', {}); k.reagent([0.09, 0.32, 0], 'Per-\nsulfate', '#e9efe6', {});
    const stream = k.rope(0.0016, 'clear'), clear = new k.THREE.Color('#a9cfda'), dark = new k.THREE.Color('#04061c'), c = new k.THREE.Color(); k.tap(bk.g, () => b.act('mix'), 0.05, [0, 0, 0.04]);
    let last = -1;
    return { update() {
      const s = b.s, u = s.phase === 'ready' ? 0 : Math.min(1, s.t / 1.6), pouring = u > 0.25 && u < 0.95, tilt = u ? Math.sin(Math.min(1, u * 1.15) * Math.PI) : 0;
      const blue = s.I2 / (s.I2 + 6e-6), q = Math.min(1, blue * 1.7); c.copy(clear).lerp(dark, q); const inB = 25 * Math.min(1, Math.max(0, (u - 0.25) / 0.65)); bk.set(25 + inB, c, 0.45 + 0.54 * q);
      pour.g.position.set(0.1 - 0.045 * tilt, 0, 0.03 + 0.1 * tilt - (u ? 0 : 0.03)); if (u >= 1) pour.g.position.set(0.14, -0.1, 0); pour.g.rotation.y = -1.45 * tilt; pour.set(25 - inB, '#a9cfda', 0.3);
      stream.mesh.visible = pouring; if (pouring) stream.set([0.015, 0, 0.155], [0.008, 0, 0.03 + bk.level]);
      const t = s.phase === 'blue' ? s.stop : s.t; clock.set(t.toFixed(1) + ' s', s.phase === 'ready' ? 'ready' : s.phase === 'wait' ? 'waiting' : 'blue'); temp.set(b.p.T + ' °C', 'water bath');
      if (s.phase === 'wait' && Math.floor(s.t) !== last) { last = Math.floor(s.t); if (s.run) b.sound('tick', 0.25); }
    } };
  },
};
