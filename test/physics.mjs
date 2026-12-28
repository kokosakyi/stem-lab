// Runs every experiment on the real engine, without graphics, and compares it with theory.
import load from '../lib/mujoco.js';
import { Bench, lineFit, G, rad } from '../js/physics/bench.js';
import levels from '../js/physics/levels/index.js';
import { SURFACES } from '../js/physics/levels/friction.js';
import { WORLDS } from '../js/physics/levels/pendulum.js';
const mj = await load();
const L = Object.fromEntries(levels.map(l => [l.id, l]));
let bad = 0;
const check = (name, got, want, tol) => { const ok = Math.abs(got - want) <= tol; if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', name.padEnd(46), got.toFixed(4), 'theory', want.toFixed(4)); };
const run = (b, act = 'go', max = 60) => { const n = b.rows.length; b.act(act); let t = 0; while (b.running && t < max && b.rows.length === n) { b.advance(0.05); t += 0.05; } while (b.running && t < 4) { b.advance(0.05); t += 0.05; } return b.rows.at(-1); };
const make = id => new Bench(mj, L[id]);
const mean = a => a.reduce((s, x) => s + x, 0) / a.length;

{ const b = make('freefall'); const pts = [];
  for (const h of [0.2, 0.4, 0.6, 0.8, 1, 1.2]) { b.set('h', h); const r = run(b); pts.push([r.t ** 2, r.h]); }
  check('free fall: g from gradient', 2 * lineFit(pts, true).m, G, 0.1);
  b.set('h', 1.2); b.set('ball', 'both'); b.act('go'); for (let i = 0; i < 40; i++) b.advance(0.05);
  check('free fall: wood minus steel, 1.2 m', b.s.t.wood - b.s.t.steel, 0.004, 0.005);
  b.set('ball', 'steel'); b.set('h', 0.785); check('free fall: challenge time', run(b).t, 0.4, 0.004); }
{ const b = make('projectile'); const v = b.p.v0;
  for (const a of [15, 30, 45, 60, 75]) { b.set('angle', a); check(`projectile: range at ${a}`, run(b).R, v * v * Math.sin(2 * a * rad) / G, 0.02); }
  const a = Math.asin(1.2 * G / v ** 2) / rad / 2; b.set('angle', Math.round(a * 2) / 2); check('projectile: bullseye', run(b).R, 1.2, 0.045); }
{ const b = make('newton2'); const pts = [];
  for (let n = 1; n <= 6; n++) { b.set('discs', n); const r = run(b); check(`second law: a with ${n} discs`, r.a, (r.F - 0.03) / 0.52, 0.03); pts.push([r.a, r.F]); }
  const f = lineFit(pts); check('second law: total mass', f.m, 0.52, 0.01); check('second law: friction intercept', f.c, 0.03, 0.02);
  b.set('crate', 1); const r = run(b); check('second law: crate', (r.F - 0.03) / r.a - 0.52, b.p.crateMass, 0.02); }
{ const b = make('friction');
  for (const f in SURFACES) for (const m of [0.2, 1]) { b.set('face', f); b.set('mass', m); const r = run(b, 'crank'); const [, s, k] = SURFACES[f];
    check(`friction: ${f} ${m} kg slip angle`, r.th, Math.atan(s) / rad, 0.9); check(`friction: ${f} ${m} kg kinetic mu`, (G * Math.sin(r.th * rad) - r.a) / (G * Math.cos(r.th * rad)), k, 0.02); }
  b.rebuild(); b.set('face', 'rubber'); b.set('theta', Math.floor(Math.atan(0.78) / rad - 1.5)); const x = b.sim.pos('block')[0]; for (let i = 0; i < 500; i++) b.advance(0.05); check('friction: holds below the limit for 25 s', b.sim.pos('block')[0], x, 0.003); }
{ const b = make('collisions');
  for (const [mA, mB] of [[0.5, 0.5], [0.25, 1], [1, 0.25], [1, 0.5]]) for (const type of ['spring', 'putty']) for (const u of [0.3, 1.0]) {
    b.set('mA', mA); b.set('mB', mB); b.set('bumper', type); b.set('u', u); const r = run(b), M = mA + mB;
    check(`collision ${type} ${mA}/${mB} u=${u}: vA`, r.vA, type === 'putty' ? mA * u / M : (mA - mB) / M * u, 0.02 * u + 0.004);
    check(`collision ${type} ${mA}/${mB} u=${u}: vB`, r.vB, type === 'putty' ? mA * u / M : 2 * mA / M * u, 0.02 * u + 0.004); }
  b.set('mA', 1); b.set('mB', 0.25); b.set('bumper', 'spring'); b.set('u', 0.5); check('collision: challenge', run(b).vB, 0.8, 0.02); }
{ const settle = (b, n = 400) => { for (let i = 0; i < n; i++) b.advance(0.05); return b.s.level; };
  const b = make('moments'); const say = (n, got, want) => check('moments: ' + n, +got, +want, 0);
  b.set('xR', 30); say('200@30 = 200@30 level', settle(b), true); b.set('xR', 29.5); say('5 mm off is not level', settle(b), false);
  b.set('mR', 300); b.set('xR', 20); say('300@20 level', settle(b), true);
  b.set('mL', 'apple'); b.set('xL', 25); b.set('mR', 200); b.set('xR', Math.round(b.p.apple * 25 / 20) / 10); say(`apple ${b.p.apple} g level`, settle(b), true);
  b.set('pivot', 30); b.set('mR', 0); b.set('mL', 200); b.set('xL', 15); say('ruler weighs itself', settle(b), true); console.log('    settle rows', b.rows.length); }
{ const b = make('rolling'); const K = { 'Solid ball': 0.4, 'Solid cylinder': 0.5, Hoop: 0.98, 'Steel ball': 0.4, 'Cork ball': 0.4 };
  for (const th of [4, 8, 18]) { b.set('theta', th); for (const s of ['three', 'balls']) { b.set('set', s); const n = b.rows.length; run(b); for (const r of b.rows.slice(n)) check(`rolling ${r.shape} at ${th}`, 2 / r.t ** 2, G * Math.sin(th * rad) / (1 + K[r.shape]), 0.02 * G * Math.sin(th * rad)); } }
  b.set('set', 'tin'); for (const [t, k] of [['solid metal', 0.5], ['hollow shell', 0.93], ['full of liquid', 0.08]]) { b.p.tin = t; b.set('theta', 6 + k); const r = run(b); check(`rolling tin ${t}: k`, G * Math.sin(r.th * rad) / (2 / r.t ** 2) - 1, k, 0.03); } }
{ const b = make('pendulum'); const pts = [];
  for (const l of [0.2, 0.4, 0.6, 0.8, 1]) { b.set('L', l); const r = run(b); check(`pendulum T at ${l} m`, r.T, 2 * Math.PI * Math.sqrt(l / G) * 1.0019, 0.006); pts.push([l, r.T ** 2]); }
  check('pendulum: g', 4 * Math.PI ** 2 / lineFit(pts, true).m, G, 0.12);
  b.set('bob', 'wood'); check('pendulum: wooden bob', run(b).T, 2.0099, 0.006); b.set('amp', 60); check('pendulum: 60 degrees', run(b).T, 2.006 * 1.0732, 0.03);
  for (const w in WORLDS) { b.p.world = w; b.p.alien = 1; b.p.amp = 10; b.set('L', 0.6); b.rebuild(); const r = run(b); check('pendulum: ' + w, 39.478 * r.L / r.T ** 2, WORLDS[w], WORLDS[w] * 0.02); } }
console.log(bad ? `${bad} FAILED` : 'all passed'); process.exit(bad ? 1 : 0);
