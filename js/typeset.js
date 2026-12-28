// Just enough mathematics setting for a school physics book.
//   \frac{a}{b}  \sqrt{x}  \overline{x}  x^{2}  x_{0}  \t{upright words}
export function tex(src) {
  src = src.replace(/ \\t\{ /g, ' \\t{');
  let i = 0;
  const group = () => { if (src[i] !== '{') return atom(); i++; const r = run('}'); i++; return r; };
  const atom = () => {
    const c = src[i];
    if (c === '\\') {
      const w = /^\\([a-z]+)/.exec(src.slice(i))[1]; i += w.length + 1;
      if (w === 'frac') { const a = group(), b = group(); return `<span class="fr"><span>${a}</span><span>${b}</span></span>`; }
      if (w === 'sqrt') return `<span class="rt"><span class="rs">√</span><span class="rb">${group()}</span></span>`;
      if (w === 'overline') return `<span class="ov">${group()}</span>`;
      if (w === 't') { i++; const e = src.indexOf('}', i), s = src.slice(i, e); i = e + 1; return `<span class="up">${s}</span>`; }
    }
    if (c === '^' || c === '_') { i++; return `<${c === '^' ? 'sup' : 'sub'}>${group()}</${c === '^' ? 'sup' : 'sub'}>`; }
    i++;
    if (c === '{') { i--; return group(); }
    const m = /[A-Za-zα-ωμ]/.test(c); if (m) return `<i>${c}</i>`;
    if ('=+−×÷±≈<>⇒'.includes(c)) return `<span class="op">${c === '<' ? '&lt;' : c}</span>`;
    return c;
  };
  const run = end => { let s = ''; while (i < src.length && src[i] !== end) { const gap = /^ {3,}/.exec(src.slice(i)); if (gap) { i += gap[0].length; s += '<span class="gap"></span>'; } else s += atom(); } return s; };
  return `<span class="mx">${run()}</span>`;
}
// $...$ inside running text
export const rich = s => s.replace(/\$([^$]+)\$/g, (_, m) => tex(m));
