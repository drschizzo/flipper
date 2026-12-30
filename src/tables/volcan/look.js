// Le Temple du Volcan : voyants, lampes, pyramide à l'idole, cône et sa spirale, jungle et têtes de pierre.
import * as THREE from 'three';
import { AXIS, LANE, LEFT, X } from '../../kit/cabinet.js';
import { arrow, bottomInserts, lamps, ringOf, rowOf, spot } from '../../kit/look.js';
import { at3, ball3, box, cyl, hoop, plate, roughen, standing, tube, turned } from '../../view/geo.js';
import { BUMPERS, CAPTIVE, CONE, RAMPS, SERPENT, TEMPLE, build } from './plan.js';

export { build };
export const FLOOR = [0.2, 0.17, 0.09];
export const PRINT = [0.3, 0.2, 0.1];
export const FLIPPER = { cap: '#f0e0b8', band: '#b8361a', hub: 'brass', spinner: '#0f7a6a' };
export const DOMES = [[1, 0.5, 0.1], [0.2, 1, 0.6], [1, 0.5, 0.1]];
export const C = [AXIS, 0.415];
const MISSIONS = [0xd8b070, 0x7dff7a, 0xff9a2c, 0xc08cff, 0xff4a2a, 0xffe070];
export const INSERTS = [
  arrow('orbite-g', -0.2, 0.553, 0.034, 0.7, 0x4db4ff), arrow('captif', -0.151, 0.561, CAPTIVE.x, CAPTIVE.y, 0xff7ad0), arrow('liane', -0.105, 0.567, X(-0.1355), 0.63, 0x7dff7a),
  arrow('eclipse', -0.055, 0.572, X(-0.072), 0.68, 0xffffff), arrow('temple', 0, 0.576, AXIS, 0.75, 0xffd040), arrow('passe', 0.055, 0.572, X(0.073), 0.72, 0xffe58a),
  arrow('volcan', 0.105, 0.567, X(0.1355), 0.63, 0xff4a1a), arrow('jaguar', 0.151, 0.561, X(0.192), 0.648, 0xffffff), arrow('orbite-d', 0.2, 0.553, 0.5265, 0.7, 0x4db4ff),
  ...rowOf('pierre', 3, [X(-0.0185), 0.638], [X(0.0185), 0.638], 0xffc050, 0.0058),
  ...ringOf('mission', 6, C, 0.0985, 150, 30, MISSIONS, 0.0084),
  ...ringOf('lave', 3, C, 0.0985, 236, 304, 0xff4a1a, 0.0086),
  spot('cap', X(-0.102), 0.39, 0x7dffb0), spot('extra', X(0.102), 0.39, 0xff4a35),
  spot('phase-1', X(-0.096), 0.361, 0xd8e0ff), spot('phase-2', X(0.096), 0.361, 0xffb03a),
  ...rowOf('masque', 3, [0.0465, 0.463], [0.0465, 0.527], 0x40ffc0, 0.0064),
  ...bottomInserts(0xffd070, 0xff9a3c),
];
export const LAMPS = lamps({
  tint: [1, 0.6, 0.27], cold: [0.55, 0.75, 0.95],
  general: [
    [X(-0.234), 0.625], [X(0.234), 0.625], [X(-0.05), 1.09], [X(0.02), 0.93], [X(0.2), 0.95], [X(0.045), 0.7], [X(0.193), 1.05], [0.543, 0.396], [X(-0.195), 0.93], [X(0.16), 0.905], [X(-0.1), 0.7],
  ],
  bumpers: BUMPERS.map(([x, y], i) => ({ at: [x, y, 0.052], color: DOMES[i], power: 0.028 })),
  mood: [
    { at: [CONE.x, CONE.y, CONE.h + 0.03], color: [1, 0.3, 0.06], power: 0.03 },
    { at: [CONE.x + 0.075, CONE.y - 0.07, 0.03], color: [1, 0.34, 0.08], power: 0.006 },
    { at: [TEMPLE.x, 0.76, 0.028], color: [1, 0.55, 0.12], power: 0.005 },
    { at: [X(-0.2), 1.31, 0.15], color: [1, 0.55, 0.18], power: 0.013 }, { at: [X(0.225), 1.31, 0.15], color: [1, 0.55, 0.18], power: 0.013 },
  ],
});
export const TORCHES = [[X(-0.105), 1.262, 0.098], [X(0.125), 1.262, 0.098]];
const STONE = 'stone#b09a72', DARK = 'stone#7c6a50', MOSS = 'stone#6d7a48', GOLD = 'brass', JADE = 'paint#0f7a6a', RED = 'paint#a8321a';

/** Rayon du cône à la hauteur z. */
const PROFILE = [[0.05, 0], [0.0495, 0.05], [0.0465, 0.08], [0.041, 0.105], [0.0345, 0.135], [0.0285, 0.16], [0.0245, 0.176]];
export const radius = (z) => { for (let i = 1; i < PROFILE.length; i++) { const [a, b] = [PROFILE[i - 1], PROFILE[i]]; if (z <= b[1]) return a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]); } return PROFILE.at(-1)[0]; };

/** Bouées : tambours de bois, peau tendue et cordage. */
export const bumper = (k, [x, y], i, z) => {
  k.add('steel', turned([[0.031, 0], [0.031, 0.0012], [0.027, 0.0026], [0.019, 0.0032]], [x, y, z], 40));
  k.add(['wood#8a4320', 'wood#a0602c', 'wood#8a4320'][i], turned([[0.0185, 0.003], [0.0212, 0.009], [0.0212, 0.028], [0.0195, 0.0365]], [x, y, z], 40));
  k.add(i === 1 ? JADE : RED, turned([[0.0214, 0.0155], [0.0219, 0.0165], [0.0219, 0.0215], [0.0214, 0.0225]], [x, y, z], 40));
  for (let j = 0; j < 12; j++) { const a = (j * Math.PI) / 6, b = a + Math.PI / 12, q = (r, t, h) => [x + r * Math.cos(t), y + r * Math.sin(t), h]; k.add('matte#d8c090', tube([q(0.0218, a, 0.0075), q(0.0226, b, 0.0295)], 0.0007, { sides: 5 }), tube([q(0.0226, b, 0.0295), q(0.0218, a + Math.PI / 6, 0.0075)], 0.0007, { sides: 5 })); }
  k.add(GOLD, turned([[0.0236, 0.0455], [0.0258, 0.0452], [0.0262, 0.047], [0.0244, 0.0485], [0.0232, 0.0478]], [x, y, z], 44));
};

export function parts(k) {
  temple(k);
  volcano(k);
  den(k);
  jungle(k);
}

/** Pyramide à degrés au-dessus du couloir ; l'idole ouvre la bouche au ras du plateau. */
function temple(k) {
  const x = TEMPLE.x, f = TEMPLE.front;
  const tier = (w, y0, y1, z0, z1, kind, seed) => k.add(kind, roughen(plate([[x - w, y0], [x + w, y0], [x + w, y1], [x - w, y1]], z0, z1 - z0, { bevel: 0.0014 }), 0.0007, 160, seed));
  tier(0.0465, f + 0.012, 0.838, 0.0355, 0.0475, STONE, 1);
  tier(0.0405, f + 0.02, 0.834, 0.0475, 0.0595, MOSS, 2);
  tier(0.0335, f + 0.029, 0.829, 0.0595, 0.0715, STONE, 3);
  tier(0.0265, f + 0.038, 0.823, 0.0715, 0.083, MOSS, 4);
  tier(0.017, f + 0.049, 0.808, 0.083, 0.1, STONE, 5);
  tier(0.021, f + 0.045, 0.812, 0.1, 0.1045, DARK, 6);
  k.add('glow#ff9a30:3', box(x - 0.0065, f + 0.0482, 0.0835, x + 0.0065, f + 0.0492, 0.0965));
  // Escalier de façade.
  for (let i = 0; i < 9; i++) k.add(DARK, box(x - 0.008, f + 0.0085 + i * 0.0045, 0.0355, x + 0.008, f + 0.0135 + i * 0.0045 + 0.004, 0.041 + i * 0.0052));
  // Piliers du porche, frise de grecques en laiton.
  for (const s of [-1, 1]) {
    k.add(STONE, roughen(box(x + s * 0.0405 - 0.0055, f - 0.0035, 0.031, x + s * 0.0405 + 0.0055, f + 0.012, 0.0555, 0.004), 0.0005, 200, 8 + s));
    k.add(GOLD, hoop(x + s * 0.0405, f - 0.0042, 0.0445, 0.0037, 0.0009, 'y', { n: 24 }), ball3(x + s * 0.0405, f - 0.004, 0.0445, 0.0018, { n: 10 }));
  }
  // Masque de l'idole : disque d'or, yeux de braise, crocs au-dessus de la porte.
  const face = [[-0.0335, 0.0362], [-0.031, 0.048], [-0.0225, 0.0595], [-0.012, 0.0645], [0, 0.066], [0.012, 0.0645], [0.0225, 0.0595], [0.031, 0.048], [0.0335, 0.0362]].map(([a, h]) => [x + a, h]);
  k.add(STONE, roughen(standing(face, f - 0.001, 0.0105, { bevel: 0.0016 }), 0.0005, 180, 9));
  for (const s of [-1, 1]) {
    k.add(DARK, ball3(x + s * 0.0145, f - 0.0008, 0.0495, 0.0072, { sy: 0.45, sz: 0.72, n: 22 }));
    k.add('glow#ff6a14:3', ball3(x + s * 0.0145, f - 0.0032, 0.0492, 0.0044, { sy: 0.45, sz: 0.75, n: 20 }));
    k.add(STONE, tube([[x + s * 0.0055, f - 0.0035, 0.0535], [x + s * 0.0145, f - 0.0045, 0.0573], [x + s * 0.024, f - 0.003, 0.0535]], (t) => 0.0021 - 0.0008 * Math.abs(t - 0.4), { step: 0.002, sides: 9 }));
    k.add(GOLD, turned([[0.0052, 0], [0.0052, 0.0016], [0.0022, 0.0022], [0, 0.0022]], null, 24).rotateX(Math.PI / 2).translate(x + s * 0.0315 - AXIS, 0.0415, -(f - 0.0012)));
  }
  k.add(STONE, tube([[x, f - 0.003, 0.0555], [x, f - 0.0058, 0.047], [x, f - 0.0068, 0.0432]], (t) => 0.0019 + 0.0016 * t, { step: 0.002, sides: 11 }));
  for (let i = 0; i < 8; i++) k.add('cream', standing([[x - 0.0265 + i * 0.0068, 0.0375], [x - 0.021 + i * 0.0068, 0.0375], [x - 0.02375 + i * 0.0068, 0.0322]], f - 0.0035, 0.0022, { bevel: 0.0004 }));
  // Coiffe de plumes.
  for (let i = 0; i < 11; i++) { const a = Math.PI * (0.1 + (0.8 * i) / 10), q = (r) => [x + r * 1.08 * Math.cos(a), f + 0.0065, 0.047 + r * 0.78 * Math.sin(a)]; k.add(i % 2 ? JADE : RED, tube([q(0.022), q(0.033), q(0.043)], (t) => 0.0007 + 0.0028 * Math.sin(Math.PI * Math.min(1, t * 0.8 + 0.12)), { step: 0.002, sides: 9 })); k.add(GOLD, ball3(...q(0.0435), 0.0014, { n: 9 })); }
}

/** Volcan : cône de lave refroidie, margelle ébréchée, consoles qui portent la spirale. */
function volcano(k) {
  const { x, y, h } = CONE;
  k.add('stone#5a4438', roughen(turned([...PROFILE, [0.0205, h + 0.001], [0.0165, h - 0.008], [0.016, h - 0.02]], [x, y, 0], 72), 0.0042, 62, 3));
  k.add(DARK, roughen(turned([[0.0495, 0], [0.0495, 0.012], [0.046, 0.016]], [x, y, 0], 60), 0.0015, 120, 5));
  for (const deg of [115, 205, 295, 385, 475]) {
    const pts = RAMPS.volcan.slice(7, 17), i = (deg - 90) / 45, a = pts[Math.floor(i)], b = pts[Math.min(9, Math.ceil(i))], t = i % 1, z = a[2] + (b[2] - a[2]) * t - 0.0035, q = (deg * Math.PI) / 180;
    const p = (r, dz = 0) => [x + r * Math.cos(q), y + r * Math.sin(q), z + dz];
    k.add(GOLD, tube([p(radius(z) - 0.006, -0.014), p(CONE.turn - 0.01, -0.002), p(CONE.turn + 0.0095)], 0.0017, { step: 0.004, sides: 9 }));
  }
}

/** Tanière du serpent : socle de pierre sur l'épaulement, anneaux du corps. */
function den(k) {
  const { x, y } = SERPENT;
  k.add(STONE, roughen(turned([[0.0195, 0.034], [0.0195, 0.0365], [0.0165, 0.0385], [0, 0.0385]], [x + 0.004, y + 0.004, 0], 36), 0.0008, 160, 7));
  const body = Array.from({ length: 26 }, (_, i) => { const t = i / 25, a = 0.4 + t * 6.6; return [x + 0.0085 + 0.0095 * Math.cos(a), y + 0.036 + 0.026 * t + 0.0095 * Math.sin(a) - 0.012, 0.04 + 0.006 * Math.sin(t * 9)]; });
  k.add('metal#2c8f78', tube(body, (t) => 0.0052 * (1.05 - 0.75 * t), { step: 0.002, sides: 12 }));
}

/** Palme : lame effilée, cintrée. */
const frond = (l, w, droop) => {
  const g = new THREE.BoxGeometry(w, 0.0008, l, 4, 1, 14).translate(0, 0, l / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const t = p.getZ(i) / l, u = p.getX(i), edge = Math.sin(Math.PI * (0.08 + 0.92 * t) ** 0.7); p.setXYZ(i, u * edge * (1 + 0.16 * Math.sin(t * 70)), p.getY(i) + l * (0.42 * t - droop * t * t) - Math.abs(u) * 0.55 * edge, l * (t - 0.1 * t * t)); }
  g.computeVertexNormals();
  return g;
};
function palm(k, x, y, z, h, lean, n, seed) {
  const top = [x + lean, y, z + h];
  k.add('wood#6a4a2c', tube([[x, y, z], [x + lean * 0.25, y, z + h * 0.45], [x + lean * 0.65, y, z + h * 0.8], top], (t) => 0.0042 - 0.0014 * t + 0.0004 * Math.sin(t * 60), { step: 0.002, sides: 12 }));
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + seed, s = 0.85 + 0.3 * Math.sin(i * 2.7 + seed); k.add(i % 3 ? 'paint#2c7a34' : 'paint#4c9a3a', at3(frond(0.052 * s, 0.0135, 0.85 + 0.2 * Math.sin(i * 1.9)).rotateY(a), ...top)); }
  for (const s of [0, 2.1, 4.2]) k.add('wood#8a5a2c', ball3(top[0] + 0.0055 * Math.cos(s), top[1] + 0.0055 * Math.sin(s), top[2] - 0.004, 0.0042, { n: 14 }));
}

function jungle(k) {
  const ground = [[LEFT + 0.003, 1.25], [X(-0.14), 1.232], [X(0.02), 1.226], [X(0.2), 1.24], [LANE.right - 0.003, 1.25], [LANE.right - 0.003, 1.43], [LEFT + 0.003, 1.43]];
  k.add('stone#5c6a34', roughen(plate(ground, 0.034, 0.012, { bevel: 0.004 }), 0.0022, 60, 4));
  // Deux colosses de pierre.
  for (const [u, y, s, seed] of [[-0.185, 1.335, 1.12, 3], [0.215, 1.34, 1.18, 6]]) {
    const x = X(u), b = (dx, dy, dz, r, o) => ball3(x + dx * s, y + dy * s, 0.046 + dz * s, r * s, o);
    k.add(DARK, roughen(box(x - 0.045 * s, y - 0.03 * s, 0.04, x + 0.045 * s, y + 0.04 * s, 0.056, 0.006), 0.0012, 90, seed));
    k.add('stone#a8987a', roughen(b(0, 0.004, 0.066, 0.04, { sy: 0.86, sz: 1.42, n: 56 }), 0.0014, 70, seed));
    k.add('stone#a8987a', roughen(b(0, -0.031, 0.062, 0.0095, { sy: 0.95, sz: 1.75, n: 24 }), 0.0006, 130, seed + 1), roughen(b(0, -0.026, 0.0885, 0.026, { sy: 0.42, sz: 0.24, n: 30 }), 0.0007, 120, seed + 2));
    for (const h of [0.0365, 0.0285]) k.add(DARK, b(0, -0.0275, h, 0.0145, { sy: 0.5, sz: 0.26, n: 26 }));
    for (const e of [-1, 1]) {
      k.add('stone#2e2820', b(e * 0.0148, -0.0262, 0.077, 0.0095, { sy: 0.45, sz: 0.55, n: 22 }));
      k.add('glow#ffa030:3', b(e * 0.0148, -0.0298, 0.077, 0.0042, { sy: 0.5, sz: 0.8, n: 16 }));
      k.add('stone#a8987a', roughen(b(e * 0.038, 0.004, 0.066, 0.011, { sx: 0.55, sz: 2.3, n: 24 }), 0.0008, 110, seed + 4 + e));
      k.add(GOLD, hoop(x + e * 0.0385 * s, y - 0.006 * s, 0.046 + 0.04 * s, 0.0058 * s, 0.0013, 'y'));
    }
    // Coiffe à degrés.
    k.add(RED, turned([[0.0345 * s, 0], [0.0345 * s, 0.008], [0.0315 * s, 0.01]], [x, y + 0.004 * s, 0.046 + 0.103 * s], 44));
    k.add('stone#a8987a', roughen(turned([[0.031 * s, 0.009], [0.027 * s, 0.021], [0, 0.0225]], [x, y + 0.004 * s, 0.046 + 0.103 * s], 44), 0.0008, 100, seed));
    for (let i = 0; i < 9; i++) { const a = -Math.PI + (i * Math.PI) / 8; k.add(GOLD, ball3(x + 0.0345 * s * Math.cos(a), y + 0.004 * s + 0.0345 * s * Math.sin(a), 0.05 + 0.103 * s, 0.0023, { n: 10 })); }
  }
  palm(k, X(-0.075), 1.36, 0.044, 0.15, 0.022, 11, 0.3); palm(k, X(0.1), 1.37, 0.044, 0.165, -0.02, 11, 1.4); palm(k, X(0.03), 1.32, 0.044, 0.075, 0.01, 9, 2.2); palm(k, X(-0.255), 1.4, 0.044, 0.13, 0.012, 10, 0.9); palm(k, X(0.295), 1.4, 0.044, 0.14, -0.012, 10, 2.9);
  // Fougères au premier plan.
  for (const [u, y, s] of [[-0.24, 1.262, 0.8], [-0.125, 1.29, 0.7], [-0.04, 1.255, 0.75], [0.075, 1.28, 0.8], [0.16, 1.262, 0.7], [0.285, 1.27, 0.8], [0.005, 1.38, 1.1]]) for (let i = 0; i < 8; i++) k.add(i % 2 ? 'paint#2f7d3a' : 'paint#5a9c36', at3(frond(0.036 * s, 0.008, 0.72).rotateY((i * Math.PI) / 4 + u * 20), X(u), y, 0.046));
  // Torches de bronze.
  for (const [x, y, z] of TORCHES) k.add('aged#b8783a', turned([[0.0085, 0.044], [0.008, 0.047], [0.0028, 0.05], [0.0024, z - 0.014], [0.0085, z - 0.006], [0.0105, z], [0.0085, z], [0, z - 0.003]], [x, y, 0], 26));
  // Cadre de laiton du fond.
  const L = LEFT + 0.002, R = LANE.right - 0.002;
  k.add(GOLD, box(L, 1.427, 0.285, R, 1.433, 0.292));
  void cyl; void hoop;
}
