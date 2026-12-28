import { round, jitter, between, saltSolubility } from '../chem.js';
const HELD = 3;                         // mL of liquid that wet sand keeps back
const NAMES = ['Mixture', 'Iron', 'Sand', 'Salt'];
const recipe = () => ({ iron: between(5, 9, 1), salt: between(9, 13, 1), sand: between(9, 14, 1) });
const jar = b => b.p['jar' + b.p.jar], here = b => b.rows.filter(r => r.jar === b.p.jar), got = (b, what) => here(b).filter(r => r.what === what).at(-1);
const weigh = (b, what, m) => b.record({ jar: b.p.jar, what, m: round(m + jitter(0.01), 2) });
const total = b => ['Iron', 'Sand', 'Salt'].reduce((s, n) => s + (got(b, n)?.m ?? 0), 0);
const fault = b => { const j = jar(b), off = n => got(b, n).m / j[n.toLowerCase()] - 1; if (!got(b, 'Salt')) return null;
  if (b.s.left > 0.3) return 'Some salt never dissolved and stayed in the filter with the sand. Use more water, or stir for longer.';
  if (off('Sand') > 0.03) return 'Your sand is too heavy. It dried with salty water still in it. Rinse it in the filter before you dry it.';
  if (off('Salt') < -0.03) return 'Your salt is too light. It spat out of the dish as the last water boiled off. Use a gentler flame at the end.'; return null; };

// The camera follows the work along the bench
const near = (x, y, z, w) => ({ at: [x, y, z], w, h: 0.3, az: -6, el: 17 }), VIEWS = { scale: near(-0.33, -0.03, 0.08, 0.5), beaker: near(-0.16, 0, 0.07, 0.42), funnel: near(0.04, 0, 0.13, 0.5), fire: near(0.25, 0, 0.12, 0.5) };

export default {
  id: 'separating', chapter: 2, name: 'Separating mixtures',
  tagline: 'Iron, sand and salt went into one jar. Get all three out again.',
  params: { jar: 1, water: 20, flame: 2 }, secret: () => ({ jar1: recipe(), jar2: recipe() }),
  view: { at: [-0.04, 0, 0.14], w: 1.12, h: 0.46, az: -6, el: 17 },
  viewAt(b) { const v = VIEWS, t = b.s.stage; return t === 'jar' || t === 'magnet' ? v.scale : t === 'noiron' || t === 'water' ? v.beaker : t === 'filter' || t === 'filtered' ? v.funnel : v.fire; },
  chalk: ['Find a property they do not share', 'magnet → water → filter → heat', 'Nothing is lost, only moved'],
  speeds: [1, 4],
  ready(b) { b.s = { run: true, t: 0, stage: 'jar', mag: 0, W: 0, ss: 0, sd: 0, dish: { W: 0, sd: 0, ss: 0 }, held: 0, wetSalt: 0, left: 0, stir: 0, drain: 0 }; },
  change(b, k) { if (k === 'jar') b.rebuild(); },
  tick(b, dt) {
    const s = b.s, d = s.dish;
    if (s.stage === 'magnet') { s.mag += dt / 3.2; if (s.mag >= 1) { s.mag = 1; s.stage = 'noiron'; weigh(b, 'Iron', jar(b).iron); } }
    if (s.W > 0 && s.ss > 0) {            // dissolving: faster with stirring, slower as the water fills with salt
      const cs = saltSolubility(20) / 100, room = Math.max(0, 1 - s.sd / s.W / cs), q = Math.min(s.ss, 1.9 * Math.cbrt(s.ss) ** 2 * room * (s.stir > 0 ? 1 : 0.03) * dt);
      s.ss -= q; s.sd += q; if (s.ss < 0.03) { s.sd += s.ss; s.ss = 0; }
    }
    if (s.stir > 0) s.stir = Math.max(0, s.stir - dt);
    if (s.stage === 'filter') {
      const flow = Math.min(s.W - HELD, 14 * dt), c = s.sd / s.W;
      if (flow <= 1e-4) { s.stage = 'filtered'; s.left += s.ss; s.ss = 0; s.held = s.W; s.wetSalt = s.sd; s.W = s.sd = 0; }
      else { s.W -= flow; s.sd -= flow * c; d.W += flow; d.sd += flow * c; }
    }
    if (s.stage === 'heat') {
      const f = b.p.flame, q = Math.min(d.W, [1.6, 3, 6][f - 1] * dt), all = d.sd + d.ss; d.W -= q;
      if (d.W < 6 && f > 1) { const lost = all * [0, 0.0016, 0.014][f - 1] * q; d.sd = Math.max(0, d.sd - lost); if (!s.spit || s.t > s.spit) { b.sound('sizzle', f / 3); s.spit = s.t + 0.25; } }
      const most = d.W * saltSolubility(100) / 100; if (d.sd > most) { d.ss += d.sd - most; d.sd = most; }
      if (d.W <= 0.005) { d.W = 0; d.ss += d.sd; d.sd = 0; s.stage = 'done'; weigh(b, 'Sand', jar(b).sand + s.wetSalt + s.left); weigh(b, 'Salt', d.ss); }
    }
  },
  controls: [
    { id: 'water', label: 'Water to pour', unit: 'mL', min: 10, max: 100, step: 5, d: 0 },
    { id: 'flame', label: 'Flame', opts: [[1, 'Gentle'], [2, 'Medium'], [3, 'Fierce']] }],
  actions: [
    { id: 'weigh', label: 'Weigh the mixture', when: b => b.s.stage === 'jar' && !got(b, 'Mixture'), run(b) { const j = jar(b); weigh(b, 'Mixture', j.iron + j.sand + j.salt); } },
    { id: 'magnet', label: 'Lower the magnet', when: b => b.s.stage === 'jar' && !!got(b, 'Mixture'), run(b) { b.s.stage = 'magnet'; b.sound('click'); } },
    { id: 'pour', label: 'Tip into the beaker and pour water', when: b => b.s.stage === 'noiron', run(b) { Object.assign(b.s, { stage: 'water', W: b.p.water, ss: jar(b).salt }); b.sound('pour'); } },
    { id: 'stir', label: 'Stir', when: b => b.s.stage === 'water' && !(b.s.stir > 0) && b.s.ss > 0, run(b) { b.s.stir = 5; b.sound('stir'); } },
    { id: 'more', label: 'Add 10 mL of water', quiet: true, when: b => b.s.stage === 'water' && b.s.ss > 0 && b.s.W < 100, run(b) { b.s.W += 10; b.sound('pour', 0.6); } },
    { id: 'filter', label: 'Pour through the filter', when: b => b.s.stage === 'water' && !(b.s.stir > 0) && (b.s.ss === 0 || b.p.jar === 2), run(b) { b.s.stage = 'filter'; b.sound('pour'); } },
    { id: 'rinse', label: 'Rinse the sand', when: b => b.s.stage === 'filtered' && !(b.s.rinsed >= 2), run(b) { const s = b.s; s.rinsed = (s.rinsed ?? 0) + 1; s.W = s.held + 10; s.sd = s.wetSalt; s.held = s.wetSalt = 0; if (s.left > 0) { const q = Math.min(s.left, 3); s.left -= q; s.sd += q; } s.stage = 'filter'; b.sound('pour', 0.6); } },
    { id: 'heat', label: 'Light the burner', when: b => b.s.stage === 'filtered' && (b.s.rinsed || b.p.jar === 2), run(b) { b.s.stage = 'heat'; b.sound('light'); } },
    { id: 'again', label: 'Start this jar again', quiet: true, when: b => b.p.jar === 2 && b.s.stage === 'done', run(b) { b.rows = b.rows.filter(r => r.jar !== 2); b.rebuild(); } }],
  columns: [['jar', 'jar', 0], ['what', 'substance'], ['m', 'mass / g', 2]],

  steps: [
    { k: 'predict', t: 'You will split a jar of iron filings, sand and salt into three clean heaps and weigh each one. If you work carefully, how will the three masses add up?', opts: ['To clearly less than the mixture weighed', 'To the same as the mixture weighed', 'To more, because the salt was dissolved in water'], a: 1,
      why: 'Separating a mixture is a physical change. No substance is made or destroyed, so every gram is still somewhere. Dissolved salt was only hidden, not gone.' },
    { k: 'do', t: 'Begin as every analyst does, by weighing what you were given.', set: { jar: 1 }, focus: () => [-0.42, 0, 0.13], hint: 'Press the button that weighs the mixture.', done: b => !!got(b, 'Mixture') },
    { k: 'do', t: 'One of the three is magnetic. Wrap the magnet in paper, so the filings come off again, and lower it into the heap.', focus: () => [-0.42, 0, 0.16], hint: 'Press “Lower the magnet”.', done: b => !!got(b, 'Iron'), say: 'The iron leaves alone. A property that only one substance has is all you need.' },
    { k: 'choose', t: 'Sand and salt remain. Which difference between them will you use next?', opts: ['Salt is lighter in colour', 'Salt dissolves in water and sand does not', 'Sand melts more easily than salt'], a: 1, hint: 'Think of a property that would let one of them pass through a sheet of paper.', why: 'Solubility separates them. Dissolved salt slips through a filter as separate ions, while sand grains are far too big.' },
    { k: 'do', t: 'At 20 °C, 100 mL of water dissolves about 36 g of salt and no more. The jar holds somewhere between 9 g and 13 g. Choose your water, pour it in, and stir until no white crystals are left.', focus: () => [-0.17, 0, 0.13], hints: ['For 13 g you need at least 13 ÷ 36 × 100 = 36 mL.', 'Every extra millilitre must be boiled away later, so do not drown it. If crystals remain, add 10 mL more and stir again.'], done: b => b.s.stage === 'water' && b.s.ss === 0, say: b => `All dissolved in ${b.s.W} mL. The liquid is now a <b>solution</b>: salt is the solute and water the solvent.` },
    { k: 'do', t: 'Pour it through the filter paper. Then rinse the sand with a little clean water, because wet sand is still salty.', focus: () => [0.08, 0, 0.36], hint: 'Filter first. When the dripping stops, press “Rinse the sand”.', done: b => b.s.stage === 'filtered' && b.s.rinsed >= 1, say: 'The sand on the paper is the <b>residue</b>. The clear liquid in the dish is the <b>filtrate</b>.' },
    { k: 'do', t: 'Light the burner and boil away the water. The sand dries in a warm oven meanwhile. Watch the last few millilitres: a hot flame makes the salt spit.', set: { flame: 2 }, focus: () => [0.36, 0, 0.32], hint: 'Light the burner. Turn the flame to gentle when only a little water is left.', done: b => !!got(b, 'Salt'), reveal: true, say: b => `You recovered ${total(b).toFixed(2)} g of the ${got(b, 'Mixture').m.toFixed(2)} g you started with.` },
    { k: 'calc', t: 'Work out the percentage by mass of salt in the mixture.', unit: '%', sym: 'salt', ans: b => 100 * b.last(r => r.jar === 1 && r.what === 'Salt').m / b.last(r => r.jar === 1 && r.what === 'Mixture').m, tol: 0.012, hints: ['Divide the mass of the salt by the mass of the whole mixture, then multiply by 100.'], work: b => { const s = b.last(r => r.jar === 1 && r.what === 'Salt').m, m = b.last(r => r.jar === 1 && r.what === 'Mixture').m; return `${s.toFixed(2)} ÷ ${m.toFixed(2)} × 100 = ${(100 * s / m).toFixed(1)}%`; } },
    { k: 'challenge', t: 'Here is a second jar with a different recipe, and nobody to guide you. Recover all three so that each is within 3% of its true mass.', set: { jar: 2, water: 20, flame: 2 }, hints: ['The order is the same: weigh, magnet, water and stir, filter, rinse, heat.', 'Rinse twice if you like, and finish on a gentle flame.'], done: b => b.p.jar === 2 && !!got(b, 'Salt') && !fault(b), miss: b => got(b, 'Salt') ? fault(b) : null, say: b => `Iron ${got(b, 'Iron').m}, sand ${got(b, 'Sand').m}, salt ${got(b, 'Salt').m} grams. Together they make ${(100 * total(b) / got(b, 'Mixture').m).toFixed(1)}% of the jar. That is an analyst’s work.` },
  ],

  scene(k, b) {
    const X = { pan: -0.42, beak: -0.17, fun: 0.08, fire: 0.36 };
    const bal = k.balance([X.pan, 0, 0]), wg = k.dish([X.pan, 0.02, 0.066], 0.05);
    const beak = k.beaker([X.beak, 0, 0], 150), rod = k.group([X.beak, 0, 0.012]); k.cyl(0.0025, 0.16, 'clear', [0, 0, 0.08], 'z', rod); rod.rotation.x = 0.12;
    const st = k.stand([X.fun, 0.04, 0], 0.4); k.clamp(st, 0.24, 0.1, 0.03);
    const cone = k.group([X.fun, 0, 0.2]); k.clear(k.lathe([[0.004, -0.06], [0.004, 0], [0.042, 0.06]], 'clear', [0, 0, 0], cone)); const pap = k.lathe([[0.001, 0.004], [0.036, 0.054]], 'paper', [0, 0, 0.001], cone); pap.material = k.mark(pap).material.clone(); pap.material.side = k.THREE.DoubleSide;
    const pool = k.mark(k.clear(k.put(new k.THREE.CircleGeometry(1, 32), new k.THREE.MeshStandardMaterial({ color: '#9fcbd8', transparent: true, opacity: 0.55, roughness: 0.2, depthWrite: false }), [0, 0, 0], cone), 2));
    const drip = k.put(new k.THREE.CylinderGeometry(0.0012, 0.0012, 0.12, 8).rotateX(Math.PI / 2), 'clear', [X.fun, 0, 0.085]);
    const dish = k.dish([X.fun, 0, 0], 0.056); k.tripod([X.fire, 0, 0]); const fire = k.burner([X.fire, 0, 0]);
    const wash = k.reagent([-0.05, 0.2, 0], 'Water', '#dff1f0', { alpha: 0.3 }), steam = k.steam(22), bub = k.bubbles(60, 0.0032, '#ffffff', 0.75);
    k.box(0.13, 0.1, 0.001, 'paper', [-0.42, -0.2, 0.001]);
    const mag = k.group([0, 0, 0]), U = k.put(new k.THREE.TorusGeometry(0.02, 0.007, 12, 30, Math.PI).rotateX(Math.PI / 2), 'red', [0, 0, 0.045], mag); for (const x of [-0.02, 0.02]) { k.cyl(0.007, 0.03, 'red', [x, 0, 0.03], 'z', mag); k.cyl(0.0072, 0.014, 'steel', [x, 0, 0.008], 'z', mag); }
    const NI = 80, NS = 90, ND = 110, gr = k.grains(NI + NS + ND, 0.0022), R = Array.from({ length: NI + NS + ND }, () => [Math.random() * 6.283, Math.sqrt(Math.random()), Math.random()]);
    R.forEach((_, i) => gr.color(i, i < NI ? '#2e3236' : i < NI + NS ? '#fbfaf5' : ['#c9a25e', '#b98f4c', '#d8b877'][i % 3]));
    const heap = (q, x, y, z, r, h) => { const u = q[1]; return [x + Math.cos(q[0]) * u * r, y + Math.sin(q[0]) * u * r, z + (1 - u) * h * q[2] + 0.002]; };
    k.tap(mag, () => b.act('magnet'), 0.05, [0, 0, 0.03]); k.tap(beak.g, () => { b.act('pour'); b.act('stir'); }, 0.05, [0, 0, 0.04]); k.tap(cone, () => { b.act('filter'); b.act('rinse'); }, 0.05, [0, 0, 0.03]); k.tap(fire.g, () => b.act('heat'), 0.05, [0, 0, 0.05]);
    let T = 0;
    return { update(dt) {
      T += dt; const s = b.s, d = s.dish, j = jar(b), st0 = s.stage, dry = st0 === 'heat' || st0 === 'done';
      const inJar = ['jar', 'magnet', 'noiron'].includes(st0), mass = inJar ? j.salt + j.sand + (s.mag > 0.45 ? 0 : j.iron) : 0; bal.set(got(b, 'Mixture') || st0 !== 'jar' ? mass.toFixed(2) + ' g' : '––', '');
      // magnet: down, up, across to the paper
      const u = s.mag, busy = st0 === 'magnet', q = busy ? u : u >= 1 ? 1 : -1, ease = x => x * x * (3 - 2 * x), cl = x => ease(Math.min(1, Math.max(0, x)));
      const mp = q < 0 ? [-0.56, 0.12, 0.0] : [X.pan - 0.14 * (1 - cl(u / 0.18)) * 1 + 0, 0.02 + (0.1 - 0) * (1 - cl(u / 0.18)) - 0.22 * cl((u - 0.65) / 0.25), 0.082 + 0.1 * (1 - cl((u - 0.15) / 0.2)) + 0.12 * cl((u - 0.45) / 0.2) - 0.19 * cl((u - 0.8) / 0.2)]; if (u >= 1) { mp[0] = -0.53; mp[1] = -0.16; mp[2] = 0; } mag.position.set(...mp);
      const stirring = s.stir > 0; rod.visible = st0 === 'water'; if (stirring) { rod.position.x = X.beak + Math.cos(T * 9) * 0.014; rod.position.y = Math.sin(T * 9) * 0.014; }
      const fl = st0 === 'filter'; beak.set(st0 === 'water' ? s.W : fl ? Math.max(0, s.W - 16) : 0, '#9fcbd8', 0.5); pool.visible = fl && s.W > HELD + 0.3; if (pool.visible) { const q = Math.min(1, (s.W - HELD) / 14); pool.position.z = 0.012 + q * 0.026; pool.scale.setScalar(0.011 + q * 0.0185); }
      for (let i = 0; i < R.length; i++) { const r = R[i]; let p, z = 1;
        if (i < NI) { p = u < 0.4 ? heap(r, X.pan, 0.02, 0.072, 0.032, 0.018) : u < 0.9 && busy ? [mp[0] + (i % 2 ? 0.02 : -0.02) + Math.cos(r[0]) * 0.011 * r[1], mp[1] + Math.sin(r[0]) * 0.011 * r[1], mp[2] + 0.004 * r[2] - 0.002] : heap(r, -0.42, -0.2, 0.001, 0.028, 0.014); }
        else { const salt = i < NI + NS;
          if (inJar) p = heap(r, X.pan, 0.02, 0.072, 0.034, 0.02);
          else if (st0 === 'water') { const w = stirring ? T * 7 : 0, a = r[0] + w; p = [X.beak + Math.cos(a) * r[1] * 0.026, Math.sin(a) * r[1] * 0.026, 0.006 + (stirring ? r[2] * 0.02 : r[2] * 0.005)]; if (salt) z = Math.cbrt(s.ss / j.salt); }
          else if (salt) { const m = d.ss / j.salt; if (m > 0.01) { p = heap(r, dry ? X.fire : X.fun, 0, dry ? 0.181 : 0.002, 0.036, 0.01); z = Math.min(1, Math.cbrt(m)); } else { p = [0, 0, -1]; z = 0; } }
          else { const h = r[2] * 0.03; p = [X.fun + Math.cos(r[0]) * r[1] * (0.004 + h * 0.68), Math.sin(r[0]) * r[1] * (0.004 + h * 0.68), 0.208 + h]; } }
        gr.at(i, ...p, z); } gr.done();
      drip.visible = st0 === 'filter'; dish.g.position.set(dry ? X.fire : X.fun, 0, dry ? 0.176 : 0); dish.set(d.W, '#9fcbd8', 0.55);
      fire.set(st0 === 'heat' ? [0.3, 0.6, 1][b.p.flame - 1] : 0); fire.update(dt); const boil = st0 === 'heat' && d.W > 0; steam.update(dt, boil ? 4 + b.p.flame * 4 : 0, [X.fire, 0, 0.2], 0.03); bub.update(dt, boil ? 25 * b.p.flame : 0, [X.fire, 0, 0.18], 0.178 + dish.level, 0.026);
    } };
  },
};
