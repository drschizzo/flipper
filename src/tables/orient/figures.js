// Les proies et le colosse : des pies voleuses, une perle au bec ; et l'homme au manteau, cape, haut-de-forme et lanterne sourde.
import * as THREE from 'three/webgpu';
import { AXIS } from '../../kit/cabinet.js';
import { tube, turned } from '../../view/geo.js';

const UP = new THREE.Vector3(0, 1, 0);
const ball = (x, y, z, r, sx = 1, sy = 1, sz = 1, n = 18) => new THREE.SphereGeometry(r, n, Math.round(n * 0.75)).scale(sx, sy, sz).translate(x, y, z);
const rod = (a, b, r0, r1 = r0) => { const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), v = q.clone().sub(p), g = new THREE.CylinderGeometry(r1, r0, v.length(), 12); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, v.normalize())); return g.translate(...p.lerp(q, 0.5).toArray()); };
const wire = (pts, r) => tube(pts.map(([x, y, z]) => [AXIS + x, -z, y]), r, { step: 0.0012, sides: 8 });
const lathe = (prof, n = 48) => new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), n);

/** Aile à trois rangs de plumes, tournée vers `e`. */
function wing(e, len, w) {
  const s = new THREE.Shape(); s.moveTo(0, -w * 0.45); s.quadraticCurveTo(len * 0.45, -w * 0.75, len, -w * 0.1);
  for (let i = 0; i < 6; i++) { const u = 1 - i / 6, v = 1 - (i + 1) / 6; s.quadraticCurveTo(len * (u + v) * 0.5 + 0.001, w * (0.62 + 0.25 * (1 - v)), len * v, w * (0.32 + 0.28 * (1 - v))); }
  s.lineTo(0, -w * 0.45);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.0007, bevelEnabled: true, bevelSize: 0.0003, bevelThickness: 0.0003, bevelSegments: 1, curveSegments: 5 });
  g.rotateX(Math.PI / 2); if (e < 0) { g.rotateZ(Math.PI); g.translate(0, 0, 0); g.scale(1, -1, 1); const ix = g.index; if (!ix) { const p = g.attributes; for (const k of ['position', 'normal', 'uv']) { const a = p[k], c = a.itemSize; for (let i = 0; i < a.count; i += 3) for (let q = 0; q < c; q++) { const t = a.array[(i + 1) * c + q]; a.array[(i + 1) * c + q] = a.array[(i + 2) * c + q]; a.array[(i + 2) * c + q] = t; } } } }
  return g;
}
function prey(s, g, i) {
  const black = s.mat('#12141c', { rough: 0.22 }), white = s.mat('#f4f1ea', { rough: 0.45 }), blue = s.mat('#1d4f8a', { rough: 0.18 }), pearl = s.mat('#fff4e4', { rough: 0.06 }), body = s.group(new THREE.Vector3(0, 0.016, 0), g);
  s.add(ball(0, 0, 0.0005, 0.0078, 0.82, 0.86, 1.35, 26), black, body);
  s.add(ball(0, -0.0022, 0.0022, 0.0066, 0.86, 0.78, 1.2, 24), white, body);
  s.add(ball(0, 0.0058, 0.0092, 0.0052, 1, 1, 1.06, 22), black, body);
  s.add(rod([0, 0.0056, 0.0135], [0, 0.0044, 0.0196], 0.0017, 0.0004), black, body);
  for (const e of [-1, 1]) { s.add(ball(e * 0.0037, 0.0073, 0.0122, 0.0009, 1, 1, 1, 10), white, body); s.add(ball(e * 0.0041, 0.0074, 0.0126, 0.0005, 1, 1, 1, 8), black, body); }
  // Longue queue étagée, reflets bleus.
  for (const [k, l, m] of [[0, 0.0245, black], [-1, 0.019, blue], [1, 0.019, blue]]) s.add(new THREE.BoxGeometry(0.0036, 0.0009, l).translate(k * 0.0024, 0.0004 - Math.abs(k) * 0.0008, -0.0085 - l / 2), m, body);
  // Le collier : sept perles pendues au bec.
  for (let j = 0; j < 7; j++) { const u = j / 6 - 0.5; s.add(ball(u * 0.0078, 0.0036 - 0.0092 * (1 - 4 * u * u), 0.0186, 0.0011 + 0.0006 * (1 - 2 * Math.abs(u)), 1, 1, 1, 10), pearl, body); }
  const [l, r] = [-1, 1].map((e) => { const a = s.group(new THREE.Vector3(e * 0.0048, 0.0036, 0.001), body); const q = s.add(wing(1, 0.0205, 0.0125), black, a), p = s.add(wing(1, 0.0098, 0.0092), white, a); p.position.y = 0.0007; q.scale.x = p.scale.x = 1; if (e < 0) a.rotation.y = Math.PI; return a; });
  return (t) => { const a = 0.75 * Math.sin(t * 15 + i * 1.7); l.rotation.z = -a; r.rotation.z = a; g.position.y += 0.003 + 0.0025 * Math.sin(t * 7 + i); body.rotation.x = -0.12 + 0.08 * Math.sin(t * 4 + i); };
}

/** L'homme au manteau : la cape balaie, le chapeau se soulève, la lanterne éclaire. */
function colossus(s, g) {
  const coat = s.mat('#1a1c26', { rough: 0.55 }), lining = s.mat('#8a1420', { rough: 0.4 }), skin = s.mat('#d8b08c', { rough: 0.45 }), white = s.mat('#f1ecdf', { rough: 0.4 }), felt = s.mat('#0f1016', { rough: 0.25 }), gold = s.brass, lamp = s.mat('#ffd98a', { rough: 0.2 });
  const drape = (r0, r1, h, folds, amp, open = 0) => { const c = new THREE.CylinderGeometry(r1, r0, h, 96, 16, true, open, Math.PI * 2 - 2 * open), p = c.attributes.position; for (let i = 0; i < p.count; i++) { const v = 0.5 - p.getY(i) / h, a = Math.atan2(p.getX(i), p.getZ(i)), k = 1 + amp * v * v * Math.sin(a * folds + v * 1.4); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } c.computeVertexNormals(); return c; };
  // Jambes, redingote, cape doublée de rouge.
  for (const e of [-1, 1]) { s.add(rod([e * 0.0046, 0.001, 0.002], [e * 0.0042, 0.017, 0], 0.0034, 0.0037), felt, g); s.add(ball(e * 0.0048, 0.0018, 0.0048, 0.0034, 0.9, 0.55, 1.7), felt, g); }
  s.add(drape(0.0148, 0.0086, 0.026, 9, 0.05, 0.16).translate(0, 0.0255, 0), coat, g);
  s.add(lathe([[0.0086, 0.038], [0.0092, 0.043], [0.0102, 0.0492], [0.0086, 0.0532], [0.0042, 0.0552]]), coat, g);
  for (let i = 0; i < 4; i++) s.add(ball(0.0024, 0.0335 + i * 0.0048, 0.0094 + 0.0003 * i, 0.0009, 1, 1, 0.6, 10), gold, g);
  const cape = s.group(new THREE.Vector3(0, 0.0525, -0.001), g), out = drape(0.0225, 0.0076, 0.046, 11, 0.09, 0.95), inn = drape(0.0217, 0.0068, 0.0455, 11, 0.09, 0.95);
  const back = s.mat('#8a1420', { rough: 0.4 }); back.side = THREE.BackSide; coat.side = THREE.DoubleSide; void lining;
  s.add(out.translate(0, -0.023, 0), coat, cape); s.add(inn.translate(0, -0.023, 0), back, cape);
  s.add(lathe([[0.0125, 0.045], [0.0118, 0.0495], [0.0072, 0.0535], [0.0062, 0.0572]], 40), coat, g); // pèlerine et col relevé
  s.add(ball(0, 0.0545, 0.0052, 0.0034, 1.3, 0.8, 0.8), white, g);
  const head = s.group(new THREE.Vector3(0, 0.0565, 0.0004), g);
  s.add(ball(0, 0.0048, 0.0006, 0.0062, 0.9, 1.1, 0.95, 26), skin, head);
  s.add(ball(0, 0.0046, 0.0068, 0.0013, 0.8, 1.5, 1), skin, head);
  for (const e of [-1, 1]) { s.add(ball(e * 0.0023, 0.0062, 0.0061, 0.00082, 1, 1, 0.6, 12), white, head); s.add(ball(e * 0.0023, 0.0062, 0.0067, 0.00055, 1, 1, 0.6, 10), felt, head); s.add(wire([[0, 0.0019, 0.0071], [e * 0.0026, 0.0012, 0.0066], [e * 0.0052, 0.0028, 0.005]], 0.0009), felt, head); s.add(wire([[e * 0.0008, 0.0079, 0.0064], [e * 0.0038, 0.0085, 0.0056]], 0.0006), felt, head); s.add(ball(e * 0.0055, 0.0046, 0.0002, 0.002, 0.6, 1.8, 1), felt, head); }
  // Loup de velours.
  s.add(new THREE.CylinderGeometry(0.0061, 0.0062, 0.0032, 30, 1, true, -1.2, 2.4).translate(0, 0.0063, 0.0004), felt, head);
  const hat = s.group(new THREE.Vector3(0, 0.0098, 0), head);
  s.add(lathe([[0, 0], [0.0108, 0.0004], [0.0112, 0.0012], [0.0068, 0.0016], [0.0062, 0.0024], [0.0061, 0.0125], [0.0069, 0.0152], [0.0064, 0.0158], [0, 0.0158]]), felt, hat);
  s.add(lathe([[0.0064, 0.002], [0.0065, 0.0046], [0.0062, 0.0047]]), s.mat('#8a1420', { rough: 0.35 }), hat);
  const arms = [-1, 1].map((x) => { const a = s.group(new THREE.Vector3(x * 0.0092, 0.0498, 0.001), g); s.add(rod([0, 0, 0], [x * 0.0062, -0.0095, 0.0028], 0.0036, 0.0029), coat, a); s.add(rod([x * 0.0062, -0.0095, 0.0028], [x * 0.0052, -0.0125, 0.0118], 0.0029, 0.0022), coat, a); s.add(ball(x * 0.0052, -0.0128, 0.0136, 0.0024), white, a); return a; });
  // Lanterne à gauche, collier à droite.
  const L = [-0.0052, -0.0215, 0.0142]; s.add(lathe([[0, 0], [0.0042, 0], [0.0042, 0.0012], [0.0034, 0.0014]], 24).translate(...L), gold, arms[0]); s.add(lathe([[0.0031, 0.0012], [0.0033, 0.0032], [0.0031, 0.0052]], 24).translate(...L), lamp, arms[0]); s.add(lathe([[0.0038, 0.005], [0.0022, 0.0068], [0.0008, 0.0075]], 24).translate(...L), gold, arms[0]);
  for (let j = 0; j < 9; j++) { const u = j / 8 - 0.5; s.add(ball(0.0052 + u * 0.007, -0.0145 - 0.0098 * (1 - 4 * u * u), 0.015, 0.0011, 1, 1, 1, 10), s.mat('#fff4e4', { rough: 0.06 }), arms[1]); }
  return (t, pain) => { cape.rotation.y = 0.16 * Math.sin(t * 1.5); cape.rotation.x = -0.05 + 0.05 * Math.sin(t * 2.3); arms[0].rotation.x = -0.15 + 0.18 * Math.sin(t * 1.8) - pain; arms[1].rotation.x = -0.45 + 0.25 * Math.sin(t * 2.4 + 1) - pain; head.rotation.set(-0.35 * pain, 0.45 * Math.sin(t * 0.8), 0); hat.position.y = 0.0098 + 0.009 * pain; hat.rotation.z = 0.5 * pain; };
}
export const figures = { prey, colossus, look: { gun: '#2a3a55', mirror: [[0.5, 0.85, 1.3], [1.4, 0.9, 0.4]], claw: ['#22262e', '#e2b04a'] } };
