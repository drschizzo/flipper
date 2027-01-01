// Identité : La Tour de Babel (`?table=babel&libre`). Une seule idée : on est au pied. La tour peinte occupe toute la table, étage sur étage,
// et la vraie, au fond, en est le sommet. La fenêtre est sa porte ; sous les batteurs, les briques des fondations.
import { AXIS, X, mirror } from '../../kit/cabinet.js';
import { apron, around, bulbs, cards, disc, edges, house, labels, lane, pads, pits, shape, title } from '../../view/maison.js';
import { pull } from '../../view/serigraphie.js';
import { V, box, fuse, plate, tube } from '../../view/geo.js';
import { ccw } from '../../view/parts.js';
import { DOCK, KILNS, PORTE, TOWER } from './plan.js';
import { C, INSERTS as WAS, road } from './look.js';
import { live as before } from './live.js';

export { hush, nest } from '../../view/maison.js';
export const FLIPPER = { cap: '#c5321f', band: '#f4e8cd', hub: 'brass', spinner: '#c5321f' };
export const plates = { gold: '#e7a733', won: ['#c5321f', '#571108'], empty: ['#2c6f8c', '#0c2936'], ...house };
export const INSERTS = bulbs(WAS, /exterieur|porte|treuil|extra|etage-5|charge/);
const INKS = {
  creme: { hex: '#f4e8cd', lays: 0.97, off: [0.35, -0.2] }, or: { hex: '#e7a433', lays: 0.96, off: [-0.4, 0.15] }, ciel: { hex: '#2b7596', lays: 0.95, off: [0.3, 0.35] },
  rouge: { hex: '#c5321f', lays: 0.96, off: [-0.3, -0.35] }, nuit: { hex: '#1e1a26', lays: 0.97 },
};
export const rails = { wire: 'or', trim: 'ciel' }; // fils laqués et cadre teinté
export const HEX = Object.fromEntries(Object.entries(INKS).map(([k, { hex }]) => [k, hex])), both = [(x) => x, mirror];
const cloud = (g, list, c = 'creme') => { for (const e of [0.0035, 0]) for (const [x, y, r] of list) disc(g, x, y, r + e, e ? 'nuit' : c); };
/** Un étage : un anneau vu d'en bas, penché comme la rampe qui monte. `y` son pied, `w` sa demi-largeur, `n` ses arcades. */
function tier(g, y, h, w, n, c, tilt) {
  const arc = (k, o = 0) => Array.from({ length: 31 }, (_, i) => { const s = -1 + i / 15; return [AXIS + s * (w - k * 0.014 + o), y + k * h + tilt * s + 0.019 * s * s - 0.019]; }), ring = (a, b, o, q) => shape(g, [...arc(a, o), ...arc(b, o).reverse()], q);
  ring(-0.08, 1.06, 0.004, 'nuit'); ring(0, 1, 0, c); ring(0.8, 1, 0.006, 'nuit'); ring(0.84, 0.985, 0.004, 'creme');
  for (let i = 0; i < n; i++) { const s = -0.9 + (1.8 * (i + 0.5)) / n, q = Math.sqrt(1 - s * s * 0.75), x = AXIS + s * w, b = y + 0.06 * h + tilt * s + 0.019 * s * s - 0.019, a = (w / n) * 0.62 * q, t = h * 0.42; for (const [k, z] of [[1.28, 'creme'], [1, 'nuit']]) { const l = [[x - a * k, b]]; for (let j = 0; j <= 10; j++) l.push([x - a * k * Math.cos((j / 10) * Math.PI), b + t + a * k * Math.sin((j / 10) * Math.PI)]); l.push([x + a * k, b]); shape(g, l, z); } }
}
/** Des briques, grandes ; une sur cinq est rouge. */
const bricks = (g, x0, y0, nx, ny, w, h, c) => { for (let j = 0; j < ny; j++) for (let i = -1; i < nx; i++) { const x = x0 + (i + (j % 2) / 2) * w, y = y0 + j * h; shape(g, [[x + 0.0022, y + 0.0022], [x + w - 0.0022, y + 0.0022], [x + w - 0.0022, y + h - 0.0022], [x + 0.0022, y + h - 0.0022]], c((i * 3 + j * 7 + 21) % 10)); } };
const NAMES = { 'orbite-g': 'RONDE', spirale: 'SPIRALE', porte: 'PORTE', pierre: 'PIERRES', aqueduc: 'AQUEDUC', barque: 'BARQUE', treuil: 'ROUE' };
function paint(d) {
  const { g } = d;
  g.fillStyle = 'ciel'; g.fillRect(-0.02, -0.06, 0.7, 1.4);
  // ── Le ciel : des rayons depuis la tour, des nuages.
  const T = [TOWER.x, TOWER.y]; for (let i = 0; i < 18; i++) { const a = (i / 18) * 2 * Math.PI, p = (r, t) => [T[0] + r * Math.cos(a + t), T[1] + r * Math.sin(a + t)]; shape(g, [p(0.05, 0), p(0.8, 0.085), p(0.8, -0.085)], 'or'); }
  disc(g, ...T, 0.128, 'nuit'); disc(g, ...T, 0.1235, 'creme'); disc(g, ...T, 0.108, 'rouge'); for (let i = 0; i < 24; i++) { const a = (i / 24) * 2 * Math.PI, p = (r, t) => [T[0] + r * Math.cos(a + t), T[1] + r * Math.sin(a + t)]; shape(g, [p(0.108, 0.07), p(0.085, 0.05), p(0.085, -0.05), p(0.108, -0.07)], 'nuit'); }
  cloud(g, [[0.37, 0.9, 0.03], [0.41, 0.885, 0.036], [0.455, 0.9, 0.03]]); cloud(g, [[0.09, 1.1, 0.03], [0.13, 1.115, 0.036], [0.17, 1.1, 0.028]]); cloud(g, [[0.4, 1.13, 0.028], [0.44, 1.145, 0.034], [0.48, 1.13, 0.026]]);
  // ── Le port, à droite.
  shape(g, [[X(0.088), 0.655], [0.6, 0.655], [0.6, 0.845], [X(0.088), 0.845]], 'nuit'); shape(g, [[X(0.092), 0.655], [0.6, 0.655], [0.6, 0.841], [X(0.092), 0.841]], 'ciel'); for (let j = 0; j < 6; j++) for (let i = 0; i < 3; i++) { const x = X(0.098) + i * 0.055 + (j % 2) * 0.02, y = 0.678 + j * 0.029; shape(g, [[x, y], [x + 0.02, y + 0.0052], [x + 0.04, y], [x + 0.02, y - 0.0052]], j % 2 ? 'nuit' : 'creme'); }
  // ── Les fondations.
  g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 0.33); bricks(g, AXIS - 0.45, -0.07, 11, 8, 0.09, 0.0415, (k) => (k % 5 === 1 ? 'rouge' : k % 2 ? 'bois' : 'or'));
  // ── La tour.
  for (const [y, h, w, n, c, t] of [[0.6, 0.075, 0.128, 7, 'rouge', -0.008], [0.522, 0.082, 0.168, 9, 'or', 0.009], [0.436, 0.09, 0.204, 9, 'rouge', -0.01], [0.345, 0.095, 0.236, 9, 'or', 0.011], [0.25, 0.1, 0.262, 9, 'rouge', -0.011]].reverse()) tier(g, y, h, w, n, c, t);
  for (const m of both) cloud(g, [[0.262, 0.585, 0.026], [0.225, 0.6, 0.027], [0.19, 0.612, 0.02]].map(([u, y, r]) => [m(AXIS + u), y, r])); cloud(g, [[X(-0.262), 0.46, 0.022], [X(-0.235), 0.452, 0.018]]);
  // ── La porte, sa chaussée en spirale.
  disc(g, ...C, 0.1355, 'nuit'); disc(g, ...C, 0.132, 'creme'); disc(g, ...C, 0.1275, 'nuit');
  d.path(Array.from({ length: 90 }, (_, i) => road(200 + i * 3.68))).stroke('rouge', 0.0245); for (let i = 0; i < 60; i++) { const a = 204 + i * 5.4; if (!WAS.some((q) => Math.hypot(q.x - road(a)[0], q.y - road(a)[1]) < 0.0135)) disc(g, ...road(a), 0.0021, 'creme'); }
  disc(g, ...C, 0.0625, 'nuit'); disc(g, ...C, 0.0595, 'or'); for (const [r, n, c, e] of [[0.0565, 20, 'rouge', 'creme'], [0.042, 15, 'or', 'rouge'], [0.0285, 10, 'creme', 'or']]) { disc(g, ...C, r + 0.0018, 'nuit'); for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI + r * 40, s = Math.PI / n - 0.0009 / r, p = (q, t) => [C[0] + q * Math.cos(a + t), C[1] + q * Math.sin(a + t)]; shape(g, [p(r, -s), p(r, 0), p(r, s), p(r - 0.0125, s), p(r - 0.0125, -s)], i % 3 ? c : e); } } disc(g, ...C, 0.0145, 'nuit'); disc(g, ...C, 0.0055, 'or');
  // ── Le terrain.
  edges(d, { strip: 'rouge', dot: 'or', orbits: [false, false] });
  shape(g, [[0.017, 0.655], [X(-0.2085), 0.655], [X(-0.2085), 0.935], [0.017, 0.935]], 'nuit'); for (let i = 0; i < 6; i++) { const x = X(-0.2335), y = 0.69 + i * 0.038; d.path([[x - 0.012, y], [x, y + 0.012], [x + 0.012, y]]).stroke(i % 2 ? 'rouge' : 'or', 0.0058); }
  lane(d, PORTE.x, 0.672, PORTE.y); shape(g, [[DOCK.x0 - 0.016, DOCK.y - 0.006], [DOCK.x1 + 0.016, DOCK.y - 0.006], [DOCK.x1 + 0.016, DOCK.y + 0.006], [DOCK.x0 - 0.016, DOCK.y + 0.006]], 'nuit');
  pits(d, [PORTE]); pads(d, KILNS, 'creme', 'rouge');
  title(d, 'LA TOUR DE', 'BABEL'); labels(d, WAS, NAMES);
  ['PIERRES', 'FOURNÉE', 'PORT', 'CORVÉE', 'NEMROD', 'TOUS'].forEach((s, i) => { const q = WAS.find((z) => z.name === `mission-${i + 1}`); around(d, s, C, q, Math.hypot(q.x - C[0], q.y - C[1]) + 0.0155, 0.004, 'creme', true); });
}
export const art = () => pull({ inks: INKS, paint, seed: 1563 });
export const plastics = () => pull({ inks: INKS, height: 2048, paint: ({ g }) => { g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 1.4); bricks(g, -0.02, 0.33, 17, 48, 0.038, 0.0175, (k) => (k % 4 === 1 ? 'or' : 'rouge')); } });
export const apronInk = () => apron(HEX, 'LA TOUR DE BABEL', 'ANVERS · 1563', (g) => { bricks(g, AXIS - 0.36, -0.06, 15, 9, 0.052, 0.0215, (k) => HEX[k === 4 ? 'creme' : k % 5 === 1 ? 'or' : k % 7 === 2 ? 'ciel' : 'rouge']); });
export const cardsInk = () => cards(HEX, [
  [['ÉLEVEZ', 'LA', 'TOUR'], (g, x, y) => { g.fillStyle = HEX.creme; for (let j = 0; j < 4; j++) { const w = 0.0125 - j * 0.0025; shape(g, [[x - w, y - 0.0125 + j * 0.0066], [x + w, y - 0.0115 + j * 0.0066], [x + w - 0.001, y - 0.0062 + j * 0.0066], [x - w + 0.001, y - 0.0072 + j * 0.0066]], HEX.creme); } for (let i = -1; i <= 1; i++) disc(g, x + i * 0.0065, y - 0.0092, 0.0014, HEX.rouge); for (let i = 0; i < 2; i++) disc(g, x - 0.003 + i * 0.006, y - 0.0026, 0.0013, HEX.rouge); }],
  [['MARCHEZ', 'DANS', 'LA ROUE'], (g, x, y) => { disc(g, x, y, 0.0138, HEX.creme); disc(g, x, y, 0.0112, HEX.rouge); g.lineWidth = 0.0018; g.strokeStyle = HEX.creme; for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4; g.beginPath(); g.moveTo(x - 0.0125 * Math.cos(a), y - 0.0125 * Math.sin(a)); g.lineTo(x + 0.0125 * Math.cos(a), y + 0.0125 * Math.sin(a)); g.stroke(); } disc(g, x, y, 0.0032, HEX.creme); }],
]);
/** Bas de table : un tas de briques et la truelle sur chaque contre-pente. */
export function live(stage) {
  const run = before(stage), { steel } = stage, [red, gold, wood] = [['#c5321f', 0.7], ['#e7a433', 0.7], ['#6e4324', 0.45]].map(([c, rough]) => stage.mat(c, { rough }));
  for (const m of both) {
    const s = m === mirror ? -1 : 1, g = stage.group(V(m(X(-0.1205)), 0.2525, 0.0416)), brick = (u, v, z, a = 0) => { const w = 0.0108, h = 0.0052, c = Math.cos(a), t = Math.sin(a); return plate(ccw([[-w, -h], [w, -h], [w, h], [-w, h]].map(([p, q]) => [AXIS + s * (u + p * c - q * t), v + p * t + q * c])), z, 0.0058, { bevel: 0.0006 }); };
    stage.add(fuse(brick(0.0035, -0.0075, 0), brick(-0.0055, 0.0045, 0, 0.05), brick(-0.0015, -0.0015, 0.006, -0.35)), red, g); stage.add(brick(-0.0115, 0.0165, 0, -0.12), gold, g);
    const f = (u, v) => [AXIS + s * (-0.0135 + u * 0.96 + v * 0.28), 0.0395 - u * 0.28 + v * 0.96]; // la truelle, pointe vers le haut
    stage.add(plate(ccw([f(-0.0058, -0.004), f(0.0058, -0.004), f(0.0048, 0.004), f(0, 0.0145), f(-0.0048, 0.004)]), 0.0042, 0.0009, { bevel: 0.0002 }), steel, g); stage.add(tube([[...f(0, 0.001), 0.0055], [...f(0, -0.005), 0.0092], [...f(0, -0.009), 0.0088]], 0.0009, { sides: 8, step: 0.001 }), steel, g); stage.add(tube([[...f(0, -0.0085), 0.0088], [...f(0, -0.0195), 0.0085]], 0.0021, { sides: 12 }), wood, g); void box;
  }
  return run;
}
