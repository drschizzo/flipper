// Le Grand Automate : afficheur, cartes et musique (boîte à musique, puis fanfare d'exposition).
import { COLS, D, M, ROWS, W, circle, dot, poly } from '../../dmd.js';
import { _ } from '../../music.js';
import { songs as below } from '../leviathan/show.js';

const cog = (g, x, y, r, n, t, c) => { const p = []; for (let i = 0; i < n * 4; i++) { const a = ((i + 0.5) / (n * 4)) * 6.2832 + t; p.push([x + (i % 4 < 2 ? r : r - 3) * Math.cos(a), y + (i % 4 < 2 ? r : r - 3) * Math.sin(a)]); } p.push(p[0]); poly(g, p, null, c); circle(g, x, y, r * 0.35, c); };
export const SCENES = {
  rouages: (g, t) => { cog(g, 34, 16, 20, 14, t, M); cog(g, 68, 10, 13, 9, -t * 1.55 + 0.2, D); cog(g, 126, 20, 22, 15, -t, M); cog(g, 92, 24, 11, 8, t * 1.9, D); },
  horloge: (g, t) => { circle(g, 80, 16, 15, M); for (let i = 0; i < 12; i++) dot(g, 80 + 12.5 * Math.cos(i * 0.5236), 16 + 12.5 * Math.sin(i * 0.5236), 0.9, M); g.strokeStyle = W; g.lineWidth = 2; for (const [r, w] of [[11, 6], [7, 0.5]]) { g.beginPath(); g.moveTo(80, 16); g.lineTo(80 + r * Math.sin(t * w), 16 - r * Math.cos(t * w)); g.stroke(); } g.lineWidth = 1; cog(g, 20, 20, 14, 10, t, D); cog(g, 140, 20, 14, 10, -t, D); },
  balancier: (g, t) => { const a = 0.8 * Math.sin(t * 3.7) * Math.max(0, 1 - t * 0.45); g.strokeStyle = M; g.beginPath(); g.moveTo(80, -14); g.lineTo(80 + 38 * Math.sin(a), -14 + 38 * Math.cos(a)); g.stroke(); dot(g, 80 + 38 * Math.sin(a), -14 + 38 * Math.cos(a), 6, W); g.strokeStyle = D; g.beginPath(); g.arc(80, -14, 38, 0.6, 2.54); g.stroke(); },
  ressort: (g, t) => { const s = 1 + 0.5 * Math.abs(Math.sin(t * 7)) * Math.exp(-(t % 1.6)); g.strokeStyle = M; g.beginPath(); for (let i = 0; i <= 200; i++) g.lineTo(8 + ((i / 200) * 144 * s) % 160, 16 + 9 * Math.sin(i * 0.6)); g.stroke(); dot(g, (t * 70) % 170, 6 + 5 * Math.abs(Math.sin(t * 6)), 2, W); },
  sable: (g, t) => { for (const x of [36, 124]) { poly(g, [[x - 12, 2], [x + 12, 2], [x + 1, 16], [x + 12, 30], [x - 12, 30], [x - 1, 16], [x - 12, 2]], null, M); const u = (t * 0.25) % 1; poly(g, [[x - 9 * (1 - u), 4 + 10 * u], [x + 9 * (1 - u), 4 + 10 * u], [x, 15]], D); poly(g, [[x - 10, 29], [x + 10, 29], [x, 29 - 10 * u]], D); g.fillStyle = W; g.fillRect(x, 15, 1, 14); } for (let i = 0; i < 24; i++) g.fillRect((i * 37 + t * 9) % COLS, (i * 13 + t * 26) % ROWS, 1, 1); },
  tiroirs: (g, t) => { for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { const open = Math.floor(t * 3) % 10 === i * 2 + j, x = 8 + i * 30, y = 2 + j * 15; g.strokeStyle = open ? W : D; g.strokeRect(x + 0.5, y + 0.5 + (open ? 2 : 0), 25, 11); dot(g, x + 13, y + 6 + (open ? 2 : 0), 1.6, open ? W : M); } },
  lettre: (g, t) => { g.strokeStyle = D; g.strokeRect(20.5, 1.5, 120, 34); g.strokeStyle = M; let x = 28, y = 9; const end = (t * 60) % 420; g.beginPath(); for (let i = 0; i < end; i++) { x = 28 + (i % 104); y = 9 + Math.floor(i / 104) * 7 + 2 * Math.sin(i * 0.9) * Math.sin(i * 0.23); i % 104 ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); poly(g, [[x, y], [x + 12, y - 18], [x + 17, y - 14], [x + 3, y + 1]], W); },
  cloches: (g, t) => { for (const [i, x] of [30, 80, 130].entries()) { const a = 0.4 * Math.sin(t * 6 + i * 1.3); g.save(); g.translate(x, 2); g.rotate(a); poly(g, [[-3, 0], [3, 0], [6, 14], [11, 21], [-11, 21], [-6, 14]], i % 2 ? M : D); dot(g, 0, 23, 2.6, W); g.restore(); for (let k = 0; k < 2; k++) circle(g, x, 16, 14 + ((t * 20 + k * 9) % 18), '#222'); } },
  automate: (g, t) => { const h = 4 * Math.max(0, Math.sin(t * 2)); poly(g, [[66, 32], [68, 22], [92, 22], [94, 32]], M); dot(g, 80, 14, 8, M); g.fillStyle = '#000'; g.fillRect(75, 12, 3, 2); g.fillRect(82, 12, 3, 2); g.fillRect(76, 17, 8, 1); g.fillStyle = W; g.fillRect(70, 6 - h, 20, 2); g.fillRect(73, -5 - h, 14, 11); cog(g, 24, 16, 14, 10, t, D); cog(g, 136, 16, 14, 10, -t, D); },
};
export const attract = [['LE GRAND AUTOMATE', 'PALAIS DE L’HORLOGERIE'], ['À MIDI, LE CŒUR SONNE', 'TROIS CLOCHES À L’ÉTAGE']];
export const cards = [
  ['L’HORLOGE', 'Chaque tir avance l’aiguille.', 'À midi, visez le cœur :', 'douze coups, trois billes !', 'Les goupilles bloquent le balancier.'],
  ['L’ÉTAGE', 'L’escalier mène à deux batteurs', 'et trois cloches : le carillon.', 'Le cœur donne les missions ;', 'six réussies, l’Automate s’éveille.'],
];
const TIC = [12, _, 7, 4, _, 7, 12, 14, 16, 12, _, _, 11, _, 7, 2, _, 7, 11, 12, 14, 11, _, _, 9, _, 12, 16, _, 12, 17, 16, 14, 12, _, 9, 7, _, 11, 14, _, 17, 16, _, 12, _, _, _];
const HALL = [0, _, 4, 7, _, 9, 7, _, 4, _, _, _, 5, _, 9, 12, _, 14, 12, _, 7, _, _, _, 16, _, 14, 12, _, 9, 11, _, 7, _, 5, 4, 2, _, 5, 9, _, 7, 0, _, _, _, _, _];
const CH = [[0, 'M'], [0, 'M'], [-5, 'M'], [-5, 'M'], [-3, 'm'], [5, 'M'], [-5, 'M'], [0, 'M']];
export const songs = {
  // Cadran ouvert : l'air du port, en bas, sur la boîte à musique.
  ouvert: { ...below.calme, lead: 'bell', up: 12, air: 0.9, comp: 0, bass: 0, drum: 0 },
  calme: { speed: 340, tune: TIC, chords: CH, lead: 'bell', air: 0.45, comp: 0.2, compVoice: 'pluck', bass: 0.4, drum: 0.16, kick: [], snare: [], hat: [0, 3] },
  mission: { speed: 384, tune: HALL, chords: CH, lead: 'pluck', second: 'bell', secondUp: 12, air: 0.7, comp: 0.32, bass: 0.65, drum: 0.5, up: 2 },
  multi: { speed: 452, tune: HALL, chords: CH, lead: 'brass', second: 'bell', secondUp: 12, air: 0.65, comp: 0.45, bass: 0.8, drum: 1, up: 4 },
  etage: { speed: 370, tune: TIC, chords: CH, lead: 'marimba', second: 'bell', secondUp: 12, air: 0.7, comp: 0.25, compVoice: 'pluck', bass: 0.35, drum: 0.35, up: 5, hat: [0, 1, 2, 3, 4, 5], kick: [] },
  final: { speed: 480, tune: HALL, chords: CH, lead: 'brass', second: 'organ', air: 0.85, comp: 0.55, bass: 0.9, drum: 1, up: 7 },
};
