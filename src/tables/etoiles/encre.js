// Identité : La Nuit étoilée (`?table=etoiles&libre`). Une seule idée : un tournesol plus grand que la table, ouvert dans la
// nuit. La fenêtre est son cœur de graines, les missions sa couronne ; les tourbillons du ciel tournent au-dessus, le blé monte d'en bas.
import { AXIS, X, mirror } from '../../kit/cabinet.js';
import { apron, around, bulbs, cards, disc, edges, house, labels, pads, pits, ring, shape, slots, taper, title } from '../../view/maison.js';
import { pull } from '../../view/serigraphie.js';
import { V, ball3, fuse, plate } from '../../view/geo.js';
import { smooth } from '../vague/estampe.js';
import { ccw } from '../../view/parts.js';
import { BUMPERS, MOON, STREET, SWIRLS } from './plan.js';
import { C, INSERTS as WAS, SKY } from './look.js';
import { live as before } from './live.js';

export { hush, nest } from '../../view/maison.js';
export const FLIPPER = { cap: '#f2ae1f', band: '#f6e8bd', hub: 'brass', spinner: '#f2ae1f' };
export const plates = { gold: '#f2ae1f', won: ['#c8561c', '#6e2608'], empty: ['#1d3878', '#0b1638'], ...house };
export const INSERTS = bulbs(WAS, /exterieur|lune|extra/);
const INKS = {
  creme: { hex: '#f6e8bd', lays: 0.97, off: [0.35, -0.2] }, or: { hex: '#f2a91c', lays: 0.96, off: [-0.4, 0.15] }, ciel: { hex: '#4f93bd', lays: 0.94, off: [0.3, 0.35] },
  rouge: { hex: '#cb5519', lays: 0.96, off: [-0.3, -0.35] }, nuit: { hex: '#142358', lays: 0.97 },
};
export const rails = { wire: 'or', trim: 'ciel' }; // fils laqués et cadre teinté
export const HEX = Object.fromEntries(Object.entries(INKS).map(([k, { hex }]) => [k, hex]));
const both = [(x) => x, mirror], at = (a, r, [x, y] = C) => [x + r * Math.cos(a), y + r * Math.sin(a)];
/** Un pétale : pointe un peu couchée, nervure. */
function petal(g, a, r0, r1, w, c, vein) {
  const q = (r, k) => { const [x, y] = at(a + 0.05 * ((r - r0) / (r1 - r0)) ** 2, r); return [x - k * Math.sin(a), y + k * Math.cos(a)]; };
  const side = (s) => smooth([[r0, 0.55], [r0 + 0.3 * (r1 - r0), 0.95], [r0 + 0.62 * (r1 - r0), 0.82], [r1, 0]].map(([r, k]) => q(r, s * k * w)), 20);
  shape(g, [...side(1), ...side(-1).reverse()], c); if (vein) shape(g, taper([0, 0.5, 1].map((t) => q(r0 + (r1 - r0) * (0.1 + 0.62 * t), 0)), 0.0032, 0.0004), vein);
}
/** Tourbillon : des rubans qui s'enroulent, un astre au milieu. */
function swirl(g, x, y, R, way, arms, colors) {
  for (let k = 0; k < arms; k++) { const l = Array.from({ length: 70 }, (_, i) => { const t = i / 69; return at((k / arms) * 2 * Math.PI + way * 4.4 * t, R * (1 - 0.76 * t), [x, y]); }); shape(g, taper(l, R * 0.3, R * 0.05, 0.8), colors[k % colors.length]); }
  disc(g, x, y, R * 0.27, 'or'); disc(g, x, y, R * 0.15, 'creme');
}
/** Un épi couché par le vent : la tige, quatre paires de grains, un grain au bout. */
function wheat(g, x, y, lean, c, stem) {
  const p = (u, v) => [x + u * Math.cos(lean) + v * Math.sin(lean), y - u * Math.sin(lean) + v * Math.cos(lean)];
  const grain = (u, v, t) => { const [a, b] = p(u, v); g.beginPath(); g.ellipse(a, b, 0.0036, 0.0074, -lean - t, 0, 7); g.fillStyle = c; g.fill(); };
  shape(g, [p(-0.0011, -0.04), p(0.0011, -0.04), p(0.0011, 0.03), p(-0.0011, 0.03)], stem);
  for (let k = 0; k < 4; k++) for (const s of [-1, 1]) grain(s * 0.0052, -0.004 + k * 0.0098, s * 0.5); grain(0, 0.038, 0);
}
const NAMES = { 'orbite-g': 'COUCHANT', chambre: 'CHAMBRE', toits: 'LES TOITS', tourbillon: 'LA RUE', cloche: 'CLOCHER', spirale: 'SPIRALE', lune: 'LA LUNE', 'orbite-d': 'LEVANT' };
function paint(d) {
  const { g } = d;
  g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 1.4);
  // ── Le ciel : de longs courants, puis les tourbillons et les onze étoiles.
  for (let i = 0; i < 9; i++) { const y = 0.665 + i * 0.058; shape(g, taper(smooth([[-0.03, y - 0.02], [0.12, y + 0.022 * Math.sin(i)], [0.28, y - 0.012], [0.44, y + 0.024 * Math.cos(i)], [0.6, y - 0.01]], 50), 0.014, 0.008), i % 3 ? 'ciel' : 'bois'); }
  for (const s of SWIRLS) { disc(g, s.x, s.y, s.r * 1.34, 'nuit'); swirl(g, s.x, s.y, s.r * 1.26, s.name === 'levant' ? 1 : -1, 7, ['ciel', 'creme', 'ciel', 'bois', 'ciel', 'creme', 'bois']); }
  for (const s of SKY) { disc(g, s.x, s.y, 0.0225, 'nuit'); for (let i = 0; i < 10; i++) { const a = (i / 10) * 2 * Math.PI, p = (r, t) => at(a + t, r, [s.x, s.y]); shape(g, [p(0.0105, -0.2), p(0.0195, 0), p(0.0105, 0.2)], 'or'); } }
  // La lune et son halo ; la rue, pavée d'or.
  for (const [r, c] of [[0.066, 'nuit'], [0.061, 'ciel'], [0.051, 'nuit'], [0.046, 'or']]) disc(g, MOON.x, MOON.y, r, c);
  shape(g, [[X(STREET.u0), 0.64], [X(STREET.u1), 0.64], [X(STREET.u1), STREET.y1], [X(STREET.u0), STREET.y1]], 'nuit'); for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) { const x = X(STREET.u0) + 0.0095 + j * 0.0185 + (i % 2 ? 0.005 : -0.001), y = 0.655 + i * 0.021; shape(g, [[x - 0.0065, y - 0.0045], [x + 0.0065, y - 0.0045], [x + 0.0065, y + 0.0045], [x - 0.0065, y + 0.0045]], (i + j) % 3 ? 'or' : 'creme'); }
  // ── Le blé, au pied.
  shape(g, [[-0.02, -0.06], [0.6, -0.06], ...smooth([[0.6, 0.215], [0.42, 0.25], [AXIS, 0.262], [0.14, 0.25], [-0.02, 0.215]], 30)], 'rouge');
  for (let j = 0; j < 4; j++) for (let i = -1; i < 17; i++) { const x = i * 0.036 + (j % 2) * 0.018; wheat(g, x, 0.196 - j * 0.066 - 0.5 * (x - AXIS) ** 2, 0.15 + 0.16 * Math.sin(i * 1.3 + j), (i * 2 + j) % 5 ? 'or' : 'creme', 'nuit'); }
  // ── Le tournesol.
  for (const [n, r, w, c, v, o] of [[17, 0.243, 0.026, 'nuit', null, 0], [17, 0.237, 0.0215, 'rouge', 'nuit', 0], [17, 0.214, 0.0275, 'nuit', null, 0.5], [17, 0.208, 0.0235, 'or', 'rouge', 0.5], [17, 0.166, 0.0215, 'nuit', null, 0], [17, 0.161, 0.018, 'creme', 'or', 0]]) for (let i = 0; i < n; i++) petal(g, Math.PI / 2 + ((i + o) / n) * 2 * Math.PI, 0.1, r, w, c, v);
  ring(g, C, WAS, { R: 0.1, out: 0.1295 }); disc(g, ...C, 0.0845, 'rouge'); disc(g, ...C, 0.0555, 'nuit');
  for (let i = 3; i < 210; i++) { const r = 0.00575 * Math.sqrt(i); if (r < 0.0815) disc(g, ...at(i * 2.39996, r), 0.0016 + r * 0.019, r > 0.0545 ? 'nuit' : i % 3 ? 'or' : 'rouge'); }
  edges(d, { strip: 'rouge', dot: 'or', marks: ['or', 'ciel'] });
  pits(d, [MOON]); pads(d, BUMPERS, 'creme', 'ciel'); slots(d, 0.0265, 0.449, 4, 0.0245, 0.019);
  title(d, 'LA NUIT', 'ÉTOILÉE'); labels(d, WAS.filter((q) => !q.name.startsWith('etoile')), NAMES); for (const s of SKY) { disc(g, s.x, s.y, 0.009, 'nuit'); disc(g, s.x, s.y, 0.0072, 'creme'); }
  ['OURSE', 'MISTRAL', 'VILLAGE', 'IRIS', 'CHAMBRE', 'THÉO'].forEach((s, i) => around(d, s, C, WAS.find((q) => q.name === `mission-${i + 1}`), 0.119, 0.0048, 'creme'));
}
export const art = () => pull({ inks: INKS, paint, seed: 1889 });
export const plastics = () => pull({ inks: INKS, height: 2048, paint: ({ g }) => { g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 1.4); for (let i = 0; i < 20; i++) shape(g, taper(smooth([[-0.03, 0.4 + i * 0.045], [0.07, 0.42 + i * 0.045], [0.2, 0.395 + i * 0.045], [0.4, 0.42 + i * 0.045], [0.62, 0.4 + i * 0.045]], 50), 0.016, 0.01), i % 3 ? 'ciel' : 'creme'); } });
export const apronInk = () => apron(HEX, 'LA NUIT ÉTOILÉE', 'SAINT-RÉMY · JUIN 1889', (g) => { g.fillStyle = HEX.rouge; g.fillRect(-0.02, -0.06, 0.7, 0.2); for (let j = 0; j < 3; j++) for (let i = -1; i < 17; i++) wheat(g, i * 0.036 + (j % 2) * 0.018, 0.088 - j * 0.055, 0.15 + 0.16 * Math.sin(i * 1.7 + j), HEX[(i * 2 + j) % 4 ? 'or' : 'creme'], HEX.nuit); });
export const cardsInk = () => cards(HEX, [
  [['VISEZ', 'LA', 'LUNE'], (g, x, y) => { disc(g, x - 0.001, y, 0.0135, HEX.creme); disc(g, x + 0.0055, y + 0.0035, 0.0108, HEX.rouge); }],
  [['PASSEZ', 'PAR', 'LA RUE'], (g, x, y) => { for (const s of [-1, 1]) shape(g, [[x + s * 0.0155, y - 0.011], [x + s * 0.0155, y + 0.003], [x + s * 0.0105, y + 0.009], [x + s * 0.0055, y + 0.003], [x + s * 0.0055, y - 0.011]], HEX.creme); for (let i = 0; i < 3; i++) shape(g, [[x - 0.0024, y - 0.0105 + i * 0.0068], [x + 0.0024, y - 0.0105 + i * 0.0068], [x + 0.0024, y - 0.0065 + i * 0.0068], [x - 0.0024, y - 0.0065 + i * 0.0068]], HEX.creme); }],
]);
/** Bas de table : deux tournesols coupés sur chaque contre-pente. */
export function live(stage) {
  const run = before(stage), or = stage.mat('#f2a91c', { rough: 0.45 }), pale = stage.mat('#f6dd90', { rough: 0.45 }), seed = stage.mat('#5a2408', { rough: 0.8 });
  for (const m of both) for (const [u, y, r] of [[-0.121, 0.2545, 0.0168], [-0.1365, 0.2925, 0.0118]]) {
    const g = stage.group(V(m(X(u)), y, 0.0415)), leaves = (n, r1, w, z, o) => fuse(...Array.from({ length: n }, (_, i) => { const a = ((i + o) / n) * 2 * Math.PI, p = (q, k) => [AXIS + q * Math.cos(a) - k * Math.sin(a), q * Math.sin(a) + k * Math.cos(a)]; return plate(ccw([p(r * 0.3, -w * 0.6), p(r1 * 0.68, -w), p(r1, 0), p(r1 * 0.68, w), p(r * 0.3, w * 0.6)]), z, 0.0012, { bevel: 0.0003 }); }));
    stage.add(leaves(13, r, r * 0.2, 0, 0), or, g); stage.add(leaves(13, r * 0.8, r * 0.16, 0.0012, 0.5), pale, g); stage.add(ball3(AXIS, 0, 0.002, r * 0.4, { n: 20, sz: 0.45 }), seed, g);
  }
  return run;
}
