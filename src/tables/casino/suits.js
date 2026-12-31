// Enseignes, cartes et roulette au trait : un pinceau pour toile à l'endroit (y vers le bas), partagé par les cartes du sabot,
// les proies, la dame de pique et le fond.
export const SUITS = ['pique', 'coeur', 'trefle', 'carreau'];
export const inkOf = (s) => (s === 'coeur' || s === 'carreau' ? '#b3141c' : '#15130f');
/** Enseigne centrée en (x, y), de rayon r ; `up` = -1 pour une toile dont y monte. */
export function suit(g, kind, x, y, r, up = 1) {
  const p = (a, b) => [x + a * r, y + b * r * up];
  g.beginPath();
  if (kind === 'carreau') { g.moveTo(...p(0, -1)); g.quadraticCurveTo(...p(0.3, -0.4), ...p(0.74, 0)); g.quadraticCurveTo(...p(0.3, 0.4), ...p(0, 1)); g.quadraticCurveTo(...p(-0.3, 0.4), ...p(-0.74, 0)); g.quadraticCurveTo(...p(-0.3, -0.4), ...p(0, -1)); }
  if (kind === 'coeur') { g.moveTo(...p(0, 0.95)); g.bezierCurveTo(...p(-0.3, 0.45), ...p(-0.95, 0.15), ...p(-0.95, -0.38)); g.bezierCurveTo(...p(-0.95, -0.98), ...p(-0.15, -1.02), ...p(0, -0.42)); g.bezierCurveTo(...p(0.15, -1.02), ...p(0.95, -0.98), ...p(0.95, -0.38)); g.bezierCurveTo(...p(0.95, 0.15), ...p(0.3, 0.45), ...p(0, 0.95)); }
  if (kind === 'pique') { g.moveTo(...p(0, -1)); g.bezierCurveTo(...p(0.25, -0.5), ...p(0.95, -0.2), ...p(0.95, 0.3)); g.bezierCurveTo(...p(0.95, 0.82), ...p(0.3, 0.86), ...p(0.1, 0.42)); g.quadraticCurveTo(...p(0.14, 0.82), ...p(0.42, 1)); g.lineTo(...p(-0.42, 1)); g.quadraticCurveTo(...p(-0.14, 0.82), ...p(-0.1, 0.42)); g.bezierCurveTo(...p(-0.3, 0.86), ...p(-0.95, 0.82), ...p(-0.95, 0.3)); g.bezierCurveTo(...p(-0.95, -0.2), ...p(-0.25, -0.5), ...p(0, -1)); }
  if (kind === 'trefle') { for (const [a, b] of [[0, -0.52], [-0.5, 0.2], [0.5, 0.2]]) { const [q, w] = p(a, b); g.moveTo(q + 0.44 * r, w); g.arc(q, w, 0.44 * r, 0, 7); } g.moveTo(...p(-0.12, -0.2)); g.lineTo(...p(0.12, -0.2)); g.quadraticCurveTo(...p(0.1, 0.75), ...p(0.42, 1)); g.lineTo(...p(-0.42, 1)); g.quadraticCurveTo(...p(-0.1, 0.75), ...p(-0.12, -0.2)); }
  g.closePath();
  g.fill();
}
const NAMES = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'V', 'D', 'R'];
/** Dessine une carte à jouer dans un rectangle : `v` de 1 à 13, `s` de 0 à 3. */
export function drawCard(g, x, y, w, h, v, s) {
  const kind = SUITS[s], ink = inkOf(kind), r = w * 0.07;
  g.save(); g.translate(x, y);
  g.fillStyle = '#f7f0df'; g.beginPath(); g.roundRect(0, 0, w, h, r); g.fill();
  g.strokeStyle = 'rgba(60,40,20,.55)'; g.lineWidth = w * 0.012; g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const t of [0, 1]) { g.save(); if (t) { g.translate(w, h); g.rotate(Math.PI); } g.fillStyle = ink; g.font = `bold ${w * 0.27}px Didot, "Bodoni 72", Georgia, serif`; g.fillText(NAMES[v], w * 0.155, h * 0.11, w * 0.24); suit(g, kind, w * 0.155, h * 0.245, w * 0.082); g.restore(); }
  if (v === 1) { g.fillStyle = ink; suit(g, kind, w / 2, h / 2, w * 0.27); } else if (v > 10) figure(g, w, h, v, kind, ink);
  else {
    const col = { 2: [[0.5, 0.2], [0.5, 0.8]], 3: [[0.5, 0.2], [0.5, 0.5], [0.5, 0.8]] }[v] ?? [0.35, 0.65].flatMap((a) => (v < 6 ? [0.2, 0.8] : v < 9 ? [0.2, 0.5, 0.8] : [0.18, 0.39, 0.61, 0.82]).map((b) => [a, b])).concat({ 5: [[0.5, 0.5]], 7: [[0.5, 0.35]], 8: [[0.5, 0.35], [0.5, 0.65]], 9: [[0.5, 0.5]], 10: [[0.5, 0.285], [0.5, 0.715]] }[v] ?? []);
    for (const [a, b] of col) { g.fillStyle = ink; suit(g, kind, w * a, h * b, w * 0.095, b > 0.5 ? -1 : 1); }
  }
  g.restore();
}
/** Valet, dame ou roi : un buste tête-bêche, au patron des cartiers de Paris. */
function figure(g, w, h, v, kind, ink) {
  const red = '#b3141c', blue = '#1f3d6b', gold = '#d9a53a', x0 = w * 0.25, y0 = h * 0.13, W = w * 0.5, H = h * 0.74;
  g.save(); g.beginPath(); g.rect(x0, y0, W, H); g.fillStyle = '#fbf6e8'; g.fill(); g.clip();
  for (const t of [0, 1]) {
    g.save(); g.translate(w / 2, h / 2); if (t) g.rotate(Math.PI);
    const u = W / 2;
    g.fillStyle = v === 12 ? red : blue; g.beginPath(); g.moveTo(-u, 0); g.lineTo(-u, -u * 0.5); g.quadraticCurveTo(-u * 0.6, -u * 0.98, 0, -u * 0.95); g.quadraticCurveTo(u * 0.6, -u * 0.98, u, -u * 0.5); g.lineTo(u, 0); g.fill();
    g.fillStyle = gold; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * u * 0.3, 0); g.lineTo(i * u * 0.3 + u * 0.1, -u * 0.42); g.lineTo(i * u * 0.3 + u * 0.2, 0); g.fill(); }
    g.fillStyle = v === 12 ? blue : red; g.beginPath(); g.moveTo(-u * 0.32, 0); g.lineTo(-u * 0.24, -u * 0.95); g.lineTo(u * 0.24, -u * 0.95); g.lineTo(u * 0.32, 0); g.fill();
    g.fillStyle = '#3c2414'; g.beginPath(); g.ellipse(0, -u * 1.3, u * 0.43, u * 0.5, 0, 0, 7); g.fill();
    g.fillStyle = '#f3dcc0'; g.beginPath(); g.ellipse(0, -u * 1.26, u * 0.29, u * 0.37, 0, 0, 7); g.fill();
    g.strokeStyle = '#2a1a10'; g.lineWidth = u * 0.045; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * u * 0.12, -u * 1.3, u * 0.055, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(0, -u * 1.24); g.lineTo(u * 0.03, -u * 1.15); g.moveTo(-u * 0.08, -u * 1.05); g.lineTo(u * 0.08, -u * 1.05); g.stroke();
    g.fillStyle = gold; g.beginPath(); if (v === 11) { g.ellipse(0, -u * 1.62, u * 0.46, u * 0.14, 0, 0, 7); } else { g.moveTo(-u * 0.4, -u * 1.55); for (let i = 0; i <= 4; i++) { g.lineTo(-u * 0.4 + i * u * 0.2, -u * (v === 13 ? 2 : 1.88)); g.lineTo(-u * 0.3 + i * u * 0.2, -u * 1.7); } g.lineTo(u * 0.4, -u * 1.55); } g.fill();
    if (v === 13) { g.fillStyle = '#3c2414'; g.beginPath(); g.moveTo(-u * 0.27, -u * 1.12); g.quadraticCurveTo(0, -u * 0.62, u * 0.27, -u * 1.12); g.quadraticCurveTo(0, -u * 0.98, -u * 0.27, -u * 1.12); g.fill(); }
    g.fillStyle = ink; suit(g, kind, -u * 0.7, -u * 1.55, u * 0.22);
    g.restore();
  }
  g.restore();
  g.strokeStyle = ink; g.lineWidth = w * 0.01; g.strokeRect(x0, y0, W, H);
}
/** Dos de carte : losanges et filet. */
export function drawBack(g, x, y, w, h, ink = '#7d1420') {
  g.save(); g.translate(x, y); g.fillStyle = '#f7f0df'; g.beginPath(); g.roundRect(0, 0, w, h, w * 0.07); g.fill();
  g.beginPath(); g.roundRect(w * 0.06, w * 0.06, w * 0.88, h - w * 0.12, w * 0.04); g.fillStyle = ink; g.fill(); g.clip();
  g.strokeStyle = 'rgba(247,226,180,.85)'; g.lineWidth = w * 0.012; g.beginPath(); for (let i = -12; i < 24; i++) { g.moveTo(i * w * 0.1, 0); g.lineTo(i * w * 0.1 + h * 0.62, h); g.moveTo(i * w * 0.1 + h * 0.62, 0); g.lineTo(i * w * 0.1, h); } g.stroke();
  g.fillStyle = ink; g.beginPath(); g.ellipse(w / 2, h / 2, w * 0.27, w * 0.27, 0, 0, 7); g.fill(); g.strokeStyle = '#f0d9a0'; g.lineWidth = w * 0.02; g.stroke(); g.fillStyle = '#f0d9a0'; suit(g, 'pique', w / 2, h / 2, w * 0.15);
  g.restore();
}
export const canvas = (w, h, paint) => { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); return c; };
