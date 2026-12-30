// Voyants et lampes communs à toutes les tables. Lisible sous Node (calcul de lumière) comme dans le navigateur.
import { AXIS, LEFT, X, mirror } from './cabinet.js';

/** Flèche posée en (x, y), qui vise (tx, ty). */
export const arrow = (name, u, y, tx, ty, color, r = 0.0112) => ({ name: `fleche-${name}`, arrow: Math.atan2(X(u) - tx, ty - y), x: X(u), y, r, color });
export const spot = (name, x, y, color, r = 0.0072) => ({ name, x, y, r, color });
/** Voyants en arc : n pastilles du degré `from` au degré `to`. */
export const ringOf = (prefix, n, [cx, cy], R, from, to, color, r = 0.0072) =>
  Array.from({ length: n }, (_, i) => {
    const a = ((from + ((to - from) * i) / Math.max(1, n - 1)) * Math.PI) / 180;
    return spot(`${prefix}-${i + 1}`, cx + R * Math.cos(a), cy + R * Math.sin(a), Array.isArray(color) ? color[i] : color, r);
  });
export const rowOf = (prefix, n, [x0, y0], [x1, y1], color, r = 0.0066) =>
  Array.from({ length: n }, (_, i) => { const t = i / Math.max(1, n - 1); return spot(`${prefix}-${i + 1}`, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, Array.isArray(color) ? color[i] : color, r); });

export const bottomInserts = (lane = 0xffd870, relay = 0xffc060) => [
  ...['g', 'd'].map((s, i) => spot(`exterieur-${s}`, i ? mirror(0.027) : 0.027, 0.31, 0xff3a2a, 0.0085)),
  ...['g2', 'g', 'd', 'd2'].map((s, i) => spot(`retour-${s}`, X([-0.2125, -0.168, 0.168, 0.2125][i]), 0.3, lane, 0.0078)),
  spot('relance', AXIS, 0.105, relay, 0.0095),
];

/**
 * Lampes par groupe de lumière : 0 salle, 1 éclairage général, 2 bouées, 3 lumière propre au thème.
 * `general` : [x, y] ou { at, color, power } ; `bumpers`, `mood` : { at, color, power }.
 */
export function lamps({ general = [], bumpers = [], mood = [], tint = [1, 0.62, 0.3], cold = [0.5, 0.72, 1] }) {
  return {
    room: [
      { at: [AXIS - 0.1, 0.42, 1.75], u: [0.55, 0, 0], v: [0, 0.14, 0], color: [1, 0.87, 0.7], power: 14 },
      { at: [-0.9, 1.0, 1.4], u: [0, 0.45, 0], v: [0.12, 0, 0.16], color: cold, power: 9.5 },
    ],
    general: [
      [X(-0.13), 0.264], [X(-0.131), 0.306], [X(0.13), 0.264], [X(0.131), 0.306], // sous les contre-pentes
      [0.0268, 0.16], [mirror(0.0268), 0.16],
      ...general,
    ].map((q) => (Array.isArray(q) ? { at: [q[0], q[1], 0.024], color: tint, power: 0.0021 } : { color: tint, power: 0.0021, ...q })),
    bumpers,
    mood,
  };
}
void LEFT;
