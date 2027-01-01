// Le rail : une cage de quatre fils soudés sur des anneaux, où roule une bille d'acier, un lance-bille au bout, et des voyants. C'est lui
// qui porte le salon, et toute l'interface de jeu. Il vibre là où la bille cogne. La cage est dessinée en volume, la bille entre les fils du
// fond et ceux de devant ; les autres pièces sont des photos (`objets.js`).

export const BALL = 12.6, LANCE = 112; // (mm) rayon de la bille ; place que prend le lance-bille sous elle
const STEP = 1 / 480, DOT = 4, G = 3000, TAU = 2 * Math.PI; // (s) ; points par millimètre dans les photos ; (px/s²)
const CAGE = 15.4, WIRE = 2.5, RING = 46, TILT = 0.3; // (mm) rayon de la cage, grosseur d'un fil, d'un anneau à l'autre ; de combien on les voit de dessus

export class Rail {
  /** `mm` : ce que vaut un millimètre (px) ; `n` nœuds, tenus aux deux bouts ; `u` : leur écart (px). */
  constructor(mm = 0.8, n = 40) { Object.assign(this, { mm, n, left: 0, x: 0, y: 0, span: 0, calm: matchMedia('(prefers-reduced-motion: reduce)').matches, u: new Float64Array(n), v: new Float64Array(n) }); }
/** `bend` (px) : de combien le haut du rail arrive de la gauche. */
  hang(x, y, span, bend = 0) { Object.assign(this, { x, y, span, bend }); }
  /** Un coup à la part `at` (0 : en haut), de `v` px/s. */
  pluck(at, v) {
    if (this.calm) return;
    const k = Math.max(1, Math.min(0.97, at) * (this.n - 1));
    for (let i = 1; i < this.n - 1; i++) this.v[i] += 0.42 * v * Math.exp(-(((i - k) / 2.4) ** 2));
  }
  update(dt) {
    const { u, v, n } = this;
    for (this.left = Math.min(0.05, this.left + dt); this.left >= STEP; this.left -= STEP) {
      for (let i = 1; i < n - 1; i++) v[i] += (62000 * (u[i - 1] - 2 * u[i] + u[i + 1]) - 2100 * u[i] - 8 * v[i]) * STEP;
      for (let i = 1; i < n - 1; i++) u[i] = Math.max(-5, Math.min(5, u[i] + v[i] * STEP));
    }
    this.still = u.every((q) => Math.abs(q) < 0.06);
  }
  /** Point à `s` px du haut, le long du rail. */
  at(s) {
    const { u, n } = this, k = Math.max(0, Math.min(n - 1.001, (s / this.span) * (n - 1))), i = Math.floor(k);
    return [this.x + u[i] + (u[i + 1] - u[i]) * (k - i) - this.bend * Math.max(0, 1 - s / 150) ** 2, this.y + s];
  }
  /** Le fond de la cage, laqué de `color` ; `slide` (px) : de combien elle a défilé. Puis viennent les billes, puis `front`. */
  back(g, color, slide = 0) {
    const { mm, span } = this, R = CAGE * mm, step = RING * mm, far = new Path2D(), near = new Path2D(), dots = new Path2D(), turn = (s) => 0.3 * Math.sin((s + slide) / (150 * mm));
    // Quatre fils, qui vrillent un peu : deux au fond, deux devant.
    for (const [k, path] of [[1.25, far], [1.75, far], [0.25, near], [0.75, near]]) for (let s = 0; s <= span + 3; s += 6) { const a = k * Math.PI + turn(s), [x, y] = this.at(s); path[s ? 'lineTo' : 'moveTo'](x + R * Math.cos(a), y); }
    const ring = (s) => {
      const [x, y] = this.at(s), ry = R * TILT, t = turn(s);
      far.moveTo(x - R, y); far.ellipse(x, y, R, ry, 0, Math.PI, TAU); near.moveTo(x + R, y); near.ellipse(x, y, R, ry, 0, 0, Math.PI);
      for (const k of [0.25, 0.75]) { const a = k * Math.PI + t, r = WIRE * mm * 0.72; dots.moveTo(x + R * Math.cos(a) + r, y + ry * Math.sin(a)); dots.arc(x + R * Math.cos(a), y + ry * Math.sin(a), r, 0, TAU); }
    };
    for (let s = step - (((slide % step) + step) % step); s < span - step * 0.35; s += step) ring(s);
    ring(span - 1); ring(span - 1 - WIRE * 1.8 * mm); // le collier du bout
    Object.assign(this, { near, dots, color });
    // Son ombre sur le mur, puis le fond.
    g.save(); g.lineCap = 'round'; g.translate(5 * mm, 4 * mm); g.strokeStyle = 'rgba(0,0,0,.26)'; g.lineWidth = WIRE * mm * 2.1; g.stroke(far); g.stroke(near); g.restore();
    lacquer(g, far, WIRE * mm, color, 0.42);
  }
  front(g) { lacquer(g, this.near, WIRE * this.mm, this.color); g.fillStyle = shade(this.color, 0.1); g.fill(this.dots); }
  /** La patte qui tient un voyant, du rail jusqu'à `x`. */
  arm(g, y, x) { const p = new Path2D(), [c] = this.at(y - this.y); p.moveTo(c + CAGE * this.mm, y); p.lineTo(x, y); lacquer(g, p, WIRE * this.mm * 0.85, this.color, 0.75, 0, -1); }
}
/** `color` vers le blanc (`k` > 0) ou le noir. */
const shade = (hex, k) => `rgb(${[1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16); return Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)); })})`;
/** Un fil laqué : son bord dans l'ombre, sa couleur, puis deux filets de lumière du côté de la lampe. `lit` : combien il en reçoit. */
function lacquer(g, path, w, color, lit = 1, dx = -0.24, dy = -0.1) {
  const pass = (width, style, k = 0) => { g.save(); g.translate(k * dx * w, k * (dy < -0.5 ? -0.24 : dy) * w); g.lineWidth = width; g.strokeStyle = style; g.stroke(path); g.restore(); };
  g.lineCap = 'round'; g.lineJoin = 'round';
  pass(w + 1, shade(color, -0.86)); pass(w, shade(color, lit - 1.12)); pass(w * 0.56, shade(color, lit - 0.98), 0.6);
  if (lit > 0.6) { pass(w * 0.3, shade(color, 0.42 * lit), 1); pass(Math.max(0.6, w * 0.13), `rgba(255,250,240,${0.75 * lit})`, 1.15); }
}
/** La bille du rail : elle tombe jusqu'au cran visé, ou y remonte d'un coup de lance-bille. */
export class Roule {
  constructor() { Object.assign(this, { y: null, v: 0, held: true, up: false }); }
  go() { this.held = false; this.up = null; }
  update(dt, goal, calm = false) {
    if (this.y === null || calm) this.held = true;
    for (let left = Math.min(0.05, dt); left > 0 && !this.held; left -= 1 / 240) {
      if (this.up === null) { this.up = goal < this.y; this.v = this.up ? 0 : this.v; }
      if (this.up && this.v >= 0) this.v = -Math.sqrt(2 * G * (this.y - goal + 5));
      this.v += G / 240; this.y += this.v / 240;
      if (this.up ? this.y <= goal : this.y >= goal) { this.y = goal; this.v = this.up ? 0 : -0.3 * this.v; if (this.up || this.v > -70) this.held = true; }
    }
    if (this.held) (this.y = goal), (this.v = 0);
  }
}
const mixed = new Map();
/** La photo `name`, teintée de `color` ; un peu de l'original par-dessus, pour que les reflets restent blancs. */
export function tint(o, name, color) {
  const key = name + color, img = o[name];
  if (mixed.has(key)) return mixed.get(key);
  const c = Object.assign(document.createElement('canvas'), { width: img.width || 1, height: img.height || 1 }), g = c.getContext('2d');
  if (img.width) {
    g.drawImage(img, 0, 0);
    g.globalCompositeOperation = 'multiply'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.07; g.drawImage(img, 0, 0); g.globalAlpha = 1;
    g.globalCompositeOperation = 'destination-in'; g.drawImage(img, 0, 0);
  }
  mixed.set(key, c);
  return c;
}
const stamp = (g, img, x, y, mm) => { const w = (img.width / DOT) * mm, t = (img.height / DOT) * mm; if (w) g.drawImage(img, x - w / 2, y - t / 2, w, t); };
export function ball(g, o, [x, y], mm) {
  g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.arc(x + mm, y + 2.4 * mm, BALL * mm, 0, 7); g.fill();
  stamp(g, o.bille, x, y, mm);
}
/** La fourchette qui retient la bille. */
export const gate = (g, o, [x, y], mm) => stamp(g, o.butee, x, y + (BALL + 1) * mm, mm);
/** Le lance-bille, son bout en (x, y) ; `pull` : tiré, de 0 à 1. */
export function lance(g, o, [x, y], pull, mm) {
  const d = 20 * mm * pull, top = y + 11 * mm + d, foot = y + 73 * mm;
  stamp(g, o.tige, x, y + 53 * mm + d, mm);
  if (o.ressort.width) { const w = (o.ressort.width / DOT) * mm; g.drawImage(o.ressort, x - w / 2, top, w, foot - top); }
  stamp(g, o.platine, x, foot, mm);
}
/** Un voyant de rayon `r` : éteint (`k` = 0), allumé (1), ou entre les deux. */
export function lamp(g, o, [x, y], r, k, color, label = '') {
  const s = r / 9.1, lens = (c) => stamp(g, tint(o, 'lentille', c), x, y, s);
  stamp(g, o.bague, x, y, s);
  const was = g.globalAlpha;
  lens(color); g.globalAlpha = was * 0.66 * (1 - k); g.fillStyle = '#0b0806'; g.beginPath(); g.arc(x, y, r * 0.77, 0, 7); g.fill();
  if (k > 0.01) {
    g.globalAlpha = was * k; g.globalCompositeOperation = 'lighter';
    const m = g.createRadialGradient(x, y, 0, x, y, r * 2.6);
    m.addColorStop(0, 'rgba(255,236,196,.85)'); m.addColorStop(0.2, `${color}aa`); m.addColorStop(0.42, `${color}44`); m.addColorStop(1, `${color}00`);
    g.fillStyle = m; g.beginPath(); g.arc(x, y, r * 2.6, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over';
  }
  g.globalAlpha = was;
  if (label) Object.assign(g, { fillStyle: k > 0.5 ? '#1a0f06' : '#fff7e6', font: `700 ${Math.round(r * 1.15)}px Salon`, textAlign: 'center' }), g.fillText(label, x, y + r * 0.41), (g.textAlign = 'left');
}
/** Éclat (0 à 1) d'une couleur, tel que l'œil la voit. */
export const shine = (hex) => [1, 3, 5].reduce((t, i, k) => t + [0.2126, 0.7152, 0.0722][k] * (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2, 0);
/** La plaque émaillée, à la couleur d'une table, assombrie s'il le faut pour que son nom s'y lise ; une adresse d'image. */
export function plaque(o, hex) {
  const k = Math.min(1, (0.13 / Math.max(0.001, shine(hex))) ** (1 / 2.2)), dark = `#${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')}`;
  return tint(o, 'plaque', dark).toDataURL();
}
