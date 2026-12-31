// Illustration : le grand carrefour vu du ciel, la nuit, sous la pluie. Des parapluies qui se pressent, des passages
// cloutés, des taxis et leurs phares, et tous les néons de la rue couchés dans l'asphalte mouillé.
import { AXIS, W, X, mirror } from '../../kit/cabinet.js';
import { Draw, plasticsArt } from '../../view/draw.js';
import { BUMPERS, ETAL, GRILLE, MUR, TOUR } from './plan.js';
import { C, INSERTS, sign } from './look.js';

const INK = '#07060f', PAPER = '#eef2ff', MAG = '#ff2a9a', CYAN = '#18d8ff', AMB = '#ffa81c', VIO = '#8a4dff', GRN = '#2dff9a';
export const FONT = '"Avenir Next Condensed", "Futura", "DIN Condensed", sans-serif';
const TAU = Math.PI * 2;
const glyph = (d, seed, x, y, s, color, w = 0.0011, turn = 0) => { const c = Math.cos(turn), q = Math.sin(turn); for (const l of sign(seed)) d.path(l.map(([a, b]) => { const u = (a - 0.5) * s, v = (b - 0.5) * s; return [x + u * c - v * q, y + u * q + v * c]; })).stroke(color, w); };

export const plastics = () => plasticsArt({ colors: ['#0d0b1c', '#171334'], ink: INK, edge: '#7fe9ff', n: 1, motif: (d) => {
  for (let i = -4; i < 34; i++) { const y = i * 0.031; d.path([[-0.01, y], [W * 0.5, y + 0.05], [W + 0.01, y]]).stroke(i % 2 ? 'rgba(80,170,255,.75)' : 'rgba(255,60,190,.7)', 0.0016); }
  for (const [m, s] of [[(x) => x, 5], [mirror, 17]]) { const x = m(X(-0.125)); d.disc(x, 0.262, 0.0205).fill('#0b0918').stroke('#5fe4ff', 0.0018); glyph(d, s, x, 0.262, 0.02, '#ff5cc0', 0.0024); }
} });

/** Un parapluie vu du dessus : huit pans, la pluie qui ruisselle, un halo de lumière au bord. */
export function brolly(d, x, y, r, [a, b, c], turn = 0, n = 8) {
  const { g } = d;
  d.disc(x + r * 0.16, y - r * 0.2, r * 1.03).fill('rgba(2,2,8,.5)');
  const edge = (i) => { const t = turn + (i * TAU) / n; return [x + r * Math.cos(t), y + r * Math.sin(t)]; };
  for (let i = 0; i < n; i++) {
    const p = edge(i), q = edge(i + 1), t = turn + ((i + 0.5) * TAU) / n, m = [x + r * 0.9 * Math.cos(t), y + r * 0.9 * Math.sin(t)], f = 0.5 + 0.5 * Math.cos(t - 2.1);
    d.path([[x, y], p, [(p[0] + m[0]) / 2, (p[1] + m[1]) / 2], m, [(q[0] + m[0]) / 2, (q[1] + m[1]) / 2], q], true).fill(i % 2 ? a : b);
    d.path([[x, y], p, m, q], true).fill(`rgba(${f > 0.5 ? '255,255,255' : '4,2,20'},${Math.abs(f - 0.5) * 0.55})`);
    d.path([[x, y], p]).stroke('rgba(5,4,16,.75)', r * 0.022);
  }
  g.save(); g.globalCompositeOperation = 'screen';
  for (let i = 0; i < n * 5; i++) { const t = d.rnd() * TAU, u = (0.3 + 0.6 * d.rnd()) * r, l = r * (0.04 + 0.12 * d.rnd()); d.path([[x + u * Math.cos(t), y + u * Math.sin(t)], [x + (u + l) * Math.cos(t), y + (u + l) * Math.sin(t)]]).stroke('rgba(210,235,255,.32)', r * 0.012); }
  g.restore();
  const arcs = Array.from({ length: 22 }, (_, i) => { const t = 1.1 + i * 0.09; return [x + r * 0.985 * Math.cos(t), y + r * 0.985 * Math.sin(t)]; });
  d.path(arcs).stroke(c, r * 0.035);
  d.disc(x, y, r * 0.06).fill('#0a0916').stroke(c, r * 0.02);
}
/** La grande ombrelle du médaillon, sur sa grille. */
export function grand(d) {
  const [x, y] = C, R = GRILLE.r;
  d.disc(x, y, R).fill('#100c24');
  brolly(d, x, y, R - 0.0012, ['#e01378', '#ff4aa6', '#9df3ff'], Math.PI / 12, 12);
  for (const q of [0.78, 0.52]) d.disc(x, y, R * q).stroke('rgba(255,225,245,.5)', 0.0009);
  d.disc(x, y, 0.0165).fill('#0e0a20').stroke('#9df3ff', 0.0012);
  glyph(d, 8, x, y, 0.017, '#ffffff', 0.0019);
}
/** Taxi vu du dessus, ses phares devant lui. */
function cab(d, x, y, s, a) {
  const { g } = d; g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
  g.save(); g.globalCompositeOperation = 'screen';
  const beam = g.createLinearGradient(0, 0.9, 0, 3.6); beam.addColorStop(0, 'rgba(255,240,200,.75)'); beam.addColorStop(1, 'rgba(255,240,200,0)');
  for (const q of [-0.32, 0.32]) d.path([[q - 0.12, 0.95], [q + 0.12, 0.95], [q * 2 + 0.6, 3.6], [q * 2 - 0.6, 3.6]], true).fill(beam);
  g.restore();
  d.curve([[-0.5, -0.95], [0, -1.04], [0.5, -0.95], [0.56, 0], [0.5, 0.92], [0, 1.04], [-0.5, 0.92], [-0.56, 0]], true).fill('#ffb914').stroke('#2a1604', 0.05);
  d.path([[-0.4, 0.42], [0.4, 0.42], [0.32, 0.1], [-0.32, 0.1]], true).fill('#101426'); d.path([[-0.36, -0.68], [0.36, -0.68], [0.3, -0.46], [-0.3, -0.46]], true).fill('#101426');
  d.path([[-0.28, -0.4], [0.28, -0.4], [0.28, 0.04], [-0.28, 0.04]], true).fill('#ffd65a'); d.path([[-0.17, -0.25], [0.17, -0.25], [0.17, -0.11], [-0.17, -0.11]], true).fill('#fff6d8').stroke('#2a1604', 0.03);
  for (const q of [-0.36, 0.36]) { d.disc(q, 0.93, 0.09).fill('#fffbe8'); d.disc(q, -0.96, 0.08).fill('#ff2a1c'); }
  g.restore();
}

export function art() {
  const d = new Draw({ ink: INK, cream: PAPER, line: '#6d74b4', lane: '#100e22', seed: 2099, font: FONT }), { g } = d;
  d.sky([[0, '#191634'], [0.3, '#26224e'], [0.6, '#2c2860'], [0.85, '#241f4c'], [1, '#151230']]);
  // ── Asphalte : grain, joints de bitume.
  for (let i = 0; i < 9000; i++) d.disc(d.rnd() * W, d.rnd() * 1.225, 0.0006 + 0.0011 * d.rnd()).fill(d.rnd() > 0.5 ? `rgba(150,155,230,${0.05 + 0.1 * d.rnd()})` : 'rgba(2,2,10,.3)');
  // ── Néons couchés dans l'eau : longues traînées brisées par les gouttes.
  g.save(); g.globalCompositeOperation = 'screen';
  const smear = (x, y0, y1, w, [r, v, b], k) => { for (let y = y0; y < y1; y += 0.0032) { const t = (y - y0) / (y1 - y0), a = k * Math.sin(Math.PI * Math.min(1, t * 1.15 + 0.05)) * (0.45 + 0.55 * d.rnd()), q = w * (0.55 + 0.7 * d.rnd()), o = x + (d.rnd() - 0.5) * w * 0.35; const l = g.createLinearGradient(o - q, 0, o + q, 0); l.addColorStop(0, `rgba(${r},${v},${b},0)`); l.addColorStop(0.5, `rgba(${r},${v},${b},${a})`); l.addColorStop(1, `rgba(${r},${v},${b},0)`); g.fillStyle = l; g.fillRect(o - q, y, 2 * q, 0.0029); } };
  const P = [255, 30, 140], Q = [20, 190, 255], A = [255, 140, 20], Z = [120, 60, 255], N = [30, 255, 140];
  for (const [u, y0, y1, w, c, k] of [[-0.215, 0.34, 1.05, 0.03, P, 0.8], [-0.13, 0.5, 1.12, 0.036, Z, 0.75], [-0.055, 0.6, 1.1, 0.03, P, 0.62], [0.02, 0.56, 1.0, 0.034, Q, 0.62], [0.085, 0.58, 1.1, 0.034, N, 0.42], [0.15, 0.48, 1.12, 0.036, Q, 0.7], [0.215, 0.34, 1.02, 0.03, A, 0.62], [-0.16, 0.08, 0.4, 0.05, Q, 0.55], [-0.05, 0.05, 0.36, 0.045, P, 0.75], [0.06, 0.05, 0.36, 0.045, Z, 0.85], [0.165, 0.08, 0.4, 0.05, P, 0.55]]) smear(X(u), y0, y1, w, c, k);
  g.restore();
  // Reflets d'enseignes, têtes en bas, qui ondulent.
  g.save(); g.globalAlpha = 0.75;
  for (const [u, y, s, c, k] of [[-0.19, 0.93, 0.05, MAG, 2], [0.19, 0.96, 0.05, CYAN, 12], [0.0, 1.08, 0.055, AMB, 23], [-0.1, 0.84, 0.036, VIO, 31], [0.1, 0.9, 0.04, GRN, 40]]) for (let i = 0; i < 2; i++) { glyph(d, k + i, X(u), y - i * s * 1.25, s, c, 0.0042); glyph(d, k + i, X(u), y - i * s * 1.25, s, 'rgba(255,255,255,.75)', 0.0011); }
  g.restore();
  // ── Le carrefour : quatre passages en losange autour du médaillon.
  const zebra = (x, y, a, n, len, gap = 0.0135) => { g.save(); g.translate(x, y); g.rotate(a); for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * gap; d.path([[o - gap * 0.31, -len / 2], [o + gap * 0.31, -len / 2], [o + gap * 0.31, len / 2], [o - gap * 0.31, len / 2]], true).fill(`rgba(214,220,255,${0.5 + 0.12 * d.rnd()})`); for (let q = 0; q < 7; q++) d.disc(o + (d.rnd() - 0.5) * gap * 0.5, (d.rnd() - 0.5) * len, 0.0006 + 0.002 * d.rnd()).fill('rgba(24,20,54,.7)'); } g.restore(); };
  zebra(X(-0.168), 0.462, 0.7, 11, 0.056); zebra(X(0.168), 0.462, -0.7, 11, 0.056);
  zebra(X(0.075), 1.0, 0.35, 13, 0.07); zebra(X(-0.09), 1.03, -0.3, 11, 0.06); zebra(AXIS, 0.29, 0, 17, 0.04, 0.0125);
  // Marquage : flèches de voie qui montent vers les tirs.
  for (const [u, y] of [[-0.12, 0.5], [0.12, 0.5]]) d.path([[X(u), y - 0.02], [X(u * 0.95), y + 0.03]]).stroke('rgba(214,220,255,.2)', 0.0022);
  // ── La foule.
  const set = { p: ['#c40f68', '#ff3f9f', '#ffc3e2'], c: ['#0a7fa8', '#22cdf2', '#d3fbff'], a: ['#c46a08', '#ffae2a', '#fff0c4'], v: ['#4a22b0', '#8c5bff', '#e0d2ff'], k: ['#11122a', '#1e2044', '#8fb7ff'], w: ['#b9c6e6', '#eef4ff', '#ffffff'] };
  for (const [u, y, r, c, t] of [
    [-0.196, 0.505, 0.0205, 'c', 0.2], [-0.157, 0.476, 0.0235, 'k', 0.5], [-0.193, 0.448, 0.0215, 'a', 0.1], [-0.151, 0.428, 0.0175, 'w', 0.3], [-0.2, 0.402, 0.0165, 'v', 0.6], [-0.165, 0.39, 0.0185, 'p', 0.2],
    [0.199, 0.5, 0.0195, 'v', 0.4], [0.16, 0.482, 0.0215, 'a', 0.0], [0.192, 0.45, 0.0245, 'k', 0.2], [0.153, 0.43, 0.018, 'c', 0.5], [0.199, 0.402, 0.0165, 'w', 0.1], [0.166, 0.388, 0.0175, 'p', 0.4],
    [-0.068, 0.297, 0.0215, 'v', 0.2], [0.07, 0.294, 0.0225, 'c', 0.4], [-0.028, 0.281, 0.0165, 'w', 0.1], [0.03, 0.284, 0.018, 'p', 0.0], [-0.112, 0.35, 0.0165, 'a', 0.3], [0.113, 0.348, 0.0165, 'k', 0.3],
    [0.02, 0.99, 0.0235, 'p', 0.1], [0.062, 1.022, 0.0215, 'c', 0.3], [0.098, 0.985, 0.0245, 'a', 0.0], [0.055, 0.955, 0.019, 'w', 0.4], [0.115, 1.045, 0.02, 'v', 0.2], [0.012, 1.062, 0.022, 'k', 0.5], [0.066, 1.085, 0.0195, 'p', 0.3], [0.14, 0.935, 0.0185, 'k', 0.1], [0.028, 0.915, 0.016, 'v', 0.3],
    [-0.043, 0.213, 0.0185, 'c', 0.3], [0.0, 0.198, 0.0165, 'k', 0.0], [0.045, 0.214, 0.018, 'a', 0.5],
  ]) brolly(d, X(u), y, r, set[c], t);
  cab(d, X(-0.076), 0.512, 0.0165, 0.5); cab(d, X(0.08), 0.514, 0.0165, -0.42); cab(d, X(0.165), 0.995, 0.017, 2.6);
  // Pluie : traits et ronds dans l'eau.
  for (let i = 0; i < 260; i++) { const x = d.rnd() * W, y = 0.05 + d.rnd() * 1.1, r = 0.0015 + 0.0045 * d.rnd() ** 2; d.oval(x, y, r, r * 0.8).stroke(`rgba(190,225,255,${0.12 + 0.25 * d.rnd()})`, 0.0004); }
  for (let i = 0; i < 700; i++) { const x = d.rnd() * W, y = 0.1 + d.rnd() * 1.1, l = 0.006 + 0.016 * d.rnd(); d.path([[x, y], [x - l * 0.2, y - l]]).stroke(`rgba(200,225,255,${0.06 + 0.2 * d.rnd() ** 2})`, 0.0004); }

  // ── Médaillon.
  d.rings(...C, [[0.1005, INK], [0.0992, CYAN], [0.0976, '#0d0b1e']]);
  for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU; d.path([[C[0] + 0.0955 * Math.cos(a), C[1] + 0.0955 * Math.sin(a)], [C[0] + 0.0915 * Math.cos(a), C[1] + 0.0915 * Math.sin(a)]]).stroke(i % 8 ? 'rgba(125,140,220,.7)' : MAG, 0.0011); }
  for (let i = 0; i < 6; i++) { const a = Math.PI / 3 - (i * Math.PI) / 3, b = a - Math.PI / 6; d.rings(C[0] + 0.0815 * Math.cos(a), C[1] + 0.0815 * Math.sin(a), [[0.0125, INK], [0.0117, AMB], [0.0107, INK]]); glyph(d, 60 + i, C[0] + 0.0735 * Math.cos(b), C[1] + 0.0735 * Math.sin(b), 0.0145, '#6f7be0', 0.0014, b - Math.PI / 2); }
  d.disc(...C, GRILLE.r + 0.0035).fill(INK).stroke(CYAN, 0.0012);
  grand(d);

  d.bottom();
  g.fillStyle = '#0c0a1a'; g.fillRect(0.551, 0, 0.06, 0.92);
  for (let i = 0; i < 12; i++) d.path([[0.5585, 0.12 + i * 0.066], [0.5745, 0.132 + i * 0.066], [0.5905, 0.12 + i * 0.066]]).stroke(i % 2 ? CYAN : MAG, 0.0022);
  for (const m of [(x) => x, mirror]) { d.lane([[m(0.034), 0.66], [m(0.034), 0.93]], 0.034, '#0d0b1e'); d.chevrons(m(0.034), 0.68, 0.872, 5, '#a17bff'); }
  // Seuils : ascenseur, serveurs, étal.
  { const T = TOUR; d.path([[T.x - 0.031, 0.638], [T.x + 0.031, 0.638], [T.x + 0.031, T.back], [T.x - 0.031, T.back]], true).fill('#0c0b1c').stroke(CYAN, 0.0014); d.disc(T.x, T.y, 0.0235).fill('#12163a').stroke(CYAN, 0.0014); d.disc(T.x, T.y, 0.018).stroke('#3d62b8', 0.0009); for (const s of [-1, 1]) d.path([[T.x + s * 0.024, 0.65], [T.x + s * 0.024, 0.745]]).stroke('#28e0ff', 0.0011); }
  { const M = MUR; d.path([[M.x0 - 0.001, 0.692], [M.x1 + 0.001, 0.692], [M.x1 + 0.001, 0.84], [M.x0 - 0.001, 0.86]], true).fill('#04130f').stroke(GRN, 0.0012); for (let i = 0; i < 26; i++) { const x = M.x0 + 0.003 + i * 0.0035; for (let y = 0.75; y < 0.838; y += 0.0052) if (d.rnd() > 0.35) d.path([[x, y], [x + 0.0017 * d.rnd() + 0.0006, y + 0.0026 * d.rnd()]]).stroke(`rgba(45,255,154,${0.25 + 0.6 * d.rnd()})`, 0.0008); } }
  { const E = ETAL; d.path([[E.x - 0.031, 0.695], [E.x + 0.031, 0.695], [E.x + 0.031, E.back], [E.x - 0.031, E.back]], true).fill('#3a1220').stroke(AMB, 0.0012); d.rings(E.x, E.y, [[0.029, '#f3e6d0'], [0.0272, '#c4182c'], [0.0252, '#f3e6d0'], [0.0238, '#8a4a16']]); d.hole(E.x, E.y, E.r, '#3a1c0c'); }
  for (const [i, [x, y]] of BUMPERS.entries()) { d.glow(x, y, 0.07, ['rgba(255,50,150,.7)', 'rgba(255,150,40,.7)', 'rgba(40,200,255,.7)'][i], 'rgba(0,0,0,0)'); d.bumper([x, y], 0.0235, '#120f26'); }
  d.banner('PLUIE DE NÉONS', 0.243, 0.088, 0.0112, 1.6, { fill: '#0b0918', edge: MAG, size: 0.0118, spacing: 0.0016 });
  d.inserts(INSERTS, {
    'fleche-orbite-g': ['PÉRIPH’'], 'fleche-hologramme': ['HOLO'], 'fleche-etal': ['ÉTAL'], 'fleche-passerelle': ['PASSERELLE'], 'fleche-ascenseur': ['TOUR'], 'fleche-noyau': ['NOYAU'], 'fleche-express': ['EXPRESS'], 'fleche-orbite-d': ['PÉRIPH’'],
    cap: ['CONTRAT'], extra: ['BILLE EN PLUS'], relance: ['RELANCE', 0, -0.018, 0.0052], fil: ['BORNE', 0, -0.0135], taxi: ['TAXI', 0.0165, 0, 0.0058], double: ['TOUT ×2', 0, -0.0145, 0.0052],
    'etage-1': ['1', 0.0125, 0, 0.0085], 'etage-2': ['2', 0.0125, 0, 0.0085], 'etage-3': ['3', 0.0125, 0, 0.0085],
  });
  return d.grain(12000).canvas;
}
