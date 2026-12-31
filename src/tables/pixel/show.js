// Une pièce de plus : afficheur, cartes et musique (trois voix de puce, arpèges et basse qui galope).
import { COLS, D, M, ROWS, W, circle } from '../../dmd.js';
import { _ } from '../../music.js';
import { SPRITES } from './sprites.js';

const draw = (g, name, x, y, s, c, flip = false) => SPRITES[name].forEach((l, j) => [...l].forEach((q, i) => { if (q === '.' || q === 'k') return; g.fillStyle = q === 'w' || q === 'r' ? W : c; g.fillRect(Math.round(x + (flip ? l.length - 1 - i : i) * s), Math.round(y + j * s), s, s); }));
const h = (i) => { const v = Math.sin(i * 91.7 + 3.1) * 4375.85; return v - Math.floor(v); };
export const SCENES = {
  envahisseurs: (g, t) => { const k = Math.floor(t * 3), dx = [0, 5, 10, 15, 10, 5][k % 6]; for (let i = 0; i < 9; i++) draw(g, i % 2 ? 'voilier' : 'guetteur', 4 + dx + i * 16, 3 + (k % 2) + Math.min(8, t * 2), 1, i % 2 ? M : W); const x = 80 + 50 * Math.sin(t * 1.4); g.fillStyle = W; g.fillRect(x - 5, 28, 11, 3); g.fillRect(x - 1, 25, 3, 3); g.fillRect(x, 24 - ((t * 60) % 24), 1, 4); },
  piece: (g, t) => { const c = Math.cos(t * 4), w = 10 * Math.abs(c) + 1, y = 14 - 3 * Math.abs(Math.sin(t * 3)); g.fillStyle = W; g.beginPath(); g.ellipse(80, y, w, 11, 0, 0, 7); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.ellipse(80, y, w * 0.72, 8, 0, 0, 7); g.fill(); g.fillStyle = W; g.fillRect(80 - w * 0.12, y - 5, Math.max(1, w * 0.24), 10); g.fillStyle = D; g.fillRect(56, 28, 48, 2); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const u = (t * 0.9 + i / 4) % 1; g.fillStyle = u < 0.5 ? M : D; g.fillRect(80 + s * (18 + 56 * u), 13, 3, 3); } },
  mur: (g, t) => { for (let j = 0; j < 4; j++) for (let i = 0; i < 16; i++) if (h(i + j * 16) > (t * 0.22) % 1) { g.fillStyle = [D, M, M, W][j]; g.fillRect(i * 10 + (j % 2) * 5 - 4, j * 4 + 1, 9, 3); } const u = (v, n) => Math.abs(((v / n) % 2) - 1) * n, x = u(t * 85, 156), y = 17 + u(t * 50, 10); g.fillStyle = W; g.fillRect(x, y, 3, 3); g.fillRect(Math.max(0, Math.min(138, x - 10)), 29, 22, 2); },
  labyrinthe: (g, t) => { g.strokeStyle = D; for (let j = 0; j < 4; j++) for (let i = 0; i < 20; i++) { const x = i * 8 + 0.5, y = j * 8 + 0.5; g.beginPath(); if (h(i * 5 + j * 41) < 0.5) { g.moveTo(x, y); g.lineTo(x + 8, y); } else { g.moveTo(x, y); g.lineTo(x, y + 8); } g.stroke(); } const x = (t * 34) % 190 - 14; draw(g, 'sou', x, 11, 1, W); draw(g, 'bogue', x - 26, 12 + Math.floor(t * 6) % 2, 1, M); },
  plateformes: (g, t) => { const f = (n, x) => 11 + n * 9 + (n % 2 ? -1 : 1) * (x - 80) * 0.03; for (let n = 0; n < 3; n++) for (let i = 0; i < 27; i++) { g.fillStyle = i % 2 ? M : D; g.fillRect(i * 6, f(n, i * 6), 5, 2); } const q = (t * 0.7) % 3, n = Math.floor(q), x = n % 2 ? 146 - (q - n) * 140 : 6 + (q - n) * 140; g.fillStyle = W; g.beginPath(); g.arc(x, f(n, x) - 3 - 5 * Math.max(0, Math.sin(t * 8)), 3, 0, 7); g.fill(); },
  serpent: (g, t) => { const at = (s) => [((s * 30) % 190) - 15, 16 + 8 * Math.sign(Math.sin(s * 2.1))]; for (let i = 22; i >= 0; i--) { const s = Math.floor((t - i * 0.12 + 9) * 7) / 7, [x, y] = at(s); g.fillStyle = i ? (i % 2 ? M : D) : W; g.fillRect(Math.round(x / 5) * 5, Math.round(y / 5) * 5, 4, 4); } g.fillStyle = W; if ((t * 6) % 2 < 1.3) g.fillRect(130, 10, 4, 4); },
  bolide: (g, t) => { for (let y = 10; y < ROWS; y++) { const d = 24 / (y - 8), w = 74 / d, m = 80 + 22 * Math.sin(t) * (1 - 1 / d) * 0.6, k = Math.floor(d * 4 + t * 12) % 2; g.fillStyle = k ? D : '#1a1a1a'; g.fillRect(0, y, COLS, 1); g.fillStyle = k ? W : M; g.fillRect(m - w * 1.1, y, w * 2.2, 1); g.fillStyle = '#000'; g.fillRect(m - w, y, w * 2, 1); if (k) { g.fillStyle = M; g.fillRect(m - 1, y, 2, 1); } } draw(g, 'bolide', 70 + 14 * Math.sin(t * 1.6), 21, 2, W); },
  joueurs: (g, t) => { for (let i = 0; i < 3; i++) draw(g, 'sou', 36 + i * 36, 6 - 4 * Math.abs(Math.sin(t * 6 + i)), 2, [M, W, M][i]); g.fillStyle = D; g.fillRect(24, 28, 112, 2); },
  corrompu: (g, t) => { const k = Math.floor(t * 10); draw(g, 'roi', 65 + (k % 3), 1, 3, W); for (let i = 0; i < 44; i++) { g.fillStyle = [W, M, D, '#000'][Math.floor(h(k + i) * 4)]; g.fillRect(Math.floor(h(k + i * 7) * 40) * 4, Math.floor(h(k * 3 + i) * 8) * 4, 4 + 8 * Math.floor(h(i + k) * 3), 4); } },
};
export const attract = [['UNE PIÈCE DE PLUS', 'SALLE D’ARCADE · 1982'], ['CASSEZ LE MUR', 'LA BORNE JOUE À TROIS'], ['LES BATTEURS TOURNENT', 'LE LABYRINTHE ET LE SERPENT']];
export const cards = [
  ['LA BORNE', 'Démolissez le mur, brique à brique.', 'Derrière, la borne avale la bille.', 'Trois billes : trois joueurs !', 'La fente donne les missions.'],
  ['LES BATTEURS', 'Ils tournent les aiguilles du labyrinthe,', 'font sauter la bille au fond,', 'et mènent le serpent à la manette :', 'gauche, droite, sans se mordre.'],
];
// Huit croches par mesure ; un thème, une réponse, un pont en majeur.
const THEME = [
  0, _, 7, _, 12, 10, 7, _, 3, _, 7, 5, 3, _, 2, _, 0, _, 7, _, 12, 14, 15, _, 14, _, 10, _, 7, _, _, _,
  8, _, 12, _, 15, 14, 12, _, 10, _, 14, 12, 10, _, 7, _, 8, 7, 5, _, 3, 5, 7, _, 11, _, 14, _, 11, _, _, _,
  3, _, 7, _, 10, _, 15, _, 14, 12, 10, _, 12, _, _, _, 8, _, 12, _, 15, _, 20, _, 19, 17, 15, _, 17, _, _, _,
  12, 11, 12, _, 15, _, 12, _, 10, 9, 10, _, 14, _, 10, _, 8, 7, 8, _, 12, _, 8, _, 7, _, 11, _, 12, _, _, _,
];
const CHORDS = [[0, 'm'], [3, 'M'], [0, 'm'], [-2, 'M'], [-4, 'M'], [-2, 'M'], [5, 'm'], [-5, 'M'], [3, 'M'], [-2, 'M'], [-4, 'M'], [5, 'm'], [0, 'm'], [-2, 'M'], [-4, 'M'], [-5, 'M']];
const chip = { per: 8, tune: THEME, chords: CHORDS, bassOn: { 0: 0, 2: 12, 3: 0, 4: 7, 6: 12, 7: 7 }, compOn: [1, 3, 5, 7], compVoice: 'pluck', kick: [0, 4], snare: [2, 6], hat: [1, 3, 5, 7] };
export const songs = {
  calme: { ...chip, speed: 392, lead: 'bell', air: 0.42, comp: 0.2, bass: 0.48, drum: 0.22 },
  mission: { ...chip, speed: 520, lead: 'pluck', second: 'bell', secondUp: 12, air: 0.6, comp: 0.3, bass: 0.7, drum: 0.6 },
  multi: { ...chip, speed: 610, lead: 'reed', second: 'bell', secondUp: 12, up: 2, air: 0.6, comp: 0.42, bass: 0.85, drum: 0.95 },
  final: { ...chip, speed: 660, lead: 'brass', second: 'reed', secondUp: 12, up: 5, air: 0.7, comp: 0.5, bass: 0.95, drum: 1 },
  ouvert: { ...chip, speed: 392, lead: 'bell', up: 12, air: 0.8, comp: 0, bass: 0, drum: 0 },
};
void circle;
