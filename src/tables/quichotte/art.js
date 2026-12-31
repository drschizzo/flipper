// Illustration : une seule grande gravure. Le soleil se lève sur les blés, le chevalier et l'écuyer vont à lui, chacun sur sa
// colline ; au-dessus, un ciel taillé au burin où les nuages prennent des bras. Encre sépia, ocre, garance, bleu dur.
import { AXIS, H, W, X, mirror } from '../../kit/cabinet.js';
import { Draw, plasticsArt } from '../../view/draw.js';
import { FLOCK, INN, LANCE, MILL, MILLS, SANCHO } from './plan.js';
import { C, INSERTS } from './look.js';

const INK = '#2e1a0e', CREAM = '#f7e9c6', OCHRE = '#c98a35', GOLD = '#e8b64e', MADDER = '#a5301f', BLUE = '#2b62ab', NIGHT = '#17386e';
export const FONT = '"Hoefler Text", "Goudy Old Style", Garamond, "Iowan Old Style", Georgia, serif';

/** Burin : des tailles parallèles dont la largeur suit la valeur `tone(x, y)` (0 clair, 1 noir), dans le tracé courant. */
export function engrave(d, [x0, y0, x1, y1], { gap = 0.0016, turn = 0, tone, color = INK, step = 0.004, wave = 0 }) {
  const { g } = d, c = Math.cos(turn), s = Math.sin(turn), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2, n = Math.ceil((2 * R) / gap), m = Math.ceil((2 * R) / step);
  g.fillStyle = color;
  for (let i = 0; i <= n; i++) {
    const v = -R + i * gap; let run = [];
    const flush = () => { if (run.length > 1) { g.beginPath(); run.forEach(([x, y, w], k) => g[k ? 'lineTo' : 'moveTo'](x - s * w, y + c * w)); for (let k = run.length - 1; k >= 0; k--) { const [x, y, w] = run[k]; g.lineTo(x + s * w, y - c * w); } g.closePath(); g.fill(); } run = []; };
    for (let j = 0; j <= m; j++) {
      const u = -R + j * step, q = v + (wave ? wave * Math.sin(u * 55 + v * 23) : 0), x = cx + u * c - q * s, y = cy + u * s + q * c;
      if (x < x0 - step || x > x1 + step || y < y0 - step || y > y1 + step) { flush(); continue; }
      const t = tone(x, y);
      if (t < 0.05) { flush(); continue; }
      run.push([x, y, gap * 0.46 * Math.min(1, t)]);
    }
    flush();
  }
}
const inside = (d, path, draw) => { d.g.save(); path(); d.g.clip(); draw(); d.g.restore(); };
const noise = (x, y) => Math.sin(x * 41 + 3 * Math.sin(y * 27)) * 0.5 + Math.sin(y * 63 + x * 38) * 0.3 + Math.sin(x * 117 - y * 96) * 0.2;

/** Nuages : des boules serrées ; la valeur tombe où elles prennent le soleil. */
const PUFFS = [];
const cloud = (x, y, s, list) => { for (const [a, b, r] of list) PUFFS.push([x + a * s, y + b * s, r * s]); };
const CUMULUS = [[-1.3, 0, 0.42], [-0.85, 0.28, 0.55], [-0.3, 0.5, 0.66], [0.32, 0.36, 0.6], [0.85, 0.16, 0.5], [1.3, -0.02, 0.36], [-0.4, 0, 0.5], [0.4, -0.05, 0.5]];

/** Un moulin de papier, au loin. */
function windmill(d, x, y, s, turn) {
  const { g } = d;
  g.save(); g.translate(x, y); g.scale(s, s);
  const body = [[-0.3, 0], [-0.23, 0.72], [0.23, 0.72], [0.3, 0]];
  d.path(body, true).fill('#f6ecd4').stroke(INK, 0.045);
  inside(d, () => d.path(body, true), () => { for (let i = 0; i < 9; i++) d.path([[0.3 - i * 0.034, 0], [0.24 - i * 0.03, 0.72]]).stroke(INK, 0.018 * (1 - i / 10)); g.fillStyle = BLUE; g.fillRect(-0.4, 0, 0.8, 0.12); });
  d.path([[-0.28, 0.72], [0, 1.06], [0.28, 0.72]], true).fill('#6b4326').stroke(INK, 0.045);
  d.path([[-0.07, 0.12], [-0.07, 0.3], [0.07, 0.3], [0.07, 0.12]], true).fill(INK);
  g.translate(0, 0.8); g.rotate(turn);
  for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); d.path([[0, 0], [0.86, 0]]).stroke(INK, 0.05); d.path([[0.2, 0], [0.2, 0.2], [0.86, 0.2], [0.86, 0]], true).fill('#f3e4c0').stroke(INK, 0.03); for (let j = 1; j < 6; j++) d.path([[0.2 + j * 0.11, 0], [0.2 + j * 0.11, 0.2]]).stroke(INK, 0.018); }
  g.restore();
}

const limb = (d, pts, w0, w1, fill) => { const n = pts.length - 1; for (const [k, c] of [[0.05, INK], [0, fill]]) for (let i = 0; i < n; i++) { const a = w0 + ((w1 - w0) * i) / n, b = w0 + ((w1 - w0) * (i + 1)) / n; for (let j = 0; j <= 6; j++) { const t = j / 6; d.disc(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t, a + (b - a) * t + k * 0.6).fill(c); } } };
/** Rossinante et son chevalier, tournés vers la droite ; `s` : longueur du corps. */
function knight(d, x, y, s) {
  const { g } = d, hide = '#e4d6b8', shade = '#c4ad84', steel = '#cfd6da';
  g.save(); g.translate(x, y); g.scale(s, s);
  // Jambes de l'autre côté.
  limb(d, [[0.3, -0.05], [0.5, -0.32], [0.42, -0.6]], 0.075, 0.034, shade); limb(d, [[-0.34, 0], [-0.2, -0.34], [-0.34, -0.58], [-0.28, -0.84]], 0.1, 0.034, shade);
  d.curve([[-0.52, 0.16], [-0.72, 0.02], [-0.74, -0.32], [-0.64, -0.56]]).stroke(INK, 0.13).stroke('#8a6a44', 0.085);
  const body = [[-0.54, 0.02], [-0.47, 0.2], [-0.2, 0.17], [0.08, 0.12], [0.3, 0.2], [0.47, 0.46], [0.6, 0.72], [0.7, 0.86], [0.76, 0.74], [0.96, 0.54], [1.03, 0.42], [0.95, 0.34], [0.78, 0.46], [0.68, 0.44], [0.58, 0.18], [0.5, -0.06], [0.28, -0.16], [-0.06, -0.09], [-0.32, -0.1]];
  d.curve(body, true).stroke(INK, 0.07).fill(hide);
  inside(d, () => d.curve(body, true), () => {
    engrave(d, [-0.6, -0.2, 1.1, 0.9], { gap: 0.034, turn: 1.1, step: 0.05, tone: (a, b) => 0.18 + 0.75 * Math.max(0, 0.16 - b + 0.55 * Math.max(0, a - 0.3)) * 2.1 });
    for (let i = 0; i < 6; i++) d.curve([[-0.16 + i * 0.075, 0.1], [-0.12 + i * 0.075, 0], [-0.17 + i * 0.075, -0.1]]).stroke(INK, 0.018);
  });
  for (let i = 0; i < 8; i++) d.curve([[0.68 - i * 0.05, 0.84 - i * 0.085], [0.58 - i * 0.05, 0.78 - i * 0.09], [0.52 - i * 0.045, 0.62 - i * 0.07]]).stroke('#6d4a2a', 0.035);
  d.disc(0.79, 0.62, 0.026).fill(INK); d.path([[0.99, 0.5], [0.78, 0.55], [0.7, 0.74]]).stroke(MADDER, 0.028); d.path([[0.95, 0.44], [0.6, 0.38], [0.2, 0.42]]).stroke(MADDER, 0.02);
  limb(d, [[0.4, -0.06], [0.42, -0.42], [0.4, -0.72], [0.47, -0.84]], 0.085, 0.035, hide); limb(d, [[-0.42, 0.02], [-0.46, -0.32], [-0.58, -0.52], [-0.52, -0.84]], 0.12, 0.035, hide);
  // Housse, jambe, corselet.
  d.curve([[-0.26, 0.2], [0.18, 0.17], [0.2, -0.12], [0, -0.17], [-0.24, -0.1]], true).fill(MADDER).stroke(INK, 0.03); d.curve([[-0.22, -0.07], [0, -0.13], [0.18, -0.08]]).stroke(GOLD, 0.025);
  d.path([[0.2, 0.08], [0.64, 1.98]]).stroke(INK, 0.062).stroke('#a8713a', 0.034); d.path([[0.605, 1.9], [0.7, 2.18], [0.69, 1.88]], true).fill(steel).stroke(INK, 0.025);
  d.curve([[0.6, 1.8], [0.38, 1.76], [0.24, 1.86], [0.06, 1.76], [0.2, 1.7], [0.36, 1.6], [0.56, 1.62]], true).fill(MADDER).stroke(INK, 0.026);
  limb(d, [[0, 0.26], [0.22, 0.04], [0.14, -0.34]], 0.095, 0.05, steel); d.path([[0.08, -0.36], [0.28, -0.38]]).stroke(INK, 0.07);
  const chest = [[-0.12, 0.24], [-0.15, 0.55], [-0.08, 0.8], [0.12, 0.82], [0.2, 0.58], [0.13, 0.24]];
  d.curve(chest, true).stroke(INK, 0.06).fill(steel);
  inside(d, () => d.curve(chest, true), () => engrave(d, [-0.2, 0.2, 0.25, 0.85], { gap: 0.03, turn: 0.1, step: 0.03, tone: (a) => 0.15 + 0.8 * Math.max(0, -a * 4) }));
  limb(d, [[0.08, 0.74], [0.2, 0.52], [0.34, 0.62]], 0.06, 0.042, steel);
  d.oval(-0.1, 0.52, 0.18, 0.23, 0.12).fill('#8a4a22').stroke(INK, 0.045); d.oval(-0.1, 0.52, 0.12, 0.165, 0.12).stroke(GOLD, 0.024); d.star(-0.1, 0.52, 0.09, 4).fill(GOLD);
  // Le visage long, la barbe en pointe, le plat à barbe.
  d.curve([[-0.02, 0.9], [-0.05, 1.12], [0.06, 1.2], [0.17, 1.12], [0.2, 1.03], [0.17, 0.96], [0.22, 0.78], [0.08, 0.86]], true).fill('#e6c39a').stroke(INK, 0.032);
  d.curve([[0.06, 0.94], [0.19, 0.95], [0.26, 0.7], [0.1, 0.84]], true).fill('#b9b0a2').stroke(INK, 0.022); d.curve([[0.1, 1], [0.2, 0.99], [0.29, 1.04]]).stroke('#8a8074', 0.035); d.disc(0.12, 1.08, 0.018).fill(INK);
  d.curve([[-0.18, 1.12], [-0.06, 1.16], [0.1, 1.16], [0.3, 1.1], [0.2, 1.2], [0.12, 1.32], [0, 1.32], [-0.08, 1.22]], true).fill(GOLD).stroke(INK, 0.034);
  g.restore();
}
/** Sancho sur son grison, tournés vers la gauche. */
function squire(d, x, y, s) {
  const { g } = d, hide = '#b7aa98', shade = '#93836c';
  g.save(); g.translate(x, y); g.scale(-s, s);
  limb(d, [[0.26, -0.05], [0.32, -0.36], [0.28, -0.6]], 0.075, 0.04, shade); limb(d, [[-0.3, 0], [-0.2, -0.32], [-0.28, -0.6]], 0.1, 0.042, shade);
  d.curve([[-0.5, 0.12], [-0.62, -0.05], [-0.62, -0.3]]).stroke(INK, 0.06); d.disc(-0.62, -0.34, 0.055).fill('#4a3524');
  const body = [[-0.5, 0], [-0.44, 0.2], [-0.1, 0.19], [0.2, 0.2], [0.38, 0.36], [0.5, 0.56], [0.62, 0.58], [0.88, 0.32], [0.87, 0.2], [0.76, 0.19], [0.6, 0.3], [0.52, 0.12], [0.42, -0.12], [0.1, -0.2], [-0.28, -0.17]];
  d.curve(body, true).stroke(INK, 0.07).fill(hide);
  inside(d, () => d.curve(body, true), () => engrave(d, [-0.6, -0.25, 0.95, 0.65], { gap: 0.034, turn: 1.2, step: 0.05, tone: (a, b) => 0.2 + 1.5 * Math.max(0, 0.14 - b + 0.5 * Math.max(0, a - 0.3)) }));
  for (const [a, b] of [[0.5, 0.92], [0.6, 0.94]]) d.curve([[a - 0.06, 0.54], [b - 0.5 + (a - 0.5) * 2, 0.76], [a + 0.02, 0.93], [a + 0.05, 0.56]], true).fill(hide).stroke(INK, 0.03);
  d.disc(0.67, 0.42, 0.024).fill(INK); d.oval(0.86, 0.25, 0.06, 0.075, 0.6).fill('#e4d9c4').stroke(INK, 0.02);
  limb(d, [[0.34, -0.08], [0.36, -0.42], [0.36, -0.66]], 0.085, 0.045, hide); limb(d, [[-0.4, 0], [-0.4, -0.32], [-0.48, -0.46], [-0.42, -0.66]], 0.115, 0.045, hide);
  // Besace, outre, le gros homme.
  d.curve([[-0.36, 0.22], [-0.14, 0.2], [-0.12, -0.12], [-0.38, -0.1]], true).fill('#c98a35').stroke(INK, 0.034); for (let i = 0; i < 4; i++) d.path([[-0.36, 0.13 - i * 0.06], [-0.13, 0.12 - i * 0.06]]).stroke(i % 2 ? MADDER : CREAM, 0.018);
  limb(d, [[0.06, 0.24], [0.28, 0.06], [0.24, -0.26]], 0.12, 0.065, '#7a5230'); d.path([[0.2, -0.3], [0.4, -0.3]]).stroke(INK, 0.085);
  const belly = [[-0.2, 0.22], [-0.22, 0.5], [-0.06, 0.74], [0.16, 0.72], [0.31, 0.46], [0.24, 0.2]];
  d.curve(belly, true).stroke(INK, 0.06).fill('#f2e3c2');
  inside(d, () => d.curve(belly, true), () => { engrave(d, [-0.25, 0.2, 0.35, 0.78], { gap: 0.034, turn: 0.4, step: 0.04, tone: (a, b) => 0.1 + Math.max(0, -a * 2.2) + Math.max(0, 0.36 - b) }); d.curve([[-0.24, 0.32], [0.04, 0.26], [0.3, 0.34]]).stroke(MADDER, 0.085); });
  d.curve([[-0.2, 0.24], [-0.24, 0.52], [-0.1, 0.72], [-0.02, 0.5], [-0.06, 0.24]], true).fill('#4d6b45').stroke(INK, 0.03);
  limb(d, [[0.02, 0.62], [0.18, 0.44], [0.34, 0.5]], 0.072, 0.05, '#f2e3c2'); d.path([[0.34, 0.5], [0.62, 0.44]]).stroke('#6b4326', 0.02);
  d.disc(0.08, 0.86, 0.145).fill('#e2b088').stroke(INK, 0.034); d.curve([[-0.02, 0.78], [0.1, 0.7], [0.22, 0.8], [0.2, 0.86], [0.06, 0.82]], true).fill('#4a2f1c'); d.disc(0.23, 0.88, 0.034).fill('#e2b088').stroke(INK, 0.014); d.disc(0.15, 0.93, 0.017).fill(INK);
  d.oval(0.07, 0.985, 0.31, 0.06, -0.06).fill('#5b3a22').stroke(INK, 0.03); d.curve([[-0.1, 1], [-0.06, 1.16], [0.1, 1.2], [0.2, 1.12], [0.24, 0.99]], true).fill('#5b3a22').stroke(INK, 0.03);
  g.restore();
}

export const plastics = () => plasticsArt({ colors: ['#a5301f', '#f0dfb6'], ink: INK, edge: '#e8b64e', n: 28, motif: (d) => { for (const m of [(x) => x, mirror]) windmill(d, m(X(-0.232)), 0.29, 0.03, 0.4); } });

/** Le soleil des vieux almanachs, son visage au burin : sur le plateau et sur les quartiers de la fenêtre. */
export function sun(d) {
  const [x, y] = C, r = 0.0515, { g } = d;
  g.save(); d.disc(x, y, r); g.clip();
  d.disc(x, y, r).fill(GOLD); d.glow(x - 0.012, y + 0.016, r * 1.25, 'rgba(255,246,200,.95)', 'rgba(226,150,50,0)');
  g.translate(x, y); g.scale(r, r);
  for (let i = 0; i < 60; i++) { const a = (i * Math.PI) / 30, k = 0.5 + 0.5 * Math.cos(a - 0.9 + Math.PI); d.path([[0.98 * Math.cos(a), 0.98 * Math.sin(a)], [(0.86 - 0.12 * k) * Math.cos(a), (0.86 - 0.12 * k) * Math.sin(a)]]).stroke(INK, 0.012 + 0.018 * k); }
  // Tailles en arc, du côté de l'ombre.
  for (let i = 0; i < 15; i++) d.curve(Array.from({ length: 9 }, (_, j) => { const a = -0.95 + j * 0.2 - i * 0.012, q = 0.84 - i * 0.032; return [q * Math.cos(a), q * Math.sin(a)]; })).stroke('#8a4a18', 0.017 * (1 - i / 17));
  for (const m of [-1, 1]) {
    d.curve([[m * 0.12, 0.3], [m * 0.3, 0.42], [m * 0.56, 0.3]]).stroke(INK, 0.05);
    d.curve([[m * 0.16, 0.13], [m * 0.32, 0.24], [m * 0.5, 0.13], [m * 0.33, 0.06]], true).fill('#fff6dc').stroke(INK, 0.03); d.disc(m * 0.32 + 0.02, 0.145, 0.07).fill(BLUE); d.disc(m * 0.32 + 0.02, 0.145, 0.034).fill(INK);
    d.curve([[m * 0.17, 0.02], [m * 0.32, -0.03], [m * 0.48, 0.03]]).stroke('#8a4a18', 0.022);
    d.disc(m * 0.5, -0.2, 0.15).fill('rgba(190,64,34,.42)'); for (let i = 0; i < 6; i++) d.path([[m * 0.5 - 0.09 + i * 0.036, -0.29], [m * 0.5 - 0.06 + i * 0.036, -0.12]]).stroke(MADDER, 0.014);
  }
  d.curve([[0.09, 0.27], [0.06, 0.02], [0.15, -0.17], [0.04, -0.24], [-0.1, -0.2]]).stroke(INK, 0.036); d.curve([[-0.05, 0.2], [-0.06, 0], [-0.13, -0.15]]).stroke('#8a4a18', 0.02);
  d.curve([[-0.32, -0.38], [-0.12, -0.35], [0, -0.38], [0.12, -0.35], [0.32, -0.38], [0.14, -0.53], [0, -0.55], [-0.14, -0.53]], true).fill(MADDER).stroke(INK, 0.026); d.curve([[-0.34, -0.37], [-0.12, -0.43], [0, -0.415], [0.12, -0.43], [0.34, -0.37]]).stroke(INK, 0.026);
  d.curve([[-0.13, -0.66], [0, -0.7], [0.13, -0.66]]).stroke('#8a4a18', 0.024);
  g.restore();
}

export function art() {
  const d = new Draw({ ink: INK, cream: CREAM, line: '#d9a548', lane: '#28518f', seed: 29, font: FONT }), { g } = d, [cx, cy] = C;
  // Le ciel : clair autour du soleil, bleu dur là-haut.
  d.sky([[0, '#e2bd74'], [0.27, '#f3dca2'], [0.4, '#fbe7b0'], [0.48, '#f6dfa8'], [0.55, '#d3dccb'], [0.64, '#86b2da'], [0.8, '#4d8acb'], [1, '#2b62ab']]);
  d.glow(cx, cy, 0.34, 'rgba(255,240,190,.95)', 'rgba(255,226,150,0)');
  cloud(X(-0.17), 0.735, 0.05, CUMULUS); cloud(X(0.17), 0.79, 0.046, CUMULUS); cloud(X(-0.17), 0.99, 0.06, CUMULUS); cloud(X(0.1), 1.03, 0.066, CUMULUS); cloud(X(-0.01), 0.665, 0.036, CUMULUS); cloud(X(0.02), 1.15, 0.05, CUMULUS); cloud(X(0.215), 0.93, 0.04, CUMULUS); cloud(X(-0.24), 0.86, 0.04, CUMULUS);
  const fluff = (x, y) => { let k = 0; for (const [a, b, r] of PUFFS) { const q = Math.hypot(x - a, y - b) / r; if (q < 1.1) k = Math.max(k, Math.min(1, (1.1 - q) * 8)); } return k; };
  // Rayons du soleil, en éventail dans tout le ciel.
  g.save(); d.path([[0, 0.3], [W, 0.3], [W, H], [0, H]], true); g.clip();
  for (let i = 0; i < 48; i++) { const a = (i * Math.PI) / 24, b = a + 0.066; d.path([[cx + 0.1 * Math.cos(a), cy + 0.1 * Math.sin(a)], [cx + 1.1 * Math.cos(a), cy + 1.1 * Math.sin(a)], [cx + 1.1 * Math.cos(b), cy + 1.1 * Math.sin(b)], [cx + 0.1 * Math.cos(b), cy + 0.1 * Math.sin(b)]], true).fill('rgba(255,248,222,.2)'); if (i % 2) { const w = g.createRadialGradient(cx, cy, 0.09, cx, cy, 0.42); w.addColorStop(0, 'rgba(232,150,52,.62)'); w.addColorStop(1, 'rgba(232,150,52,0)'); g.fillStyle = w; g.fill(); } }
  g.restore();
  const ray = (x, y) => { const a = Math.atan2(y - cy, x - cx); return 0.5 + 0.5 * Math.cos(a * 48); };
  engrave(d, [0, 0.3, W, 1.225], { gap: 0.0021, wave: 0.0011, color: NIGHT, tone: (x, y) => { const r = Math.hypot(x - cx, y - cy), up = Math.max(0, Math.min(1, (r - 0.2) / 0.7)); return Math.max(0, (0.02 + 0.7 * up) * (0.72 + 0.28 * ray(x, y)) + 0.12 * up * noise(x, y) - 1.2 * fluff(x, y)) * (y > 0.36 ? 1 : 0.4); } });
  for (const [x, y, r] of [...PUFFS].sort((a, b) => b[1] - a[1])) {
    d.disc(x, y, r * 1.02).fill('#fbf3dd');
    inside(d, () => d.disc(x, y, r), () => { for (let i = 0; i < 7; i++) d.curve(Array.from({ length: 9 }, (_, j) => { const a = -0.5 + j * 0.24 + i * 0.05, q = r * (0.93 - i * 0.075); return [x + q * Math.cos(a), y + q * Math.sin(a)]; })).stroke('#5a86b8', 0.0009 * (1 - i / 9)); });
    d.curve(Array.from({ length: 13 }, (_, j) => { const a = -0.3 + j * 0.29; return [x + r * Math.cos(a), y + r * Math.sin(a)]; })).stroke(INK, 0.0009);
  }
  // Des martinets, qui tournent dans l'air chaud.
  for (const [u, y, k, t] of [[-0.12, 0.655, 1, 0.3], [-0.085, 0.632, 0.7, -0.2], [0.03, 0.655, 0.75, 0.5], [0.075, 0.64, 1, -0.4], [0.2, 0.64, 0.8, 0.2], [-0.2, 0.6, 0.6, 0.1], [0.145, 0.6, 0.6, -0.3]]) { const x = X(u), r = 0.0088 * k; g.save(); g.translate(x, y); g.rotate(t); d.curve([[-r, r * 0.42], [-r * 0.42, r * 0.36], [0, 0], [r * 0.42, r * 0.36], [r, r * 0.42], [r * 0.4, r * 0.12], [0, -r * 0.2], [-r * 0.4, r * 0.12]], true).fill(INK); d.path([[0, 0], [r * 0.14, -r * 0.55], [0, -r * 0.4], [-r * 0.14, -r * 0.55]], true).fill(INK); g.restore(); }

  // Les collines de part et d'autre, leurs moulins ; puis les blés jusqu'au joueur.
  const hill = (pts, fill, dark, turn) => { const o = [[0, 0], ...pts, [W, 0]]; d.curve(pts).stroke(INK, 0.004); g.beginPath(); d.path([[0, 0], ...Array.from({ length: 61 }, (_, i) => { const t = (i / 60) * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(t)), f = t - k, s = f * f * (3 - 2 * f); return [pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * s]; }), [W, 0]], true).fill(fill).stroke(INK, 0.0018); void o; inside(d, () => { d.path([[0, 0], ...pts, [W, 0]], true); }, () => engrave(d, [0, 0.2, W, 0.55], { gap: 0.0021, turn, color: dark, tone: (x, y) => 0.32 + 0.25 * noise(x * 1.4, y * 1.6) })); };
  hill([[0, 0.452], [0.05, 0.443], [0.12, 0.405], [0.19, 0.365], [0.28, 0.35], [0.37, 0.365], [0.44, 0.405], [0.51, 0.44], [W, 0.452]], '#b9b27a', '#5c5a2c', 0.5);
  windmill(d, 0.082, 0.421, 0.034, 0.3); windmill(d, 0.475, 0.424, 0.034, 0.7);
  hill([[0, 0.392], [0.07, 0.384], [0.14, 0.36], [0.21, 0.335], [0.28, 0.327], [0.35, 0.335], [0.42, 0.36], [0.49, 0.384], [W, 0.392]], '#d8a552', '#7d4a1a', -0.35);
  knight(d, X(-0.163), 0.428, 0.043); squire(d, X(0.163), 0.418, 0.0415);
  for (const [x, w] of [[X(-0.165), 0.05], [X(0.165), 0.045]]) for (let i = 0; i < 6; i++) d.path([[x - w * (0.9 - 0.1 * i), 0.386 - i * 0.0022], [x + w * (0.8 - 0.12 * i), 0.385 - i * 0.0022]]).stroke('rgba(60,30,10,.5)', 0.0011);
  // Épis, du plus loin au plus près.
  const N = 3400;
  for (let i = 0; i < N; i++) {
    const t = i / N, y = 0.345 - 0.375 * t ** 0.85, x = d.rnd() * W, s = 0.008 + 0.03 * t, lean = (d.rnd() - 0.42) * 0.5 + 0.12 * Math.sin(x * 21 + y * 14), edge = 0.392 - 0.24 * Math.max(0, 0.27 - Math.abs(x - AXIS)) ;
    if (y + s * 0.8 > edge) continue;
    if (i % 9 === 0) d.g.globalAlpha = 1;
    const tip = [x + lean * s, y + s], c = ['#e9b84e', '#d99a35', '#f4d27c', '#b9742a'][Math.floor(d.rnd() * 4)];
    d.curve([[x, y - s * 0.6], [x + lean * s * 0.3, y + s * 0.4], tip]).stroke(t < 0.4 ? '#8a5420' : '#6e3e16', 0.0006 + 0.0007 * t);
    for (let j = 0; j < 5; j++) { const q = 0.62 + j * 0.13, px = x + lean * s * q, py = y + s * q; for (const m of [-1, 1]) d.path([[px, py], [px + (m * 0.09 + lean * 0.12) * s, py + 0.16 * s]]).stroke(INK, 0.0021 * (0.35 + t)).stroke(c, 0.0014 * (0.35 + t)); }
    d.path([tip, [tip[0] + lean * s * 0.4, tip[1] + s * 0.42]]).stroke(c, 0.0005 + 0.0003 * t);
    if (i % 58 === 0 && t > 0.12) { const q = 0.0022 + 0.0042 * t; for (const [a, b] of [[-0.6, 0], [0.6, 0.1], [0, 0.55], [0, -0.35]]) d.disc(x + a * q, y + s * 0.7 + b * q, q * 0.75).fill(MADDER).stroke(INK, 0.0004); d.disc(x, y + s * 0.7, q * 0.34).fill(INK); }
  }
  g.globalAlpha = 1;

  // Le soleil : rayons droits et rayons de flamme, taillés dans le bois.
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12 + Math.PI / 24, long = i % 2 ? 0.128 : 0.142, w = i % 2 ? 0.0062 : 0.0074, at = (r, o) => [cx + r * Math.cos(a) - o * Math.sin(a), cy + r * Math.sin(a) + o * Math.cos(a)];
    const side = (m) => Array.from({ length: 13 }, (_, j) => { const t = j / 12, r = 0.05 + (long - 0.05) * t; return at(r, m * w * (1 - t) ** 0.8 + (i % 2 ? 0.0042 * Math.sin(t * 9.5) * t ** 0.5 : 0)); });
    d.path([...side(1), ...side(-1).reverse()], true).stroke(INK, 0.0032).fill(i % 2 ? '#d9772e' : GOLD);
    for (let j = 1; j < 4; j++) d.path(side(-1).slice(0, 12 - j * 2).map(([x, y]) => [x - (j * 0.0013) * Math.sin(a), y + (j * 0.0013) * Math.cos(a)])).stroke('rgba(90,36,10,.75)', 0.0006);
  }
  d.rings(cx, cy, [[0.0572, INK], [0.0558, CREAM], [0.0535, INK]]);
  sun(d);

  d.bottom();
  // Couloirs : rubans bleus cousus d'or.
  d.lane([[mirror(0.034), 0.66], [mirror(0.034), 0.93]], 0.034); d.chevrons(mirror(0.034), 0.72, 0.88, 4, GOLD);
  // La lice : sable ratissé, foulé.
  const pit = [[X(-0.2035), 0.719], [X(-0.158), 0.719], [X(-0.1), 0.707], [X(-0.04), 0.716], [X(-0.044), 0.782], [X(-0.106), 0.784], [X(-0.2045), 0.838]];
  d.path(pit, true).fill('#e0bd7c').stroke(INK, 0.003); inside(d, () => d.path(pit, true), () => engrave(d, [X(-0.21), 0.7, X(-0.03), 0.85], { gap: 0.0024, turn: -0.03, color: '#8a5a26', tone: (x, y) => 0.28 + 0.25 * noise(x * 3, y * 4) }));
  for (let i = 0; i < 9; i++) { const x = X(-0.118 + i * 0.0115), y = 0.741 + (i % 2) * 0.009; d.g.beginPath(); d.g.arc(x, y, 0.0026, -0.9, 3.9); d.stroke('#6e3e16', 0.0011); }
  d.rings(LANCE.at, LANCE.y, [[0.0165, INK], [0.0152, CREAM], [0.012, MADDER], [0.0082, CREAM], [0.0042, MADDER]]);
  // Le pied du moulin : la meule, vue de dessus.
  d.rings(MILL.x, MILL.y, [[0.0255, INK], [0.0242, '#d3c4a2'], [0.0085, INK], [0.0072, '#8a5a26']]);
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6, q = (r, o) => [MILL.x + r * Math.cos(a + o), MILL.y + r * Math.sin(a + o)]; d.curve([q(0.0088, 0), q(0.016, 0.22), q(0.0238, 0.3)]).stroke(INK, 0.0011); d.curve([q(0.0165, 0.3), q(0.0238, 0.52)]).stroke(INK, 0.0008); }
  // L'auberge, les livres, la prairie aux moutons.
  d.hole(INN.x, INN.y, INN.r, MADDER); d.rays(INN.x, INN.y + 0.001, 20, 0.0275, ['rgba(232,182,78,.95)', 'rgba(165,48,31,.9)']);
  d.path([[X(0.041), 0.7095], [X(0.098), 0.6975]]).stroke(INK, 0.0085).stroke('#000', 0.005);
  g.save(); g.beginPath(); g.rect(0.009, FLOCK.y0 - 0.03, 0.041, FLOCK.y1 - FLOCK.y0 + 0.055); g.clip(); g.fillStyle = '#93a25a'; g.fillRect(0, 0.3, 0.1, 0.4);
  for (let i = 0; i < 520; i++) { const x = 0.008 + d.rnd() * 0.044, y = FLOCK.y0 - 0.03 + d.rnd() * 0.19; d.path([[x, y], [x + (d.rnd() - 0.5) * 0.002, y + 0.0035]]).stroke(['#5d6b2c', '#b9bf72', '#47562a'][i % 3], 0.0006); } g.restore();
  d.path([[0.05, FLOCK.y0 - 0.03], [0.05, FLOCK.y1 + 0.025]]).stroke(INK, 0.0016);
  d.slot([0.0305, FLOCK.y0], [0.0305, FLOCK.y1], 0.005);
  // Cocardes des petits moulins, en roue d'ailes ; et le pivot de Sancho.
  for (const b of MILLS) { d.bumper(b, 0.0235, '#28518f'); d.rays(b[0], b[1], 8, 0.03, ['#f3e4c0', '#28518f'], 0.2); }
  d.rings(SANCHO.x, SANCHO.y, [[0.0135, INK], [0.012, GOLD], [0.0098, '#6e3e16']]);
  d.banner('L’INGÉNIEUX HIDALGO', 0.236, 0.073, 0.0098, 2, { fill: MADDER, edge: GOLD, size: 0.0082, spacing: 0.0005 });
  const names = {
    'fleche-mouton': ['MOUTONS'], 'fleche-chevauchee': ['CHEVAUCHÉE'], 'fleche-lice': ['LA LICE'], 'fleche-petits': ['MOULINS'], 'fleche-moulin': ['LE GÉANT ?'], 'fleche-livre': ['ROMANS'], 'fleche-sierra': ['SIERRA'], 'fleche-auberge': ['AUBERGE'], 'fleche-orbite-d': ['TOBOSO'],
    'mission-1': ['MOUTONS'], 'mission-2': ['CENT BRAS'], 'mission-3': ['ADOUBÉ'], 'mission-4': ['PÉNITENCE'], 'mission-5': ['DULCINÉE'], 'mission-6': ['L’ÎLE'], cap: ['MISSION'], extra: ['BILLE EN PLUS'],
    'folie-1': ['RAISON', -0.004, 0.0125], 'folie-9': ['FOLIE', 0.004, 0.0125], armet: ['×3', 0.0135, 0], troupeau: ['BILLE', 0, -0.0098, 0.0032], relance: ['RELANCE', 0, -0.018, 0.0052],
  };
  // Légendes à l'encre, comme dans un vieil atlas.
  for (const q of INSERTS) { const l = names[q.name]; if (!l) continue; const [t, dx = 0, dy = q.arrow === undefined ? 0.0122 : -0.0185 - 0.02 * Math.abs(Math.sin(q.arrow ?? 0)) * Math.abs(q.x - AXIS) * 3, h = q.arrow === undefined ? 0.0036 : 0.0046] = l; d.text(t, q.x + dx, q.y + dy, h, INK, { spacing: 0.0003, edge: 22, ink: 'rgba(250,236,200,.92)' }); }
  d.inserts(INSERTS);
  return d.grain(16000).canvas;
}
