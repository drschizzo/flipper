// Le Voyage dans la Lune : une scène de théâtre. La Lune roule sur son rail et mange les billes ; un canon la vise, et les
// batteurs le pointent ; des vagues de carton portent la bille, un parapluie la descend, des châssis peints changent le décor.
import { ARCH, AXIS, LEFT, RIGHT, X, at } from '../../kit/cabinet.js';
import { well } from '../../kit/hatch.js';
import { Nacelle, REST, door, onFloor } from '../../kit/mecas.js';
import { Plan } from '../../kit/plan.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = (k) => k * k * (3 - 2 * k);
/** L'iris de la caméra, au médaillon : dans la descente, il s'ouvre. */
export const IRIS = { x: AXIS, y: 0.415, r: 0.051 };
/** La Lune : recul et avance du rail, demi-largeur qui arrête la bille, œil et bouche. */
export const LUNE = { x: X(0.008), far: 0.968, near: 0.882, sway: 0.03, half: 0.046, thick: 0.011, r: 0.061, z: 0.071, eye: [0.0215, 0.088], mouth: 0.04 };
export const CANNON = { x: X(-0.213), y: 0.512, z: 0.052, long: 0.098, back: 0.046, reach: 0.088 };
const SOCLE = LEFT + 0.0425;
export const TRAP = { x: X(0.0745), y: 0.7575, r: 0.0215, half: 0.0315, front: 0.704, back: 0.781 };
export const SEA = { x0: X(-0.222), x1: X(-0.142), y0: 0.715, y1: 0.945, k: 78, beat: 0.42 };
export const MUSHROOMS = [[X(-0.052), 1.083], [X(0.034), 1.105], [X(0.112), 1.066]];
export const FLATS = [[[LEFT + 0.011, 0.956], [X(-0.194), 1.008]], [[RIGHT - 0.012, 0.956], [X(0.194), 1.008]]];
export const RAMPS = {
  comete: at([[-0.114, 0.628, 0], [-0.112, 0.7, 0.019], [-0.11, 0.78, 0.047], [-0.11, 0.86, 0.077], [-0.118, 0.94, 0.104], [-0.144, 1.008, 0.1235], [-0.19, 1.042, 0.13], [-0.232, 1.02, 0.1255], [-0.25, 0.955, 0.118], [-0.2515, 0.85, 0.106], [-0.2515, 0.72, 0.092], [-0.2515, 0.6, 0.078], [-0.2505, 0.5, 0.064], [-0.242, 0.42, 0.051], [-0.226, 0.363, 0.041], [-0.2125, 0.318, 0.034]]),
  parapluie: at([[0.15, 0.628, 0], [0.1525, 0.7, 0.018], [0.156, 0.78, 0.046], [0.1575, 0.86, 0.076], [0.155, 0.925, 0.098], [0.15, 0.965, 0.106], [0.146, 0.992, 0.1075]]),
};
const HALTE = [0.145, 0.988, 0.108];
/** Les deux descentes en parapluie : sur la Lune (batteur gauche), ou sur la Terre, au batteur droit. */
export const DROPS = [
  at([HALTE, [0.137, 0.955, 0.111], [0.124, 0.916, 0.1], [0.107, 0.882, 0.073], [0.093, 0.858, 0.038], [0.086, 0.845, 0.003]]),
  at([HALTE, [0.138, 0.952, 0.112], [0.16, 0.908, 0.116], [0.205, 0.875, 0.114], [0.239, 0.82, 0.108], [0.249, 0.73, 0.097], [0.249, 0.62, 0.083], [0.245, 0.51, 0.068], [0.23, 0.42, 0.054], [0.201, 0.362, 0.043], [0.171, 0.332, 0.036]]),
];

/** La Lune. `notch` 0..3 : son avance ; `hungry` : bouche ouverte, elle avale ; `tease` : elle recule et se dandine devant le canon. */
class Moon {
  constructor() {
    Object.assign(this, { name: 'lune', on: true, moving: true, material: 'wood', x: LUNE.x, y: LUNE.far, vx: 0, vy: 0, notch: 0, hungry: false, tease: false, freeze: false, open: 0, balls: [], shell: null, shellAt: 0, last: -9, face: { kind: 'calme', at: -9 }, shake: 0, phase: 0, deep: false });
    const m = LUNE.half + LUNE.sway + 0.03;
    this.box = [LUNE.x - m, LUNE.near - 0.04, LUNE.x + m, LUNE.far + 0.04];
  }
  get goal() { return this.tease ? LUNE.far : LUNE.far + ((LUNE.near - LUNE.far) * clamp(this.notch, 0, 3)) / 3; }
  get front() { return this.y - LUNE.thick; }
  mood(kind, world) { this.face = { kind, at: world.time }; }
  step(dt, world) {
    const [x, y] = [this.x, this.y];
    this.phase += dt * (this.freeze ? 0 : 1);
    const gx = LUNE.x + (this.tease ? LUNE.sway * Math.sin(this.phase * 1.25) : 0), gy = this.goal, busy = world.balls.some((b) => onFloor(b) && Math.abs(b.x - this.x) < 0.07 && b.y > this.y && b.y < this.y + 0.045);
    this.x += clamp(gx + (busy ? 0.02 * Math.sin(world.time * 2.3) : 0) - this.x, -0.05 * dt, 0.05 * dt); // une bille posée sur sa nuque : elle hoche la tête
    if (!(busy && gy > this.y)) this.y += clamp(gy - this.y, -0.05 * dt, 0.05 * dt);
    this.vx = (this.x - x) / dt; this.vy = (this.y - y) / dt;
    this.shake *= Math.exp(-dt * 5);
    const want = this.hungry || this.balls.some((b) => b.leave && world.time > b.leave - 0.25) ? 1 : 0;
    this.open += clamp(want - this.open, -dt / 0.22, dt / 0.22);
    this.balls = this.balls.filter((b) => b.held === this && world.balls.includes(b));
    if (this.shell && (this.shell.held !== this || !world.balls.includes(this.shell))) this.shell = null;
  }
  query(x, y, z, R, c) {
    if (z > 0.135) return false;
    const px = x - this.x, qx = clamp(px, -LUNE.half, LUNE.half), dx = px - qx, bow = (y < this.y ? 0.007 : 0.022) * (qx / LUNE.half) ** 2, dy = y - this.y - (y < this.y ? bow : -bow), l = Math.hypot(dx, dy);
    if (l >= R + LUNE.thick || l < 1e-8) return false;
    // Le dos est bombé : sa pente entre dans la poussée, sinon la bille s'y poserait comme sur une étagère.
    const lean = y > this.y && !dx ? (0.044 * qx) / LUNE.half ** 2 : 0, n = Math.hypot(1, lean);
    c.nx = (dx / l + lean) / n; c.ny = dy / l / n; c.nz = 0; c.depth = (R + LUNE.thick - l) / n;
    c.vx = this.vx; c.vy = this.vy;
    return true;
  }
  onHit(b, c, hard, world) {
    if (c.ny > -0.4 || b.z > 0.04) return;
    if (this.hungry && this.open > 0.6 && Math.abs(b.x - this.x) < 0.03) return this.eat(b, world);
    if (hard < 0.25 || world.time < this.last + 0.35) return;
    this.last = world.time;
    this.shake = Math.min(1, hard / 2);
    this.mood('aie', world);
    world.emit('mec', { name: 'lune', voice: 'pierre', shape: this, ball: b, strength: hard, x: b.x, y: b.y });
  }
  eat(b, world) {
    b.held = this; b.track = null;
    Object.assign(b, REST, { from: [b.x, b.y, b.z], clock: 0, leave: world.time + 1.5, stuffed: false });
    this.balls.push(b);
    this.mood('mange', world);
    world.emit('mec', { name: 'avale', voice: 'bulle', ball: b, x: b.x, y: b.y, strength: 1 });
  }
  /** L'obus dans l'œil. */
  pierce(b, world) {
    b.held = this; b.track = null;
    this.shell = b; this.shellAt = world.time;
    Object.assign(b, REST);
    this.shake = 1;
    this.mood('oeil', world);
    world.emit('mec', { name: 'oeil', voice: 'fracas', ball: b, x: b.x, y: b.y, strength: 1.4 });
  }
  /** Rend tout ce qu'elle a dans les joues : un éternuement. */
  spit(world) { this.balls.forEach((b, i) => Object.assign(b, { stuffed: false, locked: false, leave: world.time + 0.5 + 0.55 * i })); this.mood('atchoum', world); }
  step_(b, dt, world) { void b; void dt; void world; }
  get holder() { return this; }
  clear() { Object.assign(this, { notch: 0, hungry: false, tease: false, freeze: false, balls: [], shell: null }); }
}
// Un même objet tient la bille et arrête les autres : `step(dt, world)` pour la forme, `step(b, dt, world)` pour la bille.
const shapeStep = Moon.prototype.step;
Moon.prototype.step = function (a, b, c) { return typeof a === 'number' ? shapeStep.call(this, a, b) : this.carry(a, b, c); };
Moon.prototype.carry = function (b, dt, world) {
  if (b === this.shell) {
    const t = world.time - this.shellAt;
    Object.assign(b, { x: this.x + LUNE.eye[0], y: this.front - 0.012, z: LUNE.eye[1] });
    if (t < 1.7) return;
    this.shell = null;
    return void Object.assign(b, { held: null, vx: -0.16, vy: -0.42, vz: 0.1 });
  }
  b.clock += dt;
  const i = this.balls.indexOf(b), k = smooth(clamp(b.clock / 0.3, 0, 1)), cheek = b.stuffed ? (i % 2 ? 1 : -1) * 0.027 : 0, goal = [this.x + cheek, this.y + 0.004, LUNE.mouth - 0.006];
  [b.x, b.y, b.z] = goal.map((v, j) => b.from[j] + (v - b.from[j]) * k);
  if (b.stuffed || world.time < b.leave) return;
  const side = Math.sin(world.time * 37) * 0.22;
  Object.assign(b, { held: null, x: this.x, y: this.front - 0.0165, z: 0.026, vx: side, vy: -0.85, vz: 0 });
  this.balls = this.balls.filter((o) => o !== b);
  this.mood('atchoum', world);
  world.emit('mec', { name: 'crache', voice: 'souffle', ball: b, x: b.x, y: b.y, strength: 1 });
};

const LOAD = 0.75, WICK = 3.4, FLY = 0.42;
/** Le canon. Il charge la bille, la mèche brûle ; un batteur tenu le tourne, les deux ensemble tirent tout de suite. */
class Cannon {
  constructor(moon) { Object.assign(this, { kind: 'obus', at: [CANNON.x, CANNON.y], r: 0.05, out: false, rise: 0, ball: null, phase: 'vide', clock: 0, aim: 0, kick: 0, moon, from: null, sure: 0, deep: false }); }
  /** Où l'obus tomberait, sur la ligne de la Lune. */
  get mark() { return LUNE.x + 0.075 * this.aim; }
  get yaw() { return Math.atan2(this.mark - CANNON.x, LUNE.far - CANNON.y); }
  get wick() { return this.phase === 'meche' ? clamp(this.clock / WICK, 0, 1) : 0; }
  get muzzle() { const a = this.yaw; return [CANNON.x + CANNON.long * Math.sin(a), CANNON.y + CANNON.long * Math.cos(a), CANNON.z + 0.026]; }
  take(b, world, trick = true) {
    if (this.ball) return false;
    for (const h of world.holes) h.balls = h.balls.filter((o) => o !== b);
    b.held = this; b.track = b.branch = null; b.deep = false;
    Object.assign(b, REST);
    Object.assign(this, { ball: b, phase: 'charge', clock: LOAD, trick, from: [b.x, b.y, b.z], aim: 0.8 * Math.sin(world.time * 53) });
    Object.assign(this.moon, { tease: true, freeze: false });
    this.moon.mood('rire', world);
    world.emit('mec', { name: 'charge', voice: 'verrou', ball: b, x: CANNON.x, y: CANNON.y, strength: 1 });
    return true;
  }
  tend(dt, world) {
    this.rise += clamp((this.out || this.ball ? 1 : 0) - this.rise, -dt / 0.4, dt / 0.4);
    this.kick *= Math.exp(-dt * 6);
    if (this.ball && (this.ball.held !== this || !world.balls.includes(this.ball))) this.free();
    if (!this.ball) this.aim += clamp(0.35 * Math.sin(world.time * 0.5) - this.aim, -0.5 * dt, 0.5 * dt);
  }
  free() { Object.assign(this, { ball: null, phase: 'vide' }); Object.assign(this.moon, { tease: false, freeze: false }); }
  press() {}
  step(b, dt, world) {
    this.clock -= dt;
    if (this.phase === 'charge') {
      const k = clamp(1 - this.clock / LOAD, 0, 1), a = this.yaw, breech = [CANNON.x - 0.02 * Math.sin(a), CANNON.y - 0.02 * Math.cos(a), CANNON.z];
      // Arrêt de caméra : elle disparaît ici, elle est là.
      const p = this.trick ? (k < 0.45 ? this.from : breech) : this.from.map((v, i) => v + (breech[i] - v) * smooth(k));
      [b.x, b.y, b.z] = p;
      if (this.clock > 0) return;
      Object.assign(this, { phase: 'meche', clock: WICK });
      return world.emit('mec', { name: 'meche-allumee', voice: 'souffle', ball: b, x: CANNON.x, y: CANNON.y, strength: 0.6 });
    }
    if (this.phase === 'meche') {
      const L = world.flippers.some((f) => f.pressed && f.side > 0), R = world.flippers.some((f) => f.pressed && f.side < 0);
      if (L !== R) this.aim = clamp(this.aim + (R ? 1 : -1) * 1.15 * dt, -1, 1);
      if (L && R && this.clock < WICK - 0.3) this.clock = Math.min(this.clock, 0.12);
      if (this.clock < 0.3) this.moon.freeze = true;
      const a = this.yaw;
      Object.assign(b, { x: CANNON.x + 0.03 * Math.sin(a), y: CANNON.y + 0.03 * Math.cos(a), z: CANNON.z + 0.006 });
      if (this.clock > 0) return;
      Object.assign(this, { phase: 'vol', clock: FLY, kick: 1, from: this.muzzle, to: [this.mark, this.moon.y - LUNE.thick - 0.012, LUNE.eye[1]] });
      return world.emit('mec', { name: 'tir', voice: 'tonnerre', ball: b, x: this.from[0], y: this.from[1], strength: 1.6 });
    }
    const u = clamp(1 - this.clock / FLY, 0, 1);
    [b.x, b.y, b.z] = this.from.map((v, i) => v + (this.to[i] - v) * u + (i === 2 ? 0.034 * 4 * u * (1 - u) : 0));
    if (u < 1) return;
    const off = b.x - this.moon.x, { moon } = this;
    this.free();
    if (Math.abs(off - LUNE.eye[0]) < 0.0175) return moon.pierce(b, world);
    if (Math.abs(off) < LUNE.r - 0.003) {
      Object.assign(b, { held: null, y: moon.front - 0.016, vx: 3 * off, vy: -0.55, vz: 0 });
      moon.shake = 0.8; moon.mood('aie', world);
      return world.emit('mec', { name: 'joue', voice: 'pierre', ball: b, x: b.x, y: b.y, strength: 1 });
    }
    Object.assign(b, { held: null, vx: 0, vy: 0.35, vz: -0.2 });
    moon.mood('rire', world);
    world.emit('mec', { name: 'manque', voice: 'souffle', ball: b, x: b.x, y: b.y, strength: 0.6 });
  }
  /** Éteint sans lâcher une bille déjà chargée : le coup part. */
  clear() { this.out = false; }
}

export function build() {
  const p = new Plan();
  p.bottom();
  well(p, { ...IRIS, depth: 0.03, scale: 0.088, top: 0.61 });
  p.wall([X(-0.2205), 0.706], [X(-0.2205), 0.915]);
  p.wall([X(0.2205), 0.706], [X(0.2205), 0.93]);

  // Sous la comète : un socle fermé, pointu derrière ; à sa gauche la mer, à sa droite la piste de la Lune.
  p.path([[X(-0.1415), 0.645], [X(-0.1385), 0.89], [X(-0.111), 0.913], [X(-0.0835), 0.89], [X(-0.0865), 0.645]], { h: 0.03 });
  // La trappe de théâtre, et derrière elle une pente qui renvoie tout vers la Lune.
  const T = TRAP;
  p.wall([T.x - T.half, T.front], [T.x - T.half, T.back]);
  p.wall([T.x + T.half, T.front - 0.03], [T.x + T.half, T.back]);
  p.wall([T.x - T.half, T.back], [T.x + T.half, T.back], { kind: 'felt' });
  p.path([[X(0.2205), 0.93], [X(0.128), 0.868], [T.x + T.half, 0.808], [T.x - T.half, T.back]], { h: 0.024 });
  p.makeHole({ name: 'trappe', x: T.x, y: T.y, r: T.r, out: [0, -0.95] });
  p.lid(T.x - T.half, T.front, X(0.128), T.back, 0.05);
  p.lid(X(0.178), 0.71, X(0.2205), 0.9);
  p.post([T.x - T.half, T.front - 0.0065], [X(0.1085), 0.667], [X(-0.0865), 0.638], [X(-0.1415), 0.638], [X(-0.2205), 0.6995], [X(0.2205), 0.6995], [X(-0.111), 0.918]);
  p.wall([X(0.1775), 0.645], [X(0.1785), 0.74]);
  p.target('lunette', [X(0.1815), 0.703], [X(0.217), 0.695]);

  // Flanc gauche : le socle du canon, et sa mèche. Flanc droit : trois Sélénites.
  p.shoulder([LEFT, 0.572], [SOCLE, 0.543], [SOCLE, 0.479]);
  p.shoulder([SOCLE, 0.543], [SOCLE, 0.479], [LEFT, 0.447]);
  p.target('meche', [SOCLE + 0.0035, 0.488], [SOCLE + 0.0035, 0.534]);
  p.bank('selenite', [RIGHT - 0.0165, 0.575], [RIGHT - 0.0165, 0.476], 3);
  p.shoulder([RIGHT, 0.62], [RIGHT - 0.0195, 0.587], [RIGHT, 0.58]);
  p.shoulder([RIGHT, 0.468], [RIGHT - 0.02, 0.438], [RIGHT, 0.39]);
  p.shoulder([LEFT, 0.44], [LEFT + 0.012, 0.42], [LEFT, 0.38]);

  for (const [x, y] of MUSHROOMS) p.bumper(x, y);
  const moon = p.add(new Moon());

  p.track('comete', RAMPS.comete, { half: 0.0245, wireFrom: 0.3 });
  p.track('parapluie', RAMPS.parapluie, { half: 0.0245, wireFrom: 1 });
  p.spinner('tourniquet', 0.5265, 0.79);
  p.sensor('orbite-g', 0.034, 0.86, 0.02, 0.008);
  p.sensor('orbite-d', 0.5265, 0.86, 0.02, 0.008);
  p.sensor('mer', (SEA.x0 + SEA.x1) / 2, 0.93, 0.036, 0.006);
  p.on('comete-entree', 'comete', 0.04);
  p.on('comete', 'comete', 0.36);
  p.on('parapluie-entree', 'parapluie', 0.08);
  p.on('parapluie', 'parapluie', 0.72);

  // Châssis peints : l'un barre son orbite quand l'autre s'efface ; le tableau suivant les échange.
  const flats = (p.flats = FLATS.map(([a, b], i) => door(p, i ? 'chassis-d' : 'chassis-g', a, b, { h: 0.05, closed: i === 1, time: 0.6, voice: 'porte' })));
  // Sur charnière : ils renvoient ce qui monte, et s'ouvrent à ce qui redescend.
  flats.forEach((s, i) => (s.oneWay = [i ? -0.64 : 0.64, -0.768]));
  p.tableau = 0;
  p.scenery = (n) => { p.tableau = n; flats[0].closed = n % 2 === 1; flats[1].closed = n % 2 === 0; };

  // La mer : une houle de carton. Elle porte vers le fond, puis se retire.
  const sea = (p.sea = { time: 0, tide: 0, inside: new Set() });
  p.device((dt, w) => {
    sea.time += dt;
    const c = (sea.time * SEA.beat) % 1;
    sea.tide = c < 0.72 ? Math.sin((Math.PI * c) / 0.72) ** 0.6 : -0.5 * Math.sin((Math.PI * (c - 0.72)) / 0.28);
    if (w.dead) return;
    for (const b of w.balls) {
      const wet = onFloor(b) && b.x > SEA.x0 && b.x < SEA.x1 && b.y > SEA.y0 && b.y < SEA.y1;
      if (!wet) { sea.inside.delete(b); continue; }
      if (!sea.inside.has(b)) { sea.inside.add(b); w.emit('mec', { name: 'vague', voice: 'vague', ball: b, x: b.x, y: b.y, strength: 0.4 }); }
      const wave = 1 + 0.6 * Math.sin(SEA.k * b.y - sea.time * 22);
      if (b.vy < 0.75) b.vy += 2.1 * sea.tide * wave * dt;
      b.vx += 0.5 * Math.sin(b.y * 34 + sea.time * 2.6) * dt;
    }
    for (const b of [...sea.inside]) if (!w.balls.includes(b)) sea.inside.delete(b);
  });

  // Le parapluie attend en haut de sa rampe ; un batteur choisit où il se pose.
  const line = p.ramps.parapluie, brolly = (p.brolly = new Nacelle({ name: 'descente', dock: [X(HALTE[0]), HALTE[1]], open: false, routes: DROPS, speed: 0.3, out: [[0, 0.6, 0], [-0.03, -0.3, 0]], fork: 0.12, back: 1.1, wait: 0.7, voice: 'corde' }));
  brolly.route = 1;
  p.device((dt, w) => {
    brolly.tend(dt, w);
    if (brolly.ball && brolly.s <= brolly.fork) {
      const L = w.flippers.some((f) => f.pressed && f.side > 0), R = w.flippers.some((f) => f.pressed && f.side < 0), was = brolly.route;
      if (L !== R) brolly.choose(L ? 0 : 1);
      if (was !== brolly.route) w.emit('mec', { name: 'cap', voice: 'corde', ball: brolly.ball, x: brolly.ball.x, y: brolly.ball.y, strength: 0.4 });
    }
    if (!brolly.home || brolly.ball || w.dead) return;
    const b = w.balls.find((o) => !o.held && o.track === line && o.at > line.n - 8);
    if (b) brolly.take(b, w);
  });

  const cannon = (p.engine = new Cannon(moon));
  p.device((dt, w) => {
    cannon.tend(dt, w);
    // Réveillé, il prend aussi la bille que la comète lui amène.
    if (!cannon.out || cannon.ball || w.dead) return;
    const t = p.ramps.comete, b = w.balls.find((o) => !o.held && o.track === t && o.y < 0.53 && o.y > 0.47 && o.x < X(-0.23));
    if (b) cannon.take(b, w, false);
  });
  p.places = { lune: [LUNE.x, 0.8], obus: [CANNON.x, CANNON.y], mer: [(SEA.x0 + SEA.x1) / 2, 0.72], descente: DROPS[0][0].slice(0, 2), oeil: [LUNE.x + LUNE.eye[0], LUNE.near] };
  return Object.assign(p, { moon, cannon });
}
export const TROUS = ['trappe'];
/** La Lune au bout de son rail : pour mesurer les tirs. */
export const opening = (t) => { t.moon.notch = 1; };
void ARCH;
