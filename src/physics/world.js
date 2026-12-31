// Moteur de la bille : pas fixe de 1/4000 s. À 5 m/s elle avance de 1,25 mm par pas, moins du dixième de son
// rayon : rien ne peut être traversé, et l'instant d'un choc est juste au quart de milliseconde.
// Aucune dépendance, aucun hasard : les mêmes appuis aux mêmes pas donnent la même partie.

import { MATERIALS, STEEL } from './materials.js';

export const RADIUS = 0.0135;
export const MASS = 0.08;
export const DT = 1 / 4000;
const G = 9.81;
const INV_M = 1 / MASS;
const INV_I = 1 / (0.4 * MASS * RADIUS * RADIUS);
const ROLL = 0.00003; // (m) bras de la résistance au roulement, acier sur bois verni
const PIVOT = 0.0004; // (m) rayon de la petite tache de contact, qui freine la toupie
const CELL = 0.02;
const REST = 0.03; // (m/s) sous cette vitesse d'approche, pas de rebond
const ITERATIONS = 5;

const contact = () => ({ nx: 0, ny: 0, nz: 0, depth: 0, vx: 0, vy: 0, vz: 0, t: 0, body: null, shape: null, material: null, jn: 0, jx: 0, jy: 0, jz: 0, target: 0, tx: 0, ty: 0, tz: 0, vn0: 0, mu: 0, mn: 0 });

export class Ball {
  constructor(id, x, y, z = RADIUS) {
    Object.assign(this, { id, x, y, z, vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0 });
    this.q = [0, 0, 0, 1]; // orientation, pour l'image
    this.track = null; // rampe où elle se trouve
    this.at = -1; // et son rang sur l'axe
    this.contacts = 0;
    this.floor = false;
    this.inside = new Set(); // capteurs qu'elle couvre
    this.still = 0;
    this.deep = false; // à l'étage des Abysses, sous le plateau
    this.held = null; // prise par un mécanisme (trou, ascenseur) : elle ne bouge que par lui
    this.captive = false;
    this.branch = null;
  }
  get speed() {
    return Math.hypot(this.vx, this.vy, this.vz);
  }
}

const HOOD = 260; // (1/s) freinage dans la hotte d'un trou : 3 m/s s'éteignent en un peu plus d'un centimètre
const FLARE = 0.085, LEAN = 0.6; // évasement devant une rampe : (m) de long, et (m/s) dont il dévie une bille au plus
export class World {
  constructor(table) {
    Object.assign(this, { table, width: table.width, height: table.height, time: 0, balls: [], events: [], nextId: 1 });
    this.setSlope(table.slope ?? 6.5);
    Object.assign(this, { gx: 0, ease: 1 }); // roulis, et part de la pente qui agit encore
    this.shapes = table.shapes;
    this.tracks = table.tracks;
    this.sensors = table.sensors;
    // Bouches des rampes : le bois y est creusé en entonnoir, une bille qui arrive presque droit y est ramenée dans l'axe.
    this.mouths = table.tracks.filter((t) => t.p[2] < 0.004 && t.t[1] > 0.6).map((t) => ({ track: t, x: t.p[0], y: t.p[1], tx: t.t[0], ty: t.t[1], reach: Math.min(0.031, t.half + 0.014) }));
    this.flippers = table.flippers;
    this.plunger = table.plunger;
    this.holes = table.holes ?? [];
    this.magnets = table.magnets ?? [];
    this.discs = table.discs ?? []; // disques tournants, à fleur de plateau
    this.decks = table.decks ?? []; // plateaux surélevés : { x0, x1, y0, y1, z }
    this.under = table.under ?? null; // plancher inférieur : { z }
    // Meuble : il glisse un peu quand on le pousse, et le pendule de tilt suit.
    this.cab = { x: 0, y: 0, vx: 0, vy: 0, fx: 0, fy: 0, left: 0 };
    this.bob = { x: 0, y: 0, vx: 0, vy: 0, cool: 0 };
    this.unrest = 0; // secousses récentes, qui s'oublient en deux secondes
    this.pool = Array.from({ length: 48 }, contact);
    this.buildGrid();
  }

  setSlope(deg) {
    this.gy = -G * Math.sin((deg * Math.PI) / 180);
    this.gz = -G * Math.cos((deg * Math.PI) / 180);
  }

  buildGrid() {
    this.cols = Math.ceil(this.width / CELL) + 4;
    this.rows = Math.ceil(this.height / CELL) + 4;
    this.grid = Array.from({ length: this.cols * this.rows }, () => ({ shapes: [], tracks: [] }));
    const pad = RADIUS + 0.004;
    const each = (box, fn) => {
      const [x0, y0, x1, y1] = [box[0] - pad, box[1] - pad, box[2] + pad, box[3] + pad].map((v) => Math.floor(v / CELL) + 2);
      for (let r = Math.max(0, y0); r <= Math.min(this.rows - 1, y1); r++) for (let c = Math.max(0, x0); c <= Math.min(this.cols - 1, x1); c++) fn(this.grid[r * this.cols + c], (c - 2) * CELL, (r - 2) * CELL);
    };
    const probe = contact();
    for (const s of [...this.shapes, ...this.flippers, this.plunger])
      each(s.box, (cell, x, y) => {
        // Les longues parois ne vont que dans les cases qu'elles frôlent vraiment.
        if (!s.moving && s.z0 !== undefined && !s.query(x + CELL / 2, y + CELL / 2, (s.z0 + s.z1) / 2, RADIUS + CELL, probe)) {
          const near = [[0, 0], [CELL, 0], [0, CELL], [CELL, CELL]].some(([a, b]) => s.query(x + a, y + b, (s.z0 + s.z1) / 2, RADIUS + CELL, probe));
          if (!near) return;
        }
        cell.shapes.push(s);
      });
    for (const t of this.tracks) {
      const reach = t.half + RADIUS + 0.006;
      each(t.box, (cell, x, y) => {
        let lo = Infinity;
        let hi = -1;
        for (let i = 0; i < t.n; i++) {
          const dx = Math.max(x - t.p[3 * i], 0, t.p[3 * i] - x - CELL);
          const dy = Math.max(y - t.p[3 * i + 1], 0, t.p[3 * i + 1] - y - CELL);
          if (dx * dx + dy * dy > reach * reach) continue;
          lo = Math.min(lo, i);
          hi = i;
        }
        if (hi >= 0) cell.tracks.push({ track: t, lo, hi });
      });
    }
  }

  addBall(x, y, z) {
    const b = new Ball(this.nextId++, x, y, z);
    this.balls.push(b);
    return b;
  }
  removeBall(b) {
    this.balls = this.balls.filter((o) => o !== b);
  }

  /** Pousse le meuble (direction, 1 = une bonne claque). */
  nudge(dx, dy) {
    this.cab.fx = dx;
    this.cab.fy = dy;
    this.cab.left = 0.03;
    this.unrest += Math.hypot(dx, dy);
    this.emit('shove', { strength: 1 });
  }

  emit(type, data) {
    this.events.push({ type, time: this.time, ...data });
  }

  /** Avance jusqu'à l'instant `t` (s), par pas entiers. */
  advance(t) {
    while (this.time + DT <= t + 1e-9) this.step();
  }

  step() {
    this.time = Math.round(this.time / DT + 1) * DT;
    const [ax, ay] = this.stepCabinet();
    for (const f of this.flippers) {
      if (f.pressed && !f.was) this.emit('coil', { flipper: f });
      f.was = f.pressed;
      const knock = f.step(DT);
      if (knock > 3) this.emit('stop', { flipper: f, up: f.angle > 0, strength: knock });
    }
    this.plunger.step(DT);
    for (const s of this.shapes) s.step?.(DT, this);
    for (const b of this.balls) if (b.held) b.held.step(b, DT, this);
    else this.stepBall(b, ax, ay);
    for (let i = 0; i < this.balls.length; i++) for (let j = i + 1; j < this.balls.length; j++) this.collide(this.balls[i], this.balls[j]);
  }

  stepCabinet() {
    const { cab, bob } = this;
    const push = cab.left > 0 ? 26 * Math.sin((Math.PI * cab.left) / 0.03) : 0; // (m/s²)
    if (cab.left > 0) cab.left -= DT;
    const k = 2600; // pieds et sol : environ 8 oscillations par seconde
    const c = 38;
    const ax = push * cab.fx - k * cab.x - c * cab.vx;
    const ay = push * cab.fy - k * cab.y - c * cab.vy;
    cab.vx += ax * DT;
    cab.vy += ay * DT;
    cab.x += cab.vx * DT;
    cab.y += cab.vy * DT;
    // Pendule : 12 cm, amorti ; son anneau est à 9 mm.
    for (const [p, v, a] of [['x', 'vx', ax], ['y', 'vy', ay]]) {
      bob[v] += (-a - 82 * bob[p] - 1.1 * bob[v]) * DT;
      bob[p] += bob[v] * DT;
    }
    bob.cool -= DT;
    this.unrest *= 1 - DT / 1.1;
    // Le pendule touche son anneau : choc très fort, ou secousses trop rapprochées pour qu'il se calme.
    if (bob.cool <= 0 && (Math.hypot(bob.x, bob.y) > 0.0088 || this.unrest > 2.1)) {
      bob.cool = 1;
      this.emit('tilt', {});
    }
    return [ax, ay];
  }

  stepBall(b, ax, ay) {
    b.vx += (this.gx - ax) * DT;
    b.vy += (this.gy * this.ease - ay) * DT;
    b.vz += this.gz * DT;
    for (const m of this.magnets) {
      // Aimant sous le plateau : fort au-dessus de lui, presque rien à trois centimètres.
      if (!m.power || b.z > 0.03 || b.deep || (m.only && m.only !== b)) continue;
      const dx = m.x - b.x, dy = m.y - b.y, d2 = dx * dx + dy * dy;
      if (d2 > 0.0036) continue;
      const k = (m.power * 0.011) / (0.0002 + d2);
      b.vx += (k * dx - 9 * m.power * b.vx) * DT;
      b.vy += (k * dy - 9 * m.power * b.vy) * DT;
    }
    if (b.vy > 0.8 && b.z < 0.02 && !b.deep && !b.track)
      for (const m of this.mouths) {
        const dx = b.x - m.x, dy = b.y - m.y, along = dx * m.tx + dy * m.ty, side = dx * m.ty - dy * m.tx;
        if (!m.track.on || along > 0.004 || along < -FLARE || Math.abs(side) > m.reach) continue;
        const ahead = b.vx * m.tx + b.vy * m.ty, across = b.vx * m.ty - b.vy * m.tx;
        if (ahead < 0.8 || Math.abs(side - (across * along) / ahead) > m.reach) continue; // elle allait ailleurs
        const aim = Math.max(-LEAN, Math.min(LEAN, (-side * ahead) / (0.012 - along))), push = (aim - across) * Math.min(1, 160 * DT);
        b.vx += push * m.ty;
        b.vy -= push * m.tx;
      }
    b.x += b.vx * DT;
    b.y += b.vy * DT;
    b.z += b.vz * DT;

    const n = this.gather(b);
    b.contacts = n;
    b.floor = false;
    for (let i = 0; i < n; i++) this.prepare(b, this.pool[i]);
    for (let k = 0; k < ITERATIONS; k++) for (let i = 0; i < n; i++) this.solve(b, this.pool[i]);
    for (let i = 0; i < n; i++) this.finish(b, this.pool[i]);

    // Rotation de l'image.
    const [qx, qy, qz, qw] = b.q;
    const h = DT / 2;
    const q = [qx + h * (b.wx * qw + b.wy * qz - b.wz * qy), qy + h * (b.wy * qw + b.wz * qx - b.wx * qz), qz + h * (b.wz * qw + b.wx * qy - b.wy * qx), qw - h * (b.wx * qx + b.wy * qy + b.wz * qz)];
    const l = Math.hypot(...q);
    for (let i = 0; i < 4; i++) b.q[i] = q[i] / l;
    this.sense(b);
  }

  gather(b) {
    const R = RADIUS;
    let n = 0;
    const { pool } = this;
    const fresh = () => {
      const c = pool[n++];
      c.vx = c.vy = c.vz = 0;
      c.body = null;
      return c;
    };
    const ground = b.deep ? this.under.z : 0;
    if (b.z < ground + R) this.floorContact(b, ground, fresh);
    for (const d of this.decks) {
      // Dessus d'un plateau surélevé, bord compris : la bille y roule, puis bascule dans le vide.
      if (b.z < d.z || b.z > d.z + R) continue;
      const qx = Math.max(d.x0, Math.min(d.x1, b.x)), qy = Math.max(d.y0, Math.min(d.y1, b.y));
      const ex = b.x - qx, ey = b.y - qy, ez = b.z - d.z, l = Math.hypot(ex, ey, ez);
      if (l >= R || l < 1e-9) continue;
      const c = fresh();
      c.nx = ex / l; c.ny = ey / l; c.nz = ez / l;
      c.depth = R - l;
      c.material = 'playfield';
      c.shape = d;
    }
    if (b.held) return n;
    const col = Math.floor(b.x / CELL) + 2;
    const row = Math.floor(b.y / CELL) + 2;
    b.track = null;
    b.at = -1;
    if (col < 0 || row < 0 || col >= this.cols || row >= this.rows) return n;
    const cell = this.grid[row * this.cols + col];
    for (const s of cell.shapes) {
      if (!s.on) continue;
      const c = pool[n];
      c.vx = c.vy = c.vz = 0;
      c.body = null;
      if (!s.query(b.x, b.y, b.z, R, c)) continue;
      if (s.oneWay && b.vx * s.oneWay[0] + b.vy * s.oneWay[1] > -0.001 && c.nx * s.oneWay[0] + c.ny * s.oneWay[1] < 0) continue;
      if (s.oneWay && c.nx * s.oneWay[0] + c.ny * s.oneWay[1] < 0) continue;
      c.material = s.material;
      c.shape = s;
      n++;
    }
    for (const { track, lo, hi } of cell.tracks) {
      if (!track.on || (track.branchOf && b.branch !== track)) continue;
      const before = n;
      const f = track.contacts(b.x, b.y, b.z, R, lo, hi, fresh);
      if (f < 0) continue;
      const over = b.z - track.p[3 * Math.min(track.n - 1, Math.round(f)) + 2];
      if (over > 0.004 && over < 0.045 && n > before) {
        b.track = track;
        b.at = f;
        if (track.branches && f > track.n - 9) b.branch = track.branches[track.route];
      }
    }
    return n;
  }

  /** Plateau, ou bord d'un trou : la bille y bascule d'elle-même, puis tombe dans le puits. */
  floorContact(b, ground, fresh) {
    if (!b.deep)
      for (const h of this.holes) {
        if (!h.open) continue;
        const dx = b.x - h.x, dy = b.y - h.y, d = Math.hypot(dx, dy);
        // La hotte : une tôle courbe derrière et au-dessus du trou. Une bille lancée à pleine vitesse s'y casse le nez et
        // retombe dedans, au lieu de sauter le trou et de rebondir sur le fond.
        if (h.hood && b.z < 0.03 && dy > -0.55 * h.r && dy < h.r + 0.016 && Math.abs(dx) < h.r + 0.008) {
          const slow = Math.exp(-HOOD * DT), pull = 9 * DT;
          b.vx = b.vx * slow - (dx / h.r) * pull;
          b.vy = b.vy * slow - (dy / h.r) * pull;
          b.wx *= slow; b.wy *= slow;
        }
        if (d >= h.r) continue;
        if (b.z < -0.016) {
          b.held = h;
          h.catch(b, this);
          return;
        }
        const k = d > 1e-6 ? 1 / d : 0;
        const side = h.r - d, up = Math.max(0, b.z);
        const l = Math.hypot(side, up);
        if (l < RADIUS && l > 1e-6) {
          const c = fresh();
          c.nx = (-dx * k * side) / l;
          c.ny = (-dy * k * side) / l;
          c.nz = up / l;
          c.depth = RADIUS - l;
          c.material = 'wood';
          c.shape = h;
        }
        return;
      }
    const c = fresh();
    c.nx = c.ny = 0;
    c.nz = 1;
    c.depth = ground + RADIUS - b.z;
    c.material = 'playfield';
    c.shape = null;
    if (b.deep) return;
    for (const d of this.discs) {
      const dx = b.x - d.x, dy = b.y - d.y;
      if (d.omega && dx * dx + dy * dy < d.r * d.r) {
        c.vx = -d.omega * dy;
        c.vy = d.omega * dx;
        c.material = 'rubber';
      }
    }
  }

  /** Vitesse, au point touché, de la bille par rapport à la surface. */
  relative(b, c, out) {
    const rx = -RADIUS * c.nx, ry = -RADIUS * c.ny, rz = -RADIUS * c.nz;
    out[0] = b.vx + b.wy * rz - b.wz * ry - c.vx;
    out[1] = b.vy + b.wz * rx - b.wx * rz - c.vy;
    out[2] = b.vz + b.wx * ry - b.wy * rx - c.vz;
    if (c.body) {
      const f = c.body;
      const w = f.omega * f.side;
      out[0] += w * (c.py - f.py);
      out[1] -= w * (c.px - f.px);
    }
    return out;
  }

  prepare(b, c) {
    c.jn = c.jx = c.jy = c.jz = 0;
    c.px = b.x - RADIUS * c.nx;
    c.py = b.y - RADIUS * c.ny;
    const v = this.relative(b, c, _v);
    const vn = v[0] * c.nx + v[1] * c.ny + v[2] * c.nz;
    c.vn0 = vn;
    const m = MATERIALS[c.material];
    c.mu = m.mu;
    const e = vn < -REST ? m.e / (1 + m.fall * -vn) : 0;
    c.target = vn < 0 ? -e * vn : 0;
    // Le caoutchouc rend un peu de l'effet : il se tord sous la bille, puis se détend.
    const back = vn < -0.25 ? -m.et : 0;
    c.tx = back * (v[0] - vn * c.nx);
    c.ty = back * (v[1] - vn * c.ny);
    c.tz = back * (v[2] - vn * c.nz);
    c.mn = INV_M;
    if (c.body) {
      const arm = c.body.lever(c.px, c.py, -c.nx, -c.ny);
      c.mn += arm * arm * c.body.give(Math.sign(arm));
    }
  }

  push(b, c, jx, jy, jz) {
    b.vx += jx * INV_M;
    b.vy += jy * INV_M;
    b.vz += jz * INV_M;
    const rx = -RADIUS * c.nx, ry = -RADIUS * c.ny, rz = -RADIUS * c.nz;
    b.wx += (ry * jz - rz * jy) * INV_I;
    b.wy += (rz * jx - rx * jz) * INV_I;
    b.wz += (rx * jy - ry * jx) * INV_I;
    if (c.body) {
      const arm = c.body.lever(c.px, c.py, -jx, -jy);
      c.body.omega += arm * c.body.give(Math.sign(arm));
    }
  }

  solve(b, c) {
    let v = this.relative(b, c, _v);
    let vn = v[0] * c.nx + v[1] * c.ny + v[2] * c.nz;
    const jn = Math.max(0, c.jn + (c.target - vn) / c.mn);
    const d = jn - c.jn;
    c.jn = jn;
    if (d !== 0) this.push(b, c, d * c.nx, d * c.ny, d * c.nz);
    if (jn <= 0) return;
    // Frottement : il arrête le glissement (la bille se met à rouler) dans la limite de mu × appui.
    v = this.relative(b, c, _v);
    vn = v[0] * c.nx + v[1] * c.ny + v[2] * c.nz;
    const ex = c.tx - (v[0] - vn * c.nx), ey = c.ty - (v[1] - vn * c.ny), ez = c.tz - (v[2] - vn * c.nz);
    let mt = 3.5 * INV_M;
    if (c.body) {
      const l = Math.hypot(ex, ey) || 1;
      const arm = c.body.lever(c.px, c.py, -ex / l, -ey / l);
      mt += arm * arm * c.body.give(Math.sign(arm));
    }
    let [jx, jy, jz] = [c.jx + ex / mt, c.jy + ey / mt, c.jz + ez / mt];
    const l = Math.hypot(jx, jy, jz);
    const cap = c.mu * jn;
    if (l > cap) {
      const s = cap / l;
      jx *= s;
      jy *= s;
      jz *= s;
    }
    const [gx, gy, gz] = [jx - c.jx, jy - c.jy, jz - c.jz];
    c.jx = jx;
    c.jy = jy;
    c.jz = jz;
    this.push(b, c, gx, gy, gz);
  }

  finish(b, c) {
    // Enfoncement corrigé sans donner de vitesse ; un cheveu est laissé pour que le contact dure.
    const out = Math.max(0, c.depth - 0.00002) * 0.8;
    b.x += out * c.nx;
    b.y += out * c.ny;
    b.z += out * c.nz;
    if (c.jn > 0) {
      const w = Math.hypot(b.wx, b.wy, b.wz);
      if (w > 1e-9) {
        const wn = b.wx * c.nx + b.wy * c.ny + b.wz * c.nz;
        const tx = b.wx - wn * c.nx, ty = b.wy - wn * c.ny, tz = b.wz - wn * c.nz;
        const wt = Math.hypot(tx, ty, tz) || 1;
        const slow = Math.min(1, (ROLL * c.jn * INV_I) / wt);
        const spin = wn === 0 ? 0 : Math.min(1, (PIVOT * c.mu * c.jn * INV_I) / Math.abs(wn));
        b.wx -= slow * tx + spin * wn * c.nx;
        b.wy -= slow * ty + spin * wn * c.ny;
        b.wz -= slow * tz + spin * wn * c.nz;
      }
    }
    if (c.shape === null || c.material === 'playfield') b.floor = true;
    const hard = -c.vn0;
    if (hard > 0.06) this.emit('hit', { ball: b, shape: c.shape, material: c.material, strength: hard, x: c.px, y: c.py, z: b.z - RADIUS * c.nz, nx: c.nx, ny: c.ny, nz: c.nz });
    c.shape?.onHit?.(b, c, hard, this);
  }

  collide(a, b) {
    if (a.held || b.held || a.deep !== b.deep) return;
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
    const d2 = dx * dx + dy * dy + dz * dz;
    if (d2 >= 4 * RADIUS * RADIUS || d2 < 1e-14) return;
    const d = Math.sqrt(d2);
    const n = [dx / d, dy / d, dz / d];
    const gap = (2 * RADIUS - d) / 2;
    a.x -= gap * n[0]; a.y -= gap * n[1]; a.z -= gap * n[2];
    b.x += gap * n[0]; b.y += gap * n[1]; b.z += gap * n[2];
    const w = [a.wx + b.wx, a.wy + b.wy, a.wz + b.wz];
    const v = [
      b.vx - a.vx - RADIUS * (w[1] * n[2] - w[2] * n[1]),
      b.vy - a.vy - RADIUS * (w[2] * n[0] - w[0] * n[2]),
      b.vz - a.vz - RADIUS * (w[0] * n[1] - w[1] * n[0]),
    ];
    const vn = v[0] * n[0] + v[1] * n[1] + v[2] * n[2];
    if (vn >= 0) return;
    const jn = (-(1 + (vn < -REST ? STEEL.e : 0)) * vn * MASS) / 2;
    const t = v.map((q, i) => q - vn * n[i]);
    const vt = Math.hypot(...t);
    const jt = vt > 1e-9 ? Math.min(STEEL.mu * jn, (vt * MASS) / 7) / vt : 0;
    const j = n.map((q, i) => jn * q - jt * t[i]);
    a.vx -= j[0] * INV_M; a.vy -= j[1] * INV_M; a.vz -= j[2] * INV_M;
    b.vx += j[0] * INV_M; b.vy += j[1] * INV_M; b.vz += j[2] * INV_M;
    const k = RADIUS * INV_I;
    const tw = [n[1] * j[2] - n[2] * j[1], n[2] * j[0] - n[0] * j[2], n[0] * j[1] - n[1] * j[0]];
    a.wx -= k * tw[0]; a.wy -= k * tw[1]; a.wz -= k * tw[2];
    b.wx -= k * tw[0]; b.wy -= k * tw[1]; b.wz -= k * tw[2];
    if (-vn > 0.06) this.emit('hit', { ball: a, other: b, shape: null, material: 'steel', strength: -vn, x: a.x, y: a.y, z: a.z });
  }

  sense(b) {
    for (const s of this.sensors) {
      let on;
      if (s.track) on = b.track === s.track && Math.abs(b.at - s.at * (s.track.n - 1)) < 4;
      else on = !b.held && b.deep === !!s.deep && (s.deep || (b.z < (s.z ?? 0.03) && b.z > (s.z0 ?? -1))) && Math.abs(b.x - s.x) < s.hx && Math.abs(b.y - s.y) < s.hy;
      if (on && !b.inside.has(s)) {
        b.inside.add(s);
        this.emit('sensor', { name: s.name, sensor: s, ball: b });
      } else if (!on && !(s.track && (b.track ? b.track === s.track && Math.abs(b.at - s.at * (s.track.n - 1)) < 9 : b.z > 0.03))) b.inside.delete(s); // un petit saut sur la rampe ne compte pas deux fois
    }
  }
}
const _v = [0, 0, 0];
