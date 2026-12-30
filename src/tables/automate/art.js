// Illustration : planche d'horloger, émail vert et filets d'or. Tout est tracé ici.
import { AXIS, H, W, X, mirror } from '../../kit/cabinet.js';
import { Draw, plasticsArt } from '../../view/draw.js';
import { BUMPERS, CAPTIVE, CLOCK, DECK, GEAR, HEART, PENDULUM } from './plan.js';
import { INSERTS } from './look.js';

const INK = '#0c1714', CREAM = '#f0e4c2', GOLD = '#d19a3f', GREEN = '#0f4a3b', RED = '#8c2224';
const gear = (d, x, y, r, n, body, { rim = INK, hub = 0.3, spokes = 5, turn = 0 } = {}) => {
  const pts = [];
  for (let i = 0; i < n; i++) for (const [f, q] of [[0, 0.86], [0.2, 0.86], [0.3, 1], [0.65, 1], [0.75, 0.86]]) { const a = ((i + f) / n) * 6.2832 + turn; pts.push([x + r * q * Math.cos(a), y + r * q * Math.sin(a)]); }
  d.path(pts, true).fill(body).stroke(rim, r * 0.035);
  d.disc(x, y, r * 0.72).stroke(rim, r * 0.025);
  for (let i = 0; i < spokes; i++) { const a = (i / spokes) * 6.2832 + turn, b = a + 6.2832 / spokes, m = (t) => a + 0.16 + (b - a - 0.32) * t; d.path([...Array.from({ length: 9 }, (_, j) => [x + r * 0.64 * Math.cos(m(j / 8)), y + r * 0.64 * Math.sin(m(j / 8))]), ...Array.from({ length: 5 }, (_, j) => [x + r * (hub + 0.06) * Math.cos(m(0.9 - j * 0.2)), y + r * (hub + 0.06) * Math.sin(m(0.9 - j * 0.2))])], true).fill('rgba(6,20,17,.72)').stroke(rim, r * 0.02); }
  d.disc(x, y, r * hub).fill(GOLD).stroke(rim, r * 0.03).disc(x, y, r * hub * 0.35).fill(INK);
};
export const plastics = () => plasticsArt({ colors: ['#0f4a3b', '#e9d9ae'], ink: INK, edge: GOLD, n: 34, motif: (d) => {
  // Plancher de l'étage : guillochis et portée de cloches.
  const { x0, x1, y0, y1 } = DECK, w = x1 - x0, c = X(-0.1025);
  d.g.fillStyle = '#e7d5a6'; d.g.fillRect(x0, y0, w, y1 - y0);
  d.g.save(); d.g.beginPath(); d.g.rect(x0, y0, w, y1 - y0); d.g.clip();
  d.rays(c, 0.838, 44, 0.4, ['rgba(140,34,36,.82)', 'rgba(231,213,166,0)']);
  gear(d, X(-0.0935), 0.94, 0.05, 22, '#c98f3c', { spokes: 6 });
  for (const u of [-0.127, -0.0935, -0.06]) { d.path([[X(u), 0.985], [X(u), 1.008]]).stroke(INK, 0.006).stroke(GOLD, 0.003); d.path([[X(u) - 0.007, 1.006], [X(u), 1.018], [X(u) + 0.007, 1.006]], true).fill(GOLD).stroke(INK, 0.0008); }
  d.text('CARILLON', X(-0.0935), 0.876, 0.0075, CREAM, { spacing: 0.0012 });
  d.g.restore();
} });
export function art() {
  const d = new Draw({ ink: INK, cream: CREAM, line: GOLD, lane: '#0b3a30', seed: 17, font: 'Didot, "Bodoni 72", Georgia, serif' });
  d.sky([[0, '#d8a95a'], [0.12, '#c08a42'], [0.24, '#6f7a45'], [0.36, '#1f5f4a'], [0.6, '#0f4237'], [1, '#08231e']]);
  const C = [CLOCK.x, CLOCK.y];
  // Guillochis : rosaces de fines ellipses autour de l'horloge.
  for (let i = 0; i < 90; i++) d.oval(...C, 0.36, 0.13 + 0.05 * Math.sin(i), (i / 90) * Math.PI).stroke(i % 2 ? 'rgba(209,154,63,.20)' : 'rgba(240,228,194,.10)', 0.0006);
  // Grands rouages peints.
  gear(d, X(-0.155), 0.485, 0.058, 26, '#a8742c', { turn: 0.1 }); gear(d, X(0.162), 0.47, 0.066, 28, '#8f5f26'); gear(d, X(-0.03), 0.655, 0.05, 22, '#7a4b22', { turn: 0.2 }); gear(d, X(0.08), 0.68, 0.045, 20, '#a8742c', { turn: 0.05 });
  gear(d, X(-0.12), 0.72, 0.036, 18, '#8f5f26'); gear(d, X(0.19), 1.0, 0.05, 24, '#7a4b22'); gear(d, X(0.04), 1.1, 0.045, 20, '#a8742c'); gear(d, X(-0.13), 1.12, 0.055, 24, '#8f5f26'); gear(d, 0.035, 0.99, 0.03, 16, '#a8742c'); gear(d, X(0), 0.215, 0.03, 16, '#8f5f26');
  // Rinceaux dorés des bords.
  for (const m of [(x) => x, mirror]) for (const [y, s] of [[0.42, 1], [0.6, -1], [0.98, 1]]) d.curve([[m(0.018), y], [m(0.045), y + 0.03 * s], [m(0.03), y + 0.06 * s], [m(0.05), y + 0.075 * s], [m(0.058), y + 0.055 * s], [m(0.046), y + 0.05 * s]]).stroke(GOLD, 0.0022);
  // Horloge : cadran d'émail, chiffres romains.
  d.rings(...C, [[0.1135, INK], [0.112, GOLD], [0.1105, INK], [0.1095, GREEN], [0.086, INK], [0.0848, GOLD], [0.0832, INK], [0.0822, '#efe3c0'], [0.0605, INK], [0.0595, GOLD], [0.058, INK], [0.057, '#f3ead0']]);
  for (let i = 0; i < 60; i++) { const a = (i / 60) * 6.2832, q = (r) => [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)]; d.path([q(0.0808), q(i % 5 ? 0.0792 : 0.0775)]).stroke(INK, i % 5 ? 0.0005 : 0.0014); }
  ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((s, i) => { const a = Math.PI / 2 - (i * Math.PI) / 6; d.text(s, C[0] + 0.0465 * Math.cos(a), C[1] + 0.0465 * Math.sin(a), 0.0082, INK, { edge: 0, turn: a - Math.PI / 2 }); });
  d.star(...C, 0.03, 12, 0.13, 0.7).stroke(GOLD, 0.0008); d.rings(...C, [[0.022, GOLD], [0.0212, '#f3ead0']]);

  d.bottom();
  for (const m of [(x) => x, mirror]) { d.lane([[m(0.034), 0.66], [m(0.034), 0.93]], 0.034); d.chevrons(m(0.034), 0.68, 0.872, 5, GOLD); }
  d.lane([[X(0.08), 0.665], [X(0.08), 0.76]], 0.036); d.chevrons(X(0.08), 0.68, 0.745, 3, GOLD);
  d.lane([[CAPTIVE.x, CAPTIVE.y + 0.004], [CAPTIVE.x, CAPTIVE.back - 0.004]], 0.02);
  // Couloir du cœur : velours rouge, arc du balancier.
  d.path([[X(-0.044), 0.692], [X(0.044), 0.692], [X(0.046), 0.83], [X(-0.046), 0.83]], true).fill(RED).stroke(INK, 0.0024).stroke(GOLD, 0.0012);
  d.rays(HEART.x, HEART.y, 20, 0.042, ['rgba(240,228,194,.35)', 'rgba(60,8,12,.4)']);
  d.slot([PENDULUM.x - 0.04, PENDULUM.y], [PENDULUM.x + 0.04, PENDULUM.y], 0.0095);
  d.hole(HEART.x, HEART.y, HEART.r, RED);
  d.rings(GEAR.x, GEAR.y, [[GEAR.r + 0.014, INK], [GEAR.r + 0.0125, GOLD], [GEAR.r + 0.0105, INK]]);
  for (const b of BUMPERS) d.bumper(b, 0.0235, RED);
  for (let i = 0; i < 4; i++) d.slot([0.0265, 0.4475 + i * 0.02475], [0.0265, 0.4475 + i * 0.02475 + 0.0207]);
  d.slot([X(-0.137), 0.797], [X(-0.053), 0.797]);
  d.banner('LE GRAND AUTOMATE', 0.245, 0.092, 0.0112, 2, { fill: GREEN, edge: GOLD, size: 0.0098, spacing: 0.0008 });
  d.inserts(INSERTS, {
    'fleche-orbite-g': ['CADRAN'], 'fleche-cible-g': ['REMONTOIR'], 'fleche-escalier': ['ESCALIER'], 'fleche-goupille': ['GOUPILLES'], 'fleche-coeur': ['LE CŒUR'], 'fleche-passe': ['BARILLETS'], 'fleche-chaine': ['CHAÎNE'], 'fleche-captif': ['MARTEAU'], 'fleche-orbite-d': ['CADRAN'],
    'mission-1': ['RESSORT'], 'mission-2': ['HEURE'], 'mission-3': ['SABLE'], 'mission-4': ['TIROIRS'], 'mission-5': ['LETTRE'], 'mission-6': ['REMONTAGE'], cap: ['MISSION'], extra: ['BILLE EN PLUS'], huile: ['HUILE', 0, -0.0115], blocage: ['BLOCAGE', 0, -0.0115], relance: ['RELANCE', 0, -0.018, 0.0052],
  });
  return d.grain().canvas;
}
void AXIS; void H; void W;
