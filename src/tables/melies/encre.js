// Identité : Le Voyage dans la Lune (`?table=melies&libre`). Une seule idée, la plus célèbre du cinéma : la Lune, l'obus dans l'œil.
// L'iris est sa bouche, ouverte ; le rideau de Montreuil se lève au-dessus d'elle.
import { AXIS, LEFT, RIGHT, X, mirror } from '../../kit/cabinet.js';
import { apron, bulbs, cards, disc, edges, house, labels, pads, pits, ring, shape, taper, title } from '../../view/maison.js';
import { pull } from '../../view/serigraphie.js';
import { V, ball3, fuse, hoop, plate, tube } from '../../view/geo.js';
import { smooth } from '../vague/estampe.js';
import { IRIS, MUSHROOMS, SEA, TRAP } from './plan.js';
import { INSERTS as WAS } from './look.js';
import { live as before } from './live.js';

export { hush, nest } from '../../view/maison.js';
export const FLIPPER = { cap: '#f2e5c5', band: '#b43552', hub: 'brass', spinner: '#b43552' };
export const plates = { gold: '#dfa63c', won: ['#b43552', '#54101f'], empty: ['#2f3350', '#141526'], ...house };
export const INSERTS = bulbs(WAS, /exterieur|lune|extra|meche|joue/);
const INKS = {
  creme: { hex: '#f2e5c5', lays: 0.97, off: [0.35, -0.2] }, or: { hex: '#dda238', lays: 0.96, off: [-0.4, 0.15] }, lagon: { hex: '#4b9f97', lays: 0.94, off: [0.3, 0.35] },
  rouge: { hex: '#b8354f', lays: 0.95, off: [-0.3, -0.35] }, nuit: { hex: '#1b1c30', lays: 0.97 },
};
export const rails = { wire: 'or', trim: 'lagon' }; // fils laqués et cadre teinté
export const HEX = Object.fromEntries(Object.entries(INKS).map(([k, { hex }]) => [k, hex])), C = [IRIS.x, IRIS.y], M = [AXIS, 0.428], both = [(x) => x, mirror];
const star = (x, y, r, n = 5, k = 0.42, a = Math.PI / 2) => Array.from({ length: n * 2 }, (_, i) => { const t = a + (i * Math.PI) / n, q = i % 2 ? r * k : r; return [x + q * Math.cos(t), y + q * Math.sin(t)]; });
const puff = (g, y, n, r, c, e = 'nuit', shift = 0) => { for (const [q, k] of [[r + 0.0035, e], [r, c]]) { for (let i = -1; i <= n; i++) disc(g, ((i + shift) * 0.57) / (n - 1), y, q, k); } };
const NAMES = { 'orbite-g': 'STUDIO', mer: 'LA MER', comete: 'COMÈTE', lune: 'LA LUNE', trappe: 'TRAPPE', parapluie: 'PARAPLUIE', lunette: 'LUNETTE', 'orbite-d': 'STUDIO' };
function paint(d) {
  const { g } = d;
  g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 1.4);
  // ── Le rideau : ses plis, sa frange d'or en festons.
  for (let i = -1; i < 17; i++) { const x = i * 0.036; shape(g, [[x, 0.7], [x + 0.021, 0.7], [x + 0.024, 1.3], [x + 0.004, 1.3]], 'rouge'); shape(g, [[x + 0.021, 0.7], [x + 0.0265, 0.7], [x + 0.0285, 1.3], [x + 0.024, 1.3]], 'bois'); }
  for (let i = 0; i < 6; i++) { const x = 0.047 + i * 0.094; for (const [r, c] of [[0.0535, 'nuit'], [0.05, 'or'], [0.0425, 'nuit'], [0.039, 'rouge']]) { g.beginPath(); g.ellipse(x, 0.715, r, r * 0.72, 0, 0, 7); g.fillStyle = c; g.fill(); } } g.fillStyle = 'nuit'; g.fillRect(-0.02, 0.6, 0.7, 0.085);
  // ── Les étoiles, puis la Lune.
  for (const [u, y, r] of [[-0.235, 0.615, 0.016], [0.235, 0.62, 0.017], [-0.15, 0.648, 0.009], [0.13, 0.65, 0.01], [-0.25, 0.455, 0.008], [0.25, 0.44, 0.009]]) shape(g, star(X(u), y, r), 'or');
  for (let i = 0; i < 32; i++) { const a = (i / 32) * 2 * Math.PI, p = (r, t) => [M[0] + r * Math.cos(a + t), M[1] + r * Math.sin(a + t)]; shape(g, [p(0.226, -0.05), p(i % 2 ? 0.262 : 0.245, 0), p(0.226, 0.05)], 'or'); }
  disc(g, ...M, 0.229, 'nuit'); disc(g, ...M, 0.2245, 'creme');
  g.save(); g.beginPath(); g.arc(...M, 0.2245, 0, 7); g.clip();
  // Une ombre de théâtre sur la joue droite ; des cratères.
  g.beginPath(); g.arc(...M, 0.24, 0, 7); g.arc(M[0] - 0.05, M[1] + 0.02, 0.232, 0, 7); g.fillStyle = 'bois'; g.fill('evenodd');
  for (const [u, y, r] of [[-0.055, 0.585, 0.011], [0.05, 0.607, 0.014], [-0.01, 0.628, 0.007], [-0.185, 0.425, 0.01], [-0.168, 0.385, 0.006], [0.186, 0.4, 0.009], [-0.045, 0.272, 0.008], [0.055, 0.265, 0.01], [0.085, 0.62, 0.006]]) { disc(g, X(u), y, r, 'nuit'); disc(g, X(u) + r * 0.16, y - r * 0.16, r * 0.8, 'or'); }
  g.restore();
  // L'œil ouvert.
  const E = [X(-0.143), 0.498], lid = (y, k) => smooth([[E[0] - 0.045, y - 0.004], [E[0] - 0.014, y + k], [E[0] + 0.02, y + k * 0.9], [E[0] + 0.047, y - 0.008]], 30);
  shape(g, [...lid(E[1], 0.0245), ...lid(E[1], -0.0215).reverse()], 'nuit'); shape(g, [...lid(E[1] - 0.001, 0.0185), ...lid(E[1] - 0.001, -0.0165).reverse()], 'creme'); disc(g, E[0] + 0.006, E[1], 0.0165, 'nuit'); disc(g, E[0] + 0.006, E[1], 0.0132, 'lagon'); disc(g, E[0] + 0.007, E[1] - 0.001, 0.0068, 'nuit'); disc(g, E[0] + 0.002, E[1] + 0.0055, 0.0032, 'creme');
  // L'autre : l'obus y est entré. Éclaboussures, larmes, puis l'engin.
  const B = [X(0.166), 0.497]; shape(g, star(...B, 0.053, 11, 0.66, 0.2), 'nuit'); shape(g, star(...B, 0.0465, 11, 0.66, 0.2), 'rouge');
  for (const [u, y, r] of [[0.156, 0.428, 0.0082], [0.179, 0.405, 0.0092], [0.196, 0.437, 0.0062]]) { shape(g, [[X(u) - r * 0.92, y + r * 0.35], [X(u) + r * 0.92, y + r * 0.35], [X(u), y + r * 2.6]], 'rouge'); disc(g, X(u), y, r, 'rouge'); }
  const a = 0.98, p = (r, k) => [B[0] - 0.008 + r * Math.cos(a) - k * Math.sin(a), B[1] - 0.01 + r * Math.sin(a) + k * Math.cos(a)], tub = (r0, r1, w0, w1, c) => shape(g, [p(r0, -w0), p(r1, -w1), p(r1, w1), p(r0, w0)], c);
  tub(-0.006, 0.0935, 0.0268, 0.0318, 'nuit'); tub(0, 0.088, 0.0222, 0.0268, 'or'); tub(0.016, 0.024, 0.023, 0.0234, 'nuit'); tub(0.0585, 0.0665, 0.0254, 0.0258, 'nuit'); tub(0.0785, 0.088, 0.0264, 0.0268, 'rouge'); for (let i = -3; i <= 3; i++) disc(g, ...p(0.0705, i * 0.0068), 0.0016, 'nuit'); disc(g, ...p(0.0415, 0), 0.0112, 'nuit'); disc(g, ...p(0.0415, 0), 0.0076, 'lagon');
  // Sourcils ; la bouche, et ses lèvres.
  shape(g, taper(smooth([[X(-0.196), 0.522], [X(-0.168), 0.546], [X(-0.128), 0.547], [X(-0.096), 0.528]], 30), 0.003, 0.0115), 'nuit');
  for (const [r, c] of [[0.1435, 'nuit'], [0.1385, 'rouge'], [0.1235, 'nuit']]) disc(g, ...C, r, c); for (const s of [-1, 1]) shape(g, taper(smooth([[C[0] + s * 0.052, 0.5495], [C[0] + s * 0.026, 0.5555], [C[0], 0.545]], 16), 0.001, 0.012), 'rouge');
  for (let i = 0; i < 48; i++) { const t = (i / 48) * 2 * Math.PI, x = C[0] + 0.1065 * Math.cos(t), y = C[1] + 0.1065 * Math.sin(t); if (!WAS.some((q) => Math.hypot(q.x - x, q.y - y) < q.r + 0.006)) disc(g, x, y, 0.0021, 'creme'); }
  disc(g, ...C, 0.0925, 'or'); disc(g, ...C, 0.0885, 'nuit'); for (let i = 0; i < 12; i++) { const t = ((i + 0.5) / 12) * 2 * Math.PI; if (i % 2 === 0) shape(g, star(C[0] + 0.0725 * Math.cos(t), C[1] + 0.0725 * Math.sin(t), 0.0062), 'or'); }
  // L'iris : neuf lames, un jour au milieu.
  disc(g, ...C, 0.0575, 'or'); disc(g, ...C, 0.0535, 'nuit'); for (let i = 0; i < 9; i++) { const t = (i / 9) * 2 * Math.PI, q = (r, k) => [C[0] + r * Math.cos(t + k), C[1] + r * Math.sin(t + k)]; shape(g, [q(0.0185, 0.25), q(0.0505, -0.18), q(0.0505, 0.34)], i % 3 ? 'creme' : 'rouge'); } disc(g, ...C, 0.0145, 'creme');
  // ── La fumée des usines, en bas.
  puff(g, 0.19, 7, 0.046, 'lagon'); puff(g, 0.135, 8, 0.042, 'creme', 'nuit', 0.5); puff(g, 0.08, 7, 0.046, 'rouge'); puff(g, 0.02, 8, 0.045, 'lagon', 'nuit', 0.5); puff(g, -0.03, 7, 0.046, 'creme');
  edges(d, { strip: 'rouge', dot: 'or', marks: ['or', 'rouge'] });
  shape(g, [[SEA.x0, 0.66], [SEA.x1, 0.66], [SEA.x1, SEA.y1], [SEA.x0, SEA.y1]], 'nuit'); for (let j = 0; j < 7; j++) for (let i = 0; i < 4; i++) { const x = SEA.x0 + 0.0125 + i * 0.0185, y = 0.685 + j * 0.039; g.beginPath(); g.arc(x, y, 0.0105, 0, Math.PI); g.fillStyle = (i + j) % 2 ? 'lagon' : 'creme'; g.fill(); }
  shape(g, [[X(-0.0335), 0.64], [X(0.0305), 0.64], [X(0.042), 0.87], [X(-0.034), 0.87]], 'nuit'); for (let i = 0; i < 4; i++) { const q = 0.685 + i * 0.04; d.path([[X(-0.014), q], [X(-0.001), q + 0.012], [X(0.012), q]]).stroke('or', 0.005); }
  shape(g, [[TRAP.x - 0.034, 0.66], [TRAP.x + 0.034, 0.66], [TRAP.x + 0.034, TRAP.back], [TRAP.x - 0.034, TRAP.back]], 'nuit');
  pits(d, [TRAP]); pads(d, MUSHROOMS, 'creme', 'lagon'); d.path([[RIGHT - 0.0165, 0.478], [RIGHT - 0.0165, 0.573]]).stroke('nuit', 0.0065); void LEFT;
  title(d, 'LE VOYAGE', 'DANS LA LUNE'); labels(d, WAS, NAMES);
}
export const art = () => pull({ inks: INKS, paint, seed: 1902 });
export const plastics = () => pull({ inks: INKS, height: 2048, paint: ({ g }) => { g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 1.4); for (let j = 0; j < 24; j++) for (let i = 0; i < 17; i++) shape(g, star((i + (j % 2) / 2) * 0.035, 0.37 + j * 0.033, (i + j) % 3 ? 0.008 : 0.013), (i + j) % 3 ? 'creme' : 'or'); } });
export const apronInk = () => apron(HEX, 'LE VOYAGE DANS LA LUNE', 'STUDIO DE MONTREUIL · 1902', (g) => { puff(g, 0.085, 8, 0.044, HEX.lagon, HEX.nuit); puff(g, 0.04, 7, 0.046, HEX.rouge, HEX.nuit, 0.5); puff(g, -0.005, 8, 0.044, HEX.creme, HEX.nuit); });
export const cardsInk = () => cards(HEX, [
  [['TOUCHEZ', 'LA LUNE', '3 FOIS'], (g, x, y) => { disc(g, x, y, 0.0135, HEX.creme); disc(g, x - 0.0048, y + 0.003, 0.0019, HEX.rouge); disc(g, x, y - 0.0052, 0.0032, HEX.rouge); shape(g, [[x + 0.002, y + 0.0005], [x + 0.0065, y - 0.0025], [x + 0.0145, y + 0.0095], [x + 0.0085, y + 0.0135]], HEX.rouge); }],
  [['CHARGEZ', 'LE', 'CANON'], (g, x, y) => { shape(g, [[x - 0.0125, y - 0.0065], [x - 0.0082, y - 0.0128], [x + 0.0142, y + 0.0042], [x + 0.0098, y + 0.0108]], HEX.creme); disc(g, x - 0.0105, y - 0.0095, 0.0046, HEX.creme); disc(g, x - 0.001, y - 0.0068, 0.0062, HEX.rouge); disc(g, x - 0.001, y - 0.0068, 0.0049, HEX.creme); disc(g, x - 0.001, y - 0.0068, 0.0017, HEX.rouge); }],
]);
/** Bas de table : l'obus, couché sur chaque contre-pente, une étoile devant le nez. */
export function live(stage) {
  const run = before(stage), { brass } = stage, pink = stage.mat('#b8354f', { rough: 0.35 }), cream = stage.mat('#f2e5c5', { rough: 0.45 }), dark = stage.mat('#1b1c30', { rough: 0.3 });
  for (const m of both) {
    const A = [X(-0.1135), 0.238], B = [X(-0.132), 0.2865], at = (t, k = 0, z = 0) => { const l = Math.hypot(B[0] - A[0], B[1] - A[1]); return [m(A[0] + (B[0] - A[0]) * t - (k * (B[1] - A[1])) / l), A[1] + (B[1] - A[1]) * t + (k * (B[0] - A[0])) / l, 0.0505 + z]; };
    const line = (a, b, n = 24) => Array.from({ length: n + 1 }, (_, i) => at(a + ((b - a) * i) / n)), body = (t) => 0.0112 * (t < 0.55 ? 1 : Math.sqrt(Math.max(0.004, 1 - ((t - 0.55) / 0.45) ** 2)));
    stage.add(tube(line(0, 1), body, { sides: 24 }), brass); stage.add(fuse(tube(line(-0.03, 0.05, 4), 0.0122, { sides: 24 }), tube(line(0.5, 0.56, 4), 0.0118, { sides: 24 })), pink);
    stage.add(fuse(ball3(...at(0.3, 0, 0.0092), 0.0042, { sz: 0.6 }), ball3(...at(0.72, 0, 0.0076), 0.0028, { sz: 0.7 })), dark); void hoop;
    const g = stage.group(V(m(X(-0.1375)), 0.3035, 0.0415)); stage.add(plate(star(AXIS, 0, 0.0088), 0, 0.0022, { bevel: 0.0005 }), cream, g);
  }
  return run;
}
