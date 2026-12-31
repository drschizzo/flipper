// Illustration : manière noire. On gratte la lumière dans l'ombre : un ciel d'orage, une foudre qui se ramifie en nerfs, deux mains, un œil. Tout est tracé ici.
import { AXIS, H, W, X, mirror } from '../../kit/cabinet.js';
import { Draw, plasticsArt } from '../../view/draw.js';
import { BED, COILS, CRYPT, HEARTJAR, JARS, MAGNET, ORB, RAMPS } from './plan.js';
import { INSERTS } from './look.js';

export const FONT = 'Didot, "Bodoni 72", "Hoefler Text", Georgia, serif';
const INK = '#0b0c16', BONE = '#ece4cf', VIO = '#8f6cff', COPPER = '#c4713c';
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), soft = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/** Foudre : une ligne brisée et ses filles. Rend des tracés { pts, w }. */
function lightning(rnd, x, y, a, len, w, depth, out = []) {
  const step = 0.0052, n = Math.max(3, Math.round(len / step)), pts = [[x, y]], a0 = a;
  for (let i = 0; i < n; i++) {
    a = a0 + (a - a0) * 0.72 + (rnd() - 0.5) * 1.15;
    x += step * Math.cos(a); y += step * Math.sin(a); pts.push([x, y]);
    if (depth && i > 1 && rnd() < 0.3) lightning(rnd, x, y, a0 + (rnd() < 0.5 ? -1 : 1) * (0.4 + 0.55 * rnd()), len * (0.28 + 0.34 * rnd()) * (1 - (0.45 * i) / n), w * 0.55, depth - 1, out);
  }
  out.push({ pts, w });
  return out;
}
const burn = (d, list, k = 1) => { for (const [c, m, al] of [['#4a2fb8', 9, 0.12], ['#6a4cff', 4.6, 0.25], ['#a894ff', 2.1, 0.7], ['#f6f1ff', 0.9, 1]]) { d.g.globalAlpha = al * k; for (const { pts, w } of list) d.path(pts).stroke(c, w * m); } d.g.globalAlpha = 1; };

/** L'œil qui s'ouvre : au centre du plateau, et sur la trappe. */
export function iris(d) {
  const { x, y, r } = ORB, { g } = d;
  d.disc(x, y, r + 0.002).fill('#d9cfae');
  d.glow(x - 0.01, y + 0.012, r * 1.15, 'rgba(255,250,228,.9)', 'rgba(120,96,92,.75)');
  let s = 9; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.2832 + 0.1 * rnd(); for (const { pts, w } of lightning(rnd, x + (r + 0.001) * Math.cos(a), y + (r + 0.001) * Math.sin(a), a + Math.PI, 0.013, 0.0005, 1)) d.path(pts).stroke('rgba(150,40,48,.6)', w); }
  d.disc(x, y, 0.0318).fill('#2a2016');
  for (let i = 0; i < 260; i++) { const a = (i / 260) * 6.2832, q = 0.0305 - 0.0035 * rnd(), k = 0.0125 + 0.004 * rnd(); d.path([[x + k * Math.cos(a), y + k * Math.sin(a)], [x + ((q + k) / 2) * Math.cos(a + 0.03 * rnd()), y + ((q + k) / 2) * Math.sin(a + 0.03 * rnd())], [x + q * Math.cos(a), y + q * Math.sin(a)]]).stroke(['#e6bf3a', '#c99a26', '#f4dc78', '#8f9a4a'][i % 4], 0.0006); }
  g.globalAlpha = 0.5; d.disc(x, y, 0.0205).stroke('#7a4a14', 0.0022); g.globalAlpha = 1;
  d.disc(x, y, 0.0135).fill('#07060c');
  // Dans la prunelle, une baie d'ogive et la foudre.
  g.save(); g.translate(x - 0.004, y + 0.0045); g.beginPath(); g.moveTo(-0.0042, -0.006); g.lineTo(0.0042, -0.006); g.lineTo(0.0042, 0.002); g.quadraticCurveTo(0.003, 0.006, 0, 0.0082); g.quadraticCurveTo(-0.003, 0.006, -0.0042, 0.002); g.closePath(); g.fillStyle = 'rgba(214,220,255,.92)'; g.fill(); g.strokeStyle = '#07060c'; g.lineWidth = 0.0009; g.beginPath(); g.moveTo(0, -0.006); g.lineTo(0, 0.008); g.moveTo(-0.0042, 0.0008); g.lineTo(0.0042, 0.0008); g.stroke(); g.restore();
  d.disc(x + 0.0055, y - 0.006, 0.0016).fill('rgba(255,255,255,.8)');
  for (const [q, w, c] of [[r - 0.0004, 0.0016, INK], [r - 0.0024, 0.0004, INK]]) d.disc(x, y, q).stroke(c, w);
}

/** Main tendue vers +x, taille `k`. `old` : la sienne, cousue ; sinon celle du docteur, en manchette. */
function hand(d, x, y, k, flip, turn, old) {
  const { g } = d, F = [ // [de, vers…, épaisseurs]
    [[0.3, -0.2], [0.5, -0.34], [0.5, -0.5], [0.13, 0.12, 0.09]], [[0.38, -0.1], [0.64, -0.22], [0.66, -0.4], [0.15, 0.13, 0.1]], [[0.42, 0.01], [0.74, -0.05], [0.84, -0.2], [0.155, 0.135, 0.1]], [[0.4, 0.12], [0.7, 0.17], [1.0, 0.1], [0.15, 0.125, 0.085]], [[0.08, 0.16], [0.32, 0.33], [0.56, 0.32], [0.17, 0.14, 0.1]],
  ];
  const limb = (a, b, r0, r1) => { const q = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2, p = new Path2D(); p.arc(a[0], a[1], r0, q, q + Math.PI); p.arc(b[0], b[1], r1, q + Math.PI, q + 2 * Math.PI); p.closePath(); return p; };
  const skin = old ? '#b9ad80' : '#d3b898', lit = old ? '#ded49f' : '#f0dabc', all = new Path2D();
  g.save(); g.translate(x, y); g.scale(flip * k, k); g.rotate(turn); g.lineJoin = 'round';
  const part = (p) => { g.strokeStyle = INK; g.lineWidth = 0.055; g.stroke(p); g.fillStyle = skin; g.fill(p); all.addPath(p); };
  const arm = [limb([-1.9, -0.3], [-0.95, -0.17], 0.27, 0.25), limb([-0.95, -0.17], [-0.02, -0.01], 0.25, 0.165)];
  for (const p of arm) { g.strokeStyle = INK; g.lineWidth = 0.055; g.stroke(p); }
  for (const p of arm) { g.fillStyle = skin; g.fill(p); all.addPath(p); }
  for (const [a, b, c, [r0, r1, r2]] of F) { const p = new Path2D(); p.addPath(limb(a, b, r0 / 1.9, r1 / 1.9)); p.addPath(limb(b, c, r1 / 1.9, r2 / 1.9)); part(p); g.fillStyle = skin; g.fill(p); }
  const palm = new Path2D(); palm.ellipse(0.2, -0.005, 0.27, 0.215, 0.05, 0, 7); g.fillStyle = skin; g.fill(palm); all.addPath(palm);
  // Modelé : lumière grattée en haut, ombre hachée en bas.
  g.save(); g.clip(all);
  const s = g.createLinearGradient(0, 0.35, 0, -0.5); s.addColorStop(0, lit); s.addColorStop(0.42, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(20,14,40,.8)'); g.fillStyle = s; g.fillRect(-2.4, -0.8, 4, 1.4);
  for (let i = 0; i < 150; i++) { const u = -2.2 + i * 0.0225; g.beginPath(); g.moveTo(u, -0.72); g.quadraticCurveTo(u + 0.13, -0.36 + 0.13 * Math.max(-1, u), u + 0.05, -0.02 + 0.14 * clamp(u, -2, 0)); g.strokeStyle = 'rgba(12,10,28,.6)'; g.lineWidth = 0.0085; g.stroke(); }
  for (let i = 0; i < 90; i++) { const u = -2.2 + i * 0.038; g.beginPath(); g.moveTo(u, 0.42); g.quadraticCurveTo(u + 0.06, 0.24, u + 0.02, 0.13 + 0.12 * clamp(u, -2, 0)); g.strokeStyle = 'rgba(255,248,220,.5)'; g.lineWidth = 0.0075; g.stroke(); }
  if (old) for (const [a, b, c] of [[[-1.5, -0.12], [-0.8, 0.0], [-0.1, 0.05]], [[-1.2, -0.28], [-0.6, -0.12], [0.1, -0.04]]]) { g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...b, ...c); g.strokeStyle = 'rgba(70,84,130,.55)'; g.lineWidth = 0.02; g.stroke(); }
  g.restore();
  for (const [a, b, c] of F) { g.beginPath(); g.arc(b[0], b[1], 0.05, 0.4, 2.5); g.strokeStyle = 'rgba(12,10,28,.65)'; g.lineWidth = 0.012; g.stroke(); const q = Math.atan2(c[1] - b[1], c[0] - b[0]); g.save(); g.translate(c[0], c[1]); g.rotate(q); g.beginPath(); g.ellipse(0.022, 0.012, 0.03, 0.021, 0, 0, 7); g.fillStyle = old ? '#4a4450' : '#f6e6d2'; g.fill(); g.lineWidth = 0.007; g.strokeStyle = INK; g.stroke(); g.restore(); void a; }
  if (old) {
    const seam = (p, n, w) => { g.beginPath(); p.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.strokeStyle = '#1a1018'; g.lineWidth = 0.022; g.stroke(); for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n) * (p.length - 1), j = Math.floor(t), [a, b] = [0, 1].map((q) => lerp(p[j][q], p[j + 1][q], t - j)), an = Math.atan2(p[j + 1][1] - p[j][1], p[j + 1][0] - p[j][0]) + 1.57; g.beginPath(); g.moveTo(a - w * Math.cos(an), b - w * Math.sin(an)); g.lineTo(a + w * Math.cos(an), b + w * Math.sin(an)); g.lineWidth = 0.02; g.stroke(); } };
    seam([[-0.14, 0.17], [-0.09, 0.02], [-0.13, -0.18]], 6, 0.055); seam([[-1.18, 0.05], [-0.95, -0.12], [-1.05, -0.42]], 7, 0.06); seam([[0.33, 0.19], [0.44, 0.13], [0.43, 0.04]], 3, 0.04);
  } else {
    const cuff = new Path2D(); cuff.moveTo(-0.3, 0.27); cuff.quadraticCurveTo(-0.12, 0.05, -0.24, -0.3); cuff.lineTo(-0.62, -0.42); cuff.lineTo(-0.66, 0.23); cuff.closePath(); g.fillStyle = '#efe8d6'; g.strokeStyle = INK; g.lineWidth = 0.045; g.stroke(cuff); g.fill(cuff);
    for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(-0.32 - i * 0.03, 0.2); g.quadraticCurveTo(-0.24 - i * 0.03, 0, -0.3 - i * 0.03, -0.3); g.strokeStyle = 'rgba(40,36,60,.4)'; g.lineWidth = 0.009; g.stroke(); }
    const sleeve = new Path2D(); sleeve.moveTo(-0.52, 0.32); sleeve.quadraticCurveTo(-0.4, 0, -0.5, -0.46); sleeve.lineTo(-2.4, -0.8); sleeve.lineTo(-2.4, 0.2); sleeve.closePath(); g.fillStyle = '#2b1f45'; g.lineWidth = 0.045; g.strokeStyle = INK; g.stroke(sleeve); g.fill(sleeve);
    g.save(); g.clip(sleeve); for (let i = 0; i < 60; i++) { const u = -2.3 + i * 0.034; g.beginPath(); g.moveTo(u, 0.4); g.quadraticCurveTo(u + 0.12, 0, u - 0.05, -0.35); g.strokeStyle = 'rgba(160,140,220,.4)'; g.lineWidth = 0.009; g.stroke(); } g.restore();
    for (const u of [-0.62, -0.74]) { g.beginPath(); g.arc(u, -0.33, 0.032, 0, 7); g.fillStyle = COPPER; g.fill(); }
  }
  g.restore();
}

export const plastics = () => plasticsArt({
  colors: ['#1d1836', '#3a2c66'], ink: INK, edge: '#cdbdf5', n: 30,
  motif: (d) => { for (const m of [(x) => x, mirror]) { const x = m(X(-0.125)); d.disc(x, 0.262, 0.0215).fill('#e6dcc0').stroke(INK, 0.001); d.path([[0.004, 0.017], [-0.0075, -0.001], [-0.0005, 0.0005], [-0.0045, -0.0165], [0.0085, 0.0038], [0.0012, 0.0024]].map(([a, b]) => [x + (m(0) ? -a : a), 0.262 + b]), true).fill('#5b2f86').stroke(INK, 0.0008); } },
});

export function art() {
  const d = new Draw({ ink: INK, cream: BONE, line: '#9c8cc8', lane: '#1c2038', seed: 23, font: FONT }), { g } = d, C = [ORB.x, ORB.y], rnd = () => d.rnd();
  d.sky([[0, '#1a1d38'], [0.3, '#272a52'], [0.46, '#3a3670'], [0.58, '#2c2b54'], [0.75, '#24233f'], [1, '#33304e']]);
  // ── Nuées : des volutes grattées, blanches au bord, noires au creux.
  const puffs = Array.from({ length: 64 }, (_, i) => { const y = 0.02 + 0.64 * ((i * 0.618) % 1), x = 0.6 * rnd(); return { x, y, r: 0.03 + 0.05 * rnd() }; }).sort((a, b) => b.y - a.y);
  for (const { x, y, r } of puffs) {
    d.glow(x, y, r, 'rgba(122,120,190,.2)'); d.glow(x + r * 0.2, y - r * 0.5, r * 0.95, 'rgba(6,6,20,.45)');
    const away = clamp(Math.hypot(x - C[0], y - C[1]) / 0.12);
    for (let j = 0; j < 15; j++) { const q = r * (0.98 - j * 0.052), a0 = 0.15 + 0.05 * j + 0.25 * rnd(), a1 = 2.95 - 0.05 * j - 0.3 * rnd(), pts = []; for (let i = 0; i <= 22; i++) { const a = a0 + ((a1 - a0) * i) / 22, w = 1 + 0.055 * Math.sin(a * 7 + x * 90) + 0.03 * Math.sin(a * 13 + j); pts.push([x + q * w * Math.cos(a), y + q * 0.72 * w * Math.sin(a)]); } d.path(pts).stroke(`rgba(206,210,244,${(0.52 - j * 0.03) * (0.35 + 0.65 * away)})`, 0.0009 - j * 0.00003); }
  }
  // Pluie oblique.
  for (let i = 0; i < 900; i++) { const x = 0.62 * rnd(), y = 0.68 * rnd(), l = 0.008 + 0.016 * rnd(); d.path([[x, y], [x - l * 0.35, y - l]]).stroke('rgba(190,200,240,.13)', 0.00035); }
  // ── En haut, le dallage du laboratoire : dalles inégales, creusées de tailles.
  const edge = (x) => 0.628 + 0.012 * Math.sin(x * 23) + 0.006 * Math.sin(x * 61);
  d.path([[-0.01, edge(0)], ...Array.from({ length: 41 }, (_, i) => [(i / 40) * 0.62, edge((i / 40) * 0.62)]), [0.62, H], [-0.01, H]], true).fill('#2b2a42').stroke('#0b0c16', 0.004);
  g.save(); g.clip();
  for (let j = 0, y = 0.6; y < H; j++) {
    const h = 0.034 + 0.012 * rnd(); let x = -0.03 * rnd() - 0.01;
    while (x < W + 0.02) {
      const w = 0.04 + 0.05 * rnd(), t = rnd(), o = () => 0.0016 * (rnd() - 0.5), q = [[x + 0.0014 + o(), y + 0.0014 + o()], [x + w - 0.0014 + o(), y + 0.0014 + o()], [x + w - 0.0014 + o(), y + h - 0.0014 + o()], [x + 0.0014 + o(), y + h - 0.0014 + o()]], v = [58, 57, 86].map((c) => Math.round(c * (0.78 + 0.5 * t)));
      d.path(q, true).fill(`rgb(${v})`).stroke('#0d0d1a', 0.0009);
      d.path([q[3], q[2]]).stroke('rgba(214,214,246,.5)', 0.0007); d.path([q[0], q[3]]).stroke('rgba(214,214,246,.28)', 0.0005);
      for (let i = 0; i < w / 0.0024; i++) { const u = x + 0.002 + i * 0.0024, l = h * (0.2 + 0.6 * rnd()) * (0.5 + 0.5 * t); d.path([[u, y + 0.002], [u + 0.003, y + 0.002 + l]]).stroke('rgba(8,8,22,.5)', 0.0005); }
      if (t > 0.72) { let a = x + w * rnd(), b = y + h; const p = [[a, b]]; while (b > y) p.push([(a += 0.007 * (rnd() - 0.5)), (b -= 0.005)]); d.path(p).stroke('#0b0b18', 0.0009); }
      x += w;
    }
    y += h;
  }
  g.restore();
  d.glow(BED.x, 0.8, 0.26, 'rgba(120,96,220,.5)'); d.glow(X(0.155), 0.76, 0.09, 'rgba(70,220,120,.26)'); for (const [x, y] of JARS) d.glow(x, y, 0.07, 'rgba(70,230,120,.3)');
  // Cercles de craie : l'épure galvanique, sous la table et les bobines.
  const chalk = 'rgba(236,232,214,.62)';
  for (const c of COILS) { for (const r of [0.036, 0.0395, 0.058]) d.disc(c.x, c.y, r).stroke(chalk, 0.0008); for (let i = 0; i < 48; i++) { const a = (i * Math.PI) / 24, r1 = i % 4 ? 0.043 : 0.048; d.path([[c.x + 0.0395 * Math.cos(a), c.y + 0.0395 * Math.sin(a)], [c.x + r1 * Math.cos(a), c.y + r1 * Math.sin(a)]]).stroke(chalk, 0.0006); } }
  for (const r of [0.052, 0.056, 0.128]) d.disc(BED.x, BED.y, r).stroke(chalk, 0.0008);
  for (let i = 0; i < 7; i++) { const a = Math.PI / 2 + (i * 2 * Math.PI) / 7, b = Math.PI / 2 + ((i + 3) * 2 * Math.PI) / 7; d.path([[BED.x + 0.128 * Math.cos(a), BED.y + 0.128 * Math.sin(a)], [BED.x + 0.128 * Math.cos(b), BED.y + 0.128 * Math.sin(b)]]).stroke('rgba(236,232,214,.36)', 0.0007); }
  // ── La foudre : elle tombe de la table à l'œil, puis se ramifie en nerfs vers tous les tirs.
  d.glow(...C, 0.21, 'rgba(118,88,255,.62)');
  const nerves = [];
  lightning(rnd, AXIS, 0.7, -Math.PI / 2, 0.215, 0.0021, 2, nerves);
  for (const [x, y, w] of [[RAMPS.jacob[0][0], 0.61, 0.0013], [RAMPS.paratonnerre[0][0], 0.61, 0.0013], [CRYPT.x, 0.63, 0.001], [X(-0.175), 0.63, 0.001], [0.04, 0.6, 0.0009], [0.52, 0.6, 0.0009], [0.2, 0.27, 0.001], [0.36, 0.27, 0.001], [0.05, 0.33, 0.0008], [0.51, 0.33, 0.0008], [0.28, 0.2, 0.0011], [0.12, 0.2, 0.0007], [0.44, 0.2, 0.0007]]) { const a = Math.atan2(y - C[1], x - C[0]), r = 0.094; lightning(rnd, C[0] + r * Math.cos(a), C[1] + r * Math.sin(a), a, Math.hypot(x - C[0], y - C[1]) - r + 0.012, w, 2, nerves); }
  burn(d, nerves, 0.9);
  // ── Les deux mains.
  d.glow(0.16, 0.425, 0.09, 'rgba(8,8,24,.75)'); d.glow(0.4, 0.425, 0.09, 'rgba(8,8,24,.75)');
  hand(d, 0.0985, 0.3985, 0.07, 1, 0.2, true); hand(d, 0.4615, 0.3985, 0.07, -1, 0.2, false);
  for (const s of [-1, 1]) burn(d, lightning(rnd, AXIS + s * 0.1125, 0.418, s > 0 ? Math.PI : 0, 0.017, 0.0011, 1));
  // ── Le galvanomètre : un anneau de cuivre gradué autour de l'œil.
  d.rings(...C, [[0.0965, INK], [0.095, COPPER], [0.0935, INK], [0.0925, '#231b3e'], [0.061, INK]]);
  for (let i = 0; i < 180; i++) { const a = (i * Math.PI) / 90, r0 = i % 5 ? 0.0898 : i % 15 ? 0.0882 : 0.0862; d.path([[C[0] + r0 * Math.cos(a), C[1] + r0 * Math.sin(a)], [C[0] + 0.0915 * Math.cos(a), C[1] + 0.0915 * Math.sin(a)]]).stroke('#d9a27a', i % 15 ? 0.0005 : 0.001); }
  for (let i = 0; i < 90; i++) { const a = rnd() * 6.2832, r = 0.0625 + 0.004 * rnd(); d.path([[C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)], [C[0] + (r + 0.008 + 0.012 * rnd()) * Math.cos(a + 0.05), C[1] + (r + 0.008 + 0.012 * rnd()) * Math.sin(a + 0.05)]]).stroke('rgba(150,130,230,.3)', 0.0005); }
  // Paupières : l'œil s'ouvre dans l'anneau.
  d.disc(...C, 0.0605).fill('#a89b74'); for (let i = 0; i < 150; i++) { const a = (i * Math.PI) / 75; d.path([[C[0] + 0.0525 * Math.cos(a), C[1] + 0.0525 * Math.sin(a)], [C[0] + 0.06 * Math.cos(a + 0.07), C[1] + 0.06 * Math.sin(a + 0.07)]]).stroke('rgba(24,16,40,.6)', 0.0007); }
  d.disc(...C, 0.0605).stroke(COPPER, 0.0012);
  iris(d);
  d.bottom();
  // Couloirs du haut.
  for (const m of [(x) => x, mirror]) { d.lane([[m(0.034), 0.67], [m(0.034), 0.93]], 0.034, '#1c2038'); d.chevrons(m(0.034), 0.69, 0.88, 5, '#cfc4f2'); }
  d.lane([[X(-0.175), 0.68], [X(-0.175), 0.89]], 0.05, '#17352a'); d.chevrons(X(-0.175), 0.7, 0.86, 4, '#9dffb4', 0.012);
  d.lane([[CRYPT.x, 0.675], [CRYPT.x, 0.715]], 0.036, '#2a2a34'); d.hole(CRYPT.x, CRYPT.y, CRYPT.r, '#12241a');
  d.lane([[HEARTJAR.x, HEARTJAR.y + 0.004], [HEARTJAR.x, HEARTJAR.back - 0.004]], 0.022, '#4a1a2a');
  for (const p of JARS) d.bumper(p, 0.0235, '#17352a');
  // L'aimant : bobine plate vue de dessus.
  d.rings(MAGNET.x, MAGNET.y, [[0.027, INK], [0.0258, COPPER], [0.0242, INK]]);
  for (let i = 0; i < 9; i++) d.disc(MAGNET.x, MAGNET.y, 0.0232 - i * 0.0019).stroke(i % 2 ? '#8a4a24' : '#dd8f58', 0.0012);
  d.disc(MAGNET.x, MAGNET.y, 0.0058).fill('#cfd6e6').stroke(INK, 0.0008);
  for (let i = 0; i < 3; i++) d.slot([0.0265, 0.4475 + i * 0.033], [0.0265, 0.476 + i * 0.033]);
  d.banner('LA CRÉATURE', 0.2435, 0.082, 0.0112, 2, { fill: '#3a1f5e', edge: '#cdbdf5', size: 0.0112, spacing: 0.0018 });
  d.inserts(INSERTS, {
    'fleche-orbite-g': ['RONDE'], 'fleche-labo': ['BOCAUX'], 'fleche-jacob': ['JACOB'], 'fleche-table': ['LA TABLE', 0, -0.021], 'fleche-paratonnerre': ['TOIT'], 'fleche-crypte': ['CRYPTE'], 'fleche-captif': ['CŒUR'], 'fleche-orbite-d': ['FIL'],
    orage: ['ORAGE', 0, -0.0125], aimant: ['AIMANT', 0, -0.0125], pouls: ['POULS', 0, -0.0125],
    'mission-1': ['TOMBES', 0, -0.0125], 'mission-2': ['ORGANES', 0, -0.0125], 'mission-3': ['ORAGE', 0, -0.0125], 'mission-4': ['FIANCÉE', 0, -0.0125], 'mission-5': ['GLACE', 0, -0.0125], 'mission-6': ['LUI', 0, -0.0125],
    'bobine-g-2': ['BOBINE', 0, -0.0112], 'bobine-d-2': ['BOBINE', 0, -0.0112], cap: ['CRYPTE', 0.002, -0.0112], extra: ['CADEAU', -0.002, -0.0112], relance: ['RELANCE', 0, -0.018, 0.0052],
  });
  void VIO; void soft;
  return d.grain(14000).canvas;
}
