// The way round the building: the street, the entrance hall, and a door to each laboratory.
import { makeRenderer } from './stage.js';
import { Hall } from './hall.js';
import { paper } from './book.js';
import { openRoom, starsIn } from './room.js';
import { play, mute } from './sound.js';

const $ = id => document.getElementById(id), KEY = 'stem-lab-v1';
// A room's code, and the physics engine, are fetched only when its door is opened
const ROOMS = {
  chemistry: { name: 'Chemistry Lab', key: 'chemistry-lab-v1', get: () => import('./chemistry/index.js'), list: () => import('./chemistry/syllabus.js') },
  physics: { name: 'Physics Lab', key: 'physics-lab-v1', get: () => import('./physics/index.js'), list: () => import('./physics/syllabus.js') },
};
const read = key => { try { return JSON.parse(localStorage.getItem(key) || '{}'); } catch { return {}; } };
const save = { muted: false, visited: false, ...read(KEY) }; if (save.muted === undefined || !read(KEY).visited) save.muted = !!read('physics-lab-v1').muted;
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private window */ } };

let hall, renderer, room = null, busy = false; const rooms = {}, count = {};
const wait = ms => new Promise(r => setTimeout(r, ms));
const show = v => { document.body.dataset.view = v; $('sound').hidden = v === 'loading'; };

// ---- the curtain between one place and the next ----
function curtain(id, title, message) { document.body.dataset.room = id || ''; $('loading').hidden = false; $('loading').querySelector('.lt').textContent = title; progress(0.04, message); requestAnimationFrame(() => $('loading').classList.remove('gone')); }
const progress = (f, message) => { $('loadbar').style.width = f * 100 + '%'; if (message !== undefined) $('loadmsg').textContent = message; };
const raise = () => { $('loading').classList.add('gone'); };

// ---- the hall ----
function hallPage() {
  const inside = hall.place !== 'street'; $('front').hidden = false; $('front').classList.toggle('inside', inside); show('hall');
  $('outside').hidden = inside; $('doors').hidden = !inside;
  const board = [];
  for (const id in ROOMS) { const n = starsIn(read(ROOMS[id].key).levels), of = count[id]; board.push([ROOMS[id].name.split(' ')[0], `${of} experiments`, `${n} of ${of * 3} stars`]); document.querySelector(`[data-room-door=${id}] small`).textContent = `${of} experiments, ${n} of ${of * 3} stars`; }
  hall.notice(board);
}
async function goIn() { if (busy) return; busy = true; play('door'); $('front').hidden = true; await hall.goIn(); save.visited = true; keep(); busy = false; hallPage(); $('doors').querySelector('button').focus({ preventScroll: true }); }

async function enter(id, was, straight) {
  if (busy) return; busy = true; const R = ROOMS[id]; $('front').hidden = true; play('door');
  try {
    const coming = (async () => { const mod = (await R.get()).default; await mod.load?.((f, m) => progress(f, m)); return mod; })(); coming.catch(() => {});
    if (!straight) { const there = hall.approach(id); await wait(1500); curtain(id, R.name, 'Opening the door'); await Promise.all([there, wait(500)]); } else curtain(id, R.name, 'Opening the door');
    const mod = await coming; progress(1, 'Turning on the lights'); await wait(60);
    rooms[id] ??= openRoom(mod, { el: $('stage'), renderer, view: show, leave: () => leave() });
    hall.sleep(); room = rooms[id]; room.enter(was); address(id); save.visited = true; save.room = id; keep(); room.tick(0, performance.now() / 1000, 0); raise();
  } catch (e) {
    console.error(e); progress(0, `The ${R.name.toLowerCase()} could not be opened. Check the connection and try the door again.`); await wait(2600); hall.wake(); hall.stand(); for (const k in hall.doors) hall.doors[k].want = 0; room = null; hallPage(); raise();
  }
  busy = false;
}
async function leave(quiet) {
  if (busy || !room) return; busy = true; const id = room.R.id; play('door'); curtain(id, 'Entrance hall', ''); await wait(450);
  room.leave(); room = null; document.body.dataset.room = ''; hall.wake(); const back = hall.arrive(id); if (!quiet) address(''); raise(); await back; busy = false; hallPage();
}
// The browser's Back button walks out of a room, and a link can lead straight to one
function address(id) { try { const h = id ? '#' + id : location.pathname + location.search; if ((location.hash.slice(1) || '') !== id) history.pushState(null, '', h); } catch { /* not allowed in every frame */ } }
addEventListener('popstate', async () => { const id = location.hash.slice(1); while (busy) await wait(100); if (room && room.R.id !== id) await leave(true); if (!room && ROOMS[id]) enter(id); });

// ---- start ----
const icon = () => { $('sound').innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/>${save.muted ? '<path d="M17 9l5 6m0-6l-5 6"/>' : '<path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/>'}</svg>`; $('sound').setAttribute('aria-pressed', !save.muted); $('sound').setAttribute('aria-label', save.muted ? 'Turn sound on' : 'Turn sound off'); mute(save.muted); };
$('sound').onclick = () => { save.muted = !save.muted; keep(); icon(); };

async function start(was = {}) {
  paper(); icon();
  try {
    const fonts = Promise.race([Promise.all(['40px "IM Fell English"', '17px "Old Standard TT"', '700 17px "Old Standard TT"', '600 40px Caveat'].map(f => document.fonts.load(f))).catch(() => {}), wait(4000)]);
    progress(0.4); await fonts; for (const id in ROOMS) count[id] = (await ROOMS[id].list()).default.reduce((s, c) => s + c[1].length, 0);
    progress(0.8); renderer = makeRenderer($('stage')); hall = new Hall($('stage'), renderer);
  } catch (e) { console.error(e); $('loadmsg').textContent = /webgl/i.test(e.message) ? 'This browser cannot show 3D graphics. Try Chrome, Edge, Firefox or Safari with hardware acceleration on.' : 'The building could not be opened. Reload the page to try again.'; return; }
  hall.on = id => id === 'gate' ? goIn() : enter(id);
  $('goin').onclick = goIn; document.querySelectorAll('[data-room-door]').forEach(b => { const id = b.dataset.roomDoor; b.onclick = () => enter(id); b.onmouseenter = b.onfocus = () => hall.point(id); b.onmouseleave = b.onblur = () => hall.point(null); });
  hall.wake(); if (save.visited) hall.stand();
  const first = was.room ?? location.hash.slice(1);
  let last = performance.now(), n = 0;
  const frame = now => { requestAnimationFrame(frame); if (window.__hold) return; const dt = Math.min(0.1, Math.max(0, now - last) / 1000); last = now; tick(dt, now / 1000, n++); };
  requestAnimationFrame(frame);
  if (ROOMS[first]) { hall.stand(); await enter(first, was, true); } else { hallPage(); tick(0, 0, 0); raise(); }
}
const tick = (dt, t, n) => room ? room.tick(dt, t, n) : hall.frame(dt);
window.__lab = { tick, get room() { return room; }, get lab() { return room?.lab; }, get stage() { return room?.stage; }, get hall() { return hall; }, get busy() { return busy; }, enter, leave, goIn };

const hot = window.claude?.hot; hot?.snapshot?.(() => room ? { room: room.R.id, ...room.where() } : {});
if (hot?.ready) hot.ready(d => start(d ?? {})); else start(hot?.data ?? {});
