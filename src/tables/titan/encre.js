// Le dessin de la table : Cap sur Titan (`?table=titan&libre`). Une seule idée : Saturne, trop grande pour la table. La fenêtre est la
// planète, les anneaux traversent le plateau de part en part ; au pied, l'horizon de Titan, d'où l'on tire.
import { AXIS, X, mirror } from '../../kit/cabinet.js';
import { apron, around, bulbs, cards, disc, edges, house, labels, pads, pits, ring, shape, title } from '../../view/maison.js';
import { pull } from '../../view/serigraphie.js';
import { fuse, plate, tube } from '../../view/geo.js';
import { ccw } from '../../view/parts.js';
import { BUMPERS, CAPTIVE, PAD, WELL } from './plan.js';
import { C, INSERTS as WAS } from './look.js';
import { live as before } from './live.js';

export { hush, nest } from '../../view/maison.js';
export const FLIPPER = { cap: '#e5602a', band: '#f5ead0', hub: 'steel', spinner: '#e5602a' };
export const plates = { gold: '#f2b04a', won: ['#e5602a', '#8c2c0c'], empty: ['#17305c', '#0a1630'], ...house };
export const INSERTS = bulbs(WAS, /exterieur|fusee|moteurs|captif|extra/);
const INKS = {
  creme: { hex: '#f5ead0', lays: 0.97, off: [0.35, -0.2] }, or: { hex: '#f0aa3c', lays: 0.95, off: [-0.4, 0.15] }, lagon: { hex: '#2b8f97', lays: 0.94, off: [0.3, 0.35] },
  rouge: { hex: '#e25a24', lays: 0.96, off: [-0.3, -0.35] }, nuit: { hex: '#101f42', lays: 0.97 },
};
export const rails = { wire: 'creme', trim: 'lagon' }; // fils laqués et cadre teinté
export const HEX = Object.fromEntries(Object.entries(INKS).map(([k, { hex }]) => [k, hex]));
const TILT = 0.36, oval = (g, a, b, c, [x, y] = C, t = TILT) => { g.beginPath(); g.ellipse(x, y, a, b, t, 0, 7); g.fillStyle = c; g.fill(); };
/** Étoile à quatre branches. */
const spark = (g, x, y, r, c) => shape(g, Array.from({ length: 8 }, (_, i) => { const q = i % 2 ? r * 0.2 : r, a = (i * Math.PI) / 4; return [x + q * Math.cos(a), y + q * Math.sin(a)]; }), c);
/** Fusée à plat, nez vers `a`. */
function rocket(g, x, y, s, a) {
  const p = (l) => l.map(([u, v]) => [x + s * (u * Math.cos(a) - v * Math.sin(a)), y + s * (u * Math.sin(a) + v * Math.cos(a))]), side = [[1.2, 0], [0.85, 0.2], [0.4, 0.32], [-0.1, 0.32], [-0.6, 0.2]];
  shape(g, p([[-0.6, 0.15], [-1.9, 0], [-0.6, -0.15]]), 'or'); for (const q of [-1, 1]) shape(g, p([[0, q * 0.28], [-0.5, q * 0.62], [-1, q * 0.66], [-0.6, q * 0.16]]), 'rouge');
  shape(g, p([...side, ...side.slice(1).reverse().map(([u, v]) => [u, -v])]), 'creme'); shape(g, p([[1.2, 0], [0.85, 0.2], [0.7, 0.25], [0.7, -0.25], [0.85, -0.2]]), 'rouge'); disc(g, ...p([[0.25, 0]])[0], s * 0.14, 'lagon');
}
const NAMES = { 'orbite-g': 'ORBITE', titan: 'CEINTURE', fusee: 'FUSÉE', signal: 'SIGNAL', saturne: 'SATURNE', passe: 'COMÈTES', trou: 'TROU NOIR', captif: 'MÉTÉORE', 'orbite-d': 'ORBITE' };
/** La planète : des bandes franches, la tache au cœur. */
function globe(g) {
  const [x, y] = C; disc(g, x, y, 0.0845, 'or'); g.save(); g.beginPath(); g.arc(x, y, 0.0845, 0, 7); g.clip();
  g.translate(x, y); g.rotate(TILT); g.translate(-x, -y);
  for (const [v, h, c] of [[0.062, 0.03, 'rouge'], [0.036, 0.007, 'creme'], [0.019, 0.013, 'rouge'], [-0.004, 0.01, 'creme'], [-0.026, 0.018, 'rouge'], [-0.047, 0.006, 'nuit'], [-0.072, 0.03, 'lagon']]) { const w = (s) => Array.from({ length: 30 }, (_, i) => { const u = -0.09 + (i / 29) * 0.18; return [x + u, y + v + s * h / 2 + 0.0022 * Math.sin(u * 62 + v * 90 + s)]; }); shape(g, [...w(1), ...w(-1).reverse()], c); }
  g.restore();
}
function paint(d) {
  const { g } = d;
  g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 1.4);
  for (let i = 0; i < 150; i++) { const x = 0.55 * ((i * 0.61803) % 1), y = 0.2 + 1.02 * ((i * 0.7548) % 1); disc(g, x, y, i % 6 ? 0.0013 : 0.0024, i % 5 ? 'creme' : 'or'); }
  // ── Le trou noir et son disque, en haut ; une lune de bois, à gauche.
  for (const [r, c] of [[0.19, 'lagon'], [0.172, 'nuit'], [0.16, 'bois'], [0.138, 'nuit'], [0.13, 'rouge'], [0.108, 'nuit'], [0.101, 'or'], [0.085, 'nuit']]) disc(g, WELL.x, WELL.y, r, c);
  disc(g, X(-0.155), 0.85, 0.118, 'bois'); disc(g, X(-0.125), 0.868, 0.1, 'nuit');
  for (const [u, y, r] of [[-0.215, 0.6, 0.016], [0.165, 0.69, 0.014], [-0.05, 0.905, 0.016], [-0.06, 1.1, 0.02], [0.2, 0.62, 0.01]]) spark(g, X(u), y, r, 'creme');
  // ── Les anneaux.
  for (const [a, c] of [[0.375, 'nuit'], [0.367, 'or'], [0.334, 'nuit'], [0.328, 'creme'], [0.316, 'nuit'], [0.309, 'rouge'], [0.262, 'nuit'], [0.256, 'bois'], [0.222, 'nuit'], [0.215, 'lagon'], [0.192, 'nuit']]) oval(g, a, a * 0.5, c);
  // ── L'horizon de Titan : dunes, cratères.
  const ground = (r, c) => disc(g, AXIS + 0.02, -0.62, r, c); ground(0.852, 'nuit'); ground(0.845, 'creme'); ground(0.838, 'rouge'); ground(0.775, 'nuit'); ground(0.769, 'or'); ground(0.722, 'nuit'); ground(0.716, 'rouge'); ground(0.66, 'nuit');
  for (const [u, y, r] of [[-0.19, 0.185, 0.017], [0.19, 0.175, 0.02], [-0.125, 0.15, 0.01], [0.135, 0.13, 0.011], [-0.185, 0.115, 0.012]]) { g.beginPath(); g.ellipse(X(u), y, r, r * 0.5, 0, 0, 7); g.fillStyle = 'nuit'; g.fill(); g.beginPath(); g.ellipse(X(u) + r * 0.12, y - r * 0.12, r * 0.78, r * 0.34, 0, 0, 7); g.fillStyle = 'creme'; g.fill(); }
  disc(g, ...C, 0.136, 'creme'); ring(g, C, WAS, { R: 0.098, out: 0.1315 }); globe(g);
  edges(d, { strip: 'rouge', dot: 'or', marks: ['or', 'rouge'] });
  { const { x } = CAPTIVE, y0 = CAPTIVE.y; shape(g, [[x - 0.019, y0], [x + 0.019, y0], [x + 0.019, CAPTIVE.back], [x - 0.019, CAPTIVE.back]], 'nuit'); for (let i = 0; i < 3; i++) { const y = y0 + 0.028 + i * 0.022; d.path([[x - 0.011, y - 0.008], [x, y + 0.003], [x + 0.011, y - 0.008]]).stroke(i % 2 ? 'rouge' : 'or', 0.0055); } }
  // Le pas de tir, rayé ; la ceinture d'astéroïdes, sous ses cinq lettres.
  const pad = [[X(-0.083), 0.702], [X(-0.022), 0.692], [X(-0.022), 0.78], [X(-0.083), 0.78]]; shape(g, pad, 'or'); g.save(); g.beginPath(); pad.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.clip(); for (let i = -3; i < 8; i++) shape(g, [[X(-0.09) + i * 0.016, 0.68], [X(-0.082) + i * 0.016, 0.68], [X(-0.042) + i * 0.016, 0.79], [X(-0.05) + i * 0.016, 0.79]], 'nuit'); g.restore();
  d.path([[X(-0.215), 0.664], [X(-0.092), 0.702]]).stroke('nuit', 0.008);
  rocket(g, X(-0.052), 0.645, 0.021, 1.9);
  pits(d, [PAD]); pads(d, BUMPERS, 'creme', 'lagon'); disc(g, WELL.x, WELL.y, 0.03, 'nuit');
  title(d, 'CAP SUR', 'TITAN'); labels(d, WAS, NAMES);
  ['CARBURANT', 'MÉTÉORES', 'ORBITE', 'ROBOT', 'RENDEZ-VOUS', 'TRAVERSÉE'].forEach((s, i) => around(d, s, C, WAS.find((q) => q.name === `mission-${i + 1}`), 0.1205, 0.0046, 'creme', true));
}
export const art = () => pull({ inks: INKS, paint, seed: 1957 });
export const plastics = () => pull({ inks: INKS, height: 2048, paint: ({ g }) => { g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 1.4); for (let i = 0; i < 9; i++) { g.fillStyle = ['rouge', 'creme', 'lagon'][i % 3]; g.fillRect(-0.02, 0.39 + i * 0.055, 0.7, 0.018); } } });
export const apronInk = () => apron(HEX, 'CAP SUR TITAN', 'ASTRONAUTIQUE POPULAIRE · 1957', (g) => { for (const [r, c] of [[0.52, 'rouge'], [0.478, 'nuit'], [0.472, 'creme'], [0.462, 'nuit'], [0.455, 'or'], [0.41, 'nuit'], [0.404, 'lagon'], [0.37, 'nuit']]) disc(g, 0.3, -0.4, r, HEX[c]); });
export const cardsInk = () => cards(HEX, [
  [['GAVEZ', 'LE TROU', 'NOIR'], (g, x, y) => { oval(g, 0.0175, 0.0062, HEX.creme, [x, y]); oval(g, 0.0135, 0.0036, HEX.rouge, [x, y]); disc(g, x, y, 0.0082, HEX.creme); disc(g, x, y, 0.0058, HEX.nuit); }],
  [['VISEZ', 'LE PAS', 'DE TIR'], (g, x, y) => { shape(g, [[x, y + 0.0165], [x + 0.0045, y + 0.008], [x + 0.0045, y - 0.006], [x + 0.0105, y - 0.012], [x + 0.003, y - 0.0095], [x, y - 0.0155], [x - 0.003, y - 0.0095], [x - 0.0105, y - 0.012], [x - 0.0045, y - 0.006], [x - 0.0045, y + 0.008]], HEX.creme); disc(g, x, y + 0.004, 0.0023, HEX.rouge); }],
]);
/** Bas de table : une fusée couchée sur chaque contre-pente, nez en l'air, prête. */
export function live(stage) {
  const run = before(stage), shell = stage.mat('#f5ead0', { rough: 0.25 }), red = stage.mat('#e25a24', { rough: 0.3 }), gold = stage.mat('#f0aa3c', { rough: 0.35 }), { steel } = stage;
  for (const m of [(x) => x, mirror]) {
    const A = [X(-0.1175), 0.2475], B = [X(-0.1395), 0.3245], at = (t, w = 0) => { const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy); return [m(A[0] + dx * t - (w * dy) / l), A[1] + dy * t + (w * dx) / l]; }, line = (a, b, z = 0.0468, n = 16) => Array.from({ length: n + 1 }, (_, i) => [...at(a + ((b - a) * i) / n), z]);
    stage.add(tube(line(0.14, 0.76), (t) => 0.0056 + 0.0022 * Math.sin(Math.PI * (0.12 + 0.72 * t)), { sides: 20 }), shell);
    stage.add(fuse(tube(line(0.76, 1.02), (t) => Math.max(0.0002, 0.0066 * Math.sqrt(1 - t)), { sides: 20 }), ...[-1, 1].map((s) => plate(ccw([at(0.44, s * 0.006), at(0.2, s * 0.0135), at(0.02, s * 0.0145), at(0.14, s * 0.004)]), 0.0455, 0.0022, { bevel: 0.0005 }))), red);
    stage.add(tube(line(0.14, -0.06), (t) => Math.max(0.0002, 0.0042 * (1 - t)), { sides: 14 }), gold); stage.add(tube(line(0.5, 0.585, 0.0482, 4), 0.0069, { sides: 20 }), steel);
  }
  return run;
}
