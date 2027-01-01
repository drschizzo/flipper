// Les matières des grands moments, peintes point par point : pierre, plâtre, étoffe, dorure, fonte, écorce, sable, bois.
// Chacune s'applique par trois côtés à la fois, sans dépliage, et prend la teinte écrite avec la pièce (`stone:#c8b48a`).
import * as THREE from 'three/webgpu';
import { abs, attribute, clamp, float, mix, normalGeometry, normalLocal, normalize, positionGeometry, positionWorld, pow, smoothstep, texture, transformNormalToView, vec2, vec3 } from 'three/tsl';
import { lattice, matter, noise, paints } from '../guts-matter.js';
import { frugal } from '../regime.js';

const step = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const SIZE = frugal ? 256 : 512;
/** Cassures : distance au bord de la cellule la plus proche. */
function cells(n, seed) {
  const r = noise(seed), at = Array.from({ length: n * n }, (_, i) => [((i % n) + r()) / n, (Math.floor(i / n) + r()) / n]);
  return (u, v) => {
    let a = 9, b = 9;
    const I = Math.floor(u * n), J = Math.floor(v * n);
    for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) {
      const p = at[((J + y + n) % n) * n + ((I + x + n) % n)], dx = Math.abs(u - p[0]), dy = Math.abs(v - p[1]), d = Math.hypot(Math.min(dx, 1 - dx), Math.min(dy, 1 - dy));
      d < a ? ((b = a), (a = d)) : d < b && (b = d);
    }
    return (b - a) * n;
  };
}
const PAINT = {
  stone() {
    const a = lattice(4, 4, 11), b = lattice(13, 13, 13), c = lattice(47, 47, 17), d = lattice(150, 150, 19), crack = cells(5, 23), warp = lattice(9, 9, 29);
    return matter(SIZE, SIZE, 3.2, (u, v) => {
      const A = a(u * 4, v * 4), B = b(u * 13, v * 13), C = c(u * 47, v * 47), D = d(u * 150, v * 150), q = crack((u + 0.05 * warp(u * 9, v * 9)) % 1, (v + 0.05 * warp(v * 9, u * 9)) % 1), line = (1 - step(0.008, 0.045, q)) * step(0.45, 0.6, A), pit = step(0.72, 0.86, C) * step(0.35, 0.7, B);
      const k = 0.62 + 0.2 * A + 0.16 * B + 0.1 * D - 0.3 * pit - 0.42 * line;
      return [k, k * (0.985 - 0.03 * B), k * (0.96 - 0.08 * B), 0.5 + 0.22 * B + 0.14 * C + 0.07 * D - 0.34 * pit - 0.5 * line, 0.76 + 0.16 * C];
    });
  },
  plaster() {
    const a = lattice(5, 5, 31), b = lattice(22, 22, 37), d = lattice(120, 120, 41), crack = cells(16, 43);
    return matter(SIZE, SIZE, 2, (u, v) => {
      const A = a(u * 5, v * 5), B = b(u * 22, v * 22), D = d(u * 120, v * 120), line = 1 - step(0.012, 0.06, crack(u, v)), worn = step(0.66, 0.8, 0.6 * A + 0.4 * B), k = 0.86 + 0.1 * B - 0.32 * line * step(0.3, 0.6, A) - 0.28 * worn + 0.05 * D;
      return [k, k * (1 - 0.05 * worn), k * (1 - 0.13 * worn), 0.6 + 0.08 * B + 0.05 * D - 0.3 * line - 0.25 * worn, 0.5 + 0.3 * worn + 0.12 * D];
    });
  },
  cloth() {
    const a = lattice(6, 6, 47), d = lattice(128, 128, 53);
    return matter(SIZE, SIZE, 4, (u, v) => {
      const n = 64, x = u * n, y = v * n, over = (Math.floor(x) + Math.floor(y)) % 2, f = over ? Math.sin((x % 1) * Math.PI) : Math.sin((y % 1) * Math.PI), D = d(u * 128, v * 128), k = (0.62 + 0.38 * f) * (0.82 + 0.18 * a(u * 6, v * 6)) * (0.88 + 0.16 * D);
      return [k, k, k, f * (0.7 + 0.3 * D), 0.82 + 0.1 * D];
    });
  },
  gilt() {
    const a = lattice(6, 6, 59), b = lattice(26, 26, 61), d = lattice(140, 140, 67), leaf = cells(7, 71);
    return matter(SIZE, SIZE, 2.4, (u, v) => {
      const A = a(u * 6, v * 6), B = b(u * 26, v * 26), D = d(u * 140, v * 140), seam = 1 - step(0.01, 0.05, leaf(u, v)), worn = step(0.68, 0.9, 0.55 * B + 0.45 * A + 0.16 * seam), k = 0.84 + 0.14 * A;
      return [k * (1 - 0.4 * worn), k * (1 - 0.56 * worn), k * (1 - 0.58 * worn), 0.6 + 0.1 * B + 0.06 * D - 0.3 * worn - 0.06 * seam, 0.24 + 0.14 * B + 0.1 * D + 0.34 * worn];
    });
  },
  cast() {
    const a = lattice(5, 5, 73), b = lattice(20, 20, 79), d = lattice(130, 130, 83);
    return matter(SIZE, SIZE, 3, (u, v) => {
      const A = a(u * 5, v * 5), B = b(u * 20, v * 20), D = d(u * 130, v * 130), rust = step(0.56, 0.76, 0.6 * A + 0.4 * B), k = 0.72 + 0.16 * B + 0.1 * D;
      return [k * (1 + 0.06 * rust), k * (1 - 0.24 * rust), k * (1 - 0.44 * rust), 0.5 + 0.16 * D + 0.16 * rust * D + 0.08 * B, 0.42 + 0.12 * D + 0.36 * rust];
    });
  },
  bark() {
    const a = lattice(9, 3, 89), b = lattice(34, 7, 97), d = lattice(90, 60, 101), warp = lattice(6, 6, 103);
    return matter(SIZE, SIZE, 6, (u, v) => {
      const w = 0.09 * warp(u * 6, v * 6), f = Math.abs(((((u + w) * 11 + a(u * 9, v * 3) * 1.6) % 1) + 1) % 1 - 0.5) * 2, B = b(u * 34, v * 7), D = d(u * 90, v * 60), h = step(0.08, 0.62, f) * (0.72 + 0.28 * B), k = 0.24 + 0.68 * h + 0.14 * D;
      return [k, k * 0.95, k * 0.88, h * 0.8 + 0.16 * D, 0.82 + 0.12 * D];
    });
  },
  sand() {
    const a = lattice(5, 5, 107), b = lattice(40, 40, 109), d = lattice(256, 256, 113);
    return matter(SIZE, SIZE, 2, (u, v) => {
      const A = a(u * 5, v * 5), r = 0.5 + 0.5 * Math.sin((v * 14 + A * 1.5) * 6.283), D = d(u * 256, v * 256), k = 0.74 + 0.1 * r + 0.12 * A + 0.14 * (D - 0.5) + 0.06 * b(u * 40, v * 40);
      return [k, k * 0.97, k * 0.9, 0.3 * r + 0.3 * D, 0.9];
    });
  },
};
const painted = new Map();
const map = (name) => painted.get(name) ?? painted.set(name, PAINT[name]()).get(name);

/** Trois projections ; `grain` : l'axe que suit l'image. */
function sides(tex, scale, grain) {
  const p = positionGeometry.mul(scale), q = pow(abs(normalGeometry), vec3(5)), w = q.div(q.x.add(q.y).add(q.z)), A = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
  const plan = (['x', 'y', 'z']).map((n) => { const [a, b] = ['x', 'y', 'z'].filter((k) => k !== n); return grain === b ? [b, a] : grain === a ? [a, b] : n === 'x' ? ['z', 'y'] : [a, b]; });
  const read = (t) => plan.map(([u, v]) => texture(t, vec2(p[u], p[v])));
  const color = read(tex.color), bump = read(tex.bump), blend = (l) => l[0].mul(w.x).add(l[1].mul(w.y)).add(l[2].mul(w.z));
  const lean = plan.map(([u, v], i) => vec3(...A[u]).mul(bump[i].r.mul(2).sub(1)).add(vec3(...A[v]).mul(bump[i].g.mul(2).sub(1))).mul([w.x, w.y, w.z][i])).reduce((a, b) => a.add(b));
  return { color: blend(color).rgb, polish: blend(bump).b, lean };
}
const LOOK = { stone: [7, 0, 0.9], plaster: [6, 0, 0.5], cloth: [9, 0, 0.5], gilt: [8, 1, 0.45], cast: [8, 0.75, 0.6], bark: [5, 0, 1.3], sand: [3, 0, 0.5] };
/** Une matière, faite à la demande. `near` : l'ombre des recoins. `woodx`, `woody`, `woodz` : du bois verni, selon le fil. */
export function stuff(name, near = float(1)) {
  const wood = name.startsWith('wood'), [scale, metal, deep] = wood ? [3.2, 0, 0.5] : LOOK[name], tex = wood ? paints().wood : map(name);
  const s = sides(tex, scale, wood ? name.at(-1) : name === 'bark' ? 'x' : null), dirt = texture(paints().dirt, positionWorld.xz.add(positionWorld.yy).mul(1.7)).r;
  const Kind = wood && !frugal ? THREE.MeshPhysicalNodeMaterial : THREE.MeshStandardNodeMaterial, m = new Kind({ metalness: metal });
  m.colorNode = s.color.mul(attribute('tone', 'vec3')).mul(mix(1, 0.62, smoothstep(0.45, 0.8, dirt))).mul(wood ? 1.5 : 1).mul(near);
  m.roughnessNode = clamp(wood ? s.polish.mul(0.55).add(0.12) : s.polish, 0.05, 1);
  m.normalNode = transformNormalToView(normalize(normalLocal.add(s.lean.mul(deep))));
  m.aoNode = near;
  if (wood && !frugal) Object.assign(m, { clearcoat: 0.35, clearcoatRoughness: 0.25 });
  return m;
}

/** L'eau : clapot à crêtes vives, sans couture. `bump` : le relief ; `color` : l'écume. */
export function swell() {
  if (painted.has('swell')) return painted.get('swell');
  const r = noise(211), waves = Array.from({ length: 26 }, (_, i) => { const a = r() * 6.283, k = 2 + i * 0.75; return [Math.round(k * Math.cos(a)), Math.round(k * Math.sin(a)), r() * 6.283, 1 / (1 + 0.55 * i)]; }), fine = lattice(70, 70, 223), foam = lattice(18, 18, 227), web = cells(13, 229), warp = lattice(8, 8, 233);
  const made = matter(SIZE, SIZE, 7, (u, v) => {
    let h = 0, w = 0;
    for (const [a, b, p, k] of waves) (h += k * (1 - Math.abs(Math.sin((a * u + b * v) * Math.PI + p)) * 1.3)), (w += k);
    h = h / w + 0.35;
    const line = 1 - step(0.03, 0.2, web((u + 0.07 * warp(u * 8, v * 8)) % 1, (v + 0.07 * warp(v * 8, u * 8)) % 1)), f = Math.min(1, line * 0.9 * (0.35 + foam(u * 18, v * 18)) + 0.35 * step(0.62, 0.8, fine(u * 70, v * 70)));
    return [f, f, f, 0.5 * h + 0.03 * fine(u * 70, v * 70), 0.5];
  });
  painted.set('swell', made);
  return made;
}
/** Deux couches de clapot qui glissent l'une sur l'autre : normale (repère de la surface) et écume. `at` : où ; `t` : le temps. */
export function water(at, t, scale = 2, deep = 0.5) {
  const map = swell(), a = at.mul(scale).add(vec2(t.mul(0.021), t.mul(0.034))), b = at.mul(scale * 2.3).add(vec2(t.mul(-0.043), t.mul(0.017))), lean = texture(map.bump, a).rg.add(texture(map.bump, b).rg).sub(1).mul(deep);
  return { lean, foam: texture(map.color, a.mul(0.7)).r.mul(texture(map.color, b.mul(0.5)).r.add(0.35)) };
}
