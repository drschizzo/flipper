// Le Jardin des délices : afficheur, cartes et musique. Airs d'avant 1530 : « Une jeune fillette » (la Monica), un branle, « L'homme armé ».
import { COLS, D, M, ROWS, W, circle, dot, poly, wave } from '../../dmd.js';
import { _ } from '../../music.js';

const line = (g, pts, c, w = 1) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.lineWidth = 1; };
const oval = (g, x, y, a, b, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); };
const berry = (g, x, y, s, c = W) => { poly(g, [[x - 7 * s, y - 5 * s], [x + 7 * s, y - 5 * s], [x + 5 * s, y + 4 * s], [x, y + 9 * s], [x - 5 * s, y + 4 * s]], c); for (let i = 0; i < 5; i++) dot(g, x + ((i * 5) % 9 - 4) * s, y + (-2 + ((i * 3) % 7)) * s, 0.8 * s, '#000'); poly(g, [[x - 7 * s, y - 5 * s], [x - 3 * s, y - 8 * s], [x, y - 5 * s], [x + 3 * s, y - 8 * s], [x + 7 * s, y - 5 * s]], M); };
const bird = (g, x, y, s, t, c = W) => { oval(g, x, y, 7 * s, 4 * s, c); dot(g, x + 7 * s, y - 4 * s, 3 * s, c); poly(g, [[x + 9 * s, y - 5 * s], [x + 14 * s, y - 3.5 * s], [x + 9 * s, y - 2.5 * s]], M); dot(g, x + 7.6 * s, y - 4.6 * s, 0.8 * s, '#000'); poly(g, [[x - 2 * s, y - 1 * s], [x - 7 * s, y - (4 + 6 * Math.sin(t * 9)) * s], [x + 3 * s, y]], M); };
const horse = (g, x, y, s, t, c) => { oval(g, x, y, 8 * s, 3.6 * s, c); poly(g, [[x + 5 * s, y], [x + 9 * s, y - 9 * s], [x + 14 * s, y - 6 * s], [x + 13 * s, y - 4 * s], [x + 10 * s, y - 4 * s], [x + 8 * s, y + 2 * s]], c); for (const [u, k] of [[-6, 0], [-4, 2], [4, 1], [6, 3]]) line(g, [[x + u * s, y + 2 * s], [x + (u + 3 * Math.sin(t * 9 + k)) * s, y + 9 * s]], c, 1.6 * s); };
const treeman = (g, x, y, look = 0) => { oval(g, x - 4, y + 4, 15, 9, M); poly(g, [[x - 15, y + 3], [x - 9, y - 1], [x - 5, y + 3], [x - 1, y - 1], [x + 3, y + 5], [x - 5, y + 11], [x - 13, y + 9]], '#000'); dot(g, x - 6, y + 5, 1.4, W); for (const s of [-1, 1]) line(g, [[x - 4 + s * 8, y + 10], [x - 4 + s * 10, y + 18]], M, 3); dot(g, x + 15, y - 3, 6.5, W); for (const s of [-1, 1]) dot(g, x + 14 + s * 2.4 + look, y - 4, 1, '#000'); line(g, [[x + 12.5 + look, y + 0.5], [x + 17 + look, y]], '#000'); g.fillStyle = M; g.fillRect(x + 4, y - 11, 23, 2); oval(g, x + 15, y - 14, 4, 2.6, D); line(g, [[x + 18, y - 15], [x + 23, y - 18]], D, 1.6); };

export const SCENES = {
  jardin: (g, t) => { const o = Math.min(1, t * 0.8); for (const s of [-1, 1]) { const w = 40 * o + 3; poly(g, [[80 + s * 28, 2], [80 + s * (28 + w), 2 - 3 * o], [80 + s * (28 + w), 31 + 3 * o], [80 + s * 28, 30]], s < 0 ? M : D); } g.strokeStyle = W; g.strokeRect(52.5, 1.5, 55, 29); berry(g, 80, 15, 1.05); if (o > 0.7) { bird(g, 26, 17, 0.8, t); for (let i = 0; i < 5; i++) poly(g, [[118 + i * 6, 28], [121 + i * 6, 28 - 10 - 5 * Math.sin(t * 9 + i * 2)], [124 + i * 6, 28]], W); } },
  triptyque: (g, t) => { const u = 0.5 + 0.5 * Math.sin(t * 2); g.fillStyle = D; g.fillRect(56, 2, 48, 28); berry(g, 80, 15, 0.9); poly(g, [[56, 2], [56 - 36 * u, 0], [56 - 36 * u, 32], [56, 30]], W); poly(g, [[104, 2], [104 + 36 * (1 - u), 0], [104 + 36 * (1 - u), 32], [104, 30]], M); },
  eden: (g, t) => { for (let i = 0; i < 4; i++) wave(g, 25 + i * 2.2, 1, t * 2 + i, D); poly(g, [[72, 25], [76, 14], [70, 10], [78, 8], [80, 0], [82, 8], [90, 10], [84, 14], [88, 25]], W); circle(g, 80, 12, 9, M); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) dot(g, 80 + s * (6 + i * 2.6), 12 + ((i * i * 0.5 + t * 10) % 13), 0.8, M); bird(g, 26 + ((t * 14) % 24), 10, 0.75, t); horse(g, 128, 19, 0.9, t * 0.3, M); poly(g, [[139, 10], [147, 1], [141, 11]], W); },
  cavalcade: (g, t) => { line(g, [[0, 30], [160, 30]], D); for (let i = 0; i < 5; i++) horse(g, ((i * 42 + t * 44) % 210) - 24, 18 - 2 * Math.abs(Math.sin(t * 9 + i)), 1, t + i, i % 2 ? M : W); for (let i = 0; i < 5; i++) berry(g, ((i * 42 + t * 44) % 210) - 24, 8 - 2 * Math.abs(Math.sin(t * 9 + i)), 0.4); },
  fruits: (g, t) => { for (let i = 0; i < 7; i++) { const y = ((t * 26 + i * 17) % 52) - 9; berry(g, 12 + i * 23, y, 0.6 + 0.25 * (i % 3), i % 2 ? W : M); } },
  harpe: (g, t) => { poly(g, [[62, 31], [58, 2], [63, 2], [66, 31]], M); line(g, [[60, 3], [78, 7], [98, 5], [104, 10]], W, 3); line(g, [[64, 30], [104, 10]], W, 3); for (let i = 0; i < 7; i++) { const x = 68 + i * 5, y1 = 28 - i * 2.8, a = 1.8 * Math.sin(t * 40) * Math.max(0, Math.sin(t * 5 - i * 0.8)); g.strokeStyle = W; g.beginPath(); g.moveTo(x, 7); g.quadraticCurveTo(x + a * 2, (7 + y1) / 2, x, y1); g.stroke(); } for (let i = 0; i < 6; i++) { const x = (i % 2 ? 116 : 18) + (i * 7) % 24, y = 28 - ((t * 14 + i * 9) % 30); dot(g, x, y, 1.8, M); line(g, [[x + 1.6, y], [x + 1.6, y - 7]], M); } },
  nef: (g, t) => { for (let i = 0; i < 4; i++) wave(g, 25 + i * 2.2, 1.3, t * 2.4 + i, i % 2 ? M : D); g.save(); g.translate(80, 18 + Math.sin(t * 2.4)); g.rotate(0.05 * Math.sin(t * 1.9)); poly(g, [[-30, 0], [32, -2], [22, 8], [-22, 8]], W); line(g, [[0, 0], [0, -17]], M, 2); dot(g, 0, -17, 5, M); poly(g, [[2, -13], [18 + 2 * Math.sin(t * 7), -11], [2, -8]], W); for (const x of [-18, -9, 10, 19]) { dot(g, x, -4, 2.6, M); poly(g, [[x - 2, -6], [x - 4, -10], [x, -7], [x + 4, -10], [x + 2, -6]], W); } g.restore(); },
  prince: (g, t) => { const o = Math.abs(Math.sin(t * 2.4)); line(g, [[62, 31], [66, 14]], M, 2); line(g, [[92, 31], [88, 14]], M, 2); oval(g, 77, 14, 12, 7, M); dot(g, 88, 7, 5, W); poly(g, [[92, 5], [106, 3 - 4 * o], [92, 8]], W); poly(g, [[92, 8], [105, 9 + 4 * o], [91, 11]], W); dot(g, 89, 6, 1.2, '#000'); g.fillStyle = D; g.fillRect(83, 0, 10, 3); for (let i = 0; i < 3; i++) { const u = (t * 0.45 + i / 3) % 1; circle(g, 77 - 60 * u, 24 - 14 * Math.sin(u * 3), 4 + 3 * u, W); dot(g, 77 - 60 * u, 24 - 14 * Math.sin(u * 3), 1.6, M); circle(g, 100 + 50 * u, 27 - 16 * Math.sin(u * 3), 3 + 3 * u, M); } },
  arbre: (g, t) => { for (let i = 0; i < 9; i++) { const x = 6 + i * 19; poly(g, [[x - 4, 32], [x + 2 * Math.sin(t * 8 + i), 32 - 8 - 5 * Math.sin(t * 6 + i * 1.7)], [x + 4, 32]], D); } treeman(g, 78, 17, 1.4 * Math.sin(t * 1.4)); },
};
export const attract = [['LE JARDIN DES DÉLICES', 'BOIS-LE-DUC, VERS 1500'], ['DEUX VOLETS, UNE SEULE BILLE', 'L’HOMME-ARBRE REGARDE EN ARRIÈRE']];
export const cards = [
  ['LE PRINCE-OISEAU', 'La cavalcade mène à son bec.', 'Il garde deux bulles en l’air ;', 'à la troisième, elles crèvent toutes !', 'Les bêtes de l’Éden rouvrent le bec.'],
  ['L’HOMME-ARBRE', 'Poussez la fraise jusqu’à lui.', 'Son œuf donne les missions.', 'Un volet passé se ferme : l’autre s’ouvre.', 'Quatre harpes : l’Enfer musical !'],
];

// La Monica, « Une jeune fillette » : huit cases par mesure.
const MONICA = [
  0, _, _, _, 2, _, 3, _, 5, _, _, _, 7, _, _, _, 8, _, 7, _, 5, _, 3, _, 2, _, _, _, -5, _, _, _,
  0, _, _, 2, 3, _, 2, _, 0, _, -1, _, 0, _, 2, _, 3, _, 2, 0, 2, _, -1, _, 0, _, _, _, _, _, _, _,
];
const MC = [[0, 'm'], [5, 'm'], [-4, 'M'], [-5, 'M'], [0, 'm'], [-5, 'M'], [3, 'M'], [0, 'm']];
// Branle de cour, sautillant.
const BRANLE = [
  0, _, 0, 2, 3, _, 0, _, 3, _, 5, 3, 2, _, -2, _, 0, _, 0, 2, 3, _, 5, _, 7, 5, 3, 2, 0, _, 0, _,
  7, _, 7, 8, 7, _, 5, _, 3, _, 5, 7, 5, _, 2, _, 3, _, 2, 0, 2, _, -1, _, 0, _, 0, _, 0, _, _, _,
];
const BC = [[0, 'm'], [-2, 'M'], [0, 'm'], [-5, 'm'], [0, 'm'], [-2, 'M'], [-5, 'M'], [0, 'm']];
// « L'homme armé », en marche.
const ARME = [
  0, _, _, 5, 5, _, 3, _, 5, _, 3, _, 2, _, 0, _, -2, _, _, _, 0, _, _, _, 7, _, 7, _, 7, _, 3, _,
  7, _, _, 7, 7, _, 3, _, 8, _, 7, 5, 3, _, 2, _, 5, _, 3, _, 5, 3, 2, _, 0, _, _, _, 0, _, _, _,
];
const AC = [[0, 'm'], [5, 'm'], [-2, 'M'], [3, 'M'], [0, 'm'], [-4, 'M'], [-2, 'M'], [0, 'm']];
const base = { per: 8, bassOn: { 0: 0, 4: 7 }, compOn: [2, 6], kick: [0, 4], snare: [2, 6], hat: [0, 2, 4, 6] };
export const songs = {
  ouvert: { ...base, speed: 270, tune: MONICA, chords: MC, lead: 'bell', up: 12, air: 0.85, comp: 0, bass: 0, drum: 0 },
  calme: { ...base, speed: 250, tune: MONICA, chords: MC, lead: 'flute', air: 0.5, comp: 0.26, compVoice: 'pluck', bass: 0.36, drum: 0.12, kick: [0], snare: [], hat: [4] },
  mission: { ...base, speed: 410, tune: BRANLE, chords: BC, lead: 'reed', second: 'pluck', secondUp: 12, air: 0.55, comp: 0.34, compVoice: 'pluck', bass: 0.6, drum: 0.6 },
  multi: { ...base, speed: 480, tune: ARME, chords: AC, lead: 'reed', second: 'brass', secondUp: 12, air: 0.62, comp: 0.4, bass: 0.85, drum: 1 },
  final: { ...base, speed: 520, tune: ARME, chords: AC, lead: 'brass', second: 'organ', secondUp: 12, air: 0.8, comp: 0.5, bass: 0.95, drum: 1, up: 2 },
};
void ROWS; void COLS;
