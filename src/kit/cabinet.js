// Le meuble, commun à toutes les tables : mêmes dimensions, même couloir de lancement, même arche.
// Mètres ; x vers la droite, y vers le fond, z au-dessus du plateau. `X(u)` : position comptée depuis l'axe du jeu.
export const W = 0.6025;
export const H = 1.225;
export const AXIS = 0.28;
export const X = (u) => AXIS + u;
export const LEFT = 0.01;
export const RIGHT = 0.55;
export const LANE = { x: 0.5745, wall: 0.553, right: 0.5925, top: 0.92, rest: 0.075 };
export const ARCH = { x: 0.30125, y: 0.92, r: 0.29125 };
export const BACK = 1.44; // fond du meuble, derrière l'arche
export const DRAIN = -0.02;
export const mirror = (x) => 2 * AXIS - x;
export const at = (list) => list.map(([u, y, z]) => [X(u), y, z]);

/** Cercle par trois points : centre, rayon, angles croissants. */
export function arcThrough(p, q, s) {
  const [ax, ay, bx, by, cx, cy] = [...p, ...q, ...s];
  const d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by));
  const [a2, b2, c2] = [ax * ax + ay * ay, bx * bx + by * by, cx * cx + cy * cy];
  const c = [(a2 * (by - cy) + b2 * (cy - ay) + c2 * (ay - by)) / d, (a2 * (cx - bx) + b2 * (ax - cx) + c2 * (bx - ax)) / d];
  const t = (v) => Math.atan2(v[1] - c[1], v[0] - c[0]);
  const [a0, a1] = [t(p), t(s)].sort((u, v) => u - v);
  return { center: c, radius: Math.hypot(ax - c[0], ay - c[1]), a0, a1 };
}
