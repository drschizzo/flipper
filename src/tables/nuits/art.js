// Illustration : une page de manuscrit à la persane. Pas de point de fuite : le jardin, la montagne, la ville et la nuit
// s'étagent. Au centre, un shamsa (le soleil enluminé des frontispices) et le bassin ; en bas, l'entrelacs se construit
// exactement, polygone par polygone. À gauche Shéhérazade raconte, à droite le roi écoute.
import { AXIS, W, X, mirror } from '../../kit/cabinet.js';
import { Draw, plasticsArt } from '../../view/draw.js';
import { ASTRO, BASIN, CAVE, EGG, JARS, LAMP } from './plan.js';
import { C, INSERTS } from './look.js';

export const INK = '#1a1626', CREAM = '#fbeecb', GOLD = '#d9a035', LAPIS = '#17357e', TURQ = '#1a9aa0', RED = '#a3202f', SAND = '#ecd09a';
export const FONT = '"Hoefler Text", "Cochin", "Palatino Linotype", Georgia, serif';
const TAU = Math.PI * 2;

/** Entrelacs exact (polygones en contact) : de chaque milieu de côté partent deux droites à l'angle `a` du côté ; elles
 *  s'arrêtent où elles croisent leurs voisines. Rend l'étoile de ce polygone. */
export function starOf(poly, a) {
  const n = poly.length, mid = [], dir = [];
  const area = poly.reduce((s, p, i) => { const q = poly[(i + 1) % n]; return s + p[0] * q[1] - q[0] * p[1]; }, 0), way = Math.sign(area);
  for (let i = 0; i < n; i++) { const p = poly[i], q = poly[(i + 1) % n]; mid.push([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]); dir.push(Math.atan2(q[1] - p[1], q[0] - p[0])); }
  const out = [];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, [x1, y1] = mid[i], [x2, y2] = mid[j], u = dir[i] + way * a, v = dir[j] + Math.PI - way * a;
    const [a1, b1, a2, b2] = [Math.cos(u), Math.sin(u), Math.cos(v), Math.sin(v)], det = a1 * -b2 + a2 * b1, t = ((x2 - x1) * -b2 + a2 * (y2 - y1)) / det;
    out.push(mid[i], [x1 + a1 * t, y1 + b1 * t]);
  }
  return out;
}
export const ngon = (x, y, r, n, turn = 0) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(turn + (i * TAU) / n), y + r * Math.sin(turn + (i * TAU) / n)]);
/** Champ d'entrelacs 4·8·8 : octogones et carrés. */
function field(d, x0, y0, x1, y1, s, { ground, big, small, strap, line, heart }) {
  const { g } = d, r = s / 2 / Math.cos(Math.PI / 8), side = 2 * r * Math.sin(Math.PI / 8), stars = [];
  g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip();
  g.fillStyle = ground; g.fillRect(x0, y0, x1 - x0, y1 - y0);
  const nx = Math.ceil((x1 - AXIS) / s) + 1, ny = Math.ceil((y1 - y0) / s) + 1;
  for (let i = -nx; i <= nx; i++) for (let j = -1; j <= ny; j++) { const x = AXIS + i * s, y = y0 + j * s; stars.push([starOf(ngon(x, y, r, 8, Math.PI / 8), (67.5 * Math.PI) / 180), big, x, y], [starOf(ngon(x + s / 2, y + s / 2, side / Math.SQRT2, 4, 0), (67.5 * Math.PI) / 180), small]); }
  for (const [p, c] of stars) d.path(p, true).fill(c);
  for (const [w, c] of [[s * 0.1, line], [s * 0.074, strap], [s * 0.018, line]]) for (const [p] of stars) d.path(p, true).stroke(c, w);
  for (const [, , x, y] of stars) if (x !== undefined) { d.star(x, y, s * 0.155, 8, 0, 0.62).fill(heart).stroke(line, s * 0.012); d.disc(x, y, s * 0.045).fill(line); }
  g.restore();
}
/** Nuage chinois des miniatures : volutes et traîne. */
const cloud = (d, x, y, s, m = 1, c = [CREAM, '#f0c060', LAPIS]) => {
  const { g } = d; g.save(); g.translate(x, y); g.scale(s * m, s);
  const tail = [[0.4, 0], [1.3, 0.34], [2.1, 0.05], [2.9, 0.42], [3.7, 0.3], [2.9, 0.62], [2.1, 0.34], [1.3, 0.66], [0.3, 0.5]];
  d.curve(tail, true).fill(c[0]).stroke(c[1], 0.07);
  for (const [a, b, r] of [[-0.55, 0.1, 0.42], [0.55, 0, 0.46], [0, 0.52, 0.56], [-0.05, -0.12, 0.4]]) d.disc(a, b, r).fill(c[0]).stroke(c[1], 0.07);
  for (const [a, b, r] of [[-0.55, 0.1, 0.42], [0.55, 0, 0.46], [0, 0.52, 0.56]]) { const p = []; for (let i = 0; i < 26; i++) { const q = i * 0.34, k = r * 0.78 * (1 - i / 28); p.push([a + k * Math.cos(q), b + k * Math.sin(q)]); } d.curve(p).stroke(c[2], 0.06); }
  g.restore();
};
/** Touffe fleurie, cyprès, arbre en fleurs. */
const tuft = (d, x, y, s, c) => { for (const a of [-0.8, -0.4, 0, 0.4, 0.8]) d.curve([[x, y], [x + s * 0.5 * Math.sin(a), y + s * 0.6 * Math.cos(a)], [x + s * Math.sin(a * 1.2), y + s * (1 - 0.25 * Math.abs(a)) * Math.cos(a * 0.6)]]).stroke('#3f7a4c', s * 0.11); for (const a of [-0.55, 0.05, 0.6]) { const p = x + s * 1.06 * Math.sin(a * 1.2), q = y + s * 1.08 * Math.cos(a * 0.6); for (let i = 0; i < 5; i++) d.disc(p + s * 0.14 * Math.cos(i * 1.256), q + s * 0.14 * Math.sin(i * 1.256), s * 0.115).fill(c); d.disc(p, q, s * 0.085).fill('#ffe08a'); } };
const cypress = (d, x, y, h, w = h * 0.17) => {
  d.path([[x, y - h * 0.09], [x, y + h * 0.1]]).stroke('#6a4224', h * 0.035);
  const o = [[x, y], [x - w * 0.8, y + h * 0.12], [x - w, y + h * 0.34], [x - w * 0.62, y + h * 0.66], [x, y + h], [x + w * 0.62, y + h * 0.66], [x + w, y + h * 0.34], [x + w * 0.8, y + h * 0.12]];
  d.curve(o, true).fill('#134a3c').stroke('#0b2a26', h * 0.012);
  for (let i = 0; i < 26; i++) { const t = 0.05 + (i / 26) * 0.85, k = w * 0.78 * Math.sin(Math.PI * Math.min(1, 0.2 + t * 0.8)) ** 0.8, u = Math.sin(i * 2.4) * k; d.curve([[x + u * 0.5, y + h * t - h * 0.02], [x + u * 0.9, y + h * t + h * 0.012], [x + u, y + h * t + h * 0.05]]).stroke(i % 3 ? '#2f7a56' : '#7fb56a', h * 0.011); }
};
const blossom = (d, x, y, h, c, m = 1) => {
  const tips = [], grow = (px, py, a, l, w, n) => { const qx = px + l * Math.cos(a), qy = py + l * Math.sin(a); d.curve([[px, py], [(px + qx) / 2 + l * 0.12 * Math.sin(a) * m, (py + qy) / 2], [qx, qy]]).stroke('#4a2c1c', w); if (!n) return tips.push([qx, qy]); for (const t of [-0.52, 0.12, 0.6]) grow(qx, qy, a + t * m + 0.18 * (d.rnd() - 0.5), l * (0.62 + 0.14 * d.rnd()), w * 0.6, n - 1); };
  grow(x, y, Math.PI / 2 + 0.16 * m, h * 0.36, h * 0.045, 3);
  for (const [px, py] of tips) { const r = h * 0.027; for (let i = 0; i < 5; i++) d.disc(px + r * Math.cos(i * 1.256), py + r * Math.sin(i * 1.256), r * 0.86).fill(c[i % 2]); d.disc(px, py, r * 0.6).fill('#ffe9a8'); }
};
/** Arabesque : une tige qui ondule, une demi-palmette à chaque volute. */
const vine = (d, at, n, w, c, leaf) => { const p = []; for (let i = 0; i <= n * 12; i++) p.push(at(i / (n * 12), w * Math.sin((i / 12) * Math.PI))); d.curve(p).stroke(c, w * 0.16); for (let i = 0; i < n; i++) { const m = i % 2 ? 1 : -1, t = (i + 0.5) / n, q = []; for (let j = 0; j < 14; j++) { const a = j * 0.42, r = w * 0.62 * (1 - j / 16); q.push(at(t + (m * r * Math.cos(a) * 0.02) / w / n * 14, -m * w * 0.12 + -m * r * Math.sin(a) * 0.9)); } d.curve(q).stroke(c, w * 0.13); const [x, y] = at(t, -m * w * 0.12); for (let k = 0; k < 5; k++) d.disc(x + w * 0.2 * Math.cos(k * 1.256), y + w * 0.2 * Math.sin(k * 1.256), w * 0.17).fill(leaf[i % leaf.length]); d.disc(x, y, w * 0.12).fill('#ffe9a8'); } };

/** Personnage assis, à la manière des ateliers de Hérat : robe à motifs, visage de trois quarts, sans caricature. */
function sitter(d, x, y, s, m, { robe, over, dots, head, hair, beard = false, hands }) {
  const { g } = d; g.save(); g.translate(x, y); g.scale(s * m, s);
  // Tapis et coussin.
  d.path([[-1.5, -0.1], [1.5, -0.1], [1.32, 0.26], [-1.32, 0.26]], true).fill(RED).stroke(INK, 0.05);
  d.path([[-1.34, -0.03], [1.34, -0.03], [1.2, 0.19], [-1.2, 0.19]], true).stroke(GOLD, 0.05); for (let i = 0; i < 9; i++) d.star(-1.04 + i * 0.26, 0.08, 0.085, 4, 0, 0.45).fill(i % 2 ? CREAM : TURQ);
  d.curve([[-1.12, 0.3], [-1.22, 0.85], [-1.02, 1.36], [-0.62, 1.2], [-0.66, 0.34]], true).fill(TURQ).stroke(INK, 0.045); d.curve([[-1.06, 0.44], [-1.1, 0.84], [-0.94, 1.2]]).stroke(GOLD, 0.045);
  // Robe, genoux repliés.
  const body = [[-0.72, 0.22], [-0.96, 0.44], [-0.62, 0.74], [-0.56, 1.18], [-0.3, 1.5], [0.1, 1.53], [0.4, 1.28], [0.44, 0.84], [0.86, 0.68], [1.08, 0.4], [0.86, 0.18]];
  d.curve(body, true).fill(robe).stroke(INK, 0.05);
  g.save(); d.curve(body, true); g.clip();
  for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) { const u = -0.95 + i * 0.25 + (j % 2) * 0.125, v = 0.24 + j * 0.2; d.star(u, v, 0.062, 4, 0, 0.4).fill(dots); }
  for (const l of [[[-0.5, 1.0], [-0.1, 0.72], [0.3, 0.52], [0.9, 0.4]], [[-0.62, 0.72], [-0.2, 0.46], [0.3, 0.32]], [[0.34, 1.1], [0.2, 0.82], [0.3, 0.6]]]) d.curve(l).stroke('rgba(20,14,34,.45)', 0.035);
  g.restore();
  // Manteau.
  d.curve([[-0.3, 1.5], [-0.62, 1.1], [-0.76, 0.6], [-0.92, 0.42], [-0.66, 0.26], [-0.3, 0.32], [-0.26, 0.9], [-0.06, 1.36]], true).fill(over).stroke(INK, 0.045); d.curve([[-0.06, 1.36], [-0.26, 0.9], [-0.3, 0.32]]).stroke(GOLD, 0.06);
  // Bras et main qui parle, ou qui tient une coupe.
  d.curve([[0.18, 1.32], [0.52, 1.0], [0.62 + hands * 0.2, 0.92 + hands * 0.22]]).stroke(INK, 0.3).stroke(robe, 0.22);
  const hx = 0.72 + hands * 0.24, hy = 0.94 + hands * 0.32; d.disc(hx, hy, 0.085).fill('#e3b48c').stroke(INK, 0.03); for (const a of [0.3, 0.7, 1.1]) d.path([[hx, hy], [hx + 0.16 * Math.cos(a), hy + 0.16 * Math.sin(a)]]).stroke('#e3b48c', 0.05);
  // Tête.
  if (hair) d.curve([[-0.3, 2.06], [-0.44, 1.6], [-0.5, 1.02], [-0.34, 0.9], [-0.2, 1.4], [0.1, 1.62]], true).fill('#1a1218');
  d.curve([[-0.12, 1.62], [-0.1, 1.45], [0.14, 1.45], [0.14, 1.62]], true).fill('#d9a57c');
  d.oval(0.05, 1.86, 0.25, 0.315, -0.08).fill('#ecc29c').stroke(INK, 0.032);
  if (beard) d.curve([[-0.14, 1.72], [-0.06, 1.46], [0.14, 1.3], [0.29, 1.5], [0.29, 1.72], [0.14, 1.66], [0.02, 1.68]], true).fill('#2a1c1c');
  for (const u of [0.0, 0.19]) { d.curve([[u - 0.065, 1.9], [u, 1.925], [u + 0.065, 1.895]]).stroke(INK, 0.03); d.disc(u + 0.012, 1.9, 0.021).fill(INK); d.curve([[u - 0.08, 1.985], [u, 2.015], [u + 0.08, 1.98]]).stroke(INK, 0.026); }
  d.curve([[0.12, 1.92], [0.155, 1.82], [0.11, 1.8]]).stroke('#a86f4c', 0.022); d.curve([[0.05, 1.71], [0.11, 1.69], [0.17, 1.712]]).stroke('#b0303c', 0.04);
  head(d); g.restore();
}
const diadem = (d) => { d.curve([[-0.28, 1.98], [-0.24, 2.2], [0.04, 2.27], [0.29, 2.12], [0.29, 2.0], [0.04, 2.1]], true).fill(GOLD).stroke(INK, 0.03); for (let i = 0; i < 5; i++) d.disc(-0.18 + i * 0.105, 2.14 + 0.03 * Math.sin(i * 0.8), 0.028).fill(i % 2 ? TURQ : RED); d.curve([[-0.1, 2.24], [-0.36, 2.0], [-0.5, 1.4], [-0.66, 0.8], [-0.8, 0.9], [-0.6, 1.7], [-0.34, 2.22]], true).fill('rgba(150,214,214,.8)').stroke(TURQ, 0.025); d.curve([[0.02, 2.26], [0.06, 2.5], [-0.06, 2.62]]).stroke(CREAM, 0.05); };
const crown = (d) => { for (const [y, w, h] of [[2.12, 0.33, 0.12], [2.25, 0.3, 0.11], [2.35, 0.2, 0.1]]) d.oval(0.03, y, w, h, 0.06).fill(CREAM).stroke(INK, 0.028); for (let i = 0; i < 4; i++) d.curve([[-0.24 + i * 0.12, 2.08], [-0.1 + i * 0.1, 2.24], [0.02 + i * 0.05, 2.38]]).stroke('#c8b48c', 0.022); d.path([[-0.09, 2.38], [-0.12, 2.6], [-0.02, 2.5], [0.05, 2.68], [0.12, 2.5], [0.21, 2.58], [0.17, 2.36]], true).fill(GOLD).stroke(INK, 0.028); d.disc(0.05, 2.45, 0.034).fill(RED); };

export const plastics = () => plasticsArt({ colors: ['#17357e', '#122a66'], ink: INK, edge: GOLD, n: 24, motif: (d) => { for (const m of [(x) => x, mirror]) { for (const [u, y, r] of [[-0.262, 0.42, 0.0075], [-0.262, 0.575, 0.0075]]) d.star(m(X(u)), y, r, 8, 0, 0.55).fill(GOLD); const [x, y] = [m(X(-0.125)), 0.262]; d.disc(x, y, 0.031).fill(INK); d.path(starOf(ngon(x, y, 0.029, 10, 0), 1.257), true).fill(GOLD); d.path(starOf(ngon(x, y, 0.021, 10, 0), 1.257), true).fill(TURQ).stroke(INK, 0.0008); d.disc(x, y, 0.006).fill(CREAM); } } });

/** Le bassin du jardin : eau, poissons, étoile de céramique au fond ; aussi sur les quartiers de la fenêtre. */
export function pool(d) {
  const { x, y } = BASIN, r = 0.0515, { g } = d;
  g.save(); d.disc(x, y, r); g.clip();
  d.disc(x, y, r).fill('#0d5c74'); d.glow(x, y, r * 1.1, 'rgba(110,232,226,.85)', 'rgba(10,60,96,0)');
  const st = starOf(ngon(x, y, r * 0.98, 12, 0), (75 * Math.PI) / 180); d.path(st, true).fill('rgba(20,70,140,.5)').stroke('rgba(250,232,180,.75)', 0.0011);
  const s2 = starOf(ngon(x, y, r * 0.6, 12, Math.PI / 12), (75 * Math.PI) / 180); d.path(s2, true).fill('#17357e').stroke(GOLD, 0.0012); d.star(x, y, r * 0.24, 12, 0, 0.6).fill(GOLD).stroke(INK, 0.0006);
  for (let i = 0; i < 16; i++) { const q = r * (0.3 + 0.045 * i), a = i * 2.1; g.beginPath(); g.arc(x, y, q, a, a + 0.7 + 0.4 * Math.sin(i)); d.stroke('rgba(232,255,250,.5)', 0.0008); }
  for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3 + 0.45, q = r * 0.74, px = x + q * Math.cos(a), py = y + q * Math.sin(a), t = a + Math.PI / 2 + 0.25; g.save(); g.translate(px, py); g.rotate(t); g.scale(0.0082, 0.0082); d.curve([[-0.95, 0], [-0.4, 0.3], [0.45, 0.27], [1, 0], [0.45, -0.27], [-0.4, -0.3]], true).fill(i % 2 ? '#f08a3c' : '#fbeecb').stroke(INK, 0.09); d.path([[-0.85, 0], [-1.5, 0.4], [-1.32, 0], [-1.5, -0.4]], true).fill(i % 2 ? '#c8402c' : '#f0b060'); for (const u of [-0.3, 0, 0.3]) d.curve([[u, 0.2], [u + 0.12, 0], [u, -0.2]]).stroke('rgba(90,30,20,.6)', 0.06); d.disc(0.68, 0.08, 0.06).fill(INK); g.restore(); }
  g.restore();
}

export function art() {
  const d = new Draw({ ink: INK, cream: CREAM, line: GOLD, lane: LAPIS, seed: 1001, font: FONT }), { g } = d, both = [(x) => x, mirror];
  // ── Le jardin : sol sable rosé, semis de touffes.
  d.sky([[0, '#d9a45c'], [0.24, '#e0b06a'], [0.36, '#e6ba78'], [0.5, '#e2b070'], [0.62, '#dba070'], [1, '#d8a878']]);
  for (let i = 0; i < 900; i++) { const x = d.rnd() * W, y = 0.24 + 0.62 * d.rnd(); g.globalAlpha = 0.25; d.oval(x, y, 0.002 + 0.006 * d.rnd(), 0.0012, 0).fill(d.rnd() > 0.5 ? '#c98f5e' : '#fff0cc'); } g.globalAlpha = 1;

  // ── La nuit, tout en haut, et sa frise de nuages.
  const horizon = [[0, 0.93], [0.06, 0.965], [0.13, 0.985], [0.2, 0.972], [0.28, 0.962], [0.36, 0.952], [0.44, 0.935], [0.52, 0.945], [W, 0.93]];
  const nightShape = [...horizon, [W, 1.3], [0, 1.3]];
  { const s = g.createLinearGradient(0, 0.93, 0, 1.22); s.addColorStop(0, '#2a5fb0'); s.addColorStop(0.35, '#17357e'); s.addColorStop(1, '#0c1a48'); d.path(nightShape, true).fill(s); }
  for (let i = 0; i < 230; i++) { const x = d.rnd() * W, y = 0.99 + 0.22 * d.rnd(), r = 0.0006 + 0.0014 * d.rnd() ** 3; if (d.rnd() < 0.12) d.star(x, y, 0.0042, 8, 0, 0.4).fill('#f3c65c'); else d.disc(x, y, r).fill('#fff2c8'); }
  for (const [u, y, s, m] of [[-0.19, 1.035, 0.013, 1], [0.185, 1.075, 0.013, -1], [-0.055, 1.115, 0.012, 1], [0.16, 1.0, 0.0105, -1], [-0.1, 0.995, 0.009, 1], [0.1, 1.155, 0.011, -1]]) cloud(d, X(u), y, s, m);
  // Constellations à la manière des livres d'étoiles : points d'or reliés d'un trait fin.
  for (const c of [[[-0.165, 1.075], [-0.148, 1.092], [-0.127, 1.088], [-0.108, 1.071], [-0.112, 1.05], [-0.133, 1.045], [-0.127, 1.088]], [[-0.045, 1.045], [-0.028, 1.064], [-0.008, 1.071], [0.008, 1.09], [0.03, 1.093]], [[0.075, 1.105], [0.094, 1.121], [0.118, 1.112], [0.137, 1.128], [0.118, 1.112], [0.121, 1.09]], [[0.185, 1.005], [0.202, 1.022], [0.222, 1.018], [0.23, 1.037], [0.209, 1.045], [0.202, 1.022]], [[-0.05, 1.17], [-0.025, 1.178], [0.002, 1.17], [0.022, 1.181], [0.047, 1.172]], [[-0.16, 1.15], [-0.142, 1.163], [-0.12, 1.157], [-0.103, 1.169]]]) { const p = c.map(([u, y]) => [X(u), y]); d.path(p).stroke('rgba(243,198,92,.55)', 0.0007); for (const [x, y] of p) d.star(x, y, 0.0042, 8, 0, 0.42).fill('#f3c65c'); }
  // Croissant, dans son halo d'or.
  { const [x, y] = [X(-0.2), 1.125]; d.rays(x, y, 24, 0.034, ['rgba(243,198,92,.85)', 'rgba(243,198,92,0)']); d.disc(x, y, 0.022).fill('#f3c65c').stroke(INK, 0.001); d.disc(x + 0.0075, y + 0.004, 0.0175).fill('#17357e'); }

  // ── Collines étagées, chacune sa couleur, bordées de rochers.
  const hill = (pts, c, rim, seed) => { d.curve([[-0.05, 0.5], ...pts, [W + 0.05, 0.5]], true).fill(c).stroke(INK, 0.0016); for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 7; k++) { const t = (k + 0.5) / 7, x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t, h = 0.008 + 0.008 * Math.abs(Math.sin(k * 2.1 + i + seed)); d.curve([[x - 0.008, y - 0.007], [x - 0.007, y + h * 0.4], [x - 0.001, y + h], [x + 0.005, y + h * 0.6], [x + 0.008, y - 0.007]], true).fill(rim[(k + i) % rim.length]).stroke('rgba(26,22,38,.55)', 0.0007); } };
  hill([[-0.02, 0.92], [0.06, 0.95], [0.14, 0.968], [0.22, 0.955], [0.31, 0.945], [0.4, 0.93], [0.5, 0.915], [W + 0.02, 0.92]], '#7fb3a8', ['#5f9aa0', '#a9cfc0', '#3f7f8c'], 1);
  hill([[-0.02, 0.85], [0.05, 0.872], [0.13, 0.886], [0.22, 0.878], [0.31, 0.872], [0.4, 0.862], [0.5, 0.852], [W + 0.02, 0.86]], '#d9a08a', ['#cf8f7c', '#efc0a4', '#b56e68'], 2);
  hill([[-0.02, 0.765], [0.05, 0.79], [0.13, 0.802], [0.22, 0.792], [0.31, 0.785], [0.4, 0.79], [0.5, 0.775], [W + 0.02, 0.77]], '#c3a0bc', ['#a87f9e', '#dcc0d6', '#8a6488'], 3);
  d.curve([[-0.05, 0.45], [0, 0.69], [0.08, 0.712], [0.17, 0.702], [0.28, 0.715], [0.4, 0.705], [0.5, 0.712], [W, 0.69], [W + 0.05, 0.45]], true).fill('#e2b070').stroke('#9a6a3a', 0.0014);
  { // Mille-fleurs : semis serré, jamais deux touffes l'une sur l'autre.
    const spots = [];
    for (let k = 0; k < 6000 && spots.length < 330; k++) { const x = 0.014 + d.rnd() * (W - 0.032), y = 0.268 + 0.52 * d.rnd(); if (Math.hypot(x - C[0], y - C[1]) < 0.136 || spots.some(([a, b]) => Math.hypot(a - x, (b - y) * 1.2) < 0.0155)) continue; spots.push([x, y]); }
    spots.sort((a, b) => b[1] - a[1]).forEach(([x, y], i) => tuft(d, x, y - 0.004, 0.0074 + 0.0026 * d.rnd(), ['#c8283c', '#2c4fb4', '#fbf4e2', '#d8641c', '#8a3a8c'][i % 5]));
  }
  for (const [u, y, h] of [[0.03, 0.88, 0.075], [0.055, 0.886, 0.062], [-0.02, 0.885, 0.06], [0.238, 0.86, 0.07], [0.1, 0.875, 0.05]]) cypress(d, X(u), y, h);

  // ── Les quatre canaux du jardin (chahar bagh), qui partent du bassin.
  const canal = (pts) => { d.path(pts).stroke(INK, 0.0255).stroke(CREAM, 0.0235).stroke('#8a5a3c', 0.0188).stroke('#14748c', 0.0176); for (let i = 0; i < 60; i++) { const j = Math.floor(d.rnd() * (pts.length - 1)), t = d.rnd(), x = pts[j][0] + (pts[j + 1][0] - pts[j][0]) * t, y = pts[j][1] + (pts[j + 1][1] - pts[j][1]) * t, v = pts[j][0] === pts[j + 1][0], o = (d.rnd() - 0.5) * 0.013, l = 0.004 + 0.004 * d.rnd(); d.path(v ? [[x + o, y - l], [x + o, y + l]] : [[x - l, y + o], [x + l, y + o]]).stroke(d.rnd() > 0.5 ? 'rgba(220,250,246,.75)' : 'rgba(10,40,90,.5)', 0.0008); } };
  canal([[0.012, C[1]], [AXIS - 0.1, C[1]]]); canal([[W - 0.055, C[1]], [AXIS + 0.1, C[1]]]); canal([[AXIS, 0.5], [AXIS, 0.545]]);

  // ── Shéhérazade et le roi, de part et d'autre du bassin, sous leurs arbres.
  blossom(d, X(-0.226), 0.44, 0.092, ['#f7b8c4', '#fff0ee']); blossom(d, X(0.226), 0.44, 0.092, ['#fff0ee', '#f4c0a0'], -1);
  cypress(d, X(-0.122), 0.482, 0.052, 0.0078); cypress(d, X(0.122), 0.482, 0.052, 0.0078);
  sitter(d, X(-0.172), 0.437, 0.0262, 1, { robe: '#c43a4a', over: '#1d4a9a', dots: '#f6c860', head: diadem, hair: true, hands: 1 });
  sitter(d, X(0.172), 0.437, 0.0262, -1, { robe: '#1f7f6c', over: '#c98a24', dots: '#f8e4a8', head: crown, beard: true, hands: 0.1 });

  // ── Le tapis d'entrelacs : terrasse de céramique, au premier plan.
  field(d, -0.02, -0.01, W + 0.02, 0.232, 0.0385, { ground: '#1a9aa0', big: '#17357e', small: '#a3202f', strap: CREAM, line: INK, heart: GOLD });
  for (const [y, h, c] of [[0.2345, 0.0165, INK], [0.236, 0.0135, LAPIS]]) { g.fillStyle = c; g.fillRect(0, y, W, h); }
  for (const y of [0.2355, 0.2498]) d.path([[0, y], [W, y]]).stroke(GOLD, 0.0011);
  vine(d, (t, o) => [t * 0.56, 0.2427 + o], 38, 0.0046, '#f0c860', [RED, CREAM, TURQ]);

  // ── Le shamsa : soleil enluminé de seize lobes, traits d'azur au dehors.
  const lobe = (r, k, n = 16, turn = 0) => Array.from({ length: n * 8 }, (_, i) => { const t = (i / 8) % 1, a = turn + (i / (n * 8)) * TAU, q = r * (1 - k) + r * k * Math.sin(Math.PI * t) ** 0.6; return [C[0] + q * Math.cos(a), C[1] + q * Math.sin(a)]; });
  for (let i = 0; i < 48; i++) { const a = (i * TAU) / 48 + TAU / 96, l = i % 3 === 1 ? 0.0155 : 0.009, q = (r) => [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)]; d.path([q(0.116), q(0.119 + l)]).stroke(LAPIS, 0.0008); d.disc(...q(0.1165 + l * 0.55), 0.0011).fill(RED); d.star(...q(0.1195 + l), i % 3 === 1 ? 0.0024 : 0.0015, 4, a, 0.4).fill(LAPIS); }
  d.path(lobe(0.1195, 0.045), true).fill(GOLD).stroke(INK, 0.0014); d.path(lobe(0.1165, 0.045), true).fill(LAPIS).stroke('#f6dc94', 0.0007);
  for (let i = 0; i < 16; i++) { const a = ((i + 0.5) * TAU) / 16, q = (r, o = 0) => [C[0] + r * Math.cos(a + o), C[1] + r * Math.sin(a + o)]; if (Math.sin(a) > 0.36) { d.star(...q(0.0912), 0.0026, 8, a, 0.5).fill('#f0c860'); d.star(...q(0.1105, TAU / 32), 0.0022, 6, 0, 0.5).fill('#f0c860'); continue; } const p = [q(0.0862), q(0.093, 0.09), q(0.103, 0.075), q(0.1115), q(0.103, -0.075), q(0.093, -0.09)]; d.curve(p, true).fill(i % 2 ? '#8e1a2c' : '#157e88').stroke('#f0c860', 0.0009); for (const s of [-1, 1]) d.curve([q(0.0885, 0), q(0.0955, s * 0.05), q(0.1025, s * 0.03), q(0.1, 0)]).stroke('#f8e4a8', 0.0006); d.disc(...q(0.1058), 0.0014).fill(CREAM); d.star(...q(0.1105, TAU / 32), 0.0022, 6, 0, 0.5).fill('#f0c860'); }
  d.rings(...C, [[0.0868, INK], [0.086, GOLD], [0.0842, INK], [0.0834, '#0e2458']]);
  // Anneau d'entrelacs à douze pointes.
  { g.save(); d.disc(...C, 0.0834); g.clip(); const ringStars = []; for (let i = 0; i < 24; i++) { const a = (i * TAU) / 24, q = 0.0695, s = 2 * q * Math.sin(Math.PI / 24); ringStars.push([starOf(ngon(C[0] + q * Math.cos(a), C[1] + q * Math.sin(a), s / Math.SQRT2 * 1.0, 4, a + Math.PI / 4), 1.1), i]); } for (const [p, i] of ringStars) if (Math.sin((i * TAU) / 24) > -0.72) d.path(p, true).fill(i % 2 ? '#1a9aa0' : '#d9a035').stroke(INK, 0.0009).stroke(CREAM, 0.0005); g.restore(); }
  d.rings(...C, [[0.0572, INK], [0.0562, GOLD], [0.0538, INK], [0.053, CREAM]]);
  pool(d);

  d.bottom();
  for (const m of both) { d.lane([[m(0.034), 0.66], [m(0.034), 0.93]], 0.034); vine(d, (t, o) => [m(0.034) + o, 0.668 + t * 0.25], 11, 0.0062, '#e8bc58', [RED, CREAM, TURQ]); }

  // ── Sous les jouets : seuil de la caverne, nid, parvis de la lampe, souk.
  const rug = (x0, y0, x1, y1, a, b, c) => { d.path([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], true).fill(a).stroke(INK, 0.0014); const k = 0.0032; d.path([[x0 + k, y0 + k], [x1 - k, y0 + k], [x1 - k, y1 - k], [x0 + k, y1 - k]], true).fill(b).stroke(GOLD, 0.0008); const xm = (x0 + x1) / 2, ym = (y0 + y1) / 2, w = (x1 - x0) / 2 - 0.007, h = (y1 - y0) / 2 - 0.008; d.path([[xm - w, ym], [xm - w * 0.45, ym + h * 0.55], [xm, ym + h], [xm + w * 0.45, ym + h * 0.55], [xm + w, ym], [xm + w * 0.45, ym - h * 0.55], [xm, ym - h], [xm - w * 0.45, ym - h * 0.55]], true).fill(a).stroke(c, 0.0009); d.star(xm, ym, w * 0.5, 8, 0, 0.6).fill(c); for (let i = 0; i < 12; i++) { const x = x0 + ((i + 0.5) * (x1 - x0)) / 12; for (const [y, s] of [[y0, -1], [y1, 1]]) d.path([[x, y], [x, y + s * 0.004]]).stroke(CREAM, 0.0007); } };
  d.path([[CAVE.x - 0.0315, 0.66], [CAVE.x + 0.0315, 0.66], [CAVE.x + 0.0315, 0.83], [CAVE.x - 0.0315, 0.83]], true).fill('#4a3350'); d.glow(CAVE.x, CAVE.y, 0.07, 'rgba(255,190,80,.85)', 'rgba(80,30,60,0)');
  for (let i = 0; i < 70; i++) { const x = CAVE.x + (d.rnd() - 0.5) * 0.056, y = 0.722 + d.rnd() * 0.09; d.disc(x, y, 0.0011 + 0.0012 * d.rnd()).fill(['#f6cf5c', '#d9a035', '#ffe9a0'][i % 3]).stroke('#7a4a10', 0.0003); }
  d.hole(CAVE.x, CAVE.y, CAVE.r, '#d9a035');
  d.path([[EGG.x - 0.0155, 0.655], [EGG.x + 0.0155, 0.655], [EGG.x + 0.0155, 0.735], [EGG.x - 0.0155, 0.735]], true).fill('#7a5236'); for (let i = 0; i < 60; i++) { const x = EGG.x + (d.rnd() - 0.5) * 0.028, y = 0.66 + d.rnd() * 0.07, a = d.rnd() * 3; d.path([[x, y], [x + 0.007 * Math.cos(a), y + 0.007 * Math.sin(a)]]).stroke(d.rnd() > 0.5 ? '#c99a5c' : '#4a2e1c', 0.0009); }
  rug(LAMP.x - 0.029, 0.655, LAMP.x + 0.029, 0.712, RED, LAPIS, GOLD);
  d.hole(LAMP.x, LAMP.y, LAMP.r, '#17357e'); d.rays(LAMP.x, LAMP.y, 16, 0.027, ['#d9a035', '#17357e']); d.disc(LAMP.x, LAMP.y, LAMP.r).fill('#0a0f26');
  // Le souk : dallage en étoiles et carreaux, tapis pendus.
  g.save(); d.path([[X(0.108), 0.655], [X(0.216), 0.655], [X(0.216), 0.905], [X(0.135), 0.905]], true); g.clip(); field(d, X(0.1), 0.65, X(0.22), 0.91, 0.027, { ground: '#efe0ba', big: '#c4702c', small: '#1a9aa0', strap: '#fbeecb', line: '#5a3020', heart: '#8e1a2c' }); g.restore();
  d.path([[X(0.108), 0.655], [X(0.216), 0.655], [X(0.216), 0.905], [X(0.135), 0.905]], true).stroke(INK, 0.0034).stroke(GOLD, 0.0018);
  JARS.forEach((b, i) => d.bumper(b, 0.0215, ['#7a3a12', '#0c5058', '#5c1020'][i]));

  // ── L'astrolabe : son limbe gravé, autour du disque tournant.
  { const { x, y, r } = ASTRO; d.rings(x, y, [[r + 0.0185, INK], [r + 0.0172, GOLD], [r + 0.0152, '#0e2458'], [r + 0.0032, GOLD], [r + 0.0016, INK]]); for (let i = 0; i < 72; i++) { const a = (i * TAU) / 72, q = (k) => [x + k * Math.cos(a), y + k * Math.sin(a)]; d.path([q(r + 0.0042), q(r + (i % 6 ? 0.0068 : 0.0138))]).stroke('#f0c860', i % 6 ? 0.0006 : 0.0011); if (i % 6 === 3) d.star(...q(r + 0.0106), 0.0021, i % 12 === 3 ? 6 : 4, a, 0.45).fill(CREAM); } d.disc(x, y, r).fill('#0e2458'); }

  // Bandeau enluminé sous les flèches : l'arc d'une page, bordé d'or.
  { const at = (u, o) => [X(u), 0.5795 - 0.67 * u * u + o], span = (a, b, o) => Array.from({ length: 49 }, (_, i) => at(a + ((b - a) * i) / 48, o)); const top = span(-0.2235, 0.2235, 0.0215), low = span(-0.2235, 0.2235, -0.0275).reverse(), all = [...top, ...low];
    d.path(all, true).fill(LAPIS).stroke(INK, 0.0052).stroke(GOLD, 0.0036).stroke(INK, 0.0008); d.path(span(-0.221, 0.221, 0.0182)).stroke('#f0c860', 0.0006); d.path(span(-0.221, 0.221, -0.0242)).stroke('#f0c860', 0.0006);
    for (const u of [-0.175, -0.125, -0.075, -0.024, 0.028, 0.081, 0.133, 0.151, 0.176]) { const [x, y] = at(u, -0.003); d.star(x, y + 0.006, 0.0042, 8, 0, 0.5).fill('#f0c860'); d.disc(x, y + 0.006, 0.0014).fill(RED); d.star(x, y - 0.0085, 0.0024, 4, 0, 0.4).fill(TURQ); }
  }
  // Cartouche du titre.
  { const y = 0.2755, w = 0.0755, h = 0.0085, o = [[AXIS - w, y], [AXIS - w + 0.009, y + h * 0.55], [AXIS - w + 0.017, y + h], [AXIS + w - 0.017, y + h], [AXIS + w - 0.009, y + h * 0.55], [AXIS + w, y], [AXIS + w - 0.009, y - h * 0.55], [AXIS + w - 0.017, y - h], [AXIS - w + 0.017, y - h], [AXIS - w + 0.009, y - h * 0.55]]; d.path(o, true).fill(GOLD).stroke(INK, 0.0042).stroke(GOLD, 0.0024); d.path(o.map(([a, b]) => [AXIS + (a - AXIS) * 0.975, y + (b - y) * 0.82]), true).fill(RED); d.text('LES MILLE ET UNE NUITS', AXIS, y, 0.0071, '#ffe9b0', { spacing: 0.0004, edge: 9 }); }
  const dark = { edge: 22 }; void dark;
  for (const [x, w] of [[X(-0.128), 0.0135], [X(0.128), 0.0235]]) d.path([[x - w, 0.3635], [x + w, 0.3635]]).stroke(INK, 0.0088).stroke(GOLD, 0.0076).stroke(LAPIS, 0.0062);
  d.inserts(INSERTS, {
    'fleche-orbite-g': ['DAMAS'], 'fleche-captif': ['L’ŒUF', -0.004, -0.0195], 'fleche-caverne': ['CAVERNE'], 'fleche-tapis': ['LE TAPIS'], 'fleche-lampe': ['LA LAMPE'], 'fleche-route': ['LA SOIE'], 'fleche-bouee': ['LE SOUK'], 'fleche-orbite-d': ['KOUFA'],
    'mission-1': ['SINDBAD'], 'mission-2': ['VOLEURS'], 'mission-3': ['ÉBÈNE'], 'mission-4': ['PÊCHEUR'], 'mission-5': ['TAPIS'], 'mission-6': ['CUIVRE'], cap: ['CONTE'], extra: ['BILLE EN PLUS'],
    'syllabe-1': ['SÉ', 0, 0.0142, 0.0062], 'syllabe-2': ['SA', 0, -0.0142, 0.0062], 'syllabe-3': ['ME', 0, 0.0142, 0.0062], 'voeu-1': ['OR', 0, -0.0122, 0.0032], 'voeu-2': ['CHANCE', 0, -0.0122, 0.0032], 'voeu-3': ['AMI', 0, -0.0122, 0.0032], relance: ['RELANCE', 0, -0.018, 0.0052],
  });
  return d.grain(15000).canvas;
}
