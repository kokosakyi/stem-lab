// Chapter 1. Measurement
import { make, S, O, W, M, F, P, Q, D, X, Z, n, G, rad, round, jitter, rnd, pickOne, clamp } from '../make.js';

const THINGS = { coin: ['Coin', 'gold'], marble: ['Marble', 'blue'], rod: ['Steel rod', 'steel'] };
const METAL = { aluminium: ['Aluminium', 2.70, 'alu'], brass: ['Brass', 8.50, 'brass'], iron: ['Iron', 7.87, 'iron'], lead: ['Lead', 11.34, 'lead'] };
const LIQ = { water: ['Water', 1.00, '#7fb4c9'], oil: ['Olive oil', 0.91, '#c9b13a'], brine: ['Strong brine', 1.18, '#a9c9c0'], glycerine: ['Glycerine', 1.26, '#e6dcc0'] };
const ROUND = { coin: ['Coin', 2.4, 'gold', 0.004], jar: ['Jam jar', 7.1, 'glassy', 0.09], can: ['Paint tin', 15.3, 'steel', 0.16], plate: ['Plate', 24.6, 'white', 0.012], wheel: ['Toy wheel', 11.2, 'red', 0.03] };

export default [
make({
  id: 'vernier', ch: 1, name: 'Vernier calipers and the micrometer', tag: 'Read a length to a tenth, then a hundredth, of a millimetre.',
  chalk: ['reading = main scale + vernier', 'vernier: 0.1 mm', 'micrometer: 0.01 mm'],
  p: { thing: 'coin', tool: 'vernier' }, secret: () => ({ size: { coin: rnd(21.2, 24.8, 0.1), marble: rnd(14.2, 17.8, 0.1), rod: rnd(7.12, 9.88, 0.01) } }),
  view: { at: [0, 0, 0.26], w: 1.02, h: 0.6, el: 9 }, T: 0, go: 'Close the jaws and note it',
  ctl: [O('tool', 'Instrument', [['vernier', 'Vernier calipers'], ['micro', 'Micrometer']]), O('thing', 'Between the jaws', Object.entries(THINGS).map(([k, v]) => [k, v[0]]))],
  read: b => ({ thing: THINGS[b.p.thing][0], tool: b.p.tool === 'micro' ? 'micrometer' : 'vernier' }), cols: [['thing', 'object'], ['tool', 'measured with']],
  scene(k, b) {
    const pan = k.panel([0, 0.12, 0.06], 1.0, 0.42, { px: 1000 }); k.box(0.42, 0.02, 0.03, 'steel', [0, -0.14, 0.05]); k.box(0.02, 0.02, 0.09, 'steel', [-0.2, -0.14, 0.02 + 0.03]);
    const jaw = k.box(0.05, 0.026, 0.09, 'alu', [0, -0.14, 0.05]), ob = Object.fromEntries(Object.entries(THINGS).map(([t, v]) => [t, k.cyl(0.02, 0.012, v[1], [0, -0.14, 0.03], 'y')]));
    return () => {
      const s = b.p.size[b.p.thing], w = s / 250; jaw.position.x = -0.19 + w + 0.025; for (const t in ob) { ob[t].visible = t === b.p.thing; ob[t].scale.set(w / 0.04, 1, w / 0.04); ob[t].position.x = -0.19 + w / 2; ob[t].position.z = Math.max(0.045, w / 2 + 0.003); }
      pan.draw(b.p.tool + s, (c, W, H) => {
        c.fillStyle = '#e9e2cf'; c.fillRect(0, 0, W, H); const T = (t, x, y, z = 26, a = 'center') => k.text(c, t, x, y, z, '#1b2733', a); c.strokeStyle = '#1b2733';
        if (b.p.tool === 'vernier') {
          const px = 52, a = Math.floor(s) - 4, X0 = 60; c.lineWidth = 2; T('main scale, millimetres', W / 2, 40, 24); c.fillStyle = '#cfd6da'; c.fillRect(0, 60, W, 150); c.fillStyle = '#b9c2c8'; c.fillRect(X0 + (s - a) * px - 30, 210, 9 * px + 60, 130);
          for (let i = 0; i <= 18; i++) { const v = a + i, x = X0 + i * px; c.beginPath(); c.moveTo(x, 210); c.lineTo(x, v % 10 === 0 ? 120 : v % 5 === 0 ? 145 : 165); c.stroke(); if (v % 5 === 0) T(v, x, 110, 32); }
          for (let i = 0; i <= 10; i++) { const x = X0 + (s - a) * px + i * 0.9 * px; c.beginPath(); c.moveTo(x, 210); c.lineTo(x, i % 5 ? 250 : 268); c.stroke(); if (i % 5 === 0) T(i, x, 300, 30); }
          T('vernier, tenths', X0 + (s - a) * px + 4.5 * px, 332, 22); T('Main mark just left of vernier 0, then the vernier line that meets a main line.', W / 2, 392, 27);
        } else {
          const main = Math.floor(s * 2) / 2, th = (s - main) * 100, px = 46, edge = 60 + s * px; T('sleeve: half millimetres', 250, 50, 24); c.fillStyle = '#cfd6da'; c.fillRect(0, 130, edge, 130); c.lineWidth = 3; c.beginPath(); c.moveTo(60, 195); c.lineTo(edge, 195); c.stroke(); c.lineWidth = 2;
          for (let i = 0; i <= s * 2; i++) { const x = 60 + i * px / 2; if (x > edge) break; c.beginPath(); c.moveTo(x, 195); c.lineTo(x, i % 2 ? 225 : 165); c.stroke(); if (i % 10 === 0) T(i / 2, x, 155, 28); }
          c.fillStyle = '#aeb8bf'; c.fillRect(edge, 70, 330, 250); for (let i = -6; i <= 6; i++) { const v = Math.round(th) + i, y = 195 + (th - v) * 20; const q = (v + 50) % 50; c.beginPath(); c.moveTo(edge, y); c.lineTo(edge + (q % 5 ? 30 : 52), y); c.stroke(); if (q % 5 === 0) T(q, edge + 82, y + 9, 28); }
          T('thimble: hundredths', edge + 220, 60, 24); T('Last half millimetre showing on the sleeve, plus the thimble line on the axis.', W / 2, 392, 26);
        }
      });
    };
  },
  steps: [
    W('A plastic ruler has millimetre marks. How finely can a vernier calliper divide a millimetre?', ['Into 2', 'Into 10', 'Into 1000'], 1, 'The sliding scale has ten divisions squeezed into nine millimetres. Only one of its lines can meet a main line at a time, and that line counts the tenths.'),
    D('Close the vernier calipers on the coin. The board shows the scales magnified.', [{ tool: 'vernier', thing: 'coin' }], { set: { tool: 'vernier', thing: 'coin' }, reveal: true }),
    Q('Read the diameter of the coin from the board.', 'd', 'mm', b => b.p.size.coin, b => `main scale ${Math.floor(b.p.size.coin + 1e-6)} mm, vernier line ${Math.round((b.p.size.coin % 1) * 10) % 10}: ${b.p.size.coin.toFixed(1)} mm`, '', { tol: 0, abs: 0.051, set: { tool: 'vernier', thing: 'coin' }, lock: ['tool', 'thing'], hints: ['The main-scale mark just left of the vernier 0 gives the whole millimetres.', 'Now look along the vernier for the line that runs straight into a main line. Its number is the tenths.'] }),
    Q('Now the marble.', 'd', 'mm', b => b.p.size.marble, b => `${b.p.size.marble.toFixed(1)} mm`, '', { tol: 0, abs: 0.051, set: { tool: 'vernier', thing: 'marble' }, lock: ['tool', 'thing'], hints: ['Whole millimetres first, then the vernier line that lines up.'] }),
    Q('The steel rod deserves the micrometer. One turn of its thimble moves it 0.50 mm and is divided into 50. Read it to a hundredth of a millimetre.', 'd', 'mm', b => b.p.size.rod, b => { const s = b.p.size.rod, m = Math.floor(s * 2 + 1e-6) / 2; return `sleeve ${m.toFixed(1)} mm + thimble ${((s - m)).toFixed(2)} mm = ${s.toFixed(2)} mm`; }, 'A hundredth of a millimetre is about a tenth of the width of a hair.', { tol: 0, abs: 0.011, big: true, set: { tool: 'micro', thing: 'rod' }, lock: ['tool', 'thing'], hints: ['The marks below the axis are the half millimetres. Do not miss one.', 'Sleeve reading + thimble number × 0.01 mm.'] }),
  ],
  lesson: [
    ['p', 'A ruler is honest to about half a millimetre. Beyond that your eye is guessing. Two old and clever instruments go further, and neither needs a battery.'],
    ['h', 'The vernier'], ['p', 'Pierre Vernier described his sliding scale in 1631. Its ten divisions cover only nine millimetres, so each is 0.1 mm short. Slide it along by 0.3 mm and the third line meets a line of the main scale. The number of the meeting line <i>is</i> the number of tenths.'],
    ['fig', 'scale', 'Ten vernier divisions span nine on the main scale.', {}],
    ['ex', 'The vernier zero lies between 23 and 24 mm, and vernier line 6 meets a main line. What is the length?', '23 + 6 × 0.1 = 23.6 mm.'],
    ['h', 'The micrometer screw'], ['p', 'A screw turns a small movement into a large one. One full turn of the thimble advances the spindle 0.50 mm. The rim is divided into 50, so each division is $0.50 ÷ 50 = 0.01$ mm.'],
    ['tip', 'Always check the <b>zero error</b>. Close the empty jaws. If the scale reads +0.02 mm instead of zero, take 0.02 mm away from every reading.'],
    ['tip', 'Measure a wire in several places and in two directions at right angles, then average. It may not be perfectly round.'],
    ['deep', 'Both devices work by <i>comparison of near-equal steps</i>. The same trick returns as beats in sound and as moiré fringes in light, where two nearly equal waves reveal their tiny difference as a slow, visible pattern.'],
  ],
  exam: [
    ['A vernier zero sits just past 41 mm and vernier line 7 meets a main line. What is the reading?', 41.7, 'mm', '41 + 0.7 = 41.7 mm.', 0.001],
    ['A micrometer sleeve shows 5.5 mm and the thimble reads 32. What is the reading?', 5.82, 'mm', '5.5 + 0.32 = 5.82 mm.', 0.001],
    ['A micrometer reads +0.03 mm with its jaws closed. A wire then reads 1.25 mm. What is its true diameter?', ['1.22 mm', '1.25 mm', '1.28 mm'], 0, 'Subtract the zero error: 1.25 − 0.03 = 1.22 mm.'],
    ['Which instrument suits the thickness of a sheet of card?', ['Metre rule', 'Vernier calipers', 'Micrometer'], 2, 'Card is a few tenths of a millimetre thick, so only the micrometer gives several significant figures.'],
  ],
}),
make({
  id: 'density', ch: 1, name: 'Density of solids', tag: 'Weigh it, drown it, name it.',
  chalk: ['density = mass ÷ volume', 'ρ = m / V', 'volume by displacement'],
  p: { what: 'brass', mystery: 0 }, secret: () => ({ vol: { aluminium: rnd(30, 45, 0.5), brass: rnd(18, 30, 0.5), iron: rnd(18, 32, 0.5), lead: rnd(12, 20, 0.5) }, hid: pickOne(Object.keys(METAL)), hv: rnd(20, 35, 0.5) }),
  T: 2.2, go: 'Lower it into the water', view: { at: [0.02, 0, 0.17], w: 0.95, h: 0.5 },
  ctl: [O('what', 'Specimen', Object.entries(METAL).map(([k, v]) => [k, v[0]]))],
  read(b) { const h = b.p.mystery, m = h ? b.p.hid : b.p.what, V = h ? b.p.hv : b.p.vol[m]; return { what: h ? 'crown' : METAL[m][0], m: n(V * METAL[m][1], 0.05, 1), v1: 50, v2: n(50 + V, 0.12, 1) }; },
  cols: [['what', 'specimen'], ['m', 'mass / g', 1], ['v1', 'water / cm³', 0], ['v2', 'with it / cm³', 1]],
  scene(k, b) {
    const bal = k.balance([-0.28, 0, 0]), cyl = k.beaker([0.2, 0, 0.012], 0.045, 0.3); k.cyl(0.07, 0.012, 'walnut', [0.2, 0, 0.006]); k.ruler(0.28, 0.016, [0.152, -0.02, 0.014], 'z'); const st = k.rope(0.0012, 'string'); k.stand([0.2, 0.14, 0], 0.48, 0.14);
    const ob = Object.fromEntries(Object.entries(METAL).map(([m, v]) => [m, k.rbox(0.045, 0.045, 0.045, v[2], [0, 0, 0])])), crown = k.group(); k.cyl(0.028, 0.022, 'gold', [0, 0, 0], 'z', crown); for (let i = 0; i < 6; i++) k.sph(0.0065, 'gold', [0.024 * Math.cos(i * 1.047), 0.024 * Math.sin(i * 1.047), 0.017], crown);
    return () => { const h = b.p.mystery, m = h ? b.p.hid : b.p.what, V = h ? b.p.hv : b.p.vol[m], run = b.running || b.s.fin, t = b.sim.time, d = run ? clamp(t / 1.4, 0, 1) : 0, o = h ? crown : ob[m]; for (const q in ob) ob[q].visible = !h && q === m; crown.visible = !!h;
      const wet = clamp((d - 0.45) / 0.35, 0, 1); cyl.fill((50 + V * wet) / 110); o.position.set(run ? 0.2 : -0.28, run ? 0 : 0.01, run ? 0.42 - d * 0.34 : bal.top + (h ? 0.012 : 0.0235)); st.mesh.visible = run; if (run) st.set([0.2, 0, o.position.z + 0.02], [0.2, 0, 0.43]); bal.set(run ? '0.0 g' : (V * METAL[m][1]).toFixed(1) + ' g'); };
  },
  steps: [
    W('A lump of lead and a lump of aluminium have the same volume. Which pushes the water level up further?', ['The lead, because it is heavier', 'The aluminium', 'Both the same'], 2, 'The water only has to make room. The rise depends on volume alone, and weight has nothing to do with it.'),
    M('Weigh each of the four metals, then lower it into the measuring cylinder. The water starts at 50 cm³.', 'what', 4, Object.keys(METAL).map(what => ({ what })), { reveal: true, hint: 'Choose a specimen, then press the button. Repeat for all four.' }),
    Q('Take the last row. Volume is the rise in level. What is the density of that metal?', 'ρ', 'g cm⁻³', b => { const r = b.rows.at(-1); return r.m / (r.v2 - r.v1); }, b => { const r = b.rows.at(-1); return `ρ = ${r.m} ÷ (${r.v2} − 50) = ${(r.m / (r.v2 - 50)).toFixed(2)} g cm⁻³`; }, 'Multiply by 1000 to get kilograms per cubic metre.', { hints: ['Volume = second level − 50 cm³.', 'Density = mass ÷ volume.'] }),
    D('A goldsmith swears this little crown is solid gold, 19.3 g cm⁻³. Measure it.', [{}], { set: { mystery: 1 }, lock: ['what'], hint: 'Press the button.' }),
    Z('What is under the gilding? Aluminium is 2.7, iron 7.9, brass 8.5 and lead 11.3 g cm⁻³.', Object.values(METAL).map(v => v[0]), b => Object.keys(METAL).indexOf(b.p.hid), b => { const r = b.rows.at(-1); return `${r.m} ÷ ${(r.v2 - 50).toFixed(1)} = ${(r.m / (r.v2 - 50)).toFixed(1)} g cm⁻³. The goldsmith has some explaining to do.`; }, { hint: 'Work out mass ÷ rise in level for the crown.' }),
  ],
  lesson: [
    ['p', 'Is lead heavier than feathers? A sackful of feathers outweighs a lead shot. What we mean is that lead packs more mass into the same space. That is <b>density</b>, and it belongs to the material and not to the lump.'],
    ['eq', 'ρ = \\frac{m}{V}'],
    ['p', 'A cube can be measured with a ruler. A crown cannot. The story goes that Archimedes, stepping into a full bath, saw that a body pushes aside exactly its own volume of water. Lower the object into a measuring cylinder and the rise in level is its volume, however strange its shape.'],
    ['fig', 'beaker', 'The rise in level is the volume of the block.', { block: 1, t: 'V₂', t2: 'V₁' }],
    ['ex', 'A 178 g key raises the water from 40.0 to 60.0 cm³. Find its density.', '$ρ = 178 ÷ 20.0 = 8.9$ g cm⁻³, which suggests copper.'],
    ['tip', 'To convert g cm⁻³ to kg m⁻³, multiply by 1000. Water is 1 g cm⁻³ or 1000 kg m⁻³.'],
    ['tip', 'Read the level at the <i>bottom</i> of the curved water surface, the meniscus, with your eye level with it.'],
    ['deep', 'Density hints at how atoms are packed and how heavy they are. A gold atom has about 7 times the mass of an aluminium atom and takes up nearly the same room, and gold is about 7 times as dense.'],
  ],
  exam: [
    ['A block 2.0 cm × 3.0 cm × 5.0 cm has a mass of 81 g. What is its density?', 81 / 30, 'g cm⁻³', 'V = 30 cm³, so ρ = 81 ÷ 30 = 2.7 g cm⁻³.'],
    ['Express 7.9 g cm⁻³ in kg m⁻³.', 7900, 'kg m⁻³', '7.9 × 1000 = 7900 kg m⁻³.'],
    ['A stone traps air bubbles as it goes into the water. The density you calculate will be', ['too high', 'too low', 'unaffected'], 1, 'The bubbles add to the measured volume, and dividing by a larger volume gives a smaller density.'],
    ['A cork floats. How could you still find its volume by displacement?', ['It cannot be done', 'Push it under with a thin needle', 'Use hot water'], 1, 'It must be fully submerged. A thin needle holds it down and displaces hardly any water itself.'],
  ],
}),
make({
  id: 'liquids', ch: 1, name: 'Density of liquids', tag: 'Let a graph subtract the beaker for you.',
  chalk: ['total mass = beaker + ρV', 'gradient = density', 'intercept = beaker'],
  p: { liq: 'oil', V: 40, tower: 0 }, secret: () => ({ mb: rnd(62, 88, 0.1) }), T: 1.2, go: 'Pour it in and weigh', view: { at: [0, 0, 0.17], w: 0.9, h: 0.46 },
  ctl: [O('liq', 'Liquid', Object.entries(LIQ).map(([k, v]) => [k, v[0]])), S('V', 'Volume poured', 'cm³', 20, 200, 10)],
  read: b => ({ liq: LIQ[b.p.liq][0], V: b.p.V, m: n(b.p.mb + LIQ[b.p.liq][1] * b.p.V, 0.15, 1) }), cols: [['liq', 'liquid'], ['V', 'V / cm³', 0], ['m', 'total mass / g', 1]],
  scene(k, b) { const bal = k.balance([0, 0, 0]), bk = k.beaker([0, 0.01, bal.top], 0.055, 0.15), jugs = Object.entries(LIQ).map(([q, v], i) => { const j = k.beaker([[-0.36, -0.24, 0.24, 0.36][i], 0.12, 0], 0.045, 0.13, v[2]); k.plate(v[0], [[-0.36, -0.24, 0.24, 0.36][i], 0.06, 0.02], 0.08); return j; });
    return () => { const f = b.s.fin ? 1 : b.running ? clamp(b.sim.time / 0.9, 0, 1) : 0; bk.tint(LIQ[b.p.liq][2]); bk.fill(b.p.V * f / 230); bal.set((b.p.mb + LIQ[b.p.liq][1] * b.p.V * f).toFixed(1) + ' g'); jugs.forEach((j, i) => j.fill(Object.keys(LIQ)[i] === b.p.liq ? 0.8 - 0.3 * f * b.p.V / 200 : 0.8)); }; },
  steps: [
    W('You plot total mass (beaker plus oil) against volume of oil. Where does the line cross the mass axis?', ['At zero', 'At the mass of the empty beaker', 'At the density of oil'], 1, 'With no oil in it, the balance still carries the beaker. The intercept weighs it for you.'),
    M('Weigh five different volumes of olive oil. Spread them out.', 'V', 5, [20, 60, 100, 150, 200].map(V => ({ V })), { where: r => r.liq === 'Olive oil', gap: 15, set: { liq: 'oil' }, lock: ['liq'], hint: 'Move the slider, then pour. Volumes 20 cm³ or more apart are best.' }),
    F('Plot total mass against volume and lay the ruler along the points. Set both ends.', ['V / cm³', r => r.V], ['m / g', r => r.m], false, 'g cm⁻³', { where: r => r.liq === 'Olive oil', reveal: true }),
    Q('What is the density of olive oil?', 'ρ', 'g cm⁻³', b => b.fit.m, b => `ρ = gradient = ${b.fit.m.toFixed(3)} g cm⁻³`, b => `Your intercept, ${b.fit.c.toFixed(1)} g, is the empty beaker. It really weighs ${b.p.mb.toFixed(1)} g.`, { truth: 0.91, tt: 0.03 }),
    Z('Brine is 1.18 and glycerine 1.26 g cm⁻³. All four liquids are poured gently into one tall jar. What is the order from bottom to top?', ['Oil, water, brine, glycerine', 'Glycerine, brine, water, oil', 'Water, brine, oil, glycerine'], 1, 'The densest sinks to the bottom and the lightest floats on top. (Given time, the watery ones would mix.)', { hint: 'Heaviest for its size goes lowest.' }),
  ],
  lesson: [
    ['p', 'You cannot put a spoonful of oil straight on a balance. It must sit in something, and that something has a mass of its own. You could weigh the beaker first and subtract. A graph does the subtraction for you, and spreads your errors out as well.'],
    ['eq', 'm_{\\t{total}} = ρV + m_{\\t{beaker}}'], ['p', 'Compare this with $y = mx + c$. Plot total mass upward and volume along. The <b>gradient</b> is the density and the <b>intercept</b> is the beaker.'],
    ['fig', 'plot', 'The line starts at the mass of the empty beaker.', { k: 'offset', x: 'V', y: 'm', t: 'gradient = ρ', ty: 98 }],
    ['ex', 'A beaker holds 50 cm³ of liquid and weighs 130 g in all. With 150 cm³ it weighs 250 g. Find the density and the beaker’s mass.', '$ρ = (250 − 130) ÷ (150 − 50) = 1.2$ g cm⁻³. Beaker: $130 − 1.2 × 50 = 70$ g.'],
    ['h', 'Floating'], ['p', 'A body floats if it is less dense than the liquid. Ice, at 0.92, floats in water with about nine tenths hidden. That is why the danger of an iceberg is mostly out of sight.'],
    ['tip', 'When asked for a gradient, use two points <i>on the line</i>, far apart. Do not use two of your measured points unless they lie on it, and show the triangle.'],
    ['deep', 'Water is densest at 4 °C. As a pond cools below that, the coldest water stays at the top and freezes there, leaving liquid beneath. Fish survive the winter because of a kink in a density graph.'],
  ],
  exam: [
    ['A 25 cm³ sample of petrol has a mass of 18.5 g. What is its density?', 18.5 / 25, 'g cm⁻³', 'ρ = 18.5 ÷ 25 = 0.74 g cm⁻³.'],
    ['A graph of total mass against volume has gradient 1.03 and intercept 45. What does the 45 represent?', ['The density of the liquid', 'The mass of the container in grams', 'The volume of the container'], 1, 'At V = 0 only the container is on the balance.'],
    ['What mass has 2.0 m³ of water (1000 kg m⁻³)?', 2000, 'kg', 'm = ρV = 1000 × 2.0 = 2000 kg.'],
    ['An object of density 0.80 g cm⁻³ is put in a liquid of density 0.75 g cm⁻³. It will', ['float', 'sink', 'hover at any depth'], 1, 'It is denser than the liquid, so it sinks.'],
  ],
}),
make({
  id: 'reaction', ch: 1, name: 'Reaction time from a dropped ruler', tag: 'Catch a falling ruler and turn the distance into time.',
  chalk: ['d = ½gt²', 't = √(2d / g)', 'your nerves, measured'],
  p: { who: 'you' }, view: { at: [0, 0, 0.42], w: 0.8, h: 0.95, el: 5 }, speeds: [1],
  ctl: [O('who', 'Catcher', [['you', 'You'], ['cat', 'A cat'], ['tired', 'A tired student']])],
  init(b) { b.s.wait = b.p.who === 'you' ? 1.2 + Math.random() * 2.2 : 0.6; b.s.rt = b.p.who === 'cat' ? 0.07 + jitter(0.006) : 0.31 + jitter(0.03); },
  acts: [{ id: 'go', label: 'Get ready', run(b) { b.rebuild(); b.running = true; b.sound('click'); } }, { id: 'catch', label: 'Catch!', run(b) { if (!b.running || b.s.fin) return; if (b.sim.time < b.s.wait) { b.s.early = true; b.running = false; return; } b.s.caught = b.sim.time - b.s.wait; } }],
  bot(b) { b.act('go'); if (b.p.who === 'you') { b.advance(b.s.wait + 0.2 + Math.random() * 0.04); b.act('catch'); } },
  end: b => { const t = b.sim.time - b.s.wait; if (b.p.who !== 'you' && t >= b.s.rt) b.s.caught ??= b.s.rt; return b.s.caught !== undefined || t > 0.6; }, done: 'thud',
  read(b) { if (b.s.caught === undefined) return null; const d = 0.5 * G * b.s.caught ** 2 * 100; return { who: { you: 'you', cat: 'cat', tired: 'tired' }[b.p.who], d: n(d, 0.15, 1) }; }, cols: [['who', 'catcher'], ['d', 'fell / cm', 1]],
  scene(k, b) { const r = k.group(); k.ruler(1.0, 0.045, [0, -0.004, 0], 'z', r); k.stand([0.0, 0.14, 0], 0.98, 0.1, 0.94); const g = k.group([0, 0, 0.2]); for (const s of [-1, 1]) { k.rbox(0.055, 0.03, 0.022, 'cork', [s * 0.055, 0, 0], g); } const lamp = k.lamp([0.25, 0, 0], '#7be07b', 0.03);
    return () => { const t = b.running || b.s.fin ? (b.s.caught ?? Math.max(0, b.sim.time - b.s.wait)) : 0; r.position.z = 0.2 - 0.5 * G * t * t; if (r.position.z < -0.85) r.position.z = -0.85; const c = b.s.caught !== undefined; g.children.forEach((q, i) => q.position.x = (i ? 1 : -1) * (c ? 0.052 : 0.068)); lamp.set(b.running && b.sim.time > b.s.wait ? 1 : 0.05); }; },
  show: b => [b.s.early ? 'Too soon' : b.s.caught ? (0.5 * G * b.s.caught ** 2 * 100).toFixed(1) : b.running ? 'Wait' : 'Ready', b.s.caught ? 'cm fallen' : 'watch the ruler'], sp: [-0.3, -0.05, 0],
  steps: [
    W('A signal must travel from your eye to your brain, then to your fingers. About how long does a good catcher take?', ['0.002 s', '0.02 s', '0.2 s', '2 s'], 2, 'Nerves carry signals at about the speed of a racing car, and most of the time goes on thinking. About a fifth of a second is normal.'),
    M('Press “Get ready”. The ruler falls without warning. Press “Catch!” the instant it moves. Record five good catches.', () => 0, 1, [], { of: r => r.d + Math.random() * 1e-6, n: 5, gap: 0, where: r => r.who === 'you', set: { who: 'you' }, lock: ['who'], auto: 5, hint: 'If you press too soon the ruler is not released. If it falls right through, try again.', reveal: true }),
    Q('Average your five distances. What is your reaction time? Take care to use metres.', 't', 's', b => { const r = b.rows.filter(q => q.who === 'you'); return Math.sqrt(2 * r.reduce((s, q) => s + q.d, 0) / r.length / 100 / G); }, b => { const r = b.rows.filter(q => q.who === 'you'), d = r.reduce((s, q) => s + q.d, 0) / r.length; return `mean d = ${d.toFixed(1)} cm = ${(d / 100).toFixed(3)} m, so t = √(2 × ${(d / 100).toFixed(3)} ÷ 9.81) = ${Math.sqrt(2 * d / 100 / G).toFixed(3)} s`; }, 'A mouse button and a screen add a few hundredths of a second of their own, so your nerves are a little quicker than this.', { hints: ['Add the five distances and divide by five. Divide by 100 to get metres.', 'From d = ½gt², t = √(2d ÷ g).'] }),
    D('Now let a tired student have a go.', [{ who: 'tired' }], { set: { who: 'tired' }, lock: ['who'], hint: 'Press “Get ready” and watch.' }),
    Q('A car travels at 30 m s⁻¹. How far does it go during the tired student’s reaction time, before the brakes are even touched?', 'x', 'm', b => 30 * Math.sqrt(2 * b.rows.at(-1).d / 100 / G), b => { const t = Math.sqrt(2 * b.rows.at(-1).d / 100 / G); return `t = ${t.toFixed(2)} s, so x = 30 × ${t.toFixed(2)} = ${(30 * t).toFixed(1)} m`; }, 'That is the thinking distance. The braking distance comes on top of it.', { hints: ['Find the reaction time first, then distance = speed × time.'] }),
  ],
  lesson: [
    ['p', 'Your reaction time is too short for a hand-held stopwatch, for a neat reason. Whoever works the watch has a reaction time too. Instead we let gravity keep time. A falling ruler covers a known distance in a known time.'],
    ['eq', 'd = \\frac{1}{2}gt^{2}    ⇒    t = \\sqrt{\\frac{2d}{g}}'],
    ['p', 'The ruler hangs between your open fingers. It is let go without warning, you pinch, and the mark you catch tells how far it fell while the news travelled to your brain and back.'],
    ['fig', 'plot', 'Catch distance grows with the square of the reaction time.', { k: 'sq', x: 't', y: 'd' }],
    ['ex', 'A ruler falls 18 cm before it is caught. What was the reaction time?', '$t = \\sqrt{2 × 0.18 ÷ 9.81} = 0.19$ s.'],
    ['h', 'Repeats and averages'], ['p', 'No two catches are alike. These are <b>random errors</b>: some high, some low. Averaging several readings lets them cancel. A result that is wildly out, because someone sneezed, is an <b>anomaly</b>. Leave it out of the average, and say that you did.'],
    ['tip', 'Stopping distance = thinking distance + braking distance. Double the speed and the thinking distance doubles, but the braking distance becomes <i>four</i> times as long, because kinetic energy depends on $v^{2}$.'],
    ['deep', 'Your touch reflexes bypass the brain. When you touch something hot, the spinal cord orders the hand away in about 0.05 s, and you feel the pain only afterwards.'],
  ],
  exam: [
    ['A ruler falls 0.20 m before it is caught. What is the reaction time?', Math.sqrt(0.4 / 9.81), 's', 't = √(2 × 0.20 ÷ 9.81) = 0.20 s.', 0.03],
    ['A driver has a reaction time of 0.70 s and travels at 20 m s⁻¹. What is the thinking distance?', 14, 'm', '20 × 0.70 = 14 m.'],
    ['Why take five readings and find the mean?', ['To remove systematic error', 'To reduce the effect of random error', 'To make the result exact'], 1, 'Random errors scatter both ways and partly cancel. A systematic error would remain.'],
    ['If speed doubles, the braking distance is about', ['the same', 'doubled', 'four times as long'], 2, 'The kinetic energy to be removed is four times greater, with the same braking force.'],
  ],
}),
make({
  id: 'uncertainty', ch: 1, name: 'Uncertainty and error', tag: 'Every reading is a little wrong. Find out by how much.',
  chalk: ['mean ± half the range', '% uncertainty = Δx / x × 100', 'multiply → add percentages'],
  p: { tool: 'hand' }, secret: () => ({ T: rnd(1.42, 1.78, 0.01) }), T: 0, go: 'Time one swing', view: { at: [0, 0, 0.36], w: 1.1, h: 0.85 },
  ctl: [O('tool', 'Method', [['hand', 'Stopwatch, one swing'], ['ten', 'Stopwatch, ten swings'], ['gate', 'Light gate']])],
  read(b) { const t = b.p.tool; return { tool: { hand: 'one swing', ten: 'ten ÷ 10', gate: 'light gate' }[t], T: t === 'hand' ? n(b.p.T, 0.09, 2) : t === 'ten' ? n(b.p.T, 0.009, 3) : n(b.p.T, 0.0006, 3) }; }, cols: [['tool', 'method'], ['T', 'period / s', 3]],
  scene(k, b) { k.stand([-0.25, 0.1, 0], 0.75, 0.1); const s = k.rope(0.0014, 'string'), bob = k.sph(0.026, 'brass'), pan = k.panel([0.22, 0.1, 0.02], 0.5, 0.4); let t = 0;
    return dt => { t += dt || 0; const a = 0.22 * Math.sin(2 * Math.PI * t / b.p.T), L = 0.56; bob.position.set(-0.25 + L * Math.sin(a), 0, 0.7 - L * Math.cos(a)); s.set([-0.25, 0, 0.7], bob.position.toArray());
      pan.draw(b.rows.length + 'r', (c, W, H) => { c.fillStyle = '#f6efdc'; c.fillRect(0, 0, W, H); k.text(c, 'Every reading, as a dot', W / 2, 40, 30); const lo = b.p.T - 0.3, X = v => 40 + (v - lo) / 0.6 * (W - 80); ['one swing', 'ten ÷ 10', 'light gate'].forEach((m, i) => { const y = 150 + i * 125; c.strokeStyle = '#8d7552'; c.lineWidth = 2; c.beginPath(); c.moveTo(40, y); c.lineTo(W - 40, y); c.stroke(); k.text(c, m, 44, y - 52, 26, '#6a4f35', 'left'); b.rows.filter(r => r.tool === m).forEach((r, j) => { c.fillStyle = 'rgba(166,35,28,.75)'; c.beginPath(); c.arc(X(r.T), y - 10 - (j % 4) * 11, 8, 0, 7); c.fill(); }); }); }); }; },
  steps: [
    W('Five people time the same swing with stopwatches. What will they get?', ['Five identical answers', 'Answers scattered around the true value', 'Answers that are all too large'], 1, 'Each press is a little early or a little late. The scatter is the honest measure of how well you know the answer.'),
    M('Time one swing with the stopwatch six times.', r => r.T + Math.random() * 1e-6, 6, [], { gap: 0, where: r => r.tool === 'one swing', set: { tool: 'hand' }, lock: ['tool'], auto: 6, hint: 'Just press the button six times.', reveal: true }),
    Q('Use half the range as the uncertainty: (largest − smallest) ÷ 2. What is it for your six readings?', 'ΔT', 's', b => { const a = b.rows.filter(r => r.tool === 'one swing').map(r => r.T); return (Math.max(...a) - Math.min(...a)) / 2; }, b => { const a = b.rows.filter(r => r.tool === 'one swing').map(r => r.T); return `ΔT = (${Math.max(...a)} − ${Math.min(...a)}) ÷ 2 = ${((Math.max(...a) - Math.min(...a)) / 2).toFixed(2)} s`; }, '', { abs: 0.006, hints: ['Find the largest and the smallest of the six.'] }),
    M('Now time ten swings and divide by ten. Do this six times and watch the dots on the board.', r => r.T + Math.random() * 1e-6, 6, [], { gap: 0, where: r => r.tool === 'ten ÷ 10', set: { tool: 'ten' }, lock: ['tool'], auto: 6, hint: 'Press the button six times.', say: 'The same thumbs, a tenth of the scatter. The error of starting and stopping is now shared among ten swings.' }),
    Q('The length of the pendulum is 0.60 m ± 1%, and your period has an uncertainty of 2%. Since g = 4π²L ÷ T², what is the percentage uncertainty in g?', 'Δg', '%', () => 5, () => '1% + 2 × 2% = 5%', 'Squaring a quantity doubles its percentage uncertainty.', { hints: ['When quantities are multiplied or divided, add their percentage uncertainties.', 'T is squared, so its 2% counts twice.'] }),
  ],
  lesson: [
    ['p', 'A measurement without an uncertainty is only half a measurement. “The table is 1.20 m long” claims too much. “1.20 m ± 0.01 m” tells the truth, and says how far to trust it.'],
    ['h', 'Two kinds of error'], ['p', '<b>Random errors</b> scatter readings both ways. Repeat and average to shrink them. <b>Systematic errors</b> push every reading the same way: a zero error, a stretched tape, a slow clock. No amount of repeating helps. You must find the cause.'],
    ['p', 'A result is <b>precise</b> if repeated readings agree closely. It is <b>accurate</b> if it is close to the true value. A clock that is always exactly seven minutes fast is precise and not accurate.'],
    ['h', 'Putting a number on it'], ['p', 'Take several readings. The best value is the mean. A simple estimate of the uncertainty is half the range.'], ['eq', 'Δx = \\frac{x_{\\t{max}} − x_{\\t{min}}}{2}'],
    ['p', 'Then the percentage uncertainty is $Δx ÷ x × 100$.'],
    ['h', 'Combining uncertainties'], ['p', 'Adding or subtracting quantities: <i>add the absolute</i> uncertainties. Multiplying or dividing: <i>add the percentage</i> uncertainties. Raising to a power: <i>multiply</i> the percentage by the power.'],
    ['ex', 'A square has side 5.0 cm ± 2%. Find its area and uncertainty.', 'Area = 25 cm². Uncertainty = 2 × 2% = 4%, which is 1 cm². So 25 ± 1 cm².'],
    ['tip', 'Do not write more figures than you have earned. A result of 9.7834 ± 0.2 should be written 9.8 ± 0.2.'],
    ['deep', 'If you average $N$ readings, the random error of the mean shrinks only as $1/\\sqrt{N}$. To halve it you need four times as many readings. It is nearly always better to improve the method than to repeat a poor one.'],
  ],
  exam: [
    ['Readings of a length are 12.1, 12.4, 12.3 and 12.0 cm. Using half the range, what is the uncertainty?', 0.2, 'cm', '(12.4 − 12.0) ÷ 2 = 0.2 cm.'],
    ['A mass is 50 g ± 1 g. What is the percentage uncertainty?', 2, '%', '1 ÷ 50 × 100 = 2%.'],
    ['Speed = distance ÷ time. The distance is known to 3% and the time to 4%. What is the uncertainty in the speed?', ['1%', '4%', '7%', '12%'], 2, 'Percentages add for a quotient: 3 + 4 = 7%.'],
    ['An ammeter reads 0.05 A when disconnected. This is', ['a random error', 'a systematic error', 'not an error'], 1, 'It is a zero error and shifts every reading by the same amount.'],
  ],
}),
make({
  id: 'findpi', ch: 1, name: 'Finding π from round things', tag: 'Wrap a string round anything and meet the same number.',
  chalk: ['C = πd', 'gradient of C against d', 'the same for every circle'],
  p: { what: 'can' }, T: 1.6, go: 'Wrap the tape round it', view: { at: [0, 0, 0.14], w: 1.05, h: 0.5, el: 20 },
  ctl: [O('what', 'Object', Object.entries(ROUND).map(([k, v]) => [k, v[0]]))],
  read: b => { const d = ROUND[b.p.what][1]; return { what: ROUND[b.p.what][0], d: n(d, 0.04, 1), C: n(Math.PI * d, 0.08, 1) }; }, cols: [['what', 'object'], ['d', 'd / cm', 1], ['C', 'C / cm', 1]],
  scene(k, b) { const o = {}; for (const [q, v] of Object.entries(ROUND)) o[q] = k.cyl(v[1] / 200, v[3], v[2], [0, 0, v[3] / 2]); const tape = k.line(120, '#a6231c', 0.0028), str = k.box(1, 0.012, 0.002, 'red', [0, -0.24, 0.002]); k.ruler(0.9, 0.03, [-0.45, -0.27, 0.02], 'x');
    return () => { const v = ROUND[b.p.what], r = v[1] / 200 + 0.003, f = b.s.fin ? 1 : b.running ? clamp(b.sim.time / 1.2, 0, 1) : 0; for (const q in o) o[q].visible = q === b.p.what; tape.mesh.visible = f > 0; tape.set(u => [r * Math.cos(u * f * 6.283 - 1.57), r * Math.sin(u * f * 6.283 - 1.57), Math.min(v[3] * 0.7, 0.05)]); str.scale.x = Math.max(0.001, Math.PI * v[1] / 100 * f); str.position.x = -0.45 + Math.PI * v[1] / 200 * f; }; },
  steps: [
    W('A string goes once round a coin. How many coin-widths long is it?', ['Exactly 3', 'A little more than 3', 'A little less than 4', 'It depends on the coin'], 1, 'It is 3.14159… widths, for every circle ever drawn.'),
    M('Measure the diameter and the circumference of all five objects.', 'what', 5, Object.keys(ROUND).map(what => ({ what })), { hint: 'Choose each object in turn and wrap the tape round it.', reveal: true }),
    F('Plot circumference against diameter. The line must pass through the origin, since a circle of no width has no edge.', ['d / cm', r => r.d], ['C / cm', r => r.C], true, '', {}),
    Q('C = πd is a straight line through the origin with gradient π. What is your value of π?', 'π', '', b => b.fit.m, b => `π = gradient = ${b.fit.m.toFixed(3)}`, b => `The accepted value is 3.1416. You are ${(Math.abs(b.fit.m / Math.PI - 1) * 100).toFixed(2)}% away, with a piece of string.`, { truth: Math.PI, tt: 0.06, tol: 0.01 }),
    Q('The Earth is 12 740 km across. How long a string would go once round it?', 'C', 'km', () => Math.PI * 12740, () => 'C = π × 12 740 = 40 020 km', 'If that string were just one metre longer, it would hover 16 cm off the ground all the way round. Try to prove it.', { tol: 0.01 }),
  ],
  lesson: [
    ['p', 'Measure the distance round any circle and the distance across it. Divide. You always get the same number, whether the circle is a coin or a planet. The Greeks proved it must be so, and the letter π has stood for it since 1706.'],
    ['eq', 'C = πd = 2πr     A = πr^{2}'],
    ['p', 'You could divide each pair of readings and average the results. A graph is better. It gives most weight to the large circles, whose measurements are proportionally the best, and it shows at a glance if one reading is out of line.'],
    ['fig', 'plot', 'Every circle lies on one line through the origin.', { k: 'line', x: 'd', y: 'C', t: 'gradient = π', ty: 98 }],
    ['ex', 'A wheel is 0.70 m across. How far does a bicycle travel in 100 turns?', 'One turn is $π × 0.70 = 2.2$ m, so 100 turns is 220 m.'],
    ['tip', 'When a graph is a straight line <i>through the origin</i>, say that the quantities are <b>directly proportional</b>. If it is straight but misses the origin, say only that the relationship is <b>linear</b>.'],
    ['tip', 'To reduce the uncertainty in $C$, wrap the thread round ten times and divide by ten.'],
    ['deep', 'Archimedes trapped π between polygons of 96 sides drawn inside and outside a circle, and showed that it lies between $3\\frac{10}{71}$ and $3\\frac{1}{7}$. Its decimals never end and never repeat.'],
  ],
  exam: [
    ['A pipe has a circumference of 22.0 cm. What is its diameter?', 22 / Math.PI, 'cm', 'd = C ÷ π = 22.0 ÷ 3.142 = 7.00 cm.'],
    ['A graph of C against r (radius) for circles has gradient', ['π', '2π', 'π/2'], 1, 'C = 2πr, so the gradient is 2π.'],
    ['Two quantities give a straight line that misses the origin. They are', ['directly proportional', 'linearly related, but not proportional', 'inversely proportional'], 1, 'Proportional quantities must both be zero together.'],
    ['What is the area of a circle of diameter 6.0 cm?', Math.PI * 9, 'cm²', 'A = π × 3.0² = 28.3 cm².'],
  ],
}),
make({
  id: 'straighten', ch: 1, name: 'Straightening curved graphs', tag: 'Turn any curve into a line, and read the law off it.',
  chalk: ['y = kx²  →  plot y against x²', 'y = k/x  →  plot y against 1/x', 'then gradient = k'],
  p: { x: 4, law: 'light' }, secret: () => ({ k: rnd(700, 1100, 10) }), T: 0, go: 'Read the light meter', view: { at: [0, 0, 0.2], w: 1.2, h: 0.5 },
  ctl: [S('x', 'Distance from the lamp', 'cm', 10, 60, 1)], read: b => ({ x: b.p.x, y: n(b.p.k * 100 / b.p.x ** 2, 0.004 * b.p.k * 100 / b.p.x ** 2, 1) }), cols: [['x', 'x / cm', 0], ['y', 'light / lux', 1]],
  init(b) { if (b.p.x < 10) b.p.x = 10; }, show: (b, r) => [r.y.toFixed(1), 'lux'], sp: [0.42, 0.18, 0],
  scene(k, b) { k.rail(1.2, -0.55); const l = k.lamp([-0.5, 0, 0.09], '#ffe2a0', 0.026); k.foot(-0.5, 0.09); const s = k.group(); k.cyl(0.02, 0.012, 'black', [0, 0, 0.135], 'x', s); k.cyl(0.004, 0.12, 'brass', [0, 0, 0.07], 'z', s); k.box(0.05, 0.05, 0.012, 'iron', [0, 0, 0.016], s); const rays = [-1, 0, 1].map(() => k.ray('#ffd98a', 0.0012)); return () => { l.set(1); const x = -0.5 + b.p.x / 60; s.position.x = x; rays.forEach((r, i) => { r.set([-0.5, 0, 0.135], [x, 0, 0.135 + (i - 1) * 0.02]); r.alpha(0.25); }); }; },
  steps: [
    M('Move the light meter along the rail and read it at six distances from 10 cm to 60 cm.', 'x', 6, [10, 15, 20, 30, 40, 60].map(x => ({ x })), { gap: 3, set: { x: 10 }, hint: 'Take closer spacing near the lamp, where the light changes fastest.' }),
    P('Here is brightness against distance, plotted directly. What can you say from it?', ['x / cm', r => r.x], ['light / lux', r => r.y], ['The brightness falls steadily', 'It is a curve, and several laws could fit it', 'It is proportional to x'], 1, 'A curve that falls could be 1/x, 1/x², an exponential, or something stranger. The eye cannot tell them apart. A straight line it can judge at once.', { curve: 0 }),
    W('We suspect y = k ÷ x². Which graph would then be a straight line through the origin?', ['y against x', 'y against x²', 'y against 1/x²', '1/y against x'], 2, 'Write the law as y = k × (1/x²) + 0 and match it with y = m × x + c. The thing multiplied by the constant goes along the axis.'),
    F('Plot y against 1/x². To keep the numbers friendly the axis is 1000/x². If the guess is right, the points fall on a line.', ['1000/x² / cm⁻²', r => 1000 / r.x ** 2], ['light / lux', r => r.y], true, '', { reveal: true }),
    Q('The law is y = k ÷ x². Your gradient must be multiplied by 1000 to undo the friendly axis. What is k?', 'k', 'lux cm²', b => 1000 * b.fit.m, b => `k = 1000 × ${b.fit.m.toFixed(1)} = ${(1000 * b.fit.m).toFixed(0)} lux cm²`, 'You have proved an inverse square law and measured its constant.', { truth: b => b.p.k * 100, tt: 3000 }),
  ],
  lesson: [
    ['p', 'Nature seldom draws straight lines, yet straight lines are the only shape we can judge by eye. The physicist’s trick is to choose the axes so that the curve <i>becomes</i> a line.'],
    ['h', 'The recipe'], ['p', 'Write down the law you suspect. Arrange it to look like $y = mx + c$. Whatever plays the part of $x$, plot that.'],
    ['p', '<b>Law $s = \\frac{1}{2}at^{2}$:</b> plot $s$ against $t^{2}$. Gradient $\\frac{1}{2}a$.<br><b>Law $pV = k$:</b> plot $p$ against $1/V$. Gradient $k$.<br><b>Law $T = 2π\\sqrt{L/g}$:</b> plot $T^{2}$ against $L$. Gradient $4π^{2}/g$.'],
    ['fig', 'plot', 'Three laws, all falling, all alike to the eye.', { k: 'inv2', k2: 'inv', x: 'x', y: 'y' }],
    ['p', 'If the points do lie on a line, the guess was good, and the gradient hands you the constant. If they still curve, the guess was wrong, and that is worth knowing too.'],
    ['ex', 'A car’s braking distance $d$ is thought to follow $d = kv^{2}$. What should you plot?', '$d$ upward against $v^{2}$ along. The gradient is $k$.'],
    ['tip', 'Label the axis with the quantity you really plotted, unit included: not “t / s” but “t² / s²”.'],
    ['deep', 'If you do not know the power at all, suppose $y = kx^{n}$ and take logarithms: $\\t{log }y = n \\t{log }x + \\t{log }k$. A graph of log y against log x is straight whatever $n$ may be, and its gradient <i>is</i> $n$.'],
  ],
  exam: [
    ['For the law v² = 2as, starting from rest with constant a, which plot is a straight line through the origin?', ['v against s', 'v² against s', 'v against s²'], 1, 'v² = (2a) × s has the form y = mx.'],
    ['A graph of v² against s has gradient 12 m s⁻². What is the acceleration?', 6, 'm s⁻²', 'Gradient = 2a, so a = 6.0 m s⁻².'],
    ['Pressure and volume obey pV = k. You plot p against 1/V. What does the gradient represent?', ['1/k', 'k', 'k²'], 1, 'p = k × (1/V).'],
    ['A log-log graph has gradient −2. The law is', ['y = k − 2x', 'y = k/x²', 'y = kx²'], 1, 'log y = −2 log x + log k means y = k x⁻².'],
  ],
}),
];
