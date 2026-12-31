// Pluie de néons : voyants, lampes, tour, étal, mur de données, échangeurs soulignés de néon, ruelles et façades.
import { AXIS, LANE, LEFT, X } from '../../kit/cabinet.js';
import { arrow, bottomInserts, lamps, ringOf, rowOf, spot } from '../../kit/look.js';
import { Track } from '../../physics/track.js';
import { ball3, box, cyl, hoop, plate, standing, tube, turned } from '../../view/geo.js';
import { BUMPERS, ETAL, HOLO, MUR, RAMPS, TOUR, build } from './plan.js';

export { build };
export const FLOOR = [0.1, 0.09, 0.16];
export const PRINT = [0.12, 0.1, 0.2];
export const FLIPPER = { cap: '#1a1730', band: '#ff2f9e', hub: 'steel', spinner: '#ffc21a' };
export const DOMES = [[1, 0.15, 0.6], [0.1, 0.8, 1], [1, 0.6, 0.1]];
export const noDomes = true;

export const C = [AXIS, 0.415];
const MAG = 0xff2a9a, CYAN = 0x18d8ff, AMB = 0xffa81c, VIO = 0x8a4dff, GRN = 0x2dff9a, WHITE = 0xeaf0ff;
export const INSERTS = [
  arrow('orbite-g', -0.2, 0.553, 0.034, 0.7, VIO), arrow('hologramme', -0.148, 0.562, X(-0.21), 0.668, WHITE), arrow('etal', -0.098, 0.571, ETAL.x, 0.7, AMB),
  arrow('passerelle', -0.049, 0.577, X(-0.073), 0.63, MAG), arrow('ascenseur', 0, 0.58, TOUR.x, TOUR.front, CYAN), arrow('noyau', 0.052, 0.577, X(0.08), MUR.y, GRN),
  arrow('express', 0.13, 0.566, X(0.157), 0.63, CYAN), arrow('orbite-d', 0.2, 0.553, 0.5265, 0.7, VIO),
  ...ringOf('mission', 6, C, 0.0815, 60, -240, AMB, 0.0092),
  ...rowOf('etage', 3, [TOUR.x, 0.652], [TOUR.x, 0.698], CYAN, 0.0068),
  ...rowOf('bloc', 3, [X(0.049), 0.712], [X(0.111), 0.712], GRN, 0.0062),
  ...rowOf('enseigne', 3, [0.5085, 0.538], [0.5085, 0.474], AMB, 0.0062), spot('fil', 0.0545, 0.509, GRN, 0.0075),
  spot('taxi', ETAL.x + 0.004, 0.674, AMB, 0.0068), spot('double', AXIS, 0.535, MAG, 0.0085),
  spot('cap', X(-0.112), 0.415, WHITE), spot('extra', X(0.112), 0.415, MAG),
  ...bottomInserts(0x18d8ff, 0xff2a9a),
];
const base = lamps({
  tint: [0.86, 0.9, 1], cold: [0.5, 0.62, 1],
  general: [[X(-0.234), 0.63], [X(0.234), 0.63], [X(0.03), 1.12], [X(-0.19), 0.99], [X(0.05), 0.93], [X(0.13), 0.96], [0.543, 0.396], [X(0.217), 0.72], [X(-0.118), 0.8], [X(-0.21), 0.92], [X(0.135), 0.72]],
  bumpers: BUMPERS.flatMap(([x, y], i) => [0.5, 2.6, 4.7].map((a) => ({ at: [x + 0.034 * Math.cos(a), y + 0.034 * Math.sin(a), 0.04], color: [[1, 0.16, 0.5], [1, 0.55, 0.12], [0.1, 0.8, 1]][i], power: 0.012 }))),
  mood: [
    { at: [X(-0.175), 0.72, 0.075], color: [1, 0.5, 0.14], power: 0.011 }, { at: [X(0.08), 0.715, 0.055], color: [0.15, 1, 0.55], power: 0.007 },
    { at: [TOUR.x, 0.70, 0.1], color: [0.12, 0.8, 1], power: 0.011 }, { at: [X(0.2), 0.62, 0.06], color: [1, 0.12, 0.55], power: 0.009 }, { at: [X(-0.215), 0.55, 0.05], color: [1, 0.12, 0.6], power: 0.008 },
    { at: [X(-0.18), 1.2, 0.12], color: [1, 0.12, 0.6], power: 0.026 }, { at: [X(0.18), 1.2, 0.12], color: [0.1, 0.75, 1], power: 0.026 },
    { at: [X(-0.13), 0.27, 0.045], color: [1, 0.15, 0.6], power: 0.0035 }, { at: [X(0.13), 0.27, 0.045], color: [0.1, 0.75, 1], power: 0.0035 },
  ],
});
const BULB = [[1, 0.25, 0.62], [0.25, 0.8, 1], [1, 0.68, 0.3], [0.62, 0.42, 1]];
export const LAMPS = { ...base, room: base.room.map((l) => ({ ...l, color: [0.8, 0.86, 1], power: l.power * 0.8 })), general: base.general.map((l, i) => ({ ...l, bare: true, color: BULB[i % 4], power: (l.power ?? 0.02) * 1.35 })) };

const INKY = 'paint#0d0e16', WALL = 'stone#2b2d3a', DARK = 'matte#17181f', GUN = 'metal#565c6a', SILVER = 'metal#bcc4d2', TILE = 'paint#23253a', RED = 'paint#c4182c', CREAM = 'paint#f0e6d4', TAXI = 'paint#ffc21a';
export const HEX = { mag: 'ff2596', cyan: '14d2ff', amb: 'ffa21a', vio: '8447ff', grn: '27ff92', white: 'e9f0ff', red: 'ff2418' };
const lit = (c, g = 3) => `glow#${HEX[c]}:${g}`;

/** Un signe qui n'appartient à aucune écriture : quelques traits d'un même geste, sur une grille. */
export function sign(seed) {
  let q = 7 + seed * 7919; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  const out = [], G = [0, 0.33, 0.67, 1], pick = () => G[Math.floor(r() * 4)];
  out.push(r() > 0.5 ? [[0, pick()], [1, G[1 + Math.floor(r() * 2)]]] : [[0.5, 0], [0.5, 1]]);
  for (let i = 0; i < 4; i++) {
    const [x, y] = [pick(), pick()], k = r();
    if (k < 0.36) out.push([[0.08, y], [0.92, y]]);
    else if (k < 0.62) out.push([[x, 0.05], [x, 0.95]]);
    else if (k < 0.84) out.push([[x, y], [1 - x * 0.6, Math.max(0, y - 0.45)]]);
    else out.push([[0.15, 0.9], [0.85, 0.9], [0.85, 0.35]]);
  }
  return out;
}
/** Le même, en tubes, debout face au joueur. */
const tubes = (k, kind, seed, x, y, z, s, r = 0.0011) => { for (const l of sign(seed)) { const p = l.map(([a, b]) => [x + (a - 0.5) * s, y, z + b * s]); if (Math.hypot(p[0][0] - p.at(-1)[0], p[0][2] - p.at(-1)[2]) > 0.001) k.add(kind, tube(p, r, { sides: 6 })); } };

/** Bouées : lanternes de papier, cerclées de bambou noir. */
export const bumper = (k, [x, y], i, z) => {
  const c = ['mag', 'amb', 'cyan'][i];
  k.add(GUN, turned([[0.031, 0], [0.031, 0.0014], [0.027, 0.003], [0.0195, 0.0036]], [x, y, z], 40));
  k.add(INKY, turned([[0.0185, 0.003], [0.0205, 0.008], [0.0205, 0.0215], [0.0222, 0.0225], [0.0222, 0.0305]], [x, y, z], 40));
  k.add(lit(c, 2), hoop(x, y, 0.0125, 0.0212, 0.0011, 'z', { n: 40 }), hoop(x, y, 0.0185, 0.0212, 0.0011, 'z', { n: 40 }));
  k.add(INKY, turned([[0.0225, 0.0345], [0.0225, 0.0365], [0.0135, 0.0385], [0.0125, 0.0405]], [x, y, z], 40));
  const R = (t) => 0.0125 + 0.0088 * Math.sin(Math.PI * t) ** 0.8, prof = Array.from({ length: 25 }, (_, j) => { const t = j / 24; return [R(t) + 0.00055 * Math.cos(j * Math.PI), 0.0405 + 0.0305 * t]; });
  k.add(lit(c, 2), turned(prof, [x, y, z], 40));
  for (let j = 1; j < 9; j++) k.add(DARK, hoop(x, y, 0.0405 + (0.0305 * j) / 9, R(j / 9) + 0.0004, 0.0004, 'z', { n: 36 }));
  k.add(INKY, turned([[0.0128, 0.0705], [0.0135, 0.0725], [0.0115, 0.0748], [0, 0.0755]], [x, y, z], 32));
  k.add(SILVER, hoop(x, y, 0.0792, 0.0036, 0.0008, 'y', { n: 18 }));
};

export function parts(k) {
  for (const [from, to] of [['walnut', 'wood#191926'], ['cabinet', 'wood#0c0c14'], ['brass', SILVER], ['felt', 'matte#1d1f2b'], ['apron', 'metal#6b7186']]) {
    const list = k.lists.get(from);
    if (list) (k.lists.delete(from), k.add(to, ...list));
  }
  LAMPS.general.forEach(({ at: [x, y] }, i) => (k.add(`glow#${['ff4da6', '46d6ff', 'ffb95a', 'a274ff'][i % 4]}:1`, turned([[0.0026, 0.011], [0.0042, 0.016], [0.0046, 0.0205], [0.0036, 0.0245], [0.0016, 0.027], [0, 0.0276]], [x, y, 0], 14)), k.add('steel', turned([[0.0042, 0], [0.0042, 0.0022], [0.0029, 0.0028], [0.0029, 0.0116]], [x, y, 0], 14))));
  tower(k); stall(k); wall(k); roads(k); shops(k); city(k);
}

/** La tour : cage d'ascenseur devant, trois étages derrière, un toit-terrasse d'où part le grand rail. */
function tower(k) {
  const T = TOUR, x0 = T.x - T.wide, x1 = T.x + T.wide, y0 = T.back + 0.002, y1 = T.deep, [, f1, f2, f3] = T.floors, roof = f3 - 0.004;
  k.add(INKY, box(x0, y0, 0.0345, x1, y1, roof));
  // Joues du couloir : la bille passe dessous.
  for (const s of [-1, 1]) k.add(INKY, box(T.x + s * T.half - (s < 0 ? 0.0065 : 0), T.front, 0.0345, T.x + s * T.half + (s < 0 ? 0 : 0.0065), y0, 0.039));
  // Montants de la cage, étages cerclés d'acier.
  for (const [a, b] of [[-0.0315, 0.752], [0.0315, 0.752], [-0.0315, 0.812], [0.0315, 0.812]]) k.add(SILVER, tube([[T.x + a, b, 0.036], [T.x + a, b, a > 0 ? f3 - 0.01 : 0.196]], 0.0018, { sides: 9 }));
  for (const z of [0.041, f1 - 0.006, f2 - 0.006, f3 - 0.007]) k.add(GUN, tube([[T.x - 0.0315, 0.812, z], [T.x - 0.0315, 0.752, z], [T.x + 0.0315, 0.752, z], [T.x + 0.0315, 0.812, z]], 0.0014, { sides: 8 }));
  k.add(GUN, tube([[T.x - 0.0315, 0.812, 0.195], [T.x - 0.0315, 0.752, 0.195]], 0.0018, { sides: 8 }), tube([[T.x - 0.0315, 0.782, 0.195], [T.x, 0.79, 0.2015]], 0.0016, { sides: 8 }));
  k.add(SILVER, cyl(T.x, 0.79, 0.2015, 0.0072, 0.0072, 0.004, { axis: 'y', n: 26 }));
  // Flancs : bandes de fenêtres, une couleur par étage.
  const win = [['cyan', 'white'], ['grn', 'cyan'], ['mag', 'white'], ['amb', 'mag']];
  for (const [s, x] of [[-1, x0], [1, x1]]) for (let r = 0; r < 9; r++) for (let c = 0; c < 4; c++) {
    const z = 0.0445 + r * 0.0118, y = y0 + 0.006 + c * 0.0118, n = (r * 7 + c * 5 + (s > 0 ? 3 : 0)) % 6;
    k.add(n < 4 ? lit(win[Math.floor(r / 3)][n % 2]) : TILE, box(x - 0.0005, y, z, x + 0.0005, y + 0.0078, z + 0.0068));
  }
  for (const z of [f1 - 0.004, f2 - 0.004, roof]) k.add(GUN, box(x0 - 0.0016, y0 - 0.0006, z - 0.0016, x1 + 0.0016, y1 + 0.0016, z + 0.0014));
  // Terrasse, machinerie, château d'eau, mât.
  k.add(INKY, box(x0 + 0.002, 0.834, roof, T.x - 0.004, y1 - 0.003, roof + 0.058)); k.add(GUN, box(x0 + 0.001, 0.833, roof + 0.058, T.x - 0.003, y1 - 0.002, roof + 0.0605));
  // Grande enseigne du toit : deux signes l'un sur l'autre, cerclés de cyan.
  const cx = (x0 + 0.002 + T.x - 0.004) / 2;
  for (const i of [0, 1]) tubes(k, lit('mag'), 200 + i * 9, cx, 0.8322, roof + 0.0045 + i * 0.0268, 0.0225, 0.0014);
  k.add(lit('cyan'), tube([[x0 + 0.003, 0.8328, roof + 0.0015], [T.x - 0.005, 0.8328, roof + 0.0015], [T.x - 0.005, 0.8328, roof + 0.0565], [x0 + 0.003, 0.8328, roof + 0.0565]], 0.0011, { sides: 6, closed: true }));
  // Façade derrière la cage : bureaux allumés, une couleur par étage.
  for (let r = 0; r < 9; r++) for (let c = 0; c < 8; c++) { const x = x0 + 0.0042 + c * 0.0093, z = 0.0445 + r * 0.0118, n = (r * 11 + c * 7) % 8; k.add(n < 6 ? lit(win[Math.floor(r / 3)][n % 2]) : TILE, box(x, y0 - 0.0006, z, x + 0.0068, y0 + 0.0004, z + 0.0068)); }
  k.add(INKY, tube([[x0 + 0.02, 0.852, roof + 0.06], [x0 + 0.02, 0.852, 0.266]], (u) => 0.0022 - 0.0013 * u, { step: 0.004, sides: 8 }));
  k.add(lit('red'), ball3(x0 + 0.02, 0.852, 0.2675, 0.0026, { n: 14 }));
  for (let i = 0; i < 2; i++) { k.add(SILVER, box(x1 - 0.024 + i * 0.012, 0.852, roof, x1 - 0.015 + i * 0.012, 0.863, roof + 0.007)); k.add(DARK, cyl(x1 - 0.0195 + i * 0.012, 0.8575, roof + 0.0075, 0.0034, 0.0034, 0.0012, { n: 16 })); }
  // Goulotte des serveurs.
  k.add('chrome', ...[-0.0135, 0.0135].map((s) => tube([[x1 - 0.004, 0.838 + s, f2 - 0.004], [x1 + 0.012, 0.843 + s, 0.0705], [x1 + 0.024, 0.846 + s, 0.055]], 0.0014, { sides: 8 })), tube([[x1 - 0.004, 0.838, f2 - 0.0125], [x1 + 0.012, 0.843, 0.0605], [x1 + 0.024, 0.846, 0.0455]], 0.0014, { sides: 8 }));
}

/** L'étal : comptoir, auvent rayé, rideaux, marmites, lanternes. */
function stall(k) {
  const E = ETAL, x0 = E.x - E.half, x1 = E.x + E.half, y = E.back + 0.002;
  k.add('wood#4a2620', box(x0, y, 0, x1, y + 0.013, 0.034)); k.add('wood#8a5233', box(x0 - 0.001, y - 0.002, 0.034, x1 + 0.001, y + 0.0145, 0.0372));
  k.add(INKY, box(x0, y + 0.0115, 0.037, x1, y + 0.0135, 0.0755));
  for (const x of [x0 + 0.0015, x1 - 0.0015]) k.add('wood#4a2620', box(x - 0.0014, y + 0.001, 0.037, x + 0.0014, y + 0.0035, 0.0745));
  // Auvent en bandes, légèrement creusé.
  for (let i = 0; i < 8; i++) { const w = (x1 - x0 + 0.004) / 8, a = x0 - 0.002 + i * w; k.add(i % 2 ? RED : CREAM, standing([[0, 0], [w, 0], [w, 0.0012], [0, 0.0012]], 0, 0.021, { bevel: 0.0003 }).rotateX(0.42).translate(a, 0.0705, -(y - 0.008))); k.add(i % 2 ? RED : CREAM, plate([[a, y - 0.0102], [a + w, y - 0.0102], [a + w, y - 0.0088], [a, y - 0.0088]], 0.0645, 0.005, { bevel: 0.0002 })); }
  // Marmites, bols, baguettes.
  for (const [q, r] of [[-0.021, 0.0062], [-0.0065, 0.0075]]) { k.add(SILVER, turned([[r, 0.0372], [r, 0.0465], [r + 0.0008, 0.0475], [r - 0.0008, 0.0475], [r - 0.001, 0.0445], [0, 0.0445]], [E.x + q, y + 0.0055, 0], 28)); k.add('paint#c98a3a', cyl(E.x + q, y + 0.0055, 0.0449, r - 0.0011, r - 0.0011, 0.0006, { n: 24 })); }
  for (let i = 0; i < 3; i++) k.add(i % 2 ? CREAM : RED, turned([[0.0022, 0.0372], [0.0026, 0.038], [0.0045, 0.0415], [0.0039, 0.0415], [0, 0.0388]], [E.x + 0.0095 + i * 0.0085, y + 0.004, 0], 20));
  k.add(CREAM, tube([[E.x + 0.018, y + 0.003, 0.0412], [E.x + 0.024, y + 0.006, 0.047]], 0.0006, { sides: 5 }));
  k.add('glow#ffd9a0:3', box(x0 + 0.004, y + 0.0105, 0.0655, x1 - 0.004, y + 0.0116, 0.0675));
  for (const s of [-1, 1]) { const lx = E.x + s * 0.0295, ly = y - 0.011; k.add('glow#ff3a20:3', turned([[0.0025, 0.0505], [0.0058, 0.0535], [0.0064, 0.057], [0.0058, 0.0605], [0.0025, 0.0632]], [lx, ly, 0], 24)); k.add(INKY, cyl(lx, ly, 0.0502, 0.0027, 0.0027, 0.0011, { n: 16 }), cyl(lx, ly, 0.0637, 0.0027, 0.0027, 0.0011, { n: 16 })); }
}

/** Le mur : portique qui tient l'écran, armoires de serveurs de part et d'autre. */
function wall(k) {
  const M = MUR, x0 = M.x0 - 0.0035, x1 = M.x1 + 0.0035;
  for (const x of [x0, x1]) { k.add(GUN, box(x - 0.002, M.y - 0.002, 0, x + 0.002, M.y + 0.012, 0.079)); k.add(lit('grn'), box(x - 0.0004, M.y - 0.0028, 0.006, x + 0.0004, M.y - 0.0018, 0.045)); }
  k.add(INKY, box(x0, M.y + 0.001, 0.047, x1, M.y + 0.009, 0.0765)); k.add(GUN, box(x0 - 0.002, M.y, 0.0765, x1 + 0.002, M.y + 0.0105, 0.0795));
  // Câbles qui pendent du portique vers la tour.
  for (let i = 0; i < 4; i++) k.add(['rubber', DARK, 'matte#3a1430', 'matte#123244'][i], tube([[x0 + 0.004 + i * 0.004, M.y + 0.009, 0.074], [x0 - 0.001 + i * 0.002, 0.785, 0.056 - i * 0.003], [X(0.03), 0.82, 0.07 + i * 0.005]], 0.0011, { step: 0.004, sides: 6 }));
}

/** Échangeurs : un néon court sous chaque rail, sa couleur dit la route ; portiques et jambes d'acier. */
function roads(k) {
  const run = (name, color, from = 0, to = 1, z = -0.0065) => { const t = new Track(name, RAMPS[name], { wireFrom: 0 }), P = []; for (let i = Math.ceil(from * (t.n - 1)); i <= to * (t.n - 1); i += 2) P.push([t.p[3 * i], t.p[3 * i + 1], t.p[3 * i + 2] + z]); k.add(lit(color), tube(P, 0.0014, { sides: 7 })); };
  run('rocade', 'cyan', 0.03, 0.965); run('epingle', 'grn', 0.05, 0.955); run('passerelle', 'mag', 0.27, 0.95); run('toits', 'amb', 0.05, 0.95);
  // Rives lumineuses des deux rampes.
  for (const [name, c, half] of [['express', 'cyan', 0.0245], ['passerelle', 'mag', 0.0245]]) { const t = new Track(name, RAMPS[name], { half, wireFrom: 1 }), to = name === 'express' ? t.n - 3 : t.n * 0.225; for (const s of [-1, 1]) { const P = []; for (let i = 4; i <= to; i += 2) P.push([0, 1, 2].map((j) => t.p[3 * i + j] + s * (t.halfAt(i) + 0.0028) * t.s[3 * i + j] + 0.0215 * t.u[3 * i + j])); k.add(lit(c), tube(P, 0.0011, { sides: 6 })); } }
}

/** Boutiques le long des ruelles ; projecteur de l'hologramme à gauche. */
function shops(k) {
  const u0 = X(0.2035), u1 = X(0.2205);
  k.add(WALL, box(u0, 0.672, 0.036, u1, 0.858, 0.0655)); k.add(GUN, box(u0 - 0.0008, 0.671, 0.0655, u1 + 0.0008, 0.859, 0.068));
  for (let i = 0; i < 6; i++) { const a = 0.679 + i * 0.03; k.add(lit(['amb', 'mag', 'cyan', 'white', 'amb', 'grn'][i]), box(u0 - 0.0007, a, 0.0385, u0 + 0.0003, a + 0.017, 0.0535)); k.add(DARK, box(u0 - 0.0011, a + 0.008, 0.0385, u0, a + 0.0088, 0.0535)); k.add([RED, TILE, 'paint#1d5a66'][i % 3], box(u0 - 0.0055, a - 0.001, 0.055, u0, a + 0.018, 0.0564)); }
  tubes(k, lit('mag'), 11, X(0.212), 0.6705, 0.041, 0.0135); 
  const h0 = X(-0.2205), h1 = X(-0.2);
  k.add(WALL, box(h0, 0.72, 0.036, h1, 0.9, 0.0585)); k.add(GUN, box(h0 - 0.0008, 0.719, 0.0585, h1 + 0.0008, 0.901, 0.061));
  for (let i = 0; i < 5; i++) k.add(lit(['mag', 'white', 'vio', 'amb', 'mag'][i]), box(h1 - 0.0003, 0.73 + i * 0.033, 0.0395, h1 + 0.0007, 0.75 + i * 0.033, 0.052));
  k.add(GUN, turned([[0.0092, 0.036], [0.0092, 0.0385], [0.0068, 0.0405], [0.0058, 0.0405], [0.0052, 0.039], [0, 0.039]], [HOLO.x, 0.69, 0], 32)); k.add(lit('white'), cyl(HOLO.x, 0.69, 0.0397, 0.005, 0.005, 0.0008, { n: 24 }));
}

/** Le fond : mégapole en gradins, enseignes debout, passerelles, flaque noire. */
function city(k) {
  const y0 = 1.232, L = LEFT + 0.003, R = LANE.right - 0.003;
  k.add('paint#05060c', box(L, y0, 0.0355, R, 1.43, 0.0385));
  k.add(GUN, box(L, y0 - 0.003, 0.036, R, y0 + 0.004, 0.042)); k.add(lit('mag'), tube([[L + 0.004, y0 - 0.0036, 0.0432], [AXIS + 0.01, y0 - 0.0036, 0.0432]], 0.0012, { sides: 6 })); k.add(lit('cyan'), tube([[AXIS + 0.02, y0 - 0.0036, 0.0432], [R - 0.004, y0 - 0.0036, 0.0432]], 0.0012, { sides: 6 }));
  // [x0, largeur, y, profondeur, hauteur, teinte]
  const B = [[0.0, 0.052, 1.335, 0.06, 0.2, 0], [0.056, 0.044, 1.3, 0.07, 0.128, 1], [0.104, 0.06, 1.36, 0.05, 0.222, 2], [0.158, 0.05, 1.29, 0.06, 0.094, 3], [0.214, 0.04, 1.345, 0.05, 0.158, 1], [0.327, 0.046, 1.34, 0.05, 0.176, 0], [0.38, 0.054, 1.295, 0.06, 0.106, 2], [0.424, 0.05, 1.365, 0.05, 0.234, 3], [0.482, 0.046, 1.305, 0.07, 0.142, 1], [0.531, 0.045, 1.345, 0.06, 0.204, 0]];
  const cols = [['cyan', 'white'], ['amb', 'white'], ['mag', 'vio'], ['white', 'cyan']];
  for (const [dx, w, y, dp, h, c] of B) {
    const x = L + dx, n = Math.floor((w - 0.006) / 0.0072), m = Math.floor((h - 0.05) / 0.0092);
    k.add([WALL, 'stone#23263a', 'stone#2e2438', INKY][c], box(x, y, 0.038, x + w, Math.min(1.428, y + dp), h)); k.add(GUN, box(x - 0.001, y - 0.0012, h, x + w + 0.001, Math.min(1.429, y + dp + 0.001), h + 0.0022));
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = (i * 13 + j * 7 + Math.round(dx * 500)) % 9; if (q < 4) k.add(lit(cols[c][q % 2]), box(x + 0.0045 + i * 0.0072, y - 0.0006, 0.044 + j * 0.0092, x + 0.0088 + i * 0.0072, y + 0.0002, 0.049 + j * 0.0092)); }
    if (h > 0.15) { k.add(DARK, tube([[x + w * 0.3, y + 0.02, h], [x + w * 0.3, y + 0.02, h + 0.032]], 0.0012, { sides: 6 })); k.add(lit('red'), ball3(x + w * 0.3, y + 0.02, h + 0.033, 0.0017, { n: 10 })); }
  }
  // Enseignes verticales : trois signes empilés sur un caisson noir.
  for (const [dx, y, z, s, n, c, seed] of [[0.1, 1.292, 0.052, 0.0185, 3, 'mag', 3], [0.2085, 1.283, 0.043, 0.0165, 3, 'cyan', 21], [0.366, 1.288, 0.045, 0.0165, 3, 'amb', 34], [0.4395, 1.288, 0.045, 0.02, 3, 'mag', 45], [0.522, 1.298, 0.052, 0.018, 4, 'cyan', 57]]) {
    const x = L + dx;
    k.add(INKY, box(x - s * 0.72, y, z - 0.004, x + s * 0.72, y + 0.005, z + n * s * 1.28 + 0.002)); k.add(GUN, tube([[x - s * 0.72, y - 0.0004, z - 0.004], [x + s * 0.72, y - 0.0004, z - 0.004], [x + s * 0.72, y - 0.0004, z + n * s * 1.28 + 0.002], [x - s * 0.72, y - 0.0004, z + n * s * 1.28 + 0.002], [x - s * 0.72, y - 0.0004, z - 0.004]], 0.0011, { sides: 6 }));
    for (let i = 0; i < n; i++) tubes(k, lit(c), seed + i, x, y - 0.0022, z + 0.0015 + i * s * 1.28, s, 0.0011);
  }
  // Passerelles entre immeubles, linge et câbles.
  k.add(GUN, box(L + 0.05, 1.352, 0.112, L + 0.108, 1.362, 0.118), box(L + 0.37, 1.352, 0.09, L + 0.43, 1.362, 0.096));
  const T = LEFT + 0.002, U = LANE.right - 0.002, y = 1.433;
  k.add(GUN, standing([[T, 0.285], [U, 0.285], [U, 0.292], [T, 0.292]], y - 0.006, 0.006, { bevel: 0.0008 }));
  for (const x of [T + 0.003, U - 0.003]) k.add(GUN, box(x - 0.003, y - 0.006, 0.036, x + 0.003, y, 0.29));
  void TAXI;
}
