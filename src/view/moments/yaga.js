// Sur le faîte de l'isba : elle marche à grands pas dans la forêt, et chaque patte qui se pose jette la bille de l'autre côté.
import * as THREE from 'three/webgpu';
import { Kit, cut, disc, lathe, slab, tube } from '../guts-parts.js';
import { frugal } from '../regime.js';
import { RADIUS, Stage, clamp, ease } from './stage.js';

const PI = Math.PI, LEN = 1.5, V = 0.34;
/** Le toit : rondins, bardeaux moussus, faîtière creusée, têtes de cheval sculptées, cheminée. */
function roof(r) {
  const k = new Kit(), S = 0.62;
  for (const e of [-1, 1]) for (let j = 0; j < 8; j++) for (let i = 0; i < 16; i++) { const d = 0.022 + j * 0.03, w = 0.05 + 0.012 * r(), a = new THREE.Shape(); a.moveTo(-w / 2, 0.02); a.lineTo(w / 2, 0.02); a.lineTo(w / 2, -0.016); a.quadraticCurveTo(0, -0.032 - 0.004 * r(), -w / 2, -0.016); a.lineTo(-w / 2, 0.02); const M = new THREE.Matrix4().makeTranslation(e * (d + 0.006), -RADIUS - 0.006 - d * 0.78 + 0.0045 * (8 - j) * 0.3, 0.2 - i * 0.05 - (j % 2) * 0.025 + 0.005 * r()).multiply(new THREE.Matrix4().makeRotationY(e * PI / 2)).multiply(new THREE.Matrix4().makeRotationX(-S - 0.1 - 0.06 * r())); k.add(`woody:${['#7a5b3c', '#8a6a48', '#6a5038', '#7d6a4a'][Math.floor(r() * 4)]}`, cut(a, 0.006, 0.0012), M); if (r() < 0.16) k.add('bark:#61713a', new THREE.SphereGeometry(0.012, 9, 6).scale(1.4, 0.5, 1.1), e * (d + 0.01), -RADIUS + 0.004 - d * 0.78, 0.2 - i * 0.05); }
  const ridge = new THREE.Shape(); ridge.moveTo(-0.024, -0.028); ridge.lineTo(0.024, -0.028); ridge.lineTo(0.0225, -0.0105); ridge.quadraticCurveTo(0, -0.0175, -0.0225, -0.0105); ridge.lineTo(-0.024, -0.028); k.add('woodz:#8b623c', cut(ridge, 0.8, 0.002), 0, 0, -0.56);
  for (let i = 0; i < 20; i++) for (const e of [-1, 1]) k.add('woodz:#a67a4e', disc(0.0036, 0.003, 10), e * 0.0245, -0.0175, 0.2 - i * 0.04, 0, 0, -e * PI / 2);
  const horse = new THREE.Shape(); horse.moveTo(-0.02, -0.02); horse.bezierCurveTo(-0.016, 0.03, 0.0, 0.05, 0.006, 0.075); horse.lineTo(0.01, 0.09); horse.lineTo(0.018, 0.078); horse.bezierCurveTo(0.04, 0.074, 0.055, 0.056, 0.064, 0.044); horse.lineTo(0.056, 0.032); horse.bezierCurveTo(0.044, 0.036, 0.034, 0.04, 0.03, 0.034); horse.bezierCurveTo(0.03, 0.014, 0.036, 0.0, 0.03, -0.02); horse.lineTo(-0.02, -0.02); k.add('woodz:#a06f42', cut(horse, 0.022, 0.003), 0.011, -0.01, -0.55, 0, PI / 2 + 0, 0); k.add('#120b06 .3', disc(0.004, 0.026, 12), -0.013, 0.05, -0.572, 0, 0, -PI / 2);
  for (const e of [-1, 1]) { k.add('woody:#8b623c', slab(0.018, 0.34, 0.02, 0.003), e * 0.115, -0.105, -0.545, 0, 0, e * 0.9); for (let i = 0; i < 8; i++) k.add('woody:#c09864', new THREE.ConeGeometry(0.007, 0.022, 4), e * (0.03 + 0.027 * i), -0.055 - 0.0215 * i, -0.545, PI, PI / 4); }
  for (let j = 0; j < 6; j++) for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * PI + (j % 2) * 0.39; k.add(['stone:#7c7468', 'stone:#8d8274', 'stone:#6b6358'][(i + j) % 3], slab(0.026, 0.02, 0.016, 0.005), 0.115 + 0.03 * Math.cos(a), -0.09 + 0.021 * j, -0.28 + 0.03 * Math.sin(a), 0, -a + PI / 2); }
  return k;
}
/** Une patte de poule géante : plumes, tarse écailleux, griffes. */
function leg() {
  const k = new Kit(), skin = '#c98f35 .5', P = [[0, 0.1, 0.02], [0, 0.03, -0.08], [0, -0.1, -0.02], [0, -0.26, 0.03]];
  // La cuisse : un fuseau couvert de plumes qui se chevauchent, du genou jusque sous le toit.
  const thigh = new THREE.CatmullRomCurve3([[0, 0.1, 0.0], [0, 0.075, 0.07], [0, 0.0, 0.15], [0, -0.12, 0.2]].map((p) => new THREE.Vector3(...p))), fat = (u) => 0.022 + 0.032 * Math.sin(PI * Math.min(1, 0.06 + 0.8 * u)) , plume = new THREE.Shape(); plume.moveTo(0, 0); plume.bezierCurveTo(0.011, 0.01, 0.009, 0.042, 0, 0.062); plume.bezierCurveTo(-0.009, 0.042, -0.011, 0.01, 0, 0);
  const core = new THREE.TubeGeometry(thigh, 20, 1, 14), cp = core.attributes.position; for (let i = 0; i <= 20; i++) { const at = thigh.getPointAt(i / 20), R = fat(i / 20) * 0.94; for (let j = 0; j <= 14; j++) { const n = i * 15 + j; cp.setXYZ(n, at.x + (cp.getX(n) - at.x) * R, at.y + (cp.getY(n) - at.y) * R, at.z + (cp.getZ(n) - at.z) * R); } } core.computeVertexNormals(); k.add('#4a2c18 .9', core); k.add('#6b3f20 .9', new THREE.SphereGeometry(0.03, 18, 12), 0, 0.1, 0);
  const T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0), feather = cut(plume, 0.0014, 0.0003);
  for (let i = 0; i < 17; i++) for (let j = 0; j < 13; j++) { const u = 1 - i / 17, a = ((j + (i % 2) * 0.5) / 13) * 2 * PI, at = thigh.getPointAt(u); thigh.getTangentAt(u, T).negate(); B.crossVectors(T, X).normalize(); N.copy(X).multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a)); const R = fat(u), up = T.clone().addScaledVector(N, 0.12 + 0.22 * ((i * 7 + j * 5) % 4) / 3).addScaledVector(X, 0.12 * Math.sin(i * 3 + j * 7)).normalize(), sd = new THREE.Vector3().crossVectors(up, N).normalize(), nn = new THREE.Vector3().crossVectors(sd, up); k.add(['#6d4a30 .85', '#8a6442 .85', '#4f3322 .85', '#a98a62 .85', '#2e2018 .85'][(i * 5 + j * 3) % 5], feather, new THREE.Matrix4().makeBasis(sd, up, nn).setPosition(at.addScaledVector(N, R))); }
  k.add(skin, tube(P, 0.022, 40, 14));
  for (let i = 0; i < 22; i++) { const u = i / 21, c = new THREE.CatmullRomCurve3(P.map((p) => new THREE.Vector3(...p))), q = c.getPointAt(0.18 + 0.8 * u), d = c.getTangentAt(0.18 + 0.8 * u); k.add(i % 2 ? '#dca747 .42' : '#b27a28 .45', new THREE.TorusGeometry(0.0205, 0.0044, 6, 18), new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d)).setPosition(q)); }
  for (const a of [-0.6, 0, 0.6, PI]) { const c = Math.cos(a), s = Math.sin(a), L = a === PI ? 0.06 : 0.12; k.add(skin, tube([[0, -0.255, 0.03], [s * L * 0.5, -0.25, 0.03 - c * L * 0.5], [s * L, -0.275, 0.03 - c * L]], 0.0125, 18, 10)); k.add('#221a12 .3', new THREE.ConeGeometry(0.0095, 0.05, 10), s * (L + 0.018), -0.286, 0.03 - c * (L + 0.018), -PI / 2 + 0.5, a, 0, 1); }
  return k;
}
function wood(r) {
  const k = new Kit(), blob = new THREE.IcosahedronGeometry(1, 1), leaf = new THREE.OctahedronGeometry(1, 0).scale(0.6, 1, 0.12);
  for (let i = 0; i < 17; i++) { const e = r() < 0.5 ? -1 : 1, x = e * (0.42 + 1.5 * r() ** 1.3), z = -r() * LEN, R = 0.018 + 0.016 * r(), lean = 0.08 * (r() - 0.5), P = Array.from({ length: 6 }, (_, j) => [x + lean * j + 0.014 * Math.sin(j * 2 + i), -0.75 + 0.45 * j, z + 0.012 * Math.cos(j + i)]), birch = r() < 0.6; k.add(birch ? '#d9d4c6 .7' : 'bark:#5b4836', tube(P, R, 22, 9)); if (birch) for (let j = 0; j < 20; j++) { const h = -0.7 + 2 * r(), u = (h + 0.75) / 0.45, n = Math.min(4, Math.floor(u)), f = u - n, a = r() * 6.28; k.add('#1d1814 .8', slab(0.012 + 0.016 * r(), 0.004 + 0.004 * r(), 0.004, 0.0012), P[n][0] + (P[n + 1][0] - P[n][0]) * f + (R + 0.0002) * Math.sin(a), h, P[n][2] + (R + 0.0002) * Math.cos(a), 0, a); }
    for (let j = 0; j < 5; j++) { const h = 0.3 + 1.1 * r(), a = r() * 6.28, L = 0.16 + 0.24 * r(); k.add(birch ? '#a39c8c .7' : 'bark:#4b3b2c', tube([[x + lean * 2.5, h, z], [x + L * 0.5 * Math.cos(a), h + 0.07, z + L * 0.5 * Math.sin(a)], [x + L * Math.cos(a), h + 0.06, z + L * Math.sin(a)]], 0.005, 8, 5)); for (let q = 0; q < (frugal ? 14 : 46); q++) { const f = 0.25 + 0.85 * r(), R = 0.035 + 0.075 * f; k.add(['#6b6a2c .8', '#8a6a24 .8', '#4e5a2a .8', '#9a5a20 .8', '#a8762a .8'][(q + j) % 5], leaf, x + L * f * Math.cos(a) + R * (r() - 0.5) * 1.6, h + 0.06 + R * (r() - 0.5) * 1.5, z + L * f * Math.sin(a) + R * (r() - 0.5) * 1.6, r() * 6, r() * 6, r() * 6, 0.007 + 0.006 * r()); } } }
  for (let i = 0; i < 30; i++) { const e = r() < 0.5 ? -1 : 1; k.add(['bark:#4b5a2c', 'bark:#3a4826', 'bark:#5f5a2c'][i % 3], blob, e * (0.3 + 1.6 * r()), -0.74, -r() * LEN, 0, r() * 3, 0, 0.05 + 0.1 * r()); } k.add('sand:#4a3f2a', new THREE.PlaneGeometry(5, LEN).rotateX(-PI / 2), 0, -0.76, -LEN / 2);
  return k;
}
export default function () {
  const s = new Stage({ sky: 0.14, far: 9, env: 0.75, back: 0x27343c, fov: 52, wide: 0.44 }), { r } = s;
  s.fog(0x2f3f47, 0.9, 4.6);
  const hut = new THREE.Group(); s.scene.add(hut); s.put(roof(r), hut); const L = leg().merged(), legs = [-1, 1].map((e) => { const g = s.put(L); g.scale.setScalar(1.15); return { g, e }; });
  const trees = [wood(r).merged(), wood(r).merged()], strip = Array.from({ length: 5 }, (_, i) => s.put(trees[i % 2], s.scene, { cast: false }));
  // Les lanternes de crâne, plantées au bord du chemin.
  const sk = new Kit(); { const g = new THREE.SphereGeometry(0.045, 26, 18), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)]; const low = clamp(-y / 0.045, 0, 1); x *= 1 - 0.38 * low; for (const e of [-1, 1]) if (z > 0) z -= 0.022 * Math.exp(-((Math.hypot(x - e * 0.0165, y) / 0.0105) ** 4)); p.setXYZ(i, x, y * (y < 0 ? 1.2 : 1), z); } g.computeVertexNormals(); sk.add('plaster:#d6cbae', g, 0, 0.02, 0); for (let i = -3; i <= 3; i++) sk.add('#d6cbae .5', slab(0.0055, 0.01, 0.005, 0.0015), i * 0.006, -0.032, 0.027 - 0.0012 * i * i); sk.add('bark:#5b4836', tube([[0, -0.03, 0], [0.01, -0.4, 0], [0, -0.8, 0]], 0.011, 14, 8)); } const SK = sk.merged(), posts = Array.from({ length: 6 }, (_, i) => { const g = new THREE.Group(); s.put(SK, g); s.scene.add(g); const e = [-1, 1].map((q) => { const h = s.halo([1, 0.42, 0.1], 0.05, 1.8, g); h.h.position.set(q * 0.0165, 0.02, 0.034); h.level.value = 1.8; return h; }), a = s.halo([1, 0.45, 0.14], 0.32, 2.4, g); a.h.position.set(0, 0.02, 0.03); a.level.value = 0.3; return { g, i, e }; }), fire = [0, 1].map(() => s.point(0xff7a2c, 1.3, 1.4));
  const smoke = Array.from({ length: 9 }, () => s.halo([0.5, 0.55, 0.6], 0.1, 1.5)), moon = s.spot(0xb9d0ff, { at: [-0.5, 1.5, 0.3], to: [0, 0, -0.35], power: 4, angle: 0.62, far: 4, decay: 0.4 }); s.ambient(0x8fa8c4, 0x54462e, 1.15); const warm = s.point(0xffb26a, 0.9, 1.4);
  const disk = s.mesh(new THREE.CircleGeometry(0.34, 50), s.lit(0xdfe6e0, 0.85)); disk.material.fog = false; const mh = s.halo([0.7, 0.8, 0.95], 1.9, 2.2);
  let d = 0, pace = 1;
  return {
    stage: s,
    set(m, dt, fresh) {
      if (fresh) d = 0; pace += ((m.live && !m.inside ? 0.8 : 1) - pace) * (1 - Math.exp(-dt * 3)); d += V * dt * pace;
      // Le pas suit la rafale des règles : l'image et la poussée tombent ensemble.
      const u = m.t * 1.5 + m.phase, n = Math.floor(u), f = u - n, side = n % 2 ? 1 : -1, hit = Math.exp(-f * 6), z = -d, over = m.mode === 'perdu' ? ease(m.since / 0.8) : 0;
      const bob = -0.022 * hit + 0.012 * Math.sin(PI * f), roll = -side * 0.1 * Math.sin(PI * clamp(f * 1.2, 0, 1)) * (1 - 0.2 * hit);
      hut.position.set(0, bob, z); hut.rotation.set(0.02 * Math.sin(u * PI), 0, roll);
      const x = m.x * 0.021, slope = Math.sign(m.x || 1); s.ball.position.set(x + slope * 0.16 * over, 0.28 * (Math.abs(x) * 30) ** 2 * 0.004 - 0.16 * over + 0.02 * Math.sin(PI * over), 0.0).applyAxisAngle(new THREE.Vector3(0, 0, 1), roll).add(hut.position);
      legs.forEach((l) => { const on = l.e === side, up = on ? 1 - ease(f * 3.2) : Math.sin(PI * clamp((f - 0.15) / 0.95, 0, 1)); l.g.position.set(l.e * 0.265, -0.235 + 0.2 * up + bob * 0.4, z - 0.24 - 0.14 * (on ? 1 - f : f)); l.g.rotation.x = 0.35 * up - 0.1; l.g.rotation.z = -l.e * 0.06; });
      const k = Math.floor((d - 0.6) / LEN); strip.forEach((q, i) => { q.position.z = -(k + ((((i - k) % 5) + 5) % 5)) * LEN; });
      const span = 6 * 0.7; posts.forEach((p) => { const b = p.i * 0.7 + 0.4; p.g.position.set((p.i % 2 ? 1 : -1) * 0.44, 0.02, -(b + Math.ceil((d - 0.3 - b) / span) * span)); p.g.rotation.y = (p.i % 2 ? -1 : 1) * 0.5; });
      const near = posts.slice().sort((a, b) => b.g.position.z - a.g.position.z); fire.forEach((l, i) => { l.position.copy(near[i].g.position).add(new THREE.Vector3(near[i].g.position.x > 0 ? -0.06 : 0.06, 0.03, 0.06)); l.intensity = 0.36 * (0.9 + 0.1 * Math.sin(m.t * 13 + i)); });
      smoke.forEach((h, i) => { const q = (m.t * 0.35 + i / 9) % 1; h.h.position.set(0.115 + 0.05 * Math.sin(i + q * 4), 0.04 + 0.34 * q, z - 0.28 + 0.3 * q); h.h.scale.setScalar(0.05 + 0.18 * q); h.level.value = 0.09 * (1 - q) * Math.min(1, q * 6); });
      moon.position.set(-0.5, 1.5, z + 0.3); moon.target.position.set(0, 0, z - 0.35); disk.position.set(-1.1, 2.1, z - 6.5); mh.h.position.set(-1.1, 2.1, z - 6.4); mh.level.value = 0.34; warm.position.set(0.08, 0.18, z + 0.16); warm.intensity = 0.1;
      const won = m.won ? ease(m.since / 1) : 0; s.look(0.05, 0.155 + bob * 0.4, z + 0.36 - 0.08 * won, 0, 0.05, z - 0.5, roll * 0.3);
    },
  };
}
