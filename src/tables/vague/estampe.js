// Le trait du graveur : aplats francs, cernes au bleu de Prusse, rubans d'eau, écume en griffes. Tout le dessin de la table en sort.
export const PRUSSE = '#12305a', NUIT = '#0b1f42', BLEU = '#3c6f9e', CLAIR = '#9dbfc8', PAPIER = '#efe4c8', ECUME = '#f8f1dc', ENCRE = '#0c1a34', SABLE = '#d9c69a', ROUGE = '#b52a1c', BRUME = '#a39c88';
export const dice = (seed) => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const trace = (g, pts, close = true) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); };
const paint = (g, fill, ink = null, w = 0.001) => { if (fill) { g.fillStyle = fill; g.fill(); } if (ink) { g.strokeStyle = ink; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.stroke(); } };
/** Courbe lisse par des points de passage, échantillonnée en `n` pas. */
export function smooth(P, n = 60) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const f = (i / n) * (P.length - 1), k = Math.min(P.length - 2, Math.floor(f)), t = f - k, q = (j) => P[Math.max(0, Math.min(P.length - 1, k + j))];
    return [0, 1].map((c) => { const [a, b, d, e] = [q(-1)[c], q(0)[c], q(1)[c], q(2)[c]]; return b + 0.5 * t * (d - a + t * (2 * a - 5 * b + 4 * d - e + t * (3 * (b - d) + e - a))); });
  });
}
/** Une griffe d'écume : elle part de (x, y) vers l'angle `a` et se referme du côté `way`. */
export function claw(g, x, y, a, s, way, { fill = ECUME, ink = PRUSSE, w = s * 0.055 } = {}) {
  const L = [], R = []; let px = x, py = y;
  for (let i = 0; i <= 12; i++) { const u = i / 12, e = a + way * 3.1 * u ** 1.35, q = s * 0.23 * (1 - u) ** 0.75; L.push([px - q * Math.sin(e), py + q * Math.cos(e)]); R.push([px + q * Math.sin(e), py - q * Math.cos(e)]); px += (s / 10) * Math.cos(e); py += (s / 10) * Math.sin(e); }
  trace(g, [...L, ...R.reverse()], false); paint(g, fill, ink, w);
}
/** Le bord d'écume d'une crête : boursouflures, griffes, gouttes. `way` : côté où elle déferle. */
export function foam(g, line, s, way, rnd, { spray = 1, thick = 1, lean = 0 } = {}) {
  const at = (i) => { const p = line[i], q = line[Math.min(line.length - 1, i + 1)], o = line[Math.max(0, i - 1)]; return [p, Math.atan2(q[1] - o[1], q[0] - o[0])]; };
  let run = 0; const spots = [];
  for (let i = 1; i < line.length; i++) { run += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]); if (run > s * 0.42) { run = 0; spots.push(i); } }
  for (const i of spots) { const [p, a] = at(i), n = a + Math.PI / 2; for (let k = 0; k < 3 * spray; k++) if (rnd() > 0.35) { const d = s * (0.9 + 1.9 * rnd()), e = n + lean + (rnd() - 0.5) * 1.5; g.beginPath(); g.arc(p[0] + d * Math.cos(e), p[1] + d * Math.sin(e), s * (0.035 + 0.06 * rnd()), 0, 7); paint(g, ECUME, PRUSSE, s * 0.025); } }
  for (const [k, z] of [[0.62, 1.05], [0.15, 1]]) for (const i of spots) { const [p, a] = at(i), n = a + Math.PI / 2, q = s * z * (0.75 + 0.5 * rnd()); claw(g, p[0] + k * s * 0.55 * Math.cos(n), p[1] + k * s * 0.55 * Math.sin(n), n + lean + (rnd() - 0.5) * 0.7 - way * 0.5, q, way); }
  for (const i of spots) { const [p, a] = at(i), n = a + Math.PI / 2, r = s * thick * (0.26 + 0.12 * rnd()); g.beginPath(); g.arc(p[0] + s * 0.06 * Math.cos(n), p[1] + s * 0.06 * Math.sin(n), r, 0, 7); paint(g, ECUME, PRUSSE, s * 0.045); }
  // Le dedans de l'écume efface les cernes qui se croisent.
  trace(g, line, false); g.strokeStyle = ECUME; g.lineWidth = s * 0.42 * thick; g.lineJoin = g.lineCap = 'round'; g.stroke();
}
/** Corps d'une vague entre sa crête `A` et son creux `B` (mêmes longueurs) : rubans d'eau effilés. */
export function water(g, A, B, { base = PRUSSE, bands = [BLEU, CLAIR, NUIT], n = 9, ink = ENCRE, from = 0.02, to = 0.98 } = {}) {
  trace(g, [...A, ...[...B].reverse()]); paint(g, base, ink, 0.0012);
  const mix = (i, t) => [A[i][0] + (B[i][0] - A[i][0]) * t, A[i][1] + (B[i][1] - A[i][1]) * t], N = A.length - 1;
  for (let k = 0; k < n; k++) {
    const t = (k + 0.35) / n, h = 0.5 / n, i0 = Math.round(N * (from + 0.1 * ((k * 0.37) % 1))), i1 = Math.round(N * (to - 0.12 * ((k * 0.61) % 1))), up = [], dn = [];
    for (let i = i0; i <= i1; i++) { const u = (i - i0) / (i1 - i0), q = h * Math.sin(Math.PI * u) ** 0.6; up.push(mix(i, t - q * 0.5)); dn.push(mix(i, t + q * 0.5)); }
    trace(g, [...up, ...dn.reverse()]); paint(g, bands[k % bands.length], ink, 0.0005);
  }
}
/** Dégradé du tampon essuyé (bokashi), du bord `y0` vers `y1`. */
export function wash(g, x0, x1, y0, y1, rgb, a = 1) { const s = g.createLinearGradient(0, y0, 0, y1); s.addColorStop(0, `rgba(${rgb},${a})`); s.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = s; g.fillRect(x0, Math.min(y0, y1), x1 - x0, Math.abs(y1 - y0)); }
/** Le mont Fuji : flancs bleus, neige en langues. */
export function fuji(g, x, y, w, h) {
  const side = smooth([[x - w, y], [x - w * 0.5, y + h * 0.36], [x - w * 0.2, y + h * 0.78], [x - w * 0.07, y + h], [x + w * 0.07, y + h * 0.985], [x + w * 0.2, y + h * 0.78], [x + w * 0.5, y + h * 0.36], [x + w, y]], 60);
  trace(g, side); paint(g, PRUSSE, ENCRE, w * 0.012);
  g.save(); trace(g, side); g.clip();
  const drip = [[x - w, y + h * 1.2]]; for (let i = 0; i <= 14; i++) { const u = -0.55 + (1.1 * i) / 14; drip.push([x + u * w, y + h * (i % 2 ? 0.36 + 0.14 * ((i * 0.37) % 1) : 0.62 + 0.06 * ((i * 0.53) % 1))]); } drip.push([x + w, y + h * 1.2]);
  trace(g, drip); paint(g, ECUME, null);
  g.restore(); trace(g, side, false); paint(g, null, ENCRE, w * 0.014);
}
/** Écailles de vagues (seigaiha) dans le cadre courant. */
export function scales(g, x0, y0, x1, y1, r, [a, b], ink = PRUSSE) {
  for (let j = Math.ceil((y1 - y0) / (r * 0.5)) + 1; j >= -2; j--) for (let i = -1; i <= (x1 - x0) / (2 * r) + 1; i++) { const x = x0 + (i + (j % 2 ? 0.5 : 0)) * 2 * r, y = y0 + j * r * 0.5; for (const [k, c] of [[1, a], [0.72, b], [0.44, a], [0.18, b]]) { g.beginPath(); g.arc(x, y, r * k, 0, Math.PI); paint(g, c, ink, r * 0.05); } }
}
/** Texte vertical, en colonne. */
export function column(g, s, x, y, h, color) { [...s].forEach((c, i) => { g.save(); g.translate(x, y - i * h * 1.12); g.scale(h / 100, -h / 100); g.font = '600 100px "Hiragino Mincho ProN", "Yu Mincho", "Songti SC", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(c, 0, 0); g.restore(); }); }
/** Barque peinte : coque effilée, rameurs couchés sur leurs rames. */
export function skiff(g, x, y, s, a) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
  trace(g, smooth([[-1, 0.3], [-0.6, 0.02], [0, -0.1], [0.6, 0], [1.08, 0.36], [0.62, 0.2], [0, 0.1], [-0.6, 0.18]], 40)); paint(g, '#d8b36a', ENCRE, 0.03);
  trace(g, smooth([[-0.92, 0.2], [-0.5, 0], [0, -0.06], [0.6, 0.05], [0.96, 0.26]], 30), false); paint(g, null, '#8a5a2a', 0.045);
  for (let i = 0; i < 7; i++) { const u = -0.55 + i * 0.17; g.beginPath(); g.arc(u, 0.19 + 0.03 * (i % 2), 0.075, 0, 7); paint(g, '#e9c9a0', ENCRE, 0.02); g.beginPath(); g.arc(u - 0.05, 0.12, 0.09, 0, 7); paint(g, BLEU, ENCRE, 0.02); }
  g.restore();
}
