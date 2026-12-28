import { R, round, jitter, lineFit } from '../chem.js';
export const T0 = 293.15, GAMMA = 1.4;
const TARGET = 240, uncovered = r => !r.hid;
// P in kPa and V in mL, so PV is in millijoules
export const pressure = b => b.p.n * R * b.s.T / (b.s.V + b.p.dead) * 1000;
const kelvinOff = b => Math.abs(b.s.T - T0);

export default {
  id: 'boyle', chapter: 7, name: 'Boyle’s law',
  tagline: 'Squeeze a trapped breath of air and feel it push back.',
  params: { V: 30, cover: 0 }, secret: () => ({ dead: round(0.8 + Math.random() * 0.7, 2), n: (99.5 + Math.random() * 4) * 31 / (R * T0) / 1000 }),
  view: { at: [0.01, 0, 0.11], w: 0.68, h: 0.3, az: 0, el: 11 },
  chalk: ['At a fixed temperature', 'P × V = constant', 'P₁V₁ = P₂V₂'],
  speeds: [1, 3],
  ready(b) { b.s = { run: true, t: 0, V: b.p.V, T: T0 }; },
  tick(b, dt) {
    const s = b.s, dv = Math.max(-60 * dt, Math.min(60 * dt, b.p.V - s.V)); s.V += dv;
    // Squeezing does work on the gas and warms it; the glass then draws the heat away
    s.T += -(GAMMA - 1) * s.T * dv / (s.V + b.p.dead) * 0.45 - (s.T - T0) / 1.1 * dt;
  },
  controls: [{ id: 'V', label: 'Volume on the scale', unit: 'mL', min: 10, max: 60, step: 0.1, d: 1 }],
  actions: [{ id: 'read', label: b => b.p.cover ? 'Uncover the gauge' : 'Record the reading', run(b) {
    if (Math.abs(b.s.V - b.p.V) > 0.02 || kelvinOff(b) > 0.5) return b.tell(b.s.T > T0 ? 'The gas is still warm from being squeezed, so its pressure is too high. Wait for the gauge to settle.' : 'The gas is still cold from expanding, so its pressure is too low. Wait for the gauge to settle.');
    const P = round(pressure(b) + jitter(0.12), 1); b.record({ V: b.p.V, P, PV: round(P * b.p.V, 0), hid: b.p.cover }); } }],
  columns: [['V', 'V / mL', 1], ['P', 'P / kPa', 1], ['PV', 'P × V', 0]],

  steps: [
    { k: 'predict', t: 'Air is sealed in a syringe joined to a pressure gauge. You push the plunger until the air fills <b>half</b> its first volume, and keep the temperature the same. What happens to the pressure?', opts: ['It halves', 'It stays the same', 'It doubles', 'It becomes four times as great'], a: 2,
      why: 'The same molecules in half the room strike each patch of wall twice as often. Twice the hits, twice the pressure.' },
    { k: 'measure', t: 'Move the plunger with the slider, or drag it on the bench. Wait for the gauge to settle, then record. Take six different volumes between 10 and 60 mL.', of: 'V', n: 6, gap: 3.5, where: uncovered, focus: b => [0.02 + b.s.V / 60 * 0.15 + 0.17, 0, 0.17], hint: 'Try volumes near 10, 15, 20, 30, 40 and 60 mL. Watch the gauge drift just after a quick push.', reveal: true,
      say: 'Did you see the pressure overshoot after a fast push, then sink back? Squeezing warms a gas, as anyone who has pumped a bicycle tyre knows. Boyle’s law only holds once it has cooled.' },
    { k: 'plot', t: 'Here is pressure against volume. Which statement fits the curve?', where: uncovered, x: { f: r => r.V, label: 'V / mL' }, y: { f: r => r.P, label: 'P / kPa' }, opts: ['P falls by the same amount for every extra mL', 'P multiplied by V stays nearly constant', 'P divided by V stays nearly constant'], a: 1, hint: 'Look down the last column of your notebook.', why: 'P × V hardly changes. That is <b>inverse proportion</b>, and the curve is called a hyperbola.',
      curve: (b, pts) => { const f = lineFit(pts.map(([v, p]) => [1 / p, v])); return v => f.m / (v - f.c); } },
    { k: 'fit', t: 'Straighten the curve. Plot V against 1/P and the points should fall on a line. It need not pass through the origin, so set both ends of the ruler.', where: uncovered, x: { f: r => 1000 / r.P, label: '1/P  (MPa⁻¹)' }, y: { f: r => r.V, label: 'V / mL' }, origin: false, gunit: 'J' },
    { k: 'calc', t: 'For any gas PV = nRT, so your gradient is nRT, already in joules. With R = 8.314 J K⁻¹ mol⁻¹ and T = 293 K, how much gas is in the syringe?', unit: '× 10⁻³ mol', sym: 'n', ans: b => b.fit.m / (R * 293) * 1000, tol: 0.015, hints: ['n = gradient ÷ (R × T).', '8.314 × 293 = 2436. Multiply your answer by 1000 to put it in units of 10⁻³ mol.'], work: b => `n = ${b.fit.m.toFixed(3)} ÷ (8.314 × 293) = ${(b.fit.m / (R * 293) * 1000).toFixed(3)} × 10⁻³ mol`, say: b => `That is about ${(b.fit.m / (R * 293) * 6.022e23 / 1e20).toFixed(1)} × 10²⁰ molecules, counted with a syringe.` },
    { k: 'choose', t: 'Your line meets the V axis a little <b>below</b> zero. What is the graph telling you?', opts: ['Boyle’s law is wrong for air', 'Some gas leaked out', 'A little gas sits in the tubing, where the scale does not count it'], a: 2, hint: 'The gas has slightly more room than the syringe says, by the same amount every time.', why: b => `The tube to the gauge holds ${b.p.dead.toFixed(1)} mL that you never read on the scale. The true law is P(V + ${b.p.dead.toFixed(1)}) = constant. A graph exposes a systematic error that no table would show you.` },
    { k: 'challenge', t: `The gauge is now covered. Use your line to set the volume that makes the pressure exactly <b>${TARGET} kPa</b>, then uncover it. You must be within 6 kPa.`, set: { cover: 1, V: 30 }, hints: ['Your line says V = gradient × (1000 ÷ P) + intercept.', b => `1000 ÷ ${TARGET} = ${(1000 / TARGET).toFixed(3)}. Your gradient is ${b.fit.m.toFixed(2)} and your intercept is ${b.fit.c.toFixed(2)}.`], done: b => b.rows.slice(b.flags.mark).some(r => r.hid && Math.abs(r.P - TARGET) <= 6), miss: b => { const r = b.rows.at(-1); return `The gauge read ${r.P.toFixed(1)} kPa. That is too ${r.P > TARGET ? 'high, so give the gas more room' : 'low, so squeeze it further'}.`; }, say: b => `${b.rows.at(-1).P.toFixed(1)} kPa, set blind. Divers trust this law with their lives: a breath held at 14 m would swell to 2.4 times its volume at the surface.` },
  ],

  scene(k, b) {
    const SX = -0.02, Z = 0.13, LEN = 0.16, sy = k.syringe([SX, 0, Z], { max: 60, len: LEN, every: 10, n: 60 });
    const st = k.stand([SX + 0.05, 0.08, 0], 0.2); k.clamp(st, Z, 0.14, 0.013); const s2 = k.stand([SX + 0.14, 0.08, 0], 0.2); k.clamp(s2, Z, 0.14, 0.013);
    const m = k.meter([-0.22, 0.02, 0], 0.22, 0.12); k.clear(k.put(new k.THREE.TubeGeometry(new k.THREE.CatmullRomCurve3([[SX - 0.02, 0, Z], [-0.07, 0, Z + 0.004], [-0.1, 0, Z + 0.03], [-0.16, 0.02, Z + 0.035], [-0.18, 0.02, Z - 0.012]].map(p => new k.THREE.Vector3(...p))), 50, 0.0034, 10), 'clear'), 3);
    const cloth = k.rbox(0.235, 0.09, 0.135, 'felt', [-0.22, 0.02, 0.068]);
    const N = 90, dots = k.mark(new k.THREE.InstancedMesh(new k.THREE.SphereGeometry(0.0012, 8, 6), new k.THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), N)); k.rig.add(dots); dots.frustumCulled = false; dots.renderOrder = 2;
    const rr = sy.r * 0.88, P = Array.from({ length: N }, () => { const a = Math.random() * 6.283, q = Math.sqrt(Math.random()) * rr, v = new k.THREE.Vector3().randomDirection(); return { x: Math.random(), y: Math.cos(a) * q, z: Math.sin(a) * q, v }; }), mm = new k.THREE.Matrix4(), cold = new k.THREE.Color('#9fd0ff'), mid = new k.THREE.Color('#ffe9b0'), hot = new k.THREE.Color('#ff6a3a'), c = new k.THREE.Color();
    const grip = k.group(); k.drag(grip, p => { const v = Math.min(60, Math.max(10, (p[0] - SX - LEN - 0.037) / LEN * 60)); b.set('V', Math.round(v * 10) / 10); }, 0.035);
    k.label('Drag\nthe plunger', [0.27, -0.12, 0.018], 0.07, 0.034);
    let seen = null;
    return { update(dt) {
      const s = b.s; sy.set(s.V); grip.position.set(SX + LEN + 0.037 + s.V / 60 * LEN, 0, Z); cloth.visible = !!b.p.cover; const p = pressure(b); seen = seen === null ? p : seen + (p - seen) * Math.min(1, dt * 10); m.set(b.p.cover ? '––' : seen.toFixed(1), 'kPa');
      const L = s.V / 60 * LEN, sp = 0.16 * Math.sqrt(s.T / T0);
      P.forEach((q, i) => { q.x += q.v.x * sp * dt / L; q.y += q.v.y * sp * dt; q.z += q.v.z * sp * dt; if (q.x < 0 || q.x > 1) { q.v.x *= -1; q.x = Math.min(1, Math.max(0, q.x)); } const d = Math.hypot(q.y, q.z); if (d > rr) { const ny = q.y / d, nz = q.z / d, u = q.v.y * ny + q.v.z * nz; if (u > 0) { q.v.y -= 2 * u * ny; q.v.z -= 2 * u * nz; } q.y = ny * rr; q.z = nz * rr; } dots.setMatrixAt(i, mm.makeTranslation(SX + 0.001 + q.x * L, q.y, Z + q.z)); }); dots.instanceMatrix.needsUpdate = true;
      const h = (s.T - T0) / 12; c.copy(mid).lerp(h > 0 ? hot : cold, Math.min(1, Math.abs(h))); dots.material.color.copy(c);
    } };
  },
};
