// Dans le ciel peint : chaque étoile est un tourbillon de pâte épaisse. La bille tourne autour de l'une, et se jette vers la suivante.
import * as THREE from 'three/webgpu';
import { disc, pose } from '../guts-parts.js';
import { frugal } from '../regime.js';
import { Stage, clamp, ease } from './stage.js';

const K = 0.19, PI = Math.PI; // (m) pour une unité des règles
const BLUES = ['#10265e', '#1b3f8c', '#2c5fae', '#4d86c4', '#86b3cf', '#123a52', '#2b7188', '#0c1a45'], GOLD = ['#f3cf4a', '#e9b32c', '#f7e59a', '#d8921f', '#f4efcf', '#a9bd6a'];
/** Une touche de pâte : bombée, effilée, creusée par les poils. */
function dab() {
  const g = new THREE.SphereGeometry(1, frugal ? 8 : 11, frugal ? 3 : 4, 0, 2 * PI, 0, PI / 2).rotateX(PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)]; p.setXYZ(i, x, y * (1 - 0.35 * Math.max(0, x)), z * (0.7 + 0.3 * Math.cos(y * 11)) * (1 + 0.35 * x)); }
  g.computeVertexNormals();
  return g;
}
export default function () {
  const s = new Stage({ sky: 0.35, far: 8, env: 0.7, back: 0x0a1436, fov: 46, wide: 0.5 }), { r } = s, stroke = dab(), paint = new THREE.MeshPhysicalNodeMaterial({ roughness: 0.42, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.3 });
  const c = new THREE.Color();
  const strokes = (n, place) => { const q = new THREE.InstancedMesh(stroke, paint, n), M = new THREE.Matrix4(); for (let i = 0; i < n; i++) { const [x, y, z, a, long, wide, hue, lift = 0.35] = place(i); M.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, a)), new THREE.Vector3(long, wide, wide * lift)); q.setMatrixAt(i, M); c.set(hue); const k = 0.82 + 0.36 * r(); q.setColorAt(i, c.multiplyScalar(k)); } Object.assign(q, { frustumCulled: false, receiveShadow: true, castShadow: !frugal }); return q; };
  const pick = (l) => l[Math.floor(r() * l.length)];
  // Le fond : deux grands courants qui s'enroulent, peints dans leur sens.
  const eddies = [[0.1, 0.16, 1], [0.62, -0.12, -1], [1.05, 0.17, 1], [-0.3, -0.16, -1], [1.5, -0.1, 1]];
  const flow = (x, y) => { let u = 0.5, v = 0.12 * Math.sin(x * 7); for (const [a, b, w] of eddies) { const dx = x - a, dy = y - b, q = Math.exp(-(dx * dx + dy * dy) * 22) * 7 * w; u -= dy * q * 1.6; v += dx * q * 1.6; } return Math.atan2(v, u); };
  const N = frugal ? 2600 : 8000;
  s.scene.add(strokes(frugal ? 700 : 2000, () => { const x = -1 + 3.4 * r(), y = -0.75 + 1.5 * r(); return [x, y, -0.126, flow(x, y), 0.05, 0.015, pick(['#1b3f8c', '#245099', '#163679', '#2c5fae']), 0.25]; }));
  s.scene.add(strokes(N, (i) => { const x = -1 + 3.4 * r(), y = -0.75 + 1.5 * r(), a = flow(x, y), d = Math.min(...eddies.map(([p, q]) => Math.hypot(x - p, y - q))), ring = Math.sin(d * 62); return [x, y, -0.1 - 0.03 * r() + 0.000001 * i, a + 0.14 * (r() - 0.5), 0.022 + 0.018 * r(), 0.0052 + 0.0032 * r(), ring > 0.72 && r() < 0.6 ? pick(['#9cc3d2', '#c9d9c0', '#e4dfa0']) : BLUES[clamp(Math.floor((0.5 + 0.5 * ring) * 5 + 2.4 * r() - 0.4), 0, 7)], 0.5]; }));
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(4, 2), new THREE.MeshStandardNodeMaterial({ color: 0x12306e, roughness: 0.8 }));
  wall.position.set(0.7, 0, -0.13); s.scene.add(wall);
  // Les étoiles : des couronnes de touches, chacune à sa vitesse, autour d'un cœur qui brûle.
  const core = disc(0.019, 0.007, 30).rotateX(PI / 2), hearts = [];
  for (let n = 0; n < 7; n++) {
    const g = new THREE.Group(), rings = [[0.027, 11, 0.0125, 0.0052, GOLD], [0.04, 15, 0.0135, 0.0056, ['#f4e7a4', '#f3cf4a', '#e9b32c', '#f7efd0']], [0.054, 19, 0.0145, 0.005, ['#e9d27a', '#b9cf9c', '#f2e6ac', '#8fbcc4']], [0.083, 27, 0.016, 0.0046, ['#8fb9cc', '#5f97c4', '#c6d8c4', '#3f74b4']], [0.097, 31, 0.0165, 0.0044, ['#3f74b4', '#5f97c4', '#2b5aa4']]].map(([R, k, long, wide, hues], j) => { const q = strokes(k, (i) => { const a = (i / k) * 2 * PI + 0.16 * r(), Q = R + 0.006 * (r() - 0.5); return [Q * Math.cos(a), Q * Math.sin(a), 0.003 * r(), a + PI / 2 + 0.1 + 0.16 * r(), long * (0.75 + 0.5 * r()), wide * (0.85 + 0.4 * r()), pick(hues), 0.55]; }); q.position.z = -0.014 - 0.007 * j; g.add(q); return q; });
    const lit = s.lit(0xffd75a, 1.6), heart = s.mesh(core, lit, g, { castShadow: false });
    heart.position.z = -0.014;
    const h = s.halo([1, 0.8, 0.35], 0.3, 2.6, g); h.h.position.z = 0.006;
    s.scene.add(g);
    hearts.push({ g, rings, lit, h, spin: 0, glow: 0 });
  }
  // La lune, au bout.
  const moon = new THREE.Group();
  const arc = new THREE.Shape(); arc.absarc(0, 0, 0.05, 0.9, 2 * PI - 0.9, false); arc.absarc(0.03, 0, 0.042, 2 * PI - 1.25, 1.25, true);
  const horn = new THREE.ExtrudeGeometry(arc, { depth: 0.008, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 3, curveSegments: 30 }), moonLit = s.lit(0xffc94a, 1.2);
  s.mesh(horn, moonLit, moon); moon.rotation.z = PI + 0.5;
  for (let j = 0; j < 5; j++) moon.add(strokes(22 + 7 * j, (i) => { const a = (i / (22 + 7 * j)) * 2 * PI, R = 0.072 + 0.017 * j; const Q = R + 0.006 * (r() - 0.5); return [Q * Math.cos(a), Q * Math.sin(a), -0.012 - 0.004 * j, a + PI / 2 + 0.1 + 0.12 * r(), 0.0125 + 0.008 * r(), 0.0056 + 0.002 * r(), pick([['#f7e59a', '#f3cf4a'], ['#f0dc8c', '#e9b32c'], ['#dfe0a8', '#c6d8b4'], ['#a8c8c4', '#8fb9cc'], ['#5f97c4', '#4d86c4']][j]), 0.5]; }));
  s.scene.add(moon);
  const key = s.spot(0xfff0d0, { power: 2.1, angle: 0.75, far: 3, decay: 0.6 }), fill = s.ambient(0x9fb8ff, 0x24305c, 1.0), warm = s.point(0xffc860, 1, 1.3);
  void fill;
  let cx = 0, cy = 0;
  return {
    stage: s,
    set(m, dt, fresh) {
      const x = m.x * K, y = m.y * K, next = m.stars[Math.min(m.at + 1, m.need)], star = m.stars[m.at], bad = m.t - m.badAt;
      s.ball.position.set(x, y, 0.004 + (m.fly ? 0.02 * Math.sin(PI * clamp((m.t - m.fly.at) / 0.6, 0, 1)) : 0));
      // L'œil se tient un peu en arrière, et montre l'étoile à atteindre.
      const gx = star.x * K * 0.72 + next.x * K * 0.28, gy = (star.y * 0.7 + next.y * 0.3) * K;
      if (fresh) (cx = gx), (cy = gy);
      cx += (gx - cx) * (1 - Math.exp(-dt * 3.2)); cy += (gy - cy) * (1 - Math.exp(-dt * 3.2));
      hearts.forEach((q, i) => {
        const p = m.stars[i];
        q.g.visible = !!p && i < m.need;
        if (!q.g.visible) return;
        q.g.position.set(p.x * K, p.y * K, 0);
        const on = i === m.at && !m.fly, past = i < m.at, want = on ? 1 : past ? 0.55 : i === m.at + 1 ? 0.7 : 0.3;
        q.glow += (want - q.glow) * (1 - Math.exp(-dt * 6));
        q.spin += dt * (0.25 + 1.5 * (on ? 1 : 0)) * (on ? m.way : i % 2 ? 1 : -1);
        q.rings.forEach((g, j) => { g.rotation.z = q.spin * (1.5 - 0.22 * j); });
        q.lit.level.value = 0.7 + 2.2 * q.glow; q.h.level.value = 0.5 * q.glow + 0.5 * Math.exp(-(m.t - m.goodAt) * 4) * on;
      });
      const e = m.stars[m.need]; moon.position.set(e.x * K, e.y * K, -0.004); moonLit.level.value = 1.1 + (m.won ? 2.2 * ease(m.since / 0.4) : 0.25 * Math.sin(m.t * 2));
      const dark = m.mode === 'perdu' ? 1 - 0.75 * ease(m.since / 0.5) : 1;
      key.position.set(cx - 0.55, cy + 0.42, 0.5); key.target.position.set(cx + 0.1, cy, -0.1); key.intensity = 2.3 * dark;
      warm.position.set(x, y, 0.06); warm.intensity = 0.02;
      const shake = bad < 0.5 ? 0.004 * Math.exp(-bad * 7) * Math.sin(bad * 50) : 0, close = m.won ? 0.1 * ease(m.since / 1.2) : 0;
      s.look(cx - 0.03 + shake, cy - 0.11, 0.47 - close, cx + 0.07, cy + 0.01, -0.04, 0.03 * Math.sin(m.t * 0.5));
    },
  };
}
