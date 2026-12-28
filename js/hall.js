// The building: its front, the entrance hall, and the two laboratory doors.
// Metres, z upward. The street is at y < 0, the front wall at y = 0 and the laboratory doors at the far end of the hall.
import * as THREE from 'three';
import { RoundedBoxGeometry } from '../lib/RoundedBoxGeometry.js';
import { V, canvas, grain, rnd, calm, surroundings } from './stage.js';

const HALF = 3.9, END = 7.6, HIGH = 3.7, DOOR = { w: 1.16, h: 2.3 };
const ROOMS = {
  chemistry: { x: -1.75, wall: '#2c5f4a', wood: '#2f6b54', glow: '#bfe8c8', name: 'Chemistry' },
  physics: { x: 1.75, wall: '#24506b', wood: '#2b5f82', glow: '#bfdcf2', name: 'Physics' },
};
const FELL = '"IM Fell English","Old Standard TT",Georgia,serif', STD = '"Old Standard TT",Georgia,serif', HAND = '"Caveat","Segoe Print",cursive';
const SPOTS = { street: [V(0.5, -11.5, 1.65), V(0, 0, 2.75)], step: [V(0, -1.9, 1.65), V(0, 4, 1.7)], hall: [V(0, 0.75, 1.62), V(0, END, 1.62)] };
const ease = u => u * u * (3 - 2 * u);

export class Hall {
  constructor(el, renderer) {
    this.el = el; this.renderer = renderer; this.awake = false; this.t = 0; this.place = 'street'; this.day = 1;
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color('#1a2534'); this.scene.environment = surroundings(renderer); this.scene.environmentIntensity = 0.35;
    this.camera = new THREE.PerspectiveCamera(50, 1, 0.05, 80); this.camera.up.set(0, 0, 1);
    this.pos = SPOTS.street[0].clone(); this.at = SPOTS.street[1].clone(); this.sway = new THREE.Vector2(); this.lean = new THREE.Vector2();
    this.hits = []; this.doors = {}; this.moving = []; this.hot = null;
    const M = (color, roughness, metalness = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...o });
    const oak = grain('#6b4226', '#241006', 1, 512, 256);
    this.m = { walnut: M('#ffffff', 0.45, 0, { map: oak }), brass: M('#d9a441', 0.26, 1), stone: M('#cfc4a8', 0.85), plaster: M('#e4d9bd', 0.95), ceiling: M('#efe6cf', 1), iron: M('#22272b', 0.5, 0.6), leaf: M('#33573a', 0.9), pot: M('#8c4a2c', 0.8), marble: M('#f0eadb', 0.3), steel: M('#cfd6dc', 0.2, 1),
      glass: new THREE.MeshPhysicalMaterial({ color: '#dff0ea', roughness: 0.08, transparent: true, opacity: 0.2, depthWrite: false }), ghost: new THREE.MeshBasicMaterial({ visible: false }), lamp: new THREE.MeshBasicMaterial({ color: '#ffe4ad', toneMapped: false }) };
    this.street(); this.inside(); for (const id in ROOMS) this.door(id, ROOMS[id]);
    this.pointer(); new ResizeObserver(() => this.awake && this.resize()).observe(el);
  }
  add(geo, mat, x, y, z, parent = this.scene, cast = false) { const o = new THREE.Mesh(geo, typeof mat === 'string' ? this.m[mat] : mat); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o; }
  box(sx, sy, sz, mat, x, y, z, parent, cast) { return this.add(new THREE.BoxGeometry(sx, sy, sz), mat, x, y, z, parent, cast); }
  cyl(r, h, mat, x, y, z, parent, r2 = r) { return this.add(new THREE.CylinderGeometry(r2, r, h, 28).rotateX(Math.PI / 2), mat, x, y, z, parent); }
  lathe(pts, mat, x, y, z, parent) { return this.add(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 32).rotateX(Math.PI / 2), mat, x, y, z, parent); }
  // A painted panel facing the street
  sign(w, h, px, draw, x, y, z, parent, o = {}) { const map = canvas(px, Math.round(px * h / w), draw), s = this.add(new THREE.PlaneGeometry(w, h).rotateX(Math.PI / 2), o.lit ? new THREE.MeshBasicMaterial({ map, toneMapped: false }) : new THREE.MeshStandardMaterial({ map, roughness: 0.7, transparent: !!o.clear }), x, y, z, parent); s.map = map; return s; }

  // ---- outside ----
  street() {
    const { scene } = this;
    // evening sky, far hills
    this.sign(90, 40, 1024, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#1b2c4a'); q.addColorStop(0.45, '#53648a'); q.addColorStop(0.66, '#d39a7c'); q.addColorStop(0.76, '#f3cf9a'); q.addColorStop(1, '#8c7a70'); g.fillStyle = q; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,250,230,${rnd() * 0.8})`; g.fillRect(rnd() * w, rnd() * h * 0.42, 1.4, 1.4); }
      for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(250,205,170,${0.05 + rnd() * 0.12})`; g.beginPath(); g.ellipse(rnd() * w, h * (0.4 + rnd() * 0.28), 60 + rnd() * 120, 4 + rnd() * 9, 0, 0, 7); g.fill(); }
      g.fillStyle = '#3d4a54'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, h * 0.75 - Math.sin(x * 0.011) * 12 - Math.sin(x * 0.043) * 4); g.lineTo(w, h); g.fill(); }, 0, 26, 9, scene, { lit: true });
    const pave = canvas(1024, 1024, (g, w) => { g.fillStyle = '#6f6a62'; g.fillRect(0, 0, w, w); for (let r = 0; r < 12; r++) for (let c = 0; c < 9; c++) { const s = 90 + rnd() * 34; g.fillStyle = `rgb(${s + 14},${s + 8},${s})`; g.fillRect(c * 128 - (r % 2) * 64 + 2, r * 86 + 2, 123, 81); } }); pave.wrapS = pave.wrapT = THREE.RepeatWrapping; pave.repeat.set(5, 4);
    this.add(new THREE.PlaneGeometry(34, 22), new THREE.MeshStandardMaterial({ map: pave, roughness: 0.95 }), 0, -11, -0.34);
    for (const s of [-1, 1]) this.box(9.5, 7, 0.1, new THREE.MeshStandardMaterial({ color: '#41573a', roughness: 1 }), s * 7.6, -4.3, -0.31);
    // steps
    for (let i = 0; i < 3; i++) this.box(3.6 + (2 - i) * 0.5, 0.34 * (3 - i) + 0.5, 0.115, 'stone', 0, -(0.34 * (3 - i) + 0.5) / 2, -0.29 + i * 0.115, scene, true);
    // brick front with openings for the door and windows
    const brick = canvas(1024, 1024, (g, w) => { g.fillStyle = '#b7a287'; g.fillRect(0, 0, w, w); for (let r = 0; r < 32; r++) for (let c = -1; c < 9; c++) { const s = rnd(); g.fillStyle = `rgb(${138 + s * 38},${70 + s * 26},${50 + s * 20})`; g.fillRect(c * 128 + (r % 2) * 64 + 3, r * 32 + 3, 122, 26); } }); brick.wrapS = brick.wrapT = THREE.RepeatWrapping; brick.repeat.set(0.42, 0.42);
    const front = new THREE.Shape(); front.moveTo(-8, -0.35); front.lineTo(8, -0.35); front.lineTo(8, 7); front.lineTo(-8, 7); front.lineTo(-8, -0.35);
    const hole = (x, z, w, h, arch) => { const p = new THREE.Path(); p.moveTo(x - w / 2, z); p.lineTo(x + w / 2, z); p.lineTo(x + w / 2, z + h); if (arch) p.absarc(x, z + h, w / 2, 0, Math.PI); else p.lineTo(x - w / 2, z + h); p.lineTo(x - w / 2, z); front.holes.push(p); };
    hole(0, 0, 2.3, 2.75); const wins = []; for (const x of [-6.2, -4.1, 4.1, 6.2]) { wins.push([x, 0.85, 1.15, 1.35, true]); wins.push([x, 4.15, 1.05, 1.45, false]); } for (const x of [-1.3, 0, 1.3]) wins.push([x, 4.4, 0.8, 1.2, false]); wins.forEach(w => hole(...w));
    this.add(new THREE.ExtrudeGeometry(front, { depth: 0.3, bevelEnabled: false }).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ map: brick, roughness: 0.95 }), 0, 0.3, 0, scene, true);
    for (const [x, z, w, h, arch] of wins) {
      const tint = x < -2 ? '#cfeccb' : x > 2 ? '#cbe2f4' : '#ffe2a8', H = h + (arch ? w / 2 : 0);
      this.sign(w + 0.1, H + 0.1, 128, (g, W, Hh) => { const q = g.createLinearGradient(0, 0, 0, Hh); q.addColorStop(0, tint); q.addColorStop(1, '#f4b75e'); g.fillStyle = q; g.fillRect(0, 0, W, Hh); g.fillStyle = 'rgba(60,40,30,.35)'; for (let i = 0; i < 4; i++) { const u = 12 + rnd() * 90, v = 14 + rnd() * 26; g.fillRect(u, Hh - v, 8 + rnd() * 10, v); } }, x, 0.24, z + H / 2, scene, { lit: true });
      this.box(0.035, 0.05, H, 'plaster', x, 0.16, z + H / 2); for (const u of [0.34, 0.68]) this.box(w, 0.05, 0.035, 'plaster', x, 0.16, z + h * u); this.box(w + 0.3, 0.24, 0.09, 'stone', x, -0.06, z - 0.05, scene, true);
      if (!arch) this.box(w + 0.3, 0.14, 0.14, 'stone', x, -0.04, z + h + 0.07, scene, true); else { const a = new THREE.Shape(); a.absarc(0, 0, w / 2 + 0.14, 0, Math.PI); a.absarc(0, 0, w / 2, Math.PI, 0, true); this.add(new THREE.ExtrudeGeometry(a, { depth: 0.1, bevelEnabled: false, curveSegments: 20 }).rotateX(Math.PI / 2), 'stone', x, 0.02, z + h, scene, true); }
    }
    // stone dressings, door case, name of the building
    this.box(16.4, 0.5, 0.2, 'stone', 0, 0.08, 7.05, scene, true); this.box(16.2, 0.4, 0.1, 'stone', 0, 0.06, 3.62, scene, true); this.box(16.2, 0.42, 0.32, 'stone', 0, 0.08, -0.12, scene, true);
    for (const s of [-1, 1]) { this.lathe([[0.2, 0], [0.2, 0.12], [0.145, 0.18], [0.13, 2.5], [0.17, 2.62], [0.21, 2.75], [0, 2.75]], 'stone', s * 1.45, -0.32, 0).castShadow = true; this.box(0.1, 0.32, 2.75, 'stone', s * 1.2, 0.14, 1.375); }
    this.box(3.7, 0.62, 0.52, 'stone', 0, -0.24, 3.01, scene, true); this.box(3.95, 0.74, 0.09, 'stone', 0, -0.26, 3.31, scene, true);
    const ped = new THREE.Shape(); ped.moveTo(-1.97, 0); ped.lineTo(1.97, 0); ped.lineTo(0, 0.7); this.add(new THREE.ExtrudeGeometry(ped, { depth: 0.6, bevelEnabled: false }).rotateX(Math.PI / 2), 'stone', 0, 0.02, 3.35, scene, true);
    this.sign(3.3, 0.36, 1024, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#4a3a22'; g.font = `400 84px ${FELL}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('STEM  LABORATORIES', w / 2, h / 2 + 4, w - 40); }, 0, -0.556, 3.01, scene, { clear: true });
    // lanterns and clipped trees
    for (const s of [-1, 1]) { this.box(0.16, 0.2, 0.3, 'iron', s * 2.05, -0.14, 2.2); this.box(0.11, 0.16, 0.22, 'lamp', s * 2.05, -0.17, 2.2); const l = new THREE.PointLight('#ffc27a', 7, 7, 2); l.position.set(s * 2.05, -0.75, 2.2); scene.add(l);
      this.cyl(0.24, 0.42, 'pot', s * 2.5, -1.25, -0.05, scene, 0.3); this.cyl(0.035, 0.5, 'walnut', s * 2.5, -1.25, 0.4); for (const [r, z] of [[0.36, 0.75], [0.27, 1.22], [0.17, 1.6]]) this.add(new THREE.IcosahedronGeometry(r, 3), 'leaf', s * 2.5, -1.25, z, scene, true); }
    this.sun = new THREE.DirectionalLight('#ffd0a0', 1.7); this.sun.position.set(-9, -13, 11); this.sun.castShadow = true; this.sun.shadow.mapSize.set(1024, 1024); Object.assign(this.sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -5, near: 2, far: 34 }); this.sun.shadow.normalBias = 0.03; this.sun.target.position.set(0, 0, 1.5); scene.add(this.sun, this.sun.target);
    this.dusk = new THREE.HemisphereLight('#b9c9ea', '#6d5a48', 0.95); scene.add(this.dusk);
    // front doors
    this.gates = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * 1.15, 0.2, 0); scene.add(g); const c = -s * 0.572; this.box(1.14, 0.06, 2.74, 'walnut', c, 0, 1.37, g, true); for (const [z, h] of [[0.6, 0.8], [1.85, 1.3]]) this.box(0.8, 0.075, h, 'walnut', c, 0, z, g); for (const z of [1.55, 1.85, 2.15]) this.box(0.6, 0.082, 0.24, 'lamp', c, 0, z, g);
      this.cyl(0.018, 0.34, 'brass', -s * 1.03, -0.07, 1.2, g); this.box(0.8, 0.082, 0.18, 'brass', c, 0, 0.12, g); return g; });
    this.hit(2.3, 0.3, 2.75, 0, 0.1, 1.37, 'gate');
  }
  hit(sx, sy, sz, x, y, z, id) { const o = this.box(sx, sy, sz, 'ghost', x, y, z); this.hits.push({ o, id }); return o; }

  // ---- the entrance hall ----
  inside() {
    const { scene, m } = this, mid = END / 2 + 0.15;
    const tiles = canvas(512, 512, (g, w) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const d = (i + j) % 2, s = rnd() * 12; g.fillStyle = d ? `rgb(${44 + s},${52 + s},${54 + s})` : `rgb(${226 + s},${216 + s},${194 + s})`; g.fillRect(i * 128, j * 128, 128, 128); g.strokeStyle = d ? 'rgba(200,210,205,.13)' : 'rgba(120,100,70,.2)'; for (let k = 0; k < 3; k++) { g.lineWidth = 1 + rnd() * 2; g.beginPath(); const x = i * 128, y = j * 128; g.moveTo(x + rnd() * 128, y); g.quadraticCurveTo(x + rnd() * 128, y + 64, x + rnd() * 128, y + 128); g.stroke(); } } }); tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.repeat.set(3.9, 3.7);
    this.add(new THREE.PlaneGeometry(HALF * 2, END), new THREE.MeshStandardMaterial({ map: tiles, roughness: 0.28 }), 0, mid, 0.001);
    this.add(new THREE.PlaneGeometry(HALF * 2, END).rotateX(Math.PI), 'ceiling', 0, mid, HIGH); for (let i = 0; i < 4; i++) this.box(HALF * 2, 0.16, 0.12, 'plaster', 0, 1.2 + i * 1.75, HIGH - 0.06);
    // side walls, wainscot, cornice
    for (const s of [-1, 1]) { this.box(0.1, END, HIGH, 'plaster', s * (HALF + 0.05), mid, HIGH / 2); this.box(0.05, END, 1.05, 'walnut', s * (HALF - 0.02), mid, 0.525); this.box(0.09, END, 0.05, 'walnut', s * (HALF - 0.04), mid, 1.07); this.box(0.08, END, 0.14, 'walnut', s * (HALF - 0.03), mid, 0.07); this.box(0.16, END, 0.13, 'marble', s * (HALF - 0.07), mid, HIGH - 0.07); for (let i = 0; i < 7; i++) this.box(0.03, 0.78, 0.66, 'walnut', s * (HALF - 0.05), 0.85 + i * 1.05, 0.56); }
    // end wall, with two openings
    const wall = new THREE.Shape(); wall.moveTo(-HALF, 0); wall.lineTo(HALF, 0); wall.lineTo(HALF, HIGH); wall.lineTo(-HALF, HIGH); wall.lineTo(-HALF, 0);
    for (const id in ROOMS) { const x = ROOMS[id].x, p = new THREE.Path(), w = DOOR.w / 2; p.moveTo(x - w, 0); p.lineTo(x + w, 0); p.lineTo(x + w, DOOR.h); p.lineTo(x - w, DOOR.h); p.lineTo(x - w, 0); wall.holes.push(p); }
    this.add(new THREE.ExtrudeGeometry(wall, { depth: 0.2, bevelEnabled: false }).rotateX(Math.PI / 2), 'plaster', 0, END + 0.2, 0);
    for (const [x, w] of [[0, 2.0], [-3.2, 1.4], [3.2, 1.4]]) { this.box(w, 0.05, 1.05, 'walnut', x, END - 0.02, 0.525); this.box(w, 0.09, 0.05, 'walnut', x, END - 0.04, 1.07); this.box(w, 0.08, 0.14, 'walnut', x, END - 0.03, 0.07); }
    this.box(HALF * 2, 0.16, 0.13, 'marble', 0, END - 0.07, HIGH - 0.07);
    // notice board between the doors
    this.box(1.42, 0.05, 1.12, 'walnut', 0, END - 0.02, 1.86); this.board = this.sign(1.32, 1.02, 1024, () => {}, 0, END - 0.05, 1.86);
    const clock = this.sign(0.5, 0.5, 256, (g, w) => { g.clearRect(0, 0, w, w); g.fillStyle = '#f5edd6'; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#6a431f'; g.stroke(); g.fillStyle = '#26180c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 26px ${STD}`; ['XII', 'III', 'VI', 'IX'].forEach((t, i) => g.fillText(t, 128 + Math.sin(i * Math.PI / 2) * 86, 130 - Math.cos(i * Math.PI / 2) * 86)); for (let i = 0; i < 12; i++) if (i % 3) { const a = i * Math.PI / 6; g.fillRect(126 + Math.sin(a) * 92, 126 - Math.cos(a) * 92, 5, 5); } }, 0, END - 0.03, 2.8, scene, { clear: true });
    const hand = (l, w) => { const g = new THREE.Group(); g.position.set(0, END - 0.045, 2.8); this.box(w, 0.006, l, 'iron', 0, 0, l / 2 - 0.02, g); scene.add(g); return g; }; this.hands = [hand(0.13, 0.016), hand(0.19, 0.01)];
    // pictures on the side walls
    const frame = (s, y, w, h, draw) => { const g = new THREE.Group(); g.position.set(s * (HALF - 0.02), y, 2.02); g.rotation.z = -s * Math.PI / 2; scene.add(g); this.box(w + 0.12, 0.05, h + 0.12, 'walnut', 0, 0, 0, g); this.sign(w, h, 640, draw, 0, -0.03, 0, g); };
    const paper = (g, w, h, t) => { g.fillStyle = '#f0e5c8'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a1a0e'; g.textAlign = 'center'; g.font = `400 40px ${FELL}`; g.fillText(t, w / 2, 52); g.lineWidth = 2; g.strokeStyle = '#2a1a0e'; };
    frame(-1, 6, 1.9, 1.15, (g, w, h) => { paper(g, w, h, 'The Elements'); const cols = [[0, 7], [0, 1, 6, 6]]; const c = ['#d98a6a', '#e3b85a', '#8fb58a', '#7fa8c2', '#b595c0'], S = 31; const L = [2, 8, 8, 18, 18, 18, 18]; L.forEach((n, r) => { for (let i = 0; i < 18; i++) { const on = n === 18 || (n === 2 ? i === 0 || i === 17 : i < 2 || i > 11); if (!on) continue; g.fillStyle = c[i < 2 ? 0 : i < 12 ? 1 : i < 15 ? 2 : i < 17 ? 3 : 4]; g.fillRect(40 + i * S, 84 + r * S, S - 3, S - 3); } }); for (let r = 0; r < 2; r++) for (let i = 0; i < 14; i++) { g.fillStyle = '#c9a98f'; g.fillRect(40 + (i + 3) * S, 312 + r * S, S - 3, S - 3); } });
    frame(1, 6, 1.9, 1.15, (g, w, h) => { paper(g, w, h, 'The Planets in their Courses'); g.translate(w / 2, h / 2 + 24); [36, 62, 92, 126, 170, 222, 270].forEach((r, i) => { g.beginPath(); g.ellipse(0, 0, r, r * 0.52, 0, 0, 7); g.stroke(); const a = i * 1.9 + 0.5; g.fillStyle = ['#8a7a6a', '#d9b36a', '#5f8fae', '#b5512f', '#cf9f6a', '#d8bd86', '#7fb0b8'][i]; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r * 0.52, [4, 7, 8, 6, 15, 12, 9][i], 0, 7); g.fill(); }); g.fillStyle = '#e8a93a'; g.beginPath(); g.arc(0, 0, 17, 0, 7); g.fill(); });
    frame(-1, 2.7, 1, 1.15, (g, w, h) => { paper(g, w, h, ''); g.lineWidth = 9; g.lineJoin = 'round'; const s = w / 300; g.scale(s, s); g.translate(-105, -270); g.beginPath(); g.moveTo(222, 348); g.lineTo(290, 348); g.moveTo(230, 348); g.lineTo(230, 425); g.lineTo(158, 545); g.quadraticCurveTo(150, 572, 180, 572); g.lineTo(332, 572); g.quadraticCurveTo(362, 572, 354, 545); g.lineTo(282, 425); g.lineTo(282, 348); g.moveTo(187, 498); g.lineTo(325, 498); g.stroke(); });
    frame(1, 2.7, 1, 1.15, (g, w, h) => { paper(g, w, h, ''); g.lineWidth = 8; for (const r of [0, 1.047, 2.094]) { g.beginPath(); g.ellipse(w / 2, h / 2, w * 0.38, w * 0.13, r, 0, 7); g.stroke(); } g.fillStyle = '#a6231c'; g.beginPath(); g.arc(w / 2, h / 2, 26, 0, 7); g.fill(); });
    // a plinth by each door: a flask that bubbles, and an orrery that turns
    const plinth = x => { this.box(0.46, 0.46, 0.86, 'marble', x, END - 0.75, 0.43); this.box(0.54, 0.54, 0.07, 'marble', x, END - 0.75, 0.89); this.box(0.54, 0.54, 0.09, 'marble', x, END - 0.75, 0.045); };
    plinth(-3.3); plinth(3.3); const py = END - 0.75;
    this.lathe([[0, 0], [0.13, 0], [0.16, 0.02], [0.155, 0.05], [0.05, 0.27], [0.045, 0.42], [0.06, 0.44]], 'glass', -3.3, py, 0.93); this.lathe([[0, 0.006], [0.15, 0.02], [0.147, 0.05], [0.095, 0.17], [0, 0.17]], new THREE.MeshStandardMaterial({ color: '#2f9f7c', emissive: '#0f5a42', roughness: 0.2, transparent: true, opacity: 0.85 }), -3.3, py, 0.93);
    this.fizz = Array.from({ length: 12 }, (_, i) => this.add(new THREE.SphereGeometry(0.007 + (i % 3) * 0.003, 10, 8), 'marble', -3.3 + Math.sin(i * 2.4) * 0.05, py - 0.03 + Math.cos(i * 2.4) * 0.05, 1));
    this.cyl(0.1, 0.03, 'brass', 3.3, py, 0.945); this.cyl(0.008, 0.26, 'brass', 3.3, py, 1.08); this.add(new THREE.SphereGeometry(0.05, 24, 16), new THREE.MeshStandardMaterial({ color: '#ffc94d', emissive: '#c77a10', emissiveIntensity: 0.6, roughness: 0.4 }), 3.3, py, 1.22);
    this.orrery = [[0.11, 0.013, '#b9a58a', 1.6], [0.17, 0.02, '#5f8fae', 1], [0.24, 0.017, '#b5512f', 0.55], [0.31, 0.034, '#d8bd86', 0.22]].map(([r, q, c, w], i) => { const g = new THREE.Group(); g.position.set(3.3, py, 1.04 + i * 0.012); g.rotation.z = i * 2; scene.add(g); this.add(new THREE.CylinderGeometry(0.0035, 0.0035, r, 8).rotateZ(Math.PI / 2), 'brass', r / 2, 0, 0, g); this.cyl(0.003, 0.18 - i * 0.012, 'brass', r, 0, 0.09 - i * 0.006, g); this.add(new THREE.SphereGeometry(q, 20, 14), new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 }), r, 0, 0.18 - i * 0.012, g); return { g, w }; });
    // benches, ferns, coats on hooks
    for (const s of [-1, 1]) { this.box(0.42, 1.7, 0.06, 'walnut', s * 3.55, 4.9, 0.45); for (const y of [4.2, 5.6]) this.box(0.36, 0.07, 0.42, 'walnut', s * 3.55, y, 0.21);
      this.lathe([[0.1, 0], [0.17, 0.3], [0.2, 0.34], [0.17, 0.34]], 'pot', s * 3.45, 1.55, 0); for (let i = 0; i < 14; i++) { const l = this.add(new THREE.SphereGeometry(0.5, 10, 8).scale(0.13, 0.05, 1).translate(0, 0, 0.45), 'leaf', s * 3.45, 1.55, 0.32); l.rotation.set(Math.cos(i * 2.4) * (0.25 + (i % 4) * 0.17), Math.sin(i * 2.4) * (0.25 + (i % 4) * 0.17), i); l.scale.setScalar(0.62 + (i % 3) * 0.12); } }
    const rug = canvas(512, 1024, (g, w, h) => { g.fillStyle = '#6d2130'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8ab55'; g.lineWidth = 10; g.strokeRect(24, 24, w - 48, h - 48); g.lineWidth = 3; g.strokeRect(44, 44, w - 88, h - 88); for (let i = 0; i < 7; i++) { g.save(); g.translate(w / 2, 150 + i * 121); g.rotate(Math.PI / 4); g.strokeRect(-34, -34, 68, 68); g.strokeRect(-18, -18, 36, 36); g.restore(); } for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(0,0,0,${rnd() * 0.12})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } });
    this.add(new THREE.PlaneGeometry(1.7, 4.6), new THREE.MeshStandardMaterial({ map: rug, roughness: 1 }), 0, 3.6, 0.006);
    // lamps
    for (const y of [2.6, 5.6]) { this.cyl(0.008, 0.6, 'brass', 0, y, HIGH - 0.3); this.lathe([[0.02, 0.2], [0.06, 0.16], [0.24, 0], [0.235, 0], [0.055, 0.15]], Object.assign(m.brass.clone(), { side: THREE.DoubleSide }), 0, y, HIGH - 0.8); this.add(new THREE.SphereGeometry(0.075, 20, 14), 'lamp', 0, y, HIGH - 0.76); const l = new THREE.PointLight('#ffd79a', 13, 9, 1.8); l.position.set(0, y, HIGH - 0.95); scene.add(l); }
  }

  // A laboratory door with a pane of glass, and a glimpse of the room behind it
  door(id, R) {
    const { scene, m } = this, { w, h } = DOOR, x = R.x, wood = new THREE.MeshStandardMaterial({ color: R.wood, roughness: 0.5 }), dark = new THREE.MeshStandardMaterial({ color: new THREE.Color(R.wood).multiplyScalar(0.62), roughness: 0.5 });
    for (const s of [-1, 1]) this.box(0.13, 0.1, h + 0.13, 'walnut', x + s * (w / 2 + 0.065), END - 0.03, h / 2 + 0.065); this.box(w + 0.4, 0.13, 0.12, 'walnut', x, END - 0.045, h + 0.07); this.box(w + 0.5, 0.17, 0.045, 'walnut', x, END - 0.06, h + 0.15);
    const plate = this.sign(1.5, 0.38, 768, (g, W, H) => { const q = g.createLinearGradient(0, 0, W, H); q.addColorStop(0, '#c08a33'); q.addColorStop(0.45, '#f0cf86'); q.addColorStop(1, '#b57f2b'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.strokeStyle = '#4a2f0c'; g.lineWidth = 5; g.strokeRect(12, 12, W - 24, H - 24); g.fillStyle = '#2e1c06'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `400 104px ${FELL}`; g.fillText(`${R.name} Lab`, W / 2, H / 2 + 6, W - 60); }, x, END - 0.05, h + 0.45);
    this.box(1.58, 0.03, 0.46, 'walnut', x, END - 0.025, h + 0.45);
    const leaf = new THREE.Group(); leaf.position.set(x - w / 2 + 0.01, END + 0.05, 0); scene.add(leaf); const c = w / 2 - 0.01, W = w - 0.02;
    // stiles and rails around the pane, then two raised panels
    for (const u of [0.075, W - 0.075]) this.box(0.15, 0.05, h - 0.02, wood, u, 0, h / 2, leaf); for (const [z, t] of [[0.12, 0.24], [1.04, 0.16], [h - 0.09, 0.16]]) this.box(W, 0.05, t, wood, c, 0, z, leaf);
    this.box(W - 0.2, 0.024, 0.8, dark, c, 0, 0.6, leaf); for (const u of [c - 0.21, c + 0.21]) this.add(new RoundedBoxGeometry(0.34, 0.046, 0.62, 2, 0.012), wood, u, 0, 0.6, leaf);
    const pane = this.box(W - 0.28, 0.008, h - 1.28, 'glass', c, 0, 1.63, leaf); for (const z of [1.4, 1.8]) this.box(W - 0.28, 0.03, 0.02, wood, c, 0, z, leaf); this.box(0.02, 0.03, h - 1.28, wood, c, 0, 1.63, leaf);
    this.box(0.07, 0.012, 0.24, 'brass', W - 0.075, -0.03, 1.02, leaf); this.add(new THREE.SphereGeometry(0.034, 20, 14), 'brass', W - 0.075, -0.075, 1.05, leaf); this.cyl(0.012, 0.05, 'brass', W - 0.075, -0.05, 1.05, leaf).rotation.x = Math.PI / 2; this.box(W - 0.24, 0.054, 0.15, 'brass', c, 0, 0.12, leaf);
    // the glimpse: green or blue walls, a lit bench, a blackboard
    const inn = new THREE.Group(); inn.position.set(x, END + 0.2, 0); scene.add(inn); const wall = new THREE.MeshStandardMaterial({ color: R.wall, roughness: 0.95, side: THREE.DoubleSide }), half = 1.7, deep = 3.2;
    this.add(new THREE.PlaneGeometry(half * 2, deep), 'walnut', 0, deep / 2, 0.002, inn); this.add(new THREE.PlaneGeometry(half * 2, 3.2).rotateX(Math.PI / 2), wall, 0, deep, 1.6, inn); for (const s of [-1, 1]) this.add(new THREE.PlaneGeometry(deep, 3.2).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), wall, s * half, deep / 2, 1.6, inn); this.add(new THREE.PlaneGeometry(half * 2, deep), new THREE.MeshStandardMaterial({ color: '#e9dfc6', side: THREE.DoubleSide }), 0, deep / 2, 3.1, inn);
    this.box(half * 2, 0.04, 1, 'walnut', 0, deep - 0.03, 0.5, inn); this.box(1.5, 0.04, 0.8, 'walnut', 0, deep - 0.03, 1.75, inn);
    this.sign(1.4, 0.7, 512, (g, a, b) => { g.fillStyle = '#22312d'; g.fillRect(0, 0, a, b); g.fillStyle = 'rgba(240,238,225,.9)'; g.textAlign = 'center'; g.font = `600 58px ${HAND}`; (id === 'physics' ? ['F = ma', 'E = mc²', 'V = IR'] : ['pV = nRT', '2H₂ + O₂ → 2H₂O', 'c = n / V']).forEach((t, i) => g.fillText(t, a / 2, 74 + i * 72)); }, 0, deep - 0.06, 1.75, inn);
    this.box(2, 0.7, 0.07, 'walnut', 0, 2.1, 0.9, inn); for (const s of [-0.9, 0.9]) this.box(0.08, 0.6, 0.87, 'walnut', s, 2.1, 0.43, inn);
    if (id === 'chemistry') [[-0.55, '#d8415f', 0.07], [-0.2, '#e8b52e', 0.085], [0.2, '#3f9f5a', 0.075], [0.58, '#2f6fc0', 0.09]].forEach(([u, col, r]) => { this.lathe([[0, 0], [r, 0], [r, 0.02], [r * 0.95, r * 1.2], [r * 0.3, r * 2.2], [r * 0.3, r * 3]], 'glass', u, 2, 0.94, inn); this.lathe([[0, 0.004], [r * 0.94, 0.006], [r * 0.92, r], [0, r]], new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.25, roughness: 0.2 }), u, 2, 0.94, inn); });
    else { this.box(0.5, 0.26, 0.04, 'walnut', 0, 2, 0.955, inn); for (const s of [-1, 1]) { this.cyl(0.008, 0.42, 'brass', s * 0.23, 2, 1.18, inn); } this.box(0.48, 0.014, 0.014, 'brass', 0, 2, 1.39, inn); this.balls = [-2, -1, 0, 1, 2].map(i => { const g = new THREE.Group(); g.position.set(i * 0.064, 2, 1.39); inn.add(g); this.cyl(0.0015, 0.28, 'iron', 0, 0, -0.14, g); this.add(new THREE.SphereGeometry(0.032, 24, 16), 'steel', 0, 0, -0.3, g); return g; }); }
    const glow = new THREE.PointLight(R.glow, 7, 6, 1.7); glow.position.set(0, 1.5, 2.6); inn.add(glow);
    this.doors[id] = { leaf, open: 0, want: 0, glow, plate }; this.hit(w + 0.2, 0.3, h + 0.7, x, END, (h + 0.7) / 2, id);
  }

  // What the notice board says: [heading, line under it] for each room
  notice(lines) {
    const g = this.board.map.ctx, w = 1024, h = 791; g.fillStyle = '#a9794a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '60,34,12' : '230,190,130'},${rnd() * 0.3})`; g.fillRect(rnd() * w, rnd() * h, 3, 3); }
    const card = (x, y, cw, ch, a, c, f) => { g.save(); g.translate(x, y); g.rotate(a); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 12; g.shadowOffsetY = 5; g.fillStyle = c; g.fillRect(-cw / 2, -ch / 2, cw, ch); g.shadowColor = 'transparent'; g.fillStyle = '#26180c'; g.textAlign = 'center'; f(); g.fillStyle = '#b3261e'; g.beginPath(); g.arc(0, -ch / 2 + 20, 11, 0, 7); g.fill(); g.restore(); };
    card(512, 175, 860, 250, -0.012, '#f3e8cc', () => { g.font = `400 78px ${FELL}`; g.fillText('Laboratories open today', 0, 12, 800); g.font = `italic 44px ${STD}`; g.fillText('Choose a door and walk in', 0, 82, 800); });
    lines.forEach((l, i) => card(270 + i * 484, 545, 440, 360, i ? 0.02 : -0.025, i ? '#dbe7ee' : '#dceadb', () => { g.font = `400 66px ${FELL}`; g.fillText(l[0], 0, -70, 400); g.font = `600 56px ${HAND}`; l.slice(1).forEach((t, j) => g.fillText(t, 0, 16 + j * 62, 400)); }));
    this.board.map.needsUpdate = true;
  }

  // ---- moving about ----
  pointer() {
    const dom = this.renderer.domElement, ray = new THREE.Raycaster(), p = new THREE.Vector2(); let down = null;
    const pick = e => { const b = dom.getBoundingClientRect(); p.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); this.sway.copy(p); ray.setFromCamera(p, this.camera); const h = ray.intersectObjects(this.hits.filter(q => (q.id === 'gate') === (this.place === 'street')).map(q => q.o))[0]; return h && this.hits.find(q => q.o === h.object).id; };
    dom.addEventListener('pointermove', e => { if (!this.awake || this.moving.length) return; const id = pick(e) ?? null; dom.style.cursor = id ? 'pointer' : ''; this.point(id); });
    dom.addEventListener('pointerdown', e => { if (this.awake) down = [e.clientX, e.clientY]; });
    dom.addEventListener('pointerup', e => { if (!this.awake || !down || this.moving.length) return; const near = Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 12; down = null; const id = pick(e); if (near && id) this.on?.(id); });
    dom.addEventListener('pointerleave', () => { if (this.awake) this.point(null); });
  }
  // A door stands ajar while it is pointed at, so it is plain that it opens
  point(id) { this.hot = id; if (this.moving.length) return; for (const k in this.doors) this.doors[k].want = k === id ? 0.16 : 0; }
  wake() { this.awake = true; this.resize(); }
  sleep() { this.awake = false; this.renderer.domElement.style.cursor = ''; }
  resize() {
    const w = this.el.clientWidth || 1, h = this.el.clientHeight || 1; this.renderer.setSize(w, h, false); this.camera.aspect = w / h;
    // Both doors must be in sight on a narrow screen too
    this.camera.fov = Math.min(88, Math.max(this.place === 'street' ? 42 : 46, 2 * Math.atan(0.44 / this.camera.aspect) * 180 / Math.PI)); this.camera.updateProjectionMatrix();
  }
  walk(pos, at, ms) { if (calm) ms = 0; return new Promise(done => this.moving.push({ p0: null, pos, at, ms, t: 0, done })); }
  async goIn() { if (this.place !== 'street') return; this.gate = 1; await this.walk(...SPOTS.step, 2300); this.place = 'hall'; await this.walk(...SPOTS.hall, 1500); this.gate = 0; this.resize(); }
  // Straight into the hall, for a visitor who has been here before
  stand() { this.place = 'hall'; this.day = 0; this.gate = this.gateAt = 0; this.pos.copy(SPOTS.hall[0]); this.at.copy(SPOTS.hall[1]); }
  async approach(id) { const x = ROOMS[id].x; this.renderer.domElement.style.cursor = ''; for (const k in this.doors) this.doors[k].want = k === id ? 1.45 : 0; await this.walk(V(x * 0.96, END - 1.9, 1.6), V(x, END + 2, 1.5), 1250); await this.walk(V(x, END + 0.5, 1.58), V(x, END + 3.4, 1.4), 900); }
  // Back through a laboratory door into the hall
  async arrive(id) { const x = ROOMS[id].x, d = this.doors[id]; this.stand(); d.open = 1.45; d.want = 0; this.pos.set(x * 0.9, END - 1.6, 1.6); this.at.set(x * 0.75, END, 1.6); await this.walk(...SPOTS.hall, 1500); }

  frame(dt) {
    this.t += dt; const q = this.moving[0], k = 1 - Math.exp(-dt * 5);
    if (q) { q.p0 ??= [this.pos.clone(), this.at.clone()]; q.t += dt * 1000; const u = q.ms ? ease(Math.min(1, q.t / q.ms)) : 1; this.pos.lerpVectors(q.p0[0], q.pos, u); this.at.lerpVectors(q.p0[1], q.at, u); if (u >= 1) { this.moving.shift(); q.done(); } }
    this.day += ((this.place === 'street' ? 1 : 0) - this.day) * k; this.sun.intensity = 1.7 * this.day; this.sun.visible = this.day > 0.02; this.dusk.intensity = 0.55 + 0.4 * this.day;
    this.gateAt = (this.gateAt ?? 0) + ((this.gate ?? 0) - (this.gateAt ?? 0)) * (1 - Math.exp(-dt * 2.6)); this.gates.forEach((g, i) => { g.rotation.z = (i ? -1 : 1) * this.gateAt * 1.5; });
    for (const id in this.doors) { const d = this.doors[id]; d.open += (d.want - d.open) * (1 - Math.exp(-dt * 3.6)); d.leaf.rotation.z = d.open; d.glow.intensity = 7 + (id === this.hot ? 4 : 0); }
    if (!calm) { this.lean.lerp(this.moving.length ? new THREE.Vector2() : this.sway, k * 0.5); this.orrery.forEach(o => { o.g.rotation.z += o.w * dt * 0.8; }); this.fizz.forEach((o, i) => { o.position.z = 0.96 + ((this.t * (0.05 + (i % 4) * 0.012) + i * 0.09) % 0.135); }); const a = Math.sin(this.t * 4.4) * 0.5; this.balls[0].rotation.y = Math.max(0, a); this.balls[4].rotation.y = Math.min(0, a); }
    const now = new Date(); this.hands[0].rotation.y = (now.getHours() % 12 + now.getMinutes() / 60) * Math.PI / 6; this.hands[1].rotation.y = now.getMinutes() * Math.PI / 30;
    this.camera.position.copy(this.pos); this.camera.position.x += this.lean.x * 0.12; this.camera.lookAt(this.at.x + this.lean.x * 0.45, this.at.y, this.at.z + this.lean.y * 0.18);
    this.renderer.render(this.scene, this.camera);
  }
}
