// La Nuit étoilée : voyants, lampes, tournesols, clocher, maison jaune, village et collines du fond.
import { AXIS, LANE, LEFT, X } from '../../kit/cabinet.js';
import { arrow, bottomInserts, lamps, ringOf, rowOf, spot } from '../../kit/look.js';
import { at3, ball3, box, cone3, cyl, hoop, plate, roughen, standing, tube, turned } from '../../view/geo.js';
import { BUMPERS, FLOWER, MOON, RAMPS, SWIRLS, build } from './plan.js';

export { build };
export const FLOOR = [0.1, 0.17, 0.34];
export const PRINT = [0.2, 0.26, 0.4];
export const FLIPPER = { cap: '#f7e7b4', band: '#1c3f9a', hub: 'brass', spinner: '#f0b41e' };
export const DOMES = [[1, 0.55, 0.1], [1, 0.72, 0.16], [1, 0.55, 0.1]];
export const C = [FLOWER.x, FLOWER.y];
const TOILES = [0xffe58a, 0x7fc4ff, 0xffa83a, 0xb58cff, 0xffd21e, 0xbfe8a0];
const GOLD = 0xffcf3a, BLUE = 0x6fb4ff;
/** Les onze étoiles du tableau, entre les tourbillons ; `r` : leur halo. */
export const SKY = [[-0.15, 0.885, 0.021], [-0.083, 0.853, 0.023], [-0.018, 0.858, 0.024], [0.045, 0.872, 0.023], [0.108, 0.912, 0.021], [-0.107, 0.932, 0.018], [0.108, 0.957, 0.017], [-0.104, 1.045, 0.019], [0.104, 1.045, 0.019], [-0.055, 1.092, 0.018], [0.055, 1.092, 0.018]].map(([u, y, r]) => ({ x: X(u), y, r }));
export const INSERTS = [
  arrow('orbite-g', -0.205, 0.552, 0.034, 0.7, BLUE), arrow('chambre', -0.156, 0.562, X(-0.195), 0.652, 0xffd21e), arrow('toits', -0.106, 0.571, RAMPS.toits[0][0], 0.628, 0xff9a3c), arrow('tourbillon', -0.054, 0.578, X(-0.061), 0.7, 0x9fd8ff),
  arrow('cloche', 0.0, 0.58, X(-0.001), 0.656, 0xfff0c0), arrow('spirale', 0.056, 0.577, RAMPS.spirale[0][0], 0.628, GOLD), arrow('lune', 0.128, 0.567, MOON.x, MOON.y, 0xffe45a), arrow('orbite-d', 0.205, 0.552, 0.5265, 0.7, BLUE),
  ...SKY.map((s, i) => spot(`etoile-${i + 1}`, s.x, s.y, 0xffe070, 0.0062)),
  ...ringOf('mission', 6, C, 0.1, 208, 332, TOILES, 0.0084),
  ...ringOf('tour', 3, C, 0.0995, 118, 62, GOLD, 0.0074),
  ...rowOf('lune', 3, [X(0.13), 0.655], [X(0.174), 0.655], 0xffe9a0, 0.0064),
  ...rowOf('iris', 4, [0.0465, 0.457], [0.0465, 0.533], 0xb080ff, 0.0062),
  ...rowOf('glas', 3, [X(-0.0145), 0.6365], [X(0.0125), 0.6365], 0xfff0c0, 0.0048),
  spot('cap', X(-0.1335), 0.374, 0xbfe8a0), spot('extra', X(0.1335), 0.374, 0xff5a35),
  ...bottomInserts(0x9fd0ff, 0xffc84a),
];
export const TOWER = { x: X(-0.0015), y: 0.7, w: 0.0165 };
export const HOME = { x0: X(-0.219), x1: X(-0.171), y0: 0.664, y1: 0.722 };
export const CRESCENT = { x: X(0.157), y: 0.856, z: 0.083, r: 0.036 };
export const ASTRE = { x: SWIRLS[0].x, y: SWIRLS[0].y, z: 0.104 };
export const LAMPS = lamps({
  tint: [1, 0.76, 0.42], cold: [0.4, 0.58, 1],
  general: [
    [X(-0.234), 0.63], [X(0.234), 0.625], [X(0.05), 0.835], [X(-0.02), 0.835], [X(0.125), 0.9], [X(-0.15), 0.862], [X(-0.057), 1.127], [X(0.057), 1.127], [X(-0.235), 1.02], [X(0.235), 1.02], [0.543, 0.396], [X(0.207), 0.845], [X(-0.103), 0.76],
    { at: [X(-0.001), 0.645, 0.075], power: 0.0026, bare: true }, { at: [X(-0.195), 0.635, 0.07], power: 0.002, bare: true },
  ],
  bumpers: BUMPERS.flatMap(([x, y], i) => [0.5, 2.6, 4.7].map((a) => ({ at: [x + 0.036 * Math.cos(a), y + 0.036 * Math.sin(a), 0.034], color: DOMES[i], power: 0.008 }))),
  mood: [
    { at: [ASTRE.x, ASTRE.y, ASTRE.z - 0.02], color: [1, 0.74, 0.24], power: 0.012 },
    { at: [MOON.x, MOON.y + 0.02, 0.07], color: [1, 0.8, 0.3], power: 0.007 },
    { at: [X(-0.12), 1.29, 0.13], color: [0.35, 0.55, 1], power: 0.017 }, { at: [X(0.17), 1.29, 0.13], color: [1, 0.76, 0.3], power: 0.016 },
    { at: [(HOME.x0 + HOME.x1) / 2, 0.652, 0.055], color: [1, 0.7, 0.2], power: 0.0016 },
  ],
});
const OCHRE = 'paint#d9a02a', NAVY = 'paint#12265e', SLATE = 'paint#34508c', STONE = 'matte#e2d8ba', TILE = 'paint#8f4a26';

/** Bouées : tournesols de faïence ; le dôme d'ambre en est le cœur. */
export const bumper = (k, [x, y], i, z) => {
  k.add('brass', turned([[0.031, 0], [0.031, 0.0012], [0.027, 0.0026], [0.019, 0.0032]], [x, y, z], 40));
  k.add('paint#1f5a34', turned([[0.0165, 0.003], [0.0195, 0.01], [0.0205, 0.03], [0.0225, 0.037]], [x, y, z], 40));
  k.add('glow#ff9a20:2', turned([[0.0205, 0.0412], [0.0245, 0.0418], [0.0245, 0.0436], [0.021, 0.0445]], [x, y, z], 40));
  for (const [n, r, h, turn, tone] of [[17, 0.0372, 0.0402, i * 0.2, 'paint#e8a010'], [17, 0.0335, 0.0425, 0.185 + i * 0.2, 'paint#ffc81e']]) for (let j = 0; j < n; j++) {
    const a = turn + (j / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), q = (t, w, up) => [x + t * c - w * s, y + t * s + w * c, z + up];
    const leaf = (t) => q(0.0212 + (r - 0.0212) * t, 0, h + 0.0055 * Math.sin(Math.PI * 0.62 * t) - 0.0012 * t);
    k.add(tone, tube([0, 0.18, 0.4, 0.62, 0.82, 1].map(leaf), (u) => 0.0006 + 0.0030 * Math.sin(Math.PI * Math.min(1, 0.16 + 0.84 * u)) ** 0.8, { sides: 7 }));
  }
};

export function parts(k) {
  belfry(k);
  home(k);
  hills(k);
  village(k);
  garden(k);
  astre(k);
}

/** Le clocher : fût de pierre, abat-sons ouverts, flèche d'ardoise. La cloche est posée par le jeu. */
function belfry(k) {
  const { x, y, w } = TOWER, z0 = 0.0385, z1 = 0.066, z2 = 0.087;
  k.add(STONE, box(x - w, y - w, z0 + 0.0036, x + w, y + w, z1 - 0.0014, 0.009));
  for (const h of [z0 + 0.001, z1 - 0.0012]) k.add('matte#c2b690', box(x - w - 0.0014, y - w - 0.0014, h, x + w + 0.0014, y + w + 0.0014, h + 0.0024));
  for (const a of [-1, 1]) for (const b of [-1, 1]) k.add(STONE, box(x + a * (w - 0.0022) - 0.0022, y + b * (w - 0.0022) - 0.0022, z1 + 0.0014, x + a * (w - 0.0022) + 0.0022, y + b * (w - 0.0022) + 0.0022, z2 - 0.0002));
  k.add('matte#c2b690', box(x - w - 0.0016, y - w - 0.0016, z2, x + w + 0.0016, y + w + 0.0016, z2 + 0.0026));
  // Flèche à quatre pans, comme tirée vers le haut.
  k.add(SLATE, spire([[w * 1.5, z2 + 0.0026], [w * 0.95, z2 + 0.0085], [w * 0.46, z2 + 0.021], [w * 0.12, z2 + 0.039], [0, z2 + 0.041]], x, y));
  k.add('brass', ball3(x, y, z2 + 0.0422, 0.0016, { n: 12 }), tube([[x, y, z2 + 0.042], [x, y, z2 + 0.0515]], 0.0011, { sides: 8 }), tube([[x - 0.0034, y, z2 + 0.0482], [x + 0.0034, y, z2 + 0.0482]], 0.0011, { sides: 8 }));
  // Horloge éclairée et portail.
  k.add('glow#ffdc80:3', cyl(x, y - w - 0.0004, 0.0535, 0.0066, 0.0066, 0.0014, { axis: 'y', n: 28 }));
  k.add('brass', hoop(x, y - w - 0.0012, 0.0535, 0.0069, 0.0011, 'y', { n: 32 }));
  k.add('iron', box(x - 0.0006, y - w - 0.0018, 0.0535, x + 0.0006, y - w - 0.0011, 0.0582), box(x, y - w - 0.0018, 0.0529, x + 0.0036, y - w - 0.0011, 0.0541));
  // Le chœur, derrière.
  const y0 = y + w + 0.001, y1 = 0.79;
  k.add(STONE, box(x - 0.0135, y0, z0, x + 0.0135, y1, 0.057));
  k.add(SLATE, gable(x, 0.0155, y0, y1 + 0.001, 0.057, 0.075));
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) k.add('glow#ffb43c:3', box(x + s * 0.0136 - 0.0004, y0 + 0.012 + i * 0.022, 0.0435, x + s * 0.0136 + 0.0004, y0 + 0.017 + i * 0.022, 0.0525));
}
/** Flèche à quatre pans, une face vers le joueur. */
const spire = (profile, x, y) => at3(turned(profile, null, 4).rotateY(Math.PI / 4), x, y);
/** Toit à deux pentes, faîte vers le fond. */
function gable(x, w, y0, y1, z0, z1) { return standing([[x - w, z0], [x + w, z0], [x + w * 0.12, z1], [x - w * 0.12, z1]], y0, y1 - y0, { bevel: 0.0006 }); }

/** La maison jaune, sur le chemin de gauche. */
function home(k) {
  const { x0, x1, y0, y1 } = HOME, z0 = 0.0385, z1 = 0.0635, m = (x0 + x1) / 2;
  k.add('paint#f2b91c', box(x0 + 0.002, y0, z0, x1 - 0.002, y1, z1));
  k.add(TILE, standing([[x0 - 0.0005, z1], [x1 + 0.0005, z1], [x1 - 0.007, z1 + 0.0145], [x0 + 0.007, z1 + 0.0145]], y0 - 0.003, y1 - y0 + 0.006, { bevel: 0.0012 }));
  for (let i = 0; i < 9; i++) { const u = x0 + 0.004 + (i * (x1 - x0 - 0.008)) / 8; k.add('paint#a85a30', tube([[u, y0 - 0.0036, z1 + 0.0016], [m + (u - m) * 0.72, y0 - 0.0036, z1 + 0.0132]], 0.0013, { sides: 7 })); }
  k.add(TILE, box(x1 - 0.0135, y1 - 0.018, z1 + 0.006, x1 - 0.0065, y1 - 0.011, z1 + 0.024));
  // Volets verts, porte.
  for (const u of [-0.0115, 0.0115]) for (const s of [-1, 1]) k.add('paint#2f7a4a', box(m + u + s * 0.0062 - 0.0021, y0 - 0.0014, 0.0462, m + u + s * 0.0062 + 0.0021, y0 + 0.0004, 0.0582));
  k.add('paint#2f7a4a', box(m - 0.0032, y0 - 0.0012, z0, m + 0.0032, y0 + 0.0004, z0 + 0.0125));
}

/** Collines du fond : vagues de pâte, l'une derrière l'autre. */
function hills(k) {
  const L = LEFT + 0.003, R = LANE.right - 0.003;
  k.add('matte#24523a', roughen(plate([[L, 1.246], [X(-0.1), 1.23], [X(0.06), 1.226], [X(0.22), 1.238], [R, 1.246], [R, 1.43], [L, 1.43]], 0.034, 0.01, { bevel: 0.003 }), 0.0014, 42, 3));
  const crest = (y, z, amp, f, p, tone, t) => {
    const top = Array.from({ length: 49 }, (_, i) => { const x = L + ((R - L) * i) / 48; return [x, z + amp * Math.sin(x * f + p) + amp * 0.45 * Math.sin(x * f * 2.3 + p * 2)]; });
    k.add(tone, standing([...top, [R, 0.036], [L, 0.036]], y, t, { bevel: 0.0022 }));
    for (let j = 1; j < 4; j++) k.add(j % 2 ? 'paint#3f74b4' : 'paint#1a3a86', tube(top.map(([x, h]) => [x, y - 0.0008, h - j * 0.0085 - 0.002 * Math.sin(x * 40 + j)]), (u) => 0.0013 + 0.0012 * Math.sin(u * 44 + j * 2) ** 2, { sides: 7 }));
  };
  crest(1.412, 0.115, 0.017, 12, 0.6, 'paint#2c5ca8', 0.006);
  crest(1.386, 0.086, 0.012, 15, 2.4, 'paint#1d3f8a', 0.006);
}

/** Le village endormi : maisons de travers, fenêtres allumées, petite église, cyprès de bord de scène. */
function village(k) {
  const tones = [['paint#5c7fb8', 'paint#7a3e26'], ['paint#8ba0b8', 'paint#23407c'], ['paint#c9a85a', 'paint#8f4a26'], ['paint#3f64a4', 'paint#2c2a5e'], ['paint#6f8a78', 'paint#8a5228']];
  [[-0.075, 1.3, 0.03, 0.021], [-0.03, 1.275, 0.028, 0.019], [0.012, 1.31, 0.034, 0.024], [0.062, 1.282, 0.03, 0.02], [0.105, 1.315, 0.032, 0.024], [0.148, 1.284, 0.028, 0.019], [0.19, 1.312, 0.034, 0.022], [0.235, 1.286, 0.03, 0.021], [0.272, 1.318, 0.03, 0.026], [-0.115, 1.332, 0.03, 0.023], [0.05, 1.345, 0.03, 0.026], [0.15, 1.348, 0.032, 0.027]].forEach(([u, y, w, h], i) => {
    const x = X(u), [wall, roof] = tones[i % 5], z = 0.0448, d = 0.024;
    k.add(wall, box(x - w / 2, y, z, x + w / 2, y + d, z + h));
    k.add(roof, i % 3 ? standing([[x - w * 0.58, z + h], [x + w * 0.58, z + h], [x + w * 0.4, z + h * 1.62], [x - w * 0.42, z + h * 1.58]], y - 0.002, d + 0.004, { bevel: 0.0012 }) : standing([[x - w * 0.58, z + h], [x + w * 0.58, z + h], [x + w * 0.05, z + h * 1.85]], y - 0.002, d + 0.004, { bevel: 0.0012 }));
    for (const s of i % 2 ? [-0.24, 0.22] : [0.02]) k.add('glow#ffc23c:3', box(x + s * w - 0.0027, y - 0.0008, z + h * 0.34, x + s * w + 0.0027, y + 0.0004, z + h * 0.74));
  });
  const x = X(0.02), y = 1.352;
  k.add('paint#7f96c0', box(x - 0.0085, y, 0.042, x + 0.0085, y + 0.017, 0.092));
  k.add(NAVY, spire([[0.0142, 0.092], [0.0074, 0.106], [0.0026, 0.132], [0, 0.142]], x, y + 0.0085));
  k.add('glow#ffc23c:3', box(x - 0.002, y - 0.0008, 0.072, x + 0.002, y + 0.0004, 0.083));
  // Le grand cyprès du tableau, à gauche : flammes de pâte.
  flame(k, X(-0.215), 1.318, 0.04, 0.17, 0.034, 5);
  flame(k, X(-0.165), 1.345, 0.04, 0.115, 0.024, 9);
}
/** Cyprès : une flamme noire et verte faite de longues touches torses. */
export function strands(x, y, z, h, r, seed = 1, n = 34) {
  const out = [[], [], []];
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996 + seed, t = (i + 0.5) / n, base = z + h * 0.56 * t, len = h * (0.44 + 0.025 * (i % 5)), bell = (q) => r * Math.sin(Math.PI * Math.min(1, 0.2 + 0.8 * q)) ** 0.85 * (1 - 0.45 * q) * 1.12;
    const pts = [0, 0.25, 0.5, 0.75, 1].map((u) => { const q = Math.min(1, (base - z + len * u) / h), e = a + 0.9 * u, R = bell(q) * (1 - 0.25 * u) * 0.86; return [x + R * Math.cos(e), y + R * Math.sin(e), base + len * u]; });
    out[i % 3].push(tube(pts, (u) => 0.0006 + r * 0.115 * Math.sin(Math.PI * Math.min(1, 0.12 + 0.88 * u)), { sides: 7, step: h * 0.05 }));
  }
  return out;
}
function flame(k, x, y, z, h, r, seed) {
  k.add('matte#10281c', turned([[r * 0.34, z], [r * 0.8, z + h * 0.16], [r * 0.78, z + h * 0.42], [r * 0.4, z + h * 0.74], [0, z + h * 0.97]], [x, y, 0], 18));
  strands(x, y, z, h, r, seed, 80).forEach((l, i) => k.add(['matte#24562e', 'matte#143528', 'matte#5d7a34'][i], ...l));
}

/** Au ras du jeu : murets, buissons, oliviers sur les couvercles. */
function garden(k) {
  const bush = (x, y, z, r, tone) => k.add(tone, roughen(ball3(x, y, z, r, { sz: 0.75, n: 18 }), r * 0.2, 150, x * 900));
  for (const [u, y, r, t] of [[-0.21, 0.745, 0.0075, 0], [-0.196, 0.757, 0.0095, 1], [-0.181, 0.748, 0.007, 2], [-0.205, 0.782, 0.0085, 1], [-0.19, 0.8, 0.0075, 0], [-0.21, 0.822, 0.0085, 2], [-0.022, 0.8, 0.006, 1], [0.02, 0.8, 0.006, 0], [0.104, 0.846, 0.0075, 1], [0.208, 0.864, 0.0085, 0], [0.196, 0.85, 0.006, 2], [0.116, 0.858, 0.0065, 2]]) bush(X(u), y, 0.0385 + r * 0.45, r * 0.9, ['matte#24502c', 'matte#3d5f28', 'matte#6d7a30'][t]);
  void cone3; void at3;
}
/** Bras de l'astre : il vient du fond, par-dessus les tournesols. */
function astre(k) {
  const { x, y, z } = ASTRE;
  k.add('brass', tube([[x, 1.226, 0.036], [x, 1.226, z + 0.082], [x, 1.19, z + 0.094], [x, 1.1, z + 0.078], [x, y + 0.03, z + 0.022], [x, y + 0.006, z + 0.006]], 0.0021, { sides: 12, step: 0.006 }));
  k.add('brass', turned([[0.009, 0.036], [0.009, 0.0385], [0.004, 0.0405]], [x, 1.226, 0], 24));
}
