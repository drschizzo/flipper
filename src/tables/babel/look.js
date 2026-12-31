// La Tour de Babel : voyants, lampes, le socle de la tour, le port, la carrière, et la ville flamande au bord de la mer du Nord.
import * as THREE from 'three';
import { ARCH, AXIS, LANE, LEFT, X } from '../../kit/cabinet.js';
import { arrow, bottomInserts, lamps, rowOf, spot } from '../../kit/look.js';
import { at3, ball3, box, cyl, hoop, slab, standing, tube, turned } from '../../view/geo.js';
import { DOCK, KILNS, PORTE, RAMPS, SEAL, TOWER, WHEEL, build } from './plan.js';

export { build };
export const FLOOR = [0.4, 0.33, 0.2];
export const PRINT = [0.4, 0.3, 0.2];
export const FLIPPER = { cap: '#efe0c0', band: '#7a3320', hub: 'brass', spinner: '#3f7a78' };
export const DOMES = [[1, 0.5, 0.16], [1, 0.42, 0.12], [1, 0.56, 0.2]];
export const C = [SEAL.x, SEAL.y];
export const BRICK = ['matte#c98f6c', 'matte#d6a67c', 'matte#bd7f5e'], PALE = 'matte#e2c79c', SAND = 'matte#cfae7c', MORTAR = 'matte#a98a62', OAK = 'wood#7d5230', DARK = 'wood#4b3020', SLATE = ['matte#6e4a3c', 'matte#7d5342', 'matte#5f4a44'], SEA = 'matte#7fa79c';
const MISSIONS = [0xffd9a0, 0xff8a3c, 0x7fd0c4, 0xffc24a, 0xd070ff, 0xfff0d0];
/** La chaussée qui monte autour du sceau : angle (degrés) → point ; les étages, puis les ouvrages, s'y suivent. */
export const road = (deg) => { const r = 0.0765 + 0.00011 * (deg - 200), a = (deg * Math.PI) / 180; return [SEAL.x + r * Math.cos(a), SEAL.y + r * Math.sin(a)]; };
export const INSERTS = [
  arrow('orbite-g', -0.203, 0.552, X(-0.2295), 0.7, 0x7fd0c4), arrow('spirale', -0.139, 0.568, X(-0.145), 0.63, 0xffb84a), arrow('porte', -0.071, 0.58, PORTE.x, 0.76, 0xff6a40),
  arrow('pierre', -0.003, 0.584, X(0.007), 0.74, 0xffe8c0), arrow('aqueduc', 0.063, 0.58, X(0.045), 0.63, 0x7fd0c4), arrow('barque', 0.129, 0.568, X(0.15), 0.77, 0xffb84a), arrow('treuil', 0.193, 0.552, WHEEL.x, 0.72, 0xff6a40),
  ...rowOf('pierre', 2, [X(-0.0205), 0.7215], [X(0.0075), 0.7085], 0xffe8c0, 0.0062),
  ...rowOf('charge', 3, [X(0.128), 0.722], [X(0.172), 0.722], 0xff8a4a, 0.0062),
  ...Array.from({ length: 5 }, (_, i) => spot(`etage-${i + 1}`, ...road(216 + i * 27), [0xffe0a0, 0xffd080, 0xffb850, 0xff9030, 0xff5020][i], 0.0082)),
  ...Array.from({ length: 6 }, (_, i) => spot(`mission-${6 - i}`, ...road(385 + i * 25.6), MISSIONS[5 - i], 0.0084)),
  spot('cap', X(-0.112), 0.382, 0xffe08a), spot('extra', X(0.112), 0.382, 0xff4a35),
  spot('equipe', X(0.236), 0.672, 0x9fe8c0, 0.0062), spot('langues', X(-0.055), 0.7, 0xd070ff, 0.007),
  ...bottomInserts(0xffe08a, 0xffc060),
];
export const LAMPS = lamps({
  tint: [1, 0.84, 0.62], cold: [0.7, 0.85, 0.95],
  general: [
    [X(0.012), 0.806], [X(-0.105), 0.742], [X(0.21), 0.842], [0.543, 0.42], [0.0185, 0.42],
    ...[[-0.232, 0.9], [-0.23, 0.68], [-0.12, 1.06], [0.0, 1.03], [0.07, 1.12], [0.2, 0.93], [0.15, 0.85], [0.15, 0.72], [-0.055, 0.7], [0.06, 0.66], [-0.15, 0.63], [0.236, 0.7], [-0.03, 0.62]].map(([u, y]) => ({ at: [X(u), y, 0.062], power: 0.0036, bare: true })),
  ],
  bumpers: KILNS.flatMap(([x, y], i) => [0.5, 2.6, 4.7].map((a) => ({ at: [x + 0.034 * Math.cos(a), y + 0.034 * Math.sin(a), 0.036], color: DOMES[i], power: 0.0085 }))),
  mood: [
    { at: [PORTE.x, 0.79, 0.04], color: [1, 0.5, 0.2], power: 0.004 },
    { at: [X(-0.16), 1.26, 0.19], color: [1, 0.9, 0.74], power: 0.024 }, { at: [X(0.15), 1.26, 0.19], color: [1, 0.9, 0.74], power: 0.024 },
    { at: [TOWER.x, 0.83, 0.16], color: [1, 0.78, 0.52], power: 0.009 },
  ],
});

// ── Le fond : la ville à gauche, le rivage, la mer à droite
/** Rivage : terre à gauche de cette ligne. */
export const shore = (y) => X(0.045 + 0.03 * Math.sin(y * 19) + 0.16 * (1.3 - y));
export const land = (x, y) => {
  const t = Math.max(0, Math.min(1, (y - 1.17) / 0.26)), d = Math.max(0, Math.min(1, (shore(y) - x) / 0.05));
  return 0.039 + 0.016 * t + d * (0.003 + 0.016 * t + 0.0018 * Math.sin(x * 57 + y * 31));
};
export const LAND = { x0: LEFT + 0.001, x1: LANE.right - 0.001, y0: 0.985, y1: 1.436 };
/** Nappe du fond, hors de l'arche : { pos, idx, uv }. Le bord épouse la tôle. */
export const ground = (NX, NY, lift = 0) => {
  const pos = [], uv = [], idx = [], deep = [], { x0, x1, y0, y1 } = LAND, R = ARCH.r + 0.0014;
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
    let x = x0 + ((x1 - x0) * i) / NX, y = y0 + ((y1 - y0) * j) / NY;
    const r = Math.hypot(x - ARCH.x, y - ARCH.y), low = r < R;
    if (low) { const k = R / r; x = Math.max(x0, Math.min(x1, ARCH.x + (x - ARCH.x) * k)); y = ARCH.y + (y - ARCH.y) * k; }
    deep.push(low); pos.push(x - AXIS, land(x, y) + lift, -y); uv.push((x - x0) / (x1 - x0), (y - y0) / (y1 - y0));
  }
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1; if (deep[a] && deep[b] && deep[c] && deep[d]) continue; idx.push(a, b, c, b, d, c); }
  return { pos, uv, idx };
};
const mesh = (pos, idx) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2)); return g; };

/** Un petit ouvrier : `h` sa taille ; `pose` : 0 debout, 1 bras levé, 2 courbé, 3 portant. */
const COATS = ['matte#8c3b2a', 'matte#3f5f6e', 'matte#c9a262', 'matte#5e6b45', 'matte#d9cdb0', 'matte#6b4a35'];
export const worker = (k, x, y, z, { h = 0.0105, pose = 0, coat = 0, turn = 0 } = {}) => {
  const c = Math.cos(turn), s = Math.sin(turn), P = (a, b, q) => [x + (a * c - b * s) * h, y + (a * s + b * c) * h, z + q * h], lean = pose === 2 ? 0.3 : 0;
  k.add('matte#5a4330', tube([P(-0.09, 0, 0), P(-0.07, 0, 0.42)], 0.085 * h, { sides: 5 }), tube([P(0.1, 0, 0), P(0.06, 0, 0.42)], 0.085 * h, { sides: 5 }));
  k.add(COATS[coat % 6], tube([P(0, 0, 0.34), P(lean * 0.5, 0, 0.6), P(lean, 0, 0.8)], (t) => (0.19 - 0.06 * t) * h, { sides: 7 }));
  const arm = pose === 1 ? [[0.14, 0, 0.72], [0.34, 0, 0.98]] : pose === 3 ? [[0.12, 0, 0.72], [0.3, 0, 0.86]] : [[0.14 + lean, 0, 0.72], [0.34 + lean, 0, 0.46]];
  k.add(COATS[coat % 6], tube(arm.map((q) => P(...q)), 0.065 * h, { sides: 5 }));
  k.add('matte#dcaa84', ball3(...P(lean * 1.15, 0, 0.93), 0.125 * h, { n: 8 }));
  if (coat % 2) k.add('matte#efe6d0', ball3(...P(lean * 1.15 - 0.03, 0, 0.985), 0.115 * h, { sz: 0.7, n: 8 }));
  if (pose === 3) k.add(PALE, at3(slab(0.36 * h, 0.2 * h, 0.24 * h), ...P(0.18, 0, 1.12)));
};
/** Bloc taillé, posé de travers. */
const block = (k, x, y, z, w, d, h, a, c = PALE) => k.add(c, at3(slab(w, h, d).rotateY(a), x, y, z + h / 2));

/** Bouées : des fours à briques en ruche, la gueule en feu. */
export const bumper = (k, [x, y], i, z) => {
  k.add(MORTAR, turned([[0.0315, 0], [0.0315, 0.0014], [0.027, 0.003], [0.0215, 0.0036]], [x, y, z], 40));
  for (let j = 0; j < 7; j++) k.add(BRICK[(j + i) % 3], turned([[0.0212 - j * 0.00012, 0.0032 + j * 0.0039], [0.0214 - j * 0.00012, 0.0051 + j * 0.0039], [0.0211 - j * 0.00012, 0.0068 + j * 0.0039]], [x, y, z], 40));
  k.add(PALE, turned([[0.0205, 0.0302], [0.0262, 0.0372], [0.0262, 0.0415], [0.0218, 0.044]], [x, y, z], 40));
  k.add('matte#20120b', standing([[x - 0.0068, 0.004], [x + 0.0068, 0.004], ...Array.from({ length: 11 }, (_, q) => { const a = (q * Math.PI) / 10; return [x + 0.0068 * Math.cos(a), 0.0135 + 0.0068 * Math.sin(a)]; })], y - 0.0222, 0.0016, { bevel: 0 }));
  k.add('glow#ff7a20:3', standing([[x - 0.005, 0.0045], [x + 0.005, 0.0045], [x + 0.0042, 0.0115], [x + 0.0016, 0.0098], [x, 0.0152], [x - 0.0022, 0.0102], [x - 0.0042, 0.0125]], y - 0.0228, 0.0006, { bevel: 0 }));
  k.add(PALE, tube([[x - 0.0078, y - 0.0214, 0.004], [x - 0.0078, y - 0.0214, 0.0135], ...Array.from({ length: 9 }, (_, q) => { const a = Math.PI - (q * Math.PI) / 8; return [x + 0.0078 * Math.cos(a), y - 0.0214, 0.0135 + 0.0078 * Math.sin(a)]; }), [x + 0.0078, y - 0.0214, 0.0135], [x + 0.0078, y - 0.0214, 0.004]], 0.0013, { sides: 7 }));
};

export function parts(k) {
  base(k); quarry(k); quay(k); town(k);
}

/** Socle : la roche de Babel, taillée à même la butte, et la grande porte. Les étages, eux, bougent. */
function base(k) {
  const { x, y, r } = TOWER, m = PORTE.x;
  // Rocher : gradins irréguliers autour du pied, sauf devant la porte.
  for (let i = 0; i < 40; i++) { const a = -Math.PI / 2 + 0.52 + (i / 39) * (2 * Math.PI - 1.04), q = r - 0.004 + 0.0022 * Math.sin(i * 5.3), h = 0.007 + 0.0055 * (0.5 + 0.5 * Math.sin(i * 2.9)); block(k, x + q * Math.cos(a), y + q * Math.sin(a), 0, 0.0085, 0.0105, h, a, i % 3 ? MORTAR : SAND); }
  k.add(BRICK[1], turned([[r - 0.0035, 0], [r - 0.0035, 0.0185], [r - 0.002, 0.0195], [r - 0.002, 0.0215], [r - 0.006, 0.022], [0, 0.022]], [x, y, 0], 72));
  // L'avant-corps de la porte : deux tours rondes, une arche, une herse levée.
  const f = 0.8185, w = 0.0225, arch = (R, h, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const a = (i * Math.PI) / n; return [m + R * Math.cos(a), h + R * Math.sin(a)]; });
  k.add(BRICK[0], standing([[m - 0.031, 0], [m - 0.031, 0.047], [m + 0.031, 0.047], [m + 0.031, 0], [m + w, 0], ...arch(w, 0.0165), [m - w, 0]], f, 0.007, { bevel: 0.0005 }));
  k.add(PALE, tube([[m - w - 0.0005, f - 0.0006, 0.001], ...arch(w + 0.0005, 0.0165).reverse().map(([a, h]) => [a, f - 0.0006, h]), [m + w + 0.0005, f - 0.0006, 0.001]], 0.0019, { sides: 8 }));
  for (let i = 0; i < 9; i++) { const a = ((i + 0.5) * Math.PI) / 9, R = w + 0.0042; k.add(i === 4 ? PALE : SAND, at3(slab(0.0052, 0.0058, 0.0022).rotateZ(a - Math.PI / 2), m + R * Math.cos(a), f - 0.0008, 0.0165 + R * Math.sin(a))); }
  k.add(PALE, box(m - 0.0325, f - 0.0022, 0.047, m + 0.0325, f + 0.008, 0.05));
  for (let i = 0; i < 9; i++) k.add(BRICK[i % 3], box(m - 0.031 + i * 0.00705, f - 0.0008, 0.05, m - 0.0268 + i * 0.00705, f + 0.0036, 0.0545));
  k.add('iron', ...Array.from({ length: 7 }, (_, i) => { const a = m - 0.0165 + i * 0.0055; return tube([[a, f + 0.0024, 0.0405 - 0.0005 * Math.abs(i - 3)], [a, f + 0.0024, 0.0295 - 0.0008 * Math.abs(i - 3)]], 0.0011, { sides: 6 }); }), tube([[m - 0.018, f + 0.0024, 0.0335], [m + 0.018, f + 0.0024, 0.0335]], 0.0011, { sides: 6 }));
}

/** La carrière, sur le plancher à côté de la porte : blocs, coins de fer, tailleurs et chèvre de levage. */
function quarry(k) {
  const z = 0.0362, at = (u, y) => [X(u), y];
  k.add(SAND, box(X(-0.019), 0.7805, 0.0335, X(0.0435), 0.838, z));
  for (const [u, y, w, d, h, a] of [[0.001, 0.826, 0.014, 0.011, 0.0085, 0.2], [0.02, 0.83, 0.012, 0.01, 0.007, -0.3], [0.0355, 0.826, 0.011, 0.013, 0.0095, 0.5], [0.0355, 0.8265, 0.0085, 0.009, 0.0165, -0.2], [0.034, 0.7905, 0.0145, 0.01, 0.008, 0.1], [-0.01, 0.79, 0.01, 0.0085, 0.006, 0.7]]) block(k, ...at(u, y), z, w, d, h, a, h > 0.009 ? SAND : PALE);
  worker(k, ...at(0.0225, 0.7955), z, { pose: 1, coat: 0, turn: 0.2 }); worker(k, ...at(0.0015, 0.8095), z, { pose: 2, coat: 1, turn: 1.2 }); worker(k, ...at(0.0255, 0.813), z, { pose: 3, coat: 2, turn: 2.6 }); worker(k, ...at(-0.0115, 0.8285), z, { pose: 1, coat: 3, turn: -0.6 });
  // Chèvre : trois perches et une poulie.
  const [cx, cy] = at(0.034, 0.7915), top = [cx, cy, z + 0.037];
  k.add(OAK, ...[[-0.0125, -0.008], [0.0095, -0.0085], [-0.001, 0.0125]].map(([a, b]) => tube([[cx + a, cy + b, z], [top[0] - a * 0.05, top[1] - b * 0.05, top[2]]], 0.0013, { sides: 7 })));
  k.add('matte#a8854f', tube([top, [cx, cy, z + 0.0085]], 0.0011, { sides: 6 })); k.add('iron', hoop(cx, cy, z + 0.033, 0.0024, 0.0008, 'y', { n: 16 }));
  k.add(OAK, ...[[-0.0155, 0.7845], [0.04, 0.7845], [0.04, 0.834], [-0.1145, 0.677], [-0.101, 0.76], [-0.1165, 0.76]].map(([u, y]) => cyl(X(u), y, 0.0168, 0.0019, 0.0019, 0.0335, { n: 12 }))); // pieux sous les planchers
  // Le long de la spirale : échelles, gâcheurs de mortier.
  k.add(SAND, box(X(-0.1195), 0.665, 0.0335, X(-0.0885), 0.768, z));
  for (const [u, y, p, c, a] of [[-0.099, 0.755, 1, 4, 1.8], [-0.103, 0.722, 3, 5, 1.5], [-0.1085, 0.69, 2, 0, 0.4]]) worker(k, X(u), y, z, { pose: p, coat: c, turn: a });
  block(k, X(-0.0965), 0.7385, z, 0.008, 0.0065, 0.005, 0.3); block(k, X(-0.1045), 0.706, z, 0.007, 0.009, 0.0055, 0.9, SAND);
  k.add(OAK, turned([[0.0042, 0.0362], [0.0052, 0.0405], [0.0046, 0.0405], [0.0038, 0.0385], [0, 0.0385]], [X(-0.1), 0.773, 0], 16));
}

/** Le quai : l'entrepôt au pignon à gradins derrière la roue, ses briques, son palan. */
export const HOUSE = { x0: X(0.2025), x1: X(0.2705), y: 0.8215 };
const gable = (x0, x1, z, rise, n = 5) => { const m = (x0 + x1) / 2, w = (x1 - x0) / 2, out = []; for (let i = 0; i < n; i++) { const a = w * (1 - i / n), h = z + (rise * i) / n; out.push([m - a, h], [m - a, h + rise / n]); } const r = out.map(([a, h]) => [2 * m - a, h]).reverse(); return [...out, ...r]; };
function quay(k) {
  const { x0, x1, y } = HOUSE, m = (x0 + x1) / 2;
  k.add(BRICK[2], standing([[x0, 0.036], ...gable(x0, x1, 0.074, 0.034, 6), [x1, 0.036]], y, 0.0035, { bevel: 0.0004 }));
  k.add(BRICK[2], box(x0, y + 0.0035, 0.036, x0 + 0.003, 0.864, 0.074, 0.006)); 
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const t = i / 6; k.add(SLATE[i % 3], at3(slab(0.0072, 0.0014, 0.044).rotateZ(-s * 0.78), m + s * (0.0315 - t * 0.0295), y + 0.0245, 0.0755 + t * 0.0305)); }
  k.add(PALE, ...gable(x0, x1, 0.074, 0.034, 6).filter((_, i) => i % 2).map(([a, h]) => box(a - 0.0032, y - 0.0006, h, a + 0.0032, y + 0.0042, h + 0.0014)));
  for (const [u, z] of [[-0.0225, 0.056], [0.0225, 0.056], [-0.011, 0.082], [0.011, 0.082]]) { k.add('glow#ffb860:2', box(m + u - 0.0034, y - 0.0005, z, m + u + 0.0034, y + 0.0004, z + 0.0092)); k.add(DARK, box(m + u - 0.0005, y - 0.0009, z, m + u + 0.0005, y, z + 0.0092), box(m + u - 0.0034, y - 0.0009, z + 0.0045, m + u + 0.0034, y, z + 0.0054)); k.add(PALE, box(m + u - 0.0046, y - 0.0012, z - 0.0014, m + u + 0.0046, y, z)); }
  // Potence et poteaux de la roue.
  const W = WHEEL; k.add(OAK, box(W.x - 0.0024, 0.8145, 0.03, W.x + 0.0024, 0.8185, W.z + 0.004));
  k.add('iron', cyl(W.x, 0.809, W.z, 0.0024, 0.0024, 0.021, { axis: 'y', n: 14 }));
  // Bollards et garde-fou du bassin.
  for (const u of [0.1105, 0.1905]) { const x = X(u), yy = 0.836; k.add(DARK, turned([[0.0026, 0], [0.0022, 0.008], [0.003, 0.009], [0.0026, 0.0104], [0, 0.0108]], [x, yy + (u < 0.15 ? 0.0 : 0.012), 0], 16)); }
  void DOCK;
}

/** Pignons et toits d'une maison flamande. */
const house = (k, x, y, w, d, h, c, turn = 0) => {
  const z = land(x, y) - 0.002, r = w * 0.95;
  k.add(c, at3(slab(w, h, d).rotateY(turn), x, y, z + h / 2));
  const s = new THREE.Shape([[-w / 2, 0], [0, r * 0.62], [w / 2, 0]].map(([a, b]) => new THREE.Vector2(a, b))), g = new THREE.ExtrudeGeometry(s, { depth: d * 1.02, bevelEnabled: false }).translate(0, h / 2, -d * 0.51); k.add(SLATE[Math.round(x * 900) % 3], at3(g.rotateY(turn), x, y, z + h / 2));
  const st = new THREE.Shape(); gable(-w / 2, w / 2, 0, r * 0.74, 4).concat([[w / 2, -0.001], [-w / 2, -0.001]]).forEach(([a, b], i) => (i ? st.lineTo(a, b) : st.moveTo(a, b))); const e = new THREE.ExtrudeGeometry(st, { depth: 0.0012, bevelEnabled: false }).translate(0, h / 2, d * 0.51); k.add(c, at3(e.rotateY(turn), x, y, z + h / 2));
  for (const [a, b] of [[-0.22, 0.2], [0.22, 0.2], [-0.22, -0.2], [0.22, -0.2], [0, 0.72]]) k.add('matte#3a2a22', at3(slab(w * 0.17, h * 0.22, 0.0008).translate(a * w, b * h, d * 0.51 + (b > 0.5 ? 0.0014 : 0.0002)).rotateY(turn), x, y, z + h / 2));
};
export const SHIPS = [[0.105, 1.31, 1, 0.3], [0.165, 1.345, 0.85, -0.2], [0.215, 1.27, 1.1, 0.5], [0.24, 1.365, 0.7, 0.1], [0.135, 1.385, 0.6, -0.4]];
function town(k) {
  const g = ground(76, 56, -0.0012); k.add(SAND, mesh(g.pos, g.idx));
  let q = 91; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647, W = ['matte#c98f6c', 'matte#e2cfa8', 'matte#b87c60', 'matte#d9b98c', 'matte#e8dcc0', 'matte#a8705a'];
  // Rues : quatre rangs de maisons serrées, plus petites au loin.
  for (const [y, n, s] of [[1.262, 9, 1.12], [1.3, 13, 1], [1.334, 15, 0.88], [1.366, 17, 0.78], [1.396, 18, 0.68]]) for (let i = 0; i < n; i++) {
    const x = LEFT + 0.011 + i * 0.0185 * s + (rnd() - 0.5) * 0.002; if (x > shore(y) - 0.016) break;
    if (Math.hypot(x - ARCH.x, y - ARCH.y) < ARCH.r + 0.014 || (Math.abs(x - X(-0.09)) < 0.021 && y > 1.29 && y < 1.38)) continue;
    house(k, x, y + (rnd() - 0.5) * 0.005, (0.0145 + 0.003 * rnd()) * s, 0.017 * s, (0.013 + 0.008 * rnd()) * s, W[Math.floor(rnd() * 6)], (rnd() - 0.5) * 0.16);
  }
  // La cathédrale : une nef, une seule flèche achevée.
  { const x = X(-0.09), y = 1.342, z = land(x, y) - 0.002; k.add('matte#dcc7a0', box(x - 0.0125, y, z, x + 0.0125, y + 0.034, z + 0.021, 0.005)); const s = new THREE.Shape([[-0.0145, 0], [0, 0.0155], [0.0145, 0]].map(([a, b]) => new THREE.Vector2(a, b))); k.add(SLATE[2], at3(new THREE.ExtrudeGeometry(s, { depth: 0.036, bevelEnabled: false }), x, y + 0.035, z + 0.0205));
    for (const [a, h] of [[-0.0125, 0.052], [0.0125, 0.032]]) { k.add('matte#e2cfa8', box(x + a - 0.0062, y - 0.007, z, x + a + 0.0062, y + 0.0055, z + h, 0.005)); for (const c of [0.35, 0.72]) k.add('matte#4a3428', box(x + a - 0.0024, y - 0.0076, z + h * c, x + a + 0.0024, y - 0.0066, z + h * c + 0.0072)); for (const [p, o] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.add('matte#dcc7a0', at3(new THREE.ConeGeometry(0.0015, 0.0085, 6), x + a + p * 0.0053, y - 0.0008 + o * 0.0053, z + h + 0.004)); }
    k.add('matte#cbb285', turned([[0.0052, 0.052], [0.0044, 0.066], [0.0052, 0.0665], [0.003, 0.0785], [0.0036, 0.079], [0.0002, 0.098]], [x - 0.0125, y - 0.0008, z], 10)); k.add('metal#d9a441', ball3(x - 0.0125, y - 0.0008, z + 0.0985, 0.0013, { n: 8 }));
    k.add('matte#e2cfa8', standing([[x - 0.0068, z], [x - 0.0068, z + 0.026], [x, z + 0.036], [x + 0.0068, z + 0.026], [x + 0.0068, z]], y - 0.0016, 0.0024, { bevel: 0 })); k.add('matte#4a3428', cyl(x, y - 0.0019, z + 0.0225, 0.0037, 0.0037, 0.0008, { axis: 'y', n: 18 }), box(x - 0.0024, y - 0.0021, z, x + 0.0024, y - 0.0015, z + 0.0095)); k.add('matte#6a3a2c', hoop(x, y - 0.0024, z + 0.0225, 0.0042, 0.0009, 'y', { n: 20 })); }
  // Remparts et moulin à vent sur la butte, arbres du chemin.
  for (let i = 0; i < 46; i++) { const x = LEFT + 0.012 + rnd() * 0.36, y = 1.235 + rnd() * 0.19, z = land(x, y); if (Math.hypot(x - ARCH.x, y - ARCH.y) < ARCH.r + 0.012 || x > shore(y) - 0.006) continue; k.add('matte#5c4630', tube([[x, y - 0.0095, z - 0.002], [x, y - 0.0095, z + 0.005]], 0.0011, { sides: 5 })); k.add(i % 3 ? 'matte#75774a' : 'matte#8a7f45', ball3(x, y - 0.0095, z + 0.0082, 0.0044 + 0.0016 * rnd(), { sz: 1.08, n: 9 })); }
  // Jetée de pieux.
  for (let i = 0; i < 9; i++) { const x = shore(1.262) + 0.004 + i * 0.0078, y = 1.262, z = land(x, y); if (Math.hypot(x - ARCH.x, y - ARCH.y) < ARCH.r + 0.008) continue; k.add(DARK, tube([[x, y, z - 0.004], [x, y, z + 0.0085]], 0.0012, { sides: 6 })); if (i) k.add(OAK, box(x - 0.0078, y - 0.0036, z + 0.0066, x, y + 0.0036, z + 0.0082)); }
  // Ouvriers et charrois dans les deux coins, au pied des remparts.
  for (const [x, y, p, c, a] of [[LEFT + 0.012, 1.13, 3, 0, 0.3], [LEFT + 0.022, 1.155, 0, 1, 2], [LEFT + 0.013, 1.18, 1, 2, 1], [LEFT + 0.034, 1.185, 2, 3, 0.4], [LEFT + 0.05, 1.205, 3, 4, 0.7], [LEFT + 0.03, 1.215, 0, 5, 0], [LEFT + 0.075, 1.222, 1, 0, 1.4]]) worker(k, x, y, land(x, y), { h: 0.0125, pose: p, coat: c, turn: a });
  for (const [x, y, a] of [[LEFT + 0.016, 1.2, 0.2], [LEFT + 0.056, 1.226, 0.6], [LEFT + 0.012, 1.158, 1.1]]) block(k, x, y, land(x, y) - 0.001, 0.0105, 0.008, 0.007, a);
  void RAMPS; void cyl;
}
