// More instruments for the bench, built from the basic shapes in stage.js.
export function parts(k) {
  const { THREE } = k, own = o => (o.userData.own = true, o);
  const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, ...o });
  const lit = (color, i = 1, o = {}) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: i, roughness: 0.6, ...o });
  const add = (geo, m, pos = [0, 0, 0], parent = k.root) => { const o = own(new THREE.Mesh(geo, m)); o.position.set(...pos); o.castShadow = o.receiveShadow = !m.transparent; parent.add(o); return o; };
  const font = '"Old Standard TT",Georgia,serif', Zup = new THREE.Vector3(0, 0, 1), v3 = a => new THREE.Vector3(...a);
  const texture = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { t, g: c.getContext('2d') }; };
  const span = (o, a, b) => { const p = v3(a), q = v3(b); o.position.copy(p); o.scale.z = Math.max(1e-4, p.distanceTo(q)); o.quaternion.setFromUnitVectors(Zup, q.sub(p).normalize()); };
  const X = {
    mat, lit, span, add,
    again: () => parts(k.stage.clear()),
    colour(o, c) { if (!o.userData.own) { o.material = o.material.clone(); o.userData.own = 1; } const m = o.material; m.color.set(c); if (m.emissive && m.emissiveIntensity > 0.02) m.emissive.set(c); },
    // a soft glow. Set .material.color and .material.opacity, or scale the group
    halo(pos, r, color = '#ffffff', opacity = 0, parent) {
      const { t, g: c } = texture(64, 64), q = c.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.35, 'rgba(255,255,255,.45)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.clearRect(0, 0, 64, 64); c.fillStyle = q; c.fillRect(0, 0, 64, 64);
      const g = k.group(pos, parent), sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color, opacity, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending })); sp.scale.setScalar(r * 2.6); own(sp); g.add(sp); g.material = sp.material; return g;
    },
    // any colour in place of a named material
    paint: (c, o) => mat(c, o),
    // moving-coil meter; set() swings the needle
    meter(pos, name, max, unit = '', size = 0.17) {
      const g = k.group(pos), { t, g: c } = texture(256, 256); g.rotation.z = -pos[0] * 0.3;
      k.rbox(size, 0.07, size, 'black', [0, 0, size / 2], g); c.fillStyle = '#f3e8cc'; c.fillRect(0, 0, 256, 256); c.strokeStyle = c.fillStyle = '#2a1a0e'; c.textAlign = 'center'; c.font = `700 34px ${font}`; c.fillText(name, 128, 236); c.font = `22px ${font}`; c.fillText(unit, 128, 150);
      const lo = max < 0 ? max : 0, hi = Math.abs(max); c.font = `22px ${font}`;
      for (let i = 0; i <= 20; i++) { const a = (-50 + i * 5) * Math.PI / 180, L = i % 5 ? 10 : 20; c.lineWidth = i % 5 ? 2 : 4; c.beginPath(); c.moveTo(128 + Math.sin(a) * 118, 190 - Math.cos(a) * 150); c.lineTo(128 + Math.sin(a) * (118 - L * 0.8), 190 - Math.cos(a) * (150 - L)); c.stroke(); if (i % 5 === 0) c.fillText(+(lo + (hi - lo) * i / 20).toPrecision(3), 128 + Math.sin(a) * 88, 190 - Math.cos(a) * 112); }
      add(new THREE.PlaneGeometry(size * 0.86, size * 0.86).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 }), [0, -0.0365, size / 2], g).castShadow = false;
      const nd = k.group([0, -0.039, size * 0.27], g); k.box(0.0022, 0.001, size * 0.46, 'red', [0, 0, size * 0.23], nd); let at = 0;
      return { group: g, set(v) { const want = Math.max(-0.06, Math.min(1.06, (v - lo) / (hi - lo))); at += (want - at) * 0.22; nd.rotation.y = (-50 + at * 100) * Math.PI / 180; } };
    },
    // a framed picture, screen or chart. draw() repaints only when its key changes
    panel(pos, w, h, o = {}) {
      const W = o.px || 640, H = Math.round(W * h / w), { t, g: c } = texture(W, H), g = k.group(pos); g.rotation.z = o.turn ?? 0;
      const flat = o.flat, m = o.lit === false ? new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }) : new THREE.MeshBasicMaterial({ map: t, toneMapped: false });
      if (flat) { add(new THREE.PlaneGeometry(w, h), m, [0, 0, 0.004], g).castShadow = false; k.box(w + 0.03, h + 0.03, 0.006, 'walnut', [0, 0, 0], g); }
      else { k.rbox(w + 0.04, 0.03, h + 0.04, o.frame || 'walnut', [0, 0.018, h / 2 + 0.02], g); add(new THREE.PlaneGeometry(w, h).rotateX(Math.PI / 2), m, [0, 0.0015, h / 2 + 0.02], g).castShadow = false; }
      let key; return { group: g, W, H, draw(now, fn) { if (now === key) return; key = now; c.save(); fn(c, W, H); c.restore(); t.needsUpdate = true; } };
    },
    wire(pts, m = 'red', r = 0.004) { const o = add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(v3), false, 'catmullrom', 0.25), pts.length * 12, r, 8), typeof m === 'string' && m[0] === '#' ? mat(m) : k.m(m).clone()); return o; },
    // straight light ray or laser
    ray(color = '#ff3b2a', r = 0.0022) { const o = add(new THREE.CylinderGeometry(r, r, 1, 8).translate(0, 0.5, 0).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: true, opacity: 0.9 })); return { mesh: o, set: (a, b) => { o.visible = true; span(o, a, b); }, hide() { o.visible = false; }, colour(c) { o.material.color.set(c); }, alpha(a) { o.material.opacity = a; } }; },
    // vector arrow: set(from, vector)
    arrow(color = '#c22a18', r = 0.005) { const g = k.group(), m = lit(color, 0.35), s = add(new THREE.CylinderGeometry(r, r, 1, 10).translate(0, 0.5, 0).rotateX(Math.PI / 2), m, [0, 0, 0], g), h = add(new THREE.ConeGeometry(r * 2.8, r * 7, 16).translate(0, r * 3.5, 0).rotateX(Math.PI / 2), m, [0, 0, 0], g);
      return { group: g, set(a, v) { const L = Math.hypot(...v); g.visible = L > 1e-4; if (!g.visible) return; g.position.set(...a); g.quaternion.setFromUnitVectors(Zup, v3(v).normalize()); s.scale.z = Math.max(1e-4, L - r * 7); h.position.z = L - r * 7; }, hide() { g.visible = false; } }; },
    lamp(pos, color = '#ffd98a', r = 0.028, parent) { const g = k.group(pos, parent); k.cyl(r * 0.55, r * 0.9, 'brass', [0, 0, r * 0.45], 'z', g); const m = lit(color, 0, { transparent: true, opacity: 0.85 }); add(new THREE.SphereGeometry(r, 24, 16), m, [0, 0, r * 1.75], g); return { group: g, set(b) { m.emissiveIntensity = 2.2 * Math.max(0, Math.min(1.3, b)); }, colour(c) { m.color.set(c); m.emissive.set(c); } }; },
    beaker(pos, r = 0.06, h = 0.14, color = '#7fb4c9', parent) {
      const g = k.group(pos, parent), gl = new THREE.MeshPhysicalMaterial({ color: '#dcecea', roughness: 0.05, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false });
      add(new THREE.CylinderGeometry(r, r, h, 40, 1, true).rotateX(Math.PI / 2), gl, [0, 0, h / 2], g); add(new THREE.TorusGeometry(r, 0.002, 8, 48), gl, [0, 0, h], g); add(new THREE.CircleGeometry(r, 40), gl, [0, 0, 0.001], g);
      const m = mat(color, { transparent: true, opacity: 0.62, roughness: 0.12 }), liq = add(new THREE.CylinderGeometry(r * 0.965, r * 0.965, 1, 40).translate(0, 0.5, 0).rotateX(Math.PI / 2), m, [0, 0, 0.002], g);
      const api = { group: g, h, fill(f) { liq.visible = f > 0.002; liq.scale.z = Math.max(0.001, f * (h - 0.004)); }, tint(c) { m.color.set(c); } }; api.fill(0.7); return api;
    },
    // set(0..1)
    thermo(pos, len = 0.24, parent) { const g = k.group(pos, parent); add(new THREE.CylinderGeometry(0.0055, 0.0055, len, 14).rotateX(Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.35, roughness: 0.05 }), [0, 0, len / 2], g); k.sph(0.008, 'red', [0, 0, 0.004], g); const c = add(new THREE.CylinderGeometry(0.0028, 0.0028, 1, 10).translate(0, 0.5, 0).rotateX(Math.PI / 2), lit('#c4281d', 0.4), [0, 0, 0.004], g); return { group: g, set(f) { c.scale.z = Math.max(0.01, Math.min(1, f)) * (len - 0.01); } }; },
    burner(pos) { const g = k.group(pos); k.cyl(0.045, 0.012, 'iron', [0, 0, 0.006], 'z', g); k.cyl(0.011, 0.1, 'brass', [0, 0, 0.06], 'z', g); const f = add(new THREE.SphereGeometry(0.018, 16, 14).scale(1, 1, 2.6).translate(0, 0, 0.04), new THREE.MeshBasicMaterial({ color: '#5aa7ff', transparent: true, opacity: 0.72, toneMapped: false, depthWrite: false }), [0, 0, 0.105], g), i = add(new THREE.SphereGeometry(0.009, 12, 10).scale(1, 1, 2.4).translate(0, 0, 0.02), new THREE.MeshBasicMaterial({ color: '#dff1ff', transparent: true, opacity: 0.85, toneMapped: false }), [0, 0, 0.105], g); let t = 0; return { group: g, flame: f, set(on) { f.visible = i.visible = !!on; t += 0.4; f.scale.z = 1 + Math.sin(t) * 0.06; } }; },
    tripod(pos, h = 0.17, r = 0.075) { const g = k.group(pos); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; k.cyl(0.004, h, 'iron', [Math.cos(a) * r, Math.sin(a) * r, h / 2], 'z', g); } add(new THREE.TorusGeometry(r, 0.005, 8, 36), k.m('iron').clone(), [0, 0, h], g); k.cyl(r, 0.002, 'iron', [0, 0, h + 0.002], 'z', g); return g; },
    // retort stand; the arm reaches forward from the rod
    stand(pos, h = 0.6, arm = 0.12, armz = h - 0.05) { const g = k.group(pos); k.box(0.16, 0.11, 0.014, 'iron', [0, 0, 0.007], g); k.cyl(0.006, h, 'steel', [0, 0, h / 2], 'z', g); const a = k.group([0, 0, armz], g); if (arm) { k.cyl(0.005, arm, 'steel', [0, -arm / 2, 0], 'y', a); k.cyl(0.012, 0.022, 'brass', [0, 0, 0], 'z', a); } return { group: g, arm: a }; },
    // helical spring of any length and direction
    coilspring(r = 0.014, turns = 14, m = 'steel', w = 0.0018) { const pts = []; for (let i = 0; i <= turns * 14; i++) { const a = i / 7 * Math.PI; pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, i / (turns * 14))); } const o = add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), turns * 14, w, 5), k.m(m).clone()); return { mesh: o, set: (a, b) => span(o, a, b) }; },
    // coil of wire on a former
    coil(pos, r = 0.04, len = 0.1, turns = 14, axis = 'x', m = 'copper', parent) { const pts = []; for (let i = 0; i <= turns * 16; i++) { const a = i / 8 * Math.PI, s = (i / (turns * 16) - 0.5) * len; pts.push(axis === 'x' ? new THREE.Vector3(s, Math.cos(a) * r, Math.sin(a) * r) : axis === 'z' ? new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, s) : new THREE.Vector3(Math.cos(a) * r, s, Math.sin(a) * r)); } return add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), turns * 16, Math.min(0.004, len / turns * 0.42), 6), k.m(m).clone(), pos, parent); },
    magnet(pos, len = 0.12, axis = 'x', w = 0.03, parent) { const g = k.group(pos, parent), h = len / 2, d = axis === 'x' ? [h, w, w] : axis === 'z' ? [w, w, h] : [w, h, w], o = s => axis === 'x' ? [s * h / 2, 0, 0] : axis === 'z' ? [0, 0, s * h / 2] : [0, s * h / 2, 0]; k.box(...d, 'red', o(1), g); k.box(...d, 'blue', o(-1), g); if (axis !== 'y') { const f = axis === 'x' ? 0.55 : 0.55; k.plate('N', [o(1)[0], -w / 2 - 0.0008, o(1)[2]], w * 0.9, g); k.plate('S', [o(-1)[0], -w / 2 - 0.0008, o(-1)[2]], w * 0.9, g); } return g; },
    // set(angle from +x, radians, seen from above)
    compass(pos, r = 0.035, parent) { const g = k.group(pos, parent); k.cyl(r, 0.01, 'brass', [0, 0, 0.005], 'z', g); k.cyl(r * 0.88, 0.001, 'paper', [0, 0, 0.0106], 'z', g); const nd = k.group([0, 0, 0.0135], g), tip = (s, m) => { const q = add(new THREE.ConeGeometry(r * 0.17, r * 0.75, 4).rotateZ(-s * Math.PI / 2).scale(1, 1, 0.25), k.m(m).clone(), [s * r * 0.37, 0, 0], nd); return q; }; tip(1, 'red'); tip(-1, 'steel'); let a = 0; return { group: g, set(w) { let d = (w - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; a += d * 0.2; nd.rotation.z = a; } }; },
    battery(pos, cells = 1, parent) { const g = k.group(pos, parent); for (let i = 0; i < cells; i++) { k.cyl(0.018, 0.08, 'red', [i * 0.095, 0, 0.02], 'x', g); k.cyl(0.0182, 0.022, 'black', [i * 0.095 - 0.03, 0, 0.02], 'x', g); k.cyl(0.006, 0.008, 'brass', [i * 0.095 + 0.043, 0, 0.02], 'x', g); } k.box(cells * 0.095, 0.05, 0.006, 'walnut', [(cells - 1) * 0.0475, 0, 0.003], g); return g; },
    resistor(pos, name = '', parent, m = 'cork') { const g = k.group(pos, parent); k.box(0.11, 0.05, 0.01, 'walnut', [0, 0, 0.005], g); k.cyl(0.011, 0.055, m, [0, 0, 0.026], 'x', g); k.cyl(0.0025, 0.095, 'steel', [0, 0, 0.026], 'x', g); for (const s of [-1, 1]) k.cyl(0.005, 0.024, 'brass', [s * 0.046, 0, 0.02], 'z', g); if (name) k.plate(name, [0, -0.0255, 0.0065], 0.045, g); return g; },
    supply(pos, name = 'Supply') { const g = k.group(pos); k.rbox(0.2, 0.12, 0.12, 'iron', [0, 0, 0.06], g); k.plate(name, [-0.045, -0.061, 0.085], 0.08, g); k.cyl(0.018, 0.014, 'black', [0.055, -0.066, 0.075], 'y', g); for (const s of [0, 1]) k.cyl(0.006, 0.016, s ? 'red' : 'black', [-0.04 + s * 0.04, -0.066, 0.03], 'y', g); return g; },
    // biconvex or biconcave lens standing on a foot, axis along x
    lens(pos, r = 0.055, concave) { const g = k.group(pos), pts = [], N = 14, e = concave ? 0.012 : 0.0015, c = concave ? 0.003 : 0.013; for (let i = 0; i <= N; i++) { const u = i / N; pts.push(new THREE.Vector2(u * r, -(c + (e - c) * u * u))); } for (let i = N; i >= 0; i--) { const u = i / N; pts.push(new THREE.Vector2(u * r, c + (e - c) * u * u)); } add(new THREE.LatheGeometry(pts, 40).rotateZ(Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#bfe3ee', transparent: true, opacity: 0.45, roughness: 0.03, side: THREE.DoubleSide }), [0, 0, 0], g); add(new THREE.TorusGeometry(r + 0.003, 0.0035, 8, 44).rotateY(Math.PI / 2), k.m('brass').clone(), [0, 0, 0], g); k.cyl(0.004, pos[2] - r, 'brass', [0, 0, -(pos[2] + r) / 2], 'z', g); k.box(0.05, 0.05, 0.012, 'iron', [0, 0, -pos[2] + 0.016], g); return g; },
    rail(len = 1.6, x0 = -len / 2) { k.box(len, 0.045, 0.016, 'steel', [x0 + len / 2, 0, 0.012]); k.ruler(len, 0.022, [x0, -0.024, 0.012], 'x'); },
    foot(x, h, m = 'brass') { k.cyl(0.004, h, m, [x, 0, h / 2]); k.box(0.05, 0.05, 0.012, 'iron', [x, 0, 0.016]); },
    // weighing scale: put things on its pan at height .top
    balance(pos) { const g = k.group(pos); k.rbox(0.18, 0.16, 0.05, 'walnut', [0, 0, 0.025], g); k.cyl(0.07, 0.006, 'steel', [0, 0.01, 0.058], 'z', g); const { t, g: c } = texture(256, 72); add(new THREE.PlaneGeometry(0.13, 0.036).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }), [0, -0.0805, 0.025], g).castShadow = false; let old; return { group: g, top: 0.061, set(s) { if (s === old) return; old = s; c.fillStyle = '#1a0f0a'; c.fillRect(0, 0, 256, 72); c.fillStyle = '#ffb05a'; c.textAlign = 'center'; c.font = `700 50px ${font}`; c.fillText(s, 128, 53); t.needsUpdate = true; } }; },
    // brass weight sized by its mass in grams
    weight(g, pos, parent) { const r = 0.011 * Math.cbrt(g / 20), h = r * 1.7, o = k.group(pos, parent); k.cyl(r, h, 'brass', [0, 0, h / 2], 'z', o); k.cyl(r * 0.25, r * 0.5, 'brass', [0, 0, h + r * 0.25], 'z', o); return { group: o, h: h + r * 0.5 }; },
    cart(colour, s = 1) { const g = k.group(); k.rbox(0.15 * s, 0.09, 0.032, colour, [0, 0, 0], g); for (const x of [-0.045, 0.045]) for (const y of [-0.035, 0.035]) k.cyl(0.014, 0.01, 'black', [x * s, y, -0.02], 'y', g); return g; },
    track(len = 2.04, x = 0) { k.box(len, 0.14, 0.03, 'steel', [x, 0, 0.025]); k.box(len, 0.02, 0.012, 'brass', [x, 0, 0.045]); for (const s of [-0.4, 0.4]) k.box(0.05, 0.2, 0.012, 'iron', [x + s * len, 0, 0.006]); k.ruler(Math.floor(len * 100) / 100, 0.028, [x - len / 2, -0.071, 0.025], 'x'); },
    tube(pos, r, h, axis = 'z', o = 0.22, parent) { const q = new THREE.CylinderGeometry(r, r, h, 36, 1, true); if (axis === 'z') q.rotateX(Math.PI / 2); if (axis === 'x') q.rotateZ(Math.PI / 2); return add(q, new THREE.MeshPhysicalMaterial({ color: '#dcecea', roughness: 0.05, transparent: true, opacity: o, side: THREE.DoubleSide, depthWrite: false }), pos, parent); },
    // polyline that can be redrawn every frame, for strings, waves and slinkies
    line(count, color = '#efe3c4', r = 0) { const geo = new THREE.BufferGeometry(); const a = new Float32Array(count * 3); geo.setAttribute('position', new THREE.BufferAttribute(a, 3)); if (!r) { const o = own(new THREE.Line(geo, new THREE.LineBasicMaterial({ color, toneMapped: false }))); o.frustumCulled = false; k.root.add(o); return { mesh: o, set(f) { for (let i = 0; i < count; i++) { const p = f(i / (count - 1), i); a[i * 3] = p[0]; a[i * 3 + 1] = p[1]; a[i * 3 + 2] = p[2]; } geo.attributes.position.needsUpdate = true; } }; }
      const inst = own(new THREE.InstancedMesh(new THREE.SphereGeometry(r, 10, 8), mat(color, { roughness: 0.35, metalness: 0.4 }), count)); inst.frustumCulled = false; inst.castShadow = true; k.root.add(inst); const m = new THREE.Matrix4(); return { mesh: inst, set(f) { for (let i = 0; i < count; i++) { const p = f(i / (count - 1), i); inst.setMatrixAt(i, m.makeTranslation(...p)); } inst.instanceMatrix.needsUpdate = true; } }; },
    // the same shape many times over: dice, marbles, particles
    many(geo, color, count, o = {}) { const inst = own(new THREE.InstancedMesh(geo, mat(color, o), count)); inst.frustumCulled = false; inst.castShadow = !o.transparent; k.root.add(inst); const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), e = new THREE.Euler(); return { mesh: inst, put(i, p, rot, sc = 1) { q.setFromEuler(e.set(...(rot || [0, 0, 0]))); inst.setMatrixAt(i, m.compose(v3(p), q, s.set(sc, sc, sc))); }, done(nn = count) { inst.count = nn; inst.instanceMatrix.needsUpdate = true; } }; },
    // paper chart axes used on panels
    axes(c, W, H, x, y, bg = '#f6efdc') { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(52,120,150,.28)'; c.lineWidth = 1; for (let i = 1; i < 20; i++) { c.beginPath(); c.moveTo(60 + i * (W - 80) / 20, 20); c.lineTo(60 + i * (W - 80) / 20, H - 46); c.stroke(); if (i < 12) { c.beginPath(); c.moveTo(60, H - 46 - i * (H - 66) / 12); c.lineTo(W - 20, H - 46 - i * (H - 66) / 12); c.stroke(); } } c.strokeStyle = c.fillStyle = '#1f3650'; c.lineWidth = 3; c.beginPath(); c.moveTo(60, 14); c.lineTo(60, H - 46); c.lineTo(W - 14, H - 46); c.stroke(); c.font = `italic 26px ${font}`; c.textAlign = 'right'; c.fillText(x, W - 16, H - 14); c.textAlign = 'left'; c.fillText(y, 70, 34); },
    // A tray of ripples, w by h metres, lying flat (or upright with o.up). set({ src: [[x, y]…], k, ph, amp, plane, bar, bright })
    // draws the sum of circular waves; below y = bar a plane wave is drawn instead, coming up from the bottom.
    waves(pos, w, h, o = {}) {
      const u = { S: { value: Array.from({ length: 24 }, () => new THREE.Vector2()) }, N: { value: 1 }, K: { value: 100 }, P: { value: 0 }, A: { value: 1 }, B: { value: -9 }, Z: { value: new THREE.Vector2(w, h) }, C0: { value: new THREE.Color(o.dark || '#0f3a4c') }, C1: { value: new THREE.Color(o.light || '#dff3f6') }, I: { value: 0 } };
      const mat = own(new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 q; uniform vec2 Z; void main(){ q=(uv-.5)*Z; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `precision highp float; varying vec2 q; uniform vec2 S[24]; uniform int N; uniform float K,P,A,B,I; uniform vec3 C0,C1;
        void main(){ float c=0., s=0.; if(q.y<B){ c=cos(K*(q.y-B)-P); s=sin(K*(q.y-B)-P); if(I>.5){ c=.5; s=0.; } } else { for(int i=0;i<24;i++){ if(i>=N) break; float r=distance(q,S[i]); float a=1./sqrt(1.+r*${(o.fade ?? 14).toFixed(1)}); c+=a*cos(K*r-P); s+=a*sin(K*r-P); } float n=B>-5.?1./sqrt(float(N)):1.; c*=n; s*=n; }
        float v = I>.5 ? min(1.,(c*c+s*s)*.6) : .5+.42*A*clamp(c,-1.3,1.3); gl_FragColor=vec4(mix(C0,C1,clamp(v,0.,1.)),1.); #include <colorspace_fragment>
        }`.replace('; #include', ';\n #include') }));
      const g = k.group(pos), geo = new THREE.PlaneGeometry(w, h); if (o.up) geo.rotateX(Math.PI / 2); add(geo, mat, o.up ? [0, -0.004, h / 2 + 0.02] : [0, 0, 0.006], g).castShadow = false; if (o.up) k.rbox(w + 0.04, 0.03, h + 0.04, 'walnut', [0, 0.016, h / 2 + 0.02], g); else k.box(w + 0.04, h + 0.04, 0.01, 'walnut', [0, 0, 0], g);
      return { group: g, set({ src = [], k: kk, ph = 0, amp = 1, bar = -9, bright = 0 }) { src.slice(0, 24).forEach(([x, y], i) => u.S.value[i].set(x, y)); u.N.value = Math.min(24, src.length); u.K.value = kk; u.P.value = ph; u.A.value = amp; u.B.value = bar; u.I.value = bright; } };
    },
    // a chart on a panel. x and y are [label, max, step, min]; each series is { p: [[x, y]…], c: colour, dots, dash }
    trace(pos, w, h, x, y, o = {}) {
      const pan = k.panel(pos, w, h, { px: 720, ...o }), x0 = x[3] || 0, y0 = y[3] || 0;
      return { group: pan.group, draw(key, series, extra) { pan.draw(key, (c, W, H) => {
        k.axes(c, W, H, x[0], y[0]); const X = v => 60 + (v - x0) / (x[1] - x0) * (W - 90), Y = v => H - 46 - (v - y0) / (y[1] - y0) * (H - 80), d = s => Math.max(0, -Math.floor(Math.log10(s) + 1e-9));
        for (let v = x0 + x[2]; v < x[1] - x[2] * 0.4; v += x[2]) k.text(c, v.toFixed(d(x[2])), X(v), H - 20, 22);
        for (let v = y0 + y[2]; v <= y[1] + 1e-9; v += y[2]) k.text(c, v.toFixed(d(y[2])), 52, Y(v) + 7, 22, '#2a1a0e', 'right');
        for (const s of series) { c.strokeStyle = c.fillStyle = s.c || '#a6231c'; c.lineWidth = s.w || 4; c.setLineDash(s.dash ? [10, 8] : []); if (!s.dots) { c.beginPath(); s.p.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](X(a), Y(b))); c.stroke(); } else s.p.forEach(([a, b]) => { c.beginPath(); c.arc(X(a), Y(b), 6, 0, 7); c.fill(); }); }
        c.setLineDash([]); extra?.(c, X, Y, W, H); }); } };
    },
    text(c, s, x, y, size = 26, color = '#2a1a0e', align = 'center', style = '') { c.fillStyle = color; c.textAlign = align; c.font = `${style} ${size}px ${font}`; c.fillText(s, x, y); },
  };
  return Object.assign(k, X);
}
