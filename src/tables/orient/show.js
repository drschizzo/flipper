// Le Rapide d'Orient : afficheur, cartes et musique (la barcarolle d'Offenbach, Beethoven, Brahms, la marche turque de Mozart).
import { COLS, D, M, ROWS, W, circle, dot, poly } from '../../dmd.js';
import { _ } from '../../music.js';

const box = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const seg = (g, x, y, a, b, c, w = 1) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(a, b); g.stroke(); g.lineWidth = 1; };
const say = (g, s, x, y, size = 9, c = W) => { g.fillStyle = c; g.font = `bold ${size}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
const rails = (g, t, v = 60) => { box(g, 0, 29, COLS, 1, W); for (let i = 0; i < 22; i++) box(g, (((i * 8 - t * v) % 176) + 176) % 176 - 8, 30, 4, 2, D); };
/** La locomotive, tampon avant à droite en x. */
const engine = (g, x, t) => {
  box(g, x - 34, 12, 26, 9, W); box(g, x - 44, 6, 11, 15, W); box(g, x - 46, 4, 15, 2, M); box(g, x - 42, 8, 6, 5, '#000');
  poly(g, [[x - 13, 12], [x - 15, 4], [x - 6, 4], [x - 8, 12]], M); dot(g, x - 24, 12, 3, W); dot(g, x - 7, 17, 2, '#000'); poly(g, [[x - 8, 21], [x, 28], [x - 9, 28]], M);
  for (const u of [-39, -29, -19]) { dot(g, x + u, 24, 5, '#000'); circle(g, x + u, 24, 4.4, W); const a = t * 9; seg(g, x + u - 4 * Math.cos(a), 24 - 4 * Math.sin(a), x + u + 4 * Math.cos(a), 24 + 4 * Math.sin(a), M); }
  const k = 2.6 * Math.cos(t * 9), s = 2.6 * Math.sin(t * 9); seg(g, x - 39 + k, 24 + s, x - 19 + k, 24 + s, W, 1.6);
};
const coach = (g, x) => { box(g, x - 30, 9, 29, 15, M); box(g, x - 31, 7, 31, 2, W); for (let i = 0; i < 4; i++) box(g, x - 28 + i * 7, 12, 4.5, 5, '#000'); for (const u of [-24, -7]) dot(g, x + u, 26, 2.6, W); };
const puffs = (g, x, y, t, dir = -1) => { for (let i = 0; i < 6; i++) { const u = (t * 0.9 + i / 6) % 1; dot(g, x + dir * u * 60, y - u * 6 + Math.sin(i * 3 + t * 2), 1.5 + u * 4.2, u > 0.55 ? D : M); } };
const mountain = (g, x, h, w, snow = true) => { poly(g, [[x - w, 29], [x, 29 - h], [x + w, 29]], D); if (snow) poly(g, [[x - w * 0.3, 29 - h * 0.7], [x, 29 - h], [x + w * 0.3, 29 - h * 0.7], [x + w * 0.1, 29 - h * 0.62], [x - w * 0.08, 29 - h * 0.72]], W); };
const dome = (g, x, r) => { g.fillStyle = M; g.beginPath(); g.arc(x, 28, r, Math.PI, 0); g.fill(); box(g, x - 0.5, 28 - r - 4, 1, 4, W); };
const minaret = (g, x, h) => { box(g, x - 1, 28 - h, 2, h, W); poly(g, [[x - 2, 28 - h], [x, 22 - h], [x + 2, 28 - h]], W); box(g, x - 2, 30 - h + 4, 4, 1, M); };

export const SCENES = {
  locomotive: (g, t) => { for (let i = 0; i < 4; i++) mountain(g, (((i * 52 - t * 12) % 208) + 208) % 208 - 24, 16 + (i % 2) * 7, 26); rails(g, t); const x = Math.min(118, -10 + t * 90); for (let i = 0; i < 4; i++) coach(g, x - 50 - i * 32); puffs(g, x - 12, 3, t); engine(g, x, t); },
  valises: (g, t) => { [[34, 24, 16], [66, 18, 12], [96, 28, 18], [128, 20, 13]].forEach(([x, w, h], i) => { const y = Math.min(29, -14 + Math.max(0, t * 2 - i * 0.45) * 80), b = y >= 29 ? Math.abs(Math.sin(t * 6 + i)) * Math.max(0, 2 - t) : 0; box(g, x - w / 2, y - h - b, w, h, i % 2 ? M : W); g.strokeStyle = W; g.strokeRect(x - 3.5, y - h - 3 - b, 7, 3); for (const s of [-1, 1]) box(g, x + s * w * 0.3 - 1, y - h - b, 2, h, '#000'); dot(g, x, y - h / 2 - b, 3, '#000'); }); box(g, 0, 30, COLS, 1, W); },
  neige: (g, t) => { mountain(g, 40, 26, 40); mountain(g, 118, 29, 46); box(g, 66, 13, 22, 16, W); g.fillStyle = '#000'; g.beginPath(); g.arc(77, 23, 8, Math.PI, 0); g.fill(); box(g, 69, 23, 16, 6, '#000'); for (let i = 0; i < 46; i++) { const x = (((i * 37 + t * (8 + (i % 4) * 5)) % 164) + 164) % 164, y = (i * 13 + t * (11 + (i % 3) * 6)) % 33; box(g, x, y, i % 5 ? 1 : 2, i % 5 ? 1 : 2, W); } },
  valse: (g, t) => { for (let i = 0; i < 5; i++) { const x = 80 + 62 * Math.cos(t * 0.7 + i * 1.2566), y = 21 + 5 * Math.sin(t * 0.7 + i * 1.2566), a = Math.sin(t * 3 + i); dot(g, x - 1.6, y - 11, 1.9, W); dot(g, x + 1.8, y - 11.4, 1.9, M); poly(g, [[x + 1, y - 9], [x - 6 - 2 * a, y + 5], [x + 5 - 2 * a, y + 5]], W); box(g, x + 1.4, y - 9, 2.6, 13, M); } dot(g, 80, 4, 3, W); for (let i = 0; i < 6; i++) { const a = (i / 5) * Math.PI; seg(g, 80, 4, 80 + 15 * Math.cos(a), 4 + 5 * Math.sin(a), M); } },
  chaudiere: (g, t) => { circle(g, 80, 17, 14, W); circle(g, 80, 17, 12.5, M); for (let i = 0; i <= 8; i++) { const a = Math.PI * (0.8 + (i / 8) * 1.4); seg(g, 80 + 9.5 * Math.cos(a), 17 + 9.5 * Math.sin(a), 80 + 12 * Math.cos(a), 17 + 12 * Math.sin(a), i > 5 ? W : M, i > 5 ? 2 : 1); } const u = Math.min(1, t * 0.5) + 0.03 * Math.sin(t * 31), a = Math.PI * (0.8 + u * 1.4); seg(g, 80, 17, 80 + 10 * Math.cos(a), 17 + 10 * Math.sin(a), W, 2); dot(g, 80, 17, 2, W); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const v = (t * 1.6 + i * 0.111) % 1; dot(g, 80 + s * (38 + 9 * Math.sin(i * 4)), 30 - v * 26, 4.2 * (1 - v), v < 0.4 ? W : M); } },
  collier: (g, t) => { for (let i = 0; i < 19; i++) { const u = i / 18 - 0.5, x = 80 + u * 92, y = 5 + 17 * (1 - 4 * u * u); dot(g, x, y, 1.6 + 1.4 * (1 - Math.abs(u) * 2), Math.sin(t * 5 - i * 0.7) > 0.5 ? W : M); } poly(g, [[80, 24], [84.5, 27.5], [80, 32], [75.5, 27.5]], W); const s = Math.max(0, Math.sin(t * 4)); seg(g, 80 - 7 * s, 28, 80 + 7 * s, 28, W); },
  carte: (g, t) => { const P = [[14, 9], [48, 13], [68, 11], [84, 14], [98, 20], [144, 25]]; for (let x = 6; x < 156; x += 12) for (let y = 4; y < 31; y += 9) box(g, x, y, 1, 1, D); for (let i = 1; i < 6; i++) seg(g, ...P[i - 1], ...P[i], M); const k = Math.min(4.999, t * 1.9), i = Math.floor(k), f = k - i; P.forEach(([x, y], n) => { dot(g, x, y, 3, n <= k ? W : D); dot(g, x, y, 1.2, '#000'); }); dot(g, P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f, 2.4 + Math.sin(t * 12) * 0.6, W); },
  horloge: (g, t) => { circle(g, 80, 16, 15, W); circle(g, 80, 16, 13.6, M); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832; seg(g, 80 + 10.5 * Math.cos(a), 16 + 10.5 * Math.sin(a), 80 + 12.6 * Math.cos(a), 16 + 12.6 * Math.sin(a), W, i % 3 ? 1 : 2); } const m = -Math.PI / 2 - t * 2.4, h = -Math.PI / 2 - 1 - t * 0.2; seg(g, 80, 16, 80 + 10 * Math.cos(m), 16 + 10 * Math.sin(m), W, 1.6); seg(g, 80, 16, 80 + 6.5 * Math.cos(h), 16 + 6.5 * Math.sin(h), W, 2.4); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const v = (t * 1.4 + i / 3) % 1; g.strokeStyle = v < 0.5 ? M : D; g.beginPath(); g.arc(80 + s * 24, 16, v * 30, s > 0 ? -0.5 : Math.PI - 0.5, s > 0 ? 0.5 : Math.PI + 0.5); g.stroke(); } },
  ombre: (g, t) => { box(g, 0, 0, COLS, 32, '#000'); for (let i = 0; i < 6; i++) { const x = (((i * 34 - t * 40) % 204) + 204) % 204 - 30; box(g, x, 5, 22, 17, D); } const x = 80 + 3 * Math.sin(t * 1.3); poly(g, [[x - 15, 32], [x - 9, 15], [x + 9, 15], [x + 15, 32]], '#000', W); poly(g, [[x - 7, 17], [x - 8, 9], [x + 8, 9], [x + 7, 17]], '#000', W); box(g, x - 11, 7, 22, 2, W); box(g, x - 6.5, -1, 13, 8, M); if (Math.sin(t * 2.6) > -0.85) for (const s of [-1, 1]) dot(g, x + s * 2.8, 12, 1.2, W); },
  terminus: (g, t) => { const s = 24 - Math.min(9, t * 3); dot(g, 80, s, 11, M); for (const [x, r] of [[80, 13], [62, 7], [98, 7], [30, 9], [132, 8]]) dome(g, x, r); for (const [x, h] of [[58, 19], [102, 19], [18, 15], [44, 14], [120, 14], [146, 16]]) minaret(g, x, h); box(g, 0, 28, COLS, 4, '#000'); for (let i = 0; i < 16; i++) box(g, (i * 23 + t * 9) % COLS, 29 + (i % 3), 7, 1, i % 2 ? M : W); for (let i = 0; i < 4; i++) { const x = 20 + i * 38 + 5 * Math.sin(t + i), y = 6 + 2 * Math.sin(t * 2 + i * 2); seg(g, x - 3, y - 1, x, y, W); seg(g, x, y, x + 3, y - 1, W); } },
};
void ROWS;
export const attract = [['LE RAPIDE D’ORIENT', 'PARIS – CONSTANTINOPLE, 1889'], ['EN VOITURE !', 'DÉPART DU JEUDI, 19 H 30']];
export const cards = [
  ['EN VOITURE !', 'Le train s’arrête en gare à chaque tour :', 'visez un wagon, la bille y monte.', 'Un batteur choisit de quel côté elle descend.', 'La correspondance allumée paie double.'],
  ['LA LIGNE', 'Trois valises : un billet, la bille reste à bord.', 'Au troisième billet : le grand départ !', 'La plaque tournante donne les missions.', 'Six services, six sceaux : la Corne d’Or.'],
];

// Offenbach : la barcarolle des Contes d'Hoffmann, 1881.
const BARC = [4, _, 5, 4, _, 5, 4, _, 5, 4, _, 9, 7, _, _, _, _, 7, 5, _, 7, 5, _, 7, 5, _, 7, 5, _, 12, 11, _, _, _, _, 11, 9, _, 11, 9, _, 7, 5, _, 7, 4, _, _];
const BC = [[0, 'M'], [0, 'M'], [0, 'M'], [0, 'M'], [0, 'M'], [0, 'M'], [-5, 'M'], [-5, 'M'], [-5, 'M'], [-5, 'M'], [-5, 'M'], [-5, 'M'], [5, 'M'], [-5, 'M'], [0, 'M'], [0, 'M']];
// Beethoven : la marche des Ruines d'Athènes, 1811.
const RUIN = [
  4, _, 7, _, 4, _, 7, _, 4, 5, 4, 2, 0, _, 2, _, 4, _, 7, _, 4, _, 7, _, 9, 7, 5, 4, 2, _, _, _,
  5, _, 9, _, 5, _, 9, _, 5, 7, 5, 4, 2, _, 4, _, 5, 4, 2, 0, -1, 0, 2, -1, 0, _, 0, _, 0, _, _, _,
];
const RUC = [[0, 'M'], [0, 'M'], [0, 'M'], [-5, 'M'], [5, 'M'], [-5, 'M'], [-5, 'M'], [0, 'M']];
// Brahms : la cinquième danse hongroise, 1869.
const HONG = [
  7, _, _, 0, 3, _, _, 0, -1, _, 0, 2, 0, _, _, _, 8, _, _, 7, 5, _, _, 7, 5, _, 3, 2, 3, _, _, _,
  7, _, _, 0, 3, _, _, 0, -1, _, 0, 2, 0, _, _, _, 8, 7, 5, 3, 2, 3, 5, 2, 0, _, 0, _, 0, _, _, _,
];
const HC = [[0, 'm'], [-5, 'M'], [5, 'm'], [0, 'm'], [0, 'm'], [-5, 'M'], [5, 'm'], [0, 'm']];
// Mozart : le rondo alla turca, 1783.
const TURC = [
  2, 0, -1, 0, 3, _, _, _, 5, 3, 2, 3, 7, _, _, _, 8, 7, 6, 7, 14, 12, 11, 12, 14, 12, 11, 12, 15, _, _, _,
  12, _, 15, _, 14, 12, 10, 12, 14, _, 12, _, 10, 12, 14, _, 12, _, 10, _, 8, _, 7, _, 5, _, 3, _, 0, _, _, _,
];
const TUC = [[0, 'm'], [0, 'm'], [0, 'm'], [0, 'm'], [0, 'm'], [-2, 'M'], [-5, 'M'], [0, 'm']];
const beat = { per: 8, bassOn: { 0: 0, 4: 7 }, compOn: [2, 6], kick: [0, 4], snare: [2, 6], hat: [0, 1, 2, 3, 4, 5, 6, 7] };
const waltz = { per: 3, bassOn: { 0: 0 }, compOn: [1, 2], kick: [0], snare: [], hat: [1, 2] };
export const songs = {
  ouvert: { ...waltz, speed: 140, tune: BARC, chords: BC, lead: 'bell', up: 12, air: 0.8, comp: 0.1, bass: 0, drum: 0 },
  calme: { ...waltz, speed: 170, tune: BARC, chords: BC, lead: 'reed', second: 'flute', secondUp: 12, air: 0.45, comp: 0.26, compVoice: 'pluck', bass: 0.5, drum: 0.12 },
  mission: { ...beat, speed: 380, tune: RUIN, chords: RUC, lead: 'flute', second: 'pluck', secondUp: 0, air: 0.6, comp: 0.36, bass: 0.7, drum: 0.5 },
  multi: { ...beat, speed: 600, tune: HONG, chords: HC, lead: 'reed', second: 'brass', secondUp: 0, air: 0.65, comp: 0.45, bass: 0.85, drum: 0.9 },
  final: { ...beat, speed: 560, tune: TURC, chords: TUC, lead: 'brass', second: 'bell', secondUp: 12, air: 0.8, comp: 0.5, bass: 0.95, drum: 1 },
};
