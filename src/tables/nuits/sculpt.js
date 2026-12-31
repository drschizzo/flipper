// Modelage : des masses fondues les unes dans les autres (distances signées), puis une peau régulière tendue dessus.
// C'est ce qui permet de sculpter un génie, un cheval, des rochers sans boules ni bâtons apparents. Marche aussi sous Node.
import * as THREE from 'three';
import { AXIS } from '../../kit/cabinet.js';

/** Os : capsule de a à b, de rayon r0 à r1. */
export const bone = (a, b, r0, r1 = r0) => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], dd = d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1e-12;
  return (x, y, z) => { const p = x - a[0], q = y - a[1], s = z - a[2], t = Math.max(0, Math.min(1, (p * d[0] + q * d[1] + s * d[2]) / dd)); return Math.hypot(p - d[0] * t, q - d[1] * t, s - d[2] * t) - (r0 + (r1 - r0) * t); };
};
/** Œuf : ellipsoïde, tournée de `turn` autour de l'axe y (dans le plan x-z). */
export const egg = ([a, b, c], [rx, ry, rz], turn = 0) => {
  const m = Math.min(rx, ry, rz), C = Math.cos(turn), S = Math.sin(turn);
  return (x, y, z) => { const u = x - a, w = z - c, p = u * C + w * S, q = y - b, s = w * C - u * S, k0 = Math.hypot(p / rx, q / ry, s / rz), k1 = Math.hypot(p / rx ** 2, q / ry ** 2, s / rz ** 2); return k1 < 1e-9 ? -m : (k0 * (k0 - 1)) / k1; };
};
/** Chemin d'os : points [x, y, z, rayon]. */
export const limb = (pts) => { const l = pts.slice(1).map((p, i) => bone(pts[i], p, pts[i][3], p[3])); return (x, y, z) => { let d = 9; for (const f of l) d = Math.min(d, f(x, y, z)); return d; }; };
/** Fond les masses, sur une largeur k. */
export const melt = (k, ...list) => (x, y, z) => { let d = list[0](x, y, z); for (let i = 1; i < list.length; i++) { const e = list[i](x, y, z), h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - h * h * k * 0.25; } return d; };
export const carve = (k, f, g) => (x, y, z) => { const a = f(x, y, z), b = -g(x, y, z), h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; };

/** Peau du volume f < 0, dans la boîte [x0, y0, z0, x1, y1, z1] (repère de la table), à la maille `step`. */
export function skin(f, [x0, y0, z0, x1, y1, z1], step) {
  const N = [x1 - x0, y1 - y0, z1 - z0].map((v) => Math.ceil(v / step) + 1), [A, B, C] = N, val = new Float32Array(A * B * C), at = (i, j, k) => i + A * (j + B * k);
  for (let k = 0; k < C; k++) for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) val[at(i, j, k)] = f(x0 + i * step, y0 + j * step, z0 + k * step);
  const id = new Int32Array(A * B * C).fill(-1), pos = [], nor = [], uv = [], idx = [], e = step * 0.4;
  for (let k = 0; k < C - 1; k++) for (let j = 0; j < B - 1; j++) for (let i = 0; i < A - 1; i++) {
    let n = 0, sx = 0, sy = 0, sz = 0;
    for (let q = 0; q < 8; q++) for (let axis = 0; axis < 3; axis++) {
      if (q & (1 << axis)) continue;
      const a = [q & 1, (q >> 1) & 1, q >> 2], b = [...a]; b[axis] = 1;
      const va = val[at(i + a[0], j + a[1], k + a[2])], vb = val[at(i + b[0], j + b[1], k + b[2])];
      if (va < 0 === vb < 0) continue;
      const t = va / (va - vb); a[axis] = t; n++; sx += a[0]; sy += a[1]; sz += a[2];
    }
    if (!n) continue;
    id[at(i, j, k)] = pos.length / 3;
    const x = x0 + (i + sx / n) * step, y = y0 + (j + sy / n) * step, z = z0 + (k + sz / n) * step;
    const g = [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)], l = Math.hypot(...g) || 1;
    pos.push(x - AXIS, z, -y); nor.push(g[0] / l, g[2] / l, -g[1] / l); uv.push(0, 0);
  }
  const quad = (a, b, c, d, flip) => { if (Math.min(a, b, c, d) < 0) return; idx.push(...(flip ? [a, c, b, a, d, c] : [a, b, c, a, c, d])); };
  for (let k = 1; k < C - 1; k++) for (let j = 1; j < B - 1; j++) for (let i = 1; i < A - 1; i++) {
    const v = val[at(i, j, k)] < 0;
    if (v !== val[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !v);
    if (v !== val[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !v);
    if (v !== val[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !v);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  // Chaque facette regarde dehors.
  const P = pos, M = nor;
  for (let q = 0; q < idx.length; q += 3) { const [a, b, c] = [idx[q] * 3, idx[q + 1] * 3, idx[q + 2] * 3], u = [0, 1, 2].map((s) => P[b + s] - P[a + s]), w = [0, 1, 2].map((s) => P[c + s] - P[a + s]); if ((u[1] * w[2] - u[2] * w[1]) * M[a] + (u[2] * w[0] - u[0] * w[2]) * M[a + 1] + (u[0] * w[1] - u[1] * w[0]) * M[a + 2] < 0) [idx[q + 1], idx[q + 2]] = [idx[q + 2], idx[q + 1]]; }
  g.setIndex(idx);
  return g;
}
/** Mêmes masses, posées dans un groupe : l'origine est AXIS. */
export const local = (f) => (x, y, z) => f(x - AXIS, y, z);
