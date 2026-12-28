// Runs one experiment on the bench: instructions, controls, notebook and marking.
import { Bench } from './bench.js';
import { lineFit } from './chem.js';
import { rich } from '../typeset.js';
import { draw } from '../graph.js';
import { play } from '../sound.js';
import { right } from '../marking.js';

const KIND = { predict: 'Place your wager', do: 'Try it', measure: 'Take readings', fit: 'Draw the graph', plot: 'Study the graph', calc: 'Work it out', choose: 'Decide', challenge: 'The challenge' };
const val = (f, b) => typeof f === 'function' ? f(b) : f;
const show = (v, d) => typeof v === 'number' ? v.toFixed(d ?? 2) : v ?? '';

export class Lab {
  constructor({ root, stage, level, saved, on }) {
    Object.assign(this, { root, stage, level, on });
    this.S = saved?.S ?? { i: 0, miss: 0, pred: null };
    this.speed = level.speeds?.[level.speed ?? 0] ?? 1; this.acted = false;
    const b = this.b = new Bench(level, saved?.bench);
    root.hidden = false;
    root.innerHTML = `<div class="ltop"><button data-a="leave">Put away</button><h2>${level.name}</h2><button data-a="read">Reread the lesson</button></div>
      <div class="deck"><div class="card" aria-live="polite"></div><div class="note"></div><div class="bar"></div></div>`;
    this.card = root.querySelector('.card'); this.note = root.querySelector('.note'); this.bar = root.querySelector('.bar');
    root.querySelector('[data-a=leave]').onclick = () => on.leave(); root.querySelector('[data-a=read]').onclick = () => on.read();
    this.kit = stage.clear(); this.scene = level.scene(this.kit, b); stage.chalk(level.name, level.chalk);
    if (this.scene.row) b.rows.forEach(r => this.scene.row(r));
    b.on = (e, k, v) => this.event(e, k, v);
    this.controls(); this.enter(!saved); this.fitCamera(0);
    this.ro = new ResizeObserver(() => this.fitCamera(0)); this.ro.observe(this.bar); this.ro.observe(root);
  }
  get step() { return this.level.steps[this.S.i]; }

  // ---- what the bench tells us ----
  event(e, k, v) {
    const b = this.b;
    if (e === 'sound') return play(k, v);
    if (e === 'reset') { this.liveN = -1; this.scene.reset?.(); return; }
    if (e === 'tell') { if (!this.done) this.say('info', rich(k)); return; }
    if (e === 'param') { this.sync(); this.acts(); this.acted = true; if (this.waiting()) this.stage.focus = null; return; }
    if (e === 'act') { this.stage.focus = null; this.acted = true; if (!this.done && this.waiting()) this.say(); this.acts(); return; }
    if (e === 'row') { play('pencil'); this.scene.row?.(k); this.notebook(true); }
    if (this.waiting()) this.check(e, k);
    this.on.save();
  }
  waiting() { return !this.done && ['do', 'measure', 'challenge'].includes(this.step.k); }
  distinct() {
    const s = this.step, b = this.b, key = typeof s.of === 'function' ? s.of : r => r[s.of], out = [];
    b.rows.forEach((r, i) => { if (s.where && !s.where(r, i, b)) return; const v = key(r); if (!out.some(o => typeof v === 'number' ? Math.abs(o - v) < (s.gap ?? 1e-6) - 1e-9 : o === v)) out.push(v); });
    return out.length;
  }
  check(e, k) {
    const s = this.step, b = this.b;
    if (s.k === 'measure') { const n = this.distinct(); const c = this.card.querySelector('.count'); if (c) c.textContent = this.tally(n); if (n >= s.n && (!s.also || s.also(b))) this.complete(); else if (n >= s.n && s.also) this.say('info', rich(val(s.hint, b))); return; }
    if (s.done(b)) return this.complete();
    if (s.k === 'challenge' && e === 'row') { const m = s.miss?.(b); if (m) { this.S.miss++; play('wrong'); this.say('bad', rich(m)); } }
  }
  tally(n) { return `${Math.min(n, this.step.n)} of ${this.step.n} recorded`; }

  // ---- instructions ----
  enter(fresh = true) {
    const s = this.step, b = this.b; this.done = false; this.tries = 0; this.acted = false;
    if (fresh) { b.flags.mark = b.rows.length; for (const k in s.set || {}) b.set(k, s.set[k]); s.enter?.(b); }
    b.locks = s.lock || [];
    this.stage.focus = s.focus ? () => s.focus(b) : null;
    this.render(); this.controls(); this.notebook(); this.on.save();
    if (this.waiting()) this.check('enter');
  }
  render() {
    const s = this.step, b = this.b, all = this.level.steps, c = this.card;
    c.innerHTML = `<div class="prog" role="img" aria-label="Step ${this.S.i + 1} of ${all.length}">${all.map((_, i) => `<i class="${i < this.S.i ? 'on' : i === this.S.i ? 'now' : ''}"></i>`).join('')}</div>
      <p class="kind">${s.kind ?? KIND[s.k]}</p><p class="say">${rich(val(s.t, b))}</p><div class="body"></div><div class="out"></div><div class="foot"></div>`;
    this.root.querySelector('.deck').classList.toggle('study', ['fit', 'plot', 'calc', 'choose'].includes(s.k));
    const body = c.querySelector('.body'), foot = c.querySelector('.foot'); c.scrollTop = 0;
    if (s.k === 'measure') body.innerHTML = `<p class="count">${this.tally(this.distinct())}</p>`;
    if (['predict', 'choose', 'plot'].includes(s.k)) { body.innerHTML = s.opts.map((o, i) => `<button class="opt" data-i="${i}">${rich(o)}</button>`).join(''); body.onclick = e => { const o = e.target.closest('.opt'); if (o && !o.disabled) this.choose(+o.dataset.i, o); }; }
    if (s.k === 'calc') {
      body.innerHTML = `<form class="ansr"><label for="ans">${rich(s.sym)} =</label><input id="ans" inputmode="decimal" autocomplete="off"><span>${s.unit}</span><button class="big">Check</button></form>`;
      body.firstChild.onsubmit = e => { e.preventDefault(); this.answer(body.querySelector('input')); };
    }
    if (s.k === 'fit') { body.innerHTML = '<p class="grad"></p><button class="big">Check my line</button>'; body.querySelector('button').onclick = () => this.checkLine(); }
    const hints = s.hints ?? (s.hint ? [s.hint] : []);
    if (hints.length && s.k !== 'predict') { let n = 0; const h = document.createElement('button'); h.className = 'link'; h.textContent = 'Give me a hint'; h.onclick = () => { const p = document.createElement('p'); p.className = 'hint'; p.innerHTML = rich(val(hints[n++], b)); foot.insertBefore(p, h); if (n >= hints.length) h.remove(); else h.textContent = 'Another hint'; }; foot.append(h); }
  }
  say(kind, html) { this.card.querySelector('.out').innerHTML = html ? `<div class="fb ${kind}">${html.split('\n').map(p => `<p>${p}</p>`).join('')}</div>` : ''; }
  complete(extra = '') {
    if (this.done) return; const s = this.step, b = this.b; this.done = true; this.stage.focus = null; this.stopAt = null;
    let text = extra; const line = val(s.say, b);
    if (s.reveal && this.S.pred) { const p = this.level.steps[this.S.pred.i], ok = this.S.pred.c === p.a; text += rich(`${ok ? 'You called it.' : `You wagered “${p.opts[this.S.pred.c]}”. The answer is “${p.opts[p.a]}”.`} ${p.why}`) + '\n'; }
    if (line) text += rich(line); if (!text) text = s.k === 'challenge' ? 'Splendid work.' : 'Good. That is in the notebook.';
    play(s.k === 'challenge' || s.big ? 'fanfare' : 'right'); this.say('good', text.trim());
    const foot = this.card.querySelector('.foot'), last = this.S.i === this.level.steps.length - 1;
    foot.innerHTML = `<button class="big">${last ? 'Sit the examination' : 'Continue'}</button>`; foot.firstChild.onclick = () => this.next(); foot.firstChild.focus({ preventScroll: true });
    foot.scrollIntoView({ block: 'nearest' });
  }
  next() { if (this.S.i === this.level.steps.length - 1) return this.on.finish(this.S.miss); this.S.i++; this.enter(); }

  choose(i, el) {
    const s = this.step, b = this.b, a = val(s.a, b);
    if (s.need && !s.need(b)) return this.say('info', rich(s.needText));
    if (s.k === 'predict') { this.S.pred = { i: this.S.i, c: i }; el.classList.add('mine'); this.card.querySelectorAll('.opt').forEach(o => o.disabled = true); play('click'); this.done = true; this.say('info', 'Your wager is written down. A wrong one costs you nothing. Now let the experiment decide.');
      const f = this.card.querySelector('.foot'); f.innerHTML = '<button class="big">Continue</button>'; f.firstChild.onclick = () => this.next(); f.firstChild.focus({ preventScroll: true }); this.on.save(); return; }
    if (i === a) { el.classList.add('yes'); this.card.querySelectorAll('.opt').forEach(o => o.disabled = true); this.solved = true; this.notebook(); this.solved = false; this.complete(s.why ? rich(val(s.why, b)) + '\n' : ''); }
    else { el.classList.add('no'); el.disabled = true; this.S.miss++; play('wrong'); this.say('bad', s.hint ? rich(val(s.hint, b)) : 'Not that one. Look at your notebook again.'); this.on.save(); }
  }
  answer(input) {
    const s = this.step, b = this.b; if (this.done) return;
    if (s.need && !s.need(b)) return this.say('info', s.needText);
    const raw = input.value.trim().replace(',', '.').replace('−', '-'), v = parseFloat(raw), a = val(s.ans, b);
    if (!Number.isFinite(v)) return this.say('info', 'Write your answer as a number.');
    if (right(raw, v, a, s)) { input.disabled = true; return this.complete(s.work ? rich(s.work(b)) + '\n' : ''); }
    this.tries++; this.S.miss++; play('wrong'); input.select();
    this.say('bad', Math.abs(v) > 1e-9 && Math.abs(Math.abs(v / a) - 1) < 0.02 ? 'The size is right, but check the sign.' : near10(v / a) ? 'The digits are right, but you are out by a power of ten. Check your units.' : v > a ? 'Too large. Check each step and try again.' : 'Too small. Check each step and try again.');
    if (this.tries === 2) { const f = this.card.querySelector('.foot'), k = document.createElement('button'); k.className = 'link'; k.textContent = 'Show me the working'; k.onclick = () => { this.S.miss++; input.value = +a.toPrecision(3); input.disabled = true; this.complete((s.work ? rich(s.work(b)) : `The answer is ${+a.toPrecision(3)} ${s.unit}.`) + '\n'); }; f.append(k); }
    this.on.save();
  }
  points() { const s = this.step, b = this.b; return b.rows.filter((r, i) => !s.where || s.where(r, i, b)).map(r => [s.x.f(r), s.y.f(r)]); }
  checkLine() {
    if (this.done) return; const s = this.step, l = this.line, best = lineFit(this.points(), s.origin), dm = l.m / best.m - 1, dc = (l.c - best.c) / l.Y, b = this.b;
    if (Math.abs(dm) < 0.025 && Math.abs(dc) < 0.025) { b.fit = { m: l.m, c: l.c }; return this.complete(`A good line. Its gradient is ${l.m.toPrecision(4)} ${s.gunit}.\n`); }
    this.tries++; play('wrong');
    this.say('bad', Math.abs(dc) >= 0.025 && !s.origin ? `The left end is too ${dc > 0 ? 'high' : 'low'}. Aim to have as many points above the ruler as below it.` : `The line is too ${dm > 0 ? 'steep' : 'shallow'}. Aim to have as many points above the ruler as below it.`);
    if (this.tries === 2) { const f = this.card.querySelector('.foot'), k = document.createElement('button'); k.className = 'link'; k.textContent = 'Lay the ruler for me'; k.onclick = () => { this.S.miss++; b.fit = best; this.line = { origin: s.origin, y0: best.c, best }; this.notebook(); this.complete(`The line of best fit has gradient ${best.m.toPrecision(4)} ${s.gunit}.\n`); }; f.append(k); }
  }

  // ---- notebook ----
  notebook(fresh) {
    const b = this.b, L = this.level, s = this.step, rows = b.rows, graph = s.k === 'fit' || s.k === 'plot';
    const canStrike = s.k === 'measure' && !this.done;
    this.note.innerHTML = `<h3>${graph ? 'Graph' : 'My readings'}</h3>${graph ? '<div class="graph"></div>' : ''}${L.live && !graph ? '<div class="graph live"></div><p class="gcap"></p>' : ''}
      ${rows.length ? `<table${graph || L.live ? ' style="margin-top:10px"' : ''}><thead><tr>${L.columns.map(c => `<th>${c[1]}</th>`).join('')}${canStrike ? '<th></th>' : ''}</tr></thead><tbody>${rows.map((r, i) => `<tr class="${fresh && i === rows.length - 1 ? 'new' : ''}">${L.columns.map(c => `<td>${show(r[c[0]], c[2])}</td>`).join('')}${canStrike ? `<td><button class="x" data-x="${i}" aria-label="Strike out this reading">✕</button></td>` : ''}</tr>`).join('')}</tbody></table>` : graph ? '' : '<p class="empty">Nothing yet. Readings appear here as you take them.</p>'}`;
    this.note.onclick = e => { const x = e.target.closest('.x'); if (x) { rows.splice(+x.dataset.x, 1); if (b.flags.mark > rows.length) b.flags.mark = rows.length; this.notebook(); this.check('strike'); this.on.save(); } };
    if (fresh) this.note.scrollTop = this.note.scrollHeight;
    this.liveBox = this.note.querySelector('.live'); this.liveN = -1;
    if (graph) {
      const pts = this.points(), opt = { pts, x: s.x.label, y: s.y.label };
      if (s.k === 'fit') { if (this.lineFor !== this.S.i) { this.line = { origin: s.origin }; this.lineFor = this.S.i; } const w = this.line.best; if (w) { const X = 1; this.line.y1 = undefined; }
        opt.line = this.line; opt.onLine = l => { const g = this.card.querySelector('.grad'); if (g) g.textContent = `gradient ${l.m.toPrecision(3)} ${s.gunit}`; };
        if (w) { this.line.y1 = 0; draw(this.note.querySelector('.graph'), opt); const xr = lineReach(pts); this.line.y0 = w.c; this.line.y1 = w.c + w.m * xr; } }
      if (s.k === 'plot' && this.solved && s.curve) opt.curve = s.curve(b, pts);
      draw(this.note.querySelector('.graph'), opt);
    }
  }
  drawLive() {
    if (!this.liveBox) return; const g = this.level.live(this.b);
    if (g.svg !== undefined) { if (g.key !== this.liveN) { this.liveN = g.key; this.liveBox.innerHTML = g.svg; this.note.querySelector('.gcap').textContent = g.note; } return; }
    if (g.pts.length === this.liveN) return; if (g.pts.length % 3 && this.b.running && g.pts.length > 1) return; this.liveN = g.pts.length;
    const pts = g.pts.length > 1 ? g.pts : [[0, 0], [1.5, 1]]; draw(this.liveBox, { pts, x: g.x, y: g.y, live: true }); if (g.pts.length < 2) this.liveBox.querySelector('.lv').remove(); this.note.querySelector('.gcap').textContent = g.note;
  }

  // ---- controls ----
  controls() {
    const b = this.b, L = this.level, locked = id => (b.locks || []).includes(id);
    this.bar.innerHTML = L.controls.filter(c => !c.when || c.when(b)).map(c => c.opts
      ? `<div class="ctl ${locked(c.id) ? 'off' : ''}" style="min-width:0"><span>${c.label}</span><div class="seg">${val(c.opts, b).map(([v, t], i) => `<button data-c="${c.id}" data-o="${i}" ${locked(c.id) ? 'disabled' : ''}>${t}</button>`).join('')}</div></div>`
      : `<div class="ctl ${locked(c.id) ? 'off' : ''}"><span><label for="c-${c.id}">${c.label}</label><output id="o-${c.id}"></output></span><div class="sl"><button data-n="${c.id}" data-d="-1" ${locked(c.id) ? 'disabled' : ''} aria-label="Less">−</button><input type="range" id="c-${c.id}" ${locked(c.id) ? 'disabled' : ''} min="${c.min}" max="${val(c.max, b)}" step="${c.step}"><button data-n="${c.id}" data-d="1" ${locked(c.id) ? 'disabled' : ''} aria-label="More">+</button></div></div>`).join('')
      + (L.speeds && L.speeds.length < 2 ? '' : `<div class="ctl" style="min-width:0"><span>Film speed</span><div class="seg">${(L.speeds ?? [1, 3]).map(v => `<button data-v="${v}">${v}×</button>`).join('')}</div></div>`)
      + '<div class="acts"></div>';
    this.actKey = null; this.acts();
    const find = id => L.controls.find(c => c.id === id);
    const put = (id, v) => { const c = find(id), hi = val(c.max, b), q = Math.round(Math.min(hi, Math.max(c.min, v)) / c.step) * c.step; b.set(id, +q.toFixed(4)); };
    this.bar.oninput = e => { const id = e.target.id?.slice(2); if (find(id)) { b.dragging = true; put(id, +e.target.value); } };
    this.bar.onchange = () => { b.dragging = false; };
    this.bar.onclick = e => { const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
      if (d.act) b.act(d.act); else if (d.v) { this.speed = +d.v; this.sync(); } else if (d.n) put(d.n, b.p[d.n] + d.d * find(d.n).step); else if (d.c) { b.set(d.c, val(find(d.c).opts, b)[d.o][0]); play('click', 0.6); } };
    this.sync();
  }
  sync() {
    const b = this.b;
    for (const c of this.level.controls) {
      if (c.opts) this.bar.querySelectorAll(`[data-c="${c.id}"]`).forEach(o => o.setAttribute('aria-pressed', val(c.opts, b)[o.dataset.o]?.[0] === b.p[c.id]));
      else { const i = this.bar.querySelector('#c-' + c.id); if (!i) continue; i.max = val(c.max, b); if (+i.value !== b.p[c.id]) i.value = b.p[c.id]; this.bar.querySelector('#o-' + c.id).textContent = `${b.p[c.id].toFixed(c.d)} ${c.unit}`; }
    }
    this.bar.querySelectorAll('[data-v]').forEach(o => o.setAttribute('aria-pressed', +o.dataset.v === this.speed));
  }
  // The buttons change as the experiment moves on, so redraw them only when the list differs.
  acts() {
    const b = this.b, list = this.level.actions.filter(a => !a.when || a.when(b)), key = list.map(a => a.id + val(a.label, b)).join('|'); if (key === this.actKey) return; this.actKey = key;
    const box = this.bar.querySelector('.acts'); if (box) box.innerHTML = list.map(a => `<button class="big ${a.quiet ? 'quiet' : ''}" data-act="${a.id}">${val(a.label, b)}</button>`).join('');
  }
  view() { return this.level.viewAt?.(this.b) ?? this.level.view; }
  fitCamera(ms = 0) {
    const r = e => e.getBoundingClientRect(), small = innerWidth <= 940, box = r(this.root);
    const free = small ? { l: 0, r: 0, t: 40, b: 0 } : { l: r(this.card).right + 8, r: box.right - r(this.note).left + 8, t: 58, b: box.bottom - r(this.bar).top + 8 };
    if (!this.seen) { this.seen = true; this.stage.look(this.shown = this.view(), free, 1500); } else { this.stage.free = free; this.stage.fly ? this.stage.look(this.view(), free, 900) : this.stage.place(true); }
  }
  frame(dt) {
    const b = this.b, k = this.step.k;
    if (b.running) b.advance(Math.min(dt, 0.05) * this.speed);
    this.scene.update(dt); this.drawLive(); this.acts();
    if (this.waiting() && k !== 'measure' && this.step.done(b)) this.complete();
    const v = this.view(); if (v !== this.shown) { this.shown = v; this.stage.look(v, null, 1300); }
  }
  save() { return { S: this.S, bench: this.b.save() }; }
  dispose() { this.ro.disconnect(); this.b.on = () => {}; this.root.hidden = true; this.root.innerHTML = ''; this.stage.focus = null; }
}
const lineReach = pts => { const m = Math.max(...pts.map(p => p[0])) * 1.12, p = 10 ** Math.floor(Math.log10(m / 5)), r = m / 5 / p, s = (r > 5 ? 10 : r > 2 ? 5 : r > 1 ? 2 : 1) * p; return Math.ceil(m / s) * s * 0.94; };
const near10 = q => { const l = Math.log10(Math.abs(q)); return Number.isFinite(l) && Math.abs(l) > 0.9 && Math.abs(l - Math.round(l)) < 0.012; };
