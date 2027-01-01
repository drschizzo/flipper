// Face à l'idole : deux rais de soleil balaient la pierre ; là où ils se croisent, la catapulte frappe.
import * as THREE from 'three/webgpu';
import { Kit, cut, disc, lathe, slab, tube } from '../guts-parts.js';
import { frugal } from '../regime.js';
import { Stage, clamp, ease, mix } from './stage.js';

const PI = Math.PI, FAR = -1.05, UX = 0.4, UY = 0.3, MID = 0.3;
const box = (k, hue, x0, y0, x1, y1, z, d, b = 0.008) => k.add(hue, slab(x1 - x0, y1 - y0, d, b), (x0 + x1) / 2, (y0 + y1) / 2, z + d / 2);
/** Un bloc taillé à coups de ciseau : faces bosselées, arêtes écornées. */
const block = (w, h, d, r) => { const g = slab(w, h, d, Math.min(w, h, d) * 0.12, 5), p = g.attributes.position, a = r() * 9; for (let i = 0; i < p.count; i++) { const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], q = 0.0035 * Math.sin(x * 43 + a) * Math.sin(y * 37 + 2 * a) + 0.002 * Math.sin(y * 91 + x * 71 + a); p.setXYZ(i, x + q * 0.6, y + q * 0.5, z + q); } g.computeVertexNormals(); return g; };
export default function () {
  const s = new Stage({ sky: 0.1, far: 8, env: 0.7, back: 0x050302, fov: 52, wide: 0.5 }), { r } = s, k = new Kit(), S = ['stone:#8d7a5c', 'stone:#7c6a50', 'stone:#9a8766'];
  s.fog(0x140c06, 0.9, 4.2);
  // Le mur de la salle, le sol dallé, les piliers.
  for (let y = 0; y < 8; y++) for (let x = -6; x < 7; x++) { const w = 0.24, o = y % 2 ? w / 2 : 0; if (Math.abs(x * w + o) < 0.42 && y < 6) continue; k.add(S[Math.floor(r() * 3)], block(w * 0.985, 0.143, 0.14, r), x * w + o, -0.1 + y * 0.147, FAR - 0.22 + 0.014 * r()); }
  for (let z = 0; z < 7; z++) for (let x = -3; x < 4; x++) k.add(S[Math.floor(r() * 3)], block(0.285, 0.05, 0.285, r), x * 0.29 + 0.03 * (z % 2), -0.215 + 0.006 * r(), -1.15 + z * 0.29, 0.01 * (r() - 0.5), 0, 0.01 * (r() - 0.5));
  for (const e of [-1, 1]) for (let y = 0; y < 6; y++) k.add(S[y % 3], new THREE.CylinderGeometry(0.1 - 0.003 * y, 0.103 - 0.003 * y, 0.148, 9), e * 0.78, -0.12 + y * 0.15, -0.72, 0, y * 0.5 + e);
  // L'idole : masque de pierre à degrés, dents, oreilles percées, coiffe de serpents.
  const H = 'stone:#a08a63', D = 'stone:#6f5c42';
  box(k, H, -0.36, -0.1, 0.36, 0.72, FAR - 0.1, 0.1, 0.02); box(k, H, -0.3, 0.52, 0.3, 0.68, FAR, 0.05, 0.016); box(k, H, -0.25, 0.68, 0.25, 0.8, FAR - 0.04, 0.07, 0.016);
  for (const e of [-1, 1]) {
    box(k, H, e * 0.19 - 0.12, 0.475, e * 0.19 + 0.12, 0.52, FAR, 0.085, 0.012); // arcades
    for (const [a, b, c, d] of [[0.085, 0.345, 0.3, 0.37], [0.075, 0.345, 0.1, 0.48], [0.285, 0.345, 0.31, 0.48]]) box(k, H, Math.min(e * a, e * c), b, Math.max(e * a, e * c), d, FAR, 0.045, 0.007);
    box(k, H, e * 0.235 - 0.085, 0.1, e * 0.235 + 0.085, 0.31, FAR, 0.05, 0.02);
    k.add(D, new THREE.TorusGeometry(0.062, 0.024, 10, 30), e * 0.43, 0.3, FAR - 0.02); k.add('gilt:#e0a63e', new THREE.TorusGeometry(0.062, 0.008, 8, 34), e * 0.43, 0.3, FAR + 0.006); box(k, H, e * 0.43 - 0.05, 0.02, e * 0.43 + 0.05, 0.22, FAR - 0.06, 0.06, 0.014);
    k.add(D, tube([[e * 0.27, 0.72, FAR], [e * 0.35, 0.84, FAR + 0.03], [e * 0.46, 0.78, FAR + 0.05], [e * 0.45, 0.65, FAR + 0.06], [e * 0.38, 0.62, FAR + 0.09]], 0.03, 40, 12)); k.add(D, slab(0.07, 0.05, 0.07, 0.016), e * 0.37, 0.615, FAR + 0.1); for (const q of [-1, 1]) k.add('gilt:#e0a63e', new THREE.SphereGeometry(0.008, 12, 8), e * 0.37 + q * 0.018, 0.632, FAR + 0.132);
  }
  box(k, H, -0.05, 0.25, 0.05, 0.49, FAR, 0.095, 0.014); box(k, H, -0.082, 0.235, 0.082, 0.285, FAR, 0.115, 0.016); for (const e of [-1, 1]) k.add('#060302 .9', disc(0.014, 0.01, 16), e * 0.04, 0.256, FAR + 0.108, PI / 2);
  box(k, H, -0.17, 0.195, 0.17, 0.222, FAR, 0.075, 0.01); box(k, H, -0.17, 0.02, 0.17, 0.052, FAR, 0.08, 0.01); for (const e of [-1, 1]) box(k, H, e * 0.155 - 0.016, 0.02, e * 0.155 + 0.016, 0.22, FAR, 0.07, 0.008);
  for (let i = -3; i <= 3; i++) for (const e of [0, 1]) if (Math.abs(i) > 1 || e) k.add('plaster:#cbb98c', slab(0.032, e ? 0.03 : 0.036, 0.022, 0.006), i * 0.041, e ? 0.185 : 0.066, FAR + 0.05);
  for (let i = -4; i <= 4; i++) { k.add('gilt:#e0a63e', disc(0.02, 0.012, 24), i * 0.062, 0.6, FAR + 0.048, PI / 2); k.add(D, slab(0.03, 0.13 - 0.01 * Math.abs(i), 0.02, 0.006), i * 0.055, 0.86 - 0.008 * Math.abs(i), FAR - 0.02, 0, 0, -i * 0.05); }
  // Lianes.
  for (let i = 0; i < 9; i++) { const x = (i - 4) * 0.2 + 0.1 * r(), L = 0.25 + 0.35 * r(), z = FAR + 0.1 + 0.1 * r(), P = Array.from({ length: 7 }, (_, j) => [x + 0.03 * Math.sin(j + i), 1.05 - (L * j) / 6, z]); k.add('bark:#4f5a33', tube(P, 0.006, 30, 7)); for (let j = 0; j < 16; j++) { const q = P[Math.floor(r() * 7)], g = new THREE.SphereGeometry(0.02, 8, 5).scale(0.55, 1, 0.12); k.add(['#3e5a24 .55', '#55702c .55', '#2f4a20 .55'][j % 3], g, q[0] + 0.03 * (r() - 0.5), q[1] - 0.02, q[2] + 0.02 * r(), r() - 0.5, r() * 2 - 1, r() * 2 - 1); } }
  s.put(k);
  // Les trois bouches de l'idole : deux yeux, une gueule. Derrière, la lave.
  const PITS = [[-0.19, 0.425, 0.092, 0.052], [0.19, 0.425, 0.092, 0.052], [0, 0.125, 0.135, 0.06]].map(([x, y, a, b]) => { const c = s.lit(0xff5a14, 0.4), q = s.mesh(new THREE.PlaneGeometry(2 * a, 2 * b), c); q.position.set(x, y, FAR + 0.004); const h = s.halo([1, 0.38, 0.08], 0.3, 2.2), l = s.point(0xff6a20, 0.9, 1.4); h.h.position.set(x, y, FAR + 0.09); l.position.set(x, y, FAR + 0.13); return { x, y, c, h, l, glow: 0 }; });
  const jewel = s.mesh(new THREE.OctahedronGeometry(0.03, 0), s.lit(0xff3b1a, 0.6)); jewel.position.set(0, 0.6, FAR + 0.075);
  // Deux fentes dans le toit : un rai debout, un rai couché.
  const rayM = [0, 1].map(() => { const m = new THREE.MeshBasicNodeMaterial({ color: 0xffd488, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false }); return m; });
  const rays = rayM.map((m) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(12), 3)); g.setIndex([0, 1, 2, 1, 3, 2]); const q = s.mesh(g, m); Object.assign(q, { renderOrder: 6, frustumCulled: false }); return q; });
  const lineM = s.lit(0xffe2a4, 1.5); Object.assign(lineM, { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false });
  const lines = [0, 1].map(() => { const q = s.mesh(new THREE.PlaneGeometry(1, 1), lineM); q.renderOrder = 6; return q; }), spotL = s.point(0xffdc98, 0.7, 1.2), hot = s.halo([1, 0.86, 0.55], 0.17, 2.4);
  // La catapulte : cuillère de bois, cordes torses, chevalet.
  const c = new Kit(); for (const e of [-1, 1]) { c.add('woodz:#6b4a2b', slab(0.022, 0.026, 0.28, 0.005), e * 0.066, -0.105, 0.03); c.add('woody:#5d3f25', slab(0.02, 0.13, 0.024, 0.004), e * 0.066, -0.045, -0.03); c.add('woody:#5d3f25', slab(0.014, 0.14, 0.016, 0.003), e * 0.066, -0.055, 0.03, 0.75); } c.add('woodx:#5d3f25', slab(0.17, 0.022, 0.026, 0.005), 0, 0.018, -0.03);
  for (let i = 0; i < 9; i++) { const a = i * 0.7; c.add('cloth:#a98d5c', tube(Array.from({ length: 12 }, (_, j) => [-0.06 + 0.0109 * j, -0.088 + 0.011 * Math.cos(a + j * 0.9), 0.012 + 0.011 * Math.sin(a + j * 0.9)]), 0.0034, 22, 6)); } s.put(c);
  const spoon = new THREE.Group(), q = new Kit(); s.scene.add(spoon); spoon.position.set(0, -0.088, 0.012); q.add('woody:#7c5632', slab(0.018, 0.1, 0.014, 0.004), 0, 0.045, 0); q.add('woody:#7c5632', lathe([[0, -0.006], [0.0155, -0.002], [0.0205, 0.008], [0.0185, 0.0095], [0.012, 0.0025], [0, 0]], 30), 0, 0.108, 0.006, -PI / 2); for (const y of [0.03, 0.06]) q.add('cloth:#a98d5c', new THREE.TorusGeometry(0.0115, 0.0032, 8, 20), 0, y, 0, PI / 2); s.put(q, spoon);
  const near = s.point(0xffe2b8, 0.8, 1.3), sun = s.spot(0xffeccb, { at: [-0.25, 1.5, 0.35], to: [0, 0.3, FAR], power: 2.6, angle: 0.62, far: 4, decay: 0.4 }), fill = s.ambient(0xa9b6c8, 0x6b5238, 1.0), torch = [-1, 1].map((e) => { const l = s.point(0xff8a3c, 1.8, 1.3), h = s.halo([1, 0.5, 0.16], 0.26, 2.2); l.position.set(e * 0.62, 0.2, -0.55); h.h.position.set(e * 0.68, 0.18, -0.6); return { l, h }; }); void fill; near.position.set(0.16, 0.16, 0.26); near.intensity = 0.16;
  const bowls = new Kit(); for (const e of [-1, 1]) { bowls.add('cast:#6b5138', lathe([[0.01, -0.34], [0.05, -0.33], [0.012, -0.3], [0.01, -0.05], [0.05, -0.02], [0.066, 0.015], [0.06, 0.016], [0.02, -0.01]], 30), e * 0.68, 0.14, -0.6); } s.put(bowls);
  const chips = Array.from({ length: 14 }, () => s.halo([1, 0.75, 0.45], 0.012, 1.6));
  s.dust(260, (z) => [(z() - 0.5) * 1.4, z() * 0.9, FAR + 0.1 + z() * 1], [1, 0.82, 0.5], 0.14, 0.0011);
  const tell = (u, v) => [u * UX, MID + v * UY];
  return {
    stage: s, chips,
    set(m, dt, fresh) {
      // La cible : la bouche de feu la plus proche du point à viser s'embrase.
      const [tx, ty] = tell(...m.target), last = m.last, good = last?.hit ? m.t - last.at : 9, [px, py] = tell(m.u, m.v), low = m.mode === 'perdu' ? 1 - 0.8 * ease(m.since / 0.5) : 1;
      PITS.forEach((p) => { const on = Math.hypot(p.x - tx, p.y - ty) < 0.06 && !m.won, want = (m.won ? 1.5 : on ? 1 : 0.08) + (last?.hit && Math.hypot(last.x * UX - p.x, MID + last.y * UY - p.y) < 0.06 ? 2.2 * Math.exp(-good * 4) : 0); p.glow += (want - p.glow) * (fresh ? 1 : 1 - Math.exp(-dt * 8)); const f = p.glow * low * (0.9 + 0.1 * Math.sin(m.t * 13 + p.x * 9)); p.c.level.value = 2.1 * f; p.h.level.value = 0.55 * f; p.l.intensity = 0.28 * f; });
      jewel.material.level.value = 0.4 + 1.1 * (m.got / m.need) + (m.won ? 2 : 0); jewel.rotation.y = m.t;
      const Z = FAR + 0.1;
      const P = rays[0].geometry.attributes.position, Q = rays[1].geometry.attributes.position; P.setXYZ(0, px - 0.006, -0.12, Z); P.setXYZ(1, px + 0.006, -0.12, Z); P.setXYZ(2, px * 0.5 - 0.02, 1.4, 0.1); P.setXYZ(3, px * 0.5 + 0.02, 1.4, 0.1); Q.setXYZ(0, -0.55, py - 0.006, Z); Q.setXYZ(1, -0.55, py + 0.006, Z); Q.setXYZ(2, 0.55, py - 0.006, Z); Q.setXYZ(3, 0.55, py + 0.006, Z); P.needsUpdate = Q.needsUpdate = true;
      rayM[0].opacity = m.won ? 0 : 0.2; rayM[1].opacity = 0; lines[0].position.set(px, 0.32, Z); lines[0].scale.set(m.fixed[0] ? 0.007 : 0.012, 0.95, 1); lines[1].position.set(0, py, Z); lines[1].scale.set(1.05, m.fixed[1] ? 0.007 : 0.012, 1); lineM.level.value = m.won ? 0 : 0.42; lines.forEach((l) => (l.visible = !m.won));
      spotL.position.set(px, py, Z + 0.06); spotL.intensity = m.won ? 0 : 0.13; hot.h.position.set(px, py, Z + 0.01); hot.level.value = m.won ? 0 : 0.5 + 0.5 * (m.fixed[0] + m.fixed[1]);
      const shot = m.shot, ago = shot ? m.t - shot.at : 9, fly = shot ? clamp(ago / m.o.fly, 0, 1) : 0, since = last ? m.t - last.at : 9, swing = shot ? Math.min(1, ago / 0.07) : clamp(1 - (since - 0.1) / 0.35, 0, 1) * (last ? 1 : 0), A = mix(1.05, -0.35, swing) + (shot ? 0.1 * Math.exp(-ago * 8) * Math.sin(ago * 60) : 0);
      spoon.rotation.x = A;
      const rest = [0, -0.088 + 0.108 * Math.cos(A) + 0.012 * Math.sin(A), 0.012 + 0.108 * Math.sin(A) + 0.014 * Math.cos(A) - 0.018];
      if (shot) { const [x, y] = tell(shot.u, shot.v); s.ball.position.set(mix(0, x, fly), mix(0.02, y, fly) + 0.15 * Math.sin(PI * fly), mix(0, Z, fly)); }
      else if (last && since < 0.3) { const [x, y] = tell(last.u, last.v); last.hit ? s.ball.position.set(x, y, Z - 0.5 * since) : s.ball.position.set(x, y - 3 * since * since, Z + 0.5 * since); }
      else if (m.won) s.ball.position.set(0, -1, FAR);
      else s.ball.position.set(...rest);
      chips.forEach((h, i) => { const u = since / 0.7, show = since < 0.7; h.level.value = show ? 0.9 * (1 - u) : 0; if (!show) return; const [x, y] = tell(last.u, last.v), b = i * 2.4; h.h.position.set(x + 0.16 * u * Math.cos(b) * (0.5 + (i % 3) * 0.3), y + 0.13 * u * Math.sin(b) - 0.2 * u * u, Z + 0.02 + 0.13 * u); });
      torch.forEach((t, i) => { const f = 0.85 + 0.15 * Math.sin(m.t * 12 + i * 4) * Math.sin(m.t * 7); t.l.intensity = 0.26 * f * low; t.h.level.value = 0.9 * f * low; }); sun.intensity = 3.4 * low;
      const quake = m.won ? 0.004 * Math.sin(m.t * 60) * ease(m.since / 0.3) : since < 0.4 && last?.hit ? 0.004 * Math.exp(-since * 9) * Math.sin(since * 70) : 0;
      s.look(0.07 + quake, 0.17 + quake, 0.47 - (m.won ? 0.1 * ease(m.since / 1.2) : 0), 0.0, 0.115, -0.8);
    },
  };
}
