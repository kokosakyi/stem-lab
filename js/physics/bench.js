// The working half of an experiment: one MuJoCo model, its settings and the notebook.
// No drawing happens here, so the same code runs in the page and in the physics tests.

export class Sim {
  constructor(mj, xml) {
    this.mj = mj;
    this.model = mj.MjModel.from_xml_string(xml);
    this.data = new mj.MjData(this.model);
    this.dt = this.model.opt.timestep;
    this.ids = {};
    mj.mj_forward(this.model, this.data);
  }
  id(kind, name) {
    const key = kind + name;
    return this.ids[key] ??= this.mj.mj_name2id(this.model, this.mj.mjtObj['mjOBJ_' + kind].value, name);
  }
  step() { this.mj.mj_step(this.model, this.data); }
  forward() { this.mj.mj_forward(this.model, this.data); }
  get time() { return this.data.time; }
  pos(body) { const i = this.id('BODY', body) * 3, x = this.data.xpos; return [x[i], x[i + 1], x[i + 2]]; }
  quat(body) { const i = this.id('BODY', body) * 4, q = this.data.xquat; return [q[i], q[i + 1], q[i + 2], q[i + 3]]; }
  q(joint, v) { const i = this.model.jnt_qposadr[this.id('JOINT', joint)]; if (v !== undefined) this.data.qpos[i] = v; return this.data.qpos[i]; }
  v(joint, v, k = 0) { const i = this.model.jnt_dofadr[this.id('JOINT', joint)] + k; if (v !== undefined) this.data.qvel[i] = v; return this.data.qvel[i]; }
  gravity(x, y, z) { const g = this.model.opt.gravity; g[0] = x; g[1] = y; g[2] = z; }
  free() { this.data.delete(); this.model.delete(); }
}

// Experiments that are not about moving bodies keep their own equations and need only a clock.
class Clock {
  constructor(dt) { this.dt = dt; this.time = 0; }
  step() { this.time += this.dt; }
  forward() {} free() {}
}

export const G = 9.81;
export const rad = Math.PI / 180;
export const round = (x, d = 3) => Math.round(x * 10 ** d) / 10 ** d;
// Every real instrument has a small random error; this is a normal deviate.
export const jitter = s => s * Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());

export function lineFit(pts, origin) {
  let n = pts.length, sx = 0, sy = 0, sxx = 0, sxy = 0;
  for (const [x, y] of pts) { sx += x; sy += y; sxx += x * x; sxy += x * y; }
  if (origin) return { m: sxy / sxx, c: 0 };
  const m = (n * sxy - sx * sy) / (n * sxx - sx * sx);
  return { m, c: (sy - m * sx) / n };
}

export class Bench {
  constructor(mj, level, saved) {
    this.mj = mj;
    this.L = level;
    this.p = { ...level.params, ...level.secret?.(), ...saved?.p };
    this.rows = saved?.rows ?? [];
    this.flags = saved?.flags ?? {};
    this.fit = saved?.fit ?? null;
    this.on = () => {};
    this.rebuild();
  }
  rebuild() {
    this.sim?.free();
    this.sim = this.L.xml ? new Sim(this.mj, this.L.xml(this.p)) : new Clock(this.L.dt);
    this.running = false;
    this.s = {};            // state of the present run only
    this.L.ready?.(this);
    this.sim.forward();
    this.on('reset');
  }
  set(k, v) {
    if (this.p[k] === v) return;
    this.p[k] = v;
    if (this.L.change?.(this, k) !== true) this.rebuild();
    this.on('param', k);
  }
  act(id) { this.L.actions.find(a => a.id === id).run(this); this.on('act', id); }
  advance(seconds) {
    const n = Math.max(1, Math.round(seconds / this.sim.dt));
    for (let i = 0; i < n && this.running; i++) {
      this.L.pre?.(this);
      this.sim.step();
      this.L.tick?.(this);
    }
  }
  record(row) { this.rows.push(row); this.on('row', row); }
  flag(k, v = true) { this.flags[k] = v; this.on('flag', k); }
  sound(name, vol) { this.on('sound', name, vol); }
  last(where = () => true) { return this.rows.filter(where).at(-1); }
  save() { return { p: this.p, rows: this.rows, flags: this.flags, fit: this.fit }; }
  dispose() { this.sim?.free(); this.sim = null; }
}
