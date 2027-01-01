// Identité : Baba Yaga (`?table=yaga&libre`). Une seule idée : la maison vous enjambe. L'isba est là-haut ; ses deux pattes de poule, peintes,
// descendent de part et d'autre de la mare, et ses griffes se posent sous les batteurs.
import { AXIS, X, mirror } from '../../kit/cabinet.js';
import { apron, around, bulbs, cards, disc, edges, house, labels, pads, pits, ring, shape, taper, title } from '../../view/maison.js';
import { pull } from '../../view/serigraphie.js';
import { V, ball3, fuse, turned } from '../../view/geo.js';
import { smooth } from '../vague/estampe.js';
import { BOUEES, FOUR, NID, NIDS, SOUCHE } from './plan.js';
import { C, INSERTS as WAS } from './look.js';
import { live as before } from './live.js';

export { hush, nest } from '../../view/maison.js';
export const FLIPPER = { cap: '#bf2a1a', band: '#f3ead3', hub: 'brass', spinner: '#bf2a1a' };
export const plates = { gold: '#e9a62b', won: ['#bf2a1a', '#570d06'], empty: ['#1f5c47', '#0a241c'], ...house };
export const INSERTS = bulbs(WAS, /exterieur|isba|oie|four|extra|cavalier-2|poupee/);
const INKS = {
  creme: { hex: '#f3ead3', lays: 0.97, off: [0.35, -0.2] }, or: { hex: '#eba326', lays: 0.96, off: [-0.4, 0.15] }, vert: { hex: '#1f6b50', lays: 0.95, off: [0.3, 0.35] },
  rouge: { hex: '#c02817', lays: 0.96, off: [-0.3, -0.35] }, nuit: { hex: '#111f21', lays: 0.97 },
};
export const rails = { wire: 'rouge', trim: 'vert' }; // fils laqués et cadre teinté
export const HEX = Object.fromEntries(Object.entries(INKS).map(([k, { hex }]) => [k, hex])), both = [(x) => x, mirror];
/** Un membre : cerne, chair, écailles en travers. */
function limb(g, pts, w0, w1, { n = 0, c = 'or', bar = 'rouge' } = {}) {
  const l = smooth(pts, 60); shape(g, taper(l, w0 + 0.01, w1 + 0.008), 'nuit'); disc(g, ...l[0], (w0 + 0.01) / 2, 'nuit'); disc(g, ...l[60] ?? l.at(-1), (w1 + 0.008) / 2, 'nuit');
  return () => { shape(g, taper(l, w0, w1), c); disc(g, ...l[0], w0 / 2, c); disc(g, ...l.at(-1), w1 / 2, c); for (let k = 1; k <= n; k++) { const i = Math.round((k / (n + 1)) * (l.length - 2)), a = l[i], b = l[i + 1], q = Math.hypot(b[0] - a[0], b[1] - a[1]), w = (w0 + (w1 - w0) * (i / l.length)) * 0.34, t = [(b[0] - a[0]) / q, (b[1] - a[1]) / q]; shape(g, taper(smooth([[a[0] - t[1] * w, a[1] + t[0] * w], [a[0] + t[0] * 0.006, a[1] + t[1] * 0.006], [a[0] + t[1] * w, a[1] - t[0] * w]], 10), 0.0036, 0.0036), bar); } };
}
const fir = (g, x, y, h, c, e = 'nuit') => { for (let i = 0; i < 4; i++) { const t = y + i * h * 0.21, w = h * (0.3 - i * 0.055); shape(g, [[x - w - 0.004, t - 0.003], [x + w + 0.004, t - 0.003], [x, t + h * 0.38 + 0.004]], e); shape(g, [[x - w, t], [x + w, t], [x, t + h * 0.38]], c); } };
const birch = (g, x, w, y0, y1) => { shape(g, [[x - w - 0.003, y0], [x + w + 0.003, y0], [x + w + 0.003, y1], [x - w - 0.003, y1]], 'nuit'); shape(g, [[x - w, y0], [x + w, y0], [x + w, y1], [x - w, y1]], 'creme'); for (let i = 0; i < (y1 - y0) / 0.026; i++) { const y = y0 + 0.01 + i * 0.026, s = i % 2 ? 1 : -1; shape(g, [[x + s * w, y - 0.0022], [x + s * w, y + 0.0022], [x + s * w * (0.55 - 0.3 * (i % 3)), y]], 'nuit'); } };
const NAMES = { sentier: 'SENTIER', oies: 'LES OIES', 'fuseau-allee': 'FUSEAU', isba: 'L’ISBA', mortier: 'MORTIER', four: 'LE FOUR', 'orbite-d': 'CHEMIN' };
function paint(d) {
  const { g } = d;
  g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 1.4);
  // ── L'aube rouge, la forêt, les bouleaux.
  g.fillStyle = 'rouge'; g.fillRect(-0.02, 0.83, 0.7, 0.5); disc(g, AXIS, 0.965, 0.155, 'nuit'); disc(g, AXIS, 0.965, 0.15, 'or'); disc(g, AXIS, 0.965, 0.118, 'creme');
  for (let j = 2; j >= 0; j--) for (let i = -1; i < 8; i++) fir(g, i * 0.083 + (j % 2) * 0.041, 0.62 + j * 0.085, 0.19 + 0.03 * Math.sin(i * 2.3 + j), j % 2 ? 'bois' : 'vert');
  for (const [u, w] of [[-0.262, 0.009], [-0.215, 0.0115], [0.215, 0.0105], [0.262, 0.009], [-0.072, 0.0075], [0.078, 0.008]]) birch(g, X(u), w, 0.38, 0.66);
  // ── La clairière : mousse unie, quelques brins.
  shape(g, [[-0.02, -0.06], [0.6, -0.06], ...smooth([[0.6, 0.2], [0.42, 0.25], [AXIS, 0.262], [0.14, 0.25], [-0.02, 0.2]], 30)], 'vert');
  for (let i = 0; i < 26; i++) { const x = (i * 0.1373) % 0.55, y = 0.005 + ((i * 0.0617) % 0.2); for (const k of [-1, 0, 1]) shape(g, taper([[x, y], [x + k * 0.005, y + 0.012 + (k ? 0 : 0.004)]], 0.0026, 0.0006), 'nuit'); }
  // ── Les pattes.
  for (const m of both) {
    const q = (l) => l.map(([u, y]) => [m(X(u)), y]), toe = (l, w) => limb(g, q(l), w, 0.014, { n: 4 }), F = [-0.092, 0.198];
    const parts = [toe([F, [-0.15, 0.178], [-0.192, 0.118]], 0.027), toe([F, [-0.096, 0.13], [-0.1, 0.062]], 0.029), toe([F, [-0.05, 0.172], [-0.026, 0.12]], 0.026), limb(g, q([[-0.19, 0.5], [-0.172, 0.41], [-0.13, 0.3], F]), 0.031, 0.029, { n: 9 }), limb(g, q([[-0.03, 0.705], [-0.08, 0.64], [-0.155, 0.585], [-0.19, 0.5]]), 0.078, 0.033, { n: 0, c: 'rouge' })];
    for (const p of parts) p();
    // Le duvet de la cuisse, puis les griffes.
    for (const [u, y, a] of [[-0.06, 0.655, 2.3], [-0.095, 0.632, 2.3], [-0.085, 0.612, 2.5], [-0.128, 0.604, 2.6], [-0.15, 0.577, 2.9], [-0.05, 0.63, 2.2]]) { const x = m(X(u)), s = m === mirror ? -1 : 1; shape(g, taper(smooth([[x, y + 0.008], [x + s * 0.01 * Math.cos(a), y - 0.002], [x + s * 0.014 * Math.cos(a), y - 0.016]], 10), 0.0075, 0.0008), 'creme'); }
    for (const [u, y, v, w] of [[-0.192, 0.118, -0.201, 0.082], [-0.1, 0.062, -0.1, 0.025], [-0.026, 0.12, -0.019, 0.083]]) { const a = Math.atan2(w - y, v - u), c = (e) => [[u - 0.0078 * Math.sin(a) * e, y + 0.0078 * Math.cos(a) * e], [v + (e - 1) * 0.012 * Math.cos(a), w + (e - 1) * 0.012 * Math.sin(a)], [u + 0.0078 * Math.sin(a) * e, y - 0.0078 * Math.cos(a) * e]]; shape(g, q(c(1.5)), 'nuit'); shape(g, q(c(1)), 'creme'); }
  }
  // ── La mare et sa bague de conte.
  for (let i = 0; i < 24; i++) { const a = (i / 24) * 2 * Math.PI, x = C[0] + 0.1235 * Math.cos(a), y = C[1] + 0.1235 * Math.sin(a); disc(g, x, y, 0.0125, 'nuit'); disc(g, x, y, 0.0095, i % 2 ? 'or' : 'rouge'); }
  ring(g, C, WAS, { R: 0.0985, out: 0.1215 }); disc(g, ...C, 0.0855, 'rouge'); for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * Math.PI, p = (r, k) => [C[0] + r * Math.cos(a) - k * Math.sin(a), C[1] + r * Math.sin(a) + k * Math.cos(a)]; shape(g, [p(0.06, 0), p(0.07, 0.0095), p(0.082, 0), p(0.07, -0.0095)], i % 2 ? 'creme' : 'or'); disc(g, ...p(0.0705, 0), 0.0032, 'nuit'); disc(g, ...p(0.0705, 0.0185), 0.0026, 'nuit'); }
  disc(g, ...C, 0.0585, 'or'); disc(g, ...C, 0.055, 'nuit'); disc(g, ...C, 0.0525, 'vert');
  disc(g, C[0] + 0.018, C[1] + 0.025, 0.0145, 'creme'); disc(g, C[0] + 0.0125, C[1] + 0.0285, 0.0125, 'vert'); for (const [x, y, w] of [[-0.022, 0.03, 0.018], [0.014, -0.0365, 0.022], [-0.03, -0.03, 0.014], [0.037, 0.0025, 0.01]]) shape(g, [[C[0] + x - w, C[1] + y], [C[0] + x, C[1] + y + 0.002], [C[0] + x + w, C[1] + y], [C[0] + x, C[1] + y - 0.002]], 'nuit');
  { const [x, y] = [C[0] - 0.006, C[1] - 0.008], e = (a, b, r, s, c) => { g.beginPath(); g.ellipse(x + a, y + b, r, s, 0, 0, 7); g.fillStyle = c; g.fill(); }; e(0, 0, 0.0235, 0.0155, 'nuit'); for (const s of [-1, 1]) e(s * 0.0125, 0.0125, 0.0085, 0.0085, 'nuit'); e(0, 0, 0.0208, 0.0128, 'or'); for (const s of [-1, 1]) { e(s * 0.0125, 0.0125, 0.0062, 0.0062, 'creme'); e(s * 0.0125, 0.0125, 0.0027, 0.0034, 'nuit'); } shape(g, taper(smooth([[x - 0.0135, y - 0.0005], [x, y - 0.0065], [x + 0.0135, y - 0.0005]], 12), 0.0022, 0.0022), 'rouge'); shape(g, [[x - 0.006, y + 0.0155], [x - 0.0065, y + 0.0265], [x - 0.0025, y + 0.0205], [x, y + 0.0285], [x + 0.0025, y + 0.0205], [x + 0.0065, y + 0.0265], [x + 0.006, y + 0.0155]], 'rouge'); }
  // ── Le terrain.
  edges(d, { strip: 'rouge', dot: 'or', marks: ['creme', 'rouge'] });
  shape(g, [[X(-0.1355), 0.672], [X(-0.0895), 0.672], [X(-0.0895), 0.83], [X(-0.1355), 0.83]], 'nuit'); for (let i = 0; i < 13; i++) { const y = 0.748 + i * 0.0055, w = 0.0135 * Math.sin((Math.PI * (i + 0.5)) / 13); d.path([[X(-0.1125) - w, y], [X(-0.1125) + w, y + 0.003]]).stroke(i % 2 ? 'creme' : 'rouge', 0.003); }
  shape(g, [[NIDS[0].x - 0.036, 0.705], [NIDS[1].x + 0.036, 0.705], [NIDS[1].x + 0.036, NID.back], [NIDS[0].x - 0.036, NID.back]], 'nuit'); shape(g, [[FOUR.x - 0.03, 0.635], [FOUR.x + 0.03, 0.635], [FOUR.x + 0.03, FOUR.back], [FOUR.x - 0.03, FOUR.back]], 'nuit');
  pits(d, [...NIDS.map((n) => ({ ...n, y: NID.y, r: NID.r })), FOUR]); pads(d, BOUEES, 'creme', 'rouge'); disc(g, SOUCHE.x, SOUCHE.y, 0.023, 'nuit');
  title(d, 'BABA', 'YAGA'); labels(d, WAS, NAMES);
  ['PALISSADE', 'FUSEAU', 'AMANITES', 'MORTIER', 'PELOTE', 'LE MONDE'].forEach((s, i) => around(d, s, C, WAS.find((q) => q.name === `mission-${i + 1}`), 0.1135, 0.0041, 'creme', true));
}
export const art = () => pull({ inks: INKS, paint, seed: 1855 });
export const plastics = () => pull({ inks: INKS, height: 2048, paint: ({ g }) => { g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 1.4); for (let j = 0; j < 24; j++) for (let i = 0; i < 14; i++) { const x = (i + (j % 2) / 2) * 0.042, y = 0.36 + j * 0.034; for (let k = 0; k < 6; k++) { const a = (k / 6) * 2 * Math.PI, p = (r, t) => [x + r * Math.cos(a + t), y + r * Math.sin(a + t)]; shape(g, [p(0.003, 0), p(0.0085, 0.4), p(0.0135, 0), p(0.0085, -0.4)], (i + j) % 2 ? 'rouge' : 'vert'); } disc(g, x, y, 0.0028, 'or'); } } });
export const apronInk = () => apron(HEX, 'BABA YAGA', 'FORÊT PROFONDE', (g) => { g.fillStyle = HEX.rouge; g.fillRect(-0.02, -0.06, 0.7, 0.2); for (let j = 2; j >= 0; j--) for (let i = -1; i < 11; i++) fir(g, i * 0.056 + (j % 2) * 0.028, -0.055 + j * 0.036, 0.1, HEX[j % 2 ? 'creme' : 'vert'], HEX.nuit); });
export const cardsInk = () => cards(HEX, [
  [['ALLUMEZ', 'TROIS', 'CRÂNES'], (g, x, y) => { disc(g, x, y + 0.0025, 0.0108, HEX.creme); shape(g, [[x - 0.006, y - 0.004], [x + 0.006, y - 0.004], [x + 0.005, y - 0.0128], [x - 0.005, y - 0.0128]], HEX.creme); for (const s of [-1, 1]) disc(g, x + s * 0.0044, y + 0.0018, 0.0031, HEX.rouge); shape(g, [[x, y - 0.001], [x - 0.0016, y - 0.0042], [x + 0.0016, y - 0.0042]], HEX.rouge); g.fillStyle = HEX.rouge; for (const u of [-0.0025, 0, 0.0025]) g.fillRect(x + u - 0.0004, y - 0.0125, 0.0008, 0.005); }],
  [['VOLEZ', 'EN', 'MORTIER'], (g, x, y) => { shape(g, [[x - 0.0105, y + 0.0025], [x + 0.0105, y + 0.0025], [x + 0.0072, y - 0.0092], [x - 0.0072, y - 0.0092]], HEX.creme); g.fillStyle = HEX.creme; g.fillRect(x - 0.0088, y - 0.0122, 0.0176, 0.002); shape(g, taper([[x - 0.001, y + 0.003], [x + 0.0085, y + 0.0145]], 0.003, 0.005), HEX.creme); g.fillStyle = HEX.rouge; g.fillRect(x - 0.0098, y - 0.0012, 0.0196, 0.0014); }],
]);
/** Bas de table : trois amanites sur chaque contre-pente, vues de dessus. */
export function live(stage) {
  const run = before(stage), cap = stage.mat('#c02817', { rough: 0.18 }), dot = stage.mat('#f3ead3', { rough: 0.6 });
  for (const m of both) for (const [u, y, r, o] of [[-0.118, 0.2495, 0.0158, 0], [-0.1345, 0.2795, 0.0112, 1.1], [-0.1385, 0.3055, 0.0072, 2]]) {
    const g = stage.group(V(m(X(u)), y, 0.0415)), at = (a, k) => [AXIS + r * k * Math.cos(a), r * k * Math.sin(a), 0.002 + 0.58 * r * Math.sqrt(1 - k * k)];
    stage.add(turned([[r * 0.94, 0], [r, 0.0022], [r * 0.92, r * 0.34], [r * 0.7, r * 0.55], [r * 0.36, r * 0.69], [0, r * 0.73]], [AXIS, 0, 0], 48), cap, g);
    const k = [[0, 0], ...[0, 1, 2, 3, 4].map((i) => [o + i * 1.257, 0.48]), ...[0, 1, 2, 3, 4, 5, 6].map((i) => [o + 0.4 + i * 0.898, 0.8])]; stage.add(fuse(...k.map(([a, q], i) => { const [x, yy, z] = at(a, q); return ball3(x, yy, z + 0.0006, r * (i === 0 ? 0.17 : i < 6 ? 0.13 : 0.095), { sz: 0.6, n: 14 }); })), dot, g);
  }
  return run;
}
