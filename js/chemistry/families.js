// Experiments that share a method share their apparatus and their arithmetic. Each function here returns the
// settings, the working and the staging for one family; an experiment adds its own chemistry, steps and lesson.
import { S, O, n, round, clamp, ramp, val, last, jitter } from './make.js';

// Drop a reagent into a sample and look. d.S and d.R list the samples and the reagents: id → [name, colour, strength].
// d.look(sample, reagent, b) says what is seen: { see, c: [colour, strength], ppt: colour, fizz: 0 to 1, gas: colour, glow }.
// The last six tubes stay in the rack.
export function tubes(d) {
  const look = (s, r, b) => d.look(s, r, b) || { see: 'no change' }, one = !d.R || Object.keys(d.R).length < 2, r0 = Object.keys(d.R)[0];
  const N = d.keep ?? 6, find = (o, name) => Object.keys(o).find(q => o[q][0] === name);
  return {
    T: 3, go: d.go || 'Add the reagent', snd: 'drip', p: { s: Object.keys(d.S)[0], r: r0, ...d.p }, view: { at: [0.02, 0, 0.1], w: 0.62, h: 0.29, az: -4, el: 12, ...d.view },
    ctl: [O('s', d.sName || 'Sample', Object.entries(d.S).filter(([, v]) => !v.hide).map(([q, v]) => [q, v[0]])), ...(one ? [] : [O('r', d.rName || 'Reagent', Object.entries(d.R).map(([q, v]) => [q, v[0]]))]), ...(d.more || [])],
    cols: one ? [['s', d.sCol || 'sample'], ['see', 'what you see']] : [['s', d.sCol || 'sample'], ['r', d.rCol || 'added'], ['see', 'what you see']],
    read: b => ({ s: d.S[b.p.s][0], r: d.R[b.p.r][0], sk: b.p.s, rk: b.p.r, see: look(b.p.s, b.p.r, b).see, ...d.extra?.(b) }),
    scene(k, b) {
      const rk = k.rack(N, [-0.03, 0, 0]), fizz = k.bubbles(30, 0.0013), puff = k.haze([0, 0, 0], 0.0084, 0.045), dr = k.dropper(), glow = k.glow([0, 0, 0], 0.05);
      const bs = k.reagent([-0.24, 0.05, 0], '', '#dfe9e4'), br = k.reagent([0.22, 0.05, 0], '', '#dfe9e4'), sl = k.label('', [-0.24, 0.0175, 0.037], 0.05, 0.034), rl = k.label('', [0.22, 0.0175, 0.037], 0.05, 0.034); d.set?.(k, b);
      const paint = (t, s, r, u) => {
        const [, c0, a0 = 0.35] = d.S[s], [, rc = '#dfe9e4', ra = 0.3] = d.R[r], q = look(s, r, b), done = ramp(u, 0.35, 0.8), into = ramp(u, 0.25, 0.4), c1 = q.c?.[0] ?? c0, a1 = q.c?.[1] ?? a0, solid0 = d.S[s][3];
        const cloud = q.ppt ? Math.sin(Math.PI * ramp(u, 0.3, 1.25)) : 0; t.set((solid0 ? 0.02 : 3) + 1.4 * into + (solid0 ? 3 * into : 0), k.mixc(k.mixc(c0, solid0 && into > 0 ? rc : c0, 1), q.ppt && cloud > 0.05 ? q.ppt : c1, q.ppt && cloud > 0.05 ? Math.max(cloud * 0.8, done * (q.c ? 0.5 : 0)) : done), Math.max(a0 + (a1 - a0) * done, cloud * 0.92));
        t.solid.set(solid0 ? 0.5 * (1 - (q.eats ?? 0) * done) : q.ppt ? 0.75 * ramp(u, 0.45, 1) : 0, solid0 && !q.ppt ? (q.turns ? k.mixc(solid0, q.turns, done) : solid0) : q.ppt); return q;
      };
      let time = 0;
      return (u, dt, s) => {
        time += dt; const rows = b.rows.slice(-(u > 0 && u < 1 ? N - 1 : N)), live = u > 0 && u < 1 ? rows.length : -1;
        rk.tubes.forEach((t, i) => { if (i < rows.length) { const r = rows[i]; if (!d.S[r.sk]) return; paint(t, r.sk, r.rk, 1); t.tag.set(r.tag ?? r.s); } else if (i === live) { paint(t, b.p.s, b.p.r, u); t.tag.set(d.S[b.p.s][0]); } else { t.set(0); t.solid.set(0); t.tag.set(''); } });
        const at = live >= 0 ? live : Math.max(0, rows.length - 1), x = rk.tubes[at].x, q = live >= 0 ? look(b.p.s, b.p.r, b) : rows.length ? look(rows.at(-1).sk, rows.at(-1).rk, b) : {}, on = live >= 0 ? ramp(u, 0.35, 0.5) : 0, lz = 0.012 + rk.tubes[at].level;
        fizz.update(dt, live >= 0 ? 60 * (q.fizz || 0) * on : 14 * (q.fizz || 0) * (rows.length ? 1 : 0), [x, 0, 0.016], lz, 0.005); puff.o.position.set(x, 0, lz + 0.026); puff.set(q.gas ? 0.4 * (live >= 0 ? on : 1) : 0, q.gas || '#fff'); glow.o.position.set(x, -0.02, lz + 0.03); glow.set(q.glow ? Math.sin(Math.PI * on) * 0.8 : 0, q.glow);
        dr.g.visible = live >= 0 && u < 0.5; dr.g.position.set(x, 0, 0.15 + 0.06 * (1 - ramp(u, 0, 0.15)) + 0.08 * ramp(u, 0.38, 0.5)); dr.set(d.R[b.p.r][1] || '#dfe9e4', 1 - ramp(u, 0.15, 0.38)); dr.drop(u > 0.15 && u < 0.38 ? 0.09 * ((u * 26) % 1) : 0);
        const S0 = d.S[b.p.s], R0 = d.R[b.p.r]; bs.v.set(110, S0[3] ? '#cfd4d6' : S0[1], S0[2] ?? 0.35); br.v.set(110, R0[1] || '#dfe9e4', R0[2] ?? 0.35); sl.set(S0[0].replace(' ', '\n')); rl.set(R0[0].replace(' ', '\n'));
      };
    },
  };
}

// A burette and a flask. d.Ve(b) is the volume at the end point in mL, d.tint(b, V) the colour of the flask at V mL.
export function titrate(d) {
  const DROP = 0.05, turned = (b, V) => V >= d.Ve(b) - (d.early ?? 0.06);
  return {
    p: { tap: 0, ...d.p }, speeds: [1, 2], view: { at: [0.02, 0, 0.32], w: 0.66, h: 0.76, az: 0, el: 7, ...d.view }, near: { at: [0.05, 0, 0.115], w: 0.5, h: 0.28, az: 0, el: 9 },
    viewAt(b) { return b.s.V > 0 ? this.near : this.view; },
    init(b) { b.s = { run: true, t: 0, fin: false, V: 0, due: 0, wisp: 0, read: false }; b.p.tap = 0; }, end: () => false,
    change(b, k) { if (k !== 'tap') return; if (b.s.read && b.p.tap) { b.p.tap = 0; b.tell('This flask is finished. Take a fresh one.'); } return true; },
    tick(b, dt) { const s = b.s, tap = b.p.tap; let add = 0; if (tap === 3) add = 2.4 * dt; else if (tap === 2) add = 0.35 * dt; else if (tap === 1) { s.due += dt / 0.5; if (s.due >= 1) { s.due -= 1; add = DROP; b.sound('drip'); } }
      if (add && s.V + add >= 50) { add = 50 - s.V; b.set('tap', 0); b.tell('The burette has run dry. Take a fresh flask.'); } s.V += add; if (add) s.wisp = Math.min(1, s.wisp + add * 14); s.wisp *= Math.exp(-dt / 0.5); },
    ctl: [O('tap', 'Burette tap', [[0, 'Shut'], [1, 'Drops'], [2, 'Slow'], [3, 'Open']]), ...(d.ctl || [])],
    acts: [
      { id: 'drop', label: 'One drop', quiet: true, when: b => !b.s.read, run(b) { if (b.p.tap) b.set('tap', 0); if (b.s.V < 49.9) { b.s.V += DROP; b.s.wisp = Math.min(1, b.s.wisp + 0.7); b.sound('drip'); } } },
      { id: 'read', label: 'Read the burette', when: b => !b.s.read && b.s.V > 0.5, run(b) { if (b.p.tap) b.set('tap', 0); const s = b.s; if (!turned(b, s.V)) return b.tell(d.notYet || 'The colour has not changed for good yet, so this is not the end point. Keep adding.'); s.read = true; const off = s.V - d.Ve(b); b.record({ ...d.row?.(b), V: round(s.V + jitter(0.012), 2), ok: off > (d.over ?? 0.2) ? 'overshot' : 'good' }); } },
      { id: 'fresh', label: 'Fresh flask', quiet: true, when: b => b.s.read || b.s.V > 1, run(b) { b.rebuild(); b.sound('pour'); } }],
    cols: [...(d.cols || []), ['V', 'titre / mL', 2], ['ok', 'end point']],
    // how the tests work the tap: run in to just past the end point, and read
    bot(b, t) { b.rebuild(); b.s.V = d.Ve(b) + (t._over ?? 0.03); b.act('read'); },
    scene(k, b) {
      const T = k.burette(0, { liquid: d.liquid || '#dcebe6', alpha: d.alpha, label: d.bur }), m = k.meter([0.29, 0.05, 0], 0.17, 0.085), b1 = k.reagent([-0.2, 0.1, 0], '', '#e6f0ec'), l1 = k.label('', [-0.2, 0.0675, 0.037], 0.05, 0.034), clearC = '#e8efec'; d.set?.(k, b, T);
      k.tap(T.tap, () => b.set('tap', b.p.tap ? 0 : 1), 0.03); k.tap(T.fl.g, () => b.act('drop'), 0.045, [0, 0, 0.04]);
      return (u, dt, s) => { const [c, a] = d.tint(b, s.V), after = d.tint(b, d.Ve(b) + 0.2); T.fl.set((d.vol ?? 50) + s.V, c, a); T.update(dt, { V: s.V, flow: b.p.tap, wispA: s.wisp * (s.V < d.Ve(b) ? 0.25 + 0.75 * clamp(s.V / d.Ve(b)) : 0), wispC: d.wisp || after[0] || clearC, t: s.t }); m.set(s.V.toFixed(2), 'mL run in'); l1.set(val(d.flask, b) || 'Sample'); };
    },
  };
}
// The average of the good titres that satisfy f
export const titre = (b, f = () => true) => { const g = b.rows.filter(r => r.ok === 'good' && f(r)); return g.reduce((s, r) => s + r.V, 0) / g.length; };

// Mix in an insulated cup and follow the thermometer. d.dT(b) is the change in temperature; d.add is what goes in.
export function cup(d) {
  const T0 = b => val(d.T0 ?? 20, b), at = (b, u) => T0(b) + d.dT(b) * (1 - Math.exp(-5.5 * ramp(u, 0.3, 1))) * (1 - 0.02 * ramp(u, 0.7, 1)) / (1 - Math.exp(-5.5));
  return {
    T: 5, go: d.go || 'Tip it in and stir', snd: 'pour', at, show: (b, u, r) => [(r?.Tf ?? at(b, u)).toFixed(1), '°C'], sp: [0.22, 0.05, 0], view: { at: [0.03, 0, 0.13], w: 0.66, h: 0.34, az: -4, el: 13, ...d.view },
    live: b => { const u = b.s.fin ? 1 : clamp(b.s.t / 5), pts = []; for (let i = 0; i <= Math.round(u * 40); i++) pts.push([i * 3, at(b, i / 40)]); return { pts, x: 'time / s', y: 'T / °C', note: 'The thermometer in the cup.' }; },
    read: b => { const a = n(T0(b), 0.04, 1), f = n(T0(b) + d.dT(b), 0.05, 1); return { ...d.row?.(b), T0: a, Tf: f, dT: round(f - a, 1) }; }, cols: [...(d.cols || []), ['T0', 'start / °C', 1], ['Tf', 'end / °C', 1], ['dT', 'ΔT / °C', 1]],
    scene(k, b) {
      const c = k.cup([0, 0, 0]), kind = () => val(d.add || 'liquid', b), bk = k.beaker([-0.15, 0, 0], 100), sp = k.spoon(), ht = k.heap([-0.15, -0.02, 0.001]), bl = k.cyl(0.011, 0.03, 'steel', [0, 0, 0]), stream = k.rope(0.0018, k.paint('#cfe3e6')), b1 = k.reagent([-0.27, 0.08, 0], val(d.bottle, b) || ''), l1 = k.label('', [-0.27, 0.0475, 0.037], 0.05, 0.034); let t = 0; d.set?.(k, b);
      return (u, dt) => { t += dt; const K = kind(), go = ramp(u, 0, 0.28), tilt = Math.sin(Math.PI * clamp(go * 1.02)), base = val(d.base ?? 50, b), more = val(d.extra ?? (K === 'liquid' ? 50 : 1), b), a = ramp(u, 0.12, 0.28); c.v.set(base + more * a * (K === 'liquid' ? 1 : 0.3), val(d.color?.(b, u) ?? '#cfe3ea', b), d.alpha?.(b, u) ?? 0.4);
        const f = at(b, u); c.th.set((f - (d.lo ?? 0)) / ((d.hi ?? 60) - (d.lo ?? 0))); c.stir(t, u > 0.28 && u < 0.8); l1.set(val(d.bottle, b) || 'Water');
        bk.g.visible = K === 'liquid'; sp.g.visible = K === 'powder' && go > 0 && go < 1; ht.g.visible = K === 'powder' && go === 0; bl.visible = K === 'metal' || K === 'ice'; stream.mesh.visible = K === 'liquid' && a > 0 && a < 1; const lift = [-0.15 + 0.09 * tilt, 0, 0.13 * tilt];
        if (K === 'liquid') { bk.set(more * (1 - a), val(d.c2 ?? '#cfe3ea', b), 0.4); bk.g.position.set(...lift); bk.g.rotation.y = 1.25 * tilt; stream.set([-0.012, 0, 0.17], [-0.004, 0, 0.01 + c.v.level]); }
        const pc = val(d.c2 ?? '#f4f1e8', b), g = val(d.grams ?? 4, b); if (K === 'powder') { ht.set(g, pc); sp.g.position.set(-0.15 + 0.145 * ramp(go, 0, 0.6), 0, 0.03 + 0.14 * ramp(go, 0, 0.5)); sp.g.rotation.y = -1.3 * ramp(go, 0.6, 0.9); sp.set(g * (1 - ramp(go, 0.6, 1)), pc); }
        if (bl.visible) { bl.material = K === 'ice' ? k.m('clear') : k.m(val(d.metal ?? 'steel', b)); const q = ramp(u, 0, 0.25); bl.position.set(-0.15 * (1 - q), 0, u >= 0.25 ? 0.032 : 0.02 + 0.2 * Math.sin(Math.PI * Math.min(1, q * 0.94))); if (K === 'ice') { bl.scale.setScalar(1 - 0.98 * ramp(u, 0.25, 1)); if (u >= 1) bl.visible = false; } } };
    },
  };
}

// Collect gas in a syringe (or over water) and follow its volume. d.V(b, t) in mL after t seconds of the experiment; d.dur is how long that is.
export function gas(d) {
  const dur = b => val(d.dur ?? 60, b), T = d.T ?? 6, time = b => (b.s.fin ? 1 : clamp(b.s.t / val(T, b))) * dur(b);
  return {
    T, go: d.go || 'Tip the acid in', snd: 'fizz', time, view: { at: [0.02, 0, 0.13], w: 0.86, h: 0.38, az: -4, el: 13, ...d.view }, show: (b, u, r) => [d.V(b, time(b)).toFixed(0), `mL after ${time(b).toFixed(0)} s`], sp: d.over ? [0.36, 0.05, 0] : [0.32, -0.02, 0],
    live: b => { const N = 60, u = b.s.fin ? 1 : clamp(b.s.t / val(T, b)), pts = []; for (let i = 0; i <= Math.round(u * N); i++) pts.push([i / N * dur(b), d.V(b, i / N * dur(b))]); return { pts, x: 'time / s', y: 'gas / mL', note: d.note || 'Gas in the ' + (d.over ? 'cylinder' : 'syringe') + ' as time goes by.' }; },
    scene(k, b) {
      const g = d.over ? k.trough(0, { max: d.max ?? 100 }) : k.gasSyringe(0, { max: d.max ?? 100 }); const b1 = k.reagent([g.x - 0.1, 0.09, 0], ''), l1 = k.label('', [g.x - 0.1, 0.0575, 0.037], 0.05, 0.034); d.set?.(k, b, g);
      return (u, dt) => { const t = u * dur(b), V = d.V(b, t), rate = u > 0 && u < 1 ? (d.V(b, t + 0.5) - V) * 2 : 0; g.fl.set(u > 0 ? val(d.ml ?? 50, b) : 0.01, val(d.color?.(b, u) ?? '#d6e4e2', b), d.alpha?.(b, u) ?? 0.35); g.solid.set(d.solid?.(b, u) ?? 0.8 * (1 - ramp(u, 0, 0.9)), val(d.sc ?? '#c9ced2', b)); d.over ? g.gas(V) : g.sy.set(V); g.update(dt, clamp(rate * 26, 0, 130)); l1.set(val(d.bottle, b) || 'Acid'); };
    },
  };
}

// Heat (or cool) something in a tube and plot its temperature. d.temp(b, t) in °C after t minutes; d.mins is the length of the run.
export function curve(d) {
  const mins = b => val(d.mins ?? 10, b), T = d.T ?? 7, time = b => (b.s.fin ? 1 : clamp(b.s.t / T)) * mins(b);
  return {
    T, time, go: d.go || 'Start the clock', view: { at: [0.04, 0, 0.16], w: 0.7, h: 0.42, az: -4, el: 12, ...d.view }, show: (b) => [d.temp(b, time(b)).toFixed(1), `°C at ${time(b).toFixed(1)} min`], sp: [0.26, 0.02, 0],
    live: b => { const N = 80, u = b.s.fin ? 1 : clamp(b.s.t / T), pts = []; const lo = d.zero ?? 0; for (let i = 0; i <= Math.round(u * N); i++) pts.push([i / N * mins(b), d.temp(b, i / N * mins(b)) - lo]); return { pts, x: 'time / min', y: d.zero ? `T above ${d.zero} °C` : 'T / °C', note: 'The thermometer, plotted as it moves.' }; },
    scene(k, b) {
      const bath = k.beaker([0, 0, 0.055], 400), hp = k.hotplate([0, 0, 0], 0.15); const st = k.stand([0.1, 0.05, 0], 0.4); const cl = k.clamp(st, 0.24, 0.05, 0.011); cl.position.x = -0.1; k.cyl(0.004, 0.1, 'steel', [0.05, 0, 0], 'x', cl); const g = k.group([0, 0.058, 0.09]), tb = k.tube([0, 0, 0], g, 0.16, 0.012), so = k.solid(tb), th = k.thermo([0.002, 0, 0.012], 0.24, g), bub = k.bubbles(16, 0.0024); d.set?.(k, b); const col = d.colors || ['#e9e6da', '#dfe8ea'];
      return (u, dt) => { const t = u * mins(b), T = d.temp(b, t), m = clamp(d.molten(b, t)), hot = d.heat?.(b) ?? 1; bath.set(300, hot > 0 ? '#a9cfda' : '#cfe6f2', 0.3); hp.set(hot > 0 && u > 0 && u < 1 ? 1 : 0); tb.set(6 * m + 0.03, col[1], 0.5); so.set(6 * (1 - m), col[0]); th.set((T - (d.lo ?? 0)) / ((d.hi ?? 100) - (d.lo ?? 0))); bub.update(dt, hot > 0 && u > 0 && u < 1 && T > 60 ? 14 : 0, [0, 0, 0.062], 0.055 + bath.level, 0.03); };
    },
  };
}
