// Mécanismes : trous et ascenseurs, cibles tombantes, tourniquet.
import { Mover, Wall } from './shapes.js';

/**
 * Trou du plateau. La bille y tombe, attend au fond, puis un doigt la relève et la chasse (`out` : vitesse de sortie).
 * `hood` : une hotte y rabat les tirs trop rapides ; `clear` : attend que la voie soit libre avant de rendre la bille.
 * `send` l'envoie par un conduit vers un autre trou, ou à l'étage inférieur.
 */
export class Hole {
  constructor({ name, x, y, r = 0.0195, out = [0, -1], open = true, deep = false, z = 0, exit = null, hood = true, clear = null }) {
    Object.assign(this, { name, x, y, r, out, open, deep, z, exit, hood, clear, balls: [], fire: 0 });
  }
  catch(b, world) {
    b.vx = b.vy = b.vz = b.wx = b.wy = b.wz = 0;
    b.phase = 'fall';
    b.clock = 0;
    b.track = null;
    this.balls.push(b);
    world.emit('hole', { name: this.name, hole: this, ball: b, x: this.x, y: this.y, strength: 1 });
  }
  /** Relève la bille après `delay` secondes. */
  eject(b, delay = 0) {
    b.phase = 'wait';
    b.clock = delay;
  }
  /** Conduit vers `to`, parcouru en `time` secondes ; elle en ressort `after` secondes plus tard. */
  send(b, to, time = 0.8, after = 0.3) {
    this.balls = this.balls.filter((o) => o !== b);
    b.held = to;
    to.balls.push(b);
    b.phase = 'wait';
    b.clock = time + after;
    b.x = to.x;
    b.y = to.y;
    b.z = to.z - 0.05;
  }
  step(b, dt, world) {
    this.fire = Math.max(0, this.fire - dt / 0.15);
    b.clock -= dt;
    if (b.phase === 'fall') {
      b.x += (this.x - b.x) * Math.min(1, dt * 40);
      b.y += (this.y - b.y) * Math.min(1, dt * 40);
      b.z = Math.max(this.z - 0.05, b.z - 0.9 * dt);
    } else if (b.phase === 'wait' && b.clock <= 0) {
      // Une seule bille à la fois devant la sortie.
      if (world.balls.some((o) => o !== b && !o.held && o.deep === this.deep && o.z < this.z + 0.04 && Math.hypot(o.x - this.x, o.y - this.y) < 0.034)) return void (b.clock = 0.2);
      if (this.clear && !this.clear()) return;
      b.phase = 'lift';
      this.fire = 1;
      world.emit('kick', { name: this.name, x: this.x, y: this.y, strength: 1 });
    } else if (b.phase === 'lift') {
      // `exit` : éjecteur vertical, qui monte la bille jusqu'à l'entrée d'un rail.
      b.z += (this.exit ? 2.4 : 1.1) * dt;
      b.deep = this.deep;
      if (b.z < (this.exit ? this.exit.z : this.z + 0.0137)) return;
      this.balls = this.balls.filter((o) => o !== b);
      b.held = null;
      b.vx = this.out[0];
      b.vy = this.out[1];
      b.vz = 0.25;
      if (this.exit) [b.vx, b.vy, b.vz] = this.exit.v;
      if (this.exit?.at) [b.x, b.y] = this.exit.at;
      world.emit('out', { name: this.name, hole: this, ball: b });
    }
  }
}

/** Cible tombante : elle s'abaisse d'un cran quand on la frappe, un solénoïde relève la rangée. */
export function dropTarget(a, b, { name, z = 0, ...extra }) {
  const s = new Wall(a, b, { z0: z, z1: z + 0.028, r: 0.0015, material: 'target', name, down: false, drop: 0, moving: true, ...extra });
  const ux = b[0] - a[0], uy = b[1] - a[1], ll = ux * ux + uy * uy, flat = z === 0 && Math.abs(ux) > Math.abs(uy);
  let behind = 0;
  s.step = (dt, world) => {
    // Une bille qui dort contre son dos la fait tomber : le champ de tir ne garde rien.
    if (flat && !s.down && world) {
      const asleep = world.balls.some((o) => { if (o.held || o.captive || o.deep || o.z > 0.03 || o.speed > 0.03) return false; const t = ((o.x - a[0]) * ux + (o.y - a[1]) * uy) / ll, h = o.y - a[1] - Math.max(0, Math.min(1, t)) * uy; return t > -0.2 && t < 1.2 && h > 0.004 && h < 0.022; });
      behind = asleep ? behind + dt : 0;
      if (behind > 0.6) { behind = 0; s.down = true; world.emit('drop', { name, shape: s, strength: 0.4, x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }); }
    }
    // Elle ne remonte pas sous une bille.
    if (!s.down && s.drop > 0.3 && world?.balls.some((o) => { const ux = b[0] - a[0], uy = b[1] - a[1], t = Math.max(0, Math.min(1, ((o.x - a[0]) * ux + (o.y - a[1]) * uy) / (ux * ux + uy * uy))); return Math.abs(o.z - 0.0135 - z) < 0.03 && Math.hypot(o.x - a[0] - t * ux, o.y - a[1] - t * uy) < 0.0155; })) return;
    s.drop += Math.sign((s.down ? 1 : 0) - s.drop) * Math.min(Math.abs((s.down ? 1 : 0) - s.drop), dt / (s.down ? 0.05 : 0.09));
    s.on = s.drop < 0.35;
  };
  s.onHit = (ball, c, hard, world) => {
    if (s.down || hard < 0.12) return;
    s.down = true;
    world.emit('drop', { name, shape: s, strength: hard, ball, x: ball.x, y: ball.y });
  };
  return s;
}

/** Tourniquet : une plaque sur un fil en travers d'un couloir, que la bille fait tourner au passage. */
export class Spinner {
  constructor({ name, x, y, half }) {
    Object.assign(this, { name, x, y, half, angle: 0, omega: 0, turns: 0 });
  }
  step(dt, world) {
    for (const b of world.balls)
      if (!b.held && !b.deep && b.z < 0.03 && Math.abs(b.y - this.y) < 0.012 && Math.abs(b.x - this.x) < this.half) this.omega = b.vy / 0.014;
    this.omega -= (this.omega * 0.75 + 9 * Math.sin(this.angle)) * dt;
    this.angle += this.omega * dt;
    const n = Math.floor(this.angle / Math.PI + 0.5);
    if (n !== this.turns) {
      this.turns = n;
      world.emit('spin', { name: this.name, x: this.x, y: this.y, strength: 0.5 });
    }
  }
}

/**
 * Grande roue : elle tourne sans arrêt. Une bille tombée à son pied attend la prochaine nacelle, monte avec elle,
 * et en est chassée en passant l'angle `drop`. Plan de la roue : vertical, le long de x.
 */
export class Wheel {
  constructor({ name, x, y, z, radius, cabins = 8, speed = 0.9, drop = Math.PI * 0.86, out = [-0.5, 0, 0] }) {
    Object.assign(this, { name, x, y, z, radius, cabins, speed, drop, out, angle: 0, balls: [], deep: false, fire: 0, taken: new Map() });
  }
  turn(dt) {
    this.angle += this.speed * dt;
  }
  /** Position de la nacelle qui a l'angle a (0 : en bas, croissant dans le sens de la montée). */
  spot(a) {
    return [this.x - this.radius * Math.sin(a), this.y, this.z - this.radius * Math.cos(a)];
  }
  take(b) {
    b.held?.balls && (b.held.balls = b.held.balls.filter((o) => o !== b));
    b.held = this;
    b.phase = 'queue';
    b.deep = false;
    this.balls.push(b);
  }
  step(b, dt, world) {
    const pitch = (2 * Math.PI) / this.cabins;
    if (b.phase === 'queue') {
      // La prochaine nacelle libre arrive dans un dixième de seconde : le doigt pousse la bille vers elle.
      const lead = 0.1 * this.speed, k = Math.ceil((this.angle + 1e-9) / pitch);
      const id = ((-k % this.cabins) + this.cabins) % this.cabins;
      [b.x, b.y, b.z] = [this.x, this.y, -0.05];
      if (k * pitch - this.angle > lead || k * pitch - this.angle < lead * 0.9 || [...this.taken.values()].includes(id)) return;
      this.taken.set(b, id);
      b.phase = 'rise';
      b.start = k * pitch;
      world.emit('kick', { name: this.name, x: this.x, y: this.y, strength: 0.6 });
      return;
    }
    const a = this.angle - b.start;
    if (b.phase === 'rise') {
      b.z = this.spot(0)[2] + (a / (0.1 * this.speed)) * (this.spot(0)[2] + 0.05);
      if (a < 0) return;
      b.phase = 'ride';
      world.emit('board', { name: this.name, ball: b, x: this.x, y: this.y, strength: 1 });
    }
    [b.x, b.y, b.z] = this.spot(a);
    // `stay` : gardée à bord, elle refait un tour. Une nacelle ne lâche sa bille qu'au passage du point de sortie.
    const lap = a % (2 * Math.PI);
    if (b.stay || a < this.drop || lap < this.drop || lap > this.drop + 0.03) return;
    this.taken.delete(b);
    this.balls = this.balls.filter((o) => o !== b);
    b.held = null;
    [b.vx, b.vy, b.vz] = this.out;
    b.wx = b.wy = b.wz = 0;
    world.emit('out', { name: this.name, hole: this, ball: b });
  }
}

/** Balancier : une lentille pesante qui oscille en travers d'un tir. */
export function pendulum(shape, { x, y, swing, period }) {
  shape.phase = 0;
  shape.gain = 1; // amplitude voulue (0 : arrêté sur le côté)
  shape.amp = 1;
  shape.step = (dt) => {
    shape.phase += (2 * Math.PI * dt) / period;
    shape.amp += (shape.gain - shape.amp) * Math.min(1, dt * 2);
    const nx = x + swing * shape.amp * Math.sin(shape.phase) + (1 - shape.amp) * swing;
    shape.vx = (nx - shape.x) / dt;
    shape.x = nx;
    shape.y = y;
  };
  return shape;
}

/** Grue de quai : elle hisse une bille, tourne sa flèche, et la dépose au point `drop` (sur un rail). */
export class Crane {
  constructor({ name, x, y, z, pick, drop, wait = 0.9 }) {
    Object.assign(this, { name, x, y, z, pick, drop, wait, balls: [], deep: false, fire: 0, clock: 0 });
    const polar = (p) => [Math.atan2(p[1] - y, p[0] - x), Math.hypot(p[0] - x, p[1] - y)];
    this.from = polar(pick);
    this.to = polar(drop);
    [this.angle, this.reach] = this.from;
    this.hook = z - 0.03;
  }
  take(b) {
    b.held?.balls && (b.held.balls = b.held.balls.filter((o) => o !== b));
    b.held = this;
    b.deep = false;
    [b.x, b.y] = this.pick;
    b.z = this.pick[2] - 0.09;
    this.balls.push(b);
    if (this.balls.length === 1) this.clock = -this.wait;
  }
  step(b, dt, world) {
    if (b !== this.balls[0]) return;
    const t = (this.clock += dt), soft = (a, c) => { const u = Math.min(1, Math.max(0, (t - a) / (c - a))); return u * u * (3 - 2 * u); };
    const high = this.z - 0.05;
    const down = soft(-this.wait, -0.15), up = soft(0, 0.8), turn = soft(0.6, 2), low = soft(2, 2.5);
    this.angle = this.from[0] + (this.to[0] - this.from[0]) * turn;
    this.reach = this.from[1] + (this.to[1] - this.from[1]) * turn;
    // Le crochet descend chercher la bille, puis la porte.
    const rest = this.z - 0.03;
    this.hook = t < 0 ? rest + (this.pick[2] - rest) * down : this.pick[2] + (high - this.pick[2]) * up + (this.drop[2] - high) * low;
    b.x = this.x + this.reach * Math.cos(this.angle);
    b.y = this.y + this.reach * Math.sin(this.angle);
    if (t >= 0) b.z = this.hook;
    else b.z = this.pick[2] - 0.09 * (1 - down);
    if (t < 2.55) return;
    this.balls.shift();
    this.clock = -this.wait - 0.4;
    b.held = null;
    b.vx = b.vy = b.wx = b.wy = b.wz = 0;
    b.vz = -0.05;
    world.emit('out', { name: this.name, hole: this, ball: b });
  }
  /** Au repos, la flèche revient au-dessus de la cale. */
  idle(dt) {
    if (this.balls.length) return;
    const k = 1 - Math.exp(-dt * 2);
    this.angle += (this.from[0] - this.angle) * k;
    this.reach += (this.from[1] - this.reach) * k;
    this.hook += (this.z - 0.03 - this.hook) * k;
  }
}

/** Stand de tir : des silhouettes défilent sur une chaîne, et basculent quand la bille les frappe. */
export function gallery({ name, x0, x1, y, n = 4, speed = 0.05, r = 0.0115 }) {
  const loop = 2 * (x1 - x0);
  return Array.from({ length: n }, (_, i) => {
    const s = new Mover({ x: x0, y, r, z1: 0.032, reach: [x1 - x0, 0.004], material: 'target', name, index: i, fall: 0, down: false, at: (i * loop) / n });
    s.step = (dt) => {
      s.at = (s.at + s.owner.pace * speed * dt) % loop;
      const front = s.at < x1 - x0;
      if (!front) s.down = false; // elle se redresse sous le comptoir
      s.fall += Math.sign((s.down ? 1 : 0) - s.fall) * Math.min(Math.abs((s.down ? 1 : 0) - s.fall), dt / 0.09);
      s.x = x0 + (front ? s.at : loop - s.at);
      s.vx = s.owner.pace * speed * (front ? 1 : -1);
      s.front = front;
      s.on = front && s.fall < 0.4;
    };
    s.onHit = (b, c, hard, world) => {
      if (s.down || hard < 0.15) return;
      s.down = true;
      world.emit('duck', { name, shape: s, strength: hard, x: b.x, y: b.y });
    };
    return s;
  });
}
