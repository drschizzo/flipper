// Illustration : codex d'une civilisation inventée, basalte, jade et or. Tout est tracé ici.
import { AXIS, H, W, X, mirror } from '../../kit/cabinet.js';
import { Draw, plasticsArt } from '../../view/draw.js';
import { BUMPERS, CAPTIVE, CONE, TEMPLE } from './plan.js';
import { C, INSERTS } from './look.js';

const INK = '#140c08', CREAM = '#f4e2b4', GOLD = '#e0a238', RED = '#b03418', JADE = '#12806c', LAVA = '#ff6a1c';
export const FONT = '"Copperplate", "Papyrus", Georgia, serif';
/** Grecque en escalier le long d'une droite. */
const fret = (d, x0, y0, n, s, color, dir = 1, turn = 0) => { const c = Math.cos(turn), q = Math.sin(turn), at = (a, b) => [x0 + a * c - b * q, y0 + a * q + b * c]; for (let i = 0; i < n; i++) { const o = i * s * 5; d.path([at(o, 0), at(o, dir * s * 3), at(o + s * 3.6, dir * s * 3), at(o + s * 3.6, dir * s), at(o + s * 1.7, dir * s), at(o + s * 1.7, dir * s * 1.9)]).stroke(color, s * 0.72); } };
/** Glyphe : cartouche arrondi et figure abstraite, différente pour chaque graine. */
const glyph = (d, x, y, r, n, c = GOLD, bg = RED) => {
  const { g } = d; g.beginPath(); g.roundRect(x - r, y - r, 2 * r, 2 * r, r * 0.45); d.fill(bg).stroke(INK, r * 0.2).stroke(c, r * 0.09);
  const eye = (a, b, q) => d.rings(x + a * r, y + b * r, [[q * r, c], [q * r * 0.6, INK], [q * r * 0.25, c]]);
  if (n % 4 === 0) { eye(-0.3, 0.25, 0.3); eye(0.4, 0.25, 0.24); for (let i = 0; i < 4; i++) d.path([[x + (-0.6 + i * 0.38) * r, y - 0.25 * r], [x + (-0.45 + i * 0.38) * r, y - 0.62 * r]]).stroke(c, r * 0.16); }
  if (n % 4 === 1) { d.curve([[x - 0.6 * r, y - 0.5 * r], [x - 0.5 * r, y + 0.5 * r], [x + 0.3 * r, y + 0.55 * r], [x + 0.45 * r, y], [x, y - 0.15 * r], [x - 0.1 * r, y + 0.18 * r]]).stroke(c, r * 0.2); d.disc(x + 0.45 * r, y - 0.5 * r, r * 0.16).fill(c); }
  if (n % 4 === 2) { d.path([[x - 0.6 * r, y - 0.6 * r], [x - 0.6 * r, y - 0.2 * r], [x - 0.2 * r, y - 0.2 * r], [x - 0.2 * r, y + 0.2 * r], [x + 0.2 * r, y + 0.2 * r], [x + 0.2 * r, y + 0.6 * r], [x + 0.6 * r, y + 0.6 * r], [x + 0.6 * r, y - 0.6 * r]], true).fill(c); eye(0.3, -0.2, 0.2); }
  if (n % 4 === 3) { for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; d.path([[x, y], [x + 0.68 * r * Math.cos(a), y + 0.68 * r * Math.sin(a)]]).stroke(c, r * 0.17); } eye(0, 0, 0.36); }
};
const leaf = (d, x, y, l, a, c) => { const q = (t, w) => [x + l * t * Math.cos(a) - w * l * Math.sin(a), y + l * t * Math.sin(a) + w * l * Math.cos(a)]; d.curve([q(0, 0), q(0.35, 0.17), q(0.75, 0.13), q(1, 0), q(0.75, -0.13), q(0.35, -0.17)], true).fill(c).stroke('rgba(8,20,10,.75)', l * 0.018); d.path([q(0.04, 0), q(0.95, 0)]).stroke('rgba(230,240,160,.35)', l * 0.02); for (const t of [0.25, 0.42, 0.58, 0.74]) for (const s of [-1, 1]) d.path([q(t, 0), q(t + 0.12, s * 0.12)]).stroke('rgba(230,240,160,.22)', l * 0.012); };
export const plastics = () => plasticsArt({ colors: ['#0f5c4e', '#d8a040'], ink: INK, edge: CREAM, n: 16, motif: (d) => { for (const m of [(x) => x, mirror]) [[-0.2, 0.76], [-0.2, 0.82], [-0.262, 0.42], [-0.262, 0.58]].forEach(([u, y], i) => glyph(d, m(X(u)), y, 0.0085, i + (m(1) === 1 ? 0 : 2), CREAM, RED)); } });

/** Visage du soleil : imprimé sur le plateau, et sur les quartiers de la fenêtre. */
export function sun(d) {
  d.disc(...C, 0.0525).fill('#c8842c');
  d.rays(...C, 16, 0.0525, ['#c8842c', '#e0a848']);
  // Visage du soleil.
  d.rings(...C, [[0.0375, INK], [0.0362, '#e8b850'], [0.0335, '#c87a28']]);
  for (const s of [-1, 1]) { d.oval(C[0] + s * 0.0135, C[1] + 0.0065, 0.0082, 0.0058, s * 0.2).fill(CREAM).stroke(INK, 0.0013); d.rings(C[0] + s * 0.0128, C[1] + 0.0062, [[0.0036, INK], [0.0012, LAVA]]); d.curve([[C[0] + s * 0.0045, C[1] + 0.0148], [C[0] + s * 0.0135, C[1] + 0.0178], [C[0] + s * 0.023, C[1] + 0.0125]]).stroke(INK, 0.0028); glyph(d, C[0] + s * 0.0265, C[1] - 0.0075, 0.0042, 3, GOLD, JADE); }
  d.curve([[C[0] - 0.003, C[1] + 0.011], [C[0] - 0.0052, C[1] - 0.004], [C[0] + 0.0052, C[1] - 0.004], [C[0] + 0.003, C[1] + 0.011]]).stroke(INK, 0.0016);
  d.g.beginPath(); d.g.roundRect(C[0] - 0.0135, C[1] - 0.0215, 0.027, 0.0105, 0.003); d.fill(INK).stroke(RED, 0.0014); for (let i = 0; i < 6; i++) d.path([[C[0] - 0.0112 + i * 0.0044, C[1] - 0.0125], [C[0] - 0.0076 + i * 0.0044, C[1] - 0.0125], [C[0] - 0.0076 + i * 0.0044, C[1] - 0.0198], [C[0] - 0.0112 + i * 0.0044, C[1] - 0.0198]], true).fill(CREAM);
}
export function art() {
  const d = new Draw({ ink: INK, cream: CREAM, line: GOLD, lane: '#0c3a32', seed: 41, font: FONT });
  d.sky([[0, '#d8902c'], [0.1, '#b85a20'], [0.22, '#6a2c1c'], [0.34, '#2c3a20'], [0.55, '#17462f'], [0.8, '#0f3326'], [1, '#0a1c18']]);
  // Dalles de basalte fendues de lave autour du volcan.
  for (let i = 0; i < 26; i++) { let [x, y] = [CONE.x, CONE.y], a = (i / 26) * 6.2832; const pts = [[x, y]]; for (let j = 0; j < 9; j++) { a += (d.rnd() - 0.5) * 0.9; x += 0.021 * Math.cos(a); y += 0.021 * Math.sin(a); pts.push([x, y]); } d.path(pts).stroke('rgba(20,8,4,.9)', 0.0058).stroke(LAVA, 0.0024).stroke('#ffd060', 0.0008); }
  d.glow(CONE.x, CONE.y, 0.2, 'rgba(255,90,20,.42)', 'rgba(0,0,0,0)');
  // Feuillages.
  const greens = ['#1c5a34', '#2c7a3a', '#3f8f3c', '#14503c', '#5a9c3c'];
  for (const m of [1, -1]) for (let i = 0; i < 34; i++) { const y = 0.42 + i * 0.021, x = m > 0 ? 0.055 + 0.035 * d.rnd() : mirror(0.055 + 0.035 * d.rnd()); leaf(d, x, y, 0.045 + 0.03 * d.rnd(), (m > 0 ? 0.2 : 2.9) + (d.rnd() - 0.5) * 1.8, greens[i % 5]); }
  for (let i = 0; i < 60; i++) leaf(d, X(-0.2 + 0.4 * d.rnd()), 0.86 + 0.3 * d.rnd(), 0.035 + 0.035 * d.rnd(), 6.28 * d.rnd(), greens[Math.floor(d.rnd() * 4)]);
  // Parvis pavé.
  d.path([[X(-0.12), 0.53], [X(0.12), 0.53], [X(0.105), 0.7], [X(-0.105), 0.7]], true).fill('#8a6a3c').stroke(INK, 0.003).stroke(GOLD, 0.0012);
  for (let r = 0; r < 9; r++) for (let c = 0; c < 10; c++) { const y = 0.535 + r * 0.018, w = 0.0225, x = X(-0.1125) + c * w + (r % 2 ? 0.0055 : -0.0055); d.path([[x - w * 0.46, y], [x + w * 0.46, y], [x + w * 0.46, y + 0.0165], [x - w * 0.46, y + 0.0165]], true).fill(['#a88450', '#98744a', '#b08e58', '#8c6c40'][(r * 3 + c * 7) % 4]).stroke('rgba(30,18,8,.6)', 0.0006); }
  // Soleil de pierre.
  for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.2832, q = (r, b) => [C[0] + r * Math.cos(b), C[1] + r * Math.sin(b)]; d.path([q(0.116, a - 0.09), q(i % 2 ? 0.134 : 0.15, a), q(0.116, a + 0.09)], true).fill(i % 2 ? RED : GOLD).stroke(INK, 0.0014); }
  d.rings(...C, [[0.121, INK], [0.1192, GOLD], [0.1165, INK], [0.1155, '#7c2a16'], [0.082, INK], [0.0805, GOLD], [0.0782, INK], [0.0772, JADE]]);
  for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.2832; d.g.save(); d.g.translate(C[0] + 0.0672 * Math.cos(a), C[1] + 0.0672 * Math.sin(a)); d.g.rotate(a - Math.PI / 2); d.g.translate(-C[0], -C[1]); glyph(d, ...C, 0.0082, i * 3 + (i >> 2), CREAM, i % 2 ? RED : '#0c4a3e'); d.g.restore(); }
  d.rings(...C, [[0.0565, INK], [0.0553, GOLD], [0.0535, INK]]);
  sun(d);

  d.bottom();
  for (const m of [(x) => x, mirror]) { d.lane([[m(0.034), 0.66], [m(0.034), 0.93]], 0.034); d.chevrons(m(0.034), 0.68, 0.872, 5, LAVA); }
  d.lane([[X(0.073), 0.665], [X(0.073), 0.76]], 0.034); d.chevrons(X(0.073), 0.68, 0.745, 3, LAVA);
  d.lane([[CAPTIVE.x, CAPTIVE.y + 0.004], [CAPTIVE.x, CAPTIVE.back - 0.004]], 0.02);
  fret(d, X(-0.098), 0.523, 8, 0.0049, GOLD); fret(d, X(0.098), 0.262, 8, 0.0049, 'rgba(244,226,180,.55)', 1, Math.PI);
  // Douve de lave devant le pont, dalle du sanctuaire.
  const T = TEMPLE;
  d.path([[T.x - T.half, T.front], [T.x + T.half, T.front], [T.x + T.half, 0.812], [T.x - T.half, 0.812]], true).fill('#3a2418').stroke(INK, 0.002);
  d.path([[X(-0.038), 0.671], [X(0.038), 0.671], [X(0.038), 0.704], [X(-0.038), 0.704]], true).fill('#5c1408').stroke(INK, 0.0026).stroke(GOLD, 0.001);
  for (let i = 0; i < 7; i++) d.curve(Array.from({ length: 9 }, (_, j) => [X(-0.036) + j * 0.009, 0.6745 + i * 0.0043 + 0.0014 * Math.sin(j * 1.7 + i * 2)])).stroke(i % 2 ? LAVA : '#ffc040', 0.0013);
  d.rays(T.x, T.y, 16, 0.031, ['rgba(255,140,40,.85)', 'rgba(60,20,8,.6)']);
  d.hole(T.x, T.y, T.r, '#2a120a');
  d.rings(CONE.x, CONE.y, [[0.0605, INK], [0.0588, LAVA], [0.0555, '#2a1408']]);
  for (const b of BUMPERS) d.bumper(b, 0.0235, '#5c1c10');
  for (let i = 0; i < 3; i++) d.slot([0.0265, 0.4475 + i * 0.033], [0.0265, 0.4475 + i * 0.033 + 0.029]);
  d.banner('LE TEMPLE DU VOLCAN', 0.245, 0.092, 0.0112, 2, { fill: '#7c2412', edge: GOLD, size: 0.0092, spacing: 0.0007 });
  d.inserts(INSERTS, {
    'fleche-orbite-g': ['SENTIER'], 'fleche-captif': ['ROCHER'], 'fleche-liane': ['LIANES'], 'fleche-eclipse': ['ÉCLIPSE'], 'fleche-temple': ['TEMPLE'], 'fleche-passe': ['TAMBOURS'], 'fleche-volcan': ['VOLCAN'], 'fleche-jaguar': ['JAGUAR'], 'fleche-orbite-d': ['SENTIER'],
    'mission-1': ['ROCHER'], 'mission-2': ['LIANES'], 'mission-3': ['TAMBOURS'], 'mission-4': ['MASQUES'], 'mission-5': ['FEU SACRÉ'], 'mission-6': ['TRÉSOR'], cap: ['MISSION'], extra: ['BILLE EN PLUS'], 'lave-2': ['ÉRUPTION', 0, -0.0135], 'phase-1': ['LUNE', 0, -0.0115], 'phase-2': ['SOLEIL', 0, -0.0115], relance: ['RELANCE', 0, -0.018, 0.0052],
  });
  return d.grain(30000).canvas;
}
void AXIS; void H; void W;
