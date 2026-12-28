// Chapter 11, continued. Colour, polarisation and light as a wave
import { make, S, O, W, M, F, P, Q, D, X, Z, n, rad, round, rnd, pickOne, clamp, last } from '../make.js';
import { sin, cos, asin, LASER, nPrism, through, rgbOf, css, sinc2, laser, fringes, still } from './light.js';

const hyp = (x, y) => Math.hypot(x, y);

export default [
make({
  id: 'prism', ch: 11, name: 'Dispersion by a prism', tag: 'Newton buys a prism at a fair and takes sunlight to pieces.',
  chalk: ['violet bends most', 'n depends on colour', 'white = all of them'],
  p: { col: 'white', i: 50 }, T: 0, go: 'Read the deviation', view: { at: [0, 0.05, 0], w: 1.1, h: 0.52, el: 54, az: 0 }, ctl: [O('col', 'Light', [['white', 'White'], ...['red', 'yellow', 'green', 'blue', 'violet'].map(q => [q, LASER[q][0]])]), S('i', 'Angle of incidence', '°', 40, 70, 1)], change: still,
  read: b => b.p.col === 'white' ? null : { col: LASER[b.p.col][0], l: LASER[b.p.col][1], i: b.p.i, d: n(through(b.p.i, LASER[b.p.col][1])[3], 0.03, 1) }, cols: [['col', 'colour'], ['l', 'λ / nm', 0], ['i', 'i / °', 0], ['d', 'deviation / °', 1]], show: (b, r) => r ? [r.d.toFixed(1), 'degrees turned'] : ['–', 'white light: a spectrum'], sp: [0.46, -0.24, 0],
  scene(k, b) {
    const s = 0.17, h = s * Math.sqrt(3) / 2, c = [-0.12, 0.02], z = 0.03, sh = new k.THREE.Shape(); sh.moveTo(-s / 2, -h / 3); sh.lineTo(s / 2, -h / 3); sh.lineTo(0, 2 * h / 3); sh.closePath();
    k.add(new k.THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: false }), new k.THREE.MeshPhysicalMaterial({ color: '#cfe8f2', transparent: true, opacity: 0.42, roughness: 0.03, side: 2 }), [c[0], c[1], 0.004]); k.cyl(0.13, 0.004, k.paint('#efe4c6', { roughness: 0.9 }), [c[0], c[1], 0.002]);
    const lp = k.group(); k.rbox(0.08, 0.05, 0.05, 'iron', [-0.04, 0, 0.03], lp); const beam = k.ray('#ffffff', 0.0028), inner = k.ray('#ffffff', 0.0018), one = k.ray('#ffffff', 0.0026), fan = Array.from({ length: 9 }, (_, i) => { const l = 410 + i * 32, r = k.ray(css(rgbOf(l)), 0.0011); r.alpha(0.95); return { l, r }; });
    const pan = k.panel([0.2, 0.3, 0.02], 0.42, 0.17, { px: 620 });
    const mid = [c[0] - s / 4, c[1] + h / 6], foot = [c[0] + s / 2, c[1] - h / 3], edge = [-0.5, Math.sqrt(3) / 2];   // middle of the left face, foot and direction of the right face
    const trace = (i, l) => { const [r1, , , dv] = through(i, l), d2 = [cos(r1 - 30), sin(r1 - 30)], den = d2[0] * edge[1] - d2[1] * edge[0], t = ((foot[0] - mid[0]) * edge[1] - (foot[1] - mid[1]) * edge[0]) / den, x = [mid[0] + d2[0] * t, mid[1] + d2[1] * t], a = i - 30 - dv; return [[...x, z], [x[0] + cos(a) * 0.5, x[1] + sin(a) * 0.5, z]]; };
    return () => {
      const white = b.p.col === 'white', i = b.p.i, a = i - 30, M0 = [...mid, z], A = [mid[0] - cos(a) * 0.3, mid[1] - sin(a) * 0.3, z], col = white ? '#ffffff' : LASER[b.p.col][2], [x, y] = trace(i, white ? 550 : LASER[b.p.col][1]);
      lp.position.set(A[0], A[1], 0); lp.rotation.z = a * rad; beam.set(A, M0); beam.colour(col); inner.set(M0, x); inner.colour(col); inner.alpha(0.7); if (white) one.hide(); else { one.set(x, y); one.colour(col); }
      fan.forEach(({ l, r }) => { if (!white) return r.hide(); r.set(...trace(i, l)); });
      pan.draw(b.p.col + i, (g, w, H) => { g.fillStyle = '#0c0a08'; g.fillRect(0, 0, w, H); const X = l => w - 60 - (through(i, l)[3] - through(i, 700)[3]) * 260, bar = (l, a, q) => { g.fillStyle = css(rgbOf(l), a); g.fillRect(X(l) - q / 2, 30, q, H - 90); }; if (white) for (let l = 400; l <= 690; l += 2) bar(l, 1, 9); else bar(LASER[b.p.col][1], 1, 9); k.text(g, 'what falls on the wall', w / 2, H - 22, 26, '#e8d8b0'); });
    };
  },
  steps: [
    W('White light goes through a glass prism and comes out as a band of colours. The prism', ['dyes the light', 'sorts colours that were in it already'], 1, 'Newton caught one colour and sent it through a second prism. It did not change any more. And with a lens he put them all together, and got white again.'),
    M('See the spectrum, then send in the single colours one by one at 50°. Read how far each is turned.', 'col', 5, ['red', 'yellow', 'green', 'blue', 'violet'].map(col => ({ col })), { where: r => r.i === 50, set: { i: 50, col: 'white' }, lock: ['i'], reveal: true }),
    Z('Which colour is turned the most?', ['Red', 'Green', 'Violet'], 2, 'Glass slows violet more than red. So its index is greater for violet.', { hint: 'Compare the deviations.' }),
    Q('At 50° the ray goes almost symmetrically, and n = sin((60° + D) ÷ 2) ÷ sin 30°. What is n for the yellow light?', 'n', '', b => sin((60 + last(b, r => r.col === 'Yellow' && r.i === 50).d) / 2) / 0.5, b => { const d = last(b, r => r.col === 'Yellow' && r.i === 50).d; return `sin((60 + ${d}) ÷ 2) ÷ 0.500 = ${sin((60 + d) / 2).toFixed(4)} ÷ 0.500 = ${(sin((60 + d) / 2) / 0.5).toFixed(3)}`; }, '', { tol: 0.005, truth: nPrism(589), tt: 0.006 }),
    P('Plot the deviation against the wavelength.', ['λ − 400 / nm', r => r.l - 400], ['D − 38 / °', r => Math.max(0, r.d - 38)], ['It falls as the wave gets longer, quickly at first', 'It is the same for all'], 0, 'This change of index with wavelength is called dispersion.', { where: r => r.i === 50, curve: () => x => Math.max(0, through(50, 400 + x)[3] - 38) }),
    X('Now yellow light only. There is an angle of least deviation, near 50°. Move away from it until the ray is turned by <i>more</i> than 40°.', [{ i: 64 }], r => r.col === 'Yellow' && r.d > 40, r => r.col !== 'Yellow' ? 'Use the yellow light.' : `It is turned by ${r.d}°.`, 'At least deviation the ray crosses the prism evenly. Rainbows live by such a turning point.', { set: { col: 'yellow', i: 50 }, lock: ['col'] }),
  ],
  lesson: [
    ['p', 'In 1665 the plague closed Cambridge, and Isaac Newton went home. Soon after, with a prism bought at a fair, he made a hole in his shutter and let a ray of sun fall through the glass on the opposite wall. He expected a round spot. He got a long band, five times as long as it was broad, red at one end and violet at the other.'], ['fig', 'prism', 'White light is spread into a spectrum.', {}], ['h', 'Dispersion'], ['p', 'Glass has a slightly different refractive index for each colour, greater for violet than for red. So a prism, which bends light twice the same way, spreads the colours.'], ['p', 'Red, orange, yellow, green, blue, violet: wavelengths from about 700 down to 400 nanometres.'], ['eq', 'n = \\frac{\\t{sin}\\frac{A + D}{2}}{\\t{sin}\\frac{A}{2}}'], ['p', 'This holds when the ray goes through evenly, so that the <b>deviation</b> $D$ is least. $A$ is the angle of the prism.'],
    ['ex', 'A 60° prism has a least deviation of 40.0°. What is n?', '$\\t{sin }50° ÷ \\t{sin }30° = 0.766 ÷ 0.500 = 1.53$.'],
    ['h', 'Beyond the ends'], ['p', 'William Herschel put a thermometer just past the red, where there was nothing to see. It rose more than anywhere. He had found <b>infra-red</b>. Next year Ritter found that silver salts blacken just past the violet: <b>ultra-violet</b>.'],
    ['tip', 'Explain colour in two steps: (1) different colours travel at different speeds in glass, (2) so they are refracted by different amounts. Leaving out step one loses the mark.'],
    ['deep', 'A raindrop is a round prism. Light enters, bounces once off the back, and leaves. Deviation has a turning point, at about 138°, so light piles up there: 42° from the shadow of your own head for red, 40° for violet. That is why the bow is a circle, and why each person sees their own.'],
  ],
  exam: [
    ['The colour that is refracted most by glass is', ['red', 'green', 'violet'], 2, 'It has the greatest index.'],
    ['A 60° prism has a least deviation of 48°. What is n?', sin(54) / 0.5, '', 'sin 54° ÷ sin 30° = 0.809 ÷ 0.500 = 1.62.'],
    ['Radiation just beyond the red end of the spectrum is', ['ultra-violet', 'infra-red', 'X-rays'], 1, 'It is felt as heat.'],
    ['Recombining all the colours of the spectrum gives', ['black', 'white', 'brown'], 1, 'As Newton showed.'],
  ],
}),
make({
  id: 'colour', ch: 11, name: 'Colour mixing', tag: 'Three lamps can make nearly every colour you have ever seen on a screen.',
  chalk: ['red + green = yellow', 'all three = white', 'paint takes away, light adds'],
  p: { r: 10, g: 0, b: 0, fil: 'none' }, secret: () => ({ tr: pickOne([2, 4, 6, 8, 10]), tg: pickOne([2, 4, 6, 8, 10]), tb: pickOne([2, 4, 6, 8, 10]) }), T: 0, go: 'Note this mixture', view: { at: [0, 0.05, 0.2], w: 1.2, h: 0.5, el: 10 }, ctl: [S('r', 'Red', '', 0, 10, 1), S('g', 'Green', '', 0, 10, 1), S('b', 'Blue', '', 0, 10, 1), O('fil', 'Filter', [['none', 'None'], ['red', 'Red'], ['green', 'Green']])], change: still,
  read: b => { const p = b.p, v = [p.r, p.fil === 'red' ? 0 : p.g, p.fil === 'none' ? p.b : 0]; if (p.fil === 'green') v[0] = 0; const s = Math.max(...v), key = v.map(q => s && q / s > 0.7 ? 1 : 0).join(''); return { r: p.r, g: p.g, b: p.b, name: !s ? 'black' : { 100: 'red', '010': 'green', '001': 'blue', 110: 'yellow', 101: 'magenta', '011': 'cyan', 111: 'white' }[key], off: round(Math.hypot(p.r - p.tr, p.g - p.tg, p.b - p.tb), 1) }; },
  cols: [['r', 'red', 0], ['g', 'green', 0], ['b', 'blue', 0], ['name', 'you see']], show: (b, r) => [r.name, 'where all three meet'], sp: [0.42, -0.2, 0], sw: 0.26,
  scene(k, b) {
    const lamps = ['#ff2a1a', '#22e03a', '#2a4aff'].map((c, i) => { const g = k.group([-0.42 + i * 0.12, -0.2, 0]); k.cyl(0.035, 0.09, 'black', [0, 0, 0.06], 'y', g); return k.cyl(0.03, 0.004, k.lit(c, 1), [0, 0.047, 0.06], 'y', g); }), pan = k.panel([-0.22, 0.3, 0.03], 0.62, 0.42, { px: 620 }), tar = k.panel([0.36, 0.28, 0.03], 0.24, 0.3, { px: 300 });
    return () => {
      const p = b.p, pass = { none: [1, 1, 1], red: [1, 0.03, 0.03], green: [0.03, 1, 0.03] }[p.fil], v = [p.r, p.g, p.b].map((q, i) => q / 10 * pass[i]); lamps.forEach((f, i) => { f.material.emissiveIntensity = [p.r, p.g, p.b][i] / 8; });
      pan.draw(v.join(), (c, w, H) => { c.fillStyle = '#0a0908'; c.fillRect(0, 0, w, H); c.globalCompositeOperation = 'lighter'; const R = H * 0.27; [[w / 2, H * 0.34], [w / 2 - R * 0.62, H * 0.34 + R * 1.05], [w / 2 + R * 0.62, H * 0.34 + R * 1.05]].forEach(([x, y], i) => { const q = [0, 0, 0]; q[i] = v[i]; c.fillStyle = css(q); c.beginPath(); c.arc(x, y, R, 0, 7); c.fill(); }); });
      tar.draw([p.tr, p.tg, p.tb, p.r, p.g, p.b].join(), (c, w, H) => { const y = (H - 120) / 2; c.fillStyle = '#2a2018'; c.fillRect(0, 0, w, H); c.fillStyle = css([p.tr / 10, p.tg / 10, p.tb / 10]); c.fillRect(30, 40, w - 60, y); c.fillStyle = css([p.r / 10, p.g / 10, p.b / 10]); c.fillRect(30, 40 + y, w - 60, y); k.text(c, 'to match', w / 2, 30, 26, '#e8d8b0'); k.text(c, 'yours', w / 2, H - 44, 26, '#e8d8b0'); });
    };
  },
  steps: [
    W('A red light and a green light shine on the same white wall. Where they overlap you see', ['brown', 'yellow', 'dark green'], 1, 'Light adds. With paints you would get mud, since each paint takes light away.'),
    M('Set the lamps to make yellow, cyan, magenta and white, and note each.', 'name', 4, [{ r: 10, g: 10, b: 0 }, { r: 0, g: 10, b: 10 }, { r: 10, g: 0, b: 10 }, { r: 10, g: 10, b: 10 }], { set: { fil: 'none' }, lock: ['fil'], where: r => ['yellow', 'cyan', 'magenta', 'white'].includes(r.name), reveal: true, hint: 'Two lamps at full make each of the first three. The third lamp makes white.' }),
    Z('Yellow and blue lights together make', ['green', 'white', 'violet'], 1, 'For yellow is red and green, and the blue supplies what is missing. Two such colours are called complementary.', { hint: 'What is yellow made of?' }),
    D('Put a red filter over the lamps, with all three at 10.', [{ r: 10, g: 10, b: 10 }], { set: { fil: 'red', r: 10, g: 10, b: 10 }, lock: ['fil'], say: 'Only the red gets through. A filter adds nothing. It takes away.' }),
    Z('A red rose is seen in pure green light. It looks', ['red', 'green', 'almost black'], 2, 'It reflects only red, and there is none to reflect. Do not choose ties by the light of a sodium lamp.', { hint: 'A red thing is one that absorbs green and blue.' }),
    X('Match the strange colour on the right. Come within two steps on the three dials taken together.', b => [{ r: b.p.tr, g: b.p.tg, b: b.p.tb }], r => r.off <= 2.3, r => r.off > 6 ? 'Still far away.' : 'Close. Compare the two halves.', b => `The recipe was ${b.p.tr}, ${b.p.tg}, ${b.p.tb}.`, { set: { fil: 'none' }, lock: ['fil'], hint: 'Match the strongest colour first. The dials of the target are all even numbers.' }),
  ],
  lesson: [
    ['p', 'Put a drop of water on a white part of a screen and look closely. There is no white there. There are only tiny lamps of red, green and blue. The white is made in your head.'], ['h', 'Three kinds of cone'], ['p', 'The retina has three kinds of cells for colour. One answers best to long waves, one to middling, one to short. Every colour you see is a mixture of three signals. So three lamps are enough to imitate nearly all.'], ['fig', 'prism', 'The spectrum holds many wavelengths. The eye boils them down to three numbers.', {}], ['h', 'Adding light'], ['eq', 'R + G = \\t{yellow}   G + B = \\t{cyan}   R + B = \\t{magenta}'], ['p', 'All three make white. These are the <b>primary colours of light</b>.'], ['h', 'Taking light away'], ['p', 'Paints, inks and filters <b>absorb</b>. Yellow ink takes away blue. Cyan ink takes away red. Print one on the other and only green is left. The primaries of printing are cyan, magenta and yellow.'],
    ['ex', 'A green leaf is lit with magenta light. What colour is it?', 'Magenta is red and blue. The leaf reflects only green. It looks black.'],
    ['tip', 'To find the colour of a thing: write what light falls on it, cross out what it absorbs, and see what is left.'],
    ['p', 'The sky is blue because air scatters short waves far more than long ones. At sunset the light has come through so much air that the blue is gone, and red is left.'],
    ['deep', 'There is no magenta in the rainbow. No single wavelength gives it. It is the brain’s own invention, for the case when the two outer cones answer and the middle one is silent. About one man in twelve lacks one kind of cone or has it shifted. Some shrimps have twelve kinds.'],
  ],
  exam: [
    ['Red and blue light together give', ['magenta', 'cyan', 'yellow'], 0, 'Learn the three pairs.'],
    ['A blue shirt seen in red light looks', ['blue', 'red', 'black'], 2, 'It absorbs red, and there is no blue to reflect.'],
    ['A green filter works by', ['adding green', 'absorbing the other colours', 'changing red to green'], 1, 'A filter only takes away.'],
    ['How many different kinds of colour-sensitive cells does the normal human eye have?', 3, '', 'There are 3 kinds of cone.'],
  ],
}),
make({
  id: 'malus', ch: 11, name: 'Malus’s law', tag: 'Two pieces of clear plastic, crossed, make darkness.',
  chalk: ['I = I₀ cos²θ', 'light is transverse', 'crossed: dark'],
  p: { a: 0, mid: 'off' }, T: 0, go: 'Read the light meter', view: { at: [0, 0, 0.15], w: 1.2, h: 0.4, el: 13, az: -20 }, ctl: [S('a', 'Turn the analyser', '°', 0, 180, 5), O('mid', 'Third sheet at 45°', [['off', 'Out'], ['on', 'In']])], change: still,
  read: b => ({ a: b.p.a, mid: b.p.mid === 'on' ? 'in' : '–', I: Math.max(0, n(b.p.mid === 'on' ? 50 * cos(b.p.a - 45) ** 2 : 100 * cos(b.p.a) ** 2, 0.4, 1)) }), cols: [['a', 'θ / °', 0], ['mid', 'third'], ['I', 'light / %', 1]], show: (b, r) => [r.I.toFixed(1), 'per cent'], sp: [0.5, -0.16, 0],
  scene(k, b) {
    k.rail(1.1); k.lamp([-0.5, 0, 0.1], '#ffe9b0', 0.035).set(1); k.cyl(0.02, 0.1, 'iron', [-0.5, 0, 0.05]);
    const pol = x => { const g = k.group([x, 0, 0.15]); k.add(new k.THREE.TorusGeometry(0.07, 0.007, 10, 48).rotateY(Math.PI / 2), k.m('brass').clone(), [0, 0, 0], g); k.cyl(0.068, 0.002, k.paint('#6d6a78', { transparent: true, opacity: 0.45, depthWrite: false }), [0, 0, 0], 'x', g); const rot = k.group([0, 0, 0], g); for (let i = -4; i <= 4; i++) k.box(0.003, 0.0012, 0.13 * Math.sqrt(1 - (i / 4.8) ** 2), 'black', [0, i * 0.013, 0], rot); k.sph(0.007, 'red', [0, 0, 0.078], rot); k.cyl(0.004, 0.07, 'brass', [0, 0, -0.1], 'z', g); k.box(0.05, 0.05, 0.012, 'iron', [0, 0, -0.134], g); return { g, rot }; };
    pol(-0.28); const B = pol(-0.08), C = pol(0.12); B.rot.rotation.x = 45 * rad; const cell = k.group([0.36, 0, 0.15]); k.cyl(0.035, 0.03, 'black', [0, 0, 0], 'x', cell); const face = k.cyl(0.026, 0.004, k.lit('#ffe9b0', 1), [-0.017, 0, 0], 'x', cell); k.cyl(0.004, 0.12, 'brass', [0, 0, -0.075], 'z', cell);
    const beam = (x1, x2) => { const o = k.add(new k.THREE.CylinderGeometry(0.02, 0.02, 1, 24, 1, true).rotateZ(Math.PI / 2), new k.THREE.MeshBasicMaterial({ color: '#ffe9b0', transparent: true, opacity: 0.3, depthWrite: false, toneMapped: false })); o.scale.x = x2 - x1; o.position.set((x1 + x2) / 2, 0, 0.15); return a => { o.material.opacity = 0.36 * Math.sqrt(a); }; }, b1 = beam(-0.46, -0.28), b2 = beam(-0.28, -0.08), b3 = beam(-0.08, 0.12), b4 = beam(0.12, 0.34); b1(1); b2(0.6);
    return () => { const on = b.p.mid === 'on', I = on ? 0.5 * cos(b.p.a - 45) ** 2 : cos(b.p.a) ** 2; B.g.visible = on; C.rot.rotation.x = b.p.a * rad; b3(on ? 0.3 : 0.6); b4(0.6 * I); face.material.emissiveIntensity = 0.02 + I * 1.4; };
  },
  steps: [
    W('You look at a lamp through two polarising sheets and turn one by a quarter turn. The lamp', ['does not change', 'goes almost dark', 'gets brighter'], 1, 'The first sheet lets through only light that shakes one way. The second, crossed, stops precisely that.'),
    M('Turn the analyser and take eight readings from 0° to 180°.', 'a', 8, [0, 20, 40, 60, 90, 110, 140, 180].map(a => ({ a })), { gap: 9, where: r => r.mid === '–', set: { mid: 'off' }, lock: ['mid'], reveal: true }),
    P('Look at the shape. At what angles is there no light?', ['θ / °', r => r.a], ['light / %', r => r.I], ['At 0° and 180°', 'At 90°', 'At 45°'], 1, 'And it is brightest at 0° and 180°, where the sheets agree.', { where: r => r.mid === '–', curve: () => a => 100 * cos(a) ** 2 }),
    F('Étienne Malus, an officer of engineers, found the law in 1809. Plot the light against cos²θ.', ['cos²θ', r => cos(r.a) ** 2], ['light / %', r => r.I], true, '%', { where: r => r.mid === '–' }),
    Q('Sheets at 60° pass what percentage of the light that left the first sheet?', 'I', '%', () => 25, () => '100 × cos²60° = 100 × 0.25 = 25%', '', { abs: 0.6 }),
    D('Now a riddle. Cross the sheets at 90°, so that all is dark. Then put a <i>third</i> sheet between them at 45°.', [{ a: 90, mid: 'on' }], { set: { a: 90, mid: 'off' }, lock: ['a'], done: b => b.rows.length > b.flags.mark && last(b).mid === 'in', say: 'Light comes back! Adding an obstacle has let light through. The middle sheet does not only stop light. It turns it, to 45°, and the last sheet then passes half of that.' }),
    Q('How much should get through all three, by Malus’s law used twice?', 'I', '%', () => 25, () => 'cos²45° × cos²45° = 0.50 × 0.50 = 0.25 = 25%', b => `You measured ${last(b).I}%.`, { abs: 0.6 }),
  ],
  lesson: [
    ['p', 'One evening in 1808 Malus looked through a crystal at the windows of the Luxembourg Palace, blazing in the sunset. As he turned the crystal, the reflected light faded and returned. The light had <i>sides</i>.'], ['h', 'Transverse waves'], ['p', 'Shake a rope through a fence. If you shake it up and down, along the gaps, the wave goes through. Shake it from side to side and the fence stops it. A sound wave, which pushes along its path, would not care. So light must be a <b>transverse</b> wave.'], ['p', 'Ordinary light shakes in all directions across its path. A <b>polariser</b> passes one of them.'], ['fig', 'wave', 'After a polariser, light vibrates in one plane only.', {}], ['h', 'Malus’s law'], ['p', 'The second sheet passes the part of the amplitude that lies along it, $A \\t{cos }θ$. Intensity goes as the square:'], ['eq', 'I = I_{0}\\t{ cos}^{2}θ'],
    ['ex', 'Unpolarised light of 80 units meets two sheets 30° apart. What comes out?', 'The first passes half: 40. The second passes $\\t{cos}^{2}30° = 0.75$ of that: 30 units.'],
    ['tip', 'The first sheet always halves <b>unpolarised</b> light, whatever its angle. Malus’s law starts only from the second.'],
    ['p', 'Light glancing off water is polarised, mostly sideways. Sunglasses with upright polarisers cut the glare and show you the fish. Most flat screens have two polarisers with a liquid crystal between them that turns the light, or does not.'],
    ['deep', 'The third-sheet riddle is quantum mechanics in a toy box. Each photon either passes a sheet or not, with chance cos²θ. And if it passes, it is changed: it has forgotten its old direction. A measurement is not a peep. It is an act.'],
  ],
  exam: [
    ['Polarised light of 60 units meets a sheet at 45°. How much passes?', 30, '', '60 × 0.5 = 30 units.'],
    ['Polarisation shows that light is', ['a longitudinal wave', 'a transverse wave', 'a stream of particles'], 1, 'Only transverse waves can be polarised.'],
    ['Unpolarised light of 100 units passes two sheets at 60° to each other. What emerges, in units?', 12.5, '', '100 ÷ 2 = 50; 50 × 0.25 = 12.5.'],
    ['Which of these can not be polarised?', ['Radio waves', 'Sound in air', 'X-rays'], 1, 'Sound in air is longitudinal.'],
  ],
}),
make({
  id: 'lightisl', ch: 11, name: 'Inverse square law for light', tag: 'Step back from the lamp, and the page grows dim. How dim?',
  chalk: ['E = P / 4πr²', 'twice as far: a quarter', 'how we weigh the stars'],
  p: { r: 50, lamp: 'std' }, secret: () => ({ k: rnd(2, 4, 0.1) }), T: 0, go: 'Read the light meter', view: { at: [0, 0, 0.14], w: 1.35, h: 0.4, el: 15 }, ctl: [S('r', 'Lamp to meter', 'cm', 15, 100, 5), O('lamp', 'Lamp', [['std', 'Standard'], ['x', 'Unknown']])],
  read: b => { const E = 1 / (b.p.r / 100) ** 2 * 10 * (b.p.lamp === 'x' ? b.p.k : 1); return { lamp: b.p.lamp === 'x' ? 'unknown' : 'standard', r: b.p.r, E: n(E, 0.006 * E + 0.05, 1) }; }, cols: [['lamp', 'lamp'], ['r', 'r / cm', 0], ['E', 'E / lux', 1]], show: (b, r) => [r.E.toFixed(1), 'lux'], sp: [0.34, -0.24, 0],
  scene(k, b) {
    k.rail(1.3); k.cyl(0.02, 0.07, 'iron', [-0.55, 0, 0.05]); const lamp = k.lamp([-0.55, 0, 0.08], '#ffe9b0', 0.03), c = k.group(); k.box(0.02, 0.12, 0.12, 'black', [0.01, 0, 0.13], c); const face = k.box(0.002, 0.1, 0.1, k.lit('#fff2cc', 0.5), [-0.001, 0, 0.13], c); k.cyl(0.004, 0.06, 'brass', [0.01, 0, 0.045], 'z', c); k.box(0.05, 0.05, 0.012, 'iron', [0.01, 0, 0.016], c);
    const corner = [[-1, -1], [1, -1], [-1, 1], [1, 1]], R = corner.map(() => k.ray('#ffd34a', 0.001)), far = corner.map(() => k.ray('#ffd34a', 0.0008));
    return () => { const x = b.p.lamp === 'x', r = b.p.r / 100; lamp.colour(x ? '#cfe4ff' : '#ffe9b0'); lamp.set(x ? 1 : 0.6); c.position.x = -0.55 + r; face.material.emissiveIntensity = clamp(0.06 / r / r * (x ? b.p.k : 1), 0.03, 2.4); corner.forEach(([a, d], i) => { const s = r * 0.12; R[i].set([-0.55, 0, 0.13], [-0.55 + r, a * s, 0.13 + d * s]); R[i].alpha(0.5); const [a2, d2] = corner[[1, 3, 0, 2][i]]; far[i].set([-0.55 + r - 0.003, a * s, 0.13 + d * s], [-0.55 + r - 0.003, a2 * s, 0.13 + d2 * s]); }); };
  },
  steps: [
    W('A page 1 m from a lamp is moved to 3 m. The light on it falls to', ['a third', 'a sixth', 'a ninth'], 2, 'The same light spreads over nine times the area. Hold a square card and look at its shadow on a wall three times as far away.'),
    M('With the standard lamp, read the meter at six distances.', 'r', 6, [20, 25, 35, 50, 70, 100].map(r => ({ r })), { gap: 5, where: r => r.lamp === 'standard', set: { lamp: 'std' }, lock: ['lamp'], reveal: true }),
    F('Plot the illumination against 1/r².', ['1/r² / m⁻²', r => 1 / (r.r / 100) ** 2], ['E / lux', r => r.E], true, 'cd', { where: r => r.lamp === 'standard', say: b => `A straight line through zero. The gradient, ${b.fit.m.toFixed(1)}, is the strength of the lamp in candelas.` }),
    D('Change to the unknown lamp and read it at 50 cm.', [{ r: 50 }], { set: { lamp: 'x', r: 50 }, lock: ['lamp', 'r'] }),
    Q('How many candelas has the unknown lamp? I = E × r².', 'I', 'cd', b => last(b).E * 0.25, b => `I = ${last(b).E} × 0.50² = ${(last(b).E * 0.25).toFixed(1)} cd`, '', { truth: b => b.p.k * 10, tt: 1 }),
    Q('A star has the same true brightness as the Sun but looks 10¹⁰ times fainter. How many times further away is it? Answer in units of 10⁵.', 'N', '× 10⁵', () => 1, () => '√(10¹⁰) = 10⁵, which is 1.0 × 10⁵ times', 'The Sun is 8 light-minutes away, so the star is about 1.6 light-years off. Astronomers measure the galaxies in this way, with stars of known brightness.', { hints: ['The distance goes as the square root of the faintness.'] }),
  ],
  lesson: [
    ['p', 'Read by a candle and draw back. At twice the distance you would need not two candles but four. Kepler reasoned it out in 1604.'], ['fig', 'sun', 'The same light crosses every sphere. Larger spheres get it thinner.', {}], ['p', 'Light leaving a small lamp spreads over a sphere. At distance $r$ the sphere has area $4πr^{2}$. So the light on each square metre is'], ['eq', 'E = \\frac{P}{4πr^{2}}'], ['p', 'Gravity, electric force, sound and radiation from a grain of radium all thin out in the same way, and for the same reason: space has three dimensions.'],
    ['ex', 'A lamp gives 80 lux at 1.5 m. What does it give at 4.0 m?', '$80 × (1.5 ÷ 4.0)^{2} = 11$ lux.'],
    ['tip', 'To test the law, do not only plot E against r and call the curve “inverse square”. Plot E against 1/r² and show a straight line through the origin, or show that $E r^{2}$ is constant.'],
    ['tip', 'The law holds for a source that is <b>small</b> compared with the distance. A long tube thins out as 1/r, and a laser beam hardly at all.'],
    ['p', 'Do the experiment in a dark room, or first read the background with the lamp off and subtract it.'],
    ['deep', 'If the universe were infinite, eternal and full of stars, then every line of sight would end on a star. Each shell of stars is fainter as 1/r² but holds more stars as r². So the night sky should blaze like the Sun. It does not. The darkness of the night is evidence that the universe had a beginning.'],
  ],
  exam: [
    ['A lamp gives 36 lux at 2.0 m. What does it give at 6.0 m, in lux?', 4, 'lux', '36 ÷ 9 = 4.0 lux.'],
    ['To make the light on a page four times stronger, bring the lamp to', ['a quarter of the distance', 'half the distance', 'a sixteenth of the distance'], 1, 'Half as far, four times the light.'],
    ['A 100 W lamp radiates evenly. What is the intensity 2.0 m away, in W m⁻²?', 100 / (16 * Math.PI), 'W m⁻²', '100 ÷ (4π × 4.0) = 1.99 W m⁻².'],
    ['The inverse square law for light is a result of', ['absorption by air', 'the geometry of space', 'the colour of the lamp'], 1, 'The light is not lost, only spread.'],
  ],
}),
make({
  id: 'doubleslit', ch: 11, name: 'Young’s double slit', tag: 'The experiment that turned light into a wave.',
  chalk: ['Δx = λD / d', 'light + light = darkness', 'closer slits: wider fringes'],
  p: { l: 'red', d: 0.25, D: 2 }, secret: () => ({ hid: pickOne([450, 473, 514, 561, 594]) }), T: 0, go: 'Measure ten fringes', view: { at: [0.02, 0.05, 0.17], w: 1.4, h: 0.46, el: 13 }, ctl: [S('D', 'Slits to screen', 'm', 1, 5, 0.5, 1), S('d', 'Between the slits', 'mm', 0.1, 0.6, 0.05, 2), O('l', 'Laser', [['red', 'Red, 633 nm'], ['x', 'Unknown']])], change: still,
  read: b => { const l = b.p.l === 'x' ? b.p.hid : 633; return { l: b.p.l === 'x' ? 'unknown' : '633 nm', d: b.p.d, D: b.p.D, x: n(l * 1e-3 * b.p.D / b.p.d, 0.01, 2) }; }, cols: [['l', 'laser'], ['d', 'd / mm', 2], ['D', 'D / m', 1], ['x', 'fringe spacing / mm', 2]], show: (b, r) => [r.x.toFixed(2), 'mm apart'], sp: [0.0, -0.22, 0],
  scene(k, b) { const paint = fringes(k, 40); k.box(0.006, 0.08, 0.09, 'black', [-0.4, 0, 0.14]); for (const s of [-1, 1]) k.box(0.008, 0.002, 0.03, k.lit('#ff8a6a', 1), [-0.4, s * 0.004, 0.14]); return () => { const l = b.p.l === 'x' ? b.p.hid : 633, dx = l * 1e-3 * b.p.D / b.p.d; paint([l, b.p.d, b.p.D].join(), l, 36, x => Math.cos(Math.PI * x / dx) ** 2 * sinc2(Math.PI * x / dx * 0.04 / b.p.d)); }; },
  steps: [
    W('Laser light passes two narrow slits side by side and falls on a distant screen. You see', ['two bright lines', 'a row of many bright and dark bands', 'one broad patch'], 1, 'Two lines is what bullets would do. Many bands is what waves do. In the dark ones, light has met light and made darkness.'),
    M('Keep the slits 0.25 mm apart. Measure the fringe spacing for five distances of the screen.', 'D', 5, [1, 2, 3, 4, 5].map(D => ({ D })), { gap: 0.5, where: r => r.d === 0.25 && r.l === '633 nm', set: { d: 0.25, l: 'red' }, lock: ['d', 'l'], reveal: true }),
    F('Plot the spacing against the distance.', ['D / m', r => r.D], ['Δx / mm', r => r.x], true, 'mm m⁻¹', { where: r => r.d === 0.25 && r.l === '633 nm' }),
    Q('The gradient is λ/d. So λ = gradient × 10⁻³ × 0.25 × 10⁻³ m. What is the wavelength, in nanometres?', 'λ', 'nm', b => b.fit.m * 250, b => `λ = ${b.fit.m.toFixed(3)} × 10⁻³ × 0.25 × 10⁻³ = ${(b.fit.m * 0.25).toFixed(3)} × 10⁻⁶ m = ${(b.fit.m * 250).toFixed(0)} nm`, 'With a metre rule you have measured something a hundred times thinner than a hair.', { truth: 633, tt: 12 }),
    M('Now keep D at 3.0 m and change the slits. Try four separations.', 'd', 4, [0.1, 0.2, 0.4, 0.6].map(d => ({ d })), { gap: 0.04, where: r => r.D === 3 && r.l === '633 nm', set: { D: 3, l: 'red' }, lock: ['D', 'l'], say: 'The closer the slits, the wider the fringes. Small things make large patterns.' }),
    D('Put in the unknown laser, with d = 0.20 mm and D = 5.0 m.', [{}], { set: { l: 'x', d: 0.2, D: 5 }, lock: ['l', 'd', 'D'] }),
    Q('What is its wavelength, in nm?', 'λ', 'nm', b => last(b).x * 40, b => `λ = Δx d ÷ D = ${last(b).x} × 10⁻³ × 0.20 × 10⁻³ ÷ 5.0 = ${(last(b).x * 0.04).toFixed(4)} × 10⁻⁶ m = ${(last(b).x * 40).toFixed(0)} nm`, '', { truth: b => b.p.hid, tt: 6, hints: ['λ = Δx d ÷ D. Take care with the millimetres.'] }),
  ],
  lesson: [
    ['p', 'Newton had said that light was a stream of particles, and nobody liked to contradict Newton. Then in 1803 Thomas Young, a London physician, told the Royal Society that under certain conditions <i>light added to light makes darkness</i>. He was laughed at in print. He was right.'], ['fig', 'slits', 'Waves from the two slits overlap and interfere.', { d: 1 }], ['p', 'Each slit sends out a round wave. At the middle of the screen the two paths are equal, and the waves agree: bright. Move sideways and one path grows longer. When the difference is half a wave: dark. A whole wave: bright again.'], ['eq', 'd\\t{ sin }θ = nλ     Δx = \\frac{λD}{d}'], ['p', 'Here $d$ is the distance between the slits, $D$ from slits to screen, and Δx from one bright band to the next.'],
    ['ex', 'Slits 0.40 mm apart give fringes 3.0 mm apart on a screen 2.0 m away. Find λ.', '$λ = 3.0 × 10^{−3} × 0.40 × 10^{−3} ÷ 2.0 = 6.0 × 10^{−7}$ m = 600 nm.'],
    ['tip', 'Measure across <b>ten</b> fringes and divide by ten. The error is divided by ten too.'],
    ['tip', 'The slits must be lit by the <b>same</b> source, so that they are coherent. Two separate lamps never give fringes, since each changes its phase a hundred million times a second.'],
    ['deep', 'Turn the light down until only one photon is in the apparatus at a time. Each makes a single dot on the screen. But let a million come, one by one, and the dots build up the same bands. Each photon went through... both? Feynman said that this experiment holds the only mystery of quantum mechanics.'],
  ],
  exam: [
    ['λ = 500 nm, D = 3.0 m, d = 0.50 mm. What is the fringe spacing, in mm?', 3, 'mm', '500 × 10⁻⁹ × 3.0 ÷ 0.50 × 10⁻³ = 3.0 × 10⁻³ m = 3.0 mm.'],
    ['Changing from red to blue light makes the fringes', ['wider apart', 'closer together', 'disappear'], 1, 'Blue has a shorter wavelength.'],
    ['At the first dark fringe the path difference is', ['zero', 'half a wavelength', 'one wavelength'], 1, 'Crest meets trough.'],
    ['The two slits are lit from one source in order to be', ['bright', 'coherent', 'polarised'], 1, 'They then keep a fixed phase relation.'],
  ],
}),
make({
  id: 'singleslit', ch: 11, name: 'Single-slit diffraction', tag: 'Squeeze a beam of light, and it spreads out.',
  chalk: ['sin θ = λ / a', 'narrower slit: wider patch', 'middle band is double width'],
  p: { a: 0.2, l: 'red' }, T: 0, go: 'Measure the middle band', view: { at: [0.02, 0.05, 0.17], w: 1.4, h: 0.46, el: 13 }, ctl: [S('a', 'Slit width', 'mm', 0.05, 0.5, 0.05, 2), O('l', 'Laser', [['red', 'Red'], ['green', 'Green'], ['blue', 'Blue']])], change: still,
  read: b => ({ l: LASER[b.p.l][0], a: b.p.a, w: n(4 * LASER[b.p.l][1] * 1e-3 / b.p.a, 0.1, 1) }), cols: [['l', 'laser'], ['a', 'slit / mm', 2], ['w', 'middle band / mm', 1]], show: (b, r) => [r.w.toFixed(1), 'mm wide'], sp: [0.0, -0.22, 0],
  scene(k, b) { const paint = fringes(k, 40), jaw = [-1, 1].map(() => k.box(0.006, 0.04, 0.09, 'black', [-0.4, 0, 0.14])); return () => { const l = LASER[b.p.l][1], w = 4 * l * 1e-3 / b.p.a; jaw.forEach((o, i) => { o.position.y = (i ? 1 : -1) * (0.02 + b.p.a * 0.012); }); paint([l, b.p.a].join(), l, w / 2, x => Math.min(1, 1.6 * sinc2(2 * Math.PI * x / w))); }; },
  steps: [
    W('A laser beam passes a slit. You make the slit <i>narrower</i>. The patch on the screen becomes', ['narrower', 'wider', 'just dimmer'], 1, 'The more tightly you hold a wave, the more it spreads. Sound through a doorway does the same.'),
    M('With the red laser, measure the middle band for five widths of slit. The screen is 2.0 m away.', 'a', 5, [0.05, 0.1, 0.15, 0.25, 0.5].map(a => ({ a })), { where: r => r.l === 'Red', set: { l: 'red' }, lock: ['l'], reveal: true }),
    F('Plot the width of the band against 1/a.', ['1/a / mm⁻¹', r => 1 / r.a], ['band / mm', r => r.w], true, 'mm²', { where: r => r.l === 'Red' }),
    Q('The band is 2λD ÷ a wide, so λ = gradient ÷ (2D). With the gradient in mm² and D = 2000 mm, what is λ in nanometres?', 'λ', 'nm', b => b.fit.m * 250, b => `λ = ${b.fit.m.toFixed(3)} ÷ 4000 = ${(b.fit.m / 4).toFixed(3)} × 10⁻³ mm = ${(b.fit.m * 250).toFixed(0)} nm`, '', { truth: 633, tt: 14 }),
    M('Now fix the slit at 0.10 mm and use all three lasers.', 'l', 3, [{ l: 'red' }, { l: 'green' }, { l: 'blue' }], { where: r => r.a === 0.1, set: { a: 0.1 }, lock: ['a'] }),
    Z('Which spreads the least?', ['Red', 'Green', 'Blue'], 2, 'The shortest wave. That is why discs came to be read by blue lasers: a smaller spot reads smaller marks.', { hint: 'Compare the last three rows.' }),
  ],
  lesson: [
    ['p', 'Look at a distant street lamp through a narrow gap between two fingers. It is drawn out sideways into a streak, with fine dark lines in it. You are looking at the wave nature of light, and it has been in your hand all your life.'], ['h', 'Why there are dark bands'], ['p', 'Every point in the slit sends out its own small wave. Straight ahead they all agree. At a certain angle the wave from the top edge is a whole wavelength behind that from the bottom. Then each point in the upper half cancels its partner in the lower half, and there is darkness.'], ['eq', '\\t{sin }θ = \\frac{λ}{a}'], ['fig', 'slits', 'One slit: a broad bright middle, and faint bands on either side.', { one: 1 }], ['p', 'The middle band is <b>twice as wide</b> as the others and far brighter.'], ['eq', 'w = \\frac{2λD}{a}'],
    ['ex', 'Light of 600 nm passes a slit of 0.12 mm. How wide is the middle band 1.5 m away?', '$2 × 600 × 10^{−9} × 1.5 ÷ 1.2 × 10^{−4} = 0.015$ m = 15 mm.'],
    ['tip', 'Tell the two patterns apart. <b>Two slits</b>: evenly spaced, about equally bright. <b>One slit</b>: the middle band twice as wide, and the others fading fast.'],
    ['p', 'Diffraction limits every instrument. A telescope, an eye and a camera are all holes. Two stars closer together than about 1.2 λ/D blur into one. This is <b>Rayleigh’s criterion</b>.'],
    ['deep', 'In 1818 Fresnel sent the French Academy a wave theory of light. Poisson, who believed in particles, showed that by this theory there must be a bright spot in the very centre of the shadow of a round disc. How absurd! Arago tried it. The spot was there. It is called Poisson’s spot, which seems hard on Fresnel.'],
  ],
  exam: [
    ['Light of 500 nm passes a slit of 0.10 mm. At what angle is the first dark band, in degrees?', asin(0.005), '°', 'sin θ = 500 × 10⁻⁹ ÷ 1.0 × 10⁻⁴ = 0.0050, so θ = 0.286°.'],
    ['If the slit is made twice as wide, the middle band becomes', ['twice as wide', 'half as wide', 'four times as wide'], 1, 'w ∝ 1/a.'],
    ['In a single-slit pattern the central maximum is', ['the same width as the others', 'twice as wide as the others', 'dark'], 1, 'And much brighter.'],
    ['Sound bends round a door but light seems not to, because light has', ['a much shorter wavelength', 'a greater speed', 'no wavelength'], 0, 'Diffraction is large only when the gap is comparable with λ.'],
  ],
}),
make({
  id: 'grating', ch: 11, name: 'The diffraction grating', tag: 'Thousands of slits, and light is sorted to a hair’s breadth.',
  chalk: ['d sin θ = nλ', 'd = 1 / (lines per metre)', 'many slits: sharp lines'],
  p: { N: 300, l: 'red', o: 1 }, secret: () => ({ hid: pickOne([447, 502, 588, 668]) }), T: 0, go: 'Read the angle', view: { at: [0, 0.08, 0.03], w: 1.1, h: 0.52, el: 46, az: 0 }, ctl: [O('N', 'Grating, lines per mm', [[100, '100'], [300, '300'], [600, '600']]), S('o', 'Order', '', 0, 5, 1), O('l', 'Light', [['red', 'Red, 633'], ['green', 'Green, 532'], ['x', 'Unknown']])], change: still,
  read: b => { const l = b.p.l === 'x' ? b.p.hid : LASER[b.p.l][1], s = b.p.o * l * 1e-6 * b.p.N; return { l: b.p.l === 'x' ? 'unknown' : LASER[b.p.l][0], N: b.p.N, o: b.p.o, th: s < 0.97 ? n(asin(s), b.p.o ? 0.04 : 0, 1) : 'none' }; }, cols: [['l', 'light'], ['N', 'lines/mm', 0], ['o', 'order n', 0], ['th', 'θ / °', 1]], show: (b, r) => typeof r.th === 'number' ? [r.th.toFixed(1), 'degrees'] : ['–', 'no such order'], sp: [0.46, -0.2, 0],
  scene(k, b) {
    const c = [-0.05, -0.12], R0 = 0.42; for (let i = -80; i <= 80; i += 2) { const o = k.box(0.0018, i % 10 ? 0.012 : 0.026, 0.001, 'black', [c[0] + sin(i) * (R0 + 0.015), c[1] + cos(i) * (R0 + 0.015), 0.0075]); o.rotation.z = -i * rad; }
    k.add(new k.THREE.RingGeometry(R0 - 0.005, R0 + 0.04, 80, 1, 10 * rad, 160 * rad), k.paint('#efe4c6', { roughness: 0.9, side: 2 }), [c[0], c[1], 0.006]); laser(k, [c[0], c[1] - 0.06, 0.05], Math.PI / 2); k.box(0.07, 0.004, 0.05, k.paint('#bcd6e6', { transparent: true, opacity: 0.6 }), [c[0], c[1], 0.05]); k.box(0.08, 0.02, 0.02, 'walnut', [c[0], c[1], 0.012]);
    const R = Array.from({ length: 13 }, () => k.ray('#ff3a2a', 0.0016)), dots = Array.from({ length: 13 }, () => k.sph(0.007, k.lit('#ff3a2a', 1.5))), arm = k.group([c[0], c[1], 0.02]); k.box(0.006, 0.36, 0.004, 'brass', [0, 0.2, 0], arm); k.cyl(0.012, 0.03, 'black', [0, 0.39, 0.02], 'y', arm);
    return () => { const l = b.p.l === 'x' ? b.p.hid : LASER[b.p.l][1], col = css(rgbOf(l)); let at = 0; R.forEach((r, i) => { const m = i - 6, s = m * l * 1e-6 * b.p.N, ok = Math.abs(s) < 0.97; dots[i].visible = ok; if (!ok) return r.hide(); const t = asin(s), e = [c[0] + sin(t) * R0, c[1] + cos(t) * R0, 0.05]; r.colour(col); r.set([c[0], c[1], 0.05], e); r.alpha(m === b.p.o ? 1 : 0.4); dots[i].position.set(...e); k.colour(dots[i], col); if (m === b.p.o) at = t; }); arm.rotation.z = -at * rad; };
  },
  steps: [
    W('A grating with <i>more</i> lines to each millimetre spreads the beams', ['less', 'more', 'the same'], 1, 'The lines are closer together. A closer spacing needs a larger angle to make one whole wave of difference.'),
    M('With the 300-line grating and red light, read the angles of all the orders you can find, from 0 up.', 'o', 6, [0, 1, 2, 3, 4, 5].map(o => ({ o })), { where: r => r.N === 300 && r.l === 'Red', set: { N: 300, l: 'red' }, lock: ['N', 'l'] }),
    F('Plot sin θ against the order.', ['order n', r => r.o], ['sin θ', r => sin(r.th)], true, '', { where: r => r.N === 300 && r.l === 'Red' && typeof r.th === 'number' }),
    Q('The gradient is λ/d. With 300 lines to the millimetre, d = 3.333 × 10⁻⁶ m. What is λ in nm?', 'λ', 'nm', b => b.fit.m * 3333.3, b => `λ = ${b.fit.m.toFixed(4)} × 3.333 × 10⁻⁶ = ${(b.fit.m * 3333.3).toFixed(0)} × 10⁻⁹ m`, 'Far better than the double slit could do.', { truth: 633, tt: 5 }),
    Q('Why was there no sixth order? What would its sine have to be?', 'sin θ', '', () => 6 * 0.1899, () => '6 × 633 × 10⁻⁹ ÷ 3.333 × 10⁻⁶ = 1.14', 'No angle has a sine greater than one. The largest order is the whole number below d/λ.'),
    D('Now the unknown light. Read its first order with the 600-line grating.', [{}], { set: { l: 'x', N: 600, o: 1 }, lock: ['l', 'N', 'o'], reveal: true }),
    Q('What is its wavelength, in nm? Here d = 1666.7 nm.', 'λ', 'nm', b => 1666.7 * sin(last(b).th), b => `λ = 1666.7 × sin ${last(b).th}° = 1666.7 × ${sin(last(b).th).toFixed(4)} = ${(1666.7 * sin(last(b).th)).toFixed(0)} nm`, b => `That is the ${b.p.hid} nm line of helium, the element that was found in the Sun before it was found on Earth.`, { truth: b => b.p.hid, tt: 6 }),
  ],
  lesson: [
    ['p', 'Tilt a compact disc in the light and it flashes all the colours. Its tracks lie 1.6 thousandths of a millimetre apart, and work as a <b>diffraction grating</b>.'], ['h', 'From two slits to thousands'], ['p', 'With two slits the bright bands are broad and blurred. With thousands, equally spaced, the light must be in step from <i>all</i> of them at once. The smallest change of angle, and some pair somewhere cancels. So the bands shrink to thin bright lines, with darkness between.'], ['eq', 'd\\t{ sin }θ = nλ'], ['p', 'Here $d$ is the distance between lines. A grating of 500 lines per mm has $d = 1/500$ mm = 2.0 × 10⁻⁶ m. $n$ = 0, 1, 2... is the <b>order</b>.'], ['fig', 'slits', 'Neighbouring lines differ by a whole wavelength.', { d: 1 }],
    ['ex', 'Light of 589 nm falls on 500 lines per mm. Find the angle of the second order.', '$\\t{sin }θ = 2 × 589 × 10^{−9} ÷ 2.0 × 10^{−6} = 0.589$. θ = 36°.'],
    ['tip', 'The slip that costs most marks: “300 lines per mm” is <b>not</b> d. Turn it over: $d = 1 ÷ 300 000$ m.'],
    ['tip', 'The highest order seen is $d/λ$ rounded <b>down</b>. The number of beams is twice that and one more for the middle.'],
    ['p', 'With white light each order becomes a spectrum, with red on the <i>outside</i>, the opposite way round from a prism.'],
    ['deep', 'In 1912 Max von Laue guessed that a crystal is a grating too, with atoms for lines, too fine for light but right for X-rays. The spots on his photographic plate proved two things at once: X-rays are waves, and atoms stand in rows. Forty years later such spots gave up the double helix.'],
  ],
  exam: [
    ['A grating has 400 lines per mm. What is d, in micrometres?', 2.5, 'µm', '1 ÷ 400 mm = 0.0025 mm = 2.5 µm.'],
    ['With d = 2.0 µm and λ = 600 nm, at what angle is the first order, in degrees?', asin(0.3), '°', 'sin θ = 0.60 ÷ 2.0 = 0.30, so θ = 17.5°.'],
    ['What is the highest order visible with d = 2.0 µm and λ = 600 nm?', 3, '', '2.0 ÷ 0.60 = 3.33, so 3.'],
    ['Compared with a double slit, a grating gives', ['blurred, dim maxima', 'sharp, bright maxima', 'no maxima'], 1, 'Because very many slits must agree.'],
  ],
}),
make({
  id: 'hair', ch: 11, name: 'The width of a hair', tag: 'Measure one of your own hairs with a beam of light.',
  chalk: ['a thread = a slit', 'a = 2λD / w', 'D large → precise'],
  p: { D: 2, what: 'wire' }, secret: () => ({ h: rnd(50, 95, 1) }), T: 0, go: 'Measure the middle band', view: { at: [0.02, 0.05, 0.17], w: 1.4, h: 0.46, el: 13 }, ctl: [O('what', 'In the beam', [['wire', 'Wire, 80 µm'], ['hair', 'Your hair']]), S('D', 'Distance to screen', 'm', 1, 5, 0.5, 1)], change: still,
  read: b => ({ what: b.p.what, D: b.p.D, w: n(1266 * b.p.D / (b.p.what === 'hair' ? b.p.h : 80), 0.35, 1) }), cols: [['what', 'thread'], ['D', 'D / m', 1], ['w', 'middle band / mm', 1]], show: (b, r) => [r.w.toFixed(1), 'mm wide'], sp: [0.0, -0.22, 0],
  scene(k, b) { const paint = fringes(k, 120), g = k.group([-0.4, 0, 0.14]); for (const s of [-1, 1]) { k.box(0.004, 0.09, 0.008, 'walnut', [0, 0, s * 0.045], g); k.box(0.004, 0.008, 0.098, 'walnut', [0, s * 0.045, 0], g); } k.cyl(0.0008, 0.09, 'black', [0, 0, 0], 'z', g); return () => { const a = b.p.what === 'hair' ? b.p.h : 80, w = 1266 * b.p.D / a; paint([a, b.p.D].join(), 633, w / 2, x => Math.abs(x) < 4 ? 1.4 : Math.min(1, 1.9 * sinc2(2 * Math.PI * x / w))); }; },
  steps: [
    W('A slit makes a row of bright and dark bands. A <i>thread</i> of the same width, in open light, makes', ['a plain shadow', 'the same bands, as if it were the slit', 'nothing'], 1, 'Jacques Babinet proved it in 1837. Hole and obstacle together would leave the beam alone, so outside the beam their two waves must be equal and opposite. The bands are the same.'),
    D('Test the method first on a wire that is known to be 80 µm thick.', [{}], { set: { what: 'wire', D: 3 }, lock: ['what', 'D'], reveal: true }),
    Q('The laser is 633 nm. What thickness does your reading give, by a = 2λD ÷ w? Answer in micrometres.', 'a', 'µm', b => 3798 / last(b).w, b => `a = 2 × 633 × 10⁻⁹ × 3.0 ÷ ${(last(b).w / 1000).toFixed(4)} = ${(3798 / last(b).w).toFixed(1)} × 10⁻⁶ m`, 'Near enough to 80. The method can be trusted, so now use it on something unknown.', { truth: 80, tt: 3 }),
    M('Put in your hair. Measure the band for five distances of the screen.', 'D', 5, [1, 2, 3, 4, 5].map(D => ({ D })), { gap: 0.5, where: r => r.what === 'hair', set: { what: 'hair' }, lock: ['what'] }),
    F('Plot the width of the band against the distance.', ['D / m', r => r.D], ['w / mm', r => r.w], true, 'mm m⁻¹', { where: r => r.what === 'hair' }),
    Q('The gradient is 2λ/a. How thick is your hair, in micrometres?', 'a', 'µm', b => 1266 / b.fit.m, b => `a = 2 × 633 × 10⁻⁹ ÷ (${b.fit.m.toFixed(2)} × 10⁻³) = ${(1266 / b.fit.m).toFixed(1)} × 10⁻⁶ m`, b => `${b.p.h < 60 ? 'Fine' : b.p.h < 80 ? 'Medium' : 'Thick'} hair. A micrometer screw would have squashed it.`, { truth: b => b.p.h, tt: 1.6 }),
    Z('Why is it better to measure at five distances and plot a line than to measure once?', ['It averages out the random errors and shows up mistakes', 'It makes the hair thicker', 'The formula demands it'], 0, 'And on a graph you can also see which point is wrong.', { hint: 'What does a line through many points do to the wobble in each?' }),
  ],
  lesson: [
    ['p', 'How do you measure something too thin for a ruler and too soft for a micrometer? You let light do it. Light does not press.'], ['h', 'A thread works as a slit'], ['p', 'Imagine a slit in a card, and the thin strip that was cut out of it. Card and strip together would block the light completely. So, away from the direct beam, the waves that pass the slit and the waves that pass the strip must add up to nothing. They are equal and opposite. And intensity does not notice a minus sign. This is <b>Babinet’s principle</b>.'], ['fig', 'slits', 'The pattern is that of a single slit.', { one: 1 }], ['eq', 'a = \\frac{2λD}{w}'], ['p', '$w$ is the width of the middle band, measured from the first dark place on the left to the first on the right.'],
    ['ex', 'A hair 3.0 m from a wall gives w = 54 mm with a 633 nm laser. How thick is it?', '$a = 2 × 633 × 10^{−9} × 3.0 ÷ 0.054 = 70 × 10^{−6}$ m = 70 µm.'],
    ['tip', 'The thinner the thread, the wider the pattern. So this method gets <b>better</b> as things get smaller, where most others get worse.'],
    ['h', 'How good is the answer?'], ['p', 'If $w$ is 54 ± 1 mm, that is 2%. $D$ is 3.00 ± 0.01 m, only 0.3%. The percentage errors add: 2.3%, or 70 ± 2 µm. The error lies in $w$. So spend your trouble on $w$.'],
    ['tip', '<b>Safety</b>, which examiners ask for: never look into the beam or at its reflection from anything shiny, keep the beam below eye level, and put up a warning.'],
    ['deep', 'Wire factories measure their wire in this way as it flies past, thousands of times a second, and doctors have sized blood cells by the ring of light round a lamp seen through a smear of them. Young himself did that.'],
  ],
  exam: [
    ['λ = 650 nm, D = 2.0 m, w = 40 mm. How thick is the hair, in µm?', 65, 'µm', '2 × 650 × 10⁻⁹ × 2.0 ÷ 0.040 = 65 × 10⁻⁶ m = 65 µm.'],
    ['A thinner hair gives a pattern that is', ['narrower', 'wider', 'the same'], 1, 'w = 2λD ÷ a.'],
    ['w is known to 3% and D to 1%. What is the percentage uncertainty in a?', 4, '%', 'They add: 3 + 1 = 4%.'],
    ['Increasing D reduces the percentage error mainly because', ['w is larger and so measured better', 'the laser is dimmer', 'λ changes'], 0, 'The same error of a millimetre is then a smaller part of w.'],
  ],
}),
make({
  id: 'thinfilm', ch: 11, name: 'Thin films', tag: 'The colours of a soap bubble are a ruler for millionths of a millimetre.',
  chalk: ['2nt = (m + ½)λ: bright', 'one side is turned over', 'very thin: black'],
  p: { t: 300, l: 'white' }, T: 0, go: 'Note the film', view: { at: [0, 0.03, 0.2], w: 1.15, h: 0.5, el: 9 }, ctl: [S('t', 'Film thickness', 'nm', 0, 800, 5), O('l', 'Light', [['white', 'White'], ['red', 'Red'], ['green', 'Green'], ['blue', 'Blue']])], change: still,
  read: b => ({ l: b.p.l === 'white' ? 'White' : LASER[b.p.l][0], t: b.p.t, I: b.p.l === 'white' ? '–' : round(100 * Math.sin(2 * Math.PI * 1.33 * b.p.t / LASER[b.p.l][1]) ** 2, 0) }), cols: [['l', 'light'], ['t', 't / nm', 0], ['I', 'reflected / %', 0]], show: (b, r) => r.I === '–' ? [b.p.t, 'nanometres'] : [r.I, 'per cent of the most'], sp: [0.46, -0.16, 0],
  scene(k, b) {
    k.add(new k.THREE.TorusGeometry(0.14, 0.004, 10, 64).rotateX(Math.PI / 2), k.m('brass').clone(), [-0.3, 0, 0.24]); k.cyl(0.004, 0.1, 'brass', [-0.3, 0, 0.05]); k.cyl(0.05, 0.01, 'iron', [-0.3, 0, 0.005]);
    const m = new k.THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.92, toneMapped: false, side: 2 }); k.add(new k.THREE.CircleGeometry(0.138, 48).rotateX(Math.PI / 2), m, [-0.3, 0, 0.24]); const pan = k.panel([0.2, 0.1, 0.03], 0.56, 0.4, { px: 700 });
    const back = (t, l) => Math.sin(2 * Math.PI * 1.33 * t / l) ** 2, white = t => { const q = [0, 0, 0], w = [0, 0, 0]; for (let l = 400; l <= 700; l += 10) rgbOf(l).forEach((v, j) => { q[j] += v * back(t, l); w[j] += v; }); return q.map((v, j) => v / w[j]); };
    return () => {
      const p = b.p, l = p.l === 'white' ? 550 : LASER[p.l][1], f = t => p.l === 'white' ? white(t) : rgbOf(l).map(v => v * back(t, l)); m.color.setStyle(css(f(p.t).map(v => v * 0.95 + 0.015)));
      pan.draw(p.t + p.l, (c, w, H) => {
        c.fillStyle = '#f4ecd6'; c.fillRect(0, 0, w, H); const y1 = 150, th = 20 + p.t * 0.14, y2 = y1 + th; c.fillStyle = '#bfe0ec'; c.fillRect(20, y1, w - 40, th); k.text(c, 'air', 50, y1 - 14, 24); k.text(c, 'air', 50, y2 + 34, 24); k.text(c, `film, ${p.t} nm`, w - 100, y1 - 14, 24);
        const wave = (x0, y0, dx, dy, ph, col) => { const L = hyp(dx, dy); c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); for (let i = 0; i <= 70; i++) { const u = i / 70, s = Math.sin(ph + u * L * 0.14) * 9; c[i ? 'lineTo' : 'moveTo'](x0 + dx * u - dy / L * s, y0 + dy * u + dx / L * s); } c.stroke(); };
        wave(150, 20, 110, y1 - 20, 0, '#8a7a5a'); wave(260, y1, 110, 20 - y1, Math.PI, '#a6231c'); c.strokeStyle = '#2f62b5'; c.setLineDash([6, 5]); c.lineWidth = 3; c.beginPath(); c.moveTo(260, y1); c.lineTo(290, y2); c.lineTo(320, y1); c.stroke(); c.setLineDash([]); wave(320, y1, 110, 20 - y1, 4 * Math.PI * 1.33 * p.t / l, '#2f62b5');
        k.text(c, 'from the front (turned over)', 210, y2 + 74, 22, '#a6231c'); k.text(c, 'from the back', 520, y2 + 74, 22, '#2f62b5');
        const Y = H - 90, W0 = w - 60; for (let i = 0; i < W0; i += 2) { c.fillStyle = css(f(i / W0 * 800)); c.fillRect(30 + i, Y, 2.5, 46); } c.strokeStyle = '#2a1a0e'; c.lineWidth = 4; c.strokeRect(26 + p.t / 800 * W0, Y - 6, 8, 58); [0, 200, 400, 600, 800].forEach(q => k.text(c, q, clamp(30 + q / 800 * W0, 40, w - 40), H - 14, 22));
      });
    };
  },
  steps: [
    W('A soap film drains until it is far thinner than a wave of light. In reflected light it looks', ['bright white', 'black', 'red'], 1, 'The wave from the front surface is turned upside down and the one from the back is not. When the film has no thickness, they simply cancel.'),
    D('Set the thickness to 5 nm, with green light, and see. Then slide it up and watch the colours change.', [{ t: 5 }], { set: { l: 'green', t: 5 }, lock: ['l'], reveal: true }),
    M('With green light of 532 nm, find three thicknesses that reflect most strongly, 98% or more.', r => Math.floor(r.t / 200), 3, [100, 300, 500].map(t => ({ t })), { where: r => r.l === 'Green' && r.I >= 98, set: { l: 'green' }, lock: ['l'], hint: 'The first is near 100 nm. The next two follow at equal steps of 200.' }),
    Q('Between one bright thickness and the next, the path in the film grows by one wavelength. By how much does the thickness grow? Theory: λ ÷ 2n, with n = 1.33.', 'Δt', 'nm', () => 200, () => '532 ÷ (2 × 1.33) = 200 nm', 'Light goes there and back, and its wave is shorter in water. Hence the 2 and the n.'),
    Q('What is the <i>thinnest</i> film that reflects red light of 633 nm most strongly? t = λ ÷ 4n.', 't', 'nm', () => 633 / 5.32, () => '633 ÷ (4 × 1.33) = 119 nm', 'A quarter of a wave down and a quarter back is half a wave. The turning over makes up the other half.'),
    X('Camera lenses are coated so that they do not reflect green. For this film in air, find a thickness, not less than 150 nm, that reflects <i>no</i> green light, under 3%.', [{ t: 200 }], r => r.l === 'Green' && r.t >= 150 && r.I < 3, r => `It reflects ${r.I}%.`, 'A coated lens reflects red and blue still, a little, and so it looks purple. Look at the front of any camera.', { set: { l: 'green', t: 150 }, lock: ['l'], hints: ['Dark when 2nt is a whole number of wavelengths.'] }),
  ],
  lesson: [
    ['p', 'A drop of oil on a wet road blooms with colour, and yet oil has none, and water has none. Soap bubbles, the throat of a pigeon and the wings of a morpho butterfly play the same trick.'], ['h', 'Two reflections'], ['p', 'Light is reflected from the front of the film and also from the back. The second wave has travelled further, by twice the thickness. The two then interfere. For one thickness the greens agree and the reds cancel. For another it is the other way. So the colour tells the thickness.'], ['h', 'The turn-over'], ['p', 'Remember the pulse on the spring. At a fixed end it came back upside down, and at a free end upright. In the same way a wave reflected from a <b>denser</b> medium is turned over. At the front of the film this happens, at the back not. That counts as an extra half wave.'], ['eq', '2nt = (m + \\frac{1}{2})λ\\t{ : bright}     2nt = mλ\\t{ : dark}'],
    ['ex', 'What is the thinnest soap film (n = 1.33) that looks bright in light of 600 nm?', '$t = λ/4n = 600 ÷ 5.32 = 113$ nm.'],
    ['fig', 'chain', 'Two waves from one, a little apart in time.', { t: 'front (turned over)|meet|back' }],
    ['tip', 'Count the turn-overs. <b>One</b> (film in air): use the formulas above. <b>None or two</b> (a coating on glass that is denser than it): exchange bright and dark.'],
    ['p', 'As a soap film hangs, it drains, and is thinnest at the top. You see bands of colour creeping downward, and at the last the top goes black. That black film is only a few molecules thick. A moment later it bursts.'],
    ['deep', 'Newton laid a lens on a flat glass and saw rings of colour round the point of contact, which was dark. From them he could have had the wavelength of light a century early. He measured everything, and even spoke of “fits of easy reflection”. But he would not have waves, and so he passed by the door.'],
  ],
  exam: [
    ['What is the wavelength of 600 nm light inside a film of n = 1.50, in nm?', 400, 'nm', '600 ÷ 1.50 = 400 nm.'],
    ['A very thin soap film in air looks black by reflection because', ['it absorbs light', 'one reflected wave is inverted and the two cancel', 'there is no reflection'], 1, 'The path difference is nearly zero.'],
    ['What is the thinnest film of n = 1.40 in air that strongly reflects 560 nm, in nm?', 100, 'nm', '560 ÷ (4 × 1.40) = 100 nm.'],
    ['The colours of oil on water are due to', ['pigment', 'dispersion', 'interference'], 2, 'Different thicknesses favour different colours.'],
  ],
}),
];
