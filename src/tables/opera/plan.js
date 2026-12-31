// Le Fantôme de l'Opéra : le grand escalier au centre, à double volée ; au-dessus, le lustre, qui prend les billes et descend.
// À droite la scène et son rideau, à gauche le lac, sa barque et la trappe ; sur le flanc, les cinq tuyaux de l'orgue.
import { Wall } from '../../physics/shapes.js';
import { ARCH, AXIS, LEFT, RIGHT, X, arcThrough, at } from '../../kit/cabinet.js';
import { Plan } from '../../kit/plan.js';
import { Nacelle, REST, door } from '../../kit/mecas.js';
import { well } from '../../kit/hatch.js';

/** La rosace du médaillon : dans la descente, elle s'ouvre sur la table du dessous. */
export const ROSE = { x: AXIS, y: 0.415, r: 0.0515 };
export const STAGE = { x: X(0.088), y: 0.785, r: 0.0215, half: 0.034, front: 0.7, back: 0.832, curtain: 0.706 };
export const TRAP = { x: X(-0.187), y: 0.708, r: 0.0195 };
export const LANDING = { x: AXIS, y: 0.925, z: 0.104 };
export const LUSTRE = { ...LANDING, r: 0.031, z: [0.192, 0.177, 0.162], down: 0.127 };
export const DOCK = [X(-0.0925), 0.698];
export const BUMPERS = [[X(-0.124), 1.078], [X(-0.036), 1.098], [X(-0.074), 1.018]];
export const LOGE = { x: RIGHT - 0.0165, y0: 0.479, y1: 0.531 };
/** Les cinq tuyaux, du plus grave (en bas) au plus aigu : do, ré, mi, fa, sol. */
export const PIPES = Array.from({ length: 5 }, (_, i) => ({ y: 0.4595 + i * 0.0245, half: 0.0102 }));
export const ORGAN = { x: 0.0245, y: 0.5085 };

const flight = (s) => at([[0, 0.925, 0.104], [s * 0.022, 0.972, 0.1025], [s * 0.075, 0.998, 0.098], [s * 0.14, 0.993, 0.0915], [s * 0.198, 0.951, 0.086], [s * 0.234, 0.88, 0.081], [s * 0.2475, 0.79, 0.076], [s * 0.247, 0.69, 0.071], [s * 0.244, 0.58, 0.064], [s * 0.23, 0.47, 0.054], [s * 0.199, 0.39, 0.045], [s * 0.174, 0.345, 0.0375], [s * 0.168, 0.317, 0.034]]);
export const RAMPS = {
  escalier: at([[0.026, 0.628, 0], [0.0175, 0.69, 0.022], [0.007, 0.755, 0.052], [0, 0.83, 0.083], [0, 0.89, 0.1], [0, 0.925, 0.104]]),
  gauche: flight(-1),
  droite: flight(1),
  cintres: at([[0.17, 0.628, 0], [0.1725, 0.7, 0.022], [0.177, 0.78, 0.058], [0.177, 0.86, 0.096], [0.165, 0.94, 0.13], [0.127, 1.005, 0.148], [0.06, 1.044, 0.155], [-0.02, 1.053, 0.1555], [-0.09, 1.032, 0.153], [-0.14, 0.985, 0.147], [-0.166, 0.925, 0.133], [-0.155, 0.865, 0.115], [-0.108, 0.835, 0.1], [-0.078, 0.8, 0.084], [-0.085, 0.765, 0.068], [-0.0925, 0.735, 0.056]]),
};
/** Les deux traversées de la barque : la grotte, puis le bal ; elles partagent leur départ. */
export const CROSSINGS = {
  grotte: at([[-0.0925, 0.698, 0], [-0.096, 0.75, 0], [-0.107, 0.81, 0], [-0.135, 0.875, 0], [-0.175, 0.93, 0], [-0.212, 0.958, 0]]),
  bal: at([[-0.0925, 0.698, 0], [-0.096, 0.75, 0], [-0.105, 0.81, 0], [-0.101, 0.86, 0], [-0.09, 0.91, 0], [-0.079, 0.955, 0]]),
};

/**
 * Le grand lustre. Il pend au-dessus du palier ; `take` y hisse la bille arrivée en haut de l'escalier, et il descend d'un cran.
 * `fall` : la chaîne lâche. Il s'écrase sur le palier, rend ses billes par les deux volées, et barre l'escalier jusqu'à `hoist`.
 */
class Chandelier {
  constructor(p) {
    Object.assign(this, { name: 'lustre', x: LUSTRE.x, y: LUSTRE.y, z: LUSTRE.z[0], vz: 0, balls: [], notch: 0, state: 'haut', turn: 0, spin: 0.25, tilt: 0, sway: 0, hit: 0, tracks: p.ramps, deep: false });
    const s = (this.shape = p.add(new Wall([this.x, this.y], [this.x, this.y], { z0: 0.096, z1: 0.17, r: LUSTRE.r, material: 'metal', name: 'lustre', moving: true })));
    s.on = false;
    s.onHit = (ball, c, hard, world) => {
      if (hard < 0.25 || this.hit > 0.75) return;
      this.hit = 1;
      this.spin += 2.4 * Math.min(2, hard);
      this.sway += 0.12 * Math.min(2, hard);
      world.emit('mec', { name: 'lustre', voice: 'cristal', shape: s, ball, strength: hard, x: ball.x, y: ball.y });
    };
  }
  /** Place des billes sur la couronne. */
  cup(i, z = this.z) { const a = this.turn + (i * 2 * Math.PI) / 3; return [this.x + 0.036 * Math.cos(a), this.y + 0.036 * Math.sin(a), z + 0.0205]; }
  take(b, world) {
    b.held = this;
    b.track = b.branch = null;
    Object.assign(b, REST, { slot: [0, 1, 2].find((i) => !this.balls.some((o) => o.slot === i)) ?? 0, clock: 0, from: [b.x, b.y, b.z], leave: 0 });
    this.balls.push(b);
    this.notch = this.balls.length;
    this.spin += 0.8;
    world?.emit('mec', { name: 'treuil', voice: 'chaine', ball: b, x: b.x, y: b.y, strength: 1 });
  }
  fall() { if (this.state === 'haut') Object.assign(this, { state: 'chute', vz: 0 }); }
  hoist() { if (this.state !== 'haut') Object.assign(this, { state: 'monte', notch: 0 }); }
  /** Rend tout de suite ses billes (nouvelle partie, table éteinte). */
  clear() { Object.assign(this, { balls: [], notch: 0, state: 'haut', z: LUSTRE.z[0], vz: 0, spin: 0.25, sway: 0 }); this.shape.on = false; }
  tend(dt, world) {
    this.balls = this.balls.filter((b) => b.held === this && world.balls.includes(b));
    this.hit = Math.max(0, this.hit - dt / 0.3);
    this.spin += (0.25 - this.spin) * Math.min(1, dt * 0.9);
    this.turn += this.spin * dt;
    this.sway *= Math.exp(-dt * 0.9);
    this.tilt = this.sway * Math.sin(world.time * 6.2);
    if (this.state === 'chute') {
      this.vz -= 7 * dt;
      this.z += this.vz * dt;
      if (this.z > LUSTRE.down) return;
      Object.assign(this, { z: LUSTRE.down, state: 'pose', sway: 0.22, spin: 1.6 });
      this.balls.forEach((b, i) => (b.leave = world.time + 0.25 + 0.45 * i));
      world.emit('mec', { name: 'chute', voice: 'fracas', x: this.x, y: this.y, strength: 1.6 });
    } else if (this.state !== 'pose') {
      const goal = LUSTRE.z[Math.min(2, this.notch)], d = goal - this.z;
      this.z += Math.sign(d) * Math.min(Math.abs(d), dt * (this.state === 'monte' ? 0.05 : 0.03));
      if (this.state === 'monte' && this.z > 0.18) this.state = 'haut';
    }
    // Il ne barre l'escalier qu'une fois posé, et pas sur une bille.
    const { shape } = this, free = !world.balls.some((b) => !b.held && b.z > 0.08 && b.z < 0.19 && Math.hypot(b.x - this.x, b.y - this.y) < LUSTRE.r + 0.0145);
    shape.on = this.state === 'pose' && (shape.on || free);
  }
  step(b, dt, world) {
    b.clock += dt;
    if (b.leave && world.time > b.leave) {
      // Une volée pour chacune, à tour de rôle.
      const t = this.tracks[b.slot % 2 ? 'droite' : 'gauche'], i = 14, [x, y, z] = t.point(i), k = 0.7;
      Object.assign(b, { held: null, branch: t, leave: 0, x, y, z: z + 0.0145, vx: k * t.t[3 * i], vy: k * t.t[3 * i + 1], vz: 0 });
      this.balls = this.balls.filter((o) => o !== b);
      return;
    }
    const to = this.cup(b.slot), u = Math.min(1, b.clock / 0.85), k = u * u * (3 - 2 * u), up = Math.sin(Math.PI * u) * 0.035;
    [b.x, b.y, b.z] = to.map((v, i) => b.from[i] + (v - b.from[i]) * k + (i === 2 ? up : 0));
  }
}

/** L'orgue : cinq tuyaux toujours là ; réveillé, il monte de son buffet et demande un air, note à note. */
class Organ {
  constructor() { Object.assign(this, { kind: 'orgue', at: [ORGAN.x + 0.02, ORGAN.y], r: 0.05, out: false, rise: 0, ball: null, voice: [0, 0, 0, 0, 0], goal: -1, wind: 0 }); }
  tend(dt) {
    this.rise += Math.sign((this.out ? 1 : 0) - this.rise) * Math.min(Math.abs((this.out ? 1 : 0) - this.rise), dt / 0.8);
    this.wind += dt * (0.4 + 2 * this.rise);
    this.voice = this.voice.map((v) => Math.max(0, v - dt / 0.55));
  }
  play(i) { this.voice[i] = 1; }
  step() {}
  clear() { Object.assign(this, { out: false, ball: null, goal: -1 }); }
}

export function build() {
  const p = new Plan();
  p.bottom();
  well(p, { ...ROSE, depth: 0.03, scale: 0.088, top: 0.61 });
  // Orbites : la droite fait le tour ; à gauche, le haut est ouvert sur la grotte et le bal.
  p.wall([X(-0.222), 0.655], [X(-0.222), 0.915]);
  p.wall([X(0.222), 0.655], [X(0.222), 0.92]);
  p.arc(arcThrough([X(0.222), 0.92], [X(0.165), 1.095], [X(0.022), 1.163]));

  // La scène : cage garnie au fond, rideau devant.
  const S = STAGE;
  for (const s of [-1, 1]) p.wall([S.x + s * S.half, S.front], [S.x + s * S.half, S.back]);
  p.wall([S.x - S.half, S.y + 0.0235], [S.x + S.half, S.y + 0.0235], { kind: 'felt' });
  p.makeHole({ name: 'scene', x: S.x, y: S.y, r: S.r, out: [-0.1, -0.95], clear: () => !curtain.closed && curtain.rise < 0.05 });
  const curtain = door(p, 'rideau', [S.x - S.half + 0.0015, S.curtain], [S.x + S.half - 0.0015, S.curtain], { h: 0.05, material: 'felt', voice: 'pierre', time: 0.55 });

  // La trappe : trois petits rats la gardent.
  for (const u of [-0.222, -0.152]) p.wall([X(u), 0.672], [X(u), 0.736]);
  p.wall([X(-0.222), 0.7325], [X(-0.152), 0.7325], { kind: 'felt' });
  p.wall([X(-0.222), 0.755], [X(-0.152), 0.736]); // ce qui descend du lac contourne la trappe
  p.makeHole({ name: 'trappe', ...TRAP, out: [0.3, -1.1] });
  p.bank('rat', [X(-0.2165), 0.66], [X(-0.1575), 0.666], 3);

  // Ce qui passe derrière la scène glisse sous l'escalier et revient par le lac.
  p.path([[X(0.222), 0.905], [X(0.122), 0.853], [X(0.054), 0.836], [X(-0.034), 0.777], [X(-0.034), 0.684], [X(-0.006), 0.64]], { h: 0.024 });
  p.post([X(-0.006), 0.632], [X(0.0535), 0.694], [X(0.1235), 0.694], [X(0.135), 0.64], [X(0.2095), 0.642], [X(-0.222), 0.65], [X(-0.152), 0.664], [X(0.222), 0.65]);
  p.wall([X(0.135), 0.64], [X(0.1235), 0.694]);
  // La loge n° 5 : une cible sur le flanc droit, sous son balcon.
  p.target('loge', [LOGE.x, LOGE.y1], [LOGE.x, LOGE.y0]);
  p.shoulder([RIGHT, 0.574], [RIGHT - 0.0225, 0.545], [RIGHT, 0.539]);

  p.stand(AXIS, 0.966, 0.087); // la colonne du palier
  p.cover([[X(-0.2235), 0.668], [X(-0.1505), 0.668], [X(-0.1505), 0.739], [X(-0.2235), 0.758]], [[X(-0.2165), 0.744], [X(-0.158), 0.735]]);
  p.cover([[X(0.1975), 0.652], [X(0.2235), 0.652], [X(0.2235), 0.87], [X(0.205), 0.86]], [[X(0.215), 0.7], [X(0.2165), 0.85]]);

  // L'orgue.
  PIPES.forEach(({ y, half }, i) => p.target(`tuyau-${i + 1}`, [ORGAN.x, y - half], [ORGAN.x, y + half]));
  p.shoulder([LEFT, 0.606], [LEFT + 0.0175, 0.578], [LEFT, 0.572]);
  p.shoulder([LEFT, 0.444], [LEFT + 0.0175, 0.437], [LEFT, 0.385]);
  p.shoulder([RIGHT, 0.439], [RIGHT - 0.02, 0.418], [RIGHT, 0.38]);

  for (const [x, y] of BUMPERS) p.bumper(x, y);
  p.lid(X(0.1965), 0.665, X(0.222), 0.87);
  p.lid(X(-0.222), 0.67, X(-0.152), 0.735);
  p.shell([[S.x - S.half, S.back], [S.x - S.half, S.front], [S.x + S.half, S.front], [S.x + S.half, S.back]], 0.05, 0.085);
  p.lid(S.x - S.half, S.front, S.x + S.half, S.back, 0.085);

  const R = RAMPS;
  p.track('escalier', R.escalier, { half: 0.0245, wireFrom: 1, after: R.gauche[1].map((v, i) => (i ? v : AXIS)) });
  p.track('gauche', R.gauche, { wireFrom: 0, before: R.escalier.at(-2) });
  p.track('droite', R.droite, { wireFrom: 0, before: R.escalier.at(-2) });
  p.ramps.escalier.branches = [p.ramps.gauche, p.ramps.droite];
  p.ramps.gauche.branchOf = p.ramps.droite.branchOf = p.ramps.escalier;
  p.track('cintres', R.cintres, { half: 0.0245, wireFrom: 0.2 });
  const lustre = new Chandelier(p);
  p.device((dt, w) => lustre.tend(dt, w));

  // La barque : elle ne prend que la bille qui monte vers elle, ou celle que les cintres lui versent.
  const boat = new Nacelle({ name: 'barque', dock: DOCK, reach: 0.021, routes: [CROSSINGS.grotte, CROSSINGS.bal], speed: 0.36, fork: 0.42, out: [[-0.16, -0.12, 0], [0.12, 0.75, 0]], wait: 0.4, back: 1.5, voice: 'eau' });
  const pour = p.ramps.cintres;
  p.device((dt, world) => {
    boat.open = false;
    boat.tend(dt, world);
    if (boat.ball || !boat.home || world.dead) return;
    for (const b of world.balls) {
      if (b.held || b.captive || b.locked) continue;
      const near = Math.hypot(b.x - DOCK[0], b.y - DOCK[1]);
      if (near < 0.026 && b.z < 0.03 && !b.track && b.vy > 0.12) return boat.take(b, world);
      if (b.track === pour && b.at > pour.n - 5) return boat.take(b, world);
    }
  });

  p.spinner('tourniquet', 0.5265, 0.79);
  p.sensor('orbite-g', 0.034, 0.86, 0.02, 0.008);
  p.sensor('orbite-d', 0.5265, 0.86, 0.02, 0.008);
  p.on('escalier-entree', 'escalier', 0.06);
  p.on('escalier', 'escalier', 0.86);
  p.on('cintres-entree', 'cintres', 0.03);
  p.on('cintres', 'cintres', 0.3);

  const organ = (p.engine = new Organ());
  p.device((dt) => organ.tend(dt));
  p.places = { orgue: [ORGAN.x + 0.006, ORGAN.y], tuyau: [ORGAN.x, ORGAN.y], barque: DOCK, rideau: [S.x, S.curtain], lustre: [LUSTRE.x, LUSTRE.y] };
  return Object.assign(p, { lustre, boat, curtain, organ });
}
/** Trous visés, rideau levé et rats à terre. */
export const TROUS = ['scene', 'trappe'];
export const opening = (t) => { t.curtain.closed = false; for (const d of t.drops) if (d.bank === 'rat') d.down = true; };
void ARCH;
