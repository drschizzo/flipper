// La pose du salon : une seule caméra pour les photos des six tables (`tools/photos.mjs`) et pour l'épure qui flotte au-dessus.
// Repère du plateau : x vers la droite, y vers le fond, z vers le haut (m).
export const POSE = { eye: [-1.22, -2.05, 3.0], look: [0.315, 0.66, 0], fov: 21, size: 1600 };
const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((t, v, i) => t + v * b[i], 0);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => a.map((v) => v / Math.hypot(...a));
/** Projette un point du plateau sur la photo : [x, y] de 0 à 1, puis l'échelle (part d'image par mètre). `yaw`, `pitch` (rad) : la caméra tourne autour de la table. */
export function lens({ eye, look, fov } = POSE, yaw = 0, pitch = 0) {
  const d = sub(eye, look), flat = Math.hypot(d[0], d[1]), far = Math.hypot(...d), a = Math.atan2(d[1], d[0]) + yaw, e = Math.atan2(d[2], flat) + pitch;
  const from = [look[0] + far * Math.cos(e) * Math.cos(a), look[1] + far * Math.cos(e) * Math.sin(a), look[2] + far * Math.sin(e)];
  const ahead = unit(sub(look, from)), right = unit(cross(ahead, [0, 0, 1])), up = cross(right, ahead), k = 0.5 / Math.tan((fov * Math.PI) / 360);
  return (x, y, z = 0) => { const p = [x - from[0], y - from[1], z - from[2]], w = k / dot(p, ahead); return [0.5 + dot(p, right) * w, 0.5 - dot(p, up) * w, w]; };
}
