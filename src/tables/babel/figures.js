// Les figures de Babel : les oies du marché d'Anvers, et Nemrod, roi bâtisseur, en géant de cortège flamand.
import * as THREE from 'three/webgpu';
import { AXIS } from '../../kit/cabinet.js';
import { fuse, slab, tube, turned } from '../../view/geo.js';

const O = AXIS;
const ball = (x, y, z, r, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 22, 16).scale(sx, sy, sz).translate(x, y, z);
const limb = (p, r0, r1 = r0, step = 0.0015) => tube(p.map(([x, y, z]) => [O + x, -z, y]), (t) => r0 + (r1 - r0) * t, { sides: 11, step });
/** Oie : elle se dandine, tend le cou et siffle. */
function prey(s, g, i) {
  const down = s.mat(['#f6f1e4', '#f6f1e4', '#a59a88', '#ece2cc', '#8d8272'][i % 5], { rough: 0.7 }), wing = s.mat(['#ded6c4', '#c9c0ae', '#6f6558', '#cfc2a4', '#5c5348'][i % 5], { rough: 0.6 }), beak = s.mat('#e07a22', { rough: 0.35 }), dark = s.mat('#140f0c', { rough: 0.2 });
  const body = s.group(new THREE.Vector3(), g);
  s.add(fuse(ball(-0.001, 0.0138, 0, 0.0088, 1.45, 0.95, 0.95), limb([[-0.0105, 0.0142, 0], [-0.0165, 0.0186, 0]], 0.0048, 0.0014)), down, body);
  s.add(fuse(...[-1, 1].flatMap((z) => [limb([[0, 0.0075, z * 0.0034], [0.0006, 0.0012, z * 0.0038]], 0.0012, 0.0011), ball(0.0024, 0.0007, z * 0.0038, 0.0024, 1.3, 0.28, 1)])), beak, g);
  const neck = s.group(new THREE.Vector3(0.0085, 0.0168, 0), body);
  s.add(fuse(limb([[-0.0025, -0.002, 0], [0.0032, 0.0042, 0], [0.0026, 0.0112, 0], [0.0046, 0.0162, 0]], 0.0042, 0.0024), ball(0.0054, 0.0172, 0, 0.0031, 1.2, 0.95, 0.92)), down, neck);
  s.add(fuse(limb([[0.0078, 0.017, 0], [0.0128, 0.0157, 0]], 0.0018, 0.0009), ball(0.0078, 0.0186, 0, 0.0011)), beak, neck); s.add(fuse(ball(0.0062, 0.0182, 0.0027, 0.0006), ball(0.0062, 0.0182, -0.0027, 0.0006)), dark, neck);
  const wings = [-1, 1].map((z) => { const w = s.group(new THREE.Vector3(0.003, 0.0185, z * 0.0074), body); s.add(fuse(ball(-0.0045, -0.004, z * 0.0009, 0.0062, 1.45, 0.8, 0.3), ...[0, 1, 2].map((k) => ball(-0.0108 - k * 0.0012, -0.0036 - k * 0.0014, z * 0.0012, 0.0034, 1.6, 0.4, 0.3))), wing, w); return w; });
  return (t) => { const f = Math.max(0, Math.sin(t * 1.2 + i * 1.9)); body.rotation.x = 0.13 * Math.sin(t * 9 + i); wings.forEach((w, k) => (w.rotation.x = (k ? -1 : 1) * f * (0.8 + 0.7 * Math.sin(t * 21)))); neck.rotation.z = -0.75 * f + 0.12 * Math.sin(t * 5 + i); neck.rotation.y = 0.5 * Math.sin(t * 1.7 + i * 2) * (1 - f); };
}
/** Nemrod : géant d'osier des cortèges ; manteau, col d'hermine, couronne en tour, équerre et maillet. */
function colossus(s, g) {
  const robe = s.mat('#8c2b20', { rough: 0.55 }), blue = s.mat('#35586c', { rough: 0.5 }), trim = s.mat('#e2b44e', { rough: 0.35 }), flesh = s.mat('#c68a62', { rough: 0.4 }), beard = s.mat('#33231a', { rough: 0.75 }), fur = s.mat('#f3ead6', { rough: 0.8 }), wood = s.mat('#7a4a26', { rough: 0.5 }), dark = s.mat('#140f0c', { rough: 0.3 }), stone = s.mat('#d9a87f', { rough: 0.8 });
  s.add(fuse(...Array.from({ length: 16 }, (_, i) => { const a = (i * Math.PI) / 8; return limb([[0.0186 * Math.cos(a), 0.0004, 0.0186 * Math.sin(a)], [0.0148 * Math.cos(a), 0.02, 0.0148 * Math.sin(a)], [0.0112 * Math.cos(a), 0.041, 0.0112 * Math.sin(a)]], 0.0042, 0.0028, 0.003); }), turned([[0.0125, 0.03], [0.0128, 0.041], [0.0098, 0.0468], [0, 0.0485]], null, 32)), robe, g);
  s.add(fuse(limb([[0, 0.002, 0.0226], [0, 0.02, 0.0186], [0, 0.04, 0.0148]], 0.0034, 0.0022)), blue, g);
  s.add(fuse(...Array.from({ length: 6 }, (_, i) => ball(0, 0.006 + i * 0.0062, 0.0256 - i * 0.0015, 0.0012)), turned([[0.0146, 0.0285], [0.0143, 0.0315]], null, 36)), trim, g);
  s.add(fuse(...Array.from({ length: 18 }, (_, i) => { const a = (i * Math.PI) / 9; return ball(0.0118 * Math.cos(a), 0.0438 + 0.0006 * (i % 2), 0.0118 * Math.sin(a), 0.0038, 1, 0.85, 1); })), fur, g);
  s.add(fuse(...Array.from({ length: 9 }, (_, i) => { const a = (i * Math.PI) / 4.5 + 0.17; return ball(0.0148 * Math.cos(a), 0.0432, 0.0148 * Math.sin(a), 0.0009, 1, 1.7, 1); })), dark, g);
  const head = s.group(new THREE.Vector3(0, 0.0572, 0), g);
  s.add(fuse(ball(0, 0, 0, 0.0099, 0.95, 1.1, 0.92), ball(0, -0.0006, 0.0098, 0.0021, 0.8, 1.6, 1.1), ...[-1, 1].flatMap((m) => [ball(m * 0.005, -0.002, 0.007, 0.0024), ball(m * 0.0095, 0, 0, 0.0024, 0.5, 1.2, 0.9)])), flesh, head);
  s.add(fuse(...Array.from({ length: 27 }, (_, i) => { const row = i % 3, a = -1.35 + (Math.floor(i / 3) * 2.7) / 8; return ball((0.0092 - row * 0.0007) * Math.sin(a), -0.0052 - row * 0.0036, (0.0094 + row * 0.0004) * Math.cos(a), 0.0024); }), ...[-1, 1].map((m) => limb([[m * 0.0006, -0.0038, 0.0108], [m * 0.0046, -0.0048, 0.0102], [m * 0.0078, -0.0026, 0.0082]], 0.0015, 0.0008))), beard, head);
  const brows = [-1, 1].map((m) => { const b = s.group(new THREE.Vector3(m * 0.0041, 0.0052, 0.0088), head); s.add(limb([[-0.0032, 0, 0], [0, 0.0007, 0.0006], [0.0032, 0, -0.001]], 0.0012), beard, b); return b; });
  const eyes = [-1, 1].map((m) => { s.add(ball(m * 0.004, 0.0022, 0.0075, 0.0025), fur, head); return s.lamp(ball(m * 0.004, 0.0021, 0.0093, 0.0013), [1, 0.46, 0.08], head, 0.5).level; });
  s.add(fuse(ball(0, -0.0064, 0.0098, 0.0019, 1.6, 0.6, 0.5)), dark, head);
  // La couronne : une petite tour à arcades.
  s.add(fuse(turned([[0.0098, 0.0062], [0.0102, 0.0074], [0.0094, 0.0078]], null, 30)), trim, head);
  s.add(fuse(...[[0.0092, 0.0078, 0.0046], [0.0074, 0.0124, 0.0042], [0.0055, 0.0166, 0.0038]].map(([r, y, h]) => turned([[r, y], [r, y + h - 0.0006], [r + 0.0006, y + h - 0.0004], [r + 0.0006, y + h], [0, y + h]], null, 26))), stone, head);
  s.add(fuse(...[[0.0092, 0.0098, 14], [0.0074, 0.0143, 12], [0.0055, 0.0183, 9]].flatMap(([r, y, n]) => Array.from({ length: n }, (_, i) => { const a = (i * Math.PI * 2) / n; return ball(r * Math.cos(a), y, r * Math.sin(a), 0.00095, 0.8, 1.5, 0.8); }))), dark, head);
  const arms = [-1, 1].map((m) => { const a = s.group(new THREE.Vector3(m * 0.0122, 0.0415, 0), g); s.add(fuse(ball(0, 0, 0, 0.005), limb([[0, 0, 0], [m * 0.0076, -0.0084, 0.0036], [m * 0.0072, -0.0078, 0.0128]], 0.0044, 0.0046)), robe, a); s.add(turned([[0.0049, -0.001], [0.0053, 0], [0.0049, 0.001]], null, 20).rotateX(Math.PI / 2).translate(m * 0.0072, -0.0077, 0.0132), trim, a); s.add(ball(m * 0.0072, -0.0074, 0.0158, 0.0038), flesh, a); return a; });
  s.add(fuse(limb([[0.0072, -0.016, 0.0162], [0.0072, 0.0125, 0.0162]], 0.0015), slab(0.0148, 0.0078, 0.0078).translate(0.0072, 0.0152, 0.0162)), wood, arms[1]);
  s.add(fuse(slab(0.0024, 0.0195, 0.0018).translate(-0.0072, 0.001, 0.0185), slab(0.0125, 0.0024, 0.0018).translate(-0.0122, -0.0078, 0.0185)), trim, arms[0]);
  return (t, k) => { head.rotation.set(0.07 * Math.sin(t * 1.6) - 0.42 * k, 0.35 * Math.sin(t * 0.8), 0.05 * Math.sin(t * 2.1)); arms[1].rotation.x = -0.5 + 0.5 * Math.sin(t * 2.8) - 0.9 * k; arms[0].rotation.x = 0.18 * Math.sin(t * 1.9 + 1) - 0.7 * k; brows.forEach((b, i) => (b.rotation.z = (i ? 1 : -1) * (0.12 + 0.4 * k))); for (const e of eyes) e.value = 0.4 + 0.2 * Math.sin(t * 3.1) + 1.6 * k; };
}
export const figures = { prey, colossus, look: { gun: '#7d4d2c', mirror: [[0.8, 0.95, 0.9], [1, 0.8, 0.45]], claw: ['#5a3a22', '#c9a262'] } };
