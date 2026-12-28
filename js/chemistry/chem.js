// The chemistry itself: constants, formulas and laws, with no drawing. The page and the tests both use it.
export const R = 8.314, F = 96485, NA = 6.022e23, PLANCK = 6.626e-34, LIGHT = 2.998e8, KW = 1e-14;
export const VM = 24000;                       // mL of gas per mole at room temperature and pressure
export const AR = { H: 1.008, He: 4.003, Li: 6.94, Be: 9.012, B: 10.81, C: 12.011, N: 14.007, O: 15.999, F: 18.998, Ne: 20.180, Na: 22.990, Mg: 24.305, Al: 26.982, Si: 28.085, P: 30.974, S: 32.06, Ar: 39.948, V: 50.942, Cr: 51.996, Mn: 54.938, Co: 58.933, Ni: 58.693, Br: 79.904, Sn: 118.71, Cl: 35.45, K: 39.098, Ca: 40.078, Fe: 55.845, Cu: 63.546, Zn: 65.38, Sr: 87.62, Ag: 107.868, I: 126.904, Ba: 137.327, Pb: 207.2 };

export function molar(formula) {
  let i = 0;
  const num = () => { const m = /^\d+/.exec(formula.slice(i)); if (!m) return 1; i += m[0].length; return +m[0]; };
  const run = () => { let sum = 0; while (i < formula.length && formula[i] !== ')') { if (formula[i] === '(') { i++; const g = run(); i++; sum += g * num(); } else { const e = /^[A-Z][a-z]?/.exec(formula.slice(i))[0]; if (!AR[e]) throw new Error('No atomic mass for ' + e); i += e.length; sum += AR[e] * num(); } } return sum; };
  return run();
}
export const round = (x, d = 3) => Math.round(x * 10 ** d) / 10 ** d;
// Every real instrument has a small random error; this is a normal deviate.
export const jitter = s => s * Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
export const between = (a, b, d = 2) => round(a + Math.random() * (b - a), d);
export const pickOne = a => a[Math.floor(Math.random() * a.length)];

export function lineFit(pts, origin) {
  let n = pts.length, sx = 0, sy = 0, sxx = 0, sxy = 0;
  for (const [x, y] of pts) { sx += x; sy += y; sxx += x * x; sxy += x * y; }
  if (origin) return { m: sxy / sxx, c: 0 };
  const m = (n * sxy - sx * sy) / (n * sxx - sx * sx);
  return { m, c: (sy - m * sx) / n };
}

// Grams of sodium chloride that dissolve in 100 mL of water at t °C
export const saltSolubility = t => 35.65 + 0.012 * t + 0.0002 * t * t;

// pH of an acid (ca mol/L, va mL) after vb mL of a strong base (cb mol/L). Ka = Infinity means a strong acid.
// Solved exactly from the balance of charge: [Na+] + [H+] = [OH-] + [A-].
export function pH({ ca, va, cb, vb, Ka = Infinity }) {
  const v = va + vb, A = ca * va / v, Na = cb * vb / v; let lo = 0, hi = 14;
  for (let i = 0; i < 60; i++) { const p = (lo + hi) / 2, h = 10 ** -p, a = Ka === Infinity ? A : A * Ka / (Ka + h); if (Na + h > KW / h + a) lo = p; else hi = p; }
  return (lo + hi) / 2;
}
// Share of an indicator that is in its alkaline colour
export const INDICATORS = {
  ph: { name: 'Phenolphthalein', pK: 9.4, acid: ['#f4f6f2', 0.12], base: ['#e8318f', 0.7] },
  mo: { name: 'Methyl orange', pK: 3.5, acid: ['#d8341f', 0.6], base: ['#f2b01e', 0.55] },
  bb: { name: 'Bromothymol blue', pK: 7.1, acid: ['#e8c51f', 0.55], base: ['#1f5fae', 0.65] },
};
export const alkaline = (id, p) => 1 / (1 + 10 ** (INDICATORS[id].pK - p));

// Rate constant at t °C from its value at 25 °C and the activation energy in J/mol
export const arrhenius = (k25, Ea, t) => k25 * Math.exp(-Ea / R * (1 / (t + 273.15) - 1 / 298.15));

// Standard electrode potentials at 25 °C, in volts, and electrons per ion
export const CELLS = {
  Mg: { E: -2.37, n: 2, name: 'Magnesium' }, Zn: { E: -0.76, n: 2, name: 'Zinc' }, Fe: { E: -0.44, n: 2, name: 'Iron' }, Cd: { E: -0.40, n: 2, name: 'Cadmium' }, Ni: { E: -0.26, n: 2, name: 'Nickel' },
  Sn: { E: -0.14, n: 2, name: 'Tin' }, Pb: { E: -0.13, n: 2, name: 'Lead' }, Cu: { E: 0.34, n: 2, name: 'Copper' }, Ag: { E: 0.80, n: 1, name: 'Silver' },
};
export const electrode = (m, c = 1, t = 25) => CELLS[m].E + R * (t + 273.15) / (CELLS[m].n * F) * Math.log(c);

// Principal lines and band heads seen in a flame: [wavelength in nm, relative brightness]
export const FLAMES = {
  Li: { name: 'lithium', seen: 'crimson', rgb: [1, 0.08, 0.13], lines: [[671, 1], [610, 0.18]], power: 1, thru: 0.12, thruSeen: 'faint purple' },
  Na: { name: 'sodium', seen: 'yellow', rgb: [1, 0.68, 0.08], lines: [[589, 1]], power: 9, thru: 0.0008, thruSeen: 'nothing' },
  K: { name: 'potassium', seen: 'lilac', rgb: [0.72, 0.42, 1], lines: [[404, 0.35], [767, 1]], power: 0.55, thru: 0.75, thruSeen: 'pinkish purple' },
  Ca: { name: 'calcium', seen: 'orange-red', rgb: [1, 0.32, 0.08], lines: [[423, 0.3], [554, 0.5], [622, 1]], power: 1, thru: 0.06, thruSeen: 'faint green' },
  Sr: { name: 'strontium', seen: 'scarlet', rgb: [1, 0.12, 0.04], lines: [[461, 0.45], [606, 0.8], [650, 1], [675, 0.7]], power: 1.1, thru: 0.1, thruSeen: 'faint purple' },
  Ba: { name: 'barium', seen: 'apple green', rgb: [0.62, 1, 0.2], lines: [[487, 0.4], [514, 0.9], [524, 1], [554, 0.8]], power: 0.9, thru: 0.08, thruSeen: 'faint blue-green' },
  Cu: { name: 'copper', seen: 'blue-green', rgb: [0.1, 0.95, 0.72], lines: [[435, 0.7], [488, 0.4], [526, 0.7], [538, 1], [549, 0.8]], power: 1, thru: 0.3, thruSeen: 'blue' },
};
// Cobalt glass passes violet, blue and the deepest red, and stops yellow
export const cobalt = nm => nm < 470 ? 0.8 : nm < 500 ? 0.35 : nm < 690 ? 0.02 : 0.7;
export const photonEnergy = nm => PLANCK * LIGHT / (nm * 1e-9);

// Approximate screen colour of a single wavelength
export function wave(nm) {
  let r = 0, g = 0, b = 0;
  if (nm < 440) { r = (440 - nm) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; } else if (nm < 510) { g = 1; b = (510 - nm) / 20; } else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = (645 - nm) / 65; } else r = 1;
  const k = nm < 420 ? 0.4 + 0.6 * (nm - 380) / 40 : nm > 700 ? 0.4 + 0.6 * Math.max(0, (790 - nm) / 90) : 1;
  return [r, g, b].map(v => Math.round(255 * (Math.max(0, v) * k) ** 0.8));
}
