// Dans l'orgue d'Erik : deux grands tuyaux chantent, la bille leur répond. Derrière, les jalousies s'ouvrent sur la salle.
import * as THREE from 'three/webgpu';
import { Kit, cut, disc, lathe, plate, pose, slab, tube } from '../guts-parts.js';
import { Stage, clamp, ease } from './stage.js';

const PI = Math.PI, X = 0.105;
/** Un tuyau de montre : pied conique, bouche à écusson, corps d'étain. */
function pipe(k, x, y, z, R, H, hue = '#c9c5ba .26 1', gilt = true) {
  const foot = R * 3.4, mouth = R * 1.5, n = R > 0.02 ? 48 : 20;
  k.add(hue, lathe([[R * 0.3, 0], [R * 0.34, foot * 0.05], [R * 0.98, foot * 0.97], [R, foot]], n), x, y, z);
  k.add(hue, lathe([[R, foot], [R * 1.02, foot + 0.002], [R, foot + 0.004], [R, H - 0.004], [R * 1.025, H - 0.003], [R * 1.025, H], [R * 0.95, H], [R * 0.94, H - R * 2]], n), x, y, z);
  const lip = new THREE.Shape(); lip.moveTo(-R * 0.74, 0); lip.lineTo(R * 0.74, 0); lip.quadraticCurveTo(R * 0.7, mouth * 1.1, 0, mouth * 1.9); lip.quadraticCurveTo(-R * 0.7, mouth * 1.1, -R * 0.74, 0);
  const low = new THREE.Shape(); low.moveTo(-R * 0.72, 0); low.lineTo(R * 0.72, 0); low.quadraticCurveTo(R * 0.55, -R * 0.55, 0, -R * 1.05); low.quadraticCurveTo(-R * 0.55, -R * 0.55, -R * 0.72, 0);
  k.add('#050403 .9', slab(R * 1.46, mouth * 0.62, R * 0.5, 0.0004), x, y + foot + mouth * 0.28, z + R * 0.74);
  k.add(gilt ? 'gilt:#e2ae4c' : hue, cut(lip, R * 0.09, R * 0.02), x, y + foot + mouth * 0.56, z + R * 0.93, -0.05);
  if (gilt) k.add('gilt:#e2ae4c', cut(low, R * 0.09, R * 0.02), x, y + foot - 0.001, z + R * 0.9, 0.13);
  for (const e of [-1, 1]) k.add(hue, slab(R * 0.1, mouth * 0.9, R * 0.5, 0.0005), x + e * R * 0.78, y + foot + mouth * 0.34, z + R * 0.86);
}
const flame = (() => { const g = lathe([[0, 0], [0.0016, 0.0012], [0.0026, 0.004], [0.0021, 0.0085], [0.0008, 0.0135], [0, 0.0155]], 12); return g; })();

export default function () {
  const s = new Stage({ sky: 0.1, far: 5, env: 0.8, back: 0x040202, wide: 0.36 }), k = new Kit();
  // Le sommier : chêne, cuir, filets dorés ; et le buffet sculpté.
  k.add('woodx:#4b2c19', slab(0.9, 0.05, 0.34, 0.006), 0, -0.0385 - 0.0, -0.05);
  k.add('woodx:#5d3820', slab(0.92, 0.012, 0.012, 0.003), 0, -0.018, 0.122);
  k.add('gilt:#e2ae4c', slab(0.92, 0.003, 0.003, 0.001), 0, -0.027, 0.1215);
  for (let i = -11; i <= 11; i++) k.add('gilt:#e2ae4c', new THREE.SphereGeometry(0.0042, 12, 8), i * 0.036, -0.041, 0.121);
  for (const [z, n, R, H, span] of [[-0.19, 19, 0.0135, 0.34, 0.036], [-0.25, 17, 0.0185, 0.52, 0.045]]) for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) / ((n - 1) / 2), a = Math.abs(u); if (a < 0.24) continue; pipe(k, u * span * (n - 1) / 2, -0.014, z, R * (0.55 + 0.5 * a), H * (0.34 + 0.72 * a), i % 2 ? '#bdb8ac .3 1' : '#c6b894 .3 1', false); }
  const arch = new THREE.Shape(); arch.moveTo(-0.5, -0.06); arch.lineTo(0.5, -0.06); arch.lineTo(0.5, 0.6); arch.lineTo(-0.5, 0.6); arch.lineTo(-0.5, -0.06);
  const gap = new THREE.Path(); gap.moveTo(-0.1, 0); gap.lineTo(0.1, 0); gap.lineTo(0.1, 0.2); gap.absarc(0, 0.2, 0.1, 0, PI); gap.lineTo(-0.1, 0); arch.holes.push(gap);
  k.add('woody:#3c2214', cut(arch, 0.02, 0.003), 0, 0, -0.31);
  k.add('gilt:#e2ae4c', tube([[-0.104, 0.0, 0], [-0.104, 0.1, 0], [-0.104, 0.2, 0], ...Array.from({ length: 9 }, (_, i) => [-0.104 * Math.cos(((i + 1) / 10) * PI), 0.2 + 0.104 * Math.sin(((i + 1) / 10) * PI), 0]), [0.104, 0.2, 0], [0.104, 0.1, 0], [0.104, 0, 0]], 0.005, 70, 10), 0, 0, -0.284);
  for (const e of [-1, 1]) for (let j = 0; j < 3; j++) { const c = [e * (0.07 + 0.03 * j), 0.325 + 0.018 * j]; k.add('gilt:#e2ae4c', tube(Array.from({ length: 22 }, (_, i) => { const a = i * 0.42, q = 0.028 * Math.exp(-i * 0.09); return [c[0] + e * q * Math.cos(a), c[1] + q * Math.sin(a), 0]; }), 0.0032, 50, 7), 0, 0, -0.283); }
  // La clef de voûte : un visage de lyre.
  k.add('gilt:#e2ae4c', tube([[-0.016, 0.318, 0], [-0.03, 0.345, 0], [-0.018, 0.372, 0], [-0.026, 0.392, 0]], 0.0034, 24, 8), 0, 0, -0.28); k.add('gilt:#e2ae4c', tube([[0.016, 0.318, 0], [0.03, 0.345, 0], [0.018, 0.372, 0], [0.026, 0.392, 0]], 0.0034, 24, 8), 0, 0, -0.28);
  for (let i = -2; i <= 2; i++) k.add('brass', disc(0.0008, 0.05, 6), i * 0.006, 0.322, -0.28);
  // Chandeliers à trois branches.
  const wicks = [];
  for (const e of [-1, 1]) {
    const x = e * 0.235, z = 0.03;
    k.add('#b98a3c .24 1', lathe([[0.03, 0], [0.031, 0.004], [0.02, 0.009], [0.007, 0.014], [0.0055, 0.03], [0.009, 0.036], [0.0055, 0.042], [0.0045, 0.07], [0.0085, 0.076], [0.0045, 0.082], [0.004, 0.1]], 28), x, -0.014, z);
    for (const a of [-1, 0, 1]) {
      const [cx, cy, cz] = [x + a * 0.034, 0.088 + (a ? 0 : 0.016), z + (a ? 0 : 0)];
      if (a) k.add('#b98a3c .24 1', tube([[x, 0.05, z], [x + a * 0.017, 0.04, z], [cx, 0.058, cz], [cx, cy - 0.006, cz]], 0.0022, 18, 8));
      k.add('#b98a3c .24 1', lathe([[0.002, -0.006], [0.0085, -0.002], [0.0095, 0], [0.006, 0.0005], [0.0055, 0.008], [0.0048, 0.008]], 18), cx, cy, cz);
      const H = 0.03 + 0.012 * s.r();
      k.add('#e4d7b4 .5', lathe([[0.0046, 0], [0.0044, H - 0.003], [0.0036, H], [0.0014, H - 0.0016], [0, H - 0.0016]], 16), cx, cy + 0.004, cz);
      for (let i = 0; i < 3; i++) { const q = s.r() * 6.28; k.add('#e4d7b4 .5', tube([[cx + 0.0044 * Math.cos(q), cy + H + 0.002, cz + 0.0044 * Math.sin(q)], [cx + 0.0052 * Math.cos(q), cy + H * 0.7, cz + 0.0052 * Math.sin(q)], [cx + 0.005 * Math.cos(q), cy + H * (0.3 + 0.3 * s.r()), cz + 0.005 * Math.sin(q)]], 0.0011, 8, 6)); }
      wicks.push([cx, cy + H + 0.004, cz]);
    }
  }
  s.put(k);
  // Les deux voix.
  const voices = [-1, 1].map((e) => { const q = new Kit(), R = e < 0 ? 0.041 : 0.034; pipe(q, 0, 0, 0, R, e < 0 ? 0.66 : 0.54); const g = s.put(q); g.position.set(e * X, -0.0135, -0.075); const h = s.halo([1, 0.72, 0.36], 0.15, 2.2); h.h.position.set(e * X, R * 3.4 + R * 0.4 - 0.0135, -0.075 + R + 0.004); const l = s.point(0xffb05a, 0.6); l.position.set(e * X * 0.98, R * 3.4, -0.075 + R + 0.035); return { g, h, l, e }; });
  // Les soupapes : cuir rouge sur laiton, sous chaque tuyau.
  const pads = [-1, 1].map((e) => { const q = new Kit(); q.add('cloth:#6d1a18', slab(0.05, 0.005, 0.03, 0.0022), 0, 0, 0); q.add('brass', slab(0.052, 0.0016, 0.032, 0.0006), 0, -0.0032, 0); const g = s.put(q); g.position.set(e * 0.062, -0.0108, 0.012); return g; });
  // Le demi-masque, posé au fond, et les jalousies.
  const mask = (() => { const g = new THREE.SphereGeometry(0.05, 60, 44, 0, PI, 0.12, PI - 0.5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let [x, y, z] = [p.getX(i) * 0.74, p.getY(i) * 1.02, p.getZ(i) * 0.62]; z += 0.017 * Math.exp(-((x / 0.0075) ** 2)) * ease((0.016 - y) / 0.02) * ease((y + 0.019) / 0.01); z -= 0.0085 * Math.exp(-(((x - 0.0155) / 0.009) ** 2 + ((y - 0.009) / 0.0062) ** 2)); z += 0.005 * Math.exp(-(((y - 0.019) / 0.006) ** 2 + ((x - 0.015) / 0.014) ** 2)); z -= 0.004 * Math.exp(-(((x - 0.022) / 0.01) ** 2 + ((y + 0.018) / 0.012) ** 2)); p.setXYZ(i, x, y, z); } g.computeVertexNormals(); const idx = [], at = g.index.array; for (let i = 0; i < at.length; i += 3) { const c = [at[i], at[i + 1], at[i + 2]], x = c.reduce((a, j) => a + p.getX(j), 0) / 3, y = c.reduce((a, j) => a + p.getY(j), 0) / 3; if (x < -0.004 + 0.35 * Math.max(0, y - 0.006) * -1 || y < -0.03 + 0.5 * Math.max(0, 0.01 - x) || Math.hypot((x - 0.0155) / 0.0088, (y - 0.0085) / 0.0052) < 1) continue; idx.push(...c); } g.setIndex(idx); return g; })();
  const white = new THREE.MeshStandardNodeMaterial({ color: 0xd9d2c3, roughness: 0.34, side: THREE.DoubleSide });
  const face = s.mesh(mask, white, s.scene, { castShadow: true });
  face.scale.setScalar(1.15); face.position.set(0, 0.05, -0.2); face.rotation.set(-0.16, 0, 0);
  const stand = new Kit(); stand.add('brass', lathe([[0.02, 0], [0.021, 0.003], [0.006, 0.007], [0.003, 0.012], [0.0028, 0.04]], 20), 0, -0.014, -0.212); s.put(stand);
  const slats = Array.from({ length: 9 }, (_, i) => { const q = new Kit(); q.add('woody:#4b2c19', slab(0.0262, 0.34, 0.003, 0.0012)); const g = s.put(q); g.position.set(-0.1 + 0.025 * i, 0.15, -0.325); return g; });
  const hall = s.mesh(new THREE.PlaneGeometry(0.5, 0.6), s.lit(0xffb45e, 1)); hall.position.set(0, 0.16, -0.6);
  const fires = wicks.map((p) => { const f = s.mesh(flame, s.lit(0xffb050, 9)); f.position.set(...p); const h = s.halo([1, 0.58, 0.22], 0.075, 2.6); h.h.position.set(p[0], p[1] + 0.006, p[2]); return { f, h, at: s.r() * 9 }; });
  const lights = [-1, 1].map((e) => { const l = s.point(0xffa04c, 1.6, 1.5); l.position.set(e * 0.215, 0.16, 0.07); return l; }), key = s.spot(0xffc890, { at: [0.12, 0.42, 0.46], to: [0, 0.05, -0.1], power: 1.1, angle: 0.55, far: 2.2 }), back = s.point(0xffb060, 1.4, 1.2);
  back.position.set(0, 0.16, -0.38);
  s.dust(150, (r) => [(r() - 0.5) * 0.7, r() * 0.35, -0.25 + r() * 0.45], [1, 0.8, 0.5], 0.1);
  let open = 0;
  return {
    stage: s,
    set(m, dt, fresh) {
      if (fresh) open = 0;
      const want = m.won ? 1 : (0.3 * m.got) / m.need + 0.04;
      open += (want - open) * (1 - Math.exp(-dt * (m.won ? 9 : 4)));
      let bx = 0, by = 0;
      voices.forEach((v, i) => {
        const sung = m.t - m.lit[i], mine = m.t - m.mine[i], n = Math.min(sung, mine), a = Math.exp(-n * 5.5) * (n < 9 ? 1 : 0);
        v.g.position.x = v.e * X + 0.0011 * a * Math.sin(m.t * 170); v.g.scale.y = 1 + 0.006 * a * Math.sin(m.t * 90);
        v.h.level.value = 0.05 + 2.6 * a; v.l.intensity = 0.13 * a;
        pads[i].position.y = -0.0108 + 0.0045 * ease(a * 1.6); pads[i].rotation.z = -v.e * 0.09 * a;
        if (mine < 0.3) (bx += v.e * 0.056 * Math.sin(PI * Math.min(1, mine / 0.28))), (by += 0.012 * Math.sin(PI * Math.min(1, mine / 0.28)));
      });
      const bad = m.t - m.badAt;
      s.ball.position.set(bx + (bad < 0.5 ? 0.004 * Math.sin(bad * 70) * Math.exp(-bad * 7) : 0), by, 0.03);
      slats.forEach((q, i) => { q.rotation.y = (i % 2 ? 1 : -1) * 1.56 * open; });
      hall.material.level.value = 0.25 + 2.4 * open; back.intensity = 0.05 + 0.6 * open;
      const low = m.mode === 'perdu' ? 1 - 0.94 * ease(m.since / 0.35) : 1;
      for (const q of fires) { const f = 0.84 + 0.1 * Math.sin(m.t * 9 + q.at) + 0.06 * Math.sin(m.t * 23 + 2 * q.at); q.f.scale.set(1, f * low + 0.001, 1); q.f.rotation.z = 0.09 * Math.sin(m.t * 3 + q.at); q.f.material.level.value = 9 * low; q.h.level.value = 1.1 * f * low; }
      lights.forEach((l, i) => { l.intensity = 0.13 * low * (0.93 + 0.07 * Math.sin(m.t * 11 + 3 * i)); });
      key.intensity = 0.55 * low;
      face.rotation.y = 0.06 * Math.sin(m.t * 0.7) + 0.5 * (m.mode === 'perdu' ? ease(m.since / 0.5) : 0);
      const lean = clamp(m.t / 3, 0, 1);
      s.look(0.006 * Math.sin(m.t * 0.6), 0.075, 0.43 - 0.03 * ease(lean) - (m.won ? 0.12 * ease(m.since / 1.2) : 0), 0, 0.078, -0.1);
    },
  };
}
