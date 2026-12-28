// The laboratory itself: room, light, camera, and the kit of parts experiments are built from.
// Everything is in metres with z upward, the same frame MuJoCo uses. z = 0 is the bench top.
import * as THREE from 'three';
import { OrbitControls } from '../lib/OrbitControls.js';
import { RoomEnvironment } from '../lib/RoomEnvironment.js';
import { RoundedBoxGeometry } from '../lib/RoundedBoxGeometry.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const FLOOR = -0.9;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

function canvas(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.ctx = g;
  return t;
}
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function grain(base, dark, planks, w = 1024, h = 512) {
  return canvas(w, h, g => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const ph = h / planks;
    for (let p = 0; p < planks; p++) {
      g.save(); g.beginPath(); g.rect(0, p * ph, w, ph); g.clip();
      g.globalAlpha = 0.05 + rnd() * 0.12; g.fillStyle = rnd() > 0.5 ? '#000' : dark; g.fillRect(0, p * ph, w, ph);
      for (let i = 0; i < 46; i++) {
        g.globalAlpha = 0.05 + rnd() * 0.13; g.strokeStyle = dark; g.lineWidth = 0.6 + rnd() * 2;
        const y = p * ph + rnd() * ph, a = rnd() * 9, f = 0.002 + rnd() * 0.006, o = rnd() * 9;
        g.beginPath(); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * f + o) * a); g.stroke();
      }
      if (planks > 1) { g.globalAlpha = 0.55; g.fillStyle = '#1a0d05'; g.fillRect(0, p * ph, w, 2); const s = rnd() * w; g.fillRect(s, p * ph, 2, ph); }
      g.restore();
    }
  });
}

export class Stage {
  constructor(el, tags) {
    this.el = el; this.tags = tags;
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.28;
    el.append(r.domElement);
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color('#16283a');
    const pm = new THREE.PMREMGenerator(r);
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; this.scene.environmentIntensity = 0.32;
    this.camera = new THREE.PerspectiveCamera(32, 1, 0.05, 30); this.camera.up.set(0, 0, 1);
    this.controls = new OrbitControls(this.camera, r.domElement);
    Object.assign(this.controls, { enablePan: false, enableDamping: true, minPolarAngle: 0.7, maxPolarAngle: 1.62, minAzimuthAngle: -1.15, maxAzimuthAngle: 1.15 });
    this.free = { l: 0, r: 0, t: 0, b: 0 };
    this.view = { at: [0, 0, 0.1], w: 1.2, h: 0.8, az: 0, el: 20 };
    this.mats(); this.room(); this.lights();
    this.rig = null; this.drags = []; this.tick = 0;
    this.pointer();
    this.arrow = this.makeArrow();
    this.resize();
    new ResizeObserver(() => this.resize()).observe(el);
  }

  mats() {
    const M = (color, roughness, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
    const oak = grain('#b58148', '#54300f', 1), dark = grain('#5a3a22', '#1f0f06', 1), bench = grain('#98683a', '#3a2010', 5, 2048, 1024);
    this.m = {
      oak: M('#ffffff', 0.55, 0, { map: oak }), walnut: M('#ffffff', 0.45, 0, { map: dark }), bench: M('#ffffff', 0.5, 0, { map: bench }),
      brass: M('#d9a441', 0.24, 1), copper: M('#c96f43', 0.35, 0.95), steel: M('#cfd6dc', 0.2, 1), iron: M('#3b4147', 0.5, 0.75),
      black: M('#17191b', 0.6), red: M('#b3261e', 0.42), blue: M('#1f4f86', 0.42), green: M('#2c5a45', 0.45), felt: M('#6d2130', 1), rubber: M('#1d1d1f', 0.95),
      cork: M('#d2a672', 0.95), paper: M('#efe3c4', 0.9), string: M('#e8dcc0', 0.9), putty: M('#8f9a72', 0.95), sand: M('#d8bd86', 1),
      water: M('#6fa9bf', 0.12, 0, { transparent: true, opacity: 0.6 }), white: M('#f4f1e8', 0.6), alu: M('#b9c1c6', 0.38, 0.9), gold: M('#ffc94d', 0.2, 1), lead: M('#5d636b', 0.6, 0.5), glassy: M('#bfe3ee', 0.05, 0, { transparent: true, opacity: 0.4 }),
      ghost: new THREE.MeshBasicMaterial({ visible: false }), wall: M('#24506b', 0.95), panel: M('#3b281a', 0.6), plaster: M('#d9d2c0', 1),
      glass: new THREE.MeshPhysicalMaterial({ color: '#cfe6e0', roughness: 0.06, transmission: 0, transparent: true, opacity: 0.32 }),
    };
    this.m.sand.map = canvas(512, 128, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(90,60,20,${rnd() * 0.35})`; g.fillRect(rnd() * w, rnd() * h, 1.5, 1.5); } });
  }

  room() {
    const add = (geo, mat, x, y, z, cast = false) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.receiveShadow = true; o.castShadow = cast; this.scene.add(o); return o; };
    const box = (sx, sy, sz, mat, x, y, z, cast) => add(new THREE.BoxGeometry(sx, sy, sz), mat, x, y, z, cast);
    const W = 2.1, m = this.m;
    // floor, wall and wainscot
    const fl = grain('#6e4526', '#23100a', 8, 2048, 1024); fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(2, 2);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 9), new THREE.MeshStandardMaterial({ map: fl, roughness: 0.55 })); floor.position.set(0, -1.5, FLOOR); floor.receiveShadow = true; this.scene.add(floor);
    add(new THREE.PlaneGeometry(12, 5).rotateX(Math.PI / 2), m.wall, 0, W, 1.6);
    box(12, 0.04, 1.05, m.panel, 0, W - 0.02, FLOOR + 0.52); box(12, 0.09, 0.05, m.walnut, 0, W - 0.045, 0.17); box(12, 0.06, 0.16, m.walnut, 0, W - 0.03, FLOOR + 0.08);
    for (let i = -8; i <= 8; i++) box(0.5, 0.02, 0.72, m.walnut, i * 0.68, W - 0.045, FLOOR + 0.58);
    for (const s of [-1, 1]) add(new THREE.PlaneGeometry(9, 5).rotateX(Math.PI / 2).rotateZ(-s * Math.PI / 2), m.wall, s * 3.6, -2, 1.6);
    // the bench
    box(2.9, 0.95, 0.06, m.bench, 0, 0.05, -0.03, true); box(2.7, 0.8, 0.1, m.walnut, 0, 0.05, -0.11, true);
    for (const x of [-1.25, 1.12]) for (const y of [-0.3, 0.4]) box(0.09, 0.09, 0.75, m.walnut, x, y, FLOOR + 0.37, true);
    // window on the left
    const sky = canvas(256, 512, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#9fc9dd'); q.addColorStop(0.6, '#f3e6bd'); q.addColorStop(1, '#f0c784'); g.fillStyle = q; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(70,98,104,.5)'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, h * 0.8 - Math.sin(x * 0.02) * 22 - Math.sin(x * 0.07) * 6); g.lineTo(w, h); g.fill();
      g.fillStyle = 'rgba(38,62,66,.75)'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, h * 0.9 - Math.sin(x * 0.03 + 2) * 14); g.lineTo(w, h); g.fill(); });
    const arch = new THREE.Shape(); arch.moveTo(-0.5, 0); arch.lineTo(0.5, 0); arch.lineTo(0.5, 1.35); arch.absarc(0, 1.35, 0.5, 0, Math.PI); arch.lineTo(-0.5, 0);
    const ag = new THREE.ShapeGeometry(arch, 24); const uv = ag.attributes.uv, ps = ag.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) + 0.5, ps.getY(i) / 1.85);
    const frameHole = new THREE.Shape(); frameHole.moveTo(-0.58, -0.06); frameHole.lineTo(0.58, -0.06); frameHole.lineTo(0.58, 1.35); frameHole.absarc(0, 1.35, 0.58, 0, Math.PI); frameHole.lineTo(-0.58, -0.06); frameHole.holes.push(arch);
    const fg = new THREE.ExtrudeGeometry(frameHole, { depth: 0.08, bevelEnabled: false, curveSegments: 24 });
    for (const x of [-1.95]) {
      add(ag.clone().rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ map: sky, toneMapped: false }), x, W - 0.03, 0.32);
      add(fg.clone().rotateX(Math.PI / 2), m.walnut, x, W + 0.0, 0.32);
      box(0.025, 0.03, 1.8, m.walnut, x, W - 0.05, 1.2); for (const z of [0.75, 1.2, 1.65]) box(1, 0.03, 0.025, m.walnut, x, W - 0.05, z);
      box(1.25, 0.16, 0.04, m.walnut, x, W - 0.08, 0.27);
    }
    // chalkboard
    this.board = canvas(1024, 512, () => {});
    box(1.92, 0.05, 1.02, m.walnut, 0.02, W - 0.03, 1.12); add(new THREE.PlaneGeometry(1.8, 0.9).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ map: this.board, roughness: 0.95 }), 0.02, W - 0.058, 1.12);
    box(1.8, 0.07, 0.03, m.walnut, 0.02, W - 0.08, 0.63); box(0.08, 0.015, 0.015, m.paper, -0.3, W - 0.09, 0.652); box(0.13, 0.04, 0.03, m.felt, 0.4, W - 0.09, 0.66);
    // shelves of books and glass on the right
    const hues = ['#5b1f1f', '#23403a', '#6b4a21', '#1f3550', '#3d2a4a', '#7a5a35', '#2d2d2d', '#803a22'].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75 }));
    const X = 1.95; box(1.24, 0.28, 0.04, m.walnut, X, W - 0.15, 0.4); box(1.24, 0.28, 0.04, m.walnut, X, W - 0.15, 0.86); box(1.24, 0.28, 0.04, m.walnut, X, W - 0.15, 1.32); box(1.24, 0.28, 0.05, m.walnut, X, W - 0.15, 1.8);
    for (const s of [-1, 1]) box(0.04, 0.28, 1.46, m.walnut, X + s * 0.61, W - 0.15, 1.1);
    for (const z of [0.42, 0.88]) { let x = X - 0.56; while (x < X + (z < 0.5 ? 0.52 : 0.1)) { const w = 0.03 + rnd() * 0.035, h = 0.24 + rnd() * 0.13; const o = box(w - 0.002, 0.18, h, hues[Math.floor(rnd() * 8)], x + w / 2, W - 0.16, z + h / 2); if (rnd() > 0.5) box(w - 0.001, 0.182, 0.008, m.brass, x + w / 2, W - 0.161, z + h * 0.78); if (rnd() > 0.93) o.rotation.y = 0.1; x += w; } }
    const flask = (x, z, r, c) => { const g = new THREE.LatheGeometry([[0, 0], [r, 0], [r, 0.02], [r * 0.95, r * 1.3], [r * 0.3, r * 2.2], [r * 0.3, r * 3], [r * 0.4, r * 3.05]].map(p => new THREE.Vector2(...p)), 24).rotateX(Math.PI / 2); add(g, m.glass, x, W - 0.15, z); const liq = new THREE.LatheGeometry([[0, 0.004], [r * 0.93, 0.006], [r * 0.9, r * 0.9], [0, r * 0.9]].map(p => new THREE.Vector2(...p)), 24).rotateX(Math.PI / 2); add(liq, new THREE.MeshStandardMaterial({ color: c, roughness: 0.15 }), x, W - 0.15, z); };
    flask(X + 0.24, 0.88, 0.07, '#2f7f8d'); flask(X + 0.43, 0.88, 0.09, '#b5652a'); flask(X - 0.45, 1.34, 0.085, '#7b2433'); flask(X - 0.24, 1.34, 0.06, '#c79a2b');
    // globe
    const globe = add(new THREE.SphereGeometry(0.13, 32, 20).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ roughness: 0.6, map: canvas(512, 256, (g, w, h) => { g.fillStyle = '#7fa3a0'; g.fillRect(0, 0, w, h); g.fillStyle = '#d3b071'; for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(rnd() * w, h * (0.2 + rnd() * 0.6), 12 + rnd() * 40, 8 + rnd() * 26, rnd() * 3, 0, 7); g.fill(); } g.strokeStyle = 'rgba(60,40,20,.35)'; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(i * w / 12, 0); g.lineTo(i * w / 12, h); g.stroke(); } for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(0, i * h / 6); g.lineTo(w, i * h / 6); g.stroke(); } }) }), X + 0.05, W - 0.16, 1.55);
    globe.rotation.set(0.2, 0.35, 0.8); const ring = add(new THREE.TorusGeometry(0.15, 0.006, 8, 40, Math.PI * 1.1).rotateX(Math.PI / 2), m.brass, X + 0.05, W - 0.16, 1.55); ring.rotation.y = 1.4; add(new THREE.CylinderGeometry(0.01, 0.07, 0.07, 20).rotateX(Math.PI / 2), m.brass, X + 0.05, W - 0.16, 1.375);
    // pendant lamp
    add(new THREE.CylinderGeometry(0.005, 0.005, 1.6, 8).rotateX(Math.PI / 2), m.black, 0.85, 0.9, 2.55); add(new THREE.LatheGeometry([[0.02, 0.16], [0.05, 0.13], [0.17, 0], [0.165, 0], [0.045, 0.12]].map(p => new THREE.Vector2(...p)), 32).rotateX(Math.PI / 2), Object.assign(m.brass.clone(), { side: THREE.DoubleSide }), 0.85, 0.9, 1.66);
    add(new THREE.SphereGeometry(0.045, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffe2a8', toneMapped: false }), 0.85, 0.9, 1.69);
  }

  lights() {
    this.scene.add(new THREE.HemisphereLight('#cfe3ef', '#6b4a30', 1.05));
    const sun = this.sun = new THREE.DirectionalLight('#ffe3b4', 2.7); sun.position.set(-2.6, -1.9, 3.6); sun.target.position.set(0, 0.1, 0); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -1.9, right: 1.9, top: 1.9, bottom: -1.7, near: 1, far: 9 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.012; sun.shadow.radius = 4;
    this.scene.add(sun, sun.target);
    const lamp = new THREE.PointLight('#ffc874', 3.2, 5, 2); lamp.position.set(0.85, 0.85, 1.6); this.scene.add(lamp);
    const wash = new THREE.PointLight('#ffdca0', 2.6, 4, 2); wash.position.set(-1.8, 1.3, 1.4); this.scene.add(wash);
  }

  chalk(title, lines = []) {
    const g = this.board.ctx, w = 1024, h = 512;
    const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#24332f'); q.addColorStop(1, '#1b2825'); g.fillStyle = q; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(225,232,222,${0.008 + rnd() * 0.018})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 90 + rnd() * 160, 16 + rnd() * 40, -0.3 + rnd() * 0.6, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(240,238,225,.93)'; g.textAlign = 'center';
    const hand = '"Caveat","Segoe Print","Comic Sans MS",cursive';
    let size = 78; do g.font = `600 ${size}px ${hand}`; while (g.measureText(title).width > 900 && (size -= 4));
    g.fillText(title, w / 2, 98); g.strokeStyle = 'rgba(240,222,150,.8)'; g.lineWidth = 4; g.beginPath(); g.moveTo(250, 124); g.quadraticCurveTo(520, 132, 780, 120); g.stroke();
    lines.forEach((t, i) => { g.font = `500 64px ${hand}`; g.fillStyle = i === lines.length - 1 ? 'rgba(248,214,130,.95)' : 'rgba(240,238,225,.9)'; g.fillText(t, w / 2, 218 + i * 96, 940); });
    this.board.needsUpdate = true;
  }

  // ---- experiments ----
  clear() {
    if (this.rig) { this.rig.traverse(o => { o.geometry?.dispose(); if (o.userData.own && o.material) { o.material.map?.dispose(); o.material.dispose(); } }); this.scene.remove(this.rig); }
    this.drags = []; this.focus = null; this.rig = new THREE.Group(); this.scene.add(this.rig);
    return this.kit();
  }
  kit() {
    const { m, rig } = this, stage = this;
    const mat = n => typeof n === 'string' ? m[n] : n;
    const put = (geo, material, pos = [0, 0, 0], parent = rig) => { const o = new THREE.Mesh(geo, mat(material)); o.position.set(...pos); o.castShadow = o.receiveShadow = material !== 'ghost'; parent.add(o); return o; };
    const axis = (geo, a) => a === 'z' ? geo.rotateX(Math.PI / 2) : a === 'x' ? geo.rotateZ(Math.PI / 2) : geo;
    const own = (map, o = {}) => new THREE.MeshStandardMaterial({ map, roughness: 0.8, ...o });
    const mark = o => (o.userData.own = true, o);
    const kit = {
      THREE, root: rig, m: mat, stage,
      group(pos = [0, 0, 0], parent = rig) { const g = new THREE.Group(); g.position.set(...pos); parent.add(g); return g; },
      box: (x, y, z, mt, pos, parent) => put(new THREE.BoxGeometry(x, y, z), mt, pos, parent),
      rbox: (x, y, z, mt, pos, parent) => put(new RoundedBoxGeometry(x, y, z, 3, Math.min(x, y, z) * 0.2), mt, pos, parent),
      cyl(r, h, mt, pos, a = 'z', parent) { const o = put(axis(new THREE.CylinderGeometry(r, r, h, r > 0.02 ? 40 : 18), a), mt, pos, parent); o.userData.h = h; return o; },
      sph: (r, mt, pos, parent) => put(new THREE.SphereGeometry(r, 36, 24), mt, pos, parent),
      stretch(o, h) { o.scale.z = h / (o.userData.h ?? o.geometry.parameters.depth); },
      rope(r, mt) { const o = put(new THREE.CylinderGeometry(r, r, 1, 8).rotateX(Math.PI / 2), mt); return { mesh: o, set(a, b) { const p = V(...a), q = V(...b); o.position.copy(p).add(q).multiplyScalar(0.5); o.scale.z = Math.max(1e-4, p.distanceTo(q)); o.quaternion.setFromUnitVectors(V(0, 0, 1), q.sub(p).normalize()); } }; },
      // A boxwood rule. Its zero is at pos and it runs along x or z, facing the viewer.
      ruler(len, w, pos, dir, parent = rig) {
        const cm = Math.round(len * 100), px = 20, vertical = dir === 'z';
        const t = canvas(cm * px, 64, (g, W, H) => { g.fillStyle = '#e9c987'; g.fillRect(0, 0, W, H); g.strokeStyle = g.fillStyle = '#2b1a0c'; g.font = '600 21px "Old Standard TT",Georgia,serif'; g.textAlign = 'center';
          for (let i = 0; i <= cm * 2; i++) { const x = Math.min(W - 1, Math.max(1, i * px / 2)), l = i % 20 === 0 ? 30 : i % 10 === 0 ? 24 : i % 2 === 0 ? 16 : 9; g.lineWidth = i % 10 === 0 ? 2.4 : 1.3; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, l); g.stroke();
            if (i % 20 === 0) { const s = String(i / 2), tx = Math.min(W - 18, Math.max(12, x)); if (vertical) { g.save(); g.translate(x + 8 > W ? W - 9 : Math.max(10, x), 46); g.rotate(-Math.PI / 2); g.fillText(s, 0, 7, 32); g.restore(); } else g.fillText(s, tx, 54); } } });
        const geo = new THREE.PlaneGeometry(len, w).translate(len / 2, 0, 0).rotateX(Math.PI / 2); if (vertical) geo.rotateY(-Math.PI / 2);
        const o = mark(put(geo, own(t), pos, parent)); o.castShadow = false;
        const back = vertical ? kit.box(w, 0.008, len + 0.01, 'oak', [pos[0], pos[1] + 0.0045, pos[2] + len / 2], parent) : null; return o;
      },
      plate(text, pos, w, parent = rig) { const wide = String(text).length > 11; const t = canvas(wide ? 320 : 128, 64, (g, W, H) => { g.fillStyle = '#f0e2bd'; g.fillRect(0, 0, W, H); g.fillStyle = '#26180c'; let z = 46; do g.font = `700 ${z}px "Old Standard TT",Georgia,serif`; while (g.measureText(text).width > W - 10 && (z -= 2) > 14); g.textAlign = 'center'; g.fillText(text, W / 2, 32 + z / 3); }); const o = mark(put(new THREE.PlaneGeometry(w, wide ? w / 5 : w / 2).rotateX(Math.PI / 2), own(t), pos, parent)); o.castShadow = false; return o; },
      // A wooden clock box with lit figures
      display(pos, w) {
        const g = kit.group(pos), h = w * 0.5; g.rotation.z = -pos[0] * 0.35;
        kit.rbox(w, 0.07, h, 'walnut', [0, 0, h / 2], g); kit.box(w * 0.94, 0.004, h * 0.84, 'brass', [0, -0.035, h / 2], g);
        const t = canvas(512, 224, () => {}), scr = mark(put(new THREE.PlaneGeometry(w * 0.87, h * 0.72).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }), [0, -0.0385, h / 2], g)); scr.castShadow = false;
        let old; return { group: g, set(a, sub = '') { if (old === a + sub) return; old = a + sub; const c = t.ctx; c.fillStyle = '#1a0f0a'; c.fillRect(0, 0, 512, 224); c.textAlign = 'center'; c.fillStyle = '#ffb05a'; c.shadowColor = '#ff7a1a'; c.shadowBlur = 16; c.font = '700 138px "Old Standard TT",Georgia,serif'; c.fillText(a, 256, 136, 480); c.shadowBlur = 0; c.fillStyle = '#c9a26d'; c.font = '400 46px "Old Standard TT",Georgia,serif'; c.fillText(sub, 256, 200, 470); t.needsUpdate = true; } };
      },
      protractor(pos, r) { const t = canvas(512, 512, (g, W) => { g.clearRect(0, 0, W, W); g.beginPath(); g.moveTo(0, W); g.arc(0, W, W - 4, -Math.PI / 2, 0); g.closePath(); g.fillStyle = '#e8cb8d'; g.fill(); g.strokeStyle = g.fillStyle = '#2b1a0c'; g.lineWidth = 3; g.stroke(); g.font = '600 26px "Old Standard TT",Georgia,serif'; g.textAlign = 'center';
          for (let a = 0; a <= 90; a++) { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), l = a % 10 === 0 ? 40 : a % 5 === 0 ? 28 : 15; g.lineWidth = a % 10 ? 1.5 : 3; g.beginPath(); g.moveTo(c * 506, W - s * 506); g.lineTo(c * (506 - l), W - s * (506 - l)); g.stroke(); if (a % 10 === 0 && a < 90 && a) g.fillText(a, c * 438, W - s * 438 + 9); } });
        const o = mark(put(new THREE.PlaneGeometry(r, r).translate(r / 2, r / 2, 0).rotateX(Math.PI / 2), own(t, { transparent: true, side: THREE.DoubleSide }), pos)); o.castShadow = false; return o; },
      arcScale(pos, r) { const t = canvas(1024, 512, (g, W, H) => { g.clearRect(0, 0, W, H); g.beginPath(); g.arc(W / 2, 0, 505, 0, Math.PI); g.arc(W / 2, 0, 390, Math.PI, 0, true); g.closePath(); g.fillStyle = '#e8cb8d'; g.fill(); g.strokeStyle = g.fillStyle = '#2b1a0c'; g.font = '600 32px "Old Standard TT",Georgia,serif'; g.textAlign = 'center';
          for (let a = -80; a <= 80; a += 2) { const s = Math.sin(a * Math.PI / 180), c = Math.cos(a * Math.PI / 180), l = a % 10 ? 18 : 36; g.lineWidth = a % 10 ? 2 : 4; g.beginPath(); g.moveTo(W / 2 + s * 505, c * 505); g.lineTo(W / 2 + s * (505 - l), c * (505 - l)); g.stroke(); if (a % 20 === 0) g.fillText(Math.abs(a), W / 2 + s * 432, c * 432 + 10); } });
        const o = mark(put(new THREE.PlaneGeometry(2 * r, r).translate(0, -r / 2, 0).rotateX(Math.PI / 2), own(t, { transparent: true }), pos)); o.castShadow = false; return o; },
      target(pos, r) { const g = kit.group(pos); ['#b3261e', '#f1e6c8', '#b3261e'].forEach((c, i) => { const o = new THREE.Mesh(new THREE.CircleGeometry(r * (1 - i * 0.33), 40), new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 })); o.position.z = i * 0.0008; o.receiveShadow = true; o.userData.own = true; g.add(o); }); const pole = kit.cyl(0.002, 0.14, 'brass', [0, r + 0.005, 0.07], 'z', g), flag = kit.box(0.05, 0.002, 0.03, 'red', [0.026, r + 0.005, 0.125], g); return g; },
      spring(r, len, turns, pos, dir, parent) { const pts = []; for (let i = 0; i <= turns * 14; i++) { const a = i / 14 * 2 * Math.PI; pts.push(V(dir * len * i / (turns * 14), Math.cos(a) * r, Math.sin(a) * r)); } return put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), turns * 18, 0.0018, 6), 'steel', pos, parent); },
      apple(pos, r, parent) { const g = kit.group(pos, parent); const pts = []; for (let i = 0; i <= 24; i++) { const a = -Math.PI / 2 + i / 24 * Math.PI; pts.push(new THREE.Vector2(Math.max(0, Math.cos(a) * r * (1 + 0.08 * Math.sin(a)) + (Math.abs(a) > 1.35 ? 0.0 : 0)), Math.sin(a) * r * 0.92 - (i > 21 ? (i - 21) * r * 0.09 : 0))); } put(new THREE.LatheGeometry(pts, 32).rotateX(Math.PI / 2), 'red', [0, 0, 0], g); kit.cyl(0.0018, 0.025, 'walnut', [0, 0, r * 0.8], 'z', g); const leaf = put(new THREE.SphereGeometry(0.012, 12, 8).scale(1, 0.45, 0.15), 'green', [0.013, 0, r + 0.004], g); leaf.rotation.y = -0.4; return g; },
      stripe(r, parent) { for (const a of ['x', 'y']) { const o = put(new THREE.TorusGeometry(r * 0.985, r * 0.05, 8, 48), 'paper', [0, 0, 0], parent); if (a === 'x') o.rotation.y = Math.PI / 2; else o.rotation.x = Math.PI / 2; } },
      hoop(r, w, mt, parent) { const o = put(new THREE.LatheGeometry([[r, -w / 2], [r, w / 2], [r * 0.9, w / 2], [r * 0.9, -w / 2], [r, -w / 2]].map(p => new THREE.Vector2(...p)), 56), mt, [0, 0, 0], parent); put(new THREE.BoxGeometry(r * 0.12, w * 1.01, r * 0.12), 'red', [r * 0.93, 0, 0], parent); return o; },
      // strobe photographs: a fading ball left behind at equal intervals
      ghosts(r, n, op = 0.38) { const o = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 16, 12), new THREE.MeshStandardMaterial({ color: '#fff3d4', emissive: '#e9a64a', emissiveIntensity: 0.5, transparent: true, opacity: op, depthWrite: false }), n); o.count = 0; o.frustumCulled = false; o.userData.own = true; rig.add(o); const mm = new THREE.Matrix4(); return { clear() { o.count = 0; }, add(x, y, z) { if (o.count < n) { o.setMatrixAt(o.count++, mm.makeTranslation(x, y, z)); o.instanceMatrix.needsUpdate = true; } } }; },
      drag(obj, move, reach = 0.05, end) { const hit = new THREE.Mesh(new THREE.SphereGeometry(reach, 10, 8), m.ghost); obj.add(hit); stage.drags.push({ hit, obj, move, end }); },
    };
    return kit;
  }

  makeArrow() {
    const g = new THREE.Group(), mt = new THREE.MeshStandardMaterial({ color: '#e2452f', emissive: '#c22a18', emissiveIntensity: 0.55, roughness: 0.4 });
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.036, 24).rotateX(-Math.PI / 2), mt), s = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 0.034, 12).rotateX(Math.PI / 2), mt); c.position.z = 0.018; s.position.z = 0.052; g.add(c, s); g.visible = false; this.scene.add(g); return g;
  }

  pointer() {
    const dom = this.renderer.domElement, ray = new THREE.Raycaster(), p = new THREE.Vector2(), plane = new THREE.Plane(), hitAt = V(0, 0, 0); let held = null, off = V(0, 0, 0);
    const aim = e => { const b = dom.getBoundingClientRect(); p.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(p, this.camera); };
    const pick = () => { let best = null, d = 1e9; for (const q of this.drags) { let o = q.obj, seen = true; while (o) { if (!o.visible) seen = false; o = o.parent; } if (!seen) continue; const h = ray.intersectObject(q.hit)[0]; if (h && h.distance < d) { d = h.distance; best = q; } } return best; };
    dom.addEventListener('pointerdown', e => { aim(e); const q = pick(); this.onTouch?.(); if (!q) return; held = q; this.controls.enabled = false; dom.setPointerCapture(e.pointerId);
      const c = q.hit.getWorldPosition(V(0, 0, 0)); plane.setFromNormalAndCoplanarPoint(V(0, -1, 0), c); ray.ray.intersectPlane(plane, hitAt); off.copy(c).sub(hitAt); dom.style.cursor = 'grabbing'; e.stopImmediatePropagation(); }, true);
    dom.addEventListener('pointermove', e => { aim(e); if (held) { if (ray.ray.intersectPlane(plane, hitAt)) { hitAt.add(off); held.move([hitAt.x, hitAt.y, hitAt.z]); } } else if (e.pointerType === 'mouse') dom.style.cursor = pick() ? 'grab' : ''; });
    const drop = () => { if (held) { held.end?.(); held = null; this.controls.enabled = true; dom.style.cursor = ''; } };
    dom.addEventListener('pointerup', drop); dom.addEventListener('pointercancel', drop);
  }

  // ---- camera ----
  resize() {
    const w = this.el.clientWidth || 1, h = this.el.clientHeight || 1; this.w = w; this.h = h;
    this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.place(true);
  }
  // Fit the view box into whatever part of the canvas the panels leave clear.
  goal() {
    const v = this.view, f = this.free, cw = Math.max(160, this.w - f.l - f.r), ch = Math.max(140, this.h - f.t - f.b), t = Math.tan(this.camera.fov * Math.PI / 360);
    const d = Math.max(v.h / (2 * t) * (this.h / ch), v.w / (2 * t * this.camera.aspect) * (this.w / cw)) + (v.depth ?? 0.15), az = v.az * Math.PI / 180, e = v.el * Math.PI / 180, at = V(...v.at);
    return { at, pos: at.clone().add(V(Math.sin(az) * Math.cos(e), -Math.cos(az) * Math.cos(e), Math.sin(e)).multiplyScalar(d)), ox: (f.r - f.l) / 2, oy: (f.b - f.t) / 2 };
  }
  look(view, free, ms = 1400) { this.view = view; if (free) this.free = free; this.place(calm || !ms, ms); }
  place(now, ms = 1400) {
    const g = this.goal(), c = this.controls;
    c.minDistance = 0.35; c.maxDistance = 5.2;
    if (now) { this.fly = null; this.camera.position.copy(g.pos); c.target.copy(g.at); this.off = [g.ox, g.oy]; this.shift(); c.update(); return; }
    this.fly = { t: 0, ms, p0: this.camera.position.clone(), a0: c.target.clone(), o0: this.off, g };
  }
  shift() { this.camera.setViewOffset(this.w, this.h, this.off[0], this.off[1], this.w, this.h); }

  frame(dt) {
    this.tick += dt;
    if (this.fly) {
      const f = this.fly; f.t += dt * 1000; const u = Math.min(1, f.t / f.ms), s = u * u * (3 - 2 * u);
      this.camera.position.lerpVectors(f.p0, f.g.pos, s); this.controls.target.lerpVectors(f.a0, f.g.at, s); this.off = [f.o0[0] + (f.g.ox - f.o0[0]) * s, f.o0[1] + (f.g.oy - f.o0[1]) * s]; this.shift(); this.camera.lookAt(this.controls.target);
      if (u === 1) { this.fly = null; this.controls.update(); }
    } else this.controls.update();
    const at = this.focus?.(); this.arrow.visible = !!at; if (at) this.arrow.position.set(at[0], at[1], at[2] + (calm ? 0 : Math.abs(Math.sin(this.tick * 3)) * 0.022));
    this.renderer.render(this.scene, this.camera);
  }

  // The bench as it stands when nobody is experimenting
  home() {
    const k = this.clear(); this.chalk('Physics Lab', ['Read the page.', 'Do the experiment.', 'Trust the measurement.']);
    const book = k.group([0, -0.1, 0.0]); book.rotation.z = -0.12;
    k.rbox(0.34, 0.46, 0.008, 'felt', [0, 0, 0.006], book); k.box(0.325, 0.44, 0.05, 'paper', [-0.002, 0, 0.034], book); k.rbox(0.34, 0.46, 0.008, 'felt', [0, 0, 0.062], book); const sp = k.cyl(0.031, 0.46, 'felt', [-0.165, 0, 0.034], 'y', book);
    for (const y of [-0.15, 0.15]) k.cyl(0.0325, 0.012, 'brass', [-0.165, y, 0.034], 'y', book);
    const t = canvas(512, 700, (g, W, H) => { g.fillStyle = '#6d2130'; g.fillRect(0, 0, W, H); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '20,0,0' : '180,90,80'},${rnd() * 0.09})`; g.beginPath(); g.arc(rnd() * W, rnd() * H, 2 + rnd() * 16, 0, 7); g.fill(); } g.strokeStyle = g.fillStyle = '#d8ab55'; g.lineWidth = 7; g.strokeRect(34, 34, W - 68, H - 68); g.lineWidth = 2; g.strokeRect(50, 50, W - 100, H - 100); g.textAlign = 'center'; g.font = '400 92px "IM Fell English","Old Standard TT",Georgia,serif'; g.fillText('Physics', W / 2, 210); g.fillText('Lab', W / 2, 306); g.lineWidth = 3; for (const [a, b, r] of [[110, 38, 0], [110, 38, 1.047], [110, 38, 2.094]]) { g.beginPath(); g.ellipse(W / 2, 460, a, b, r, 0, 7); g.stroke(); } g.beginPath(); g.arc(W / 2, 460, 13, 0, 7); g.fill(); g.font = 'italic 34px "Old Standard TT",Georgia,serif'; g.fillText('a course of experiments', W / 2, 622); });
    const cov = new THREE.Mesh(new THREE.PlaneGeometry(0.325, 0.445), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); cov.position.z = 0.0668; cov.receiveShadow = true; cov.userData.own = true; book.add(cov);
    // Newton's cradle, gently swinging
    const cr = k.group([0.62, 0.12, 0]); k.rbox(0.32, 0.18, 0.025, 'walnut', [0, 0, 0.0125], cr); for (const y of [-0.07, 0.07]) { k.cyl(0.004, 0.3, 'brass', [0, y, 0.265], 'x', cr); for (const x of [-0.15, 0.15]) k.cyl(0.004, 0.24, 'brass', [x, y, 0.145], 'z', cr); }
    const balls = [-2, -1, 0, 1, 2].map(i => { const g = k.group([i * 0.0402, 0, 0.265], cr); k.sph(0.02, 'steel', [0, 0, -0.18], g); const a = k.rope(0.0008, 'string'), b = k.rope(0.0008, 'string'); g.add(a.mesh, b.mesh); a.set([0, -0.07, 0], [0, 0, -0.162]); b.set([0, 0.07, 0], [0, 0, -0.162]); return g; });
    // stacked books, inkwell, prism, weights
    const st = k.group([-0.52, 0.2, 0]); [['blue', 0.3, 0.05, 0.1], ['green', 0.27, 0.042, -0.12], ['walnut', 0.24, 0.036, 0.22]].reduce((z, [c, w, h, r]) => { const g = k.group([0, 0, z], st); g.rotation.z = r; k.rbox(w, w * 0.72, h, c, [0, 0, h / 2], g); k.box(w * 0.97, w * 0.7, h * 0.78, 'paper', [0.008, -0.004, h / 2], g); return z + h; }, 0);
    k.apple([-0.5, 0.19, 0.165], 0.038, k.rig); k.cyl(0.035, 0.05, 'glass', [-0.25, 0.3, 0.026]); k.cyl(0.031, 0.03, 'black', [-0.25, 0.3, 0.018]); k.cyl(0.016, 0.02, 'brass', [-0.25, 0.3, 0.06]);
    [0.03, 0.024, 0.019].forEach((r, i) => { k.cyl(r, r * 1.5, 'brass', [0.32 + i * 0.075, 0.25 - i * 0.02, r * 0.75]); k.sph(r * 0.35, 'brass', [0.32 + i * 0.075, 0.25 - i * 0.02, r * 1.75]); });
    const wide = this.w > 900; this.look({ at: [0.06, 0.1, 0.53], w: 1.5, h: 1.26, az: -9, el: 11 }, { l: wide ? this.w * 0.36 : 0, r: 0, t: 0, b: wide ? 0 : this.h * 0.36 });
    return { update: t => { if (calm) return; const a = Math.sin(t * 5.6) * 0.5; balls[0].rotation.y = Math.max(0, a); balls[4].rotation.y = Math.min(0, a); }, book };
  }
}
