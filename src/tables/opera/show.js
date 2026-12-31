// Le Fantôme de l'Opéra : afficheur, cartes et musique (la fugue en ré mineur de Bach, le galop d'Offenbach, le Dies iræ).
import { COLS, D, M, ROWS, W, circle, dot, poly, wave } from '../../dmd.js';
import { _ } from '../../music.js';

const box = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const mask = (g, x, y, s, c = W) => { dot(g, x, y - 1 * s, 6 * s, c); poly(g, [[x - 5.4 * s, y], [x + 5.4 * s, y], [x + 2.4 * s, y + 8 * s], [x - 2.4 * s, y + 8 * s]], c); for (const m of [-1, 1]) dot(g, x + m * 2.4 * s, y - 0.5 * s, 1.5 * s, '#000'); };
const skull = (g, x, y, s) => { mask(g, x, y, s); for (let i = -1; i <= 1; i++) box(g, x + i * 1.7 * s - 0.4, y + 5 * s, 1, 3 * s, '#000'); };
const erik = (g, x, y, s) => { poly(g, [[x - 3 * s, y + 8 * s], [x - 13 * s, y + 24 * s], [x + 13 * s, y + 24 * s], [x + 3 * s, y + 8 * s]], D); skull(g, x, y + 2 * s, s * 0.85); box(g, x - 9 * s, y - 5 * s, 18 * s, 1.6 * s, M); box(g, x - 4.6 * s, y - 13 * s, 9.2 * s, 8 * s, M); };
const drapes = (g, u) => { for (const s of [0, 1]) for (let i = 0; i < 10; i++) { const w = 8 * (1 - 0.72 * u), x = s ? COLS - (i + 1) * w : i * w; box(g, x, 0, w - 1, ROWS, i % 2 ? M : D); } };
const boat = (g, x, y) => { poly(g, [[x - 16, y - 3], [x + 16, y - 5], [x + 9, y + 3], [x - 10, y + 3]], W); g.strokeStyle = M; g.beginPath(); g.moveTo(x - 8, y - 17); g.lineTo(x - 15, y + 7); g.stroke(); poly(g, [[x - 10, y - 3], [x - 6, y - 14], [x - 2, y - 3]], M); dot(g, x - 6, y - 15, 2, W); dot(g, x + 14, y - 8, 1.6, W); };

export const SCENES = {
  lustre: (g, t) => {
    const fall = Math.max(0, t - 0.9), y = Math.min(21, 8 + 34 * fall * fall), x = 80 + (y < 21 ? 5 * Math.sin(t * 3) : 0);
    g.strokeStyle = M; g.beginPath(); g.moveTo(80, -2); g.lineTo(x, Math.min(y - 7, 8)); g.stroke();
    poly(g, [[x - 3, y - 7], [x + 3, y - 7], [x + 20, y], [x - 20, y]], D);
    box(g, x - 20, y, 40, 2, W);
    for (let i = -4; i <= 4; i++) { box(g, x + i * 4.8 - 0.5, y - 4, 1, 4, W); poly(g, [[x + i * 4.8 - 1.4, y + 3], [x + i * 4.8 + 1.4, y + 3], [x + i * 4.8, y + 8 - Math.abs(i) * 0.8]], i % 2 ? W : M); }
    if (y >= 21) for (let i = 0; i < 26; i++) { const a = i * 2.4, r = ((fall - 0.6) * 60 + i * 5) % 80; dot(g, x + r * Math.cos(a), 24 - Math.abs(r * 0.3 * Math.sin(a)), 1, i % 2 ? W : M); }
  },
  rideau: (g, t) => { const u = Math.min(1, Math.max(0, (t - 0.5) / 1.1)); poly(g, [[60, 32], [72, 0], [88, 0], [100, 32]], D); mask(g, 80, 14, 1.2 * u); drapes(g, u); for (let i = 0; i < 9; i++) dot(g, 16 + i * 16, 31, 1.6, W); },
  loge: (g, t) => { box(g, 52, 2, 56, 22, D); box(g, 55, 5, 50, 19, '#000'); box(g, 48, 24, 64, 7, M); g.fillStyle = '#000'; g.font = 'bold 8px serif'; g.fillText('N° 5', 70, 30.5); const b = Math.floor(t * 1.5) % 4; if (b !== 3) for (const s of [-3, 3]) dot(g, 80 + s, 13, 1.4, W); for (const x of [44, 114]) { dot(g, x, 8, 3 + 0.5 * Math.sin(t * 9 + x), W); box(g, x - 0.5, 11, 1, 12, M); } },
  bal: (g, t) => { for (let i = 0; i < 5; i++) { const a = t * 1.3 + i * 1.2566, x = 80 + 58 * Math.cos(a), z = Math.sin(a); mask(g, x, 13 + 4 * z, 0.85 + 0.3 * z, z > 0 ? W : M); if (i % 2) for (const s of [-1, 0, 1]) poly(g, [[x + s * 3 - 1, 7 + 4 * z], [x + s * 6, -2 + 4 * z], [x + s * 3 + 1, 7 + 4 * z]], M); } },
  orgue: (g, t) => { const k = Math.floor(t * 4) % 5; for (let i = -7; i <= 7; i++) { const h = 26 - Math.abs(i) * 1.7 + (i % 2) * 2, on = (i + 10) % 5 === k; box(g, 77 + i * 9, 32 - h, 6, h, on ? W : D); box(g, 78.5 + i * 9, 27, 3, 2, '#000'); if (on) circle(g, 80 + i * 9, 32 - h - 2, 2 + ((t * 20) % 5), M); } },
  lac: (g, t) => { for (let i = 0; i < 5; i++) wave(g, 23 + i * 2.3, 1.1, t * 2 + i, i % 2 ? M : D); boat(g, 20 + ((t * 26) % 150), 21 + Math.sin(t * 3)); for (let i = 0; i < 7; i++) { box(g, 12 + i * 23, 5, 2, 6, M); dot(g, 13 + i * 23, 3 + 0.6 * Math.sin(t * 11 + i), 1.3, W); } },
  miroirs: (g, t) => { for (let i = 0; i < 6; i++) { const u = ((i + t * 0.7) % 6) / 6, w = 150 * u * u + 6, h = 34 * u * u + 3; g.strokeStyle = u > 0.6 ? W : u > 0.3 ? M : D; g.strokeRect(80 - w / 2, 16 - h / 2, w, h); } for (const s of [-1, 1]) for (let i = 1; i < 4; i++) erik(g, 80 + s * i * 24, 10, 0.75 / i); },
  trappe: (g, t) => { const o = Math.min(1, t * 1.4); poly(g, [[48, 18], [112, 18], [126, 31], [34, 31]], D); poly(g, [[56, 20], [104, 20], [112, 29], [48, 29]], '#000'); for (const s of [-1, 1]) poly(g, [[80 + s * 24, 20], [80 + s * 32, 29], [80 + s * (32 + 12 * o), 29 - 20 * o], [80 + s * (24 + 10 * o), 20 - 17 * o]], M); for (let i = 0; i < 4; i++) dot(g, 80 + Math.sin(i * 9) * 14, ((t * 34 + i * 9) % 30), 1.6, W); },
  erik: (g, t) => { for (let i = 0; i < 14; i++) { const a = i * 0.45 + t * 0.2; g.strokeStyle = D; g.beginPath(); g.moveTo(80, 14); g.lineTo(80 + 120 * Math.cos(a), 14 + 120 * Math.sin(a)); g.stroke(); } erik(g, 80, 14 - 1.5 * Math.min(1, t), 1.05); for (const s of [-1, 1]) dot(g, 80 + s * 2.2, 14, 0.9 + 0.4 * Math.sin(t * 8), W); },
};
export const attract = [['LE FANTÔME DE L’OPÉRA', 'PALAIS GARNIER, 1881'], ['LA LOGE N° 5 EST RÉSERVÉE', 'NE REGARDEZ PAS LE LUSTRE']];
export const cards = [
  ['LE LUSTRE', 'Le grand escalier y monte la bille.', 'À la troisième, il tombe', 'et rend tout le monde à la salle !', 'L’orgue, joué juste, le raccroche.'],
  ['LA SCÈNE', 'Trois coups lèvent le rideau.', 'La scène donne les missions.', 'Quatre traversées du lac : le bal.', 'Six missions : Don Juan triomphant !'],
];

// Bach : le sujet de la fugue en ré mineur, une case par double croche.
const FUGUE = [
  _, 7, 5, 7, 3, 7, 2, 7, 0, 7, -1, 7, 0, 7, 2, 7, 3, 7, -5, 7, -3, 7, -1, 7, 0, 7, -1, 7, 0, 7, 2, 7,
  3, _, 12, 10, 8, 10, 7, 10, 5, 10, 3, 10, 5, 10, 7, 10, 8, 10, 7, 8, 5, 8, 3, 8, 2, 3, 5, 2, -1, 2, 0, _,
];
const FC = [[0, 'm'], [0, 'm'], [-5, 'M'], [0, 'm'], [0, 'm'], [3, 'M'], [5, 'm'], [-5, 'M']];
// Dies iræ, à la marche.
const DIES = [
  3, _, 2, _, 3, _, 0, _, 2, _, -2, _, 0, _, 0, _, 3, _, 3, _, 5, _, 3, _, 2, _, 0, _, -2, _, 2, _,
  3, _, 2, _, 0, _, 0, _, 7, _, 7, 8, 7, _, 5, _, 3, _, 5, 3, 2, _, -1, _, 0, _, _, 7, 0, _, _, _,
];
const DC = [[0, 'm'], [-2, 'M'], [3, 'M'], [-5, 'M'], [0, 'm'], [0, 'm'], [-5, 'M'], [0, 'm']];
// Offenbach : le galop d'Orphée aux Enfers.
const GALOP = [
  0, _, _, _, 2, 5, 4, 2, 7, _, 7, _, 7, 9, 4, 5, 2, _, 2, _, 2, 5, 4, 2, 0, 12, 11, 9, 7, 5, 4, 2,
  0, _, _, _, 2, 5, 4, 2, 7, _, 7, _, 7, 9, 4, 5, 2, _, 2, _, 2, 5, 4, 2, 0, 7, 2, 4, 0, _, _, _,
];
const GC = [[0, 'M'], [0, 'M'], [-5, 'M'], [0, 'M'], [0, 'M'], [0, 'M'], [-5, 'M'], [0, 'M']];
const beat = { per: 8, bassOn: { 0: 0, 4: 7 }, compOn: [2, 6], kick: [0, 4], snare: [2, 6], hat: [0, 1, 2, 3, 4, 5, 6, 7] };
export const songs = {
  ouvert: { ...beat, speed: 360, tune: FUGUE, chords: FC, lead: 'bell', up: 12, air: 0.8, comp: 0, bass: 0, drum: 0 },
  calme: { ...beat, speed: 330, tune: FUGUE, chords: FC, lead: 'organ', air: 0.42, compVoice: 'reed', comp: 0.14, compOn: [0], bass: 0.5, bassOn: { 0: 0 }, drum: 0 },
  mission: { ...beat, speed: 430, tune: DIES, chords: DC, lead: 'pluck', second: 'reed', secondUp: 12, air: 0.6, comp: 0.3, bass: 0.7, drum: 0.5 },
  multi: { ...beat, speed: 600, tune: GALOP, chords: GC, lead: 'brass', second: 'flute', secondUp: 12, air: 0.65, comp: 0.45, bass: 0.8, drum: 0.95 },
  final: { ...beat, speed: 520, tune: DIES, chords: DC, lead: 'organ', second: 'brass', secondUp: 12, air: 0.85, comp: 0.5, bass: 0.95, drum: 1, up: 3 },
};
