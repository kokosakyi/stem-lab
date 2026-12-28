// Experiments that share a method share their apparatus and their arithmetic. Each function here returns the
// settings, the working and the staging for one family; an experiment adds its own chemistry, steps and lesson.
import { S, O, n, round, clamp, ramp, val, last, jitter } from './make.js';

// Drop a reagent into a sample and look. d.S and d.R list the samples and the reagents: id → [name, colour, strength].
// d.look(sample, reagent, b) says what is seen: { see, c: [colour, strength], ppt: colour, fizz: 0 to 1, gas: colour, glow }.
// With d.foam, `foam` (0 to 1) in the look stands on the liquid. The last six tubes stay in the rack.
export function tubes(d) {
  const look = (s, r, b) => d.look(s, r, b) || { see: 'no change' }, one = !d.R || Object.keys(d.R).length < 2, r0 = Object.keys(d.R)[0];
  const N = d.keep ?? 6, find = (o, name) => Object.keys(o).find(q => o[q][0] === name);
  return {
    T: 3, go: d.go || 'Add the reagent', snd: 'drip', p: { s: Object.keys(d.S)[0], r: r0, ...d.p }, view: { at: [0.02, 0, 0.1], w: 0.62, h: 0.29, az: -4, el: 12, ...d.view },
    ctl: [O('s', d.sName || 'Sample', Object.entries(d.S).filter(([, v]) => !v.hide).map(([q, v]) => [q, v[0]])), ...(one ? [] : [O('r', d.rName || 'Reagent', Object.entries(d.R).map(([q, v]) => [q, v[0]]))]), ...(d.more || [])],
    cols: one ? [['s', d.sCol || 'sample'], ['see', 'what you see']] : [['s', d.sCol || 'sample'], ['r', d.rCol || 'added'], ['see', 'what you see']],
    read: b => ({ s: d.S[b.p.s][0], r: d.R[b.p.r][0], sk: b.p.s, rk: b.p.r, see: look(b.p.s, b.p.r, b).see, ...d.extra?.(b) }),
    scene(k, b) {
      const side = 0.225 + Math.max(0, N - 7) * 0.019, rk = k.rack(N, [-0.03, 0, 0]), fizz = k.bubbles(30, 0.0013), puff = k.haze([0, 0, 0], 0.0084, 0.045), dr = k.dropper(), glow = k.glow([0, 0, 0], 0.05), hot = k.glow([0, 0, 0], 0.05);
      const bs = k.reagent([-side - 0.03, 0.05, 0], '', '#dfe9e4'), br = k.reagent([side - 0.01, 0.05, 0], '', '#dfe9e4'), sl = k.label('', [-side - 0.03, 0.0175, 0.037], 0.05, 0.034), rl = k.label('', [side - 0.01, 0.0175, 0.037], 0.05, 0.034); d.set?.(k, b);
      const foam = d.foam && rk.tubes.map(t => { const o = k.cyl(0.0085, 1, k.paint('#fbfbf8', { roughness: 1 }), [0, 0, 0], 'z', t.g); o.visible = false; return o; });
      const paint = (t, s, r, u) => {
        const [, c0, a0 = 0.35] = d.S[s], [, rc = '#dfe9e4', ra = 0.3] = d.R[r], q = look(s, r, b), done = ramp(u, 0.35, 0.8), into = ramp(u, 0.25, 0.4), c1 = q.c?.[0] ?? c0, a1 = q.c?.[1] ?? a0, solid0 = d.S[s][3];
        const cloud = q.ppt ? Math.sin(Math.PI * ramp(u, 0.3, 1.25)) : 0; t.set((solid0 ? 0.02 : 7) + 3 * into + (solid0 ? 7 * into : 0), k.mixc(k.mixc(c0, solid0 && into > 0 ? rc : c0, 1), q.ppt && cloud > 0.05 ? q.ppt : c1, q.ppt && cloud > 0.05 ? Math.max(cloud * 0.8, done * (q.c ? 0.5 : 0)) : done), Math.max(a0 + (a1 - a0) * done, cloud * 0.92));
        t.solid.set(solid0 ? 0.8 * (1 - (q.eats ?? 0) * done) : q.ppt ? 1.7 * ramp(u, 0.45, 1) : 0, solid0 && !q.ppt ? (q.turns ? k.mixc(solid0, q.turns, done) : solid0) : q.ppt);
        const i = rk.tubes.indexOf(t), h = 0.07 * (q.foam || 0) * done; if (foam) { foam[i].visible = h > 0.001; foam[i].scale.z = Math.max(h, 0.001); foam[i].position.z = t.level + h / 2; } return q;
      };
      let time = 0;
      return (u, dt, s) => {
        time += dt; const rows = b.rows.slice(-(u > 0 && u < 1 ? N - 1 : N)), live = u > 0 && u < 1 ? rows.length : -1;
        rk.tubes.forEach((t, i) => { if (i < rows.length) { const r = rows[i]; if (!d.S[r.sk]) return; paint(t, r.sk, r.rk, 1); t.tag.set(r.tag ?? r.s); } else if (i === live) { paint(t, b.p.s, b.p.r, u); t.tag.set(d.S[b.p.s][0]); } else { t.set(0); t.solid.set(0); t.tag.set(''); if (foam) foam[i].visible = false; } });
        const at = live >= 0 ? live : Math.max(0, rows.length - 1), x = rk.tubes[at].x, q = live >= 0 ? look(b.p.s, b.p.r, b) : rows.length ? look(rows.at(-1).sk, rows.at(-1).rk, b) : {}, on = live >= 0 ? ramp(u, 0.35, 0.5) : 0, lz = 0.012 + rk.tubes[at].level;
        fizz.update(dt, live >= 0 ? 60 * (q.fizz || 0) * on : 14 * (q.fizz || 0) * (rows.length ? 1 : 0), [x, 0, 0.016], lz, 0.005); puff.o.position.set(x, 0, lz + 0.026); puff.set(q.gas ? 0.4 * (live >= 0 ? on : 1) : 0, q.gas || '#fff'); glow.o.position.set(x, -0.02, lz + 0.03); glow.set(q.glow ? Math.sin(Math.PI * on) * 0.8 : 0, q.glow);
        const flame = d.R[b.p.r][3]; hot.o.position.set(x, -0.03, 0.02); hot.set(flame && live >= 0 ? 0.9 * Math.sin(Math.PI * clamp(u * 1.1)) * (0.9 + 0.1 * Math.sin(time * 19)) : 0, '#ff9a3c'); dr.g.visible = !flame && live >= 0 && u < 0.5; dr.g.position.set(x, 0, 0.15 + 0.06 * (1 - ramp(u, 0, 0.15)) + 0.08 * ramp(u, 0.38, 0.5)); dr.set(d.R[b.p.r][1] || '#dfe9e4', 1 - ramp(u, 0.15, 0.38)); dr.drop(u > 0.15 && u < 0.38 ? 0.09 * ((u * 26) % 1) : 0);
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
      { id: 'read', label: 'Read the burette', when: b => !b.s.read && b.s.V > 0.5, run(b) { if (b.p.tap) b.set('tap', 0); const s = b.s; if (!turned(b, s.V)) return b.tell(d.notYet || 'The colour has not changed for good yet, so this is not the end point. Keep adding.'); s.read = true; const off = s.V - d.Ve(b); b.record({ i: b.rows.length + 1, ...d.row?.(b), V: round(s.V + jitter(0.012), 2), ok: off > (d.over ?? 0.2) ? 'overshot' : 'good' }); } },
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
      const g = d.over ? k.trough(0, { max: d.max ?? 100 }) : k.gasSyringe(0, { max: d.max ?? 100 }); const b1 = k.reagent([g.x - 0.1, 0.09, 0], ''), l1 = k.label('', [g.x - 0.1, 0.0575, 0.037], 0.05, 0.034), more = d.set?.(k, b, g);
      return (u, dt) => { more?.(u, dt); const t = u * dur(b), V = d.V(b, t), rate = u > 0 && u < 1 ? (d.V(b, t + 0.5) - V) * 2 : 0; g.fl.set(u > 0 ? val(d.ml ?? 50, b) : 0.01, val(d.color?.(b, u) ?? '#d6e4e2', b), d.alpha?.(b, u) ?? 0.35); g.solid.set(d.solid?.(b, u) ?? 0.8 * (1 - ramp(u, 0, 0.9)), val(d.sc ?? '#c9ced2', b)); d.over ? g.gas(V) : g.sy.set(V); g.update(dt, clamp(rate * 26, 0, 130)); l1.set(val(d.bottle, b) || 'Acid'); };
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

// One beaker on the bench, on a hotplate (d.hot) or on a balance (d.mass). d.look(b, u) says how it stands at time u:
// { ml, c, a: colour and strength, solid: mL lying at the bottom, sc: its colour, fizz, steam, heat, glow, float: [mL, colour, strength] }
export function pot(d) {
  return {
    T: d.T ?? 3.5, go: d.go || 'Begin', snd: d.snd || 'pour', view: { at: [0.03, 0, 0.1], w: 0.62, h: 0.3, az: -4, el: 14, ...d.view },
    scene(k, b) {
      const hp = d.hot && k.hotplate([0, 0, 0], 0.15), bal = d.mass && k.balance([0, -0.02, 0]), v = k.beaker([0, 0, hp ? 0.05 : bal ? 0.067 : 0], d.size ?? 250), so = k.solid(v), z0 = v.g.position.z, fl = k.mesh(new k.THREE.CylinderGeometry(1, 1, 1, 40).rotateX(Math.PI / 2), k.paint('#eee', { transparent: true, opacity: 0.85 }), [0, 0, 0], v.g);
      const bub = k.bubbles(60, 0.0018), st = k.steam(24), gl = k.glow([0, -0.04, z0 + 0.04], 0.09), rod = k.cyl(0.0024, v.top * 1.9, 'glass', [0, 0, 0]); const bs = (d.bottles || []).map(([t, c, a], i) => k.reagent([i % 2 ? 0.16 + 0.04 * i : -0.17 - 0.035 * i, 0.07, 0], t, c || '#dfe9e4', { alpha: a ?? 0.4 })); const more = d.set?.(k, b, v); let t = 0;
      return (u, dt, s) => {
        t += dt; const q = d.look(b, u, s), on = u > 0 && u < 1; v.set(q.ml ?? 120, q.c ?? '#cfe3e6', q.a ?? 0.4); so.set(q.solid || 0, q.sc || '#f2efe6'); hp?.set(q.heat || 0); bal?.set(d.mass(b, u, s));
        fl.visible = !!q.float?.[0]; if (fl.visible) { const h = v.height((q.ml ?? 120) + q.float[0]) - v.level, r = v.radius(v.level + h / 2) * 0.99; fl.scale.set(r, r, Math.max(0.001, h)); fl.position.z = v.level + h / 2 + 0.002; fl.material.color.set(q.float[1]); fl.material.opacity = q.float[2] ?? 0.85; }
        bub.update(dt, 90 * (q.fizz || 0), [0, 0, z0 + 0.006], z0 + v.level, v.radius(0.01) * 0.8); st.update(dt, 12 * (q.steam || 0), [0, 0, z0 + v.level], z0 + v.top + 0.1, 0.02); gl.set(q.glow?.[1] || 0, q.glow?.[0]); const w = q.stir && on ? 0.02 : 0; rod.visible = !!q.stir; rod.position.set(0.012 + w * Math.cos(t * 9), w * Math.sin(t * 9), z0 + v.top); rod.rotation.y = 0.18; more?.(u, dt, s, q);
      };
    },
  };
}

// Paper or thin-layer chromatography. d.spots(b) → [[x 0..1, Rf, colour, strength]], d.names(b) → labels under the baseline.
export const sheet = d => ({
  T: 5, go: d.go || 'Lower it into the solvent', snd: 'pour', done: 'tick', view: { at: [0.02, 0, 0.1], w: 0.5, h: 0.25, az: 0, el: 7, ...d.view }, front: 0.82,
  scene(k, b) { const j = k.chroma([0, 0, 0]), pan = k.panel([0.2, 0.05, 0], 0.17, 0.22, { px: 420 }); d.set?.(k, b); (d.bottles || [['Solvent', '#dfe9e4']]).forEach(([t, c], i) => k.reagent([-0.14 - 0.08 * i, 0.04, 0], t, c)); const F = 0.82;
    return u => { const f = F * Math.sqrt(ramp(u, 0.05, 1)), sp = d.spots(b), nm = d.names(b); j.draw(f, sp.map(([x, r, c, a = 0.8]) => [x, r * f, d.hide?.(b, u) ? '#f1ecdf' : c, a]), nm, d.bg || '#f7f3e8');
      pan.draw(u >= 1 ? JSON.stringify([sp, nm, d.hide?.(b, u)]) : 'w', (g, W, H) => { if (u < 1) return k.text(g, 'the dried paper', W / 2, H / 2, 40); const y0 = H - 90, L = H - 170; g.strokeStyle = '#8a8578'; g.lineWidth = 3; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(70, y0 - L); g.lineTo(W - 20, y0 - L); g.stroke(); g.setLineDash([]); g.beginPath(); g.moveTo(70, y0); g.lineTo(W - 20, y0); g.stroke(); k.text(g, 'front', 118, y0 - L - 12, 28); for (let i = 0; i <= 10; i++) { g.fillStyle = '#555'; g.fillRect(56, y0 - L * i / 10, 14, 2); if (i % 2 === 0) k.text(g, (i / 10).toFixed(1), 30, y0 - L * i / 10 + 9, 26); } nm.forEach((s, i) => k.text(g, s, 80 + (i + 0.5) / nm.length * (W - 110), H - 44, 30)); if (d.hide?.(b, u)) return; for (const [x, r, c, a = 0.8] of sp) { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.ellipse(80 + x * (W - 110), y0 - r * L, 19, 13, 0, 0, 7); g.fill(); g.globalAlpha = 1; } }); }; },
});

// Distillation. d.temp(b, V) is the vapour temperature when V mL has come over; d.end(b) the volume collected; d.rec(b, V) → [colour, strength].
export const still = d => ({
  T: 6, go: d.go || 'Light the burner', snd: 'sizzle', done: 'tick', view: { at: [0.02, 0.02, d.column ? 0.28 : 0.2], w: 0.78, h: d.column ? 0.6 : 0.46, az: -3, el: 9, ...d.view }, show: (b, u, r) => { const V = val(d.max, b) * ramp(u, 0.15, 1); return [u < 0.15 ? (20 + (d.temp(b, 0) - 20) * u / 0.15).toFixed(1) : (r?.T ?? d.temp(b, V)).toFixed(1), `°C, ${V.toFixed(0)} mL over`]; }, sp: [0.33, -0.02, 0],
  live: d.plot === false ? undefined : b => { const M = val(d.max, b), u = b.s.fin ? 1 : ramp(clamp(b.s.t / 6), 0.15, 1), pts = []; for (let i = 0; i <= Math.round(u * 60); i++) pts.push([i / 60 * M, d.temp(b, i / 60 * M)]); return { pts, x: 'collected / mL', y: 'T / °C', note: 'The thermometer at the top of the flask.' }; },
  scene(k, b) { const q = k.still(0, { column: d.column }); d.set?.(k, b, q);
    return (u, dt) => { const M = val(d.max, b), V = M * ramp(u, 0.15, 1), P0 = val(d.pot ?? 100, b), [c, a] = val(d.liquid || ['#cfe3e6', 0.4], b), r = d.rec?.(b, V) || ['#dfeae8', 0.35]; q.fl.set(P0 - V, d.pots?.(b, V) || c, a); q.rec.set(V + 0.01, r[0], r[1]); q.th.set(u < 0.15 ? 0.1 : (d.temp(b, V) - 0) / 120); q.update(dt, u > 0 && u < 1 ? 0.8 : 0, u > 0.15 && u < 1 ? 1 : 0); }; },
});

// A crucible heated on a triangle. d.look(b, u) → { heap: grams, c: colour, glow, lid }, and d.weigh(b, u) the reading of the balance.
export const roast = d => ({
  T: 4.5, go: d.go || 'Heat it strongly', snd: 'sizzle', done: 'tick', view: { at: [0.06, 0, 0.13], w: 0.62, h: 0.32, az: -4, el: 13, ...d.view },
  scene(k, b) { const c = k.crucible(-0.08), bal = k.balance([0.17, 0, 0]), st = k.steam(20); d.set?.(k, b, c);
    return (u, dt) => { const away = u === 0 || u >= 0.86, q = d.look(b, u), g = c.g.position; g.set(...(away ? [0.17, 0.02, 0.066] : [-0.08, 0, 0.156])); c.lid.visible = q.lid !== false; c.lid.position.z = 0.035 + (q.lift || 0); c.lid.rotation.y = q.lift ? 0.25 : 0; c.h.set(q.heap ?? 2, q.c); c.glow.set(q.glow || 0, q.gc); c.update(dt, away ? 0 : 0.95); st.update(dt, 14 * (away ? 0 : q.steam || 0), [-0.08, 0, 0.2], 0.32, 0.012); bal.set(away ? d.weigh(b, u).toFixed(2) + ' g' : '0.00 g', away ? '' : 'waiting'); }; },
});

// Electrolysis with two rods in a beaker. d.run(b, t) after t seconds of current → { left, right: thickness 0..1, lc, rc: colours, bl, br: bubbles, c, a: colour of the solution }.
export const lysis = d => ({
  T: 4, go: d.go || 'Switch on', snd: 'click', done: 'tick', view: { at: [0.09, 0, 0.09], w: 0.62, h: 0.28, az: -4, el: 12, ...d.view },
  form: d.form, scene(k, b) { const e = k.electro([-0.02, 0, 0], { left: val(d.leftRod ?? 'black', b), right: val(d.rightRod ?? 'black', b) }), l1 = k.label('−', [-0.09, -0.03, 0.02], 0.03, 0.024), l2 = k.label('+', [0.05, -0.05, 0.02], 0.03, 0.024); const more = d.set?.(k, b, e);
    return (u, dt) => { more?.(u, dt); const q = d.run(b, u), on = u > 0 && u < 1; e.els[0].o.material = k.m(val(d.leftRod ?? 'black', b)); e.els[1].o.material = k.m(val(d.rightRod ?? 'black', b)); e.bk.set(180, q.c ?? '#d6e6e6', q.a ?? 0.35); e.plate(0, q.left || 0, q.lc); e.plate(1, q.right || 0, q.rc); e.update(dt, on ? 45 * (q.bl || 0) : 0, on ? 45 * (q.br || 0) : 0); e.meter.set(on || u >= 1 ? val(d.amps, b).toFixed(2) + ' A' : '0.00 A', d.clock ? `${Math.round(u * d.clock(b))} min` : ''); }; },
});
