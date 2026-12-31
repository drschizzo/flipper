// Quai numéro 13 : voyants, lampes, coffre, hôtel, bureau, voie aérienne, entrepôts. Du noir, de l'argent, et un seul rouge.
import { AXIS, LANE, LEFT, RIGHT, X } from '../../kit/cabinet.js';
import { arrow, bottomInserts, lamps, ringOf, rowOf, spot } from '../../kit/look.js';
import { Track } from '../../physics/track.js';
import { arc, ball3, box, cone3, cyl, hoop, line, plate, sector, standing, tube, turned } from '../../view/geo.js';
import { BUMPERS, BUREAU, DRUM, LINES, RAMPS, SAFE, STATION, TOWER, build } from './plan.js';

export { build };
export const FLOOR = [0.13, 0.13, 0.14];
export const PRINT = [0.2, 0.2, 0.21];
export const FLIPPER = { cap: '#e9ebee', band: '#a80f18', hub: 'steel', spinner: '#17181b' };
export const DOMES = [[0.95, 0.97, 1], [0.95, 0.97, 1], [0.95, 0.97, 1]];
export const noDomes = true;
export const C = [AXIS, 0.415];
const RED = 0xff0804, WHITE = 0xeef2ff;
export const INSERTS = [
  arrow('orbite-g', -0.2, 0.553, 0.034, 0.7, RED), arrow('metro', -0.148, 0.562, X(-0.157), 0.63, RED), arrow('tambour', -0.098, 0.571, DRUM.x, 0.73, RED),
  arrow('passe', -0.049, 0.577, X(-0.0465), 0.7, RED), arrow('coffre', 0, 0.58, SAFE.x, SAFE.front, RED), arrow('echelle', 0.049, 0.577, X(0.073), 0.63, RED),
  arrow('bureau', 0.098, 0.571, BUREAU.x, 0.7, RED), arrow('temoin', 0.148, 0.562, X(0.21), 0.668, RED), arrow('orbite-d', 0.2, 0.553, 0.5265, 0.7, RED),
  ...ringOf('mission', 6, C, 0.0815, 90, -210, WHITE, 0.0092),
  ...rowOf('chiffre', 3, [SAFE.x - 0.0185, 0.654], [SAFE.x + 0.0185, 0.654], RED, 0.0066),
  spot('sens-1', SAFE.x - 0.0185, 0.683, RED, 0.0058), spot('sens-2', SAFE.x + 0.0185, 0.683, RED, 0.0058),
  spot('hall-1', DRUM.x - 0.0185, 0.703, WHITE, 0.0062), spot('hall-2', DRUM.x + 0.0185, 0.703, WHITE, 0.0062),
  ...rowOf('caisse', 3, [0.5085, 0.538], [0.5085, 0.474], WHITE, 0.0062), spot('sonnerie', 0.0545, 0.509, RED, 0.0075),
  spot('faisceau', AXIS, 0.539, WHITE, 0.0075),
  spot('cap', X(-0.112), 0.415, WHITE), spot('extra', X(0.112), 0.415, RED),
  ...bottomInserts(0xeef2ff, 0xff0804),
];
const base = lamps({
  tint: [0.94, 0.97, 1], cold: [0.72, 0.8, 1],
  general: [[X(-0.234), 0.63], [X(0.234), 0.63], [X(-0.03), 1.12], [X(0.19), 0.99], [X(-0.05), 0.93], [X(0.012), 1.03], [X(-0.15), 0.94], [0.543, 0.396], [X(-0.217), 0.72], [X(0.118), 0.8], [X(0.21), 0.8], [X(-0.15), 0.715]],
  bumpers: BUMPERS.flatMap(([x, y]) => [0.5, 2.6, 4.7].map((a) => ({ at: [x + 0.034 * Math.cos(a), y + 0.034 * Math.sin(a), 0.045], color: [0.95, 0.98, 1], power: 0.009 }))),
  mood: [
    { at: [DRUM.x, 0.79, 0.075], color: [1, 0.06, 0.045], power: 0.0075 }, { at: [X(-0.185), 1.3, 0.13], color: [1, 0.05, 0.04], power: 0.02 },
    { at: [X(0.03), 1.31, 0.17], color: [0.8, 0.88, 1], power: 0.03 }, { at: [BUREAU.x, 0.735, 0.075], color: [0.92, 0.96, 1], power: 0.004 },
  ],
});
export const LAMPS = { ...base, room: base.room.map((l, i) => ({ ...l, color: i ? [0.72, 0.8, 1] : [0.93, 0.96, 1], power: l.power * 0.92 })), general: base.general.map((l) => ({ ...l, bare: true })) };

const BLACK = 'paint#0c0d10', COAL = 'matte#16181c', SLATE = 'paint#30343b', PEARL = 'paint#d9dce1', SILVER = 'metal#c3c8cf', GUN = 'metal#5a6069', LIP = 'paint#a80f18', NEON = 'glow#ff2018:3', MOON = 'glow#e8efff:3';
/** Les voies du métro, dans l'air : mêmes courbes que celles que suit la rame. */
export const VOIES = LINES.map((l) => new Track('voie', l, { wireFrom: 1 }));
export const REVOLVER = { muzzle: BUREAU.exit.at, z: 0.056, turn: Math.atan2(BUREAU.exit.v[1], BUREAU.exit.v[0]) };

/** Bouées : réverbères de fonte, globe d'opale. */
export const bumper = (k, [x, y], i, z) => {
  k.add(GUN, turned([[0.031, 0], [0.031, 0.0014], [0.027, 0.003], [0.0195, 0.0036]], [x, y, z], 40));
  k.add(BLACK, turned([[0.0185, 0.003], [0.0205, 0.008], [0.0205, 0.0215], [0.0222, 0.0225], [0.0222, 0.0305]], [x, y, z], 40));
  for (let q = 0; q < 12; q++) { const a = (q * Math.PI) / 6; k.add(SILVER, tube([[x + 0.0209 * Math.cos(a), y + 0.0209 * Math.sin(a), 0.008], [x + 0.0209 * Math.cos(a), y + 0.0209 * Math.sin(a), 0.0215]], 0.0008, { sides: 6 })); }
  k.add(SILVER, turned([[0.0225, 0.0345], [0.0225, 0.0365], [0.017, 0.0395], [0.0125, 0.0405], [0.0125, 0.0435], [0.0145, 0.0445]], [x, y, z], 40));
  k.add('glow#eef3ff:2', ball3(x, y, 0.0585, 0.0168, { n: 36 }));
  k.add(BLACK, turned([[0.0108, 0.0725], [0.0112, 0.0742], [0.004, 0.0768], [0.0022, 0.0785], [0.0026, 0.0805], [0, 0.0828]], [x, y, z], 28));
  void i;
};

export function parts(k) {
  sober(k);
  for (const { at: [x, y] } of LAMPS.general) k.add('glow#eaf0ff:1', turned([[0.0026, 0.011], [0.0042, 0.016], [0.0046, 0.0205], [0.0036, 0.0245], [0.0016, 0.027], [0, 0.0276]], [x, y, 0], 14)), k.add('steel', turned([[0.0042, 0], [0.0042, 0.0022], [0.0029, 0.0028], [0.0029, 0.0116]], [x, y, 0], 14));
  safe(k); hotel(k); office(k); viaduct(k); quay(k); city(k);
}
/** Le bois, le laiton et le drap du meuble n'ont pas de place ici : laque noire et métal gris. */
function sober(k) {
  for (const [from, to] of [['walnut', 'wood#1b1c20'], ['cabinet', 'wood#0b0b0d'], ['brass', SILVER], ['felt', 'matte#24262b'], ['apron', 'metal#767c85']]) {
    const list = k.lists.get(from);
    if (list) (k.lists.delete(from), k.add(to, ...list));
  }
}

/** Coffre : caisson de fonte laquée, crémaillères, fronton des trois chiffres. La porte est mobile. */
function safe(k) {
  const S = SAFE, w = S.wide, x0 = S.x - w, x1 = S.x + w, y0 = 0.724, h = 0.094;
  k.add(BLACK, box(x0, y0, 0.038, x1, S.deep, h), box(x0, 0.828, 0, x1, S.deep, 0.038));
  // Joues : le couloir de la bille passe dans l'épaisseur.
  for (const s of [-1, 1]) k.add(BLACK, box(S.x + s * w - (s > 0 ? 0.0065 : 0), y0, 0.0345, S.x + s * w + (s > 0 ? 0 : 0.0065), S.deep, 0.0385));
  k.add(GUN, box(x0 - 0.0018, y0 - 0.002, h, x1 + 0.0018, S.deep + 0.002, h + 0.0035), box(x0 - 0.0012, y0 - 0.0012, 0.0375, x1 + 0.0012, S.deep + 0.001, 0.041));
  // Filet d'argent et rivets sur le dessus et les flancs.
  for (const [a, b] of [[0.0065, 0.0009]]) { const q = [[x0 + a, y0 + a], [x1 - a, y0 + a], [x1 - a, S.deep - a], [x0 + a, S.deep - a]]; q.forEach((p, i) => k.add(SILVER, tube([[...p, h + 0.0037], [...q[(i + 1) % 4], h + 0.0037]], b, { sides: 6 }))); }
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) k.add(SILVER, ball3(S.x + s * (w + 0.0004), y0 + 0.012 + i * 0.0245, 0.0475, 0.0016, { n: 10 }), ball3(S.x + s * (w + 0.0004), y0 + 0.012 + i * 0.0245, h - 0.007, 0.0016, { n: 10 }));
  // Glissières de la porte.
  for (const s of [-1, 1]) {
    k.add(GUN, box(S.x + s * 0.0365 - 0.0028, y0 - 0.0105, 0.0345, S.x + s * 0.0365 + 0.0028, y0, 0.142));
    for (let i = 0; i < 21; i++) k.add(SILVER, box(S.x + s * 0.0365 - 0.002, y0 - 0.0122, 0.04 + i * 0.0048, S.x + s * 0.0365 + 0.002, y0 - 0.0098, 0.0424 + i * 0.0048));
    k.add(SILVER, ball3(S.x + s * 0.0365, y0 - 0.005, 0.1445, 0.0042, { n: 16 }));
  }
  k.add(GUN, box(S.x - 0.0393, y0 - 0.008, 0.1385, S.x + 0.0393, y0 - 0.002, 0.143));
  // Pupitre des trois chiffres, sur le toit.
  // Au fond du couloir : liasses et collier de perles.
  for (let i = 0; i < 4; i++) k.add(PEARL, box(S.x - 0.027 + i * 0.0142, 0.814, 0.002 + (i % 2) * 0.004, S.x - 0.0155 + i * 0.0142, 0.827, 0.013 + (i % 2) * 0.007));
  for (let i = 0; i < 13; i++) { const a = Math.PI * (0.12 + (i / 12) * 0.76); k.add(PEARL, ball3(S.x + 0.02 * Math.cos(a) * -1, 0.8135, 0.031 - 0.012 * Math.sin(a), 0.0016, { n: 10 })); }
}

/** L'hôtel : cage de la porte à tambour, marquise cerclée, enseigne verticale. */
function hotel(k) {
  const D = DRUM, [x, y] = [D.x, D.y];
  k.add(GUN, turned([[D.r - 0.0015, 0.033], [D.r + 0.0035, 0.033], [D.r + 0.0045, 0.0345], [D.r + 0.0045, 0.0375], [D.r + 0.0035, 0.0385], [D.r - 0.0015, 0.0385], [D.r - 0.0015, 0.033]], [x, y, 0], 72));
  k.add('chrome', hoop(x, y, 0.0392, D.r + 0.0015, 0.0012, 'z', { n: 72 }));
  for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2; k.add(i % 2 ? 'glow#eef3ff:1' : MOON, ball3(x + (D.r + 0.0048) * Math.cos(a), y + (D.r + 0.0048) * Math.sin(a), 0.036, 0.0013, { n: 8 })); }
  // Moyeu et ses trois tirants : on voit la porte au travers.
  for (let i = 0; i < 3; i++) { const a = (i * Math.PI * 2) / 3 + Math.PI / 6; k.add(GUN, tube([[x, y, 0.037], [x + D.r * Math.cos(a), y + D.r * Math.sin(a), 0.037]], 0.0014, { sides: 8 })); }
  k.add(SILVER, turned([[0.0062, 0.0345], [0.0062, 0.0395], [0.003, 0.042], [0, 0.0425]], [x, y, 0], 28));
  // Enseigne : potence plantée sur la cloison.
  const sx = x, sy = y + D.r + 0.018;
  k.add(GUN, tube([[sx, sy, 0.034], [sx, sy, 0.052]], 0.0022, { sides: 10 }), box(sx - 0.034, sy - 0.0022, 0.05, sx + 0.034, sy + 0.0026, 0.0755));
  k.add(SILVER, box(sx - 0.0355, sy - 0.0028, 0.0485, sx + 0.0355, sy + 0.0032, 0.0505), box(sx - 0.0355, sy - 0.0028, 0.075, sx + 0.0355, sy + 0.0032, 0.077));
}

/** Le bureau : porte vitrée au fond de l'impasse, et le revolver posé sur sa potence. */
function office(k) {
  const B = BUREAU, x0 = B.x - B.half - 0.001, x1 = B.x + B.half + 0.001, y = B.back + 0.002;
  k.add(SLATE, box(x0, y, 0.034, x1, y + 0.012, 0.0865));
  k.add(GUN, box(x0 - 0.0015, y - 0.0015, 0.0865, x1 + 0.0015, y + 0.0135, 0.0905), box(x0, y - 0.0008, 0.0335, x1, y + 0.001, 0.038));
  k.add(BLACK, box(x0 + 0.006, y - 0.0012, 0.039, x1 - 0.006, y, 0.085));
  k.add(SILVER, ball3(x1 - 0.0105, y - 0.0025, 0.054, 0.0018, { n: 12 }));
  // Immeuble du témoin, étroit, entre l'impasse et la ruelle.
  const u0 = X(0.2015), u1 = X(0.2205);
  k.add('stone#33363c', box(u0, 0.69, 0.036, u1, 0.90, 0.078));
  k.add(GUN, box(u0 - 0.0008, 0.689, 0.078, u1 + 0.0008, 0.901, 0.081));
  for (let i = 0; i < 6; i++) for (const z of [0.043, 0.0605]) { const on = (i * 3 + (z > 0.05 ? 1 : 0)) % 4 !== 1, a = 0.704 + i * 0.0325; k.add(on ? 'glow#e9efff:3' : BLACK, box(u0 - 0.0006, a, z, u0 + 0.0004, a + 0.013, z + 0.0115)); for (let j = 1; on && j < 5; j++) k.add(BLACK, box(u0 - 0.0009, a, z + j * 0.0023, u0, a + 0.013, z + j * 0.0023 + 0.0009)); }
  k.add(BLACK, turned([[0.0062, 0.084], [0.0062, 0.0935], [0, 0.0985]], [X(0.211), 0.86, 0], 20));
  for (let i = 0; i < 3; i++) { const a = i * 2.1; k.add(GUN, tube([[X(0.211) + 0.005 * Math.cos(a), 0.86 + 0.005 * Math.sin(a), 0.079], [X(0.211) + 0.005 * Math.cos(a), 0.86 + 0.005 * Math.sin(a), 0.085]], 0.0011, { sides: 6 })); }
  // Potence du revolver.
  const R = REVOLVER, at = (d, s = 0) => [R.muzzle[0] - d * Math.cos(R.turn) - s * Math.sin(R.turn), R.muzzle[1] - d * Math.sin(R.turn) + s * Math.cos(R.turn)];
  k.add(GUN, tube([[X(0.2015), 0.706, 0.036], [...at(0.028), 0.0405], [...at(0.028), R.z - 0.009]], 0.002, { sides: 9 }));
}

/** Voie aérienne : deux rails, des traverses, une dentelle de fer dessous ; la gare au bout de la rampe. */
function viaduct(k) {
  const rail = (t, from, to) => {
    const P = (i, s, z) => { const q = 3 * i; return [t.p[q] + s * t.s[q], t.p[q + 1] + s * t.s[q + 1], t.p[q + 2] + z]; };
    const list = Array.from({ length: Math.floor((to - from) / 2) + 1 }, (_, j) => from + j * 2);
    for (const s of [-0.0118, 0.0118]) k.add('chrome', tube(list.map((i) => P(i, s, -0.0012)), 0.0013, { sides: 8 }));
    for (const s of [-0.0135, 0.0135]) k.add(GUN, tube(list.map((i) => P(i, s, -0.0095)), 0.0014, { sides: 7 }));
    for (let i = from; i <= to; i += 3) k.add(COAL, tube([P(i, -0.0165, -0.0034), P(i, 0.0165, -0.0034)], 0.0014, { sides: 6 }));
    for (let i = from, j = 0; i + 4 <= to; i += 4, j++) for (const s of [-0.0135, 0.0135]) k.add(GUN, tube([P(i, s, j % 2 ? -0.0038 : -0.0092), P(i + 4, s, j % 2 ? -0.0092 : -0.0038)], 0.0011, { sides: 6 }));
  };
  const [a, b] = VOIES;
  let fork = 0;
  while (fork < Math.min(a.n, b.n) - 1 && Math.hypot(a.p[3 * fork] - b.p[3 * fork], a.p[3 * fork + 1] - b.p[3 * fork + 1]) < 0.012) fork++;
  rail(a, 0, a.n - 1);
  rail(b, fork, b.n - 1);
  // Piles : bras vers l'arche au fond, consoles vers le couloir à droite.
  for (const i of [Math.round(a.n * 0.1), Math.round(a.n * 0.24), Math.round(a.n * 0.36), Math.round(a.n * 0.46)]) {
    const [x, y, z] = a.point(i), t = Math.atan2(y - 0.92, x - 0.30125), q = [0.30125 + 0.2985 * Math.cos(t), 0.92 + 0.2985 * Math.sin(t)];
    k.add(GUN, tube([[x, y, z - 0.01], [...q, z - 0.013], [...q, 0.036]], 0.0026, { sides: 9 }), tube([[(x + q[0]) / 2, (y + q[1]) / 2, z - 0.0115], [...q, z - 0.034]], 0.0014, { sides: 7 }));
    k.add(SILVER, turned([[0.0065, 0.036], [0.0065, 0.039], [0.0035, 0.042]], [...q, 0], 18));
  }
  for (const i of [Math.round(a.n * 0.62), Math.round(a.n * 0.76), Math.round(a.n * 0.88)]) { const [x, y, z] = a.point(i); k.add(GUN, tube([[x + 0.013, y, z - 0.0095], [LANE.wall, y, z - 0.0095], [LANE.wall, y, 0.034]], 0.0018, { sides: 8 })); }
  // Gare : quai, auvent, horloge.
  const [gx, gy] = [X(-0.2), 0.985], z = STATION.z;
  k.add(GUN, box(gx - 0.047, gy - 0.032, z - 0.005, gx - 0.0275, gy + 0.03, z - 0.001));
  for (const q of [-0.025, 0.023]) k.add(GUN, tube([[gx - 0.04, gy + q, 0.046], [gx - 0.04, gy + q, z + 0.044]], 0.002, { sides: 9 }));
  k.add(BLACK, plate([[gx - 0.05, gy - 0.036], [gx - 0.02, gy - 0.036], [gx - 0.02, gy + 0.034], [gx - 0.05, gy + 0.034]], z + 0.043, 0.003, { bevel: 0.0008 }));
  for (let i = 0; i < 6; i++) k.add(MOON, ball3(gx - 0.0215, gy - 0.031 + i * 0.0122, z + 0.0425, 0.0014, { n: 8 }));
}

/** Le quai : pavés de bord, bollards, cordages, et le mât du projecteur. */
function quay(k) {
  const T = TOWER;
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.add(GUN, tube([[T.x + sx * 0.019, T.y + sy * 0.019, 0.036], [T.x + sx * 0.0105, T.y + sy * 0.0105, T.z - 0.02]], 0.0018, { sides: 8 }));
  const w = (z) => 0.019 - ((z - 0.036) / (T.z - 0.056)) * 0.0085;
  for (let i = 0; i < 6; i++) { const z0 = 0.04 + i * 0.0205, z1 = z0 + 0.0205, [p, q] = [w(z0), w(z1)]; for (const [ax, ay, bx, by] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) k.add(GUN, tube([[T.x + ax * p, T.y + ay * p, z0], [T.x + bx * q, T.y + by * q, z1]], 0.0011, { sides: 6 }), tube([[T.x + ax * q, T.y + ay * q, z1], [T.x + bx * q, T.y + by * q, z1]], 0.0011, { sides: 6 })); }
  k.add(BLACK, box(T.x - 0.016, T.y - 0.016, T.z - 0.021, T.x + 0.016, T.y + 0.016, T.z - 0.0175));
  k.add('chrome', ...[[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]].map(([a, b, c, d]) => tube([[T.x + a * 0.0155, T.y + b * 0.0155, T.z - 0.009], [T.x + c * 0.0155, T.y + d * 0.0155, T.z - 0.009]], 0.0011, { sides: 6 })));
}

/** Le fond : bassin noir, entrepôt 13, cargo à l'amarre, château d'eau, ville. */
function city(k) {
  const y0 = 1.232, L = LEFT + 0.003, R = LANE.right - 0.003;
  k.add('paint#07080a', box(L, y0, 0.0355, R, 1.43, 0.0385)); // eau du port, laquée
  k.add('stone#4a4e55', box(L, y0 - 0.004, 0.036, R, y0 + 0.007, 0.0435));
  for (let i = 0; i < 9; i++) { const x = L + 0.03 + i * 0.066; if (Math.abs(x - TOWER.x) < 0.03) continue; k.add(BLACK, turned([[0.0042, 0.0435], [0.0036, 0.049], [0.0056, 0.0515], [0.0056, 0.0535], [0, 0.0545]], [x, y0 + 0.002, 0], 18)); }
  // Entrepôt : façade de brique, trois portes, verrière en dents de scie.
  const [a, b, f] = [X(-0.262), X(-0.098), 1.275];
  k.add('stone#3a3d43', box(a, f, 0.038, b, 1.42, 0.106));
  for (let i = 0; i < 4; i++) { const x = a + 0.002 + i * 0.041; k.add(COAL, standing([[x, 0.106], [x + 0.038, 0.106], [x + 0.038, 0.132]], f + 0.004, 0.13, { bevel: 0.0008 })); k.add(MOON, box(x + 0.0375, f + 0.01, 0.109, x + 0.0392, f + 0.125, 0.128)); }
  for (const i of [0, 1, 2]) { const x = a + 0.012 + i * 0.052; k.add(BLACK, box(x, f - 0.002, 0.038, x + 0.036, f + 0.002, 0.076)); for (let j = 1; j < 8; j++) k.add(GUN, box(x + 0.001, f - 0.0028, 0.038 + j * 0.0047, x + 0.035, f - 0.0018, 0.0389 + j * 0.0047)); k.add('glow#e9efff:3', cyl(x + 0.018, f - 0.008, 0.0835, 0.0032, 0.0018, 0.004)); k.add(BLACK, tube([[x + 0.018, f, 0.09], [x + 0.018, f - 0.008, 0.0895], [x + 0.018, f - 0.008, 0.086]], 0.0009, { sides: 6 })); }
  // Cargo : étrave vers nous, château éclairé, cheminée cerclée de rouge.
  const s = X(0.075), hull = [[s - 0.082, 1.4], [s - 0.074, 1.345], [s - 0.04, 1.318], [s + 0.075, 1.312], [s + 0.108, 1.33], [s + 0.112, 1.4]];
  k.add('paint#121317', plate(hull, 0.036, 0.034, { bevel: 0.0022 }));
  k.add(PEARL, plate(hull.map(([x, y]) => [s + (x - s) * 1.012, 1.36 + (y - 1.36) * 1.03]), 0.0675, 0.0028, { bevel: 0.0008 }));
  k.add(PEARL, box(s + 0.02, 1.335, 0.07, s + 0.092, 1.385, 0.09), box(s + 0.028, 1.34, 0.09, s + 0.08, 1.38, 0.106));
  for (let i = 0; i < 7; i++) k.add(i === 4 ? BLACK : MOON, cyl(s + 0.028 + i * 0.0092, 1.3348, 0.081, 0.0023, 0.0023, 0.001, { axis: 'y', n: 14 }));
  for (let i = 0; i < 5; i++) k.add(MOON, box(s + 0.0325 + i * 0.0092, 1.3393, 0.0955, s + 0.039 + i * 0.0092, 1.3402, 0.101));
  k.add(BLACK, cyl(s + 0.054, 1.368, 0.126, 0.0095, 0.0088, 0.04)); k.add(LIP, cyl(s + 0.054, 1.368, 0.131, 0.0097, 0.0095, 0.009));
  for (const m of [s - 0.045, s + 0.004]) { k.add(GUN, tube([[m, 1.352, 0.07], [m, 1.352, 0.152]], 0.0017, { sides: 8 }), tube([[m, 1.352, 0.082], [m + 0.03, 1.346, 0.13]], 0.0012, { sides: 7 }), tube([[m, 1.352, 0.15], [m + 0.03, 1.346, 0.13]], 0.0011, { sides: 6 })); }
  k.add(NEON, ball3(s - 0.045, 1.352, 0.1535, 0.0018, { n: 10 }));
  // Château d'eau, sur le toit d'un immeuble, à droite.
  const [wx, wy] = [X(0.283), 1.375];
  k.add('stone#2c2f35', box(wx - 0.045, 1.35, 0.038, wx + 0.026, 1.42, 0.128));
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i * 5 + j * 3) % 7 !== 0) k.add('glow#dfe7ff:3', box(wx - 0.04 + i * 0.016, 1.3492, 0.05 + j * 0.018, wx - 0.032 + i * 0.016, 1.3503, 0.0605 + j * 0.018));
  void wy; void cone3; void sector; void arc; void line; void RIGHT; void RAMPS;
  const T = LEFT + 0.002, U = LANE.right - 0.002, y = 1.433;
  k.add(GUN, standing([[T, 0.285], [U, 0.285], [U, 0.292], [T, 0.292]], y - 0.006, 0.006, { bevel: 0.0008 }));
  for (const x of [T + 0.003, U - 0.003]) k.add(GUN, box(x - 0.003, y - 0.006, 0.036, x + 0.003, y, 0.29));
}
