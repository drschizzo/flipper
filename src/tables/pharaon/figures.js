// Les figures de la tombe : chats sacrés de bronze qui trottinent, et un colosse de granit assis sur son trône.
import * as THREE from 'three/webgpu';
import { AXIS } from '../../kit/cabinet.js';
import { hoop, slab, tube, turned } from '../../view/geo.js';

const O = AXIS, ball = (x, y, z, r, a = 1, b = 1, c = 1) => new THREE.SphereGeometry(r, 22, 15).scale(a, b, c).translate(x, y, z);
/** Chat de bronze, assis, boucles d'or et collier. */
function prey(s, g, i) {
  const bronze = s.mat([[0.36, 0.27, 0.2], [0.3, 0.36, 0.32], [0.42, 0.28, 0.17]][i % 3], { metal: true, rough: 0.24 }), gold = s.mat([0.95, 0.66, 0.22], { metal: true, rough: 0.18 }), lapis = s.mat('#1d4f9e', { rough: 0.2 }), body = s.group(new THREE.Vector3(), g);
  s.add(turned([[0.0092, 0], [0.0104, 0.0035], [0.0095, 0.009], [0.0072, 0.0165], [0.0054, 0.0225], [0.0042, 0.026], [0, 0.0265]], null, 28, 0.0002).scale(0.86, 1, 1).translate(0, 0, -0.0018), bronze, body);
  for (const m of [-1, 1]) { s.add(ball(m * 0.0068, 0.0052, 0.0005, 0.0056, 0.62, 1, 1.25), bronze, body); s.add(tube([[O + m * 0.0034, -0.0042, 0.0165], [O + m * 0.0036, -0.0076, 0.0075], [O + m * 0.0036, -0.0082, 0.0012]], (t) => 0.0025 - 0.0008 * t, { sides: 10, step: 0.0015 }), bronze, body); s.add(ball(m * 0.0036, 0.0013, 0.0098, 0.002, 0.95, 0.65, 1.5), bronze, body); }
  const tail = s.group(new THREE.Vector3(0.0062, 0.0022, -0.0065), body); s.add(tube([[O, 0, 0], [O + 0.0072, 0.0015, 0.001], [O + 0.0095, 0.001, 0.0075], [O + 0.0075, 0, 0.0125]], (t) => 0.0014 - 0.0004 * t, { sides: 9, step: 0.0012 }), bronze, tail);
  s.add(turned([[0.0062, 0.0196], [0.0068, 0.0208], [0.0058, 0.0226]], null, 26, 0.0002).translate(0, 0, -0.0008), gold, body); s.add(turned([[0.0074, 0.0178], [0.0072, 0.0194]], null, 26, 0.0002).translate(0, 0, -0.0004), lapis, body);
  const head = s.group(new THREE.Vector3(0, 0.0288, 0.0012), body);
  s.add(ball(0, 0, 0, 0.0062, 1, 0.92, 0.95), bronze, head); s.add(ball(0, -0.0018, 0.0052, 0.0027, 1.15, 0.8, 0.9), bronze, head);
  for (const m of [-1, 1]) { s.add(tube([[O + m * 0.0034, 0, 0.0038], [O + m * 0.0046, 0, 0.0078], [O + m * 0.0051, 0, 0.0112]], (t) => 0.0004 + 0.0025 * (1 - t), { sides: 10, step: 0.0012 }), bronze, head); s.add(hoop(O + m * 0.0061, 0, 0.0062, 0.0015, 0.0005, 'x', { n: 16 }), gold, head); s.add(ball(m * 0.0026, 0.001, 0.0051, 0.0013, 1.15, 0.8, 0.6), gold, head); }
  return (t) => { const q = t * 7 + i * 2; body.position.y = 0.0028 * Math.abs(Math.sin(q)); body.rotation.z = 0.08 * Math.sin(q); head.rotation.y = 0.45 * Math.sin(t * 1.7 + i * 2); tail.rotation.y = 0.5 * Math.sin(t * 3 + i); };
}
/** Colosse de granit, mains sur les genoux ; ses yeux s'allument, la pierre gronde. */
function colossus(s, g) {
  const stone = s.mat('#8f5a42', { rough: 0.55 }), dark = s.mat('#4a3128', { rough: 0.6 }), pale = s.mat('#b98a68', { rough: 0.5 }), lapis = s.mat('#1d4f9e', { rough: 0.3 }), gold = s.mat([0.95, 0.66, 0.22], { metal: true, rough: 0.22 }), at = (m, x, y, z) => m.translate(x, y, z);
  s.add(at(slab(0.043, 0.005, 0.04), 0, 0.0025, 0.002), dark, g); s.add(at(slab(0.036, 0.0205, 0.019), 0, 0.015, -0.0065), stone, g); s.add(at(slab(0.036, 0.0135, 0.0045), 0, 0.0295, -0.0142), stone, g);
  for (const m of [-1, 1]) { s.add(tube([[O + m * 0.0078, -0.0165, 0.0062], [O + m * 0.0078, -0.0158, 0.0215]], (t) => 0.0048 + 0.0008 * t, { sides: 16, step: 0.003 }), pale, g); s.add(tube([[O + m * 0.0078, 0.004, 0.0252], [O + m * 0.0078, -0.0158, 0.0238]], (t) => 0.0066 - 0.0008 * t, { sides: 16, step: 0.003 }), pale, g); s.add(ball(m * 0.0078, 0.0068, 0.0205, 0.0036, 1.1, 0.7, 1.7), pale, g); }
  s.add(at(slab(0.0125, 0.0175, 0.003), 0, 0.0145, 0.0135), stone, g);
  const top = s.group(new THREE.Vector3(0, 0.026, -0.001), g);
  s.add(turned([[0.0098, 0], [0.0088, 0.0055], [0.0112, 0.0125], [0.0138, 0.0175], [0.0125, 0.0208], [0.0062, 0.0228], [0, 0.0232]], null, 32, 0.0003).scale(1.08, 1, 0.72), pale, top);
  for (const [r, y, m] of [[0.0098, 0.0212, lapis], [0.0112, 0.0202, gold], [0.0125, 0.0188, lapis]]) s.add(hoop(O, 0, y, r, 0.0011, 'z', { n: 40 }).scale(1.08, 1, 0.74), m, top);
  s.add(hoop(O, 0, 0.0015, 0.0099, 0.0013, 'z', { n: 40 }).scale(1.08, 1, 0.74), gold, top);
  const arms = [-1, 1].map((m) => { const a = s.group(new THREE.Vector3(m * 0.0142, 0.0178, 0), top); s.add(ball(0, 0, 0, 0.0047, 1, 1, 0.95), pale, a); s.add(tube([[O, 0, 0], [O + m * 0.0012, 0.001, -0.0125], [O - m * 0.0032, -0.0165, -0.0138]], (t) => 0.0042 - 0.0008 * t, { sides: 14, step: 0.002 }), pale, a); s.add(ball(-m * 0.0038, -0.0138, 0.0182, 0.0036, 1.1, 0.6, 1.4), pale, a); return a; });
  const head = s.group(new THREE.Vector3(0, 0.0325, 0.0008), top);
  s.add(ball(0, 0, 0.0012, 0.0078, 0.92, 1.1, 0.95), pale, head);
  s.add(turned([[0.0148, -0.0098], [0.0142, -0.004], [0.0118, 0.0032], [0.0096, 0.0078], [0.0055, 0.0098], [0, 0.0102]], null, 34, 0.0002).scale(1, 1, 0.66).translate(0, 0, -0.0034), stone, head);
  for (const m of [-1, 1]) { s.add(tube([[O + m * 0.0104, -0.0028, 0.0012], [O + m * 0.0122, -0.0042, -0.0068], [O + m * 0.0082, -0.0078, -0.0148]], (t) => 0.0034 - 0.0006 * t, { sides: 12, step: 0.0015 }), stone, head); for (let i = 0; i < 5; i++) s.add(hoop(O + m * (0.0112 + 0.0006 * Math.sin(i)), -0.0036 - i * 0.0006, -0.002 - i * 0.0026, 0.0036, 0.0006, 'z', { n: 16 }), i % 2 ? gold : lapis, head); }
  s.add(ball(0, -0.0004, 0.0092, 0.0016, 0.75, 1.5, 0.9), pale, head); s.add(ball(0, -0.0042, 0.008, 0.0019, 1.4, 0.42, 0.7), dark, head); s.add(tube([[O, -0.0078, -0.0072], [O, -0.0088, -0.0132]], 0.0015, { sides: 9 }), stone, head);
  s.add(tube([[O, -0.0062, 0.0062], [O, -0.0082, 0.0088], [O, -0.0078, 0.0118], [O, -0.0098, 0.0142]], (t) => 0.0011 + 0.0008 * Math.sin(Math.PI * t), { sides: 9, step: 0.0008 }), gold, head);
  const eyes = [-1, 1].map((m) => s.lamp(ball(m * 0.0032, 0.0022, 0.0078, 0.0014, 1.4, 0.75, 0.7), [1, 0.6, 0.18], head, 0.4).level);
  return (t, k) => { head.rotation.set(-0.3 * k, 0.28 * Math.sin(t * 0.7), 0.03 * Math.sin(t)); top.rotation.set(-0.08 * k, 0.05 * Math.sin(t * 0.9), 0.02 * Math.sin(t * 27) * k); arms.forEach((a, i) => (a.rotation.x = -0.75 * k * Math.abs(Math.sin(t * 6 + i * 1.6)))); for (const e of eyes) e.value = 0.55 + 0.25 * Math.sin(t * 3) + 1.6 * k; };
}
export const figures = { prey, colossus, look: { gun: '#8a5a2c', mirror: [[1, 0.62, 0.22], [0.3, 0.72, 0.95]] } };
