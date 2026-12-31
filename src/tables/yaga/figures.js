// Les bêtes des bois : l'oie-cygne, l'oie grise qu'on chasse, et l'ours, debout, en chemise brodée.
import * as THREE from 'three/webgpu';
import { AXIS } from '../../kit/cabinet.js';
import { fuse, tube, turned } from '../../view/geo.js';

const O = AXIS;
export const ball = (x, y, z, r, sx = 1, sy = 1, sz = 1, n = 18) => new THREE.SphereGeometry(r, n, Math.round(n * 0.7)).scale(sx, sy, sz).translate(x, y, z);
export const rod = (a, b, r0, r1 = r0, n = 10) => {
  const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), d = q.clone().sub(p), g = new THREE.CylinderGeometry(r1, r0, d.length(), n);
  return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())).translate(...p.add(q).multiplyScalar(0.5).toArray());
};
/** Tube en repère local (x à droite, y en haut, z vers le joueur). */
export const pipe = (pts, r, o = {}) => tube(pts.map((p) => new THREE.Vector3(...p)), r, { sides: 8, ...o });
/** Une rémige : lame effilée, le long de -z, inclinée vers l'arrière. */
const feather = (x, z, l, w, a, t = 0.0005) => { const s = new THREE.Shape(); s.moveTo(0, -w / 2); s.quadraticCurveTo(l * 0.7, -w * 0.62, l, 0); s.quadraticCurveTo(l * 0.7, w * 0.62, 0, w / 2); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }).rotateX(-Math.PI / 2).rotateY(a).translate(x, 0, z); };
/** Oie-cygne, tête vers +x, cou tendu : elle vole. Rend (temps, ardeur). */
export function swan(s, g, { body = '#f5f1e6', tip = '#cfd8dc', beak = '#d8481c', k = 1 } = {}) {
  const white = s.mat(body, { rough: 0.45 }), grey = s.mat(tip, { rough: 0.5 }), red = s.mat(beak, { rough: 0.3 }), black = s.mat('#14110f', { rough: 0.3 }), m = s.group(new THREE.Vector3(), g);
  m.scale.setScalar(k);
  s.add(fuse(ball(0, 0, 0, 0.0082, 1.7, 0.86, 0.92, 22), ball(-0.0115, 0.0012, 0, 0.0052, 1.6, 0.6, 0.95, 16)), white, m);
  const neck = s.group(new THREE.Vector3(0.0105, 0.0022, 0), m);
  s.add(pipe([[-0.004, -0.001, 0], [0.004, 0.0015, 0], [0.01, 0.0055, 0], [0.0165, 0.0072, 0], [0.0205, 0.0076, 0]], (t) => 0.0042 - 0.0021 * Math.min(1, t * 1.5), { step: 0.002, sides: 12 }), white, neck);
  s.add(ball(0.0216, 0.0082, 0, 0.0034, 1.25, 1, 0.92, 16), white, neck); s.add(rod([0.0238, 0.0078, 0], [0.0302, 0.0062, 0], 0.0019, 0.0008), red, neck); s.add(fuse(...[-1, 1].map((z) => ball(0.0226, 0.0094, z * 0.0029, 0.0007, 1, 1, 1, 8))), black, neck);
  const wings = [-1, 1].map((z) => {
    const w = s.group(new THREE.Vector3(0.001, 0.0038, z * 0.0052), m), A = [], B = [];
    for (let i = 0; i < 6; i++) A.push(feather(0.0058 - i * 0.0026, z * (0.001 + 0.0005 * i), 0.0135 + 0.0016 * i, 0.0052, z * (Math.PI / 2 + 0.28 + i * 0.06) * -1 + (z > 0 ? 0 : 0)));
    const far = s.group(new THREE.Vector3(0, 0, z * 0.0125), w); for (let i = 0; i < 7; i++) B.push(feather(0.006 - i * 0.0021, 0, 0.0185 - 0.0012 * i, 0.0043, -z * (Math.PI / 2 + 0.12 + i * 0.15)));
    s.add(fuse(...A, ball(0.004, 0, z * 0.006, 0.0032, 1.1, 0.5, 2.2, 12)), white, w); s.add(fuse(...B), grey, far); return { w, far, z };
  });
  return (t, v = 1) => { const f = Math.sin(t * 7.5) * v; for (const { w, far, z } of wings) { w.rotation.x = -z * (0.16 + 0.62 * f); far.rotation.x = -z * (-0.1 + 0.55 * Math.sin(t * 7.5 - 0.9) * v); } m.position.y = -0.0022 * f; neck.rotation.z = 0.07 * Math.sin(t * 7.5 + 1.2) * v; };
}
function prey(s, g, i) {
  const m = s.group(new THREE.Vector3(0, 0.017, 0), g), beat = swan(s, m, { body: '#9a8c78', tip: '#4e463c', beak: '#e07a20', k: 0.95 });
  return (t) => { beat(t * 1.1 + i * 1.3, 0.85); m.position.y = 0.018 + 0.004 * Math.sin(t * 2 + i * 2); m.rotation.y = 0.22 * Math.sin(t * 0.9 + i); };
}
/** L'ours : debout, chemise de lin à broderies rouges, un panier au dos ; il lève les pattes quand on le frappe. */
function colossus(s, g) {
  const fur = s.mat('#4a2c18', { rough: 0.85 }), dark = s.mat('#2a180e', { rough: 0.8 }), snout = s.mat('#a8794a', { rough: 0.7 }), linen = s.mat('#efe6d2', { rough: 0.7 }), red = s.mat('#a8261c', { rough: 0.55 }), black = s.mat('#100c0a', { rough: 0.15 }), straw = s.mat('#b98a42', { rough: 0.6 }), white = s.mat('#f6f0e0', { rough: 0.3 });
  s.add(fuse(...[-1, 1].flatMap((x) => [ball(x * 0.0088, 0.0085, 0, 0.0082, 0.95, 1.2, 1), ball(x * 0.0095, 0.0032, 0.0042, 0.0062, 0.95, 0.55, 1.45)])), fur, g);
  s.add(turned([[0.0172, 0.0095], [0.0186, 0.0115], [0.0182, 0.021], [0.0165, 0.034], [0.0138, 0.0435], [0.007, 0.0475]], null, 36).scale(1, 1, 0.86), linen, g);
  for (const [y, r] of [[0.0125, 0.0189], [0.0155, 0.0188]]) s.add(new THREE.TorusGeometry(r, 0.0008, 6, 44).rotateX(Math.PI / 2).scale(1, 1, 0.86).translate(0, y, 0), red, g);
  s.add(fuse(...Array.from({ length: 22 }, (_, i) => { const a = (i * Math.PI) / 11; return ball(0.0189 * Math.cos(a), 0.014, 0.0163 * Math.sin(a), 0.0009, 1, 1, 1, 6); })), red, g); s.add(fuse(rod([0, 0.0165, 0.0162], [0, 0.043, 0.0118], 0.0015), ...[0, 1, 2, 3].map((i) => ball(0, 0.02 + i * 0.006, 0.0166 - i * 0.0011, 0.0016, 1, 1, 0.6, 10))), red, g);
  s.add(new THREE.TorusGeometry(0.0176, 0.0015, 7, 40).rotateX(Math.PI / 2).scale(1, 1, 0.88).translate(0, 0.0245, 0), red, g); s.add(rod([0.006, 0.024, 0.0152], [0.0085, 0.013, 0.0165], 0.0016, 0.0022), red, g);
  s.add(fuse(turned([[0.0078, 0.02], [0.0102, 0.024], [0.0112, 0.041], [0.0104, 0.0422], [0.0096, 0.041]], null, 26).translate(0, 0, -0.0185), ...[0.026, 0.0315, 0.037].map((y) => new THREE.TorusGeometry(0.0108, 0.0009, 6, 28).rotateX(Math.PI / 2).translate(0, y, -0.0185))), straw, g);
  const head = s.group(new THREE.Vector3(0, 0.0545, 0.0015), g);
  s.add(fuse(ball(0, 0, 0, 0.0126, 1.02, 0.95, 0.95, 28), ball(-0.0062, -0.0035, 0.004, 0.0068), ball(0.0062, -0.0035, 0.004, 0.0068), ...[-1, 1].map((x) => ball(x * 0.0092, 0.0098, -0.0005, 0.0043, 1, 1, 0.6))), fur, head);
  s.add(fuse(...[-1, 1].map((x) => ball(x * 0.0092, 0.0098, 0.0014, 0.0026, 1, 1, 0.5))), snout, head); s.add(ball(0, -0.0034, 0.0102, 0.0062, 0.95, 0.78, 1.1, 20), snout, head); s.add(ball(0, -0.0006, 0.0166, 0.0024, 1.25, 0.85, 0.8, 14), black, head);
  const mouth = s.group(new THREE.Vector3(0, -0.0068, 0.0082), head); s.add(ball(0, 0, 0.002, 0.0044, 0.9, 0.4, 1.1, 14), dark, mouth);
  s.add(fuse(...[-1, 1].map((x) => ball(x * 0.0047, 0.0038, 0.0108, 0.0015, 1, 1, 0.7, 12))), black, head); s.add(fuse(...[-1, 1].map((x) => ball(x * 0.0043, 0.0044, 0.0118, 0.0005, 1, 1, 1, 6))), white, head);
  const arms = [-1, 1].map((x) => { const a = s.group(new THREE.Vector3(x * 0.0135, 0.0405, 0.001), g); s.add(rod([0, 0, 0], [x * 0.0075, -0.0125, 0.0035], 0.0062, 0.0056, 16), linen, a); s.add(new THREE.TorusGeometry(0.0057, 0.0011, 6, 20).rotateX(Math.PI / 2).rotateZ(x * 0.55).translate(x * 0.0072, -0.0118, 0.0033), red, a); s.add(fuse(rod([x * 0.0074, -0.0122, 0.0034], [x * 0.0098, -0.0205, 0.0088], 0.005, 0.0045, 14), ball(x * 0.0101, -0.0218, 0.0102, 0.0056, 1, 0.9, 1.1)), fur, a); s.add(fuse(...[-1, 0, 1].map((q) => rod([x * 0.0101 + q * 0.0027, -0.023, 0.0146], [x * 0.0101 + q * 0.003, -0.0262, 0.0172], 0.0009, 0.0002, 6))), black, a); return a; });
  return (t, k) => { g.scale.y = 1 + 0.012 * Math.sin(t * 2.1); head.rotation.set(-0.35 * k, 0.32 * Math.sin(t * 0.9), 0.08 * Math.sin(t * 1.7)); mouth.rotation.x = 0.1 + 0.55 * k + 0.08 * Math.max(0, Math.sin(t * 1.3)); arms.forEach((a, i) => { const x = i ? 1 : -1; a.rotation.z = x * (0.1 + 0.1 * Math.sin(t * 1.9 + i) + 1.7 * k); a.rotation.x = -0.25 * Math.sin(t * 1.9 + i * 3) - 0.6 * k; }); };
}
void O;
export const figures = { prey, colossus, look: { gun: '#8a3a22', mirror: [[0.95, 0.72, 0.3], [0.3, 0.75, 0.9]], claw: ['#d99a2e', '#3a2414'] } };
