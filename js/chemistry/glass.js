// Glassware, flames, bubbles and instruments. Sizes are real: metres for lengths, millilitres for liquids.
import * as THREE from 'three';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const v2 = a => a.map(p => new THREE.Vector2(...p));

// Glass that is clear face-on and bright at its edges, as real glass is
const glassy = (color, face, edge) => {
  const g = new THREE.MeshPhysicalMaterial({ color, roughness: 0.04, metalness: 0, transparent: true, opacity: face, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 2.4, clearcoat: 1, clearcoatRoughness: 0.05 });
  g.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float rimF = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 2.6); diffuseColor.a = mix(diffuseColor.a, ${edge.toFixed(2)}, rimF);\n#include <opaque_fragment>`); };
  return g;
};
const flameMat = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false,
  uniforms: { time: { value: 0 }, low: { value: new THREE.Color() }, high: { value: new THREE.Color() }, power: { value: 1 }, sway: { value: 0.004 } },
  vertexShader: 'uniform float time,sway; varying vec3 vN,vV; varying float h; void main(){ h=uv.y; vec3 p=position; p.x+=sin(time*9.+h*7.)*sway*h*h; p.y+=cos(time*7.3+h*6.)*sway*h*h; p.z*=1.+.05*sin(time*13.); vec4 q=modelViewMatrix*vec4(p,1.); vN=normalMatrix*normal; vV=-q.xyz; gl_Position=projectionMatrix*q; }',
  fragmentShader: 'uniform vec3 low,high; uniform float power; varying vec3 vN,vV; varying float h; void main(){ float f=pow(abs(dot(normalize(vN),normalize(vV))),1.5); float a=f*smoothstep(0.,.06,h)*(1.-smoothstep(.55,1.,h)); gl_FragColor=vec4(mix(low,high,smoothstep(0.,.7,h))*a*power,1.); }',
});
const tongue = (r, h) => { const p = []; for (let i = 0; i <= 24; i++) { const u = i / 24; p.push([Math.max(0.0001, r * Math.pow(1 - u, 0.62) * (0.72 + 1.25 * u * (1 - u) * 1.4)), u * h]); } return new THREE.LatheGeometry(v2(p), 28).rotateX(Math.PI / 2); };

export function glassware(kit, m) {
  const { put, mark, canvas, group } = kit;
  m.clear ??= glassy('#e6f3ee', 0.1, 0.62); m.amber ??= glassy('#7a3d10', 0.72, 0.95);
  const lathe = (pts, mt, pos, parent, segs = 48) => put(new THREE.LatheGeometry(v2(pts), segs).rotateX(Math.PI / 2), mt, pos, parent);
  const clear = (o, order = 3) => { o.castShadow = false; o.receiveShadow = false; o.renderOrder = order; return o; };

  const g = {
    lathe, clear,
    // A vessel is its inner profile, [radius, height] from the middle of the floor up to the lip.
    vessel(pos, inner, { parent, mt = 'clear', wall = 0.0014, lip = 0.0016 } = {}) {
      const at = group(pos, parent), top = inner.at(-1);
      const shell = clear(lathe(inner.map(([r, z], i) => [r ? r + wall : 0, i ? z : z - wall]), mt, [0, 0, wall], at)); shell.castShadow = true;
      if (lip) clear(put(new THREE.TorusGeometry(top[0] + wall, lip, 10, 48), mt, [0, 0, top[1] + wall], at));
      clear(put(new THREE.CylinderGeometry(inner[1][0] * 0.96, inner[1][0] * 0.96, 0.002, 40).rotateX(Math.PI / 2), mt, [0, 0, 0.001], at), 0);
      const radius = z => { for (let i = 1; i < inner.length; i++) if (z <= inner[i][1]) { const [r0, z0] = inner[i - 1], [r1, z1] = inner[i]; return z1 === z0 ? r1 : r0 + (r1 - r0) * (z - z0) / (z1 - z0); } return top[0]; };
      const N = 240, table = [0]; for (let i = 1; i <= N; i++) { const z = top[1] * (i - 0.5) / N; table.push(table[i - 1] + Math.PI * radius(z) ** 2 * top[1] / N * 1e6); }
      const height = ml => { let i = 1; while (i < N && table[i] < ml) i++; return top[1] * Math.min(1, (i - 1 + (ml - table[i - 1]) / Math.max(1e-9, table[i] - table[i - 1])) / N); };
      const lm = new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.4, roughness: 0.35, envMapIntensity: 0.25, depthWrite: false });
      const body = mark(clear(put(new THREE.BufferGeometry(), lm, [0, 0, wall], at), 1)), face = mark(clear(put(new THREE.CircleGeometry(1, 40), lm.clone(), [0, 0, 0], at), 2));
      let was = -1; body.visible = face.visible = false; const goal = new THREE.Color();
      return { g: at, shell, radius, height, level: 0, volume: 0, top: top[1],
        set(ml, color, alpha) {
          this.volume = ml; body.visible = face.visible = ml > 0.02;
          if (body.visible && Math.abs(ml - was) > 0.04) { was = ml; const L = this.level = height(ml), pts = [[0, inner[0][1] + 0.0004]]; for (const [r, z] of inner) if (z < L && r) pts.push([r, z + 0.0004]); pts.push([radius(L), L]); body.geometry.dispose(); body.geometry = new THREE.LatheGeometry(v2(pts), 40).rotateX(Math.PI / 2); face.position.z = L + wall; face.scale.setScalar(radius(L)); }
          if (!body.visible) this.level = 0;
          if (color !== undefined) { goal.set(color); lm.color.copy(goal); lm.emissive.copy(goal).multiplyScalar(0.22); face.material.color.copy(goal).lerp(new THREE.Color('#ffffff'), 0.1); face.material.emissive.copy(lm.emissive); }
          if (alpha !== undefined) { lm.opacity = alpha; face.material.opacity = Math.min(1, alpha + 0.12); }
        } };
    },
    beaker(pos, ml, o = {}) { const r = 0.0262 * Math.cbrt(ml / 100), v = g.vessel(pos, [[0, 0], [r * 0.93, 0], [r, r * 0.09], [r, r * 2.6], [r * 1.05, r * 2.68]], o); return v; },
    conical(pos, ml, o = {}) { const k = Math.cbrt(ml / 250); return g.vessel(pos, [[0, 0], [0.037, 0], [0.041, 0.005], [0.0405, 0.011], [0.0165, 0.092], [0.0155, 0.1], [0.0155, 0.132], [0.019, 0.136]].map(p => p.map(q => q * k)), o); },
    round(pos, r, o = {}) { const p = [[0, 0]]; for (let i = 1; i <= 22; i++) { const a = i / 22 * (Math.PI - 0.27); p.push([r * Math.sin(a), r - r * Math.cos(a)]); } p.push([r * 0.26, r * 2.9], [r * 0.32, r * 2.95]); return g.vessel(pos, p, o); },
    tube(pos, parent, len = 0.13, r = 0.0088) { const p = [[0, 0]]; for (let i = 1; i <= 8; i++) { const a = i / 8 * Math.PI / 2; p.push([r * Math.sin(a), r - r * Math.cos(a)]); } p.push([r, len], [r * 1.12, len + 0.002]); return g.vessel(pos, p, { parent, wall: 0.0009, lip: 0.0009 }); },
    dish(pos, r = 0.045, o = {}) { const p = [[0, 0], [r * 0.45, 0.0005]]; for (let i = 1; i <= 8; i++) { const u = i / 8; p.push([r * (0.45 + 0.55 * u), r * 0.55 * u ** 1.9]); } return g.vessel(pos, p, { wall: 0.0018, ...o }); },
    // A stoppered reagent bottle with a paper label
    reagent(pos, text, liquid = '#dfe9e4', o = {}) {
      const k = o.size ?? 1, at = group(pos, o.parent), v = g.vessel([0, 0, 0], [[0, 0], [0.028, 0], [0.03, 0.003], [0.03, 0.07], [0.012, 0.086], [0.012, 0.1], [0.015, 0.103]].map(p => p.map(q => q * k)), { parent: at, mt: o.amber ? 'amber' : 'clear' });
      v.set(150 * k ** 3, liquid, o.alpha ?? 0.35); clear(lathe([[0, 0.018], [0.013, 0.018], [0.014, 0.012], [0.011, 0], [0, 0]].map(p => p.map(q => q * k)), 'clear', [0, 0, 0.098 * k], at));
      g.label(text, [0, -0.0318 * k, 0.037 * k], 0.044 * k, 0.03 * k, at); return { g: at, v };
    },
    label(text, pos, w, h, parent, { paper = '#f0e4c4', ink = '#26180c', size } = {}) {
      const W = 320, H = Math.round(320 * h / w), t = canvas(W, H, () => {}), o = mark(put(new THREE.PlaneGeometry(w, h).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }), pos, parent)); o.castShadow = false; let old;
      const api = { o, set(s) { if (s === old) return; old = s; const c = t.ctx, lines = String(s).split('\n'); c.fillStyle = paper; c.fillRect(0, 0, W, H); c.strokeStyle = c.fillStyle = ink; c.lineWidth = 3; c.strokeRect(7, 7, W - 14, H - 14); c.textAlign = 'center'; c.textBaseline = 'middle'; let f = size ?? Math.min(110, H * 0.72 / lines.length); do c.font = `700 ${f}px "Old Standard TT",Georgia,serif`; while (lines.some(l => c.measureText(l).width > W - 36) && (f -= 3) > 12); lines.forEach((l, i) => c.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * f * 1.12 + f * 0.04)); t.needsUpdate = true; } };
      api.set(text); return api;
    },
    // Lit figures behind glass
    screen(pos, w, h, parent) {
      const W = 512, H = Math.round(512 * h / w), t = canvas(W, H, () => {}), o = mark(put(new THREE.PlaneGeometry(w, h).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }), pos, parent)); o.castShadow = false; let old;
      return { o, set(a, sub = '') { if (old === a + sub) return; old = a + sub; const c = t.ctx; c.fillStyle = '#0f1a13'; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#a9f0b4'; c.shadowColor = '#3fd06a'; c.shadowBlur = 14; let f = H * (sub ? 0.56 : 0.74); do c.font = `700 ${f}px "Old Standard TT",Georgia,serif`; while (c.measureText(a).width > W - 30 && (f -= 4)); c.fillText(a, W / 2, H * (sub ? 0.38 : 0.53)); c.shadowBlur = 0; if (sub) { c.fillStyle = '#7fb58c'; c.font = `400 ${H * 0.21}px "Old Standard TT",Georgia,serif`; c.fillText(sub, W / 2, H * 0.81, W - 24); } t.needsUpdate = true; } };
    },
    meter(pos, w = 0.18, h = 0.09, parent) { const at = group(pos, parent); kit.rbox(w, 0.07, h, 'walnut', [0, 0, h / 2], at); kit.box(w * 0.93, 0.004, h * 0.86, 'brass', [0, -0.035, h / 2], at); const s = g.screen([0, -0.0378, h / 2], w * 0.86, h * 0.74, at); return { g: at, set: s.set }; },
    balance(pos, parent) { const at = group(pos, parent); kit.rbox(0.19, 0.2, 0.05, 'black', [0, 0, 0.025], at); kit.cyl(0.02, 0.014, 'steel', [0, 0.02, 0.056], 'z', at); kit.cyl(0.066, 0.004, 'steel', [0, 0.02, 0.064], 'z', at); const s = g.screen([0, -0.1012, 0.026], 0.13, 0.036, at); return { g: at, pan: 0.066, set: s.set }; },
    stand(pos, h = 0.55, parent) { const at = group(pos, parent); kit.rbox(0.13, 0.18, 0.014, 'iron', [0, 0, 0.007], at); kit.cyl(0.005, h, 'steel', [0, 0.06, h / 2 + 0.01], 'z', at); return at; },
    clamp(parent, z, reach = 0.06, r = 0.012) { const c = group([0, 0.06, z], parent); kit.rbox(0.022, 0.026, 0.024, 'iron', [0, 0, 0], c); kit.cyl(0.004, reach - r, 'steel', [0, -(reach - r) / 2, 0], 'y', c); const ring = put(new THREE.TorusGeometry(r + 0.003, 0.003, 10, 30), 'iron', [0, -reach, 0], c); return c; },
    tripod(pos, h = 0.17) { const at = group(pos); put(new THREE.TorusGeometry(0.058, 0.0035, 8, 40), 'iron', [0, 0, h], at); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.52, l = kit.rope(0.0033, 'iron'); at.add(l.mesh); l.set([Math.cos(a) * 0.058, Math.sin(a) * 0.058, h], [Math.cos(a) * 0.078, Math.sin(a) * 0.078, 0]); } const z = kit.box(0.12, 0.12, 0.0016, 'steel', [0, 0, h + 0.004], at); kit.cyl(0.036, 0.0022, 'plaster', [0, 0, h + 0.004], 'z', at); return at; },
    // Bunsen burner. set(strength 0 to 1, tint) and update(dt)
    burner(pos, parent) {
      const at = group(pos, parent); lathe([[0, 0], [0.036, 0], [0.036, 0.006], [0.014, 0.016], [0.0085, 0.024]], 'iron', [0, 0, 0], at); kit.cyl(0.0075, 0.075, 'brass', [0, 0, 0.055], 'z', at); kit.cyl(0.0098, 0.018, 'brass', [0, 0, 0.034], 'z', at); kit.cyl(0.0088, 0.004, 'brass', [0, 0, 0.0925], 'z', at);
      const hose = put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.012, 0, 0.018], [0.05, 0.02, 0.014], [0.09, 0.12, 0.007], [0.06, 0.26, 0.007]].map(p => new THREE.Vector3(...p))), 30, 0.0045, 8), 'rubber', [0, 0, 0], at);
      const mk = (r, h, lo, hi, p) => { const o = mark(clear(put(tongue(r, h), flameMat(), [0, 0, 0.094], at), 6)); o.material.uniforms.low.value.set(lo); o.material.uniforms.high.value.set(hi); o.material.uniforms.power.value = p; return o; };
      const outer = mk(0.013, 0.12, '#2f6dff', '#5a63ff', 0.8), inner = mk(0.0085, 0.05, '#5fd8ff', '#9ff2ff', 1.5), dyed = mk(0.019, 0.13, '#000', '#000', 0); dyed.position.z = 0.125;
      const light = new THREE.PointLight('#6f9bff', 0, 0.8, 2); light.position.z = 0.2; at.add(light); let S = 0, T = 0, tint = null; const col = new THREE.Color();
      return { g: at, mouth: 0.094, set(s, c = null, strength = 1) { S = s; tint = c ? strength : 0; if (c) { col.setRGB(...c); dyed.material.uniforms.low.value.copy(col); dyed.material.uniforms.high.value.copy(col); } },
        update(dt) { T += calm ? 0 : dt; for (const o of [outer, inner, dyed]) { o.visible = S > 0.01; o.material.uniforms.time.value = T; } outer.scale.set(1, 1, 0.3 + 0.8 * S); inner.scale.set(1, 1, 0.4 + 0.7 * S); dyed.visible = S > 0.01 && tint > 0.01; dyed.material.uniforms.power.value = 2.1 * tint; light.intensity = S * (0.05 + 0.25 * tint); light.color.copy(tint > 0.02 ? col : new THREE.Color('#6f9bff')); } };
    },
    // Engraved graduations facing the viewer, along x or up z. down = zero at the top, as on a burette
    ticks(pos, len, w, { n, every, max, vertical = false, down = false, parent, ink = '#1b2a22' }) {
      const W = 2048, H = Math.round(Math.max(48, W * w / len)), t = canvas(W, H, c => { c.strokeStyle = c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${Math.min(H * 0.42, W / n * every * 0.62)}px "Old Standard TT",Georgia,serif`;
        for (let i = 0; i <= n; i++) { const x = Math.min(W - 2, Math.max(2, i / n * W)), big = i % every === 0; c.lineWidth = big ? 5 : 2.6; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H * (big ? 0.42 : 0.24)); c.stroke(); if (big && i && i < n) { const v = String(Math.round((down ? n - i : i) / n * max)); if (vertical) { c.save(); c.translate(x, H * 0.72); c.rotate(-Math.PI / 2); c.scale(1, 1); c.fillText(v, 0, 0); c.restore(); } else c.fillText(v, x, H * 0.7); } } });
      const geo = new THREE.PlaneGeometry(len, w).translate(len / 2, 0, 0).rotateX(Math.PI / 2); if (vertical) geo.rotateY(-Math.PI / 2);
      const o = mark(clear(put(geo, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }), pos, parent), 7)); return o;
    },
    // A glass syringe lying along x with its nozzle at pos. len holds max mL.
    syringe(pos, { max, len, every, n, parent }) {
      const r = Math.sqrt(max * 1e-6 / (Math.PI * len)), at = group(pos, parent), inn = group([0, 0, 0], at); inn.rotation.y = Math.PI / 2;
      clear(lathe([[0.003, -0.022], [0.003, 0], [r + 0.0012, 0.0015], [r + 0.0012, len + 0.02], [r + 0.009, len + 0.021], [r + 0.009, len + 0.024], [r, len + 0.024]], 'clear', [0, 0, 0], inn));
      const pl = group([0, 0, 0], inn); kit.cyl(r * 0.97, 0.008, 'rubber', [0, 0, 0.004], 'z', pl); kit.cyl(0.0045, len + 0.03, 'steel', [0, 0, len / 2 + 0.02], 'z', pl); kit.cyl(r * 1.1, 0.005, 'steel', [0, 0, len + 0.037], 'z', pl);
      g.ticks([0, -r - 0.0018, -r * 0.55], len, r * 1.1, { n, every, max, parent: at });
      return { g: at, plunger: pl, r, x: ml => ml / max * len, set(ml) { pl.position.z = 0.0015 + ml / max * len; } };
    },
    grains(n, size) { const o = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(size), new THREE.MeshStandardMaterial({ roughness: 0.85 }), n); o.frustumCulled = false; o.castShadow = o.receiveShadow = true; o.userData.own = true; const c = new THREE.Color(), mm = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3(); kit.rig.add(o); return { mesh: o, color(i, hex) { o.setColorAt(i, c.set(hex)); if (o.instanceColor) o.instanceColor.needsUpdate = true; }, at(i, x, y, z, k = 1) { q.setFromEuler(e.set(i, i * 1.7, i * 0.6)); o.setMatrixAt(i, mm.compose(p.set(x, y, z), q, s.setScalar(k))); }, done() { o.instanceMatrix.needsUpdate = true; } }; },
  };
  // Many small spheres on the move. update(dt, how many a second, [x, y, floor], surface height, spread)
  const swarm = (n, r, mat, life, rise) => {
    const o = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 12, 9), mat, n); clear(o, 4); o.frustumCulled = false; o.userData.own = true; kit.rig.add(o);
    const list = Array.from({ length: n }, () => ({ on: false, t: 0 })), mm = new THREE.Matrix4(); let due = 0;
    return { mesh: o, update(dt, rate, [x, y, z], top, spread) {
      due = Math.min(n, due + rate * dt); let k = 0;
      for (const b of list) {
        if (!b.on && due >= 1 && dt) { due--; const a = Math.random() * 6.283, q = Math.sqrt(Math.random()) * spread; Object.assign(b, { on: true, t: 0, x: Math.cos(a) * q, y: Math.sin(a) * q, s: 0.5 + Math.random() * 0.8, w: Math.random() * 6 }); }
        if (!b.on) continue; b.t += dt; const [h, s] = rise(b, z, top, life); if (s <= 0) { b.on = false; continue; }
        o.setMatrixAt(k++, mm.makeScale(s, s, s).setPosition(x + b.x + Math.sin(b.t * 7 + b.w) * 0.0012, y + b.y, h));
      }
      o.count = k; o.instanceMatrix.needsUpdate = true; } };
  };
  g.bubbles = (n, r, color = '#ffffff', op = 0.5) => swarm(n, r, new THREE.MeshStandardMaterial({ color, transparent: true, opacity: op, roughness: 0.1, depthWrite: false }), 1, (b, z, top) => { const h = z + b.t * (0.05 + 0.05 * b.s); return [h, h < top ? b.s * Math.min(1, b.t * 6) : 0]; });
  g.steam = n => swarm(n, 0.012, new THREE.MeshBasicMaterial({ color: '#dfeae4', transparent: true, opacity: 0.12, depthWrite: false }), 2.4, (b, z) => { const u = b.t / 2.4; return [z + 0.13 * u, u < 1 ? (0.4 + 1.6 * u) * Math.sin(Math.PI * Math.min(1, u * 1.02)) ** 0.7 : 0]; });
  return g;
}
