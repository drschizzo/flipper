// Le Grand Automate : voyants, lampes et pièces fixes (étage, portique du balancier, automate, verrière).
import * as THREE from 'three';
import { AXIS, LANE, LEFT, X } from '../../kit/cabinet.js';
import { arrow, bottomInserts, lamps, ringOf, rowOf, spot } from '../../kit/look.js';
import { at3, ball3, box, cyl, gearOutline, hoop, plate, standing, tube, turned } from '../../view/geo.js';
import { ccw } from '../../view/parts.js';
import { BUMPERS, CAPTIVE, CLOCK, DECK, GEAR, HEART, PENDULUM, build } from './plan.js';

export { build };
export const FLOOR = [0.2, 0.2, 0.14];
export const PRINT = [0.3, 0.27, 0.16];
export const FLIPPER = { cap: '#efe6cf', band: '#0d5a46', hub: 'brass', spinner: '#0d5a46' };
export const DOMES = [[1, 0.62, 0.18], [0.25, 1, 0.55], [1, 0.62, 0.18]];
const C = [CLOCK.x, CLOCK.y];
const MISSIONS = [0xff5a3c, 0x5fc8ff, 0xffe58a, 0xffb03a, 0xc08cff, 0x7dffb0];
export const INSERTS = [
  arrow('orbite-g', -0.2, 0.553, 0.034, 0.7, 0x4db4ff), arrow('cible-g', -0.151, 0.561, X(-0.19), 0.64, 0xffffff), arrow('escalier', -0.107, 0.567, X(-0.1355), 0.63, 0xffb03a),
  arrow('goupille', -0.056, 0.572, X(-0.092), 0.78, 0xffe58a), arrow('coeur', 0, 0.576, AXIS, 0.75, 0xff2a45), arrow('passe', 0.052, 0.572, X(0.08), 0.72, 0xffe58a),
  arrow('chaine', 0.107, 0.567, X(0.1355), 0.63, 0xffb03a), arrow('captif', 0.151, 0.561, CAPTIVE.x, CAPTIVE.y, 0xff7ad0), arrow('orbite-d', 0.2, 0.553, 0.5265, 0.7, 0x4db4ff),
  ...ringOf('heure', 12, C, 0.0705, 60, -270, 0xffd070, 0.0062),
  ...ringOf('mission', 6, C, 0.0985, 148, 32, MISSIONS, 0.0082),
  spot('cap', X(-0.098), 0.388, 0x7dffb0), spot('extra', X(0.098), 0.388, 0xff4a35), spot('huile', X(-0.096), 0.361, 0xffb03a), spot('blocage', X(0.096), 0.361, 0x5fc8ff),
  ...rowOf('rouage', 4, [0.0465, 0.4585], [0.0465, 0.5315], 0xffb03a, 0.006),
  ...rowOf('cloche', 3, [X(-0.028), 0.612], [X(0.028), 0.612], 0xffe58a, 0.0058),
  ...bottomInserts(),
];
export const LAMPS = lamps({
  tint: [1, 0.66, 0.34],
  general: [
    [X(-0.234), 0.625], [X(-0.03), 1.12], [X(0.055), 0.86], [X(0.2), 0.94], [X(0.06), 1.09], [X(0.19), 0.77], [X(0.193), 1.03], [0.543, 0.396], [X(-0.128), 0.785], [X(-0.057), 0.785], [X(0.234), 0.625],
    ...[[-0.195, 1.02], [-0.052, 1.022], [-0.052, 0.87]].map(([u, y]) => ({ at: [X(u), y, DECK.z + 0.024], power: 0.0022 })),
  ],
  bumpers: BUMPERS.map(([x, y], i) => ({ at: [x, y, 0.052], color: DOMES[i], power: 0.03 })),
  mood: [
    { at: [AXIS, 0.815, 0.05], color: [1, 0.1, 0.16], power: 0.006 },
    { at: [X(-0.16), 1.37, 0.17], color: [1, 0.72, 0.36], power: 0.02 }, { at: [X(0.18), 1.37, 0.17], color: [1, 0.72, 0.36], power: 0.02 },
    { at: [X(0.02), 1.22, 0.24], color: [0.5, 0.95, 0.8], power: 0.014 },
    { at: [X(-0.11), 0.93, 0.16], color: [1, 0.75, 0.4], power: 0.008 },
  ],
});
export const FIGURE = { x: X(0.02), y: 1.315, z: 0.036 };
const GREEN = 'paint#0d4a3a', IVORY = 'paint#efe6cf', OAK = 'wood#6a3218', GOLD = 'brass';

/** Bouées : barillets de laiton crantés. */
export const bumper = (k, [x, y], i, z) => {
  k.add('steel', turned([[0.031, 0], [0.031, 0.0012], [0.027, 0.0026], [0.019, 0.0032]], [x, y, z], 40));
  k.add(i === 1 ? GREEN : 'paint#7c1f1c', turned([[0.0185, 0.003], [0.0205, 0.008], [0.0205, 0.03], [0.021, 0.037]], [x, y, z], 40));
  k.add(GOLD, turned([[0.0212, 0.0155], [0.0217, 0.0165], [0.0217, 0.0195], [0.0212, 0.0205]], [x, y, z], 40), plate(gearOutline(x, y, 0.0305, 24, 0.0035), 0.038, 0.0055, { bevel: 0.0005 }), turned([[0.027, 0.0436], [0.0262, 0.0452], [0.0234, 0.0456]], [x, y, z], 40));
  for (let j = 0; j < 8; j++) { const a = (j * Math.PI) / 4; k.add('steel', turned([[0.0014, 0], [0.0012, 0.0007], [0, 0.001]], [x + 0.0252 * Math.cos(a), y + 0.0252 * Math.sin(a), 0.0448], 8)); }
};

export function parts(k) {
  floorUp(k);
  gantry(k);
  alcove(k);
  figure(k);
  palace(k);
  k.add('steel', plate(gearOutline(GEAR.x, GEAR.y, GEAR.r + 0.0095, 30, 0.003), 0, 0.0006, { bevel: 0.0001, holes: [{ ...GEAR, r: GEAR.r + 0.0008 }], curve: 40 }));
  k.add(GOLD, turned([[CLOCK.r + 0.004, 0], [CLOCK.r + 0.0035, 0.0004], [CLOCK.r, 0.0005], [CLOCK.r, 0]], [...C, 0], 90));
}

/** Étage : un plancher illustré dans son cadre de laiton, sur colonnes cannelées. */
function floorUp(k) {
  const { x1, y0, y1, z } = DECK, L = X(-0.1675);
  const o = [[L, y0], [x1, y0], [x1, y1], [X(-0.212), y1], [X(-0.212), 0.968], [L, 0.958]];
  k.add('printed', plate(ccw(o), z - 0.0045, 0.0045, { bevel: 0.0003 }));
  k.add(GOLD, tube([[L, y0 - 0.001, z - 0.0025], [x1 + 0.001, y0 - 0.001, z - 0.0025], [x1 + 0.001, y1, z - 0.0025]], 0.0028, { sides: 12 }));
  for (const [x, y, b] of [[X(-0.046), 0.812, 0.036], [X(-0.141), 0.812, 0.036], [X(-0.052), 1.03, 0], [X(-0.195), 1.02, 0]]) {
    k.add('steel', turned([[0.0044, b], [0.0044, b + 0.003], [0.0031, b + 0.0045], [0.0031, z - 0.012], [0.0046, z - 0.0085], [0.0052, z - 0.0045]], [x, y, 0], 20));
  }
  // Frise ajourée sous le bord.
  for (let i = 0; i < 9; i++) k.add(GOLD, hoop(L + 0.008 + i * ((x1 - L - 0.016) / 8), y0 - 0.0008, z - 0.0115, 0.0058, 0.0009, 'y', { arc: Math.PI, sides: 6, n: 16 }).rotateZ(0));
  k.add('steel', tube([[L, 0.955, z + 0.031], [L, 0.955, z]], 0.0017));
}

/** Portique du balancier, au-dessus du couloir du cœur. */
function gantry(k) {
  const { x, y, top } = PENDULUM, h = 0.048;
  for (const s of [-1, 1]) {
    k.add(GREEN, tube([[x + s * h, y, 0.034], [x + s * h, y, top - 0.03], [x + s * h * 0.78, y, top - 0.006], [x + s * h * 0.35, y, top + 0.008], [x, y, top + 0.011]], 0.0032, { step: 0.006, sides: 10 }));
    k.add(GOLD, turned([[0.0058, 0.0335], [0.0058, 0.037], [0.0042, 0.0395]], [x + s * h, y, 0], 20), ball3(x + s * h * 0.78, y, top - 0.006, 0.0045, { n: 14 }));
    k.add(GOLD, hoop(x + s * 0.029, y, top - 0.018, 0.0105, 0.0011, 'y'), hoop(x + s * 0.0425, y, top - 0.044, 0.0052, 0.001, 'y'));
  }
  k.add(GOLD, turned([[0.0075, top + 0.01], [0.0085, top + 0.013], [0.0045, top + 0.019], [0.0025, top + 0.027], [0, top + 0.03]], [x, y, 0], 24), cyl(x, y, top, 0.0035, 0.0035, 0.012, { axis: 'y', n: 18 }));
}

/** Niche du cœur : chambranle d'acajou, tuyaux et manomètre. */
function alcove(k) {
  const { x, y } = HEART, b = y + 0.044;
  k.add(OAK, box(x - 0.05, b, 0, x + 0.05, b + 0.012, 0.075));
  k.add(GOLD, hoop(x, b - 0.001, 0.045, 0.0235, 0.0028, 'y', { n: 48 }), box(x - 0.05, b - 0.0015, 0.072, x + 0.05, b, 0.0755));
  for (const s of [-1, 1]) k.add('copper', tube([[x + s * 0.0235, b, 0.05], [x + s * 0.036, b - 0.004, 0.055], [x + s * 0.0405, b - 0.002, 0.066], [x + s * 0.0405, b + 0.006, 0.085], [x + s * 0.03, b + 0.02, 0.09], [x + s * 0.03, b + 0.04, 0.05], [x + s * 0.03, b + 0.045, 0.0]], 0.0036, { step: 0.004, sides: 10 }));
}

/** L'automate : un écrivain de cire à son pupitre. Tête, bras et chapeau sont mobiles. */
function figure(k) {
  const { x, y, z } = FIGURE;
  // Pupitre.
  k.add(OAK, box(x - 0.085, y - 0.052, z, x + 0.085, y + 0.02, z + 0.05), box(x - 0.092, y - 0.06, z + 0.05, x + 0.092, y + 0.024, z + 0.056));
  for (const u of [-0.056, 0, 0.056]) { k.add('wood#8a4a22', box(x + u - 0.024, y - 0.0532, z + 0.008, x + u + 0.024, y - 0.052, z + 0.044)); k.add(GOLD, ball3(x + u, y - 0.0555, z + 0.026, 0.0031, { n: 12 })); }
  k.add(IVORY, box(x - 0.034, y - 0.05, z + 0.056, x + 0.02, y - 0.012, z + 0.0567));
  k.add('steel', turned([[0.0075, 0.056], [0.0085, 0.06], [0.0085, 0.067], [0.0045, 0.0705], [0.005, 0.0735]], [x + 0.058, y - 0.034, z], 24));
  // Buste : redingote, gilet, jabot.
  const coat = turned([[0.036, 0.05], [0.0375, 0.075], [0.04, 0.1], [0.0395, 0.115], [0.03, 0.128], [0.014, 0.134], [0.0105, 0.138]], null, 40).scale(1.12, 1, 0.68);
  k.add(GREEN, at3(coat, x, y, z));
  k.add('paint#8c1f22', at3(new THREE.SphereGeometry(0.03, 24, 18).scale(0.62, 1.25, 0.5), x, y - 0.0165, z + 0.092));
  for (let i = 0; i < 4; i++) k.add(GOLD, ball3(x, y - 0.0318 + 0.0004 * i * i, z + 0.072 + i * 0.012, 0.0021, { n: 10 }));
  k.add(IVORY, at3(new THREE.SphereGeometry(0.011, 18, 14).scale(1, 1.1, 0.7), x, y - 0.0195, z + 0.127));
  for (const s of [-1, 1]) k.add(GREEN, ball3(x + s * 0.0405, y, z + 0.114, 0.0135, { n: 20 }), standing([[x + s * 0.006, z + 0.131], [x + s * 0.021, z + 0.126], [x + s * 0.0145, z + 0.085], [x + s * 0.011, z + 0.092]], y - 0.0288, 0.003, { bevel: 0.0006 }));
  // Bras gauche, posé sur le pupitre.
  k.add(GREEN, tube([[x - 0.0415, y, z + 0.114], [x - 0.054, y - 0.008, z + 0.086], [x - 0.047, y - 0.03, z + 0.064], [x - 0.028, y - 0.04, z + 0.0625]], (t) => 0.0105 - 0.003 * t, { step: 0.004, sides: 14 }));
  k.add(IVORY, ball3(x - 0.0225, y - 0.0415, z + 0.0615, 0.0066, { sx: 1.3, sz: 0.7, n: 18 }), tube([[x - 0.0305, y - 0.0385, z + 0.0625], [x - 0.0265, y - 0.0405, z + 0.0622]], 0.0088, { sides: 14 }));
}

/** Palais : verrière en rosace, colonnes de fonte, et le bâti des grands rouages. */
function palace(k) {
  k.add('paint#123d33', standing([[LEFT + 0.002, 0.036], [LANE.right - 0.002, 0.036], [LANE.right - 0.002, 0.292], [LEFT + 0.002, 0.292]], 1.432, 0.004, { bevel: 0 }));
  const cx = FIGURE.x, cz = 0.196, R = 0.088;
  const petals = (n, r0, r1, kind, off = 0) => { for (let i = 0; i < n; i++) { const a0 = ((i + 0.06 + off) / n) * Math.PI * 2, a1 = ((i + 0.94 + off) / n) * Math.PI * 2, pts = []; for (let j = 0; j <= 6; j++) pts.push([cx + r1 * Math.cos(a0 + ((a1 - a0) * j) / 6), cz + r1 * Math.sin(a0 + ((a1 - a0) * j) / 6)]); for (let j = 6; j >= 0; j--) pts.push([cx + r0 * Math.cos(a0 + ((a1 - a0) * j) / 6), cz + r0 * Math.sin(a0 + ((a1 - a0) * j) / 6)]); k.add(kind[i % kind.length], standing(pts, 1.4285, 0.002, { bevel: 0 })); } };
  petals(24, 0.064, R - 0.002, ['glow#5e5026:3', 'glow#2f5a44:3']);
  petals(12, 0.036, 0.061, ['glow#6e5426:3', 'glow#5e5026:3']);
  petals(8, 0.008, 0.033, ['glow#7a3a22:3', 'glow#6e5426:3']);
  for (const r of [R, 0.0625, 0.0345]) k.add(GOLD, hoop(cx, 1.4275, cz, r, 0.0017, 'y', { n: 80 }));
  for (const u of [-0.262, -0.1, 0.14, 0.302]) {
    k.add('metal#7a8a7c', turned([[0.0125, 0.036], [0.0125, 0.046], [0.0075, 0.052], [0.0068, 0.24], [0.011, 0.252], [0.013, 0.262], [0.013, 0.27]], [X(u), 1.405, 0], 24));
    k.add(GOLD, hoop(X(u), 1.405, 0.056, 0.0078, 0.0012, 'z'), hoop(X(u), 1.405, 0.238, 0.0078, 0.0012, 'z'));
  }
}
void ccw;
