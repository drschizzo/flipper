// Illustration : le chantier vu à vol d'oiseau, peint par petites touches comme un panneau de chêne d'Anvers. Au milieu, la tour
// vue d'en haut et la chaussée qui y monte ; autour, les métiers : charrois, tailleurs, fours, port, et le roi venu voir.
import { AXIS, H, W, X, mirror } from '../../kit/cabinet.js';
import { Draw, plasticsArt } from '../../view/draw.js';
import { DOCK, KILNS, PORTE, TOWER, WHEEL } from './plan.js';
import { C, INSERTS, road } from './look.js';

const INK = '#33200f', CREAM = '#f6ead0', ROSE = '#c98a68', BRICK = '#a8583c', SAND = '#dcc08c', GOLD = '#dba94a', SEA = '#86ada0', DEEP = '#4f8079', RED = '#9c3322', BLUE = '#3f6478', MOSS = '#7c8248', COATS = ['#9c3322', '#3f6478', '#e4d3a6', '#6c7340', '#c98a35', '#5a4030', '#efe6d0'];
export const FONT = '"Hoefler Text", "Goudy Old Style", Garamond, "Iowan Old Style", Georgia, serif';
const noise = (x, y) => 0.5 + 0.25 * Math.sin(x * 43 + 3 * Math.sin(y * 31)) + 0.25 * Math.sin(y * 57 + 2.4 * Math.sin(x * 37 + 1.7));
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
const inside = (d, trace, draw) => { d.g.save(); trace(); d.g.clip(); draw(); d.g.restore(); };

// ── La carte des terres et des eaux
const dist = (x, y, pts) => { let m = 9; for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], ux = b[0] - a[0], uy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ux + (y - a[1]) * uy) / (ux * ux + uy * uy))); m = Math.min(m, Math.hypot(x - a[0] - t * ux, y - a[1] - t * uy)); } return m; };
const RIVER = [[0.17, 0.7], [0.19, 0.65], [0.222, 0.61], [0.243, 0.56], [0.25, 0.5], [0.262, 0.44], [0.285, 0.4]].map(([u, y]) => [X(u), y]);
/** Eau : > 0 dedans (m, à peu près). */
export function water(x, y) {
  const u = x - AXIS, sea = Math.min(y - (1.02 - 0.4 * Math.max(0, u + 0.02) + 0.012 * Math.sin(u * 40)), u + 0.11 + 0.02 * Math.sin(y * 30));
  const dock = Math.min(u - 0.101, y - 0.735, 0.2 - u > 0 ? 9 : 0.92 - y > 0 ? -1 : 9), run = 0.0135 + 0.003 * Math.sin(y * 60) - dist(x, y, RIVER);
  return Math.max(sea, dock, run);
}
/** Routes : du sceau à chaque tir. */
const ROADS = [[[0, 0.415], [-0.1, 0.5], [-0.19, 0.545], [-0.23, 0.63], [-0.232, 0.98]], [[-0.09, 0.49], [-0.137, 0.56], [-0.145, 0.66]], [[-0.04, 0.5], [-0.07, 0.58], [-0.055, 0.8]], [[0, 0.5], [-0.002, 0.6], [0.005, 0.73]], [[0.03, 0.5], [0.056, 0.58], [0.045, 0.66]], [[0.06, 0.5], [0.122, 0.565], [0.145, 0.7]], [[0.08, 0.49], [0.185, 0.545], [0.232, 0.64], [0.236, 0.8]], [[-0.05, 0.34], [-0.13, 0.4], [-0.27, 0.42]], [[0.05, 0.34], [0.1, 0.27], [0, 0.2], [0, 0]]].map((r) => r.map(([u, y]) => [X(u), y]));
const way = (x, y) => { let m = 9; for (const r of ROADS) m = Math.min(m, dist(x, y, r)); return m; };
const SEEDS = Array.from({ length: 60 }, (_, i) => { const a = Math.sin(i * 12.9898) * 43758.5453, b = Math.sin(i * 78.233) * 12543.123; return [(a - Math.floor(a)) * W, (b - Math.floor(b)) * 0.72, i]; });
const FIELD = ['#d2b066', '#a9a258', '#c79a4e', '#8d9150', '#ddc27e', '#b98a4c'].map(hex), sandy = hex('#e2c998'), pale = hex('#eadbb6'), earth = hex('#c9a468'), sea = hex('#93b8aa'), deep = hex('#5c8f88'), town = hex('#cda981');
/** Couleur d'une touche : la terre, l'eau, la route. Rend aussi l'angle du pinceau. */
function hue(x, y) {
  const w = water(x, y);
  if (w > 0) return [mix(sea, deep, 0.15 + w * 7 + 0.45 * (noise(x * 2, y * 5) - 0.5)), 0.05, 1];
  const r = way(x, y), k = (0.013 - r) / 0.006;
  let near = null, m = 9; for (const s of SEEDS) { const q = Math.hypot(x - s[0], (y - s[1]) * 1.35); if (q < m) (m = q), (near = s); }
  let c = mix(FIELD[near[2] % 6], earth, 0.25 + 0.5 * (noise(x * 1.3, y) - 0.4)), a = near[2] * 1.7;
  const yard = Math.min(1, Math.max(0, (y - 0.6) / 0.08)); // le chantier : terre battue, poussière de pierre
  c = mix(c, pale, yard * (0.62 + 0.3 * noise(x * 2.2, y * 2.1))); if (yard > 0.5) a = 0.4 * noise(x, y);
  if (y > 0.97 && x < X(-0.06)) c = mix(c, town, 0.6);
  if (k > 0) (c = mix(c, sandy, Math.min(1, k) * 0.85)), (a = 1.4);
  if (w > -0.006) c = mix(c, pale, 0.8);
  return [c, a, 0];
}

// ── Petites figures
/** Un personnage, haut de `h`, les pieds en (x, y). pose : 0 marche, 1 bras levé, 2 courbé, 3 porte un bloc, 4 à genoux. */
function person(d, x, y, h, { coat = COATS[0], pose = 0, s = 1, hat = 0 } = {}) {
  const { g } = d;
  g.save(); g.translate(x, y); g.scale(h * s, h);
  d.oval(0.06, 0, 0.3, 0.07).fill('rgba(40,24,8,.35)');
  const low = pose === 4 ? -0.18 : 0, lean = pose === 2 ? 0.26 : 0;
  if (pose === 4) d.path([[-0.28, 0.06], [0.05, 0.05], [0.03, 0.36]]).stroke(INK, 0.17);
  else { d.path([[-0.13, 0], [-0.04, 0.4]]).stroke(INK, 0.12); d.path([[0.15, 0], [0.04, 0.4]]).stroke(INK, 0.12); }
  d.curve([[-0.17, 0.34 + low], [-0.14 + lean, 0.74 + low], [0.13 + lean, 0.76 + low], [0.17, 0.34 + low]], true).fill(coat).stroke(INK, 0.05);
  const hand = { 0: [0.24, 0.42], 1: [0.4, 1.02], 2: [0.5, 0.38], 3: [0.22, 1.05], 4: [0.4, 0.62] }[pose];
  d.path([[0.06 + lean, 0.68 + low], [hand[0], hand[1] + low]]).stroke(INK, 0.13).stroke(coat, 0.08);
  if (pose === 3) d.path([[-0.22, 1.08], [0.32, 1.08], [0.32, 1.34], [-0.22, 1.34]], true).fill('#efe0bc').stroke(INK, 0.05);
  if (pose === 1) d.path([[0.4, 0.9], [0.52, 1.18]]).stroke(INK, 0.06);
  d.disc(0.02 + lean * 1.3, 0.9 + low, 0.125).fill('#e0ae86').stroke(INK, 0.045);
  if (hat) d.curve([[-0.14 + lean * 1.3, 0.94 + low], [0, 1.1 + low], [0.17 + lean * 1.3, 0.95 + low]], true).fill(hat === 1 ? '#efe6d0' : '#5a4030').stroke(INK, 0.04);
  g.restore();
}
/** Charrette et ses bœufs, qui tirent vers `s`. */
function cart(d, x, y, h, s = 1, load = 0) {
  const { g } = d; g.save(); g.translate(x, y); g.scale(h * s, h); d.oval(0.7, 0.02, 1.7, 0.12).fill('rgba(40,24,8,.32)');
  for (const o of [0, 0.62]) { d.curve([[1 + o, 0.5], [1.1 + o, 0.82], [1.55 + o, 0.8], [1.72 + o, 0.95], [1.86 + o, 0.72], [1.6 + o, 0.46]], true).fill(o ? '#b9794a' : '#e6d5b4').stroke(INK, 0.05); for (const a of [1.08, 1.22, 1.46, 1.58]) d.path([[a + o, 0.52], [a + o + 0.03, 0]]).stroke(INK, 0.075); d.path([[1.72 + o, 0.93], [1.78 + o, 1.1], [1.9 + o, 1.08]]).stroke(INK, 0.045); }
  d.path([[-0.7, 0.42], [0.55, 0.42], [1.1, 0.6]]).stroke(INK, 0.09); d.path([[-0.7, 0.42], [-0.78, 0.7], [0.62, 0.7], [0.5, 0.42]], true).fill('#8a5a30').stroke(INK, 0.05);
  if (load) for (const [a, b, w] of [[-0.62, 0.72, 0.5], [-0.08, 0.72, 0.58], [-0.38, 1.02, 0.52]]) d.path([[a, b], [a + w, b], [a + w, b + 0.28], [a, b + 0.28]], true).fill(load === 1 ? '#efe0bc' : ROSE).stroke(INK, 0.045);
  for (const a of [-0.42, 0.24]) { d.disc(a, 0.27, 0.26).fill('#a87440').stroke(INK, 0.06); d.disc(a, 0.27, 0.17).fill('#d8bf8e').stroke(INK, 0.03); for (let i = 0; i < 4; i++) { const q = (i * Math.PI) / 4 + 0.3; d.path([[a - 0.18 * Math.cos(q), 0.27 - 0.18 * Math.sin(q)], [a + 0.18 * Math.cos(q), 0.27 + 0.18 * Math.sin(q)]]).stroke(INK, 0.035); } }
  g.restore();
}
/** Nef flamande ; `s` : sens. */
function ship(d, x, y, h, s = 1) {
  const { g } = d; g.save(); g.translate(x, y); g.scale(h * s, h);
  for (let i = 0; i < 3; i++) d.path([[-0.75 + i * 0.12, -0.06 - i * 0.07], [0.85 - i * 0.16, -0.06 - i * 0.07]]).stroke('rgba(240,248,236,.6)', 0.028);
  d.curve([[-0.72, 0.42], [-0.62, 0.06], [-0.3, -0.03], [0.4, -0.03], [0.68, 0.1], [0.82, 0.34], [0.46, 0.22], [-0.36, 0.22]], true).fill('#7a4a2a').stroke(INK, 0.04); d.path([[-0.62, 0.14], [0.68, 0.16]]).stroke(GOLD, 0.03);
  d.path([[0.04, 0.2], [0.04, 1.42]]).stroke(INK, 0.045); d.path([[-0.48, 0.22], [-0.48, 0.92]]).stroke(INK, 0.035);
  d.curve([[-0.3, 1.2], [0.4, 1.24], [0.52, 0.8], [0.38, 0.44], [-0.22, 0.42], [-0.12, 0.8]], true).fill('#efe2c2').stroke(INK, 0.032); for (let i = 1; i < 4; i++) d.curve([[-0.24 + i * 0.16, 1.2], [-0.02 + i * 0.16, 0.8], [-0.16 + i * 0.16, 0.44]]).stroke('rgba(90,60,30,.5)', 0.018);
  d.curve([[-0.7, 0.86], [-0.3, 0.88], [-0.24, 0.6], [-0.64, 0.46]], true).fill('#d9b98a').stroke(INK, 0.028);
  d.path([[0.04, 1.42], [0.34, 1.35], [0.04, 1.28]], true).fill(RED).stroke(INK, 0.02);
  g.restore();
}
/** Maison à pignon à gradins. */
function house(d, x, y, h, c = ROSE, s = 1) {
  const { g } = d; g.save(); g.translate(x, y); g.scale(h * s, h);
  d.path([[0.3, 0], [0.98, 0.1], [0.98, 0.55], [0.3, 0.52]], true).fill('#a97a58').stroke(INK, 0.035); d.path([[0, 1], [0.7, 0.98], [1.04, 0.5], [0.34, 0.5]], true).fill('#7d4a38').stroke(INK, 0.035); for (let i = 1; i < 4; i++) d.path([[0.08 * i, 1 - 0.125 * i], [0.7 + 0.085 * i, 0.98 - 0.12 * i]]).stroke('rgba(40,20,10,.45)', 0.02);
  const p = [[-0.34, 0], [-0.34, 0.52]]; for (let i = 0; i < 4; i++) p.push([-0.34 + i * 0.085, 0.52 + i * 0.13], [-0.34 + (i + 1) * 0.085, 0.52 + i * 0.13]); p.push([0, 1.06]); for (let i = 3; i >= 0; i--) p.push([0.34 - (i + 1) * 0.085, 0.52 + i * 0.13], [0.34 - i * 0.085, 0.52 + i * 0.13]); p.push([0.34, 0]);
  d.path(p, true).fill(c).stroke(INK, 0.04); d.path([[-0.09, 0], [-0.09, 0.26], [0.09, 0.26], [0.09, 0]], true).fill(INK); for (const [a, b] of [[-0.2, 0.36], [0.2, 0.36], [0, 0.68]]) d.path([[a - 0.06, b], [a + 0.06, b], [a + 0.06, b + 0.13], [a - 0.06, b + 0.13]], true).fill('#4a3428');
  g.restore();
}
const tree = (d, x, y, r) => { d.oval(x + r * 0.35, y - r * 0.1, r * 1.05, r * 0.35).fill('rgba(40,30,8,.3)'); d.path([[x, y], [x, y + r]]).stroke(INK, r * 0.24); d.disc(x, y + r * 1.5, r).fill('#66703a').stroke(INK, r * 0.12); for (const [a, b, k, c] of [[-0.3, 0.25, 0.55, '#868c4a'], [-0.42, 0.42, 0.26, '#a9aa62'], [0.35, -0.2, 0.4, '#545e30']]) d.disc(x + a * r, y + (1.5 + b) * r, k * r).fill(c); };
const stone = (d, x, y, w, t = 0, c = '#efe2c0') => { const { g } = d; g.save(); g.translate(x, y); g.rotate(t); d.path([[-w * 0.4, -w * 0.3], [w * 0.75, -w * 0.45], [w * 0.75, -w * 0.05], [-w * 0.4, w * 0.1]], true).fill('rgba(40,24,8,.3)'); d.path([[-w / 2, -w * 0.3], [w / 2, -w * 0.3], [w / 2, w * 0.1], [-w / 2, w * 0.1]], true).fill('#c9ab7a').stroke(INK, w * 0.07); d.path([[-w / 2, w * 0.1], [w / 2, w * 0.1], [w * 0.62, w * 0.34], [-w * 0.36, w * 0.34]], true).fill(c).stroke(INK, w * 0.07); g.restore(); };

/** Le sceau : la tour vue d'en haut, terrasse par terrasse, avec sa rampe en spirale et son cœur inachevé. */
export function seal(d) {
  const [x, y] = C, R = 0.0515, { g } = d, P = (r, a) => [r * Math.cos(a), r * Math.sin(a)], TAU = Math.PI * 2;
  g.save(); d.disc(x, y, R); g.clip(); g.translate(x, y); g.scale(R, R);
  d.disc(0, 0, 1.02).fill('#b98f62');
  const tiers = [[1, '#d9a67c'], [0.83, '#cf9670'], [0.67, '#dcb083'], [0.51, '#c98a68'], [0.35, '#e0bb8c']];
  tiers.forEach(([r, c], n) => {
    d.disc(0.028, -0.034, r * 0.995).fill('rgba(50,26,10,.45)'); d.disc(0, 0, r).fill(c).stroke(INK, 0.013);
    const q = n < 4 ? tiers[n + 1][0] : 0.2, m = 44 - n * 7, w = r - q;
    // Voûtes de la terrasse : une arche par travée, à l'ombre d'un côté.
    for (let i = 0; i < m; i++) { const a = (i * TAU) / m, b = a + (TAU / m) * 0.62, e = 0.5 + 0.5 * Math.cos(a - 0.9 + Math.PI); d.path([P(r - w * 0.1, a), P(r - w * 0.42, a), P(r - w * 0.52, (a + b) / 2), P(r - w * 0.42, b), P(r - w * 0.1, b)], true).fill(`rgba(58,30,14,${0.45 + 0.4 * e})`); d.path([P(r, a - 0.02), P(q, a - 0.02)]).stroke('rgba(70,38,18,.6)', 0.008); }
    d.path(Array.from({ length: 73 }, (_, i) => P(q + w * 0.36, (i * TAU) / 72))).stroke('rgba(255,236,196,.75)', 0.018);
  });
  // La rampe : elle monte d'une terrasse à l'autre.
  const spiral = (o) => Array.from({ length: 220 }, (_, i) => { const t = i / 219; return P(0.985 - 0.72 * t + o, -1.35 + t * TAU * 2.6); });
  d.path(spiral(0)).stroke(INK, 0.092); d.path(spiral(0)).stroke('#f0dcb2', 0.066); d.path(spiral(0.024)).stroke('rgba(140,90,48,.7)', 0.01);
  for (let i = 0; i < 30; i++) { const t = i / 30, [a, b] = P(0.985 - 0.72 * t, -1.35 + t * TAU * 2.6); d.disc(a, b, 0.017).fill([RED, BLUE, INK, '#6c7340'][i % 4]).stroke(INK, 0.006); }
  // Le cœur ouvert : murs à nu, puits noir, grue.
  d.disc(0, 0, 0.21).fill('#5a3420').stroke(INK, 0.014); for (let i = 0; i < 12; i++) d.path([P(0.08, i * 0.5236), P(0.2, i * 0.5236)]).stroke('#d9a67c', 0.022); d.disc(0, 0, 0.085).fill('#1c0e07').stroke(GOLD, 0.014);
  const s = g.createRadialGradient(-0.35, 0.42, 0.1, 0, 0, 1.05); s.addColorStop(0, 'rgba(255,240,205,.34)'); s.addColorStop(0.55, 'rgba(255,230,190,0)'); s.addColorStop(1, 'rgba(40,18,6,.42)'); g.fillStyle = s; d.disc(0, 0, 1.02); g.fill();
  g.restore();
}

export const plastics = () => plasticsArt({ colors: ['#b8674a', '#ead6a8'], ink: INK, edge: '#dba94a', n: 28, motif: (d) => { for (const m of [(x) => x, mirror]) house(d, m(X(-0.234)), 0.283, 0.03, '#e2c79c', m(1) > 0.5 ? 1 : 1); } });

export function art() {
  const d = new Draw({ ink: INK, cream: CREAM, line: '#dba94a', lane: '#4f7f78', seed: 63, font: FONT }), { g } = d, [cx, cy] = C;
  g.fillStyle = '#cdae74'; g.fillRect(0, 0, W, H);
  // Touches : d'abord larges, puis fines ; chacune prend la couleur du lieu, un peu plus claire ou plus sombre.
  for (let y = 0; y < H; y += 0.003) for (let x = 0; x < W; x += 0.003) { g.fillStyle = `rgb(${hue(x + 0.0015, y + 0.0015)[0].map(Math.round).join()})`; g.fillRect(x, y, 0.0032, 0.0032); }
  g.lineCap = 'round';
  for (const [n, l, w, v] of [[9000, 0.017, 0.0085, 26], [26000, 0.008, 0.0026, 38], [30000, 0.0045, 0.001, 58]]) for (let i = 0; i < n; i++) {
    const x = d.rnd() * W, y = d.rnd() * H, [c, a, wet] = hue(x, y), k = (d.rnd() - 0.5) * v * (wet ? 0.7 : 1), t = a + (d.rnd() - 0.5) * (wet ? 0.25 : 0.7), q = l * (0.5 + d.rnd());
    g.strokeStyle = `rgb(${c.map((p) => Math.round(Math.max(0, Math.min(255, p + k)))).join()})`; g.lineWidth = w * (0.6 + 0.7 * d.rnd()); g.beginPath(); g.moveTo(x - (q / 2) * Math.cos(t), y - (q / 2) * Math.sin(t)); g.lineTo(x + (q / 2) * Math.cos(t), y + (q / 2) * Math.sin(t)); g.stroke();
  }
  // Vaguelettes, et l'écume des quais.
  for (let i = 0; i < 2600; i++) { const x = d.rnd() * W, y = 0.38 + d.rnd() * 0.84, k = water(x, y); if (k < 0.002) continue; const l = 0.003 + 0.005 * d.rnd(); d.curve([[x - l, y], [x - l * 0.4, y + 0.0011], [x + l * 0.3, y], [x + l, y + 0.0008]]).stroke(i % 3 ? 'rgba(226,240,226,.55)' : 'rgba(40,84,80,.55)', 0.0007); }
  // Berges : le contour de l'eau, à l'encre brune.
  const S = 0.0032; g.beginPath();
  for (let y = 0.38; y < H; y += S) for (let x = 0; x < W; x += S) { const a = water(x, y), b = water(x + S, y), c = water(x, y + S); if (a * b < 0) { const t = a / (a - b); g.moveTo(x + t * S, y - S * 0.6); g.lineTo(x + t * S, y + S * 0.6); } if (a * c < 0) { const t = a / (a - c); g.moveTo(x - S * 0.6, y + t * S); g.lineTo(x + S * 0.6, y + t * S); } }
  g.strokeStyle = 'rgba(70,44,20,.85)'; g.lineWidth = 0.0014; g.stroke();
  // Haies et sillons des champs du bas.
  for (let i = 0; i < 5200; i++) { const x = d.rnd() * W, y = d.rnd() * 0.6; if (water(x, y) > -0.004 || way(x, y) < 0.014) continue; let m = 9, m2 = 9, n = 0; for (const s of SEEDS) { const q = Math.hypot(x - s[0], (y - s[1]) * 1.35); if (q < m) (m2 = m), (m = q), (n = s[2]); else if (q < m2) m2 = q; } if (m2 - m < 0.0035) { d.disc(x, y, 0.0016 + 0.0016 * d.rnd()).fill(['#5f6a36', '#7c8248', '#4d5a30'][i % 3]); } else if (n % 2 && i % 2) { const a = n * 1.7; d.path([[x - 0.006 * Math.cos(a), y - 0.006 * Math.sin(a)], [x + 0.006 * Math.cos(a), y + 0.006 * Math.sin(a)]]).stroke('rgba(96,64,26,.4)', 0.0007); } }
  // Ombre de la tour sur le chantier.
  g.save(); g.translate(TOWER.x + 0.02, TOWER.y - 0.012); g.scale(1.25, 1); d.glow(0, 0, 0.1, 'rgba(50,26,8,.6)', 'rgba(50,26,8,0)'); g.restore();

  // ── La place : la chaussée qui s'élève autour du sceau, pavée, bordée de parapets
  d.glow(cx, cy, 0.17, 'rgba(255,236,190,.55)', 'rgba(255,236,190,0)');
  const band = (o, from = 176, to = 536) => Array.from({ length: 160 }, (_, i) => { const a = from + ((to - from) * i) / 159, [x, y] = road(a), q = (a * Math.PI) / 180; return [x + o * Math.cos(q), y + o * Math.sin(q)]; });
  const ring = (w, c) => d.path(band(0)).stroke(c, w);
  g.save(); g.translate(0.0028, -0.0034); ring(0.031, 'rgba(50,26,8,.42)'); g.restore();
  ring(0.0305, INK); ring(0.028, ROSE); ring(0.0232, '#ecd6a8');
  for (let i = 0; i < 118; i++) { const a = 177 + i * 3.04, [x, y] = road(a), q = (a * Math.PI) / 180, w = i % 2; d.path([[x - 0.0116 * Math.cos(q), y - 0.0116 * Math.sin(q)], [x + 0.0116 * Math.cos(q), y + 0.0116 * Math.sin(q)]]).stroke('rgba(120,80,40,.4)', 0.0006); for (const o of [-0.0129, 0.0129]) d.disc(x + o * Math.cos(q), y + o * Math.sin(q), 0.00105).fill(w ? CREAM : BRICK); }
  // Arcades du soutènement : la chaussée gagne en hauteur vers sa fin.
  for (let i = 0; i < 40; i++) { const a = 380 + i * 3.9, [x, y] = road(a), q = (a * Math.PI) / 180, h = 0.0022 + 0.004 * (i / 40), o = -0.0152; d.disc(x + (o - h * 0.2) * Math.cos(q), y + (o - h * 0.2) * Math.sin(q), h * 0.42).fill('rgba(60,32,14,.8)'); }
  d.rings(cx, cy, [[0.0585, INK], [0.0572, GOLD], [0.0548, INK]]);
  for (let i = 0; i < 48; i++) { const a = (i * Math.PI) / 24; d.path([[cx + 0.0551 * Math.cos(a), cy + 0.0551 * Math.sin(a)], [cx + 0.0569 * Math.cos(a), cy + 0.0569 * Math.sin(a)]]).stroke(INK, 0.0007); }
  seal(d);

  // ── Les gens
  // Le roi Nemrod et sa suite, à gauche ; les tailleurs s'agenouillent.
  const L = X(-0.186), y0 = 0.45;
  for (let i = 0; i < 6; i++) { const x = L - 0.034 + i * 0.0078, y = y0 + 0.026 + (i % 2) * 0.004; person(d, x, y, 0.0165, { coat: [RED, BLUE, '#6c7340'][i % 3], hat: 2 }); d.path([[x + 0.004, y - 0.001], [x + 0.0052, y + 0.028]]).stroke(INK, 0.0008); d.path([[x + 0.0046, y + 0.026], [x + 0.0054, y + 0.0315], [x + 0.0062, y + 0.026]], true).fill('#c9cdc8').stroke(INK, 0.0004); }
  g.save(); g.translate(L - 0.012, y0); g.scale(0.034, 0.034); // le roi
  d.oval(0.05, 0.01, 0.34, 0.07).fill('rgba(40,24,8,.35)'); d.curve([[-0.3, 0], [-0.17, 0.72], [0.15, 0.74], [0.28, 0], [0, -0.03]], true).fill(RED).stroke(INK, 0.045); d.path([[-0.02, 0.02], [0.01, 0.7]]).stroke(GOLD, 0.05); for (let i = 0; i < 6; i++) d.disc(-0.24 + i * 0.095, 0.045, 0.026).fill(CREAM);
  d.curve([[-0.2, 0.62], [0, 0.78], [0.19, 0.62], [0.02, 0.54]], true).fill('#efe6d0').stroke(INK, 0.03); d.path([[0.12, 0.6], [0.36, 0.52]]).stroke(INK, 0.12).stroke(RED, 0.08); d.path([[0.38, 0.12], [0.38, 0.98]]).stroke(INK, 0.045); d.disc(0.38, 1, 0.045).fill(GOLD).stroke(INK, 0.02);
  d.disc(0.01, 0.9, 0.115).fill('#e0ae86').stroke(INK, 0.035); d.curve([[-0.09, 0.86], [0.02, 0.68], [0.12, 0.86]], true).fill('#5a4030').stroke(INK, 0.025); d.path([[-0.13, 0.97], [-0.15, 1.16], [-0.07, 1.08], [0.01, 1.2], [0.08, 1.08], [0.16, 1.16], [0.14, 0.97]], true).fill(GOLD).stroke(INK, 0.03); g.restore();
  for (const [a, b] of [[0.02, 0], [0.034, 0.008], [0.031, -0.012]]) person(d, L + a, y0 + b, 0.017, { coat: '#efe2c4', pose: 4, s: -1, hat: 1 });
  person(d, L + 0.046, y0 + 0.021, 0.0165, { coat: '#c98a35', pose: 1, s: -1 }); stone(d, L + 0.05, y0 + 0.002, 0.0125, 0.1); stone(d, L + 0.044, y0 - 0.018, 0.0105, -0.2);
  // À droite : l'attelage de bœufs sur le pont, les oies, une paysanne.
  cart(d, X(0.168), 0.462, 0.017, -1, 1); cart(d, X(0.14), 0.36, 0.0135, 1, 2);
  person(d, X(0.12), 0.468, 0.0165, { coat: BLUE, pose: 1, s: -1, hat: 2 });
  for (const [u, y] of [[0.232, 0.375], [0.241, 0.368], [0.236, 0.359], [0.249, 0.378]]) { const x = X(u), r = 0.0036; d.oval(x, y, r * 1.35, r * 0.8).fill('#fbf6e6').stroke(INK, 0.0005); d.path([[x + r, y + r * 0.2], [x + r * 1.5, y + r * 1.6]]).stroke(INK, 0.0016).stroke('#fbf6e6', 0.001); d.disc(x + r * 1.7, y + r * 1.8, 0.0009).fill('#e08a2a'); }
  // Hameaux, arbres, gerbes : les coins du bas et le bord des champs.
  for (const [u, y, h, c] of [[-0.12, 0.222, 0.021, ROSE], [-0.066, 0.232, 0.019, '#e2c79c'], [0.062, 0.236, 0.02, '#c98a68'], [0.022, 0.21, 0.017, '#dcc08c'], [-0.022, 0.236, 0.018, '#d2a07c'], [-0.045, 0.079, 0.018, ROSE], [0.052, 0.078, 0.018, '#e2c79c']]) house(d, X(u), y, h, c);
  for (const [u, y, r] of [[-0.09, 0.235, 0.0062], [-0.102, 0.262, 0.005], [0.092, 0.236, 0.006], [0.107, 0.225, 0.005], [-0.243, 0.505, 0.007], [-0.226, 0.518, 0.0055], [0.205, 0.424, 0.0058], [0.194, 0.41, 0.005], [-0.14, 0.352, 0.0055], [-0.15, 0.364, 0.0045], [0.076, 0.087, 0.0052], [-0.075, 0.088, 0.0056], [-0.02, 0.085, 0.0044], [-0.105, 0.545, 0.0045], [0.105, 0.545, 0.0045], [0.262, 0.62, 0.0055], [-0.17, 0.615, 0.0045]]) tree(d, X(u), y, r);
  // La foule des métiers, plus petite à mesure qu'on s'éloigne, le long des routes et des quais.
  const crowd = [];
  for (let i = 0; i < 5200 && crowd.length < 330; i++) { const x = 0.014 + d.rnd() * 0.53, y = 0.07 + d.rnd() * 1.1, r = way(x, y), w = water(x, y); if (w > -0.004 || r > 0.03 || (r > 0.017 && d.rnd() < 0.6) || Math.hypot(x - cx, y - cy) < 0.128 || Math.hypot(x - PORTE.x, y - PORTE.y) < 0.033) continue; if (INSERTS.some((q) => Math.hypot(q.x - x, q.y - y - 0.004) < (q.arrow === undefined ? 0.015 : 0.0235)) || crowd.some(([a, b]) => Math.abs(a - x) < 0.0062 && Math.abs(b - y) < 0.0068)) continue; if (Math.abs(y - 0.283) < 0.02 && Math.abs(x - AXIS) < 0.075) continue; if (y < 0.3 && Math.abs(x - AXIS) > 0.13) continue; crowd.push([x, y]); }
  crowd.sort((a, b) => b[1] - a[1]).forEach(([x, y], i) => { const h = 0.0122 - 0.0046 * Math.min(1, y / 0.95); if (i % 13 === 4) return stone(d, x, y, 0.009, (d.rnd() - 0.5) * 0.7); if (i % 37 === 9) return cart(d, x, y, h * 0.92, d.rnd() < 0.5 ? 1 : -1, 1 + (i % 2)); person(d, x, y, h, { coat: COATS[Math.floor(d.rnd() * 7)], pose: Math.floor(d.rnd() * 5) % 4, s: d.rnd() < 0.5 ? 1 : -1, hat: Math.floor(d.rnd() * 3) }); });
  // Les navires dans la rade, les toits du faubourg.
  for (const [u, y, h, s] of [[-0.035, 1.105, 0.034, 1], [0.05, 1.075, 0.028, -1], [0.08, 1.15, 0.032, 1], [0.19, 1.105, 0.03, -1], [0.245, 0.93, 0.024, 1], [0.13, 0.862, 0.022, 1], [0.02, 1.16, 0.022, 1], [0.182, 0.84, 0.017, -1], [0.262, 1.03, 0.02, -1]]) ship(d, X(u), y, h, s);
  for (let i = 0; i < 17; i++) { const u = -0.2 + (i % 6) * 0.021 + ((i / 6) | 0) * 0.008, y = 1.135 - ((i / 6) | 0) * 0.036; if (X(u) > X(-0.08) - ((i / 6) | 0) * 0.004) continue; house(d, X(u), y, 0.021, [ROSE, '#e2c79c', '#b87c60', '#dcc08c'][i % 4]); }
  for (const [u, y] of [[-0.245, 0.69], [-0.217, 0.8], [-0.25, 0.9], [-0.222, 0.62]]) stone(d, X(u), y, 0.011, u * 9);

  d.bottom();
  // La carrière, la porte, les fours, la roue.
  d.path([[X(-0.0185), 0.7495], [X(0.0325), 0.7275]]).stroke(INK, 0.0085).stroke('#000', 0.005);
  for (let i = 0; i < 16; i++) stone(d, X(-0.018 + d.rnd() * 0.044), 0.685 + d.rnd() * 0.034, 0.0036 + 0.004 * d.rnd(), d.rnd() * 3, i % 3 ? '#efe2c0' : '#e2c79c');
  d.hole(PORTE.x, PORTE.y, PORTE.r, BRICK); d.rays(PORTE.x, PORTE.y, 22, 0.0265, ['rgba(236,205,150,.95)', 'rgba(168,88,60,.95)']);
  for (const b of KILNS) { d.bumper(b, 0.0235, BRICK); d.rays(b[0], b[1], 14, 0.03, ['#ecd6a8', '#a8583c'], 0.1); }
  d.slot([DOCK.x0 - 0.012, DOCK.y], [DOCK.x1 + 0.012, DOCK.y], 0.004);
  d.rings(WHEEL.x, WHEEL.y, [[0.0225, INK], [0.021, '#b98850'], [0.0165, INK], [0.0155, '#ecd6a8']]); for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; d.path([[WHEEL.x + 0.0165 * Math.cos(a), WHEEL.y + 0.0165 * Math.sin(a)], [WHEEL.x + 0.021 * Math.cos(a), WHEEL.y + 0.021 * Math.sin(a)]]).stroke(INK, 0.0011); }
  d.banner('VENEZ, BÂTISSONS', 0.283, 0.068, 0.0092, -1.2, { fill: RED, edge: GOLD, size: 0.0082, spacing: 0.0006 });
  const names = {
    'fleche-orbite-g': ['RONDE'], 'fleche-spirale': ['SPIRALE'], 'fleche-porte': ['PORTE'], 'fleche-pierre': ['PIERRES'], 'fleche-aqueduc': ['AQUEDUC'], 'fleche-barque': ['BARQUE'], 'fleche-treuil': ['ROUE'],
    'mission-1': ['PIERRES'], 'mission-2': ['FOURNÉE'], 'mission-3': ['PORT'], 'mission-4': ['CORVÉE'], 'mission-5': ['NEMROD'], 'mission-6': ['TOUS'],
    'etage-1': ['I', 0, -0.0156, 0.0042], 'etage-2': ['II', 0, -0.0156, 0.0042], 'etage-3': ['III', 0, -0.0156, 0.0042], 'etage-4': ['IV', 0, -0.0156, 0.0042], 'etage-5': ['V', 0, -0.0156, 0.0042],
    cap: ['OUVRAGE'], extra: ['BILLE EN PLUS'], equipe: ['2 BILLES', 0, -0.0124, 0.0032], langues: ['LANGUES', 0, -0.0136, 0.0034], relance: ['RELANCE', 0, -0.018, 0.0052],
  };
  for (const q of INSERTS) { const l = names[q.name]; if (!l) continue; const [t, dx = 0, dy = q.arrow === undefined ? (q.name.startsWith('mission') ? 0.0168 : 0.0122) : -0.0195 - 0.02 * Math.abs(Math.sin(q.arrow)) * Math.abs(q.x - AXIS) * 3, h = q.arrow === undefined ? 0.0036 : 0.0046] = l; d.text(t, q.x + dx, q.y + dy, h, INK, { spacing: 0.0003, edge: 26, ink: 'rgba(250,238,208,.95)' }); }
  d.inserts(INSERTS);
  // Vernis jauni et craquelures très fines.
  g.fillStyle = 'rgba(210,150,60,.07)'; g.fillRect(0, 0, W, H);
  return d.grain(16000).canvas;
}
void SAND; void SEA; void DEEP; void MOSS;
