// Le dessin de la table : Le Grand Automate (`?table=automate&libre`). Une seule idée : deux roues dentées plus larges que la table,
// qui s'engrènent sous le titre. L'horloge est l'axe de la première, les batteurs travaillent dans la seconde.
import { AXIS, X, mirror } from '../../kit/cabinet.js';
import { apron, around, bulbs, cards, cog, disc, edges, house, labels, pads, pits, shape, title } from '../../view/maison.js';
import { pull } from '../../view/serigraphie.js';
import { V, fuse, plate, turned } from '../../view/geo.js';
import { ccw } from '../../view/parts.js';
import { BUMPERS, CAPTIVE, CLOCK, DECK, GEAR, HEART, PENDULUM } from './plan.js';
import { INSERTS as WAS } from './look.js';
import { live as before } from './live.js';

export { hush, nest } from '../../view/maison.js';
export const FLIPPER = { cap: '#c8452e', band: '#f2e6c6', hub: 'brass', spinner: '#c8452e' };
export const plates = { gold: '#d9a03a', won: ['#c8452e', '#7a2214'], empty: ['#16493d', '#0a2520'], ...house };
export const INSERTS = bulbs(WAS, /exterieur|coeur|captif|extra/);
const INKS = {
  creme: { hex: '#f2e6c6', lays: 0.97, off: [0.35, -0.2] }, or: { hex: '#d6982f', lays: 0.95, off: [-0.4, 0.15] }, vert: { hex: '#1f7a62', lays: 0.94, off: [0.3, 0.35] },
  rouge: { hex: '#c8432b', lays: 0.96, off: [-0.3, -0.35] }, nuit: { hex: '#0e2622', lays: 0.97 },
};
export const rails = { wire: 'or', trim: 'vert' }; // fils laqués et cadre teinté
export const HEX = Object.fromEntries(Object.entries(INKS).map(([k, { hex }]) => [k, hex])), C = [CLOCK.x, CLOCK.y];
/** Une roue ajourée : jante, `n` dents, `k` fenêtres taillées dans le voile. */
function wheel(g, x, y, r, n, k, c, { turn = 0, inner = 0.56, outer = 0.84, hole = 'bois', deep } = {}) {
  shape(g, cog(x, y, r, n, { turn, deep }), c);
  for (let i = 0; i < k; i++) { const a = (i / k) * 2 * Math.PI + turn, b = Math.PI / k - 0.11, p = (q, t) => [x + q * r * Math.cos(a + t), y + q * r * Math.sin(a + t)], w = b * outer / inner - 0.11 * (outer / inner - 1) * 0; shape(g, [...Array.from({ length: 13 }, (_, j) => p(outer, -b + (2 * b * j) / 12)), ...Array.from({ length: 13 }, (_, j) => p(inner, (Math.min(w, b) * 0.9) * (1 - (2 * j) / 12)))], hole); }
}
const NAMES = { 'orbite-g': 'CADRAN', 'cible-g': 'REMONTOIR', escalier: 'ESCALIER', goupille: 'GOUPILLES', coeur: 'LE CŒUR', passe: 'BARILLETS', chaine: 'CHAÎNE', captif: 'MARTEAU', 'orbite-d': 'CADRAN' };
function paint(d) {
  const { g } = d, n = 26, step = (2 * Math.PI) / n, R = 0.2235, down = C[1] - 2 * R;
  // ── Au fond, le reste du mouvement.
  wheel(g, GEAR.x, GEAR.y, 0.125, 20, 5, 'vert', { turn: 0.1 }); wheel(g, X(-0.135), 0.94, 0.14, 22, 6, 'rouge', { turn: 0.06 }); wheel(g, X(-0.02), 1.12, 0.085, 15, 5, 'or'); wheel(g, X(-0.13), 0.7, 0.066, 13, 4, 'vert', { turn: 0.2 }); wheel(g, X(0.17), 0.715, 0.078, 15, 5, 'or', { turn: 0.1 });
  // ── Les deux grandes : une dent de l'une dans un creux de l'autre.
  const low = (c, dx, dy) => wheel(g, C[0] + dx, down + dy, R, n, 8, c, { turn: Math.PI / 2 + step / 2, inner: 0.3, outer: 0.84, hole: 'nuit', deep: 0.13 }), high = (c, dx, dy) => wheel(g, C[0] + dx, C[1] + dy, R, n, 10, c, { turn: -Math.PI / 2, inner: 0.645, outer: 0.855, hole: 'bois', deep: 0.13 });
  shape(g, [[-0.02, -0.06], [0.62, -0.06], [0.62, 0.285], [-0.02, 0.285]], 'nuit');
  low('rouge', 0, 0); high('nuit', 0.005, -0.006); high('vert', 0, 0);
  d.disc(...C, R * 0.9).stroke('creme', 0.0022); d.disc(C[0], down, R * 0.9).stroke('creme', 0.0022);
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + ((i + 0.5) / 10) * 2 * Math.PI; disc(g, C[0] + 0.168 * Math.cos(a), C[1] + 0.168 * Math.sin(a), 0.0055, 'or'); }
  // ── L'horloge.
  disc(g, ...C, 0.134, 'or'); disc(g, ...C, 0.1295, 'nuit'); disc(g, ...C, 0.0845, 'or'); disc(g, ...C, 0.0815, 'nuit'); disc(g, ...C, 0.0595, 'creme');
  for (let i = 0; i < 48; i++) { const a = (i / 48) * 2 * Math.PI, [x, y] = [C[0] + 0.0985 * Math.cos(a), C[1] + 0.0985 * Math.sin(a)]; if (!WAS.some((q) => Math.hypot(q.x - x, q.y - y) < q.r + 0.006)) disc(g, x, y, 0.0021, 'creme'); }
  for (let i = 0; i < 12; i++) { const a = Math.PI / 2 - (i * Math.PI) / 6, p = (r, w) => [C[0] + r * Math.cos(a) - w * Math.sin(a), C[1] + r * Math.sin(a) + w * Math.cos(a)], w = i % 3 ? 0.0015 : 0.0036; shape(g, [p(i % 3 ? 0.046 : 0.04, w), p(0.0545, w), p(0.0545, -w), p(i % 3 ? 0.046 : 0.04, -w)], i ? 'nuit' : 'rouge'); }
  disc(g, ...C, 0.0205, 'or');
  edges(d, { strip: 'rouge', dot: 'or', marks: ['or', 'rouge'] });
  for (const [x, y0, y1] of [[X(0.08), 0.665, 0.76], [CAPTIVE.x, CAPTIVE.y, CAPTIVE.back]]) { shape(g, [[x - 0.019, y0], [x + 0.019, y0], [x + 0.019, y1], [x - 0.019, y1]], 'nuit'); for (let i = 0; i < 3; i++) { const y = y0 + 0.028 + i * 0.022; d.path([[x - 0.011, y - 0.008], [x, y + 0.003], [x + 0.011, y - 0.008]]).stroke(i % 2 ? 'rouge' : 'or', 0.0055); } }
  // Le couloir du cœur : des battements, de plus en plus larges.
  shape(g, [[X(-0.046), 0.645], [X(0.046), 0.645], [X(0.046), 0.832], [X(-0.046), 0.832]], 'nuit');
  for (let i = 5; i >= 0; i--) { g.beginPath(); g.ellipse(HEART.x, HEART.y - 0.02 - i * 0.008, 0.012 + i * 0.006, 0.03 + i * 0.0155, 0, 0, 7); g.fillStyle = i % 2 ? 'nuit' : 'rouge'; g.save(); g.fill(); g.restore(); }
  d.path([[PENDULUM.x - 0.04, PENDULUM.y], [PENDULUM.x + 0.04, PENDULUM.y]]).stroke('creme', 0.0035);
  pits(d, [HEART, { ...GEAR, r: GEAR.r + 0.004 }]); pads(d, BUMPERS, 'or', 'rouge');
  for (let i = 0; i < 4; i++) d.path([[0.0265, 0.4495 + i * 0.02475], [0.0265, 0.4475 + i * 0.02475 + 0.0187]]).stroke('nuit', 0.0065);
  d.path([[X(-0.137), 0.797], [X(-0.053), 0.797]]).stroke('nuit', 0.0065);
  title(d, 'LE GRAND', 'AUTOMATE'); labels(d, WAS, NAMES);
  ['RESSORT', 'HEURE', 'SABLE', 'TIROIRS', 'LETTRE', 'REMONTAGE'].forEach((s, i) => around(d, s, C, WAS.find((q) => q.name === `mission-${i + 1}`), 0.1175, 0.0048, 'creme', true));
}
export const art = () => pull({ inks: INKS, paint, seed: 1889 });
export const plastics = () => pull({ inks: INKS, height: 2048, paint: (d) => {
  const { g } = d, { x0, x1, y0, y1 } = DECK; g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 1.4);
  for (let i = 0; i < 20; i++) { g.fillStyle = i % 2 ? 'vert' : 'nuit'; g.fillRect(-0.02, 0.37 + i * 0.022, 0.7, 0.022); }
  // Le plancher de l'étage.
  g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); g.fillStyle = 'creme'; g.fillRect(x0, y0, x1 - x0, y1 - y0);
  wheel(g, X(-0.0935), 0.93, 0.072, 16, 6, 'rouge', { hole: 'creme' }); disc(g, X(-0.0935), 0.93, 0.022, 'nuit');
  for (const u of [-0.127, -0.0935, -0.06]) shape(g, [[X(u) - 0.009, 1.0], [X(u), 1.016], [X(u) + 0.009, 1.0]], 'nuit');
  shape(g, [[x0, 0.858], [x1, 0.858], [x1, 0.878], [x0, 0.878]], 'nuit'); d.say('CARILLON', X(-0.1), 0.868, 0.0082, 'creme'); g.restore();
} });
export const apronInk = () => apron(HEX, 'LE GRAND AUTOMATE', 'PALAIS DE L’HORLOGERIE · 1889', (g) => {
  for (const [x, y, r, n, c] of [[0.07, 0.01, 0.075, 18, 'vert'], [0.49, 0.01, 0.075, 18, 'vert'], [0.205, 0.045, 0.062, 15, 'or'], [0.355, 0.045, 0.062, 15, 'or'], [0.28, 0.1, 0.04, 11, 'rouge']]) { shape(g, cog(x, y, r, n, { deep: 0.16, turn: 0.1 }), HEX[c]); disc(g, x, y, r * 0.72, HEX.nuit); disc(g, x, y, r * 0.5, HEX[c]); }
});
export const cardsInk = () => cards(HEX, [
  [['À MIDI,', 'VISEZ', 'LE CŒUR'], (g, x, y) => { disc(g, x, y, 0.0145, HEX.creme); shape(g, [[x - 0.0012, y - 0.002], [x + 0.0012, y - 0.002], [x + 0.0012, y + 0.0118], [x - 0.0012, y + 0.0118]], HEX.nuit); shape(g, [[x + 0.0002, y - 0.002], [x + 0.0034, y - 0.002], [x + 0.0034, y + 0.0075], [x + 0.0002, y + 0.0075]], HEX.rouge); disc(g, x, y, 0.0026, HEX.nuit); }],
  [['SONNEZ', 'LES', 'CLOCHES'], (g, x, y) => { g.beginPath(); g.moveTo(x - 0.0135, y - 0.0075); g.quadraticCurveTo(x - 0.0075, y - 0.003, x - 0.0075, y + 0.004); g.arc(x, y + 0.004, 0.0075, Math.PI, 0, true); g.quadraticCurveTo(x + 0.0075, y - 0.003, x + 0.0135, y - 0.0075); g.closePath(); g.fillStyle = HEX.creme; g.fill(); disc(g, x, y - 0.0105, 0.0032, HEX.creme); disc(g, x, y + 0.0125, 0.0022, HEX.creme); }],
]);
/** Bas de table : sur chaque contre-pente, trois rouages de laiton qui s'entraînent. */
export function live(stage) {
  const run = before(stage), { brass, steel } = stage, copper = stage.mat('#c8693a', { metal: true, rough: 0.25 }), train = [];
  for (const m of [(x) => x, mirror]) {
    const way = m(1) === 1 ? 1 : -1;
    for (const [u, y, r, n, mat, s] of [[-0.1185, 0.2515, 0.0165, 18, brass, 1], [-0.1345, 0.2775, 0.011, 12, copper, -1], [-0.1375, 0.3, 0.0092, 10, brass, 1]]) {
      const g = stage.group(V(m(X(u)), y, 0.0415)), holes = r > 0.01 ? Array.from({ length: 5 }, (_, i) => ({ x: AXIS + r * 0.52 * Math.cos(i * 1.2566), y: r * 0.52 * Math.sin(i * 1.2566), r: r * 0.2 })) : [];
      stage.add(plate(ccw(cog(AXIS, 0, r, n, { deep: 0.2 })), 0, 0.0028, { bevel: 0.0004, holes }), mat, g); stage.add(turned([[r * 0.24, 0.0028], [r * 0.22, 0.0046], [0, 0.0048]], null, 20), steel, g);
      train.push({ g, k: (s * way * 0.011) / r });
    }
  }
  return (...a) => { const out = run?.(...a); for (const { g, k } of train) g.rotation.y = k * stage.time * 0.7; return out; };
}
