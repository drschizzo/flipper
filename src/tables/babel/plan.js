// La Tour de Babel : une seule grande rampe s'enroule autour du chantier et rend la bille à la hauteur où la tour est
// bâtie ; au sommet, tout s'écroule. À droite, le port : une barque de briques, et la roue où l'on marche pour hisser.
import { Wall } from '../../physics/shapes.js';
import { AXIS, LEFT, RIGHT, X, at } from '../../kit/cabinet.js';
import { well } from '../../kit/hatch.js';
import { REST, onFloor } from '../../kit/mecas.js';
import { Plan } from '../../kit/plan.js';

/** Le grand sceau du chantier : dans la descente, il s'ouvre sur la table du dessous. */
export const SEAL = { x: AXIS, y: 0.415, r: 0.0505 };
/** La tour : centre, rayon de la base ; R : rayon du chemin qui l'entoure. */
export const TOWER = { x: X(-0.055), y: 0.885, r: 0.062, R: 0.09 };
export const PORTE = { x: X(-0.055), y: 0.7925, r: 0.0205 };
export const KILNS = [[X(0.133), 1.032], [X(0.226), 0.994], [X(0.155), 0.941]];
/** Le port : la barque va et vient d'un quai à l'autre. */
export const DOCK = { x0: X(0.12), x1: X(0.178), y: 0.79, half: 0.0135, r: 0.0105, rest: 1.6, time: 1.1 };
/** La roue à écureuil : on y marche en alternant les batteurs. */
export const WHEEL = { x: X(0.236), y: 0.788, z: 0.0555, r: 0.0415, catch: 0.019 };
export const TROUS = ['porte'];
const OXEN = 4.5; // (m/s²)
export const FLOORS = 6; // étages d'une tour achevée ; la rampe s'ouvre plus haut à 2 et à 5
const T = TOWER, TURN = 2 * Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** Point du chemin : angle en degrés, compté depuis la gauche, dans le sens des aiguilles d'une montre. */
const coil = (deg, z, R = T.R) => { const a = Math.PI - (deg * Math.PI) / 180; return [T.x + R * Math.cos(a), T.y + R * Math.sin(a), z]; };
const GALLERY = [[180, 0.088], [202, 0.093], [225, 0.098], [248, 0.1025], [270, 0.1065]].map(([a, z]) => coil(a, z)); // elle monte devant la tour
export const RAMPS = {
  spirale: [[X(-0.145), 0.63, 0], [X(-0.145), 0.7, 0.0105], [X(-0.145), 0.79, 0.0275], ...[[0, 0.044], [22, 0.05], [45, 0.056], [68, 0.062], [90, 0.0675], [112, 0.073], [135, 0.0785], [158, 0.0835], [180, 0.088]].map(([a, z]) => coil(a, z))],
  // Premier palier : elle quitte la tour par la droite.
  palier: [coil(180, 0.088), ...at([[0.0355, 0.858, 0.0905], [0.043, 0.81, 0.0905], [0.072, 0.742, 0.087], [0.132, 0.668, 0.081], [0.18, 0.59, 0.0735], [0.196, 0.5, 0.0615], [0.188, 0.4, 0.0455], [0.168, 0.318, 0.034]])],
  // Deuxième palier : trois quarts de tour, et elle quitte la tour par devant, vers la gauche.
  terrasse: [...GALLERY, ...at([[-0.085, 0.795, 0.108], [-0.13, 0.785, 0.1065], [-0.175, 0.747, 0.1015], [-0.197, 0.68, 0.094], [-0.2, 0.6, 0.085], [-0.2, 0.5, 0.0725], [-0.192, 0.4, 0.052], [-0.168, 0.318, 0.034]])],
  // Les derniers degrés, jusqu'au sommet.
  sommet: [...GALLERY, ...[[292, 0.1105, 0.0885], [315, 0.1145, 0.085], [338, 0.118, 0.08], [360, 0.1215, 0.073], [390, 0.125, 0.062], [420, 0.127, 0.049], [450, 0.1275, 0.034]].map(([a, z, R]) => coil(a, z, R))],
  // L'aqueduc : il passe derrière la tour et redescend la ville.
  aqueduc: at([[0.045, 0.628, 0], [0.056, 0.7, 0.0135], [0.072, 0.79, 0.0355], [0.083, 0.88, 0.0585], [0.074, 0.968, 0.081], [0.036, 1.045, 0.1005], [-0.03, 1.09, 0.1145], [-0.11, 1.087, 0.118], [-0.18, 1.035, 0.1135], [-0.227, 0.95, 0.1055], [-0.2455, 0.85, 0.0965], [-0.249, 0.74, 0.0865], [-0.248, 0.6, 0.0735], [-0.24, 0.46, 0.0565], [-0.2125, 0.322, 0.034]]),
  treuil: at([[0.24, 0.783, 0.0915], [0.2495, 0.745, 0.0885], [0.2495, 0.66, 0.0795], [0.2495, 0.55, 0.0675], [0.24, 0.43, 0.0505], [0.2125, 0.322, 0.034]]),
};

/** La tour : `floors` étages voulus, `rise` ce que l'image montre ; au sommet elle avale la bille et s'écroule. */
const tower = (p) => ({
  floors: 0, rise: 0, ruin: 0, fell: -9, shook: -9,
  /** Où mène la rampe : 0 le palier, 1 la terrasse, 2 le sommet. */
  get level() { return this.floors >= 5 ? 2 : this.floors >= 2 ? 1 : 0; },
  tend(dt, world) {
    this.rise += clamp(this.floors - this.rise, -dt * 2.4, dt * 0.9);
    p.ramps.spirale.route = this.level;
    // Le bœuf du cabestan : passé le premier tiers de la spirale, sa corde tire la bille qui monte encore ; et jusqu'au sommet.
    this.pull = Math.max(0, (this.pull ?? 0) - dt / 0.4);
    for (const [q, from] of [[p.ramps.spirale, 0.36 * p.ramps.spirale.n], [p.ramps.sommet, 6]]) for (const b of world.balls) if (!b.held && b.track === q && b.at > from && !world.dead) {
      const i = 3 * Math.min(q.n - 1, Math.round(b.at)), v = b.vx * q.t[i] + b.vy * q.t[i + 1] + b.vz * q.t[i + 2];
      if (v < 0.15 || v > 1.5) continue;
      for (const [k, j] of [['vx', 0], ['vy', 1], ['vz', 2]]) b[k] += q.t[i + j] * OXEN * dt;
      this.pull = 1;
    }
    const end = p.ramps.sommet.point(p.ramps.sommet.n - 1);
    for (const b of world.balls) {
      if (b.held || b.z < 0.11 || Math.hypot(b.x - end[0], b.y - end[1]) > 0.02) continue;
      const h = p.hole.porte;
      Object.assign(b, REST, { held: h, track: null, phase: 'wait', clock: 2.6, x: h.x, y: h.y, z: -0.05 });
      h.balls.push(b);
      this.fell = world.time;
      world.emit('mec', { name: 'sommet', voice: 'fracas', ball: b, x: T.x, y: T.y, strength: 1 });
    }
  },
});

/** La barque : une coque qui dérive, recule quand on la frappe, et s'enfonce moins à mesure qu'on la décharge. */
const barge = (p) => {
  const D = DOCK, s = p.add(new Wall([D.x0 - D.half, D.y], [D.x0 + D.half, D.y], { z1: 0.03, r: D.r, material: 'wood', name: 'barque', moving: true }));
  s.box = [D.x0 - 0.03, D.y - 0.022, D.x1 + 0.03, D.y + 0.03];
  Object.assign(s, { x: D.x0, y: D.y, side: 0, wait: D.rest, u: 0, load: 3, roll: 0, spin: 0, push: 0, last: -9, gone: 0, jam: 0 });
  s.step = (dt, world) => {
    const near = world.balls.some((b) => !b.held && b.z < 0.035 && Math.abs(b.y - s.y) < 0.016 && (s.side ? b.x < s.x - 0.01 : b.x > s.x + 0.01) && Math.abs(b.x - s.x) < 0.046);
    if (s.wait > 0.15 && world.balls.some((b) => !b.held && b.speed < 0.12 && b.z < 0.03 && b.y > s.y && b.y < s.y + 0.03 && Math.abs(b.x - s.x) < 0.035)) s.wait = 0.15; // une bille à bord : elle appareille
    if (near && s.wait <= 0) { if ((s.jam += dt) > 0.35) Object.assign(s, { u: 1 - s.u, side: 1 - s.side, jam: 0 }); } else s.jam = 0; // coincée contre le quai : la barque recule
    if (s.wait > 0) s.wait -= dt;
    else if (!near) { s.u = clamp(s.u + dt / D.time, 0, 1); if (s.u >= 1) Object.assign(s, { u: 0, side: 1 - s.side, wait: D.rest }); }
    const k = s.u * s.u * (3 - 2 * s.u), t = s.side ? 1 - k : k, x = D.x0 + (D.x1 - D.x0) * t;
    s.push = Math.max(0, s.push - dt / 0.35);
    const y = D.y + 0.007 * Math.sin(Math.PI * s.push);
    s.spin += (-s.roll * 60 - s.spin * 3.2) * dt; s.roll += s.spin * dt;
    s.gone = Math.max(0, s.gone - dt);
    Object.assign(s, { x, y, ax: x - D.half, ay: y });
  };
  s.onHit = (b, c, hard, world) => {
    if (hard < 0.14 || world.time < s.last + 0.25) return;
    s.last = world.time; s.push = 1; s.spin += (c.ny > 0 ? -1 : 1) * Math.min(3, 1 + hard);
    world.emit('mec', { name: 'barque', voice: 'pierre', shape: s, ball: b, strength: Math.min(1, hard), x: b.x, y: b.y });
  };
  return s;
};

/** Le treuil : la bille est dans la roue ; chaque pas (batteur gauche, batteur droit, à tour de rôle) la hisse. */
export const WALK = { step: 0.36, slip: 0.1, idle: 0.2, late: 5, quick: 2.7, rush: 6 };
const treadwheel = () => ({
  kind: 'treuil', at: [WHEEL.x, WHEEL.y - 0.03], r: 0.03, out: false, rise: 0, ball: null, angle: 0, turn: 0, goal: 0, clock: 0, steps: 0, side: 0, freed: -9, from: null,
  spot(a) { return [WHEEL.x - WHEEL.r * Math.sin(a), WHEEL.y, WHEEL.z - WHEEL.r * Math.cos(a)]; },
  tend(dt, world) {
    this.rise = clamp(this.rise + (this.out ? dt : -dt) / 0.4, 0, 1);
    if (this.ball && (this.ball.held !== this || !world.balls.includes(this.ball))) this.ball = null;
    if (this.ball) return;
    this.turn += dt * (world.dead ? 0.05 : 0.22);
    if (world.dead || world.time < this.freed + 0.4) return;
    for (const b of world.balls) if (onFloor(b) && Math.hypot(b.x - WHEEL.x, b.y - WHEEL.y) < WHEEL.catch) {
      Object.assign(this, { ball: b, clock: 0, angle: 0, goal: 0.12, steps: 0, side: 0, from: [b.x, b.y] });
      b.held = this;
      return world.emit('mec', { name: 'treuil', voice: 'verrou', ball: b, x: b.x, y: b.y, strength: 1 });
    }
  },
  step(b, dt, world) {
    this.clock += dt;
    this.goal += dt * (this.clock > WALK.late ? 1.6 : WALK.idle);
    const was = this.angle;
    this.angle += clamp((this.goal - this.angle) * Math.min(1, dt * 14), 0, dt * 5);
    this.turn += this.angle - was;
    const k = Math.min(1, this.clock / 0.18), [x, y, z] = this.spot(this.angle);
    Object.assign(b, REST, { x: this.from[0] + (x - this.from[0]) * k, y: this.from[1] + (y - this.from[1]) * k, z: 0.0137 + (z - 0.0137) * k });
    if (this.angle < Math.PI * 0.98) return;
    const [px, py, pz] = RAMPS.treuil[0];
    Object.assign(b, { held: null, x: px, y: py - 0.002, z: pz + 0.0138, vx: 0.04, vy: -0.45, vz: 0 });
    Object.assign(this, { ball: null, freed: world.time });
    world.emit('mec', { name: 'hisse', voice: 'chaine', ball: b, time: this.clock, steps: this.steps, quick: this.clock < WALK.quick, x: b.x, y: b.y, strength: 1 });
  },
  press(world, side) {
    if (!this.ball) return false;
    const good = side !== this.side;
    this.goal = Math.min(Math.PI, this.goal + (good ? WALK.step : WALK.slip));
    if (good) this.steps++;
    this.side = side;
    world.emit('mec', { name: 'pas', voice: 'rouage', good, step: this.steps, ball: this.ball, x: this.ball.x, y: this.ball.y, strength: good ? 0.7 : 0.25 });
    return true;
  },
  clear() { this.out = false; },
});

export function build() {
  const p = new Plan();
  p.bottom();
  well(p, { ...SEAL, depth: 0.03, scale: 0.086, top: 0.61 });

  // À gauche : le chemin de ronde, puis le mur qui renvoie au port tout ce qui tombe derrière la tour.
  p.wall([X(-0.1865), 0.645], [X(-0.19), 0.985]);
  p.path(at([[-0.19, 0.985], [0.0, 0.9345], [0.108, 0.903], [0.099, 0.79], [0.083, 0.668]]), { h: 0.03 });
  p.add(new Wall([X(-0.264), 1.0], [X(-0.19), 0.985], { z1: 0.034, r: 0.001, oneWay: [0.2, 0.98], name: 'portillon-g' }));
  p.post([X(-0.1785), 0.6385], [X(-0.1125), 0.6385], [X(0.0125), 0.6385], [X(0.0785), 0.6395]);
  // Le pied de la tour : un entonnoir vers la porte, et la carrière à côté.
  p.wall([X(-0.1125), 0.645], [X(-0.087), 0.772]);
  p.wall([X(-0.087), 0.772], [X(-0.087), 0.84]);
  p.wall([X(-0.087), 0.8165], [X(-0.023), 0.8165], { kind: 'none', material: 'felt', r: 0.002 });
  p.wall([X(-0.023), 0.84], [X(-0.023), 0.768]);
  p.post([X(-0.021), 0.762]);
  p.makeHole({ name: 'porte', ...PORTE, out: [0.22, -1.1] });
  p.bank('pierre', [X(-0.0145), 0.7535], [X(0.0295), 0.7345], 2, { gap: 0.003 });
  p.wall([X(-0.021), 0.7775], [X(0.036), 0.7535], { kind: 'matte#b89a6c', material: 'felt', r: 0.002, h: 0.03 });
  p.wall([X(0.0145), 0.645], [X(0.032), 0.735]);
  // Le quai : la roue à écureuil a son couloir, fermé au fond.
  p.wall([X(0.2), 0.668], [X(0.2), 0.818]);
  p.wall([X(0.2), 0.818], [RIGHT + 0.0005, 0.868]);
  p.wall([X(0.2), 0.8155], [RIGHT, 0.8155], { kind: 'none', material: 'felt', r: 0.002 });
  p.post([X(0.2), 0.662]);
  p.lid(X(0.2), 0.8155, RIGHT, 0.866);
  p.lid(X(-0.021), 0.755, X(0.045), 0.84);
  p.lid(X(-0.121), 0.66, X(-0.087), 0.8);
  p.lid(X(-0.1), 0.835, X(-0.01), 0.935);

  p.shoulder([LEFT, 0.447], [LEFT + 0.0165, 0.436], [LEFT, 0.385]);
  p.shoulder([RIGHT, 0.447], [RIGHT - 0.0165, 0.436], [RIGHT, 0.385]);
  KILNS.forEach(([x, y]) => p.bumper(x, y));

  p.track('spirale', RAMPS.spirale, { half: 0.0245, wireFrom: 0.3 });
  for (const k of ['palier', 'terrasse', 'sommet', 'treuil']) p.track(k, RAMPS[k], { wireFrom: 0 });
  p.track('aqueduc', RAMPS.aqueduc, { half: 0.0245, wireFrom: 0.24 });
  const R = p.ramps;
  R.spirale.branches = [R.palier, R.terrasse, R.sommet]; for (const r of R.spirale.branches) r.branchOf = R.spirale;
  p.on('spirale-entree', 'spirale', 0.05);
  p.on('spirale', 'spirale', 0.86);
  p.on('terrasse', 'terrasse', 0.3);
  p.on('degres', 'sommet', 0.5);
  p.on('aqueduc-entree', 'aqueduc', 0.04);
  p.on('aqueduc', 'aqueduc', 0.3);
  p.spinner('tourniquet-g', X(-0.2295), 0.74, 0.03);
  p.sensor('orbite-g', X(-0.2295), 0.845, 0.032, 0.008);
  p.sensor('port', X(0.15), 0.7, 0.045, 0.008);
  p.sensor('quai', X(0.16), 0.88, 0.045, 0.012);

  p.tour = tower(p);
  p.barge = barge(p);
  p.engine = treadwheel();
  p.device((dt, w) => { p.tour.tend(dt, w); p.engine.tend(dt, w); });
  p.places = { porte: [PORTE.x, PORTE.y], barque: [X(0.15), 0.775], treuil: [WHEEL.x, WHEEL.y - 0.02], carriere: [X(0.007), 0.735], sommet: [T.x, T.y], pierre: [X(0.007), 0.735] };
  return p;
}
void TURN;
/** Barque à quai : pour mesurer les tirs. */
export const opening = (t) => { t.barge.wait = 99; };
