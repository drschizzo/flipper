// Lumière précalculée : tracé de chemins sur les pièces fixes, rebonds compris, un résultat par groupe de lampes.
// Le jeu les mélange ensuite selon ce qui est allumé. Plateau : une image ; autres pièces : une valeur par sommet.
//   npm run bake [table] [échantillons]     (sans table : toutes, l'une après l'autre)
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { mkdirSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import { gzipSync } from 'node:zlib';
import { packFloor } from '../src/view/lumiere.js';
import * as THREE from 'three';
import { MeshBVH, SAH } from 'three-mesh-bvh';
import { openings, signature, staticParts } from '../src/view/parts.js';
import { AXIS, BACK, H, W } from '../src/kit/cabinet.js';
import { COUNTER, TABLES } from '../src/tables/list.js';

const theme = isMainThread ? null : await import(`../src/tables/${workerData.id}/look.js`);
const NX = 416, NY = 856, GROUPS = 4;
// Couleurs moyennes, pour les rebonds. Les métaux renvoient aussi : en diffus, faute de mieux.
const ALBEDO = { cabinet: [0.16, 0.07, 0.035], walnut: [0.2, 0.1, 0.05], brass: [0.55, 0.4, 0.18], steel: [0.5, 0.5, 0.5], chrome: [0.55, 0.55, 0.55], printed: [0.2, 0.3, 0.3], rubber: [0.6, 0.56, 0.48], cream: [0.75, 0.68, 0.52], red: [0.55, 0.06, 0.04], apron: [0.45, 0.33, 0.16], iron: [0.03, 0.05, 0.05], sea1: [0.04, 0.2, 0.24], sea2: [0.06, 0.28, 0.3], copper: [0.55, 0.26, 0.14], eye: [0.3, 0.3, 0.2], felt: [0.03, 0.05, 0.04], sand: [0.42, 0.36, 0.24], reef: [0.05, 0.16, 0.17], card: [0.7, 0.62, 0.45], wall: [0.05, 0.05, 0.06] };
const THROUGH = new Set(['clear', 'edge', 'bulb']); // la lumière les traverse

/** Couleur d'une matière pour les rebonds ; « sorte#rrggbb » la porte dans son nom. */
const tintOf = (kind, theme) => {
  const hex = kind.split(/[#:]/)[1];
  if (hex) { const c = new THREE.Color(`#${hex}`); return [c.r, c.g, c.b].map((v) => v * 0.85); }
  if (kind === 'printed' && theme.PRINT) return theme.PRINT;
  return ALBEDO[kind] ?? [0.2, 0.2, 0.2];
};
const build = (theme) => {
  const { parts, table } = staticParts(theme);
  const HOLES = openings(table), FLOOR = theme.FLOOR ?? [0.13, 0.24, 0.25];
  const pos = [], col = [];
  let base = 0;
  const index = [];
  for (const [kind, g] of parts) {
    if (THROUGH.has(kind)) continue;
    const tint = tintOf(kind, theme);
    const p = g.attributes.position.array;
    for (const v of p) pos.push(v);
    for (const i of g.index.array) index.push(base + i);
    for (let i = 0; i < g.index.count / 3; i++) col.push(tint);
    base += p.length / 3;
  }
  const q = [[0, -0.06], [W, -0.06], [W, BACK], [0, BACK]].map(([x, y]) => [x - AXIS, 0, -y]);
  const shape = new THREE.Shape(q.map((v) => new THREE.Vector2(v[0], -v[2])));
  for (const { x, y, r } of HOLES) shape.holes.push(new THREE.Path().absarc(x - AXIS, y, r, 0, 2 * Math.PI, true));
  const s = new THREE.ShapeGeometry(shape, 32);
  for (let i = 0; i < s.attributes.position.count; i++) pos.push(s.attributes.position.getX(i), 0, -s.attributes.position.getY(i));
  for (const i of s.index.array) index.push(base + i);
  for (let i = 0; i < s.index.count / 3; i++) col.push(FLOOR);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(index);
  // `indirect` : l'arbre garde l'ordre des triangles, donc leurs couleurs.
  return { parts, bvh: new MeshBVH(g, { indirect: true, strategy: SAH }), pos: g.attributes.position.array, index: g.index.array, col };
};

if (isMainThread) {
  const args = process.argv.slice(2);
  const spp = Number(args.find((a) => Number(a)) ?? 36);
  const asked = args.filter((a) => !Number(a));
  for (const id of asked.length ? asked : [COUNTER, ...TABLES].map((t) => t.id)) await run(id, spp);
} else work();

async function run(id, spp) {
  const theme = await import(`../src/tables/${id}/look.js`);
  const t0 = performance.now();
  const { parts } = staticParts(theme);
  const total = [...parts.values()].reduce((s, g) => s + g.attributes.position.count, 0);
  const n = Math.max(1, os.cpus().length - 2);
  const floor = new Float32Array(new SharedArrayBuffer(NX * NY * GROUPS * 3 * 4));
  const verts = new Float32Array(new SharedArrayBuffer(total * GROUPS * 3 * 4));
  const next = new Int32Array(new SharedArrayBuffer(4));
  await Promise.all(Array.from({ length: n }, (_, k) => new Promise((ok, no) => {
    const w = new Worker(new URL(import.meta.url), { workerData: { id, spp, floor, verts, next, total, k } });
    w.on('message', ok);
    w.on('error', no);
  })));
  // Plateau : deux passes d'un flou 3 × 3 qui respecte les bords d'ombre.
  const smooth = (src) => {
    const out = new Float32Array(src.length);
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) for (let g = 0; g < GROUPS; g++) {
      const at = (i, j) => (Math.min(NY - 1, Math.max(0, j)) * NX + Math.min(NX - 1, Math.max(0, i))) * GROUPS * 3 + g * 3;
      const c = at(x, y), l = src[c] + src[c + 1] + src[c + 2] + 1e-4;
      let w = 0; const s = [0, 0, 0];
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const o = at(x + i, y + j), m = src[o] + src[o + 1] + src[o + 2];
        const k = (i || j ? 0.6 : 1) * Math.exp(-(((m - l) / (0.22 * l + 0.02)) ** 2));
        w += k; for (let q = 0; q < 3; q++) s[q] += k * src[o + q];
      }
      for (let q = 0; q < 3; q++) out[c + q] = s[q] / w;
    }
    return out;
  };
  const lit = smooth(smooth(floor));
  const half = THREE.DataUtils.toHalfFloat;
  const image = new Uint16Array(NX * NY * GROUPS * 4);
  for (let g = 0; g < GROUPS; g++) for (let i = 0; i < NX * NY; i++) {
    for (let q = 0; q < 3; q++) image[(g * NX * NY + i) * 4 + q] = half(Math.min(200, lit[(i * GROUPS + g) * 3 + q]));
    image[(g * NX * NY + i) * 4 + 3] = half(1);
  }
  const RANGE = 16;
  const bytes = new Uint8Array(total * GROUPS * 4);
  for (let i = 0; i < total; i++) for (let g = 0; g < GROUPS; g++) for (let q = 0; q < 3; q++) bytes[(i * GROUPS + g) * 4 + q] = Math.round(255 * Math.sqrt(Math.min(1, verts[(i * GROUPS + g) * 3 + q] / RANGE)));
  const dir = `public/bake/${id}`;
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/plateau.lum`, gzipSync(packFloor(image, NX, NY, GROUPS), { level: 9 }));
  writeFileSync(`${dir}/pieces.lum`, gzipSync(bytes, { level: 9 }));
  writeFileSync(`${dir}/table.json`, JSON.stringify({ signature: signature(parts), nx: NX, ny: NY, groups: GROUPS, range: RANGE, total, kinds: [...parts].map(([kind, g]) => [kind, g.attributes.position.count]) }));
  const mean = Array.from({ length: GROUPS }, (_, g) => { let s = 0; for (let i = 0; i < NX * NY; i++) s += lit[(i * GROUPS + g) * 3 + 1]; return (s / NX / NY).toFixed(3); });
  console.log(`${id} : ${((performance.now() - t0) / 1000).toFixed(1)} s, ${total} sommets, éclairement moyen du plateau par groupe : ${mean}`);
}

function work() {
  const { LAMPS } = theme;
  const { spp, floor, verts, next, total, k } = workerData;
  const { parts, bvh, pos, index, col } = build(theme);
  let seed = (k + 1) * 2654435761 >>> 0;
  const rnd = () => { seed ^= seed << 13; seed >>>= 0; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0; return seed / 4294967296; };
  const ray = new THREE.Ray();
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const place = ([x, y, z]) => V3(x - AXIS, z, -y);
  const dir = ([x, y, z]) => V3(x, z, -y);
  const rects = LAMPS.room.map((l) => { const u = dir(l.u), v = dir(l.v), n = u.clone().cross(v); const area = 4 * n.length(); n.normalize(); if (n.dot(V3(0, 0.02, -0.5).sub(place(l.at))) < 0) n.negate(); return { at: place(l.at), u, v, n, area, l }; });
  const points = [LAMPS.general, LAMPS.bumpers, LAMPS.mood].map((list) => list.map((l) => ({ at: place(l.at), l })));
  const blocked = (p, d, far) => { ray.origin.copy(p); ray.direction.copy(d); const h = bvh.raycastFirst(ray, THREE.DoubleSide, 1e-5, far - 1e-4); return h !== null && h !== undefined; };
  const L = V3(), D = V3();
  /** Éclairement direct en p (normale n), ajouté à `out` pour chaque groupe. */
  const direct = (p, n, tint, out) => {
    for (const r of rects) {
      L.copy(r.at).addScaledVector(r.u, 2 * rnd() - 1).addScaledVector(r.v, 2 * rnd() - 1).sub(p);
      const d2 = L.lengthSq(), d = Math.sqrt(d2); D.copy(L).divideScalar(d);
      const c = D.dot(n), e = -D.dot(r.n);
      if (c <= 0 || e <= 0 || blocked(p, D, d)) continue;
      const w = (r.l.power * c * e * r.area) / d2;
      for (let q = 0; q < 3; q++) out[q] += tint[q] * w * r.l.color[q];
    }
    for (let g = 0; g < 3; g++) {
      // Une lampe tirée au sort, d'autant plus souvent qu'elle est proche.
      const list = points[g];
      if (!list.length) continue;
      let sum = 0;
      for (const b of list) { b.w = b.l.power / (b.at.distanceToSquared(p) + 1e-4); sum += b.w; }
      let t = rnd() * sum, b = list[0];
      for (const c of list) { b = c; t -= c.w; if (t <= 0) break; }
      const a = rnd() * 6.2831853, z = 2 * rnd() - 1, s = Math.sqrt(1 - z * z) * 0.0042;
      L.copy(b.at); L.x += s * Math.cos(a); L.y += z * 0.0042; L.z += s * Math.sin(a); L.sub(p);
      const d2 = L.lengthSq(), d = Math.sqrt(d2); D.copy(L).divideScalar(d);
      const c = D.dot(n);
      if (c <= 0 || blocked(p, D, d)) continue;
      const w = ((b.l.power * c) / Math.max(d2, 4e-5)) * (sum / b.w);
      for (let q = 0; q < 3; q++) out[(g + 1) * 3 + q] += tint[q] * w * b.l.color[q];
    }
  };
  const p = V3(), n = V3(), o = V3(), m = V3(), t1 = V3(), t2 = V3(), e1 = V3(), e2 = V3();
  const gather = (px, py, pz, nx, ny, nz, count, out) => {
    out.fill(0);
    for (let s = 0; s < count; s++) {
      o.set(px + nx * 2e-4, py + ny * 2e-4, pz + nz * 2e-4); m.set(nx, ny, nz);
      const tint = [1, 1, 1];
      direct(o, m, tint, out);
      for (let b = 0; b < 3; b++) {
        t1.set(1, 0, 0); if (Math.abs(m.x) > 0.8) t1.set(0, 1, 0);
        t1.cross(m).normalize(); t2.crossVectors(m, t1);
        const a = 6.2831853 * rnd(), r2 = rnd(), r = Math.sqrt(r2);
        ray.origin.copy(o); ray.direction.set(0, 0, 0).addScaledVector(t1, r * Math.cos(a)).addScaledVector(t2, r * Math.sin(a)).addScaledVector(m, Math.sqrt(1 - r2)).normalize();
        const h = bvh.raycastFirst(ray, THREE.DoubleSide, 1e-5, 4);
        if (!h) { // la salle : une lueur faible et froide
          const up = Math.max(0, ray.direction.y);
          for (let q = 0; q < 3; q++) out[q] += tint[q] * [0.035, 0.04, 0.055][q] * (0.4 + up) * Math.PI;
          break;
        }
        const f = h.faceIndex * 3;
        const [A, B, C] = [index[f] * 3, index[f + 1] * 3, index[f + 2] * 3];
        e1.set(pos[B] - pos[A], pos[B + 1] - pos[A + 1], pos[B + 2] - pos[A + 2]); e2.set(pos[C] - pos[A], pos[C + 1] - pos[A + 1], pos[C + 2] - pos[A + 2]);
        m.crossVectors(e1, e2).normalize(); if (m.dot(ray.direction) > 0) m.negate();
        o.copy(h.point).addScaledVector(m, 2e-4);
        const c = col[h.faceIndex];
        for (let q = 0; q < 3; q++) tint[q] *= c[q];
        // direct() rend un éclairement ; la surface touchée en renvoie albédo/π, que l'hémisphère multiplie par π.
        direct(o, m, tint, out);
      }
    }
    for (let i = 0; i < 12; i++) out[i] /= count;
  };
  const out = new Float32Array(12);
  const flat = [...parts.values()];
  const starts = []; let s = 0; for (const g of flat) { starts.push(s); s += g.attributes.position.count; }
  const CHUNK = 512, floorChunks = NY, vertChunks = Math.ceil(total / CHUNK);
  for (;;) {
    const c = Atomics.add(next, 0, 1);
    if (c < floorChunks) {
      for (let x = 0; x < NX; x++) { gather(((x + 0.5) / NX) * W - AXIS, 0, -((c + 0.5) / NY) * H, 0, 1, 0, spp, out); floor.set(out, (c * NX + x) * 12); }
    } else if (c < floorChunks + vertChunks) {
      const a = (c - floorChunks) * CHUNK;
      for (let i = a; i < Math.min(total, a + CHUNK); i++) {
        let g = flat.length - 1; while (starts[g] > i) g--;
        const P = flat[g].attributes.position, N = flat[g].attributes.normal, j = i - starts[g];
        gather(P.getX(j), P.getY(j), P.getZ(j), N.getX(j), N.getY(j), N.getZ(j), Math.ceil(spp * 0.75), out);
        verts.set(out, i * 12);
      }
    } else break;
  }
  void p; void n;
  parentPort.postMessage('fini');
}
