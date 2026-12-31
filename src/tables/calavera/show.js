// La Fête des morts : afficheur, cartes et musique de secours.
import { COLS, D, M, ROWS, W, circle, dot, poly, wave } from '../../dmd.js';
import { _ } from '../../music.js';

const line = (g, pts, c, w = 1) => { g.lineWidth = w; poly(g, pts, null, c); g.lineWidth = 1; };
const skull = (g, x, y, s, open = 0, c = W, t = 0) => {
  g.fillStyle = c; g.beginPath(); g.ellipse(x, y - 2 * s, 9 * s, 8 * s, 0, 0, 7); g.fill(); g.fillRect(x - 5 * s, y + 3 * s, 10 * s, 4 * s);
  g.fillRect(x - 5 * s, y + 8 * s + open, 10 * s, 3 * s);
  g.fillStyle = '#000'; for (const m of [-1, 1]) { g.beginPath(); g.arc(x + m * 4 * s, y - 1 * s, 2.9 * s, 0, 7); g.fill(); }
  poly(g, [[x, y + 1.4 * s], [x - 1.3 * s, y + 3.6 * s], [x + 1.3 * s, y + 3.6 * s]], '#000');
  for (let i = -2; i <= 2; i++) { g.fillRect(x + i * 2 * s - 0.4, y + 4 * s, 0.9, 3 * s); g.fillRect(x + i * 2 * s - 0.4, y + 8 * s + open, 0.9, 3 * s); }
  for (const m of [-1, 1]) for (let i = 0; i < 5; i++) { const a = t * 2 * m + (i * Math.PI * 2) / 5; dot(g, x + m * 4 * s + 1.6 * s * Math.cos(a), y - s + 1.6 * s * Math.sin(a), 0.75 * s, c); }
};
const candle = (g, x, y, h, t, c = M) => { g.fillStyle = c; g.fillRect(x - 1, y - h, 3, h); const f = Math.sin(t * 9 + x) * 0.8; poly(g, [[x - 1, y - h - 1], [x + 0.5 + f, y - h - 5], [x + 2, y - h - 1]], W); };
const flower = (g, x, y, r, c, t = 0) => { for (let i = 0; i < 8; i++) { const a = t + (i * Math.PI) / 4; dot(g, x + r * 0.6 * Math.cos(a), y + r * 0.6 * Math.sin(a), r * 0.42, c); } dot(g, x, y, r * 0.3, W); };
const bones = (g, x, y, t, hat = true, c = W) => {
  const b = Math.sin(t * 6) * 1.5; y += Math.abs(b) * 0.5;
  dot(g, x, y - 9, 3.4, c); g.fillStyle = '#000'; g.fillRect(x - 2, y - 10, 1.4, 1.6); g.fillRect(x + 0.8, y - 10, 1.4, 1.6);
  if (hat) { g.fillStyle = M; g.fillRect(x - 6, y - 13, 12, 1.6); g.fillRect(x - 3, y - 16, 6, 3); }
  line(g, [[x, y - 5], [x, y + 2]], c); for (let i = 0; i < 3; i++) line(g, [[x - 2.5, y - 4 + i * 2], [x + 2.5, y - 4 + i * 2]], c);
  line(g, [[x, y + 2], [x - 3 - b, y + 6], [x - 2, y + 11]], c); line(g, [[x, y + 2], [x + 3 - b, y + 6], [x + 3, y + 11]], c);
  line(g, [[x - 2, y - 4], [x - 6, y - 1 - b], [x - 3, y + 1]], c); line(g, [[x + 2, y - 4], [x + 6, y - 2 + b], [x + 4, y + 1]], c);
};
const flags = (g, t, y = 1) => { line(g, [[0, y], [COLS, y]], D); for (let i = 0; i < 9; i++) { const x = 4 + i * 18, s = Math.sin(t * 3 + i); poly(g, [[x, y], [x + 13, y], [x + 13 + s, y + 8], [x + 10 + s, y + 10], [x + 6.5 + s, y + 8], [x + 3 + s, y + 10], [x + s, y + 8]], i % 2 ? M : D); g.fillStyle = '#000'; g.fillRect(x + 3 + s * 0.5, y + 3, 2, 2); g.fillRect(x + 8 + s * 0.5, y + 3, 2, 2); } };
const wheel = (g, x, y, r, t) => { for (let i = 0; i < 6; i++) { const a = t * 5 + (i * Math.PI) / 3; line(g, [[x, y], [x + r * Math.cos(a), y + r * Math.sin(a)]], M); for (let j = 0; j < 5; j++) dot(g, x + (r + j * 1.7) * Math.cos(a - j * 0.22), y + (r + j * 1.7) * Math.sin(a - j * 0.22), 1.1 - j * 0.16, j < 2 ? W : M); } circle(g, x, y, r * 0.6, D); };
export const SCENES = {
  crane: (g, t) => { skull(g, 80, 11, 1, 3 * Math.abs(Math.sin(t * 5)), W, t); for (let i = 0; i < 6; i++) candle(g, 14 + (i % 3) * 14 + (i > 2 ? 90 : 0), 31, 8 + (i % 3) * 4, t); },
  autel: (g, t) => { for (let i = 0; i < 3; i++) { g.fillStyle = i % 2 ? D : M; g.fillRect(48 + i * 10, 24 - i * 8, 64 - i * 20, 8); g.fillStyle = '#000'; for (let j = 0; j < 8 - i * 2; j++) g.fillRect(51 + i * 10 + j * 8, 27 - i * 8, 3, 2); } for (const [x, y] of [[52, 24], [106, 24], [62, 16], [96, 16]]) candle(g, x, y, 6, t); skull(g, 79, 3, 0.5, 0, W, t); flower(g, 30, 20, 8, M, t * 0.4); flower(g, 130, 20, 8, M, -t * 0.4); },
  orchestre: (g, t) => { for (let i = 0; i < 4; i++) bones(g, 26 + i * 36, 19, t + i * 0.7); g.fillStyle = M; g.beginPath(); g.ellipse(29, 20, 5, 3.4, 0.4, 0, 7); g.fill(); line(g, [[33, 18], [40, 14]], M, 2); line(g, [[66, 13], [76, 10]], W, 2); poly(g, [[76, 7], [80, 5], [80, 15], [76, 13]], W); g.beginPath(); g.ellipse(103, 23, 5, 7, 0, 0, 7); g.fillStyle = M; g.fill(); line(g, [[103, 16], [103, 5]], M, 2); g.fillStyle = M; g.fillRect(130, 20, 11, 8); g.fillStyle = W; g.fillRect(130, 19, 11, 2); },
  petales: (g, t) => { for (let i = 0; i < 40; i++) { const u = (t * 0.25 + i / 40) % 1, x = 160 * u, y = 16 + 9 * Math.sin(u * 7 + i * 0.02); g.fillStyle = [D, M, W][i % 3]; g.beginPath(); g.ellipse(x, y + ((i * 7) % 9) - 4, 3, 1.6, t * 2 + i, 0, 7); g.fill(); } flower(g, 146, 16, 12, M, t); },
  tambours: (g, t) => { for (let i = 0; i < 3; i++) { const h = Math.max(0, Math.sin(t * 8 + i * 2)), x = 40 + i * 40; g.fillStyle = D; g.fillRect(x - 14, 14, 28, 15); g.fillStyle = W; g.beginPath(); g.ellipse(x, 14, 14, 4 - h, 0, 0, 7); g.fill(); for (let j = 0; j < 5; j++) line(g, [[x - 14 + j * 6, 16], [x - 11 + j * 6, 28], [x - 8 + j * 6, 16]], M); line(g, [[x - 10, 2 + 6 * h], [x - 2, 11 * h + 1]], W, 2); if (h > 0.9) circle(g, x, 13, 17, M); } },
  bougies: (g, t) => { for (let i = 0; i < 15; i++) candle(g, 6 + i * 10.6, 31, 9 + 9 * Math.abs(Math.sin(i * 2.1)), t + i, i % 2 ? M : D); },
  papel: (g, t) => { flags(g, t); flags(g, t + 1, 14); for (let i = 0; i < 5; i++) bones(g, 16 + i * 32, 22, t + i, i % 2 === 0, i % 2 ? M : W); },
  castillo: (g, t) => { line(g, [[80, 31], [80, 1]], D, 2); for (const s of [-1, 1]) line(g, [[80 + s * 7, 31], [80 + s * 3, 2]], D); wheel(g, 80, 22, 7, t); wheel(g, 80, 8, 5, -t * 1.3); for (let i = 0; i < 16; i++) { const u = (t * 0.9 + i / 16) % 1, s = i % 2 ? 1 : -1; dot(g, 80 + s * (14 + 55 * u), 14 - 12 * Math.sin(u * 3) + 14 * u * u, 1.2 * (1 - u) + 0.3, u < 0.5 ? W : M); } },
  monarques: (g, t) => { for (let i = 0; i < 9; i++) { const x = ((i * 23 + t * (16 + i)) % 176) - 8, y = 16 + 10 * Math.sin(t * 1.3 + i * 2), f = Math.abs(Math.sin(t * 9 + i)); for (const m of [-1, 1]) { poly(g, [[x, y], [x + m * 7 * f, y - 5], [x + m * 8 * f, y - 1], [x + m * 2 * f, y + 1]], i % 2 ? M : W); poly(g, [[x, y + 1], [x + m * 5 * f, y + 1], [x + m * 4 * f, y + 5]], M); } } },
  pain: (g, t) => { g.fillStyle = M; g.beginPath(); g.ellipse(80, 27, 26, 15, 0, Math.PI, 0); g.fill(); for (const s of [-1, 1]) line(g, [[80 - s * 17, 24], [80, 14], [80 + s * 17, 24]], W, 3); dot(g, 80, 12, 4, W); for (let i = 0; i < 30; i++) { const u = (t * 0.6 + i / 30) % 1; g.fillStyle = W; g.fillRect(58 + ((i * 17) % 44), u * 24, 1, 1); } for (let i = 0; i < 3; i++) wave(g, 3 + i, 1, t * 2 + i, D); },
  valse: (g, t) => { const x = 80 + 40 * Math.sin(t * 0.8), c = Math.cos(t * 3); poly(g, [[x - 3, 13], [x + 3, 13], [x + 16 + 3 * c, 30], [x - 16 + 3 * c, 30]], M); for (let i = 0; i < 6; i++) line(g, [[x, 14], [x - 15 + i * 6 + 3 * c, 30]], '#000'); skull(g, x, 7, 0.45, 0, W, t); g.fillStyle = W; g.beginPath(); g.ellipse(x, 2, 15, 2.6, 0.12 * c, 0, 7); g.fill(); flower(g, x + 8 * c, 1, 4, M, t); const b = t * 3; dot(g, x + 25 * Math.cos(b), 19 + 6 * Math.sin(b), 3, W); line(g, [[x + 4 * Math.sign(Math.cos(b)), 15], [x + 22 * Math.cos(b), 17 + 6 * Math.sin(b)]], W); },
  ancetres: (g, t) => { for (let i = 0; i < 3; i++) { const x = 32 + i * 48; g.strokeStyle = W; g.strokeRect(x - 13, 3, 26, 26); g.strokeStyle = D; g.strokeRect(x - 11, 5, 22, 22); dot(g, x, 14, 5, M); poly(g, [[x - 8, 27], [x - 5, 20], [x + 5, 20], [x + 8, 27]], M); g.fillStyle = '#000'; g.fillRect(x - 3, 12, 1.6, 2); g.fillRect(x + 1.6, 12, 1.6, 2); const s = Math.max(0, Math.sin(t * 2.5 - i)); g.fillRect(x - 2, 16, 4, 1 + s); if (i === 1) { g.fillStyle = W; g.fillRect(x - 8, 8, 16, 1.6); g.fillRect(x - 4, 5, 8, 3); } } },
  feux: (g, t) => { for (let j = 0; j < 4; j++) { const u = (t * 0.8 + j * 0.27) % 1, x = 22 + j * 38, y = 11 + (j % 2) * 4; for (let i = 0; i < 14; i++) { const a = (i * Math.PI) / 7; dot(g, x + 16 * u * Math.cos(a), y + 13 * u * Math.sin(a) + 4 * u * u, 1.1, u < 0.5 ? W : u < 0.8 ? M : D); } } for (let i = 0; i < 5; i++) bones(g, 16 + i * 32, 24, t + i, i % 2 === 0, M); void ROWS; },
};
export const attract = [['LA FÊTE DES MORTS', 'OAXACA · 2 NOVEMBRE 1910'], ['GARNISSEZ L’AUTEL', 'LE CRÂNE GARDE LES BILLES'], ['LA CATRINA VOUS INVITE', 'UN BATTEUR LÂCHE SA MAIN']];
export const cards = [
  ['LE GRAND CRÂNE', 'Quatre offrandes ouvrent sa mâchoire.', 'Il garde deux billes derrière ses yeux ;', 'à la troisième, c’est la veillée !', 'Quand il mâche, battez : ça compte.'],
  ['LA CATRINA', 'Trois musiciens frappés l’invitent.', 'Touchez-la : elle prend votre bille', 'par la main. Un batteur la lâche', 'vers le cavalier qu’elle attend.'],
];
// Valse en ré mineur, douze cases par mesure ; puis son, en six-huit.
const VALSE = [
  0, _, _, 3, _, _, 7, _, _, _, _, _, 8, _, _, 7, _, _, 5, _, _, _, _, _, 5, _, _, 8, _, _, 11, _, _, _, _, _, 12, _, _, 11, _, _, 7, _, _, _, _, _,
  12, _, _, 10, _, _, 8, _, _, 7, _, _, 8, _, _, 7, _, _, 5, _, _, 3, _, _, 2, _, _, 5, _, _, 3, _, 2, 0, _, _, _, _, _, _, _, _,
];
while (VALSE.length % 12) VALSE.push(_);
const SOIR = [[0, 'm'], [5, 'm'], [-5, 'M'], [0, 'm'], [-4, 'M'], [5, 'm'], [-5, 'M'], [0, 'm']];
const SON = [
  7, _, 7, 8, _, 7, 5, _, 3, 2, _, _, 5, _, 5, 7, _, 5, 3, _, 2, 0, _, _, 0, _, 3, 7, _, 12, 11, _, 8, 7, _, _, 8, 7, 5, 7, 5, 3, 2, _, 11, 12, _, _,
];
const FETE = [[0, 'm'], [-5, 'M'], [5, 'm'], [-5, 'M']];
const waltz = { per: 12, bassOn: { 0: 0, 6: 7 }, compOn: [2, 4, 8, 10], kick: [0], snare: [], hat: [] };
const son = { per: 12, tune: SON, chords: FETE, bassOn: { 0: 0, 4: 7, 8: 12 }, compOn: [2, 3, 6, 8, 11], kick: [0, 6], snare: [3, 9], hat: [0, 2, 4, 6, 8, 10] };
export const songs = {
  calme: { ...waltz, speed: 300, tune: VALSE, chords: SOIR, lead: 'pluck', second: 'reed', secondUp: 0, up: 2, air: 0.55, comp: 0.26, compVoice: 'pluck', bass: 0.42, drum: 0.1 },
  mission: { ...son, speed: 520, lead: 'brass', second: 'pluck', secondUp: 12, up: 2, air: 0.56, comp: 0.34, compVoice: 'pluck', bass: 0.6, drum: 0.45 },
  multi: { ...son, speed: 620, lead: 'brass', second: 'flute', secondUp: 12, up: 4, air: 0.62, comp: 0.42, compVoice: 'pluck', bass: 0.8, drum: 0.85 },
  final: { ...son, speed: 680, lead: 'brass', second: 'bell', secondUp: 12, up: 7, air: 0.72, comp: 0.5, compVoice: 'pluck', bass: 0.9, drum: 1 },
  ouvert: { ...waltz, speed: 300, tune: VALSE, chords: SOIR, lead: 'bell', up: 12, air: 0.9, comp: 0, bass: 0, drum: 0 },
};
