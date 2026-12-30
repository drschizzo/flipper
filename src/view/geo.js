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
  const [a, b, c, m] = [0, 0, 0, 0].map(() => new THREE.Vector3());
  for (let i = 0; i < ix.length; i += 3) {
    a.fromBufferAttribute(p, ix[i]);
    b.fromBufferAttribute(p, ix[i + 1]).sub(a);
    c.fromBufferAttribute(p, ix[i + 2]).sub(a);
    m.fromBufferAttribute(n, ix[i]);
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
  const g = sweep(flatFrames(points, z), [side(r), { points: side(-r).points.reverse() }, ring(r, 5, [0, h - r], 0, Math.PI)]);
  return g;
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

/** Pièce tournée : profil [rayon, hauteur], posée en (x, y, z). */
export function turned(profile, at, segments = 28) {
  const g = new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r, h)), segments);
  // Arêtes vives : LatheGeometry les arrondit, on sépare donc les facettes.
  const hard = g.toNonIndexed();
  hard.computeVertexNormals();
  smoothAround(hard, at ? 0 : 0);
  const v = V(...(at ?? [AXIS, 0, 0]));
  hard.translate(v.x, v.y, v.z);
  return index(hard);
}
function smoothAround(g) {
  // Normale lissée autour de l'axe seulement (rayon constant dans la facette d'un même anneau).
  const p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i += 3) {
    const nx = n.getX(i), ny = n.getY(i), nz = n.getZ(i);
    let cx = 0, cz = 0;
    for (let k = 0; k < 3; k++) (cx += p.getX(i + k)), (cz += p.getZ(i + k));
    const radial = Math.hypot(nx, nz) * Math.sign(nx * cx + nz * cz || 1);
    for (let k = 0; k < 3; k++) {
      const x = p.getX(i + k), z = p.getZ(i + k), l = Math.hypot(x, z);
      const [ux, uz] = l > 1e-7 ? [x / l, z / l] : [cx, cz].map((c) => c / (Math.hypot(cx, cz) || 1));
      n.setXYZ(i + k, ux * radial, ny, uz * radial);
    }
  }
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

export function box(x0, y0, z0, x1, y1, z1, step = 0.03) {
  const [w, h, d] = [x1 - x0, z1 - z0, y1 - y0];
  const s = (v) => Math.min(60, Math.max(1, Math.round(v / step)));
  const g = new THREE.BoxGeometry(w, h, d, s(w), s(h), s(d));
  const c = V((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  return g.translate(c.x, c.y, c.z);
}

const WIDE = new Set(['cabinet', 'walnut', 'apron', 'printed', 'card', 'sea1', 'sea2', 'sand', 'reef', 'stone', 'wood', 'wall']);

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
        if (!WIDE.has(kind.split('#')[0])) return [kind, mergeVertices(g, 1e-5)];
        const fine = new TessellateModifier(kind === 'cabinet' ? 0.03 : 0.014, 7).modify(g);
        return [kind, mergeVertices(fine, 1e-5)];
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
export const standing = (points, y, t = 0.003, { bevel = 0.0005, holes = [] } = {}) => {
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
