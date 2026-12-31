// Le Voyage dans la Lune : afficheur (un film muet, il tremble un peu), cartes et musique (piano de salle, galop de féerie).
import { COLS, D, M, ROWS, W, circle, dot, poly, wave } from '../../dmd.js';
import { _ } from '../../music.js';

const line = (g, pts, c, w = 1) => { g.lineWidth = w; poly(g, pts, null, c); g.lineWidth = 1; };
const B = '#000';
/** La Lune : open 0..1, wince 0..1, look -1..1. */
const luna = (g, x, y, r, { open = 0, wince = 0, look = 0, shell = false } = {}) => {
  dot(g, x, y, r, W);
  dot(g, x - r * 0.62, y - r * 0.5, r * 0.12, M); dot(g, x + r * 0.68, y + r * 0.42, r * 0.1, M);
  for (const m of [-1, 1]) {
    const ex = x + m * r * 0.38, ey = y - r * 0.22;
    if (shell && m > 0) { poly(g, [[ex - 3, ey - 5], [ex + 3, ey - 2], [ex + 11, ey - 9], [ex + 6, ey - 14]], M); line(g, [[ex - 3, ey - 5], [ex + 3, ey - 2]], B); continue; }
    if (wince > 0.5) line(g, [[ex - r * 0.18, ey - 1], [ex, ey + 1], [ex + r * 0.18, ey - 1]], B, 1.4);
    else { dot(g, ex, ey, r * 0.19, B); dot(g, ex + look * r * 0.08, ey, r * 0.08, W); }
  }
  line(g, [[x, y - r * 0.1], [x - r * 0.12, y + r * 0.2], [x + r * 0.08, y + r * 0.22]], M);
  if (open > 0.05) { g.fillStyle = B; g.beginPath(); g.ellipse(x, y + r * 0.54, r * 0.32, r * 0.08 + r * 0.24 * open, 0, 0, 7); g.fill(); } else line(g, [[x - r * 0.35, y + r * 0.46], [x, y + r * 0.58], [x + r * 0.35, y + r * 0.46]], B, 1.4);
};
const capsule = (g, x, y, a, s = 1, c = W) => { const k = (u, v) => [x + s * (u * Math.cos(a) - v * Math.sin(a)), y + s * (u * Math.sin(a) + v * Math.cos(a))]; poly(g, [k(-8, -4), k(3, -4), k(8, -2), k(10, 0), k(8, 2), k(3, 4), k(-8, 4)], c); line(g, [k(-4, -4), k(-4, 4)], B); line(g, [k(2, -4), k(2, 4)], B); };
const stars = (g, t, n = 26) => { for (let i = 0; i < n; i++) { g.fillStyle = (i + Math.floor(t * 4)) % 5 ? D : M; g.fillRect((i * 61.3) % COLS, (i * 17.9) % ROWS, 1, 1); } };
const star5 = (g, x, y, r, a, c) => { poly(g, Array.from({ length: 10 }, (_v, i) => { const q = a - Math.PI / 2 + (i * Math.PI) / 5, s = i % 2 ? r * 0.48 : r; return [x + s * Math.cos(q), y + s * Math.sin(q)]; }), c); g.fillStyle = B; g.fillRect(x - r * 0.24, y - r * 0.14, 1, 1); g.fillRect(x + r * 0.16, y - r * 0.14, 1, 1); g.fillRect(x - r * 0.15, y + r * 0.16, r * 0.34, 1); };
const cloud = (g, x, y, r, c) => { for (let i = 0; i < 7; i++) dot(g, x + r * 0.62 * Math.cos(i * 0.9), y + r * 0.5 * Math.sin(i * 0.9), r * 0.46, c); };
const sage = (g, x, y, c, k = 0) => { poly(g, [[x - 5, y], [x - 2, y - 11], [x + 2, y - 11], [x + 5, y]], c); dot(g, x, y - 13, 2.2, W); poly(g, [[x - 3.5, y - 14], [x + k, y - 25], [x + 3.5, y - 14]], c); };
const imp = (g, x, y, t, c = M) => { const h = Math.abs(Math.sin(t * 6)) * 4; dot(g, x, y - 15 - h, 3, c); poly(g, [[x - 3, y - 12 - h], [x + 3, y - 12 - h], [x + 1.5, y - 5 - h], [x - 1.5, y - 5 - h]], c); const a = 3 * Math.sin(t * 9); line(g, [[x - 3, y - 11 - h], [x - 7, y - 14 - h - a], [x - 6, y - 18 - h]], c); line(g, [[x + 3, y - 11 - h], [x + 7, y - 14 - h + a], [x + 6, y - 18 - h]], c); line(g, [[x - 1, y - 5 - h], [x - 4, y - 2 - h], [x - 2, y]], c); line(g, [[x + 1, y - 5 - h], [x + 4, y - 2 - h], [x + 2, y]], c); };
const cannonAt = (g, x, y, a, c) => { const k = (u, v) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]; poly(g, [k(-8, -5), k(24, -3.5), k(24, 3.5), k(-8, 5)], c); circle(g, x, y + 4, 5, W); };

export const SCENES = {
  obus: (g, t) => { stars(g, t); const u = Math.min(1, (t % 3.2) / 1.3), hit = u >= 1; luna(g, 122, 16, 14, { wince: hit ? 0 : 0, open: hit ? 0.7 : 0.2, look: -1, shell: hit }); cannonAt(g, 14, 25, -0.35, M); if (!hit) { const x = 34 + 88 * u, y = 18 - 22 * u + 18 * u * u; capsule(g, x, y, -0.3 + 0.5 * u); cloud(g, 36 + 8 * u, 17, 5 + 6 * u, u < 0.5 ? M : D); } },
  congres: (g, t) => { for (let i = 0; i < 6; i++) sage(g, 14 + i * 13, 31, i % 2 ? D : M, Math.sin(t * 3 + i)); line(g, [[104, 30], [110, 18], [116, 30]], M); const a = -0.6 + 0.08 * Math.sin(t * 2); line(g, [[110, 18], [110 + 26 * Math.cos(a), 18 + 26 * Math.sin(a)]], W, 4); dot(g, 148, 6, 4, W); },
  camera: (g, t) => { g.fillStyle = M; g.fillRect(66, 12, 24, 14); g.fillRect(58, 16, 8, 6); circle(g, 72, 7, 5, W); circle(g, 84, 7, 5, W); for (const x of [72, 84]) line(g, [[x, 7], [x + 5 * Math.cos(t * 5), 7 + 5 * Math.sin(t * 5)]], W); const a = t * 8; line(g, [[91, 19], [95, 19], [95 + 5 * Math.cos(a), 19 + 5 * Math.sin(a)]], W, 1.5); line(g, [[72, 26], [66, 32]], W); line(g, [[84, 26], [90, 32]], W); for (let i = -1; i < 14; i++) for (const y of [2, 27]) if (Math.abs(i * 12 + 6 - 78) > 26) { g.fillStyle = D; g.fillRect(i * 12 + ((t * 30) % 12), y, 6, 3); } },
  champignons: (g, t) => { for (let i = 0; i < 6; i++) { const k = Math.min(1, Math.max(0.15, (t * 0.9 - i * 0.22) % 3)), x = 16 + i * 26, h = 20 * k; g.fillStyle = D; g.fillRect(x - 2, 32 - h, 4, h); g.fillStyle = i % 2 ? M : W; g.beginPath(); g.ellipse(x, 32 - h, 11 * k, 8 * k, 0, Math.PI, 0); g.fill(); g.fillStyle = B; for (const [a, b] of [[-5, -3], [1, -5], [5, -2]]) g.fillRect(x + a * k, 32 - h + b * k, 2, 1); } },
  selenites: (g, t) => { for (let i = 0; i < 5; i++) { const u = (t * 0.7 + i * 0.37) % 1.6, x = 20 + i * 30; if (u < 1.1) imp(g, x, 31, t + i, i % 2 ? W : M); else cloud(g, x, 21 - 6 * (u - 1.1), 6 + 14 * (u - 1.1), u < 1.35 ? W : D); } },
  terre: (g, t) => { stars(g, t); const y = Math.max(13, 34 - t * 9); dot(g, 80, y, 11, M); poly(g, [[76, y - 8], [83, y - 6], [81, y], [84, y + 6], [79, y + 8], [77, y]], W); poly(g, [[70, y - 3], [74, y - 2], [73, y + 3]], W); circle(g, 80, y, 13, D); poly(g, [[0, 32], [18, 26], [34, 29], [58, 24], [92, 28], [120, 23], [142, 28], [160, 25], [160, 32]], D); star5(g, 30, 9, 6, 0.2 * Math.sin(t * 2), M); star5(g, 130, 9, 6, -0.2 * Math.sin(t * 2), M); },
  parade: (g, t) => { for (let i = 0; i < 9; i++) { const x = ((i * 24 + t * 22) % 210) - 20; i % 3 === 1 ? capsule(g, x, 22, 0, 1, W) : i % 3 ? imp(g, x, 31, t + i, M) : sage(g, x, 31, i % 2 ? M : W); } for (let i = 0; i < 20; i++) { g.fillStyle = i % 2 ? D : M; g.fillRect((i * 43.7) % COLS, (i * 11 + t * 18) % ROWS, 2, 1); } },
  eternue: (g, t) => { const k = Math.min(1, t / 0.5); luna(g, 34, 16, 14 + 2 * Math.sin(Math.min(1, t / 0.5) * Math.PI), { open: k < 1 ? 0.1 : 1, wince: 1 }); if (k >= 1) for (let i = 0; i < 14; i++) { const u = ((t - 0.5) * 0.9 + i * 0.071) % 1, a = -0.55 + (i / 13) * 1.1; dot(g, 48 + 116 * u, 23 + 60 * u * Math.sin(a) * 0.5, i % 5 ? 1.2 + 3 * u : 3, i % 5 ? D : W); } },
  canon: (g, t) => { cannonAt(g, 46, 22, -0.3 + 0.22 * Math.sin(t * 2.2), M); luna(g, 124 + 5 * Math.sin(t * 2.6), 14, 11, { look: -1, open: 0.2 + 0.2 * Math.sin(t * 5) }); const s = 40 - 3 * (t % 3); dot(g, s, 13 + Math.sin(t * 30), 1.8 + Math.sin(t * 40), W); },
  lune: (g, t) => { const r = 9 + Math.min(6, t * 6); stars(g, t); luna(g, 80, 16, r, { wince: t < 0.7 ? 1 : 0, open: t < 0.7 ? 0.5 : 0, look: Math.sin(t * 2) }); for (const m of [-1, 1]) line(g, [[80 + m * 22, 31], [80 + m * 60, 31]], D, 2); },
  bouche: (g, t) => { luna(g, 80, 16, 15, { open: 0.7 + 0.3 * Math.sin(t * 6), look: Math.sin(t * 3) }); const u = (t * 0.8) % 1; dot(g, 20 + 56 * u, 24, 3 * (1 - 0.5 * u), W); dot(g, 140 - 56 * u, 24, 3 * (1 - 0.5 * u), W); },
  oeil: (g, t) => { luna(g, 80, 17, 15, { open: 0.5 + 0.4 * Math.sin(t * 9), shell: true }); for (let i = 0; i < 3; i++) { const u = (t * 1.1 + i / 3) % 1; dot(g, 86, 15 + 17 * u, 1.4, u < 0.6 ? M : D); } for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; line(g, [[80 + 22 * Math.cos(a), 16 + 22 * Math.sin(a)], [80 + (30 + 5 * Math.sin(t * 8 + i)) * Math.cos(a), 16 + 30 * Math.sin(a)]], D); } },
  decor: (g, t) => { const u = Math.min(1, t / 0.9), x = 80 * (1 - u); g.fillStyle = D; g.fillRect(-x, 3, 79, 26); g.fillRect(81 + x, 3, 79, 26); g.save(); g.translate(-x, 0); luna(g, 44, 15, 8); g.restore(); g.save(); g.translate(x, 0); star5(g, 116, 15, 9, 0.1 * Math.sin(t * 3), W); g.restore(); for (const y of [2, 29]) line(g, [[0, y], [COLS, y]], M); },
  mer: (g, t) => { const y = 14 + 3 * Math.sin(t * 2); capsule(g, 80, y + 2, -1.2 + 0.2 * Math.sin(t * 1.4), 1); for (let i = 0; i < 4; i++) wave(g, 19 + i * 4, 2, t * (2.4 - i * 0.4) * (i % 2 ? -1 : 1) + i, [M, D, W, M][i]); },
  roi: (g, t) => { imp(g, 80, 31, t * 0.4, W); line(g, [[72, 9], [70, 2], [75, 6], [80, 0], [85, 6], [90, 2], [88, 9]], W); for (const m of [-1, 1]) { imp(g, 80 + m * 28, 31, t + m, M); imp(g, 80 + m * 52, 31, t * 1.1 + m * 2, D); line(g, [[80 + m * 40, 31], [80 + m * 40, 8]], M); } },
};
export const attract = [['LE VOYAGE DANS LA LUNE', 'STUDIO DE MONTREUIL · 1902'], ['ELLE GARDE DEUX BILLES EN JOUE', 'À LA TROISIÈME, ELLE ÉTERNUE'], ['CHARGEZ L’OBUS', 'ET VISEZ L’ŒIL']];
export const cards = [
  ['LA LUNE', 'Trois coups la font approcher.', 'Bouche ouverte, elle garde la bille ;', 'à la troisième, elle éternue tout !', 'La trappe donne les tableaux.'],
  ['LE CANON', 'La trappe ou la comète le chargent.', 'Un batteur le tourne, les deux tirent.', 'Le parapluie : gauche, la Lune ;', 'droite, la Terre.'],
];
// Valse lente de piano en fa, douze cases par mesure (trois temps de quatre), puis un galop de fête foraine.
const VALSE = [
  5, _, _, _, 9, _, _, _, 12, _, _, _, 14, _, 12, _, 11, _, 12, _, 9, _, _, _,
  7, _, _, _, 10, _, _, _, 14, _, _, _, 16, _, 14, _, 12, _, 10, _, 7, _, _, _,
  10, _, _, _, 9, _, 10, _, 14, _, _, _, 12, _, _, _, 9, _, 8, _, 9, _, _, _,
  7, _, 9, _, 10, _, 12, _, 4, _, _, _, 5, _, _, _, _, _, _, _, _, _, _, _,
];
const SOFT = [[5, 'M'], [5, 'M'], [0, 'M'], [0, 'M'], [-2, 'M'], [5, 'M'], [0, 'M'], [5, 'M']];
const GALOP = [
  12, _, 12, 14, 12, _, 9, _, 5, _, 9, _, 12, _, _, _, 14, _, 14, 16, 14, _, 10, _, 7, _, 10, _, 14, _, _, _,
  16, _, 17, 16, 14, _, 12, _, 10, _, 12, 10, 9, _, 7, _, 9, 10, 9, 8, 9, _, 12, _, 5, _, 7, _, 5, _, _, _,
  17, _, 17, _, 16, 17, 16, 14, 12, _, 9, _, 12, _, _, _, 14, _, 14, _, 13, 14, 13, 10, 7, _, 10, _, 14, _, _, _,
  12, 11, 12, 14, 16, _, 14, _, 12, _, 10, _, 9, _, 7, _, 5, _, 9, _, 12, _, 16, _, 17, _, _, _, 5, _, _, _,
];
const FAIR = [[5, 'M'], [0, 'M'], [0, 'M'], [5, 'M'], [5, 'M'], [-2, 'M'], [0, 'M'], [5, 'M']];
const waltz = { per: 12, bassOn: { 0: 0 }, compOn: [4, 8], kick: [0], snare: [], hat: [] };
const gallop = { per: 16, tune: GALOP, chords: FAIR, bassOn: { 0: 0, 4: 7, 8: 12, 12: 7 }, compOn: [2, 6, 10, 14], kick: [0, 8], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] };
export const songs = {
  calme: { ...waltz, speed: 400, tune: VALSE, chords: SOFT, lead: 'pluck', second: 'flute', secondUp: 12, up: 0, air: 0.55, comp: 0.3, compVoice: 'pluck', bass: 0.42, drum: 0.06 },
  mission: { ...gallop, speed: 620, lead: 'pluck', second: 'reed', secondUp: 0, up: 0, air: 0.6, comp: 0.34, compVoice: 'pluck', bass: 0.6, drum: 0.45 },
  multi: { ...gallop, speed: 740, lead: 'reed', second: 'bell', secondUp: 12, up: 2, air: 0.64, comp: 0.42, compVoice: 'pluck', bass: 0.8, drum: 0.85 },
  final: { ...gallop, speed: 780, lead: 'brass', second: 'organ', secondUp: 12, up: 5, air: 0.75, comp: 0.5, bass: 0.9, drum: 1 },
  ouvert: { ...waltz, speed: 400, tune: VALSE, chords: SOFT, lead: 'bell', up: 12, air: 0.9, comp: 0, bass: 0, drum: 0 },
};
