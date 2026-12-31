// Baba Yaga : voyants, lampes, la forêt sous la neige, les bouleaux, le grand poêle blanc, les nids de brindilles,
// la palissade d'os, les amanites ; au fond, une frise de bois découpé.
import * as THREE from 'three';
import { ARCH, AXIS, LANE, LEFT, X } from '../../kit/cabinet.js';
import { arrow, bottomInserts, lamps, ringOf, rowOf, spot } from '../../kit/look.js';
import { V, at3, ball3, box, cyl, hoop, plate, standing, tube, turned } from '../../view/geo.js';
import { AMANITE, BOUEES, FOUR, MARE, NID, NIDS, PALIS, RIDEAU, SOUCHE, build } from './plan.js';

export { build };
export const FLOOR = [0.07, 0.12, 0.11];
export const PRINT = [0.2, 0.24, 0.2];
export const FLIPPER = { cap: '#f1ead9', band: '#a5231b', hub: 'brass', spinner: '#a5231b' };
export const DOMES = [[1, 0.1, 0.05], [1, 0.1, 0.05], [1, 0.1, 0.05], [1, 0.1, 0.05]];
export const C = [MARE.x, MARE.y];
const MISSIONS = [0xffe0a0, 0xd8e4ff, 0xff4a35, 0xffb23a, 0x6fd6b4, 0xff8a3a];
export const GOLD = 'metal#dca23c', SNOW = 'matte#dfe8ec', BARK = 'matte#ebe5d6', MARK = 'matte#1d1a18', FIR = 'matte#1d4a38', FIR2 = 'matte#28614a', LOG = 'wood#a86a34', OLD = 'wood#6a4122', LACQ = 'matte#a8261c', MOSS = 'matte#4d6b2a', BONE = 'matte#e6dcc2', LIME = 'matte#eee7d8', BLUE = 'matte#27618a', LEAF = 'matte#c8a22e';
export const INSERTS = [
  arrow('sentier', -0.18, 0.557, 0.0335, 0.74, 0xffffff), arrow('oies', -0.134, 0.568, X(-0.183), 0.64, 0xff5a3c), arrow('fuseau-allee', -0.0865, 0.576, X(-0.1125), 0.68, 0xffe0a0),
  arrow('isba', 0, 0.584, X(0), 0.72, 0xffb23a), arrow('mortier', 0.0625, 0.579, X(0.104), 0.65, 0x6fd6b4), arrow('four', 0.1185, 0.57, X(0.171), 0.69, 0xff7a2a), arrow('orbite-d', 0.174, 0.557, 0.5265, 0.74, 0x7fa0ff),
  ...PALIS.ys.map((y, i) => spot(`crane-${i + 1}`, X(0.2215), y, 0xffd23a, 0.0062)),
  ...ringOf('mission', 6, C, 0.0985, 150, 30, MISSIONS, 0.0084),
  ...rowOf('oeuf', 3, [X(-0.0245), 0.664], [X(0.0245), 0.664], 0xffe2a8, 0.0064),
  ...rowOf('oie', 3, [X(-0.2045), 0.6], [X(-0.1615), 0.6], 0xff6a48, 0.0056),
  ...rowOf('cavalier', 3, [X(0.1675), 0.6], [X(0.2105), 0.6], [0xffffff, 0xff3a28, 0x4a68ff], 0.0056),
  ...rowOf('pain', 3, [X(0.155), 0.656], [X(0.187), 0.656], 0xffa03a, 0.005),
  ...rowOf('cran', 3, [X(-0.1125), 0.689], [X(-0.1125), 0.713], [0x6fd66a, 0x6fd6b4, 0xff5a3c], 0.0048),
  spot('vol-1', X(-0.1385), 0.43, 0x6fd6b4, 0.0074), spot('vol-2', X(0.1385), 0.43, 0x6fd6b4, 0.0074), spot('poupee', AXIS, 0.3165, 0xff7a8a, 0.0074),
  spot('cap', X(-0.102), 0.39, 0xffe08a), spot('extra', X(0.102), 0.39, 0xff4a35),
  ...bottomInserts(0xffd080, 0xff8a5a),
];
export const LAMPS = lamps({
  tint: [1, 0.7, 0.42], cold: [0.42, 0.6, 1],
  general: [
    [X(-0.232), 0.752], { at: [X(-0.236), 0.6, 0.03], bare: true }, { at: [0.538, 0.6, 0.03], bare: true }, [X(-0.232), 0.95], [X(0.165), 1.128], [X(-0.12), 1.13], [0.543, 0.396], [0.026, 0.44],
    { at: [X(0.225), 0.8, 0.05], bare: true }, { at: [X(-0.115), 0.86, 0.05], bare: true }, { at: [X(0.13), 0.96, 0.05], bare: true }, { at: [X(0.0), 0.95, 0.06], bare: true },
  ],
  bumpers: [...BOUEES, AMANITE].flatMap(([x, y], i) => [0.5, 2.6, 4.7].map((a) => ({ at: [Math.max(0.018, x + 0.033 * Math.cos(a)), y + 0.033 * Math.sin(a), 0.04], color: DOMES[i], power: 0.007 }))),
  mood: [
    { at: [X(0), 0.7, 0.1], color: [1, 0.66, 0.32], power: 0.009 }, { at: [FOUR.x, 0.69, 0.045], color: [1, 0.42, 0.1], power: 0.008 },
    { at: [X(-0.17), 1.3, 0.16], color: [0.5, 0.68, 1], power: 0.02 }, { at: [X(0.16), 1.29, 0.16], color: [1, 0.5, 0.26], power: 0.02 }, { at: [X(0.02), 0.95, 0.2], color: [0.75, 0.85, 1], power: 0.012 },
  ],
});

let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const mesh = (pos, idx) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2)); return g; };
/** Sapin : des étages de branches qui retombent, la neige dessus. */
export const fir = (k, x, y, z, h, r, tone = 0, snow = 1) => {
  const T = Math.max(4, Math.round(h / 0.018)), N = 22, off = rnd() * 7;
  k.add(OLD, cyl(x, y, z + h * 0.08, r * 0.13, r * 0.1, h * 0.17, { n: 8 }));
  for (let j = 0; j < T; j++) {
    const t = j / T, z0 = h * (0.1 + 0.78 * t), R = r * (1 - t * 0.86) * (0.94 + 0.1 * Math.sin(j * 5 + off)), H = h * (0.3 - 0.08 * t), leaf = [], idx = [];
    const cone = (R1, up, lift, cut) => { const pos = [0, z0 + H + lift, 0], ix = []; for (let q = 1; q <= 3; q++) for (let i = 0; i < N; i++) { const a = ((i + (j % 2) * 0.5) * Math.PI * 2) / N, w = q === 3 ? (i % 2 ? 1 : cut) : 1, s = (q / 3) * R1 * w, d = q === 3 && i % 2 ? -0.006 * (R / 0.03) : 0; pos.push(s * Math.cos(a), z0 + H * (1 - (q / 3) ** 0.75 * up) + lift + d, s * Math.sin(a)); } for (let i = 0; i < N; i++) { const n = (i + 1) % N; ix.push(0, 1 + n, 1 + i); for (let q = 0; q < 2; q++) { const a = 1 + q * N + i, b = 1 + q * N + n; ix.push(a, b, a + N, b, b + N, a + N); } } return at3(mesh(pos, ix), x, y, z); };
    k.add((j + tone) % 2 ? FIR : FIR2, cone(R, 1, 0, 0.72));
    if (snow) k.add(SNOW, cone(R * 0.8, 0.8, 0.0012, 0.6));
    void leaf; void idx;
  }
  k.add(snow ? SNOW : FIR2, cyl(x, y, z + h * 0.99, r * 0.09, 0.0002, h * 0.1, { n: 8 }));
};
/** Bouleau : écorce blanche, entailles noires, rameaux qui pleurent, feuilles d'or. */
const birchTree = (k, x, y, z, h, r, lean = 0, leaves = 26) => {
  const at = (t) => [x + lean * t * t, y, z + h * t];
  k.add(BARK, tube(Array.from({ length: 13 }, (_, i) => at(i / 12)), (t) => r * (1 - 0.62 * t), { sides: 12 }));
  for (let i = 0; i < h / 0.0085; i++) { const t = 0.03 + 0.9 * rnd(), a = Math.PI * (1 + rnd()), q = r * (1 - 0.62 * t), [u, v, w] = at(t); k.add(MARK, ball3(u + q * 0.93 * Math.cos(a), v + q * 0.93 * Math.sin(a), w, q * 0.42, { sx: 0.35 + 0.65 * Math.abs(Math.sin(a)), sy: 0.35 + 0.65 * Math.abs(Math.cos(a)), sz: 0.24, n: 7 })); }
  for (let i = 0; i < leaves; i++) {
    const t = 0.52 + 0.46 * (i / leaves), a = i * 2.4, l = 0.016 + 0.016 * rnd(), [u, v, w] = at(t), tip = [u + l * Math.cos(a), v + l * 0.55 * Math.sin(a), w + 0.004 - 0.018 * rnd()];
    k.add(MARK, tube([[u, v, w], [(u + tip[0]) / 2, (v + tip[1]) / 2, w + 0.007], tip], 0.0006, { sides: 5, step: 0.006 }));
    for (let j = 0; j < 6; j++) { const f = 0.5 + 0.1 * j; k.add(j % 3 ? LEAF : 'matte#e0bd48', ball3(u + (tip[0] - u) * f + 0.004 * (rnd() - 0.5), v + (tip[1] - v) * f + 0.004 * (rnd() - 0.5), w + 0.006 * Math.sin(f * 3) + (tip[2] - w) * f * f - 0.002, 0.0026, { sx: 0.9, sy: 0.9, sz: 0.35, n: 7 })); }
  }
};
/** Petite amanite de décor. */
const fungus = (k, x, y, z, s) => { k.add(LIME, turned([[0.24 * s, 0], [0.17 * s, 0.3 * s], [0.15 * s, 0.75 * s]], [x, y, z], 12)); k.add(LACQ, turned([[0.5 * s, 0.7 * s], [0.47 * s, 0.86 * s], [0.3 * s, 1.04 * s], [0, 1.1 * s]], [x, y, z], 18)); for (let i = 0; i < 6; i++) { const a = i * 1.05; k.add(LIME, ball3(x + 0.33 * s * Math.cos(a), y + 0.33 * s * Math.sin(a), z + 1.0 * s, 0.06 * s, { n: 6 })); } k.add(LIME, ball3(x, y, z + 1.09 * s, 0.07 * s, { n: 6 })); };
const stake = (k, x, y, h, r = 0.0023, m = LOG) => k.add(m, turned([[r, 0], [r, h - 0.004], [0.0004, h]], [x, y, 0], 8, 0.0002));

/** Bouées : pied, collerette, sous le chapeau rouge. */
export const bumper = (k, [x, y], i, z) => {
  k.add(MOSS, turned([[0.031, 0], [0.03, 0.0018], [0.025, 0.0032], [0.018, 0.0036]], [x, y, z], 40));
  k.add(LIME, turned([[0.0185, 0.003], [0.0165, 0.009], [0.0148, 0.02], [0.0152, 0.0335], [0.0195, 0.0415]], [x, y, z], 36));
  const N = 48, pos = [], idx = []; for (let q = 0; q < 3; q++) for (let j = 0; j < N; j++) { const a = (j * Math.PI * 2) / N, r = [0.0152, 0.0188, 0.0212][q] * (1 + (q === 2 ? 0.035 : 0.01) * Math.cos(a * 12)); pos.push(r * Math.cos(a), [0.0275, 0.0268, 0.0238][q] + (q === 2 ? 0.0009 * Math.cos(a * 12) : 0), r * Math.sin(a)); }
  for (let q = 0; q < 2; q++) for (let j = 0; j < N; j++) { const a = q * N + j, b = q * N + ((j + 1) % N); idx.push(a, b, a + N, b, b + N, a + N); }
  k.add(LIME, at3(mesh(pos, idx), x, y, z));
  k.add(LIME, turned([[0.02, 0.0405], [0.0236, 0.0422], [0.0236, 0.0438], [0.021, 0.0446]], [x, y, z], 40));
};

export function parts(k) { seed = 5; nests(k); oven(k); fence(k); hollow(k); stump(k); wood(k); }

/** Les nids : rangs de pieux, brindilles, et le rideau de branches porté par une poutre. */
function nests(k) {
  [-0.0755, -0.0015, 0.0725].forEach((u, i) => { const y1 = RIDEAU(u) - 0.004; for (let y = NID.front + 0.006; y < y1; y += 0.0058) stake(k, X(u) + 0.0004 * Math.sin(y * 900), y, 0.034 + 0.003 * Math.sin(y * 500 + i), 0.0026, i % 2 ? 'wood#8a5a30' : LOG); for (const h of [0.011, 0.026]) k.add(OLD, tube([[X(u), NID.front + 0.004, h], [X(u), y1, h]], 0.0013, { sides: 6 })); });
  for (const { x } of NIDS) for (let i = 0; i < 74; i++) { const a = rnd() * 7, r = 0.0232 + 0.006 * rnd(), s = 0.18 + 0.2 * rnd(), z = 0.0008 + 0.0022 * rnd(); k.add(i % 3 ? 'matte#a8854a' : 'matte#7a5a2c', tube([-1, 0, 1].map((q) => [x + (r + 0.0012 * (1 - q * q)) * Math.cos(a + q * s), NID.y + (r + 0.0012 * (1 - q * q)) * Math.sin(a + q * s), z + 0.0006 * q]), 0.0009, { sides: 5 })); }
  const beam = [-0.0775, -0.04, 0, 0.04, 0.0775].map((u) => [X(u), RIDEAU(u), 0.0475 + 0.0012 * Math.sin(u * 90)]);
  k.add(OLD, tube(beam, 0.0034, { sides: 10, step: 0.008 })); k.add(SNOW, tube(beam.map(([x, y, z]) => [x, y, z + 0.0026]), (t) => 0.0026 + 0.0007 * Math.sin(t * 40), { sides: 9, step: 0.005 }));
  for (const u of [-0.0775, 0.0775]) k.add(OLD, turned([[0.0032, 0], [0.0028, 0.05]], [X(u), RIDEAU(u) + 0.0005, 0], 12));
}

/** Le grand poêle russe : chaux blanche, frises peintes, la gueule rouge, la cheminée. */
function oven(k) {
  const F = FOUR, x0 = F.x - 0.031, x1 = F.x + 0.031, y0 = F.front + 0.006, y1 = 0.79, zt = 0.0475;
  const arch = (w, h, z = 0) => [[F.x - w, z], ...Array.from({ length: 17 }, (_, i) => { const a = Math.PI - (i * Math.PI) / 16; return [F.x + w * Math.cos(a), z + h - w * 0.55 + w * 0.55 * Math.sin(a)]; }), [F.x + w, z]];
  // Façade percée de la gueule : on y voit la bille entrer.
  const face = new THREE.Shape([[x0, 0], [x0, zt], [x1, zt], [x1, 0], [F.x + 0.0262, 0], ...arch(0.0262, 0.0355).reverse().slice(1, -1), [F.x - 0.0262, 0]].map(([x, z]) => new THREE.Vector2(x - AXIS, z)));
  const g = new THREE.ExtrudeGeometry(face, { depth: 0.0035, bevelEnabled: true, bevelSize: 0.0007, bevelThickness: 0.0007, bevelOffset: -0.0007, bevelSegments: 2 }).translate(0, 0, -y0 - 0.0035); g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i));
  k.add(LIME, g);
  k.add(LIME, box(x0, y0 + 0.0035, zt - 0.006, x1, y1, zt), box(x0, y0 + 0.0035, 0.001, F.x - F.half - 0.0012, y1, zt - 0.005), box(F.x + F.half + 0.0012, y0 + 0.0035, 0.001, x1, y1, zt - 0.005), box(x0, F.back + 0.002, 0.001, x1, y1, zt - 0.005));
  const rim = arch(0.0276, 0.037).map(([x, z]) => [x, y0 - 0.0012, z]); k.add(LACQ, tube(rim, 0.0017, { sides: 8 }));
  for (let i = 1; i < 16; i++) { const [x, , z] = rim[i], a = Math.atan2(z - 0.02, x - F.x); k.add(i % 2 ? BLUE : GOLD, ball3(x + 0.0032 * Math.cos(a), y0 - 0.0008, z + 0.0032 * Math.sin(a), 0.0012, { n: 7 })); }
  k.add('matte#5a1a0c', box(F.x - F.half + 0.0015, F.back - 0.003, 0.0005, F.x + F.half - 0.0015, F.back - 0.0018, 0.036)); k.add('glow#ff5a14:3', box(F.x - 0.019, F.back - 0.0036, 0.028, F.x + 0.019, F.back - 0.0031, 0.0345));
  // Corniche, frise de fleurs, couvercle.
  k.add(LACQ, box(x0 - 0.0016, y0 - 0.0018, zt, x1 + 0.0016, y1 + 0.001, zt + 0.0026)); k.add(LIME, box(x0 - 0.0006, y0 - 0.0008, zt + 0.0026, x1 + 0.0006, y1, zt + 0.0042));
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = F.x + s * 0.0286, z = 0.0085 + i * 0.012; k.add(i % 2 ? LACQ : BLUE, ...[0, 1, 2, 3].map((q) => ball3(x + 0.0013 * Math.cos(q * 1.571), y0 - 0.0006, z + 0.0013 * Math.sin(q * 1.571), 0.0009, { n: 6 }))); }
  // Cheminée, contre le pont : elle fume.
  const cx = X(0.153), cy = 0.772; k.add(LIME, box(cx - 0.0088, cy - 0.0088, zt + 0.004, cx + 0.0088, cy + 0.0088, 0.112)); for (const z of [0.066, 0.1]) k.add(LACQ, box(cx - 0.0102, cy - 0.0102, z, cx + 0.0102, cy + 0.0102, z + 0.0026)); k.add(LIME, box(cx - 0.0112, cy - 0.0112, 0.112, cx + 0.0112, cy + 0.0112, 0.1155)); k.add('matte#1a1412', box(cx - 0.006, cy - 0.006, 0.1155, cx + 0.006, cy + 0.006, 0.1161));
  // Bûches au pied, pains sur le rebord.
  for (const [u, y] of [[0.1575, 0.735], [0.166, 0.7365], [0.1745, 0.7345]]) k.add('matte#c07c34', turned([[0.0036, 0], [0.004, 0.0012], [0.0034, 0.0028], [0, 0.0037]], [X(u), y, zt + 0.0042], 16));
}

/** La palissade d'os : fémurs plantés, liés de corde ; derrière, la terre gelée. */
const femur = (k, x, y, h, r = 0.0026) => { k.add(BONE, turned([[r * 1.5, 0], [r * 1.35, 0.002], [r, 0.006], [r * 0.9, h / 2], [r, h - 0.007], [r * 1.3, h - 0.004]], [x, y, 0], 12)); for (const s of [-1, 1]) k.add(BONE, ball3(x, y + s * r * 0.85, h - 0.0025, r * 1.12, { n: 10 })); };
function fence(k) {
  const f = PALIS.x, w = f + 0.0305;
  for (const y of [0.5565, 0.518, 0.482, 0.4435]) femur(k, f + 0.0055, y, 0.0375);
  for (const z of [0.012, 0.0305]) k.add('matte#8a6a3a', tube([[f + 0.009, 0.44, z], [f + 0.009, 0.56, z]], 0.0013, { sides: 6 }));
  for (let i = 0; i < 9; i++) femur(k, f + 0.0175 + 0.003 * (i % 2), 0.444 + i * 0.0142, 0.04 + 0.006 * Math.sin(i * 2.3), 0.0023);
  k.add('matte#3a4a40', box(f + 0.0075, 0.44, 0.0005, w, 0.562, 0.004)); k.add(SNOW, tube([[f + 0.026, 0.444, 0.004], [f + 0.025, 0.5, 0.005], [f + 0.026, 0.558, 0.004]], (t) => 0.0055 + 0.001 * Math.sin(t * 30), { sides: 9, step: 0.006 }));
}
/** Le creux de l'amanite : mousse, racines, petites sœurs. */
function hollow(k) {
  for (const [x, y, s] of [[0.0185, 0.4275, 0.0135], [0.0265, 0.416, 0.0105], [0.0175, 0.409, 0.009]]) fungus(k, x, y, 0.0305, s);
  for (let i = 0; i < 22; i++) k.add(i % 2 ? MOSS : 'matte#5f7d34', ball3(0.0165 + 0.02 * rnd(), 0.382 + 0.044 * rnd(), 0.031, 0.0032 + 0.002 * rnd(), { sz: 0.6, n: 8 }));
  for (let i = 0; i < 6; i++) k.add(SNOW, ball3(0.5365 + 0.01 * rnd(), 0.386 + 0.036 * rnd(), 0.0305, 0.004 + 0.003 * rnd(), { sz: 0.45, n: 10 }));
  fungus(k, 0.5385, 0.417, 0.0305, 0.0105);
}
/** La souche où le mortier se pose. */
function stump(k) {
  const { x, y, r } = SOUCHE, N = 30, pos = [], idx = [], H = [0, 0.004, 0.012, 0.045, 0.077, 0.0805];
  H.forEach((z, j) => { for (let i = 0; i < N; i++) { const a = (i * Math.PI * 2) / N, q = r * [1.35, 1.15, 1, 0.97, 1, 0.97][j] * (1 + 0.035 * Math.sin(a * 7 + z * 40) + (j < 2 ? 0.09 * Math.cos(a * 5) : 0)); pos.push(q * Math.cos(a), z, q * Math.sin(a)); } });
  for (let j = 0; j < H.length - 1; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + ((i + 1) % N); idx.push(a, a + N, b, b, a + N, b + N); }
  k.add('wood#5e3d22', at3(mesh(pos, idx), x, y)); k.add('wood#c99a5c', cyl(x, y, 0.0802, r * 0.95, r * 0.95, 0.0012, { n: 30 })); for (const q of [0.3, 0.55, 0.8]) k.add(OLD, hoop(x, y, 0.0809, r * q, 0.0005, 'z', { n: 30, sides: 5 }));
  for (const [a, z, s] of [[-1.9, 0.03, 0.007], [-1.2, 0.045, 0.006], [-2.4, 0.06, 0.0055]]) k.add('matte#c98a3a', ball3(x + r * Math.cos(a), y + r * Math.sin(a), z, s, { sz: 0.3, n: 14 }));
}

/** La forêt : neige, sapins, bouleaux, et la frise de bois découpé au fronton. */
function wood(k) {
  const L = LEFT + 0.003, R = LANE.right - 0.003, z = 0.045, SOIL = 'matte#b9cad4';
  const hill = (u, y) => z + 0.03 * Math.min(1, Math.max(0, (y - 1.26) / 0.16)) * (0.6 + 0.4 * Math.sin(u * 13 + 1)) + 0.002 * Math.sin(u * 50 + y * 30);
  { const A = 60, B = 20, pos = [], idx = []; for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) { const u = L - AXIS + ((R - L) * i) / A, y = 1.228 + (0.204 * j) / B; pos.push(u, j === 0 ? 0.035 : hill(u, y), -y); } for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const a = i * (B + 1) + j, b = a + B + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } k.add(SOIL, mesh(pos, idx)); }
  const arch = (z0) => { const s = new THREE.Shape(), l = LEFT + 0.002 - AXIS, r = LANE.right - 0.002 - AXIS, q = ARCH.r + 0.0025, y0 = 1.02, a = Math.asin((y0 - ARCH.y) / q); s.moveTo(l, y0); for (let i = 0; i <= 60; i++) { const b = Math.PI - a - ((Math.PI - 2 * a) * i) / 60; s.lineTo(Math.max(l, Math.min(r, ARCH.x - AXIS + q * Math.cos(b))), ARCH.y + q * Math.sin(b)); } s.lineTo(r, y0); s.lineTo(r, 1.232); s.lineTo(l, 1.232); s.closePath(); return new THREE.ShapeGeometry(s, 1).rotateX(-Math.PI / 2).translate(0, z0, 0); };
  k.add(SOIL, arch(0.0368));
  // Sapins : du fond vers l'avant, plus serrés sur les bords ; au milieu, une trouée où passent les cavaliers.
  for (let i = 0; i < 13; i++) { const u = -0.262 + i * 0.0465; fir(k, X(u), 1.402 + 0.012 * Math.sin(i * 3), hill(u, 1.4) - 0.003, 0.085 + 0.035 * Math.abs(Math.sin(i * 1.9 + 0.6)), 0.024 + 0.005 * Math.sin(i * 2.1), i); }
  for (const [u, y, h, r] of [[-0.258, 1.352, 0.15, 0.033], [-0.2, 1.364, 0.12, 0.028], [-0.148, 1.35, 0.1, 0.024], [0.268, 1.35, 0.155, 0.034], [0.212, 1.362, 0.125, 0.028], [0.158, 1.35, 0.098, 0.024]]) fir(k, X(u), y, hill(u, y) - 0.003, h, r);
  for (const [x, y, h, r] of [[0.028, 1.2, 0.12, 0.0175], [0.572, 1.2, 0.13, 0.0185], [0.0265, 1.165, 0.075, 0.0125], [0.575, 1.163, 0.08, 0.0125]]) fir(k, x, y, 0.0365, h, r);
  birchTree(k, X(-0.226), 1.262, 0.044, 0.205, 0.0056, 0.012, 34); birchTree(k, X(-0.244), 1.245, 0.044, 0.165, 0.0046, -0.006, 24); birchTree(k, X(0.232), 1.258, 0.044, 0.2, 0.0055, -0.012, 34); birchTree(k, X(0.262), 1.246, 0.044, 0.17, 0.0046, 0.006, 24);
  for (const [x, y, s] of [[0.062, 1.212, 0.016], [0.076, 1.219, 0.012], [0.53, 1.214, 0.015], [0.515, 1.222, 0.011]]) fungus(k, x, y, 0.0365, s);
  // La frise : dentelle de bois, coqs et losanges.
  const o = [[L, 0.292], [L, 0.268]], n = 18, w = (R - L) / n, holes = []; for (let i = 0; i < n; i++) { const c = L + (i + 0.5) * w; for (let j = 0; j <= 8; j++) { const a = Math.PI - (j * Math.PI) / 8; o.push([c + (w / 2) * Math.cos(a), 0.268 - (i % 2 ? 0.0065 : 0.011) * Math.sin(a)]); } holes.push([c, 0.2685, 0.0031], [c - w * 0.27, 0.2755, 0.0019], [c + w * 0.27, 0.2755, 0.0019], [c, 0.2795, 0.0021]); } o.push([R, 0.292]);
  k.add('wood#b4793c', standing(o.reverse(), 1.4215, 0.003, { holes, bevel: 0.0005 })); k.add(LACQ, standing([[L, 0.2845], [R, 0.2845], [R, 0.2925], [L, 0.2925]], 1.4195, 0.002, { bevel: 0.0005 }));
  for (let i = 0; i < 2 * n; i++) k.add(GOLD, ball3(L + (i + 0.5) * w * 0.5, 1.4193, 0.2885, 0.0018, { n: 8 }));
  void V; void plate;
}
