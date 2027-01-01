// Identité : Don Quichotte (`?table=quichotte&libre`). Une seule idée : le moulin est bien un géant. La fenêtre est son visage, au moyeu ;
// ses quatre bras entoilés prennent la table d'un coin à l'autre.
import { AXIS, LEFT, RIGHT, X, mirror } from '../../kit/cabinet.js';
import { apron, around, bulbs, cards, disc, edges, house, labels, lane, pads, pits, ring, shape, taper, title } from '../../view/maison.js';
import { pull } from '../../view/serigraphie.js';
import { V, ball3, fuse, hoop, tube, turned } from '../../view/geo.js';
import { smooth } from '../vague/estampe.js';
import { FLOCK, INN, LANCE, MILL, MILLS, SANCHO, SUN } from './plan.js';
import { INSERTS as WAS } from './look.js';
import { live as before } from './live.js';

export { hush, nest } from '../../view/maison.js';
export const FLIPPER = { cap: '#b8361f', band: '#f4e7c8', hub: 'brass', spinner: '#b8361f' };
export const plates = { gold: '#e9ab3f', won: ['#b8361f', '#5c1408'], empty: ['#2f6d9c', '#10304a'], ...house };
export const INSERTS = bulbs(WAS, /exterieur|moulin|lice|extra|folie-[6-9]/);
const INKS = {
  creme: { hex: '#f4e7c8', lays: 0.97, off: [0.35, -0.2] }, or: { hex: '#e8a636', lays: 0.96, off: [-0.4, 0.15] }, ciel: { hex: '#3d86b0', lays: 0.94, off: [0.3, 0.35] },
  rouge: { hex: '#b8351d', lays: 0.96, off: [-0.3, -0.35] }, nuit: { hex: '#2b1713', lays: 0.97 },
};
export const rails = { wire: 'creme', trim: 'ciel' }; // fils laqués et cadre teinté
export const HEX = Object.fromEntries(Object.entries(INKS).map(([k, { hex }]) => [k, hex])), C = [SUN.x, SUN.y], both = [(x) => x, mirror];
/** Une aile : le longeron, le treillis, la toile sur les deux tiers. */
function wing(g, a, r0, r1, w) {
  const p = (r, k) => [C[0] + r * Math.cos(a) - k * Math.sin(a), C[1] + r * Math.sin(a) + k * Math.cos(a)], q = (r, s, k, l, c) => shape(g, [p(r, k), p(s, k), p(s, l), p(r, l)], c), n = 7, b = (r1 - r0) / n;
  q(0.08, r1 + 0.012, -0.0135, 0.0135, 'nuit'); q(r0 - 0.006, r1 + 0.006, -w - 0.006, w * 0.42 + 0.006, 'nuit');
  for (let i = 0; i < n; i++) { const s = r0 + i * b; for (let j = 0; j < 3; j++) q(s + 0.0028, s + b - 0.0028, -w + (j * w) / 3 + 0.0022, -w + ((j + 1) * w) / 3 - 0.0022 - (j === 2 ? 0.004 : 0), i === 1 || i === 4 ? 'rouge' : 'creme'); q(s + 0.0028, s + b - 0.0028, 0.0085, w * 0.42, 'bois'); }
  q(0.08, r1 + 0.008, -0.0065, 0.0065, 'or');
}
const NAMES = { mouton: ['MOUTONS', 0.027, -0.0215], chevauchee: 'CHEVAUCHÉE', lice: 'LA LICE', petits: 'MOULINS', moulin: 'GÉANT ?', livre: 'ROMANS', sierra: 'SIERRA', auberge: 'AUBERGE', 'orbite-d': 'TOBOSO' };
function paint(d) {
  const { g } = d;
  g.fillStyle = 'ciel'; g.fillRect(-0.02, -0.06, 0.7, 1.4);
  // ── Les nuages de la Manche, à plat, puis la plaine et ses sillons.
  for (const [x, y, s] of [[0.06, 0.63, 1], [0.47, 0.62, 1.1], [0.27, 0.665, 1.1], [0.1, 1.09, 1.1], [0.42, 1.07, 1.2], [0.24, 1.14, 1], [0.44, 0.9, 0.9], [0.12, 0.86, 0.8]]) { for (const [u, v, r] of [[-0.05, 0.004, 0.016], [-0.022, 0.013, 0.024], [0.014, 0.016, 0.028], [0.046, 0.006, 0.018]]) disc(g, x + u * s, y + v * s, r * s, 'creme'); shape(g, [[x - 0.09 * s, y - 0.011 * s], [x + 0.085 * s, y - 0.011 * s], [x + 0.065 * s, y + 0.006 * s], [x - 0.07 * s, y + 0.006 * s]], 'creme'); }
  shape(g, [[-0.02, -0.06], [0.6, -0.06], [0.6, 0.4], ...smooth([[0.6, 0.41], [0.45, 0.4], [AXIS, 0.43], [0.12, 0.395], [-0.02, 0.415]], 40)], 'or');
  for (let i = -9; i <= 9; i++) shape(g, taper([[AXIS + i * 0.07, -0.06], [AXIS + i * 0.021, 0.405]], 0.022, 0.003), i % 2 ? 'rouge' : 'bois');
  // ── Le géant.
  for (const k of [0, 1, 2, 3]) wing(g, (57 + k * 90) * Math.PI / 180, 0.135, 0.44, 0.078);
  ring(g, C, WAS, { R: 0.1015, out: 0.131 }); disc(g, ...C, 0.0945, 'rouge'); disc(g, ...C, 0.0915, 'nuit');
  for (let i = 0; i < 24; i++) { const a = ((i + 0.5) / 24) * 2 * Math.PI; if (Math.sin(a) > -0.3) { const p = (r, t) => [C[0] + r * Math.cos(a + t), C[1] + r * Math.sin(a + t)]; shape(g, [p(0.064, -0.09), p(0.086, 0), p(0.064, 0.09)], i % 2 ? 'or' : 'rouge'); } }
  disc(g, ...C, 0.0605, 'or'); disc(g, ...C, 0.0565, 'nuit'); disc(g, ...C, 0.053, 'creme');
  for (const s of [-1, 1]) { const x = C[0] + s * 0.0185, y = C[1] + 0.0095; disc(g, x, y, 0.0115, 'nuit'); disc(g, x, y, 0.009, 'or'); disc(g, x - s * 0.002, y - 0.001, 0.0042, 'nuit'); shape(g, [[x - s * 0.0145, y + 0.0035], [x + s * 0.0175, y + 0.0155], [x + s * 0.0155, y + 0.021], [x - s * 0.0135, y + 0.0115]], 'rouge'); disc(g, C[0] + s * 0.032, C[1] - 0.0105, 0.0062, 'rouge'); }
  shape(g, [[C[0] - 0.0045, C[1] + 0.008], [C[0] + 0.0045, C[1] + 0.008], [C[0] + 0.0078, C[1] - 0.0075], [C[0] - 0.0078, C[1] - 0.0075]], 'or');
  for (const s of [-1, 1]) shape(g, taper(smooth([[C[0], C[1] - 0.0125], [C[0] + s * 0.014, C[1] - 0.0175], [C[0] + s * 0.029, C[1] - 0.0175], [C[0] + s * 0.036, C[1] - 0.0075]], 24), 0.0105, 0.001), 'nuit'); shape(g, [[C[0] - 0.014, C[1] - 0.0235], [C[0] + 0.014, C[1] - 0.0235], [C[0] + 0.0095, C[1] - 0.033], [C[0] - 0.0095, C[1] - 0.033]], 'rouge');
  // ── Le terrain.
  edges(d, { strip: 'rouge', dot: 'or', marks: ['or', 'rouge'] });
  shape(g, [[X(-0.185), 0.724], [X(-0.062), 0.724], [X(-0.062), 0.768], [X(-0.185), 0.768]], 'nuit'); for (const [r, c] of [[0.0185, 'creme'], [0.0135, 'rouge'], [0.008, 'creme'], [0.0035, 'rouge']]) disc(g, LANCE.at, LANCE.y, r, c);
  for (const [r, c] of [[0.0425, 'nuit'], [0.038, 'creme'], [0.033, 'nuit']]) disc(g, MILL.x, MILL.y, r, c); for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * Math.PI, p = (r, t) => [MILL.x + r * Math.cos(a + t), MILL.y + r * Math.sin(a + t)]; shape(g, [p(0.012, 0), p(0.03, -0.13), p(0.03, 0.13)], i % 2 ? 'or' : 'rouge'); }
  disc(g, SANCHO.x, SANCHO.y, 0.014, 'nuit'); disc(g, SANCHO.x, SANCHO.y, 0.011, 'or');
  pits(d, [INN]); pads(d, MILLS, 'creme', 'rouge'); d.path([[FLOCK.x, FLOCK.y0], [FLOCK.x, FLOCK.y1]]).stroke('nuit', 0.007); d.path([[X(0.0425), 0.7125], [X(0.0965), 0.7005]]).stroke('nuit', 0.0065);
  title(d, 'DON', 'QUICHOTTE'); labels(d, WAS, NAMES);
  ['MOUTONS', 'CENT BRAS', 'ADOUBÉ', 'PÉNITENCE', 'DULCINÉE', 'L’ÎLE'].forEach((s, i) => around(d, s, C, WAS.find((q) => q.name === `mission-${i + 1}`), 0.1188, 0.0044, 'creme', true));
}
export const art = () => pull({ inks: INKS, paint, seed: 1605 });
export const plastics = () => pull({ inks: INKS, height: 2048, paint: ({ g }) => { g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 1.4); for (let j = 0; j < 22; j++) for (let i = 0; i < 16; i++) { const x = (i + (j % 2) / 2) * 0.038, y = 0.37 + j * 0.036; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.5, p = (r, t) => [x + r * Math.cos(a + t), y + r * Math.sin(a + t)]; shape(g, [p(0.003, 0), p(0.015, -0.28), p(0.0155, 0.06)], (i + j) % 2 ? 'ciel' : 'rouge'); } } } });
export const apronInk = () => apron(HEX, 'DON QUICHOTTE', 'PLAINES DE LA MANCHE · 1605', (g) => { g.fillStyle = HEX.or; g.fillRect(-0.02, -0.06, 0.7, 0.2); for (let i = -12; i <= 12; i++) shape(g, taper([[AXIS + i * 0.062, -0.06], [AXIS + i * 0.036, 0.13]], 0.024, 0.01), HEX[i % 2 ? 'nuit' : 'rouge']); });
export const cardsInk = () => cards(HEX, [
  [['ATTAQUEZ', 'LE', 'MOULIN'], (g, x, y) => { shape(g, [[x - 0.0038, y + 0.001], [x + 0.0038, y + 0.001], [x + 0.0065, y - 0.0135], [x - 0.0065, y - 0.0135]], HEX.creme); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.6, p = (r, t) => [x + r * Math.cos(t) * Math.cos(a) - t * 0.01 * Math.sin(a), y + 0.003 + r * Math.sin(a) + t * 0.01 * Math.cos(a)]; shape(g, [p(0, 0), p(0.014, -0.22), p(0.0145, 0.18)], HEX.creme); } disc(g, x, y + 0.003, 0.0022, HEX.rouge); }],
  [['CHARGEZ', 'À LA', 'LANCE'], (g, x, y) => { shape(g, taper([[x - 0.0135, y - 0.0115], [x + 0.0145, y + 0.0125]], 0.0042, 0.0008), HEX.creme); shape(g, [[x - 0.0075, y - 0.001], [x - 0.0005, y - 0.0085], [x + 0.0018, y + 0.0018]], HEX.creme); shape(g, [[x + 0.0035, y + 0.0055], [x + 0.0085, y + 0.0095], [x - 0.0005, y + 0.0145], [x - 0.0015, y + 0.0095]], HEX.creme); }],
]);
/** Bas de table : sur chaque contre-pente, une rondache et la lance posée en travers. */
export function live(stage) {
  const run = before(stage), red = stage.mat('#b8351d', { rough: 0.35 }), wood = stage.mat('#f4e7c8', { rough: 0.5 }), { brass, steel } = stage;
  for (const m of both) {
    const x = m(X(-0.1205)), y = 0.2565;
    stage.add(tube([[m(X(-0.1055)), 0.231, 0.0505], [m(X(-0.1315)), 0.281, 0.0485], [m(X(-0.1405)), 0.3125, 0.0455]], (t) => 0.0021 * (1 - 0.35 * t), { sides: 12 }), wood); stage.add(turned([[0.0005, 0], [0.0026, 0.002], [0.0001, 0.014]], [0, 0, 0], 12).rotateX(-Math.PI / 2 - 0.1).rotateY(m === mirror ? -0.28 : 0.28).translate(...V(m(X(-0.1405)), 0.3125, 0.0455).toArray()), steel);
    stage.add(turned([[0.0172, 0], [0.0168, 0.0022], [0.009, 0.0048], [0, 0.0056]], [x, y, 0.0415], 48), red); stage.add(fuse(hoop(x, y, 0.0435, 0.0168, 0.0012, 'z', { n: 48 }), ball3(x, y, 0.0468, 0.0042, { sz: 0.7 }), ...Array.from({ length: 8 }, (_, i) => ball3(x + 0.0115 * Math.cos(i * 0.785), y + 0.0115 * Math.sin(i * 0.785), 0.0455, 0.0012, { n: 10 }))), brass);
  }
  return run;
}
