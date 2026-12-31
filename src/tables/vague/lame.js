// La grande lame : une masse d'eau pleine, vue de profil depuis les batteurs. Le dos monte à gauche, la crête s'enroule vers le Fuji.
// Quatre poses de même maillage (houle, dressée, refermée, déferlante) ; l'image passe de l'une à l'autre.
import * as THREE from 'three/webgpu';
import { AXIS } from '../../kit/cabinet.js';
import { ball3, fuse, tube } from '../../view/geo.js';
import { dice, smooth } from './estampe.js';

/** Pied de la lame, repère de la sculpture : [u, y]. */
export const FOOT = [-0.12, 0.9];
// `B` : le dos ; `F` : le ventre ; [u, z] du pied à la pointe. `Y` : milieu en profondeur ; `W` : demi-largeur.
const POSES = [
  { B: [[-0.212, 0], [-0.196, 0.034], [-0.172, 0.072], [-0.14, 0.104], [-0.102, 0.124], [-0.063, 0.12], [-0.04, 0.094]], F: [[-0.036, 0], [-0.064, 0.02], [-0.089, 0.043], [-0.1, 0.066], [-0.093, 0.086], [-0.072, 0.093], [-0.047, 0.084]], Y: [0.9, 0.903, 0.91, 0.919, 0.928, 0.934, 0.934] },
  { B: [[-0.212, 0], [-0.197, 0.048], [-0.172, 0.104], [-0.134, 0.153], [-0.086, 0.181], [-0.036, 0.175], [-0.006, 0.138]], F: [[-0.036, 0], [-0.068, 0.028], [-0.098, 0.066], [-0.111, 0.104], [-0.101, 0.135], [-0.066, 0.147], [-0.017, 0.129]], Y: [0.9, 0.904, 0.913, 0.926, 0.938, 0.946, 0.946] },
  { B: [[-0.212, 0], [-0.195, 0.048], [-0.167, 0.103], [-0.126, 0.151], [-0.074, 0.175], [-0.022, 0.158], [-0.013, 0.108]], F: [[-0.036, 0], [-0.068, 0.028], [-0.097, 0.066], [-0.108, 0.103], [-0.094, 0.131], [-0.055, 0.134], [-0.026, 0.103]], Y: [0.9, 0.904, 0.912, 0.924, 0.934, 0.94, 0.938] },
  { B: [[-0.212, 0], [-0.19, 0.036], [-0.157, 0.076], [-0.113, 0.104], [-0.064, 0.108], [-0.026, 0.083], [-0.024, 0.038]], F: [[-0.036, 0], [-0.063, 0.019], [-0.087, 0.039], [-0.094, 0.058], [-0.081, 0.073], [-0.054, 0.069], [-0.038, 0.036]], Y: [0.9, 0.903, 0.909, 0.917, 0.923, 0.926, 0.926] },
];
const W = [0.039, 0.041, 0.043, 0.043, 0.041, 0.036, 0.022], STRIPS = 26, NT = 44, NS = 5;
const line = (P) => { const s = smooth(P.map((p) => (Array.isArray(p) ? p : [p, 0])), 120); return (t) => { const f = Math.max(0, Math.min(1, t)) * 120, i = Math.min(119, Math.floor(f)), k = f - i; return [0, 1].map((c) => s[i][c] + (s[i + 1][c] - s[i][c]) * k); }; };
const pw = (v, e) => Math.sign(v) * Math.abs(v) ** e;
const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((q) => q / l); };

function pose({ B, F, Y }) {
  const b = line(B), f = line(F), yc = line(Y), wd = line(W);
  /** Point de la peau : `a` = 0 sur le dos, π/2 vers les batteurs, π au ventre. */
  const skin = (t, a, swell = 0) => {
    const [bx, bz] = b(t), [fx, fz] = f(t), c = pw(Math.cos(a), 0.86), s = pw(Math.sin(a), 0.86), k = 1 + swell;
    return [AXIS - FOOT[0] + (bx + fx) / 2 + ((bx - fx) / 2) * c * k, yc(t)[0] - FOOT[1] - wd(t)[0] * s * k, (bz + fz) / 2 + ((bz - fz) / 2) * c * k];
  };
  const strips = Array.from({ length: STRIPS }, (_, n) => {
    const pos = [], idx = [], a0 = (n / STRIPS) * 2 * Math.PI, da = (2 * Math.PI) / STRIPS;
    for (let i = 0; i <= NT; i++) for (let j = 0; j <= NS; j++) { const v = j / NS, [x, y, z] = skin(i / NT, a0 + da * v, 0.055 * Math.sin(Math.PI * v) ** 0.7 - 0.012); pos.push(x - AXIS, z, -y); }
    for (let i = 0; i < NT; i++) for (let j = 0; j < NS; j++) { const p = i * (NS + 1) + j, q = p + NS + 1; idx.push(p, p + 1, q, p + 1, q + 1, q); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); g.setIndex(idx); g.computeVertexNormals();
    return g;
  });
  // L'écume : des paquets serrés sur la lèvre, d'où partent des griffes de tailles inégales, vers l'avant, puis vers le bas.
  const rnd = dice(1831), foam = [], drops = [];
  const claw = (p, dir, L, hook) => { const pts = []; let q = [...p]; const d = unit(dir); for (let j = 0; j <= 9; j++) { const u = j / 9, e = hook * u ** 1.2; pts.push(q); const v = [d[0] * Math.cos(e), d[1] * Math.cos(e), d[2] * Math.cos(e) - Math.sin(e)]; q = q.map((c, i) => c + (L / 8) * v[i]); } foam.push(tube(pts, (u) => 0.0003 + L * 0.15 * (1 - u) ** 0.8, { sides: 7 })); };
  // Le manteau d'écume : la peau blanchit vers la pointe, bord découpé en langues.
  const A0 = -1.0, A1 = 2.35, NA = 60, NB = 14, pos = [], idx = [];
  const from = (a) => { const v = (a - A0) / (A1 - A0); return 0.63 + 0.2 * v * v + 0.055 * Math.abs(Math.sin(a * 5.3 + 0.4)) + 0.03 * Math.sin(a * 11.7) + 0.16 * Math.max(0, 0.25 - v) * 4; };
  for (let i = 0; i <= NA; i++) for (let j = 0; j <= NB; j++) { const a = A0 + ((A1 - A0) * i) / NA, v = j / NB, t = from(a) + (1 - from(a)) * v, [x, y, z] = skin(t, a, 0.02 + 0.16 * Math.sin(Math.PI * Math.min(1, v * 1.25 + 0.03) * 0.5) * (0.75 + 0.25 * Math.sin(a * 9 + t * 40))); pos.push(x - AXIS, z, -y); }
  for (let i = 0; i < NA; i++) for (let j = 0; j < NB; j++) { const p = i * (NB + 1) + j, q = p + NB + 1; idx.push(p, q, p + 1, p + 1, q, q + 1); }
  const cap = new THREE.BufferGeometry();
  cap.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); cap.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); cap.setIndex(idx); cap.computeVertexNormals();
  foam.push(cap);
  // Griffes : grappes de tailles inégales, le long du bord et à la pointe.
  const packs = [[0.64, 0.95, 0.55], [0.7, 1.25, 0.7], [0.75, 0.75, 0.6], [0.79, 1.5, 0.9], [0.84, 1.0, 0.8], [0.88, 1.65, 1.1], [0.92, 1.15, 0.9], [0.95, 1.75, 1.25], [0.98, 1.25, 1], [0.99, 2.0, 1.2], [1, 0.8, 1.1], [1, 2.5, 1.05], [0.99, 0.2, 1], [0.97, -0.6, 0.85], [0.88, 0.25, 0.65]];
  for (const [t, a, size] of packs) {
    const c = skin(t, a, 0.12), up = skin(t, a, 0.4), n = unit(up.map((q, i) => q - c[i])), h = skin(t - 0.06, a), flow = unit(skin(t, a).map((q, i) => q - h[i]));
    for (let j = 0; j < 3; j++) foam.push(ball3(...skin(Math.min(1, t + 0.05 * (rnd() - 0.6)), a + 0.5 * (rnd() - 0.5), 0.1), size * (0.002 + 0.0022 * rnd()), { n: 11 }));
    for (let j = 0; j < 9; j++) {
      const f = (j + 0.5) / 9 - 0.5, at = skin(Math.min(1, t + 0.05 * (rnd() - 0.5)), a + 0.75 * f, 0.1), k = () => 0.5 * (rnd() - 0.5);
      claw(at, [0.75 * flow[0] + 0.35 * n[0] + 0.5 * f + k(), 0.5 * flow[1] + 0.35 * n[1] - 0.75 + k(), 0.6 * flow[2] + 0.5 * n[2] + 0.35 + k()], size * (0.0095 + 0.0105 * rnd()), 1.9 + 0.9 * rnd());
    }
    if (t > 0.8) drops.push(ball3(c[0] + 0.014 * rnd(), c[1] - 0.012 - 0.014 * rnd(), c[2] - 0.01 - 0.024 * rnd(), 0.0009 + 0.0011 * rnd(), { n: 10 }));
  }
  // Quelques éclats vers le dos, de plus en plus rares.
  for (let j = 0; j < 16; j++) { const u = rnd(); foam.push(ball3(...skin(0.62 - 0.2 * u * u, 0.9 + 0.9 * (rnd() - 0.5), 0.02), 0.0021 * (1 - 0.7 * u), { n: 9 })); }
  return { strips, foam: fuse(...foam), drops: fuse(...drops) };
}
/** Construit la lame dans `group` ; rend `set(p)`, de 0 (houle) à 3 (déferlante), et l'intensité des gouttes. */
export function lame(stage, group, { prusse, bleu, clair, nuit, mousse }) {
  const all = POSES.map(pose), order = [prusse, bleu, prusse, clair, nuit, mousse, prusse, bleu, nuit, clair], live = [];
  const keep = (parts, mat, add = (g) => stage.add(g, mat, group)) => {
    const g = parts[0].clone(), src = parts.map((q) => [q.attributes.position.array, q.attributes.normal.array]);
    const made = add(g); live.push([g, src]); return made;
  };
  for (const m of new Set(order)) keep(all.map((p) => fuse(...p.strips.filter((_, i) => order[i % order.length] === m))), m);
  keep(all.map((p) => p.foam), mousse);
  const level = keep(all.map((p) => p.drops), null, (g) => stage.lamp(g, [0.8, 0.95, 1], group, 0.3)).level;
  let was = -1;
  const set = (p) => {
    p = Math.max(0, Math.min(3, p));
    if (Math.abs(p - was) < 0.002) return;
    was = p;
    const i = Math.min(2, Math.floor(p)), k = p - i;
    for (const [g, src] of live) for (const [c, name] of [[0, 'position'], [1, 'normal']]) { const at = g.attributes[name], out = at.array, a = src[i][c], b = src[i + 1][c]; for (let j = 0; j < out.length; j++) out[j] = a[j] + (b[j] - a[j]) * k; at.needsUpdate = true; }
  };
  set(0);
  return { set, level };
}
