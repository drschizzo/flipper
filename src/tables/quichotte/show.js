// Don Quichotte : afficheur, cartes et musique (la Folía d'Espagne ; un canario à la guitare quand on charge).
import { COLS, D, M, ROWS, W, circle, dot, poly, wave } from '../../dmd.js';
import { _ } from '../../music.js';

const line = (g, pts, c, w = 1) => { g.lineWidth = w; poly(g, pts, null, c); g.lineWidth = 1; };
const ground = (g, t, y = 28, v = 0) => { g.fillStyle = D; g.fillRect(0, y, COLS, 1); for (let i = 0; i < 16; i++) g.fillRect((((i * 23 - t * v) % 176) + 176) % 176 - 8, y + 2 + (i % 2), 4, 1); };
/** Moulin : pied en (x, y), hauteur h, angle des ailes ; `giant` 0..1 : visage et bras. */
const mill = (g, x, y, h, a, c = W, giant = 0) => {
  poly(g, [[x - h * 0.24, y], [x - h * 0.18, y - h * 0.62], [x + h * 0.18, y - h * 0.62], [x + h * 0.24, y]], c); poly(g, [[x - h * 0.23, y - h * 0.62], [x, y - h * 0.9], [x + h * 0.23, y - h * 0.62]], M);
  const cy = y - h * 0.62; for (let i = 0; i < 4; i++) { const q = a + (i * Math.PI) / 2, r = h * 0.56, p = [x + r * Math.cos(q), cy + r * Math.sin(q)], n = [-Math.sin(q) * h * 0.13, Math.cos(q) * h * 0.13]; line(g, [[x, cy], p], c); line(g, [p, [p[0] + n[0], p[1] + n[1]], [x + 0.3 * (p[0] - x) + n[0], cy + 0.3 * (p[1] - cy) + n[1]]], D); }
  if (giant > 0.1) { g.fillStyle = '#000'; for (const m of [-1, 1]) g.fillRect(x + m * h * 0.09 - 1, y - h * 0.48, 2, 2); g.fillRect(x - h * 0.1, y - h * 0.3, h * 0.2, 1 + 3 * giant); }
};
/** Le chevalier : cheval maigre, longue lance ; `s` sens, `t` galop. */
const knight = (g, x, y, s, t, c = W) => {
  const k = (px, py) => [x + s * px, y + py], q = Math.sin(t * 14) * 2;
  poly(g, [k(-9, -8), k(6, -8), k(11, -15), k(16, -12), k(15, -10), k(11, -10), k(7, -4), k(-9, -4)], c);
  for (const [a, b] of [[-8, q], [-6, -q], [4, q], [6, -q]]) line(g, [k(a, -4), k(a + b, 0)], c);
  line(g, [k(-9, -8), k(-13, -4 + q * 0.5)], M); line(g, [k(-1, -8), k(-1, -15)], c, 2); dot(g, ...k(0, -17), 1.6, c); line(g, [k(-3, -18), k(3, -18)], M); line(g, [k(-5, -9), k(27, -13)], M); dot(g, ...k(-1, -11), 2, D);
};
const ass = (g, x, y, t, c = M) => { poly(g, [[x - 9, y - 7], [x + 6, y - 7], [x + 10, y - 11], [x + 15, y - 8], [x + 14, y - 6], [x + 7, y - 3], [x - 9, y - 3]], c); line(g, [[x + 9, y - 11], [x + 7, y - 16 + Math.sin(t * 9)]], c); line(g, [[x + 11, y - 11], [x + 12, y - 16 - Math.sin(t * 9)]], c); for (const a of [-7, -5, 4, 6]) line(g, [[x + a, y - 3], [x + a, y]], c); dot(g, x - 1, y - 11, 4, W); dot(g, x, y - 17, 2.2, W); g.fillStyle = D; g.fillRect(x - 4, y - 20, 8, 1); };
const sheep = (g, x, y, t, c = W) => { const h = Math.abs(Math.sin(t * 6)) * 2; dot(g, x - 3, y - 6 - h, 3.2, c); dot(g, x + 2, y - 7 - h, 3.4, c); dot(g, x + 5, y - 5 - h, 2.6, c); g.fillStyle = M; g.fillRect(x + 7, y - 9 - h, 3, 3); g.fillStyle = D; g.fillRect(x - 3, y - 3 - h, 1, 3); g.fillRect(x + 4, y - 3 - h, 1, 3); };
export const SCENES = {
  moulin: (g, t) => { ground(g, t); mill(g, 28, 28, 27, t * 1.2, M); mill(g, 132, 28, 27, t * 1.2 + 0.5, M); mill(g, 80, 28, 30, t * 1.7); },
  geant: (g, t) => { const k = Math.min(1, t * 0.9), s = k > 0.9 ? Math.sin(t * 30) * Math.max(0, 1.6 - t) : 0; ground(g, t); mill(g, 80 + s, 29, 30, t * 5, W, k); for (const m of [-1, 1]) line(g, [[80 + m * 6, 17], [80 + m * (6 + 18 * k), 14 - 6 * k], [80 + m * (10 + 22 * k), 2 + 8 * (1 - k) + 2 * Math.sin(t * 6 + m)]], W, 2); for (const [x, q] of [[22, 0.3], [138, 1.1]]) mill(g, x, 29, 24, t * 4 + q, M, k); },
  lance: (g, t) => { const x = ((t * 62) % 210) - 30; ground(g, t, 28, 40); mill(g, 132, 28, 28, t * 2.6, M); knight(g, Math.min(x, 104), 28, 1, t); if (x > 100) for (let i = 0; i < 9; i++) { const a = (i * Math.PI) / 4.5, r = 3 + (x - 100) * 0.2; dot(g, 131 + r * Math.cos(a), 14 + r * Math.sin(a), 1, W); } },
  chute: (g, t) => { const u = Math.min(1, t * 0.8), x = 104 - 52 * u, y = 20 - 26 * Math.sin(Math.PI * u) + 6 * u; ground(g, t); mill(g, 124, 28, 28, t * 3); g.save(); g.translate(x, y); g.rotate(-u * 7.2); knight(g, 0, 8, 1, 0); g.restore(); if (u === 1) for (let i = 0; i < 5; i++) dot(g, 46 + 6 * Math.cos(t * 5 + i * 1.26), 8 + 2 * Math.sin(t * 5 + i * 1.26), 1, W); },
  moutons: (g, t) => { ground(g, t, 28, 30); for (let i = 0; i < 8; i++) sheep(g, (((i * 25 + t * 26) % 200) + 200) % 200 - 18, 28 - (i % 2) * 5, t + i * 0.4, i % 2 ? M : W); },
  livres: (g, t) => { for (let i = 0; i < 11; i++) { const h = 16 + ((i * 7) % 9), f = i === 5 ? Math.min(1.3, (t % 3) * 0.8) : 0, x = 25 + i * 10; g.save(); g.translate(x + 8, 29); g.rotate(f); g.fillStyle = [W, M, D][i % 3]; g.fillRect(-8, -h, 8, h); g.fillStyle = '#000'; g.fillRect(-7, -h + 3, 6, 1); g.fillRect(-7, -5, 6, 1); g.restore(); } g.fillStyle = M; g.fillRect(16, 29, 128, 2); },
  plat: (g, t) => { const a = Math.cos(t * 2.4); g.save(); g.translate(80, 17); g.scale(Math.max(0.12, Math.abs(a)), 1); g.fillStyle = W; g.beginPath(); g.arc(0, 0, 13, 0.75, Math.PI * 2 - 0.05 + 0.2); g.lineTo(2, 0); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, 8, 0, 7); g.fill(); g.fillStyle = M; g.beginPath(); g.arc(0, 0, 6.5, 0, 7); g.fill(); g.restore(); for (let i = 0; i < 12; i++) { const q = (i * Math.PI) / 6 + t * 0.4; line(g, [[80 + 19 * Math.cos(q), 16 + 14 * Math.sin(q)], [80 + 29 * Math.cos(q), 16 + 22 * Math.sin(q)]], i % 2 ? D : M); } },
  auberge: (g, t) => { const k = Math.min(1, Math.max(0, t - 0.6)); ground(g, t); poly(g, [[56, 28], [56, 15], [104, 15], [104, 28]], M); poly(g, [[52, 15], [66, 8], [94, 8], [108, 15]], W); for (const x of [59, 95]) { const h = 14 * k; g.fillStyle = W; g.fillRect(x, 16 - h, 7, h); g.fillStyle = '#000'; if (k === 1) { g.fillRect(x + 2, 2, 1, 2); g.fillRect(x + 4, 2, 1, 2); g.fillStyle = M; g.fillRect(x + 3, 0, 5 + Math.sin(t * 8), 2); } } g.fillStyle = '#000'; g.beginPath(); g.arc(80, 24, 6, Math.PI, 0); g.fill(); g.fillRect(74, 24, 12, 4); g.fillStyle = Math.sin(t * 9) > -0.6 ? W : M; g.fillRect(62, 18, 4, 4); g.fillRect(94, 18, 4, 4); },
  ane: (g, t) => { ground(g, t, 28, 18); ass(g, 80, 28 - Math.abs(Math.sin(t * 5)), t); const o = Math.sin(t * 7); if (o > 0) for (let i = 1; i < 4; i++) { g.strokeStyle = M; g.beginPath(); g.arc(97, 19, 4 * i, -0.6, 0.6); g.stroke(); } },
  sierra: (g, t) => { for (let j = 0; j < 3; j++) { const p = [[0, 32]]; for (let x = 0; x <= COLS; x += 10) p.push([x, 26 - j * 6 - 7 * Math.abs(Math.sin((x + t * (12 - j * 4)) * 0.041 + j * 1.7))]); p.push([COLS, 32]); poly(g, p, [M, D, '#222'][j]); } knight(g, 80, 26, 1, t * 0.6); },
  cheval: (g, t) => { const y = 21 + 4 * Math.sin(t * 2); for (let i = 0; i < 7; i++) { const x = (((i * 31 - t * 46) % 200) + 200) % 200 - 20; dot(g, x, 6 + (i * 11) % 24, 3, D); dot(g, x + 5, 5 + (i * 11) % 24, 4, D); } knight(g, 74, y, 1, 0); dot(g, 66, y - 14, 3, M); for (let i = 0; i < 5; i++) dot(g, 58 - i * 7, y - 4 + 2 * Math.sin(t * 11 + i), 1.4 - i * 0.2, W); line(g, [[90, y - 16], [90, y - 21]], W); },
  dulcinee: (g, t) => { const x = 80, s = 1 + 0.03 * Math.sin(t * 3); for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8 + t * 0.3; line(g, [[x + 17 * Math.cos(a), 15 + 15 * Math.sin(a)], [x + 40 * Math.cos(a), 15 + 36 * Math.sin(a)]], i % 2 ? D : M); } g.fillStyle = M; g.beginPath(); g.ellipse(x, 14, 9 * s, 12 * s, 0, 0, 7); g.fill(); g.fillStyle = W; g.beginPath(); g.ellipse(x, 15, 6, 8, 0, 0, 7); g.fill(); g.fillStyle = '#000'; if (t % 3 < 2.8) { g.fillRect(x - 3, 13, 2, 1); g.fillRect(x + 2, 13, 2, 1); } g.fillRect(x - 1, 19, 3, 1); poly(g, [[x - 12, 32], [x - 5, 24], [x + 5, 24], [x + 12, 32]], W); },
  lune: (g, t) => { dot(g, 122, 10, 8, W); dot(g, 119, 8, 2, M); dot(g, 125, 12, 1.4, M); for (let i = 0; i < 3; i++) wave(g, 27 + i * 2, 0.8, t * 2 + i, D); const x = 22 + Math.min(34, t * 24); knight(g, x, 27, 1, t, M); knight(g, 160 - x + 4, 27, -1, t, W); circle(g, 122, 10, 11 + Math.sin(t * 2), D); },
};
export const attract = [['DON QUICHOTTE', 'PLAINES DE LA MANCHE · 1605'], ['UNE AILE PREND LA BILLE', 'ET LA JETTE DANS L’ARMET'], ['EN GARDE !', 'UN BATTEUR : IL CHARGE']];
export const cards = [
  ['LE GRAND MOULIN', 'Ses ailes montent la bille dans l’armet ;', 'le tir suivant paie triple.', 'La folie pleine, il se change en géant :', 'visez-le pour trois billes.'],
  ['LA LANCE', 'La lice retient la bille ; un batteur,', 'et Quichotte charge. Aile en bas : touché !', 'Trois romans l’arment.', 'Quatre moutons, la Sierra : deux billes.'],
];
// La Folía, seize mesures à trois temps ; douze cases par mesure.
const FOLIA = [
  0, _, _, _, 0, _, _, _, _, _, 2, _, -1, _, _, _, -1, _, _, _, _, _, _, _,
  0, _, _, _, 0, _, _, _, _, _, 2, _, -2, _, _, _, -2, _, _, _, _, _, _, _,
  3, _, _, _, 3, _, _, _, _, _, 5, _, 2, _, _, _, 2, _, _, _, _, _, _, _,
  3, _, _, _, 2, _, _, _, 0, _, _, _, -1, _, _, _, _, _, _, _, _, _, _, _,
  0, _, _, _, 7, _, _, 5, 3, _, 2, _, -1, _, _, _, 2, _, 4, _, 7, _, _, _,
  0, _, 2, _, 3, _, 5, _, 7, _, 3, _, 5, _, _, 3, 2, _, _, _, -2, _, _, _,
  3, _, 5, _, 7, _, 8, _, 10, _, 7, _, 5, _, _, 7, 5, _, 2, _, -2, _, _, _,
  3, _, _, _, 0, _, _, _, -1, _, _, _, 0, _, _, _, _, _, _, _, _, _, _, _,
];
const SPAIN = [[0, 'm'], [-5, 'M'], [0, 'm'], [-2, 'M'], [3, 'M'], [-2, 'M'], [0, 'm'], [-5, 'M'], [0, 'm'], [-5, 'M'], [0, 'm'], [-2, 'M'], [3, 'M'], [-2, 'M'], [-5, 'M'], [0, 'm']];
// Canario : six-huit et trois-quatre s'y disputent la mesure.
const CANARIO = [
  12, _, 14, 16, _, 14, 12, _, 11, 12, _, 7, 9, _, 11, 12, _, 9, 11, _, _, 7, _, _,
  12, _, 14, 16, _, 17, 19, _, 17, 16, _, 14, 12, _, 9, 11, _, 14, 12, _, _, _, _, _,
  4, _, 5, 7, _, 4, 5, _, 7, 9, _, 5, 7, _, 9, 11, _, 7, 12, _, 11, 9, _, 7,
  4, _, 5, 7, _, 12, 9, _, 5, 9, _, 12, 11, _, 7, 9, _, 11, 12, _, _, _, _, _,
];
const DANCE = [[0, 'M'], [5, 'M'], [0, 'M'], [-5, 'M'], [0, 'M'], [5, 'M'], [-5, 'M'], [0, 'M']];
// La Folía au galop : l'accord brisé, sans reprendre haleine.
const GALLOP = SPAIN.slice(0, 8).flatMap(([r, m]) => { const a = m === 'm' ? 3 : 4, q = r < 0 ? r + 12 : r; return [q, q + a, q + 7, q + 12, q + 7, q + a, q, q + 7, q + a, q + 7, q + 12, q + 7]; });
const slow = { per: 12, tune: FOLIA, chords: SPAIN, bassOn: { 0: 0, 8: 7 }, compOn: [4, 6, 8, 10], kick: [0], snare: [], hat: [] };
const run = { per: 12, bassOn: { 0: 0, 3: 7, 6: 12, 9: 7 }, compOn: [2, 4, 5, 8, 10, 11], kick: [0, 6], snare: [3, 9], hat: [0, 2, 3, 5, 6, 8, 9, 11] };
export const songs = {
  calme: { ...slow, speed: 300, lead: 'pluck', second: 'reed', secondUp: 0, up: 0, air: 0.6, comp: 0.26, compVoice: 'pluck', bass: 0.42, drum: 0.1 },
  mission: { ...run, tune: CANARIO, chords: DANCE, speed: 560, lead: 'pluck', second: 'flute', secondUp: 0, up: -2, air: 0.55, comp: 0.36, compVoice: 'pluck', bass: 0.6, drum: 0.46 },
  multi: { ...run, tune: GALLOP, chords: SPAIN.slice(0, 8), speed: 640, lead: 'pluck', second: 'reed', secondUp: 12, up: 2, air: 0.6, comp: 0.42, compVoice: 'pluck', bass: 0.8, drum: 0.85 },
  final: { ...slow, bassOn: run.bassOn, compOn: run.compOn, kick: [0, 4, 8], snare: [6, 10], hat: [0, 2, 4, 6, 8, 10], speed: 620, lead: 'brass', second: 'organ', secondUp: 12, up: 5, air: 0.75, comp: 0.5, bass: 0.9, drum: 1 },
  ouvert: { ...slow, speed: 300, lead: 'bell', up: 12, air: 0.9, comp: 0, bass: 0, drum: 0 },
};
void ROWS;
