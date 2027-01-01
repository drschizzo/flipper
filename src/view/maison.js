// Ce que toutes les tables de la maison ont en commun. Le reste, chaque table se l'invente (tables/*/encre.js).
import { nest as nid } from './nid.js';
import { glyphs, wide } from './lettres.js';
import { CARDS } from './parts.js';
import { AXIS, X, mirror } from '../kit/cabinet.js';

export const nest = (renderer) => nid(renderer);
export const hush = 0.62; // la lumière du café n'arrive plus jusqu'ici
/** Un voyant éteint est du papier, allumé une ampoule ; seul le rouge veut dire « attention » ou « rampe ». */
const WARM = 0xffd9a0, RED = 0xff4a2c;
export const bulbs = (inserts, red) => inserts.map((q) => ({ ...q, color: red.test(q.name) ? RED : WARM }));
export const house = { write: (g, s, x, y, h, c) => glyphs(g, s, x, y, h, c, { down: true }), width: wide }; // les écriteaux des attractions

export const trace = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
export const shape = (g, pts, c) => { trace(g, pts); g.fillStyle = c; g.fill(); };
export const disc = (g, x, y, r, c) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill(); };
/** L'emblème : la bague d'ampoules autour de la fenêtre. Les voyants y prennent la place d'une ampoule. */
export function ring(g, [x, y], inserts, { R = 0.1005, out = 0.1165, ink = 'nuit', dot = 'creme' } = {}) {
  disc(g, x, y, out, ink);
  for (let i = 0; i < 48; i++) { const t = (i / 48) * 2 * Math.PI, u = x + R * Math.cos(t), v = y + R * Math.sin(t); if (!inserts.some((q) => Math.hypot(q.x - u, q.y - v) < q.r + 0.006)) disc(g, u, v, 0.0021, dot); }
}
/** Mot posé le long de la bague. */
export const around = (d, s, [cx, cy], q, R, h, c, top = false) => { const a = Math.atan2(q.y - cy, q.x - cx); d.say(s, cx + R * Math.cos(a), cy + R * Math.sin(a), h, c, { turn: a + (top ? -1 : 1) * Math.PI / 2, weight: 0.2 }); };
/** Voyants : un cercle de nuit ; les noms des tirs, sur une étiquette. `names` : { voyant sans « fleche- » : nom, ou [nom, dx, dy] }. */
export function labels(d, inserts, names) {
  const { g } = d;
  for (const q of inserts) {
    if (q.arrow === undefined) { disc(g, q.x, q.y, q.r + 0.0028, 'nuit'); disc(g, q.x, q.y, q.r + 0.0008, 'creme'); continue; }
    const [s, dx, dy] = [names[q.name.replace('fleche-', '')]].flat(), lx = q.x + (dx ?? 0), y = q.y + (dy ?? -0.0215), w = wide(s, 0.0048) / 2 + 0.0035;
    g.save(); g.translate(q.x, q.y); g.rotate(q.arrow); shape(g, [[0, q.r * 1.85], [q.r * 1.3, -q.r * 1.15], [-q.r * 1.3, -q.r * 1.15]], 'nuit'); g.restore();
    shape(g, [[lx - w, y - 0.0048], [lx + w, y - 0.0048], [lx + w, y + 0.0052], [lx - w, y + 0.0052]], 'creme'); d.say(s, lx, y - 0.0002, 0.0048, 'nuit', { weight: 0.19 });
  }
}
/** Tablier : `paint(g)` en mètres sur la table, puis la plaque du titre. */
export function apron(hex, title, sub, paint) {
  const c = Object.assign(document.createElement('canvas'), { width: 2048, height: 594 }), g = c.getContext('2d'), k = 2048 / 0.538, A = 0.28;
  g.fillStyle = hex.nuit; g.fillRect(0, 0, 2048, 594);
  g.setTransform(k, 0, 0, -k, -0.011 * k, 594 - 0.044 * k);
  paint(g);
  shape(g, [[A - 0.1, -0.05], [A + 0.1, -0.05], [A + 0.1, 0.0325], [A - 0.1, 0.0325]], hex.rouge);
  glyphs(g, title, A, 0.0195, Math.min(0.0125, 0.172 / wide(title, 1, 0.16)), hex.creme, { gap: 0.16 }); glyphs(g, sub, A, 0.0005, 0.0066, hex.creme, { gap: 0.3 });
  return c;
}
/** Cartes : deux gestes à retenir, lisibles debout. Le détail est à la touche R. `list` : [[trois mots, icône(g, x, y)], …]. */
export function cards(hex, list) {
  const c = Object.assign(document.createElement('canvas'), { width: 2048, height: Math.round((2048 * 0.1) / 0.56) }), g = c.getContext('2d'), k = 2048 / 0.56;
  g.setTransform(k, 0, 0, -k, 0, c.height - 0.05 * k);
  CARDS.forEach(([x0, y0, x1, y1], i) => {
    const mx = x0 + 0.027, my = (y0 + y1) / 2 + 0.0085, [words, icon] = list[i];
    shape(g, [[x0 - 0.002, y0 - 0.002], [x1 + 0.002, y0 - 0.002], [x1 + 0.002, y1 + 0.002], [x0 - 0.002, y1 + 0.002]], hex.creme);
    disc(g, mx, my, 0.021, hex.rouge); icon(g, mx, my);
    const h = Math.min(0.0088, ...words.map((s) => (x1 - x0 - 0.0585) / wide(s, 1))); // le mot le plus long tient sur la carte
    words.forEach((s, j) => glyphs(g, s, x0 + 0.055, my + 0.0148 - j * 0.0145, h, hex.nuit, { align: 1 }));
  });
  return c;
}
/** Couloirs du bas, orbites (gauche, droite, si la table en a), voie de lancement : mêmes bords partout, dans les encres de la table. */
export function edges(d, { strip = 'rouge', dot = 'or', marks = ['or', 'rouge'], orbits = [true, true] } = {}) {
  const { g } = d;
  for (const m of [(x) => x, mirror]) {
    shape(g, [[m(0.008), 0.4], [m(0.03), 0.425], [m(X(-0.15)), 0.36], [m(X(-0.15)), 0.235], [m(X(-0.19)), 0.235], [m(0.044), 0.255], [m(0.044), 0.12], [m(0.008), 0.12]], 'nuit');
    d.path([[m(0.027), 0.395], [m(0.027), 0.15]]).stroke(strip, 0.006);
    for (const u of [-0.2125, -0.168]) for (let i = 0; i < 4; i++) disc(g, m(X(u)), 0.342 - i * 0.0115 - (i > 1 ? 0.032 : 0), 0.0024, dot);
    if (!orbits[m === mirror ? 1 : 0]) continue;
    shape(g, [[m(0.017), 0.655], [m(0.051), 0.655], [m(0.051), 0.935], [m(0.017), 0.935]], 'nuit');
    for (let i = 0; i < 6; i++) { const y = 0.69 + i * 0.038; d.path([[m(0.034) - 0.011, y], [m(0.034), y + 0.011], [m(0.034) + 0.011, y]]).stroke(marks[i % 2], 0.0055); }
  }
  g.fillStyle = 'nuit'; g.fillRect(0.551, 0, 0.06, 0.93);
}
export const pits = (d, list) => { for (const h of list) { disc(d.g, h.x, h.y, h.r + 0.0075, 'nuit'); d.disc(h.x, h.y, h.r + 0.0058).stroke('creme', 0.0018); } };
export const pads = (d, list, a = 'or', b = 'rouge') => { for (const q of list) { disc(d.g, ...q, 0.042, 'nuit'); disc(d.g, ...q, 0.0375, a); disc(d.g, ...q, 0.0335, b); } };
/** Le titre, entre les contre-pentes ; puis l'étiquette de la relance. */
export function title(d, small, big) {
  const { g } = d, h = Math.min(0.0262, 0.148 / wide(big, 1, 0.14));
  shape(g, [[AXIS - 0.083, 0.2235], [AXIS + 0.083, 0.2235], [AXIS + 0.083, 0.2755], [AXIS - 0.083, 0.2755]], 'nuit');
  d.say(small, AXIS, 0.2655, 0.0078, 'creme', { gap: 0.25 }); d.say(big, AXIS, 0.2385, h, 'creme', { gap: 0.14, weight: 0.25 });
  shape(g, [[AXIS - 0.027, 0.0805], [AXIS + 0.027, 0.0805], [AXIS + 0.027, 0.0925], [AXIS - 0.027, 0.0925]], 'nuit'); d.say('RELANCE', AXIS, 0.0865, 0.0055, 'creme');
}
/** Roue dentée, dents franches. */
export const cog = (x, y, r, n, { deep = 0.1, turn = 0 } = {}) => Array.from({ length: n * 4 }, (_, i) => { const a = ((Math.floor(i / 4) + [-0.29, -0.17, 0.17, 0.29][i % 4]) / n) * 2 * Math.PI + turn, q = r * (i % 4 === 1 || i % 4 === 2 ? 1 + deep / 2 : 1 - deep / 2); return [x + q * Math.cos(a), y + q * Math.sin(a)]; });
/** Couloir court ou bille captive : bande de nuit, trois chevrons. */
export function lane(d, x, y0, y1, [a, b] = ['or', 'rouge']) {
  shape(d.g, [[x - 0.019, y0], [x + 0.019, y0], [x + 0.019, y1], [x - 0.019, y1]], 'nuit');
  for (let i = 0; i < 3; i++) { const y = y0 + 0.028 + i * 0.022; d.path([[x - 0.011, y - 0.008], [x, y + 0.003], [x + 0.011, y - 0.008]]).stroke(i % 2 ? b : a, 0.0055); }
}
/** Fentes des cibles tombantes, le long d'un flanc. */
export const slots = (d, x, y, n, step, l) => { for (let i = 0; i < n; i++) d.path([[x, y + i * step], [x, y + i * step + l]]).stroke('nuit', 0.0065); };
/** Un trait qui s'amincit : le contour d'une ligne de `w0` à `w1`. */
export function taper(line, w0, w1, k = 1) {
  const L = [], R = [], n = line.length - 1;
  line.forEach(([x, y], i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = (w0 + (w1 - w0) * (i / n) ** k) / 2; L.push([x - (w * (b[1] - a[1])) / l, y + (w * (b[0] - a[0])) / l]); R.push([x + (w * (b[1] - a[1])) / l, y - (w * (b[0] - a[0])) / l]); });
  return [...L, ...R.reverse()];
}
/** Les quatre couleurs d'un jeu de cartes. */
export const heart = (x, y, s, up = 1) => Array.from({ length: 60 }, (_, i) => { const t = (i / 60) * 2 * Math.PI; return [x + (s * 16 * Math.sin(t) ** 3) / 17, y + (up * s * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))) / 17]; });
export function suit(g, k, x, y, s, c) {
  const foot = () => shape(g, [[x - 0.1 * s, y - 0.1 * s], [x + 0.1 * s, y - 0.1 * s], [x + 0.42 * s, y - 1.05 * s], [x - 0.42 * s, y - 1.05 * s]], c);
  if (k === 'coeur') shape(g, heart(x, y, s), c);
  if (k === 'carreau') shape(g, [[x, y + s], [x + 0.72 * s, y], [x, y - s], [x - 0.72 * s, y]], c);
  if (k === 'pique') { shape(g, heart(x, y + 0.1 * s, 0.95 * s, -1), c); foot(); }
  if (k === 'trefle') { for (const [a, b] of [[0, 0.5], [-0.5, -0.22], [0.5, -0.22]]) disc(g, x + a * s, y + b * s, 0.46 * s, c); foot(); }
}
