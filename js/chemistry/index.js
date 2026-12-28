// The chemistry room: everything that makes it different from the physics room.
import * as THREE from 'three';
import { V, calm } from '../stage.js';
import { glassware } from './glass.js';
import { rigs } from './rigs.js';
import { Lab } from './lab.js';
import { figs } from './figs.js';
import { figs2 } from './figs2.js';
import levels from './levels/index.js';
import lessons from './lessons.js';
import syllabus from './syllabus.js';

const theme = {
  title: 'Chemistry Lab', back: '#14261f', wall: '#2c5f4a', cloth: '#1c4b3a', eye: 0.5, shadow: { left: -1.25, right: 1.25, top: 1.15, bottom: -1.0 },
  kit(k, m) { Object.assign(k, glassware(k, m)); return Object.assign(k, rigs(k)); },
  shelf({ add, books, flask, m, X, W }) {
    const jar = (x, z, r, h, c) => { add(new THREE.CylinderGeometry(r, r, h, 24).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: c, roughness: 0.18 }), x, W - 0.15, z + h / 2, true); add(new THREE.CylinderGeometry(r * 0.45, r * 0.6, h * 0.22, 20).rotateX(Math.PI / 2), m.black, x, W - 0.15, z + h * 1.1); const l = add(new THREE.PlaneGeometry(r * 1.1, h * 0.42).rotateX(Math.PI / 2), m.paper, x, W - 0.151 - r, z + h * 0.45); l.castShadow = false; };
    books(0.42, 0.52);
    [['#5a3314', 0.055, 0.2], ['#1f4f43', 0.05, 0.24], ['#5a3314', 0.062, 0.17], ['#20406b', 0.045, 0.22]].forEach(([c, r, h], i) => jar(X - 0.5 + i * 0.13, 0.88, r, h, c));
    flask(X + 0.12, 0.88, 0.07, '#2f7f8d'); flask(X + 0.31, 0.88, 0.09, '#b5652a'); flask(X + 0.5, 0.88, 0.06, '#7a3f8d'); flask(X - 0.47, 1.34, 0.085, '#7b2433'); flask(X - 0.27, 1.34, 0.06, '#c79a2b');
    [['#5a3314', 0.05, 0.2], ['#1f4f43', 0.045, 0.16]].forEach(([c, r, h], i) => jar(X + 0.38 + i * 0.12, 1.34, r, h, c));
    // ball-and-stick methane
    const at = V(X + 0.08, W - 0.16, 1.55), ball = (r, c, p) => add(new THREE.SphereGeometry(r, 24, 16), new THREE.MeshStandardMaterial({ color: c, roughness: 0.35 }), p.x, p.y, p.z, true);
    ball(0.055, '#222624', at); for (const d of [V(0, 0, 1), V(0.94, 0, -0.33), V(-0.47, -0.7, -0.33), V(-0.47, 0.5, -0.33)]) { const e = at.clone().addScaledVector(d, 0.13); ball(0.036, '#e9e2cf', e); const st = add(new THREE.CylinderGeometry(0.008, 0.008, 0.13, 10), m.oak, 0, 0, 0); st.position.copy(at).lerp(e, 0.5); st.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); }
    add(new THREE.CylinderGeometry(0.01, 0.06, 0.09, 20).rotateX(Math.PI / 2), m.brass, X + 0.08, W - 0.16, 1.39);
  },
  cover: { base: '#1c4b3a', dark: '0,20,10', light: '110,170,140', art(g, W) { g.font = '400 84px "IM Fell English","Old Standard TT",Georgia,serif'; g.fillText('Chemistry', W / 2, 200, 390); g.fillText('Lab', W / 2, 292); g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath(); g.moveTo(222, 348); g.lineTo(290, 348); g.moveTo(230, 348); g.lineTo(230, 425); g.lineTo(158, 545); g.quadraticCurveTo(150, 572, 180, 572); g.lineTo(332, 572); g.quadraticCurveTo(362, 572, 354, 545); g.lineTo(282, 425); g.lineTo(282, 348); g.moveTo(187, 498); g.lineTo(325, 498); g.stroke(); for (const [x, y, r] of [[230, 540, 11], [268, 522, 7], [292, 548, 8]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); } g.font = 'italic 34px "Old Standard TT",Georgia,serif'; g.fillText('a course of experiments', W / 2, 630); } },
  props(k) {
    // A flask boiling over a burner
    const bx = 0.5, by = 0.16; k.tripod([bx, by, 0], 0.17); const fire = k.burner([bx, by, 0]); fire.set(0.75);
    const fl = k.round([bx, by, 0.176], 0.062); fl.set(330, '#2f9bb0', 0.62); const bub = k.bubbles(26, 0.0035), steam = k.steam(14);
    // A rack of coloured solutions
    const rk = k.group([-0.52, 0.12, 0]); rk.rotation.z = 0.18; k.box(0.4, 0.07, 0.012, 'walnut', [0, 0, 0.006], rk); k.box(0.4, 0.07, 0.01, 'walnut', [0, 0, 0.09], rk); for (const x of [-0.19, 0.19]) k.box(0.012, 0.07, 0.1, 'walnut', [x, 0, 0.05], rk);
    [['#c22a4a', 0.7], ['#e0851f', 0.62], ['#e8c52e', 0.55], ['#3f9a4a', 0.62], ['#2a63b5', 0.66], ['#7a3f9c', 0.7]].forEach(([c, a], i) => k.tube([-0.15 + i * 0.06, 0, 0.012], rk).set(11 + (i * 5) % 7, c, a));
    const jug = k.conical([-0.24, 0.3, 0], 250); jug.set(120, '#e8318f', 0.5); const bk = k.beaker([0.27, 0.27, 0], 100); bk.set(60, '#f0b429', 0.55);
    let last = 0; return t => { const dt = calm ? 0 : Math.min(0.1, t - last); last = t; fire.update(dt); bub.update(dt, calm ? 0 : 18, [bx, by, 0.182], fl.level + 0.176, 0.034); steam.update(dt, calm ? 0 : 5, [bx, by, 0.36], 0.012); };
  },
};

export default {
  id: 'chemistry', key: 'chemistry-lab-v1', title: 'Chemistry Lab', subject: 'chemistry', theme, Lab, levels, lessons, syllabus,
  lede: 'Read the page, light the burner, take the readings. Every experiment ends with the exam questions it prepares you for.',
  emblem: '<svg viewBox="-60 -60 120 120" aria-hidden="true"><path d="M-12 -52h24M-9 -52v34L-40 38q-5 12 8 12h64q13 0 8 -12L9 -18v-34M-26 14h52"/><circle cx="-10" cy="32" r="5"/><circle cx="8" cy="26" r="3.5"/><circle cx="14" cy="39" r="4"/></svg>',
  figure: (n, o) => (o ? figs2 : { ...figs2, ...figs })[n](o),
};
