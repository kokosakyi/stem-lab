// Chapter 2. Kinematics
import { make, model, S, O, W, M, F, P, Q, D, X, Z, n, G, rad, round, jitter, rnd, pickOne, clamp, last } from '../make.js';

const MOTION = { steady: ['Steady pull', 0], faster: ['Falling weight', 1], slower: ['Trolley braking', -1] };
const strip = (p, i) => p.motion === 'steady' ? p.u * 0.1 : p.motion === 'faster' ? (p.a * (i + 0.5) * 0.1 + 6) * 0.1 : Math.max(0.3, (p.b0 - p.b * (i + 0.5) * 0.1) * 0.1);
const GOALS = { walk: { x0: 0.4, v: [0.3, 0, -0.2], kind: 's' }, back: { x0: 1.4, v: [-0.4, 0.1, 0.4], kind: 's' }, speed: { x0: 0.6, v: [0.2, 0.4, -0.3], kind: 'v' } };
const posAt = (x0, v, t) => x0 + v[0] * Math.min(t, 2) + v[1] * clamp(t - 2, 0, 2) + v[2] * clamp(t - 4, 0, 2);
const WORLD = { Earth: 9.81, Mars: 3.71, 'the Moon': 1.62 }, WN = Object.keys(WORLD);
const roll = b => b.sim.pos('ball')[0];

export default [
make({
  id: 'constantv', ch: 2, name: 'Constant velocity', tag: 'A clockwork buggy that never hurries.',
  chalk: ['v = s / t', 'gradient of s–t graph = velocity', 'straight line → steady speed'],
  p: { s: 0.6 }, secret: () => ({ v: rnd(0.18, 0.32, 0.01) }), T: b => b.p.s / b.p.v, done: 'tick', go: 'Set it running', view: { at: [0, 0, 0.12], w: 1.5, h: 0.5 },
  ctl: [S('s', 'Distance to the post', 'm', 0.1, 1.2, 0.01, 2)], read: b => ({ s: b.p.s, t: n(b.p.s / b.p.v, 0.012, 2) }), cols: [['s', 's / m', 2], ['t', 't / s', 2]],
  show: (b, r) => [(r ? r.t : b.sim.time).toFixed(2), 'seconds'], sp: [0.5, 0.25, 0],
  scene(k, b) { k.box(1.5, 0.16, 0.012, 'oak', [0, 0, 0.006]); k.ruler(1.3, 0.03, [-0.6, -0.082, 0.006], 'x'); const c = k.cart('red', 0.8), key = k.box(0.03, 0.004, 0.02, 'brass', [-0.066, 0, 0.012], c), post = k.group(); k.cyl(0.004, 0.2, 'brass', [0, 0.06, 0.1], 'z', post); k.box(0.06, 0.003, 0.04, 'green', [0.03, 0.06, 0.18], post); return () => { const x = Math.min(b.p.s, b.p.v * b.sim.time); c.position.set(-0.6 - 0.06 + x, 0, 0.046); key.rotation.x = x * 60; post.position.x = -0.6 + b.p.s; }; },
  steps: [
    W('The buggy runs at a steady speed. What does its graph of distance against time look like?', ['A flat line', 'A straight sloping line', 'A curve bending upward'], 1, 'Equal distances in equal times give a straight slope. A flat line would mean it had stopped.'),
    M('Time the buggy over five different distances.', 's', 5, [0.2, 0.4, 0.6, 0.9, 1.2].map(s => ({ s })), { gap: 0.08, hint: 'Move the post by 10 cm or more between runs.', reveal: true }),
    F('Plot distance up and time along. The buggy starts on the line at time zero, so the ruler passes through the origin.', ['t / s', r => r.t], ['s / m', r => r.s], true, 'm s⁻¹'),
    Q('What is the velocity of the buggy?', 'v', 'm s⁻¹', b => b.fit.m, b => `v = gradient = ${b.fit.m.toFixed(3)} m s⁻¹`, 'The units come from the axes: metres divided by seconds.', { truth: b => b.p.v, tt: 0.012 }),
    X('Place the post so that the buggy arrives in exactly 3.00 seconds.', b => [{ s: round(3 * b.p.v, 2) }], r => Math.abs(r.t - 3) <= 0.09, r => `It took ${r.t.toFixed(2)} s. Use s = v × 3.00.`, 'You have used a law to predict an event before it happened. That is what physics is for.', { hint: 's = v × t, with the velocity you just measured.' }),
  ],
  lesson: [
    ['p', 'Before asking <i>why</i> things move we must describe <i>how</i>. The simplest motion of all covers equal distances in equal times, and never changes its mind.'], ['eq', 'v = \\frac{Δs}{Δt}'],
    ['p', 'Speed is how fast. <b>Velocity</b> is how fast <i>and which way</i>. Going forward at 3 m s⁻¹ and backward at 3 m s⁻¹ are the same speed but opposite velocities, +3 and −3.'],
    ['fig', 'plot', 'The steeper the line, the greater the velocity.', { k: 'line', k2: 'flat', x: 't', y: 's', t: 'moving', t2: 'at rest', t2x: 290, t2y: 62, ty: 98, tx: 230 }],
    ['h', 'Reading a distance–time graph'], ['p', 'The <b>gradient</b> is the velocity. A flat part means rest. A downward slope means coming back. A curve means the velocity is changing, and the velocity at any instant is the gradient of the tangent there.'],
    ['ex', 'A train covers 1.2 km in 40 s. What is its average speed in m s⁻¹ and in km h⁻¹?', '$v = 1200 ÷ 40 = 30$ m s⁻¹. Multiply by 3.6: 108 km h⁻¹.'],
    ['tip', 'To find a gradient, draw a <b>large</b> triangle on the line and divide rise by run. Small triangles lose marks, because small lengths carry large percentage errors.'],
    ['deep', 'No experiment done inside a smoothly moving room can tell you that it is moving. Galileo noticed this below the decks of a ship, and Einstein built relativity upon it.'],
  ],
  exam: [
    ['A cyclist rides 450 m in 60 s. What is the average speed?', 7.5, 'm s⁻¹', '450 ÷ 60 = 7.5 m s⁻¹.'],
    ['On a distance–time graph, a horizontal line shows an object that is', ['moving steadily', 'at rest', 'accelerating'], 1, 'The distance is not changing as time passes.'],
    ['Convert 90 km h⁻¹ to m s⁻¹.', 25, 'm s⁻¹', '90 ÷ 3.6 = 25 m s⁻¹.'],
    ['A runner does one full 400 m lap in 80 s. What is the average velocity?', ['5 m s⁻¹', '0', '−5 m s⁻¹'], 1, 'The runner ends where they began, so the displacement is zero. The average speed is 5 m s⁻¹.'],
  ],
}),
make({
  id: 'incline', ch: 2, name: 'Acceleration down an incline', tag: 'Galileo’s way of slowing gravity down.',
  chalk: ['s = ½at²', 'steeper slope, larger a', 'tilt it to 90° in your mind'],
  p: { th: 4, s: 1 }, view: { at: [0, 0, 0.12], w: 1.5, h: 0.6 }, done: 'tick', go: 'Release the ball',
  ctl: [S('s', 'Distance s', 'm', 0.2, 1.2, 0.05, 2), S('th', 'Slope θ', '°', 2, 12, 0.5, 1)],
  xml: p => model(`<geom type="plane" size="3 1 .1" friction=".9 .0001 .00001"/><body name="ball" pos="0 0 .02"><freejoint/><geom type="sphere" size=".02" mass=".26" friction=".9 .0001 .00001" condim="4" solref=".004 1"/></body>`, { dt: 0.001, g: `${G * Math.sin(p.th * rad)} 0 ${-G * Math.cos(p.th * rad)}` }),
  end: b => roll(b) >= b.p.s, read(b) { const v = Math.hypot(b.sim.data.qvel[0]), t = b.sim.time - (roll(b) - b.p.s) / v; return { th: b.p.th, s: b.p.s, t: n(t, 0.003, 3) }; }, cols: [['th', 'θ / °', 1], ['s', 's / m', 2], ['t', 't / s', 3]],
  show: (b, r) => [(r ? r.t : b.running ? b.sim.time : 0).toFixed(3), 'seconds'], sp: [-0.45, -0.3, 0], sw: 0.18,
  scene(k, b) { const L = 1.3, g = k.group(); k.box(L, 0.1, 0.02, 'oak', [L / 2, 0, -0.01], g); for (const y of [-0.045, 0.045]) k.box(L, 0.008, 0.03, 'walnut', [L / 2, y, 0.004], g); k.ruler(1.25, 0.022, [0.04, -0.0495, -0.004], 'x', g); const ball = k.group([0, 0, 0], g); k.sph(0.02, 'steel', [0, 0, 0], ball); k.stripe(0.02, ball); const gate = k.box(0.006, 0.09, 0.07, 'red', [0, 0, 0.03], g), prop = k.box(0.04, 0.09, 1, 'walnut', [0, 0, 0]);
    return () => { const t = b.p.th * rad, h = L * Math.sin(t) + 0.03; g.position.set(0.65 - L * Math.cos(t), 0, h); g.rotation.y = t; const p = b.sim.pos('ball'), q = b.sim.quat('ball'); ball.position.set(p[0] + 0.02, p[1], p[2]); ball.quaternion.set(q[1], q[2], q[3], q[0]); gate.position.x = b.p.s + 0.04; k.stretch(prop, h - 0.02); prop.position.set(g.position.x + 0.05, 0, (h - 0.02) / 2); }; },
  steps: [
    W('The ball rolls 0.25 m in a certain time. How far does it roll in <i>twice</i> that time?', ['0.50 m', '0.75 m', '1.00 m'], 2, 'Distance grows as the square of the time. Twice the time gives four times the distance. Galileo found this about 1604, timing with a jar of dripping water.'),
    M('Keep the slope at 4°. Time the ball over five distances.', 's', 5, [0.2, 0.4, 0.6, 0.9, 1.2].map(s => ({ s })), { gap: 0.09, set: { th: 4 }, lock: ['th'], hint: 'Change s by 10 cm or more each time.', reveal: true }),
    F('Since s = ½at², plot s against t². The gradient is half the acceleration.', ['t² / s²', r => r.t ** 2], ['s / m', r => r.s], true, 'm s⁻²', { where: r => r.th === 4 }),
    Q('What is the acceleration on the 4° slope?', 'a', 'm s⁻²', b => 2 * b.fit.m, b => `a = 2 × ${b.fit.m.toFixed(3)} = ${(2 * b.fit.m).toFixed(3)} m s⁻²`, '', { truth: 5 / 7 * G * Math.sin(4 * rad), tt: 0.02 }),
    M('Now fix s at 1.20 m and time four different slopes.', 'th', 4, [2, 5, 8, 12].map(th => ({ th })), { gap: 1.5, where: r => r.s === 1.2, set: { s: 1.2 }, lock: ['s'], hint: 'Try 2°, 5°, 8° and 12°.' }),
    F('Plot the acceleration, 2s ÷ t², against sin θ. A slope of 90° has sin θ = 1, so the gradient tells what happens in a vertical fall.', ['sin θ', r => Math.sin(r.th * rad)], ['a / m s⁻²', r => 2 * r.s / r.t ** 2], true, 'm s⁻²', { where: r => r.s === 1.2 }),
    Q('A rolling ball spends two sevenths of its energy on spinning, so it accelerates at only 5/7 of the rate of a freely falling one. What is g?', 'g', 'm s⁻²', b => b.fit.m * 7 / 5, b => `g = ${b.fit.m.toFixed(2)} × 7 ÷ 5 = ${(b.fit.m * 1.4).toFixed(2)} m s⁻²`, 'You have measured free fall without ever letting anything fall.', { truth: G, tt: 0.25, hints: ['Undo the 5/7: multiply your gradient by 7/5.'] }),
  ],
  lesson: [
    ['p', 'A dropped stone is too quick for the eye. Galileo’s idea was to dilute gravity. Let the stone roll down a gentle slope and the same motion unfolds slowly enough to time by the dripping of water.'],
    ['fig', 'ramp', 'A slope uses only the part of gravity that points along it.', { t: 'g sin θ' }],
    ['p', 'Acceleration is the rate at which velocity changes. From rest, with steady acceleration:'], ['eq', 'a = \\frac{v − u}{t}     v = at     s = \\frac{1}{2}at^{2}'],
    ['p', 'The average velocity is half the final velocity, $\\frac{1}{2}at$. Multiply by the time and you have $\\frac{1}{2}at^{2}$. That is where the half comes from.'],
    ['ex', 'A trolley starting from rest covers 0.90 m in 1.5 s. Find $a$ and the final speed.', '$a = 2s ÷ t^{2} = 1.8 ÷ 2.25 = 0.80$ m s⁻². $v = at = 1.2$ m s⁻¹.'],
    ['h', 'The odd numbers'], ['p', 'In successive equal intervals the distances covered go as 1, 3, 5, 7… Add them up and you get 1, 4, 9, 16: the squares.'],
    ['tip', 'The equations of motion work only when the acceleration is constant. If it changes, use the area under a velocity–time graph.'],
    ['deep', 'For a ball rolling without slipping, $a = \\frac{5}{7}g sin θ$. A sliding frictionless block would have $a = g sin θ$. Galileo did not know this correction. His <i>laws</i> were right all the same, because the factor is constant.'],
  ],
  exam: [
    ['A ball accelerates from rest at 0.50 m s⁻² for 4.0 s. How far does it go?', 4, 'm', 's = ½ × 0.50 × 16 = 4.0 m.'],
    ['A car goes from 5 m s⁻¹ to 20 m s⁻¹ in 6.0 s. What is its acceleration?', 2.5, 'm s⁻²', '(20 − 5) ÷ 6.0 = 2.5 m s⁻².'],
    ['The gradient of a velocity–time graph is the', ['distance', 'acceleration', 'speed'], 1, 'It is the change in velocity divided by the time taken.'],
    ['Starting from rest, an object travels 2 m in the first second. With the same acceleration, how far has it gone after 3 s?', ['6 m', '12 m', '18 m'], 2, 'Distance grows as t²: 2 × 3² = 18 m.'],
  ],
}),
make({
  id: 'ticker', ch: 2, name: 'Ticker tape and motion sensors', tag: 'Fifty dots a second, and every gap tells a story.',
  chalk: ['50 dots every second', '5 gaps = 0.1 s', 'wider gaps → faster'],
  p: { motion: 'steady' }, secret: () => ({ u: rnd(32, 58, 1), a: rnd(90, 150, 5), b0: rnd(85, 95, 1), b: rnd(110, 140, 5), hid: pickOne(['steady', 'faster', 'slower']) }), T: 0.8, go: 'Pull the tape', snd: 'slide', view: { at: [0, 0, 0.24], w: 1.25, h: 0.58, el: 8 },
  ctl: [O('motion', 'What pulls the tape', Object.entries(MOTION).map(([k, v]) => [k, v[0]]))],
  read(b) { for (let i = 0; i < 5; i++) b.record({ m: MOTION[b.p.motion][0], t: round(0.1 * i + 0.05, 2), L: n(strip(b.p, i), 0.04, 1) }); return { m: MOTION[b.p.motion][0], t: 0.55, L: n(strip(b.p, 5), 0.04, 1) }; }, cols: [['m', 'run'], ['t', 'mid-time / s', 2], ['L', 'strip / cm', 1]],
  scene(k, b) { const pan = k.panel([0, 0.14, 0.04], 1.15, 0.4, { px: 1150 }), c = k.cart('blue', 0.8), tp = k.box(1, 0.03, 0.001, 'paper', [0, -0.12, 0.05]); k.rbox(0.09, 0.08, 0.06, 'black', [-0.5, -0.12, 0.03]);
    return () => { const t = b.running ? b.sim.time : b.s.fin ? 0.8 : 0, x = -0.36 + t * 0.95; c.position.set(x, -0.12, 0.035); const L = x + 0.5; tp.scale.x = L; tp.position.x = -0.5 + L / 2;
      pan.draw(`${b.p.motion}${b.s.fin}`, (g, w, h) => { g.fillStyle = '#ece1c4'; g.fillRect(0, 0, w, h); k.text(g, b.s.fin ? 'The tape, cut into strips of five gaps (0.1 s each)' : 'The tape will be laid out here', w / 2, 44, 30); if (!b.s.fin) return; let x = 30; const px = (w - 70) / 46; for (let i = 0; i < 6; i++) { const L0 = strip(b.p, i), L1 = i < 5 ? strip(b.p, i + 1) : L0; g.fillStyle = i % 2 ? '#fffaf0' : '#f3e7c4'; g.fillRect(x, 90, L0 * px, 76); g.fillStyle = '#1b2733'; for (let j = 0; j < 5; j++) { g.beginPath(); g.arc(x + L0 * px * j / 5, 128, 5, 0, 7); g.fill(); } x += L0 * px; }
        for (let i = 0; i < 6; i++) { const L0 = strip(b.p, i) * 15; g.fillStyle = i % 2 ? '#fffaf0' : '#f3e7c4'; g.fillRect(300 + i * 90, 372 - L0, 82, L0); g.strokeStyle = '#6a4f35'; g.strokeRect(300 + i * 90, 372 - L0, 82, L0); } k.text(g, 'Strips side by side', 150, 300, 26); k.text(g, 'make a speed chart', 150, 334, 26); }); }; },
  steps: [
    W('A tape is pulled faster and faster through a machine that stamps dots at a steady rate. The dots will be', ['evenly spaced', 'closer and closer together', 'further and further apart'], 2, 'The machine never changes its beat. Whatever the tape covers between two beats is the gap, so a wide gap is a fast one.'),
    D('Pull a tape by hand at a steady speed.', [{ motion: 'steady' }], { set: { motion: 'steady' }, lock: ['motion'], hint: 'Press “Pull the tape”.' }),
    Q('Each strip holds five gaps, which take 0.1 s. What was the steady speed?', 'v', 'cm s⁻¹', b => last(b).L * 10, b => `v = ${last(b).L} cm ÷ 0.1 s = ${(last(b).L * 10).toFixed(0)} cm s⁻¹`, '', { tol: 0.04, hints: ['Speed = length of a strip ÷ 0.1 s.'] }),
    D('Now let a falling weight drag the trolley and its tape.', [{ motion: 'faster' }], { set: { motion: 'faster' }, lock: ['motion'], reveal: true }),
    F('For this run plot the speed of each strip, L ÷ 0.1 s, against its mid-time. Set both ends of the ruler.', ['t / s', r => r.t], ['v / cm s⁻¹', r => r.L * 10], false, 'cm s⁻²', { where: r => r.m === 'Falling weight' }),
    Q('What is the acceleration, in m s⁻²?', 'a', 'm s⁻²', b => b.fit.m / 100, b => `a = ${b.fit.m.toFixed(0)} cm s⁻² = ${(b.fit.m / 100).toFixed(2)} m s⁻²`, 'The mid-time is used because the average speed over an interval equals the actual speed at its middle.', { truth: b => b.p.a / 100, tt: 0.15, hints: ['The gradient is in cm s⁻². There are 100 cm in a metre.'] }),
    Z('A detective finds a tape whose gaps shrink steadily along its length. What was the car doing?', ['Driving steadily', 'Braking', 'Speeding up'], 1, 'Shrinking gaps mean less distance in each beat: the car was slowing down.', { hint: 'Think of what a gap measures.' }),
  ],
  lesson: [
    ['p', 'A moving body leaves no trace. The ticker timer gives it one. A strip of paper tied to the trolley runs under a striker that beats fifty times a second, and time is written down as dots.'],
    ['p', 'From one dot to the next is $1/50 = 0.02$ s. Five gaps make a tenth of a second. Cut the tape every five gaps, stand the strips side by side, and you have made a bar chart of speed against time with nothing but scissors.'],
    ['fig', 'plot', 'Velocity against time for a steady acceleration.', { k: 'offset', x: 't', y: 'v', t: 'gradient = a', ty: 104 }],
    ['h', 'Velocity–time graphs'], ['p', 'The <b>gradient</b> is the acceleration. The <b>area</b> beneath the line is the displacement. Both facts are worth more marks than any others in this chapter.'],
    ['ex', 'A car slows evenly from 24 m s⁻¹ to rest in 6.0 s. Find its deceleration and the distance covered.', 'Gradient: $24 ÷ 6.0 = 4.0$ m s⁻². Area of the triangle: $\\frac{1}{2} × 6.0 × 24 = 72$ m.'],
    ['h', 'Motion sensors'], ['p', 'The modern sensor sends a click of ultrasound, waits for the echo, and works out the distance from the speed of sound. It does so fifty times a second. The idea is the same: position, stamped at a steady beat.'],
    ['tip', 'Count the <i>gaps</i>, not the dots. Six dots enclose five gaps.'],
    ['deep', 'The speed “at an instant” is what the average speed approaches as the interval shrinks to nothing. Newton and Leibniz invented the calculus to make that idea exact: $v = ds/dt$.'],
  ],
  exam: [
    ['A ticker timer makes 50 dots per second. How long do 10 gaps take?', 0.2, 's', '10 × 0.02 = 0.20 s.'],
    ['Ten gaps on a tape measure 16 cm. What was the average speed?', 0.8, 'm s⁻¹', '0.16 m ÷ 0.20 s = 0.80 m s⁻¹.'],
    ['The area under a velocity–time graph represents', ['acceleration', 'displacement', 'average speed'], 1, 'Velocity multiplied by time gives displacement.'],
    ['A cyclist accelerates evenly from 2 to 8 m s⁻¹ in 5.0 s. How far do they travel?', 25, 'm', 'Average speed 5 m s⁻¹ × 5.0 s = 25 m.'],
  ],
}),
make({
  id: 'graphmatch', ch: 2, name: 'Matching motion graphs', tag: 'Walk the shape of a line.',
  chalk: ['slope up = walking away', 'flat = standing still', 'slope down = coming back'],
  p: { x0: 0.4, v1: 0, v2: 0, v3: 0, goal: 'walk' }, T: 6, go: 'Walk it', view: { at: [0, 0, 0.3], w: 1.5, h: 0.72, el: 10 }, speeds: [1, 4],
  ctl: [S('x0', 'Start at', 'm', 0.2, 1.8, 0.1, 1), S('v1', '0 to 2 s', 'm s⁻¹', -0.5, 0.5, 0.1, 1), S('v2', '2 to 4 s', 'm s⁻¹', -0.5, 0.5, 0.1, 1), S('v3', '4 to 6 s', 'm s⁻¹', -0.5, 0.5, 0.1, 1)],
  read(b) { const g = GOALS[b.p.goal], v = [b.p.v1, b.p.v2, b.p.v3]; let e = 0; for (let i = 0; i <= 60; i++) { const d = posAt(b.p.x0, v, i / 10) - posAt(g.x0, g.v, i / 10); e += d * d; } const off = g.kind === 'v' ? Math.max(...v.map((q, i) => Math.abs(q - g.v[i]))) : Math.sqrt(e / 61); return { goal: b.p.goal, w: v.map(q => q.toFixed(1)).join(', '), off: round(off, 2) }; }, cols: [['w', 'velocities'], ['off', 'mismatch', 2]],
  scene(k, b) { const pan = k.panel([0.12, 0.2, 0.05], 1.05, 0.48, { px: 1000 }); k.box(1.5, 0.1, 0.008, 'felt', [0, -0.16, 0.004]); k.rbox(0.06, 0.06, 0.1, 'iron', [-0.72, -0.16, 0.05]); k.cyl(0.02, 0.01, 'brass', [-0.688, -0.16, 0.07], 'x'); const m = k.group(); k.cyl(0.016, 0.05, 'blue', [0, 0, 0.065], 'z', m); k.sph(0.016, 'putty', [0, 0, 0.108], m); const legs = [-1, 1].map(s => k.cyl(0.006, 0.045, 'walnut', [0, s * 0.008, 0.024], 'z', m));
    return () => { const g = GOALS[b.p.goal], v = [b.p.v1, b.p.v2, b.p.v3], T = b.running ? b.sim.time : b.s.fin ? 6 : 0, x = clamp(posAt(b.p.x0, v, T), 0, 2.2), sp = v[Math.min(2, Math.floor(T / 2))]; m.position.set(-0.69 + x * 0.66, -0.16, 0.008); legs.forEach((l, i) => l.rotation.y = b.running && sp ? Math.sin(T * 9) * (i ? 0.5 : -0.5) : 0);
      pan.draw([b.p.goal, Math.round(T * 20), v, b.p.x0].join(), (c, w, h) => { const vel = g.kind === 'v'; k.axes(c, w, h, 't / s', vel ? 'v / m s⁻¹' : 'distance from sensor / m'); const X = t => 60 + t / 6 * (w - 90), Y = y => vel ? (h - 46) / 2 + 10 - y / 0.55 * (h - 80) / 2 : h - 46 - y / 2.2 * (h - 80); if (vel) { c.strokeStyle = '#1f3650'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(60, Y(0)); c.lineTo(w - 20, Y(0)); c.stroke(); } [2, 4, 6].forEach(t => k.text(c, t, X(t), h - 18, 24)); (vel ? [-0.4, -0.2, 0, 0.2, 0.4] : [0.5, 1, 1.5, 2]).forEach(y => k.text(c, y, 34, Y(y) + 8, 24));
        const line = (x0, vv, end, col, wd) => { c.strokeStyle = col; c.lineWidth = wd; c.beginPath(); for (let t = 0; t <= end + 1e-6; t += 0.02) { const y = vel ? vv[Math.min(2, Math.floor(t / 2 + 1e-6))] : posAt(x0, vv, t); t ? c.lineTo(X(t), Y(y)) : c.moveTo(X(t), Y(y)); } c.stroke(); }; line(g.x0, g.v, 6, 'rgba(166,35,28,.45)', 12); if (T > 0) line(b.p.x0, v, T, '#1f5f8b', 5); }); }; },
  steps: [
    W('On a distance–time graph, how do you draw someone standing still?', ['No line at all', 'A horizontal line', 'A vertical line'], 1, 'Time keeps passing and the distance stays the same, so the line runs flat. A vertical line would mean being in many places at once.'),
    X('The red band is the target. It shows distance from the sensor. Choose where to start and how fast to walk in each two-second stage, then walk it. A minus sign means toward the sensor.', [{ x0: 0.4, v1: 0.3, v2: 0, v3: -0.2 }], r => r.goal === 'walk' && r.off <= 0.03, r => `You were ${r.off.toFixed(2)} m away on average. Find the gradient of each stage of the red band.`, 'You read three gradients and walked them.', { set: { goal: 'walk' }, reveal: true, hints: ['Read the height of the band at 0, 2, 4 and 6 s.', 'Velocity of a stage = change in distance ÷ 2 s.'] }),
    X('A new band. This walker comes toward the sensor first.', [{ x0: 1.4, v1: -0.4, v2: 0.1, v3: 0.4 }], r => r.goal === 'back' && r.off <= 0.03, r => `You were ${r.off.toFixed(2)} m away on average. Watch the signs.`, '', { set: { goal: 'back' }, hints: ['The band starts at 1.4 m.', 'Going down 0.8 m in 2 s is −0.4 m s⁻¹.'] }),
    X('This time the band is a <i>velocity</i>–time graph. Match it. The starting place does not matter. Why not?', [{ v1: 0.2, v2: 0.4, v3: -0.3 }], r => r.goal === 'speed' && r.off <= 0.01, r => 'Look again. Now the height of the band is the velocity itself.', 'A velocity–time graph says nothing about where you are, only how you move.', { set: { goal: 'speed' }, hint: 'Read the height of each stage. Do not take a gradient this time.' }),
    Q('In that last walk, what was the total displacement? Use the area under the graph, counting area below the axis as negative.', 's', 'm', () => 0.6, () => '0.2 × 2 + 0.4 × 2 − 0.3 × 2 = 0.6 m', '', { abs: 0.01, hints: ['Three rectangles, each 2 s wide.'] }),
  ],
  lesson: [
    ['p', 'A graph of motion is not a picture of the path. A hill-shaped line does not mean that anyone climbed a hill. Most lost marks in this subject come from forgetting that.'],
    ['h', 'Two graphs, two languages'], ['p', 'On a <b>distance–time</b> graph, the height tells where you are and the steepness tells your velocity.'], ['p', 'On a <b>velocity–time</b> graph, the height tells your velocity, the steepness tells your acceleration, and the area tells how far you have moved.'],
    ['fig', 'plot', 'Speeding up: on a distance–time graph the curve steepens.', { k: 'sq', x: 't', y: 's' }],
    ['ex', 'A walker is 0.5 m from a sensor and moves away at 0.4 m s⁻¹ for 3 s, then stops. Where are they?', '$0.5 + 0.4 × 3 = 1.7$ m away. The line slopes up and then runs flat at 1.7 m.'],
    ['tip', 'Before you answer any graph question, put your finger on the vertical axis and read its label aloud. Distance or velocity? The same shape means quite different things.'],
    ['tip', 'Negative velocity means moving backward. A line <i>below</i> the axis that slopes <i>up</i> toward it is a thing moving backward and slowing down.'],
    ['deep', 'Velocity is the derivative of position, and position is the integral of velocity. The gradient and the area are not two tricks to memorise. They are one idea, read in two directions.'],
  ],
  exam: [
    ['A distance–time graph rises from 2 m to 14 m between t = 1 s and t = 5 s. What is the speed?', 3, 'm s⁻¹', '12 ÷ 4 = 3.0 m s⁻¹.'],
    ['A straight line sloping downward on a velocity–time graph above the axis shows', ['moving backward', 'slowing down', 'standing still'], 1, 'The velocity is still positive but shrinking.'],
    ['The velocity is 6 m s⁻¹ for 4 s and then −2 m s⁻¹ for 5 s. What is the displacement?', 14, 'm', '24 − 10 = 14 m.'],
    ['Where two lines cross on a distance–time graph, the two objects have the same', ['speed', 'position', 'acceleration'], 1, 'They are at the same distance at the same time: they meet.'],
  ],
}),
make({
  id: 'horizontal', ch: 2, name: 'Horizontal projectiles', tag: 'One ball falls, one ball flies. Which lands first?',
  chalk: ['sideways: x = vt', 'downward: h = ½gt²', 'the two never interfere'],
  p: { v: 1.5, h: 0.5 }, secret: () => ({ cup: rnd(0.55, 0.8, 0.05) }), view: { at: [0.02, 0, 0.4], w: 1.6, h: 0.95, el: 10 }, go: 'Fire and drop', snd: 'spring', speeds: [0.1, 0.25, 1],
  ctl: [S('v', 'Launch speed', 'm s⁻¹', 0.4, 3, 0.05, 2), S('h', 'Height of the ledge', 'm', 0.2, 0.8, 0.05, 2)],
  xml: p => model(['a', 'b'].map((q, i) => `<body name="${q}" pos="0 ${i * 0.1 - 0.05} ${p.h + 0.015}"><freejoint/><geom type="sphere" size=".015" mass=".016" contype="0" conaffinity="0"/></body>`).join(''), { dt: 0.001 }),
  start(b) { b.sim.data.qvel[0] = b.p.v; }, tick(b) { for (const q of 'ab') if (!b.s[q] && b.sim.pos(q)[2] <= 0.015) { b.s[q] = [b.sim.time, b.sim.pos(q)[0]]; b.sound('sand', 0.6); } }, end: b => b.s.a && b.s.b,
  read: b => ({ v: b.p.v, h: b.p.h, t: n(b.s.a[0], 0.001, 3), R: n(b.s.a[1], 0.004, 3) }), cols: [['v', 'v / m s⁻¹', 2], ['h', 'h / m', 2], ['t', 't / s', 3], ['R', 'range / m', 3]],
  scene(k, b) { const x0 = -0.62, led = k.box(0.2, 0.22, 1, 'oak', [x0 - 0.1, 0, 0]), gun = k.cyl(0.02, 0.12, 'brass', [x0 - 0.07, -0.05, 0], 'x'); k.box(1.5, 0.24, 0.004, 'sand', [x0 + 0.77, 0, 0.002]); k.ruler(1.5, 0.03, [x0, -0.13, 0.016], 'x'); const B = ['red', 'blue'].map(c => k.sph(0.015, c)), gh = k.ghosts(0.013, 60, 0.3), cup = k.beaker([x0 + b.p.cup, -0.05, 0.004], 0.035, 0.07, '#c9a26d'); cup.fill(0.15); let at = 0;
    return { reset() { gh.clear(); at = 0; }, update() { k.stretch(led, b.p.h); led.position.z = b.p.h / 2; gun.position.z = b.p.h + 0.015; ['a', 'b'].forEach((q, i) => { const p = b.sim.pos(q); if (b.s[q]) { p[0] = b.s[q][1]; p[2] = 0.015; } B[i].position.set(x0 + p[0], p[1], p[2]); if (b.running && b.sim.time >= at && !b.s[q]) gh.add(x0 + p[0], p[1], p[2]); }); if (b.running && b.sim.time >= at) at = b.sim.time + 0.04; } }; },
  steps: [
    W('At the same instant the red ball is fired sideways and the blue ball is simply dropped. Which lands first?', ['The dropped ball', 'The fired ball', 'Both together'], 2, 'Gravity pulls both down in exactly the same way. Moving sideways does not hold a ball up, not even a bullet.'),
    D('Fire and drop. Slow the film and compare the heights at each flash.', [{}], { hint: 'Choose ¼ speed, then press the button.', reveal: true }),
    M('Keep the ledge at 0.50 m. Record the range for five launch speeds.', 'v', 5, [0.5, 1, 1.5, 2, 3].map(v => ({ v })), { gap: 0.3, where: r => r.h === 0.5, set: { h: 0.5 }, lock: ['h'], hint: 'Change the launch speed by about 0.5 m s⁻¹ each time.' }),
    F('Plot range against launch speed. Since x = vt, the gradient is the time of flight.', ['v / m s⁻¹', r => r.v], ['range / m', r => r.R], true, 's', { where: r => r.h === 0.5 }),
    Q('Calculate the time to fall 0.50 m from rest and see whether it agrees with your gradient.', 't', 's', () => Math.sqrt(1 / G), () => 't = √(2 × 0.50 ÷ 9.81) = 0.319 s', b => `Your graph gave ${b.fit.m.toFixed(3)} s. The ball in flight keeps the same time as the ball that merely falls.`, { hints: ['h = ½gt², so t = √(2h ÷ g).'] }),
    X(b => `The mouth of the tin is ${b.p.cup.toFixed(2)} m from the ledge. Leave the ledge at 0.40 m and choose the speed that drops the ball in.`, b => [{ v: round(Math.round(b.p.cup / Math.sqrt(0.8 / G) * 20) / 20, 2) }], (r, b) => r.h === 0.4 && Math.abs(r.R - b.p.cup) < 0.036, (r, b) => `It landed at ${r.R.toFixed(2)} m, ${r.R < b.p.cup ? 'short of' : 'beyond'} the tin.`, 'In the tin, first by arithmetic and then by experiment.', { set: { h: 0.4 }, lock: ['h'], hints: ['Find the time to fall 0.40 m.', 'Then v = distance ÷ time.'] }),
  ],
  lesson: [
    ['p', 'Throw a stone level from a cliff and drop another beside it. Common sense says that the thrown one stays up longer. Common sense is wrong, and the proof takes half a second.'],
    ['p', 'The secret is to treat the two directions as separate stories sharing one clock.'], ['eq', 'x = vt     h = \\frac{1}{2}gt^{2}'],
    ['p', '<b>Sideways</b> there is no force once the ball is free (we neglect air), so the velocity stays the same. <b>Downward</b> there is gravity, so it falls just as any dropped body does.'],
    ['fig', 'plot', 'The height of a level throw falls away as a parabola.', { k: 'hump', x: 'x', y: 'y' }],
    ['ex', 'A marble leaves a table 0.80 m high at 2.0 m s⁻¹. Where does it land?', 'Fall: $t = \\sqrt{2 × 0.80 ÷ 9.81} = 0.404$ s. Across: $x = 2.0 × 0.404 = 0.81$ m.'],
    ['tip', 'Make two columns, headed “horizontal” and “vertical”. List what you know in each. Find the time from one column and carry it to the other. Time is the only quantity that may cross.'],
    ['tip', 'The final speed needs both parts: $v = \\sqrt{v_{x}^{2} + v_{y}^{2}}$.'],
    ['deep', 'Fire the ball fast enough and the ground curves away beneath it as quickly as it falls. At 7.9 km s⁻¹ it never lands. That is an orbit. Newton drew this very picture, with a cannon on a mountain top.'],
  ],
  exam: [
    ['A ball rolls off a 1.25 m table. How long is it in the air?', Math.sqrt(2.5 / 9.81), 's', 't = √(2 × 1.25 ÷ 9.81) = 0.505 s.'],
    ['That ball left at 3.0 m s⁻¹. How far from the table does it land?', 3 * Math.sqrt(2.5 / 9.81), 'm', 'x = 3.0 × 0.505 = 1.51 m.'],
    ['If the launch speed is doubled, the time of flight', ['doubles', 'halves', 'stays the same'], 2, 'It depends only on the height.'],
    ['Without air, a crate dropped from a level-flying aeroplane lands', ['directly below the aeroplane', 'far behind it', 'far ahead of it'], 0, 'It keeps the aeroplane’s horizontal velocity all the way down.'],
  ],
}),
make({
  id: 'video', ch: 2, name: 'Video analysis of motion', tag: 'An unlabelled film. On which world was it shot?',
  chalk: ['one frame = 0.1 s', 'scale it with the metre rule', 'then measure anything'],
  p: { f: 0 }, secret: () => ({ world: pickOne(WN), vx: rnd(0.55, 0.85, 0.05) }), T: 0, go: 'Mark the ball', snd: 'tick', view: { at: [0, 0, 0.34], w: 1.15, h: 0.74, el: 6 },
  ctl: [S('f', 'Frame', '', 0, 14, 1)], init(b) { const k = b.p.world; b.s.g = WORLD[k]; b.s.dt = { Earth: 0.04, Mars: 0.06, 'the Moon': 0.1 }[k]; b.s.t = b.p.f * b.s.dt; },
  read(b) { const t = b.s.t; return { f: b.p.f, t: round(t, 2), x: n(b.p.vx * t, 0.004, 2), y: n(0.5 * b.s.g * t * t, 0.005, 3) }; }, cols: [['f', 'frame', 0], ['t', 't / s', 2], ['x', 'across / m', 2], ['y', 'fallen / m', 3]],
  scene(k, b) { const pan = k.panel([0, 0.05, 0.02], 1.0, 0.62, { px: 1000, frame: 'black' });
    return () => pan.draw(`${b.p.f}|${b.rows.length}`, (c, w, h) => { const s = 300, X = x => 110 + x * s, Y = y => 60 + y * s, t = b.s.t, y = 0.5 * b.s.g * t * t; c.fillStyle = '#3b3a36'; c.fillRect(0, 0, w, h); c.fillStyle = '#57544c'; c.fillRect(0, Y(1.62), w, h); c.fillStyle = 'rgba(255,255,255,.03)'; for (let i = 0; i < 70; i++) c.fillRect((i * 137 + b.p.f * 71) % w, (i * 91 + b.p.f * 37) % h, 2, 14);
      c.strokeStyle = 'rgba(240,230,200,.16)'; c.lineWidth = 1; for (let i = 0; i <= 16; i++) { c.beginPath(); c.moveTo(X(0), Y(i / 10)); c.lineTo(w - 20, Y(i / 10)); c.stroke(); } c.fillStyle = '#e9d6a0'; c.fillRect(40, Y(0), 16, s); for (let i = 0; i <= 10; i++) { c.fillStyle = '#2a1a0e'; c.fillRect(40, Y(i / 10) - 1, i % 5 ? 8 : 16, 2); } k.text(c, '1 m', 48, Y(1) + 30, 24, '#e9d6a0');
      for (const r of b.rows) { c.strokeStyle = '#ffb05a'; c.lineWidth = 3; c.beginPath(); c.moveTo(X(r.x) - 7, Y(r.y)); c.lineTo(X(r.x) + 7, Y(r.y)); c.moveTo(X(r.x), Y(r.y) - 7); c.lineTo(X(r.x), Y(r.y) + 7); c.stroke(); } if (y < 1.62) { c.fillStyle = '#efe6d2'; c.beginPath(); c.arc(X(b.p.vx * t), Y(y), 13, 0, 7); c.fill(); } k.text(c, `frame ${b.p.f}`, w - 30, 44, 30, '#efe6d2', 'right'); k.text(c, `t = ${t.toFixed(2)} s`, w - 30, 80, 26, '#c9bfa6', 'right'); }); },
  steps: [
    W('The film shows a ball thrown level. Its shadow on the ground moves', ['steadily', 'faster and faster', 'slower and slower'], 0, 'Seen from above, the ball has no force acting along its path. Its shadow covers equal distances in equal times.'),
    M('Step through the film and mark the ball in seven frames. Spread them from the first few frames to the last.', 'f', 7, [2, 4, 6, 8, 10, 12, 14].map(f => ({ f })), { also: b => b.rows.some(r => r.f >= 12), hint: 'Move the frame slider and press “Mark the ball”. Include frame 12 or later.' }),
    F('First the sideways motion. Plot the distance across against time.', ['t / s', r => r.t], ['across / m', r => r.x], true, 'm s⁻¹', { reveal: true, say: 'A straight line. The sideways velocity never changed.' }),
    F('Now the fall. Plot the distance fallen against t².', ['t² / s²', r => r.t ** 2], ['fallen / m', r => r.y], true, 'm s⁻²'),
    Q('The fall obeys y = ½gt². What is g on this world?', 'g', 'm s⁻²', b => 2 * b.fit.m, b => `g = 2 × ${b.fit.m.toFixed(3)} = ${(2 * b.fit.m).toFixed(2)} m s⁻²`, '', { truth: b => WORLD[b.p.world], tt: b => 0.03 * WORLD[b.p.world] }),
    Z('Where was the film shot? Earth has g = 9.81, Mars 3.71 and the Moon 1.62 m s⁻².', WN, b => WN.indexOf(b.p.world), b => `It was ${b.p.world}. Sharp-eyed students have used just this method to check whether film scenes set in space were made on Earth.`, { hint: 'Compare your g with the three.' }),
  ],
  lesson: [
    ['p', 'In 1878 Eadweard Muybridge set a row of cameras beside a racetrack and proved that a galloping horse lifts all four hooves at once. A film is a clock and a ruler in one. Every frame is stamped with its time by the steady beat of the camera.'],
    ['h', 'The method'], ['p', '<b>Scale.</b> Something of known length must lie in the picture at the same distance as the moving object. <b>Origin.</b> Choose a zero and stick to it. <b>Track.</b> Mark the same point of the object in each frame. <b>Analyse.</b> Separate the horizontal from the vertical and graph each against time.'],
    ['fig', 'plot', 'Fallen distance against time, before straightening.', { k: 'sq', x: 't', y: 'y', t: 'y = ½gt²', ty: 104 }],
    ['ex', 'In a film at 25 frames per second a ball falls 0.31 m from rest in 10 frames. Is this the Earth?', '$t = 10 ÷ 25 = 0.40$ s. $g = 2 × 0.31 ÷ 0.16 = 3.9$ m s⁻². More like Mars.'],
    ['tip', 'Sources of error to quote: <b>parallax</b>, if the object is nearer to the camera than the scale; <b>motion blur</b>; and the difficulty of clicking on the same point each time.'],
    ['deep', 'Your eye does this too. The brain infers the distance and size of a thrown ball partly from how fast it seems to accelerate, assuming 1 g. Astronauts misjudged catches for days after reaching orbit.'],
  ],
  exam: [
    ['A camera runs at 30 frames per second. How long is it between frame 12 and frame 27?', 0.5, 's', '15 ÷ 30 = 0.50 s.'],
    ['On screen a metre rule is 250 pixels long. A car moves 75 pixels in 0.10 s. What is its speed?', 3, 'm s⁻¹', '75 ÷ 250 = 0.30 m, and 0.30 ÷ 0.10 = 3.0 m s⁻¹.'],
    ['If the scale rule is placed behind the plane of the motion, further from the camera, the measured distances will be', ['too large', 'too small', 'correct'], 0, 'The far rule looks small, so each pixel is taken to be worth more metres than it should be.'],
    ['Fallen distance is plotted against t² and has gradient 4.9 m s⁻². What is g?', 9.8, 'm s⁻²', 'g = 2 × 4.9 = 9.8 m s⁻².'],
  ],
}),
make({
  id: 'relative', ch: 2, name: 'Relative velocity', tag: 'Row across a river that has other ideas.',
  chalk: ['v(ground) = v(boat) + v(river)', 'add them head to tail', 'aim upstream: sin θ = u / v'],
  p: { th: 0 }, secret: () => ({ u: pickOne([0.12, 0.16, 0.2, 0.24]) }), view: { at: [0, 0, 0.02], w: 1.55, h: 0.75, el: 52, az: 0 }, go: 'Cast off', snd: 'slide',
  ctl: [S('th', 'Aim upstream of straight across', '°', -40, 60, 1)], T: b => 0.6 / (0.4 * Math.cos(b.p.th * rad)),
  read(b) { const t = b.sim.time, dr = (b.p.u - 0.4 * Math.sin(b.p.th * rad)) * t; return { th: b.p.th, t: n(t, 0.01, 2), dr: n(dr, 0.004, 3) }; }, cols: [['th', 'aim / °', 0], ['t', 't / s', 2], ['dr', 'downstream / m', 3]],
  scene(k, b) { k.box(1.9, 0.6, 0.004, 'water', [0, 0.02, 0.003]); k.box(1.9, 0.07, 0.03, 'green', [0, -0.315, 0.012]); k.box(1.9, 0.07, 0.03, 'green', [0, 0.355, 0.012]); k.box(0.05, 0.06, 0.012, 'oak', [-0.2, -0.29, 0.03]); k.box(0.05, 0.06, 0.012, 'red', [-0.2, 0.33, 0.03]); k.ruler(0.9, 0.03, [-0.2, 0.30, 0.03], 'x'); const boat = k.group(); k.rbox(0.055, 0.1, 0.022, 'walnut', [0, 0, 0.012], boat); k.sph(0.013, 'red', [0, -0.01, 0.034], boat); k.box(0.02, 0.03, 0.02, 'walnut', [0, 0.058, 0.012], boat).rotation.z = Math.PI / 4; const fl = Array.from({ length: 26 }, (_, i) => k.box(0.05, 0.004, 0.001, 'white', [0, -0.24 + (i % 13) * 0.043, 0.0062])), tr = k.ghosts(0.004, 120, 0.8); const a = k.arrow('#2b4fc2', 0.004), c = k.arrow('#ffffff', 0.004), r = k.arrow('#c22a18', 0.005); let t = 0;
    return { reset() { tr.clear(); }, update(dt = 0) { t += dt; const T = b.sim.time, th = b.p.th * rad, vx = b.p.u - 0.4 * Math.sin(th), vy = 0.4 * Math.cos(th), x = -0.2 + vx * T, y = -0.28 + vy * T; boat.position.set(x, y, 0.005); boat.rotation.z = th; if (b.running) tr.add(x, y, 0.008); fl.forEach((f, i) => f.position.x = ((i * 0.37 + t * b.p.u) % 1.9) - 0.95); const z = 0.06; a.set([x, y, z], [-0.32 * Math.sin(th), 0.32 * Math.cos(th), 0]); c.set([x - 0.32 * Math.sin(th), y + 0.32 * Math.cos(th), z], [b.p.u * 0.8, 0, 0]); r.set([x, y, z], [vx * 0.8, vy * 0.8, 0]); } }; },
  steps: [
    W('The boat makes 0.40 m s⁻¹ through the water. To cross in the <i>shortest time</i>, where should you point it?', ['Upstream', 'Straight across', 'Downstream'], 1, 'Only the part of the velocity that points across the river helps you across. Pointing straight over puts all of it to work, though you land downstream.'),
    M('Cross the river five times with different headings. Blue is the boat’s velocity through the water, white is the current, and red is the sum.', 'th', 5, [-20, 0, 15, 30, 50].map(th => ({ th })), { gap: 8, hint: 'Try pointing downstream (negative), straight across, and upstream.', reveal: true, also: b => b.rows.some(r => Math.abs(r.th) < 1) , say: 'Look down the column of times. The smallest belongs to 0°.' }),
    Q('Use your crossing at 0°. How fast is the current?', 'u', 'm s⁻¹', b => { const r = last(b, q => q.th === 0); return r.dr / r.t; }, b => { const r = last(b, q => q.th === 0); return `u = ${r.dr.toFixed(3)} ÷ ${r.t.toFixed(2)} = ${(r.dr / r.t).toFixed(3)} m s⁻¹`; }, 'With the boat pointed straight across, only the current carries it sideways.', { truth: b => b.p.u, tt: 0.012, hints: ['Speed = distance downstream ÷ time of crossing.'] }),
    X('Now land exactly at the red jetty, directly opposite.', b => [{ th: Math.round(Math.asin(b.p.u / 0.4) / rad) }], r => Math.abs(r.dr) <= 0.014, r => `You landed ${Math.abs(r.dr * 100).toFixed(1)} cm ${r.dr > 0 ? 'downstream' : 'upstream'}.`, 'The upstream part of your velocity has cancelled the current exactly.', { hints: ['You need 0.40 × sin θ to equal the speed of the current.'] }),
    Q('On that last crossing, how fast did you move over the ground?', 'v', 'm s⁻¹', b => 0.6 / last(b).t, b => `v = 0.60 m ÷ ${last(b).t.toFixed(2)} s = ${(0.6 / last(b).t).toFixed(3)} m s⁻¹`, 'By Pythagoras this is √(0.40² − u²). Going straight over a moving river costs you speed.', { hints: ['The river is 0.60 m wide.'] }),
  ],
  lesson: [
    ['p', 'You sit still in a train and also move at 200 kilometres an hour. Both are true. Velocity is always velocity <i>relative to something</i>, and we should say to what.'],
    ['eq', 'v_{\\t{boat, ground}} = v_{\\t{boat, water}} + v_{\\t{water, ground}}'], ['p', 'These are <b>vectors</b>, so they are added as arrows, head to tail. If they lie along the same line you simply add or subtract. If they are at right angles, use Pythagoras.'],
    ['fig', 'force3', 'Arrows placed head to tail. The closing side is the sum.', {}],
    ['ex', 'A swimmer heads straight across at 1.2 m s⁻¹ in a river flowing at 0.5 m s⁻¹. What is the resultant velocity?', '$v = \\sqrt{1.2^{2} + 0.5^{2}} = 1.3$ m s⁻¹, at $\\t{tan}^{−1}(0.5/1.2) = 23°$ downstream.'],
    ['p', 'The two motions are independent. The current can sweep you sideways but cannot hurry or delay the crossing, exactly as gravity could not change the sideways motion of a projectile.'],
    ['tip', 'For two cars approaching head-on at 30 and 25 m s⁻¹ the relative speed is 55 m s⁻¹. If one is overtaking the other it is only 5 m s⁻¹.'],
    ['deep', 'Simple addition fails near the speed of light. Einstein’s rule is $w = (u + v)/(1 + uv/c^{2})$. Add half the speed of light to half the speed of light and you get only 0.8 of it.'],
  ],
  exam: [
    ['An aeroplane flies at 240 km h⁻¹ due north through air that moves east at 70 km h⁻¹. What is its ground speed?', 250, 'km h⁻¹', '√(240² + 70²) = 250 km h⁻¹.'],
    ['Two trains approach each other at 40 m s⁻¹ and 35 m s⁻¹. What is the relative speed?', 75, 'm s⁻¹', '40 + 35 = 75 m s⁻¹.'],
    ['A boat always points straight across. If the current doubles, the time to cross', ['doubles', 'is unchanged', 'halves'], 1, 'The current has no component across the river.'],
    ['Rain falls vertically at 8 m s⁻¹ and you cycle at 6 m s⁻¹. How fast does the rain strike you?', 10, 'm s⁻¹', '√(8² + 6²) = 10 m s⁻¹, slanting toward you.'],
  ],
}),
make({
  id: 'displacement', ch: 2, name: 'Adding displacements', tag: 'A treasure map, a compass and Pythagoras.',
  chalk: ['x = d cos θ', 'y = d sin θ', 'R = √(x² + y²)'],
  p: { len: 30, dir: 0 }, speeds: [1, 4], view: { at: [0, 0, 0], w: 1.25, h: 0.85, el: 58, az: 0 }, dt: 0.01,
  ctl: [S('len', 'Length of the leg', 'm', 0, 100, 1), S('dir', 'Direction, from east', '°', 0, 359, 1)], cols: [['len', 'leg / m', 0], ['dir', 'direction / °', 0], ['x', 'east / m', 1], ['y', 'north / m', 1]],
  acts: [{ id: 'go', label: 'Walk this leg', run(b) { const P = b.flags.path ||= [[0, 0]]; b.rebuild(); b.s.from = P.at(-1); b.running = true; b.sound('click'); } }, { id: 'home', label: 'Back to camp', quiet: true, run(b) { b.flags.path = [[0, 0]]; b.rebuild(); } }],
  T: 1.2, read(b) { const [x, y] = b.s.from, r = [x + b.p.len * Math.cos(b.p.dir * rad), y + b.p.len * Math.sin(b.p.dir * rad)]; b.flags.path.push(r); return { len: b.p.len, dir: b.p.dir, x: round(r[0], 1) + 0, y: round(r[1], 1) + 0 }; },
  scene(k, b) { const s = 1 / 170, pan = k.panel([0, 0.02, 0.006], 1.2, 0.8, { flat: true, px: 1200 }), man = k.group(); k.cyl(0.012, 0.04, 'red', [0, 0, 0.022], 'z', man); k.sph(0.012, 'putty', [0, 0, 0.052], man); const O0 = [-0.12, -0.24];
    return () => { const P = b.flags.path || [[0, 0]], f = b.running && b.s.from ? Math.min(1, b.sim.time / 1.2) : 0, q = P.at(-1), at = f ? [q[0] + f * b.p.len * Math.cos(b.p.dir * rad), q[1] + f * b.p.len * Math.sin(b.p.dir * rad)] : q; man.position.set(O0[0] + at[0] * s, O0[1] + at[1] * s, 0.01);
      pan.draw(P.length + '|' + f + '|' + b.p.len + '|' + b.p.dir + b.flags.dig, (c, w, h) => { c.fillStyle = '#e8d6a8'; c.fillRect(0, 0, w, h); const X = x => w / 2 + (O0[0] + x * s) * 1000, Y = y => h / 2 - (O0[1] - 0.02 + y * s) * 1000; c.strokeStyle = 'rgba(120,80,40,.25)'; c.lineWidth = 1; for (let i = -80; i <= 120; i += 10) { c.beginPath(); c.moveTo(X(i), 0); c.lineTo(X(i), h); c.moveTo(0, Y(i)); c.lineTo(w, Y(i)); c.stroke(); } c.strokeStyle = 'rgba(120,80,40,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(X(-80), Y(0)); c.lineTo(X(120), Y(0)); c.moveTo(X(0), Y(-24)); c.lineTo(X(0), Y(105)); c.stroke(); for (let i = -80; i <= 100; i += 20) if (i) { k.text(c, i, X(i), Y(0) + 26, 22, '#6a4f35'); if (i > 0 && i < 100) k.text(c, i, X(0) - 22, Y(i) + 8, 22, '#6a4f35'); } k.text(c, 'east / m', X(112), Y(0) - 12, 24, '#6a4f35', 'center', 'italic'); k.text(c, 'north / m', X(0) + 56, Y(100), 24, '#6a4f35', 'center', 'italic'); k.text(c, 'camp', X(0) - 38, Y(0) - 10, 24, '#6a4f35');
        c.lineCap = 'round'; const seg = (a, e, col, wd, dash = []) => { c.setLineDash(dash); c.strokeStyle = col; c.lineWidth = wd; c.beginPath(); c.moveTo(X(a[0]), Y(a[1])); c.lineTo(X(e[0]), Y(e[1])); c.stroke(); c.setLineDash([]); }; for (let i = 1; i < P.length; i++) seg(P[i - 1], P[i], '#1f5f8b', 6); if (P.length > 2) seg(P[0], P.at(-1), '#a6231c', 5, [14, 12]); if (!b.running) seg(q, [q[0] + b.p.len * Math.cos(b.p.dir * rad), q[1] + b.p.len * Math.sin(b.p.dir * rad)], 'rgba(31,95,139,.35)', 4, [4, 12]); if (b.flags.dig) { c.strokeStyle = '#a6231c'; c.lineWidth = 9; const x = X(26.96), y = Y(73.3); c.beginPath(); c.moveTo(x - 15, y - 15); c.lineTo(x + 15, y + 15); c.moveTo(x + 15, y - 15); c.lineTo(x - 15, y + 15); c.stroke(); } }); }; },
  steps: [
    W('You walk 30 m east and then 40 m north. How far are you from camp?', ['70 m', '50 m', '10 m'], 1, 'You have walked 70 m, but the straight line home is the third side of a right-angled triangle: √(30² + 40²) = 50 m.'),
    D('From camp, walk 30 m east, which is direction 0°.', [{ len: 30, dir: 0 }], { enter: b => { b.flags.path = [[0, 0]]; delete b.flags.dig; }, set: { len: 30, dir: 0 }, done: b => { const r = b.rows.at(-1); return b.rows.length > b.flags.mark && Math.hypot(r.x - 30, r.y) < 1; }, hint: 'Set 30 m and 0°, then press “Walk this leg”. If you go astray, return to camp.' }),
    D('Now 40 m north, which is direction 90°. The dashed red line is your displacement from camp.', [{ len: 40, dir: 90 }], { done: b => { const r = b.rows.at(-1); return b.rows.length > b.flags.mark && Math.hypot(r.x - 30, r.y - 40) < 1; }, hint: 'You should end at 30 m east, 40 m north. If not, go back to camp and walk both legs.', reveal: true }),
    Q('In what direction does the displacement point, measured from east?', 'θ', '°', () => Math.atan2(40, 30) / rad, () => 'tan θ = 40 ÷ 30, so θ = 53.1°', '', { abs: 0.6, hints: ['tan θ = north ÷ east.'] }),
    Q('An old clue reads: “From camp go 60 m at 30°, then 50 m at 120°, and dig.” How far <i>north</i> of camp is the treasure?', 'y', 'm', () => 60 * Math.sin(30 * rad) + 50 * Math.sin(120 * rad), () => '60 sin 30° + 50 sin 120° = 30.0 + 43.3 = 73.3 m', 'The eastward part is 60 cos 30° + 50 cos 120° = 52.0 − 25.0 = 27.0 m.', { hints: ['The north part of each leg is d sin θ. Add the two.'] }),
    X('Rivals are close. Go straight from camp to the treasure in <i>one</i> leg.', [{ _act: 'home' }, { len: 78, dir: 70 }], (r, b) => b.flags.path?.length === 2 && Math.hypot(r.x - 26.96, r.y - 73.3) < 3, (r, b) => b.flags.path.length > 2 ? 'Return to camp first. It must be a single leg.' : `You are ${Math.hypot(r.x - 26.96, r.y - 73.3).toFixed(0)} m from the treasure.`, 'Two displacements have become one. That single arrow is their vector sum.', { enter: b => { b.flags.path = [[0, 0]]; b.flags.dig = 1; b.rebuild(); }, hints: ['Length: √(27.0² + 73.3²).', 'Direction: tan θ = 73.3 ÷ 27.0.'] }),
  ],
  lesson: [
    ['p', '<b>Distance</b> is how far your feet have gone. <b>Displacement</b> is how far, and in which direction, you are from where you began. Walk round the block and your distance is 400 m. Your displacement is nothing at all.'],
    ['p', 'Quantities with size alone are <b>scalars</b>: distance, speed, mass, time, energy. Quantities with size and direction are <b>vectors</b>: displacement, velocity, acceleration, force, momentum.'],
    ['h', 'Adding arrows'], ['p', 'Draw the first arrow. Start the second at its tip. The sum runs from the first tail to the last tip, and it makes no difference which arrow you draw first.'],
    ['fig', 'force3', 'Head to tail, then close the triangle.', {}],
    ['h', 'By components'], ['eq', 'x = d \\t{cos }θ     y = d \\t{sin }θ'], ['p', 'Split each arrow into an eastward and a northward part. Add the parts separately. Put them back together with Pythagoras and the tangent.'], ['eq', 'R = \\sqrt{x^{2} + y^{2}}     \\t{tan }θ = \\frac{y}{x}'],
    ['ex', 'Walk 8.0 m east and 6.0 m south. What is the displacement?', '$R = \\sqrt{64 + 36} = 10$ m, at $\\t{tan}^{−1}(6/8) = 37°$ south of east.'],
    ['tip', 'An answer for a vector needs <b>two</b> things: a size and a direction. Giving only the size loses a mark every time.'],
    ['deep', 'Anything that adds like an arrow <i>is</i> a vector. Not everything with a size and a direction does. Turn a book 90° about one axis, then 90° about another. Swap the order and it ends up differently.'],
  ],
  exam: [
    ['You walk 5.0 m north and then 12 m east. What is the size of your displacement?', 13, 'm', '√(25 + 144) = 13 m.'],
    ['Which of these is a vector?', ['Mass', 'Speed', 'Displacement', 'Energy'], 2, 'It has a direction as well as a size.'],
    ['What is the horizontal component of a 20 m displacement at 60° to the horizontal?', 10, 'm', '20 cos 60° = 10 m.'],
    ['Two displacements of 3 m and 4 m are added. Which resultant is impossible?', ['1 m', '5 m', '7 m', '8 m'], 3, 'The most is 3 + 4 = 7 m, when they point the same way.'],
  ],
}),
];
