// Le Tombeau scellé : un grand cercueil doré, debout, dont les couvercles s'ouvrent l'un dans l'autre ; un escalier sous le sable ;
// des dalles qui cèdent, un scarabée qui rapporte la bille, et la balance qui la pèse contre une plume.
import { LEFT, RIGHT, X, at } from '../../kit/cabinet.js';
import { well } from '../../kit/hatch.js';
import { REST, door, onFloor } from '../../kit/mecas.js';
import { Plan } from '../../kit/plan.js';
import { Wall } from '../../physics/shapes.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = (k) => k * k * (3 - 2 * k);
/** Le disque solaire du pectoral : dans la descente, il s'ouvre. */
export const DISQUE = { x: X(0), y: 0.412, r: 0.05 };
/** Le cercueil : pied du socle (centre de sa face), rotation vers le batteur droit, demi-largeur, profondeur. */
export const TOMB = { x: X(-0.113), y: 0.716, turn: 0.2, half: 0.0365, deep: 0.062, h: 0.034 };
export const inTomb = (u, v) => { const { x, y, turn } = TOMB, c = Math.cos(turn), s = Math.sin(turn); return [x + u * c - v * s, y + u * s + v * c]; };
export const PIT = { x: X(0.1755), y: 0.7375, r: 0.0215 };
export const JARS = [[X(-0.142), 1.052], [X(-0.066), 1.092], [X(0.018), 1.098]];
/** Dalles : centre, et le trou qu'elles laissent. */
export const SLABS = [[X(-0.0515), 0.832], [X(0.077), 0.918], [X(0.166), 0.866]];
export const SLAB = 0.0215, SHAFT = 0.0198;
/** Le chemin du scarabée, en travers de tous les tirs. */
export const PATH = { y: 0.612, x0: X(-0.226), x1: X(0.2465), speed: 0.155, dig: 0.9 };
/** La balance : pied, hauteur du fléau, demi-fléau, dessous de la bille quand il est droit. */
export const SCALE = { x: X(0.1345), y: 1.012, z: 0.196, arm: 0.0765, pan: 0.106, r: 0.0265 };
export const RAMPS = {
  escalier: at([[0, 0.638, 0], [0, 0.7, 0.0165], [0, 0.78, 0.0445], [0, 0.86, 0.0755], [-0.005, 0.925, 0.0985], [-0.031, 0.984, 0.1155], [-0.085, 1.022, 0.1235], [-0.15, 1.022, 0.1215], [-0.208, 0.985, 0.116], [-0.2455, 0.92, 0.109], [-0.2515, 0.82, 0.099], [-0.2515, 0.7, 0.087], [-0.2515, 0.6, 0.077], [-0.2505, 0.5, 0.065], [-0.242, 0.42, 0.051], [-0.226, 0.363, 0.041], [-0.2125, 0.318, 0.034]]),
  barque: at([[0.08, 0.63, 0], [0.1015, 0.692, 0.0165], [0.1265, 0.764, 0.043], [0.1505, 0.835, 0.0715], [0.173, 0.902, 0.0965], [0.192, 0.958, 0.109], [0.2055, 0.999, 0.1095]]),
  retour: at([[0.2225, 0.985, 0.099], [0.243, 0.925, 0.0945], [0.2505, 0.85, 0.0885], [0.2515, 0.74, 0.08], [0.2515, 0.62, 0.0695], [0.2505, 0.51, 0.059], [0.242, 0.425, 0.0495], [0.226, 0.363, 0.041], [0.2125, 0.318, 0.034]]),
};
/** Où le scarabée lance : abscisse du chemin, nom du tir, direction. */
export const LAUNCH = [[-0.2465, 'orbite-g', 0], [-0.183, 'sceau', 0], [-0.0925, 'sarcophage', -0.198], [0, 'escalier', 0], [0.0735, 'barque', 0.335], [0.1735, 'puits', 0], [0.2465, 'orbite-d', 0]];

/** Le tombeau : trois couvercles, un par coup ; ouvert, il avale la bille. */
class Tomb {
  constructor(p) {
    Object.assign(this, { lids: 0, open: [0, 0, 0], hungry: false, gate: 0, rest: 0, ball: null, since: 0, shake: 0, last: -9, glow: 0 });
    const [a, b] = [inTomb(-TOMB.half, 0), inTomb(TOMB.half, 0)], me = this;
    const s = (this.face = p.add(new Wall(a, b, { z1: 0.034, r: 0.0022, material: 'wood', name: 'sarcophage', moving: true })));
    s.onHit = (ball, c, hard, world) => {
      if (hard < 0.25 || world.time < me.last + 0.35) return;
      me.last = world.time; me.shake = Math.min(1, hard / 2);
      world.emit('mec', { name: 'sarcophage', voice: me.lids >= 3 ? 'gong' : 'pierre', shape: s, ball, strength: hard, x: ball.x, y: ball.y });
    };
    p.device((dt, w) => this.step_(dt, w));
  }
  step_(dt, w) {
    this.shake *= Math.exp(-dt * 5);
    this.open = this.open.map((v, i) => clamp(v + (i < this.lids ? dt / 0.9 : -dt / 0.7), 0, 1));
    this.gate = clamp(this.gate + ((this.hungry && w.time > this.rest - 0.8) || this.ball ? dt : -dt) / 0.35, 0, 1);
    this.face.on = this.gate < 0.7;
    if (this.ball && (this.ball.held !== this || !w.balls.includes(this.ball))) this.ball = null;
    if (this.ball || w.dead || w.time < this.rest) return;
    const [cx, cy] = inTomb(0, 0.028);
    const b = w.balls.find((o) => onFloor(o) && Math.hypot(o.x - cx, o.y - cy) < 0.025);
    if (!b) return;
    Object.assign(this, { ball: b, since: 0, from: [b.x, b.y, b.z] });
    b.held = this; b.track = null; Object.assign(b, REST);
    if (!this.hungry) return; // entrée par mégarde : il la rend, sans plus
    w.emit('mec', { name: 'momie', voice: 'gong', ball: b, x: b.x, y: b.y, strength: 1.3 });
  }
  step(b, dt, w) {
    this.since += dt;
    const k = smooth(clamp(this.since / 0.35, 0, 1)), [x, y] = inTomb(0, 0.03);
    b.x = this.from[0] + (x - this.from[0]) * k; b.y = this.from[1] + (y - this.from[1]) * k; b.z = 0.0135;
    if (this.since < 1.6) return;
    const [ox, oy] = inTomb(0, 0.012), a = TOMB.turn + 0.2 * Math.sin(w.time * 41);
    this.ball = null; this.last = w.time + 0.3; this.rest = w.time + 1.4; this.gate = 1;
    Object.assign(b, { held: null, x: ox, y: oy, vx: 0.95 * Math.sin(a), vy: -0.95 * Math.cos(a), vz: 0 });
    w.emit('mec', { name: 'rendue', voice: 'souffle', ball: b, x: ox, y: oy, strength: 0.8 });
  }
  clear() { Object.assign(this, { lids: 0, hungry: false }); }
}

/** Le scarabée : il ressort la bille tombée sous les dalles et la pousse en travers des tirs ; un batteur la lui fait lancer. */
class Beetle {
  constructor() { Object.assign(this, { ball: null, phase: 'terre', clock: 0, x: PATH.x0, rise: 0, walk: 0, queue: [], held: new Map() }); }
  get aim() { return LAUNCH.reduce((a, q) => (Math.abs(X(q[0]) - this.x) < Math.abs(X(a[0]) - this.x) ? q : a)); }
  get ready() { return this.phase === 'marche' && this.clock > 0.12; }
  take(b, i) { b.held = this; b.track = null; Object.assign(b, REST); this.held.set(b, { from: [b.x, b.y, b.z], t: 0, i }); }
  tend(dt, w) {
    for (const b of [...this.held.keys()]) if (b.held !== this || !w.balls.includes(b)) this.held.delete(b);
    if (this.ball && !this.held.has(this.ball)) this.ball = null;
    this.rise = clamp(this.rise + (this.ball ? dt : -dt) / 0.3, 0, 1);
    if (!this.ball) {
      this.phase = 'terre';
      if (this.rise < 0.05) for (const [b, q] of this.held) if (q.t > PATH.dig) { Object.assign(this, { ball: b, x: PATH.x0, clock: 0, phase: 'sort' }); w.emit('mec', { name: 'scarabee', voice: 'pierre', ball: b, x: this.x, y: PATH.y, strength: 0.8 }); break; }
      return;
    }
    this.clock += dt;
    if (this.phase === 'sort' && this.clock > 0.45) Object.assign(this, { phase: 'marche', clock: 0 });
    if (this.phase !== 'marche') return;
    this.x += PATH.speed * dt; this.walk += dt;
    const b = this.ball, press = w.flippers.map((f) => f.pressed), hit = press.some((p, i) => p && !this.was?.[i]);
    this.was = press;
    if (hit && !w.dead) this.want = true;
    if (this.want && this.ready) {
      const [, name, a] = this.aim, near = X(this.aim[0]);
      this.want = false; this.ball = null; this.held.delete(b);
      Object.assign(b, { held: null, x: near, y: PATH.y + 0.004, z: 0.0135, vx: 2.35 * Math.sin(a), vy: 2.35 * Math.cos(a), vz: 0 });
      return w.emit('mec', { name: 'lance', voice: 'verrou', shot: name, ball: b, x: b.x, y: b.y, strength: 1.2 });
    }
    if (this.x < PATH.x1) return;
    this.ball = null; this.held.delete(b);
    Object.assign(b, { held: null, vx: -0.1, vy: -0.25, vz: 0 });
    w.emit('mec', { name: 'lache', voice: 'pierre', ball: b, x: b.x, y: b.y, strength: 0.4 });
  }
  step(b, dt) {
    const q = this.held.get(b);
    if (!q) return void (b.held = null);
    q.t += dt;
    if (b !== this.ball) { // sous les dalles
      const k = clamp(q.t / 0.3, 0, 1), [sx, sy] = SLABS[q.i];
      b.x = q.from[0] + (sx - q.from[0]) * k; b.y = q.from[1] + (sy - q.from[1]) * k; b.z = q.from[2] - 0.075 * k * k;
      if (k >= 1) Object.assign(b, { x: PATH.x0 + 0.02, y: PATH.y });
      return;
    }
    const up = this.phase === 'sort' ? smooth(clamp(this.clock / 0.4, 0, 1)) : 1;
    Object.assign(b, { x: this.x + 0.019, y: PATH.y + 0.0012 * Math.sin(this.walk * 9), z: 0.0135 - 0.045 * (1 - up) });
  }
  clear() {}
}

const SPAN = 7.5, TRUE = 0.13;
/** La balance. La bille se pose au bout de la barque : endormie, le plateau plie et la rend ; éveillée, les batteurs tiennent le fléau droit. */
class Scale {
  constructor() { Object.assign(this, { kind: 'balance', at: [X(0.08), 0.655], r: 0.05, out: false, rise: 0, ball: null, phase: 'vide', clock: 0, tilt: -0.05, spin: 0, just: 0, won: false, deep: false, need: 2.4 }); }
  /** Plateaux : [x, y, z du dessous de la bille]. Le droit reçoit la bille, le gauche porte la plume. */
  pan(side, t = this.tilt) { return [SCALE.x + side * SCALE.arm * Math.cos(t), SCALE.y, SCALE.pan - side * SCALE.arm * Math.sin(t)]; }
  take(b, w) {
    Object.assign(this, { ball: b, from: [b.x, b.y, b.z], phase: this.out ? 'pese' : 'passe', clock: 0, just: 0, won: false, spin: 0.25 });
    b.held = this; b.track = null; Object.assign(b, REST);
    w.emit('mec', { name: this.out ? 'pesee' : 'plateau', voice: 'chaine', ball: b, x: b.x, y: b.y, strength: 0.8 });
  }
  tend(dt, w) {
    this.rise += clamp((this.out || this.ball ? 1 : 0) - this.rise, -dt / 0.4, dt / 0.4);
    if (this.ball && (this.ball.held !== this || !w.balls.includes(this.ball))) this.ball = null;
    if (this.ball) return;
    this.spin += (-26 * (this.tilt + 0.05) - 2.2 * this.spin) * dt;
    this.tilt = clamp(this.tilt + this.spin * dt, -0.5, 0.5);
    this.phase = 'vide';
  }
  press() {}
  step(b, dt, w) {
    this.clock += dt;
    const on = (s) => w.flippers.some((f) => f.pressed && Math.sign(f.side) === s);
    if (this.phase === 'passe') { this.spin += (30 * (0.36 - this.tilt) - 5 * this.spin) * dt; }
    else {
      const push = (on(-1) ? 1 : 0) - (on(1) ? 1 : 0), gust = 0.55 * Math.sin(w.time * 1.7) + 0.35 * Math.sin(w.time * 2.9 + 1);
      this.spin += (2.1 * this.tilt + 0.32 + gust + 3.1 * push - 1.5 * this.spin) * dt;
      if (Math.abs(this.tilt) < TRUE) this.just += dt;
      if (this.just >= this.need && !this.won) { this.won = true; this.end = this.clock + 0.6; w.emit('mec', { name: 'juste', voice: 'cristal', ball: b, x: b.x, y: b.y, strength: 1.3 }); }
    }
    this.tilt += this.spin * dt;
    if (Math.abs(this.tilt) > 0.46) { this.tilt = Math.sign(this.tilt) * 0.46; this.spin = Math.min(0, this.spin * Math.sign(this.tilt)) * Math.sign(this.tilt) * -0.2; }
    const k = smooth(clamp(this.clock / 0.25, 0, 1)), g = this.pan(1), p = [g[0], g[1], g[2] + 0.0135];
    [b.x, b.y, b.z] = p.map((v, i) => this.from[i] + (v - this.from[i]) * k);
    const out = this.phase === 'passe' ? this.clock > 0.7 : this.won ? this.clock > this.end : this.clock > SPAN || (this.clock > 1.2 && this.tilt > 0.45);
    if (!out) return;
    if (this.phase === 'pese' && !this.won) w.emit('mec', { name: 'lourd', voice: 'fracas', ball: b, x: b.x, y: b.y, strength: 1 });
    const [x, y, z] = RAMPS.retour[1];
    Object.assign(b, { held: null, x: (RAMPS.retour[0][0] + x) / 2, y: (RAMPS.retour[0][1] + y) / 2, z: (RAMPS.retour[0][2] + z) / 2 + 0.0145, vx: 0.12, vy: -0.4, vz: 0 });
    this.ball = null;
  }
  clear() { this.out = false; }
}

export function build() {
  const p = new Plan();
  p.bottom();
  well(p, { ...DISQUE, depth: 0.03, scale: 0.086, top: 0.6 });
  // Couloirs des bords.
  p.wall([X(-0.2205), 0.706], [X(-0.2205), 0.862]);
  p.wall([X(0.2205), 0.706], [X(0.2205), 0.812]);

  // Le cercueil, sur son socle.
  const T = TOMB, [bl, br, fl, fr] = [inTomb(-T.half, T.deep), inTomb(T.half, T.deep), inTomb(-T.half, 0), inTomb(T.half, 0)];
  p.wall(fl, bl, { kind: 'felt' }); p.wall(fr, br, { kind: 'felt' }); p.wall(bl, br, { kind: 'felt' });
  p.post([fl[0] - 0.003, fl[1] - 0.0055], [fr[0] + 0.0025, fr[1] - 0.0055]);
  p.wall([X(-0.2205), 0.862], [br[0], br[1] + 0.001], { h: 0.03 });
  p.lid(X(-0.2205), 0.70, bl[0], 0.82);
  p.wall([X(-0.2205), 0.722], [fl[0], fl[1] + 0.013], { kind: 'none' }); // derrière le sceau, rien ne s'y loge
  p.target('sceau', [X(-0.2135), 0.7005], [fl[0] - 0.009, fl[1] - 0.001]);

  // L'escalier, et le sable qui le bouche.
  p.path([[X(-0.0275), 0.652], [X(-0.0275), 0.868], [X(-0.012), 0.884], [X(0.0275), 0.955], [X(0.123), 0.873], [X(0.2205), 0.812]], { h: 0.024 });
  p.wall([X(0.0275), 0.652], [X(0.0275), 0.955], { h: 0.024 });
  p.post([X(-0.0275), 0.6455], [X(0.0275), 0.6455], [X(0.0275), 0.9615]);
  p.wall([X(0.0275), 0.652], [X(0.0565), 0.645]);
  p.lid(X(0.0275), 0.65, X(0.075), 0.86);

  // Le puits, dans le flanc droit : il s'ouvre aussi vers la gauche.
  const Q = PIT;
  p.wall([X(0.1385), 0.729], [X(0.1455), 0.767]);
  p.wall([X(0.1455), 0.767], [X(0.2205), 0.767], { kind: 'felt' });
  p.wall([X(0.103), 0.63], [X(0.1385), 0.729]);
  p.makeHole({ name: 'puits', x: Q.x, y: Q.y, r: Q.r, out: [-0.25, -0.9] });
  p.post([X(0.1015), 0.6235], [X(0.2205), 0.6995], [X(-0.2205), 0.6995]);
  p.lid(X(0.1405), 0.717, X(0.2205), 0.8, 0.05);

  // Trois miroirs de cuivre sur le flanc droit ; à gauche, le troisième batteur.
  for (let i = 0; i < 3; i++) p.target(`miroir-${i + 1}`, [RIGHT - 0.0165, 0.503 + i * 0.034], [RIGHT - 0.0165, 0.475 + i * 0.034]);
  p.shoulder([RIGHT, 0.618], [RIGHT - 0.0195, 0.581], [RIGHT, 0.574]);
  p.shoulder([RIGHT, 0.468], [RIGHT - 0.02, 0.438], [RIGHT, 0.39]);
  p.flipper({ pivot: [X(-0.257), 0.497], side: 1, name: 'batteur-haut', rest: -38, up: 18, length: 0.056, r0: 0.0105, r1: 0.0065, inertia: 1.8e-4, power: 0.95, hold: 0.6, spring: 0.15 });
  p.shoulder([LEFT, 0.44], [LEFT + 0.012, 0.42], [LEFT, 0.38]);

  for (const [x, y] of JARS) p.bumper(x, y);
  p.stand(SCALE.x, SCALE.y, 0.03);
  p.track('escalier', RAMPS.escalier, { half: 0.0245, wireFrom: 0.33 });
  p.track('barque', RAMPS.barque, { half: 0.0245, wireFrom: 1 });
  p.track('retour', RAMPS.retour, { half: 0.0225, wireFrom: 0 });
  p.on('escalier-entree', 'escalier', 0.05);
  p.on('escalier', 'escalier', 0.36);
  p.on('barque-entree', 'barque', 0.1);
  p.on('barque', 'barque', 0.8);
  p.spinner('sistre', 0.034, 0.79);
  p.sensor('orbite-g', 0.034, 0.865, 0.02, 0.008);
  p.sensor('orbite-d', 0.5265, 0.86, 0.02, 0.008);

  // Le sable : une pente qui s'écroule à chaque coup, et découvre les marches.
  const sand = (p.sand = { level: 3, seen: 3, hitAt: -9 });
  const front = (sand.front = door(p, 'sable', [X(-0.0225), 0.657], [X(0.0225), 0.657], { h: 0.034, closed: true, time: 0.5, voice: 'souffle', material: 'felt' }));
  p.device((dt, w) => {
    front.closed = sand.level > 0 && !w.balls.some((b) => !b.held && Math.abs(b.x - X(0)) < 0.026 && b.y > 0.64 && b.y < 0.9 && b.z < 0.12); // jamais sur une bille engagée
    sand.seen += clamp(sand.level - sand.seen, -dt * 1.4, dt * 0.8);
    if (sand.level > 0) for (const b of w.balls) if (onFloor(b) && Math.abs(b.x - X(0)) < 0.024 && b.y > 0.615 && b.y < 0.66) { const k = Math.exp(-dt * 2.5); b.vx *= k; if (b.vy > 0) b.vy *= k; }
  });

  const tomb = new Tomb(p), beetle = new Beetle(), scale = (p.engine = new Scale());
  p.cutouts.push(...SLABS.map(([x, y]) => ({ x, y, r: SHAFT })));
  // Les dalles : fendue, puis effondrée ; on la repose quand la bille est ressortie.
  const slabs = (p.slabs = SLABS.map(([x, y], i) => ({ x, y, i, worn: 0, fall: 0, on: null, back: 0 })));
  p.device((dt, w) => {
    for (const s of slabs) {
      const gone = s.worn >= 2;
      s.fall = clamp(s.fall + (gone ? dt / 0.22 : -dt / 0.8), 0, 1);
      if (gone && s.back && w.time > s.back) Object.assign(s, { worn: 0, back: 0 });
      if (w.dead) continue;
      const b = w.balls.find((o) => onFloor(o) && Math.max(Math.abs(o.x - s.x), Math.abs(o.y - s.y)) < SLAB - 0.004);
      if (gone && b && s.fall > 0.4) { beetle.take(b, i_(s)); s.on = null; s.back = w.time + 9; w.emit('mec', { name: 'chute', voice: 'pierre', slab: s.i, ball: b, x: s.x, y: s.y, strength: 1.2 }); continue; }
      if (b && s.on !== b && !gone) { s.on = b; s.worn++; w.emit('mec', { name: s.worn >= 2 ? 'dalle' : 'fissure', voice: s.worn >= 2 ? 'fracas' : 'pierre', slab: s.i, ball: b, x: s.x, y: s.y, strength: s.worn >= 2 ? 1.2 : 0.5 }); if (s.worn >= 2) s.back = w.time + 9; }
      if (!b && s.on && (s.on.held || Math.hypot(s.on.x - s.x, s.on.y - s.y) > 0.04)) s.on = null;
    }
    // Une bille passée derrière le sceau : le scarabée va la chercher.
    const lost = w.balls.find((o) => onFloor(o) && o.x > X(-0.2205) && o.x < bl[0] - 0.004 && o.y > 0.724 && o.y < 0.8 && Math.hypot(o.vx, o.vy) < 0.4);
    if (lost && !w.dead) beetle.take(lost, 0);
    beetle.tend(dt, w);
    scale.tend(dt, w);
    if (scale.ball || w.dead) return;
    const line = p.ramps.barque, [ex, ey] = RAMPS.barque.at(-1), b = w.balls.find((o) => !o.held && ((o.track === line && o.at > line.n - 7) || (o.vy > 0 && o.z > 0.09 && o.track !== p.ramps.retour && Math.hypot(o.x - ex, o.y - ey) < 0.034))); // lancée fort, elle décolle : le plateau l'attrape quand même
    if (b) scale.take(b, w);
  });
  p.places = { sarcophage: inTomb(0, -0.03), escalier: [X(0), 0.63], balance: [SCALE.x, SCALE.y], sceau: [X(-0.183), 0.69], miroir: [0.515, 0.523], sable: [X(0), 0.64], dalle: SLABS[0], scarabee: [X(-0.17), PATH.y], sistre: [0.034, 0.79] };
  return Object.assign(p, { tomb, beetle, scale });
}
const i_ = (s) => s.i;
export const TROUS = ['puits'];
/** L'escalier dégagé, pour mesurer les tirs. */
export const opening = (t) => { t.sand.level = 0; };
