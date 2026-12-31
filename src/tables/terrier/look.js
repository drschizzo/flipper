// Le Terrier du lapin : voyants, lampes et pièces fixes (souche creuse, butte, haie, miroir, hérisson, champignons).
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { ARCH, LANE, LEFT, X } from '../../kit/cabinet.js';
import { arrow, bottomInserts, lamps, ringOf, rowOf, spot } from '../../kit/look.js';
import { V, at3, ball3, box, cyl, hoop, plate, roughen, standing, tube, turned } from '../../view/geo.js';
import { BURROW, CAPTIVE, DIAL, POT, RAMPS, TEA, TREE, build } from './plan.js';

export { build };
export const FLOOR = [0.36, 0.34, 0.24];
export const PRINT = [0.5, 0.42, 0.3];
export const FLIPPER = { cap: '#f6efe0', band: '#b3202c', hub: 'brass', spinner: '#3b6f9c' };

const D = [DIAL.x, DIAL.y];
export const MISSIONS = [0xffc23c, 0xff4a5c, 0xffa060, 0xff7ad0, 0xb98cff, 0xff2a2a];
export const INSERTS = [
  arrow('orbite-g', -0.2, 0.556, 0.034, 0.7, 0x5fb4ff), arrow('chat', -0.15, 0.568, X(-0.188), 0.69, 0xffa030), arrow('miroir', -0.101, 0.574, RAMPS.miroir[0][0], 0.64, 0x9fe8ff),
  arrow('terrier', -0.051, 0.577, BURROW.x, BURROW.y, 0x7dff8a), arrow('gouter', 0.012, 0.577, TEA.x, 0.76, 0xff5a6a), arrow('theiere', 0.106, 0.572, RAMPS.theiere[0][0], 0.64, 0xffd24a), arrow('captif', 0.166, 0.565, CAPTIVE.x, CAPTIVE.y, 0xff8ad0),
  ...rowOf('echec', 8, [X(-0.105), 0.5165], [X(0.105), 0.5165], 0xfff0c0, 0.0062),
  ...ringOf('mission', 6, D, 0.0745, 158, 22, MISSIONS, 0.0082),
  ...ringOf('couvert', 3, D, 0.0745, 248, 292, 0x6fb8ff, 0.0074),
  spot('cap', D[0] + 0.0775, D[1] - 0.008, 0x7dff8a), spot('extra', D[0] - 0.0775, D[1] - 0.008, 0xff4a35),
  spot('sourire', D[0] - 0.061, D[1] - 0.045, 0xffb030), spot('potion', D[0] + 0.061, D[1] - 0.045, 0xc58cff),
  ...rowOf('rose', 3, [0.0485, 0.4617], [0.0485, 0.5277], 0xff2f4a, 0.0062),
  ...bottomInserts(0xffd870, 0xffc060),
];

export const GLASS = { x: X(-0.1125), y: 0.862, z: 0.108, r: 0.041 };
export const BRANCH = { x: X(-0.15), y: 0.822, z: 0.172 };
export const QUEEN = { x: X(0.205), y: 1.305 };
export const MUSHROOM = { x: X(-0.2), y: 1.3 };
export const RABBIT = { x: X(-0.105), y: 1.3 };
export const LAMPS = lamps({
  tint: [1, 0.72, 0.42], cold: [0.62, 0.78, 1],
  general: [
    [X(-0.234), 0.63], [X(-0.142), 0.7], [X(-0.1), 0.79], [X(0.128), 0.79], [X(-0.075), 0.93], [X(0.135), 1.0], [X(-0.02), 1.04], [X(0.06), 1.09], [X(-0.17), 0.96], [X(0.195), 0.93], [0.543, 0.396], [X(0.234), 0.7],
    { at: [BURROW.x, 0.752, 0.034], color: [1, 0.6, 0.25], power: 0.0012, bare: true },
    { at: [TEA.x, TEA.y + 0.02, 0.1], color: [1, 0.78, 0.5], power: 0.008, bare: true },
    { at: [X(-0.19), 1.02, 0.2], color: [1, 0.8, 0.5], power: 0.011, bare: true },
    { at: [X(0.17), 1.12, 0.2], color: [1, 0.76, 0.5], power: 0.009, bare: true },
  ],
  mood: [
    { at: [X(-0.02), 1.33, 0.22], color: [1, 0.72, 0.36], power: 0.05 },
    { at: [GLASS.x, GLASS.y - 0.02, 0.13], color: [0.5, 0.8, 1], power: 0.008 },
    { at: [QUEEN.x, QUEEN.y - 0.06, 0.15], color: [1, 0.35, 0.3], power: 0.02 },
    { at: [MUSHROOM.x, MUSHROOM.y - 0.07, 0.14], color: [0.7, 0.9, 0.5], power: 0.014 },
    { at: [X(-0.23), 0.5, 0.06], color: [1, 0.55, 0.3], power: 0.005 }, { at: [0.543, 0.5, 0.06], color: [1, 0.55, 0.3], power: 0.005 },
  ],
});

const GOLD = 'metal#e3a94a', BARK = 'matte#6b4a2e', DARK = 'matte#3f2a1a', TURF = 'matte#5d7f35', MOSS = 'matte#7d9a42', LEAF = 'matte#4b7031';
/** Relief naturel, sans facettes : on froisse, puis on recoud les sommets pour lisser la lumière. */
export const craggy = (g, amount, scale, seed) => {
  const r = roughen(g, amount, scale, seed), n = r.attributes.position.count;
  r.deleteAttribute('normal'); r.deleteAttribute('uv');
  const m = mergeVertices(r, 2e-5);
  m.computeVertexNormals();
  m.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(m.attributes.position.count * 2), 2));
  void n;
  return m;
};
/** Écorce : des sillons qui montent en se tordant. */
const furrow = (g, x, y) => {
  const c = V(x, y, 0), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i) - c.z, p.getX(i) - c.x), h = p.getY(i), d = -0.0017 * Math.abs(Math.sin(a * 7.5 + 9 * Math.sin(h * 34) * 0.25 + h * 22)) ** 0.6 + 0.0007 * Math.sin(h * 210 + a * 5); p.setX(i, p.getX(i) + d * Math.cos(a)); p.setZ(i, p.getZ(i) + d * Math.sin(a)); }
  return craggy(g, 0, 1, 1);
};
/** Tronc, branche : un tube qui s'amincit, à l'écorce rugueuse. */
const bark = (pts, r, seed = 1, sides = 14) => craggy(tube(pts, r, { sides, step: 0.005 }), 0.0018, 190, seed);
/** Une feuille posée en (x, y, z), tournée vers `n` (repère Three). */
const leaf = (x, y, z, n, i, k = 1) => at3(new THREE.SphereGeometry(0.0036 * k, 7, 4).scale(0.62, 0.2, 1).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(n[0] + 0.5 * Math.sin(i * 3.3), n[1] + 0.3, n[2] + 0.5 * Math.cos(i * 5.1)).normalize())), x, y, z);
/** Touffe : un cœur sombre et une centaine de feuilles, tournées vers le dehors. */
const tuft = (x, y, z, r, seed = 1) => {
  const out = [ball3(x, y, z, r * 0.8, { n: 12, sz: 0.75 })], n = Math.round(26 + r * 5200);
  for (let i = 0; i < n; i++) {
    const h = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996 + seed, q = Math.sqrt(1 - h * h), k = r * (0.86 + 0.2 * Math.sin(i * 12.9 + seed)), dir = new THREE.Vector3(q * Math.cos(a), h * 0.8, q * Math.sin(a));
    out.push(leaf(x + dir.x * k, y - dir.z * k, z + dir.y * k, dir.toArray(), i));
  }
  return out;
};

export function parts(k, table) {
  tree(k);
  burrow(k);
  arbour(k);
  mirror(k);
  hedgehog(k);
  backdrop(k);
  // La montre : lunette, remontoir, anneau.
  k.add(GOLD, turned([[DIAL.r + 0.0058, 0], [DIAL.r + 0.0052, 0.0006], [DIAL.r + 0.0008, 0.0006], [DIAL.r + 0.0008, 0]], [...D, 0], 96));
  void table;
}

/** Souche creuse d'où ressort le terrier ; une maîtresse branche porte le chat. */
function tree(k) {
  const { x, y } = TREE;
  k.add(BARK, furrow(turned([[0.0325, 0.037], [0.026, 0.046], [0.0225, 0.07], [0.0225, 0.1], [0.0245, 0.124], [0.0215, 0.127]].flatMap((p, i, l) => (i ? Array.from({ length: 6 }, (_, j) => l[i - 1].map((v, q) => v + ((p[q] - v) * (j + 1)) / 6)) : [p])), [x, y, 0], 96, 0), x, y));
  k.add(DARK, turned([[0.0215, 0.1265], [0.018, 0.118], [0.017, 0.09], [0, 0.088]], [x, y, 0], 32));
  // Racines, sur le couvercle.
  for (const [a, l] of [[-2.5, 0.03], [-1.5, 0.036], [-0.5, 0.034], [0.6, 0.04], [2.4, 0.034]]) k.add(BARK, bark([[x + 0.018 * Math.cos(a), y + 0.018 * Math.sin(a), 0.052], [x + l * 0.8 * Math.cos(a), y + l * 0.95 * Math.sin(a), 0.043], [x + l * Math.cos(a + 0.25), y + l * 1.35 * Math.sin(a + 0.25), 0.0385]], (t) => 0.0062 - 0.004 * t, a));
  const B = BRANCH;
  k.add(BARK,
    bark([[x + 0.012, y + 0.016, 0.075], [x + 0.022, y + 0.034, 0.118], [x + 0.024, B.y, 0.156], [x + 0.05, B.y + 0.002, B.z - 0.003], [x + 0.086, B.y, B.z], [x + 0.118, B.y - 0.004, B.z + 0.006]], (t) => 0.0098 - 0.0052 * t, 5),
    bark([[x + 0.023, B.y, 0.15], [x + 0.006, B.y + 0.012, 0.18], [x - 0.02, B.y + 0.02, 0.2]], (t) => 0.0068 - 0.0035 * t, 7),
    bark([[x + 0.092, B.y, B.z], [x + 0.104, B.y + 0.018, B.z + 0.016]], (t) => 0.0042 - 0.002 * t, 9));
  // Feuillage : des touffes, jamais devant le chat.
  [[x - 0.022, B.y + 0.026, 0.208, 0.019], [x - 0.036, B.y + 0.045, 0.198, 0.016], [x - 0.005, B.y + 0.044, 0.214, 0.016], [x + 0.12, B.y + 0.006, B.z + 0.012, 0.0125], [x + 0.108, B.y + 0.026, B.z + 0.022, 0.014], [x + 0.13, B.y + 0.024, B.z + 0.006, 0.011]].forEach(([a, b, c, r], i) => k.add(i % 2 ? LEAF : MOSS, tuft(a, b, c, r, i + 1)));
  for (let i = 0; i < 5; i++) k.add(MOSS, tuft(x - 0.02 + 0.011 * i, y - 0.028 - 0.004 * (i % 2), 0.0385, 0.0055, i));
}

/** La butte du terrier : porche de racines, herbe, pancarte. */
function burrow(k) {
  const { x } = BURROW, y = 0.7885;
  k.add(TURF, craggy(ball3(x, y + 0.012, 0.03, 0.031, { sx: 0.98, sy: 1.15, sz: 0.95, n: 36 }), 0.0022, 140, 4));
  k.add(DARK, standing([[x - 0.019, 0.031], [x + 0.019, 0.031], [x + 0.0165, 0.042], [x + 0.008, 0.05], [x - 0.008, 0.05], [x - 0.0165, 0.042]], y - 0.0245, 0.002, { bevel: 0.0004 }));
  k.add(BARK, bark([[x - 0.025, y - 0.022, 0.03], [x - 0.021, y - 0.026, 0.044], [x - 0.008, y - 0.027, 0.0535], [x + 0.01, y - 0.027, 0.053], [x + 0.022, y - 0.026, 0.043], [x + 0.0255, y - 0.022, 0.03]], 0.0034, 2));
  k.add('walnut', box(x + 0.0165, y - 0.018, 0.03, x + 0.0195, y - 0.015, 0.082));
  k.add('wood#c79a5e', standing([[x - 0.012, 0.0665], [x + 0.022, 0.0665], [x + 0.0285, 0.0725], [x + 0.022, 0.0785], [x - 0.012, 0.0785]], y - 0.0205, 0.0022));
  for (let i = 0; i < 210; i++) { const h = 1 - i / 215, a = i * 2.39996, q = Math.sqrt(1 - h * h), n = [q * Math.cos(a), h, -q * Math.sin(a)]; if (n[2] > 0.72 && h < 0.75) continue; k.add(i % 3 ? TURF : MOSS, tube([[x + 0.03 * n[0], y + 0.012 - 0.0355 * n[2], 0.03 + 0.029 * h], [x + 0.0335 * n[0] + 0.0015 * Math.sin(i), y + 0.012 - 0.039 * n[2], 0.031 + 0.0325 * h + 0.0035]], (t) => 0.00105 * (1.15 - t), { sides: 5 })); }
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.012 + 0.0018 * i, px = x + r * Math.cos(a), py = y + 0.014 + r * Math.sin(a), h = 0.03 + Math.sqrt(Math.max(0, 1 - (r / 0.031) ** 2)) * 0.03; k.add(['paint#f4efe2', 'paint#e8b43c', 'paint#d4687a'][i % 3], ball3(px, py, h, 0.0021, { n: 10 })); }
}

/** Le bosquet de la table à thé : une haie taillée en couronne, des boules aux bouts ; le guéridon de la théière. */
function arbour(k) {
  const { x, y, wall } = TEA, A = (38 * Math.PI) / 180, R = wall + 0.0065, pts = [];
  for (let i = 0; i <= 60; i++) { const a = -A * 0.92 + ((Math.PI + 1.84 * A) * i) / 60; pts.push([x + R * Math.cos(a), y + R * Math.sin(a), 0.033]); }
  k.add(LEAF, craggy(tube(pts, 0.0072, { sides: 12, step: 0.004 }), 0.0014, 260, 6));
  for (let i = 0; i < 520; i++) { const u = i / 519, a = -A * 0.92 + (Math.PI + 1.84 * A) * u, q = (i * 2.39996) % Math.PI, r = R + 0.0078 * Math.cos(q); k.add(i % 3 ? LEAF : MOSS, leaf(x + r * Math.cos(a), y + r * Math.sin(a), 0.034 + 0.0075 * Math.sin(q), [Math.cos(q) * Math.cos(a), Math.sin(q), -Math.cos(q) * Math.sin(a)], i, 0.8)); }
  for (const i of [0, 60]) k.add(MOSS, tuft(pts[i][0], pts[i][1], 0.042, 0.0115, i));
  // Plateau : jonc de porcelaine et cerclage de laiton.
  k.add('brass', turned([[TEA.r + 0.0042, 0], [TEA.r + 0.0038, 0.0007], [TEA.r + 0.0006, 0.0007], [TEA.r + 0.0006, 0]], [x, y, 0], 90));
  // Col de cygne de laiton qui tient la théière.
  const [px, py] = [POT.x, POT.y];
  k.add('brass', tube([[px - 0.052, py + 0.03, 0.0], [px - 0.052, py + 0.03, 0.075], [px - 0.038, py + 0.024, 0.098], [px - 0.018, py + 0.012, 0.105], [px, py + 0.008, 0.106]], 0.0031, { step: 0.004, sides: 12 }), turned([[0.0105, 0], [0.0105, 0.0025], [0.0055, 0.0055], [0.0042, 0.012]], [px - 0.052, py + 0.03, 0], 28), turned([[0.0245, 0.1055], [0.026, 0.1075], [0.0245, 0.1095], [0, 0.1095]], [px, py + 0.008, 0], 40));
}

/** Le miroir : un cadre doré debout sur la rampe, que la bille traverse. */
function mirror(k) {
  const { x, y, z, r } = GLASS;
  k.add(GOLD, hoop(x, y, z, r, 0.0036, 'y', { n: 72, sides: 14 }), hoop(x, y - 0.001, z, r - 0.0052, 0.0014, 'y', { n: 64 }), hoop(x, y - 0.001, z, r + 0.0048, 0.0016, 'y', { n: 72 }));
  for (let i = 0; i < 32; i++) { const a = (i / 32) * Math.PI * 2; k.add(GOLD, ball3(x + (r + 0.0002) * Math.cos(a), y - 0.0034, z + (r + 0.0002) * Math.sin(a), 0.0017, { n: 9 })); }
  // Fronton : un roi d'échecs entre deux volutes ; pieds en lyre.
  k.add(GOLD, turned([[0.0052, 0], [0.0032, 0.003], [0.0024, 0.009], [0.0042, 0.011], [0.0036, 0.0145], [0, 0.0165]], [x, y, z + r + 0.003], 20), box(x - 0.0006, y - 0.0006, z + r + 0.019, x + 0.0006, y + 0.0006, z + r + 0.0245), box(x - 0.0022, y - 0.0006, z + r + 0.021, x + 0.0022, y + 0.0006, z + r + 0.0222));
  for (const s of [-1, 1]) {
    k.add(GOLD, tube([[x + s * 0.007, y, z + r + 0.0045], [x + s * 0.0155, y, z + r + 0.0075], [x + s * 0.0205, y, z + r + 0.0015], [x + s * 0.0165, y, z + r - 0.0015]], (t) => 0.0021 - 0.0008 * t, { step: 0.002, sides: 10 }));
    k.add(GOLD, tube([[x + s * (r - 0.004), y + 0.001, z - 0.013], [x + s * (r + 0.001), y + 0.001, 0.066], [x + s * (r - 0.0045), y + 0.001, 0.034], [x + s * (r - 0.0015), y + 0.001, 0.0]], 0.0024, { step: 0.004, sides: 10 }), turned([[0.0062, 0], [0.0062, 0.0018], [0.0034, 0.0042]], [x + s * (r - 0.0015), y + 0.001, 0], 20));
  }
}

/** Le hérisson du croquet, roulé à demi, au-dessus de la bille captive. */
function hedgehog(k) {
  const [x, y, z] = [X(0.2025), 0.79, 0.0405];
  k.add('matte#4d3826', ball3(x, y + 0.004, z + 0.0095, 0.0135, { sx: 0.92, sy: 1.25, sz: 0.88, n: 26 }));
  k.add('matte#c9a27a', ball3(x, y - 0.0125, z + 0.0065, 0.0072, { sy: 1.15, sz: 0.9, n: 20 }), ball3(x - 0.0055, y - 0.009, z + 0.0125, 0.0022, { n: 10 }), ball3(x + 0.0055, y - 0.009, z + 0.0125, 0.0022, { n: 10 }));
  k.add('paint#120d0a', ball3(x, y - 0.0212, z + 0.0068, 0.0019, { n: 12 }), ball3(x - 0.0036, y - 0.0168, z + 0.0102, 0.0012, { n: 9 }), ball3(x + 0.0036, y - 0.0168, z + 0.0102, 0.0012, { n: 9 }));
  for (let i = 0; i < 90; i++) {
    const u = (i + 0.5) / 90, a = i * 2.39996, h = 1 - u * 1.02, q = Math.sqrt(Math.max(0, 1 - h * h)), n = [q * Math.cos(a), q * Math.sin(a), h];
    if (n[1] < -0.62 && n[2] < 0.75) continue;
    const at = (t) => [x + n[0] * 0.0118 * t, y + 0.004 + n[1] * 0.0158 * t + 0.0022 * (t - 1), z + 0.0095 + n[2] * 0.0112 * t];
    k.add(i % 3 ? 'matte#6e5238' : 'matte#d9c39a', tube([at(0.94), at(1.44)], (t) => 0.00115 * (1.05 - t) + 0.00012, { sides: 5 }));
  }
}

/** Le fond : champignons de la chenille ; de l'herbe haute au pied du décor. */
function backdrop(k) {
  const M = MUSHROOM, rim = Array.from({ length: 41 }, (_, i) => { const a = Math.PI * (0.12 + (0.76 * i) / 40); return [ARCH.x + (ARCH.r + 0.005) * Math.cos(a), ARCH.y + (ARCH.r + 0.005) * Math.sin(a)]; });
  k.add('matte#6f8a40', plate([...rim, [LEFT + 0.002, rim.at(-1)[1]], [LEFT + 0.002, 1.424], [LANE.right - 0.002, 1.424], [LANE.right - 0.002, rim[0][1]]], 0.0362, 0.0012, { bevel: 0.0003 }));
  const cap = (x, y, h, r, c) => {
    k.add('matte#e8dcc0', turned([[r * 0.24, 0.036], [r * 0.17, 0.05], [r * 0.15, h - 0.01], [r * 0.3, h]], [x, y, 0], 26), turned([[r * 0.3, h], [r * 0.93, h - r * 0.1], [r, h + r * 0.02]], [x, y, 0], 44));
    k.add(c, turned([[r, h + r * 0.02], [r * 0.98, h + r * 0.14], [r * 0.82, h + r * 0.34], [r * 0.5, h + r * 0.5], [r * 0.2, h + r * 0.56], [0, h + r * 0.57]], [x, y, 0], 44));
  };
  cap(M.x, M.y, 0.108, 0.052, 'matte#b98a56');
  cap(M.x - 0.03, M.y - 0.055, 0.068, 0.021, 'matte#c79a62');
  cap(M.x + 0.052, M.y - 0.04, 0.062, 0.018, 'matte#a87a4a');
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.008 + 0.0042 * i; k.add('matte#efe2c4', ball3(M.x + r * Math.cos(a), M.y + r * Math.sin(a), 0.108 + 0.0285 * Math.sqrt(Math.max(0.02, 1 - (r / 0.05) ** 2)), 0.0042, { n: 12, sz: 0.4 })); }
  // Herbes et fleurs, le long de l'arche.
  for (let i = 0; i < 46; i++) {
    const a = Math.PI * (0.1 + (0.8 * (i + 0.4 * Math.sin(i * 7))) / 45), r = ARCH.r + 0.012 + 0.012 * (0.5 + 0.5 * Math.sin(i * 3.1)), x = ARCH.x + r * Math.cos(a), y = ARCH.y + r * Math.sin(a), h = 0.016 + 0.014 * (0.5 + 0.5 * Math.sin(i * 5.3));
    if (x > LANE.right - 0.02 || x < LEFT + 0.012) continue;
    for (const s of [-1, 0, 1]) k.add(i % 2 ? TURF : MOSS, tube([[x + s * 0.0022, y, 0.035], [x + s * 0.0045, y - 0.001, 0.035 + h * 0.6], [x + s * 0.0088, y - 0.003, 0.035 + h * (1 - 0.15 * Math.abs(s))]], (t) => 0.0015 * (1.1 - t), { sides: 5, step: 0.004 }));
    if (i % 4 === 0) k.add(['paint#f4efe2', 'paint#cf3a4a', 'paint#e8b43c'][(i / 4) % 3], ball3(x, y - 0.003, 0.036 + h, 0.0036, { n: 12, sz: 0.7 }));
  }
}
void cyl;
