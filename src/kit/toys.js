// Ce qui surgit sur le plateau pendant un acte, et que la bille touche, traverse ou subit : proies qui s'échappent,
// canon que l'on pointe, miroirs, griffe, tempête, apesanteur. Escamoté, rien de tout cela n'existe pour la bille.
import { Mover } from '../physics/shapes.js';
import { AXIS, X } from './cabinet.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const toward = (v, goal, step) => v + clamp(goal - v, -step, step);
const FIELD = [X(-0.17), 0.455, X(0.17), 0.605]; // milieu de table, dégagé partout
export const GUN = { x: AXIS, y: 0.54, r: 0.024 };
export const MIRRORS = [{ x: X(-0.1), y: 0.53 }, { x: X(0.1), y: 0.53 }];
export const MIRROR_R = 0.021;

/** Proies : elles courent en huit au milieu de la table, et font un écart devant la bille. */
function prey(i) {
  const s = new Mover({ x: AXIS, y: 0.54, r: 0.0125, z1: 0.03, material: 'target', name: 'proie', index: i, rise: 0, out: false, t: i * 1.9, shy: 0, fled: -9, cool: 0 });
  s.box = FIELD.map((v, k) => v + (k < 2 ? -0.03 : 0.03));
  s.on = false;
  s.place = () => {
    const w = 0.62 + 0.09 * i;
    return [clamp(AXIS + 0.15 * Math.sin(w * s.t + i * 1.7) + s.shy, FIELD[0], FIELD[2]), 0.53 + 0.05 * Math.sin(2 * w * s.t + i * 2.3)];
  };
  s.step = (dt, world) => {
    if (!s.out && !s.rise) return;
    s.t += dt * (1 + 0.8 * Math.min(1, Math.abs(s.shy) / 0.03));
    let shy = 0, under = false;
    for (const b of world.balls) {
      const dx = s.x - b.x, dy = s.y - b.y, d = Math.hypot(dx, dy);
      if (b.held || b.z > 0.04 || d > 0.1) continue;
      if (d < 0.03) under = true;
      shy += Math.sign(dx || 1) * 0.034 * (1 - d / 0.1);
    }
    s.shy += (shy - s.shy) * Math.min(1, dt * 5);
    const [x, y] = s.place();
    // Elle ne surgit pas sous une bille.
    if (!s.out || s.rise > 0 || !under) s.rise = toward(s.rise, s.out ? 1 : 0, dt / 0.3);
    s.on = s.out && s.rise > 0.6;
    s.vx = clamp((x - s.x) / dt, -0.6, 0.6); s.vy = clamp((y - s.y) / dt, -0.6, 0.6);
    s.x += s.vx * dt; s.y += s.vy * dt;
  };
  s.onHit = (b, c, hard, world) => {
    if (!s.out || hard < 0.12) return;
    Object.assign(s, { out: false, on: false, fled: world.time, dir: [-c.nx, -c.ny] });
    world.emit('proie', { name: 'proie', shape: s, strength: hard, x: s.x, y: s.y });
  };
  return s;
}

/** Une bille tenue par le canon : il la pointe de gauche à droite, un batteur la fait partir. */
const gun = () => ({
  ...GUN, out: false, rise: 0, ball: null, at: 0, fired: -9,
  /** Angle du tir, en radians. */
  get aim() { return Math.PI / 2 + 0.62 * Math.sin(this.at * 1.9 + (this.side ?? 0)); },
  step(b, dt) {
    this.at += dt;
    Object.assign(b, { x: this.x, y: this.y, z: 0.042, vx: 0, vy: 0, vz: 0 });
  },
  tend(dt, world) {
    this.rise = toward(this.rise, this.out || this.ball ? 1 : 0, dt / 0.35);
    if (this.ball && this.ball.held !== this) this.ball = null;
    if (!this.out || this.ball || this.rise < 1) return;
    for (const b of world.balls) {
      if (b.held || b.captive || b.locked || b.track || b.z > 0.03 || Math.hypot(b.x - this.x, b.y - this.y) > this.r) continue;
      Object.assign(this, { ball: b, at: 0, side: b.vx > 0 ? 0 : Math.PI, out: false });
      b.held = this;
      return world.emit('canon', { name: 'canon', ball: b, x: this.x, y: this.y, strength: 1 });
    }
  },
  fire(world, speed = 2.75) {
    const b = this.ball;
    if (!b) return false;
    const a = this.aim;
    Object.assign(b, { held: null, x: this.x + 0.03 * Math.cos(a), y: this.y + 0.03 * Math.sin(a), z: 0.0136, vx: speed * Math.cos(a), vy: speed * Math.sin(a), vz: 0, wx: 0, wy: 0, wz: 0 });
    Object.assign(this, { ball: null, fired: world.time });
    world.emit('kick', { name: 'canon', x: b.x, y: b.y, strength: 1 });
    return true;
  },
});

/** Griffe : elle guette une bille, la soulève ; on s'en arrache en martelant les batteurs. */
const claw = () => ({
  x: AXIS, y: 0.56, out: false, rise: 0, ball: null, at: 0, pulls: 0, need: 7, freed: -9,
  step(b, dt, world) {
    this.at += dt;
    const lift = 0.0135 + 0.05 * Math.min(1, this.at / 0.4), shake = 0.004 * Math.sin(world.time * 46) * Math.min(1, this.pulls / 3);
    Object.assign(b, { x: this.x + shake, y: this.y, z: lift, vx: 0, vy: 0, vz: 0 });
    if (this.pulls < this.need && this.at < 6) return;
    const won = this.pulls >= this.need;
    // Libre, elle repart vers le haut ; sinon, la griffe la laisse retomber.
    Object.assign(b, { held: null, vx: 0.25 * Math.sign(AXIS - this.x || 1), vy: won ? 2.1 : -0.15, vz: 0, z: won ? 0.0136 : b.z });
    Object.assign(this, { ball: null, out: false, freed: world.time });
    world.emit('griffe', { name: won ? 'griffe' : 'lachee', ball: b, x: b.x, y: b.y, strength: 1 });
  },
  tend(dt, world) {
    this.rise = toward(this.rise, this.out || this.ball ? 1 : 0, dt / 0.5);
    if (this.ball && this.ball.held !== this) this.ball = null;
    if (!this.out || this.ball) return;
    const near = world.balls.filter((b) => !b.held && !b.captive && !b.locked && !b.track && b.z < 0.03 && b.y > 0.4 && b.y < 0.62 && b.x > 0.08 && b.x < 0.48).sort((p, q) => p.id - q.id)[0];
    const goal = near ?? { x: AXIS + 0.08 * Math.sin(world.time * 1.3), y: 0.55 };
    this.x += clamp(goal.x - this.x, -0.55 * dt, 0.55 * dt);
    this.y += clamp(goal.y - this.y, -0.45 * dt, 0.45 * dt);
    if (this.rise < 1 || !near || Math.hypot(near.x - this.x, near.y - this.y) > 0.022) return;
    Object.assign(this, { ball: near, at: 0, pulls: 0 });
    near.held = this;
    world.emit('griffe', { name: 'prise', ball: near, x: near.x, y: near.y, strength: 1 });
  },
});

/** Deux miroirs : ce qui entre par l'un sort par l'autre, et repart vers le haut. */
const mirrors = () => ({
  spots: MIRRORS, out: false, rise: 0, at: -9, last: 0,
  tend(dt, world) {
    this.rise = toward(this.rise, this.out ? 1 : 0, dt / 0.4);
    if (this.rise < 1) return;
    for (const b of world.balls) {
      if (b.held || b.captive || b.locked || b.track || b.z > 0.03 || world.time < (b.passed ?? -9) + 0.5) continue;
      const i = MIRRORS.findIndex((m) => Math.hypot(b.x - m.x, b.y - m.y) < MIRROR_R);
      if (i < 0) continue;
      const to = MIRRORS[1 - i], v = clamp(b.speed * 1.05, 1.7, 2.8), a = Math.atan2(Math.abs(b.vy) + 0.35, b.vx);
      Object.assign(b, { x: to.x, y: to.y, vx: v * Math.cos(a), vy: v * Math.sin(a), passed: world.time });
      Object.assign(this, { at: world.time, last: 1 - i });
      world.emit('portail', { name: 'portail', ball: b, x: to.x, y: to.y, strength: 1 });
    }
  },
});

/** Colosse : une figure mécanique qui va et vient devant les tirs, encaisse, chancelle, et accélère à chaque coup. */
function colossus() {
  const s = new Mover({ x: AXIS, y: 0.565, r: 0.0185, z1: 0.055, material: 'target', name: 'colosse', rise: 0, out: false, hits: 0, t: 0, hurt: -9, dazed: 0, dir: [0, 1] });
  s.box = FIELD.map((v, k) => v + (k < 2 ? -0.03 : 0.03));
  s.on = false;
  s.step = (dt, world) => {
    if (!s.out && !s.rise) return;
    s.dazed = Math.max(0, s.dazed - dt);
    if (s.out && !s.dazed) s.t += dt * (0.75 + 0.22 * Math.min(4, s.hits));
    const under = world.balls.some((b) => !b.held && b.z < 0.06 && Math.hypot(s.x - b.x, s.y - b.y) < 0.036);
    if (!s.out || s.rise > 0 || !under) s.rise = toward(s.rise, s.out ? 1 : 0, dt / 0.45);
    s.on = s.out && s.rise > 0.6;
    const goal = AXIS + 0.115 * Math.sin(s.t);
    s.vx = clamp((goal - s.x) / dt, -0.4, 0.4); s.vy = 0;
    s.x += s.vx * dt;
  };
  s.onHit = (b, c, hard, world) => {
    if (!s.on || hard < 0.2 || world.time < s.hurt + 0.25) return;
    s.hits++;
    Object.assign(s, { hurt: world.time, dazed: 0.7, dir: [-c.nx, -c.ny] });
    world.emit('colosse', { name: 'colosse', shape: s, strength: hard, x: s.x, y: s.y });
  };
  return s;
}

/** Pose ces mécanismes dans le plan `p`. */
export function toys(p) {
  const t = (p.toys = { prey: Array.from({ length: 5 }, (_, i) => p.add(prey(i))), colossus: p.add(colossus()), gun: gun(), claw: claw(), mirrors: mirrors(), storm: 0, float: 0 });
  p.device((dt, world) => {
    for (const k of ['gun', 'claw', 'mirrors']) t[k].tend(dt, world);
    // Tempête : le meuble roule. Apesanteur : la pente s'efface presque.
    t.roll = toward(t.roll ?? 0, t.storm, dt * 1.5);
    t.lift = toward(t.lift ?? 0, t.float, dt * 1.5);
    t.sway = t.roll * Math.sin((2 * Math.PI * world.time) / 4.4);
    world.gx = 0.62 * t.sway;
    world.ease = 1 - 0.58 * t.lift;
  });
  /** Tout rentre sous le plateau ; une bille tenue repart. */
  t.clear = (world) => {
    for (const s of t.prey) s.out = false;
    t.colossus.out = false;
    if (t.gun.ball) t.gun.fire(world);
    if (t.claw.ball) (Object.assign(t.claw.ball, { held: null, vy: 0.4 }), (t.claw.ball = null));
    Object.assign(t, { storm: 0, float: 0 });
    for (const k of ['gun', 'claw', 'mirrors']) t[k].out = false;
  };
  return t;
}
