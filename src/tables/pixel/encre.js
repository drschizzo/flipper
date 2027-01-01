// Identité : Une pièce de plus (`?table=pixel&libre`). Une seule idée : le dernier boss. Un monstre de gros carrés tient toute la table :
// la dalle est sa visière, le tunnel sa gueule, et il est déjà assis sur le mur de briques.
import { AXIS, LEFT, RIGHT, X, mirror } from '../../kit/cabinet.js';
import { apron, bulbs, cards, disc, edges, house, labels, pads, pits, ring, shape, title } from '../../view/maison.js';
import { pull } from '../../view/serigraphie.js';
import { V, box, fuse } from '../../view/geo.js';
import { smooth } from '../vague/estampe.js';
import { BAY, BUMPERS, CAVE, COIN, DALLE, NODES, TUNNEL } from './plan.js';
import { INSERTS as WAS } from './look.js';
import { live as before } from './live.js';

export { hush, nest } from '../../view/maison.js';
export const FLIPPER = { cap: '#ffcf24', band: '#f4efe2', hub: 'chrome', spinner: '#ffcf24' };
export const plates = { gold: '#ffcf24', won: ['#d61f7c', '#650a3a'], empty: ['#2a2456', '#100d26'], ...house };
export const INSERTS = bulbs(WAS, /exterieur|brique|manette|extra|bouton/);
const INKS = {
  creme: { hex: '#f4efe2', lays: 0.97, off: [0.35, -0.2] }, or: { hex: '#ffc61e', lays: 0.96, off: [-0.4, 0.15] }, ciel: { hex: '#1fb3c4', lays: 0.95, off: [0.3, 0.35] },
  rouge: { hex: '#dc1f7e', lays: 0.96, off: [-0.3, -0.35] }, nuit: { hex: '#16122e', lays: 0.97 },
};
export const rails = { wire: 'rouge', trim: 'ciel' }; // fils laqués et cadre teinté
export const HEX = Object.fromEntries(Object.entries(INKS).map(([k, { hex }]) => [k, hex])), C = [TUNNEL.x, TUNNEL.y], both = [(x) => x, mirror];
const sq = (g, x, y, w, h, c) => shape(g, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c);
/** Un dessin en carrés : moitié gauche, la dernière colonne au milieu. */
const grid = (rows) => rows.flatMap((r, j) => [...r].flatMap((c, i) => (c === '.' ? [] : [[i - r.length + 1, -j, c], ...(i === r.length - 1 ? [] : [[r.length - 1 - i, -j, c]])])));
const BOSS = grid([
  '...##.........', '...###........', '....###.......', '.....##..#####', '...###########', '..############', '.#############', '##############', '##############', '##############', '##############', '##############',
  '.#############', '..############', '..############', '...###########', '....##########', '....###.######', '...###...###.#', '..###....##...',
]), SMALL = grid(['.#..', '..#.', '.###', '##.#', '####', '#.#.', '..#.'.replace('..#.', '.#..')]);
const NAMES = { 'orbite-g': 'CHAUFFE', vaisseau: 'ESCADRE', fente: ['PIÈCE', -0.0305, -0.006], brique: ['LE MUR', -0.0335, -0.006], echelle: ['ÉCHELLE', -0.0335, -0.006], manette: 'MANETTE', 'orbite-d': 'CHAUFFE' };
const bricks = (g, top, n, c) => { for (let j = 0; j < n; j++) for (let i = -1; i < 11; i++) { const x = i * 0.056 + (j % 2) * 0.028 + 0.002, y = top - (j + 1) * 0.026; sq(g, x, y, 0.0515, 0.0215, (i * 3 + j * 5) % 11 ? c[0] : c[1]); } };
function paint(d) {
  const { g } = d;
  g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 1.4);
  // ── Le ciel d'un premier niveau : gros nuages carrés.
  sq(g, -0.02, 0.66, 0.7, 0.7, 'ciel');
  for (const [x, y, k] of [[0.02, 1.09, 1], [0.27, 1.13, 1.1], [0.42, 1.0, 1], [0.34, 0.845, 0.9], [0.055, 0.985, 0.8], [0.44, 0.73, 0.8]]) for (const [u, v, w] of [[0, 0, 6], [1, 1, 4], [2, 2, 2]]) sq(g, x + u * 0.0155 * k, y + v * 0.0155 * k, w * 0.0155 * k, 0.0157 * k, 'creme');
  // ── Les étoiles, puis les briques.
  for (let i = 0; i < 70; i++) { const x = (i * 0.1373) % 0.56, y = 0.3 + ((i * 0.0917) % 0.36), s = i % 4 ? 0.0036 : 0.0072; sq(g, x, y, s, s, i % 3 ? 'ciel' : 'creme'); }
  bricks(g, 0.275, 13, ['or', 'bois']);
  // ── Le boss.
  const k = 0.0187, at = (i, j) => [AXIS + (i - 0.5) * k, 0.628 + j * k];
  for (const [e, c] of [[0.0085, 'nuit'], [0.0042, 'creme'], [0.0002, 'rouge']]) for (const [i, j] of BOSS) { const [x, y] = at(i, j); sq(g, x - e, y - e, k + 2 * e, k + 2 * e, c); }
  for (const [i, j] of BOSS) if ((Math.abs(i) * 7 + j * -5) % 9 === 4 && Math.abs(i) > 5) { const [x, y] = at(i, j); sq(g, x + 0.0048, y + 0.0048, k - 0.0096, k - 0.0096, 'nuit'); }
  for (const s of [-1, 1]) { const x = AXIS + s * 0.168, y = 0.487, q = 0.0125; sq(g, x - 2.5 * q, y - 2 * q, 5 * q, 4 * q, 'nuit'); sq(g, x - 2 * q, y - 1.5 * q, 4 * q, 3 * q, 'creme'); sq(g, x - q + (s < 0 ? q : -q), y - 1.5 * q, 2 * q, 2 * q, 'nuit'); }
  // La gueule : des dents carrées, puis la spirale.
  for (let i = -5; i <= 5; i++) for (const s of [-1, 1]) { const y = s > 0 ? 0.099 : -0.1135; if (Math.abs(i) < 5) sq(g, AXIS + i * 0.0215 - 0.0095, C[1] + y - Math.abs(i) * s * 0.0075, 0.019, 0.0145 + Math.abs(i) * 0.005, 'creme'); }
  disc(g, ...C, 0.0995, 'nuit'); ring(g, C, WAS, { R: 0.0705, out: 0.0905 }); disc(g, ...C, 0.0555, 'creme'); g.save(); g.beginPath(); g.arc(...C, 0.0525, 0, 7); g.clip();
  ['rouge', 'nuit', 'or', 'nuit', 'ciel', 'nuit', 'creme'].forEach((c, i) => { const r = 0.056 - i * 0.0078; sq(g, C[0] - r, C[1] - r, 2 * r, 2 * r, c); }); g.restore();
  const w = (DALLE.cols * DALLE.cell) / 2, h = (DALLE.rows * DALLE.cell) / 2; for (const [e, c] of [[0.0095, 'nuit'], [0.0065, 'creme'], [0.0042, 'nuit']]) sq(g, DALLE.x - w - e, DALLE.y - h - e, 2 * (w + e), 2 * (h + e), c);
  // ── Le terrain d'en haut : l'escadre, le labyrinthe, les deux manches.
  edges(d, { strip: 'rouge', dot: 'creme', marks: ['or', 'rouge'] });
  const zone = (pts) => shape(g, pts.map(([u, y]) => [X(u), y]), 'nuit');
  zone([[-0.222, 0.66], [-0.107, 0.66], [-0.107, 0.798], [-0.131, 0.852], [-0.222, 0.8]]); for (const c of [-1, 0, 1]) for (let i = 0; i < 5; i++) sq(g, BAY.x + c * BAY.pitch - 0.0025, 0.674 + i * 0.022, 0.005, 0.008, i % 2 ? 'ciel' : 'creme');
  zone([[-0.22, 0.85], [-0.177, 0.87], [-0.177, 0.912], [-0.132, 0.938], [-0.132, 1.0], [-0.038, 1.0], [-0.038, 0.938], [0.003, 0.912], [0.003, 0.87], [0.047, 0.846], [0.067, 0.78], [0.067, 0.67], [-0.107, 0.66], [-0.105, 0.8], [-0.128, 0.858]]);
  for (let i = 0; i < 9; i++) sq(g, X(-0.088 + i * 0.011) - 0.0022, 0.902 + 0.022 * Math.abs(((i % 4) - 2) / 2), 0.0044, 0.0044, 'or'); for (const [x, y] of NODES) { disc(g, x, y, 0.0135, 'ciel'); disc(g, x, y, 0.0105, 'nuit'); }
  pits(d, [COIN, CAVE]); pads(d, BUMPERS, 'creme', 'rouge');
  title(d, 'UNE PIÈCE', 'DE PLUS'); labels(d, WAS, NAMES);
}
export const art = () => pull({ inks: INKS, paint, seed: 1982 });
export const plastics = () => pull({ inks: INKS, height: 2048, paint: ({ g }) => { g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 1.4); const s = 0.0155; for (let j = 0; j < 55; j++) for (let i = 0; i < 37; i++) { const c = ['ciel', null, 'rouge', null][(i + j) % 4]; if (c) sq(g, i * s, 0.36 + j * s, s * 0.9, s * 0.9, c); } } });
export const apronInk = () => apron(HEX, 'UNE PIÈCE DE PLUS', 'SALLE D’ARCADE · 1982', (g) => { for (let n = 0; n < 7; n++) for (const [j0] of [[0], [1], [2]]) for (const [i, j] of SMALL) sq(g, 0.03 + n * 0.08 + (j0 % 2) * 0.04 + i * 0.0052, 0.112 - j0 * 0.045 + j * 0.0052, 0.0053, 0.0053, HEX[['rouge', 'ciel', 'or'][(n + j0) % 3]]); });
export const cardsInk = () => cards(HEX, [
  [['CASSEZ', 'LE', 'MUR'], (g, x, y) => { for (let j = 0; j < 3; j++) for (let i = 0; i < 2 + (j % 2); i++) { const w = 0.0108, u = x - ((2 + (j % 2)) * w) / 2 + i * w; sq(g, u + 0.0006, y - 0.0095 + j * 0.0066, w - 0.0012, 0.0054, HEX.creme); } }],
  [['GLISSEZ', 'UNE', 'PIÈCE'], (g, x, y) => { disc(g, x, y, 0.0135, HEX.creme); disc(g, x, y, 0.0107, HEX.rouge); disc(g, x, y, 0.0092, HEX.creme); sq(g, x - 0.0017, y - 0.0058, 0.0034, 0.0116, HEX.rouge); }],
]);
/** Bas de table : deux petits monstres de cubes, en escalier sur chaque contre-pente. */
export function live(stage) {
  const run = before(stage), mats = [stage.mat('#ffc61e', { rough: 0.25 }), stage.mat('#1fb3c4', { rough: 0.25 })];
  for (const m of both) [[-0.1205, 0.2555, 0.0044], [-0.1365, 0.2945, 0.0031]].forEach(([u, y, s], n) => {
    const g = stage.group(V(m(X(u)), y, 0.0415)); stage.add(fuse(...SMALL.map(([i, j]) => box(AXIS + (i - 0.46) * s, (j + 2.54) * s, 0, AXIS + (i + 0.46) * s, (j + 3.46) * s, s * 1.1))), mats[n], g);
  });
  return run;
}
