// Illustration : la moquette de la salle, un tableau de pixels dont chaque pixel est une touffe. Au milieu le tunnel ;
// il en part un ruban de couleurs vers chaque tir. Tout est posé sur la même trame, en marches d'escalier.
import { AXIS, H, W, X, mirror } from '../../kit/cabinet.js';
import { Draw, plasticsArt } from '../../view/draw.js';
import { BAY, BUMPERS, CAVE, COIN, DALLE, NODES } from './plan.js';
import { C, INSERTS } from './look.js';
import { letters, pixels, size, wordWidth, TINTS } from './sprites.js';

const INK = '#0a0812', CREAM = '#f6f3ea';
export const FONT = 'Menlo, "DejaVu Sans Mono", Consolas, monospace';
export const PX = 0.0036; // une touffe
const RAIN = ['#ff2f6d', '#ff7a1a', '#ffc81f', '#2fce6a', '#19c4e0', '#6a4bff'];
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** Rubans : du tunnel à chaque tir, en segments à 0, 45 ou 90 degrés. */
const RIBBONS = [
  [[-0.05, 0.44], [-0.155, 0.545], [-0.2435, 0.6335], [-0.2435, 0.9]], [[-0.04, 0.45], [-0.1645, 0.5745], [-0.1645, 0.66]], [[-0.026, 0.46], [-0.081, 0.515], [-0.081, 0.66]], [[0.0, 0.46], [0.006, 0.52], [0.006, 0.68]],
  [[0.03, 0.46], [0.105, 0.535], [0.105, 0.63]], [[0.04, 0.45], [0.18, 0.59], [0.18, 0.63]], [[0.05, 0.44], [0.155, 0.545], [0.2435, 0.6335], [0.2435, 0.9]],
].map((l) => l.map(([u, y]) => [X(u), y]));
const LENGTH = (l) => l.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - l[i][0], p[1] - l[i][1]), 0);
/** Distance signée au ruban, et chemin parcouru. */
const along = (l, x, y) => {
  let best = [9, 0], s = 0;
  for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], dx = b[0] - a[0], dy = b[1] - a[1], q = Math.hypot(dx, dy), t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (q * q))), d = Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); if (d < Math.abs(best[0])) best = [d * Math.sign((x - a[0]) * dy - (y - a[1]) * dx || 1), s + t * q]; s += q; }
  return best;
};
/** Bande de couleur de chaque tir : celle de sa flèche. */
const HUES = [['#0e6f8c', '#19c4e0', '#a6f3ff'], ['#12733a', '#35c456', '#b6f5b0'], ['#a86a08', '#ffc81f', '#fff0a8'], ['#a8400a', '#ff7a1a', '#ffd0a0'], ['#8c1450', '#ff2f8d', '#ffb8d8'], ['#8c1420', '#f0323c', '#ffb4b0'], ['#0e6f8c', '#19c4e0', '#a6f3ff']];

/** L'œil du tunnel : carrés emboîtés, qui filent vers le noir. */
export function eye(d) {
  const [x, y] = C, r = 0.0515, s = 0.0032;
  d.g.save(); d.disc(x, y, r); d.g.clip();
  const n = Math.ceil(r / s);
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
    const q = Math.max(Math.abs(i), Math.abs(j)), deep = q / n, k = Math.floor(9 * Math.log2(1 + q * 0.42)) % 6, c = blend([8, 6, 20], hex(RAIN[k]), Math.min(1, 0.12 + deep * 1.05) * ((Math.abs(Math.abs(i) - Math.abs(j)) < 1) ? 0.45 : 1));
    d.g.fillStyle = q < 2 ? '#fff8dc' : `rgb(${c.map(Math.round).join()})`; d.g.fillRect(x + i * s - s / 2, y + j * s - s / 2, s * 0.93, s * 0.93);
  }
  d.g.restore();
}
export const plastics = () => plasticsArt({ colors: ['#2a1a6a', '#e52b86'], ink: INK, edge: '#ffcb1f', n: 10, motif: (d) => { for (const m of [(x) => x, mirror]) for (const [u, y] of [[-0.262, 0.42], [-0.262, 0.575]]) d.disc(m(X(u)), y, 0.006).fill('#ffcb1f').stroke(INK, 0.0012); } });

export function art() {
  const d = new Draw({ ink: INK, cream: CREAM, line: CREAM, lane: '#0c0918', seed: 7, font: FONT }), { g } = d;
  g.fillStyle = INK; g.fillRect(0, 0, W, H);
  const nx = Math.ceil(W / PX), ny = Math.ceil(H / PX), grid = Array.from({ length: ny }, () => new Array(nx).fill(null)), ribbon = RIBBONS.map(LENGTH);
  const night = [[0, '#2a1060'], [0.22, '#3a1478'], [0.42, '#23125c'], [0.66, '#160f3e'], [1, '#0b0a22']].map(([t, c]) => [t, hex(c)]);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = (i + 0.5) * PX, y = (j + 0.5) * PX, dit = bayer[(j % 4) * 4 + (i % 4)] / 16;
    // Nuit tramée : quatre teintes, jamais de dégradé lisse.
    let t = Math.min(0.999, y / 1.2 + (dit - 0.5) * 0.11), k = night.findIndex((q) => q[0] > t); if (k < 1) k = 1;
    let c = night[(t - night[k - 1][0]) / (night[k][0] - night[k - 1][0]) > 0.5 ? k : k - 1][1];
    // Anneaux carrés autour du tunnel, de plus en plus rares.
    const q = Math.max(Math.abs(x - C[0]), Math.abs(y - C[1]) * 0.98), ring = Math.floor((q - 0.05) / PX);
    if (q > 0.1 && y < 0.62 && ring % 9 === 0 && dit > 0.25 + q * 1.1) c = hex(['#5b2bd0', '#8c2bc4', '#c42b9c'][Math.floor(ring / 9) % 3]);
    // Rubans.
    RIBBONS.forEach((l, n) => { const [a, s] = along(l, x, y), w = Math.abs(a); if (w > 0.0165 || s < 0.001) return; const h = HUES[n], fade = Math.min(1, (ribbon[n] - s) / 0.03); if (fade < dit) return; c = hex(w > 0.0128 ? INK : w > 0.0092 ? h[0] : w > 0.0044 ? h[1] : (Math.floor(s / PX) % 8 < 5 ? h[2] : h[1])); });
    grid[j][i] = c;
  }
  // Semis fluorescent : zigzags, croix, confettis, et la ménagerie.
  const set = (i, j, c) => { if (grid[j]?.[i]) grid[j][i] = typeof c === 'string' ? hex(c) : c; };
  const free = (x, y, r) => y > 0.27 && Math.hypot(x - C[0], y - C[1]) > 0.115 + r && RIBBONS.every((l) => Math.abs(along(l, x, y)[0]) > 0.0165 + r) && !(Math.abs(x - DALLE.x) < 0.108 + r && Math.abs(y - DALLE.y) < 0.045 + r);
  const put = (name, x, y) => { const [w, h] = size(name), i0 = Math.round(x / PX - w / 2), j0 = Math.round(y / PX - h / 2); for (const [i, j] of pixels(name)) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) set(i0 + i + a, j0 + j + b, INK); for (const [i, j, c] of pixels(name)) set(i0 + i, j0 + j, TINTS[c]); };
  for (let n = 0; n < 420; n++) {
    const x = d.rnd() * W, y = 0.27 + d.rnd() * 0.92, c = RAIN[Math.floor(d.rnd() * 6)], i = Math.round(x / PX), j = Math.round(y / PX), kind = d.rnd();
    if (!free(x, y, 0.012)) continue;
    if (kind < 0.35) for (let a = 0; a < 7; a++) set(i + a, j + [0, 1, 2, 1, 0, 1, 2][a], c);
    else if (kind < 0.55) for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) set(i + a, j + b, c);
    else set(i, j, c), set(i + 1, j, c);
  }
  for (const [name, u, y] of [['sou', -0.2, 0.505], ['bogue', 0.215, 0.505], ['coeur', -0.135, 0.36], ['cerise', 0.135, 0.36], ['bolide', -0.128, 0.585], ['voilier', 0.142, 0.655], ['guetteur', -0.215, 0.43], ['coupe', 0.2, 0.43], ['guetteur', 0.05, 1.03], ['voilier', 0.125, 1.03], ['bogue', -0.15, 1.035], ['coeur', -0.03, 1.11]]) put(name, X(u), y);
  // Devant les batteurs : un pavé de briques, clair comme une devanture, et le nom de la table en gros points.
  for (let j = 0; j * PX < 0.262; j++) for (let i = 0; i < nx; i++) {
    const row = Math.floor(j / 4), shift = row % 2 ? 5 : 0, mortar = j % 4 === 0 || (i + shift) % 10 === 0, x = (i + 0.5) * PX, edge = 0.262 - 0.055 * Math.min(1, Math.abs(x - AXIS) / 0.2) ** 2;
    if ((j + 0.5) * PX > edge) continue;
    const tone = ['#ff7a1a', '#ff9a2a', '#ffb52a', '#ffc81f'][Math.max(0, Math.min(3, Math.floor((j * PX) / 0.066 + (bayer[(j % 4) * 4 + (i % 4)] / 16 - 0.5) * 0.9)))];
    grid[j][i] = mortar ? hex('#5c1236') : (j % 4 === 3 ? blend(hex(tone), [255, 255, 255], 0.35) : hex(tone));
  }
  // Deux lignes, entre les renvois : au-delà, ils les couperaient.
  for (const [title, top, color] of [['UNE PIÈCE', 0.3075, '#ffe9a0'], ['DE PLUS', 0.2765, '#7fe8ff']]) {
    const i0 = Math.round(AXIS / PX - wordWidth(title) / 2), j1 = Math.round(top / PX), at = [];
    letters(title, (i, j) => at.push([i0 + i, j1 - j]));
    for (const [i, j] of at) for (let u = -1; u <= 2; u++) for (let v = -2; v <= 1; v++) set(i + u, j + v, INK);
    for (const [i, j] of at) set(i + 1, j - 1, '#e52b86');
    for (const [i, j] of at) set(i, j, color);
  }
  // Un cartouche sombre sous le nom de chaque tir : il se lit sur son ruban.
  for (const { name, x, y } of INSERTS) if (name.startsWith('fleche-')) for (let j = -5; j <= -3; j++) for (let i = -4; i <= 4; i++) set(Math.floor(x / PX) + i, Math.floor(y / PX) + j + 1, INK);
  // La moquette : chaque pixel est une touffe, un peu bombée, un peu inégale.
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const c = grid[j][i], k = 0.86 + 0.24 * d.rnd(), x = i * PX, y = j * PX;
    g.fillStyle = `rgb(${c.map((v) => Math.min(255, Math.round(v * k))).join()})`; g.fillRect(x + PX * 0.03, y + PX * 0.03, PX * 0.94, PX * 0.94);
    g.fillStyle = 'rgba(255,255,255,.10)'; g.fillRect(x + PX * 0.12, y + PX * 0.55, PX * 0.6, PX * 0.32);
    g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(x + PX * 0.1, y + PX * 0.04, PX * 0.84, PX * 0.2);
  }

  d.rings(...C, [[0.0905, INK], [0.0888, CREAM], [0.0868, INK], [0.0855, '#1a1040'], [0.0565, INK], [0.0552, '#19c4e0']]);
  eye(d);
  d.bottom();
  // Sous l'escadre, un écran radar ; sous le labyrinthe, du noir.
  const zone = (pts, c, edge) => { const p = d.path(pts.map(([u, y]) => [X(u), y]), true).fill(c); if (edge) p.stroke(edge, 0.0016); };
  zone([[-0.22, 0.664], [-0.109, 0.664], [-0.109, 0.798], [-0.131, 0.852], [-0.22, 0.8]], '#04140e', '#1f9a4c');
  for (let i = 1; i < 8; i++) d.path([[X(-0.219), 0.664 + i * 0.0195], [X(-0.111), 0.664 + i * 0.0195]]).stroke('rgba(47,206,106,.45)', 0.0007);
  for (const c of [-1, 0, 1]) d.path([[BAY.x + c * BAY.pitch, 0.67], [BAY.x + c * BAY.pitch, 0.795]]).stroke('rgba(47,206,106,.3)', 0.0007);
  zone([[-0.22, 0.85], [-0.177, 0.87], [-0.177, 0.912], [-0.132, 0.938], [-0.132, 1.0], [-0.038, 1.0], [-0.038, 0.938], [0.003, 0.912], [0.003, 0.87], [0.047, 0.846], [0.004, 0.808], [0.004, 0.7], [-0.053, 0.7], [-0.053, 0.808], [-0.042, 0.858], [-0.128, 0.858], [-0.105, 0.8], [-0.105, 0.67], [-0.057, 0.67], [-0.057, 0.808], [-0.044, 0.857], [-0.128, 0.859], [-0.2, 0.814]], '#05061c');
  for (const [x, y] of NODES) d.rings(x, y, [[0.0135, '#2b62ff'], [0.0115, '#05061c']]);
  d.hole(COIN.x, COIN.y, COIN.r, '#3a2a04'); d.hole(CAVE.x, CAVE.y, CAVE.r, '#2a0820');
  BUMPERS.forEach((b, i) => d.bumper(b, 0.0235, ['#8c1420', '#a86a08', '#143a9c'][i]));
  // Cadre de la dalle.
  const w = (DALLE.cols * DALLE.cell) / 2, h = (DALLE.rows * DALLE.cell) / 2, frame = (e, c) => { g.fillStyle = c; g.fillRect(DALLE.x - w - e, DALLE.y - h - e, 2 * (w + e), 2 * (h + e)); };
  frame(0.0078, INK); frame(0.0062, '#c9ccd6'); frame(0.0046, INK);
  d.inserts(INSERTS, {
    'fleche-orbite-g': ['CHAUFFE'], 'fleche-vaisseau': ['ESCADRE'], 'fleche-fente': ['PIÈCE'], 'fleche-brique': ['LE MUR'], 'fleche-echelle': ['ÉCHELLE'], 'fleche-manette': ['MANETTE'], 'fleche-orbite-d': ['CHAUFFE'],
    cap: ['MISSION'], extra: ['BILLE EN PLUS'], 'joueur-2': ['JOUEURS', 0, -0.0115, 0.0036], 'bouton-3': ['TIR SPÉCIAL', 0, -0.0095, 0.0032], relance: ['RELANCE', 0, -0.018, 0.0052],
  });
  return d.grain(9000).canvas;
}
