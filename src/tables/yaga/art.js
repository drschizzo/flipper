// Illustration : une page de conte à la manière d'Ivan Bilibine (1876-1942) : contour ferme, aplats sourds, sapins en
// silhouettes étagées, chaque marge brodée. En bas, un plateau laqué de Khokhloma ; au milieu, la mare et sa grenouille ;
// de part et d'autre, le cavalier blanc et le cavalier noir ; plus haut, la clairière enneigée. Tout est tracé ici.
import { AXIS, W, X, mirror } from '../../kit/cabinet.js';
import { Draw } from '../../view/draw.js';
import { AMANITE, BOUEES, BOULEAU, FOUR, NID, NIDS, PALIS, SOUCHE } from './plan.js';
import { C, INSERTS } from './look.js';

const INK = '#0f1614', CREAM = '#efe4c8', RED = '#a8261c', RED2 = '#c8452c', GOLD = '#dba53a', PALE = '#f0cf78', FIR = '#17382f', FIR2 = '#245444', MOSS = '#5a7436', ICE = '#c3d5da', SNOW = '#e6eef0', BLUE = '#2f6687', NIGHT = '#0d211f', BARK = '#ece4d2', CORAL = '#d9683a';
export const FONT = 'Luminari, "Herculanum", "Hoefler Text", Georgia, serif';
const TAU = Math.PI * 2;

/** Vrille effilée, à la laque. */
const curl = (d, x, y, r, a, way, c, w = r * 0.2, n = 18) => {
  const L = [], R = [];
  for (let i = 0; i <= n; i++) { const t = i / n, q = r * (1 - 0.72 * t), b = a + way * t * 4.4, px = x + r * Math.cos(a) * 0 + q * Math.cos(b), py = y + q * Math.sin(b), k = w * 0.5 * (1 - t * 0.75); L.push([px + k * Math.cos(b), py + k * Math.sin(b)]); R.unshift([px - k * Math.cos(b), py - k * Math.sin(b)]); }
  d.path([...L, ...R], true).fill(c);
};
const leaf = (d, x, y, l, w, a, c, vein = null) => { const p = (u, v) => [x + u * l * Math.cos(a) - v * w * Math.sin(a), y + u * l * Math.sin(a) + v * w * Math.cos(a)]; d.curve([p(0, 0), p(0.3, 0.42), p(0.65, 0.36), p(1, 0), p(0.65, -0.36), p(0.3, -0.42)], true).fill(c); if (vein) d.path([p(0.08, 0), p(0.86, 0)]).stroke(vein, w * 0.09); };
const berry = (d, x, y, r, c = RED2) => { d.disc(x, y, r).fill(c); d.disc(x - r * 0.3, y + r * 0.3, r * 0.26).fill('rgba(255,226,170,.85)'); };
/** Fleur de Khokhloma : corolle laquée, cœur d'or. */
const rose = (d, x, y, r, turn = 0, c = RED, e = GOLD) => {
  for (let i = 0; i < 8; i++) leaf(d, x, y, r * 1.28, r * 0.5, turn + (i * TAU) / 8 + 0.39, e);
  for (let i = 0; i < 8; i++) { const a = turn + (i * TAU) / 8; d.disc(x + r * 0.62 * Math.cos(a), y + r * 0.62 * Math.sin(a), r * 0.35).fill(c).stroke(INK, r * 0.05); d.disc(x + r * 0.7 * Math.cos(a), y + r * 0.7 * Math.sin(a), r * 0.13).fill(CORAL); }
  d.disc(x, y, r * 0.42).fill(e).stroke(INK, r * 0.06); d.disc(x, y, r * 0.2).fill(RED); for (let i = 0; i < 8; i++) d.disc(x + r * 0.31 * Math.cos(i * 0.785), y + r * 0.31 * Math.sin(i * 0.785), r * 0.045).fill(INK);
};
const sprig = (d, x, y, s, m = 1, turn = 0) => {
  const { g } = d; g.save(); g.translate(x, y); g.rotate(turn); g.scale(s * m, s);
  d.curve([[-1, -0.3], [-0.4, 0.15], [0.2, 0.05], [0.7, 0.4]]).stroke(GOLD, 0.055);
  for (const [a, b, l, q, c] of [[-0.75, -0.08, 0.5, 1.9, GOLD], [-0.4, 0.14, 0.5, -1.1, GOLD], [-0.1, 0.12, 0.55, 1.5, PALE], [0.2, 0.05, 0.45, -0.9, GOLD], [0.45, 0.2, 0.45, 1.3, GOLD]]) leaf(d, a, b, l, 0.24, q, c, INK);
  for (const [a, b] of [[0.72, 0.42], [0.92, 0.28], [0.86, 0.55], [-0.62, -0.42], [-0.44, -0.52]]) berry(d, a, b, 0.12);
  g.restore();
};
/** Sapin découpé : étages retombants, liseré de neige. */
const fir = (d, x, y, h, w, c, snow = null, line = INK) => {
  const n = 6, L = [], R = [];
  for (let i = 0; i <= n; i++) { const t = i / n, q = w * (1 - t) ** 0.85, yy = y + h * (0.1 + 0.9 * t); if (i === n) { L.push([x, y + h]); break; } L.push([x - q, yy - h * 0.035], [x - q * 0.52, yy + h * 0.075]); R.unshift([x + q * 0.52, yy + h * 0.075], [x + q, yy - h * 0.035]); }
  d.path([[x - w * 0.09, y], [x - w * 0.09, y + h * 0.12], ...L, ...R, [x + w * 0.09, y + h * 0.12], [x + w * 0.09, y]], true).fill(c).stroke(line, 0.0011);
  if (snow) for (let i = 0; i < n; i++) { const t = i / n, q = w * (1 - t) ** 0.85, yy = y + h * (0.1 + 0.9 * t); for (const s of [-1, 1]) d.curve([[x + s * q * 0.96, yy - h * 0.026], [x + s * q * 0.72, yy + h * 0.022], [x + s * q * 0.46, yy + h * 0.088]]).stroke(snow, h * 0.017); }
};
/** Tronc de bouleau, en aplat. */
const trunk = (d, x, y0, y1, w, lean = 0) => {
  const at = (t) => x + lean * t, n = 18; d.path([...Array.from({ length: n + 1 }, (_, i) => [at(i / n) - (w / 2) * (1 - 0.35 * (i / n)), y0 + ((y1 - y0) * i) / n]), ...Array.from({ length: n + 1 }, (_, i) => [at(1 - i / n) + (w / 2) * (0.65 + 0.35 * (i / n)), y1 - ((y1 - y0) * i) / n])], true).fill(BARK).stroke(INK, 0.0013);
  for (let i = 0; i < (y1 - y0) / 0.0085; i++) { const t = (i + 0.5 * d.rnd()) / ((y1 - y0) / 0.0085), q = w * (1 - 0.35 * t), s = d.rnd() > 0.5 ? 1 : -1, l = q * (0.25 + 0.4 * d.rnd()), xx = at(t) + s * (q / 2 - l / 2), yy = y0 + (y1 - y0) * t; d.oval(xx, yy, l / 2, 0.0009 + 0.0009 * d.rnd(), s * 0.12).fill(INK); }
};
/** Un cavalier au galop, tourné vers +x (m = -1 : l'autre sens). Trois couleurs : robe, manteau, harnais. */
function rider(d, x, y, s, m, { coat, shade, cape, trim, skin, line = INK, eye = INK }) {
  const { g } = d, lw = 0.028;
  g.save(); g.translate(x, y); g.scale(m * s, s);
  const limb = (pts, ws, c) => { const L = [], R = []; pts.forEach(([a, b], i) => { const p = pts[Math.max(0, i - 1)], q = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]), k = ws[i] / 2, nx = (-(q[1] - p[1]) / l) * k, ny = ((q[0] - p[0]) / l) * k; L.push([a + nx, b + ny]); R.unshift([a - nx, b - ny]); }); d.curve([...L, ...R], true).fill(c).stroke(line, lw); const [e, f] = pts.at(-1), [p, q] = pts.at(-2), a = Math.atan2(f - q, e - p); g.save(); g.translate(e, f); g.rotate(a); d.path([[-0.02, -0.05], [0.09, -0.06], [0.09, 0.05], [-0.02, 0.045]], true).fill(line === INK ? '#3a2a20' : trim).stroke(line, lw * 0.7); g.restore(); };
  // Jambes du fond, queue.
  limb([[0.36, 0.02], [0.66, 0.06], [0.86, -0.12], [0.98, -0.06]], [0.22, 0.13, 0.085, 0.07], shade); limb([[-0.42, 0.02], [-0.6, -0.2], [-0.92, -0.2], [-1.06, -0.32]], [0.3, 0.15, 0.09, 0.07], shade);
  d.curve([[-0.56, 0.2], [-0.78, 0.4], [-1.08, 0.36], [-1.34, 0.5], [-1.14, 0.24], [-1.3, 0.16], [-1.0, 0.12], [-0.8, 0.14], [-0.6, 0.06]], true).fill(shade).stroke(line, lw); for (const q of [0, 0.07, 0.14]) d.curve([[-0.62, 0.17 - q * 0.4], [-0.84, 0.3 - q], [-1.08, 0.3 - q * 1.1]]).stroke(line, lw * 0.6);
  // Corps.
  d.curve([[-0.6, 0.16], [-0.5, 0.29], [-0.24, 0.27], [0.04, 0.24], [0.24, 0.36], [0.4, 0.6], [0.52, 0.76], [0.55, 0.9], [0.62, 0.79], [0.72, 0.7], [0.88, 0.47], [0.84, 0.38], [0.74, 0.42], [0.62, 0.51], [0.55, 0.42], [0.52, 0.2], [0.42, 0], [0.16, -0.09], [-0.14, -0.05], [-0.38, -0.1], [-0.58, 0]], true).fill(coat).stroke(line, lw);
  for (let i = 0; i < 7; i++) { const t = i / 6, a = 0.22 + 0.32 * t, b = 0.36 + 0.44 * t; d.curve([[a, b], [a - 0.13, b + 0.06], [a - 0.2 - 0.05 * (i % 2), b - 0.05], [a - 0.06, b - 0.05]], true).fill(shade).stroke(line, lw * 0.7); }
  d.disc(0.66, 0.65, 0.025).fill(eye); d.disc(0.83, 0.45, 0.014).fill(eye);
  limb([[0.34, 0.0], [0.56, -0.16], [0.82, -0.28], [0.98, -0.42]], [0.24, 0.13, 0.085, 0.07], coat); limb([[-0.44, 0.04], [-0.72, -0.08], [-0.82, -0.36], [-1.02, -0.5]], [0.34, 0.16, 0.09, 0.07], coat);
  // Harnais.
  d.curve([[0.55, 0.5], [0.6, 0.62], [0.58, 0.77]]).stroke(trim, 0.045); d.curve([[0.72, 0.43], [0.8, 0.52], [0.78, 0.62]]).stroke(trim, 0.04); d.curve([[0.74, 0.5], [0.5, 0.44], [0.24, 0.52]]).stroke(trim, 0.03); d.curve([[0.47, 0.12], [0.36, 0.2], [0.2, 0.3]]).stroke(trim, 0.05); for (let i = 0; i < 4; i++) d.disc(0.44 - 0.07 * i, 0.12 + 0.05 * i, 0.03).fill(GOLD).stroke(line, lw * 0.5);
  // Manteau, cavalier, lance.
  d.curve([[0.02, 0.86], [-0.28, 0.82], [-0.56, 0.62], [-0.92, 0.72], [-0.74, 0.5], [-0.98, 0.44], [-0.6, 0.36], [-0.32, 0.2], [0.02, 0.26]], true).fill(cape).stroke(line, lw); for (const q of [0.12, 0.26, 0.4]) d.curve([[-0.05, 0.8 - q], [-0.34, 0.68 - q], [-0.62, 0.6 - q * 0.62]]).stroke(line, lw * 0.6); d.curve([[-0.1, 0.82], [-0.42, 0.68], [-0.72, 0.64]]).stroke(trim, 0.03);
  d.curve([[-0.12, 0.26], [-0.12, 0.62], [-0.02, 0.86], [0.12, 0.86], [0.2, 0.62], [0.2, 0.3], [0.04, 0.2]], true).fill(coat).stroke(line, lw); for (let i = 0; i < 4; i++) d.path([[-0.09, 0.4 + i * 0.1], [0.18, 0.4 + i * 0.1]]).stroke(trim, 0.022); d.path([[-0.12, 0.35], [0.2, 0.35]]).stroke(line, 0.075).stroke(trim, 0.045);
  limb([[0.06, 0.28], [0.26, 0.1], [0.2, -0.14]], [0.2, 0.15, 0.1], cape); d.path([[-0.3, 0.38], [0.98, 1.06]]).stroke(line, 0.055).stroke(GOLD, 0.026); d.path([[0.93, 1.085], [1.14, 1.15], [0.99, 1.0]], true).fill(SNOW).stroke(line, lw * 0.8);
  d.curve([[0.08, 0.78], [0.26, 0.68], [0.36, 0.72]]).stroke(line, 0.13).stroke(coat, 0.085);
  d.disc(0.09, 0.98, 0.115).fill(skin).stroke(line, lw); d.disc(0.14, 1.0, 0.016).fill(line === INK ? INK : '#fff'); d.curve([[-0.045, 0.99], [-0.02, 1.13], [0.08, 1.2], [0.1, 1.34], [0.13, 1.19], [0.2, 1.12], [0.215, 1.02], [0.08, 1.05]], true).fill(trim).stroke(line, lw); d.path([[-0.04, 1.02], [0.215, 1.05]]).stroke(GOLD, 0.03);
  g.restore();
}
/** Fougère : une crosse, ses folioles qui raccourcissent. */
const fern = (d, x, y, l, a, way, c = '#3f7a52') => { const at = (t) => { const b = a + way * 1.1 * t * t; return [x + l * t * Math.cos(b), y + l * t * Math.sin(b), b + way * 0.9 * t]; }, n = 13; for (let i = 2; i <= n; i++) { const [p, q, b] = at(i / n), k = l * 0.3 * Math.sin(Math.PI * (0.22 + 0.76 * (i / n))); for (const s of [-1, 1]) leaf(d, p, q, k, k * 0.42, b + s * 1.15, INK), leaf(d, p, q, k * 0.88, k * 0.28, b + s * 1.15, i % 2 ? c : '#5f9a5c'); } d.curve([0, 0.3, 0.6, 1].map((t) => at(t).slice(0, 2))).stroke(INK, l * 0.045).stroke(PALE, l * 0.016); };
const cep = (d, x, y, s) => { d.curve([[x - 0.26 * s, y], [x - 0.17 * s, y + 0.75 * s], [x + 0.17 * s, y + 0.75 * s], [x + 0.26 * s, y]], true).fill(CREAM).stroke(INK, 0.0011); d.path([...Array.from({ length: 17 }, (_, i) => { const a = Math.PI * (1 - i / 16); return [x + 0.62 * s * Math.cos(a), y + 0.68 * s + 0.55 * s * Math.sin(a)]; })], true).fill(RED).stroke(INK, 0.0012); for (const [u, v, q] of [[-0.3, 0.88, 0.09], [0.02, 1.05, 0.11], [0.32, 0.86, 0.085], [-0.02, 0.8, 0.06]]) d.disc(x + u * s, y + v * s, q * s).fill(CREAM); };
/** Hérisson, tourné vers m. */
const hedgehog = (d, x, y, s, m) => { const { g } = d; g.save(); g.translate(x, y); g.scale(m * s, s); for (let j = 0; j < 3; j++) for (let i = 0; i < 15 - j * 2; i++) { const a = 0.35 + (2.75 * i) / (14 - j * 2), r = 1 - j * 0.24; d.path([[r * 0.78 * Math.cos(a - 0.09) - 0.1, r * 0.62 * Math.sin(a - 0.09)], [r * 1.08 * Math.cos(a) - 0.14, r * 0.88 * Math.sin(a)], [r * 0.78 * Math.cos(a + 0.09) - 0.1, r * 0.62 * Math.sin(a + 0.09)]], true).fill(j % 2 ? '#7a5636' : '#4a3020').stroke(INK, 0.03); } d.curve([[-0.95, 0], [-0.4, 0.3], [0.45, 0.42], [0.8, 0.28], [1.2, 0.12], [0.95, -0.04], [0, -0.1]], true).fill('#d9b98a').stroke(INK, 0.05); d.disc(1.2, 0.12, 0.075).fill(INK); d.disc(0.8, 0.2, 0.05).fill(INK); d.disc(0.5, 0.3, 0.1).fill('#c09a6a').stroke(INK, 0.035); for (const q of [-0.5, -0.2, 0.4, 0.65]) d.path([[q, -0.06], [q + 0.06, -0.17]]).stroke(INK, 0.09); berry(d, -0.35, 0.92, 0.17); g.restore(); };
/** Coq brodé. */
const rooster = (d, x, y, s, m, c = RED, k = 0.12) => { const { g } = d; g.save(); g.translate(x, y); g.scale(m * s, s); d.curve([[-0.3, -0.35], [0.25, -0.38], [0.5, -0.05], [0.52, 0.3], [0.72, 0.42], [0.55, 0.52], [0.42, 0.62], [0.28, 0.48], [0.16, 0.12], [-0.2, 0.02], [-0.42, 0.4], [-0.72, 0.6], [-0.9, 0.28], [-0.7, 0.32], [-0.74, 0.02], [-0.58, 0.1], [-0.55, -0.15]], true).fill(c); for (const [a, b] of [[0.34, 0.68], [0.44, 0.72], [0.54, 0.66]]) d.disc(a, b, 0.075).fill(c); for (const q of [-0.05, 0.16]) d.path([[q, -0.35], [q, -0.66], [q + 0.14, -0.7]]).stroke(c, k * 0.7); d.disc(0.47, 0.44, 0.045).fill(CREAM); d.curve([[-0.2, -0.15], [0.05, -0.05], [0.25, -0.2]]).stroke(CREAM, k * 0.5); g.restore(); };
/** Marge brodée : losanges et crochets. */
const margin = (d, x, y0, y1, w) => { d.path([[x, y0], [x, y1]]).stroke(INK, w + 0.0036); d.path([[x, y0], [x, y1]]).stroke(GOLD, w + 0.0018); d.path([[x, y0], [x, y1]]).stroke(RED, w); const n = Math.round((y1 - y0) / (w * 1.25)); for (let i = 0; i < n; i++) { const y = y0 + ((i + 0.5) * (y1 - y0)) / n, q = w * 0.4; d.path([[x, y + q], [x + q * 0.8, y], [x, y - q], [x - q * 0.8, y]], true).fill(i % 2 ? CREAM : GOLD); d.disc(x, y, q * 0.3).fill(INK); for (const s of [-1, 1]) d.disc(x + s * w * 0.36, y + ((y1 - y0) / n) * 0.5, w * 0.075).fill(CREAM); } };

/** La mare sous la lune : une grenouille couronnée. Sur le plateau, et sur les quartiers de la fenêtre. */
export function pond(d) {
  const [x, y] = C, r = 0.0515, { g } = d;
  g.save(); d.disc(x, y, r); g.clip();
  d.disc(x, y, r).fill('#0c3a42');
  // Eau en écailles : aplats et contours.
  for (let j = 0; j < 9; j++) for (let i = -5; i <= 5; i++) { const px = x + (i + (j % 2) * 0.5) * 0.0118, py = y - r + 0.004 + j * 0.0118; for (const [q, c] of [[0.0068, (i + j) % 3 ? '#15565c' : '#1d6a6a'], [0.0046, '#0f464c'], [0.0025, '#2a8080']]) d.disc(px, py, q).fill(c).stroke('#062226', 0.0005); }
  // Reflet de lune.
  d.disc(x + 0.021, y + 0.024, 0.0135).fill('#f5e6b4').stroke(INK, 0.0009); d.disc(x + 0.0255, y + 0.0275, 0.0112).fill('#15565c'); for (const [a, b, l] of [[0.012, 0.0085, 0.02], [0.018, 0.004, 0.0135], [0.015, -0.0005, 0.009]]) d.path([[x + a, y + b], [x + a + l, y + b]]).stroke('#f5e6b4', 0.0013);
  // Nénuphars.
  for (const [a, b, q, t] of [[-0.009, -0.017, 0.0215, 0.5], [0.027, -0.019, 0.0105, 2.4], [-0.032, 0.012, 0.0095, 4], [0.006, -0.043, 0.009, 1.2]]) { d.path([[x + a, y + b], ...Array.from({ length: 26 }, (_, i) => { const k = t + 0.25 + (i / 25) * (TAU - 0.5); return [x + a + q * Math.cos(k), y + b + q * 0.8 * Math.sin(k)]; })], true).fill('#4d8a3a').stroke(INK, 0.001); for (let i = 1; i < 8; i++) { const k = t + (i * TAU) / 8; d.path([[x + a, y + b], [x + a + q * 0.82 * Math.cos(k), y + b + q * 0.65 * Math.sin(k)]]).stroke('#2c5f28', 0.0006); } }
  { const a = x + 0.028, b = y - 0.017; for (let i = 0; i < 7; i++) leaf(d, a, b, 0.0088, 0.0052, 0.25 + i * 0.44, i % 2 ? '#f6dfe4' : '#eab3c0'); d.disc(a, b + 0.0014, 0.0016).fill(GOLD); }
  // La grenouille.
  g.save(); g.translate(x - 0.009, y - 0.0125); g.scale(0.0175, 0.0175);
  const G = '#8fb83c', G2 = '#5f8a2a', lw = 0.055;
  for (const m of [-1, 1]) { d.curve([[m * 0.3, -0.1], [m * 0.95, 0.12], [m * 1.02, -0.3], [m * 0.6, -0.42], [m * 1.1, -0.55], [m * 0.4, -0.55], [m * 0.2, -0.35]], true).fill(G2).stroke(INK, lw); }
  d.curve([[0, 0.72], [0.42, 0.6], [0.62, 0.2], [0.55, -0.3], [0, -0.5], [-0.55, -0.3], [-0.62, 0.2], [-0.42, 0.6]], true).fill(G).stroke(INK, lw); d.curve([[0, 0.2], [0.34, 0.1], [0.36, -0.28], [0, -0.42], [-0.36, -0.28], [-0.34, 0.1]], true).fill('#e6e6a4');
  for (const m of [-1, 1]) { d.disc(m * 0.34, 0.74, 0.2).fill(G).stroke(INK, lw); d.disc(m * 0.34, 0.76, 0.125).fill('#f5e6b4').stroke(INK, lw * 0.6); d.oval(m * 0.34, 0.76, 0.055, 0.095).fill(INK); d.curve([[m * 0.3, -0.12], [m * 0.4, -0.38], [m * 0.22, -0.56]]).stroke(INK, 0.17).stroke(G, 0.1); d.disc(m * 0.47, 0.32, 0.05).fill(G2); d.disc(m * 0.52, 0.14, 0.035).fill(G2); }
  d.curve([[-0.42, 0.42], [-0.2, 0.3], [0, 0.27], [0.2, 0.3], [0.42, 0.42]]).stroke(INK, 0.06);
  d.path([[-0.24, 0.9], [-0.34, 1.38], [-0.13, 1.14], [0, 1.5], [0.13, 1.14], [0.34, 1.38], [0.24, 0.9]], true).fill(GOLD).stroke(INK, lw); for (const [a, b] of [[-0.34, 1.4], [0, 1.53], [0.34, 1.4]]) berry(d, a, b, 0.075, RED2); d.path([[-0.23, 0.98], [0.23, 0.98]]).stroke(RED, 0.07);
  g.restore(); g.restore();
}

export const plastics = () => {
  const d = new Draw({ height: 4096, ink: INK, cream: CREAM, font: FONT, seed: 5 }), { g } = d;
  g.fillStyle = '#7a1a12'; g.fillRect(0, 0, W, 1.3);
  for (const m of [(x) => x, mirror]) {
    const s = m === mirror ? -1 : 1;
    for (let i = 0; i < 9; i++) for (let j = 0; j < 22; j++) { const x = m(0.008 + i * 0.0135 + (j % 2) * 0.0067), y = 0.18 + j * 0.0125; if ((i + j) % 2) leaf(d, x - 0.003, y, 0.0062, 0.0036, j, '#5a100c'); else d.disc(x, y, 0.0013).fill('#4a0c0a'); }
    const x = m(X(-0.1255)), y = 0.2635; d.disc(x, y, 0.0275).fill(INK); d.disc(x, y, 0.0262).fill(GOLD); d.disc(x, y, 0.0246).fill(NIGHT); rose(d, x, y, 0.0122, 0.2); for (let i = 0; i < 8; i++) { const a = 0.2 + (i * TAU) / 8; berry(d, x + 0.0205 * Math.cos(a), y + 0.0205 * Math.sin(a), 0.0021); }
    sprig(d, m(X(-0.1335)), 0.312, 0.0095, s, s * 1.2);
  }
  return d.canvas;
};

export function art() {
  const d = new Draw({ ink: INK, cream: CREAM, line: GOLD, lane: '#173a33', seed: 31, font: FONT }), { g } = d;
  // Aplats : sous-bois sombre, clairière de neige.
  d.sky([[0, '#0b1b19'], [0.24, '#10302b'], [0.42, '#1a4840'], [0.52, '#24584e'], [0.6, '#3d7268'], [0.7, '#86a9a8'], [0.8, '#bcd0d4'], [1, '#aac4cc']]);
  // Le grand disque du couchant, derrière l'isba.
  const hx = AXIS, hy = 0.9; for (const [r, c] of [[0.205, '#d9c9a0'], [0.168, '#e2b070'], [0.13, '#d9803e'], [0.094, '#c4502c']]) d.disc(hx, hy, r).fill(c).stroke(INK, 0.0009);
  // Nuages en volutes, au trait.
  for (const [x, y, s, m] of [[X(-0.17), 1.045, 1, 1], [X(0.185), 1.06, 1.05, -1], [X(-0.03), 1.165, 0.9, 1], [X(0.1), 1.15, 0.8, -1]]) { for (const [a, b, r] of [[0, 0, 0.016], [0.022, 0.004, 0.021], [0.046, -0.001, 0.015], [-0.02, -0.004, 0.011]]) d.disc(x + m * s * a, y + s * b, s * r).fill(SNOW).stroke(INK, 0.0011); for (const [a, b, r, w] of [[0, 0, 0.012, 1], [0.022, 0.004, 0.0165, -1], [0.046, -0.001, 0.011, 1]]) curl(d, x + m * s * a, y + s * b, s * r, 1.2, m * w, '#8fb0ba', s * 0.0026); }
  // Lisières : trois rangs de sapins, du plus pâle au plus noir.
  const row = (y0, n, h, w, c, snow, k, gap) => { for (let i = 0; i <= n; i++) { const x = (i * W) / n + 0.006 * Math.sin(i * 7 + k), u = Math.abs(x - AXIS); if (u < gap) continue; fir(d, x, y0 + 0.012 * Math.sin(i * 2.1 + k) + 0.05 * (u / 0.3) ** 2, h * (0.8 + 0.35 * Math.abs(Math.sin(i * 1.7 + k))), w, c, snow); } };
  row(0.83, 17, 0.15, 0.026, '#7ea39c', '#dbe8ea', 1, 0.1); row(0.72, 15, 0.165, 0.029, '#3f7566', '#c3d9d8', 2, 0.085); row(0.6, 14, 0.17, 0.031, FIR2, '#8fb4ae', 3, 0.075); row(0.475, 13, 0.16, 0.032, FIR, null, 5, 0.06);
  // Le chemin de neige : de la mare au seuil.
  const way = [[AXIS - 0.01, 0.5], [X(-0.022), 0.56], [X(0.014), 0.612], [X(-0.004), 0.66], [X(0), 0.75]]; d.curve(way).stroke(INK, 0.062); d.curve(way).stroke(SNOW, 0.059); d.curve(way).stroke(ICE, 0.034); for (let i = 0; i < 46; i++) { const t = i / 45, p = way[Math.min(4, Math.floor(t * 4.99))], q = way[Math.min(4, Math.floor(t * 4.99) + 1)], f = (t * 4.99) % 1; d.oval(p[0] + (q[0] - p[0]) * f + (d.rnd() - 0.5) * 0.04, p[1] + (q[1] - p[1]) * f, 0.002 + 0.002 * d.rnd(), 0.0009).fill('#9dbcc6'); }

  // Troncs de bouleaux : ils encadrent la page.
  trunk(d, X(-0.2275), 0.44, 1.12, 0.017, -0.006); trunk(d, X(0.2085), 0.62, 1.1, 0.012, 0.004); trunk(d, X(-0.198), 0.56, 0.98, 0.01, 0.006); trunk(d, X(0.226), 0.43, 1.12, 0.018, 0.004);

  // Bas de page : laque de Khokhloma.
  g.save(); d.path([[0, 0], [W, 0], [W, 0.25], [AXIS + 0.15, 0.286], [AXIS, 0.294], [AXIS - 0.15, 0.286], [0, 0.25]], true); g.clip();
  g.fillStyle = NIGHT; g.fillRect(0, 0, W, 0.3);
  for (let j = 0; j < 8; j++) for (let i = -6; i <= 6; i++) { const x = AXIS + (i + (j % 2) * 0.5) * 0.05, y = 0.012 + j * 0.039; if ((i + j * 2 + 40) % 3 === 0) { rose(d, x, y, 0.0098, i); for (const s of [-1, 1]) curl(d, x + s * 0.0185, y + 0.0015, 0.0064, s > 0 ? 2.6 : 0.5, s, GOLD, 0.0019); } else sprig(d, x, y, 0.0172, i % 2 ? 1 : -1, 0.25 * Math.sin(i * 3 + j)); }
  g.restore();
  const edge = [[0, 0.25], [AXIS - 0.15, 0.286], [AXIS, 0.294], [AXIS + 0.15, 0.286], [W, 0.25]]; d.curve(edge).stroke(INK, 0.0135).stroke(GOLD, 0.0108).stroke(INK, 0.0086).stroke(RED, 0.0068);
  for (let i = 0; i < 40; i++) { const x = (i + 0.5) * (W / 40), u = (x - AXIS) / 0.3, y = 0.294 - 0.04 * u * u - 0.004 * u ** 4; d.star(x, y, 0.0026, 4, Math.PI / 2, 0.5).fill(i % 2 ? CREAM : GOLD); }

  // Sous-bois, de chaque côté de la mare : fougères, cèpes rouges, deux hérissons.
  for (const s of [-1, 1]) { const x = (u) => X(s * u); fern(d, x(0.1835), 0.383, 0.05, s > 0 ? Math.PI - 1.9 : 1.9, s, '#3f7a52'); fern(d, x(0.176), 0.381, 0.058, s > 0 ? Math.PI - 1.35 : 1.35, s); fern(d, x(0.163), 0.381, 0.042, s > 0 ? Math.PI - 0.95 : 0.95, -s, '#2f6a4a'); cep(d, x(0.1905), 0.376, 0.017); cep(d, x(0.1545), 0.3765, 0.0125); hedgehog(d, x(0.172), 0.3775, 0.0092, -s); d.curve([[x(0.2), 0.3755], [x(0.17), 0.3765], [x(0.14), 0.3745]]).stroke(GOLD, 0.0013); }

  // Les deux cavaliers, blanc et noir.
  d.glow(X(-0.15), 0.505, 0.06, 'rgba(230,240,240,.32)'); rider(d, X(-0.1465), 0.4975, 0.0375, 1, { coat: '#f1ecdc', shade: '#cfd6d2', cape: '#dfe8e8', trim: GOLD, skin: '#e8c39a' });
  d.glow(X(0.15), 0.505, 0.062, 'rgba(120,150,190,.4)'); rider(d, X(0.1465), 0.4975, 0.0375, -1, { coat: '#1b1a22', shade: '#2c2b38', cape: '#33305a', trim: RED2, skin: '#8c9cb8', line: '#c9d2d8', eye: '#ffd86a' });

  // Médaillon : cadre à huit lobes, dentelle de bois peint.
  const [cx, cy] = C, lobes = (R, k) => Array.from({ length: 160 }, (_, i) => { const a = (i * TAU) / 160, r = R + k * Math.abs(Math.cos(a * 4)) ** 0.7; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
  for (const [R, k, c] of [[0.1185, 0.0155, INK], [0.1168, 0.0155, GOLD], [0.1148, 0.0155, INK], [0.1136, 0.0155, RED]]) d.path(lobes(R, k), true).fill(c);
  for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8; leaf(d, cx + 0.1105 * Math.cos(a), cy + 0.1105 * Math.sin(a), 0.0165, 0.012, a, GOLD, INK); for (const s of [-1, 1]) curl(d, cx + 0.1185 * Math.cos(a + s * 0.105), cy + 0.1185 * Math.sin(a + s * 0.105), 0.0048, a + s * 1.2, -s, PALE, 0.0016); }
  d.rings(cx, cy, [[0.1125, INK], [0.1112, GOLD], [0.1094, INK], [0.1084, '#14403a'], [0.0868, INK], [0.0856, GOLD], [0.0838, INK], [0.0828, RED]]);
  for (let i = 0; i < 48; i++) { const a = (i * TAU) / 48; if (Math.sin(a) > 0.38 || Math.sin(a) < -0.985) continue; if (i % 2) leaf(d, cx + 0.0915 * Math.cos(a), cy + 0.0915 * Math.sin(a), 0.0135, 0.0062, a, MOSS); else berry(d, cx + 0.098 * Math.cos(a), cy + 0.098 * Math.sin(a), 0.0024); }
  // Frise de coqs autour de la mare.
  for (let i = 0; i < 14; i++) { const a = (i * TAU) / 14 + Math.PI / 2; g.save(); g.translate(cx + 0.0705 * Math.cos(a), cy + 0.0705 * Math.sin(a)); g.rotate(a - Math.PI / 2); if (i % 2) rooster(d, 0, 0, 0.0098, 1, CREAM); else { d.path([[0, 0.0088], [0.0066, 0], [0, -0.0088], [-0.0066, 0]], true).fill(GOLD).stroke(INK, 0.0008); d.star(0, 0, 0.0046, 8, 0, 0.45).fill(RED); } g.restore(); }
  d.rings(cx, cy, [[0.0588, INK], [0.0574, GOLD], [0.0556, INK]]);
  pond(d);

  d.bottom();
  // Le sentier blanc, le chemin noir : fers à cheval et chevrons.
  d.lane([[0.0335, 0.655], [0.0335, 0.92]], 0.032, '#e3ebec'); d.chevrons(0.0335, 0.7, 0.88, 5, RED, 0.0075);
  d.lane([[0.5265, 0.69], [0.5265, 0.92]], 0.032, '#171a2c'); d.chevrons(0.5265, 0.74, 0.89, 4, '#8aa4e8', 0.0075);
  // Le fuseau : un fil qui s'enroule.
  d.lane([[X(-0.1125), 0.672], [X(-0.1125), 0.83]], 0.046, '#2a5148'); for (let i = 0; i < 15; i++) { const y = 0.752 + i * 0.0045, w = 0.0125 * Math.sin((Math.PI * (i + 0.5)) / 15); d.path([[X(-0.1125) - w, y], [X(-0.1125) + w, y + 0.0035]]).stroke(CREAM, 0.0021); } d.path([[X(-0.1125), 0.74], [X(-0.1125), 0.828]]).stroke(GOLD, 0.0022); d.curve([[X(-0.1125), 0.742], [X(-0.124), 0.725], [X(-0.1), 0.7], [X(-0.122), 0.678]]).stroke(CREAM, 0.0009);
  // Devant les nids : un linge brodé de rouge.
  { const x0 = X(-0.071), x1 = X(0.0685), y0 = 0.643, y1 = 0.806; d.path([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], true).fill(CREAM).stroke(INK, 0.0022); for (const y of [y0 + 0.005, 0.6815, y1 - 0.006]) d.path([[x0 + 0.002, y], [x1 - 0.002, y]]).stroke(RED, 0.0028); for (let i = 0; i < 22; i++) { const x = x0 + ((i + 0.5) * (x1 - x0)) / 22; d.path([[x, 0.6885], [x + 0.0026, 0.6925], [x, 0.6965], [x - 0.0026, 0.6925]], true).fill(RED); d.path([[x, y0 - 0.001], [x, y0 - 0.0065]]).stroke(RED, 0.0011); }
    for (const [u, m] of [[-0.052, 1], [-0.018, -1], [0.016, 1], [0.05, -1]]) rooster(d, X(u), 0.714, 0.0125, m); for (const u of [-0.035, 0.0332]) { d.path([[X(u), 0.7005], [X(u), 0.727]]).stroke(RED, 0.0014); for (const s of [-1, 1]) for (const q of [0.707, 0.7145, 0.722]) d.path([[X(u), q], [X(u) + s * 0.0052, q + 0.004]]).stroke(RED, 0.0014); } }
  for (const { x } of NIDS) { d.disc(x, NID.y, 0.0318).fill('#6a4a22').stroke(INK, 0.0016); for (let i = 0; i < 90; i++) { const a = d.rnd() * TAU, r = 0.021 + 0.0095 * d.rnd(), b = a + 0.25 + 0.2 * d.rnd(); d.path([[x + r * Math.cos(a), NID.y + r * Math.sin(a)], [x + (r + 0.001) * Math.cos(b), NID.y + (r + 0.001) * Math.sin(b)]]).stroke(i % 3 ? '#c99a4c' : '#e8c878', 0.0011); } d.disc(x, NID.y, NID.r + 0.0008).fill(INK); }
  // Le four : carreaux, braises.
  { const x = FOUR.x; for (let j = 0; j < 4; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i * 0.0118) < 0.027) d.path([[x + i * 0.0118 - 0.0052, 0.6365 + j * 0.0118], [x + i * 0.0118 + 0.0052, 0.6365 + j * 0.0118], [x + i * 0.0118 + 0.0052, 0.647 + j * 0.0118], [x + i * 0.0118 - 0.0052, 0.647 + j * 0.0118]], true).fill((i + j) % 2 ? CREAM : BLUE).stroke(INK, 0.0012); d.hole(x, FOUR.y, FOUR.r, '#6a1c0c'); }
  // La souche, l'amanite, les bouées, la palissade.
  d.rings(SOUCHE.x, SOUCHE.y, [[0.0275, INK], [0.026, '#8a5a30']]).rays(SOUCHE.x, SOUCHE.y, 16, 0.0255, ['#a8743e', '#8a5a30']);
  for (const [x, y] of [...BOUEES, AMANITE]) { d.rings(x, y, [[0.0385, INK], [0.037, GOLD], [0.035, INK], [0.034, RED]]); for (let i = 0; i < 10; i++) { const a = (i * TAU) / 10; d.disc(x + 0.0292 * Math.cos(a), y + 0.0292 * Math.sin(a), i % 2 ? 0.0032 : 0.0019).fill(CREAM); } d.disc(x, y, 0.0232).fill(INK); }
  margin(d, 0.5445, 0.44, 0.67, 0.0085); margin(d, 0.0165, 0.55, 0.65, 0.0075); d.disc(...BOULEAU.at, 0.0215).stroke(INK, 0.0032).stroke(PALE, 0.0014); void PALIS;
  // Étiquettes : phylactères d'encre à filet d'or.
  const NAMES = {
    'fleche-sentier': 'SENTIER', 'fleche-oies': 'LES OIES', 'fleche-fuseau-allee': 'FUSEAU', 'fleche-isba': 'L’ISBA', 'fleche-mortier': 'MORTIER', 'fleche-four': 'LE FOUR', 'fleche-orbite-d': 'CHEMIN NOIR',
    'mission-1': 'PALISSADE', 'mission-2': 'FUSEAU', 'mission-3': 'AMANITES', 'mission-4': 'MORTIER', 'mission-5': 'PELOTE', 'mission-6': 'LE MONDE', cap: 'MISSION', extra: 'BILLE EN PLUS', 'vol-1': 'GAUCHE', 'vol-2': 'DROITE',
  };
  for (const q of INSERTS) {
    const t = NAMES[q.name]; if (!t) continue;
    const far = q.arrow === undefined, h = q.name.startsWith('mission') ? 0.0037 : 0.0043, x = q.x + ({ 'mission-3': -0.0042, 'mission-4': 0.0042 }[q.name] ?? 0), y = q.y + (far ? 0.0142 : -0.0182);
    g.save(); g.font = `bold 100px ${FONT}`; const w = (g.measureText(t).width * h) / 72 / 2 + 0.0002 * t.length + 0.0022; g.restore();
    d.path([[x - w, y - 0.0037], [x + w, y - 0.0037], [x + w + 0.0028, y], [x + w, y + 0.0037], [x - w, y + 0.0037], [x - w - 0.0028, y]], true).fill(INK).stroke(INK, 0.0022).stroke(GOLD, 0.0008);
    d.text(t, x, y, h, CREAM, { spacing: 0.0004, edge: 0 });
  }
  d.banner('BABA YAGA', 0.2435, 0.06, 0.0125, 1.6, { fill: RED, edge: GOLD, size: 0.0096, spacing: 0.0016 });
  d.inserts(INSERTS, { poupee: ['LA POUPÉE', 0, -0.0118, 0.0034], relance: ['RELANCE', 0, -0.018, 0.0052] });
  return d.grain(16000).canvas;
}
