// Formes fixes ou mobiles que la bille peut toucher. `query(x, y, z, R, c)` remplit le contact `c`
// (normale vers la bille, enfoncement, vitesse de la surface) et renvoie vrai s'il y a contact.
// Repère de la table (m) : x vers la droite, y vers le fond, z au-dessus du plateau.

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

function touch(c, dx, dy, dz, reach) {
  const d2 = dx * dx + dy * dy + dz * dz;
  if (d2 >= reach * reach || d2 < 1e-16) return false;
  const d = Math.sqrt(d2);
  c.nx = dx / d;
  c.ny = dy / d;
  c.nz = dz / d;
  c.depth = reach - d;
  return true;
}

class Shape {
  constructor(material, extra) {
    this.material = material;
    this.on = true;
    Object.assign(this, extra);
  }
}

/** Paroi verticale de a à b, entre z0 et z1, à bords ronds de rayon r (a = b : un poteau). */
export class Wall extends Shape {
  constructor(a, b, { z0 = 0, z1 = 0.03, r = 0.001, material = 'metal', ...extra } = {}) {
    super(material, extra);
    Object.assign(this, { ax: a[0], ay: a[1], ux: b[0] - a[0], uy: b[1] - a[1], z0, z1, r });
    this.l2 = this.ux * this.ux + this.uy * this.uy;
    const m = r;
    this.box = [Math.min(a[0], b[0]) - m, Math.min(a[1], b[1]) - m, Math.max(a[0], b[0]) + m, Math.max(a[1], b[1]) + m];
  }
  query(x, y, z, R, c) {
    const t = this.l2 > 0 ? clamp(((x - this.ax) * this.ux + (y - this.ay) * this.uy) / this.l2, 0, 1) : 0;
    c.t = t;
    return touch(c, x - this.ax - t * this.ux, y - this.ay - t * this.uy, z - clamp(z, this.z0, this.z1), R + this.r);
  }
}

/** Paroi verticale en arc de cercle, du même côté de l'angle a0 à a1 (a1 > a0) : pas de facettes. */
export class Arc extends Shape {
  constructor(center, radius, a0, a1, { z0 = 0, z1 = 0.03, r = 0.001, material = 'metal', ...extra } = {}) {
    super(material, extra);
    Object.assign(this, { cx: center[0], cy: center[1], radius, a0, a1, z0, z1, r });
    const m = radius + r;
    this.box = [center[0] - m, center[1] - m, center[0] + m, center[1] + m];
  }
  query(x, y, z, R, c) {
    const mid = (this.a0 + this.a1) / 2;
    let a = Math.atan2(y - this.cy, x - this.cx);
    a = clamp(mid + Math.atan2(Math.sin(a - mid), Math.cos(a - mid)), this.a0, this.a1);
    return touch(c, x - this.cx - this.radius * Math.cos(a), y - this.cy - this.radius * Math.sin(a), z - clamp(z, this.z0, this.z1), R + this.r);
  }
}

/** Jonc entre deux points de l'espace : élastique tendu, fil d'acier. */
export class Rod extends Shape {
  constructor(a, b, { r = 0.004, material = 'rubber', ...extra } = {}) {
    super(material, extra);
    Object.assign(this, { a, u: [b[0] - a[0], b[1] - a[1], b[2] - a[2]], r });
    this.l2 = this.u[0] ** 2 + this.u[1] ** 2 + this.u[2] ** 2;
    this.box = [Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r];
  }
  query(x, y, z, R, c) {
    const { a, u } = this;
    const t = clamp(((x - a[0]) * u[0] + (y - a[1]) * u[1] + (z - a[2]) * u[2]) / this.l2, 0, 1);
    c.t = t;
    return touch(c, x - a[0] - t * u[0], y - a[1] - t * u[1], z - a[2] - t * u[2], R + this.r);
  }
}

/**
 * Batteur : fût conique en caoutchouc sur un axe, poussé par une bobine, rappelé par un ressort. La bille et lui
 * s'échangent leur élan : il ralentit quand il la lance et cède quand elle le frappe.
 */
export class Flipper extends Shape {
  constructor({ pivot, side, rest = -30, up = 24, length = 0.0705, r0 = 0.0115, r1 = 0.0068, height = 0.024, z = 0, inertia = 2.6e-4, power = 1.32, hold = 0.8, spring = 0.2, ...extra }) {
    super('flipper', extra);
    const rad = Math.PI / 180;
    Object.assign(this, { px: pivot[0], py: pivot[1], side, length, r0, r1, z0: z, z1: z + height });
    this.rest = rest * rad;
    this.stop = up * rad;
    this.angle = this.rest; // au-dessus de l'horizontale, vers la pointe
    this.omega = 0;
    this.pressed = false;
    this.current = 0; // courant de la bobine, 0..1
    this.held = false; // course finie : la bobine passe en maintien
    this.inertia = inertia; // fût, axe, biellette et noyau ramenés à l'axe (kg·m²)
    this.braced = 9; // noyau collé au fond de la bobine : ce qu'il faut en plus pour l'en arracher
    this.power = power; // couple de la bobine à pleine puissance (N·m)
    this.hold = hold; // couple de maintien
    this.spring = spring; // rappel
    const b = (r0 - r1) / length;
    this.b = b;
    this.k = Math.sqrt(1 - b * b);
    const m = length + r0;
    this.box = [this.px - m, this.py - m, this.px + m, this.py + m];
    this.moving = true;
  }
  /** Avance d'un pas. Renvoie la vitesse du choc sur une butée (0 sinon). */
  step(dt) {
    this.current += ((this.pressed ? 1 : 0) - this.current) * Math.min(1, dt / (this.pressed ? 0.0035 : 0.003));
    if (!this.pressed || this.angle < this.stop - 0.14) this.held = false; // le contact de fin de course se rouvre
    const torque = this.current * (this.held ? this.hold : this.power) - this.spring;
    this.omega += (torque / this.inertia) * dt;
    this.angle += this.omega * dt;
    let knock = 0;
    if (this.angle >= this.stop) {
      this.held = true;
      this.angle = this.stop;
      if (this.omega > 0) {
        knock = this.omega;
        this.omega = this.omega > 1.5 ? -0.22 * this.omega : 0;
      }
    } else if (this.angle <= this.rest) {
      this.angle = this.rest;
      if (this.omega < 0) {
        knock = -this.omega;
        this.omega = this.omega < -1.5 ? -0.18 * this.omega : 0;
      }
    }
    return knock;
  }
  query(x, y, z, R, c) {
    if (z > this.z1 + R || z < this.z0 - R) return false;
    const s = this.side; // 1 : batteur gauche (pointe vers la droite), -1 : droit
    const ca = Math.cos(this.angle);
    const sa = Math.sin(this.angle);
    const dx = (x - this.px) * s;
    const dy = y - this.py;
    const along = dx * ca + dy * sa;
    let across = -dx * sa + dy * ca;
    const flip = across < 0 ? -1 : 1;
    across *= flip;
    const { length: L, r0, r1, b, k } = this;
    const q = -b * across + k * along;
    let nl; // normale le long du fût
    let nw; // et en travers
    let d;
    if (q < 0) {
      const h = Math.hypot(along, across);
      d = h - r0;
      nl = along / h;
      nw = across / h;
    } else if (q > k * L) {
      const h = Math.hypot(along - L, across);
      d = h - r1;
      nl = (along - L) / h;
      nw = across / h;
    } else {
      nl = b;
      nw = k;
      d = across * k + along * b - r0;
    }
    if (d >= R) return false;
    nw *= flip;
    if (z > this.z1) {
      // Au-dessus du fût : la bille roule sur sa tranche.
      const dz = z - this.z1;
      const h = Math.hypot(Math.max(d, 0), dz);
      if (h >= R || h < 1e-9) return false;
      const w = Math.max(d, 0) / h;
      c.nx = s * (nl * ca - nw * sa) * w;
      c.ny = (nl * sa + nw * ca) * w;
      c.nz = dz / h;
      c.depth = R - h;
    } else {
      c.nx = s * (nl * ca - nw * sa);
      c.ny = nl * sa + nw * ca;
      c.nz = 0;
      c.depth = R - d;
    }
    c.t = clamp(along / L, 0, 1);
    c.body = this;
    return true;
  }
  /** Bras de levier d'une poussée (fx, fy) au point (x, y), dans le sens qui lève le batteur. */
  lever(x, y, fx, fy) {
    return this.side * ((x - this.px) * fy - (y - this.py) * fx);
  }
  /** Inverse de l'inertie, vue d'une poussée qui le fait tourner dans le sens `way` : nulle contre une butée. */
  give(way) {
    if (way < 0 && this.angle <= this.rest + 1e-6) return 0;
    if (way > 0 && this.angle >= this.stop - 1e-6) return 0;
    return 1 / (this.inertia * (way < 0 && this.pressed && this.held && Math.abs(this.omega) < 4 ? this.braced : 1));
  }
}

/** Lance-bille : un poussoir qu'on tire contre son ressort. */
export class Plunger extends Shape {
  constructor({ x, y, r = 0.007, travel = 0.034, speed = 2.95, ...extra }) {
    super('metal', extra);
    Object.assign(this, { x, y0: y, y, r, travel, vy: 0, pull: 0, holding: false, auto: 0 });
    this.w = speed / travel; // pulsation du ressort
    this.box = [x - 0.012, y - travel - 0.012, x + 0.012, y + 0.02];
    this.moving = true;
  }
  release() {
    this.holding = false;
  }
  step(dt) {
    if (this.auto > 0) {
      this.auto -= dt;
      this.holding = this.auto > 0;
    }
    if (this.holding) {
      this.pull = Math.min(1, this.pull + dt / 0.85);
      this.vy = 0;
      this.y = this.y0 - this.travel * this.pull;
      return;
    }
    this.pull = 0;
    if (this.y < this.y0 || this.vy !== 0) {
      this.vy += this.w * this.w * (this.y0 - this.y) * dt;
      this.y += this.vy * dt;
      if (this.y >= this.y0) {
        this.y = this.y0;
        this.vy = 0;
      }
    }
  }
  query(x, y, z, R, c) {
    if (!touch(c, x - this.x, y - this.y, z - 0.0135, R + this.r)) return false;
    c.vy = this.vy;
    return true;
  }
}

/** Cylindre qui se déplace (balancier, canard de tir) : le mécanisme fixe x, y et la vitesse. */
export class Mover extends Shape {
  constructor({ x, y, r, z0 = 0, z1 = 0.034, reach = [0.1, 0.02], material = 'metal', ...extra }) {
    super(material, extra);
    Object.assign(this, { x, y, r, z0, z1, vx: 0, vy: 0, moving: true });
    this.box = [x - reach[0] - r, y - reach[1] - r, x + reach[0] + r, y + reach[1] + r];
  }
  query(x, y, z, R, c) {
    if (!touch(c, x - this.x, y - this.y, z - clamp(z, this.z0, this.z1), R + this.r)) return false;
    c.vx = this.vx;
    c.vy = this.vy;
    return true;
  }
}

/** Entonnoir : une surface de révolution, de plus en plus raide vers son trou, et un rebord. */
export class Bowl extends Shape {
  constructor({ x, y, z, r0, r1, depth, rim = 0.016, notch = null, material = 'bowl', ...extra }) {
    super(material, extra);
    Object.assign(this, { x, y, z, r0, r1, depth, rim, notch, moving: true });
    this.box = [x - r1, y - r1, x + r1, y + r1];
    this.k = depth / (1 / r0 - 1 / r1);
  }
  /** Hauteur au rayon r : un puits de gravité (en 1/r). */
  height(r) {
    const q = Math.max(this.r0, r);
    return this.z - this.k * (1 / q - 1 / this.r1);
  }
  query(x, y, z, R, c) {
    const dx = x - this.x, dy = y - this.y, r = Math.hypot(dx, dy);
    if (r > this.r1 + R || r < 1e-6) return false;
    const ux = dx / r, uy = dy / r;
    // Rebord intérieur.
    // `notch` : { angle, half, rim } — le bord est plus bas là où la rampe arrive par-dessus.
    const gap = this.notch && Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - this.notch.angle), Math.cos(Math.atan2(dy, dx) - this.notch.angle))) < this.notch.half;
    if (r > this.r1 - R && r <= this.r1 && z < this.z + (gap ? this.notch.rim : this.rim)) {
      const wall = R - (this.r1 - r);
      const floor = z - this.z;
      if (floor > R * 0.8 || wall > R - floor) {
        c.nx = -ux; c.ny = -uy; c.nz = 0; c.depth = Math.min(wall, 0.0006);
        return true;
      }
    }
    if (r > this.r1) return false;
    if (r < this.r0) return touch(c, dx - ux * this.r0, dy - uy * this.r0, z - this.height(this.r0), R);
    // Point le plus proche du profil, par deux corrections.
    let q = r;
    for (let i = 0; i < 3; i++) {
      const h = this.height(q), s = this.k / (q * q);
      q = clamp(q + (r - q + (z - h) * s) / (1 + s * s), this.r0, this.r1);
    }
    const h = this.height(q);
    if (z < h - 0.004) return false;
    const er = r - q, ez = z - h, d = Math.hypot(er, ez);
    if (d >= R || d < 1e-9) return false;
    c.nx = (ux * er) / d; c.ny = (uy * er) / d; c.nz = ez / d; c.depth = R - d;
    return true;
  }
}
