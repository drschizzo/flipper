// Crayon des illustrations : tout est tracé ici, en mètres sur la table (y vers le fond). Aucune image tierce.
import { AXIS, H, LANE, W, X, mirror } from '../kit/cabinet.js';
import { CARDS } from './parts.js';

export class Draw {
  constructor({ height = 4096, ink = '#101820', cream = '#ecd9ab', line = '#c98f3c', lane = '#0e3541', font = 'Georgia, serif', seed = 3 } = {}) {
    const c = (this.canvas = document.createElement('canvas'));
    c.height = height;
    c.width = Math.round((height * W) / H);
    this.g = c.getContext('2d');
    const S = height / H;
    this.g.setTransform(S, 0, 0, -S, 0, height);
    Object.assign(this, { ink, cream, line, lane_: lane, font, seed });
  }
  rnd() { return (this.seed = (this.seed * 16807) % 2147483647) / 2147483647; }
  path(pts, close) { const { g } = this; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); return this; }
  curve(pts, close) {
    // Courbe lisse passant par les points.
    const { g } = this, n = pts.length, at = (i) => (close ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
    g.beginPath(); g.moveTo(...pts[0]);
    for (let i = 0; i < (close ? n : n - 1); i++) { const [p, a, b, q] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; g.bezierCurveTo(a[0] + (b[0] - p[0]) / 6, a[1] + (b[1] - p[1]) / 6, b[0] - (q[0] - a[0]) / 6, b[1] - (q[1] - a[1]) / 6, b[0], b[1]); }
    if (close) g.closePath();
    return this;
  }
  stroke(color, w) { const { g } = this; g.strokeStyle = color; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.stroke(); return this; }
  fill(color) { this.g.fillStyle = color; this.g.fill(); return this; }
  disc(x, y, r) { this.g.beginPath(); this.g.arc(x, y, r, 0, 7); return this; }
  oval(x, y, rx, ry, turn = 0) { this.g.beginPath(); this.g.ellipse(x, y, rx, ry, turn, 0, 7); return this; }
  rings(x, y, list) { for (const [r, k] of list) this.disc(x, y, r).fill(k); return this; }
  /** Dégradé vertical sur tout le plateau : [[t, couleur]…], du joueur vers le fond. */
  sky(stops) { const s = this.g.createLinearGradient(0, 0, 0, H); for (const [t, k] of stops) s.addColorStop(t, k); this.g.fillStyle = s; this.g.fillRect(0, 0, W, H); return this; }
  glow(x, y, r, color, soft = 'rgba(0,0,0,0)') { const s = this.g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, color); s.addColorStop(1, soft); this.g.fillStyle = s; this.g.fillRect(x - r, y - r, 2 * r, 2 * r); return this; }
  rays(x, y, n, r, colors, twist = 0) { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + twist, b = a + Math.PI / n; this.path([[x, y], [x + r * Math.cos(a), y + r * Math.sin(a)], [x + r * Math.cos(b), y + r * Math.sin(b)]], true).fill(colors[i % colors.length]); } return this; }
  star(x, y, r, n = 5, turn = Math.PI / 2, k = 0.42) { return this.path(Array.from({ length: 2 * n }, (_, i) => { const a = turn + (i * Math.PI) / n, q = i % 2 ? r * k : r; return [x + q * Math.cos(a), y + q * Math.sin(a)]; }), true); }
  /** Couloir : bande d'encre bordée. */
  lane(pts, w = 0.026, color = this.lane_) { this.path(pts).stroke(this.ink, w + 0.004); this.path(pts).stroke(this.line, w + 0.0022); this.path(pts).stroke(color, w); return this; }
  chevrons(x, y0, y1, n, color, w = 0.009) { for (let i = 0; i < n; i++) { const y = y0 + ((y1 - y0) * i) / Math.max(1, n - 1); this.path([[x - w, y], [x, y + w * 1.35], [x + w, y]]).stroke(color, 0.0028); } return this; }
  text(s, x, y, h, color = this.cream, { font = this.font, spacing = 0, bend = 0, turn = 0, edge = 16, ink = this.ink, weight = 'bold' } = {}) {
    const { g } = this;
    g.save(); g.translate(x, y); g.rotate(turn); g.scale(1, -1); g.font = `${weight} 100px ${font}`; g.textBaseline = 'middle'; g.textAlign = 'center';
    const k = h / 72, widths = [...s].map((q) => g.measureText(q).width * k + spacing), total = widths.reduce((a, b) => a + b, 0);
    let at = -total / 2;
    [...s].forEach((q, i) => { const u = at + widths[i] / 2; g.save(); g.translate(u, bend * u * u); g.rotate(2 * bend * u); g.scale(k, k); g.lineJoin = 'round'; if (edge) { g.lineWidth = edge; g.strokeStyle = ink; g.strokeText(q, 0, 4); } g.fillStyle = color; g.fillText(q, 0, 4); g.restore(); at += widths[i]; });
    g.restore();
    return this;
  }
  /** Banderole cintrée et son titre. */
  banner(s, y, half, h, bend, { fill = '#b93a26', edge = '#e8b765', size = h, spacing = 0.0014, x = AXIS } = {}) {
    const top = [], bot = [];
    for (let i = 0; i <= 40; i++) { const u = -half + (2 * half * i) / 40; top.push([x + u, y + h - bend * u * u]); bot.push([x + u, y - h - bend * u * u]); }
    this.path([...top, ...[...bot].reverse()], true).fill(fill).stroke(this.ink, 0.002);
    this.path(top.map(([a, q]) => [a, q - 0.0028])).stroke(edge, 0.0009);
    this.path(bot.map(([a, q]) => [a, q + 0.0028])).stroke(edge, 0.0009);
    return this.text(s, x, y, size, this.cream, { spacing, bend });
  }
  /** Couloirs du bas, communs à toutes les tables. */
  bottom() {
    for (const m of [(x) => x, mirror]) {
      this.lane([[m(0.027), 0.4], [m(0.027), 0.12]], 0.025);
      this.lane([[m(X(-0.2125)), 0.35], [m(X(-0.2125)), 0.26]]);
      this.lane([[m(X(-0.168)), 0.35], [m(X(-0.168)), 0.25]]);
    }
    this.g.fillStyle = '#3b2114';
    this.g.fillRect(LANE.wall - 0.002, 0, 0.06, LANE.top);
    return this;
  }
  /** Cocarde sous une bouée. */
  bumper([x, y], R = 0.0235, field = this.lane_) {
    this.rings(x, y, [[R + 0.0125, this.ink], [R + 0.0112, this.line], [R + 0.009, field]]);
    for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.2832, q = (r) => [x + r * Math.cos(a), y + r * Math.sin(a)]; this.path([q(R + 0.0045), q(R + 0.0084)]).stroke(this.cream, 0.0016); }
    return this;
  }
  hole(x, y, r, field = this.lane_) { return this.rings(x, y, [[r + 0.0085, this.ink], [r + 0.0072, this.line], [r + 0.0058, field]]); }
  slot(a, b, w = 0.0062) { this.path([a, b]).stroke(this.ink, w); return this.path([a, b]).stroke('#000', w * 0.58); }
  /** Cerclage des voyants, et légendes { nom: [texte, dx, dy, taille] }. */
  inserts(list, labels = {}) {
    const { g } = this;
    for (const q of list) {
      const l = labels[q.name];
      if (l) { const [s, dx = 0, dy = q.arrow === undefined ? 0.0115 : -0.0185, h = q.arrow === undefined ? 0.0034 : 0.0042] = l; this.text(s, q.x + dx, q.y + dy, h, this.cream, { spacing: 0.0003 }); }
    }
    for (const q of list) {
      if (q.arrow !== undefined) {
        g.save(); g.translate(q.x, q.y); g.rotate(q.arrow);
        this.path([[0, q.r * 1.62], [q.r * 1.12, -q.r * 0.98], [-q.r * 1.12, -q.r * 0.98]], true).fill(this.ink).stroke(this.ink, 0.004).stroke(this.cream, 0.0016);
        g.restore();
      } else this.disc(q.x, q.y, q.r + 0.0026).fill(this.cream).stroke(this.ink, 0.0012).disc(q.x, q.y, q.r + 0.0008).fill(this.ink);
    }
    return this;
  }
  /** Grain du papier et usure. */
  grain(n = 26000) { const { g } = this; for (let i = 0; i < n; i++) { g.fillStyle = this.rnd() > 0.5 ? 'rgba(255,240,210,.045)' : 'rgba(0,0,0,.07)'; g.fillRect(this.rnd() * W, this.rnd() * H, 0.0005 + this.rnd() * 0.0012, 0.0003); } return this; }
}

/** Plaques imprimées (contre-pentes, coins) : une seule image à la taille du plateau. `motif` : (dessin) → dessin par-dessus les rayons. */
export function plasticsArt({ colors = ['#c23a24', '#f0ddb0'], ink = '#141414', edge = '#e8b765', n = 26, motif } = {}) {
  const d = new Draw({ height: 2048, ink });
  d.g.fillStyle = colors[0]; d.g.fillRect(0, 0, W, H);
  for (const m of [(x) => x, mirror]) {
    d.g.save();
    d.path([[m(-0.05), 0], [AXIS, 0], [AXIS, H], [m(-0.05), H]], true); d.g.clip();
    d.rays(m(X(-0.125)), 0.262, n, 0.9, colors);
    for (const r of [0.03, 0.021]) d.disc(m(X(-0.125)), 0.262, r).fill(r > 0.025 ? ink : edge);
    d.star(m(X(-0.125)), 0.262, 0.017, 5).fill(colors[0]).stroke(ink, 0.001);
    d.g.restore();
  }
  motif?.(d);
  return d.canvas;
}

/** Tablier gravé. */
export function apronArt({ title, sub, font = 'Georgia, serif', motif = 'spirale' }) {
  const c = document.createElement('canvas');
  c.width = 2048; c.height = 594;
  const g = c.getContext('2d');
  g.fillStyle = '#7f7f7f'; g.fillRect(0, 0, 2048, 594);
  g.strokeStyle = g.fillStyle = '#1c1c1c'; g.lineWidth = 5;
  g.textAlign = 'center';
  let size = 74;
  do g.font = `bold ${size--}px ${font}`; while (g.measureText(title.toUpperCase()).width > 730);
  g.fillText(title.toUpperCase(), 1024, 352);
  size = 34;
  do g.font = `${size--}px ${font}`; while (g.measureText(sub.toUpperCase()).width > 730);
  g.fillText(sub.toUpperCase(), 1024, 408);
  g.strokeRect(1024 - 400, 282, 800, 156);
  for (const s of [1, -1]) {
    const x0 = 1024 + s * 818, y0 = 179; // entre la carte de règles et le bord en pente : plus près du centre, la tôle le coupe
    if (motif === 'spirale') { g.beginPath(); for (let i = 0; i < 220; i++) { const a = i * 0.075, r = 70 * Math.exp(-0.1 * a); g[i ? 'lineTo' : 'moveTo'](x0 + s * r * Math.cos(a), y0 + r * Math.sin(a)); } g.stroke(); }
    if (motif === 'etoile') for (const r of [66, 40]) { g.beginPath(); for (let i = 0; i <= 16; i++) { const a = (i * Math.PI) / 8 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; g[i ? 'lineTo' : 'moveTo'](x0 + q * Math.cos(a), y0 + q * Math.sin(a)); } g.stroke(); }
    if (motif === 'rouage') { g.beginPath(); for (let i = 0; i <= 96; i++) { const a = (i * Math.PI) / 48, q = i % 8 < 4 ? 66 : 54; g[i ? 'lineTo' : 'moveTo'](x0 + q * Math.cos(a), y0 + q * Math.sin(a)); } g.stroke(); for (const r of [38, 12]) { g.beginPath(); g.arc(x0, y0, r, 0, 7); g.stroke(); } }
    if (motif === 'orbite') { for (const t of [0.4, -0.4, 1.57]) { g.beginPath(); g.ellipse(x0, y0, 70, 24, t, 0, 7); g.stroke(); } g.beginPath(); g.arc(x0, y0, 12, 0, 7); g.fill(); }
    if (motif === 'greque') { g.lineWidth = 9; for (let i = -2; i <= 2; i++) { const u = x0 + i * 52; g.beginPath(); g.moveTo(u - 24, y0 + 30); g.lineTo(u - 24, y0 - 28); g.lineTo(u + 20, y0 - 28); g.lineTo(u + 20, y0 + 12); g.lineTo(u - 4, y0 + 12); g.lineTo(u - 4, y0 - 8); g.stroke(); } g.lineWidth = 5; }
  }
  return c;
}

/** Cartes de règles posées sur le tablier : { titre, lignes } à gauche et à droite. */
export function cardsArt(cards, { font = 'Georgia, serif', paper = '#eadfbe', ink = '#2a1c10', accent = '#9c2b1c' } = {}) {
  const c = document.createElement('canvas');
  c.width = 4096; c.height = Math.round((4096 * 0.1) / 0.56);
  const g = c.getContext('2d'), k = 4096 / 0.56;
  CARDS.forEach(([x0, y0, x1, y1], i) => {
    const [x, y, w, h] = [x0 * k, c.height - (y1 + 0.05) * k, (x1 - x0) * k, (y1 - y0) * k];
    g.fillStyle = paper; g.fillRect(x - 8, y - 8, w + 16, h + 16);
    g.strokeStyle = accent; g.lineWidth = 5; g.strokeRect(x + 16, y + 16, w - 32, h - 32); g.lineWidth = 2; g.strokeRect(x + 26, y + 26, w - 52, h - 52);
    const [head, ...lines] = cards[i];
    g.textAlign = 'center'; g.fillStyle = accent; g.font = `bold 50px ${font}`; g.fillText(head, x + w / 2, y + 82, w - 80);
    g.fillStyle = ink; g.font = `36px ${font}`;
    lines.forEach((l, j) => g.fillText(l, x + w / 2, y + 140 + j * 50, w - 80));
  });
  return c;
}
void W;
