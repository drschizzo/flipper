// Illustration : une grande gravure sur bois à la manière de José Guadalupe Posada (1852-1913), noir profond et tailles
// blanches, mises en couleur au tampon : l'œillet, le magenta, la turquoise. Un chemin de pétales mène au crâne ;
// de part et d'autre, on danse ; au fond, le panthéon veille. Tout est tracé ici.
import { AXIS, W, X, mirror } from '../../kit/cabinet.js';
import { Draw } from '../../view/draw.js';
import { ALTAR, BUMPERS, CATRINA, DECK, SKULL, TOWER } from './plan.js';
import { C, INSERTS } from './look.js';

const INK = '#120a10', PAPER = '#f4e4c1', ORANGE = '#f0820f', YELLOW = '#ffbe35', MAG = '#cf1468', TURQ = '#128f98', DEEP = '#1b0d24', PLUM = '#4b1244', BLUE = '#0d3a56', RED = '#b8202a';
export const FONT = 'Rockwell, "Rockwell Nova", "American Typewriter", Georgia, serif';
const TAU = Math.PI * 2;

/** Taille de gouge : un trait qui s'effile aux deux bouts. */
const cut = (d, pts, w, c = PAPER) => {
  const n = pts.length, L = [], R = [];
  pts.forEach(([x, y], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, q = (w / 2) * Math.sin(Math.PI * Math.min(0.96, Math.max(0.04, i / (n - 1)))) ** 0.7; L.push([x - ((b[1] - a[1]) / l) * q, y + ((b[0] - a[0]) / l) * q]); R.unshift([x + ((b[1] - a[1]) / l) * q, y - ((b[0] - a[0]) / l) * q]); });
  return d.path([...L, ...R], true).fill(c);
};
const ray = (cx, cy, a, r0, r1, n = 5, bend = 0) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1), r = r0 + (r1 - r0) * t, b = a + bend * t; return [cx + r * Math.cos(b), cy + r * Math.sin(b)]; });
/** Œillet gravé : rangs de pétales crénelés. */
function carnation(d, x, y, r, turn = 0, [a, b, c] = [ORANGE, YELLOW, '#a8420a']) {
  d.disc(x, y, r * 1.06).fill(INK);
  for (let j = 0; j < 4; j++) {
    const R = r * (1 - j * 0.235), n = 13 - j * 2;
    for (let i = 0; i < n; i++) {
      const q = turn + j * 0.5 + (i * TAU) / n, w = (Math.PI / n) * 1.05, p = (s, t) => [x + R * s * Math.cos(q + t * w), y + R * s * Math.sin(q + t * w)];
      d.path([p(0.42, 0), p(0.82, -0.95), p(0.94, -0.62), p(0.9, -0.34), p(1, -0.1), p(0.92, 0.16), p(0.99, 0.42), p(0.9, 0.7), p(0.8, 0.95)], true).fill((i + j) % 2 ? a : b).stroke(INK, r * 0.028);
      d.path([p(0.5, 0), p(0.84, 0.04)]).stroke(c, r * 0.03);
    }
  }
  d.disc(x, y, r * 0.16).fill(b).stroke(INK, r * 0.03);
}
/** Crâne gravé, de face ; `s` : demi-hauteur. */
function skull(d, x, y, s, turn = 0, { eyes = MAG, brow = TURQ } = {}) {
  const { g } = d;
  g.save(); g.translate(x, y); g.rotate(turn); g.scale(s, s);
  const head = [[0, 1], [0.52, 0.88], [0.8, 0.48], [0.8, 0.06], [0.62, -0.24], [0.6, -0.46], [0.4, -0.56], [0.36, -0.9], [0, -1], [-0.36, -0.9], [-0.4, -0.56], [-0.6, -0.46], [-0.62, -0.24], [-0.8, 0.06], [-0.8, 0.48], [-0.52, 0.88]];
  d.curve(head, true).fill(PAPER).stroke(INK, 0.13);
  g.save(); d.curve(head, true); g.clip();
  for (let i = 0; i < 15; i++) { const t = 0.86 - i * 0.115; cut(d, [[0.86, t], [0.72 - 0.05 * (i % 3), t - 0.05], [0.5 + 0.02 * i, t - 0.03]], 0.05, INK); if (i > 3) cut(d, [[-0.86, t], [-0.74, t - 0.04], [-0.62, t - 0.03]], 0.04, INK); }
  g.restore();
  for (const m of [-1, 1]) { d.oval(m * 0.33, 0.07, 0.24, 0.26, m * 0.2).fill(INK); for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8; d.oval(m * 0.33 + 0.13 * Math.cos(a), 0.07 + 0.13 * Math.sin(a), 0.075, 0.042, a).fill(eyes); } d.disc(m * 0.33, 0.07, 0.06).fill(YELLOW); d.curve([[m * 0.12, 0.42], [m * 0.36, 0.5], [m * 0.62, 0.36]]).stroke(brow, 0.055); d.disc(m * 0.56, -0.24, 0.05).fill(eyes); }
  d.path([[0, -0.1], [0.11, -0.3], [0, -0.25], [-0.11, -0.3]], true).fill(INK).stroke(INK, 0.03);
  d.curve([[-0.42, -0.5], [0, -0.58], [0.42, -0.5]]).stroke(INK, 0.045); d.curve([[-0.34, -0.72], [0, -0.79], [0.34, -0.72]]).stroke(INK, 0.03);
  for (let i = -4; i <= 4; i++) d.path([[i * 0.085, -0.44 - 0.02 * (4 - Math.abs(i))], [i * 0.08, -0.7 - 0.02 * (4 - Math.abs(i))]]).stroke(INK, 0.03);
  for (let i = 0; i < 6; i++) { const a = (i * TAU) / 6; d.oval(0.09 * Math.cos(a), 0.63 + 0.09 * Math.sin(a), 0.07, 0.036, a).fill(eyes); } d.disc(0, 0.63, 0.045).fill(YELLOW);
  g.restore();
}
const bone = (d, a, b, w) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; for (const [c, k] of [[INK, w * 2.1], [PAPER, w]]) { d.path([a, b]).stroke(c, k); for (const p of [a, b]) for (const s of [-1, 1]) d.disc(p[0] + n[0] * s * w * 0.55, p[1] + n[1] * s * w * 0.55, k * 0.62).fill(c); } };
/** La danseuse : une jupe qui s'ouvre comme un éventail, rubans en couronne. */
function dancer(d, x, y, s, m) {
  const { g } = d;
  g.save(); g.translate(x, y); g.scale(m * s, s);
  // Jupe : cinq volants, du bas vers la taille.
  const hem = (r, k, wob) => Array.from({ length: 49 }, (_, i) => { const a = -0.42 - (i / 48) * 2.55, q = r * (1 + wob * Math.sin(i * 1.55 + k * 2)); return [q * Math.cos(a) * 1.16 - 0.03, q * Math.sin(a) * 0.98 + 0.16]; });
  [[1.02, INK], [0.985, MAG], [0.86, INK], [0.845, YELLOW], [0.8, INK], [0.785, MAG], [0.63, INK], [0.615, TURQ], [0.56, INK], [0.545, MAG], [0.36, INK], [0.345, YELLOW], [0.3, INK], [0.285, MAG]].forEach(([r, c], j) => d.path([[-0.03, 0.2], ...hem(r, j >> 1, 0.028)], true).fill(c));
  for (let i = 0; i < 40; i++) { const a = -0.5 - (i / 39) * 2.4, r0 = 0.3 + 0.1 * (i % 3), o = [-0.03, 0.16]; for (const [u, v] of [[r0, 0.52], [0.64, 0.77], [0.87, 0.97]]) cut(d, ray(...o, a, u, v, 5, 0.05).map(([p, q]) => [o[0] + (p - o[0]) * 1.16, o[1] + (q - o[1]) * 0.98]), 0.017, i % 2 ? INK : 'rgba(255,210,226,.85)'); }
  // Corsage, bras levés qui tiennent le volant.
  d.curve([[-0.19, 0.2], [-0.17, 0.5], [-0.25, 0.68], [0, 0.72], [0.25, 0.68], [0.17, 0.5], [0.17, 0.2]], true).fill('#f7ead0').stroke(INK, 0.035);
  for (let i = 0; i < 5; i++) for (const q of [-1, 1]) cut(d, [[q * 0.03, 0.62 - i * 0.075], [q * 0.12, 0.6 - i * 0.075], [q * 0.17, 0.54 - i * 0.07]], 0.026, INK);
  d.path([[-0.2, 0.26], [0.18, 0.26]]).stroke(INK, 0.1).stroke(TURQ, 0.065);
  bone(d, [-0.24, 0.62], [-0.56, 0.42], 0.05); bone(d, [-0.56, 0.42], [-0.92, 0.6], 0.045); bone(d, [0.24, 0.62], [0.55, 0.78], 0.05); bone(d, [0.55, 0.78], [0.82, 1.08], 0.045);
  d.curve([[-0.92, 0.6], [-1.06, 0.3], [-0.98, -0.02], [-0.9, -0.22]]).stroke(INK, 0.06).stroke(MAG, 0.035);
  // Mouchoir au vent.
  d.curve([[0.82, 1.1], [1.02, 1.32], [1.28, 1.2], [1.2, 1.04], [1.36, 0.92], [1.06, 0.98]], true).fill(YELLOW).stroke(INK, 0.035); cut(d, [[0.88, 1.12], [1.06, 1.18], [1.22, 1.12]], 0.02, INK);
  // Tête, tresses, couronne de rubans.
  for (const q of [-1, 1]) for (let i = 0; i < 6; i++) d.oval(q * (0.24 + 0.03 * i), 0.9 - 0.09 * i, 0.055, 0.05).fill(INK).stroke(i % 2 ? RED : TURQ, 0.014);
  skull(d, 0, 1, 0.3, 0.1);
  for (const [a, r, t] of [[2.55, 0.1, 0], [2.05, 0.125, 1], [1.57, 0.14, 2], [1.08, 0.125, 3], [0.6, 0.1, 4]]) carnation(d, 0.32 * Math.cos(a) + 0.02, 1.08 + 0.3 * Math.sin(a), r, t);
  g.restore();
}
/** Le danseur : chapeau levé, gilet brodé, un genou haut. */
function charro(d, x, y, s, m) {
  const { g } = d;
  g.save(); g.translate(x, y); g.scale(m * s, s);
  // Jambes : pantalon noir à passants d'or.
  const leg = (pts) => { d.path(pts).stroke(PAPER, 0.3); d.path(pts).stroke(INK, 0.26); for (let i = 1; i < pts.length; i++) for (let j = 0; j < 6; j++) { const t = (j + 0.5) / 6, a = pts[i - 1], b = pts[i]; d.disc(a[0] + (b[0] - a[0]) * t + 0.05, a[1] + (b[1] - a[1]) * t, 0.022).fill(YELLOW); } };
  leg([[-0.09, -0.02], [-0.2, -0.46], [-0.16, -0.9]]); leg([[0.1, -0.02], [0.46, -0.24], [0.36, -0.66]]);
  for (const [a, b, r] of [[-0.12, -1, 0], [0.42, -0.76, -0.4]]) d.oval(a, b, 0.2, 0.09, r).fill('#6d2f14').stroke(INK, 0.04);
  d.curve([[-0.2, -0.04], [-0.24, 0.4], [-0.32, 0.64], [0, 0.72], [0.32, 0.64], [0.24, 0.4], [0.22, -0.04]], true).fill('#f7ead0').stroke(INK, 0.04);
  for (let i = 0; i < 5; i++) for (const q of [-1, 1]) cut(d, [[q * 0.02, 0.58 - i * 0.1], [q * 0.1, 0.56 - i * 0.1], [q * 0.17, 0.49 - i * 0.1]], 0.03, INK);
  for (const q of [-1, 1]) { d.curve([[q * 0.36, 0.64], [q * 0.12, 0.7], [q * 0.17, 0.3], [q * 0.16, -0.02], [q * 0.28, -0.02], [q * 0.29, 0.36]], true).fill(BLUE).stroke(INK, 0.035); d.curve([[q * 0.14, 0.62], [q * 0.19, 0.3], [q * 0.18, 0.02]]).stroke(YELLOW, 0.022); d.star(q * 0.255, 0.32, 0.05, 6).fill(YELLOW); }
  d.path([[-0.27, 0.0], [0.27, 0.0]]).stroke(INK, 0.13).stroke(RED, 0.09); d.curve([[-0.26, 0], [-0.42, -0.2], [-0.36, -0.4]]).stroke(INK, 0.1).stroke(RED, 0.06);
  bone(d, [0.33, 0.6], [0.66, 0.72], 0.055); bone(d, [0.66, 0.72], [0.72, 1.14], 0.05); bone(d, [-0.33, 0.6], [-0.66, 0.4], 0.055); bone(d, [-0.66, 0.4], [-0.34, 0.12], 0.05);
  d.path([[-0.15, 0.7], [0, 0.6], [0.15, 0.7], [0, 0.66]], true).fill(MAG).stroke(INK, 0.03);
  skull(d, 0, 0.98, 0.3, -0.08, { eyes: TURQ, brow: MAG });
  d.curve([[-0.2, 0.83], [0, 0.88], [0.2, 0.83]]).stroke(INK, 0.045);
  // Le chapeau, brandi.
  g.save(); g.translate(0.8, 1.3); g.rotate(-0.42);
  d.oval(0, 0, 0.52, 0.16).fill('#8a5a22').stroke(INK, 0.04); d.oval(0, 0.02, 0.43, 0.105).stroke(YELLOW, 0.022); d.curve([[-0.19, 0.03], [-0.13, 0.36], [0, 0.42], [0.13, 0.36], [0.19, 0.03]], true).fill('#a8702c').stroke(INK, 0.035); d.curve([[-0.19, 0.08], [0, 0.03], [0.19, 0.08]]).stroke(MAG, 0.055); for (let i = 0; i < 6; i++) cut(d, [[0.03 + i * 0.022, 0.1], [0.02 + i * 0.018, 0.33]], 0.013, INK);
  g.restore(); g.restore();
}

/** Le cœur de l'œillet : fleurons en spirale. Sur le plateau et sur les quartiers de la fenêtre. */
export function heart(d) {
  const [x, y] = C, r = 0.0515;
  d.g.save(); d.disc(x, y, r); d.g.clip();
  d.disc(x, y, r).fill('#7a1a08');
  for (let i = 150; i >= 0; i--) {
    const a = i * 2.39996, q = r * 0.99 * Math.sqrt(i / 150), s = 0.0036 + 0.0052 * (q / r), t = q / r, p = (u, v) => [x + (q + u * s) * Math.cos(a) - v * s * Math.sin(a), y + (q + u * s) * Math.sin(a) + v * s * Math.cos(a)];
    d.path([p(-0.9, 0), p(0.2, -0.78), p(0.75, -0.55), p(0.62, -0.2), p(1, 0), p(0.62, 0.2), p(0.75, 0.55), p(0.2, 0.78)], true).fill(t > 0.72 ? (i % 2 ? '#e8620c' : ORANGE) : t > 0.36 ? (i % 2 ? ORANGE : YELLOW) : i % 2 ? YELLOW : '#ffe08a').stroke('#5a1206', 0.0004);
    d.path([p(-0.4, 0), p(0.55, 0)]).stroke('rgba(120,30,6,.75)', 0.0004);
  }
  d.glow(x, y, r * 0.42, 'rgba(255,240,170,.7)', 'rgba(255,220,120,0)');
  d.g.restore();
}

/** Plaques : contre-pentes de papier découpé, plancher de l'autre monde. */
export const plastics = () => {
  const d = new Draw({ height: 4096, ink: INK, cream: PAPER, font: FONT, seed: 5 }), { g } = d;
  g.fillStyle = MAG; g.fillRect(0, 0, W, 1.3);
  for (const m of [(x) => x, mirror]) {
    // Papier picado : jours en losanges et en rosaces.
    for (let i = 0; i < 12; i++) for (let j = 0; j < 26; j++) { const x = m(0.006 + i * 0.0105 + (j % 2) * 0.00525), y = 0.18 + j * 0.0105; if ((i + j) % 3) d.star(x, y, 0.0026, 4, Math.PI / 2, 0.45).fill('#7a0a3c'); else d.disc(x, y, 0.0016).fill('#7a0a3c'); }
    const x = m(X(-0.1255)), y = 0.262;
    d.disc(x, y, 0.0275).fill(INK); d.rays(x, y, 20, 0.026, [TURQ, '#0c6470']); carnation(d, x, y, 0.0195, m === mirror ? 0.3 : 0);
  }
  // Plancher haut : une rosace d'œillets sur fond de nuit turquoise.
  const D = DECK, w = D.x1 - D.x0, h = D.y1 - D.y0, cx = (D.x0 + D.x1) / 2, cy = D.y0 + h * 0.615;
  g.save(); d.path([[D.x0 - 0.004, D.y0 - 0.004], [D.x1 + 0.004, D.y0 - 0.004], [D.x1 + 0.004, D.y1 + 0.004], [D.x0 - 0.004, D.y1 + 0.004]], true); g.clip();
  g.fillStyle = '#0b4a57'; g.fillRect(D.x0 - 0.01, D.y0 - 0.01, w + 0.02, h + 0.02);
  for (let i = 0; i < 64; i++) cut(d, ray(cx, cy, (i * TAU) / 64, 0.045 + 0.006 * (i % 2), 0.16, 5, 0.05), i % 2 ? 0.0022 : 0.0034, i % 2 ? '#5fd0c8' : '#08303c');
  d.disc(cx, cy, 0.0475).fill(INK).disc(cx, cy, 0.046).fill(MAG);
  for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12; carnation(d, cx + 0.0385 * Math.cos(a), cy + 0.0385 * Math.sin(a), 0.0088, a); }
  d.disc(cx, cy, 0.0285).fill(INK).disc(cx, cy, 0.0272).fill('#0c6470'); skull(d, cx, cy + 0.0005, 0.0215);
  d.path([[D.x0 + 0.003, D.y0 + 0.003], [D.x1 - 0.003, D.y0 + 0.003], [D.x1 - 0.003, D.y1 - 0.003], [D.x0 + 0.003, D.y1 - 0.003]], true).stroke(INK, 0.005).stroke(YELLOW, 0.0018);
  d.text('L’AUTRE MONDE', cx, D.y0 + 0.0715, 0.0062, PAPER, { spacing: 0.0008 });
  for (const s of [-1, 1]) { d.curve([[cx + s * 0.062, D.y1 - 0.02], [cx + s * 0.05, D.y1 - 0.012], [cx + s * 0.03, D.y1 - 0.016]]).stroke(YELLOW, 0.0016); carnation(d, cx + s * 0.058, D.y1 - 0.0155, 0.0062, s); }
  g.restore();
  return d.canvas;
};

export function art() {
  const d = new Draw({ ink: INK, cream: PAPER, line: YELLOW, lane: PLUM, seed: 29, font: FONT }), { g } = d;
  const sx = SKULL.x, sy = 0.765;
  // Aplats au tampon : nuit prune en bas, magenta autour du crâne, turquoise au fond.
  d.sky([[0, '#2a0d2c'], [0.22, '#3a1040'], [0.42, '#5a1450'], [0.55, '#7a1650'], [0.68, '#2c2a58'], [0.82, '#0e4358'], [1, '#0a2c44']]);
  for (const [u, y, r, c] of [[-0.008, 0.76, 0.27, 'rgba(240,96,40,.62)'], [0, 0.44, 0.24, 'rgba(214,30,104,.42)'], [-0.2, 0.5, 0.17, 'rgba(18,143,152,.5)'], [0.2, 0.5, 0.17, 'rgba(18,143,152,.5)'], [0.02, 1.1, 0.2, 'rgba(24,150,160,.45)']]) d.glow(X(u), y, r, c);
  // Rayons gravés : le crâne éclaire toute la planche.
  const N = 168;
  for (let i = 0; i < N; i++) {
    const a = (i * TAU) / N, far = 0.78 + 0.1 * Math.sin(i * 2.7);
    cut(d, ray(sx, sy, a, 0.085 + 0.02 * (i % 3), far, 9, 0.02 * Math.sin(i * 1.9)), i % 2 ? 0.0074 : 0.0046, i % 2 ? INK : 'rgba(18,10,16,.72)');
    if (i % 2) cut(d, ray(sx, sy, a + 0.012, 0.12 + 0.05 * d.rnd(), 0.25 + 0.3 * d.rnd(), 6), 0.0013, 'rgba(255,214,150,.72)');
  }
  // Tailles courbes : le vent de la nuit, entre les rayons.
  for (let i = 0; i < 900; i++) { const a = d.rnd() * TAU, r = 0.16 + 0.62 * Math.sqrt(d.rnd()), x = sx + r * Math.cos(a), y = sy + r * Math.sin(a); if (x < 0 || x > W || y < 0.24 || y > 1.23) continue; const l = 0.004 + 0.01 * d.rnd(); cut(d, [-1, 0, 1].map((t) => { const b = a + (t * l) / r; return [sx + (r + 0.002 * (1 - t * t)) * Math.cos(b), sy + (r + 0.002 * (1 - t * t)) * Math.sin(b)]; }), 0.0011, ['rgba(244,228,193,.55)', 'rgba(255,176,70,.6)', 'rgba(94,208,200,.55)'][i % 3]); }

  // Le panthéon, au fond : trois collines, croix et cierges.
  const hills = [[1.02, 0.03, BLUE, 5], [0.95, 0.028, '#123048', 3.4], [0.885, 0.022, '#2a1638', 4.4]];
  hills.forEach(([y0, h, c, f], j) => {
    const top = (x) => y0 + h * Math.sin(x * f * 2.4 + j * 1.7) + h * 0.5 * Math.sin(x * f * 5 + j), low = y0 - 0.085;
    const P = Array.from({ length: 41 }, (_, i) => [(i * W) / 40, top((i * W) / 40)]);
    d.path([...P, [W, low], [0, low]], true).fill(c); d.path(P).stroke(INK, 0.0042).stroke(PAPER, 0.0011);
    for (let i = 0; i < 150; i++) { const x = d.rnd() * W, y = top(x) - 0.004 - 0.07 * d.rnd() ** 1.4; cut(d, [[x - 0.008, y - 0.003], [x, y], [x + 0.009, y - 0.0035]], 0.0011, 'rgba(244,228,193,.42)'); }
    for (let i = 0; i < 11; i++) { const x = 0.03 + ((i + 0.3 * d.rnd()) * (W - 0.09)) / 11, y = top(x) - 0.002, s = 0.0105 + 0.003 * d.rnd(); d.path([[x, y - 0.003], [x, y + s]]).stroke(INK, 0.0052).stroke(PAPER, 0.0027); d.path([[x - s * 0.36, y + s * 0.62], [x + s * 0.36, y + s * 0.62]]).stroke(INK, 0.0052).stroke(PAPER, 0.0027); d.glow(x + 0.008, y + 0.003, 0.011, 'rgba(255,180,70,.85)', 'rgba(255,150,40,0)'); d.oval(x + 0.008, y + 0.004, 0.0009, 0.0024).fill('#fff2c0'); }
  });

  // Le chemin de pétales : du médaillon au crâne, en lacets, puis vers le pont et la calle.
  const trail = (pts, w, n, dense = 1) => {
    const P = []; for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < 24; j++) { const t = j / 24, [a, b, c, e] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]], f = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * t ** 3); P.push([f(0), f(1)]); }
    d.path(P).stroke(INK, w * 1.22).stroke('#a83c08', w);
    for (let i = 0; i < n; i++) { const [x, y] = P[Math.floor(d.rnd() * P.length)], u = (d.rnd() - 0.5) * w * 1.14, a = d.rnd() * TAU, s = 0.0024 + 0.0024 * d.rnd(), px = x + u, py = y + (d.rnd() - 0.5) * 0.008; d.oval(px, py, s, s * 0.56, a).fill([ORANGE, YELLOW, '#e0600c', '#ffd46a'][Math.floor(d.rnd() * 4)]).stroke('rgba(60,10,4,.75)', 0.0004); if (i % 3 === 0) d.path([[px - s * 0.6 * Math.cos(a), py - s * 0.6 * Math.sin(a)], [px + s * 0.5 * Math.cos(a), py + s * 0.5 * Math.sin(a)]]).stroke('rgba(120,30,4,.8)', 0.0004); }
    void dense;
  };
  trail([[AXIS, 0.5], [X(0.02), 0.545], [X(0.012), 0.6], [X(-0.02), 0.645], [sx, 0.735]], 0.046, 2300);
  trail([[X(-0.06), 0.53], [X(-0.085), 0.57], [X(-0.0935), 0.62], [X(-0.0955), 0.72]], 0.026, 700);

  // Les danseurs, de part et d'autre.
  dancer(d, X(-0.1475), 0.4835, 0.0475, 1); charro(d, X(0.157), 0.4925, 0.0455, -1);

  // Bas de table : le parvis, dalles de pierre et tapis de sciure à motifs.
  g.save(); d.path([[0, 0], [W, 0], [W, 0.245], [AXIS + 0.14, 0.282], [AXIS, 0.292], [AXIS - 0.14, 0.282], [0, 0.245]], true); g.clip();
  g.fillStyle = PLUM; g.fillRect(0, 0, W, 0.3);
  for (let j = 0; j < 11; j++) for (let i = -10; i <= 10; i++) { const x = AXIS + (i + (j % 2) * 0.5) * 0.03, y = 0.012 + j * 0.027; d.path([[x - 0.0142, y], [x, y + 0.0128], [x + 0.0142, y], [x, y - 0.0128]], true).fill([MAG, TURQ, '#8a1450', '#0c5f6c'][(i + 40 + j * 2) % 4]).stroke(INK, 0.0014); if ((i + j) % 2) carnation(d, x, y, 0.0062, i); else { d.star(x, y, 0.0062, 8, 0, 0.5).fill(PAPER); d.disc(x, y, 0.0021).fill(MAG); } }
  g.restore();
  const edge = [[0, 0.245], [AXIS - 0.14, 0.282], [AXIS, 0.292], [AXIS + 0.14, 0.282], [W, 0.245]];
  d.curve(edge).stroke(INK, 0.0125).stroke(YELLOW, 0.0095).stroke(INK, 0.0068).stroke(MAG, 0.0048);

  // Médaillon : un grand œillet, son cœur est la fenêtre.
  const [cx, cy] = C;
  for (const [R, n, a, b, o] of [[0.1345, 24, ORANGE, '#e8620c', 0], [0.1245, 24, YELLOW, ORANGE, 0.5]]) for (let i = 0; i < n; i++) {
    const q = ((i + o) * TAU) / n, w = (Math.PI / n) * 1.12, p = (s, t) => [cx + s * Math.cos(q + t * w), cy + s * Math.sin(q + t * w)];
    d.path([p(0.1, -0.7), p(R * 0.93, -0.98), p(R * 0.985, -0.6), p(R * 0.95, -0.3), p(R, 0), p(R * 0.95, 0.3), p(R * 0.985, 0.6), p(R * 0.93, 0.98), p(0.1, 0.7)], true).fill(i % 2 ? a : b).stroke(INK, 0.0017);
    for (const t of [-0.5, 0, 0.5]) cut(d, [p(0.112, t * 0.8), p(0.122, t * 0.9), p(R * 0.955, t)], 0.0012, INK);
  }
  d.rings(cx, cy, [[0.1125, INK], [0.111, YELLOW], [0.109, INK], [0.108, '#8a0f4c'], [0.0862, INK], [0.085, YELLOW], [0.0832, INK]]);
  for (let i = 0; i < 60; i++) { const a = (i * TAU) / 60; if (Math.sin(a) > 0.35) continue; if (i % 2) d.star(cx + 0.097 * Math.cos(a), cy + 0.097 * Math.sin(a), 0.0048, 4, a, 0.4).fill(PAPER); else d.disc(cx + 0.097 * Math.cos(a), cy + 0.097 * Math.sin(a), 0.0017).fill(YELLOW); }
  for (const [R, n, a, b, o] of [[0.0825, 20, '#e8620c', ORANGE, 0], [0.069, 16, ORANGE, YELLOW, 0.5]]) for (let i = 0; i < n; i++) { const q = ((i + o) * TAU) / n, w = (Math.PI / n) * 1.1, p = (s, t) => [cx + s * Math.cos(q + t * w), cy + s * Math.sin(q + t * w)]; d.path([p(0.045, -0.7), p(R * 0.9, -0.95), p(R * 0.98, -0.5), p(R * 0.94, -0.2), p(R, 0.05), p(R * 0.94, 0.3), p(R * 0.98, 0.6), p(R * 0.9, 0.95), p(0.045, 0.7)], true).fill(i % 2 ? a : b).stroke(INK, 0.0012); cut(d, [p(0.053, 0), p(R * 0.8, 0.02), p(R * 0.92, 0.02)], 0.0014, INK); }
  d.disc(cx, cy, 0.0535).fill(INK);
  heart(d);

  d.bottom();
  // La calle : pavés et flèches.
  d.lane([[0.5265, 0.69], [0.5265, 0.92]], 0.034); d.chevrons(0.5265, 0.755, 0.9, 4, YELLOW);
  // L'allée entre les rampes : dalles et bougies.
  d.lane([[X(-0.151), 0.648], [X(-0.151), 0.86]], 0.042); for (let i = 0; i < 7; i++) { const y = 0.664 + i * 0.027; for (const s of [-1, 1]) { d.glow(X(-0.151) + s * 0.0145, y + 0.002, 0.008, 'rgba(255,180,70,.8)', 'rgba(255,150,40,0)'); d.oval(X(-0.151) + s * 0.0145, y + 0.002, 0.0011, 0.0028).fill('#fff2c0'); } d.path([[X(-0.151) - 0.008, y], [X(-0.151), y + 0.0085], [X(-0.151) + 0.008, y]]).stroke(ORANGE, 0.0028); }
  // La gueule du crâne, l'estampille de la Catrina, le pied du château, l'autel.
  d.disc(sx, 0.7, 0.05).fill(INK).disc(sx, 0.7, 0.0475).fill(MAG); for (let i = 0; i < 26; i++) { const a = Math.PI + ((i + 0.5) * Math.PI) / 26; cut(d, ray(sx, 0.7, a, 0.026, 0.045, 4), 0.0036, i % 2 ? INK : PAPER); }
  d.hole(sx, SKULL.y, SKULL.r, '#3a0618');
  { const { x, y } = CATRINA; d.rings(x, y, [[0.0555, INK], [0.054, YELLOW], [0.0522, INK], [0.051, '#4a1a6a']]); for (let i = 0; i < 28; i++) cut(d, ray(x, y, (i * TAU) / 28, 0.021, 0.05, 6, 0.75), i % 2 ? 0.0052 : 0.0022, i % 2 ? VIOLETS[0] : PAPER); d.rings(x, y, [[0.0225, INK], [0.0212, YELLOW], [0.0195, INK]]); }
  { const { x, y } = TOWER; d.rings(x, y, [[0.044, INK], [0.0425, YELLOW], [0.0405, INK]]).rays(x, y, 16, 0.0395, [RED, '#4a0a18']); d.rays(x, y, 8, 0.028, [YELLOW, ORANGE], 0.2); }
  BUMPERS.forEach((b, i) => d.bumper(b, 0.0235, [MAG, '#a8480a', '#0c5f6c'][i]));
  d.slot([ALTAR.x0 + 0.002, ALTAR.y - 0.004], [ALTAR.x1 - 0.002, ALTAR.y - 0.004]);
  // Les musiciens : un cartouche au pied de chacun.
  d.banner('LA FÊTE DES MORTS', 0.243, 0.078, 0.0105, 1.6, { fill: INK, edge: YELLOW, size: 0.0076, spacing: 0.0006 });
  // Étiquettes : cartouches d'encre à filet d'or, taillés à la longueur du mot.
  const NAMES = {
    'fleche-castillo': 'CHÂTEAU', 'fleche-allee': 'L’ALLÉE', 'fleche-petales': 'PÉTALES', 'fleche-crane': 'LE CRÂNE', 'fleche-robe': 'CATRINA', 'fleche-offrande': 'L’AUTEL', 'fleche-orbite-d': 'LA CALLE',
    'mission-1': 'OFFRANDE', 'mission-2': 'COMPARSA', 'mission-3': 'FLEURS', 'mission-4': 'TAMBOURS', 'mission-5': 'COPAL', 'mission-6': 'VILLAGE', cap: 'MISSION', extra: 'BILLE EN PLUS',
  };
  for (const q of INSERTS) {
    const t = NAMES[q.name]; if (!t) continue;
    const far = q.arrow === undefined, h = 0.0042, x = q.x, y = q.y + (far ? 0.0142 : -0.0182);
    g.save(); g.font = `bold 100px ${FONT}`; const w = (g.measureText(t).width * h) / 72 / 2 + 0.0003 * t.length / 2 + 0.0024; g.restore();
    d.path([[x - w, y - 0.0036], [x + w, y - 0.0036], [x + w + 0.0024, y], [x + w, y + 0.0036], [x - w, y + 0.0036], [x - w - 0.0024, y]], true).fill(INK).stroke(INK, 0.0022).stroke(YELLOW, 0.0008);
    d.text(t, x, y, h, PAPER, { spacing: 0.0003, edge: 0 });
  }
  d.inserts(INSERTS, { 'oeil-2': ['VEILLÉE', 0, -0.0112, 0.0042], relance: ['RELANCE', 0, -0.018, 0.0052] });
  return d.grain(16000).canvas;
}
const VIOLETS = ['#a06cd0'];
