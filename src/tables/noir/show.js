// Quai numéro 13 : afficheur, cartes, musique de secours (vibraphone, contrebasse, trompette bouchée ; trois temps qui traînent).
import { COLS, D, M, ROWS, W, circle, dot, poly } from '../../dmd.js';
import { _ } from '../../music.js';

const rain = (g, t, n = 46) => { g.strokeStyle = D; for (let i = 0; i < n; i++) { const x = (i * 47.3 + t * -18) % COLS, y = (i * 19.7 + t * 74) % (ROWS + 8) - 6; g.beginPath(); g.moveTo((x + COLS) % COLS, y); g.lineTo(((x + COLS) % COLS) - 1.5, y + 5); g.stroke(); } };
const hat = (g, x, y, s, c = W) => { poly(g, [[x - 7 * s, y], [x - 4 * s, y - 1.5 * s], [x - 3.6 * s, y - 7 * s], [x - s, y - 6 * s], [x + 2 * s, y - 7.4 * s], [x + 4 * s, y - 6 * s], [x + 4.2 * s, y - 1.5 * s], [x + 7.5 * s, y - 0.4 * s], [x + 5 * s, y + 0.8 * s], [x - 5 * s, y + 0.8 * s]], c); };
const walker = (g, x, t, c = W) => { hat(g, x, 9, 0.8, c); dot(g, x, 11, 2.6, c); poly(g, [[x - 4, 14], [x + 4, 14], [x + 6, 27], [x - 6, 27]], c); g.strokeStyle = c; const k = 3 * Math.sin(t * 7); g.beginPath(); g.moveTo(x - 1, 26); g.lineTo(x - 1 + k, 32); g.moveTo(x + 1, 26); g.lineTo(x + 1 - k, 32); g.stroke(); };
export const SCENES = {
  ruelle: (g, t) => { for (const [x, w, h] of [[0, 22, 30], [24, 16, 22], [120, 18, 24], [140, 20, 31]]) { g.fillStyle = '#222'; g.fillRect(x, ROWS - h, w, h); g.fillStyle = M; for (let i = 0; i < 6; i++) if ((i * 5 + x + Math.floor(t)) % 4 === 0) g.fillRect(x + 3 + (i % 3) * 6, ROWS - h + 4 + Math.floor(i / 3) * 9, 3, 4); } rain(g, t); poly(g, [[44, 5], [22, 32], [66, 32]], '#1c1c1c'); g.strokeStyle = M; g.beginPath(); g.moveTo(44, 5); g.lineTo(44, 32); g.stroke(); dot(g, 44, 4, 2.4, W); walker(g, (t * 26 + 20) % 200 - 20, t, M); },
  cliente: (g, t) => { for (const s of [-1, 1]) { const x = 80 + s * 62; for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#222' : D; g.fillRect(x - 15, i * 4, 30, 2); } } const p = 1 + 0.08 * Math.sin(t * 4); for (const x of [18, 142]) poly(g, [[x - 11 * p, 15], [x - 4, 11], [x, 13], [x + 4, 11], [x + 11 * p, 15], [x + 4, 21], [x - 4, 21]], W); },
  tambour: (g, t) => { for (const x of [22, 138]) { circle(g, x, 16, 14, M); for (let i = 0; i < 3; i++) { const a = t * 3 + (i * Math.PI * 2) / 3; g.strokeStyle = W; g.beginPath(); g.moveTo(x, 16); g.lineTo(x + 13 * Math.cos(a), 16 + 13 * Math.sin(a)); g.stroke(); } } walker(g, 50 + ((t * 30) % 60), t, D); },
  caisses: (g, t) => { for (let i = 0; i < 6; i++) { const x = [2, 24, 13, 116, 138, 127][i], y = [16, 16, 0, 16, 16, 0][i] - Math.max(0, 40 - t * 90 + i * 6); g.strokeStyle = M; g.strokeRect(x + 0.5, y + 0.5, 19, 15); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 19, y + 15); g.moveTo(x + 19, y); g.lineTo(x, y + 15); g.stroke(); } },
  fenetre: (g, t) => { for (let i = 0; i < 10; i++) for (let j = 0; j < 3; j++) { const on = (i * 7 + j * 3 + Math.floor(t * 1.5)) % 9 === 0; g.fillStyle = on ? W : '#1c1c1c'; g.fillRect(4 + i * 15.6, 1 + j * 11, 10, 8); if (on) { dot(g, 9 + i * 15.6, 5 + j * 11, 2, '#000'); g.fillStyle = '#000'; g.fillRect(6 + i * 15.6, 7 + j * 11, 6, 2); } } },
  metro: (g, t) => { rain(g, t, 30); g.fillStyle = D; g.fillRect(0, 25, COLS, 2); for (let i = 0; i < 12; i++) poly(g, [[i * 14, 27], [i * 14 + 7, 32], [i * 14 + 14, 27]], null, D); const x = 200 - ((t * 90) % 330); for (let k = 0; k < 3; k++) { g.fillStyle = M; g.fillRect(x + k * 40, 9, 38, 15); g.fillStyle = '#000'; for (let i = 0; i < 4; i++) g.fillRect(x + 3 + k * 40 + i * 9, 12, 6, 6); } dot(g, x - 1, 20, 2, W); },
  coffre: (g, t) => { for (const x of [18, 142]) { g.strokeStyle = M; g.strokeRect(x - 15.5, 1.5, 31, 29); circle(g, x, 16, 10, W); for (let i = 0; i < 5; i++) { const a = t * 4 + (i * Math.PI * 2) / 5; g.strokeStyle = W; g.beginPath(); g.moveTo(x, 16); g.lineTo(x + 8 * Math.cos(a), 16 + 8 * Math.sin(a)); g.stroke(); } } for (let i = 0; i < 16; i++) { const y = (i * 13 + t * 40) % 40 - 4; g.fillStyle = i % 3 ? D : M; g.fillRect(40 + ((i * 37) % 80), y, 6, 3); } },
  molette: (g, t) => { for (const x of [16, 144]) { circle(g, x, 16, 14, M); for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6 + t * 1.5; dot(g, x + 11 * Math.cos(a), 16 + 11 * Math.sin(a), i ? 0.8 : 2, i ? M : W); } poly(g, [[x - 3, 0], [x + 3, 0], [x, 5]], W); } },
  barillet: (g, t) => { for (const x of [17, 143]) { circle(g, x, 16, 14.5, M); for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3 - Math.PI / 2 + Math.max(0, 0.6 - t * 3); i ? circle(g, x + 9 * Math.cos(a), 16 + 9 * Math.sin(a), 3, M) : dot(g, x + 9 * Math.cos(a), 16 + 9 * Math.sin(a), 3.4, W); } dot(g, x, 16, 2, M); } },
  telephone: (g, t) => { const k = Math.sin(t * 50) * (t % 1.2 < 0.7 ? 1 : 0); for (const x of [20, 140]) { poly(g, [[x - 12, 30], [x - 8, 17], [x + 8, 17], [x + 12, 30]], M); dot(g, x, 23, 4, '#000'); g.save(); g.translate(x, 12 + k); g.rotate(0.1 * k); g.fillStyle = W; g.fillRect(-13, -3, 26, 4); g.fillRect(-14, -2, 6, 7); g.fillRect(8, -2, 6, 7); g.restore(); if (k) for (const r of [17, 21]) circle(g, x, 12, r + (t * 30) % 5, D); } },
  police: (g, t) => { for (const s of [0, 1]) { const a = t * 6 + s * Math.PI, x = s ? 146 : 14; poly(g, [[x, 6], [x + 90 * Math.cos(a), 6 + 60 * Math.sin(a)], [x + 90 * Math.cos(a + 0.35), 6 + 60 * Math.sin(a + 0.35)]], '#2a2a2a'); dot(g, x, 6, 4, W); g.fillStyle = M; g.fillRect(x - 7, 10, 14, 3); } },
  chapeau: (g, t) => { rain(g, t); const y = Math.max(20, 60 - t * 60); for (const x of [20, 140]) { hat(g, x, y, 1.9, W); poly(g, [[x - 7, y + 2], [x + 7, y + 2], [x + 4, y + 12], [x - 4, y + 12]], D); dot(g, x + 8, y + 9, 1.4, W); } },
};
export const attract = [['QUAI NUMÉRO 13', 'FILM NOIR · 1947'], ['LE COFFRE A TROIS CHIFFRES', 'LA MOLETTE N’EN DONNE QU’UN'], ['CHERCHEZ LE CHAPEAU', 'IL VOUS A DÉJÀ TROUVÉ']];
export const cards = [
  ['LE COFFRE', 'Chaque coup sur sa porte donne un chiffre,', 'deux du côté de la flèche rouge.', 'Au troisième, il s’ouvre : entrez,', 'et c’est le casse, à trois billes.'],
  ['LE BUREAU', 'Le barillet propose une affaire :', 'un batteur passe à la suivante.', 'Dans le métro, un batteur change l’aiguille.', 'Six affaires, et le chapeau tombe.'],
];
// Air original, en do mineur bluesé ; douze cases par mesure, à la croche de triolet.
const BLUES = [
  _, _, 7, 10, _, 12, _, _, 15, _, 12, _, 14, _, _, 10, _, _, 7, _, _, _, _, _,
  _, _, 5, 8, _, 12, _, _, 14, _, 12, _, 11, _, _, 7, _, _, _, _, _, _, _, _,
  _, _, 7, 10, _, 15, _, _, 17, _, 15, _, 19, _, _, 18, _, 17, 15, _, 12, _, _, _,
  14, _, _, 11, _, 8, _, _, 7, _, 5, _, 3, _, 0, _, _, _, _, _, _, _, _, _,
];
const CHASE = [
  0, _, 0, 3, _, 5, 6, _, 5, 3, _, 0, 7, _, _, 10, _, 7, _, _, 5, 3, _, _,
  0, _, 0, 3, _, 5, 6, _, 7, 10, _, 12, 15, _, 14, 12, _, 10, 7, _, _, _, _, _,
  8, _, 8, 12, _, 15, 14, _, 12, 8, _, 7, 5, _, 8, 12, _, 11, 7, _, _, _, _, _,
  12, _, 11, 12, _, 15, 18, _, 17, 15, _, 12, 11, _, 7, 5, _, 2, 0, _, _, _, _, _,
];
const CH = [[0, 'm'], [-2, 'M'], [-4, 'M'], [-5, 'M'], [0, 'm'], [3, 'M'], [5, 'm'], [-5, 'M']];
const base = { per: 12, chords: CH, bassOn: { 0: 0, 3: 3, 6: 7, 9: 10 }, compOn: [5, 11], kick: [0, 6], snare: [3, 9], hat: [0, 3, 5, 6, 9, 11] };
export const songs = {
  ouvert: { ...base, speed: 230, tune: BLUES, lead: 'theremin', air: 0.45, comp: 0, bass: 0.35, drum: 0 },
  calme: { ...base, speed: 270, tune: BLUES, lead: 'bell', air: 0.5, comp: 0.16, compVoice: 'reed', bass: 0.7, drum: 0.16, kick: [], snare: [3, 9] },
  mission: { ...base, speed: 430, tune: CHASE, lead: 'pluck', second: 'bell', secondUp: 12, air: 0.6, comp: 0.24, bass: 0.85, drum: 0.5 },
  multi: { ...base, speed: 520, tune: CHASE, lead: 'brass', second: 'pluck', secondUp: 12, air: 0.65, comp: 0.4, bass: 0.95, drum: 0.95, up: 2 },
  final: { ...base, speed: 560, tune: CHASE, lead: 'brass', second: 'brass', secondUp: -12, air: 0.8, comp: 0.5, bass: 1, drum: 1, up: 5 },
};
