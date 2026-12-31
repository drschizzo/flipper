// La touche : des milliers de coups de brosse courbes, chargés de pâte, couchés le long d'un courant. Tout le tableau sort d'ici.
const TAU = Math.PI * 2;
export const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const css = (c, a = 1) => `rgba(${c.map((v) => Math.max(0, Math.min(255, v)) | 0).join()},${a})`;
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const step = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const NIGHT = ['#0b1746', '#142a78', '#1d3f9c', '#2a5cb8', '#3f7fcb', '#79acd8', '#b9d3d6', '#17306a'].map(hex);
export const SUN = ['#fff3b0', '#ffd83e', '#f7b51c', '#e08a12', '#f6e58a'].map(hex);

/** Un coup de brosse : la pâte, ses poils, l'arête qui prend la lumière et celle qui porte ombre. */
export function touch(g, pts, w, c, rnd) {
  const line = (d) => { g.beginPath(); pts.forEach((p, i) => { const [a, b] = [pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, i + 1)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = p[0] - ((b[1] - a[1]) / l) * d, y = p[1] + ((b[0] - a[0]) / l) * d; i ? g.lineTo(x, y) : g.moveTo(x, y); }); };
  g.lineJoin = g.lineCap = 'round';
  // La lumière vient d'en haut à gauche : l'arête claire est du côté du fond.
  const up = pts.at(-1)[0] >= pts[0][0] ? 1 : -1;
  line(-0.42 * w * up); g.strokeStyle = css(c.map((v) => v * 0.42), 0.55); g.lineWidth = w * 0.7; g.stroke();
  line(0); g.strokeStyle = css(c); g.lineWidth = w; g.stroke();
  for (let i = 0; i < 2; i++) { line((rnd() - 0.5) * 0.7 * w); g.strokeStyle = css(rnd() > 0.5 ? mix(c, [255, 250, 225], 0.3) : c.map((v) => v * 0.72), 0.5); g.lineWidth = w * 0.16; g.stroke(); }
  line(0.36 * w * up); g.strokeStyle = css(mix(c, [255, 252, 235], 0.45), 0.6); g.lineWidth = w * 0.17; g.stroke();
}
/** Couvre [x0, y0, x1, y1] de `n` touches ; `at(x, y)` rend { c: couleur, a: angle, k?: taille } ou null (rien à peindre là). */
export function cover(g, [x0, y0, x1, y1], n, { len = 0.02, w = 0.003, at, rnd, shake = 16 }) {
  for (let i = 0; i < n; i++) {
    let x = x0 + (x1 - x0) * rnd(), y = y0 + (y1 - y0) * rnd();
    const q = at(x, y);
    if (!q) continue;
    const k = (q.k ?? 1) * (0.7 + 0.6 * rnd()), d = (len * k) / 5, pts = [[x, y]];
    for (let j = 0; j < 5; j++) { const a = at(x, y)?.a ?? q.a; x += d * Math.cos(a); y += d * Math.sin(a); pts.push([x, y]); }
    const s = (rnd() - 0.5) * 2 * shake;
    touch(g, pts, w * (q.k ?? 1) * (0.75 + 0.5 * rnd()), q.c.map((v) => v + s + (rnd() - 0.5) * 8), rnd);
  }
}

/**
 * Le ciel : un courant d'ensemble, des tourbillons { x, y, r, way?, warm? } et des astres { x, y, r } qui le détournent.
 * La couleur suit le courant : elle fait des rubans, pas du bruit.
 */
export function heaven({ swirls = [], stars = [], slope = 0, scale = 1 }) {
  return (x, y) => {
    const X = x / scale, Y = y / scale;
    let vx = 1, vy = 0.32 * Math.cos(X * 13 + 1.2 * Math.sin(Y * 7)) + 0.18 * Math.sin(X * 27 + Y * 9) + slope;
    let band = Math.sin(Y * 62 - 1.55 * Math.sin(X * 13 + 1.2 * Math.sin(Y * 7)) + 0.8 * Math.sin(X * 5 + 2)), c = null, glow = 0;
    const tone = 0.5 + 0.5 * band + 0.28 * Math.sin(X * 9 + Y * 17);
    c = tone < 0.18 ? NIGHT[0] : tone < 0.42 ? NIGHT[1] : tone < 0.66 ? NIGHT[2] : tone < 0.88 ? NIGHT[3] : tone < 1.08 ? NIGHT[4] : NIGHT[5];
    for (const s of swirls) {
      const dx = x - s.x, dy = y - s.y, r = Math.hypot(dx, dy) / s.r;
      if (r > 1.7) continue;
      const k = 1 - step(0.85, 1.7, r), way = s.way ?? 1, a = Math.atan2(dy, dx) + (way * Math.PI) / 2 + way * 0.3, m = 8 * k;
      vx = vx * (1 - k) + m * Math.cos(a); vy = vy * (1 - k) + m * Math.sin(a);
      if (k < 0.12) continue;
      const u = Math.sin(way * Math.atan2(dy, dx) * 2 + 10.5 * Math.log(r + 0.12) * 1.0), v = 0.5 + 0.5 * u;
      const own = s.warm && r < 0.3 ? SUN[r < 0.14 ? 0 : 1 + ((v * 2) | 0)] : v < 0.25 ? NIGHT[1] : v < 0.5 ? NIGHT[3] : v < 0.72 ? NIGHT[4] : v < 0.9 ? NIGHT[5] : s.warm ? SUN[4] : NIGHT[6];
      c = mix(c, own, Math.min(1, k * 1.25));
    }
    for (const s of stars) {
      const dx = x - s.x, dy = y - s.y, r = Math.hypot(dx, dy) / s.r;
      if (r > 1.35) continue;
      const k = 1 - step(0.8, 1.35, r), a = Math.atan2(dy, dx) + Math.PI / 2, m = 14 * k;
      vx = vx * (1 - k) + m * Math.cos(a); vy = vy * (1 - k) + m * Math.sin(a);
      const own = r < 0.24 ? SUN[0] : r < 0.42 ? SUN[1] : r < 0.55 ? SUN[2] : r < 0.7 ? SUN[4] : r < 0.86 ? [176, 206, 160] : [104, 160, 196];
      c = mix(c, own, Math.min(1, k * 1.2)); glow = Math.max(glow, k);
    }
    return { c, a: Math.atan2(vy, vx), k: glow > 0.5 ? 0.62 : 1 };
  };
}
/** Tirage reproductible. */
export const dice = (seed) => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
/** Tourbillon peint sur un disque : toile ronde de rayon 1, y vers le haut. */
export function disc(size, { warm = true, seed = 5, n = 1500, w = 0.05, len = 0.34 } = {}) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'), rnd = dice(seed);
  g.setTransform(size / 2, 0, 0, -size / 2, size / 2, size / 2);
  g.fillStyle = '#142a78'; g.fillRect(-1, -1, 2, 2);
  cover(g, [-1, -1, 1, 1], n, { len, w, rnd, at: heaven({ swirls: [{ x: 0, y: 0, r: 1.25, warm }] }) });
  return c;
}
/** Tournesol vu de face : pétales de pâte, cœur en spirale de graines. */
export function flower(g, x, y, r0, r1, rnd, { n = 24, heart = true } = {}) {
  for (let ring = 0; ring < 3; ring++) for (let i = 0; i < n; i++) {
    const a = ((i + ring * 0.37) / n) * TAU + 0.07 * (rnd() - 0.5), l = r1 - (r1 - r0) * 0.16 * ring, b = 0.16 * (rnd() - 0.5), W = (TAU * r0) / n;
    const c = mix(SUN[(rnd() * 4 + 0.6) | 0] ?? SUN[1], [214, 110, 14], ring === 0 ? 0.35 : 0.08);
    for (const s of [-1, 1, 0]) touch(g, [0, 0.3, 0.6, 0.85, 1].map((t) => { const q = r0 * 0.92 + (l - r0 * 0.92) * t, e = a + b * t + (s * 0.42 * W * Math.sin(Math.PI * Math.min(1, 0.22 + 0.78 * t))) / q; return [x + q * Math.cos(e), y + q * Math.sin(e)]; }), W * 0.62, c, rnd);
  }
  if (!heart) return;
  g.beginPath(); g.arc(x, y, r0, 0, TAU); g.fillStyle = '#4a240c'; g.fill();
  for (let i = 330; i > 0; i--) {
    const q = r0 * 0.97 * Math.sqrt(i / 330), a = i * 2.39996, k = q / r0, c = k > 0.72 ? [196, 104, 20] : k > 0.42 ? [122, 58, 18] : [150, 150, 48];
    const s = 0.043 * r0 * (0.75 + 0.5 * k), px = x + q * Math.cos(a), py = y + q * Math.sin(a);
    touch(g, [[px - s * Math.sin(a), py + s * Math.cos(a)], [px + s * Math.sin(a), py - s * Math.cos(a)]], s * 1.5, c.map((v) => v + 40 * (rnd() - 0.5)), rnd);
  }
}
/** Une maison de travers : pignon, toit, fenêtre allumée. */
export function house(g, x, y, w, h, [wall, roof], rnd, lit = 1) {
  const fill = (pts, c) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fillStyle = css(c); g.fill(); g.strokeStyle = '#081030'; g.lineWidth = 0.0013; g.lineJoin = 'round'; g.stroke(); };
  fill([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], wall);
  for (let i = 0; i < 9; i++) { const v = y + h * ((i + 0.5) / 9); touch(g, [[x + w * 0.08, v], [x + w * 0.5, v + 0.0006], [x + w * 0.92, v]], h / 9, wall.map((q) => q + 34 * (rnd() - 0.5)), rnd); }
  fill([[x - w * 0.1, y + h], [x + w * 1.1, y + h], [x + w * 0.86, y + h * 1.55], [x + w * 0.16, y + h * 1.6]], roof);
  for (let i = 0; i < 7; i++) { const u = x + w * (0.05 + (i * 0.9) / 6); touch(g, [[u, y + h * 1.04], [u + (x + w / 2 - u) * 0.28, y + h * 1.5]], w / 8, roof.map((q) => q + 38 * (rnd() - 0.5)), rnd); }
  for (let i = 0; i < lit; i++) { const u = x + (w * (i + 1)) / (lit + 1), s = w * 0.13; fill([[u - s, y + h * 0.3], [u + s, y + h * 0.3], [u + s, y + h * 0.75], [u - s, y + h * 0.75]], [255, 214, 70]); }
}
