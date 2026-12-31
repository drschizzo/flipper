// Les figures de Venise : pigeons de la place, et le docteur de la peste.
import * as THREE from 'three/webgpu';
import { AXIS } from '../../kit/cabinet.js';
import { tube, turned } from '../../view/geo.js';

const ball = (x, y, z, r, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 22, 16).scale(sx, sy, sz).translate(x, y, z);
const rod = (a, b, r0, r1 = r0) => {
  const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), d = q.clone().sub(p), g = new THREE.CylinderGeometry(r1, r0, d.length(), 12);
  return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())).translate(...p.add(q).multiplyScalar(0.5).toArray());
};
/** Pigeon : gorge irisée, il picore puis bat des ailes. */
function prey(s, g, i) {
  const slate = s.mat(['#8d98a6', '#b9bcc0', '#6f7a8c', '#a08a7c', '#d9d4c8'][i % 5], { rough: 0.45 }), throat = s.mat([0.2, 0.5, 0.42], { metal: true, rough: 0.3 }), dark = s.mat('#2c313a', { rough: 0.4 }), foot = s.mat('#c8483c', { rough: 0.4 });
  s.add(ball(0, 0.014, 0, 0.0092, 1.45, 0.92, 0.9), slate, g);
  s.add(rod([-0.009, 0.0145, 0], [-0.0235, 0.0125, 0], 0.0052, 0.0034).scale(1, 1, 1), dark, g);
  for (const z of [-1, 1]) { s.add(rod([0.001, 0.008, z * 0.0035], [0.002, 0.0006, z * 0.0038], 0.0009), foot, g); s.add(rod([0.0055, 0.0006, z * 0.0045], [0.0005, 0.0006, z * 0.0036], 0.0008), foot, g); }
  const head = s.group(new THREE.Vector3(0.0085, 0.0175, 0), g);
  s.add(rod([-0.001, -0.002, 0], [0.004, 0.0085, 0], 0.0056, 0.0034), throat, head);
  s.add(ball(0.0048, 0.0112, 0, 0.0042, 1.1, 1, 0.95), slate, head);
  s.add(rod([0.0085, 0.011, 0], [0.0128, 0.0096, 0], 0.0013, 0.0005), s.ivory, head);
  for (const z of [-1, 1]) s.add(ball(0.0062, 0.0122, z * 0.0035, 0.001), foot, head);
  const wings = [-1, 1].map((z) => { const w = s.group(new THREE.Vector3(0.002, 0.0185, z * 0.0055), g); s.add(ball(-0.004, 0, z * 0.0065, 0.0085, 1.25, 0.2, 0.85), slate, w); s.add(ball(-0.0095, -0.0004, z * 0.0085, 0.0062, 1.35, 0.2, 0.75), dark, w); return w; });
  return (t) => { const f = Math.max(0, Math.sin(t * 1.7 + i)); wings.forEach((w, k) => (w.rotation.x = (k ? -1 : 1) * (0.25 + f * 0.9 * Math.sin(t * 34)))); head.rotation.z = -0.35 * Math.max(0, Math.sin(t * 9 + i * 2)) * (1 - f); g.position.y += 0.012 * f; };
}
/** Le docteur de la peste : robe de cire, long bec, chapeau, baguette ; ses yeux de verre s'allument sous les coups. */
function colossus(s, g) {
  const robe = s.mat('#17141a', { rough: 0.32 }), cape = s.mat('#3a0f18', { rough: 0.5 }), bone = s.mat('#e8dcc0', { rough: 0.4 }), black = s.mat('#0d0b0c', { rough: 0.2 }), glove = s.mat('#4a3020', { rough: 0.45 });
  s.add(turned([[0.0205, 0], [0.0195, 0.004], [0.0165, 0.018], [0.0122, 0.034], [0.0128, 0.043], [0.0095, 0.05], [0, 0.052]], null, 34), robe, g);
  s.add(turned([[0.0186, 0.026], [0.0165, 0.038], [0.0128, 0.0475], [0.0072, 0.0525], [0.006, 0.053]], null, 34), cape, g);
  for (const y of [0.012, 0.02, 0.028]) s.add(ball(0, y, 0.0185 - (y - 0.012) * 0.24, 0.0013), s.brass, g);
  const head = s.group(new THREE.Vector3(0, 0.0585, 0), g);
  s.add(ball(0, 0, 0, 0.0082, 0.95, 1.08, 1), bone, head);
  s.add(tube([[AXIS, -0.0055, 0], [AXIS, -0.013, -0.002], [AXIS, -0.02, -0.0065], [AXIS, -0.0265, -0.0135]], (t) => 0.0056 * (1 - t) ** 0.8 + 0.0004, { sides: 16, step: 0.0015 }), bone, head);
  s.add(tube([[AXIS, -0.007, -0.0048], [AXIS, -0.0165, -0.0082], [AXIS, -0.0255, -0.0135]], 0.0005, { sides: 5, step: 0.002 }), black, head);
  const eyes = [-1, 1].map((x) => { s.add(new THREE.TorusGeometry(0.0027, 0.0008, 8, 22).rotateY(x * 0.55).translate(x * 0.0043, 0.0018, 0.0068), s.brass, head); return s.lamp(ball(x * 0.0041, 0.0018, 0.0062, 0.0023), [1, 0.32, 0.08], head, 0.3).level; });
  s.add(turned([[0.0172, 0.0068], [0.0176, 0.0076], [0.0088, 0.0088], [0.0086, 0.0185], [0.0076, 0.0198], [0, 0.0202]], null, 36), black, head);
  s.add(turned([[0.0089, 0.0088], [0.009, 0.0118]], null, 36), cape, head);
  const arms = [-1, 1].map((x) => { const a = s.group(new THREE.Vector3(x * 0.0112, 0.0455, 0), g); s.add(rod([0, 0, 0], [x * 0.0058, -0.0125, 0.006], 0.0046, 0.0052), robe, a); s.add(rod([x * 0.0058, -0.0125, 0.006], [x * 0.004, -0.009, 0.0165], 0.0052, 0.0044), robe, a); s.add(ball(x * 0.0038, -0.0087, 0.0186, 0.0032), glove, a); return a; });
  s.add(rod([0.0038, -0.04, 0.0186], [0.0042, 0.022, 0.0176], 0.0012), s.mat('#6a4224', { rough: 0.4 }), arms[1]);
  s.add(ball(0.0042, 0.023, 0.0176, 0.0026), s.brass, arms[1]);
  s.lamp(ball(-0.0036, -0.015, 0.0186, 0.0032), [1, 0.62, 0.2], arms[0], 0.6);
  s.add(rod([-0.0037, -0.01, 0.0186], [-0.0036, -0.0125, 0.0186], 0.0008), s.brass, arms[0]);
  return (t, k) => { head.rotation.x = 0.12 * Math.sin(t * 1.6) - 0.5 * k; head.rotation.y = 0.4 * Math.sin(t * 0.9); arms[1].rotation.x = -0.25 + 0.3 * Math.sin(t * 3) - 0.9 * k; arms[0].rotation.x = 0.15 * Math.sin(t * 2.1) - 0.7 * k; for (const e of eyes) e.value = 0.45 + 0.2 * Math.sin(t * 3.3) + 1.5 * k; };
}
export const figures = { prey, colossus, look: { gun: '#7c1424', mirror: [[1, 0.8, 0.36], [0.24, 0.85, 0.75]], claw: ['#14110f', '#f1e4c4'] } };
