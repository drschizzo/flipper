// Les proies et le colosse : les poissons à pattes de l'Enfer, et le lapin chasseur, sa trompe et son épieu.
import * as THREE from 'three/webgpu';
import { AXIS } from '../../kit/cabinet.js';
import { tube, turned } from '../../view/geo.js';

const UP = new THREE.Vector3(0, 1, 0);
const ball = (x, y, z, r, sx = 1, sy = 1, sz = 1, n = 18) => new THREE.SphereGeometry(r, n, Math.round(n * 0.75)).scale(sx, sy, sz).translate(x, y, z);
const rod = (a, b, r0, r1 = r0) => { const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), v = q.clone().sub(p), g = new THREE.CylinderGeometry(r1, r0, v.length(), 12); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, v.normalize())); return g.translate((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2); };
const wire = (pts, r) => tube(pts.map(([x, y, z]) => [AXIS + x, -z, y]), r, { step: 0.0012, sides: 8 });

function prey(s, g, i) {
  const skin = s.mat(['#c97a5c', '#6f9fb4', '#c9a04a'][i % 3], { rough: 0.16 }), belly = s.mat('#efe0c4', { rough: 0.2 }), fin = s.mat(['#b8485a', '#d9838f', '#4f7f8c'][i % 3], { rough: 0.3 }), dark = s.mat('#120e0c', { rough: 0.06 }), leg = s.mat('#c99a78', { rough: 0.4 });
  const body = s.group(new THREE.Vector3(0, 0.0185, 0), g);
  s.add(ball(0, 0, 0, 0.0092, 1.7, 1, 0.72, 28), skin, body);
  s.add(ball(0.0015, -0.0022, 0, 0.0082, 1.55, 0.86, 0.72, 24), belly, body);
  for (let k = 0; k < 4; k++) s.add(rod([-0.007 + k * 0.0042, 0.007, 0], [-0.0105 + k * 0.0042, 0.0145 - 0.0012 * k, 0], 0.0011, 0.0004), fin, body);
  s.add(ball(0.0155, -0.0006, 0, 0.0028, 0.9, 1.1, 1.2), fin, body);
  for (const z of [-1, 1]) { s.add(ball(0.0092, 0.0026, z * 0.0052, 0.0025), belly, body); s.add(ball(0.0099, 0.0028, z * 0.0069, 0.00125), dark, body); s.add(ball(0.001, -0.001, z * 0.0066, 0.0036, 1.2, 0.7, 0.3), fin, body); }
  const tail = s.group(new THREE.Vector3(-0.0145, 0, 0), body);
  for (const m of [-1, 1]) s.add(ball(-0.0052, m * 0.0045, 0, 0.0052, 1.15, 0.62, 0.26).rotateZ(m * -0.35), fin, tail);
  const legs = [[0.0045, 1], [-0.0045, -1]].map(([x, z]) => { const l = s.group(new THREE.Vector3(x, 0.0115, z * 0.0032), g); s.add(rod([0, 0, 0], [0.0012, -0.0058, 0], 0.0016, 0.0013), leg, l); s.add(rod([0.0012, -0.0058, 0], [0, -0.0105, 0], 0.0013, 0.001), leg, l); s.add(ball(0.0018, -0.0105, 0, 0.0017, 1.7, 0.55, 1), leg, l); return l; });
  return (t) => { legs.forEach((l, k) => (l.rotation.z = 0.75 * Math.sin(t * 15 + k * Math.PI))); tail.rotation.y = 0.5 * Math.sin(t * 13 + i); body.rotation.z = 0.08 * Math.sin(t * 15); body.position.y = 0.0185 + 0.0011 * Math.abs(Math.sin(t * 15)); };
}
function colossus(s, g) {
  const fur = s.mat('#b99a78', { rough: 0.8 }), pale = s.mat('#ead9bf', { rough: 0.75 }), pink = s.mat('#d9918f', { rough: 0.45 }), coat = s.mat('#4f7f58', { rough: 0.5 }), dark = s.mat('#140e0a', { rough: 0.06 }), wood = s.mat('#6e4a2c', { rough: 0.45 });
  for (const x of [-1, 1]) { s.add(ball(x * 0.0066, 0.0032, 0.0062, 0.005, 0.85, 0.6, 1.9), fur, g); s.add(ball(x * 0.0072, 0.0115, 0.0008, 0.0082, 0.9, 1.15, 1.05), fur, g); }
  s.add(ball(0, 0.0085, -0.0112, 0.0044), pale, g);
  s.add(turned([[0.0125, 0.0125], [0.0132, 0.019], [0.0118, 0.029], [0.0092, 0.0395], [0.0052, 0.0425], [0, 0.043]], null, 36), coat, g);
  s.add(turned([[0.0131, 0.0185], [0.0137, 0.0198], [0.0137, 0.0218], [0.0129, 0.023]], null, 36), wood, g);
  s.add(ball(0, 0.0208, 0.0136, 0.0019), s.brass, g);
  s.add(wire([[-0.0085, 0.039, 0.006], [0, 0.029, 0.0125], [0.0105, 0.0225, 0.0095]], 0.0011), wood, g);
  const head = s.group(new THREE.Vector3(0, 0.0445, 0.001), g);
  s.add(ball(0, 0.0055, 0, 0.0082, 0.95, 1, 1.08, 26), fur, head);
  for (const x of [-1, 1]) { s.add(ball(x * 0.0026, 0.0024, 0.0072, 0.0033), pale, head); s.add(ball(x * 0.0052, 0.0075, 0.0054, 0.0017), dark, head); s.add(ball(x * 0.0056, 0.0082, 0.0067, 0.0005), pale, head); s.add(rod([x * 0.003, 0.0022, 0.0098], [x * 0.0125, 0.0034, 0.0085], 0.00022), pale, head); }
  s.add(ball(0, 0.0046, 0.0102, 0.0015, 1.2, 0.8, 0.8), pink, head); s.add(ball(0, -0.0008, 0.0088, 0.0014, 1, 1.4, 0.5), pale, head);
  const ears = [-1, 1].map((x) => { const e = s.group(new THREE.Vector3(x * 0.0036, 0.0118, -0.001), head); s.add(ball(x * 0.0015, 0.0098, 0, 0.0037, 0.92, 2.85, 0.5), fur, e); s.add(ball(x * 0.0015, 0.0098, 0.0012, 0.0024, 0.9, 3.1, 0.4), pink, e); return e; });
  const arms = [-1, 1].map((x) => { const a = s.group(new THREE.Vector3(x * 0.0098, 0.037, 0.0012), g); s.add(rod([0, 0, 0], [x * 0.006, -0.0085, 0.0048], 0.0038, 0.0031), coat, a); s.add(rod([x * 0.006, -0.0085, 0.0048], [x * 0.0052, -0.0035, 0.0118], 0.0029, 0.0023), fur, a); s.add(ball(x * 0.0052, -0.0028, 0.0128, 0.003), fur, a); return a; });
  s.add(rod([0.0055, -0.032, 0.0132], [0.0055, 0.036, 0.0132], 0.0011), wood, arms[1]); s.add(new THREE.ConeGeometry(0.0024, 0.0105, 10).translate(0.0055, 0.0405, 0.0132), s.steel, arms[1]);
  s.add(wire([[-0.0052, -0.001, 0.0135], [-0.0015, 0.004, 0.0175], [0.0055, 0.0055, 0.0195], [0.0105, 0.0105, 0.0225]], (u) => 0.0008 + 0.003 * u * u), s.brass, arms[0]);
  return (t, pain) => { arms[0].rotation.x = -0.35 - 0.3 * Math.max(0, Math.sin(t * 1.3)) - 0.8 * pain; arms[1].rotation.x = -0.12 * Math.sin(t * 2.6) - pain; head.rotation.set(-0.12 * Math.max(0, Math.sin(t * 1.3)) + 0.4 * pain, 0.3 * Math.sin(t * 0.8), 0); ears.forEach((e, i) => (e.rotation.z = (i ? -1 : 1) * (0.1 + 0.08 * Math.sin(t * 3 + i) + 0.5 * pain))); };
}
export const figures = { prey, colossus, look: { gun: '#8a5a3a', mirror: [[0.5, 1.1, 1.3], [1.3, 0.5, 0.6]], claw: ['#c97a5c', '#efe0c4'] } };
