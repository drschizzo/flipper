// Rien ne va plus : voyants, lampes, et tout ce qui est maçonné — le tambour d'acajou de la roulette, l'escalier de marbre et son
// tapis, la route de la corniche, la chambre forte, le bandit manchot de fonte ; au fond, le casino, ses palmiers et la baie.
import * as THREE from 'three';
import { AXIS, LANE, LEFT, RIGHT, X } from '../../kit/cabinet.js';
import { arrow, bottomInserts, lamps, rowOf, spot } from '../../kit/look.js';
import { V, ball3, box, cone3, cyl, hoop, plate, sector, standing, tube, turned } from '../../view/geo.js';
import { ccw } from '../../view/parts.js';
import { BUMPERS, CLOTH, HIGH, ODD, PAIR, PILE, ROSE, SAFE, SHOE, SLOT, STUDS, WHEEL, build } from './plan.js';

export { build };
export const FLOOR = [0.12, 0.13, 0.08];
export const PRINT = [0.1, 0.26, 0.17];
export const FLIPPER = { cap: '#f6eed8', band: '#a3161e', hub: 'brass', spinner: '#0f4a33' };
export const DOMES = [[1, 0.8, 0.48], [1, 0.8, 0.48], [1, 0.8, 0.48]];
export const C = [ROSE.x, ROSE.y];
/** L'éventail de six cartes autour de la fenêtre : angles (°) et rayon du voyant. */
export const FAN = { from: 156, to: 24, r: 0.099 };
export const fanAt = (i) => ((FAN.from + ((FAN.to - FAN.from) * i) / 5) * Math.PI) / 180;
const MISSIONS = [0xff5a4a, 0xffd23c, 0x6fd8ff, 0xffa03c, 0xc8a0ff, 0x7af0a0];
export const INSERTS = [
  arrow('orbite-g', -0.202, 0.6, 0.034, 0.7, 0xffc861), arrow('corniche', -0.138, 0.585, 0.099, 0.64, 0x6fd8ff), arrow('couleur', -0.0905, 0.6, 0.1605, 0.69, 0xffffff),
  arrow('sabot', -0.0385, 0.588, SHOE.x, SHOE.y, 0x7af0a0), arrow('escalier', 0.0165, 0.588, 0.2945, 0.63, 0xffffff), arrow('coffre', 0.0735, 0.592, SAFE.x + 0.02, SAFE.y, 0xffb03c),
  arrow('jetons', 0.186, 0.585, PILE.x, PILE.y, 0xff5a4a),
  spot('mise-1', 0.1405, 0.671, 0xff3a34, 0.0066), spot('mise-2', 0.1795, 0.671, 0xfff0d0, 0.0066), spot('mise-3', 0.0505, 0.505, 0xffe08a, 0.0066), spot('mise-4', 0.5095, 0.505, 0xffe08a, 0.0066),
  ...rowOf('main', 2, [SHOE.x, 0.705], [SHOE.x, 0.728], 0x7af0a0, 0.0058),
  ...rowOf('verrou', 2, [0.3895, 0.768], [0.4125, 0.792], 0xffb03c, 0.0058), spot('garde-1', 0.4255, 0.762, 0xff5a4a, 0.0068),
  ...rowOf('double', 4, [0.473, 0.622], [0.494, 0.676], [0xffd070, 0xffb050, 0xff8040, 0xff4a34], 0.0056),
  ...Array.from({ length: 6 }, (_, i) => spot(`mission-${i + 1}`, C[0] + FAN.r * Math.cos(fanAt(i)), C[1] + FAN.r * Math.sin(fanAt(i)), MISSIONS[i], 0.0084)),
  spot('cap', X(-0.0945), 0.372, 0xff5a4a), spot('extra', X(0.0945), 0.372, 0xffd23c),
  ...bottomInserts(0xffe0a0, 0xffb050),
];

/** Candélabres à globe : [x, y, pied, hauteur]. */
export const GLOBES = [[0.3265, 0.6455, 0, 0.062], [0.2645, 0.6455, 0, 0.062], [0.4255, 0.851, 0.0345, 0.075], [0.058, 0.65, 0.0345, 0.06]];
export const LAMPS = lamps({
  tint: [1, 0.72, 0.42], cold: [0.55, 0.68, 1],
  general: [
    [0.335, 1.115], [0.45, 1.118], [0.543, 0.394], [0.017, 0.394], { at: [0.3, 0.9, 0.022], power: 0.012, bare: true }, { at: [0.12, 1.12, 0.022], power: 0.016, bare: true }, { at: [0.5, 1.06, 0.03], power: 0.014, bare: true },
    { at: [WHEEL.x + 0.02, WHEEL.y - 0.05, 0.155], color: [1, 0.84, 0.6], power: 0.026, bare: true },
    { at: [0.2, 0.73, 0.075], color: [1, 0.8, 0.52], power: 0.004, bare: true }, { at: [0.44, 0.8, 0.06], color: [1, 0.76, 0.44], power: 0.005, bare: true },
    ...GLOBES.map(([x, y, , z]) => ({ at: [x, y, z], color: [1, 0.76, 0.44], power: 0.0042, bare: true })),
    { at: [0.12, 1.29, 0.13], color: [1, 0.7, 0.4], power: 0.022, bare: true }, { at: [0.48, 1.29, 0.13], color: [1, 0.7, 0.4], power: 0.022, bare: true },
  ],
  bumpers: BUMPERS.map(([x, y]) => ({ at: [x, y, 0.052], color: [1, 0.76, 0.44], power: 0.02 })),
  mood: [
    { at: [WHEEL.x - 0.03, WHEEL.y - 0.02, 0.17], color: [1, 0.82, 0.55], power: 0.05 },
    { at: [SAFE.x + 0.01, SAFE.y - 0.01, 0.035], color: [1, 0.6, 0.2], power: 0.003 },
    { at: [SLOT.x, SLOT.y - 0.03, 0.06], color: [1, 0.6, 0.3], power: 0.005 },
  ],
});

const GOLD = 'metal#e8b456', OLD = 'aged#bd8f40', MARBLE = 'matte#f0e8d8', VEIN = 'matte#cfc2ac', MAHOG = 'wood#6a2412', DARKW = 'wood#3c140a', GREEN = 'paint#0f4a33', FELT = 'matte#14573a', RED = 'paint#a3161e', IVORY = 'paint#f1e5c8', IRON = 'paint#173a30', BLACK = 'matte#14110f', COPPER = 'matte#6fae9a', STUCCO = 'matte#f1dfbd', SLATE = 'matte#5d6f7c', LEAF = 'matte#2f6a34', BARK = 'matte#7d5f3e';

/** Forme construite autour de (AXIS, 0, 0) puis penchée vers le joueur et posée à la place de la roulette. */
export const lean = (g) => { g.rotateX(Math.atan(WHEEL.tilt)); const v = V(WHEEL.x, WHEEL.y, 0); return g.translate(v.x, v.y, v.z); };

/** Bouées : trois plaques de jeu géantes empilées, rayées sur la tranche. */
export const bumper = (k, [x, y], i, z) => {
  const [a, b] = [['paint#a3161e', IVORY], ['paint#0f4a33', IVORY], ['paint#1c2c58', IVORY]][i];
  k.add('brass', turned([[0.0325, 0], [0.0325, 0.0014], [0.029, 0.003], [0.02, 0.0036]], [x, y, z], 44));
  for (let j = 0; j < 3; j++) for (let s = 0; s < 16; s++) k.add(s % 4 === 0 ? b : a, sector([[0.0195, 0.0036 + j * 0.0094], [0.0213, 0.0046 + j * 0.0094], [0.0213, 0.0118 + j * 0.0094], [0.0195, 0.0126 + j * 0.0094]], [x + 0.0007 * Math.cos(j * 2.4 + i), y + 0.0007 * Math.sin(j * 2.4 + i), z], s, 16, 3));
  k.add(GOLD, turned([[0.0225, 0.0345], [0.0272, 0.0372], [0.0278, 0.0392], [0.0262, 0.0415], [0.0232, 0.0422]], [x, y, z], 52));
  for (let s = 0; s < 12; s++) { const q = (s / 12) * Math.PI * 2; k.add(s % 3 ? GOLD : b, ball3(x + 0.0268 * Math.cos(q), y + 0.0268 * Math.sin(q), z + 0.0408, 0.0016, { n: 9 })); }
};

export function parts(k, table) {
  wheel(k);
  stairs(k, table);
  road(k, table);
  cloth(k);
  vault(k);
  slot(k);
  globes(k);
  balcony(k);
  bay(k);
}

/** Tambour, pente et couronne : acajou ciré, jonc de laiton, huit losanges. */
function wheel(k) {
  const Z = WHEEL.z, O = AXIS, R = WHEEL.R;
  // Socle droit, à panneaux et pilastres, coupé par la pente du plateau de jeu.
  const n = 24;
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * Math.PI * 2, h = Z + 0.03 + R * Math.sin(a) * WHEEL.tilt, at = (r, b) => [WHEEL.x + r * Math.cos(b), WHEEL.y + r * Math.sin(b)], d = Math.PI / n;
    const o = [at(R - 0.004, a - d), at(R, a - d), at(R, a + d), at(R - 0.004, a + d)];
    k.add(i % 2 ? MAHOG : DARKW, plate(ccw(o), 0.0004, h, { bevel: 0.0004 }));
    if (i % 2) k.add('brass', turned([[0.0024, 0.002], [0.0024, 0.006], [0.0017, 0.0085], [0.0017, h - 0.012], [0.0026, h - 0.009], [0.0026, h - 0.006]], [...at(R + 0.0004, a), 0], 12));
    else k.add(GOLD, tube([[...at(R + 0.0006, a - d * 0.62), 0.013], [...at(R + 0.0006, a + d * 0.62), 0.013], [...at(R + 0.0006, a + d * 0.62), h - 0.0145], [...at(R + 0.0006, a - d * 0.62), h - 0.0145], [...at(R + 0.0006, a - d * 0.62), 0.013]], 0.0011, { sides: 6 }));
  }
  k.add('brass', turned([[R + 0.0004, 0.0002], [R + 0.0042, 0.0002], [R + 0.0042, 0.0034], [R + 0.0014, 0.0062], [R, 0.0062]], [WHEEL.x, WHEEL.y, 0], 96));
  // La cuve : pente de loupe claire, bord de course, couronne.
  k.add('wood#8a4a22', lean(turned([[0.0738, Z + 0.0062], [0.0752, Z + 0.0072], [0.0878, Z + 0.0264]].reverse(), [O, 0, 0], 120)));
  k.add('wood#5c1f10', lean(turned([[0.0876, Z + 0.0262], [0.091, Z + 0.0315], [0.0923, Z + 0.036], [0.0923, Z + 0.0435]].reverse(), [O, 0, 0], 120)));
  k.add('brass', lean(turned([[0.0921, Z + 0.0432], [0.0932, Z + 0.0452], [0.0952, Z + 0.0452], [0.0958, Z + 0.0436]].reverse(), [O, 0, 0], 120)));
  k.add(MAHOG, lean(turned([[0.0954, Z + 0.0438], [0.0985, Z + 0.044], [0.1012, Z + 0.042], [0.1018, Z + 0.038], [0.1004, Z + 0.034], [0.0985, Z + 0.0325], [0.0985, Z + 0.026]].reverse(), [O, 0, 0], 120)));
  k.add('brass', lean(turned([[0.0728, Z + 0.0052], [0.0742, Z + 0.0066], [0.0756, Z + 0.0078], [0.0748, Z + 0.0058]].reverse(), [O, 0, 0], 120)));
  // Losanges, alternativement debout et couchés.
  for (let i = 0; i < STUDS; i++) {
    const a = ((i + 0.5) / STUDS) * Math.PI * 2, r = 0.0806, tall = i % 2, h = Z + 0.0156;
    const g = new THREE.OctahedronGeometry(1, 0).scale(tall ? 0.0026 : 0.0052, 0.0022, tall ? 0.0062 : 0.0026); g.computeVertexNormals();
    // Couché sur la pente, orienté vers le centre.
    g.rotateX(-0.98).rotateY(a - Math.PI / 2 + Math.PI).translate(r * Math.cos(a), h, -r * Math.sin(a));
    k.add(GOLD, lean(withIndex(g)));
  }
  // Portail de laiton où sort le rail du gagnant.
  const q = [0.1235, 0.8455];
  k.add('brass', hoop(q[0], q[1] - 0.001, 0.0655, 0.0192, 0.0021, 'y', { n: 40 }));
  k.add(GOLD, hoop(q[0], q[1] - 0.0024, 0.0655, 0.0162, 0.001, 'y', { n: 40 }));
  // Devant le croupier, la banque : trois piles de jetons.
  for (const [x, y, n, c] of [[0.2225, 0.7855, 5, RED], [0.2345, 0.7805, 3, 'paint#1c2c58'], [0.2235, 0.8005, 7, GREEN]]) for (let i = 0; i < n; i++) k.add(i % 2 ? IVORY : c, turned([[0.0044, 0.0375 + i * 0.0017], [0.0049, 0.0379 + i * 0.0017], [0.0049, 0.0387 + i * 0.0017], [0.0044, 0.0391 + i * 0.0017], [0, 0.0391 + i * 0.0017]], [x + 0.0002 * Math.sin(i * 3), y, 0], 26));
}
function withIndex(g) { if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i)); return g; }

/** Le grand escalier : marches blanches, tapis rouge tenu par des tringles, balustres dorés, lampadaires au départ. */
function stairs(k, table) {
  const t = table.ramps.escalier, P = (i) => t.point(i), side = (i, d) => [t.p[3 * i] + d * t.s[3 * i], t.p[3 * i + 1] + d * t.s[3 * i + 1]], every = 3;
  for (let i = 6; i + every < t.n - 3; i += every) {
    const h = t.halfAt(i) - 0.0004, z = P(i)[2] + 0.0004, low = Math.max(0.0003, z - 0.0105), q = [side(i, -h), side(i, h), side(i + every, h), side(i + every, -h)];
    if (z < 0.002) continue;
    k.add(i % 2 ? MARBLE : VEIN, plate(ccw(q), low, z - low, { bevel: 0.0005 }));
    const c = [side(i, -h * 0.58), side(i, h * 0.58), side(i + every, h * 0.58), side(i + every, -h * 0.58)];
    k.add('matte#9a141d', plate(ccw(c), z, 0.0007, { bevel: 0.0002 }));
    k.add(GOLD, tube([[...side(i, -h * 0.62), z + 0.001], [...side(i, h * 0.62), z + 0.001]], 0.0008, { sides: 5 }));
  }
  for (const s of [-1, 1]) {
    const line = [];
    for (let i = 14; i < t.n - (s < 0 ? 3 : 6); i += 3) { const d = s * (t.halfAt(i) + 0.0042); line.push([...side(i, d), P(i)[2] + 0.0265]); }
    k.add(GOLD, tube(line, 0.0017, { sides: 9, step: 0.004 }));
    k.add(MARBLE, tube(line.map(([x, y, z]) => [x, y, z - 0.0245]), 0.0016, { sides: 8, step: 0.004 }));
    // Ferronnerie : des volutes en S d'un balustre à l'autre.
    for (let j = 0; j < line.length - 1; j++) {
      const [x, y, z] = line[j], [a, b, c] = line[j + 1], m = (u, v) => [x + (a - x) * u, y + (b - y) * u, z + (c - z) * u - 0.0235 + 0.0225 * v];
      k.add(OLD, tube([m(0, 0), m(0, 1)], 0.0011, { sides: 6 }));
      if (j % 2 === 0) k.add(OLD, tube([m(0.08, 0.1), m(0.75, 0.22), m(0.7, 0.48), m(0.3, 0.55), m(0.25, 0.8), m(0.92, 0.92)], 0.0011, { sides: 6, step: 0.0015 }));
    }
  }
  // Deux colonnes portent la volée haute.
  for (const [f, s] of [[0.66, 1], [0.86, 1]]) { const i = Math.round(f * (t.n - 1)), [x, y] = side(i, s * (t.halfAt(i) + 0.004)), z = P(i)[2] - 0.003; k.add(MARBLE, turned([[0.0062, 0], [0.0062, 0.004], [0.0044, 0.0065], [0.0038, z - 0.012], [0.0058, z - 0.006], [0.0066, z]], [x, y, 0], 24)); k.add(GOLD, turned([[0.0045, 0.0062], [0.0052, 0.0072], [0.0044, 0.0084]], [x, y, 0], 24)); }
}

/** La corniche : murets de pierre blanche le long de la rampe, piles et arches d'un viaduc, bornes, cyprès. */
function road(k, table) {
  const t = table.ramps.corniche, side = (i, d) => [t.p[3 * i] + d * t.s[3 * i], t.p[3 * i + 1] + d * t.s[3 * i + 1]], z = (i) => t.point(i)[2];
  // La chaussée : macadam clair entre deux filets.
  const lane = (d0, d1, up, kind) => k.add(kind, ribbon(Array.from({ length: Math.round(t.n * 0.46) }, (_, j) => { const i = j + Math.round(t.n * 0.03); return [side(i, d0), side(i, d1), z(i) + up]; })));
  lane(-0.0205, 0.0205, 0.0006, 'matte#c9b692'); lane(-0.0226, -0.0211, 0.0008, MARBLE); lane(0.0211, 0.0226, 0.0008, MARBLE);
  // Parapet extérieur, crénelé de bornes, du virage de gauche au sommet.
  for (let i = Math.round(t.n * 0.17); i < t.n * 0.49; i += 4) {
    const h = t.halfAt(i), a = side(i, -h - 0.0026), b = side(i + 3, -h - 0.0026), c = side(i + 3, -h - 0.0062), d = side(i, -h - 0.0062);
    if (d[0] < LEFT + 0.0005 || c[0] < LEFT + 0.0005) continue;
    k.add(i % 8 ? MARBLE : VEIN, plate(ccw([a, b, c, d]), z(i) - 0.004, 0.0165, { bevel: 0.0008 }));
  }
  // Piles du viaduc, dans le vide entre la rampe et la roulette.
  for (const f of [0.255, 0.33, 0.405, 0.48]) {
    const i = Math.round(f * (t.n - 1)), h = t.halfAt(i), [x, y] = side(i, h + 0.0045), top = z(i) - 0.002;
    k.add(STUCCO, turned([[0.0068, 0], [0.0068, 0.003], [0.005, 0.005], [0.0045, top - 0.009], [0.0066, top - 0.004], [0.0066, top]], [x, y, 0], 28));
    k.add(OLD, turned([[0.0052, top - 0.0135], [0.006, top - 0.0122], [0.0052, top - 0.011]], [x, y, 0], 20));
  }
}

/** Bande posée : liste de [gauche, droite, z]. */
function ribbon(list) {
  const pos = [], uv = [], idx = [];
  list.forEach(([a, b, z], j) => { for (const [p, u] of [[a, 0], [b, 1]]) { const v = V(p[0], p[1], z); pos.push(v.x, v.y, v.z); uv.push(u, j * 0.1); } if (j) { const n = 2 * j; idx.push(n - 2, n - 1, n, n - 1, n + 1, n); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  if (g.attributes.normal.getY(0) < 0) { g.setIndex(idx.reverse()); g.computeVertexNormals(); }
  return g;
}

/** Le tapis des cartes : table d'acajou, drap, sabot de bois et cartes en attente. */
function cloth(k) {
  const { x0, x1, y0, y1, z } = CLOTH, y2 = y1 + 0.004, x3 = 0.2655;
  // Tout le toit de la poche : le drap se prolonge jusqu'à la hotte du sabot.
  const rim = [[x0 - 0.0015, y0 - 0.0015], [x1 + 0.0035, y0 - 0.0015], [x1 + 0.0055, 0.768], [x3 + 0.001, 0.768], [x3 + 0.001, 0.841], [0.2165, 0.8505], [0.186, 0.8405], [0.146, 0.8415], [x0 - 0.0015, 0.8485]];
  k.add(MAHOG, plate(ccw(rim), z - 0.0018, 0.0032, { bevel: 0.0009 }));
  k.add(FELT, plate(ccw([[x0 + 0.0022, y0 + 0.0022], [x1 - 0.0002, y0 + 0.0022], [x1 - 0.0002, 0.8385], [x0 + 0.0022, 0.8385]]), z + 0.0012, 0.0009, { bevel: 0.0003 }));
  k.add('brass', tube([[x0 + 0.001, y0 + 0.001, z + 0.002], [x1 + 0.001, y0 + 0.001, z + 0.002], [x1 + 0.001, 0.837, z + 0.002]], 0.0011, { sides: 7 }));
  // Le sabot : coffret incliné, rouleau de laiton, tranche des cartes.
  const sx = 0.1885, sy = 0.8245, sz = z + 0.002;
  k.add(DARKW, box(sx - 0.0125, sy - 0.0005, sz, sx - 0.0105, sy + 0.0165, sz + 0.017), box(sx + 0.0105, sy - 0.0005, sz, sx + 0.0125, sy + 0.0165, sz + 0.017), box(sx - 0.0125, sy + 0.0145, sz, sx + 0.0125, sy + 0.0165, sz + 0.019), box(sx - 0.0125, sy - 0.002, sz, sx + 0.0125, sy + 0.0002, sz + 0.0055));
  for (let i = 0; i < 9; i++) k.add(i % 3 ? IVORY : VEIN, box(sx - 0.0101, sy + 0.001 + i * 0.0014, sz + 0.001, sx + 0.0101, sy + 0.0022 + i * 0.0014, sz + 0.0145));
  k.add('brass', cyl(sx, sy - 0.0012, sz + 0.0072, 0.0014, 0.0014, 0.0235, { axis: 'x', n: 16 }));
  void y2;
}

/** La chambre forte : deux murs d'acier vert, un toit riveté, les gonds. */
function vault(k) {
  const { left, top, a, b } = SAFE, T = 0.0505, o = [[left - 0.004, 0.762], [left + 0.0045, 0.7635], [b[0] + 0.0055, b[1] - 0.0055], [b[0] + 0.006, top + 0.0045], [left - 0.004, top + 0.0045]];
  k.add(IRON, plate(ccw(o), T - 0.004, 0.0062, { bevel: 0.0012 }));
  k.add(IRON, box(left - 0.0045, 0.764, 0.034, left - 0.0005, top + 0.0045, T - 0.004), box(left - 0.004, top + 0.0005, 0.03, b[0] + 0.006, top + 0.0045, T - 0.004));
  const inner = [[left + 0.001, 0.778], [b[0] - 0.0095, top - 0.0008], [left + 0.001, top - 0.0008]];
  k.add('brass', tube([...inner, inner[0]].map(([x, y]) => [x, y, T + 0.0026]), 0.0011, { sides: 7 }));
  for (const [x, y] of [[left + 0.0005, 0.7715], [b[0] + 0.0012, top - 0.0005], [left - 0.0002, top + 0.0012], [left - 0.0002, 0.81], [0.372, top + 0.0012]]) k.add(GOLD, ball3(x, y, T + 0.0022, 0.0021, { sz: 0.6, n: 14 }));
  // Écusson et lingots sur le toit.
  for (let i = 0; i < 5; i++) { const r = i < 3 ? 0 : 1, u = i < 3 ? i - 1 : i - 3.5; k.add('metal#f0c050', withIngot(0.352 + u * 0.0082 * 0.9, 0.832 + u * 0.001, T + 0.0022 + r * 0.0047)); }
}
const withIngot = (x, y, z) => { const g = box(x - 0.0036, y - 0.0085, z, x + 0.0036, y + 0.0085, z + 0.0046, 1), p = g.attributes.position, top = z + 0.0024; for (let i = 0; i < p.count; i++) if (p.getY(i) > top) { p.setX(i, (x - AXIS) + (p.getX(i) - (x - AXIS)) * 0.72); p.setZ(i, -y + (p.getZ(i) + y) * 0.86); } g.computeVertexNormals(); return g; };

/** Le bandit manchot : fonte peinte et moulures dorées, trois fenêtres (les rouleaux sont mobiles), bac à pièces. */
function slot(k) {
  const { x, y, half, back } = SLOT, w = half - 0.0015, y0 = y + 0.0015, y1 = back + 0.004;
  k.add(RED, box(x - w, y0, 0.0335, x + w, y1, 0.0385), box(x - w, y0, 0.0385, x - w + 0.0115, y1, 0.066), box(x + w - 0.0115, y0, 0.0385, x + w, y1, 0.066), box(x - w, y0 + 0.021, 0.0385, x + w, y1, 0.066));
  for (const u of [-0.0105, 0.0105]) k.add(RED, box(x + u - 0.0016, y0, 0.0385, x + u + 0.0016, y0 + 0.02, 0.066));
  // Fronton chantourné : coquille, volutes, listel.
  const crest = [[x - w - 0.001, 0.066], [x + w + 0.001, 0.066], [x + w + 0.001, 0.07], [x + w * 0.72, 0.0735], [x + w * 0.5, 0.081], [x + w * 0.24, 0.0865], [x, 0.0885], [x - w * 0.24, 0.0865], [x - w * 0.5, 0.081], [x - w * 0.72, 0.0735], [x - w - 0.001, 0.07]];
  k.add(GOLD, standing(crest, y0 - 0.0012, 0.006, { bevel: 0.0011 }));
  k.add(RED, box(x - w * 0.55, y0 + 0.004, 0.066, x + w * 0.55, y1 - 0.004, 0.078));
  for (let i = -3; i <= 3; i++) { const a = Math.PI / 2 + i * 0.36, r = 0.0135; k.add(i % 2 ? OLD : 'brass', tube([[x, y0 - 0.0024, 0.0708], [x + r * Math.cos(a), y0 - 0.0032, 0.0708 + r * Math.sin(a)]], (u) => 0.0009 + 0.0017 * u, { step: 0.0016, sides: 9 })); }
  k.add('brass', ball3(x, y0 - 0.0028, 0.0702, 0.0026, { n: 16 }));
  for (const z of [0.0378, 0.0665]) k.add('brass', tube([[x - w - 0.0005, y0 - 0.0006, z], [x + w + 0.0005, y0 - 0.0006, z]], 0.0013, { sides: 8 }));
  for (const s of [-1, 1]) { k.add('brass', turned([[0.0034, 0.036], [0.0036, 0.039], [0.0021, 0.041], [0.0021, 0.0625], [0.0036, 0.065], [0.0036, 0.068], [0.0014, 0.0725], [0.0026, 0.0755], [0, 0.0785]], [x + s * (w - 0.003), y0 - 0.0012, 0], 18)); k.add(OLD, tube([[x + s * w * 0.86, y0 - 0.002, 0.0715], [x + s * w * 0.62, y0 - 0.0024, 0.0765], [x + s * w * 0.44, y0 - 0.0024, 0.0735], [x + s * w * 0.55, y0 - 0.0024, 0.0708]], 0.0011, { step: 0.001, sides: 7 })); }
  // Moyeu du bras.
  k.add('brass', cyl(x + w + 0.0028, y0 + 0.014, 0.051, 0.0062, 0.0062, 0.005, { axis: 'x', n: 26 }));
}

/** Candélabres Belle Époque : fût de bronze, collerette, globe opalin. */
function globes(k) {
  for (const [x, y, foot, z] of GLOBES) {
    k.add(OLD, turned([[0.0052, foot], [0.0052, foot + 0.0022], [0.0026, foot + 0.0045], [0.0016, (foot + z) / 2], [0.0027, z - 0.0095], [0.0044, z - 0.0066], [0.0038, z - 0.0056]], [x, y, 0], 18));
    k.add('glow#ffd79a', ball3(x, y, z, 0.0064, { n: 22 }));
    k.add('brass', turned([[0.0026, z + 0.0056], [0.0012, z + 0.0074], [0.0017, z + 0.0088], [0, z + 0.01]], [x, y, 0], 12));
  }
}

/** La mezzanine : garde-corps de laiton au-dessus du batteur haut, et les plaques PAIR, IMPAIR sous leur auvent. */
function balcony(k) {
  const pts = [[RIGHT - 0.0025, 0.829], [RIGHT - 0.0075, 0.79], [RIGHT - 0.0085, 0.768]];
  k.add('brass', tube(pts.map(([x, y]) => [x, y, 0.0495]), 0.0013, { sides: 8 }));
  for (const [x, y] of pts) k.add('brass', turned([[0.0011, 0.036], [0.0018, 0.0425], [0.0011, 0.049], [0.002, 0.051], [0, 0.0532]], [x, y, 0], 12));
  for (const [q, s] of [[PAIR, -1], [ODD, 1]]) {
    const a = q.x + s * 0.0028, b = s < 0 ? LEFT - 0.0004 : RIGHT + 0.001;
    k.add(MAHOG, box(Math.min(a, b), q.y0 - 0.002, 0, Math.max(a, b), q.y1 + 0.002, 0.0318));
    k.add('brass', box(Math.min(a - s * 0.0012, b), q.y0 - 0.003, 0.0318, Math.max(a - s * 0.0012, b), q.y1 + 0.003, 0.0338));
    for (const y of [q.y0 + 0.006, (q.y0 + q.y1) / 2, q.y1 - 0.006]) k.add(GOLD, ball3((a + b) / 2, y, 0.035, 0.0026, { sz: 0.7, n: 14 }));
  }
  void HIGH; void SHOE;
}

/** Une palme : arête courbe, folioles en éventail. */
function palm(k, x, y, z, h, r, seed) {
  k.add(BARK, tube([[x, y, z], [x + 0.002 * Math.sin(seed), y, z + h * 0.5], [x + 0.006 * Math.sin(seed), y - 0.001, z + h]], (u) => 0.0036 - 0.0014 * u, { step: 0.004, sides: 10 }));
  for (let i = 0; i < 7; i++) k.add('matte#5c4329', hoop(x + 0.0015 * Math.sin(seed) * i * 0.4, y, z + h * (0.12 + 0.12 * i), 0.0033 - i * 0.00018, 0.0006, 'z', { n: 12, sides: 5 }));
  const top = [x + 0.006 * Math.sin(seed), y - 0.001, z + h], n = 15;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + seed, up = 0.55 + 0.4 * ((i * 7) % 5) / 5, ln = r * (0.82 + 0.3 * ((i * 3) % 4) / 4), spine = Array.from({ length: 19 }, (_, j) => { const u = j / 18; return [top[0] + Math.cos(a) * ln * u, top[1] + Math.sin(a) * ln * u * 0.8, top[2] + ln * (up * u - 1.25 * u * u)]; });
    k.add(LEAF, frond(spine, ln * 0.14));
  }
  k.add('matte#8a5a24', ball3(top[0], top[1], top[2] - 0.001, 0.0042, { n: 12 }));
}
function frond(spine, w) {
  const pos = [], idx = [], uv = [], n = spine.length;
  for (let j = 0; j < n; j++) {
    const p = spine[j], q = spine[Math.min(n - 1, j + 1)], o = spine[Math.max(0, j - 1)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, ww = w * Math.sin(Math.PI * Math.min(1, 0.12 + 0.86 * (j / (n - 1)))) * (j % 2 ? 1 : 0.3);
    for (const s of [-1, 0, 1]) { const v = V(p[0] - (s * ww * dy) / l, p[1] + (s * ww * dx) / l, p[2] - Math.abs(s) * ww * 0.45); pos.push(v.x, v.y, v.z); uv.push((s + 1) / 2, j / n); }
    if (j < n - 1) { const a = j * 3; for (const c of [0, 1]) idx.push(a + c, a + c + 1, a + c + 3, a + c + 1, a + c + 4, a + c + 3); }
  }
  const m = pos.length / 3, back = idx.slice();
  for (let i = 0; i < m; i++) { pos.push(pos[3 * i], pos[3 * i + 1] - 0.0003, pos[3 * i + 2]); uv.push(uv[2 * i], uv[2 * i + 1]); }
  for (let i = 0; i < back.length; i += 3) idx.push(back[i] + m, back[i + 2] + m, back[i + 1] + m);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

/** Le fond : la façade du casino sur sa terrasse, deux tours à lanternon, marquise, palmiers, balustrade. */
function bay(k) {
  const L = LEFT + 0.002, R = LANE.right - 0.002, c = 0.301, y = 1.372, z0 = 0.0445;
  k.add('matte#c9b48e', box(L, 1.227, 0.036, R, 1.43, 0.0385, 0.012));
  k.add(STUCCO, box(c - 0.172, y - 0.016, 0.038, c + 0.172, 1.43, z0));
  for (let i = 0; i < 3; i++) k.add(MARBLE, box(c - 0.036 + i * 0.004, y - 0.034 + i * 0.006, 0.0385, c + 0.036 - i * 0.004, y - 0.015, 0.0405 + i * 0.002));
  const wall = (x0, x1, y0, h) => { k.add(STUCCO, box(x0, y0, z0, x1, 1.428, z0 + h, 0.006)); };
  // Ailes basses, corps central, deux tours.
  wall(c - 0.158, c - 0.092, y + 0.006, 0.05); wall(c + 0.092, c + 0.158, y + 0.006, 0.05);
  wall(c - 0.062, c + 0.062, y + 0.002, 0.066);
  for (const s of [-1, 1]) { const x = c + s * 0.077; wall(x - 0.0165, x + 0.0165, y - 0.006, 0.092); }
  const arch = (x, y0, z, w, h, frame = true) => { const o = [[x - w, z], [x + w, z]]; for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI; o.push([x + w * Math.cos(a), z + h + w * Math.sin(a)]); } k.add('glow#ffca7a', standing(o, y0 - 0.0008, 0.0014, { bevel: 0.0001 })); if (frame) k.add(MARBLE, tube(o.slice(1).concat([o[0]]).map(([a, b]) => [a, y0 - 0.0012, b]), 0.0012, { sides: 6 })); k.add(OLD, tube([[x, y0 - 0.0016, z], [x, y0 - 0.0016, z + h + w]], 0.0007, { sides: 5 }), tube([[x - w, y0 - 0.0016, z + h], [x + w, y0 - 0.0016, z + h]], 0.0007, { sides: 5 })); };
  for (const s of [-1, 1]) for (const u of [0.104, 0.125, 0.146]) arch(c + s * u, y + 0.006, z0 + 0.009, 0.0066, 0.019);
  for (const u of [-0.041, 0, 0.041]) arch(c + u, y + 0.002, z0 + 0.0085, u ? 0.0112 : 0.0135, 0.021);
  // Corniches, balustrades de toit, vases.
  const band = (x0, x1, y0, z, t = 0.0035) => k.add(MARBLE, box(x0 - 0.0016, y0 - 0.0028, z, x1 + 0.0016, 1.428, z + t));
  band(c - 0.158, c - 0.094, y + 0.006, z0 + 0.0455); band(c + 0.094, c + 0.158, y + 0.006, z0 + 0.0455); band(c - 0.062, c + 0.062, y + 0.002, z0 + 0.0445); band(c - 0.062, c + 0.062, y + 0.002, z0 + 0.0635);
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) k.add(MARBLE, turned([[0.0011, 0], [0.002, 0.0022], [0.001, 0.005], [0.0018, 0.0065]], [c + s * (0.0985 + i * 0.0082), y + 0.0065, z0 + 0.049], 9));
  for (const s of [-1, 1]) k.add(MARBLE, tube([[c + s * 0.095, y + 0.0065, z0 + 0.0563], [c + s * 0.159, y + 0.0065, z0 + 0.0563]], 0.0015, { sides: 7 }));
  // Horloge et groupe sculpté au centre, toit bombé.
  k.add(SLATE, standing([[c - 0.058, z0 + 0.067], [c + 0.058, z0 + 0.067], [c + 0.047, z0 + 0.083], [c + 0.026, z0 + 0.0915], [c - 0.026, z0 + 0.0915], [c - 0.047, z0 + 0.083]], y + 0.014, 0.04, { bevel: 0.001 }));
  k.add(MARBLE, standing([[c - 0.019, z0 + 0.066], [c + 0.019, z0 + 0.066], [c + 0.0165, z0 + 0.079], [c + 0.011, z0 + 0.0905], [c, z0 + 0.0945], [c - 0.011, z0 + 0.0905], [c - 0.0165, z0 + 0.079]], y - 0.001, 0.012, { bevel: 0.001 }));
  k.add('glow#fff0cc', cyl(c, y - 0.0018, z0 + 0.0785, 0.0078, 0.0078, 0.0016, { axis: 'y', n: 32 }));
  k.add(GOLD, hoop(c, y - 0.0026, z0 + 0.0785, 0.0084, 0.0011, 'y', { n: 36 }));
  k.add(BLACK, tube([[c, y - 0.0034, z0 + 0.0785], [c - 0.0036, y - 0.0034, z0 + 0.0825]], 0.0006, { sides: 5 }), tube([[c, y - 0.0034, z0 + 0.0785], [c - 0.0004, y - 0.0034, z0 + 0.0846]], 0.0005, { sides: 5 }));
  // Tours : baie, oculus, dôme de cuivre, lanternon.
  for (const s of [-1, 1]) {
    const x = c + s * 0.077, yf = y - 0.006, h = z0 + 0.092;
    arch(x, yf, z0 + 0.007, 0.0072, 0.018); arch(x, yf, z0 + 0.05, 0.0062, 0.0165);
    band(x - 0.0165, x + 0.0165, yf, z0 + 0.0425); band(x - 0.0165, x + 0.0165, yf, h - 0.004, 0.0048);
    for (const e of [-1, 1]) k.add(MARBLE, box(x + e * 0.0148 - 0.0022, yf - 0.0016, z0, x + e * 0.0148 + 0.0022, yf + 0.002, h - 0.004));
    const cy = yf + 0.0165;
    k.add(MARBLE, turned([[0.0142, h], [0.0142, h + 0.0045], [0.0152, h + 0.006]], [x, cy, 0], 32));
    k.add(COPPER, turned([[0.0146, h + 0.0055], [0.0138, h + 0.0125], [0.0112, h + 0.0185], [0.0072, h + 0.0228], [0.004, h + 0.0246]], [x, cy, 0], 32));
    for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI * 2; k.add(GOLD, tube([[0.0149, 0.0055], [0.0141, 0.0125], [0.0115, 0.0187], [0.0074, 0.023]].map(([r, q]) => [x + r * Math.cos(a), cy + r * Math.sin(a), h + q]), 0.0008, { step: 0.002, sides: 5 })); }
    k.add('glow#ffd890', turned([[0.0031, h + 0.0242], [0.0031, h + 0.0305]], [x, cy, 0], 14)); k.add(COPPER, turned([[0.0046, h + 0.0302], [0.0034, h + 0.0335], [0, h + 0.0358]], [x, cy, 0], 18)); k.add(GOLD, turned([[0.0008, h + 0.035], [0.0014, h + 0.038], [0, h + 0.0435]], [x, cy, 0], 9));
  }
  // Marquise de verre et ses lampions.
  k.add(OLD, tube([[c - 0.032, y - 0.017, z0 + 0.0335], [c - 0.018, y - 0.0205, z0 + 0.0355], [c + 0.018, y - 0.0205, z0 + 0.0355], [c + 0.032, y - 0.017, z0 + 0.0335]], 0.0014, { step: 0.003, sides: 8 }), ...[-0.032, -0.011, 0.011, 0.032].map((u) => tube([[c + u, y - 0.0185, z0 + 0.034], [c + u, y + 0.002, z0 + 0.0385]], 0.001, { sides: 6 })));
  k.add('clear', box(c - 0.033, y - 0.0185, z0 + 0.0365, c + 0.033, y + 0.002, z0 + 0.0374));
  for (let i = -4; i <= 4; i++) k.add('glow#ffe2a0', ball3(c + i * 0.0074, y - 0.0195, z0 + 0.0318, 0.0017, { n: 10 }));
  // Balustrade de la terrasse, au premier plan, ouverte devant le perron.
  for (const s of [-1, 1]) {
    k.add(MARBLE, box(...(s < 0 ? [L, 1.246, 0.0385, c - 0.05] : [c + 0.05, 1.246, 0.0385, R]), 1.2505, 0.0405), box(...(s < 0 ? [L, 1.2455, 0.0505, c - 0.05] : [c + 0.05, 1.2455, 0.0505, R]), 1.251, 0.0528));
    for (let i = 0; i < 24; i++) { const x = c + s * (0.054 + i * 0.0102); if (x < L + 0.003 || x > R - 0.003) continue; k.add(MARBLE, turned([[0.0013, 0.0405], [0.0024, 0.0432], [0.0011, 0.0478], [0.0018, 0.0505]], [x, 1.2482, 0], 10)); }
    for (const u of [0.05, 0.15, 0.245]) { const x = c + s * u; k.add(MARBLE, box(x - 0.0042, 1.244, 0.0385, x + 0.0042, 1.2525, 0.0555)); k.add(u === 0.05 ? 'glow#ffd79a' : 'matte#a3161e', ball3(x, 1.248, u === 0.05 ? 0.0625 : 0.0605, 0.0054, { n: 18 })); if (u !== 0.05) k.add(LEAF, ball3(x, 1.248, 0.0575, 0.0052, { sz: 0.6, n: 14 })); else k.add('brass', turned([[0.003, 0.0555], [0.0018, 0.057], [0.0028, 0.058]], [x, 1.248, 0], 14)); }
  }
  // Jardins : massifs ronds, palmiers.
  for (const [u, v, r] of [[-0.128, 1.298, 0.0215], [0.128, 1.298, 0.0215]]) { k.add('matte#3c6d34', turned([[r, 0.0385], [r, 0.0415], [r * 0.6, 0.0455], [0, 0.0465]], [c + u, v, 0], 40)); k.add(MARBLE, hoop(c + u, v, 0.0395, r + 0.001, 0.0016, 'z', { n: 44 })); for (let i = 0; i < 26; i++) { const a = i * 2.39996, q = r * 0.9 * Math.sqrt(i / 26); k.add(['matte#c9242e', 'matte#f3e2b4', 'matte#d9793a'][i % 3], ball3(c + u + q * Math.cos(a), v + q * Math.sin(a), 0.0462 - 0.0042 * (q / r), 0.0018, { n: 7 })); } }
  for (const [u, v, h, r, s] of [[-0.262, 1.322, 0.098, 0.044, 0.4], [-0.226, 1.284, 0.072, 0.037, 2.1], [0.264, 1.318, 0.104, 0.044, 1.2], [0.222, 1.286, 0.07, 0.036, 3.4], [-0.186, 1.352, 0.082, 0.034, 5.0], [0.186, 1.352, 0.088, 0.034, 0.9]]) palm(k, c + u, v, 0.038, h, r, s);
  void cone3;
}
