// Identité : Le Jardin des délices (`?table=delices&libre`). Une seule idée, prise à Bosch : le fruit est plus grand que nous. Une fraise
// géante pend au milieu de la table, l'Éden à sa gauche, l'enfer à sa droite ; sa pointe descend entre les batteurs.
import { AXIS, X, mirror } from '../../kit/cabinet.js';
import { apron, around, bulbs, cards, disc, edges, house, labels, pads, pits, ring, shape, slots, taper, title } from '../../view/maison.js';
import { pull } from '../../view/serigraphie.js';
import { V, ball3, fuse, plate, tube } from '../../view/geo.js';
import { smooth } from '../vague/estampe.js';
import { ccw } from '../../view/parts.js';
import { BEASTS, BERRY, BUMPERS, EGG, POND } from './plan.js';
import { C, INSERTS as WAS } from './look.js';
import { live as before } from './live.js';

export { hush, nest } from '../../view/maison.js';
export const FLIPPER = { cap: '#d12a33', band: '#f6ecd4', hub: 'brass', spinner: '#d12a33' };
export const plates = { gold: '#efb13a', won: ['#d12a33', '#5c0c12'], empty: ['#2f7d4b', '#0d2c1a'], ...house };
export const INSERTS = bulbs(WAS, /exterieur|prince|harpe|extra|pousse|volet-d/);
const INKS = {
  creme: { hex: '#f6ecd4', lays: 0.97, off: [0.35, -0.2] }, or: { hex: '#efae34', lays: 0.96, off: [-0.4, 0.15] }, vert: { hex: '#2f8350', lays: 0.95, off: [0.3, 0.35] },
  rouge: { hex: '#d0272f', lays: 0.96, off: [-0.3, -0.35] }, nuit: { hex: '#201429', lays: 0.97 },
};
export const rails = { wire: 'creme', trim: 'rouge' }; // fils laqués et cadre teinté
export const HEX = Object.fromEntries(Object.entries(INKS).map(([k, { hex }]) => [k, hex])), both = [(x) => x, mirror];
const HALF = smooth([[0, 0.566], [0.075, 0.572], [0.148, 0.545], [0.19, 0.47], [0.184, 0.385], [0.142, 0.285], [0.085, 0.175], [0.035, 0.098], [0, 0.084]], 90);
const berry = (e = 0) => { const q = HALF.map(([u, y], i) => { const a = HALF[Math.max(0, i - 1)], b = HALF[Math.min(HALF.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [Math.max(0, u - (e * (b[1] - a[1])) / l), y + (e * (b[0] - a[0])) / l]; }); return [...q.map(([u, y]) => [AXIS + u, y]), ...q.slice().reverse().map(([u, y]) => [AXIS - u, y])]; };
const seed = (g, x, y, r, a, c, e = 'nuit') => { for (const [k, q] of [[1.45, e], [1, c]]) { const l = smooth([[0, 1.5], [0.62, 0.1], [0.5, -0.72], [0, -1]], 18).map(([u, v]) => [u * r * k, v * r * (k * 0.5 + 0.5) + (k > 1 ? (v > 0 ? 0.1 : -0.25) * r : 0)]); shape(g, [...l, ...l.slice().reverse().map(([u, v]) => [-u, v])].map(([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]), q); } };
/** Une feuille pointue, sa nervure. */
function leaf(g, x, y, a, l, w, c = 'vert', v = 'creme') { const p = (u, k) => [x + u * Math.cos(a) - k * Math.sin(a), y + u * Math.sin(a) + k * Math.cos(a)], side = (s, e) => smooth([p(-e, 0), p(l * 0.35, s * (w + e)), p(l * 0.72, s * (w * 0.62 + e)), p(l + e * 2, 0)], 20); for (const e of [0.0038, 0]) shape(g, [...side(1, e), ...side(-1, e).reverse()], e ? 'nuit' : c); shape(g, taper([p(l * 0.1, 0), p(l * 0.8, 0)], 0.0036, 0.0008), v); }
/** Une flamme : trois langues l'une dans l'autre. */
function flame(g, x, y, h, lean = 1) { for (const [k, c] of [[1.12, 'nuit'], [1, 'rouge'], [0.66, 'or'], [0.34, 'creme']]) { const w = h * 0.3 * k, t = h * k; shape(g, [...smooth([[x - w, y], [x - w * 1.15, y + t * 0.3], [x - w * 0.25 * lean, y + t * 0.62], [x + w * 0.35 * lean, y + t]], 20), ...smooth([[x + w * 0.35 * lean, y + t], [x + w * 0.75, y + t * 0.5], [x + w * 1.12, y + t * 0.24], [x + w, y]], 20)], c); } }
/** Un arbre de l'Éden : une boule sur un tronc, des fruits. */
function tree(g, x, y, r, c = 'vert') { shape(g, [[x - r * 0.13 - 0.003, y - r * 2], [x + r * 0.13 + 0.003, y - r * 2], [x + r * 0.1 + 0.003, y], [x - r * 0.1 - 0.003, y]], 'nuit'); shape(g, [[x - r * 0.13, y - r * 2], [x + r * 0.13, y - r * 2], [x + r * 0.1, y], [x - r * 0.1, y]], 'creme'); disc(g, x, y, r + 0.0035, 'nuit'); disc(g, x, y, r, c); for (const [a, b] of [[-0.4, 0.35], [0.38, 0.42], [0.02, -0.06], [-0.5, -0.38], [0.5, -0.32]]) disc(g, x + a * r, y + b * r, r * 0.14, 'or'); }
const NAMES = { 'orbite-g': ['OISEAUX', 0.026, -0.0215], eden: 'ÉDEN', sente: 'ÉTANG', cavalcade: ['CAVALCADE', 0.001, -0.0215], oeuf: 'L’ŒUF', prince: 'ENFER', harpe: 'HARPE', 'orbite-d': 'POISSONS', chouette: ['CHOUETTE', -0.006, -0.0175] };
function paint(d) {
  const { g } = d;
  // ── Deux mondes, coupés au milieu.
  g.fillStyle = 'vert'; g.fillRect(-0.02, -0.06, 0.3, 1.4); g.fillStyle = 'nuit'; g.fillRect(AXIS, -0.06, 0.4, 1.4);
  // L'Éden : des collines, des arbres ; en haut, l'eau claire.
  shape(g, [[-0.02, 0.86], ...smooth([[-0.02, 0.86], [0.1, 0.9], [0.2, 0.868], [AXIS, 0.895]], 30), [AXIS, 1.34], [-0.02, 1.34]], 'creme'); for (const [u, y, r] of [[-0.2, 1.0, 0.032], [-0.045, 0.98, 0.026], [-0.14, 1.12, 0.036]]) tree(g, X(u), y, r);
  for (const [x, y, r, c] of [[0.082, 0.79, 0.03, 'creme'], [0.166, 0.81, 0.024, 'or'], [0.235, 0.77, 0.022, 'creme'], [0.245, 0.69, 0.02, 'or']]) { disc(g, x, y, r + 0.0035, 'nuit'); disc(g, x, y, r, c); }
  for (const [x, y, r] of [[0.03, 0.61, 0.024], [0.032, 0.34, 0.02]]) tree(g, x, y, r, 'creme');
  for (let i = 0; i < 24; i++) { const x = ((i * 0.0731) % 0.24) + 0.02, y = 0.01 + ((i * 0.0537) % 0.19); for (const k of [-1, 0, 1]) shape(g, taper([[x, y], [x + k * 0.006, y + 0.013 + (k ? 0 : 0.005)]], 0.003, 0.0006), 'nuit'); } for (const [x, y] of [[0.075, 0.155], [0.145, 0.085], [0.1, 0.045], [0.165, 0.19]]) for (let i = 0; i < 5; i++) { const a = (i / 5) * 2 * Math.PI + 0.3; leaf(g, x, y, a, 0.0165, 0.0052, 'creme', 'or'); }
  // L'enfer : des braises, des tours qui brûlent.
  shape(g, [[AXIS, 0.66], [0.6, 0.66], [0.6, 1.34], [AXIS, 1.34]], 'rouge'); for (const [x, w, h] of [[0.315, 0.05, 0.96], [0.385, 0.036, 0.9], [0.45, 0.05, 1.03], [0.52, 0.04, 0.95]]) { shape(g, [[x - w / 2, 0.66], [x + w / 2, 0.66], [x + w / 2, h], [x + w / 4, h], [x + w / 4, h - 0.014], [x - w / 4, h - 0.014], [x - w / 4, h], [x - w / 2, h]], 'nuit'); for (let j = 0; j < 5; j++) shape(g, [[x - 0.0045, h - 0.05 - j * 0.045], [x + 0.0045, h - 0.05 - j * 0.045], [x + 0.0045, h - 0.033 - j * 0.045], [x, h - 0.027 - j * 0.045], [x - 0.0045, h - 0.033 - j * 0.045]], 'or'); } for (const [x, y, h] of [[0.35, 0.94, 0.11], [0.42, 1.0, 0.13], [0.49, 1.05, 0.12], [0.3, 1.02, 0.1]]) flame(g, x, y, h);
  for (const [x, y, h, l] of [[0.455, 0.045, 0.17, -1], [0.375, 0.015, 0.13, -1], [0.507, 0.07, 0.17, 1], [0.415, 0.025, 0.155, 1], [0.53, 0.3, 0.1, 1], [0.528, 0.57, 0.085, -1]]) flame(g, x, y, h, l);
  // ── La fraise.
  shape(g, berry(0.0075), 'nuit'); shape(g, berry(0.0035), 'creme'); shape(g, berry(0), 'nuit'); shape(g, berry(-0.0035), 'rouge');
  for (let j = 0; j < 12; j++) for (let i = -4; i <= 4; i++) { const u = (i + (j % 2) / 2) * 0.046, y = 0.508 - j * 0.0355, h = HALF.find((q) => q[1] <= y && q[0] > 0.01)?.[0] ?? 0; if (Math.abs(u) < h - 0.015 && Math.hypot(u, y - C[1]) > 0.137 && Math.abs(y - 0.2495) > 0.034) seed(g, X(u), y, 0.0066, -u * 1.5, 'or'); }
  for (const [x0, y0, x1, y1, x2, y2] of [[-0.171, 0.462, -0.166, 0.39, -0.138, 0.318]]) shape(g, taper(smooth([[X(x0), y0], [X(x1), y1], [X(x2), y2]], 20), 0.0085, 0.002), 'creme');
  // La collerette, la tige.
  for (const [a, l, w] of [[-0.16, 0.175, 0.021], [0.2, 0.15, 0.02], [-0.62, 0.105, 0.019]]) for (const s of [1, -1]) leaf(g, X(s * 0.012), 0.572, s > 0 ? a : Math.PI - a, l, w, s > 0 ? 'vert' : 'creme', s > 0 ? 'creme' : 'vert'); shape(g, taper(smooth([[AXIS, 0.565], [X(0.004), 0.61], [X(0.02), 0.66]], 14), 0.019, 0.014), 'nuit'); shape(g, taper(smooth([[AXIS, 0.566], [X(0.004), 0.61], [X(0.02), 0.66]], 14), 0.012, 0.008), 'vert');
  // ── Le globe du troisième jour.
  disc(g, ...C, 0.1255, 'nuit'); disc(g, ...C, 0.1225, 'creme'); ring(g, C, WAS, { R: 0.0985, out: 0.1205 }); disc(g, ...C, 0.064, 'or'); disc(g, ...C, 0.0605, 'nuit'); disc(g, ...C, 0.0565, 'vert');
  g.save(); g.beginPath(); g.arc(...C, 0.0565, 0, 7); g.clip(); g.fillStyle = 'nuit'; g.fillRect(C[0] - 0.06, C[1] - 0.004, 0.12, 0.07); disc(g, C[0] + 0.021, C[1] + 0.034, 0.0095, 'or'); disc(g, C[0] + 0.0172, C[1] + 0.0365, 0.0082, 'nuit');
  for (const [u, w, h, c] of [[-0.026, 0.013, 0.026, 'rouge'], [0.027, 0.014, 0.02, 'rouge'], [0, 0.018, 0.041, 'creme']]) { shape(g, [[C[0] + u - w - 0.003, C[1] - 0.006], [C[0] + u, C[1] + h + 0.006], [C[0] + u + w + 0.003, C[1] - 0.006]], 'nuit'); shape(g, [[C[0] + u - w, C[1] - 0.006], [C[0] + u, C[1] + h], [C[0] + u + w, C[1] - 0.006]], c); shape(g, [[C[0] + u + w * 0.1, C[1] - 0.006], [C[0] + u, C[1] + h], [C[0] + u + w, C[1] - 0.006]], 'or'); }
  g.beginPath(); g.ellipse(C[0], C[1] - 0.008, 0.049, 0.0105, 0, 0, 7); g.fillStyle = 'nuit'; g.fill(); g.beginPath(); g.ellipse(C[0], C[1] - 0.0065, 0.0455, 0.0078, 0, 0, 7); g.fillStyle = 'creme'; g.fill(); for (let i = 0; i < 3; i++) { const y = C[1] - 0.026 - i * 0.0095, w = 0.034 - i * 0.008; shape(g, [[C[0] - w, y], [C[0], y + 0.0024], [C[0] + w, y], [C[0], y - 0.0024]], 'creme'); } g.restore();
  // ── Le terrain.
  edges(d, { strip: 'rouge', dot: 'or', marks: ['or', 'creme'] });
  shape(g, [[BERRY.x - 0.0305, 0.645], [BERRY.x + 0.0305, 0.645], [BERRY.x + 0.0305, 0.86], [BERRY.x - 0.0305, 0.86]], 'nuit'); for (let i = 0; i < 3; i++) { const y = 0.7 + i * 0.03; d.path([[BERRY.x - 0.014, y - 0.009], [BERRY.x, y + 0.004], [BERRY.x + 0.014, y - 0.009]]).stroke(i % 2 ? 'rouge' : 'or', 0.006); }
  disc(g, POND.x, POND.y, POND.r + 0.007, 'nuit'); disc(g, POND.x, POND.y, POND.r + 0.0035, 'creme'); disc(g, POND.x, POND.y, POND.r, 'nuit');
  pits(d, [EGG]); pads(d, BUMPERS, 'creme', 'rouge'); slots(d, 0.0265, BEASTS[0].y - 0.0145, 3, 0.0345, 0.029);
  title(d, 'LE JARDIN DES', 'DÉLICES'); labels(d, WAS, NAMES);
  ['ÉDEN', 'CAVALCADE', 'FRUITS', 'MUSIQUE', 'LA NEF', 'TRIPTYQUE'].forEach((s, i) => around(d, s, C, WAS.find((q) => q.name === `mission-${i + 1}`), 0.1135, 0.0043, 'creme', true));
}
export const art = () => pull({ inks: INKS, paint, seed: 1500 });
export const plastics = () => pull({ inks: INKS, height: 2048, paint: ({ g }) => { g.fillStyle = 'rouge'; g.fillRect(-0.02, -0.06, 0.7, 1.4); for (let j = 0; j < 36; j++) for (let i = 0; i < 20; i++) seed(g, (i + (j % 2) / 2) * 0.03, 0.36 + j * 0.0225, 0.0052, 0, 'or'); } });
export const apronInk = () => apron(HEX, 'LE JARDIN DES DÉLICES', 'BOIS-LE-DUC · VERS 1500', (g) => { g.fillStyle = HEX.vert; g.fillRect(-0.02, -0.06, 0.7, 0.2); for (let j = 0; j < 5; j++) for (let i = -1; i < 11; i++) { const x = (i + (j % 2) / 2) * 0.058, y = 0.095 - j * 0.033, l = smooth([[0, 0.5], [0.62, 0.42], [0.85, -0.05], [0.4, -0.85], [0, -1.15]], 20).map(([u, v]) => [u * 0.0165, v * 0.0165]); shape(g, [...l, ...l.slice().reverse().map(([u, v]) => [-u, v])].map(([u, v]) => [x + u, y + v]), HEX[(i + j) % 2 ? 'rouge' : 'creme']); for (const k of [-1, 0, 1]) shape(g, [[x + k * 0.008 - 0.005, y + 0.006], [x + k * 0.008 + 0.005, y + 0.006], [x + k * 0.0145, y + 0.014 + (k ? 0 : 0.003)]], HEX.nuit); for (const [a, b] of [[-0.005, 0], [0.005, 0], [0, -0.008]]) shape(g, [[x + a - 0.0013, y + b], [x + a, y + b + 0.0028], [x + a + 0.0013, y + b], [x + a, y + b - 0.002]], HEX.or); } });
export const cardsInk = () => cards(HEX, [
  [['SUIVEZ', 'LA', 'CAVALCADE'], (g, x, y) => { const q = [[-0.0135, 0.0005], [-0.0085, 0.0042], [0.0025, 0.0032], [0.0062, 0.0125], [0.0095, 0.0118], [0.0142, 0.0065], [0.0128, 0.0045], [0.0088, 0.0062], [0.0078, -0.0015], [0.0112, -0.0062], [0.0078, -0.0118], [0.0062, -0.0112], [0.0082, -0.0062], [0.0035, -0.0035], [-0.0045, -0.0035], [-0.0072, -0.0118], [-0.0092, -0.0118], [-0.0088, -0.0042], [-0.0112, -0.0015], [-0.0145, -0.0065], [-0.0155, -0.005]]; shape(g, q.map(([u, v]) => [x + u, y + v]), HEX.creme); }],
  [['POUSSEZ', 'LA', 'FRAISE'], (g, x, y) => { const l = smooth([[0, 0.5], [0.62, 0.42], [0.85, -0.05], [0.4, -0.85], [0, -1.15]], 20).map(([u, v]) => [u * 0.0125, v * 0.0115]); shape(g, [...l, ...l.slice().reverse().map(([u, v]) => [-u, v])].map(([u, v]) => [x + u, y + v]), HEX.creme); for (const k of [-1, 0, 1]) shape(g, [[x + k * 0.005 - 0.0035, y + 0.007], [x + k * 0.005 + 0.0035, y + 0.007], [x + k * 0.01, y + 0.0135 + (k ? 0 : 0.0015)]], HEX.creme); for (const [a, b] of [[-0.0045, 0.001], [0.0045, 0.001], [0, -0.0045]]) disc(g, x + a, y + b, 0.0012, HEX.rouge); }],
]);
/** Bas de table : deux cerises et leur feuille sur chaque contre-pente. */
export function live(stage) {
  const run = before(stage), red = stage.mat('#d0272f', { rough: 0.1 }), green = stage.mat('#2f8350', { rough: 0.35 }), dark = stage.mat('#201429', { rough: 0.4 }), cream = stage.mat('#f6ecd4', { rough: 0.4 });
  for (const m of both) {
    const s = m === mirror ? -1 : 1, g = stage.group(V(m(X(-0.1215)), 0.254, 0.0416)), P = (u, v, z) => [AXIS + s * u, v, z], top = P(-0.0145, 0.0475, 0.005);
    for (const [u, v, r] of [[0.007, -0.0045, 0.0118], [-0.0125, 0.0085, 0.0102]]) { stage.add(ball3(...P(u, v, r * 0.62), r, { sz: 0.72, n: 34 }), red, g); stage.add(ball3(...P(u - r * 0.34, v + r * 0.36, r * 1.18), r * 0.15, { sz: 0.35, n: 12 }), cream, g); stage.add(tube([P(u, v + r * 0.62, r * 0.95), P((u - 0.0145) / 2 + 0.0035, (v + 0.0475) / 2, 0.012), top], 0.00095, { step: 0.0015, sides: 8 }), dark, g); }
    const q = (a, l, w, k) => [...smooth([[0, 0], [l * 0.35, w], [l * 0.75, w * 0.6], [l, 0]], 16), ...smooth([[l, 0], [l * 0.75, -w * 0.6], [l * 0.35, -w], [0, 0]], 16).slice(1, -1)].map(([u, v]) => [AXIS + s * (-0.0145 + u * Math.cos(a) - v * Math.sin(a)), 0.0475 + u * Math.sin(a) + v * Math.cos(a) + k]); stage.add(plate(ccw(q(-0.75, 0.0265, 0.0062, 0)), 0.0035, 0.0012, { bevel: 0.0003 }), green, g); stage.add(ball3(...top, 0.0019, { n: 12 }), dark, g); void fuse;
  }
  return run;
}
