// The working half of an experiment: its settings, its present state and the notebook.
// No drawing happens here, so the same code runs in the page and in the chemistry tests.
// Everything in b.s must be plain data, because it is saved when the experiment is put away.
export class Bench {
  constructor(level, saved) {
    this.L = level;
    this.p = { ...level.params, ...level.secret?.(), ...saved?.p };
    this.rows = saved?.rows ?? [];
    this.flags = saved?.flags ?? {};
    this.fit = saved?.fit ?? null;
    this.on = () => {};
    if (saved?.s) this.s = saved.s; else this.rebuild();
  }
  get running() { return this.s.run; }
  set running(v) { this.s.run = v; }
  // Clear the present run and set the apparatus up afresh
  rebuild() { this.s = { run: false, t: 0 }; this.L.ready?.(this); this.on('reset'); }
  set(k, v) {
    const old = this.p[k]; if (old === v) return;
    this.p[k] = v; this.L.change?.(this, k, old); this.on('param', k);
  }
  can(id) { const a = this.L.actions.find(q => q.id === id); return !!a && (!a.when || a.when(this)); }
  act(id) { if (!this.can(id)) return; this.on('act', id); this.L.actions.find(a => a.id === id).run(this); }
  advance(seconds) {
    const dt = this.L.dt ?? 0.02, n = Math.max(1, Math.round(seconds / dt));
    for (let i = 0; i < n && this.running; i++) { this.s.t += dt; this.L.tick?.(this, dt); }
  }
  record(row) { this.rows.push(row); this.on('row', row); }
  flag(k, v = true) { this.flags[k] = v; this.on('flag', k); }
  sound(name, vol) { this.on('sound', name, vol); }
  tell(text) { this.on('tell', text); }
  last(where = () => true) { return this.rows.filter(where).at(-1); }
  save() { return { p: this.p, rows: this.rows, flags: this.flags, fit: this.fit, s: this.s }; }
}
