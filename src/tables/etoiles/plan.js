// La Nuit étoilée : tout le haut est un ciel ouvert où trois tourbillons entraînent la bille ; une rampe s'enroule deux fois
// autour du plus grand, une autre passe au-dessus des toits, un cyprès barre la rue par grand vent, et la lune avale.
import { AXIS, LEFT, RIGHT, X, at } from '../../kit/cabinet.js';
import { Plan } from '../../kit/plan.js';
import { well } from '../../kit/hatch.js';
import { REST, onFloor, whirl } from '../../kit/mecas.js';
import { Mover } from '../../physics/shapes.js';

/** Le tournesol du médaillon : dans la descente, ses pétales s'ouvrent sur la table du dessous. */
export const FLOWER = { x: AXIS, y: 0.415, r: 0.05 };
/** Les trois tourbillons du ciel, le grand d'abord. */
export const SWIRLS = [{ name: 'grand', x: AXIS, y: 0.985, r: 0.088 }, { name: 'couchant', x: X(-0.172), y: 0.99, r: 0.052 }, { name: 'levant', x: X(0.172), y: 0.99, r: 0.052 }];
export const BUMPERS = [[X(-0.115), 1.115], [AXIS, 1.137], [X(0.115), 1.115]];
export const MOON = { x: X(0.152), y: 0.772, r: 0.0225 };
export const CYPRESS = { rest: X(-0.0975), over: X(-0.053), y: 0.664, r: 0.0155 };
export const STREET = { u0: -0.089, u1: -0.033, y0: 0.682, y1: 0.8 };
export const STARS = 11;

/** La spirale : un tour et demi au-dessus du grand tourbillon, dans le sens du ciel. */
const HOOP = { r: 0.0955, top: 0.124, pitch: 0.047 };
const spiral = Array.from({ length: 19 }, (_, i) => { const t = i / 12, a = t * 2 * Math.PI, k = t > 1 ? 1 : 0; return [-0 + HOOP.r * Math.cos(a), 0.985 + HOOP.r * Math.sin(a), HOOP.top - HOOP.pitch * t + 0 * k]; });
export const RAMPS = {
  spirale: at([[0.06, 0.628, 0], [0.0615, 0.7, 0.02], [0.069, 0.78, 0.058], [0.081, 0.86, 0.094], [0.0925, 0.93, 0.116], ...spiral, [-0.104, 0.935, 0.0525], [-0.134, 0.878, 0.0518], [-0.185, 0.832, 0.0512], [-0.23, 0.77, 0.05], [-0.249, 0.68, 0.0488], [-0.247, 0.57, 0.047], [-0.231, 0.46, 0.044], [-0.199, 0.387, 0.0405], [-0.172, 0.343, 0.0365], [-0.168, 0.318, 0.034]]),
  toits: at([[-0.14, 0.628, 0], [-0.142, 0.7, 0.022], [-0.146, 0.78, 0.064], [-0.156, 0.86, 0.106], [-0.175, 0.95, 0.124], [-0.177, 1.03, 0.131], [-0.146, 1.108, 0.135], [-0.075, 1.157, 0.135], [0.02, 1.168, 0.133], [0.11, 1.146, 0.13], [0.185, 1.083, 0.125], [0.232, 0.99, 0.116], [0.25, 0.88, 0.104], [0.2515, 0.75, 0.089], [0.25, 0.62, 0.073], [0.241, 0.48, 0.054], [0.222, 0.378, 0.04], [0.2125, 0.322, 0.034]]),
  rayon: at([[0.152, 0.79, 0.075], [0.172, 0.782, 0.073], [0.193, 0.745, 0.0695], [0.202, 0.66, 0.063], [0.2, 0.55, 0.055], [0.189, 0.44, 0.0465], [0.174, 0.36, 0.0385], [0.168, 0.318, 0.034]]),
};

/** Le ciel se met en mouvement : le grand tourbillon garde la bille, une étoile s'allume à chaque pas ; un batteur la lâche. */
export const SKY = { every: 0.34, late: 0.62, release: 1.75 };
const ciel = () => ({
  kind: 'ciel', at: [SWIRLS[0].x, SWIRLS[0].y], r: 0.05, out: false, rise: 0, ball: null, clock: 0, lit: 0, turn: 0, way: 1, freed: -9,
  tend(dt, world) {
    this.rise = Math.max(0, Math.min(1, this.rise + (this.out || this.ball ? dt : -dt) / 0.5));
    if (this.ball && this.ball.held !== this) this.ball = null;
    if (!this.out || this.ball || this.rise < 1 || world.dead || world.time < this.freed + 1) return;
    for (const b of world.balls) {
      const dx = b.x - this.at[0], dy = b.y - this.at[1];
      if (!onFloor(b) || Math.hypot(dx, dy) > this.r) continue;
      Object.assign(this, { ball: b, clock: 0, lit: 0, turn: Math.atan2(dy, dx), from: Math.hypot(dx, dy), way: world.sky ?? 1 });
      b.held = this;
      return world.emit('mec', { name: 'ciel-prise', voice: 'souffle', ball: b, x: b.x, y: b.y, strength: 1 });
    }
  },
  get speed() { return 3.2 + 1.5 * this.clock; },
  step(b, dt, world) {
    this.clock += dt;
    this.turn += this.way * this.speed * dt;
    const r = this.from + (0.026 + 0.042 * Math.min(1, this.clock / 3.8) - this.from) * Math.min(1, this.clock / 0.4);
    Object.assign(b, REST, { x: this.at[0] + r * Math.cos(this.turn), y: this.at[1] + r * Math.sin(this.turn), z: 0.0136 });
    const n = Math.min(STARS, Math.floor(this.clock / SKY.every));
    if (n > this.lit) { this.lit = n; world.emit('mec', { name: 'ciel-etoile', voice: 'cristal', ball: b, lit: n, x: b.x, y: b.y, strength: 0.6 }); }
    if (this.clock > STARS * SKY.every + SKY.late) this.go(world, 'ciel-perdue');
  },
  go(world, name) {
    const b = this.ball, a = this.turn + (this.way * Math.PI) / 2, v = name === 'ciel-perdue' ? 0.7 : SKY.release;
    if (!b) return;
    Object.assign(b, { held: null, vx: v * Math.cos(a), vy: v * Math.sin(a), vz: 0 });
    Object.assign(this, { ball: null, freed: world.time });
    world.emit('mec', { name, voice: name === 'ciel-perdue' ? 'souffle' : 'gong', ball: b, lit: this.lit, x: b.x, y: b.y, strength: 1 });
  },
  press(world) { if (this.clock > 0.25) this.go(world, 'ciel-lachee'); },
  clear() { this.out = false; if (this.ball) Object.assign(this.ball, { held: null, vy: -0.4 }); this.ball = null; },
});

export function build() {
  const p = new Plan();
  p.bottom();
  well(p, { ...FLOWER, depth: 0.03, scale: 0.086, top: 0.61 });
  // Un troisième batteur, à droite : ce qui descend de la nuit retombe sur lui.
  p.flipper({ pivot: [X(0.257), 0.5], side: -1, name: 'batteur-haut', rest: -40, up: 14, length: 0.056, r0: 0.0105, r1: 0.0065, inertia: 1.8e-4, power: 0.95, hold: 0.6, spring: 0.15 });
  // Les deux chemins qui montent au ciel.
  p.wall([X(-0.222), 0.65], [X(-0.222), 0.885]);
  p.wall([X(0.222), 0.65], [X(0.222), 0.925]);
  // L'horizon : tout ce qui tombe du ciel roule vers la rue du village.
  const S = STREET;
  p.wall([X(-0.222), 0.885], [X(S.u0), S.y1]);
  p.wall([X(S.u1), S.y1], [X(0.222), 0.925]);
  p.wall([X(S.u0), S.y0], [X(S.u0), S.y1]);
  p.wall([X(S.u1), S.y0], [X(S.u1), S.y1]);
  p.sensor('tourbillon', X(-0.061), 0.755, 0.026, 0.008);
  // Le clocher, entre la rue et la spirale.
  p.target('cloche', [X(-0.0185), 0.656], [X(0.0165), 0.656]);
  p.wall([X(S.u1), S.y0], [X(-0.0205), 0.659]);
  p.wall([X(0.0185), 0.659], [X(0.028), 0.633]);
  // La chambre jaune, entre le chemin de gauche et les toits.
  p.target('chambre', [X(-0.215), 0.652], [X(-0.176), 0.652]);
  p.post([X(-0.222), 0.645], [X(-0.1715), 0.628], [X(-0.1085), 0.628], [X(0.0285), 0.628], [X(0.0915), 0.628], [X(0.222), 0.645], [X(S.u0), S.y0 - 0.002], [X(S.u1), S.y0 - 0.002]);
  // La lune : une baie large, et son trou au milieu.
  p.wall([X(0.0915), 0.634], [X(0.0915), 0.806]);
  p.wall([X(0.0915), 0.806], [X(0.222), 0.826], { kind: 'paint#17306a', material: 'felt', r: 0.0018 });
  p.makeHole({ name: 'lune', ...MOON, out: [0, 0], exit: { z: 0.092, at: [X(0.153), 0.7895], v: [0.42, -0.14, 0] } });
  p.lid(X(-0.222), 0.656, X(-0.168), 0.86);
  p.lid(X(-0.033), 0.66, X(0.034), 0.81);
  p.lid(X(0.0915), 0.826, X(0.222), 0.88);
  // Les iris, sur le flanc gauche.
  p.bank('iris', [0.0265, 0.4475], [0.0265, 0.5425], 4, { gap: 0.003 });
  p.shoulder([LEFT, 0.6], [LEFT + 0.0165, 0.556], [LEFT, 0.55]);
  p.shoulder([LEFT, 0.44], [LEFT + 0.0165, 0.434], [LEFT, 0.385]);
  p.shoulder([RIGHT, 0.425], [RIGHT - 0.012, 0.395], [RIGHT, 0.365]);
  for (const [x, y] of BUMPERS) p.bumper(x, y);

  // Tourbillons : ils tournent toujours ; un batteur retourne le ciel de son côté.
  const swirls = SWIRLS.map((s, i) => whirl(p, { ...s, swirl: i ? 3.4 : 3, pull: i ? 1.5 : 1.3 }));
  const sky = { way: 1, force: 0.75, power: 0.75, turned: -9 }, was = [false, false];
  p.device((dt, world) => {
    [0, 1].forEach((i) => { const on = world.flippers[i].pressed; if (on && !was[i]) { const way = i ? -1 : 1; if (way !== sky.way) Object.assign(sky, { way, turned: world.time }); } was[i] = on; });
    world.sky = sky.way;
    sky.power += (sky.way * sky.force - sky.power) * Math.min(1, dt * 5);
    for (const w of swirls) w.power = world.dead ? 0 : sky.power;
  });

  // Le cyprès : par bouffées, il se couche en travers de la rue.
  const tree = p.add(new Mover({ x: CYPRESS.rest, y: CYPRESS.y, r: CYPRESS.r, z1: 0.06, reach: [0.05, 0.002], material: 'wood', name: 'cypres', phase: 0, wind: 1, amp: 1, bent: 0, last: -9 }));
  tree.step = (dt, world) => {
    tree.phase += dt * 1.25;
    tree.amp += (tree.wind - tree.amp) * Math.min(1, dt * 2);
    const gust = Math.max(0, Math.sin(tree.phase)) ** 0.8, x = CYPRESS.rest + (CYPRESS.over - CYPRESS.rest) * gust * Math.min(1, tree.amp);
    // Deux billes arc-boutées dans l'entrée de la rue : un coup de branche les sépare.
    const pair = world?.balls.filter((b) => onFloor(b) && b.speed < 0.08 && b.x > X(S.u0) && b.x < X(S.u1) && b.y > S.y0 - 0.012 && b.y < S.y0 + 0.045) ?? [];
    tree.wedge = pair.length > 1 ? (tree.wedge ?? 0) + dt : 0;
    if (tree.wedge > 0.8) { tree.wedge = 0; const top = pair.reduce((q, b) => (b.y > q.y ? b : q)); top.vy += 0.7; top.vx += X(-0.061) > top.x ? 0.12 : -0.12; }
    // Il ne coince pas la bille contre le mur.
    const jam = x > tree.x && world?.balls.some((b) => onFloor(b) && Math.abs(b.y - tree.y) < 0.026 && b.x > tree.x && b.x - tree.x < 0.033 && X(S.u1) - b.x < 0.018);
    if (jam) return void (tree.vx = 0);
    tree.vx = Math.max(-0.25, Math.min(0.25, (x - tree.x) / dt));
    tree.x += tree.vx * dt;
  };
  tree.onHit = (b, c, hard, world) => {
    if (hard < 0.25 || world.time < tree.last + 0.25) return;
    tree.last = world.time;
    world.emit('mec', { name: 'cypres', voice: 'souffle', shape: tree, ball: b, strength: hard, x: b.x, y: b.y });
  };

  p.track('spirale', RAMPS.spirale, { half: 0.0245, wireFrom: 0.185 });
  p.track('toits', RAMPS.toits, { half: 0.0245, wireFrom: 0.2 });
  p.track('rayon', RAMPS.rayon, { wireFrom: 0 });
  p.spinner('tourniquet-g', 0.034, 0.79);
  p.spinner('tourniquet-d', 0.5265, 0.79);
  p.sensor('orbite-g', 0.034, 0.86, 0.02, 0.008);
  p.sensor('orbite-d', 0.5265, 0.86, 0.02, 0.008);
  p.on('spirale-entree', 'spirale', 0.03);
  p.on('spirale', 'spirale', 0.24);
  p.on('toits-entree', 'toits', 0.04);
  p.on('toits', 'toits', 0.24);
  p.engine = ciel();
  p.device((dt, world) => p.engine.tend(dt, world));
  p.places = { tourbillon: [X(-0.061), 0.7], cypres: [CYPRESS.rest, CYPRESS.y], ciel: p.engine.at };
  return Object.assign(p, { swirls, sky, tree });
}
export const TROUS = ['lune'];
/** Vent tombé : pour mesurer les tirs. */
export const opening = (t) => (t.tree.wind = t.tree.amp = 0);
