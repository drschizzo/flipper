// Les surprises à l'image : proies de chaque table, canon, miroirs, griffe. Même modèle pour toutes, habillé par la table.
import * as THREE from 'three/webgpu';
import { Fn, atan, float, length, mix, sin, smoothstep, uniform, uv, vec3, vec4 } from 'three/tsl';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { AXIS } from '../kit/cabinet.js';
import { beamMaterial, tone3 } from './materials.js';
import { V, tube, turned } from './geo.js';

const ball = (x, y, z, r, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 22, 16).scale(sx, sy, sz).translate(x, y, z);
const rod = (a, b, r0, r1 = r0) => {
  const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), d = q.clone().sub(p), g = new THREE.CylinderGeometry(r1, r0, d.length(), 10);
  return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())).translate(...p.add(q).multiplyScalar(0.5).toArray());
};
/** Dans chaque groupe, les pièces d'une même matière n'en font plus qu'une : bien moins à dessiner. */
function weld(root) {
  const groups = [];
  root.traverse((o) => o.children.length && groups.push(o));
  for (const g of groups) {
    const by = new Map();
    for (const m of g.children) if (m.isMesh && !m.children.length && m.position.lengthSq() === 0 && m.renderOrder === 0) by.set(m.material, [...(by.get(m.material) ?? []), m]);
    for (const list of by.values()) if (list.length > 1) { list[0].geometry = mergeGeometries(list.map((m) => { const q = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); return q; })); g.remove(...list.slice(1)); }
  }
}
/** Chaque proie regarde vers +x, posée sur y = 0. Rend ce qui bouge en courant. */
const PREY = {
  foire(s, g, i) {
    const coat = s.mat(['#f6ead0', '#c8102e', '#2c5aa0', '#f0c040', '#7a2f86'][i % 5], { rough: 0.2 }), gold = s.brass, dark = s.mat('#2a1710', { rough: 0.4 });
    s.add(ball(0, 0.02, 0, 0.0088, 1.45, 0.95, 0.85), coat, g);
    s.add(rod([0.009, 0.023, 0], [0.0165, 0.036, 0], 0.005, 0.0034), coat, g);
    s.add(ball(0.0195, 0.0365, 0, 0.0042, 1.65, 0.95, 0.8), coat, g);
    s.add(rod([0.006, 0.03, 0], [0.014, 0.042, 0], 0.0024, 0.0015), dark, g); // crinière
    s.add(rod([-0.012, 0.024, 0], [-0.021, 0.013, 0], 0.0028, 0.001), dark, g);
    s.add(ball(-0.001, 0.0275, 0, 0.0056, 1.2, 0.5, 1.15), gold, g);
    const legs = [[0.008, 1], [0.008, -1], [-0.008, 1], [-0.008, -1]].map(([x, z]) => { const l = s.group(new THREE.Vector3(x, 0.017, z * 0.0045), g); s.add(rod([0, 0, 0], [0.002, -0.017, 0], 0.0025, 0.0016), coat, l); return l; });
    return (t) => { legs.forEach((l, k) => (l.rotation.z = 0.65 * Math.sin(t * 17 + (k % 3 ? 0 : Math.PI)))); g.position.y += 0.0035 * Math.abs(Math.sin(t * 8.5)); };
  },
  automate(s, g) {
    const body = s.mat([0.82, 0.44, 0.24], { metal: true, rough: 0.28 }), steel = s.steel;
    s.add(ball(0, 0.0095, 0, 0.0105, 1.45, 0.92, 1), body, g);
    s.add(ball(0.0175, 0.0085, 0, 0.002), s.mat('#e04a5a', { rough: 0.2 }), g);
    for (const z of [-1, 1]) { s.add(new THREE.CylinderGeometry(0.0052, 0.0052, 0.0012, 20).rotateZ(Math.PI / 2 - 0.3).translate(0.006, 0.0195, z * 0.0065), s.brass, g); s.add(ball(0.0125, 0.0125, z * 0.0045, 0.0014), s.dark, g); }
    s.add(tube([[AXIS - 0.014, 0, 0.008], [AXIS - 0.022, 0.003, 0.01], [AXIS - 0.03, -0.003, 0.016]], 0.0009, { sides: 6 }), steel, g);
    const key = s.group(new THREE.Vector3(-0.003, 0.018, 0), g);
    s.add(rod([0, 0, 0], [0, 0.008, 0], 0.0011), steel, key);
    for (const z of [-1, 1]) s.add(new THREE.TorusGeometry(0.0034, 0.0011, 8, 18).rotateY(Math.PI / 2).translate(0, 0.0105, z * 0.0036), steel, key);
    return (t) => { key.rotation.y = t * 6; g.rotation.x = 0.06 * Math.sin(t * 24); };
  },
  leviathan(s, g) {
    const shell = s.mat('#d8432a', { rough: 0.24 }), pale = s.mat('#f0b48a', { rough: 0.3 });
    s.add(ball(0, 0.0105, 0, 0.0112, 1, 0.62, 1.35), shell, g);
    for (const z of [-1, 1]) { s.add(rod([0.007, 0.014, z * 0.004], [0.009, 0.0215, z * 0.005], 0.0009), pale, g); s.add(ball(0.009, 0.0225, z * 0.005, 0.0021), s.dark, g); }
    const claws = [-1, 1].map((z) => { const c = s.group(new THREE.Vector3(0.007, 0.011, z * 0.013), g); s.add(rod([0, 0, 0], [0.009, 0.004, z * 0.004], 0.0022), shell, c); s.add(ball(0.0135, 0.006, z * 0.005, 0.0052, 1.35, 0.8, 0.75), shell, c); s.add(ball(0.018, 0.0078, z * 0.0035, 0.003, 1.4, 0.7, 0.6), pale, c); return c; });
    const legs = [-1, 1].flatMap((z) => [-0.007, 0, 0.007].map((x) => { const l = s.group(new THREE.Vector3(x, 0.009, z * 0.012), g); s.add(rod([0, 0, 0], [0, 0.003, z * 0.008], 0.0014), shell, l); s.add(rod([0, 0.003, z * 0.008], [0, -0.009, z * 0.013], 0.0014, 0.0007), shell, l); return l; }));
    return (t) => { legs.forEach((l, k) => (l.rotation.y = 0.35 * Math.sin(t * 22 + k * 2.1))); claws.forEach((c, k) => (c.rotation.z = 0.25 + 0.25 * Math.sin(t * 5 + k * 2))); };
  },
  volcan(s, g) {
    const shell = s.mat([0.1, 0.62, 0.42], { metal: true, rough: 0.2 }), dark = s.mat('#14181c', { rough: 0.25 });
    for (const z of [-1, 1]) s.add(ball(-0.002, 0.0075, z * 0.0044, 0.0104, 1.25, 0.95, 0.72), shell, g);
    s.add(ball(0.0125, 0.008, 0, 0.0062, 0.8, 0.85, 1.15), s.brass, g);
    s.add(rod([0.016, 0.009, 0.002], [0.0235, 0.013, 0.004], 0.0011, 0.0006), dark, g);
    s.add(rod([0.016, 0.009, -0.002], [0.0235, 0.013, -0.004], 0.0011, 0.0006), dark, g);
    const legs = [-1, 1].flatMap((z) => [-0.008, 0, 0.008].map((x) => { const l = s.group(new THREE.Vector3(x, 0.006, z * 0.009), g); s.add(rod([0, 0, 0], [x * 0.3, 0.002, z * 0.007], 0.0012), dark, l); s.add(rod([x * 0.3, 0.002, z * 0.007], [x * 0.5, -0.006, z * 0.011], 0.0012, 0.0006), dark, l); return l; }));
    return (t) => legs.forEach((l, k) => (l.rotation.y = 0.4 * Math.sin(t * 26 + (k % 2) * Math.PI)));
  },
  titan(s, g) {
    const hull = s.mat([0.74, 0.78, 0.82], { metal: true, rough: 0.18 });
    s.add(turned([[0.0045, 0.0085], [0.0165, 0.0135], [0.0175, 0.0148], [0.0165, 0.016], [0.0075, 0.0195]], null, 36), hull, g);
    s.lamp(ball(0, 0.019, 0, 0.0075, 1, 0.95, 1), [0.25, 1, 0.45], g, 0.35);
    const ring = s.group(new THREE.Vector3(), g);
    for (let k = 0; k < 6; k++) s.lamp(ball(0.0145 * Math.cos(k * 1.0472), 0.0128, 0.0145 * Math.sin(k * 1.0472), 0.0016), [1, 0.35, 0.1], ring, 0.7);
    return (t) => { ring.rotation.y = t * 4; g.position.y += 0.006 + 0.003 * Math.sin(t * 5); g.rotation.x = 0.16 * Math.sin(t * 3.1); };
  },
};
const cube = (x, y, z, a, b, c) => new THREE.BoxGeometry(a, b, c).translate(x, y, z);
/** Colosses, debout sur y = 0, tournés vers le joueur (+z). Rendent ce qui bouge : (temps, douleur de 0 à 1). */
const COLOSSUS = {
  foire(s, g) {
    const red = s.mat('#b3141f', { rough: 0.35 }), white = s.mat('#efe6d2', { rough: 0.4 }), black = s.mat('#17120f', { rough: 0.22 }), skin = s.mat('#e2a983', { rough: 0.45 });
    for (const x of [-0.0052, 0.0052]) { s.add(rod([x, 0.012, 0], [x, 0.026, 0], 0.0044), white, g); s.add(rod([x, 0, 0], [x, 0.013, 0], 0.0048, 0.0044), black, g); s.add(ball(x, 0.0028, 0.004, 0.0042, 1, 0.7, 1.5), black, g); }
    s.add(turned([[0.0135, 0.02], [0.0118, 0.028], [0.0098, 0.035], [0.0122, 0.045], [0.009, 0.05], [0, 0.0515]], null, 28), red, g);
    s.add(cube(0, 0.04, 0.0102, 0.007, 0.015, 0.002), white, g);
    for (const y of [0.03, 0.035, 0.04]) for (const x of [-0.005, 0.005]) s.add(ball(x, y, 0.0108, 0.0011), s.brass, g);
    s.add(ball(0, 0.0575, 0, 0.0075, 0.95, 1.05, 0.95), skin, g);
    s.add(ball(0, 0.0572, 0.0076, 0.0016), skin, g);
    for (const x of [-1, 1]) { s.add(rod([0, 0.0548, 0.0076], [x * 0.0062, 0.0568, 0.0062], 0.0013, 0.0005), black, g); s.add(ball(x * 0.0026, 0.06, 0.0066, 0.0009), black, g); }
    s.add(turned([[0.0118, 0.0632], [0.0118, 0.0642], [0.0074, 0.0646], [0.0082, 0.079], [0, 0.0792]], null, 30), black, g);
    s.add(turned([[0.0078, 0.0648], [0.0079, 0.0682]], null, 30), red, g);
    const arms = [-1, 1].map((x) => { const a = s.group(new THREE.Vector3(x * 0.0125, 0.0455, 0), g); s.add(rod([0, 0, 0], [x * 0.007, -0.011, 0.004], 0.0036, 0.003), red, a); s.add(rod([x * 0.007, -0.011, 0.004], [x * 0.0085, -0.004, 0.0125], 0.003, 0.0026), red, a); s.add(ball(x * 0.0087, -0.003, 0.0137, 0.0028), white, a); return a; });
    s.add(tube([[AXIS + 0.0087, -0.0137, -0.003], [AXIS + 0.02, -0.022, 0.014], [AXIS + 0.032, -0.014, 0.004], [AXIS + 0.036, -0.024, -0.012]], 0.0007, { sides: 6 }), black, arms[1]);
    return (t, k) => { arms[1].rotation.x = -0.5 + 0.55 * Math.sin(t * 5) - k; arms[0].rotation.x = -0.9 * k; };
  },
  automate(s, g) {
    const blue = s.mat('#23407e', { rough: 0.25 }), white = s.mat('#f1ead9', { rough: 0.25 }), black = s.mat('#141216', { rough: 0.16 }), skin = s.mat('#e9b590', { rough: 0.3 }), red = s.mat('#b52222', { rough: 0.25 });
    for (const x of [-0.0052, 0.0052]) { s.add(rod([x, 0.006, 0], [x, 0.028, 0], 0.0046), white, g); s.add(cube(x, 0.003, 0.0025, 0.0085, 0.006, 0.014), black, g); }
    s.add(turned([[0.0115, 0.0265], [0.0095, 0.034], [0.0125, 0.045], [0.009, 0.0505], [0, 0.052]], null, 26), blue, g);
    for (const x of [-1, 1]) { s.add(rod([x * 0.009, 0.048, 0.0085], [-x * 0.006, 0.031, 0.0098], 0.0012), white, g); s.add(ball(x * 0.0128, 0.0475, 0, 0.0042, 1.2, 0.5, 1.2), s.brass, g); }
    s.add(ball(0, 0.0395, 0.0118, 0.0018), s.brass, g);
    s.add(ball(0, 0.0572, 0, 0.0072), skin, g);
    for (const x of [-1, 1]) { s.add(ball(x * 0.0026, 0.0585, 0.0064, 0.0009), black, g); s.add(ball(x * 0.0044, 0.0558, 0.0052, 0.0014, 1, 1, 0.5), red, g); }
    s.add(turned([[0.0082, 0.0608], [0.0088, 0.079], [0.0094, 0.0805], [0, 0.081]], null, 28), black, g);
    s.add(cube(0, 0.0705, 0.0085, 0.006, 0.007, 0.0016), s.brass, g);
    s.add(rod([0, 0.08, 0.005], [0, 0.0905, 0.005], 0.0018, 0.0026), red, g);
    const key = s.group(new THREE.Vector3(0, 0.041, -0.0125), g);
    s.add(rod([0, 0, 0], [0, 0, -0.008], 0.0012), s.brass, key);
    for (const x of [-1, 1]) s.add(new THREE.TorusGeometry(0.0038, 0.0012, 8, 18).translate(x * 0.0042, 0, -0.0095), s.brass, key);
    const arms = [-1, 1].map((x) => { const a = s.group(new THREE.Vector3(x * 0.0135, 0.046, 0), g); s.add(rod([0, 0, 0], [x * 0.0015, -0.018, 0.002], 0.0034, 0.0028), blue, a); s.add(ball(x * 0.0015, -0.0195, 0.0025, 0.003), white, a); return a; });
    s.add(rod([0.0035, -0.022, 0.006], [0.0045, 0.03, 0.001], 0.0014, 0.0008), s.steel, arms[1]);
    return (t, k) => { key.rotation.z = t * 3; arms.forEach((a, i) => (a.rotation.x = (i ? -1 : 1) * 0.55 * Math.sin(t * 7) - k)); };
  },
  leviathan(s, g) {
    const suit = s.mat('#a58a56', { rough: 0.7 }), brass = s.brass, copper = s.mat([0.8, 0.42, 0.22], { metal: true, rough: 0.22 }), dark = s.mat('#2a2320', { rough: 0.5 });
    for (const x of [-0.0062, 0.0062]) { s.add(rod([x, 0.007, 0], [x, 0.027, 0], 0.0062, 0.0058), suit, g); s.add(cube(x, 0.0038, 0.002, 0.0112, 0.0076, 0.0175), s.dark, g); s.add(cube(x, 0.006, 0.0095, 0.0114, 0.004, 0.004), brass, g); }
    s.add(turned([[0.0132, 0.0245], [0.0142, 0.034], [0.0135, 0.044], [0, 0.047]], null, 26), suit, g);
    s.add(turned([[0.0145, 0.0415], [0.0152, 0.044], [0.0098, 0.0485], [0.0092, 0.0505]], null, 30), copper, g);
    s.add(cube(0, 0.036, 0.0145, 0.0105, 0.008, 0.004), s.dark, g);
    s.add(ball(0, 0.0605, 0, 0.0122), copper, g);
    s.add(new THREE.TorusGeometry(0.0062, 0.0016, 10, 30).translate(0, 0.0605, 0.0108), brass, g);
    for (const x of [-1, 1]) s.add(new THREE.TorusGeometry(0.0042, 0.0013, 8, 24).rotateY(x * 1.35).translate(x * 0.0116, 0.0615, 0.0026), brass, g);
    const eye = s.lamp(new THREE.CircleGeometry(0.0058, 28).translate(0, 0.0605, 0.0117), [0.35, 1, 0.75], g, 0.4).level;
    s.add(tube([[AXIS, 0.011, 0.066], [AXIS + 0.004, 0.02, 0.07], [AXIS + 0.012, 0.022, 0.05], [AXIS + 0.013, 0.013, 0.036]], 0.0018, { sides: 8 }), dark, g);
    const arms = [-1, 1].map((x) => { const a = s.group(new THREE.Vector3(x * 0.0148, 0.0415, 0), g); s.add(rod([0, 0, 0], [x * 0.0055, -0.012, 0.004], 0.0052, 0.0046), suit, a); s.add(rod([x * 0.0055, -0.012, 0.004], [x * 0.005, -0.012, 0.0145], 0.0046, 0.004), suit, a); s.add(ball(x * 0.005, -0.012, 0.0165, 0.0042), dark, a); return a; });
    s.add(rod([0.005, -0.026, 0.0165], [0.005, 0.026, 0.0165], 0.001), s.steel, arms[1]);
    for (const x of [-0.004, 0, 0.004]) s.add(rod([0.005 + x, 0.026, 0.0165], [0.005 + x, 0.035, 0.0165], 0.0009, 0.0003), s.steel, arms[1]);
    s.add(rod([0.001, 0.026, 0.0165], [0.009, 0.026, 0.0165], 0.0009), s.steel, arms[1]);
    return (t, k) => { arms.forEach((a, i) => (a.rotation.x = 0.25 * Math.sin(t * 2.2 + i * 2) - 0.7 * k)); eye.value = 0.35 + 0.15 * Math.sin(t * 3) + k; };
  },
  volcan(s, g) {
    const rock = s.mat('#8d8168', { rough: 0.85 }), old = s.mat('#6a6550', { rough: 0.9 }), moss = s.mat('#4f7238', { rough: 0.9 }), paint = s.mat('#a63c22', { rough: 0.6 });
    for (const x of [-0.0075, 0.0075]) s.add(cube(x, 0.008, 0, 0.0115, 0.016, 0.015), old, g);
    s.add(cube(0, 0.026, 0, 0.03, 0.022, 0.018), rock, g);
    for (const y of [0.0195, 0.0325]) s.add(cube(0, y, 0.0004, 0.0308, 0.0024, 0.0186), old, g);
    s.add(cube(0, 0.026, 0.0092, 0.011, 0.0075, 0.0016), paint, g);
    s.add(cube(0, 0.0505, 0, 0.0265, 0.025, 0.0205), rock, g);
    s.add(cube(0, 0.0635, 0, 0.0295, 0.005, 0.0225), old, g);
    for (const [x, y] of [[-0.009, 0.0675], [0, 0.0695], [0.009, 0.0675]]) s.add(cube(x, y, 0, 0.0068, 0.009, 0.012), paint, g);
    s.add(cube(0, 0.0512, 0.012, 0.006, 0.0105, 0.006), old, g);
    s.add(cube(0, 0.0425, 0.0104, 0.0165, 0.0042, 0.002), s.dark, g);
    for (let i = -2; i <= 2; i++) s.add(cube(i * 0.0032, 0.0436, 0.0112, 0.0022, 0.0022, 0.0012), rock, g);
    for (const [x, y, z, r] of [[-0.013, 0.038, 0.006, 0.004], [0.012, 0.0655, -0.004, 0.0045], [0.0145, 0.018, 0.004, 0.0035]]) s.add(ball(x, y, z, r, 1.2, 0.45, 1.1), moss, g);
    const eyes = [-1, 1].map((x) => s.lamp(cube(x * 0.0072, 0.055, 0.0103, 0.0062, 0.0042, 0.0014), [1, 0.34, 0.05], g, 0.5).level);
    const arms = [-1, 1].map((x) => { const a = s.group(new THREE.Vector3(x * 0.0185, 0.034, 0), g); s.add(cube(0, -0.007, 0, 0.0078, 0.018, 0.0105), rock, a); s.add(cube(0, -0.0185, 0.0015, 0.01, 0.009, 0.0135), old, a); return a; });
    return (t, k) => { arms.forEach((a, i) => (a.rotation.x = (i ? 1 : -1) * 0.35 * Math.sin(t * 3.4) - 1.4 * k)); for (const e of eyes) e.value = 0.55 + 0.25 * Math.sin(t * 4) + 1.4 * k; };
  },
  titan(s, g) {
    const hull = s.mat([0.62, 0.66, 0.7], { metal: true, rough: 0.24 }), red = s.mat('#c2321e', { rough: 0.25 }), dark = s.dark;
    for (const x of [-0.0072, 0.0072]) { s.add(rod([x, 0.005, 0], [x, 0.022, 0], 0.0036), dark, g); for (const y of [0.009, 0.0125, 0.016]) s.add(new THREE.TorusGeometry(0.0042, 0.0011, 8, 20).rotateX(Math.PI / 2).translate(x, y, 0), hull, g); s.add(cube(x, 0.0032, 0.002, 0.0118, 0.0064, 0.0165), red, g); }
    s.add(turned([[0.0125, 0.021], [0.0152, 0.0245], [0.0152, 0.043], [0.0125, 0.0465], [0, 0.047]], null, 30), hull, g);
    s.add(cube(0, 0.0345, 0.0142, 0.0175, 0.013, 0.0024), dark, g);
    const chest = [-0.0055, 0, 0.0055].map((x, i) => s.lamp(ball(x, 0.0375, 0.0155, 0.0019), [[1, 0.2, 0.08], [1, 0.75, 0.1], [0.2, 1, 0.4]][i], g, 0.5).level);
    s.add(cube(0, 0.0318, 0.0155, 0.0125, 0.0028, 0.001), s.brass, g);
    s.add(rod([0, 0.0465, 0], [0, 0.0505, 0], 0.005), dark, g);
    const head = s.group(new THREE.Vector3(0, 0.0505, 0), g);
    s.add(turned([[0.0105, 0], [0.0112, 0.0085], [0.0088, 0.014], [0.004, 0.0168], [0, 0.0172]], null, 30), hull, head);
    const eyes = s.lamp(cube(0, 0.0078, 0.0098, 0.0145, 0.0036, 0.0024), [1, 0.16, 0.06], head, 0.7).level;
    for (const x of [-1, 1]) { s.add(rod([x * 0.011, 0.0065, 0], [x * 0.0145, 0.0065, 0], 0.0028), red, head); s.add(rod([x * 0.0055, 0.0145, 0], [x * 0.0085, 0.0245, 0], 0.0006), hull, head); s.add(ball(x * 0.0085, 0.0248, 0, 0.0016), red, head); }
    const arms = [-1, 1].map((x) => { const a = s.group(new THREE.Vector3(x * 0.0168, 0.0405, 0), g); s.add(ball(0, 0, 0, 0.0044), red, a); s.add(rod([0, 0, 0], [x * 0.002, -0.0135, 0.003], 0.0026), dark, a); for (const q of [-1, 1]) s.add(rod([x * 0.002, -0.0135, 0.003], [x * 0.002 + q * 0.0035, -0.0205, 0.0065], 0.0016, 0.001), hull, a); return a; });
    return (t, k) => { head.rotation.y = 0.5 * Math.sin(t * 1.9) + 9 * k; arms.forEach((a, i) => (a.rotation.x = -0.5 + (i ? 1 : -1) * 0.6 * Math.sin(t * 4.5) - k)); eyes.value = 0.7 + 1.5 * k; chest.forEach((c, i) => (c.value = Math.sin(t * 6 + i * 2.1) > 0 ? 0.9 : 0.15)); };
  },
};
const LOOK = {
  foire: { gun: '#c8102e', mirror: [[0.75, 0.3, 1], [0.2, 0.7, 1]] },
  automate: { gun: '#7a4a22', mirror: [[1, 0.6, 0.15], [0.2, 0.9, 0.7]] },
  leviathan: { gun: '#1f5a66', mirror: [[0.1, 0.8, 0.8], [0.3, 0.5, 1]] },
  volcan: { gun: '#5b4636', mirror: [[1, 0.35, 0.1], [0.3, 1, 0.4]] },
  titan: { gun: '#c9ced4', mirror: [[0.6, 0.25, 1], [0.15, 0.6, 1]] },
};

/** Miroir tourbillonnant ; `k` : éclat. */
function swirl(color, k, time) {
  const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide }), tint = tone3(color);
  m.colorNode = Fn(() => {
    const p = uv().sub(0.5).mul(2), r = length(p), a = atan(p.y, p.x);
    const arms = sin(a.mul(3).add(r.mul(9)).sub(time.mul(5))).mul(0.5).add(0.5);
    return mix(tint.mul(arms.mul(1.7).add(0.25)), vec3(2.2), smoothstep(0.42, 0.0, r)).mul(smoothstep(1.0, 0.8, r).mul(0.75).add(0.25)).mul(k);
  })();
  return m;
}
/** Halo au sol. */
function halo(color, k) {
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), tint = tone3(color);
  m.outputNode = Fn(() => { const r = length(uv().sub(0.5)).mul(2); return vec4(tint.mul(smoothstep(1, 0.35, r)).mul(k), float(1)); })();
  return m;
}

export function playthings(stage, id) {
  const { toys } = stage.world.table;
  const { figures } = stage.theme, prowl = PREY[id] ?? figures?.prey, walk = COLOSSUS[id] ?? figures?.colossus;
  if (!toys || !prowl) return () => {};
  const look = LOOK[id] ?? figures.look, flat = (r) => new THREE.PlaneGeometry(2 * r, 2 * r).rotateX(-Math.PI / 2);
  // Proies : un halo au sol pour ne jamais les perdre de vue.
  const glow = uniform(0), prey = toys.prey.map((s, i) => {
    const g = stage.group(V(s.x, s.y)), body = stage.group(new THREE.Vector3(), g), spot = stage.add(flat(0.028).translate(0, 0.0007, 0), halo([1.3, 0.95, 0.3], glow), g);
    spot.renderOrder = 2;
    const run = prowl(stage, body, i);
    weld(body);
    body.scale.setScalar(1.18);
    return { s, g, body, spot, run, yaw: 0 };
  });
  // Colosse : sur son socle tournant, il sort d'une trappe.
  const giant = toys.colossus, plinth = stage.group(V(giant.x, giant.y)), figure = stage.group(new THREE.Vector3(0, 0.004, 0), plinth), act = walk(stage, figure), menace = uniform(0);
  stage.add(turned([[0.0195, 0], [0.0195, 0.003], [0.0175, 0.0045], [0, 0.0045]], null, 40), stage.brass, plinth);
  stage.add(flat(0.04).translate(0, 0.0008, 0), halo([1.5, 0.45, 0.12], menace), plinth).renderOrder = 2;
  weld(figure);
  figure.scale.setScalar(1.12);
  // Canon : socle, affût, fût qui tourne ; ouvert vers le joueur tant qu'il attend.
  const { gun } = toys, base = stage.group(V(gun.x, gun.y)), carriage = stage.group(new THREE.Vector3(), base), barrel = stage.group(new THREE.Vector3(0, 0.02, 0), carriage), skin = stage.mat(look.gun, { rough: 0.24 });
  stage.add(turned([[0.03, 0], [0.03, 0.0035], [0.026, 0.0055], [0, 0.0055]], null, 44), stage.brass, base);
  for (const z of [-1, 1]) { stage.add(new THREE.CylinderGeometry(0.0135, 0.0135, 0.004, 28).rotateX(Math.PI / 2).translate(0, 0.0175, z * 0.0225), skin, carriage); stage.add(new THREE.TorusGeometry(0.0135, 0.0017, 8, 32).translate(0, 0.0175, z * 0.0225), stage.brass, carriage); }
  const lathe = new THREE.LatheGeometry([[0.0175, 0.044], [0.0205, 0.044], [0.0215, 0.041], [0.0205, 0.038], [0.0185, 0.036], [0.0195, 0], [0.0205, -0.013], [0.0165, -0.022], [0.006, -0.026], [0.0055, -0.031], [0, -0.032]].map(([r, y]) => new THREE.Vector2(r, y)), 36).rotateZ(-Math.PI / 2);
  stage.add(lathe, skin, barrel);
  for (const x of [-0.006, 0.03]) stage.add(new THREE.TorusGeometry(0.0202, 0.0014, 8, 40).rotateY(Math.PI / 2).translate(x, 0, 0), stage.brass, barrel);
  const mouth = stage.lamp(new THREE.CircleGeometry(0.0172, 32).rotateY(Math.PI / 2).translate(0.0425, 0, 0), [1, 0.5, 0.1], barrel, 0.4);
  const sight = uniform(0), ray = stage.add(new THREE.PlaneGeometry(0.42, 0.02).rotateX(-Math.PI / 2).translate(0.26, 0.003, 0), (() => {
    const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    m.outputNode = Fn(() => { const p = uv(), dash = smoothstep(0.35, 0.5, sin(p.x.mul(60).sub(stage.uTime.mul(14)))), edge = smoothstep(0.5, 0.2, p.y.sub(0.5).abs()); return vec4(vec3(3, 1.9, 0.5).mul(dash).mul(edge).mul(p.x.oneMinus()).mul(sight), float(1)); })();
    return m;
  })(), carriage);
  ray.renderOrder = 3;
  const lure = uniform(0);
  stage.add(flat(0.05).translate(0, 0.0008, 0), halo([1.4, 0.8, 0.2], lure), base).renderOrder = 2;
  // Miroirs : deux cadres dressés.
  const power = uniform(0), frames = toys.mirrors.spots.map((m, i) => {
    const g = stage.group(V(m.x, m.y));
    stage.add(new THREE.CircleGeometry(0.0215, 48).scale(1, 1.2, 1).translate(0, 0.027, 0), swirl(look.mirror[i], power, stage.uTime), g);
    stage.add(new THREE.TorusGeometry(0.0228, 0.0026, 12, 64).scale(1, 1.2, 1).translate(0, 0.027, 0), stage.brass, g);
    for (let k = 0; k < 6; k++) stage.lamp(ball(0.0228 * Math.cos(k * 1.0472), 0.027 + 0.0274 * Math.sin(k * 1.0472), 0.0028, 0.0024), look.mirror[1 - i], g, 0.9);
    stage.add(flat(0.045).translate(0, 0.0008, 0), halo(look.mirror[i], power), g).renderOrder = 2;
    g.rotation.x = -0.28;
    return g;
  });
  // Griffe : tentacules qui se referment, ou soucoupe au rayon tracteur.
  const { claw } = toys, grab = stage.group(V(claw.x, claw.y)), pull = uniform(0), fingers = [];
  stage.add(flat(0.04).translate(0, 0.0009, 0), halo(id === 'titan' ? [0.3, 1.6, 0.6] : [1.6, 0.3, 0.12], pull), grab).renderOrder = 2;
  if (id === 'titan') {
    const ship = stage.group(new THREE.Vector3(0, 0.1, 0), grab);
    ship.scale.setScalar(2.1);
    fingers.push({ ship, run: PREY.titan(stage, ship) });
    stage.add(new THREE.CylinderGeometry(0.008, 0.03, 0.1, 40, 1, true).translate(0, 0.055, 0), beamMaterial(pull, [0.3, 1.6, 0.6]), grab).renderOrder = 7;
  } else {
    const flesh = stage.mat(look.claw?.[0] ?? [0.62, 0.17, 0.12], { rough: 0.22 }), cup = stage.mat(look.claw?.[1] ?? '#f0c8a0', { rough: 0.35 });
    for (let k = 0; k < 5; k++) {
      const arm = stage.group(new THREE.Vector3(), grab), hinge = stage.group(new THREE.Vector3(0.026, 0, 0), arm);
      arm.rotation.y = (k * 2 * Math.PI) / 5;
      const spine = [[0, -0.02], [0.004, 0.012], [0.003, 0.032], [-0.006, 0.05], [-0.018, 0.058]], r = [0.0068, 0.0062, 0.005, 0.0036, 0.002];
      for (let i = 1; i < 5; i++) stage.add(rod([...spine[i - 1], 0], [...spine[i], 0], r[i - 1], r[i]), flesh, hinge), stage.add(ball(...spine[i], 0, r[i]), flesh, hinge), stage.add(ball(spine[i][0] - r[i] * 0.8, spine[i][1], 0, r[i] * 0.55), cup, hinge);
      fingers.push({ hinge });
    }
  }
  for (const g of [base, grab, ...frames]) weld(g);
  return (game, dt) => {
    const now = stage.world.time, t = stage.time, soft = (k) => k * k * (3 - 2 * k);
    glow.value = 0.35 + 0.12 * Math.sin(t * 6);
    for (const p of prey) {
      const { s, g, body } = p, since = now - s.fled, gone = since >= 0 && since < 0.6;
      g.visible = s.rise > 0 || gone;
      if (!g.visible) continue;
      p.spot.visible = !gone;
      if (gone) { // touchée, elle s'envole en tournoyant
        g.position.copy(V(s.x + s.dir[0] * since * 0.35, s.y + s.dir[1] * since * 0.35, 0));
        body.position.y = 0.35 * since - 0.5 * since * since;
        body.rotation.set(since * 11, p.yaw, since * 8);
        body.scale.setScalar(1.18 * Math.max(0.01, 1 - since / 0.6));
        continue;
      }
      g.position.copy(V(s.x, s.y, 0));
      body.scale.setScalar(1.18 * soft(s.rise));
      body.position.y = 0; body.rotation.set(0, 0, 0);
      if (Math.hypot(s.vx, s.vy) > 0.01) { const want = Math.atan2(s.vy, s.vx), d = Math.atan2(Math.sin(want - p.yaw), Math.cos(want - p.yaw)); p.yaw += d * Math.min(1, dt * 9); }
      p.run(s.t);
      body.rotation.y = p.yaw;
    }
    plinth.visible = giant.rise > 0;
    if (plinth.visible) {
      const since = now - giant.hurt, pain = since >= 0 ? Math.exp(-since * 4) : 0, sway = pain * Math.cos(since * 19) * 0.5;
      plinth.position.copy(V(giant.x, giant.y, -0.1 * (1 - soft(giant.rise))));
      figure.rotation.set(-giant.dir[1] * sway - (giant.out ? 0 : 0.7 * (1 - giant.rise)), Math.max(-0.7, Math.min(0.7, giant.vx * 5)), -giant.dir[0] * sway);
      act(t, pain);
      menace.value = giant.rise * (0.4 + 0.15 * Math.sin(t * 5) + pain);
    }
    base.visible = gun.rise > 0;
    if (base.visible) {
      base.position.y = -0.07 * (1 - soft(gun.rise));
      const held = !!gun.ball, kick = Math.max(0, 1 - (now - gun.fired) / 0.2), aim = held ? gun.aim : -Math.PI / 2;
      carriage.rotation.y += Math.atan2(Math.sin(aim - carriage.rotation.y), Math.cos(aim - carriage.rotation.y)) * (held && gun.at > 0.35 ? 1 : Math.min(1, dt * 14));
      barrel.rotation.z = held ? 0.16 : -0.1;
      barrel.position.x = -0.012 * kick;
      mouth.level.value = held ? 0.9 + 0.4 * Math.sin(t * 20) : 0.35 + 0.25 * Math.sin(t * 5);
      sight.value += ((held ? 1 : 0) - sight.value) * Math.min(1, dt * 10);
      lure.value = held ? 0 : 0.45 + 0.25 * Math.sin(t * 5);
    }
    const m = toys.mirrors;
    for (const g of frames) { g.visible = m.rise > 0; g.scale.setScalar(Math.max(0.01, soft(m.rise)) * (1 + 0.16 * Math.exp(-(now - m.at) * 7))); }
    power.value = m.rise * (0.8 + 1.4 * Math.exp(-Math.max(0, now - m.at) * 5));
    grab.visible = claw.rise > 0;
    if (grab.visible) {
      grab.position.copy(V(claw.x, claw.y, 0));
      pull.value = claw.rise * (claw.ball ? 1.6 : 0.6 + 0.3 * Math.sin(t * 9));
      const shut = claw.ball ? 1 : 0;
      grab.userData.k = (grab.userData.k ?? 0) + (shut - (grab.userData.k ?? 0)) * Math.min(1, dt * 12);
      for (const f of fingers) {
        if (f.ship) { f.ship.position.y = 0.1 + 0.12 * (1 - soft(claw.rise)); f.run(t); continue; }
        f.hinge.position.y = -0.065 * (1 - soft(claw.rise));
        f.hinge.rotation.z = -0.5 + 0.62 * grab.userData.k + 0.08 * Math.sin(t * 7 + f.hinge.id) + (claw.ball ? 0.05 * Math.sin(t * 40) : 0);
      }
    }
  };
}
