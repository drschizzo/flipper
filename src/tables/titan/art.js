// Illustration : affiche d'astronautique des années 50. Tout est tracé ici.
import { AXIS, H, W, X, mirror } from '../../kit/cabinet.js';
import { Draw, plasticsArt } from '../../view/draw.js';
import { BUMPERS, CAPTIVE, PAD, WELL } from './plan.js';
import { C, INSERTS } from './look.js';

const INK = '#070d20', CREAM = '#f6ecd2', GOLD = '#f0a53a', ORANGE = '#e8601c', NAVY = '#12305e', TEAL = '#1b8b94';
export const FONT = 'Futura, "Century Gothic", "Trebuchet MS", sans-serif';
const planet = (d, x, y, r, [lo, mid, hi], { ring = 0, turn = 0.35 } = {}) => {
  if (ring) { d.oval(x, y, r * ring, r * ring * 0.3, turn).stroke(INK, r * 0.34).stroke(GOLD, r * 0.24).stroke(CREAM, r * 0.05); }
  d.disc(x, y, r).fill(lo).stroke(INK, r * 0.05);
  d.g.save(); d.disc(x, y, r); d.g.clip();
  for (let i = 0; i < 6; i++) { const h = y - r + (r * 2 * (i + 0.5)) / 6; d.curve([[x - r * 1.1, h - r * 0.1], [x - r * 0.3, h + r * 0.08], [x + r * 0.4, h - r * 0.04], [x + r * 1.1, h + r * 0.12]]).stroke(i % 2 ? mid : hi, r * (0.1 + 0.05 * (i % 3))); }
  d.glow(x - r * 0.45, y + r * 0.5, r * 1.5, 'rgba(255,240,210,.38)', 'rgba(255,240,210,0)');
  d.glow(x + r * 0.8, y - r * 0.8, r * 1.5, 'rgba(4,6,20,.72)', 'rgba(4,6,20,0)');
  d.g.restore();
  if (ring) { d.g.save(); d.g.beginPath(); d.g.translate(x, y); d.g.rotate(turn); d.g.rect(-r * ring * 1.3, -r * ring, r * ring * 2.6, r * ring); d.g.rotate(-turn); d.g.translate(-x, -y); d.g.clip(); d.oval(x, y, r * ring, r * ring * 0.3, turn).stroke(INK, r * 0.34).stroke(GOLD, r * 0.24).stroke(CREAM, r * 0.05); d.g.restore(); }
};
/** Étoile atomique à branches fines. */
const spark = (d, x, y, r, c = CREAM) => { for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4, q = i % 2 ? r * 0.55 : r; d.path([[x - q * Math.cos(a), y - q * Math.sin(a)], [x + q * Math.cos(a), y + q * Math.sin(a)]]).stroke(c, r * 0.07); } d.disc(x, y, r * 0.16).fill(c); };
const ship = (d, x, y, s, a, body = CREAM) => {
  const { g } = d; g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
  d.path([[-0.16, -0.62], [0, -1.7], [0.16, -0.62]], true).fill(GOLD); d.path([[-0.09, -0.62], [0, -1.25], [0.09, -0.62]], true).fill(CREAM);
  for (const m of [-1, 1]) d.curve([[m * 0.2, 0], [m * 0.52, -0.35], [m * 0.56, -0.85], [m * 0.3, -0.58], [m * 0.16, -0.55]], true).fill(ORANGE).stroke(INK, 0.04);
  d.curve([[0, 1.05], [0.2, 0.6], [0.27, 0.05], [0.18, -0.6], [-0.18, -0.6], [-0.27, 0.05], [-0.2, 0.6]], true).fill(body).stroke(INK, 0.045);
  d.curve([[0, 1.05], [0.2, 0.6], [0, 0.55], [-0.2, 0.6]], true).fill(ORANGE).stroke(INK, 0.035);
  d.disc(0, 0.2, 0.115).fill(TEAL).stroke(INK, 0.04); d.path([[0, -0.3], [0, -0.72]]).stroke(ORANGE, 0.09);
  g.restore();
};
export const plastics = () => plasticsArt({ colors: ['#12305e', '#e8601c'], ink: INK, edge: CREAM, n: 18, motif: (d) => { for (const m of [(x) => x, mirror]) for (const [u, y, r] of [[-0.2, 0.75, 0.012], [-0.215, 0.83, 0.008], [-0.262, 0.42, 0.007]]) spark(d, m(X(u)), y, r); } });

/** Le cœur de l'orrery : imprimé sur le plateau, et sur les quartiers de la fenêtre. */
export function orrery(d) {
  for (const t of [0.42, -0.42, 1.57]) d.oval(...C, 0.05, 0.0155, t).stroke(INK, 0.0046).stroke(GOLD, 0.0024);
  planet(d, ...C, 0.021, ['#d8782c', '#f4c070', '#9a3c24'], { ring: 2.05, turn: 0.42 });
}
export function art() {
  const d = new Draw({ ink: INK, cream: CREAM, line: GOLD, lane: '#0d2548', seed: 23, font: FONT });
  d.sky([[0, '#e8732a'], [0.1, '#d8562c'], [0.2, '#a03a56'], [0.31, '#4a2f72'], [0.46, '#1b2c66'], [0.72, '#0c1a42'], [1, '#050a20']]);
  // Nébuleuses, poussière d'étoiles.
  for (const [u, y, r, c] of [[-0.18, 0.86, 0.24, 'rgba(38,150,170,.36)'], [0.12, 0.95, 0.22, 'rgba(140,60,210,.5)'], [0.05, 0.66, 0.2, 'rgba(225,80,90,.24)'], [-0.05, 1.12, 0.2, 'rgba(50,90,190,.45)']]) d.glow(X(u), y, r, c, 'rgba(0,0,0,0)');
  for (let i = 0; i < 1500; i++) { const y = 0.28 + d.rnd() * 0.94, q = d.rnd(); d.disc(d.rnd() * W, y, 0.0003 + 0.0011 * q ** 6).fill(q > 0.75 ? '#fff4d8' : 'rgba(190,215,255,.7)'); }
  for (const [u, y, r] of [[-0.21, 0.6, 0.012], [0.155, 0.67, 0.01], [-0.04, 0.9, 0.014], [0.03, 1.09, 0.013], [-0.16, 1.13, 0.011], [0.21, 1.1, 0.01], [-0.115, 0.47, 0.009], [0.125, 0.475, 0.009], [0.235, 0.39, 0.008]]) spark(d, X(u), y, r);
  // Le sol de Titan, au bas : dunes de méthane.
  for (let i = 0; i < 7; i++) { const y = 0.235 - i * 0.034, c = ['#8c3350', '#a8403e', '#c25132', '#d4682c', '#e08434', '#eaa044', '#f2bb5c'][i], pts = [[-0.01, -0.01]]; for (let j = 0; j <= 12; j++) pts.push([(j / 12) * (W + 0.02) - 0.01, y + 0.012 * Math.sin(j * 0.9 + i * 2.1) + 0.007 * Math.sin(j * 2.2 + i)]); pts.push([W + 0.01, -0.01]); d.path(pts, true).fill(c); d.path(pts.slice(1, -1)).stroke('rgba(255,225,170,.35)', 0.0008); }
  // Trajectoires pointillées.
  d.g.setLineDash([0.006, 0.006]);
  d.curve([[0.05, 0.3], [0.09, 0.52], [X(-0.04), 0.62], [X(0.06), 0.8], [WELL.x, WELL.y]]).stroke(GOLD, 0.0012);
  d.curve([[0.52, 0.34], [0.5, 0.5], [X(0.05), 0.6], [PAD.x, PAD.y]]).stroke('rgba(120,220,255,.8)', 0.0012);
  for (const r of [0.13, 0.155, 0.185]) d.oval(...C, r * 1.05, r * 0.8, 0.2).stroke('rgba(246,236,210,.4)', 0.0008);
  d.g.setLineDash([]);
  planet(d, X(-0.155), 0.475, 0.04, ['#c24a2a', '#e8823a', '#7c2430'], {});
  planet(d, X(0.165), 0.475, 0.03, ['#1f8a8c', '#7fd0c0', '#0e4c66'], {});
  planet(d, X(0.03), 0.905, 0.021, ['#7a4ab0', '#b088e0', '#3a206c'], { ring: 1.9 });
  planet(d, X(-0.11), 1.115, 0.026, ['#d89a3c', '#f4d08a', '#a0602a'], { ring: 1.8, turn: -0.4 });
  ship(d, X(-0.06), 0.655, 0.03, -0.5); ship(d, X(0.192), 1.035, 0.024, 0.9, '#cfe6ea');
  // Médaillon : l'orrery des missions.
  d.rings(...C, [[0.1145, INK], [0.113, CREAM], [0.1112, INK], [0.11, NAVY], [0.0855, INK], [0.0842, ORANGE], [0.0815, INK], [0.0805, '#0a1c3e']]);
  for (let i = 0; i < 72; i++) { const a = (i / 72) * 6.2832, q = (r) => [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)]; d.path([q(0.0862), q(i % 6 ? 0.0878 : 0.0896)]).stroke(GOLD, 0.0008); }
  orrery(d);

  d.bottom();
  for (const m of [(x) => x, mirror]) { d.lane([[m(0.034), 0.66], [m(0.034), 0.93]], 0.034); d.chevrons(m(0.034), 0.68, 0.872, 5, ORANGE); }
  d.lane([[CAPTIVE.x, CAPTIVE.y + 0.004], [CAPTIVE.x, CAPTIVE.back - 0.004]], 0.02);
  // Pas de tir et champ d'astéroïdes.
  d.path([[X(-0.083), 0.705], [X(-0.022), 0.695], [X(-0.022), 0.806], [X(-0.083), 0.806]], true).fill('#26303c').stroke(INK, 0.0024).stroke(GOLD, 0.001);
  d.g.save(); d.path([[X(-0.083), 0.72], [X(-0.022), 0.712], [X(-0.022), 0.728], [X(-0.083), 0.736]], true); d.g.clip(); for (let i = -2; i < 12; i++) d.path([[X(-0.09) + i * 0.008, 0.7], [X(-0.086) + i * 0.008, 0.7], [X(-0.07) + i * 0.008, 0.74], [X(-0.074) + i * 0.008, 0.74]], true).fill(GOLD); d.g.restore();
  d.rays(PAD.x, PAD.y, 16, 0.03, ['rgba(232,96,28,.9)', 'rgba(246,236,210,.35)']);
  d.hole(PAD.x, PAD.y, PAD.r, '#1a222c');
  for (const b of BUMPERS) d.bumper(b, 0.0235, '#2a1c50');
  d.path([[X(-0.215), 0.664], [X(-0.092), 0.702]]).stroke(INK, 0.008).stroke('#000', 0.0045);
  // Spirale du trou noir sous l'entonnoir.
  d.disc(WELL.x, WELL.y, 0.082).fill('#0a0420');
  for (let j = 0; j < 5; j++) { const pts = []; for (let i = 0; i <= 40; i++) { const a = i * 0.11 + (j * 6.2832) / 5, r = 0.082 - i * 0.00145; pts.push([WELL.x + r * Math.cos(a), WELL.y + r * Math.sin(a)]); } d.path(pts).stroke(j % 2 ? '#8a4cf0' : '#f08a3a', 0.0022); }
  d.hole(WELL.x, WELL.y, 0.0215, '#1a0d3c');
  d.banner('CAP SUR TITAN', 0.245, 0.092, 0.0112, 2, { fill: ORANGE, edge: CREAM, size: 0.0112, spacing: 0.0012 });
  d.inserts(INSERTS, {
    'fleche-orbite-g': ['ORBITE'], 'fleche-titan': ['ASTÉROÏDES'], 'fleche-fusee': ['FUSÉE'], 'fleche-signal': ['SIGNAL'], 'fleche-saturne': ['SATURNE'], 'fleche-passe': ['COMÈTES'], 'fleche-trou': ['TROU NOIR'], 'fleche-captif': ['MÉTÉORE'], 'fleche-orbite-d': ['ORBITE'],
    'mission-1': ['CARBURANT'], 'mission-2': ['MÉTÉORES'], 'mission-3': ['ORBITE'], 'mission-4': ['ROBOT'], 'mission-5': ['RENDEZ-VOUS'], 'mission-6': ['TRAVERSÉE'], cap: ['MISSION'], extra: ['BILLE EN PLUS'], moteurs: ['MOTEURS', 0, -0.0145], 'soute-2': ['HORIZON', 0, -0.0125], 'anneau-2': ['ANNEAUX', 0, 0.0125], relance: ['RELANCE', 0, -0.018, 0.0052],
  });
  ['T', 'I', 'T', 'A', 'N'].forEach((s, i) => { const q = INSERTS.find((o) => o.name === `titan-${i + 1}`); d.text(s, q.x, q.y, 0.0085, CREAM, { edge: 14 }); });
  return d.grain(16000).canvas;
}
void AXIS; void H;
