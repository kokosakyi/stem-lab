// Chapter 1. Laboratory skills
import { make, S, O, W, M, F, P, Q, D, X, Z, n, round, clamp, ramp, last, mean, between, pickOne } from '../make.js';
import { molar } from '../chem.js';

// Hazard diamonds: id → [bottle, meaning, what to do, drawing]
const flameSign = (c, x, y, s) => { c.beginPath(); c.moveTo(x, y + 60 * s); c.bezierCurveTo(x - 62 * s, y + 40 * s, x - 34 * s, y - 14 * s, x - 6 * s, y - 62 * s); c.bezierCurveTo(x + 2 * s, y - 26 * s, x + 22 * s, y - 30 * s, x + 20 * s, y - 52 * s); c.bezierCurveTo(x + 54 * s, y - 6 * s, x + 52 * s, y + 44 * s, x, y + 60 * s); c.fill(); };
const HAZ = {
  ethanol: ['Ethanol', 'flammable', 'keep away from flames', c => { flameSign(c, 320, 300, 1.25); c.fillRect(250, 384, 140, 10); }],
  acid: ['Sulfuric acid', 'corrosive', 'goggles and gloves', c => { c.lineWidth = 16; for (const s of [-1, 1]) { c.save(); c.translate(320 + s * 62, 226); c.rotate(s * 0.5); c.strokeRect(-12, -46, 24, 70); c.restore(); c.fillRect(320 + s * 62 - 58, 360, 116, 22); for (let i = 0; i < 3; i++) c.fillRect(320 + s * 62 - 4, 270 + i * 26, 9, 15); } c.fillStyle = '#fff'; c.beginPath(); c.arc(258, 360, 17, 0, 7); c.arc(384, 360, 14, 0, 7); c.fill(); }],
  cyanide: ['Lead nitrate', 'toxic', 'wash hands, no waste in the sink', c => { c.beginPath(); c.arc(320, 268, 66, 0, 7); c.fill(); c.fillRect(286, 312, 68, 42); c.lineWidth = 18; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(320 - s * 92, 350); c.lineTo(320 + s * 92, 408); c.stroke(); } c.fillStyle = '#fff'; for (const s of [-1, 1]) { c.beginPath(); c.arc(320 + s * 26, 268, 17, 0, 7); c.fill(); } for (let i = -1; i < 2; i++) c.fillRect(316 + i * 20, 330, 5, 22); }],
  peroxide: ['Potassium nitrate', 'oxidizing', 'keep away from fuels', c => { flameSign(c, 320, 262, 0.95); c.lineWidth = 15; c.beginPath(); c.arc(320, 352, 38, 0, 7); c.stroke(); c.fillRect(250, 398, 140, 9); }],
  copper: ['Copper sulfate', 'harmful', 'avoid the skin and eyes', c => { c.beginPath(); c.moveTo(298, 206); c.lineTo(342, 206); c.lineTo(332, 340); c.lineTo(308, 340); c.fill(); c.beginPath(); c.arc(320, 376, 19, 0, 7); c.fill(); }],
  ammonia: ['Ammonia solution', 'harms water life', 'never pour down the drain', c => { c.lineWidth = 12; c.beginPath(); c.moveTo(226, 384); c.lineTo(414, 384); c.stroke(); c.beginPath(); c.moveTo(278, 384); c.lineTo(282, 220); c.moveTo(280, 290); c.lineTo(244, 246); c.moveTo(281, 268); c.lineTo(314, 234); c.stroke(); c.beginPath(); c.ellipse(368, 350, 42, 19, -0.2, 0, 7); c.fill(); c.beginPath(); c.moveTo(402, 344); c.lineTo(432, 322); c.lineTo(430, 364); c.fill(); }],
};
const heat = p => { const a = p.air / 100, peak = 640 + 900 * a, h0 = 9 - 3.6 * a, w = 5.2 - 2.2 * a, core = a > 0.3 ? clamp((h0 - 1 - p.h) / 2.4) : 0; return 25 + peak * Math.exp(-(((p.h - h0) / w) ** 2)) * (1 - 0.82 * core); };
const TOOL = { beaker: ['Beaker', 1.6, 0.6], cylinder: ['Cylinder', 0.22, 0], pipette: ['Pipette', 0.025, 0.01], burette: ['Burette', 0.035, 0.01] };
const SOLID = { alu: ['Aluminium', 2.70, 'alu'], iron: ['Iron', 7.87, 'iron'], brass: ['Brass', 8.45, 'brass'], lead: ['Lead', 11.34, 'lead'], glass: ['Glass', 2.50, 'glass'] };
const LIQ = { water: ['Water', 0.998, '#a9cfda'], ethanol: ['Ethanol', 0.789, '#e8ece4'], brine: ['Strong brine', 1.180, '#cfd8d2'], oil: ['Olive oil', 0.915, '#d9c04a'] };
const HID = { zinc: ['Zinc', 7.14], tin: ['Tin', 7.27], copper: ['Copper', 8.96], silver: ['Silver', 10.49], titanium: ['Titanium', 4.51], magnesium: ['Magnesium', 1.74] };
const NA2CO3 = molar('Na2CO3');
const conc = b => b.p.m / NA2CO3 * (b.p.rinse === 'yes' ? 1 : 0.955) / (0.25 + b.p.fill * 0.0011);

export default [
make({
  id: 'safety', ch: 1, name: 'Safety and hazard symbols', tag: 'Six bottles, six red diamonds. Learn to read them before you pull a stopper.',
  chalk: ['Read the label', 'Eyes, hands, hair, air', 'Know where the tap is'],
  p: { bottle: 'ethanol' }, T: 1.2, go: 'Read the label', view: { at: [0, 0.02, 0.15], w: 0.92, h: 0.42 },
  ctl: [O('bottle', 'Take down', Object.entries(HAZ).map(([q, v]) => [q, v[0]]))],
  read: b => { const h = HAZ[b.p.bottle]; return { b: h[0], m: h[1], d: h[2] }; }, cols: [['b', 'bottle'], ['m', 'hazard'], ['d', 'so']],
  scene(k, b) {
    const ids = Object.keys(HAZ), c = ['#e8efe9', '#eef0ea', '#eceee8', '#f2f2ee', '#3f8fd0', '#e4ede9'], pan = k.panel([0.24, 0.08, 0], 0.3, 0.3); k.box(0.52, 0.12, 0.02, 'walnut', [-0.17, 0.12, 0.01]); k.box(0.52, 0.12, 0.012, 'walnut', [-0.17, 0.12, 0.135]); for (const x of [-0.42, 0.08]) k.box(0.014, 0.12, 0.14, 'walnut', [x, 0.12, 0.07]);
    const at = ids.map((_, i) => [-0.36 + (i % 3) * 0.19, 0.12, i < 3 ? 0.141 : 0.02]), bs = ids.map((q, i) => { const r = k.reagent(at[i], HAZ[q][0].replace(' ', '\n'), c[i], { amber: q === 'acid' }); k.tap(r.g, () => b.set('bottle', q), 0.04, [0, 0, 0.05]); return r; });
    return u => { const i = ids.indexOf(b.p.bottle), m = clamp(u * 3), s = m * m * (3 - 2 * m); bs.forEach((r, j) => k.slide(r, at[j], [-0.02, -0.06, 0], j === i ? s : 0));
      pan.draw(b.p.bottle + (u > 0.35), (g, W, H) => { if (u <= 0.35) { k.text(g, 'What does the', W / 2, H * 0.44, 46); return k.text(g, 'label say?', W / 2, H * 0.54, 46); } g.save(); g.translate(320, 310); g.rotate(Math.PI / 4); g.fillStyle = '#fff'; g.fillRect(-168, -168, 336, 336); g.strokeStyle = '#c4141c'; g.lineWidth = 20; g.strokeRect(-168, -168, 336, 336); g.restore(); g.fillStyle = g.strokeStyle = '#111'; HAZ[b.p.bottle][3](g); k.text(g, HAZ[b.p.bottle][1], W / 2, 604, 44, '#a6231c'); }); };
  },
  steps: [
    W('A bottle carries a red diamond with a flame standing on top of a circle. It means that the contents', ['catch fire easily', 'make other things burn more fiercely', 'explode when shaken'], 1, 'The circle is an O for oxygen. An oxidizer need not burn at all, but it feeds any fire that starts near it.'),
    M('Take down all six bottles and read what each label warns you of.', 'b', 6, Object.keys(HAZ).map(bottle => ({ bottle })), { reveal: true, hint: 'Choose a bottle, then press “Read the label”.' }),
    Z('Two of these bottles must never stand side by side in a cupboard. Which two?', ['Copper sulfate and ammonia', 'Ethanol and potassium nitrate', 'Lead nitrate and copper sulfate'], 1, 'One burns and the other feeds the fire. Fuels and oxidizers are always stored apart.', { hint: 'Look for a fuel and something that would feed it.' }),
    Z('You must dilute concentrated sulfuric acid. What is the rule?', ['Add the water to the acid, quickly', 'Add the acid to the water, slowly, with stirring', 'It makes no difference'], 1, 'Mixing them gives out a great deal of heat. A little water on a lot of acid boils at once and throws the acid out. A little acid in a lot of water only grows warm.', { hint: 'Which way round keeps the heat spread through the most water?' }),
    Z('Acid splashes on your hand. What comes first?', ['Neutralize it with alkali', 'Rinse with plenty of cold running water', 'Look for a plaster'], 1, 'Water at once, and for ten minutes. An alkali would make heat on your skin and might burn it a second time.', { hint: 'What is nearest, harmless and plentiful?' }),
    Z('You are heating a test tube. Where should its mouth point?', ['Towards yourself, so that you can see in', 'Towards your partner', 'Away from everyone'], 2, 'Liquid heated in a narrow tube can leap out in one lump. That is called bumping.', { big: true, hint: 'Suppose the liquid jumped out.' }),
  ],
  lesson: [
    ['p', 'A laboratory is not a dangerous place. It is a place where the dangers have been written on the labels. Someone, at some time, learned each of these rules the hard way, and you may have the lesson for nothing.'],
    ['h', 'Hazard and risk'],
    ['p', 'A <b>hazard</b> is something that could do harm. <b>Risk</b> is how likely it is to do it, and how badly. Concentrated acid is always a hazard. In a stoppered bottle on a low shelf it is a small risk, and held at arm’s length by someone without goggles it is a great one. We cannot remove every hazard, but we can nearly always lower the risk.'],
    ['h', 'The red diamonds'],
    ['tab', ['Sign', 'Meaning', 'What you do'], [['Flame', 'flammable', 'put out every flame nearby'], ['Flame over a circle', 'oxidizing', 'keep away from anything that burns'], ['Liquid eating a hand', 'corrosive', 'goggles, gloves, wipe up spills'], ['Skull', 'toxic', 'do not breathe, touch or taste'], ['Exclamation mark', 'harmful or irritant', 'avoid skin and eyes'], ['Dead tree and fish', 'harms the environment', 'use the waste bottle, not the sink']]],
    ['h', 'The habits of the room'],
    ['p', 'Wear eye protection from the first bottle to the last. Tie back long hair. Never taste, and smell only by wafting the air towards your nose. Never return unused chemical to its bottle, for one dirty spoon spoils a whole jar. Clean up as you go, and wash your hands before you leave.'],
    ['p', 'And before you begin, find three things: the way out, the fire blanket and the eye-wash.'],
    ['ex', 'A label says “2.0 mol/L sodium hydroxide” and shows the corrosive sign. What would you write in a risk assessment?', '<b>Hazard:</b> it burns skin and eyes. <b>Precaution:</b> wear goggles, use the smallest volume, stand up to pour. <b>If it goes wrong:</b> rinse for ten minutes and tell the teacher.'],
    ['tip', 'A precaution must fit its hazard. “Be careful” scores nothing. “Wear goggles, because sodium hydroxide damages the eyes” scores.'],
    ['deep', 'The dose makes the poison. Table salt would kill you at about 3 g for each kilogram of your weight, and botulinum toxin at about a millionth of a milligram. Toxicologists compare substances by the <b>LD₅₀</b>, the dose that kills half of a group of test animals. A small LD₅₀ means a deadly substance.'],
  ],
  exam: [
    ['Which sign belongs on a bottle of sodium hydroxide pellets?', ['Flame', 'Corrosive', 'Flame over a circle', 'Gas cylinder'], 1, 'Sodium hydroxide destroys skin and other living tissue.'],
    ['The word “risk” means', ['anything able to do harm', 'the chance and the severity of harm', 'an accident that has happened', 'a rule of the laboratory'], 1, 'A hazard is the source of the harm. Risk weighs how likely and how serious it is.'],
    ['Why must a flammable liquid be warmed in a water bath and not over a flame?', ['Water is cheaper', 'Its vapour could reach the flame and catch fire', 'It would boil too slowly over a flame', 'Glass melts in a flame'], 1, 'It is the vapour that burns, and vapour drifts. A water bath has no flame to light it.'],
    ['The way to smell a gas safely is to', ['breathe in deeply over the tube', 'waft a little towards the nose', 'heat it first', 'hold the tube to the nose briefly'], 1, 'Wafting mixes the gas with a great deal of air before it reaches you.'],
  ],
}),
make({
  id: 'bunsen', ch: 1, name: 'Lighting the Bunsen burner', tag: 'One ring of brass turns a lazy yellow flame into a roaring blue one.',
  chalk: ['collar shut: yellow, cool, sooty', 'collar open: blue, hot, clean', 'light it with the hole shut'],
  p: { air: 0, h: 6 }, T: 2, go: 'Hold the probe in the flame', done: 'tick', view: { at: [0.02, 0, 0.16], w: 0.7, h: 0.4 },
  ctl: [S('air', 'Air hole open', '%', 0, 100, 10), S('h', 'Height above the mouth', 'cm', 1, 14, 0.5, 1)],
  read: b => ({ air: b.p.air, h: b.p.h, T: n(heat(b.p), 9, 0) }), cols: [['air', 'air hole / %', 0], ['h', 'height / cm', 1], ['T', 'T / °C', 0]],
  show: (b, u, r) => [r ? r.T : Math.round(25 + (heat(b.p) - 25) * (1 - Math.exp(-4 * u))), 'degrees C'],
  scene(k, b) {
    const x = -0.05, B = k.burner([x, 0, 0]), hole = k.cyl(0.0035, 0.002, 'black', [x, -0.0092, 0.034], 'y'), st = k.stand([0.12, 0.05, 0], 0.32), arm = k.group([x, 0, 0]); k.cyl(0.0018, 0.16, 'steel', [0.08, 0, 0], 'x', arm); const tip = k.sph(0.0034, 'steel', [0, 0, 0], arm), gl = k.glow([0, 0, 0], 0.022, '#ff7a30', arm); k.wire([[0.11, 0, 0.12], [0.2, 0.03, 0.2], [0.27, 0.05, 0.09]], 'black'); k.ruler(0.16, 0.022, [x - 0.06, 0.01, 0.094], 'z');
    const yellow = k.mesh(new k.THREE.SphereGeometry(1, 24, 18), new k.THREE.MeshBasicMaterial({ color: '#ffc13a', transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false }), [x, 0, 0.16]); let t = 0;
    return (u, dt) => { t += dt; const a = b.p.air / 100; B.set(0.25 + 0.75 * a, a < 0.35 ? [1, 0.72, 0.2] : null, 1 - a * 2.4); B.update(dt); hole.scale.set(0.15 + a, 1, 0.15 + a); yellow.visible = a < 0.4; yellow.material.opacity = 0.75 * (1 - a * 2.5); yellow.scale.set(0.011, 0.011, 0.055 + 0.004 * Math.sin(t * 9)); yellow.position.set(x + 0.002 * Math.sin(t * 7), 0, 0.155);
      const z = 0.094 + b.p.h / 100, T = heat(b.p); arm.position.set(x + 0.09 * (1 - ramp(u, 0, 0.3)), 0, z); gl.set(u > 0.3 ? (T - 500) / 900 * ramp(u, 0.3, 0.8) : 0, T > 1200 ? '#ffd9a0' : '#ff7a30'); tip.material = k.m('steel'); };
  },
  steps: [
    W('With the air hole shut the flame is yellow. The yellow light comes from', ['very hot gas', 'glowing specks of soot', 'sodium in the gas'], 1, 'Starved of air, the gas cannot burn completely. Tiny grains of carbon are left over, and they glow yellow in the heat and blacken anything held above them.'),
    M('Measure the temperature 6 cm above the mouth with the air hole shut, half open and fully open.', 'air', 3, [0, 50, 100].map(air => ({ air })), { set: { h: 6, air: 0 }, lock: ['h'], reveal: true, gap: 25 }),
    M('Now leave the hole fully open and explore the flame from bottom to top. Take six heights.', 'h', 6, [1, 2.5, 4, 5.5, 8, 11].map(h => ({ h })), { set: { air: 100 }, lock: ['air'], where: r => r.air === 100, gap: 0.9, hint: 'Include one very low reading, inside the pale blue cone.' }),
    P('Here is the roaring flame, from its mouth upward. Where is it hottest?', ['height / cm', r => r.h], ['T / °C', r => r.T], ['At the very bottom', 'Just above the tip of the pale blue cone', 'At the top of the flame'], 1, 'Inside the cone there is only unburnt gas and air, and it is quite cool. Burning is fiercest just outside it.', { where: r => r.air === 100, hint: 'Find the highest point and read off its height.' }),
    X('Copper melts at 1085 °C. A glass-blower needs <b>at least 1450 °C</b>. Find it.', [{ air: 100, h: 5.5 }], r => r.T >= 1450, r => `${r.T} °C is not hot enough. Open the air hole and find the tip of the cone.`, 'You now know the best spot in the flame, and it is not the tip.'),
    Z('You are called away for a minute. How do you leave the burner?', ['Roaring, to save time', 'On the yellow safety flame, or off', 'With the gas half on and the flame out'], 1, 'A roaring blue flame is almost invisible in sunlight. The yellow one can be seen.', { big: true, hint: 'Which flame can everyone in the room see?' }),
  ],
  lesson: [
    ['p', 'In 1855 the university at Heidelberg gave Robert Bunsen a new laboratory with gas laid on for lighting. He wanted a flame that gave heat without light or soot. With his instrument maker, Peter Desaga, he let the gas mix with air <i>before</i> it burned, and laboratories have used the same burner ever since.'],
    ['h', 'Air is the secret'],
    ['fig', 'parts', 'Complete burning on the left, starved burning on the right.', { l: [{ k: 'gas', t: 'plenty of air' }, { k: 'solid', t: 'soot' }] }],
    ['p', 'Natural gas is mostly methane. With enough oxygen it burns completely, and every carbon atom leaves as carbon dioxide.'],
    ['rx', 'CH4 + 2O2 → CO2 + 2H2O'],
    ['p', 'With too little, some carbon is left as soot, or as <b>carbon monoxide</b>, which is poisonous and has no smell. That is why a gas fire needs ventilation.'],
    ['h', 'Lighting it'],
    ['p', 'Stand the burner on a heatproof mat. <b>Close</b> the air hole. Hold a lit splint at the side of the mouth, and only then turn on the gas. Open the hole when you want heat. To heat gently, half open it and move the flame about.'],
    ['p', 'If you light a burner with the hole open, the flame may race down the barrel and burn at the jet. It has <b>struck back</b>. Turn off the gas and let it cool.'],
    ['tip', 'Questions about the parts of the flame want three regions: unburnt gas in the inner cone, the hottest part just above it, and the paler outer region where burning is finished.'],
    ['safe', 'A burner that has just been put out looks exactly like a cold one. So does a tripod. Bring the back of your hand near before you touch.'],
    ['deep', 'Why does air make the flame hotter, when the same gas gives the same energy? In the yellow flame the burning is spread through a tall volume as oxygen seeps in from the sides, and much energy is lost as light. In the blue one the mixture is ready to burn, so all the heat appears in a thin shell.'],
  ],
  exam: [
    ['Which position of the air hole gives a flame that leaves soot on a beaker?', ['Fully open', 'Half open', 'Closed'], 2, 'Too little oxygen means incomplete combustion, and the carbon left over is soot.'],
    ['Why is a burner lit with the air hole closed?', ['The flame is hotter', 'The flame can be seen and will not strike back', 'It uses less gas', 'The gas is not poisonous then'], 1, 'The yellow flame is visible and steady.'],
    ['How many molecules of oxygen does one molecule of methane need to burn completely?', 2, 'O₂', 'CH₄ + 2O₂ → CO₂ + 2H₂O, so 2 are needed.'],
    ['The gas formed when a heater burns with too little air is dangerous because it', ['is explosive', 'has no smell and stops blood carrying oxygen', 'is denser than air', 'is acidic'], 1, 'Carbon monoxide binds to haemoglobin far more strongly than oxygen does.'],
  ],
}),
make({
  id: 'volumes', ch: 1, name: 'Reading cylinders, burettes and pipettes', tag: 'Water climbs the glass at its edges. Read the bottom of the curve, with your eye level.',
  chalk: ['bottom of the meniscus', 'eye level with the surface', 'guess one figure between the lines'],
  p: { tool: 'cylinder', eye: 0 }, secret: () => ({ vc: between(52, 78, 1), vb: between(12, 34, 2), vb2: between(36, 47, 2) }), T: 1, go: 'Write the reading down', view: { at: [0.02, 0, 0.18], w: 0.8, h: 0.44, az: 0, el: 8 },
  ctl: [O('tool', 'Instrument', [['cylinder', 'Cylinder'], ['before', 'Burette, before'], ['after', 'Burette, after']]), S('eye', 'Height of your eye', 'cm', -6, 6, 1)],
  read: b => { const p = b.p, c = p.tool === 'cylinder', v = c ? p.vc : p.tool === 'before' ? p.vb : p.vb2; return { tool: c ? 'cylinder' : 'burette ' + p.tool, eye: p.eye, V: n(v + (c ? 0.16 : -0.03) * p.eye, c ? 0.05 : 0.004, c ? 1 : 2) }; }, cols: [['tool', 'instrument'], ['eye', 'eye / cm', 0], ['V', 'reads / mL', 2]],
  scene(k, b) {
    const pan = k.panel([0.22, 0.06, 0], 0.3, 0.38, { px: 520 }), g1 = k.group([-0.2, 0, 0]), cy = k.vessel([0, 0, 0.012], [[0, 0], [0.0135, 0], [0.0135, 0.21], [0.0155, 0.214]], { parent: g1 }); k.cyl(0.03, 0.012, 'glass', [0, 0, 0.006], 'z', g1); k.ticks([0, -0.0155, 0.012], 0.178, 0.022, { n: 100, every: 10, max: 100, vertical: true, parent: g1 }); cy.set(1, '#a9cfda', 0.5);
    const g2 = k.group([-0.05, 0, 0]), st = k.stand([0.07, 0.06, 0], 0.4, g2), cl = k.clamp(st, 0.3, 0.06, 0.008); cl.position.x = -0.07; k.cyl(0.004, 0.07, 'steel', [0.035, 0, 0], 'x', cl); const bu = k.vessel([0, 0.06, 0.1], [[0, 0], [0.0062, 0], [0.0062, 0.27]], { parent: g2, wall: 0.001 }); k.ticks([0, 0.0525, 0.1], 0.25, 0.013, { n: 50, every: 10, max: 50, vertical: true, down: true, parent: g2 }); k.lathe([[0.0008, -0.04], [0.003, -0.01], [0.003, 0]], 'clear', [0, 0.06, 0.1], g2); k.rbox(0.022, 0.006, 0.007, 'blue', [0, 0.05, 0.09], g2);
    const eye = k.group([-0.32, 0.02, 0.1]); k.sph(0.014, 'white', [0, 0, 0], eye); k.sph(0.0075, 'blue', [0.0085, -0.002, 0], eye); k.sph(0.0042, 'black', [0.0132, -0.003, 0], eye); const ray = k.rope(0.0006, k.paint('#c22a1e'));
    return () => { const p = b.p, c = p.tool === 'cylinder', v = c ? p.vc : p.tool === 'before' ? p.vb : p.vb2; cy.set(p.vc / 1000 * 1000 * 0.98, '#a9cfda', 0.5); bu.set((50 - (p.tool === 'after' ? p.vb2 : p.vb)) * 0.604, '#a9cfda', 0.5); const X0 = c ? -0.2 : -0.05, Z0 = c ? 0.012 + p.vc * 0.00178 : 0.1 + (50 - v) * 0.005; eye.position.set(X0 - 0.09, 0.0, Z0 + p.eye * 0.006); ray.set([X0 - 0.076, 0, Z0 + p.eye * 0.0055], [X0, c ? 0 : 0.05, Z0]);
      pan.draw([p.tool, p.eye, v].join(), (g, W, H) => { const per = c ? 34 : 250, Y = q => H / 2 + (c ? -1 : 1) * (q - v) * per, x0 = 150, x1 = 370; g.fillStyle = '#e9f1ee'; g.fillRect(x0, 0, x1 - x0, H); g.fillStyle = 'rgba(90,160,185,.45)'; g.beginPath(); g.moveTo(x0, H / 2 - 34); g.quadraticCurveTo(x0 + 8, H / 2, 260, H / 2); g.quadraticCurveTo(x1 - 8, H / 2, x1, H / 2 - 34); g.lineTo(x1, H); g.lineTo(x0, H); g.fill(); g.strokeStyle = '#7fa3a8'; g.lineWidth = 5; g.beginPath(); g.moveTo(x0, 0); g.lineTo(x0, H); g.moveTo(x1, 0); g.lineTo(x1, H); g.stroke();
        g.strokeStyle = '#1b2a22'; const step = c ? 1 : 0.1, off = p.eye * 14; for (let i = Math.ceil((v - 11) / step); i * step < v + 11; i++) { const q = i * step, y = Y(q) + off * (c ? 0.39 : 0.53); if (y < 0 || y > H) continue; const big = i % (c ? 5 : 10) === 0, mid = !c && i % 5 === 0; g.lineWidth = big ? 4 : 2.4; g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + (big ? 120 : mid ? 84 : 60), y); g.stroke(); if (big) k.text(g, c ? q : q.toFixed(0), 90, y + 13, 40); } if (p.eye) k.text(g, p.eye > 0 ? 'seen from above' : 'seen from below', W / 2 + 0, H - 20, 34, '#a6231c'); }); };
  },
  steps: [
    Q('The big picture is what your eye sees. Set your eye level with the water, and read the <b>cylinder</b>. Each small line is 1 mL.', 'V', 'mL', b => b.p.vc, b => `The bottom of the curve lies at ${b.p.vc.toFixed(1)} mL.`, 'You read to a tenth of a millilitre, though the lines are one millilitre apart. That last guessed figure is still worth writing.', { set: { tool: 'cylinder', eye: 0 }, abs: 0.35, tol: 0.001, lock: ['tool', 'eye'], hints: ['Read the lowest part of the curved surface, not the edges that climb the glass.', 'Find the nearest long line with a number. Count single lines from there.'] }),
    W('Now suppose you look <b>down</b> on the cylinder from above. Your reading will be', ['too high', 'too low', 'just the same'], 0, 'Your line of sight slopes down through the glass and meets the scale above the true level. This is called parallax.'),
    M('Leave the water alone and read the cylinder with your eye at five different heights.', 'eye', 5, [-6, -3, 0, 3, 6].map(eye => ({ eye })), { set: { tool: 'cylinder' }, lock: ['tool'], where: r => r.tool === 'cylinder', reveal: true }),
    Q('Now the <b>burette</b>, before the tap was opened. Its zero is at the top, so the numbers grow downwards. Each small line is 0.1 mL.', 'V₁', 'mL', b => b.p.vb, b => `The surface lies at ${b.p.vb.toFixed(2)} mL.`, 'A burette is read to 0.05 mL or better.', { set: { tool: 'before', eye: 0 }, lock: ['tool', 'eye'], abs: 0.06, tol: 0.001, hints: ['The numbers increase going down. A surface just below 20 reads a little more than 20.'] }),
    Q('This is the same burette after liquid was run out.', 'V₂', 'mL', b => b.p.vb2, b => `The surface lies at ${b.p.vb2.toFixed(2)} mL.`, '', { set: { tool: 'after', eye: 0 }, lock: ['tool', 'eye'], abs: 0.06, tol: 0.001 }),
    Q('What volume did it deliver?', 'V', 'mL', b => b.p.vb2 - b.p.vb, b => `${b.p.vb2.toFixed(2)} − ${b.p.vb.toFixed(2)} = ${(b.p.vb2 - b.p.vb).toFixed(2)} mL`, 'This difference is called the <b>titre</b>. The burette never had to start at zero.', { abs: 0.08, tol: 0.001, big: true }),
  ],
  lesson: [
    ['p', 'Pour water into a narrow glass and look closely at the edge. The surface is not flat. It curls up where it meets the glass. This curve is the <b>meniscus</b>, from the Greek for a little moon.'],
    ['h', 'Three rules'],
    ['p', 'Read the <b>bottom</b> of the meniscus. Keep your <b>eye level</b> with it. And estimate <b>one figure more</b> than the scale shows.'],
    ['fig', 'rig', 'A burette runs liquid out, so its scale is numbered from the top down.', { k: 'titr', l: ['0 mL at the top', 'tap', 'receiver'] }],
    ['p', 'If your eye is too high or too low, the reading shifts. The error is called <b>parallax</b>. You can see it by closing one eye and then the other while you hold up a finger.'],
    ['h', 'The right tool'],
    ['tab', ['Instrument', 'What it is for', 'Read to'], [['Measuring cylinder', 'any volume, roughly', '0.5 mL'], ['Burette', 'any volume up to 50 mL, exactly', '0.05 mL'], ['Pipette', 'one fixed volume, exactly', '0.05 mL'], ['Volumetric flask', 'making one fixed volume', '0.1 mL']]],
    ['p', 'Fill a pipette with a safety filler until the meniscus sits on the ring. Let it run out freely, then touch its tip to the glass. A little stays behind. <b>Do not blow it out</b>, because the maker allowed for it.'],
    ['ex', 'A burette reads 4.35 mL at the start and 27.10 mL at the end. What was delivered?', '27.10 − 4.35 = 22.75 mL. Write 27.10 and not 27.1, for the final zero says how carefully you looked.'],
    ['tip', 'All burette readings are given to two decimal places, ending in 0 or 5.'],
    ['safe', 'Never fill a pipette by mouth. Fill a burette below eye level, with a funnel, and take the funnel away before you read it, since it drips.'],
    ['deep', 'Water climbs because it is attracted to glass more strongly than to itself. Mercury is the other way about: its atoms prefer one another, so its surface bulges upward, and you read the <b>top</b>.'],
  ],
  exam: [
    ['A burette reads 1.20 mL before and 24.65 mL after. What volume was delivered?', 23.45, 'mL', '24.65 − 1.20 = 23.45 mL.', 0.001],
    ['Where is the meniscus of water read?', ['At the top, where it meets the glass', 'At the bottom of the curve', 'Half-way up the curve'], 1, 'The scale is made for the bottom of the curve.'],
    ['Which is best for measuring exactly 25.0 mL of acid?', ['A 100 mL beaker', 'A 50 mL cylinder', 'A 25 mL pipette', 'A 250 mL flask'], 2, 'A pipette is made for one volume, and delivers it to within about 0.05 mL.'],
    ['A student reads a cylinder with the eye below the level of the liquid. The reading is', ['too high', 'too low', 'correct', 'random'], 1, 'The line of sight slopes upward and crosses the scale below the true level.'],
  ],
}),
make({
  id: 'glassware', ch: 1, name: 'Accuracy and precision of glassware', tag: 'Ask four pieces of glass for 25 mL each, and weigh what they give you.',
  chalk: ['accurate: near the truth', 'precise: near each other', '1 mL of water weighs 0.998 g'],
  p: { tool: 'beaker' }, secret: () => ({ bias: pickOne([-1, 1]) * between(0.5, 0.8, 2) }), T: 2.2, go: 'Measure out 25 mL', snd: 'pour', view: { at: [0, 0, 0.12], w: 0.84, h: 0.36 },
  ctl: [O('tool', 'Use the', Object.entries(TOOL).map(([q, v]) => [q, v[0]]))],
  read: b => { const [name, s, o] = TOOL[b.p.tool], off = b.p.tool === 'cylinder' ? b.p.bias : o; return { tool: name, i: b.rows.filter(r => r.tool === name).length + 1, m: n((25 + off) * 0.998, s, 2) }; }, cols: [['tool', 'glass'], ['i', 'try', 0], ['m', 'water / g', 2]],
  scene(k, b) {
    const bal = k.balance([0.1, 0, 0]), rec = k.beaker([0.1, 0.02, 0.067], 100), at = { beaker: [-0.32, 0.02, 0], cylinder: [-0.22, 0.05, 0], pipette: [-0.14, 0.05, 0], burette: [-0.05, 0.12, 0] }, V = {};
    V.beaker = k.beaker(at.beaker, 100); V.cylinder = k.vessel(at.cylinder, [[0, 0.006], [0.011, 0.006], [0.011, 0.13], [0.013, 0.134]]); k.cyl(0.024, 0.006, 'glass', [0, 0, 0.003], 'z', V.cylinder.g); V.pipette = k.vessel(at.pipette, [[0, 0], [0.0012, 0], [0.0028, 0.02], [0.0028, 0.08], [0.0095, 0.09], [0.0095, 0.15], [0.0028, 0.16], [0.0028, 0.24]], { lip: 0, wall: 0.0008 }); V.burette = k.vessel(at.burette, [[0, 0], [0.001, 0], [0.0062, 0.02], [0.0062, 0.27]], { wall: 0.001 }); for (const q in V) V[q].home = at[q]; const stream = k.rope(0.0012, k.paint('#a9cfda'));
    return (u, dt, s) => { for (const q in V) { const on = q === b.p.tool, a = on ? Math.sin(Math.PI * ramp(u, 0, 1)) ** 0.5 : 0, H = V[q].home, pourIt = q === 'beaker' || q === 'cylinder', go = [pourIt ? 0.04 : 0.1, 0.02, pourIt ? 0.17 : 0.19]; V[q].g.position.set(...H.map((v, i) => v + (go[i] - v) * a)); V[q].g.rotation.y = pourIt ? 1.35 * ramp(a, 0.7, 1) : 0; V[q].set((q === 'pipette' ? 5 : 25) * (on ? 1 - ramp(u, 0.35, 0.75) : 1), '#a9cfda', 0.45); }
      const f = ramp(u, 0.35, 0.75); rec.set(25 * f, '#a9cfda', 0.45); stream.mesh.visible = f > 0 && f < 1; stream.set([0.1, 0.02, 0.19], [0.1, 0.02, 0.07 + rec.level]); const r = last(b); bal.set(s.fin && r ? r.m.toFixed(2) + ' g' : f > 0 ? (25 * f).toFixed(2) + ' g' : '0.00 g', s.fin ? '' : 'beaker already zeroed'); };
  },
  steps: [
    W('You measure 25 mL of water five times with a beaker and five times with a pipette. The five masses from the pipette will be', ['closer together', 'just as scattered', 'more scattered'], 0, 'A pipette narrows to a thin neck at its mark. A drop too many shows as a clear step up the neck, while in a wide beaker you would never see it.'),
    M('Measure 25 mL four times with the <b>beaker</b>.', 'i', 4, [1, 2, 3, 4].map(() => ({ tool: 'beaker' })), { set: { tool: 'beaker' }, lock: ['tool'], where: r => r.tool === 'Beaker' }),
    M('Now four times with the <b>pipette</b>.', 'i', 4, [1, 2, 3, 4].map(() => ({ tool: 'pipette' })), { set: { tool: 'pipette' }, lock: ['tool'], where: r => r.tool === 'Pipette', reveal: true }),
    M('And four times with the <b>cylinder</b>.', 'i', 4, [1, 2, 3, 4].map(() => ({ tool: 'cylinder' })), { set: { tool: 'cylinder' }, lock: ['tool'], where: r => r.tool === 'Cylinder' }),
    Q('Find the mean mass delivered by the cylinder.', 'mean', 'g', b => mean(b.rows.filter(r => r.tool === 'Cylinder').map(r => r.m)), b => { const m = b.rows.filter(r => r.tool === 'Cylinder').map(r => r.m); return `(${m.map(v => v.toFixed(2)).join(' + ')}) ÷ ${m.length} = ${mean(m).toFixed(2)} g`; }, 'A true 25.00 mL of water at this temperature weighs 24.95 g.', { tol: 0.002 }),
    Z('The four cylinder results sit close together, yet they are all well away from 24.95 g. The cylinder is', ['accurate but not precise', 'precise but not accurate', 'neither'], 1, 'Its marks were printed slightly out of place. Repeating will never show you that, because every reading is wrong by the same amount. This is a <b>systematic</b> error.', { hint: 'Precise means the results agree with each other. Accurate means they agree with the truth.' }),
    Z('The beaker’s results are scattered on both sides. What would improve the mean?', ['Taking many more readings', 'Using a different balance', 'Nothing'], 0, 'Random errors fall on both sides, so they cancel in an average. The more you take, the better they cancel.', { big: true, hint: 'These errors are random, not systematic.' }),
  ],
  lesson: [
    ['p', 'An archer puts four arrows in one tight bunch, a foot to the left of the bull. Another scatters four arrows evenly round it. Which is the better shot? The question has two answers, and so has every question about a measurement.'],
    ['h', 'Two different virtues'],
    ['p', '<b>Accuracy</b> is how close a result lies to the true value. <b>Precision</b> is how close repeated results lie to each other. The first archer is precise and the second is accurate on average.'],
    ['fig', 'plot', 'Many readings: a precise tool gives the tall narrow peak.', { k: 'bell', k2: 'flat', x: 'reading', y: 'how often', t: 'precise', tx: 240, ty: 50, t2: 'not precise', t2x: 92, t2y: 72 }],
    ['h', 'Two kinds of error'],
    ['p', 'A <b>random</b> error is different each time: a shaking hand, a guess between two lines. Repeat and average, and it fades. A <b>systematic</b> error is the same each time: a badly printed scale, a balance not set to zero. No number of repeats will remove it. You find it only by comparing with something you trust.'],
    ['h', 'How to test a pipette'],
    ['p', 'Let it deliver water into a beaker on a balance. A balance reads to 0.01 g, and 0.01 g of water is only 0.01 mL, so the balance is a far better judge of volume than your eye.'],
    ['ex', 'A pipette delivers 24.93 g of water of density 0.998 g/mL. What volume is that?', '$V = \\frac{m}{ρ} = \\frac{24.93}{0.998} = 24.98$ mL.'],
    ['eq', '\\t{percentage error} = \\frac{\\t{measured} − \\t{true}}{\\t{true}} × 100'],
    ['tip', 'The <b>uncertainty</b> of a scale is half its smallest division. The percentage uncertainty is smallest when you measure a large amount, so use most of a burette and not the first few millilitres.'],
    ['deep', 'Glass marked A must be within 0.03 mL for a 25 mL pipette, and B within 0.06 mL. The marking <b>20 °C</b> matters too. At 30 °C the water has swollen by a quarter of a per cent, and your 25 mL holds less water than it should.'],
  ],
  exam: [
    ['Five results for a known 10.00 g mass are 9.71, 9.72, 9.71, 9.70 and 9.71 g. They are', ['accurate and precise', 'accurate, not precise', 'precise, not accurate', 'neither'], 2, 'They agree with each other but all miss the true value by 0.29 g.'],
    ['A pipette delivers 24.85 g of water of density 0.998 g/mL. What volume is that?', 24.90, 'mL', '24.85 ÷ 0.998 = 24.90 mL.', 0.002],
    ['A 25.0 mL reading is really 24.5 mL. What is the percentage error, as a positive number?', 2.04, '%', '0.5 ÷ 24.5 × 100 = 2.04%.', 0.03],
    ['Which error is reduced by repeating and averaging?', ['Random', 'Systematic', 'Both', 'Neither'], 0, 'Random errors fall on both sides of the truth and cancel.'],
  ],
}),
make({
  id: 'density', ch: 1, name: 'Density of solids and liquids', tag: 'A kilogram of feathers weighs the same as a kilogram of lead. It just needs a bigger sack.',
  chalk: ['ρ = m / V', 'a rock pushes aside its own volume', 'gradient of m against V is ρ'],
  p: { what: 'alu', V: 10 }, T: 2, go: 'Weigh it and sink it', snd: 'splat', done: 'tick', view: { at: [0, 0, 0.13], w: 0.8, h: 0.36 },
  ctl: [O('what', 'Sample', [['alu', 'Aluminium'], ['glass', 'Glass'], ['water', 'Water'], ['ethanol', 'Ethanol'], ['brine', 'Strong brine'], ['oil', 'Olive oil']]), S('V', 'Size of sample', 'mL', 5, 40, 5)],
  read: b => { const q = SOLID[b.p.what] || LIQ[b.p.what]; return { w: q[0], V: n(b.p.V, 0.12, 1), m: n(b.p.V * q[1], 0.01, 2) }; }, cols: [['w', 'sample'], ['V', 'V / mL', 1], ['m', 'm / g', 2]],
  scene(k, b) {
    const bal = k.balance([-0.2, 0, 0]), cy = k.vessel([0.12, 0, 0.008], [[0, 0], [0.0165, 0], [0.0165, 0.2], [0.0185, 0.204]]); k.cyl(0.034, 0.008, 'glass', [0.12, 0, 0.004]); k.ticks([0.12, -0.0186, 0.008], 0.187, 0.026, { n: 80, every: 10, max: 160, vertical: true }); const bl = k.cyl(0.0125, 1, 'alu', [0, 0, 0]), st = k.rope(0.0006, 'string'), pan = k.beaker([-0.2, 0.02, 0.067], 60);
    return u => { const solid = !!SOLID[b.p.what], h = b.p.V * 1e-6 / (Math.PI * 0.0125 ** 2), q = ramp(u, 0.45, 0.8), over = ramp(u, 0.25, 0.45); bl.visible = st.mesh.visible = solid; pan.g.visible = !solid; bal.set((ramp(u, 0, 0.12) * b.p.V * (SOLID[b.p.what] || LIQ[b.p.what])[1]).toFixed(2) + ' g');
      if (solid) { bl.material = k.m(SOLID[b.p.what][2]); bl.scale.z = h; const x = -0.2 + 0.32 * over, z = over < 1 ? 0.07 + h / 2 + (0.27 - 0.07) * Math.sin(over * Math.PI / 2) : 0.27 + h / 2 - (0.255) * q; bl.position.set(x, over > 0 && over < 1 ? 0 : 0, z); st.set([x, 0, z + h / 2], [x, 0, z + h / 2 + 0.08]); st.mesh.visible = u > 0.2; cy.set(80 + b.p.V * ramp(z, 0.13 + h, 0.03 + h / 2), '#a9cfda', 0.45); } else { const c = LIQ[b.p.what][2]; pan.set(b.p.V * (1 - q), c, 0.6); pan.g.position.set(-0.2 + 0.27 * over, 0.02 * (1 - over), 0.067 + 0.17 * over); pan.g.rotation.y = 1.3 * Math.sin(Math.PI * ramp(u, 0.4, 1)); if (u >= 1) { pan.g.position.set(-0.05, 0, 0); pan.g.rotation.y = 0; } cy.set(0.05 + b.p.V * q, c, 0.6); } };
  },
  steps: [
    W('A small lump and a large lump of aluminium are weighed and measured. The large one has', ['a greater density', 'the same density', 'a smaller density'], 1, 'Twice the volume has twice the mass. The ratio stays the same, and it belongs to the substance and not to the lump.'),
    M('Weigh five different sizes of <b>aluminium</b>, and sink each in the cylinder to find its volume by the rise of the water.', r => Math.round(r.V / 5), 5, [5, 10, 20, 30, 40].map(V => ({ V })), { set: { what: 'alu' }, lock: ['what'], where: r => r.w === 'Aluminium' }),
    F('Plot mass against volume and lay your ruler from the origin.', ['V / mL', r => r.V], ['m / g', r => r.m], true, 'g mL⁻¹', { where: r => r.w === 'Aluminium', reveal: true, say: 'The gradient is the density. The accepted value for aluminium is 2.70 g mL⁻¹.' }),
    M('Now find the masses of 40 mL of three different <b>liquids</b>.', 'w', 3, ['water', 'ethanol', 'oil'].map(what => ({ what })), { set: { V: 40, what: 'water' }, lock: ['V'], where: r => Object.values(LIQ).some(l => l[0] === r.w), hint: 'Choose water, ethanol, brine or oil.' }),
    Q('What is the density of water, from your own readings?', 'ρ', 'g mL⁻¹', b => { const r = last(b, r => r.w === 'Water') ; return r ? r.m / r.V : 0.998; }, b => { const r = last(b, r => r.w === 'Water') || { m: 39.92, V: 40 }; return `ρ = ${r.m.toFixed(2)} ÷ ${r.V.toFixed(1)} = ${(r.m / r.V).toFixed(3)} g mL⁻¹`; }, 'It is so close to 1 because the gram was first defined as the mass of a millilitre of water.', { tol: 0.01, need: b => b.rows.some(r => r.w === 'Water'), needText: 'Weigh some water first.', hint: 'Density is mass divided by volume.' }),
    Z('Olive oil, water and strong brine are poured gently into one tall glass. From the top they lie in the order', ['brine, water, oil', 'oil, water, brine', 'water, oil, brine'], 1, 'The least dense floats on top. Sailors know the same thing of ships, which ride higher in salt water than in fresh.', { big: true, hint: 'Oil 0.92, water 1.00, brine 1.18 g/mL.' }),
  ],
  lesson: [
    ['p', 'The king of Syracuse suspected his goldsmith. The crown weighed just what it should, but was it gold all through? Archimedes was asked to find out without scratching it. He is said to have found the answer in his bath, as the water rose around him.'],
    ['h', 'Mass in a space'],
    ['p', '<b>Density</b> is the mass of one unit of volume.'], ['eq', 'ρ = \\frac{m}{V}'],
    ['p', 'In chemistry we give it in g/mL for liquids and g/cm³ for solids. These are the same unit, because 1 mL is 1 cm³.'],
    ['fig', 'parts', 'The same number of atoms in more or less space.', { l: [{ k: 'solid', t: 'dense' }, { k: 'liquid', t: 'less dense' }, { k: 'gas', t: 'far less' }] }],
    ['h', 'Awkward shapes'],
    ['p', 'A cube can be measured with a ruler. For anything else use water. A sunken object pushes aside exactly its own volume, so the rise in the cylinder is the volume of the object.'],
    ['ex', 'A pebble of 38.4 g raises the water from 50.0 to 64.2 mL. What is its density?', '$V = 64.2 − 50.0 = 14.2$ mL, so $ρ = 38.4 ÷ 14.2 = 2.70$ g/mL.'],
    ['h', 'Why a graph?'],
    ['p', 'One pair of readings gives one answer, and no way of knowing if it is good. Several pairs, plotted as mass against volume, should fall on a line through the origin whose gradient is the density. A point off the line is a mistake you can see.'],
    ['tip', 'Weigh the object <b>before</b> you wet it. If the solid would dissolve in water, sink it in another liquid.'],
    ['deep', 'Ice floats, and hardly any other solid floats on its own liquid. In ice each water molecule holds four neighbours at arm’s length in an open cage. When ice melts the cage collapses and the molecules crowd closer. Lakes freeze from the top, and fish live through the winter below.'],
  ],
  exam: [
    ['A block of 54.0 g has a volume of 20.0 cm³. What is its density?', 2.70, 'g cm⁻³', '54.0 ÷ 20.0 = 2.70 g/cm³.', 0.005],
    ['What is the mass of 50.0 mL of ethanol, of density 0.789 g/mL?', 39.45, 'g', '0.789 × 50.0 = 39.45 g.', 0.005],
    ['A ring of 19.3 g raises the water in a cylinder by 1.8 mL. Gold has a density of 19.3 g/mL. The ring is', ['pure gold', 'not pure gold', 'impossible to judge'], 1, '19.3 ÷ 1.8 = 10.7 g/mL, far less than gold.'],
    ['A piece of plastic is cut in half. The density of each half is', ['half as great', 'the same', 'twice as great'], 1, 'Mass and volume are both halved, so their ratio is unchanged.'],
  ],
}),
make({
  id: 'unknown', ch: 1, name: 'Naming an unknown by its density', tag: 'A dull grey lump, a balance and a cylinder of water. Give the metal its name.',
  chalk: ['weigh it dry', 'V = after − before', 'compare with the table'],
  p: { lump: 'A', V: 8 }, secret: () => { const a = pickOne(['titanium', 'magnesium']), c = pickOne(['copper', 'silver']); return { A: a, B: pickOne(['zinc', 'tin']), C: c }; }, T: 2.2, go: 'Weigh it and sink it', snd: 'splat', done: 'tick', view: { at: [0, 0, 0.13], w: 0.8, h: 0.36 },
  ctl: [O('lump', 'Lump', ['A', 'B', 'C']), S('V', 'Size of lump', 'cm³', 2, 20, 1)],
  read: b => { const r = HID[b.p[b.p.lump]][1], a = 60; return { l: b.p.lump, m: n(b.p.V * r, 0.01, 2), v1: a, v2: n(a + b.p.V, 0.1, 1), size: b.p.V }; }, cols: [['l', 'lump'], ['m', 'm / g', 2], ['v1', 'before / mL', 1], ['v2', 'after / mL', 1]],
  scene(k, b) {
    const bal = k.balance([-0.2, 0, 0]), cy = k.vessel([0.12, 0, 0.008], [[0, 0], [0.0135, 0], [0.0135, 0.18], [0.0155, 0.184]]); k.cyl(0.03, 0.008, 'glass', [0.12, 0, 0.004]); k.ticks([0.12, -0.0155, 0.008], 0.1746, 0.022, { n: 100, every: 10, max: 100, vertical: true }); const lump = k.mesh(new k.THREE.DodecahedronGeometry(1, 0), k.paint('#8f969c', { metalness: 0.8, roughness: 0.4 }), [0, 0, 0]), st = k.rope(0.0006, 'string'), pan = k.panel([0.32, 0.1, 0], 0.22, 0.24, { px: 480 });
    pan.draw('t', (g, W) => { k.text(g, 'Densities, g/cm³', W / 2, 52, 38); Object.values(HID).sort((a, c) => a[1] - c[1]).forEach(([t, v], i) => { k.text(g, t, 60, 118 + i * 62, 40, '#2a1a0e', 'left'); k.text(g, v.toFixed(2), 420, 118 + i * 62, 40, '#a6231c', 'right'); }); });
    return u => { const r = Math.min(0.0125, 0.0062 * Math.cbrt(b.p.V)), q = ramp(u, 0.45, 0.85), over = ramp(u, 0.25, 0.45), x = -0.2 + 0.32 * over, z = over < 1 ? 0.067 + r + 0.16 * Math.sin(over * Math.PI / 2) : 0.227 + r - (0.227 - 0.012) * q; lump.scale.setScalar(r); lump.position.set(x, 0, z); lump.rotation.set(1, 0.4, u * 2); lump.material.color.set({ A: '#a7adb0', B: '#8d9499', C: '#7f8284' }[b.p.lump]); st.set([x, 0, z + r], [x, 0, z + r + 0.09]); st.mesh.visible = u > 0.2; cy.set(60 + b.p.V * ramp(z, 0.13, 0.05), '#a9cfda', 0.45); bal.set((ramp(u, 0, 0.12) * b.p.V * HID[b.p[b.p.lump]][1]).toFixed(2) + ' g'); };
  },
  steps: [
    D('Weigh lump <b>A</b>, then lower it into 60.0 mL of water.', [{ lump: 'A', V: 8 }], { set: { lump: 'A' }, lock: ['lump'] }),
    Q('What is the density of A?', 'ρ', 'g cm⁻³', b => { const r = last(b, r => r.l === 'A'); return r.m / (r.v2 - r.v1); }, b => { const r = last(b, r => r.l === 'A'); return `ρ = ${r.m.toFixed(2)} ÷ (${r.v2.toFixed(1)} − 60.0) = ${(r.m / (r.v2 - r.v1)).toFixed(2)} g cm⁻³`; }, '', { hint: 'The volume is the <b>rise</b> of the water, not its final level.' }),
    Z('Which metal is A? The table stands behind the bench.', ['Magnesium', 'Titanium', 'Zinc', 'Copper'], b => b.p.A === 'magnesium' ? 0 : 1, b => `It is ${b.p.A}, ${HID[b.p.A][1]} g/cm³. No other metal in the table comes near it.`, { hint: 'Find the entry nearest to your value.' }),
    W('Lump <b>B</b> is either zinc, 7.14, or tin, 7.27 g/cm³. Which lump will tell them apart best?', ['The smallest, for it sinks fastest', 'The largest', 'Any size will do'], 1, 'The cylinder may be wrong by 0.1 mL whatever you put in it. In a rise of 2 mL that is 5%, and in a rise of 20 mL only half of one per cent. Zinc and tin differ by just 2%.'),
    M('Weigh and sink three lumps of B, each of 16 cm³ or more.', 'size', 3, [16, 18, 20].map(V => ({ V })), { set: { lump: 'B', V: 16 }, lock: ['lump'], where: r => r.l === 'B' && r.size >= 16, reveal: true }),
    Q('Add up the three masses and the three volumes, and divide. What is the density of B?', 'ρ', 'g cm⁻³', b => { const r = b.rows.filter(r => r.l === 'B' && r.size >= 16); return r.reduce((s, q) => s + q.m, 0) / r.reduce((s, q) => s + q.v2 - 60, 0); }, b => { const r = b.rows.filter(r => r.l === 'B' && r.size >= 16), m = r.reduce((s, q) => s + q.m, 0), v = r.reduce((s, q) => s + q.v2 - 60, 0); return `ρ = ${m.toFixed(2)} ÷ ${v.toFixed(1)} = ${(m / v).toFixed(3)} g cm⁻³`; }, '', { tol: 0.004 }),
    Z('So B is', ['zinc', 'tin'], b => b.p.B === 'zinc' ? 0 : 1, b => `Yes, ${b.p.B}, at ${HID[b.p.B][1]} g/cm³. If the lumps had been small you could only have guessed.`, { big: true, hint: 'Zinc is 7.14 and tin is 7.27.' }),
  ],
  lesson: [
    ['p', 'Colour deceives. A gilded brick looks like gold, and zinc looks like tin. But a dealer in old metal needs only a balance and a jug of water, for no two pure metals share the same density.'],
    ['h', 'Physical properties'],
    ['p', 'A <b>physical property</b> can be measured without turning the substance into something else. Density, melting point, boiling point and colour are all physical properties. Those that do not depend on how much you have are called <b>intensive</b>, and they are the ones that can name a substance. Mass and volume are <b>extensive</b>. They tell you only the size of the lump.'],
    ['fig', 'bars', 'Densities in g/cm³.', { v: [['Mg', 1.74], ['Al', 2.70], ['Ti', 4.51], ['Zn', 7.14], ['Cu', 8.96], ['Ag', 10.49]] }],
    ['h', 'How sure can you be?'],
    ['p', 'Every reading has an uncertainty. Suppose the cylinder can be trusted to 0.1 mL. A rise of 5.0 mL is then uncertain by 2%, and so is your density. Two metals closer than that cannot be told apart.'],
    ['eq', '\\t{percentage uncertainty} = \\frac{\\t{uncertainty}}{\\t{reading}} × 100'],
    ['ex', 'A lump weighs 62.7 g and raises the water by 7.0 ± 0.1 mL. What can you say?', '$ρ = 62.7 ÷ 7.0 = 8.96$ g/cm³. The volume is uncertain by 1.4%, so the true value lies between about 8.8 and 9.1. That is copper, and rules out iron at 7.87.'],
    ['tip', 'To make a result more certain, make the <b>reading larger</b>. This one idea answers many questions that ask you to “improve the experiment”.'],
    ['deep', 'In 1892 Lord Rayleigh found that nitrogen taken from the air was denser than nitrogen made from ammonia, by one part in two hundred. He refused to call it an error. The difference was a gas nobody had noticed, one per cent of every breath: <b>argon</b>.'],
  ],
  exam: [
    ['A lump of 45.1 g raises the water from 30.0 to 40.0 mL. What is its density?', 4.51, 'g cm⁻³', '45.1 ÷ 10.0 = 4.51 g/cm³, which is titanium.', 0.005],
    ['Which is an intensive property?', ['Mass', 'Volume', 'Density', 'Length'], 2, 'Density does not depend on how much of the substance there is.'],
    ['A rise of 4.0 mL is read to within 0.1 mL. What is the percentage uncertainty?', 2.5, '%', '0.1 ÷ 4.0 × 100 = 2.5%.', 0.01],
    ['An air bubble clings to the sunken lump. The density you calculate is', ['too high', 'too low', 'unaffected'], 1, 'The bubble adds to the volume but hardly to the mass, so m ÷ V comes out too small.'],
  ],
}),
make({
  id: 'standard', ch: 1, name: 'Preparing a standard solution', tag: 'A solution whose concentration you know, because you built it grain by grain.',
  chalk: ['n = m / M', 'c = n / V', 'rinse everything into the flask'],
  p: { m: 2, rinse: 'no', fill: 0 }, T: 4, go: 'Make up the solution', snd: 'stir', done: 'chime', view: { at: [0, 0, 0.14], w: 0.84, h: 0.4 },
  ctl: [S('m', 'Sodium carbonate', 'g', 1, 6, 0.01, 2), O('rinse', 'Rinse the beaker into the flask', [['no', 'No'], ['yes', 'Yes, twice']]), S('fill', 'Water level at the mark', 'mm', -10, 10, 1)],
  read: b => ({ m: b.p.m, r: b.p.rinse, f: b.p.fill, c: n(conc(b), 0.0002, 4) }), cols: [['m', 'm / g', 2], ['r', 'rinsed'], ['f', 'level / mm', 0], ['c', 'c / mol L⁻¹', 4]],
  scene(k, b) {
    const bal = k.balance([-0.3, 0.02, 0]), pap = k.box(0.05, 0.05, 0.001, 'paper', [-0.3, 0.04, 0.067]), h = k.heap([-0.3, 0.04, 0.068]), bk = k.beaker([-0.1, 0, 0], 150), fl = k.vessel([0.1, 0, 0], [[0, 0], [0.037, 0], [0.041, 0.008], [0.042, 0.03], [0.034, 0.055], [0.012, 0.078], [0.0075, 0.088], [0.0075, 0.17], [0.0095, 0.173]]), ring = k.mesh(new k.THREE.TorusGeometry(0.0088, 0.0005, 8, 40), k.paint('#1b2a22'), [0.1, 0, 0.136]), pan = k.panel([0.3, 0.06, 0], 0.2, 0.26, { px: 420 }), stream = k.rope(0.0016, k.paint('#a9cfda')), rod = k.cyl(0.0022, 0.13, 'glass', [-0.1, 0, 0.07]); k.label('250 mL', [0.1, -0.0425, 0.03], 0.04, 0.018); let t = 0; const full = (() => { fl.set(400); return fl.level; })();
    return (u, dt, s) => { t += dt; bal.set(b.p.m.toFixed(2) + ' g'); h.set(u > 0.08 ? 0 : b.p.m); const pour = ramp(u, 0.42, 0.6), up = Math.sin(Math.PI * ramp(u, 0.36, 0.68)); bk.set(80 * (1 - pour) * (u > 0 ? 1 : 1), '#cfe3ea', 0.42); bk.g.position.set(-0.1 + 0.14 * up, 0, 0.19 * up); bk.g.rotation.y = 1.4 * ramp(up, 0.75, 1); rod.visible = u < 0.36; rod.position.x = -0.1 + (u > 0.08 && u < 0.36 ? 0.012 * Math.cos(t * 12) : 0.006); rod.position.y = u > 0.08 && u < 0.36 ? 0.012 * Math.sin(t * 12) : 0; stream.mesh.visible = pour > 0 && pour < 1; stream.set([0.1, 0, 0.21], [0.1, 0, 0.02]);
      const top = 0.136 + b.p.fill * 0.001 * 0.9, vol = k.volAt(fl, top); fl.set(u < 0.42 ? 0.01 : 80 * pour + (vol - 80) * ramp(u, 0.68, 0.96), '#cfe3ea', 0.42);
      pan.draw(b.p.fill + (u > 0.95), (g, W, H) => { k.text(g, 'the mark', W / 2, 46, 36); g.strokeStyle = '#7fa3a8'; g.lineWidth = 6; g.beginPath(); g.moveTo(120, 70); g.lineTo(120, H); g.moveTo(300, 70); g.lineTo(300, H); g.stroke(); const y = H / 2 + 30 - b.p.fill * 16; if (u > 0.95) { g.fillStyle = 'rgba(90,160,185,.45)'; g.beginPath(); g.moveTo(120, y - 26); g.quadraticCurveTo(130, y, 210, y); g.quadraticCurveTo(290, y, 300, y - 26); g.lineTo(300, H); g.lineTo(120, H); g.fill(); } g.strokeStyle = '#a6231c'; g.lineWidth = 3; g.beginPath(); g.moveTo(104, H / 2 + 30); g.lineTo(316, H / 2 + 30); g.stroke(); }); };
  },
  steps: [
    Q('You want 250 mL of <b>0.100 mol L⁻¹</b> sodium carbonate, [[Na2CO3]], of molar mass 106.0 g mol⁻¹. What mass will you weigh?', 'm', 'g', NA2CO3 * 0.025, () => 'm = 0.100 × 0.250 × 106.0 = 2.65 g', '', { tol: 0.006, hints: ['First the moles: concentration times volume in litres.', 'Then multiply the moles by the molar mass.'] }),
    W('After pouring the solution into the flask, a student does not rinse the beaker. The final concentration will be', ['a little too high', 'a little too low', 'unaffected'], 1, 'A film of solution clings to the beaker, the rod and the funnel, and carries some of your weighed solid with it. It must be washed into the flask.'),
    M('See what the rinsing is worth. Make up 2.65 g once without rinsing and once with, filling each time exactly to the mark.', 'r', 2, [{ rinse: 'no' }, { rinse: 'yes' }], { set: { m: 2.65, fill: 0, rinse: 'no' }, lock: ['m', 'fill'], where: r => r.m === 2.65 && r.f === 0, reveal: true }),
    Q('By what percentage is the unrinsed solution too weak, compared with the rinsed one?', 'loss', '%', b => { const f = q => last(b, r => r.m === 2.65 && r.f === 0 && r.r === q).c; return (1 - f('no') / f('yes')) * 100; }, b => { const f = q => last(b, r => r.m === 2.65 && r.f === 0 && r.r === q).c; return `(${f('yes').toFixed(4)} − ${f('no').toFixed(4)}) ÷ ${f('yes').toFixed(4)} × 100 = ${((1 - f('no') / f('yes')) * 100).toFixed(1)}%`; }, '', { tol: 0.05, abs: 0.15 }),
    Z('Another student fills the flask <b>past</b> the mark, then takes out the extra water with a dropper. Is the solution saved?', ['Yes, the level is right now', 'No, some solute was taken out with the water', 'Yes, if the dropper is clean'], 1, 'What comes out is solution, not water. There is nothing to be done but to begin again.', { hint: 'What exactly is in the dropper?' }),
    X('Now make 250 mL of <b>0.150 mol L⁻¹</b>, right to within half a per cent.', [{ m: 3.98, rinse: 'yes', fill: 0 }], r => Math.abs(r.c - 0.15) < 0.00075, r => `You made ${r.c.toFixed(4)} mol L⁻¹. ${r.r === 'no' ? 'Rinse the beaker into the flask.' : r.f ? 'Fill exactly to the mark.' : r.c > 0.15 ? 'Weigh out less.' : 'Weigh out more.'}`, 'That is a standard solution. Every titration in this book rests on one like it.', { hints: ['m = 0.150 × 0.250 × 106.0.', 'That is 3.975 g. Choose the nearest setting, rinse, and fill to 0 mm.'] }),
  ],
  lesson: [
    ['p', 'To measure an unknown you need something known. In the chemistry of solutions that is a <b>standard solution</b>, one whose concentration has been fixed by weighing.'],
    ['h', 'Concentration'],
    ['p', 'The concentration of a solution is the amount of solute in each litre.'], ['eq', 'c = \\frac{n}{V}     n = \\frac{m}{M}'],
    ['p', 'Here $n$ is in moles, $V$ in litres and $M$ is the molar mass. Note that $V$ is the volume of the <b>solution</b>, not of the water you added.'],
    ['h', 'The steps'],
    ['fig', 'chain', 'Leave none of the solid behind.', { t: 'weigh|dissolve|transfer|rinse|fill|mix' }],
    ['p', 'Dissolve the solid in a beaker, in much less water than you need in the end. Pour it through a funnel into a <b>volumetric flask</b>. Rinse the beaker, rod and funnel, and add the rinsings. Fill almost to the mark, and finish with a dropper until the bottom of the meniscus sits on the line. Stopper it and turn it over ten times.'],
    ['ex', 'What mass of [[NaCl]], of molar mass 58.4 g/mol, makes 100 mL of 0.500 mol/L solution?', '$n = 0.500 × 0.100 = 0.0500$ mol, and $m = 0.0500 × 58.4 = 2.92$ g.'],
    ['h', 'Not every solid will do'],
    ['p', 'A <b>primary standard</b> must be pure, must not change in air, and should have a large molar mass so that weighing errors matter little. Sodium carbonate is one. Sodium hydroxide is not, for the pellets take up water and carbon dioxide while they lie on the balance.'],
    ['tip', 'Say <b>“make up to 250 mL”</b> and not “add 250 mL of water”. The second would give more than 250 mL of solution.'],
    ['safe', 'Dissolving can give out heat. Let the solution cool before you fill to the mark, for a warm flask holds slightly less than it says.'],
    ['deep', 'Some solutions are given in <b>molality</b>, moles for each kilogram of solvent. A litre swells on a hot day and a kilogram does not, so molality is the better choice when the temperature changes. You will meet it with freezing points.'],
  ],
  exam: [
    ['What amount of solute is in 250 mL of 0.200 mol/L solution?', 0.05, 'mol', '0.200 × 0.250 = 0.0500 mol.', 0.005],
    ['What mass of NaOH, of molar mass 40.0 g/mol, is needed for 500 mL of 0.100 mol/L?', 2.0, 'g', '0.100 × 0.500 × 40.0 = 2.00 g.', 0.005],
    ['Why is sodium hydroxide a poor primary standard?', ['It is not soluble', 'It takes up water and carbon dioxide from the air', 'Its molar mass is unknown', 'It is a strong base'], 1, 'Its mass on the balance is no longer all sodium hydroxide.'],
    ['A volumetric flask was wet with pure water before use. The concentration will be', ['too low', 'too high', 'unaffected'], 2, 'Water is going to be added anyway. Only the solute and the final volume matter.'],
  ],
}),
make({
  id: 'dilution', ch: 1, name: 'Serial dilution', tag: 'Take a tenth, add water, and do it again. Six steps later one part in a million is left.',
  chalk: ['c₁V₁ = c₂V₂', 'each tube is a tenth of the last', 'mix before you take the next'],
  p: { V: 10, tubes: 1 }, T: 1.8, go: 'Dilute and measure', snd: 'drip', view: { at: [0.02, 0, 0.1], w: 0.7, h: 0.3 },
  ctl: [S('tubes', 'Dilutions, one after another', 'times', 0, 5, 1), S('V', 'Stock taken each time, made up to 100 mL', 'mL', 1, 50, 1)],
  read: b => { const c = 0.5 * (b.p.V / 100) ** b.p.tubes; return { V: b.p.V, k: b.p.tubes, c: Number(n(c, c * 0.008, 9).toPrecision(3)), lc: round(Math.log10(c * 1e6), 3) }; }, cols: [['V', 'taken / mL', 0], ['k', 'times', 0], ['c', 'c / mol L⁻¹', 6]],
  show: (b, u, r) => [r ? (r.c < 1e-3 ? (r.c * 1e6).toPrecision(3) : r.c.toPrecision(3)) : '––', r && r.c < 1e-3 ? 'millionths mol/L' : 'mol/L'], sp: [0.27, 0.04, 0],
  scene(k, b) {
    const rk = k.rack(6, [-0.05, 0, 0], { gap: 0.052 }), pip = k.dropper(); k.reagent([-0.28, 0.05, 0], 'CuSO₄\n0.500 M', '#1c6fd0', { alpha: 0.75 });
    return u => { const f = b.p.V / 100, m = b.p.tubes; rk.tubes.forEach((t, i) => { const on = i < m || (i === m && (u > 0.5 || m === 0)); const c = f ** i; t.set(on ? 5 : i <= m ? 4.5 : 0, k.mixc('#dbeaf2', '#1766cc', c ** 0.42), on ? 0.16 + 0.7 * c ** 0.42 : 0.16); t.tag.set(i <= m ? (i ? `step ${i}` : 'stock') : ''); }); const a = rk.tubes[Math.max(0, m - 1)], z = rk.tubes[m]; pip.g.visible = u > 0 && u < 0.6 && m > 0; pip.g.position.set(a.x + (z.x - a.x) * ramp(u, 0.2, 0.4), 0, 0.085 + 0.09 * Math.sin(Math.PI * ramp(u, 0.1, 0.5))); pip.set(k.mixc('#dbeaf2', '#1766cc', (f ** Math.max(0, m - 1)) ** 0.42), ramp(u, 0.02, 0.12) * (1 - ramp(u, 0.45, 0.58))); pip.drop(0); };
  },
  steps: [
    W('You take 10 mL of a 0.500 mol/L solution and make it up to 100 mL. Then you take 10 mL of <i>that</i> and make it up to 100 mL. The second solution is weaker than the first bottle by a factor of', ['10', '20', '100'], 2, 'Each step divides by ten, and the steps multiply: 10 × 10 = 100. Dilutions never add.'),
    M('Take 10 mL each time and measure the solution after 1, 2, 3, 4 and 5 dilutions.', 'k', 5, [1, 2, 3, 4, 5].map(tubes => ({ tubes })), { set: { V: 10 }, lock: ['V'], where: r => r.V === 10 && r.k > 0, reveal: true }),
    P('Plot the <b>logarithm</b> of the concentration, counted in millionths of a mole per litre, against the number of dilutions.', ['dilutions', r => r.k], ['log (c in μmol/L)', r => r.lc], ['It curves, because each step removes less', 'It is a straight line, falling by 1 for each step', 'It is level'], 1, 'Dividing by ten takes one from the logarithm every time. The pH scale is built on the same idea.', { where: r => r.V === 10, hint: 'How much does it fall from one point to the next?' }),
    Q('One dilution must now give <b>0.0600 mol L⁻¹</b> from the 0.500 mol L⁻¹ stock. What volume of stock goes into the 100 mL flask?', 'V₁', 'mL', 12, () => 'V₁ = 0.0600 × 100 ÷ 0.500 = 12.0 mL', '', { tol: 0.005, hints: ['The moles taken from the bottle all end up in the flask: c₁V₁ = c₂V₂.'] }),
    X('Make a solution of <b>0.00500 mol L⁻¹</b>, a hundred times weaker than the stock, within 3%. You may use one dilution or two.', [{ V: 1, tubes: 1 }, { V: 10, tubes: 2 }], r => Math.abs(r.c / 0.005 - 1) < 0.03, r => `You have ${r.c} mol L⁻¹. The factor should be exactly 100.`, 'It can be done with 1 mL once, or with 10 mL twice. The second way is better, since 1 mL is hard to measure well.', { set: { V: 20, tubes: 1 }, hint: 'A factor of 100 is 1 in 100 once, or 1 in 10 twice.' }),
    Z('A pipette is not rinsed between the tubes, and carries a drop of each strong solution into the next. The weakest tube will be', ['too strong', 'too weak', 'just right'], 0, 'One drop of the first tube holds more solute than the whole of the last. Work from weak to strong, or change the tip each time.', { big: true, hint: 'What does that drop carry with it?' }),
  ],
  lesson: [
    ['p', 'How would you measure out one millionth of a gram? No balance in school could weigh it. Yet you can have it in your hand within five minutes, with a pipette and some water.'],
    ['h', 'Nothing is lost'],
    ['p', 'When water is added to a solution, the moles of solute do not change. They are only spread more thinly.'], ['eq', 'c_{1}V_{1} = c_{2}V_{2}'],
    ['p', 'The ratio of the final to the first volume is the <b>dilution factor</b>. Making 10 mL up to 100 mL is a factor of 10.'],
    ['fig', 'tubes', 'Each tube is made from the one before it.', { l: [{ t: '1' }, { t: '1/10' }, { t: '1/100' }, { t: '1/1000' }] }],
    ['h', 'Again and again'],
    ['p', 'In a <b>serial dilution</b> each solution is made from the last. The factors multiply, so five tenfold steps reach one part in a hundred thousand with nothing but a 10 mL pipette. Going there in one step would need a drop of stock and a bathtub.'],
    ['ex', 'A 2.0 mol/L acid is diluted by 5, then by 20. What is its final concentration?', 'The total factor is $5 × 20 = 100$, so $c = 2.0 ÷ 100 = 0.020$ mol/L.'],
    ['p', 'Biologists count bacteria this way. A drop of milk has too many to count, but after six dilutions a single drop may hold thirty, and those can be counted one at a time.'],
    ['tip', '“Dilute 1 in 10” means 1 mL in a <b>total</b> of 10 mL: 1 mL of solution and 9 mL of water. Adding 10 mL of water gives 1 in 11.'],
    ['safe', 'Always add concentrated acid to water, never water to acid.'],
    ['deep', 'Go on far enough and there is nothing left. One litre of 1 mol/L holds $6 × 10^{23}$ particles. After 24 tenfold dilutions a litre holds, on average, less than one. Homeopathic remedies are often diluted 60 times.'],
  ],
  exam: [
    ['25.0 mL of 0.800 mol/L solution is made up to 200 mL. What is the new concentration?', 0.1, 'mol L⁻¹', '0.800 × 25.0 ÷ 200 = 0.100 mol/L.', 0.005],
    ['What volume of 12 mol/L acid is needed to make 600 mL of 1.0 mol/L?', 50, 'mL', '1.0 × 600 ÷ 12 = 50 mL.', 0.005],
    ['Three dilutions of 1 in 10 are followed by one of 1 in 5. The total factor is', ['35', '150', '5000', '1050'], 2, '10 × 10 × 10 × 5 = 5000.'],
    ['On dilution, which quantity stays the same?', ['Concentration', 'Volume', 'Moles of solute', 'Density'], 2, 'Only solvent is added.'],
  ],
}),
];
