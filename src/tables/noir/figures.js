// Les figures du quai : des rats, et un porte-flingue plus large que haut.
import * as THREE from 'three/webgpu';
import { AXIS } from '../../kit/cabinet.js';
import { tube, turned } from '../../view/geo.js';

const P = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const ball = (x, y, z, r, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 22, 16).scale(sx, sy, sz).translate(x, y, z);
const cube = (x, y, z, w, h, d) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const rod = (a, b, r0, r1 = r0) => { const p = P(...a), q = P(...b), d = q.clone().sub(p), g = new THREE.CylinderGeometry(r1, r0, d.length(), 12); return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(P(0, 1, 0), d.normalize())).translate(...p.add(q).multiplyScalar(0.5).toArray()); };

/** Rat du quai : il regarde vers +x. */
export function prey(s, g, i) {
  const fur = s.mat(['#8b9099', '#5d626b', '#b7bcc5'][i % 3], { rough: 0.7 }), pink = s.mat('#c9b9bb', { rough: 0.5 }), dark = s.mat('#0b0c0e', { rough: 0.12 });
  s.add(ball(-0.002, 0.0098, 0, 0.0098, 1.35, 0.95, 0.92), fur, g);
  s.add(ball(0.0125, 0.0095, 0, 0.0066, 1.35, 0.95, 0.9), fur, g);
  s.add(ball(0.0215, 0.0082, 0, 0.0019), pink, g);
  for (const z of [-1, 1]) { s.add(ball(0.0095, 0.0162, z * 0.0048, 0.0034, 0.45, 1, 1), pink, g); s.add(ball(0.0165, 0.0115, z * 0.0042, 0.0013), dark, g); }
  const tail = s.group(P(-0.0135, 0.008, 0), g);
  s.add(tube([[AXIS, 0, 0], [AXIS - 0.008, 0.002, -0.003], [AXIS - 0.017, -0.003, -0.004], [AXIS - 0.026, 0.001, -0.001]], (u) => 0.0017 - 0.0009 * u, { step: 0.002, sides: 8 }), pink, tail);
  const legs = [[0.008, 1], [0.008, -1], [-0.008, 1], [-0.008, -1]].map(([x, z]) => { const l = s.group(P(x, 0.006, z * 0.0062), g); s.add(rod([0, 0, 0], [0.003, -0.0055, 0], 0.0018, 0.0013), pink, l); return l; });
  return (t) => { legs.forEach((l, k) => (l.rotation.z = 0.8 * Math.sin(t * 24 + (k % 3 ? 0 : Math.PI)))); tail.rotation.y = 0.5 * Math.sin(t * 11); };
}
/** Le porte-flingue : pardessus croisé, chapeau, mitraillette à camembert, un œillet rouge. */
export function colossus(s, g) {
  const coat = s.mat('#3a3e46', { rough: 0.6 }), deep = s.mat('#15171b', { rough: 0.5 }), skin = s.mat('#c9cdd4', { rough: 0.5 }), white = s.mat('#eef0f3', { rough: 0.4 }), red = s.mat('#b3121c', { rough: 0.3 }), iron = s.mat('#6a717b', { metal: true, rough: 0.25 });
  for (const x of [-1, 1]) { s.add(rod([x * 0.0072, 0.004, 0], [x * 0.0072, 0.024, 0], 0.0058, 0.0066), deep, g); s.add(ball(x * 0.0072, 0.0038, 0.0045, 0.0062, 0.85, 0.62, 1.6), deep, g); }
  s.add(turned([[0.0172, 0.018], [0.0168, 0.03], [0.0182, 0.043], [0.0168, 0.0515], [0.0085, 0.0565], [0, 0.057]], null, 34).scale(1.15, 1, 0.82), coat, g);
  for (const x of [-1, 1]) { s.add(cube(0, 0, 0, 0.0062, 0.019, 0.0016).rotateZ(x * 0.42).translate(x * 0.0055, 0.0465, 0.0142), deep, g); for (const y of [0.027, 0.034]) s.add(ball(x * 0.0048, y, 0.0147, 0.0012), iron, g); }
  s.add(cube(0, 0.0495, 0.0132, 0.0055, 0.011, 0.002), white, g); s.add(cube(0, 0.0485, 0.0144, 0.0022, 0.0115, 0.0012), red, g);
  s.add(ball(-0.0112, 0.0478, 0.0138, 0.0023), red, g);
  s.add(rod([0, 0.0225, 0.0002], [0, 0.0262, 0.0002], 0.0183), deep, g);
  const head = s.group(P(0, 0.0565, 0), g);
  s.add(ball(0, 0.0072, 0.0005, 0.0092, 0.95, 1.02, 0.92), skin, head);
  s.add(ball(0, 0.0052, 0.0092, 0.0021), skin, head);
  s.add(cube(0, 0.0008, 0.0085, 0.0072, 0.0013, 0.0012), deep, head);
  for (const x of [-1, 1]) s.add(ball(x * 0.0089, 0.0065, 0, 0.0024), skin, head);
  const eyes = s.lamp(new THREE.BoxGeometry(0.0095, 0.0011, 0.0008).translate(0, 0.0092, 0.0092), [1, 1, 1], head, 0.4).level;
  s.add(turned([[0.0182, 0.0112], [0.0188, 0.0122], [0.0112, 0.0132], [0.0106, 0.0205], [0.0085, 0.0228], [0.004, 0.0215], [0, 0.0212]], null, 34).scale(1.04, 1, 0.92), deep, head);
  s.add(turned([[0.0115, 0.0128], [0.0112, 0.0158], [0.0105, 0.0158]], null, 34).scale(1.04, 1, 0.92), white, head);
  const arms = [-1, 1].map((x) => { const a = s.group(P(x * 0.0195, 0.0495, 0), g); s.add(ball(0, 0, 0, 0.0062), coat, a); s.add(rod([0, 0, 0], [x * 0.0008, -0.0145, 0.005], 0.0056, 0.0048), coat, a); s.add(rod([x * 0.0008, -0.0145, 0.005], [-x * 0.004, -0.0155, 0.0165], 0.0046, 0.004), coat, a); s.add(ball(-x * 0.0045, -0.0155, 0.018, 0.0038), skin, a); return a; });
  // Il la porte en travers, à hauteur de ceinture.
  const gun = s.group(P(0, 0.034, 0.0205), g);
  s.add(rod([-0.021, 0, 0], [0.012, 0, 0], 0.0022), iron, gun); s.add(rod([0.01, 0, 0], [0.027, 0, 0], 0.0013), iron, gun); s.add(rod([0.004, -0.0065, -0.0022], [0.004, -0.0065, 0.0022], 0.0055), iron, gun); s.add(rod([-0.021, 0, 0], [-0.031, -0.005, 0], 0.0026, 0.0036), deep, gun);
  return (t, k) => { head.rotation.y = 0.45 * Math.sin(t * 1.3); head.rotation.x = 0.4 * k; arms.forEach((a, i) => (a.rotation.x = -0.12 * Math.sin(t * 2.6 + i) - 0.4 * k)); gun.rotation.y = 0.16 * Math.sin(t * 2.6); gun.position.z = 0.0205 - 0.004 * k; eyes.value = 0.25 + 1.6 * k; };
}
export const figures = { prey, colossus, look: { gun: '#565c66', mirror: [[0.62, 0.68, 0.8], [0.95, 0.12, 0.1]], claw: ['#8b929c', '#a80f18'] } };
