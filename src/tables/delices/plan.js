// Le Jardin des délices : un triptyque. À gauche l'Éden, à droite l'Enfer, chacun derrière son volet ; au centre le jardin,
// son étang qui tourne autour de la fontaine rose, sa fraise géante, et l'homme-arbre au bout de l'allée.
import { AXIS, LEFT, RIGHT, X, arcThrough, at } from '../../kit/cabinet.js';
import { Plan } from '../../kit/plan.js';
import { REST, Rotor, door, onFloor, whirl } from '../../kit/mecas.js';
import { well } from '../../kit/hatch.js';

/** Le monde en verre du médaillon (le revers des volets) : dans la descente, il s'ouvre. */
export const GLOBE = { x: AXIS, y: 0.415, r: 0.0515 };
export const EGG = { x: X(0.022), y: 0.832, r: 0.0215 };
export const BERRY = { x: X(0.022), from: 0.715, to: 0.808, r: 0.0195 };
export const PRINCE = { x: X(0.105), y: 0.81, reach: 0.0235 };
export const EARS = { x: X(0.105), y: 0.722, length: 0.0235 };
export const POND = { x: X(0.01), y: 0.945, r: 0.052 };
export const BUMPERS = [[X(-0.105), 0.93], [X(0.072), 1.032], [X(-0.034), 1.046]];
const BUTT = -0.045;
export const FOLD = { y: 0.622, left: [X(-0.1855), X(-0.0875)], right: [X(0.0655), X(0.1985)] };
/** Trois bêtes de l'Éden, sur le flanc gauche. */
export const BEASTS = Array.from({ length: 3 }, (_, i) => ({ y: 0.4665 + i * 0.0345, half: 0.0145 }));
export const BEAST = { x: 0.0245, y: 0.501 };
export const OWL = { x: RIGHT - 0.0165, y0: 0.479, y1: 0.531 };

const home = (s) => [[s * 0.2475, 0.84, 0.0515], [s * 0.2475, 0.77, 0.0505], [s * 0.247, 0.69, 0.0495], [s * 0.244, 0.58, 0.048], [s * 0.23, 0.47, 0.0445], [s * 0.199, 0.39, 0.0402], [s * 0.174, 0.345, 0.036], [s * 0.168, 0.317, 0.034]];
export const RAMPS = {
  eden: at([[-0.16, 0.628, 0], [-0.16, 0.7, 0.0155], [-0.16, 0.77, 0.0345], [-0.158, 0.825, 0.0465], [-0.156, 0.865, 0.0525], [-0.161, 0.898, 0.0545], [-0.185, 0.922, 0.055], [-0.214, 0.914, 0.0545], [-0.237, 0.878, 0.053], ...home(-1)]),
  cavalcade: at([[-0.06, 0.628, 0], [-0.06, 0.69, 0.018], [-0.06, 0.755, 0.04], [-0.06, 0.82, 0.0605], [-0.06, 0.88, 0.0755], [-0.0595, 0.93, 0.083], [-0.039, 0.972, 0.0855], [0.01, 0.991, 0.086], [0.0585, 0.972, 0.0835], [0.0785, 0.93, 0.078], [0.084, 0.895, 0.0715], [0.096, 0.86, 0.063], [0.1045, 0.83, 0.053]]),
  harpe: at([[0.172, 0.628, 0], [0.172, 0.7, 0.0155], [0.172, 0.77, 0.0345], [0.171, 0.825, 0.0465], [0.17, 0.865, 0.0525], [0.175, 0.893, 0.0545], [0.198, 0.916, 0.055], [0.225, 0.905, 0.0545], [0.2415, 0.873, 0.053], ...home(1)]),
};
/** Les cordes de la harpe : position le long de la rampe. */
export const STRINGS = [0.15, 0.171, 0.192, 0.213, 0.234, 0.255];

/** La fraise : elle barre l'allée. Chaque coup la pousse vers l'homme-arbre ; au bout, il la gobe. */
class Strawberry {
  constructor() { Object.assign(this, { name: 'fraise', x: BERRY.x, y: BERRY.from, z0: 0, z1: 0.036, r: BERRY.r, s: 0, v: 0, on: true, moving: true, material: 'rubber', eaten: false, sink: 0, rest: 0, last: -9, roll: 0 }); this.box = [this.x - 0.022, BERRY.from - 0.022, this.x + 0.022, BERRY.to + 0.022]; }
  query(x, y, z, R, c) {
    const px = x - this.x, py = y - this.y, dz = z - Math.max(this.z0, Math.min(this.z1, z)), l = Math.hypot(px, py), h = l - this.r, d = h > 0 ? Math.hypot(h, dz) : Math.abs(dz);
    if (l < 1e-6 || h >= R || d >= R) return false;
    c.nx = px / l; c.ny = py / l; c.nz = 0; c.depth = R - Math.max(h, -0.01);
    c.vx = 0; c.vy = this.v;
    return true;
  }
  onHit(b, c, hard, world) {
    if (c.ny > -0.2 || hard < 0.2 || world.time < this.last + 0.12) return;
    this.last = world.time;
    this.v = Math.min(0.75, this.v + 0.3 * hard);
    this.rest = 0;
    world.emit('mec', { name: 'fraise', voice: 'bois', shape: this, ball: b, strength: hard, x: b.x, y: b.y });
  }
  tend(dt, world) {
    const L = BERRY.to - BERRY.from, near = world.balls.some((b) => !b.held && !b.track && b.z < 0.06 && Math.abs(b.x - this.x) < 0.042 && b.y > 0.67 && b.y < 0.856);
    if (this.eaten || this.sink) {
      // Gobée : elle s'enfonce ; elle repousse au début de l'allée, quand la voie est libre.
      if (this.eaten) { this.sink = Math.min(1, this.sink + dt / 0.45); this.on = false; return; }
      if (near) return;
      if (this.sink === 1) Object.assign(this, { s: 0, y: BERRY.from, v: 0 });
      this.sink = Math.max(0, this.sink - dt / 0.6);
      this.on = this.sink < 0.3;
      return;
    }
    this.on = true;
    this.rest += dt;
    if (this.v > 0) this.v = Math.max(0, this.v - 2.6 * dt);
    else this.v = this.rest > 4 && this.s > 0 ? -0.012 : 0; // le jardin penche : elle redescend doucement
    this.s = Math.max(0, Math.min(1, this.s + (this.v * dt) / L));
    this.roll += (this.v * dt) / this.r;
    this.y = BERRY.from + L * this.s;
    if (this.s < 1) return;
    this.eaten = true;
    this.v = 0;
    world.emit('mec', { name: 'gobe', voice: 'pierre', x: this.x, y: this.y, strength: 1.2 });
  }
  clear() { Object.assign(this, { s: 0, y: BERRY.from, v: 0, eaten: false, sink: 0, on: true }); }
}

/** Le prince-oiseau : il avale la bille, qui passe dans son trône et repart dans une bulle bleue, par-dessus les oreilles. */
export const PERCHED = { x: X(0.1), y: 0.884, z: 0.122 };
export const GULLET = { up: 0.6, down: 0.55, float: 1.35, beak: [PRINCE.x, PRINCE.y + 0.022, 0.108], seat: [PERCHED.x, PERCHED.y - 0.006, 0.146], vent: [X(0.103), 0.842, 0.106], pop: [X(0.092), 0.612, 0.05], drift: [X(0.135), 0.925, 0.082], pond: [X(0.064), 0.957, 0.046] };
/** Où flottent les bulles qu'il garde. */
export const PERCH = [[X(0.114), 0.735, 0.118], [X(0.082), 0.682, 0.098], [X(0.128), 0.655, 0.136]];
const ease = (u) => u * u * (3 - 2 * u), mix = (a, c, k) => a.map((v, i) => v + (c[i] - v) * k);
class Prince {
  constructor(track) { Object.assign(this, { name: 'prince', balls: [], gulp: 0, burst: 0, track, spot: [0, 0, 0] }); }
  get busy() { return this.balls.some((b) => b.ride.phase < 3); }
  get kept() { return this.balls.filter((b) => b.ride.park !== null); }
  take(b, world) {
    Object.assign(b, REST, { held: this, track: null, branch: null, ride: { phase: 1, t: 0, from: [b.x, b.y, b.z], park: null, free: false } });
    this.gulp = 1;
    this.balls.push(b);
    world?.emit('mec', { name: 'prince', voice: 'souffle', ball: b, x: b.x, y: b.y, strength: 1 });
  }
  /** Garde cette bille en l'air, dans sa bulle. */
  keep(b) { b.ride.park = [0, 1, 2].find((i) => !this.balls.some((o) => o !== b && o.ride.park === i)) ?? 0; }
  /** Les bulles descendent et crèvent l'une après l'autre. */
  release() { this.kept.forEach((b, i) => { Object.assign(b.ride, { free: true, wait: 0.2 + 0.5 * i }); }); }
  tend(dt, world) {
    this.gulp = Math.max(0, this.gulp - dt / 0.5);
    this.burst = Math.max(0, this.burst - dt / 0.35);
    this.balls = this.balls.filter((b) => b.held === this && world.balls.includes(b));
    if (this.busy) return;
    for (const b of world.balls) {
      if (b.held || b.captive || b.locked) continue;
      if (b.track === this.track ? b.at > this.track.n - 6 : onFloor(b) && Math.hypot(b.x - PRINCE.x, b.y - PRINCE.y) < PRINCE.reach) return this.take(b, world);
    }
  }
  step(b, dt, world) {
    const r = b.ride, { up, down, float, beak, seat, vent, pop, drift, pond } = GULLET;
    r.t += dt;
    let p;
    if (r.phase === 1) { p = mix(r.from, beak, ease(Math.min(1, r.t / up))); if (r.t >= up) Object.assign(r, { phase: 2, t: 0 }); }
    else if (r.phase === 2) { p = mix(beak, seat, ease(Math.min(1, r.t / down))); if (r.t >= down) Object.assign(r, { phase: 3, t: 0, from: vent }); }
    else if (r.park !== null && !r.free) {
      const to = PERCH[r.park], u = Math.min(1, r.t / 1.5), q = world.time;
      p = mix(r.from, to, ease(u));
      p[0] += 0.003 * u * Math.sin(q * 0.9 + r.park * 2); p[1] += 0.003 * u * Math.sin(q * 0.7 + r.park); p[2] += 0.004 * u * Math.sin(q * 1.3 + r.park * 1.7);
    } else {
      if (r.free && !r.fall) Object.assign(r, { fall: true, t: -r.wait, from: [b.x, b.y, b.z] });
      const u = Math.max(0, Math.min(1, r.t / (r.fall ? 0.7 : float)));
      // Seule, la bulle s'en va crever au bord de l'étang ; celles qu'il gardait descendent devant.
      if (r.fall) p = mix(r.from, pop, ease(u));
      else { const e = ease(u); p = mix(mix(r.from, drift, e), mix(drift, pond, e), e); }
      if (!r.fall) { p[2] += 0.004 * Math.sin(u * 9); }
      if (u === 1) {
        Object.assign(b, { held: null, x: p[0], y: p[1], z: p[2], ...(r.fall ? { vx: -0.16, vy: -0.55 } : { vx: -0.1, vy: 0.45 }), vz: 0 });
        Object.assign(this, { balls: this.balls.filter((o) => o !== b), burst: 1, spot: p });
        world.emit('mec', { name: 'bulle', voice: 'cristal', ball: b, x: b.x, y: b.y, strength: 0.8 });
        return;
      }
    }
    Object.assign(b, { x: p[0], y: p[1], z: p[2] });
  }
  clear() { Object.assign(this, { balls: [], gulp: 0, burst: 0 }); }
}

/**
 * Le triptyque : deux volets. `want` : ce que les règles demandent ouvert ('g', 'd', 'gd'). Un volet laisse toujours sortir la bille
 * qui se présente derrière lui. Moteur : réveillé, un seul volet reste ouvert, et chaque batteur tire le sien.
 */
class Triptych {
  constructor(leaves) { Object.assign(this, { kind: 'triptyque', at: [AXIS, FOLD.y], r: 0.05, out: false, rise: 0, ball: null, leaves, want: 'gd', side: 'g', goal: null, slam: 0, free: false }); }
  /** Le volet `k` est-il ouvert, pour le joueur ? */
  opened(k) { return this.out && !this.free ? this.side === k : this.want.includes(k); }
  tend(dt, world) {
    this.rise += Math.sign((this.out ? 1 : 0) - this.rise) * Math.min(Math.abs((this.out ? 1 : 0) - this.rise), dt / 0.6);
    this.slam = Math.max(0, this.slam - dt / 0.3);
    for (const k of ['g', 'd']) {
      const [a, b] = k === 'g' ? FOLD.left : FOLD.right, leaf = this.leaves[k];
      const leaving = world.balls.some((o) => !o.held && o.z < 0.05 && o.x > a - 0.01 && o.x < b + 0.01 && o.y > FOLD.y && o.y < FOLD.y + (leaf.closed ? 0.07 : 0.05) && o.vy < 0.05);
      leaf.closed = !this.opened(k) && !leaving && !world.dead;
    }
  }
  /** Le batteur du côté `i` (0 gauche, 1 droite) tire son volet. */
  press(i) { const s = i ? 'd' : 'g'; if (!this.out || this.side === s) return false; this.side = s; this.slam = 1; return true; }
  step() {}
  clear() { Object.assign(this, { out: false, ball: null, goal: null }); }
}

export function build() {
  const p = new Plan();
  p.bottom();
  well(p, { ...GLOBE, depth: 0.03, scale: 0.088, top: 0.61 });
  // Orbites : à droite le tour complet, à gauche tout s'ouvre sur l'étang.
  p.wall([X(-0.222), 0.655], [X(-0.222), 0.905]);
  p.wall([X(0.222), 0.655], [X(0.222), 0.92]);
  p.arc(arcThrough([X(0.222), 0.92], [X(0.198), 1.0587], [X(0.142), 1.124]));

  // Une butée pend au sommet de l'arche : d'où qu'elle vienne, la bille des orbites retombe parmi les fruits et sur l'étang.
  p.wall([X(BUTT), 1.2], [X(BUTT), 1.168], { kind: 'felt' });
  p.post([X(BUTT), 1.162]);

  // L'allée du milieu : la fraise, puis le trou sous l'homme-arbre.
  p.wall([X(-0.02), 0.69], [X(-0.02), 0.853]);
  p.wall([X(0.064), 0.69], [X(0.064), 0.853]);
  p.wall([X(-0.02), 0.853], [X(0.146), 0.853], { kind: 'felt' });
  p.wall([X(0.146), 0.665], [X(0.146), 0.853]);
  p.makeHole({ name: 'oeuf', ...EGG, out: [-0.35, -0.9], clear: () => berry.eaten && berry.sink === 1 });
  const berry = p.add(new Strawberry());
  p.device((dt, w) => berry.tend(dt, w));

  // Ce qui descend de l'étang passe sous les rampes et rejoint la sente, entre l'Éden et la cavalcade.
  p.path([[X(0.222), 0.925], [X(0.146), 0.893], [X(0.06), 0.877], [X(-0.022), 0.86], [X(-0.0905), 0.796], [X(-0.0905), 0.7], [X(-0.0865), 0.642]], { h: 0.024 });
  p.path([[X(-0.222), 0.88], [X(-0.1365), 0.806], [X(-0.1325), 0.7], [X(-0.1345), 0.642]], { h: 0.024 });
  p.post([X(-0.222), 0.65], [X(0.222), 0.65], [X(-0.2035), 0.642], [X(0.2095), 0.642], [X(-0.028), 0.66], [X(0.064), 0.682], [X(0.146), 0.655]);

  // Les deux volets.
  const leaf = (name, [a, b]) => door(p, name, [a, FOLD.y], [b, FOLD.y], { closed: false, h: 0.034, r: 0.0024, voice: 'porte', time: 0.28 });
  const leaves = { g: leaf('volet-g', FOLD.left), d: leaf('volet-d', FOLD.right) };

  // L'Enfer : les oreilles au couteau, et le prince au fond.
  const ears = p.add(new Rotor({ name: 'oreilles', ...EARS, arms: 2, r: 0.0042, hub: 0.007, z1: 0.03, speed: 2.6, voice: 'lame', angle: 1.2 }));
  // L'étang et la fontaine rose.
  const pond = whirl(p, { name: 'etang', ...POND, swirl: 5, pull: 0.4, power: 0.7 });
  const fountain = p.add(new Rotor({ name: 'fontaine', x: POND.x, y: POND.y, arms: 4, length: 0.0175, r: 0.0042, hub: 0.0135, z1: 0.034, free: true, drag: 0.5, voice: 'eau' }));

  // Bêtes de l'Éden à gauche, la chouette à droite.
  BEASTS.forEach(({ y, half }, i) => p.target(`bete-${i + 1}`, [BEAST.x, y - half], [BEAST.x, y + half]));
  p.target('chouette', [OWL.x, OWL.y1], [OWL.x, OWL.y0]);
  p.shoulder([LEFT, 0.606], [LEFT + 0.0175, 0.578], [LEFT, 0.572]);
  p.shoulder([LEFT, 0.444], [LEFT + 0.0175, 0.437], [LEFT, 0.385]);
  p.shoulder([RIGHT, 0.574], [RIGHT - 0.0225, 0.545], [RIGHT, 0.539]);
  p.shoulder([RIGHT, 0.439], [RIGHT - 0.02, 0.418], [RIGHT, 0.38]);

  for (const [x, y] of BUMPERS) p.bumper(x, y);
  for (const s of [-1, 1]) {
    p.cover([[X(s * 0.1975), 0.652], [X(s * 0.2235), 0.652], [X(s * 0.2235), 0.86], [X(s * 0.205), 0.85]], [[X(s * 0.215), 0.7], [X(s * 0.2165), 0.84]]);
    p.lid(X(s > 0 ? 0.1965 : -0.222), 0.665, X(s > 0 ? 0.222 : -0.1965), 0.86);
  }
  p.lid(X(-0.02), 0.8, X(0.064), 0.853);

  const R = RAMPS;
  p.track('eden', R.eden, { half: 0.0245, wireFrom: 0.3 });
  p.track('cavalcade', R.cavalcade, { half: 0.0245, wireFrom: 0.42 });
  p.track('harpe', R.harpe, { half: 0.0245, wireFrom: 0.3 });
  const prince = new Prince(p.ramps.cavalcade);
  p.device((dt, w) => prince.tend(dt, w));

  p.spinner('tourniquet', 0.0335, 0.79);
  p.sensor('orbite-g', 0.034, 0.86, 0.02, 0.008);
  p.sensor('orbite-d', 0.5265, 0.86, 0.02, 0.008);
  p.sensor('sente', X(-0.1115), 0.755, 0.022, 0.008);
  p.on('eden-entree', 'eden', 0.03);
  p.on('eden', 'eden', 0.3);
  p.on('cavalcade-entree', 'cavalcade', 0.05);
  p.on('cavalcade', 'cavalcade', 0.55);
  p.on('harpe-entree', 'harpe', 0.03);
  STRINGS.forEach((f, i) => p.on(`corde-${i + 1}`, 'harpe', f));
  p.on('harpe', 'harpe', 0.3);

  const folds = (p.engine = new Triptych(leaves));
  p.device((dt, w) => folds.tend(dt, w));
  p.places = { triptyque: [AXIS, FOLD.y], volet: [(FOLD.left[0] + FOLD.left[1]) / 2, FOLD.y], prince: [PRINCE.x, PRINCE.y], fraise: [BERRY.x, BERRY.from], bete: [BEAST.x, BEAST.y], etang: [POND.x, POND.y], fontaine: [POND.x, POND.y], sente: [X(-0.1115), 0.69], corde: [X(0.146), 0.82], oreilles: [EARS.x, EARS.y] };
  return Object.assign(p, { berry, prince, ears, pond, fountain, folds, leaves });
}
/** Trou visé, fraise gobée. */
export const TROUS = ['oeuf'];
export const opening = (t) => { Object.assign(t.berry, { eaten: true, sink: 1, on: false }); };
