// Le Terrier du lapin : afficheur, cartes et musique (une valse de salon victorien, clochettes et flûte).
import { COLS, D, M, ROWS, W, circle, dot, poly } from '../../dmd.js';
import { _ } from '../../music.js';

const line = (g, c, pts, w = 1) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.lineWidth = 1; };
const rabbit = (g, x, y, c, t = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, 6, 4.5, 0.2, 0, 7); g.fill(); dot(g, x + 7, y - 5, 3.4, c); line(g, c, [[x + 6, y - 8], [x + 2, y - 15 + Math.sin(t * 14)]], 2.4); line(g, c, [[x + 8, y - 8], [x + 7, y - 16 + Math.sin(t * 14 + 1)]], 2.4); const k = 4 * Math.sin(t * 16); line(g, c, [[x - 3, y + 3], [x - 5 + k, y + 9]], 2); line(g, c, [[x + 3, y + 3], [x + 5 - k, y + 9]], 2); };
const cup = (g, x, y, c, tilt = 0) => { g.save(); g.translate(x, y); g.rotate(tilt); poly(g, [[-9, -5], [9, -5], [6, 5], [-6, 5]], c); g.strokeStyle = c; g.beginPath(); g.arc(10, -1, 3.4, -1.4, 1.6); g.stroke(); g.fillRect(-10, 6, 20, 1); g.restore(); };
const heart = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 1.5, y - r * 0.3, x - r * 0.7, y - r * 1.4, x, y - r * 0.4); g.bezierCurveTo(x + r * 0.7, y - r * 1.4, x + r * 1.5, y - r * 0.3, x, y + r); g.fill(); };
export const SCENES = {
  // Il ne reste que le sourire.
  chat: (g, t) => {
    const u = (t * 0.4) % 1.6, k = u < 0.9 ? 1 : 0;
    if (k) { g.globalAlpha = 1; circle(g, 80, 14, 17, u < 0.6 ? M : D); poly(g, [[64, 6], [62, -4], [73, -1]], u < 0.6 ? M : D); poly(g, [[96, 6], [98, -4], [87, -1]], u < 0.6 ? M : D); for (let i = 0; i < 4; i++) line(g, D, [[66 - i * 9, 26 - i], [60 - i * 9, 32]], 3); }
    for (const x of [72, 88]) { dot(g, x, 9, 3, W); g.fillStyle = '#000'; g.fillRect(x - 0.6 + Math.sin(t * 1.5), 6.5, 1.4, 5); }
    g.strokeStyle = W; g.lineWidth = 5; g.beginPath(); g.arc(80, 10, 15, 0.45, 2.69); g.stroke(); g.lineWidth = 1; g.strokeStyle = '#000'; for (let i = 1; i < 10; i++) { const a = 0.45 + i * 0.224; g.beginPath(); g.moveTo(80 + 12 * Math.cos(a), 10 + 12 * Math.sin(a)); g.lineTo(80 + 18 * Math.cos(a), 10 + 18 * Math.sin(a)); g.stroke(); }
  },
  // La chute : des cadres qui montent, un lapin qui file.
  lapin: (g, t) => { for (let i = 0; i < 7; i++) { const u = (t * 0.55 + i / 7) % 1, r = 4 + 74 * u * u; g.strokeStyle = u > 0.6 ? D : M; g.beginPath(); g.ellipse(80, 16, r * 1.5, r * 0.62, 0.1 * Math.sin(t + i), 0, 7); g.stroke(); } rabbit(g, ((t * 52) % 220) - 30, 20, W, t); },
  the: (g, t) => { for (let i = 0; i < 3; i++) { const a = t * 1.7 + i * 2.094, s = 0.7 + 0.3 * Math.sin(a); cup(g, 80 + 52 * Math.cos(a), 18 + 6 * Math.sin(a), s > 0.75 ? W : s > 0.55 ? M : D, 0.25 * Math.sin(t * 3 + i)); } g.fillStyle = D; for (let i = 0; i < 5; i++) g.fillRect(76 + i * 2 + 2 * Math.sin(t * 4 + i), 2 + ((t * 9 + i * 5) % 9), 1, 3); },
  roses: (g, t) => { for (let i = 0; i < 7; i++) { const x = 14 + i * 22, red = (t * 1.6) % 8 > i; circle(g, x, 13, 6, red ? W : D); if (red) dot(g, x, 13, 5, M); circle(g, x, 13, 3, red ? W : D); line(g, D, [[x, 19], [x, 32]]); } const x = 14 + ((t * 1.6) % 8) * 22; line(g, W, [[x, 12], [x + 10, 26]], 2); dot(g, x, 11, 2.4, W); },
  cartes: (g, t) => { for (let i = 0; i < 9; i++) { const x = ((t * 24 + i * 22) % 200) - 18, down = Math.floor(t * 2) % 9 === i, h = down ? 5 : 20; g.fillStyle = down ? D : M; g.fillRect(x, 27 - h, 14, h); if (!down) { g.fillStyle = '#000'; g.fillRect(x + 1, 28 - h, 12, h - 2); heart(g, x + 7, 17, 4, W); dot(g, x + 7, 3.5, 2.4, M); } } g.fillStyle = D; g.fillRect(0, 28, COLS, 1); },
  croquet: (g, t) => { g.fillStyle = D; g.fillRect(0, 29, COLS, 1); for (const x of [40, 84, 128]) { g.strokeStyle = M; g.beginPath(); g.arc(x, 24, 7, Math.PI, 0); g.stroke(); line(g, M, [[x - 7, 24], [x - 7, 29]]); line(g, M, [[x + 7, 24], [x + 7, 29]]); } const u = (t * 0.6) % 1, x = 10 + 150 * u; dot(g, x, 25, 3.5, W); for (let i = 0; i < 6; i++) { const a = t * 14 + i; line(g, W, [[x, 25], [x + 5.5 * Math.cos(a), 25 + 5.5 * Math.sin(a)]]); } const s = u < 0.12 ? 0.8 : -0.2; line(g, M, [[4, 2], [6 + 9 * s, 20], [12 + 9 * s, 24]], 2); },
  potion: (g, t) => { const k = 0.6 + 0.9 * (0.5 + 0.5 * Math.sin(t * 1.6)); g.fillStyle = M; g.fillRect(28, 8, 6, 5); poly(g, [[25, 13], [37, 13], [39, 30], [23, 30]], D, W); g.fillStyle = M; g.fillRect(24, 30 - 12 * (1.6 - k), 14, 12 * (1.6 - k)); g.save(); g.translate(96, 31); g.scale(k, k); dot(g, 0, -17, 3.4, W); poly(g, [[-3, -14], [3, -14], [8, -4], [-8, -4]], W); g.fillStyle = W; g.fillRect(-3, -4, 2, 4); g.fillRect(1, -4, 2, 4); g.restore(); for (let i = 0; i < 6; i++) circle(g, 30 + 5 * Math.sin(i * 3), 24 - ((t * 10 + i * 4) % 24), 1, W); },
  montre: (g, t) => { circle(g, 80, 16, 15, M); g.fillStyle = M; g.fillRect(78, -1, 4, 3); for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; dot(g, 80 + 12 * Math.cos(a), 16 + 12 * Math.sin(a), i % 3 ? 0.7 : 1.3, M); } const a = -1.57 - t * 5; line(g, W, [[80, 16], [80 + 10 * Math.cos(a), 16 + 10 * Math.sin(a)]], 2); line(g, W, [[80, 16], [80, 24]], 2); for (const s of [-1, 1]) rabbit(g, 80 + s * 46, 20 - 4 * Math.abs(Math.sin(t * 6 + s)), D, t); },
  fumee: (g, t) => { for (let i = 0; i < 9; i++) dot(g, 30 + i * 6, 25 - (i > 5 ? (i - 5) * 4 : 0) + Math.sin(t * 3 - i), 4, i % 2 ? M : D); dot(g, 82, 8, 5, W); for (let i = 0; i < 4; i++) { const u = (t * 0.3 + i / 4) % 1; circle(g, 90 + 66 * u, 9 - 3 * Math.sin(u * 5), 2 + 9 * u, u > 0.6 ? D : W); } },
  reine: (g, t) => { const s = Math.sin(t * 16) > 0 ? 1 : 0; dot(g, 80, 17, 9, M); poly(g, [[70, 9], [69, -1], [75, 5], [80, -2], [85, 5], [91, -1], [90, 9]], W); g.fillStyle = '#000'; g.fillRect(75, 13, 3, 2); g.fillRect(83, 13, 3, 2); g.beginPath(); g.ellipse(80, 21, 3.4, 1 + 2.4 * s, 0, 0, 7); g.fill(); line(g, W, [[90, 24], [104, 18 - 4 * s], [116, 18 - 5 * s]], 2); for (let i = 0; i < 4; i++) { const u = (t * 0.7 + i / 4) % 1; heart(g, 60 - 56 * u, 16 + 6 * Math.sin(i * 2 + t), 2 + 4 * u, u > 0.5 ? D : W); } },
};
export const attract = [['LE TERRIER DU LAPIN', 'UN APRÈS-MIDI D’OR · 1865'], ['TROIS BILLES À LA TABLE À THÉ', 'ET LES TASSES DÉBORDENT']];
export const cards = [
  ['LA TABLE À THÉ', 'Le miroir met un couvert, puis la', 'théière sert votre bille : la tasse la garde.', 'Trois à table, tout se renverse !', 'Trois roses, un hérisson : le croquet.'],
  ['LE TERRIER', 'Il donne les missions, et ressort', 'par l’arbre du chat. Effacez le chat :', 'son sourire vaut trois millions.', 'Six missions : il est temps de s’éveiller.'],
];
// Valse originale : six cases par mesure. Un pas de côté chromatique, comme une marche qui manque.
const AIR = [
  4, _, 7, _, 12, _, 11, _, _, 7, _, _, 9, _, 12, _, 16, _, 14, _, _, _, _, _,
  15, _, 14, _, 12, _, 11, _, 9, _, 7, _, 5, _, 9, _, 6, _, 7, _, _, _, _, _,
  4, _, 7, _, 12, _, 11, _, _, 7, _, _, 9, _, 12, _, 17, _, 16, _, _, 14, _, _,
  12, _, 8, _, 12, _, 11, _, 9, _, 5, _, 7, _, 11, _, 14, _, 12, _, _, _, _, _,
];
const CHORDS = [[0, 'M'], [4, 'm'], [5, 'M'], [-5, 'M'], [0, 'm'], [5, 'M'], [2, 'M'], [-5, 'M'], [0, 'M'], [4, 'm'], [5, 'M'], [0, 'M'], [-4, 'M'], [5, 'm'], [-5, 'M'], [0, 'M']];
const waltz = { tune: AIR, chords: CHORDS, compOn: [2, 4], bassOn: { 0: 0 }, kick: [0], snare: [2, 4], hat: [], compVoice: 'pluck' };
export const songs = {
  calme: { ...waltz, speed: 300, lead: 'flute', air: 0.5, comp: 0.3, bass: 0.5, drum: 0.12 },
  ouvert: { ...waltz, speed: 300, lead: 'bell', up: 12, air: 0.8, comp: 0, bass: 0, drum: 0 },
  mission: { ...waltz, speed: 392, lead: 'pluck', second: 'flute', secondUp: 12, air: 0.6, comp: 0.4, bass: 0.65, drum: 0.45 },
  multi: { ...waltz, speed: 480, lead: 'reed', second: 'bell', secondUp: 12, air: 0.65, comp: 0.5, bass: 0.8, drum: 0.9, up: 2 },
  final: { ...waltz, speed: 512, lead: 'brass', second: 'bell', secondUp: 12, air: 0.8, comp: 0.55, bass: 0.9, drum: 1, up: 5 },
};
void ROWS;
