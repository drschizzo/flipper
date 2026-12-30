// Le Temple du Volcan : afficheur, cartes et musique (flûte, marimba, tambours).
import { COLS, D, M, ROWS, W, circle, dot, poly } from '../../dmd.js';
import { _ } from '../../music.js';
import { songs as below } from '../titan/show.js';

const cone = (g, x, s, t) => { poly(g, [[x - 30 * s, 32], [x - 8 * s, 32 - 22 * s], [x + 8 * s, 32 - 22 * s], [x + 30 * s, 32]], D, M); for (let i = 0; i < 16; i++) { const u = (t * 0.9 + i * 0.137) % 1, a = Math.sin(i * 9) * 22; dot(g, x + a * u * s, 32 - 22 * s - (30 * u - 34 * u * u) * s, 1.3, u < 0.5 ? W : M); } g.strokeStyle = W; g.beginPath(); for (let i = 0; i < 12; i++) g.lineTo(x + 2 * Math.sin(i + 1) + i * 0.9 * s, 32 - 22 * s + i * 2); g.stroke(); };
const leafy = (g, t) => { for (let i = 0; i < 9; i++) { const x = i * 20 + 3 * Math.sin(t * 1.5 + i), y = i % 2 ? 34 : -2, k = i % 2 ? -1 : 1; for (let j = -2; j <= 2; j++) { g.strokeStyle = j ? D : M; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + j * 6, y + k * 10, x + j * 11, y + k * 11); g.stroke(); } } };
const mask = (g, x, y, r, c, t = 0) => { poly(g, [[x - r, y - r * 0.8], [x + r, y - r * 0.8], [x + r * 0.75, y + r * 0.7], [x, y + r], [x - r * 0.75, y + r * 0.7]], c); g.fillStyle = '#000'; g.fillRect(x - r * 0.6, y - r * 0.3, r * 0.42, r * 0.3); g.fillRect(x + r * 0.18, y - r * 0.3, r * 0.42, r * 0.3); g.fillRect(x - r * 0.4, y + r * 0.3, r * 0.8, r * (0.12 + 0.2 * Math.abs(Math.sin(t * 6)))); };
export const SCENES = {
  jungle: (g, t) => { leafy(g, t); if ((t * 0.7) % 1 < 0.85) for (const s of [-1, 1]) { dot(g, 80 + s * 8, 16, 4, W); g.fillStyle = '#000'; g.fillRect(79.5 + s * 8 + 1.5 * Math.sin(t), 12, 1.6, 8); } },
  volcan: (g, t) => { cone(g, 80, 1.1, t); cone(g, 14, 0.6, t + 0.4); cone(g, 146, 0.6, t + 0.8); },
  pont: (g, t) => { const a = Math.min(1.45, t * 0.9); g.fillStyle = D; for (let i = 0; i < 3; i++) { g.fillRect(48 + i * 3, 2 + i * 10, 14, 9); g.fillRect(98 - i * 3, 2 + i * 10, 14, 9); } g.strokeStyle = W; g.lineWidth = 3; g.beginPath(); g.moveTo(64, 31); g.lineTo(64 + 30 * Math.sin(a), 31 - 28 * Math.cos(a)); g.stroke(); g.lineWidth = 1; g.strokeStyle = M; g.beginPath(); g.moveTo(98, 2); g.lineTo(64 + 30 * Math.sin(a), 31 - 28 * Math.cos(a)); g.stroke(); },
  serpent: (g, t) => { g.strokeStyle = M; g.lineWidth = 6; g.beginPath(); for (let x = 0; x < 92; x += 2) g.lineTo(x, 17 + 8 * Math.sin(x * 0.09 - t * 4)); g.stroke(); g.lineWidth = 1; const y = 17 + 8 * Math.sin(92 * 0.09 - t * 4); dot(g, 96, y, 7, W); dot(g, 99, y - 2, 1.5, '#000'); dot(g, 110 + ((t * 90) % 60), y, 2.6, W); },
  rocher: (g, t) => { const x = 40 + 22 * Math.sin(t); dot(g, x, 16, 14, M); for (let i = 0; i < 5; i++) { const a = t * 5 + i * 1.26; dot(g, x + 9 * Math.cos(a), 16 + 9 * Math.sin(a), 2, D); } const m = 108 + 14 * Math.sin(t * 0.8), k = Math.sin(t * 16) * 4; dot(g, m, 11, 2.6, W); g.fillStyle = W; g.fillRect(m - 4, 8, 8, 1); g.strokeStyle = W; g.lineWidth = 2; g.beginPath(); g.moveTo(m, 13); g.lineTo(m, 21); g.lineTo(m + k, 29); g.moveTo(m, 21); g.lineTo(m - k, 29); g.moveTo(m - k, 18); g.lineTo(m, 15); g.lineTo(m + k, 18); g.stroke(); g.lineWidth = 1; },
  lianes: (g, t) => { const f = (x) => 12 + 9 * Math.sin((x / COLS) * Math.PI) + 1.5 * Math.sin(x * 0.2 + t * 6); g.strokeStyle = M; for (const o of [0, -10]) { g.beginPath(); for (let x = 0; x <= COLS; x += 4) g.lineTo(x, f(x) + o); g.stroke(); } for (let x = 0; x < COLS; x += 8) { g.fillStyle = Math.floor(t * 4) * 8 > x + 40 ? '#000' : W; g.fillRect(x, f(x), 6, 2); g.strokeStyle = D; g.beginPath(); g.moveTo(x, f(x)); g.lineTo(x, f(x) - 10); g.stroke(); } },
  tambours: (g, t) => { for (let i = 0; i < 5; i++) { const x = 16 + i * 32, hit = Math.floor(t * 7) % 5 === (i * 3) % 5; g.fillStyle = hit ? M : D; g.fillRect(x - 9, 12, 18, 18); g.fillStyle = hit ? W : M; g.beginPath(); g.ellipse(x, 12, 9, 3.4, 0, 0, 7); g.fill(); if (hit) circle(g, x, 10, 14, D); } },
  masques: (g, t) => { for (let i = 0; i < 5; i++) mask(g, 16 + i * 32, 16 + 2 * Math.sin(t * 3 + i), i === Math.floor(t * 2) % 5 ? 13 : 9, i === Math.floor(t * 2) % 5 ? W : D, t); },
  feu: (g, t) => { for (let k = 0; k < 7; k++) { const x = 14 + k * 22, h = 15 + 9 * Math.sin(t * 9 + k * 2.1); poly(g, [[x - 7, 32], [x - 4, 32 - h * 0.6], [x - 1, 32 - h * 0.45], [x + 1, 32 - h], [x + 5, 32 - h * 0.5], [x + 7, 32]], k % 2 ? M : W); poly(g, [[x - 3, 32], [x, 32 - h * 0.4], [x + 3, 32]], '#000'); } },
  tresor: (g, t) => { for (let i = 0; i < 40; i++) { const x = (i * 37) % COLS, y = 30 - (Math.abs(((x + 80) % 160) - 80) < 70 ? ((i * 7) % 12) * (1 - Math.abs(x - 80) / 80) : 0); dot(g, x, y, 2.4, i % 3 ? M : W); } mask(g, 80, 11, 10, W, t); for (let i = 0; i < 8; i++) { const a = i * 0.785 + t; g.strokeStyle = D; g.beginPath(); g.moveTo(80 + 15 * Math.cos(a), 11 + 15 * Math.sin(a)); g.lineTo(80 + 26 * Math.cos(a), 11 + 26 * Math.sin(a)); g.stroke(); } },
  eclipse: (g, t) => { dot(g, 80, 16, 13, W); for (let i = 0; i < 16; i++) { const a = i * 0.3927, r = 19 + 3 * Math.sin(t * 6 + i); g.strokeStyle = M; g.beginPath(); g.moveTo(80 + 15 * Math.cos(a), 16 + 15 * Math.sin(a)); g.lineTo(80 + r * Math.cos(a), 16 + r * Math.sin(a)); g.stroke(); } dot(g, 80 + Math.max(0, 34 - t * 22), 16, 12, '#000'); },
};
void ROWS;
export const attract = [['LE TEMPLE DU VOLCAN', 'EXPÉDITION PERDUE · 1936'], ['ABATTEZ LE PONT-LEVIS', 'NOURRISSEZ LE VOLCAN']];
export const cards = [
  ['LE VOLCAN', 'Sa rampe s’enroule et garde la bille.', 'Trois billes : c’est l’éruption !', 'Les trois masques rouvrent la voie.', 'Lune et soleil : les tambours, l’éclipse.'],
  ['LE TEMPLE', 'Frappez le pont pour l’abaisser.', 'L’idole donne les missions,', 'puis le serpent vise : un batteur,', 'et il crache la bille où il regarde.'],
];
// Air original pentatonique ; huit cases par mesure.
const FLUTE = [
  0, _, 3, 5, _, _, 7, _, 10, _, 7, 5, 3, _, _, _, 5, _, 7, 10, _, 12, 10, _, 7, _, _, 5, 7, _, _, _,
  12, _, 10, 7, _, _, 10, _, 15, _, 12, 10, 7, _, _, _, 5, _, 3, 5, _, 7, 5, 3, 0, _, _, _, _, _, _, _,
];
const DANCE = [
  0, 0, _, 3, 5, _, 7, _, 10, _, 7, _, 5, 3, 5, _, 5, 5, _, 7, 10, _, 12, _, 10, 7, _, 5, 7, _, _, _,
  12, 12, _, 10, 15, _, 12, _, 10, _, 12, 10, 7, _, 5, _, 5, 7, _, 3, 5, _, 7, 5, 0, _, 3, _, 0, _, _, _,
];
const CH = [[0, 'm'], [3, 'M'], [5, 'm'], [0, 'm'], [-4, 'M'], [3, 'M'], [-2, 'M'], [0, 'm']];
const base = { per: 8, chords: CH, bassOn: { 0: 0, 3: 7, 6: 0 }, compOn: [2, 5], kick: [0, 3, 6], snare: [4], hat: [1, 2, 5, 7] };
export const songs = {
  // Soleil ouvert : le thérémine de Titan, en boîte à musique.
  ouvert: { ...below.calme, lead: 'bell', up: 12, air: 0.9, comp: 0, bass: 0, drum: 0 },
  calme: { ...base, speed: 300, tune: FLUTE, lead: 'flute', air: 0.55, comp: 0.25, compVoice: 'marimba', bass: 0.4, drum: 0.32, snare: [], hat: [2, 5] },
  mission: { ...base, speed: 392, tune: DANCE, lead: 'marimba', second: 'flute', secondUp: 12, air: 0.65, comp: 0.3, compVoice: 'pluck', bass: 0.65, drum: 0.7 },
  multi: { ...base, speed: 470, tune: DANCE, lead: 'brass', second: 'flute', secondUp: 12, air: 0.65, comp: 0.45, compVoice: 'marimba', bass: 0.85, drum: 1, up: 2 },
  serpent: { ...base, speed: 360, tune: [0, _, 1, _, 0, _, 4, _, 5, _, 4, _, 1, _, 0, _], chords: [[0, 'd'], [0, 'd']], lead: 'flute', air: 0.7, comp: 0, bass: 0.7, drum: 0.6, snare: [], hat: [0, 1, 2, 3, 4, 5, 6, 7] },
  final: { ...base, speed: 500, tune: DANCE, lead: 'brass', second: 'organ', secondUp: 12, air: 0.8, comp: 0.55, bass: 0.9, drum: 1, up: 5 },
};
