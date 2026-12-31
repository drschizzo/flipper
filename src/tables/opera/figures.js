// Les proies et le colosse : les rats des caves, qui fuient devant le tueur de rats, et la Mort rouge du bal masqué.
import * as THREE from 'three/webgpu';
import { AXIS } from '../../kit/cabinet.js';
import { tube, turned } from '../../view/geo.js';

const UP = new THREE.Vector3(0, 1, 0);
const ball = (x, y, z, r, sx = 1, sy = 1, sz = 1, n = 18) => new THREE.SphereGeometry(r, n, Math.round(n * 0.75)).scale(sx, sy, sz).translate(x, y, z);
const rod = (a, b, r0, r1 = r0) => { const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), v = q.clone().sub(p), g = new THREE.CylinderGeometry(r1, r0, v.length(), 12); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, v.normalize())); return g.translate((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2); };
const wire = (pts, r) => tube(pts.map(([x, y, z]) => [AXIS + x, -z, y]), r, { step: 0.0012, sides: 8 });

function prey(s, g, i) {
  const fur = s.mat(['#6a625c', '#4c4440', '#857568'][i % 3], { rough: 0.75 }), pale = s.mat('#c9a898', { rough: 0.5 }), pink = s.mat('#d98a86', { rough: 0.35 }), dark = s.mat('#0c0808', { rough: 0.05 });
  s.add(ball(-0.004, 0.0098, 0, 0.0092, 1.32, 0.98, 0.94, 26), fur, g);
  s.add(ball(0.0075, 0.011, 0, 0.0066, 1.3, 0.95, 0.9, 22), fur, g);
  s.add(rod([0.012, 0.0108, 0], [0.0205, 0.0092, 0], 0.0046, 0.0015), fur, g);
  s.add(ball(0.0208, 0.0094, 0, 0.0014), pink, g);
  for (const z of [-1, 1]) {
    s.add(ball(0.0072, 0.0172, z * 0.0046, 0.0037, 0.42, 1, 1), fur, g);
    s.add(ball(0.0082, 0.0172, z * 0.0046, 0.0027, 0.3, 1, 1), pink, g);
    s.add(ball(0.0142, 0.0126, z * 0.0034, 0.00125), dark, g);
    for (const a of [-0.0012, 0.0006, 0.0024]) s.add(rod([0.019, 0.009, z * 0.001], [0.0185, 0.0088 + a, z * 0.0105], 0.00018), pale, g);
  }
  s.add(ball(-0.002, 0.0062, 0, 0.007, 1.3, 0.6, 0.85), pale, g);
  const tail = s.group(new THREE.Vector3(-0.0145, 0.0072, 0), g);
  s.add(wire([[0, 0, 0], [-0.008, 0.0015, 0.004], [-0.016, 0.0012, -0.003], [-0.024, 0.0035, 0.002], [-0.029, 0.008, 0.001]], (u) => 0.0014 * (1.12 - u)), pink, tail);
  const legs = [[0.008, 1], [0.008, -1], [-0.009, 1], [-0.009, -1]].map(([x, z]) => { const l = s.group(new THREE.Vector3(x, 0.0065, z * 0.0056), g); s.add(rod([0, 0, 0], [0.0015, -0.0052, 0], 0.0022, 0.0013), fur, l); s.add(ball(0.0028, -0.0055, 0, 0.0016, 1.6, 0.6, 1), pink, l); return l; });
  return (t) => { legs.forEach((l, k) => (l.rotation.z = 0.7 * Math.sin(t * 23 + (k % 3 ? 0 : Math.PI)))); tail.rotation.y = 0.45 * Math.sin(t * 8 + i); g.position.y += 0.0012 * Math.abs(Math.sin(t * 11.5)); };
}

/** La Mort rouge : tête de squelette, chapeau à plumes, grand manteau de velours qui traîne. */
function colossus(s, g) {
  const red = s.mat('#a3101c', { rough: 0.55 }), wine = s.mat('#5c0811', { rough: 0.6 }), bone = s.mat('#ead9b6', { rough: 0.35 }), dark = s.mat('#0d0708', { rough: 0.5 }), gold = s.brass;
  // Manteau à plis : un cône dont le bord ondule.
  const cloak = (r0, r1, h, folds, amp) => { const c = new THREE.CylinderGeometry(r1, r0, h, 72, 10, true), p = c.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + amp * Math.sin(a * folds) * (0.5 - p.getY(i) / h); p.setX(i, x * k); p.setZ(i, z * k); } c.computeVertexNormals(); return c; };
  s.add(cloak(0.0205, 0.0098, 0.046, 11, 0.09).translate(0, 0.023, 0), red, g);
  s.add(ball(0, 0.047, 0, 0.0112, 1.12, 0.62, 0.86, 26), red, g);
  s.add(rod([0, 0.004, 0.0168], [0, 0.043, 0.0098], 0.0021, 0.0014), wine, g);
  for (const y of [0.018, 0.027, 0.036]) s.add(ball(0, y, 0.0168 - (y - 0.004) * 0.17, 0.0014), gold, g);
  s.add(turned([[0.0102, 0.0485], [0.0112, 0.0505], [0.0095, 0.054], [0.0062, 0.0555]], null, 36), gold, g);
  const head = s.group(new THREE.Vector3(0, 0.0555, 0), g);
  s.add(ball(0, 0.0078, 0, 0.0074, 0.94, 1.05, 0.98, 26), bone, head);
  s.add(ball(0, 0.0022, 0.0022, 0.005, 0.86, 0.8, 0.95), bone, head);
  for (const x of [-1, 1]) s.add(ball(x * 0.0028, 0.0078, 0.0062, 0.00205, 1, 1.1, 0.7), dark, head);
  s.add(ball(0, 0.0047, 0.0071, 0.0011, 0.8, 1.2, 0.6), dark, head);
  for (let i = -2; i <= 2; i++) s.add(rod([i * 0.0011, 0.0004, 0.0067 - 0.0003 * Math.abs(i)], [i * 0.0011, 0.0023, 0.0071 - 0.0003 * Math.abs(i)], 0.00042), dark, head);
  s.add(turned([[0.0004, 0.0142], [0.0142, 0.0118], [0.0148, 0.0126], [0.0078, 0.0146], [0.0072, 0.0196], [0.0045, 0.0212], [0, 0.0214]], null, 40), wine, head);
  s.add(turned([[0.0079, 0.0143], [0.0077, 0.0162]], null, 36), gold, head);
  const plume = s.group(new THREE.Vector3(0.006, 0.016, 0.001), head);
  for (const [d, k] of [[0, 1], [0.0025, 0.82], [-0.0025, 0.7]]) s.add(wire([[0, 0, d], [0.004 * k, 0.0095 * k, d], [0.0125 * k, 0.012 * k, d * 1.5], [0.0195 * k, 0.0055 * k, d * 2]], (u) => 0.0006 + 0.0024 * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.12))), d ? red : s.mat('#d8202c', { rough: 0.5 }), plume);
  const arms = [-1, 1].map((x) => { const a = s.group(new THREE.Vector3(x * 0.0108, 0.0465, 0), g); s.add(rod([0, 0, 0], [x * 0.0085, -0.009, 0.0055], 0.0042, 0.0052), red, a); s.add(rod([x * 0.0085, -0.009, 0.0055], [x * 0.0088, -0.0035, 0.0125], 0.0024, 0.0017), bone, a); for (let k = -1; k <= 1; k++) s.add(rod([x * 0.0088 + k * 0.0011, -0.0035, 0.0125], [x * 0.0088 + k * 0.0018, 0.0012, 0.0145], 0.00065, 0.0004), bone, a); return a; });
  return (t, pain) => { arms[0].rotation.x = -0.45 - 0.35 * Math.sin(t * 2.1) - pain; arms[1].rotation.x = -0.9 + 0.3 * Math.sin(t * 1.7) - pain; head.rotation.set(0.1 * Math.sin(t * 1.3) - 0.5 * pain, 0.35 * Math.sin(t * 0.9), 0); plume.rotation.z = 0.12 * Math.sin(t * 5); };
}
export const figures = { prey, colossus, look: { gun: '#8e1420', mirror: [[1.5, 0.95, 0.3], [1.2, 0.25, 0.3]], claw: ['#4c0a14', '#e2aa4a'] } };
