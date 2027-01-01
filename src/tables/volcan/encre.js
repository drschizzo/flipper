// Le dessin de la table : Le Temple du Volcan (`?table=volcan&libre`). Une seule idée : un tissage. Des losanges en escalier, l'un dans
// l'autre, partent du soleil et gagnent toute la table ; la lave descend du cône entre leurs marches.
import { AXIS, X, mirror } from '../../kit/cabinet.js';
import { apron, around, bulbs, cards, disc, edges, house, labels, pads, pits, ring, shape, title } from '../../view/maison.js';
import { pull } from '../../view/serigraphie.js';
import { box, fuse } from '../../view/geo.js';
import { BUMPERS, CAPTIVE, CONE, TEMPLE } from './plan.js';
import { C, INSERTS as WAS } from './look.js';
import { live as before } from './live.js';

export { hush, nest } from '../../view/maison.js';
export const FLIPPER = { cap: '#e0561f', band: '#f3e2b6', hub: 'brass', spinner: '#e0561f' };
export const plates = { gold: '#eeb03c', won: ['#d2481a', '#7a1f08'], empty: ['#14514a', '#082622'], ...house };
export const INSERTS = bulbs(WAS, /exterieur|volcan|lave|captif|extra/);
const INKS = {
  creme: { hex: '#f3e2b6', lays: 0.97, off: [0.35, -0.2] }, or: { hex: '#eba52c', lays: 0.95, off: [-0.4, 0.15] }, jade: { hex: '#17806f', lays: 0.94, off: [0.3, 0.35] },
  rouge: { hex: '#dd4c1b', lays: 0.96, off: [-0.3, -0.35] }, nuit: { hex: '#1a1512', lays: 0.97 },
};
export const rails = { wire: 'or', trim: 'rouge' }; // fils laqués et cadre teinté
export const HEX = Object.fromEntries(Object.entries(INKS).map(([k, { hex }]) => [k, hex]));
const S = 0.0235, rect = (g, x0, y0, x1, y1, c) => shape(g, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], c);
/** Losange en escalier de `n` marches, centré sur le soleil. */
const steps = (n, s = S, [x, y] = C) => { const q = []; for (let i = 0; i < n; i++) q.push([(n - i) * s, i * s], [(n - i) * s, (i + 1) * s]); const turn = ([a, b], k) => [[a, b], [-b, a], [-a, -b], [b, -a]][k]; return [0, 1, 2, 3].flatMap((k) => q.map((p) => turn(p, k)).map(([a, b]) => [x + a, y + b])); };
const NAMES = { 'orbite-g': 'SENTIER', captif: 'ROCHER', liane: 'LIANES', eclipse: 'ÉCLIPSE', temple: 'TEMPLE', passe: 'TAMBOURS', volcan: 'VOLCAN', jaguar: 'JAGUAR', 'orbite-d': 'SENTIER' };
/** Le soleil : un masque taillé à l'équerre. */
function sun(g) {
  const [x, y] = C, u = 0.0081, r = (a, b, c, e, k) => rect(g, x + a * u, y + b * u, x + c * u, y + e * u, k);
  disc(g, x, y, 0.0845, 'rouge'); for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * Math.PI, p = (q, t) => [x + q * Math.cos(a + t), y + q * Math.sin(a + t)]; shape(g, [p(0.056, -0.19), p(0.0815, 0), p(0.056, 0.19)], 'or'); }
  shape(g, steps(7, 0.0087), 'nuit'); rect(g, x - 5.4 * u, y - 5.1 * u, x + 5.4 * u, y + 5.1 * u, 'nuit'); r(-4.8, -4.5, 4.8, 4.5, 'or');
  for (const s of [-1, 1]) { const m = (a, b, c, e, k) => r(Math.min(s * a, s * c), b, Math.max(s * a, s * c), e, k); m(1.1, 0.5, 4, 2.6, 'nuit'); m(1.7, 0.9, 3.4, 2.1, 'creme'); m(2.1, 1.0, 3, 2.0, 'rouge'); m(0.6, 3.1, 4, 3.8, 'nuit'); m(3.5, -1.6, 4.8, -0.4, 'rouge'); }
  r(-0.7, -1, 0.7, 3.1, 'nuit'); r(-1.4, -1.5, 1.4, -0.6, 'nuit'); r(-3.3, -3.9, 3.3, -2.1, 'nuit'); for (let i = 0; i < 5; i++) r(-2.9 + i * 1.2, -3.55, -1.9 + i * 1.2, -2.45, 'creme');
}
function paint(d) {
  const { g } = d, T = TEMPLE;
  g.fillStyle = 'jade'; g.fillRect(-0.02, -0.06, 0.7, 1.4);
  // ── Le tissage, du bord vers le cœur.
  for (const [n, c] of [[34, 'nuit'], [33, 'bois'], [29, 'nuit'], [28, 'jade'], [22, 'nuit'], [21, 'rouge'], [17, 'nuit'], [16, 'bois'], [13, 'jade'], [11, 'nuit'], [10, 'rouge'], [8, 'or'], [7, 'nuit']]) shape(g, steps(n), c);
  // ── La lave : des coulées à angle droit.
  const flow = (pts, w) => { for (const [k, c] of [[w + 0.009, 'nuit'], [w, 'rouge'], [w * 0.36, 'or']]) { g.lineJoin = 'miter'; d.path(pts).stroke(c, k); } };
  flow([[CONE.x, CONE.y], [CONE.x, 0.9], [X(-0.16), 0.9], [X(-0.16), 0.84], [X(-0.07), 0.84], [X(-0.07), 0.72]], 0.017); flow([[CONE.x, CONE.y], [X(-0.02), CONE.y], [X(-0.02), 0.91], [X(0.07), 0.91], [X(0.07), 0.86]], 0.014); flow([[CONE.x, CONE.y], [CONE.x, 1.1], [X(0.0), 1.1], [X(0.0), 1.16]], 0.014); flow([[CONE.x, CONE.y], [X(-0.2), CONE.y], [X(-0.2), 1.09]], 0.012);
  for (const [r, c] of [[0.0655, 'nuit'], [0.061, 'rouge'], [0.055, 'nuit']]) disc(g, CONE.x, CONE.y, r, c);
  ring(g, C, WAS, { R: 0.0985, out: 0.1315 }); sun(g);
  edges(d, { strip: 'rouge', dot: 'or', marks: ['or', 'rouge'] });
  for (const [x, y0, y1] of [[X(0.073), 0.665, 0.76], [CAPTIVE.x, CAPTIVE.y, CAPTIVE.back]]) { rect(g, x - 0.019, y0, x + 0.019, y1, 'nuit'); for (let i = 0; i < 3; i++) { const y = y0 + 0.028 + i * 0.022; d.path([[x - 0.011, y - 0.008], [x, y + 0.003], [x + 0.011, y - 0.008]]).stroke(i % 2 ? 'rouge' : 'or', 0.0055); } }
  // Le parvis, la douve, le sanctuaire.
  rect(g, T.x - T.half, T.front, T.x + T.half, 0.812, 'nuit'); rect(g, X(-0.04), 0.668, X(0.04), 0.706, 'nuit'); for (let i = 0; i < 3; i++) rect(g, X(-0.036), 0.672 + i * 0.011, X(0.036), 0.678 + i * 0.011, i % 2 ? 'or' : 'rouge');
  pits(d, [T]); pads(d, BUMPERS, 'or', 'rouge');
  for (let i = 0; i < 3; i++) d.path([[0.0265, 0.4495 + i * 0.033], [0.0265, 0.4475 + i * 0.033 + 0.027]]).stroke('nuit', 0.0065);
  title(d, 'LE TEMPLE DU', 'VOLCAN'); labels(d, WAS, NAMES);
  ['ROCHER', 'LIANES', 'TAMBOURS', 'MASQUES', 'FEU SACRÉ', 'TRÉSOR'].forEach((s, i) => around(d, s, C, WAS.find((q) => q.name === `mission-${i + 1}`), 0.1205, 0.0048, 'creme', true));
}
export const art = () => pull({ inks: INKS, paint, seed: 1936 });
export const plastics = () => pull({ inks: INKS, height: 2048, paint: ({ g }) => {
  g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 1.4); g.fillStyle = 'jade'; g.fillRect(-0.02, 0.37, 0.7, 0.9);
  for (let j = 0; j < 20; j++) for (let i = 0; i < 20; i++) { const x = (i + 0.5) * 0.028, y = 0.39 + j * 0.028; rect(g, x - 0.011, y - 0.0035, x + 0.011, y + 0.0035, (i + j) % 2 ? 'rouge' : 'creme'); rect(g, x - 0.0035, y - 0.011, x + 0.0035, y + 0.011, (i + j) % 2 ? 'rouge' : 'creme'); }
} });
export const apronInk = () => apron(HEX, 'LE TEMPLE DU VOLCAN', 'EXPÉDITION PERDUE · 1936', (g) => {
  const u = 0.0062; for (let i = -1; i < 16; i++) for (const [y, c, o] of [[0.083, 'rouge', 0], [0.04, 'jade', 3], [-0.003, 'or', 0]]) { const x = (i * 6 + o) * u, q = (a, b, e, f) => rect(g, x + a * u, y + b * u, x + e * u, y + f * u, HEX[c]); q(0, 0, 5, 1); q(0, 1, 1, 5); q(1, 4, 4, 5); q(3, 2, 4, 4); q(5, 0, 6, 1); }
});
export const cardsInk = () => cards(HEX, [
  [['GARDEZ', 'TROIS', 'BILLES'], (g, x, y) => { shape(g, [[x - 0.015, y - 0.0105], [x + 0.015, y - 0.0105], [x + 0.0045, y + 0.0035], [x - 0.0045, y + 0.0035]], HEX.creme); for (const [a, b] of [[-0.0085, 0.009], [0, 0.0125], [0.0085, 0.009]]) disc(g, x + a, y + b, 0.0029, HEX.creme); }],
  [['ABATTEZ', 'LE', 'PONT'], (g, x, y) => { for (let i = 0; i < 4; i++) rect(g, x - 0.015 + i * 0.0035, y - 0.0105 + i * 0.0052, x + 0.015 - i * 0.0035, y - 0.0057 + i * 0.0052, HEX.creme); rect(g, x - 0.0024, y - 0.0105, x + 0.0024, y - 0.001, HEX.rouge); }],
]);
/** Bas de table : sur chaque contre-pente, l'escalier d'une pyramide. */
export function live(stage) {
  const run = before(stage), stone = stage.mat('#c9a877', { rough: 0.7 }), N = 7, tiers = [];
  for (const m of [(x) => x, mirror]) for (let i = 0; i < N; i++) {
    const y1 = 0.3205 - i * 0.0118, y0 = y1 - 0.0113, out = X(-0.1425), inn = X(-0.1425) + 0.0065 + 0.0052 * i, z = 0.0405, low = y0 < 0.262 ? (0.262 - y0) * 1.0 : 0, [a, b] = [m(out + low), m(inn + (low ? 0.002 : 0))];
    tiers.push(box(Math.min(a, b), y0, z, Math.max(a, b), y1, z + 0.003 + 0.0022 * (N - i)));
  }
  stage.add(fuse(...tiers), stone);
  return run;
}
