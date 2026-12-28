// The old laboratory books: sets type into pages that fit the screen, and turns them.
import { tex, chem, rich } from './typeset.js';
import { play } from './sound.js';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const starShape = on => `<svg viewBox="0 0 24 24" class="${on ? 'on' : ''}" aria-hidden="true"><path d="M12 2.6l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.6l-5.9 3.2 1.2-6.6L2.5 9.6l6.6-.9z"/></svg>`;
export const starRow = n => `<span class="stars" role="img" aria-label="${n} of 3 stars">${[1, 2, 3].map(i => starShape(i <= n)).join('')}</span>`;

const box = (c, k, h) => `<div class="${c}"><b class="k">${k}</b>${h}</div>`;
let firstP;
const setters = figure => ({
  h: t => `<h3>${rich(t)}</h3>`,
  p: t => { const c = firstP ? ' class="first"' : ''; firstP = false; return `<p${c}>${rich(t)}</p>`; },
  eq: t => `<div class="eq">${tex(t)}</div>`,
  rx: t => `<div class="eq">${chem(t)}</div>`,
  safe: t => box('safe', 'At a real bench', `<p>${rich(t)}</p>`),
  fig: (n, cap, o) => `<figure>${figure(n, o)}<figcaption>${rich(cap)}</figcaption></figure>`,
  ex: (q, a) => box('ex', 'Worked example', `<p>${rich(q)}</p><p>${rich(a)}</p>`),
  tip: t => box('tip', 'In the examination', `<p>${rich(t)}</p>`),
  deep: t => box('deep', 'Going deeper', `<p>${rich(t)}</p>`),
  tab: (head, rows) => `<table class="tb"><thead><tr>${head.map(c => `<th>${rich(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${rich(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`,
  html: t => t,
});

// A room R brings its own title, emblem, figures, syllabus, levels and lessons
export function lessonBlocks(R, level) {
  firstP = true; const set = setters(R.figure);
  return { left: `Chapter ${level.chapter}. ${R.syllabus[level.chapter - 1][0]}`, right: level.name, blocks: [
    `<div><h2>${level.name}</h2><p class="sub">${level.tagline}</p></div>`,
    ...(level.lesson ?? R.lessons[level.id].lesson).map(([k, ...a]) => set[k](...a)),
    `<div class="finis"><p>Here the reading ends and the experiment begins.</p><button class="big" data-do="begin">Go to the bench</button></div>`] };
}
export function contentsBlocks(R, stars) {
  const by = Object.fromEntries(R.levels.map(l => [l.id, l]));
  const row = l => `<button class="ent" data-lesson="${l.id}"><span>${l.name}</span><span class="dots"></span>${starRow(stars(l.id))}</button>`;
  return { left: R.title, right: 'Contents', blocks: [
    `<div class="title"><h2>${R.title}</h2><p><i>A course of experiments, with the<br>reasoning behind each one</i></p>${R.emblem}<p>Choose an experiment to begin.</p></div>`, null,
    `<div><h2>The chapters</h2><p class="sub">${R.levels.length} experiments, each worth up to three stars</p></div>`,
    ...R.syllabus.map(([c, ids], i) => `<button class="ent" data-ch="${i + 1}"><span>${i + 1}. ${c}</span><span class="dots"></span><span class="tally">${ids.reduce((s, id) => s + stars(id), 0)} of ${ids.length * 3}</span></button>`),
    `<p style="margin-top:12px">One star is for finishing the experiment, one for careful working, and one for the examination paper. Begin anywhere you like. Later chapters lean a little on earlier ones.</p>`, null,
    ...R.syllabus.flatMap(([c, ids], i) => [`<h3 class="chap" id="ch${i + 1}">${i + 1}. ${c}</h3>`, ...ids.filter(id => by[id]).map(id => row(by[id]))])] };
}

export class Book {
  constructor(root, title, on) {
    this.root = root; this.title = title; this.on = on; this.at = 0;
    root.innerHTML = `<div class="btop"><button data-do="contents">Contents</button><button data-do="begin" class="go">Go to the bench</button><button data-do="close">Close the book</button></div>
      <div class="vol"><div class="cover"></div><div class="edge"></div><div class="pg L"></div><div class="pg R"></div></div>
      <div class="bnav"><button data-do="prev">Turn back</button><span></span><button data-do="next">Turn over</button></div>`;
    this.vol = root.querySelector('.vol'); this.L = root.querySelector('.pg.L'); this.R = root.querySelector('.pg.R');
    this.count = root.querySelector('.bnav span');
    root.addEventListener('click', e => { const b = e.target.closest('[data-do],[data-lesson],[data-ch]'); if (!b) return; if (b.dataset.lesson) return on.lesson(b.dataset.lesson); if (b.dataset.ch) return this.jump(`id="ch${b.dataset.ch}"`); const d = b.dataset.do; if (d === 'next') this.turn(1); else if (d === 'prev') this.turn(-1); else on[d]?.(); });
    addEventListener('keydown', e => { if (root.hidden) return; if (e.key === 'ArrowRight' || e.key === 'PageDown') this.turn(1); else if (e.key === 'ArrowLeft' || e.key === 'PageUp') this.turn(-1); else if (e.key === 'Escape') on.close(); });
    let x0 = null; this.vol.addEventListener('pointerdown', e => { x0 = e.clientX; }); this.vol.addEventListener('pointerup', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 60) this.turn(e.clientX < x0 ? 1 : -1); x0 = null; });
    let timer; new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(() => { if (!root.hidden && this.text && this.size !== this.measure()) { const f = this.pos(); this.lay(); this.at = Math.min(this.pages.length - 1, Math.round(f * this.pages.length)); this.at -= this.at % this.per; this.show(); } }, 160); }).observe(root);
  }
  measure() { return `${this.vol.parentElement.clientWidth}x${this.vol.clientHeight}`; }
  pos() { return this.at / this.pages.length; }
  // open a text; cover = true plays the cover opening
  open(text, { cover, page = 0, mark, begin = false } = {}) {
    this.root.hidden = false; this.text = text; this.root.querySelector('.btop .go').hidden = !begin; this.root.querySelector('[data-do=contents]').hidden = !!text.contents;
    this.lay(); this.at = Math.min(mark ? Math.max(0, this.pages.findIndex(p => p.includes(mark))) : page, this.pages.length - 1); this.at -= this.at % this.per; this.show();
    if (cover && !still) this.leaf(`<div class="pg board"><b>${this.title.replace(' ', '<br>')}</b><i>a course of experiments</i></div>`, this.one ? '' : this.html(this.at, 'L'), 1, () => {}); else if (!cover) play('page');
    if (cover) play('page');
  }
  // turn straight to the page that holds a piece of text
  jump(mark) { const i = this.pages.findIndex(p => p.includes(mark)); if (i < 0) return; this.at = i - i % this.per; play('page'); this.show(); }
  lay() {
    this.size = this.measure();
    this.one = this.vol.parentElement.clientWidth < 880; this.per = this.one ? 1 : 2; this.vol.classList.toggle('one', this.one); this.L.hidden = this.one;
    const R = this.R; R.innerHTML = '<div class="head"></div><div class="flow"></div>'; const flow = R.querySelector('.flow');
    const pages = []; let page = [];
    const flush = () => { if (page.length) pages.push(page.join('')); page = []; flow.replaceChildren(); };
    // A figure that does not fit waits for the top of the next page while the text runs on.
    const queue = [...this.text.blocks], waiting = [];
    while (queue.length || waiting.length) {
      if (waiting.length && (!page.length || !queue.length || queue[0] === null)) { if (page.length) flush(); queue.unshift(waiting.shift()); }
      const b = queue.shift();
      if (b === null) { flush(); continue; }
      const t = document.createElement('template'); t.innerHTML = b.trim(); const el = t.content.firstElementChild; flow.append(el); page.push(b);
      if (flow.scrollHeight > flow.clientHeight + 1 && page.length > 1) {
        if (b.startsWith('<figure') && queue[0]) { page.pop(); el.remove(); waiting.push(b); continue; }
        const carry = [page.pop()]; while (page.length > 1 && /^<h[23]/.test(page.at(-1))) carry.unshift(page.pop());
        flush(); for (const c of carry) { const q = document.createElement('template'); q.innerHTML = c.trim(); flow.append(q.content.firstElementChild); page.push(c); }
        if (waiting.length) { queue.unshift(...page.splice(0)); flow.replaceChildren(); }
      }
    }
    flush(); if (!this.one && pages.length % 2) pages.push('');
    this.pages = pages;
  }
  html(i, side) { const p = this.pages[i]; if (p === undefined) return ''; const plain = p.includes('class="title"') || !p; return `<div class="head"${plain ? ' style="visibility:hidden"' : ''}><span>${side === 'L' ? this.text.left : ''}</span><span>${side === 'R' ? this.text.right : ''}</span></div><div class="flow">${p}</div><div class="folio">${p ? i + 1 : ''}</div>`; }
  show(l = this.at, r = this.at + this.per - 1) {
    if (!this.one) this.L.innerHTML = this.html(l, 'L'); this.R.innerHTML = this.html(r, 'R');
    const [a, b] = this.root.querySelectorAll('.bnav button'); a.disabled = this.at === 0; b.disabled = this.at + this.per >= this.pages.length;
    this.count.textContent = `page ${this.at + 1} of ${this.pages.filter(Boolean).length}`; this.on.page?.(this.at);
  }
  leaf(front, back, dir, end) {
    this.settle?.();
    const el = document.createElement('div'); el.className = 'leaf ' + (dir > 0 ? 'fwd' : 'back');
    el.innerHTML = (front.startsWith('<div class="pg board') ? front : `<div class="pg R">${front}</div>`) + `<div class="pg bk L">${back}</div>`;
    this.vol.append(el); let done = false; this.settle = () => { if (done) return; done = true; this.settle = null; end(); el.remove(); }; const mine = this.settle; el.addEventListener('animationend', mine); setTimeout(mine, 1100);
  }
  turn(d) {
    this.settle?.(); const to = this.at + d * this.per; if (to < 0 || to >= this.pages.length) return;
    play('page'); const from = this.at; this.at = to; if (still) return this.show();
    if (this.one) { this.show(d > 0 ? to : from, d > 0 ? to : from); this.leaf(this.html(d > 0 ? from : to, 'R'), '', d, () => this.show()); return; }
    if (d > 0) { this.show(from, to + 1); this.leaf(this.html(from + 1, 'R'), this.html(to, 'L'), 1, () => this.show()); }
    else { this.show(to, from + 1); this.leaf(this.html(to + 1, 'R'), this.html(from, 'L'), -1, () => this.show()); }
  }
  close() { this.settle?.(); this.root.hidden = true; }
}

// Old paper, painted once
export function paper() {
  const make = (base, spots) => { const c = document.createElement('canvas'); c.width = 560; c.height = 740; const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 560, 740);
    for (let i = 0; i < 5200; i++) { g.fillStyle = `rgba(${Math.random() > 0.5 ? '120,80,30' : '255,250,230'},${Math.random() * 0.07})`; g.fillRect(Math.random() * 560, Math.random() * 740, 1 + Math.random() * 5, 1); }
    for (let i = 0; i < spots; i++) { const x = Math.random() * 560, y = Math.random() * 740, r = 4 + Math.random() * 38, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(146,92,36,${0.05 + Math.random() * 0.1})`); q.addColorStop(1, 'rgba(146,92,36,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    const e = g.createRadialGradient(280, 370, 230, 280, 370, 520); e.addColorStop(0, 'rgba(130,82,30,0)'); e.addColorStop(1, 'rgba(130,82,30,.36)'); g.fillStyle = e; g.fillRect(0, 0, 560, 740); return `url(${c.toDataURL('image/jpeg', 0.86)})`; };
  document.documentElement.style.setProperty('--grain', make('#efe2c2', 34)); document.documentElement.style.setProperty('--grain2', make('#f7f0dc', 6));
}
