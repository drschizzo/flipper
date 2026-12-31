// Baba Yaga : afficheur, cartes et musique de secours.
import { COLS, D, M, ROWS, W, circle, dot, poly, wave } from '../../dmd.js';
import { _ } from '../../music.js';

const line = (g, pts, c, w = 1) => { g.lineWidth = w; poly(g, pts, null, c); g.lineWidth = 1; };
const fir = (g, x, y, h, c) => { for (let i = 0; i < 4; i++) { const t = i / 4, w = h * 0.36 * (1 - t * 0.8); poly(g, [[x - w, y - h * t], [x + w, y - h * t], [x, y - h * (t + 0.42)]], c); } };
const woods = (g, t, c = D, v = 0) => { for (let i = 0; i < 15; i++) fir(g, ((i * 12.4 - t * v) % 186 + 186) % 186 - 12, 31, 13 + 7 * Math.abs(Math.sin(i * 2.3)), c); };
const hut = (g, x, y, t, up = 1, c = W) => {
  const h = 9 * up, b = y - h; for (const s of [-1, 1]) { line(g, [[x + s * 5, b], [x + s * (8 + 3 * (1 - up)), b + h * 0.45], [x + s * 5, y - 1]], M, 2); line(g, [[x + s * 5 - 4, y], [x + s * 5 + 4, y]], M); }
  g.fillStyle = c; g.fillRect(x - 10, b - 11, 20, 11); g.fillStyle = '#000'; for (let i = 0; i < 3; i++) g.fillRect(x - 10, b - 9 + i * 3, 20, 0.8); g.fillRect(x - 2.5, b - 8, 5, 8); g.fillStyle = Math.sin(t * 5) > 0 ? W : M; for (const s of [-1, 1]) g.fillRect(x + s * 6 - 1.5, b - 7, 3, 3); poly(g, [[x - 14, b - 10], [x, b - 20], [x + 14, b - 10]], M); line(g, [[x - 3, b - 19], [x + 3, b - 23]], c); line(g, [[x + 3, b - 19], [x - 3, b - 23]], c);
};
const goose = (g, x, y, t, c = W) => { const f = Math.sin(t * 9); g.fillStyle = c; g.beginPath(); g.ellipse(x, y, 5, 2.2, 0, 0, 7); g.fill(); line(g, [[x + 4, y - 1], [x + 9, y - 2.5], [x + 11, y - 2.5]], c, 1.6); poly(g, [[x + 2, y - 1], [x - 1, y - 8 * f], [x - 5, y - 1]], M); };
const skull = (g, x, y, s, lit) => { g.fillStyle = W; g.beginPath(); g.arc(x, y, 6 * s, 0, 7); g.fill(); g.fillRect(x - 3.5 * s, y + 3 * s, 7 * s, 5 * s); for (const m of [-1, 1]) { dot(g, x + m * 2.6 * s, y, 1.9 * s, '#000'); if (lit) dot(g, x + m * 2.6 * s, y, 1.1 * s, W); } g.fillStyle = '#000'; for (let i = -1; i <= 1; i++) g.fillRect(x + i * 2.2 * s - 0.4, y + 5 * s, 0.8, 3 * s); };
const horse = (g, x, y, t, c, m = 1) => { const f = Math.sin(t * 13); g.fillStyle = c; g.beginPath(); g.ellipse(x, y, 9, 3.6, 0, 0, 7); g.fill(); poly(g, [[x + m * 6, y - 1], [x + m * 11, y - 9], [x + m * 16, y - 6], [x + m * 12, y - 5], [x + m * 9, y + 1]], c); for (const [a, s] of [[-7, 1], [-5, -1], [6, 1], [8, -1]]) line(g, [[x + m * a, y + 2], [x + m * (a + 3 * f * s), y + 6], [x + m * (a + 6 * f * s), y + 9]], c, 1.5); line(g, [[x - m * 8, y - 1], [x - m * 15, y - 2 + f]], c, 2); poly(g, [[x - 2, y - 2], [x, y - 12], [x + 3, y - 2]], c); dot(g, x + m, y - 13, 2, c); poly(g, [[x - m, y - 10], [x - m * 12, y - 9 + f], [x - m * 4, y - 3]], M); };
export const SCENES = {
  isba: (g, t) => { woods(g, 0); hut(g, 80, 31, t, 0.62 + 0.38 * Math.sin(t * 2.4)); for (let i = 0; i < 18; i++) dot(g, (i * 37 + t * 5) % 160, (i * 11 + t * 9) % 32, 0.6, M); },
  crane: (g, t) => { for (let i = 0; i < 5; i++) { const x = 16 + i * 32; line(g, [[x, 31], [x, 18]], M, 2); skull(g, x, 10, 1, Math.floor(t * 4) % 6 > i); } line(g, [[0, 25], [160, 25]], D); },
  fuseau: (g, t) => { const x = 80; for (let i = 0; i < 14; i++) line(g, [[x - 8 * Math.sin((i / 13) * Math.PI), 5 + i * 1.7], [x + 8 * Math.sin((i / 13) * Math.PI), 6 + i * 1.7 + Math.sin(t * 20)]], i % 2 ? W : M); line(g, [[x, 0], [x, 31]], D); line(g, Array.from({ length: 30 }, (_, i) => [x + 6 + i * 2.6, 16 + 8 * Math.sin(i * 0.4 + t * 6) * (i / 30)]), W); line(g, Array.from({ length: 30 }, (_, i) => [x - 6 - i * 2.6, 16 + 8 * Math.sin(i * 0.4 + t * 6 + 2) * (i / 30)]), M); },
  foret: (g, t) => { woods(g, t, D, 12); for (let i = 0; i < 6; i++) { const x = ((i * 32 - t * 26) % 192 + 192) % 192 - 14, h = 8 + (i % 3) * 3; g.fillStyle = W; g.fillRect(x - 1.5, 31 - h, 3, h); g.fillStyle = M; g.beginPath(); g.ellipse(x, 31 - h, 8, 5, 0, Math.PI, 0); g.fill(); for (const s of [-4, 0, 4]) dot(g, x + s, 29 - h - (s ? 0 : 1.4), 1, W); } },
  mortier: (g, t) => { woods(g, t, D, 40); const x = 80 + 24 * Math.sin(t * 0.9), y = 15 + 4 * Math.sin(t * 2.2); poly(g, [[x - 8, y + 2], [x + 8, y + 2], [x + 5, y + 13], [x - 5, y + 13]], M); line(g, [[x - 9, y + 2], [x + 9, y + 2]], W, 1.6); poly(g, [[x - 5, y + 2], [x, y - 6], [x + 5, y + 2]], D); dot(g, x + 1, y - 7, 4, W); poly(g, [[x + 4, y - 8], [x + 9, y - 5], [x + 4, y - 5]], W); poly(g, [[x - 5, y - 7], [x, y - 13], [x + 4, y - 9], [x - 3, y - 4]], M); line(g, [[x + 6, y - 3], [x + 14, y + 14 + 2 * Math.sin(t * 6)]], W, 2); for (let i = 0; i < 5; i++) line(g, [[x - 10, y + 1], [x - 24, y - 3 + i * 2 + Math.sin(t * 9 + i)]], M); },
  four: (g, t) => { g.fillStyle = D; g.fillRect(48, 2, 64, 30); g.fillStyle = '#000'; g.beginPath(); g.arc(80, 22, 17, Math.PI, 0); g.fill(); g.fillRect(63, 22, 34, 10); for (let i = 0; i < 9; i++) { const h = 6 + 8 * Math.abs(Math.sin(t * 7 + i * 1.7)); poly(g, [[64 + i * 3.6, 31], [66 + i * 3.6, 31 - h], [68 + i * 3.6, 31]], i % 2 ? W : M); } g.fillStyle = M; g.beginPath(); g.ellipse(80, 25, 8, 4, 0, Math.PI, 0); g.fill(); },
  cavaliers: (g, t) => { woods(g, t, D, 60); for (const [i, c] of [W, M, D].entries()) horse(g, ((t * 70 + 62 * i) % 240) - 40, 19 + (i % 2) * 2, t + i, c); },
  oies: (g, t) => { for (let i = 0; i < 8; i++) { const x = ((i * 26 + t * 34) % 208) - 24; goose(g, x, 8 + (i % 4) * 5 + 2 * Math.sin(t * 2 + i), t + i * 0.3, i % 3 ? W : M); } for (let i = 0; i < 3; i++) wave(g, 27 + i * 2, 1, t * 2 + i, D); },
  bouleau: (g, t) => { const b = 0.5 + 0.5 * Math.sin(t * 2.6), P = Array.from({ length: 14 }, (_, i) => { const a = (i / 13) * (0.3 + 2.3 * b); return [40 + 70 * (1 - Math.cos(a)) * 0.6, 31 - 34 * Math.sin(a) * (1 - 0.35 * b)]; }); line(g, P, W, 3); for (let i = 1; i < 13; i += 2) dot(g, P[i][0], P[i][1], 0.9, '#000'); for (let i = 7; i < 14; i++) for (const s of [-1, 1]) dot(g, P[i][0] + s * 3, P[i][1] + 2, 1.6, M); dot(g, ...P[13], 2.6, W); },
  couvee: (g, t) => { hut(g, 80, 31, t, 0.3 + 0.12 * Math.sin(t * 9)); for (const [i, x] of [28, 50, 110, 132].entries()) { const q = Math.sin(t * 8 + i) * 0.15; g.fillStyle = W; g.beginPath(); g.ellipse(x, 23, 6, 8, q, 0, 7); g.fill(); line(g, [[x - 5, 22], [x - 2, 19], [x, 23], [x + 3, 19], [x + 5, 22]], '#000'); } },
  poupee: (g, t) => { const y = 31 + Math.min(0, -3 * Math.sin(t * 5)); g.fillStyle = M; g.beginPath(); g.ellipse(80, y - 8, 10, 10, 0, 0, 7); g.fill(); dot(g, 80, y - 21, 7, M); dot(g, 80, y - 20, 4.6, W); g.fillStyle = '#000'; for (const s of [-1, 1]) g.fillRect(80 + s * 2 - 0.6, y - 21, 1.4, 1.6); g.fillRect(79, y - 17.6, 2.4, 0.8); dot(g, 80, y - 8, 4, W); for (let i = 0; i < 6; i++) dot(g, 80 + 4 * Math.cos(i * 1.05 + t), y - 8 + 4 * Math.sin(i * 1.05 + t), 1.5, D); for (let i = 0; i < 12; i++) { const a = i * 0.52 + t * 0.5; line(g, [[80 + 22 * Math.cos(a), 16 + 14 * Math.sin(a)], [80 + 34 * Math.cos(a), 16 + 22 * Math.sin(a)]], D); } },
  plume: (g, t) => { for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.3 + 0.04 * Math.sin(t * 3 + i), x = 80 + 27 * Math.cos(a) * 1.6, y = 29 + 26 * Math.sin(a); line(g, [[80, 27], [x, y]], i % 2 ? M : W, 2); dot(g, x, y, 3.2, W); dot(g, x, y, 1.4, '#000'); } dot(g, 80, 24, 5, W); line(g, [[80, 22], [86, 14]], W, 3); poly(g, [[87, 12], [93, 14], [87, 16]], M); for (let i = 0; i < 14; i++) { const u = (t * 0.7 + i / 14) % 1; dot(g, 20 + i * 9, 32 - 32 * u, 0.9 * (1 - u) + 0.3, u < 0.5 ? W : M); } circle(g, 80, 24, 9 + 2 * Math.sin(t * 5), D); void ROWS; void COLS; },
};
export const attract = [['BABA YAGA', 'AU PLUS PROFOND DE LA FORÊT'], ['ISBA, PETITE ISBA', 'TOURNE LE DOS AUX ARBRES'], ['LE MORTIER VOLANT', 'UN BATTEUR LE DIRIGE']];
export const cards = [
  ['L’ISBA', 'Trois crânes allumés : elle couve', 'les billes. À la troisième, tout éclôt !', 'De dos, trois coups la font tourner.', 'Une bille rendue, elle change de nid.'],
  ['LE MORTIER VOLANT', 'Il s’envole avec votre bille.', 'Un batteur choisit de quel côté', 'il la pose. Dix coups d’amanite', 'font ployer le bouleau : lâchez-le au cran.'],
];
// Ronde lente en la mineur, à la manière d'une berceuse des bois ; puis une danse qui s'emballe.
const NUIT = [
  0, _, 2, _, 3, _, _, _, 7, _, 5, _, 3, _, 2, _, 0, _, _, _, -5, _, _, _, 0, _, _, _, _, _, _, _,
  3, _, 5, _, 7, _, _, _, 8, _, 7, _, 5, _, 3, _, 2, _, 3, _, 2, _, -1, _, 0, _, _, _, _, _, _, _,
];
const SOIR = [[0, 'm'], [0, 'm'], [5, 'm'], [0, 'm'], [3, 'M'], [5, 'm'], [-5, 'M'], [0, 'm']];
const DANSE = [
  7, 7, 8, 7, 5, 5, 7, 5, 3, 3, 5, 3, 2, _, 2, _, 0, 2, 3, 5, 7, _, 5, 3, 2, 3, 2, -1, 0, _, 0, _,
  12, 12, 10, 8, 7, _, 7, _, 8, 8, 7, 5, 3, _, 3, _, 5, 5, 3, 2, 0, 2, 3, 5, 7, 5, 2, -1, 0, _, 0, _,
];
const FOLIE = [[0, 'm'], [5, 'm'], [0, 'm'], [-5, 'M']];
const ronde = { per: 8, bassOn: { 0: 0, 4: 7 }, compOn: [2, 6], kick: [0], snare: [], hat: [] };
const danse = { per: 8, tune: DANSE, chords: FOLIE, bassOn: { 0: 0, 2: 7, 4: 0, 6: 7 }, compOn: [1, 3, 5, 7], kick: [0, 4], snare: [2, 6], hat: [1, 3, 5, 7] };
export const songs = {
  calme: { ...ronde, speed: 200, tune: NUIT, chords: SOIR, lead: 'reed', second: 'flute', secondUp: 12, up: 0, air: 0.55, comp: 0.24, compVoice: 'pluck', bass: 0.42, drum: 0.08 },
  mission: { ...danse, speed: 330, lead: 'pluck', second: 'reed', secondUp: 0, up: 0, air: 0.56, comp: 0.36, compVoice: 'pluck', bass: 0.6, drum: 0.45 },
  multi: { ...danse, speed: 410, lead: 'reed', second: 'pluck', secondUp: 12, up: 2, air: 0.62, comp: 0.44, compVoice: 'pluck', bass: 0.8, drum: 0.85 },
  final: { ...danse, speed: 470, lead: 'brass', second: 'bell', secondUp: 12, up: 5, air: 0.72, comp: 0.5, compVoice: 'pluck', bass: 0.9, drum: 1 },
  ouvert: { ...ronde, speed: 200, tune: NUIT, chords: SOIR, lead: 'bell', up: 12, air: 0.9, comp: 0, bass: 0, drum: 0 },
};
