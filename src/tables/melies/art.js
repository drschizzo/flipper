// Illustration : une image de film de 1902, gravée en sépia puis coloriée au pochoir, trois teintes qui débordent un peu.
// En bas les toits et leurs fumées, au milieu l'iris de la caméra dans sa bobine, en haut le ciel, ses étoiles à visage et le halo de la Lune.
import { AXIS, W, X, mirror } from '../../kit/cabinet.js';
import { Draw, plasticsArt } from '../../view/draw.js';
import { IRIS, LUNE, MUSHROOMS, SEA, TRAP } from './plan.js';
import { C, INSERTS } from './look.js';

const INK = '#1d1711', CREAM = '#f3e6c4', GOLD = '#d9a441', ROSE = '#d8607e', TURQ = '#3fa89e', SEPIA = '#6d5a40', PALE = '#d9c69c';
export const FONT = '"Didot", "Bodoni 72", "Bodoni MT", Georgia, serif';
/** Pochoir : une teinte à plat, posée de travers, qui laisse voir la gravure. */
const tint = (d, color, a, make, dx = 0.0016, dy = -0.0012) => { const { g } = d; g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = a; g.translate(dx, dy); make(); g.fillStyle = color; g.fill(); g.restore(); };
/** Petit visage gravé, de demi-largeur s : sourcils, yeux, nez, sourire. */
export function visage(d, x, y, s, { ink = INK, smile = 1, look = 0 } = {}) {
  const { g } = d, w = s * 0.075;
  for (const m of [-1, 1]) {
    d.curve([[x + m * s * 0.18, y + s * 0.36], [x + m * s * 0.4, y + s * 0.47], [x + m * s * 0.64, y + s * 0.34]]).stroke(ink, w * 1.2);
    d.curve([[x + m * s * 0.2, y + s * 0.17], [x + m * s * 0.4, y + s * 0.28], [x + m * s * 0.6, y + s * 0.15], [x + m * s * 0.4, y + s * 0.08]], true).fill('#fff6de').stroke(ink, w * 0.8);
    d.disc(x + m * s * 0.4 + look * s * 0.08, y + s * 0.17, s * 0.075).fill(ink);
    g.globalAlpha = 0.45; d.disc(x + m * s * 0.56, y - s * 0.16, s * 0.15).fill(ROSE); g.globalAlpha = 1;
  }
  d.curve([[x + s * 0.04, y + s * 0.2], [x - s * 0.1, y - s * 0.1], [x + s * 0.02, y - s * 0.16], [x + s * 0.1, y - s * 0.1]]).stroke(ink, w);
  d.curve([[x - s * 0.36, y - s * (0.34 - 0.06 * smile)], [x, y - s * (0.34 + 0.16 * smile)], [x + s * 0.36, y - s * (0.34 - 0.06 * smile)]]).stroke(ink, w * 1.2);
  d.curve([[x - s * 0.2, y - s * 0.44], [x, y - s * (0.46 + 0.14 * smile)], [x + s * 0.2, y - s * 0.44]]).stroke('#a8324c', w * 1.3);
}
/** Étoile à visage : cinq branches gravées de rayons. */
function star(d, x, y, r, color, turn = 0, look = 0) {
  d.star(x, y, r * 1.06, 5, Math.PI / 2 + turn, 0.5).fill(INK).stroke(INK, r * 0.1);
  d.star(x, y, r, 5, Math.PI / 2 + turn, 0.5).fill('#efe0b8');
  for (let i = 0; i < 5; i++) { const a = Math.PI / 2 + turn + (i * 2 * Math.PI) / 5; for (const q of [-0.13, 0, 0.13]) d.path([[x + r * 0.52 * Math.cos(a + q * 1.6), y + r * 0.52 * Math.sin(a + q * 1.6)], [x + r * 0.88 * Math.cos(a + q * 0.3), y + r * 0.88 * Math.sin(a + q * 0.3)]]).stroke(SEPIA, r * 0.025); }
  tint(d, color, 0.85, () => d.star(x, y, r * 1.02, 5, Math.PI / 2 + turn, 0.5), r * 0.05, -r * 0.05);
  d.disc(x, y, r * 0.46).fill('#fbf0d2').stroke(INK, r * 0.035);
  visage(d, x, y, r * 0.44, { look });
}
/** Volute de fumée gravée : anneaux qui s'enroulent. */
const puff = (d, x, y, r, color, seed = 0) => {
  d.disc(x, y, r).fill(color).stroke(INK, r * 0.06);
  for (let i = 0; i < 3; i++) { const q = r * (0.78 - i * 0.24), p = []; for (let j = 0; j <= 12; j++) { const a = seed + 0.6 + (j / 12) * 3.6; p.push([x + q * Math.cos(a), y + q * Math.sin(a)]); } d.curve(p).stroke('rgba(60,46,30,.5)', r * 0.045); }
};
const plume = (d, x, y, h, color, lean = 1) => { for (let i = 0; i < 8; i++) { const t = i / 7; puff(d, x + lean * (0.026 * t * t + 0.004 * Math.sin(i * 2.1)), y + h * t, 0.0045 + 0.0085 * t, color, i * 1.7); } };
/** Immeuble de zinc : façade gravée, fenêtres, toit, cheminées. */
function roof(d, x, w, h, t, lit) {
  const { g } = d, wall = `rgb(${[52, 42, 31].map((v) => v + 34 * t | 0).join()})`, zinc = `rgb(${[92, 84, 70].map((v) => v + 40 * t | 0).join()})`;
  d.path([[x, 0], [x, h], [x + w, h], [x + w, 0]], true).fill(wall).stroke(INK, 0.0009);
  d.path([[x - 0.0025, h], [x + w * 0.16, h + w * 0.36], [x + w * 0.84, h + w * 0.36], [x + w + 0.0025, h]], true).fill(zinc).stroke(INK, 0.0011);
  for (let i = 1; i < 7; i++) d.path([[x + (w * i) / 7, h], [x + w * (0.16 + (0.68 * i) / 7), h + w * 0.36]]).stroke('rgba(29,23,17,.6)', 0.0006);
  const n = Math.max(2, Math.round(w / 0.016));
  for (let r = 0; r < 14; r++) for (let i = 0; i < n; i++) { const a = x + (w * (i + 0.5)) / n, b = h - 0.013 - r * 0.0185; if (b < 0) continue; g.fillStyle = d.rnd() < lit ? '#ffd27a' : '#17110c'; g.fillRect(a - 0.0026, b, 0.0052, 0.0085); d.path([[a - 0.0038, b - 0.0006], [a + 0.0038, b - 0.0006]]).stroke(zinc, 0.0009); }
  const cx = x + w * (0.3 + 0.4 * d.rnd()), cy = h + w * 0.36;
  d.path([[cx - 0.0055, cy - 0.003], [cx - 0.0055, cy + 0.0125], [cx + 0.0055, cy + 0.0125], [cx + 0.0055, cy - 0.003]], true).fill('#7c4a3a').stroke(INK, 0.0009);
  for (const u of [-0.003, 0.0005, 0.004]) d.path([[cx + u, cy + 0.0125], [cx + u, cy + 0.017]]).stroke('#a8674c', 0.0021);
  return [cx, cy + 0.018];
}
/** L'iris : lamelles, dans la bobine. Sur le plateau et sur la fenêtre. */
export function iris(d) {
  const [x, y] = C, r = IRIS.r + 0.0005, { g } = d;
  g.save(); d.disc(x, y, r); g.clip();
  d.disc(x, y, r).fill('#0e0c0b');
  d.glow(x, y, r, 'rgba(255,226,160,.95)', 'rgba(140,90,40,.2)');
  d.disc(x, y, r * 0.3).fill('#fff2cc');
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n, p = (q, b) => [x + r * q * Math.cos(a + b), y + r * q * Math.sin(a + b)];
    d.curve([p(0.4, 0), p(0.62, 0.38), p(1.08, 0.72), p(1.14, 0.98), p(1.14, 0.2), p(0.8, -0.18)], true).fill(['#3a322a', '#463d32', '#2f2822'][i % 3]).stroke('#12100d', 0.0011);
    d.curve([p(0.41, 0.02), p(0.62, 0.4), p(1.05, 0.72)]).stroke('rgba(255,226,170,.55)', 0.0007);
    d.disc(...p(0.93, 0.42), 0.0014).fill(GOLD);
  }
  g.restore();
}
export const plastics = () => plasticsArt({ colors: ['#8d7a5e', '#b8425f'], ink: INK, edge: GOLD, n: 18, motif: (d) => { for (const m of [(x) => x, mirror]) for (const y of [0.41, 0.59]) d.star(m(X(-0.262)), y, 0.0065, 5, Math.PI / 2, 0.45).fill(CREAM); } });

/** Pellicule : bande sombre à perforations, images qui défilent. */
const film = (d, pts, w) => {
  d.path(pts).stroke(INK, w + 0.004); d.path(pts).stroke(GOLD, w + 0.0018); d.path(pts).stroke('#2a2119', w);
  for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 0.0085), t = Math.atan2(b[1] - a[1], b[0] - a[0]); for (let j = 0; j < n; j++) for (const s of [-1, 1]) { const q = (j + 0.5) / n, x = a[0] + (b[0] - a[0]) * q - s * Math.sin(t) * (w / 2 - 0.0032), y = a[1] + (b[1] - a[1]) * q + s * Math.cos(t) * (w / 2 - 0.0032); d.g.save(); d.g.translate(x, y); d.g.rotate(t); d.g.fillStyle = CREAM; d.g.fillRect(-0.0019, -0.0013, 0.0038, 0.0026); d.g.restore(); } }
};
export function art() {
  const d = new Draw({ ink: INK, cream: CREAM, line: GOLD, lane: '#33291f', seed: 23, font: FONT }), { g } = d;
  d.sky([[0, '#8a7350'], [0.2, '#c7ae7e'], [0.36, '#b89d70'], [0.5, '#8f7852'], [0.68, '#66543c'], [0.84, '#4a3c2c'], [1, '#33291f']]);
  // Halo de la Lune, en rayons gravés, puis lueurs au pochoir.
  const [mx, my] = [LUNE.x, 0.915];
  for (let i = 0; i < 180; i++) { const a = (i * Math.PI) / 90, r0 = 0.075 + 0.006 * (i % 3), r1 = [0.36, 0.2, 0.28, 0.16][i % 4]; d.path([[mx + r0 * Math.cos(a), my + r0 * Math.sin(a)], [mx + r1 * Math.cos(a), my + r1 * Math.sin(a)]]).stroke(i % 2 ? 'rgba(243,230,196,.42)' : 'rgba(29,23,17,.3)', 0.0011); }
  d.glow(mx, my, 0.24, 'rgba(255,238,190,.85)', 'rgba(255,238,190,0)');
  for (const [u, y, r, c] of [[-0.2, 0.62, 0.2, 'rgba(222,92,124,.72)'], [0.21, 0.63, 0.21, 'rgba(52,172,162,.75)'], [-0.18, 0.95, 0.19, 'rgba(52,172,162,.72)'], [0.17, 1.04, 0.21, 'rgba(222,92,124,.72)'], [0, 0.42, 0.24, 'rgba(255,214,130,.6)'], [0.0, 1.17, 0.16, 'rgba(217,164,65,.45)']]) d.glow(X(u), y, r, c);
  // Tailles : le ciel est gravé de lignes qui ondulent.
  for (let i = 0; i < 230; i++) { const y = 0.26 + i * 0.0042, p = []; for (let j = 0; j <= 26; j++) { const x = (j * W) / 26; p.push([x, y + 0.0035 * Math.sin(x * 21 + i * 0.13) + 0.002 * Math.sin(x * 47 - i * 0.21)]); } d.curve(p).stroke(i % 3 ? 'rgba(29,23,17,.2)' : 'rgba(243,230,196,.17)', 0.0007 + 0.0004 * d.rnd()); }
  // Semis d'étoiles, plus denses en haut.
  for (let i = 0; i < 260; i++) { const x = d.rnd() * W, y = 0.5 + 0.72 * Math.sqrt(d.rnd()), r = 0.0012 + 0.003 * d.rnd() ** 3; d.star(x, y, r, 4, d.rnd(), 0.28).fill(d.rnd() < 0.2 ? ROSE : d.rnd() < 0.25 ? '#9fe0d6' : CREAM); }
  // Nuées de tarlatane, de part et d'autre.
  const bank = (x, y, s, c, n = 9) => { for (let i = 0; i < n; i++) { const t = i / (n - 1), q = Math.sin(Math.PI * t); puff(d, x + (t - 0.5) * 0.15 * s, y + 0.011 * s * q + 0.004 * Math.sin(i * 2.3), (0.0085 + 0.0125 * q) * s, c, i); } };
  bank(X(-0.2), 0.605, 0.8, '#dcc8a0'); tint(d, ROSE, 0.55, () => d.oval(X(-0.205), 0.612, 0.05, 0.016));
  bank(X(0.21), 0.6, 0.8, '#dcc8a0'); tint(d, TURQ, 0.55, () => d.oval(X(0.215), 0.607, 0.05, 0.016));
  // Étoiles à visage : la constellation du haut, et deux compagnes près de la bobine.
  for (const [u, y, r, c, t, l] of [[-0.052, 0.665, 0.015, GOLD, 0.2, 1], [0.0, 1.158, 0.017, GOLD, 0, 0], [-0.105, 1.128, 0.015, ROSE, -0.2, 1], [0.168, 1.105, 0.016, TURQ, 0.2, -1], [0.075, 1.15, 0.012, ROSE, 0.1, 0]]) star(d, X(u), y, r, { [GOLD]: '#f0bc58', [ROSE]: '#ea7f9a', [TURQ]: '#5fc4ba' }[c], t, l);
  // La comète chevelue, à gauche ; Saturne barbu, à droite.
  { const x = X(-0.166), y = 0.452; for (let i = 0; i < 26; i++) { const b = -0.55 + (i / 25) * 1.1, l = 0.05 + 0.02 * Math.cos(b * 2) + 0.008 * d.rnd(); d.curve([[x + 0.012 * Math.cos(2.5 + b), y + 0.012 * Math.sin(2.5 + b)], [x + l * 0.55 * Math.cos(2.45 + b * 0.8), y + l * 0.55 * Math.sin(2.45 + b * 0.8)], [x + l * Math.cos(2.2 + b * 0.55), y + l * Math.sin(2.2 + b * 0.55)]]).stroke([GOLD, ROSE, CREAM, SEPIA][i % 4], 0.0017); } star(d, x, y, 0.0225, '#f0bc58', 0.3, 1); }
  { const x = X(0.166), y = 0.458, s = 0.019; for (const [w, c] of [[0.0072, INK], [0.0054, '#e6cf9a'], [0.0014, SEPIA]]) { d.oval(x, y, s * 2, s * 0.56, 0.32); d.stroke(c, w); } tint(d, TURQ, 0.6, () => { d.oval(x, y, s * 2.14, s * 0.7, 0.32); g.ellipse(x, y, s * 1.86, s * 0.42, 0.32, 0, 7, true); }); d.disc(x, y, s).fill('#efdcae').stroke(INK, 0.0011); for (let i = -4; i <= 4; i++) d.curve([[x - s * 0.95, y + i * s * 0.2], [x, y + i * s * 0.2 + s * 0.12], [x + s * 0.95, y + i * s * 0.2 + s * 0.3]]).stroke('rgba(109,90,64,.22)', 0.0007); visage(d, x, y + s * 0.08, s * 0.8, { look: -1 }); for (let i = 0; i < 15; i++) { const u = (i / 14 - 0.5) * 1.5; d.curve([[x + s * u * 0.72, y - s * (0.56 - 0.18 * u * u)], [x + s * u * 0.62 + s * 0.06 * Math.sin(i), y - s * 0.95], [x + s * u * 0.35, y - s * (1.45 - 0.45 * Math.abs(u))]]).stroke(i % 2 ? '#fff4d8' : SEPIA, 0.0011); } g.save(); g.beginPath(); g.ellipse(x, y, s * 2, s * 0.56, 0.32, Math.PI + 0.25, 2 * Math.PI - 0.25); g.strokeStyle = INK; g.lineWidth = 0.0066; g.stroke(); g.strokeStyle = '#e6cf9a'; g.lineWidth = 0.005; g.stroke(); g.strokeStyle = SEPIA; g.lineWidth = 0.0012; g.stroke(); g.restore(); }

  // Les toits de la ville, sous la Lune : trois rangs, des fumées coloriées.
  const smoke = [];
  for (const [t, base, amp, lit] of [[1, 0.262, 0.03, 0.25], [0.5, 0.222, 0.034, 0.3], [0, 0.17, 0.03, 0.4]]) for (let x = -0.02; x < W;) { const w = 0.034 + 0.026 * d.rnd(), far = Math.min(1, Math.abs(x + w / 2 - AXIS) / 0.25), h = base - 0.05 * (1 - far ** 1.5) + amp * (d.rnd() - 0.5); const top = roof(d, x, w, h, t, lit); if (d.rnd() < 0.45) smoke.push([...top, t]); x += w + 0.002; }
  for (const [i, [x, y]] of smoke.entries()) if (Math.abs(x - AXIS) > 0.115 || y < 0.2) plume(d, x, y, 0.038 + 0.02 * d.rnd(), ['#dcc8a0', '#cdb78e', '#e2d0aa'][i % 3], x < AXIS ? -1 : 1);
  for (const [u, y, c] of [[-0.17, 0.27, ROSE], [0.19, 0.262, TURQ], [-0.07, 0.19, TURQ], [0.09, 0.19, ROSE]]) tint(d, c, 0.42, () => d.oval(X(u), y, 0.05, 0.026, 0.2));

  // La bobine : jante, six fenêtres pour les tableaux, l'iris au moyeu.
  d.disc(C[0], C[1] - 0.002, 0.1225).fill('rgba(20,14,8,.45)');
  d.rings(...C, [[0.1195, INK], [0.1182, GOLD], [0.1158, INK], [0.1148, '#5a4a36'], [0.0955, INK], [0.0942, GOLD], [0.0925, '#8d7756']]);
  for (let i = 0; i < 60; i++) { const a = (i * Math.PI) / 30 + 0.05; d.path([[C[0] + 0.0535 * Math.cos(a), C[1] + 0.0535 * Math.sin(a)], [C[0] + 0.092 * Math.cos(a), C[1] + 0.092 * Math.sin(a)]]).stroke(i % 2 ? 'rgba(243,230,196,.3)' : 'rgba(29,23,17,.3)', 0.0009); }
  for (let i = 0; i < 6; i++) { const a = ((150 - i * 60) * Math.PI) / 180, x = C[0] + 0.0725 * Math.cos(a), y = C[1] + 0.0725 * Math.sin(a); d.rings(x, y, [[0.0168, INK], [0.0157, GOLD], [0.0143, INK], [0.0135, [ '#6a5638', '#7c3c4c', '#2f6a64'][i % 3]]]); }
  for (let i = 0; i < 6; i++) { const a = ((120 - i * 60) * Math.PI) / 180, x = C[0] + 0.0745 * Math.cos(a), y = C[1] + 0.0745 * Math.sin(a); d.star(x, y, 0.0066, 5, a, 0.42).fill(INK); d.star(x, y, 0.0052, 5, a, 0.42).fill(GOLD); }
  d.rings(...C, [[0.0548, INK], [0.0536, GOLD], [0.0515, INK]]);
  iris(d);

  d.bottom();
  for (const m of [(x) => x, mirror]) { film(d, [[m(0.034), 0.67], [m(0.034), 0.945]], 0.036); d.chevrons(m(0.034), 0.765, 0.9, 4, '#e8c878', 0.007); }
  // La mer : lames de carton, l'une devant l'autre.
  const sx = (SEA.x0 + SEA.x1) / 2, sw = SEA.x1 - SEA.x0 - 0.004;
  g.save(); d.path([[SEA.x0 + 0.002, 0.7], [SEA.x1 - 0.002, 0.66], [SEA.x1 - 0.002, 0.97], [SEA.x0 + 0.002, 0.97]], true); g.clip();
  for (let i = 14; i >= 0; i--) { const y = 0.672 + i * 0.0212, p = []; for (let j = 0; j <= 30; j++) { const x = sx - sw / 2 - 0.01 + ((sw + 0.02) * j) / 30; p.push([x, y + 0.0062 * Math.abs(Math.sin(x * 118 + i * 1.5)) ** 0.75]); } d.curve([...p, [sx + sw, y - 0.05], [sx - sw, y - 0.05]], true).fill(['#2f7f7a', '#4a9c92', '#7cbcae'][i % 3]); d.curve(p).stroke(INK, 0.0024).stroke('#f3ead0', 0.0013); d.curve(p.map(([x, q]) => [x, q - 0.0052])).stroke('rgba(16,50,48,.5)', 0.0008); }
  g.restore();
  // La piste de la Lune : un sillage de croissants, sur la nuit.
  d.glow(X(-0.004), 0.8, 0.1, 'rgba(255,246,214,.75)', 'rgba(255,240,200,0)');
  for (let i = 0; i < 17; i++) { const y = 0.638 + i * 0.0146, w = 0.012 + 0.0026 * i, x = X(-0.012 + 0.0009 * i); for (const [k, c, l] of [[0, INK, 0.0046], [0, '#fff3cf', 0.0032]]) d.curve([[x - w, y + 0.004 + k], [x - w * 0.5, y + 0.0006], [x, y - 0.0008], [x + w * 0.5, y + 0.0006], [x + w, y + 0.004]]).stroke(c, l * (0.55 + 0.03 * i)); }
  d.rays(TRAP.x, TRAP.y, 16, 0.036, ['rgba(216,96,126,.95)', 'rgba(74,28,38,.95)']);
  d.hole(TRAP.x, TRAP.y, TRAP.r, '#4a1c26');
  for (const [u, y] of [[-0.114, 0.6], [0.15, 0.6]]) d.star(X(u), y, 0.0001, 4).fill(GOLD);
  MUSHROOMS.forEach((b, i) => d.bumper(b, 0.0235, ['#7c3c4c', '#2f6a64', '#7a5a22'][i]));
  d.banner('VERS LA LUNE', 0.2475, 0.058, 0.0098, 2, { fill: '#8e2f48', edge: '#f0cf86', size: 0.0086, spacing: 0.0008 });
  d.inserts(INSERTS, {
    'fleche-orbite-g': ['STUDIO'], 'fleche-mer': ['LA MER'], 'fleche-comete': ['COMÈTE'], 'fleche-lune': ['LA LUNE'], 'fleche-trappe': ['TRAPPE'], 'fleche-parapluie': ['PARAPLUIE'], 'fleche-lunette': ['LUNETTE'], 'fleche-orbite-d': ['STUDIO'],
    'joue-2': ['JOUES', 0, 0.0105, 0.0036], 'decor-1': ['DÉCOR', 0.002, 0.0098, 0.0032], 'bobine-5': ['BOBINE', -0.002, 0.0094, 0.0032], cap: ['TABLEAU', -0.0215, 0.0045, 0.0034], extra: ['EN PLUS', 0.0215, 0.0045, 0.0034],
    'selenite-3': ['SÉLÉNITES', -0.0085, -0.011, 0.0032], meche: ['MÈCHE', 0.002, -0.0112, 0.0032], relance: ['RELANCE', 0, -0.018, 0.0052],
  });
  // Rayures verticales et poussières de la copie.
  for (let i = 0; i < 26; i++) { const x = d.rnd() * W, y = d.rnd(), l = 0.1 + 0.4 * d.rnd(); d.path([[x, y], [x + 0.001 * d.rnd(), y + l]]).stroke(d.rnd() > 0.5 ? 'rgba(255,246,220,.3)' : 'rgba(20,14,8,.3)', 0.0004); }
  return d.grain(20000).canvas;
}
void PALE;
