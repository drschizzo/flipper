// Minuit à la foire : afficheur, cartes et musique (une valse d'orgue de manège).
import { COLS, D, M, ROWS, W, circle, dot, poly } from '../../dmd.js';
import { _ } from '../../music.js';
import { songs as below } from '../automate/show.js';

const horse = (g, x, y, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, 8, 3.6, 0, 0, 7); g.fill(); poly(g, [[x + 5, y - 1], [x + 9, y - 9], [x + 14, y - 6], [x + 11, y - 5], [x + 9, y + 1]], c); for (const d of [-6, -3, 4, 7]) g.fillRect(x + d, y + 2, 1.6, 6); g.fillRect(x, y - 14, 1, 28); };
const duck = (g, x, y, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, 7, 4, 0, 0, 7); g.fill(); dot(g, x + 6, y - 5, 3, c); g.fillRect(x + 8, y - 5, 4, 1.6); };
export const SCENES = {
  roue: (g, t) => { const [x, y, r] = [80, 16, 24]; circle(g, x, y, r, M); circle(g, x, y, r - 4, D); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283 + t * 0.9; g.strokeStyle = D; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); g.stroke(); dot(g, x + r * Math.cos(a), y + r * Math.sin(a) + 2, 2.6, i % 2 ? W : M); } },
  huit: (g, t) => { const f = (x) => 19 + 8 * Math.sin(x * 0.055) + 3 * Math.sin(x * 0.13); g.strokeStyle = D; for (let x = 0; x < COLS; x += 8) { g.beginPath(); g.moveTo(x, f(x)); g.lineTo(x, ROWS); g.stroke(); } g.strokeStyle = M; g.beginPath(); for (let x = 0; x <= COLS; x += 3) g.lineTo(x, f(x)); g.stroke(); for (let i = 0; i < 4; i++) { const x = ((t * 62) % 210) - i * 10; g.fillStyle = W; g.fillRect(x, f(x) - 6, 8, 5); } },
  canards: (g, t) => { g.fillStyle = D; g.fillRect(0, 27, COLS, 1); for (let i = 0; i < 6; i++) { const x = ((t * 26 + i * 30) % 190) - 15; duck(g, x, 21, i === Math.floor(t * 1.5) % 6 && (t * 8) % 2 < 1 ? W : M); } const a = 80 + 50 * Math.sin(t * 1.3); circle(g, a, 18, 7, W); g.fillStyle = W; g.fillRect(a - 10, 18, 20, 1); g.fillRect(a, 8, 1, 20); },
  chevaux: (g, t) => { for (let i = 0; i < 6; i++) horse(g, ((t * 34 + i * 34) % 210) - 20, 16 + 4 * Math.sin(t * 5 + i * 1.4), i % 2 ? M : D); },
  barbe: (g, t) => { for (let i = 0; i < 26; i++) { const a = -0.3 + (i / 25) * 3.74; g.strokeStyle = i % 2 ? M : D; g.beginPath(); g.moveTo(80 + 12 * Math.cos(a), 12 + 8 * Math.sin(a)); g.quadraticCurveTo(80 + 24 * Math.cos(a), 18 + 16 * Math.sin(a), 80 + 30 * Math.cos(a) + 3 * Math.sin(t * 5 + i), 14 + 30 * Math.sin(a)); g.stroke(); } const k = 5 * Math.sin(t * 12); g.strokeStyle = W; g.beginPath(); g.moveTo(130 - (t * 30) % 60, 24 + k); g.lineTo(150 - (t * 30) % 60, 20 - k); g.moveTo(130 - (t * 30) % 60, 20 - k); g.lineTo(150 - (t * 30) % 60, 24 + k); g.stroke(); },
  magie: (g, t) => { poly(g, [[66, 30], [70, 12], [90, 12], [94, 30]], D, M); g.fillStyle = M; g.fillRect(60, 11, 40, 2); for (let i = 0; i < 22; i++) { const u = (t * 0.8 + i * 0.17) % 1, a = -1.57 + Math.sin(i * 7) * 1.1; dot(g, 80 + 60 * u * Math.cos(a), 11 + 24 * u * Math.sin(a), 1 + (i % 2), i % 3 ? M : W); } },
  minuit: (g, t) => { circle(g, 80, 16, 15, M); for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; dot(g, 80 + 12.5 * Math.cos(a), 16 + 12.5 * Math.sin(a), 0.9, M); } const a = -1.57 + Math.min(0, t * 0.5 - 1.4); g.strokeStyle = W; g.lineWidth = 2; g.beginPath(); g.moveTo(80, 5); g.lineTo(80, 16); g.lineTo(80 + 12 * Math.cos(a), 16 + 12 * Math.sin(a)); g.stroke(); g.lineWidth = 1; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) circle(g, 80 + s * (30 + ((t * 24 + i * 16) % 48)), 16, 4 + i, D); },
};
export const attract = [['MINUIT À LA FOIRE', 'GRANDE FÊTE · 1931'], ['TROIS BILLES DANS LA ROUE', 'ET ELLE S’EMBALLE']];
export const cards = [
  ['LA GRANDE ROUE', 'Les deux rampes donnent un ticket :', 'la roue garde alors votre bille.', 'Trois à bord, elle s’emballe !', 'Dix canards ouvrent la parade.'],
  ['MADAME ZORA', 'Son puits donne les missions.', 'Trois pommes : tout compte double.', 'Six missions réussies :', 'minuit sonne à la foire.'],
];
// Valse d'orgue : six cases par mesure (trois temps de deux).
const AIR = [
  7, _, 12, _, 11, 12, 16, _, 12, _, _, _, 14, _, 11, _, 7, 9, 12, _, _, _, _, _,
  9, _, 12, _, 9, 12, 7, _, 4, _, _, _, 5, _, 9, _, 7, 5, 7, _, _, _, 4, 5,
  7, _, 12, _, 11, 12, 17, _, 16, _, 14, _, 12, _, 14, _, 11, 9, 7, _, _, _, _, _,
  5, 7, 9, _, 14, _, 4, 5, 7, _, 12, _, 11, _, 14, _, 11, _, 12, _, _, _, _, _,
];
const CHORDS = [[0, 'M'], [0, 'M'], [-5, 'M'], [0, 'M'], [5, 'M'], [0, 'M'], [5, 'M'], [0, 'M'], [0, 'M'], [5, 'M'], [2, 'm'], [-5, 'M'], [5, 'M'], [0, 'M'], [-5, 'M'], [0, 'M']];
const waltz = { tune: AIR, chords: CHORDS, lead: 'organ', compOn: [2, 4], bassOn: { 0: 0 }, kick: [0], snare: [2, 4], hat: [], compVoice: 'organ' };
export const songs = {
  calme: { ...waltz, speed: 330, air: 0.5, comp: 0.3, bass: 0.55, drum: 0.25 },
  // Manège ouvert : la boîte à musique d'en bas.
  ouvert: { ...below.calme, up: 12, air: 0.9, comp: 0, bass: 0, drum: 0 },
  mission: { ...waltz, speed: 388, air: 0.6, comp: 0.42, bass: 0.65, drum: 0.55, up: 2 },
  multi: { ...waltz, speed: 470, second: 'bell', secondUp: 12, air: 0.65, comp: 0.5, bass: 0.8, drum: 0.95, up: 3 },
  final: { ...waltz, speed: 500, second: 'brass', air: 0.8, comp: 0.55, bass: 0.9, drum: 1, up: 5 },
};
