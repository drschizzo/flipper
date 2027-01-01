// Le dessin de La Grande Vague (`?table=vague&libre`) : ce fichier remplace, et rien d'autre, le dessin de la table,
// ses teintes de voyants et son décor. Une seule idée tient le plateau : des ronds dans l'eau partent de la fenêtre, et la lame
// qui monte du bas vient les mordre. Bois nu et cinq encres ; lettres de la maison.
import { AXIS, X, mirror } from '../../kit/cabinet.js';
import { apron, around, bulbs, cards, disc, house, labels, ring, shape } from '../../view/maison.js';
import { pull } from '../../view/serigraphie.js';
import { fuse, plate } from '../../view/geo.js';
import { ccw } from '../../view/parts.js';
import { BUMPERS, FUJI } from './plan.js';
import { C, INSERTS as WAS } from './look.js';
import { live as before } from './live.js';
import { dice, smooth } from './estampe.js';

export { hush, nest } from '../../view/maison.js';
export const FLIPPER = { cap: '#c9341c', band: '#f4ead0', hub: 'brass', spinner: '#c9341c' };
export const plates = { gold: '#f0e3c2', won: ['#c9341c', '#8f2012'], empty: ['#14294e', '#0c1a34'], ...house };
export const INSERTS = bulbs(WAS, /exterieur|crete|vent|extra|cachet/);

/** Les cinq encres, dans l'ordre des passes ; décalage en millimètres. */
const INKS = {
  creme: { hex: '#f3e6c6', lays: 0.97, off: [0.35, -0.2] }, pale: { hex: '#8fb9b4', lays: 0.9, off: [-0.4, 0.15] }, bleu: { hex: '#1f6a9c', lays: 0.93, off: [0.3, 0.35] },
  rouge: { hex: '#cf3a1e', lays: 0.96, off: [-0.3, -0.35] }, nuit: { hex: '#0e2145', lays: 0.96 },
};
/** Une griffe d'écume : grosse, ronde, sans cerne. Rend son contour. */
export function hook(x, y, a, s, way, fat = 0.27) {
  const L = [], R = []; let px = x, py = y;
  for (let i = 0; i <= 22; i++) { const u = i / 22, e = a + way * 3.9 * u ** 1.25, q = s * fat * (1 - u) ** 0.62; L.push([px - q * Math.sin(e), py + q * Math.cos(e)]); R.push([px + q * Math.sin(e), py - q * Math.cos(e)]); px += (s / 15) * Math.cos(e); py += (s / 15) * Math.sin(e); }
  return [...L, ...R.reverse()];
}
/** Une crête : griffes serrées, l'ombre bleue de chacune décalée dessous, puis les gouttes. */
function crest(g, line, s, way, rnd, { lean = 0, drops = 1 } = {}) {
  const spots = []; let run = s;
  for (let i = 1; i < line.length; i++) { run += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]); if (run > s * 0.62) { run = 0; spots.push([line[i], Math.atan2(line[i][1] - line[i - 1][1], line[i][0] - line[i - 1][0]) + Math.PI / 2, 0.75 + 0.5 * rnd()]); } }
  for (const [dx, dy, c] of [[s * 0.1, -s * 0.14, 'nuit'], [0, 0, 'creme']]) for (const [[x, y], n, k] of spots) shape(g, hook(x + dx - 0.25 * s * Math.cos(n), y + dy - 0.25 * s * Math.sin(n), n + lean - way * 0.45, s * k, way), c);
  for (const [[x, y], n] of spots) for (let k = 0; k < 2 * drops; k++) if (rnd() > 0.3) { const d = s * (1.2 + 1.5 * rnd()), e = n + lean + (rnd() - 0.5) * 1.2; disc(g, x + d * Math.cos(e), y + d * Math.sin(e), s * (0.05 + 0.08 * rnd()), 'creme'); }
}
/** Le corps d'une lame : nuit, et des rubans francs qui filent le long. */
function body(g, A, B, bands) {
  shape(g, [...A, ...[...B].reverse()], 'nuit');
  const N = A.length - 1, at = (i, t) => [A[i][0] + (B[i][0] - A[i][0]) * t, A[i][1] + (B[i][1] - A[i][1]) * t];
  for (const [t, h, c, from = 0, to = 1] of bands) { const up = [], dn = [], a = Math.round(from * N), b = Math.round(to * N); for (let i = a; i <= b; i++) { const q = h * Math.sin((Math.PI * (i - a)) / (b - a)) ** 0.7; up.push(at(i, t - q / 2)); dn.push(at(i, t + q / 2)); } shape(g, [...up, ...dn.reverse()], c); }
}
/** Un rond dans l'eau : un plein et des déliés, comme au pinceau, de plus en plus lâche en s'éloignant. */
function ripple(g, R, w, c, k) {
  const a = [], b = [], far = Math.min(1, (R - 0.1) / 0.6), e = (t) => R * (1 + far * (0.035 * Math.sin(3 * t + k) + 0.02 * Math.sin(5 * t - k * 1.7)));
  for (let i = 0; i <= 220; i++) { const t = (i / 220) * 2 * Math.PI, h = w * (0.56 + 0.44 * Math.sin(2 * t + k * 2.4)), q = e(t); a.push([C[0] + (q - h / 2) * Math.cos(t), C[1] + (q - h / 2) * Math.sin(t)]); b.push([C[0] + (q + h / 2) * Math.cos(t), C[1] + (q + h / 2) * Math.sin(t)]); }
  shape(g, [...b, ...a.reverse()], c);
}
const NAMES = { 'orbite-g': ['LA CÔTE', 0.048, -0.0385], maree: ['MARÉE', 0.003, -0.0215], crete: 'CRÊTE', ecume: 'LA LAME', fuji: 'LE FUJI', vent: 'VENT DU SUD', moulin: ['MOULIN', -0.006, -0.0215], 'orbite-d': ['LA CÔTE', -0.034, -0.033] };
const MISSIONS = ['PÊCHEURS', 'MARÉE', '36 VUES', 'ÉCUME', 'VENT', 'PONT'];

function paint(d) {
  const { g } = d, rnd = dice(1831);
  // ── L'eau : tout part de la fenêtre.
  for (const [R, w, c] of [[0.137, 0.0115, 'nuit'], [0.158, 0.009, 'bleu'], [0.179, 0.0075, 'nuit'], [0.202, 0.0125, 'pale'], [0.229, 0.007, 'bleu'], [0.256, 0.0105, 'nuit'], [0.288, 0.007, 'pale'], [0.322, 0.0085, 'bleu'], [0.362, 0.006, 'nuit'], [0.405, 0.0085, 'pale'], [0.452, 0.0055, 'bleu'], [0.505, 0.006, 'nuit'], [0.565, 0.0065, 'pale'], [0.63, 0.0045, 'bleu'], [0.7, 0.0045, 'nuit'], [0.775, 0.0045, 'pale']]) ripple(g, R, w, c, R * 21);
  // ── La lame, au pied de celle qui se dresse : un seul aplat, qui s'enroule.
  const back = smooth([[-0.02, 0.66], [0.03, 0.83], [0.075, 0.965], [0.135, 1.05], [0.205, 1.075], [0.268, 1.04], [0.3, 0.97]], 90), belly = smooth([[-0.02, 0.5], [0.05, 0.56], [0.1, 0.63], [0.14, 0.73], [0.17, 0.82], [0.205, 0.875], [0.25, 0.885]], 90);
  body(g, back, belly, [[0.2, 0.13, 'bleu', 0.05], [0.42, 0.1, 'creme', 0.1, 0.96], [0.6, 0.14, 'bleu', 0, 0.9], [0.8, 0.08, 'pale', 0.1, 0.95]]);
  crest(g, back.slice(20), 0.034, -1, rnd, { lean: -0.5 });
  // Le creux où entre la bille, et la baie du Fuji : deux eaux calmes, à plat.
  shape(g, [[X(-0.1275), 0.63], [X(-0.0275), 0.65], [X(-0.0275), 0.83], [X(-0.1275), 0.83]], 'nuit'); for (let i = 0; i < 6; i++) { const y = 0.668 + i * 0.026; d.path([[X(-0.116 + 0.004 * i), y], [X(-0.039 - 0.006 * i), y]]).stroke(i % 2 ? 'bleu' : 'creme', 0.0042); }
  shape(g, [[X(-0.0265), 0.645], [X(0.0975), 0.632], [X(0.0975), 0.885], [X(-0.0265), 0.905]], 'creme');
  disc(g, FUJI.x, 0.84, 0.042, 'rouge'); for (let i = 0; i < 7; i++) { const y = 0.664 + i * 0.0205, k = 0.056 - 0.0045 * i; d.path([[X(0.0355) - k, y], [X(0.0355) + k, y]]).stroke(i % 2 ? 'pale' : 'bleu', 0.005); }
  // ── La houle de devant monte de la gauche et vient mordre les ronds.
  const front = smooth([[-0.02, 0.62], [0.035, 0.565], [0.075, 0.47], [0.115, 0.385], [0.165, 0.315], [0.23, 0.283], [0.31, 0.276], [0.39, 0.29], [0.455, 0.335], [0.51, 0.4], [0.56, 0.44], [0.62, 0.45]], 130), floor = smooth(Array.from({ length: 12 }, (_, i) => [-0.02 + i * 0.0585, -0.06]), 130);
  body(g, front, floor, [[0.085, 0.05, 'bleu', 0.02, 0.98], [0.19, 0.035, 'creme', 0.05, 0.6], [0.2, 0.045, 'pale', 0.5, 1], [0.32, 0.075, 'bleu', 0, 0.92], [0.45, 0.025, 'creme', 0.2, 1], [0.56, 0.05, 'bleu', 0.1, 1], [0.69, 0.025, 'pale', 0, 0.85]]);
  crest(g, front.slice(0, 47), 0.05, -1, rnd, { lean: -0.35 }); crest(g, front.slice(84), 0.034, 1, rnd, { lean: 0.35 });
  // ── La fenêtre : un soleil, et la bague d'ampoules qui signe toutes les tables de la maison.
  ring(g, C, WAS); disc(g, ...C, 0.0845, 'rouge');
  // ── Couloirs : la tôle les borde déjà, une encre suffit.
  for (const m of [(x) => x, mirror]) {
    shape(g, [[m(0.008), 0.4], [m(0.03), 0.425], [m(X(-0.15)), 0.36], [m(X(-0.15)), 0.235], [m(X(-0.19)), 0.235], [m(0.044), 0.255], [m(0.044), 0.12], [m(0.008), 0.12]], 'nuit');
    d.path([[m(0.027), 0.42], [m(0.027), 0.12]]).stroke('nuit', 0.03); d.path([[m(0.027), 0.395], [m(0.027), 0.15]]).stroke('rouge', 0.006);
    for (const u of [-0.2125, -0.168]) { d.path([[m(X(u)), 0.35], [m(X(u)), 0.255]]).stroke('nuit', 0.031); d.path([[m(X(u)), 0.35], [m(X(u)), 0.255]]).stroke('creme', 0.004); }
    for (let i = 0; i < 6; i++) { const y = 0.7 + i * 0.038; d.path([[m(0.034) - 0.013, y], [m(0.034), y + 0.013], [m(0.034) + 0.013, y]]).stroke(i % 2 ? 'bleu' : 'nuit', 0.0055); }
  }
  for (let i = 0; i < 4; i++) { const y = 0.72 + i * 0.032; d.path([[X(0.194) - 0.018, y], [X(0.194) + 0.018, y]]).stroke(i % 2 ? 'rouge' : 'nuit', 0.0055); }
  g.fillStyle = 'nuit'; g.fillRect(0.551, 0, 0.06, 0.93);
  disc(g, FUJI.x, FUJI.y, FUJI.r + 0.006, 'nuit');
  for (const b of BUMPERS) { disc(g, ...b, 0.041, 'nuit'); disc(g, ...b, 0.036, 'creme'); disc(g, ...b, 0.0325, 'rouge'); }
  // ── Le titre, sur l'eau noire, de toute la largeur entre les contre-pentes.
  d.say('LA GRANDE', AXIS, 0.2655, 0.0085, 'creme', { gap: 0.3 }); d.say('VAGUE', AXIS, 0.2385, 0.0272, 'creme', { gap: 0.14, weight: 0.25 });
  // ── Voyants : un cercle de nuit ; les noms, sur une étiquette crème.
  labels(d, WAS, NAMES);
  const at = (n) => WAS.find((q) => q.name === n);
  MISSIONS.forEach((s, i) => around(d, s, C, at(`mission-${i + 1}`), 0.0765, 0.0046, 'creme'));
  [12, 24, 36].forEach((n, i) => around(d, String(n), C, at(`album-${i + 1}`), 0.0755, 0.0075, 'creme', true));
  d.say('RELANCE', AXIS, 0.0865, 0.0055, 'creme');
}
export const art = () => pull({ inks: INKS, paint });

/** Contre-pentes : deux vagues, et pas la même des deux côtés. */
export const plastics = () => pull({ inks: INKS, height: 2048, ground: (g, w, h) => { g.fillStyle = '#f3e6c6'; g.fillRect(0, 0, w, h); }, paint: ({ g }) => {
  g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 1.4);
  for (let i = 0; i < 24; i++) { g.fillStyle = i % 2 ? 'bleu' : 'nuit'; g.fillRect(-0.02, 0.38 + i * 0.03, 0.7, 0.03); }
} });

export const rails = { wire: 'rouge', trim: 'nuit' }; // fils laqués, cadre teinté, et l'afficheur à rouleaux
/** Tablier : la houle y continue. Une image de `w` × `h`, dessinée en encres franches. */
export const HEX = Object.fromEntries(Object.entries(INKS).map(([k, { hex }]) => [k, hex]));
export const apronInk = () => apron(HEX, 'LA GRANDE VAGUE', 'KANAGAWA · 1831', (g) => {
  for (const [y, h, col, p] of [[0.088, 0.009, 'bleu', 0], [0.066, 0.005, 'creme', 1.2], [0.05, 0.011, 'bleu', 2], [0.027, 0.005, 'pale', 3], [0.008, 0.01, 'bleu', 4.4], [-0.014, 0.004, 'creme', 5], [-0.03, 0.009, 'bleu', 6]]) {
    const up = [], dn = []; for (let i = 0; i <= 120; i++) { const x = 0.0 + (i / 120) * 0.56, v = y + 0.0065 * Math.sin(x * 15 + p) + 0.1 * (x - AXIS) ** 2, q = h * (0.55 + 0.45 * Math.sin(x * 9 + p * 2)); up.push([x, v + q / 2]); dn.push([x, v - q / 2]); } shape(g, [...up, ...dn.reverse()], HEX[col]);
  }
});
export const cardsInk = () => cards(HEX, [
  [['CHARGEZ', 'TROIS', 'BARQUES'], (g, x, y) => { for (const q of [-1, 0, 1]) shape(g, smooth([[-0.012, 0.0034], [-0.006, -0.0006], [0.006, -0.0006], [0.012, 0.0034], [0, 0.0018]], 20).map(([u, v]) => [x + u, y + v - 0.0014 + q * 0.0088]), HEX.creme); }],
  [['LÂCHEZ', 'À LA', 'CRÊTE'], (g, x, y) => shape(g, hook(x - 0.009, y - 0.012, 1.45, 0.024, -1, 0.25), HEX.creme)],
]);

/** Bas de table : sur chaque contre-pente, une vague de bois découpé, trois épaisseurs laquées ; grande à gauche, petite à droite. */
export function live(stage) {
  const run = before(stage), lacquer = ['#1f6a9c', '#0e2145', '#f3e6c6'].map((c) => stage.mat(c, { rough: 0.22 })), flip = (o) => o.map(([x, y]) => [mirror(x), y]);
  const sets = [[(o) => o, 1], [flip, 0.78]].map(([side, k]) => {
    const ox = X(-0.1385), oy = 0.2665, low = smooth([[ox - 0.001, oy - 0.012], [ox + 0.016, oy - 0.03], [ox + 0.043, oy - 0.0475]], 20), line = (h) => smooth([[ox - 0.001, oy + 0.046 * k * h], [ox + 0.012, oy + 0.022 * k * h], [ox + 0.026, oy - 0.004 * h], [ox + 0.043, oy - 0.0445]], 30);
    const swell = (h) => side([...line(h), ...[...low].reverse()]), claws = [];
    for (const [t, s] of [[2, 0.034], [10, 0.029], [18, 0.022]]) { const L = line(1), [x, y] = L[t]; claws.push(side(hook(x - 0.004 * k, y - 0.012 * k, 1.2, s * k, -1, 0.17))); }
    return stage.add(fuse(plate(ccw(swell(1)), 0.0395, 0.004, { bevel: 0.0008 }), plate(ccw(swell(0.5)), 0.0455, 0.0035, { bevel: 0.0008 })), lacquer[1]), stage.add(plate(ccw(swell(0.78)), 0.0425, 0.0045, { bevel: 0.0008 }), lacquer[0]), stage.add(fuse(...claws.map((o, i) => plate(ccw(o), 0.0425 + 0.0016 * i, 0.0065, { bevel: 0.0008 }))), lacquer[2]);
  });
  void sets;
  return run;
}
