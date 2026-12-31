// Les figures de la Manche : les poules de l'auberge, et le géant Caraculiambro, seigneur de l'île Malindrania.
import * as THREE from 'three/webgpu';
import { AXIS } from '../../kit/cabinet.js';
import { fuse, tube, turned } from '../../view/geo.js';

const O = AXIS;
const ball = (x, y, z, r, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 22, 16).scale(sx, sy, sz).translate(x, y, z);
const limb = (p, r0, r1 = r0, step = 0.0015) => tube(p.map(([x, y, z]) => [O + x, -z, y]), (t) => r0 + (r1 - r0) * t, { sides: 11, step });
/** Poule : elle picore, court et s'ébouriffe. */
function prey(s, g, i) {
  const down = s.mat(['#b9632a', '#efe6d2', '#5a3522', '#d89a48', '#8f3a1e'][i % 5], { rough: 0.7 }), tail = s.mat(['#2f4a3c', '#c9b792', '#231a18', '#7a4a20', '#26384a'][i % 5], { rough: 0.4 }), red = s.mat('#c42a1c', { rough: 0.4 }), foot = s.mat('#e0a030', { rough: 0.4 }), dark = s.mat('#140f0c', { rough: 0.2 });
  s.add(fuse(ball(0, 0.0145, 0, 0.0092, 1.25, 1, 0.92), limb([[0.0055, 0.0165, 0], [0.0092, 0.0215, 0], [0.0098, 0.026, 0]], 0.0062, 0.0034)), down, g);
  s.add(fuse(...Array.from({ length: 7 }, (_, j) => limb([[-0.0072, 0.0165, (j - 3) * 0.0011], [-0.0145, 0.0225 + (3 - Math.abs(j - 3)) * 0.001, (j - 3) * 0.0019], [-0.019, 0.0205 + (3 - Math.abs(j - 3)) * 0.0026, (j - 3) * 0.0026]], 0.0021, 0.0009))), tail, g);
  s.add(fuse(...[-1, 1].flatMap((z) => [limb([[0.0012, 0.0075, z * 0.0034], [0.002, 0.0008, z * 0.0036]], 0.0011, 0.0009), ...[-0.6, 0, 0.6].map((a) => limb([[0.002, 0.0008, z * 0.0036], [0.002 + 0.0042 * Math.cos(a), 0.0007, z * 0.0036 + 0.0042 * Math.sin(a)]], 0.0009, 0.0006))])), foot, g);
  const head = s.group(new THREE.Vector3(0.01, 0.0268, 0), g);
  s.add(ball(0, 0.001, 0, 0.0036, 1.1, 1, 0.92), down, head); s.add(limb([[0.003, 0.0008, 0], [0.0068, -0.0004, 0]], 0.0014, 0.0004), foot, head);
  s.add(fuse(...[[0.0018, 0.0046, 0.0013], [-0.0002, 0.0052, 0.0016], [-0.0021, 0.0046, 0.0014]].map(([x, y, r]) => ball(x, y, 0, r, 1, 1.3, 0.5)), ball(0.0032, -0.0026, 0, 0.0013, 0.8, 1.5, 0.7)), red, head); s.add(fuse(ball(0.0018, 0.0016, 0.003, 0.0007), ball(0.0018, 0.0016, -0.003, 0.0007)), dark, head);
  const wings = [-1, 1].map((z) => { const w = s.group(new THREE.Vector3(0.001, 0.0185, z * 0.0078), g); s.add(ball(-0.002, -0.0035, z * 0.0008, 0.0062, 1.25, 0.82, 0.32), down, w); s.add(ball(-0.0072, -0.0042, z * 0.0008, 0.0036, 1.5, 0.7, 0.3), tail, w); return w; });
  return (t) => { const f = Math.max(0, Math.sin(t * 1.4 + i * 1.7)); wings.forEach((w, k) => (w.rotation.x = (k ? -1 : 1) * f * (0.6 + 0.6 * Math.sin(t * 30)))); head.rotation.z = -0.9 * Math.max(0, Math.sin(t * 6 + i * 2)) * (1 - f); head.position.y = 0.0268 - 0.004 * Math.max(0, Math.sin(t * 6 + i * 2)) * (1 - f); g.position.y += 0.006 * f * Math.abs(Math.sin(t * 15)); };
}
/** Caraculiambro : colosse d'osier et de toile, comme aux processions ; masque peint, barbe de chanvre, massue. */
function colossus(s, g) {
  const robe = s.mat('#94271f', { rough: 0.55 }), trim = s.mat('#e2b44e', { rough: 0.4 }), blue = s.mat('#2c4f92', { rough: 0.45 }), flesh = s.mat('#d89a70', { rough: 0.35 }), hemp = s.mat('#5a3a20', { rough: 0.8 }), white = s.mat('#f6ecd4', { rough: 0.3 }), wood = s.mat('#7a4a26', { rough: 0.5 }), dark = s.mat('#140f0c', { rough: 0.3 });
  s.add(turned([[0.0205, 0], [0.0208, 0.0016], [0.0158, 0.02], [0.013, 0.031], [0.0138, 0.0405], [0.0108, 0.0465], [0, 0.0485]], null, 36), robe, g);
  s.add(fuse(turned([[0.0209, 0.0016], [0.0206, 0.0048]], null, 36), turned([[0.0143, 0.0275], [0.0139, 0.0312]], null, 36), ...Array.from({ length: 5 }, (_, i) => ball(0, 0.0345 + i * 0.0024, 0.0142 - i * 0.0004, 0.0009))), trim, g);
  s.add(turned([[0.0152, 0.0362], [0.0158, 0.038], [0.0128, 0.0455], [0.0075, 0.049]], null, 32), blue, g);
  const head = s.group(new THREE.Vector3(0, 0.0575, 0), g);
  s.add(fuse(ball(0, 0, 0, 0.0104, 0.96, 1.06, 0.92), ball(0, -0.0012, 0.0102, 0.0025, 0.9, 1.35, 1.1), ...[-1, 1].flatMap((m) => [ball(m * 0.0054, -0.0024, 0.0072, 0.0026), ball(m * 0.0101, 0, 0, 0.0026, 0.5, 1.2, 0.9)])), flesh, head);
  s.add(fuse(...Array.from({ length: 21 }, (_, i) => { const a = -1.45 + (i * 2.9) / 20; return limb([[0.0088 * Math.sin(a), -0.0042, 0.0082 * Math.cos(a)], [0.0098 * Math.sin(a), -0.011, 0.0108 * Math.cos(a)], [0.0072 * Math.sin(a), -0.0178 - 0.0025 * Math.cos(a * 2), 0.0104 * Math.cos(a)]], 0.0019, 0.0007); }), ...[-1, 1].map((m) => limb([[m * 0.0008, -0.0042, 0.0112], [m * 0.0045, -0.0052, 0.0108], [m * 0.0088, -0.0024, 0.0092]], 0.0017, 0.0006))), hemp, head);
  const brows = [-1, 1].map((m) => { const b = s.group(new THREE.Vector3(m * 0.0043, 0.0052, 0.0092), head); s.add(limb([[-0.0034, m * -0.0009, 0], [0, 0.0006, 0.0006], [0.0034, m * 0.0009, -0.0012]], 0.0014), hemp, b); return b; });
  const eyes = [-1, 1].map((m) => { s.add(ball(m * 0.0042, 0.0022, 0.0078, 0.0027), white, head); const l = s.lamp(ball(m * 0.0042, 0.0021, 0.0098, 0.0014), [1, 0.4, 0.06], head, 0.5).level; return l; });
  s.add(fuse(ball(0, -0.0056, 0.0098, 0.0023, 1.5, 0.7, 0.5)), dark, head);
  // Bonnet de moulin : chaume conique, et quatre petites ailes au front.
  s.add(turned([[0.0118, 0.0052], [0.0122, 0.0064], [0.0068, 0.0142], [0.001, 0.0212], [0, 0.0214]], null, 30), s.mat('#b98d47', { rough: 0.8 }), head);
  const mill = s.group(new THREE.Vector3(0, 0.0105, 0.0108), head); s.add(fuse(...[0, 1, 2, 3].map((i) => fuse(limb([[0, 0, 0], [0, 0.0098, 0]], 0.0006), new THREE.BoxGeometry(0.0028, 0.0068, 0.0004).translate(0.0016, 0.0062, 0)).rotateZ((i * Math.PI) / 2))), white, mill); s.add(ball(0, 0, 0.0005, 0.0012), trim, mill);
  const arms = [-1, 1].map((m) => { const a = s.group(new THREE.Vector3(m * 0.0128, 0.0435, 0), g); s.add(fuse(ball(0, 0, 0, 0.0052), limb([[0, 0, 0], [m * 0.0078, -0.0088, 0.0036], [m * 0.0074, -0.0082, 0.0132]], 0.0046, 0.004)), robe, a); s.add(fuse(ball(m * 0.0074, -0.0078, 0.0162, 0.0041)), flesh, a); return a; });
  s.add(fuse(limb([[0.0074, -0.0175, 0.0168], [0.0074, 0.0015, 0.0168], [0.0078, 0.0205, 0.0158]], 0.0019, 0.0048), ball(0.0078, 0.021, 0.0158, 0.0048)), wood, arms[1]);
  return (t, k) => { head.rotation.set(0.08 * Math.sin(t * 1.7) - 0.45 * k, 0.35 * Math.sin(t * 0.9), 0.05 * Math.sin(t * 2.3)); mill.rotation.z = -t * (2 + 9 * k); arms[1].rotation.x = -0.5 + 0.45 * Math.sin(t * 2.6) - 0.9 * k; arms[0].rotation.x = 0.2 * Math.sin(t * 2.1 + 1) - 0.8 * k; brows.forEach((b, i) => (b.rotation.z = (i ? 1 : -1) * (0.15 + 0.35 * k))); for (const e of eyes) e.value = 0.4 + 0.2 * Math.sin(t * 3.1) + 1.6 * k; };
}
export const figures = { prey, colossus, look: { gun: '#94271f', mirror: [[0.75, 0.85, 1], [1, 0.8, 0.4]], claw: ['#4a2d1a', '#e2b44e'] } };
