// Le Léviathan : animations de l'afficheur et musique.
import { COLS, D, M, ROWS, W, wave } from '../../dmd.js';
import { _ } from '../../music.js';
import { songs as below } from '../volcan/show.js';

const sub = (g, x, y, c = M) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, 15, 5, 0, 0, 7); g.fill(); g.fillRect(x - 4, y - 9, 8, 5); g.fillRect(x - 1, y - 13, 1, 5); g.fillRect(x - 18, y - 4, 2, 8); g.fillStyle = '#000'; for (const d of [-7, 0, 7]) g.fillRect(x + d - 1, y - 1, 3, 3); };
const bubbles = (g, t, n = 14) => { g.strokeStyle = D; for (let i = 0; i < n; i++) { const x = (i * 53) % COLS + 3 * Math.sin(t * 3 + i), y = ROWS - ((t * (14 + (i % 5) * 4) + i * 11) % (ROWS + 6)); g.beginPath(); g.arc(x, y, 1 + (i % 3), 0, 7); g.stroke(); } };
export const SCENES = {
  sousmarin: (g, t) => { wave(g, 27, 1.6, t * 4, D); sub(g, -20 + ((t * 46) % 210), 20 + Math.sin(t * 3)); },
  plongee: (g, t) => { bubbles(g, t, 22); g.save(); g.translate(28, -6 + ((t * 16) % 46)); g.rotate(0.35); sub(g, 0, 0); g.restore(); },
  kraken: (g, t) => {
    g.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const x = 8 + i * 29, side = i < 3 ? 1 : -1; for (const [c, w] of [[M, 5], ['#000', 1]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x, 36); g.bezierCurveTo(x + 6 * Math.sin(t * 4 + i), 22, x - side * 10, 16 + 3 * Math.sin(t * 5 + i), x + side * 9 * Math.sin(t * 3 + i * 2), 4 + 4 * Math.sin(t * 4 + i)); g.stroke(); } }
    g.lineWidth = 1;
  },
  phare: (g, t) => { const a = t * 2.6, k = Math.cos(a); g.fillStyle = D; g.beginPath(); g.moveTo(24, 7); g.lineTo(24 + 150 * k, -3 + 5); g.lineTo(24 + 150 * k, 26); g.fill(); g.fillStyle = M; g.beginPath(); g.moveTo(20, 9); g.lineTo(28, 9); g.lineTo(31, 32); g.lineTo(17, 32); g.fill(); g.fillStyle = W; g.fillRect(21, 4, 7, 5); },
  caisses: (g, t) => { for (let i = 0; i < 7; i++) { const x = 6 + i * 23, y = Math.min(22, -14 + ((t * 40 + i * 17) % 80)); g.fillStyle = D; g.fillRect(x, y, 11, 10); g.strokeStyle = M; g.strokeRect(x + 0.5, y + 0.5, 10, 9); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 11, y + 10); g.stroke(); } },
  tempete: (g, t) => { for (let i = 0; i < 3; i++) wave(g, 20 + i * 5, 4, t * (5 + i) + i, i ? D : M); if ((t * 1.7) % 1 < 0.12) { g.strokeStyle = W; g.beginPath(); let x = 20 + ((Math.floor(t * 1.7) * 61) % 120); g.moveTo(x, 0); for (let y = 6; y < 26; y += 6) g.lineTo((x += (y % 4 ? 5 : -4)), y); g.stroke(); } },
  baleine: (g, t) => { const x = 170 - ((t * 34) % 230); g.fillStyle = D; g.beginPath(); g.ellipse(x, 21, 24, 8, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(x + 20, 20); g.lineTo(x + 36, 11); g.lineTo(x + 34, 25); g.fill(); g.fillStyle = W; g.fillRect(x - 15, 18, 2, 2); g.fillStyle = M; for (let i = 0; i < 3; i++) { const u = (t * 1.2 + i / 3) % 1; g.fillRect(x - 24 - u * 18, 16 - u * 16, 3, 2); g.fillRect(x - 22 - u * 18, 11 - u * 16, 1, 6); } },
  amiral: (g, t) => { g.save(); g.translate(80, 22); g.rotate(0.22 * Math.sin(t * 2.4)); g.fillStyle = D; g.fillRect(-120, 0, 240, 30); g.fillStyle = M; g.beginPath(); g.moveTo(-60, 0); g.lineTo(-24, 0); g.lineTo(-30, 7); g.lineTo(-54, 7); g.fill(); g.fillRect(-44, -14, 1, 14); g.beginPath(); g.moveTo(-42, -13); g.lineTo(-42, -2); g.lineTo(-30, -2); g.fill(); g.restore(); },
  cable: (g, t) => { g.strokeStyle = M; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 26); g.lineTo(62, 22); g.moveTo(98, 22); g.lineTo(160, 26); g.stroke(); g.lineWidth = 1; g.strokeStyle = W; g.beginPath(); g.moveTo(62, 22); for (let x = 67; x < 98; x += 5) g.lineTo(x, 22 + 9 * Math.sin(x * 7.3 + Math.floor(t * 18) * 2.1)); g.lineTo(98, 22); if ((t * 6) % 1 < 0.7) g.stroke(); },
  tresor: (g, t) => { for (let i = 0; i < 26; i++) { const u = (t * 0.9 + i * 0.137) % 1, x = 80 + (((i * 37) % 80) - 40) * 2.1 * u, y = 34 - 62 * u + 66 * u * u; g.fillStyle = i % 3 ? M : W; g.beginPath(); g.ellipse(x, y, 2.6 * Math.abs(Math.cos(t * 7 + i)) + 0.5, 2.6, 0, 0, 7); g.fill(); } },
};

export const attract = [['LE LÉVIATHAN', 'COMPAGNIE DES ABYSSES'], ['SIX EXPÉDITIONS', 'UN KRAKEN À VAINCRE']];
export const cards = [
  ['À BORD', 'Deux rampes allument le quai :', 'trois billes amarrées, et l’on plonge.', 'Trois harpons, puis la Cabine :', 'la bille descend aux Abysses.'],
  ['LE KRAKEN', 'Abattez les trois tentacules,', 'puis visez sa gueule.', 'Six expéditions réussies', 'réveillent le Léviathan.'],
];

// Un air de port en 6/8, dont l'orchestre change avec l'action.
const AIR = [
  0, _, 3, 7, _, 5, 3, _, 0, -2, _, 0, 3, _, 5, 7, _, 10, 7, _, _, _, 5, 3,
  12, _, 10, 7, _, 5, 3, _, 5, 7, _, 3, 5, _, 3, 2, _, -2, 0, _, _, _, _, _,
  7, _, 7, 8, _, 7, 5, _, 5, 7, _, 5, 3, _, 3, 5, _, 7, 2, _, _, _, 0, 2,
  3, _, 7, 12, _, 10, 8, _, 7, 5, _, 3, 2, _, 5, 3, _, 2, 0, _, _, _, _, _,
];
const CHORDS = [[0, 'm'], [-2, 'M'], [0, 'm'], [-5, 'm'], [0, 'm'], [3, 'M'], [-2, 'M'], [0, 'm'], [-4, 'M'], [-2, 'M'], [0, 'm'], [-5, 'm'], [0, 'm'], [-4, 'M'], [-5, 'm'], [0, 'm']];
const GROWL = [0, _, 0, 1, _, 0, 0, _, 0, 3, _, 1, 0, _, 0, 1, _, 0, 6, _, 5, 3, _, 1];
const DEEP = [12, _, _, _, 7, _, _, _, _, 14, _, _, 10, _, _, _, _, 3, _, _, 7, _, _, _, 12, _, _, 15, _, _, _, _, 10, _, _, _];
const STILL = [[0, 's'], [0, 's'], [1, 's'], [0, 's']];
export const songs = {
  // Sceau ouvert : la flûte de la jungle monte du fond.
  ouvert: { ...below.calme, air: 0.8, comp: 0, bass: 0, drum: 0 },
  calme: { speed: 330, tune: AIR, chords: CHORDS, air: 0.5, comp: 0.3, bass: 0.55, drum: 0.25 },
  mission: { speed: 392, tune: AIR, chords: CHORDS, air: 0.6, comp: 0.42, bass: 0.7, drum: 0.6 },
  multi: { speed: 452, tune: AIR, chords: CHORDS, air: 0.7, comp: 0.5, bass: 0.8, drum: 1, up: 2 },
  kraken: { speed: 400, tune: GROWL.map((n) => (n === _ ? _ : n - 12)), chords: STILL, lead: 'growl', air: 0.9, bass: 0.9, drum: 1 },
  abysses: { speed: 230, tune: DEEP, chords: STILL, lead: 'bell', air: 0.55, comp: 0.12, bass: 0.35 },
  final: { speed: 470, tune: AIR, chords: CHORDS, second: 'brass', air: 0.8, comp: 0.6, bass: 0.9, drum: 1, up: 5 },
};
