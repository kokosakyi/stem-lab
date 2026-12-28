// Shorthand for writing an experiment in a few dozen lines. make() turns it into a full level.
import { G, rad, round, jitter, lineFit } from './bench.js';
export { G, rad, round, jitter, lineFit };
export const n = (v, sigma, d) => round(v + jitter(sigma), d);        // a reading: true value, instrument error, decimals
export const S = (id, label, unit, min, max, step, d = 0) => ({ id, label, unit, min, max, step, d });
export const O = (id, label, opts) => ({ id, label, opts: opts.map(o => Array.isArray(o) ? o : [o, String(o)]) });
export const since = (b, f = () => true) => b.rows.slice(b.flags.mark || 0).some(f);
export const pickOne = a => a[Math.floor(Math.random() * a.length)];
export const rnd = (a, b, step) => round(a + Math.round(Math.random() * (b - a) / step) * step, 6);
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const last = (b, f) => b.rows.filter(f || (() => true)).at(-1);
export const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
// a MuJoCo model from its bodies; `more` goes after the world (equality, tendon, contact)
export const model = (world, { dt = 0.002, g = `0 0 ${-G}`, opt = '', more = '' } = {}) => `<mujoco><option timestep="${dt}" gravity="${g}" ${opt}/><worldbody>${world}</worldbody>${more}</mujoco>`;
const val = (f, b) => typeof f === 'function' ? f(b) : f;

// Steps. `tries` lists settings that complete the step; the tests play them.
export const W = (t, opts, a, why) => ({ k: 'predict', t, opts, a, why });
export const M = (t, of, count, tries, o = {}) => ({ k: 'measure', t, of, n: count, gap: 1e-6, tries, ...o });
export const F = (t, x, y, origin, gunit, o = {}) => ({ k: 'fit', t, x: { label: x[0], f: x[1] }, y: { label: y[0], f: y[1] }, origin, gunit, ...o });
export const P = (t, x, y, opts, a, why, o = {}) => ({ k: 'plot', t, x: { label: x[0], f: x[1] }, y: { label: y[0], f: y[1] }, opts, a, why, ...o });
export const Q = (t, sym, unit, ans, work, say, o = {}) => ({ k: 'calc', t, sym, unit, ans, work, say, tol: 0.03, ...o });
export const D = (t, tries, o = {}) => ({ k: 'do', t, tries, done: b => since(b), ...o });
export const X = (t, tries, done, miss, say, o = {}) => ({ k: 'challenge', t, tries, done: b => since(b, r => done(r, b)), miss: b => b.rows.length > (b.flags.mark || 0) ? val(typeof miss === 'function' ? () => miss(b.rows.at(-1), b) : miss) : '', say, ...o });
export const Z = (t, opts, a, say, o = {}) => ({ k: 'choose', big: true, t, opts, a, say, ...o });

export function make(d) {
  // An instrument with a dial must write down what its dial shows, so an instant reading is held until a setting changes.
  const instant = d.T === 0, held = b => b.s.held ??= d.read(b), record = b => { const r = instant && d.show ? { ...held(b) } : d.read(b); if (r) b.record(r); };
  return {
    ...d, chapter: d.ch, tagline: d.tag, params: d.p || {}, secret: d.secret || (() => ({})),
    speeds: d.speeds ?? (instant ? [] : [0.25, 1, 4]),
    view: { at: [0, 0, 0.25], w: 1.5, h: 0.75, az: -8, el: 14, ...d.view },
    xml: d.xml, dt: d.dt ?? 0.005, controls: d.ctl || [], columns: d.cols,
    ready(b) { b.s = {}; d.init?.(b); },
    change: d.change,
    pre: d.pre,
    tick(b) {
      if (d.tick) d.tick(b, b.sim.dt);
      if (b.s.fin || instant) return;
      const t = b.sim.time;
      if ((d.T !== undefined && t >= val(d.T, b)) || d.end?.(b, t) || t > 300) { b.s.fin = true; b.s.tf = t; if (d.done) b.sound(d.done); record(b); if (!d.on) b.running = false; }
    },
    actions: d.acts || [{ id: 'go', label: d.go || 'Take the reading', run(b) { b.sound(d.snd || 'click'); if (instant) return record(b); b.rebuild(); d.start?.(b); b.running = true; } }],
    // `form(b)` names the shape of the apparatus. When it changes, the bench is cleared and built again.
    scene(k, b) {
      let box, up, form;
      const build = () => { form = d.form?.(b); box = d.show && k.display(d.sp || [0.55, -0.12, 0], d.sw || 0.2); const r = d.scene(k, b); up = typeof r === 'function' ? { update: r } : r; };
      build();
      return {
        reset() { up.reset?.(); }, row(r) { up.row?.(r); },
        update(dt) {
          if (d.form && d.form(b) !== form) { k = k.again(); build(); }
          up.update(dt); if (box) { const [a, s] = d.show(b, instant ? held(b) : b.s.fin ? last(b) : null); box.set(String(a), s); }
        },
      };
    },
    exam: d.exam.map(q => Array.isArray(q[1]) ? { q: q[0], opts: q[1], a: q[2], why: q[3] } : { q: q[0], ans: q[1], unit: q[2], why: q[3], tol: q[4] ?? 0.025 }),
  };
}
