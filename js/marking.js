// Accept the tolerance, or the exact answer properly rounded to at least two significant figures.
export function right(raw, v, a, s) {
  if (Math.abs(v - a) <= Math.max(Math.abs(a) * s.tol, s.abs ?? 0) + 1e-9) return true;
  const d = (raw.split('.')[1] || '').replace(/e.*/, '').length, sig = raw.replace(/^[-+0.]+/, '').replace(/\D/g, '').length;
  return sig >= 2 && Math.abs(v - +a.toFixed(d)) < 1e-9;
}
