// Les Mille et Une Nuits : afficheur, cartes et musique (un oud pour la veillée, une cavalcade pour les contes).
import { COLS, D, M, ROWS, W, circle, dot, poly, wave } from '../../dmd.js';
import { _ } from '../../music.js';

const line = (g, pts, c, w = 1) => { g.lineWidth = w; poly(g, pts, null, c); g.lineWidth = 1; };
const dome = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - r * 0.9, y); g.bezierCurveTo(x - r * 1.35, y - r * 0.9, x - r * 0.35, y - r * 1.3, x, y - r * 1.9); g.bezierCurveTo(x + r * 0.35, y - r * 1.3, x + r * 1.35, y - r * 0.9, x + r * 0.9, y); g.fill(); };
const city = (g, c, k = 0) => { for (const [x, r, h] of [[16, 6, 8], [40, 8, 6], [66, 5, 10], [96, 9, 6], [122, 5, 10], [146, 7, 7]]) { g.fillStyle = c; g.fillRect(x - r, 32 - h + k, r * 2, h); dome(g, x, 32 - h + k, r * 0.9, c); } for (const x of [28, 82, 134]) { g.fillStyle = c; g.fillRect(x, 8 + k, 2, 30); g.fillRect(x - 1, 12 + k, 4, 2); } };
const lamp = (g, x, y, c) => { poly(g, [[x - 15, y - 3], [x - 8, y + 3], [x + 6, y + 3], [x + 14, y - 2], [x + 24, y - 6], [x + 23, y - 8], [x + 12, y - 5], [x + 4, y - 5], [x - 8, y - 5]], c); circle(g, x - 17, y - 3, 4, c); g.fillStyle = c; g.fillRect(x - 6, y + 4, 11, 1); g.fillRect(x - 2, y - 8, 3, 3); };
const horse = (g, x, y, t, c) => { const q = Math.sin(t * 10) * 4; poly(g, [[x - 14, y - 2], [x - 10, y - 5], [x + 6, y - 5], [x + 14, y - 13], [x + 21, y - 10], [x + 20, y - 7], [x + 15, y - 7], [x + 11, y + 1], [x - 10, y + 1]], c); for (const [a, s] of [[-11, 1], [-8, -1], [7, -1], [10, 1]]) line(g, [[x + a, y], [x + a + s * q, y + 5], [x + a + s * q * 1.6, y + 9]], c, 2); line(g, [[x - 14, y - 3], [x - 20, y - 5 + q / 2], [x - 22, y + 2]], c, 2); };
const stars = (g, t) => { for (let i = 0; i < 26; i++) { g.fillStyle = Math.sin(t * 2 + i * 1.9) > 0.5 ? W : D; g.fillRect((i * 47.3) % COLS, (i * 17.7) % 20, 1, 1); } };
const rug = (g, x, y, t, c) => { const p = []; for (let i = 0; i <= 12; i++) p.push([x - 24 + i * 4, y + 2 * Math.sin(i * 0.9 - t * 7)]); line(g, p, c, 3); for (const s of [0, 12]) for (let j = -1; j <= 1; j++) line(g, [p[s], [p[s][0] + (s ? 4 : -4), p[s][1] + j * 2]], M); };
export const SCENES = {
  nuit: (g, t) => { stars(g, t); dot(g, 136, 9, 6, W); dot(g, 139, 7, 5.4, '#000'); city(g, D); for (let i = 0; i < 12; i++) if (Math.sin(t + i * 2.3) > 0) { g.fillStyle = W; g.fillRect(12 + ((i * 29) % 140), 27 + (i % 2) * 2, 1, 2); } },
  lampe: (g, t) => { lamp(g, 70, 24, W); for (let i = 0; i < 14; i++) { const u = (t * 0.35 + i / 14) % 1; dot(g, 94 + 9 * Math.sin(u * 7 + t) * u, 16 - 17 * u, 1.2 + 3.2 * u, u < 0.4 ? M : D); } },
  genie: (g, t) => { const s = 1 + 0.05 * Math.sin(t * 2.4), x = 80; for (let i = 0; i < 9; i++) dot(g, x + 7 * Math.sin(i * 0.9 - t * 3) * (1 - i / 10), 31 - i * 1.6, 1 + i * 0.9, D); g.fillStyle = M; g.beginPath(); g.ellipse(x, 17, 14 * s, 7, 0, 0, 7); g.fill(); dot(g, x, 8, 5.5, W); line(g, [[x - 13, 15], [x - 25, 12 + 2 * Math.sin(t * 3)], [x - 29, 5]], M, 4); line(g, [[x + 13, 15], [x + 25, 12 - 2 * Math.sin(t * 3)], [x + 29, 5]], M, 4); g.fillStyle = '#000'; for (const m of [-1, 1]) g.fillRect(x + m * 2.4 - 1, 7, 2, 1); poly(g, [[x - 2, 12], [x + 2, 12], [x, 18]], W); for (let i = 0; i < 3; i++) dot(g, x + (i - 1) * 40, 6 + 2 * Math.sin(t * 3 + i * 2), 2.5, W); },
  caverne: (g, t) => { const r = Math.min(26, t * 13); poly(g, [[34, 32], [44, 6], [62, 1], [98, 1], [114, 8], [126, 32]], D); g.fillStyle = '#000'; g.beginPath(); g.ellipse(80, 32, 16, 25, 0, Math.PI, 0); g.fill(); for (let i = 0; i < 18; i++) { g.fillStyle = Math.sin(t * 6 + i * 2) > 0 ? W : M; g.fillRect(68 + ((i * 7) % 24), 25 + (i % 4) * 2, 2, 1); } dot(g, 80 - r, 18, 14, M); circle(g, 80 - r, 18, 9, D); for (let i = 0; i < 3; i++) { const a = -r / 14 + i * 2.09; dot(g, 80 - r + 9 * Math.cos(a), 18 + 9 * Math.sin(a), 1.6, W); } },
  tapis: (g, t) => { stars(g, t); city(g, D, 12); rug(g, 80 + 26 * Math.sin(t * 0.9), 15 + 3 * Math.sin(t * 1.7), t, W); dot(g, 80 + 26 * Math.sin(t * 0.9), 10 + 3 * Math.sin(t * 1.7), 3, W); },
  roc: (g, t) => { const f = Math.sin(t * 5), x = 80, y = 13; for (const m of [-1, 1]) { poly(g, [[x + m * 4, y], [x + m * 24, y - 6 - 5 * f], [x + m * 50, y - 2 + 7 * f], [x + m * 40, y + 4 + 4 * f], [x + m * 22, y + 4]], M); line(g, [[x + m * 4, y], [x + m * 24, y - 6 - 5 * f], [x + m * 50, y - 2 + 7 * f]], W); } g.fillStyle = W; g.beginPath(); g.ellipse(x, y + 1, 5, 8, 0, 0, 7); g.fill(); dot(g, x, y - 7, 3.2, W); poly(g, [[x - 5, y + 8], [x + 5, y + 8], [x + 8, y + 18], [x - 8, y + 18]], D); },
  mer: (g, t) => { for (let i = 0; i < 3; i++) wave(g, 24 + i * 3, 2, t * (3 + i) + i * 2, i ? D : M); const x = ((t * 22) % 210) - 24, y = 20 + 2 * Math.sin(t * 2); poly(g, [[x - 18, y], [x - 12, y + 6], [x + 12, y + 6], [x + 20, y - 2]], W); line(g, [[x, y], [x, y - 17]], W); poly(g, [[x + 1, y - 17], [x + 16, y - 3], [x + 1, y - 3]], M); poly(g, [[x - 1, y - 14], [x - 11, y - 3], [x - 1, y - 3]], D); },
  jarres: (g, t) => { for (let i = 0; i < 5; i++) { const x = 20 + i * 30, up = Math.max(0, Math.sin(t * 3 + i * 1.9)) * 7; dot(g, x, 15 - up, 3.4, W); g.fillStyle = M; g.beginPath(); g.ellipse(x, 24, 9, 8, 0, 0, 7); g.fill(); g.fillStyle = D; g.fillRect(x - 5, 15, 10, 2); g.fillStyle = W; g.fillRect(x - 6, 12 - up * 1.4, 12, 2); } },
  cheval: (g, t) => { stars(g, t); horse(g, 80, 18 + 2 * Math.sin(t * 5), t, W); for (let i = 0; i < 5; i++) { const x = COLS - ((t * 70 + i * 40) % 200); line(g, [[x, 6 + i * 5], [x + 16, 6 + i * 5]], D); } },
  ville: (g, t) => { city(g, M); const n = Math.floor(t * 2) % 7; for (let i = 0; i < 6; i++) { g.fillStyle = i < n ? W : D; g.beginPath(); g.moveTo(16 + i * 24, 32); g.lineTo(16 + i * 24, 24); g.quadraticCurveTo(20 + i * 24, 17, 24 + i * 24, 24); g.lineTo(24 + i * 24, 32); g.fill(); } },
  aube: (g, t) => { const y = Math.max(15, 34 - t * 8); for (let i = 0; i < 15; i++) { const a = Math.PI + (i * Math.PI) / 14; line(g, [[80 + 15 * Math.cos(a), y + 15 * Math.sin(a)], [80 + (26 + 5 * Math.sin(t * 4 + i)) * Math.cos(a), y + (26 + 5 * Math.sin(t * 4 + i)) * Math.sin(a)]], i % 2 ? D : M); } dot(g, 80, y, 11, W); city(g, D, 6); },
};
void ROWS;
export const attract = [['LES MILLE ET UNE NUITS', 'BAGDAD · LA MILLE ET UNIÈME'], ['LE TAPIS SE PILOTE', 'TENEZ UN BATTEUR : IL PENCHE'], ['DITES SÉ, SA, ME', 'ET LA CAVERNE S’OUVRE']];
export const cards = [
  ['LA CAVERNE', 'SÉ, SA, ME, dans cet ordre :', 'la meule roule. La caverne garde deux', 'billes ; à la troisième, les voleurs !', 'L’aube interrompt un conte : il reprendra.'],
  ['LA LAMPE', 'Trois frottements : elle s’élève.', 'Gauche : changer de vœu ; droite : vouloir.', 'En tapis, tenez un batteur pour pencher,', 'et cueillez les trois lanternes.'],
];
// Mode de ré « hijaz » : ré, mi bémol, fa dièse, sol, la, si bémol, do.
const OUD = [
  0, _, _, 1, 4, _, 5, _, 7, _, 5, 4, 5, _, _, _, 4, _, 5, 4, 1, _, 4, _, 1, _, 0, _, _, _, _, _,
  7, _, _, 8, 10, _, 8, _, 7, _, 8, 7, 5, _, _, _, 4, 5, 7, 5, 4, _, 1, _, 4, 1, 0, _, _, _, _, _,
  12, _, _, 10, 8, _, 10, _, 8, 7, _, 8, 7, _, 5, _, 8, _, 7, 5, 4, _, 5, _, 7, _, _, _, _, _, _, _,
  5, _, 4, 5, 7, _, 8, 7, 5, _, 4, 1, 4, _, _, _, 1, _, 4, 1, 0, _, -2, _, 0, _, _, _, _, _, _, _,
];
const NIGHTS = [[0, 'M'], [1, 'M'], [5, 'm'], [0, 'M'], [5, 'm'], [1, 'M'], [-2, 'm'], [0, 'M']];
const RIDE = [
  0, 1, 4, 5, 7, _, 7, 8, 7, 5, 4, 5, 4, 1, 0, _, 0, 1, 4, 5, 7, _, 10, 8, 7, 5, 4, 1, 4, _, _, _,
  7, 8, 10, 12, 10, _, 8, 7, 8, 10, 8, 7, 5, _, 4, 5, 7, _, 5, 4, 5, 4, 1, 0, 1, 4, 1, _, 0, _, _, _,
  12, _, 12, 13, 12, 10, 8, 10, 12, _, 10, 8, 7, _, _, _, 10, _, 10, 12, 10, 8, 7, 8, 10, _, 8, 7, 5, _, _, _,
  8, 7, 5, 4, 5, _, 7, _, 5, 4, 1, 4, 5, _, _, _, 4, 1, 0, 1, 4, 5, 7, 8, 7, _, 4, 1, 0, _, _, _,
];
const RACE = [[0, 'M'], [0, 'M'], [1, 'M'], [0, 'M'], [5, 'm'], [1, 'M'], [-2, 'm'], [0, 'M']];
const rest = { per: 16, bassOn: { 0: 0, 6: 7, 8: 0, 12: 7 }, compOn: [4, 10, 14], kick: [0, 6], snare: [], hat: [4, 12] };
const run = { per: 16, tune: RIDE, chords: RACE, bassOn: { 0: 0, 3: 7, 6: 12, 8: 0, 11: 7, 14: 12 }, compOn: [2, 4, 7, 10, 12, 15], kick: [0, 6, 8], snare: [4, 12, 15], hat: [0, 2, 3, 4, 6, 8, 10, 11, 12, 14] };
export const songs = {
  calme: { ...rest, speed: 330, tune: OUD, chords: NIGHTS, lead: 'pluck', second: 'flute', secondUp: 0, up: 0, air: 0.55, comp: 0.18, compVoice: 'pluck', bass: 0.4, drum: 0.18 },
  mission: { ...run, speed: 500, lead: 'pluck', second: 'reed', secondUp: 0, air: 0.55, comp: 0.26, compVoice: 'pluck', bass: 0.6, drum: 0.5 },
  multi: { ...run, speed: 600, lead: 'reed', second: 'flute', secondUp: 12, up: 2, air: 0.6, comp: 0.34, compVoice: 'pluck', bass: 0.8, drum: 0.9 },
  final: { ...run, speed: 640, lead: 'brass', second: 'reed', secondUp: 12, up: 5, air: 0.72, comp: 0.42, bass: 0.9, drum: 1 },
  ouvert: { ...rest, speed: 330, tune: OUD, chords: NIGHTS, lead: 'flute', up: 12, air: 0.85, comp: 0, bass: 0, drum: 0 },
};
