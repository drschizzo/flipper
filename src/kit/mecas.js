// Mécanismes à partager entre tables : rotor, nacelle, porte, tourbillon. Comme le reste, des formes et des états : l'image les lit.
import { Track } from '../physics/track.js';
import { Wall } from '../physics/shapes.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** Une bille libre, au niveau du plateau. */
export const onFloor = (b) => !b.held && !b.captive && !b.locked && !b.track && !b.deep && b.z < 0.03 && b.z > 0;
export const REST = { vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0 };

/**
 * Rotor : `arms` bras de longueur `length` autour de (x, y) — moulin, porte à tambour, hélice, bras seul.
 *  `speed` : vitesse imposée (rad/s) ; `free` : la bille le fait tourner, `drag` le freine ; `aim(angle)` : il va se placer, et s'y tient.
 *  Émet 'mec' (name, voice) quand on le frappe ; `turns` compte ses tours.
 */
export class Rotor {
  constructor({ name = 'rotor', x, y, arms = 4, length, r = 0.0035, hub = 0.007, z0 = 0.002, z1 = 0.032, speed = 0, free = false, drag = 0.8, inertia = 2.2e-5, material = 'metal', voice = 'rouage', angle = 0 }) {
    Object.assign(this, { name, x, y, arms, length, r, hub, z0, z1, speed, free, drag, inertia, material, voice, angle, omega: free ? 0 : speed, on: true, moving: true, goal: null, last: -9, sum: 0, turns: 0 });
    const m = length + r;
    this.box = [x - m, y - m, x + m, y + m];
  }
  aim(angle) { this.goal = angle; }
  loose() { this.goal = null; }
  /** Écart entre sa position et `goal` (rad). */
  get off() { return this.goal === null ? 0 : Math.atan2(Math.sin(this.goal - this.angle), Math.cos(this.goal - this.angle)); }
  step(dt) {
    if (this.goal !== null) this.omega = clamp(this.off * 14, -7, 7);
    else if (this.free) this.omega *= Math.exp(-this.drag * dt);
    else this.omega += (this.speed - this.omega) * Math.min(1, dt * 5);
    this.omega = clamp(this.omega, -30, 30);
    this.angle += this.omega * dt;
    this.sum += Math.abs(this.omega) * dt;
    this.turns = Math.floor(this.sum / (2 * Math.PI));
  }
  query(x, y, z, R, c) {
    const dz = z - clamp(z, this.z0, this.z1), px = x - this.x, py = y - this.y;
    let best = Infinity, bx = 0, by = 0, br = this.r;
    for (let i = 0; i < this.arms; i++) {
      const a = this.angle + (i * 2 * Math.PI) / this.arms, ca = Math.cos(a), sa = Math.sin(a), t = clamp(px * ca + py * sa, 0, this.length), qx = px - t * ca, qy = py - t * sa, d = Math.hypot(qx, qy) - this.r;
      if (d < best) (best = d), (bx = qx), (by = qy), (br = this.r);
    }
    const h = Math.hypot(px, py) - this.hub;
    if (h < best) (best = h), (bx = px), (by = py), (br = this.hub);
    const l = Math.hypot(bx, by, dz);
    if (l >= R + br || l < 1e-8) return false;
    c.nx = bx / l; c.ny = by / l; c.nz = dz / l; c.depth = R + br - l;
    c.vx = -this.omega * (py - by); c.vy = this.omega * (px - bx);
    return true;
  }
  onHit(b, c, hard, world) {
    if (this.free && this.goal === null) this.omega += ((b.x - this.x) * -c.ny - (b.y - this.y) * -c.nx) * ((0.08 * 1.3 * hard) / this.inertia) * 0.05;
    if (hard < 0.25 || world.time < this.last + 0.12) return;
    this.last = world.time;
    world.emit('mec', { name: this.name, voice: this.voice, shape: this, ball: b, strength: hard, x: b.x, y: b.y });
  }
}

/**
 * Nacelle : elle attend au quai `dock` (x, y), prend la bille lente ou rapide qui passe à moins de `reach` quand `open`,
 * la porte le long d'une de ses `routes` (points [x, y, z] ; z : dessous de la bille), puis la pose avec la vitesse `out` et revient.
 *  `route` : celle qui est choisie, modifiable en chemin jusqu'à `fork` (0..1) si les routes partagent leur début.
 *  Émet 'mec' : `<name>` à l'embarquement, `<name>-pose` à l'arrivée.
 */
export class Nacelle {
  constructor({ name, dock, reach = 0.022, routes, speed = 0.45, out = [[0, -0.4, 0]], fork = 1, back = 1.2, wait = 0.35, open = true, voice = 'moteur' }) {
    Object.assign(this, { name, dock, reach, speed, out, fork, back, wait, open, voice, route: 0, ball: null, s: 0, clock: 0, home: true, deep: false });
    this.paths = routes.map((r) => new Track(name, r, { wireFrom: 1 }));
  }
  get path() { return this.paths[this.route]; }
  /** Position de la nacelle : [x, y, z], pour l'image. */
  at(s = this.s) { const p = this.path, f = clamp(s, 0, 1) * (p.n - 1), i = Math.min(p.n - 2, Math.floor(f)), a = p.point(i), b = p.point(i + 1); return a.map((v, k) => v + (b[k] - v) * (f - i)); }
  choose(i) { if (i < this.paths.length && this.s <= this.fork) this.route = i; }
  tend(dt, world) {
    if (this.ball && this.ball.held !== this) this.ball = null;
    if (this.ball) return;
    if (!this.home) { this.s = Math.max(0, this.s - dt / this.back); if (!this.s) this.home = true; return; }
    if (!this.open || world.dead) return;
    for (const b of world.balls) if (onFloor(b) && Math.hypot(b.x - this.dock[0], b.y - this.dock[1]) < this.reach) return this.take(b, world);
  }
  take(b, world) {
    Object.assign(this, { ball: b, clock: this.wait, s: 0, home: false, from: [b.x, b.y, b.z - 0.0135] });
    b.held = this;
    b.track = null;
    world.emit('mec', { name: this.name, voice: this.voice, ball: b, x: b.x, y: b.y, strength: 1 });
  }
  step(b, dt, world) {
    const k = clamp(1 - this.clock / this.wait, 0, 1);
    if (this.clock > 0) this.clock -= dt;
    else this.s = Math.min(1, this.s + (dt * this.speed) / this.path.length);
    const p = this.at();
    Object.assign(b, REST, { x: this.from[0] + (p[0] - this.from[0]) * k, y: this.from[1] + (p[1] - this.from[1]) * k, z: this.from[2] + (p[2] - this.from[2]) * k + 0.0137 });
    if (this.s < 1) return;
    const [vx, vy, vz = 0] = this.out[this.route] ?? this.out[0];
    Object.assign(b, { held: null, vx, vy, vz });
    this.ball = null;
    world.emit('mec', { name: `${this.name}-pose`, voice: 'verrou', ball: b, route: this.route, x: b.x, y: b.y, strength: 0.7 });
  }
}

/** Porte : une paroi qui s'efface dans le plateau quand `closed` est faux. Elle ne se relève pas sous une bille. */
export function door(p, name, a, b, { closed = true, h = 0.034, r = 0.0022, material = 'wood', voice = 'porte', time = 0.25 } = {}) {
  const s = p.add(new Wall(a, b, { z1: h, r, material, name, closed, rise: closed ? 1 : 0, moving: true, a, b, h }));
  s.on = closed;
  let last = -9;
  s.step = (dt, world) => {
    const near = (o) => { const t = s.l2 ? clamp(((o.x - s.ax) * s.ux + (o.y - s.ay) * s.uy) / s.l2, 0, 1) : 0; return !o.held && o.z < h + 0.012 && Math.hypot(o.x - s.ax - t * s.ux, o.y - s.ay - t * s.uy) < 0.0165; };
    if (s.closed && s.rise < 0.5 && world?.balls.some(near)) return;
    s.rise = clamp(s.rise + (s.closed ? dt : -dt) / time, 0, 1);
    s.on = s.rise > 0.5;
  };
  s.onHit = (ball, c, hard, world) => { if (hard < 0.2 || world.time < last + 0.15) return; last = world.time; world.emit('mec', { name, voice, shape: s, ball, strength: hard, x: ball.x, y: ball.y }); };
  return s;
}

/** Tourbillon : sur le plateau, dans un rayon `r`, la bille est entraînée (`swirl`, m/s²) et attirée (`pull`). `power` 0..1 le module, son signe le retourne. */
export function whirl(p, { name, x, y, r, swirl = 3, pull = 1.4, power = 0 }) {
  const w = { name, x, y, r, swirl, pull, power, angle: 0, inside: new Set() };
  p.device((dt, world) => {
    w.angle += w.power * 5 * dt;
    for (const b of [...w.inside]) if (!world.balls.includes(b) || b.held || Math.hypot(b.x - x, b.y - y) > r) w.inside.delete(b);
    if (!w.power || world.dead) return;
    for (const b of world.balls) {
      if (!onFloor(b)) continue;
      const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy);
      if (d > r || d < 0.004) continue;
      if (!w.inside.has(b)) (w.inside.add(b), world.emit('mec', { name, voice: 'souffle', ball: b, x, y, strength: 0.6 }));
      const k = Math.sin((Math.PI * d) / r), a = w.swirl * w.power * k, q = w.pull * Math.abs(w.power) * k;
      b.vx += ((-dy * a - dx * q) / d) * dt;
      b.vy += ((dx * a - dy * q) / d) * dt;
    }
  });
  return w;
}
