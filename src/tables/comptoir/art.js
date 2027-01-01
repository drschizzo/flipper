// Illustration : bois clair, toile cirée, ronds de tasses. Tout est tracé ici.
import { AXIS, H, W, X, mirror } from '../../kit/cabinet.js';
import { Draw, plasticsArt } from '../../view/draw.js';
import { BLOCK, BUMPERS, ISLE, TARGETS, WINDOW } from './plan.js';
import { INSERTS } from './look.js';

const INK = '#2a120b', CREAM = '#f7ecd2', RED = '#b3201b', DARK = '#7d1512', GOLD = '#e2a94a', ORANGE = '#ff7a10', TEAL = '#1f6266';
export const FONT = '"Brush Script MT", "Snell Roundhand", Georgia, cursive';
export const plastics = () => plasticsArt({ colors: [RED, CREAM], ink: INK, edge: GOLD, n: 22 });

const cup = (d, x, y, r, turn = 0.6) => {
  const { g } = d;
  g.save(); g.shadowColor = 'rgba(40,15,5,.45)'; g.shadowBlur = 40; g.shadowOffsetX = 14; g.shadowOffsetY = 14;
  d.disc(x, y, r).fill(CREAM); g.restore();
  d.disc(x, y, r).stroke(INK, r * 0.03).disc(x, y, r * 0.93).stroke(RED, r * 0.05).disc(x, y, r * 0.62).stroke('rgba(60,30,10,.25)', r * 0.03);
  d.path([[x + r * 0.45 * Math.cos(turn), y + r * 0.45 * Math.sin(turn)], [x + r * 0.82 * Math.cos(turn), y + r * 0.82 * Math.sin(turn)]]).stroke(INK, r * 0.2).stroke(CREAM, r * 0.13);
  d.rings(x, y, [[r * 0.52, INK], [r * 0.495, CREAM], [r * 0.42, '#3b1a0a'], [r * 0.39, '#6b3413']]);
  d.oval(x - r * 0.08, y + r * 0.1, r * 0.22, r * 0.15, 0.5).stroke('#c98b4a', r * 0.035).oval(x - r * 0.05, y + r * 0.07, r * 0.11, r * 0.07, 0.5).stroke('#d9a566', r * 0.03);
};
const stain = (d, x, y, r) => { for (let i = 0; i < 5; i++) { const a = d.rnd() * 6.28; d.g.beginPath(); d.g.arc(x + 0.0006 * i, y - 0.0004 * i, r + 0.0004 * i, a, a + 2.4 + 2.4 * d.rnd()); d.stroke('rgba(110,52,18,.20)', 0.0011 + 0.0012 * d.rnd()); } };
const domino = (d, x, y, s, turn, a, b) => {
  const { g } = d, dots = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, 1], [-1, 1], [1, -1]], [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]]];
  g.save(); g.translate(x, y); g.rotate(turn); g.shadowColor = 'rgba(40,15,5,.5)'; g.shadowBlur = 24; g.shadowOffsetX = 9; g.shadowOffsetY = 9;
  g.beginPath(); g.roundRect(-s, -s * 2, s * 2, s * 4, s * 0.25); g.fillStyle = '#fbf5e4'; g.fill(); g.shadowColor = 'transparent';
  d.stroke(INK, s * 0.09); d.path([[-s * 0.8, 0], [s * 0.8, 0]]).stroke(INK, s * 0.09);
  for (const [n, o] of [[a, 1], [b, -1]]) for (const [u, v] of dots[n]) d.disc(u * s * 0.52, o * s + v * s * 0.52, s * 0.17).fill(INK);
  g.restore();
};
const sugar = (d, x, y, s, turn) => { const { g } = d; g.save(); g.translate(x, y); g.rotate(turn); g.shadowColor = 'rgba(40,15,5,.5)'; g.shadowBlur = 20; g.shadowOffsetX = 8; g.shadowOffsetY = 8; g.beginPath(); g.roundRect(-s, -s * 0.7, s * 2, s * 1.4, s * 0.15); g.fillStyle = '#fffaf0'; g.fill(); g.shadowColor = 'transparent'; d.stroke('#b9a88a', s * 0.07); g.restore(); };

export function art() {
  const d = new Draw({ ink: INK, cream: CREAM, line: GOLD, lane: '#8a2a1c', seed: 29, font: 'Futura, "Century Gothic", "Trebuchet MS", sans-serif' });
  const { g } = d, C = [WINDOW.x, WINDOW.y];
  // Bois clair : lattes et veines.
  d.sky([[0, '#d99a56'], [0.5, '#e6b06c'], [1, '#c98544']]);
  for (let i = 0; i < 11; i++) { g.fillStyle = i % 2 ? 'rgba(120,60,20,.10)' : 'rgba(255,230,180,.10)'; g.fillRect((i * W) / 11, 0, W / 11, H); d.path([[(i * W) / 11, 0], [(i * W) / 11, H]]).stroke('rgba(80,35,12,.55)', 0.0009); }
  for (let i = 0; i < 420; i++) { const x = d.rnd() * W, y = d.rnd() * H, l = 0.05 + d.rnd() * 0.25, w = 0.001 + 0.002 * d.rnd(); d.curve([[x, y], [x + w, y + l * 0.3], [x - w, y + l * 0.7], [x, y + l]]).stroke(d.rnd() > 0.4 ? 'rgba(110,55,18,.16)' : 'rgba(255,235,190,.18)', 0.0005 + 0.0008 * d.rnd()); }
  // Toile cirée à carreaux, en bas.
  g.save(); g.beginPath(); g.rect(0, 0, W, 0.352); g.clip();
  g.fillStyle = CREAM; g.fillRect(0, 0, W, 0.36);
  const q = 0.028; for (let i = -1; i < 23; i++) for (let j = 0; j < 14; j++) { const odd = [(i & 1), (j & 1)]; g.fillStyle = odd[0] && odd[1] ? RED : 'rgba(179,32,27,.42)'; if (odd[0] || odd[1]) g.fillRect(AXIS - q / 2 + (i - 10) * q, j * q - 0.01, q, q); }
  g.restore();
  d.path([[0, 0.352], [W, 0.352]]).stroke(INK, 0.0035).stroke(GOLD, 0.0018);
  // Soleil rouge et crème autour de la fenêtre : l'œil y va, la bille aussi.
  g.save(); d.disc(...C, 0.142); g.clip(); d.disc(...C, 0.142).fill(CREAM); d.rays(...C, 28, 0.15, [RED], 0.05); g.restore();
  d.disc(...C, 0.142).stroke(INK, 0.0045).stroke(GOLD, 0.0025);
  d.rings(...C, [[0.107, INK], [0.1055, GOLD], [0.1035, INK], [0.1025, CREAM], [0.0885, INK]]);
  // Un mot par intervalle : les voyants des trois fils (26°, 90°, 154°) les séparent, et un point, tout en bas.
  for (const [word, at] of [['BIÈRE', 122], ['CAFÉ', 58], ['LIMONADE', -47], ['·', -100], ['SIROPS', -143]]) [...word].forEach((s, i) => { const a = ((at - (i - (word.length - 1) / 2) * 10.3) * Math.PI) / 180; d.text(s, C[0] + 0.0953 * Math.cos(a), C[1] + 0.0953 * Math.sin(a), 0.0078, DARK, { edge: 0, turn: a - Math.PI / 2 }); });
  // Sur le bois, ce qu'on trouve sur un comptoir.
  for (const [x, y, r] of [[X(-0.19), 0.885, 0.03], [X(0.16), 0.71, 0.026], [X(0.21), 1.07, 0.03], [X(-0.05), 0.9, 0.027], [X(-0.15), 0.78, 0.024], [X(0.19), 0.455, 0.022]]) stain(d, x, y, r);
  cup(d, X(-0.155), 0.838, 0.034, 0.7); cup(d, X(0.168), 0.846, 0.034, 2.3);
  domino(d, X(-0.205), 0.445, 0.0115, 0.4, 5, 3); domino(d, X(-0.178), 0.405, 0.0115, -0.9, 3, 1); domino(d, X(0.2), 0.42, 0.0115, 1.1, 6, 4);
  sugar(d, X(-0.105), 0.815, 0.0085, 0.4); sugar(d, X(0.118), 0.808, 0.0085, -0.5); sugar(d, X(0.13), 0.828, 0.0085, 0.2);
  // Haut de table : trois ronds de bière sous les bouées, et l'arc du nom.
  for (const [i, [x, y]] of BUMPERS.entries()) { d.rings(x, y, [[0.05, INK], [0.0485, i === 2 ? CREAM : TEAL], [0.0445, GOLD], [0.0435, i === 2 ? RED : CREAM]]); d.rays(x, y, 16, 0.043, [i === 2 ? CREAM : 'rgba(31,98,102,.85)', 'rgba(0,0,0,0)']); d.bumper([x, y], 0.0235, RED); }
  for (const [x, a] of [[X(-0.19), 1], [X(0.19), -1]]) { d.star(x, 1.045, 0.02, 5, a).fill(RED).stroke(INK, 0.0018); d.star(x, 1.045, 0.009, 5, a).fill(CREAM); }
  d.bottom();
  // Ombre orange au pied des cibles : c'est là qu'il faut viser.
  TARGETS.forEach(([a, b]) => { d.path([a, b]).stroke('rgba(255,122,16,.35)', 0.03); d.path([a, b]).stroke(INK, 0.012).stroke(ORANGE, 0.008); });
  void BLOCK; void ISLE; void mirror;
  d.banner('LE COMPTOIR', 0.262, 0.084, 0.0135, 2.2, { fill: RED, edge: GOLD, size: 0.0135, spacing: 0.0012 });
  d.inserts(INSERTS, { relance: ['RELANCE', 0, -0.018, 0.0052] });
  return d.grain().canvas;
}
