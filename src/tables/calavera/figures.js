// Les figures de la fête : papillons monarques, et le géant de la calenda, qui danse au-dessus de la foule.
import * as THREE from 'three/webgpu';
import { AXIS } from '../../kit/cabinet.js';
import { tube, turned } from '../../view/geo.js';

export const ball = (x, y, z, r, sx = 1, sy = 1, sz = 1, n = 20) => new THREE.SphereGeometry(r, n, Math.round(n * 0.7)).scale(sx, sy, sz).translate(x, y, z);
export const rod = (a, b, r0, r1 = r0, n = 10) => {
  const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), d = q.clone().sub(p), g = new THREE.CylinderGeometry(r1, r0, d.length(), n);
  return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())).translate(...p.add(q).multiplyScalar(0.5).toArray());
};
const wing = (pts, t = 0.0004) => new THREE.ExtrudeGeometry(new THREE.Shape(new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(26)), { depth: t, bevelEnabled: false }).rotateX(-Math.PI / 2);
/** Monarque, tête vers +x : ailes d'orange veinées de noir. `k` : taille. */
export function monarch(s, g, k = 1) {
  const black = s.mat('#14100f', { rough: 0.5 }), orange = s.mat('#f0780f', { rough: 0.45 }), white = s.mat('#f7efe0', { rough: 0.5 }), m = s.group(new THREE.Vector3(), g);
  m.scale.setScalar(k);
  s.add(rod([-0.009, 0, 0], [0.006, 0.0006, 0], 0.0011, 0.0016), black, m); s.add(ball(0.0072, 0.001, 0, 0.0017), black, m);
  for (const z of [-1, 1]) s.add(tube([[AXIS + 0.008, -z * 0.0006, 0.0018], [AXIS + 0.0115, -z * 0.0022, 0.0042], [AXIS + 0.0128, -z * 0.0036, 0.0056]], 0.0004, { sides: 5 }), black, m);
  const fore = [[0, 0], [0.0062, 0.0062], [0.0105, 0.0152], [0.0082, 0.0186], [0.0025, 0.0165], [-0.0025, 0.0105], [-0.003, 0.002], [0, 0]], hind = [[-0.001, 0], [-0.001, 0.0095], [-0.0045, 0.0135], [-0.0102, 0.0118], [-0.0115, 0.006], [-0.0065, 0.0008], [-0.001, 0]];
  const small = (l, c, q) => l.map(([x, y]) => [c[0] + (x - c[0]) * q, c[1] + (y - c[1]) * q]);
  const wings = [-1, 1].map((z) => {
    const w = s.group(new THREE.Vector3(0.001, 0.0008, 0), m), put = (l, mat, h, t) => s.add(wing(l.map(([x, y]) => [x, -z * y]), t).translate(0, h, 0), mat, w);
    put(fore, black, 0, 0.0004); put(hind, black, -0.0002, 0.0004);
    for (const [c, q] of [[[0.0045, 0.0085], 0.42], [[0.0005, 0.0062], 0.36], [[0.0064, 0.0142], 0.28]]) put(small(fore.map(([x, y]) => [x * 0.86 + 0.0004, y]), c, q), orange, 0.0004, 0.0003);
    for (const c of [[-0.0042, 0.0045], [-0.0062, 0.0092], [-0.0024, 0.0096]]) put(small(hind, c, 0.33), orange, 0.0002, 0.0003);
    for (const [x, y] of [[0.0098, 0.0162], [0.0072, 0.0176], [0.0036, 0.0164], [-0.0105, 0.0098], [-0.0112, 0.0068]]) s.add(ball(x, 0.0005, z * y, 0.0006, 1, 0.5, 1, 8), white, w);
    return w;
  });
  return (t, v = 1) => { const f = 0.35 + 0.75 * Math.sin(t * 11 * v); wings[0].rotation.x = f; wings[1].rotation.x = -f; m.position.y = -0.0012 * Math.sin(t * 11 * v); };
}
function prey(s, g, i) {
  const m = s.group(new THREE.Vector3(0, 0.016, 0), g), beat = monarch(s, m, 1.15);
  return (t) => { beat(t + i * 1.7, 0.8); m.position.y = 0.017 + 0.005 * Math.sin(t * 2.3 + i * 2); m.rotation.y = 0.3 * Math.sin(t * 1.1 + i); m.rotation.z = 0.25; };
}
/** Le géant de carton : tête de papier mâché, tresses, robe brodée, longs bras qui volent quand il tourne. */
function colossus(s, g) {
  const skin = s.mat('#c98a5c', { rough: 0.4 }), hair = s.mat('#17100e', { rough: 0.3 }), white = s.mat('#f6ecd8', { rough: 0.5 }), pink = s.mat('#d5176e', { rough: 0.45 }), blue = s.mat('#0f9aa0', { rough: 0.45 }), yellow = s.mat('#ffb325', { rough: 0.45 }), red = s.mat('#c8202c', { rough: 0.3 });
  s.add(turned([[0.0235, 0], [0.0225, 0.003], [0.0165, 0.0225], [0.011, 0.034]], null, 40), pink, g);
  for (const [r, y, m] of [[0.0232, 0.0045, yellow], [0.0212, 0.0095, blue], [0.0192, 0.015, yellow]]) s.add(new THREE.TorusGeometry(r, 0.0011, 7, 44).rotateX(Math.PI / 2).translate(0, y, 0), m, g);
  s.add(turned([[0.0113, 0.0335], [0.0132, 0.0445], [0.0105, 0.0535], [0.004, 0.056]], null, 34), white, g);
  for (let i = 0; i < 14; i++) { const a = (i / 13 - 0.5) * 2.4; s.add(ball(0.0135 * Math.sin(a), 0.0455 - 0.0035 * Math.cos(a), 0.0135 * Math.cos(a) * 0.98, 0.0019, 1, 1, 0.5, 9), i % 3 === 0 ? pink : i % 3 === 1 ? yellow : blue, g); }
  const head = s.group(new THREE.Vector3(0, 0.0665, 0), g);
  s.add(ball(0, 0, 0, 0.0122, 0.95, 1.06, 0.95, 30), skin, head);
  s.add(ball(0, 0.0038, -0.0022, 0.0127, 0.98, 1, 0.95, 28), hair, head);
  s.add(ball(0, -0.001, 0.0118, 0.0017, 0.8, 1.3, 1, 12), skin, head);
  for (const x of [-1, 1]) {
    s.add(ball(x * 0.0044, 0.0015, 0.0102, 0.0024, 1.15, 0.8, 0.5, 14), white, head); s.add(ball(x * 0.0043, 0.0015, 0.0114, 0.0012, 1, 1, 0.4, 10), hair, head);
    s.add(tube([[AXIS + x * 0.0022, -0.0113, 0.0044], [AXIS + x * 0.0046, -0.011, 0.0054], [AXIS + x * 0.0072, -0.0096, 0.0042]], 0.0006, { sides: 6 }), hair, head);
    s.add(ball(x * 0.0068, -0.0032, 0.0087, 0.0023, 1, 0.8, 0.35, 12), red, head);
    s.add(new THREE.TorusGeometry(0.0027, 0.0006, 7, 18).translate(x * 0.0118, -0.006, 0.0015), yellow, head);
    for (let i = 0; i < 6; i++) s.add(ball(x * (0.0112 + 0.0006 * i), -0.0035 - i * 0.0042, 0.0004, 0.0026, 1, 1.05, 1, 12), i === 5 ? pink : hair, head);
  }
  s.add(tube([[AXIS - 0.0038, -0.0108, -0.0052], [AXIS, -0.0116, -0.0064], [AXIS + 0.0038, -0.0108, -0.0052]], 0.0011, { sides: 8 }), red, head);
  for (let i = 0; i < 9; i++) { const a = Math.PI * (0.08 + (0.84 * i) / 8); s.add(ball(0.0128 * Math.cos(a), 0.0128 * Math.sin(a) + 0.0008, 0.0036, 0.0036 + 0.0008 * Math.sin(a), 1, 1, 0.8, 12), [yellow, pink, blue][i % 3], head); }
  const arms = [-1, 1].map((x) => { const a = s.group(new THREE.Vector3(x * 0.0115, 0.0505, 0), g); s.add(rod([0, 0, 0], [x * 0.0105, -0.0135, 0], 0.0046, 0.0042, 14), white, a); s.add(new THREE.TorusGeometry(0.0043, 0.0011, 7, 18).rotateX(Math.PI / 2).rotateZ(x * 0.66).translate(x * 0.0102, -0.0132, 0), pink, a); s.add(rod([x * 0.0103, -0.0133, 0], [x * 0.0175, -0.0235, 0], 0.0022), skin, a); s.add(ball(x * 0.0182, -0.0248, 0, 0.0031), skin, a); return a; });
  return (t, k) => { const spin = Math.sin(t * 1.3) * 1.1; head.rotation.y = 0.3 * Math.sin(t * 1.9); head.rotation.z = 0.12 * Math.sin(t * 2.6); head.rotation.x = -0.45 * k; arms.forEach((a, i) => { const x = i ? 1 : -1; a.rotation.z = x * (0.35 + 0.55 * Math.abs(spin) + 0.8 * k); a.rotation.x = 0.35 * Math.sin(t * 2.6 + i * 2.4); }); };
}
export const figures = { prey, colossus, look: { gun: '#d5176e', mirror: [[1, 0.66, 0.2], [0.2, 0.85, 0.85]], claw: ['#f6efe2', '#d5176e'] } };
