// Minuit à la foire : voyants, lampes et pièces fixes (roulotte, stand, tour, chapiteau, guirlandes).
import * as THREE from 'three';
import { ARCH, AXIS, LANE, LEFT, RIGHT, X } from '../../kit/cabinet.js';
import { arrow, bottomInserts, lamps, ringOf, rowOf, spot } from '../../kit/look.js';
import { ball3, box, cone3, cyl, hoop, plate, standing, striped, tube, turned } from '../../view/geo.js';
import { ccw, plainBumper } from '../../view/parts.js';
import { BUMPERS, CAPTIVE, DUCKS, FLOOR_DISC, TOWER, WHEEL, ZORA, build } from './plan.js';

export { build };
export const FLOOR = [0.17, 0.09, 0.17];
export const PRINT = [0.4, 0.2, 0.14];
export const FLIPPER = { cap: '#f4ead2', band: '#1c4fa8', hub: 'brass', spinner: '#a3202c' };
export const DOMES = [[1, 0.16, 0.2], [1, 0.6, 0.1], [0.3, 0.45, 1]];

const D = [FLOOR_DISC.x, FLOOR_DISC.y];
export const MISSIONS = [0xffd23c, 0xff5a3c, 0xff7ad0, 0x5fc8ff, 0xc08cff, 0x7dffb0];
export const INSERTS = [
  arrow('orbite-g', -0.2, 0.553, 0.034, 0.7, 0x4db4ff), arrow('russes', -0.143, 0.565, X(-0.185), 0.64, 0xff5a3c), arrow('passe', -0.098, 0.572, X(-0.125), 0.7, 0xffe58a),
  arrow('roue', -0.052, 0.574, WHEEL.x, WHEEL.y, 0xffb03a), arrow('zora', -0.006, 0.575, ZORA.x, ZORA.y, 0x7dffb0), arrow('canard', 0.044, 0.574, X(0.061), 0.71, 0xffffff),
  arrow('tour', 0.098, 0.57, X(0.1355), 0.63, 0xff5a3c), arrow('captif', 0.15, 0.562, CAPTIVE.x, CAPTIVE.y, 0xff7ad0), arrow('orbite-d', 0.2, 0.553, 0.5265, 0.7, 0x4db4ff),
  ...ringOf('mission', 6, D, 0.0745, 160, 20, MISSIONS, 0.0082),
  ...ringOf('nacelle', 3, D, 0.0745, 238, 302, 0xffb03a, 0.0074),
  spot('cap', D[0] + 0.078, D[1] - 0.006, 0x7dffb0), spot('extra', D[0] - 0.078, D[1] - 0.006, 0xff4a35), spot('frenesie', D[0] - 0.066, D[1] - 0.041, 0xff7ad0), spot('manege', D[0] + 0.066, D[1] - 0.041, 0x5fc8ff),
  ...rowOf('pomme', 3, [0.511, 0.527], [0.511, 0.4635], 0xff4060, 0.0062),
  ...rowOf('plomb', 5, [X(0.034), 0.652], [X(0.089), 0.652], 0xffe58a, 0.0046),
  ...bottomInserts(),
];

export const MOON = { x: X(-0.01), y: 1.405, z: 0.215, r: 0.046 };
export const CAROUSEL = { x: X(-0.165), y: 1.325, z: 0.036, r: 0.066 };
export const STRIKER = { x: X(0.215), y: 1.3, z0: 0.06, z1: 0.235 };
const TENT = { x: X(0.055), y: 1.335, r: 0.082 };

// Guirlandes : ampoules tendues le long des flancs et de l'arche.
const GARLAND = (() => {
  const out = [];
  for (let i = 0; i < 16; i++) { const a = Math.PI * (0.06 + (0.88 * i) / 15); out.push([ARCH.x + (ARCH.r + 0.011) * Math.cos(a), ARCH.y + (ARCH.r + 0.011) * Math.sin(a), 0.062 - 0.006 * Math.abs(Math.sin(i * 1.7))]); }
  return out;
})();
export const LAMPS = lamps({
  tint: [1, 0.58, 0.28],
  general: [
    [X(-0.234), 0.625], [X(-0.2), 0.88], [X(-0.04), 0.93], [X(-0.03), 1.12], [X(-0.19), 1.05], [X(0.05), 0.95], [X(0.05), 1.09], [X(0.19), 0.99], [X(0.2), 0.77], [X(0.1), 0.8], [0.543, 0.396], [X(0.234), 0.625],
    { at: [X(-0.03), 0.716, 0.05], color: [0.7, 1, 0.65], power: 0.0012, bare: true },
    { at: [X(0.06), 0.733, 0.046], color: [1, 0.75, 0.4], power: 0.0022, bare: true },
    ...GARLAND.filter((_, i) => i % 3 === 1).map(([x, y, z]) => ({ at: [x, y, z + 0.006], color: [1, 0.55, 0.22], power: 0.0045, bare: true })),
  ],
  bumpers: BUMPERS.map(([x, y], i) => ({ at: [x, y, 0.052], color: DOMES[i], power: 0.03 })),
  mood: [
    { at: [MOON.x, 1.36, 0.215], color: [0.72, 0.62, 1], power: 0.03 },
    { at: [WHEEL.x, WHEEL.y - 0.05, WHEEL.z], color: [1, 0.5, 0.75], power: 0.02 },
    { at: [TOWER.x, TOWER.y, 0.185], color: [0.45, 0.65, 1], power: 0.014 },
    { at: [CAROUSEL.x, CAROUSEL.y - 0.02, 0.09], color: [1, 0.6, 0.35], power: 0.012 },
    { at: [X(-0.23), 0.5, 0.06], color: [0.6, 0.3, 1], power: 0.006 }, { at: [0.543, 0.5, 0.06], color: [0.6, 0.3, 1], power: 0.006 },
  ],
});

const RED = 'paint#a91f22', CREAM = 'paint#efdfb8', BLUE = 'paint#1d3f86', GOLD = 'metal#e8a53c';
export const bumper = (k, at, i, z) => {
  plainBumper(k, at, i, z, { low: [RED, 'paint#c9731c', BLUE][i], high: CREAM });
  // Toit de manège : une couronne de fanions dorés autour du dôme.
  for (let j = 0; j < 10; j++) { const a = (j / 10) * Math.PI * 2; k.add(j % 2 ? GOLD : CREAM, ball3(at[0] + 0.0268 * Math.cos(a), at[1] + 0.0268 * Math.sin(a), 0.0465, 0.0027, { n: 10 })); }
  k.add('brass', turned([[0.004, 0.0655], [0.0042, 0.0675], [0.0018, 0.069], [0.0026, 0.0725], [0, 0.0755]], [...at, z], 16));
};

export function parts(k, table) {
  wheelLegs(k);
  caravan(k);
  stall(k);
  tower(k, table);
  coaster(k, table);
  backdrop(k);
  k.add('brass', turned([[FLOOR_DISC.r + 0.005, 0], [FLOOR_DISC.r + 0.0045, 0.0004], [FLOOR_DISC.r + 0.0006, 0.0005], [FLOOR_DISC.r + 0.0006, 0]], [...D, 0], 96));
}

function wheelLegs(k) {
  const { x, y, z } = WHEEL;
  for (const s of [-1, 1]) {
    const q = y + s * 0.0245;
    for (const u of [-0.029, 0.029]) {
      k.add(BLUE, tube([[x + u, q, 0.034], [x + u * 0.12, q, z - 0.004]], 0.0026, { sides: 10 }));
      k.add('brass', turned([[0.0046, 0], [0.0046, 0.003], [0.003, 0.0045]], [x + u, q, 0.033], 16));
    }
    for (const t of [0.3, 0.55]) k.add(BLUE, tube([[x - 0.029 * (1 - t * 0.88), q, 0.034 + (z - 0.038) * t], [x + 0.029 * (1 - t * 0.88), q, 0.034 + (z - 0.038) * t]], 0.0014, { sides: 8 }));
    k.add('brass', cyl(x, q, z, 0.0062, 0.0062, 0.006, { axis: 'y' }));
  }
}

/** Roulotte de Madame Zora : caisse sculptée, toit cintré, fenêtre éclairée et rideau. */
function caravan(k) {
  const [x0, x1, y0, y1] = [X(-0.0375), X(0.0145), 0.7035, 0.772], c = (x0 + x1) / 2, w = (x1 - x0) / 2;
  k.add('paint#2c6b4f', box(x0, y0, 0.031, x1, y1, 0.066));
  for (const x of [x0, x1]) k.add(GOLD, box(x - 0.0012, y0 - 0.0012, 0.031, x + 0.0012, y0 + 0.0012, 0.068));
  k.add(GOLD, box(x0, y0 - 0.0014, 0.031, x1, y0, 0.0335), box(x0, y0 - 0.0014, 0.0635, x1, y0, 0.0665));
  const roof = Array.from({ length: 17 }, (_, i) => { const a = Math.PI * (1 - i / 16); return [c + (w + 0.006) * Math.cos(a), 0.0665 + 0.0155 * Math.sin(a)]; });
  k.add(RED, standing(roof, y0 - 0.006, y1 - y0 + 0.012, { bevel: 0.0012 }));
  k.add('glow#ffd070', standing([[c - 0.013, 0.038], [c + 0.013, 0.038], [c + 0.013, 0.054], ...Array.from({ length: 7 }, (_, i) => [c + 0.013 * Math.cos((i * Math.PI) / 7), 0.054 + 0.007 * Math.sin((i * Math.PI) / 7)]), [c - 0.013, 0.054]], y0 - 0.0008, 0.0008, { bevel: 0 }));
  for (const s of [-1, 1]) k.add('matte#7a1f5c', standing([[c + s * 0.0135, 0.037], [c + s * 0.0135, 0.061], [c + s * 0.003, 0.061], [c + s * 0.0095, 0.047], [c + s * 0.009, 0.037]].sort(() => 0), y0 - 0.0018, 0.001, { bevel: 0.0002 }));
  k.add(GOLD, tube([[c - 0.0145, y0 - 0.002, 0.0365], [c + 0.0145, y0 - 0.002, 0.0365]], 0.0012), hoop(c, y0 - 0.0015, 0.054, 0.0143, 0.0009, 'y', { arc: Math.PI }));
  for (const y of [y0 + 0.016, y1 - 0.014]) k.add(GOLD, hoop(x1 + 0.001, y, 0.026, 0.0125, 0.0014, 'x'));
}

/** Stand de tir : comptoir, fond peint, auvent rayé. */
function stall(k) {
  const x0 = DUCKS.x0 - 0.011, x1 = DUCKS.x1 + 0.0125;
  k.add('matte#1b2f63', box(x0, 0.744, 0.0, x1, 0.748, 0.074));
  for (const x of [x0 + 0.002, x1 - 0.002]) k.add('brass', tube([[x, 0.727, 0.031], [x, 0.727, 0.062]], 0.0014));
  const n = 10, w = (x1 - x0 + 0.008) / n;
  for (let i = 0; i < n; i++) {
    const a = x0 - 0.004 + i * w, kind = i % 2 ? CREAM : RED;
    const prof = [[0.75, 0.084], [0.742, 0.082], [0.722, 0.066], [0.7185, 0.0615]];
    const pts = [...prof.map(([y, z]) => [y, z]), ...[...prof].reverse().map(([y, z]) => [y + 0.0006, z - 0.0014])];
    const s = new THREE.Shape(pts.map(([y, z]) => new THREE.Vector2(y, z)));
    k.add(kind, new THREE.ExtrudeGeometry(s, { depth: w - 0.0001, bevelEnabled: false }).rotateY(Math.PI / 2).translate(a - AXIS, 0, 0));
    k.add(kind, cyl(a + w / 2, 0.7188, 0.0615, w / 2 - 0.0002, w / 2 - 0.0002, 0.0012, { axis: 'y', n: 16 }));
  }
  // Lots accrochés au fond.
  for (let i = 0; i < 6; i++) k.add(['paint#e8a02c', 'paint#c93b6a', 'paint#3b8fc9'][i % 3], ball3(x0 + 0.012 + i * 0.014, 0.741, 0.052 + 0.006 * (i % 2), 0.0042, { n: 14 }));
}

/** Toboggan : une tour rayée, sa galerie, son toit pointu ; la bille tourne autour. */
function tower(k) {
  const { x, y } = TOWER, r = (z) => 0.0235 - 0.03 * z;
  for (let i = 0; i < 7; i++) k.add(i % 2 ? CREAM : RED, turned([[r(i * 0.0225), i * 0.0225], [r((i + 1) * 0.0225), (i + 1) * 0.0225]], [x, y, 0.0], 44));
  k.add('brass', turned([[0.02, 0.157], [0.026, 0.159], [0.026, 0.162], [0.018, 0.163]], [x, y, 0], 40));
  for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; k.add('brass', tube([[x + 0.017 * Math.cos(a), y + 0.017 * Math.sin(a), 0.162], [x + 0.017 * Math.cos(a), y + 0.017 * Math.sin(a), 0.185]], 0.0012, { sides: 7 })); }
  k.add('glow#ffd890:3', turned([[0.011, 0.163], [0.0125, 0.172], [0.011, 0.183]], [x, y, 0], 24));
  striped(k, [BLUE, CREAM], [[0.0335, 0.1835], [0.031, 0.1865], [0.018, 0.203], [0.006, 0.226], [0, 0.236]], [x, y, 0], 12);
  k.add('brass', turned([[0.0335, 0.1825], [0.0343, 0.1838], [0.0335, 0.185]], [x, y, 0], 40), ball3(x, y, 0.2375, 0.0032, { n: 14 }), tube([[x, y, 0.237], [x, y, 0.262]], 0.0007, { sides: 6 }));
  k.add(RED, standing([[x, 0.262], [x + 0.02, 0.2555], [x, 0.249]], y, 0.0007, { bevel: 0 }));
}

/** Charpente du grand huit : des chevalets de bois posés sur les parois. */
function coaster(k, table) {
  const t = table.ramps.russes, W = 'wood#8a4a22';
  for (const q of [0.4, 0.47, 0.54, 0.61]) {
    const i = Math.round(q * (t.n - 1)), [x, y, z] = t.point(i), s = [t.s[3 * i], t.s[3 * i + 1]];
    k.add(W, tube([[x - s[0] * 0.02, y - s[1] * 0.02, z - 0.006], [x + s[0] * 0.02, y + s[1] * 0.02, z - 0.006]], 0.0022, { sides: 6 }));
  }
  for (const y of [0.99, 1.045, 1.1]) {
    k.add(W, box(X(0.022) - 0.0022, y - 0.0022, 0.034, X(0.022) + 0.0022, y + 0.0022, 0.112));
    if (y < 1.1) k.add(W, tube([[X(0.022), y, 0.04], [X(0.022), y + 0.055, 0.1]], 0.0014, { sides: 6 }), tube([[X(0.022), y, 0.1], [X(0.022), y + 0.055, 0.04]], 0.0014, { sides: 6 }), tube([[X(0.022), y, 0.106], [X(0.022), y + 0.055, 0.106]], 0.0017, { sides: 6 }));
  }
}

/** Fond : la nuit, la lune, le grand chapiteau, la mailloche ; et les guirlandes. */
function backdrop(k) {
  const night = [[LEFT + 0.002, 0.036], [LANE.right - 0.002, 0.036], [LANE.right - 0.002, 0.285], [LEFT + 0.002, 0.285]];
  k.add('matte#141338', standing(night, 1.425, 0.004, { bevel: 0 }));
  let s = 11;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 46; i++) k.add('glow#dfe8ff:3', ball3(LEFT + 0.02 + 0.54 * rnd(), 1.424, 0.12 + 0.155 * rnd(), 0.0007 + 0.0012 * rnd(), { n: 6, sy: 0.4 }));
  k.add('glow#a8894e:3', cyl(MOON.x, MOON.y, MOON.z, MOON.r, MOON.r, 0.006, { axis: 'y', n: 48 }));
  // Le sourire de la lune.
  k.add('paint#8a5a22', hoop(MOON.x, MOON.y - 0.0042, MOON.z - 0.004, 0.024, 0.0013, 'y', { arc: Math.PI * 0.7 }).translate(0, 0, 0), ball3(MOON.x - 0.014, MOON.y - 0.004, MOON.z + 0.012, 0.0036, { n: 12 }), ball3(MOON.x + 0.014, MOON.y - 0.004, MOON.z + 0.012, 0.0036, { n: 12 }));
  // Silhouettes de tentes, au loin.
  for (const [u, w, h, c] of [[-0.24, 0.06, 0.1, '#2a2a66'], [-0.09, 0.05, 0.085, '#33306e'], [0.15, 0.055, 0.105, '#2a2a66'], [0.27, 0.05, 0.09, '#33306e']]) k.add(`matte${c}`, standing([[X(u) - w, 0.036], [X(u) + w, 0.036], [X(u) + w * 0.8, h * 0.72], [X(u) + w * 0.2, h * 0.95], [X(u), h * 1.25], [X(u) - w * 0.2, h * 0.95], [X(u) - w * 0.8, h * 0.72]], 1.408, 0.004));
  // Grand chapiteau.
  const { x, y, r } = TENT;
  striped(k, [RED, CREAM], [[r * 0.96, 0.036], [r, 0.088]], [x, y, 0], 24);
  striped(k, [RED, CREAM], [[r * 1.06, 0.087], [r * 0.98, 0.094], [r * 0.5, 0.122], [r * 0.18, 0.158], [0.002, 0.182]], [x, y, 0], 24);
  k.add(GOLD, turned([[r * 1.05, 0.0845], [r * 1.075, 0.087], [r * 1.05, 0.0895]], [x, y, 0], 64), ball3(x, y, 0.184, 0.004), tube([[x, y, 0.184], [x, y, 0.214]], 0.0009, { sides: 6 }));
  k.add(BLUE, standing([[x, 0.214], [x + 0.03, 0.206], [x, 0.198]], y, 0.0008, { bevel: 0 }));
  k.add('matte#20060a', standing([[x - 0.02, 0.036], [x + 0.02, 0.036], [x + 0.012, 0.07], [x, 0.08], [x - 0.012, 0.07]], y - r - 0.0015, 0.003, { bevel: 0 }));
  for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; k.add('glow#ffc868', ball3(x + r * 1.08 * Math.cos(a), y + r * 1.08 * Math.sin(a), 0.0835, 0.0026, { n: 9 })); }
  // Mât de la mailloche.
  const S = STRIKER;
  k.add('wood#7a2f1c', box(S.x - 0.017, S.y, 0.036, S.x + 0.017, S.y + 0.008, S.z1 + 0.012), box(S.x - 0.026, S.y - 0.012, 0.036, S.x + 0.026, S.y + 0.02, 0.052));
  k.add(GOLD, box(S.x - 0.0185, S.y - 0.001, 0.052, S.x - 0.0165, S.y + 0.009, S.z1 + 0.012), box(S.x + 0.0165, S.y - 0.001, 0.052, S.x + 0.0185, S.y + 0.009, S.z1 + 0.012));
  // Guirlandes.
  k.add('matte#101010', tube(GARLAND.map(([a, b, c]) => [a, b, c + 0.004]), 0.0008, { sides: 5 }));
  GARLAND.forEach(([a, b, c], i) => { k.add('brass', turned([[0.0016, 0.0], [0.0022, 0.001], [0.0022, 0.005], [0.001, 0.006]], [a, b, c], 10)); k.add(['glow#ffb648', 'glow#ff5a48', 'glow#6ab4ff', 'glow#7dff9a'][i % 4], ball3(a, b, c - 0.003, 0.0042, { n: 12, sz: 1.2 })); if (i % 3 === 1) k.add('steel', tube([[a, b, 0.036], [a, b, c + 0.004]], 0.0012, { sides: 7 })); });
}
void cone3; void plate; void ccw; void RIGHT;
