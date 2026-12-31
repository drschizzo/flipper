// La Fête des morts : voyants, lampes, l'autel et sa nappe de papier, l'estrade des musiciens, le mât de roseau du
// château de feu, le socle fleuri du crâne, et au fond le bourg : l'église, le panthéon, ses cierges.
import * as THREE from 'three';
import { ARCH, AXIS, LANE, LEFT, X } from '../../kit/cabinet.js';
import { arrow, bottomInserts, lamps, ringOf, rowOf, spot } from '../../kit/look.js';
import { V, at3, ball3, box, cone3, cyl, hoop, plate, standing, tube, turned } from '../../view/geo.js';
import { ALTAR, BAND, BUMPERS, CATRINA, DECK, FLEUR, RAMPS, SKULL, TOWER, build } from './plan.js';

export { build };
export const FLOOR = [0.16, 0.09, 0.12];
export const PRINT = [0.3, 0.17, 0.12];
export const FLIPPER = { cap: '#f7efe0', band: '#d0156a', hub: 'brass', spinner: '#0c6f78' };
export const DOMES = [[1, 0.2, 0.42], [1, 0.62, 0.12], [0.1, 0.8, 0.85]];
export const C = [FLEUR.x, FLEUR.y];
const MISSIONS = [0xffa028, 0x35d6d0, 0xff4f9a, 0xff5a34, 0xffe2a0, 0xa06cff];
export const GOLD = 'metal#e0a742', SUGAR = 'matte#f6efe2', LIME = 'matte#efe5cf', MAGENTA = 'matte#d5176e', TURQ = 'matte#0f9aa0', MARI = 'matte#f28a0e', MARI2 = 'matte#ffb325', VIOLET = 'matte#6a2a8c', LEAF = 'matte#2f6a34', RED = 'matte#c8202c', REED = 'wood#c79a55';
export const INSERTS = [
  arrow('castillo', -0.178, 0.56, X(-0.2055), 0.63, 0xffc24a), arrow('allee', -0.129, 0.569, X(-0.151), 0.68, 0xffffff), arrow('petales', -0.079, 0.576, X(-0.0935), 0.64, 0xffa028),
  arrow('crane', -0.013, 0.582, SKULL.x, 0.72, 0xff4f9a), arrow('robe', 0.048, 0.578, CATRINA.x, CATRINA.y, 0xc79aff), arrow('offrande', 0.107, 0.57, X(0.146), 0.76, 0x35d6d0), arrow('orbite-d', 0.171, 0.56, 0.5265, 0.72, 0xffffff),
  ...[[X(-0.2215), 0.5255], [X(-0.2215), 0.4745], [X(0.2225), 0.5255], [X(0.2225), 0.4745]].map(([x, y], i) => spot(`musicien-${i + 1}`, x, y, [0xffb03a, 0xff4f9a, 0x35d6d0, 0xff5a34][i], 0.0066)),
  ...ringOf('mission', 6, C, 0.0985, 150, 30, MISSIONS, 0.0084),
  ...rowOf('oeil', 3, [X(-0.03), 0.672], [X(0.014), 0.672], 0xff4f9a, 0.0064),
  ...rowOf('roue', 3, [X(-0.2195), 0.6], [X(-0.1785), 0.6], 0xffc24a, 0.0058),
  ...ringOf('valse', 3, [CATRINA.x, CATRINA.y], 0.0435, 222, 318, [0xff4f9a, 0x35d6d0, 0xffa028], 0.0056),
  spot('cap', X(-0.102), 0.39, 0xffe08a), spot('extra', X(0.102), 0.39, 0xff4a35),
  ...bottomInserts(0xffc060, 0xff7ab0),
];
export const LAMPS = lamps({
  tint: [1, 0.64, 0.32], cold: [0.5, 0.45, 0.95],
  general: [
    [X(-0.232), 0.752], [X(-0.09), 0.757], { at: [0.024, 0.545, 0.03], bare: true }, { at: [0.536, 0.545, 0.03], bare: true }, [X(-0.232), 0.93], [X(0.165), 1.128], [X(-0.075), 1.155], [0.543, 0.396],
    { at: [X(0.13), 0.93, 0.15], bare: true, power: 0.0034 }, { at: [X(0.225), 0.8, 0.05], bare: true }, { at: [X(-0.145), 0.84, 0.05], bare: true }, { at: [X(0.072), 0.76, 0.05], bare: true },
  ],
  bumpers: BUMPERS.flatMap(([x, y], i) => [0.5, 2.6, 4.7].map((a) => ({ at: [x + 0.033 * Math.cos(a), y + 0.033 * Math.sin(a), 0.04], color: DOMES[i], power: 0.009 }))),
  mood: [
    { at: [SKULL.x, 0.7, 0.09], color: [1, 0.62, 0.26], power: 0.009 }, { at: [X(0.146), 0.76, 0.105], color: [1, 0.58, 0.22], power: 0.012 },
    { at: [X(-0.17), 1.3, 0.13], color: [1, 0.56, 0.22], power: 0.018 }, { at: [X(0.16), 1.29, 0.13], color: [1, 0.6, 0.3], power: 0.018 }, { at: [TOWER.x, 0.9, 0.2], color: [1, 0.7, 0.35], power: 0.01 },
  ],
});
export const CHURCH = { x: X(0.075), y: 1.335, z: 0.045 };

// ── Petites choses qu'on pose partout
/** Œillet d'Inde : un pompon froissé. */
export const marigold = (x, y, z, r, seed = 0, lean = null) => {
  const N = 20, M = 5, pos = [0, r * 0.72, 0], idx = [];
  for (let j = 1; j <= M; j++) for (let i = 0; i < N; i++) {
    const t = j / M, a = ((i + (j % 2) * 0.5) * Math.PI * 2) / N, w = 1 + 0.1 * Math.sin(a * 7 + seed + j * 2.1) + 0.07 * Math.sin(a * 11 + j), q = r * Math.sin(t * 1.75) * w;
    pos.push(q * Math.cos(a), r * (0.72 * Math.cos(t * 1.75) + (i % 2 ? 0.09 : -0.07)), q * Math.sin(a));
  }
  for (let i = 0; i < N; i++) { idx.push(0, 1 + ((i + 1) % N), 1 + i); for (let j = 0; j < M - 1; j++) { const p = 1 + j * N + i, q = 1 + j * N + ((i + 1) % N); idx.push(p, q, p + N, q, q + N, p + N); } }
  const g = mesh(pos, idx);
  if (lean) g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(lean[0], lean[2], -lean[1]).normalize()));
  return at3(g, x, y, z);
};
export const mesh = (pos, idx) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2)); return g; };
const bloom = (k, x, y, z, r, i, lean) => k.add(i % 3 === 1 ? MARI2 : MARI, marigold(x, y, z, r, i * 1.7, lean));
/** Cierge : cire coulée, et sa flamme (groupe de lumière 3). */
const candle = (k, x, y, z, h, r = 0.0026, c = LIME) => {
  k.add(c, turned([[r * 1.25, 0], [r * 1.1, 0.0012], [r, 0.002], [r, h - 0.0008], [r * 0.8, h], [0, h - 0.0003]], [x, y, z], 14));
  k.add('glow#ffb347:3', turned([[0, h + 0.0004], [r * 0.52, h + 0.0022], [r * 0.4, h + 0.0044], [0, h + 0.0082]], [x, y, z], 9));
};
/** Papier dentelé : un pan festonné, de face. */
const lace = (x0, x1, y, z0, z1, n, t = 0.0009) => {
  const o = [[x0, z1], [x1, z1]], w = (x1 - x0) / n, d = Math.min(w * 0.55, (z1 - z0) * 0.4);
  for (let i = n - 1; i >= 0; i--) for (let j = 0; j <= 8; j++) { const a = (j * Math.PI) / 8; o.push([x0 + (i + 0.5) * w + (w / 2) * Math.cos(a), z0 + d - d * Math.sin(a)]); }
  const holes = [];
  for (let i = 0; i < n; i++) { const cx = x0 + (i + 0.5) * w, r = Math.min(w * 0.17, (z1 - z0) * 0.13); holes.push([cx, z0 + d * 0.95, r]); for (const s of [-1, 1]) holes.push([cx + s * w * 0.27, z0 + d + (z1 - z0 - d) * 0.55, r * 0.72]); }
  return standing(o, y, t, { bevel: 0, holes });
};
/** Pain des morts : miche, et ses os de pâte en croix. */
const bread = (k, x, y, z, r) => { k.add('matte#b9712c', turned([[r, 0], [r * 1.04, r * 0.18], [r * 0.86, r * 0.46], [r * 0.45, r * 0.66], [0, r * 0.7]], [x, y, z], 24)); for (const a of [0.6, 2.17]) k.add('matte#d99a4c', tube(Array.from({ length: 7 }, (_, i) => { const q = -1 + i / 3; return [x + r * 0.92 * q * Math.cos(a), y + r * 0.92 * q * Math.sin(a), z + r * 0.72 * Math.sqrt(1 - 0.72 * q * q)]; }), (t) => r * (0.13 + 0.07 * Math.abs(Math.cos(t * Math.PI * 2))), { sides: 7 })); k.add('matte#d99a4c', ball3(x, y, z + r * 0.76, r * 0.24, { n: 10 })); };

/** Bouées : tambours de peau, cordes en zigzag. */
export const bumper = (k, [x, y], i, z) => {
  k.add(GOLD, turned([[0.031, 0], [0.031, 0.0014], [0.027, 0.003], [0.02, 0.0036]], [x, y, z], 40));
  k.add([MAGENTA, 'matte#e07a10', TURQ][i], turned([[0.0185, 0.003], [0.0192, 0.006], [0.0206, 0.02], [0.0208, 0.036]], [x, y, z], 40));
  const n = 10, p = [];
  for (let j = 0; j <= 2 * n; j++) { const a = (j * Math.PI) / n; p.push([x + (j % 2 ? 0.0214 : 0.0199) * Math.cos(a), y + (j % 2 ? 0.0214 : 0.0199) * Math.sin(a), z + (j % 2 ? 0.0345 : 0.0065)]); }
  k.add(LIME, tube(p, 0.0011, { sides: 6 }));
  k.add('wood#8a4a22', hoop(x, y, z + 0.0062, 0.0198, 0.0016, 'z', { n: 40 }), hoop(x, y, z + 0.0365, 0.0216, 0.0021, 'z', { n: 40 }));
  k.add(GOLD, turned([[0.0212, 0.037], [0.0262, 0.0385], [0.0262, 0.0412], [0.0215, 0.043]], [x, y, z], 40));
};

export function parts(k) { altar(k); stand(k); castle(k); plinth(k); bridge(k); town(k); }

/** L'autel : trois marches, nappes de papier, offrandes aux deux bouts, et le plancher de l'autre monde. */
function altar(k) {
  const A = ALTAR, D = DECK, x1 = X(0.2085), w = [MAGENTA, 'matte#f0821a', TURQ];
  k.add('matte#7a2a4a', box(A.x0 - 0.002, A.y + 0.0195, 0.0005, x1, 0.8, 0.0345));
  A.steps.slice(0, 2).forEach(([y, z], i) => {
    const y1 = A.steps[i + 1][0], z1 = A.steps[i + 1][1];
    k.add('matte#f2e7d2', box(A.x0 - 0.002, y - 0.001, z - 0.0022, x1, y1 + 0.004, z));
    k.add(w[(i + 1) % 3], box(A.x0 - 0.001, y1 + 0.0015, z, x1, y1 + 0.004, z1 - 0.002));
    k.add(LIME, lace(A.x0 - 0.001, x1, y1 + 0.0002, z + 0.0035, z1 - 0.0004, 9));
  });
  k.add(LIME, lace(A.x0 - 0.001, x1, A.y - 0.0024, 0.0295, 0.0352, 11));
  k.add('matte#f2e7d2', tube([[A.x0 - 0.002, A.y - 0.0012, 0.035], [x1, A.y - 0.0012, 0.035]], 0.0012, { sides: 7 }));
  // Plancher : laqué, imprimé d'une rosace ; son bord et ses pieds tournés.
  const o = [[D.x0 - 0.0015, D.y0 - 0.001], [D.x1 + 0.0015, D.y0 - 0.001], [D.x1 + 0.0015, D.y1], [D.x0 - 0.0015, D.y1]];
  k.add('printed', plate(o, D.z - 0.004, 0.004, { bevel: 0.0007 }));
  k.add(GOLD, tube([[D.x0 - 0.0018, D.y1, D.z - 0.002], [D.x0 - 0.0018, D.y0 - 0.0014, D.z - 0.002], [D.x1 + 0.0018, D.y0 - 0.0014, D.z - 0.002], [D.x1 + 0.0018, D.y1, D.z - 0.002]], 0.0014, { sides: 7 }));
  for (const [x, y] of [[D.x0 + 0.004, D.y1 - 0.004], [D.x1 - 0.002, D.y1 - 0.004]]) k.add('wood#7a3c1c', turned([[0.0042, 0], [0.0042, 0.004], [0.0026, 0.007], [0.0034, 0.03], [0.0024, 0.05], [0.0036, 0.072], [0.0036, D.z - 0.004]], [x, y, 0], 18));
  // Aux bouts des marches : cierges à gauche ; à droite, pains, fleurs, chocolat.
  const [[, a], [, b]] = A.steps;
  candle(k, X(0.1005), 0.7765, a, 0.018); candle(k, X(0.1008), 0.7865, a, 0.013, 0.0024, MAGENTA); candle(k, X(0.1005), 0.8025, b, 0.0155); candle(k, X(0.1008), 0.8125, b, 0.0115, 0.0024, TURQ);
  bread(k, X(0.1805), 0.7815, a, 0.0078); candle(k, X(0.1955), 0.777, a, 0.02); candle(k, X(0.2025), 0.7845, a, 0.014, 0.0024, MAGENTA); bloom(k, X(0.1925), 0.7875, a + 0.0032, 0.0052, 1); bloom(k, X(0.2015), 0.774, a + 0.0025, 0.0045, 3);
  k.add('stone#8a4a2c', turned([[0.0036, 0], [0.0056, 0.003], [0.0058, 0.0075], [0.0046, 0.0105], [0.0052, 0.0118], [0.0044, 0.0118], [0.0036, 0.009], [0, 0.009]], [X(0.1792), 0.807, b], 22)); k.add('matte#3a1a0e', cyl(X(0.1792), 0.807, b + 0.0098, 0.0042, 0.0042, 0.0004));
  candle(k, X(0.1945), 0.8035, b, 0.0175); bloom(k, X(0.188), 0.8125, b + 0.003, 0.005, 4); bloom(k, X(0.2025), 0.8105, b + 0.003, 0.0054, 5); k.add('matte#e8a020', ball3(X(0.187), 0.8, b + 0.0042, 0.0042, { n: 14 })); k.add('matte#d04a18', ball3(X(0.2025), 0.8005, b + 0.004, 0.004, { n: 14 }));
  // Arche d'œillets au-dessus des portraits.
  const xm = (D.x0 + D.x1) / 2, R = (D.x1 - D.x0) / 2, y = D.y1 + 0.004, n = 46;
  const bow = (t) => { const c = Math.cos(Math.PI * (1 - t)); return [xm + (R + 0.003) * Math.sign(c) * Math.abs(c) ** 0.55, y, D.z - 0.004 + 0.071 * Math.sin(Math.PI * t) ** 0.5]; };
  k.add(LEAF, tube(Array.from({ length: 41 }, (_, i) => bow(i / 40)), 0.0034, { sides: 8 }));
  for (let i = 0; i <= n; i++) { const [x, yy, z] = bow(i / n); bloom(k, x + 0.001 * Math.sin(i * 5), yy - 0.0024 + (i % 2) * 0.0012, z, 0.0058 + 0.0011 * Math.sin(i * 2.3), i, [0.35 * (x - xm) / R, -1, 0.35]); }
}

/** Les estrades : planches, guirlande, pieds de roseau. */
function stand(k) {
  for (const s of [1, -1]) {
    const face = s > 0 ? BAND[0][0] : BAND[2][0], wall = face - s * 0.031, [a, b] = [Math.min(wall, face), Math.max(wall, face)];
    for (let i = 0; i < 9; i++) k.add(i % 2 ? 'wood#a4602c' : 'wood#8f4f22', box(a, 0.4425 + i * 0.0126, 0.0335, b, 0.4547 + i * 0.0126, 0.037));
    k.add(GOLD, tube([[face, 0.441, 0.0362], [face, 0.556, 0.0362]], 0.0013, { sides: 7 }));
    for (const y of [0.445, 0.5, 0.553]) bloom(k, face - s * 0.0042, y, 0.0395, 0.0046, Math.round(y * 100), [s * 0.4, -0.3, 1]);
    for (const y of [0.4445, 0.5, 0.5545]) k.add('wood#7a3c1c', cyl(face - s * 0.0035, y, 0.0165, 0.003, 0.003, 0.033, { n: 14 }));
  }
}

/** Le château de feu : un mât de roseaux liés, à trois étages. Les roues sont ailleurs : elles tournent. */
function castle(k) {
  const { x, y } = TOWER, q = 0.0205, z0 = 0.058, z1 = 0.215;
  k.add('wood#7a4a20', turned([[0.0075, 0], [0.0075, z0 - 0.002]], [x, y, 0], 22));
  for (const z of [0.008, 0.02, 0.032, 0.044]) k.add('matte#d9c08a', hoop(x, y, z, 0.0078, 0.0012, 'z', { n: 26 }));
  k.add('wood#8a5424', box(x - q - 0.003, y - q - 0.003, z0 - 0.003, x + q + 0.003, y + q + 0.003, z0));
  const at = (sx, sy, z) => { const t = 1 - 0.35 * ((z - z0) / (z1 - z0)); return [x + sx * q * t, y + sy * q * t, z]; };
  const C4 = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (const [a, b] of C4) k.add(REED, tube([at(a, b, z0), at(a, b, z1)], 0.0017, { sides: 8 }));
  const F = [z0 + 0.002, 0.098, 0.137, 0.176, z1 - 0.002];
  F.forEach((z, i) => C4.forEach((c, j) => {
    const d = C4[(j + 1) % 4];
    k.add(REED, tube([at(...c, z), at(...d, z)], 0.0013, { sides: 7 }));
    if (i < 4) k.add(REED, tube([at(...c, z), at(...d, F[i + 1])], 0.0011, { sides: 6 }));
    k.add('matte#efe0b8', ball3(...at(...c, z), 0.0024, { n: 9 }));
  }));
  // Fusées de papier liées aux montants.
  for (let i = 0; i < 12; i++) { const [a, b] = C4[i % 4], z = 0.07 + i * 0.0115, [u, v] = at(a, b, z); k.add([MAGENTA, TURQ, 'matte#ffb325'][i % 3], cyl(u + a * 0.0026, v + b * 0.0026, z, 0.0018, 0.0018, 0.013, { n: 10 })); k.add(LIME, cone3(u + a * 0.0026, v + b * 0.0026, z + 0.0065, 0.0021, 0.0045, 10)); }
  k.add('wood#7a4a20', tube([[x, y, z1 - 0.004], [x, y, z1 + 0.016]], 0.0015, { sides: 8 }));
}

/** Le socle du crâne : sucre moulé, et un collier d'œillets. */
export const CHEEK = [[0.0305, 0.7165], [0.049, 0.748], [0.0535, 0.8], [0.0435, 0.852], [0, 0.8855]];
function plinth(k) {
  const S = SKULL, side = (s, c = 0) => CHEEK.map(([u, y]) => [S.x + s * Math.max(0, u - c), y - (y > 0.86 ? c : 0)]);
  const smooth = (l) => { const c = new THREE.CatmullRomCurve3(l.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal'); return c.getPoints(26).map((p) => [p.x, p.y]); };
  for (const s of [-1, 1]) k.add(SUGAR, ribbon(side(s), 0, 0.0325, s));
  const o = [...side(1, 0.0006), ...side(-1, 0.0006).reverse().slice(1)];
  o.push([S.x - S.half - 0.001, S.back + 0.003], [S.x + S.half + 0.001, S.back + 0.003]);
  k.add(SUGAR, plate(o, 0.0315, 0.0025, { bevel: 0.0006 }));
  for (const s of [-1, 1]) {
    k.add(MAGENTA, tube(side(s).map(([x, y]) => [x, y, 0.0045]), 0.0013, { sides: 7 }));
    const l = smooth(side(s, 0.004)), n = 13;
    for (let i = 0; i < n; i++) { const [x, y] = l[Math.round(((i + 0.5) * 26) / n)]; bloom(k, x, y, 0.0372, 0.0072 + 0.0008 * Math.sin(i * 3), i + (s > 0 ? 0 : 20), [0.35 * s, -0.2, 1]); }
  }
  // La gorge : rouge profond.
  k.add('matte#6a0d2a', box(S.x - S.half + 0.0012, S.back - 0.0035, 0.0005, S.x + S.half - 0.0012, S.back - 0.0022, 0.0312));
}
const ribbon = (pts, z0, z1, s) => { const pos = [], idx = []; pts.forEach(([x, y]) => pos.push(x - AXIS, z0, -y, x - AXIS, z1, -y)); for (let i = 0; i < pts.length - 1; i++) { const p = i * 2; idx.push(...(s > 0 ? [p, p + 2, p + 1, p + 1, p + 2, p + 3] : [p, p + 1, p + 2, p + 1, p + 3, p + 2])); } const g = mesh(pos, idx).toNonIndexed(); g.computeVertexNormals(); g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i)); return g; };

/** Les œillets du pont : une lisière de chaque côté, et deux arches de fleurs. */
function bridge(k) {
  const P = RAMPS.petales, curve = new THREE.CatmullRomCurve3(P.map(([x, y, z]) => new THREE.Vector3(x, y, z)), false, 'centripetal'), n = 34;
  for (let i = 3; i < n - 3; i++) for (const s of [-1, 1]) {
    const t = i / n, p = curve.getPoint(t), d = curve.getTangent(t), l = Math.hypot(d.x, d.y), o = 0.0312;
    const x = p.x + (s * o * d.y) / l, y = p.y - (s * o * d.x) / l;
    if (s > 0 && y > 0.74 && y < 0.905) continue; // côté crâne, il n'y a pas la place
    bloom(k, x, y, p.z + 0.017, 0.0052 + 0.0007 * Math.sin(i * 2.7 + s), i + (s > 0 ? 7 : 0), [s * d.y * 0.5, -s * d.x * 0.5 - 0.3, 1]);
  }
  // Sous la gouttière de verre, un lit de pétales.
  const leaves = [[], [], []]; let q = 11; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 620; i++) {
    const t = 0.03 + 0.95 * rnd(), p = curve.getPoint(t), d = curve.getTangent(t), l = Math.hypot(d.x, d.y), u = (rnd() * 2 - 1) * 0.0225, a = rnd() * 7, s = 0.0034 + 0.0022 * rnd();
    const c = [p.x + (u * d.y) / l, p.y - (u * d.x) / l, p.z - 0.0026 - 0.0008 * rnd()], pos = [c[0] - AXIS, c[2] + 0.0004, -c[1]], idx = [];
    for (let j = 0; j < 8; j++) { const b = (j * Math.PI) / 4, m = s * Math.cos(b), n = s * 0.58 * Math.sin(b), dx = m * Math.cos(a) - n * Math.sin(a), dy = m * Math.sin(a) + n * Math.cos(a); pos.push(c[0] + dx - AXIS, c[2] + (dx * d.x + dy * d.y) * (d.z / (l * l)) * l, -(c[1] + dy)); idx.push(0, 1 + j, 1 + ((j + 1) % 8)); }
    if (p.z > 0.004) leaves[i % 3].push(mesh(pos, idx));
  }
  [MARI, MARI2, 'matte#e0600c'].forEach((m, i) => k.add(m, ...leaves[i]));
  const [x, y] = P[0], hoopAt = (yy, z, w, h) => { for (let i = 0; i <= 24; i++) { const a = (i * Math.PI) / 24, c = Math.cos(a); bloom(k, x - 0.002 - w * Math.sign(c) * Math.abs(c) ** 0.6, yy, z + h * Math.sin(a) ** 0.6, 0.0056 + 0.0009 * Math.sin(i * 2.1), i, [-0.4 * c, -1, 0.5]); } k.add(LEAF, tube(Array.from({ length: 25 }, (_, i) => { const a = (i * Math.PI) / 24, c = Math.cos(a); return [x - 0.002 - w * Math.sign(c) * Math.abs(c) ** 0.6, yy + 0.002, z + h * Math.sin(a) ** 0.6]; }), 0.0026, { sides: 7 })); };
  hoopAt(y + 0.05, 0.018, 0.0295, 0.044);
}

/** Le bourg, au fond : l'église de pierre verte, les maisons, le panthéon et ses cierges. */
function town(k) {
  const L = LEFT + 0.003, R = LANE.right - 0.003, z = 0.045, GREEN = 'matte#b4ba96', PALE = 'matte#d9d6b8', { x: cx, y: cy } = CHURCH;
  k.add('matte#4a2c3a', box(L, 1.228, 0.0355, R, 1.432, z));
  // Coins hors de l'arche : terre battue, tapis de pétales.
  const arch = (z0) => { const s = new THREE.Shape(), l = LEFT + 0.002 - AXIS, r = LANE.right - 0.002 - AXIS, q = ARCH.r + 0.0025, y0 = 1.02, a = Math.asin((y0 - ARCH.y) / q); s.moveTo(l, y0); for (let i = 0; i <= 60; i++) { const b = Math.PI - a - ((Math.PI - 2 * a) * i) / 60; s.lineTo(Math.max(l, Math.min(r, ARCH.x - AXIS + q * Math.cos(b))), ARCH.y + q * Math.sin(b)); } s.lineTo(r, y0); s.lineTo(r, 1.232); s.lineTo(l, 1.232); s.closePath(); return new THREE.ShapeGeometry(s, 1).rotateX(-Math.PI / 2).translate(0, z0, 0); };
  k.add('matte#4a2c3a', arch(0.0368));
  let q = 7; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 90; i++) { const x = L + rnd() * (R - L), y = 1.04 + rnd() * 0.19, d = Math.hypot(x - ARCH.x, y - ARCH.y); if (d < ARCH.r + 0.012 || x < L + 0.006 || x > R - 0.006) continue; bloom(k, x, y, 0.039, 0.0038 + 0.0026 * rnd(), i); }
  // L'église : façade à trois corps, deux tours à coupole de tuiles.
  const W = 0.04, H = 0.105;
  k.add(GREEN, box(cx - W, cy, z, cx + W, cy + 0.045, z + H));
  k.add(PALE, standing([[cx - W - 0.002, z + H], [cx - W - 0.002, z + H + 0.004], [cx - 0.024, z + H + 0.006], [cx - 0.019, z + H + 0.018], [cx - 0.009, z + H + 0.024], [cx, z + H + 0.031], [cx + 0.009, z + H + 0.024], [cx + 0.019, z + H + 0.018], [cx + 0.024, z + H + 0.006], [cx + W + 0.002, z + H + 0.004], [cx + W + 0.002, z + H]], cy - 0.002, 0.005, { bevel: 0.0008 }));
  for (const h of [0.036, 0.072, 0.1]) k.add(PALE, box(cx - W - 0.0015, cy - 0.0035, z + h, cx + W + 0.0015, cy + 0.001, z + h + 0.0032));
  for (const s of [-1, 1]) for (const u of [0.0165, 0.0255, 0.037]) for (const [a, b] of [[0, 0.036], [0.0392, 0.072], [0.0752, 0.1]]) k.add(PALE, turned([[0.0024, 0], [0.0024, 0.002], [0.0017, 0.0035], [0.0015, b - a - 0.004], [0.0025, b - a - 0.001], [0.0025, b - a]], [cx + s * u, cy - 0.0018, z + a], 12));
  const door = (x, z0, w, h, kind, y = cy - 0.0008) => k.add(kind, standing([[x - w, z0], [x - w, z0 + h], ...Array.from({ length: 9 }, (_, i) => { const a = Math.PI - (i * Math.PI) / 8; return [x + w * Math.cos(a), z0 + h + w * Math.sin(a)]; }), [x + w, z0 + h], [x + w, z0]], y, 0.0008, { bevel: 0 }));
  door(cx, z, 0.0105, 0.0205, 'glow#ff9a3c:3'); door(cx, z + 0.0405, 0.0072, 0.0175, 'glow#ffb860:3'); door(cx, z + 0.0775, 0.006, 0.011, 'glow#ffb860:3');
  for (const s of [-1, 1]) { door(cx + s * 0.0208, z + 0.008, 0.0028, 0.014, 'matte#7d8468'); door(cx + s * 0.0208, z + 0.046, 0.0028, 0.014, 'matte#7d8468'); door(cx + s * 0.031, z + 0.046, 0.0034, 0.014, 'glow#ff9a3c:3'); k.add(SUGAR, ball3(cx + s * 0.0208, cy - 0.0025, z + 0.0245, 0.0019, { n: 9 }), ball3(cx + s * 0.0208, cy - 0.0025, z + 0.0625, 0.0019, { n: 9 }), cone3(cx + s * 0.0208, cy - 0.0025, z + 0.0095, 0.0024, 0.013, 10), cone3(cx + s * 0.0208, cy - 0.0025, z + 0.0475, 0.0024, 0.013, 10)); }
  for (const s of [-1, 1]) {
    const x = cx + s * 0.054, y = cy + 0.016, w = 0.0165;
    k.add(GREEN, box(x - w, y - w, z, x + w, y + w, z + 0.11));
    for (const h of [0.036, 0.072, 0.108]) k.add(PALE, box(x - w - 0.0018, y - w - 0.0018, z + h, x + w + 0.0018, y + w + 0.0018, z + h + 0.0032));
    for (const [z0, r] of [[z + 0.1112, 0.0148], [z + 0.1392, 0.0122]]) { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 1]]) k.add(GREEN, box(x + a * (r - 0.0022) - 0.0024, y + b * (r - 0.0022) - 0.0024, z0, x + a * (r - 0.0022) + 0.0024, y + b * (r - 0.0022) + 0.0024, z0 + 0.0235)); k.add(PALE, box(x - r - 0.0015, y - r - 0.0015, z0 + 0.0235, x + r + 0.0015, y + r + 0.0015, z0 + 0.0275)); k.add('aged#a8783a', turned([[0.006, 0.006], [0.0055, 0.0075], [0.0036, 0.013], [0.0022, 0.0165], [0, 0.017]], [x, y, z0], 20)); k.add('glow#ff9a3c:3', box(x - r + 0.0028, y + r - 0.0034, z0, x + r - 0.0028, y + r - 0.0028, z0 + 0.0232)); }
    const N = 12; for (let i = 0; i < N; i++) k.add(i % 2 ? 'paint#e9a52a' : 'paint#0f7f8a', at3(new THREE.LatheGeometry(Array.from({ length: 9 }, (_, j) => { const a = (j * Math.PI) / 16; return new THREE.Vector2(0.0135 * Math.cos(a), 0.0155 * Math.sin(a)); }), 3, (i / N) * Math.PI * 2, (Math.PI * 2) / N), x, y, z + 0.1667));
    k.add(PALE, turned([[0.0036, 0.181], [0.0036, 0.1865], [0.0042, 0.1872], [0, 0.1912]], [x, y, z], 14)); k.add(GOLD, tube([[x, y, z + 0.19], [x, y, z + 0.202]], 0.0009, { sides: 6 }), tube([[x - 0.0034, y, z + 0.1975], [x + 0.0034, y, z + 0.1975]], 0.0009, { sides: 6 }));
  }
  k.add(GOLD, tube([[cx, cy, z + H + 0.03], [cx, cy, z + H + 0.042]], 0.001, { sides: 6 }), tube([[cx - 0.0036, cy, z + H + 0.038], [cx + 0.0036, cy, z + H + 0.038]], 0.001, { sides: 6 }));
  // Maisons de chaux vive, de part et d'autre.
  const house = (x0, x1, y, h, c, trim, n) => {
    k.add(c, box(x0, y, z, x1, y + 0.04, z + h)); k.add(trim, box(x0 - 0.001, y - 0.0015, z + h, x1 + 0.001, y + 0.042, z + h + 0.004), box(x0, y - 0.0008, z, x1, y, z + 0.009));
    const w = (x1 - x0) / n; for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * w; if (i % 2) { door(x, z, 0.0046, 0.0155, 'wood#5a2c14', y - 0.0012); } else { k.add('glow#ffb04c:3', box(x - 0.0042, y - 0.001, z + 0.014, x + 0.0042, y - 0.0004, z + 0.026)); k.add('iron', ...[-0.0028, 0, 0.0028].map((u) => tube([[x + u, y - 0.0018, z + 0.0135], [x + u, y - 0.0018, z + 0.0265]], 0.0008, { sides: 5 }))); k.add(LIME, box(x - 0.0056, y - 0.0016, z + 0.0262, x + 0.0056, y - 0.0002, z + 0.0282)); } }
  };
  house(X(0.151), X(0.2), 1.35, 0.05, 'matte#d9476e', LIME, 3); house(X(0.2), R, 1.342, 0.062, 'matte#e8a43a', 'matte#8a2c4a', 4); house(X(-0.05), X(0.003), 1.352, 0.046, 'matte#2a9aa6', LIME, 3);
  // Le panthéon : une colline, ses tombes blanches fleuries, des cierges partout.
  const hill = (u, y) => z + 0.052 * Math.exp(-(((u + 0.17) / 0.07) ** 2)) * Math.min(1, Math.max(0, (y - 1.24) / 0.15)) + 0.004 * Math.sin(u * 60 + y * 40);
  { const A = 34, B = 20, pos = [], idx = []; for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) { const u = -0.267 + (0.215 * i) / A, y = 1.234 + (0.194 * j) / B; pos.push(u, (j === 0 ? z - 0.002 : hill(u, y)), -y); } for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const a = i * (B + 1) + j, b = a + B + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } k.add('matte#3c2a48', mesh(pos, idx)); }
  const tomb = (u, y, s, c) => { const x = X(u), h = hill(u, y) - 0.0015; k.add(c, box(x - 0.0075 * s, y, h, x + 0.0075 * s, y + 0.012 * s, h + 0.007 * s)); k.add(LIME, tube([[x, y + 0.01 * s, h + 0.006 * s], [x, y + 0.01 * s, h + 0.028 * s]], 0.0016 * s, { sides: 7 }), tube([[x - 0.0068 * s, y + 0.01 * s, h + 0.0205 * s], [x + 0.0068 * s, y + 0.01 * s, h + 0.0205 * s]], 0.0016 * s, { sides: 7 })); for (const o of [-1, 1]) candle(k, x + o * 0.0105 * s, y + 0.001, h + 0.0015, 0.0075 * s, 0.0019 * s); for (let i = 0; i < 3; i++) bloom(k, x + (i - 1) * 0.0046 * s, y - 0.0012, h + 0.0072 * s, 0.0032 * s, i + Math.round(u * 100)); bloom(k, x, y + 0.0082 * s, h + 0.0205 * s, 0.0036 * s, 2, [0, -1, 0.3]); };
  [[-0.235, 1.262, 1.05, SUGAR], [-0.186, 1.255, 1.1, 'matte#6fb7bd'], [-0.135, 1.262, 1.05, SUGAR], [-0.09, 1.258, 1, 'matte#e08aa8'], [-0.212, 1.31, 1, 'matte#e8c060'], [-0.158, 1.316, 1, SUGAR], [-0.108, 1.312, 0.95, 'matte#6fb7bd'], [-0.238, 1.362, 0.95, SUGAR], [-0.186, 1.37, 1, 'matte#e08aa8'], [-0.133, 1.366, 0.95, SUGAR]].forEach((t) => tomb(...t));
  // Un chemin de pétales, de l'arche au parvis.
  for (let i = 0; i < 44; i++) { const t = i / 43; for (const s of [-1, 1]) bloom(k, X(0.02) + (cx - X(0.02)) * t + s * 0.0085, 1.238 + (cy - 1.246) * t, z + 0.0016, 0.0031, i + s); }
  k.add(GOLD, standing([[L, 0.284], [R, 0.284], [R, 0.292], [L, 0.292]], 1.427, 0.006, { bevel: 0.0008 }));
  void V;
}
