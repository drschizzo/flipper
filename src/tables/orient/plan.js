// Le Rapide d'Orient : la voie coupe le plateau d'un tunnel à l'autre. Le train sort de la montagne à gauche, s'arrête en gare
// devant le joueur, repart, disparaît, passe au fond sur son viaduc, et revient. On vise ses wagons : la bille monte à bord et descend
// à la correspondance choisie. Derrière la voie : le viaduc, la plaque tournante et son tunnel de neige, la rampe de la gare, le foyer
// de la chaudière, les valises.
import { AXIS, LEFT, RIGHT, X } from '../../kit/cabinet.js';
import { Plan } from '../../kit/plan.js';
import { REST, onFloor } from '../../kit/mecas.js';
import { Track } from '../../physics/track.js';
import { well } from '../../kit/hatch.js';

export const ROSE = { x: AXIS, y: 0.4125, r: 0.0515 };
/** La voie au ras du plateau, puis celle du fond, sur son viaduc. */
export const LINE = 0.7;
export const VOIE = [[0.045, 0.86, 0], [0.045, 0.79, 0], [0.0475, 0.745, 0], [0.066, 0.7125, 0], [0.105, 0.7, 0], [0.19, 0.7, 0], [0.28, 0.7, 0], [0.37, 0.7, 0], [0.455, 0.7, 0], [0.494, 0.7125, 0], [0.5125, 0.745, 0], [0.515, 0.79, 0], [0.515, 0.86, 0]];
export const VIADUC = [[0.64, 1.352, 0.056], [0.54, 1.325, 0.056], [0.42, 1.302, 0.056], [0.284, 1.294, 0.056], [0.15, 1.302, 0.056], [0.035, 1.325, 0.056], [-0.065, 1.352, 0.056]];
/** Le bout du quai, au bord du viaduc : [x, y, centre de la bille]. */
export const QUAI = [0.284, 1.2555, 0.0935];
/** Le convoi, de la cheminée à la lanterne rouge : longueur de chaque voiture, et ce qui les sépare. */
export const CARS = [0.066, 0.033, 0.057, 0.057, 0.057, 0.057];
export const GAP = 0.005;
export const TALL = 0.036; // hauteur sur laquelle on les heurte
const HALF = 0.0135; // demi-largeur
export const LENGTH = CARS.reduce((s, l) => s + l + GAP, -GAP);
export const TUNNEL = { y: 0.775, west: 0.0735, east: 0.4865, roof: 0.05 };
export const PLAQUE = { x: 0.193, y: 0.8385, r: 0.0195, R: 0.0315 };
export const NEIGE = { x: 0.1945, y: 0.943, r: 0.0195 };
export const FOYER = { x: 0.3185, y: 0.812 };
export const VALISES = { a: [0.3555, 0.788], b: [0.4775, 0.818] };
export const BUMPERS = [[0.369, 0.94], [0.4415, 0.985], [0.379, 1.048]];
export const TELEGRAPHE = { x: LEFT + 0.0165, y0: 0.479, y1: 0.531 };
export const HORLOGE = { x: RIGHT - 0.0165, y0: 0.479, y1: 0.531 };
export const CHAUDIERE = { x: 0.445, y: 0.872 };

export const RAMPS = {
  viaduc: [[0.128, 0.787, 0], [0.11, 0.85, 0.0105], [0.1025, 0.92, 0.0235], [0.112, 0.985, 0.036], [0.117, 1.03, 0.0455], [0.105, 1.067, 0.054], [0.0815, 1.071, 0.06], [0.061, 1.037, 0.0645], [0.0475, 0.985, 0.066], [0.041, 0.92, 0.0655], [0.0405, 0.85, 0.0635], [0.0415, 0.74, 0.0605], [0.045, 0.63, 0.0568], [0.055, 0.53, 0.0522], [0.0655, 0.44, 0.0468], [0.086, 0.382, 0.0415], [0.108, 0.342, 0.037], [0.112, 0.317, 0.034]],
  gare: [[0.2575, 0.787, 0], [0.2665, 0.85, 0.0115], [0.277, 0.93, 0.027], [0.284, 1.02, 0.045], [0.284, 1.11, 0.0635], [0.284, 1.186, 0.077]],
  est: [[0.476, 1.064, 0.0835], [0.503, 1.035, 0.0825], [0.5205, 0.985, 0.0805], [0.5265, 0.93, 0.0775], [0.5265, 0.83, 0.0725], [0.526, 0.72, 0.0665], [0.522, 0.62, 0.0605], [0.511, 0.53, 0.054], [0.496, 0.44, 0.0475], [0.474, 0.382, 0.042], [0.452, 0.342, 0.037], [0.448, 0.317, 0.034]],
};

/**
 * Le train. `leg` : 'front' (voie du plateau), 'est' (tunnel), 'fond' (viaduc), 'ouest' (tunnel) ; `s` : où est son tampon avant.
 * Une bille à bord est tenue mais voyage : elle descend à l'est (rail droit) ou à l'ouest (rail gauche), selon `side`.
 */
class Train {
  constructor(p) {
    Object.assign(this, { name: 'train', on: true, moving: true, material: 'metal', p, run: false, leg: 'ouest', s: 0, clock: 0, wait: 4, v: 0, pace: 1, side: 0, stop: 2.6, halted: false, halt: 0, doors: true, quay: [], seats: CARS.map(() => null), box: [LEFT, LINE - 0.02, RIGHT, 0.79], last: -9, laps: 0, steam: 0, deep: false, kept: new Set() });
    this.hold = { name: 'train', balls: [], step: (b, dt, world) => this.carry(b, dt, world) };
    this.front = new Track('voie', VOIE, { wireFrom: 1 });
    this.back = new Track('viaduc-voie', VIADUC, { wireFrom: 1 });
    this.heads = CARS.map((_, i) => CARS.slice(0, i).reduce((s, l) => s + l + GAP, 0));
    this.park = this.reach(this.front, 0.4655);
    this.dock = this.reach(this.back, RAMPS.gare.at(-1)[0]);
  }
  /** Abscisse curviligne où la voie croise `x`, sur sa partie droite. */
  reach(t, x) { let best = 0, d = 9; for (let i = 0; i < t.n; i++) { const e = Math.abs(t.p[3 * i] - x) + (t === this.front && t.p[3 * i + 1] > 0.73 ? 1 : 0); if (e < d) (d = e), (best = i * t.step); } return best; }
  get path() { return this.leg === 'front' ? this.front : this.leg === 'fond' ? this.back : null; }
  get riders() { return this.seats.filter(Boolean); }
  /** Point [x, y, z] de la voie en `s` ; null hors d'elle. */
  spot(s, t = this.path) {
    if (!t || s < 0 || s > t.length) return null;
    const f = Math.min(t.n - 1.001, s / t.step), i = Math.floor(f), a = t.point(i), b = t.point(i + 1);
    return a.map((v, k) => v + (b[k] - v) * (f - i));
  }
  /** Les deux bogies de la voiture `i`, ou null si elle est sous la montagne. */
  car(i) {
    const s = this.s - this.heads[i], a = this.spot(s - 0.009), b = this.spot(s - CARS[i] + 0.009);
    return a && b ? [a, b] : null;
  }
  /** Le convoi est-il sur le plateau, portes à portée ? */
  get shown() { return this.leg === 'front' && this.s > 0.12 && this.s - LENGTH < this.front.length - 0.12; }
  call(k = 3) { this.run = true; this.pace = Math.max(this.pace, k); }
  clear() {
    for (const b of [...this.seats, ...this.quay]) if (b?.held === this.hold) Object.assign(b, { held: null, locked: false });
    Object.assign(this, { seats: CARS.map(() => null), quay: [], leg: 'ouest', clock: 0, wait: 4, s: 0, side: 0, pace: 1, halted: false, halt: 0, doors: true });
    this.kept.clear();
  }
  /** Monte à quai : le prochain wagon libre la prend. */
  board(b, world) {
    Object.assign(b, { held: this.hold, track: null, branch: null });
    this.quay.push(b);
    b.ride = { x: b.x, y: b.y, z: b.z, t: 0 };
    this.call(4);
    if (this.leg === 'ouest') Object.assign(this, { leg: 'est', clock: 0, wait: 1.4 }); // sous la montagne, il fait demi-tour
    world.emit('train', { name: 'quai', ball: b, x: 0.284, y: 1.2, strength: 1 });
  }
  sit(b, i, world, name) {
    this.quay = this.quay.filter((o) => o !== b);
    this.seats[i] = b;
    Object.assign(b, { held: this.hold, track: null });
    b.ride = { x: b.x, y: b.y, z: b.z, t: 0, car: i };
    this.side = 0;
    world.emit('train', { name, car: i - 2, ball: b, x: Math.min(0.54, Math.max(0.05, b.x)), y: Math.min(1.2, b.y), strength: 1 });
  }
  query(x, y, z, R, c) {
    if (this.leg !== 'front' || z - R > TALL) return false;
    let best = 0;
    for (let i = 0; i < CARS.length; i++) {
      const q = this.car(i);
      if (!q) continue;
      const [a, b] = q, ux = b[0] - a[0], uy = b[1] - a[1], l = Math.hypot(ux, uy), e = i ? 0.0045 : 0.002, t = Math.max(-e / l, Math.min(1 + e / l, ((x - a[0]) * ux + (y - a[1]) * uy) / (l * l)));
      const dx = x - a[0] - t * ux, dy = y - a[1] - t * uy, d = Math.hypot(dx, dy), depth = R + HALF - d;
      if (depth <= best || d < 1e-6) continue;
      best = depth;
      Object.assign(c, { nx: dx / d, ny: dy / d, nz: 0, depth: Math.min(depth, 0.006), vx: (-ux / l) * this.v, vy: (-uy / l) * this.v });
      this.touch = i;
    }
    return best > 0;
  }
  onHit(b, c, hard, world) {
    const i = this.touch;
    if (world.dead) return;
    if (i > 1 && this.doors && !this.seats[i] && !b.held && b.z < 0.04) return this.sit(b, i, world, 'monte');
    // La locomotive écarte ce qui traîne sur la voie.
    if (i === 0 && this.v > 0.05) { const out = b.vx * c.nx + b.vy * c.ny; if (out < 0.7) { b.vx += (0.7 - out) * c.nx; b.vy += (0.7 - out) * c.ny; } }
    if (hard < 0.2 || world.time < this.last + 0.25) return;
    this.last = world.time;
    world.emit('train', { name: 'heurt', car: i, ball: b, x: b.x, y: b.y, strength: hard });
  }
  tend(dt, world) {
    this.steam += this.v * dt;
    for (const b of world.balls) if (!b.held && b.track === this.p.ramps.gare && b.at > this.p.ramps.gare.n - 5) this.board(b, world);
    // Là où rien ne devrait rouler : le passage de service ramène à la plaque tournante.
    for (const b of world.balls) if (onFloor(b) && b.z < 0.0142 && b.y > 0.8 && (b.x < 0.155 ? b.x < 0.07 || b.y > 0.94 : b.x < 0.262 && (b.y > 0.975 || (b.x > 0.228 && b.y > 0.82)))) this.p.hole.plaque.send(b, this.p.hole.plaque, 0.4, 0.2);
    this.quay = this.quay.filter((b) => b.held === this.hold && world.balls.includes(b));
    this.seats = this.seats.map((b) => (b && b.held === this.hold && world.balls.includes(b) ? b : null));
    if (!this.run || world.dead) { this.v = 0; return; }
    const busy = this.riders.some((b) => !this.kept.has(b)) || this.quay.length, hidden = !this.path;
    if (!busy) this.pace += (1 - this.pace) * Math.min(1, dt * 1.5); else this.pace = Math.max(this.pace, 2.6);
    if (hidden) {
      this.v = 0;
      this.clock += dt * (busy ? 4 : this.pace);
      if (this.clock < this.wait) return;
      Object.assign(this, { leg: this.leg === 'ouest' ? 'front' : 'fond', s: 0, clock: 0, halted: false });
      if (this.leg === 'front') { this.laps++; world.emit('train', { name: 'siffle', x: 0.05, y: 0.75, strength: 1 }); }
      return;
    }
    let goal = 0.25 * this.pace;
    if (this.leg === 'front' && !this.halted) {
      const left = this.park - this.s;
      if (left < 0.1 && !busy) goal = Math.max(0.035, goal * Math.min(1, left / 0.09));
      if (left <= 0.001) { this.halted = true; this.halt = busy ? 0 : this.stop; if (this.halt) world.emit('train', { name: 'gare', x: 0.28, y: LINE, strength: 1 }); }
    }
    if (this.halt > 0) { this.halt -= busy ? dt * 6 : dt; goal = 0; if (this.halt <= 0) world.emit('train', { name: 'part', x: 0.45, y: LINE, strength: 1 }); }
    this.v += (goal - this.v) * Math.min(1, dt * (goal ? 5 : 20));
    const was = this.s;
    this.s += this.v * dt;
    if (this.leg === 'fond' && this.quay.length) for (let i = 2; i < CARS.length; i++) { const m = this.heads[i] + CARS[i] / 2; if (!this.seats[i] && this.quay.length && was - m < this.dock && this.s - m >= this.dock) this.sit(this.quay[0], i, world, 'embarque'); }
    if (this.s - LENGTH > this.path.length) Object.assign(this, { leg: this.leg === 'front' ? 'est' : 'ouest', clock: 0, wait: this.leg === 'front' ? 1.4 : 7 });
  }
  carry(b, dt, world) {
    const q = b.ride;
    q.t += dt;
    if (this.quay.includes(b)) {
      const k = Math.min(1, q.t / 0.3), i = this.quay.indexOf(b);
      Object.assign(b, REST, { x: q.x + (QUAI[0] - q.x) * k, y: q.y + (QUAI[1] - i * 0.03 - q.y) * k, z: q.z + (QUAI[2] - i * 0.002 - q.z) * k });
      return;
    }
    const i = q.car, c = this.seats[i] === b ? this.car(i) : null;
    if (c) {
      const k = Math.min(1, q.t / 0.16), g = [(c[0][0] + c[1][0]) / 2, (c[0][1] + c[1][1]) / 2, (c[0][2] + c[1][2]) / 2 + 0.0225];
      Object.assign(b, REST, { x: q.x + (g[0] - q.x) * k, y: q.y + (g[1] - q.y) * k, z: q.z + (g[2] - q.z) * k + 0.012 * Math.sin(Math.PI * k) });
      q.in = true;
      return;
    }
    if (!q.in) return;
    // Sous la montagne : c'est là qu'on descend, si c'est le bon côté.
    Object.assign(b, REST, { z: 0.02 });
    const half = this.heads[i] + CARS[i] / 2, east = this.leg === 'est' || (this.leg === 'front' && this.s - half > this.front.length / 2), west = this.leg === 'ouest' || (this.leg === 'fond' && this.s - half > this.back.length / 2);
    if (this.kept.has(b) || !(east || west)) return;
    if (this.side && this.side !== (west ? 1 : -1)) return;
    this.drop(b, west ? 1 : -1, world);
  }
  drop(b, side, world) {
    const t = side > 0 ? this.p.ramps.viaduc : this.p.ramps.est, i = side > 0 ? this.west : 2, [x, y, z] = t.point(i);
    if (world.balls.some((o) => o !== b && !o.held && Math.hypot(o.x - x, o.y - y) < 0.034 && o.z > 0.05)) return;
    this.seats = this.seats.map((o) => (o === b ? null : o));
    Object.assign(b, REST, { held: null, locked: false, x, y, z: z + 0.0145, vx: 0.4 * t.t[3 * i], vy: 0.4 * t.t[3 * i + 1] });
    world.emit('train', { name: 'descend', side, ball: b, x, y, strength: 1 });
  }
}

/** La plaque tournante : trois voies, une à la fois ; elle s'y arrête, puis passe à la suivante. */
class Plaque {
  constructor() { Object.assign(this, { angle: -Math.PI / 2, i: 0, clock: 0, turning: false, spin: 0 }); }
  get ways() { return WAYS; }
  tend(dt) {
    if (this.turning) { this.clock += dt; if (this.clock > DWELL) { this.clock = 0; this.i = (this.i + 1) % WAYS.length; } }
    const goal = WAYS[this.i].at, off = Math.atan2(Math.sin(goal - this.angle), Math.cos(goal - this.angle));
    this.angle += off * Math.min(1, dt * 12);
    this.spin = off;
  }
}
export const DWELL = 0.95;
export const WAYS = [
  { name: 'ouest', at: (-103 * Math.PI) / 180, out: [0.075, -1.15] },
  { name: 'neige', at: Math.PI / 2, out: [0.01, 1.25] },
  { name: 'est', at: (-64 * Math.PI) / 180, out: [0.3, -1.15] },
];
/** La chaudière : une pression que le foyer nourrit, et qui retombe. */
class Boiler {
  constructor() { Object.assign(this, { kind: 'vapeur', at: [CHAUDIERE.x, CHAUDIERE.y], out: false, rise: 0, ball: null, p: 0.15, r: 0.03 }); }
  stoke(k) { this.p = Math.min(1, this.p + k); }
  tend(dt) { this.p = Math.max(0, this.p - dt * (this.out ? 0.026 : 0.02)); this.rise += (Number(this.out) - this.rise) * Math.min(1, dt * 3); }
  step() {}
  clear() { this.out = false; this.ball = null; }
}

export function build() {
  const p = new Plan();
  p.bottom();
  well(p, { ...ROSE, depth: 0.03, scale: 0.088, top: 0.61 });
  const T = TUNNEL;
  // Les deux bouches de tunnel ; la montagne ferme les coins.
  p.wall([LEFT, T.y], [T.west, T.y], { kind: 'none', material: 'felt' });
  p.path([[T.west, T.y], [0.1, 0.79]]);
  p.wall([RIGHT, T.y], [T.east, T.y], { kind: 'none', material: 'felt' });
  p.path([[T.east, T.y], [T.east, 0.884], [0.553, 0.918]]);
  // La plaque tournante, dans sa tranchée ; au bout, le tunnel de neige.
  p.path([[0.1565, 0.79], [0.1625, 0.88], [0.1725, 0.966]]);
  p.wall([0.1725, 0.966], [0.2165, 0.966], { kind: 'none', material: 'felt' });
  p.path([[0.2165, 0.966], [0.2245, 0.88], [0.2295, 0.79]]);
  p.makeHole({ name: 'plaque', ...PLAQUE, out: WAYS[0].out });
  p.makeHole({ name: 'neige', ...NEIGE });
  p.lid(0.158, 0.9, 0.23, 0.966, 0.036);
  // Le long de la rampe de la gare, jusqu'à l'arche : la bille lancée y tombe vers les bouées.
  p.path([[0.2865, 0.79], [0.2945, 0.85], [0.3045, 0.93], [0.311, 1.02], [0.311, 1.2105]]);
  p.bank('valises', VALISES.a, VALISES.b, 3, { gap: 0.004 });
  p.post([0.3505, 0.787]);
  for (const [x, y] of BUMPERS) p.bumper(x, y);
  p.target('telegraphe', [TELEGRAPHE.x, TELEGRAPHE.y0], [TELEGRAPHE.x, TELEGRAPHE.y1]);
  p.target('horloge', [HORLOGE.x, HORLOGE.y1], [HORLOGE.x, HORLOGE.y0]);
  for (const [w, s] of [[LEFT, 1], [RIGHT, -1]]) {
    p.shoulder([w, 0.574], [w + s * 0.0225, 0.545], [w, 0.539]);
    p.shoulder([w, 0.442], [w + s * 0.018, 0.427], [w, 0.383]);
  }
  p.track('viaduc', RAMPS.viaduc, { half: 0.0245, wireFrom: 0.3 });
  p.track('gare', RAMPS.gare, { half: 0.0245, wireFrom: 1 });
  p.track('est', RAMPS.est, { wireFrom: 0 });
  const train = new Train(p), plaque = new Plaque(), boiler = (p.engine = new Boiler());
  { const t = p.ramps.viaduc; let d = 9; for (let i = 0; i < t.n; i++) { const e = Math.hypot(t.p[3 * i] - 0.0475, t.p[3 * i + 1] - 0.985); if (e < d) (d = e), (train.west = i); } }
  p.add(train);
  p.device((dt, w) => { train.tend(dt, w); plaque.tend(dt); boiler.tend(dt); });
  p.spinner('tourniquet', FOYER.x, FOYER.y);
  p.sensor('foyer', 0.327, 0.872, 0.022, 0.008);
  p.on('viaduc-entree', 'viaduc', 0.13);
  p.on('viaduc', 'viaduc', 0.27);
  p.on('gare-entree', 'gare', 0.12);
  p.on('gare', 'gare', 0.8);
  p.places = { wagon: [0.28, LINE], train: [0.28, LINE], vapeur: [CHAUDIERE.x, CHAUDIERE.y], gare: [0.28, 0.86], valises: [0.416, 0.803], suspect: [0.28, LINE], bagage: [0.416, 0.803] };
  return Object.assign(p, { train, plaque, boiler });
}
export const TROUS = ['plaque'];
export const opening = (t) => { t.train.run = false; for (const d of t.drops) d.down = true; };
void X;
