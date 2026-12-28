// The machines of Chapter 17: MuJoCo models, a truss solver, a blade-element turbine and a water rocket
import { G, rad, clamp, model } from '../make.js';

// ---- bridges. Two identical side frames of square pine strip carry the load between them, over a span of 0.6 m
export const PINE = { E: 10e9, tension: 60e6, crush: 35e6, rho: 500 }, SPAN = 0.6;
export function frame(shape, h) {
  const top = i => [0.1 + 0.2 * i, h];
  if (shape === 'king') return { nodes: [[0, 0], [0.3, 0], [0.6, 0], [0.3, h]], bars: [[0, 1], [1, 2], [0, 3], [3, 2], [1, 3]], load: { 1: 1 } };
  if (shape === 'warren') return { nodes: [[0, 0], [0.2, 0], [0.4, 0], [0.6, 0], top(0), top(1), top(2)], bars: [[0, 1], [1, 2], [2, 3], [4, 5], [5, 6], [0, 4], [4, 1], [1, 5], [5, 2], [2, 6], [6, 3]], load: { 1: 0.5, 2: 0.5 } };
  const n = [[0, 0], [0.2, 0], [0.4, 0], [0.6, 0]]; if (shape === 'plank') return { nodes: n, bars: [[0, 1], [1, 2], [2, 3]], load: { 1: 0.5, 2: 0.5 } };
  return { nodes: [...n, ...n.map(p => [p[0], h])], bars: [[0, 1], [1, 2], [2, 3], [4, 5], [5, 6], [6, 7], [0, 4], [1, 5], [2, 6], [3, 7]], load: { 1: 0.5, 2: 0.5 } };
}
function solve(A, y) {
  const n = y.length;
  for (let i = 0; i < n; i++) {
    let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
    [A[i], A[p]] = [A[p], A[i]]; [y[i], y[p]] = [y[p], y[i]];
    for (let r = i + 1; r < n; r++) { const f = A[r][i] / A[i][i]; if (f) { for (let c = i; c < n; c++) A[r][c] -= f * A[i][c]; y[r] -= f * y[i]; } }
  }
  const x = Array(n); for (let i = n - 1; i >= 0; i--) { let s = y[i]; for (let c = i + 1; c < n; c++) s -= A[i][c] * x[c]; x[i] = s / A[i][i]; } return x;
}
const cache = {};
// forces for a load of 1 N on one frame (tension positive), the load that breaks the bridge, and the bar that goes first
export function bridge(shape, h, s) {
  const key = [shape, h, s].join(); if (cache[key]) return cache[key];
  const f = frame(shape, h), len = f.bars.map(([a, b]) => Math.hypot(f.nodes[a][0] - f.nodes[b][0], f.nodes[a][1] - f.nodes[b][1])), A = s * s, I = s ** 4 / 12;
  const strips = shape === 'plank' ? 3 : 1, mass = 2 * strips * len.reduce((t, l) => t + l, 0) * A * PINE.rho; let force, F = Infinity, bar = 0, how = 'bent';
  if (shape === 'plank' || shape === 'square') {
    // no triangles: the strips can only resist by bending. Glued corners bear about 0.4 of what the wood does
    const M = PINE.tension * s ** 3 / 6; F = shape === 'plank' ? 2 * strips * M / (SPAN / 6) / 2 : 2 * 0.4 * M / 0.025; bar = shape === 'plank' ? 1 : 6; force = f.bars.map((b, i) => shape === 'plank' ? 0 : [1, 1, 1, -1, -1, -1, -1, 0, 0, -1][i] * 0.5);
  } else {
    const n = f.nodes.length, m = f.bars.length, K = Array.from({ length: 2 * n }, () => Array(2 * n).fill(0)), y = Array(2 * n).fill(0);
    f.bars.forEach(([a, b], j) => { const c = (f.nodes[b][0] - f.nodes[a][0]) / len[j], q = (f.nodes[b][1] - f.nodes[a][1]) / len[j]; K[2 * a][j] += c; K[2 * a + 1][j] += q; K[2 * b][j] -= c; K[2 * b + 1][j] -= q; });
    const R = shape === 'king' ? 2 : 3; K[0][m] = 1; K[1][m + 1] = 1; K[2 * R + 1][m + 2] = 1; for (const i in f.load) y[2 * i + 1] = f.load[i];
    force = solve(K, y).slice(0, m);
    force.forEach((q, j) => { if (Math.abs(q) < 1e-9) return; const cap = q > 0 ? PINE.tension * A * 0.5 : Math.min(PINE.crush * A, Math.PI ** 2 * PINE.E * I / len[j] ** 2), L = 2 * cap / Math.abs(q); if (L < F) { F = L; bar = j; how = q > 0 ? 'pulled apart' : 'buckled'; } });
  }
  return cache[key] = { ...f, len, force, F, bar, how, mass };
}

// ---- the mousetrap car
export const TRAP = { k: 0.16, from: Math.PI * 1.25, to: Math.PI * 0.25, roll: 0.045, drag: 0.008 }, AXLE = -0.12;
export const carXML = p => { const R = p.R / 100, m = p.floor === 'ice' ? 0.06 : 0.6; return model(`<geom type="plane" size="60 1 .1" friction="${m} .001 .0001"/><body name="car" pos="0 0 ${R}"><joint name="x" type="slide" axis="1 0 0"/><joint name="z" type="slide" axis="0 0 1"/><joint name="pitch" type="hinge" axis="0 1 0"/><geom type="box" size=".13 .025 .006" mass=".12" contype="0" conaffinity="0"/>${[['rear', AXLE, R], ['front', 0.12, 0.03]].map(([q, x, r]) => `<body name="${q}" pos="${x} 0 ${r - R}"><joint name="${q}w" type="hinge" axis="0 1 0" frictionloss=".0003"/><geom type="cylinder" size="${r} .03" euler="90 0 0" mass="${q === 'rear' ? 12 * r * r : 0.02}" friction="${m} .001 .0001"/></body>`).join('')}</body>`); };
export const armAngle = b => Math.min(Math.PI, Math.max(0, b.sim.q('rearw')) * b.p.a / 10 / b.p.L);          // string wound off the axle, over the length of the arm
export function drive(b) {
  const s = b.sim, w = s.model.jnt_dofadr[s.id('JOINT', 'rearw')], x = s.model.jnt_dofadr[s.id('JOINT', 'x')], th = armAngle(b), v = s.v('x'), F = s.data.qfrc_applied;
  F[w] = th < Math.PI ? TRAP.k * (TRAP.from - th) * b.p.a / 10 / b.p.L : 0;
  F[x] = -TRAP.roll * Math.sign(v) * Math.min(1, Math.abs(v) * 50) - TRAP.drag * v * Math.abs(v);
  b.s.vm = Math.max(b.s.vm || 0, v); b.s.slip = Math.max(b.s.slip || 0, s.v('rearw') * b.p.R / 100 - v);
}

// ---- the water rocket: a 2 litre bottle, blown by its own compressed air
const P0 = 101325, NOZ = 3.46e-4, RHO = 998;
export const rocketStart = p => ({ w: p.w / 1000, Va: 2 / 1000 - p.w / 1e6, p: p.P * 1e5 + P0, pi: p.P * 1e5 + P0, Vi: 2 / 1000 - p.w / 1e6, mi: (p.P * 1e5 + P0) * (2 / 1000 - p.w / 1e6) / 287 / 293, h: 0, v: 0, top: 0, F: 0, vt: 0 });
export function rocketStep(r, dt, dry = 0.1) {
  let F = 0, air = r.mi; const g = 1.4;
  if (r.w > 0) { r.p = r.pi * (r.Vi / r.Va) ** g; const u = Math.sqrt(Math.max(0, 2 * (r.p - P0) / RHO)), q = Math.min(r.w, RHO * NOZ * u * dt); F = q / dt * u; r.w -= q; r.Va += q / RHO; r.ma = r.mi; r.pw = r.p; if (r.w <= 1e-9) r.w = 0; }
  else if (r.p > P0 * 1.02) { r.ma ??= r.mi; r.pw ??= r.p; r.m0 ??= r.ma; const T = 293 * (r.p / r.pi) ** 0.2857, ck = r.p * 0.528 > P0, f = ck ? NOZ * (1.268 * r.p - P0) : NOZ * 2 * (r.p - P0), q = ck ? NOZ * r.p * 0.6847 / Math.sqrt(287 * T) : NOZ * Math.sqrt(2 * r.p / 287 / T * (r.p - P0)); F = f; r.ma = Math.max(1e-6, r.ma - q * dt); r.p = r.pw * (r.ma / r.m0) ** g; air = r.ma; }
  else air = r.p * 0.002 / 287 / 293;
  const m = dry + r.w + air, D = 0.5 * 1.2 * 0.4 * 0.0088 * r.v * Math.abs(r.v); let a = (F - D) / m - G; if (r.h <= 0 && a < 0 && r.v <= 0) a = 0;
  r.v += a * dt; r.h = Math.max(0, r.h + r.v * dt); r.F = F; r.vt = Math.max(r.vt, r.v); r.top = Math.max(r.top, r.h); return r;
}

// ---- the trebuchet
export const ARM = 0.32, SHORT = 0.08, HUB = 0.3, tilt = Math.asin((HUB - 0.03) / ARM);
export const trebXML = p => { const l = p.l / 100, tx = -ARM * Math.cos(tilt), c = 'contype="0" conaffinity="0"'; return model(`<geom type="plane" size="60 1 .1" friction=".1 .001 .0001"/><body name="beam" pos="0 0 ${HUB}" euler="0 ${-tilt / rad} 0"><joint name="b" type="hinge" axis="0 1 0" damping=".002"/><geom type="capsule" fromto="${-ARM} 0 0 ${SHORT} 0 0" size=".007" mass=".06" ${c}/><site name="tip" pos="${-ARM} 0 0" size=".003"/><body name="box" pos="${SHORT} 0 0"><joint name="cw" type="hinge" axis="0 1 0" damping=".001"/><geom type="box" size=".03 .03 .03" pos="0 0 -.06" mass="${p.M}" ${c}/></body></body><body name="ball" pos="${tx + Math.sqrt(l * l - 4e-4)} 0 .01"><joint name="bx" type="slide" axis="1 0 0"/><joint name="bz" type="slide" axis="0 0 1"/><geom type="sphere" size=".01" mass="${p.m / 1000}" friction=".1 .001 .0001"/><site name="ring" size=".003"/></body>`, { dt: 0.0005, opt: 'integrator="implicitfast"', more: `<tendon><spatial name="sling" limited="true" range="0 ${l}" solreflimit=".002 1"><site site="tip"/><site site="ring"/></spatial></tendon>` }); };

// ---- the marble run: ramps in zigzag, each with a wall that throws the marble on to the next
export const RAMP = 0.46, STEP = 0.055, runTop = p => 0.06 + p.n * (RAMP * Math.sin(p.th * rad) + STEP);
export const ramps = p => { const s = RAMP * Math.sin(p.th * rad), top = runTop(p); return Array.from({ length: p.n }, (_, i) => { const d = i % 2 ? -1 : 1, z = top - i * (s + STEP) - s / 2 - 0.03; return { x: -d * 0.02, z, a: d * p.th, wx: d * (RAMP / 2 + 0.022), wz: z - s / 2 }; }); };
export const runXML = p => { const f = `friction=".6 .001 ${p.s === 'felt' ? 0.0003 : 0.0001}" condim="6"`, r = ramps(p); return model(`<geom type="plane" size="3 1 .1"/>${r.map(q => `<geom type="box" size="${RAMP / 2} .02 .003" pos="${q.x} 0 ${q.z}" euler="0 ${q.a} 0" ${f}/><geom type="box" size=".003 .02 .045" pos="${q.wx} 0 ${q.wz}" solref=".01 .9"/>`).join('')}<body name="ball" pos="${-RAMP / 2 + 0.01} 0 ${runTop(p) - 0.0165 - 0.01 * Math.tan(p.th * rad)}"><joint name="x" type="slide" axis="1 0 0"/><joint name="z" type="slide" axis="0 0 1"/><joint name="r" type="hinge" axis="0 1 0"/><geom type="sphere" size=".008" mass=".0052" ${f}/></body>`, { dt: 0.001, opt: 'cone="elliptic" impratio="20" noslip_iterations="8"' }); };

// ---- a wind turbine by the blade-element method: twenty rings, each solved for its own slowing of the wind
const mem = {};
export function turbine(N, pitch) {
  const key = N + '|' + pitch; if (mem[key]) return mem[key]; let best = { Cp: 0, tsr: 0 };
  for (let tsr = 0.5; tsr <= 9; tsr += 0.25) {
    let Cp = 0; const n = 16;
    for (let i = 0; i < n; i++) { const x = 0.2 + 0.8 * (i + 0.5) / n, sig = N * 0.09 / (2 * Math.PI * x), lr = tsr * x; let a = 0.2, t = 0, cn = 0, ct = 0, phi = 0, f = 1;
      for (let j = 0; j < 60; j++) { phi = Math.atan2(1 - a, lr * (1 + t)); const al = phi - (pitch + 12 * (1 / x - 1) * 0.5) * rad, st = 0.24, cl = Math.abs(al) < st ? 5.6 * (al + 0.05) : Math.sign(al) * 1.1 * Math.cos(al), cd = Math.abs(al) < st ? 0.02 + 0.5 * al * al : 0.05 + 1.8 * Math.sin(al) ** 2; cn = cl * Math.cos(phi) + cd * Math.sin(phi); ct = cl * Math.sin(phi) - cd * Math.cos(phi); f = clamp(2 / Math.PI * Math.acos(Math.min(1, Math.exp(-N / 2 * (1 - x) / (x * Math.max(0.05, Math.sin(phi)))))), 0.1, 1); const q = sig * cn / (4 * f * Math.sin(phi) ** 2), na = clamp(q / (1 + q), -0.2, 0.5), nt = clamp(1 / (4 * f * Math.sin(phi) * Math.cos(phi) / (sig * ct || 1e-9) - 1), -0.5, 1); a += (na - a) * 0.3; t += (nt - t) * 0.3; }
      Cp += 8 * f * a * (1 - a) * (cn > 0 ? ct / cn : 0) * lr * x * (0.8 / n); }
    if (Cp > best.Cp) best = { Cp, tsr };
  }
  return mem[key] = best;
}

// ---- the machine: marble, dominoes, ball, seesaw, bell
export const SHELF = 0.2, DROP = 0.06, chainOf = p => { const g = p.g / 1000, n = Math.floor(0.33 / g) + 1; return Array.from({ length: n }, (_, i) => ({ x: 0.06 - (n - 1 - i) * g, big: i === n - 1 })); };
export const SLOPE = 25, SLEN = 0.26, FOOT = -0.36, PIV = p => 0.22 + p.x / 100;
export const machineXML = p => { const t = SLOPE * rad, l = DROP / Math.sin(t), X = PIV(p), d = chainOf(p);
  return model(`<geom type="plane" size="3 1 .1"/><geom type="box" size=".25 .04 .01" pos="-.11 0 ${SHELF - 0.01}" friction=".8 .001 .0001"/><geom type="box" size="${SLEN / 2} .02 .003" pos="${FOOT - SLEN / 2 * Math.cos(t) - 0.003 * Math.sin(t)} 0 ${SHELF + SLEN / 2 * Math.sin(t) - 0.003 * Math.cos(t)}" euler="0 ${SLOPE} 0"/>
  <body name="b1" pos="${FOOT - l * Math.cos(t) + 0.016 * Math.sin(t)} 0 ${SHELF + DROP + 0.0162 * Math.cos(t)}"><joint name="b1x" type="slide" axis="1 0 0"/><joint name="b1z" type="slide" axis="0 0 1"/><joint name="b1r" type="hinge" axis="0 1 0"/><geom type="sphere" size=".016" mass=".04" friction=".2 .001 .00005" condim="6"/></body>
  ${d.map((q, i) => `<body name="d${i}" pos="${q.x} 0 ${SHELF + (q.big ? 0.0401 : 0.0251)}"><joint name="d${i}x" type="slide" axis="1 0 0"/><joint name="d${i}z" type="slide" axis="0 0 1"/><joint name="d${i}r" type="hinge" axis="0 1 0"/><geom type="box" size="${q.big ? '.005 .018 .04' : '.0035 .0125 .025'}" mass="${q.big ? 0.03 : 0.008}"/></body>`).join('')}
  <body name="b2" pos=".08 0 ${SHELF + 0.012}"><joint name="b2x" type="slide" axis="1 0 0"/><joint name="b2z" type="slide" axis="0 0 1"/><joint name="b2r" type="hinge" axis="0 1 0"/><geom type="sphere" size=".012" mass=".06"/></body><geom type="box" size=".002 .03 .0002" pos=".0842 0 ${SHELF}"/><geom type="box" size=".002 .03 .0002" pos=".0758 0 ${SHELF}"/>
  <body name="see" pos="${X} 0 .06"><joint name="s" type="hinge" axis="0 1 0" damping=".0004" limited="true" range="-20 14"/><geom type="box" size=".2 .025 .003" pos="${0.36 - X} 0 0" mass=".05"/><geom type="box" size=".012 .02 .014" pos="${0.53 - X} 0 .017" mass="${p.w / 1000}"/><geom type="box" size=".002 .025 .012" pos="${0.162 - X} 0 .015" mass=".001"/><geom type="box" size=".002 .025 .012" pos="${0.25 - X} 0 .015" mass=".001"/></body>`, { dt: 0.001 }).replace('<worldbody>', '<default><geom solref=".004 1" friction=".2 .001 .0001"/></default><worldbody>'); };
