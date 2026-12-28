// Graph paper: points, an optional ruler the student drags, and an optional curve.
const nice = max => { const p = 10 ** Math.floor(Math.log10(max / 5)), r = max / 5 / p; return (r > 5 ? 10 : r > 2 ? 5 : r > 1 ? 2 : 1) * p; };
export function draw(el, { pts, x, y, line, curve, live, onLine }) {
  const W = 340, H = live ? 170 : 290, l = 46, b = H - 36, r = W - 12, t = 26;
  const top = a => { const m = Math.max(...a, 1e-6) * 1.12, s = nice(m); return [Math.ceil(m / s) * s, s]; };
  const [X, sx] = top(pts.map(p => p[0])), [Y, sy] = top([...pts.map(p => p[1]), live ? 0.1 : 0]), px = v => l + v / X * (r - l), py = v => b - v / Y * (b - t);
  const f = (v, s) => v.toFixed(Math.max(0, -Math.floor(Math.log10(s) + 1e-9)));
  let s = '';
  for (let i = 0; i * sx <= X + 1e-9; i++) s += `<line class="gl" x1="${px(i * sx)}" x2="${px(i * sx)}" y1="${t}" y2="${b}"/><text x="${px(i * sx)}" y="${b + 15}" text-anchor="middle">${f(i * sx, sx)}</text>`;
  for (let i = 0; i * sy <= Y + 1e-9; i++) s += `<line class="gl" x1="${l}" x2="${r}" y1="${py(i * sy)}" y2="${py(i * sy)}"/>${i ? `<text x="${l - 6}" y="${py(i * sy) + 4}" text-anchor="end">${f(i * sy, sy)}</text>` : ''}`;
  s += `<path class="ax" fill="none" d="M${l} ${t - 6}V${b}H${r}"/><text class="t" x="${r}" y="${b + 31}" text-anchor="end">${x}</text><text class="t" x="6" y="15">${y}</text>`;
  if (curve) { let d = ''; for (let i = 0; i <= 60; i++) { const v = X * i / 60; d += (i ? 'L' : 'M') + px(v) + ' ' + py(Math.max(0, curve(v))); } s += `<path class="cv" d="${d}"/>`; }
  if (live) s += `<path class="lv" d="${pts.map((p, i) => (i ? 'L' : 'M') + px(p[0]) + ' ' + py(p[1])).join('')}"/>`;
  else s += pts.map(p => `<path class="pt" d="M${px(p[0]) - 5} ${py(p[1]) - 5}l10 10m0-10l-10 10"/>`).join('');
  const xr = X * 0.94;
  if (line) s += `<line class="ln"/>${onLine ? ['y0', 'y1'].filter(k => k === 'y1' || !line.origin).map(k => `<g data-h="${k}" tabindex="0" role="slider" aria-label="${k === 'y1' ? 'Right' : 'Left'} end of the ruler"><circle class="hh" r="24"/><circle class="h" r="10"/></g>`).join('') : ''}`;
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}">${s}</svg>`;
  if (!line) return;
  const svg = el.firstChild, ln = svg.querySelector('.ln');
  if (line.y1 === undefined) { line.y0 = line.origin ? 0 : Y * 0.3; line.y1 = Y * 0.42; }
  const paint = () => { const at = v => line.y0 + (line.y1 - line.y0) * v / xr; ln.setAttribute('x1', px(0)); ln.setAttribute('y1', py(at(0))); ln.setAttribute('x2', px(X)); ln.setAttribute('y2', py(at(X)));
    svg.querySelectorAll('[data-h]').forEach(g => { const k = g.dataset.h; g.setAttribute('transform', `translate(${px(k === 'y1' ? xr : 0)} ${py(line[k])})`); g.setAttribute('aria-valuenow', line[k].toFixed(3)); });
    line.m = (line.y1 - line.y0) / xr; line.c = line.y0; line.Y = Y; onLine?.(line); };
  const set = (k, v) => { line[k] = Math.max(-Y * 0.06, Math.min(Y * 1.04, v)); paint(); };
  svg.querySelectorAll('[data-h]').forEach(g => { const k = g.dataset.h;
    g.addEventListener('pointerdown', e => { g.setPointerCapture(e.pointerId); e.preventDefault(); const move = q => { const bx = svg.getBoundingClientRect(); set(k, (b - (q.clientY - bx.top) / bx.height * H) / (b - t) * Y); }; const up = () => g.removeEventListener('pointermove', move); g.addEventListener('pointermove', move); g.addEventListener('pointerup', up, { once: true }); g.addEventListener('pointercancel', up, { once: true }); });
    g.addEventListener('keydown', e => { const d = { ArrowUp: 1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); set(k, line[k] + d * Y * (e.shiftKey ? 0.02 : 0.004)); } }); });
  paint();
}
