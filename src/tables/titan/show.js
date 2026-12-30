// Cap sur Titan : afficheur, cartes et musique (thérémine et section de cuivres, à quatre temps).
import { COLS, D, M, ROWS, W, circle, dot, poly } from '../../dmd.js';
import { _ } from '../../music.js';
import { calme as cafe } from '../comptoir/air.js';

const stars = (g, t, v = 20) => { for (let i = 0; i < 46; i++) { const z = 1 + (i % 3); g.fillStyle = z === 3 ? M : D; g.fillRect((((i * 53.7 - t * v * z) % COLS) + COLS) % COLS, (i * 17.3) % ROWS, 1, 1); } };
const ship = (g, x, y, s, a, t) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); poly(g, [[-3, 9], [0, 14 + 4 * Math.sin(t * 40)], [3, 9]], M); poly(g, [[0, -12], [3.6, -5], [4, 4], [3, 8], [-3, 8], [-4, 4], [-3.6, -5]], W); for (const m of [-1, 1]) poly(g, [[m * 3, 2], [m * 8, 7], [m * 8, 12], [m * 3, 8]], M); dot(g, 0, -2, 1.8, '#000'); g.restore(); };
const ringed = (g, x, y, r, t) => { dot(g, x, y, r, M); g.strokeStyle = W; g.lineWidth = 2; g.save(); g.translate(x, y); g.rotate(-0.3); g.beginPath(); g.ellipse(0, 0, r * 2, r * 0.55, 0, -0.35, Math.PI + 0.35); g.stroke(); g.restore(); g.lineWidth = 1; for (let i = 0; i < 4; i++) { const a = t * 1.4 + i * 1.57; dot(g, x + r * 2.6 * Math.cos(a), y + r * 0.9 * Math.sin(a), 1, W); } };
export const SCENES = {
  fusee: (g, t) => { stars(g, t, 30); ship(g, 22, 40 - Math.min(26, t * t * 9), 1.1, 0, t); ship(g, 138, 40 - Math.min(26, t * t * 9), 1.1, 0, t); for (let i = 0; i < 20; i++) dot(g, (i % 2 ? 22 : 138) + Math.sin(i * 5) * (4 + t * 9), 32 - (i % 5), 2.4, D); },
  trou: (g, t) => { for (let i = 0; i < 130; i++) { const u = (i / 130 + t * 0.35) % 1, r = 78 * (1 - u) ** 1.4 + 4, a = i * 2.4 + 9 * u; dot(g, 80 + r * Math.cos(a), 16 + r * 0.36 * Math.sin(a), 0.7 + u, u > 0.6 ? W : u > 0.3 ? M : D); } dot(g, 80, 16, 5, '#000'); },
  saturne: (g, t) => { stars(g, t, 8); ringed(g, 80, 16, 10, t); ringed(g, 24, 10, 4, -t); ringed(g, 136, 22, 4, t * 1.3); },
  orbite: (g, t) => { stars(g, t, 5); dot(g, 80, 16, 7, M); g.strokeStyle = D; for (const [a, b] of [[34, 10], [58, 13]]) { g.beginPath(); g.ellipse(80, 16, a, b, 0, 0, 7); g.stroke(); } dot(g, 80 + 34 * Math.cos(t * 2.6), 16 + 10 * Math.sin(t * 2.6), 2.2, W); dot(g, 80 + 58 * Math.cos(-t * 1.6), 16 + 13 * Math.sin(-t * 1.6), 2.2, W); },
  meteores: (g, t) => { stars(g, t, 12); for (let i = 0; i < 9; i++) { const x = (i * 43 + t * -70) % 210, X = x < -20 ? x + 210 : x, y = (i * 23) % 30 + 1, r = 2 + (i % 3) * 1.6; g.strokeStyle = D; g.beginPath(); g.moveTo(X, y); g.lineTo(X + 16, y - 5); g.stroke(); dot(g, X, y, r, i % 2 ? W : M); dot(g, X - r * 0.3, y, r * 0.3, '#000'); } },
  carburant: (g, t) => { for (const x of [14, 124]) { g.strokeStyle = M; g.strokeRect(x + 0.5, 2.5, 22, 27); const h = Math.min(24, (t * 14) % 30); g.fillStyle = M; g.fillRect(x + 2, 28 - h, 19, h); } for (let i = 0; i < 5; i++) { const a = t * 11; g.fillStyle = i % 2 ? M : W; g.fillRect(48 + i * 14, 16 - 11 * Math.abs(Math.cos(a + i * 0.6)), 10, 22 * Math.abs(Math.cos(a + i * 0.6))); } },
  robot: (g, t) => { const b = Math.floor(t * 4) % 2, x = 80 + 6 * Math.sin(t * 2); g.fillStyle = M; g.fillRect(x - 9, 13, 18, 12); g.fillRect(x - 7, 26, 5, 6); g.fillRect(x + 2, 26, 5, 6); g.fillStyle = W; g.fillRect(x - 6, 3, 12, 9); g.fillStyle = '#000'; g.fillRect(x - 4, 6, 3, 3); g.fillRect(x + 1, 6, 3, 3); g.fillStyle = M; g.fillRect(x - 14, 14 + b * 3, 4, 8); g.fillRect(x + 10, 17 - b * 3, 4, 8); for (let i = 0; i < 3; i++) circle(g, x, 1, 5 + ((t * 24 + i * 12) % 36), D); },
  rendezvous: (g, t) => { stars(g, t, 16); const u = Math.min(1, t / 2.4); ship(g, 20 + 46 * u, 16, 1, Math.PI / 2, t); ringed(g, 140 - 40 * u, 16, 7, t); },
  titan: (g, t) => { dot(g, 80, 74, 56, D); for (let i = 0; i < 6; i++) circle(g, 42 + i * 15, 27 + (i % 2) * 2, 3, '#000'); ringed(g, 134, 9, 5, t); ship(g, 80, Math.min(9, -12 + t * 9), 0.95, 0, t); },
};
export const attract = [['CAP SUR TITAN', 'ASTRONAUTIQUE POPULAIRE'], ['LE TROU NOIR GARDE LES BILLES', 'LA TROISIÈME FAIT TOUT SORTIR']];
export const cards = [
  ['LE TROU NOIR', 'La rampe de droite y jette la bille.', 'Il en garde deux ; à la troisième,', 'la fusée les renvoie en salve !', 'T-I-T-A-N rouvre le trou noir.'],
  ['LA FUSÉE', 'Le pas de tir donne les missions.', 'Trois tours de Saturne : deux billes.', 'Radio complète : moteurs à fond.', 'Six missions : cap sur Titan !'],
];
// Air original, en mi mineur flottant ; huit cases par mesure.
const THEREMIN = [
  0, _, _, 7, _, _, 12, _, 11, _, _, 7, _, _, _, _, 8, _, _, 3, _, _, 8, _, 7, _, _, _, _, _, _, _,
  5, _, _, 8, _, _, 12, _, 14, _, _, 12, _, _, 11, _, 12, _, _, 15, _, 14, 12, _, 7, _, _, _, _, _, _, _,
];
const MARCH = [
  0, _, 7, 7, 12, _, 7, _, 10, _, 8, 7, 5, _, 7, _, 3, _, 8, 8, 15, _, 12, _, 14, _, 12, 11, 7, _, _, _,
  0, _, 7, 7, 12, _, 15, _, 17, _, 15, 14, 12, _, 8, _, 7, _, 11, 14, 17, _, 14, _, 12, _, _, 7, 12, _, _, _,
];
const CH = [[0, 'm'], [-5, 'M'], [-4, 'M'], [-5, 'M'], [5, 'm'], [-5, 'M'], [-4, 'M'], [0, 'm']];
const base = { per: 8, chords: CH, bassOn: { 0: 0, 3: 7, 4: 0, 6: 7 }, compOn: [2, 6], kick: [0, 4], snare: [2, 6], hat: [0, 1, 2, 3, 4, 5, 6, 7] };
export const songs = {
  // Planète ouverte : la java du Comptoir. On connaît cet air.
  ouvert: { ...cafe, lead: 'bell', up: 12, air: 0.9, comp: 0, bass: 0, drum: 0 },
  calme: { ...base, speed: 300, tune: THEREMIN, lead: 'theremin', air: 0.5, comp: 0.2, compVoice: 'bell', bass: 0.5, drum: 0.18, kick: [0], snare: [], hat: [2, 6] },
  mission: { ...base, speed: 400, tune: MARCH, lead: 'pluck', second: 'theremin', secondUp: 12, air: 0.6, comp: 0.32, bass: 0.7, drum: 0.6 },
  multi: { ...base, speed: 480, tune: MARCH, lead: 'brass', second: 'theremin', secondUp: 12, air: 0.65, comp: 0.45, bass: 0.85, drum: 1, up: 2 },
  final: { ...base, speed: 510, tune: MARCH, lead: 'brass', second: 'organ', secondUp: 12, air: 0.8, comp: 0.55, bass: 0.9, drum: 1, up: 5 },
};
