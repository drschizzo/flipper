// Les figures de la féerie : étoiles à visage qui trottent, et le géant des neiges, de coton et de carton.
import * as THREE from 'three/webgpu';
import { AXIS } from '../../kit/cabinet.js';
import { hoop, standing, tube, turned } from '../../view/geo.js';

const ball = (x, y, z, r, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 20, 14).scale(sx, sy, sz).translate(x, y, z);
/** Étoile à visage, montée sur deux jambes de danseuse. */
function prey(s, g, i) {
  const gold = s.mat([[0.9, 0.62, 0.24], [0.85, 0.45, 0.5], [0.45, 0.75, 0.7]][i % 3], { metal: true, rough: 0.3 }), cream = s.mat('#f5e8ca', { rough: 0.45 }), ink = s.mat('#1d1711', { rough: 0.3 }), rose = s.mat('#c9536c', { rough: 0.4 });
  const body = s.group(new THREE.Vector3(0, 0.0185, 0), g), pts = (r) => Array.from({ length: 10 }, (_, j) => { const a = Math.PI / 2 + (j * Math.PI) / 5, q = j % 2 ? r * 0.52 : r; return [AXIS + q * Math.cos(a), q * Math.sin(a)]; });
  s.add(standing(pts(0.0145), 0.0014, 0.0028, { bevel: 0.0007 }), gold, body);
  s.add(ball(0, 0, 0.0014, 0.0072, 1, 1, 0.45), cream, body);
  for (const m of [-1, 1]) { s.add(ball(m * 0.0026, 0.0015, 0.0044, 0.001), ink, body); s.add(ball(m * 0.0043, -0.0012, 0.0036, 0.0012, 1, 1, 0.5), rose, body); }
  s.add(tube([[AXIS - 0.0026, -0.0042, -0.0022], [AXIS, -0.0047, -0.0034], [AXIS + 0.0026, -0.0042, -0.0022]], 0.0005, { sides: 5, step: 0.001 }), rose, body);
  s.add(ball(0, -0.0002, 0.0048, 0.0009), cream, body);
  const legs = [-1, 1].map((m) => { const l = s.group(new THREE.Vector3(m * 0.0042, 0.0105, 0), g); s.add(tube([[AXIS, 0, 0], [AXIS, 0, -0.0095]], 0.0009, { sides: 6 }), cream, l); s.add(ball(0, -0.0098, 0.0014, 0.0018, 0.8, 0.6, 1.5), rose, l); return l; });
  return (t) => { const q = t * 8 + i; legs.forEach((l, k) => (l.rotation.x = 0.6 * Math.sin(q + k * Math.PI))); body.rotation.z = 0.16 * Math.sin(q * 0.5); body.position.y = 0.0185 + 0.0016 * Math.abs(Math.sin(q)); };
}
/** Le géant des neiges : barbe de glaçons, pipe, grandes mains ; il s'ébroue sous les coups. */
function colossus(s, g) {
  const snow = s.mat('#eef0ee', { rough: 0.75 }), fur = s.mat('#cfd8da', { rough: 0.8 }), skin = s.mat('#d8c7b0', { rough: 0.55 }), ink = s.mat('#1c1917', { rough: 0.3 }), wood = s.mat('#6a4224', { rough: 0.4 }), ice = s.mat([0.75, 0.88, 0.95], { metal: true, rough: 0.12 });
  s.add(turned([[0.0195, 0], [0.0212, 0.006], [0.0208, 0.018], [0.0175, 0.031], [0.0128, 0.04], [0, 0.043]], null, 30), snow, g);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 16; i++) { const a = ((i + (j % 2) * 0.5) / 16) * Math.PI * 2, r = 0.0208 - 0.0016 * j * j * 0.7; s.add(ball(r * Math.cos(a), 0.007 + j * 0.0082, r * Math.sin(a), 0.0034, 1, 1.35, 0.8), j % 2 ? fur : snow, g); }
  const head = s.group(new THREE.Vector3(0, 0.05, 0.002), g);
  s.add(ball(0, 0, 0, 0.0115, 1.05, 1, 0.95), skin, head);
  for (let i = 0; i < 15; i++) { const a = (i / 14) * Math.PI; s.add(ball(0.0118 * Math.cos(a), 0.0035 + 0.0092 * Math.sin(a), -0.001, 0.0043), i % 2 ? snow : fur, head); }
  for (let i = 0; i < 9; i++) { const u = i / 8 - 0.5; s.add(turned([[0, -0.013 + 0.012 * u * u * 2], [0.0014, -0.006], [0.0027, 0.0005], [0, 0.0015]], [AXIS + u * 0.018, -0.0088 + 0.012 * u * u, -0.0042], 10), i % 2 ? ice : snow, head); }
  s.add(ball(0, -0.0002, 0.0118, 0.0031, 0.9, 1, 1), s.mat('#c9675c', { rough: 0.4 }), head);
  for (const m of [-1, 1]) { s.add(ball(m * 0.0042, 0.0066, 0.0088, 0.0026, 1.5, 0.6, 0.8), snow, head); s.add(ball(m * 0.0032, -0.0036, 0.0108, 0.0023, 1.5, 0.75, 0.8), snow, head); }
  const eyes = [-1, 1].map((m) => { s.add(ball(m * 0.0042, 0.0029, 0.0096, 0.0021), ink, head); return s.lamp(ball(m * 0.0042, 0.003, 0.0109, 0.0011), [0.5, 0.85, 1], head, 0.4).level; });
  s.add(tube([[AXIS + 0.0032, -0.0112, -0.0062], [AXIS + 0.0095, -0.018, -0.0092], [AXIS + 0.0105, -0.0185, -0.0055]], 0.001, { sides: 7 }), wood, head);
  const bowl = s.lamp(ball(0.0105, -0.0042, 0.0185, 0.0021), [1, 0.45, 0.12], head, 0.5).level;
  const arms = [-1, 1].map((m) => { const a = s.group(new THREE.Vector3(m * 0.0165, 0.036, 0), g); s.add(ball(m * 0.004, -0.004, 0.003, 0.0072, 0.9, 1.3, 0.9), snow, a); s.add(ball(m * 0.0062, -0.0135, 0.0088, 0.0062, 0.9, 1.1, 1), fur, a); s.add(ball(m * 0.0062, -0.0185, 0.0152, 0.0048), skin, a); for (let i = 0; i < 4; i++) s.add(ball(m * (0.0026 + i * 0.0024), -0.0205, 0.0194, 0.0016, 1, 1, 1.7), skin, a); return a; });
  s.add(hoop(AXIS, 0, 0.0405, 0.0122, 0.0021, 'z', { n: 30 }), s.mat('#a83c54', { rough: 0.6 }), g);
  return (t, k) => { head.rotation.set(0.08 * Math.sin(t * 1.4) - 0.45 * k, 0.35 * Math.sin(t * 0.8), 0.06 * Math.sin(t * 1.1)); arms.forEach((a, i) => (a.rotation.x = -0.5 + 0.45 * Math.sin(t * 2.4 + i * 2) - 1.1 * k)); for (const e of eyes) e.value = 0.5 + 0.2 * Math.sin(t * 3) + 1.5 * k; bowl.value = 0.4 + 0.3 * Math.sin(t * 1.7); };
}
export const figures = { prey, colossus, look: { gun: '#8a5a2c', mirror: [[1, 0.5, 0.62], [0.35, 0.9, 0.82]] } };
