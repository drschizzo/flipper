// Les figures : gazelles du désert, et le cavalier de cuivre qui garde la Ville de Cuivre.
import * as THREE from 'three/webgpu';
import { AXIS as O } from '../../kit/cabinet.js';
import { ball3, fuse, hoop, tube, turned } from '../../view/geo.js';
import { bone, egg, limb, local, melt, skin } from './sculpt.js';

const shape = (f, [a, b, c, d, e, g], step) => skin(local(f), [O + a, b, c, O + d, e, g], step), both = (f) => [f(-1), f(1)];
const cache = {};
const once = (k, f) => (cache[k] ??= f());

/** Gazelle, de profil : cou droit, cornes en lyre ; elle bondit. */
function prey(s, g, i) {
  const coat = s.mat(['#d79a5a', '#e2b478', '#c98448', '#dca468', '#efd2a0'][i % 5], { rough: 0.5 }), horn = s.mat('#2a1c18', { rough: 0.25 }), white = s.mat('#f4e8d0', { rough: 0.5 });
  const body = s.group(new THREE.Vector3(), g);
  s.add(once('gazelle', () => shape(melt(0.0028, egg([0, 0, 0.0195], [0.0108, 0.0042, 0.005]), egg([0.0065, 0, 0.0205], [0.0052, 0.0039, 0.0056]), egg([-0.0072, 0, 0.0205], [0.0056, 0.0042, 0.0056]), limb([[0.0095, 0, 0.0225, 0.0034], [0.0128, 0, 0.0285, 0.0022], [0.0138, 0, 0.0335, 0.0021]]), limb([[0.0138, 0, 0.0342, 0.0026], [0.0172, 0, 0.0328, 0.0018], [0.0196, 0, 0.0314, 0.0011]]), ...both((q) => bone([0.0125, q * 0.0016, 0.0352], [0.0098, q * 0.0042, 0.0372], 0.0011, 0.0005)), limb([[-0.0118, 0, 0.0215, 0.0013], [-0.0148, 0, 0.0208, 0.0009]])), [-0.017, -0.007, 0.012, 0.022, 0.007, 0.04], 0.0008)), coat, body);
  s.add(once('ventre', () => fuse(ball3(O - 0.0005, 0, 0.0168, 0.0035, { sx: 2.2, sz: 0.75, n: 16 }), ball3(O - 0.0124, 0, 0.0195, 0.0024, { sx: 0.6, n: 10 }))), white, body);
  s.add(once('cornes', () => fuse(...both((q) => tube([[O + 0.0132, q * 0.0009, 0.0362], [O + 0.0112, q * 0.0032, 0.0408], [O + 0.0096, q * 0.0034, 0.0448], [O + 0.0108, q * 0.0018, 0.0482]], (u) => 0.0009 * (1 - u * 0.7), { sides: 7, step: 0.001 })), ...both((q) => ball3(O + 0.0152, q * 0.002, 0.0345, 0.0007, { n: 8 })), ball3(O + 0.02, 0, 0.0315, 0.0008, { n: 8 }))), horn, body);
  const legs = [[0.0078, -1], [0.0085, 1], [-0.0082, -1], [-0.0075, 1]].map(([x, z]) => { const m = s.group(new THREE.Vector3(x, 0.018, z * 0.0024), body); s.add(once(`patte${x > 0}`, () => { const b = x > 0 ? 1 : -1; return shape(limb([[0, 0, 0, 0.0021], [b * 0.0008 - 0.0006, 0, -0.0085, 0.0011], [0, 0, -0.0165, 0.0008]]), [-0.004, -0.0035, -0.019, 0.004, 0.0035, 0.004], 0.0006); }), coat, m); return m; });
  return (t) => { const p = t * 7 + i * 1.3, j = Math.max(0, Math.sin(p)); g.position.y += 0.011 * j; body.rotation.z = 0.2 * Math.cos(p); legs.forEach((m, k) => (m.rotation.z = (k < 2 ? 1 : -1) * (0.15 + 0.75 * j))); };
}
/** Le cavalier de cuivre : armure à écailles, bouclier rond, lance qui tourne vers l'intrus. */
function colossus(s, g) {
  const copper = s.mat([0.82, 0.4, 0.2], { metal: true, rough: 0.24 }), verd = s.mat('#3f8f82', { rough: 0.45 }), gold = s.mat([0.95, 0.66, 0.24], { metal: true, rough: 0.2 }), red = s.mat('#8e1a2c', { rough: 0.35 });
  s.add(turned([[0.0198, 0], [0.0205, 0.0014], [0.0198, 0.0045], [0.0172, 0.006], [0.0165, 0.0095], [0.0178, 0.0112]], null, 40), verd, g);
  const horse = s.group(new THREE.Vector3(0, 0.011, 0), g);
  s.add(shape(melt(0.004, egg([0, 0.002, 0.017], [0.0072, 0.0148, 0.0076]), egg([0, -0.0085, 0.0185], [0.0072, 0.0072, 0.0088]), egg([0, 0.0115, 0.0185], [0.0074, 0.007, 0.0084]), limb([[0, -0.0095, 0.0225, 0.0062], [0, -0.0145, 0.0315, 0.0046], [0, -0.0155, 0.0372, 0.0038]]), limb([[0, -0.0155, 0.038, 0.0041], [0, -0.0205, 0.0345, 0.0031], [0, -0.0232, 0.0305, 0.0024]]), ...both((q) => limb([[q * 0.0042, -0.0092, 0.014, 0.0036], [q * 0.0045, q < 0 ? -0.0162 : -0.0098, q < 0 ? 0.0115 : 0.006, 0.0023], [q * 0.0045, q < 0 ? -0.0148 : -0.0095, q < 0 ? 0.0045 : 0.0006, 0.0021]])), ...both((q) => limb([[q * 0.0044, 0.0118, 0.0145, 0.0042], [q * 0.0046, 0.0142, 0.0072, 0.0025], [q * 0.0046, 0.0125, 0.0006, 0.0021]])), ...both((q) => bone([q * 0.0018, -0.0145, 0.0405], [q * 0.0022, -0.014, 0.0438], 0.0012, 0.0004))), [-0.012, -0.027, -0.002, 0.012, 0.0215, 0.046], 0.0011), copper, horse);
  s.add(fuse(hoop(O, -0.0215, 0.0335, 0.0034, 0.0006, 'y', { n: 18 }), tube([[O, -0.0115, 0.0405], [O, -0.0098, 0.0335], [O, -0.0062, 0.0262]], 0.0019, { sides: 7, step: 0.002 })), gold, horse);
  s.add(shape(melt(0.002, egg([0, 0.0015, 0.0215], [0.0092, 0.0085, 0.0052])), [-0.011, -0.009, 0.0145, 0.011, 0.012, 0.0285], 0.0011), red, horse);
  const rider = s.group(new THREE.Vector3(0, 0.0355, -0.001), g);
  s.add(shape(melt(0.003, egg([0, 0, 0.0085], [0.0066, 0.0052, 0.0098]), egg([0, -0.001, 0.0135], [0.0086, 0.0056, 0.0062]), ...both((q) => egg([q * 0.0088, 0, 0.0165], [0.0036, 0.0036, 0.0032])), ...both((q) => limb([[q * 0.005, -0.001, 0.0, 0.0036], [q * 0.0092, -0.0058, -0.004, 0.003], [q * 0.0092, -0.005, -0.0125, 0.0022], [q * 0.0092, -0.0085, -0.014, 0.0018]])), egg([0, -0.0006, 0.0238], [0.0043, 0.0046, 0.0052])), [-0.014, -0.012, -0.0175, 0.014, 0.0075, 0.031], 0.001), copper, rider);
  s.add(fuse(turned([[0.0054, 0.0248], [0.0056, 0.0258], [0.0046, 0.0295], [0.0022, 0.0335], [0.0009, 0.0352], [0.0004, 0.0395], [0, 0.04]], null, 26), hoop(O, -0.0004, 0.0075, 0.0066, 0.0009, 'z', { n: 28 }), ...Array.from({ length: 3 }, (_, r) => Array.from({ length: 5 }, (_, c) => ball3(O + (c - 2) * 0.0027 + (r % 2) * 0.0013, -0.0058, 0.0105 + r * 0.0025, 0.0014, { sy: 0.4, n: 8 }))).flat()), gold, rider);
  const eyes = s.lamp(fuse(...both((q) => ball3(O + q * 0.0017, -0.0048, 0.0242, 0.0009, { sx: 1.4, sz: 0.7, n: 8 }))), [1, 0.4, 0.08], rider, 0.4).level;
  const left = s.group(new THREE.Vector3(-0.0098, 0.0165, 0), rider), right = s.group(new THREE.Vector3(0.0098, 0.0165, 0), rider);
  s.add(fuse(shape(limb([[0, 0, 0, 0.0027], [-0.0032, -0.0035, -0.0058, 0.0023], [0.0004, -0.0085, -0.0062, 0.0019]]), [-0.008, -0.012, -0.0095, 0.004, 0.004, 0.004], 0.0009)), copper, left);
  s.add(turned([[0.0088, -0.0006], [0.0092, 0.0002], [0.0082, 0.0014], [0.0036, 0.0028], [0.0026, 0.0042], [0, 0.0048]], null, 34).rotateX(Math.PI / 2).translate(-0.0002, -0.0062, 0.0098), verd, left); s.add(fuse(hoop(O - 0.0002, -0.0102, -0.0062, 0.0088, 0.0008, 'y', { n: 34 }), hoop(O - 0.0002, -0.0112, -0.0062, 0.0056, 0.0005, 'y', { n: 30 })), gold, left);
  s.add(fuse(shape(limb([[0, 0, 0, 0.0027], [0.0042, -0.0008, -0.0052, 0.0023], [0.005, -0.0062, -0.0015, 0.0019]]), [-0.004, -0.0095, -0.009, 0.0085, 0.004, 0.004], 0.0009)), copper, right);
  s.add(fuse(tube([[O + 0.005, -0.0062, -0.028], [O + 0.005, -0.0062, 0.03]], 0.0009, { sides: 8 }), turned([[0, 0.03], [0.0022, 0.0325], [0.0012, 0.0375], [0, 0.042]], null, 10).translate(0.005, 0, 0.0062)), gold, right);
  return (t, k) => { rider.rotation.y = 0.35 * Math.sin(t * 0.9); horse.rotation.x = -0.06 * Math.max(0, Math.sin(t * 1.7)) - 0.22 * k; rider.rotation.x = -0.35 * k; right.rotation.x = -0.12 + 0.2 * Math.sin(t * 2.2) - 1.0 * k; left.rotation.x = 0.1 * Math.sin(t * 1.9) - 0.5 * k; eyes.value = 0.5 + 0.25 * Math.sin(t * 3.4) + 1.6 * k; };
}
export const figures = { prey, colossus, look: { gun: '#17357e', mirror: [[1, 0.72, 0.28], [0.25, 0.8, 0.95]], claw: ['#8e1a2c', '#dca548'] } };
