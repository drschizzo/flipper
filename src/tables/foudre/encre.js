// Identité : La Créature (`?table=foudre&libre`). Une seule idée : il ouvre l'œil. La peau recousue occupe toute la table, la fenêtre est
// l'iris, la foudre tombe du toit dans le sourcil et ressort entre les batteurs.
import { AXIS, X, mirror } from '../../kit/cabinet.js';
import { apron, bulbs, cards, disc, edges, house, labels, lane, pads, pits, shape, slots, taper, title } from '../../view/maison.js';
import { pull } from '../../view/serigraphie.js';
import { V, ball3, fuse, tube, turned } from '../../view/geo.js';
import { smooth } from '../vague/estampe.js';
import { COILS, CRYPT, HEARTJAR, JARS, MAGNET } from './plan.js';
import { INSERTS as WAS } from './look.js';
import { live as before } from './live.js';

export { hush, nest } from '../../view/maison.js';
export const FLIPPER = { cap: '#f2cf1d', band: '#f1ecd9', hub: 'steel', spinner: '#f2cf1d' };
export const plates = { gold: '#f2cf1d', won: ['#c8202c', '#5a0810'], empty: ['#4b7a63', '#152a20'], ...house };
export const INSERTS = bulbs(WAS, /exterieur|captif|table|extra|pouls|orage/);
const INKS = {
  creme: { hex: '#f1ecd9', lays: 0.97, off: [0.35, -0.2] }, or: { hex: '#f4cf16', lays: 0.96, off: [-0.4, 0.15] }, vert: { hex: '#7fae86', lays: 0.94, off: [0.3, 0.35] },
  rouge: { hex: '#cb2130', lays: 0.96, off: [-0.3, -0.35] }, nuit: { hex: '#1b1534', lays: 0.97 },
};
export const rails = { wire: 'or', trim: 'vert' }; // fils laqués, cadre teinté, et l'afficheur à rouleaux
export const HEX = Object.fromEntries(Object.entries(INKS).map(([k, { hex }]) => [k, hex])), both = [(x) => x, mirror]; const C = [AXIS, 0.415];
/** L'œil : deux paupières, `k` de large en plus. */
const LID = { top: smooth([[-0.225, 0.392], [-0.16, 0.476], [-0.06, 0.53], [0.05, 0.53], [0.155, 0.48], [0.225, 0.418]], 50), low: smooth([[0.225, 0.418], [0.14, 0.338], [0.05, 0.303], [-0.05, 0.301], [-0.14, 0.326], [-0.225, 0.392]], 50) };
const eye = (k) => [...LID.top.map(([u, y]) => [X(u * (1 + k * 2.6)), y + k]), ...LID.low.map(([u, y]) => [X(u * (1 + k * 2.6)), y - k])];
/** L'éclair : un trait brisé, épais, cerné. */
function bolt(g, pts, w0, w1, c = 'or', e = 0.0055) { const L = [], R = []; pts.forEach(([x, y], i) => { const w = (w0 + (w1 - w0) * (i / (pts.length - 1))) / 2, s = i === pts.length - 1 ? 0 : 1; L.push([x - w * s, y + w * 0.35 * s]); R.push([x + w * s, y - w * 0.35 * s]); }); const o = [...L, ...R.reverse()]; g.save(); g.lineJoin = 'miter'; g.miterLimit = 6; g.beginPath(); o.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.lineWidth = e * 2; g.strokeStyle = 'nuit'; g.stroke(); g.fillStyle = c; g.fill(); g.restore(); }
/** Une couture : la cicatrice, ses points en travers. */
function scar(d, pts, n, w = 0.0105) { const l = smooth(pts, 60); d.path(l).stroke('nuit', 0.0042); d.path(l).stroke('rouge', 0.0016); for (let i = 0; i < n; i++) { const k = Math.round(((i + 0.5) / n) * (l.length - 2)), a = l[k], b = l[k + 1], q = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [-(b[1] - a[1]) / q, (b[0] - a[0]) / q], j = (i % 2 ? 1 : -1) * 0.0018; d.path([[a[0] - t[0] * w + j, a[1] - t[1] * w], [a[0] + t[0] * w - j, a[1] + t[1] * w]]).stroke('nuit', 0.0044); } }
const NAMES = { 'orbite-g': 'RONDE', labo: 'BOCAUX', jacob: 'JACOB', table: ['LA TABLE', 0, -0.0235], paratonnerre: 'TOIT', captif: 'CŒUR', crypte: 'CRYPTE', 'orbite-d': ['FIL', 0.001, -0.0215] };
function paint(d) {
  const { g } = d;
  g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 1.4);
  // ── Le toit dans l'orage : des rayons, la tour.
  const O = [AXIS, 0.82]; for (let i = 0; i < 30; i++) { const a = (i / 30) * 2 * Math.PI, p = (r, t) => [O[0] + r * Math.cos(a + t), O[1] + r * Math.sin(a + t)]; shape(g, [p(0.04, 0), p(0.75, 0.052), p(0.75, -0.052)], i % 2 ? 'vert' : 'nuit'); }
  disc(g, ...O, 0.115, 'nuit'); disc(g, ...O, 0.11, 'creme'); disc(g, ...O, 0.098, 'nuit');
  for (const s of [-1, 1]) { bolt(g, [[X(s * 0.25), 1.16], [X(s * 0.2), 1.04], [X(s * 0.232), 1.045], [X(s * 0.165), 0.9], [X(s * 0.2), 0.905], [X(s * 0.128), 0.72]], 0.026, 0.01); bolt(g, [[X(s * 0.06), 1.2], [X(s * 0.09), 1.12], [X(s * 0.05), 1.12], [X(s * 0.075), 1.02]], 0.02, 0.008, 'creme'); }
  // ── La peau : tout le bas de la table.
  const brow = smooth([[-0.02, 0.648], [0.13, 0.632], [AXIS, 0.62], [0.43, 0.632], [0.6, 0.648]], 50); shape(g, [[-0.02, -0.06], ...brow.map(([x, y]) => [x, y + 0.006]), [0.6, -0.06]], 'nuit'); shape(g, [[-0.02, -0.06], ...brow, [0.6, -0.06]], 'vert');
  for (let i = 0; i < 27; i++) { const x = i * 0.0222, y = 0.632 + 0.01 * ((Math.abs(x - AXIS) / 0.28) ** 2); shape(g, [[x - 0.0125, y + 0.012], [x + 0.0125, y + 0.012], [x + 0.0025 * Math.sin(i * 2.3), y - 0.021 - 0.009 * Math.abs(Math.sin(i * 1.9))]], 'nuit'); } // la frange
  for (let j = 0; j < 5; j++) { const y = 0.225 - j * 0.05; for (const m of both) shape(g, taper(smooth([[m(0.06), y - 0.012], [m(0.12), y - 0.028], [m(0.19), y - 0.062]], 16), 0.001, 0.0062), 'nuit'); } // les rides de la joue
  // ── L'œil.
  shape(g, eye(0.03), 'nuit'); shape(g, eye(0.0245), 'vert'); shape(g, eye(0.0095), 'nuit'); shape(g, eye(0), 'creme');
  g.save(); g.beginPath(); eye(0).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
  for (const [a, r, k] of [[2.95, 0.21, 1], [3.18, 0.215, -1], [3.45, 0.2, 1], [2.72, 0.19, -1], [0.04, 0.21, 1], [0.27, 0.2, -1], [-0.2, 0.205, 1], [-0.45, 0.18, -1]]) { const p = (q, t) => [C[0] + q * Math.cos(a + t), C[1] + q * Math.sin(a + t)]; shape(g, taper([p(r, 0), p(r * 0.86, 0.05 * k), p(r * 0.76, -0.025 * k), p(r * 0.66, 0.045 * k), p(r * 0.58, 0)], 0.0068, 0.0012), 'rouge'); } // les veines, en éclairs
  g.restore();
  // ── La foudre, du front au menton, derrière l'iris.
  bolt(g, [[X(-0.018), 0.21], [X(0.027), 0.158], [X(-0.022), 0.152], [X(0.021), 0.098], [X(-0.012), 0.095], [X(0.004), -0.03]], 0.05, 0.02);
  disc(g, ...C, 0.1085, 'nuit'); disc(g, ...C, 0.103, 'or'); for (let i = 0; i < 40; i++) { const a = (i / 40) * 2 * Math.PI, p = (r, t) => [C[0] + r * Math.cos(a + t), C[1] + r * Math.sin(a + t)]; shape(g, [p(0.1035, 0.05), p(0.0935, 0), p(0.1035, -0.05)], 'nuit'); } disc(g, ...C, 0.0905, 'nuit'); disc(g, ...C, 0.0575, 'or'); disc(g, ...C, 0.0545, 'nuit');
  disc(g, ...C, 0.0515, 'or'); for (let i = 0; i < 26; i++) { const a = (i / 26) * 2 * Math.PI, p = (r, t) => [C[0] + r * Math.cos(a + t), C[1] + r * Math.sin(a + t)]; shape(g, [p(0.051, 0.1), p(i % 2 ? 0.031 : 0.037, 0), p(0.051, -0.1)], i % 2 ? 'rouge' : 'nuit'); } disc(g, ...C, 0.0245, 'nuit'); disc(g, C[0] - 0.0085, C[1] + 0.0095, 0.0062, 'creme');
  // ── Les coutures.
  scar(d, [[X(-0.19), 0.6], [X(-0.168), 0.55], [X(-0.185), 0.5], [X(-0.205), 0.455]], 6); scar(d, [[X(0.214), 0.335], [X(0.175), 0.3], [X(0.118), 0.285], [X(0.08), 0.24]], 6); scar(d, [[0.065, 0.105], [0.12, 0.13], [0.175, 0.108], [0.215, 0.06]], 8, 0.0125); scar(d, [[0.5, 0.17], [0.44, 0.155], [0.4, 0.11], [0.36, 0.05]], 8, 0.0125);
  // ── Le terrain.
  edges(d, { strip: 'rouge', dot: 'or', marks: ['or', 'creme'] });
  lane(d, X(-0.175), 0.68, 0.79, ['or', 'creme']); lane(d, HEARTJAR.x, HEARTJAR.y, HEARTJAR.back); shape(g, [[CRYPT.x - 0.0235, 0.66], [CRYPT.x + 0.0235, 0.66], [CRYPT.x + 0.0235, 0.735], [CRYPT.x - 0.0235, 0.735]], 'nuit');
  shape(g, [[X(-0.0395), 0.66], [X(0.0395), 0.66], [X(0.0395), 0.9], [X(-0.0395), 0.9]], 'nuit'); for (let i = 0; i < 3; i++) { const y = 0.682 + i * 0.026; d.path([[AXIS - 0.016, y - 0.01], [AXIS, y + 0.004], [AXIS + 0.016, y - 0.01]]).stroke(i % 2 ? 'rouge' : 'or', 0.0065); }
  disc(g, MAGNET.x, MAGNET.y, 0.0225, 'nuit'); disc(g, MAGNET.x, MAGNET.y, 0.0195, 'creme'); disc(g, MAGNET.x, MAGNET.y, 0.0155, 'rouge'); disc(g, MAGNET.x, MAGNET.y, 0.0105, 'creme'); disc(g, MAGNET.x, MAGNET.y, 0.006, 'nuit');
  for (const q of COILS) { disc(g, q.x, q.y, q.r + 0.009, 'nuit'); disc(g, q.x, q.y, q.r + 0.0055, 'or'); } pits(d, [CRYPT]); pads(d, JARS, 'creme', 'rouge'); slots(d, 0.0265, 0.4475, 3, 0.033, 0.0285);
  title(d, 'LA', 'CRÉATURE'); labels(d, WAS, NAMES);
  ['TOMBES', 'ORGANES', 'ORAGE', 'FIANCÉE', 'GLACE', 'LUI'].forEach((s, i) => { const q = WAS.find((z) => z.name === `mission-${i + 1}`), a = Math.atan2(q.y - C[1], q.x - C[0]); d.say(s, C[0] + 0.0612 * Math.cos(a), C[1] + 0.0612 * Math.sin(a), 0.0037, 'creme', { turn: a - Math.PI / 2, weight: 0.2 }); });
}
export const art = () => pull({ inks: INKS, paint, seed: 1818 });
export const plastics = () => pull({ inks: INKS, height: 2048, paint: ({ g }) => { g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 1.4); for (let i = -2; i < 16; i++) for (const [o, c] of [[0, 'or'], [0.021, 'vert']]) { const l = Array.from({ length: 32 }, (_, j) => [i * 0.042 + o + (j % 2) * 0.016, 0.33 + j * 0.03]); shape(g, [...l, ...l.slice().reverse().map(([x, y]) => [x + 0.0105, y])], c); } } });
export const apronInk = () => apron(HEX, 'LA CRÉATURE', 'CHEZ LE DOCTEUR F. · 1818', (g) => { for (let i = -3; i < 17; i++) for (const [o, c] of [[0, 'or'], [0.024, 'vert']]) { const l = Array.from({ length: 9 }, (_, j) => [i * 0.048 + o + (j % 2) * 0.02, -0.07 + j * 0.028]); shape(g, [...l, ...l.slice().reverse().map(([x, y]) => [x + 0.013, y])], HEX[c]); } });
export const cardsInk = () => cards(HEX, [
  [['CHARGEZ', 'LES', 'BOBINES'], (g, x, y) => { shape(g, [[x + 0.003, y + 0.0145], [x - 0.0085, y - 0.0015], [x - 0.001, y - 0.0015], [x - 0.0035, y - 0.0145], [x + 0.0085, y + 0.0032], [x + 0.001, y + 0.0032]], HEX.creme); }],
  [['COUCHEZ-LE', 'SUR', 'LA TABLE'], (g, x, y) => { g.fillStyle = HEX.creme; g.fillRect(x - 0.0145, y - 0.0035, 0.029, 0.0032); for (const s of [-1, 1]) g.fillRect(x + s * 0.0105 - 0.0012, y - 0.0115, 0.0024, 0.009); disc(g, x - 0.0095, y + 0.0035, 0.0032, HEX.creme); g.beginPath(); g.roundRect(x - 0.0052, y + 0.0007, 0.0185, 0.0052, 0.0022); g.fill(); g.fillRect(x + 0.0103, y + 0.0015, 0.003, 0.0078); }],
]);
/** Bas de table : les électrodes du cou, une par contre-pente, et leurs rondelles. */
export function live(stage) {
  const run = before(stage), { steel, brass } = stage, skin = stage.mat('#7fae86', { rough: 0.45 }), dark = stage.mat('#1b1534', { rough: 0.4 });
  for (const m of both) {
    const s = m === mirror ? -1 : 1, g = stage.group(V(m(X(-0.1265)), 0.272, 0.0495)), b = stage.group(V(AXIS, 0, 0), g); g.rotation.y = s * 0.36; b.rotation.x = -Math.PI / 2; // couché le long de la contre-pente
    const lay = (pr, n = 36) => turned(pr, [AXIS, 0, 0], n);
    stage.add(lay([[0.0125, -0.03], [0.0138, -0.0285], [0.0138, -0.023], [0.0125, -0.0215], [0.0075, -0.0215]], 6), steel, b);
    stage.add(fuse(lay([[0.0062, -0.0215], [0.0062, 0.0265], [0.0048, 0.03], [0, 0.0305]]), ...Array.from({ length: 11 }, (_, i) => lay([[0.006, -0.0005 + i * 0.0025], [0.0072, 0.0006 + i * 0.0025], [0.006, 0.0017 + i * 0.0025]], 28))), steel, b);
    stage.add(fuse(lay([[0.0062, -0.0125], [0.0112, -0.0122], [0.0112, -0.0098], [0.0062, -0.0095]]), lay([[0.0062, -0.0195], [0.0102, -0.0192], [0.0102, -0.0172], [0.0062, -0.0169]])), brass, b); stage.add(ball3(AXIS, 0, 0.0335, 0.0042, { n: 18 }), brass, b);
    stage.add(tube([[AXIS, 0, -0.0085], [AXIS, 0, -0.0035]], 0.0088, { sides: 24 }), skin, b); void dark;
  }
  return run;
}
