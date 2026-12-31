// Point, ligne, plan : voyants, lampes ; meuble d'érable et de nickel, plaques de papier découpé, triangle laqué qui porte la
// ligne, cylindres, cônes et sphères de l'atelier au fond.
import { LANE, LEFT, X } from '../../kit/cabinet.js';
import { arrow, bottomInserts, lamps, ringOf, rowOf, spot } from '../../kit/look.js';
import { ball3, box, cyl, hoop, plate, standing, tube, turned } from '../../view/geo.js';
import { ARC, BEAM, CIRCLES, DOT, FORMS, GRID, POINT, build } from './plan.js';

export { build };
export const FLOOR = [0.62, 0.57, 0.47];
export const PRINT = [0.5, 0.42, 0.36];
export const FLIPPER = { cap: '#c9261b', band: '#15140f', hub: 'steel', spinner: '#15140f' };
export const DOMES = [[0.25, 0.5, 1], [1, 0.2, 0.12], [1, 0.72, 0.1]];
export const noDomes = true;
export const C = [DOT.x, DOT.y];
export const BLACK = 'paint#14130f', WHITE = 'matte#f1ead9', RED = 'paint#c9261b', YELLOW = 'paint#f0b400', BLUE = 'paint#1d4a9e', PINK = 'paint#e09a9e', SKY = 'paint#8db6cc', VIOLET = 'paint#54357a', ORANGE = 'paint#df6a1c', NICKEL = 'metal#cfd0cc';
const mid = ([a, b], d) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(a[0] + b[0]) / 2 + ((b[1] - a[1]) / l) * d, (a[1] + b[1]) / 2 - ((b[0] - a[0]) / l) * d]; };
const [F1, F2, F3] = FORMS.map((f) => mid(f, 0.0175));
const MISSIONS = [0xffc21a, 0x4b8bff, 0xff3a26, 0xf4f0ff, 0xff7fa8, 0x3fc08a];
export const INSERTS = [
  arrow('orbite-g', -0.2, 0.553, 0.034, 0.7, 0x3f86ff), arrow('point', -0.118, 0.571, POINT.x, 0.76, 0xff3a26), arrow('diagonale', -0.034, 0.58, X(-0.009), 0.65, 0xffc21a),
  arrow('grille', 0.042, 0.579, GRID.x, 0.7, 0xf2ead8), arrow('droite', 0.106, 0.573, X(0.116), 0.64, 0xff7a1f), arrow('bouee', -0.158, 0.52, X(-0.2), 0.66, 0x8a6cff, 0.0082), arrow('orbite-d', 0.2, 0.553, 0.52, 0.7, 0xff4a2a),
  spot('forme-1', ...F1, 0xffc21a, 0.0064), spot('forme-2', ...F2, 0xff3a26, 0.0064), spot('forme-3', ...F3, 0x3f86ff, 0.0064),
  ...rowOf('voix', 3, [POINT.x - 0.019, 0.735], [POINT.x + 0.019, 0.735], 0xff3a26, 0.0062),
  ...rowOf('trame', 3, [GRID.x - 0.0175, 0.667], [GRID.x + 0.0175, 0.667], 0xf2ead8, 0.0058),
  ...ringOf('mission', 6, C, 0.0985, 154, 26, MISSIONS, 0.0084),
  spot('cap', X(-0.122), 0.352, 0xfff0c8), spot('extra', X(0.122), 0.352, 0xff4a35),
  spot('froid', 0.034, 0.662, 0x3f86ff, 0.0088), spot('chaud', 0.5265, 0.662, 0xff4a2a, 0.0088),
  spot('carre', X(0.115), 1.1, 0xff3a26, 0.0066),
  ...bottomInserts(0x9cc4ff, 0xffc21a),
];
export const LAMPS = lamps({
  tint: [1, 0.86, 0.68], cold: [0.72, 0.84, 1],
  general: [[X(-0.2005), 0.89], [X(-0.187), 0.76], [X(0.0225), 0.6925], [X(0.151), 0.655], [X(0.078), 1.09], [X(-0.075), 1.13], [X(-0.2), 1.06], [X(0.222), 1.06], [X(-0.02), 0.915], [0.543, 0.396], [0.017, 0.396]],
  bumpers: CIRCLES.flatMap(([x, y], i) => [0.5, 2.6, 4.7].map((a) => ({ at: [x + 0.033 * Math.cos(a), y + 0.033 * Math.sin(a), 0.045], color: DOMES[i], power: 0.008 }))),
  mood: [
    { at: [BEAM.x, 1.06, 0.24], color: [1, 0.94, 0.84], power: 0.05 }, { at: [X(-0.17), 1.19, 0.2], color: [0.6, 0.76, 1], power: 0.022 }, { at: [X(0.19), 1.19, 0.2], color: [1, 0.72, 0.5], power: 0.022 },
  ],
});

/** Trois cercles qui frappent : des disques empilés, chacun sa construction. */
export const bumper = (k, [x, y], i, z) => {
  const R = 0.0235, at = [x, y, z], disc = (kind, r, h, t = 0.0012) => k.add(kind, turned([[r, h], [r, h + t - 0.0004], [r - 0.0004, h + t], [0, h + t]], at, 56));
  k.add(BLACK, turned([[R + 0.006, 0], [R + 0.006, 0.0014], [R + 0.004, 0.0026], [R - 0.004, 0.003]], at, 56));
  k.add([SKY, PINK, WHITE][i], turned([[R - 0.0045, 0.003], [R - 0.0045, 0.033], [R - 0.0025, 0.036]], at, 56));
  for (const h of [0.011, 0.0165, 0.022]) k.add(BLACK, hoop(x, y, z + h, R - 0.0043, 0.0007, 'z', { n: 56 }));
  const top = 0.038;
  disc([BLUE, RED, BLACK][i], R + 0.0045, top, 0.003);
  const rings = [
    [[SKY, 0.0225], [BLACK, 0.0165], [YELLOW, 0.0135], [RED, 0.0062]],
    [[ORANGE, 0.0235], [WHITE, 0.0172], [BLACK, 0.0148], [BLUE, 0.0078]],
    [[YELLOW, 0.0232], [PINK, 0.0162], [WHITE, 0.0122], [VIOLET, 0.0072]],
  ][i];
  rings.forEach(([c, r], j) => { const o = [0.0016, -0.0014, 0.001][i] * j, h = top + 0.003 + j * 0.0011; k.add(c, turned([[r, h], [r, h + 0.0009], [r - 0.0003, h + 0.0012], [0, h + 0.0012]], [x + o, y - o * 0.7, z], 48)); });
  k.add(NICKEL, ball3(x + [0.0048, -0.0042, 0.003][i], y - [0.0034, -0.0029, 0.0021][i], z + top + 0.0082, 0.0014, { n: 12 }));
};

export function parts(k) {
  for (const [from, to] of [['cabinet', 'wood#c79a63'], ['walnut', 'wood#dcb681'], ['brass', NICKEL], ['felt', 'matte#1a1914'], ['apron', 'metal#c4c6c6']]) { const l = k.lists.get(from); if (l) (k.lists.delete(from), k.add(to, ...l)); }
  // Plaques imprimées, au-dessus des poches fermées.
  const z = 0.0345;
  k.add('printed', plate([[X(-0.2215), 0.8745], [X(-0.1695), 0.8745], [X(-0.1015), 0.8745], [X(-0.103), 0.8715], [X(-0.2215), 0.914]].reverse(), z, 0.002, { bevel: 0.0004 }));
  k.add('printed', plate([[X(-0.038), 0.8525], [X(-0.0085), 0.7935], [X(0.0225), 0.8035], [X(0.0885), 0.8035], [X(0.0935), 0.79], [X(0.1665), 0.79], [X(0.158), 0.7355], [X(0.2212), 0.7035], [X(0.2212), 0.953]], z, 0.002, { bevel: 0.0004 }));
  for (const [u, y] of [[-0.02, 0.846], [0.03, 0.812], [0.082, 0.812], [0.165, 0.742], [0.215, 0.718], [0.215, 0.94], [0.1, 0.898], [-0.215, 0.905], [-0.112, 0.879], [-0.215, 0.88]]) k.add(NICKEL, turned([[0.0032, z + 0.002], [0.0032, z + 0.0028], [0.0022, z + 0.0037], [0, z + 0.004]], [X(u), y, 0], 16));
  // Quelques pièces de bois tourné posées dessus.
  k.add(RED, turned([[0.0125, 0], [0.0125, 0.0068], [0.0118, 0.0075], [0, 0.0075]], [X(0.196), 0.795, z + 0.002], 40)); k.add(WHITE, turned([[0.0072, 0.0075], [0.0072, 0.0125], [0.0066, 0.013], [0, 0.013]], [X(0.196), 0.795, z + 0.002], 32)); k.add(BLACK, ball3(X(0.196), 0.795, z + 0.0195, 0.0046, { n: 22 }));
  k.add(YELLOW, turned([[0.0098, 0], [0.0098, 0.0006], [0, 0.023]], [X(0.019), 0.848, z + 0.002], 40)); k.add(BLUE, box(X(0.044), 0.829, z + 0.002, X(0.062), 0.847, z + 0.02)); k.add(BLACK, box(X(0.062) + 0.0002, 0.833, z + 0.002, X(0.0775), 0.841, z + 0.008));
  nail(k);
  fulcrum(k);
  studio(k);
}

/** Le clou de l'arc : un mât penché, une boule jaune. */
function nail(k) {
  const { x, y } = ARC, z = 0.0365;
  k.add(BLACK, turned([[0.0092, z], [0.0092, z + 0.0018], [0.0032, z + 0.0032], [0.0021, z + 0.005], [0.0021, 0.066]], [x, y, 0], 26));
  k.add(YELLOW, ball3(x, y, 0.0705, 0.0062, { n: 26 }));
}

/** Le triangle : il tient la ligne sur sa pointe. Percé d'un rond ; un prisme noir lui sert de pied. */
function fulcrum(k) {
  const { x, y, z, foot: f } = BEAM, y0 = y - 0.0135;
  k.add(YELLOW, standing([[x - f + 0.0015, 0.0005], [x + f - 0.0015, 0.0005], [x + 0.0022, z - 0.0035], [x - 0.0022, z - 0.0035]], y0 + 0.004, 0.0075, { bevel: 0.0008, holes: [[x, 0.036, 0.0185]] }));
  k.add(BLACK, plate([[x - f, y - 0.0142], [x + f, y - 0.0142], [x, y + 0.0192]], 0, 0.0125, { bevel: 0.0006 }));
  k.add(NICKEL, hoop(x, y0 + 0.0042, 0.036, 0.0187, 0.0009, 'y', { n: 56 }), cyl(x, y - 0.006, z, 0.0034, 0.0034, 0.0165, { axis: 'y', n: 24 }));
  k.add(RED, ball3(x, y0 + 0.008, 0.036, 0.0088, { n: 30 })); k.add(NICKEL, tube([[x, y0 + 0.008, 0.0445], [x, y0 + 0.008, 0.0548]], 0.0009, { sides: 6 }));
}

/** L'atelier : hors de l'arche, des solides simples ; les deux mâts et la corde où tout pend. */
function studio(k) {
  const L = LEFT + 0.002, R = LANE.right - 0.002, z = 0.0362;
  k.add('wood#e8d3ab', box(L, 1.232, z, R, 1.425, z + 0.0045));
  const zz = z + 0.0045, solid = {
    sphere: (c, x, y, q, h = zz) => k.add(c, ball3(x, y, h + q, q, { n: 34 })),
    cone: (c, x, y, q, l, h = zz) => k.add(c, turned([[q, 0], [q, 0.0006], [0.0004, l]], [x, y, h], 44)),
    drum: (c, x, y, q, l, h = zz) => k.add(c, turned([[q, 0], [q, l - 0.0006], [q - 0.0006, l], [0, l]], [x, y, h], 44)),
  };
  // À gauche.
  solid.drum(WHITE, X(-0.232), 1.33, 0.0215, 0.068); for (const h of [0.012, 0.024, 0.036]) k.add(BLACK, turned([[0.0218, zz + h], [0.0218, zz + h + 0.004]], [X(-0.232), 1.33, 0], 44, 0.0001)); solid.sphere(RED, X(-0.232), 1.33, 0.0165, zz + 0.068);
  solid.cone(BLUE, X(-0.183), 1.285, 0.0185, 0.062); k.add(YELLOW, box(X(-0.255), 1.258, zz, X(-0.225), 1.288, zz + 0.022)); solid.drum(BLACK, X(-0.24), 1.273, 0.0092, 0.012, zz + 0.022);
  // À droite.
  solid.drum(BLACK, X(0.262), 1.335, 0.0245, 0.03); solid.drum(PINK, X(0.262), 1.335, 0.0165, 0.034, zz + 0.03); solid.cone(YELLOW, X(0.262), 1.335, 0.0165, 0.036, zz + 0.064);
  solid.sphere(BLUE, X(0.215), 1.288, 0.0192); k.add(RED, box(X(0.248), 1.262, zz, X(0.292), 1.284, zz + 0.0115)); k.add(WHITE, box(X(0.254), 1.264, zz + 0.0115, X(0.279), 1.282, zz + 0.023)); solid.sphere(ORANGE, X(0.267), 1.273, 0.0072, zz + 0.023);
  // Sur les pavés d'érable, aux deux angles.
  solid.drum(RED, LEFT + 0.021, 1.176, 0.0115, 0.006, 0.0362); solid.cone(BLACK, LEFT + 0.021, 1.176, 0.0075, 0.03, 0.0422); solid.sphere(YELLOW, LEFT + 0.05, 1.209, 0.0092, 0.0362); solid.drum(BLUE, LEFT + 0.018, 1.21, 0.0085, 0.022, 0.0362);
  solid.sphere(RED, LANE.right - 0.021, 1.18, 0.0118, 0.0362); solid.drum(WHITE, LANE.right - 0.05, 1.21, 0.0105, 0.0075, 0.0362); solid.drum(BLACK, LANE.right - 0.05, 1.21, 0.0062, 0.0205, 0.0437); solid.cone(BLUE, LANE.right - 0.018, 1.212, 0.0095, 0.03, 0.0362);
  // Mâts et corde de la galerie.
  for (const x of [LEFT - 0.0125, LANE.right + 0.0125]) for (const y of [BEAM.y, 1.3]) { k.add(NICKEL, turned([[0.0088, 0.1], [0.0088, 0.103], [0.0042, 0.1055], [0.0032, 0.109]], [x, y, 0], 24)); k.add(BLACK, tube([[x, y, 0.108], [x, y, y > 1.2 ? 0.334 : 0.252]], 0.0029, { sides: 14 })); k.add([RED, YELLOW][Number(y > 1.2)], ball3(x, y, y > 1.2 ? 0.338 : 0.256, 0.0062, { n: 20 })); }
  k.add(NICKEL, tube([[LEFT - 0.0125, BEAM.y, 0.249], [LANE.right + 0.0125, BEAM.y, 0.249]], 0.0013, { sides: 8, step: 0.02 }), tube([[LEFT - 0.0125, 1.3, 0.331], [LANE.right + 0.0125, 1.3, 0.331]], 0.0015, { sides: 8, step: 0.02 }));
}
