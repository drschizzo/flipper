// Identité : Le Terrier du lapin (`?table=terrier&libre`). Une seule idée : la table est une carte à jouer, l'as de cœur. La montre
// bat en son milieu, et deux oreilles en dépassent : le lapin est derrière.
import { AXIS, X, mirror } from '../../kit/cabinet.js';
import { apron, around, bulbs, cards, disc, edges, heart, house, labels, lane, pits, ring, shape, slots, suit, title } from '../../view/maison.js';
import { pull } from '../../view/serigraphie.js';
import { V, fuse, plate } from '../../view/geo.js';
import { smooth } from '../vague/estampe.js';
import { ccw } from '../../view/parts.js';
import { BURROW, CAPTIVE, CARDS, DIAL, TEA } from './plan.js';
import { INSERTS as WAS } from './look.js';
import { live as before } from './live.js';

export { hush, nest } from '../../view/maison.js';
export const FLIPPER = { cap: '#c8202f', band: '#f5e9cf', hub: 'brass', spinner: '#c8202f' };
export const plates = { gold: '#f5e9cf', won: ['#c8202f', '#720b16'], empty: ['#2b2c3a', '#111219'], ...house };
export const INSERTS = bulbs(WAS, /exterieur|gouter|captif|extra|rose/);
const INKS = {
  creme: { hex: '#f5e9cf', lays: 0.97, off: [0.35, -0.2] }, rose: { hex: '#eb9a8c', lays: 0.94, off: [-0.4, 0.15] }, vert: { hex: '#2c7c55', lays: 0.94, off: [0.3, 0.35] },
  rouge: { hex: '#c9202e', lays: 0.96, off: [-0.3, -0.35] }, nuit: { hex: '#181923', lays: 0.97 },
};
export const rails = { wire: 'rose', trim: 'vert' }; // fils laqués et cadre teinté
export const HEX = Object.fromEntries(Object.entries(INKS).map(([k, { hex }]) => [k, hex])), C = [DIAL.x, DIAL.y];
const both = [(x) => x, mirror], at = (a, r) => [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)];
const NAMES = { 'orbite-g': 'CAUCUS', chat: 'LE CHAT', miroir: 'MIROIR', terrier: 'TERRIER', gouter: 'À TABLE', theiere: 'THÉIÈRE', captif: 'HÉRISSON' };
function paint(d) {
  const { g } = d;
  g.fillStyle = 'creme'; g.fillRect(-0.02, -0.06, 0.7, 1.4);
  // ── Le dallage du palais, au pied et au fond : de grands carreaux.
  for (let j = 0; j < 4; j++) for (let i = -5; i < 5; i++) if ((i + j) % 2) { const y = [0.262, 0.2, 0.125, 0.035, -0.06], k = (v) => 0.045 + (0.262 - v) * 0.13; shape(g, [[AXIS + i * k(y[j]), y[j]], [AXIS + (i + 1) * k(y[j]), y[j]], [AXIS + (i + 1) * k(y[j + 1]), y[j + 1]], [AXIS + i * k(y[j + 1]), y[j + 1]]], 'nuit'); }
  shape(g, [[-0.02, 0.655], [0.6, 0.655], [0.6, 1.3], [-0.02, 1.3]], 'vert'); // la haie, puis ses roses
  for (const [u, y, r] of [[-0.12, 1.06, 0.034], [0.19, 1.03, 0.03], [-0.03, 1.12, 0.03], [-0.125, 0.885, 0.026], [0.115, 1.1, 0.028], [-0.18, 0.96, 0.024], [0.145, 0.72, 0.019]]) { for (let i = 0; i < 6; i++) { const a = i * 1.0472; disc(g, X(u) + 0.62 * r * Math.cos(a), y + 0.62 * r * Math.sin(a), r * 0.5, 'nuit'); } for (const [k, c] of [[0.92, 'rouge'], [0.68, 'rose'], [0.5, 'rouge'], [0.3, 'creme'], [0.16, 'rouge']]) disc(g, X(u) + (1 - k) * r * 0.12, y, r * k, c); }
  // ── L'as : le cœur, d'un bord à l'autre ; les couleurs noires aux coins.
  for (const [u, y, k, s] of [[-0.2, 0.615, 'pique', 0.021], [0.2, 0.615, 'trefle', 0.021], [-0.172, 0.195, 'trefle', 0.019], [0.172, 0.195, 'pique', 0.019]]) { if (y < 0.3) disc(g, X(u), y, 0.033, 'creme'); suit(g, k, X(u), y, s, y < 0.3 ? 'rouge' : 'nuit'); }
  for (const [s, c] of [[0.259, 'nuit'], [0.25, 'rouge']]) shape(g, heart(AXIS, 0.408, s), c);
  { const l = heart(AXIS, 0.411, 0.226); d.path([...l, l[0]]).stroke('rose', 0.003); }
  // ── Les oreilles.
  for (const [s, bend] of [[-1, 0], [1, 1]]) {
    const ear = (w, h) => { const top = bend ? [[0.05, 0.5], [0.062, 0.585], [0.085, 0.63], [0.13, 0.624]] : [[-0.047, 0.5], [-0.058, 0.57], [-0.062, 0.62], [-0.06, 0.668]], mid = smooth(top, 30), n = 30, W = (t) => w * Math.sin(Math.PI * (0.2 + 0.8 * t)) ** 0.7, L = [], R = []; mid.slice(0, Math.round(n * h) + 1).forEach(([u, y], i, q) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = W(i / (q.length - 1)); L.push([X(u - (k * (b[1] - a[1])) / l), y + (k * (b[0] - a[0])) / l]); R.push([X(u + (k * (b[1] - a[1])) / l), y - (k * (b[0] - a[0])) / l]); }); return [...L, ...R.reverse()]; };
    shape(g, ear(0.0285, 1), 'nuit'); shape(g, ear(0.0245, 0.985), 'creme'); shape(g, ear(0.0125, 0.9), 'rose'); void s;
  }
  // ── La montre à gousset.
  disc(g, ...C, 0.112, 'nuit'); disc(g, ...C, 0.1075, 'creme'); ring(g, C, WAS, { R: 0.0745, out: 0.1035 }); disc(g, ...C, 0.0605, 'creme');
  for (let i = 0; i < 12; i++) { const a = Math.PI / 2 - (i * Math.PI) / 6, [x, y] = at(a, 0.0465); if (i % 3) disc(g, x, y, 0.0024, 'nuit'); else suit(g, ['coeur', 'pique', 'carreau', 'trefle'][i / 3], x, y, 0.0078, i % 2 ? 'nuit' : 'rouge'); }
  { const a = Math.PI / 2 + 0.42, hand = (r, w, c, t) => { const p = (q, k) => [C[0] + q * Math.cos(t) - k * Math.sin(t), C[1] + q * Math.sin(t) + k * Math.cos(t)]; shape(g, [p(-0.008, w), p(r * 0.82, w), p(r, 0), p(r * 0.82, -w), p(-0.008, -w)], c); }; hand(0.036, 0.0022, 'nuit', a); hand(0.026, 0.0032, 'rouge', a + 1.1); disc(g, ...C, 0.0055, 'nuit'); }
  // L'échiquier des huit cases.
  shape(g, [[X(-0.121), 0.505], [X(0.121), 0.505], [X(0.121), 0.528], [X(-0.121), 0.528]], 'nuit'); for (let i = 0; i < 8; i++) if (i % 2) { const x = X(-0.105 + i * 0.03); shape(g, [[x - 0.0135, 0.507], [x + 0.0135, 0.507], [x + 0.0135, 0.526], [x - 0.0135, 0.526]], 'creme'); }
  edges(d, { strip: 'rouge', dot: 'creme', marks: ['rouge', 'creme'] });
  lane(d, BURROW.x, 0.675, 0.76, ['creme', 'rouge']); lane(d, CAPTIVE.x, CAPTIVE.y, CAPTIVE.back, ['rouge', 'creme']);
  for (const [r, c] of [[0.108, 'nuit'], [0.103, 'creme'], [0.092, 'rouge'], [0.086, 'creme']]) disc(g, TEA.x, TEA.y, r, c); for (let i = 0; i < 24; i++) { const a = (i / 24) * 2 * Math.PI; disc(g, TEA.x + 0.0975 * Math.cos(a), TEA.y + 0.0975 * Math.sin(a), 0.0034, 'rouge'); }
  pits(d, [BURROW]); d.path([[CARDS.x0 - 0.008, CARDS.y], [CARDS.x1 + 0.008, CARDS.y]]).stroke('nuit', 0.0075); slots(d, 0.0265, 0.4475, 3, 0.033, 0.0285);
  title(d, 'LE TERRIER', 'DU LAPIN'); labels(d, WAS, NAMES);
  ['CAUCUS', 'ROSES', 'THÉ', 'TARTES', 'CHAT', 'TÊTE'].forEach((s, i) => around(d, s, C, WAS.find((q) => q.name === `mission-${i + 1}`), 0.0905, 0.0044, 'creme', true));
}
export const art = () => pull({ inks: INKS, paint, seed: 1865 });
export const plastics = () => pull({ inks: INKS, height: 2048, paint: ({ g }) => { g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 1.4); for (let j = 0; j < 24; j++) for (let i = 0; i < 16; i++) suit(g, ['coeur', 'pique', 'carreau', 'trefle'][(i + j) % 4], (i + 0.5 + (j % 2) / 2) * 0.036, 0.39 + j * 0.032, 0.0095, (i + j) % 2 ? 'creme' : 'rouge'); } });
export const apronInk = () => apron(HEX, 'LE TERRIER DU LAPIN', 'UN APRÈS-MIDI D’OR · 1865', (g) => { for (let j = 0; j < 5; j++) for (let i = -1; i < 18; i++) suit(g, ['coeur', 'trefle', 'carreau', 'pique'][(i + j + 4) % 4], 0.02 + i * 0.034 + (j % 2) * 0.017, 0.095 - j * 0.031, 0.0105, (i + j) % 2 ? HEX.creme : HEX.rouge); });
export const cardsInk = () => cards(HEX, [
  [['SERVEZ', 'TROIS', 'TASSES'], (g, x, y) => { shape(g, [[x - 0.0115, y + 0.0065], [x + 0.0085, y + 0.0065], [x + 0.0055, y - 0.0065], [x - 0.0085, y - 0.0065]], HEX.creme); disc(g, x + 0.0095, y + 0.001, 0.0052, HEX.creme); disc(g, x + 0.0095, y + 0.001, 0.0026, HEX.rouge); shape(g, [[x - 0.0135, y - 0.0085], [x + 0.0105, y - 0.0085], [x + 0.0085, y - 0.0112], [x - 0.0115, y - 0.0112]], HEX.creme); }],
  [['SUIVEZ', 'LE LAPIN', 'BLANC'], (g, x, y) => { disc(g, x, y - 0.0055, 0.0088, HEX.creme); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * 0.0044, y + 0.0075, 0.0031, 0.0095, -s * 0.16, 0, 7); g.fillStyle = HEX.creme; g.fill(); disc(g, x + s * 0.0033, y - 0.004, 0.0013, HEX.rouge); } }],
]);
/** Bas de table : sur chaque contre-pente, trois cartes jetées en éventail. */
export function live(stage) {
  const run = before(stage), paper = stage.mat('#f5e9cf', { rough: 0.35 }), red = stage.mat('#c9202e', { rough: 0.4 }), black = stage.mat('#181923', { rough: 0.4 });
  for (const m of both) [[-0.1365, 0.298, 0.35, 0.0085, red, 'coeur'], [-0.13, 0.275, 0.1, 0.0105, black, 'carreau'], [-0.119, 0.2505, -0.25, 0.0125, red, 'coeur']].forEach(([u, y, turn, s, ink, k], i) => {
    const g = stage.group(V(m(X(u)), y, 0.0412 + 0.0011 * i)); g.rotation.y = m(1) === 1 ? turn : -turn;
    stage.add(plate([[AXIS - s, -1.36 * s], [AXIS + s, -1.36 * s], [AXIS + s, 1.36 * s], [AXIS - s, 1.36 * s]], 0, 0.0011, { bevel: 0.0003 }), paper, g);
    stage.add(fuse(plate(ccw(k === 'coeur' ? heart(AXIS, 0, s * 0.62).slice(1) : [[AXIS, s * 0.72], [AXIS + s * 0.52, 0], [AXIS, -s * 0.72], [AXIS - s * 0.52, 0]]), 0.001, 0.0008, { bevel: 0.0002 })), ink, g);
  });
  return run;
}
