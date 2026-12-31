// Illustration : une veduta de nuit à la manière des Guardi. L'eau du bassin faite de touches, les palais qui s'y
// défont, la lune au milieu ; au premier plan le dallage du quai et deux masques. Tout est tracé ici.
import { AXIS, H, W, X, mirror } from '../../kit/cabinet.js';
import { Draw, plasticsArt } from '../../view/draw.js';
import { BUMPERS, CELL, LION, QUAY, WHEEL } from './plan.js';
import { C, INSERTS } from './look.js';

const INK = '#0b1414', CREAM = '#f6e9c8', GOLD = '#d9a441', RED = '#a81c2c', DEEP = '#08262a', WATER = '#0f4a4a';
export const FONT = '"Bodoni 72", Didot, "Bodoni MT", Georgia, serif';
const mix = (a, b, t) => `rgb(${[0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * t)).join()})`;

/** Volute de rocaille. */
const scroll = (d, x, y, r, turn, way = 1, c = GOLD, w = 0.0016) => { const p = []; for (let i = 0; i <= 34; i++) { const a = turn + way * i * 0.2, q = r * (1 - i / 38); p.push([x + q * Math.cos(a), y + q * Math.sin(a)]); } d.curve(p).stroke(INK, w * 2.1); d.curve(p).stroke(c, w); };
/** Plume d'autruche : une tige, des barbes. */
const plume = (d, x, y, l, a, bend, [dark, mid, light]) => {
  const stem = (t) => { const q = a + bend * t * t; return [x + l * t * Math.cos(q), y + l * t * Math.sin(q)]; };
  for (let j = 0; j < 46; j++) {
    const t = 0.1 + (0.9 * j) / 46, [px, py] = stem(t), q = a + bend * t * t * 1.6, w = l * 0.27 * Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.86)) ** 0.7;
    for (const s of [-1, 1]) d.curve([[px, py], [px + w * 0.6 * Math.cos(q + s * 0.95), py + w * 0.6 * Math.sin(q + s * 0.95)], [px + w * Math.cos(q + s * (0.45 + 0.35 * d.rnd())), py + w * Math.sin(q + s * (0.45 + 0.35 * d.rnd()))]]).stroke([dark, mid, mid, light][Math.floor(d.rnd() * 4)], 0.0011);
  }
  d.curve(Array.from({ length: 9 }, (_, i) => stem(i / 8))).stroke(light, 0.0009);
};
/** Demi-masque de Colombine, à dentelle d'or ; `s` : demi-largeur. */
function columbine(d, x, y, s, turn) {
  const { g } = d;
  const F = [['#5c0f1c', '#a81c2c', '#e8596a'], ['#0d3f42', '#1f8f86', '#9fe6d4'], ['#7a5210', '#d9a441', '#ffe9a8']];
  for (const [i, a, l, b] of [[1, 1.9, 1.75, 0.5], [0, 1.62, 2.05, 0.28], [2, 1.42, 1.9, -0.2], [1, 1.18, 1.95, -0.42], [0, 0.95, 1.7, -0.6]]) plume(d, x + s * 0.28 * Math.cos(a), y + s * 0.3, s * l, a + turn, b, F[i]);
  g.save(); g.translate(x, y); g.rotate(turn); g.scale(s, s);
  const shape = [[-1, 0.3], [-0.72, 0.5], [-0.3, 0.42], [0, 0.3], [0.3, 0.42], [0.72, 0.5], [1, 0.3], [0.96, -0.12], [0.62, -0.42], [0.28, -0.32], [0.1, -0.12], [0, 0.02], [-0.1, -0.12], [-0.28, -0.32], [-0.62, -0.42], [-0.96, -0.12]];
  d.curve(shape, true).fill(INK).stroke(INK, 0.1);
  const s1 = g.createLinearGradient(-0.8, 0.6, 0.8, -0.5); s1.addColorStop(0, '#fff8ea'); s1.addColorStop(0.5, '#ead9b8'); s1.addColorStop(1, '#a58a68');
  d.curve(shape, true).fill(s1);
  g.save(); d.curve(shape, true); g.clip();
  for (const m of [-1, 1]) { for (let i = 0; i < 9; i++) { const a = (i / 8) * Math.PI * 1.1 + 0.2; d.curve([[m * 0.45, 0.02], [m * (0.45 + 0.4 * Math.cos(a)), 0.02 + 0.3 * Math.sin(a)], [m * (0.45 + 0.7 * Math.cos(a + 0.25)), 0.02 + 0.5 * Math.sin(a + 0.25)]]).stroke(GOLD, 0.03); } d.glow(m * 0.5, -0.25, 0.3, 'rgba(200,60,60,.35)', 'rgba(200,60,60,0)'); }
  g.restore();
  for (const m of [-1, 1]) { const eye = [[m * 0.16, 0], [m * 0.34, 0.15], [m * 0.6, 0.14], [m * 0.76, 0.02], [m * 0.56, -0.1], [m * 0.32, -0.1]]; d.curve(eye, true).fill('#0a0808').stroke(GOLD, 0.045); }
  d.curve(shape, true).stroke(GOLD, 0.055);
  for (let i = 0; i < 9; i++) { const t = -0.8 + i * 0.2; d.disc(t, 0.44 - 0.1 * Math.exp(-t * t * 14), 0.035).fill(i % 2 ? RED : '#ffe9a8'); }
  g.restore();
}
/** La bauta : tricorne noir, masque blanc à menton avancé, camail de dentelle. */
function bauta(d, x, y, s, turn) {
  const { g } = d;
  g.save(); g.translate(x, y); g.rotate(turn); g.scale(s, s);
  d.curve([[-0.95, -1.35], [-0.92, -0.5], [-0.72, 0.3], [0, 0.62], [0.72, 0.3], [0.92, -0.5], [0.95, -1.35], [0, -1.6]], true).fill('#0c0c10').stroke(GOLD, 0.03);
  for (let i = 0; i < 26; i++) { const u = -0.86 + (i / 25) * 1.72; d.path([[u * 0.8, 0.12 - 0.5 * u * u], [u, -1.34 - 0.1 * Math.cos(u * 2)]]).stroke('rgba(217,164,65,.28)', 0.012); }
  const face = [[-0.5, 0.36], [0, 0.46], [0.5, 0.36], [0.5, -0.05], [0.4, -0.38], [0.52, -0.78], [0, -0.92], [-0.52, -0.78], [-0.4, -0.38], [-0.5, -0.05]];
  d.curve(face, true).fill(INK).stroke(INK, 0.09);
  const s1 = g.createLinearGradient(-0.5, 0.3, 0.6, -0.7); s1.addColorStop(0, '#fffaf0'); s1.addColorStop(0.55, '#e3d6bd'); s1.addColorStop(1, '#8a7a68');
  d.curve(face, true).fill(s1);
  d.curve([[-0.06, 0.12], [-0.13, -0.24], [0, -0.33], [0.13, -0.24], [0.06, 0.12]]).stroke('#a8967c', 0.035);
  d.curve([[-0.4, -0.36], [0, -0.44], [0.4, -0.36]]).stroke('#7d6d5a', 0.045);
  for (const m of [-1, 1]) { d.curve([[m * 0.1, 0.06], [m * 0.22, 0.16], [m * 0.4, 0.13], [m * 0.44, 0.04], [m * 0.26, -0.02]], true).fill('#08070a'); d.curve([[m * 0.08, 0.17], [m * 0.24, 0.27], [m * 0.46, 0.21]]).stroke('#bcaa8c', 0.03); }
  d.curve([[-1.2, 0.36], [-0.72, 0.96], [-0.1, 0.78], [0, 1.14], [0.1, 0.78], [0.72, 0.96], [1.2, 0.36], [0.45, 0.5], [0, 0.4], [-0.45, 0.5]], true).fill('#101015').stroke(GOLD, 0.05);
  g.restore();
}
/** Façade qui se défait dans l'eau : [x0, x1, y du quai, longueur, couleur, nombre de fenêtres]. */
function mirrored(d, x0, x1, y, l, tone, n) {
  const rows = 46;
  for (let i = 0; i < rows; i++) {
    const t = i / rows, w = l / rows, jig = 0.0035 * Math.sin(i * 1.9 + x0 * 90) * (0.3 + t * 1.6), fade = (1 - t) ** 0.8;
    d.g.globalAlpha = 0.86 * fade;
    d.path([[x0 + jig, y - t * l], [x1 + jig * 0.8, y - t * l]]).stroke(tone, w * 1.15);
    if (i % 9 > 2 && i % 9 < 7 && i < 38) for (let j = 0; j < n; j++) { const u = x0 + ((j + 0.5) * (x1 - x0)) / n; d.path([[u - 0.0032 + jig * 1.4, y - t * l], [u + 0.0032 + jig * 1.4, y - t * l]]).stroke(i % 9 < 5 ? '#ffcf72' : '#3a2018', w * 0.9); }
  }
  d.g.globalAlpha = 1;
}
export const plastics = () => plasticsArt({ colors: ['#0d3c3f', '#8e1626'], ink: INK, edge: GOLD, n: 22, motif: (d) => { for (const m of [(x) => x, mirror]) for (const [u, y, r] of [[-0.262, 0.42, 0.007], [-0.262, 0.575, 0.007]]) d.star(m(X(u)), y, r, 4, Math.PI / 2, 0.3).fill(GOLD); } });

/** La lune et son reflet : sur le plateau et sur les quartiers de la fenêtre. */
export function moon(d) {
  const [x, y] = C, r = 0.0515;
  d.g.save(); d.disc(x, y, r); d.g.clip();
  d.disc(x, y, r).fill('#0b3438');
  d.glow(x, y + 0.004, r * 1.1, 'rgba(255,236,176,.75)', 'rgba(60,140,130,0)');
  d.disc(x, y + 0.012, 0.0235).fill('#fff1c4');
  for (const [u, v, q] of [[-0.007, 0.018, 0.0052], [0.006, 0.008, 0.0066], [0.009, 0.021, 0.003], [-0.009, 0.006, 0.0036]]) d.glow(x + u, y + v, q, 'rgba(190,150,90,.6)', 'rgba(190,150,90,0)');
  let q = 5; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 90; i++) { const v = -0.013 - 0.036 * rnd(), w = (0.004 + 0.017 * rnd()) * (1 + (v + 0.013) * 8), u = (rnd() - 0.5) * 0.026; d.path([[x + u - w / 2, y + v], [x + u + w / 2, y + v]]).stroke(rnd() > 0.35 ? '#ffe9ae' : '#1c5a5a', 0.0011); }
  d.g.restore();
}

export function art() {
  const d = new Draw({ ink: INK, cream: CREAM, line: GOLD, lane: DEEP, seed: 41, font: FONT }), { g } = d;
  d.sky([[0, '#0a2224'], [0.24, '#14605a'], [0.36, '#1b7a6e'], [0.48, '#156058'], [0.62, '#0f4a50'], [0.8, '#0d3348'], [1, '#0b1f38']]);
  // Lueurs du couchant sur l'eau, chaudes à gauche, froides à droite.
  for (const [u, y, r, c] of [[-0.2, 0.62, 0.24, 'rgba(236,140,70,.42)'], [0.22, 0.66, 0.22, 'rgba(214,92,86,.32)'], [0, 0.42, 0.24, 'rgba(255,224,150,.36)'], [0.05, 0.98, 0.22, 'rgba(60,140,170,.4)'], [-0.12, 0.98, 0.18, 'rgba(255,150,70,.3)'], [0.1, 0.8, 0.16, 'rgba(255,176,96,.24)']]) d.glow(X(u), y, r, c, 'rgba(0,0,0,0)');
  // Les palais, renversés dans le bassin.
  for (const [a, b, y, l, c, n] of [[0.008, 0.052, 0.69, 0.2, '#b9583e', 2], [0.05, 0.1, 0.665, 0.17, '#e0a878', 3], [0.1, 0.138, 0.64, 0.12, '#8f4a4a', 2], [0.51, 0.556, 0.69, 0.2, '#d9905c', 2], [0.462, 0.512, 0.665, 0.17, '#a34c44', 3], [0.424, 0.464, 0.64, 0.12, '#e3bd90', 2]]) mirrored(d, a, b, y, l, c, n);
  for (const [a, b, y, l, c, n] of [[X(-0.2), X(-0.12), 1.12, 0.15, '#7c4a3c', 4], [X(-0.1), X(0), 1.15, 0.13, '#a8785a', 5], [X(0.03), X(0.13), 1.14, 0.15, '#6c4450', 5], [X(0.14), X(0.21), 1.1, 0.16, '#a86a50', 3]]) mirrored(d, a, b, y, l, c, n);
  // Le clapot : des milliers de touches, plus larges vers le joueur.
  for (let i = 0; i < 5200; i++) {
    const y = 0.25 + d.rnd() * 0.96, near = 1.25 - y, x = d.rnd() * W, l = (0.004 + 0.02 * d.rnd()) * (0.45 + near * 0.8), q = d.rnd(), glow = Math.exp(-(((x - AXIS) / (0.05 + 0.05 * d.rnd())) ** 2));
    g.globalAlpha = 0.16 + 0.34 * d.rnd();
    const c = d.rnd() < glow * 0.55 ? '#ffe7a6' : q < 0.3 ? '#062326' : q < 0.6 ? '#2f9484' : q < 0.8 ? '#0f5557' : q < 0.93 ? '#7cc9b0' : '#f0b26a';
    d.curve([[x - l / 2, y], [x, y + l * 0.07 * (q - 0.5)], [x + l / 2, y]]).stroke(c, 0.0006 + 0.0011 * d.rnd() * (0.4 + near));
  }
  g.globalAlpha = 1;
  // Une nuée de gondoles, de dos, au loin.
  const barque = (x, y, s, m = 1) => { g.save(); g.translate(x, y); g.scale(m * s, s); d.curve([[-1.15, 0.42], [-0.9, 0.05], [-0.4, -0.14], [0.35, -0.14], [0.85, 0.04], [1.12, 0.5], [0.8, 0.2], [0.3, 0.06], [-0.4, 0.06], [-0.85, 0.22]], true).fill('#07090b').stroke(GOLD, 0.02); d.path([[1.12, 0.5], [1.2, 0.34], [1.06, 0.3]]).stroke('#e8e4d8', 0.05); d.curve([[-0.6, 0.12], [-0.62, 0.42], [-0.55, 0.62]]).stroke('#efe6d2', 0.09); d.disc(-0.55, 0.7, 0.075).fill('#caa07c'); d.path([[-0.68, 0.76], [-0.42, 0.76]]).stroke(GOLD, 0.05); d.path([[-0.42, 0.52], [-0.05, -0.42]]).stroke('#8a5a30', 0.035); d.path([[-0.1, 0.06], [-0.1, 0.26], [0.22, 0.26], [0.22, 0.06]], true).fill(RED); d.disc(0.95, 0.42, 0.05).fill('#ffd070'); for (let i = 0; i < 8; i++) d.path([[-0.9 + 0.1 * Math.sin(i * 2), -0.22 - i * 0.05], [0.9 - i * 0.07, -0.22 - i * 0.05]]).stroke(i % 2 ? 'rgba(6,20,22,.5)' : 'rgba(255,214,120,.3)', 0.02); g.restore(); };
  barque(X(-0.128), 0.522, 0.026); barque(X(0.13), 0.527, 0.024, -1); barque(X(0.125), 1.045, 0.02, -1);
  // Les deux masques, de part et d'autre de la lune.
  columbine(d, X(-0.158), 0.447, 0.031, 0.16); bauta(d, X(0.162), 0.452, 0.03, -0.1);

  // Le quai : dallage en échiquier, blanc d'Istrie et rouge de Vérone, qui fuit vers la lune.
  g.save(); d.path([[0, 0], [W, 0], [W, 0.235], [AXIS + 0.12, 0.262], [AXIS, 0.268], [AXIS - 0.12, 0.262], [0, 0.235]], true); g.clip();
  g.fillStyle = '#c9b797'; g.fillRect(0, 0, W, 0.3);
  const row = (i) => 0.62 - 0.62 / (1 + i * 0.075), at = (j, y) => AXIS + j * 0.062 * (1 - y / 0.62);
  for (let i = 0; i < 12; i++) for (let j = -12; j < 12; j++) { const [y0, y1] = [row(i), row(i + 1)], k = d.rnd(); d.path([[at(j, y0), y0], [at(j + 1, y0), y0], [at(j + 1, y1), y1], [at(j, y1), y1]], true).fill((i + j) % 2 ? mix([126, 34, 40], [92, 22, 32], k) : mix([236, 222, 194], [206, 190, 160], k)).stroke('rgba(20,16,14,.55)', 0.0007); }
  for (let i = 0; i < 260; i++) { const x = d.rnd() * W, y = d.rnd() * 0.27, a = d.rnd() * 6; d.curve([[x, y], [x + 0.008 * Math.cos(a), y + 0.008 * Math.sin(a)], [x + 0.02 * Math.cos(a + 0.5), y + 0.02 * Math.sin(a + 0.5)]]).stroke(d.rnd() > 0.5 ? 'rgba(255,250,235,.22)' : 'rgba(60,30,26,.25)', 0.0005); }
  for (let i = 0; i < 70; i++) { const v = d.rnd() * 0.26; g.globalAlpha = 0.2; d.path([[AXIS - 0.05 * d.rnd(), v], [AXIS + 0.05 * d.rnd(), v]]).stroke('#fff0c0', 0.0022); } g.globalAlpha = 1;
  g.restore();
  d.path([[0, 0.235], [AXIS - 0.12, 0.262], [AXIS, 0.268], [AXIS + 0.12, 0.262], [W, 0.235]]).stroke(INK, 0.0085).stroke('#efe4cc', 0.006).stroke('#b7a587', 0.0012);

  // Médaillon : cadre de rocaille autour de la lune.
  d.rings(...C, [[0.1165, INK], [0.1148, GOLD], [0.1122, INK], [0.111, '#0e2f36'], [0.0862, INK], [0.0848, GOLD], [0.0826, INK], [0.0816, '#5c1020'], [0.056, INK], [0.0548, GOLD]]);
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6 + Math.PI / 12, q = 0.121; scroll(d, C[0] + q * Math.cos(a), C[1] + q * Math.sin(a), 0.0105, a + 1.9, i % 2 ? 1 : -1); }
  for (let i = 0; i < 72; i++) { const a = (i * Math.PI) / 36, q = (r) => [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)]; d.path([q(0.0868), q(i % 6 ? 0.0885 : 0.09)]).stroke(GOLD, 0.0008); }
  for (let i = 0; i < 24; i++) { const a = (i * Math.PI) / 12, x = C[0] + 0.0702 * Math.cos(a), y = C[1] + 0.0702 * Math.sin(a); if (Math.abs(Math.sin(a)) > 0.72) continue; d.star(x, y, 0.0052, 4, a, 0.34).fill(GOLD); }
  moon(d);

  d.bottom();
  for (const m of [(x) => x, mirror]) { d.lane([[m(0.034), 0.66], [m(0.034), 0.93]], 0.034); d.chevrons(m(0.034), 0.755, 0.9, 4, '#5fd4bc'); }
  // Le Grand Canal, entre ses quais, et ses deux bras.
  const canal = [[QUAY.x, 0.62], [QUAY.x, 0.76], [QUAY.x, 0.875]], left = [[QUAY.x, 0.865], [X(-0.058), 0.915], [X(-0.128), 0.945]], right = [[QUAY.x, 0.865], [X(-0.004), 0.915], [X(0.08), 0.938], [X(0.21), 0.955], [X(0.2455), 0.925]];
  for (const [w, c] of [[0.05, INK], [0.0475, '#e9dcc0'], [0.0445, INK]]) { d.path(canal).stroke(c, w); d.curve(left).stroke(c, w * 0.86); d.curve(right).stroke(c, w * 0.86); }
  d.path(canal).stroke('#0f6a62', 0.0425); d.curve(left).stroke('#0f6a62', 0.0365); d.curve(right).stroke('#0f6a62', 0.0365);
  for (let i = 0; i < 420; i++) { const list = [canal, canal, left, right, right][Math.floor(d.rnd() * 5)], j = Math.floor(d.rnd() * (list.length - 1)), t = d.rnd(), [a, b] = [list[j], list[j + 1]], x = a[0] + (b[0] - a[0]) * t + (d.rnd() - 0.5) * 0.022, y = a[1] + (b[1] - a[1]) * t + (d.rnd() - 0.5) * 0.012, l = 0.004 + 0.007 * d.rnd(); d.path([[x - l / 2, y], [x + l / 2, y]]).stroke(['#0a4a48', '#3fb39c', '#ffd98a', '#0c5752'][Math.floor(d.rnd() * 4)], 0.0008); }
  d.chevrons(QUAY.x, 0.645, 0.69, 2, CREAM, 0.0085);
  d.lane([[CELL.x, CELL.y + 0.004], [CELL.x, CELL.back - 0.004]], 0.02);
  // Soleil d'or sous la bouche du lion, roue de la noria, cocardes des verreries.
  d.rays(LION.x, LION.y, 18, 0.036, ['rgba(217,164,65,.95)', 'rgba(92,16,32,.9)']);
  d.hole(LION.x, LION.y, LION.r, '#3a0c14');
  d.rings(WHEEL.x, WHEEL.y, [[0.036, INK], [0.0348, GOLD], [0.0335, '#0f5557']]).rays(WHEEL.x, WHEEL.y, 8, 0.0315, ['#e9dcc0', '#0f5557']);
  BUMPERS.forEach((b, i) => d.bumper(b, 0.0235, ['#5c1020', '#7a4a10', '#0d4a34'][i]));
  for (const [a, b] of [[[X(-0.112), 0.662], [X(-0.063), 0.687]], [[X(-0.007), 0.687], [X(0.042), 0.662]]]) d.path([a, b]).stroke(INK, 0.008).stroke('#000', 0.0045);
  // Fumées de la fête, au fond.
  for (let i = 0; i < 5; i++) scroll(d, X(-0.05 + i * 0.045), 1.165 + 0.01 * (i % 2), 0.012, i, i % 2 ? 1 : -1, 'rgba(246,233,200,.7)', 0.0011);
  d.banner('CARNAVAL DE VENISE', 0.243, 0.1, 0.0115, 2, { fill: RED, edge: GOLD, size: 0.0108, spacing: 0.0011 });
  d.inserts(INSERTS, {
    'fleche-orbite-g': ['LAGUNE'], 'fleche-captif': ['LES PLOMBS'], 'fleche-rialto': ['RIALTO'], 'fleche-masque': ['MASQUES'], 'fleche-canal': ['GRAND CANAL'], 'fleche-cloche': ['HORLOGE'], 'fleche-soupirs': ['SOUPIRS'], 'fleche-lion': ['LE LION'], 'fleche-orbite-d': ['LAGUNE'],
    'mission-1': ['LE BAL'], 'mission-2': ['LES PLOMBS'], 'mission-3': ['LE VERRE'], 'mission-4': ['LA RÉGATE'], 'mission-5': ['LA LETTRE'], 'mission-6': ['BUCENTAURE'], cap: ['MISSION'], extra: ['BILLE EN PLUS'],
    'pont-2': ['RIALTO', 0, 0.0125], 'cle-2': ['ÉVASION', 0, -0.0115], 'maree-1': ['MARÉE', 0, -0.0095, 0.0032], 'verre-1': ['VERRE', 0, -0.0095, 0.0032], relance: ['RELANCE', 0, -0.018, 0.0052],
  });
  return d.grain(16000).canvas;
}
void H; void WATER;
