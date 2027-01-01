// Identité : Le Tombeau scellé (`?table=pharaon&libre`). Une seule idée : le scarabée pousse le soleil. Son corps est entre les batteurs, ses
// ailes montent jusqu'aux tirs, et la fenêtre est le soleil qu'il tient.
import { AXIS, X, mirror } from '../../kit/cabinet.js';
import { apron, bulbs, cards, disc, edges, house, labels, pads, pits, shape, taper, title } from '../../view/maison.js';
import { pull } from '../../view/serigraphie.js';
import { V, ball3, fuse, plate, tube } from '../../view/geo.js';
import { smooth } from '../vague/estampe.js';
import { ccw } from '../../view/parts.js';
import { JARS, PIT, SLAB, SLABS, TOMB, inTomb } from './plan.js';
import { C, INSERTS as WAS } from './look.js';
import { live as before } from './live.js';

export { hush, nest } from '../../view/maison.js';
export const FLIPPER = { cap: '#e8ab2c', band: '#f4e7c6', hub: 'brass', spinner: '#c2351c' };
export const plates = { gold: '#e8ab2c', won: ['#c2351c', '#54120a'], empty: ['#1a5f86', '#082536'], ...house };
export const INSERTS = bulbs(WAS, /exterieur|sarcophage|sceau|extra|dalle|sistre/);
const INKS = {
  creme: { hex: '#f4e7c6', lays: 0.97, off: [0.35, -0.2] }, or: { hex: '#e8a828', lays: 0.96, off: [-0.4, 0.15] }, ciel: { hex: '#14658c', lays: 0.95, off: [0.3, 0.35] },
  rouge: { hex: '#c2351c', lays: 0.96, off: [-0.3, -0.35] }, nuit: { hex: '#141a2e', lays: 0.97 },
};
export const rails = { wire: 'ciel', trim: 'or' }; // fils laqués et cadre teinté
export const HEX = Object.fromEntries(Object.entries(INKS).map(([k, { hex }]) => [k, hex])), both = [(x) => x, mirror];
/** Une penne : de `r0` à `r1` depuis l'épaule `S`, arrondie au bout. */
const penna = (S, m, a, r0, r1, w0, w1, e = 0) => { const P = (r, k) => [m(AXIS + S[0] + r * Math.cos(a) - k * Math.sin(a)), S[1] + r * Math.sin(a) + k * Math.cos(a)], l = [P(r0, w0 + e)]; for (let i = 0; i <= 10; i++) { const t = Math.PI / 2 - (i / 10) * Math.PI; l.push(P(r1 - w1 + (w1 + e) * Math.cos(t), (w1 + e) * Math.sin(t))); } l.push(P(r0, -w0 - e)); return l; };
const star = (g, x, y, r, c) => shape(g, Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 + Math.PI / 2, q = i % 2 ? r * 0.38 : r; return [x + q * Math.cos(a), y + q * Math.sin(a)]; }), c);
const NAMES = { 'orbite-g': 'TOUR', sceau: 'SCEAU', sarcophage: 'CERCUEIL', escalier: 'ESCALIER', barque: 'BARQUE', puits: 'PUITS', 'orbite-d': 'TOUR', miroir: ['MIROIRS', -0.001, -0.02] };
function paint(d) {
  const { g } = d;
  // ── La nuit sur la Vallée : trois pyramides, des étoiles à cinq branches.
  g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 1.4); for (let j = 0; j < 11; j++) for (let i = 0; i < 11; i++) star(g, 0.02 + i * 0.056 + (j % 2) * 0.028, 0.79 + j * 0.042, 0.0098, (i + j) % 3 ? 'creme' : 'or');
  for (const [x, y, w, h] of [[0.11, 0.655, 0.2, 0.3], [0.44, 0.655, 0.21, 0.33], [0.285, 0.655, 0.15, 0.23]]) { shape(g, [[x - w - 0.005, y], [x, y + h + 0.0075], [x + w + 0.005, y]], 'nuit'); shape(g, [[x - w, y], [x, y + h], [x + w, y]], 'or'); shape(g, [[x + w * 0.2, y], [x, y + h], [x + w, y]], 'rouge'); for (let k = 1; k < 6; k++) { const t = k / 6, u = w * (1 - t); d.path([[x - u, y + h * t], [x + w * 0.2 * (1 - t), y + h * t]]).stroke('bois', 0.0022); } }
  // ── Le sable, tout en bas : du bois nu. La frise qui le borde.
  g.fillStyle = 'bois'; g.fillRect(-0.02, -0.06, 0.7, 0.695); g.fillStyle = 'nuit'; g.fillRect(-0.02, 0.598, 0.7, 0.052); g.fillStyle = 'creme'; g.fillRect(-0.02, 0.602, 0.7, 0.003); g.fillRect(-0.02, 0.643, 0.7, 0.003); for (let i = 0; i < 19; i++) { const x = 0.008 + i * 0.031; shape(g, [[x - 0.0105, 0.6105], [x + 0.0105, 0.6105], [x + 0.0105, 0.6375], [x - 0.0105, 0.6375]], ['rouge', 'or', 'ciel', 'or'][i % 4]); }
  for (let j = 0; j < 4; j++) for (const m of both) { const y = 0.222 - j * 0.052; shape(g, taper(smooth([[m(0.03), y - 0.03], [m(0.1), y - 0.012], [m(0.165), y - 0.03], [m(0.235), y - 0.018]], 24), 0.0068, 0.001), 'or'); }
  // ── Les pattes, puis le corps.
  const leg = (pts, w) => { for (const m of both) { const q = pts.map(([u, y]) => [m(AXIS + u), y]); for (let i = 0; i < q.length - 1; i++) shape(g, taper([q[i], q[i + 1]], w * (1 - i * 0.25), w * (0.72 - i * 0.25)), 'nuit'); q.slice(1, -1).forEach((p, i) => { disc(g, ...p, w * (0.44 - i * 0.1), 'nuit'); disc(g, ...p, w * 0.17, 'or'); }); } };
  leg([[0.09, 0.19], [0.158, 0.196], [0.196, 0.142], [0.19, 0.1]], 0.024); leg([[0.095, 0.12], [0.15, 0.118], [0.166, 0.062], [0.15, 0.02]], 0.024);
  const oval = (e, c) => { const l = smooth([[0, 0.252], [0.07, 0.24], [0.108, 0.19], [0.113, 0.135], [0.088, 0.075], [0.042, 0.045], [0, 0.038]], 50).map(([u, y]) => [u * (1 + e * 8), 0.145 + (y - 0.145) * (1 + e * 8)]); shape(g, [...l.map(([u, y]) => [AXIS + u, y]), ...l.slice().reverse().map(([u, y]) => [AXIS - u, y])], c); };
  oval(0.0055, 'nuit'); oval(0, 'or'); oval(-0.006, 'nuit'); oval(-0.0085, 'ciel');
  shape(g, taper([[AXIS, 0.25], [AXIS, 0.06], [AXIS, 0.036]], 0.0045, 0.0045), 'nuit'); shape(g, [[AXIS - 0.013, 0.036], [AXIS, 0.088], [AXIS + 0.013, 0.036]], 'nuit'); // les élytres s'écartent
  for (const m of both) shape(g, taper(smooth([[m(AXIS + 0.083), 0.195], [m(AXIS + 0.09), 0.14], [m(AXIS + 0.068), 0.088], [m(AXIS + 0.04), 0.067]], 26), 0.0095, 0.001), 'creme'); // leur reflet
  // ── Les ailes : trois rangs de pennes.
  for (const m of both) {
    const S = [0.03, 0.262], N = 15; for (const e of [0.0032, 0]) for (let i = 0; i < N; i++) { const t = i / (N - 1), a = 0.2 + t * 1.18, r = 0.235 + 0.118 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.5); if (e) { shape(g, penna(S, m, a, 0.06, r, 0.003, 0.0155, e), 'nuit'); continue; } shape(g, penna(S, m, a, 0.06, r, 0.003, 0.0145), i % 2 ? 'ciel' : 'creme'); shape(g, penna(S, m, a, r - 0.033, r - 0.005, 0.0085, 0.0095), i % 2 ? 'or' : 'rouge'); }
    for (const e of [0.0032, 0]) for (let i = 0; i < 12; i++) { const a = 0.18 + (i / 11) * 1.22, r = 0.185 + 0.06 * Math.sin((i / 11) * 1.5); shape(g, penna(S, m, a, 0.05, r, 0.003, 0.0135, e), e ? 'nuit' : i % 2 ? 'or' : 'rouge'); }
  }
  // ── Le soleil.
  disc(g, ...C, 0.1255, 'nuit'); disc(g, ...C, 0.1215, 'or'); disc(g, ...C, 0.1175, 'nuit'); for (let i = 0; i < 48; i++) { const a = (i / 48) * 2 * Math.PI, x = C[0] + 0.1065 * Math.cos(a), y = C[1] + 0.1065 * Math.sin(a); if (!WAS.some((q) => Math.hypot(q.x - x, q.y - y) < q.r + 0.006)) disc(g, x, y, 0.0021, 'creme'); }
  disc(g, ...C, 0.0985, 'or'); disc(g, ...C, 0.0955, 'rouge'); for (let i = 0; i < 24; i++) { const a = ((i + 0.5) / 24) * 2 * Math.PI, p = (r, t) => [C[0] + r * Math.cos(a + t), C[1] + r * Math.sin(a + t)]; shape(g, [p(0.056, 0.08), p(0.094, 0), p(0.056, -0.08)], i % 2 ? 'or' : 'nuit'); }
  disc(g, ...C, 0.058, 'nuit'); disc(g, ...C, 0.0545, 'or'); disc(g, ...C, 0.0505, 'rouge');
  // L'œil, dans le soleil.
  { const [x, y] = [C[0], C[1] + 0.006], p = (l) => l.map(([u, v]) => [x + u, y + v]); shape(g, [...p(smooth([[-0.036, 0.002], [-0.016, 0.0185], [0.014, 0.0185], [0.0395, 0.0015]], 24)), ...p(smooth([[0.0395, 0.0015], [0.014, -0.0125], [-0.016, -0.0125], [-0.036, 0.002]], 24))], 'nuit'); shape(g, [...p(smooth([[-0.026, 0.0022], [-0.012, 0.0125], [0.011, 0.0125], [0.0285, 0.0016]], 24)), ...p(smooth([[0.0285, 0.0016], [0.011, -0.0072], [-0.012, -0.0072], [-0.026, 0.0022]], 24))], 'creme'); disc(g, x, y + 0.0028, 0.0092, 'nuit'); disc(g, x, y + 0.0028, 0.0035, 'or'); shape(g, taper(p(smooth([[-0.036, 0.0145], [-0.012, 0.0285], [0.014, 0.0285], [0.0385, 0.016]], 24)), 0.0052, 0.0028), 'nuit'); shape(g, taper(p([[-0.006, -0.009], [-0.008, -0.034]]), 0.0062, 0.0026), 'nuit'); const l = p(smooth([[0.006, -0.0105], [0.0165, -0.025], [0.0315, -0.0285], [0.034, -0.0185], [0.0265, -0.017]], 30)); shape(g, taper(l, 0.0052, 0.003), 'nuit'); }
  // ── Le terrain.
  edges(d, { strip: 'rouge', dot: 'or', orbits: [false, false] });
  for (const m of both) { shape(g, [[m(0.017), 0.655], [m(0.051), 0.655], [m(0.051), 0.935], [m(0.017), 0.935]], 'nuit'); for (let i = m === mirror ? 0 : 3; i < 6; i++) { const y = 0.69 + i * 0.038; d.path([[m(0.034) - 0.011, y], [m(0.034), y + 0.011], [m(0.034) + 0.011, y]]).stroke(i % 2 ? 'rouge' : 'or', 0.0055); } }
  { const q = (e) => [[-TOMB.half - e, -e], [TOMB.half + e, -e], [TOMB.half + e, TOMB.deep + e], [-TOMB.half - e, TOMB.deep + e]].map(([u, v]) => inTomb(u, v)); shape(g, q(0.008), 'nuit'); } shape(g, [[X(-0.2), 0.655], [X(-0.166), 0.655], [X(-0.166), 0.71], [X(-0.2), 0.71]], 'nuit'); shape(g, [[PIT.x - 0.0285, 0.66], [PIT.x + 0.0285, 0.66], [PIT.x + 0.0285, 0.765], [PIT.x - 0.0285, 0.765]], 'nuit');
  for (const [x, y] of SLABS) { disc(g, x, y, SLAB + 0.009, 'nuit'); disc(g, x, y, SLAB + 0.005, 'creme'); disc(g, x, y, SLAB + 0.002, 'nuit'); }
  pits(d, [PIT]); pads(d, JARS, 'creme', 'ciel');
  title(d, 'LE TOMBEAU', 'SCELLÉ'); labels(d, WAS, NAMES);
  const M = ['COULOIR', 'HORUS', 'MIDI', 'PESÉE', 'PORTES', 'NUIT']; for (let i = 0; i < 6; i++) { const q = WAS.find((z) => z.name === `mission-${i + 1}`), a = Math.atan2(q.y - C[1], q.x - C[0]); disc(g, q.x, q.y, q.r + 0.0052, 'nuit'); disc(g, q.x, q.y, q.r + 0.0012, 'creme'); d.say(M[i], C[0] + 0.0912 * Math.cos(a), C[1] + 0.0912 * Math.sin(a), 0.0038, 'creme', { turn: a + (Math.sin(a) < -0.1 ? 1 : -1) * Math.PI / 2, weight: 0.24 }); }
}
export const art = () => pull({ inks: INKS, paint, seed: 1922 });
export const plastics = () => pull({ inks: INKS, height: 2048, paint: ({ g }) => { g.fillStyle = 'nuit'; g.fillRect(-0.02, -0.06, 0.7, 1.4); for (let j = 44; j >= 0; j--) for (let i = -1; i < 20; i++) { const x = (i + (j % 2) / 2) * 0.031, y = 0.35 + j * 0.0205; disc(g, x, y, 0.0155, 'nuit'); disc(g, x, y, 0.0135, ['ciel', 'or', 'ciel', 'rouge'][j % 4]); disc(g, x, y - 0.003, 0.0055, 'creme'); } } });
export const apronInk = () => apron(HEX, 'LE TOMBEAU SCELLÉ', 'VALLÉE DES ROIS · 1922', (g) => { g.fillStyle = HEX.nuit; g.fillRect(-0.02, -0.06, 0.7, 0.2); for (let j = 5; j >= 0; j--) for (let i = -1; i < 14; i++) { const x = AXIS + (i - 6 + (j % 2) / 2) * 0.046, y = -0.045 + j * 0.0285; for (const [r, c] of [[0.0235, 'nuit'], [0.0208, ['or', 'ciel', 'rouge'][j % 3]], [0.0115, 'nuit'], [0.0088, 'creme']]) disc(g, x, y, r, HEX[c]); } });
export const cardsInk = () => cards(HEX, [
  [['OUVREZ', 'LE', 'CERCUEIL'], (g, x, y) => { shape(g, [[x - 0.0042, y + 0.0145], [x + 0.0042, y + 0.0145], [x + 0.0082, y + 0.0055], [x + 0.0048, y - 0.0145], [x - 0.0048, y - 0.0145], [x - 0.0082, y + 0.0055]], HEX.creme); disc(g, x, y + 0.0085, 0.0031, HEX.rouge); for (let i = 0; i < 3; i++) { g.fillStyle = HEX.rouge; g.fillRect(x - 0.0042 + i * 0.0004, y + 0.0005 - i * 0.0042, 0.0084 - i * 0.0008, 0.0015); } }],
  [['PESEZ', 'VOTRE', 'ÂME'], (g, x, y) => { g.fillStyle = HEX.creme; g.fillRect(x - 0.001, y - 0.0115, 0.002, 0.0235); g.fillRect(x - 0.0058, y - 0.0135, 0.0116, 0.0024); g.fillRect(x - 0.013, y + 0.0083, 0.026, 0.0018); for (const s of [-1, 1]) { shape(g, [[x + s * 0.0115 - 0.0052, y - 0.0012], [x + s * 0.0115 + 0.0052, y - 0.0012], [x + s * 0.0115 + 0.003, y - 0.0046], [x + s * 0.0115 - 0.003, y - 0.0046]], HEX.creme); g.lineWidth = 0.0009; g.strokeStyle = HEX.creme; g.beginPath(); g.moveTo(x + s * 0.0115 - 0.0048, y - 0.001); g.lineTo(x + s * 0.0115, y + 0.009); g.lineTo(x + s * 0.0115 + 0.0048, y - 0.001); g.stroke(); } disc(g, x, y + 0.0125, 0.0022, HEX.creme); }],
]);
/** Bas de table : une croix ansée d'or, incrustée, sur chaque contre-pente. */
export function live(stage) {
  const run = before(stage), or = stage.mat('#e8a828', { rough: 0.2 }), lapis = stage.mat('#14658c', { rough: 0.15 }), red = stage.mat('#c2351c', { rough: 0.15 });
  for (const m of both) {
    const s = m === mirror ? -1 : 1, g = stage.group(V(m(X(-0.1275)), 0.2695, 0.0418)); g.rotation.y = s * 0.36;
    const arm = (k, z, h) => fuse(...[[[-0.0026 + k, 0.001], [0.0026 - k, 0.001], [0.0046 - k, -0.0265 + k], [-0.0046 + k, -0.0265 + k]], [[0.001, -0.0026 + k], [0.0128 - k, -0.0044 + k], [0.0128 - k, 0.0044 - k], [0.001, 0.0026 - k]], [[-0.0128 + k, -0.0044 + k], [-0.001, -0.0026 + k], [-0.001, 0.0026 - k], [-0.0128 + k, 0.0044 - k]]].map((l) => plate(ccw(l.map(([u, v]) => [AXIS + u, v])), z, h, { bevel: 0.0004 })));
    stage.add(arm(0, 0, 0.0038), or, g); stage.add(arm(0.0013, 0.0038, 0.0006), lapis, g);
    const loop = Array.from({ length: 40 }, (_, i) => { const t = (i / 40) * 2 * Math.PI, w = 0.0082 * Math.sin(t) * (0.72 + 0.28 * -Math.cos(t)); return [AXIS + w, 0.0145 - 0.0128 * Math.cos(t), 0.0022]; }); stage.add(tube(loop, 0.0022, { closed: true, sides: 14 }), or, g); stage.add(ball3(AXIS, 0, 0.0044, 0.0034, { sz: 0.6, n: 22 }), red, g);
  }
  return run;
}
