// Le Rapide d'Orient : voyants, lampes, et tout ce qui est maçonné — les Alpes enneigées et leurs bouches de tunnel, la voie et ses
// traverses, la galerie pare-neige, la porte du foyer, le quai sur son viaduc ; au fond, la chaîne à l'ouest, Constantinople à l'est.
import * as THREE from 'three';
import { AXIS, LANE, LEFT, RIGHT, X } from '../../kit/cabinet.js';
import { arrow, bottomInserts, lamps, rowOf, spot } from '../../kit/look.js';
import { V, ball3, box, cyl, hoop, plate, sector, standing, tube, turned } from '../../view/geo.js';
import { ccw } from '../../view/parts.js';
import { BUMPERS, FOYER, HORLOGE, LINE, NEIGE, PLAQUE, QUAI, ROSE, TELEGRAPHE, TUNNEL, VALISES, VIADUC, VOIE, build } from './plan.js';

export { build };
export const FLOOR = [0.1, 0.13, 0.2];
export const PRINT = [0.16, 0.22, 0.36];
export const FLIPPER = { cap: '#f6eed8', band: '#1c3a70', hub: 'brass', spinner: '#6d1f1a' };
export const DOMES = [[1, 0.76, 0.42], [1, 0.76, 0.42], [1, 0.76, 0.42]];
export const C = [ROSE.x, ROSE.y];

/** La carte : de la longitude et de la latitude au plateau. */
export const city = (lon, lat) => [0.15 + (lon - 2.3) * 0.0105, 0.512 + (lat - 48.9) * 0.0152];
/** [nom, longitude, latitude, décalage du nom]. */
export const CITY = [['PARIS', 2.3, 48.9, 0.001, 0.0165], ['MUNICH', 11.6, 48.1, 0, 0.0165], ['VIENNE', 16.4, 48.2, 0.004, 0.0165], ['BUDAPEST', 19, 47.5, 0.0315, 0.002], ['BELGRADE', 20.6, 44.8, 0.033, 0.001], ['CONSTANTINOPLE', 28.6, 41, -0.009, -0.0165, 0.0048]];
/** Le convoi des missions, sur sa courbe. */
export const WAGONS = {
  names: ['BAGAGES', 'NEIGE', 'VALSE', 'VAPEUR', 'COLLIER', 'LIGNE'],
  y: (u) => 0.303 + 1.5 * u * u,
  u: (i) => -0.1025 + i * 0.041,
  at: (i) => [X(WAGONS.u(i)), WAGONS.y(WAGONS.u(i))],
  turn: (i) => Math.atan(3 * WAGONS.u(i)),
};
const MISSIONS = [0xffb84a, 0x8fd8ff, 0xff8fb0, 0xff6a3a, 0xc8a0ff, 0x7af0a0];
const along = (t, off) => { const [a, b] = [VALISES.a, VALISES.b], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * t + (off * (b[1] - a[1])) / l, a[1] + (b[1] - a[1]) * t - (off * (b[0] - a[0])) / l]; };
const ROW = 0.6205;
export const INSERTS = [
  arrow('viaduc', -0.161, ROW, 0.122, 0.787, 0x8fd8ff), arrow('plaque', -0.107, ROW, PLAQUE.x, PLAQUE.y, 0xffd070), arrow('gare', -0.053, ROW, 0.2575, 0.787, 0xffffff),
  arrow('wagon', 0, ROW, 0.28, LINE, 0x7af0a0), arrow('foyer', 0.053, ROW, FOYER.x + 0.004, FOYER.y, 0xff7a3a), arrow('valises', 0.107, ROW, 0.416, 0.803, 0xffb84a),
  arrow('telegraphe', -0.2155, 0.5, TELEGRAPHE.x, 0.507, 0x8fd8ff, 0.0085), arrow('horloge', 0.2155, 0.5, HORLOGE.x, 0.507, 0xffd070, 0.0085),
  ...rowOf('billet', 3, [0.4335, 0.6255], [0.4695, 0.6255], 0xffd070, 0.0062),
  ...rowOf('neige', 3, [0.0455, 0.6255], [0.0815, 0.6255], 0xa8dcff, 0.0062),
  ...rowOf('feu', 3, [0.3055, 0.6645], [0.3355, 0.6645], [0xffb03c, 0xff7a34, 0xff4a2a], 0.0052),
  ...[0, 1, 2].map((i) => spot(`valise-${i + 1}`, ...along((i + 0.5) / 3, 0.0155), 0xffb84a, 0.0058)),
  spot('signal-1', 0.1035, 0.663, 0x7af0a0, 0.0062), spot('signal-2', 0.4565, 0.663, 0x7af0a0, 0.0062),
  ...CITY.map(([, a, b], i) => spot(`ville-${i + 1}`, ...city(a, b), 0xffd884, 0.0068)),
  ...WAGONS.names.map((_, i) => spot(`mission-${i + 1}`, ...WAGONS.at(i), MISSIONS[i], 0.0058)),
  spot('cap', X(-0.092), 0.366, 0xff5a4a), spot('extra', X(0.092), 0.366, 0xffd23c),
  ...bottomInserts(0xffe0a0, 0xffc060),
];

/** Réverbères : [x, y, pied, hauteur du verre]. */
export const GLOBES = [[QUAI[0] - 0.039, 1.232, 0.0805, 0.127], [QUAI[0] + 0.039, 1.232, 0.0805, 0.127]];
export const LAMPS = lamps({
  tint: [1, 0.74, 0.46], cold: [0.5, 0.66, 1],
  general: [
    [0.335, 1.115], [0.45, 1.118], [0.543, 0.394], [0.017, 0.394],
    { at: [0.36, 0.9, 0.024], power: 0.01, bare: true }, { at: [0.47, 0.96, 0.03], power: 0.01, bare: true }, { at: [0.42, 1.12, 0.03], power: 0.014, bare: true },
    { at: [0.09, 0.9, 0.12], color: [0.62, 0.78, 1], power: 0.016, bare: true }, { at: [0.16, 1.02, 0.2], color: [0.62, 0.78, 1], power: 0.035, bare: true },
    { at: [0.05, 1.05, 0.13], color: [0.72, 0.84, 1], power: 0.012, bare: true }, { at: [0.21, 1.27, 0.19], color: [0.7, 0.8, 1], power: 0.024, bare: true },
    ...GLOBES.map(([x, y, , z]) => ({ at: [x, y - 0.006, z], color: [1, 0.78, 0.46], power: 0.006, bare: true })),
    { at: [0.44, 1.28, 0.16], color: [1, 0.62, 0.32], power: 0.034, bare: true }, { at: [0.55, 1.2, 0.12], color: [1, 0.62, 0.32], power: 0.014, bare: true },
    { at: [0.52, 0.7, 0.1], color: [1, 0.72, 0.42], power: 0.008, bare: true },
  ],
  bumpers: BUMPERS.map(([x, y]) => ({ at: [x, y, 0.052], color: [1, 0.72, 0.4], power: 0.02 })),
  mood: [
    { at: [0.324, 0.862, 0.024], color: [1, 0.42, 0.12], power: 0.0045 },
    { at: [0.05, 0.765, 0.03], color: [1, 0.72, 0.4], power: 0.0022 }, { at: [0.51, 0.765, 0.03], color: [1, 0.72, 0.4], power: 0.0022 },
    { at: [0.4, 1.33, 0.1], color: [1, 0.55, 0.25], power: 0.012 },
  ],
});

const GOLD = 'metal#e8b456', OLD = 'aged#a8803c', STEEL = 'metal#c4c8cc', RUST = 'aged#6d5a4c', STONE = 'matte#b9aa94', STONE2 = 'matte#97897a', PALE = 'matte#d9ccb4', SNOW = 'matte#eef3fb', ROCK = 'matte#6b7183', ROCK2 = 'matte#525868', SHADE = 'matte#0b0c10', WOOD = 'wood#5a3a22', SLEEPER = 'wood#43301f', PLANK = 'wood#8a6238', NAVY = 'paint#13244a', RED = 'paint#8a1a18', FIR = 'matte#1f4636', IRON = 'paint#1b2130', BRICK = 'matte#96604a', WALLS = 'matte#cdb48c', LEADEN = 'matte#6f929a', PLASTER = 'matte#ecd6a8';

/** Bouées : dômes de chaudière, tôle bleue rivetée, cerclages de cuivre. */
export const bumper = (k, [x, y], i, z) => {
  const A = i === 1 ? RED : NAVY;
  k.add('brass', turned([[0.0325, 0], [0.0325, 0.0014], [0.029, 0.003], [0.0212, 0.0036]], [x, y, z], 48));
  k.add(A, turned([[0.0205, 0.0036], [0.0205, 0.0325]], [x, y, z], 48));
  for (const h of [0.0075, 0.0285]) k.add(GOLD, turned([[0.0206, h - 0.0016], [0.0217, h - 0.0008], [0.0217, h + 0.0008], [0.0206, h + 0.0016]], [x, y, z], 48));
  for (let s = 0; s < 20; s++) { const q = (s / 20) * Math.PI * 2; for (const h of [0.0112, 0.0248]) k.add('brass', ball3(x + 0.0206 * Math.cos(q), y + 0.0206 * Math.sin(q), z + h, 0.0011, { n: 8 })); }
  k.add('brass', turned([[0.0225, 0.0345], [0.0272, 0.0372], [0.0278, 0.0392], [0.0262, 0.0415], [0.0232, 0.0422]], [x, y, z], 52));
};

export function parts(k, table) {
  mountains(k, table);
  rails(k);
  portals(k);
  hut(k);
  galleries(k, table);
  firebox(k);
  viaduct(k);
  quay(k);
  gate(k);
  skyline(k);
  frames(k);
}

// ── La montagne : un relief calculé, taillé autour de tout ce qui roule.
const wob = (x, y, f, s) => Math.sin(x * f + s * 1.7 + 1.3 * Math.sin(y * f * 0.83 + s)) * Math.sin(y * f * 1.11 + s * 2.3 + 1.1 * Math.sin(x * f * 0.71 - s));
const ridged = (x, y, s) => { let v = 0, a = 1, f = 46, t = 0; for (let o = 0; o < 4; o++) { v += a * (1 - Math.abs(wob(x, y, f, s + o * 3.1))); t += a; a *= 0.52; f *= 2.05; } return v / t; };
/** Relief : `h(x, y)` rend la hauteur, ou null là où il n'y a pas de sol ; `low(x, y)` : jusqu'où descend la falaise d'un bord. */
function massif(k, { x0, x1, y0, y1, step = 0.0037, h, low = () => 0, snow = 0.5 }) {
  const nx = Math.round((x1 - x0) / step), ny = Math.round((y1 - y0) / step), at = (i, j) => [x0 + ((x1 - x0) * i) / nx, y0 + ((y1 - y0) * j) / ny];
  const jig = (i, j, s) => (i && j && i < nx && j < ny ? step * 0.27 * Math.sin(i * 12.9 + j * 78.2 + s) : 0);
  const P = [], ok = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const [x, y] = at(i, j), z = h(x, y); ok.push(z !== null); P.push([x + jig(i, j, 0), y + jig(i, j, 2), z ?? 0]); }
  const id = (i, j) => j * (nx + 1) + i, cell = (i, j) => i >= 0 && j >= 0 && i < nx && j < ny && ok[id(i, j)] && ok[id(i + 1, j)] && ok[id(i, j + 1)] && ok[id(i + 1, j + 1)];
  // Le bord suit la courbe au lieu de l'escalier de la grille.
  const link = new Map(), tie = (a, b) => { for (const [p, q] of [[a, b], [b, a]]) link.set(p, [...(link.get(p) ?? []), q]); };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (cell(i, j)) { if (!cell(i, j - 1)) tie(id(i, j), id(i + 1, j)); if (!cell(i + 1, j)) tie(id(i + 1, j), id(i + 1, j + 1)); if (!cell(i, j + 1)) tie(id(i, j + 1), id(i + 1, j + 1)); if (!cell(i - 1, j)) tie(id(i, j), id(i, j + 1)); }
  for (let r = 0; r < 5; r++) { const next = [...link].map(([a, near]) => { const e = [x0, x1].some((x) => Math.abs(P[a][0] - x) < 1e-6) || [y0, y1].some((y) => Math.abs(P[a][1] - y) < 1e-6); return [a, e ? P[a] : [0, 1, 2].map((q) => P[a][q] * 0.4 + (0.6 * near.reduce((t, o) => t + P[o][q], 0)) / near.length)]; }); for (const [a, p] of next) P[a] = p; }
  // Normales lisses, pour la neige.
  const N = P.map(() => new THREE.Vector3()), tris = [], v = P.map((p) => V(...p)), e = new THREE.Vector3(), f = new THREE.Vector3();
  const tri = (a, b, c) => { e.subVectors(v[b], v[a]).cross(f.subVectors(v[c], v[a])); if (e.y < 0) { [b, c] = [c, b]; e.negate(); } for (const q of [a, b, c]) N[q].add(e); tris.push([a, b, c, e.clone().normalize()]); };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (cell(i, j)) { const [a, b, c, d] = [id(i, j), id(i + 1, j), id(i + 1, j + 1), id(i, j + 1)]; if ((i + j) % 2) { tri(a, b, c); tri(a, c, d); } else { tri(a, b, d); tri(b, c, d); } }
  const sets = { [SNOW]: [], [ROCK]: [], [ROCK2]: [] };
  const push = (kind, p, n) => { for (let q = 0; q < 3; q++) sets[kind].push(p[q], n[q] ?? n[0]); };
  for (const [a, b, c, n] of tris) {
    const [x, y, z] = [0, 1, 2].map((q) => (P[a][q] + P[b][q] + P[c][q]) / 3), m = e.copy(N[a]).add(N[b]).add(N[c]).normalize(), keep = m.y > 0.66 - 0.9 * (z - 0.05) * snow + 0.13 * wob(x, y, 90, 2) || m.y > 0.9;
    push(keep ? SNOW : Math.sin(z * 520 + 5 * wob(x, y, 40, 5)) > 0.2 ? ROCK2 : ROCK, [v[a], v[b], v[c]], [N[a], N[b], N[c]].map((q) => (keep ? q.clone().normalize() : q.clone().normalize().multiplyScalar(1.9).add(n).normalize())));
  }
  // Falaises des bords : trois rangs de pierre, un peu bousculés.
  const wall = (p, q) => {
    const o = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], lo = low(...o), rows = 5, inx = q[1] - p[1], iny = p[0] - q[0], il = Math.hypot(inx, iny) || 1, pt = (s, r) => { const t = r / rows, z = s[2] + (lo - s[2]) * t, d = r ? 0.0022 * (0.5 + 0.5 * Math.sin(s[0] * 310 + s[1] * 270 + r * 2.4)) : 0; return V(s[0] - (inx / il) * d, s[1] - (iny / il) * d, Math.max(lo, z)); };
    if (Math.max(p[2], q[2]) - lo < 0.0006) return;
    const n = new THREE.Vector3(q[1] - p[1], 0, q[0] - p[0]).normalize();
    for (let r = 0; r < rows; r++) { const [a, b, c, d] = [pt(p, r), pt(q, r), pt(q, r + 1), pt(p, r + 1)], kind = Math.sin(r * 2.1 + 6 * wob(...o, 40, 1)) > 0.15 ? ROCK2 : ROCK; for (const T3 of [[a, d, c], [a, c, b]]) { const m = new THREE.Vector3().subVectors(T3[1], T3[0]).cross(f.subVectors(T3[2], T3[0])).normalize(); if (m.dot(n) < 0) m.negate(); push(kind, T3, [Number.isFinite(m.x) && m.lengthSq() > 0.5 ? m : n]); } }
  };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (cell(i, j)) {
    const [a, b, c, d] = [P[id(i, j)], P[id(i + 1, j)], P[id(i + 1, j + 1)], P[id(i, j + 1)]];
    if (!cell(i, j - 1)) wall(a, b); if (!cell(i + 1, j)) wall(b, c); if (!cell(i, j + 1)) wall(c, d); if (!cell(i - 1, j)) wall(d, a);
  }
  for (const [kind, list] of Object.entries(sets)) {
    if (!list.length) continue;
    const g = new THREE.BufferGeometry(), n = list.length / 2, pos = new Float32Array(3 * n), nor = new Float32Array(3 * n), ix = [];
    for (let i = 0; i < n; i++) { const p = list[2 * i], m = list[2 * i + 1]; pos.set([p.x, p.y, p.z], 3 * i); nor.set([m.x, m.y, m.z], 3 * i); }
    // Chaque face regarde dehors.
    for (let i = 0; i < n; i += 3) { const [a, b, c] = [list[2 * i], list[2 * i + 2], list[2 * i + 4]]; const out = e.subVectors(b, a).cross(f.subVectors(c, a)).dot(list[2 * i + 1]) >= 0; ix.push(i, out ? i + 1 : i + 2, out ? i + 2 : i + 1); }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(2 * n), 2)); g.setIndex(ix);
    k.add(kind, g);
  }
}
const cone = (x, y, [px, py, h, r]) => h * Math.max(0, 1 - Math.hypot(x - px, y - py) / r);
/** Sapin sous la neige. */
export function fir(k, x, y, z, s) {
  k.add(WOOD, turned([[s * 0.07, z - 0.003], [s * 0.05, z + s * 0.3]], [x, y, 0], 8));
  for (let i = 0; i < 4; i++) { const r = s * (0.4 - i * 0.085), b = z + s * (0.16 + i * 0.21); k.add(FIR, turned([[r, b], [r * 0.62, b + s * 0.13], [r * 0.14, b + s * 0.34]], [x, y, 0], 11, 0.0002)); k.add(SNOW, turned([[r * 0.8, b + s * 0.075], [r * 0.5, b + s * 0.19], [r * 0.12, b + s * 0.35]], [x + s * 0.012, y + s * 0.01, 0], 11, 0.0002)); }
}
/** Distance et hauteur du rail le plus proche. */
const nearest = (t) => { const n = t.n; return (x, y) => { let d = 9, z = 0; for (let i = 0; i < n; i++) { const e = Math.hypot(t.p[3 * i] - x, t.p[3 * i + 1] - y); if (e < d) (d = e), (z = t.p[3 * i + 2]); } return [d, z]; }; };
function mountains(k, table) {
  const T = TUNNEL, via = nearest(table.ramps.viaduc), gare = nearest(table.ramps.gare), est = nearest(table.ramps.est);
  const free = (z, x, y, near, half, slope) => { const [d, r] = near(x, y); if (d < half) return r < 0.047 ? null : Math.min(z, r - 0.0115); return Math.min(z, r + 0.004 + (d - half) * slope); };
  const PEAKS = [[0.197, 1.115, 0.15, 0.125], [0.054, 1.165, 0.17, 0.15], [0.148, 1.2, 0.125, 0.1], [0.232, 1.17, 0.085, 0.07]];
  const west = (x, y) => {
    if (y < 0.963 && x > T.west + 0.0008 && x < 0.1565) return null;
    if (x >= 0.1565 && (y < 0.899 || x > 0.2325) && y < 0.97) return null;
    if (x > 0.2365 && y > 1.176) return null;
    let z = 0.046 + 0.006 * ridged(x, y, 1);
    for (const p of PEAKS) z = Math.max(z, cone(x, y, p) * (0.62 + 0.5 * ridged(x, y, 4)));
    if (x > 0.15 && y < 1.03) z = Math.min(z, 0.044 + (y - 0.899) * 0.62 + 0.008 * ridged(x, y, 2));
    if (x < T.west + 0.002 && y < 0.99) z = Math.min(z, 0.0535);
    z = free(z, x, y, via, 0.0285, 1.5);
    return z === null ? null : free(z, x, y, gare, 0.0292, 1.35);
  };
  massif(k, { x0: LEFT + 0.0004, x1: 0.262, y0: T.y + 0.0004, y1: 1.262, h: west, low: (x, y) => (y < T.y + 0.004 && x < T.west - 0.0008 ? 0.0455 : x > 0.1635 && x < 0.2255 && y < 0.968 ? 0.0365 : y > 1.225 ? 0.038 : 0) });
  // Le toit du tunnel de l'est, sous le rail.
  massif(k, { x0: T.east, x1: 0.5515, y0: T.y + 0.0004, y1: 0.916, h: (x, y) => (y > 0.882 + (x - T.east) * 0.5 ? null : free(0.047 + 0.013 * ridged(x, y, 7) + 0.014 * cone(x, y, [0.492, 0.84, 1, 0.03]), x, y, est, 0.022, 1.4)), low: (x, y) => (y < T.y + 0.004 && x > T.east + 0.0008 ? 0.0455 : 0), snow: 0.2 });
  // L'éperon où débouche le rail de l'est.
  massif(k, { x0: 0.452, x1: 0.5515, y0: 1.032, y1: 1.142, h: (x, y) => { const r = Math.hypot(x - 0.301, y - 0.92); if (r > 0.284 || x + (y - 1.032) * 0.2 < 0.458) return null; return free(0.066 + cone(x, y, [0.522, 1.1, 0.085, 0.085]) * (0.6 + 0.5 * ridged(x, y, 9)), x, y, est, 0.022, 2.2) ?? 0.06; }, low: () => 0.05, snow: 0.3 });
  k.add(ROCK2, plate(ccw([[0.462, 1.0365], [0.545, 1.0365], [0.545, 1.075], [0.5, 1.117], [0.47, 1.135], [0.4615, 1.135]]), 0.0495, 0.0022));
  for (const [x, y] of [[0.4655, 1.0425]]) k.add(OLD, turned([[0.004, 0], [0.004, 0.0025], [0.0024, 0.0045], [0.0022, 0.0455], [0.0042, 0.05]], [x, y, 0], 18));
  // L'ouest du fond : le tunnel du viaduc, puis la chaîne.
  massif(k, { x0: LEFT + 0.002, x1: 0.102, y0: 1.262, y1: 1.43, h: (x, y) => 0.108 + 0.018 * ridged(x, y, 3) + cone(x, y, [0.045, 1.385, 0.055, 0.09]) + Math.min(0, (0.075 - x) * 0.35), low: () => 0.038 });
  massif(k, { x0: 0.102, x1: 0.352, y0: 1.348, y1: 1.43, h: (x, y) => { let z = 0.05; for (const p of [[0.135, 1.412, 0.165, 0.09], [0.208, 1.405, 0.135, 0.08], [0.268, 1.415, 0.115, 0.075], [0.325, 1.42, 0.075, 0.06]]) z = Math.max(z, 0.045 + cone(x, y, [p[0], p[1], p[2] - 0.045, p[3]]) * (0.66 + 0.46 * ridged(x, y, 11))); return z; }, low: () => 0.038, snow: 1 });
  // Sapins : sur les replats, loin des rails.
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let n = 0, tries = 0; n < 34 && tries < 900; tries++) {
    const x = 0.016 + 0.232 * rnd(), y = 0.8 + 0.45 * rnd(), z = west(x, y), o = 0.004;
    if (z === null || via(x, y)[0] < 0.036 || gare(x, y)[0] < 0.037) continue;
    const zs = [[o, 0], [-o, 0], [0, o], [0, -o]].map(([a, b]) => west(x + a, y + b)); if (zs.some((q) => q === null || Math.abs(q - z) > 0.0042)) continue;
    fir(k, x, y, z - 0.001, 0.015 + 0.009 * rnd()); n++;
  }
  for (const [x, y, s] of [[0.497, 0.868, 0.02], [0.4945, 0.806, 0.017]]) fir(k, x, y, 0.05, s);
}

/** Bande posée : liste de [gauche, droite, z]. */
function ribbon(list) {
  const pos = [], uv = [], idx = [];
  list.forEach(([a, b, z], j) => { for (const [p, u] of [[a, 0], [b, 1]]) { const v = V(p[0], p[1], z); pos.push(v.x, v.y, v.z); uv.push(u, j * 0.1); } if (j) { const n = 2 * j; idx.push(n - 2, n - 1, n, n - 1, n + 1, n); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  if (g.attributes.normal.getY(0) < 0) { g.setIndex(idx.reverse()); g.computeVertexNormals(); }
  return g;
}
const smoothLine = (pts, step) => { const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'centripetal'), n = Math.round(c.getLength() / step); return c.getSpacedPoints(n).map((p, i, a) => { const q = a[Math.min(n, i + 1)], o = a[Math.max(0, i - 1)], l = Math.hypot(q.x - o.x, q.y - o.y) || 1; return { x: p.x, y: p.y, z: p.z, sx: (q.y - o.y) / l, sy: -(q.x - o.x) / l }; }); };
/** Demi-écartement des rails. */
export const GAUGE = 0.0082;
/** La voie : traverses de chêne, deux rails d'acier ; affleurante sur le plateau, posée sur le viaduc au fond. */
function rails(k) {
  for (const [pts, up, x0, x1] of [[VOIE, 0, -1, 1], [VIADUC, 1, 0.095, 0.505]]) {
    const line = smoothLine(pts, 0.0045).filter((p) => p.x > x0 && p.x < x1), at = (p, d) => [p.x + d * p.sx, p.y + d * p.sy];
    const rail = up ? 0.0022 : 0.0009, tie = up ? 0.0012 : 0.0004;
    line.forEach((p, i) => { if (i % 2) return; const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [p.x + a * 0.0132 * p.sx - b * 0.0021 * p.sy, p.y + a * 0.0132 * p.sy + b * 0.0021 * p.sx]); k.add(SLEEPER, plate(ccw(c), p.z - (up ? 0 : 0.0001), tie, { bevel: 0.0001 })); if (i % 4 === 0) for (const s of [-1, 1]) k.add(RUST, box(...(() => { const [x, y] = at(p, s * GAUGE); return [x - 0.0019, y - 0.0019, p.z, x + 0.0019, y + 0.0019, p.z + tie + 0.0003]; })())); });
    for (const s of [-1, 1]) {
      k.add(STEEL, ribbon(line.map((p) => [at(p, s * GAUGE - 0.0009), at(p, s * GAUGE + 0.0009), p.z + rail])));
      for (const e of [-1, 1]) k.add(RUST, ribbon(line.map((p) => [[...at(p, s * GAUGE + e * 0.0009)], [...at(p, s * GAUGE + e * 0.0016)], p.z + rail - 0.0004])));
    }
  }
}

/** Arche de pierre : claveaux, clé, piédroits. Plan vertical face au joueur en `y`, ou tournée vers la droite si `turn`. */
function arch(k, { x, y, z = 0, w, h, t = 0.0055, d = 0.006, n = 13, turn = 0, kinds = [STONE, PALE] }) {
  const put = (pts, kind, depth = d) => { const g = standing(pts.map(([a, b]) => [AXIS + a, b]), 0, depth, { bevel: 0.0005 }); g.rotateY(turn); const v = V(x, y, z); k.add(kind, g.translate(v.x, v.y, v.z)); };
  for (let i = 0; i < n; i++) { const a = Math.PI - (i / n) * Math.PI - 0.012, b = Math.PI - ((i + 1) / n) * Math.PI + 0.012, key = i === (n - 1) / 2, R = w + t + (key ? 0.0024 : 0); put([[w * Math.cos(b), h + w * Math.sin(b)], [w * Math.cos(a), h + w * Math.sin(a)], [R * Math.cos(a), h + R * Math.sin(a)], [R * Math.cos(b), h + R * Math.sin(b)]].reverse(), kinds[i % 2], key ? d + 0.0012 : d); }
  const rows = Math.max(1, Math.round(h / 0.0072));
  for (const s of [-1, 1]) for (let r = 0; r < rows; r++) { const o = (r % 2) * 0.0012, a = [s * w, s * (w + t + o)].sort((p, q) => p - q); put([[a[0], (h * r) / rows + 0.0002], [a[1], (h * r) / rows + 0.0002], [a[1], (h * (r + 1)) / rows - 0.0002], [a[0], (h * (r + 1)) / rows - 0.0002]], kinds[(r + (s > 0)) % 2]); }
  // Le noir du tunnel, en retrait.
  const o = [[-w, 0], [w, 0]]; for (let i = 0; i <= 16; i++) { const a = (i / 16) * Math.PI; o.push([w * Math.cos(a), h + w * Math.sin(a)]); }
  return { put, hollow: o };
}
/** Les deux bouches de la voie : murs de soutènement, arche, couronnement neigeux, parois et fond noirs. */
function portals(k) {
  const T = TUNNEL, y = T.y - 0.0065;
  for (const [x, a, b] of [[0.0455, LEFT, T.west], [0.5145, T.east, 0.5515]]) {
    arch(k, { x, y: y - 0.0006, w: 0.0172, h: 0.0265, t: 0.005, d: 0.0066 });
    // Mur autour de l'arche, appareillé.
    for (let r = 0; r < 7; r++) { const z0 = r * 0.0077, z1 = z0 + 0.0073; const zc = z1 - 0.0265, half = zc > 0 ? Math.sqrt(Math.max(0, 0.0215 ** 2 - Math.min(zc, 0.0215) ** 2)) : 0.0215; for (const [p, q] of half > 0.0015 ? [[a, x - half], [x + half, b]] : [[a, x], [x, b]]) if (q - p > 0.002) { const m = p + (q - p) * (r % 2 ? 0.42 : 0.62); for (const [u, v] of [[p, m - 0.0002], [m + 0.0002, q]]) if (v - u > 0.0008) k.add([STONE2, STONE, PALE][(r * 2 + (u > x)) % 3], box(u, y + 0.0006, z0, v, T.y + 0.001, z1, 0.006)); } }
    k.add(PALE, box(a, y - 0.0012, 0.0535, b, T.y + 0.0025, 0.0565, 0.006)); 
    k.add(SHADE, box(a + 0.0006, 0.866, 0.0002, b - 0.0006, 0.869, 0.045, 0.01), box(x - 0.0205, T.y, 0.0002, x - 0.0188, 0.867, 0.045, 0.01), box(x + 0.0188, T.y, 0.0002, x + 0.0205, 0.867, 0.045, 0.01), box(x - 0.0205, T.y + 0.001, 0.0445, x + 0.0205, 0.867, 0.0458, 0.01));
    // Glaçons et neige au couronnement.
    for (let i = 0; i < 9; i++) { const u = a + ((b - a) * (i + 0.5)) / 9; if (x < AXIS) { k.add(SNOW, ball3(u, y + 0.003, 0.0565, 0.0046, { sz: 0.45, n: 12 })); if (i % 2 === 0) k.add('matte#dbe9f7', turned([[0, 0.0535 - 0.006 - (i % 3) * 0.002], [0.0012, 0.0535]], [u, y - 0.0008, 0], 8, 0.0001)); } }
  }
}
/** Le tunnel de neige, derrière la plaque : une arche basse dans le roc. */
function hut(k) {
  arch(k, { x: NEIGE.x, y: 0.8955, w: 0.0225, h: 0.0145, t: 0.0052, d: 0.0055, n: 15 });
  for (const s of [-1, 1]) k.add(STONE2, box(NEIGE.x + s * 0.0332 - 0.0045, 0.8965, 0.0355, NEIGE.x + s * 0.0332 + 0.0045, 0.9015, 0.0445, 0.004));
  for (let i = 0; i < 7; i++) k.add(SNOW, ball3(NEIGE.x - 0.024 + i * 0.008, 0.9, 0.0445 + 0.0028 * Math.sin((i / 6) * Math.PI), 0.0052, { sz: 0.5, n: 12 }));
}
/** Galeries pare-neige : la bille y descend du train, à l'ouest sur le rail du viaduc, à l'est sur l'autre. */
function galleries(k, table) {
  const roof = (t, i0, i1, w, up, stone) => {
    const list = []; for (let i = i0; i <= i1; i++) list.push(i);
    const F = list.map((i) => { const [x, y, z] = t.point(i); return { x, y, z, sx: t.s[3 * i], sy: t.s[3 * i + 1] }; });
    const n = 16, prof = [[w, -0.003], ...Array.from({ length: 15 }, (_, j) => { const a = Math.PI * (j / 14); return [w * Math.cos(a), up + w * 0.86 * Math.sin(a)]; }), [-w, -0.003]];
    for (let j = 0; j < n; j++) { const [p, q] = [prof[j], prof[j + 1]], kind = stone ? (j % 3 === 1 ? STONE2 : STONE) : j > 2 && j < 13 ? SNOW : PLANK; k.add(kind, shell(F.map((f) => [[f.x + p[0] * f.sx, f.y + p[0] * f.sy, f.z + p[1]], [f.x + q[0] * f.sx, f.y + q[0] * f.sy, f.z + q[1]]]), (({ x, y, z }) => [x, y, z])(F[Math.floor(F.length / 2)]))); }
    for (const f of [F[0], F.at(-1)]) k.add(stone ? PALE : WOOD, tube([[f.x + w * f.sx, f.y + w * f.sy, f.z - 0.002], ...prof.map(([a, b]) => [f.x + a * f.sx, f.y + a * f.sy, f.z + b]), [f.x - w * f.sx, f.y - w * f.sy, f.z - 0.002]], 0.0021, { sides: 8 }));
    for (let m = 1; m < 4; m++) { const f = F[Math.round((m / 4) * (F.length - 1))]; k.add(stone ? PALE : WOOD, tube(prof.map(([a, b]) => [f.x + a * 1.05 * f.sx, f.y + a * 1.05 * f.sy, f.z + b + 0.0006]), 0.0011, { sides: 6 })); }
  };
  const w = table.train.west, v = table.ramps.viaduc, step = v.step;
  roof(v, w - Math.round(0.034 / step), w + Math.round(0.018 / step), 0.021, 0.0135, false);
  roof(table.ramps.est, 0, Math.round(0.03 / table.ramps.est.step), 0.0205, 0.0135, true);
  // Le fond de la galerie de l'est.
  { const t = table.ramps.est, [x, y, z] = t.point(0), a = Math.atan2(t.t[1], t.t[0]), o = []; for (let i = 0; i <= 14; i++) { const q = (i / 14) * Math.PI; o.push([AXIS + 0.0212 * Math.cos(q), z + 0.0135 + 0.0182 * Math.sin(q)]); } o.push([AXIS - 0.0212, z - 0.004], [AXIS + 0.0212, z - 0.004]); const g = standing(o, 0, 0.002, { bevel: 0.0003 }); g.rotateY(a + Math.PI / 2); const c = V(x, y, 0); k.add(ROCK2, g.translate(c.x, c.y, c.z)); }
}
/** Voûte mince, deux faces. */
function shell(list, center) {
  const pos = [], idx = [];
  list.forEach(([a, b], j) => { for (const p of [a, b]) { const v = V(...p); pos.push(v.x, v.y, v.z); } if (j) { const n = 2 * j; idx.push(n - 2, n - 1, n, n - 1, n + 1, n); } });
  const m = pos.length / 3, g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([...pos, ...pos.map((q, i) => (i % 3 === 1 ? q - 0.0007 : q))], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(4 * m), 2));
  const back = []; for (let i = 0; i < idx.length; i += 3) back.push(idx[i] + m, idx[i + 2] + m, idx[i + 1] + m);
  g.setIndex([...idx, ...back]); g.computeVertexNormals();
  const mid = Math.floor(list.length / 2), [ma, mb] = list[mid], out = V((ma[0] + mb[0]) / 2 - center[0], (ma[1] + mb[1]) / 2 - center[1], (ma[2] + mb[2]) / 2 - center[2] ); out.x += AXIS;
  if (new THREE.Vector3().fromBufferAttribute(g.attributes.normal, mid * 2).dot(out) < 0) { const ix = [...idx, ...back]; for (let i = 0; i < ix.length; i += 3) [ix[i + 1], ix[i + 2]] = [ix[i + 2], ix[i + 1]]; g.setIndex(ix); g.computeVertexNormals(); }
  return g;
}

/** La porte du foyer : une arche de fonte rivetée au-dessus du passage, sa cheminée et ses tuyaux de cuivre. */
function firebox(k) {
  const x = 0.3275, y = 0.851, w = 0.0255, z = 0.0335, ringed = (r0, r1, t, dy, kind) => { const o = []; for (let i = 0; i <= 20; i++) { const a = (i / 20) * Math.PI; o.push([x + r1 * Math.cos(a), z + r1 * 0.72 * Math.sin(a)]); } for (let i = 20; i >= 0; i--) { const a = (i / 20) * Math.PI; o.push([x + r0 * Math.cos(a), z + r0 * 0.62 * Math.sin(a)]); } k.add(kind, standing(o, y + dy, t, { bevel: 0.0006 })); };
  ringed(w - 0.004, w + 0.003, 0.02, 0, IRON); ringed(w - 0.0045, w + 0.0042, 0.0032, -0.0022, 'brass'); ringed(w - 0.0045, w + 0.0042, 0.0032, 0.019, 'brass');
  for (const s of [-1, 1]) k.add(IRON, box(x + s * (w - 0.0008) - 0.0026, y + 0.0004, s > 0 ? 0.0002 : 0.03, x + s * (w - 0.0008) + 0.0026, y + 0.0195, z + 0.001, 0.008));
  for (let i = 0; i <= 8; i++) { const a = Math.PI * (0.06 + (0.88 * i) / 8); k.add(GOLD, ball3(x + (w - 0.0002) * Math.cos(a), y - 0.0028, z + (w - 0.0002) * 0.68 * Math.sin(a), 0.0014, { n: 9 })); }
  const top = z + (w + 0.003) * 0.72;
  k.add(IRON, turned([[0.0072, top - 0.002], [0.0072, top + 0.001], [0.0052, top + 0.0035], [0.0048, top + 0.018], [0.0066, top + 0.0212], [0.0078, top + 0.0245]], [x, y + 0.01, 0], 32));
  k.add(SHADE, turned([[0.0062, top + 0.0243], [0, top + 0.0243]], [x, y + 0.01, 0], 24)); k.add('brass', hoop(x, y + 0.01, top + 0.0245, 0.0072, 0.0009, 'z', { n: 34 }), hoop(x, y + 0.01, top + 0.0035, 0.0056, 0.0009, 'z', { n: 30 }));
  // Tuyaux vers les bouées.
  k.add('metal#c8713e', tube([[x + 0.0215, y + 0.012, z + 0.0125], [x + 0.03, y + 0.0165, z + 0.0155], [x + 0.036, y + 0.03, z + 0.011], [x + 0.0345, y + 0.046, 0.034]], 0.0018, { step: 0.0025, sides: 9 }));
}

/** Le viaduc : arcade basse, tablier, garde-corps du fond. */
function viaduct(k) {
  const L = LEFT + 0.002, R = LANE.right - 0.002;
  k.add('matte#c9d3e2', box(L, 1.227, 0.036, 0.3, 1.43, 0.0382, 0.012)); k.add('matte#c9a274', box(0.3, 1.227, 0.036, R, 1.43, 0.0382, 0.012));
  k.add(STONE, box(0.1, 1.2745, 0.0505, 0.5, 1.337, 0.056, 0.008));
  k.add(PALE, box(0.1, 1.2715, 0.0535, 0.5, 1.2765, 0.0572, 0.008));
  k.add('matte#7d6c5a', box(0.1, 1.2785, 0.0556, 0.5, 1.3345, 0.05615, 0.01));
  const n = 16, s = 0.4 / n;
  for (let i = 0; i < n; i++) { const x0 = 0.1 + i * s, m = x0 + s / 2, w = s * 0.36, o = [[x0, 0.0382], [m - w, 0.0382], [m - w, 0.0425]]; for (let j = 1; j < 10; j++) { const a = Math.PI * (1 - j / 10); o.push([m + w * Math.cos(a), 0.0425 + w * 0.82 * Math.sin(a)]); } o.push([m + w, 0.0425], [m + w, 0.0382], [x0 + s, 0.0382], [x0 + s, 0.0515], [x0, 0.0515]); k.add(i % 2 ? STONE : PALE, standing(o, 1.2745, 0.004, { bevel: 0.0003 })); k.add(SHADE, box(m - w, 1.281, 0.0382, m + w, 1.2822, 0.0505, 0.01)); }
  // Neige à l'ouest.
  for (let i = 0; i < 12; i++) k.add(SNOW, ball3(0.106 + i * 0.012, 1.2738, 0.0572, 0.0058 - i * 0.0002, { sy: 0.45, sz: 0.4, n: 10 }));
}
/** Le quai : planches, lisses de fonte, réverbères, marquise de verre et l'horloge (mobile). */
function quay(k) {
  const x = QUAI[0], z = 0.0805, half = 0.046, y0 = 1.1905, y1 = 1.2725;
  for (let i = 0; i < 13; i++) { const a = x - half + (i * 2 * half) / 13; k.add(i % 3 ? PLANK : 'wood#7a532d', box(a + 0.0002, y0, z - 0.0022, a + (2 * half) / 13 - 0.0002, y1, z - 0.0002, 0.02)); }
  k.add(NAVY, box(x - half, y1, z - 0.0055, x + half, y1 + 0.0012, z, 0.01), box(x - half, y0 + 0.002, z - 0.005, x + half, y0 + 0.005, z - 0.0024, 0.01)); k.add(GOLD, tube([[x - half, y1 + 0.0004, z + 0.0002], [x + half, y1 + 0.0004, z + 0.0002]], 0.0011, { sides: 7 }));
  for (const s of [-1, 1]) {
    for (const y of [1.231, 1.267]) { k.add(NAVY, turned([[0.0042, 0.0382], [0.0042, 0.041], [0.0024, 0.044], [0.0022, z - 0.013], [0.0038, z - 0.007], [0.0052, z - 0.0022]], [x + s * 0.038, y, 0], 20)); k.add(GOLD, hoop(x + s * 0.038, y, z - 0.0125, 0.0026, 0.0009, 'z', { n: 20 })); }
    // Lisse latérale et ses croisillons.
    const px = x + s * (half - 0.0012); k.add(NAVY, tube([[px, y0 + 0.002, z + 0.0165], [px, y1 - 0.006, z + 0.0165]], 0.0013, { sides: 8 }));
    for (let i = 0; i < 6; i++) { const y = y0 + 0.003 + i * 0.0142; k.add(NAVY, turned([[0.0016, z], [0.0011, z + 0.003], [0.0011, z + 0.0155]], [px, y, 0], 10)); if (i < 5) k.add(OLD, tube([[px, y, z + 0.002], [px, y + 0.0142, z + 0.0155]], 0.0011, { sides: 6 }), tube([[px, y, z + 0.0155], [px, y + 0.0142, z + 0.002]], 0.0011, { sides: 6 })); }
  }
  for (const [a, b, foot, h] of GLOBES) {
    k.add(NAVY, turned([[0.0036, foot], [0.0036, foot + 0.002], [0.0019, foot + 0.005], [0.0014, h - 0.011], [0.0026, h - 0.0075], [0.0036, h - 0.0062]], [a, b, 0], 16));
    k.add('glow#ffd79a', turned([[0.0034, h - 0.006], [0.0046, h + 0.0036], [0.002, h + 0.0046]], [a, b, 0], 6, 0.0001)); k.add(NAVY, turned([[0.0054, h + 0.0036], [0.0032, h + 0.0062], [0.001, h + 0.008], [0.0014, h + 0.0095], [0, h + 0.0108]], [a, b, 0], 12));
  }
  // Une malle et un carton à chapeau attendent.
  k.add('wood#7a3a1c', box(x + 0.0205, 1.2435, z, x + 0.0345, 1.2535, z + 0.0085, 0.006)); for (const u of [0.0235, 0.0315]) k.add(GOLD, box(x + u - 0.0009, 1.2431, z, x + u + 0.0009, 1.2539, z + 0.0089)); k.add(RED, turned([[0.0046, z + 0.0087], [0.0046, z + 0.0135], [0.0051, z + 0.0137], [0.0051, z + 0.0155], [0, z + 0.0157]], [x + 0.0285, 1.2485, 0], 24));
}
/** La porte de la ville : murailles de brique et de pierre alternées, créneaux ; le train y entre. */
function gate(k) {
  const x0 = 0.5, x1 = LANE.right - 0.003, y0 = 1.272, y1 = 1.362, z0 = 0.0382;
  for (let r = 0; r < 14; r++) { const [a, b, kind] = r % 2 ? [z0 + r * 0.0056 + 0.0024, z0 + (r + 1) * 0.0056, BRICK] : [z0 + r * 0.0056, z0 + (r + 1) * 0.0056 + 0.0024, WALLS]; k.add(kind, box(x0, y0, a, x1, y1, b, 0.007)); }
  for (const [x, y, h] of [[x0 + 0.002, y0 + 0.001, 0.096], [x0 + 0.002, y1 - 0.001, 0.106]]) { for (let r = 0; r < 7; r++) { const s = h / 7, a = z0 + r * s; k.add(WALLS, turned([[0.0145, a], [0.0145, a + s * 0.72]], [x, y, 0], 26, 0.0002)); k.add(BRICK, turned([[0.0147, a + s * 0.72], [0.0147, a + s]], [x, y, 0], 26, 0.0002)); } k.add(STONE, turned([[0.0145, z0 + h], [0.0162, z0 + h + 0.0022], [0.0162, z0 + h + 0.0045], [0.013, z0 + h + 0.005], [0, z0 + h + 0.005]], [x, y, 0], 26)); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; k.add(WALLS, box(x + 0.0135 * Math.cos(a) - 0.0022, y + 0.0135 * Math.sin(a) - 0.0022, z0 + h + 0.004, x + 0.0135 * Math.cos(a) + 0.0022, y + 0.0135 * Math.sin(a) + 0.0022, z0 + h + 0.0102)); } }
  for (let i = 0; i < 8; i++) k.add(WALLS, box(x0 + 0.016 + i * 0.0092, y0, z0 + 0.0784, x0 + 0.0212 + i * 0.0092, y0 + 0.004, z0 + 0.086));
  for (let i = 0; i < 6; i++) k.add(WALLS, box(x0 - 0.0005, y0 + 0.018 + i * 0.0095, z0 + 0.0784, x0 + 0.0035, y0 + 0.0234 + i * 0.0095, z0 + 0.086));
  // Les deux bouches du viaduc, tournées vers le milieu.
  for (const [x, y, turn] of [[0.1025, 1.3085, Math.PI / 2], [0.4995, 1.3142, -Math.PI / 2]]) { const q = arch(k, { x, y, z: 0.0558, w: 0.0185, h: 0.029, t: 0.005, d: 0.004, turn: turn, kinds: x < 0.3 ? [STONE, STONE2] : [BRICK, WALLS] }); const g = standing(q.hollow.map(([a, b]) => [AXIS + a, b]), 0, 0.0004, { bevel: 0 }); g.rotateY(turn); const v = V(x + (x < 0.3 ? 0.0004 : -0.0004), y, 0.0558); k.add(SHADE, g.translate(v.x, v.y, v.z)); }
}

/** Constantinople au couchant : maisons, coupoles de plomb, minarets fins ; fenêtres allumées. */
function skyline(k) {
  const z0 = 0.0382; let seed = 19; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const TONES = [PLASTER, 'matte#d9a878', 'matte#c98a62', 'matte#e6c294', 'matte#b87a5a'];
  const win = (x, y, z) => k.add('glow#ffcf80', box(x - 0.0011, y - 0.0005, z - 0.0016, x + 0.0011, y + 0.0003, z + 0.0016));
  for (let r = 0; r < 3; r++) for (let x = 0.335 + r * 0.004; x < 0.486; ) { const w = 0.0095 + 0.007 * rnd(), h = 0.012 + 0.012 * rnd() + r * 0.0125, y = 1.352 + r * 0.0135; k.add(TONES[Math.floor(rnd() * 5)], box(x, y, z0, x + w, y + 0.012, z0 + h, 0.01)); k.add('matte#9a4a30', standing([[x - 0.0007, z0 + h], [x + w + 0.0007, z0 + h], [x + w * 0.72, z0 + h + 0.0042], [x + w * 0.28, z0 + h + 0.0042]], y - 0.0005, 0.0125, { bevel: 0.0002 })); for (let i = 0; i < 2; i++) if (rnd() > 0.35) win(x + w * (0.3 + 0.4 * i), y, z0 + h - 0.0045); x += w + 0.0006; }
  const drum = (x, y, r, z, n = 12) => {
    k.add(PLASTER, turned([[r * 1.06, z0], [r * 1.06, z - r * 0.22], [r * 1.1, z - r * 0.18], [r * 1.0, z - r * 0.12], [r * 1.0, z + r * 0.1], [r * 1.05, z + r * 0.14]], [x, y, 0], 40));
    for (let i = 0; i < n; i++) { const a = Math.PI + (Math.PI * (i + 0.5)) / n; k.add('glow#ffcf80', ball3(x + r * Math.cos(a), y + r * Math.sin(a), z, r * 0.062, { sz: 1.5, n: 8 })); }
    k.add(LEADEN, turned(Array.from({ length: 12 }, (_, i) => { const a = (i / 11) * Math.PI * 0.5; return [r * 1.01 * Math.cos(a), z + r * 0.14 + r * 0.8 * Math.sin(a)]; }), [x, y, 0], 40, 0.0001));
    k.add(GOLD, turned([[r * 0.09, z + r * 0.93], [r * 0.05, z + r * 1.02], [r * 0.1, z + r * 1.1], [r * 0.03, z + r * 1.2], [0, z + r * 1.42]], [x, y, 0], 10));
  };
  const minaret = (x, y, h, r = 0.0034) => { k.add(PALE, turned([[r * 1.5, z0], [r * 1.5, z0 + h * 0.22], [r, z0 + h * 0.27], [r * 0.92, z0 + h * 0.6], [r * 1.75, z0 + h * 0.63], [r * 1.75, z0 + h * 0.655], [r * 0.86, z0 + h * 0.656], [r * 0.8, z0 + h * 0.8]], [x, y, 0], 20)); k.add(LEADEN, turned([[r * 1.05, z0 + h * 0.795], [r * 0.5, z0 + h * 0.9], [0, z0 + h * 0.985]], [x, y, 0], 18)); k.add(GOLD, turned([[r * 0.2, z0 + h * 0.97], [r * 0.24, z0 + h], [0, z0 + h * 1.05]], [x, y, 0], 8)); };
  drum(0.4185, 1.407, 0.0245, 0.096, 14); drum(0.388, 1.399, 0.0125, 0.078, 8); drum(0.449, 1.399, 0.0125, 0.078, 8); drum(0.4185, 1.389, 0.0145, 0.081, 9);
  drum(0.543, 1.408, 0.017, 0.098, 9); drum(0.48, 1.413, 0.013, 0.083, 8);
  for (const [x, y, h] of [[0.379, 1.392, 0.118], [0.458, 1.392, 0.118], [0.3725, 1.42, 0.126], [0.4645, 1.42, 0.126], [0.5185, 1.418, 0.128], [0.5685, 1.418, 0.128], [0.3445, 1.418, 0.088]]) minaret(x, y, h);
}
/** Coffrets des deux cibles des flancs. */
function frames(k) {
  for (const [q, s] of [[TELEGRAPHE, -1], [HORLOGE, 1]]) {
    const a = q.x + s * 0.0028, b = s < 0 ? LEFT - 0.0004 : RIGHT + 0.001;
    k.add('wood#4a2412', box(Math.min(a, b), q.y0 - 0.002, 0, Math.max(a, b), q.y1 + 0.002, 0.0318)); k.add('brass', box(Math.min(a - s * 0.0012, b), q.y0 - 0.003, 0.0318, Math.max(a - s * 0.0012, b), q.y1 + 0.003, 0.0338));
    for (const y of [q.y0 + 0.007, q.y1 - 0.007]) k.add(s < 0 ? 'matte#e9f2ee' : GOLD, turned([[0.0034, 0.0338], [0.0036, 0.0365], [0.0022, 0.0378], [0.0032, 0.0395], [0.0016, 0.042], [0, 0.0424]], [(a + b) / 2, y, 0], 16));
  }
  void sector; void cyl;
}
