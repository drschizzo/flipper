// Une corde lestée, simulée : des nœuds que l'on pince, et un plomb au bout.
const STEP = 1 / 240;
export class Corde {
  /** (px) `n` nœuds ; `bob` : combien le plomb pèse plus qu'un nœud. */
  constructor(n = 34, bob = 14) {
    Object.assign(this, { n, bob, g: 1, left: 0, x: 0, y: 0, span: 0, calm: matchMedia('(prefers-reduced-motion: reduce)').matches });
    this.p = Float64Array.from({ length: 2 * n }, () => 0);
    this.q = this.p.slice();
  }
  hang(x, y, span) {
    if (this.x === x && this.y === y && this.span === span) return;
    Object.assign(this, { x, y, span });
    for (let i = 0; i < this.n; i++) (this.p[2 * i] = this.q[2 * i] = x), (this.p[2 * i + 1] = this.q[2 * i + 1] = y + (span * i) / (this.n - 1));
  }
  /** Pince la corde à la part `at` (0 : en haut) : une vitesse de `v` px/s, qui court ensuite dans les deux sens. */
  pluck(at, v, up = 0) {
    if (this.calm) return;
    const k = Math.max(1, Math.min(1, at) * (this.n - 1));
    for (let i = 1; i < this.n; i++) {
      const w = Math.exp(-(((i - k) / 1.7) ** 2));
      this.q[2 * i] -= v * w * STEP;
      this.q[2 * i + 1] += up * w * STEP;
    }
  }
  update(dt) {
    const { p, q, n } = this, rest = this.span / (n - 1);
    for (this.left = Math.min(0.05, this.left + dt); this.left >= STEP; this.left -= STEP) {
      for (let i = 1; i < n; i++) {
        const end = i === n - 1, drag = end ? 0.9985 : 0.9955;
        for (let k = 0; k < 2; k++) {
          const at = p[2 * i + k], v = Math.max(-9, Math.min(9, (at - q[2 * i + k]) * drag));
          q[2 * i + k] = at;
          p[2 * i + k] = at + v + (k ? 2600 * this.g * STEP * STEP : 0);
        }
      }
      for (let turn = 0; turn < 14; turn++) {
        p[0] = this.x; p[1] = this.y;
        for (let i = 1; i < n; i++) {
          const a = 2 * i - 2, b = 2 * i, dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], d = Math.hypot(dx, dy) || 1e-6;
          if (d < rest) continue; // une corde se tend, elle ne pousse pas
          const wa = i === 1 ? 0 : 1, wb = i === n - 1 ? 1 / this.bob : 1, k = (d - rest) / d / (wa + wb);
          p[a] += dx * k * wa; p[a + 1] += dy * k * wa;
          p[b] -= dx * k * wb; p[b + 1] -= dy * k * wb;
        }
      }
    }
  }
  /** Point à `s` px du haut, le long de la corde. */
  at(s) {
    const { p, n } = this, u = Math.max(0, Math.min(n - 1.001, (s / this.span) * (n - 1))), i = Math.floor(u), f = u - i;
    return [p[2 * i] + (p[2 * i + 2] - p[2 * i]) * f, p[2 * i + 1] + (p[2 * i + 3] - p[2 * i + 1]) * f];
  }
  /** Trace la corde de `a` à `b` px du haut. */
  trace(g, a = 0, b = this.span) {
    g.beginPath();
    g.moveTo(...this.at(a));
    for (let s = a + 8; s < b; s += 8) g.lineTo(...this.at(s));
    g.lineTo(...this.at(b));
    g.stroke();
  }
}
/** Le plomb : un cône de laiton tourné, pointe en bas. */
export function plumb(g, [x, y], r, lean = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(lean);
  const m = g.createLinearGradient(-r, 0, r, 0);
  for (const [k, c] of [[0, '#3b2a14'], [0.22, '#a87f40'], [0.4, '#f6e2ae'], [0.55, '#b98a45'], [1, '#2a1c0c']]) m.addColorStop(k, c);
  g.fillStyle = m;
  g.beginPath();
  g.moveTo(-0.3 * r, 0); g.lineTo(0.3 * r, 0); g.lineTo(0.34 * r, 0.42 * r);
  g.bezierCurveTo(1.05 * r, 0.6 * r, 1.05 * r, 1.25 * r, 0.62 * r, 1.75 * r);
  g.lineTo(0, 3 * r); g.lineTo(-0.62 * r, 1.75 * r);
  g.bezierCurveTo(-1.05 * r, 1.25 * r, -1.05 * r, 0.6 * r, -0.34 * r, 0.42 * r);
  g.closePath();
  g.fill();
  g.restore();
}
/** Une perle : enfilée (`k` = 1, pleine) ou à venir (0, un anneau). */
export function bead(g, [x, y], r, k, color) {
  g.beginPath(); g.arc(x, y, r, 0, 7);
  g.fillStyle = '#0b0c0e'; g.fill();
  g.lineWidth = 1.2; g.strokeStyle = color; g.stroke();
  if (k <= 0) return;
  g.beginPath(); g.arc(x, y, r * Math.min(1, k), 0, 7);
  g.fillStyle = color; g.fill();
}
