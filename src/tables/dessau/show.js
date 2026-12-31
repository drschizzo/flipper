// Point, ligne, plan : afficheur, cartes et musique (piano mécanique et clarinette, à la manière des petites pièces de 1926).
import { D, M, W, circle, dot, poly, wave } from '../../dmd.js';
import { _ } from '../../music.js';

const line = (g, pts, c, w = 1) => { g.lineWidth = w; poly(g, pts, null, c); g.lineWidth = 1; };
const spin = (pts, x, y, a) => pts.map(([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]);
const tri = (g, x, y, r, a, c, l = null) => { const p = spin([0, 1, 2].map((i) => [r * Math.sin((i * 2 * Math.PI) / 3), -r * Math.cos((i * 2 * Math.PI) / 3)]), x, y, a); c ? poly(g, p, c) : line(g, [...p, p[0]], l); };
const sq = (g, x, y, r, a, c, l = null) => { const p = spin([[-r, -r], [r, -r], [r, r], [-r, r]], x, y, a); c ? poly(g, p, c) : line(g, [...p, p[0]], l); };
const arc = (g, x, y, r, a, b, c, w = 1) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); g.lineWidth = 1; };
const board = (g, x, y, n, m, s, c) => { g.fillStyle = c; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if ((i + j) % 2) g.fillRect(x + i * s, y + j * s, s, s); };
export const SCENES = {
  formes: (g, t) => { tri(g, 34, 17, 12, 0.25 * Math.sin(t), W); sq(g, 80, 16, 9, t * 0.5, M); dot(g, 126, 16, 11, W); dot(g, 129, 14, 5, '#000'); line(g, [[4, 30], [156, 24 + 4 * Math.sin(t)]], M); arc(g, 80, 16, 15, t, t + 2, D); board(g, 52, 4, 3, 3, 3, D); },
  cercles: (g, t) => { for (let i = 0; i < 7; i++) { const x = 16 + i * 22, y = 16 + 6 * Math.sin(t * 1.4 + i * 1.3), r = 4 + ((i * 5) % 9); i % 2 ? dot(g, x, y, r, [M, W, D][i % 3]) : circle(g, x, y, r, W); if (i % 3 === 0) dot(g, x + 1, y - 1, r * 0.4, i % 2 ? '#000' : M); } },
  arc: (g, t) => { const a = 0.75 * Math.sin(t * 2.6), x = 80 + 24 * Math.sin(a), y = 1 + 24 * Math.cos(a); line(g, [[80, 1], [x, y]], M); arc(g, 80, 1, 25, Math.PI / 2 - a - 0.55, Math.PI / 2 - a + 0.55, W, 4); arc(g, 80, 1, 30, 0.5, Math.PI - 0.5, D); dot(g, 80, 2, 3, W); for (const m of [-1, 1]) dot(g, 80 + m * 46, 22, Math.sign(a) === m && Math.abs(a) > 0.55 ? 7 : 4, Math.sign(a) === m ? W : D); },
  lignes: (g, t) => { for (let i = 0; i < 6; i++) { const u = ((t * 40 + i * 34) % 210) - 25; line(g, [[u, 31], [u + 44, 1]], i % 2 ? D : M, i % 3 ? 1 : 2); } line(g, [[6, 27], [154, 6]], W, 2); line(g, [[14, 4], [150, 29]], W); dot(g, 14 + ((t * 60) % 136), 4 + ((t * 60) % 136) * 0.184, 3, W); },
  rose: (g, t) => { const r = 10 + 3 * Math.sin(t * 3), x = 80 + 44 * Math.sin(t * 0.8); for (const [k, c] of [[r + 6, D], [r, M], [r * 0.55, W]]) dot(g, x, 16, k, c); for (let i = 0; i < 5; i++) sq(g, 14 + i * 33, 6 + ((i * 11) % 20), 3, 0.3 * i + t * 0.3, null, D); },
  composition: (g, t) => { board(g, 6, 6, 6, 4, 4, M); circle(g, 60, 15, 12, W); dot(g, 63, 13, 6, M); tri(g, 100, 18, 12, t * 0.4, null, W); sq(g, 134, 13, 7, -t * 0.3, W); line(g, [[2, 31], [158, 3]], W); for (let i = 0; i < 4; i++) arc(g, 146, 34, 8 + i * 4, Math.PI, Math.PI * 1.6, D); wave(g, 28, 1.5, t * 3, D); },
  contraste: (g, t) => { const s = 3 * Math.sin(t * 9) * Math.max(0, Math.sin(t * 1.5)); poly(g, [[0, 0], [76 + s, 0], [66 + s, 32], [0, 32]], D); for (let i = 0; i < 5; i++) circle(g, 34, 16, 3 + i * 3 + ((t * 6) % 3), M); for (let i = 0; i < 9; i++) { const a = (i * Math.PI * 2) / 9 + t; line(g, [[120 + 7 * Math.cos(a), 16 + 7 * Math.sin(a)], [120 + 15 * Math.cos(a), 16 + 15 * Math.sin(a)]], W, 2); } dot(g, 120, 16, 5, W); line(g, [[82 + s, 0], [72 + s, 32]], W, 2); },
  point: (g, t) => { const u = (t * 0.7) % 1; dot(g, 80, 16, 7 + 1.5 * Math.sin(t * 4), W); for (let i = 0; i < 3; i++) circle(g, 80, 16, 10 + 40 * ((u + i / 3) % 1), (u + i / 3) % 1 < 0.5 ? M : D); },
  grille: (g, t) => { for (let i = 0; i < 13; i++) for (let j = 0; j < 4; j++) { const k = Math.abs(Math.cos(t * 2 - i * 0.3)); if ((i + j) % 2) { g.fillStyle = W; g.fillRect(22 + i * 9 + 4 * (1 - k), j * 8, 8 * k, 7); } } },
  partition: (g, t) => { for (let i = 0; i < 5; i++) line(g, [[0, 6 + i * 5], [160, 6 + i * 5]], D); for (let i = 0; i < 9; i++) { const x = 170 - ((t * 34 + i * 21) % 190), y = 6 + ((i * 7) % 9) * 2.5; [() => tri(g, x, y, 4.5, 0, W), () => sq(g, x, y, 3, 0, W), () => dot(g, x, y, 3.4, W)][i % 3](); line(g, [[x + 3, y], [x + 3, y - 9]], M); } line(g, [[34, 3], [34, 29]], M); },
};
export const attract = [['POINT, LIGNE, PLAN', 'UN TABLEAU QUI SE JOUE'], ['LE CERCLE ROULE', 'TENEZ UN BATTEUR : LA LIGNE PENCHE'], ['JAUNE, ROUGE, BLEU', 'REJOUEZ LA MÉLODIE'], ['LE FROID, LE CHAUD', 'LA PENTE CHANGE']];
export const cards = [
  ['L’ÉQUILIBRE', 'La diagonale mène au cercle.', 'Tenez un batteur : la ligne penche.', 'Passez sous la note qui brille, trois fois.', 'Tout ce qui sonne s’écrit : la grille le rejoue.'],
  ['LES COULEURS', 'Rejouez la mélodie des trois formes.', 'Frappez l’arc, puis le point : trois voix, la fugue.', 'À gauche le froid : la pente s’apaise.', 'À droite le chaud : tout compte double.'],
];
// Gamme par tons et sauts de quarte, sur un ostinato : une petite mécanique, claire, un peu narquoise.
const CALM = [
  0, _, _, _, 7, _, 4, _, 9, _, _, 7, 2, _, _, _, 5, _, _, _, 12, _, 9, _, 7, _, 4, _, 2, _, _, _,
  0, _, 2, _, 4, _, _, _, 11, _, _, 9, 7, _, _, _, 5, _, 9, _, 14, _, 12, _, 7, _, _, _, _, _, _, _,
  4, _, _, _, 8, _, 6, _, 4, _, _, 1, -1, _, _, _, 4, _, 6, _, 8, _, 11, _, 9, _, _, _, 7, _, _, _,
  5, _, _, 4, 5, _, 9, _, 7, _, _, 5, 4, _, _, _, 2, _, 5, _, 4, _, 2, _, 0, _, _, _, _, _, _, _,
];
const CHORDS = [[0, 'M'], [5, 'M'], [0, 'M'], [7, 'M'], [4, 'M'], [9, 'm'], [2, 'm'], [0, 'M']];
const MARCH = [
  0, _, 7, _, 12, _, 11, 9, 7, _, 4, _, 7, _, _, _, 5, _, 9, _, 14, _, 12, 11, 9, _, 7, _, 5, _, _, _,
  4, 4, _, 4, 5, _, 7, _, 11, 11, _, 9, 7, _, 5, _, 4, _, 7, _, 2, _, 7, _, 0, _, _, 7, 12, _, _, _,
  8, _, 11, _, 16, _, 15, 13, 11, _, 8, _, 11, _, _, _, 9, _, 13, _, 16, _, 14, 13, 11, _, 9, _, 7, _, _, _,
  5, 5, _, 7, 9, _, 12, _, 11, 11, _, 12, 14, _, 11, _, 12, _, 7, _, 4, _, 7, _, 0, _, _, _, 0, _, _, _,
];
const STEPS = [[0, 'M'], [5, 'M'], [0, 'M'], [7, 'M'], [4, 'M'], [9, 'M'], [5, 'M'], [0, 'M']];
const rest = { per: 16, bassOn: { 0: 0, 4: 7, 8: 0, 12: 7 }, compOn: [2, 6, 10, 14], kick: [0, 8], snare: [], hat: [4, 12] };
const run = { per: 16, tune: MARCH, chords: STEPS, bassOn: { 0: 0, 2: 7, 4: 0, 6: 7, 8: 0, 10: 7, 12: 0, 14: 7 }, compOn: [2, 6, 10, 14], kick: [0, 4, 8, 12], snare: [4, 12, 14], hat: [2, 6, 10, 14] };
export const songs = {
  calme: { ...rest, speed: 340, tune: CALM, chords: CHORDS, lead: 'piano', second: 'reed', secondUp: 12, up: 0, air: 0.5, comp: 0.18, compVoice: 'pluck', bass: 0.4, drum: 0.16 },
  mission: { ...run, speed: 500, lead: 'reed', second: 'piano', secondUp: 0, air: 0.52, comp: 0.28, compVoice: 'piano', bass: 0.6, drum: 0.5 },
  multi: { ...run, speed: 590, lead: 'brass', second: 'reed', secondUp: 12, up: 2, air: 0.6, comp: 0.34, compVoice: 'piano', bass: 0.8, drum: 0.9 },
  final: { ...run, speed: 640, lead: 'brass', second: 'piano', secondUp: 12, up: 5, air: 0.7, comp: 0.42, bass: 0.9, drum: 1 },
  ouvert: { ...rest, speed: 340, tune: CALM, chords: CHORDS, lead: 'piano', up: 12, air: 0.85, comp: 0, bass: 0, drum: 0 },
};
