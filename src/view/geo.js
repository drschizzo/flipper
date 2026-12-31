// Outils de géométrie : tout est construit dans le repère de la table, puis rangé par matière. Tourne aussi sous
// Node, où le calcul de lumière (tools/bake.mjs) reprend exactement les mêmes pièces.

import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { TessellateModifier } from 'three/addons/modifiers/TessellateModifier.js';
import { AXIS } from '../kit/cabinet.js';

export const V = (x, y, z = 0) => new THREE.Vector3(x - AXIS, z, -y);
const UP = new THREE.Vector3(0, 1, 0);

/** Section tirée le long de repères { p, s, u } ; `polys` : lignes brisées de la section [côté, haut], arêtes vives. */
export function sweep(frames, polys) {
  const pos = [], nor = [], uv = [], idx = [];
  const at = [0];
  for (let i = 1; i < frames.length; i++) at.push(at[i - 1] + frames[i].p.distanceTo(frames[i - 1].p));
  for (const { points, smooth = false, center } of polys) {
    const n = points.length;
    const strips = smooth ? [points.map((_, i) => i)] : points.slice(1).map((_, i) => [i, i + 1]);
    for (const strip of strips) {
      const base = pos.length / 3;
      const w = strip.length;
      for (const [i, f] of frames.entries())
        for (const k of strip) {
          const [a, b] = points[k];
          let na, nb;
          if (smooth) [na, nb] = [a - center[0], b - center[1]];
          else [na, nb] = [points[strip[1]][1] - points[strip[0]][1], points[strip[0]][0] - points[strip[1]][0]];
          const l = Math.hypot(na, nb) || 1;
          const P = f.p.clone().addScaledVector(f.s, a).addScaledVector(f.u, b);
          const N = f.s.clone().multiplyScalar(na / l).addScaledVector(f.u, nb / l);
          pos.push(P.x, P.y, P.z);
          nor.push(N.x, N.y, N.z);
          uv.push(at[i], k / (n - 1));
        }
      for (let i = 0; i < frames.length - 1; i++)
        for (let k = 0; k < w - 1; k++) {
          const a = base + i * w + k;
          idx.push(a, a + 1, a + w, a + 1, a + w + 1, a + w);
        }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return orient(g);
}

/** Remet chaque triangle dans le sens de ses normales. */
export function orient(g) {
  const p = g.attributes.position, n = g.attributes.normal, ix = g.index.array;
  const [a, b, c, m, e] = [0, 0, 0, 0, 0].map(() => new THREE.Vector3());
  for (let i = 0; i < ix.length; i += 3) {
    a.fromBufferAttribute(p, ix[i]);
    b.fromBufferAttribute(p, ix[i + 1]).sub(a);
    c.fromBufferAttribute(p, ix[i + 2]).sub(a);
    m.fromBufferAttribute(n, ix[i]).add(e.fromBufferAttribute(n, ix[i + 1])).add(e.fromBufferAttribute(n, ix[i + 2]));
    if (b.cross(c).dot(m) < 0) [ix[i + 1], ix[i + 2]] = [ix[i + 2], ix[i + 1]];
  }
  return g;
}

export const ring = (r, n = 10, center = [0, 0], from = 0, to = 2 * Math.PI) => ({
  smooth: true,
  center,
  points: Array.from({ length: n + 1 }, (_, i) => [center[0] + r * Math.cos(from + ((to - from) * i) / n), center[1] + r * Math.sin(from + ((to - from) * i) / n)]),
});

/** Repères horizontaux le long d'un chemin au sol. */
export function flatFrames(points, z = 0, closed = false) {
  const n = points.length;
  return points.map((p, i) => {
    const a = points[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
    const b = points[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return { p: V(p[0], p[1], z), s: new THREE.Vector3((b[1] - a[1]) / l, 0, (b[0] - a[0]) / l), u: UP.clone() };
  });
}

export function line(a, b, step = 0.008) {
  const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
  return Array.from({ length: n + 1 }, (_, i) => a.map((v, k) => v + ((b[k] - v) * i) / n));
}
export const arc = (c, r, a0, a1, step = 0.006) => {
  const n = Math.max(2, Math.round((Math.abs(a1 - a0) * r) / step));
  return Array.from({ length: n + 1 }, (_, i) => [c[0] + r * Math.cos(a0 + ((a1 - a0) * i) / n), c[1] + r * Math.sin(a0 + ((a1 - a0) * i) / n)]);
};

/** Tôle debout, au bord supérieur arrondi. */
export function fence(points, h, r = 0.001, z = 0) {
  const side = (x) => ({ points: Array.from({ length: 4 }, (_, i) => [x, ((h - r) * i) / 3]) });
  const frames = flatFrames(points, z), body = sweep(frames, [side(r), { points: side(-r).points.reverse() }, ring(r, 5, [0, h - r], 0, Math.PI)]);
  // Bouts fermés par un demi-tour : sans eux, la tôle montre sa tranche vide.
  const ends = [[frames[0], frames[1]], [frames.at(-1), frames.at(-2)]].map(([f, q]) => {
    const out = f.p.clone().sub(q.p).normalize();
    return sweep(Array.from({ length: 5 }, (_, i) => { const t = (i * Math.PI) / 4; return { p: f.p, u: f.u, s: f.s.clone().multiplyScalar(Math.cos(t)).addScaledVector(out, Math.sin(t)) }; }), [{ points: [[r, 0], [r, h - r]] }, ring(r, 2, [0, h - r], 0, Math.PI / 2)]);
  });
  return mergeGeometries([body, ...ends]);
}

/** Jonc rond le long de points de l'espace (table). */
export function tube(points, r, { sides = 10, closed = false, step = 0 } = {}) {
  let P = points.map((p) => (p.isVector3 ? p : V(...p)));
  if (step) {
    const c = new THREE.CatmullRomCurve3(P, closed, 'centripetal');
    P = c.getSpacedPoints(Math.max(4, Math.round(c.getLength() / step)));
  } else if (closed) P = [...P, P[0]];
  const n = P.length;
  let s = null;
  const radius = typeof r === 'function' ? r : () => r;
  const frames = P.map((p, i) => {
    const t = P[Math.min(n - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize();
    if (!s) s = new THREE.Vector3().crossVectors(t, Math.abs(t.y) < 0.9 ? UP : new THREE.Vector3(1, 0, 0)).normalize();
    s = s.clone().addScaledVector(t, -s.dot(t)).normalize();
    const k = radius(i / (n - 1));
    return { p, s: s.clone().multiplyScalar(k), u: new THREE.Vector3().crossVectors(s, t).multiplyScalar(k) };
  });
  const g = sweep(frames, [ring(1, sides)]);
  const N = g.attributes.normal;
  const v = new THREE.Vector3();
  for (let i = 0; i < N.count; i++) N.setXYZ(i, ...v.fromBufferAttribute(N, i).normalize());
  return g;
}

/** Coupe chaque angle saillant d'un profil : [points, normale de chaque bord de facette]. Un biseau reprend les normales
 *  de ses deux voisines : l'arête s'arrondit sans un sommet de plus. */
function chamfer(profile, size) {
  const out = [], up = Math.sign(profile.at(-1)[1] - profile[0][1]) || 1, n = profile.length;
  const seg = (i) => { const [a, b] = [profile[i], profile[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { l, t: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }; };
  for (let i = 0; i < n; i++) {
    const P = profile[i], a = i ? seg(i - 1) : null, b = i < n - 1 ? seg(i) : null;
    const turn = a && b ? Math.atan2(a.t[0] * b.t[1] - a.t[1] * b.t[0], a.t[0] * b.t[0] + a.t[1] * b.t[1]) * up : 0;
    if (turn < 0.6) { out.push(P); continue; }
    const [d, e] = [Math.min(size, a.l * 0.3), Math.min(size, b.l * 0.3)];
    out.push([P[0] - a.t[0] * d, P[1] - a.t[1] * d, 'coupe'], [P[0] + b.t[0] * e, P[1] + b.t[1] * e]);
  }
  return out;
}
/** Pièce tournée : profil [rayon, hauteur], posée en (x, y, z). Facettes franches, angles biseautés. */
export function turned(profile, at, segments = 28, bevel = 0.0009) {
  const P = chamfer(profile, bevel), flat = P.slice(1).map((b, i) => { const a = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, (a[0] - b[0]) / l]; });
  const pos = [], nor = [], uv = [], idx = [], c = V(...(at ?? [AXIS, 0, 0]));
  flat.forEach((own, k) => {
    const cut = P[k][2], base = pos.length / 3;
    for (const [j, N] of [[k, cut ? flat[k - 1] : own], [k + 1, cut ? flat[k + 1] : own]]) for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * 2 * Math.PI, sn = Math.sin(a), cs = Math.cos(a), r = P[j][0];
      pos.push(c.x + r * sn, c.y + P[j][1], c.z + r * cs);
      nor.push(N[0] * sn, N[1], N[0] * cs);
      uv.push(i / segments, j / (P.length - 1));
    }
    for (let i = 0; i < segments; i++) {
      const [a, b] = [base + i, base + i + segments + 1];
      if (P[k][0] > 1e-7) idx.push(a, a + 1, b);
      if (P[k + 1][0] > 1e-7) idx.push(a + 1, b + 1, b);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return orient(g);
}
/** Pavé aux arêtes biseautées, centré ; mêmes arguments que BoxGeometry. */
export function slab(w, h, d, nw = 1, nh = 1, nd = 1, bevel = Math.min(0.0012, 0.22 * Math.min(w, h, d))) {
  const size = [w, h, d], n = [nw, nh, nd], pos = [], nor = [], idx = [];
  /** Point : demi-côté `s` par axe, `i` rang le long des axes libres, posé sur la face `f`. */
  const put = (f, sign, along) => {
    const p = [0, 1, 2].map((k) => (k === f ? (sign * size[k]) / 2 : along[k] * (size[k] / 2 - bevel)));
    pos.push(...p); nor.push(...[0, 1, 2].map((k) => (k === f ? sign : 0)));
    return pos.length / 3 - 1;
  };
  const at = (k, i) => -1 + (2 * i) / n[k];
  for (let f = 0; f < 3; f++) for (const s of [1, -1]) {
    const [a, b] = [(f + 1) % 3, (f + 2) % 3], rows = [];
    for (let i = 0; i <= n[a]; i++) rows.push(Array.from({ length: n[b] + 1 }, (_, j) => { const q = [0, 0, 0]; q[a] = at(a, i); q[b] = at(b, j); return put(f, s, q); }));
    for (let i = 0; i < n[a]; i++) for (let j = 0; j < n[b]; j++) idx.push(rows[i][j], rows[i + 1][j], rows[i][j + 1], rows[i + 1][j], rows[i + 1][j + 1], rows[i][j + 1]);
    // Bande vers la face suivante, le long de l'axe restant.
    for (const t of [1, -1]) {
      const A = [], B = [];
      for (let j = 0; j <= n[b]; j++) { const q = [0, 0, 0]; q[b] = at(b, j); A.push(put(f, s, Object.assign([...q], { [a]: t }))); B.push(put(a, t, Object.assign([...q], { [f]: s }))); }
      for (let j = 0; j < n[b]; j++) idx.push(A[j], A[j + 1], B[j], A[j + 1], B[j + 1], B[j]);
    }
  }
  for (const x of [1, -1]) for (const y of [1, -1]) for (const z of [1, -1]) idx.push(put(0, x, [0, y, z]), put(1, y, [x, 0, z]), put(2, z, [x, y, 0]));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  g.setIndex(idx);
  return mergeVertices(orient(g), 1e-6);
}
function index(g) {
  g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i));
  return g;
}

/** Plaque découpée (contour en coordonnées de table), d'épaisseur h, posée à la hauteur z. */
export function plate(outline, z, h, { bevel = 0.0006, holes = [], curve = 12 } = {}) {
  const shape = outline.isShape ? outline : new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x - AXIS, y)));
  for (const { x, y, r } of holes) shape.holes.push(new THREE.Path().absarc(x - AXIS, y, r, 0, 2 * Math.PI, true));
  const g = new THREE.ExtrudeGeometry(shape, { depth: h - 2 * bevel, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: curve });
  g.translate(0, 0, bevel);
  g.rotateX(-Math.PI / 2);
  g.translate(0, z, 0);
  g.clearGroups();
  return index(g);
}

/** Contour aux angles arrondis passant autour de points { x, y, r } (sens direct) : un élastique tendu. */
export function hull(nodes, step = 0.003) {
  const out = [];
  const n = nodes.length;
  for (let i = 0; i < n; i++) {
    const [a, b, c] = [nodes[(i - 1 + n) % n], nodes[i], nodes[(i + 1) % n]];
    const normal = (p, q) => {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const lean = Math.asin((p[2] - q[2]) / l);
      return Math.atan2(q[1] - p[1], q[0] - p[0]) - Math.PI / 2 + lean;
    };
    const a0 = normal(a, b);
    let a1 = normal(b, c);
    while (a1 < a0 - 1e-6) a1 += 2 * Math.PI;
    out.push(...arc([b[0], b[1]], b[2], a0, a1, step));
  }
  return out;
}

/** Contour fermé, avec un point au moins tous les `step` : les brins droits d'un élastique doivent pouvoir plier. */
export const dense = (loop, step = 0.004) => loop.flatMap((a, i) => line(a, loop[(i + 1) % loop.length], step).slice(0, -1));

export function box(x0, y0, z0, x1, y1, z1, step = 0.03) {
  const [w, h, d] = [x1 - x0, z1 - z0, y1 - y0];
  const s = (v) => Math.min(60, Math.max(1, Math.round(v / step)));
  const g = slab(w, h, d, s(w), s(h), s(d));
  const c = V((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  return g.translate(c.x, c.y, c.z);
}

const WIDE = new Set(['cabinet', 'walnut', 'apron', 'printed', 'card', 'sea1', 'sea2', 'sand', 'reef', 'stone', 'wood', 'wall']);

/** `mergeVertices(g, 1e-5)` de three.js, au sommet près, sans passer par des chaînes de caractères : dix fois plus vite. */
export function weldVertices(g) {
  const scale = 10 ** Math.log10(1 / 1e-5), half = 1e-5 * 0.5 * scale, names = Object.keys(g.attributes), lists = names.map((k) => g.attributes[k]);
  const wide = lists.reduce((t, a) => t + a.itemSize, 0), from = g.index?.array, n = from?.length ?? lists[0].count, count = lists[0].count;
  const cells = new Float64Array(count * wide), hashes = new Int32Array(count);
  for (let i = 0; i < count; i++) {
    let h = 0, c = i * wide;
    for (const { array, itemSize } of lists) for (let k = 0; k < itemSize; k++) { const v = Math.trunc(array[i * itemSize + k] * scale + half); cells[c++] = v; h = Math.imul(h ^ v, 0x01000193) + (h >>> 15) | 0; }
    hashes[i] = h ^ (h >>> 13);
  }
  let size = 16;
  while (size < 2 * count) size *= 2;
  const slots = new Int32Array(size).fill(-1), kept = [], index = new Array(n);
  for (let i = 0; i < n; i++) {
    const v = from ? from[i] : i;
    for (let s = hashes[v] & (size - 1); ; s = (s + 1) & (size - 1)) {
      if (slots[s] < 0) { slots[s] = kept.length; index[i] = kept.length; kept.push(v); break; }
      const o = kept[slots[s]] * wide;
      let k = 0;
      while (k < wide && cells[o + k] === cells[v * wide + k]) k++;
      if (k === wide) { index[i] = slots[s]; break; }
    }
  }
  const out = new THREE.BufferGeometry();
  names.forEach((name, j) => {
    const { array, itemSize, normalized } = lists[j], to = new array.constructor(kept.length * itemSize);
    kept.forEach((v, i) => { for (let k = 0; k < itemSize; k++) to[i * itemSize + k] = array[v * itemSize + k]; });
    out.setAttribute(name, new THREE.BufferAttribute(to, itemSize, normalized));
  });
  out.setIndex(index);
  return out;
}

/** Pièces rangées par matière, puis fusionnées. */
export class Parts {
  constructor() {
    this.lists = new Map();
  }
  add(kind, ...geometries) {
    if (!this.lists.has(kind)) this.lists.set(kind, []);
    this.lists.get(kind).push(...geometries.flat());
  }
  merged() {
    return new Map(
      [...this.lists].map(([kind, list]) => {
        const g = mergeGeometries(list.map((g) => {
          const c = new THREE.BufferGeometry();
          for (const k of ['position', 'normal', 'uv']) c.setAttribute(k, g.attributes[k]);
          c.setIndex(g.index ? Array.from(g.index.array) : Array.from({ length: g.attributes.position.count }, (_, i) => i));
          return c;
        }));
        // La lumière est rangée par sommet : les grandes faces ont besoin de points intermédiaires.
        if (!WIDE.has(kind.split('#')[0])) return [kind, weldVertices(g)];
        const fine = new TessellateModifier(kind === 'cabinet' ? 0.03 : 0.014, 7).modify(g);
        return [kind, weldVertices(fine)];
      }),
    );
  }
}

// ── Petites pièces de sculpture, en coordonnées de table
export const at3 = (g, x, y, z = 0) => { const v = V(x, y, z); return g.translate(v.x, v.y, v.z); };
export const ball3 = (x, y, z, r, { sx = 1, sy = 1, sz = 1, n = 24 } = {}) => at3(new THREE.SphereGeometry(r, n, Math.round(n * 0.7)).scale(sx, sz, sy), x, y, z);
/** Anneau : `axis` 'x', 'y' ou 'z' (axe de révolution, repère de la table). */
export const hoop = (x, y, z, R, r, axis = 'y', { sides = 9, n = 36, arc: a = Math.PI * 2 } = {}) => {
  const g = new THREE.TorusGeometry(R, r, sides, n, a);
  if (axis === 'x') g.rotateY(Math.PI / 2);
  if (axis === 'z') g.rotateX(Math.PI / 2);
  return at3(g, x, y, z);
};
export const cyl = (x, y, z, r0, r1, h, { axis = 'z', n = 24, open = false } = {}) => {
  const g = new THREE.CylinderGeometry(r1, r0, h, n, 1, open);
  if (axis === 'x') g.rotateZ(-Math.PI / 2);
  if (axis === 'y') g.rotateX(-Math.PI / 2);
  return at3(g, x, y, z);
};
export const cone3 = (x, y, z, r, h, n = 16) => at3(new THREE.ConeGeometry(r, h, n), x, y, z + h / 2);
/** Silhouette découpée debout, face au joueur : points [x, z], épaisseur `t` vers le fond depuis y. */
export const standing = (points, y, t = 0.003, { bevel = Math.min(0.0009, t / 3), holes = [] } = {}) => {
  const s = new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x - AXIS, z)));
  for (const [x, z, r] of holes) s.holes.push(new THREE.Path().absarc(x - AXIS, z, r, 0, Math.PI * 2, true));
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 20 });
  g.translate(0, 0, -y - t);
  return index(g);
};
/** Roue dentée à plat : contour pour `plate`. */
export const gearOutline = (x, y, r, teeth, depth = r * 0.14) => {
  const out = [];
  for (let i = 0; i < teeth; i++) for (const [f, q] of [[0, r - depth], [0.22, r - depth], [0.32, r], [0.62, r], [0.72, r - depth]]) {
    const a = ((i + f) / teeth) * Math.PI * 2;
    out.push([x + q * Math.cos(a), y + q * Math.sin(a)]);
  }
  return out;
};
/** Fond de l'eau, de la roche : relief aléatoire d'une pièce, le long de ses normales. */
export const roughen = (g, amount, scale = 60, seed = 1) => {
  const h = g.index ? g.toNonIndexed() : g;
  const p = h.attributes.position;
  const f = (x, y, z) => Math.sin(x * scale + seed) * Math.sin(y * scale * 1.3 + seed * 2.1) * Math.sin(z * scale * 0.9 + seed * 3.7) + 0.5 * Math.sin(x * scale * 2.3 + z * scale * 1.9 + seed) * Math.sin(y * scale * 2.7 + seed * 1.3) + 0.25 * Math.sin((x + y) * scale * 5.1) * Math.sin((z - y) * scale * 4.3 + seed);
  h.computeBoundingBox();
  const c = h.boundingBox.getCenter(new THREE.Vector3());
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const d = new THREE.Vector3(x - c.x, (y - c.y) * 0.4, z - c.z).normalize().multiplyScalar(amount * f(x, y, z));
    p.setXYZ(i, x + d.x, y + d.y, z + d.z);
  }
  h.computeVertexNormals();
  return index(h);
};
/** Secteur i d'une pièce tournée en n parts : toiles rayées, quartiers. */
export const sector = (profile, [x, y, z = 0], i, n, seg = 4) => at3(new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r, h)), seg, (i / n) * Math.PI * 2, (Math.PI * 2) / n), x, y, z);
/** Toile rayée : `kinds` se succèdent autour de l'axe. */
export const striped = (k, kinds, profile, at, n) => { for (let i = 0; i < n; i++) k.add(kinds[i % kinds.length], sector(profile, at, i, n)); };
/** Pièces mobiles : fusionne des géométries (repère de table) en une seule. */
export const fuse = (...list) => { const k = new Parts(); k.add('x', ...list); return k.merged().get('x'); };
export { index as unindexed };
