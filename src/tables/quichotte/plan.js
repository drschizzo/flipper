// Don Quichotte : un grand moulin dont les ailes cueillent la bille et la jettent dans un plat à barbe ; un chevalier qui la
// charge à la lance sur sa lice ; Sancho et son âne en travers du chemin d'en haut ; une armée de moutons sur le flanc.
import { Bowl, Mover, Wall } from '../../physics/shapes.js';
import { AXIS, LEFT, RIGHT, X, at } from '../../kit/cabinet.js';
import { well } from '../../kit/hatch.js';
import { REST, Rotor, onFloor } from '../../kit/mecas.js';
import { Plan } from '../../kit/plan.js';

/** Le soleil de la Manche : dans la descente, il s'ouvre sur la table du dessous. */
export const SUN = { x: AXIS, y: 0.415, r: 0.0505 };
/** Le grand moulin : pied (là où l'aile ramasse), moyeu, rayon des ailes, centre de la tour. */
export const MILL = { x: X(-0.002), y: 0.757, z: 0.113, r: 0.0925, tower: 0.853, foot: 0.0455 };
export const PICK = 0.0215; // (m) autour du pied
export const DROP = Math.PI * 1.03; // angle, depuis le bas, où l'aile lâche
export const LANCE = { y: 0.746, home: X(-0.178), at: X(-0.129), reach: 0.0205 };
export const BASIN = { x: X(0.176), y: 0.958, z: 0.137, r0: 0.0165, r1: 0.0465, depth: 0.026 };
export const INN = { x: X(0.187), y: 0.657, r: 0.0215 };
export const MILLS = [[X(-0.163), 0.927], [X(-0.098), 0.993], [X(-0.158), 1.057]];
export const SANCHO = { x: X(-0.045), y: 1.128, length: 0.071, shut: 1.62, open: 0.3 };
export const FLOCK = { x: 0.0305, y0: 0.447, y1: 0.572, n: 4 };
export const TROUS = ['auberge'];
const U = -0.045; // flanc du moulin, qui sépare aussi les deux moitiés du haut

export const RAMPS = {
  chevauchee: at([[-0.21, 0.628, 0], [-0.2315, 0.7, 0.0125], [-0.238, 0.8, 0.0375], [-0.238, 0.92, 0.0685], [-0.226, 1.01, 0.092], [-0.187, 1.088, 0.1115], [-0.12, 1.146, 0.1245], [-0.03, 1.176, 0.13], [0.07, 1.174, 0.1295], [0.16, 1.13, 0.125], [0.224, 1.05, 0.1165], [0.249, 0.95, 0.1055], [0.253, 0.83, 0.0925], [0.252, 0.7, 0.0785], [0.247, 0.58, 0.0645], [0.236, 0.46, 0.0515], [0.219, 0.375, 0.041], [0.2125, 0.322, 0.034]]),
  sierra: at([[0.1255, 0.628, 0], [0.1275, 0.7, 0.0165], [0.131, 0.79, 0.0405], [0.13, 0.87, 0.0625], [0.108, 0.942, 0.0835], [0.055, 0.993, 0.1025], [-0.01, 1.008, 0.1165], [-0.075, 0.99, 0.12], [-0.135, 0.94, 0.1165], [-0.184, 0.862, 0.1075], [-0.215, 0.765, 0.096], [-0.226, 0.66, 0.0835], [-0.224, 0.55, 0.0695], [-0.212, 0.45, 0.056], [-0.187, 0.373, 0.0425], [-0.168, 0.318, 0.034]]),
  // Ce que l'aile a jeté : par-dessus la plaine, jusque dans le plat à barbe.
  vol: at([[0.004, 0.757, 0.2065], [0.045, 0.7575, 0.1995], [0.1, 0.768, 0.1885], [0.158, 0.802, 0.1735], [0.196, 0.858, 0.1575], [0.2085, 0.918, 0.1445], [0.2085, 0.95, 0.1415]]),
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), TURN = 2 * Math.PI;

/** Le grand moulin : quatre ailes, qui prennent au pied la bille qui attend, et la lâchent tout en haut. */
class Mill {
  constructor() { Object.assign(this, { angle: 0.4, speed: 1.55, base: 1.55, boost: 0, balls: [], deep: false, last: -9, carried: 0 }); }
  /** Ce qui manque à la prochaine aile pour être en bas (rad). */
  get next() { const q = Math.PI / 2; return (q - (this.angle % q)) % q; }
  /** Écart de l'aile la plus proche avec le bas (rad, signé). */
  get near() { const n = this.next; return n > Math.PI / 4 ? n - Math.PI / 2 : n; }
  spot(a) { return [MILL.x - MILL.r * Math.sin(a), MILL.y, MILL.z - MILL.r * Math.cos(a)]; }
  get waiting() { return this.balls.find((b) => b.phase === 'attend'); }
  turn(dt, world) {
    this.boost = Math.max(0, this.boost - dt * 0.55);
    const goal = world.dead ? 0.35 : this.base + 2.6 * Math.min(1, this.boost);
    this.speed += (goal - this.speed) * Math.min(1, dt * 2.5);
    this.angle += this.speed * dt;
    this.balls = this.balls.filter((b) => b.held === this && world.balls.includes(b));
    if (this.waiting) return;
    for (const b of world.balls) if (onFloor(b) && b.y > MILL.y - PICK && Math.hypot(b.x - MILL.x, b.y - MILL.y) < PICK && b.vy > -0.35) return this.take(b, world);
  }
  take(b, world, struck = false) {
    Object.assign(b, { held: this, track: null, phase: 'attend', from: [b.x, b.y], clock: 0, struck });
    this.balls.push(b);
    this.boost = Math.min(1, this.boost + 0.12 * Math.min(3, b.speed));
    world.emit('mec', { name: 'pied', voice: 'pierre', ball: b, x: b.x, y: b.y, strength: 0.7 });
  }
  step(b, dt, world) {
    if (b.phase === 'attend') {
      b.clock += dt;
      const k = Math.min(1, b.clock / 0.12);
      Object.assign(b, REST, { x: b.from[0] + (MILL.x - b.from[0]) * k, y: b.from[1] + (MILL.y - b.from[1]) * k, z: 0.0136 });
      if (k < 1 || this.angle % (Math.PI / 2) > this.speed * dt * 1.5) return;
      Object.assign(b, { phase: 'monte', start: this.angle });
      this.last = world.time; this.carried++;
      return world.emit('mec', { name: 'cueillie', voice: 'souffle', ball: b, struck: b.struck, x: b.x, y: b.y, strength: 1 });
    }
    const a = this.angle - b.start, [x, y, z] = this.spot(a), k = Math.min(1, a / 0.35);
    Object.assign(b, REST, { x, y, z: 0.0136 + (z - 0.0136) * k });
    if (a < DROP) return;
    const [px, py, pz] = RAMPS.vol[0];
    Object.assign(b, { held: null, phase: null, x: px + 0.004, y: py, z: pz + 0.0138, vx: 0.62, vy: 0, vz: -0.05 });
    world.emit('mec', { name: 'lancee', voice: 'souffle', ball: b, x: b.x, y: b.y, strength: 0.9 });
  }
}

/** La lice : la bille s'arrête devant le chevalier ; un appui, et il charge. Il faut une aile en bas quand elle arrive. */
export const RIDE = { ready: 0.35, wait: 7, time: 0.26, window: 0.36 };
const joute = (mill) => ({
  kind: 'lance', at: [LANCE.at, LANCE.y], r: 0.03, out: false, rise: 0, ball: null, phase: 'repos', clock: 0, asked: false, x: 0, won: 0, freed: -9,
  /** Avance du chevalier, de 0 à 1 ; image comprise. */
  tend(dt, world) {
    this.rise = clamp(this.rise + (this.out ? dt : -dt) / 0.4, 0, 1);
    if (this.ball && (this.ball.held !== this || !world.balls.includes(this.ball))) Object.assign(this, { ball: null, phase: 'retour' });
    if (this.phase === 'retour') { this.x = Math.max(0, this.x - dt / 0.9); if (!this.x) this.phase = 'repos'; return; }
    if (this.phase !== 'repos' || world.dead || world.time < this.freed + 0.5) return;
    for (const b of world.balls) {
      const niche = b.x < X(-0.14) && b.x > X(-0.2) && b.y > 0.718 && b.y < 0.79; // égarée sous le cheval : elle revient devant la lance
      if (!onFloor(b) || (Math.hypot(b.x - LANCE.at, b.y - LANCE.y) > LANCE.reach && !(niche && b.speed < 0.25))) continue;
      Object.assign(this, { ball: b, phase: 'garde', clock: 0, asked: false, from: [b.x, b.y] });
      b.held = this;
      return world.emit('mec', { name: 'lice', voice: 'verrou', ball: b, x: b.x, y: b.y, strength: 0.8 });
    }
  },
  step(b, dt, world) {
    this.clock += dt;
    if (this.phase === 'garde') {
      const k = Math.min(1, this.clock / 0.15);
      Object.assign(b, REST, { x: this.from[0] + (LANCE.at - this.from[0]) * k, y: this.from[1] + (LANCE.y - this.from[1]) * k, z: 0.0136 });
      if ((this.asked && this.clock > 0.15) || this.clock > RIDE.wait) { Object.assign(this, { phase: 'charge', clock: 0, sure: this.asked }); world.emit('mec', { name: 'charge', voice: 'chaine', ball: b, x: b.x, y: b.y, strength: 1 }); }
      return;
    }
    const u = Math.min(1, this.clock / RIDE.time), k = u * u * (1.6 - 0.6 * u);
    this.x = k;
    const x = LANCE.at + (MILL.x - LANCE.at) * k, y = LANCE.y + (MILL.y - LANCE.y) * k;
    Object.assign(b, REST, { x, y, z: 0.0136 });
    if (u < 1) return;
    const off = mill.near / Math.max(0.5, mill.speed), hit = !mill.waiting && Math.abs(off) < RIDE.window / 2; // (s) d'écart
    Object.assign(this, { ball: null, phase: 'retour', freed: world.time });
    if (hit) { b.held = null; mill.take(b, world, true); }
    else Object.assign(b, { held: null, x: MILL.x - 0.012, vx: -0.35, vy: -0.85, vz: 0 }); // l'aile le renvoie rouler dans la plaine
    mill.boost = 1;
    world.emit('mec', { name: hit ? 'touche' : 'chute', voice: hit ? 'fracas' : 'pierre', ball: b, off, x, y, strength: 1 });
  },
  press() { if (this.phase !== 'garde') return false; this.asked = true; return true; },
  clear() { this.out = false; },
});

export function build() {
  const p = new Plan();
  p.bottom();
  well(p, { ...SUN, depth: 0.03, scale: 0.086, top: 0.61 });
  p.flipper({ pivot: [X(0.24), 0.49], side: -1, name: 'batteur-haut', rest: -36, up: 28, length: 0.056, r0: 0.0105, r1: 0.0065, inertia: 1.8e-4, power: 0.95, hold: 0.6, spring: 0.15 });

  const M = [X(U), 0.784]; // coin gauche du pied du moulin
  // À gauche : le flanc de la chevauchée, la niche du chevalier, la descente des petits moulins.
  p.wall([X(-0.1815), 0.642], [X(-0.2045), 0.7155]);
  p.wall([X(-0.2045), 0.7155], [X(-0.2065), 0.842]);
  p.wall([LEFT, 0.915], [X(-0.2065), 0.842], { h: 0.026 }); // sous la rampe
  p.wall([X(-0.2065), 0.842], [X(-0.106), 0.787]);
  p.wall([X(-0.2065), 0.7155], [X(-0.1605), 0.7155], { h: 0.017 }); // la barrière de la lice : on voit par-dessus
  p.add(new Wall([X(-0.2065), 0.7155], [X(-0.1605), 0.7155], { z1: 0.034, r: 0.001 }));
  p.post([X(-0.158), 0.7135], [X(-0.1015), 0.704], [X(-0.0395), 0.713], [X(-0.1045), 0.7855], [X(-0.1795), 0.6365]);
  // Le pied du moulin arrête tout : feutre, et la tour derrière.
  p.wall(M, [X(0.041), 0.784], { kind: 'none', material: 'felt', r: 0.002, name: 'meule' });
  p.wall(M, [X(U), SANCHO.y]);
  p.wall([X(0.041), 0.784], [X(0.041), 0.722]);
  p.post([X(0.039), 0.717]);
  // Le haut, à droite : tout y roule vers le couloir et le batteur du flanc.
  p.wall([X(U), 0.979], [X(0.222), 0.868], { h: 0.024 });
  p.wall([X(0.222), 0.65], [X(0.222), 0.868]);
  // Les livres de chevalerie, sur leur rayon.
  p.bank('livre', [X(0.0425), 0.7125], [X(0.0965), 0.7005], 3, { gap: 0.0025 });
  p.wall([X(0.0425), 0.735], [X(0.099), 0.7235], { kind: 'wood#7b4c28', material: 'felt', r: 0.002, h: 0.03 });
  p.post([X(0.0995), 0.6285], [X(0.1515), 0.6285], [X(0.222), 0.6445]);
  p.wall([X(0.0995), 0.634], [X(0.0995), 0.7]);
  // L'auberge, qu'il prend pour un château.
  p.wall([X(0.1545), 0.634], [X(0.1545), 0.745]);
  p.wall([X(0.1545), 0.6855], [X(0.222), 0.6855], { kind: 'matte#6e2018', material: 'felt', r: 0.002, h: 0.03 });
  p.makeHole({ name: 'auberge', ...INN, out: [-0.4, -1.15] });
  // Toits.
  p.lid(X(0.156), 0.688, X(0.222), 0.862);
  p.lid(X(0.043), 0.79, X(0.098), 0.915);
  p.lid(X(-0.043), 0.79, X(0.043), 0.95);

  p.shoulder([LEFT, 0.668], [LEFT + 0.0335, 0.626], [LEFT, 0.586]);
  p.shoulder([LEFT, 0.447], [LEFT + 0.0165, 0.436], [LEFT, 0.385]);
  p.shoulder([RIGHT, 0.59], [RIGHT - 0.0097, 0.544], [RIGHT - 0.027, 0.502]); // couche la bille sur le batteur du flanc
  p.shoulder([RIGHT, 0.425], [RIGHT - 0.012, 0.395], [RIGHT, 0.365]);
  MILLS.forEach(([x, y]) => p.bumper(x, y));

  p.track('chevauchee', RAMPS.chevauchee, { half: 0.0245, wireFrom: 0.215 });
  p.track('sierra', RAMPS.sierra, { half: 0.0245, wireFrom: 0.255 });
  p.track('vol', RAMPS.vol, { wireFrom: 0 });
  p.add(new Bowl({ ...BASIN, rim: 0.02, notch: { angle: -0.79, half: 0.62, rim: 0.001 } }));
  p.spinner('tourniquet-d', 0.5265, 0.77);
  p.sensor('orbite-d', 0.5265, 0.845, 0.02, 0.008);
  p.on('chevauchee-entree', 'chevauchee', 0.04);
  p.on('chevauchee', 'chevauchee', 0.25);
  p.on('sierra-entree', 'sierra', 0.04);
  p.on('sierra', 'sierra', 0.3);
  p.sensor('plat', BASIN.x, BASIN.y, 0.024, 0.024, { z: BASIN.z - 0.012, z0: 0.06 });
  p.sensor('petits', X(-0.0755), 0.812, 0.026, 0.008);

  const mill = new Mill();
  p.device((dt, w) => mill.turn(dt, w));
  p.engine = joute(mill);
  p.device((dt, w) => p.engine.tend(dt, w));

  // Sancho et son âne : la bille qui passe d'un côté le fait changer d'avis.
  const S = SANCHO, donkey = p.add(new Rotor({ name: 'sancho', x: S.x, y: S.y, arms: 1, length: S.length, r: 0.003, hub: 0.006, voice: 'porte', angle: S.shut }));
  Object.assign(donkey, { side: 0, turnAt: -9, bray: -9 });
  donkey.aim(S.shut);
  p.sensor('sancho-g', X(-0.105), 1.13, 0.045, 0.012);
  p.sensor('sancho-d', X(0.035), 1.1, 0.075, 0.01);
  p.device((dt, w) => {
    const busy = w.balls.some((b) => !b.held && b.z < 0.05 && Math.hypot(b.x - S.x, b.y - S.y) < S.length + 0.035);
    const goal = donkey.side ? S.open : S.shut;
    if (!busy && w.time > donkey.turnAt && donkey.goal !== goal) { donkey.aim(goal); w.emit('mec', { name: 'bascule', voice: 'porte', x: S.x, y: S.y, strength: 0.6 }); }
  });

  // L'armée de moutons : ils défilent le long du flanc ; touché, chacun roule dans la poussière.
  const F = FLOCK, loop = 2 * (F.y1 - F.y0), flock = { pace: 1, on: true };
  const sheep = Array.from({ length: F.n }, (_, i) => {
    const s = p.add(new Mover({ x: F.x, y: F.y0, r: 0.0115, z1: 0.03, reach: [0.006, F.y1 - F.y0], material: 'target', name: 'mouton', index: i, at: (i * loop) / F.n, fall: 0, down: false, front: true }));
    s.step = (dt, world) => {
      s.at = (s.at + flock.pace * 0.045 * dt) % loop;
      const front = s.at < loop / 2, y = front ? F.y0 + s.at : F.y0 + loop - s.at;
      s.vy = clamp((y - s.y) / dt, -0.2, 0.2);
      s.y = y;
      s.front = front;
      s.x = F.x - (front ? 0 : 0.0075);
      s.fall = clamp(s.fall + (s.down ? dt : -dt) / 0.12, 0, 1);
      const under = s.fall > 0 && !s.down && world.balls.some((b) => !b.held && b.z < 0.045 && Math.hypot(b.x - s.x, b.y - s.y) < 0.028);
      if (under) s.fall = 1;
      s.on = s.fall < 0.4;
    };
    s.onHit = (b, c, hard, world) => {
      if (s.down || hard < 0.15) return;
      s.down = true;
      world.emit('duck', { name: 'mouton', shape: s, strength: hard, ball: b, x: b.x, y: b.y });
    };
    return s;
  });

  p.places = { lice: [LANCE.at, LANCE.y - 0.045], lance: [LANCE.at, LANCE.y], moulin: [MILL.x, 0.715], petits: [X(-0.0755), 0.72], mouton: [F.x, 0.52], sancho: [S.x, S.y], plat: [BASIN.x, BASIN.y] };
  return Object.assign(p, { mill, donkey, sheep, flock });
}
void AXIS;
/** Sancho rangé et personne sur la lice : pour mesurer les tirs. */
export const opening = (t) => { t.flock.pace = 0.2; };
