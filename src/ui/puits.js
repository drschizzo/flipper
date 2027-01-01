// Le puits du salon : les tables l'une sous l'autre, photographiées par la même caméra (`pose.js`), et le relevé de celle
// qu'on regarde, qui se décolle d'elle. Tout est projeté par cette caméra : les traits tombent pile sur la photo quand ils la touchent.
import { POSE, lens } from './pose.js';
import { PLASMA } from './outils.js';
import { TEINTES } from './teintes.js';

const FLOOR = 1.05, LIFT = 0.3, [LX, LY] = POSE.look, W = 0.6025, CORNERS = [[0, 0], [W, 0], [W, 1.21], [0, 1.21]];
const PENS = [['axe', 0.8, 0.22], ['pied', 0.8, 0.26], ['fin', 1, 0.62], ['rampe', 1.2, 0.95], ['gros', 1.5, 0.85], ['cible', 1.3, 0.95], ['batteur', 1.4, 0.95]];
const smooth = (v) => { const k = Math.max(0, Math.min(1, v)); return k * k * (3 - 2 * k); };
const grain = () => { const c = Object.assign(document.createElement('canvas'), { width: 256, height: 256 }), g = c.getContext('2d'), m = g.createImageData(256, 256); for (let i = 0; i < m.data.length; i += 4) { m.data[i] = m.data[i + 1] = m.data[i + 2] = Math.random() < 0.5 ? 0 : 255; m.data[i + 3] = 5 * Math.random(); } g.putImageData(m, 0, 0); return c; };
export class Puits {
  /** `floors` : { id, light } de haut en bas (`light` : 0, dans le noir ; 1, ouverte) ; `load(id)` promet { lines, shots }. */
  constructor(canvas, floors, load) {
    Object.assign(this, { canvas, g: canvas.getContext('2d'), load, at: 0, goal: 0, v: 0, rise: 0, time: 0, yaw: 0, pitch: 0, mouse: [0, 0], over: false, shot: 0, run: -0.6, calm: matchMedia('(prefers-reduced-motion: reduce)').matches });
    this.floors = floors.map((f) => ({ ...f, img: Object.assign(new Image(), { decoding: 'async' }), plan: null }));
  }
  want(i) {
    const f = this.floors[i];
    if (!f || f.asked) return;
    f.asked = true;
    f.img.src = `vignettes/${f.id}.webp`;
    f.img.decode().then(() => (f.ready = 0), () => {});
    this.load(f.id).then((p) => (f.plan = p));
  }
  /** Descend, ou remonte, jusqu'à la table `i`. */
  go(i, now = false) {
    Object.assign(this, { goal: i, rise: 0 });
    if (now || this.calm) (this.at = i), (this.v = 0);
    for (const k of [i, i + 1, i - 1]) this.want(k);
  }
  /** Le pointeur (px) est-il sur la table regardée ? Une fois le relevé levé, l'espace qu'il occupe compte aussi. */
  hit(x, y) {
    if (!this.side) return false;
    const see = lens(), top = this.over ? LIFT : 0.1, p = [];
    for (const [a, b] of [[-0.015, -0.06], [0.617, -0.06], [0.617, 1.46], [-0.015, 1.46]]) for (const z of [-0.09, b > 1 ? 0.3 : top]) { const q = see(a, b, z); p.push([this.ox + q[0] * this.side, this.oy + q[1] * this.side]); }
    // Dans l'enveloppe des huit coins : aucune droite ne sépare le point des coins.
    for (let i = 0; i < 180; i += 3) { const c = Math.cos((i * Math.PI) / 90), s = Math.sin((i * Math.PI) / 90), at = x * c + y * s; if (p.every((q) => q[0] * c + q[1] * s < at)) return false; }
    return true;
  }
  fit(w, h, tall) {
    const r = Math.min(2, devicePixelRatio);
    Object.assign(this.canvas, { width: w * r, height: h * r });
    const side = tall ? Math.min(w * 1.12, h * 0.66) : Math.min(h * 1.06, w * 0.74);
    Object.assign(this, { w, h, r, tall, side, ox: (tall ? w * 0.5 : w * 0.685) - side * 0.51, oy: (tall ? h * 0.35 : h * 0.575) - side * 0.5 });
  }
  frame(dt) {
    const { g, w, h, r, side, ox, oy, floors, mouse } = this;
    if (!side) return;
    this.time += dt;
    // Chute amortie : on part vite, on se pose sans rebond.
    for (let left = dt; left > 0; left -= 0.004) { const s = Math.min(left, 0.004); this.v += ((this.goal - this.at) * 62 - this.v * 14.5) * s; this.at += this.v * s; }
    const up = this.over && Math.abs(this.goal - this.at) < 0.12;
    this.rise = this.calm ? Number(up) : Math.max(0, Math.min(1, this.rise + (up ? dt / 0.8 : -dt / 0.4)));
    if (!this.rise) Object.assign(this, { shot: 0, run: -0.15 });
    const k = 1 - Math.exp(-dt * 4);
    this.yaw += (mouse[0] * 0.075 - this.yaw) * k; this.pitch += (mouse[1] * 0.045 - this.pitch) * k;
    g.setTransform(r, 0, 0, r, 0, 0);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, w, h);
    const flat = lens(), home = flat(LX, LY, 0);
    // Une lueur sur le mur, à la couleur du cadre de la table ; elle glisse de l'une à l'autre pendant la chute.
    const where = Math.max(0, Math.min(floors.length - 1, this.at)), low = Math.floor(where);
    for (const [i, a] of [[low, 1 - where + low], [low + 1, where - low]]) {
      if (!floors[i] || a < 0.01) continue;
      const x = ox + side * 0.5, y = oy + side * 0.5, m = g.createRadialGradient(x, y, side * 0.1, x, y, side * 0.86), hue = TEINTES[floors[i].id][1];
      for (const [q, v] of [[0, '48'], [0.35, '30'], [0.7, '10'], [1, '00']]) m.addColorStop(q, hue + v);
      g.globalAlpha = a * (0.55 + 0.45 * floors[i].light); g.fillStyle = m; g.fillRect(0, 0, w, h);
    }
    g.globalAlpha = 1; g.fillStyle = (this.grain ??= g.createPattern(grain(), 'repeat')); g.fillRect(0, 0, w, h); // sans lui, un dégradé si sombre se voit par anneaux
    // Du plus profond au plus haut ; celles d'au-dessus sont passées, on ne les voit que pendant la chute.
    for (let i = Math.min(floors.length - 1, Math.ceil(this.at) + 2); i >= 0; i--) {
      const f = floors[i], d = i - this.at;
      if (d < -0.75 || d > 2.6 || f.ready === undefined) continue;
      f.ready = Math.min(1, f.ready + dt * 3);
      const c = flat(LX, LY, -d * FLOOR), z = c[2] / home[2], s = side * z, x = ox + side * c[0] - s * home[0] - this.yaw * side * 0.05, y = oy + side * c[1] - s * home[1] + this.pitch * side * 0.05;
      const near = d < 0 ? 1 - smooth(-d / 0.7) : 0.2 ** Math.min(2, d) * (d > 1 ? 0.8 : 1) * (this.tall ? 1 - 0.7 * smooth(d) : 1), top = Math.max(0, 1 - Math.abs(d));
      g.globalAlpha = f.ready * near * (f.light < 1 ? f.light : 1 - 0.32 * top * smooth(this.rise));
      g.drawImage(f.img, x, y, s, s);
    }
    const f = floors[this.goal];
    if (f?.plan && this.rise > 0) this.draw(f, flat, dt);
  }
  draw(f, flat, dt) {
    const { g, side, ox, oy } = this, up = smooth(this.rise), lift = LIFT * up + (this.calm ? 0 : 0.006 * up * Math.sin(this.time * 0.9)), see = lens(POSE, this.yaw * up, this.pitch * up);
    const on = (p) => { const q = see(p[0], p[1], p[2] + lift); return [ox + q[0] * side, oy + q[1] * side]; }, under = (x, y) => { const q = flat(x, y, 0); return [ox + (q[0] - this.yaw * 0.05) * side, oy + (q[1] + this.pitch * 0.05) * side]; };
    const line = (pts) => pts.forEach((p, i) => { const q = on(p); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); });
    const fade = smooth(this.rise * 4);
    g.lineCap = g.lineJoin = 'round';
    // Le calque : une feuille de verre à peine teintée, pour que les traits se lisent sur la photo.
    g.globalAlpha = 0.34 * up; g.fillStyle = '#0b0c0e';
    g.beginPath(); line(CORNERS.map(([x, y]) => [x, y, 0])); g.closePath(); g.fill();
    g.strokeStyle = '#fff1d6'; g.lineWidth = 0.8; g.globalAlpha = 0.4 * up;
    g.stroke();
    g.setLineDash([2, 5]); g.beginPath();
    for (const [x, y] of CORNERS) { g.moveTo(...under(x, y)); g.lineTo(...on([x, y, 0])); }
    g.stroke(); g.setLineDash([]);
    for (const [pen, width, alpha] of PENS) { g.beginPath(); for (const pts of f.plan.lines[pen]) line(pts); g.lineWidth = width; g.globalAlpha = alpha * fade; g.stroke(); }
    if (this.rise < 1 || this.calm || !f.plan.shots.length) return;
    // Un tir après l'autre : la bille monte, et un fil de lumière la relie à l'endroit de la vraie table.
    const shot = f.plan.shots[this.shot % f.plan.shots.length], n = shot.path.length, long = n * 0.006;
    this.run += dt;
    const t = this.run / Math.max(0.7, long / 1.25), out = smooth((t - 1) * 2.2 - 0.9);
    if (t < 0) return;
    if (out >= 1) return void Object.assign(this, { shot: this.shot + 1, run: -0.35 });
    const i = Math.min(n - 1, Math.floor(Math.min(1, t) * (n - 1))), ball = shot.path[i], [x, y] = on(ball), [bx, by] = under(ball[0], ball[1]), alpha = 1 - out;
    g.globalAlpha = 0.9 * alpha; g.strokeStyle = PLASMA; g.lineWidth = 2.2;
    g.beginPath(); line(shot.path.slice(0, i + 1)); g.stroke();
    const beam = g.createLinearGradient(bx, by, x, y);
    beam.addColorStop(0, 'rgba(255,154,54,.75)'); beam.addColorStop(1, 'rgba(255,154,54,.12)');
    g.strokeStyle = beam; g.lineWidth = 1; g.beginPath(); g.moveTo(bx, by); g.lineTo(x, y); g.stroke();
    const R = side * 0.034, spot = g.createRadialGradient(bx, by, 0, bx, by, R);
    spot.addColorStop(0, 'rgba(255,190,110,.95)'); spot.addColorStop(0.2, 'rgba(255,154,54,.5)'); spot.addColorStop(1, 'rgba(255,154,54,0)');
    g.globalCompositeOperation = 'lighter'; g.fillStyle = spot; g.fillRect(bx - R, by - R, 2 * R, 2 * R); g.globalCompositeOperation = 'source-over';
    const b = side * 0.0115, steel = g.createRadialGradient(x - b * 0.35, y - b * 0.4, b * 0.05, x, y, b);
    steel.addColorStop(0, '#fff'); steel.addColorStop(0.35, '#cfd3d6'); steel.addColorStop(0.8, '#5a5f64'); steel.addColorStop(1, '#23262a');
    g.fillStyle = steel; g.globalAlpha = alpha; g.beginPath(); g.arc(x, y, b, 0, 7); g.fill();
    // Son nom, dans le vide à droite du relevé, tenu par un trait fin.
    const tip = on(shot.path[Math.min(i, Math.floor(n * 0.45))]), corner = on([W, 1.21, 0]), wide = (g.font = '700 15px Salon, "Avenir Next", sans-serif', g.measureText(shot.name).width);
    const lx = Math.min(this.w - wide - 24, corner[0] + 46), ly = Math.max(34, corner[1] - 6);
    g.globalAlpha = 0.8 * smooth(t * 3) * alpha; g.strokeStyle = PLASMA; g.lineWidth = 1; g.beginPath(); if (n > 130) g.moveTo(...tip); g.lineTo(lx - 10, ly); g.lineTo(lx + wide, ly); g.stroke();
    g.globalAlpha = smooth(t * 3) * alpha; g.fillStyle = '#fff7e6'; g.fillText(shot.name, lx, ly - 9);
  }
}
