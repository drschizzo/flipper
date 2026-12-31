// Illustration : gravure sur bois rehaussée d'aquarelle. L'échiquier de la campagne se tord et descend dans la montre. Tout est tracé ici.
import { AXIS, H, W, X, mirror } from '../../kit/cabinet.js';
import { Draw, plasticsArt } from '../../view/draw.js';
import { BURROW, CAPTIVE, CARDS, DIAL, RAMPS, TEA } from './plan.js';
import { INSERTS } from './look.js';

export const FONT = 'Baskerville, "Hoefler Text", Georgia, serif';
const INK = '#231a14', CREAM = '#f5ead0', RED = '#a8242e', GOLD = '#c8923a', BLUE = '#3b617e', GREEN = '#4f7038';
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), soft = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => `rgb(${rgb(a).map((v, i) => Math.round(lerp(v, rgb(b)[i], t))).join()})`;

/** Enseigne de carte en (0, 0), hauteur h. */
function pip(d, suit, x, y, h, color = suit === 'coeur' || suit === 'carreau' ? RED : INK, up = 1) {
  const { g } = d, k = h / 2;
  g.save(); g.translate(x, y); g.scale(k, k * up); g.beginPath();
  if (suit === 'carreau') { g.moveTo(0, 1); g.quadraticCurveTo(0.3, 0.4, 0.72, 0); g.quadraticCurveTo(0.3, -0.4, 0, -1); g.quadraticCurveTo(-0.3, -0.4, -0.72, 0); g.quadraticCurveTo(-0.3, 0.4, 0, 1); }
  if (suit === 'coeur') { g.moveTo(0, -1); g.bezierCurveTo(-0.35, -0.45, -0.95, -0.1, -0.95, 0.42); g.bezierCurveTo(-0.95, 1.05, -0.15, 1.05, 0, 0.45); g.bezierCurveTo(0.15, 1.05, 0.95, 1.05, 0.95, 0.42); g.bezierCurveTo(0.95, -0.1, 0.35, -0.45, 0, -1); }
  if (suit === 'pique') { g.moveTo(0, 1); g.bezierCurveTo(0.3, 0.5, 0.92, 0.2, 0.92, -0.25); g.bezierCurveTo(0.92, -0.75, 0.25, -0.75, 0.1, -0.35); g.lineTo(0.3, -1); g.lineTo(-0.3, -1); g.lineTo(-0.1, -0.35); g.bezierCurveTo(-0.25, -0.75, -0.92, -0.75, -0.92, -0.25); g.bezierCurveTo(-0.92, 0.2, -0.3, 0.5, 0, 1); }
  if (suit === 'trefle') { for (const [a, b] of [[0, 0.52], [-0.5, -0.18], [0.5, -0.18]]) { g.moveTo(a + 0.44, b); g.arc(a, b, 0.44, 0, 7); } g.moveTo(0.1, -0.1); g.lineTo(0.3, -1); g.lineTo(-0.3, -1); g.lineTo(-0.1, -0.1); }
  g.fillStyle = color; g.fill(); g.restore();
}
const SPOTS = { A: [[0, 0]], 2: [[0, 0.5], [0, -0.5]], 3: [[0, 0.55], [0, 0], [0, -0.55]], 5: [[-0.42, 0.55], [0.42, 0.55], [0, 0], [-0.42, -0.55], [0.42, -0.55]], 7: [[-0.42, 0.58], [0.42, 0.58], [-0.42, 0], [0.42, 0], [0, 0.29], [-0.42, -0.58], [0.42, -0.58]] };
/** Une carte qui vole : `lean` l'écrase, comme vue de biais. */
export function card(d, x, y, w, turn, suit, rank, lean = 1) {
  const { g } = d, h = w * 1.45, a = w / 2, b = h / 2;
  g.save(); g.translate(x, y); g.rotate(turn);
  g.save(); g.translate(0.003, -0.0045); g.scale(lean, 1); g.beginPath(); g.roundRect(-a, -b, w, h, w * 0.1); g.fillStyle = 'rgba(30,18,10,.38)'; g.fill(); g.restore();
  g.scale(lean, 1); g.beginPath(); g.roundRect(-a, -b, w, h, w * 0.1); g.fillStyle = '#fbf4e2'; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.0011; g.stroke();
  g.beginPath(); g.roundRect(-a, -b, w, h, w * 0.1); g.clip();
  for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo(-a, -b + i * h * 0.024); g.lineTo(a * (0.7 - i * 0.09), -b); g.lineWidth = 0.00035; g.strokeStyle = 'rgba(35,26,20,.5)'; g.stroke(); }
  for (const [u, v] of SPOTS[rank]) pip(d, suit, u * a * 0.95, v * b * 0.98, rank === 'A' ? w * 0.62 : w * 0.3, undefined, v < 0 ? -1 : 1);
  g.fillStyle = suit === 'coeur' || suit === 'carreau' ? RED : INK;
  for (const s of [1, -1]) { g.save(); g.scale(s, s); g.translate(-a * 0.76, b * 0.8); g.scale(w / 420, -w / 420); g.font = `bold 78px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(rank, 0, 0); g.restore(); }
  g.restore();
}

/** Le cadran de la montre du Lapin ; le même sur la trappe. */
export function dial(d) {
  const { x, y, r } = DIAL, { g } = d;
  d.disc(x, y, r + 0.002).fill('#f7efd9');
  d.glow(x - 0.012, y + 0.014, r * 1.2, 'rgba(255,255,255,.55)', 'rgba(214,190,140,.32)');
  for (const [q, w] of [[r - 0.0012, 0.0008], [r - 0.0045, 0.0005], [r - 0.017, 0.0004]]) d.disc(x, y, q).stroke(INK, w);
  for (let i = 0; i < 60; i++) { const a = (i * Math.PI) / 30, c = Math.cos(a), s = Math.sin(a), q = i % 5 ? r - 0.0033 : r - 0.0014; d.path([[x + (r - 0.0045) * c, y + (r - 0.0045) * s], [x + q * c, y + q * s]]).stroke(INK, i % 5 ? 0.0005 : 0.0013); }
  ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((s, i) => { const a = Math.PI / 2 - (i * Math.PI) / 6; d.text(s, x + (r - 0.0108) * Math.cos(a), y + (r - 0.0108) * Math.sin(a), 0.0074, i === 6 ? RED : INK, { turn: a - Math.PI / 2, edge: 0, font: FONT }); });
  // Au centre, une rosace guillochée.
  for (let i = 0; i < 24; i++) { const a = (i * Math.PI) / 12; g.beginPath(); g.ellipse(x + 0.012 * Math.cos(a), y + 0.012 * Math.sin(a), 0.017, 0.0068, a, 0, 7); g.strokeStyle = i % 2 ? 'rgba(168,36,46,.55)' : 'rgba(59,97,126,.6)'; g.lineWidth = 0.00045; g.stroke(); }
  d.text('EN RETARD', x, y - 0.0205, 0.0036, INK, { edge: 0, spacing: 0.0005, font: FONT });
}

export const plastics = () => plasticsArt({
  colors: ['#24475f', '#f2e6c8'], ink: INK, edge: '#f2e6c8', n: 22,
  motif: (d) => { for (const m of [(x) => x, mirror]) { const x = m(X(-0.125)); d.disc(x, 0.262, 0.0215).fill('#f7eed6').stroke(INK, 0.001); pip(d, 'coeur', x, 0.2612, 0.026); } },
});

export function art() {
  const d = new Draw({ ink: INK, cream: CREAM, line: GOLD, lane: '#35502f', seed: 11, font: FONT }), { g } = d, C = [DIAL.x, DIAL.y];
  d.sky([[0, '#e7d6ab'], [0.35, '#d9cf9a'], [0.5, '#a9b96f'], [0.68, '#c3cb86'], [0.8, '#efd79a'], [1, '#f2bf72']]);
  // ── L'échiquier tordu : cases en spirale autour de la montre ; en bas le carrelage du vestibule, en haut les prés.
  const N = 22, K = 1.31, R0 = 0.092, TWIST = 0.62, R1 = 1.05;
  const swirl = (r) => TWIST * Math.log(r / R0) + 0.1;
  const cell = (x, y) => { const r = Math.hypot(x - C[0], y - C[1]), a = Math.atan2(y - C[1], x - C[0]) - swirl(r), u = ((a / (2 * Math.PI)) * N + 4 * N) % N, v = Math.log(r / R0) / Math.log(K); return { r, u, v, dark: (Math.floor(u) + Math.floor(v)) % 2 === 0 }; };
  for (let j = 0; R0 * K ** j < R1; j++) for (let i = 0; i < N; i++) {
    const p = [], n = 7, at = (q, s) => { const r = R0 * K ** (j + q), a = ((i + s) / N) * 2 * Math.PI + swirl(r); return [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)]; };
    for (let k = 0; k <= n; k++) p.push(at(0, k / n)); for (let k = 1; k <= n; k++) p.push(at(k / n, 1)); for (let k = 1; k <= n; k++) p.push(at(1, 1 - k / n)); for (let k = 1; k < n; k++) p.push(at(1 - k / n, 0));
    const [cx, cy] = at(0.5, 0.5), t = soft(0.4, 0.6, cy), dark = (i + j) % 2 === 0, far = soft(0.75, 1.15, cy), wob = 0.12 * (d.rnd() - 0.5);
    const low = dark ? mix('#46697f', '#6d8c97', clamp(0.5 + wob * 4)) : mix('#e6d6ad', '#d9c392', clamp(0.5 + wob * 4)), top = dark ? mix('#48692f', '#5c7c38', clamp(0.5 + wob * 4)) : mix('#a9b667', '#bdbd74', clamp(0.5 + wob * 4));
    const c = [low, top].map((s) => s.match(/\d+/g).map(Number)), k = c[0].map((v, q) => lerp(lerp(v, c[1][q], t), [214, 168, 92][q], far * (dark ? 0.45 : 0.6)));
    d.path(p, true).fill(`rgb(${k.map(Math.round).join()})`);
  }
  // ── La taille du graveur : des traits qui suivent le tourbillon, gras dans l'ombre, fins dans la lumière.
  const bins = Array.from({ length: 6 }, () => new Path2D()), widths = [0.00028, 0.00045, 0.00065, 0.00088, 0.0011, 0.0013];
  for (let r = R0 + 0.002; r < R1; r += 0.0024 + 0.0014 * (r / 0.5)) {
    const n = Math.max(120, Math.round((2 * Math.PI * r) / 0.0042));
    let last = null;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * 2 * Math.PI, wave = 1 + 0.0035 * Math.sin(a * 37 + r * 90), x = C[0] + r * wave * Math.cos(a), y = C[1] + r * wave * Math.sin(a);
      if (x < -0.01 || x > W + 0.01 || y < -0.01 || y > H) { last = null; continue; }
      const q = cell(x, y), f = q.u % 1, h = ((q.v % 1) + 1) % 1, fold = 0.5 + 0.5 * Math.sin(x * 21 + 3 * Math.sin(y * 9)), depth = soft(0.24, 0.09, q.r);
      let tone = (q.dark ? 0.36 : 0.05) + 0.34 * soft(0.45, 1, q.dark ? f : 1 - h) * (q.dark ? 1 : 0.45) + 0.12 * fold + 0.75 * depth - 0.25 * soft(0.8, 1.1, y);
      tone = clamp(tone);
      const b = Math.floor(tone * 6.5) - 1;
      if (last && b >= 0) { const path = bins[Math.min(5, b)]; path.moveTo(...last); path.lineTo(x, y); }
      last = [x, y];
    }
  }
  g.lineCap = 'round'; g.strokeStyle = 'rgba(35,26,20,.62)';
  bins.forEach((p, i) => { g.lineWidth = widths[i]; g.stroke(p); });
  // Haies entre les cases d'en haut, et bosquets.
  for (let i = 0; i < 90; i++) {
    const x = 0.02 + 0.53 * d.rnd(), y = 0.64 + 0.5 * d.rnd(), q = cell(x, y), r = 0.004 + 0.0035 * d.rnd();
    if (Math.abs((q.v % 1) - 0.5) < 0.38 && Math.abs((q.u % 1) - 0.5) < 0.36) continue;
    d.oval(x + r * 0.5, y - r * 0.7, r * 1.3, r * 0.5).fill('rgba(35,26,20,.35)'); d.disc(x, y, r).fill(['#4f7038', '#6b8a3c', '#3f5f38'][i % 3]).stroke(INK, 0.0006);
    for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x, y, r * (0.35 + 0.13 * k), -1.1 + 0.1 * k, 0.5); g.strokeStyle = 'rgba(35,26,20,.6)'; g.lineWidth = 0.0004; g.stroke(); }
  }
  // Le puits : strates sombres autour de la montre, étagères et bocaux en cercle.
  d.rings(...C, [[0.0985, INK], [0.097, GOLD], [0.0955, INK], [0.0945, '#4a2f1f'], [0.0605, INK]]);
  for (let i = 0; i < 180; i++) { const a = (i / 180) * 6.2832, r0 = 0.0605 + 0.004 * d.rnd(), r1 = 0.0935 - 0.008 * d.rnd(); d.path([[C[0] + r0 * Math.cos(a), C[1] + r0 * Math.sin(a)], [C[0] + r1 * Math.cos(a + 0.09), C[1] + r1 * Math.sin(a + 0.09)]]).stroke(i % 3 ? 'rgba(20,12,8,.55)' : 'rgba(214,168,104,.4)', 0.0007); }
  d.disc(...C, 0.0605).fill(INK); d.disc(...C, 0.0585).fill(GOLD); d.disc(...C, 0.0565).fill(INK);
  dial(d);
  // ── Le jeu de cartes s'envole de la montre.
  const deck = [
    [-0.128, 0.392, 0.036, 0.5, 'coeur', 'A', 0.94], [0.132, 0.394, 0.036, -0.55, 'pique', 'A', 0.92], [-0.1, 0.322, 0.031, 1.05, 'trefle', '5', 0.8], [0.101, 0.322, 0.031, -1.0, 'coeur', '7', 0.82],
    [-0.166, 0.452, 0.033, 0.2, 'carreau', '3', 0.72], [0.17, 0.452, 0.033, -0.25, 'trefle', '2', 0.75], [-0.047, 0.29, 0.027, 1.45, 'carreau', '7', 0.7], [0.05, 0.288, 0.027, -1.38, 'pique', '5', 0.74],
  ];
  for (const q of deck) card(d, X(q[0]), ...q.slice(1));

  d.bottom();
  // Couloirs peints : le tour du caucus, le terrier, le bosquet.
  for (const m of [(x) => x, mirror]) d.lane([[m(0.034), 0.67], [m(0.034), 0.94]], 0.034, '#6d8a48');
  d.chevrons(0.034, 0.69, 0.88, 5, CREAM);
  d.lane([[BURROW.x, 0.675], [BURROW.x, 0.76]], 0.04, '#5c3d26'); d.hole(BURROW.x, BURROW.y, BURROW.r, '#2c1a10');
  for (let i = 0; i < 28; i++) { const a = (i / 28) * 6.2832; d.path([[BURROW.x + 0.0225 * Math.cos(a), BURROW.y + 0.0225 * Math.sin(a)], [BURROW.x + 0.0262 * Math.cos(a + 0.1), BURROW.y + 0.0262 * Math.sin(a + 0.1)]]).stroke('#c79a5e', 0.0006); }
  d.lane([[CAPTIVE.x, CAPTIVE.y + 0.004], [CAPTIVE.x, CAPTIVE.back - 0.004]], 0.022, '#6d8a48');
  // Napperon de dentelle sous la table à thé.
  d.disc(TEA.x, TEA.y, 0.1015).fill('#d9cba8').stroke(INK, 0.0008);
  for (let i = 0; i < 48; i++) { const a = (i / 48) * 6.2832, c = Math.cos(a), s = Math.sin(a); d.disc(TEA.x + 0.0945 * c, TEA.y + 0.0945 * s, 0.0042).stroke('#8a6a44', 0.0006); d.disc(TEA.x + 0.0835 * c, TEA.y + 0.0835 * s, 0.0019).fill('#8a6a44'); d.path([[TEA.x + 0.079 * c, TEA.y + 0.079 * s], [TEA.x + 0.0895 * Math.cos(a + 0.065), TEA.y + 0.0895 * Math.sin(a + 0.065)], [TEA.x + 0.079 * Math.cos(a + 0.131), TEA.y + 0.079 * Math.sin(a + 0.131)]]).stroke('#8a6a44', 0.0006); }
  // Le chemin des cartes : un tapis rouge à lisérés.
  g.fillStyle = INK; g.fillRect(CARDS.x0 - 0.015, CARDS.y - 0.0135, CARDS.x1 - CARDS.x0 + 0.03, 0.027); g.fillStyle = RED; g.fillRect(CARDS.x0 - 0.0135, CARDS.y - 0.012, CARDS.x1 - CARDS.x0 + 0.027, 0.024);
  for (const s of [-1, 1]) d.path([[CARDS.x0 - 0.012, CARDS.y + s * 0.0098], [CARDS.x1 + 0.012, CARDS.y + s * 0.0098]]).stroke(GOLD, 0.0008);
  d.slot([CARDS.x0 - 0.008, CARDS.y], [CARDS.x1 + 0.008, CARDS.y], 0.0062);
  for (let i = 0; i < 3; i++) d.slot([0.0265, 0.4475 + i * 0.033], [0.0265, 0.476 + i * 0.033]);
  void RAMPS; void BLUE; void GREEN;
  // Le sentier de l'échiquier : huit cases, du pion à la Reine.
  const cells = INSERTS.filter((q) => q.name.startsWith('echec-'));
  g.fillStyle = INK; g.fillRect(cells[0].x - 0.0165, cells[0].y - 0.0165, 0.243, 0.033);
  cells.forEach((q, i) => { g.fillStyle = i % 2 ? '#7a2a2c' : '#e9d9b0'; g.fillRect(q.x - 0.015, q.y - 0.015, 0.03, 0.03); });
  d.banner('LE TERRIER DU LAPIN', 0.2435, 0.094, 0.0112, 2, { fill: '#7d1f28', edge: GOLD, size: 0.0098, spacing: 0.0006 });
  d.inserts(INSERTS, {
    'fleche-orbite-g': ['CAUCUS'], 'fleche-chat': ['LE CHAT'], 'fleche-miroir': ['MIROIR'], 'fleche-terrier': ['TERRIER'], 'fleche-gouter': ['À TABLE'], 'fleche-theiere': ['THÉIÈRE'], 'fleche-captif': ['HÉRISSON'],
    'mission-1': ['CAUCUS', 0, -0.0125], 'mission-2': ['ROSES', 0, -0.0125], 'mission-3': ['THÉ', 0, -0.0125], 'mission-4': ['TARTES', 0, -0.0125], 'mission-5': ['CHAT', 0, -0.0125], 'mission-6': ['TÊTE', 0, -0.0125], 'couvert-2': ['COUVERTS', 0, -0.0115],
    cap: ['TERRIER', 0.004, -0.0112], extra: ['CADEAU', -0.004, -0.0112], sourire: ['SOURIRE', -0.005, -0.0112], potion: ['MANGEZ-MOI', 0.006, -0.0112], relance: ['RELANCE', 0, -0.018, 0.0052],
  });
  return d.grain(16000).canvas;
}
void AXIS;
