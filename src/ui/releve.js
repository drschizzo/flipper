// Le relevé d'une table : son plan physique en traits dans l'espace (x, y, z en mètres). Le salon le fait flotter au-dessus de la photo.
import { place } from './epure.js';
import { phrase } from './outils.js';

const ring = (x, y, z, r, n = 28) => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * 2 * Math.PI; return [x + r * Math.cos(a), y + r * Math.sin(a), z]; });
/** Une liste de lignes brisées par plume ; les plumes sont décrites dans `puits.js`. */
export function releve(plan) {
  const L = { fin: [], gros: [], rampe: [], pied: [], cible: [], batteur: [], axe: [[[0.28, 0.02, 0], [0.28, 1.2, 0]]] };
  for (const s of plan.shapes) {
    if (s.deep || s.z1 < 0.005 || (s.z0 ?? 0) > 0.05 || s.moving) continue;
    let p = null, big = s.material === 'wood';
    if (s.ux !== undefined && s.l2 > 0) p = [[s.ax, s.ay], [s.ax + s.ux, s.ay + s.uy]];
    else if (s.cx !== undefined) { const n = Math.max(6, Math.round(Math.abs(s.a1 - s.a0) * 12)); big = s.radius > 0.27; p = Array.from({ length: n + 1 }, (_, i) => { const a = s.a0 + ((s.a1 - s.a0) * i) / n; return [s.cx + s.radius * Math.cos(a), s.cy + s.radius * Math.sin(a)]; }); }
    if (!p) continue;
    (big ? L.gros : L.fin).push(p.map(([x, y]) => [x, y, 0]));
    // Les parois ont leur hauteur : l'arête du haut, et un montant à chaque bout.
    const h = Math.min(0.03, s.z1);
    if (Math.hypot(p[0][0] - p.at(-1)[0], p[0][1] - p.at(-1)[1]) > 0.03) L.pied.push(p.map(([x, y]) => [x, y, h]), ...[p[0], p.at(-1)].map(([x, y]) => [[x, y, 0], [x, y, h]]));
  }
  for (const r of plan.tracks) {
    const sides = [[], []];
    for (let i = 0; i < r.n; i += 5) {
      const a = r.point(Math.max(0, i - 3)), b = r.point(Math.min(r.n - 1, i + 3)), p = r.point(i), d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = (r.half * 0.8) / d;
      sides[0].push([p[0] + k * (b[1] - a[1]), p[1] - k * (b[0] - a[0]), p[2]]);
      sides[1].push([p[0] - k * (b[1] - a[1]), p[1] + k * (b[0] - a[0]), p[2]]);
      if (i % 25 === 0) L.pied.push([sides[0].at(-1), sides[1].at(-1)]);
      if (i % 50 === 0 && p[2] > 0.02) L.pied.push([[p[0], p[1], 0], [p[0], p[1], p[2]]]);
    }
    L.rampe.push(...sides);
  }
  for (const b of plan.bumpers) { const z = b.z ?? 0; L.fin.push(ring(b.ax, b.ay, z, 0.028), ring(b.ax, b.ay, z + 0.034, 0.028), ring(b.ax, b.ay, z + 0.05, 0.015)); for (const a of [0, 2.1, 4.2]) L.pied.push([[b.ax + 0.028 * Math.cos(a), b.ay + 0.028 * Math.sin(a), z], [b.ax + 0.028 * Math.cos(a), b.ay + 0.028 * Math.sin(a), z + 0.034]]); }
  for (const h of plan.holes) L.gros.push(ring(h.x, h.y, Math.max(0, h.z ?? 0), h.r ?? 0.019));
  for (const c of plan.cutouts ?? []) if (c.r > 0.03) L.fin.push(ring(c.x, c.y, 0, c.r, 48));
  if (plan.captiveAt) L.fin.push(ring(plan.captiveAt.x, plan.captiveAt.y, 0.0135, 0.0135));
  if (plan.well) L.fin.push(ring(plan.well.x, plan.well.y, 0, plan.well.r, 48));
  for (const s of [...plan.drops, ...plan.targets]) if (!s.deep && s.ux !== undefined && (s.z0 ?? 0) > -0.03) { const z = Math.max(0, s.z0 ?? 0), a = [s.ax, s.ay], b = [s.ax + s.ux, s.ay + s.uy]; L.cible.push([[...a, z], [...b, z], [...b, z + 0.027], [...a, z + 0.027], [...a, z]]); }
  for (const f of plan.flippers) {
    if ((f.z0 ?? 0) < -0.03) continue;
    const a = f.rest * (Math.abs(f.rest) > 3 ? Math.PI / 180 : 1), t = f.side > 0 ? a : Math.PI - a, r0 = f.r0 ?? 0.0125, r1 = f.r1 ?? 0.008, tip = [f.px + f.length * Math.cos(t), f.py + f.length * Math.sin(a)];
    const half = (c, r, from) => Array.from({ length: 9 }, (_, i) => { const u = from + (i / 8) * Math.PI; return [c[0] + r * Math.cos(u), c[1] + r * Math.sin(u)]; });
    const out = [...half([f.px, f.py], r0, t + Math.PI / 2), ...half(tip, r1, t - Math.PI / 2)];
    out.push(out[0]);
    for (const z of [0.003, 0.024]) L.batteur.push(out.map(([x, y]) => [x, y, Math.max(0, f.z0 ?? 0) + z]));
  }
  return L;
}
/** Les tirs à montrer : { name, path } ; la bille part d'un batteur, monte jusqu'au tir et le parcourt. */
export function shots(plan, labels) {
  const seen = new Set(), out = [];
  for (const [key, [text]] of Object.entries(labels)) {
    const p = place(plan, key), name = phrase(text);
    if (!p?.at || seen.has(name) || p.at[1] < 0.3) continue;
    seen.add(name);
    const ramp = plan.ramps[key], from = p.at[0] < 0.28 ? [0.345, 0.165, 0.0135] : [0.215, 0.165, 0.0135], path = [from];
    if (ramp) for (let i = 0; i < ramp.n; i += 4) { const [x, y, z] = ramp.point(i); path.push([x, y, z + 0.0135]); }
    else path.push(...(p.path ?? [p.at]).map(([x, y]) => [x, y, 0.0135]));
    // Un pas régulier : la bille va à vitesse constante, et le trait se dessine d'un mouvement.
    const even = [path[0]];
    for (let i = 1; i < path.length; i++) { const a = path[i - 1], b = path[i], n = Math.max(1, Math.round(Math.hypot(...b.map((v, k) => v - a[k])) / 0.006)); for (let k = 1; k <= n; k++) even.push(a.map((v, q) => v + ((b[q] - v) * k) / n)); }
    out.push({ name, path: even });
  }
  return out;
}
