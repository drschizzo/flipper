// Identité : Carnaval de Venise (`?table=venise&libre`). Une seule idée : le loup. Un masque d'Arlequin plus large que la table, mi-crème
// mi-rouge, coiffé de plumes ; la lune est le bijou de son front.
import { AXIS, X, mirror } from '../../kit/cabinet.js';
import { apron, around, bulbs, cards, disc, edges, house, labels, lane, pads, pits, ring, shape, slots, taper, title } from '../../view/maison.js';
import { pull } from '../../view/serigraphie.js';
import { V, ball3, fuse, plate } from '../../view/geo.js';
import { smooth } from '../vague/estampe.js';
import { ccw } from '../../view/parts.js';
import { BUMPERS, CELL, LION, QUAY } from './plan.js';
import { C, INSERTS as WAS } from './look.js';
import { live as before } from './live.js';

export { hush, nest } from '../../view/maison.js';
export const FLIPPER = { cap: '#e9a92f', band: '#f6ead0', hub: 'brass', spinner: '#c0243a' };
export const plates = { gold: '#e9a92f', won: ['#c0243a', '#5a0a17'], empty: ['#137a76', '#06302f'], ...house };
export const INSERTS = bulbs(WAS, /exterieur|canal|captif|soupirs|extra|cle|maree/);
const INKS = {
  creme: { hex: '#f6ead0', lays: 0.97, off: [0.35, -0.2] }, or: { hex: '#e9a52a', lays: 0.96, off: [-0.4, 0.15] }, jade: { hex: '#137f7a', lays: 0.95, off: [0.3, 0.35] },
  rouge: { hex: '#c0233a', lays: 0.96, off: [-0.3, -0.35] }, nuit: { hex: '#20143a', lays: 0.97 },
};
export const rails = { wire: 'or', trim: 'jade' }; // fils laqués et cadre teinté
export const HEX = Object.fromEntries(Object.entries(INKS).map(([k, { hex }]) => [k, hex])), both = [(x) => x, mirror];
/** Une moitié du loup, en mètres depuis le milieu. */
const HALF = [[0, 0.548], [0.06, 0.562], [0.125, 0.56], [0.19, 0.582], [0.262, 0.622], [0.254, 0.548], [0.246, 0.47], [0.212, 0.397], [0.15, 0.352], [0.095, 0.325], [0.055, 0.285], [0, 0.272]];
const loup = (m, k = 0) => [[m(AXIS), 0.548 + k], ...smooth(HALF.slice(1, 5), 24).map(([u, y]) => [m(AXIS + u + k * 0.6), y + k]), ...smooth(HALF.slice(4), 40).map(([u, y]) => [m(AXIS + u + k), y - k * 0.7]), [m(AXIS), 0.272 - k]];
/** Une plume : son contour, son barbillon, son œil. */
function plume(g, a, r1, w, c, c2) {
  const P = (r, k) => { const t = a + 0.22 * Math.sign(Math.cos(a)) * -((r / r1) ** 2) * Math.abs(Math.cos(a)); return [AXIS + r * Math.cos(t) - k * Math.sin(t), 0.47 + r * Math.sin(t) + k * Math.cos(t)]; };
  const side = (s, e) => smooth([[0.06, 0.006], [r1 * 0.5, w * 0.72], [r1 * 0.82, w], [r1 * 0.97, w * 0.6], [r1 + e, 0]].map(([r, k]) => P(r, s * (k + e))), 26);
  shape(g, [...side(1, 0.0035), ...side(-1, 0.0035).reverse()], 'nuit'); shape(g, [...side(1, 0), ...side(-1, 0).reverse()], c);
  shape(g, taper([0.08, r1 * 0.4, r1 * 0.66].map((r) => P(r, 0)), 0.004, 0.0015), 'nuit'); const e = P(r1 * 0.84, 0); disc(g, ...e, w * 0.56, 'nuit'); disc(g, ...e, w * 0.42, c2); disc(g, ...e, w * 0.18, 'nuit');
}
const NAMES = { 'orbite-g': 'LAGUNE', captif: 'PLOMBS', rialto: 'RIALTO', masque: 'MASQUES', canal: 'CANAL', cloche: 'HORLOGE', soupirs: 'SOUPIRS', lion: 'LE LION', 'orbite-d': 'LAGUNE' };
function paint(d) {
  const { g } = d;
  g.fillStyle = 'jade'; g.fillRect(-0.02, -0.06, 0.7, 1.4);
  // ── La lagune : des vaguelettes plates, en quinconce.
  for (let j = 0; j < 16; j++) for (let i = -1; i < 7; i++) { const x = i * 0.1 + (j % 2) * 0.05, y = 0.64 + j * 0.036; shape(g, [[x, y], [x + 0.038, y + 0.0068], [x + 0.076, y], [x + 0.038, y - 0.0068]], ['nuit', 'creme', 'nuit', 'bois'][j % 4]); }
  // ── Les losanges d'Arlequin, au pied.
  g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 0.34); for (let j = 0; j < 6; j++) for (let i = -4; i <= 4; i++) { const x = AXIS + (i + (j % 2) / 2) * 0.09, y = 0.265 - j * 0.0625, c = ['jade', 'rouge', 'jade', 'or'][(i * 2 + j + 16) % 4]; shape(g, [[x, y + 0.0595], [x + 0.0425, y], [x, y - 0.0595], [x - 0.0425, y]], c); }
  // ── Les plumes, puis le masque.
  for (const [deg, r, c, c2] of [[36, 0.3, 'jade', 'or'], [52, 0.32, 'or', 'rouge'], [68, 0.33, 'creme', 'jade'], [80, 0.34, 'rouge', 'or']]) for (const a of [deg, 180 - deg]) plume(g, (a * Math.PI) / 180, r, 0.033, c, c2); plume(g, Math.PI / 2, 0.34, 0.034, 'or', 'rouge');
  for (const m of both) shape(g, loup(m, 0.0075), 'nuit'); for (const m of both) shape(g, loup(m, 0.0035), 'or');
  both.forEach((m, n) => { shape(g, loup(m, -0.001), n ? 'rouge' : 'creme'); g.save(); g.beginPath(); loup(m, -0.001).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip(); if (n) for (let j = 0; j < 12; j++) for (let i = -8; i <= 8; i++) { const x = AXIS + (i + (j % 2) / 2) * 0.047, y = 0.26 + j * 0.034; if ((i + 20) % 2) shape(g, [[x, y + 0.0315], [x + 0.0215, y], [x, y - 0.0315], [x - 0.0215, y]], 'bois'); } g.restore(); });
  shape(g, [[AXIS - 0.0016, 0.27], [AXIS + 0.0016, 0.27], [AXIS + 0.0016, 0.55], [AXIS - 0.0016, 0.55]], 'nuit');
  // Les yeux : en amande, ourlés d'or ; une larme sous le blanc.
  both.forEach((m) => { const eye = (k) => [...smooth([[0.133 - k, 0.447 - k * 0.3], [0.158, 0.484 + k], [0.198, 0.488 + k], [0.236 + k * 1.3, 0.512 + k * 0.5]], 24), ...smooth([[0.236 + k * 1.3, 0.512 + k * 0.5], [0.222, 0.462 - k], [0.18, 0.43 - k], [0.133 - k, 0.447 - k * 0.3]], 24)].map(([u, y]) => [m(AXIS + u), y]); shape(g, eye(0.0095), 'nuit'); shape(g, eye(0.0065), 'or'); shape(g, eye(0), 'nuit'); });
  for (const [x, y, r] of [[X(-0.172), 0.392, 0.0072]]) { shape(g, [[x - r * 0.92, y + r * 0.35], [x + r * 0.92, y + r * 0.35], [x, y + r * 2.9]], 'rouge'); disc(g, x, y, r, 'rouge'); }
  // ── La lune, son reflet.
  ring(g, C, WAS, { R: 0.098, out: 0.1215 }); disc(g, ...C, 0.0875, 'or'); disc(g, ...C, 0.0845, 'nuit'); for (let i = 0; i < 24; i++) { const a = ((i + 0.5) / 24) * 2 * Math.PI, x = C[0] + 0.0735 * Math.cos(a), y = C[1] + 0.0735 * Math.sin(a), k = i % 2 ? 0.0035 : 0.006; shape(g, [[x, y + k], [x + k * 0.6, y], [x, y - k], [x - k * 0.6, y]], i % 2 ? 'creme' : 'or'); }
  disc(g, ...C, 0.0565, 'or'); disc(g, ...C, 0.0535, 'nuit'); g.save(); g.beginPath(); g.arc(...C, 0.0535, 0, 7); g.clip(); g.fillStyle = 'jade'; g.fillRect(C[0] - 0.06, C[1] - 0.06, 0.12, 0.051); disc(g, C[0], C[1] + 0.0175, 0.0225, 'creme'); disc(g, C[0] - 0.006, C[1] + 0.023, 0.0045, 'bois'); disc(g, C[0] + 0.0085, C[1] + 0.0135, 0.0032, 'bois'); g.fillStyle = 'nuit'; g.fillRect(C[0] - 0.06, C[1] - 0.0125, 0.12, 0.0035);
  for (let i = 0; i < 5; i++) { const y = C[1] - 0.019 - i * 0.0075, w = 0.021 - i * 0.0028 - (i % 2) * 0.006; shape(g, [[C[0] - w, y], [C[0], y + 0.0026], [C[0] + w, y], [C[0], y - 0.0026]], 'creme'); } g.restore();
  // ── Le terrain.
  edges(d, { strip: 'rouge', dot: 'or', marks: ['or', 'rouge'] });
  lane(d, CELL.x, CELL.y, CELL.back); shape(g, [[QUAY.x - 0.0225, 0.605], [QUAY.x + 0.0225, 0.605], [QUAY.x + 0.0225, 0.83], [QUAY.x - 0.0225, 0.83]], 'nuit'); for (let i = 0; i < 3; i++) { const y = 0.655 + i * 0.022; d.path([[QUAY.x - 0.012, y - 0.008], [QUAY.x, y + 0.003], [QUAY.x + 0.012, y - 0.008]]).stroke(i % 2 ? 'or' : 'rouge', 0.0055); }
  pits(d, [LION]); pads(d, BUMPERS, 'creme', 'rouge'); slots(d, 0.0265, 0.4475, 3, 0.033, 0.0285);
  title(d, 'CARNAVAL', 'DE VENISE'); labels(d, WAS, NAMES);
  ['LE BAL', 'PLOMBS', 'VERRE', 'RÉGATE', 'LETTRE', 'BUCENTAURE'].forEach((s, i) => around(d, s, C, WAS.find((q) => q.name === `mission-${i + 1}`), 0.1135, i === 5 ? 0.0038 : 0.0044, 'creme', true));
}
export const art = () => pull({ inks: INKS, paint, seed: 1757 });
export const plastics = () => pull({ inks: INKS, height: 2048, paint: ({ g }) => { g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 1.4); for (let j = 0; j < 36; j++) for (let i = 0; i < 20; i++) { const x = (i + (j % 2) / 2) * 0.03, y = 0.36 + j * 0.0225; shape(g, [[x, y + 0.0205], [x + 0.0135, y], [x, y - 0.0205], [x - 0.0135, y]], ['jade', 'rouge', 'jade', 'or'][(i * 2 + j) % 4]); } } });
export const apronInk = () => apron(HEX, 'CARNAVAL DE VENISE', 'SÉRÉNISSIME · 1757', (g) => { for (let j = 0; j < 7; j++) for (let i = -1; i < 11; i++) { const x = AXIS + (i - 5 + (j % 2) / 2) * 0.056, y = 0.115 - j * 0.0375; shape(g, [[x, y + 0.035], [x + 0.0255, y], [x, y - 0.035], [x - 0.0255, y]], HEX[['jade', 'rouge', 'creme', 'or'][(i * 2 + j + 8) % 4]]); } });
export const cardsInk = () => cards(HEX, [
  [['RETOURNEZ', 'QUATRE', 'MASQUES'], (g, x, y) => { for (const s of [-1, 1]) { shape(g, smooth([[x, y + 0.004], [x + s * 0.008, y + 0.0062], [x + s * 0.0162, y + 0.0095], [x + s * 0.0135, y - 0.0015], [x + s * 0.006, y - 0.0065], [x, y - 0.0035]], 24), HEX.creme); } shape(g, [[x - 0.003, y + 0.005], [x + 0.003, y + 0.005], [x + 0.003, y - 0.004], [x - 0.003, y - 0.004]], HEX.creme); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * 0.0072, y + 0.0012, 0.0036, 0.0021, s * 0.3, 0, 7); g.fillStyle = HEX.rouge; g.fill(); } }],
  [['PRENEZ', 'LA', 'GONDOLE'], (g, x, y) => { shape(g, smooth([[x - 0.0152, y + 0.006], [x - 0.011, y - 0.0035], [x, y - 0.0066], [x + 0.0105, y - 0.0035], [x + 0.0142, y + 0.009]], 24).concat(smooth([[x + 0.0142, y + 0.009], [x + 0.0085, y + 0.0002], [x, y - 0.0016], [x - 0.0085, y + 0.0002], [x - 0.0152, y + 0.006]], 24)), HEX.creme); shape(g, [[x - 0.0055, y - 0.0005], [x + 0.0025, y - 0.0005], [x + 0.0015, y + 0.0052], [x - 0.0045, y + 0.0052]], HEX.creme); shape(g, [[x - 0.012, y - 0.0115], [x + 0.012, y - 0.0115], [x + 0.008, y - 0.0092], [x - 0.008, y - 0.0092]], HEX.creme); }],
]);
/** Bas de table : un loup d'or et sa plume sur chaque contre-pente. */
export function live(stage) {
  const run = before(stage), or = stage.mat('#e9a52a', { rough: 0.25 }), red = stage.mat('#c0233a', { rough: 0.5 }), cream = stage.mat('#f6ead0', { rough: 0.5 }), dark = stage.mat('#20143a', { rough: 0.35 });
  for (const m of both) {
    const s = m === mirror ? -1 : 1, g = stage.group(V(m(X(-0.1195)), 0.2535, 0.0418)), f = ([x, y]) => [AXIS + s * x, y], feather = (a, r, w, z) => { const p = (q, k) => f([0.002 + q * Math.cos(a) - k * Math.sin(a), 0.006 + q * Math.sin(a) + k * Math.cos(a)]); return plate(ccw([...smooth([p(0, 0), p(r * 0.55, w), p(r * 0.92, w * 0.7), p(r, 0)], 14), ...smooth([p(r, 0), p(r * 0.92, -w * 0.7), p(r * 0.55, -w), p(0, 0)], 14).slice(1, -1)]), z, 0.0013, { bevel: 0.0003 }); };
    g.rotation.y = s * 0.12; stage.add(fuse(feather(1.95, 0.052, 0.0055, 0), feather(1.35, 0.034, 0.005, 0)), red, g); stage.add(feather(1.68, 0.047, 0.0055, 0.0012), cream, g);
    const half = (q) => smooth([[0, 0.0075], [0.006, 0.0095], [0.0125, 0.0115], [0.0188, 0.0145], [0.0178, 0.0035], [0.0125, -0.0055], [0.0055, -0.0085], [0, -0.0062]], 40).map(([x, y]) => [q * x, y]);
    stage.add(plate(ccw([...half(1), ...half(-1).reverse().slice(1, -1)].map(f)), 0.0022, 0.0026, { bevel: 0.0008 }), or, g); stage.add(fuse(...[-1, 1].map((q) => ball3(AXIS + q * 0.0084, 0.0018, 0.0048, 0.0041, { sy: 0.62, sz: 0.16, n: 20 }))), dark, g); stage.add(ball3(AXIS, 0.0062, 0.0052, 0.0021, { n: 14 }), red, g);
  }
  return run;
}
