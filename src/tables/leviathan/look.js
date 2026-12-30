// Le Léviathan : voyants, lampes et pièces fixes qui n'appartiennent qu'à lui.
import * as THREE from 'three';
import { AXIS, BACK, LANE, LEFT, X, mirror } from '../../kit/cabinet.js';
import { bottomInserts, lamps } from '../../kit/look.js';
import { Parts, V, box, fence, line, plate, sweep, tube, turned } from '../../view/geo.js';
import { ccw } from '../../view/parts.js';
import { CABIN, CAPTIVE, CRANE, DEEP, HATCH_R, PORT, TENTACLES, build } from './plan.js';

export { build };
export const FLOOR = [0.13, 0.24, 0.25];
export const PRINT = [0.2, 0.3, 0.3];

/** Voyants : { name, x, y, r, arrow (angle), color }. Les flèches visent leur tir depuis la pointe du batteur opposé. */
const arrow = (name, u, tx, ty, color) => {
  const y = 0.566 - 0.35 * u * u, x = X(u);
  return { name: `fleche-${name}`, arrow: Math.atan2(x - tx, ty - y), x, y, r: 0.0112, color };
};
const around = (deg, R, more) => ({ x: PORT.x + R * Math.cos((deg * Math.PI) / 180), y: PORT.y + R * Math.sin((deg * Math.PI) / 180), ...more });
const EXPEDITION_COLORS = [0xff5a3c, 0xffb03a, 0xffe58a, 0x7dffb0, 0x5fc8ff, 0xc08cff];
export const INSERTS = [
  arrow('orbite-g', -0.195, 0.034, 0.7, 0x4db4ff), arrow('captif', -0.153, CAPTIVE.x, CAPTIVE.y, 0xff7ad0), arrow('machoire', -0.107, X(-0.1355), 0.63, 0xffb03a),
  arrow('cabine', -0.056, CABIN.x, CABIN.y, 0x7dffb0), arrow('kraken', 0, AXIS, 0.7, 0xff4a35), arrow('passe', 0.052, X(0.08), 0.7, 0xffe58a),
  arrow('abime', 0.107, X(0.1355), 0.63, 0xffb03a), arrow('cible-d', 0.153, X(0.19), 0.64, 0xffffff), arrow('orbite-d', 0.195, 0.5265, 0.7, 0x4db4ff),
  ...Array.from({ length: 6 }, (_, i) => around(165 - i * 30, 0.1235, { name: `mission-${i + 1}`, r: 0.0082, color: EXPEDITION_COLORS[i] })),
  ...[27, 40, 53].map((a, i) => around(a, 0.1465, { name: `quai-${i + 1}`, r: 0.0068, color: 0xffd870 })),
  around(127, 0.1465, { name: 'cap', r: 0.0068, color: 0x7dffb0 }), around(140, 0.1465, { name: 'plongee', r: 0.0068, color: 0x35ffc0 }), around(153, 0.1465, { name: 'extra', r: 0.0068, color: 0xff4a35 }),
  ...TENTACLES.map((t, i) => ({ name: `tentacule-${i + 1}`, x: X((i - 1) * 0.029), y: 0.668 - Math.abs(i - 1) * 0.004, r: 0.0065, color: 0x35ffc0 })),
  ...[0, 1, 2].map((i) => ({ name: `harpon-${i + 1}`, x: 0.0465, y: 0.462 + i * 0.033, r: 0.0062, color: 0xffb03a })),
  ...bottomInserts(),
];


export const LAMPS = lamps({
  general: [
    [0.0185, 0.577], [CAPTIVE.x, 0.768], [CAPTIVE.x, 0.835], [X(0.193), 0.69], [X(0.2), 0.755], [X(0.205), 0.81],
    [X(-0.075), 0.79], [X(-0.03), 0.95], [X(0.012), 0.835], [X(-0.03), 1.12], [X(-0.12), 1.05], [X(-0.19), 0.93], [0.543, 0.396],
  ],
  bumpers: [[X(0.078), 0.93], [X(0.168), 0.955], [X(0.117), 1.032]].map(([x, y]) => ({ at: [x, y, 0.052], color: [1, 0.35, 0.16], power: 0.03 })),
  mood: [
    ...[[-0.092, 0.35], [0.092, 0.35], [-0.092, 0.575], [0.092, 0.575], [0, 0.583]].map(([u, y]) => ({ at: [X(u), y, -0.022], color: [0.16, 0.95, 0.8], power: 0.0075 })),
    { at: [X(-0.038), 0.79, 0.012], color: [0.12, 1, 0.68], power: 0.003 },
    { at: [X(0.038), 0.79, 0.012], color: [0.12, 1, 0.68], power: 0.003 },
    { at: [X(-0.16), 1.262, 0.07], color: [0.15, 1, 0.7], power: 0.01 },
    { at: [X(0.06), 1.262, 0.07], color: [0.15, 1, 0.7], power: 0.01 },
  ],
});

export function parts(k, table) {
  wells(k);
  below(k, table);
  hut(k);
  mouth(k);
  harbour(k);
  quay(k);
}

/** Trappes des tentacules et bord du hublot. */
function wells(k) {
  for (const { x, y } of TENTACLES) {
    k.add('iron', turned([[HATCH_R, -0.0004], [HATCH_R, -0.11]], [x, y, 0], 40));
    k.add('brass', turned([[HATCH_R + 0.0011, 0], [HATCH_R + 0.0006, 0.0004], [HATCH_R, 0.0005], [HATCH_R, 0]], [x, y, 0], 48));
  }
  const { x, y, r } = PORT;
  k.add('walnut', turned([[r, -0.0004], [r, -0.014]], [x, y, 0], 96));
  k.add('brass', turned([[r + 0.006, 0], [r + 0.0055, 0.0004], [r, 0.0005], [r, 0]], [x, y, 0], 110));
  for (let i = 0; i < 24; i++) { const a = (i * Math.PI) / 12 + 0.2; k.add('steel', turned([[0.0011, 0], [0.0009, 0.0002], [0, 0.0003]], [x + (r + 0.003) * Math.cos(a), y + (r + 0.003) * Math.sin(a), 0.0004], 8)); }
}
/** Pied de la grue : un fût riveté sur le quai (la flèche est mobile). */
function quay(k) {
  const { x, y, z } = CRANE;
  k.add('iron', box(x - 0.022, y - 0.022, 0.036, x + 0.022, y + 0.022, 0.06));
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.add('metal#8c2b1d', tube([[x + a * 0.014, y + b * 0.014, 0.06], [x + a * 0.007, y + b * 0.007, z - 0.012]], 0.0016, { sides: 8 }));
  for (let i = 0; i < 6; i++) {
    const q = (t) => 0.014 - 0.007 * t, z0 = 0.06 + ((z - 0.072) * i) / 6, z1 = 0.06 + ((z - 0.072) * (i + 1)) / 6, r0 = q(i / 6), r1 = q((i + 1) / 6);
    for (const [a, b, c, d] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) k.add('metal#8c2b1d', tube([[x + a * r0, y + b * r0, z0], [x + c * r1, y + d * r1, z1]], 0.0009, { sides: 6 }));
  }
  k.add('brass', turned([[0.012, 0], [0.012, 0.004], [0.009, 0.005]], [x, y, z - 0.014], 28));
}
/** Bouées : flotteur rayé, jupe, dôme de verre sous sa cage de laiton. */
export function bumper(k, [x, y]) {
  {
    k.add('cream', turned([[0.031, 0], [0.031, 0.0012], [0.027, 0.0026], [0.019, 0.0032]], [x, y, 0], 40));
    k.add('red', turned([[0.0185, 0.003], [0.0205, 0.008], [0.0205, 0.017]], [x, y, 0], 40));
    k.add('cream', turned([[0.0205, 0.017], [0.0205, 0.027]], [x, y, 0], 40));
    k.add('red', turned([[0.0205, 0.027], [0.021, 0.037]], [x, y, 0], 40));
    k.add('brass', turned([[0.021, 0.037], [0.0295, 0.038], [0.0305, 0.0395], [0.0305, 0.0425], [0.0295, 0.044], [0.024, 0.0445]], [x, y, 0], 44));
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + 0.26;
      const at = (r, z) => [x + r * Math.cos(a), y + r * Math.sin(a), z];
      k.add('brass', tube([at(0.0262, 0.043), at(0.0258, 0.052), at(0.0215, 0.0612), at(0.0125, 0.0672), at(0.004, 0.0688)], 0.0011, { step: 0.003, sides: 8 }));
      k.add('steel', turned([[0.0019, 0], [0.0019, 0.0008], [0, 0.0016]], [...at(0.028, 0.0438)], 10));
    }
    k.add('brass', turned([[0.0055, 0.0675], [0.0058, 0.0695], [0.004, 0.0715], [0.0032, 0.0745], [0, 0.0755]], [x, y, 0], 20));
  }
}

/** Les Abysses : une cuve de récifs sous le plateau. */
function below(k, table) {
  const { x0, x1, y0, y1, z } = DEEP, top = -0.014, t = 0.008;
  k.add('sand', box(x0 - t, y0 - 0.04, z - 0.006, x1 + t, y1 + t, z));
  k.add('reef', box(x0 - t, y0 - 0.048, z, x0, y1 + t, top), box(x1, y0 - 0.048, z, x1 + t, y1 + t, top), box(x0, y1, z, x1, y1 + t, top), box(x0, y0 - 0.048, z, x1, y0 - 0.04, top)); // la paroi avant est en retrait : elle masquerait les batteurs
  for (const [a, b] of table.deepRails.slice(3)) k.add('brass', fence(line(a, b), 0.026, 0.001, z));
  for (const s of [1, -1]) k.add('steel', turned([[0.0095, 0], [0.0095, 0.0006], [0.004, 0.0008]], [X(-0.0525 * s), 0.392, z], 24));
  // Coraux le long des parois, hors du chemin de la bille.
  let seed = 5;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 26; i++) {
    const s = i % 2 ? 1 : -1, y = 0.345 + 0.23 * rnd(), h = 0.03 + 0.028 * rnd(), x = X(s * (0.1025 - 0.002 * rnd()));
    const b = [x - s * 0.006, y + 0.006 * (rnd() - 0.5), z + 0.034 + h * 0.4];
    k.add(['red', 'copper', 'cream'][i % 3], tube([[x, y, z + 0.034], b, [x - s * 0.004 * rnd(), y + 0.016 * (rnd() - 0.5), z + 0.034 + h * 0.62]], (q) => 0.0021 * (1 - q * 0.6), { step: 0.004, sides: 7 }));
  }
  // Coffre, posé sur le linteau de la porte.
  k.add('walnut', box(X(-0.026), 0.562, z + 0.031, X(0.026), 0.584, z + 0.045));
  for (const u of [-0.018, 0.018]) k.add('brass', box(X(u - 0.002), 0.5612, z + 0.031, X(u + 0.002), 0.5622, z + 0.0455));
}

/** Cabine du capitaine : un abri de quai au-dessus du trou. */
function hut(k) {
  const [x0, x1, y0, y1] = [X(-0.107), X(-0.054), 0.712, 0.772];
  k.add('walnut', box(x0, y0, 0.03, x1, y1, 0.062));
  for (const [x, y] of [[x0 + 0.003, y0 + 0.003], [x1 - 0.003, y0 + 0.003], [x0 + 0.003, y1 - 0.003], [x1 - 0.003, y1 - 0.003]]) k.add('steel', turned([[0.0026, 0], [0.0026, 0.03]], [x, y, 0], 12));
  const c = (x0 + x1) / 2, e = 0.007;
  for (const s of [1, -1]) {
    const n = [Math.sin(0.6) * s, 0, Math.cos(0.6)], a = [c, 0.081], b = [c + s * 0.034, 0.0585], th = 0.0016;
    const f = [y0 - e, y1 + e].map((y) => ({ p: V(c, y, 0.081), s: new THREE.Vector3(s, 0, 0), u: new THREE.Vector3(0, 1, 0) }));
    void n; void a; void b;
    k.add('copper', sweep(f, [{ points: s > 0 ? [[0, th], [0.034, th - 0.0225]] : [[0.034, th - 0.0225], [0, th]] }, { points: s > 0 ? [[0.034, -0.0225], [0, 0]] : [[0, 0], [0.034, -0.0225]] }]));
  }
  const gable = new THREE.Shape([[x0 - AXIS, 0.062], [x1 - AXIS, 0.062], [c - AXIS, 0.08]].map((q) => new THREE.Vector2(...q)));
  k.add('walnut', new THREE.ExtrudeGeometry(gable, { depth: y1 - y0, bevelEnabled: false }).translate(0, 0, -y1));
  k.add('brass', orbit([c, y0 - 0.0005, 0.05], 0.0072, 0.0014), box(x0 + 0.004, y0 - 0.001, 0.0325, x1 - 0.004, y0, 0.036));
  k.add('eye', new THREE.CylinderGeometry(0.0068, 0.0068, 0.001, 24).rotateX(Math.PI / 2).translate(...V(c, y0, 0.05).toArray()));
}

/** Gueule : une arche de cuivre dentée, et deux bras qui l'encadrent. */
function mouth(k) {
  const half = 0.046;
  const lip = Array.from({ length: 17 }, (_, i) => { const a = Math.PI * (1 - i / 16); return [X(half * Math.cos(a)), 0.807 - 0.012 * Math.sin(a), 0.032 + 0.026 * Math.sin(a)]; });
  k.add('copper', tube(lip, 0.005, { step: 0.004, sides: 14 }));
  for (let i = 1; i < 16; i++) {
    const [x, y, z] = lip[i];
    const g = new THREE.ConeGeometry(0.0026, 0.0105, 10).rotateX(Math.PI).translate(...V(x, y - 0.0035, z - 0.0085).toArray());
    k.add('cream', index(g));
  }
  arms(k, [
    [[0.33, 0.86, 0.02], [0.348, 0.85, 0.062], [0.366, 0.835, 0.1], [0.36, 0.815, 0.122], [0.342, 0.805, 0.114], [0.341, 0.805, 0.098]],
    [[0.23, 0.86, 0.02], [0.212, 0.85, 0.07], [0.195, 0.835, 0.115], [0.202, 0.812, 0.138], [0.22, 0.802, 0.13], [0.221, 0.803, 0.112]],
  ], 0.0105);
}
const index = (g) => { const q = g.index ? g.toNonIndexed() : g; q.setIndex(Array.from({ length: q.attributes.position.count }, (_, i) => i)); return q; };

/** Derrière l'arche : la rade, le sous-marin à quai et le phare. */
export const SUB = { x: X(-0.15), y: 1.3, z: 0.128 };
export const LIGHTHOUSE = { x: X(0.17), y: 1.335, lamp: 0.232 };
function harbour(k) {
  const wave = (y, z, amp, phase, kind) => {
    const n = 90;
    const top = Array.from({ length: n + 1 }, (_, i) => {
      const x = LEFT + 0.002 + ((LANE.right - LEFT - 0.004) * i) / n;
      const q = (x * 11 + phase) % 1;
      return [x, z + amp * (1 - Math.abs(2 * q - 1) ** 1.7) + amp * 0.35 * Math.sin(x * 19 + phase * 7)];
    });
    const shape = new THREE.Shape([[LANE.right - 0.002, 0.03], ...top.reverse(), [LEFT + 0.002, 0.03]].map(([x, h]) => new THREE.Vector2(x - AXIS, h)));
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.005, bevelEnabled: true, bevelSize: 0.0006, bevelThickness: 0.0006, bevelSegments: 2 });
    g.translate(0, 0, -y);
    k.add(kind, g);
  };
  wave(1.242, 0.05, 0.02, 0.1, 'sea1');
  wave(1.268, 0.07, 0.022, 0.55, 'sea2');
  wave(1.34, 0.088, 0.024, 0.3, 'sea1');
  // Sous-marin : coque de laiton rivetée, kiosque, hublots.
  const { x, y, z } = SUB, L = 0.092, R = 0.03;
  const hull3 = new THREE.LatheGeometry(Array.from({ length: 33 }, (_, i) => { const t = (i / 32) * 2 - 1; return new THREE.Vector2(Math.max(0.0002, R * (1 - Math.abs(t) ** 2.6) ** 0.62), t * L); }), 44).rotateZ(Math.PI / 2);
  k.add('brass', hull3.translate(...V(x, y, z).toArray()));
  for (const u of [-0.055, -0.028, 0, 0.028, 0.055]) {
    const rr = R * (1 - Math.abs(u / L) ** 2.6) ** 0.62;
    k.add('copper', new THREE.TorusGeometry(rr + 0.0002, 0.0014, 8, 48).rotateY(Math.PI / 2).translate(...V(x + u, y, z).toArray()));
  }
  k.add('brass', turned([[0.014, 0], [0.0135, 0.022], [0.0155, 0.023], [0.0155, 0.026], [0.0125, 0.027], [0.0125, 0.024]], [x, y, z + R - 0.004], 32));
  k.add('steel', tube([[x - 0.004, y, z + 0.045], [x - 0.004, y, z + 0.082], [x - 0.004, y - 0.004, z + 0.088], [x - 0.004, y - 0.012, z + 0.088]], 0.0018, { step: 0.003 }));
  for (const u of [-0.04, 0, 0.04]) k.add('brass', orbit([x + u, y - R * (1 - Math.abs(u / L) ** 2.6) ** 0.62 + 0.0015, z + 0.002], 0.0095, 0.002));
  k.add('copper', plate(ccw([[x + 0.066, y - 0.026], [x + 0.09, y - 0.03], [x + 0.09, y + 0.03], [x + 0.066, y + 0.026]]), z - 0.001, 0.002));
  // Phare : tour rayée sur son rocher.
  const P = LIGHTHOUSE, r = (h) => 0.0275 - 0.055 * (h - 0.05);
  k.add('iron', turned([[0.062, 0.035], [0.055, 0.06], [0.044, 0.074], [0.034, 0.082], [0, 0.084]], [P.x, P.y, 0], 9));
  for (let i = 0; i < 6; i++) { const a = 0.078 + i * 0.0225; k.add(i % 2 ? 'red' : 'cream', turned([[r(a), a], [r(a + 0.0225), a + 0.0225]], [P.x, P.y, 0], 40)); }
  k.add('brass', turned([[0.017, 0.21], [0.026, 0.213], [0.026, 0.2165], [0.015, 0.2175]], [P.x, P.y, 0], 40));
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; k.add('brass', tube([[P.x + 0.0245 * Math.cos(a), P.y + 0.0245 * Math.sin(a), 0.216], [P.x + 0.0245 * Math.cos(a), P.y + 0.0245 * Math.sin(a), 0.2275]], 0.0007, { sides: 6 })); }
  k.add('brass', tube(Array.from({ length: 33 }, (_, i) => [P.x + 0.0245 * Math.cos(i * Math.PI / 16), P.y + 0.0245 * Math.sin(i * Math.PI / 16), 0.2275]), 0.0009, { sides: 7 }));
  for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; k.add('brass', tube([[P.x + 0.0142 * Math.cos(a), P.y + 0.0142 * Math.sin(a), 0.217], [P.x + 0.0142 * Math.cos(a), P.y + 0.0142 * Math.sin(a), 0.246]], 0.0008, { sides: 6 })); }
  k.add('red', turned([[0.0185, 0.245], [0.0165, 0.249], [0.009, 0.258], [0.002, 0.2625]], [P.x, P.y, 0], 40));
  k.add('brass', turned([[0.002, 0.262], [0.0036, 0.265], [0.002, 0.268], [0.0006, 0.279], [0, 0.279]], [P.x, P.y, 0], 16));
}

/** Tête du kraken : manteau de cuivre à côtes (pièce mobile : voir live.js). */
export function krakenHead() {
  const spine = new THREE.SplineCurve([[0.031, 0.0], [0.034, 0.03], [0.041, 0.055], [0.043, 0.078], [0.042, 0.097], [0.047, 0.114], [0.051, 0.138], [0.048, 0.166], [0.038, 0.19], [0.022, 0.208], [0.009, 0.215], [0.0004, 0.216]].map(([a, b]) => new THREE.Vector2(a, b))).getPoints(72);
  const head = turned(spine.map((q) => [Math.max(0, q.x), q.y]), null, 96);
  const p = head.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const lean = Math.max(0, y - 0.1);
    const rib = 1 + 0.035 * Math.cos(12 * Math.atan2(z, x)) * Math.min(1, lean * 20);
    p.setXYZ(i, x * rib, y, z * rib * 0.86 - lean * lean * 2.2);
  }
  head.computeVertexNormals();
  return soften(head);
}

function arms(k, list, thick) {
  for (const points of list) {
    const r = (t) => thick * (1 - t) ** 0.8 + 0.0024;
    k.add('copper', tube(points, r, { step: 0.004, sides: 16 }));
    const c = new THREE.CatmullRomCurve3(points.map((q) => V(...q)), false, 'centripetal');
    for (let i = 3; i < 26; i++) {
      const t = i / 27;
      const q = c.getPointAt(t);
      const rr = r(t);
      const dir = c.getTangentAt(t);
      const under = new THREE.Vector3(0, -0.55, 0.85).addScaledVector(dir, -new THREE.Vector3(0, -0.55, 0.85).dot(dir)).normalize();
      const s = new THREE.TorusGeometry(rr * 0.36, rr * 0.13, 6, 14);
      s.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), under));
      q.addScaledVector(under, rr * 0.97);
      k.add('brass', s.translate(q.x, q.y, q.z));
      if (i % 2) {
        const band = new THREE.TorusGeometry(rr * 1.0, rr * 0.09, 6, 24);
        band.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir));
        const o = c.getPointAt(t + 0.012);
        k.add('brass', band.translate(o.x, o.y, o.z));
      }
    }
  }
}
function orbit([x, y, z], R, r) {
  const g = new THREE.TorusGeometry(R, r, 10, 30);
  const v = V(x, y - 0.002, z);
  return g.translate(v.x, v.y, v.z);
}
/** Normales moyennées entre sommets confondus. */
function soften(g) {
  const p = g.attributes.position, n = g.attributes.normal, sum = new Map();
  const key = (i) => `${p.getX(i).toFixed(5)},${p.getY(i).toFixed(5)},${p.getZ(i).toFixed(5)}`;
  for (let i = 0; i < p.count; i++) {
    const s = sum.get(key(i)) ?? [0, 0, 0];
    s[0] += n.getX(i); s[1] += n.getY(i); s[2] += n.getZ(i);
    sum.set(key(i), s);
  }
  for (let i = 0; i < p.count; i++) {
    const s = sum.get(key(i)), l = Math.hypot(...s) || 1;
    n.setXYZ(i, s[0] / l, s[1] / l, s[2] / l);
  }
  return g;
}

void Parts; void fence; void sweep; void line; void BACK; void LANE; void LEFT; void mirror; void ccw; void plate;
