// Illustration : une lithographie de théâtre, d'un seul tenant. Au premier plan la salle et ses fauteuils de velours ; au centre
// le pavement de marbre du grand foyer ; à gauche le lac noir, sa grotte et ses cierges ; à droite les planches et la rampe ;
// au fond les loges. L'ombre du Fantôme traverse le tout.
import { AXIS, H, LANE, W, X, mirror } from '../../kit/cabinet.js';
import { Draw, plasticsArt } from '../../view/draw.js';
import { BUMPERS, CROSSINGS, LANDING, PIPES, ROSE, STAGE, TRAP } from './plan.js';
import { C, INSERTS } from './look.js';

export const FONT = 'Didot, "Bodoni 72", "Bodoni MT", Georgia, serif';
const INK = '#160a0c', CREAM = '#f3e5c6', GOLD = '#d9a441', PALE = '#f0cf86', RED = '#8e1420', WINE = '#4a0a14', MARBLE = '#e7dcc7', GREY = '#a99a8c', ROSEM = '#b06a58', GREEN = '#41695c', LAKE = '#0c2a30';
export const plastics = () => plasticsArt({ colors: ['#7d101c', '#96182a'], ink: INK, edge: GOLD, n: 40, motif: damask });

/** Semis de damas : palmettes en quinconce, ton sur ton. */
function damask(d) {
  for (let j = 0; j < 46; j++) for (let i = 0; i < 22; i++) {
    const x = 0.012 + i * 0.029 + (j % 2) * 0.0145, y = 0.012 + j * 0.0268;
    palmette(d, x, y, 0.0088, 'rgba(226,170,74,.42)');
  }
}
function palmette(d, x, y, r, color) {
  for (const a of [-1.15, -0.58, 0, 0.58, 1.15]) d.oval(x + 0.58 * r * Math.sin(a), y + 0.58 * r * Math.cos(a), r * 0.16, r * 0.46, -a).fill(color);
  d.disc(x, y - r * 0.18, r * 0.17).fill(color);
  for (const s of [-1, 1]) d.curve([[x, y - r * 0.35], [x + s * r * 0.5, y - r * 0.62], [x + s * r * 0.85, y - r * 0.2]]).stroke(color, r * 0.13);
}
/** Lyre, l'emblème du palais Garnier : elle y est partout, jusque sur les soupiraux. */
export function lyre(d, x, y, r, color, ink) {
  const side = (s) => [[x + s * 0.12 * r, y - 0.62 * r], [x + s * 0.55 * r, y - 0.45 * r], [x + s * 0.62 * r, y - 0.02 * r], [x + s * 0.36 * r, y + 0.38 * r], [x + s * 0.44 * r, y + 0.72 * r], [x + s * 0.74 * r, y + 0.78 * r]];
  for (const pass of ink ? [[ink, 0.24], [color, 0.13]] : [[color, 0.13]]) {
    for (const s of [-1, 1]) d.curve(side(s)).stroke(pass[0], pass[1] * r);
    d.path([[x - 0.42 * r, y + 0.55 * r], [x + 0.42 * r, y + 0.55 * r]]).stroke(pass[0], pass[1] * r);
    d.path([[x - 0.3 * r, y - 0.8 * r], [x + 0.3 * r, y - 0.8 * r]]).stroke(pass[0], pass[1] * r);
    d.path([[x, y - 0.8 * r], [x, y - 0.6 * r]]).stroke(pass[0], pass[1] * r);
  }
  for (const u of [-0.18, -0.06, 0.06, 0.18]) d.path([[x + u * r, y - 0.56 * r], [x + u * r, y + 0.55 * r]]).stroke(color, 0.035 * r);
}
/** La rosace : plafond de la salle, le lustre vu d'en bas, la lyre au cœur. */
export function rosace(d) {
  const [x, y] = [ROSE.x, ROSE.y], at = (a, r) => [x + r * Math.cos(a), y + r * Math.sin(a)];
  d.rings(x, y, [[0.058, GOLD], [0.0565, WINE]]);
  for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.2832, b = a + 0.1309; d.path([at(a - 0.1309, 0.0555), at(a, 0.03), at(b, 0.0555)], true).fill(i % 2 ? '#a5192a' : '#7a0f1c'); d.path([at(a, 0.0305), at(a, 0.0545)]).stroke(GOLD, 0.0006); }
  for (let i = 0; i < 24; i++) { const a = ((i + 0.5) / 24) * 6.2832; d.disc(...at(a, 0.0515), 0.0019).fill(PALE); }
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832; d.curve([at(a - 0.2, 0.0285), at(a, 0.0455), at(a + 0.2, 0.0285)]).stroke(GOLD, 0.0012); d.disc(...at(a, 0.0402), 0.0017).fill(CREAM); }
  d.rings(x, y, [[0.0295, INK], [0.0285, GOLD], [0.027, INK], [0.0262, '#123c40'], [0.0205, GOLD], [0.0196, WINE]]);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.2832; d.disc(...at(a, 0.0233), 0.0013).fill(PALE); }
  lyre(d, x, y, 0.0175, PALE);
}

/** Le Fantôme : chapeau, cape au vent, une lanterne. Une seule ombre. */
function shadow(d, x, y, s, color) {
  const p = (l) => l.map(([a, b]) => [x + a * s, y + b * s]);
  d.curve(p([[-0.1, 1.55], [-0.36, 1.5], [-0.62, 1.12], [-0.8, 0.55], [-1.12, 0.12], [-1.32, -0.18], [-0.95, -0.08], [-0.72, -0.2], [-0.4, -0.02], [-0.12, -0.2], [0.1, 0.02], [0.32, -0.14], [0.42, 0.4], [0.46, 0.86], [0.92, 1.02], [1.05, 1.14], [0.86, 1.24], [0.44, 1.2], [0.24, 1.5]]), true).fill(color);
  d.oval(x + 0.05 * s, y + 1.76 * s, 0.2 * s, 0.25 * s).fill(color);
  d.oval(x + 0.06 * s, y + 1.9 * s, 0.52 * s, 0.085 * s, 0.09).fill(color);
  d.path(p([[-0.2, 1.92], [-0.15, 2.28], [0.24, 2.32], [0.3, 1.97]]), true).fill(color);
}

export function art() {
  const d = new Draw({ ink: INK, cream: CREAM, line: GOLD, lane: '#5a0c18', font: FONT, seed: 11 }), { g } = d;
  d.sky([[0, '#3a070f'], [0.12, '#5c0c17'], [0.3, '#7a111e'], [0.5, '#6a0f1a'], [0.7, '#430a12'], [1, '#26060c']]);
  // Damas du velours.
  for (let j = 0; j < 40; j++) for (let i = 0; i < 20; i++) palmette(d, 0.014 + i * 0.0305 + (j % 2) * 0.01525, 0.016 + j * 0.0305, 0.0098, j < 21 ? 'rgba(214,72,72,.22)' : 'rgba(190,60,60,.14)');

  // La salle : rangs de fauteuils en arcs de cercle, qui regardent la scène.
  for (let j = 7; j >= 0; j--) {
    const R = 0.42 + j * 0.0265, cy = -0.265, n = 17 + j * 2, k = j / 7, tone = [`rgb(${116 + 40 * (1 - k)},${16 + 8 * (1 - k)},${28 + 8 * (1 - k)})`, `rgb(${84 + 26 * (1 - k)},10,20)`];
    for (let i = 0; i < n; i++) {
      const a = Math.PI / 2 + ((i - (n - 1) / 2) * 0.0315) / R, w = 0.0135, up = [Math.cos(a), Math.sin(a)], sd = [-up[1], up[0]], at = (u, v) => [AXIS + (R + v) * up[0] + u * sd[0], cy + (R + v) * up[1] + u * sd[1]];
      d.curve([at(-w, -0.004), at(-w * 1.02, 0.009), at(-w * 0.62, 0.0175), at(0, 0.0205), at(w * 0.62, 0.0175), at(w * 1.02, 0.009), at(w, -0.004)], true).fill(tone[1]).stroke(INK, 0.0009);
      d.curve([at(-w * 0.74, 0.0), at(-w * 0.74, 0.008), at(0, 0.0158), at(w * 0.74, 0.008), at(w * 0.74, 0.0)], true).fill(tone[0]);
      d.curve([at(-w * 0.99, 0.0095), at(-w * 0.62, 0.0178), at(0, 0.0208), at(w * 0.62, 0.0178), at(w * 0.99, 0.0095)]).stroke(GOLD, 0.0008);
      d.disc(...at(0, 0.0165), 0.0011).fill(PALE);
    }
  }

  // Le pavement : un grand disque de marbre incrusté, d'où part un tapis de dalles jusqu'à l'escalier.
  const pave = [[X(-0.105), 0.5], [X(-0.062), 0.555], [X(-0.03), 0.64], [X(0.052), 0.64], [X(0.075), 0.555], [X(0.105), 0.5]];
  d.path(pave, true).fill(MARBLE).stroke(INK, 0.003);
  for (let i = 0; i < 7; i++) { const y = 0.535 + i * 0.0152, q = (0.64 - y) / 0.14, a = X(-0.03 - 0.055 * q), b = X(0.052 + 0.04 * q); for (let k = 0; k < 5; k++) if ((i + k) % 2) { const u = (t, v) => a + (b - a) * t + 0 * v; d.path([[u(k / 5), y], [u((k + 1) / 5), y], [u((k + 1) / 5), y + 0.0152], [u(k / 5), y + 0.0152]], true).fill('rgba(150,130,115,.5)'); } }
  d.rings(...C, [[0.1365, INK], [0.1345, GOLD], [0.1325, INK], [0.131, MARBLE], [0.1125, INK], [0.1112, GREEN], [0.0855, INK], [0.0842, MARBLE], [0.0672, INK], [0.066, GOLD], [0.0642, INK], [0.063, ROSEM]]);
  const at = (a, r) => [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)];
  // En haut de la frise, le nom des missions suit l'arc.
  ['LOGE', 'BAL', 'FAUST', 'LE LAC', 'SUPPLICES', 'CHRISTINE'].forEach((q, i) => { const a = (152 - 24.8 * i) * 0.017453; d.text(q, ...at(a, 0.1218), 0.0043, INK, { spacing: 0.0002, bend: 4.09, turn: a - 1.5708, edge: 0 }); if (i < 5) d.disc(...at(a - 0.2164, 0.1218), 0.0018).fill(GOLD).stroke(INK, 0.0005); });
  for (let i = 0; i < 36; i++) { const a = (i / 36) * 6.2832, b = a + 0.0873; if (i > 0 && i < 18) continue; d.path([at(a, 0.1135), at(a + 0.04, 0.1225), at(a, 0.13), at(a - 0.04, 0.1225)], true).fill(i % 2 ? RED : GREEN).stroke(INK, 0.0006); d.disc(...at(b, 0.1218), 0.0022).fill(GOLD).stroke(INK, 0.0005); }
  for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.2832; d.path([at(a - 0.115, 0.0848), at(a, 0.0675), at(a + 0.115, 0.0848)], true).fill(i % 2 ? '#c9b7a4' : ROSEM); }
  for (let i = 0; i < 48; i++) { const a = (i / 48) * 6.2832; d.disc(...at(a, 0.1086), 0.0011).fill(PALE); }
  // Veines du marbre.
  g.save(); d.disc(...C, 0.1305); g.clip();
  for (let i = 0; i < 34; i++) { let a = d.rnd() * 6.28, r = 0.085 + 0.045 * d.rnd(); const l = []; for (let k = 0; k < 7; k++) { l.push(at(a, r)); a += 0.03 + 0.05 * d.rnd(); r += 0.012 * (d.rnd() - 0.5); } d.curve(l).stroke('rgba(120,100,95,.28)', 0.0006); }
  g.restore();
  rosace(d);

  // À gauche, les dessous : grotte de pierre et lac noir.
  const shore = [[0.006, 0.63], [X(-0.226), 0.628], [X(-0.15), 0.634], [X(-0.06), 0.632], [X(-0.03), 0.66], [X(-0.03), 0.79], [X(0.02), 0.83], [X(0.012), 0.95], [X(-0.02), 1.02], [X(-0.13), 1.12], [0.05, 1.16], [0.006, 1.1]];
  g.save(); d.path(shore, true); g.clip();
  const deep = g.createLinearGradient(0, 0.63, 0, 1.1); for (const [t, k] of [[0, '#14484c'], [0.35, LAKE], [1, '#04090d']]) deep.addColorStop(t, k); g.fillStyle = deep; g.fillRect(0, 0.6, 0.4, 0.62);
  d.glow(X(-0.1), 0.84, 0.13, 'rgba(80,190,180,.34)').glow(X(-0.17), 0.79, 0.09, 'rgba(255,160,70,.42)').glow(X(-0.05), 0.73, 0.06, 'rgba(255,170,80,.25)');
  // Rides de l'eau, coupées par les reflets des cierges.
  for (let i = 0; i < 74; i++) { const y = 0.64 + i * 0.0061, amp = 0.0013 + 0.0004 * (i % 3); d.path(Array.from({ length: 40 }, (_, j) => [0.01 + j * 0.0085, y + amp * Math.sin(j * 0.72 + i * 1.7) + 0.0007 * Math.sin(j * 2.3 + i)])).stroke(`rgba(${i % 4 ? '120,205,196' : '190,235,225'},${0.12 + 0.1 * ((i * 7) % 5) / 5})`, 0.0008); }
  for (const [u, v, l] of [[-0.195, 0.75, 0.07], [-0.165, 0.76, 0.05], [-0.118, 0.9, 0.08], [-0.05, 0.85, 0.05], [-0.075, 0.7, 0.045]]) for (let i = 0; i < 13; i++) d.oval(X(u) + 0.003 * Math.sin(i * 2.4), v - (i / 13) * l, 0.0042 * (1 - i / 16), 0.0011).fill(`rgba(255,${190 - i * 5},${96 - i * 4},${0.75 - i * 0.05})`);
  // Le sillage de la barque, vers ses deux rives.
  for (const r of [CROSSINGS.grotte, CROSSINGS.bal]) for (const [w, c] of [[0.0062, 'rgba(4,14,18,.55)'], [0.0012, 'rgba(240,207,134,.75)']]) { g.setLineDash(w > 0.002 ? [] : [0.006, 0.006]); d.curve(r.slice(1).map(([x, y]) => [x, y])).stroke(c, w); }
  g.setLineDash([]);
  // Voûte : claveaux qui ferment le lac.
  for (let i = 0; i < 26; i++) { const t = i / 25, x = 0.004 + 0.02 * Math.abs(Math.sin(i * 2.1)) * (t < 0.7 ? 1 : 2.4), y = 0.66 + t * 0.48; d.curve([[-0.01, y - 0.013], [x + 0.012, y - 0.0115], [x + 0.019, y], [x + 0.011, y + 0.0105], [-0.01, y + 0.012]], true).fill(i % 2 ? '#3a332f' : '#4a413b').stroke('#0a0706', 0.0012); }
  g.restore();
  d.path([shore[1], shore[2], shore[3], shore[4], shore[5], shore[6], shore[7], shore[8], shore[9]]).stroke(INK, 0.0052); d.path([shore[1], shore[2], shore[3], shore[4], shore[5], shore[6], shore[7], shore[8], shore[9]]).stroke(GOLD, 0.0016);

  // À droite : les planches en perspective, qui fuient vers le rideau.
  const S = STAGE, F = [S.x, 1.5], boards = [[X(0.03), 0.62], [X(0.226), 0.62], [X(0.226), 0.93], [X(0.03), 0.93]];
  g.save(); d.path(boards, true); g.clip();
  g.fillStyle = '#6d4021'; g.fillRect(X(0.02), 0.6, 0.23, 0.36);
  for (let i = -12; i < 13; i++) { const q = (y) => F[0] + (i * 0.0205) * (F[1] - y) / (F[1] - 0.62); d.path([[q(0.6), 0.6], [q(0.94), 0.94], [F[0] + ((i + 1) * 0.0205) * (F[1] - 0.94) / (F[1] - 0.62), 0.94], [F[0] + ((i + 1) * 0.0205) * (F[1] - 0.6) / (F[1] - 0.62), 0.6]], true).fill(['#7a4a27', '#6a3c1e', '#845230', '#704224'][(i + 12) % 4]).stroke('#2c160b', 0.0009); for (let k = 0; k < 4; k++) { const y = 0.63 + d.rnd() * 0.3; d.path([[q(y) + 0.004, y], [q(y + 0.05) + 0.004, y + 0.05]]).stroke('rgba(30,14,6,.35)', 0.0005); } }
  d.glow(S.x, 0.7, 0.1, 'rgba(255,205,120,.62)');
  g.restore();
  d.path([boards[3], boards[0], boards[1]]).stroke(INK, 0.004); d.path([boards[3], boards[0], boards[1]]).stroke(GOLD, 0.0014);

  // Au fond, la salle vue de la scène : trois étages de loges en fer à cheval, des silhouettes, des feux.
  for (let j = 0; j < 4; j++) {
    const R = 0.279 - j * 0.047, cx = 0.30125, cy = 0.925, n = 25 - j * 3;
    for (let i = 0; i < n; i++) {
      const a = 0.16 + ((Math.PI - 0.32) * i) / (n - 1), up = [Math.cos(a), Math.sin(a)], sd = [-up[1], up[0]], w = ((Math.PI - 0.32) * R) / (n - 1) / 2 - 0.0012, q = (u, v) => [cx + (R + v) * up[0] + u * sd[0], cy + (R + v) * up[1] + u * sd[1]];
      if (q(0, 0)[0] < X(-0.05) - j * 0.02 && q(0, 0)[1] < 1.1) continue;
      d.path([q(-w - 0.001, -0.019), q(w + 0.001, -0.019), q(w + 0.001, 0.0215), q(-w - 0.001, 0.0215)], true).fill('#6b0f1b').stroke(INK, 0.0007);
      d.curve([q(-w * 0.8, -0.006), q(-w * 0.8, 0.011), q(0, 0.0185), q(w * 0.8, 0.011), q(w * 0.8, -0.006)], true).fill('#1d0608').stroke(GOLD, 0.0011);
      if ((i * 5 + j * 3) % 7 === 4 && j === 1) { d.disc(...q(0, 0.004), 0.003).fill('#050203'); d.oval(...q(0, -0.003), 0.006, 0.004, a - 1.57).fill('#050203'); } // la loge n° 5
      else for (const s of [-0.36, 0.36]) { d.disc(...q(s * w, 0.002), 0.0021).fill(['#e8c39a', '#caa07a', '#f0d6b4'][(i + j) % 3]); d.oval(...q(s * w, -0.0035), 0.0034, 0.0032, a - 1.57).fill(['#1a1216', '#e8dcc4', '#5a2440', '#22444a'][(i * 3 + j + (s > 0)) % 4]); }
      d.curve([q(-w, -0.0065), q(0, -0.0105), q(w, -0.0065)]).stroke(GOLD, 0.0026); d.disc(...q(0, -0.0132), 0.0016).fill(PALE);
      d.glow(...q(w, 0.0), 0.009, 'rgba(255,214,140,.5)');
    }
  }
  d.glow(LANDING.x, 0.96, 0.15, 'rgba(255,205,130,.38)');

  // L'ombre du Fantôme, projetée du lac vers la salle ; l'écharpe blanche de Christine lui échappe.
  shadow(d, X(-0.186), 0.462, 0.052, 'rgba(12,3,6,.66)');
// La partition d'Erik s'envole de l'orgue vers la salle : cinq lignes, et les premières notes du Dies iræ.
  const wind = (u) => { const x = X(0.205) - 0.052 * u + 0.012 * Math.sin(u * 5.4), y = 0.392 + 0.205 * u, a = Math.atan2(0.205, -0.052 + 0.065 * Math.cos(u * 5.4)); return [x, y, a]; }, off = (u, v) => { const [x, y, a] = wind(u); return [x - v * Math.sin(a), y + v * Math.cos(a)]; }, along = (v, a = 0, b = 1) => Array.from({ length: 40 }, (_, i) => off(a + ((b - a) * i) / 39, v));
  d.path([...along(0.0165), ...along(-0.0165).reverse()], true).fill('#f1e6cd').stroke(INK, 0.0014);
  for (let i = -2; i <= 2; i++) d.path(along(i * 0.0044, 0.02, 0.98)).stroke('#5a3a34', 0.0006);
  [[0.88, 2], [0.76, 1], [0.64, 2], [0.52, 0], [0.4, 1], [0.28, -1], [0.17, 0], [0.07, 0]].forEach(([u, n]) => { const v = n * 0.0022 - 0.002, [x, y] = off(u, v); d.oval(x, y, 0.0031, 0.0023, wind(u)[2] + 0.4).fill('#8e1420'); d.path([off(u - 0.011, v), off(u - 0.011, v + 0.0125)]).stroke('#8e1420', 0.0009); });

  d.bottom();
  for (const m of [(x) => x, mirror]) { d.lane([[m(0.034), 0.66], [m(0.034), 0.93]], 0.034, m(0) ? '#5a0c18' : '#5a0c18'); d.chevrons(m(0.034), 0.68, 0.872, 5, PALE); }
  for (const b of BUMPERS) { d.bumper(b, 0.0235, '#3a0a12'); }
  d.hole(TRAP.x, TRAP.y, TRAP.r, '#2c211c'); d.hole(S.x, S.y, S.r, '#3a1a0c');
  // Touches de l'orgue, peintes au pied des tuyaux.
  for (const q of PIPES) { d.path([[0.029, q.y - 0.0098], [0.047, q.y - 0.0098], [0.047, q.y + 0.0098], [0.029, q.y + 0.0098]], true).fill('#efe4cc').stroke(INK, 0.0012); }
  for (const i of [0, 1, 3]) { const y = (PIPES[i].y + PIPES[i + 1].y) / 2; d.path([[0.029, y - 0.0042], [0.0395, y - 0.0042], [0.0395, y + 0.0042], [0.029, y + 0.0042]], true).fill('#120a0a'); }
  for (let i = 0; i < 3; i++) d.slot([X(-0.2065) + i * 0.0198, 0.6605 + i * 0.002], [X(-0.194) + i * 0.0198, 0.6615 + i * 0.002]);
  d.banner('LE FANTÔME DE L’OPÉRA', 0.245, 0.074, 0.0108, 2, { fill: '#2a0509', edge: GOLD, size: 0.0078, spacing: 0.0004 });
  // Sur le marbre et la partition, l'encre plutôt que le crème.
  for (const [n, q, dx, dy] of [['escalier', 'GRAND ESCALIER', 0, -0.0185], ['cintres', 'CINTRES', 0, -0.0185], ['loge', 'LOGE 5', -0.004, -0.017]]) { const l = INSERTS.find((z) => z.name === `fleche-${n}`); d.text(q, l.x + dx, l.y + dy, 0.0042, INK, { spacing: 0.0003, ink: MARBLE, edge: 20 }); }
  d.inserts(INSERTS, {
    'fleche-orbite-g': ['COULOIR'], 'fleche-trappe': ['TRAPPE'], 'fleche-barque': ['BARQUE'], 'fleche-scene': ['SCÈNE'], 'fleche-orbite-d': ['FOYER'], 'fleche-orgue': ['ORGUE', 0.004, -0.017],
    'bougie-2': ['LUSTRE', 0, -0.0135], 'coup-2': ['LES TROIS COUPS', 0, -0.0135],
    cap: ['MISSION', 0, -0.0125], extra: ['BILLE EN PLUS', -0.0075, -0.0125], relance: ['RELANCE', 0, -0.018, 0.0052],
  });
  return d.grain().canvas;
}
void H; void LANE; void W; void GREY;
