// Cap sur Titan : voyants, lampes, entonnoir du trou noir, portique, base de lancement, robot de tôle.
import { AXIS, LANE, LEFT, X } from '../../kit/cabinet.js';
import { arrow, bottomInserts, lamps, ringOf, rowOf, spot } from '../../kit/look.js';
import { at3, ball3, box, cone3, cyl, hoop, plate, roughen, standing, tube, turned } from '../../view/geo.js';
import { BUMPERS, CAPTIVE, LAUNCH, PAD, WELL, build } from './plan.js';

export { build };
export const FLOOR = [0.1, 0.16, 0.24];
export const PRINT = [0.24, 0.26, 0.3];
export const FLIPPER = { cap: '#f4ecd8', band: '#e8601c', hub: 'steel', spinner: '#e8601c' };
export const DOMES = [[0.35, 0.85, 1], [1, 0.45, 0.12], [0.35, 0.85, 1]];
export const C = [AXIS, 0.415];
const MISSIONS = [0xff9a2c, 0xff5a3c, 0x5fc8ff, 0x7dffb0, 0xc08cff, 0xffe58a];
export const INSERTS = [
  arrow('orbite-g', -0.2, 0.553, 0.034, 0.7, 0x4db4ff), arrow('titan', -0.148, 0.562, X(-0.155), 0.68, 0xff7a30), arrow('fusee', -0.098, 0.571, PAD.x, 0.77, 0xffe58a),
  arrow('signal', -0.049, 0.577, X(-0.006), 0.651, 0xffffff), arrow('saturne', 0.0, 0.58, X(0.034), 0.63, 0xffb03a), arrow('passe', 0.049, 0.577, X(0.08), 0.7, 0x7fe8ff),
  arrow('trou', 0.098, 0.571, X(0.1255), 0.63, 0xb070ff), arrow('captif', 0.148, 0.562, CAPTIVE.x, CAPTIVE.y, 0xff7ad0), arrow('orbite-d', 0.2, 0.553, 0.5265, 0.7, 0x4db4ff),
  ...rowOf('titan', 5, [X(-0.2), 0.638], [X(-0.098), 0.669], 0xff8a3a, 0.0066),
  ...ringOf('mission', 6, C, 0.098, 150, 30, MISSIONS, 0.0084),
  ...ringOf('anneau', 3, C, 0.0605, 122, 58, 0xffd070, 0.0072),
  ...ringOf('soute', 3, C, 0.0605, 238, 302, 0xb070ff, 0.0078),
  spot('cap', X(-0.102), 0.39, 0x7dffb0), spot('extra', X(0.102), 0.39, 0xff4a35), spot('moteurs', AXIS, 0.336, 0xff7a30, 0.0095),
  ...rowOf('radio', 3, [0.514, 0.462], [0.514, 0.528], 0x5fffd0, 0.006),
  ...bottomInserts(0x9fe0ff, 0xffb050),
];
export const LAMPS = lamps({
  tint: [1, 0.72, 0.44], cold: [0.42, 0.62, 1],
  general: [
    [X(-0.234), 0.63], [X(0.234), 0.625], [X(-0.03), 1.13], [X(0.02), 0.83], [X(0.19), 1.03], [X(0.045), 0.7], [X(0.205), 0.94], [0.543, 0.396], [X(-0.103), 0.72], [X(-0.207), 0.72], [X(0.02), 0.97], [X(-0.06), 0.96],
  ],
  bumpers: BUMPERS.flatMap(([x, y], i) => [0.5, 2.6, 4.7].map((a) => ({ at: [x + 0.033 * Math.cos(a), y + 0.033 * Math.sin(a), 0.04], color: DOMES[i], power: 0.009 }))),
  mood: [
    { at: [WELL.x, WELL.y, WELL.z + 0.035], color: [0.55, 0.22, 1], power: 0.016 },
    { at: [X(-0.16), 1.29, 0.15], color: [1, 0.62, 0.3], power: 0.018 }, { at: [X(0.15), 1.29, 0.1], color: [1, 0.4, 0.14], power: 0.012 },
    { at: [LAUNCH.at[0], LAUNCH.at[1] - 0.03, 0.12], color: [0.3, 0.9, 1], power: 0.006 },
  ],
});
export const ROCKET = { x: X(0.152), y: 1.335, z: 0.062 };
export const PLANET = { x: X(-0.15), y: 1.338, z: 0.172, r: 0.045 };
export const ROBOT = { x: X(0.2), y: 0.79, z: 0.039 };
const ORANGE = 'paint#e8601c', CREAM = 'paint#f4ecd8', TEAL = 'paint#0f6f78', NAVY = 'paint#132a52', ALU = 'metal#c9ced4';

/** Hauteur de l'entonnoir : la même loi que la physique. */
export const well = (r) => { const k = WELL.depth / (1 / WELL.r0 - 1 / WELL.r1); return WELL.z - k * (1 / Math.max(WELL.r0, r) - 1 / WELL.r1); };

/** Bouées : astéroïdes sur socle d'aluminium, veinés de lumière. */
export const bumper = (k, [x, y], i, z) => {
  k.add('steel', turned([[0.031, 0], [0.031, 0.0012], [0.027, 0.0026], [0.019, 0.0032]], [x, y, z], 40));
  k.add(i === 1 ? ORANGE : TEAL, turned([[0.0185, 0.003], [0.0205, 0.008], [0.0205, 0.03], [0.0212, 0.036]], [x, y, z], 40));
  k.add('chrome', turned([[0.0212, 0.0155], [0.0218, 0.0165], [0.0218, 0.0185], [0.0212, 0.0195]], [x, y, z], 40));
  k.add(['glow#40b8ff:2', 'glow#ff7a20:2', 'glow#40b8ff:2'][i], turned([[0.0215, 0.0365], [0.0262, 0.039], [0.0262, 0.0415], [0.02, 0.0435]], [x, y, z], 40));
  k.add(['stone#a08c7c', 'stone#8f7060', 'stone#7f8894'][i], roughen(ball3(x, y, 0.0545, 0.0228, { sx: [1.12, 0.98, 1.05][i], sy: [0.95, 1.12, 1][i], sz: 0.72, n: 44 }), 0.0052, 75, i + 2));
};

export function parts(k) {
  hole(k);
  tower(k);
  dish(k);
  base(k);
  sky(k);
}

/** Trou noir : entonnoir laqué, margelle d'aluminium, anneau de lumière et haubans. */
function hole(k) {
  const { x, y, z, r0, r1, rim, notch } = WELL, n = 26;
  const inner = Array.from({ length: n + 1 }, (_, i) => { const r = r1 + (r0 - r1) * (i / n) ** 0.75; return [r, well(r)]; });
  k.add('paint#1a0d3c', turned([...inner].reverse(), [x, y, 0], 96));
  k.add(ALU, turned([[r1 + 0.0015, z + 0.002], [r1 + 0.0015, z - 0.004], [r1 - 0.012, z - 0.01], ...inner.slice(6).map(([r, h]) => [r + 0.0022, h - 0.003]), [r0 + 0.002, z - WELL.depth - 0.002], [r0, z - WELL.depth - 0.002]], [x, y, 0], 80));
  // Bord : haut partout, plus bas devant la rampe, fermé d'une vitre courbe.
  const a0 = notch.angle + notch.half, a1 = notch.angle - notch.half + Math.PI * 2, at = (a, h, q = 0.0008) => [x + (r1 + q) * Math.cos(a), y + (r1 + q) * Math.sin(a), h];
  const span = (from, to, h) => Array.from({ length: 61 }, (_, i) => at(from + ((to - from) * i) / 60, h));
  k.add('chrome', tube(span(a0, a1, z + rim), 0.0014, { sides: 9 }), tube(span(notch.angle - notch.half, notch.angle + notch.half, z + notch.rim), 0.0014, { sides: 9 }));
  k.add('glow#8a3cff:3', tube(span(0, Math.PI * 2, z + 0.0004).slice(0, -1), 0.002, { sides: 9, closed: true }));
  for (let i = 0; i <= 12; i++) { const a = a0 + ((a1 - a0) * i) / 12; k.add('chrome', tube([at(a, z - 0.002), at(a, z + rim)], 0.0009, { sides: 7 })); }
  for (const h of [0.012, 0.0225]) k.add('chrome', tube(span(a0, a1, z + h), 0.0007, { sides: 7 }));
  for (const a of [1.75, 3.7, -0.12]) k.add(ALU, tube([[x + (r1 + 0.004) * Math.cos(a), y + (r1 + 0.004) * Math.sin(a), 0.03], [x + (r1 + 0.004) * Math.cos(a), y + (r1 + 0.004) * Math.sin(a), z - 0.004], [x + (r1 - 0.004) * Math.cos(a), y + (r1 - 0.004) * Math.sin(a), z - 0.003]], 0.0022, { sides: 10 }));
}

/** Tube de lancement transparent et sa tour treillis. */
function tower(k) {
  const [x, y] = [PAD.x, PAD.y], z1 = LAUNCH.z - 0.022;
  k.add('clear', turned([[0.0178, 0.046], [0.0178, z1]], [x, y, 0], 40));
  for (let i = 0; i < 5; i++) k.add('chrome', hoop(x, y, 0.046 + ((z1 - 0.046) * i) / 4, 0.0182, 0.0012, 'z', { n: 40 }));
  k.add('glow#38d8ff:3', hoop(x, y, 0.0505, 0.0186, 0.0011, 'z', { n: 40 }), hoop(x, y, z1 - 0.0045, 0.0186, 0.0011, 'z', { n: 40 }));
  const Y0 = 0.8105, Y1 = 0.828, h = 0.21, w = 0.015, red = ORANGE;
  for (const s of [-1, 1]) for (const q of [Y0, Y1]) k.add(red, tube([[x + s * w, q, 0.033], [x + s * w * 0.8, q, h]], 0.0017, { sides: 9 }));
  k.add('steel', box(x - 0.019, 0.8075, 0.031, x + 0.019, 0.831, 0.0345));
  for (let i = 0; i < 8; i++) {
    const a = 0.036 + ((h - 0.036) * i) / 8, b = 0.036 + ((h - 0.036) * (i + 1)) / 8, wa = w * (1 - (0.2 * i) / 8), wb = w * (1 - (0.2 * (i + 1)) / 8), s = i % 2 ? 1 : -1;
    k.add(i % 2 ? CREAM : red, tube([[x - s * wa, Y0, a], [x + s * wb, Y0, b]], 0.0016, { sides: 7 }), tube([[x - s * wa, Y1, a], [x + s * wb, Y1, b]], 0.0016, { sides: 7 }), tube([[x - wb, Y0, b], [x + wb, Y0, b]], 0.0016, { sides: 7 }));
  }
  for (const h2 of [0.062, 0.1, z1 - 0.004]) for (const s of [-1, 1]) k.add('steel', tube([[x + s * w, Y0, h2], [x + s * 0.0135, y + 0.0125, h2]], 0.0014, { sides: 8 }));
  k.add('steel', box(x - 0.0145, Y0 - 0.002, h, x + 0.0145, Y1 + 0.002, h + 0.0025));
  k.add('glow#ff3a20:3', ball3(x, 0.819, h + 0.007, 0.0038, { n: 14 }));
}

/** Coffret des antennes : les deux cibles ont chacune leur parabole. */
function dish(k) {
  // Sur le mur du champ d'astéroïdes : un phare d'accueil fait de bagues.
  const [x, y] = [X(-0.15), 0.9315], lean = (u) => 0.95 - (0.035 * (u + 0.222)) / 0.137;
  const bar = (g) => [[X(-0.216), lean(-0.216) - g], [X(-0.088), lean(-0.088) - g], [X(-0.088), lean(-0.088) + 0.008 + g], [X(-0.216), lean(-0.216) + 0.008 + g]];
  k.add(NAVY, plate(bar(0.002), 0.03, 0.022, { bevel: 0.0005 }));
  k.add('chrome', plate(bar(0.003), 0.052, 0.0015, { bevel: 0.0003 }));
  for (let i = 0; i < 9; i++) k.add(i % 2 ? 'glow#ff7a20:3' : 'glow#ffd070:3', ball3(X(-0.205) + i * 0.0138, lean(-0.205 + i * 0.0138) - 0.0028, 0.041, 0.0032, { n: 12 }));
  // Parabole tournée vers le ciel.
  const bowl = turned([[0.0, 0.0], [0.009, 0.0016], [0.0165, 0.0055], [0.022, 0.011], [0.0226, 0.011], [0.017, 0.0046], [0.009, 0.0006], [0, -0.001]], null, 44).rotateX(0.85);
  k.add('steel', turned([[0.009, 0.0535], [0.009, 0.056], [0.0032, 0.058], [0.0032, 0.07]], [x, y + 0.003, 0], 20));
  k.add(CREAM, at3(bowl, x, y + 0.002, 0.071));
  for (let i = 0; i < 3; i++) { const a = (i * Math.PI * 2) / 3 + 0.5; k.add('chrome', at3(tube([[AXIS + 0.018 * Math.cos(a), 0.018 * Math.sin(a), 0.0075], [AXIS, 0, 0.024]], 0.0006, { sides: 6 }).rotateX(0.85), x, y + 0.002, 0.071)); }
  k.add('glow#ff5a30:3', at3(ball3(AXIS, 0, 0.0245, 0.0022, { n: 12 }).rotateX(0.85), x, y + 0.002, 0.071));
}

/** Base de lancement du fond : cratères, dômes, pas de tir. */
function base(k) {
  const y0 = 1.222, R = ROCKET;
  const ground = [[LEFT + 0.003, 1.25], [X(-0.14), 1.232], [X(0.02), 1.226], [X(0.2), 1.24], [LANE.right - 0.003, 1.25], [LANE.right - 0.003, 1.43], [LEFT + 0.003, 1.43]];
  k.add('stone#c98a4c', roughen(plate(ground, 0.034, 0.012, { bevel: 0.004 }), 0.0016, 40, 4));
  for (const [u, y, r, h] of [[-0.24, 1.29, 0.026, 0.006], [-0.075, 1.262, 0.021, 0.005], [0.02, 1.3, 0.03, 0.007], [0.268, 1.3, 0.024, 0.006], [0.075, 1.258, 0.012, 0.004]]) k.add('stone#b87a40', roughen(turned([[r * 1.35, 0.044], [r * 1.08, 0.044 + h], [r * 0.95, 0.044 + h], [r * 0.7, 0.047], [0, 0.0465]], [X(u), y, 0], 40), 0.0012, 60, r * 900));
  // Rochers d'horizon.
  for (const [u, y, r, h] of [[-0.255, 1.395, 0.04, 0.085], [-0.2, 1.41, 0.03, 0.055], [-0.03, 1.41, 0.036, 0.05], [0.025, 1.415, 0.026, 0.075], [0.262, 1.4, 0.036, 0.1], [0.215, 1.415, 0.026, 0.06]]) k.add('stone#9c5c34', roughen(turned([[r, 0.036], [r * 0.82, 0.036 + h * 0.3], [r * 0.45, 0.036 + h * 0.72], [r * 0.18, 0.036 + h * 0.95], [0, 0.036 + h]], [X(u), y, 0], 40), 0.006, 34, h * 1000));
  // Pas de tir.
  k.add('steel', turned([[0.05, 0.036], [0.05, 0.05], [0.046, 0.054], [0.03, 0.054], [0.027, 0.048], [0, 0.048]], [R.x, R.y, 0], 60));
  k.add('paint#e8b01c', turned([[0.0503, 0.043], [0.0503, 0.0485]], [R.x, R.y, 0], 60));
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + (i * Math.PI) / 2; k.add(ORANGE, box(R.x + 0.036 * Math.cos(a) - 0.0035, R.y + 0.036 * Math.sin(a) - 0.0035, 0.05, R.x + 0.036 * Math.cos(a) + 0.0035, R.y + 0.036 * Math.sin(a) + 0.0035, 0.064)); }
  // Dômes habités et passerelle.
  for (const [u, y, r] of [[0.075, 1.335, 0.024], [0.045, 1.372, 0.018], [0.25, 1.352, 0.019]]) {
    k.add(CREAM, turned([[r * 1.06, 0.044], [r * 1.06, 0.05], [r, 0.052], ...Array.from({ length: 10 }, (_, i) => [r * Math.cos((i * Math.PI) / 18), 0.052 + r * Math.sin((i * Math.PI) / 18)]), [0, 0.052 + r]], [X(u), y, 0], 48));
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.5; k.add('glow#ffc860:3', ball3(X(u) + r * 0.95 * Math.cos(a), y + r * 0.95 * Math.sin(a), 0.0605, r * 0.13, { n: 12 })); }
    k.add('chrome', hoop(X(u), y, 0.052, r * 1.01, 0.0009, 'z', { n: 48 }), tube([[X(u), y, 0.052 + r], [X(u), y, 0.068 + r]], 0.0006, { sides: 6 }), ball3(X(u), y, 0.069 + r, 0.0014, { n: 10 }));
  }
  // Pied de Saturne.
  k.add('chrome', tube([[PLANET.x, PLANET.y + 0.02, 0.04], [PLANET.x, PLANET.y + 0.02, PLANET.z - 0.05], [PLANET.x, PLANET.y, PLANET.z - 0.03]], 0.0022, { sides: 12 }));
  // Socle du robot.
  k.add(ALU, turned([[0.017, 0.039], [0.017, 0.0415], [0.015, 0.0425], [0, 0.0425]], [ROBOT.x, ROBOT.y, 0], 40));
  void y0; void cone3; void cyl;
}

/** Horizon : arcs boréaux découpés et bordure du caisson. */
function sky(k) {
  const L = LEFT + 0.002, R = LANE.right - 0.002, y = 1.433;
  k.add(ALU, standing([[L, 0.285], [R, 0.285], [R, 0.292], [L, 0.292]], y - 0.006, 0.006, { bevel: 0.0008 }));
  for (const x of [L + 0.003, R - 0.003]) k.add(ALU, box(x - 0.003, y - 0.006, 0.036, x + 0.003, y, 0.29));
}
void LANE;
