// Le Fantôme de l'Opéra : voyants, lampes, et tout ce qui est maçonné — l'escalier de marbre, le théâtre et sa coupole de cuivre,
// la potence du lustre, le buffet du grand orgue, les draperies.
import * as THREE from 'three';
import { AXIS, LANE, LEFT, RIGHT, X } from '../../kit/cabinet.js';
import { arrow, bottomInserts, lamps, ringOf, rowOf, spot } from '../../kit/look.js';
import { V, ball3, box, cyl, hoop, plate, standing, tube, turned, unindexed } from '../../view/geo.js';
import { ccw } from '../../view/parts.js';
import { BUMPERS, LANDING, LOGE, LUSTRE, ORGAN, PIPES, STAGE, TRAP, build } from './plan.js';

export { build };
export const FLOOR = [0.2, 0.1, 0.09];
export const PRINT = [0.34, 0.1, 0.09];
export const FLIPPER = { cap: '#f5ecd9', band: '#8e1420', hub: 'brass', spinner: '#8e1420' };
export const DOMES = [[1, 0.72, 0.36], [1, 0.72, 0.36], [1, 0.72, 0.36]];
export const C = [AXIS, 0.415];
export const S = STAGE;
const MISSIONS = [0xff5a4a, 0xffd23c, 0xff9a3c, 0x4fd0c8, 0xb8a0ff, 0xfff0c8];
export const INSERTS = [
  arrow('orbite-g', -0.2, 0.556, 0.034, 0.7, 0xffc861), arrow('trappe', -0.15, 0.566, TRAP.x, TRAP.y, 0xb8a0ff), arrow('barque', -0.088, 0.574, X(-0.0925), 0.7, 0x4fd0c8),
  arrow('escalier', 0.006, 0.578, X(0.024), 0.63, 0xffffff), arrow('scene', 0.066, 0.575, S.x, 0.7, 0xff4a4a), arrow('cintres', 0.126, 0.568, X(0.17), 0.63, 0xffa040),
  arrow('orbite-d', 0.2, 0.556, 0.5265, 0.7, 0xffc861), arrow('loge', 0.196, 0.5, LOGE.x, 0.505, 0xff7a5a), arrow('orgue', -0.19, 0.508, ORGAN.x, ORGAN.y, 0xfff0b0),
  ...PIPES.map((q, i) => spot(`tuyau-${i + 1}`, 0.0545, q.y, 0xffe08a, 0.0058)),
  ...rowOf('coup', 3, [S.x - 0.016, 0.664], [S.x + 0.016, 0.664], 0xff4a4a, 0.0062),
  ...rowOf('rat', 3, [X(-0.206), 0.638], [X(-0.166), 0.642], 0xb8a0ff, 0.0055),
  ...rowOf('rive', 4, [X(-0.1235), 0.644], [X(-0.0615), 0.644], 0x4fd0c8, 0.0055),
  ...ringOf('mission', 6, C, 0.0985, 152, 28, MISSIONS, 0.0084),
  ...ringOf('bougie', 3, C, 0.076, 242, 298, 0xffd070, 0.0084),
  spot('cap', X(-0.098), 0.378, 0xff5a4a), spot('extra', X(0.098), 0.378, 0xffd23c),
  ...bottomInserts(0xffd890, 0xffb050),
];
/** Globes de gaz : [x, y, hauteur du globe]. */
export const GLOBES = [[X(-0.234), 0.632, 0.052], [X(0.234), 0.632, 0.052], [X(-0.012), 0.654, 0.062], [X(0.0535), 0.694, 0.1], [X(0.1235), 0.694, 0.1], [X(-0.152), 0.668, 0.06]];
const TIP = [AXIS, LANDING.y, 0.2265];
export const HANGER = TIP;
export const LAMPS = lamps({
  tint: [1, 0.66, 0.34], cold: [0.5, 0.6, 1],
  general: [
    [0.543, 0.396], [X(0.17), 0.985], [X(0.02), 1.135], { at: [X(-0.19), 1.06, 0.022], power: 0.02, bare: true }, [X(0.09), 0.9], [X(0.205), 0.965], { at: [X(-0.045), 0.9, 0.022], power: 0.016, bare: true },
    ...GLOBES.map(([x, y, z]) => ({ at: [x, y, z], color: [1, 0.7, 0.38], power: 0.0044, bare: true })),
    { at: [X(-0.18), 1.3, 0.12], color: [1, 0.62, 0.3], power: 0.02, bare: true }, { at: [X(0.2), 1.3, 0.12], color: [1, 0.62, 0.3], power: 0.02, bare: true },
    { at: [S.x, 0.735, 0.044], color: [1, 0.72, 0.4], power: 0.003, bare: true },
  ],
  bumpers: BUMPERS.map(([x, y]) => ({ at: [x, y, 0.052], color: [1, 0.7, 0.38], power: 0.022 })),
  mood: [
    { at: [LUSTRE.x, LUSTRE.y, 0.2], color: [1, 0.74, 0.42], power: 0.05 },
    { at: [X(-0.1), 0.83, 0.05], color: [0.2, 0.75, 0.72], power: 0.004 },
    { at: [X(-0.17), 0.79, 0.06], color: [1, 0.55, 0.2], power: 0.004 },
  ],
});

const GOLD = 'metal#e2aa4a', OLD = 'aged#b98a3a', MARBLE = 'stone#efe6d6', VEIN = 'stone#b7a596', ROSE = 'stone#b8705c', VELVET = 'matte#8a1220', DEEP = 'matte#4c0a14', COPPER = 'stone#5fa58c', NIGHT = 'matte#1a1014';

/** Bouées : tambours de velours à passementerie ; le masque est posé sur le globe. */
export const bumper = (k, [x, y], i, z) => {
  k.add('brass', turned([[0.0325, 0], [0.0325, 0.0014], [0.029, 0.003], [0.02, 0.0036]], [x, y, z], 44));
  k.add(['paint#8e1420', 'paint#16504c', 'paint#3a2350'][i], turned([[0.019, 0.003], [0.0205, 0.007], [0.0205, 0.031]], [x, y, z], 44));
  for (let j = 0; j < 12; j++) { const a = (j / 12) * Math.PI * 2; k.add(GOLD, tube([[x + 0.0208 * Math.cos(a), y + 0.0208 * Math.sin(a), z + 0.008], [x + 0.0212 * Math.cos(a), y + 0.0212 * Math.sin(a), z + 0.027]], 0.0011, { sides: 6 })); }
  k.add(GOLD, turned([[0.0262, 0.0365], [0.0276, 0.0385], [0.0276, 0.0405], [0.0245, 0.0425], [0.0225, 0.0425]], [x, y, z], 48));
  for (let j = 0; j < 16; j++) { const a = (j / 16) * Math.PI * 2; k.add(OLD, ball3(x + 0.0272 * Math.cos(a), y + 0.0272 * Math.sin(a), z + 0.0354, 0.0023, { n: 9, sz: 1.3 })); }
};

export function parts(k, table) {
  stairs(k, table);
  theatre(k);
  gaslight(k);
  organ(k);
  box5(k);
  flies(k, table);
  cave(k);
  hall(k);
}

/** Le grand escalier : des marches de marbre sous la gouttière, un tapis rouge, deux balustrades, un palier rond. */
function stairs(k, table) {
  const t = table.ramps.escalier, P = (i) => t.point(i), side = (i, d) => [t.p[3 * i] + d * t.s[3 * i], t.p[3 * i + 1] + d * t.s[3 * i + 1]];
  const every = 3;
  for (let i = 6; i + every < t.n - 2; i += every) {
    const h = t.halfAt(i) - 0.0004, z = P(i)[2] - 0.0014, low = Math.max(0.0004, z - 0.0085), q = [side(i, -h), side(i, h), side(i + every, h), side(i + every, -h)];
    if (z < 0.002) continue;
    k.add(MARBLE, plate(ccw(q), low, z - low, { bevel: 0.0005 }));
    const c = [side(i, -h * 0.52), side(i, h * 0.52), side(i + every, h * 0.52), side(i + every, -h * 0.52)];
    k.add('matte#9c1626', plate(ccw(c), z, 0.0007, { bevel: 0.0002 }));
    k.add(GOLD, tube([[...side(i, -h * 0.56), z + 0.001], [...side(i, h * 0.56), z + 0.001]], 0.0006, { sides: 5 }));
  }
  for (const s of [-1, 1]) {
    const line = [];
    for (let i = 8; i < t.n - 4; i += 2) { const d = s * (t.halfAt(i) + 0.0046); line.push([...side(i, d), P(i)[2] + 0.0235]); }
    k.add(ROSE, tube(line, 0.0021, { sides: 9, step: 0.004 }));
    const foot = line.map(([x, y, z]) => [x, y, Math.max(0.002, z - 0.0195)]);
    k.add(MARBLE, tube(foot, 0.0019, { sides: 8, step: 0.004 }));
    for (let j = 1; j < line.length - 1; j += 1) { const [x, y, z] = line[j], b = Math.max(0.003, z - 0.0185); k.add(MARBLE, turned([[0.0009, 0], [0.0017, 0.004], [0.0008, 0.0095], [0.0013, 0.0165]], [x, y, b], 9)); }
    // Pilastre du départ.
    const [x, y] = line[0];
    k.add(MARBLE, box(x - 0.0034, y - 0.0034, 0, x + 0.0034, y + 0.0034, 0.034));
    k.add(GOLD, turned([[0.0052, 0.034], [0.0052, 0.0358], [0.003, 0.037], [0, 0.0372]], [x, y, 0], 20));
  }
  const L = LANDING, z = L.z - 0.0045;
  k.add(MARBLE, turned([[0, z - 0.0135], [0.02, z - 0.0135], [0.033, z - 0.008], [0.037, z - 0.006], [0.037, z - 0.0012], [0.035, z], [0, z]], [L.x, L.y + 0.012, 0], 60));
  k.add(GOLD, turned([[0.0373, z - 0.0052], [0.0382, z - 0.0036], [0.0373, z - 0.002]], [L.x, L.y + 0.012, 0], 60));
  k.add(ROSE, turned([[0.0062, 0], [0.0062, 0.004], [0.0046, 0.006], [0.0042, 0.07], [0.0058, 0.0745], [0.0085, 0.0868]], [L.x, 0.966, 0], 26));
}

/** Le théâtre : l'avant-scène dorée, et sur son toit la coupole de cuivre du palais Garnier, Apollon et sa lyre au sommet. */
function theatre(k) {
  const x = S.x, w = S.half, y0 = S.front - 0.006, y1 = S.back + 0.002, H = 0.085;
  k.add(DEEP, box(x - w - 0.0008, y0 + 0.004, 0.05, x - w + 0.0016, y1, H), box(x + w - 0.0016, y0 + 0.004, 0.05, x + w + 0.0008, y1, H));
  k.add(MARBLE, box(x - w - 0.003, y0, H, x + w + 0.003, y1, H + 0.0035));
  k.add(MARBLE, box(x - w - 0.004, y1 - 0.003, 0.036, x + w + 0.004, y1, H));
  // Colonnes jumelles et entablement.
  for (const s of [-1, 1]) {
    for (const d of [0.0005, 0.0085]) {
      const c = x + s * (w + 0.0005 - d);
      if (d > 0.005) continue;
      k.add(ROSE, turned([[0.0036, 0.036], [0.0036, 0.039], [0.0027, 0.041], [0.0025, 0.066], [0.0036, 0.069], [0.0036, 0.071]], [c, y0 - 0.0005, 0], 20));
      k.add(GOLD, turned([[0.0036, 0.069], [0.0044, 0.0735], [0.0044, 0.0755]], [c, y0 - 0.0005, 0], 20));
    }
  }
  // Cadre de scène : linteau cintré, or sur or.
  const arch = [[x - w - 0.004, H], [x - w - 0.004, 0.0735], [x - w + 0.004, 0.0705]];
  for (let i = 0; i <= 16; i++) { const u = -1 + (2 * i) / 16; arch.push([x + u * (w - 0.004), 0.0555 + 0.0075 * (1 - u * u)]); }
  arch.push([x + w - 0.004, 0.0705], [x + w + 0.004, 0.0735], [x + w + 0.004, H]);
  k.add(GOLD, standing(arch, y0 - 0.003, 0.0055, { bevel: 0.0009 }));
  k.add(MARBLE, box(x - w - 0.006, y0 - 0.005, H - 0.0005, x + w + 0.006, y0 + 0.006, H + 0.004));
  for (let i = 0; i < 9; i++) { const u = -1 + i / 4; k.add(i % 2 ? OLD : GOLD, ball3(x + u * (w - 0.002), y0 - 0.0036, 0.078, 0.0021, { n: 10 })); }
  // Cartouche et masque de théâtre au milieu.
  k.add('paint#8e1420', ball3(x, y0 - 0.0045, 0.0705, 0.0066, { sy: 0.35, sz: 0.85, n: 22 }));
  k.add(GOLD, hoop(x, y0 - 0.0052, 0.0705, 0.0062, 0.0009, 'y', { n: 26 }), tube([[x - 0.0024, y0 - 0.0072, 0.0732], [x - 0.0034, y0 - 0.0074, 0.0705], [x - 0.0014, y0 - 0.0076, 0.0675], [x + 0.0014, y0 - 0.0076, 0.0675], [x + 0.0034, y0 - 0.0074, 0.0705], [x + 0.0024, y0 - 0.0072, 0.0732]], 0.0006, { step: 0.0008, sides: 6 }), ...[-0.0009, 0, 0.0009].map((d) => tube([[x + d, y0 - 0.0074, 0.0678], [x + d, y0 - 0.0072, 0.073]], 0.0003, { sides: 5 })));
  // Attique, puis coupole basse de cuivre vert, nervures d'or.
  const cy = 0.779, R = 0.0335;
  k.add(MARBLE, box(x - 0.0355, 0.744, H + 0.003, x + 0.0355, 0.8145, H + 0.0085));
  k.add(ROSE, turned([[R, H + 0.0085], [R, H + 0.0125]], [x, cy, 0], 60));
  k.add(GOLD, turned([[R, H + 0.012], [R + 0.0014, H + 0.0132], [R, H + 0.0146]], [x, cy, 0], 60));
  const dome = Array.from({ length: 11 }, (_, i) => { const a = (i * Math.PI) / 20; return [(R - 0.0015) * Math.cos(a) + 0.0001, H + 0.0142 + 0.0185 * Math.sin(a)]; });
  k.add(COPPER, turned(dome, [x, cy, 0], 60));
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; k.add(OLD, tube(dome.slice(0, 10).map(([r, h]) => [x + (r + 0.0003) * Math.cos(a), cy + (r + 0.0003) * Math.sin(a), h]), 0.0008, { sides: 6 })); }
  k.add(GOLD, turned([[0.0062, H + 0.0315], [0.0068, H + 0.0335], [0.0045, H + 0.036], [0, H + 0.0365]], [x, cy, 0], 30));
  // Apollon lève sa lyre.
  const z = H + 0.036;
  k.add(GOLD, turned([[0.0034, 0], [0.0028, 0.005], [0.002, 0.009], [0.0026, 0.0125], [0.0012, 0.0148]], [x, cy, z], 16), ball3(x, cy, z + 0.0166, 0.0018, { n: 12 }), tube([[x - 0.0022, cy, z + 0.012], [x - 0.003, cy, z + 0.017], [x - 0.0012, cy, z + 0.0215]], 0.0008, { step: 0.001, sides: 6 }), tube([[x + 0.0022, cy, z + 0.012], [x + 0.0032, cy, z + 0.017], [x + 0.0012, cy, z + 0.0215]], 0.0008, { step: 0.001, sides: 6 }));
  k.add(GOLD, tube([[x - 0.0026, cy, z + 0.0288], [x - 0.0034, cy, z + 0.0255], [x, cy, z + 0.0215], [x + 0.0034, cy, z + 0.0255], [x + 0.0026, cy, z + 0.0288]], 0.0007, { step: 0.001, sides: 6 }), tube([[x - 0.003, cy, z + 0.0275], [x + 0.003, cy, z + 0.0275]], 0.0005, { sides: 5 }));
  // Rampe de feux au ras des planches.
  for (let i = 0; i < 5; i++) k.add('glow#ffc070', ball3(x - 0.024 + i * 0.012, S.back - 0.022, 0.0335, 0.0019, { n: 10 }));
}

/** Candélabres : tiges de bronze, globes d'opale. */
function gaslight(k) {
  GLOBES.forEach(([x, y, z], i) => {
    const foot = i === 3 || i === 4 ? 0.0895 : i === 5 ? 0.039 : 0.0;
    k.add(foot ? 'brass' : OLD, turned([[0.0052, foot], [0.0052, foot + 0.0025], [0.0024, foot + 0.005], [0.0016, (foot + z) / 2], [0.0026, z - 0.009], [0.0042, z - 0.0062], [0.0036, z - 0.0052]], [x, y, 0], 18));
    k.add('glow#ffcf8a', ball3(x, y, z, 0.0062, { n: 20 }));
    k.add('brass', turned([[0.0024, z + 0.0055], [0.0012, z + 0.0072], [0.0016, z + 0.0085], [0, z + 0.0095]], [x, y, 0], 12));
  });
}

/** Buffet de l'orgue sur le flanc : cinq bouches à hauteur de bille, et au fond le grand jeu de montre. */
function organ(k) {
  PIPES.forEach(({ y }, i) => {
    const h = 0.0425 - i * 0.003, x = LEFT + 0.0066;
    k.add('metal#d8b878', turned([[0.0052, 0.002], [0.0055, 0.0032], [0.0055, h], [0.0047, h + 0.0004], [0.0047, h - 0.004]], [x, y, 0], 24));
    k.add(NIGHT, turned([[0.0046, h - 0.003], [0, h - 0.003]], [x, y, 0], 20));
  });
  k.add('walnut', box(LEFT + 0.0002, PIPES[0].y - 0.0135, 0.0, LEFT + 0.0022, PIPES[4].y + 0.0135, 0.0335));
}

/** La loge n° 5 : balcon galbé, coussin de velours, rideaux tirés. */
function box5(k) {
  const { x, y0, y1 } = LOGE, a = x + 0.0028, b = RIGHT + 0.001, z = 0.0315;
  k.add(DEEP, box(a, y0 - 0.002, 0, b, y1 + 0.002, z));
  k.add(GOLD, box(a - 0.001, y0 - 0.003, z, b, y1 + 0.003, z + 0.0022));
  const rail = Array.from({ length: 21 }, (_, i) => { const t = i / 20; return [a + 0.0012 - 0.0032 * Math.sin(Math.PI * t), y0 - 0.002 + (y1 - y0 + 0.004) * t, z + 0.0098]; });
  k.add(VELVET, tube(rail, 0.0023, { sides: 10 }));
  for (let i = 1; i < 20; i += 2) k.add(GOLD, turned([[0.0008, 0], [0.0016, 0.0024], [0.0008, 0.0062]], [rail[i][0], rail[i][1], z + 0.0018], 9));
  k.add(VELVET, box(b - 0.0035, y0, z + 0.002, b - 0.001, y1, z + 0.0125));
}

/** Les cintres : la potence du lustre, son treuil, et les contrepoids pendus sous la passerelle. */
function flies(k, table) {
  const [x, y, z] = TIP;
  for (const s of [-1, 1]) k.add(OLD, tube([[x + s * 0.03, 1.426, 0.268], [x + s * 0.021, 1.25, 0.2655], [x + s * 0.008, 1.02, 0.2455], [x, y, z + 0.0035]], 0.0024, { step: 0.012, sides: 10 }));
  for (let i = 0; i < 7; i++) { const t = 0.12 + i * 0.12, q = 1.426 - (1.426 - 1.0) * t, w = 0.03 - 0.021 * t, h = 0.2675 - 0.024 * t * t; k.add(OLD, tube([[x - w, q, h], [x + w, q - 0.018, h - 0.001]], 0.0013, { sides: 7 }), tube([[x + w, q, h], [x - w, q - 0.018, h - 0.001]], 0.0013, { sides: 7 })); }
  k.add('brass', cyl(x, y, z + 0.004, 0.0062, 0.0062, 0.005, { axis: 'x', n: 28 }), hoop(x - 0.0025, y, z + 0.004, 0.0062, 0.0011, 'x'), hoop(x + 0.0025, y, z + 0.004, 0.0062, 0.0011, 'x'));
  const t = table.ramps.cintres;
  for (const [f, s, l] of [[0.44, 1, 0.034], [0.49, -1, 0.042], [0.545, 1, 0.038], [0.6, 1, 0.03]]) {
    const i = Math.round(f * (t.n - 1)), [a, b, c] = t.point(i), px = a + s * 0.0185 * t.s[3 * i], py = b + s * 0.0185 * t.s[3 * i + 1];
    k.add('matte#8d7a55', tube([[px, py, c + 0.0175], [px, py, c - l + 0.012]], 0.0011, { sides: 6 }));
    k.add('matte#b9a27a', turned([[0.0014, 0.014], [0.0036, 0.0118], [0.0054, 0.004], [0.0046, 0.0004], [0, 0]], [px, py, c - l], 18));
  }
}

/** Les dessous : l'arche de pierre de la trappe, et ses cierges au bord du lac. */
function cave(k) {
  const y = 0.667, z = 0.039, x = X(-0.187);
  for (let i = 0; i < 9; i++) { const a0 = Math.PI * (1 - i / 9) - 0.02, a1 = Math.PI * (1 - (i + 1) / 9) + 0.02, q = (a, r) => [x + r * Math.cos(a), z + r * 0.78 * Math.sin(a)]; k.add(i % 2 ? 'stone#6a625c' : 'stone#7d746c', standing([q(a1, 0.021), q(a0, 0.021), q(a0, 0.0315), q(a1, 0.0315)].reverse(), y, 0.012, { bevel: 0.0008 })); }
  for (const [u, v, h] of [[-0.217, 0.738, 0.02], [-0.207, 0.744, 0.013], [-0.196, 0.739, 0.025], [-0.17, 0.733, 0.016], [-0.161, 0.727, 0.022]]) candle(k, X(u), v, z, h);
}
export const candle = (k, x, y, z, h) => {
  k.add('paint#efe3c4', turned([[0.0034, 0], [0.0029, 0.0014], [0.0024, 0.003], [0.0023, h], [0.0015, h + 0.0006], [0, h]], [x, y, z], 12));
  k.add('glow#ffb24a:3', turned([[0, h + 0.0004], [0.0014, h + 0.003], [0.0009, h + 0.006], [0, h + 0.0092]], [x, y, z], 10));
};

/** Un pan de velours à plis : profil sinueux tiré vers le bas. `edge(t)` : bord intérieur, de haut en bas. */
function drape(x0, edge, y, z0, z1, folds, depth) {
  const NU = folds * 8, NV = 22, pos = [], uv = [], idx = [];
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
    const v = j / NV, u = i / NU, x = x0 + (edge(v) - x0) * u, d = depth * (0.55 + 0.45 * v) * Math.sin(u * folds * Math.PI * 2);
    const p = V(x, y - d, z1 + (z0 - z1) * v + 0.004 * Math.sin(u * folds * Math.PI * 2 + 1) * v);
    pos.push(p.x, p.y, p.z); uv.push(u, v);
    if (i < NU && j < NV) { const a = j * (NU + 1) + i; idx.push(a, a + NU + 1, a + 1, a + 1, a + NU + 1, a + NU + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(x0 < edge(0.5) ? idx : idx.reverse());
  g.computeVertexNormals();
  return g;
}

/** Tuyaux du grand orgue du fond : [x, y, z du pied, rayon, hauteur, rang de la note]. */
export const FACADE = (() => {
  const out = [], tower = (u, n, r, h, dy) => { for (let i = 0; i < n; i++) { const d = i - (n - 1) / 2; out.push([X(u + d * r * 2.12), 1.378 + dy + 0.5 * Math.abs(d) * r, 0.074, r, h - Math.abs(d) * r * 2.4, Math.abs(Math.round(d + out.length)) % 5]); } };
  tower(-0.112, 5, 0.0083, 0.135, -0.008); tower(-0.0635, 5, 0.0044, 0.082, 0.004); tower(0, 7, 0.0088, 0.158, -0.014); tower(0.0635, 5, 0.0044, 0.082, 0.004); tower(0.112, 5, 0.0083, 0.135, -0.008);
  return out;
})();
/** Le fond : le buffet de l'orgue entre deux grandes draperies, sur un parterre de marbre. */
function hall(k) {
  const L = LEFT + 0.002, R = LANE.right - 0.002, c = AXIS;
  k.add(VEIN, box(L, 1.227, 0.036, R, 1.432, 0.0385));
  for (let i = 0; i < 3; i++) k.add(MARBLE, box(c - 0.165 + i * 0.008, 1.3 + i * 0.012, 0.038 + i * 0.006, c + 0.165 - i * 0.008, 1.43, 0.0445 + i * 0.006));
  // Buffet de noyer, moulures d'or.
  k.add('walnut', box(c - 0.146, 1.358, 0.056, c + 0.146, 1.43, 0.074));
  for (const z of [0.0585, 0.0725]) k.add(GOLD, tube([[c - 0.147, 1.3565, z], [c + 0.147, 1.3565, z]], 0.0012, { sides: 7 }));
  for (let i = 0; i < 11; i++) k.add('wood#5a2f18', box(c - 0.135 + i * 0.0252, 1.3558, 0.0605, c - 0.117 + i * 0.0252, 1.359, 0.0705));
  k.add('wood#4a2412', box(c - 0.146, 1.412, 0.074, c + 0.146, 1.43, 0.17));
  for (const u of [-0.146, -0.0865, -0.0405, 0.0405, 0.0865, 0.146]) { k.add('walnut', box(c + u - 0.0035, 1.37, 0.074, c + u + 0.0035, 1.42, 0.205)); k.add(GOLD, turned([[0.004, 0.205], [0.0056, 0.208], [0.003, 0.212], [0.0042, 0.217], [0, 0.224]], [c + u, 1.392, 0], 18)); }
  for (const [u, w, z] of [[-0.116, 0.029, 0.2145], [0, 0.0375, 0.238], [0.116, 0.029, 0.2145]]) {
    const top = [[c + u - w, z - 0.009], [c + u + w, z - 0.009], [c + u + w, z - 0.004]];
    for (let i = 0; i <= 14; i++) { const a = (i / 14) * Math.PI; top.push([c + u + w * Math.cos(a), z - 0.004 + 0.014 * Math.sin(a)]); }
    k.add('walnut', standing(top, 1.372, 0.05, { bevel: 0.0012 }));
    k.add(GOLD, tube(top.slice(3).map(([a, b]) => [a, 1.3712, b]), 0.0014, { sides: 7 }), ball3(c + u, 1.392, z + 0.0135, 0.0036, { n: 14 }));
  }
  // Draperies de part et d'autre, retenues par une embrasse.
  const tie = (v) => (v < 0.62 ? 1 - 0.62 * Math.sin((v / 0.62) * Math.PI * 0.5) ** 2 : 0.38 + 0.2 * ((v - 0.62) / 0.38));
  k.add(VELVET, drape(L, (v) => L + 0.012 + 0.118 * tie(v), 1.352, 0.039, 0.268, 6, 0.0052), drape(R, (v) => R - 0.012 - 0.118 * tie(v), 1.352, 0.039, 0.268, 6, 0.0052));
  for (const [x, s] of [[L + 0.03, 1], [R - 0.03, -1]]) { k.add(GOLD, tube([[x - s * 0.03, 1.352, 0.13], [x, 1.342, 0.1235], [x + s * 0.028, 1.35, 0.1275]], 0.0024, { step: 0.004, sides: 8 }), turned([[0.0014, 0.012], [0.0034, 0.009], [0.0026, 0.0075], [0.0036, 0]], [x + s * 0.014, 1.341, 0.107], 14)); }
  // Lambrequin.
  for (let i = 0; i < 9; i++) { const w = (R - L) / 9, a = L + i * w, pts = [[a, 0.284]]; for (let j = 0; j <= 10; j++) pts.push([a + (w * j) / 10, 0.262 - 0.0155 * Math.sin((j / 10) * Math.PI)]); pts.push([a + w, 0.284]); k.add(i % 2 ? 'matte#7c101d' : VELVET, standing(pts, 1.34, 0.003, { bevel: 0.0006 })); k.add(GOLD, tube(pts.slice(1, -1).map(([p, q]) => [p, 1.3395, q]), 0.0012, { sides: 6 })); }
  k.add(GOLD, tube([[L, 1.339, 0.284], [R, 1.339, 0.284]], 0.0022, { sides: 9 }));
  // Bustes de compositeurs sur leurs gaines.
  for (const [u, h] of [[-0.205, 0.03], [0.232, 0.03]]) { const x = X(u), y = 1.272; k.add(ROSE, turned([[0.0125, 0.038], [0.0125, 0.0415], [0.0085, 0.044], [0.0095, 0.044 + h], [0.013, 0.047 + h], [0.013, 0.05 + h]], [x, y, 0], 30)); const z = 0.05 + h; k.add(MARBLE, turned([[0.0065, 0], [0.005, 0.004], [0.009, 0.0085], [0.0105, 0.013], [0.0045, 0.018], [0.0036, 0.022]], [x, y, z], 26), ball3(x, y - 0.0008, z + 0.0285, 0.0066, { sz: 1.22, n: 22 }), ball3(x, y + 0.002, z + 0.0315, 0.0072, { sz: 0.95, n: 20 }), ball3(x, y - 0.0072, z + 0.0275, 0.0014, { sz: 1.5, n: 10 })); }
}
void cyl; void unindexed;
