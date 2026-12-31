// Illustration : une composition abstraite, originale, à la manière des toiles peintes à Dessau. Des cercles glacés l'un sur
// l'autre, de grandes obliques noires, des damiers, des portées ; le froid à gauche, le chaud à droite, et le point noir au milieu.
import { AXIS, LANE, W, X, mirror } from '../../kit/cabinet.js';
import { Draw } from '../../view/draw.js';
import { ARC, CIRCLES, DOT, FORMS, GRID, POINT, SQUARE } from './plan.js';
import { C, INSERTS } from './look.js';

export const INK = '#16150f', PAPER = '#f1e9d6', RED = '#cf2a1c', YELLOW = '#f3b50a', BLUE = '#1f4ea6', SKY = '#8fbad2', PINK = '#ea9da4', GREEN = '#4f8a68', VIOLET = '#5b3a86', ORANGE = '#e5701e', OCHRE = '#c99a45', GREY = '#b9b3a4';
export const FONT = '"Futura", "Century Gothic", "Avenir Next", "Gill Sans", sans-serif';
const TAU = Math.PI * 2;

/** Outils du peintre, sur un `Draw`. */
function brushes(d) {
  const { g } = d;
  const outline = (paint) => { paint(); };
  /** Glacis : la couleur se multiplie avec ce qu'elle couvre ; les poils du pinceau se voient. */
  const glaze = (shape, color, { alpha = 0.9, turn = 0.5, box, bristle = 1, mode = 'multiply' } = {}) => {
    g.save();
    outline(shape); g.clip();
    g.globalCompositeOperation = mode; g.globalAlpha = alpha; g.fillStyle = color;
    const [x0, y0, x1, y1] = box; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    // Traces de brosse : longues, presque parallèles, un peu plus claires ou plus sombres.
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2, n = Math.min(900, Math.round(90 + (R * R) * 9000));
    g.globalCompositeOperation = 'source-over'; g.lineCap = 'round';
    for (let i = 0; i < n * bristle; i++) {
      const o = (d.rnd() * 2 - 1) * R, s = (d.rnd() * 2 - 1) * R, l = R * (0.15 + 0.4 * d.rnd()), a = turn + (d.rnd() - 0.5) * 0.14, ca = Math.cos(a), sa = Math.sin(a);
      g.globalAlpha = 0.05 + 0.08 * d.rnd(); g.strokeStyle = d.rnd() > 0.52 ? '#ffffff' : INK; g.lineWidth = 0.0002 + 0.0008 * d.rnd() ** 2;
      g.beginPath(); g.moveTo(cx - sa * o + ca * (s - l), cy + ca * o + sa * (s - l)); g.lineTo(cx - sa * o + ca * (s + l), cy + ca * o + sa * (s + l)); g.stroke();
    }
    g.restore();
  };
  const circle = (x, y, r, color, o = {}) => glaze(() => d.disc(x, y, r), color, { box: [x - r, y - r, x + r, y + r], ...o });
  const poly = (p, color, o = {}) => { const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]); glaze(() => d.path(p, true), color, { box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], ...o }); };
  /** Secteur ou croissant : arc de a0 à a1, entre deux rayons. */
  const sweep = (x, y, r0, r1, a0, a1, color, o = {}) => { const p = []; for (let i = 0; i <= 48; i++) { const a = a0 + ((a1 - a0) * i) / 48; p.push([x + r1 * Math.cos(a), y + r1 * Math.sin(a)]); } if (r0) for (let i = 48; i >= 0; i--) { const a = a0 + ((a1 - a0) * i) / 48; p.push([x + r0 * Math.cos(a), y + r0 * Math.sin(a)]); } else p.push([x, y]); poly(p, color, o); };
  /** Trait effilé : épais d'un bout, fin de l'autre. */
  const wedge = ([x0, y0], [x1, y1], w0, w1, color = INK) => { const l = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / l, ny = (x1 - x0) / l; d.path([[x0 + nx * w0 / 2, y0 + ny * w0 / 2], [x1 + nx * w1 / 2, y1 + ny * w1 / 2], [x1 - nx * w1 / 2, y1 - ny * w1 / 2], [x0 - nx * w0 / 2, y0 - ny * w0 / 2]], true).fill(color); };
  const bow = (x, y, r, a0, a1, w, color = INK) => { g.beginPath(); g.arc(x, y, r, a0, a1); g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'butt'; g.stroke(); };
  /** Damier penché. */
  const checker = (x, y, n, m, s, turn, colors, skew = 0) => { const ca = Math.cos(turn), sa = Math.sin(turn), q = (u, v) => { const a = u + v * skew; return [x + a * ca - v * sa, y + a * sa + v * ca]; }; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const c = colors[(i + j) % 2 ? 1 + ((i * 7 + j * 3) % (colors.length - 1)) : 0]; if (c) d.path([q(i * s, j * s), q((i + 1) * s, j * s), q((i + 1) * s, (j + 1) * s), q(i * s, (j + 1) * s)], true).fill(c); } d.path([q(0, 0), q(n * s, 0), q(n * s, m * s), q(0, m * s)], true).stroke(INK, 0.0009); };
  /** Aérographe : un halo dont le bord s'éteint. */
  const spray = (x, y, r, color, inner = 0) => { const s = g.createRadialGradient(x, y, inner, x, y, r); s.addColorStop(0, color); s.addColorStop(1, color.replace(/[\d.]+\)$/, '0)')); g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = s; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); };
  return { circle, poly, sweep, wedge, bow, checker, spray };
}

/** Le grand point noir, tel que la fenêtre le montre avant de s'ouvrir. */
export function dot(d) {
  const { circle } = brushes(d), [x, y] = C;
  d.disc(x, y, DOT.r + 0.004).fill(INK);
  circle(x + 0.012, y + 0.011, 0.0225, VIOLET, { mode: 'source-over', alpha: 1 });
  circle(x + 0.0155, y + 0.0135, 0.0135, RED, { mode: 'source-over', alpha: 1 });
  circle(x + 0.0185, y + 0.0155, 0.0056, YELLOW, { mode: 'source-over', alpha: 1 });
  circle(x - 0.021, y - 0.015, 0.0098, BLUE, { mode: 'source-over', alpha: 1 }); d.disc(x - 0.021, y - 0.015, 0.0042).fill(SKY);
  d.disc(x - 0.004, y - 0.031, 0.0031).fill(PAPER); d.disc(x + 0.03, y - 0.017, 0.0022).fill(PINK); d.disc(x - 0.027, y + 0.021, 0.0026).fill(YELLOW);
  for (const [r, a, b] of [[0.0435, 2.1, 3.6], [0.0405, 2.3, 3.3]]) { d.g.beginPath(); d.g.arc(x, y, r, a, b); d.g.strokeStyle = PAPER; d.g.lineWidth = 0.0009; d.g.stroke(); }
}

/** Contre-pentes, coins et plaques des poches : papier découpé, à la taille du plateau. */
export function plastics() {
  const d = new Draw({ height: 2560, ink: INK, font: FONT, seed: 21 }), { g } = d, { circle, poly, sweep, wedge, bow, checker } = brushes(d), on = { mode: 'source-over', alpha: 1 };
  g.fillStyle = PAPER; g.fillRect(0, 0, W, 1.225);
  // Contre-pente gauche, froide ; droite, chaude.
  g.fillStyle = BLUE; g.fillRect(0, 0, AXIS, 0.4); g.fillStyle = RED; g.fillRect(AXIS, 0, W, 0.4);
  circle(X(-0.131), 0.262, 0.0165, INK, on); circle(X(-0.1285), 0.2645, 0.0112, SKY, on); circle(X(-0.127), 0.266, 0.0052, YELLOW, on); wedge([X(-0.146), 0.342], [X(-0.128), 0.287], 0.0052, 0.001, PAPER); wedge([X(-0.139), 0.34], [X(-0.119), 0.287], 0.0016, 0.0008, PAPER);
  poly([[X(0.112), 0.247], [X(0.1425), 0.247], [X(0.1345), 0.287]], YELLOW, on); d.path([[X(0.112), 0.247], [X(0.1425), 0.247], [X(0.1345), 0.287]], true).stroke(INK, 0.0016); circle(X(0.1325), 0.2595, 0.0056, INK, on); for (let i = 0; i < 4; i++) wedge([X(0.131 + i * 0.0032), 0.296 + i * 0.003], [X(0.1355 + i * 0.0016), 0.33], 0.0012, 0.0008, PAPER);
  // Coins des flancs.
  for (const [m, a, b] of [[(x) => x, SKY, BLUE], [mirror, YELLOW, RED]]) { poly([[m(0), 0.4], [m(0.03), 0.4], [m(0.03), 0.6], [m(0), 0.6]], b, on); for (let i = 0; i < 11; i++) d.path([[m(0), 0.41 + i * 0.017], [m(0.03), 0.425 + i * 0.017]]).stroke(i % 2 ? INK : a, 0.0032); }
  // Poche du milieu et de droite : damier, quart de disque, portée.
  poly([[X(-0.05), 0.77], [X(0.23), 0.69], [X(0.23), 0.97], [X(-0.05), 0.87]], '#efe4cb', on);
  sweep(X(0.2225), 0.955, 0, 0.128, Math.PI, Math.PI * 1.5, PINK, { alpha: 0.95 }); sweep(X(0.2225), 0.955, 0, 0.086, Math.PI, Math.PI * 1.5, ORANGE, { alpha: 0.95 }); circle(X(0.196), 0.795, 0.021, SKY, { alpha: 0.95 }); bow(X(0.196), 0.795, 0.0235, 0.4, 4.2, 0.0013);
  checker(X(-0.012), 0.8055, 8, 2, 0.0088, 0, [INK, PAPER]); for (let i = 0; i < 5; i++) d.path([[X(0.018), 0.857 + i * 0.0042], [X(0.12), 0.8965 + i * 0.0042]]).stroke(INK, 0.0006); for (const [u, o, c] of [[0.036, 0.0, RED], [0.056, 0.0105, BLUE], [0.074, 0.0135, INK], [0.092, 0.024, YELLOW]]) d.disc(X(u), 0.8675 + o + (u - 0.036) * 0.1, 0.0031).fill(c);
  wedge([X(0.105), 0.8], [X(0.212), 0.905], 0.0042, 0.0011); wedge([X(0.172), 0.735], [X(0.135), 0.905], 0.0008, 0.0026); circle(X(0.13), 0.842, 0.0105, YELLOW, on); bow(X(0.13), 0.842, 0.0128, 0, TAU, 0.0009);
  // Poche de gauche.
  poly([[X(-0.23), 0.86], [X(-0.095), 0.86], [X(-0.095), 0.92], [X(-0.23), 0.92]], SKY, on); for (let i = 0; i < 9; i++) d.path([[X(-0.222 + i * 0.006), 0.872], [X(-0.222 + i * 0.006), 0.91]]).stroke(INK, i % 3 ? 0.0009 : 0.0024); circle(X(-0.155), 0.884, 0.0065, RED, on);
  return d.canvas;
}

export function art() {
  const d = new Draw({ ink: INK, cream: PAPER, line: RED, lane: '#e9dfc8', font: FONT, seed: 11 }), { g } = d, B = brushes(d), { circle, poly, sweep, wedge, bow, checker, spray } = B, U = (l) => l.map(([u, y]) => [X(u), y]), solid = { mode: 'source-over', alpha: 1 };
  // ── La toile : ivoire, brossée large, puis poncée.
  d.sky([[0, '#eee4cf'], [0.4, '#f5eedd'], [0.7, '#f3ebd9'], [1, '#e9e2d2']]);
  for (let i = 0; i < 2600; i++) { const x = d.rnd() * W, y = d.rnd() * 1.225, l = 0.02 + 0.07 * d.rnd(), a = 0.35 + (d.rnd() - 0.5) * 0.5; g.globalAlpha = 0.04 + 0.05 * d.rnd(); d.path([[x, y], [x + l * Math.cos(a), y + l * Math.sin(a)]]).stroke(['#ffffff', '#d8c69c', '#cfd2cc', '#fffaf0'][i % 4], 0.0006 + 0.0034 * d.rnd()); }
  g.globalAlpha = 1;

  // ── Halos à l'aérographe.
  spray(X(-0.17), 0.95, 0.24, 'rgba(120,170,205,.55)'); spray(X(0.17), 1.02, 0.22, 'rgba(240,170,110,.5)'); spray(X(0), 1.1, 0.2, 'rgba(180,160,205,.42)');
  spray(X(-0.22), 0.5, 0.17, 'rgba(110,160,210,.5)'); spray(X(0.21), 0.47, 0.19, 'rgba(245,170,90,.5)');
  spray(C[0], C[1], 0.155, 'rgba(120,80,140,.75)', 0.07);

  // ── En haut : quelques cercles, l'un sur l'autre.
  circle(X(-0.074), 0.968, 0.082, SKY); circle(X(-0.115), 1.045, 0.058, BLUE, { alpha: 0.88 }); circle(X(-0.052), 1.062, 0.036, VIOLET, { alpha: 0.85 });
  circle(X(0.045), 1.0, 0.066, PINK); circle(X(0.127), 1.0, 0.052, YELLOW); circle(X(0.09), 0.955, 0.034, ORANGE, { alpha: 0.9 }); circle(X(0.163), 1.086, 0.05, RED, { alpha: 0.88 }); circle(X(0.205), 1.02, 0.026, INK, { alpha: 0.92 });
  circle(X(-0.186), 0.985, 0.03, INK, { alpha: 0.95 }); circle(X(-0.178), 0.993, 0.014, YELLOW, solid); circle(X(-0.02), 1.165, 0.034, GREEN, { alpha: 0.85 }); circle(X(0.06), 1.152, 0.02, BLUE); circle(X(-0.1), 1.145, 0.022, PINK); circle(X(-0.182), 1.09, 0.017, RED); d.disc(X(-0.182), 1.09, 0.0065).fill(PAPER);
  for (const [u, y, r, a, b, w] of [[-0.074, 0.968, 0.0885, 2.6, 5.2, 0.0016], [-0.115, 1.045, 0.064, 1, 3.4, 0.001], [0.127, 1.0, 0.058, -1.2, 1.4, 0.002], [0.163, 1.086, 0.0555, 0, TAU, 0.0008], [0.045, 1.0, 0.0715, 3.4, 5.4, 0.001]]) bow(X(u), y, r, a, b, w);
  wedge([X(-0.235), 0.94], [X(0.075), 1.19], 0.0062, 0.0012); wedge([X(0.225), 0.985], [X(-0.16), 1.13], 0.0011, 0.0035);
  for (let i = 0; i < 6; i++) d.path(U([[-0.02 + i * 0.0085, 1.075 + i * 0.002], [0.035 + i * 0.0085, 1.155 + i * 0.002]])).stroke(INK, 0.0007);
  CIRCLES.forEach(([x, y], i) => { d.disc(x, y, 0.0365).fill(PAPER).stroke(INK, 0.0014); circle(x, y, 0.0335, [BLUE, RED, YELLOW][i], solid); d.disc(x, y, 0.0285).fill(INK); });
  { const { x, y } = SQUARE; d.disc(x, y, 0.0315).fill(PAPER).stroke(INK, 0.0012); for (let i = 0; i < 24; i++) { const a = (i * TAU) / 24; d.path([[x + 0.0268 * Math.cos(a), y + 0.0268 * Math.sin(a)], [x + 0.0298 * Math.cos(a), y + 0.0298 * Math.sin(a)]]).stroke(INK, i % 6 ? 0.0006 : 0.0018); } }

  // ── Au milieu : une grande oblique jaune, un cercle bleu, et leurs verts où ils se recouvrent.
  poly(U([[-0.095, 0.245], [0.262, 0.36], [0.128, 0.7]]), YELLOW, { alpha: 0.9, turn: 1.2 });
  circle(X(-0.158), 0.462, 0.0715, BLUE, { alpha: 0.86, turn: -0.4 }); circle(X(-0.118), 0.402, 0.047, PINK, { alpha: 0.92 });
  poly(U([[0.148, 0.442], [0.236, 0.462], [0.222, 0.53], [0.134, 0.51]]), RED, { alpha: 0.86, turn: 0.2 });
  circle(X(0.19), 0.405, 0.031, SKY, { alpha: 0.95 });
  // Le point et sa couronne.
  spray(C[0], C[1], 0.125, 'rgba(90,50,110,.55)', 0.052);
  d.disc(...C, 0.0865).stroke(INK, 0.0022); bow(...C, 0.0815, 0.2, 2.2, 0.0045, RED); bow(...C, 0.0815, 2.5, 3.5, 0.0045, BLUE); bow(...C, 0.0815, 3.9, 5.7, 0.0045, YELLOW);
  circle(...C, 0.0722, PAPER, solid); for (let i = 0; i < 60; i++) { const a = (i * TAU) / 60, q = (r) => [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)]; d.path([q(0.0655), q(i % 5 ? 0.0685 : 0.0712)]).stroke(INK, i % 5 ? 0.0005 : 0.0013); }
  d.disc(...C, 0.062).stroke(INK, 0.0008); d.disc(...C, 0.0575).fill(INK);
  dot(d);
  // Assise des six voyants : un arc noir, tendu d'un bord à l'autre.
  bow(...C, 0.0985, 0.34, Math.PI - 0.34, 0.0036);

  // Obliques noires, portée, damiers, éventail.
  wedge([X(-0.262), 0.398], [X(0.055), 0.655], 0.0088, 0.0014); wedge([X(0.262), 0.45], [X(-0.075), 0.668], 0.0014, 0.0056); wedge([X(-0.244), 0.61], [X(-0.115), 0.352], 0.0009, 0.0026);
  checker(X(-0.236), 0.505, 5, 4, 0.0108, -0.32, [INK, PAPER, PAPER, RED], 0.18);
  for (let i = 0; i < 6; i++) bow(X(0.236), 0.545, 0.026 + i * 0.0082, 2.45, 4.35, i % 2 ? 0.0008 : 0.0021);
  for (let i = 0; i < 5; i++) d.path(U([[-0.098, 0.622 + i * 0.0052], [0.12, 0.606 + i * 0.0052]])).stroke(INK, 0.0006);
  for (const [u, k, c] of [[-0.082, 1, INK], [-0.058, 3, RED], [-0.036, 2, INK], [0.012, 4, BLUE], [0.076, 1, INK], [0.098, 3, YELLOW]]) { const y = 0.622 + k * 0.0052 - (u + 0.098) * 0.0734; d.oval(X(u), y, 0.0036, 0.0029, 0.4).fill(c).stroke(INK, 0.0004); d.path([[X(u) + 0.0033, y + 0.001], [X(u) + 0.0033, y + 0.016]]).stroke(INK, 0.0007); }
  for (const [u, y, r, c] of [[-0.205, 0.415, 0.0075, YELLOW], [-0.214, 0.392, 0.0035, RED], [-0.183, 0.38, 0.0045, INK], [0.23, 0.43, 0.006, INK], [0.139, 0.448, 0.0048, YELLOW], [-0.148, 0.6, 0.0065, RED], [-0.16, 0.612, 0.003, INK], [0.152, 0.608, 0.0085, BLUE], [0.166, 0.618, 0.0036, INK], [0.172, 0.6, 0.0024, RED]]) circle(X(u), y, r, c, solid);
  d.curve(U([[0.118, 0.468], [0.13, 0.482], [0.124, 0.497], [0.137, 0.51], [0.131, 0.525], [0.143, 0.537]])).stroke(INK, 0.0021);
  sweep(X(-0.112), 0.53, 0, 0.022, 2.6, 5.74, GREEN, solid); bow(X(-0.112), 0.53, 0.0245, 2.6, 5.74, 0.0012);

  // ── Sous les batteurs : trois plans, des bandes, un croissant.
  poly([[-0.02, -0.02], [W + 0.02, -0.02], [W + 0.02, 0.205], [-0.02, 0.262]], '#e2d5b8', solid);
  poly(U([[-0.3, 0.02], [-0.02, -0.02], [0.03, 0.235], [-0.3, 0.262]]), SKY, { alpha: 0.95, turn: 1.1 }); poly(U([[0.02, -0.02], [0.32, -0.02], [0.32, 0.2], [0.11, 0.222]]), PINK, { alpha: 0.95, turn: -0.9 });
  circle(X(0.012), 0.118, 0.083, YELLOW, { alpha: 0.92, turn: 0.8 }); sweep(X(0.012), 0.118, 0.052, 0.066, 0.6, 3.9, INK, { alpha: 0.95 }); circle(X(-0.05), 0.172, 0.026, RED, { alpha: 0.9 }); circle(X(0.066), 0.18, 0.017, BLUE, { alpha: 0.9 });
  wedge([X(-0.28), 0.105], [X(0.16), 0.248], 0.0068, 0.0012); wedge([X(0.285), 0.13], [X(-0.02), 0.236], 0.0012, 0.0046); for (let i = 0; i < 5; i++) d.path(U([[0.13 + i * 0.0105, 0.05], [0.19 + i * 0.0105, 0.165]])).stroke(INK, i % 2 ? 0.0008 : 0.0022);
  checker(X(-0.205), 0.095, 6, 3, 0.0118, 0.314, [INK, PAPER]);
  d.path([[0, 0.262], [W, 0.206]]).stroke(INK, 0.0018);

  // ── Couloirs : le froid à gauche, le chaud à droite.
  d.bottom();
  g.fillStyle = '#d3ab74'; g.fillRect(LANE.wall - 0.002, 0, 0.06, LANE.top); for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? RED : INK; g.fillRect(LANE.wall + 0.0045, 0.34 + i * 0.052, 0.031, i % 2 ? 0.004 : 0.012); }
  for (const [x, l] of [[0.034, ['#dbe8ec', '#b8d4e2', SKY, '#5f94c4', '#3a6cb8', BLUE, '#1a3b80', '#142a5c']], [mirror(0.034) + 0.0005, ['#f8e7b8', '#f7d06a', YELLOW, '#ef9a1a', ORANGE, '#da4a1e', RED, '#8e1812']]]) l.forEach((c, i) => { const y = 0.69 + i * 0.03; poly([[x - 0.0175, y], [x + 0.0175, y], [x + 0.0175, y + 0.0265], [x - 0.0175, y + 0.0265]], c, { ...solid, turn: 0 }); });

  // ── Sous les pièces qui bougent.
  { const { x, y } = ARC; for (const [r, w] of [[0.1025, 0.0008], [ARC.length, 0.0016], [0.131, 0.0008]]) bow(x, y, r, 1.5 * Math.PI - 0.62, 1.5 * Math.PI + 0.62, w); for (let i = -5; i <= 5; i++) { const a = 1.5 * Math.PI + i * 0.118; d.path([[x + 0.127 * Math.cos(a), y + 0.127 * Math.sin(a)], [x + (i % 5 ? 0.131 : 0.136) * Math.cos(a), y + (i % 5 ? 0.131 : 0.136) * Math.sin(a)]]).stroke(INK, 0.001); } }
  poly([[POINT.x - 0.0325, 0.802], [POINT.x + 0.0325, 0.802], [POINT.x + 0.0325, 0.87], [POINT.x - 0.0325, 0.87]], INK, solid); d.rings(POINT.x, POINT.y, [[0.0288, PAPER], [0.0268, RED], [0.0205, '#3a0a08']]);
  poly([[POINT.x - 0.0325, 0.722], [POINT.x + 0.0325, 0.722], [POINT.x + 0.0325, 0.748], [POINT.x - 0.0325, 0.748]], PAPER, solid); d.path([[POINT.x - 0.0325, 0.722], [POINT.x + 0.0325, 0.722], [POINT.x + 0.0325, 0.748], [POINT.x - 0.0325, 0.748]], true).stroke(INK, 0.0012);
  checker(GRID.x - 0.0285, 0.7125, 6, 9, 0.0095, 0, [INK, PAPER]); d.rings(GRID.x, GRID.y, [[0.0265, PAPER], [0.0245, INK]]);
  poly([[GRID.x - 0.0285, 0.655], [GRID.x + 0.0285, 0.655], [GRID.x + 0.0285, 0.679], [GRID.x - 0.0285, 0.679]], INK, solid);
  FORMS.forEach(([a, b], i) => { const n = [(b[1] - a[1]) * 1.6, -(b[0] - a[0]) * 1.6]; poly([a, b, [b[0] + n[0], b[1] + n[1]], [a[0] + n[0], a[1] + n[1]]], [YELLOW, RED, BLUE][i], solid); });

  // Bande des flèches : du papier collé, clair, pour que tout se lise.
  { const at = (u, o) => [X(u), 0.5795 - 0.67 * u * u + o], span = (a, b, o) => Array.from({ length: 41 }, (_, i) => at(a + ((b - a) * i) / 40, o)), o = [...span(-0.226, 0.226, 0.0205), ...span(-0.226, 0.226, -0.027).reverse()]; g.save(); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 14; d.path(o, true).fill(PAPER); g.restore(); d.path(span(-0.226, 0.226, 0.0205)).stroke(INK, 0.0018); d.path(span(-0.226, 0.226, -0.027)).stroke(INK, 0.0007); }
  // Titre, au pochoir.
  { const y = 0.2795; poly([[X(-0.074), y - 0.0078], [X(0.076), y - 0.0078], [X(0.076), y + 0.0078], [X(-0.074), y + 0.0078]], PAPER, solid); d.path([[X(-0.074), y - 0.0078], [X(0.076), y - 0.0078]]).stroke(INK, 0.0022); d.disc(X(-0.0655), y + 0.0006, 0.0036).fill(RED); d.text('POINT, LIGNE, PLAN', X(0.006), y + 0.0004, 0.0076, INK, { spacing: 0.0006, edge: 0 }); }
  const NAMES = [['TROIS COULEURS', -0.019], ['CERCLES', -0.006], ['BALANCEMENT', -0.006], ['POINTES', 0.006], ['ROSE', 0.004], ['COMPOSITION', 0.018]], H = 0.0043, RISE = 0.0162;
  const strip = (x, y, s, h = H) => { const w = s.length * h * 0.47 + 0.003, k = (d.rnd() - 0.5) * 0.0008; d.path([[x - w, y - h * 0.86 + k], [x + w, y - h * 0.86 - k], [x + w, y + h * 0.86 + k], [x - w, y + h * 0.86 - k]], true).fill(PAPER); };
  NAMES.forEach(([s, dx], i) => { const q = INSERTS.find((o) => o.name === `mission-${i + 1}`); strip(q.x + dx, q.y + RISE, s); });
  const [cap, extra] = ['cap', 'extra'].map((n) => INSERTS.find((o) => o.name === n)); strip(cap.x + 0.004, cap.y + 0.0155, 'TOILE'); strip(extra.x - 0.02, extra.y + 0.0155, 'BILLE EN PLUS');
  // Voyants cernés de noir, légendes noires sur papier.
  Object.assign(d, { ink: PAPER, cream: INK });
  d.inserts(INSERTS, {
    'fleche-orbite-g': ['LE FROID'], 'fleche-point': ['LE POINT'], 'fleche-diagonale': ['DIAGONALE'], 'fleche-grille': ['GRILLE'], 'fleche-droite': ['DROITE'], 'fleche-orbite-d': ['LE CHAUD'],
    ...Object.fromEntries(NAMES.map(([s, dx], i) => [`mission-${i + 1}`, [s, dx, RISE, H]])), cap: ['TOILE', 0.004, 0.0155, H], extra: ['BILLE EN PLUS', -0.02, 0.0155, H], relance: ['RELANCE', 0, -0.018, 0.0052],
  });
  return d.grain(9000).canvas;
}
