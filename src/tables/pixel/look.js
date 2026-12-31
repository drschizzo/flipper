// Une pièce de plus : voyants, lampes, la borne, le monnayeur, le labyrinthe de tubes, les plateformes, la mascotte en cubes.
import * as THREE from 'three';
import { ARCH, AXIS, LANE, LEFT, X } from '../../kit/cabinet.js';
import { arrow, bottomInserts, lamps, ringOf, rowOf, spot } from '../../kit/look.js';
import { ball3, box, cyl, hoop, standing, tube, turned } from '../../view/geo.js';
import { BAY, BUMPERS, CAB, COIN, EXITS, MANETTE, NODES, STAGE, TUNNEL, build } from './plan.js';
import { TINTS, pixels, size } from './sprites.js';
import { Track } from '../../physics/track.js';

export { build };
export const FLOOR = [0.07, 0.06, 0.13];
export const PRINT = [0.2, 0.17, 0.26];
export const FLIPPER = { cap: '#f3f0e6', band: '#e52b86', hub: 'chrome', spinner: '#ffcb1f' };
export const DOMES = [[1, 0.08, 0.1], [1, 0.72, 0.06], [0.08, 0.55, 1]];
export const C = [TUNNEL.x, TUNNEL.y];
export const INK = 'paint#0d0b14', CREAM = 'paint#efe9da', CY = 'paint#18c4d6', MA = 'paint#e52b86', YE = 'paint#ffcb1f', OR = 'paint#ff7f1e', VI = 'paint#5a2fc0';
const MISSIONS = [0xff7f1e, 0x18c4d6, 0x5a7dff, 0xffcb1f, 0xff4a4a, 0xd05aff];
export const INSERTS = [
  arrow('orbite-g', -0.2235, 0.6, 0.034, 0.75, 0x18d4e6), arrow('vaisseau', -0.163, 0.606, BAY.x, 0.7, 0x55e070), arrow('fente', -0.079, 0.607, COIN.x, COIN.y, 0xffcb1f), arrow('brique', 0.006, 0.61, X(0.006), 0.7, 0xff7f1e),
  arrow('echelle', 0.105, 0.6, X(0.105), 0.64, 0xff3f90), arrow('manette', 0.166, 0.594, X(0.18), 0.64, 0xff4a4a), arrow('orbite-d', 0.2235, 0.6, 0.5265, 0.75, 0x18d4e6),
  ...ringOf('mission', 6, C, 0.0705, 168, 12, MISSIONS, 0.0078),
  ...ringOf('joueur', 3, C, 0.0705, 240, 300, 0xffffff, 0.0066),
  spot('cap', X(-0.118), 0.405, 0xffe08a), spot('extra', X(0.118), 0.405, 0xff4a5a),
  ...['g', 'm', 'd'].map((k, i) => spot(`porte-${i + 1}`, [X(-0.176), EXITS.m[0], X(0.003)][i], [0.873, 0.835, 0.862][i], 0xffe9a0, 0.0066)),
  ...rowOf('bouton', 3, [0.5075, 0.5275], [0.5075, 0.4615], [0xff3a3a, 0xffcb1f, 0x35c4ff], 0.0062),
  ...bottomInserts(0x7fe8f0, 0xffd070),
];
export const LAMPS = lamps({
  tint: [1, 0.76, 0.56], cold: [0.56, 0.5, 1.05],
  general: [
    [X(-0.234), 0.625], [X(0.236), 0.628], [X(0.074), 0.64], [X(-0.2), 0.978], [X(0.03), 0.93], [X(0.16), 1.02], [0.543, 0.396], [X(-0.235), 0.4], [0.36, 1.13],
    { at: [X(-0.085), 0.89, 0.07], color: [1, 0.8, 0.6], power: 0.014, bare: true }, { at: [X(-0.05), 1.27, 0.06], color: [0.5, 0.6, 1], power: 0.012, bare: true }, { at: [X(-0.24), 1.3, 0.12], color: [1, 0.35, 0.7], power: 0.012, bare: true }, { at: [X(0.27), 1.3, 0.12], color: [0.3, 0.75, 1], power: 0.012, bare: true },
  ],
  bumpers: BUMPERS.flatMap(([x, y], i) => [0.5, 2.6, 4.7].map((a) => ({ at: [x + 0.033 * Math.cos(a), y + 0.033 * Math.sin(a), 0.04], color: DOMES[i], power: 0.009 }))),
  mood: [
    { at: [CAB.x, CAB.y - 0.028, 0.115], color: [0.35, 0.8, 1], power: 0.016 }, { at: [CAB.x, CAB.y - 0.016, 0.03], color: [1, 0.3, 0.15], power: 0.006 },
    { at: [NODES[0][0], 0.905, 0.05], color: [0.2, 0.4, 1], power: 0.014 }, { at: [X(-0.175), 0.86, 0.045], color: [0.2, 0.4, 1], power: 0.008 },
    { at: [X(0.02), 1.2, 0.09], color: [1, 0.25, 0.6], power: 0.018 }, { at: [BAY.x, 0.78, 0.05], color: [0.3, 1, 0.5], power: 0.006 },
  ],
});

/** Dessin en cubes, debout, face aux batteurs : bas au milieu en (x, y, z), arête `s`, `deep` cubes d'épaisseur. */
export function cubes(k, name, x, y, z, s, deep = 2, kind = 'paint') {
  const [w] = size(name), g = s * 0.035;
  for (const [i, j, c] of pixels(name)) for (let d = 0; d < deep; d++) { const x0 = x + (i - w / 2) * s; k.add(`${kind}${TINTS[c]}`, box(x0 + g, y + d * s + g, z + j * s + g, x0 + s - g, y + (d + 1) * s - g, z + (j + 1) * s - g)); }
}
/** Baguette à coins francs : un tronçon par côté, une bille à chaque angle (`tube` arrondirait les angles). */
export const rod = (pts, r, { closed = false, sides = 9 } = {}) => {
  const l = closed ? [...pts, pts[0]] : pts, out = [];
  for (let i = 1; i < l.length; i++) out.push(tube([l[i - 1], l[i]], r, { sides }));
  for (const [x, y, z] of closed ? pts : pts.slice(1, -1)) out.push(ball3(x, y, z, r, { n: 10 }));
  return out;
};
/** Bouées : gros boutons de pupitre, collerette chromée. */
export const bumper = (k, [x, y], i, z) => {
  k.add(INK, turned([[0.0315, 0], [0.0315, 0.0016], [0.029, 0.0032], [0.0215, 0.0036]], [x, y, z], 48));
  k.add('chrome', hoop(x, y, z + 0.0034, 0.0302, 0.0011, 'z', { n: 48 }));
  k.add([['paint#e8263a'], ['paint#ffcb1f'], ['paint#2a5bd8']][i][0], turned([[0.0195, 0.003], [0.0212, 0.006], [0.0212, 0.0335], [0.0205, 0.036]], [x, y, z], 48));
  for (let j = 0; j < 12; j++) { const a = (j * Math.PI) / 6; k.add(INK, box(x + 0.0205 * Math.cos(a) - 0.0016, y + 0.0205 * Math.sin(a) - 0.0016, z + 0.008, x + 0.0205 * Math.cos(a) + 0.0016, y + 0.0205 * Math.sin(a) + 0.0016, z + 0.0315)); }
  k.add('chrome', turned([[0.0208, 0.0355], [0.0255, 0.0375], [0.0262, 0.0405], [0.0225, 0.043]], [x, y, z], 48));
};

export function parts(k) {
  borne(k);
  monnayeur(k);
  tubes(k);
  pupitre(k);
  plateformes(k);
  arriere(k);
}
/** Profil d'un flanc de borne : [recul depuis la façade, hauteur]. */
export const FLANK = [[0.002, 0.001], [0.002, 0.058], [-0.011, 0.066], [-0.0125, 0.0725], [0.0155, 0.086], [0.0275, 0.133], [0.0035, 0.1385], [0.0015, 0.158], [0.056, 0.158], [0.056, 0.001]];
/** Plaque verticale dans le plan y–z, épaisse en x. */
const flank = (pts, x, t) => { const s = new THREE.Shape(); pts.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b))); return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }).rotateY(Math.PI / 2).translate(x - AXIS, 0, -CAB.y); };
/** L'écran : milieu, inclinaison ; `live.js` y pose l'image. */
export const SCREEN = { y: CAB.y + 0.0232, z: 0.1105, w: 0.0625, h: 0.0405, tilt: Math.atan2(0.012, 0.047) };
export const MARQUEE = { y: CAB.y + 0.0036, z: 0.1482, w: 0.066, h: 0.0152 };
function borne(k) {
  const { x, y, w } = CAB, L = x - w / 2, R = x + w / 2, t = 0.0045;
  // Stratifié noir, chant de plastique jaune, bandes de couleur sur les flancs.
  for (const [a, out] of [[L, L - 0.0003], [R - t, R - 0.0003]]) {
    k.add('paint#14111f', flank(FLANK, a, t));
    k.add(YE, ...rod(FLANK.map(([q, z]) => [a + t / 2, y + q, z]), 0.0025, { closed: true }));
    for (const [c, z0] of [['paint#e52b86', 0.02], ['paint#ff7f1e', 0.031], ['paint#ffcb1f', 0.042], ['paint#18c4d6', 0.053]]) k.add(c, flank([[0.004, z0], [0.054, z0 + 0.05], [0.054, z0 + 0.0585], [0.004, z0 + 0.0085]], out, 0.0006));
  }
  const l = L + t, r = R - t;
  k.add('paint#1a1626', box(l, y + 0.006, 0.001, r, y + 0.054, 0.058), box(l, y + 0.046, 0.05, r, y + 0.054, 0.156), box(l, y + 0.003, 0.156, r, y + 0.055, 0.158));
  // Porte à monnaie : tôle, deux fentes rouges, serrure.
  k.add('metal#4a4c55', box(x - 0.0235, y + 0.0035, 0.008, x + 0.0235, y + 0.006, 0.0535));
  k.add('chrome', ...rod([[x - 0.0235, y + 0.0032, 0.008], [x + 0.0235, y + 0.0032, 0.008], [x + 0.0235, y + 0.0032, 0.0535], [x - 0.0235, y + 0.0032, 0.0535]], 0.0011, { closed: true }));
  for (const s of [-1, 1]) { k.add(INK, box(x + s * 0.0115 - 0.0075, y + 0.0022, 0.027, x + s * 0.0115 + 0.0075, y + 0.0036, 0.047)); k.add('glow#ff2a1a:3', box(x + s * 0.0115 - 0.0052, y + 0.0016, 0.0325, x + s * 0.0115 + 0.0052, y + 0.0024, 0.0445)); k.add(INK, box(x + s * 0.0115 - 0.0007, y + 0.001, 0.0345, x + s * 0.0115 + 0.0007, y + 0.0018, 0.0425)); k.add('steel', box(x + s * 0.0115 - 0.006, y + 0.0014, 0.0135, x + s * 0.0115 + 0.006, y + 0.0036, 0.0215)); }
  k.add('brass', cyl(x, y + 0.0028, 0.0245, 0.002, 0.002, 0.0016, { axis: 'y', n: 16 }));
  // Pupitre incliné : filets, manche, trois boutons.
  const deck = (q, lift = 0) => { const s = q * 0.031; return [y - 0.0125 + s * 0.9, 0.0728 + s * 0.434 + lift]; };
  k.add('paint#201a30', flank([[-0.0105, 0.066], [-0.0118, 0.0718], [0.0155, 0.0848], [0.0155, 0.066]], l, r - l));
  for (const [c, q] of [[MA, 0.16], [YE, 0.24]]) { const [a, b] = deck(q); k.add(c, box(l, a - 0.0009, b - 0.0006, r, a + 0.0009, b + 0.0004)); }
  { const [a, b] = deck(0.62); k.add('chrome', cyl(x - 0.0165, a, b + 0.0007, 0.0052, 0.0052, 0.0014, { n: 28 }), tube([[x - 0.0165, a, b], [x - 0.0165, a - 0.0012, b + 0.0105]], 0.0012, { sides: 8 })); k.add('paint#e8263a', ball3(x - 0.0165, a - 0.0015, b + 0.0128, 0.0037, { n: 22 })); }
  [['paint#e8263a', 0.004, 0.5], ['paint#ffcb1f', 0.0135, 0.62], ['paint#2a8cff', 0.023, 0.5]].forEach(([c, u, q]) => { const [a, b] = deck(q); k.add(INK, cyl(x + u, a, b + 0.0004, 0.0043, 0.0043, 0.0014, { n: 26 })); k.add(c, turned([[0.0033, 0], [0.0033, 0.0024], [0.0026, 0.0031], [0, 0.0027]], [x + u, a, b + 0.0006], 26)); });
  // Cadre du tube, haut-parleur sous le bandeau.
  const S = SCREEN, bez = (w0, h0, w1, h1, out) => { const g = standing([[AXIS - w0 / 2, -h0 / 2], [AXIS + w0 / 2, -h0 / 2], [AXIS + w0 / 2, h0 / 2], [AXIS - w0 / 2, h0 / 2], [AXIS - w0 / 2, -h1 / 2], [AXIS - w1 / 2, -h1 / 2], [AXIS - w1 / 2, h1 / 2], [AXIS + w1 / 2, h1 / 2], [AXIS + w1 / 2, -h1 / 2], [AXIS - w0 / 2, -h1 / 2 - 0.00001]], out, 0.002, { bevel: 0.0003 }); return g.rotateX(-S.tilt).translate(x - AXIS, S.z, -S.y); };
  k.add('paint#0a090e', bez(r - l, 0.0475, S.w, S.h, -0.002));
  k.add(INK, box(l, y + 0.004, 0.1345, r, y + 0.028, 0.1385));
  for (let i = 0; i < 9; i++) k.add('steel', box(x - 0.0165 + i * 0.004, y + 0.006, 0.1338, x - 0.0145 + i * 0.004, y + 0.022, 0.1347));
  k.add('chrome', box(l, y + 0.0014, 0.1385, r, y + 0.003, 0.1402), box(l, y + 0.0014, 0.1562, r, y + 0.003, 0.1579));
}

/** Le monnayeur : un portique au-dessus de la fente ; la bille passe dessous. */
export const SLOT = { x: COIN.x, y: 0.7035, z: 0.0575 };
function monnayeur(k) {
  const { x, y, z } = SLOT, a = x - 0.0275, b = x + 0.0275;
  k.add('metal#6d6f7a', standing([[a, 0.0345], [a, 0.078], [a + 0.005, 0.083], [b - 0.005, 0.083], [b, 0.078], [b, 0.0345]], y, 0.007, { bevel: 0.0012 }));
  k.add('chrome', ...rod([[a, y - 0.0002, 0.0345], [a, y - 0.0002, 0.078], [a + 0.005, y - 0.0002, 0.083], [b - 0.005, y - 0.0002, 0.083], [b, y - 0.0002, 0.078], [b, y - 0.0002, 0.0345]], 0.0014, { closed: true }));
  k.add(INK, box(x - 0.0042, y - 0.0012, z - 0.0145, x + 0.0042, y + 0.0005, z + 0.0155));
  k.add('chrome', ...rod([[x - 0.0042, y - 0.0012, z - 0.0145], [x + 0.0042, y - 0.0012, z - 0.0145], [x + 0.0042, y - 0.0012, z + 0.0155], [x - 0.0042, y - 0.0012, z + 0.0155]], 0.0011, { closed: true }));
  for (const s of [-1, 1]) { k.add('steel', cyl(x + s * 0.022, y - 0.0006, 0.0785, 0.0016, 0.0016, 0.001, { axis: 'y', n: 12 }), cyl(x + s * 0.0235, y - 0.0006, 0.0395, 0.0016, 0.0016, 0.001, { axis: 'y', n: 12 })); }
  // Jetons éparpillés derrière.
  let q = 3; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (const [u, v, z0, n] of [[0.031, 0.905, 0, 16], [0.06, 0.945, 0, 14], [0.085, 0.9, 0, 9]]) for (let i = 0; i < n; i++) { const h = Math.floor(i / 5), a2 = r() * 6.28, d = 0.013 * r(); k.add('brass', turned([[0, 0], [0.0062, 0], [0.0065, 0.0004], [0.0065, 0.0012], [0.0061, 0.0016], [0.0052, 0.0013], [0, 0.0013]], [X(u) + d * Math.cos(a2), v + d * Math.sin(a2), z0 + 0.0002 + h * 0.0017], 24)); }
}

/** Les murs du labyrinthe portent un tube bleu ; ses pastilles brillent au sol. */
function tubes(k) {
  const u = (l) => l.map(([a, y]) => [X(a), y, 0.0368]);
  for (const l of [
    [[-0.2098, 1.015], [-0.13, 0.985], [-0.13, 0.94], [-0.175, 0.914], [-0.175, 0.868], [-0.222, 0.848], [-0.222, 0.995]], [[0.14, 1.085], [-0.04, 0.985], [-0.04, 0.94], [0.005, 0.914], [0.005, 0.868], [0.05, 0.845], [0.006, 0.806], [0.006, 0.7775]],
    [[-0.085, 0.936], [-0.085, 0.876]], [[-0.222, 0.8], [-0.13, 0.858], [-0.107, 0.8], [-0.107, 0.71]], [[-0.04, 0.86], [-0.055, 0.806], [-0.055, 0.71]],
  ]) k.add('glow#2b62ff:3', ...rod(u(l), 0.0017, { sides: 8 }));
  const dots = [[-0.085, 1.006], [-0.085, 0.985], [-0.111, 0.93], [-0.128, 0.909], [-0.059, 0.93], [-0.042, 0.909], [-0.155, 0.858], [-0.197, 0.834], [-0.215, 0.822], [-0.108, 0.853], [-0.062, 0.853], [-0.083, 0.81], [-0.082, 0.785], [-0.081, 0.76], [-0.081, 0.735], [-0.017, 0.853], [0.02, 0.846], [-0.012, 0.825], [-0.025, 0.8], [-0.026, 0.776], [-0.026, 0.755]];
  for (const [a, y] of dots) k.add('glow#ffe9a0:3', turned([[0.0027, 0], [0.0025, 0.0005], [0, 0.0006]], [X(a), y, 0], 14));
}

/** Pupitre de la manette ; le manche lui-même penche avec les batteurs. */
export const STICK = { x: MANETTE.x, y: 0.948, z: 0.0725 };
function pupitre(k) {
  const x0 = X(0.1735), x1 = X(0.2185), y0 = 0.915, y1 = 0.982;
  k.add('paint#191524', box(x0, y0, 0.001, x1, y1, 0.066));
  k.add('metal#33323c', box(x0 - 0.0008, y0 - 0.0008, 0.066, x1 + 0.0008, y1 + 0.0008, 0.0695));
  k.add(YE, ...rod([[x0, y0, 0.0668], [x1, y0, 0.0668], [x1, y1, 0.0668], [x0, y1, 0.0668]], 0.0016, { closed: true }));
  k.add(INK, turned([[0.0145, 0.0695], [0.0145, 0.0708], [0.0105, 0.0722], [0.0055, 0.0735], [0, 0.0735]], [STICK.x, STICK.y, 0], 36));
  k.add('chrome', hoop(STICK.x, STICK.y, 0.0705, 0.0148, 0.0008, 'z', { n: 40 }));
  [['paint#e8263a', -0.012], ['paint#2a8cff', 0.012]].forEach(([c, d]) => { k.add(INK, cyl(STICK.x + d, y1 - 0.0085, 0.07, 0.0056, 0.0056, 0.0014, { n: 28 })); k.add(c, turned([[0.0043, 0], [0.0043, 0.0024], [0.0034, 0.0032], [0, 0.0027]], [STICK.x + d, y1 - 0.0085, 0.0705], 28)); });
  [MA, OR, YE, CY].forEach((c, i) => k.add(c, box(x0 + 0.001, y0 - 0.0006, 0.014 + i * 0.011, x1 - 0.001, y0, 0.0215 + i * 0.011)));
  // Entre les deux rampes : une réglette de cubes.
  for (let i = 0; i < 9; i++) k.add([MA, OR, YE, CY][i % 4], box(X(0.1345), 0.665 + i * 0.0245, 0.001, X(0.1505), 0.665 + i * 0.0245 + 0.0235, 0.02 + 0.002 * i));
}

/** Les trois plateformes en damier, leurs échelles, et le fil qui guide la bille. */
function plateformes(k) {
  const t = new Track('plateformes', STAGE, { wireFrom: 1 }), line = (d, h) => Array.from({ length: t.n }, (_, i) => { const a = 3 * i; return [t.p[a] + t.s[a] * d, t.p[a + 1] + t.s[a + 1] * d, t.p[a + 2] + h]; }).filter((_, i) => i % 3 === 0 || i === t.n - 1);
  k.add('chrome', ...[[-0.0095, 0.0009], [0.0095, 0.0009], [-0.0178, 0.0165], [0.0178, 0.0165]].map(([d, h]) => tube(line(d, h), 0.0015, { sides: 8 })));
  for (let i = 8; i < t.n - 4; i += 13) { const a = 3 * i, q = (d, h) => [t.p[a] + t.s[a] * d, t.p[a + 1] + t.s[a + 1] * d, t.p[a + 2] + h]; k.add('chrome', tube([q(-0.0178, 0.0165), q(-0.0165, 0.004), q(-0.0095, -0.0012), q(0.0095, -0.0012), q(0.0165, 0.004), q(0.0178, 0.0165)], 0.0012, { sides: 7, step: 0.004 })); }
  const decks = [[0.13, -0.15, 1.37, 0.129, 0.12, [CY, 'paint#0d6a78']], [-0.145, 0.095, 1.304, 0.1155, 0.1075, [MA, 'paint#7c1450']], [0.095, -0.09, 1.24, 0.1035, 0.0975, [OR, 'paint#9a3c08']]];
  for (const [u0, u1, y, z0, z1, [a, b]] of decks) {
    const n = 20, w = Math.abs(u1 - u0) / n, s = Math.sign(u1 - u0);
    for (let i = 0; i < n; i++) { const xm = X(u0 + s * (i + 0.5) * w), z = z0 + ((z1 - z0) * (i + 0.5)) / n - 0.0026; for (let j = 0; j < 3; j++) k.add((i + j) % 2 ? a : b, box(xm - w / 2 + 0.0002, y - 0.0195 + j * 0.013 + 0.0002, z - 0.0115, xm + w / 2 - 0.0002, y - 0.0195 + (j + 1) * 0.013 - 0.0002, z)); }
    for (const e of [0.12, 0.88]) { const xm = X(u0 + (u1 - u0) * e), z = z0 + (z1 - z0) * e - 0.014; k.add('steel', cyl(xm, y + 0.008, (0.036 + z) / 2, 0.0024, 0.0024, z - 0.036, { n: 14 })); }
  }
  // Échelles, d'une plateforme à l'autre.
  for (const [u, y0, z0, y1, z1] of [[-0.075, 1.262, 0.0985, 1.284, 0.1225], [0.06, 1.262, 0.103, 1.284, 0.119], [-0.115, 1.326, 0.1155, 1.35, 0.1285], [0.03, 1.326, 0.1115, 1.35, 0.1325]]) {
    for (const s of [-1, 1]) k.add(YE, tube([[X(u) + s * 0.0062, y0, z0 - 0.004], [X(u) + s * 0.0062, y1, z1 + 0.012]], 0.0012, { sides: 7 }));
    for (let i = 0; i < 6; i++) { const f = (i + 0.4) / 6; k.add(YE, tube([[X(u) - 0.0062, y0 + (y1 - y0) * f, z0 - 0.004 + (z1 - z0 + 0.016) * f], [X(u) + 0.0062, y0 + (y1 - y0) * f, z0 - 0.004 + (z1 - z0 + 0.016) * f]], 0.0011, { sides: 6 })); }
  }
}

/** Le sol du fond, hors de l'arche. */
export const beyond = (z) => {
  const s = new THREE.Shape(), L = LEFT + 0.002 - AXIS, R = LANE.right - 0.002 - AXIS, y0 = 1.02, r = ARCH.r + 0.0025, a = Math.asin((y0 - ARCH.y) / r);
  s.moveTo(L, y0); for (let i = 0; i <= 60; i++) { const q = Math.PI - a - ((Math.PI - 2 * a) * i) / 60; s.lineTo(Math.max(L, Math.min(R, ARCH.x - AXIS + r * Math.cos(q))), ARCH.y + r * Math.sin(q)); }
  s.lineTo(R, y0); s.lineTo(R, 1.434); s.lineTo(L, 1.434); s.closePath();
  return new THREE.ShapeGeometry(s, 1).rotateX(-Math.PI / 2).translate(0, z, 0);
};
function arriere(k) {
  k.add('paint#120e20', beyond(0.0366));
  // Collines de cubes au pied de l'écran.
  const hill = (u) => 2 + Math.round(1.6 + 1.6 * Math.sin(u * 0.55 + 1) + 1.1 * Math.sin(u * 1.27)), s = 0.0118;
  for (let i = 0; i < 48; i++) { const x = LEFT + 0.006 + i * s, h = hill(i); if (x + s > LANE.right - 0.004) break; for (let j = 0; j < h; j++) k.add(j === h - 1 ? 'paint#35c456' : j === h - 2 ? 'paint#1c7f3c' : (i + j) % 2 ? 'paint#3a2a78' : 'paint#2c1f60', box(x + 0.0002, 1.408, 0.037 + j * s, x + s - 0.0002, 1.42, 0.037 + (j + 1) * s - 0.0003)); }
  // La mascotte, et à droite la cerise, le premier lot.
  cubes(k, 'sou', X(-0.232), 1.232, 0.037, 0.0066, 3);
  cubes(k, 'cerise', X(0.264), 1.27, 0.037, 0.0068, 3);
  // Cadre de l'écran géant.
  const L = LEFT + 0.003, R = LANE.right - 0.003;
  k.add(INK, standing([[L, 0.279], [R, 0.279], [R, 0.292], [L, 0.292]], 1.424, 0.009, { bevel: 0.0012 }));
}
