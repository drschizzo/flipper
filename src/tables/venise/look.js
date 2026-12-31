// Carnaval de Venise : voyants, lampes, le Rialto de pierre d'Istrie, le pont des Soupirs, les Plombs, la place au fond.
import * as THREE from 'three';
import { ARCH, AXIS, LANE, LEFT, X } from '../../kit/cabinet.js';
import { arrow, bottomInserts, lamps, ringOf, rowOf, spot } from '../../kit/look.js';
import { arc, at3, ball3, box, cone3, cyl, hoop, plate, roughen, standing, tube, turned } from '../../view/geo.js';
import { BRIDGE, BUMPERS, CELL, LION, MOON, QUAY, build } from './plan.js';

export { build };
export const FLOOR = [0.1, 0.19, 0.18];
export const PRINT = [0.27, 0.25, 0.21];
export const FLIPPER = { cap: '#15100f', band: '#b3202c', hub: 'brass', spinner: '#7c1424' };
export const DOMES = [[1, 0.16, 0.1], [1, 0.62, 0.14], [0.15, 0.85, 0.45]];
export const C = [MOON.x, MOON.y];
const MISSIONS = [0xffc24a, 0xb9c4d8, 0xff6a3c, 0x4fd6c0, 0xffe9a8, 0xe0506a];
export const GOLD = 'metal#dca94a', STONE = 'matte#e6dcc4', PINK = 'matte#d9a088', TILE = 'stone#b2553a', LEAD = 'metal#8e959c', LACQUER = 'paint#140f10', RED = 'paint#a81c28', CREAM = 'paint#f1e4c4';
export const INSERTS = [
  arrow('orbite-g', -0.2, 0.553, 0.034, 0.7, 0x43c9b4), arrow('captif', -0.151, 0.562, CELL.x, CELL.y, 0xb9c4d8), arrow('rialto', -0.101, 0.571, X(-0.142), 0.63, 0xffc24a),
  arrow('masque', -0.051, 0.577, X(-0.088), 0.674, 0xffffff), arrow('canal', -0.001, 0.58, QUAY.x, 0.7, 0x5fe0c8), arrow('cloche', 0.049, 0.577, X(0.074), 0.668, 0xffb050),
  arrow('soupirs', 0.099, 0.571, X(0.1285), 0.63, 0xff6a8a), arrow('lion', 0.15, 0.562, LION.x, LION.y, 0xffe08a), arrow('orbite-d', 0.2, 0.553, 0.5265, 0.7, 0x43c9b4),
  ...rowOf('masque', 2, [X(-0.096), 0.65], [X(-0.0705), 0.6635], 0xffcf5a, 0.0064),
  ...rowOf('masque', 2, [X(0.0005), 0.6635], [X(0.026), 0.65], 0xffcf5a, 0.0064).map((q, i) => ({ ...q, name: `masque-${i + 3}` })),
  ...ringOf('mission', 6, C, 0.098, 150, 30, MISSIONS, 0.0084),
  ...ringOf('pont', 3, C, 0.0625, 122, 58, 0xffc24a, 0.0078),
  ...ringOf('cle', 3, C, 0.0625, 238, 302, 0xb9c4d8, 0.0066),
  spot('cap', X(-0.102), 0.39, 0xffe08a), spot('extra', X(0.102), 0.39, 0xff4a35),
  spot('course-1', X(-0.047), 0.62, 0xff9a3c, 0.0066), spot('course-2', X(-0.023), 0.62, 0x5fc0ff, 0.0066),
  ...rowOf('verre', 3, [0.0505, 0.462], [0.0505, 0.528], [0xff4a35, 0xffb03a, 0x3fe08a], 0.0062),
  ...rowOf('maree', 5, [X(0.219), 0.452], [X(0.219), 0.528], 0x53d0ff, 0.0056),
  ...bottomInserts(0x8fe8d8, 0xffd070),
];
export const LAMPS = lamps({
  tint: [1, 0.7, 0.4], cold: [0.42, 0.62, 0.95],
  general: [
    [X(-0.234), 0.63], [X(0.234), 0.622], [X(-0.03), 1.15], [X(0.11), 1.11], [X(0.19), 1.02], [X(0.052), 0.95], [0.543, 0.396], [X(-0.2), 0.975], [X(0.205), 0.935], [X(0.1), 0.64], [X(-0.165), 0.646],
  ],
  bumpers: BUMPERS.flatMap(([x, y], i) => [0.5, 2.6, 4.7].map((a) => ({ at: [x + 0.033 * Math.cos(a), y + 0.033 * Math.sin(a), 0.04], color: DOMES[i], power: 0.009 }))),
  mood: [
    { at: [BRIDGE.x, 0.845, 0.075], color: [1, 0.6, 0.22], power: 0.011 },
    { at: [X(-0.15), 1.2, 0.12], color: [1, 0.62, 0.3], power: 0.016 }, { at: [X(0.15), 1.2, 0.12], color: [1, 0.55, 0.26], power: 0.018 },
    { at: [X(0.075), 0.72, 0.07], color: [1, 0.72, 0.36], power: 0.006 },
  ],
});
/** Au fond : la tour de l'Horloge, le campanile, le Bucentaure. */
export const CLOCK = { x: X(0.012), y: 1.33, z: 0.036, w: 0.034, h: 0.17 };
export const TOWER = { x: X(-0.122), y: 1.365 };
export const SHIP = { x: X(-0.165), y: 1.252, z: 0.047 };
export const STATUE = { x: X(0.194), y: 0.716, z: 0.071 };

/** Bouées : fanaux de verre soufflé, sur pied d'or torsadé. */
export const bumper = (k, [x, y], i, z) => {
  k.add(GOLD, turned([[0.031, 0], [0.031, 0.0014], [0.027, 0.003], [0.02, 0.0036]], [x, y, z], 40));
  k.add(LACQUER, turned([[0.0188, 0.003], [0.0205, 0.008], [0.0195, 0.02], [0.0205, 0.031], [0.0215, 0.036]], [x, y, z], 40));
  for (let j = 0; j < 9; j++) { const a0 = (j * Math.PI * 2) / 9; k.add(GOLD, tube(Array.from({ length: 9 }, (_, q) => { const a = a0 + q * 0.14; return [x + 0.0206 * Math.cos(a), y + 0.0206 * Math.sin(a), z + 0.007 + q * 0.0029]; }), 0.0008, { sides: 6 })); }
  k.add(GOLD, turned([[0.0212, 0.036], [0.0262, 0.0385], [0.0262, 0.0412], [0.0215, 0.043]], [x, y, z], 40));
  void i;
};

/** L'eau du fond : tout ce qui est hors de l'arche, d'un flanc à l'autre. */
export const lagoon = (z) => {
  const s = new THREE.Shape(), L = LEFT + 0.002 - AXIS, R = LANE.right - 0.002 - AXIS, y0 = 1.02, r = ARCH.r + 0.0025, a = Math.asin((y0 - ARCH.y) / r);
  s.moveTo(L, y0); for (let i = 0; i <= 60; i++) { const q = Math.PI - a - ((Math.PI - 2 * a) * i) / 60; s.lineTo(Math.max(L, Math.min(R, ARCH.x - AXIS + r * Math.cos(q))), ARCH.y + r * Math.sin(q)); }
  s.lineTo(R, y0); s.lineTo(R, 1.434); s.lineTo(L, 1.434); s.closePath();
  return new THREE.ShapeGeometry(s, 1).rotateX(-Math.PI / 2).translate(0, z, 0);
};
export function parts(k) {
  rialto(k);
  sighs(k);
  leads(k);
  houses(k);
  lion(k);
  piazza(k);
}

/** Paroi verticale à mailles régulières entre deux courbes z0(x) et z1(x), vue de devant (−y) ; `t` : épaisseur. */
const facade = (x0, x1, y, t, z0, z1, n = 40, m = 8) => {
  const pos = [], idx = [], add = (yy, flip) => { const o = pos.length / 3; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const x = x0 + ((x1 - x0) * i) / n, a = z0(x), b = Math.max(a, z1(x)); pos.push(x - AXIS, a + ((b - a) * j) / m, -yy); } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const p = o + i * (m + 1) + j, q = p + m + 1; idx.push(...(flip ? [p, p + 1, q, q, p + 1, q + 1] : [p, q, p + 1, q, q + 1, p + 1])); } };
  add(y, false); add(y + t, true);
  return mesh(pos, idx);
};
const mesh = (pos, idx) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2)); return g; };
/** Paroi percée d'un œil rond : rayons de l'œil au bord de la case. */
const oculus = (cx, cz, r, y, inside, n = 96, m = 7) => {
  const pos = [], idx = [];
  for (let i = 0; i <= n; i++) { const a = (i * Math.PI * 2) / n, c = Math.cos(a), s = Math.sin(a); let q = r; while (q < 0.12 && inside(cx + q * c, cz + q * s)) q += 0.0002; for (let j = 0; j <= m; j++) { const k = r + ((q - r) * j) / m; pos.push(cx + k * c - AXIS, cz + k * s, -y); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const p = i * (m + 1) + j, q = p + m + 1; idx.push(p, p + 1, q, q, p + 1, q + 1); }
  return mesh(pos, idx);
};

const U = BRIDGE.x;
/** Hauteur du tablier du pont, le long de la rampe. */
const deck = (u) => 0.1235 - 1.1 * (u - 0.012) ** 2;
/** Le Rialto : une seule arche, deux rangées d'arcades, un portique. */
function rialto(k) {
  const under = Array.from({ length: 33 }, (_, i) => { const a = Math.PI - (i * Math.PI) / 32; return [U + 0.0925 * Math.cos(a), 0.012 + 0.084 * Math.sin(a) ** 0.8]; });
  const top = (n, d) => Array.from({ length: n + 1 }, (_, i) => { const u = -0.082 + (0.174 * i) / n; return [U + u, deck(u) + d]; });
  const crest = (x) => { const u = x - U; return u < -0.094 ? 0.075 + ((u + 0.106) / 0.012) * 0.0225 : u > 0.092 ? 0.092 - ((u - 0.092) / 0.014) * 0.017 : deck(Math.max(-0.082, Math.min(0.092, u))) + 0.0035 - (u < -0.082 ? (-0.082 - u) * 1.4 : 0); };
  const vault = (x, foot) => { const c = (x - U) / 0.0925; return Math.abs(c) >= 1 ? foot(x) : 0.012 + 0.084 * Math.sqrt(1 - c * c) ** 0.8; };
  const front = (x) => vault(x, (q) => (q < U ? 0.001 : 0.036)), back = (x) => Math.max(0.04, vault(x, () => 0.04));
  k.add(STONE, facade(U - 0.106, U + 0.106, 0.852, 0.005, front, crest, 84, 9), facade(U - 0.106, U + 0.106, 0.912, 0.004, back, crest, 84, 9));
  // Voûte : l'intrados, d'une façade à l'autre.
  for (let i = 0; i < 32; i++) { const [a, b] = [under[i], under[i + 1]]; if (a[0] < U - 0.09 || b[0] > U + 0.09) continue; k.add(STONE, at3(slope(a, b, 0.056), 0, 0.8845, 0)); }
  // Claveaux en bossage, un sur deux plus long, cordon et clef.
  for (let i = 2; i < 30; i += 2) { const o = i % 4 ? 0.0085 : 0.0115, p = [i + 0.08, i + 1.92].map((q) => { const j = Math.floor(q), f = q - j; return [0, 1].map((c) => under[j][c] + (under[Math.min(32, j + 1)][c] - under[j][c]) * f); }), out = p.map(([x, z], q) => { const j = Math.max(0, Math.min(30, i + q * 2 - 1)), a = Math.atan2(under[j][0] - under[j + 2][0], under[j + 2][1] - under[j][1]) + Math.PI; return [x + o * Math.cos(a), z + o * Math.sin(a)]; }); if (p.some(([x, z]) => z < 0.03 && x > U)) continue; k.add(i % 4 ? 'matte#e9dec6' : 'matte#d3c4a2', standing([p[0], out[0], out[1], p[1]], 0.8508, 0.0016, { bevel: 0.0004 })); }
  k.add('matte#efe6d2', tube(under.slice(1, -1).map(([x, z]) => [x, 0.8512, z + 0.001]), 0.0013, { sides: 7 }), tube(top(20, 0.0042).map(([x, z]) => [x, 0.8512, z]), 0.0017, { sides: 8 }), tube(top(20, 0.0042).map(([x, z]) => [x, 0.9165, z]), 0.0015, { sides: 8 }));
  k.add(GOLD, ball3(U, 0.851, 0.1015, 0.0052, { sy: 0.6, sz: 1.2, n: 18 }));
  // Balustrade de devant : basse, on voit les billes qui attendent.
  for (let i = 0; i <= 26; i++) { const u = -0.082 + (0.172 * i) / 26; if (Math.abs(u) < 0.0165) continue; k.add('matte#efe6d2', turned([[0.0015, 0], [0.0021, 0.0028], [0.0011, 0.0052], [0.0015, 0.0072]], [U + u, 0.8545, deck(u) + 0.0035], 8)); }
  for (const [a, b] of [[-0.084, -0.0165], [0.0165, 0.092]]) k.add('matte#efe6d2', tube(Array.from({ length: 12 }, (_, i) => { const u = a + ((b - a) * i) / 11; return [U + u, 0.8545, deck(u) + 0.0115]; }), 0.0014, { sides: 7 }));
  // Portique central, devant et derrière, et son fronton.
  const z0 = deck(0) + 0.0035;
  for (const y of [0.8515, 0.913]) {
    const gate = [[U - 0.0195, z0], [U - 0.0195, z0 + 0.044], [U - 0.0225, z0 + 0.046], [U, z0 + 0.0585], [U + 0.0225, z0 + 0.046], [U + 0.0195, z0 + 0.044], [U + 0.0195, z0], [U + 0.0148, z0], [U + 0.0148, z0 + 0.024], ...Array.from({ length: 13 }, (_, i) => { const a = (i * Math.PI) / 12; return [U + 0.0148 * Math.cos(a), z0 + 0.024 + 0.0148 * Math.sin(a)]; }), [U - 0.0148, z0 + 0.024], [U - 0.0148, z0]];
    k.add(STONE, standing(gate, y, 0.0045, { bevel: 0.0006 }));
    k.add('matte#efe6d2', tube([[U - 0.0225, y - 0.0003, z0 + 0.0462], [U, y - 0.0003, z0 + 0.0592], [U + 0.0225, y - 0.0003, z0 + 0.0462]], 0.0012, { sides: 7 }));
  }
  k.add(TILE, at3(slope([U - 0.0225, z0 + 0.0475], [U, z0 + 0.0605], 0.069, 0.0022), 0, 0.8848), at3(slope([U, z0 + 0.0605], [U + 0.0225, z0 + 0.0475], 0.069, 0.0022), 0, 0.8848));
  k.add(GOLD, tube([[U, 0.8848, z0 + 0.0605], [U, 0.8848, z0 + 0.079]], 0.0011, { sides: 7 }), ball3(U, 0.8848, z0 + 0.0795, 0.0026, { n: 14 }));
  // Boutiques du fond : arcades en gradins, toit de tuiles.
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const u = s * (0.0295 + i * 0.0172), z = deck(u) + 0.003, w = 0.0086, h = 0.031, x = U + u;
    if (u > 0.09) continue;
    k.add(STONE, standing([[x - w, z], [x - w, z + h], [x + w, z + h], [x + w, z], [x + w - 0.0022, z], [x + w - 0.0022, z + 0.0155], ...Array.from({ length: 9 }, (_, j) => { const a = (j * Math.PI) / 8; return [x + (w - 0.0022) * Math.cos(a), z + 0.0155 + (w - 0.0022) * Math.sin(a)]; }), [x - w + 0.0022, z + 0.0155], [x - w + 0.0022, z]], 0.9125, 0.004, { bevel: 0.0004 }));
    k.add('glow#ffb050:3', box(x - w + 0.002, 0.9185, z + 0.001, x + w - 0.002, 0.9195, z + 0.0215));
    k.add(TILE, box(x - w - 0.0006, 0.9095, z + h, x + w + 0.0006, 0.9225, z + h + 0.0032));
    k.add('matte#efe6d2', box(x - w - 0.0004, 0.911, z + h - 0.0018, x + w + 0.0004, 0.9125, z + h));
  }
  // Pile de gauche, dans l'eau, et lanternes sous la voûte.
  k.add('matte#cdbf9f', box(U - 0.1095, 0.8575, 0.0004, U - 0.0945, 0.8865, 0.05), box(U - 0.111, 0.856, 0.0004, U - 0.093, 0.888, 0.005));
  for (const u of [-0.062, 0.062]) { k.add(LACQUER, tube([[U + u, 0.8495, 0.092], [U + u, 0.8495, 0.0815]], 0.0008, { sides: 6 })); k.add(GOLD, turned([[0, 0.0835], [0.0046, 0.081], [0.0046, 0.08]], [U + u, 0.8495, 0], 6), turned([[0.0032, 0.0705], [0.0032, 0.0692], [0, 0.0678]], [U + u, 0.8495, 0], 6)); k.add('glow#ffb860:3', turned([[0.0032, 0.0705], [0.0044, 0.08]], [U + u, 0.8495, 0], 6)); }
}
/** Dalle inclinée entre deux points [x, z], de largeur `w` en y. */
const slope = (a, b, w, t = 0.003) => {
  const g = box(AXIS - Math.hypot(b[0] - a[0], b[1] - a[1]) / 2 - 0.0004, -w / 2, -t / 2, AXIS + Math.hypot(b[0] - a[0], b[1] - a[1]) / 2 + 0.0004, w / 2, t / 2);
  return g.rotateZ(Math.atan2(b[1] - a[1], b[0] - a[0])).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.0, 0);
};

/** Pont des Soupirs : une galerie close, deux fenêtres grillées, posée sur la rampe du fond. */
function sighs(k) {
  const x0 = X(-0.092), x1 = X(0.012), m = (x0 + x1) / 2, w = (x1 - x0) / 2, z = 0.1235;
  const crown = Array.from({ length: 17 }, (_, i) => { const a = (i * Math.PI) / 16; return [m + w * Math.cos(a), z + 0.04 + 0.0125 * Math.sin(a)]; });
  const win = [-0.026, 0.026];
  const roofAt = (x) => z + 0.04 + 0.0125 * Math.sqrt(Math.max(0, 1 - ((x - m) / w) ** 2)), sole = (x) => z - 0.006 + 0.006 * Math.sin(Math.PI * Math.max(0, Math.min(1, (x - x0) / (2 * w))));
  for (const y of [1.0475, 1.051, 1.114]) for (const [i, u] of win.entries()) k.add(STONE, oculus(m + u, z + 0.025, 0.0125, y, (x, h) => x > (i ? m : x0) && x < (i ? x1 : m) && h > sole(x) && h < roofAt(x)));
  for (const u of win) k.add(STONE, turned([[0.0125, 0], [0.0125, 0.0036]], null, 40).rotateX(Math.PI / 2).translate(m + u - AXIS, z + 0.025, -1.0475));
  k.add('glow#a8480f:3', box(x0 + 0.002, 1.056, z + 0.003, x1 - 0.002, 1.0575, z + 0.042));
  for (const u of win) {
    k.add('matte#f0e7d4', hoop(m + u, 1.047, z + 0.025, 0.0132, 0.0013, 'y', { n: 30 }));
    for (let j = -2; j <= 2; j++) { const q = Math.sqrt(0.0125 ** 2 - (j * 0.0046) ** 2); k.add('iron', tube([[m + u + j * 0.0046, 1.049, z + 0.025 - q], [m + u + j * 0.0046, 1.049, z + 0.025 + q]], 0.0011, { sides: 6 }), tube([[m + u - q, 1.049, z + 0.025 + j * 0.0046], [m + u + q, 1.049, z + 0.025 + j * 0.0046]], 0.0011, { sides: 6 })); }
  }
  for (const u of [-1, 0, 1]) k.add('matte#f0e7d4', box(m + u * (w - 0.003) - 0.0025, 1.0455, z, m + u * (w - 0.003) + 0.0025, 1.048, z + 0.041));
  k.add('matte#f0e7d4', tube(crown.map(([x, h]) => [x, 1.0465, h]), 0.0016, { sides: 7 }), ball3(m, 1.0455, z + 0.0445, 0.0045, { sy: 0.5, n: 16 }));
  for (let i = 0; i < 16; i++) k.add(LEAD, at3(slope(crown[i], crown[i + 1], 0.067, 0.0016), 0, 1.0795));
  // Il s'appuie sur le palais, au fond.
  for (const x of [x0 + 0.01, x1 - 0.01]) k.add(STONE, box(x - 0.005, 1.112, z - 0.016, x + 0.005, 1.226, z - 0.006), box(x - 0.006, 1.2, 0.036, x + 0.006, 1.226, z - 0.006));
}

/** Les Plombs : la cellule du prisonnier, sous son toit de plomb. */
function leads(k) {
  const x0 = X(-0.2205), x1 = X(-0.1695), y0 = 0.664, y1 = 0.765;
  k.add(STONE, box(x0, y0, 0.0345, x1, y0 + 0.004, 0.0505), box(x0, y0, 0.0345, x0 + 0.003, y1, 0.0505), box(x1 - 0.003, y0, 0.0345, x1, y1, 0.0505));
  for (let i = 0; i < 6; i++) k.add('iron', tube([[x0 + 0.0065 + i * 0.0077, y0 + 0.0005, 0.0345], [x0 + 0.0065 + i * 0.0077, y0 + 0.0005, 0.0505]], 0.0011, { sides: 6 }));
  k.add('glow#ffb050:3', box(x0 + 0.004, y0 + 0.0044, 0.0365, x1 - 0.004, y0 + 0.005, 0.0485));
  const xm = (x0 + x1) / 2;
  for (const s of [-1, 1]) {
    k.add(LEAD, at3(slope(s < 0 ? [x0 - 0.002, 0.0515] : [xm, 0.0665], s < 0 ? [xm, 0.0665] : [x1 + 0.002, 0.0515], y1 - y0 + 0.006, 0.0014), 0, (y0 + y1) / 2));
    for (let i = 0; i < 6; i++) { const y = y0 - 0.001 + i * 0.0205; k.add('metal#a3aab0', tube([[xm + s * 0.0275, y, 0.0522], [xm, y, 0.0675]], 0.0011, { sides: 6 })); }
  }
  k.add('metal#a3aab0', tube([[xm, y0 - 0.003, 0.0676], [xm, y1 + 0.003, 0.0676]], 0.0016, { sides: 7 }));
  k.add(STONE, standing([[x0 + 0.001, 0.0505], [xm, 0.0645], [x1 - 0.001, 0.0505]], y0 + 0.0006, 0.003, { bevel: 0.0004 }));
}

const chimney = (k, x, y, z, s = 1) => { k.add(PINK, box(x - 0.0035 * s, y - 0.0035 * s, z, x + 0.0035 * s, y + 0.0035 * s, z + 0.016 * s)); k.add('stone#c98468', turned([[0.0042 * s, 0.015 * s], [0.0078 * s, 0.027 * s], [0.0078 * s, 0.029 * s], [0, 0.029 * s]], [x, y, z], 20)); };
/** Toit de tuiles à deux pans, faîte le long de y, rangs de tuiles rondes. */
const roof = (k, x0, x1, y0, y1, z, rise) => {
  const xm = (x0 + x1) / 2, n = Math.round((y1 - y0) / 0.0052);
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const y = y0 + ((y1 - y0) * (i + 0.5)) / n; k.add(['stone#b2553a', 'stone#a24a32', 'stone#bd6445'][(i * 7 + (s > 0 ? 1 : 0)) % 3], tube([[xm + s * 0.0002, y, z + rise], [s < 0 ? x0 - 0.0025 : x1 + 0.0025, y, z]], 0.0028, { sides: 7 })); }
  k.add('stone#a24a32', tube([[xm, y0 - 0.001, z + rise + 0.0012], [xm, y1 + 0.001, z + rise + 0.0012]], 0.0027, { sides: 8 }));
};
const lancet = (k, x, y, z, w = 0.0042, h = 0.011, kind = 'glow#ffbe62:3') => { k.add(kind, standing([[x - w, z], [x - w, z + h], [x - w * 0.55, z + h + w * 0.9], [x, z + h + w * 1.7], [x + w * 0.55, z + h + w * 0.9], [x + w, z + h], [x + w, z]], y - 0.0004, 0.0008, { bevel: 0 })); k.add('matte#f0e7d4', tube([[x - w, y - 0.0006, z], [x - w, y - 0.0006, z + h], [x, y - 0.0006, z + h + w * 1.75], [x + w, y - 0.0006, z + h], [x + w, y - 0.0006, z]], 0.0009, { sides: 6 })); };
/** Maisons du quai : derrière les masques et la cloche. */
function houses(k) {
  const L = [X(-0.1105), X(-0.0625)], R = [X(-0.0075), X(0.0505)], T = [X(0.0535), X(0.1005)];
  k.add('matte#c4664a', box(L[0], 0.702, 0.0325, L[1], 0.788, 0.05));
  k.add('matte#dcae70', box(R[0], 0.702, 0.0325, R[1], 0.806, 0.056));
  k.add(STONE, box(T[0], 0.69, 0.0325, T[1], 0.826, 0.044));
  for (const [a, b, z] of [[...L, 0.05], [...R, 0.056]]) k.add('matte#efe6d2', box(a - 0.001, 0.7, z - 0.0025, b + 0.001, 0.704, z));
  roof(k, ...L, 0.7005, 0.79, 0.0505, 0.012);
  roof(k, ...R, 0.7005, 0.808, 0.0565, 0.0135);
  for (const u of [-0.099, -0.0865, -0.074]) lancet(k, X(u), 0.7015, 0.0345, 0.0034, 0.0065);
  for (const u of [0.005, 0.0215, 0.038]) lancet(k, X(u), 0.7015, 0.0355, 0.0038, 0.0105);
  k.add('matte#c4664a', standing([[L[0], 0.05], [(L[0] + L[1]) / 2, 0.0615], [L[1], 0.05]], 0.7016, 0.002, { bevel: 0.0003 }));
  k.add('matte#dcae70', standing([[R[0], 0.056], [(R[0] + R[1]) / 2, 0.069], [R[1], 0.056]], 0.7016, 0.002, { bevel: 0.0003 }));
  chimney(k, X(-0.1), 0.742, 0.052, 0.72); chimney(k, X(0.036), 0.752, 0.0605, 0.76); chimney(k, X(0.004), 0.785, 0.058, 0.7);
  // Terrasse de la cloche : dallage et garde-corps ; la cloche elle-même vit ailleurs.
  for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) k.add((i + j) % 2 ? 'matte#b3604f' : 'matte#ebe0c8', box(T[0] + 0.0015 + j * 0.022, 0.712 + i * 0.022, 0.044, T[0] + 0.0225 + j * 0.022, 0.733 + i * 0.022, 0.0449));
  for (const x of [T[0] + 0.001, T[1] - 0.001]) { k.add('matte#efe6d2', tube([[x, 0.712, 0.055], [x, 0.824, 0.055]], 0.0013, { sides: 7 })); for (let i = 0; i < 12; i++) k.add('matte#efe6d2', turned([[0.0012, 0], [0.0018, 0.004], [0.001, 0.008], [0.0014, 0.011]], [x, 0.714 + i * 0.0098, 0.044], 8)); }
  // Pieux d'amarrage, au bord du canal.
  const paline = (x, y, h, c) => { const n = 9; for (let i = 0; i < n; i++) k.add(i % 2 ? CREAM : c, cyl(x, y, 0.03 + ((h - 0.03) * (i + 0.5)) / n, 0.0026, 0.0026, (h - 0.03) / n)); k.add(GOLD, ball3(x, y, h + 0.0022, 0.0036, { n: 14 }), turned([[0.0032, h - 0.0012], [0.0036, h], [0.0028, h + 0.0008]], [x, y, 0], 16)); };
  paline(X(-0.0625), 0.6985, 0.083, 'paint#1d3f8a'); paline(X(-0.0075), 0.6985, 0.083, RED);
}

/** La bouche du lion, et la colonne du lion ailé (il est ailleurs : ses ailes battent). */
function lion(k) {
  const x = LION.x, y = 0.6815;
  k.add(STONE, standing([[X(0.1645), 0.0305], [X(0.1645), 0.047], [x - 0.012, 0.0535], [x + 0.012, 0.0535], [X(0.2205), 0.047], [X(0.2205), 0.0305]], y, 0.004, { bevel: 0.0006 }));
  k.add(STONE, box(X(0.164), 0.6855, 0.031, X(0.221), 0.76, 0.0355));
  k.add(STONE, turned([[0.0125, 0.0355], [0.0125, 0.039], [0.0098, 0.041], [0.0078, 0.0425], [0.0068, 0.045], [0.0062, 0.0625], [0.009, 0.0665], [0.0098, 0.069], [0.0098, 0.071], [0, 0.071]], [STATUE.x, STATUE.y + 0.012, 0], 32));
}

/** La place au fond : horloge, campanile, palais ducal, coupoles. */
function piazza(k) {
  const L = LEFT + 0.003, R = LANE.right - 0.003, zf = 0.036;
  // Fond de la lagune, hors de l'arche ; pieux d'amarrage et balises.
  k.add('paint#0c2b2c', lagoon(0.0366));
  for (const [u, y, h] of [[-0.236, 1.16, 0.075], [-0.228, 1.166, 0.069], [-0.243, 1.169, 0.066], [0.226, 1.176, 0.075], [0.234, 1.183, 0.068], [0.219, 1.185, 0.064], [-0.055, 1.243, 0.071], [0.118, 1.243, 0.071], [0.2, 1.243, 0.071]]) { k.add('wood#5a3a22', cyl(X(u), y, 0.034 + (h - 0.034) / 2, 0.0021, 0.0024, h - 0.034, { n: 12 })); k.add('matte#e6dcc6', turned([[0.0024, h - 0.003], [0.0026, h], [0, h + 0.0012]], [X(u), y, 0], 14)); }
  // Quai de pierre, bandes blanches sur dalles grises.
  for (let i = 0; i < 9; i++) k.add('matte#efe6d2', box(X(-0.062 + i * 0.041), 1.2705, zf + 0.009, X(-0.0585 + i * 0.041), 1.333, zf + 0.0093));
  for (const y of [1.284, 1.306]) k.add('matte#efe6d2', box(X(-0.075), y, zf + 0.009, R, y + 0.0028, zf + 0.0094));
  k.add('matte#9a8f80', box(X(-0.075), 1.268, zf, R, 1.43, zf + 0.009));
  k.add('matte#efe6d2', box(X(-0.077), 1.2655, zf + 0.009, R, 1.2695, zf + 0.0115));
  const z = zf + 0.009;
  // Campanile.
  const { x, y } = TOWER, w = 0.0155;
  k.add('matte#cdbf9f', box(x - 0.024, y - 0.024, zf, x + 0.024, y + 0.024, 0.052));
  k.add('matte#b0543a', box(x - w, y - w, 0.05, x + w, y + w, 0.176));
  for (const s of [-0.75, -0.25, 0.25, 0.75]) k.add('matte#c56d4e', box(x + s * w - 0.0015, y - w - 0.0012, 0.054, x + s * w + 0.0015, y - w, 0.172));
  k.add(STONE, box(x - w - 0.002, y - w - 0.002, 0.174, x + w + 0.002, y + w + 0.002, 0.179), box(x - w - 0.002, y - w - 0.002, 0.2, x + w + 0.002, y + w + 0.002, 0.2045));
  for (const [a, b] of [[-1, -1], [-0.34, -1], [0.34, -1], [1, -1], [1, 1], [-1, 1], [-1, 0], [1, 0]]) k.add('matte#efe6d2', box(x + a * (w - 0.002) - 0.0016, y + b * (w - 0.002) - 0.0016, 0.179, x + a * (w - 0.002) + 0.0016, y + b * (w - 0.002) + 0.0016, 0.2));
  k.add('glow#ffc070:3', box(x - 0.008, y - 0.008, 0.18, x + 0.008, y + 0.008, 0.199));
  k.add('matte#b0543a', box(x - w, y - w, 0.2045, x + w, y + w, 0.216));
  k.add('metal#6fa08c', turned([[0.0205, 0], [0.0012, 0.046], [0, 0.046]], [x, y, 0.216], 4));
  k.add(GOLD, tube([[x, y, 0.26], [x, y, 0.269]], 0.0009, { sides: 6 }), ball3(x, y, 0.2695, 0.0024, { n: 12 }));
  // Tour de l'Horloge : corps, étage du lion, terrasse.
  const c = CLOCK;
  k.add(STONE, box(c.x - c.w, c.y, z, c.x + c.w, c.y + 0.04, c.z + c.h));
  for (const h of [0.052, 0.112, 0.143, 0.168]) k.add('matte#f0e7d4', box(c.x - c.w - 0.002, c.y - 0.0025, c.z + h, c.x + c.w + 0.002, c.y + 0.041, c.z + h + 0.003));
  for (const s of [-1, 1]) k.add('matte#f0e7d4', box(c.x + s * (c.w - 0.004) - 0.003, c.y - 0.002, z, c.x + s * (c.w - 0.004) + 0.003, c.y, c.z + 0.17));
  k.add('paint#0a0a12', standing([[c.x - 0.013, z], [c.x - 0.013, z + 0.022], ...Array.from({ length: 9 }, (_, i) => { const a = Math.PI - (i * Math.PI) / 8; return [c.x + 0.013 * Math.cos(a), z + 0.022 + 0.013 * Math.sin(a)]; }), [c.x + 0.013, z]], c.y - 0.0008, 0.0012, { bevel: 0 }));
  k.add('matte#f0e7d4', tube([[c.x - 0.0138, c.y - 0.001, z], ...Array.from({ length: 13 }, (_, i) => { const a = Math.PI - (i * Math.PI) / 12; return [c.x + 0.0138 * Math.cos(a), c.y - 0.001, z + 0.022 + 0.0138 * Math.sin(a)]; }), [c.x + 0.0138, c.y - 0.001, z]], 0.0012, { sides: 6 }));
  k.add('paint#1b3f86', box(c.x - 0.027, c.y - 0.0012, c.z + 0.1465, c.x + 0.027, c.y, c.z + 0.1665));
  for (let i = 0; i < 16; i++) k.add(GOLD, ball3(c.x - 0.0245 + (i % 8) * 0.007, c.y - 0.0014, c.z + 0.1515 + (i >> 3) * 0.0098, 0.00085, { n: 8 }));
  k.add(STONE, box(c.x - c.w + 0.004, c.y + 0.002, c.z + c.h, c.x + c.w - 0.004, c.y + 0.036, c.z + c.h + 0.004));
  // Palais ducal : portique, loggia, mur rose losangé.
  const a = X(0.062), b = R - 0.002, py = 1.33, n = 9, step = (b - a) / n;
  k.add('paint#1a1210', box(a, py + 0.012, z, b, py + 0.016, z + 0.064));
  k.add('glow#ff9a40:3', box(a + 0.002, py + 0.0105, z + 0.002, b - 0.002, py + 0.0115, z + 0.03));
  k.add('glow#ffb860:3', box(a + 0.002, py + 0.0105, z + 0.036, b - 0.002, py + 0.0115, z + 0.059));
  for (let i = 0; i <= n; i++) k.add('matte#f0e7d4', turned([[0.0036, 0], [0.0036, 0.002], [0.0026, 0.003], [0.0024, 0.0175], [0.0038, 0.0205], [0.0038, 0.022]], [a + i * step, py + 0.003, z], 14));
  const arches = (z0, w2, rise, top, m) => { const o = [[a - 0.004, top], [b + 0.001, top], [b + 0.001, z0]]; for (let i = m - 1; i >= 0; i--) { const xm = a + ((i + 0.5) * (b - a)) / m; for (let j = 0; j <= 10; j++) { const t = 1 - j / 5, q = Math.abs(t); o.push([xm + t * w2, z0 + rise * Math.sqrt(Math.max(0, 1 - q ** 1.7))]); } } o.push([a - 0.004, z0]); return o; };
  k.add('matte#f0e7d4', standing(arches(z + 0.0215, step / 2 - 0.0028, 0.0095, z + 0.0345, n), py, 0.006, { bevel: 0.0005 }));
  for (let i = 0; i <= 2 * n; i++) k.add('matte#f0e7d4', turned([[0.0018, 0], [0.0014, 0.001], [0.0013, 0.0125], [0.0021, 0.0145]], [a + (i * step) / 2, py + 0.003, z + 0.0365], 10));
  k.add('matte#f0e7d4', box(a - 0.003, py - 0.0015, z + 0.0345, b, py + 0.0075, z + 0.037), standing(arches(z + 0.0505, step / 4 - 0.0016, 0.0062, z + 0.064, 2 * n), py, 0.006, { bevel: 0.0004 }));
  k.add(PINK, box(a - 0.003, py, z + 0.064, b, py + 0.05, z + 0.112));
  for (let i = 0; i < 15; i++) for (let j = 0; j < 4; j++) { const q = 0.0042, xx = a + 0.007 + i * 0.0146 + (j % 2) * 0.0073, zz = z + 0.0715 + j * 0.0108; if (xx > b - 0.006) continue; k.add((i + j) % 2 ? 'matte#eadbc6' : 'matte#bf735c', standing([[xx - q, zz], [xx, zz + q], [xx + q, zz], [xx, zz - q]], py - 0.0006, 0.0008, { bevel: 0 })); }
  for (let i = 0; i < 5; i++) if (i !== 2) lancet(k, a + ((i + 0.5) * (b - a)) / 5, py - 0.0008, z + 0.0755, 0.0062, 0.0145);
  { const xm = (a + b) / 2; k.add('matte#f0e7d4', standing([[xm - 0.014, z + 0.068], [xm - 0.014, z + 0.114], [xm, z + 0.124], [xm + 0.014, z + 0.114], [xm + 0.014, z + 0.068]], py - 0.0025, 0.003, { bevel: 0.0005 })); lancet(k, xm, py - 0.003, z + 0.0745, 0.0082, 0.019); k.add(GOLD, ball3(xm, py - 0.003, z + 0.114, 0.0026, { n: 12 })); }
  for (let i = 0; i < 22; i++) { const xx = a + 0.001 + ((b - a - 0.004) * i) / 21; k.add('matte#f0e7d4', standing([[xx - 0.0028, z + 0.112], [xx - 0.0028, z + 0.1155], [xx, z + 0.1225], [xx + 0.0028, z + 0.1155], [xx + 0.0028, z + 0.112]], py + 0.001, 0.0022, { bevel: 0.0003 })); }
  // Coupoles de Saint-Marc, derrière.
  for (const [u, r, h] of [[0.098, 0.021, 0.166], [0.15, 0.026, 0.176], [0.205, 0.021, 0.166]]) {
    const yy = 1.4;
    k.add(STONE, turned([[r * 0.92, zf], [r * 0.92, h]], [X(u), yy, 0], 32));
    k.add(LEAD, turned([[r, h], [r * 1.06, h + r * 0.4], [r * 0.92, h + r * 0.85], [r * 0.55, h + r * 1.25], [r * 0.14, h + r * 1.5], [0, h + r * 1.52]], [X(u), yy, 0], 40, 0.0002));
    k.add(GOLD, tube([[X(u), yy, h + r * 1.5], [X(u), yy, h + r * 1.95]], 0.0009, { sides: 6 }), ball3(X(u), yy, h + r * 1.68, 0.0026, { n: 12 }), ball3(X(u), yy, h + r * 1.98, 0.0017, { n: 10 }));
  }
  // La Salute, de l'autre côté de l'eau.
  { const xx = X(-0.223), yy = 1.392, h = 0.082; k.add(STONE, turned([[0.036, zf], [0.036, h - 0.016], [0.0385, h - 0.014], [0.0385, h - 0.011], [0.027, h - 0.01], [0.027, h + 0.012], [0.029, h + 0.0135], [0.029, h + 0.016]], [xx, yy, 0], 8)); k.add(LEAD, turned([[0.0275, h + 0.016], [0.0262, h + 0.029], [0.0205, h + 0.041], [0.011, h + 0.0495], [0.005, h + 0.0515], [0.005, h + 0.0525]], [xx, yy, 0], 44, 0.0002)); k.add(STONE, turned([[0.005, h + 0.0515], [0.005, h + 0.062], [0.0058, h + 0.063]], [xx, yy, 0], 12)); k.add(LEAD, turned([[0.0056, h + 0.063], [0.0036, h + 0.069], [0, h + 0.071]], [xx, yy, 0], 16)); k.add(GOLD, ball3(xx, yy, h + 0.0725, 0.0018, { n: 10 })); for (let i = 0; i < 8; i++) { const q = (i * Math.PI) / 4 + 0.39; k.add('matte#f0e7d4', hoop(xx + 0.0325 * Math.cos(q), yy + 0.0325 * Math.sin(q), h - 0.004, 0.005, 0.0018, 'y', { n: 18 })); lancet(k, xx + 0.0001, yy - 0.0368, 0.041, 0.005, 0.012); } }
  // Cadre du ciel.
  k.add(GOLD, standing([[L, 0.284], [R, 0.284], [R, 0.292], [L, 0.292]], 1.427, 0.006, { bevel: 0.0008 }));
  void cone3; void roughen; void plate; void arc;
}
