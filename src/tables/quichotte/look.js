// Don Quichotte : voyants, lampes, la tour chaulée du grand moulin, l'auberge, les livres et la plaine de la Manche au fond.
import * as THREE from 'three';
import { ARCH, AXIS, LANE, LEFT, X } from '../../kit/cabinet.js';
import { arrow, bottomInserts, lamps, ringOf, rowOf, spot } from '../../kit/look.js';
import { at3, ball3, box, cone3, cyl, hoop, slab, standing, tube, turned } from '../../view/geo.js';
import { BASIN, INN, LANCE, MILL, MILLS, SUN, build } from './plan.js';

export { build };
export const FLOOR = [0.46, 0.36, 0.2];
export const PRINT = [0.42, 0.3, 0.18];
export const FLIPPER = { cap: '#f3e6c6', band: '#8f2a22', hub: 'brass', spinner: '#2a5a9c' };
export const DOMES = [[1, 0.74, 0.34], [1, 0.74, 0.34], [1, 0.74, 0.34]];
export const C = [SUN.x, SUN.y];
export const LIME = 'matte#efe8d8', INDIGO = 'matte#2c4f92', TILE = ['matte#b5613c', 'matte#a85334', 'matte#c57a50'], OAK = 'wood#7b4c28', DARK = 'wood#4a2d1a', MADDER = 'paint#94271f', OCHRE = 'matte#c8944a', STONE = 'matte#cbb48c';
const MISSIONS = [0xfff0c8, 0xffb84a, 0x6fb2ff, 0x8fd07a, 0xff7a6a, 0xffd86a];
export const INSERTS = [
  arrow('mouton', -0.203, 0.538, 0.0325, 0.55, 0xfff0d0), arrow('chevauchee', -0.157, 0.563, X(-0.21), 0.64, 0x5fa8ff), arrow('lice', -0.106, 0.573, LANCE.at, 0.72, 0xff6a50),
  arrow('petits', -0.054, 0.578, X(-0.0755), 0.72, 0xffb03c), arrow('moulin', -0.002, 0.58, MILL.x, 0.757, 0xffffff), arrow('livre', 0.05, 0.578, X(0.07), 0.7, 0xffb03c),
  arrow('sierra', 0.102, 0.573, X(0.1255), 0.64, 0x7fce6a), arrow('auberge', 0.153, 0.563, INN.x, INN.y, 0xffd86a), arrow('orbite-d', 0.2, 0.548, 0.5265, 0.7, 0x5fa8ff),
  ...rowOf('livre', 3, [X(0.046), 0.691], [X(0.091), 0.68], [0xff6a50, 0x6fb2ff, 0x8fd07a], 0.0062),
  ...rowOf('mouton', 4, [0.0585, 0.452], [0.0585, 0.516], 0xfff0d0, 0.0058),
  ...ringOf('mission', 6, C, 0.1015, 152, 28, MISSIONS, 0.0084),
  ...ringOf('folie', 9, C, 0.0815, 207, 333, [0x6fb2ff, 0x6fb2ff, 0x9fc4e8, 0xffe08a, 0xffc24a, 0xff9a3c, 0xff6a30, 0xff4020, 0xff2010], 0.0068),
  spot('cap', X(-0.112), 0.382, 0xffe08a), spot('extra', X(0.112), 0.382, 0xff4a35),
  spot('armet', X(0.026), 0.628, 0xffd86a, 0.0066), spot('troupeau', X(0.1255), 0.604, 0xfff0d0, 0.0062),
  ...bottomInserts(0xffe08a, 0xffc060),
];
export const LAMPS = lamps({
  tint: [1, 0.82, 0.56], cold: [0.55, 0.74, 1],
  general: [
    [X(-0.226), 0.868], [X(-0.193), 0.822], [X(0.07), 0.768], [X(0.12), 0.878], [X(0.204), 0.836], [0.543, 0.396], [X(-0.2535), 0.632],
    ...[[-0.2, 0.985], [-0.1, 1.1], [0.06, 1.08], [0.16, 1.04], [0.03, 1.0], [0.24, 0.9], [-0.02, 0.69], [0.19, 0.62], [-0.13, 0.65]].map(([u, y]) => ({ at: [X(u), y, 0.062], power: 0.0036, bare: true })),
  ],
  bumpers: MILLS.flatMap(([x, y], i) => [0.5, 2.6, 4.7].map((a) => ({ at: [x + 0.034 * Math.cos(a), y + 0.034 * Math.sin(a), 0.036], color: DOMES[i], power: 0.0085 }))),
  mood: [
    { at: [MILL.x, 0.765, 0.05], color: [1, 0.5, 0.2], power: 0.004 },
    { at: [X(-0.16), 1.26, 0.19], color: [1, 0.86, 0.62], power: 0.024 }, { at: [X(0.15), 1.26, 0.19], color: [1, 0.86, 0.62], power: 0.024 },
    { at: [INN.x, 0.668, 0.06], color: [1, 0.62, 0.26], power: 0.004 },
  ],
});

/** Relief du fond : la plaine monte vers la crête des moulins. */
export const land = (x, y) => {
  const t = Math.max(0, Math.min(1, (y - 1.2) / 0.22)), u = x - AXIS;
  return 0.0375 + 0.052 * t ** 1.5 + 0.03 * t * Math.exp(-(((u + 0.11) / 0.1) ** 2)) + 0.018 * t * Math.exp(-(((u - 0.19) / 0.07) ** 2)) + 0.0022 * Math.sin(x * 60 + y * 21) * t + 0.0016 * Math.sin(y * 95 - x * 34) * t;
};
/** Nappe du fond, hors de l'arche : { pos, idx, uv }. Le bord épouse la tôle. */
export const LAND = { x0: LEFT + 0.001, x1: LANE.right - 0.001, y0: 0.985, y1: 1.436 };
export const ground = (NX, NY, lift = 0) => {
  const pos = [], uv = [], idx = [], deep = [], { x0, x1, y0, y1 } = LAND, R = ARCH.r + 0.003;
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
    let x = x0 + ((x1 - x0) * i) / NX, y = y0 + ((y1 - y0) * j) / NY;
    const r = Math.hypot(x - ARCH.x, y - ARCH.y), low = r < R;
    if (low) { const k = R / r; x = Math.max(x0, Math.min(x1, ARCH.x + (x - ARCH.x) * k)); y = ARCH.y + (y - ARCH.y) * k; }
    deep.push(low); pos.push(x - AXIS, land(x, y) + lift, -y); uv.push((x - x0) / (x1 - x0), (y - y0) / (y1 - y0));
  }
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1; if (deep[a] && deep[b] && deep[c] && deep[d]) continue; idx.push(a, b, c, b, d, c); }
  return { pos, uv, idx };
};
/** Les moulins de la crête : leurs ailes tournent dans live.js. */
export const RIDGE = [[-0.2, 1.352, 0.72], [-0.128, 1.372, 0.92], [-0.052, 1.36, 0.78], [0.02, 1.384, 0.6]];

/** Petit moulin de la Manche : tour chaulée, soubassement indigo, bonnet conique. */
const mill = (k, x, y, z, s) => {
  k.add(INDIGO, turned([[0.0128 * s, 0], [0.0126 * s, 0.006 * s]], [x, y, z], 22));
  k.add(LIME, turned([[0.0126 * s, 0.006 * s], [0.0108 * s, 0.032 * s]], [x, y, z], 22));
  k.add('matte#5a3a26', turned([[0.0122 * s, 0.0315 * s], [0.0122 * s, 0.033 * s], [0.006 * s, 0.043 * s], [0, 0.049 * s]], [x, y, z], 22));
  k.add('matte#3a2417', box(x - 0.0026 * s, y - 0.0131 * s, z + 0.001, x + 0.0026 * s, y - 0.0118 * s, z + 0.0095 * s), box(x - 0.0014 * s, y - 0.0121 * s, z + 0.018 * s, x + 0.0014 * s, y - 0.0112 * s, z + 0.0215 * s));
};

/** Bouées : trois petits moulins, tournés vers le joueur ; leurs ailes et leur lanterne vivent ailleurs. */
export const bumper = (k, [x, y], i, z) => {
  k.add(STONE, turned([[0.031, 0], [0.031, 0.0014], [0.027, 0.003], [0.021, 0.0036]], [x, y, z], 40));
  k.add(INDIGO, turned([[0.0208, 0.003], [0.0205, 0.0125]], [x, y, z], 40));
  k.add(LIME, turned(Array.from({ length: 8 }, (_, j) => [0.0205 - j * 0.00024, 0.0125 + (j * 0.025) / 7]), [x, y, z], 40));
  k.add(DARK, turned([[0.0188, 0.0375], [0.0262, 0.0385], [0.0262, 0.0415], [0.0215, 0.044]], [x, y, z], 40));
  void i;
};

const mesh = (pos, idx) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2)); return g; };
export function parts(k) {
  tower(k);
  lists(k);
  inn(k);
  books(k);
  stand(k);
  plain(k);
}

/** Le grand moulin : la tour seulement. Bonnet, ailes, bras et figure bougent. */
function tower(k) {
  const x = MILL.x, y = MILL.tower;
  k.add(STONE, turned([[0.0412, 0], [0.0412, 0.004]], [x, y, 0], 56));
  k.add(INDIGO, turned(Array.from({ length: 7 }, (_, i) => [0.0405 - i * 0.00016, 0.004 + i * 0.005]), [x, y, 0], 56));
  k.add('matte#d9cdb4', turned([[0.0402, 0.0335], [0.0408, 0.0355], [0.0396, 0.037]], [x, y, 0], 56));
  k.add(LIME, turned(Array.from({ length: 15 }, (_, i) => [0.0394 - (0.0028 * i) / 14, 0.037 + (0.0615 * i) / 14]), [x, y, 0], 64));
  k.add('matte#d9cdb4', turned([[0.0372, 0.0955], [0.0388, 0.0975], [0.0388, 0.1005], [0.036, 0.1015], [0, 0.1015]], [x, y, 0], 56));
  // Crépi qui s'écaille : quelques moellons à nu.
  for (const [a, z, w] of [[-2.35, 0.05, 1], [-2.22, 0.0555, 0.7], [-2.42, 0.0565, 0.8], [-0.72, 0.077, 0.9], [-0.86, 0.0815, 0.7], [-0.62, 0.0825, 0.7], [-2.2, 0.086, 0.8]]) {
    const r = 0.0394 - ((z - 0.037) / 0.0615) * 0.0028, g = slab(0.0072 * w, 0.0038, 0.0016).rotateY(a + Math.PI / 2);
    k.add('matte#c2a880', at3(g, x + r * Math.cos(a), y + r * Math.sin(a), z));
  }
  // Fenêtres carrées, sous le bonnet.
  for (const a of [-2.75, -0.39]) { const r = 0.0376; k.add('matte#2a1a12', at3(slab(0.007, 0.008, 0.0018).rotateY(a + Math.PI / 2), x + r * Math.cos(a), y + r * Math.sin(a), 0.082)); k.add(OAK, at3(slab(0.0094, 0.0016, 0.0026).rotateY(a + Math.PI / 2), x + r * Math.cos(a), y + r * Math.sin(a), 0.0868), at3(slab(0.0094, 0.0016, 0.0032).rotateY(a + Math.PI / 2), x + r * Math.cos(a), y + r * Math.sin(a), 0.0772)); }
  // Auvent de meule : une dalle devant la tour, et deux sacs de farine.
  k.add(STONE, box(x - 0.043, 0.7855, 0.0305, x + 0.043, 0.816, 0.035));
  for (const [u, w] of [[-0.031, 1], [0.031, 0.9]]) k.add('matte#e3d3ac', ball3(x + u, 0.8, 0.0425 * w, 0.0085 * w, { sx: 0.9, sy: 0.8, sz: 1.05, n: 20 }), turned([[0.0018, 0.05 * w], [0.0034, 0.0545 * w], [0.0008, 0.0535 * w]], [x + u, 0.8, 0], 12));
}

/** La lice : barrière rayée, sable, pavillon à l'écu. */
function lists(k) {
  const x0 = X(-0.2055), x1 = X(-0.1605), y = 0.7155, n = 8;
  for (let i = 0; i < n; i++) k.add(i % 2 ? 'paint#efe2c2' : MADDER, box(x0 + ((x1 - x0) * i) / n, y - 0.0026, 0.0135, x0 + ((x1 - x0) * (i + 1)) / n, y + 0.0026, 0.0195));
  k.add(OAK, box(x0, y - 0.0016, 0.004, x1, y + 0.0016, 0.0075));
  for (const x of [x0 + 0.002, (x0 + x1) / 2, x1 - 0.002]) k.add(OAK, cyl(x, y, 0.0115, 0.0022, 0.0022, 0.023, { n: 14 }));
  k.add('metal#d9a441', ball3(x1 - 0.002, y, 0.0245, 0.0027, { n: 14 }), ball3(x0 + 0.002, y, 0.0245, 0.0027, { n: 14 }));
}

/** Rang de tuiles canal, faîte le long de x. */
const roof = (k, x0, x1, y0, y1, z, rise) => {
  const ym = (y0 + y1) / 2, n = Math.round((x1 - x0) / 0.0054);
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const x = x0 + ((x1 - x0) * (i + 0.5)) / n; k.add(TILE[(i * 5 + (s > 0 ? 1 : 0)) % 3], tube([[x, ym + s * 0.0002, z + rise], [x, s < 0 ? y0 : y1, z]], 0.0029, { sides: 7 })); }
  k.add(TILE[1], tube([[x0 - 0.001, ym, z + rise + 0.0012], [x1 + 0.001, ym, z + rise + 0.0012]], 0.0028, { sides: 8 }));
};
/** L'auberge : porche, galerie de bois, fenêtres allumées ; ses tourelles de château poussent dans live.js. */
export const HOUSE = { x0: X(0.1575), x1: X(0.2195), y0: 0.689, y1: 0.775, z: 0.068 };
function inn(k) {
  const { x0, x1, y0, y1, z } = HOUSE, m = INN.x, w = 0.0155;
  const arch = (r, h) => Array.from({ length: 15 }, (_, i) => { const a = (i * Math.PI) / 14; return [m + r * Math.cos(a), h + r * Math.sin(a)]; });
  k.add(LIME, standing([[x0, 0.001], [x0, z], [x1, z], [x1, 0.001], [m + w, 0.001], ...arch(w, 0.026), [m - w, 0.001]], y0, 0.004, { bevel: 0.0006 }));
  k.add(LIME, box(x0, y0 + 0.004, 0.034, x0 + 0.004, y1, z), box(x1 - 0.004, y0 + 0.004, 0.034, x1, y1, z), box(x0, y1 - 0.004, 0.034, x1, y1, z));
  k.add(INDIGO, box(x0 - 0.0004, y0 - 0.0008, 0.001, m - w - 0.002, y0 + 0.001, 0.013), box(m + w + 0.002, y0 - 0.0008, 0.001, x1 + 0.0004, y0 + 0.001, 0.013));
  k.add(STONE, tube([[m - w - 0.0008, y0 - 0.0006, 0.002], ...arch(w + 0.0008, 0.026).reverse().map(([x, h]) => [x, y0 - 0.0006, h]), [m + w + 0.0008, y0 - 0.0006, 0.002]], 0.0017, { sides: 7 }));
  k.add('glow#ff9a3c:3', standing([[m - w, 0.031], [m - w, 0.031], ...arch(w - 0.0005, 0.026).reverse().filter(([, h]) => h > 0.031), [m + w, 0.031]], y0 + 0.003, 0.0008, { bevel: 0 }));
  // Galerie : corbeaux, garde-corps, deux fenêtres.
  for (const s of [-1, 1]) {
    const x = m + s * 0.0215;
    k.add('glow#ffb050:3', box(x - 0.0042, y0 - 0.0006, 0.05, x + 0.0042, y0 + 0.0002, 0.0595));
    k.add(OAK, box(x - 0.0054, y0 - 0.0014, 0.0595, x + 0.0054, y0 + 0.0004, 0.0612), box(x - 0.0054, y0 - 0.0014, 0.0486, x + 0.0054, y0 + 0.0004, 0.05), box(x - 0.0005, y0 - 0.0012, 0.05, x + 0.0005, y0, 0.0595));
    for (const q of [-1, 1]) k.add('matte#3f6aa8', at3(slab(0.0042, 0.0098, 0.0008).rotateY(q * 0.5), x + q * 0.0072, y0 - 0.0014, 0.0548));
  }
  // Enseigne : un écu de bois peint à la potence.
  k.add('iron', tube([[m, y0 - 0.001, 0.0605], [m, y0 - 0.012, 0.0605]], 0.0011, { sides: 7 }));
  k.add(MADDER, standing([[m - 0.0046, 0.0592], [m + 0.0046, 0.0592], [m + 0.0046, 0.0535], [m, 0.0482], [m - 0.0046, 0.0535]], y0 - 0.0112, 0.0014, { bevel: 0.0003 }));
  k.add('metal#d9a441', hoop(m, y0 - 0.0116, 0.0548, 0.0021, 0.0005, 'y', { n: 18 }));
  roof(k, x0 - 0.0015, x1 + 0.0015, y0 - 0.004, y1 + 0.003, z, 0.017);
  for (const x of [x0 + 0.0008, x1 - 0.0026]) k.add(LIME, new THREE.ExtrudeGeometry(new THREE.Shape([[y0, z], [(y0 + y1) / 2, z + 0.0155], [y1, z]].map(([a, b]) => new THREE.Vector2(-a, b))), { depth: 0.0018, bevelEnabled: false }).rotateY(-Math.PI / 2).translate(x - AXIS + 0.0018, 0, 0));
  k.add(LIME, box(x1 - 0.018, 0.75, 0.072, x1 - 0.009, 0.7585, 0.096)); k.add(TILE[0], box(x1 - 0.0192, 0.7488, 0.096, x1 - 0.0078, 0.7597, 0.098));
  // La cour : puits, treille, tonneaux.
  const wx = X(0.188), wy = 0.8;
  k.add(STONE, turned([[0.0098, 0.036], [0.0098, 0.047], [0.0074, 0.0478], [0.0074, 0.0405], [0, 0.04]], [wx, wy, 0], 28));
  k.add(OAK, cyl(wx - 0.0088, wy, 0.055, 0.0011, 0.0011, 0.018, { n: 10 }), cyl(wx + 0.0088, wy, 0.055, 0.0011, 0.0011, 0.018, { n: 10 }), cyl(wx, wy, 0.0635, 0.0011, 0.0011, 0.0205, { axis: 'x', n: 10 }));
  k.add('iron', tube([[wx, wy, 0.0635], [wx, wy, 0.0535]], 0.0011, { sides: 6 })); k.add(OAK, turned([[0.0022, 0.0485], [0.003, 0.0535]], [wx, wy, 0], 14));
  for (const [u, y] of [[0.166, 0.788], [0.1665, 0.8035]]) { k.add(OAK, turned([[0.0052, 0.036], [0.0064, 0.0425], [0.0052, 0.049], [0, 0.049]], [X(u), y, 0], 20)); for (const h of [0.0385, 0.0465]) k.add('iron', hoop(X(u), y, h, 0.0058, 0.0006, 'z', { n: 24 })); }
}

/** Les romans de chevalerie, en pile derrière leur rayon, et la chandelle. */
function books(k) {
  const pile = (x, y, z0, list) => { let z = z0; for (const [w, d, h, a, c] of list) {
    const put = (g, u, v, q) => at3(g.rotateY(a), x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a), z + q);
    k.add(c, put(slab(w, 0.0013, d), 0, 0, 0.0007), put(slab(w, 0.0013, d), 0, 0, h - 0.0007), put(slab(w, h, 0.0016), 0, -d / 2, h / 2));
    k.add('matte#e9dbb4', put(slab(w - 0.003, h - 0.0026, d - 0.0028), 0, 0.0004, h / 2));
    for (const u of [-0.34, -0.12, 0.12, 0.34]) k.add('metal#d9a441', put(slab(0.0011, h + 0.0002, 0.0006), u * w, -d / 2 - 0.0008, h / 2));
    z += h;
  } return z; };
  const L = 'paint#6e2018', G = 'paint#2c4a34', B = 'paint#263f70', T = 'paint#8a5a2a';
  // Sous les ailes : la pile reste basse.
  pile(X(0.07), 0.757, 0.0005, [[0.05, 0.036, 0.0105, 0.05, T], [0.046, 0.034, 0.0095, -0.09, L], [0.043, 0.031, 0.0085, 0.12, G]]);
  const top = pile(X(0.069), 0.822, 0.0005, [[0.049, 0.04, 0.0125, -0.04, L], [0.047, 0.038, 0.011, 0.08, B], [0.044, 0.035, 0.012, -0.12, T], [0.04, 0.031, 0.009, 0.16, G]]);
  pile(X(0.066), 0.882, 0.0005, [[0.043, 0.036, 0.0115, 0.1, B], [0.04, 0.034, 0.012, -0.08, T], [0.036, 0.03, 0.0095, 0.05, L]]);
  // Le livre ouvert, tout en haut, et la chandelle qui coule.
  const x = X(0.069), y = 0.82;
  for (const s of [-1, 1]) k.add('matte#f3e7c8', at3(slab(0.0165, 0.003, 0.026).rotateZ(s * -0.14), x + s * 0.0083, y, top + 0.0024));
  k.add(L, at3(slab(0.036, 0.0011, 0.029), x, y, top + 0.0006));
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) k.add('matte#5a4030', at3(slab(0.0115 - (i % 3) * 0.0015, 0.0003, 0.0009).rotateZ(s * -0.14), x + s * 0.0083, y - 0.009 + i * 0.003, top + 0.00405));
  const cx = X(0.066), cy = 0.882, cz = 0.0335;
  k.add('brass', turned([[0.0085, 0], [0.0085, 0.0012], [0.003, 0.002], [0.0024, 0.0058], [0.0042, 0.0068], [0.0042, 0.008]], [cx, cy, cz], 26));
  k.add('matte#f1e6cf', turned([[0.0031, 0.006], [0.0031, 0.0205], [0.0022, 0.0212], [0, 0.0208]], [cx, cy, cz], 18), ball3(cx + 0.003, cy - 0.001, cz + 0.0135, 0.0011, { sz: 2.6, n: 10 }));
}

/** Potence de fer forgé qui porte le plat à barbe. */
function stand(k) {
  const { x, y, z, r1 } = BASIN, foot = (a, b, c, q) => { k.add('metal#4a443e', tube([a, b, c], 0.0021, { sides: 9, step: 0.004 })); k.add('brass', turned([[0.0062, 0], [0.0062, 0.0016], [0.0032, 0.0034]], [a[0], a[1], a[2]], 18)); void q; };
  k.add('metal#4a443e', hoop(x, y, z - 0.0045, r1 - 0.0035, 0.0018, 'z', { n: 60 }));
  foot([X(0.176), 0.8885, 0.024], [X(0.176), 0.8895, 0.085], [x, y - r1 + 0.0035, z - 0.0045]);
  foot([X(0.2215), 0.8685, 0.024], [X(0.2225), 0.874, 0.088], [x + 0.0335, y - 0.027, z - 0.0045]);
}

/** La plaine du fond : pièces de terre, oliviers, blés, la crête et ses moulins, le château. */
function plain(k) {
  const R = LANE.right - 0.001, L = LEFT + 0.001;
  let q = 71; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647;
  // Le terrain peint est posé dessus dans live.js ; celui-ci porte la lumière.
  const g = ground(70, 50, -0.0012);
  k.add(OCHRE, mesh(g.pos, g.idx));
  // Oliviers en quinconce.
  for (let i = 0; i < 30; i++) { const x = X(0.045 + (i % 6) * 0.026 + ((i / 6) | 0) % 2 * 0.013), y = 1.262 + ((i / 6) | 0) * 0.0235, z = land(x, y); if (x > R - 0.006) continue; k.add('matte#6b4a30', cyl(x, y, z + 0.0025, 0.0012, 0.0009, 0.006, { n: 8 })); k.add(i % 3 ? 'matte#76824e' : 'matte#8b9560', ball3(x, y, z + 0.0078, 0.0046, { sz: 0.82, n: 12 }), ball3(x + 0.0026, y - 0.0015, z + 0.0066, 0.003, { n: 10 })); }
  RIDGE.forEach(([u, y, s]) => mill(k, X(u), y, land(X(u), y) - 0.001, s * 1.35));
  // Le château ruiné, à droite.
  { const x = X(0.178), y = 1.388, z = land(x, y) - 0.002; for (const [a, b, w, h] of [[-0.026, 0, 0.0075, 0.034], [0.024, 0.004, 0.0085, 0.043], [0.002, 0.012, 0.007, 0.028]]) { k.add(STONE, turned([[w * 1.06, 0], [w, h], [w * 1.14, h + 0.001], [w * 1.14, h + 0.004], [0, h + 0.004]], [x + a, y + b, z], 18)); for (let i = 0; i < 8; i++) { const t = (i * Math.PI) / 4; k.add(STONE, box(x + a + w * Math.cos(t) - 0.0014, y + b + w * Math.sin(t) - 0.0014, z + h + 0.0035, x + a + w * Math.cos(t) + 0.0014, y + b + w * Math.sin(t) + 0.0014, z + h + 0.0072)); } } k.add(STONE, box(x - 0.024, y - 0.001, z, x + 0.022, y + 0.004, z + 0.018)); for (let i = 0; i < 7; i++) if (i !== 3) k.add(STONE, box(x - 0.021 + i * 0.006, y - 0.001, z + 0.0175, x - 0.0178 + i * 0.006, y + 0.004, z + 0.0212)); k.add('matte#2a1a12', box(x - 0.004, y - 0.0016, z + 0.002, x + 0.0036, y - 0.0008, z + 0.0125)); }
  // Le village du Toboso : quelques toits et un clocher, au milieu.
  for (const [u, y, w, h] of [[0.082, 1.4, 0.011, 0.011], [0.106, 1.406, 0.009, 0.014], [0.062, 1.41, 0.008, 0.01], [0.128, 1.412, 0.008, 0.011]]) { const x = X(u), z = land(x, y) - 0.002; k.add(LIME, box(x - w, y, z, x + w, y + 0.014, z + h)); k.add(TILE[0], box(x - w - 0.001, y - 0.0012, z + h, x + w + 0.001, y + 0.0152, z + h + 0.0028)); }
  { const x = X(0.094), y = 1.418, z = land(x, y); k.add(LIME, box(x - 0.0052, y - 0.005, z - 0.002, x + 0.0052, y + 0.005, z + 0.032)); k.add(TILE[1], at3(new THREE.ConeGeometry(0.0082, 0.011, 4).rotateY(Math.PI / 4), x, y, z + 0.0375)); k.add('matte#2a1a12', box(x - 0.0022, y - 0.0056, z + 0.021, x + 0.0022, y - 0.0048, z + 0.028)); }
  // Les blés, dans les deux coins : tiges et épis.
  for (let i = 0; i < 190; i++) {
    const side = i % 2, x = side ? R - 0.004 - rnd() * 0.05 : L + 0.004 + rnd() * 0.06, y = 1.12 + rnd() * 0.12;
    if (Math.hypot(x - ARCH.x, y - ARCH.y) < ARCH.r + 0.009) continue;
    const z = land(x, y), h = 0.022 + 0.016 * rnd(), lx = (rnd() - 0.5) * 0.009, ly = -0.004 - 0.004 * rnd(), c = ['matte#f2c24e', 'matte#e3aa3a', 'matte#fbdb88'][i % 3];
    k.add(c, tube([[x, y, z - 0.001], [x + lx * 0.4, y + ly * 0.3, z + h * 0.6], [x + lx, y + ly, z + h]], 0.0011, { sides: 5 }), tube([[x + lx, y + ly, z + h - 0.001], [x + lx * 1.35, y + ly * 1.4, z + h + 0.004], [x + lx * 1.8, y + ly * 2, z + h + 0.0085]], (t) => 0.0008 + 0.0017 * Math.sin(Math.PI * Math.min(1, 0.15 + t * 0.85)), { sides: 6, step: 0.0015 }));
    if (i % 17 === 0) k.add('matte#b3241c', ball3(x + 0.004, y - 0.003, z + 0.018, 0.0031, { sz: 0.6, n: 12 }));
  }
  void cone3;
}
