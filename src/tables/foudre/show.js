// La Créature : afficheur, cartes et musique (ré mineur, orgue de chapelle et cordes pincées, marche d'orage).
import { COLS, D, M, ROWS, W, circle, dot, poly } from '../../dmd.js';
import { _ } from '../../music.js';

const line = (g, c, pts, w = 1) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.lineWidth = 1; };
const rnd = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const zig = (g, c, x0, y0, x1, y1, seed, w = 1, n = 7, amp = 7) => line(g, c, Array.from({ length: n + 1 }, (_, i) => { const u = i / n, k = i && i < n ? amp * (rnd(seed + i) - 0.5) * 2 : 0, L = Math.hypot(x1 - x0, y1 - y0); return [x0 + (x1 - x0) * u + (k * (y1 - y0)) / L, y0 + (y1 - y0) * u - (k * (x1 - x0)) / L]; }), w);
const heart = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 1.5, y - r * 0.3, x - r * 0.7, y - r * 1.4, x, y - r * 0.4); g.bezierCurveTo(x + r * 0.7, y - r * 1.4, x + r * 1.5, y - r * 0.3, x, y + r); g.fill(); };
const pine = (g, x, h, c) => { for (let i = 0; i < 3; i++) poly(g, [[x, 30 - h + i * h * 0.22], [x - 3 - i * 1.6, 30 - h * 0.6 + i * h * 0.22], [x + 3 + i * 1.6, 30 - h * 0.6 + i * h * 0.22]], c); g.fillStyle = c; g.fillRect(x - 0.5, 28, 1, 3); };
/** Un homme trop grand : manteau, cheveux longs. */
const giant = (g, x, y, k, c, step = 0) => { poly(g, [[x - 3 * k, y - 16 * k], [x + 3 * k, y - 16 * k], [x + 5 * k, y - 5 * k], [x - 5 * k, y - 5 * k]], c); line(g, c, [[x - 1.6 * k, y - 5 * k], [x - (2 + 2.4 * step) * k, y]], 1.8 * k); line(g, c, [[x + 1.6 * k, y - 5 * k], [x + (2 + 2.4 * step) * k, y]], 1.8 * k); dot(g, x, y - 19 * k, 2.6 * k, c); poly(g, [[x - 3.2 * k, y - 20 * k], [x, y - 23 * k], [x + 3.2 * k, y - 20 * k], [x + 3.6 * k, y - 14 * k], [x - 3.6 * k, y - 14 * k]], c); };
export const SCENES = {
  // La table, les deux boules, l'arc qui les joint.
  eclair: (g, t) => { const s = Math.floor(t * 11); for (const x of [30, 130]) { g.fillStyle = D; g.fillRect(x - 2, 12, 4, 20); for (let i = 0; i < 5; i++) g.fillRect(x - 4, 14 + i * 4, 8, 1); dot(g, x, 8, 5, M); } zig(g, W, 35, 8, 125, 8, s, 1.6, 12, 6); if (s % 3) zig(g, M, 35, 9, 125, 9, s + 50, 1, 12, 9); if (s % 5 === 0) { g.fillStyle = D; g.fillRect(0, 0, COLS, ROWS); zig(g, W, 80, 0, 74 + 12 * rnd(s), 32, s, 2.4, 6, 8); } },
  tombes: (g, t) => { dot(g, 132, 8, 6, D); dot(g, 135, 7, 5.4, '#000'); for (let i = 0; i < 7; i++) { const x = ((i * 27 - t * 6) % 189 + 189) % 189 - 14, h = 9 + 5 * rnd(i); g.fillStyle = i % 2 ? M : D; if (i % 3) { g.fillRect(x, 29 - h, 9, h); dot(g, x + 4.5, 29 - h, 4.5, i % 2 ? M : D); } else { g.fillRect(x + 3, 29 - h - 4, 2.4, h + 4); g.fillRect(x, 29 - h, 8.4, 2.4); } } g.fillStyle = D; g.fillRect(0, 29, COLS, 1); const x = 70 + 6 * Math.sin(t * 0.7), k = 0.5 + 0.5 * Math.sin(t * 7); line(g, W, [[x, 12], [x, 18]]); poly(g, [[x - 3, 18], [x + 3, 18], [x + 4, 25], [x - 4, 25]], k > 0.3 ? W : M); for (let i = 0; i < 10; i++) { const a = 0.4 + i * 0.26; if ((i + Math.floor(t * 5)) % 2) line(g, D, [[x + 7 * Math.cos(a), 21 + 7 * Math.sin(a)], [x + 13 * Math.cos(a), 21 + 9 * Math.sin(a)]]); } },
  organes: (g, t) => { const p = 1 + 0.16 * Math.max(0, Math.sin(t * 7)) ** 3; for (const x of [34, 80, 126]) { g.strokeStyle = M; g.strokeRect(x - 13, 4, 26, 25); g.fillStyle = M; g.fillRect(x - 14, 1, 28, 3); for (let i = 0; i < 3; i++) circle(g, x - 8 + 7 * i, 28 - ((t * 8 + i * 9 + x) % 22), 1, D); } for (let i = 0; i < 4; i++) { g.strokeStyle = W; g.beginPath(); g.ellipse(34 - 6 + i * 4, 16 + Math.sin(t * 2), 3, 6, 0.2, 0, 7); g.stroke(); } heart(g, 80, 17, 7 * p, W); const e = 126 + 3 * Math.sin(t * 1.3); circle(g, 126, 17, 8, M); dot(g, e, 17, 4, W); dot(g, e, 17, 1.8, '#000'); },
  fiancee: (g, t) => { for (let i = 0; i < 14; i++) { const x = 80 + (i - 6.5) * 3.2, s = 1.5 * Math.sin(t * 2 + i * 0.7); line(g, i % 3 ? M : W, [[80 + (i - 6.5) * 0.7, 3], [x + s, 31]]); } dot(g, 80, 8, 5, W); g.fillStyle = '#000'; const o = (t * 0.6) % 2 > 1.2; g.fillRect(77, 7, 2, o ? 2 : 1); g.fillRect(82, 7, 2, o ? 2 : 1); const s = Math.floor(t * 9); zig(g, W, 16, 4, 70, 9, s, 1, 8, 4); zig(g, W, 144, 4, 90, 9, s + 9, 1, 8, 4); for (const x of [14, 146]) { dot(g, x, 4, 3.4, M); g.fillStyle = D; g.fillRect(x - 1.5, 8, 3, 24); } },
  glace: (g, t) => { for (const [x, h] of [[8, 9], [34, 15], [58, 7], [96, 12], [128, 18], [150, 10]]) poly(g, [[x - h, 26], [x - 2, 26 - h], [x + 3, 26 - h * 0.6], [x + h, 26]], D); g.fillStyle = M; g.fillRect(0, 26, COLS, 1); for (let i = 0; i < 5; i++) line(g, D, [[i * 36 - ((t * 8) % 36), 27], [i * 36 + 12 - ((t * 8) % 36), 31]]); giant(g, 118, 26, 0.75, W, Math.sin(t * 6)); const x = 30; line(g, M, [[x - 9, 26], [x + 9, 26], [x + 12, 23]], 1.5); dot(g, x, 20, 2, M); line(g, M, [[x, 21], [x - 1, 25]], 2.5); for (let i = 0; i < 3; i++) dot(g, x + 18 + i * 6, 24 + Math.sin(t * 14 + i), 1.7, M); g.fillStyle = W; for (let i = 0; i < 40; i++) g.fillRect((rnd(i) * 190 - t * (26 + 20 * rnd(i + 9)) % 190 + 190) % 190 - 15, (rnd(i + 3) * 40 + t * 12 * (1 + rnd(i))) % 32, 1, 1); },
  foule: (g, t) => { poly(g, [[60, 31], [66, 8], [74, 8], [74, 3], [80, -1], [86, 3], [86, 8], [94, 8], [100, 31]], D); g.fillStyle = Math.sin(t * 9) > 0 ? W : M; g.fillRect(78, 8, 4, 6); for (let i = 0; i < 12; i++) { const x = (i * 15 + t * (i % 2 ? 9 : 6)) % 178 - 9, y = 27 + 2 * Math.sin(t * 5 + i); dot(g, x, y, 2.3, M); g.fillStyle = M; g.fillRect(x - 2.5, y + 2, 5, 6); line(g, M, [[x + 3, y + 3], [x + 5, y - 7]]); if (i % 3 < 2) { const f = 2 + Math.sin(t * 17 + i * 3); dot(g, x + 5, y - 9, 1.8, W); poly(g, [[x + 3.4, y - 9], [x + 6.6, y - 9], [x + 5 + Math.sin(t * 11 + i), y - 13 - f]], W); } else for (const q of [-1.4, 0, 1.4]) line(g, W, [[x + 5 + q, y - 7], [x + 5 + q, y - 11]]); } },
  // Il se lève : la paupière d'abord.
  creature: (g, t) => { const o = Math.min(1, (t % 5) * 0.9), s = Math.floor(t * 10); g.strokeStyle = M; g.beginPath(); g.ellipse(80, 16, 30, 0.6 + 13 * o, 0, 0, 7); g.stroke(); if (o > 0.2) { const x = 80 + 9 * Math.sin(t * 1.4); g.save(); g.beginPath(); g.ellipse(80, 16, 29, 13 * o, 0, 0, 7); g.clip(); dot(g, x, 16, 10, M); for (let i = 0; i < 18; i++) { const a = i * 0.349; line(g, D, [[x + 5 * Math.cos(a), 16 + 5 * Math.sin(a)], [x + 10 * Math.cos(a), 16 + 10 * Math.sin(a)]]); } circle(g, x, 16, 10, W); dot(g, x, 16, 4.5, '#000'); dot(g, x - 3, 12.5, 1.6, W); g.restore(); } for (let i = 0; i < 6; i++) { const x = 30 + i * 4; line(g, D, [[x - 10, 10 + i * 2.5], [x - 4, 7 + i * 2.5]]); } line(g, M, [[16, 8], [44, 24]]); if (s % 4 < 2) { zig(g, W, 0, 3 + 20 * rnd(s), 48, 15, s, 1, 6, 5); zig(g, W, 160, 3 + 20 * rnd(s + 4), 112, 15, s + 30, 1, 6, 5); } },
  aurore: (g, t) => { for (let i = 0; i < 26; i++) { const x = i * 6.4, h = 8 + 7 * Math.sin(i * 0.5 + t) + 3 * Math.sin(i * 1.3 - t * 2); line(g, i % 2 ? M : D, [[x, 2 + 3 * Math.sin(i * 0.4 + t)], [x + 4, 4 + h]], 2); } g.fillStyle = M; g.fillRect(0, 27, COLS, 1); giant(g, 80 + t * 5, 27, 0.6, W, Math.sin(t * 4)); },
};
export const attract = [['LA CRÉATURE', 'INGOLSTADT · 1818'], ['CHARGEZ LES BOBINES', 'ET DONNEZ-LUI LA FOUDRE']];
export const cards = [
  ['LA TABLE', 'Les deux rampes chargent les bobines.', 'Le levier ouvre l’allée : couchez la bille,', 'elle monte dans l’orage. Bobines pleines :', 'elle redescend triple. Il vit !'],
  ['LA CRYPTE', 'Elle donne les missions. Trois organes :', 'la fiancée attend aux bocaux.', 'Le cœur s’emballe à 120.', 'Six missions : il vous attend au pôle.'],
];
// Airs originaux, en ré mineur ; huit cases par mesure.
const VIGIL = [
  0, _, _, _, 7, _, _, _, 8, _, 7, _, 3, _, 2, _, 5, _, _, _, 8, _, 7, 5, 7, _, _, _, _, _, _, _,
  0, _, _, _, 12, _, _, _, 10, _, 8, _, 7, _, 5, _, 3, _, 5, _, 2, _, -1, _, 0, _, _, _, _, _, _, _,
];
const STORM = [
  0, 3, 7, 12, 11, 8, 7, 3, 2, 5, 8, 11, 14, _, 11, 8, 0, 3, 7, 12, 15, _, 14, 12, 11, _, 8, 7, 7, _, _, _,
  5, 8, 12, 17, 15, 12, 8, 5, 3, 7, 12, 15, 14, 12, 7, 3, 2, 3, 5, 8, 7, 5, 3, 2, 0, _, 7, _, 12, _, _, _,
];
const CH1 = [[0, 'm'], [-4, 'M'], [5, 'm'], [-5, 'M'], [0, 'm'], [3, 'M'], [2, 'd'], [0, 'm']], CH2 = [[0, 'm'], [2, 'd'], [0, 'm'], [-5, 'M'], [5, 'm'], [0, 'm'], [-5, 'M'], [0, 'm']];
const base = { per: 8, bassOn: { 0: 0, 3: 7, 4: 0, 7: -1 }, compOn: [2, 6], kick: [0, 4], snare: [2, 6], hat: [0, 2, 4, 6] };
export const songs = {
  calme: { ...base, speed: 216, tune: VIGIL, chords: CH1, lead: 'organ', air: 0.6, comp: 0.25, compVoice: 'pluck', bass: 0.6, drum: 0.1 },
  ouvert: { ...base, speed: 216, tune: VIGIL, chords: CH1, lead: 'bell', up: 12, air: 0.8, comp: 0, bass: 0, drum: 0 },
  mission: { ...base, speed: 380, tune: STORM, chords: CH2, lead: 'pluck', second: 'reed', secondUp: 12, air: 0.65, comp: 0.35, bass: 0.75, drum: 0.6 },
  multi: { ...base, speed: 470, tune: STORM, chords: CH2, lead: 'organ', second: 'brass', secondUp: -12, air: 0.7, comp: 0.4, bass: 0.9, drum: 1 },
  final: { ...base, speed: 500, tune: STORM, chords: CH2, lead: 'brass', second: 'theremin', secondUp: 12, air: 0.8, comp: 0.5, bass: 0.95, drum: 1, up: 2 },
};
void heart;
