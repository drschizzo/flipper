// Sculptures du Terrier : le Lapin (proie, et héraut au fond), l'Œuf sur son mur (colosse), et l'outillage commun.
// Repère Three : x à droite, y en haut, z vers le joueur.
import * as THREE from 'three/webgpu';
import { AXIS } from '../../kit/cabinet.js';
import { tube, turned } from '../../view/geo.js';

export const ball = (x, y, z, r, sx = 1, sy = 1, sz = 1, n = 24) => new THREE.SphereGeometry(r, n, Math.round(n * 0.7)).scale(sx, sy, sz).translate(x, y, z);
export const rod = (a, b, r0, r1 = r0, n = 12) => {
  const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), d = q.clone().sub(p), g = new THREE.CylinderGeometry(r1, r0, d.length(), n);
  return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())).translate(...p.add(q).multiplyScalar(0.5).toArray());
};
export const cube = (x, y, z, a, b, c) => new THREE.BoxGeometry(a, b, c).translate(x, y, z);
export const lathe = (profile, n = 32) => turned(profile, null, n);
export const bend = (pts, r, o = {}) => tube(pts.map(([x, y, z]) => [x + AXIS, -z, y]), r, { sides: 10, step: 0.002, ...o });
export const ringAt = (x, y, z, R, r, turn = 0, n = 28) => new THREE.TorusGeometry(R, r, 10, n).rotateX(turn).translate(x, y, z);

/** Le Lapin blanc, debout, de face (+z) ; `k` : échelle. Rend ses morceaux mobiles. */
export function hare(s, g, k = 1) {
  const root = s.group(new THREE.Vector3(), g), add = (geo, m, p = root) => s.add(geo, m, p);
  root.scale.setScalar(k);
  const fur = s.mat('#f3ece0', { rough: 0.7 }), coat = s.mat('#7a2f35', { rough: 0.55 }), vest = s.mat('#d8a83e', { rough: 0.4 }), pink = s.mat('#dc9a96', { rough: 0.6 }), ink = s.mat('#1a1210', { rough: 0.2 });
  for (const x of [-1, 1]) { add(ball(x * 0.0042, 0.0018, 0.0035, 0.0036, 0.85, 0.55, 1.7), fur); add(rod([x * 0.004, 0.002, 0], [x * 0.0042, 0.011, 0], 0.0026, 0.0036), fur); }
  add(lathe([[0.0066, 0.008], [0.0088, 0.0125], [0.0086, 0.018], [0.0066, 0.0245], [0.0034, 0.0275], [0, 0.028]], 26), coat);
  add(ball(0, 0.0165, 0.0042, 0.0062, 0.82, 1.35, 0.85), vest);
  for (const y of [0.0125, 0.0165, 0.0205]) add(ball(0, y, 0.0096 - Math.abs(y - 0.0165) * 0.18, 0.00075), s.brass);
  add(ball(0, 0.0265, 0.0035, 0.0042, 1.25, 0.5, 1), s.mat('#f7f1e4', { rough: 0.6 }));
  const head = s.group(new THREE.Vector3(0, 0.0285, 0.0008), root);
  add(ball(0, 0.0045, 0, 0.0064, 0.95, 1, 1.05), fur, head);
  for (const x of [-1, 1]) { add(ball(x * 0.0022, 0.0022, 0.0054, 0.0026, 1, 0.9, 0.9), fur, head); add(ball(x * 0.0043, 0.0064, 0.0042, 0.0012), ink, head); for (const q of [-1, 0, 1]) add(rod([x * 0.003, 0.0026, 0.0068], [x * 0.0098, 0.003 + q * 0.0016, 0.0062], 0.0002, 0.00012, 5), fur, head); }
  add(ball(0, 0.0038, 0.0078, 0.001, 1.2, 0.8, 0.8), pink, head);
  const ears = [-1, 1].map((x) => { const e = s.group(new THREE.Vector3(x * 0.0024, 0.0098, -0.0006), head); add(ball(0, 0.0072, 0, 0.0078, 0.27, 1, 0.2), fur, e); add(ball(0, 0.0072, 0.0009, 0.0062, 0.2, 0.95, 0.14), pink, e); e.rotation.z = -x * 0.13; return e; });
  const arms = [-1, 1].map((x) => { const a = s.group(new THREE.Vector3(x * 0.0072, 0.0232, 0), root); add(rod([0, 0, 0], [x * 0.0035, -0.0072, 0.002], 0.0024, 0.0021), coat, a); add(rod([x * 0.0035, -0.0072, 0.002], [x * 0.0015, -0.0066, 0.0088], 0.0021, 0.0018), coat, a); add(ball(x * 0.0012, -0.0064, 0.0098, 0.0019), fur, a); return a; });
  // La montre au poing, sa chaîne au gilet.
  add(new THREE.CylinderGeometry(0.0033, 0.0033, 0.0012, 26).rotateX(1.2).translate(0.001, -0.0036, 0.0112), s.brass, arms[1]);
  add(new THREE.CylinderGeometry(0.0027, 0.0027, 0.0013, 26).rotateX(1.2).translate(0.001, -0.0034, 0.0113), s.ivory, arms[1]);
  return { root, head, ears, arms };
}

export const figures = {
  /** La proie court de profil : le même Lapin, tourné vers +x. */
  prey(s, g, i) {
    const turn = s.group(new THREE.Vector3(), g), h = hare(s, turn, 1.02 + 0.03 * (i % 3));
    turn.rotation.y = Math.PI / 2;
    return (t) => { const q = t * 13 + i; h.root.rotation.x = 0.28 + 0.1 * Math.sin(q); h.arms.forEach((a, k) => (a.rotation.x = 0.7 * Math.sin(q + k * Math.PI))); h.ears.forEach((e) => (e.rotation.x = -0.5 + 0.25 * Math.sin(q + 1))); g.position.y += 0.006 * Math.abs(Math.sin(q / 2)); };
  },
  /** L'Œuf, assis sur son mur de brique : cravate, bras courts, un sourire d'une oreille à l'autre. */
  colossus(s, g) {
    const brick = s.mat('#a4533a', { rough: 0.85 }), joint = s.mat('#d8c7a4', { rough: 0.9 }), shell = s.mat('#f3e6cc', { rough: 0.32 }), blue = s.mat('#35587a', { rough: 0.5 }), red = s.mat('#a8242e', { rough: 0.35 }), ink = s.mat('#201613', { rough: 0.3 });
    s.add(cube(0, 0.0125, 0, 0.0425, 0.0245, 0.0135), joint, g);
    for (let j = 0; j < 4; j++) for (let i = -2; i <= 2; i++) { const x = i * 0.0098 + (j % 2 ? 0.0024 : -0.0024); if (Math.abs(x) < 0.0205) s.add(cube(x, 0.0034 + j * 0.0061, 0, 0.0088, 0.0051, 0.0148), brick, g); }
    s.add(cube(0, 0.0262, 0, 0.0455, 0.0034, 0.0172), joint, g);
    const egg = s.group(new THREE.Vector3(0, 0.0275, 0), g);
    s.add(lathe(Array.from({ length: 25 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 24, h = Math.sin(a); return [0.0205 * Math.cos(a) * (1 - 0.13 * h), 0.0235 + 0.0255 * h]; }), 44), shell, egg);
    s.add(lathe([[0.0196, 0.0125], [0.0208, 0.0145], [0.0211, 0.0185], [0.0207, 0.0195]], 44), blue, egg);
    s.add(ringAt(0, 0.0195, 0, 0.0204, 0.0013, Math.PI / 2, 44), s.ivory, egg);
    for (const x of [-1, 1]) { s.add(ball(x * 0.0044, 0.0175, 0.0208, 0.0042, 1.15, 0.75, 0.45), red, egg); s.add(ball(x * 0.0062, 0.0338, 0.0171, 0.0025, 1, 1.2, 0.6), s.ivory, egg); s.add(ball(x * 0.006, 0.0336, 0.0186, 0.0012), ink, egg); s.add(bend([[x * 0.0035, 0.0385, 0.0166], [x * 0.0066, 0.0402, 0.0153], [x * 0.0095, 0.0384, 0.0148]], 0.0007, { step: 0.001, sides: 7 }), ink, egg); }
    s.add(ball(0, 0.0175, 0.022, 0.0017), s.brass, egg);
    s.add(ball(0, 0.0296, 0.0204, 0.0024, 0.9, 1, 0.9), shell, egg);
    s.add(bend(Array.from({ length: 9 }, (_, i) => { const a = -1 + i / 4; return [0.0125 * a, 0.0232 + 0.0052 * a * a, 0.0199 - 0.0052 * a * a]; }), 0.0008, { step: 0.0015, sides: 7 }), ink, egg);
    const legs = [-1, 1].map((x) => { const l = s.group(new THREE.Vector3(x * 0.0078, 0.0305, 0.0095), g); s.add(rod([0, 0, 0], [0, -0.001, 0.0055], 0.0024), blue, l); s.add(rod([0, -0.001, 0.0055], [0, -0.0125, 0.0068], 0.0022, 0.0018), s.ivory, l); s.add(ball(0, -0.0135, 0.0088, 0.0026, 0.85, 0.7, 1.6), ink, l); return l; });
    const arms = [-1, 1].map((x) => { const a = s.group(new THREE.Vector3(x * 0.0202, 0.0205, 0), egg); s.add(rod([0, 0, 0], [x * 0.0078, -0.0045, 0.004], 0.0025, 0.002), blue, a); s.add(ball(x * 0.009, -0.0052, 0.0047, 0.0025), shell, a); return a; });
    return (t, k) => { egg.rotation.z = 0.07 * Math.sin(t * 1.9) + 0.35 * k * Math.sin(t * 24); egg.rotation.x = 0.04 * Math.sin(t * 1.3) - 0.3 * k; legs.forEach((l, i) => (l.rotation.x = 0.35 * Math.sin(t * 3.1 + i * 2.6))); arms.forEach((a, i) => (a.rotation.z = (i ? 1 : -1) * (0.25 * Math.sin(t * 2.3 + i) + 1.7 * k))); };
  },
  look: { gun: '#8c6a3a', mirror: [[0.95, 0.72, 0.3], [0.4, 0.75, 1]] },
};
