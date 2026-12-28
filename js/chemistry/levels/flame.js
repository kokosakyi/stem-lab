import { FLAMES, cobalt, wave, pickOne, photonEnergy } from '../chem.js';
const SALTS = ['Li', 'Na', 'K', 'Ca', 'Sr', 'Ba', 'Cu'], HIDE = ['Li', 'K', 'Ba'], MYST = ['Sr', 'Ba', 'Cu', 'Li'];
const TAKE = 1.4, BURN = 5, CLEAN = 3.4;
const sample = b => { const x = b.p.salt; return x === 'A' ? { [b.p.mystA]: 1 } : x === 'B' ? { Na: 1, [b.p.mystB]: 0.9 } : x === 'K' ? { K: 1, Na: 0.15 } : { [x]: 1 }; };
const sum = (a, k = 1, c = {}) => { for (const m in a) c[m] = (c[m] ?? 0) + a[m] * k; return c; };
// How strongly each metal reaches the eye, with or without the blue glass
const reach = (mix, glass) => Object.entries(mix).map(([m, a]) => [m, a * FLAMES[m].power * (glass ? FLAMES[m].thru : 1)]).sort((x, y) => y[1] - x[1]);
export const spectrum = (mix, glass) => Object.entries(mix).flatMap(([m, a]) => FLAMES[m].lines.map(([nm, r]) => [nm, Math.min(1, a * 1.1) * r * (glass ? cobalt(nm) : 1)])).filter(l => l[1] > 0.05);

export default {
  id: 'flame', chapter: 3, name: 'Flame tests',
  tagline: 'Put a speck of salt in a fire and let its colour betray the metal.',
  params: { salt: 'Li', glass: 0 }, secret: () => ({ mystA: pickOne(MYST), mystB: pickOne(HIDE) }),
  view: { at: [0.0, 0, 0.13], w: 0.72, h: 0.34, az: 0, el: 14 },
  chalk: ['Heat lifts an electron.', 'Falling back, it gives out light.', 'E = hc / λ'],
  speeds: [1, 2],
  ready(b) { b.s = { run: true, t: 0, phase: 'rest', k: 0, wire: {}, mix: {}, glow: 0, plate: [] }; },
  change(b, k) { if (k === 'salt' && b.s.phase !== 'rest') Object.assign(b.s, { phase: 'rest', k: 0, glow: 0 }); },
  tick(b, dt) {
    const s = b.s; if (s.phase === 'rest') return; s.k += dt;
    if (s.phase === 'clean') { const u = s.k - TAKE; s.glow = u > 0 ? Math.min(1, u * 5) * Math.exp(-u * 1.6) : 0; if (s.k > CLEAN) { s.phase = 'rest'; s.glow = 0; s.wire = {}; s.mix = {}; b.sound('click', 0.4); b.on('flag', 'clean'); } }
    if (s.phase === 'test') {
      const u = s.k - TAKE; s.glow = u > 0 ? Math.min(1, u * 4) * Math.exp(-u / 6) : 0;
      if (u > 0.4 && !s.plate.length) s.plate = spectrum(s.mix, b.p.glass);
      if (u > BURN) {
        const see = reach(s.mix, b.p.glass), dirt = reach(s.wire, b.p.glass).filter(([m, a]) => !sample(b)[m] && a > 0.03), top = see[0], dim = top[1] < 0.02;
        const lines = [...spectrum(s.mix, b.p.glass)].sort((x, y) => y[1] - x[1]).filter((l, i) => i < 3 && l[1] > 0.16).map(l => l[0]).sort((x, y) => x - y).join(', ');
        const row = { salt: b.p.salt, name: b.p.salt === 'A' || b.p.salt === 'B' ? 'Sample ' + b.p.salt : FLAMES[b.p.salt].name, glass: b.p.glass ? 'blue' : '–', seen: dim ? 'almost nothing' : b.p.glass ? FLAMES[top[0]].thruSeen : FLAMES[top[0]].seen, lines: lines || '–', clean: !dirt.length };
        s.phase = 'rest'; s.glow = 0; s.wire = sum(s.mix, 0.3); b.record(row);
        if (dirt.length) b.tell(`The wire still carried ${FLAMES[dirt[0][0]].name} from the last test, so this flame cannot be trusted. Clean the wire before each new salt.`);
      }
    }
  },
  controls: [
    { id: 'salt', label: 'Salt', opts: b => [...SALTS.map(m => [m, m]), ...(b.flags.A ? [['A', 'Sample A']] : []), ...(b.flags.B ? [['B', 'Sample B']] : [])] },
    { id: 'glass', label: 'Look through', opts: [[0, 'Air'], [1, 'Cobalt glass']] }],
  actions: [
    { id: 'test', label: 'Hold it in the flame', when: b => b.s.phase === 'rest', run(b) { const s = b.s; s.mix = sum(sample(b), 1, { ...s.wire }); s.phase = 'test'; s.k = 0; s.plate = []; b.sound('light', 0.4); } },
    { id: 'clean', label: 'Clean the wire in acid', quiet: true, when: b => b.s.phase === 'rest' && Object.keys(b.s.wire).length > 0, run(b) { b.s.mix = { ...b.s.wire }; b.s.phase = 'clean'; b.s.k = 0; b.sound('sizzle', 0.6); } }],
  columns: [['name', 'salt of'], ['seen', 'flame seen'], ['lines', 'bright lines / nm'], ['glass', 'glass']],
  live(b) {
    const s = b.s, now = s.phase === 'test' ? spectrum(s.mix, b.p.glass).map(([n, a]) => [n, a * Math.min(1, s.glow * 1.6)]) : s.plate, key = JSON.stringify(now.map(l => [l[0], Math.round(l[1] * 12)]));
    const x = nm => 10 + (nm - 390) / 400 * 320; let g = ''; for (let nm = 395; nm < 785; nm += 5) g += `<rect x="${x(nm)}" y="22" width="4.4" height="42" fill="rgb(${wave(nm)})" opacity=".1"/>`;
    for (const [nm, a] of now) g += `<rect x="${x(nm) - 5}" y="22" width="10" height="42" fill="rgb(${wave(nm)})" opacity="${a * 0.3}"/><rect x="${x(nm) - 1.3}" y="22" width="2.6" height="42" fill="rgb(${wave(nm)})" opacity="${Math.min(1, 0.25 + a)}"/><text x="${x(nm)}" y="16" text-anchor="middle" opacity="${a > 0.16 ? 1 : 0}">${nm}</text>`;
    for (let nm = 400; nm <= 700; nm += 100) g += `<text x="${x(nm)}" y="80" text-anchor="middle" style="fill:#9a927c">${nm}</text>`;
    return { key, svg: `<svg class="spec" viewBox="0 0 340 88">${thin(g)}</svg>`, note: 'Through the spectroscope. Wavelength in nanometres.' };
  },

  steps: [
    { k: 'predict', t: 'Sodium chloride, sodium carbonate and sodium nitrate all burn with the same yellow. What must the colour come from?', opts: ['The chloride, carbonate or nitrate', 'The sodium', 'The gas in the burner'], a: 1,
      why: 'The one thing the three salts share is sodium. Its electrons soak up heat, jump to a higher level, and give out yellow light of 589 nm as they fall back.' },
    { k: 'measure', t: 'Pick a salt, hold it in the flame, and watch both the flame and the spectroscope. Clean the wire between salts, or the last one will spoil the next. Record five different salts.', of: 'salt', n: 5, where: r => r.clean && SALTS.includes(r.salt) && r.glass === '–', set: { glass: 0 }, lock: ['glass'], focus: () => [0.02, 0, 0.27],
      hint: 'Choose a salt, press “Hold it in the flame”, then “Clean the wire in acid”, and move on to the next.', reveal: true, say: 'Every element has its own set of lines, as private as a fingerprint. The eye blends them into one colour. The spectroscope keeps them apart.' },
    { k: 'calc', t: 'The sodium line lies at 589 nm. Find the energy of one photon of that light. Take h = 6.63 × 10⁻³⁴ J s and c = 3.00 × 10⁸ m s⁻¹.', unit: '× 10⁻¹⁹ J', sym: 'E', ans: photonEnergy(589) * 1e19, tol: 0.01, hints: ['$E = \\frac{hc}{λ}$', 'Turn the wavelength into metres: 589 nm = 5.89 × 10⁻⁷ m.'], work: () => 'E = 6.63 × 10⁻³⁴ × 3.00 × 10⁸ ÷ 5.89 × 10⁻⁷ = 3.38 × 10⁻¹⁹ J', say: 'That is the exact height of the step the electron fell down. Chemists measured the staircase inside the atom with nothing but light.' },
    { k: 'do', t: 'This potassium salt carries a trace of sodium, as most do, and the yellow drowns the lilac. Test potassium again while looking through <b>cobalt glass</b>, which stops yellow light.', set: { salt: 'K' }, lock: ['salt'], hint: 'Clean the wire, set “Look through” to cobalt glass, then hold the salt in the flame.', focus: () => [0.02, -0.12, 0.33], done: b => b.rows.slice(b.flags.mark).some(r => r.salt === 'K' && r.glass === 'blue' && r.clean), say: 'With the sodium light removed, potassium shows itself. The line at 589 nm has gone from the spectroscope too.' },
    { k: 'choose', t: '<b>Sample A</b> has lost its label. Test it, compare it with your notebook, and name the metal.', enter(b) { b.flags.A = true; b.set('glass', 0); b.set('salt', 'A'); }, need: b => b.rows.some(r => r.salt === 'A' && r.clean), needText: 'Test Sample A with a clean wire first.', opts: SALTS.map(m => FLAMES[m].name), a: b => SALTS.indexOf(b.p.mystA), hint: b => `Compare the bright lines. Sample A shows ${b.last(r => r.salt === 'A' && r.clean).lines} nm.`, why: b => `Right. Those are the lines of ${FLAMES[b.p.mystA].name}.` },
    { k: 'choose', kind: 'The challenge', big: true, t: '<b>Sample B</b> burns bright yellow, so it contains sodium. But a second metal is hiding behind the glare. Which one?', enter(b) { b.flags.B = true; b.set('salt', 'B'); }, need: b => b.rows.some(r => r.salt === 'B' && r.clean), needText: 'Test Sample B with a clean wire first, with and without the cobalt glass.', opts: ['lithium', 'potassium', 'calcium', 'barium', 'copper'], a: b => ({ Li: 0, K: 1, Ba: 3 })[b.p.mystB], hint: 'Ignore the line at 589 nm. Which metal in your notebook owns the lines that are left?', why: b => `Yes. Take away sodium’s 589 nm and what remains belongs to ${FLAMES[b.p.mystB].name}. In 1868 astronomers found a yellow line in sunlight at 587.6 nm that belonged to no known element. They had discovered helium.` },
  ],

  scene(k, b) {
    const FX = 0.02, fire = k.burner([FX, 0, 0]), at = i => [-0.31 + (i % 4) * 0.072, i < 4 ? -0.13 : -0.02, 0], tints = { Cu: '#3fa79b' };
    const spots = Object.fromEntries([...SALTS, 'A', 'B'].map((m, i) => { const p = i < 7 ? at(i) : [-0.31 + (i - 7) * 0.072, 0.09, 0], g = k.group(p), d = k.dish([0, 0, 0], 0.026, { parent: g }); const heap = k.put(new k.THREE.SphereGeometry(0.016, 24, 12, 0, 6.3, 0, 1.4).scale(1, 0.45, 1).rotateX(Math.PI / 2), m === 'Cu' ? new k.THREE.MeshStandardMaterial({ color: tints.Cu, roughness: 0.9 }) : 'plaster', [0, 0, 0.001], g); if (m === 'Cu') k.mark(heap);
      k.label(m, [0, -0.031, 0.011], 0.036, 0.02, g); k.tap(g, () => b.set('salt', m), 0.03, [0, 0, 0.01]); return [m, { g, p }]; }));
    const acid = k.beaker([0.14, -0.06, 0], 50); acid.set(28, '#dcebe4', 0.35); k.label('Acid', [0.14, -0.0835, 0.024], 0.034, 0.02);
    const wire = k.group([0, 0, 0]); k.cyl(0.0035, 0.09, 'oak', [0.09, 0, 0], 'x', wire); k.cyl(0.0006, 0.05, 'steel', [0.022, 0, 0], 'x', wire); k.put(new k.THREE.TorusGeometry(0.0032, 0.0006, 8, 20).rotateX(Math.PI / 2), 'steel', [-0.005, 0, 0], wire); const bead = k.sph(0.0024, 'plaster', [-0.005, 0, 0], wire);
    k.rbox(0.1, 0.03, 0.02, 'walnut', [0.25, -0.16, 0.01]);
    // spectroscope on its pillar, pointing at the flame
    const sp = k.group([0.3, 0.05, 0]); k.cyl(0.045, 0.012, 'iron', [0, 0, 0.006], 'z', sp); k.cyl(0.006, 0.21, 'brass', [0, 0, 0.11], 'z', sp); k.cyl(0.05, 0.02, 'brass', [0, 0, 0.22], 'z', sp); k.cyl(0.013, 0.12, 'brass', [-0.1, 0, 0.225], 'x', sp); k.cyl(0.016, 0.012, 'black', [-0.162, 0, 0.225], 'x', sp); const eye = k.cyl(0.012, 0.12, 'brass', [0.07, -0.07, 0.225], 'x', sp); eye.rotation.z = -0.8; k.cyl(0.015, 0.012, 'black', [0.112, -0.113, 0.225], 'x', sp).rotation.z = -0.8;
    const pane = k.group([FX, -0.12, 0]); const gl = k.put(new k.THREE.BoxGeometry(0.15, 0.003, 0.17), new k.THREE.MeshStandardMaterial({ color: '#1c2f9e', transparent: true, opacity: 0.42, roughness: 0.05, depthWrite: false }), [0, 0, 0.205], pane); k.mark(gl); k.clear(gl, 5); k.box(0.012, 0.012, 0.13, 'walnut', [-0.08, 0, 0.1], pane); k.box(0.16, 0.05, 0.012, 'walnut', [0, 0, 0.006], pane); k.box(0.012, 0.012, 0.13, 'walnut', [0.08, 0, 0.1], pane);
    const ring = k.put(new k.THREE.TorusGeometry(0.031, 0.0022, 8, 40), 'brass', [0, 0, 0.003]);
    const rest = [0.21, -0.16, 0.0245], hot = [FX + 0.005, 0, 0.152], pos = [...rest], mixTo = (a, c, u) => a.map((v, i) => v + (c[i] - v) * u), ez = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
    return { update(dt) {
      const s = b.s, home = s.phase === 'clean' ? [0.145, -0.06, 0.03] : [...spots[b.p.salt].p.slice(0, 2), 0.012], over = [home[0], home[1], 0.1]; let p = rest;
      if (s.phase !== 'rest') { const u = s.k; p = u < 0.45 ? mixTo(rest, over, ez(u / 0.45)) : u < 0.7 ? mixTo(over, home, ez((u - 0.45) / 0.25)) : u < 0.95 ? mixTo(home, over, ez((u - 0.7) / 0.25)) : mixTo(over, hot, ez((u - 0.95) / 0.45)); }
      pos.forEach((v, i) => pos[i] = v + (p[i] - v) * Math.min(1, dt * 14 + (s.phase === 'rest' ? 0 : 0.35))); wire.position.set(...pos); wire.rotation.y = s.phase !== 'rest' && s.k < 0.95 && s.k > 0.4 ? -0.5 : 0; bead.visible = s.phase === 'test' && s.k > 0.6;
      ring.position.set(...spots[b.p.salt].p.slice(0, 2), 0.003); spots.A.g.visible = !!b.flags.A; spots.B.g.visible = !!b.flags.B; pane.visible = !!b.p.glass;
      let c = [0, 0, 0], w = 0; if (s.glow > 0) for (const [m, a] of reach(s.mix, b.p.glass)) { FLAMES[m].rgb.forEach((v, i) => c[i] += v * a); w += a; } if (w) c = c.map(v => v / w);
      fire.set(0.85, w ? c : null, w ? s.glow * Math.min(1, 0.25 + w * 0.9) * (s.phase === 'clean' ? 0.6 : 1) : 0); fire.update(dt);
    } };
  },
};
function thin(g) { const seen = []; return g.replace(/<text x="([\d.]+)" y="16"[^>]*opacity="1">\d+<\/text>/g, (t, x) => { if (seen.some(q => Math.abs(q - x) < 24)) return ''; seen.push(+x); return t; }); }
