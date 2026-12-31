// Le Voyage dans la Lune : voyants, lampes, et les coulisses : plancher de théâtre, verrière de Montreuil, toiles découpées,
// caméra de bois, trou du souffleur, savants à la lunette. Trois couleurs au pochoir sur un monde sépia : or, rose, turquoise.
import * as THREE from 'three';
import { ARCH, AXIS, LANE, LEFT, RIGHT, X } from '../../kit/cabinet.js';
import { arrow, bottomInserts, lamps, ringOf, rowOf, spot } from '../../kit/look.js';
import { at3, ball3, box, cone3, cyl, hoop, plate, standing, tube, turned } from '../../view/geo.js';
import { CANNON, DROPS, IRIS, LUNE, MUSHROOMS, TRAP, build } from './plan.js';

export { build };
export const FLOOR = [0.3, 0.25, 0.19];
export const PRINT = [0.36, 0.31, 0.24];
export const FLIPPER = { cap: '#efe4c8', band: '#b8425f', hub: 'brass', spinner: '#1c1712' };
export const ROSE_ = '#d8708a', TURQ = '#4fb0a8', OR = '#dca94a';
export const DOMES = [[1, 0.34, 0.42], [0.3, 0.9, 0.82], [1, 0.72, 0.24]];
export const C = [IRIS.x, IRIS.y];
export const GOLD = 'metal#d9a548', BRONZE = 'aged#8a5a2c', PLASTER = 'matte#efe6d0', SEPIA = 'matte#8d7a5e', DARK = 'matte#4a3c2c', CREAM = 'matte#e6d8b6', PINK = 'matte#d77f92', TEAL = 'matte#5fb3a9', PLANK = 'wood#8d6a42', PLANK2 = 'wood#7a5a38', BEAM = 'wood#5d4229', IRON = 'paint#2b2a28';
const TINT = [0xffc95a, 0xff7d9c, 0x4fd8d0, 0xffe9b8, 0xff9a5c, 0x9fd0ff];
export const INSERTS = [
  arrow('orbite-g', -0.184, 0.548, 0.034, 0.72, 0xffe2a0), arrow('mer', -0.132, 0.563, X(-0.181), 0.74, 0x3fd6cc), arrow('comete', -0.079, 0.573, X(-0.114), 0.64, 0xffb844), arrow('lune', -0.026, 0.578, LUNE.x, 0.88, 0xfff0c8),
  arrow('trappe', 0.027, 0.578, TRAP.x, 0.75, 0xff6f93), arrow('parapluie', 0.08, 0.573, X(0.15), 0.64, 0xff9a5c), arrow('lunette', 0.133, 0.563, X(0.199), 0.7, 0x9fd0ff), arrow('orbite-d', 0.184, 0.548, 0.5265, 0.72, 0xffe2a0),
  ...ringOf('mission', 6, C, 0.0725, 150, -150, TINT, 0.0092),
  ...ringOf('joue', 3, C, 0.1065, 107, 73, 0xff7d9c, 0.0076),
  ...ringOf('decor', 4, C, 0.1065, 156, 204, 0x4fd8d0, 0.0062),
  ...ringOf('bobine', 5, C, 0.1065, -30, 30, 0xffc95a, 0.0058),
  spot('cap', X(-0.032), 0.3135, 0xffe08a), spot('extra', X(0.032), 0.3135, 0xff4a45),
  ...rowOf('pas', 3, [X(-0.006), 0.664], [X(0.004), 0.784], 0xfff0c8, 0.0074),
  ...rowOf('selenite', 3, [RIGHT - 0.037, 0.559], [RIGHT - 0.037, 0.493], 0x8ff0b0, 0.0062),
  spot('meche', LEFT + 0.069, 0.511, 0xff7a30, 0.0068),
  ...bottomInserts(0x8fe8e0, 0xffd070),
];
export const LAMPS = lamps({
  tint: [1, 0.74, 0.46], cold: [0.62, 0.72, 0.86],
  general: [[X(-0.234), 0.68], [X(0.234), 0.68], [X(-0.12), 1.15], [X(0.12), 1.15], [X(0.0), 1.03], [X(0.19), 0.985], [X(-0.07), 0.985], [0.543, 0.43], [LEFT + 0.007, 0.41], [X(0.115), 0.645], [X(-0.0975), 0.93]],
  bumpers: MUSHROOMS.flatMap(([x, y], i) => [0.5, 2.6, 4.7].map((a) => ({ at: [x + 0.034 * Math.cos(a), y + 0.034 * Math.sin(a), 0.034], color: DOMES[i], power: 0.009 }))),
  mood: [
    { at: [LUNE.x - 0.05, 0.8, 0.06], color: [1, 0.84, 0.58], power: 0.009 }, { at: [LUNE.x + 0.05, 0.8, 0.09], color: [1, 0.84, 0.58], power: 0.008 },
    { at: [X(-0.17), 1.24, 0.1], color: [1, 0.72, 0.42], power: 0.02 }, { at: [X(0.02), 1.24, 0.09], color: [1, 0.78, 0.5], power: 0.02 }, { at: [X(0.18), 1.235, 0.12], color: [1, 0.72, 0.42], power: 0.02 },
    { at: [TRAP.x, 0.735, 0.066], color: [1, 0.6, 0.4], power: 0.004 },
  ],
});
export const CAMERA = { x: X(0.185), y: 1.292, z: 0.118 };
export const WHEEL = { x: X(0.008), y: 1.352, z: 0.17, r: 0.062 };
export const SPY = { x: X(0.2), y: 0.768, z: 0.068 };
export const SLABZ = 0.036;

/** Bouées : le pied des champignons géants ; les chapeaux poussent, ils sont ailleurs. */
export const bumper = (k, [x, y], i, z) => {
  k.add(CREAM, turned([[0.0275, 0], [0.026, 0.003], [0.0205, 0.008], [0.0175, 0.017], [0.0178, 0.028], [0.0195, 0.036], [0.0215, 0.0435]], [x, y, z], 40));
  k.add('matte#cdbb92', ...Array.from({ length: 15 }, (_, j) => { const a = (j * Math.PI * 2) / 15 + i; return tube([[x + 0.0262 * Math.cos(a), y + 0.0262 * Math.sin(a), z + 0.0022], [x + 0.0208 * Math.cos(a), y + 0.0208 * Math.sin(a), z + 0.0082], [x + 0.0179 * Math.cos(a), y + 0.0179 * Math.sin(a), z + 0.017], [x + 0.0182 * Math.cos(a), y + 0.0182 * Math.sin(a), z + 0.028]], 0.0009, { sides: 5, step: 0.004 }); }));
};

/** Plancher de scène, hors de l'arche. */
const stageFloor = (z, h) => {
  const L = LEFT + 0.002, R = LANE.right - 0.002, out = [], r = ARCH.r + 0.0035;
  const y0 = 1.04, a = Math.asin((y0 - ARCH.y) / r);
  out.push([L, y0]); for (let i = 0; i <= 60; i++) { const q = Math.PI - a - ((Math.PI - 2 * a) * i) / 60; out.push([Math.max(L, Math.min(R, ARCH.x + r * Math.cos(q))), ARCH.y + r * Math.sin(q)]); }
  out.push([R, y0], [R, 1.434], [L, 1.434]);
  return plate(out, z, h, { bevel: 0 });
};
export function parts(k) {
  theatre(k);
  house(k);
  camera(k);
  capsule(k);
  prompter(k);
  scholars(k);
  battery(k);
  rail(k);
  monorail(k);
  comet(k);
}

/** Les toiles découpées du fond, sur leurs rainures : montagnes de la Lune, toits de la ville. */
function theatre(k) {
  const L = LEFT + 0.003, R = LANE.right - 0.003, z = SLABZ;
  k.add(PLANK2, stageFloor(0.0005, z - 0.0005));
  for (let i = 0; i < 12; i++) k.add(i % 2 ? PLANK : 'wood#94724a', box(L + 0.0002, 1.2165 + i * 0.018, z, R - 0.0002, 1.2335 + i * 0.018, z + 0.0014, 0.02));
  for (let i = 0; i < 10; i++) { // Avancées de scène, de part et d'autre de l'arche.
    const y0 = 1.0365 + i * 0.018, y1 = y0 + 0.017, half = Math.sqrt(Math.max(0, (ARCH.r + 0.0045) ** 2 - (y0 - ARCH.y) ** 2)), kind = i % 2 ? '#8d6a42' : '#94724a';
    if (ARCH.x - half - L > 0.006) k.add(`wood${kind}`, box(L + 0.0002, y0, z, ARCH.x - half, y1, z + 0.0014, 0.02));
    if (R - ARCH.x - half > 0.006) k.add(`wood${kind}`, box(ARCH.x + half, y0, z, R - 0.0002, y1, z + 0.0014, 0.02));
  }
  // Rainures de coulisse, bordées de laiton.
  for (const y of [1.262, 1.318, 1.376]) k.add('metal#a07a3c', box(L, y - 0.0035, z + 0.001, R, y - 0.0025, z + 0.0022), box(L, y + 0.0045, z + 0.001, R, y + 0.0055, z + 0.0022));
  // Les toiles elles-mêmes sont peintes, et mobiles : elles sont dans live.js.
}
/** La verrière de Montreuil : fermes de fer, petits bois, cordages et sacs de lest. */
function house(k) {
  const L = LEFT + 0.004, R = LANE.right - 0.004, m = (L + R) / 2, top = 0.285, eave = 0.215;
  for (const y of [1.232, 1.422]) {
    k.add(IRON, tube([[L, y, SLABZ], [L, y, eave], [m, y, top], [R, y, eave], [R, y, SLABZ]], 0.0026, { sides: 8 }));
    k.add(IRON, tube([[L, y, eave], [R, y, eave]], 0.0015, { sides: 7 }));
    for (let i = 1; i < 8; i++) { const x = L + ((R - L) * i) / 8, h = eave + (top - eave) * (1 - Math.abs(x - m) / (m - L)); k.add(IRON, tube([[x, y, eave], [x, y, h]], 0.0012, { sides: 6 })); if (i < 7) { const x2 = x + (R - L) / 8, h2 = eave + (top - eave) * (1 - Math.abs(x2 - m) / (m - L)); k.add(IRON, tube(i < 4 ? [[x, y, eave], [x2, y, h2]] : [[x, y, h], [x2, y, eave]], 0.0011, { sides: 6 })); } }
  }
  k.add(IRON, tube([[m, 1.232, top], [m, 1.422, top]], 0.002, { sides: 7 }), ...[L, R].map((x) => tube([[x, 1.232, eave], [x, 1.422, eave]], 0.002, { sides: 7 })), ...[0.25, 0.75].map((t) => { const x = L + (R - L) * t; return tube([[x, 1.232, (eave + top) / 2], [x, 1.422, (eave + top) / 2]], 0.0014, { sides: 6 }); }));
  for (const x of [L, R]) for (const y of [1.27, 1.32, 1.37]) k.add(IRON, tube([[x, y, SLABZ], [x, y, eave]], 0.0014, { sides: 6 }));
  // Rideau roulé et ses embrasses.
  k.add(PINK, tube([[L + 0.006, 1.226, 0.213], [L + 0.1, 1.226, 0.205], [m, 1.226, 0.2025], [R - 0.1, 1.226, 0.205], [R - 0.006, 1.226, 0.213]], (t) => 0.0068 + 0.0011 * Math.sin(t * 160), { sides: 12, step: 0.0035 }));
  for (let i = 0; i < 9; i++) { const x = L + 0.03 + i * 0.063; k.add(GOLD, hoop(x, 1.226, 0.206 + 0.0055 * ((x - m) / (m - L)) ** 2, 0.0086, 0.0012, 'x', { n: 22 })); }
  for (const s of [-1, 1]) { const x = m + s * (m - L - 0.0125); k.add(PINK, ...[0, 1, 2].map((i) => tube([[x + s * (0.004 - i * 0.0052), 1.2265, 0.21], [x + s * (0.0045 - i * 0.005), 1.2265, 0.13], [x + s * (0.0062 - i * 0.0022), 1.2265, 0.095], [x + s * (0.005 - i * 0.005), 1.2265, SLABZ + 0.002]], (t) => 0.0038 + 0.0012 * Math.sin(t * 5), { sides: 9, step: 0.006 }))); k.add(GOLD, hoop(x + s * 0.0045, 1.2265, 0.095, 0.0078, 0.0016, 'z', { n: 22 })); }
}
/** La caméra : boîte de noyer, objectif de cuivre, pieds de frêne. La manivelle tourne ailleurs. */
function camera(k) {
  const { x, y, z } = CAMERA, w = 0.0185, d = 0.024, h = 0.026;
  k.add('wood#6a4224', box(x - w, y - d, z - h, x + w, y + d, z + h, 0.012));
  for (const s of [-1, 1]) for (const q of [-1, 1]) k.add(GOLD, box(x + s * w - 0.0026, y - d - 0.0006, z + q * h - 0.0026, x + s * w + 0.0026, y - d + 0.002, z + q * h + 0.0026));
  k.add(GOLD, cyl(x, y - d - 0.004, z + 0.004, 0.0118, 0.0118, 0.0085, { axis: 'y', n: 32 }), cyl(x, y - d - 0.0125, z + 0.004, 0.0098, 0.0098, 0.0105, { axis: 'y', n: 32 }), hoop(x, y - d - 0.0178, z + 0.004, 0.0095, 0.0013, 'y', { n: 32 }), hoop(x, y - d - 0.0085, z + 0.004, 0.0121, 0.001, 'y', { n: 32 }));
  k.add('paint#0c0f16', at3(new THREE.SphereGeometry(0.0088, 26, 16).scale(1, 1, 0.35), x, y - d - 0.0165, z + 0.004));
  // Magasins de pellicule, au-dessus.
  for (const [q, r] of [[-0.012, 0.0165], [0.0145, 0.0145]]) { k.add('paint#1a1613', cyl(x, y + q, z + h + 0.0145, r, r, 0.017, { axis: 'x', n: 40 })); k.add(GOLD, ...[-1, 1].map((s) => hoop(x + s * 0.0087, y + q, z + h + 0.0145, r * 0.93, 0.0009, 'x', { n: 34 })), ...[-1, 1].map((s) => cyl(x + s * 0.0092, y + q, z + h + 0.0145, 0.003, 0.003, 0.002, { axis: 'x', n: 14 }))); }
  // Trépied.
  k.add('wood#4b2f1a', box(x - 0.013, y - 0.013, z - h - 0.005, x + 0.013, y + 0.013, z - h));
  for (const [a, b] of [[-0.03, -0.024], [0.03, -0.024], [0, 0.036]]) { k.add('wood#a87c4c', tube([[x + a * 0.28, y + b * 0.28, z - h - 0.003], [x + a, y + b, SLABZ + 0.001]], 0.0023, { sides: 8, step: 0.01 })); k.add(GOLD, ball3(x + a, y + b, SLABZ + 0.0025, 0.0026, { n: 10 }), hoop(x + a * 0.64, y + b * 0.64, (z - h + SLABZ) / 2, 0.0028, 0.0008, 'z', { n: 14 })); }
}
/** L'obus en chantier, sur ses tréteaux, et son échelle. */
function capsule(k) {
  const x = X(-0.205), y = 1.275, z = SLABZ;
  const prof = [[0.0215, 0], [0.0225, 0.004], [0.0225, 0.038], [0.0205, 0.052], [0.015, 0.066], [0.0075, 0.0755], [0, 0.0785]];
  const lean = (g) => at3(g.rotateZ(0.42), x, y, z + 0.021);
  k.add(BRONZE, lean(turned(prof, null, 44, 0.0003)));
  k.add(GOLD, ...[0.006, 0.0225, 0.037].map((h) => lean(turned([[0.0226, h - 0.0012], [0.0236, h - 0.0008], [0.0236, h + 0.0008], [0.0226, h + 0.0012]], null, 44))));
  k.add(GOLD, ...Array.from({ length: 14 }, (_, i) => [0.0145, 0.0305].map((h) => { const a = (i * Math.PI * 2) / 14; return lean(new THREE.SphereGeometry(0.001, 8, 6).translate(0.0227 * Math.cos(a), h, 0.0227 * Math.sin(a))); })).flat());
  k.add('paint#17120e', lean(new THREE.CylinderGeometry(0.0068, 0.0068, 0.002, 26).rotateX(Math.PI / 2).translate(0, 0.0225, 0.022)));
  k.add(GOLD, lean(new THREE.TorusGeometry(0.0072, 0.0011, 8, 28).translate(0, 0.0225, 0.0228)));
  for (const u of [-0.02, 0.012]) k.add(BEAM, tube([[x + u - 0.008, y - 0.019, z], [x + u, y - 0.014, z + 0.0205]], 0.0022, { sides: 7 }), tube([[x + u + 0.008, y - 0.019, z], [x + u, y - 0.014, z + 0.0205]], 0.0022, { sides: 7 }), box(x + u - 0.003, y - 0.022, z + 0.0185, x + u + 0.003, y + 0.022, z + 0.0225));
  const lx = x + 0.049; for (const s of [-1, 1]) k.add('wood#a87c4c', tube([[lx + s * 0.0065, y - 0.014, z], [lx + s * 0.0052, y + 0.012, z + 0.094]], 0.0014, { sides: 7 }));
  for (let i = 1; i < 9; i++) k.add('wood#a87c4c', tube([[lx - 0.0062, y - 0.014 + 0.026 * (i / 9), z + 0.094 * (i / 9)], [lx + 0.0062, y - 0.014 + 0.026 * (i / 9), z + 0.094 * (i / 9)]], 0.0011, { sides: 6 }));
}
/** Le trou du souffleur : une coquille dorée au-dessus de la trappe, et sa rampe de quinquets. */
function prompter(k) {
  const T = TRAP, x = T.x, z = 0.05, y0 = T.front - 0.001, y1 = 0.7905;
  k.add(PLANK, ...Array.from({ length: 5 }, (_, i) => box(x - T.half - 0.0015 + i * 0.0132, y0, z - 0.004, x - T.half + 0.0112 + i * 0.0132, y1, z, 0.012)));
  k.add(PLANK2, box(x - T.half - 0.0016, y0 - 0.0014, z - 0.0125, x + T.half + 0.0016, y0 + 0.0016, z + 0.0008, 0.012));
  k.add(GOLD, tube([[x - T.half - 0.001, y0 - 0.0018, z - 0.0118], [x + T.half + 0.001, y0 - 0.0018, z - 0.0118]], 0.0011, { sides: 6 }));
  // Coquille : quart de sphère à godrons, ouverte vers le joueur.
  const R = 0.0275, H = 0.03, n = 11, yc = 0.753;
  const skin = (r, a, b) => [x + r * Math.cos(a) * Math.cos(b), yc + r * 0.98 * Math.sin(b), z + (H / R) * r * Math.sin(a) * Math.cos(b)];
  const pos = [], idx = [], N = 66, M = 14;
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const a = (i / N) * Math.PI, b = (j / M) * (Math.PI / 2), r = R * (1 + 0.05 * Math.abs(Math.cos((a * n) / 2 * 2 / 2 * 1)) - 0.02), p = skin(r, a, b); pos.push(p[0] - AXIS, p[2], -p[1]); }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const p = i * (M + 1) + j, q = p + M + 1; idx.push(p, p + 1, q, q, p + 1, q + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2));
  k.add('matte#e9d9b4', g);
  const back = g.clone(); { const ix = Array.from(back.index.array); for (let i = 0; i < ix.length; i += 3) [ix[i + 1], ix[i + 2]] = [ix[i + 2], ix[i + 1]]; back.setIndex(ix); back.computeVertexNormals(); const p = back.attributes.position, c = [x - AXIS, z, -yc]; for (let i = 0; i < p.count; i++) p.setXYZ(i, ...[p.getX(i), p.getY(i), p.getZ(i)].map((v, q) => c[q] + (v - c[q]) * 0.965)); }
  k.add('matte#9c3f52', back);
  k.add(GOLD, tube(Array.from({ length: 41 }, (_, i) => skin(R * 1.01, (i / 40) * Math.PI, 0)), 0.0017, { sides: 8 }));
  for (let i = 1; i < n; i++) k.add(GOLD, tube(Array.from({ length: 9 }, (_, j) => skin(R * 1.012, (i / n) * Math.PI, (j / 8) * 1.45)), 0.0008, { sides: 5 }));
  k.add(GOLD, ball3(x, yc, z + H + 0.003, 0.0034, { n: 14 }));
  // Masque du souffleur, dans l'ombre ; quinquets devant.
  k.add('glow#ffb060:3', ball3(x, yc + 0.012, z + 0.007, 0.0055, { sx: 1.7, sy: 0.5, n: 14 }));
  for (let i = 0; i < 5; i++) { const u = x - 0.024 + i * 0.012; k.add(GOLD, turned([[0.0036, 0], [0.0036, 0.0008], [0.0022, 0.0016], [0.0024, 0.0042]], [u, y0 + 0.006, z], 14)); k.add('glow#ffc070:3', ball3(u, y0 + 0.006, z + 0.0058, 0.0021, { sz: 1.35, n: 10 })); k.add('metal#c8b088', at3(new THREE.SphereGeometry(0.0046, 14, 8, 0, Math.PI, 0, Math.PI / 1.6).rotateY(Math.PI), u, y0 + 0.0072, z + 0.004)); }
  // Entre la coquille et la pente du fond : plancher.
  k.add(PLANK2, plate([[x + T.half, T.front], [X(0.1265), T.front], [X(0.128), 0.866], [x + T.half, 0.807]], 0.0335, 0.003));
}
/** Les savants : robes étoilées, chapeaux pointus, la grande lunette au milieu. Elle bouge, elle est ailleurs. */
export const robe = (x, y, z, s, turn = 0) => {
  const at = (g) => at3(g.rotateY(turn), x, y, z);
  return {
    robe: [at(turned([[0.0088 * s, 0], [0.0082 * s, 0.003 * s], [0.0056 * s, 0.0165 * s], [0.0046 * s, 0.0225 * s], [0.0024 * s, 0.0262 * s], [0, 0.0265 * s]], null, 24)), ...[-1, 1].map((q) => at(tube([[AXIS + q * 0.0042 * s, 0, 0.0222 * s], [AXIS + q * 0.0082 * s, -0.003 * s, 0.0165 * s], [AXIS + q * 0.0062 * s, -0.0078 * s, 0.0172 * s]], (t) => (0.0019 + 0.0012 * t) * s, { sides: 9, step: 0.0018 })))],
    skin: [at(ball3(AXIS, -0.0004 * s, 0.0292 * s, 0.0036 * s, { sz: 1.12, n: 18 })), at(ball3(AXIS, -0.0042 * s, 0.0288 * s, 0.001 * s, { n: 8 })), ...[-1, 1].map((q) => at(ball3(AXIS + q * 0.006 * s, -0.0086 * s, 0.0173 * s, 0.0014 * s, { n: 8 })))],
    beard: [at(turned([[0, 0.0195 * s], [0.0017 * s, 0.0225 * s], [0.0031 * s, 0.0272 * s], [0.0022 * s, 0.0288 * s]], [AXIS, -0.0019 * s, 0], 14))],
    hat: [at(turned([[0.0049 * s, 0.031 * s], [0.0051 * s, 0.0317 * s], [0.0037 * s, 0.0324 * s], [0.0006 * s, 0.0495 * s], [0, 0.05 * s]], null, 22))],
  };
};
function scholars(k) {
  const z = 0.036;
  k.add(PLANK2, box(X(0.1815), 0.7035, z - 0.004, X(0.2215), 0.9, z, 0.012));
  for (let i = 0; i < 15; i++) k.add(i % 2 ? PLANK : 'wood#94724a', box(X(0.1815), 0.704 + i * 0.013, z, X(0.2215), 0.7162 + i * 0.013, z + 0.0012, 0.02));
  for (const [u, y, s, turn, c, h] of [[0.1935, 0.808, 0.98, 0.3, 'matte#4f6f86', 'matte#d8a24a'], [0.2105, 0.722, 0.82, -0.3, 'matte#a8506a', 'matte#4f8f8a']]) {
    const q = robe(X(u), y, z + 0.0012, s, turn);
    k.add(c, ...q.robe); k.add('matte#d9ab86', ...q.skin); k.add('matte#efe9dc', ...q.beard); k.add(h, ...q.hat);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = (0.0077 - 0.0003 * i) * s; k.add(GOLD, ball3(X(u) + r * Math.cos(a), y + r * Math.sin(a), z + (0.0045 + i * 0.0015) * s, 0.0009 * s, { n: 6 })); }
  }
  // Pied de la lunette.
  for (const a of [0.6, 2.7, 4.7]) k.add('wood#a87c4c', tube([[SPY.x, SPY.y, SPY.z - 0.004], [SPY.x + 0.013 * Math.cos(a), SPY.y + 0.013 * Math.sin(a), z + 0.001]], 0.0013, { sides: 7 }));
  k.add(GOLD, ball3(SPY.x, SPY.y, SPY.z - 0.002, 0.0032, { n: 14 }));
}
/** Le socle du canon : charpente, plaque tournante, tonneau de poudre et boulets. */
function battery(k) {
  const { x, y } = CANNON, z = 0.0305;
  for (let i = 0; i < 6; i++) k.add(i % 2 ? PLANK : PLANK2, plate([[LEFT + 0.001, 0.4535 + i * 0.0188], [Math.min(0.0515, 0.03 + i * 0.012), Math.max(0.468, 0.4535 + i * 0.0188)], [i > 4 ? 0.036 : 0.0515, 0.4715 + i * 0.0185], [LEFT + 0.001, 0.4715 + i * 0.0185]], z - 0.0015, 0.003));
  k.add(BEAM, plate(Array.from({ length: 40 }, (_, i) => { const a = (i * Math.PI) / 20; return [x + 0.0235 * Math.cos(a), y + 0.0235 * Math.sin(a)]; }), z + 0.0008, 0.0035));
  k.add(GOLD, hoop(x, y, z + 0.0043, 0.0225, 0.0011, 'z', { n: 48 }));
  k.add('wood#7a5030', turned([[0.0066, 0], [0.0078, 0.006], [0.0078, 0.011], [0.0066, 0.017], [0, 0.017]], [LEFT + 0.0105, 0.466, z + 0.0015], 22));
  for (const h of [0.004, 0.013]) k.add(IRON, hoop(LEFT + 0.0105, 0.466, z + 0.0015 + h, 0.0076, 0.0009, 'z', { n: 22 }));
}
/** Les rails de la Lune, et la cale du fond. */
function rail(k) {
  for (const s of [-1, 1]) k.add(GOLD, box(LUNE.x + s * 0.024 - 0.0012, 0.842, 0.0002, LUNE.x + s * 0.024 + 0.0012, 1.0, 0.0011, 0.02));
  for (let i = 0; i < 9; i++) k.add('paint#5d4229', box(LUNE.x - 0.029, 0.848 + i * 0.018, 0.0002, LUNE.x + 0.029, 0.852 + i * 0.018, 0.0007));
}
/** Le rail des parapluies : un jonc de laiton, au-dessus des deux descentes, sur potences. */
export const HANG = 0.074;
function monorail(k) {
  for (const [i, d] of DROPS.entries()) {
    const p = d.slice(0, i ? undefined : -1).map(([x, y, z]) => [x, y, z + HANG]);
    k.add(GOLD, tube(p, 0.0019, { sides: 8, step: 0.005 }));
  }
  const arm = (x, y, z, to) => k.add('metal#b98a3e', tube([[x, y, z], [(x + to[0]) / 2, (y + to[1]) / 2, z + 0.013], [to[0], to[1], to[2]]], 0.0015, { sides: 7, step: 0.004 }), ball3(x, y, z, 0.003, { n: 12 }), cyl(to[0], to[1], to[2], 0.004, 0.004, 0.004, { axis: 'x', n: 14 }));
  const D = DROPS[1];
  arm(D[4][0], D[4][1], D[4][2] + HANG, [RIGHT - 0.0015, D[4][1], D[4][2] + HANG - 0.004]);
  arm(D[6][0], D[6][1], D[6][2] + HANG, [RIGHT - 0.0015, D[6][1], D[6][2] + HANG - 0.004]);
  arm(D[8][0], D[8][1], D[8][2] + HANG, [RIGHT - 0.0015, D[8][1] + 0.012, D[8][2] + HANG + 0.002]);
  // Potence de départ : un mât dans la scène.
  const [x, y, z] = D[0];
  k.add('metal#b98a3e', tube([[x, y, z + HANG], [x + 0.004, y + 0.05, z + HANG + 0.03], [x + 0.012, 1.17, z + HANG + 0.028], [x + 0.016, 1.224, z + 0.03], [x + 0.016, 1.224, SLABZ]], 0.0021, { sides: 8, step: 0.006 }), turned([[0.008, 0], [0.008, 0.002], [0.004, 0.005]], [x + 0.016, 1.224, SLABZ], 22));
}
/** La comète, en haut de sa boucle : étoile d'or, queue de rubans. */
function comet(k) {
  const x = X(-0.188), y = 1.076, z = 0.163, star = (r, q, n, y0, t) => standing(Array.from({ length: 2 * n }, (_, i) => { const a = Math.PI / 2 + (i * Math.PI) / n, d = i % 2 ? r * q : r; return [x + d * Math.cos(a), z + d * Math.sin(a)]; }), y0, t, { bevel: 0.0006 });
  k.add(GOLD, star(0.0245, 0.5, 8, y, 0.0022));
  k.add('metal#f0cf86', star(0.016, 0.55, 8, y - 0.0016, 0.0018));
  k.add(PLASTER, at3(new THREE.SphereGeometry(0.0082, 28, 18).scale(1, 1, 0.5), x, y - 0.0018, z));
  for (const s of [-1, 1]) k.add('paint#2a211a', ball3(x + s * 0.0028, y - 0.0057, z + 0.0014, 0.0008, { n: 8 }));
  k.add('paint#b8425f', tube([[x - 0.0026, y - 0.0054, z - 0.0026], [x, y - 0.006, z - 0.0038], [x + 0.0026, y - 0.0054, z - 0.0026]], 0.0005, { sides: 5 }));
  [[GOLD, 0], ['paint#d77f92', 0.0075], ['paint#5fb3a9', -0.0075]].forEach(([c, d], i) => k.add(c, tube([[x + 0.014, y + 0.001, z + d * 0.6], [x + 0.042, y + 0.002, z + d + 0.009], [x + 0.07, y + 0.004, z + d * 1.4 + 0.003 * i], [x + 0.1, y + 0.006, z + d * 1.8 + 0.009]], (t) => 0.0024 * (1 - t) + 0.0005, { sides: 7, step: 0.003 })));
  k.add(GOLD, tube([[x, y + 0.002, z - 0.02], [x, y + 0.002, 0.0]], 0.0016, { sides: 7 }));
  void cone3;
}
