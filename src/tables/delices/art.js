// Illustration : le triptyque à plat. À gauche l'Éden bleu et ses eaux, au centre le pré, l'étang et sa cavalcade, à droite
// l'Enfer et ses braises ; devant, un tapis de mille fleurs où traînent des fruits trop gros. Au médaillon, le revers des
// volets : le monde au troisième jour, enfermé dans une sphère de verre.
import { AXIS, H, LANE, W, X, mirror } from '../../kit/cabinet.js';
import { Draw, plasticsArt } from '../../view/draw.js';
import { BEASTS, BUMPERS, EGG, GLOBE, POND } from './plan.js';
import { C, INSERTS } from './look.js';

export const FONT = '"Hoefler Text", "Iowan Old Style", Palatino, Georgia, serif';
const INK = '#1c1712', CREAM = '#f1e4c8', GOLD = '#c9963c', PALE = '#ecd08a', PINK = '#d9838f', ROSE = '#b8485a', RED = '#c2303a', BLUE = '#6f9fb4', SKY = '#b9d3d6', GREEN = '#7b9150', DEEP = '#33472a', MOSS = '#566f38', EMBER = '#f0641e', SOOT = '#1a1210', BROWN = '#6e4a2c';
export const plastics = () => plasticsArt({ colors: ['#4a6236', '#5c7742'], ink: INK, edge: GOLD, n: 40, motif: (d) => scatter(d, 0, 0, 0.62, 1.24, 260, 5) });

const turnAt = (x, y, s, a) => { const c = Math.cos(a), q = Math.sin(a); return ([u, v]) => [x + s * (u * c - v * q), y + s * (u * q + v * c)]; };
export function strawberry(d, x, y, r, a = 0) {
  const T = turnAt(x, y, r, a), p = (l) => l.map(T);
  d.curve(p([[0, -1.15], [0.62, -0.62], [0.92, 0.12], [0.62, 0.74], [0, 0.86], [-0.62, 0.74], [-0.92, 0.12], [-0.62, -0.62]]), true).fill(RED).stroke(INK, r * 0.07);
  d.curve(p([[0.1, -0.9], [0.55, -0.45], [0.74, 0.15], [0.5, 0.6], [0.36, 0.1], [0.3, -0.4]]), true).fill('rgba(110,10,24,.35)');
  d.curve(p([[-0.6, 0.5], [-0.72, 0.1], [-0.5, -0.4], [-0.52, 0.1]]), true).fill('rgba(255,190,170,.55)');
  for (const [u, v] of [[0, -0.75], [-0.3, -0.4], [0.3, -0.42], [0, -0.2], [-0.55, 0.05], [0.55, 0.05], [-0.25, 0.18], [0.25, 0.2], [0, 0.48], [-0.5, 0.42], [0.5, 0.44]]) d.oval(...T([u, v]), r * 0.05, r * 0.085, a).fill(PALE);
  for (const k of [-1.1, -0.55, 0, 0.55, 1.1]) d.curve(p([[0, 0.7], [Math.sin(k) * 0.42 - 0.1, 0.86 + 0.1 * Math.cos(k)], [Math.sin(k) * 0.95, 0.72 + 0.42 * Math.cos(k)], [Math.sin(k) * 0.42 + 0.1, 0.84 + 0.1 * Math.cos(k)]]), true).fill(MOSS).stroke(INK, r * 0.035);
  d.curve(p([[0, 0.85], [0.06, 1.15], [0.24, 1.36]])).stroke(DEEP, r * 0.1);
}
function flower(d, x, y, r, c, heart = PALE) { for (let i = 0; i < 5; i++) { const a = i * 1.2566 + x * 90; d.disc(x + r * 0.62 * Math.cos(a), y + r * 0.62 * Math.sin(a), r * 0.46).fill(c); } d.disc(x, y, r * 0.34).fill(heart); }
function tuft(d, x, y, r, c) { for (const a of [-0.8, -0.35, 0.1, 0.55]) d.curve([[x, y], [x + r * 0.5 * Math.sin(a), y + r * 0.6], [x + r * 1.2 * Math.sin(a), y + r * (1.1 - 0.3 * Math.abs(a))]]).stroke(c, r * 0.13); }
/** Mille fleurs : touffes d'herbe serrées, puis fleurettes sur leur tige, comme sur une tapisserie. */
function scatter(d, x0, y0, x1, y1, n, seed = 1) {
  const tones = ['#d9b8a8', '#c9808a', '#d8cfa8', '#8fb0bc', '#c08f44', '#a84c58'];
  let k = seed; const r = () => (k = (k * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n * 5; i++) tuft(d, x0 + (x1 - x0) * r(), y0 + (y1 - y0) * r(), 0.0035 + 0.0035 * r(), ['rgba(28,44,18,.5)', 'rgba(58,82,34,.6)', 'rgba(150,168,96,.42)', 'rgba(104,126,58,.6)'][i % 4]);
  const q = Math.sqrt(((x1 - x0) * (y1 - y0)) / n);
  for (let y = y0 + q / 2; y < y1; y += q) for (let x = x0 + q / 2; x < x1; x += q) {
    const u = x + q * 0.8 * (r() - 0.5), v = y + q * 0.8 * (r() - 0.5), m = Math.floor(r() * 6), h = 0.004 + 0.003 * r(), a = 0.5 * (r() - 0.5);
    if (r() < 0.25) continue;
    d.curve([[u, v], [u + h * a, v + h * 0.6], [u + h * 1.6 * a, v + h * 1.2]]).stroke('#33471f', 0.0005);
    for (const s of [-1, 1]) d.oval(u + s * 0.0013, v + h * 0.4, 0.0014, 0.0006, s * 0.6).fill('#6f8642');
    flower(d, u + h * 1.6 * a, v + h * 1.35, 0.0017 + 0.0008 * r(), tones[m], '#e0c070');
  }
}
/** Vieux vernis : voile brun, ombres marbrées et fines craquelures. */
function varnish(d) {
  const { g } = d; g.save(); g.globalCompositeOperation = 'multiply';
  for (let i = 0; i < 130; i++) { const x = 0.62 * d.rnd(), y = 1.24 * d.rnd(), r = 0.02 + 0.06 * d.rnd(); d.glow(x, y, r, `rgba(${120 + 60 * d.rnd()},${110 + 40 * d.rnd()},90,.11)`); }
  g.fillStyle = 'rgba(240,224,188,.4)'; g.fillRect(0, 0, 0.62, 1.3); g.restore();
  for (let i = 0; i < 420; i++) { let x = 0.62 * d.rnd(), y = 1.2 * d.rnd(), a = 6.28 * d.rnd(); const l = [[x, y]]; for (let k = 0; k < 6; k++) { a += 1.1 * (d.rnd() - 0.5); x += 0.0042 * Math.cos(a); y += 0.0042 * Math.sin(a); l.push([x, y]); } d.path(l).stroke(`rgba(34,24,12,${0.1 + 0.14 * d.rnd()})`, 0.00028); }
}
export function bird(d, x, y, s, a, body, wing, beak = GOLD) {
  const T = turnAt(x, y, s, a), p = (l) => l.map(T);
  d.curve(p([[-1.5, 0.12], [-0.8, 0.3], [0, 0.5], [0.62, 0.46], [0.95, 0.1], [0.55, -0.4], [-0.1, -0.52], [-0.8, -0.18], [-1.55, -0.22]]), true).fill(body).stroke(INK, s * 0.06);
  d.disc(...T([0.88, 0.5]), s * 0.38).fill(body).stroke(INK, s * 0.06); d.disc(...T([0.82, 0.46]), s * 0.32).fill(body);
  d.path(p([[1.14, 0.62], [1.62, 0.46], [1.16, 0.36]]), true).fill(beak).stroke(INK, s * 0.045);
  d.curve(p([[0.35, 0.3], [-0.25, 0.24], [-1.0, -0.02], [-0.5, -0.24], [0.1, -0.2]]), true).fill(wing).stroke(INK, s * 0.05);
  for (const u of [-0.55, -0.3, -0.05]) d.curve(p([[u, 0.14], [u - 0.12, -0.02], [u - 0.1, -0.17]])).stroke(INK, s * 0.035);
  d.disc(...T([0.98, 0.58]), s * 0.105).fill(CREAM); d.disc(...T([1.0, 0.58]), s * 0.055).fill(INK);
}
function fish(d, x, y, s, a, body, fin) {
  const T = turnAt(x, y, s, a), p = (l) => l.map(T);
  d.curve(p([[-1.1, 0], [-1.7, 0.5], [-1.5, 0], [-1.7, -0.5]]), true).fill(fin).stroke(INK, s * 0.05);
  d.curve(p([[1.35, 0], [0.7, 0.42], [-0.2, 0.46], [-1.15, 0.1], [-1.15, -0.1], [-0.2, -0.44], [0.7, -0.4]]), true).fill(body).stroke(INK, s * 0.06);
  d.curve(p([[0.2, 0.44], [-0.1, 0.82], [-0.5, 0.34]]), true).fill(fin).stroke(INK, s * 0.045);
  for (const u of [-0.6, -0.25, 0.1, 0.45]) d.curve(p([[u, 0.3], [u + 0.14, 0], [u, -0.3]])).stroke('rgba(28,23,18,.5)', s * 0.04);
  d.disc(...T([0.88, 0.12]), s * 0.12).fill(CREAM); d.disc(...T([0.9, 0.12]), s * 0.06).fill(INK);
}
function butterfly(d, x, y, s, a, c1, c2) { const T = turnAt(x, y, s, a), p = (l) => l.map(T); for (const m of [-1, 1]) { d.curve(p([[0, 0.1], [m * 0.6, 0.95], [m * 1.25, 0.8], [m * 0.9, 0.1]]), true).fill(c1).stroke(INK, s * 0.05); d.curve(p([[0, 0], [m * 0.8, -0.05], [m * 0.85, -0.7], [m * 0.3, -0.65]]), true).fill(c2).stroke(INK, s * 0.05); d.disc(...T([m * 0.8, 0.58]), s * 0.17).fill(INK); d.disc(...T([m * 0.8, 0.58]), s * 0.09).fill(PALE); } d.path(p([[0, -0.6], [0, 0.5]])).stroke(INK, s * 0.14); }
/** Une bête de la cavalcade, pattes vers le centre du tour. */
function mount(d, x, y, s, a, c, kind) {
  const T = turnAt(x, y, s, a), p = (l) => l.map(T);
  for (const [u, k] of [[-0.62, -0.2], [-0.42, 0.12], [0.42, -0.14], [0.62, 0.22]]) d.path(p([[u, -0.2], [u + k * 0.6, -0.62], [u + k, -0.98]])).stroke(c, s * 0.17);
  d.curve(p([[-0.85, 0.15], [-0.4, 0.36], [0.4, 0.3], [0.85, 0.18], [0.7, -0.28], [0, -0.34], [-0.75, -0.3]]), true).fill(c).stroke(INK, s * 0.055);
  d.curve(p([[0.55, 0.2], [0.8, 0.72], [1.02, 0.84], [1.4, 0.6], [1.34, 0.46], [1.05, 0.48], [0.88, 0]]), true).fill(c).stroke(INK, s * 0.055);
  d.curve(p([[-0.82, 0.12], [-1.15, 0.02], [-1.2, -0.42]])).stroke(kind === 1 ? CREAM : INK, s * 0.11);
  if (kind === 1) d.path(p([[1.05, 0.84], [1.2, 1.5], [1.18, 0.8]]), true).fill(CREAM).stroke(INK, s * 0.04);
  if (kind === 2) for (const m of [0, 0.16]) { d.curve(p([[1 + m * 0.4, 0.84], [0.96 + m, 1.18], [1.2 + m, 1.44]])).stroke(BROWN, s * 0.07); d.curve(p([[0.98 + m, 1.12], [0.78 + m, 1.34]])).stroke(BROWN, s * 0.06); }
  if (kind === 0) d.curve(p([[0.62, 0.3], [0.74, 0.72], [0.98, 0.94]])).stroke(INK, s * 0.12);
  if (kind === 4) { d.curve(p([[1.22, 0.5], [1.42, 0.62], [1.4, 0.82]])).stroke(CREAM, s * 0.07); d.curve(p([[0.6, 0.3], [0.2, 0.42], [-0.6, 0.36]])).stroke(INK, s * 0.12); }
  d.curve(p([[-0.8, -0.05], [0, -0.14], [0.72, -0.06], [0.66, -0.26], [0, -0.32], [-0.72, -0.28]]), true).fill('rgba(30,16,8,.24)');
  d.curve(p([[0.72, 0.36], [0.88, 0.7], [1.08, 0.76], [0.94, 0.6]]), true).fill('rgba(255,248,226,.34)');
  d.curve(p([[-0.28, 0.36], [-0.22, 0.04], [0.24, 0.02], [0.28, 0.33]]), true).fill([ROSE, BLUE, GOLD, PINK, '#4f7f8c'][kind]).stroke(INK, s * 0.04);
  strawberry(d, ...T([0, 0.62]), s * 0.3, a);
  d.disc(...T([1.12, 0.66]), s * 0.05).fill(INK);
}
/** Bulle de verre : on voit la prairie au travers. */
function bubble(d, x, y, r, tint = 'rgba(190,226,236,.34)') {
  d.disc(x, y, r).fill(tint).stroke('rgba(40,70,84,.75)', r * 0.05);
  d.glow(x + r * 0.2, y - r * 0.35, r * 0.62, 'rgba(255,214,220,.4)');
  const q = (a, k) => [x + r * k * Math.cos(a), y + r * k * Math.sin(a)];
  d.curve([q(1.7, 0.86), q(2.2, 0.9), q(2.8, 0.84), q(2.3, 0.68)], true).fill('rgba(255,255,250,.8)');
  d.curve([q(-0.2, 0.9), q(-0.7, 0.92), q(-1.2, 0.88)]).stroke('rgba(255,255,250,.6)', r * 0.05);
}
/** Mûre géante, ou grappe : des grains luisants. */
function berries(d, x, y, r, c, light) {
  for (let j = 0; j < 5; j++) { const w = [2, 3, 4, 3, 2][j]; for (let i = 0; i < w; i++) { const u = x + (i - (w - 1) / 2) * r * 0.46, v = y + (j - 2.2) * r * 0.4; d.disc(u, v, r * 0.28).fill(c).stroke(INK, r * 0.045); d.disc(u - r * 0.08, v + r * 0.1, r * 0.07).fill(light); } }
  for (const a of [-0.9, -0.3, 0.3, 0.9]) d.curve([[x, y + r * 0.86], [x + r * 0.45 * Math.sin(a) - r * 0.08, y + r * 1.15], [x + r * 0.95 * Math.sin(a), y + r * (0.9 + 0.35 * Math.cos(a))], [x + r * 0.4 * Math.sin(a) + r * 0.08, y + r]], true).fill(MOSS).stroke(INK, r * 0.035);
}
function cherries(d, x, y, r) {
  d.curve([[x - r * 0.9, y + r * 0.6], [x - r * 0.4, y + r * 2], [x + r * 0.5, y + r * 2.9]]).stroke('#5d6a2c', r * 0.15); d.curve([[x + r * 1.05, y + r * 0.4], [x + r, y + r * 1.8], [x + r * 0.5, y + r * 2.9]]).stroke('#5d6a2c', r * 0.15);
  d.curve([[x + r * 0.5, y + r * 2.9], [x + r * 1.5, y + r * 3.2], [x + r * 2.4, y + r * 2.5], [x + r * 1.4, y + r * 2.4]], true).fill(MOSS).stroke(INK, r * 0.07);
  for (const [u, v] of [[-0.95, 0], [1.05, -0.2]]) { d.disc(x + u * r, y + v * r, r).fill('#b3202e').stroke(INK, r * 0.08); d.glow(x + (u + 0.15) * r, y + (v - 0.2) * r, r * 0.8, 'rgba(80,0,20,.55)'); d.oval(x + (u - 0.36) * r, y + (v + 0.4) * r, r * 0.24, r * 0.14, 0.7).fill('rgba(255,226,214,.85)'); }
}
/** Moule entrouverte et ses perles. */
function mussel(d, x, y, s, a) {
  const T = turnAt(x, y, s, a), p = (l) => l.map(T);
  d.curve(p([[-1.4, 0], [-0.4, 0.72], [0.8, 0.66], [1.35, 0.1], [0.6, 0.02], [-0.5, -0.02]]), true).fill('#31424f').stroke(INK, s * 0.06);
  d.curve(p([[-1.4, 0], [-0.5, -0.1], [0.6, -0.08], [1.35, 0.1], [0.75, -0.5], [-0.3, -0.52]]), true).fill('#c9cfd6').stroke(INK, s * 0.06);
  for (const k of [0.25, 0.42, 0.58]) d.curve(p([[-1.1, 0.08 + k * 0.2], [-0.2, k], [0.8, k * 0.92]])).stroke('rgba(160,190,205,.55)', s * 0.035);
  for (const [u, v] of [[-0.15, -0.2], [0.25, -0.24], [0.62, -0.18]]) { d.disc(...T([u, v]), s * 0.14).fill('#f6efe2').stroke(INK, s * 0.03); }
}
/** Folie de Bosch : bulbe, vasque, épines et flèche ; la nuit, elle brûle. */
function folly(d, x, y, s, c, c2, night) {
  const p = (l) => l.map(([u, v]) => [x + u * s, y + v * s]), sym = (l) => p([...l, ...[...l].reverse().map(([u, v]) => [-u, v])]);
  for (const m of [-1, 1]) { d.curve(p([[m * 0.26, 0.62], [m * 0.56, 0.72], [m * 0.64, 1.1], [m * 0.48, 0.84], [m * 0.24, 0.76]]), true).fill(c2).stroke(INK, s * 0.024); d.curve(p([[m * 0.12, 1.12], [m * 0.32, 1.2], [m * 0.36, 1.46], [m * 0.24, 1.28], [m * 0.1, 1.22]]), true).fill(c2).stroke(INK, s * 0.02); }
  d.curve(sym([[0.42, 0], [0.22, 0.12], [0.15, 0.34], [0.32, 0.5], [0.36, 0.7], [0.2, 0.88], [0.1, 1], [0.17, 1.16], [0.12, 1.3], [0.04, 1.42], [0.012, 1.95]]), true).fill(c).stroke(INK, s * 0.03);
  d.curve(p([[0.3, 0.02], [0.13, 0.14], [0.07, 0.36], [0.22, 0.52], [0.25, 0.7], [0.1, 0.9], [0.04, 1.1], [0.02, 1.6], [0.12, 1.28], [0.16, 1.14], [0.1, 1], [0.2, 0.88], [0.35, 0.7], [0.31, 0.5], [0.14, 0.34], [0.21, 0.12], [0.4, 0.01]]), true).fill('rgba(40,14,24,.28)');
  d.curve(p([[-0.34, 0.6], [0, 0.55], [0.34, 0.6]])).stroke(night ? '#8a3a1c' : GOLD, s * 0.045); d.curve(p([[-0.16, 1.16], [0, 1.13], [0.16, 1.16]])).stroke(night ? '#8a3a1c' : GOLD, s * 0.035);
  for (const [u, v, k] of [[-0.18, 0.7, 1], [0.02, 0.69, 1.15], [0.2, 0.7, 0.9], [0, 0.24, 1]]) { if (night) d.glow(x + u * s, y + v * s, s * 0.2, 'rgba(255,120,30,.7)'); d.oval(x + u * s, y + v * s, 0.045 * k * s, 0.075 * k * s).fill(night ? '#ffb648' : '#3a1c26').stroke(INK, s * 0.012); }
  d.disc(x, y + 1.97 * s, 0.045 * s).fill(night ? '#ff8a2c' : GOLD).stroke(INK, s * 0.015);
}
function flame(d, x, y, s) { d.glow(x, y + s * 0.6, s * 1.7, 'rgba(255,110,24,.55)'); for (const [k, c] of [[1, '#e2481a'], [0.66, '#ff9a2c'], [0.36, '#ffe08a']]) d.curve([[x - 0.42 * k * s, y + 0.1 * s], [x - 0.3 * k * s, y + 0.62 * k * s], [x - 0.02 * s, y + 1.4 * k * s], [x + 0.12 * k * s, y + 0.76 * k * s], [x + 0.4 * k * s, y + 0.5 * k * s], [x + 0.34 * k * s, y + 0.05 * s], [x, y - 0.06 * s]], true).fill(c); }
/** Poisson à pattes, botté, qui suit la cavalcade côté nuit. */
function walker(d, x, y, s, m, body, fin) {
  for (const u of [-0.3, 0.35]) { d.curve([[x + u * s, y - 0.3 * s], [x + (u + 0.1 * m) * s, y - 0.65 * s], [x + (u - 0.05 * m) * s, y - 0.95 * s]]).stroke('#c98a72', s * 0.15); d.oval(x + (u + 0.08 * m) * s, y - 1 * s, s * 0.2, s * 0.09).fill(INK); }
  fish(d, x, y, s * 0.82, m > 0 ? 0.12 : Math.PI - 0.12, body, fin);
}
/** Le grand pré : de l'aube bleue de l'Éden, à gauche, à la nuit en feu, à droite. Le médaillon en est l'étang ; la cavalcade l'encercle. */
function garden(d) {
  const { g } = d, [cx, cy] = C, ring = (a, r) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  const q = g.createLinearGradient(X(-0.26), 0, X(0.26), 0); for (const [t, c] of [[0, '#a8d2c6'], [0.16, '#b4d09a'], [0.38, '#c6d488'], [0.58, '#d2c97c'], [0.72, '#c08a5c'], [0.84, '#74404a'], [1, '#33202c']]) q.addColorStop(t, c);
  g.fillStyle = q; g.fillRect(0, 0, LANE.wall + 0.002, 0.62);
  g.save(); d.path([[0, 0], [LANE.wall, 0], [LANE.wall, 0.618], [0, 0.618]], true); g.clip();
  // Collines emboîtées, crête claire.
  for (const [y, a, w, f, c, e] of [[0.565, 0.012, 13, 0.4, 'rgba(120,160,96,.3)', 'rgba(244,246,208,.5)'], [0.49, 0.016, 11, 1.7, 'rgba(96,140,84,.28)', 'rgba(244,246,208,.45)'], [0.36, 0.02, 12, 3.1, 'rgba(110,150,80,.28)', 'rgba(250,246,200,.42)'], [0.235, 0.014, 14, 0.9, 'rgba(104,148,80,.2)', 'rgba(250,246,200,.4)'], [0.14, 0.01, 16, 2.2, 'rgba(96,140,76,.16)', 'rgba(250,246,200,.35)']]) {
    const l = Array.from({ length: 40 }, (_, i) => [-0.01 + i * 0.0145, y + a * Math.sin(i * 0.0145 * w + f)]); d.path([...l, [0.6, -0.02], [-0.02, -0.02]], true).fill(c); d.path(l).stroke(e, 0.0014);
  }
  // Rivière de l'Éden, à gauche, qui rejoint l'étang.
  const river = [[-0.01, 0.6], [0.05, 0.575], [0.085, 0.53], [0.075, 0.47], [0.1, 0.42], [0.14, 0.4]], w = [0.03, 0.026, 0.024, 0.026, 0.03, 0.04];
  const bank = (k) => [...river.map(([x, y], i) => [x - k * w[i] * 0.5, y - k * w[i] * 0.6]), ...river.map(([x, y], i) => [x + k * w[i] * 0.5, y + k * w[i] * 0.6]).reverse()];
  d.curve(bank(1.12), true).fill('#eef0d0'); d.curve(bank(1), true).fill('#6fb0c4').stroke('#33606e', 0.0011);
  for (let i = 0; i < 4; i++) d.curve(river.map(([x, y], j) => [x + (i - 1.5) * w[j] * 0.2, y + (i - 1.5) * w[j] * 0.24])).stroke('rgba(240,252,252,.6)', 0.0008);
  // À droite : braises, terre fendue, fumée.
  for (const [x, y, r, c] of [[0.235, 0.47, 0.13, 'rgba(240,92,28,.5)'], [0.24, 0.3, 0.12, 'rgba(220,70,30,.42)'], [0.2, 0.15, 0.1, 'rgba(230,96,30,.36)'], [0.215, 0.59, 0.09, 'rgba(255,130,40,.4)']]) d.glow(X(x), y, r, c);
  for (let i = 0; i < 26; i++) { let x = X(0.15 + 0.1 * d.rnd()), y = 0.1 + 0.5 * d.rnd(); const l = [[x, y]]; for (let k = 0; k < 5; k++) { x += 0.018 * (d.rnd() - 0.5); y -= 0.009 * d.rnd(); l.push([x, y]); } d.path(l).stroke('rgba(255,96,24,.32)', 0.0026); d.path(l).stroke('#ffb45c', 0.0007); }
  for (let i = 0; i < 110; i++) { const u = 0.12 + 0.13 * Math.sqrt(d.rnd()); d.disc(X(u), 0.09 + 0.52 * d.rnd(), 0.0004 + 0.0009 * d.rnd()).fill(i % 3 ? '#ff8a30' : '#ffe09a'); }
  g.save(); d.path([[0, 0], [X(0.115), 0], [X(0.115), 0.62], [0, 0.62]], true); g.clip(); scatter(d, 0, 0.09, X(0.12), 0.612, 230, 11); g.restore();
  // La nuit gagne par la droite.
  const n = g.createLinearGradient(X(0.07), 0, X(0.25), 0); n.addColorStop(0, 'rgba(38,16,34,0)'); n.addColorStop(0.55, 'rgba(38,16,34,.42)'); n.addColorStop(1, 'rgba(22,10,24,.72)'); g.fillStyle = n; g.fillRect(X(0.07), 0, 0.3, 0.62);
  for (const [x, y, r] of [[0.238, 0.44, 0.085], [0.23, 0.15, 0.085], [0.242, 0.58, 0.07]]) d.glow(X(x), y, r, 'rgba(255,104,28,.55)');
  // La piste, foulée par les bêtes.
  d.disc(cx, cy, 0.184).fill('rgba(236,214,150,.5)').stroke('rgba(90,70,30,.55)', 0.0012); d.disc(cx, cy, 0.1815).stroke('rgba(255,248,214,.7)', 0.0009);
  for (let i = 0; i < 150; i++) { const [x, y] = ring(i * 2.39996, 0.14 + 0.04 * d.rnd()); d.oval(x, y, 0.0016, 0.0007, i).fill('rgba(110,82,40,.32)'); }
  // Folies : roses et bleues dans l'Éden, en feu dans la nuit.
  folly(d, X(-0.2175), 0.372, 0.036, '#e39aa4', '#8fbccb'); folly(d, X(0.2175), 0.372, 0.036, '#3c2026', '#5a2a24', true);
  flame(d, X(0.238), 0.376, 0.012); flame(d, X(0.199), 0.374, 0.0095); flame(d, X(0.24), 0.462, 0.011); flame(d, X(0.243), 0.575, 0.012);
  // La cavalcade : au fond elle file à gauche, devant elle file à droite.
  const coats = ['#efe2c8', '#c8925e', '#8f5a3a', '#e0d8ca', '#b8485a', '#6f8fa0', '#caa04a'];
  const herd = [[159, 1, 0.0182], [180, 4, 0.0182], [201, 2, 0.0182], [17, 0, 0.0172], [-3, 1, 0.0178], [-23, 4, 0.0182]];
  herd.forEach(([t, kind, s], i) => { const [x, y] = ring(t * 0.017453, 0.1615); d.oval(x, y - s * 1.02, s * 1.05, s * 0.16).fill('rgba(40,30,10,.35)'); mount(d, x, y, s, 0, i > 2 ? ['#a8685a', '#e8dcc8', '#6a4650'][i - 3] : coats[i], kind); });
  // Oiseaux géants, fruits démesurés, bulles.
  bird(d, X(-0.125), 0.527, 0.0185, -0.12, '#e08a3c', '#4f8098'); bird(d, X(0.122), 0.527, 0.0175, 3.02, '#5f86a0', '#c2485a');
  bubble(d, X(-0.166), 0.527, 0.0125); bubble(d, X(0.226), 0.532, 0.0085, 'rgba(255,170,120,.3)'); bubble(d, X(-0.235), 0.385, 0.011);
  strawberry(d, X(-0.137), 0.292, 0.021, 0.3); cherries(d, X(0.13), 0.28, 0.0125);
  // Premier plan : chardonneret, moule, mûre, poissons bottés.
  bird(d, X(-0.176), 0.17, 0.027, 0.16, '#e6c48c', '#b8303c'); cherries(d, X(-0.232), 0.145, 0.0105); berries(d, X(-0.127), 0.128, 0.0165, '#5a2a5e', 'rgba(255,230,250,.85)'); bubble(d, X(-0.215), 0.225, 0.012);
  walker(d, X(0.17), 0.178, 0.0265, -1, '#7fa8b4', '#e0803a'); flame(d, X(0.232), 0.13, 0.019); berries(d, X(0.127), 0.128, 0.0165, '#a82a34', 'rgba(255,224,200,.85)'); bubble(d, X(0.212), 0.226, 0.0115, 'rgba(255,150,90,.32)');
  mussel(d, X(-0.093), 0.262, 0.0175, 0.5); mussel(d, X(0.093), 0.262, 0.0175, 2.64);
  strawberry(d, X(-0.046), 0.148, 0.0135, 0.5); strawberry(d, X(0.046), 0.148, 0.0135, -0.5);
  // Tout devant, entre les batteurs et le tablier.
  bird(d, X(-0.078), 0.107, 0.0125, 0.1, '#8fb4bc', '#e0803a'); bird(d, X(0.078), 0.107, 0.0125, 3.04, '#d9a08c', '#4a3040');
  butterfly(d, X(-0.186), 0.118, 0.0135, 0.5, '#f0dcb0', PINK); bubble(d, X(-0.112), 0.172, 0.0075); bubble(d, X(-0.097), 0.187, 0.0048);
  walker(d, X(0.19), 0.125, 0.0155, -1, '#b0584a', '#e8b04a'); flame(d, X(0.142), 0.205, 0.0095); flame(d, X(0.206), 0.17, 0.0115); bubble(d, X(0.112), 0.172, 0.0075, 'rgba(255,170,120,.34)'); bubble(d, X(0.098), 0.187, 0.0048, 'rgba(255,170,120,.34)');
  g.restore();
}
/** Le monde au troisième jour, en grisaille, dans sa boule de verre. */
export function globe(d) {
  const { x, y } = GLOBE, R = 0.056, { g } = d;
  d.rings(x, y, [[0.0582, GOLD], [0.0568, INK], [R, '#22303a']]);
  g.save(); d.disc(x, y, R); g.clip();
  const s = g.createLinearGradient(0, y - R, 0, y + R); for (const [t, c] of [[0, '#18242c'], [0.42, '#3e5862'], [0.56, '#8aa0a0'], [1, '#44606c']]) s.addColorStop(t, c); g.fillStyle = s; g.fillRect(x - R, y - R, 2 * R, 2 * R);
  for (let i = 0; i < 9; i++) d.oval(x + 0.05 * Math.sin(i * 2.1), y + 0.026 + 0.0032 * i, 0.021, 0.0042).fill(`rgba(222,226,214,${0.1 + 0.05 * (i % 3)})`);
  for (let i = 0; i < 26; i++) d.path([[x - 0.05 + i * 0.004, y + 0.042 - 0.002 * (i % 4)], [x - 0.053 + i * 0.004, y + 0.017]]).stroke('rgba(214,224,218,.2)', 0.0005);
  d.oval(x, y - 0.009, 0.0525, 0.018).fill('#6d8286').stroke('#1a262c', 0.0009);
  d.curve([[x - 0.044, y - 0.007], [x - 0.02, y + 0.0035], [x + 0.012, y + 0.004], [x + 0.042, y - 0.004], [x + 0.03, y - 0.017], [x - 0.004, y - 0.0215], [x - 0.034, y - 0.0165]], true).fill('#a6aa92').stroke('#1a262c', 0.0008);
  for (const [u, v, k, h] of [[-0.03, -0.001, 1, 0.014], [-0.017, 0.002, 0.8, 0.018], [0.004, 0.003, 1.2, 0.024], [0.022, 0.001, 0.9, 0.016], [0.034, -0.003, 0.8, 0.012]]) { d.curve([[x + u - 0.005 * k, y + v], [x + u - 0.0035 * k, y + v + h * 0.6], [x + u, y + v + h], [x + u + 0.0035 * k, y + v + h * 0.55], [x + u + 0.0055 * k, y + v]], true).fill('#8f9a8c').stroke('#1f2c30', 0.0007); d.disc(x + u, y + v + h + 0.0012, 0.0016 * k).fill('#c8ccb8').stroke('#1f2c30', 0.0005); }
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.034 * Math.sqrt(i / 26); const u = x + r * 1.1 * Math.cos(a), v = y - 0.0095 + r * 0.24 * Math.sin(a); d.disc(u, v + 0.0025, 0.0021).fill('#5f7466'); d.path([[u, v], [u, v + 0.002]]).stroke('#26343a', 0.0005); }
  d.curve([[x - 0.038, y - 0.015], [x - 0.016, y - 0.006], [x + 0.004, y - 0.013], [x + 0.028, y - 0.0075]]).stroke('#d2d8c8', 0.0013);
  const shade = g.createRadialGradient(x - 0.015, y + 0.018, 0.01, x, y, R); shade.addColorStop(0, 'rgba(255,255,240,.12)'); shade.addColorStop(0.7, 'rgba(0,0,0,0)'); shade.addColorStop(1, 'rgba(6,14,20,.75)'); g.fillStyle = shade; g.fillRect(x - R, y - R, 2 * R, 2 * R);
  d.curve([[x - 0.043, y + 0.014], [x - 0.032, y + 0.036], [x - 0.011, y + 0.0475], [x - 0.0275, y + 0.034]], true).fill('rgba(240,250,246,.62)');
  d.curve([[x + 0.028, y - 0.043], [x + 0.043, y - 0.026], [x + 0.036, y - 0.037]], true).fill('rgba(230,244,246,.35)');
  g.restore();
}

export function art() {
  const d = new Draw({ ink: INK, cream: CREAM, line: GOLD, lane: '#33472a', font: FONT, seed: 5 }), { g } = d;
  d.sky([[0, '#93a862'], [1, '#93a862']]);
  garden(d);

  // ── Les trois panneaux
  const split = [X(-0.0955), X(0.0665)], clip = (x0, x1, fn) => { g.save(); d.path([[x0, 0.618], [x1, 0.618], [x1, 1.3], [x0, 1.3]], true); g.clip(); fn(); g.restore(); };
  const wash = (stops) => { const q = g.createLinearGradient(0, 0.618, 0, 1.22); for (const [t, c] of stops) q.addColorStop(t, c); g.fillStyle = q; g.fillRect(-0.1, 0.6, 1, 0.8); };
  clip(-0.05, split[0], () => {
    wash([[0, '#5f7f4a'], [0.22, '#7fa05e'], [0.5, '#9dbb84'], [0.72, '#a9cbc4'], [1, '#7fb0c8']]);
    // La mare noire d'où sortent les bêtes, puis la rivière.
    d.curve([[-0.02, 0.62], [0.1, 0.64], [0.13, 0.675], [0.07, 0.705], [-0.02, 0.7]], true).fill('#1f3f4a').stroke(INK, 0.0016);
    for (let i = 0; i < 9; i++) d.path([[0.01 + 0.012 * (i % 3), 0.645 + i * 0.006], [0.05 + 0.02 * (i % 2), 0.646 + i * 0.006]]).stroke('rgba(190,225,230,.4)', 0.0007);
    d.curve([[-0.02, 0.83], [0.09, 0.82], [0.2, 0.86], [0.2, 0.935], [0.09, 0.95], [-0.02, 0.93]], true).fill('#8fc0cc').stroke('#3f6a78', 0.0016);
    for (let i = 0; i < 26; i++) d.path(Array.from({ length: 12 }, (_, j) => [0.0 + j * 0.016 + 0.006 * (i % 2), 0.832 + i * 0.0042 + 0.0009 * Math.sin(j * 1.3 + i)])).stroke(`rgba(240,250,250,${0.2 + 0.2 * (i % 3) / 2})`, 0.0006);
    for (const [x, y, s, a] of [[0.075, 0.9, 0.0125, 0.1], [0.14, 0.872, 0.0105, 0.4]]) bird(d, x, y, s, a, CREAM, '#dfe6e2');
    for (const [x, y, s] of [[0.03, 0.755, 0.9], [0.165, 0.765, 1], [0.02, 1.02, 1.1]]) { d.path([[x, y], [x, y + 0.03 * s]]).stroke(BROWN, 0.004 * s); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.0145 * s * Math.sqrt(i / 16); d.disc(x + r * Math.cos(a), y + 0.036 * s + r * Math.sin(a), 0.0055 * s).fill(i % 2 ? '#4a6a38' : '#5f8246'); } for (let i = 0; i < 7; i++) d.disc(x + 0.012 * s * Math.cos(i * 1.9), y + (0.036 + 0.01 * Math.sin(i * 2.7)) * s, 0.0022 * s).fill('#e0803a'); }
    for (const [x, y, s, r, a, c, m] of [[0.045, 0.725, 0.011, 0, 0, '#d8c49a', 2], [0.115, 0.735, 0.011, 0, 0, CREAM, 1]]) mount(d, x, y, s, r + a, c, m);
    for (let i = 0; i < 22; i++) { const t = i / 21, x = 0.03 + 0.15 * t + 0.008 * Math.sin(i * 1.7), y = 1.09 + 0.075 * Math.sin(t * 5.4); d.curve([[x - 0.005, y + 0.0026], [x - 0.0012, y], [x + 0.0012, y], [x + 0.005, y + 0.0026]]).stroke(INK, 0.0011); }
    scatter(d, 0, 0.62, 0.2, 0.82, 60, 3);
  });
  clip(split[0], split[1], () => { wash([[0, '#8ea250'], [0.45, '#b2ba68'], [0.8, '#c4cb8a'], [1, '#a9c6b8']]); scatter(d, 0.17, 0.62, 0.36, 0.88, 110, 21); });
  clip(split[1], LANE.wall + 0.002, () => {
    wash([[0, '#2a1712'], [0.25, '#3a1a12'], [0.45, SOOT], [0.7, '#0e0a0c'], [1, '#2a0f0a']]);
    d.glow(X(0.13), 1.09, 0.11, 'rgba(240,96,24,.7)').glow(X(0.2), 1.02, 0.09, 'rgba(255,140,40,.5)').glow(X(0.105), 0.765, 0.07, 'rgba(240,90,30,.5)');
    // Lac gelé, fissures de braise.
    d.curve([[X(0.07), 0.64], [X(0.15), 0.63], [X(0.24), 0.66], [X(0.24), 0.74], [X(0.16), 0.76], [X(0.07), 0.73]], true).fill('#2f3a40').stroke('#0b0707', 0.0014);
    for (let i = 0; i < 15; i++) { let x = X(0.07 + 0.165 * d.rnd()), y = 0.63 + 0.5 * d.rnd(); const l = [[x, y]]; for (let k = 0; k < 5; k++) { x += 0.016 * (d.rnd() - 0.5); y += 0.011 * d.rnd(); l.push([x, y]); } d.path(l).stroke('rgba(255,110,30,.35)', 0.0026); d.path(l).stroke('#ffb060', 0.0008); }
    for (let i = 0; i < 12; i++) { const x = X(0.075 + i * 0.0135), h = 0.03 + 0.028 * ((i * 7) % 5) / 5, y = 1.0 + 0.006 * (i % 3); d.path([[x - 0.0055, y], [x + 0.0055, y], [x + 0.0055, y + h], [x + 0.002, y + h - 0.005], [x - 0.0018, y + h + 0.004], [x - 0.0055, y + h - 0.003]], true).fill('#070405'); for (let k = 0; k < 3; k++) d.path([[x - 0.0016, y + 0.007 + k * 0.012], [x + 0.0016, y + 0.007 + k * 0.012], [x + 0.0016, y + 0.0115 + k * 0.012], [x - 0.0016, y + 0.0115 + k * 0.012]], true).fill(k % 2 ? '#ff7a20' : '#ffc060'); }
    for (let i = 0; i < 60; i++) d.disc(X(0.07 + 0.16 * d.rnd()), 0.64 + 0.52 * d.rnd(), 0.0004 + 0.0008 * d.rnd()).fill(i % 3 ? '#ff8a30' : '#ffd070');
    // Luth, partition et dés, tombés là.
    const q = X(0.19); d.oval(q, 0.905, 0.0125, 0.0165, 0.4).fill('#a8743a').stroke(INK, 0.001); d.path([[q - 0.006, 0.919], [q - 0.017, 0.945]]).stroke('#5a3418', 0.0044); d.disc(q - 0.0005, 0.9075, 0.0038).fill(INK); for (const u of [-0.0012, 0, 0.0012]) d.path([[q + 0.004 + u, 0.893 + u], [q - 0.0165 + u, 0.944 + u]]).stroke(CREAM, 0.0003);
  });
  // Filets d'or entre les panneaux.
  for (const x of split) { d.path([[x, 0.618], [x, 1.2]]).stroke(INK, 0.0052); d.path([[x, 0.618], [x, 1.2]]).stroke(GOLD, 0.0024); }
  d.path([[0, 0.6185], [LANE.wall, 0.6185]]).stroke(INK, 0.0042); d.path([[0, 0.6185], [LANE.wall, 0.6185]]).stroke(GOLD, 0.0018);

  // L'étang : un disque d'eau rose et bleue, bordé d'œufs ; autour, la cavalcade.
  const { x: px, y: py } = POND, pt = (a, r) => [px + r * Math.cos(a), py + r * Math.sin(a)];
  d.disc(px, py, 0.092).fill('#a8b560').stroke(INK, 0.0022); d.disc(px, py, 0.0905).stroke(GOLD, 0.0011);
  for (let i = 0; i < 11; i++) { const a = (i / 11) * 6.2832; mount(d, ...pt(a, 0.0735), 0.0125, a - 1.5708, ['#c89a68', CREAM, '#8a5a3a', '#d8d2c4', '#a8444a'][i % 5], i % 3); }
  d.rings(px, py, [[0.0545, INK], [0.053, '#d9c08a'], [0.0505, INK], [0.0495, '#5f9cae'], [0.036, '#7fb8c2'], [0.024, '#c98a96']]);
  for (let i = 0; i < 5; i++) { const l = []; for (let j = 0; j < 40; j++) { const u = j / 39; l.push(pt(i * 1.2566 + u * 2.6, 0.017 + 0.031 * u)); } d.path(l).stroke('rgba(244,250,246,.62)', 0.0011); }
  for (let i = 0; i < 26; i++) d.oval(...pt((i / 26) * 6.2832, 0.0518), 0.0017, 0.0012, (i / 26) * 6.2832).fill(i % 2 ? CREAM : PINK);

  // L'allée de l'homme-arbre : dalles roses, de plus en plus fendues.
  const lane = [[EGG.x - 0.0405, 0.64], [EGG.x + 0.0405, 0.64], [EGG.x + 0.0405, 0.853], [EGG.x - 0.0405, 0.853]];
  d.path(lane, true).fill('#d8b8a4').stroke(INK, 0.002);
  for (let j = 0; j < 9; j++) for (let i = 0; i < 4; i++) { const w = 0.0203, x = lane[0][0] + i * w, y = 0.64 + j * 0.0237; d.path([[x + 0.0008, y + 0.0008], [x + w - 0.0008, y + 0.0008], [x + w - 0.0008, y + 0.0229], [x + 0.0008, y + 0.0229]], true).fill((i + j) % 2 ? '#c98e88' : '#e4cdb4'); }
  for (let i = 0; i < 6; i++) { let x = lane[0][0] + 0.081 * d.rnd(), y = 0.72 + 0.1 * d.rnd(); const l = [[x, y]]; for (let k = 0; k < 6; k++) { x += 0.012 * (d.rnd() - 0.5); y += 0.009; l.push([x, y]); } d.path(l).stroke('#5a3630', 0.0008); }

  // ── Le tapis de mille fleurs
  d.rings(...C, [[0.1362, INK], [0.1345, GOLD], [0.1325, INK], [0.1312, '#e9d6b0'], [0.1135, INK], [0.1122, '#3a5568'], [0.0852, INK], [0.084, '#e9d6b0'], [0.0672, INK], [0.066, GOLD], [0.0645, INK]]);
  const at = (a, r) => [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)];
  // Frise : fruits et oiseaux alternés ; dedans, un rinceau.
  // En haut de la frise, le nom des missions suit l'arc, un point entre deux.
  ['ÉDEN', 'CAVALCADE', 'FRUITS', 'MUSIQUE', 'LA NEF', 'TRIPTYQUE'].forEach((q, i) => { const a = (152 - 24.8 * i) * 0.017453; d.text(q, ...at(a, 0.1222), 0.0043, INK, { spacing: 0.0002, bend: 4.09, turn: a - 1.5708, edge: 0 }); if (i < 5) d.disc(...at(a - 0.2164, 0.1222), 0.0013).fill('#b8485a').stroke(INK, 0.0004); });
  for (let i = 0; i < 11; i++) { const a = (188 + 16.4 * i) * 0.017453; mount(d, ...at(a, 0.1232), 0.0072, a + 1.5708, ['#b8743c', '#8a5a3a', '#a8444a', '#5f7f94'][i % 4], [0, 4, 1, 2][i % 4]); }
  for (let i = 0; i < 48; i++) { const a = (i / 48) * 6.2832; d.oval(...at(a, 0.0757 + 0.0035 * (i % 2 ? 1 : -1)), 0.0042, 0.0017, a + (i % 2 ? 0.6 : -0.6)).fill(i % 3 ? MOSS : ROSE); }
  d.disc(...C, 0.0757).stroke(DEEP, 0.0009);
  for (let i = 0; i < 40; i++) d.disc(...at((i / 40) * 6.2832, 0.1095), 0.0009).fill(PALE);
  globe(d);

  varnish(d);
  d.bottom();
  for (const m of [(x) => x, mirror]) d.chevrons(m(0.034), 0.68, 0.872, 5, m(0) ? '#ffb060' : '#e8f4f6');
  BUMPERS.forEach((b, i) => d.bumper(b, 0.0235, ['#5a1a1e', '#2a1638', '#7a3f12'][i]));
  d.hole(EGG.x, EGG.y, EGG.r, '#3a2a1c');
  for (const q of BEASTS) d.curve([[0.029, q.y - 0.0105], [0.045, q.y - 0.0095], [0.0485, q.y], [0.045, q.y + 0.0095], [0.029, q.y + 0.0105]], true).fill('#b9d3d6').stroke(INK, 0.0012);
  d.banner('LE JARDIN DES DÉLICES', 0.245, 0.074, 0.0108, 2, { fill: '#33201a', edge: GOLD, size: 0.0076, spacing: 0.0004 });
  // Sur le pré clair, l'encre plutôt que le crème.
  for (const [n, q, dx, dy] of [['orbite-g', 'OISEAUX', 0.0185, -0.0175], ['eden', 'ÉDEN'], ['sente', 'ÉTANG'], ['cavalcade', 'CAVALCADE'], ['oeuf', 'L’ŒUF']]) { const l = INSERTS.find((z) => z.name === `fleche-${n}`); d.text(q, l.x + (dx ?? 0), l.y + (dy ?? -0.0185), 0.0045, INK, { spacing: 0.0004, ink: '#f4ecd0', edge: 22 }); }
  d.inserts(INSERTS, {
    'fleche-prince': ['ENFER'], 'fleche-harpe': ['HARPE'], 'fleche-orbite-d': ['POISSONS'], 'fleche-chouette': ['CHOUETTE', -0.004, -0.017],
    'bulle-2': ['BULLES', 0, -0.0135], 'pousse-2': ['POUSSEZ', 0, -0.0135],
    cap: ['MISSION', 0, -0.0125], extra: ['BILLE EN PLUS', -0.0075, -0.0125], relance: ['RELANCE', 0, -0.018, 0.0052],
  });
  return d.grain().canvas;
}
void H; void W; void SKY; void GREEN; void EMBER; void AXIS;
