// The physics room: everything that makes it different from the chemistry room.
import * as THREE from 'three';
import { canvas, calm, rnd } from '../stage.js';
import { Lab } from './lab.js';
import { figs } from './figs.js';
import { figs2 } from './figs2.js';
import levels from './levels/index.js';
import lessons from './lessons.js';
import syllabus from './syllabus.js';

const theme = {
  title: 'Physics Lab', back: '#16283a', wall: '#24506b', cloth: '#6d2130', eye: 0.53, shadow: { left: -1.9, right: 1.9, top: 1.9, bottom: -1.7 },
  shelf({ add, books, flask, m, X, W }) {
    books(0.42, 0.52); books(0.88, 0.1);
    flask(X + 0.24, 0.88, 0.07, '#2f7f8d'); flask(X + 0.43, 0.88, 0.09, '#b5652a'); flask(X - 0.45, 1.34, 0.085, '#7b2433'); flask(X - 0.24, 1.34, 0.06, '#c79a2b');
    // globe
    const globe = add(new THREE.SphereGeometry(0.13, 32, 20).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ roughness: 0.6, map: canvas(512, 256, (g, w, h) => { g.fillStyle = '#7fa3a0'; g.fillRect(0, 0, w, h); g.fillStyle = '#d3b071'; for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(rnd() * w, h * (0.2 + rnd() * 0.6), 12 + rnd() * 40, 8 + rnd() * 26, rnd() * 3, 0, 7); g.fill(); } g.strokeStyle = 'rgba(60,40,20,.35)'; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(i * w / 12, 0); g.lineTo(i * w / 12, h); g.stroke(); } for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(0, i * h / 6); g.lineTo(w, i * h / 6); g.stroke(); } }) }), X + 0.05, W - 0.16, 1.55);
    globe.rotation.set(0.2, 0.35, 0.8); const ring = add(new THREE.TorusGeometry(0.15, 0.006, 8, 40, Math.PI * 1.1).rotateX(Math.PI / 2), m.brass, X + 0.05, W - 0.16, 1.55); ring.rotation.y = 1.4; add(new THREE.CylinderGeometry(0.01, 0.07, 0.07, 20).rotateX(Math.PI / 2), m.brass, X + 0.05, W - 0.16, 1.375);
  },
  cover: { base: '#6d2130', dark: '20,0,0', light: '180,90,80', art(g, W) { g.font = '400 92px "IM Fell English","Old Standard TT",Georgia,serif'; g.fillText('Physics', W / 2, 210); g.fillText('Lab', W / 2, 306); g.lineWidth = 3; for (const [a, b, r] of [[110, 38, 0], [110, 38, 1.047], [110, 38, 2.094]]) { g.beginPath(); g.ellipse(W / 2, 460, a, b, r, 0, 7); g.stroke(); } g.beginPath(); g.arc(W / 2, 460, 13, 0, 7); g.fill(); g.font = 'italic 34px "Old Standard TT",Georgia,serif'; g.fillText('a course of experiments', W / 2, 622); } },
  props(k) {
    // Newton's cradle, gently swinging
    const cr = k.group([0.62, 0.12, 0]); k.rbox(0.32, 0.18, 0.025, 'walnut', [0, 0, 0.0125], cr); for (const y of [-0.07, 0.07]) { k.cyl(0.004, 0.3, 'brass', [0, y, 0.265], 'x', cr); for (const x of [-0.15, 0.15]) k.cyl(0.004, 0.24, 'brass', [x, y, 0.145], 'z', cr); }
    const balls = [-2, -1, 0, 1, 2].map(i => { const g = k.group([i * 0.0402, 0, 0.265], cr); k.sph(0.02, 'steel', [0, 0, -0.18], g); const a = k.rope(0.0008, 'string'), b = k.rope(0.0008, 'string'); g.add(a.mesh, b.mesh); a.set([0, -0.07, 0], [0, 0, -0.162]); b.set([0, 0.07, 0], [0, 0, -0.162]); return g; });
    // stacked books, inkwell, prism, weights
    const st = k.group([-0.52, 0.2, 0]); [['blue', 0.3, 0.05, 0.1], ['green', 0.27, 0.042, -0.12], ['walnut', 0.24, 0.036, 0.22]].reduce((z, [c, w, h, r]) => { const g = k.group([0, 0, z], st); g.rotation.z = r; k.rbox(w, w * 0.72, h, c, [0, 0, h / 2], g); k.box(w * 0.97, w * 0.7, h * 0.78, 'paper', [0.008, -0.004, h / 2], g); return z + h; }, 0);
    k.apple([-0.5, 0.19, 0.165], 0.038); k.cyl(0.035, 0.05, 'glass', [-0.25, 0.3, 0.026]); k.cyl(0.031, 0.03, 'black', [-0.25, 0.3, 0.018]); k.cyl(0.016, 0.02, 'brass', [-0.25, 0.3, 0.06]);
    [0.03, 0.024, 0.019].forEach((r, i) => { k.cyl(r, r * 1.5, 'brass', [0.32 + i * 0.075, 0.25 - i * 0.02, r * 0.75]); k.sph(r * 0.35, 'brass', [0.32 + i * 0.075, 0.25 - i * 0.02, r * 1.75]); });
    return t => { if (calm) return; const a = Math.sin(t * 5.6) * 0.5; balls[0].rotation.y = Math.max(0, a); balls[4].rotation.y = Math.min(0, a); };
  },
};

// MuJoCo is 6 MB, so it is fetched as the door opens, with a count of how far it has got
async function engine(progress) {
  const [mod, res] = await Promise.all([import('../../lib/mujoco.js'), fetch('./lib/mujoco.wasm')]);
  if (!res.ok) throw new Error('The physics engine did not download');
  const SIZE = 6143410, buf = [], rd = res.body.getReader(); let got = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; buf.push(value); got += value.length; progress(Math.min(0.96, 0.04 + got / SIZE * 0.92), `Unpacking the physics engine, ${(got / 1e6).toFixed(1)} of ${(SIZE / 1e6).toFixed(1)} MB`); }
  return mod.default({ wasmBinary: await new Blob(buf).arrayBuffer() });
}

export default {
  id: 'physics', key: 'physics-lab-v1', title: 'Physics Lab', subject: 'physics', theme, Lab, levels, lessons, syllabus,
  lede: 'Read the page, set up the bench, take the readings. Every experiment ends with the exam questions it prepares you for.',
  emblem: '<svg viewBox="-60 -60 120 120" aria-hidden="true"><ellipse rx="54" ry="19"/><ellipse rx="54" ry="19" transform="rotate(60)"/><ellipse rx="54" ry="19" transform="rotate(120)"/><circle r="6" fill="#2a1a0e"/></svg>',
  figure: (n, o) => (o ? figs2 : { ...figs2, ...figs })[n](o),
  async load(progress) { this.engine ??= await engine(progress); },
};
