// Le dessin de l'Opéra (`?table=opera&libre`). Une seule idée tient le plateau, comme une affiche de théâtre : le
// Fantôme, de face, plus grand que la table. La fenêtre est son masque, la bague d'ampoules sa rampe ; la doublure de sa cape
// tombe en plis jusqu'aux batteurs. Bois nu et cinq encres ; lettres de la maison.
import { AXIS, X, mirror } from '../../kit/cabinet.js';
import { apron, around, bulbs, cards, disc, house, labels, ring, shape, trace } from '../../view/maison.js';
import { pull } from '../../view/serigraphie.js';
import { ball3, fuse, tube } from '../../view/geo.js';
import { smooth } from '../vague/estampe.js';
import { BUMPERS, CROSSINGS, PIPES, STAGE, TRAP } from './plan.js';
import { C, INSERTS as WAS } from './look.js';
import { live as before } from './live.js';

export { hush, nest } from '../../view/maison.js';
export const FLIPPER = { cap: '#b5152a', band: '#f4e6c8', hub: 'brass', spinner: '#b5152a' };
export const plates = { gold: '#e0a038', won: ['#b5152a', '#6d0a18'], empty: ['#2c1626', '#150a14'], ...house };
export const INSERTS = bulbs(WAS, /exterieur|scene|loge|extra|coup/);

/** Les cinq encres, dans l'ordre des passes ; décalage en millimètres. */
const INKS = {
  creme: { hex: '#f4e6c8', lays: 0.97, off: [0.35, -0.2] }, or: { hex: '#dd9a2e', lays: 0.94, off: [-0.4, 0.15] }, lac: { hex: '#1f6f70', lays: 0.94, off: [0.3, 0.35] },
  rouge: { hex: '#b5152a', lays: 0.96, off: [-0.3, -0.35] }, nuit: { hex: '#170c18', lays: 0.97 },
};
export const rails = { wire: 'or', trim: 'rouge' }; // fils laqués et cadre teinté
export const HEX = Object.fromEntries(Object.entries(INKS).map(([k, { hex }]) => [k, hex]));
const both = [(x) => x, mirror], at = (a, r) => [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)];

/** Plis : des lés qui s'ouvrent d'un point et finissent en feston. `w` : largeur de chaque lé, le noir creuse, l'or ourle. */
function pleats(g, [x, y], a0, a1, n, far) {
  const cut = Array.from({ length: n + 1 }, (_, i) => a0 + ((a1 - a0) * (i + 0.28 * Math.sin(i * 2.3))) / n), p = (a, r, k) => [x + r * Math.cos(a) + k * 0.012 * Math.sin((r / far) * 5 + a * 3), y + r * Math.sin(a)];
  for (let i = 0; i < n; i++) {
    const a = cut[i], b = cut[i + 1], edge = (q, k) => Array.from({ length: 24 }, (_, j) => p(q, (j / 23) * far, k));
    shape(g, [...edge(a, 1), ...edge(b, 1).reverse()], 'rouge');
    const c = a + (b - a) * 0.6; shape(g, [...edge(c, 1), ...edge(b, 1).reverse()], 'nuit'); // le creux du pli
  }
}
/** Le demi-masque, pris dans le rond de la fenêtre : un côté de plâtre, un côté d'ombre, et l'œil qui reste. */
function mask(g) {
  const [x, y] = C, p = (l) => l.map(([u, v]) => [x + u, y + v]);
  disc(g, x, y, 0.0845, 'rouge');
  g.save(); g.beginPath(); g.arc(x, y, 0.0845, 0, 7); g.clip();
  shape(g, p([[0.012, 0.09], ...smooth([[0.012, 0.085], [0.011, 0.045], [0.016, 0.018], [0.021, -0.006], [0.013, -0.022], [-0.006, -0.026], [-0.016, -0.04], [-0.034, -0.06], [-0.06, -0.072]], 50), [-0.1, -0.08], [-0.1, 0.09]]), 'creme');
  // L'ombre portée du masque, et l'arête du nez.
  shape(g, p([...smooth([[0.012, 0.085], [0.011, 0.045], [0.016, 0.018], [0.021, -0.006], [0.013, -0.022], [-0.006, -0.026], [-0.016, -0.04], [-0.034, -0.06], [-0.06, -0.072]], 50), ...smooth([[-0.05, -0.082], [-0.026, -0.064], [-0.009, -0.043], [0.002, -0.034], [0.022, -0.03], [0.032, -0.007], [0.026, 0.02], [0.021, 0.045], [0.022, 0.085]], 50)]), 'nuit');
  // L'œil percé, sourcil relevé ; en face, l'autre, à peine ouvert.
  const eye = smooth([[-0.056, 0.016], [-0.042, 0.029], [-0.022, 0.026], [-0.01, 0.011], [-0.024, 0.006], [-0.042, 0.007], [-0.056, 0.016]], 40); shape(g, p(eye), 'nuit'); disc(g, x - 0.03, y + 0.0165, 0.0046, 'rouge');
  shape(g, p(smooth([[-0.064, 0.032], [-0.045, 0.05], [-0.02, 0.046], [-0.003, 0.03], [-0.02, 0.0385], [-0.044, 0.0405], [-0.064, 0.032]], 40)), 'nuit');
  shape(g, p(smooth([[0.033, 0.012], [0.046, 0.021], [0.064, 0.022], [0.052, 0.01], [0.033, 0.012]], 30)), 'creme'); disc(g, x + 0.049, y + 0.0155, 0.0036, 'nuit');
  shape(g, p(smooth([[0.03, 0.028], [0.046, 0.041], [0.07, 0.044], [0.05, 0.034], [0.03, 0.028]], 30)), 'nuit');
  g.restore();
}
const NAMES = { 'orbite-g': 'COULOIR', trappe: 'TRAPPE', barque: 'BARQUE', escalier: 'ESCALIER', scene: 'SCÈNE', cintres: 'CINTRES', 'orbite-d': 'FOYER', loge: 'LOGE 5', orgue: 'ORGUE' };

function paint(d) {
  const { g } = d, S = STAGE;
  // ── Les feux de la rampe : des rayons d'or sur le bois nu, derrière lui.
  for (let i = 0; i < 26; i++) { const a = -0.16 + (i / 26) * 3.5, b = a + 0.062; shape(g, [at(a, 0.1), at(a, 0.95), at(b, 0.95), at(b, 0.1)], 'or'); }
  // ── La salle, au fond : trois balcons, une niche par loge.
  for (const [R, n, w] of [[0.272, 24, 0.034], [0.222, 19, 0.032], [0.174, 15, 0.03]]) {
    const q = (a, r) => [0.30125 + r * Math.cos(a), 0.925 + r * Math.sin(a)], arc = (r) => Array.from({ length: 70 }, (_, i) => q(-0.05 + (i / 69) * 3.24, r));
    shape(g, [...arc(R + w / 2), ...arc(R - w / 2).reverse()], 'rouge'); d.path(arc(R - w / 2)).stroke('creme', 0.0032);
    for (let i = 0; i < n; i++) { const a = 0.1 + (2.94 * i) / (n - 1), [x, y] = q(a, R + 0.003), t = a - Math.PI / 2; g.beginPath(); g.ellipse(x, y, 0.0092, 0.0112, t, 0, 7); g.fillStyle = 'nuit'; g.fill(); if ((i * 5 + n) % 4 === 0) disc(g, ...q(a, R - 0.001), 0.0036, 'creme'); }
  }
  // ── À gauche, le lac : une eau plate, le sillage de la barque en pointillé.
  const shore = [[0.006, 0.628], [X(-0.15), 0.634], [X(-0.06), 0.632], [X(-0.03), 0.66], [X(-0.03), 0.79], [X(0.02), 0.83], [X(0.012), 0.95], [X(-0.02), 1.0], [X(-0.12), 1.06], [0.05, 1.08], [0.006, 1.06]];
  shape(g, shore, 'lac');
  g.save(); trace(g, shore); g.clip();
  for (let i = 0; i < 22; i++) { const y = 0.672 + i * 0.0185, x = 0.06 + 0.16 * ((i * 0.618) % 1), w = 0.022 + 0.03 * ((i * 0.37) % 1); d.path([[x - w, y], [x + w, y]]).stroke(i % 3 ? 'nuit' : 'creme', 0.0042); }
  for (const r of [CROSSINGS.grotte, CROSSINGS.bal]) { const l = smooth(r.map(([x, y]) => [x, y]), 26); l.forEach(([x, y]) => disc(g, x, y, 0.0026, 'or')); }
  g.restore();
  // ── À droite, la scène : le plancher file vers le rideau, la rampe en festons.
  const boards = [[X(0.03), 0.64], [X(0.226), 0.64], [X(0.226), 0.9], [X(0.03), 0.85]];
  shape(g, boards, 'nuit'); g.save(); trace(g, boards); g.clip();
  for (let i = -7; i < 8; i++) shape(g, [[S.x + i * 0.029, 0.62], [S.x + i * 0.029 + 0.0055, 0.62], [S.x + i * 0.019 + 0.0035, 0.92], [S.x + i * 0.019, 0.92]], 'or'); g.restore();
  shape(g, [[S.x - S.half, 0.7], [S.x + S.half, 0.7], [S.x + S.half, 0.81], [S.x - S.half, 0.81]], 'rouge');

  // ── Lui. Le haut-de-forme, puis la cape, d'un bord à l'autre.
  shape(g, [[X(-0.066), 0.535], ...smooth([[X(-0.064), 0.56], [X(-0.07), 0.6], [X(-0.078), 0.632]], 12), ...smooth([[X(0.078), 0.632], [X(0.07), 0.6], [X(0.064), 0.56]], 12), [X(0.066), 0.535]], 'nuit');
  shape(g, [[X(-0.0655), 0.5455], [X(0.0655), 0.5455], [X(0.064), 0.558], [X(-0.064), 0.558]], 'rouge');
  g.beginPath(); g.ellipse(AXIS, 0.5325, 0.134, 0.0155, 0, 0, 7); g.fillStyle = 'nuit'; g.fill();
  for (const m of both) shape(g, [[AXIS, 0.3], [m(X(-0.085)), 0.5], ...smooth([[m(X(-0.11)), 0.487], [m(X(-0.15)), 0.494], [m(X(-0.186)), 0.489]], 16), ...smooth([[m(X(-0.19)), 0.468], [m(X(-0.215)), 0.446], [m(X(-0.25)), 0.43], [m(X(-0.3)), 0.42]], 20), [m(X(-0.3)), -0.05], [AXIS, -0.05]], 'nuit');
  pleats(g, [AXIS, 0.372], Math.PI + 0.13, 2 * Math.PI - 0.13, 15, 0.62);
  ring(g, C, WAS, { R: 0.0985, out: 0.1315 });
  mask(g);

  // ── Couloirs.
  for (const m of both) {
    shape(g, [[m(0.008), 0.4], [m(0.03), 0.425], [m(X(-0.15)), 0.36], [m(X(-0.15)), 0.235], [m(X(-0.19)), 0.235], [m(0.044), 0.255], [m(0.044), 0.12], [m(0.008), 0.12]], 'nuit');
    d.path([[m(0.027), 0.395], [m(0.027), 0.15]]).stroke('rouge', 0.006);
    for (const u of [-0.2125, -0.168]) for (let i = 0; i < 4; i++) disc(g, m(X(u)), 0.342 - i * 0.0115 - (i > 1 ? 0.032 : 0), 0.0024, 'or');
    shape(g, [[m(0.017), 0.655], [m(0.051), 0.655], [m(0.051), 0.935], [m(0.017), 0.935]], 'nuit');
    for (let i = 0; i < 6; i++) { const y = 0.69 + i * 0.038; d.path([[m(0.034) - 0.011, y], [m(0.034), y + 0.011], [m(0.034) + 0.011, y]]).stroke(i % 2 ? 'or' : 'rouge', 0.0055); }
  }
  g.fillStyle = 'nuit'; g.fillRect(0.551, 0, 0.06, 0.93);
  for (const h of [TRAP, S]) { disc(g, h.x, h.y, h.r + 0.0075, 'nuit'); d.disc(h.x, h.y, h.r + 0.0058).stroke('creme', 0.0018); }
  for (const b of BUMPERS) { disc(g, ...b, 0.042, 'nuit'); disc(g, ...b, 0.0375, 'or'); disc(g, ...b, 0.0335, 'rouge'); }
  // Le clavier de l'orgue, au pied de ses tuyaux.
  for (const q of PIPES) shape(g, [[0.028, q.y - 0.0108], [0.0475, q.y - 0.0108], [0.0475, q.y + 0.0108], [0.028, q.y + 0.0108]], 'creme');
  for (const i of [0, 1, 3]) { const y = (PIPES[i].y + PIPES[i + 1].y) / 2; shape(g, [[0.028, y - 0.0048], [0.0395, y - 0.0048], [0.0395, y + 0.0048], [0.028, y + 0.0048]], 'nuit'); }

  // ── Le titre, sur la cape.
  shape(g, [[X(-0.083), 0.2235], [X(0.083), 0.2235], [X(0.083), 0.2755], [X(-0.083), 0.2755]], 'nuit');
  d.say('LE FANTÔME DE L’', AXIS, 0.2655, 0.0078, 'creme', { gap: 0.25 }); d.say('OPÉRA', AXIS, 0.2385, 0.0262, 'creme', { gap: 0.14, weight: 0.25 });
  labels(d, WAS, NAMES);
  ['LOGE', 'BAL', 'FAUST', 'LE LAC', 'SUPPLICES', 'CHRISTINE'].forEach((s, i) => around(d, s, C, WAS.find((q) => q.name === `mission-${i + 1}`), 0.1205, 0.0048, 'creme', true));
  shape(g, [[AXIS - 0.027, 0.0805], [AXIS + 0.027, 0.0805], [AXIS + 0.027, 0.0925], [AXIS - 0.027, 0.0925]], 'nuit');
  d.say('RELANCE', AXIS, 0.0865, 0.0055, 'creme');
}
export const art = () => pull({ inks: INKS, paint, seed: 1881 });

/** Plastiques : velours uni ; les plis sont en relief par-dessus. */
export const plastics = () => pull({ inks: INKS, height: 2048, paint: ({ g }) => { g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 1.4); for (let i = 0; i < 20; i++) { g.fillStyle = i % 2 ? 'rouge' : 'nuit'; g.fillRect(-0.02, 0.37 + i * 0.022, 0.7, 0.022); } } });
/** Tablier : le rideau tombe, et touche le sol. */
export const apronInk = () => apron(HEX, 'LE FANTÔME DE L’OPÉRA', 'PALAIS GARNIER · 1881', (g) => {
  for (let i = 0; i < 46; i++) { const x = 0.004 + i * 0.0122, w = 0.0072 + 0.0018 * Math.sin(i * 2.1); shape(g, [[x, 0.13], [x + w, 0.13], [x + w + 0.0012, -0.05], [x - 0.0012, -0.05]], HEX.rouge); }
});
export const cardsInk = () => cards(HEX, [
  [['MONTEZ', 'TROIS', 'BILLES'], (g, x, y) => { for (const [v, w] of [[0.006, 0.006], [-0.001, 0.0105], [-0.008, 0.0145]]) shape(g, [[x - w, y + v], [x + w, y + v], [x + w * 0.82, y + v - 0.0042], [x - w * 0.82, y + v - 0.0042]], HEX.creme); shape(g, [[x - 0.001, y + 0.006], [x + 0.001, y + 0.006], [x + 0.001, y + 0.0165], [x - 0.001, y + 0.0165]], HEX.creme); }],
  [['FRAPPEZ', 'TROIS', 'COUPS'], (g, x, y) => { for (const s of [-1, 1]) shape(g, [[x, y + 0.0125], [x + s * 0.0145, y + 0.0125], [x + s * 0.0145, y - 0.0125], ...smooth([[x + s * 0.0105, y - 0.0125], [x + s * 0.0085, y - 0.002], [x, y + 0.0095]], 14)], HEX.creme); }],
]);

/** Bas de table : sur chaque contre-pente, un rideau de velours en relief, serré par son embrasse d'or. */
export function live(stage) {
  const run = before(stage), red = stage.mat('#b5152a', { rough: 0.5 }), deep = stage.mat('#7c0d1d', { rough: 0.55 }), { brass } = stage;
  for (const m of both) {
    const folds = [[], []], gold = [], N = 9, knot = [X(-0.1335), 0.2985];
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1), low = u < 0.5 ? [X(-0.139), 0.268 - 0.014 * (u / 0.5)] : [X(-0.139) + 0.04 * ((u - 0.5) / 0.5), 0.254 - 0.0285 * ((u - 0.5) / 0.5)], high = [X(-0.1415 + 0.0125 * u), 0.3275 - 0.004 * u], tie = [knot[0] + 0.0085 * (u - 0.5), knot[1] - 0.003 * (u - 0.5)];
      const line = smooth([[...high], [...tie], [(tie[0] + low[0]) / 2 + 0.0035 * u, (tie[1] + low[1]) / 2 + 0.001], [...low]], 22).map(([x, y], j) => [m(x), y, 0.0412 + 0.0016 * Math.sin(u * Math.PI) + 0.0006 * Math.sin(j * 0.6)]);
      folds[i % 2].push(tube(line, (t) => 0.0019 + 0.0022 * Math.abs(t - 0.33) ** 0.8, { sides: 9 }));
      gold.push(ball3(m(low[0]), low[1], 0.0415, 0.0026, { n: 12 }));
    }
    gold.push(tube(smooth([[-0.0085, 0.001], [-0.004, -0.0022], [0.004, -0.0034], [0.0085, -0.0024]], 14).map(([a, b]) => [m(knot[0] + a), knot[1] + b, 0.0452]), 0.0017, { sides: 9 }));
    stage.add(fuse(...folds[0]), red); stage.add(fuse(...folds[1]), deep); stage.add(fuse(...gold), brass);
  }
  return run;
}
