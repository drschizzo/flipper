// La Nuit étoilée : afficheur, cartes et musique (une gymnopédie de nuit d'été, puis une farandole de Provence).
import { COLS, D, M, ROWS, W, circle, dot, poly, wave } from '../../dmd.js';
import { _ } from '../../music.js';

const star = (g, x, y, r, t, c = W) => { for (let i = 0; i < 9; i++) { const a = i * 0.698 + t; g.strokeStyle = i % 2 ? D : M; g.beginPath(); g.arc(x, y, r * (1.5 + 0.45 * (i % 3)), a, a + 0.42); g.stroke(); } dot(g, x, y, r, c); };
const eddy = (g, x, y, r, t, n = 60) => { for (let i = 0; i < n; i++) { const u = i / n, a = u * 11 - t * 2.4, q = r * u; dot(g, x + q * Math.cos(a), y + q * 0.62 * Math.sin(a), 0.5 + 0.9 * u, i % 7 === 0 ? W : i % 3 ? M : D); } };
const cypress = (g, x, h, lean, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - 5, ROWS); g.quadraticCurveTo(x - 9 + lean * 0.3, ROWS - h * 0.5, x + lean, ROWS - h); g.quadraticCurveTo(x + 9 + lean * 0.3, ROWS - h * 0.5, x + 5, ROWS); g.fill(); };
const roofs = (g, lit = 1) => { for (let i = 0; i < 9; i++) { const x = i * 18 + 2, h = 6 + ((i * 5) % 4); g.fillStyle = D; g.fillRect(x, ROWS - h, 13, h); poly(g, [[x - 1, ROWS - h], [x + 14, ROWS - h], [x + 7, ROWS - h - 5]], D); if ((i * 7) % 9 < lit * 9) { g.fillStyle = W; g.fillRect(x + 5, ROWS - h + 2, 3, 3); } } poly(g, [[78, ROWS - 8], [84, ROWS - 8], [81, 6]], M); g.fillStyle = M; g.fillRect(78, ROWS - 9, 6, 9); };
export const SCENES = {
  ciel: (g, t) => { eddy(g, 80, 14, 30, t, 110); eddy(g, 20, 12, 15, t * 1.2, 40); eddy(g, 142, 15, 15, -t * 1.2, 40); for (let i = 0; i < 7; i++) dot(g, 12 + ((i * 47) % 140), 4 + ((i * 11) % 20), Math.sin(t * 5 + i) > 0 ? 1.4 : 0.8, W); cypress(g, 44, 29, 3 * Math.sin(t * 2), '#222'); },
  lune: (g, t) => { for (let i = 0; i < 4; i++) circle(g, 80, 15, 12 + ((t * 9 + i * 7) % 28), D); dot(g, 80, 15, 11, W); dot(g, 85, 12, 9.5, '#000'); for (const [x, y] of [[24, 9], [46, 21], [118, 8], [140, 20]]) star(g, x, y, 1.6, t); },
  ourse: (g, t) => { const P = [[30, 8], [47, 6], [61, 11], [76, 15], [80, 25], [104, 26], [107, 14]], n = Math.min(P.length, 1 + Math.floor(t * 4)); g.strokeStyle = D; g.beginPath(); P.slice(0, n).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (n === P.length) g.lineTo(...P[3]); g.stroke(); P.forEach(([x, y], i) => (i < n ? star(g, x, y, 1.7, t + i) : dot(g, x, y, 0.8, D))); },
  mistral: (g, t) => { for (let i = 0; i < 16; i++) { const y = 2 + ((i * 7) % 29), x = ((i * 61 + t * (90 + (i % 4) * 30)) % 210) - 40; g.strokeStyle = i % 3 ? D : M; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 3, x + 30, y + 1); g.stroke(); } for (const x of [28, 80, 132]) cypress(g, x, 26, 10 + 4 * Math.sin(t * 9 + x), M); },
  village: (g, t) => { for (let i = 0; i < 20; i++) dot(g, (i * 37) % COLS, (i * 13) % 15, 0.7, D); roofs(g, (t * 0.5) % 1.3); for (let i = 0; i < 3; i++) circle(g, 81, 10, (t * 26 + i * 11) % 34, D); },
  iris: (g, t) => { for (let i = 0; i < 6; i++) { const x = 14 + i * 26, o = Math.min(1, Math.max(0, t * 2.4 - i * 0.25)); g.strokeStyle = D; g.beginPath(); g.moveTo(x, ROWS); g.quadraticCurveTo(x + 3 * Math.sin(t * 2 + i), 22, x, 16); g.stroke(); for (const a of [-2.7, -0.44, -1.57, 0.6, 2.54]) { g.fillStyle = a === -1.57 ? W : M; g.beginPath(); g.ellipse(x + 5 * o * Math.cos(a), 13 + 5 * o * Math.sin(a), 5 * o + 0.4, 2.2 * o + 0.2, a, 0, 7); g.fill(); } } },
  chambre: (g, t) => { g.strokeStyle = D; for (let x = -60; x <= 220; x += 20) { g.beginPath(); g.moveTo(80 + (x - 80) * 0.35, 14); g.lineTo(x, ROWS); g.stroke(); } g.strokeStyle = M; g.strokeRect(68.5, 2.5, 23, 16); g.fillStyle = Math.sin(t * 9) > -0.8 ? W : M; g.fillRect(71, 5, 8, 11); g.fillRect(82, 5, 8, 11); g.fillStyle = M; g.fillRect(104, 17, 40, 7); g.fillRect(104, 10, 3, 18); g.fillRect(142, 6, 3, 24); g.fillStyle = W; g.fillRect(134, 13, 8, 4); g.fillStyle = M; g.fillRect(24, 18, 14, 3); g.fillRect(24, 5, 2, 25); g.fillRect(36, 18, 2, 12); },
  lettre: (g, t) => { for (let i = 0; i < 4; i++) { const u = (t * 0.5 + i * 0.27) % 1.1, x = -20 + 200 * u, y = 16 + 8 * Math.sin(u * 9 + i); g.fillStyle = i % 2 ? M : W; g.fillRect(x - 9, y - 6, 18, 12); g.strokeStyle = '#000'; g.beginPath(); g.moveTo(x - 9, y - 6); g.lineTo(x, y + 1); g.lineTo(x + 9, y - 6); g.stroke(); } },
  cafe: (g, t) => { poly(g, [[0, 0], [62, 0], [44, 13], [0, 17]], M); for (let i = 0; i < 6; i++) poly(g, [[i * 11, 0], [i * 11 + 5, 0], [i * 8 + 4, 16 - i * 0.6], [i * 8, 16 - i * 0.6]], '#000'); for (let i = 0; i < 5; i++) { const x = 16 + i * 32; g.fillStyle = M; g.fillRect(x - 7, 24, 14, 1.6); g.fillRect(x - 0.8, 25, 1.6, 7); dot(g, x, 22.5, 1.2 + 0.4 * Math.sin(t * 9 + i * 2), W); } for (let i = 0; i < 6; i++) star(g, 78 + i * 15, 5 + ((i * 7) % 10), 1.1, t + i); },
};
void wave;
export const attract = [['LA NUIT ÉTOILÉE', 'SAINT-RÉMY · JUIN 1889'], ['ALLUMEZ LES ONZE ÉTOILES', 'LES BATTEURS RETOURNENT LE CIEL']];
export const cards = [
  ['LA LUNE', 'Elle donne les toiles à peindre.', 'Quatre iris l’éveillent : elle garde', 'deux billes ; à la troisième,', 'la nuit étoilée commence.'],
  ['LE CIEL', 'Trois passages dans la rue l’arment.', 'La bille y tourne, les étoiles comptent ;', 'un batteur la lâche. Trois spirales :', 'terrasse du café, deux billes.'],
];
// Une gymnopédie : six cases par mesure, l'accord sur le deuxième temps, la mélodie qui flotte par-dessus.
const NUIT = [
  _, _, 16, _, 19, _, 18, _, _, _, 14, _, 11, _, _, _, 13, _, 14, _, _, _, _, _,
  _, _, 9, _, 13, _, 14, _, _, _, 11, _, 7, _, _, _, _, _, 9, _, _, _, _, _,
  _, _, 16, _, 19, _, 21, _, _, _, 19, _, 17, _, _, _, 12, _, 14, _, _, _, _, _,
  _, _, 10, _, 14, _, 12, _, _, _, 9, _, 7, _, _, _, 6, _, 2, _, _, _, _, _,
];
const LENT = [[5, 'M'], [0, 'M'], [5, 'M'], [0, 'M'], [5, 'M'], [0, 'M'], [-3, 'm'], [2, 'm'], [5, 'M'], [2, 'm'], [-2, 'M'], [0, 'M'], [-2, 'M'], [5, 'M'], [-5, 'm'], [2, 'M']];
// Une farandole : deux temps ternaires, tambourin sur le premier et la levée.
const RONDE = [
  2, _, 9, 9, _, 7, 5, _, 7, 9, _, 5, 4, _, 7, 7, _, 5, 4, _, 0, 2, _, _,
  2, _, 9, 9, _, 11, 12, _, 11, 9, _, 7, 5, _, 9, 7, _, 4, 2, _, _, 2, _, _,
  14, _, 12, 14, _, 9, 12, _, 11, 9, _, 5, 7, _, 9, 10, _, 9, 7, _, 4, 0, _, _,
  14, _, 12, 14, _, 17, 16, _, 14, 12, _, 9, 10, _, 9, 7, _, 4, 2, _, _, 2, _, _,
];
const VIF = [[2, 'm'], [5, 'M'], [0, 'M'], [2, 'm'], [2, 'm'], [5, 'M'], [-2, 'M'], [2, 'm'], [2, 'm'], [5, 'M'], [-5, 'm'], [0, 'M'], [2, 'm'], [5, 'M'], [-2, 'M'], [2, 'm']];
const slow = { per: 6, tune: NUIT, chords: LENT, bassOn: { 0: 0 }, compOn: [2], compVoice: 'pluck', kick: [], snare: [], hat: [] };
const dance = { per: 6, tune: RONDE, chords: VIF, bassOn: { 0: 0, 3: 7 }, compOn: [2, 5], compVoice: 'pluck', kick: [0, 3], snare: [2, 5], hat: [0, 2, 3, 5] };
export const songs = {
  calme: { ...slow, speed: 172, lead: 'flute', second: 'bell', secondUp: 12, air: 0.55, comp: 0.3, bass: 0.55, drum: 0 },
  ouvert: { ...slow, speed: 172, lead: 'bell', up: 12, air: 0.9, comp: 0, bass: 0, drum: 0 },
  mission: { ...dance, speed: 352, lead: 'flute', air: 0.6, comp: 0.36, bass: 0.65, drum: 0.55 },
  multi: { ...dance, speed: 420, lead: 'reed', second: 'flute', secondUp: 12, air: 0.65, comp: 0.45, bass: 0.8, drum: 0.95, up: 2 },
  final: { ...dance, speed: 448, lead: 'brass', second: 'flute', secondUp: 12, air: 0.8, comp: 0.55, bass: 0.9, drum: 1, up: 5 },
};
