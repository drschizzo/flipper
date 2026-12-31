// La table d'opération : la bille devient le cœur de la Créature, monte dans l'orage, reçoit la foudre et redescend.
// Et l'aimant à arc : il tient la bille devant le levier jusqu'à ce qu'un batteur coupe le courant.
import { Wall } from '../../physics/shapes.js';
import { REST, onFloor } from '../../kit/mecas.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), soft = (u) => u * u * (3 - 2 * u), lerp = (a, b, t) => a + (b - a) * t;
export const HEART = 0.0365, CHEST = 0.0126; // la poitrine : hauteur au-dessus du plateau, et recul vers la tête

export class Lit {
  constructor({ x, y, low, high, reach = 0.02, out = [0.1, -1.2] }) {
    Object.assign(this, { x, y, low, high, reach, exit: out, kind: 'orage', at: [x, y], r: 0.03, out: false, rise: 0, lift: 0, patient: null, phase: null, t: 0, manual: false, power: 0, struck: -9, given: -9 });
  }
  /** Pour le mécanisme : la bille n'attend un geste que si la table est sous tension. */
  get ball() { return this.manual && (this.phase === 'cage' || this.phase === 'monte' || this.phase === 'attend') ? this.patient : null; }
  get z() { return lerp(this.low, this.high, soft(this.lift)); }
  /** Charge du ciel : elle monte et retombe ; on frappe au plus haut. */
  get charge() { return this.phase === 'attend' ? 0.5 - 0.5 * Math.cos(this.t * 4.4) : 0; }
  tend(dt, world) {
    this.rise = clamp(this.rise + (this.out ? dt : -dt) / 0.4, 0, 1);
    if (this.patient && (this.patient.held !== this || !world.balls.includes(this.patient))) Object.assign(this, { patient: null, phase: null, manual: false });
    const up = this.phase === 'monte' || this.phase === 'attend';
    this.lift = clamp(this.lift + (up ? dt / 1.15 : -dt / 0.95), 0, 1);
    if (this.patient || world.dead || world.time < this.given + 0.9) return;
    const b = world.balls.find((o) => onFloor(o) && !o.captive && Math.hypot(o.x - this.x, o.y - this.y) < this.reach);
    if (!b) return;
    b.held = this;
    Object.assign(this, { patient: b, phase: 'cage', t: 0, manual: this.out, from: [b.x, b.y, b.z] });
    world.emit('mec', { name: 'allonge', voice: 'chaine', ball: b, x: b.x, y: b.y, strength: 1 });
  }
  step(b, dt, world) {
    if (b !== this.patient) return void (b.held = null);
    this.t += dt;
    const chest = this.z + HEART;
    if (this.phase === 'cage') {
      const u = soft(Math.min(1, this.t / 0.55)), [a, c, d] = this.from;
      Object.assign(b, REST, { x: lerp(a, this.x, Math.min(1, u * 3)), y: lerp(c, this.y + CHEST, Math.min(1, u * 1.6)), z: lerp(d, chest, u) });
      if (this.t > 0.6) Object.assign(this, { phase: 'monte', t: 0 }), world.emit('mec', { name: 'treuil', voice: 'chaine', ball: b, x: b.x, y: b.y, strength: 0.7 });
      return;
    }
    if (this.phase !== 'rend') Object.assign(b, REST, { x: this.x, y: this.y + CHEST, z: chest });
    if (this.phase === 'monte' && this.lift >= 1) Object.assign(this, { phase: 'attend', t: 0 });
    else if (this.phase === 'attend' && this.t > (this.manual ? 6.5 : 0.55)) this.strike(world, this.manual ? 0.2 : 0.6);
    else if (this.phase === 'descend' && this.lift <= 0) Object.assign(this, { phase: 'rend', t: 0 });
    else if (this.phase === 'rend') {
      const u = Math.min(1, this.t / 0.25);
      Object.assign(b, REST, { x: this.x, y: this.y + CHEST - 0.0246 * u, z: lerp(this.low + HEART, 0.0135, u * u) });
      if (u < 1) return;
      Object.assign(b, { held: null, vx: this.exit[0], vy: this.exit[1] });
      Object.assign(this, { patient: null, phase: null, manual: false, given: world.time });
      world.emit('mec', { name: 'rendue', voice: 'porte', ball: b, x: b.x, y: b.y, strength: 0.6 });
    }
  }
  /** Un batteur appelle la foudre. */
  press(world) { if (this.phase === 'attend' && this.t > 0.15) this.strike(world, this.charge); }
  strike(world, power) {
    const b = this.patient;
    Object.assign(this, { phase: 'descend', t: 0, power, struck: world.time });
    world.emit('mec', { name: 'foudre', voice: 'tonnerre', ball: b, power, manual: this.manual, x: this.x, y: this.y, strength: 0.5 + 0.5 * power });
  }
  /** Rangée : la bille, s'il y en a une, redescend sans attendre. */
  clear() {
    this.out = false;
    if (!this.patient) return;
    this.manual = false;
    if (this.phase === 'attend' || this.phase === 'monte') Object.assign(this, { phase: 'descend', t: 0 });
  }
}

/** Grand levier à couteaux : fermé, il barre l'allée ; la bille le bascule. */
export function lever(p, a, b) {
  const s = p.add(new Wall(a, b, { z1: 0.034, r: 0.003, material: 'metal', name: 'levier', closed: true, rise: 1, moving: true, a, b }));
  s.step = (dt, world) => {
    if (s.closed && s.rise < 0.5 && world.balls.some((o) => !o.held && o.z < 0.05 && o.x > a[0] - 0.01 && o.x < b[0] + 0.01 && o.y > a[1] - 0.02)) return; // jamais derrière une bille
    s.rise = clamp(s.rise + (s.closed ? dt / 0.35 : -dt / 0.12), 0, 1);
    s.on = s.rise > 0.5;
  };
  s.onHit = (ball, c, hard, world) => {
    if (!s.closed || hard < 0.3) return;
    s.closed = false;
    world.emit('mec', { name: 'levier', voice: 'arc', shape: s, ball, strength: 1, x: ball.x, y: ball.y });
  };
  return s;
}

/** Aimant à arc électrique : sous tension, il attrape la bille qui passe et la tient ; relâchée, elle part droit vers le levier. */
export function arcMagnet(p, { x, y, r = 0.03, throw: v = 2.5 }) {
  const m = {
    x, y, r, live: false, ball: null, t: 0, off: -9,
    step(b, dt, world) {
      m.t += dt;
      const k = Math.min(1, dt * 22);
      Object.assign(b, REST, { x: b.x + (x - b.x) * k, y: b.y + (y - b.y) * k, z: 0.0135 + 0.0012 * Math.abs(Math.sin(m.t * 60)) });
      if (m.t > 5) m.drop(world);
    },
    drop(world) {
      const b = m.ball;
      if (!b || m.t < 0.25) return;
      Object.assign(b, REST, { held: null, x, y, z: 0.0135, vy: v, wx: -v / 0.0135 });
      Object.assign(m, { ball: null, live: false, off: world.time });
      world.emit('mec', { name: 'coupure', voice: 'arc', ball: b, x, y, strength: 1 });
    },
    clear() { if (m.ball) m.ball.held = null; Object.assign(m, { ball: null, live: false }); },
  };
  p.device((dt, world) => {
    if (m.ball && (m.ball.held !== m || !world.balls.includes(m.ball))) m.ball = null;
    if (!m.live || m.ball || world.dead) return;
    for (const b of world.balls) {
      if (!onFloor(b) || b.captive) continue;
      const dx = x - b.x, dy = y - b.y, d = Math.hypot(dx, dy);
      if (d > r * 1.7) continue;
      if (d < r * 0.6) { b.held = m; Object.assign(m, { ball: b, t: 0 }); world.emit('mec', { name: 'arc', voice: 'arc', ball: b, x, y, strength: 1 }); return; }
      const f = 34 * dt; b.vx += (dx / d) * f; b.vy += (dy / d) * f;
    }
  });
  return m;
}
