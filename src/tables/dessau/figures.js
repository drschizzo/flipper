// Les figures, abstraites elles aussi : des points qui portent leur anneau, et le contrepoids, un mobile qui s'est levé.
import * as THREE from 'three/webgpu';
import { AXIS as O } from '../../kit/cabinet.js';
import { ball3, box, fuse, hoop, standing, tube, turned } from '../../view/geo.js';

const HUE = ['#cf2a1c', '#f3b50a', '#1f4ea6', '#e5701e', '#5b3a86'];
/** Un point : une bille laquée sur sa tige, un anneau penché qui tourne autour. */
function prey(s, g, i) {
  const c = s.mat(HUE[i % 5], { rough: 0.14 }), ink = s.mat('#16150f', { rough: 0.15 }), white = s.mat('#f3ecda', { rough: 0.4 });
  s.add(turned([[0.0085, 0], [0.0085, 0.0014], [0.0022, 0.0026], [0.0014, 0.004], [0.0014, 0.017]], null, 30), ink, g);
  const head = s.group(new THREE.Vector3(0, 0.0245, 0), g);
  s.add([() => ball3(O, 0, 0, 0.0088, { n: 30 }), () => turned([[0.0098, -0.0065], [0.0098, -0.0058], [0, 0.0118]], null, 36), () => box(O - 0.0068, -0.0068, -0.0068, O + 0.0068, 0.0068, 0.0068)][i % 3](), c, head);
  const ring = s.group(new THREE.Vector3(), head); s.add(hoop(O, 0, 0, 0.0142, 0.0011, 'z', { n: 52 }), ink, ring); s.add(ball3(O + 0.0142, 0, 0, 0.0029, { n: 16 }), white, ring);
  return (t) => { const p = t * 3 + i * 1.9; g.position.y += 0.003 * Math.max(0, Math.sin(p * 1.6)); ring.rotation.set(0.5 * Math.sin(p * 0.6), p * 1.5, 0.35); head.rotation.y = p * 0.5; };
}
/** Le contrepoids : un cône noir ; sur sa pointe, un fléau où pèsent un disque et une sphère ; un arc le coiffe. */
function colossus(s, g) {
  const m = (c, rough = 0.15) => s.mat(c, { rough }), ink = m('#16150f'), red = m('#cf2a1c'), blue = m('#1f4ea6'), yellow = m('#f3b50a'), white = m('#f3ecda', 0.4), pink = m('#ea9da4'), steel = s.mat([0.78, 0.78, 0.76], { metal: true, rough: 0.2 });
  s.add(turned([[0.0205, 0], [0.0205, 0.0035], [0.0192, 0.0045], [0, 0.0045]], null, 48), white, g);
  s.add(turned([[0.0168, 0.0045], [0.0166, 0.0055], [0.0022, 0.044], [0, 0.0445]], null, 48), ink, g);
  for (const [z, r] of [[0.0135, 0.0136], [0.0205, 0.0111], [0.0275, 0.0084]]) s.add(hoop(O, 0, z, r, 0.0009, 'z', { n: 44 }), white, g);
  const beam = s.group(new THREE.Vector3(0, 0.0455, 0), g);
  s.add(ball3(O, 0, 0, 0.0036, { n: 20 }), steel, beam);
  s.add(tube([[O - 0.026, 0, 0], [O + 0.026, 0, 0]], 0.0015, { sides: 9, step: 0.004 }), ink, beam);
  const disc = s.group(new THREE.Vector3(-0.0245, 0.001, 0), beam); s.add(turned([[0.0128, -0.0018], [0.0128, 0.0018], [0, 0.0018]], null, 44).rotateX(Math.PI / 2), red, disc); s.add(turned([[0.0074, 0.0018], [0.0074, 0.0028], [0, 0.0028]], null, 34).rotateX(Math.PI / 2), ink, disc);
  const eye = s.lamp(turned([[0.0036, 0.0028], [0.0036, 0.0038], [0, 0.0038]], null, 24).rotateX(Math.PI / 2), [1, 0.72, 0.1], disc, 0.6).level;
  s.add(ball3(O + 0.0245, 0, 0, 0.0092, { n: 30 }), blue, beam);
  const crown = s.group(new THREE.Vector3(0, 0.003, 0), beam);
  s.add(fuse(...[0.0125, 0.017, 0.0215].map((r) => tube(Array.from({ length: 25 }, (_, i) => { const a = 0.35 + (i / 24) * 2.44; return [O + r * Math.cos(a), 0, r * Math.sin(a)]; }), 0.0012, { sides: 8 }))), ink, crown);
  s.add(standing([[O - 0.0062, 0.001], [O + 0.0062, 0.001], [O, 0.0112]], -0.0012, 0.0024), yellow, crown); s.add(ball3(O, 0, 0.0262, 0.0042, { n: 20 }), pink, crown);
  return (t, k) => { beam.rotation.z = 0.24 * Math.sin(t * 1.5) + 0.7 * k * Math.sin(t * 20); beam.rotation.y = 0.45 * Math.sin(t * 0.6); crown.rotation.z = -0.5 * beam.rotation.z; disc.rotation.z = t * 1.2; eye.value = 0.6 + 0.4 * Math.sin(t * 4) + 1.5 * k; };
}
export const figures = { prey, colossus, look: { gun: '#1f4ea6', mirror: [[0.35, 0.62, 1], [1, 0.4, 0.3]], claw: ['#16150f', '#cf2a1c'] } };
