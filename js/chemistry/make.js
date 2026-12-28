// Shorthand for writing a chemistry experiment in a few dozen lines. make() turns it into a full level.
import { round, jitter, between, pickOne, lineFit } from './chem.js';
export { round, jitter, between, pickOne, lineFit };
export const n = (v, sigma, d) => round(v + jitter(sigma), d);        // a reading: true value, instrument error, decimals
export const S = (id, label, unit, min, max, step, d = 0, o = {}) => ({ id, label, unit, min, max, step, d, ...o });
export const O = (id, label, opts, o = {}) => ({ id, label, opts: opts.map(q => Array.isArray(q) ? q : [q, String(q)]), ...o });
export const since = (b, f = () => true) => b.rows.slice(b.flags.mark || 0).some(f);
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const last = (b, f) => b.rows.filter(f || (() => true)).at(-1);
export const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
export const ramp = (u, a, b) => clamp((u - a) / (b - a));             // 0 before a, 1 after b
export const val = (f, b) => typeof f === 'function' ? f(b) : f;

// Steps. `tries` lists settings that complete the step; the tests play them.
export const W = (t, opts, a, why) => ({ k: 'predict', t, opts, a, why });
export const M = (t, of, count, tries, o = {}) => ({ k: 'measure', t, of, n: count, gap: 1e-6, tries, ...o });
export const F = (t, x, y, origin, gunit, o = {}) => ({ k: 'fit', t, x: { label: x[0], f: x[1] }, y: { label: y[0], f: y[1] }, origin, gunit, ...o });
export const P = (t, x, y, opts, a, why, o = {}) => ({ k: 'plot', t, x: { label: x[0], f: x[1] }, y: { label: y[0], f: y[1] }, opts, a, why, ...o });
export const Q = (t, sym, unit, ans, work, say, o = {}) => ({ k: 'calc', t, sym, unit, ans, work, say, tol: 0.03, ...o });
export const D = (t, tries, o = {}) => ({ k: 'do', t, tries, done: b => since(b), ...o });
export const X = (t, tries, done, miss, say, o = {}) => ({ k: 'challenge', t, tries, done: b => since(b, r => done(r, b)), miss: b => b.rows.length > (b.flags.mark || 0) ? typeof miss === 'function' ? miss(b.rows.at(-1), b) : miss : '', say, ...o });
export const Z = (t, opts, a, why, o = {}) => ({ k: 'choose', t, opts, a, why, ...o });

// How far a run has gone, from 0 to 1. It stays at 1 when the run is over.
export const prog = (b, T) => b.s.fin ? 1 : b.s.t ? clamp(b.s.t / T) : 0;

const closer = v => ({ ...v, w: v.w * 0.86, h: v.h * 0.86 });

export function make(d) {
  const T = b => val(d.T ?? 2.5, b), write = b => { for (const r of [d.read(b)].flat()) if (r) b.record(r); };
  const finish = b => { b.s.fin = true; b.s.run = false; if (d.done) b.sound(d.done); write(b); };
  const { p, ctl, cols, ch, tag, exam, ...rest } = d;
  return {
    ...rest, chapter: ch, tagline: tag, params: p || {}, controls: ctl || [], columns: cols, exam: exam.map(q => Array.isArray(q[1]) ? { q: q[0], opts: q[1], a: q[2], why: q[3] } : { q: q[0], ans: q[1], unit: q[2], why: q[3], tol: q[4] ?? 0.025 }),
    speeds: d.speeds ?? (d.T === 0 ? [] : [1, 4]), view: closer({ at: [0, 0, 0.13], w: 0.85, h: 0.4, az: -5, el: 14, ...d.view }),
    ready(b) { b.s = { run: false, t: 0, fin: false }; d.init?.(b); },
    change(b, k) { if (d.change?.(b, k) !== true) b.rebuild(); },
    tick(b, dt) { d.tick?.(b, dt); if (!b.s.fin && (d.end ? d.end(b) : b.s.t >= T(b))) finish(b); },
    actions: d.acts || [{ id: 'go', label: d.go || 'Begin', run(b) { b.rebuild(); d.start?.(b); b.sound(d.snd || 'click'); if (d.T === 0) finish(b); else b.running = true; } }],
    // form(b) names the shape of the apparatus. When it changes, the bench is cleared and built again.
    scene(k, b) {
      let box, up, form;
      const build = () => { form = d.form?.(b); box = d.show && k.meter(d.sp || [0.3, 0.05, 0], d.sw || 0.17, (d.sw || 0.17) * 0.52); const r = d.scene(k, b); up = typeof r === 'function' ? { update: r } : r || { update() {} }; };
      build();
      return {
        reset() { up.reset?.(); }, row(r) { up.row?.(r); },
        update(dt) {
          if (d.form && d.form(b) !== form) { k = k.stage.clear(); build(); }
          const u = prog(b, T(b)); up.update(u, dt, b.s); if (box) { const [a, s] = d.show(b, u, b.s.fin ? b.rows.at(-1) : null); box.set(String(a), s); }
        },
      };
    },
  };
}
