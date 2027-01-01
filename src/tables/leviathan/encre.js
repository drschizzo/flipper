// Identité : Le Léviathan (`?table=leviathan&libre`). Une seule idée : la pieuvre est sur la table. Le hublot est son œil, ses bras
// gagnent les quatre coins et s'enroulent jusque sous les batteurs.
import { AXIS, X, mirror } from '../../kit/cabinet.js';
import { apron, around, bulbs, cards, disc, edges, house, labels, lane, pads, pits, shape, slots, taper, title } from '../../view/maison.js';
import { pull } from '../../view/serigraphie.js';
import { ball3, fuse, tube } from '../../view/geo.js';
import { smooth } from '../vague/estampe.js';
import { CABIN, CAPTIVE, MAGNET, MAW, PORT, TENTACLES } from './plan.js';
import { INSERTS as WAS } from './look.js';
import { live as before } from './live.js';

export { hush, nest } from '../../view/maison.js';
export const FLIPPER = { cap: '#dc5330', band: '#f3e6c8', hub: 'brass', spinner: '#dc5330' };
export const plates = { gold: '#e2a445', won: ['#dc5330', '#7d2410'], empty: ['#17505a', '#08232b'], ...house };
export const INSERTS = bulbs(WAS, /exterieur|kraken|captif|extra|tentacule/);
const INKS = {
  creme: { hex: '#f3e6c8', lays: 0.97, off: [0.35, -0.2] }, or: { hex: '#e2a040', lays: 0.95, off: [-0.4, 0.15] }, lagon: { hex: '#2c8f8c', lays: 0.94, off: [0.3, 0.35] },
  rouge: { hex: '#da4f2c', lays: 0.96, off: [-0.3, -0.35] }, nuit: { hex: '#0b2a36', lays: 0.97 },
};
export const rails = { wire: 'rouge', trim: 'lagon' }; // fils laqués et cadre teinté
export const HEX = Object.fromEntries(Object.entries(INKS).map(([k, { hex }]) => [k, hex]));
const both = [(x) => x, mirror], C = [PORT.x, PORT.y], BUMPERS = [[X(0.078), 0.93], [X(0.168), 0.955], [X(0.117), 1.032]];
/** Un bras : cerne de nuit, chair, et ses ventouses sur un bord. */
function arm(g, pts, w0, side) {
  const l = smooth(pts, 90), far = (k) => taper(l, k, k * 0.16, 0.9);
  shape(g, far(w0 + 0.011), 'nuit'); shape(g, far(w0), 'rouge');
  for (let i = 5; i < 88;) { const t = i / 90, w = w0 * (1 - 0.84 * t ** 0.9), a = l[i - 1], b = l[i + 1], q = Math.hypot(b[0] - a[0], b[1] - a[1]), x = l[i][0] - (side * w * 0.24 * (b[1] - a[1])) / q, y = l[i][1] + (side * w * 0.24 * (b[0] - a[0])) / q, r = w * 0.19; disc(g, x, y, r, 'creme'); disc(g, x, y, r * 0.45, 'rouge'); let run = 0; while (i < 88 && run < r * 2.5) { run += Math.hypot(l[i + 1][0] - l[i][0], l[i + 1][1] - l[i][1]); i++; } }
}
const NAMES = { 'orbite-g': 'PHARE', captif: 'CAPTIVE', machoire: 'MÂCHOIRE', cabine: 'CABINE', kraken: 'KRAKEN', passe: 'BOUÉES', abime: 'ABÎME', 'cible-d': 'VIGIE', 'orbite-d': 'PHARE' };
function paint(d) {
  const { g } = d;
  g.fillStyle = 'lagon'; g.fillRect(-0.02, -0.06, 0.7, 1.4);
  // ── L'eau : des lames plates, bois et nuit, de plus en plus serrées vers le fond.
  for (let i = 0; i < 17; i++) { const y = 1.17 - i * 0.073, w = (s) => Array.from({ length: 50 }, (_, j) => { const x = -0.02 + (j / 49) * 0.62; return [x, y + 0.009 * Math.sin(x * 34 + i * 1.9) + s * (i % 2 ? 0.0055 : 0.014)]; }); shape(g, [...w(1), ...w(-1).reverse()], i % 2 ? 'bois' : 'nuit'); }
  // ── La pieuvre.
  for (const [m, s] of [[both[0], 1], [both[1], -1]]) {
    const go = (l, w) => arm(g, l.map(([u, y]) => [m(X(u)), y]), w, s);
    go([[-0.05, 0.47], [-0.085, 0.57], [-0.045, 0.655], [-0.075, 0.755], [-0.15, 0.8], [-0.2, 0.75], [-0.175, 0.7]], 0.05);
    go([[-0.09, 0.43], [-0.165, 0.475], [-0.225, 0.52], [-0.24, 0.595], [-0.19, 0.64], [-0.15, 0.605], [-0.17, 0.575]], 0.054);
    go([[-0.05, 0.31], [-0.1, 0.25], [-0.165, 0.215], [-0.205, 0.15], [-0.165, 0.095], [-0.115, 0.115], [-0.13, 0.15]], 0.056);
    go([[-0.02, 0.3], [-0.045, 0.21], [-0.02, 0.135], [-0.055, 0.075], [-0.1, 0.06], [-0.105, 0.03]], 0.044);
  }
  for (const [r, c] of [[0.1685, 'nuit'], [0.163, 'rouge'], [0.138, 'nuit'], [0.1085, 'or']]) disc(g, ...C, r, c);
  for (let i = 0; i < 48; i++) { const a = (i / 48) * 2 * Math.PI, x = C[0] + 0.1235 * Math.cos(a), y = C[1] + 0.1235 * Math.sin(a); if (a > 3.3 && a < 6.12) disc(g, x, y, 0.0021, 'creme'); }
  edges(d, { strip: 'rouge', dot: 'or', marks: ['or', 'rouge'] });
  lane(d, CAPTIVE.x, CAPTIVE.y, CAPTIVE.back); lane(d, X(0.08), 0.67, 0.76);
  // La gueule : un bec, deux rangs de dents.
  disc(g, MAW.x, 0.735, 0.064, 'nuit'); disc(g, MAW.x, 0.735, 0.058, 'rouge'); disc(g, MAW.x, 0.735, 0.046, 'nuit'); for (let i = 0; i < 18; i++) { const a = (i / 18) * 2 * Math.PI, p = (r, t) => [MAW.x + r * Math.cos(a + t), 0.735 + r * Math.sin(a + t)]; shape(g, [p(0.047, -0.15), p(0.034, 0), p(0.047, 0.15)], 'creme'); }
  for (const [r, c] of [[0.021, 'nuit'], [0.0175, 'or'], [0.0125, 'nuit'], [0.007, 'creme']]) disc(g, MAGNET.x, MAGNET.y, r, c);
  pits(d, [CABIN, MAW, ...TENTACLES.map((t) => ({ ...t, r: 0.0125 }))]); pads(d, BUMPERS, 'creme', 'rouge'); slots(d, 0.0265, 0.449, 3, 0.033, 0.0265);
  title(d, 'LE', 'LÉVIATHAN'); labels(d, WAS, NAMES);
  ['CÂBLE', 'PHARE', 'THÉ', 'TEMPÊTE', 'BALEINE', 'AMIRAL'].forEach((s, i) => { const a = ((150 - i * 30) * Math.PI) / 180; around(d, s, C, { x: C[0] + Math.cos(a), y: C[1] + Math.sin(a) }, 0.1235, 0.0046, 'creme', true); });
}
export const art = () => pull({ inks: INKS, paint, seed: 1900 });
export const plastics = () => pull({ inks: INKS, height: 2048, paint: ({ g }) => { g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 1.4); for (let j = 0; j < 40; j++) for (let i = 0; i < 24; i++) { const x = i * 0.026 + (j % 2) * 0.013, y = 1.15 - j * 0.0195; if (y > 0.37) { disc(g, x, y, 0.0135, 'nuit'); disc(g, x, y, 0.0115, j % 3 ? 'lagon' : 'rouge'); disc(g, x, y, 0.0045, 'nuit'); } } } });
export const apronInk = () => apron(HEX, 'LE LÉVIATHAN', 'COMPAGNIE DES ABYSSES · 1900', (g) => { const S = Object.keys(HEX); for (const k of S) void k; for (let j = 0; j < 7; j++) for (let i = -1; i < 16; i++) { const x = i * 0.04 + (j % 2) * 0.02, y = 0.115 - j * 0.024; for (const [r, c] of [[0.0215, 'nuit'], [0.019, j % 2 ? 'lagon' : 'rouge'], [0.0125, 'nuit'], [0.01, 'or']]) disc(g, x, y, r, HEX[c]); } });
export const cardsInk = () => cards(HEX, [
  [['AMARREZ', 'TROIS', 'BILLES'], (g, x, y) => { g.lineWidth = 0.0034; g.strokeStyle = HEX.creme; g.beginPath(); g.moveTo(x, y + 0.006); g.lineTo(x, y - 0.0115); g.moveTo(x - 0.0055, y + 0.0025); g.lineTo(x + 0.0055, y + 0.0025); g.stroke(); g.beginPath(); g.arc(x, y - 0.0015, 0.0105, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); g.lineWidth = 0.0026; g.beginPath(); g.arc(x, y + 0.0095, 0.0032, 0, 7); g.stroke(); }],
  [['ABATTEZ', 'TROIS', 'BRAS'], (g, x, y) => { disc(g, x, y + 0.0055, 0.0078, HEX.creme); for (const s of [-1, 1]) { disc(g, x + s * 0.003, y + 0.0045, 0.0015, HEX.rouge); for (const k of [0.35, 1]) shape(g, taper(smooth([[x + s * 0.003 * k, y + 0.001], [x + s * 0.008 * k, y - 0.006], [x + s * 0.005 * k, y - 0.0115], [x + s * 0.0135 * k, y - 0.0125]], 20), 0.0048, 0.0012), HEX.creme); } }],
]);
/** Bas de table : un bras de cuivre, enroulé sur chaque contre-pente. */
export function live(stage) {
  const run = before(stage), flesh = stage.mat('#da4f2c', { rough: 0.28 }), cup = stage.mat('#f3e6c8', { rough: 0.35 });
  for (const m of both) {
    const l = smooth([[-0.103, 0.2335], [-0.1215, 0.249], [-0.1325, 0.271], [-0.1385, 0.2955], [-0.1335, 0.311], [-0.125, 0.305], [-0.1265, 0.2955], [-0.1315, 0.298]], 70).map(([u, y]) => [m(X(u)), y]), r = (t) => 0.0078 * (1 - t) ** 0.75 + 0.0014, cups = [];
    stage.add(tube(l.map(([x, y], i) => [x, y, 0.042 + r(i / 70) * 0.55]), r, { sides: 16 }), flesh);
    for (let i = 3; i < 62; i += 4) cups.push(ball3(l[i][0], l[i][1], 0.042 + r(i / 70) * 1.42, r(i / 70) * 0.42, { n: 12, sz: 0.55 })); stage.add(fuse(...cups), cup);
  }
  return run;
}
