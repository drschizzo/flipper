// Une pièce de plus : une salle d'arcade, 1982. Un mur de briques à démolir devant la borne, une escadre qui descend,
// un labyrinthe dont les batteurs tournent les aiguilles, des plateformes où la bille saute, un serpent qu'on mène à la manette.
import { Wall } from '../../physics/shapes.js';
import { Track } from '../../physics/track.js';
import { ARCH, AXIS, LEFT, RIGHT, X, at } from '../../kit/cabinet.js';
import { well } from '../../kit/hatch.js';
import { REST, Rotor, onFloor } from '../../kit/mecas.js';
import { Plan } from '../../kit/plan.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** La fenêtre : l'œil du tunnel, dans la moquette. */
export const TUNNEL = { x: AXIS, y: 0.415, r: 0.0505 };
export const COIN = { x: X(-0.081), y: 0.68, r: 0.0205 };
export const CAB = { x: X(0.039), y: 0.782, w: 0.078, d: 0.056, h: 0.158 }; // la borne : milieu de sa façade
export const CAVE = { x: X(-0.03), y: 0.7175, r: 0.0205 };
export const BRICKS = { a: [X(-0.0515), 0.6835], b: [X(0.0645), 0.7], n: 3, rows: 3 };
export const BAY = { x: X(-0.1645), pitch: 0.0365, top: 0.744, drop: 0.0195, crans: 5, back: 0.036 };
export const BUMPERS = [[0.125, 1.07], [0.205, 1.12], [0.285, 1.088]];
export const NODES = [[X(-0.085), 0.945], [X(-0.13), 0.87], [X(-0.04), 0.87]];
export const BLADE = 0.05, LEAN = 0.82; // aiguilles du labyrinthe : longueur (m), inclinaison (rad)
export const EXITS = { g: [X(-0.2), 0.834], m: [X(-0.085), 0.825], d: [X(-0.022), 0.815] };
export const FLAP = [[0.055, 1.0757], [0.0702, 1.015]];
export const MANETTE = { x: X(0.206), y: 0.94, gate: 0.548 }; // (m) avant la sortie : là où la bille attend
export const DALLE = { x: AXIS, y: 0.5405, cols: 19, rows: 7, cell: 0.0104 };
export const TROUS = ['fente', 'borne'];

export const RAMPS = {
  manette: at([[0.18, 0.628, 0], [0.18, 0.7, 0.02], [0.18, 0.77, 0.06], [0.181, 0.82, 0.09], [0.19, 0.862, 0.102], [0.215, 0.884, 0.105], [0.24, 0.862, 0.102], [0.249, 0.81, 0.095], [0.25, 0.7, 0.082], [0.247, 0.58, 0.068], [0.228, 0.46, 0.055], [0.195, 0.385, 0.043], [0.171, 0.345, 0.037], [0.168, 0.318, 0.034]]),
  echelle: at([[0.105, 0.628, 0], [0.105, 0.7, 0.014], [0.105, 0.79, 0.044], [0.107, 0.87, 0.073], [0.116, 0.95, 0.096], [0.137, 1.03, 0.112], [0.168, 1.105, 0.121]]),
  retour: at([[-0.189, 1.085, 0.0925], [-0.221, 1.035, 0.09], [-0.243, 0.96, 0.086], [-0.252, 0.88, 0.081], [-0.251, 0.75, 0.074], [-0.247, 0.61, 0.066], [-0.228, 0.47, 0.054], [-0.194, 0.388, 0.043], [-0.171, 0.345, 0.037], [-0.168, 0.318, 0.034]]),
};
/** Les plateformes, au fond, hors du plateau : la bille y roule en ligne, par-dessus l'arche. Dessous de la bille. */
export const STAGE = at([
  [0.168, 1.105, 0.121], [0.198, 1.18, 0.127], [0.213, 1.26, 0.1305], [0.208, 1.325, 0.131], [0.178, 1.362, 0.1305], [0.13, 1.37, 0.129],
  [0.04, 1.37, 0.126], [-0.07, 1.37, 0.1225], [-0.145, 1.37, 0.12], [-0.187, 1.358, 0.1185], [-0.2, 1.336, 0.1178], [-0.186, 1.314, 0.117], [-0.145, 1.304, 0.1155],
  [-0.05, 1.304, 0.1125], [0.05, 1.304, 0.109], [0.098, 1.304, 0.1075], [0.135, 1.292, 0.1062], [0.147, 1.271, 0.1055], [0.133, 1.25, 0.1048], [0.095, 1.24, 0.1035],
  [0.0, 1.24, 0.1005], [-0.09, 1.238, 0.0975], [-0.14, 1.215, 0.096], [-0.163, 1.15, 0.0945], [-0.189, 1.085, 0.0925],
]);
/** Où pendent les trois pastilles (part du parcours) : au milieu de chaque plateforme. */
export const HOPS = [0.4, 0.62, 0.84];

/** Un vaisseau de l'escadre : une cible qui avance. */
class Ship extends Wall {
  constructor(i) {
    super([0, 0], [0.018, 0], { z0: 0.003, z1: 0.03, r: 0.0042, material: 'target', name: `vaisseau-${i + 1}` });
    Object.assign(this, { index: i, col: i % 3, row: Math.floor(i / 3), down: false, moving: true, on: false, fell: -9 });
    this.box = [X(-0.222), 0.64, X(-0.107), 0.8];
  }
  onHit(b, c, hard, world) {
    if (this.down || world.dead) return;
    Object.assign(this, { down: true, on: false, fell: world.time });
    world.emit('target', { name: this.name, shape: this, strength: Math.max(0.5, hard), ball: b, x: b.x, y: b.y });
  }
}

export function build() {
  const p = new Plan();
  p.bottom();
  well(p, { ...TUNNEL, depth: 0.03, scale: 0.086, top: 0.61 });

  // Orbites, et le bassin des bouées sous l'arche.
  p.wall([X(-0.222), 0.655], [X(-0.222), 0.8]);
  p.path([[X(-0.222), 0.848], [X(-0.222), 0.995], FLAP[1]]);
  p.path([[X(0.222), 0.65], [X(0.222), 0.905], [0.4988, 1.0612]]);
  p.arc({ center: [ARCH.x, ARCH.y], radius: 0.243, a0: 0.62, a1: 1.45 });
  // Clapet : ce qui vient du lanceur ou de la droite tombe aux bouées ; ce qui monte par la gauche passe.
  p.add(new Wall(...FLAP, { z1: 0.034, r: 0.0012, oneWay: [0.5, 0.866], name: 'clapet' }));

  // Le labyrinthe : deux étages d'aiguilles, trois sorties.
  const u = (list) => list.map(([a, y]) => [X(a), y]);
  p.path([FLAP[1], ...u([[-0.13, 0.985], [-0.13, 0.94], [-0.175, 0.914], [-0.175, 0.868], [-0.222, 0.848]])]);
  p.path([[0.4426, 1.1177], [0.42, 1.085], ...u([[-0.04, 0.985], [-0.04, 0.94], [0.005, 0.914], [0.005, 0.868], [0.05, 0.845], [0.006, 0.806], [0.006, 0.7775], [0.068, 0.754], [0.068, 0.66]])]);
  p.wall([X(-0.085), 0.936], [X(-0.085), 0.876]);
  p.path(u([[-0.222, 0.8], [-0.13, 0.858], [-0.107, 0.8], [-0.107, 0.668]]));
  p.path(u([[-0.04, 0.86], [-0.055, 0.806], [-0.055, 0.668]]));
  const blades = NODES.map(([x, y], i) => p.add(new Rotor({ name: `aiguille-${i + 1}`, x, y, arms: 1, length: BLADE, r: 0.0022, hub: 0.0065, voice: 'verrou', angle: Math.PI / 2 + LEAN })));
  const maze = { blades, lean: 1, since: 0 }, held = new Map();
  p.device((dt, w) => {
    // Le dernier batteur levé tourne toutes les aiguilles vers son côté.
    for (const f of w.flippers) { if (f.pressed && !held.get(f)) { maze.lean = f.side > 0 ? -1 : 1; maze.since = w.time; } held.set(f, f.pressed); }
    for (const b of blades) b.aim(Math.PI / 2 + LEAN * maze.lean);
  });
  p.sensor('sortie-g', ...EXITS.g, 0.02, 0.012);
  p.sensor('sortie-m', ...EXITS.m, 0.026, 0.006);
  p.sensor('sortie-d', ...EXITS.d, 0.03, 0.006);

  // La fente à pièce, au pied de son monnayeur, et la caverne derrière les briques.
  p.makeHole({ name: 'fente', ...COIN, out: [0.3, -1.15] });
  p.makeHole({ name: 'borne', ...CAVE, out: [0.15, -1.15] });
  // Le mur : trois colonnes de trois briques ; un coup en ôte une.
  const [ax, ay] = BRICKS.a, [bx, by] = BRICKS.b, l = Math.hypot(bx - ax, by - ay), wide = (l + 0.003) / BRICKS.n;
  const bricks = Array.from({ length: BRICKS.n }, (_, i) => {
    const q = (t) => [ax + ((bx - ax) * t) / l, ay + ((by - ay) * t) / l];
    return Object.assign(p.target(`brique-${i + 1}`, q(i * wide), q(i * wide + wide - 0.003)), { brick: i + 1, left: BRICKS.rows });
  });
  p.device((dt, w) => { for (const s of bricks) { if (!s.left) s.on = false; else if (!s.on && !w.balls.some((b) => !b.held && b.z < 0.045 && Math.abs(b.x - (s.a[0] + s.b[0]) / 2) < 0.036 && Math.abs(b.y - s.a[1]) < 0.024)) s.on = true; } });

  // L'escadre : deux rangs de trois vaisseaux, qui descendent d'un cran à la fois.
  const ships = Array.from({ length: 6 }, (_, i) => p.add(new Ship(i)));
  const fleet = {
    ships, cran: 0, y: BAY.top, x: 0, wave: 0, clock: 0, pace: 4.5, awake: true, back: 0,
    get left() { return ships.filter((s) => !s.down).length; },
    renew() { this.wave++; Object.assign(this, { cran: 0, clock: 0, y: BAY.top }); for (const s of ships) s.down = false; },
  };
  p.device((dt, w) => {
    const F = fleet;
    if (!F.left) { F.back += dt; if (F.back > 2.4 && F.awake) (F.back = 0, F.renew(), w.emit('mec', { name: 'vague', voice: 'pixel', x: BAY.x, y: BAY.top, strength: 0.6 })); }
    else if (F.awake && !w.dead) {
      F.clock += dt;
      if (F.clock > F.pace / (1 + 0.18 * Math.min(5, F.wave))) {
        F.clock = 0;
        F.cran++;
        w.emit('mec', { name: F.cran > BAY.crans ? 'invasion' : 'cran', voice: 'pixel', x: BAY.x, y: F.y, strength: 0.35 });
        if (F.cran > BAY.crans) F.cran = 0; // arrivés en bas : ils remontent
      }
    }
    const goal = BAY.top - F.cran * BAY.drop, side = (F.cran % 2 ? 1 : -1) * 0.0025;
    F.y += clamp(goal - F.y, -0.11 * dt, 0.09 * dt);
    F.x += clamp(side - F.x, -0.03 * dt, 0.03 * dt);
    for (const s of ships) {
      s.ax = BAY.x + (s.col - 1) * BAY.pitch + F.x - 0.009;
      s.ay = F.y + s.row * BAY.back;
      s.on = !s.down;
    }
  });

  p.post(...u([[-0.222, 0.648], [-0.109, 0.66], [-0.053, 0.66], [0.0725, 0.652], [0.076, 0.628], [0.1425, 0.628], [0.2095, 0.63], [0.222, 0.643]]));
  // Trois gros boutons, sur le flanc droit.
  for (let i = 0; i < 3; i++) p.target(`bouton-${i + 1}`, [RIGHT - 0.0165, 0.542 - i * 0.033], [RIGHT - 0.0165, 0.542 - i * 0.033 - 0.0285]);
  p.shoulder([RIGHT, 0.596], [RIGHT - 0.025, 0.562], [RIGHT, 0.548]);
  p.shoulder([RIGHT, 0.444], [RIGHT - 0.03, 0.418], [RIGHT, 0.375]);
  p.shoulder([LEFT, 0.44], [LEFT + 0.026, 0.41], [LEFT, 0.365]);
  for (const [x, y] of BUMPERS) p.bumper(x, y);

  p.track('manette', RAMPS.manette, { half: 0.0245, wireFrom: 0.36, gate: MANETTE.gate, roof: { from: 0.16, h: 0.036 } });
  p.ramps.manette.gate.closed = false;
  p.track('echelle', RAMPS.echelle, { half: 0.0245, wireFrom: 0.98, after: STAGE[1], roof: { from: 0.3, h: 0.036 } });
  p.track('retour', RAMPS.retour, { half: 0.0245, wireFrom: 0, before: STAGE.at(-2) });
  // Toits : une bille tombée d'un rail y roule.
  p.lid(X(-0.222), 0.66, X(-0.112), 0.8, 0.044);
  p.lid(X(0.006), 0.78, X(0.0725), 1.0);
  p.lid(X(0.1325), 0.66, X(0.1525), 0.9);
  p.spinner('tourniquet-d', 0.5265, 0.77);
  p.sensor('orbite-g', 0.034, 0.9, 0.02, 0.008);
  p.sensor('orbite-d', 0.5265, 0.86, 0.02, 0.008);
  p.on('manette-entree', 'manette', 0.04);
  p.on('manette', 'manette', 0.44);
  p.on('echelle-entree', 'echelle', 0.08);
  p.on('echelle', 'echelle', 0.8);

  // Les plateformes : la bille roule sur un parcours tracé ; un batteur la fait sauter.
  const path = new Track('plateformes', STAGE, { wireFrom: 1 }), rail = {
    path, riders: [], caught: [-9, -9, -9], pressed: false,
    step(b, dt, w) {
      const r = b.ride, f = clamp(r.s, 0, 0.99999) * (path.n - 1), i = Math.min(path.n - 2, Math.floor(f)), slope = -path.t[3 * i + 2];
      const ahead = this.riders.find((o) => o !== b && o.ride.s > r.s && (o.ride.s - r.s) * path.length < 0.03);
      r.v += (9.81 * (5 / 7) * (slope + 0.012) - 0.12 * r.v) * dt;
      if (ahead) r.v = Math.min(r.v, ahead.ride.v * 0.96);
      r.v = clamp(r.v, 0.2, 1.1);
      r.s += (r.v * dt) / path.length;
      if (r.hop >= 0) { r.hop += dt / 0.42; if (r.hop > 1) r.hop = -1; }
      const lift = r.hop >= 0 ? 0.03 * Math.sin(Math.PI * r.hop) : 0, a = path.point(i), c = path.point(i + 1), t = f - i;
      Object.assign(b, REST, { x: a[0] + (c[0] - a[0]) * t, y: a[1] + (c[1] - a[1]) * t, z: a[2] + (c[2] - a[2]) * t + 0.0137 + lift });
      // Elle roule pour de vrai : l'image tourne avec le chemin.
      const w2 = (r.v * dt) / 0.0135 / 2, tx = path.t[3 * i], ty = path.t[3 * i + 1], [qx, qy, qz, qw] = b.q, wx = -ty * w2, wy = tx * w2, n = [qx + wx * qw + wy * qz, qy + wy * qw - wx * qz, qz + wx * qy - wy * qx, qw - wx * qx - wy * qy], m = Math.hypot(...n);
      b.q = n.map((v) => v / m);
      HOPS.forEach((h, k) => { if (lift > 0.011 && Math.abs(r.s - h) * path.length < 0.034 && !r.got[k]) { r.got[k] = true; this.caught[k] = w.time; w.emit('mec', { name: 'pastille', voice: 'pixel', ball: b, n: r.got.filter(Boolean).length, x: b.x, y: 1.2, strength: 0.5 }); } });
      if (r.s < 1) return;
      const v = Math.max(0.35, r.v), T = p.ramps.retour, [x, y, z] = T.point(3), e = 3;
      Object.assign(b, { held: null, x, y, z: z + 0.0137, vx: T.t[3 * e] * v, vy: T.t[3 * e + 1] * v, vz: T.t[3 * e + 2] * v });
      this.riders = this.riders.filter((o) => o !== b);
    },
  };
  const top = STAGE[0];
  p.device((dt, w) => {
    rail.riders = rail.riders.filter((b) => b.held === rail && w.balls.includes(b));
    const now = w.flippers.some((f) => f.pressed);
    if (now && !rail.pressed && !w.dead) for (const b of rail.riders) if (b.ride.hop < 0) { b.ride.hop = 0; w.emit('mec', { name: 'saut', voice: 'pixel', ball: b, x: b.x, y: 1.2, strength: 0.25 }); }
    rail.pressed = now;
    for (const b of w.balls) {
      if (b.held || b.z < 0.115 || b.y < top[1] - 0.012 || Math.hypot(b.x - top[0], b.y - top[1]) > 0.03) continue;
      if (b.vy < 0.05 && b.y < top[1]) continue;
      b.ride = { s: 0, v: Math.min(0.9, b.speed), hop: -1, got: [false, false, false] };
      Object.assign(b, { held: rail, track: null });
      rail.riders.push(b);
      w.emit('mec', { name: 'plateformes', voice: 'pixel', ball: b, x: b.x, y: 1.2, strength: 0.7 });
    }
  });

  // Le serpent. Il vit dans la dalle de lampes ; la manette retient la bille le temps qu'on le mène.
  const { gate } = p.ramps.manette, track = p.ramps.manette, C = DALLE.cols, R = DALLE.rows;
  const stop = Math.round((track.length - gate.back) / track.step);
  const engine = {
    kind: 'serpent', at: [DALLE.x, DALLE.y], r: 0.03, out: false, rise: 0, ball: null, seed: 11,
    cells: [], dir: [1, 0], turns: [], apple: [14, 3], length: 4, eaten: 0, need: 4, clock: 0, left: 0, opened: -9, bitten: -9,
    rnd(n) { this.seed = (this.seed * 16807) % 2147483647; return this.seed % n; },
    lay(n) { this.cells = Array.from({ length: n }, (_, i) => [((3 - i) % C + C) % C, 3]); Object.assign(this, { dir: [1, 0], turns: [], length: n }); this.feed(); },
    feed() { for (let k = 0; k < 40; k++) { this.apple = [1 + this.rnd(C - 2), 1 + this.rnd(R - 2)]; if (!this.cells.some(([x, y]) => x === this.apple[0] && y === this.apple[1])) return; } },
    /** Chaque tir le fait grandir. */
    grow(n = 1) { if (!this.ball) this.length = Math.min(26, this.length + n); },
    hits([x, y]) { return this.cells.slice(0, -1).some(([a, b]) => a === x && b === y); },
    move(world) {
      const next = ([dx, dy]) => [(this.cells[0][0] + dx + C) % C, (this.cells[0][1] + dy + R) % R];
      if (this.ball) this.dir = this.turns.shift() ?? this.dir;
      else {
        // Livré à lui-même, il va vers la pastille et s'évite.
        const [dx, dy] = this.dir, ways = [[dx, dy], [-dy, dx], [dy, -dx]].filter((d) => !this.hits(next(d))), far = (d) => { const q = next(d); return Math.abs(q[0] - this.apple[0]) + Math.abs(q[1] - this.apple[1]); };
        this.dir = ways.sort((a, b) => far(a) - far(b))[0] ?? this.dir;
      }
      const head = next(this.dir);
      if (this.hits(head)) {
        this.bitten = world.time;
        if (this.ball) return this.end(world, false);
        return this.lay(4);
      }
      this.cells.unshift(head);
      if (head[0] === this.apple[0] && head[1] === this.apple[1]) {
        this.eaten++;
        this.length = Math.min(34, this.length + 2);
        this.feed();
        if (this.ball) world.emit('mec', { name: 'croque', voice: 'pixel', x: DALLE.x, y: DALLE.y, n: this.eaten, strength: 0.7 });
        if (this.ball && this.eaten >= this.need) this.end(world, true);
      }
      while (this.cells.length > this.length) this.cells.pop();
    },
    end(world, won) { const b = this.ball; Object.assign(this, { ball: null, opened: world.time, out: false, eaten: 0 }); this.length = Math.min(this.length, 12); world.emit('mec', { name: 'serpent-fin', voice: won ? 'bip' : 'verrou', won, ball: b, x: MANETTE.x, y: 0.885, strength: 0.8 }); },
    tend(dt, world) {
      if (!this.cells.length) this.lay(4);
      const { ball } = this;
      this.rise = clamp(this.rise + (this.out || ball ? dt : -dt) / 0.4, 0, 1);
      if (ball && (!world.balls.includes(ball) || ball.held)) this.ball = null;
      gate.closed = !world.dead && (!!this.ball || (this.out && world.time > this.opened + 1.5));
      if (gate.closed && !this.ball) for (const b of world.balls) if (b.track === track && !b.held && b.at > stop - 14 && b.at < stop + 2 && b.speed < 0.12) {
        Object.assign(this, { ball: b, left: 20, eaten: 0 });
        this.lay(4 + Math.min(4, Math.floor(this.length / 6)));
        this.clock = -0.7;
        world.emit('mec', { name: 'manette-prise', voice: 'bip', ball: b, x: MANETTE.x, y: 0.885, strength: 0.8 });
      }
      this.clock += dt;
      if (this.ball && this.clock > 0 && (this.left -= dt) <= 0) return this.end(world, false);
      if (this.clock > (this.ball ? 0.2 : 0.24)) { this.clock = 0; this.move(world); }
    },
    step() {},
    press(world, side) {
      if (!this.ball || this.turns.length > 1) return false; // deux appuis d'avance : un demi-tour se tape d'un coup
      const [dx, dy] = this.turns.at(-1) ?? this.dir;
      this.turns.push(side > 0 ? [-dy, dx] : [dy, -dx]);
      world.emit('mec', { name: 'vire', voice: 'bip', x: MANETTE.x, y: 0.885, side, strength: 0.25 });
      return true;
    },
    clear() { this.out = false; if (this.ball) (this.ball = null, this.eaten = 0); },
  };
  p.engine = engine;
  p.device((dt, w) => engine.tend(dt, w));
  p.places = { labyrinthe: NODES[0], sortie: [NODES[0][0], 0.85], vaisseau: [BAY.x, 0.69], brique: [X(0.006), 0.688], serpent: [X(0.18), 0.66], bouton: [RIGHT - 0.02, 0.51], borne: [CAVE.x, CAVE.y], pastille: [X(0.105), 0.66] };
  return Object.assign(p, { maze, bricks, fleet, rail });
}
/** Pour mesurer les tirs : l'escadre et le mur sont à terre. */
export const opening = (table) => { for (const s of table.fleet.ships) Object.assign(s, { down: true }); table.fleet.awake = false; for (const s of table.bricks) s.left = 0; };
void onFloor; void LEFT;
