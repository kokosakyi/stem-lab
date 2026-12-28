// Chapter 11. Light, as rays
import { make, S, O, W, M, F, P, Q, D, X, Z, n, rad, round, rnd, pickOne, clamp, last } from '../make.js';
import { sin, cos, asin, NX, fresnel, candle, flame, dial, readImage, real, imaging, still } from './light.js';

const halfRound = (k, c, back) => k.add(new k.THREE.CylinderGeometry(0.15, 0.15, 0.03, 48, 1, false, back ? Math.PI / 2 : -Math.PI / 2, Math.PI).rotateX(Math.PI / 2), new k.THREE.MeshPhysicalMaterial({ color: '#a9d8e6', transparent: true, opacity: 0.5, roughness: 0.04, side: 2 }), [c[0], c[1], 0.022]);
const lampAt = (k, c, L) => { const lp = k.group(); k.rbox(0.06, 0.05, 0.05, 'iron', [0, 0, 0.03], lp); return a => { const A = [c[0] - sin(a) * L, c[1] - cos(a) * L, 0.045]; lp.position.set(A[0], A[1], 0); lp.rotation.z = (90 - a) * rad; return A; }; };
const hidden = b => NX[b.p.mat === 'x' ? b.p.hid : b.p.mat][1];

export default [
make({
  id: 'reflection', ch: 11, name: 'The law of reflection', tag: 'A ray, a mirror and a protractor. The oldest law in optics.',
  chalk: ['angle in = angle out', 'measured from the normal', 'turn mirror θ, ray turns 2θ'],
  p: { a: 30, m: 0 }, T: 0, go: 'Read the reflected ray', view: { at: [0, 0.02, 0], w: 0.95, h: 0.5, el: 54, az: 0 }, ctl: [S('a', 'Lamp angle', '°', 5, 80, 5), S('m', 'Turn the mirror by', '°', 0, 30, 5)], change: still,
  read: b => ({ m: b.p.m, i: b.p.a, r: n(b.p.a - 2 * b.p.m, 0.25, 1) }), cols: [['m', 'mirror turned / °', 0], ['i', 'ray in / °', 0], ['r', 'ray out / °', 1]], show: (b, r) => [r.r.toFixed(1), 'degrees out'], sp: [0.4, -0.08, 0],
  scene(k, b) {
    const c = [-0.05, 0.06], mr = k.group([c[0], c[1], 0]), lamp = lampAt(k, c, 0.36), a = k.ray('#ffcf3a', 0.0028), r = k.ray('#ff5a2a', 0.0028); dial(k, c);
    k.box(0.2, 0.006, 0.05, k.paint('#e9f0f3', { metalness: 1, roughness: 0.05 }), [0, 0.003, 0.034], mr); k.box(0.2, 0.012, 0.05, 'walnut', [0, 0.013, 0.034], mr);
    return () => { const p = b.p, o = p.a - 2 * p.m; mr.rotation.z = p.m * rad; a.set(lamp(p.a), [c[0], c[1], 0.045]); r.set([c[0], c[1], 0.045], [c[0] + sin(o) * 0.36, c[1] - cos(o) * 0.36, 0.045]); };
  },
  steps: [
    W('A ray strikes a mirror at 40° to the <i>surface</i>. Its angle of incidence is', ['40°', '50°', '80°'], 1, 'Angles in optics are measured from the normal, the line at right angles to the surface. 90 − 40 = 50.'),
    M('Keep the mirror square to the zero line. Send in rays at five angles and read where they go.', 'i', 5, [10, 25, 40, 60, 80].map(a => ({ a })), { where: r => r.m === 0, set: { m: 0 }, lock: ['m'], reveal: true }),
    F('Plot the angle out against the angle in.', ['i / °', r => r.i], ['r / °', r => r.r], true, '', { where: r => r.m === 0, say: 'The gradient is one. The angles are equal. Euclid knew it, 2300 years ago.' }),
    D('Leave the lamp at 60° and turn the mirror by 10°.', [{ m: 10 }], { set: { a: 60, m: 0 }, lock: ['a'], done: b => b.rows.length > b.flags.mark && last(b).m === 10 && last(b).i === 60 }),
    Q('By how many degrees did the reflected ray turn, when the mirror turned 10°?', 'Δ', '°', () => 20, () => 'From 60° to 40°: it turned by 20°', 'Twice as far. The normal turned by 10°, so the angle in changed by 10° and the angle out by 10° too. Old galvanometers used this to magnify the smallest twist.', { abs: 1 }),
    X('Send the ray straight back along the zero line, with the lamp left at 60°.', [{ m: 30 }], r => r.i === 60 && Math.abs(r.r) < 1.5, r => `It leaves at ${r.r}°.`, 'A turn of 30° moves it by 60°.', { set: { a: 60, m: 0 }, lock: ['a'], hint: 'The reflected ray turns twice as fast as the mirror.' }),
  ],
  lesson: [
    ['p', 'Throw a ball at a wall and it bounces off as steeply as it came. So does light. A lifeguard looking for a reflection, a player at billiards and a designer of telescopes all use the same rule.'], ['h', 'The two laws'], ['p', '<b>1.</b> The angle of reflection equals the angle of incidence.'], ['p', '<b>2.</b> The incoming ray, the reflected ray and the normal all lie in one plane.'], ['eq', 'i = r'], ['fig', 'ray', 'Both angles are measured from the normal.', { a1: 45, a2: 45, mirror: 1, l1: 'i', l2: 'r' }],
    ['p', 'The <b>normal</b> is the line drawn at right angles to the surface where the ray strikes it.'], ['ex', 'Two mirrors stand at right angles. A ray strikes the first at 35°. At what angle does it strike the second?', '90 − 35 = 55°. It leaves parallel to the way that it came. Cycle reflectors are full of such corners.'],
    ['h', 'Rough and smooth'], ['p', 'Paper obeys the law too, at every point. But its surface is a landscape of hills, so the rays are scattered. This is <b>diffuse</b> reflection, and by it we see nearly everything.'],
    ['tip', 'Read the question twice. “At 30° to the mirror” means an angle of incidence of 60°.'],
    ['deep', 'Hero of Alexandria noticed that a reflected ray takes the <i>shortest</i> path from lamp to mirror to eye. Fermat made it general in 1662: light takes the path of least <i>time</i>. All of optics follows from that one line, and in the hands of Lagrange and Feynman, most of physics.'],
  ],
  exam: [
    ['A ray makes an angle of 25° with the surface of a mirror. What is the angle of reflection, in degrees?', 65, '°', '90 − 25 = 65°.'],
    ['A mirror is turned by 15°. The reflected ray turns by', ['15°', '30°', '7.5°'], 1, 'Twice the angle.'],
    ['A page of paper does not act as a mirror because', ['it does not obey the law of reflection', 'its surface is rough', 'it absorbs all light'], 1, 'Each small part obeys the law, but they face all ways.'],
    ['The normal is a line', ['along the mirror', 'at right angles to the mirror', 'along the ray'], 1, 'All the angles are measured from it.'],
  ],
}),
make({
  id: 'planemirror', ch: 11, name: 'Images in plane mirrors', tag: 'Where exactly is the person behind the looking-glass?',
  chalk: ['as far behind as in front', 'virtual, upright, same size', 'left and right?'],
  p: { u: 20, v: 10 }, T: 0, go: 'Sight along the pins', view: { at: [0, 0.03, 0.05], w: 1.1, h: 0.48, el: 40, az: 0 }, ctl: [S('u', 'Object pin, in front', 'cm', 8, 40, 1), S('v', 'Search pin, behind', 'cm', 5, 45, 1)], change: still,
  read: b => ({ u: b.p.u, v: b.p.v, ok: Math.abs(b.p.v - b.p.u) < 0.5 ? 'together' : 'apart' }), cols: [['u', 'in front / cm', 0], ['v', 'behind / cm', 0], ['ok', 'as the eye moves']], show: (b, r) => [r.ok === 'together' ? 'YES' : 'NO', 'do they move together?'], sp: [0.5, -0.05, 0],
  scene(k, b) {
    const y0 = 0.02; k.box(0.5, 0.004, 0.05, k.paint('#cfe3ea', { metalness: 0.9, roughness: 0.05, transparent: true, opacity: 0.65 }), [-0.2, y0, 0.037]); k.box(0.52, 0.02, 0.012, 'walnut', [-0.2, y0, 0.006]);
    k.ruler(0.4, 0.024, [0.08, y0 - 0.4, 0.01], 'x').rotation.z = Math.PI / 2; k.ruler(0.4, 0.024, [0.08, y0, 0.01], 'x').rotation.z = Math.PI / 2;
    const pin = c => { const g = k.group(); k.cyl(0.003, 0.09, 'steel', [0, 0, 0.045], 'z', g); k.sph(0.009, c, [0, 0, 0.09], g); k.cyl(0.014, 0.008, 'cork', [0, 0, 0.004], 'z', g); return g; };
    const o = pin('red'), s = pin('blue'), im = pin(k.paint('#d86a5a', { transparent: true, opacity: 0.35 })), pan = k.panel([0.42, 0.28, 0.02], 0.44, 0.28, { px: 620 }), eye = k.sph(0.014, 'white', [-0.4, -0.38, 0.05]), pu = k.sph(0.007, 'black', [-0.4, -0.368, 0.053]);
    const r1 = k.ray('#ffcf3a', 0.0014), r2 = k.ray('#ffcf3a', 0.0014), r3 = k.ray('#ffcf3a', 0.001); r3.alpha(0.3); let t = 0;
    return (dt = 0) => {
      t += dt; const u = b.p.u * 0.009, v = b.p.v * 0.009, q = Math.sin(t * 1.4), ex = -0.2 + q * 0.2, hx = ex + (-0.2 - ex) * (y0 + 0.38) / (y0 + u + 0.38);
      o.position.set(-0.2, y0 - u, 0); s.position.set(-0.2, y0 + v, 0); im.position.set(-0.2, y0 + u, 0); eye.position.x = ex; pu.position.x = ex + (-0.2 - ex) * 0.02;
      r1.set([-0.2, y0 - u, 0.05], [hx, y0, 0.05]); r2.set([hx, y0, 0.05], [ex, -0.38, 0.05]); r3.set([hx, y0, 0.05], [-0.2, y0 + u, 0.05]);
      pan.draw([Math.round(q * 40), b.p.u, b.p.v].join(), (c, w, H) => {
        c.fillStyle = '#e9e2cf'; c.fillRect(0, 0, w, H); c.fillStyle = '#c9dfe6'; c.fillRect(40, 60, w - 80, 170); c.strokeStyle = '#6b4a24'; c.lineWidth = 8; c.strokeRect(40, 60, w - 80, 170);
        const px = d => w / 2 - q * 260 * (1 / (0.4 + d) - 1 / (0.4 + u)), draw = (x, col, y1, y2) => { c.strokeStyle = '#555'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y1); c.lineTo(x, y2); c.stroke(); c.fillStyle = col; c.beginPath(); c.arc(x, y1, 13, 0, 7); c.fill(); };
        draw(px(u), '#c4332b', 120, 226); draw(px(v), '#2f62b5', 26, 56); k.text(c, 'what the moving eye sees', w / 2, H - 18, 28, '#2a1a0e', 'center', 'italic'); k.text(c, 'search pin, over the top', w / 2 + 170, 44, 20); k.text(c, 'image of the red pin', w / 2 + 160, 170, 20);
      });
    };
  },
  steps: [
    W('A pin stands 20 cm in front of a mirror. Its image seems to be', ['on the surface of the glass', '20 cm behind the glass', '40 cm behind the glass'], 1, 'Focus your eyes on your reflection and then on a speck of dust on the mirror. You must refocus. The image is well behind.'),
    D('The blue pin stands behind the mirror and shows above its top. Leave the red pin at 20 cm. Move the blue one until the two <i>stay together</i> while the eye moves from side to side.', [{ v: 20 }], { set: { u: 20, v: 10 }, lock: ['u'], done: b => b.rows.length > b.flags.mark && last(b).ok === 'together', reveal: true, hint: 'If they part as the eye moves, they are at different distances. This is parallax.' }),
    M('Do it for four more positions of the red pin. Only readings where they move together are counted.', 'u', 5, [10, 20, 28, 35, 40].map(u => ({ u, v: u })), { gap: 3, where: r => r.ok === 'together' }),
    F('Plot the distance of the image behind against the distance of the object in front.', ['in front / cm', r => r.u], ['behind / cm', r => r.v], true, '', { where: r => r.ok === 'together' }),
    Z('Could you catch the image in a plane mirror on a screen placed behind the glass?', ['Yes', 'No, no light is really there'], 1, 'The rays only <i>seem</i> to come from there. Such an image is called virtual. A cinema screen shows a real one.', { hint: 'What is behind your bathroom mirror? A wall.' }),
    Q('A person 1.80 m tall wants to see their whole self. How tall must the mirror be, at least?', 'h', 'm', () => 0.9, () => '1.80 ÷ 2 = 0.90 m', 'Half your height, however far away you stand. Try it at home with bits of tape.', { hints: ['Light from the feet meets the mirror half-way between feet and eyes.'] }),
  ],
  lesson: [
    ['p', 'Alice stepped through the glass and found a room just like her own, but “the things go the other way”. Let us measure her room.'], ['fig', 'ray', 'The eye supposes that light has come straight.', { a1: 35, a2: 35, mirror: 1, l1: 'i', l2: 'r' }], ['p', 'Rays leave the pin, strike the mirror and turn. The eye does not know that they have turned. It follows them straight back and sees the pin where they <i>would</i> have come from.'], ['h', 'The image in a plane mirror'], ['p', 'It is <b>as far behind</b> the mirror as the object is in front, on the same normal. It is the <b>same size</b>. It is <b>upright</b>. It is <b>virtual</b>: no light passes through it. And it is <b>reversed from side to side</b>.'],
    ['ex', 'You stand 1.5 m from a mirror and walk towards it at 0.50 m s⁻¹. How far off is your image, and how fast does it come?', '3.0 m from you, approaching you at 1.0 m s⁻¹.'],
    ['h', 'Parallax'], ['p', 'Hold up two fingers, one behind the other, and move your head. The nearer one seems to slide against the farther. Only if they are at the same distance do they stay together. It is the finest way to find an image that you cannot touch.'],
    ['tip', 'In a ray diagram draw real rays <b>solid with arrows</b> and the imaginary ones behind the mirror <b>dotted</b>. Examiners look for both.'],
    ['deep', 'Why does a mirror change left and right, but not up and down? It does neither. It changes <i>front and back</i>. You imagine yourself walking round to stand where the image is, and it is that walk which swaps your hands.'],
  ],
  exam: [
    ['An object is 0.60 m in front of a plane mirror. How far is it from its image, in m?', 1.2, 'm', '0.60 + 0.60 = 1.20 m.'],
    ['The image in a plane mirror is', ['real and upright', 'virtual and upright', 'virtual and inverted'], 1, 'And of the same size.'],
    ['A person of 1.60 m needs a mirror of what least height to see their whole body, in m?', 0.8, 'm', 'Half: 0.80 m.'],
    ['A virtual image', ['can be caught on a screen', 'cannot be caught on a screen', 'is always smaller'], 1, 'The light does not pass through it.'],
  ],
}),
make({
  id: 'curvedmirror', ch: 11, name: 'Curved mirrors', tag: 'A shaving mirror paints a candle, upside down, in the air.',
  chalk: ['1/f = 1/u + 1/v', 'f = half the radius', 'm = v / u'],
  p: { u: 40 }, secret: () => ({ F: rnd(12, 18, 1) }), T: 1.2, go: 'Slide the screen to focus', snd: 'slide', done: 'tick', speeds: [], view: { at: [0, 0.05, 0.16], w: 1.55, h: 0.42, el: 14 }, ctl: [S('u', 'Candle to mirror', 'cm', 8, 80, 1)],
  read: readImage, cols: [['u', 'u / cm', 0], ['v', 'v / cm', 1], ['m', 'size of image ÷ object', 2]], scene: imaging(true),
  steps: [
    W('You bring a candle slowly towards a hollow (concave) mirror. The image on the screen', ['stays the same size', 'grows, and moves away', 'shrinks, and comes nearer'], 1, 'It grows and retreats, until at the focus it runs off to infinity. Come nearer still, and it leaps behind the glass, upright and large. That is how you shave.'),
    M('Find the sharp image for five distances of the candle, from 80 cm down to 25 cm.', 'u', 5, [80, 60, 45, 33, 26].map(u => ({ u })), { gap: 5, where: real, reveal: true }),
    F('Plot 1/v against 1/u. The line slopes down.', ['1/u / m⁻¹', r => 100 / r.u], ['1/v / m⁻¹', r => 100 / r.v], false, '', { where: real, say: b => `The gradient is −1, for the two distances may be exchanged. The intercept is 1/f = ${b.fit.c.toFixed(2)} m⁻¹.` }),
    Q('What is the focal length?', 'f', 'cm', b => 100 / b.fit.c, b => `f = 1 ÷ ${b.fit.c.toFixed(2)} = ${(1 / b.fit.c).toFixed(3)} m = ${(100 / b.fit.c).toFixed(1)} cm`, b => `The mirror is part of a sphere of radius ${2 * b.p.F} cm, twice the focal length.`, { truth: b => b.p.F, tt: 0.9 }),
    X('Make the image exactly as large as the candle, a ratio between 0.95 and 1.05.', b => [{ u: 2 * b.p.F }], r => real(r) && Math.abs(r.m - 1) <= 0.06, r => real(r) ? `The ratio is ${r.m}.` : 'There is no image on the screen.', b => `At ${last(b).u} cm, twice the focal length. That is the centre of the sphere, and light returns to where it came from.`, { hint: 'Then u and v are equal. Use the formula.' }),
    D('Now bring the candle inside the focus, to 8 cm.', [{ u: 8 }], { set: { u: 8 }, lock: ['u'], say: 'No screen can catch it. The reflected rays spread apart. An eye looking into the mirror sees the candle upright, enlarged and behind the glass.' }),
  ],
  lesson: [
    ['p', 'Look into the bowl of a spoon and you hang upside down. Turn it over and you stand upright, small and round as an egg. The two sides are the two kinds of curved mirror.'], ['h', 'The focus'], ['p', 'A <b>concave</b> mirror brings rays that come parallel to its axis together at one point, the <b>focus</b>. Its distance from the mirror is the <b>focal length</b> $f$, half the radius of the sphere.'], ['fig', 'mirror', 'Parallel rays meet at the focus.', { t: 'F' }], ['eq', '\\frac{1}{f} = \\frac{1}{u} + \\frac{1}{v}     m = \\frac{v}{u}'], ['p', '$u$ is the distance of the object and $v$ of the image.'],
    ['ex', 'An object is 30 cm from a concave mirror of f = 20 cm. Where is the image, and how large?', '$1/v = 1/20 − 1/30 = 1/60$, so v = 60 cm. m = 2. It is real, inverted, and twice as large.'],
    ['p', 'A <b>convex</b> mirror spreads the light. Its image is always small, upright and virtual, but it takes in a wide view. That is why it is used at road corners and in shops.'],
    ['tip', 'Three rays to draw: one parallel to the axis goes back through F. One through F goes back parallel. One through the centre returns on its own path. Any two will do.'],
    ['tip', 'Sign rule “real is positive”: distances to virtual images are negative. If your $v$ comes out negative, the image is behind the mirror.'],
    ['deep', 'A sphere is not quite the right shape, and rays far from the axis miss the focus. The right shape is a paraboloid. Newton ground a mirror for the first reflecting telescope in 1668. All the greatest telescopes today use mirrors, because a mirror has no colour fringes and can be held up from behind.'],
  ],
  exam: [
    ['A concave mirror has f = 10 cm and an object stands at 15 cm. Where is the image, in cm?', 30, 'cm', '1/v = 1/10 − 1/15 = 1/30, so v = 30 cm.'],
    ['A concave mirror has a radius of 40 cm. What is its focal length, in cm?', 20, 'cm', 'Half the radius: 20 cm.'],
    ['The image in a convex mirror is always', ['real and large', 'virtual, upright and smaller', 'inverted'], 1, 'So it shows a wide field of view.'],
    ['For a magnified, upright image of your face in a concave mirror, stand', ['beyond the centre', 'at the centre', 'inside the focus'], 2, 'As with a shaving mirror.'],
  ],
}),
make({
  id: 'snell', ch: 11, name: 'Snell’s law', tag: 'Light bends as it enters glass. By how much? It took 1500 years to find out.',
  chalk: ['n = sin i / sin r', 'into glass: towards the normal', 'n = c / v'],
  p: { i: 30, mat: 'glass' }, secret: () => ({ hid: pickOne(['water', 'perspex', 'diamond']) }), T: 0, go: 'Read the ray inside', view: { at: [0, 0.03, 0], w: 0.95, h: 0.5, el: 56, az: 0 }, ctl: [S('i', 'Angle of incidence', '°', 0, 80, 5), O('mat', 'Block', [['glass', 'Crown glass'], ['x', 'Unknown']])], change: still,
  read: b => ({ mat: b.p.mat === 'x' ? 'unknown' : 'glass', i: b.p.i, r: b.p.i ? n(asin(sin(b.p.i) / hidden(b)), 0.12, 1) : 0 }), cols: [['mat', 'block'], ['i', 'i / °', 0], ['r', 'r / °', 1]], show: (b, r) => [r.r.toFixed(1), 'degrees inside'], sp: [0.4, -0.1, 0],
  scene(k, b) {
    const c = [-0.05, 0.04], z = 0.045, g = halfRound(k, c, true), lamp = lampAt(k, c, 0.36), a = k.ray('#ff4a2a', 0.0028), r = k.ray('#ff4a2a', 0.0028), q = k.ray('#ff4a2a', 0.0018); dial(k, c); q.alpha(0.3);
    return () => { const i = b.p.i, R = asin(sin(i) / hidden(b)), O0 = [c[0], c[1], z]; g.material.color.set(b.p.mat === 'x' ? '#d9c3e6' : '#a9d8e6'); a.set(lamp(i), O0); r.set(O0, [c[0] + sin(R) * 0.29, c[1] + cos(R) * 0.29, z]); q.set(O0, [c[0] + sin(i) * 0.29, c[1] - cos(i) * 0.29, z]); };
  },
  steps: [
    W('A ray in air strikes glass at 60° to the normal. Inside the glass it makes an angle of about', ['60°, straight on', '35°, nearer to the normal', '80°, further from the normal'], 1, 'Light is slower in glass. The side of the beam that enters first is held back, and the beam swings round towards the normal.'),
    M('With the crown glass, read the angle inside for six angles of incidence.', 'i', 6, [10, 25, 40, 50, 65, 80].map(i => ({ i })), { where: r => r.mat === 'glass' && r.i > 0, set: { mat: 'glass' }, lock: ['mat'], reveal: true }),
    P('Ptolemy tabulated such angles in the year 140, and thought that r was proportional to i. Was he right?', ['i / °', r => r.i], ['r / °', r => r.r], ['Yes, it is a straight line', 'Only for small angles. The curve bends over'], 1, 'Near enough to mislead men for fifteen centuries.', { where: r => r.mat === 'glass' && r.i > 0, curve: () => x => asin(sin(Math.min(x, 90)) / 1.52) }),
    F('Willebrord Snell tried the sines, in 1621. Plot sin i against sin r.', ['sin r', r => sin(r.r)], ['sin i', r => sin(r.i)], true, '', { where: r => r.mat === 'glass', say: b => `A straight line. The gradient, ${b.fit.m.toFixed(2)}, is the refractive index of the glass.` }),
    D('Send a ray at 60° into the unknown block.', [{ i: 60 }], { set: { mat: 'x', i: 60 }, lock: ['mat', 'i'] }),
    Q('What is its refractive index?', 'n', '', b => sin(60) / sin(last(b).r), b => `n = sin 60° ÷ sin ${last(b).r}° = 0.866 ÷ ${sin(last(b).r).toFixed(3)} = ${(sin(60) / sin(last(b).r)).toFixed(2)}`, b => `It is ${NX[b.p.hid][0].toLowerCase()}, n = ${NX[b.p.hid][1]}.${b.p.hid === 'diamond' ? ' Somebody has been careless with the housekeeping money.' : ''}`, { truth: b => NX[b.p.hid][1], tt: 0.07 }),
    Q('Light goes at 3.00 × 10⁸ m s⁻¹ in air. How fast does it go in the crown glass, n = 1.52?', 'v', '× 10⁸ m s⁻¹', () => 3 / 1.52, () => 'v = c ÷ n = 3.00 ÷ 1.52 = 1.97 (× 10⁸ m s⁻¹)', ''),
  ],
  lesson: [
    ['p', 'A straight stick looks broken where it enters a pond. A pool looks shallower than it is. A fish is never quite where the heron sees it. Light changes direction when it passes from one clear substance to another, and we call this <b>refraction</b>.'], ['h', 'Why it bends'], ['p', 'Light travels more slowly in glass than in air. Think of a line of soldiers marching at a slant from a road into mud. Those who reach the mud first are slowed first, and the whole line swings round.'], ['fig', 'ray', 'Entering glass, the ray bends towards the normal.', { a1: 50, a2: 30, l1: 'i', l2: 'r', t1: 'air', t2: 'glass' }], ['h', 'Snell’s law'], ['eq', 'n = \\frac{\\t{sin }i}{\\t{sin }r} = \\frac{c}{v}'], ['p', '$n$ is the <b>refractive index</b>: air 1.00, water 1.33, glass about 1.5, diamond 2.42. From any medium to any other:'], ['eq', 'n_{1}\\t{ sin }θ_{1} = n_{2}\\t{ sin }θ_{2}'],
    ['ex', 'Light enters water (1.33) from air at 45°. What is the angle inside?', '$\\t{sin }r = 0.707 ÷ 1.33 = 0.532$, so r = 32°.'],
    ['tip', 'Slower medium, smaller angle. So into glass: <b>towards</b> the normal. Out of glass: <b>away</b> from it. Along the normal: no bending, though it still slows down.'],
    ['tip', 'A half-round block is used because the ray leaves along a radius, straight through the curved face. So it bends only once.'],
    ['deep', 'Descartes and Newton thought that light must go <i>faster</i> in glass, being pulled in. The wave theory said slower. In 1850 Foucault timed it in water with a spinning mirror. It was slower, and the particles were buried, until Einstein dug them up in 1905.'],
  ],
  exam: [
    ['Light strikes glass of n = 1.5 at 30°. What is the angle of refraction, in degrees?', asin(0.5 / 1.5), '°', 'sin r = 0.50 ÷ 1.5 = 0.333, so r = 19.5°.'],
    ['The speed of light in a liquid is 2.0 × 10⁸ m s⁻¹. What is its refractive index? (c = 3.0 × 10⁸)', 1.5, '', '3.0 ÷ 2.0 = 1.5.'],
    ['When light passes from glass to air it bends', ['towards the normal', 'away from the normal', 'not at all'], 1, 'It speeds up.'],
    ['When light enters glass, its frequency', ['falls', 'stays the same', 'rises'], 1, 'Speed and wavelength fall, but not frequency.'],
  ],
}),
make({
  id: 'tir', ch: 11, name: 'Total internal reflection', tag: 'Tilt the block until the light can no longer get out.',
  chalk: ['sin c = 1 / n', 'only from slow to fast', 'optical fibres, diamonds'],
  p: { i: 20, mat: 'glass' }, T: 0, go: 'Read both rays', view: { at: [0, 0.03, 0], w: 0.95, h: 0.5, el: 56, az: 0 }, ctl: [S('i', 'Angle inside the block', '°', 0, 80, 0.5, 1), O('mat', 'Block', [['glass', 'Crown glass'], ['water', 'Water'], ['diamond', 'Diamond']])], change: still,
  read: b => { const s = sin(b.p.i) * hidden(b), R = s < 1 ? asin(s) : null; return { mat: NX[b.p.mat][0], i: b.p.i, r: R === null ? 'none' : n(R, 0.15, 1), back: R === null ? 100 : round(100 * fresnel(b.p.i, R), 0) }; }, cols: [['mat', 'block'], ['i', 'inside / °', 1], ['r', 'outside / °', 1], ['back', 'reflected / %', 0]], show: (b, r) => [r.back, 'per cent reflected'], sp: [0.4, -0.1, 0],
  scene(k, b) {
    const c = [-0.05, 0.04], z = 0.045, g = halfRound(k, c, false), lamp = lampAt(k, c, 0.36), a = k.ray('#ff4a2a', 0.0028), r = k.ray('#ff4a2a', 0.0028), q = k.ray('#ff4a2a', 0.0028); dial(k, c);
    return () => {
      const i = b.p.i, s = sin(i) * hidden(b), O0 = [c[0], c[1], z]; g.material.color.set({ glass: '#a9d8e6', water: '#8fc4e8', diamond: '#e6ecf5' }[b.p.mat]); a.set(lamp(i), O0); q.set(O0, [c[0] + sin(i) * 0.29, c[1] - cos(i) * 0.29, z]);
      if (s < 1) { const R = asin(s), f = fresnel(i, R); r.set(O0, [c[0] + sin(R) * 0.29, c[1] + cos(R) * 0.29, z]); r.alpha(0.15 + 0.85 * (1 - f)); q.alpha(0.12 + 0.88 * f); } else { r.hide(); q.alpha(1); }
    };
  },
  steps: [
    W('Light inside glass strikes the flat face at 60° to the normal. It', ['all comes out into the air', 'comes out partly', 'does not come out at all'], 2, 'No angle in air would do: its sine would have to be greater than one. So the light has nowhere to go but back.'),
    D('Set 60° in the glass and see.', [{ i: 60 }], { set: { mat: 'glass', i: 60 }, lock: ['mat', 'i'], reveal: true }),
    X('Now hunt for the edge. Find the <i>largest</i> angle at which some light still gets out of the glass, to within half a degree.', [{ i: 41 }], r => r.mat === 'Crown glass' && r.r !== 'none' && r.i >= 40.5, r => r.r === 'none' ? 'Nothing gets out here. That is too far.' : 'Some still gets out. Can you go further?', 'At this critical angle the ray outside skims along the surface.', { set: { mat: 'glass', i: 30 }, lock: ['mat'], hint: 'Go up in steps, and by half degrees at the end.' }),
    Q('At the critical angle sin c = 1/n. Take c = 41.1°. What is n?', 'n', '', () => 1 / sin(41.1), () => 'n = 1 ÷ sin 41.1° = 1 ÷ 0.657 = 1.52', 'The same value that Snell’s law gave.'),
    Q('Diamond has n = 2.42. Work out its critical angle before you try.', 'c', '°', () => asin(1 / 2.42), () => 'sin c = 1 ÷ 2.42 = 0.413, so c = 24.4°', ''),
    X('Prove it. Take a reading in diamond with nothing getting out, at less than 26°.', [{ i: 25 }], r => r.mat === 'Diamond' && r.r === 'none' && r.i < 26, r => r.r === 'none' ? 'That is more than 26°.' : 'Some light still gets out.', 'Light that enters a cut diamond is thrown about from face to face, and leaves by the top in flashes. That is what you pay for.', { set: { mat: 'diamond', i: 20 }, lock: ['mat'] }),
    Z('A swimmer under still water looks straight up, then lets their eyes go outward. Beyond 49° the surface becomes', ['transparent', 'a perfect mirror', 'black'], 1, 'The whole sky is squeezed into a round window overhead. Round it the swimmer sees the bottom of the pool, reflected.', { hint: 'What is the critical angle for water?' }),
  ],
  lesson: [
    ['p', 'In 1842 Daniel Colladon let water spout from a tank in a dark hall in Geneva and shone a lamp in from behind. The light did not go straight. It ran along inside the curving jet and splashed out at the end. Telephone calls now travel on that idea.'], ['h', 'The critical angle'], ['p', 'Light leaving glass bends <i>away</i> from the normal. As the angle inside grows, the angle outside grows faster, until it reaches 90° and the ray lies along the surface. The angle inside is then the <b>critical angle</b> $c$.'], ['eq', '\\t{sin }c = \\frac{1}{n}'], ['fig', 'ray', 'Beyond the critical angle, all the light is reflected.', { a1: 55, a2: 55, tir: 1, l1: 'i > c', t1: 'glass', t2: 'air' }], ['p', 'Two conditions are needed: the light must be going from the <b>slower</b> medium to the faster, and the angle must be <b>greater</b> than $c$.'],
    ['ex', 'What is the critical angle for water, n = 1.33?', '$\\t{sin }c = 0.752$, so c = 48.8°.'],
    ['h', 'Uses'], ['p', 'A 45° glass prism turns light through a right angle better than any silver mirror. An <b>optical fibre</b> is a thread of glass in a coat of slightly smaller index. Light strikes the edge at a glancing angle and is reflected, thousands of times in each metre, almost without loss.'],
    ['tip', 'For light passing from core to cladding, $\\t{sin }c = n_{2}/n_{1}$, the smaller over the larger. If your fraction is over one you have it upside down.'],
    ['deep', 'The light does in fact peep out a very little way, about one wavelength, before it turns back. Bring a second piece of glass within that distance, without touching, and some light leaps across. This is the optical cousin of quantum tunnelling, and some fingerprint readers work by it.'],
  ],
  exam: [
    ['A glass has n = 1.60. What is its critical angle, in degrees?', asin(1 / 1.6), '°', 'sin c = 1 ÷ 1.60 = 0.625, so c = 38.7°.'],
    ['Total internal reflection can occur when light goes', ['from air to glass', 'from glass to air', 'from air to water'], 1, 'From the slower medium to the faster.'],
    ['The critical angle of a plastic is 42.0°. What is its refractive index?', 1 / sin(42), '', '1 ÷ sin 42.0° = 1.49.'],
    ['Light stays in an optical fibre because', ['the fibre is silvered', 'it strikes the wall at more than the critical angle', 'glass attracts it'], 1, 'So it is totally reflected again and again.'],
  ],
}),
make({
  id: 'convex', ch: 11, name: 'The converging lens', tag: 'Candle, lens, screen. The camera, the eye and the projector in one.',
  chalk: ['1/f = 1/u + 1/v', 'm = v / u', 'power = 1/f (dioptres)'],
  p: { u: 40 }, secret: () => ({ F: rnd(9, 14, 0.5) }), T: 1.2, go: 'Slide the screen to focus', snd: 'slide', done: 'tick', speeds: [], view: { at: [0.02, 0.05, 0.16], w: 1.6, h: 0.42, el: 14 }, ctl: [S('u', 'Candle to lens', 'cm', 6, 60, 1)],
  read: readImage, cols: [['u', 'u / cm', 0], ['v', 'v / cm', 1], ['m', 'size of image ÷ object', 2]], scene: imaging(false),
  steps: [
    W('A lens throws the image of a candle on a screen. You cover the top half of the lens with card. You then see', ['only half of the candle', 'the whole candle, but dimmer', 'nothing'], 1, 'Every part of the lens receives light from every part of the candle, and sends it to the right place. Half the lens makes the whole image, with half the light.'),
    M('Find the sharp image for six positions of the candle from 60 cm inward.', 'u', 6, [60, 48, 38, 30, 24, 20].map(u => ({ u })), { gap: 3, where: real, reveal: true, hint: 'If no image appears on the screen, the candle is too near.' }),
    F('Plot 1/v against 1/u.', ['1/u / m⁻¹', r => 100 / r.u], ['1/v / m⁻¹', r => 100 / r.v], false, '', { where: real, say: b => `The line slopes down with gradient −1, and cuts the axis at 1/f = ${b.fit.c.toFixed(2)}. That number is the power of the lens in dioptres.` }),
    Q('What is the focal length in centimetres?', 'f', 'cm', b => 100 / b.fit.c, b => `f = 100 ÷ ${b.fit.c.toFixed(2)} = ${(100 / b.fit.c).toFixed(1)} cm`, '', { truth: b => b.p.F, tt: 0.6 }),
    P('Study the magnification against v ÷ u.', ['v/u', r => r.v / r.u], ['size of image ÷ object', r => r.m], ['They are equal', 'They are not related'], 0, 'It follows from similar triangles, with the centre of the lens at the point.', { where: real, curve: () => x => x }),
    X('Set up a projector. Get a real image at least 2.5 times as large as the candle.', b => [1.38, 1.34, 1.3, 1.26, 1.22].map(q => ({ u: Math.round(b.p.F * q) })), r => real(r) && r.m >= 2.5, r => real(r) ? `It is ${r.m} times as large.` : 'No image. The candle is inside the focus, or the image is off the end of the bench.', 'The slide in a projector stands just outside the focus, upside down.', { hints: ['The candle must be just beyond the focal length.'] }),
  ],
  lesson: [
    ['p', 'A burning-glass gathers the Sun into a spot. The same glass will throw on a sheet of paper a tiny window with trees and sky, all upside down and in colour. Your own eye does no more.'], ['h', 'How a lens works'], ['p', 'Each part of a lens is a small prism, steeper towards the edge. So rays far from the middle are bent more, and all of them meet. Rays parallel to the axis meet at the <b>focus</b> F.'], ['fig', 'lens', 'Two rays are enough to find the image.', { u: 110 }], ['p', 'Two rays to draw. <b>One:</b> parallel to the axis, then through F. <b>Two:</b> straight through the centre. Where they cross, there is the image.'], ['eq', '\\frac{1}{f} = \\frac{1}{u} + \\frac{1}{v}     m = \\frac{v}{u}'],
    ['ex', 'A lens of f = 12 cm has an object at 18 cm. Where is the image?', '$1/v = 1/12 − 1/18 = 1/36$. v = 36 cm, real, inverted, m = 2.'],
    ['h', 'The three cases'], ['p', 'Object beyond 2f: a small image, as in a <b>camera</b> or an <b>eye</b>. Between f and 2f: a large one, as in a <b>projector</b>. Inside f: no real image, but a large upright virtual one, as in a <b>magnifying glass</b>.'],
    ['tip', 'Quick way to find f: focus a distant window on a card. The light is nearly parallel, so the distance from lens to card is f. Do this first, and you will know if your graph is sensible.'],
    ['deep', 'Your eye does not move its screen. It changes its lens. Muscles let the lens bulge for near things, and f shrinks from 17 to 14 mm. With age the lens stiffens, the near point moves away, and the arms grow too short. Then we buy glasses.'],
  ],
  exam: [
    ['f = 10 cm and u = 30 cm. What is v, in cm?', 15, 'cm', '1/v = 1/10 − 1/30 = 1/15, so v = 15 cm.'],
    ['What is the power of a lens of focal length 25 cm, in dioptres?', 4, 'D', '1 ÷ 0.25 = 4.0 D.'],
    ['A magnifying glass is used with the object', ['beyond 2f', 'at 2f', 'inside f'], 2, 'It then gives a large, upright, virtual image.'],
    ['An image is formed 60 cm from a lens by an object at 20 cm. The magnification is', ['3', '1/3', '40'], 0, 'v/u = 60/20.'],
  ],
}),
make({
  id: 'concave', ch: 11, name: 'The diverging lens', tag: 'It has a focus, but light never goes there.',
  chalk: ['rays spread as if from F', 'f is negative', 'cures short sight'],
  p: { d: 20 }, secret: () => ({ F: rnd(12, 25, 1) }), T: 0, go: 'Measure the patch', view: { at: [0.02, 0.02, 0.15], w: 1.45, h: 0.42, el: 18 }, ctl: [S('d', 'Lens to screen', 'cm', 5, 60, 5)],
  read: b => ({ d: b.p.d, D: n(20 * (1 + b.p.d / b.p.F), 0.3, 1) }), cols: [['d', 'screen / cm', 0], ['D', 'patch / mm', 1]], show: (b, r) => [r.D.toFixed(1), 'mm across'], sp: [0.3, -0.24, 0],
  scene(k, b) {
    const x0 = -0.2; k.rail(1.5); const g = k.group([-0.62, 0, 0.13]); k.cyl(0.028, 0.14, 'black', [0, 0, 0], 'x', g); k.cyl(0.02, 0.004, 'brass', [0.071, 0, 0], 'x', g); k.cyl(0.004, 0.11, 'iron', [0, 0, -0.06], 'z', g); k.lens([x0, 0, 0.13], 0.05, true);
    const sc = k.group(); k.box(0.004, 0.16, 0.16, 'white', [0, 0, 0.13], sc); k.cyl(0.004, 0.06, 'brass', [0, 0, 0.03], 'z', sc); k.box(0.05, 0.05, 0.012, 'iron', [0, 0, 0.016], sc);
    const sp = k.cyl(1, 0.001, k.lit('#ffcf3a', 0.9), [0, 0, 0], 'x'), mk = k.sph(0.005, 'red'), R = Array.from({ length: 5 }, () => [k.ray('#ffd34a', 0.0016), k.ray('#ffd34a', 0.0016), k.ray('#ffd34a', 0.0008)]);
    return () => {
      const d = b.p.d / 100, F0 = b.p.F / 100, r = 0.01 * (1 + d / F0); sc.position.x = x0 + d; sp.scale.set(1, r, r); sp.position.set(x0 + d - 0.003, 0, 0.13); mk.visible = !!b.fit; mk.position.set(x0 - F0, 0, 0.13);
      R.forEach(([a, c, e], i) => { const h = (i - 2) / 2 * 0.01; a.set([-0.55, 0, 0.13 + h], [x0, 0, 0.13 + h]); c.set([x0, 0, 0.13 + h], [x0 + d, 0, 0.13 + h * (1 + d / F0)]); if (b.fit) { e.set([x0, 0, 0.13 + h], [x0 - F0, 0, 0.13]); e.alpha(0.35); } else e.hide(); });
    };
  },
  steps: [
    W('A parallel beam 20 mm wide passes through a lens that is thin in the middle and thick at the edge. Further on, the beam is', ['narrower', 'still 20 mm wide', 'wider'], 2, 'The edges bend the rays outward. No screen will ever show a sharp point.'),
    M('Move the screen to five distances and measure the patch of light.', 'd', 5, [5, 20, 30, 45, 60].map(d => ({ d })), { gap: 8, reveal: true }),
    F('Plot the width of the patch against the distance.', ['d / cm', r => r.d], ['width / mm', r => r.D], false, 'mm cm⁻¹', { say: b => `At the lens itself the beam is ${b.fit.c.toFixed(1)} mm wide. Now look at the bench: the rays are drawn back to where they seem to begin.` }),
    Q('Follow your line back to zero width. How far <i>behind</i> the lens is the point from which the rays seem to come? It is intercept ÷ gradient.', '|f|', 'cm', b => b.fit.c / b.fit.m, b => `${b.fit.c.toFixed(1)} ÷ ${b.fit.m.toFixed(3)} = ${(b.fit.c / b.fit.m).toFixed(1)} cm`, 'It is a virtual focus. We write the focal length as a negative number.', { truth: b => b.p.F, tt: 1.8 }),
    Q('A lens has f = −20 cm. What is its power, in dioptres?', 'P', 'D', () => -5, () => 'P = 1 ÷ (−0.20) = −5.0 D', 'The optician’s minus sign.', { hints: ['The focal length in metres is −0.20.'] }),
    Z('A short-sighted eye brings distant light to a focus in front of the retina. It needs', ['a converging lens', 'a diverging lens', 'a flat glass'], 1, 'The lens spreads the light a little first, and the eye then brings it together further back.', { hint: 'The eye bends the light too much already.' }),
  ],
  lesson: [
    ['p', 'Spectacles for the old were known by 1290. Those for the short-sighted came 150 years later, for nobody could see how a glass that will not even burn paper could be of any use.'], ['p', 'A <b>diverging</b> lens is thinner in the middle. It spreads a parallel beam as if it had come from a point behind the lens. This is its <b>virtual focus</b>.'], ['fig', 'lens', 'The image is upright, small and virtual.', { u: 110, cave: 1 }], ['p', 'Whatever you look at through it is upright, smaller and nearer. The lens formula still holds, if $f$ is taken as <b>negative</b>. Then $v$ comes out negative too.'],
    ['ex', 'An object is 30 cm from a lens of f = −15 cm. Where is the image, and how large?', '$1/v = −1/15 − 1/30 = −1/10$. v = −10 cm: 10 cm from the lens on the same side as the object. m = 10/30 = one third.'],
    ['h', 'Short sight and long sight'], ['p', 'In <b>short sight</b> the eyeball is too long, and distant things blur. A diverging lens cures it. In <b>long sight</b> it is too short, and near things blur. A converging lens cures it.'],
    ['tip', 'Powers of thin lenses in contact simply add: +6 D and −2 D make +4 D. This is why opticians use dioptres and not centimetres.'],
    ['p', 'You can tell a person’s sight from their glasses. If the eyes look small behind the lenses, they are short-sighted.'],
    ['deep', 'A single lens bends blue light more than red, so every image has coloured edges. Newton thought that there was no cure. In 1733 Chester Hall, a barrister, joined a converging lens of crown glass with a diverging lens of flint. The colours cancel, but the bending does not. All good lenses since then are such marriages.'],
  ],
  exam: [
    ['What is the focal length of a −2.5 D lens, in cm?', -40, 'cm', '1 ÷ −2.5 = −0.40 m = −40 cm.'],
    ['The image made by a diverging lens of a real object is always', ['real and inverted', 'virtual, upright and small', 'virtual and enlarged'], 1, 'Wherever the object is.'],
    ['Lenses of +5.0 D and −3.0 D are put together. What is the combined focal length, in cm?', 50, 'cm', '+2.0 D: 1 ÷ 2.0 = 0.50 m = 50 cm.'],
    ['Short sight is corrected with', ['a diverging lens', 'a converging lens', 'a prism'], 0, 'It moves the image back on to the retina.'],
  ],
}),
make({
  id: 'telescope', ch: 11, name: 'Telescope and microscope', tag: 'Two lenses in a tube, and the Moon has mountains.',
  chalk: ['M = fₒ / fₑ', 'length = fₒ + fₑ', 'long objective, short eyepiece'],
  p: { fo: 40, fe: 5, L: 30 }, T: 0, go: 'Look through it', view: { at: [0.02, 0.05, 0.18], w: 1.45, h: 0.48, el: 13 }, ctl: [S('fo', 'Objective focal length', 'cm', 20, 80, 10), S('fe', 'Eyepiece focal length', 'cm', 2, 10, 1), S('L', 'Between the lenses', 'cm', 20, 90, 1)], change: still,
  read: b => ({ fo: b.p.fo, fe: b.p.fe, L: b.p.L, M: Math.abs(b.p.L - b.p.fo - b.p.fe) < 0.5 ? n(b.p.fo / b.p.fe, 0.01 * b.p.fo / b.p.fe, 1) : 'blurred' }), cols: [['fo', 'fₒ / cm', 0], ['fe', 'fₑ / cm', 0], ['L', 'L / cm', 0], ['M', 'magnifies', 1]], show: (b, r) => typeof r.M === 'number' ? ['×' + r.M.toFixed(1), 'magnification'] : ['–', 'out of focus'], sp: [0.26, -0.24, 0],
  scene(k, b) {
    const x0 = -0.62, z = 0.15; k.rail(1.5); k.lens([x0, 0, z], 0.06); const e = k.lens([0, 0, z], 0.026), eye = k.group(); k.sph(0.02, 'white', [0, 0, z], eye); k.sph(0.01, k.paint('#2a5a8a'), [-0.013, 0, z], eye); k.sph(0.005, 'black', [-0.0195, 0, z], eye);
    const R = [-1, 0, 1].map(() => Array.from({ length: 3 }, () => k.ray('#ffd34a', 0.0013))), pan = k.panel([0.36, 0.34, 0.06], 0.38, 0.38, { px: 460 });
    return () => {
      const p = b.p, L = p.L / 100, fo = p.fo / 100, fe = p.fe / 100, xe = x0 + L; e.position.x = xe; eye.position.x = xe + 0.07;
      R.forEach((r, i) => { const h = (i - 1) * 0.045, y2 = clamp(h * (1 - L / fo), -0.08, 0.08), out = -h / fo - y2 / fe; r[0].set([x0 - 0.1, 0, z + h], [x0, 0, z + h]); r[1].set([x0, 0, z + h], [xe, 0, z + y2]); r[2].set([xe, 0, z + y2], [xe + 0.07, 0, z + y2 + clamp(out, -1, 1) * 0.07]); });
      const d = Math.abs(p.L - p.fo - p.fe), M0 = p.fo / p.fe;
      pan.draw([d, M0].join(), (c, w, H) => {
        c.fillStyle = '#05070d'; c.fillRect(0, 0, w, H); c.save(); c.beginPath(); c.arc(w / 2, H / 2, w * 0.46, 0, 7); c.clip(); c.fillStyle = '#0d1526'; c.fillRect(0, 0, w, H); c.filter = d ? `blur(${Math.min(26, 3 + d * 2)}px)` : 'none';
        const r = 8 * M0; c.translate(w / 2 - r * 0.1, H / 2); c.rotate(Math.PI); c.fillStyle = '#d9d4c4'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
        for (let i = 0; i < 26; i++) { const a = i * 2.4, q = Math.sqrt((i * 0.618) % 1) * 0.86 * r, s = r * (0.03 + 0.09 * ((i * 0.37) % 1)); c.fillStyle = i % 3 ? 'rgba(120,116,104,.55)' : 'rgba(245,242,230,.7)'; c.beginPath(); c.arc(Math.cos(a) * q, Math.sin(a) * q, s, 0, 7); c.fill(); }
        c.restore(); c.filter = 'none'; c.strokeStyle = '#6b5a3a'; c.lineWidth = 10; c.beginPath(); c.arc(w / 2, H / 2, w * 0.46, 0, 7); c.stroke();
      });
    };
  },
  steps: [
    W('You want a telescope that magnifies more. You should take', ['a longer objective and a shorter eyepiece', 'a shorter objective and a longer eyepiece', 'two equal lenses'], 0, 'The objective makes an image, larger if f is long. The eyepiece is a magnifying glass for it, stronger if f is short.'),
    X('Take a 40 cm objective and a 5 cm eyepiece. Change the distance between them until the Moon is sharp.', [{ L: 45 }], r => r.fo === 40 && r.fe === 5 && typeof r.M === 'number', 'It is still blurred.', 'The distance is 45 cm, the sum of the two focal lengths. The image of the Moon falls in the focus of both.', { set: { fo: 40, fe: 5, L: 30 }, lock: ['fo', 'fe'], hint: 'Try the sum of the focal lengths.' }),
    M('Build four different telescopes in all, each in focus.', r => r.fo / r.fe, 4, [{ fo: 40, fe: 5, L: 45 }, { fo: 60, fe: 10, L: 70 }, { fo: 60, fe: 4, L: 64 }, { fo: 80, fe: 4, L: 84 }], { gap: 1, where: r => typeof r.M === 'number', hint: 'Set the two lenses, then the distance to their sum.' }),
    F('Plot the magnification against fₒ ÷ fₑ.', ['fₒ/fₑ', r => r.fo / r.fe], ['magnifies', r => r.M], true, '', { where: r => typeof r.M === 'number', say: 'The gradient is one. The magnification is simply the ratio.' }),
    X('Galileo’s best telescope magnified about 30 times. Build one of 30 or more, in focus.', [{ fo: 80, fe: 2, L: 82 }], r => typeof r.M === 'number' && r.M >= 29.5, r => typeof r.M === 'number' ? `That magnifies ${r.M} times.` : 'It is out of focus.', 'With his he saw four moons circling Jupiter, in January 1610, and the Earth ceased to be the middle of everything.', { reveal: true }),
    Z('A <i>microscope</i> also has two lenses. Its objective has', ['a very long focal length', 'a very short focal length', 'no focal length'], 1, 'The object is brought just outside a short focus, and a large real image forms far up the tube. The eyepiece enlarges it again. The two magnifications multiply.', { hint: 'You want a large image of something very near.' }),
  ],
  lesson: [
    ['p', 'In 1608 Hans Lippershey, a maker of spectacles at Middelburg, held up two lenses, one behind the other, and saw the weathercock on the church jump towards him. Within a year Galileo had made a better one and turned it to the sky.'], ['h', 'The telescope'], ['p', 'The large front lens, the <b>objective</b>, makes a small, real, upside-down image of the Moon at its focus. The <b>eyepiece</b> is a magnifying glass that you use to look at that image.'], ['fig', 'chain', 'Light through a telescope.', { t: 'objective|real image|eyepiece' }], ['eq', 'M = \\frac{f_{o}}{f_{e}}     L = f_{o} + f_{e}'],
    ['ex', 'A telescope has fₒ = 900 mm and fₑ = 25 mm. How much does it magnify, and how long is it?', '$900 ÷ 25 = 36$ times. $900 + 25 = 925$ mm.'], ['h', 'The microscope'], ['p', 'Here the object lies just outside the focus of a very short objective. Its image is already large, perhaps 40 times. A 10× eyepiece makes it 400 times.'],
    ['tip', 'The image in an astronomer’s telescope is upside down. Astronomers do not mind. For ships and birds, a third lens or a pair of prisms turns it up again.'],
    ['p', 'Magnifying is not the main thing. A wide objective gathers more <b>light</b>, and shows finer <b>detail</b>. A lens 10 cm across gathers 200 times as much as your eye.'],
    ['deep', 'However strong the lenses, there is a limit. Light is a wave and spreads as it passes the edge of the lens. A lens of width D cannot separate two stars closer than about 1.2 λ/D. For finer sight, make the lens larger, or the wave shorter. Hence the giant mirrors on mountains, and the electron microscope.'],
  ],
  exam: [
    ['A telescope has fₒ = 120 cm and fₑ = 3.0 cm. What is its magnification?', 40, '', '120 ÷ 3.0 = 40.'],
    ['How far apart are the lenses of that telescope, in cm?', 123, 'cm', '120 + 3 = 123 cm.'],
    ['A microscope has a 20× objective and a 15× eyepiece. The total magnification is', ['35', '300', '5'], 1, 'They multiply.'],
    ['A wider objective gives an image that is', ['larger', 'brighter and more detailed', 'more coloured'], 1, 'It gathers more light and spreads it less by diffraction.'],
  ],
}),
make({
  id: 'pinhole', ch: 11, name: 'The pinhole camera', tag: 'A box, a pin and no lens at all.',
  chalk: ['light goes straight', 'image/object = v/u', 'small hole: sharp but dim'],
  p: { u: 40, v: 20, d: 1 }, T: 0, go: 'Measure the image', view: { at: [0, 0.05, 0.15], w: 1.45, h: 0.45, el: 15 }, ctl: [S('u', 'Candle to hole', 'cm', 20, 60, 5), S('v', 'Hole to screen', 'cm', 10, 40, 5), S('d', 'Width of hole', 'mm', 0.5, 6, 0.5, 1)], change: still,
  read: b => ({ u: b.p.u, v: b.p.v, d: b.p.d, h: n(80 * b.p.v / b.p.u, 0.4, 1), bl: round(b.p.d * (1 + b.p.v / b.p.u) + 0.011 * b.p.v / b.p.d, 1) }), cols: [['u', 'u / cm', 0], ['v', 'v / cm', 0], ['d', 'hole / mm', 1], ['h', 'image / mm', 1], ['bl', 'blur / mm', 1]], show: (b, r) => [r.h.toFixed(1), 'mm tall'], sp: [-0.02, -0.26, 0],
  scene(k, b) {
    const c0 = flame(k, [0, 0, 0.09]); k.cyl(0.004, 0.09, 'brass', [0, 0, -0.045], 'z', c0); k.box(0.05, 0.05, 0.012, 'iron', [0, 0, -0.084], c0); k.box(0.006, 0.2, 0.2, 'black', [0, 0, 0.13]);
    const hole = k.cyl(1, 0.008, k.lit('#ffcf6a', 1), [0, 0, 0.13], 'x'), bx = k.box(1, 0.2, 0.2, k.paint('#3a2d22', { transparent: true, opacity: 0.25, depthWrite: false }), [0, 0, 0.13]), sc = k.box(0.004, 0.19, 0.19, k.paint('#f3ecd8', { transparent: true, opacity: 0.9 }), [0, 0, 0.13]);
    k.ruler(0.6, 0.026, [-0.6, -0.12, 0.02], 'x'); k.ruler(0.4, 0.026, [0, -0.12, 0.02], 'x'); const r1 = k.ray('#ffd34a', 0.0013), r2 = k.ray('#ffd34a', 0.0013), pan = k.panel([0.36, 0.34, 0.06], 0.4, 0.34, { px: 520 });
    return () => {
      const u = b.p.u / 100, v = b.p.v / 100, m = v / u, T = 0.17, B = 0.095; c0.position.x = -u; hole.scale.set(1, b.p.d / 500, b.p.d / 500); bx.scale.x = v; bx.position.x = v / 2; sc.position.x = v; r1.set([-u, 0, T], [v, 0, 0.13 - (T - 0.13) * m]); r2.set([-u, 0, B], [v, 0, 0.13 + (0.13 - B) * m]);
      const bl = b.p.d * (1 + m) + 0.011 * b.p.v / b.p.d; pan.draw([b.p.u, b.p.v, b.p.d].join(), (c, w, H) => { c.fillStyle = '#15100c'; c.fillRect(0, 0, w, H); const s = m * 1.3; c.globalAlpha = Math.min(1, 0.32 + b.p.d * 0.16); c.filter = `blur(${bl * 1.4}px)`; candle(c, w / 2, H / 2 - 60 * s - 10, -s); c.filter = 'none'; c.globalAlpha = 1; k.text(c, 'on the screen', w / 2, H - 14, 24, '#d8c8a0', 'center', 'italic'); });
    };
  },
  steps: [
    W('Light from a candle passes a pinhole and falls on a screen. The image is', ['upright', 'upside down', 'a mere round spot'], 1, 'Light goes straight. What starts at the top must pass down through the hole to the bottom.'),
    M('Keep the candle at 40 cm and the hole at 1 mm. Measure the image for four lengths of box.', 'v', 4, [10, 20, 30, 40].map(v => ({ v })), { where: r => r.u === 40 && r.d === 1, set: { u: 40, d: 1 }, lock: ['u', 'd'], reveal: true }),
    F('Plot the height of the image against v ÷ u.', ['v/u', r => r.v / r.u], ['image / mm', r => r.h], true, 'mm', { where: r => r.d === 1, say: b => `The gradient, ${b.fit.m.toFixed(0)} mm, is the height of the candle itself.` }),
    X('Keep the box at 20 cm. Move the candle until its image is exactly as tall as the candle, 80 mm.', [{ u: 20 }], r => Math.abs(r.h - 80) < 2.5, r => `The image is ${r.h} mm tall.`, 'Equal distances, equal sizes.', { set: { v: 20, u: 50, d: 1 }, lock: ['v', 'd'] }),
    D('Now open the hole to 6 mm.', [{ d: 6 }], { set: { d: 6, u: 40, v: 30 }, lock: ['d'], say: 'Bright, but blurred. Each point of the candle now makes a patch and not a point.' }),
    Z('So why not make the hole as small as possible?', ['The image fades for lack of light, and at last diffraction blurs it again', 'The image turns the right way up', 'The image gets too large'], 0, 'There is a best size, about half a millimetre for a shoe box. A lens escapes from the dilemma: it is wide, <i>and</i> it brings the light to a point.', { hint: 'How much light can pass through a tiny hole? And remember the ripples at a narrow gap.' }),
  ],
  lesson: [
    ['p', 'Ibn al-Haytham sat in a dark room in Cairo, about the year 1020, with a small hole in the shutter. On the far wall he saw the lamps outside, upside down. He covered one lamp and one spot vanished. So he showed that light travels in straight lines, and that rays cross without disturbing one another.'], ['fig', 'lens', 'Straight lines through a point turn the picture upside down.', { u: 90 }], ['p', 'Two similar triangles meet at the hole. Hence'], ['eq', '\\frac{\\t{image}}{\\t{object}} = \\frac{v}{u}'], ['ex', 'A tower 30 m tall stands 120 m from a pinhole camera 20 cm long. How tall is its image?', '$30 × 0.20 ÷ 120 = 0.050$ m = 5.0 cm.'],
    ['h', 'Shadows and eclipses'], ['p', 'A point source gives a sharp shadow. A wide source gives a dark <b>umbra</b>, where none of it can be seen, with a grey <b>penumbra</b> round it, from where part of it can. In an eclipse of the Sun the umbra of the Moon draws a dark line across the Earth, only a hundred miles or so wide.'],
    ['tip', 'Pinhole images are always <b>in focus at every distance</b>. Move the screen, and the image changes size and brightness, but there is no one right place for it.'],
    ['p', 'Look at the ground under a leafy tree on a sunny day. The spots of light are round, whatever the shape of the gaps. Each is an image of the Sun. During an eclipse they turn into crescents.'],
    ['deep', 'The painters of the seventeenth century used the camera obscura, a dark box with a hole or a lens, to trace a scene. The word camera means only “room”. Some think that Vermeer’s light came to him in this way.'],
  ],
  exam: [
    ['An object 1.5 m tall is 6.0 m from a pinhole. The box is 0.20 m deep. How tall is the image, in cm?', 5, 'cm', '1.5 × 0.20 ÷ 6.0 = 0.050 m = 5.0 cm.'],
    ['A pinhole image is inverted because', ['the hole acts as a lens', 'light travels in straight lines', 'the screen reflects it'], 1, 'Rays from top and bottom cross at the hole.'],
    ['Making the pinhole larger makes the image', ['brighter and more blurred', 'dimmer and sharper', 'larger'], 0, 'More light, but larger patches.'],
    ['In the umbra of a shadow', ['all of the source can be seen', 'part of the source can be seen', 'none of the source can be seen'], 2, 'It is full shadow.'],
  ],
}),
];
