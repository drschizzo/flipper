// Pluie de néons : afficheur, cartes, musique de secours (nappes, basse pulsée, arpèges ; quatre temps droits).
import { COLS, D, M, ROWS, W, circle, dot, poly } from '../../dmd.js';
import { _ } from '../../music.js';
import { sign } from './look.js';

const rain = (g, t, n = 40, c = D) => { g.strokeStyle = c; for (let i = 0; i < n; i++) { const x = (i * 47.3) % COLS, y = (i * 19.7 + t * 90) % (ROWS + 8) - 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 1, y + 5); g.stroke(); } };
const glyph = (g, seed, x, y, s, c = W) => { g.strokeStyle = c; g.lineWidth = 1.4; for (const l of sign(seed)) { g.beginPath(); l.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](x + a * s, y + (1 - b) * s)); g.stroke(); } g.lineWidth = 1; };
const towers = (g, t, c = '#1c1c1c') => { for (let i = 0; i < 12; i++) { const h = 10 + ((i * 37) % 17), x = i * 14; g.fillStyle = c; g.fillRect(x, ROWS - h, 11, h); g.fillStyle = D; for (let a = 0; a < 3; a++) for (let b = 0; b < h / 4 - 1; b++) if ((a * 5 + b * 3 + i + Math.floor(t * 0.7)) % 4 === 0) g.fillRect(x + 2 + a * 3, ROWS - h + 3 + b * 4, 1.6, 2); } };
const cab = (g, x, y, s = 1, c = W) => { poly(g, [[x - 13 * s, y], [x - 11 * s, y - 4 * s], [x - 5 * s, y - 5 * s], [x - 2 * s, y - 9 * s], [x + 6 * s, y - 9 * s], [x + 9 * s, y - 5 * s], [x + 13 * s, y - 3 * s], [x + 13 * s, y]], c); g.fillStyle = '#000'; g.fillRect(x - s, y - 8 * s, 3 * s, 3 * s); g.fillRect(x + 3 * s, y - 8 * s, 3.4 * s, 3 * s); g.fillStyle = M; g.fillRect(x - 9 * s, y + 1, 5 * s, 1.6); g.fillRect(x + 4 * s, y + 1, 5 * s, 1.6); };
export const SCENES = {
  pluie: (g, t) => { towers(g, t); glyph(g, 3, 8, 6 + Math.sin(t * 3) * 0.4, 17, Math.sin(t * 23) > -0.8 ? W : D); glyph(g, 21, 135, 6, 17, Math.sin(t * 17 + 1) > -0.85 ? W : D); rain(g, t, 60, M); },
  nouilles: (g, t) => { for (const x of [20, 140]) { poly(g, [[x - 15, 17], [x + 15, 17], [x + 9, 30], [x - 9, 30]], M); g.fillStyle = '#000'; for (let i = -2; i < 3; i++) g.fillRect(x + i * 5 - 1, 20, 2.5, 2.5); g.strokeStyle = W; for (let i = 0; i < 4; i++) { g.beginPath(); for (let y = 0; y < 17; y++) g.lineTo(x - 7 + i * 4.5 + 1.5 * Math.sin(y * 0.6 + t * 6 + i), y); g.stroke(); } } },
  code: (g, t) => { for (let i = 0; i < 27; i++) { const v = 14 + ((i * 29) % 23), y0 = (t * v + i * 17) % 46; for (let j = 0; j < 6; j++) { const y = y0 - j * 5; if (y < -4 || y > 32) continue; g.fillStyle = j ? (j < 3 ? M : D) : W; g.fillRect(i * 6 + 1, y, (i * 7 + j * 5 + Math.floor(t * 6)) % 3 + 1.5, 3); } } },
  course: (g, t) => { for (let i = 0; i < 9; i++) { const x = 170 - ((t * 70 + i * 26) % 230) + 20, h = 6 + ((i * 41) % 9); g.fillStyle = '#242424'; g.fillRect(x, ROWS - h, 20, h); g.fillStyle = M; g.fillRect(x, ROWS - h, 20, 1); } const k = (t * 1.6) % 1, y = 17 - 13 * Math.sin(Math.PI * k), x = 26; dot(g, x, y, 2.3, W); g.strokeStyle = W; const s = Math.sin(t * 13) * 4; for (const [a, b, c, e] of [[x, y + 2, x - 2, y + 8], [x - 2, y + 8, x - 5 + s, y + 12], [x - 2, y + 8, x + 3 - s, y + 12], [x - 1, y + 4, x + 5, y + 5 - s * 0.4], [x - 1, y + 4, x - 6, y + 5 + s * 0.4]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, e); g.stroke(); } },
  marche: (g, t) => { for (let i = 0; i < 9; i++) { const x = 9 + i * 18 + Math.sin(t * 2 + i) * 1.5, y = 9 + (i % 2) * 6; g.strokeStyle = D; g.beginPath(); g.moveTo(9 + i * 18, 0); g.lineTo(x, y - 6); g.stroke(); g.fillStyle = (i + Math.floor(t * 4)) % 3 ? M : W; g.beginPath(); g.ellipse(x, y, 5.5, 6, 0, 0, 7); g.fill(); g.fillStyle = '#000'; for (let q = -1; q < 2; q++) g.fillRect(x - 5, y + q * 3 - 0.4, 10, 0.8); } },
  fantome: (g, t) => { for (const s of [0, 1]) { const x = s ? 140 : 20, j = Math.sin(t * 40) > 0.8 ? 3 : 0; for (let y = 1; y < 31; y += 2) { const w = 9 * Math.sin(Math.min(1, y / 15) * 1.6) + (y > 22 ? 5 : 0); g.fillStyle = (y + Math.floor(t * 12)) % 6 < 2 ? W : M; g.fillRect(x - w + (y > 12 && y < 18 ? j : 0), y, 2 * w, 1.2); } dot(g, x - 4, 12, 2, '#000'); dot(g, x + 4, 12, 2, '#000'); } },
  taxi: (g, t) => { rain(g, t, 26); cab(g, ((t * 70) % 230) - 30, 14, 1); cab(g, 190 - ((t * 48) % 230), 28, 0.9, M); },
  ascenseur: (g, t) => { for (const x of [12, 132]) { g.strokeStyle = D; g.strokeRect(x + 0.5, 0.5, 15, 31); for (let i = 1; i < 4; i++) { g.fillStyle = D; g.fillRect(x, i * 8, 16, 1); } const y = 24 - ((t * 11) % 25); g.fillStyle = W; g.fillRect(x + 2, y, 12, 7); dot(g, x + 8, y + 3.5, 2, '#000'); for (let i = 0; i < 3; i++) poly(g, [[x + 20, 27 - i * 9 - (t * 12) % 9], [x + 26, 27 - i * 9 - (t * 12) % 9], [x + 23, 23 - i * 9 - (t * 12) % 9]], M); } },
  tour: (g, t) => { towers(g, t); for (const x of [22, 138]) { poly(g, [[x - 11, 32], [x - 9, 6], [x + 9, 6], [x + 11, 32]], '#333'); for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) { g.fillStyle = (r * 3 + c * 5 + Math.floor(t * 5)) % 4 ? D : W; g.fillRect(x - 7 + c * 4, 9 + r * 4, 2.4, 2.2); } dot(g, x, 4, 2.4 + Math.sin(t * 8), W); g.fillStyle = M; g.fillRect(x - 0.5, 0, 1, 5); } },
  drone: (g, t) => { for (const x of [22, 138]) { const y = 10 + Math.sin(t * 4 + x) * 1.5; g.fillStyle = W; g.fillRect(x - 6, y, 12, 4); g.strokeStyle = M; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + s * 6, y + 1); g.lineTo(x + s * 13, y - 3); g.stroke(); const w = 7 * Math.abs(Math.sin(t * 40)); g.fillStyle = W; g.fillRect(x + s * 13 - w, y - 5, 2 * w, 1.2); } dot(g, x, y + 10, 4, M); poly(g, [[x - 2, y + 4], [x + 2, y + 4], [x + 5, y + 8], [x - 5, y + 8]], D); } },
};
void circle;
export const attract = [['PLUIE DE NÉONS', 'MÉGAPOLE · NIVEAU 0 · 2099'], ['UNE TOUR, TROIS ÉTAGES', 'LES BATTEURS CHOISISSENT'], ['LE MUR CÈDE BLOC PAR BLOC', 'LE NOYAU EST DERRIÈRE']];
export const cards = [
  ['LA TOUR', 'Entrez : la cabine monte la bille.', 'Chaque voyage ouvre un étage de plus,', 'et les batteurs choisissent où descendre.', 'Au troisième, la course des toits.'],
  ['LE MUR DE DONNÉES', 'Trois coups abattent un bloc et son voisin.', 'Par la brèche, filez jusqu’au noyau,', 'et le réseau lâche trois billes.', 'Six contrats, et la tour s’éveille.'],
];
// Air original, en la mineur ; seize cases par mesure.
const DRIFT = [
  12, _, _, _, _, _, 7, _, _, _, 10, _, 7, _, _, _, 15, _, _, _, _, _, 14, _, _, _, 10, _, _, _, _, _,
  12, _, _, _, _, _, 8, _, _, _, 7, _, 3, _, _, _, 5, _, _, _, 7, _, _, _, 10, _, _, _, _, _, _, _,
];
const RUSH = [
  12, _, 12, _, 15, _, 12, _, 10, _, 12, _, _, _, 7, _, 15, _, 15, _, 19, _, 17, _, 15, _, 14, _, 10, _, _, _,
  12, _, 12, _, 15, _, 12, _, 10, _, 8, _, _, _, 7, _, 5, _, 7, _, 10, _, 12, _, 14, _, 15, _, 17, _, 14, _,
];
const CH = [[0, 'm'], [3, 'M'], [-4, 'M'], [-2, 'M']];
const base = { per: 16, chords: CH, bassOn: { 0: 0, 2: 0, 4: 12, 6: 0, 8: 0, 10: 7, 12: 12, 14: 10 }, compOn: [2, 6, 10, 14], kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14] };
export const songs = {
  ouvert: { ...base, speed: 300, tune: DRIFT, lead: 'theremin', air: 0.4, comp: 0, bass: 0.35, drum: 0 },
  calme: { ...base, speed: 380, tune: DRIFT, lead: 'theremin', second: 'bell', secondUp: 12, air: 0.45, comp: 0.2, compVoice: 'organ', bass: 0.65, drum: 0.2, snare: [12] },
  mission: { ...base, speed: 480, tune: RUSH, lead: 'pluck', second: 'bell', secondUp: 12, air: 0.6, comp: 0.24, bass: 0.9, drum: 0.6 },
  multi: { ...base, speed: 560, tune: RUSH, lead: 'organ', second: 'pluck', secondUp: 12, air: 0.65, comp: 0.4, bass: 1, drum: 0.95, up: 2 },
  final: { ...base, speed: 610, tune: RUSH, lead: 'organ', second: 'brass', secondUp: -12, air: 0.75, comp: 0.5, bass: 1, drum: 1, up: 5 },
};
