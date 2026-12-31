// La Tour de Babel : afficheur, cartes et musique (pavanes, branles et rondes d'Anvers, vers 1550).
import { COLS, D, M, ROWS, W, circle, dot, poly, wave } from '../../dmd.js';
import { _ } from '../../music.js';

const line = (g, pts, c, w = 1) => { g.lineWidth = w; poly(g, pts, null, c); g.lineWidth = 1; };
const rect = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const ground = (g, y = 30) => rect(g, 0, y, COLS, 1, D);
/** La tour : `n` étages (nombre réel), `lean` : elle penche. */
const tower = (g, x, y, n, lean = 0, c = W) => {
  for (let i = 0; i < Math.ceil(n); i++) {
    const k = Math.min(1, n - i), w = 30 - i * 4.4, h = 5 * k, b = y - i * 5, s = lean * i * i; if (k <= 0) continue;
    rect(g, x - w / 2 + s, b - h, w, h, i % 2 ? M : c); rect(g, x - w / 2 - 1 + s, b - h, w + 2, 1, W);
    if (k > 0.8) for (let j = 0; j < Math.floor(w / 4); j++) { rect(g, x - w / 2 + 1.5 + j * 4 + s, b - 3, 2, 3, '#000'); }
  }
};
const man = (g, x, y, t, pose = 0, c = W) => { const q = Math.sin(t * 9 + x) * 1.4; dot(g, x, y - 8, 1.3, c); line(g, [[x, y - 7], [x, y - 3]], c, 2); line(g, [[x, y - 3], [x + q, y]], c); line(g, [[x, y - 3], [x - q, y]], c); if (pose === 1) { rect(g, x - 2, y - 12, 5, 3, M); line(g, [[x, y - 6], [x + 1, y - 9]], c); } if (pose === 2) line(g, [[x, y - 6], [x + 4, y - 6 - 3 * Math.abs(Math.sin(t * 6 + x))]], c); };
const boat = (g, x, y, t, load = 3) => { const b = Math.sin(t * 2.4 + x * 0.05) * 1.2; poly(g, [[x - 15, y - 6 + b], [x + 17, y - 6 + b], [x + 12, y + b], [x - 11, y + b]], W); line(g, [[x - 8, y - 6 + b], [x - 8, y - 22 + b]], M); poly(g, [[x - 7, y - 21 + b], [x + 4, y - 15 + b], [x - 7, y - 9 + b]], M); for (let i = 0; i < load; i++) rect(g, x - 2 + i * 5, y - 10 + b, 4, 4, i % 2 ? W : M); };
const crowned = (g, x, y, t) => { poly(g, [[x - 6, y], [x - 4, y - 13], [x + 4, y - 13], [x + 6, y]], M); line(g, [[x, y], [x, y - 12]], W); dot(g, x, y - 16, 3.4, W); poly(g, [[x - 4, y - 18], [x - 5, y - 24], [x - 2, y - 21], [x, y - 25], [x + 2, y - 21], [x + 5, y - 24], [x + 4, y - 18]], W); line(g, [[x + 3, y - 11], [x + 10, y - 13 + Math.sin(t * 3)]], M, 2); line(g, [[x + 10, y], [x + 10, y - 19]], W); };
const WORDS = ['TURRIS', 'TOREN', 'ΠΥΡΓΟΣ', 'TORRE', 'TURM', 'БАШНЯ', 'TOWER', 'KULE', 'MNARA', 'TORNI'];
const say = (g, s, x, y, h, c) => { g.fillStyle = c; g.font = `bold ${h}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; };
export const SCENES = {
  tour: (g, t) => { ground(g); tower(g, 80, 30, Math.min(5.4, 0.6 + t * 1.8)); for (let i = 0; i < 7; i++) man(g, (((i * 26 + t * 11 * (i % 2 ? 1 : -1)) % 176) + 176) % 176 - 8, 30, t, i % 2, i % 2 ? M : W); const y = 30 - 5 * Math.min(5.4, 0.6 + t * 1.8); line(g, [[80, y], [80, y - 3], [94, y - 5 + Math.sin(t * 2)]], M); },
  chute: (g, t) => { const k = Math.max(0, t - 0.7), s = Math.sin(t * 34) * Math.min(1, t) * 0.14; ground(g); tower(g, 80, 30, Math.max(0.7, 5.4 - k * 3), s + 0.05 * k); for (let i = 0; i < 26; i++) { const u = k * 1.3 - i * 0.05; if (u < 0) continue; const x = 80 + (i % 2 ? 1 : -1) * (5 + (i * 7) % 11 + u * (18 + (i * 13) % 26)), y = 6 + (i % 5) * 3 - 14 * u + 38 * u * u; if (y < 30) rect(g, x, y, 2 + (i % 3), 2 + (i % 2), i % 3 ? W : M); } if (t % 0.9 < 0.09) line(g, [[118, 0], [111, 9], [119, 12], [108, 27]], W); },
  barque: (g, t) => { for (let i = 0; i < 3; i++) wave(g, 27 + i * 2, 0.9, t * 2 + i, i ? D : M); boat(g, 58 + 14 * Math.sin(t * 0.7), 26, t, 3 - Math.floor(t * 0.8) % 4); rect(g, 126, 18, 34, 14, D); man(g, 134, 18, t, 2); man(g, 148, 18, t, 1); const u = (t * 0.8) % 1; rect(g, 66 + 62 * u, 18 - 26 * Math.sin(Math.PI * u) * 0.6, 4, 3, W); },
  roue: (g, t) => { const x = 80, y = 16, a = t * 1.9; circle(g, x, y, 14, W); circle(g, x, y, 11, M); for (let i = 0; i < 8; i++) { const q = a + (i * Math.PI) / 4; line(g, [[x, y], [x + 14 * Math.cos(q), y + 14 * Math.sin(q)]], D); } man(g, x - 1, y + 11, t * 1.6, 0); const q = Math.PI / 2 + (t * 0.9) % Math.PI; dot(g, x + 18 * Math.cos(q), y + 15 * Math.sin(q), 2.4, W); say(g, '‹', 34, 16, 22, Math.sin(t * 7) > 0 ? W : D); say(g, '›', 126, 16, 22, Math.sin(t * 7) > 0 ? D : W); },
  pierre: (g, t) => { const k = Math.min(1, Math.max(0, (t % 2.4) - 1)), s = Math.min(1, t % 0.8 * 3); ground(g); for (const m of [-1, 1]) { g.save(); g.translate(80 + m * (1 + 9 * k), 30); g.rotate(m * 0.22 * k); poly(g, [[0, 0], [m * 24, 0], [m * 22, -19], [0, -20], [m * 2, -13], [-m * 1, -7]], m > 0 ? W : M); g.restore(); } g.save(); g.translate(80, 9 - 3 * (1 - s)); rect(g, -1.5, -4, 3, 7, W); g.restore(); man(g, 44, 30, t, 2); man(g, 118, 30, t, 2, M); if (s < 0.3) for (let i = 0; i < 6; i++) dot(g, 80 + 9 * Math.cos(i), 8 + 7 * Math.sin(i * 2), 0.9, W); },
  four: (g, t) => { ground(g); for (const x of [34, 80, 126]) { poly(g, [[x - 13, 30], [x - 12, 17], [x - 6, 10], [x + 6, 10], [x + 12, 17], [x + 13, 30]], M); g.fillStyle = '#000'; g.beginPath(); g.arc(x, 25, 5, Math.PI, 0); g.fill(); g.fillRect(x - 5, 25, 10, 5); for (let i = 0; i < 3; i++) poly(g, [[x - 4 + i * 3, 30], [x - 2.5 + i * 3 + Math.sin(t * 9 + i), 22 + 2 * Math.sin(t * 13 + i * 2 + x)], [x - 1 + i * 3, 30]], W); for (let i = 0; i < 4; i++) { const u = (t * 0.6 + i * 0.25) % 1; dot(g, x + 5 * Math.sin(u * 5 + x), 9 - 10 * u, 1.5 + 2 * u, D); } } },
  porte: (g, t) => { const k = Math.min(1, t * 0.8); rect(g, 44, 0, 72, 32, M); for (let y = 0; y < 32; y += 4) for (let x = 44 + (y % 8); x < 116; x += 8) rect(g, x, y, 1, 4, D); g.fillStyle = '#000'; g.beginPath(); g.arc(80, 17, 15, Math.PI, 0); g.fill(); g.fillRect(65, 17, 30, 15); g.strokeStyle = W; g.lineWidth = 2; g.beginPath(); g.arc(80, 17, 16, Math.PI, 0); g.stroke(); g.lineWidth = 1; for (let i = 0; i < 5; i++) line(g, [[69 + i * 5.5, 2], [69 + i * 5.5, 30 - 24 * k]], W); man(g, 80, 32, t, 1); },
  ouvriers: (g, t) => { for (let j = 0; j < 2; j++) { const y = 15 + j * 15; line(g, [[0, y + 1], [COLS, y + 1]], D); for (let i = 0; i < 9; i++) man(g, (((i * 20 + t * (j ? -17 : 17)) % 180) + 180) % 180 - 10, y, t, (i + j) % 3, i % 2 ? W : M); } },
  roi: (g, t) => { ground(g); const x = Math.min(70, 10 + t * 26); crowned(g, x, 30, t); for (let i = 0; i < 4; i++) { man(g, x - 16 - i * 9, 30, t, 0, M); line(g, [[x - 13 - i * 9, 30], [x - 13 - i * 9, 12]], D); } for (let i = 0; i < 3; i++) { const q = 108 + i * 14; dot(g, q - 3, 25 + Math.sin(t * 3 + i), 1.4, W); line(g, [[q, 29], [q - 2, 26]], W, 2); line(g, [[q, 29], [q + 5, 29]], W, 2); } },
  langue: (g, t) => { tower(g, 80, 31, 3, 0, D); for (let i = 0; i < 7; i++) { const a = t * 0.9 + (i * Math.PI) / 3.5, z = Math.sin(a); say(g, WORDS[(i + Math.floor(t / 2.6)) % WORDS.length], 80 + 56 * Math.cos(a), 16 + 9 * z, 8 + 2 * z, z > 0.25 ? W : z > -0.3 ? M : D); } },
};
export const attract = [['LA TOUR DE BABEL', 'ANVERS · 1563'], ['CHAQUE TIR ÉLÈVE LA TOUR', 'ET LA RAMPE MONTE AVEC'], ['AU SOMMET, TOUT S’ÉCROULE', 'TROIS BILLES, DOUZE LANGUES']];
export const cards = [
  ['LA TOUR', 'Trois charges font un étage ; la rampe', 'monte avec elle. Au cinquième, le sommet', 's’ouvre : une bille là-haut, tout s’écroule.', 'Trois billes, puis on rebâtit.'],
  ['LA ROUE À ÉCUREUIL', 'Elle tient la bille : marchez, batteur', 'gauche, batteur droit, à tour de rôle.', 'Trois coups vident la barque ;', 'la roue rend alors une seconde bille.'],
];
// Pavane à quatre temps, en mode de ré : huit cases par mesure.
const PAVANE = [
  0, _, _, _, 0, _, -1, _, 0, _, _, _, 2, _, _, _, 3, _, _, _, 3, _, 2, _, 0, _, _, _, 0, _, _, _,
  3, _, _, _, 5, _, 7, _, 5, _, _, 3, 2, _, _, _, 3, _, 2, 0, -1, _, 0, _, 0, _, _, _, _, _, _, _,
  7, _, _, _, 7, _, 5, _, 7, _, _, 8, 10, _, _, _, 8, _, 7, _, 5, _, 3, _, 5, _, _, _, _, _, _, _,
  3, _, _, 5, 7, _, 5, 3, 2, _, _, _, 3, _, _, _, 2, _, 0, _, -1, _, _, _, 0, _, _, _, _, _, _, _,
];
const SLOW = [[0, 'm'], [-5, 'M'], [3, 'M'], [0, 'm'], [3, 'M'], [-2, 'M'], [-5, 'M'], [0, 'm'], [0, 'm'], [3, 'M'], [-4, 'M'], [-2, 'M'], [3, 'M'], [-5, 'M'], [-5, 'M'], [0, 'm']];
// Ronde d'Anvers, en majeur : le chantier marche au pas.
const RONDE = [
  7, _, 7, 9, 11, _, 12, _, 11, _, 9, _, 7, _, _, _, 5, _, 5, 7, 9, _, 5, _, 7, _, 4, _, 2, _, _, _,
  4, _, 5, _, 7, _, 4, 5, 7, _, 9, _, 11, _, 7, _, 12, _, 11, 9, 7, _, 11, _, 12, _, _, _, 12, _, _, _,
];
const WALK = [[0, 'M'], [-5, 'M'], [5, 'M'], [-5, 'M'], [0, 'M'], [-5, 'M'], [5, 'M'], [0, 'M']];
// La chute : la pavane en branle, l'accord brisé.
const FALL = SLOW.slice(0, 8).flatMap(([r, m]) => { const a = m === 'm' ? 3 : 4, q = r < 0 ? r + 12 : r; return [q, q + 7, q + a, q + 7, q + 12, q + 7, q + a, q + 2]; });
const pas = { per: 8, bassOn: { 0: 0, 4: 7 }, compOn: [2, 6], kick: [0], snare: [4, 6, 7], hat: [] };
const run = { per: 8, bassOn: { 0: 0, 2: 7, 4: 12, 6: 7 }, compOn: [2, 3, 6], kick: [0, 4], snare: [2, 6, 7], hat: [0, 1, 2, 3, 4, 5, 6, 7] };
export const songs = {
  calme: { ...pas, tune: PAVANE, chords: SLOW, speed: 230, lead: 'reed', second: 'flute', secondUp: 12, up: 0, air: 0.6, comp: 0.26, compVoice: 'pluck', bass: 0.42, drum: 0.16 },
  mission: { ...run, tune: RONDE, chords: WALK, speed: 400, lead: 'flute', second: 'reed', secondUp: 0, up: 0, air: 0.55, comp: 0.36, compVoice: 'pluck', bass: 0.6, drum: 0.46 },
  multi: { ...run, tune: FALL, chords: SLOW.slice(0, 8), speed: 520, lead: 'reed', second: 'brass', secondUp: 0, up: 2, air: 0.6, comp: 0.42, compVoice: 'pluck', bass: 0.8, drum: 0.85 },
  final: { ...run, tune: RONDE, chords: WALK, speed: 480, lead: 'brass', second: 'bell', secondUp: 12, up: 5, air: 0.75, comp: 0.5, bass: 0.9, drum: 1 },
  ouvert: { ...pas, tune: PAVANE, chords: SLOW, speed: 230, lead: 'bell', up: 12, air: 0.9, comp: 0, bass: 0, drum: 0 },
};
void ROWS;
