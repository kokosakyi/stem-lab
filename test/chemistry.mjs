// Plays every short-form chemistry experiment through, step by step, exactly as its instructions say, on the same
// code the page uses. It also sets every lesson in type and builds every bench, with a stand-in for the screen.
// node test/chemistry.mjs [chapter or id ...]
import { registerHooks } from 'node:module';
registerHooks({ resolve: (name, ctx, next) => next(name === 'three' ? new URL('../lib/three.module.js', import.meta.url).href : name, ctx) });
const ctx2d = () => new Proxy({ measureText: t => ({ width: String(t).length * 5 }), createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }) }, { get: (o, k) => k in o ? o[k] : () => {}, set: () => true });
globalThis.matchMedia = () => ({ matches: false }); globalThis.document = { createElement: () => ({ getContext: ctx2d }), createElementNS: () => ({ getContext: ctx2d }) };
const { Bench } = await import('../js/chemistry/bench.js'), { lineFit } = await import('../js/chemistry/chem.js'), { right } = await import('../js/marking.js');
const { lessonBlocks } = await import('../js/book.js'), { default: R } = await import('../js/chemistry/index.js'), { Stage } = await import('../js/stage.js'), THREE = await import('three');
const { levels, syllabus } = R;
// a bench with materials and a kit of parts, but no canvas
const stage = Object.assign(Object.create(Stage.prototype), { theme: R.theme, scene: new THREE.Scene(), drags: [], w: 1200, h: 800 }); stage.mats();
const parts = rig => { let q = 0; rig.traverse(o => { if (o.isMesh || o.isSprite) q++; for (const v of [o.position.x, o.position.y, o.position.z, o.scale.x, o.scale.y, o.scale.z]) if (!Number.isFinite(v)) throw new Error('a part of the bench has no place'); }); return q; };
const only = process.argv.slice(2), val = (f, b) => typeof f === 'function' ? f(b) : f;
let bad = 0, played = 0;
const ROUNDS = 4;
for (const L of levels) {
  if (!L.exam || (only.length && !only.includes(L.id) && !only.includes(String(L.chapter)))) continue;
  const fail = m => { bad++; console.log('FAIL', L.id.padEnd(14), m); }, clean = (s, what) => { if (/NaN(?!O)|undefined|Infinity|null/.test(String(s))) fail(`${what}: ${String(s).slice(0, 140)}`); };
  if (!syllabus[L.chapter - 1][1].includes(L.id)) fail('wrong chapter');
  L.exam.forEach((q, i) => { if (q.opts ? !(q.a >= 0 && q.a < q.opts.length) : !Number.isFinite(q.ans)) fail(`exam ${i + 1} has no valid answer`);
    if (!q.opts) { const nums = q.why.replace(/ (?=\d{3})/g, '').replace(/−/g, '-').match(/-?\d+(\.\d+)?/g)?.map(Number) || []; if (!nums.some(v => Math.abs(v - q.ans) <= Math.max(Math.abs(q.ans) * 0.03, 1e-9))) fail(`exam ${i + 1}: ${q.ans} is not in “${q.why}”`); } });
  if (L.exam.length !== 4) fail('exam must have 4 questions');
  if (L.steps.length < 4 || !L.lesson || L.lesson.length < 5) fail('too short');
  try { const text = lessonBlocks(R, L).blocks.join(''); if (/NaN(?!O)|undefined|\[\[|\]\]|\$/.test(text)) fail('lesson: ' + text.match(/.{60}(NaN|undefined|\[\[|\]\]|\$).{0,40}/)?.[0]); if (!/<figure|<table/.test(text)) fail('lesson has no figure'); } catch (e) { fail('lesson: ' + e.message); }
  const t0 = performance.now();
  for (let round = 0; round < ROUNDS; round++) {
    let b; try { b = new Bench(L); } catch (e) { fail('cannot be built: ' + e.message.slice(0, 200)); break; }
    const start = Object.fromEntries(L.controls.map(c => [c.id, b.p[c.id]]));
    for (const c of L.controls) if (start[c.id] === undefined) fail(`control ${c.id} has no starting value`);
    const inRange = (k, v) => { const c = L.controls.find(q => q.id === k); if (!c) return true; if (c.opts) return c.opts.some(o => o[0] === v); const hi = val(c.max, b); return v >= c.min - 1e-9 && v <= hi + 1e-9 && Math.abs((v / c.step) - Math.round(v / c.step)) < 1e-6; };
    const run = t => { for (const k in t) { if (k[0] === '_') continue; if (!L.controls.some(c => c.id === k)) fail(`try sets ${k}, which has no control`); else if (!inRange(k, t[k])) fail(`try ${k}=${t[k]} is out of range`); if ((b.locks || []).includes(k) && b.p[k] !== t[k]) fail(`try ${k} is locked`); b.set(k, t[k]); }
      const n = b.rows.length; if (L.bot) L.bot(b, t); else b.act((t._act && L.actions.find(a => a.id === t._act) || L.actions.find(a => !a.when || a.when(b))).id); let time = 0; while (b.running && time < 400 && !b.s.fin && (L.rec || b.rows.length === n || time < 0.2)) { b.advance(0.05); time += 0.05; if (Math.round(time * 20) % 12 === 0) look(); } look(); if (time >= 400) fail('run never ends'); };
    const count = s => { const key = typeof s.of === 'function' ? s.of : r => r[s.of], out = []; b.rows.forEach((r, i) => { if (s.where && !s.where(r, i, b)) return; const v = key(r); if (!out.some(o => typeof v === 'number' ? Math.abs(o - v) < (s.gap ?? 1e-6) - 1e-9 : o === v)) out.push(v); }); return out.length; };
    let sc = null; const look = () => { if (round) return; try { sc ??= L.scene(stage.clear(), b); sc.update(0.05); sc.update(0.05); if (parts(stage.rig) < 3) fail('bench is empty'); } catch (e) { fail('bench: ' + e.stack.split('\n').slice(0, 3).join(' ')); sc = { update() {} }; } };
    try {
      look(); L.steps.forEach((s, i) => {
        const at = `step ${i + 1}`; b.flags.mark = b.rows.length; for (const k in s.set || {}) { if (!inRange(k, s.set[k])) fail(`${at} sets ${k}=${s.set[k]} out of range`); b.set(k, s.set[k]); } s.enter?.(b); b.locks = s.lock || [];
        for (const k of b.locks) if (!L.controls.some(c => c.id === k)) fail(`${at} locks ${k}, which has no control`);
        clean(val(s.t, b), at); for (const h of s.hints ?? [s.hint ?? '']) clean(val(h, b), `${at} hint`);
        if (s.k === 'predict' || s.k === 'choose' || s.k === 'plot') { const a = val(s.a, b); if (!(a >= 0 && a < s.opts.length)) fail(`${at} answer index ${a}`); if (s.k === 'predict' && !L.steps.slice(i + 1).some(q => q.reveal)) fail(`${at} wager is never settled`); if (s.k !== 'predict' && !s.why && !s.say) fail(`${at} has no explanation`); }
        if (s.k === 'measure' || s.k === 'do' || s.k === 'challenge') {
          const ok = () => s.k === 'measure' ? count(s) >= s.n && (!s.also || s.also(b)) : s.done(b), tries = val(s.tries, b) || [];
          if (s.k !== 'measure' && ok()) fail(`${at} is complete before anything is done`);
          for (const t of tries) { run(t); if (s.k === 'challenge' && !ok()) clean(s.miss(b), `${at} miss`); } for (let j = 0; j < (s.auto || 0); j++) run({});
          if (!ok()) fail(`${at} not completed by its tries${s.k === 'measure' ? `, ${count(s)} of ${s.n}` : `, last row ${JSON.stringify(b.rows.at(-1))}`}`);
        }
        if (s.k === 'fit' || s.k === 'plot') { const pts = b.rows.filter((r, j) => !s.where || s.where(r, j, b)).map(r => [s.x.f(r), s.y.f(r)]); if (pts.length < 3 || pts.some(p => !p.every(Number.isFinite))) fail(`${at} points ${JSON.stringify(pts)}`); if (pts.some(p => p[0] < -1e-9 || p[1] < -1e-9)) fail(`${at} has points off the paper ${JSON.stringify(pts)}`);
          if (s.curve) { const f = s.curve(b, pts); for (const p of pts) if (!Number.isFinite(f(p[0]))) fail(`${at} curve`); }
          if (s.k === 'fit') { const f = b.fit = lineFit(pts, s.origin), top = Math.max(...pts.map(p => Math.abs(p[1]))), worst = Math.max(...pts.map(p => Math.abs(p[1] - f.m * p[0] - f.c))) / top; if (worst > (s.loose ?? 0.07)) fail(`${at} points miss the line by ${(worst * 100).toFixed(1)}% of full scale`); } }
        if (s.k === 'calc') { const a = val(s.ans, b); if (!Number.isFinite(a)) fail(`${at} answer ${a}`); if (s.truth !== undefined && Math.abs(a - val(s.truth, b)) > val(s.tt, b)) fail(`${at} gives ${a.toPrecision(4)}, truth ${(+val(s.truth, b)).toPrecision(4)}`); const w = s.work?.(b); clean(w, `${at} working`); if (!w) fail(`${at} has no working`);
          else { const nums = w.replace(/ (?=\d{3})/g, '').replace(/−/g, '-').match(/-?\d+(\.\d+)?(e-?\d+)?/g) || []; if (!nums.some(q => right(q, +q, a, s))) fail(`${at} working “${w}” does not reach ${a}`); } }
        clean(val(s.say, b) ?? '', `${at} remark`);
      });
      for (const r of b.rows) for (const c of L.columns) if (r[c[0]] === undefined) fail(`row lacks ${c[0]}`);
      new Bench(L, JSON.parse(JSON.stringify(b.save())));
    } catch (e) { fail(`threw ${e.stack.split('\n').slice(0, 3).join(' ')}`); }
    if (bad > 40) break;
  }
  played++; if (performance.now() - t0 > 6000) console.log('slow', L.id, Math.round(performance.now() - t0), 'ms');
}
const missing = syllabus.flatMap(c => c[1]).filter(id => !levels.some(l => l.id === id));
console.log(`${played} experiments played ${ROUNDS} times. ${bad ? bad + ' problems' : 'All steps completed and all answers agree.'}${missing.length ? ` ${missing.length} still to be written.` : ''}`);
process.exit(bad ? 1 : 0);
