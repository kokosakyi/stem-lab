import { molar, VM, round, jitter } from '../chem.js';
export const M_BICARB = molar('NaHCO3'), M_GAS = molar('CO2'), AIR = 1.20;      // air: grams per litre
const BOTTLE = 312.48, ACID = 0.086;                                          // mol of acid in 100 mL of vinegar
export const reading = b => { const s = b.s, v = b.p.vessel; return BOTTLE + b.p.m - (v === 'open' ? s.made * M_GAS : v === 'balloon' ? s.made * VM / 1e6 * 1e3 * AIR : 0); };
const run = (b, v) => b.rows.slice(b.flags.mark).some(r => r.vessel === v);

export default {
  id: 'mass', chapter: 5, name: 'Conservation of mass',
  tagline: 'Fizz a powder away to nothing, and find out whether it is really nothing.',
  params: { m: 3, vessel: 'open' },
  view: { at: [0, 0, 0.16], w: 0.54, h: 0.38, az: -4, el: 9 },
  chalk: ['mass of reactants = mass of products', 'NaHCO₃ + CH₃COOH →', 'CH₃COONa + H₂O + CO₂'],
  speeds: [1, 3],
  ready(b) { b.s = { run: false, t: 0, phase: 'ready', left: 0, made: 0, pts: [[0, 0]] }; },
  change(b) { b.rebuild(); },
  tick(b, dt) {
    const s = b.s; if (s.phase !== 'react') return;
    const n0 = b.p.m / M_BICARB, q = Math.min(s.left, 0.42 * s.left * Math.max(0.1, (ACID - s.made) / ACID) * dt * Math.min(1, s.t / 0.8)); s.left -= q; s.made += q;
    const lost = BOTTLE + b.p.m - reading(b); if (s.t >= s.pts.length * 0.4) s.pts.push([round(s.t, 2), Math.max(0, lost)]);
    if (s.left < n0 * 0.0008) { s.made += s.left; s.left = 0; s.phase = 'done'; s.run = false; s.pts.push([round(s.t, 2), BOTTLE + b.p.m - reading(b)]);
      const before = round(BOTTLE + b.p.m, 2), after = round(reading(b) + jitter(0.004), 2); b.record({ m: b.p.m, vessel: b.p.vessel, before, after, loss: round(before - after, 2) }); }
  },
  controls: [
    { id: 'm', label: 'Baking soda', unit: 'g', min: 1, max: 6, step: 0.02, d: 2 },
    { id: 'vessel', label: 'Mouth of the bottle', opts: [['open', 'Open'], ['sealed', 'Screw cap'], ['balloon', 'Balloon']] }],
  actions: [
    { id: 'tip', label: b => b.s.phase === 'done' ? 'Fresh bottle, and tip it in' : 'Tip the powder in', when: b => b.s.phase !== 'react', run(b) { b.rebuild(); Object.assign(b.s, { phase: 'react', run: true, left: b.p.m / M_BICARB }); b.sound('fizz'); } }],
  columns: [['m', 'soda / g', 2], ['vessel', 'mouth'], ['before', 'before / g', 2], ['after', 'after / g', 2], ['loss', 'fall / g', 2]],
  live: b => ({ pts: b.s.pts, x: 't / s', y: 'fall in the reading / g', note: 'What the balance has lost since the powder went in.' }),

  steps: [
    { k: 'predict', t: 'A bottle of vinegar and a little tube of baking soda stand together on a balance. You tip the powder in and it fizzes furiously until nothing solid is left. The bottle is <b>open</b>. What does the balance do?', opts: ['The reading falls', 'The reading stays the same', 'The reading rises'], a: 0,
      why: 'The fizz is carbon dioxide leaving through the mouth. The gas has mass, and the balance can no longer feel it.' },
    { k: 'do', t: 'Leave the bottle open and tip in 3.00 g.', set: { vessel: 'open', m: 3 }, lock: ['vessel'], focus: () => [0, 0.02, 0.28], hint: 'Press “Tip the powder in”.', done: b => run(b, 'open'), reveal: true },
    { k: 'do', t: 'Now give the gas nowhere to go. Screw the cap on this thick-walled bottle and run the same reaction again.', set: { m: 3 }, focus: () => [0, 0.02, 0.28], hint: 'Choose “Screw cap”, then tip the powder in.', done: b => run(b, 'sealed'), say: 'Not a hundredth of a gram has gone. Lavoisier sealed his vessels in just this way in the 1770s, and chemistry has balanced its books ever since.' },
    { k: 'measure', t: 'The lost mass tells you how much gas was made. Open the bottle again and record the fall for five different masses of soda.', of: 'm', n: 5, gap: 0.3, where: r => r.vessel === 'open', set: { vessel: 'open' }, lock: ['vessel'], hint: 'Spread the masses out between 1 g and 6 g.' },
    { k: 'fit', t: 'Plot the fall in mass against the mass of soda, and lay the ruler along your points. No soda gives no gas, so the line starts at the origin.', where: r => r.vessel === 'open', x: { f: r => r.m, label: 'soda / g' }, y: { f: r => r.loss, label: 'fall / g' }, origin: true, gunit: 'g per g' },
    { k: 'calc', t: 'One mole of [[NaHCO3]] has a mass of 84.0 g and releases one mole of gas. Use your gradient to find the molar mass of the gas.', unit: 'g mol⁻¹', sym: 'M', ans: b => b.fit.m * 84.0, tol: 0.015, hints: ['The gradient is the mass of gas from <b>one gram</b> of soda.', 'Multiply by 84.0 to get the mass of gas from one mole of soda.'], work: b => `M = ${b.fit.m.toFixed(3)} × 84.0 = ${(b.fit.m * 84).toFixed(1)} g mol⁻¹`, say: 'Carbon dioxide is 12.0 + 2 × 16.0 = 44.0 g mol⁻¹. You have identified an invisible gas with a balance.' },
    { k: 'do', t: 'A classmate says a <b>balloon</b> over the mouth will trap the gas just as well as the cap. Fit the balloon and see what the balance thinks.', set: { m: 4 }, focus: () => [0, 0.02, 0.36], hint: 'Choose “Balloon”, then tip the powder in.', done: b => run(b, 'balloon') },
    { k: 'choose', t: 'Nothing escaped from the balloon, yet the reading fell. Why?', opts: ['Some of the gas was destroyed', 'Gases have no mass inside a balloon', 'The swollen balloon pushes air aside, and the air buoys it up', 'The reaction made less gas this time'], a: 2, hint: 'Compare a swollen balloon with a boat. What holds a boat up?', why: b => { const r = b.last(q => q.vessel === 'balloon'), v = r.m / M_BICARB * 24; return `The balloon took up about ${v.toFixed(2)} L of room. Air has a mass of about 1.2 g per litre, so the upthrust hides ${(v * AIR).toFixed(2)} g. Archimedes explains it, and no mass was lost at all.`; } },
    { k: 'challenge', t: 'The examiner wants the reading of the open bottle to fall by exactly <b>2.00 g</b>, give or take 0.03 g. How much soda will you weigh out?', set: { vessel: 'open' }, lock: ['vessel'], hints: ['Each gram of soda loses a mass equal to your gradient.', 'Soda needed = 2.00 ÷ gradient.'], done: b => b.rows.slice(b.flags.mark).some(r => r.vessel === 'open' && Math.abs(r.loss - 2) <= 0.0301), miss: b => { const r = b.rows.at(-1); return `It fell by ${r.loss.toFixed(2)} g. You need ${r.loss < 2 ? 'more' : 'less'} soda.`; }, say: 'Exactly right. That is a chemical equation being used as a recipe.' },
  ],

  scene(k, b) {
    const bal = k.balance([0, 0, 0]), Z = 0.067, bot = k.vessel([0, 0.02, Z], [[0, 0], [0.043, 0], [0.046, 0.004], [0.046, 0.095], [0.042, 0.115], [0.016, 0.142], [0.0145, 0.15], [0.0145, 0.178], [0.017, 0.18]], { wall: 0.0024, lip: 0.0022 });
    const cap = k.group([0, 0.02, Z + 0.172]); k.cyl(0.02, 0.022, 'black', [0, 0, 0.008], 'z', cap);
    const skin = k.mark(k.put(new k.THREE.SphereGeometry(1, 40, 30), new k.THREE.MeshPhysicalMaterial({ color: '#c8372b', transparent: true, opacity: 0.86, roughness: 0.25, clearcoat: 0.6 }), [0, 0.02, 0])), neck = k.cyl(0.0175, 0.03, 'red', [0, 0.02, Z + 0.176]);
    const limp = k.group([0, 0.02, Z + 0.186]); const l1 = k.put(new k.THREE.SphereGeometry(0.02, 24, 16).scale(1, 0.55, 1.5), 'red', [0.012, 0, 0.02], limp); l1.rotation.y = 0.6;
    const N = 130, gr = k.grains(N, 0.0017), R = Array.from({ length: N }, () => [Math.random() * 6.283, Math.sqrt(Math.random()), Math.random()]); R.forEach((_, i) => gr.color(i, '#fbfbf8'));
    const tube = k.tube([0, 0, 0], undefined, 0.04, 0.0085), thread = k.rope(0.0005, 'string'), bub = k.bubbles(150, 0.0019, '#ffffff', 0.62), fuzz = k.bubbles(90, 0.0028, '#ffffff', 0.7);
    k.reagent([0.23, 0.12, 0], 'Vinegar', '#f0ead2', { alpha: 0.5 }); k.reagent([-0.23, 0.12, 0], 'Baking\nsoda', '#fbfbf8', { alpha: 0.95 });
    const sp = k.group([0.2, -0.1, 0]); k.dish([0, 0, 0], 0.03, { parent: sp }); k.put(new k.THREE.SphereGeometry(0.02, 24, 12, 0, 6.3, 0, 1.5).scale(1, 0.4, 1).rotateX(Math.PI / 2), 'plaster', [0, 0, 0.001], sp);
    k.tap(bot.g, () => b.act('tip'), 0.06, [0, 0, 0.09]);
    let shown = null;
    return { reset() { shown = null; }, update(dt) {
      const s = b.s, v = b.p.vessel, go = s.phase !== 'ready', u = go ? Math.min(1, (s.phase === 'done' ? 9 : s.t) / 0.7) : 0, n0 = b.p.m / M_BICARB, rate = s.phase === 'react' ? 0.42 * s.left / n0 : 0;
      const m = reading(b); shown = shown === null ? m : shown + (m - shown) * Math.min(1, dt * 7); bal.set(shown.toFixed(2) + ' g'); bot.set(100, '#efe6c6', 0.42);
      cap.visible = v === 'sealed'; const vol = s.made * VM * 1e-6, r = Math.cbrt((vol + 0.00002) * 3 / 4 / Math.PI); neck.visible = v === 'balloon'; skin.visible = v === 'balloon' && vol > 0.00004; limp.visible = v === 'balloon' && !skin.visible; skin.scale.set(r, r, r * 1.12); skin.position.z = Z + 0.186 + r * 1.06;
      const lz = Z + 0.004 + bot.level; const top = [0, 0.02, Z + 0.18], tz = Z + 0.128 - 0.055 * u; tube.g.position.set(0.004 * u, 0.02, tz); tube.g.rotation.y = u * 2.2; thread.set(top, [0.004 * u, 0.02, tz + (u < 0.5 ? 0.04 : 0)]);
      const left = go ? s.left / n0 : 1; for (let i = 0; i < N; i++) { const q = R[i], keep = go ? Math.min(1, Math.max(0, left * N - i * 0.98)) : i < N * (0.35 + 0.65 * b.p.m / 6) ? 1 : 0; if (!keep) { gr.at(i, 0, 0, -1, 0); continue; }
        if (!go) gr.at(i, Math.cos(q[0]) * q[1] * 0.0072, 0.02 + Math.sin(q[0]) * q[1] * 0.0072, tz + 0.004 + q[2] * 0.026 * (0.3 + 0.7 * b.p.m / 6));
        else { const f = Math.min(1, Math.max(0, s.t * 1.6 - q[2] * 0.8)), a = q[0] + s.t * 2; gr.at(i, Math.cos(a) * q[1] * 0.036 * f, 0.02 + Math.sin(a) * q[1] * 0.036 * f, tz * (1 - f) + (Z + 0.008 + q[2] * 0.03) * f, Math.cbrt(left)); } } gr.done();
      bub.update(dt, rate * 900 * b.p.m / 3, [0, 0.02, Z + 0.006], lz, 0.038); fuzz.update(dt, rate * 420 * b.p.m / 3, [0, 0.02, lz - 0.004], lz + 0.006 + rate * 0.05, 0.04);
    } };
  },
};
