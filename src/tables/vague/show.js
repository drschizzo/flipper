// La Grande Vague : afficheur, cartes et musique (cordes pincées et flûte, gamme de cinq sons ; puis tambours de fête).
import { COLS, D, M, ROWS, W, circle, dot, poly, wave } from '../../dmd.js';
import { _ } from '../../music.js';

const boat = (g, x, y, a, c = W) => { g.save(); g.translate(x, y); g.rotate(a); poly(g, [[-13, -3], [-8, 2], [7, 2], [14, -4], [6, -1], [-7, -1]], c); for (let i = 0; i < 4; i++) dot(g, -5 + i * 3.6, -3, 1.3, M); g.restore(); };
const mount = (g, x, y, k = 1) => { poly(g, [[x - 26 * k, y], [x - 5 * k, y - 15 * k], [x + 5 * k, y - 15 * k], [x + 26 * k, y]], D); poly(g, [[x - 11.5 * k, y - 10.5 * k], [x - 5 * k, y - 15 * k], [x + 5 * k, y - 15 * k], [x + 11.5 * k, y - 10.5 * k], [x + 6 * k, y - 11.5 * k], [x + 2 * k, y - 8 * k], [x - 2 * k, y - 11.5 * k], [x - 6 * k, y - 8.5 * k]], W); };
const curl = (g, x, y, r, t, way = 1) => { for (let k = 0; k < 3; k++) { g.strokeStyle = [W, M, D][k]; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 30; i++) { const u = i / 30, a = Math.PI - u * 4.4, q = r * (1 - 0.62 * u) - k * 2.6; g.lineTo(x + way * q * Math.cos(a), y - q * Math.sin(a)); } g.stroke(); } g.lineWidth = 1; for (let i = 0; i < 12; i++) { const a = -0.6 + i * 0.22; dot(g, x + way * (r + 2 + 3 * ((t * 1.4 + i * 0.37) % 1)) * Math.cos(a), y - (r + 2 + 4 * ((t * 1.4 + i * 0.37) % 1)) * Math.sin(a + 0.5), 0.9, i % 3 ? M : W); } };
const sea = (g, t, y = 27) => { for (let k = 0; k < 3; k++) wave(g, y + k * 3 - 2, 2, t * (2 - k * 0.5) + k * 2, k ? D : M); };
export const SCENES = {
  vague: (g, t) => { mount(g, 104, 28, 0.62); sea(g, t); const u = Math.min(1, t / 1.6); curl(g, 30 + 10 * u, 34 - 12 * u, 20 + 4 * u, t); curl(g, 150, 38 - 8 * u, 14, t + 1, -1); boat(g, 78, 26 + Math.sin(t * 3), -0.2 + 0.2 * Math.sin(t * 2.3)); },
  barques: (g, t) => { for (let i = 0; i < 3; i++) boat(g, 28 + i * 52, 19 + 3 * Math.sin(t * 2.6 + i * 1.7), 0.22 * Math.sin(t * 2.1 + i), i === Math.floor(t * 2) % 3 ? W : M); sea(g, t, 26); },
  maree: (g, t) => { const h = Math.min(24, 5 + t * 8); for (let y = 0; y < h; y += 4) wave(g, ROWS - y, 1.6, t * 3 + y, y > h - 5 ? W : y % 8 ? D : M); g.fillStyle = M; g.fillRect(20, 2, 3, 30); for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? D : W; g.fillRect(23, 4 + i * 4, i % 2 ? 5 : 8, 1); } },
  fuji: (g, t) => { dot(g, 118, 11, 6, M); mount(g, 80, 29, 1.5); for (let i = 0; i < 3; i++) { g.fillStyle = D; g.fillRect(((i * 60 + t * 12) % 200) - 40, 15 + i * 5, 36, 2); } },
  ecume: (g, t) => { for (let i = 0; i < 46; i++) { const u = (t * 0.7 + i * 0.137) % 1, x = (i * 37) % COLS; circle(g, x + 5 * Math.sin(t * 3 + i), 34 - 36 * u, 1 + 3 * u, u > 0.7 ? W : i % 2 ? M : D); } },
  vent: (g, t) => { for (let i = 0; i < 12; i++) { const x = ((i * 47 + t * 110) % 220) - 40, y = 3 + ((i * 11) % 27); g.strokeStyle = i % 3 ? D : M; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 16, y - 4, x + 34, y); g.stroke(); } for (const x of [36, 124]) { dot(g, x, 16, 2.4, W); for (let i = 0; i < 5; i++) { const a = t * 7 + (i * 6.283) / 5; g.strokeStyle = M; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 16); g.lineTo(x + 13 * Math.cos(a), 16 + 13 * Math.sin(a)); g.stroke(); } g.lineWidth = 1; } },
  pont: (g, t) => { g.strokeStyle = W; g.lineWidth = 2; g.beginPath(); g.moveTo(10, 28); g.quadraticCurveTo(80, -6, 150, 28); g.stroke(); g.lineWidth = 1; for (let i = 0; i <= 14; i++) { const u = i / 14, x = 10 + 140 * u, y = 28 - 2 * 17 * u * (1 - u) * 2; g.fillStyle = M; g.fillRect(x, y - 5, 1, i % 3 ? 5 : 14); } for (let i = 0; i < 16; i++) dot(g, (i * 41 + 12 * Math.sin(t + i)) % COLS, (i * 9 + t * 9) % ROWS, 1.1, i % 2 ? W : D); },
};
export const attract = [['LA GRANDE VAGUE', 'KANAGAWA · 1831'], ['CHARGEZ LES TROIS BARQUES', 'ET VISEZ LE MONT FUJI']];
export const cards = [
  ['LE MONT FUJI', 'Il donne les planches à graver.', 'Trois barques chargées : la voie est', 'libre, il garde la bille.', 'À la troisième, la vague déferle.'],
  ['LA LAME', 'Trois coups dans l’écume la dressent.', 'Entrez dans son creux ; à la crête,', 'un batteur vous jette sur le rail.', 'Quatre moulins : pêche miraculeuse.'],
];
// Gamme de cinq sons (ré, mi bémol, sol, la, si bémol) ; huit cases par mesure, beaucoup de silence.
const LARGE = [
  0, _, _, _, 1, _, 0, _, -5, _, _, _, _, _, _, _, 5, _, _, 7, 8, _, 7, _, 5, _, _, _, _, _, 1, _,
  0, _, _, _, 5, _, 7, _, 12, _, _, _, 8, _, 7, _, 5, _, 7, _, 1, _, _, 0, 0, _, _, _, _, _, _, _,
  12, _, _, 13, 12, _, 8, _, 7, _, _, _, _, _, 5, _, 7, _, 8, _, 12, _, _, 8, 7, _, _, _, _, _, _, _,
  5, _, _, 7, 5, _, 1, _, 0, _, _, _, -4, _, -5, _, 0, _, 1, _, 5, _, 1, _, 0, _, _, _, _, _, _, _,
];
const CALME = [[0, 's'], [0, 's'], [5, 'm'], [5, 'm'], [0, 's'], [0, 's'], [1, 'M'], [0, 's'], [0, 's'], [5, 'm'], [8, 'M'], [5, 'm'], [1, 'M'], [-4, 'M'], [1, 'M'], [0, 's']];
const RAMES = [
  0, _, 0, 5, 7, _, 5, 7, 8, _, 7, 5, 7, _, _, _, 12, _, 8, 7, 5, _, 7, 5, 1, _, 5, 1, 0, _, _, _,
  0, _, 0, 5, 7, _, 5, 7, 8, _, 12, 13, 12, _, _, _, 13, _, 12, 8, 7, _, 8, 7, 5, 1, 5, 1, 0, _, _, _,
];
const FETE = [[0, 'm'], [1, 'M'], [5, 'm'], [0, 'm'], [0, 'm'], [1, 'M'], [1, 'M'], [0, 'm']];
const lent = { per: 8, tune: LARGE, chords: CALME, bassOn: { 0: 0 }, compOn: [2, 3, 5], compVoice: 'pluck', kick: [], snare: [], hat: [] };
const fete = { per: 8, tune: RAMES, chords: FETE, bassOn: { 0: 0, 3: 0, 6: 7 }, compOn: [2, 6], compVoice: 'pluck', kick: [0, 3, 4], snare: [2, 6, 7], hat: [] };
export const songs = {
  calme: { ...lent, speed: 236, lead: 'pluck', second: 'flute', secondUp: 12, air: 0.6, comp: 0.22, bass: 0.45, drum: 0 },
  ouvert: { ...lent, speed: 236, lead: 'bell', up: 12, air: 0.9, comp: 0, bass: 0, drum: 0 },
  mission: { ...fete, speed: 372, lead: 'pluck', second: 'flute', secondUp: 12, air: 0.6, comp: 0.3, bass: 0.6, drum: 0.7 },
  multi: { ...fete, speed: 452, lead: 'flute', second: 'pluck', secondUp: 0, air: 0.65, comp: 0.4, bass: 0.8, drum: 1, up: 2 },
  final: { ...fete, speed: 484, lead: 'brass', second: 'flute', secondUp: 12, air: 0.8, comp: 0.5, bass: 0.9, drum: 1, up: 5 },
};
