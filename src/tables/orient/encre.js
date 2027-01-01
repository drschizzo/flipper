// Identité : Le Rapide d'Orient (`?table=orient&libre`). Une seule idée, celle des affiches : la locomotive, de face, lancée vers vous. La
// fenêtre est son phare, les missions les feux de la traverse, et la ligne Paris – Constantinople la barre à main de la chaudière.
import { AXIS, X, mirror } from '../../kit/cabinet.js';
import { apron, bulbs, cards, disc, edges, house, labels, pads, pits, shape, title } from '../../view/maison.js';
import { pull } from '../../view/serigraphie.js';
import { ball3, box, fuse, hoop, tube, turned } from '../../view/geo.js';
import { BUMPERS, NEIGE, PLAQUE, ROSE, VALISES, VOIE } from './plan.js';
import { C, CITY, INSERTS as WAS, WAGONS, city } from './look.js';
import { live as before } from './live.js';

export { hush, nest } from '../../view/maison.js';
export const FLIPPER = { cap: '#b4221f', band: '#f3ead4', hub: 'brass', spinner: '#b4221f' };
export const plates = { gold: '#e6ac3d', won: ['#b4221f', '#520a08'], empty: ['#1f4f86', '#0a1f3c'], ...house };
export const INSERTS = bulbs(WAS, /exterieur|wagon|foyer|extra|feu|signal/);
const INKS = {
  creme: { hex: '#f3ead4', lays: 0.97, off: [0.35, -0.2] }, or: { hex: '#e5a835', lays: 0.96, off: [-0.4, 0.15] }, ciel: { hex: '#23578f', lays: 0.95, off: [0.3, 0.35] },
  rouge: { hex: '#b5211e', lays: 0.97, off: [-0.3, -0.35] }, nuit: { hex: '#141922', lays: 0.97 },
};
export const rails = { wire: 'rouge', trim: 'ciel' }; // fils laqués et cadre teinté
export const HEX = Object.fromEntries(Object.entries(INKS).map(([k, { hex }]) => [k, hex])), both = [(x) => x, mirror], K = [AXIS, 0.438];
const NAMES = { viaduc: 'VIADUC', plaque: 'PLAQUE', gare: 'GARE', wagon: 'WAGON', foyer: 'FOYER', valises: 'VALISES', telegraphe: ['TÉLÉGRAPHE', 0.004, 0.021], horloge: ['HORLOGE', -0.002, 0.021] };
const cloud = (g, list, c) => { for (const e of [0.0035, 0]) for (const [x, y, r] of list) disc(g, x, y, r + e, e ? 'nuit' : c); };
function paint(d) {
  const { g } = d;
  g.fillStyle = 'ciel'; g.fillRect(-0.02, -0.06, 0.7, 1.4);
  // ── Deux bouts de la ligne : la neige à gauche, le soleil d'Orient à droite.
  shape(g, [[0.302, 0.66], [0.6, 0.66], [0.6, 1.3], [0.302, 1.3]], 'or'); disc(g, 0.43, 0.9, 0.105, 'rouge'); for (const [x, w, h] of [[0.335, 0.03, 0.8], [0.4, 0.052, 0.83], [0.47, 0.034, 0.79], [0.53, 0.05, 0.84]]) { shape(g, [[x - w / 2, 0.66], [x + w / 2, 0.66], [x + w / 2, h], [x - w / 2, h]], 'nuit'); disc(g, x, h, w * 0.5, 'nuit'); shape(g, [[x - 0.0022, h], [x + 0.0022, h], [x, h + w * 0.5 + 0.022]], 'nuit'); }
  for (const x of [0.3625, 0.5]) { shape(g, [[x - 0.0045, 0.66], [x + 0.0045, 0.66], [x + 0.0045, 0.9], [x - 0.0045, 0.9]], 'creme'); shape(g, [[x - 0.0075, 0.9], [x + 0.0075, 0.9], [x, 0.94]], 'nuit'); shape(g, [[x - 0.0075, 0.855], [x + 0.0075, 0.855], [x + 0.0075, 0.862], [x - 0.0075, 0.862]], 'nuit'); }
  for (const [x, y, w] of [[0.06, 1.08, 0.17], [0.19, 1.02, 0.2], [0.27, 0.93, 0.12], [0.02, 0.94, 0.16], [0.13, 0.9, 0.16]]) { const h = w * 1.25; shape(g, [[x - w, y - h], [x, y], [x + w, y - h]], 'nuit'); shape(g, [[x - w * 0.95, y - h], [x, y - 0.006], [x + w * 0.12, y - h]], 'creme'); shape(g, [[x + w * 0.12, y - h], [x, y - 0.006], [x + w * 0.95, y - h]], 'ciel'); } shape(g, [[0.302, 0.66], [0.308, 0.66], [0.308, 1.3], [0.302, 1.3]], 'nuit');
  // ── La voie de la gare, d'un flanc à l'autre.
  shape(g, [[-0.02, 0.645], [0.6, 0.645], [0.6, 0.735], [-0.02, 0.735]], 'nuit'); for (let i = 0; i < 22; i++) shape(g, [[0.075 + i * 0.0188, 0.684], [0.0825 + i * 0.0188, 0.684], [0.0825 + i * 0.0188, 0.716], [0.075 + i * 0.0188, 0.716]], 'bois'); void VOIE;
  // ── La fumée, rabattue par la vitesse ; la machine sort de là.
  for (let i = 0; i < 16; i++) { const a = -0.25 + (i / 15) * 3.64, p = (r, t) => [K[0] + r * Math.cos(a + t), K[1] - 0.02 + r * Math.sin(a + t)]; shape(g, [p(0.15, 0.03), p(0.5, 0.045), p(0.5, -0.045), p(0.15, -0.03)], 'nuit'); }
  for (const m of both) cloud(g, [[0.075, 0.625, 0.03], [0.115, 0.6, 0.036], [0.165, 0.605, 0.033], [0.21, 0.57, 0.038], [0.24, 0.515, 0.033], [0.17, 0.55, 0.042], [0.25, 0.455, 0.026], [0.22, 0.48, 0.036]].map(([u, y, r]) => [m(AXIS + u), y, r]), 'creme');
  // ── Les rails : ils viennent à vous.
  shape(g, [[-0.02, -0.06], [0.6, -0.06], [0.6, 0.235], [-0.02, 0.235]], 'rouge');
  for (const [y, w] of [[0.208, 0.007], [0.172, 0.0085], [0.13, 0.0105], [0.08, 0.0125], [0.02, 0.0145], [-0.045, 0.016]]) { const k = 0.155 + (0.28 - y) * 0.42; shape(g, [[AXIS - k, y - w], [AXIS + k, y - w], [AXIS + k - 0.006, y + w], [AXIS - k + 0.006, y + w]], 'nuit'); }
  for (const m of both) { shape(g, [[m(AXIS + 0.088), 0.28], [m(AXIS + 0.1), 0.28], [m(AXIS + 0.196), -0.06], [m(AXIS + 0.158), -0.06]], 'nuit'); shape(g, [[m(AXIS + 0.0905), 0.28], [m(AXIS + 0.0975), 0.28], [m(AXIS + 0.19), -0.06], [m(AXIS + 0.164), -0.06]], 'creme'); }
  // ── Les deux écrans qui chassent la fumée, puis la machine.
  for (const m of both) { const e = (k, c) => shape(g, [[0.168 + k, 0.4 + k], [0.224 - k, 0.4 + k], [0.212 - k, 0.603 - k], [0.158 + k, 0.583 - k]].map(([u, y]) => [m(AXIS + u), y]), c); e(-0.0045, 'nuit'); e(0, 'or'); e(0.0045, 'nuit'); e(0.0075, 'rouge'); }
  // ── La machine : cheminée, chaudière, porte, traverse.
  shape(g, [[AXIS - 0.05, 0.56], [AXIS + 0.05, 0.56], [AXIS + 0.064, 0.66], [AXIS - 0.064, 0.66]], 'nuit'); shape(g, [[AXIS - 0.0575, 0.641], [AXIS + 0.0575, 0.641], [AXIS + 0.059, 0.6535], [AXIS - 0.059, 0.6535]], 'or');
  disc(g, ...K, 0.1795, 'nuit'); disc(g, ...K, 0.174, 'or'); disc(g, ...K, 0.169, 'nuit'); disc(g, ...K, 0.158, 'ciel'); g.save(); g.beginPath(); g.arc(...K, 0.158, 0, 7); g.clip(); g.beginPath(); g.arc(...K, 0.17, 0, 7); g.arc(K[0] - 0.035, K[1] + 0.03, 0.172, 0, 7); g.fillStyle = 'nuit'; g.fill('evenodd'); g.restore();
  for (const y of [0.412, 0.46]) { shape(g, [[(AXIS - 0.098), y - 0.0048], [(AXIS - 0.158), y - 0.0048], [(AXIS - 0.158), y + 0.0048], [(AXIS - 0.098), y + 0.0048]], 'nuit'); disc(g, (AXIS - 0.1), y, 0.0078, 'nuit'); disc(g, (AXIS - 0.1), y, 0.0042, 'or'); } // les pentures de la porte, à gauche
  for (let i = 0; i < 28; i++) { const a = (i / 28) * 2 * Math.PI; disc(g, K[0] + 0.1635 * Math.cos(a), K[1] + 0.1635 * Math.sin(a), 0.0027, 'creme'); }
  const line = CITY.map(([, a, b]) => city(a, b)); d.path(line).stroke('nuit', 0.011); d.path(line).stroke('or', 0.0048);
  // Le phare.
  for (let i = 0; i < 20; i++) { const a = (i / 20) * 2 * Math.PI, p = (r, t) => [C[0] + r * Math.cos(a + t), C[1] + r * Math.sin(a + t)]; shape(g, [p(0.062, -0.085), p(i % 2 ? 0.0785 : 0.09, 0), p(0.062, 0.085)], i % 2 ? 'creme' : 'or'); }
  disc(g, ...C, 0.0655, 'nuit'); disc(g, ...C, 0.062, 'or'); disc(g, ...C, 0.0555, 'nuit'); disc(g, ROSE.x, ROSE.y, 0.053, 'creme'); disc(g, ...C, 0.0385, 'or'); for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * Math.PI, p = (r, t) => [C[0] + r * Math.cos(a + t), C[1] + r * Math.sin(a + t)]; shape(g, [p(0.0075, -0.9), p(i % 2 ? 0.034 : 0.05, 0), p(0.0075, 0.9)], i % 2 ? 'rouge' : 'nuit'); } disc(g, ...C, 0.0105, 'creme');
  // La traverse rouge, ses six feux.
  const arc = (o, e = 0) => Array.from({ length: 21 }, (_, i) => { const u = (-0.165 - e) + (i / 20) * (0.33 + 2 * e); return [X(u), WAGONS.y(u) + o]; }); shape(g, [...arc(0.0235, 0.003), ...arc(-0.0265, 0.003).reverse()], 'nuit'); shape(g, [...arc(0.0195), ...arc(-0.0225).reverse()], 'rouge'); d.path(arc(0.0148)).stroke('creme', 0.0016);
  WAGONS.names.forEach((_, i) => { const [x, y] = WAGONS.at(i); disc(g, x, y + 0.001, 0.0125, 'nuit'); disc(g, x, y + 0.001, 0.0105, 'or'); });
  // ── Le terrain.
  edges(d, { strip: 'rouge', dot: 'or', orbits: [false, false] });
  shape(g, [[PLAQUE.x - 0.0255, 0.755], [PLAQUE.x + 0.0255, 0.755], [PLAQUE.x + 0.0255, 0.9], [PLAQUE.x - 0.0255, 0.9]], 'nuit'); disc(g, PLAQUE.x, PLAQUE.y, PLAQUE.R + 0.009, 'nuit'); disc(g, PLAQUE.x, PLAQUE.y, PLAQUE.R + 0.005, 'or');
  shape(g, [[0.3, 0.77], [0.335, 0.77], [0.348, 0.91], [0.316, 0.91]], 'nuit'); for (let i = 0; i < 3; i++) { const y = 0.838 + i * 0.0215, x = 0.3225 + i * 0.003; d.path([[x - 0.01, y - 0.007], [x, y + 0.003], [x + 0.01, y - 0.007]]).stroke(i % 2 ? 'or' : 'rouge', 0.005); }
  pits(d, [PLAQUE, NEIGE]); pads(d, BUMPERS, 'creme', 'ciel'); d.path([VALISES.a, VALISES.b]).stroke('nuit', 0.0075);
  title(d, 'LE RAPIDE', 'D’ORIENT'); labels(d, WAS, NAMES);
  WAGONS.names.forEach((s, i) => { const [x, y] = WAGONS.at(i); d.say(s, x, y - 0.0165, 0.0042, 'creme', { turn: WAGONS.turn(i), weight: 0.2 }); });
  const at = [[-0.002, 0.016], [-0.004, 0.016], [0.007, 0.016], [0.033, 0.003], [0.034, 0.001], [-0.004, -0.0165]]; CITY.forEach(([s, a, b], i) => { const [x, y] = city(a, b); d.say(s, x + at[i][0], y + at[i][1], i === 5 ? 0.0044 : 0.005, 'creme', { weight: 0.2 }); });
}
export const art = () => pull({ inks: INKS, paint, seed: 1889 });
export const plastics = () => pull({ inks: INKS, height: 2048, paint: ({ g }) => { g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 1.4); for (let i = -24; i < 30; i++) shape(g, [[i * 0.03, 0.3], [i * 0.03 + 0.012, 0.3], [i * 0.03 + 0.612, 1.3], [i * 0.03 + 0.6, 1.3]], i % 3 ? 'ciel' : 'or'); } });
export const apronInk = () => apron(HEX, 'LE RAPIDE D’ORIENT', 'PARIS - CONSTANTINOPLE · 1889', (g) => { g.fillStyle = HEX.ciel; g.fillRect(-0.02, -0.06, 0.7, 0.2); for (let i = -14; i <= 14; i++) { const a = Math.PI / 2 + i * 0.105, p = (r, t) => [AXIS + r * Math.cos(a + t), -0.16 + r * Math.sin(a + t)]; shape(g, [p(0.05, 0), p(0.5, 0.026), p(0.5, -0.026)], HEX[i % 2 ? 'nuit' : 'creme']); } });
export const cardsInk = () => cards(HEX, [
  [['MONTEZ', 'EN', 'VOITURE'], (g, x, y) => { disc(g, x, y + 0.0005, 0.0108, HEX.creme); disc(g, x, y + 0.0005, 0.0072, HEX.rouge); disc(g, x, y + 0.0005, 0.0036, HEX.creme); shape(g, [[x - 0.0035, y + 0.009], [x + 0.0035, y + 0.009], [x + 0.0048, y + 0.0152], [x - 0.0048, y + 0.0152]], HEX.creme); g.fillStyle = HEX.creme; g.fillRect(x - 0.0135, y - 0.0125, 0.027, 0.0042); }],
  [['CHARGEZ', 'LES', 'VALISES'], (g, x, y) => { g.beginPath(); g.roundRect(x - 0.0125, y - 0.0095, 0.025, 0.0165, 0.0022); g.fillStyle = HEX.creme; g.fill(); g.lineWidth = 0.0024; g.strokeStyle = HEX.creme; g.strokeRect(x - 0.0045, y + 0.0065, 0.009, 0.0045); g.fillStyle = HEX.rouge; for (const u of [-0.0085, 0.0062]) g.fillRect(x + u, y - 0.0095, 0.0023, 0.0165); }],
]);
/** Bas de table : deux roues motrices et leur bielle sur chaque contre-pente. */
export function live(stage) {
  const run = before(stage), { steel, brass } = stage, red = stage.mat('#b5211e', { rough: 0.3 }), dark = stage.mat('#141922', { rough: 0.35 });
  for (const m of both) {
    const W = [[-0.1185, 0.2515, 0.0152], [-0.135, 0.2885, 0.0125]], pins = [], tyre = [], spokes = [], hubs = [];
    for (const [u, y, r] of W) { const x = m(X(u)), z = 0.0445; tyre.push(hoop(x, y, z, r, 0.0018, 'z', { n: 48 })); spokes.push(turned([[r * 0.95, 0], [r * 0.95, 0.0007], [r * 0.78, 0.0007], [r * 0.78, 0]], [x, y, z - 0.0012], 40)); for (let i = 0; i < 10; i++) { const a = (i / 10) * 2 * Math.PI; spokes.push(tube([[x, y, z], [x + r * 0.86 * Math.cos(a), y + r * 0.86 * Math.sin(a), z]], 0.00085, { sides: 8 })); } hubs.push(ball3(x, y, z + 0.0006, r * 0.22, { sz: 0.6, n: 20 })); pins.push([x + r * 0.5 * Math.cos(0.5), y + r * 0.5 * Math.sin(0.5), z + 0.0036]); stage.add(turned([[r * 0.9, 0], [0, 0]], [x, y, 0.0417], 40), dark); }
    stage.add(fuse(...tyre), steel); stage.add(fuse(...spokes), red); stage.add(fuse(...hubs, ...pins.map((p) => ball3(...p, 0.0026, { n: 16 }))), brass); stage.add(tube(pins, 0.0017, { sides: 12 }), steel); void box;
  }
  return run;
}
