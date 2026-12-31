// Carnaval de Venise : afficheur, cartes et musique (barcarolle de clavecin, puis furlana à perdre haleine).
import { COLS, D, M, ROWS, W, circle, dot, poly, wave } from '../../dmd.js';
import { _ } from '../../music.js';

const line = (g, pts, c, w = 1) => { g.lineWidth = w; poly(g, pts, null, c); g.lineWidth = 1; };
const boat = (g, x, y, s, t, c = W) => {
  const k = (px, py) => [x + s * px, y + py];
  poly(g, [k(-17, -5), k(-13, 0), k(-7, 3), k(7, 3), k(13, 0), k(17, -7), k(14, -5), k(8, -1), k(-8, -1), k(-14, -3)], c);
  line(g, [k(17, -7), k(19, -10), k(16, -10)], c);
  g.fillStyle = c; g.fillRect(x - s * 11 - 1, y - 9, 3, 7); dot(g, x - s * 10.5, y - 11, 1.6, c); g.fillRect(x - s * 10.5 - 3, y - 13, 6, 1);
  line(g, [k(-9, -7), k(-3 + 3 * Math.sin(t * 5), 6)], M);
};
const sea = (g, t, y = 24) => { for (let i = 0; i < 3; i++) wave(g, y + i * 3, 1.2, t * (2 + i * 0.6) + i * 2, i ? D : M); };
const mask = (g, x, y, s, c, k = 1) => { g.save(); g.translate(x, y); g.scale(s * k, s); g.fillStyle = c; g.beginPath(); g.moveTo(-12, -4); g.quadraticCurveTo(-6, -8, 0, -4); g.quadraticCurveTo(6, -8, 12, -4); g.quadraticCurveTo(12, 5, 5, 5); g.quadraticCurveTo(1, 4, 0, 0); g.quadraticCurveTo(-1, 4, -5, 5); g.quadraticCurveTo(-12, 5, -12, -4); g.fill(); g.fillStyle = '#000'; for (const m of [-1, 1]) { g.beginPath(); g.ellipse(m * 6, -1, 3, 1.7, m * -0.2, 0, 7); g.fill(); } g.restore(); };
const bridge = (g, x, y, r, c) => { g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, Math.PI, 0); g.stroke(); g.lineWidth = 1; line(g, [[x - r - 16, y], [x - 3, y - r - 5], [x + 3, y - r - 5], [x + r + 16, y]], c); for (let i = -4; i <= 4; i++) if (i) { const h = y - r - 4 + Math.abs(i) * 2.8; g.strokeRect(x + i * 6 - 2, h - 6, 4, 5); } g.strokeRect(x - 3.5, y - r - 14, 7, 9); };
export const SCENES = {
  gondole: (g, t) => { dot(g, 126, 9, 6, D); sea(g, t); boat(g, 80 + 44 * Math.sin(t * 0.5 - 1), 22 + Math.sin(t * 2), 1, t); },
  bal: (g, t) => { for (let i = 0; i < 5; i++) mask(g, 16 + i * 32, 16 + 5 * Math.sin(t * 3 + i * 1.3), 1.05, i % 2 ? M : W, Math.cos(t * 2.4 + i)); for (let i = 0; i < 24; i++) { g.fillStyle = i % 2 ? D : M; g.fillRect((i * 37.7) % COLS, (i * 13 + t * 22) % ROWS, 2, 1); } },
  rialto: (g, t) => { sea(g, t, 25); bridge(g, 80, 25, 15, W); boat(g, ((t * 24) % 200) - 20, 25, 1, t, M); },
  plombs: (g, t) => { g.fillStyle = D; g.fillRect(52, 0, 56, 32); g.fillStyle = '#000'; g.fillRect(58, 3, 44, 26); const x = 80 + 9 * Math.sin(t * 1.4); dot(g, x, 13, 4, W); poly(g, [[x - 7, 29], [x - 5, 18], [x + 5, 18], [x + 7, 29]], M); g.fillStyle = W; for (let i = 0; i < 6; i++) { const cut = i === 3 && t % 3 > 1.4; g.fillRect(61 + i * 8, 3, 2, cut ? 10 : 26); if (cut) g.fillRect(61 + i * 8, 20, 2, 9); } },
  verre: (g, t) => { const r = 5 + 4 * (0.5 - 0.5 * Math.cos(t * 1.8)); g.fillStyle = M; g.fillRect(20, 15, 62, 2); circle(g, 84 + r, 16, r, W); circle(g, 84 + r, 16, r * 0.6, D); for (let i = 0; i < 16; i++) { const u = (t * 0.7 + i * 0.13) % 1; dot(g, 88 + 50 * u, 16 - 14 * u * Math.sin(i * 2.4) , 1.2 * (1 - u) + 0.4, i % 2 ? M : W); } },
  regate: (g, t) => { sea(g, t); for (let i = 0; i < 3; i++) boat(g, (((t * (30 + i * 6) + i * 62) % 210) - 20), 13 + i * 6, 1, t * 1.6 + i, [D, M, W][i]); },
  lion: (g, t) => { const o = 2 + 3 * Math.abs(Math.sin(t * 2.4)); for (let i = 0; i < 14; i++) { const a = (i * Math.PI) / 7 + 0.1 * Math.sin(t * 3); dot(g, 80 + 13 * Math.cos(a), 16 + 11 * Math.sin(a), 4, i % 2 ? D : M); } dot(g, 80, 15, 10, W); g.fillStyle = '#000'; for (const m of [-1, 1]) g.fillRect(80 + m * 5 - 1, 10, 3, 2); g.beginPath(); g.ellipse(80, 20, 5, o, 0, 0, 7); g.fill(); const x = Math.max(80, 150 - t * 45); if (x > 84) { g.fillStyle = W; g.fillRect(x - 6, 16, 12, 8); line(g, [[x - 6, 16], [x, 21], [x + 6, 16]], '#000'); } },
  maree: (g, t) => { const y = Math.max(7, 28 - t * 9); g.fillStyle = M; for (const x of [10, 46, 104, 136]) { g.fillRect(x, 6, 14, 26); } g.fillStyle = '#000'; for (const x of [10, 46, 104, 136]) for (let i = 0; i < 4; i++) g.fillRect(x + 3 + (i % 2) * 5, 9 + (i >> 1) * 8, 3, 5); g.fillStyle = 'rgba(70,70,70,.85)'; g.fillRect(0, y, COLS, ROWS); for (let i = 0; i < 4; i++) wave(g, y + i * 5, 1.5, t * 3 + i, i ? D : W); },
  bucentaure: (g, t) => { sea(g, t, 25); const y = 19 + Math.sin(t * 1.6), x = 80; poly(g, [[x - 44, y - 8], [x - 38, y + 5], [x + 36, y + 5], [x + 50, y - 4], [x + 34, y - 1], [x - 32, y - 1]], W); g.fillStyle = M; g.fillRect(x - 30, y - 11, 58, 2); for (let i = 0; i < 8; i++) { g.fillRect(x - 29 + i * 8, y - 9, 1, 8); line(g, [[x - 28 + i * 8, y + 3], [x - 32 + i * 8 + 5 * Math.sin(t * 3), y + 11]], M); } line(g, [[x - 40, y - 8], [x - 40, y - 18]], W); poly(g, [[x - 40, y - 18], [x - 54, y - 16 + Math.sin(t * 6)], [x - 40, y - 12]], M); },
  masque: (g, t) => { const s = 1 + 0.06 * Math.sin(t * 3); g.fillStyle = W; g.beginPath(); g.ellipse(80, 16, 11 * s, 15 * s, 0, 0, 7); g.fill(); g.fillStyle = '#000'; if (t % 2 > 1.7) { g.fillRect(74, 12, 4, 2); g.fillRect(82, 12, 4, 2); } for (let i = 0; i < 9; i++) for (const m of [-1, 1]) line(g, [[80 + m * 13, 6 + i * 3], [80 + m * (26 + 10 * Math.sin(t * 2 + i)), 2 + i * 4]], i % 2 ? D : M); },
  feux: (g, t) => { for (let j = 0; j < 4; j++) { const u = (t * 0.8 + j * 0.27) % 1, x = 22 + j * 38, y = 11 + (j % 2) * 4; for (let i = 0; i < 14; i++) { const a = (i * Math.PI) / 7; dot(g, x + 16 * u * Math.cos(a), y + 13 * u * Math.sin(a) + 4 * u * u, 1.1, u < 0.5 ? W : u < 0.8 ? M : D); } } sea(g, t, 26); },
};
export const attract = [['CARNAVAL DE VENISE', 'SÉRÉNISSIME · 1757'], ['LE RIALTO GARDE DEUX BILLES', 'LA TROISIÈME OUVRE LE BAL'], ['EN GONDOLE !', 'LE BATTEUR CHOISIT LE CANAL']];
export const cards = [
  ['LE RIALTO', 'Quatre masques d’or l’ouvrent.', 'Il garde deux billes sous ses arcades ;', 'à la troisième, c’est le carnaval !', 'Le lion donne les missions.'],
  ['LA GONDOLE', 'Elle embarque la bille. En chemin,', 'gauche : Murano ; droite : l’Arsenal.', 'Trois coups de cloche : un passager.', 'Eau haute : passez les Soupirs.'],
];
// Barcarolle en sol mineur, douze cases par mesure (quatre temps de trois).
const BARCAROLLE = [
  7, _, _, _, _, 8, 7, _, 3, 0, _, _, 2, _, 3, 5, _, 2, 3, _, _, _, _, _,
  0, _, _, _, _, 3, 7, _, 12, 10, _, 8, 7, _, 8, 5, _, 7, 2, _, _, _, _, _,
  8, _, _, _, _, 7, 5, _, 8, 12, _, 10, 10, _, 8, 7, _, 5, 3, _, _, 7, _, _,
  12, _, 11, 12, _, 8, 7, _, 3, 5, _, 2, 0, _, _, _, _, _, _, _, _, _, _, _,
];
const TIDES = [[0, 'm'], [-5, 'M'], [0, 'm'], [-5, 'M'], [5, 'm'], [3, 'M'], [-4, 'M'], [0, 'm']];
// Furlana : la même tête, qui court.
const FURLANA = [
  0, 3, 7, 12, _, 7, 8, 7, 5, 3, _, 0, 2, 5, 8, 11, _, 8, 7, 5, 3, 2, _, _,
  0, 3, 7, 12, _, 14, 15, 14, 12, 10, _, 7, 8, 10, 12, 7, _, 3, 5, 3, 2, 0, _, _,
  12, _, 15, 14, 12, 10, 8, _, 12, 10, 8, 7, 5, _, 8, 7, 5, 3, 2, 3, 5, 7, _, _,
  12, 11, 12, 15, _, 12, 8, 7, 8, 12, _, 8, 7, 5, 3, 2, _, 11, 12, _, _, 0, _, _,
];
const DANCE = [[0, 'm'], [-5, 'M'], [0, 'm'], [0, 'm'], [-4, 'M'], [5, 'm'], [-4, 'M'], [0, 'm']];
const rock = { per: 12, bassOn: { 0: 0, 6: 7 }, compOn: [3, 5, 9, 11], kick: [0], snare: [], hat: [] };
const run = { per: 12, tune: FURLANA, chords: DANCE, bassOn: { 0: 0, 3: 12, 6: 7, 9: 12 }, compOn: [2, 5, 8, 11], kick: [0, 6], snare: [3, 9], hat: [0, 2, 3, 5, 6, 8, 9, 11] };
export const songs = {
  calme: { ...rock, speed: 330, tune: BARCAROLLE, chords: TIDES, lead: 'pluck', second: 'reed', secondUp: 0, up: 0, air: 0.55, comp: 0.26, compVoice: 'pluck', bass: 0.42, drum: 0.1 },
  mission: { ...run, speed: 560, lead: 'pluck', second: 'flute', secondUp: 12, air: 0.58, comp: 0.3, compVoice: 'pluck', bass: 0.6, drum: 0.42 },
  multi: { ...run, speed: 660, lead: 'flute', second: 'bell', secondUp: 12, up: 2, air: 0.62, comp: 0.4, compVoice: 'pluck', bass: 0.8, drum: 0.85 },
  final: { ...run, speed: 700, lead: 'brass', second: 'organ', secondUp: 12, up: 5, air: 0.75, comp: 0.5, bass: 0.9, drum: 1 },
  ouvert: { ...rock, speed: 330, tune: BARCAROLLE, chords: TIDES, lead: 'bell', up: 12, air: 0.9, comp: 0, bass: 0, drum: 0 },
};
