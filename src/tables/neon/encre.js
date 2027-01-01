// Identité : Pluie de néons (`?table=neon&libre`). Une seule idée : vu du ciel. Un parapluie grand comme la table traverse un passage
// piéton sous la pluie ; la fenêtre est sa pointe.
import { AXIS, X, mirror } from '../../kit/cabinet.js';
import { apron, bulbs, cards, disc, edges, house, labels, pads, pits, ring, shape, title } from '../../view/maison.js';
import { pull } from '../../view/serigraphie.js';
import { V, box, fuse, plate, turned } from '../../view/geo.js';
import { smooth } from '../vague/estampe.js';
import { ccw } from '../../view/parts.js';
import { BUMPERS, ETAL, MUR, TOUR } from './plan.js';
import { C, INSERTS as WAS } from './look.js';
import { live as before } from './live.js';

export { hush, nest } from '../../view/maison.js';
export const FLIPPER = { cap: '#ff2e86', band: '#f1eef2', hub: 'steel', spinner: '#ffc21a' };
export const plates = { gold: '#ffc21a', won: ['#ff2e86', '#6c0a34'], empty: ['#1691b8', '#07303f'], ...house };
export const INSERTS = bulbs(WAS, /exterieur|ascenseur|passerelle|extra|double-[34]|bloc|taxi/).map((q) => (q.color === 0xffd9a0 ? { ...q, color: 0xf4f0ff } : q)); // ici, l'ampoule est blanche
const INKS = {
  creme: { hex: '#f1eef2', lays: 0.97, off: [0.35, -0.2] }, or: { hex: '#ffbf14', lays: 0.96, off: [-0.4, 0.15] }, ciel: { hex: '#17a3cc', lays: 0.95, off: [0.3, 0.35] },
  rouge: { hex: '#f8256f', lays: 0.96, off: [-0.3, -0.35] }, nuit: { hex: '#131126', lays: 0.97 },
};
export const rails = { wire: 'ciel', trim: 'rouge' }; // fils laqués et cadre teinté
export const HEX = Object.fromEntries(Object.entries(INKS).map(([k, { hex }]) => [k, hex])), both = [(x) => x, mirror];
const at = (a, r, [x, y] = C) => [x + r * Math.cos(a), y + r * Math.sin(a)];
/** Un parapluie vu de dessus : huit pans creusés, les baleines qui dépassent. `turn` : son angle. */
function brolly(g, c, r, [a, b], { turn = 0, n = 8, e = 0.004, rib = 'nuit' } = {}) {
  const s = (2 * Math.PI) / n, pan = (i, k) => { const t0 = turn + i * s, l = []; for (let j = 0; j <= 12; j++) { const q = j / 12; l.push(at(t0 + q * s, (r + k) * (1 - 0.52 * (0.25 - (q - 0.5) ** 2)), c)); } return l; };
  for (let i = 0; i < n; i++) shape(g, [c, ...pan(i, e)], 'nuit'); for (let i = 0; i < n; i++) shape(g, [c, ...pan(i, 0)], i % 2 ? a : b);
  g.lineCap = 'round'; for (let i = 0; i < n; i++) { const t = turn + i * s; g.beginPath(); g.moveTo(...at(t, r * 0.1, c)); g.lineTo(...at(t, r * 1.035, c)); g.lineWidth = r * 0.02; g.strokeStyle = rib; g.stroke(); disc(g, ...at(t, r * 1.04, c), r * 0.027, 'nuit'); }
}
/** Un taxi, vu de dessus. */
function cab(g, x, y, a, l) { const p = (u, v) => [x + u * l * Math.cos(a) - v * l * Math.sin(a), y + u * l * Math.sin(a) + v * l * Math.cos(a)], r = (u0, v0, u1, v1, c) => shape(g, [p(u0, v0), p(u1, v0), p(u1, v1), p(u0, v1)], c); shape(g, [p(0.5, 0.17), p(1.5, 0.42), p(1.5, -0.42), p(0.5, -0.17)], 'creme'); r(-0.56, -0.28, 0.56, 0.28, 'nuit'); r(-0.5, -0.22, 0.5, 0.22, 'or'); r(-0.3, -0.18, 0.2, 0.18, 'nuit'); r(-0.18, -0.18, 0.06, 0.18, 'or'); r(-0.1, -0.1, -0.02, 0.1, 'creme'); }
const NAMES = { 'orbite-g': 'PÉRIPH’', hologramme: 'HOLO', etal: 'ÉTAL', passerelle: ['PASSERELLE', -0.0005, -0.0215], ascenseur: 'TOUR', noyau: 'NOYAU', express: 'EXPRESS', 'orbite-d': 'PÉRIPH’' };
function paint(d) {
  const { g } = d;
  g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 1.4);
  // ── Les toits : des blocs, quelques fenêtres ; dans les rues, des parapluies.
  for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) { const x = 0.012 + i * 0.142 + (j % 2) * 0.02, y = 0.665 + j * 0.128, w = 0.116, h = 0.1, c = ['ciel', 'rouge', 'nuit', 'or', 'nuit', 'ciel', 'rouge'][(i * 3 + j * 2) % 7]; if (c === 'nuit') { shape(g, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], 'ciel'); shape(g, [[x + 0.004, y + 0.004], [x + w - 0.004, y + 0.004], [x + w - 0.004, y + h - 0.004], [x + 0.004, y + h - 0.004]], 'nuit'); } else { shape(g, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c); shape(g, [[x + w * 0.68, y], [x + w, y], [x + w, y + h], [x + w * 0.68, y + h]], 'nuit'); } for (let k = 0; k < 6; k++) { const u = x + 0.014 + (k % 3) * 0.024, v = y + 0.026 + Math.floor(k / 3) * 0.034; shape(g, [[u, v], [u + 0.012, v], [u + 0.012, v + 0.017], [u, v + 0.017]], c === 'nuit' ? 'or' : 'creme'); } }
  for (const [x, y, r, a, b] of [[X(0.07), 0.9, 0.036, 'rouge', 'or'], [X(0.118), 0.985, 0.03, 'or', 'nuit'], [X(0.03), 1.02, 0.032, 'ciel', 'creme'], [X(0.175), 1.06, 0.034, 'rouge', 'or'], [X(0.05), 1.11, 0.03, 'creme', 'nuit']]) brolly(g, [x, y], r, [a, b], { turn: x * 9 });
  // ── La rue : un passage piéton, large comme la table.
  g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 0.715);
  for (let i = -3; i <= 3; i++) { const u = i * 0.083, p = (y) => X(u * (1.06 - (y - 0) * 0.55)), w = (y) => 0.0235 * (1.06 - y * 0.55); shape(g, [[p(-0.06) - w(-0.06), -0.06], [p(-0.06) + w(-0.06), -0.06], [p(0.205) + w(0.205), 0.205], [p(0.205) - w(0.205), 0.205]], i % 2 ? 'creme' : 'ciel'); }
  // La pluie : des traits penchés, tous pareils.
  for (let i = 0; i < 70; i++) { const x = (i * 0.1271) % 0.57, y = 0.22 + ((i * 0.0719) % 0.42), l = 0.02 + 0.016 * ((i * 7) % 3); d.path([[x, y], [x + l * 0.3, y + l]]).stroke(i % 4 ? 'ciel' : 'rouge', 0.0026); }
  cab(g, X(-0.235), 0.59, Math.PI / 2 - 0.25, 0.046); cab(g, X(0.238), 0.38, -Math.PI / 2, 0.046);
  // ── Le grand parapluie : son ombre, ses pans, ses reflets.
  g.save(); g.translate(0.012, -0.02); brolly(g, C, 0.2, ['nuit', 'nuit'], { turn: Math.PI / 10, n: 10 }); g.restore();
  brolly(g, C, 0.204, ['rouge', 'rouge'], { turn: Math.PI / 10, n: 10, e: 0.0055 }); brolly(g, C, 0.184, ['creme', 'creme'], { turn: Math.PI / 10, n: 10, e: 0 }); brolly(g, C, 0.17, ['rouge', 'rouge'], { turn: Math.PI / 10, n: 10, e: 0 }); // un pan par baleine, un liseré
  for (const i of [2, 3, 4]) { const a = Math.PI / 10 + ((i + 0.5) * Math.PI) / 5; shape(g, [at(a - 0.15, 0.124), at(a - 0.19, 0.15), at(a + 0.02, 0.144), at(a + 0.02, 0.124)], 'creme'); } // la ville s'y reflète
  ring(g, C, WAS, { R: 0.0815, out: 0.1005 }); disc(g, ...C, 0.0655, 'or'); disc(g, ...C, 0.062, 'nuit'); brolly(g, C, 0.0555, ['or', 'or'], { turn: Math.PI / 10, n: 10, e: 0.001 }); disc(g, ...C, 0.0185, 'nuit'); disc(g, ...C, 0.0145, 'rouge'); disc(g, ...C, 0.0055, 'creme');
  // ── Le terrain.
  edges(d, { strip: 'rouge', dot: 'or', marks: ['or', 'rouge'] });
  shape(g, [[ETAL.x - 0.033, 0.655], [ETAL.x + 0.033, 0.655], [ETAL.x + 0.033, ETAL.back], [ETAL.x - 0.033, ETAL.back]], 'nuit'); shape(g, [[TOUR.x - 0.0305, 0.635], [TOUR.x + 0.0305, 0.635], [TOUR.x + 0.0305, TOUR.back], [TOUR.x - 0.0305, TOUR.back]], 'nuit'); shape(g, [[MUR.x0 - 0.004, 0.69], [MUR.x1 + 0.004, 0.69], [MUR.x1 + 0.004, MUR.y + 0.004], [MUR.x0 - 0.004, MUR.y + 0.004]], 'nuit');
  pits(d, [ETAL]); pads(d, BUMPERS, 'creme', 'rouge');
  title(d, 'PLUIE DE', 'NÉONS'); labels(d, WAS, NAMES);
}
export const art = () => pull({ inks: INKS, paint, seed: 2099 });
export const plastics = () => pull({ inks: INKS, height: 2048, paint: ({ g }) => { g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 1.4); for (let j = 0; j < 44; j++) for (let i = 0; i < 24; i++) { const x = i * 0.025 + (j % 2) * 0.0125, y = 0.34 + j * 0.022; shape(g, [[x, y], [x + 0.004, y], [x + 0.0105, y + 0.019], [x + 0.0065, y + 0.019]], (i * 2 + j) % 5 ? 'ciel' : 'rouge'); } } });
export const apronInk = () => apron(HEX, 'PLUIE DE NÉONS', 'MÉGAPOLE, NIVEAU 0 · 2099', (g) => { g.fillStyle = HEX.nuit; g.fillRect(-0.02, -0.06, 0.7, 0.2); const c = Object.fromEntries(Object.keys(HEX).map((k) => [k, HEX[k]])); [[0.045, 0.075, 'rouge', 'or'], [0.115, 0.045, 'ciel', 'nuit'], [0.19, 0.07, 'or', 'creme'], [0.265, 0.05, 'rouge', 'nuit'], [0.34, 0.075, 'creme', 'ciel'], [0.42, 0.045, 'or', 'nuit'], [0.495, 0.075, 'rouge', 'or'], [0.02, 0.005, 'or', 'nuit'], [0.155, -0.02, 'rouge', 'or'], [0.405, -0.02, 'ciel', 'creme'], [0.54, 0.005, 'ciel', 'nuit']].forEach(([x, y, a, b], i) => { const n = 8, s = Math.PI / 4, r = 0.041, t = i * 0.7; for (const e of [0.003, 0]) for (let k = 0; k < n; k++) { const l = [[x, y]]; for (let j = 0; j <= 10; j++) { const q = j / 10; l.push(at(t + (k + q) * s, (r + e) * (1 - 0.52 * (0.25 - (q - 0.5) ** 2)), [x, y])); } shape(g, l, e ? c.nuit : c[k % 2 ? a : b]); } disc(g, x, y, 0.0032, c.nuit); }); });
export const cardsInk = () => cards(HEX, [
  [['MONTEZ', 'DANS', 'LA TOUR'], (g, x, y) => { g.fillStyle = HEX.creme; g.fillRect(x - 0.0068, y - 0.0125, 0.0136, 0.0215); g.fillRect(x - 0.0035, y + 0.009, 0.007, 0.0035); g.fillRect(x - 0.0007, y + 0.0125, 0.0014, 0.0035); g.fillStyle = HEX.rouge; for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) g.fillRect(x - 0.0045 + i * 0.0055, y + 0.0045 - j * 0.0048, 0.0035, 0.0028); }],
  [['ABATTEZ', 'LE MUR', 'DE DONNÉES'], (g, x, y) => { g.fillStyle = HEX.creme; for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { if (j === 2 && i === 1) continue; const u = x - 0.0135 + i * 0.0092 + (j % 2) * 0.0018 - 0.0005; g.fillRect(u, y - 0.0105 + j * 0.0054, 0.008, 0.0042); } }],
]);
/** Bas de table : un taxi volant garé sur chaque contre-pente. */
export function live(stage) {
  const run = before(stage), body = stage.mat('#ffbf14', { rough: 0.18 }), dark = stage.mat('#131126', { rough: 0.12 }), pink = stage.mat('#f8256f', { rough: 0.3 }), white = stage.mat('#f1eef2', { rough: 0.3 });
  for (const m of both) {
    const s = m === mirror ? -1 : 1, g = stage.group(V(m(X(-0.1265)), 0.2705, 0.0425)); g.rotation.y = s * 0.36;
    const car = (w, l, z, h, k = 0) => plate(ccw(smooth([[-w, -l + 0.004], [-w + 0.003, -l], [w - 0.003, -l], [w, -l + 0.004], [w, l - 0.006], [w * 0.6, l], [-w * 0.6, l], [-w, l - 0.006], [-w, -l + 0.004]], 72).slice(0, -1).map(([x, y]) => [AXIS + x, y + k])), z, h, { bevel: 0.0011 });
    stage.add(car(0.0118, 0.0265, 0.0008, 0.0055), body, g); stage.add(car(0.0097, 0.0148, 0.0058, 0.0042, -0.003), dark, g); stage.add(car(0.0084, 0.0085, 0.0095, 0.0012, -0.0035), body, g);
    stage.add(box(AXIS - 0.0062, -0.0052, 0.0105, AXIS + 0.0062, -0.0018, 0.0138), white, g); stage.add(fuse(...[-1, 1].map((q) => box(AXIS + q * 0.0072 - 0.0022, 0.0245, 0.0025, AXIS + q * 0.0072 + 0.0022, 0.0272, 0.0048))), white, g); stage.add(fuse(...[-1, 1].map((q) => box(AXIS + q * 0.0078 - 0.0022, -0.0272, 0.0025, AXIS + q * 0.0078 + 0.0022, -0.0252, 0.0048))), pink, g); void turned;
  }
  return run;
}
