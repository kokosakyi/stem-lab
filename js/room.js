// One laboratory room: its home view, book, bench, examinations and record of stars.
// Physics and chemistry both run through here. Each hands over a description of itself, R (see js/physics/index.js).
import { Stage } from './stage.js';
import { Book, lessonBlocks, contentsBlocks, starShape } from './book.js';
import { right } from './marking.js';
import { rich } from './typeset.js';
import { play } from './sound.js';

const RANKS = [[0, 'Apprentice'], [6, 'Laboratory assistant'], [24, 'Demonstrator'], [75, 'Lecturer'], [170, 'Reader'], [320, 'Professor']];
const rankOf = (n, all) => n >= all ? 'Fellow of the Laboratory' : RANKS.filter(r => n >= r[0]).at(-1)[1];
// Stars earned in a room, read from its saved progress without opening the room
export const starsIn = levels => Object.values(levels || {}).reduce((s, l) => s + (l.lab ? 1 : 0) + (l.neat ? 1 : 0) + (l.exam >= 3 ? 1 : 0), 0);

export function openRoom(R, shell) {
  const { levels } = R, KEY = R.key, byId = Object.fromEntries(levels.map(l => [l.id, l]));
  // The room's own pages. They are taken out of the document while the visitor is elsewhere, so both rooms can use the same names.
  const dom = document.createElement('div');
  dom.innerHTML = `<main id="home" hidden><div class="hero"><h1>${R.title}</h1><p class="lede">${R.lede}</p>
      <div class="row"><button id="open" class="big">Open the book</button><button id="next" class="big ghost"></button></div><p id="rank"></p></div></main>
    <button id="out" class="exit" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h5v16h-5M11 8l-4 4 4 4M7 12h9"/></svg>Entrance hall</button>
    <section id="book" hidden aria-label="The ${R.subject} book"></section><section id="lab" hidden aria-label="Experiment"></section><section id="sheet" hidden aria-label="Examination"></section>`;
  const $ = id => dom.querySelector('#' + id), stage = new Stage(shell.el, shell.renderer, R.theme);

  // ---- progress: kept in this browser, and with the reader's account where the page is allowed to ----
  let save = { levels: {}, wip: {} };
  try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* private window */ }
  let cloud = null;
  const merge = (a = {}, b = {}) => ({ lab: !!(a.lab || b.lab), neat: !!(a.neat || b.neat), exam: Math.max(a.exam || 0, b.exam || 0) });
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* nothing to do */ } };
  let sending = Promise.resolve(), sent = '';
  const keepCloud = () => { if (!cloud) return; const s = JSON.stringify(save.levels); if (s === sent) return; sent = s; sending = sending.then(() => cloud.set({ levels: JSON.parse(s) })).catch(() => { sent = ''; }); };
  const stars = id => { const l = save.levels[id]; return l ? (l.lab ? 1 : 0) + (l.neat ? 1 : 0) + (l.exam >= 3 ? 1 : 0) : 0; };
  const total = () => levels.reduce((s, l) => s + stars(l.id), 0);
  const rank = () => rankOf(total(), levels.length * 3);
  const sync = async () => {
    try {
      const [db, user] = await Promise.all([window.claude?.use?.('db'), window.claude?.use?.('user')]); if (!db || !user) return;
      const doc = db.doc(`data/users/${await user.id()}/progress-${R.id}`), snap = await doc.get();
      if (snap.exists) for (const [id, l] of Object.entries(snap.data().levels || {})) if (byId[id]) save.levels[id] = merge(save.levels[id], l);
      if (!snap.exists && snap.metadata?.fromCache) return;
      cloud = doc; keep(); if (snap.exists) sent = JSON.stringify(snap.data().levels || {}); if (Object.keys(save.levels).length) keepCloud(); if (view === 'home') home();
    } catch { /* the browser copy is enough */ }
  };
  sync();

  // ---- views ----
  let view = 'loading', book, lab = null, current = null, bookFrom = 'home', idle = null, bookPage = 0;
  const go = v => { view = v; document.body.dataset.view = v; $('home').hidden = $('out').hidden = v !== 'home'; if (v !== 'book') book.close(); $('sheet').hidden = v !== 'sheet'; shell.view(v); if ($('lab').innerHTML) $('lab').hidden = v !== 'lab'; stage.resize(); };
  // What to offer next: unfinished work first, then the first new experiment after the last one done, then any missing stars.
  const nextLevel = () => { const at = Math.max(0, levels.findIndex(l => l.id === save.last)), ring = [...levels.slice(at), ...levels.slice(0, at)]; return (save.wip[save.last] && byId[save.last]) || ring.find(l => !save.levels[l.id]?.lab) || ring.find(l => stars(l.id) < 3); };

  function putAway() { if (lab) { keepWip(); lab.dispose(); lab = null; } }
  function keepWip() { if (lab) { save.wip[current.id] = lab.save(); keep(); } }

  function home() {
    putAway(); idle = stage.home(); go('home');
    const n = nextLevel(), from = Math.max(0, levels.indexOf(n)), some = levels.slice(from).filter(l => stars(l.id) < 3).slice(0, 3); stage.chalk(some.length ? 'On the bench today' : 'All stars earned', some.length ? some.map(l => l.name) : ['Every experiment complete', 'Well done']);
    $('next').hidden = !n; if (n) $('next').textContent = `${save.wip[n.id] ? 'Resume' : 'Next'}: ${n.name}`; $('next').onclick = () => save.wip[n.id] ? bench(n.id) : lesson(n.id, true);
    $('rank').innerHTML = `<span>${rank()}</span><span class="stars">${starShape(true)}</span><span>${total()} of ${levels.length * 3} stars</span>`;
  }
  function contents(cover) { const at = current || byId[save.last]; current = null; bookFrom = lab ? 'lab' : 'home'; go('book'); book.open({ ...contentsBlocks(R, stars), contents: true }, { cover, page: 0, mark: !cover && at && `id="ch${at.chapter}"` }); }
  function lesson(id, cover, page = 0) { if (lab && current?.id !== id) { putAway(); idle = stage.home(); } current = byId[id]; bookFrom = lab ? 'lab' : 'home'; go('book'); book.open(lessonBlocks(R, current), { cover, page, begin: true }); }
  function bench(id) {
    if (lab && current?.id === id) return go('lab');
    putAway(); current = byId[id]; save.last = id; idle = null; view = 'lab'; go('lab');
    let saved = save.wip[id]; if (saved && !(saved.S?.i < current.steps.length)) saved = null;
    const start = s => new R.Lab({ root: $('lab'), stage, mj: R.engine, level: current, saved: s, on: { leave: home, read: () => lesson(current.id), finish: m => finish(m), save: () => setTimeout(keepWip) } });
    try { lab = start(saved); } catch (e) { if (!saved) throw e; delete save.wip[id]; lab = start(null); }
  }
  function finish(miss) {
    const id = current.id; save.levels[id] = merge(save.levels[id], { lab: true, neat: miss <= 3 });
    const m = miss; putAway(); delete save.wip[id]; keep(); keepCloud(); idle = stage.home(); exam(id, m);
  }

  // ---- the examination ----
  function exam(id, miss) {
    current = byId[id]; const qs = current.exam ?? R.lessons[id].exam; go('sheet'); $('sheet').scrollTop = 0;
    $('sheet').innerHTML = `<form class="sheet"><h2>Examination paper</h2><p class="sub">${current.name}. Four questions. Three correct earns the star.</p>
      ${qs.map((q, i) => `<div class="q" data-q="${i}"><p>${i + 1}. ${rich(q.q)}</p>${q.opts ? q.opts.map((o, j) => `<button type="button" class="opt" data-j="${j}" aria-pressed="false">${rich(o)}</button>`).join('') : `<div class="ansr"><label for="q${i}">Answer</label><input id="q${i}" inputmode="decimal" autocomplete="off"><span>${q.unit || 'no unit'}</span></div>`}</div>`).join('')}
      <p class="hint" id="qmsg" role="status"></p><div class="row"><button class="big">Hand in the paper</button><button type="button" class="link" id="skip">Leave without answering</button></div></form>`;
    const form = $('sheet').firstChild, pick = {};
    form.onclick = e => { const o = e.target.closest('.opt'); if (!o || o.disabled) return; const q = o.closest('.q'); q.querySelectorAll('.opt').forEach(x => { x.classList.toggle('mine', x === o); x.setAttribute('aria-pressed', x === o); }); pick[q.dataset.q] = +o.dataset.j; };
    $('skip').onclick = home;
    form.onsubmit = e => {
      e.preventDefault(); const raw = i => $('q' + i).value.trim().replace(',', '.');
      const blank = qs.findIndex((q, i) => q.opts ? pick[i] === undefined : !Number.isFinite(parseFloat(raw(i))));
      if (blank >= 0) { $('qmsg').textContent = `Question ${blank + 1} still needs an answer.`; form.querySelector(`[data-q="${blank}"]`).scrollIntoView({ block: 'center' }); return; }
      let score = 0;
      qs.forEach((q, i) => { const ok = q.opts ? pick[i] === q.a : right(raw(i), parseFloat(raw(i)), q.ans, q); score += ok; const el = form.querySelector(`[data-q="${i}"]`);
        el.insertAdjacentHTML('afterbegin', `<span class="mark">${ok ? '✓' : '✗'}</span>`); el.insertAdjacentHTML('beforeend', `<p class="why">${rich(q.why)}</p>`);
        el.querySelectorAll('.opt').forEach((o, j) => { o.disabled = true; if (j === q.a) o.classList.add('yes'); else if (j === pick[i]) o.classList.add('no'); }); el.querySelectorAll('input').forEach(x => x.disabled = true); });
      save.levels[id] = merge(save.levels[id], { exam: score }); keep(); keepCloud(); play(score >= 3 ? 'right' : 'stamp');
      form.querySelector('.sub').insertAdjacentHTML('afterend', `<p class="score">${score} / ${qs.length}</p>`); $('qmsg').remove(); form.querySelector('.row').innerHTML = '<button type="button" class="big">See your certificate</button>'; form.querySelector('.row button').onclick = () => certificate(id, score, miss); $('sheet').scrollTop = 0;
    };
  }
  function certificate(id, score, miss) {
    const l = save.levels[id], n = stars(id), nx = nextLevel(); go('sheet'); $('sheet').scrollTop = 0; play('fanfare');
    const li = (on, t) => `<li>${starShape(on)}<span>${t}</span></li>`;
    $('sheet').innerHTML = `<div class="sheet cert"><h2>${current.name}</h2><p class="sub">${n === 3 ? 'Completed with full honours' : 'Completed'}</p><span class="stars">${[1, 2, 3].map(i => `<span class="star">${starShape(i <= n)}</span>`).join('')}</span>
      <ul>${li(l.lab, 'Experiment completed')}${li(l.neat, l.neat ? 'Careful working, three slips or fewer' : `Careful working needs three slips or fewer${miss !== undefined ? `. You made ${miss}` : ''}`)}${li(l.exam >= 3, `Examination, best score ${l.exam} of 4${l.exam >= 3 ? '' : '. Three are needed'}`)}</ul>
      <p>You are ranked <b>${rank()}</b>, with ${total()} of ${levels.length * 3} stars.</p>
      <div class="row">${nx && nx.id !== id ? `<button class="big" data-g="next">Next: ${nx.name}</button>` : ''}${l.exam < 3 ? '<button class="big ghost" data-g="exam">Try the paper again</button>' : ''}<button class="big ghost" data-g="book">Contents</button><button class="link" data-g="home">Back to the lab</button></div></div>`;
    $('sheet').firstChild.onclick = e => { const g = e.target.closest('[data-g]')?.dataset.g; if (g === 'next') lesson(nx.id, true); else if (g === 'exam') exam(id, miss); else if (g === 'book') contents(); else if (g === 'home') home(); };
  }

  book = new Book($('book'), R.title, { begin: () => current && bench(current.id), contents: () => contents(), close: () => bookFrom === 'lab' && lab ? (current = lab.level, go('lab')) : home(), lesson: id => lesson(id), page: p => { bookPage = p; } });
  $('open').onclick = () => contents(true); $('out').onclick = () => shell.leave();
  const tick = (dt, t, n) => {
    if (view === 'lab' && lab) lab.frame(dt); else idle?.update(t);
    // Behind an open book the room needs only an occasional repaint
    if (view === 'lab' || view === 'home' || stage.fly || n % 10 === 0) stage.frame(dt);
  };
  return {
    R, stage, tick, stars, bench, lesson, contents, home, exam, certificate,
    get lab() { return lab; }, get save() { return save; }, get view() { return view; },
    // Come in through the door. `was` says where an earlier visit left off.
    enter(was) { document.body.append(dom); stage.wake(); stage.doorway(); home(); if (was?.id && byId[was.id]) { if (was.view === 'lab') bench(was.id); else if (was.view === 'book') lesson(was.id, false, was.page); } },
    leave() { putAway(); book.close(); view = 'away'; stage.sleep(); dom.remove(); },
    where() { keepWip(); return { view, id: current?.id, page: bookPage }; },
  };
}
