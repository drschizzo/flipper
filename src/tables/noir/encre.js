// Identité : Quai numéro 13 (`?table=noir&libre`). Une seule idée : le coup part. On est du mauvais côté du revolver : la fenêtre est
// le canon, les missions les chambres du barillet, et l'éclair déchire la table. Blanc, gris, noir, et un seul rouge.
import { AXIS, X, mirror } from '../../kit/cabinet.js';
import { apron, bulbs, cards, disc, edges, house, labels, pads, pits, shape, slots, title } from '../../view/maison.js';
import { pull } from '../../view/serigraphie.js';
import { fuse, hoop, tube } from '../../view/geo.js';
import { smooth } from '../vague/estampe.js';
import { BUMPERS, BUREAU, DRUM, SAFE } from './plan.js';
import { C, INSERTS as WAS } from './look.js';
import { live as before } from './live.js';

export { hush, nest } from '../../view/maison.js';
export const FLIPPER = { cap: '#cf1722', band: '#ece9e0', hub: 'steel', spinner: '#cf1722' };
export const plates = { gold: '#ece9e0', won: ['#cf1722', '#6c060d'], empty: ['#34373e', '#121317'], ...house };
export const INSERTS = bulbs(WAS, /exterieur|coffre|temoin|extra|chiffre|sens|sonnerie/).map((q) => (q.color === 0xffd9a0 ? { ...q, color: 0xf3efe6 } : q)); // ici, l'ampoule est blanche
const INKS = {
  creme: { hex: '#ece9e0', lays: 0.97, off: [0.35, -0.2] }, gris: { hex: '#9ba0a6', lays: 0.96, off: [-0.4, 0.15] }, ombre: { hex: '#474c54', lays: 0.96, off: [0.3, 0.35] },
  rouge: { hex: '#cf1520', lays: 0.97, off: [-0.3, -0.35] }, nuit: { hex: '#0e0f13', lays: 0.98 },
};
export const rails = { wire: 'rouge', trim: 'ombre' }; // fils laqués et cadre teinté
export const HEX = Object.fromEntries(Object.entries(INKS).map(([k, { hex }]) => [k, hex])), both = [(x) => x, mirror];
const at = (a, r, [x, y] = C) => [x + r * Math.cos(a), y + r * Math.sin(a)], band = (x0, x1, y, h, tilt) => [[x0, y], [x1, y + tilt], [x1, y + tilt + h], [x0, y + h]];
/** L'éclair : des pointes inégales, comme découpées aux ciseaux. */
const flash = (k, turn = 0) => Array.from({ length: 34 }, (_, i) => at((i / 34) * 2 * Math.PI + turn + 0.05 * Math.sin(i * 7.1), i % 2 ? 0.142 * (1 + 0.12 * Math.sin(i * 3.3)) * (0.6 + 0.4 * k) : k * (0.235 + 0.055 * Math.sin(i * 2.7) + 0.035 * Math.sin(i * 1.13))));
const NAMES = { 'orbite-g': 'RUELLE', metro: 'MÉTRO', tambour: 'HÔTEL', passe: 'PASSAGE', coffre: 'COFFRE', echelle: 'ÉCHELLE', bureau: 'BUREAU', temoin: 'TÉMOIN', 'orbite-d': 'RUELLE' };
function paint(d) {
  const { g } = d;
  g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 1.4);
  // ── La ville, au fond : des immeubles de guingois, trois fenêtres éclairées, une rouge.
  for (const [u0, u1, y0, top, lean, c] of [[-0.3, -0.19, 0.66, 1.02, 0.02, 'ombre'], [-0.185, -0.07, 0.66, 1.12, -0.012, 'gris'], [-0.065, 0.035, 0.66, 0.98, 0.014, 'ombre'], [0.04, 0.135, 0.66, 1.16, -0.015, 'gris'], [0.14, 0.3, 0.66, 1.05, 0.012, 'ombre']]) {
    const q = (s, t) => [X(u0 + (u1 - u0) * s + lean * t), y0 + (top - y0) * t]; shape(g, [q(0, 0), q(1, 0), q(1, 1), q(0, 0.94)], c);
    const n = Math.round((top - y0) / 0.052); for (let j = 0; j < n; j++) for (let i = 0; i < 3; i++) { const s = 0.14 + i * 0.27, t = (j + 0.22) / n, w = 0.16, h = 0.52 / n, k = (i * 5 + j * 7 + Math.round(u0 * 100)) % 9; shape(g, [q(s, t), q(s + w, t), q(s + w, t + h), q(s, t + h)], k === 0 ? 'rouge' : k % 4 === 1 ? 'creme' : 'nuit'); }
  }
  shape(g, [[-0.02, 0.58], [0.6, 0.6], [0.6, 0.69], [-0.02, 0.655]], 'nuit');
  // ── Les persiennes, au pied.
  for (let i = 0; i < 9; i++) shape(g, band(-0.02, 0.62, 0.275 - i * 0.043, 0.0185, 0.035), i % 4 === 2 ? 'gris' : 'ombre');
  // ── Le coup de feu, puis l'arme, de face.
  shape(g, flash(1.13), 'nuit'); shape(g, flash(1.07), 'rouge'); shape(g, flash(0.84, 0.05), 'creme');
  const drum = (r, bite) => { const l = []; for (let i = 0; i < 180; i++) { const a = (i / 180) * 2 * Math.PI, k = Math.abs(((a / (2 * Math.PI)) * 6) % 1 - 0), near = Math.min(Math.abs(k - 0), Math.abs(k - 1)); l.push(at(a, r - bite * Math.max(0, 1 - (near / 0.2) ** 2))); } return l; };
  shape(g, drum(0.1345, 0.018), 'nuit'); shape(g, drum(0.1285, 0.018), 'gris'); shape(g, drum(0.1225, 0.018), 'nuit'); shape(g, drum(0.119, 0.018), 'ombre');
  for (let i = 0; i < 6; i++) { const [x, y] = at(Math.PI / 2 - (i * Math.PI) / 3, 0.0815); disc(g, x, y, 0.0245, 'nuit'); disc(g, x, y, 0.0205, 'creme'); disc(g, x, y, 0.0165, 'nuit'); }
  for (const [r, c] of [[0.0545, 'nuit'], [0.0515, 'gris'], [0.0405, 'nuit'], [0.037, 'rouge'], [0.0305, 'nuit']]) disc(g, ...C, r, c);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * Math.PI, p = (r, t) => at(a + t, r); shape(g, [p(0.0305, -0.12), p(0.0265, 0), p(0.0305, 0.28)], 'gris'); } // les rayures du canon
  edges(d, { strip: 'rouge', dot: 'creme', marks: ['creme', 'rouge'] });
  shape(g, [[SAFE.x - 0.033, 0.64], [SAFE.x + 0.033, 0.64], [SAFE.x + 0.033, 0.81], [SAFE.x - 0.033, 0.81]], 'nuit'); shape(g, [[BUREAU.x - 0.033, 0.69], [BUREAU.x + 0.033, 0.69], [BUREAU.x + 0.033, BUREAU.back], [BUREAU.x - 0.033, BUREAU.back]], 'nuit');
  for (const [r, c] of [[DRUM.r + 0.012, 'nuit'], [DRUM.r + 0.0065, 'rouge'], [DRUM.r + 0.002, 'nuit']]) disc(g, DRUM.x, DRUM.y, r, c);
  for (const s of [-1, 1]) { const q = WAS.find((o) => o.name === (s < 0 ? 'sens-1' : 'sens-2')); d.path([[q.x + s * 0.0095, q.y + 0.006], [q.x + s * 0.0145, q.y], [q.x + s * 0.0095, q.y - 0.006]]).stroke('rouge', 0.003); }
  pits(d, [SAFE, BUREAU]); pads(d, BUMPERS, 'creme', 'ombre'); slots(d, 0.5335, 0.4625, 3, 0.0325, 0.0265);
  title(d, 'QUAI NUMÉRO', '13'); labels(d, WAS, NAMES);
}
export const art = () => pull({ inks: INKS, paint, seed: 1947 });
export const plastics = () => pull({ inks: INKS, height: 2048, paint: ({ g }) => { g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 1.4); for (let i = 0; i < 26; i++) shape(g, band(-0.02, 0.62, 0.36 + i * 0.033, 0.014, 0.05), i % 5 === 2 ? 'rouge' : 'gris'); } });
export const apronInk = () => apron(HEX, 'QUAI NUMÉRO 13', 'FILM NOIR · 1947', (g) => { for (let i = 0; i < 6; i++) shape(g, band(-0.02, 0.62, 0.082 - i * 0.033, 0.0145, 0.022), HEX[i % 3 === 1 ? 'gris' : 'ombre']); });
export const cardsInk = () => cards(HEX, [
  [['FORCEZ', 'LE', 'COFFRE'], (g, x, y) => { shape(g, [[x - 0.0115, y - 0.0115], [x + 0.0115, y - 0.0115], [x + 0.0115, y + 0.0115], [x - 0.0115, y + 0.0115]], HEX.creme); disc(g, x, y, 0.0074, HEX.rouge); disc(g, x, y, 0.0046, HEX.creme); shape(g, [[x - 0.0009, y], [x + 0.0009, y], [x + 0.0009, y + 0.0074], [x - 0.0009, y + 0.0074]], HEX.rouge); }],
  [['PRENEZ', 'UNE', 'AFFAIRE'], (g, x, y) => { g.beginPath(); g.ellipse(x, y - 0.0035, 0.0165, 0.0032, 0, 0, 7); g.fillStyle = HEX.creme; g.fill(); shape(g, [[x - 0.0088, y - 0.003], [x + 0.0088, y - 0.003], [x + 0.0072, y + 0.009], [x, y + 0.0068], [x - 0.0072, y + 0.009]], HEX.creme); shape(g, [[x - 0.0088, y - 0.0015], [x + 0.0088, y - 0.0015], [x + 0.0085, y + 0.0012], [x - 0.0085, y + 0.0012]], HEX.rouge); }],
]);
/** Bas de table : une paire de menottes sur chaque contre-pente. */
export function live(stage) {
  const run = before(stage), { steel } = stage;
  for (const m of both) {
    const A = [m(X(-0.1195)), 0.252], B = [m(X(-0.1355)), 0.3005], parts = [], n = 4, d = [B[0] - A[0], B[1] - A[1]], l = Math.hypot(...d), e = d.map((v) => v / l), r0 = 0.0138, r1 = 0.0108;
    for (const [[x, y], r] of [[A, r0], [B, r1]]) { parts.push(hoop(x, y, 0.0428, r, 0.0021, 'z', { n: 48 }), hoop(x, y, 0.0462, r, 0.0016, 'z', { n: 48, arc: Math.PI * 1.25 })); }
    for (const [[x, y], r, s] of [[A, r0, 1], [B, r1, -1]]) parts.push(tube([[x + s * e[0] * (r - 0.002), y + s * e[1] * (r - 0.002), 0.0445], [x + s * e[0] * (r + 0.0045), y + s * e[1] * (r + 0.0045), 0.0445]], 0.0042, { sides: 14 }));
    for (let i = 0; i < n; i++) { const t = r0 + 0.004 + ((l - r0 - r1 - 0.008) * (i + 0.5)) / n; parts.push(hoop(A[0] + e[0] * t, A[1] + e[1] * t, 0.0445, 0.0026, 0.0008, i % 2 ? 'z' : 'x', { n: 18 })); }
    stage.add(fuse(...parts), steel);
  }
  return run;
}
