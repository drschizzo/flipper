// La Grande Vague : au milieu, la lame ; elle se dresse, prend la bille dans son creux et la jette sur un rail. Une rampe
// s'enroule sous la crête, l'autre part dans le vent du sud et passe derrière tout. Trois barques gardent le mont Fuji.
import { AXIS, LEFT, RIGHT, X, at } from '../../kit/cabinet.js';
import { Plan } from '../../kit/plan.js';
import { well } from '../../kit/hatch.js';
import { Wall } from '../../physics/shapes.js';
import { REST, Rotor, onFloor } from '../../kit/mecas.js';

/** Le cachet rouge du médaillon : dans la descente, il s'ouvre sur la table du dessous. */
export const SEAL = { x: AXIS, y: 0.415, r: 0.05 };
export const FUJI = { x: X(0.036), y: 0.865, r: 0.0215 };
export const BUMPERS = [[X(0.101), 1.15], [X(0.093), 1.065], [X(0.185), 1.046]];
export const BOATS = [[X(-0.002), 0.704], [X(0.036), 0.726], [X(0.074), 0.704]];
export const BOAT = { half: 0.0108, r: 0.0068 };
/** Le creux de la lame, et son chemin jusqu'à la crête. */
export const HOLLOW = { x: X(-0.078), y: 0.768, r: 0.03 };
export const CREST = [X(-0.052), 0.862, 0.131];
export const MILL = { x: X(0.1665), y: 0.775, length: 0.0275 };
/** L'horizon : ce qui tombe du large roule vers le moulin. */
export const SHORE = [[X(-0.213), 0.962], [X(-0.0275), 0.934], [X(0.1625), 0.868]];
export const RAMPS = {
  crete: at([[-0.155, 0.628, 0], [-0.1555, 0.69, 0.02], [-0.156, 0.755, 0.047], [-0.1555, 0.795, 0.0605], [-0.1605, 0.818, 0.0655], [-0.179, 0.8285, 0.0672], [-0.1975, 0.818, 0.0665], [-0.2025, 0.795, 0.065], [-0.203, 0.74, 0.0615], [-0.203, 0.65, 0.0555], [-0.1985, 0.55, 0.0495], [-0.187, 0.44, 0.0445], [-0.173, 0.36, 0.0382], [-0.168, 0.318, 0.034]]),
  vent: at([[0.1335, 0.628, 0], [0.136, 0.7, 0.017], [0.141, 0.79, 0.04], [0.144, 0.87, 0.06], [0.137, 0.95, 0.084], [0.108, 1.03, 0.103], [0.05, 1.094, 0.1145], [-0.03, 1.13, 0.1165], [-0.11, 1.122, 0.1155], [-0.18, 1.08, 0.1138], [-0.23, 1.0, 0.1115], [-0.2525, 0.9, 0.108], [-0.254, 0.77, 0.1005], [-0.2525, 0.63, 0.0785], [-0.242, 0.48, 0.055], [-0.222, 0.378, 0.04], [-0.2125, 0.322, 0.034]]),
  haut: at([[-0.047, 0.866, 0.131], [-0.01, 0.884, 0.1275], [0.04, 0.898, 0.1235], [0.1, 0.9, 0.119], [0.158, 0.885, 0.1135], [0.205, 0.838, 0.1055], [0.226, 0.76, 0.0945], [0.2285, 0.65, 0.079], [0.221, 0.53, 0.062], [0.2, 0.42, 0.047], [0.176, 0.355, 0.0378], [0.168, 0.318, 0.034]]),
};

/** La lame : elle monte avec la bille ; lâchée à la crête, elle part sur le rail ; trop tard, tout s'écroule. */
export const SURGE = { rise: 1.9, from: 0.74, hold: 0.75 };
const lame = (table) => ({
  kind: 'lame', at: [HOLLOW.x, HOLLOW.y], r: HOLLOW.r, out: false, rise: 0, ball: null, clock: 0, freed: -9, broke: -9,
  /** 0 au creux, 1 à la crête. */
  get level() { return this.ball ? Math.min(1, Math.max(0, this.clock - 0.3) / SURGE.rise) : 0; },
  get ripe() { return this.level >= SURGE.from; },
  tend(dt, world) {
    this.rise = Math.max(0, Math.min(1, this.rise + (this.out || this.ball ? dt : -dt) / 0.7));
    if (this.ball && this.ball.held !== this) this.ball = null;
    if (!this.out || this.ball || this.rise < 1 || world.dead || world.time < this.freed + 1.2) return;
    for (const b of world.balls) {
      if (!onFloor(b) || Math.hypot(b.x - this.at[0], b.y - this.at[1]) > this.r) continue;
      Object.assign(this, { ball: b, clock: 0, from: [b.x, b.y], told: false });
      b.held = this;
      return world.emit('mec', { name: 'lame-prise', voice: 'vague', ball: b, x: b.x, y: b.y, strength: 1 });
    }
  },
  /** Où est la bille à la hauteur `u` : elle remonte le ventre de la lame, puis file sous la crête. */
  path(u) {
    const [x1, y1, z1] = CREST, k = u * u * (3 - 2 * u);
    return [this.at[0] + (x1 - this.at[0]) * k - 0.02 * Math.sin(Math.PI * u), this.at[1] + 0.03 * Math.sin(u * Math.PI * 0.5) + (y1 - this.at[1] - 0.03) * k, 0.0136 + (z1 - 0.0136) * u ** 1.25];
  },
  step(b, dt, world) {
    this.clock += dt;
    const p = this.path(this.level), k = Math.min(1, this.clock / 0.3);
    Object.assign(b, REST, { x: this.from[0] + (p[0] - this.from[0]) * k, y: this.from[1] + (p[1] - this.from[1]) * k, z: p[2] });
    if (this.ripe && !this.told) { this.told = true; world.emit('mec', { name: 'lame-crete', voice: 'eau', ball: b, x: b.x, y: b.y, strength: 0.8 }); }
    if (this.clock > 0.3 + SURGE.rise + SURGE.hold) this.crash(world, 'lame-tombe');
  },
  crash(world, name) {
    const b = this.ball, high = this.level;
    Object.assign(b, { held: null, x: this.at[0], y: this.at[1] - 0.01, z: 0.0136, vx: 0.03, vy: -0.75, vz: 0 });
    Object.assign(this, { ball: null, freed: world.time, broke: world.time });
    world.emit('mec', { name, voice: 'vague', ball: b, high, x: b.x, y: b.y, strength: 1 });
  },
  press(world) {
    const b = this.ball;
    if (!b || this.clock < 0.45) return;
    if (!this.ripe) return this.crash(world, 'lame-tot');
    const [x, y, z] = table.ramps.haut.point(2), n = table.ramps.haut.point(5), l = Math.hypot(n[0] - x, n[1] - y);
    Object.assign(b, { held: null, x, y, z: z + 0.0137, vx: (0.75 * (n[0] - x)) / l, vy: (0.75 * (n[1] - y)) / l, vz: 0 });
    Object.assign(this, { ball: null, freed: world.time, broke: world.time });
    world.emit('mec', { name: 'lame-jet', voice: 'vague', ball: b, x, y, strength: 1 });
  },
  clear() { this.out = false; if (this.ball) Object.assign(this.ball, { held: null, x: this.at[0], y: this.at[1] - 0.01, z: 0.0136, vy: -0.5 }); this.ball = null; },
});

/** Une barque : elle pivote sur son ancre et y revient en se balançant ; chargée, elle s'enfonce et laisse passer. */
class Barque extends Rotor {
  constructor(i, x, y) {
    super({ name: `barque-${i + 1}`, x, y, arms: 2, length: BOAT.half, r: BOAT.r, hub: BOAT.r, z1: 0.024, material: 'wood', voice: 'porte', free: true });
    Object.assign(this, { i, roll: 0, rollV: 0, sunk: false, dip: 0, hitAt: -9 });
  }
  step(dt, world) {
    this.omega += (-900 * this.angle - 9 * this.omega) * dt;
    this.angle = Math.max(-0.34, Math.min(0.34, this.angle + this.omega * dt));
    this.rollV += (-260 * this.roll - 3.2 * this.rollV) * dt;
    this.roll += this.rollV * dt;
    // Elle ne remonte pas sous une bille, et s'écarte pour celle qui revient du Fuji.
    const back = world?.balls.some((b) => onFloor(b) && b.x > X(-0.026) && b.x < X(0.098) && b.y > this.y - 0.004 && b.y < 0.93), under = world?.balls.some((b) => onFloor(b) && Math.hypot(b.x - this.x, b.y - this.y) < 0.034);
    const down = this.sunk || back;
    if (down || !under || this.dip < 0.3) this.dip = Math.max(0, Math.min(1, this.dip + (down ? dt / 0.16 : -dt / 0.35)));
    this.on = this.dip < 0.45;
  }
  onHit(b, c, hard, world) {
    this.omega += ((b.x - this.x) * -c.ny + (b.y - this.y) * c.nx) * hard * 700;
    this.rollV += 5 * hard;
    if (hard < 0.25 || world.time < this.hitAt + 0.3) return;
    this.hitAt = world.time;
    world.emit('mec', { name: this.name, voice: this.voice, shape: this, ball: b, strength: hard, x: b.x, y: b.y });
  }
}

export function build() {
  const p = new Plan();
  p.bottom();
  well(p, { ...SEAL, depth: 0.03, scale: 0.086, top: 0.61 });
  // Les deux côtes.
  p.wall([X(-0.222), 0.65], SHORE[0]);
  p.wall([X(0.222), 0.65], [X(0.222), 0.925]);
  p.wall(SHORE[0], SHORE[1]);
  p.wall(SHORE[1], SHORE[2]);
  // Clapet : on sort de la côte, on n'y retombe pas ; ce qui fait le grand tour revient par les lanternes et le moulin.
  p.add(new Wall([0.0185, 0.986], SHORE[0], { z1: 0.034, r: 0.0012, oneWay: [0.44, 0.898], name: 'clapet' }));
  // Le creux de la lame : ses deux bords, et l'écume au fond.
  p.wall([X(-0.1275), 0.638], [X(-0.1275), 0.812]);
  p.wall([X(-0.0275), 0.66], [X(-0.0275), 0.812]);
  p.target('ecume-1', [X(-0.1245), 0.812], [X(-0.0795), 0.822]);
  p.target('ecume-2', [X(-0.0765), 0.822], [X(-0.0305), 0.812]);
  // La baie du Fuji.
  p.wall([X(-0.0275), 0.812], [X(-0.0275), 0.905]);
  p.wall([X(0.0985), 0.64], [X(0.0985), 0.862]);
  p.wall([X(-0.0275), 0.905], [X(0.0985), 0.885], { kind: 'paint#17355e', material: 'felt', r: 0.0018 });
  p.makeHole({ name: 'fuji', ...FUJI, out: [0.09, -1.2] });
  const boats = BOATS.map(([x, y], i) => p.add(new Barque(i, x, y)));
  // Le moulin, au bord du chenal de droite.
  p.wall([X(0.1625), 0.64], [X(0.1625), 0.76]);
  p.wall([X(0.1625), 0.79], SHORE[2]);
  const mill = p.add(new Rotor({ name: 'moulin-roue', ...MILL, arms: 5, r: 0.0028, hub: 0.0062, z1: 0.024, free: true, drag: 0.55, inertia: 1.6e-5, material: 'wood', voice: 'eau' }));
  p.sensor('moulin', X(0.194), 0.71, 0.026, 0.008);
  // Échelle de marée, entre la côte et la rampe.
  p.target('maree', [X(-0.217), 0.634], [X(-0.1855), 0.634]);
  p.post([X(-0.222), 0.645], [X(-0.1815), 0.643], [X(-0.1275), 0.632], [X(-0.0275), 0.654], [X(0.0985), 0.634], [X(0.1625), 0.634], [X(0.222), 0.645]);
  p.lid(X(-0.0265), 0.888, X(0.0975), 0.905);
  // Les vues, sur le flanc gauche ; le cachet, sur le droit.
  [0, 1, 2].forEach((i) => p.target(`vue-${i + 1}`, [0.0262, 0.452 + i * 0.034], [0.0262, 0.482 + i * 0.034]));
  p.shoulder([LEFT, 0.6], [LEFT + 0.0165, 0.562], [LEFT, 0.556]);
  p.shoulder([LEFT, 0.448], [LEFT + 0.0165, 0.442], [LEFT, 0.392]);
  p.target('cachet', [0.5338, 0.535], [0.5338, 0.503]);
  p.shoulder([RIGHT, 0.58], [RIGHT - 0.0165, 0.544], [RIGHT, 0.538]);
  p.shoulder([RIGHT, 0.5], [RIGHT - 0.0165, 0.494], [RIGHT, 0.442]);
  for (const [x, y] of BUMPERS) p.bumper(x, y);

  p.track('crete', RAMPS.crete, { half: 0.0245, wireFrom: 0.165 });
  // Le demi-tour, au pied de la lame : une joue de laque bleue retient la bille lancée trop fort.
  const joue = [[-0.2215, 0.745], ...Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (1 - i / 12); return [-0.179 + 0.0425 * Math.cos(a), 0.8065 + 0.0425 * Math.sin(a)]; })];
  p.path(joue.map(([u, y]) => [X(u), y]), { kind: 'paint#12305a', z: 0.066, h: 0.04, r: 0.0011 });
  p.track('vent', RAMPS.vent, { half: 0.0245, wireFrom: 0.2 });
  p.track('haut', RAMPS.haut, { wireFrom: 0 });
  p.spinner('tourniquet-g', 0.034, 0.79);
  p.sensor('orbite-g', 0.034, 0.86, 0.02, 0.008);
  p.sensor('orbite-d', 0.5265, 0.86, 0.02, 0.008);
  p.on('crete-entree', 'crete', 0.05);
  p.on('crete', 'crete', 0.3);
  p.on('vent-entree', 'vent', 0.035);
  p.on('vent', 'vent', 0.34);

  // La houle : après les jouets, qui posent l'inclinaison à chaque pas.
  const swell = { force: 0.1, power: 0.1, phase: 0, tilt: 0 };
  p.device((dt, world) => {
    swell.power += (swell.force - swell.power) * Math.min(1, dt * 0.8);
    swell.phase += dt * 1.15;
    swell.tilt = Math.sin(swell.phase);
    if (!world.dead) world.gx += swell.power * swell.tilt;
  });
  p.engine = lame(p);
  p.device((dt, world) => p.engine.tend(dt, world));
  p.places = { lame: p.engine.at, barque: [X(0.036), 0.7], ecume: [X(-0.078), 0.81], vue: [0.03, 0.5] };
  return Object.assign(p, { boats, mill, swell });
}
export const TROUS = ['fuji'];
/** Barques chargées et mer plate : pour mesurer les tirs. */
export const opening = (t) => { t.boats.forEach((b) => Object.assign(b, { sunk: true, dip: 1, on: false })); t.swell.force = t.swell.power = 0; };
