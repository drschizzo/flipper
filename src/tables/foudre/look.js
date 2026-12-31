// La Créature : voyants, lampes et pièces fixes (bobines, portique, levier, crypte, baies en ruine, pile, bocaux).
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { ARCH, AXIS, LANE, LEFT, X } from '../../kit/cabinet.js';
import { arrow, bottomInserts, lamps, ringOf, rowOf, spot } from '../../kit/look.js';
import { ball3, box, hoop, plate, roughen, standing, tube, turned, unindexed } from '../../view/geo.js';
import { BED, COILS, CRYPT, HEARTJAR, JARS, LEVER, ORB, RAMPS, build } from './plan.js';

export { build };
export const FLOOR = [0.2, 0.2, 0.3];
export const PRINT = [0.24, 0.22, 0.34];
export const FLIPPER = { cap: '#e9e2d0', band: '#5b2f86', hub: 'brass', spinner: '#4a2a6e' };
export const DOMES = [[0.25, 1, 0.42], [0.25, 1, 0.42], [0.45, 1, 0.25]];

const D = [ORB.x, ORB.y];
export const MISSIONS = [0x9fb0ff, 0xff7a5c, 0xffe07a, 0xff8ad8, 0x8fe6ff, 0xff9a30];
export const INSERTS = [
  arrow('orbite-g', -0.205, 0.553, 0.034, 0.7, 0x9fb0ff), arrow('labo', -0.157, 0.566, X(-0.175), 0.7, 0x6dff8a), arrow('jacob', -0.102, 0.574, RAMPS.jacob[0][0], 0.64, 0xc58cff),
  arrow('table', 0, 0.574, BED.x, BED.y, 0xffffff, 0.0135), arrow('paratonnerre', 0.102, 0.574, RAMPS.paratonnerre[0][0], 0.64, 0x5fb4ff),
  arrow('crypte', 0.196, 0.56, CRYPT.x, CRYPT.y, 0xffc23c), arrow('captif', 0.152, 0.566, HEARTJAR.x, HEARTJAR.y, 0xff4a5c), arrow('orbite-d', 0.236, 0.545, 0.526, 0.7, 0x9fb0ff),
  spot('orage', X(-0.047), 0.548, 0xe8e0ff, 0.0085), spot('aimant', X(0.047), 0.548, 0x9fd8ff, 0.0085), spot('pouls', X(0.158), 0.5265, 0xff2f4a, 0.0085),
  ...ringOf('mission', 6, D, 0.0745, 150, 30, MISSIONS, 0.0082),
  ...ringOf('bobine-g', 3, D, 0.0745, 246, 204, 0xb98cff, 0.0074), ...ringOf('bobine-d', 3, D, 0.0745, 294, 336, 0x5fb4ff, 0.0074),
  spot('cap', D[0] + 0.0745, D[1], 0xffc23c), spot('extra', D[0] - 0.0745, D[1], 0xff4a35),
  ...rowOf('organe', 3, [0.0475, 0.4617], [0.0475, 0.5277], 0xff9a6a, 0.0062),
  ...bottomInserts(0xc9b8ff, 0xffc060),
];

export const GANTRY = { half: 0.0525, y0: 0.752, y1: 0.8745, z: 0.262 };
export const PILE = { x: X(-0.213), y: 1.292 };
export const WHEEL = { x: X(-0.118), y: 1.318, z: 0.108, r: 0.05 };
export const BRIDE = { x: X(0.2), y: 1.315 };
export const KITE = { x: X(0.075), y: 1.352, z: 0.232 };
const VIO = [0.62, 0.42, 1], GRN = [0.3, 1, 0.42];
export const LAMPS = lamps({
  tint: [1, 0.74, 0.46], cold: [0.42, 0.52, 1],
  general: [
    [X(-0.146), 0.68], [X(-0.146), 0.79], [X(0.234), 0.7], [0.543, 0.396], [X(-0.234), 0.63], [X(-0.2), 1.05], [X(0.2), 1.05],
    { at: [X(-0.1), 1.12, 0.05], color: [1, 0.74, 0.46], power: 0.004, bare: true }, { at: [X(0.1), 0.93, 0.07], color: [1, 0.74, 0.46], power: 0.003, bare: true }, { at: [X(-0.1), 0.93, 0.07], color: [1, 0.74, 0.46], power: 0.003, bare: true },
    { at: [BED.x, 0.74, 0.245], color: [1, 0.86, 0.66], power: 0.012, bare: true },
    { at: [X(-0.05), 0.55, 0.26], color: [1, 0.8, 0.6], power: 0.012, bare: true }, { at: [X(0.05), 0.55, 0.26], color: [1, 0.8, 0.6], power: 0.012, bare: true },
    { at: [PILE.x + 0.03, 1.22, 0.16], color: [1, 0.72, 0.42], power: 0.014, bare: true }, { at: [BRIDE.x - 0.04, 1.22, 0.16], color: [1, 0.72, 0.42], power: 0.014, bare: true },
  ],
  bumpers: JARS.flatMap(([x, y]) => [0.5, 2.6, 4.7].map((a) => ({ at: [x + 0.034 * Math.cos(a), y + 0.034 * Math.sin(a), 0.036], color: GRN, power: 0.007 }))),
  mood: [
    ...COILS.map((c) => ({ at: [c.x, c.y - 0.05, c.top + 0.01], color: VIO, power: 0.05 })),
    { at: [BED.x, 1.33, 0.25], color: [0.5, 0.56, 1], power: 0.09 }, { at: [BED.x, 0.8, 0.27], color: [0.7, 0.68, 1], power: 0.03 },
    { at: [CRYPT.x, 0.742, 0.05], color: GRN, power: 0.0035 }, { at: [BED.x, 0.6, 0.07], color: VIO, power: 0.006 },
    { at: [X(-0.23), 0.5, 0.06], color: VIO, power: 0.007 }, { at: [0.543, 0.5, 0.06], color: VIO, power: 0.007 },
  ],
});

const STONE = 'stone#6a6878', PALE = 'stone#8b8794', IRON = 'metal#3a3d46', CU = 'metal#c4713c', CHINA = 'paint#ece4d2', MOSS = 'matte#4d5f3a';
/** Pierre taillée : on froisse, puis on recoud les sommets. */
export const craggy = (g, amount, scale, seed) => {
  const r = roughen(g, amount, scale, seed);
  r.deleteAttribute('normal'); r.deleteAttribute('uv');
  const m = mergeVertices(r, 2e-5);
  m.computeVertexNormals();
  m.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(m.attributes.position.count * 2), 2));
  return m;
};
/** Mur debout, face au joueur, percé de baies : contours en [x, z]. */
const wall = (outline, y, t, bays, bevel = 0.001) => {
  const s = new THREE.Shape(outline.map(([x, z]) => new THREE.Vector2(x - AXIS, z)));
  for (const b of bays) s.holes.push(new THREE.Path([...b].reverse().map(([x, z]) => new THREE.Vector2(x - AXIS, z))));
  return unindexed(new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 2 }).translate(0, 0, -y - t));
};
/** Isolateur : des jupes de porcelaine empilées. */
const insulator = (x, y, z, h, r, n = 4) => turned([[r * 0.7, 0], ...Array.from({ length: n }, (_, i) => { const a = (h * i) / n, b = h / n; return [[r, a + b * 0.15], [r * 0.97, a + b * 0.4], [r * 0.52, a + b * 0.62], [r * 0.52, a + b * 0.98]]; }).flat(), [0, h]], [x, y, z], 30);

/** Bouées : des bocaux d'anatomie, socle de cuivre. */
export const bumper = (k, [x, y], i, z) => {
  k.add(CU, turned([[0.031, 0], [0.031, 0.0012], [0.027, 0.0026], [0.0205, 0.0034], [0.0205, 0.007], [0.0188, 0.0082]], [x, y, z], 44));
  k.add(['glow#4dff7a:2', 'glow#4dff7a:2', 'glow#9dff55:2'][i], turned([[0.0168, 0.0082], [0.0168, 0.0086], [0, 0.0086]], [x, y, z], 32));
  k.add('clear', turned([[0.0188, 0.0082], [0.0192, 0.012], [0.0192, 0.036], [0.0205, 0.0395], [0.0232, 0.0425]], [x, y, z], 48));
  k.add('brass', turned([[0.0232, 0.0415], [0.0246, 0.042], [0.0246, 0.0438], [0.0232, 0.0445]], [x, y, z], 48));
};

export function parts(k) {
  coils(k);
  gantry(k);
  knife(k);
  crypt(k);
  roof(k);
  ruins(k);
  pile(k);
  k.add(CU, turned([[ORB.r + 0.0058, 0], [ORB.r + 0.0052, 0.0006], [ORB.r + 0.0008, 0.0006], [ORB.r + 0.0008, 0]], [...D, 0], 96));
}

/** Les deux grandes bobines : tambour, primaire de cuivre, colonne enroulée, tore. */
function coils(k) {
  for (const { x, y, top } of COILS) {
    k.add('wood#5a3826', turned([[0.0296, 0], [0.0296, 0.012], [0.0275, 0.0145], [0.0275, 0.029], [0.0296, 0.0315], [0.0296, 0.0365], [0.0265, 0.039], [0, 0.039]], [x, y, 0], 56));
    k.add('brass', hoop(x, y, 0.0045, 0.0298, 0.0011, 'z', { n: 56 }), hoop(x, y, 0.034, 0.0298, 0.0011, 'z', { n: 56 }));
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; k.add('brass', ball3(x + 0.0278 * Math.cos(a), y + 0.0278 * Math.sin(a), 0.0218, 0.0017, { n: 9 })); }
    // Primaire : une spirale de tube, sur quatre isolateurs.
    const coil = Array.from({ length: 241 }, (_, i) => { const a = i * 0.13, u = i / 240, r = 0.0196 + 0.0065 * u; return [x + r * Math.cos(a), y + r * Math.sin(a), 0.045 + 0.021 * u]; });
    k.add(CU, tube(coil, 0.0016, { sides: 9, step: 0.003 }));
    for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2 + 0.4; k.add(CHINA, insulator(x + 0.0238 * Math.cos(a), y + 0.0238 * Math.sin(a), 0.039, 0.012, 0.0032, 2)); }
    // Secondaire : fil fin, spire à spire.
    const turns = [];
    for (let i = 0; i < 46; i++) { const h = 0.045 + (i * (top - 0.028 - 0.045)) / 46, s = (top - 0.028 - 0.045) / 46; turns.push([0.0114, h], [0.0121, h + s * 0.5]); }
    k.add(CU, turned([[0.0114, 0.039], ...turns, [0.0114, top - 0.028]], [x, y, 0], 30));
    k.add(CHINA, turned([[0.0145, top - 0.028], [0.0155, top - 0.026], [0.0145, top - 0.024], [0.0085, top - 0.022], [0.0085, top - 0.017]], [x, y, 0], 40));
    k.add(CU, turned([[0.0125, top - 0.017], [0.031, top - 0.0155], [0.031, top - 0.0135], [0.0125, top - 0.012]], [x, y, 0], 56), hoop(x, y, top - 0.0065, 0.0265, 0.0092, 'z', { n: 72, sides: 24 }));
    k.add('brass', turned([[0.0175, top - 0.0095], [0.0175, top - 0.0035], [0.008, top + 0.0015], [0.0046, top + 0.004], [0.0032, top + 0.0095], [0, top + 0.0105]], [x, y, 0], 40));
  }
}

/** Le portique : quatre piliers de fonte, deux ogives, un treuil et le paratonnerre. */
function gantry(k) {
  const { half: w, y0, y1, z } = GANTRY, c = BED.x;
  for (const s of [-1, 1]) for (const y of [y0, y1]) {
    const x = c + s * w;
    k.add(PALE, turned([[0.0068, 0], [0.0068, 0.008], [0.0052, 0.011], [0.0052, 0.028], [0.0066, 0.031], [0.0066, 0.0345], [0, 0.0345]], [x, y, 0], 22));
    k.add(IRON, turned([[0.0042, 0.034], [0.0036, 0.042], [0.003, 0.05], [0.0028, z - 0.05], [0.0044, z - 0.046], [0.0044, z - 0.04], [0.0028, z - 0.036], [0.0028, z + 0.008], [0.0042, z + 0.01], [0.0022, z + 0.015], [0, z + 0.024]], [x, y, 0], 18));
  }
  const ogive = (p) => [...p];
  for (const y of [y0, y1]) for (const s of [-1, 1]) k.add(IRON, tube(ogive([[c + s * w, y, z - 0.046], [c + s * w * 0.9, y, z - 0.022], [c + s * w * 0.55, y, z - 0.002], [c, y, z + 0.014]]), 0.0022, { sides: 10, step: 0.004 }));
  for (const s of [-1, 1]) {
    k.add(IRON, tube([[c + s * w, y0, z - 0.004], [c + s * w, y1, z - 0.004]], 0.0021, { sides: 9 }), tube([[c + s * w, y0, z - 0.03], [c + s * w, (y0 + y1) / 2, z - 0.007], [c + s * w, y1, z - 0.03]], 0.0015, { sides: 8 }));
    // Poulies : les chaînes y passent.
    for (const y of [y0 + 0.012, y1 - 0.012]) k.add('brass', hoop(c + s * 0.036, y, z - 0.006, 0.0062, 0.0017, 'x', { n: 26 }), tube([[c + s * 0.0325, y, z - 0.006], [c + s * w, y, z - 0.006]], 0.0013, { sides: 8 }));
  }
  k.add(IRON, tube([[c, y0, z + 0.014], [c, y1, z + 0.014]], 0.0026, { sides: 10 }));
  const m = (y0 + y1) / 2;
  // L'éclateur : la foudre descend de la pointe à la boule, au-dessus du cœur.
  k.add(CHINA, insulator(c, m, z + 0.016, 0.014, 0.0062, 3));
  k.add(CU, turned([[0.0022, z - 0.012], [0.0022, z + 0.03], [0.0046, z + 0.032], [0.0046, z + 0.035], [0.0018, z + 0.037], [0.0016, z + 0.055], [0, z + 0.066]], [c, m, 0], 16), ball3(c, m, z - 0.0165, 0.0068, { n: 26 }), ball3(c, m, z + 0.045, 0.0032, { n: 14 }));
  for (const [y, s] of [[y0, 1], [y1, 1], [y0, -1], [y1, -1]]) k.add(MOSS, craggy(ball3(c + s * w, y - 0.0045, 0.002, 0.0062, { sz: 0.35, n: 12 }), 0.001, 200, 2));
}

/** Le grand levier : deux mâchoires de cuivre sur leurs isolateurs, de part et d'autre de l'allée. */
function knife(k) {
  for (const s of [-1, 1]) {
    const x = BED.x + s * 0.054, y = LEVER.y;
    k.add(PALE, plate([[x - 0.0085, y - 0.013], [x + 0.0085, y - 0.013], [x + 0.0085, y + 0.013], [x - 0.0085, y + 0.013]], 0, 0.036, { bevel: 0.0012 }));
    k.add(CHINA, insulator(x, y, 0.036, 0.0095, 0.0066, 2));
    for (const q of [-1, 1]) k.add(CU, plate([[x + q * 0.0032 - 0.0008, y - 0.006], [x + q * 0.0032 + 0.0008, y - 0.006], [x + q * 0.0032 + 0.0008, y + 0.006], [x + q * 0.0032 - 0.0008, y + 0.006]], 0.045, 0.0125, { bevel: 0.0003 }));
    k.add('brass', tube([[x - 0.0062, y, 0.0535], [x + 0.0062, y, 0.0535]], 0.0024, { sides: 12 }));
  }
}

/** La crypte : façade, fronton, colonnes ; le bocal du cœur sur sa stèle. */
function crypt(k) {
  const { x } = CRYPT, y = 0.757, w = 0.0235, S = PALE;
  const door = [[x - 0.0118, 0.0385], [x + 0.0118, 0.0385], [x + 0.0118, 0.055], [x + 0.0085, 0.0635], [x, 0.0695], [x - 0.0085, 0.0635], [x - 0.0118, 0.055]];
  k.add(S, craggy(plate([[x - w, y - 0.002], [x + w, y - 0.002], [x + w, y + 0.046], [x - w, y + 0.046]], 0.036, 0.003, { bevel: 0.0008 }), 0.0006, 150, 2));
  k.add(STONE, wall([[x - w * 0.88, 0.0385], [x + w * 0.88, 0.0385], [x + w * 0.88, 0.079], [x - w * 0.88, 0.079]], y + 0.0125, 0.007, [door], 0.0006));
  k.add('matte#0a0c0e', standing(door, y + 0.0135, 0.0012, { bevel: 0.0002 }));
  k.add('glow#4dff7a:3', standing(door.map(([a, b]) => [x + (a - x) * 0.7, 0.0385 + (b - 0.0385) * 0.74]), y + 0.0118, 0.0006, { bevel: 0.0001 }));
  for (let i = -2; i <= 2; i++) k.add(IRON, tube([[x + i * 0.0042, y + 0.0092, 0.0385], [x + i * 0.0042, y + 0.0092, 0.0685 - Math.abs(i) * 0.0026]], 0.0011, { sides: 7 }));
  for (const h of [0.047, 0.0575]) k.add(IRON, tube([[x - 0.0112, y + 0.0092, h], [x + 0.0112, y + 0.0092, h]], 0.0011, { sides: 7 }));
  for (const s of [-1, 1]) k.add(S, turned([[0.0036, 0.0388], [0.0036, 0.041], [0.0026, 0.0425], [0.0023, 0.072], [0.0036, 0.0745], [0.0036, 0.0775], [0, 0.0775]], [x + s * 0.0168, y + 0.0045, 0], 18));
  k.add(S, standing([[x - w, 0.0775], [x + w, 0.0775], [x + w, 0.0815], [x, 0.0985], [x - w, 0.0815]], y + 0.017, 0.017, { bevel: 0.0008 }), plate([[x - w * 0.86, y + 0.012], [x + w * 0.86, y + 0.012], [x + w * 0.86, y + 0.044], [x - w * 0.86, y + 0.044]], 0.0385, 0.0405, { bevel: 0.001 }));
  k.add(S, box(x - 0.0014, y + 0.005, 0.0975, x + 0.0014, y + 0.0078, 0.115), box(x - 0.0055, y + 0.005, 0.1055, x + 0.0055, y + 0.0078, 0.1083));
  k.add(STONE, hoop(x, y + 0.0008, 0.0855, 0.0038, 0.0009, 'y', { n: 24 }));
  for (let i = 0; i < 12; i++) { const a = i * 2.4; k.add(MOSS, craggy(ball3(x + 0.021 * Math.sin(a * 3), y + 0.004 + 0.02 * Math.abs(Math.cos(a)), i % 3 ? 0.039 : 0.079, 0.0034, { sz: 0.45, n: 10 }), 0.0008, 260, i)); }
  // Stèle du cœur.
  const [hx, hy] = [HEARTJAR.x, 0.806];
  k.add('walnut', turned([[0.0168, 0.036], [0.0168, 0.0395], [0.0148, 0.0415], [0.0148, 0.0435], [0, 0.0435]], [hx, hy, 0], 40));
  k.add('clear', turned([[0.0132, 0.0435], [0.0136, 0.047], [0.0136, 0.068], [0.0118, 0.0755], [0.0065, 0.0805], [0, 0.082]], [hx, hy, 0], 44));
  k.add('brass', hoop(hx, hy, 0.0445, 0.0138, 0.001, 'z', { n: 40 }), turned([[0.0024, 0.0815], [0.0016, 0.084], [0.0026, 0.0865], [0, 0.0888]], [hx, hy, 0], 16));
}

/** Rampe de droite : une dentelle de pointes de cuivre au bord du toit. */
function roof(k) {
  const p = RAMPS.paratonnerre;
  for (const i of [4, 5, 6, 7]) {
    const [a, b, c] = [p[i - 1], p[i], p[i + 1]], d = Math.hypot(c[0] - a[0], c[1] - a[1]), n = [(c[1] - a[1]) / d, -(c[0] - a[0]) / d], [x, y] = [b[0] + n[0] * 0.03, b[1] + n[1] * 0.03], z = b[2];
    k.add(CU, turned([[0.0032, z - 0.004], [0.0032, z + 0.004], [0.0013, z + 0.007], [0.0012, z + 0.036], [0, z + 0.05]], [x, y, 0], 12), tube([[x, y, z], [b[0] + n[0] * 0.0235, b[1] + n[1] * 0.0235, z + 0.002]], 0.0014, { sides: 8 }));
    k.add('paint#3b5fa8', ball3(x, y, z + 0.0215, 0.0046, { n: 20 }));
  }
}

/** Le fond : trois baies d'ogive ruinées, dallage, bocaux sur l'appui. */
function ruins(k) {
  const y = 1.412, L = LEFT + 0.003, R = LANE.right - 0.003, C = X(0), rim = Array.from({ length: 41 }, (_, i) => { const a = Math.PI * (0.12 + (0.76 * i) / 40); return [ARCH.x + (ARCH.r + 0.005) * Math.cos(a), ARCH.y + (ARCH.r + 0.005) * Math.sin(a)]; });
  k.add(STONE, plate([...rim, [LEFT + 0.002, rim.at(-1)[1]], [LEFT + 0.002, 1.424], [LANE.right - 0.002, 1.424], [LANE.right - 0.002, rim[0][1]]], 0.0362, 0.0012, { bevel: 0.0003 }));
  const bay = (x, w, z0, z1, z2) => [[x - w, z0], [x + w, z0], [x + w, z1], ...Array.from({ length: 9 }, (_, i) => { const u = (i + 1) / 10; return [x + w * Math.cos((u * Math.PI) / 2) ** 0.8, z1 + (z2 - z1) * Math.sin((u * Math.PI) / 2)]; }), [x, z2 + 0.004], ...Array.from({ length: 9 }, (_, i) => { const u = 1 - (i + 1) / 10; return [x - w * Math.cos((u * Math.PI) / 2) ** 0.8, z1 + (z2 - z1) * Math.sin((u * Math.PI) / 2)]; }), [x - w, z1]];
  const bays = [bay(C, 0.074, 0.072, 0.175, 0.262), bay(X(-0.17), 0.054, 0.072, 0.15, 0.218), bay(X(0.185), 0.056, 0.072, 0.15, 0.218)];
  const top = [[R, 0.21], [X(0.262), 0.222], [X(0.25), 0.243], [X(0.222), 0.236], [X(0.205), 0.252], [X(0.17), 0.244], [X(0.14), 0.268], [X(0.105), 0.259], [X(0.085), 0.281], [X(0.02), 0.287], [X(-0.03), 0.284], [X(-0.085), 0.289], [X(-0.1), 0.262], [X(-0.15), 0.254], [X(-0.18), 0.262], [X(-0.215), 0.24], [X(-0.24), 0.246], [L, 0.232]];
  k.add(STONE, wall([[L, 0.036], [R, 0.036], ...top], y, 0.011, bays, 0.0012));
  // Moulures, meneaux, rose.
  for (const b of bays) k.add(PALE, tube(b.map(([a, c]) => [a, y - 0.0122, c]), 0.0027, { sides: 9, closed: true, step: 0.006 }));
  for (const u of [-0.025, 0.025]) k.add(PALE, tube([[X(u), y - 0.006, 0.072], [X(u), y - 0.006, 0.182]], 0.0022, { sides: 9 }));
  for (const [u, w] of [[-0.05, 0.0125], [0, 0.0125], [0.05, 0.0125]]) for (const s of [-1, 1]) k.add(PALE, tube([[X(u + s * 0.0245), y - 0.006, 0.18], [X(u + s * w * 0.95), y - 0.006, 0.194], [X(u), y - 0.006, 0.202]], 0.0018, { sides: 8 }));
  k.add(PALE, hoop(C, y - 0.006, 0.2255, 0.021, 0.0021, 'y', { n: 48 }), hoop(C, y - 0.006, 0.2255, 0.006, 0.0014, 'y', { n: 24 }));
  for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3 + 0.52; k.add(PALE, tube([[C + 0.006 * Math.cos(a), y - 0.006, 0.2255 + 0.006 * Math.sin(a)], [C + 0.0205 * Math.cos(a), y - 0.006, 0.2255 + 0.0205 * Math.sin(a)]], 0.0014, { sides: 7 })); }
  k.add(PALE, plate([[L, y - 0.038], [R, y - 0.038], [R, y - 0.004], [L, y - 0.004]], 0.0635, 0.0065, { bevel: 0.0014 }));
  k.add(STONE, plate([[L, y - 0.033], [R, y - 0.033], [R, y - 0.005], [L, y - 0.005]], 0.0372, 0.0265, { bevel: 0.0008 }));
  for (let i = 1; i < 12; i++) k.add('matte#2a2934', box(L + (i * (R - L)) / 12 - 0.0007, y - 0.0336, 0.038, L + (i * (R - L)) / 12 + 0.0007, y - 0.03, 0.063));
  // Bocaux verts sur l'appui, tous différents.
  [[-0.052, 0.0125, 0.038], [-0.021, 0.0095, 0.026], [0.0045, 0.0135, 0.032], [0.036, 0.0095, 0.043], [0.061, 0.0115, 0.025], [0.13, 0.0105, 0.034], [0.262, 0.0115, 0.03]].forEach(([u, r, h], i) => {
    const x = X(u), q = y - 0.021, z = 0.07;
    k.add('clear', turned([[r * 0.9, z], [r, z + 0.002], [r, z + h * 0.78], [r * 0.62, z + h * 0.9], [r * 0.62, z + h]], [x, q, 0], 30));
    k.add(i % 3 === 1 ? 'glow#a8ff5a:3' : i % 3 === 2 ? 'glow#ffb050:3' : 'glow#46ff7c:3', turned([[0, z + 0.0015], [r * 0.82, z + 0.002], [r * 0.82, z + h * 0.6], [0, z + h * 0.6]], [x, q, 0], 26));
    k.add(i % 2 ? 'walnut' : 'brass', turned([[r * 0.7, z + h], [r * 0.7, z + h + 0.0035], [r * 0.3, z + h + 0.0055], [0, z + h + 0.006]], [x, q, 0], 24));
  });
  // Lierre et éboulis.
  for (let i = 0; i < 60; i++) { const u = i / 59, z = 0.09 + 0.15 * u; k.add(MOSS, craggy(ball3(X(-0.262 + 0.02 * Math.sin(i * 1.7) + 0.02 * u), y - 0.0125, z, 0.0042 + 0.0018 * Math.sin(i * 5), { sy: 0.45, n: 9 }), 0.0008, 300, i)); }
  for (const [u, q, r] of [[-0.27, 1.245, 0.013], [0.282, 1.25, 0.012], [0.262, 1.236, 0.007], [-0.05, 1.262, 0.006], [0.105, 1.262, 0.0085], [0.121, 1.27, 0.005]]) k.add(PALE, craggy(ball3(X(u), q, 0.036 + r * 0.6, r, { n: 14 }), r * 0.35, 90, u * 50 + 9));
  // Pied de la roue de verre.
  const W = WHEEL;
  k.add('walnut', plate([[W.x - 0.032, W.y - 0.017], [W.x + 0.032, W.y - 0.017], [W.x + 0.032, W.y + 0.017], [W.x - 0.032, W.y + 0.017]], 0.0372, 0.009, { bevel: 0.0014 }));
  for (const s of [-1, 1]) k.add('walnut', turned([[0.0052, 0.046], [0.0052, 0.05], [0.0032, 0.054], [0.0042, 0.075], [0.003, 0.09], [0.0046, W.z - 0.004], [0.0046, W.z + 0.005], [0, W.z + 0.007]], [W.x, W.y + s * 0.0115, 0], 18));
  k.add(CU, tube([[W.x + 0.024, W.y, 0.046], [W.x + 0.062, W.y, 0.05], [W.x + 0.064, W.y, W.z - 0.012], [W.x + 0.0555, W.y, W.z]], 0.0021, { sides: 10, step: 0.005 }), ball3(W.x + 0.0555, W.y, W.z, 0.0052, { n: 18 }));
}

/** Pile de Volta : zinc, drap, cuivre, entre quatre tiges de verre. */
function pile(k) {
  const { x, y } = PILE;
  k.add('walnut', turned([[0.031, 0.0372], [0.031, 0.043], [0.027, 0.0475], [0, 0.0475]], [x, y, 0], 44), turned([[0.0235, 0.158], [0.0265, 0.1605], [0.0265, 0.166], [0.012, 0.171], [0.0085, 0.18], [0, 0.182]], [x, y, 0], 40));
  for (let i = 0; i < 18; i++) { const z = 0.0478 + i * 0.0061, q = 0.0006 * Math.sin(i * 4.1); k.add('metal#c2c6cc', turned([[0.0182, z], [0.0182, z + 0.0021], [0, z + 0.0021]], [x + q, y, 0], 32)); k.add('matte#6a2430', turned([[0.0174, z + 0.0021], [0.0174, z + 0.0039]], [x, y, 0], 28)); k.add(CU, turned([[0.0186, z + 0.0039], [0.0186, z + 0.006], [0, z + 0.006]], [x - q, y, 0], 32)); }
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + (i * Math.PI) / 2; k.add('chrome', tube([[x + 0.0232 * Math.cos(a), y + 0.0232 * Math.sin(a), 0.046], [x + 0.0232 * Math.cos(a), y + 0.0232 * Math.sin(a), 0.16]], 0.0014, { sides: 9 })); }
  k.add('brass', ball3(x, y, 0.187, 0.0058, { n: 22 }));
  k.add(CU, tube([[x + 0.004, y - 0.002, 0.187], [x + 0.03, y - 0.004, 0.2], [x + 0.055, y + 0.004, 0.165], [WHEEL.x - 0.03, WHEEL.y - 0.018, 0.09], [WHEEL.x - 0.026, WHEEL.y - 0.012, 0.047]], 0.0013, { sides: 8, step: 0.005 }));
}
void THREE;
