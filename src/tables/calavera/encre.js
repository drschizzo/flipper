// Identité : La Fête des morts (`?table=calavera&libre`). Une seule idée : deux mains d'os montent vers vous et vous offrent un œillet.
// La fenêtre est le cœur de la fleur ; les guirlandes de papier découpé pendent au-dessus.
import { AXIS, LEFT, RIGHT, X, mirror } from '../../kit/cabinet.js';
import { apron, around, bulbs, cards, disc, edges, house, labels, lane, pads, pits, ring, shape, title } from '../../view/maison.js';
import { pull } from '../../view/serigraphie.js';
import { V, ball3, box, fuse } from '../../view/geo.js';
import { smooth } from '../vague/estampe.js';
import { ALTAR, BUMPERS, CATRINA, DECK, FLEUR, SKULL, TOWER } from './plan.js';
import { INSERTS as WAS } from './look.js';
import { live as before } from './live.js';

export { hush, nest } from '../../view/maison.js';
export const FLIPPER = { cap: '#cf1c69', band: '#f8eeda', hub: 'brass', spinner: '#cf1c69' };
export const plates = { gold: '#f8a11d', won: ['#cf1c69', '#5c0730'], empty: ['#14757c', '#08343a'], ...house };
export const INSERTS = bulbs(WAS, /exterieur|crane|oeil|extra|musicien/);
const INKS = {
  creme: { hex: '#f8eeda', lays: 0.97, off: [0.35, -0.2] }, or: { hex: '#f6951a', lays: 0.96, off: [-0.4, 0.15] }, jade: { hex: '#12898c', lays: 0.95, off: [0.3, 0.35] },
  rouge: { hex: '#cf1a68', lays: 0.96, off: [-0.3, -0.35] }, nuit: { hex: '#260f2c', lays: 0.97 },
};
export const rails = { wire: 'rouge', trim: 'jade' }; // fils laqués et cadre teinté
export const HEX = Object.fromEntries(Object.entries(INKS).map(([k, { hex }]) => [k, hex])), C = [FLEUR.x, FLEUR.y], both = [(x) => x, mirror];
/** Un os : deux têtes doubles, un fût pincé. */
function bone(g, [x0, y0], [x1, y1], w, c, e = 0) {
  const l = Math.hypot(x1 - x0, y1 - y0), a = [(x1 - x0) / l, (y1 - y0) / l], p = (r, k) => [x0 + a[0] * r - a[1] * k, y0 + a[1] * r + a[0] * k];
  shape(g, [p(0, -w * 0.5 - e), p(l * 0.3, -w * 0.3 - e), p(l * 0.7, -w * 0.3 - e), p(l, -w * 0.5 - e), p(l, w * 0.5 + e), p(l * 0.7, w * 0.3 + e), p(l * 0.3, w * 0.3 + e), p(0, w * 0.5 + e)], c);
  for (const r of [w * 0.12, l - w * 0.12]) for (const k of [-1, 1]) disc(g, ...p(r, k * w * 0.3), w * 0.36 + e, c);
}
/** Œillet : des rangs de pétales dentelés. */
function carnation(g, x, y, r, rows) { for (const [k, n, c, o] of rows) for (let i = 0; i < n; i++) { const a = ((i + o) / n) * 2 * Math.PI, q = r * k, w = (Math.PI * q) / n * 1.12, p = (u, v) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]; shape(g, [p(0, 0), p(q * 0.86, -w), p(q * 0.95, -w * 0.72), p(q * 0.91, -w * 0.4), p(q, -w * 0.15), p(q * 0.94, w * 0.12), p(q, w * 0.4), p(q * 0.92, w * 0.66), p(q * 0.86, w)], c); } }
function skull(g, x, y, s, [a, b, c]) {
  disc(g, x, y + 0.15 * s, s, a); shape(g, [[x - 0.55 * s, y - 0.5 * s], [x + 0.55 * s, y - 0.5 * s], [x + 0.46 * s, y - 1.25 * s], [x - 0.46 * s, y - 1.25 * s]], a);
  for (const k of [-1, 1]) { disc(g, x + k * 0.4 * s, y + 0.06 * s, 0.3 * s, b); disc(g, x + k * 0.4 * s, y + 0.06 * s, 0.13 * s, c); } shape(g, [[x, y - 0.2 * s], [x - 0.13 * s, y - 0.48 * s], [x + 0.13 * s, y - 0.48 * s]], b); for (let i = -1; i <= 1; i++) shape(g, [[x + i * 0.24 * s - 0.035 * s, y - 0.72 * s], [x + i * 0.24 * s + 0.035 * s, y - 0.72 * s], [x + i * 0.24 * s + 0.035 * s, y - 1.2 * s], [x + i * 0.24 * s - 0.035 * s, y - 1.2 * s]], b);
}
/** Papier découpé : un drapeau, sa frange, ses jours. */
function picado(g, x, y, w, h, c, hole) {
  const n = 5; shape(g, [[x, y], [x + w, y], ...Array.from({ length: n * 2 + 1 }, (_, i) => [x + w - (i * w) / (n * 2), y - h + (i % 2 ? 0 : 0.011)])], c);
  disc(g, x + w / 2, y - h * 0.46, w * 0.2, hole); for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * Math.PI, p = (r, t) => [x + w / 2 + r * Math.cos(a + t), y - h * 0.46 + r * Math.sin(a + t)]; shape(g, [p(w * 0.24, 0), p(w * 0.32, -0.25), p(w * 0.39, 0), p(w * 0.32, 0.25)], hole); } disc(g, x + w / 2, y - h * 0.46, w * 0.09, c);
  for (let i = 0; i < 4; i++) shape(g, [[x + w * (0.14 + i * 0.24), y - 0.006], [x + w * (0.2 + i * 0.24), y - 0.012], [x + w * (0.14 + i * 0.24), y - 0.018], [x + w * (0.08 + i * 0.24), y - 0.012]], hole);
}
const NAMES = { castillo: 'CHÂTEAU', allee: 'L’ALLÉE', petales: 'PÉTALES', crane: 'CRÂNE', robe: 'CATRINA', offrande: 'L’AUTEL', 'orbite-d': 'LA CALLE' };
function paint(d) {
  const { g } = d;
  g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 1.4);
  for (let i = 0; i < 28; i++) { const a = ((i + 0.5) / 28) * 2 * Math.PI, p = (r, t) => [C[0] + r * Math.cos(a + t), C[1] + r * Math.sin(a + t)]; shape(g, [p(0.1, -0.03), p(0.6, -0.052), p(0.6, 0.052), p(0.1, 0.03)], 'jade'); }
  // ── Les guirlandes.
  g.fillStyle = 'nuit'; g.fillRect(-0.02, 0.655, 0.7, 0.7);
  for (let j = 0; j < 4; j++) { const y = 1.17 - j * 0.122; for (let i = -1; i < 7; i++) picado(g, i * 0.092 + (j % 2) * 0.046 + 0.005, y, 0.082, 0.104, ['rouge', 'creme', 'jade', 'or'][(i + j * 2 + 4) % 4], 'nuit'); d.path([[-0.02, y + 0.003], [0.6, y + 0.003]]).stroke('creme', 0.0028); }
  // ── Les pétales tombés, au pied.
  shape(g, [[-0.02, -0.06], [0.6, -0.06], [0.6, 0.235], [-0.02, 0.235]], 'rouge');
  for (const [u, y, r, c] of [[-0.185, 0.185, 0.046, 'or'], [0.185, 0.185, 0.046, 'or'], [-0.125, 0.085, 0.04, 'creme'], [0.125, 0.085, 0.04, 'creme'], [-0.235, 0.085, 0.036, 'or'], [0.235, 0.085, 0.036, 'or'], [0, 0.03, 0.038, 'or']]) carnation(g, X(u), y, r, [[1.06, 15, 'nuit', 0], [0.97, 15, c, 0], [0.7, 13, 'rouge', 0.5], [0.52, 11, c, 0], [0.26, 7, 'nuit', 0]]); // grands et rares : plus petits, ils cachent la bille
  // ── Les mains : avant-bras, poignet, paume, doigts.
  for (const [m, s] of [[both[0], 1], [both[1], -1]]) {
    const list = [], q = (u, y) => [m(X(u)), y]; void s;
    for (const [a, b, w] of [[[-0.033, 0.285], [-0.05, -0.02], 0.026], [[-0.068, 0.27], [-0.088, -0.02], 0.022]]) list.push([q(...a), q(...b), w]);
    for (let i = 3; i >= 0; i--) { const k = [[-0.1 - i * 0.008, 0.318 + i * 0.012], [-0.139 - i * 0.021, 0.388 + i * 0.006], [-0.153 - i * 0.0275, 0.462 - i * 0.001], [-0.146 - i * 0.0325, 0.526 - i * 0.009], [-0.128 - i * 0.035, 0.573 - i * 0.018]]; for (let n = 0; n < 4; n++) list.push([q(...k[n]), q(...k[n + 1]), 0.0178 - n * 0.0014]); }
    const cut = ([a, b, w], t) => [[a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])], [b[0] + t * (a[0] - b[0]), b[1] + t * (a[1] - b[1])], w];
    for (const o of list) bone(g, ...o, 'nuit', 0.0038); for (const o of list) bone(g, ...cut(o, o[2] > 0.019 ? 0 : 0.085), 'creme');
  }
  // ── L'œillet.
  carnation(g, ...C, 0.147, [[1.03, 22, 'nuit', 0], [0.985, 22, 'rouge', 0], [0.93, 22, 'nuit', 0.5], [0.895, 22, 'or', 0.5]]);
  ring(g, C, WAS, { R: 0.0985, out: 0.1205 }); carnation(g, ...C, 0.084, [[1, 17, 'or', 0], [0.86, 17, 'nuit', 0.5], [0.81, 17, 'rouge', 0.5]]); disc(g, ...C, 0.0555, 'nuit'); carnation(g, ...C, 0.0525, [[1, 13, 'or', 0], [0.78, 11, 'creme', 0.5], [0.6, 9, 'rouge', 0], [0.4, 7, 'or', 0.5], [0.2, 5, 'nuit', 0]]);
  // ── Le terrain.
  edges(d, { strip: 'rouge', dot: 'or', marks: ['or', 'rouge'] });
  lane(d, X(-0.151), 0.648, 0.86); disc(g, SKULL.x, 0.7, 0.05, 'nuit'); disc(g, SKULL.x, 0.7, 0.0455, 'rouge'); disc(g, SKULL.x, 0.7, 0.038, 'nuit');
  carnation(g, CATRINA.x, CATRINA.y, 0.056, [[1.06, 18, 'nuit', 0], [1, 18, 'jade', 0], [0.9, 18, 'nuit', 0.5]]); carnation(g, CATRINA.x, CATRINA.y, 0.031, [[1, 12, 'creme', 0], [0.72, 9, 'jade', 0.5]]);
  disc(g, TOWER.x, TOWER.y, 0.0145, 'nuit'); disc(g, TOWER.x, TOWER.y, 0.0115, 'or');
  shape(g, [[ALTAR.x0 - 0.006, 0.742], [ALTAR.x1 + 0.006, 0.742], [ALTAR.x1 + 0.006, 0.8], [ALTAR.x0 - 0.006, 0.8]], 'nuit');
  pits(d, [SKULL]); pads(d, BUMPERS, 'creme', 'rouge');
  title(d, 'LA FÊTE', 'DES MORTS'); labels(d, WAS, NAMES);
  ['OFFRANDE', 'COMPARSA', 'FLEURS', 'TAMBOURS', 'COPAL', 'VILLAGE'].forEach((s, i) => around(d, s, C, WAS.find((q) => q.name === `mission-${i + 1}`), 0.1135, 0.0042, 'creme', true));
}
export const art = () => pull({ inks: INKS, paint, seed: 1910 });
/** Les plastiques, et le plancher de l'Autre Monde, imprimé sur la même feuille. */
export const plastics = () => pull({ inks: INKS, height: 4096, paint: (d) => {
  const { g } = d; g.fillStyle = 'rouge'; g.fillRect(-0.02, -0.06, 0.7, 1.4);
  for (let j = 0; j < 20; j++) for (let i = 0; i < 15; i++) carnation(g, (i + (j % 2) / 2) * 0.042, 0.36 + j * 0.0405, 0.018, [[1, 9, 'nuit', i * 0.3], [0.84, 9, (i + j) % 2 ? 'or' : 'creme', i * 0.3], [0.42, 6, 'rouge', 0]]);
  const D = DECK, x = (D.x0 + D.x1) / 2, y = D.y0 + 0.129, e = 0.005, r = (k, c) => shape(g, [[D.x0 - e + k, D.y0 - e + k], [D.x1 + e - k, D.y0 - e + k], [D.x1 + e - k, D.y1 + e - k], [D.x0 - e + k, D.y1 + e - k]], c);
  r(0, 'nuit'); r(0.0075, 'creme'); r(0.0095, 'jade'); g.save(); g.beginPath(); g.rect(D.x0 + 0.0045, D.y0 + 0.0045, D.x1 - D.x0 - 0.009, D.y1 - D.y0 - 0.009); g.clip();
  for (let i = 0; i < 20; i++) { const a = (i / 20) * 2 * Math.PI, p = (q, t) => [x + q * Math.cos(a + t), y + q * Math.sin(a + t)]; shape(g, [p(0.03, 0), p(0.2, -0.075), p(0.2, 0.075)], 'nuit'); } g.restore();
  carnation(g, x, y, 0.051, [[1.05, 16, 'nuit', 0], [0.98, 16, 'or', 0], [0.8, 16, 'rouge', 0.5]]); disc(g, x, y, 0.032, 'nuit'); skull(g, x, y + 0.002, 0.0205, ['creme', 'nuit', 'rouge']);
  shape(g, [[x - 0.05, D.y0 + 0.053], [x + 0.05, D.y0 + 0.053], [x + 0.05, D.y0 + 0.0665], [x - 0.05, D.y0 + 0.0665]], 'nuit'); d.say('L’AUTRE MONDE', x, D.y0 + 0.0598, 0.0068, 'creme', { gap: 0.18 });
} });
export const apronInk = () => apron(HEX, 'LA FÊTE DES MORTS', 'OAXACA · 2 NOVEMBRE 1910', (g) => { g.fillStyle = HEX.rouge; g.fillRect(-0.02, -0.06, 0.7, 0.2); for (let j = 0; j < 4; j++) for (let i = -1; i < 12; i++) { const x = i * 0.052 + (j % 2) * 0.026, y = 0.092 - j * 0.046; if ((i + j) % 2) carnation(g, x, y, 0.0215, [[1, 9, HEX.nuit, 0], [0.84, 9, HEX.or, 0], [0.42, 6, HEX.rouge, 0]]); else { disc(g, x, y, 0.0215, HEX.nuit); skull(g, x, y + 0.002, 0.0135, [HEX.creme, HEX.nuit, HEX.or]); } } });
export const cardsInk = () => cards(HEX, [
  [['GARNISSEZ', 'L’AUTEL', 'À QUATRE'], (g, x, y) => { for (const [u, h] of [[-0.0085, 0.009], [0, 0.0135], [0.0085, 0.009]]) { shape(g, [[x + u - 0.0026, y - 0.0115], [x + u + 0.0026, y - 0.0115], [x + u + 0.0026, y - 0.0115 + h], [x + u - 0.0026, y - 0.0115 + h]], HEX.creme); shape(g, [[x + u - 0.0021, y - 0.008 + h], [x + u, y - 0.0102 + h], [x + u + 0.0021, y - 0.008 + h], [x + u, y - 0.0025 + h]], HEX.creme); } }],
  [['INVITEZ', 'LA', 'CATRINA'], (g, x, y) => { skull(g, x, y - 0.0015, 0.0082, [HEX.creme, HEX.rouge, HEX.creme]); g.beginPath(); g.ellipse(x, y + 0.0065, 0.0165, 0.0031, 0, 0, 7); g.fillStyle = HEX.creme; g.fill(); disc(g, x, y + 0.009, 0.0058, HEX.creme); disc(g, x + 0.0055, y + 0.0095, 0.0036, HEX.rouge); disc(g, x + 0.0055, y + 0.0095, 0.0024, HEX.creme); }],
]);
/** Bas de table : deux crânes en sucre sur chaque contre-pente. */
export function live(stage) {
  const run = before(stage), sugar = stage.mat('#f8eeda', { rough: 0.55 }), ink = stage.mat('#260f2c', { rough: 0.4 }), pink = stage.mat('#cf1a68', { rough: 0.35 }), or = stage.mat('#f6951a', { rough: 0.4 });
  for (const m of both) for (const [u, y, s] of [[-0.1205, 0.2585, 0.0142], [-0.1365, 0.2965, 0.0098]]) {
    const g = stage.group(V(m(X(u)), y, 0.0415)), b = (a, c, z, r, o) => ball3(AXIS + a * s, c * s, z * s, r * s, { n: 20, ...o });
    stage.add(fuse(b(0, 0.15, 0.1, 1, { sz: 0.62 }), b(-0.5, -0.32, 0.1, 0.42, { sz: 0.8 }), b(0.5, -0.32, 0.1, 0.42, { sz: 0.8 }), box(AXIS - 0.46 * s, -1.12 * s, 0, AXIS + 0.46 * s, -0.4 * s, 0.42 * s)), sugar, g);
    stage.add(fuse(b(-0.38, 0, 0.56, 0.28, { sz: 0.45 }), b(0.38, 0, 0.56, 0.28, { sz: 0.45 }), b(0, -0.38, 0.56, 0.12, { sz: 0.5 }), ...[-0.24, 0, 0.24].map((k) => box(AXIS + (k - 0.03) * s, -1.06 * s, 0.4 * s, AXIS + (k + 0.03) * s, -0.68 * s, 0.445 * s))), ink, g);
    stage.add(fuse(b(-0.38, 0, 0.68, 0.11, { sz: 0.5 }), b(0.38, 0, 0.68, 0.11, { sz: 0.5 }), ...Array.from({ length: 6 }, (_, i) => b(0.17 * Math.cos(i * 1.047), 0.62 + 0.17 * Math.sin(i * 1.047), 0.56, 0.1, { sz: 0.5 }))), pink, g); stage.add(b(0, 0.62, 0.6, 0.1), or, g);
  }
  return run;
}
