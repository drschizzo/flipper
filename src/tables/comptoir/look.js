// Le Comptoir : voyants, lampes et pièces fixes (cercle du verre, zinc, bouteilles, percolateur).
import { AXIS, X, mirror } from '../../kit/cabinet.js';
import { arrow, bottomInserts, lamps, spot } from '../../kit/look.js';
import { ball3, box, cyl, hoop, tube, turned } from '../../view/geo.js';
import { plainBumper } from '../../view/parts.js';
import { BUMPERS, TARGETS, WINDOW, build } from './plan.js';

export { build };
export const FLOOR = [0.5, 0.33, 0.17];
export const PRINT = [0.5, 0.3, 0.2];
export const FLIPPER = { cap: '#f6ecd6', band: '#b3201b', hub: 'steel' };
export const DOMES = [[1, 0.2, 0.08], [1, 0.2, 0.08], [1, 0.75, 0.35]];
export const ORANGE = 0xff7a10;
const mid = ([a, b]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
/** Pointillés, de chaque cible au bord de la fenêtre. */
const wires = TARGETS.flatMap((t, i) => {
  const [x, y] = mid(t), dx = WINDOW.x - x, dy = WINDOW.y - y, d = Math.hypot(dx, dy), from = 0.076, to = d - WINDOW.r - 0.026;
  return [0, 1, 2].map((k) => { const s = from + ((to - from) * k) / 2; return spot(`fil-${i + 1}-${k + 1}`, x + (dx * s) / d, y + (dy * s) / d, ORANGE, 0.0068); });
});
export const INSERTS = [
  ...TARGETS.map((t, i) => { const [x, y] = mid(t), d = Math.hypot(WINDOW.x - x, WINDOW.y - y), q = 0.04 / d; return arrow(`cible-${i + 1}`, x + (WINDOW.x - x) * q - AXIS, y + (WINDOW.y - y) * q, x, y, ORANGE, 0.0145); }),
  ...wires,
  ...bottomInserts(0xffd890, 0xffc070),
];
export const LAMPS = lamps({
  tint: [1, 0.7, 0.4],
  general: [[X(-0.234), 0.63], [X(0.234), 0.63], [X(0), 0.777], [X(-0.2), 1.02], [X(0.2), 1.02], [X(-0.07), 1.14], [X(0.09), 1.14], [X(-0.232), 0.84], [X(0.232), 0.84]],
  bumpers: BUMPERS.map(([x, y], i) => ({ at: [x, y, 0.052], color: DOMES[i], power: 0.03 })),
  mood: [{ at: [AXIS, 1.3, 0.17], color: [1, 0.16, 0.1], power: 0.03 }, { at: [WINDOW.x, WINDOW.y, 0.03], color: [1, 0.66, 0.3], power: 0.0035 }],
});
export const bumper = (k, at, i, z) => plainBumper(k, at, i, z, i === 2 ? { low: 'paint#f0e2c0', high: 'paint#b3201b', metal: 'chrome' } : { low: 'paint#b3201b', high: 'paint#f3e7cb', metal: 'chrome' });

const bottle = (k, x, y, z, h, r, glass, label, cap) => {
  k.add(`glow#${glass}:3`, turned([[r, 0.001], [r, h * 0.56], [r * 0.8, h * 0.64], [r * 0.36, h * 0.74], [r * 0.32, h * 0.94]], [x, y, z], 24));
  k.add(`matte#${label}`, turned([[r + 0.0004, h * 0.16], [r + 0.0004, h * 0.44]], [x, y, z], 24));
  k.add(`paint#${cap}`, turned([[r * 0.42, h * 0.9], [r * 0.42, h], [0, h]], [x, y, z], 16));
};
export function parts(k) {
  const { x, y, r, depth } = WINDOW;
  // Le verre : cercle de chrome au ras du bois, puits sombre dessous.
  k.add('chrome', turned([[r + 0.0085, 0], [r + 0.008, 0.0006], [r + 0.004, 0.001], [r + 0.0004, 0.0006], [r, 0]], [x, y, 0], 96));
  k.add('brass', turned([[r, 0], [r + 0.0002, -0.005]], [x, y, 0], 96));
  k.add('iron', turned([[r + 0.0002, -0.005], [r + 0.012, -0.012], [r + 0.012, -depth - 0.03]], [x, y, 0], 96));
  // Derrière l'arche : le zinc, les bouteilles, le percolateur.
  const z = 0.036;
  k.add('wood#7a3b1c', box(0.03, 1.325, z, 0.572, 1.43, z + 0.02));
  k.add('chrome', box(0.028, 1.32, z + 0.02, 0.574, 1.43, z + 0.0235));
  const glass = ['2f7d3a', '8a3b12', 'c9a227', '1f6f7a', 'a01c22', '3b7f2e', 'c47a1a'], label = ['f3e7cb', 'e8d29a', 'b3201b', 'f3e7cb', 'e8d29a', 'f3e7cb', '244a7a'], cap = ['b3201b', 'd8b04a', '1c1c1c', 'b3201b', 'd8b04a', '244a7a', 'b3201b'];
  [-0.232, -0.196, -0.161, -0.126, 0.176, 0.212, 0.248].forEach((u, i) => bottle(k, X(u), 1.395, z + 0.0235, 0.1 + 0.018 * ((i * 5) % 3), 0.0125 + 0.0012 * (i % 3), glass[i], label[i], cap[i]));
  // Percolateur : une cloche de cuivre coiffée d'un aigle (ici, d'une boule), deux becs.
  const p = X(0.105);
  k.add('copper', turned([[0.0, 0], [0.027, 0], [0.027, 0.006], [0.022, 0.01], [0.022, 0.07], [0.025, 0.074], [0.02, 0.088], [0.008, 0.098], [0.004, 0.106]], [p, 1.39, z + 0.0235], 40));
  k.add('brass', ball3(p, 1.39, z + 0.133, 0.0065), hoop(p, 1.39, z + 0.0335, 0.0228, 0.0013, 'z'), hoop(p, 1.39, z + 0.0945, 0.0245, 0.0015, 'z'));
  for (const s of [-1, 1]) k.add('chrome', tube([[p + s * 0.012, 1.37, z + 0.065], [p + s * 0.014, 1.352, z + 0.066], [p + s * 0.014, 1.348, z + 0.055]], 0.0024, { step: 0.003 }));
  // Tasses sur le zinc, siphon.
  for (const u of [-0.075, -0.04, 0.02, 0.055]) { k.add('paint#f6efe0', turned([[0.004, 0], [0.0105, 0.001], [0.0115, 0.0025]], [X(u), 1.352, z + 0.0235], 28), turned([[0.0042, 0.002], [0.0072, 0.006], [0.0078, 0.0135], [0.0068, 0.0135], [0.0062, 0.006]], [X(u), 1.352, z + 0.0235], 28)); k.add('paint#3a1a0c', cyl(X(u), 1.352, z + 0.035, 0.0068, 0.0068, 0.0006)); k.add('paint#b3201b', hoop(X(u), 1.352, z + 0.0325, 0.0076, 0.0006, 'z')); }
  k.add('glow#5fb7c4:3', turned([[0.015, 0], [0.0165, 0.01], [0.0165, 0.04], [0.007, 0.058], [0.006, 0.064]], [X(-0.012), 1.4, z + 0.0235], 30));
  k.add('chrome', turned([[0.0075, 0.062], [0.0075, 0.078], [0, 0.08]], [X(-0.012), 1.4, z + 0.0235], 24), tube([[X(-0.012), 1.4, z + 0.098], [X(-0.03), 1.394, z + 0.098], [X(-0.033), 1.392, z + 0.088]], 0.0018, { step: 0.003 }));
}
void mirror;
