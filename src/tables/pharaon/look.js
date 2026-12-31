// Le Tombeau scellé : voyants, lampes, et ce qui ne bouge pas : dalles de grès, colonnes papyrus, chapelle d'Anubis, caisses du chantier,
// socle de granit, pied de la balance, vases canopes. La lumière est celle d'une lampe à pétrole.
import * as THREE from 'three/webgpu';
import { ARCH, LANE, LEFT, RIGHT, X } from '../../kit/cabinet.js';
import { arrow, bottomInserts, lamps, ringOf, rowOf, spot } from '../../kit/look.js';
import { at3, ball3, box, cyl, hoop, plate, standing, tube, turned } from '../../view/geo.js';
import { DISQUE, JARS, PIT, RAMPS, SCALE, SHAFT, SLABS, TOMB, build, inTomb } from './plan.js';

export { build };
export const FLOOR = [0.26, 0.2, 0.13];
export const PRINT = [0.36, 0.28, 0.17];
export const FLIPPER = { cap: '#e8d4a2', band: '#1d4e8c', hub: 'brass', spinner: '#8f2f1e' };
export const DOMES = [[1, 0.72, 0.32], [1, 0.62, 0.24], [1, 0.72, 0.32]];
export const C = [DISQUE.x, DISQUE.y];
export const GOLD = 'metal#dba23a', COPPER = 'metal#c07a48', GRES = 'matte#c9a56e', GRES2 = 'matte#b48e58', GRANIT = 'matte#5a4a44', ALBATRE = 'matte#efe0bf', LAPIS = 'paint#1f4a8a', TURQ = 'paint#3b9a8c', OCHRE = 'paint#a8452a', EBENE = 'paint#17120f', PLANK = 'wood#a5834f', PLANK2 = 'wood#8a6a3c';
const TINT = [0xffc04a, 0x4f9cff, 0xff6a42, 0x46d8a0, 0xffe2a0, 0x9fc8ff];
export const INSERTS = [
  arrow('orbite-g', -0.186, 0.546, 0.034, 0.72, 0xffe2a0), arrow('sceau', -0.133, 0.561, X(-0.183), 0.7, 0xff8a4a), arrow('sarcophage', -0.08, 0.572, X(-0.113), 0.72, 0xffc23a), arrow('escalier', -0.018, 0.577, X(0), 0.8, 0xfff0c8),
  arrow('barque', 0.041, 0.576, X(0.08), 0.64, 0x5fb0ff), arrow('puits', 0.098, 0.569, PIT.x, PIT.y, 0x46d8a0), arrow('orbite-d', 0.15, 0.557, 0.5265, 0.72, 0xffe2a0), arrow('miroir', 0.196, 0.536, RIGHT - 0.0165, 0.55, 0xffa45a),
  ...ringOf('mission', 6, C, 0.0725, 150, -150, TINT, 0.0092),
  ...ringOf('couvercle', 3, C, 0.1065, 107, 73, [0xffa45a, 0xe8eeff, 0xffc23a], 0.0078),
  ...ringOf('dalle', 3, C, 0.1065, 163, 197, 0xff6a42, 0.0066),
  ...ringOf('sable', 3, C, 0.1065, -17, 17, 0xffe2a0, 0.0066),
  spot('cap', X(-0.032), 0.3105, 0xffe08a), spot('extra', X(0.032), 0.3105, 0xff4a45),
  ...rowOf('sistre', 4, [0.034, 0.662], [0.034, 0.752], 0xff5a4a, 0.0066),
  ...rowOf('miroir', 3, [RIGHT - 0.0372, 0.489], [RIGHT - 0.0372, 0.557], 0xffb060, 0.0062),
  spot('sceau', X(-0.183), 0.678, 0xff8a4a, 0.0066),
  ...bottomInserts(0x6fb4ff, 0xffc860),
];
export const LAMPS = lamps({
  tint: [1, 0.68, 0.36], cold: [0.46, 0.6, 0.9],
  general: [[X(-0.234), 0.682], [X(0.234), 0.682], [X(-0.2), 1.0], [X(0.06), 1.15], [X(-0.02), 0.985], [X(0.2), 0.985], [X(-0.105), 0.965], [0.543, 0.43], [LEFT + 0.007, 0.41], [X(0.122), 0.655], [X(0.235), 0.86]],
  bumpers: JARS.flatMap(([x, y], i) => [0.5, 2.6, 4.7].map((a) => ({ at: [x + 0.034 * Math.cos(a), y + 0.034 * Math.sin(a), 0.03], color: DOMES[i], power: 0.009 }))),
  mood: [
    { at: [X(-0.05), 0.68, 0.09], color: [1, 0.76, 0.42], power: 0.01 }, { at: [X(-0.17), 0.66, 0.1], color: [1, 0.76, 0.42], power: 0.01 },
    { at: [X(-0.15), 1.255, 0.13], color: [1, 0.64, 0.3], power: 0.018 }, { at: [X(0.02), 1.235, 0.16], color: [1, 0.7, 0.36], power: 0.02 }, { at: [X(0.2), 1.25, 0.12], color: [1, 0.64, 0.3], power: 0.018 },
    { at: [SCALE.x, 0.94, 0.17], color: [1, 0.74, 0.4], power: 0.009 }, { at: [PIT.x, 0.71, 0.07], color: [0.5, 0.9, 0.75], power: 0.004 },
  ],
});
export const SLABZ = 0.036;
/** Miroirs de cuivre : [x, y, z] ; le soleil entre par la fente du fond, et finit sur le cercueil. */
export const SUN = [X(-0.245), 1.4, 0.212];
export const MIRRORS = [[X(0.222), 1.262, 0.118], [X(-0.2), 1.238, 0.158], [X(0.186), 0.79, 0.098]];
export const LANTERN = [X(-0.075), 1.262, SLABZ];

/** Vases canopes : panse d'albâtre ; les têtes sont mobiles. */
export const bumper = (k, [x, y], i, z) => {
  k.add(ALBATRE, turned([[0.0185, 0], [0.0195, 0.0015], [0.0205, 0.008], [0.0228, 0.018], [0.0238, 0.0265], [0.0225, 0.0325], [0.0195, 0.0365], [0.0205, 0.04], [0.0205, 0.0425], [0, 0.0425]], [x, y, z], 44));
  const c = [LAPIS, OCHRE, TURQ][i];
  k.add(c, hoop(x, y, z + 0.0335, 0.0222, 0.0009, 'z', { n: 44 }), hoop(x, y, z + 0.0065, 0.0206, 0.0009, 'z', { n: 44 }));
  // Colonne de signes, incisée face au joueur.
  for (const [u, h, w] of [[0, 0.028, 0.0034], [-0.0022, 0.0232, 0.0022], [0.0026, 0.0232, 0.0022], [0, 0.0185, 0.0042], [0, 0.0142, 0.0028], [0, 0.0105, 0.0036]]) { const r = h < 0.018 ? 0.0205 + (h - 0.008) * 0.23 : h < 0.0265 ? 0.0228 + (h - 0.018) * 0.118 : 0.0238 - (h - 0.0265) * 0.22; k.add(c, box(x + u - w / 2, y - r - 0.0005, z + h - 0.0011, x + u + w / 2, y - r + 0.0016, z + h + 0.0011)); }
  k.add(GOLD, hoop(x, y, z + 0.0425, 0.0208, 0.0012, 'z', { n: 44 }));
};
const stageFloor = (z, h) => {
  const L = LEFT + 0.002, R = LANE.right - 0.002, out = [], r = ARCH.r + 0.0035, y0 = 1.04, a = Math.asin((y0 - ARCH.y) / r);
  out.push([L, y0]); for (let i = 0; i <= 60; i++) { const q = Math.PI - a - ((Math.PI - 2 * a) * i) / 60; out.push([Math.max(L, Math.min(R, ARCH.x + r * Math.cos(q))), ARCH.y + r * Math.sin(q)]); }
  out.push([R, y0], [R, 1.434], [L, 1.434]);
  return plate(out, z, h, { bevel: 0 });
};
export function parts(k) { chamber(k); shrine(k); camp(k); plinth(k); stairs(k); pit(k); balance(k); grooves(k); }

/** La chambre : dallage, colonnes papyrus, corniche à gorge, disque ailé. */
function chamber(k) {
  const L = LEFT + 0.003, R = LANE.right - 0.003, z = SLABZ, m = (L + R) / 2;
  k.add('matte#a07c4a', stageFloor(0.0005, z - 0.0005));
  // Dalles inégales, posées une à une.
let q = 7; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647;
  // Une dalle qui mord sur l'arche est retaillée : bandes étroites, arrêtées à la courbe.
  const reach = (y0) => (y0 > ARCH.y + ARCH.r + 0.006 ? 0 : Math.sqrt(Math.max(0, (ARCH.r + 0.006) ** 2 - (y0 - ARCH.y) ** 2)));
  for (let j = 0, y = 1.0405; y < 1.43; j++) {
    const h = 0.026 + 0.01 * rnd();
    for (let x = L - 0.02 * rnd(); x < R;) {
      const w = 0.03 + 0.032 * rnd(), a = Math.max(L, x), b = Math.min(R, x + w), y1 = Math.min(1.433, y + h), kind = [GRES, GRES2, 'matte#c09a62', 'matte#a98350'][Math.floor(rnd() * 4)], top = z + 0.0008 + 0.0007 * rnd(), n = reach(y) > 0 && b > ARCH.x - reach(y) && a < ARCH.x + reach(y) ? 6 : 1;
      if (n === 1) { if (b - a > 0.0025) k.add(kind, box(a + 0.0006, y + 0.0006, z - 0.001, b - 0.0006, y1 - 0.0006, top, 0.02)); } else for (const side of [-1, 1]) {
        const rows = Array.from({ length: 9 }, (_, i) => { const c = y + 0.0006 + ((y1 - y - 0.0012) * i) / 8, e = ARCH.x + side * reach(c); return side < 0 ? [a + 0.0006, Math.min(b - 0.0006, e), c] : [Math.max(a + 0.0006, e), b - 0.0006, c]; }).filter(([p, q]) => q - p > 0.0012);
        if (rows.length > 2) k.add(kind, plate([...rows.map(([, q, c]) => [q, c]), ...rows.reverse().map(([p, , c]) => [p, c])], z - 0.001, top - z + 0.001, { bevel: 0.0002 }));
      }
      x += w;
    }
    y += h;
  }
  for (let j = 0, y = 1.0405; y < 1.43; j++) { const h = 0.026 + 0.01 * rnd(); for (let x = L - 0.02 * rnd(); x < R;) { const w = 0.03 + 0.032 * rnd(), a = Math.max(L, x), b = Math.min(R, x + w), y1 = Math.min(1.433, y + h), f = Math.hypot(Math.max(0, Math.abs((Math.abs(a - ARCH.x) < Math.abs(b - ARCH.x) ? a : b) - ARCH.x)), y - ARCH.y); if (b - a > 0.006 && (y > 1.216 || f > ARCH.r + 0.005) && !(a < ARCH.x && b > ARCH.x && y < 1.216)) k.add([GRES, GRES2, 'matte#c09a62', 'matte#a98350'][Math.floor(rnd() * 4)], box(a + 0.0006, y + 0.0006, z - 0.001, b - 0.0006, y1 - 0.0006, z + 0.0008 + 0.0007 * rnd(), 0.05)); x += w; } y += h; }
  // Colonnes : base, fût fasciculé, chapiteau en ombelle peint.
  for (const s of [-1, 1]) {
    const x = m + s * (m - L - 0.0175), y = 1.246, H = 0.196;
    k.add(GRES2, turned([[0.0168, 0], [0.0172, 0.002], [0.0172, 0.006], [0.0155, 0.0085], [0, 0.0085]], [x, y, z], 40));
    k.add('matte#d8b67c', ...Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return tube([[x + 0.0066 * Math.cos(a), y + 0.0066 * Math.sin(a), z + 0.008], [x + 0.0074 * Math.cos(a), y + 0.0074 * Math.sin(a), z + 0.05], [x + 0.0062 * Math.cos(a), y + 0.0062 * Math.sin(a), z + 0.132]], 0.0046, { sides: 12, step: 0.012 }); }));
    ['paint#1f4a8a', 'paint#a8452a', 'paint#3b8a68', 'paint#d9a441', 'paint#1f4a8a'].forEach((c, i) => k.add(c, turned([[0.0112, 0], [0.0118, 0.0006], [0.0118, 0.0034], [0.0112, 0.004]], [x, y, z + 0.122 + i * 0.0044], 36)));
    k.add('matte#d8b67c', turned([[0.0105, 0.144], [0.0118, 0.152], [0.0165, 0.166], [0.0212, 0.1735], [0.0212, 0.1755], [0, 0.1755]], [x, y, z], 44));
    for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8, p = (r, h) => [x + r * Math.cos(a), y + r * Math.sin(a), z + h]; k.add(['paint#3b8a68', 'paint#1f4a8a'][i % 2], tube([p(0.0112, 0.1455), p(0.0124, 0.152), p(0.0171, 0.1662), p(0.0212, 0.1728)], (t) => 0.0016 * (1 - 0.4 * t), { sides: 6, step: 0.005 })); }
    k.add(GRES2, box(x - 0.011, y - 0.011, z + 0.1755, x + 0.011, y + 0.011, z + 0.183)); void H;
  }
  // Architrave, tore et gorge.
  k.add('matte#cfa968', box(L, 1.2345, z + 0.183, R, 1.2575, z + 0.2015, 0.05));
  k.add('matte#d8b67c', tube([[L, 1.2335, z + 0.2035], [R, 1.2335, z + 0.2035]], 0.0026, { sides: 10, step: 0.03 }));
  const N = 47, w = (R - L) / N;
  for (let i = 0; i < N; i++) { const x = L + w * (i + 0.5); k.add(['paint#1f4a8a', 'paint#e3cea0', 'paint#a8452a', 'paint#e3cea0', 'paint#3b8a68', 'paint#e3cea0'][i % 6], tube([[x, 1.2365, z + 0.2055], [x, 1.2335, z + 0.2125], [x, 1.2265, z + 0.2205]], w * 0.47, { sides: 8, step: 0.004 })); }
  k.add('matte#cfa968', box(L, 1.2235, z + 0.2225, R, 1.2575, z + 0.2265, 0.05), box(L, 1.2375, z + 0.2, R, 1.2575, z + 0.2235, 0.05));
  // Disque ailé, au milieu de l'architrave.
  k.add('paint#b8432a', at3(new THREE.SphereGeometry(0.0082, 30, 18).scale(1, 1, 0.4), m, 1.2325, z + 0.1925)); k.add(GOLD, hoop(m, 1.2322, z + 0.1925, 0.0088, 0.0012, 'y', { n: 36 }));
  for (const s of [-1, 1]) {
    for (let r = 0; r < 2; r++) for (let i = 0; i < 13; i++) { const t = i / 12, x = m + s * (0.013 + 0.085 * t), l = (0.0145 - 0.006 * t) * (r ? 0.55 : 1); k.add([['paint#1f4a8a', 'paint#3b9a8c'], ['paint#d9a441', 'paint#a8452a']][r][i % 2], tube([[x, 1.2338 - r * 0.0012, z + 0.1985], [x + s * 0.0035, 1.2338 - r * 0.0012, z + 0.1985 - l]], 0.0026, { sides: 6, step: 0.01 })); }
    k.add(GOLD, tube([[m + s * 0.009, 1.2322, z + 0.1992], [m + s * 0.1, 1.2322, z + 0.1992]], 0.0014, { sides: 7, step: 0.02 }), tube([[m + s * 0.007, 1.2318, z + 0.187], [m + s * 0.013, 1.231, z + 0.1835], [m + s * 0.0165, 1.2305, z + 0.189], [m + s * 0.015, 1.23, z + 0.1935]], 0.0013, { sides: 7 }));
  }
}
/** Anubis couché sur sa chapelle dorée. */
function shrine(k) {
  const x = X(0.012), y = 1.33, z = SLABZ + 0.0015, w = 0.05, d = 0.02;
  k.add('wood#5b3d20', box(x - w - 0.012, y - 0.0135, z, x + w + 0.012, y - 0.0105, z + 0.0045), box(x - w - 0.012, y + 0.0105, z, x + w + 0.012, y + 0.0135, z + 0.0045));
  k.add(GOLD, box(x - w, y - d, z + 0.0045, x + w, y + d, z + 0.0405, 0.02));
  k.add(GOLD, plate([[x - w - 0.0035, y - d - 0.0035], [x + w + 0.0035, y - d - 0.0035], [x + w + 0.0035, y + d + 0.0035], [x - w - 0.0035, y + d + 0.0035]], z + 0.043, 0.003, { bevel: 0.0008 }), tube([[x - w, y - d - 0.0007, z + 0.0412], [x + w, y - d - 0.0007, z + 0.0412]], 0.0013, { sides: 8, step: 0.02 }), tube([[x - w, y - d - 0.0007, z + 0.0065], [x + w, y - d - 0.0007, z + 0.0065]], 0.0011, { sides: 8, step: 0.02 }));
  // Panneaux : piliers djed et nœuds, en relief.
  for (let i = 0; i < 12; i++) { const u = x - w + 0.0048 + i * 0.00822; if (i % 2) { k.add(OCHRE, tube([[u, y - d - 0.0006, z + 0.011], [u, y - d - 0.0006, z + 0.023]], 0.0012, { sides: 6 }), tube([[u, y - d - 0.0006, z + 0.023], [u - 0.0021, y - d - 0.0006, z + 0.0275], [u, y - d - 0.0006, z + 0.0325], [u + 0.0021, y - d - 0.0006, z + 0.0275], [u, y - d - 0.0006, z + 0.023]], 0.0008, { sides: 6, step: 0.0015 })); } else { k.add(LAPIS, tube([[u, y - d - 0.0006, z + 0.011], [u, y - d - 0.0006, z + 0.0325]], 0.0014, { sides: 6 }), ...[0.024, 0.0265, 0.029, 0.0315].map((h) => box(u - 0.0026, y - d - 0.0014, z + h - 0.0006, u + 0.0026, y - d, z + h + 0.0006))); } }
  // Le chacal : corps, pattes allongées, col droit, oreilles hautes.
  const Z = z + 0.046, b = (dx, dy, dz, r, o) => ball3(x + dx, y + dy, Z + dz, r, { n: 26, ...o });
  k.add(EBENE, b(0.012, 0, 0.0115, 0.0102, { sx: 2.5, sy: 0.92, sz: 0.98 }), b(-0.0135, 0, 0.0165, 0.0095, { sx: 0.95, sy: 0.85, sz: 1.35 }), b(0.032, 0.0055, 0.0088, 0.009, { sx: 1.25, sy: 0.6, sz: 0.95 }), b(0.032, -0.0055, 0.0088, 0.009, { sx: 1.25, sy: 0.6, sz: 0.95 }));
  k.add(EBENE, tube([[x - 0.0145, y, Z + 0.016], [x - 0.0185, y, Z + 0.029], [x - 0.0205, y, Z + 0.0385]], (t) => 0.0068 - 0.0022 * t, { sides: 16, step: 0.002 }), b(-0.0225, 0, 0.0415, 0.0058, { sx: 1.25, sy: 0.88, sz: 0.95 }), tube([[x - 0.0255, y, Z + 0.0415], [x - 0.0345, y, Z + 0.0385], [x - 0.0405, y, Z + 0.0366]], (t) => 0.0036 - 0.0018 * t, { sides: 14, step: 0.0015 }), b(-0.0408, 0, 0.0366, 0.0017));
  for (const s of [-1, 1]) { k.add(EBENE, tube([[x - 0.0195, y + s * 0.003, Z + 0.0445], [x - 0.0188, y + s * 0.0045, Z + 0.0525], [x - 0.0192, y + s * 0.0045, Z + 0.0605]], (t) => 0.0024 * Math.sin(Math.PI * Math.min(1, 0.32 + 0.66 * t)) + 0.0003, { sides: 10, step: 0.0012 }), tube([[x - 0.0125, y + s * 0.0055, Z + 0.0075], [x - 0.0235, y + s * 0.0058, Z + 0.0032], [x - 0.041, y + s * 0.0058, Z + 0.0026]], (t) => 0.0034 - 0.001 * t, { sides: 12, step: 0.002 }), b(-0.0425, s * 0.0058, 0.0024, 0.0027, { sx: 1.3 }), tube([[x + 0.034, y + s * 0.0085, Z + 0.004], [x + 0.018, y + s * 0.0095, Z + 0.0023]], 0.0024, { sides: 10 })); k.add(GOLD, ball3(x - 0.0262, y + s * 0.0044, Z + 0.0432, 0.0011, { n: 10 }), tube([[x - 0.0195, y + s * 0.0062, Z + 0.0478], [x - 0.0195, y + s * 0.0066, Z + 0.0575]], 0.0006, { sides: 6 })); }
  k.add(EBENE, tube([[x + 0.0415, y, Z + 0.0085], [x + 0.0465, y, Z + 0.002], [x + 0.0475, y - 0.001, Z - 0.012], [x + 0.0475, y - 0.001, Z - 0.026]], (t) => 0.0021 - 0.0004 * t, { sides: 10, step: 0.002 }));
  k.add(GOLD, at3(new THREE.TorusGeometry(0.0064, 0.0013, 8, 30).rotateX(Math.PI / 2).rotateZ(0.25), x - 0.0165, y, Z + 0.0235)); k.add(OCHRE, tube([[x - 0.0135, y - 0.0064, Z + 0.0235], [x - 0.0125, y - 0.0088, Z + 0.0165], [x - 0.0115, y - 0.0092, Z + 0.01]], 0.0012, { sides: 7 }));
}
/** Le camp de l'archéologue : caisses, corde, pelle, tamis ; à droite, une roue de char et des oushebtis. */
function camp(k) {
  const z = SLABZ + 0.0014;
  const crate = (x, y, z0, w, d, h, turn) => { const c = Math.cos(turn), s = Math.sin(turn), at = (g) => at3(g.rotateY(turn), x, y, z0), b = (x0, y0, z1, x1, y1, z2) => new THREE.BoxGeometry(x1 - x0, z2 - z1, y1 - y0).translate((x0 + x1) / 2, (z1 + z2) / 2, -(y0 + y1) / 2); void c; void s; const n = 4; for (let i = 0; i < n; i++) { const a = (i * h) / n; k.add(i % 2 ? PLANK : PLANK2, at(b(-w, -d, a + 0.0004, w, d, a + h / n - 0.0004))); } for (const q of [-1, 1]) k.add('wood#6f5230', at(b(q * (w - 0.004) - 0.0022, -d - 0.0014, 0, q * (w - 0.004) + 0.0022, -d, h)), at(b(q * (w - 0.004) - 0.0022, -d, h, q * (w - 0.004) + 0.0022, d, h + 0.0014))); for (const q of [-1, 1]) for (const p of [0.15, 0.85]) k.add('metal#8a7a60', at(new THREE.SphereGeometry(0.0007, 6, 5).translate(q * (w - 0.004), h * p, d + 0.0016))); };
  crate(X(-0.214), 1.318, z, 0.03, 0.021, 0.034, 0.14); crate(X(-0.222), 1.316, z + 0.0356, 0.019, 0.016, 0.022, -0.22); crate(X(-0.145), 1.352, z, 0.024, 0.018, 0.026, -0.1);
  // Pelle et pioche, contre les caisses.
  k.add('wood#7a5630', tube([[X(-0.176), 1.283, z], [X(-0.188), 1.297, z + 0.088]], 0.0016, { sides: 8 })); k.add('metal#7d766a', standing([[X(-0.181), z], [X(-0.1815), z + 0.014], [X(-0.176), z + 0.019], [X(-0.1705), z + 0.014], [X(-0.171), z]], 1.281, 0.0012)); k.add('wood#7a5630', tube([[X(-0.1935), 1.2975, z + 0.0885], [X(-0.1825), 1.2965, z + 0.0885]], 0.0016, { sides: 8 }));
  // Corde lovée.
  for (let i = 0; i < 4; i++) k.add('matte#b99a62', hoop(X(-0.112), 1.302, z + 0.0022 + i * 0.0034, 0.0125 - 0.0004 * (i % 2), 0.0019, 'z', { n: 36 }));
  // Roue de char, dorée, à six rais.
  const wx = X(0.146), wy = 1.378, wr = 0.041, wz = z + wr + 0.002;
  k.add(GOLD, hoop(wx, wy, wz, wr, 0.0027, 'y', { n: 80 }), hoop(wx, wy - 0.001, wz, wr - 0.0052, 0.0011, 'y', { n: 70 }), cyl(wx, wy - 0.004, wz, 0.0062, 0.0062, 0.013, { axis: 'y', n: 26 })); k.add(OCHRE, hoop(wx, wy, wz, wr + 0.0024, 0.0016, 'y', { n: 80 }));
  for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3 + 0.2; k.add(GOLD, tube([[wx + 0.005 * Math.cos(a), wy, wz + 0.005 * Math.sin(a)], [wx + wr * Math.cos(a), wy, wz + wr * Math.sin(a)]], (t) => 0.0022 - 0.0006 * Math.sin(Math.PI * t), { sides: 9, step: 0.005 })); }
  k.add('wood#5b3d20', tube([[wx - 0.03, wy + 0.006, z + 0.001], [wx, wy + 0.004, wz]], 0.0018, { sides: 7 }), tube([[wx + 0.03, wy + 0.006, z + 0.001], [wx, wy + 0.004, wz]], 0.0018, { sides: 7 }));
  for (let i = 0; i < 5; i++) doll(k, X(0.092 + i * 0.0145), 1.292 + 0.003 * (i % 2), z, 0.88 + 0.1 * (i % 3) * 0.5);
}
/** Oushebti de faïence bleue. */
const doll = (k, x, y, z, s) => {
  k.add('paint#2f9aa8', turned([[0.0032 * s, 0], [0.0034 * s, 0.003 * s], [0.0028 * s, 0.007 * s], [0.0043 * s, 0.018 * s], [0.0048 * s, 0.0225 * s], [0.0024 * s, 0.0262 * s], [0.0024 * s, 0.0268 * s]], [x, y, z], 20), ball3(x, y, z + 0.0292 * s, 0.0031 * s, { sz: 1.1, n: 16 }), tube([[x - 0.0044 * s, y - 0.0012, z + 0.02 * s], [x, y - 0.0044 * s, z + 0.0212 * s], [x + 0.0044 * s, y - 0.0012, z + 0.02 * s]], 0.0011 * s, { sides: 7, step: 0.001 }));
  k.add('paint#14233f', tube([[x - 0.0031 * s, y - 0.0006, z + 0.0232 * s], [x - 0.0037 * s, y, z + 0.029 * s], [x, y + 0.0006, z + 0.0332 * s], [x + 0.0037 * s, y, z + 0.029 * s], [x + 0.0031 * s, y - 0.0006, z + 0.0232 * s]], 0.0014 * s, { sides: 8, step: 0.001 }), ...[0.006, 0.0095, 0.013].map((h) => tube([[x - 0.0024 * s, y - 0.0031 * s, z + h * s], [x, y - 0.0041 * s, z + h * s], [x + 0.0024 * s, y - 0.0031 * s, z + h * s]], 0.0004, { sides: 5, step: 0.001 })), ...[-1, 1].map((q) => ball3(x + q * 0.0012 * s, y - 0.003 * s, z + 0.0297 * s, 0.0005 * s, { n: 6 })));
};
/** Le socle du cercueil, granit rouge ; à côté, une dalle et ses figurines. */
function plinth(k) {
  const T = TOMB, z = T.h + 0.0005, q = (u, v) => inTomb(u, v), w = T.half + 0.0022;
  k.add('matte#8a4a3a', plate([q(-w, -0.0015), q(w, -0.0015), q(w, T.deep + 0.002), q(-w, T.deep + 0.002)], z, 0.004, { bevel: 0.0008 }));
  k.add(GOLD, tube([q(-w, -0.0022), q(w, -0.0022)].map(([x, y]) => [x, y, z + 0.002]), 0.0011, { sides: 8, step: 0.02 }));
  k.add(GRES2, plate([[X(-0.2205), 0.7075], [q(-w - 0.001, 0)[0], q(-w - 0.001, 0)[1] - 0.002], q(-w - 0.001, T.deep + 0.002), [q(0, T.deep)[0], 0.814], [X(-0.2205), 0.858]], 0.0305, 0.0045, { bevel: 0.0008 }));
  for (let i = 0; i < 4; i++) doll(k, X(-0.2075 + 0.0035 * i), 0.7225 + i * 0.0235, 0.035, 0.82);
}
/** Les marches de calcaire, sous la rampe. */
function stairs(k) {
  const x = X(0), P = RAMPS.escalier.slice(0, 5), h = (y) => { for (let i = 1; i < P.length; i++) if (y <= P[i][1]) { const t = (y - P[i - 1][1]) / (P[i][1] - P[i - 1][1]); return P[i - 1][2] + (P[i][2] - P[i - 1][2]) * t; } return P.at(-1)[2]; };
  for (let i = 0; i < 13; i++) { const y = 0.69 + i * 0.0165, z = h(y) - 0.0075; if (z > 0.002) k.add(i % 2 ? 'matte#d9bd88' : 'matte#cdae76', box(x - 0.0225, y, Math.max(0.0005, z - 0.016), x + 0.0225, y + 0.0172, z, 0.05)); }
}
/** Le puits funéraire : margelle, fausse porte sculptée, et le poteau du miroir. */
function pit(k) {
  const y0 = 0.7175, y1 = 0.7985, z = 0.0495, x0 = X(0.1425), x1 = X(0.2195);
  k.add('matte#c9a56e', plate([[x0, y0], [x1, y0], [x1, y1 + 0.008], [X(0.1475), y1 + 0.034], [x0 + 0.004, 0.772]], z - 0.0035, 0.0045, { bevel: 0.001 }));
  k.add('matte#b48e58', box(x0, y0 - 0.0012, z - 0.0145, x1, y0 + 0.0022, z - 0.0035));
  k.add(OCHRE, box(x0 + 0.002, y0 - 0.0019, z - 0.0128, x1 - 0.002, y0 - 0.0012, z - 0.0052));
  k.add(GOLD, ...Array.from({ length: 13 }, (_, i) => { const u = x0 + 0.0062 + i * 0.0054; return tube([[u, y0 - 0.0022, z - 0.012], [u, y0 - 0.0022, z - 0.006]], 0.0009, { sides: 6 }); }));
  const [mx, my, mz] = MIRRORS[2]; k.add(COPPER, turned([[0.0085, 0], [0.0085, 0.0016], [0.003, 0.0036], [0.0018, 0.006], [0.0018, mz - z - 0.0155]], [mx, my, z + 0.001], 24));
  for (const [x, y, h] of [MIRRORS[0], MIRRORS[1]]) k.add(COPPER, turned([[0.0125, 0], [0.0125, 0.002], [0.004, 0.005], [0.0022, 0.009], [0.0022, h - SLABZ - 0.0175]], [x, y, SLABZ + 0.001], 26));
}
/** Le pied de la balance : pilier djed doré, couronné du babouin de Thot. */
function balance(k) {
  const { x, y, z: H } = SCALE;
  k.add('paint#1a1512', turned([[0.0125, 0], [0.0125, 0.003], [0.0092, 0.0065], [0.0062, 0.0095]], [x, y, 0], 36));
  k.add(GOLD, turned([[0.0062, 0.009], [0.0048, 0.02], [0.0036, 0.06], [0.0036, 0.12], [0.0046, H - 0.028]], [x, y, 0], 28), hoop(x, y, 0.012, 0.0062, 0.0012, 'z', { n: 28 }));
  [0.134, 0.1405, 0.147, 0.1535].forEach((h, i) => k.add(i % 2 ? LAPIS : OCHRE, turned([[0.0045, 0], [0.0088, 0.0006], [0.0088, 0.0026], [0.0045, 0.0032]], [x, y, h], 30)));
  k.add(GOLD, box(x - 0.0075, y - 0.0045, H + 0.0085, x + 0.0075, y + 0.0045, H + 0.0105), tube([[x - 0.0062, y, H - 0.028], [x - 0.0068, y, H + 0.0085]], 0.0014, { sides: 7 }), tube([[x + 0.0062, y, H - 0.028], [x + 0.0068, y, H + 0.0085]], 0.0014, { sides: 7 }), tube([[x - 0.0062, y, H - 0.028], [x + 0.0062, y, H - 0.028]], 0.0014, { sides: 7 }));
  const Z = H + 0.0105, B = 'paint#3f8f86', b = (dx, dy, dz, r, o) => ball3(x + dx, y + dy, Z + dz, r, { n: 20, ...o });
  k.add(B, b(0, 0.0005, 0.0066, 0.0056, { sz: 1.25 }), b(0, -0.0006, 0.0112, 0.0062, { sz: 0.95 }), b(0, -0.0012, 0.0182, 0.0044), ...[-1, 1].flatMap((s) => [b(s * 0.0042, -0.004, 0.0052, 0.0031, { sz: 1.35 }), tube([[x + s * 0.0055, y - 0.001, Z + 0.0115], [x + s * 0.0062, y - 0.0045, Z + 0.0088], [x + s * 0.0042, y - 0.0075, Z + 0.0086]], 0.0014, { sides: 8 })]));
  k.add('paint#c8905e', b(0, -0.0054, 0.0172, 0.0024, { sy: 1.4, sz: 0.85 })); k.add(EBENE, ...[-1, 1].map((s) => b(s * 0.0017, -0.0049, 0.0194, 0.0007)));
  k.add(GOLD, b(0, -0.001, 0.0265, 0.0044, { sy: 0.4 }), tube([[x - 0.0052, y - 0.001, Z + 0.0275], [x, y - 0.001, Z + 0.0215], [x + 0.0052, y - 0.001, Z + 0.0275]], (t) => 0.0004 + 0.0011 * Math.sin(Math.PI * t), { sides: 8, step: 0.001 }));
}
/** Cadres de pierre des trois dalles, et leur puits maçonné. */
function grooves(k) {
  const w = 0.0232;
  for (const [x, y] of SLABS) {
    k.add('matte#b99660', plate([[x - w, y - w], [x + w, y - w], [x + w, y + w], [x - w, y + w]], 0.0001, 0.0006, { bevel: 0.0002, holes: [{ x, y, r: SHAFT + 0.0002 }] }));
    for (let j = 0; j < 5; j++) k.add(j % 2 ? 'matte#8a6c42' : 'matte#a07f50', turned([[SHAFT, -0.0004 - j * 0.014], [SHAFT, -0.0136 - j * 0.014]], [x, y, 0], 36));
    k.add('matte#2a1d10', turned([[SHAFT, -0.07], [0, -0.07]], [x, y, 0], 24));
  }
}
