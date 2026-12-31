// Le Jardin des délices : voyants, lampes, et ce qui est planté là — l'œuf de l'homme-arbre et ses troncs, la chaise du prince,
// la harpe, les fruits, les rochers roses et bleus de l'horizon, la nef, les ruines en feu.
import * as THREE from 'three';
import { AXIS, LANE, LEFT, RIGHT, X } from '../../kit/cabinet.js';
import { arrow, bottomInserts, lamps, ringOf, rowOf, spot } from '../../kit/look.js';
import { V, ball3, box, cyl, hoop, plate, roughen, standing, tube, turned } from '../../view/geo.js';
import { BEAST, BEASTS, BERRY, BUMPERS, EGG, FOLD, OWL, PERCHED, POND, STRINGS, build } from './plan.js';

export { build };
export const FLOOR = [0.2, 0.19, 0.12];
export const PRINT = [0.32, 0.34, 0.2];
export const FLIPPER = { cap: '#f2e6cf', band: '#b8485a', hub: 'brass', spinner: '#4f7f8c' };
export const DOMES = [[1, 0.42, 0.36], [0.72, 0.5, 1], [1, 0.66, 0.3]];
export const C = [AXIS, 0.415];
const MISSIONS = [0x7fd0e8, 0xffd23c, 0xff6a6a, 0xff8a2c, 0xc8a0ff, 0xfff0c8];
export const INSERTS = [
  arrow('orbite-g', -0.205, 0.556, 0.034, 0.7, 0x9fe0ff), arrow('eden', -0.152, 0.568, X(-0.16), 0.63, 0x7fd0e8), arrow('sente', -0.101, 0.576, X(-0.111), 0.66, 0x8fe08a),
  arrow('cavalcade', -0.05, 0.578, X(-0.06), 0.63, 0xffd23c), arrow('oeuf', 0.014, 0.58, EGG.x, 0.7, 0xffffff), arrow('prince', 0.092, 0.574, X(0.105), 0.67, 0xff5a2a), arrow('harpe', 0.15, 0.566, X(0.172), 0.63, 0xff9a3c), arrow('orbite-d', 0.206, 0.556, 0.5265, 0.7, 0xff7a4a),
  arrow('chouette', 0.192, 0.503, OWL.x, 0.505, 0xffe08a),
  ...BEASTS.map((q, i) => spot(`bete-${i + 1}`, 0.0565, q.y, 0x7fd0e8, 0.0066)),
  ...rowOf('pousse', 3, [BERRY.x - 0.0145, 0.664], [BERRY.x + 0.0145, 0.664], 0xff5a5a, 0.0056),
  ...rowOf('note', 4, [X(0.1335), 0.603], [X(0.1965), 0.594], 0xffa040, 0.0054),
  spot('volet-g', X(-0.1365), 0.6, 0x7fd0e8, 0.0066), spot('volet-d', X(0.108), 0.605, 0xff5a2a, 0.0066),
  ...ringOf('mission', 6, C, 0.0985, 152, 28, MISSIONS, 0.0084),
  ...ringOf('bulle', 3, C, 0.076, 242, 298, 0x8fd8ff, 0.0084),
  spot('cap', X(-0.098), 0.378, 0xff6a6a), spot('extra', X(0.098), 0.378, 0xffd23c),
  ...bottomInserts(0xcfe8c0, 0xffb0a0),
];
export const LAMPS = lamps({
  tint: [1, 0.76, 0.5], cold: [0.55, 0.74, 1],
  general: [
    [X(-0.2035), 0.655], [X(0.2095), 0.655], [X(0.125), 1.0], [X(0.06), 1.09], [X(0.195), 0.965], [X(-0.028), 0.672],
    { at: [X(-0.112), 0.72, 0.03], color: [0.7, 0.9, 1], power: 0.004, bare: true },
    { at: [X(-0.2), 1.31, 0.13], color: [0.75, 0.88, 1], power: 0.018, bare: true }, { at: [X(0.02), 1.3, 0.15], color: [1, 0.86, 0.66], power: 0.02, bare: true }, { at: [X(0.21), 1.32, 0.09], color: [1, 0.36, 0.1], power: 0.022, bare: true },
    { at: [X(0.105), 0.765, 0.05], color: [1, 0.32, 0.1], power: 0.0042, bare: true }, { at: [X(0.13), 0.685, 0.045], color: [1, 0.36, 0.12], power: 0.0028, bare: true },
    { at: [EGG.x, 0.765, 0.03], color: [1, 0.7, 0.4], power: 0.002, bare: true },
  ],
  bumpers: BUMPERS.map(([x, y], i) => ({ at: [x, y, 0.052], color: DOMES[i], power: 0.02 })),
  mood: [
    { at: [EGG.x - 0.006, 0.79, 0.076], color: [1, 0.6, 0.24], power: 0.004 },
    { at: [POND.x, POND.y, 0.05], color: [1, 0.6, 0.66], power: 0.008 },
    { at: [X(0.21), 1.29, 0.12], color: [1, 0.35, 0.08], power: 0.02 },
  ],
});

const BARK = 'wood#8d7a62', SHELL = 'stone#e9dcc4', PINK = 'paint#d9838f', ROSE = 'stone#d98f96', BLUE = 'stone#6f9fb4', GRASS = 'matte#6f8a48', MOSS = 'matte#4f6c38', GOLD = 'metal#dba24a', SOOT = 'stone#2c2321', WOOD = 'wood#6e4a2c';

/** Les fruits : grenade, mûre, orange. Le dôme allumé est leur chair. */
export const bumper = (k, [x, y], i, z) => {
  k.add('matte#4c6a34', turned([[0.0325, 0], [0.0325, 0.0012], [0.027, 0.0026], [0.019, 0.003]], [x, y, z], 44));
  const leaf = (a, r0, r1, w, h) => { const c = Math.cos(a), s = Math.sin(a), q = (r, t) => [x + r * c - t * s, y + r * s + t * c]; k.add(i === 1 ? 'paint#5d7f3a' : 'paint#6f9a45', plate([q(r0, -w * 0.6), q((r0 + r1) / 2, -w), q(r1, 0), q((r0 + r1) / 2, w), q(r0, w * 0.6)], z + h, 0.0012, { bevel: 0.0004 })); };
  for (let j = 0; j < 9; j++) leaf((j / 9) * 6.283 + i, 0.018, 0.0335, 0.0052, 0.0032 + 0.0006 * (j % 2));
  const skin = ['paint#c2383c', 'paint#4a2348', 'paint#e08a2e'][i];
  if (i === 1) for (let j = 0; j < 4; j++) for (let q = 0; q < 14; q++) { const a = ((q + 0.5 * (j % 2)) / 14) * 6.283; k.add(skin, ball3(x + 0.0192 * Math.cos(a), y + 0.0192 * Math.sin(a), z + 0.0085 + j * 0.0068, 0.0046, { n: 11 })); }
  else k.add(skin, turned([[0.017, 0.003], [0.0212, 0.009], [0.0226, 0.017], [0.0216, 0.026], [0.0198, 0.033]], [x, y, z], 48));
  if (i === 0) for (let j = 0; j < 7; j++) { const a = (j / 7) * 6.283; k.add('paint#8e2230', tube([[x + 0.0208 * Math.cos(a), y + 0.0208 * Math.sin(a), z + 0.007], [x + 0.0232 * Math.cos(a + 0.1), y + 0.0232 * Math.sin(a + 0.1), z + 0.018], [x + 0.0206 * Math.cos(a), y + 0.0206 * Math.sin(a), z + 0.031]], 0.0009, { step: 0.002, sides: 6 })); }
  k.add(GOLD, turned([[0.0235, 0.0362], [0.0266, 0.0382], [0.0266, 0.0402], [0.0245, 0.0424], [0.0225, 0.0425]], [x, y, z], 48));
};

/** Surface maillée depuis f(u, v) → [x, y, z] ; `keep(u, v)` y perce des trous. Double face. */
function skin(f, nu, nv, keep = () => true) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = V(...f(i / nu, j / nv)); pos.push(p.x, p.y, p.z); uv.push(i / nu, j / nv); if (i < nu && j < nv && keep((i + 0.5) / nu, (j + 0.5) / nv)) { const a = j * (nu + 1) + i; idx.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1); } }
  const make = (order) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(order); g.computeVertexNormals(); return g; };
  return [make(idx), make([...idx].reverse())];
}

/** L'œuf de l'homme-arbre : une coquille crevée devant, posée sur deux troncs morts dont les pieds sont des barques. */
export const BODY = { x: X(0.012), y: 0.802, z: 0.082, rx: 0.0385, ry: 0.032, rz: 0.0295 };
export function parts(k, table) {
  treeman(k);
  chair(k);
  harp(k, table);
  meadow(k);
  sides(k);
  void GRASS; void cyl; void roughen;
}
function treeman(k) {
  const B = BODY, at = (a, b, m = 1) => [B.x + m * B.rx * Math.cos(b) * Math.sin(a), B.y - m * B.ry * Math.cos(b) * Math.cos(a), B.z + m * B.rz * Math.sin(b)];
  // Coquille en coordonnées polaires autour de la brèche, tournée vers le joueur : le bord cassé suit les mailles.
  const lip = (q) => 0.86 + 0.09 * Math.sin(q * 5 + 0.6) + 0.055 * Math.sin(q * 11 + 1) + 0.035 * Math.sin(q * 23), polar = (m) => (u, v) => { const q = u * 2 * Math.PI, t = lip(q) + (Math.PI - lip(q)) * v, a = Math.sin(t) * Math.cos(q), h = Math.sin(t) * Math.sin(q) * 0.94 + 0.08 * Math.cos(t), f = Math.cos(t), l = Math.hypot(a, h, f); return [B.x + (m * B.rx * a) / l, B.y - (m * B.ry * f) / l, B.z + (m * B.rz * h) / l]; };
  const [g1, g2] = skin(polar(1), 150, 34), [g3, g4] = skin(polar(0.95), 150, 34), flip = (g) => { const n = g.attributes.normal, p = g.attributes.position; let s = 0; for (let i = 0; i < p.count; i += 7) s += n.getX(i) * (p.getX(i) - B.x + AXIS) + n.getY(i) * (p.getY(i) - B.z) + n.getZ(i) * (p.getZ(i) + B.y); return s > 0; };
  const out = flip(g1) ? g1 : g2, inn = flip(g3) ? g4 : g3;
  k.add('stone#d8c6a4', skin((u, v) => { const p = polar(1)(u, 0), q = polar(0.95)(u, 0); return p.map((c, i) => c + (q[i] - c) * v); }, 150, 1)[0], skin((u, v) => { const p = polar(1)(u, 0), q = polar(0.95)(u, 0); return p.map((c, i) => c + (q[i] - c) * v); }, 150, 1)[1]);
  k.add(SHELL, out);
  k.add('wood#a4763f', inn);
  // Craquelures.
  for (const [a0, b0, da, db, n] of [[1.1, 0.5, 0.22, 0.12, 6], [-1.2, 0.2, -0.24, 0.1, 6], [0.9, -0.5, 0.25, -0.05, 5], [-0.95, 0.7, -0.15, 0.13, 5], [1.3, 0.05, 0.2, -0.1, 5]]) k.add('paint#4a3626', tube(Array.from({ length: n }, (_, i) => at(a0 + da * i + 0.07 * (i % 2), b0 + db * i - 0.05 * (i % 2), 1.004)), 0.0005, { step: 0.0015, sides: 5 }));
  // La taverne dedans : plancher, table, tonneau, trois buveurs encapuchonnés.
  k.add(WOOD, plate(Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * 6.283; return [B.x + 0.0315 * Math.cos(a), B.y + 0.025 * Math.sin(a)]; }), B.z - 0.0158, 0.0016, { bevel: 0.0003 }));
  k.add('wood#a87a48', box(B.x - 0.011, B.y - 0.008, B.z - 0.0062, B.x + 0.011, B.y, B.z - 0.005), ...[-1, 1].map((s) => box(B.x + s * 0.009 - 0.0008, B.y - 0.005, B.z - 0.0142, B.x + s * 0.009 + 0.0008, B.y - 0.0034, B.z - 0.006)));
  for (const [u, v, c] of [[-0.013, 0.004, 'paint#7a8f5a'], [0, 0.007, 'paint#b8485a'], [0.0135, 0.004, 'paint#5f8fa4']]) { k.add(c, turned([[0.005, -0.0142], [0.0046, -0.005], [0.0028, 0.0005], [0, 0.0008]], [B.x + u, B.y + v, B.z], 16), ball3(B.x + u, B.y + v + 0.0006, B.z + 0.0026, 0.0034, { n: 14 })); k.add('paint#e2b694', ball3(B.x + u, B.y + v - 0.0018, B.z + 0.0022, 0.0024, { n: 12 })); }
  k.add('wood#8a5a30', turned([[0.0034, -0.0142], [0.0044, -0.0105], [0.0034, -0.0068], [0, -0.0068]], [B.x + 0.0195, B.y - 0.007, B.z], 18));
  for (const u of [-0.006, 0.004]) k.add('metal#b8b0a0', turned([[0.0012, -0.005], [0.0014, -0.0026], [0, -0.0026]], [B.x + u, B.y - 0.005, B.z], 10));
  k.add('glow#ffb050', ball3(B.x + 0.001, B.y - 0.004, B.z - 0.0034, 0.0011, { n: 10 }));
  // L'échelle.
  const foot = [B.x - 0.0165, 0.7585, 0.037], top = [B.x - 0.011, B.y - 0.0275, B.z - 0.012];
  for (const s of [-1, 1]) k.add('wood#9a7448', tube([[foot[0] + s * 0.0036, foot[1], foot[2]], [top[0] + s * 0.0032, top[1], top[2] + 0.004]], 0.0009, { sides: 6 }));
  for (let i = 1; i < 7; i++) { const u = i / 7, p = foot.map((v, j) => v + (top[j] - v) * u); k.add('wood#9a7448', tube([[p[0] - 0.0036, p[1], p[2]], [p[0] + 0.0036, p[1], p[2]]], 0.0007, { sides: 5 })); }
  k.add(BARK, plate([[B.x - 0.024, 0.752], [B.x - 0.008, 0.752], [B.x - 0.008, 0.768], [B.x - 0.024, 0.768]], 0.0355, 0.0016, { bevel: 0.0004 }));
  // Troncs, rameaux qui crèvent la coquille, barques.
  for (const [s, x, y] of [[-1, X(-0.0065), 0.822], [1, X(0.0425), 0.822]]) {
    k.add(BARK, roughen(tube([[x + s * 0.004, y, 0.041], [x + s * 0.0005, y - 0.002, 0.052], [x + s * 0.001, y - 0.006, 0.064], [x - s * 0.003, y - 0.012, 0.076]], (u) => 0.0068 - 0.0016 * Math.sin(u * 3.1), { step: 0.0015, sides: 16 }), 0.0009, 420, s + 3));
    const hull = Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * 6.283; return [x + s * 0.004 + 0.0125 * Math.cos(a) * (1 + 0.25 * Math.abs(Math.cos(a)) ** 3), y + 0.0078 * Math.sin(a) * (1 - 0.3 * Math.abs(Math.cos(a)) ** 3)]; });
    k.add(s < 0 ? 'paint#a8442c' : 'paint#4f7f8c', plate(hull, 0.0365, 0.0058, { bevel: 0.0016 }));
    for (const [a, b, c, d] of [[0.5, 0.0145, 0.02, 0.4], [-0.4, 0.012, 0.028, -0.3], [1.4, 0.009, 0.013, 0.9]]) k.add(BARK, tube([[x, y - 0.006, 0.066], [x + s * (0.008 + a * 0.004), y - 0.004 + 0.006 * d, 0.066 + b], [x + s * (0.017 + a * 0.004), y - 0.002 + 0.012 * d, 0.064 + b + c * 0.6], [x + s * (0.0215 + a * 0.005), y + 0.016 * d, 0.066 + b + c]], (u) => 0.0026 * (1.12 - u), { step: 0.0015, sides: 8 }));
  }
}

/** La chaise percée du prince : quatre pieds grêles, un dossier, une cloche. */
function chair(k) {
  const { x, y, z } = PERCHED, legs = [[X(0.0545), 0.8575], [X(0.143), 0.8575], [X(0.0545), 0.879], [X(0.143), 0.894]], seat = [[x - 0.021, y - 0.016], [x + 0.021, y - 0.016], [x + 0.021, y + 0.016], [x - 0.021, y + 0.016]];
  legs.forEach(([a, b], i) => { const [c, d] = seat[i < 2 ? i : i === 2 ? 3 : 2]; k.add('wood#8a4a34', tube([[a, b, i < 2 ? 0.034 : 0.024], [a + (c - a) * 0.25, b + (d - b) * 0.25, 0.07], [c, d, z]], 0.0018, { step: 0.003, sides: 9 })); k.add(GOLD, ball3(a, b, i < 2 ? 0.036 : 0.026, 0.0028, { n: 12 })); });
  k.add('wood#9a5a3c', plate([...seat], z - 0.003, 0.0036, { bevel: 0.0008, holes: [{ x, y, r: 0.0095 }] }));
  k.add(GOLD, hoop(x, y, z + 0.0008, 0.0104, 0.0011, 'z', { n: 34 }));
  for (const s of [-1, 1]) { k.add('wood#8a4a34', tube([[x + s * 0.019, y + 0.0145, z], [x + s * 0.02, y + 0.018, z + 0.03], [x + s * 0.0175, y + 0.02, z + 0.052]], 0.0019, { step: 0.003, sides: 9 })); k.add(GOLD, ball3(x + s * 0.0175, y + 0.02, z + 0.0545, 0.003, { n: 12 })); }
  for (const h of [0.014, 0.026, 0.038]) k.add('wood#8a4a34', tube([[x - 0.0195, y + 0.0172, z + h], [x, y + 0.0195, z + h + 0.003], [x + 0.0195, y + 0.0172, z + h]], 0.0014, { step: 0.003, sides: 7 }));
}

/** La harpe, plantée contre la rampe de droite. Ses cordes vivent dans live.js : [x, y, bas, haut]. */
export function strung(table) {
  const t = table.ramps.harpe;
  return STRINGS.map((f, i) => { const j = Math.round(f * (t.n - 1)), [x, y, z] = t.point(j), h = t.halfAt(j) + 0.0052; return [x - h * t.s[3 * j], y - h * t.s[3 * j + 1], z + 0.004, 0.158 + 0.012 * Math.sin((i / 5) * 3.1) - i * 0.0035]; });
}
function harp(k, table) {
  const w = strung(table), a = w[0], b = w.at(-1), wood = 'wood#b07a34', x = a[0];
  k.add(wood, tube([[x, a[1] - 0.012, 0.031], [x, a[1] - 0.015, 0.075], [x, a[1] - 0.012, 0.122], [x, a[1] - 0.0135, 0.156]], (u) => 0.0034 - 0.001 * Math.sin(u * 3.1), { step: 0.003, sides: 12 }));
  k.add(wood, tube([[x, a[1] - 0.0135, 0.156], ...w.map(([, y, , h]) => [x, y, h + 0.0045]), [x, b[1] + 0.014, b[3] - 0.012]], 0.0036, { step: 0.003, sides: 12 }));
  k.add(wood, tube([[x, a[1] - 0.012, 0.032], ...w.map(([, y, z]) => [x, y, z - 0.003]), [x, b[1] + 0.014, b[3] - 0.012]], (u) => 0.0038 + 0.0014 * Math.sin(u * 3.1), { step: 0.003, sides: 12 }));
  k.add(GOLD, tube(Array.from({ length: 26 }, (_, i) => { const q = i * 0.42, r = 0.0072 * (1 - i / 34); return [x, a[1] - 0.0145 - r * Math.cos(q), 0.1625 + r * Math.sin(q)]; }), 0.0014, { step: 0.0012, sides: 8 }));
  for (const [, y, z, h] of w) k.add(GOLD, ball3(x, y, h + 0.001, 0.0017, { n: 10 }), ball3(x, y, z + 0.0008, 0.0015, { n: 10 }));
}

/** Les flancs : la grille des bêtes à gauche, l'arbre creux de la chouette à droite. */
function sides(k) {
  k.add('wood#7a5a38', box(LEFT + 0.0002, BEASTS[0].y - 0.0185, 0, LEFT + 0.0022, BEASTS[2].y + 0.0185, 0.034));
  for (let i = 0; i < 4; i++) { const y = BEASTS[0].y - 0.01725 + i * 0.0345; k.add(ROSE, turned([[0.0028, 0], [0.0028, 0.003], [0.0019, 0.005], [0.0021, 0.029], [0.0032, 0.0325], [0.0024, 0.0352], [0.0036, 0.0385], [0, 0.043]], [LEFT + 0.0042, y, 0], 16)); }
  const { x, y0, y1 } = OWL, y = (y0 + y1) / 2, a = x + 0.003, b = RIGHT + 0.001;
  k.add(BARK, box(a, y0 - 0.001, 0, b, y1 + 0.001, 0.0305));
  k.add(BARK, roughen(tube([[b - 0.005, y0 - 0.003, 0.0325], [b - 0.0062, y, 0.0355], [b - 0.005, y1 + 0.004, 0.0325]], (u) => 0.0042 + 0.0012 * Math.sin(u * 3.1), { step: 0.0015, sides: 14 }), 0.0008, 380, 5));
  void BEAST;
}

/** L'horizon : à gauche la montagne bleue et la nef, au centre les folies roses, à droite les ruines qui brûlent. */
function meadow(k) {
  const L = LEFT + 0.002, R = LANE.right - 0.002, c = AXIS + 0.01, z = 0.036;
  k.add('matte#7d9650', box(L, 1.227, z, X(-0.085), 1.432, z + 0.0025)); k.add('matte#8f9c4e', box(X(-0.085), 1.227, z, X(0.105), 1.432, z + 0.0025)); k.add('matte#1d1614', box(X(0.105), 1.227, z, R, 1.432, z + 0.0025));
  // Cadre du triptyque : montants dorés, sommets chantournés.
  const frame = (a, b, top) => { const pts = [], rise = (n, x, up) => { for (let i = 0; i <= n; i++) pts.push([x, 0.05 + (top - 0.072) * (up ? i / n : 1 - i / n)]); }; rise(12, a, true); for (let i = 1; i < 24; i++) { const u = i / 24; pts.push([a + (b - a) * u, top - 0.022 + 0.022 * Math.sin(Math.PI * u) ** 0.8]); } rise(12, b, false); k.add('metal#b07a2c', tube(pts.map(([x, h]) => [x, 1.424, h]), 0.0034, { step: 0.004, sides: 10 })); k.add('matte#1a120c', tube(pts.map(([x, h]) => [x, 1.4215, h]), 0.0013, { step: 0.004, sides: 7 })); };
  frame(L + 0.004, X(-0.09), 0.256); frame(X(-0.084), X(0.106), 0.279); frame(X(0.112), R - 0.004, 0.256);
  // Folie : une tour organique, tours de guet, épines, boules.
  const folly = (x, y, s, m, n, seed) => {
    const g = (r, h) => [r * s, z + h * s];
    k.add(m, roughen(turned([g(0.03, 0), g(0.026, 0.008), g(0.016, 0.018), g(0.013, 0.034), g(0.021, 0.044), g(0.0245, 0.054), g(0.019, 0.066), g(0.009, 0.074), g(0.0075, 0.09), g(0.0125, 0.099), g(0.0105, 0.11), g(0.004, 0.118), g(0.0016, 0.15), g(0, 0.152)], [x, y, 0], 44), 0.0011 * s, 170, seed));
    for (let i = 0; i < 7; i++) { const a = i * 0.9 + seed, h = 0.05 + 0.012 * (i % 3); k.add(n, tube([[x + 0.018 * s * Math.cos(a), y + 0.018 * s * Math.sin(a), z + h * s], [x + 0.031 * s * Math.cos(a), y + 0.031 * s * Math.sin(a), z + (h + 0.012) * s], [x + 0.036 * s * Math.cos(a), y + 0.036 * s * Math.sin(a), z + (h + 0.036) * s]], (u) => 0.0032 * s * (1.12 - u), { step: 0.002, sides: 9 })); }
    k.add(n, ball3(x, y, z + 0.0945 * s, 0.0105 * s, { n: 22 }), hoop(x, y, z + 0.054 * s, 0.0258 * s, 0.0014 * s, 'z', { n: 40 }), hoop(x, y, z + 0.104 * s, 0.0135 * s, 0.0011 * s, 'z', { n: 30 }));
    k.add('paint#2a1a1c', ...[0, 1, 2].map((i) => { const a = -1.57 + (i - 1) * 0.8; return ball3(x + 0.0212 * s * Math.cos(a), y + 0.0212 * s * Math.sin(a), z + 0.0475 * s, 0.0036 * s, { sz: 1.4, n: 12 }); }));
  };
  folly(X(-0.045), 1.352, 0.92, ROSE, 'stone#8fb4c0', 1); folly(X(0.02), 1.385, 1.18, 'stone#86a8b8', PINK, 4); folly(X(0.078), 1.345, 0.8, 'stone#cf7f86', 'stone#a8c4c4', 7);
  folly(X(-0.135), 1.39, 0.92, BLUE, 'stone#a9c6cc', 9); folly(X(-0.215), 1.38, 0.78, 'stone#8fb8c4', ROSE, 12);
  // Bosquets d'orangers.
  for (const [u, y, s] of [[-0.175, 1.29, 1], [-0.105, 1.3, 0.8], [-0.02, 1.29, 0.75], [0.045, 1.278, 0.9], [-0.23, 1.29, 0.8]]) { const x = X(u); k.add(BARK, tube([[x, y, z], [x + 0.001, y, z + 0.024 * s]], 0.0018, { sides: 8 })); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.009 * s * Math.sqrt(i / 9); k.add(i % 2 ? MOSS : 'matte#5f7f42', ball3(x + r * Math.cos(a), y + r * Math.sin(a), z + (0.027 + 0.0035 * (i % 3)) * s, 0.0068 * s, { n: 12 })); } for (let i = 0; i < 6; i++) { const a = i * 1.9; k.add('paint#e0702c', ball3(x + 0.0118 * s * Math.cos(a), y + 0.0118 * s * Math.sin(a), z + (0.025 + 0.002 * (i % 4)) * s, 0.0019, { n: 9 })); } }
  // La nef des fous, sur l'herbe : coque, mât feuillu, table.
  const nx = X(-0.07), ny = 1.262, hull = (h, m) => Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * 6.283; return [nx + 0.036 * m * Math.cos(a), ny + 0.0125 * m * Math.sin(a) * (1 - 0.35 * Math.cos(a) ** 4)]; });
  for (let i = 0; i < 5; i++) k.add(i % 2 ? 'wood#8a5a34' : 'wood#74472a', plate(hull(0, 0.7 + 0.075 * i), z + 0.002 + i * 0.0031, 0.0032, { bevel: 0.0006 }));
  k.add(BARK, tube([[nx + 0.006, ny, z + 0.012], [nx + 0.0065, ny, z + 0.07]], 0.0015, { sides: 8 })); for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 0.0085 * Math.sqrt(i / 12); k.add(i % 2 ? MOSS : 'matte#6a8a44', ball3(nx + 0.0065 + r * Math.cos(a), ny + r * Math.sin(a), z + 0.07 + 0.004 * (i % 4), 0.0062, { n: 12 })); }
  k.add('paint#d9838f', standing([[nx + 0.0078, z + 0.058], [nx + 0.03, z + 0.053], [nx + 0.021, z + 0.0495], [nx + 0.03, z + 0.045], [nx + 0.0078, z + 0.047]], ny, 0.0008, { bevel: 0.0002 }));
  // L'enfer : pans de murs, brasiers, une potence, un moulin sans toile.
  for (const [u, y, w, h, s] of [[0.128, 1.38, 0.03, 0.075, 1], [0.165, 1.4, 0.034, 0.105, 2], [0.205, 1.385, 0.03, 0.088, 3], [0.243, 1.4, 0.034, 0.12, 4], [0.14, 1.33, 0.022, 0.034, 5], [0.232, 1.34, 0.026, 0.042, 6]]) {
    const x = X(u), top = Array.from({ length: 8 }, (_, i) => [x + w * (0.5 - i / 7), z + h * (0.72 + 0.28 * Math.abs(Math.sin(i * 2.3 + s)))]), slot = (a, b) => [a, b + 0.005, 0.0038];
    const holes = h > 0.05 ? [slot(x - w * 0.2, z + h * 0.24), slot(x + w * 0.2, z + h * 0.24), slot(x, z + h * 0.48)] : [];
    k.add(s % 2 ? SOOT : 'stone#3a2c28', standing([[x - w / 2, z], [x + w / 2, z], ...top], y, 0.006, { bevel: 0.0008, holes }));
    for (const q of holes) k.add('glow#ff5a18', box(q[0] - 0.004, y + 0.0066, q[1] - 0.004, q[0] + 0.004, y + 0.0076, q[1] + 0.004));
  }
  for (const [u, y, s] of [[0.15, 1.3, 1], [0.2, 1.315, 1.3], [0.118, 1.355, 0.8], [0.245, 1.3, 0.9]]) { const x = X(u); for (let i = 0; i < 6; i++) { const a = i * 1.05; k.add('wood#241610', tube([[x - 0.009 * s * Math.cos(a), y - 0.009 * s * Math.sin(a), z + 0.002], [x + 0.004 * s * Math.cos(a), y + 0.004 * s * Math.sin(a), z + 0.011 * s]], 0.0013, { sides: 6 })); } for (let i = 0; i < 4; i++) k.add('glow#ff7a20:3', turned([[0, 0.003], [0.0036, 0.008], [0.0022, 0.016], [0, 0.026 - 0.003 * i]].map(([r, h]) => [r * s, z + h * s]), [x + 0.004 * s * Math.cos(i * 1.6), y + 0.004 * s * Math.sin(i * 1.6), 0], 12)); }
  void c;
}
void FOLD;
