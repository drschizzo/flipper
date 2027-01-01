// Identité : Point, ligne, plan (`?table=dessau&libre`). Une seule idée, et c'est le titre : un point, rouge, énorme ; une ligne, noire, d'un
// bord à l'autre ; un plan, jaune, dont la pointe est entre les batteurs. Rien d'autre ne parle aussi fort.
import { AXIS, X, mirror } from '../../kit/cabinet.js';
import { apron, around, bulbs, cards, disc, edges, house, labels, pads, pits, shape, title } from '../../view/maison.js';
import { pull } from '../../view/serigraphie.js';
import { V, ball3, plate } from '../../view/geo.js';
import { ccw } from '../../view/parts.js';
import { CIRCLES, GRID, POINT, SQUARE } from './plan.js';
import { C, INSERTS as WAS } from './look.js';
import { live as before } from './live.js';

export { hush, nest } from '../../view/maison.js';
export const FLIPPER = { cap: '#d3281a', band: '#14130f', hub: 'steel', spinner: '#14130f' };
export const plates = { gold: '#f4b90e', won: ['#d3281a', '#5a0d06'], empty: ['#1d4ea3', '#0a1f45'], ...house };
export const INSERTS = bulbs(WAS, /exterieur|chaud|point|extra|forme-2|carre/);
const INKS = {
  creme: { hex: '#f3ecdc', lays: 0.98, off: [0.35, -0.2] }, or: { hex: '#f5b90c', lays: 0.97, off: [-0.4, 0.15] }, ciel: { hex: '#1c4fa6', lays: 0.96, off: [0.3, 0.35] },
  rouge: { hex: '#d4281a', lays: 0.97, off: [-0.3, -0.35] }, nuit: { hex: '#14130f', lays: 0.98 },
};
export const rails = { wire: 'rouge', trim: 'ciel' }; // fils laqués et cadre teinté
export const HEX = Object.fromEntries(Object.entries(INKS).map(([k, { hex }]) => [k, hex])), both = [(x) => x, mirror];
/** Une bande droite de `a` à `b`, épaisse de `w`. */
const bar = (g, [x0, y0], [x1, y1], w, c) => { const l = Math.hypot(x1 - x0, y1 - y0), u = (-(y1 - y0) / l) * (w / 2), v = ((x1 - x0) / l) * (w / 2); shape(g, [[x0 + u, y0 + v], [x1 + u, y1 + v], [x1 - u, y1 - v], [x0 - u, y0 - v]], c); };
const pie = (g, x, y, r, a0, a1, c) => { g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, a0, a1); g.closePath(); g.fillStyle = c; g.fill(); };
const NAMES = { 'orbite-g': 'FROID', point: 'LE POINT', diagonale: 'DIAGONALE', grille: 'GRILLE', droite: 'DROITE', bouee: ['CERCLES', -0.003, -0.018], 'orbite-d': 'CHAUD' };
function paint(d) {
  const { g } = d;
  g.fillStyle = 'creme'; g.fillRect(-0.02, -0.06, 0.7, 1.4);
  // ── Le haut : trois grands quartiers, du froid au chaud.
  shape(g, [[-0.02, 0.655], [0.15, 0.655], [0.15, 1.34], [-0.02, 1.34]], 'ciel'); shape(g, [[0.44, 0.655], [0.6, 0.655], [0.6, 1.34], [0.44, 1.34]], 'rouge'); pie(g, 0.15, 0.93, 0.19, -Math.PI / 2, Math.PI / 2, 'or'); pie(g, 0.44, 1.12, 0.17, Math.PI / 2, 1.5 * Math.PI, 'nuit'); pie(g, 0.44, 0.78, 0.085, Math.PI / 2, 1.5 * Math.PI, 'ciel'); disc(g, 0.07, 1.06, 0.06, 'creme'); disc(g, 0.5, 0.955, 0.05, 'or');
  for (let i = 0; i < 5; i++) bar(g, [0.19, 0.7 + i * 0.019], [0.335, 0.7 + i * 0.019], 0.0065, 'nuit');
  // ── Le plan : un triangle jaune, pointe en bas.
  shape(g, [[-0.02, 0.655], [0.6, 0.655], [0.6, 0.5], [AXIS, -0.06], [-0.02, 0.5]], 'or');
  // ── Le bas : à gauche le bleu qui se retire, à droite des arcs.
  shape(g, [[-0.02, -0.06], [AXIS - 0.03, -0.06], [-0.02, 0.235]], 'ciel'); for (const [r, c] of [[0.235, 'rouge'], [0.185, 'creme'], [0.135, 'nuit'], [0.085, 'creme']]) pie(g, 0.55, 0.0, r, Math.PI / 2, Math.PI, c); shape(g, [[0.55, -0.06], [0.6, -0.06], [0.6, 0.3], [0.55, 0.3]], 'nuit');
  // ── Le point.
  disc(g, ...C, 0.187, 'rouge');
  // ── La ligne.
  bar(g, [-0.03, 0.262], [0.6, 0.632], 0.03, 'nuit'); bar(g, [0.0, 0.627], [0.17, 0.5], 0.009, 'nuit'); bar(g, [0.395, 0.28], [0.56, 0.377], 0.009, 'ciel');
  // ── La fenêtre : le même tableau, en petit.
  disc(g, ...C, 0.122, 'creme'); disc(g, ...C, 0.1185, 'nuit'); disc(g, ...C, 0.0845, 'creme'); disc(g, ...C, 0.0805, 'nuit'); disc(g, ...C, 0.0765, 'creme'); disc(g, ...C, 0.0575, 'nuit'); disc(g, ...C, 0.054, 'creme');
  g.save(); g.beginPath(); g.arc(...C, 0.054, 0, 7); g.clip(); shape(g, [[C[0] - 0.06, C[1] + 0.06], [C[0] + 0.06, C[1] + 0.06], [C[0], C[1] - 0.054]], 'or'); disc(g, C[0] + 0.006, C[1] + 0.008, 0.0235, 'rouge'); bar(g, [C[0] - 0.06, C[1] - 0.03], [C[0] + 0.06, C[1] + 0.036], 0.008, 'nuit'); pie(g, C[0] - 0.03, C[1] - 0.027, 0.02, 0.5, 0.5 + Math.PI, 'ciel'); g.restore();
  // ── Le terrain.
  edges(d, { strip: 'rouge', dot: 'creme', marks: ['or', 'creme'] });
  shape(g, [[POINT.x - 0.0315, 0.715], [POINT.x + 0.0315, 0.715], [POINT.x + 0.0315, POINT.back], [POINT.x - 0.0315, POINT.back]], 'nuit'); shape(g, [[GRID.x - 0.0285, 0.65], [GRID.x + 0.0285, 0.65], [GRID.x + 0.0285, GRID.back], [GRID.x - 0.0285, GRID.back]], 'nuit');
  shape(g, [[SQUARE.x - 0.028, SQUARE.y - 0.028], [SQUARE.x + 0.028, SQUARE.y - 0.028], [SQUARE.x + 0.028, SQUARE.y + 0.028], [SQUARE.x - 0.028, SQUARE.y + 0.028]], 'creme');
  pits(d, [POINT, GRID]); pads(d, CIRCLES, 'creme', 'ciel');
  title(d, 'POINT, LIGNE,', 'PLAN'); labels(d, WAS, NAMES);
  ['COULEURS', 'CERCLES', 'BALANCE', 'POINTES', 'ROSE', 'TABLEAU'].forEach((s, i) => around(d, s, C, WAS.find((q) => q.name === `mission-${i + 1}`), 0.1125, 0.0042, 'creme', true));
}
export const art = () => pull({ inks: INKS, paint, seed: 1926 });
export const plastics = () => pull({ inks: INKS, height: 2048, paint: ({ g }) => { g.fillStyle = 'creme'; g.fillRect(-0.02, -0.06, 0.7, 1.4); for (let j = 0; j < 26; j++) for (let i = 0; i < 16; i++) { const x = i * 0.04, y = 0.34 + j * 0.04, k = (i * 5 + j * 3) % 6, q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => [x + u * 0.04, y + v * 0.04]); if (k === 0) shape(g, q, 'nuit'); if (k === 1) shape(g, [q[0], q[1], q[2]], 'or'); if (k === 2) pie(g, x, y, 0.04, 0, Math.PI / 2, 'rouge'); if (k === 3) disc(g, x + 0.02, y + 0.02, 0.016, 'ciel'); if (k === 4) for (let n = 0; n < 3; n++) bar(g, [x, y + 0.007 + n * 0.013], [x + 0.04, y + 0.007 + n * 0.013], 0.005, 'nuit'); } } });
export const apronInk = () => apron(HEX, 'POINT, LIGNE, PLAN', 'DESSAU · 1926', (g) => { g.fillStyle = HEX.creme; g.fillRect(-0.02, -0.06, 0.7, 0.2); const S = 0.0485; for (let j = 0; j < 4; j++) for (let i = -6; i < 6; i++) { const x = AXIS + i * S, y = -0.055 + j * S, k = (i * 5 + j * 3 + 36) % 7, q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => [x + u * S, y + v * S]); if (k === 0) shape(g, q, HEX.ciel); if (k === 0 || k === 3) pie(g, x + S / 2, y, S / 2, 0, Math.PI, HEX[k ? 'nuit' : 'or']); if (k === 1) shape(g, [q[0], q[1], q[2]], HEX.or); if (k === 2) { shape(g, q, HEX.nuit); pie(g, x, y, S, 0, Math.PI / 2, HEX.rouge); } if (k === 4) for (let n = 0; n < 4; n++) bar(g, [x, y + 0.0062 + n * 0.0122], [x + S, y + 0.0062 + n * 0.0122], 0.006, HEX.nuit); if (k === 5) { shape(g, q, HEX.rouge); disc(g, x + S / 2, y + S / 2, 0.0165, HEX.creme); } if (k === 6) shape(g, [q[1], q[2], q[3]], HEX.ciel); } });
export const cardsInk = () => cards(HEX, [
  [['PENCHEZ', 'LA', 'LIGNE'], (g, x, y) => { bar(g, [x - 0.0145, y - 0.006], [x + 0.0145, y + 0.0035], 0.0026, HEX.creme); disc(g, x + 0.0045, y + 0.0066, 0.0052, HEX.creme); shape(g, [[x - 0.0062, y - 0.0125], [x + 0.0062, y - 0.0125], [x, y - 0.0028]], HEX.creme); }],
  [['REJOUEZ', 'LES TROIS', 'FORMES'], (g, x, y) => { shape(g, [[x - 0.0068, y + 0.0015], [x + 0.0068, y + 0.0015], [x, y + 0.0135]], HEX.creme); g.fillStyle = HEX.creme; g.fillRect(x - 0.0132, y - 0.0115, 0.0108, 0.0108); disc(g, x + 0.0076, y - 0.0061, 0.0058, HEX.creme); }],
]);
/** Bas de table : le cercle, le carré, le triangle, en volumes, sur chaque contre-pente. */
export function live(stage) {
  const run = before(stage), [red, blue, yellow] = ['#d4281a', '#1c4fa6', '#f5b90c'].map((c) => stage.mat(c, { rough: 0.16 }));
  for (const m of both) {
    const s = m === mirror ? -1 : 1, P = (u, y) => [m(X(u)), y];
    stage.add(ball3(...P(-0.1185, 0.2455), 0.0455, 0.0128, { sz: 0.75, n: 40 }), red);
    const [x, y] = P(-0.1325, 0.2755), a = s * 0.36, sq = (r) => [0, 1, 2, 3].map((i) => [x + r * Math.cos(a + Math.PI / 4 + (i * Math.PI) / 2), y + r * Math.sin(a + Math.PI / 4 + (i * Math.PI) / 2)]); stage.add(plate(ccw(sq(0.0138)), 0.0416, 0.0125, { bevel: 0.0005 }), blue);
    const [u, v] = P(-0.139, 0.304); stage.add(plate(ccw([[u - 0.0078, v - 0.0075], [u + 0.0078, v - 0.0075], [u, v + 0.0095]]), 0.0416, 0.0095, { bevel: 0.0005 }), yellow); void V;
  }
  return run;
}
