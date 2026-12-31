// La table à thé : un plateau tournant, trois tasses qui repoussent la bille, et une théière qui la verse dans celle qui passe.
import { Mover } from '../../physics/shapes.js';
import { REST, onFloor } from '../../kit/mecas.js';

const TAU = 2 * Math.PI, soft = (u) => u * u * (3 - 2 * u), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const CUPS = 3;

/** `pot` : [x, y, z] où la rampe amène la bille ; les tasses tournent à `ring` du centre. */
export class The {
  constructor({ x, y, r, ring, cup, pot, spout, track }) {
    Object.assign(this, { x, y, r, ring, cup, pot, spout, track, angle: 0.4, omega: 0, speed: 1.1, tilt: 0, queue: [], pour: null, deep: false, name: 'the' });
    this.cups = Array.from({ length: CUPS }, (_, i) => this.make(i));
  }
  make(i) {
    const s = new Mover({ x: this.x, y: this.y, r: this.cup, z1: 0.044, reach: [this.ring, this.ring], material: 'plastic', name: `bouee-${i + 1}`, index: i, fire: 0, cool: 0, ball: null, tip: 0, spin: 0 });
    s.step = (dt) => {
      const [x, y] = this.spot(i);
      Object.assign(s, { vx: -this.omega * (y - this.y), vy: this.omega * (x - this.x), x, y, cool: s.cool - dt, fire: Math.max(0, s.fire - dt / 0.14) });
    };
    s.onHit = (b, c, hard, world) => {
      if (world.dead || s.cool > 0) return;
      Object.assign(s, { cool: 0.06, fire: 1 });
      const vn = b.vx * c.nx + b.vy * c.ny, kick = Math.max(vn, 1.15 + 0.25 * Math.min(1, hard));
      // Elle renvoie, et elle entraîne : un peu de sa rotation passe à la bille.
      b.vx += (kick - vn) * c.nx + 0.5 * s.vx;
      b.vy += (kick - vn) * c.ny + 0.5 * s.vy;
      world.emit('bumper', { name: s.name, shape: s, strength: kick, x: b.x, y: b.y });
    };
    return s;
  }
  at(i) { return this.angle + (i * TAU) / CUPS; }
  spot(i) { const a = this.at(i); return [this.x + this.ring * Math.cos(a), this.y + this.ring * Math.sin(a)]; }
  /** Billes gardées à bord. */
  get aboard() { return this.cups.filter((s) => s.ball?.locked).length; }
  tend(dt, world) {
    this.omega += (this.speed * (this.queue.length ? 1.5 : 1) - this.omega) * Math.min(1, dt * 2.2);
    this.angle += this.omega * dt;
    for (const s of this.cups) if (s.ball && (s.ball.held !== this || !world.balls.includes(s.ball))) s.ball = null;
    this.queue = this.queue.filter((b) => b.held === this && world.balls.includes(b));
    if (this.pour && this.pour.b.held !== this) this.pour = null;
    // La rampe finit dans la théière.
    for (const b of world.balls) if (!b.held && b.track === this.track && b.at > this.track.n - 5) {
      b.held = this;
      b.brew = 0;
      b.track = null;
      this.queue.push(b);
      world.emit('mec', { name: 'theiere', voice: 'cristal', ball: b, x: b.x, y: b.y, strength: 0.8 });
    }
    const next = this.queue[0];
    if (next && !this.pour && next.brew > 0.45) {
      // La tasse vide qui passera sous le bec au moment où la bille y tombe.
      const fall = 0.5, i = this.cups.findIndex((s, k) => !s.ball && Math.abs(Math.atan2(Math.sin(this.at(k) + this.omega * fall - Math.PI / 2), Math.cos(this.at(k) + this.omega * fall - Math.PI / 2))) < 0.09);
      if (i >= 0) { this.pour = { b: next, i, t: 0 }; this.queue.shift(); }
    }
    const goal = this.pour && this.pour.t < 0.42 ? 1 : 0;
    this.tilt += (goal - this.tilt) * Math.min(1, dt * (goal ? 9 : 4));
  }
  step(b, dt, world) {
    if (this.queue.includes(b)) {
      b.brew += dt;
      const k = Math.min(1, dt * 14), [x, y, z] = this.pot;
      return void Object.assign(b, REST, { x: b.x + (x - b.x) * k, y: b.y + (y - b.y) * k, z: b.z + (z - b.z) * k });
    }
    const p = this.pour;
    if (p?.b === b) {
      p.t += dt;
      const [x, y] = this.spot(p.i), u = clamp(p.t / 0.22, 0, 1), v = clamp((p.t - 0.22) / 0.28, 0, 1), [a, c, d] = this.pot, [e, f, g] = this.spout;
      if (v <= 0) Object.assign(b, REST, { x: a + (e - a) * u, y: c + (f - c) * u, z: d + (g - d) * soft(u) });
      else Object.assign(b, REST, { x: e + (x - e) * v, y: f + (y - f) * v, z: g + (RIDE - g) * v * v });
      if (v < 1) return;
      Object.assign(this.cups[p.i], { ball: b, spin: 1, from: this.angle });
      this.pour = null;
      return void world.emit('mec', { name: 'tasse', voice: 'eau', ball: b, cup: p.i, x, y, strength: 1 });
    }
    const i = this.cups.findIndex((s) => s.ball === b), s = this.cups[i];
    if (!s) return void (b.held = null);
    const [x, y] = this.spot(i);
    Object.assign(b, REST, { x: x + 0.0045 * Math.cos(this.angle * -3), y: y + 0.0045 * Math.sin(this.angle * -3), z: RIDE });
    if (b.locked) return;
    // Elle verse en passant devant le joueur, jamais sur une autre bille.
    const gap = Math.atan2(Math.sin(this.at(i) + Math.PI / 2), Math.cos(this.at(i) + Math.PI / 2)), out = this.y - this.ring - this.cup - 0.0155;
    if (this.angle - s.from < 1.2 || Math.abs(gap) > 0.12 || world.balls.some((o) => o !== b && onFloor(o) && Math.hypot(o.x - x, o.y - out) < 0.032)) return;
    Object.assign(s, { ball: null, tip: 1 });
    Object.assign(b, REST, { held: null, x, y: out, z: 0.03, vx: 0.22 * this.omega * 0.3, vy: -0.7 });
    world.emit('mec', { name: 'versee', voice: 'eau', ball: b, x, y: out, strength: 0.6 });
  }
  /** Installe une bille gardée dans la première tasse vide. */
  seat(b) {
    const s = this.cups.find((q) => !q.ball);
    if (!s) return false;
    Object.assign(b, REST, { held: this, locked: true });
    Object.assign(s, { ball: b, from: this.angle });
    return true;
  }
  free() { for (const s of this.cups) if (s.ball) { s.ball.locked = false; s.from = this.angle - 9; } }
  clear() { for (const s of this.cups) s.ball = null; this.queue = []; this.pour = null; }
}
export const RIDE = 0.0375; // hauteur du centre d'une bille assise dans sa tasse

/** Cartes-soldats : elles défilent sur une ligne, s'abattent sous le coup, et s'effacent devant une bille qui vient de derrière. */
export function soldiers({ x0, x1, y, n = 4, speed = 0.045, r = 0.0115 }, owner) {
  const span = x1 - x0, loop = 2 * span;
  return Array.from({ length: n }, (_, i) => {
    const s = new Mover({ x: x0, y, r, z1: 0.034, reach: [span, 0.004], material: 'target', name: 'carte', index: i, fall: 0, down: false, at: (i * loop) / n, struck: -9 });
    s.step = (dt, world) => {
      s.at = (s.at + owner.pace * speed * dt) % loop;
      const front = s.at < span;
      if (!front) s.down = false; // elle se relève derrière la haie
      if (front && !s.down && (owner.bow || world.balls.some((b) => onFloor(b) && b.y > y + 0.004 && b.y < y + 0.05 && Math.abs(b.x - s.x) < 0.03))) s.down = true;
      s.fall += clamp((s.down ? 1 : 0) - s.fall, -dt / 0.12, dt / 0.09);
      Object.assign(s, { x: x0 + (front ? s.at : loop - s.at), vx: front ? owner.pace * speed : 0, front });
      s.on = front && s.fall < 0.4;
    };
    s.onHit = (b, c, hard, world) => {
      if (s.down || hard < 0.15) return;
      Object.assign(s, { down: true, struck: world.time });
      world.emit('mec', { name: 'carte', voice: 'lame', shape: s, ball: b, strength: hard, x: b.x, y: b.y });
    };
    return s;
  });
}
