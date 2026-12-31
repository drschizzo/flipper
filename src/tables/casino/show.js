// Rien ne va plus : afficheur, cartes et musique (Le Beau Danube bleu, un ragtime de 1902, le galop de Guillaume Tell, le toréador).
import { COLS, D, M, ROWS, W, circle, dot, poly } from '../../dmd.js';
import { _ } from '../../music.js';

const box = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const say = (g, s, x, y, size = 9, c = W, font = 'serif') => { g.fillStyle = c; g.font = `bold ${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
/** Les quatre enseignes, autour de (x, y). */
const suit = (g, x, y, r, k, c) => {
  if (k === 'carreau') return poly(g, [[x, y - r], [x + r * 0.72, y], [x, y + r], [x - r * 0.72, y]], c);
  const s = k === 'coeur' ? -1 : 1;
  if (k !== 'trefle') { for (const m of [-1, 1]) dot(g, x + m * r * 0.45, y + s * r * 0.28, r * 0.52, c); poly(g, [[x - r * 0.92, y + s * r * 0.3], [x, y - s * r], [x + r * 0.92, y + s * r * 0.3]], c); } else { dot(g, x, y - r * 0.45, r * 0.46, c); for (const m of [-1, 1]) dot(g, x + m * r * 0.5, y + r * 0.22, r * 0.46, c); }
  if (k !== 'coeur') poly(g, [[x, y], [x + r * 0.4, y + r], [x - r * 0.4, y + r]], c);
};
const card = (g, x, y, w, k, s, back) => { box(g, x - w / 2, y - w * 0.72, w, w * 1.44, back ? M : W); if (back) { box(g, x - w / 2 + 2, y - w * 0.72 + 2, w - 4, w * 1.44 - 4, D); return; } suit(g, x, y + w * 0.16, w * 0.3, k, '#000'); say(g, s, x - w * 0.22, y - w * 0.42, w * 0.5, '#000'); };
const wheel = (g, x, y, rx, ry, a, n = 13) => {
  for (let i = 0; i < n; i++) { const b = a + (i / n) * 6.2832, c = a + ((i + 1) / n) * 6.2832; poly(g, [[x, y], [x + rx * Math.cos(b), y + ry * Math.sin(b)], [x + rx * Math.cos(c), y + ry * Math.sin(c)]], i ? (i % 2 ? M : D) : W); }
  g.strokeStyle = W; g.beginPath(); g.ellipse(x, y, rx + 2, ry + 1.5, 0, 0, 7); g.stroke();
  g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, y, rx * 0.55, ry * 0.55, 0, 0, 7); g.fill(); dot(g, x, y - 1, 2.2, W);
  for (let i = 0; i < 4; i++) { const b = a + i * 1.5708; g.strokeStyle = M; g.beginPath(); g.moveTo(x, y - 1); g.lineTo(x + rx * 0.4 * Math.cos(b), y + ry * 0.4 * Math.sin(b)); g.stroke(); }
};
const auto = (g, x, y) => { poly(g, [[x - 17, y], [x - 17, y - 6], [x - 4, y - 6], [x - 2, y - 9], [x + 5, y - 6], [x + 17, y - 5], [x + 17, y]], W); for (const u of [-11, 11]) { dot(g, x + u, y + 1, 4.4, '#000'); circle(g, x + u, y + 1, 3.6, W); dot(g, x + u, y + 1, 1, W); } dot(g, x - 8, y - 9, 2.2, W); poly(g, [[x - 10, y - 9], [x - 17, y - 11], [x - 16, y - 8]], M); dot(g, x + 18, y - 5, 1.6, W); poly(g, [[x + 19, y - 5], [x + 38, y - 10], [x + 38, y + 2]], D); };

export const SCENES = {
  roulette: (g, t) => { wheel(g, 80, 17, 46, 12.5, -t * 1.6); const w = Math.max(2, 7 - t * 1.6), r = 0.72 + 0.28 * Math.min(1, w / 5), a = 7 * t - 0.8 * t * t * 0.5; dot(g, 80 + 46 * r * Math.cos(a), 16 + 12.5 * r * Math.sin(a), 2.4, W); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) suit(g, 80 + s * (60 + i * 0), 5 + i * 7.4, 3, ['coeur', 'trefle', 'carreau', 'pique'][i], i % 2 ? M : W); },
  cartes: (g, t) => { const hand = [['coeur', 'V'], ['trefle', '5'], ['carreau', 'D'], ['pique', 'A']]; hand.forEach(([k, s], i) => { const u = Math.min(1, Math.max(0, t * 2.4 - i * 0.7)), x = 150 - (150 - (36 + i * 29)) * u, turn = Math.min(1, Math.max(0, t * 2.4 - i * 0.7 - 0.9)); if (u <= 0) return; g.save(); g.translate(x, 16); g.scale(Math.max(0.06, Math.abs(1 - 2 * turn)), 1); card(g, 0, 0, 20, k, s, turn < 0.5); g.restore(); }); },
  jetons: (g, t) => { for (let c = 0; c < 7; c++) { const x = 20 + c * 20, h = Math.floor(Math.min(9, 1 + ((t * 5 + c * 1.7) % 11))); for (let i = 0; i < h; i++) { g.fillStyle = i % 2 ? M : W; g.beginPath(); g.ellipse(x, 29 - i * 3, 8, 2.6, 0, 0, 7); g.fill(); g.fillStyle = '#000'; g.fillRect(x - 8, 29.6 - i * 3, 16, 0.8); } } },
  rouleaux: (g, t) => { box(g, 38, 1, 84, 30, M); box(g, 41, 4, 78, 24, '#000'); const F = ['7', 'coeur', 'trefle', '7', 'carreau', 'pique']; for (let r = 0; r < 3; r++) { const stop = 0.7 + r * 0.4, v = t < stop ? t * 9 : Math.ceil(stop * 9 / 3) * 3, f = v % 1; box(g, 43 + r * 25.5, 5, 23, 22, D); for (let j = -1; j < 2; j++) { const k = F[((Math.floor(v) + j) % 6 + 6) % 6], y = 16 + (j - f) * 17; if (y < 3 || y > 29) continue; k === '7' ? say(g, '7', 54.5 + r * 25.5, y, 17, W) : suit(g, 54.5 + r * 25.5, y, 7, k, W); } } for (const y of [0, 28]) box(g, 41, y, 78, 4, M); const a = Math.min(1, t * 3); g.strokeStyle = W; g.beginPath(); g.moveTo(122, 18); g.lineTo(130, 18 - 13 + 20 * a); g.stroke(); dot(g, 130, 4 + 20 * a, 2.8, W); },
  auto: (g, t) => { for (let i = 0; i < 6; i++) { const x = ((i * 38 - t * 34) % 228 + 228) % 228 - 30; poly(g, [[x - 26, 22], [x, 5 + (i % 3) * 3], [x + 26, 22]], D); } dot(g, 128, 7, 4, M); for (let i = 0; i < 9; i++) { const x = ((i * 22 - t * 90) % 198 + 198) % 198 - 15; box(g, x, 28.5, 11, 1.5, M); } box(g, 0, 25.5, COLS, 1, W); auto(g, 62 + 4 * Math.sin(t * 2), 21 + 0.6 * Math.sin(t * 23)); },
  dynamite: (g, t) => { const o = Math.min(1, Math.max(0, t - 0.7) * 1.6); circle(g, 80, 16, 15, W); circle(g, 80, 16, 13, M); if (o < 0.05) { for (let i = 0; i < 5; i++) { const a = t * 3 + i * 1.2566; g.strokeStyle = W; g.beginPath(); g.moveTo(80, 16); g.lineTo(80 + 9 * Math.cos(a), 16 + 9 * Math.sin(a)); g.stroke(); dot(g, 80 + 9 * Math.cos(a), 16 + 9 * Math.sin(a), 1.6, W); } } else { dot(g, 80, 16, 12, '#000'); for (let i = 0; i < 30; i++) { const a = i * 2.39996, r = (o * 70 + i * 6) % 86; box(g, 80 + r * Math.cos(a) - 2, 16 + r * 0.42 * Math.sin(a) - 1, 5, 2.4, i % 2 ? W : M); } g.fillStyle = M; g.beginPath(); g.ellipse(80 + 26 * o, 16, 14 * (1 - o * 0.8), 14, 0, 0, 7); g.fill(); } },
  dame: (g, t) => { box(g, 58, 0, 44, 32, W); box(g, 60, 0, 40, 32, '#000'); const w = Math.sin(t * 5) > 0.93; suit(g, 66, 6, 4, 'pique', W); suit(g, 94, 26, 4, 'pique', W); poly(g, [[70, 32], [74, 21], [86, 21], [90, 32]], M); dot(g, 80, 14, 6.6, W); poly(g, [[73, 9], [72, 1], [76, 5], [80, 0], [84, 5], [88, 1], [87, 9]], W); for (const s of [-1, 1]) { w && s > 0 ? box(g, 80.6, 13.4, 3.6, 1, '#000') : dot(g, 80 + s * 2.5, 14, 1.2, '#000'); poly(g, [[80 + s * 6, 10], [80 + s * 10, 20], [80 + s * 5, 20]], M); } box(g, 78.6, 17.4, 3, 1, '#000'); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) suit(g, 80 + s * (36 + i * 18), 16 + 3 * Math.sin(t * 3 + i + s), 7, i ? 'coeur' : 'pique', i ? M : W); },
  drap: (g, t) => { wheel(g, 80, 20, 40, 9, -t); const u = Math.min(1, Math.max(0, t - 0.6) * 0.8), y = -14 + 28 * u; poly(g, Array.from({ length: 33 }, (_q, i) => [i * 5, y + 10 + 3 * Math.sin(i * 0.8 + t * 2) - Math.abs(i - 16) * 0.5]).concat([[160, -2], [0, -2]]), D); for (let i = 0; i < 9; i++) { g.strokeStyle = M; g.beginPath(); g.moveTo(16 + i * 16, 0); g.lineTo(14 + i * 16.5, y + 8 + 2 * Math.sin(i + t * 2)); g.stroke(); } if (u > 0.4) say(g, '0', 80, 14, 18, W); },
};
export const attract = [['RIEN NE VA PLUS', 'MONTE-CARLO, 1913'], ['FAITES VOS JEUX', 'JETONS SANS VALEUR, NERFS SOLIDES']];
export const cards = [
  ['FAITES VOS JEUX', 'Rouge, noir, pair, impair : misez,', 'puis montez le grand escalier.', 'La bille hésite entre deux cases ?', 'Un batteur la pousse du râteau.'],
  ['LA BANQUE', 'Trois coups ouvrent le coffre.', 'Il garde une bille ; à la suivante, il saute.', 'Au sabot : vingt-et-un, et les missions.', 'Six salons, six sceaux : le drap noir !'],
];

// Johann Strauss : Le Beau Danube bleu, une case par temps.
const DANUBE = [0, 4, 7, 7, _, 19, 19, _, 16, 16, _, 0, 0, 4, 7, 7, _, 19, 19, _, 17, 17, _, -1, -1, 2, 9, 9, _, 21, 21, _, 17, 17, _, -1, -1, 2, 9, 9, _, 21, 21, _, 16, 16, _, 0];
const DAC = [[0, 'M'], [0, 'M'], [0, 'M'], [0, 'M'], [0, 'M'], [0, 'M'], [-5, 'M'], [-5, 'M'], [-5, 'M'], [-5, 'M'], [-5, 'M'], [-5, 'M'], [-5, 'M'], [-5, 'M'], [0, 'M'], [0, 'M']];
// Scott Joplin : The Entertainer, 1902.
const RAG = [
  4, 12, _, 4, 12, _, 4, 12, _, _, _, _, _, 12, 14, 15, 16, 12, 14, 16, _, 11, 14, _, 12, _, _, _, _, _, 2, 3,
  4, 12, _, 4, 12, _, 4, 12, _, _, _, _, _, 9, 7, 6, 9, 12, 16, _, 14, 12, 9, _, 14, _, _, _, _, _, 2, 3,
];
const RC = [[0, 'M'], [0, 'M'], [-5, 'M'], [0, 'M'], [0, 'M'], [0, 'M'], [2, 'M'], [-5, 'M']];
// Rossini : le galop de Guillaume Tell.
const TELL = [
  -5, -5, -5, _, -5, -5, -5, _, -5, -5, 0, _, 2, _, 4, _, -5, -5, -5, _, -5, -5, 0, _, 4, 4, 2, _, -1, _, -5, _,
  -5, -5, -5, _, -5, -5, -5, _, -5, -5, 0, _, 2, _, 4, _, _, 0, 4, 7, _, _, 5, 4, 2, _, 0, _, 4, _, 0, _,
];
const TC = [[0, 'M'], [0, 'M'], [0, 'M'], [-5, 'M'], [0, 'M'], [0, 'M'], [0, 'M'], [0, 'M']];
// Bizet : l'air du toréador.
const TORO = [
  7, _, 9, 7, 4, _, 4, _, 4, 2, 4, 5, 4, _, _, _, 5, _, 2, _, 7, _, 4, _, 0, _, -3, _, 2, _, -5, _,
  7, _, 9, 7, 4, _, 4, _, 4, 2, 4, 5, 4, _, _, _, 5, _, 2, _, 7, _, 4, _, 2, _, 4, 2, 0, _, _, _,
];
const OC = [[0, 'M'], [0, 'M'], [-5, 'M'], [2, 'm'], [0, 'M'], [0, 'M'], [-5, 'M'], [0, 'M']];
const beat = { per: 8, bassOn: { 0: 0, 4: 7 }, compOn: [2, 6], kick: [0, 4], snare: [2, 6], hat: [0, 1, 2, 3, 4, 5, 6, 7] };
const waltz = { per: 3, bassOn: { 0: 0 }, compOn: [1, 2], kick: [0], snare: [], hat: [1, 2] };
export const songs = {
  ouvert: { ...waltz, speed: 150, tune: DANUBE, chords: DAC, lead: 'bell', up: 12, air: 0.8, comp: 0.1, bass: 0, drum: 0 },
  calme: { ...waltz, speed: 165, tune: DANUBE, chords: DAC, lead: 'reed', second: 'bell', secondUp: 12, air: 0.42, comp: 0.26, compVoice: 'pluck', bass: 0.5, drum: 0.12 },
  mission: { ...beat, speed: 360, tune: RAG, chords: RC, lead: 'pluck', second: 'marimba', secondUp: 0, air: 0.6, comp: 0.36, bass: 0.7, drum: 0.45 },
  multi: { ...beat, speed: 620, tune: TELL, chords: TC, lead: 'brass', second: 'flute', secondUp: 12, air: 0.65, comp: 0.45, bass: 0.8, drum: 0.95 },
  final: { ...beat, speed: 470, tune: TORO, chords: OC, lead: 'brass', second: 'organ', secondUp: 12, air: 0.85, comp: 0.5, bass: 0.95, drum: 1, up: 3 },
};
void ROWS;
