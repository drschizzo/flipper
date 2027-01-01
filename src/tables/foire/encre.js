// Le dessin de la table : Minuit à la foire (`?table=foire&libre`). Une seule idée : la grande roue, plus grande que la table. La
// fenêtre en est le moyeu, les missions sa couronne d'ampoules ; ses nacelles passent sous les tirs, le bas est le store d'un stand.
import { AXIS, X, mirror } from '../../kit/cabinet.js';
import { apron, around, bulbs, cards, disc, edges, house, labels, pads, pits, ring, shape, title } from '../../view/maison.js';
import { pull } from '../../view/serigraphie.js';
import { V, ball3, fuse, plate } from '../../view/geo.js';
import { ccw } from '../../view/parts.js';
import { BUMPERS, CAPTIVE, DUCKS, FLOOR_DISC, TOWER, WHEEL, ZORA } from './plan.js';
import { INSERTS as WAS } from './look.js';
import { live as before } from './live.js';

export { hush, nest } from '../../view/maison.js';
export const FLIPPER = { cap: '#d93a4c', band: '#f6e7c4', hub: 'brass', spinner: '#d93a4c' };
export const plates = { gold: '#f2ac28', won: ['#d93a4c', '#861a2c'], empty: ['#2f2160', '#170f36'], ...house };
export const INSERTS = bulbs(WAS, /exterieur|russes|captif|extra|pomme/);
const INKS = {
  creme: { hex: '#f6e7c4', lays: 0.97, off: [0.35, -0.2] }, or: { hex: '#f0a526', lays: 0.95, off: [-0.4, 0.15] }, ciel: { hex: '#3b8fb4', lays: 0.94, off: [0.3, 0.35] },
  rouge: { hex: '#d8364a', lays: 0.96, off: [-0.3, -0.35] }, nuit: { hex: '#21184a', lays: 0.97 },
};
export const rails = { wire: 'or', trim: 'ciel' }; // fils laqués et cadre teinté
export const HEX = Object.fromEntries(Object.entries(INKS).map(([k, { hex }]) => [k, hex]));
const C = [FLOOR_DISC.x, FLOOR_DISC.y], at = (a, r) => [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)];
/** Nacelle : un dais festonné, une coque ronde ; toujours d'aplomb. */
function cabin(g, x, y, s, c, trim) {
  shape(g, [[x - 0.05 * s, y + 0.9 * s], [x + 0.05 * s, y + 0.9 * s], [x + 0.05 * s, y - 0.2 * s], [x - 0.05 * s, y - 0.2 * s]], 'creme');
  g.beginPath(); g.arc(x, y - 0.1 * s, 0.78 * s, Math.PI, 0); g.closePath(); g.fillStyle = c; g.fill();
  shape(g, [[x - 0.86 * s, y - 0.2 * s], [x + 0.86 * s, y - 0.2 * s], [x + 0.86 * s, y - 0.02 * s], [x - 0.86 * s, y - 0.02 * s]], trim);
  g.beginPath(); g.arc(x, y + 0.42 * s, 0.92 * s, 0.12, Math.PI - 0.12); g.closePath(); g.fillStyle = c; g.fill();
  for (let i = -2; i < 3; i++) disc(g, x + i * 0.37 * s, y + 0.5 * s, 0.19 * s, trim);
}
/** Bouquet de feu d'artifice : des pétales francs. */
const burst = (g, x, y, r, n, c, core) => { for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI, p = (q, b) => [x + q * Math.cos(a + b), y + q * Math.sin(a + b)]; shape(g, [p(r * 0.3, 0), p(r * 0.86, -0.085), p(r, 0), p(r * 0.86, 0.085)], c); disc(g, ...p(r * 1.16, 0), r * 0.05, core); } disc(g, x, y, r * 0.15, core); };
const NAMES = { 'orbite-g': 'TOUR', russes: 'GRAND HUIT', passe: 'MANÈGES', roue: 'ROUE', zora: 'ZORA', canard: 'TIR', tour: 'TOBOGGAN', captif: 'MARTEAU', 'orbite-d': 'TOUR' };
function paint(d) {
  const { g } = d;
  g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 1.4);
  for (let i = 0; i < 90; i++) { const a = i * 2.39996, r = 0.25 + 0.0088 * i; disc(g, ...at(a, r), i % 7 ? 0.0017 : 0.0034, i % 3 ? 'creme' : 'or'); }
  burst(g, X(-0.19), 1.0, 0.085, 16, 'rouge', 'creme'); burst(g, X(0.055), 1.075, 0.09, 18, 'or', 'rouge'); burst(g, X(0.195), 0.8, 0.07, 14, 'ciel', 'creme'); burst(g, X(-0.045), 0.9, 0.055, 12, 'ciel', 'or');
  // ── La grande roue : bois nu entre les rayons.
  disc(g, ...C, 0.222, 'or'); disc(g, ...C, 0.2145, 'nuit'); disc(g, ...C, 0.21, 'bois');
  for (let i = 0; i < 24; i++) { const a = (i / 24) * 2 * Math.PI + 0.1309, w = i % 2 ? 0.0035 : 0.011, n = [-Math.sin(a), Math.cos(a)], [p, q] = [at(a, 0.09), at(a, 0.212)]; shape(g, [[p[0] + w * 0.45 * n[0], p[1] + w * 0.45 * n[1]], [q[0] + w * n[0], q[1] + w * n[1]], [q[0] - w * n[0], q[1] - w * n[1]], [p[0] - w * 0.45 * n[0], p[1] - w * 0.45 * n[1]]], i % 2 ? 'nuit' : 'rouge'); }
  d.disc(...C, 0.158).stroke('nuit', 0.0045);
  for (let i = 0; i < 72; i++) disc(g, ...at((i / 72) * 2 * Math.PI, 0.2182), 0.0021, 'creme');
  // ── Le store du stand, au pied.
  for (let i = -9; i < 9; i++) { const u = (k) => AXIS + k * 0.0225, v = (k) => AXIS + k * 0.046, c = i % 2 ? 'rouge' : 'creme'; shape(g, [[u(i), 0.222], [u(i + 1), 0.222], [v(i + 1), -0.05], [v(i), -0.05]], c); }
  for (let i = -9; i < 9; i++) disc(g, AXIS + (i + 0.5) * 0.0225, 0.222, 0.01125, i % 2 ? 'rouge' : 'creme');
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * Math.PI, [x, y] = at(a, 0.2); if (y > 0.3) cabin(g, x, y - 0.002, 0.0215, ['rouge', 'ciel', 'or'][i % 3], i % 3 === 2 ? 'rouge' : 'creme'); }
  disc(g, ...C, 0.108, 'creme'); ring(g, C, WAS, { R: 0.0745, out: 0.1045 }); disc(g, ...C, 0.0605, 'or');
  edges(d, { strip: 'rouge', dot: 'or', marks: ['or', 'rouge'] });
  for (const [x, y0, y1] of [[X(-0.125), 0.665, 0.78], [WHEEL.x, 0.665, 0.79], [CAPTIVE.x, CAPTIVE.y, CAPTIVE.back]]) { shape(g, [[x - 0.019, y0], [x + 0.019, y0], [x + 0.019, y1], [x - 0.019, y1]], 'nuit'); for (let i = 0; i < 3; i++) { const y = y0 + 0.028 + i * 0.022; d.path([[x - 0.011, y - 0.008], [x, y + 0.003], [x + 0.011, y - 0.008]]).stroke(i % 2 ? 'or' : 'rouge', 0.0055); } }
  // Mare aux canards : des vagues en écailles.
  shape(g, [[DUCKS.x0 - 0.012, 0.698], [DUCKS.x1 + 0.012, 0.698], [DUCKS.x1 + 0.012, 0.741], [DUCKS.x0 - 0.012, 0.741]], 'ciel');
  for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) d.disc(DUCKS.x0 - 0.004 + i * 0.0145 + (j % 2) * 0.007, 0.703 + j * 0.011, 0.0052).stroke('creme', 0.0016);
  pits(d, [ZORA, { ...WHEEL, r: 0.0205 }]); pads(d, BUMPERS, 'creme', 'rouge');
  for (const [r, c] of [[0.064, 'nuit'], [0.06, 'or'], [0.052, 'rouge'], [0.044, 'creme'], [0.036, 'rouge']]) disc(g, TOWER.x, TOWER.y, r, c);
  for (let i = 0; i < 3; i++) d.path([[0.5335, 0.5425 - i * 0.033], [0.5335, 0.5145 - i * 0.033]]).stroke('nuit', 0.0065);
  title(d, 'MINUIT À LA', 'FOIRE'); labels(d, WAS, NAMES);
  ['CANARDS', 'VERTIGE', 'CHEVAUX', 'BARBE', 'MAGIE', 'MINUIT'].forEach((s, i) => around(d, s, C, WAS.find((q) => q.name === `mission-${i + 1}`), 0.0935, 0.0046, 'creme', true));
}
export const art = () => pull({ inks: INKS, paint, seed: 1931 });
export const plastics = () => pull({ inks: INKS, height: 2048, paint: ({ g }) => { g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 1.4); for (let i = 0; i < 18; i++) { g.fillStyle = i % 2 ? 'rouge' : 'creme'; g.fillRect(-0.02, 0.37 + i * 0.025, 0.7, 0.025); } } });
export const apronInk = () => apron(HEX, 'MINUIT À LA FOIRE', 'GRANDE FÊTE FORAINE · 1931', (g) => {
  for (let j = 0; j < 5; j++) for (let i = -1; i < 20; i++) { const x = 0.01 + i * 0.03 + (j % 2) * 0.015, y = 0.105 - j * 0.03; shape(g, [[x - 0.015, y], [x, y + 0.015], [x + 0.015, y], [x, y - 0.015]], HEX[['rouge', 'rouge', 'or', 'rouge', 'ciel'][(i + j * 2 + 5) % 5]]); }
});
export const cardsInk = () => cards(HEX, [
  [['CHARGEZ', 'LA', 'ROUE'], (g, x, y) => { disc(g, x, y, 0.0145, HEX.creme); disc(g, x, y, 0.0108, HEX.rouge); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4, c = Math.cos(a), s = Math.sin(a); shape(g, [[x - 0.013 * c - 0.0009 * s, y - 0.013 * s + 0.0009 * c], [x + 0.013 * c - 0.0009 * s, y + 0.013 * s + 0.0009 * c], [x + 0.013 * c + 0.0009 * s, y + 0.013 * s - 0.0009 * c], [x - 0.013 * c + 0.0009 * s, y - 0.013 * s - 0.0009 * c]], HEX.creme); } disc(g, x, y, 0.0038, HEX.creme); }],
  [['ALLEZ', 'VOIR', 'ZORA'], (g, x, y) => { g.beginPath(); g.moveTo(x - 0.0155, y); g.quadraticCurveTo(x, y + 0.019, x + 0.0155, y); g.quadraticCurveTo(x, y - 0.019, x - 0.0155, y); g.fillStyle = HEX.creme; g.fill(); disc(g, x, y, 0.0062, HEX.rouge); disc(g, x, y, 0.0028, HEX.creme); }],
]);
/** Bas de table : des moulins à vent de papier, qui tournent quand on marque. */
export function live(stage) {
  const run = before(stage), inks = ['#d8364a', '#f6e7c4'].map((c) => stage.mat(c, { rough: 0.35 })), { brass } = stage, mills = [];
  for (const m of [(x) => x, mirror]) for (const [u, y, r] of [[-0.1235, 0.2555, 0.0155], [-0.1365, 0.291, 0.0115]]) {
    const hub = stage.group(V(m(X(u)), y, 0.0418)), way = m(1) === 1 ? 1 : -1, blades = [[], []];
    for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * Math.PI, p = (q, b) => [AXIS + q * r * Math.cos(a + way * b), q * r * Math.sin(a + way * b)]; blades[i % 2].push(plate(ccw([p(0.06, 0), p(0.62, -0.1), p(1, 0.22), p(0.86, 0.62), p(0.45, 0.5)]), (i % 2) * 0.0009, 0.0016, { bevel: 0.0003 })); }
    stage.add(fuse(...blades[0]), inks[0], hub); stage.add(fuse(...blades[1]), inks[1], hub); stage.add(ball3(AXIS, 0, 0.0034, r * 0.17, { n: 14 }), brass, hub);
    mills.push({ hub, v: 0.4, way: way * (r > 0.013 ? 1 : -1) });
  }
  let was = 0;
  return (...a) => { const out = run?.(...a), [game, dt] = typeof a[1] === 'number' ? a : [a[0], 1 / 60], gain = (game?.score ?? 0) > was; was = game?.score ?? 0; for (const q of mills) { q.v += ((gain ? 14 : 0.4) - q.v) * (gain ? 0.5 : Math.min(1, dt * 1.1)); q.hub.rotation.y += q.way * q.v * dt; } return out; };
}
