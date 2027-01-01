// Identité : Rien ne va plus (`?table=casino&libre`). Une seule idée : la main gagnante. Six cartes géantes en éventail, une par salon, serrées
// sur une roulette ; et sous les batteurs, le bord d'une autre, plus large que la table.
import { AXIS, X, mirror } from '../../kit/cabinet.js';
import { apron, around, bulbs, cards, disc, edges, house, labels, pads, pits, shape, suit, title } from '../../view/maison.js';
import { pull } from '../../view/serigraphie.js';
import { fuse, turned } from '../../view/geo.js';
import { BUMPERS, CLOTH, ODD, PAIR, PILE, ROSE, SAFE, SHOE } from './plan.js';
import { C, INSERTS as WAS, fanAt } from './look.js';
import { live as before } from './live.js';

export { hush, nest } from '../../view/maison.js';
export const FLIPPER = { cap: '#c21f26', band: '#f5ecd6', hub: 'brass', spinner: '#c21f26' };
export const plates = { gold: '#e5ab3c', won: ['#c21f26', '#5e0a0e'], empty: ['#166447', '#062a1c'], ...house };
export const INSERTS = bulbs(WAS, /exterieur|coffre|jetons|extra|mise-1|garde|double-[34]/);
const INKS = {
  creme: { hex: '#f5ecd6', lays: 0.97, off: [0.35, -0.2] }, or: { hex: '#e3a633', lays: 0.96, off: [-0.4, 0.15] }, vert: { hex: '#0f6b48', lays: 0.96, off: [0.3, 0.35] },
  rouge: { hex: '#c21d25', lays: 0.97, off: [-0.3, -0.35] }, nuit: { hex: '#15181b', lays: 0.97 },
};
export const rails = { wire: 'or', trim: 'rouge' }; // fils laqués, cadre teinté, et l'afficheur à rouleaux
export const HEX = Object.fromEntries(Object.entries(INKS).map(([k, { hex }]) => [k, hex])), both = [(x) => x, mirror];
const sector = (g, [x, y], r0, r1, a0, a1, c) => { g.beginPath(); g.arc(x, y, r1, a0, a1); g.arc(x, y, r0, a1, a0, true); g.closePath(); g.fillStyle = c; g.fill(); };
const SUITS = ['pique', 'coeur', 'trefle', 'carreau', 'pique', 'coeur'], tone = (k) => (k === 'coeur' || k === 'carreau' ? 'rouge' : 'nuit');
const NAMES = { 'orbite-g': 'PROMENOIR', corniche: 'CORNICHE', couleur: ['COULEUR', 0.001, -0.0225], sabot: 'SABOT', escalier: 'ESCALIER', coffre: 'COFFRE', jetons: 'JETONS' };
/** Une carte debout sur son rayon. */
function card(g, i) {
  const a = fanAt(i), k = SUITS[i], w = 0.0272, r0 = 0.035, r1 = 0.1605;
  g.save(); g.translate(...C); g.rotate(a - Math.PI / 2);
  const box = (e, c) => { g.beginPath(); g.roundRect(-w - e, r0 - e, 2 * (w + e), r1 - r0 + 2 * e, 0.007 + e); g.fillStyle = c; g.fill(); };
  box(0.0035, 'nuit'); box(0, 'creme');
  suit(g, k, 0, r1 - 0.0175, 0.0125, tone(k)); g.restore();
}
/** Les cases d'une roulette, de `a0` à `a1`, rouges et noires. */
function pockets(g, c, r0, r1, n, a0 = 0, a1 = 2 * Math.PI, rim = 0.003) { const s = (a1 - a0) / n; sector(g, c, r0 - rim, r1 + rim, a0, a1, 'or'); for (let i = 0; i < n; i++) sector(g, c, r0, r1, a0 + i * s + rim / 2 / r1, a0 + (i + 1) * s - rim / 2 / r1, i === 0 && n < 20 ? 'vert' : i % 2 ? 'rouge' : 'nuit'); }
function paint(d) {
  const { g } = d;
  g.fillStyle = 'vert'; g.fillRect(-0.02, -0.06, 0.7, 1.4);
  // ── Le tapis : des rayons d'or et de nuit, derrière l'éventail.
  for (let i = 0; i < 36; i++) { const a = (i / 36) * 2 * Math.PI; if (Math.sin(a) > -0.35) { sector(g, C, 0.1, 0.5, a - 0.022, a + 0.022, 'nuit'); sector(g, C, 0.19, 0.5, a - 0.004, a + 0.004, 'or'); } }
  // ── La Riviera, en haut : le soleil couché en bandes, sur la mer.
  g.fillStyle = 'or'; g.fillRect(-0.02, 0.645, 0.7, 0.7); for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? 'bois' : 'rouge'; g.fillRect(-0.02, 0.9 + i * 0.05, 0.7, 0.014 + i * 0.002); }
  disc(g, 0.43, 0.9, 0.118, 'nuit'); disc(g, 0.43, 0.9, 0.113, 'creme'); for (let i = 0; i < 4; i++) { g.fillStyle = 'rouge'; g.fillRect(0.3, 0.9 + i * 0.026, 0.26, 0.007 + i * 0.002); }
  g.fillStyle = 'vert'; g.fillRect(-0.02, 0.645, 0.7, 0.235); for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { const x = 0.02 + i * 0.1 + (j % 2) * 0.05, y = 0.685 + j * 0.034; shape(g, [[x, y], [x + 0.03, y + 0.0048], [x + 0.06, y], [x + 0.03, y - 0.0048]], j % 3 ? 'creme' : 'nuit'); }
  g.fillStyle = 'nuit'; g.fillRect(-0.02, 0.618, 0.7, 0.032); for (let i = 0; i < 20; i++) { const x = i * 0.0305; shape(g, [[x - 0.004, 0.6235], [x + 0.004, 0.6235], [x + 0.0062, 0.634], [x + 0.0035, 0.6445], [x - 0.0035, 0.6445], [x - 0.0062, 0.634]], 'creme'); }
  // ── La grande roulette, sous les batteurs.
  const B = [AXIS, -0.33]; disc(g, ...B, 0.566, 'nuit'); disc(g, ...B, 0.5585, 'or'); disc(g, ...B, 0.5515, 'rouge'); disc(g, ...B, 0.523, 'or'); pockets(g, B, 0.405, 0.518, 30, Math.PI / 2 - 1.257, Math.PI / 2 + 1.257, 0.0042); disc(g, ...B, 0.4, 'nuit'); disc(g, ...B, 0.392, 'vert');
  for (let i = 0; i < 9; i++) { const a = Math.PI / 2 + (i - 4) * 0.165, p = [B[0] + 0.538 * Math.cos(a), B[1] + 0.538 * Math.sin(a)]; shape(g, [[p[0], p[1] + 0.0095], [p[0] + 0.0062, p[1]], [p[0], p[1] - 0.0095], [p[0] - 0.0062, p[1]]], 'creme'); }
  // ── L'éventail, et la roulette qui le tient.
  for (let i = 0; i < 6; i++) card(g, i);
  disc(g, ...C, 0.0775, 'nuit'); disc(g, ...C, 0.0735, 'or'); disc(g, ...C, 0.0695, 'nuit'); for (let i = 0; i < 26; i++) { const a = (i / 26) * 2 * Math.PI; disc(g, C[0] + 0.0655 * Math.cos(a), C[1] + 0.0655 * Math.sin(a), 0.0019, 'creme'); }
  pockets(g, C, 0.0335, 0.0555, 13); disc(g, ...C, 0.032, 'creme'); disc(g, ...C, 0.0285, 'vert'); for (let i = 0; i < 4; i++) { const a = (i / 4) * 2 * Math.PI + 0.785, p = (r, t) => [C[0] + r * Math.cos(a + t), C[1] + r * Math.sin(a + t)]; shape(g, [p(0.005, -1), p(0.026, -0.11), p(0.026, 0.11), p(0.005, 1)], 'or'); } disc(g, ...C, 0.0085, 'creme'); disc(g, ROSE.x, ROSE.y, 0.005, 'rouge');
  // ── Le terrain.
  edges(d, { strip: 'rouge', dot: 'or', marks: ['or', 'creme'], orbits: [true, false] });
  shape(g, [[CLOTH.x0 - 0.002, 0.655], [CLOTH.x1 + 0.002, 0.655], [CLOTH.x1 + 0.002, 0.712], [CLOTH.x0 - 0.002, 0.712]], 'nuit'); shape(g, [[SHOE.x - 0.0255, 0.655], [SHOE.x + 0.0295, 0.655], [SHOE.x + 0.0295, SHOE.y], [SHOE.x - 0.0255, SHOE.y]], 'nuit');
  for (let i = 0; i < 2; i++) d.path([[0.1245 + i * 0.0395, 0.6925], [0.157 + i * 0.0395, 0.6925]]).stroke('creme', 0.003);
  pits(d, [SHOE, SAFE]); pads(d, BUMPERS, 'creme', 'rouge'); disc(g, PILE.x, PILE.y, PILE.r + 0.009, 'nuit');
  title(d, 'RIEN NE', 'VA PLUS'); labels(d, WAS, NAMES);
  ['SYSTÈME', 'SALON', 'RALLYE', 'BANDITS', 'TRICHEUR', 'GRAND JEU'].forEach((s, i) => around(d, s, C, WAS.find((q) => q.name === `mission-${i + 1}`), 0.1205, i === 5 ? 0.0047 : 0.0052, tone(SUITS[i]), true));
  for (const [s, q] of [['PAIR', PAIR], ['IMPAIR', ODD]]) d.say(s, q === PAIR ? 0.0505 : 0.5075, 0.519, 0.0048, 'creme', { weight: 0.2 });
}
export const art = () => pull({ inks: INKS, paint, seed: 1913 });
export const plastics = () => pull({ inks: INKS, height: 2048, paint: ({ g }) => { g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 1.4); for (let j = 0; j < 32; j++) for (let i = 0; i < 15; i++) { const x = (i + (j % 2) / 2) * 0.04, y = 0.36 + j * 0.026, k = (e, c) => shape(g, [[x, y + 0.026 - e], [x + 0.02 - e * 0.77, y], [x, y - 0.026 + e], [x - 0.02 + e * 0.77, y]], c); k(0.002, j % 2 ? 'vert' : 'rouge'); k(0.016, 'or'); } } });
export const apronInk = () => apron(HEX, 'RIEN NE VA PLUS', 'MONTE-CARLO · 1913', (g) => { for (let j = 0; j < 6; j++) for (let i = -1; i < 14; i++) { const x = i * 0.046 + (j % 2) * 0.023, y = 0.105 - j * 0.03, k = (e, c) => shape(g, [[x, y + 0.03 - e], [x + 0.023 - e * 0.77, y], [x, y - 0.03 + e], [x - 0.023 + e * 0.77, y]], HEX[c]); k(0.002, j % 2 ? 'vert' : 'rouge'); k(0.0195, 'or'); } });
export const cardsInk = () => cards(HEX, [
  [['MISEZ', 'PUIS', 'MONTEZ'], (g, x, y) => { disc(g, x, y, 0.0135, HEX.creme); for (let i = 0; i < 6; i++) sector(g, [x, y], 0.0092, 0.0136, i * 1.047, i * 1.047 + 0.5, HEX.rouge); disc(g, x, y, 0.0078, HEX.rouge); disc(g, x, y, 0.0066, HEX.creme); suit(g, 'pique', x, y + 0.0004, 0.004, HEX.rouge); }],
  [['FAITES', 'SAUTER', 'LA BANQUE'], (g, x, y) => { shape(g, [[x - 0.0115, y - 0.011], [x + 0.0115, y - 0.011], [x + 0.0115, y + 0.0105], [x - 0.0115, y + 0.0105]], HEX.creme); disc(g, x, y, 0.0068, HEX.rouge); disc(g, x, y, 0.0045, HEX.creme); for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785; shape(g, [[x + 0.0015 * Math.sin(a), y - 0.0015 * Math.cos(a)], [x + 0.0092 * Math.cos(a), y + 0.0092 * Math.sin(a)], [x - 0.0015 * Math.sin(a), y + 0.0015 * Math.cos(a)]], HEX.rouge); } }],
]);
/** Bas de table : deux piles de jetons sur chaque contre-pente. */
export function live(stage) {
  const run = before(stage), tints = ['#c21d25', '#f5ecd6', '#0f6b48', '#e3a633'].map((c) => stage.mat(c, { rough: 0.35 })), dark = stage.mat('#15181b', { rough: 0.4 });
  for (const m of both) for (const [u, y, r, n, o] of [[-0.1195, 0.2545, 0.0158, 4, 0], [-0.136, 0.2905, 0.0118, 3, 1]]) {
    const x = m(X(u)), h = 0.0034, coin = (k) => turned([[r, 0.0003], [r, h - 0.0005], [r * 0.95, h - 0.0001], [0, h - 0.0001]], [x + 0.0005 * Math.sin(k * 2.4), y + 0.0005 * Math.cos(k * 3.1), 0.0415 + k * h], 40);
    for (let k = 0; k < n; k++) stage.add(coin(k), tints[(k + o) % 2 ? 1 : o ? 2 : 0]);
    const top = 0.0415 + n * h, light = tints[(n - 1 + o) % 2 ? (o ? 2 : 0) : 1]; stage.add(turned([[r * 0.66, -0.0002], [r * 0.66, 0.0003], [0, 0.0003]], [x, y, top], 40), light); stage.add(turned([[r * 0.5, 0], [r * 0.5, 0.0005], [0, 0.0005]], [x, y, top], 4), dark); void fuse;
  }
  return run;
}
