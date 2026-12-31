// Les Mille et Une Nuits : voyants, lampes, la montagne aux rochers peints, le palais de céramique, les jarres du souk,
// la ville ronde au fond.
import * as THREE from 'three';
import { ARCH, AXIS, LANE, LEFT, X } from '../../kit/cabinet.js';
import { arrow, bottomInserts, lamps, ringOf, rowOf, spot } from '../../kit/look.js';
import { ball3, box, cyl, hoop, plate, sector, standing, tube, turned } from '../../view/geo.js';
import { ASTRO, BASIN, CAVE, DOCK, EGG, HORSE, JARS, LAMP, build } from './plan.js';
import { bone, carve, egg, melt, skin } from './sculpt.js';

export { build };
export const FLOOR = [0.34, 0.27, 0.16];
export const PRINT = [0.2, 0.2, 0.26];
export const FLIPPER = { cap: '#142a63', band: '#b0252f', hub: 'brass', spinner: '#0f7f86' };
export const DOMES = [[1, 0.5, 0.12], [0.2, 0.85, 0.85], [1, 0.22, 0.2]];
export const noDomes = true;
export const C = [BASIN.x, BASIN.y];
export const GOLD = 'metal#dca548', LAPIS = 'paint#17357e', TURQ = 'paint#1798a0', IVORY = 'matte#efe2c4', BRICK = 'matte#d3a878', GARNET = 'paint#8e1a2c', NIGHT = 'paint#0e1c46';
const MISSIONS = [0x4fd0e0, 0xffa040, 0xc8b4ff, 0x59a6ff, 0xff5a68, 0xffcf5a];
export const INSERTS = [
  arrow('orbite-g', -0.2, 0.553, 0.034, 0.7, 0x35c8c8), arrow('captif', -0.15, 0.562, EGG.x, EGG.y, 0xfff0c8), arrow('caverne', -0.1, 0.571, CAVE.x, 0.7, 0xffb340),
  arrow('tapis', -0.05, 0.577, X(-0.0735), 0.66, 0xff5a68), arrow('lampe', 0.002, 0.58, LAMP.x, 0.7, 0x6aa8ff), arrow('route', 0.054, 0.577, X(0.071), 0.63, 0xffd05a),
  arrow('bouee', 0.108, 0.571, X(0.146), 0.7, 0xff8a3c), arrow('orbite-d', 0.2, 0.553, 0.52, 0.7, 0x35c8c8),
  spot('syllabe-1', 0.0435, 0.51, 0xffb340, 0.0078), spot('syllabe-2', X(-0.0315), 0.6705, 0xffb340, 0.0078), spot('syllabe-3', 0.5165, 0.51, 0xffb340, 0.0078),
  ...rowOf('tresor', 3, [CAVE.x - 0.0175, 0.7], [CAVE.x + 0.0175, 0.7], 0xffcf5a, 0.006),
  ...rowOf('frotte', 3, [LAMP.x - 0.0175, 0.667], [LAMP.x + 0.0175, 0.667], 0x6aa8ff, 0.0058),
  ...ringOf('mission', 6, C, 0.0985, 154, 26, MISSIONS, 0.0084),
  ...ringOf('voeu', 3, C, 0.0665, 232, 308, [0xffd05a, 0x4fe0a0, 0xff6a9a], 0.0078),
  spot('cap', X(-0.128), 0.352, 0xfff0c8), spot('extra', X(0.128), 0.352, 0xff4a35),
  spot('cheval', HORSE.x - 0.055, HORSE.y - 0.02, 0xffa040, 0.0066), spot('astre', ASTRO.x + 0.004, ASTRO.y - 0.058, 0x6aa8ff, 0.0066),
  ...bottomInserts(0x7fe0e0, 0xffcf5a),
];
export const LAMPS = lamps({
  tint: [1, 0.74, 0.44], cold: [0.46, 0.62, 1],
  general: [
    [X(-0.2005), 0.76], [X(-0.0335), 0.725], [X(0.1155), 0.652], [X(-0.02), 1.16], [X(0.13), 1.13], [X(-0.2), 1.06], [X(0.2), 1.05], [X(0.013), 0.915], [X(-0.12), 0.965], [X(0.216), 0.79], [0.543, 0.396],
  ],
  bumpers: JARS.flatMap(([x, y], i) => [0.5, 2.6, 4.7].map((a) => ({ at: [x + 0.033 * Math.cos(a), y + 0.033 * Math.sin(a), 0.045], color: DOMES[i], power: 0.009 }))),
  mood: [
    { at: [LAMP.x, 0.71, 0.09], color: [0.35, 0.6, 1], power: 0.02 }, { at: [CAVE.x, 0.745, 0.04], color: [1, 0.62, 0.2], power: 0.008 },
    { at: [X(-0.15), 1.2, 0.12], color: [1, 0.72, 0.4], power: 0.014 }, { at: [X(0.15), 1.2, 0.12], color: [1, 0.72, 0.4], power: 0.014 },
  ],
});
export const PEAK = { x: X(-0.198), y: 0.945, z: 0.108 }, IWAN = { x0: X(-0.049), x1: X(0.0425), y0: 0.803, y1: 0.882, z0: 0.036, z1: 0.088 }, DOME = { x: X(-0.0032), y: 0.846, r: 0.0265, z: 0.104 };
export const GLASS = { x: X(-0.03), y: 1.262, z: 0.046, h: 0.102 };

/** Bouées : grandes jarres à huile émaillées ; leur couvercle vit ailleurs. */
export const bumper = (k, [x, y], i, z) => {
  const c = ['paint#c4702c', 'paint#148a92', 'paint#8e1a2c'][i];
  k.add(GOLD, turned([[0.0305, 0], [0.0305, 0.0014], [0.0275, 0.003], [0.021, 0.0036]], [x, y, z], 44));
  k.add(c, new THREE.LatheGeometry(new THREE.SplineCurve([[0.016, 0.003], [0.0188, 0.009], [0.0207, 0.018], [0.0213, 0.027], [0.0208, 0.036], [0.0183, 0.0445], [0.0143, 0.0495], [0.0128, 0.0525], [0.0142, 0.0555], [0.0152, 0.0565]].map((p) => new THREE.Vector2(...p))).getPoints(34), 64).translate(x - AXIS, z, -y));
  for (const [h, r] of [[0.0395, 0.0202], [0.0432, 0.0189]]) k.add(IVORY, hoop(x, y, z + h, r, 0.0009, 'z', { n: 48 }));
  for (let j = 0; j < 18; j++) { const a = (j * Math.PI) / 9; k.add(j % 2 ? GOLD : IVORY, ball3(x + 0.0197 * Math.cos(a), y + 0.0197 * Math.sin(a), z + 0.0414, 0.0014, { n: 8 })); }
  for (const a of [0.7, 0.7 + Math.PI]) k.add(c, tube([0, 1, 2, 3, 4, 5, 6].map((q) => { const t = (q * Math.PI) / 6, r = 0.0142 + 0.0088 * Math.sin(t); return [x + r * Math.cos(a), y + r * Math.sin(a), z + 0.0535 - 0.0068 * (1 - Math.cos(t))]; }), 0.0017, { sides: 9, step: 0.0015 }));
};

export function parts(k) {
  mountain(k);
  palace(k);
  city(k);
}

/** Rochers à la persane : des flammes de pierre penchées, chaque couche a sa couleur. */
function mountain(k) {
  const x0 = X(-0.2215), x1 = X(-0.1125), flame = (u, y, z, h, lean, r) => { const x = X(u); return melt(0.008, bone([x, y, z], [x + lean * 0.35, y + 0.002, z + h * 0.6], r, r * 0.78), bone([x + lean * 0.35, y + 0.002, z + h * 0.6], [x + lean, y, z + h], r * 0.8, r * 0.34)); };
  const layers = [
    ['matte#a87f9e', [flame(-0.128, 0.832, 0.034, 0.05, -0.006, 0.014), flame(-0.152, 0.84, 0.034, 0.055, 0.006, 0.017), flame(-0.176, 0.834, 0.034, 0.056, -0.008, 0.016), flame(-0.2, 0.84, 0.034, 0.058, 0.006, 0.017), flame(-0.206, 0.806, 0.034, 0.036, -0.004, 0.0135)]],
    ['matte#cf8f7c', [flame(-0.125, 0.862, 0.034, 0.043, 0.004, 0.012), flame(-0.145, 0.866, 0.034, 0.046, -0.006, 0.0145), flame(-0.17, 0.86, 0.034, 0.05, 0.006, 0.015), flame(-0.2, 0.866, 0.034, 0.066, -0.006, 0.0165)]],
    ['matte#5f9aa0', [flame(-0.13, 0.892, 0.034, 0.042, -0.004, 0.0125), flame(-0.153, 0.903, 0.034, 0.045, 0.006, 0.0135), flame(-0.178, 0.902, 0.034, 0.047, -0.004, 0.0155), flame(-0.206, 0.922, 0.034, 0.064, -0.002, 0.0125)]],
  ];
  const grit = (f, s) => (x, y, z) => { const w = z + 0.0035 * Math.sin(x * 130 + s) + 0.002 * Math.sin(y * 170 + s * 2); return f(x, y, z) - 0.0012 * Math.abs(Math.sin(w * 330 + s)) ** 0.6 + 0.0006 * Math.sin(x * 310 + z * 90 + s); };
  const inside = (f) => (x, y, z) => Math.max(f(x, y, z), x0 - x, x - x1, 0.0345 - z, (y - (0.937 - (x - X(-0.222)) * 0.297)));
  for (const [i, [c, l]] of layers.entries()) k.add(c, skin(inside(grit(melt(0.007, ...l), i)), [x0 - 0.004, 0.785, 0.031, x1 + 0.004, 0.935, 0.112], 0.0026));
  // Socle de l'attente du tapis, sous la rampe.
  k.add(GOLD, turned([[0.0125, DOCK.z - 0.014], [0.0135, DOCK.z - 0.0125], [0.0125, DOCK.z - 0.011]], [DOCK.x, DOCK.y, 0], 32));
  // Gueule de la caverne : un arc de roc, troué.
  const c = CAVE, arch = carve(0.004, melt(0.01, egg([c.x - 0.028, 0.768, 0.03], [0.0125, 0.0105, 0.05]), egg([c.x + 0.026, 0.768, 0.03], [0.0115, 0.0105, 0.05]), egg([c.x - 0.002, 0.77, 0.068], [0.036, 0.0105, 0.0165]), bone([c.x + 0.012, 0.769, 0.08], [c.x + 0.02, 0.769, 0.093], 0.009, 0.004), bone([c.x - 0.022, 0.769, 0.07], [c.x - 0.031, 0.769, 0.088], 0.008, 0.0035)), egg([c.x, 0.768, 0.016], [0.0265, 0.03, 0.0445]));
  k.add('matte#a87f9e', skin((x, y, z) => Math.max(grit(arch, 4)(x, y, z), 0.0025 - z, x - (c.x + c.half + 0.006), c.x - c.half - 0.007 - x, 0.7605 - y, z < 0.037 && Math.abs(x - c.x) < c.half - 0.001 ? 0.004 : -1), [c.x - 0.043, 0.754, 0, c.x + 0.042, 0.785, 0.1], 0.0021));
  // Nid du Roc, au-dessus de l'œuf : des branches tressées.
  const n = [EGG.x, 0.7, 0.036];
  for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 0.0125 + 0.0024 * Math.sin(i * 1.7), h = 0.0015 + (i % 8) * 0.0011; k.add(i % 3 ? 'wood#8a5f36' : 'wood#5f3d22', tube([-1, 0, 1].map((q) => [n[0] + r * Math.cos(a + q * 0.62) * (1 + 0.05 * q), n[1] + r * 1.25 * Math.sin(a + q * 0.62), n[2] + h + 0.0012 * q]), 0.00125, { sides: 6, step: 0.005 })); }
  k.add('matte#a87f9e', box(X(-0.221), 0.657, 0.0335, X(-0.1805), 0.662, 0.039), box(X(-0.221), 0.734, 0.0335, X(-0.1805), 0.739, 0.039));
}

/** Arc persan : quatre centres, brisé. Points [x, z] de gauche à droite, de demi-largeur w, naissance à z. */
export const persian = (x, z, w, rise = w * 1.15, n = 9) => { const half = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = t * Math.PI * 0.5; return [w * Math.cos(a) ** 0.78, rise * (0.82 * Math.sin(a) + 0.18 * t ** 3)]; }); return [...half.map(([u, h]) => [x - u, z + h]), ...half.slice(0, -1).reverse().map(([u, h]) => [x + u, z + h])]; };
const niche = (k, x, y, z, w, h, inside = 'glow#ffb050:3') => { const o = [[x - w, z], ...persian(x, z + h, w), [x + w, z]]; k.add(inside, standing(o, y - 0.0004, 0.0008, { bevel: 0 })); k.add(IVORY, tube(o.map(([a, b]) => [a, y - 0.0007, b]), 0.0011, { sides: 6 })); };
/** Bulbe côtelé. */
const bulb = (k, x, y, z, r, a = TURQ, b = LAPIS, n = 16) => {
  const P = [[r * 0.92, 0], [r * 1.02, r * 0.22], [r * 1.06, r * 0.46], [r * 1.0, r * 0.74], [r * 0.82, r * 1.02], [r * 0.52, r * 1.28], [r * 0.22, r * 1.48], [r * 0.05, r * 1.62], [0, r * 1.64]];
  for (let i = 0; i < n; i++) k.add(i % 2 ? b : a, sector(P, [x, y, z], i, n, 3));
  k.add(GOLD, hoop(x, y, z + r * 0.03, r * 0.96, r * 0.05, 'z', { n: 44 }), turned([[r * 0.09, r * 1.55], [r * 0.045, r * 1.7], [r * 0.1, r * 1.8], [r * 0.04, r * 1.92], [r * 0.065, r * 2.0], [0, r * 2.3]], [x, y, z], 16, 0.0001));
};
const minaret = (k, x, y, z0, z1, r) => {
  k.add(BRICK, turned([[r * 1.25, z0], [r * 1.25, z0 + 0.008], [r, z0 + 0.0095], [r * 0.86, z1 - 0.018]], [x, y, 0], 24));
  const n = Math.round((z1 - z0 - 0.03) / 0.011);
  for (let i = 0; i < n; i++) { const z = z0 + 0.013 + i * 0.011, q = r * (1 - 0.14 * ((z - z0) / (z1 - z0))) + 0.0003; k.add(i % 2 ? TURQ : LAPIS, turned([[q, z], [q, z + 0.0034]], [x, y, 0], 24, 0.0001)); }
  k.add(IVORY, turned([[r * 0.86, z1 - 0.018], [r * 1.5, z1 - 0.0125], [r * 1.55, z1 - 0.0095], [r * 0.7, z1 - 0.0095]], [x, y, 0], 24));
  for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; k.add(IVORY, cyl(x + r * 0.72 * Math.cos(a), y + r * 0.72 * Math.sin(a), z1 - 0.005, r * 0.13, r * 0.13, 0.0095, { n: 7 })); }
  k.add('glow#ffc060:3', cyl(x, y, z1 - 0.005, r * 0.4, r * 0.4, 0.0085, { n: 10 }));
  bulb(k, x, y, z1, r * 0.82, TURQ, TURQ, 8);
};
/** Le palais, derrière la lampe : iwan, tambour, coupole de céramique. */
function palace(k) {
  const { x0, x1, y0, y1, z0, z1 } = IWAN, xm = (x0 + x1) / 2;
  const door = [[xm - 0.0165, z0], ...persian(xm, z0 + 0.021, 0.0165, 0.019), [xm + 0.0165, z0]];
  k.add(BRICK, box(x0, y0 + 0.012, z0, x1, y1, z1));
  k.add(IVORY, standing([[x0, z0], [x0, z1 - 0.008], [xm - 0.0265, z1 - 0.008], [xm - 0.0265, z1 + 0.006], [xm + 0.0265, z1 + 0.006], [xm + 0.0265, z1 - 0.008], [x1, z1 - 0.008], [x1, z0], [xm + 0.0165, z0], ...persian(xm, z0 + 0.021, 0.0165, 0.019).reverse(), [xm - 0.0165, z0]], y0 + 0.002, 0.011, { bevel: 0.0006 }));
  k.add('glow#ff9a3c:3', standing(door, y0 + 0.0105, 0.0012, { bevel: 0 }));
  k.add(GOLD, tube(door.map(([x, z]) => [x, y0 - 0.0006, z]), 0.0011, { sides: 7 }), tube([[xm - 0.0265, y0 - 0.0006, z0], [xm - 0.0265, y0 - 0.0006, z1 + 0.006], [xm + 0.0265, y0 - 0.0006, z1 + 0.006], [xm + 0.0265, y0 - 0.0006, z0]], 0.0011, { sides: 7 }));
  for (const s of [-1, 1]) { const x = xm + s * 0.0362; niche(k, x, y0 + 0.0016, z0 + 0.003, 0.0058, 0.011); niche(k, x, y0 + 0.0016, z0 + 0.0255, 0.0058, 0.0075, LAPIS); }
  // Merlons à degrés.
  for (let i = 0; i < 11; i++) { const x = x0 + 0.004 + (i * (x1 - x0 - 0.008)) / 10, z = Math.abs(x - xm) < 0.027 ? z1 + 0.006 : z1 - 0.008; k.add(i % 2 ? TURQ : IVORY, standing([[x - 0.0034, z], [x - 0.0034, z + 0.0025], [x - 0.0018, z + 0.0025], [x - 0.0018, z + 0.0048], [x + 0.0018, z + 0.0048], [x + 0.0018, z + 0.0025], [x + 0.0034, z + 0.0025], [x + 0.0034, z]], y0 + 0.004, 0.003, { bevel: 0.0003 })); }
  const d = DOME;
  k.add(LAPIS, turned([[d.r * 1.05, z1], [d.r * 1.05, z1 + 0.003], [d.r * 0.95, z1 + 0.0045], [d.r * 0.95, d.z]], [d.x, d.y, 0], 48));
  for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8; k.add('glow#ffc060:3', ball3(d.x + d.r * 0.945 * Math.cos(a), d.y + d.r * 0.945 * Math.sin(a), d.z - 0.0062, 0.0021, { sz: 1.7, n: 10 })); }
  bulb(k, d.x, d.y, d.z, d.r, TURQ, LAPIS, 24);
  minaret(k, x0 + 0.0065, y1 - 0.007, z1 - 0.004, 0.153, 0.0052);
  minaret(k, x1 - 0.0065, y1 - 0.007, z1 - 0.004, 0.153, 0.0052);
}

/** Le verger, hors de l'arche : tout ce qui reste jusqu'aux murs de la ville. */
const garden = (z) => {
  const L = LEFT + 0.002, R = LANE.right - 0.002, y0 = 1.02, r = ARCH.r + 0.0025, a = Math.asin((y0 - ARCH.y) / r), o = [[L, y0]];
  for (let i = 0; i <= 60; i++) { const q = Math.PI - a - ((Math.PI - 2 * a) * i) / 60; o.push([Math.max(L, Math.min(R, ARCH.x + r * Math.cos(q))), ARCH.y + r * Math.sin(q)]); }
  return plate([...o, [R, y0], [R, 1.235], [L, 1.235]], z, 0.002, { bevel: 0.0002 });
};
/** Bagdad au fond : le mur rond et ses portes, les coupoles, deux minarets. */
function city(k) {
  const L = LEFT + 0.003, R = LANE.right - 0.003, z = 0.036, y = 1.292;
  k.add('matte#3f7a5e', garden(z - 0.001)); k.add(IVORY, box(L, 1.232, z - 0.002, R, 1.236, z + 0.003)); k.add('matte#c9a06a', box(L, 1.236, z - 0.002, R, 1.43, z + 0.002));
  const tree = (x, yy, h) => { k.add('wood#6a4224', cyl(x, yy, z + 0.003, 0.0011, 0.0011, 0.008, { n: 8 })); k.add('matte#1c5a44', turned([[0, 0.005], [h * 0.12, 0.007], [h * 0.15, h * 0.3], [h * 0.115, h * 0.6], [h * 0.05, h * 0.88], [0, h]], [x, yy, z], 18, 0.0001)); };
  for (const m of [-1, 1]) for (const [u, yy, h] of [[0.232, 1.196, 0.052], [0.247, 1.165, 0.044], [0.209, 1.217, 0.046], [0.251, 1.214, 0.058], [0.25, 1.128, 0.036], [0.17, 1.222, 0.038]]) tree(X(m * u + (m > 0 ? 0.031 : 0.011)), yy, h);
  k.add(BRICK, box(L, y, z, R, y + 0.012, z + 0.05));
  for (let i = 0; i < 12; i++) { const x = L + 0.024 + (i * (R - L - 0.048)) / 11; k.add('matte#c4966a', turned([[0.0105, z], [0.0095, z + 0.052], [0.0108, z + 0.0535], [0.0108, z + 0.058]], [x, y + 0.002, 0], 20)); k.add(TURQ, turned([[0.0099, z + 0.041], [0.0098, z + 0.046]], [x, y + 0.002, 0], 20, 0.0001)); }
  for (let i = 0; i < 46; i++) { const x = L + 0.005 + (i * (R - L - 0.01)) / 45; k.add(IVORY, box(x - 0.0034, y - 0.0005, z + 0.05, x + 0.0034, y + 0.004, z + 0.0545)); }
  // Porte dorée, entre deux tours.
  for (const [u, w] of [[0.002, 0.034], [-0.17, 0.022], [0.17, 0.022]]) {
    const x = X(u), h = w * 1.05;
    k.add(LAPIS, box(x - w, y - 0.012, z, x + w, y + 0.004, z + h + w * 1.5));
    k.add(GOLD, tube([[x - w + 0.002, y - 0.0128, z], [x - w + 0.002, y - 0.0128, z + h + w * 1.42], [x + w - 0.002, y - 0.0128, z + h + w * 1.42], [x + w - 0.002, y - 0.0128, z]], 0.0013, { sides: 7 }));
    niche(k, x, y - 0.0128, z, w * 0.62, h * 0.72);
    for (let i = 0; i < 5; i++) k.add(i % 2 ? TURQ : IVORY, ball3(x + (i - 2) * w * 0.36, y - 0.0125, z + h + w * 1.16, w * 0.1, { sy: 0.4, n: 10 }));
  }
  for (const [u, yy, r, h, a, b] of [[0.075, 1.36, 0.036, 0.098, TURQ, TURQ], [-0.082, 1.362, 0.03, 0.09, LAPIS, TURQ], [0.2, 1.37, 0.026, 0.09, GOLD, GOLD], [-0.215, 1.372, 0.026, 0.09, TURQ, IVORY], [0.002, 1.392, 0.024, 0.116, IVORY, LAPIS], [0.142, 1.392, 0.019, 0.1, LAPIS, LAPIS], [-0.148, 1.392, 0.019, 0.104, IVORY, IVORY]]) {
    const x = X(u);
    k.add(BRICK, turned([[r * 1.12, z], [r * 1.12, h - 0.014], [r, h - 0.012], [r, h]], [x, yy, 0], 8));
    k.add(IVORY, turned([[r * 1.01, h - 0.008], [r * 1.01, h - 0.004]], [x, yy, 0], 32, 0.0002));
    bulb(k, x, yy, h, r, a, b, 20);
    for (const s of [-1, 0, 1]) niche(k, x + s * r * 0.62, yy - r * 1.12, h - 0.034, r * 0.17, 0.009);
  }
  minaret(k, X(-0.12), 1.345, z, 0.215, 0.0078); minaret(k, X(0.128), 1.34, z, 0.235, 0.0082); minaret(k, X(0.25), 1.35, z, 0.2, 0.007); minaret(k, X(-0.248), 1.35, z, 0.19, 0.007);
  k.add(GOLD, standing([[L, 0.284], [R, 0.284], [R, 0.292], [L, 0.292]], 1.427, 0.006, { bevel: 0.0008 }));
  // Cage du sablier : deux plateaux de noyer tourné, trois colonnettes.
  const g = GLASS;
  for (const h of [g.z, g.z + g.h - 0.004]) k.add(GARNET, turned([[0.0215, 0], [0.0225, 0.0012], [0.0225, 0.0028], [0.0205, 0.004]], [g.x, g.y, h], 36));
  for (let i = 0; i < 3; i++) { const a = 0.52 + (i * Math.PI * 2) / 3; k.add(GOLD, turned([[0.0014, 0.004], [0.0022, 0.02], [0.0012, 0.032], [0.0024, g.h / 2], [0.0012, g.h - 0.032], [0.0022, g.h - 0.02], [0.0014, g.h - 0.004]], [g.x + 0.0185 * Math.cos(a), g.y + 0.0185 * Math.sin(a), g.z], 12)); }
  void AXIS; void plate; void NIGHT;
}
