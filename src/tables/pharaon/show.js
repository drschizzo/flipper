// Le Tombeau scellé : afficheur, cartes et musique (harpe et hautbois sur une gamme antique, puis une danse de sistres).
import { COLS, D, M, ROWS, W, circle, dot, poly, wave } from '../../dmd.js';
import { _ } from '../../music.js';

const B = '#000', TAU = Math.PI * 2;
const line = (g, pts, c, w = 1) => { g.lineWidth = w; poly(g, pts, null, c); g.lineWidth = 1; };
/** Scarabée, vu de dessus, qui marche vers la gauche (s = 1) en poussant derrière lui. */
const beetle = (g, x, y, t, c = W, s = 1) => { g.save(); g.translate(x, y); g.scale(s, 1); g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, 9, 6.5, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(-9, 0, 4, 5, 0, 0, TAU); g.fill(); g.fillRect(-15, -2.5, 3, 5); line(g, [[-6, 0], [9, 0]], B); line(g, [[-6, -6], [-5, 0], [-6, 6]], B); for (const q of [-1, 1]) for (let i = 0; i < 3; i++) { const a = 2 * Math.sin(t * 9 + i * 2 + q); line(g, [[-7 + i * 6, q * 5], [-8 + i * 7 + a, q * 9.5], [-11 + i * 9 + a, q * 12]], c); } g.restore(); };
const eye = (g, x, y, s, c = W) => { g.save(); g.translate(x, y); g.scale(s, s); line(g, [[-12, 0], [-4, -5], [4, -5], [12, 0], [4, 4], [-4, 4], [-12, 0]], c, 1.4); dot(g, 0, -0.5, 3, c); line(g, [[-12, -5], [-3, -10], [5, -10], [14, -5]], c, 1.8); line(g, [[-1, 4], [-3, 12]], c, 1.6); line(g, [[3, 4], [7, 10], [12, 10], [12, 7]], c, 1.4); g.restore(); };
/** Cercueil debout ; open : 0 fermé, 1 couvercle écarté. */
const coffin = (g, x, y, s, c = W, face = true) => { g.save(); g.translate(x, y); g.scale(s, s); poly(g, [[-4, 14], [-5, 8], [-7, -2], [-7.5, -6], [-5, -8], [-5, -12], [-2.5, -15], [2.5, -15], [5, -12], [5, -8], [7.5, -6], [7, -2], [5, 8], [4, 14]], c); if (face) { g.fillStyle = B; g.fillRect(-2.6, -11, 1.8, 1); g.fillRect(0.9, -11, 1.8, 1); g.fillRect(-1, -8.4, 2, 0.8); for (let i = 0; i < 4; i++) g.fillRect(-4, -2 + i * 3.4, 8, 0.8); } g.restore(); };
const feather = (g, x, y, s, c) => { g.save(); g.translate(x, y); g.scale(s, s); poly(g, [[-1, 8], [-4, 2], [-4, -6], [0, -11], [5, -10], [4, -6], [3, 0], [1, 8]], c); line(g, [[0, 7], [0, -8]], B); g.restore(); };
const column = (g, x, c) => { g.fillStyle = c; g.fillRect(x - 3, 8, 6, 24); poly(g, [[x - 3, 8], [x - 7, 2], [x + 7, 2], [x + 3, 8]], c); g.fillRect(x - 5, 29, 10, 3); };
const walker = (g, x, y, t, c, head = 0) => { const a = 3 * Math.sin(t * 5); poly(g, [[x - 5, y - 17], [x + 5, y - 17], [x + 2, y - 9], [x - 2, y - 9]], c); poly(g, [[x - 3, y - 9], [x + 2, y - 9], [x + 5, y - 4], [x - 4, y - 4]], c); line(g, [[x - 1, y - 5], [x - 3 - a, y]], c, 1.6); line(g, [[x + 2, y - 5], [x + 4 + a, y]], c, 1.6); line(g, [[x + 5, y - 16], [x + 8, y - 11], [x + 11, y - 14]], c, 1.3); if (head) { poly(g, [[x - 2, y - 18], [x - 2, y - 27], [x, y - 23], [x + 2, y - 27], [x + 3, y - 22], [x + 9, y - 20], [x + 2, y - 18]], c); } else { dot(g, x + 1, y - 20, 2.6, c); poly(g, [[x + 1, y - 23.5], [x - 3, y - 22], [x - 3, y - 17], [x - 1, y - 18]], c); } };
const bark = (g, x, y, c = W) => { poly(g, [[x - 28, y - 9], [x - 24, y - 2], [x - 12, y + 3], [x + 12, y + 3], [x + 24, y - 2], [x + 28, y - 9], [x + 22, y - 4], [x, y - 1], [x - 22, y - 4]], c); circle(g, x, y - 9, 6.5, c); dot(g, x, y - 9, 4, c); };
const snake = (g, t, c, n = 5, lift = 0) => { const pts = Array.from({ length: 60 }, (_v, i) => [i * 2.4 + 6, 21 + 6 * Math.sin(i * 0.3 * (n / 5) - t * 4) - lift * Math.max(0, i - 50)]); line(g, pts, c, 5); const [x, y] = pts.at(-1); dot(g, x + 3, y, 4, c); g.fillStyle = B; g.fillRect(x + 4, y - 2, 1.5, 1.5); if (t % 0.6 < 0.3) line(g, [[x + 7, y + 1], [x + 11, y], [x + 7, y + 1], [x + 11, y + 3]], M); };
const balance = (g, x, y, a, heavy) => { g.fillStyle = W; g.fillRect(x - 1, y, 2, 22); g.fillRect(x - 6, y + 21, 12, 2); const c = Math.cos(a), s = Math.sin(a); line(g, [[x - 30 * c, y - 30 * s], [x + 30 * c, y + 30 * s]], W, 2); for (const m of [-1, 1]) { const px = x + m * 30 * c, py = y + m * 30 * s; line(g, [[px - 7, py + 12], [px, py], [px + 7, py + 12]], M); g.fillStyle = W; g.fillRect(px - 8, py + 12, 16, 1.6); m < 0 ? feather(g, px, py + 7, 0.62, W) : heavy && dot(g, px, py + 8.6, 3.2, W); } };

export const SCENES = {
  scarabee: (g, t) => { const x = 128 - ((t * 26) % 150), r = 8; line(g, [[0, 30], [COLS, 30]], D); for (let i = 0; i < 22; i++) { g.fillStyle = D; g.fillRect((i * 37.3) % COLS, 31 - (i % 2), 2, 1); } beetle(g, x, 21, t); const bx = x + 20; dot(g, bx, 20, r, M); for (let i = 0; i < 3; i++) { const a = -t * 3.4 + (i * TAU) / 3; dot(g, bx + 4.4 * Math.cos(a), 20 + 4.4 * Math.sin(a), 1.4, B); } },
  cercueil: (g, t) => { const k = Math.min(1, t / 0.9) * 26; coffin(g, 80, 17, 0.82, W); poly(g, [[74 - k, 2], [80 - k, 1], [80 - k, 30], [75 - k, 30], [72 - k, 12]], M); poly(g, [[86 + k, 2], [80 + k, 1], [80 + k, 30], [85 + k, 30], [88 + k, 12]], M); for (let i = 0; i < 10; i++) { const a = (i * TAU) / 10 + t * 0.4; line(g, [[80 + 13 * Math.cos(a), 16 + 13 * Math.sin(a)], [80 + 20 * Math.cos(a), 16 + 20 * Math.sin(a)]], D); } },
  masque: (g, t) => { g.save(); g.translate(80, 16); g.scale(1 + 0.04 * Math.sin(t * 6), 1); poly(g, [[-9, -13], [0, -16], [9, -13], [14, -2], [15, 15], [7, 15], [6, 8], [-6, 8], [-7, 15], [-15, 15], [-14, -2]], W); for (let i = 0; i < 6; i++) for (const m of [-1, 1]) line(g, [[m * 8.4, -8 + i * 4], [m * 15, -7 + i * 4]], B); poly(g, [[-7, -9], [7, -9], [6.5, 1], [3, 7], [-3, 7], [-6.5, 1]], M); const o = Math.sin(t * 9) > -0.4; for (const m of [-1, 1]) { g.fillStyle = o ? W : B; g.fillRect(m * 3.4 - 2, -4, 4, 2); line(g, [[m * 1.4, -6.5], [m * 5.6, -6.5]], B); } g.fillStyle = B; g.fillRect(-2, 3, 4, 1); g.fillStyle = W; g.fillRect(-1.2, 7, 2.4, 7); g.restore(); for (let i = 0; i < 14; i++) { const u = (t * 0.9 + i / 14) % 1, a = i * 2.4; dot(g, 80 + (20 + 62 * u) * Math.cos(a), 16 + (16 + 20 * u) * Math.sin(a), 1.4, u < 0.5 ? W : D); } },
  sable: (g, t) => { const k = Math.min(1, t / 2.2); for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? D : M; g.fillRect(44 + i * 6, 6 + i * 3.6, 76 - i * 12, 3); } g.fillStyle = W; g.beginPath(); g.moveTo(20, 32); for (let x = 20; x <= 140; x += 4) g.lineTo(x, 32 - (1 - k) * 26 * Math.exp(-(((x - 80) / 34) ** 2)) - 2 * Math.abs(Math.sin(x)) * (1 - k)); g.lineTo(140, 32); g.fill(); for (let i = 0; i < 26; i++) { const u = (t * 1.3 + i * 0.137) % 1; g.fillStyle = i % 2 ? W : M; g.fillRect(56 + ((i * 17.3) % 48) - 20 * u * Math.sin(i), 6 + 26 * u, 1, 1); } },
  canopes: (g, t) => { for (let i = 0; i < 4; i++) { const x = 32 + i * 32, h = 1.6 * Math.max(0, Math.sin(t * 6 - i * 1.4)), c = i % 2 ? M : W; poly(g, [[x - 5, 31], [x - 8, 17], [x + 8, 17], [x + 5, 31]], c); g.fillStyle = B; g.fillRect(x - 1, 20, 2, 8); const y = 11 - h; dot(g, x, y, 5, c); if (i === 1) { poly(g, [[x - 4, y - 3], [x - 4, y - 10], [x - 1, y - 4]], c); poly(g, [[x + 4, y - 3], [x + 4, y - 10], [x + 1, y - 4]], c); } if (i === 2) poly(g, [[x + 3, y - 2], [x + 9, y + 1], [x + 3, y + 3]], c); if (i === 3) dot(g, x, y + 2, 4, c); g.fillStyle = B; g.fillRect(x - 3, y - 1, 1.6, 1.4); g.fillRect(x + 1.6, y - 1, 1.6, 1.4); } },
  miroirs: (g, t) => { const P = [[4, 2], [58, 27], [92, 5], [128, 26], [158, 10]], u = Math.min(P.length - 1, t * 2.6); for (let i = 0; i < P.length - 1; i++) if (u > i) { const k = Math.min(1, u - i), a = P[i], b = P[i + 1]; line(g, [a, [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]], W, 2); } for (const [x, y] of P.slice(1, 4)) { circle(g, x, y, 4.5, M); line(g, [[x, y + 4], [x, y + 8]], M); } dot(g, 2, 1, 6, W); },
  balance: (g, t) => { balance(g, 80, 7, 0.2 * Math.sin(t * 2.2) * Math.exp(-t * 0.25), true); walker(g, 26, 31, 0, M, 1); eye(g, 134, 15, 0.8, D); },
  portes: (g, t) => { for (let i = 5; i >= 0; i--) { const k = (i + ((t * 0.8) % 1)) / 6, w = 8 + 66 * k * k, h = 5 + 24 * k; g.strokeStyle = k > 0.6 ? W : k > 0.3 ? M : D; g.strokeRect(80 - w, 16 - h * 0.55, w * 2, h * 1.3); } const s = 0.5 + 0.5 * Math.sin(t * 9); dot(g, 80, 16, 2 + s, W); },
  barque: (g, t) => { for (let i = 0; i < 26; i++) { g.fillStyle = (i + Math.floor(t * 3)) % 5 ? D : W; g.fillRect((i * 61.3) % COLS, (i * 7.9) % 16, 1, 1); } bark(g, 80 + 34 * Math.sin(t * 0.7), 21 + Math.sin(t * 2)); for (let i = 0; i < 2; i++) wave(g, 27 + i * 3, 1.2, t * (2 + i) + i, i ? D : M); },
  dalles: (g, t) => { for (let i = 0; i < 6; i++) { const f = Math.max(0, (t % 3) * 1.6 - i * 0.35), y = 20 + 30 * f * f * 0.4, a = f * (i % 2 ? 0.7 : -0.6); if (y > 40) continue; g.save(); g.translate(18 + i * 25, y); g.rotate(a); g.fillStyle = i % 2 ? M : W; g.fillRect(-11, -3, 22, 6); g.fillStyle = B; g.fillRect(-7, -1, 14, 1); g.restore(); } walker(g, 18 + Math.min(130, (t % 3) * 48), 17, t * 2, W); },
  tresor: (g, t) => { for (let i = 0; i < 40; i++) { const u = (t * 0.7 + i * 0.0731) % 1; g.fillStyle = i % 3 ? M : W; g.fillRect((i * 43.7) % COLS, 32 * u, 2, 1); } poly(g, [[44, 32], [52, 24], [66, 21], [80, 18], [94, 21], [108, 24], [116, 32]], M); coffin(g, 80, 14, 0.62, W); for (const x of [56, 104]) { circle(g, x, 22, 6, W); for (let i = 0; i < 6; i++) { const a = (i * TAU) / 6 + t * 0.6; line(g, [[x, 22], [x + 6 * Math.cos(a), 22 + 6 * Math.sin(a)]], W); } } },
  serpent: (g, t) => { snake(g, t, W); for (let i = 0; i < 12; i++) { g.fillStyle = D; g.fillRect((i * 53.1 + t * 12) % COLS, (i * 5.7) % 12, 2, 1); } },
  soleil: (g, t) => { const r = 7 + Math.min(6, t * 5); for (let i = 0; i < 14; i++) { const a = (i * TAU) / 14 + t * 0.3, l = r + 6 + 5 * Math.sin(t * 5 + i); line(g, [[80 + (r + 2) * Math.cos(a), 15 + (r + 2) * Math.sin(a)], [80 + l * 1.8 * Math.cos(a), 15 + l * Math.sin(a)]], M, 1.4); } dot(g, 80, 15, r, W); for (const x of [18, 38, 122, 142]) column(g, x, D); },
  registre: (g, t) => { line(g, [[0, 31], [COLS, 31]], M); for (let i = 0; i < 9; i++) { const x = ((i * 24 + t * 14) % 216) - 20; walker(g, x, 30, t + i, i % 3 ? M : W, i % 3 === 1 ? 1 : 0); } for (let i = 0; i < 27; i++) { g.fillStyle = i % 2 ? D : M; g.fillRect(i * 6, 0, 4, 2); } },
  oeil: (g, t) => { eye(g, 80, 14, 1.25 + 0.05 * Math.sin(t * 5), W); for (const x of [22, 44, 116, 138]) { g.strokeStyle = M; g.beginPath(); g.ellipse(x, 11, 4, 6, 0, 0, TAU); g.stroke(); line(g, [[x - 6, 18], [x + 6, 18]], M, 2); line(g, [[x, 17], [x, 29]], M, 2); } },
};
void ROWS;
export const attract = [['LE TOMBEAU SCELLÉ', 'VALLÉE DES ROIS · 1922'], ['TROIS CERCUEILS', 'L’UN DANS L’AUTRE'], ['VOTRE BILLE', 'CONTRE UNE PLUME']];
export const cards = [
  ['LE CERCUEIL', 'Trois coups, trois couvercles.', 'Le quatrième trouve le masque :', 'trois billes sortent de la tombe !', 'Le puits ouvre les chambres.'],
  ['LA BALANCE', 'Le sceau l’éveille, la barque y mène.', 'Batteur gauche, plateau gauche ;', 'batteur droit, plateau droit.', 'Tenez le fléau droit.'],
];
// Ré, mode à seconde augmentée : harpe et hautbois à trois temps larges ; puis une danse à 4/4 menée par les sistres.
const HARPE = [
  2, _, 3, _, 6, _, 7, _, _, 6, 3, _, 2, _, _, _,
  7, _, 9, _, 10, _, 9, 7, 6, _, _, 7, 3, _, _, _,
  10, _, _, 9, 7, _, 6, _, 7, _, 9, _, 6, _, 3, _,
  2, _, 3, 6, 3, _, 2, _, -2, _, 1, _, 2, _, _, _,
];
const LENT = [[2, 'M'], [2, 'M'], [3, 'M'], [2, 'M']];
const DANSE = [
  2, _, 2, 3, 6, _, 3, _, 2, 3, 6, 7, 6, _, 3, _, 7, _, 7, 9, 10, _, 9, _, 7, 6, 7, 9, 6, _, _, _,
  10, _, 10, 9, 7, _, 9, _, 6, _, 7, 6, 3, _, 6, _, 2, 3, 6, 3, 7, 6, 3, 2, 1, _, 3, _, 2, _, _, _,
  14, _, 14, 13, 10, _, 13, _, 9, 10, 13, 10, 9, _, 7, _, 6, _, 7, 9, 10, 9, 7, 6, 3, _, 6, _, 7, _, _, _,
  9, 7, 6, _, 7, 6, 3, _, 6, 3, 2, _, 3, 2, 1, _, 2, _, 6, _, 9, _, 13, _, 14, _, _, 9, 2, _, _, _,
];
const PAS = [[2, 'M'], [7, 'm'], [3, 'M'], [2, 'M'], [2, 'M'], [7, 'm'], [3, 'M'], [2, 'M']];
const lent = { per: 16, tune: HARPE, chords: LENT, bassOn: { 0: 0, 10: 7 }, compOn: [4, 8, 14], kick: [0], snare: [10], hat: [4, 12] };
const danse = { per: 16, tune: DANSE, chords: PAS, bassOn: { 0: 0, 3: 0, 6: 7, 10: 0, 12: 7 }, compOn: [4, 7, 12, 15], kick: [0, 3, 8, 11], snare: [6, 14], hat: [0, 2, 4, 5, 6, 8, 10, 12, 13, 14] };
export const songs = {
  calme: { ...lent, speed: 300, lead: 'pluck', second: 'flute', secondUp: 12, up: 0, air: 0.55, comp: 0.26, compVoice: 'pluck', bass: 0.42, drum: 0.14 },
  mission: { ...danse, speed: 460, lead: 'reed', second: 'pluck', secondUp: 0, up: 0, air: 0.55, comp: 0.32, compVoice: 'pluck', bass: 0.6, drum: 0.5 },
  multi: { ...danse, speed: 560, lead: 'reed', second: 'bell', secondUp: 12, up: 2, air: 0.62, comp: 0.4, compVoice: 'pluck', bass: 0.8, drum: 0.85 },
  final: { ...danse, speed: 600, lead: 'brass', second: 'organ', secondUp: 12, up: 5, air: 0.72, comp: 0.5, bass: 0.9, drum: 1 },
  ouvert: { ...lent, speed: 300, lead: 'bell', up: 12, air: 0.85, comp: 0, bass: 0, drum: 0 },
};
