// Les proies et le colosse : des as échappés d'une manche, pliés comme des papillons ; et la dame de pique, sortie de sa carte.
import * as THREE from 'three/webgpu';
import { AXIS } from '../../kit/cabinet.js';
import { tube, turned } from '../../view/geo.js';
import { canvas, drawCard } from './suits.js';

const UP = new THREE.Vector3(0, 1, 0);
const ball = (x, y, z, r, sx = 1, sy = 1, sz = 1, n = 18) => new THREE.SphereGeometry(r, n, Math.round(n * 0.75)).scale(sx, sy, sz).translate(x, y, z);
const rod = (a, b, r0, r1 = r0) => { const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), v = q.clone().sub(p), g = new THREE.CylinderGeometry(r1, r0, v.length(), 12); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, v.normalize())); return g.translate((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2); };
const wire = (pts, r) => tube(pts.map(([x, y, z]) => [AXIS + x, -z, y]), r, { step: 0.0012, sides: 8 });
const paper = (s, v, k) => { const map = new THREE.CanvasTexture(canvas(256, 368, (g, w, h) => drawCard(g, 0, 0, w, h, v, k))); Object.assign(map, { colorSpace: THREE.SRGBColorSpace, anisotropy: 8 }); const m = s.mat('#ffffff', { rough: 0.42, map }); m.side = THREE.DoubleSide; return m; };

function prey(s, g, i) {
  const m = paper(s, 1, i % 4), w = 0.0225, h = 0.0325, body = s.group(new THREE.Vector3(0, 0.003, 0), g);
  body.rotation.x = -0.28;
  // Deux moitiés de carte, qui battent autour du pli.
  const wing = (e) => {
    const q = new THREE.PlaneGeometry(w / 2, h, 8, 12).translate((e * w) / 4, h / 2, 0), P = q.attributes.position, U = q.attributes.uv;
    for (let j = 0; j < P.count; j++) { const x = Math.abs(P.getX(j)) / (w / 2), y = P.getY(j) / h; P.setZ(j, 0.0032 * x * x * (0.4 + y)); U.setX(j, 0.5 + (e > 0 ? U.getX(j) : U.getX(j) - 1) / 2); }
    q.computeVertexNormals();
    const a = s.group(new THREE.Vector3(), body); s.add(q, m, a); return a;
  };
  const [l, r] = [wing(-1), wing(1)];
  s.add(rod([0, 0.001, 0.0006], [0, 0.031, 0.0006], 0.0009, 0.0006), s.brass, body);
  for (const e of [-1, 1]) s.add(wire([[0, 0.0305, 0], [e * 0.003, 0.036, 0.001], [e * 0.0065, 0.0385, 0.002]], 0.0005), s.brass, body);
  return (t) => { const a = 0.35 + 0.42 * Math.sin(t * 13 + i * 1.7); l.rotation.y = a; r.rotation.y = -a; g.position.y += 0.0028 + 0.0024 * Math.sin(t * 6.5 + i); body.rotation.z = 0.12 * Math.sin(t * 3.2 + i); };
}

/** La dame de pique : robe à traîne semée de piques, collerette, couronne ; sa carte se dresse derrière elle. */
function colossus(s, g) {
  const black = s.mat('#14121a', { rough: 0.5 }), ivory = s.mat('#f0e2c8', { rough: 0.35 }), skin = s.mat('#e6c3a0', { rough: 0.45 }), red = s.mat('#a01420', { rough: 0.45 }), hair = s.mat('#231410', { rough: 0.5 }), gold = s.brass;
  const card = new THREE.BoxGeometry(0.0475, 0.0685, 0.0012, 1, 1, 1);
  const sheet = s.add(card, s.mat('#f0e6d0', { rough: 0.5 }), g); sheet.position.set(0, 0.036, -0.0135); sheet.rotation.x = -0.1;
  const print = s.add(new THREE.PlaneGeometry(0.0465, 0.0675), paper(s, 12, 0), sheet); print.position.z = 0.0008;
  const skirt = (r0, r1, h, folds, amp) => { const c = new THREE.CylinderGeometry(r1, r0, h, 84, 12, true), p = c.attributes.position; for (let i = 0; i < p.count; i++) { const v = 0.5 - p.getY(i) / h, a = Math.atan2(p.getZ(i), p.getX(i)), k = (1 + amp * Math.sin(a * folds) * v) * (1 - 0.2 * Math.sin(Math.PI * v)); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } c.computeVertexNormals(); return c; };
  s.add(skirt(0.0205, 0.0068, 0.032, 12, 0.07).translate(0, 0.016, 0), black, g);
  s.add(skirt(0.0212, 0.0198, 0.003, 12, 0.02).translate(0, 0.0016, 0), gold, g);
  // Panneau d'ivoire sur le devant, trois piques brodés.
  const front = new THREE.CylinderGeometry(0.0072, 0.0212, 0.0318, 16, 8, true, -0.32, 0.64); { const p = front.attributes.position; for (let i = 0; i < p.count; i++) { const v = 0.5 - p.getY(i) / 0.0318, k = 1 - 0.2 * Math.sin(Math.PI * v); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k + 0.0009); } front.computeVertexNormals(); }
  s.add(front.translate(0, 0.0162, 0), ivory, g);
  const spade = new THREE.Shape(); spade.moveTo(0, 1); spade.bezierCurveTo(0.25, 0.5, 0.95, 0.2, 0.95, -0.3); spade.bezierCurveTo(0.95, -0.82, 0.3, -0.86, 0.1, -0.42); spade.quadraticCurveTo(0.14, -0.82, 0.42, -1); spade.lineTo(-0.42, -1); spade.quadraticCurveTo(-0.14, -0.82, -0.1, -0.42); spade.bezierCurveTo(-0.3, -0.86, -0.95, -0.82, -0.95, -0.3); spade.bezierCurveTo(-0.95, 0.2, -0.25, 0.5, 0, 1);
  const pique = (r, d) => new THREE.ExtrudeGeometry(spade, { depth: d / r, bevelEnabled: false, curveSegments: 10 }).scale(r, r, r);
  for (const [y, r, z] of [[0.0075, 0.0034, 0.0168], [0.0155, 0.0027, 0.0126], [0.0222, 0.002, 0.0098]]) s.add(pique(r, 0.0009).rotateX(-0.42).translate(0, y, z), black, g);
  // Corsage, collerette plissée, buste.
  s.add(turned([[0.0068, 0.0315], [0.0062, 0.034], [0.0088, 0.0405], [0.0104, 0.045], [0.0075, 0.0485], [0.004, 0.0495]], null, 40), red, g);
  s.add(turned([[0.0071, 0.0312], [0.0076, 0.0325], [0.0068, 0.0338]], null, 40), gold, g);
  const ruff = new THREE.CylinderGeometry(0.0142, 0.0052, 0.0062, 96, 3, true); { const p = ruff.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), out = p.getY(i) / 0.0062 + 0.5; p.setY(i, p.getY(i) + 0.0013 * Math.sin(a * 16) * out - (Math.sin(a) > 0 ? 0.0032 * Math.sin(a) * out : 0)); } ruff.computeVertexNormals(); }
  const lace = s.mat('#fbf4e4', { rough: 0.5 }); lace.side = THREE.DoubleSide;
  s.add(ruff.translate(0, 0.0512, 0), lace, g);
  const head = s.group(new THREE.Vector3(0, 0.0508, 0), g);
  s.add(ball(0, 0.0008, 0, 0.0031, 1, 1.4, 1), skin, head);
  s.add(ball(0, 0.0083, 0.0008, 0.0062, 0.9, 1.12, 0.94, 28), skin, head);
  s.add(ball(0, 0.0098, -0.0016, 0.0074, 1.02, 1.02, 0.9, 26), hair, head);
  for (const e of [-1, 1]) { s.add(ball(e * 0.0066, 0.0078, -0.0002, 0.0031, 0.8, 1.35, 0.9), hair, head); s.add(ball(e * 0.0022, 0.0092, 0.0063, 0.00085), black, head); s.add(wire([[e * 0.0009, 0.0107, 0.0065], [e * 0.0023, 0.0115, 0.0062], [e * 0.0037, 0.0108, 0.0055]], 0.00035), hair, head); s.add(ball(e * 0.0066, 0.0036, 0.0016, 0.0009), gold, head); }
  s.add(ball(0, 0.0073, 0.0069, 0.0009, 0.8, 1.3, 1), skin, head);
  s.add(ball(0, 0.0047, 0.0064, 0.0012, 1.25, 0.55, 0.6), red, head);
  s.add(turned([[0.0064, 0.0143], [0.0068, 0.0152], [0.0066, 0.0168]], null, 40), gold, head);
  for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.2832 + Math.PI / 2, x = 0.0068 * Math.cos(a), z = 0.0068 * Math.sin(a); s.add(rod([x, 0.016, z], [x * 1.22, 0.0222, z * 1.22], 0.0013, 0.0004), gold, head); s.add(ball(x * 1.22, 0.0228, z * 1.22, 0.001), i % 2 ? red : ivory, head); }
  const arms = [-1, 1].map((x) => { const a = s.group(new THREE.Vector3(x * 0.0098, 0.0448, 0), g); s.add(ball(0, 0, 0, 0.0043, 1, 1, 1), red, a); s.add(rod([0, 0, 0], [x * 0.0068, -0.0085, 0.003], 0.0037, 0.0028), red, a); s.add(rod([x * 0.0068, -0.0085, 0.003], [x * 0.0062, -0.0035, 0.0125], 0.0028, 0.0015), black, a); s.add(ball(x * 0.0062, -0.003, 0.0135, 0.0019), skin, a); return a; });
  s.add(rod([-0.0062, -0.0135, 0.0142], [-0.0062, 0.0158, 0.0118], 0.0009), gold, arms[0]);
  s.add(pique(0.0036, 0.0014).translate(-0.0062, 0.019, 0.0108), black, arms[0]);
  s.add(ball(0.0062, 0.0004, 0.0142, 0.0024, 1, 0.85, 1), red, arms[1]);
  return (t, pain) => { arms[0].rotation.x = -0.25 - 0.32 * Math.sin(t * 2.1) - pain; arms[1].rotation.x = -0.35 + 0.2 * Math.sin(t * 1.6 + 1) - 0.6 * pain; head.rotation.set(-0.45 * pain, 0.3 * Math.sin(t * 0.9), 0.05 * Math.sin(t * 1.4)); sheet.rotation.z = 0.02 * Math.sin(t * 1.1) + 0.2 * pain * Math.sin(t * 40); };
}
export const figures = { prey, colossus, look: { gun: '#1c4a34', mirror: [[0.35, 1.3, 0.7], [1.5, 0.95, 0.35]], claw: ['#5a2412', '#e2b04a'] } };
