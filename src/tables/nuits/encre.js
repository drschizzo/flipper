// Identité : Les Mille et Une Nuits (`?table=nuits&libre`). Une seule idée : le tapis. Il est grand comme la table, il ondule, et il survole
// Bagdad endormie, dont les coupoles montent sous les batteurs. La fenêtre est son médaillon.
import { AXIS, X, mirror } from '../../kit/cabinet.js';
import { apron, around, bulbs, cards, disc, edges, house, labels, lane, pads, pits, ring, shape, title } from '../../view/maison.js';
import { pull } from '../../view/serigraphie.js';
import { V, ball3, fuse, tube, turned } from '../../view/geo.js';
import { smooth } from '../vague/estampe.js';
import { ASTRO, CAVE, EGG, JARS, LAMP } from './plan.js';
import { C, INSERTS as WAS } from './look.js';
import { live as before } from './live.js';

export { hush, nest } from '../../view/maison.js';
export const FLIPPER = { cap: '#e8a52c', band: '#f5e9cf', hub: 'brass', spinner: '#c2271f' };
export const plates = { gold: '#e8a52c', won: ['#c2271f', '#5a0c08'], empty: ['#1c4f9c', '#0a1c40'], ...house };
export const INSERTS = bulbs(WAS, /exterieur|lampe|tapis|extra|syllabe-2|voeu-2/);
const INKS = {
  creme: { hex: '#f5e9cf', lays: 0.97, off: [0.35, -0.2] }, or: { hex: '#e8a22a', lays: 0.96, off: [-0.4, 0.15] }, ciel: { hex: '#1f56a8', lays: 0.95, off: [0.3, 0.35] },
  rouge: { hex: '#c3261e', lays: 0.96, off: [-0.3, -0.35] }, nuit: { hex: '#10163a', lays: 0.97 },
};
export const rails = { wire: 'or', trim: 'ciel' }; // fils laqués et cadre teinté
export const HEX = Object.fromEntries(Object.entries(INKS).map(([k, { hex }]) => [k, hex])), both = [(x) => x, mirror];
/** Un point du tapis : `s` de -1 à 1 en travers, `t` de 0 (en bas) à 1 (en haut). Tout ce qui est tissé ondule avec lui. */
const W = (s, t) => [AXIS + s * (0.192 + 0.02 * t) + 0.016 * Math.sin(t * 5.6 + 0.4), 0.291 + 0.302 * t + 0.0125 * Math.sin(s * 3.6 + 0.5)];
const cloth = (s0, t0, s1, t1, n = 26) => { const q = (k) => k / n, l = []; for (let i = 0; i <= n; i++) l.push(W(s0 + (s1 - s0) * q(i), t0)); for (let i = 1; i <= n; i++) l.push(W(s1, t0 + (t1 - t0) * q(i))); for (let i = 1; i <= n; i++) l.push(W(s1 + (s0 - s1) * q(i), t1)); for (let i = 1; i < n; i++) l.push(W(s0, t1 + (t0 - t1) * q(i))); return l; };
const star = (g, x, y, r, c, n = 4, k = 0.3) => shape(g, Array.from({ length: n * 2 }, (_, i) => { const a = (i * Math.PI) / n + Math.PI / 2, q = i % 2 ? r * k : r; return [x + q * Math.cos(a), y + q * Math.sin(a)]; }), c);
/** Une coupole à bulbe, sa flèche, son croissant. */
function dome(g, x, y, w, c, rib, sky = 'ciel') {
  const half = smooth([[0.86, 0], [1, 0.5], [0.62, 1.12], [0.14, 1.52], [0, 1.9]], 30), out = (e) => [...half.map(([u, v]) => [x + u * w + (u > 0.02 ? e : 0), y + v * w]), ...half.slice().reverse().map(([u, v]) => [x - u * w - (u > 0.02 ? e : 0), y + v * w])];
  shape(g, out(0.004), 'nuit'); shape(g, out(0), c);
  for (const k of [-0.5, 0, 0.5]) shape(g, [...half.slice(0, 26).map(([u, v]) => [x + u * w * (k + 0.1), y + v * w]), ...half.slice(0, 26).reverse().map(([u, v]) => [x + u * w * (k - 0.1), y + v * w])], rib);
  const top = y + 1.9 * w; shape(g, [[x - 0.0013, top - 0.004], [x + 0.0013, top - 0.004], [x + 0.0013, top + 0.008], [x - 0.0013, top + 0.008]], 'or'); disc(g, x, top + 0.014, 0.0068, 'or'); disc(g, x + 0.0026, top + 0.0162, 0.0054, sky);
}
function tower(g, x, w, y0, y1, c) { for (const e of [0.0035, 0]) { const k = e ? 'nuit' : c; shape(g, [[x - w - e, y0], [x + w + e, y0], [x + w * 0.8 + e, y1], [x - w * 0.8 - e, y1]], k); shape(g, [[x - w * 1.5 - e, y1 - 0.014 - e], [x + w * 1.5 + e, y1 - 0.014 - e], [x + w * 1.5 + e, y1 - 0.006 + e], [x - w * 1.5 - e, y1 - 0.006 + e]], k); shape(g, [[x - w - e, y1], [x + w + e, y1], [x, y1 + w * 3.4 + e * 2]], k); } }
const NAMES = { 'orbite-g': 'DAMAS', captif: 'L’ŒUF', caverne: 'CAVERNE', tapis: 'LE TAPIS', lampe: 'LA LAMPE', route: 'LA SOIE', bouee: 'LE SOUK', 'orbite-d': 'KOUFA' };
function paint(d) {
  const { g } = d;
  g.fillStyle = 'ciel'; g.fillRect(-0.02, -0.06, 0.7, 1.4);
  // ── Le ciel : la lune énorme, des étoiles franches.
  disc(g, X(0.075), 1.0, 0.15, 'nuit'); disc(g, X(0.075), 1.0, 0.145, 'or'); disc(g, X(0.03), 1.03, 0.122, 'ciel');
  for (let i = 0; i < 46; i++) { const x = (i * 0.1618 * 2.13) % 0.56, y = 0.625 + ((i * 0.0873) % 0.66); if (Math.hypot(x - X(0.075), y - 1) > 0.16 || Math.hypot(x - X(0.03), y - 1.03) < 0.1) star(g, x, y, i % 3 ? 0.007 : 0.0125, i % 4 ? 'creme' : 'or'); }
  // ── Les dunes, derrière les attractions.
  for (const [y, c, k] of [[0.86, 'nuit', 0.5], [0.79, 'bois', 2.1], [0.715, 'or', 3.9]]) { const l = smooth([[-0.02, y + 0.03 * Math.sin(k)], [0.14, y + 0.035 * Math.sin(k + 1.6)], [0.3, y + 0.03 * Math.sin(k + 3.3)], [0.45, y + 0.035 * Math.sin(k + 4.9)], [0.6, y + 0.03 * Math.sin(k + 6.2)]], 50); shape(g, [[-0.02, 0.6], ...l, [0.6, 0.6]], 'nuit'); shape(g, [[-0.02, 0.6], ...l.map(([x, q]) => [x, q - 0.0045]), [0.6, 0.6]], c); }
  // ── Bagdad, tout en bas.
  g.fillStyle = 'ciel'; g.fillRect(-0.02, -0.06, 0.7, 0.67); for (const [u, y, r] of [[-0.24, 0.36, 0.011], [0.243, 0.345, 0.008], [-0.236, 0.58, 0.009], [0.24, 0.6, 0.011]]) star(g, X(u), y, r, 'creme');
  for (const m of both) { tower(g, m(X(-0.203)), 0.0085, -0.06, 0.168, 'creme'); tower(g, m(X(-0.071)), 0.0078, -0.06, 0.142, 'or'); }
  for (const m of both) { dome(g, m(X(-0.139)), 0.085, 0.046, 'rouge', 'or'); shape(g, [[m(X(-0.186)), -0.06], [m(X(-0.092)), -0.06], [m(X(-0.092)), 0.088], [m(X(-0.186)), 0.088]], 'nuit'); shape(g, [[m(X(-0.182)), -0.06], [m(X(-0.096)), -0.06], [m(X(-0.096)), 0.084], [m(X(-0.182)), 0.084]], 'creme'); const a = smooth([[-0.019, 0], [-0.0195, 0.03], [-0.01, 0.046], [0, 0.056]], 16); shape(g, [...a, ...a.slice().reverse().map(([u, v]) => [-u, v])].map(([u, v]) => [m(X(-0.139 + u)), 0.012 + v]), 'nuit'); }
  shape(g, [[X(-0.057), -0.06], [X(0.057), -0.06], [X(0.057), 0.045], [X(-0.057), 0.045]], 'nuit'); dome(g, AXIS, 0.04, 0.052, 'or', 'rouge');
  // ── Le tapis : son ombre, ses franges, ses bordures.
  g.save(); g.translate(0.008, -0.017); shape(g, cloth(-1, 0, 1, 1), 'nuit'); g.restore();
  for (let i = 0; i < 34; i++) for (const [t, k] of [[0, -1], [1, 1]]) { const [x, y] = W(-0.97 + (i / 33) * 1.94, t); d.path([[x, y], [x + 0.0025 * Math.sin(i * 2.1), y + k * 0.0135]]).stroke('creme', 0.0034); }
  shape(g, cloth(-1.02, -0.012, 1.02, 1.012), 'nuit'); shape(g, cloth(-1, 0, 1, 1), 'rouge'); shape(g, cloth(-0.945, 0.035, 0.945, 0.965), 'or'); shape(g, cloth(-0.925, 0.0485, 0.925, 0.9515), 'nuit'); shape(g, cloth(-0.79, 0.135, 0.79, 0.865), 'or'); shape(g, cloth(-0.77, 0.149, 0.77, 0.851), 'rouge');
  // La bordure : de grandes dents.
  const tooth = (s, t, a, b, c) => shape(g, [W(s - a, t), W(s, t + b), W(s + a, t), W(s, t - b)], c);
  for (let i = 0; i < 9; i++) { const s = -0.76 + i * 0.19; for (const t of [0.093, 0.907]) { tooth(s, t, 0.082, 0.036, i % 2 ? 'creme' : 'or'); tooth(s, t, 0.03, 0.014, 'rouge'); } } for (let i = 0; i < 6; i++) { const t = 0.2 + i * 0.12; for (const s of [-0.857, 0.857]) { tooth(s, t, 0.053, 0.053, i % 2 ? 'or' : 'creme'); tooth(s, t, 0.02, 0.02, 'rouge'); } }
  // Le champ : quatre écoinçons, une étoile à dix branches derrière la fenêtre.
  for (const a of [-1, 1]) for (const b of [-1, 1]) { const p = (s, t) => W(a * s, 0.5 + b * (t - 0.5)); shape(g, [p(0.77, 0.851), p(0.28, 0.851), p(0.34, 0.8), p(0.44, 0.8), p(0.48, 0.74), p(0.58, 0.74), p(0.62, 0.67), p(0.7, 0.67), p(0.77, 0.6)], 'nuit'); tooth(a * 0.655, 0.5 + b * 0.283, 0.062, 0.042, 'or'); }
  star(g, ...C, 0.1485, 'nuit', 10, 0.84); star(g, ...C, 0.144, 'or', 10, 0.84); ring(g, C, WAS, { R: 0.0985, out: 0.122 });
  disc(g, ...C, 0.0865, 'rouge'); for (let i = 0; i < 20; i++) { const a = ((i + 0.5) / 20) * 2 * Math.PI, p = (r, k) => [C[0] + r * Math.cos(a) - k * Math.sin(a), C[1] + r * Math.sin(a) + k * Math.cos(a)]; shape(g, [p(0.0565, 0), p(0.069, 0.0075), p(0.0845, 0), p(0.069, -0.0075)], i % 2 ? 'creme' : 'or'); }
  disc(g, ...C, 0.0555, 'or'); disc(g, ...C, 0.053, 'nuit'); star(g, ...C, 0.05, 'ciel', 10, 0.72); star(g, ...C, 0.036, 'creme', 10, 0.6); star(g, ...C, 0.0205, 'rouge', 10, 0.55); disc(g, ...C, 0.0055, 'or');
  // ── Le terrain.
  edges(d, { strip: 'rouge', dot: 'or', marks: ['or', 'creme'] });
  lane(d, EGG.x, EGG.y, EGG.back); shape(g, [[CAVE.x - 0.031, 0.66], [CAVE.x + 0.031, 0.66], [CAVE.x + 0.031, CAVE.back], [CAVE.x - 0.031, CAVE.back]], 'nuit'); shape(g, [[LAMP.x - 0.0285, 0.645], [LAMP.x + 0.0285, 0.645], [LAMP.x + 0.0285, LAMP.back], [LAMP.x - 0.0285, LAMP.back]], 'nuit');
  shape(g, [[X(0.135), 0.645], [X(0.222), 0.645], [X(0.222), 0.935], [X(0.135), 0.935]], 'rouge'); disc(g, ASTRO.x, ASTRO.y, ASTRO.r + 0.006, 'nuit');
  pits(d, [CAVE, LAMP]); pads(d, JARS, 'creme', 'ciel');
  title(d, 'LES MILLE ET', 'UNE NUITS'); labels(d, WAS, NAMES);
  ['SINDBAD', 'VOLEURS', 'ÉBÈNE', 'PÊCHEUR', 'TAPIS', 'CUIVRE'].forEach((s, i) => around(d, s, C, WAS.find((q) => q.name === `mission-${i + 1}`), 0.1135, 0.0044, 'creme', true));
}
export const art = () => pull({ inks: INKS, paint, seed: 1001 });
export const plastics = () => pull({ inks: INKS, height: 2048, paint: ({ g }) => { g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 1.4); for (let j = 0; j < 26; j++) for (let i = 0; i < 15; i++) star(g, (i + (j % 2) / 2) * 0.04, 0.36 + j * 0.032, 0.0185, (i + j) % 2 ? 'ciel' : 'or', 8, 0.62), disc(g, (i + (j % 2) / 2) * 0.04, 0.36 + j * 0.032, 0.0055, 'rouge'); } });
export const apronInk = () => apron(HEX, 'LES MILLE ET UNE NUITS', 'BAGDAD · LA 1001E NUIT', (g) => { g.fillStyle = HEX.ciel; g.fillRect(-0.02, -0.06, 0.7, 0.2); for (let j = 0; j < 6; j++) for (let i = -1; i < 12; i++) { const x = AXIS + (i - 5 + (j % 2) / 2) * 0.054, y = 0.103 - j * 0.0305; star(g, x, y, 0.0262, HEX[j % 2 ? 'rouge' : 'nuit'], 8, 0.62); star(g, x, y, 0.0125, HEX[j % 2 ? 'creme' : 'or'], 8, 0.55); } });
export const cardsInk = () => cards(HEX, [
  [['DITES', 'SÉ, SA,', 'SÉSAME'], (g, x, y) => { const a = smooth([[-0.0115, -0.011], [-0.012, 0.002], [-0.007, 0.009], [0, 0.0138]], 20); shape(g, [...a, ...a.slice().reverse().map(([u, v]) => [-u, v])].map(([u, v]) => [x + u, y + v]), HEX.creme); disc(g, x, y - 0.0015, 0.0078, HEX.rouge); disc(g, x, y - 0.0015, 0.0055, HEX.creme); disc(g, x, y - 0.0015, 0.0018, HEX.rouge); }],
  [['FROTTEZ', 'TROIS FOIS', 'LA LAMPE'], (g, x, y) => { shape(g, [...smooth([[x - 0.0165, y + 0.0065], [x - 0.009, y - 0.0005], [x - 0.005, y - 0.0065], [x + 0.003, y - 0.0075], [x + 0.009, y - 0.0015], [x + 0.0092, y + 0.0035]], 30), ...smooth([[x + 0.0092, y + 0.0035], [x, y + 0.0062], [x - 0.007, y + 0.0035], [x - 0.0165, y + 0.0065]], 20)], HEX.creme); g.lineWidth = 0.0019; g.strokeStyle = HEX.creme; g.beginPath(); g.arc(x + 0.0108, y + 0.0008, 0.0042, -2, 2); g.stroke(); shape(g, [[x - 0.0055, y - 0.0105], [x + 0.0065, y - 0.0105], [x + 0.003, y - 0.006], [x - 0.002, y - 0.006]], HEX.creme); disc(g, x + 0.0005, y + 0.0085, 0.002, HEX.creme); }],
]);
/** Bas de table : une lampe d'or et sa flamme sur chaque contre-pente, couchées comme sur une page. */
export function live(stage) {
  const run = before(stage), or = stage.mat('#e8a22a', { rough: 0.22 }), red = stage.mat('#c3261e', { rough: 0.3 }), flame = stage.mat('#f5e9cf', { rough: 0.5 });
  for (const m of both) {
    const s = m === mirror ? -1 : 1, g = stage.group(V(m(X(-0.1215)), 0.2625, 0.0418)), P = (u, v, z) => [AXIS + s * u, v, z];
    stage.add(fuse(ball3(...P(0, 0, 0.003), 0.0135, { sx: 1.05, sy: 0.72, sz: 0.5, n: 30 }), tube([P(-0.008, 0.001, 0.003), P(-0.0125, 0.0055, 0.0035), P(-0.0145, 0.0125, 0.0035)], (u) => 0.0046 - 0.0022 * u, { step: 0.001, sides: 14 }), tube([P(0.011, 0.005, 0.003), P(0.0185, 0.0065, 0.003), P(0.0195, -0.001, 0.003), P(0.0115, -0.0045, 0.003)], 0.0015, { step: 0.001, sides: 10 }), ball3(...P(0, -0.0125, 0.0018), 0.0078, { sx: 1.1, sy: 0.34, sz: 0.5, n: 20 }), ball3(...P(0, 0.0095, 0.003), 0.0072, { sx: 1, sy: 0.55, sz: 0.6, n: 20 })), or, g);
    stage.add(fuse(ball3(...P(0, 0.0152, 0.0032), 0.0026, { n: 14 }), turned([[0.0042, -0.0004], [0.0034, 0.0012], [0, 0.0018]], P(0, -0.0002, 0.0094), 24)), red, g);
    stage.add(tube([P(-0.0146, 0.0155, 0.0035), P(-0.0165, 0.0245, 0.0038), P(-0.013, 0.0335, 0.0038), P(-0.0155, 0.043, 0.0035)], (u) => 0.0004 + 0.0034 * Math.sin(Math.PI * Math.min(1, 0.18 + u * 0.82)) ** 1.1, { step: 0.001, sides: 12 }), flame, g);
  }
  return run;
}
