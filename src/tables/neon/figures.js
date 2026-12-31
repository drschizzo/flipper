// Les figures du carrefour : des robots balayeurs, et le videur du marché.
import * as THREE from 'three/webgpu';

const P = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const ball = (x, y, z, r, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 22, 16).scale(sx, sy, sz).translate(x, y, z);
const cube = (x, y, z, w, h, d) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const can = (x, y, z, r0, r1, h, n = 26) => new THREE.CylinderGeometry(r1, r0, h, n).translate(x, y, z);
const rod = (a, b, r0, r1 = r0) => { const p = P(...a), q = P(...b), d = q.clone().sub(p), g = new THREE.CylinderGeometry(r1, r0, d.length(), 12); return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(P(0, 1, 0), d.normalize())).translate(...p.add(q).multiplyScalar(0.5).toArray()); };

/** Robot balayeur : un œil devant, un gyrophare, deux brosses qui tournent. Il regarde vers +x. */
export function prey(s, g, i) {
  const shell = s.mat(['#f2b51c', '#e9edf5', '#ff5aa8'][i % 3], { rough: 0.22 }), dark = s.mat('#14151f', { rough: 0.3 }), hair = s.mat('#2f8fb0', { rough: 0.8 });
  s.add(can(0, 0.0065, 0, 0.0122, 0.0122, 0.0055), dark, g);
  s.add(can(0, 0.0118, 0, 0.0128, 0.0112, 0.0065), shell, g);
  s.add(ball(0, 0.0145, 0, 0.0098, 1, 0.62, 1), shell, g);
  s.add(cube(0.0098, 0.0125, 0, 0.0062, 0.0042, 0.0125), dark, g);
  const eye = s.lamp(cube(0.0131, 0.0126, 0, 0.0006, 0.0022, 0.0098), [0.15, 0.9, 1], g, 1).level;
  const beacon = s.lamp(ball(-0.002, 0.0212, 0, 0.0021), [1, 0.5, 0.05], g, 1).level;
  for (const z of [-0.0105, 0.0105]) s.add(new THREE.CylinderGeometry(0.0034, 0.0034, 0.0028, 18).rotateX(Math.PI / 2).translate(-0.004, 0.0034, z), dark, g);
  const brush = [-1, 1].map((q) => { const b = s.group(P(0.0085, 0.0026, q * 0.0082), g); s.add(can(0, 0.001, 0, 0.0014, 0.0014, 0.003, 12), dark, b); for (let k = 0; k < 7; k++) { const a = k * 0.9; s.add(rod([0, 0, 0], [0.0052 * Math.cos(a), -0.0021, 0.0052 * Math.sin(a)], 0.0006), hair, b); } return b; });
  return (t) => { brush.forEach((b, k) => (b.rotation.y = (k ? 1 : -1) * t * 16)); beacon.value = Math.sin(t * 13 + i) > 0 ? 2.2 : 0.1; eye.value = 0.8 + 0.4 * Math.sin(t * 5 + i); };
}
/** Le videur : une armoire en costume, visière de néon, deux poings chromés. */
export function colossus(s, g) {
  const suit = s.mat('#1c1b33', { rough: 0.45 }), deep = s.mat('#0c0c16', { rough: 0.3 }), chrome = s.mat([0.75, 0.8, 0.9], { metal: true, rough: 0.16 }), white = s.mat('#eef2ff', { rough: 0.4 }), pink = s.mat('#ff3a9c', { rough: 0.3 });
  for (const x of [-1, 1]) { s.add(rod([x * 0.0082, 0.005, 0], [x * 0.0075, 0.024, 0], 0.0062, 0.0075), suit, g); s.add(cube(x * 0.0085, 0.0034, 0.003, 0.0122, 0.0068, 0.019), chrome, g); }
  s.add(ball(0, 0.031, 0, 0.0165, 1.02, 0.75, 0.78), suit, g); s.add(ball(0, 0.044, 0, 0.0195, 1.12, 0.82, 0.76), suit, g);
  s.add(cube(0, 0, 0, 0.0095, 0.019, 0.0016).translate(0, 0.0455, 0.0148), white, g); s.add(cube(0, 0.0435, 0.0158, 0.0026, 0.016, 0.0012), pink, g);
  for (const x of [-1, 1]) s.add(cube(0, 0, 0, 0.0055, 0.022, 0.0016).rotateZ(x * 0.3).translate(x * 0.0062, 0.0445, 0.0156), deep, g);
  const heart = s.lamp(new THREE.TorusGeometry(0.0195, 0.0009, 8, 40).rotateX(Math.PI / 2).scale(0.98, 1, 0.76).translate(0, 0.0275, 0), [1, 0.12, 0.55], g, 0.8).level;
  const head = s.group(P(0, 0.0585, 0), g);
  s.add(can(0, 0.0005, 0, 0.006, 0.006, 0.005), deep, head); s.add(ball(0, 0.0095, 0, 0.0092, 0.98, 1.05, 0.96), chrome, head); s.add(cube(0, 0.0042, 0.0062, 0.0098, 0.0048, 0.0042), chrome, head);
  const visor = s.lamp(new THREE.CylinderGeometry(0.0096, 0.0096, 0.0034, 28, 1, true, -1.15, 2.3).translate(0, 0.0105, 0), [0.1, 0.85, 1], head, 1).level;
  for (const x of [-1, 1]) s.add(can(0, 0, 0, 0.0026, 0.0026, 0.0024, 18).rotateZ(Math.PI / 2).translate(x * 0.0094, 0.009, 0), deep, head);
  for (let i = 0; i < 5; i++) s.add(cube(0, 0.0192 - Math.abs(i - 1.5) * 0.0007, 0.005 - i * 0.003, 0.0014, 0.005, 0.0026), pink, head);
  const arms = [-1, 1].map((x) => { const a = s.group(P(x * 0.0225, 0.0505, 0), g); s.add(ball(0, 0, 0, 0.0074), suit, a); s.add(rod([0, 0, 0], [x * 0.0035, -0.0145, 0.003], 0.0062, 0.005), suit, a); s.add(rod([x * 0.0035, -0.0145, 0.003], [x * 0.001, -0.0225, 0.0125], 0.0046, 0.0052), chrome, a); s.add(ball(x * 0.0006, -0.0245, 0.0162, 0.0062), chrome, a); return a; });
  return (t, k) => { head.rotation.y = 0.4 * Math.sin(t * 1.6); arms.forEach((a, i) => (a.rotation.x = 0.22 * Math.sin(t * 3 + i * Math.PI) - 1.1 * k)); visor.value = 0.9 + 0.3 * Math.sin(t * 6) + 1.6 * k; heart.value = 0.6 + 0.3 * Math.sin(t * 4) + k; };
}
export const figures = { prey, colossus, look: { gun: '#3a2f78', mirror: [[1, 0.15, 0.6], [0.1, 0.8, 1]], claw: ['#ffc21a', '#ff2f9e'] } };
