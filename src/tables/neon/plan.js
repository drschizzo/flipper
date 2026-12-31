// Pluie de néons : une tour et son ascenseur qui dessert trois étages, une voie express dont un batteur bascule l'aiguille,
// un mur de données dont les blocs s'enfoncent, un étal d'où les taxis volants emportent la bille, un drone que l'on pilote.
import { ARCH, AXIS, LEFT, RIGHT, X, arcThrough, at } from '../../kit/cabinet.js';
import { Plan } from '../../kit/plan.js';
import { well } from '../../kit/hatch.js';
import { Nacelle, REST, onFloor } from '../../kit/mecas.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** La grille d'aération du médaillon : dans la descente, elle s'ouvre. */
export const GRILLE = { x: AXIS, y: 0.415, r: 0.0515 };
/** La tour : couloir devant, cage de verre, corps derrière ; `h` : hauteur du toit. */
export const TOUR = { x: X(-0.0105), y: 0.79, half: 0.0325, front: 0.722, back: 0.815, deep: 0.868, wide: 0.0405, h: 0.178, floors: [0, 0.052, 0.102, 0.158] };
export const ETAL = { x: X(-0.1665), y: 0.728, r: 0.021, half: 0.0335, front: 0.692, back: 0.757, exit: { z: 0.045, at: [X(-0.158), 0.668], v: [0.5, -1.35, 0] } };
export const MUR = { x0: X(0.0335), x1: X(0.1265), y: 0.742, n: 3, h: 0.036 };
export const BUMPERS = [[X(-0.052), 0.975], [X(-0.14), 1.0], [X(-0.079), 1.07]];
export const HOLO = { x: X(-0.21), y: 0.67 };
export const RAMPS = {
  express: at([[0.157, 0.628, 0], [0.1745, 0.71, 0.015], [0.188, 0.8, 0.05], [0.196, 0.89, 0.085], [0.2, 0.95, 0.0985], [0.199, 0.985, 0.0995], [0.195, 1.015, 0.0985]]),
  passerelle: at([[-0.073, 0.628, 0], [-0.0815, 0.71, 0.018], [-0.09, 0.8, 0.063], [-0.101, 0.87, 0.099], [-0.13, 0.915, 0.114], [-0.17, 0.92, 0.114], [-0.2, 0.885, 0.109], [-0.2085, 0.82, 0.1], [-0.2095, 0.7, 0.084], [-0.205, 0.58, 0.067], [-0.192, 0.46, 0.051], [-0.176, 0.37, 0.04], [-0.1685, 0.318, 0.034]]),
  // Deux sorties à la voie express : tout droit, le grand tour par le fond ; à droite, l'épingle.
  rocade: at([[0.195, 1.015, 0.0985], [0.178, 1.06, 0.099], [0.13, 1.108, 0.101], [0.05, 1.14, 0.102], [-0.05, 1.14, 0.1015], [-0.15, 1.095, 0.1005], [-0.215, 1.015, 0.098], [-0.2475, 0.91, 0.0935], [-0.2525, 0.78, 0.085], [-0.2525, 0.62, 0.071], [-0.249, 0.48, 0.054], [-0.232, 0.38, 0.041], [-0.214, 0.318, 0.034]]),
  epingle: at([[0.195, 1.015, 0.0985], [0.1965, 1.045, 0.097], [0.213, 1.0655, 0.096], [0.236, 1.056, 0.095], [0.2495, 1.02, 0.0935], [0.2525, 0.95, 0.0905], [0.2525, 0.8, 0.0815], [0.2525, 0.62, 0.067], [0.249, 0.48, 0.052], [0.232, 0.38, 0.04], [0.214, 0.318, 0.034]]),
  // Du toit de la tour au couloir de droite, par-dessus tout.
  toits: at([[-0.0105, 0.79, 0.158], [0.02, 0.815, 0.1575], [0.075, 0.86, 0.155], [0.13, 0.878, 0.152], [0.177, 0.86, 0.147], [0.202, 0.815, 0.14], [0.209, 0.73, 0.125], [0.207, 0.6, 0.098], [0.196, 0.48, 0.07], [0.178, 0.38, 0.046], [0.1685, 0.318, 0.034]]),
};
const RANK = [ETAL.x, ETAL.y];
/** Le taxi enlève la bille à l'étal : vers le toit de la tour, ou vers le marché. */
export const COURSES = [
  [[...RANK, 0], ...at([[-0.158, 0.7, 0.07], [-0.125, 0.655, 0.128], [-0.07, 0.635, 0.17], [0.0, 0.655, 0.2], [0.03, 0.72, 0.212], [0.012, 0.77, 0.2], [-0.0105, 0.79, 0.166]])],
  [[...RANK, 0], ...at([[-0.158, 0.7, 0.07], [-0.125, 0.655, 0.128], [-0.095, 0.665, 0.165], [-0.09, 0.76, 0.175], [-0.1, 0.88, 0.165], [-0.105, 0.975, 0.12], [-0.095, 1.015, 0.062]])],
];

export function build() {
  const p = new Plan();
  p.bottom();
  well(p, { ...GRILLE, depth: 0.03, scale: 0.088, top: 0.61 });
  // Périphérique : le toit est ouvert au milieu, une bille lente y tombe sur le marché.
  p.wall([X(-0.222), 0.652], [X(-0.222), 0.92]);
  p.wall([X(0.222), 0.652], [X(0.222), 0.92]);
  p.arc({ center: [ARCH.x, ARCH.y], radius: ARCH.x - X(-0.222), a0: (118 * Math.PI) / 180, a1: Math.PI });
  const east = arcThrough([X(0.222), 0.92], [X(0.165), 1.095], [ARCH.x, ARCH.y + ARCH.x - X(-0.222)]);
  p.arc({ ...east, a1: east.a0 + (east.a1 - east.a0) * 0.56 });

  // La tour. Au rez-de-chaussée, la cage ; `cabine` prend la bille, s'élève, et la rend à l'étage choisi.
  const T = TOUR;
  for (const s of [-1, 1]) p.wall([T.x + s * T.half, T.front], [T.x + s * T.half, T.back + 0.012]);
  p.wall([T.x - T.half, T.back], [T.x + T.half, T.back], { kind: 'felt' });
  p.shell([[T.x - T.wide, 0.828], [T.x - T.wide, T.deep], [T.x + T.wide, T.deep], [T.x + T.wide, 0.828]], 0, 0.034, 'metal');
  const lift = (p.lift = elevator());
  p.device((dt, world) => lift.tend(dt, world, p));
  // Derrière : tout redescend à droite, vers le mur de données.
  p.wall([X(-0.222), 0.94], [T.x - T.wide, T.deep + 0.016], { h: 0.024 });
  p.wall([T.x - T.wide, T.deep + 0.016], [T.x + T.wide, T.deep - 0.006], { h: 0.024 });
  p.wall([T.x + T.wide, T.deep - 0.006], [T.x + T.half, 0.8], { h: 0.03 });
  p.wall([X(0.222), 0.93], [MUR.x1 + 0.0025, 0.79], { h: 0.024 });
  p.wall([MUR.x1 + 0.0025, 0.79], [MUR.x1 + 0.0025, 0.7], { h: 0.03 });
  p.wall([MUR.x0 - 0.0025, 0.8], [MUR.x0 - 0.0025, MUR.y - 0.004], { h: 0.03 });
  p.wall([MUR.x0 - 0.0025, MUR.y - 0.004], [T.x + T.half, T.front], { h: 0.03 });

  // Mur de données : chaque choc enfonce un bloc d'un cran ; au troisième, le passage s'ouvre.
  // De l'autre côté, il s'efface devant la bille : rien ne reste pris derrière.
  const M = MUR, w = (M.x1 - M.x0) / M.n;
  p.blocs = Array.from({ length: M.n }, (_, i) => {
    const s = p.target(`bloc-${i + 1}`, [M.x0 + i * w + 0.0007, M.y], [M.x0 + (i + 1) * w - 0.0007, M.y]);
    p.targets.pop();
    const tick = s.step;
    Object.assign(s, { moving: true, index: i, sunk: 0, depth: 0, pass: 0, x: M.x0 + (i + 0.5) * w });
    s.step = (dt, world) => {
      tick(dt);
      const behind = world?.balls.some((b) => onFloor(b) && Math.abs(b.x - s.x) < w / 2 + 0.012 && ((b.y > M.y - 0.002 && b.y < M.y + 0.085 && b.vy < 0.05) || Math.abs(b.y - M.y) < 0.0165 && s.depth > 0.75));
      if (behind) s.pass = 0.12;
      s.pass = Math.max(0, s.pass - dt);
      const goal = s.pass ? 1 : s.sunk / 3;
      s.depth += clamp(goal - s.depth, -dt / 0.3, dt / (s.pass ? 0.06 : 0.12));
      s.on = s.depth < 0.8;
    };
    return s;
  });
  p.sensor('noyau', (M.x0 + M.x1) / 2, M.y + 0.032, (M.x1 - M.x0) / 2, 0.006);

  // L'étal de nouilles : la bille tombe dans le bol ; un taxi l'emporte parfois.
  const E = ETAL;
  for (const s of [-1, 1]) p.wall([E.x + s * E.half, E.front], [E.x + s * E.half, E.back + 0.012]);
  p.wall([E.x - E.half, E.back], [E.x + E.half, E.back], { kind: 'felt' });
  p.wall([X(-0.1035), 0.654], [E.x + E.half, E.front]);
  p.makeHole({ name: 'etal', x: E.x, y: E.y, r: E.r, out: [0, 0], exit: E.exit });
  p.target('hologramme', [X(-0.2205), 0.664], [X(-0.2005), 0.676]);
  p.lid(X(-0.222), 0.675, X(-0.199), 0.92);
  p.lid(X(-0.199), 0.771, X(-0.055), 0.9);
  p.lid(X(0.2035), 0.65, X(0.222), 0.86);
  p.post([X(-0.222), 0.645], [X(0.222), 0.645], [T.x - T.half, 0.715], [T.x + T.half, 0.715], [E.x + E.half, 0.683], [X(-0.0445), 0.63], [X(0.1285), 0.63]);

  // Les trottoirs : trois enseignes à droite, la borne à gauche.
  p.bank('enseigne', [RIGHT - 0.0165, 0.5555], [RIGHT - 0.0165, 0.4605], 3);
  p.shoulder([RIGHT, 0.622], [RIGHT - 0.025, 0.579], [RIGHT, 0.561]);
  p.shoulder([RIGHT, 0.455], [RIGHT - 0.02, 0.432], [RIGHT, 0.385]);
  p.target('borne', [LEFT + 0.0165, 0.49], [LEFT + 0.0165, 0.53]);
  p.shoulder([LEFT, 0.582], [LEFT + 0.0165, 0.54], [LEFT, 0.535]);
  p.shoulder([LEFT, 0.486], [LEFT + 0.0165, 0.48], [LEFT, 0.41]);

  for (const [x, y] of BUMPERS) p.bumper(x, y);
  p.track('express', RAMPS.express, { half: 0.0245, wireFrom: 1, roof: { from: 0.5, h: 0.034 } });
  p.track('rocade', RAMPS.rocade, { half: 0.0205, wireFrom: 0, before: RAMPS.express.at(-2) });
  p.track('epingle', RAMPS.epingle, { half: 0.0205, wireFrom: 0, before: RAMPS.express.at(-2) });
  p.ramps.express.branches = [p.ramps.rocade, p.ramps.epingle];
  p.ramps.rocade.branchOf = p.ramps.epingle.branchOf = p.ramps.express;
  p.track('passerelle', RAMPS.passerelle, { half: 0.0245, wireFrom: 0.24, roof: { from: 0.14, h: 0.034 } });
  p.track('toits', RAMPS.toits, { half: 0.0205, wireFrom: 0 });
  p.spinner('tourniquet', 0.5265, 0.79);
  p.sensor('orbite-g', 0.034, 0.86, 0.02, 0.008);
  p.sensor('orbite-d', 0.5265, 0.86, 0.02, 0.008);
  p.on('express-entree', 'express', 0.1);
  p.on('express', 'express', 0.8);
  p.on('passerelle-entree', 'passerelle', 0.05);
  p.on('passerelle', 'passerelle', 0.27);
  p.on('toits', 'toits', 0.3);

  p.taxi = new Nacelle({ name: 'taxi', dock: RANK, open: false, routes: COURSES, speed: 0.5, out: [[0.05, 0.05, 0], [0.1, 0.2, -0.1]], back: 1.6, wait: 0.5, fork: 0.24 });
  p.device((dt, world) => p.taxi.tend(dt, world));

  p.engine = drone();
  p.device((dt, world) => p.engine.tend(dt, world));
  p.places = { ascenseur: [T.x, T.front], donnees: [(M.x0 + M.x1) / 2, M.y], drone: p.engine.at, noyau: [(M.x0 + M.x1) / 2, M.y + 0.03], taxi: RANK };
  return p;
}

/** L'ascenseur : ouvert au rez-de-chaussée, il prend la bille, monte à `floor` (1 marché, 2 serveurs, 3 toits) et la rend. */
function elevator() {
  const T = TOUR;
  return {
    name: 'ascenseur', z: 0, floor: 1, top: 1, ball: null, clock: 0, stop: 0, slide: 0, home: true, deep: false,
    /** Étage où se trouve la cabine, en continu : 0 à 3. */
    get level() { const f = T.floors; for (let i = 1; i < 4; i++) if (this.z <= f[i]) return i - 1 + (this.z - f[i - 1]) / (f[i] - f[i - 1]); return 3; },
    choose(n) { if (this.ball && this.clock > -9 && T.floors[n] >= this.z - 0.004 && n <= this.top) this.floor = n; },
    tend(dt, world, p) {
      if (this.ball && this.ball.held !== this) this.ball = null;
      if (this.ball) return;
      if (this.stop > 0) return void (this.stop -= dt);
      if (!this.home) { this.z = Math.max(0, this.z - dt * 0.2); if (!this.z) this.home = true; return; }
      if (world.dead) return;
      const b = world.balls.find((o) => onFloor(o) && Math.abs(o.x - T.x) < 0.03 && o.y > T.y - 0.017 && o.y < T.back);
      if (!b) return;
      Object.assign(this, { ball: b, clock: 0.45, home: false, from: [b.x, b.y] });
      b.held = this;
      world.emit('mec', { name: 'ascenseur', voice: 'moteur', ball: b, x: b.x, y: b.y, strength: 1 });
      void p;
    },
    step(b, dt, world) {
      const goal = T.floors[this.floor];
      if (this.clock > 0) this.clock -= dt;
      else this.z = Math.min(goal, this.z + dt * 0.085);
      const k = clamp(1 - this.clock / 0.45, 0, 1);
      Object.assign(b, REST, { x: this.from[0] + (T.x - this.from[0]) * k, y: this.from[1] + (T.y - this.from[1]) * k, z: this.z + 0.0137 });
      if (this.z < goal) return void (this.slide = 0);
      // Marché : une trappe derrière la tour. Serveurs : une goulotte vers le mur. Toits : le rail.
      const [to, v] = [null, [[T.x - 0.02, T.deep + 0.028, 0.04], [-0.35, 0.55]], [[T.x + T.wide + 0.022, 0.845, 0.072], [0.3, 0.1]], [[T.x + 0.006, T.y + 0.005, T.floors[3] + 0.0137], [0.35, 0.28]]][this.floor], from = [T.x, T.y, this.z + 0.0137];
      this.slide = Math.min(1, this.slide + dt / 0.5);
      const q = Math.max(0, this.slide * 1.5 - 0.5);
      Object.assign(b, { x: from[0] + (to[0] - from[0]) * q, y: from[1] + (to[1] - from[1]) * q, z: from[2] + (to[2] - from[2]) * q });
      if (this.slide < 1) return;
      this.ball = null;
      Object.assign(b, { held: null, vx: v[0], vy: v[1] });
      this.stop = 0.5;
      world.emit('mec', { name: 'etage', voice: 'verrou', floor: this.floor, ball: b, x: b.x, y: b.y, strength: 0.8 });
    },
  };
}

/** Le drone : son aimant soulève la bille ; les deux batteurs le pilotent, et il ramasse les colis qui tombent du ciel. */
function drone() {
  return {
    kind: 'drone', at: [AXIS, 0.548], r: 0.03, out: false, rise: 0, ball: null, x: AXIS, v: 0, z: 0, tilt: 0, clock: 0, got: 0, sent: 0, goods: [], need: 5, count: 9,
    tend(dt, world) {
      this.rise = clamp(this.rise + ((this.out || this.ball ? 1 : -1) * dt) / 0.6, 0, 1);
      if (this.ball && this.ball.held !== this) this.ball = null;
      if (this.ball) return;
      if (this.goods.length) this.goods = [];
      this.x += (AXIS + 0.05 * Math.sin(world.time * 0.8) - this.x) * Math.min(1, dt * 2);
      this.v *= Math.exp(-3 * dt);
      if (!this.out || this.rise < 1 || world.dead) return;
      for (const b of world.balls) {
        if (!onFloor(b) || Math.hypot(b.x - this.x, b.y - this.at[1]) > this.r || b.speed > 2.6 || world.time < (b.thrown ?? -9) + 1) continue;
        Object.assign(this, { ball: b, clock: 0, got: 0, sent: 0, goods: [], z: 0, v: 0, from: [b.x, b.y] });
        b.held = this;
        return world.emit('drone', { name: 'prise', ball: b, x: b.x, y: b.y, strength: 1 });
      }
    },
    step(b, dt, world) {
      this.clock += dt;
      this.z = Math.min(1, this.z + dt / 0.7);
      const f = world.flippers, way = (f.some((o) => o.pressed && o.side < 0) ? 1 : 0) - (f.some((o) => o.pressed && o.side > 0) ? 1 : 0);
      this.v += clamp(way * 0.5 - this.v, -dt * 3.2, dt * 3.2);
      this.x = clamp(this.x + this.v * dt, AXIS - 0.15, AXIS + 0.15);
      if (Math.abs(this.x - AXIS) >= 0.15) this.v = 0;
      const [, y] = this.at, k = Math.min(1, this.clock / 0.35);
      Object.assign(b, REST, { x: this.from[0] + (this.x - this.from[0]) * k, y: this.from[1] + (y - this.from[1]) * k, z: 0.0135 + 0.034 * this.z });
      if (this.clock > 1 + this.sent * 1.05 && this.sent < this.count) {
        const r = Math.abs(Math.sin(world.time * 91.7 + this.sent * 12.9)) , last = this.goods.at(-1)?.x ?? AXIS;
        this.goods.push({ x: clamp(last + (r > 0.5 ? 1 : -1) * (0.05 + 0.13 * ((r * 7) % 1)), AXIS - 0.145, AXIS + 0.145), y: 0.705, i: this.sent++, state: 0, age: 0 });
      }
      for (const g of this.goods) {
        g.age += dt;
        if (g.state) continue;
        g.y -= dt * 0.135;
        if (Math.abs(g.y - y) < 0.014 && Math.abs(g.x - this.x) < 0.03) { g.state = 1; g.age = 0; this.got++; world.emit('drone', { name: 'colis', n: this.got, x: g.x, y, strength: 0.7 }); }
        else if (g.y < y - 0.02) { g.state = -1; g.age = 0; world.emit('drone', { name: 'manque', x: g.x, y, strength: 0.4 }); }
      }
      if (this.got < this.need && (this.sent < this.count || this.goods.some((g) => !g.state))) return;
      const won = this.got >= this.need;
      Object.assign(this, { ball: null, out: false, goods: [] });
      Object.assign(b, { held: null, vx: this.v * 0.5, vy: -0.25, thrown: world.time });
      world.emit('drone', { name: won ? 'livre' : 'perdu', n: this.got, ball: b, x: b.x, y: b.y, strength: 1 });
    },
    clear() {
      if (this.ball?.held === this) Object.assign(this.ball, { held: null });
      Object.assign(this, { out: false, ball: null, goods: [] });
    },
  };
}
export const TROUS = ['etal'];
/** La brèche ouverte : pour mesurer le tir au noyau. */
export const opening = (t) => (t.blocs[1].sunk = t.blocs[2].sunk = 3);
