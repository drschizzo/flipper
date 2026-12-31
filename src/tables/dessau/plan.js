// Point, ligne, plan : une bille (le point), des rampes tendues d'un trait (les lignes), des formes qui bougent (les plans).
// Au fond, une ligne en équilibre sur la pointe d'un triangle ; dessus roule un grand cercle, et la bille dedans.
import { AXIS, LEFT, RIGHT, X, at } from '../../kit/cabinet.js';
import { Plan } from '../../kit/plan.js';
import { well } from '../../kit/hatch.js';
import { REST, Rotor } from '../../kit/mecas.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), soft = (t) => t * t * (3 - 2 * t);
/** Le grand point noir : dans la descente, il s'ouvre. */
export const DOT = { x: AXIS, y: 0.415, r: 0.0505 };
/** L'arc, pendu à son clou ; derrière lui, le point rouge (un trou). */
export const ARC = { x: X(-0.135), y: 0.888, length: 0.116, open: 0.24, sag: 0.0065, max: 0.42 };
export const POINT = { x: X(-0.135), y: 0.838, r: 0.0205, half: 0.0335, front: 0.803, back: 0.868 };
export const GRID = { x: X(0.052), y: 0.764, r: 0.0205, half: 0.0295, front: 0.711, back: 0.792 };
/** Triangle jaune et carré rouge du côté chaud, pour le batteur gauche ; cercle bleu du côté froid, pour le droit. */
export const FORMS = [[[X(0.1655), 0.7138], [X(0.1915), 0.7]], [[X(0.1945), 0.6984], [X(0.2195), 0.6852]], [[X(-0.2195), 0.705], [X(-0.1965), 0.7178]]];
export const CIRCLES = [[X(-0.074), 0.968], [X(0.03), 1.002], [X(0.127), 1.0]];
export const SQUARE = { x: X(0.163), y: 1.086, half: 0.0185 };
/** L'équilibre : la ligne, son triangle, et la course du cercle. */
export const BEAM = { x: X(0), y: 1.115, z: 0.112, half: 0.155, travel: 0.132, wheel: 0.0375, foot: 0.052 };
/** Les trois notes pendues au-dessus de la ligne : jaune, rouge, bleu. */
export const NOTES = [-0.078, 0.008, 0.088];
export const TROUS = ['grille', 'point'];

export const RAMPS = {
  diagonale: at([[-0.0085, 0.64, 0], [-0.0125, 0.71, 0.0165], [-0.031, 0.79, 0.043], [-0.066, 0.87, 0.068], [-0.112, 0.945, 0.0875], [-0.149, 1.01, 0.1], [-0.158, 1.053, 0.1045], [-0.137, 1.081, 0.1055], [-0.1, 1.073, 0.105], [-0.06, 1.035, 0.1035], [0.06, 0.875, 0.0985], [0.18, 0.715, 0.0905], [0.215, 0.66, 0.084], [0.239, 0.597, 0.076], [0.246, 0.53, 0.0675], [0.231, 0.45, 0.0565], [0.2, 0.39, 0.045], [0.173, 0.345, 0.0365], [0.168, 0.318, 0.034]]),
  droite: at([[0.116, 0.63, 0], [0.121, 0.71, 0.0135], [0.135, 0.79, 0.0345], [0.158, 0.87, 0.0635], [0.182, 0.945, 0.0935], [0.196, 1.003, 0.119], [0.19, 1.044, 0.1375], [0.16, 1.063, 0.1535], [0.125, 1.0405, 0.16], [0.09, 1.02, 0.1605], [-0.0575, 0.9325, 0.153], [-0.205, 0.845, 0.1395], [-0.237, 0.8, 0.1325], [-0.25, 0.73, 0.122], [-0.25, 0.61, 0.102], [-0.246, 0.53, 0.088], [-0.231, 0.45, 0.071], [-0.2, 0.39, 0.053], [-0.173, 0.345, 0.04], [-0.168, 0.318, 0.034]]),
};
/** Le tour du cercle : durée, élan que donne la pente, seuil d'une note. */
export const RIDE = { time: 7, lean: 0.17, pull: 4.4, reach: 0.013 };

/** L'arc : un pendule dans le plan du tableau. Frappé, il balance ; tenu de côté, il laisse voir le point. */
class Pendulum {
  constructor() {
    const n = 6, { x, y, length: L, open, sag } = ARC;
    Object.assign(this, { name: 'arc', x, y, on: true, moving: true, angle: 0, omega: 0, wanted: 0, side: 1, last: -9, rung: 0, swings: 0, material: 'metal', r: 0.0046, box: [x - 0.12, y - L - 0.02, x + 0.12, y] });
    this.points = Array.from({ length: n + 1 }, (_, i) => { const k = (2 * i) / n - 1, a = k * open, l = L + sag * k * k; return [l * Math.sin(a), -l * Math.cos(a)]; });
  }
  step(dt, world) {
    if (this.wanted) { const goal = -ARC.max; this.omega += ((goal - this.angle) * 60 - this.omega * 14) * dt; }
    else this.omega += (-27 * Math.sin(this.angle) - 0.34 * this.omega) * dt;
    this.angle += this.omega * dt;
    if (Math.abs(this.angle) > ARC.max) { this.angle = Math.sign(this.angle) * ARC.max; this.omega *= -0.7; }
    if (this.wanted || !world) return;
    // Chaque battement franc sonne d'un côté, puis de l'autre.
    const s = Math.sign(this.angle);
    if (Math.abs(this.angle) > 0.2 && s !== this.rung) { this.rung = s; this.swings++; world.emit('mec', { name: 'battement', voice: s > 0 ? 'cloche' : 'corde', x: this.x + s * 0.06, y: this.y - 0.1, side: s, strength: 0.45 }); }
    if (Math.abs(this.angle) < 0.02 && Math.abs(this.omega) < 0.3) this.rung = 0;
  }
  query(x, y, z, R, c) {
    const dz = z - clamp(z, 0.002, 0.034), px = x - this.x, py = y - this.y, ca = Math.cos(this.angle), sa = Math.sin(this.angle), lx = px * ca + py * sa, ly = -px * sa + py * ca, P = this.points;
    let best = Infinity, bx = 0, by = 0;
    for (let i = 1; i < P.length; i++) {
      const [ax, ay] = P[i - 1], ux = P[i][0] - ax, uy = P[i][1] - ay, t = clamp(((lx - ax) * ux + (ly - ay) * uy) / (ux * ux + uy * uy), 0, 1), qx = lx - ax - t * ux, qy = ly - ay - t * uy, d = Math.hypot(qx, qy);
      if (d < best) (best = d), (bx = qx), (by = qy);
    }
    const l = Math.hypot(best, dz);
    if (l >= R + this.r || l < 1e-8) return false;
    const nx = bx * ca - by * sa, ny = bx * sa + by * ca;
    c.nx = nx / l; c.ny = ny / l; c.nz = dz / l; c.depth = R + this.r - l;
    c.vx = -this.omega * (py - ny); c.vy = this.omega * (px - nx);
    return true;
  }
  onHit(b, c, hard, world) {
    if (hard < 0.2 || world.time < this.last + 0.12) return;
    this.last = world.time;
    const lx = (b.x - this.x) * Math.cos(this.angle) + (b.y - this.y) * Math.sin(this.angle), way = Math.abs(lx) > 0.004 ? Math.sign(lx) : this.side;
    this.side = -way;
    // Il part du côté qu'on a touché, comme une balançoire qu'on pousse.
    if (!this.wanted) this.omega += -way * Math.min(2.3, 0.9 + hard * 0.75);
    if (hard > 0.35) world.emit('mec', { name: 'arc', voice: 'corde', shape: this, ball: b, strength: hard, x: b.x, y: b.y });
  }
}

export function build() {
  const p = new Plan();
  p.bottom();
  well(p, { ...DOT, depth: 0.03, scale: 0.086, top: 0.61 });

  // Les deux orbites, et le toit en pente qui ramène les billes du haut vers l'arc.
  p.wall([X(-0.2225), 0.7], [X(-0.2225), 0.915]);
  p.wall([X(0.2225), 0.694], [X(0.2225), 0.955]);
  p.wall([X(-0.2225), 0.915], [X(-0.1015), 0.8715], { h: 0.024 });
  p.wall([X(0.2225), 0.955], [X(-0.04), 0.8535], { h: 0.024 });
  p.wall([X(-0.04), 0.8535], [X(-0.0085), 0.79], { h: 0.024 });
  p.wall([X(-0.0085), 0.79], [X(0.0225), 0.782], { h: 0.024 });
  // Rien ne passe sous la diagonale.
  p.wall([X(-0.04), 0.8535], [X(-0.0555), 0.79], { h: 0.024 });
  p.wall([X(-0.0555), 0.79], [X(-0.041), 0.7], { h: 0.024 });

  // Le point rouge, derrière l'arc.
  const P = POINT;
  for (const s of [-1, 1]) p.wall([P.x + s * P.half, P.front], [P.x + s * P.half, P.back + 0.004]);
  p.wall([P.x - P.half, P.back], [P.x + P.half, P.back], { kind: 'felt' });
  p.makeHole({ name: 'point', x: P.x, y: P.y, r: P.r, out: [0.15, -0.9] });
  const arc = p.add(new Pendulum());
  const swing = arc.step.bind(arc);
  arc.asked = 0;
  arc.step = (dt, world) => {
    const inside = world?.balls.some((b) => (!b.held && !b.locked && b.z < 0.04 && Math.abs(b.x - P.x) < P.half && b.y > P.front - 0.02 && b.y < P.back) || (b.held === p.hole.point && !b.locked));
    arc.wanted = arc.asked || inside ? 1 : 0;
    swing(dt, world);
  };

  // La grille : un damier dressé. Trois coups et il pivote : le trou est derrière.
  const G = GRID;
  for (const s of [-1, 1]) p.wall([G.x + s * G.half, 0.704], [G.x + s * G.half, G.back + 0.008]);
  p.wall([G.x - G.half, G.back], [G.x + G.half, G.back], { kind: 'felt' });
  p.makeHole({ name: 'grille', x: G.x, y: G.y, r: G.r, out: [-0.39, -0.82] });
  const grid = p.target('grille', [G.x - G.half + 0.002, G.front], [G.x + G.half - 0.002, G.front]);
  p.targets.pop(); // dessinée par le thème
  Object.assign(grid, { moving: true, wanted: 0, open: 0 });
  const tick = grid.step;
  grid.step = (dt, world) => {
    tick(dt);
    const inside = grid.open > 0.5 && world?.balls.some((b) => (!b.held && b.z < 0.04 && Math.abs(b.x - G.x) < G.half && b.y > G.front - 0.028 && b.y < G.back) || b.held === p.hole.grille);
    const goal = inside ? 1 : grid.wanted;
    grid.open += Math.sign(goal - grid.open) * Math.min(Math.abs(goal - grid.open), dt / 0.5);
    grid.on = grid.open < 0.3;
  };

  // Triangle jaune, carré rouge, cercle bleu : trois cibles, trois notes.
  FORMS.forEach(([a, b], i) => { Object.assign(p.target(`forme-${i + 1}`, a, b), { form: i }); p.targets.pop(); });
  p.wall([X(0.151), 0.7215], [X(0.1645), 0.7143], { h: 0.024 });
  p.wall([X(-0.196), 0.7185], [X(-0.2225), 0.763], { h: 0.024 });
  p.forms = p.shapes.filter((s) => s.form !== undefined);

  p.post([X(-0.0375), 0.6485], [X(0.0205), 0.6485], [X(0.0225), 0.6985], [X(0.0825), 0.697], [X(0.0865), 0.639], [X(0.1455), 0.639], [X(-0.2225), 0.6935], [X(0.2225), 0.687], [P.x - P.half, 0.7975], [P.x + P.half, 0.7975]);
  p.lid(X(-0.2225), 0.872, X(-0.102), 0.91);
  p.lid(X(-0.0085), 0.795, X(0.09), 0.9);
  p.lid(X(-0.2225), 0.715, X(-0.204), 0.75);
  p.lid(X(0.15), 0.725, X(0.2215), 0.945);
  for (const s of [1, -1]) {
    const x = s > 0 ? LEFT : RIGHT;
    p.shoulder([x, 0.585], [x + s * 0.0165, 0.5415], [x, 0.415]);
  }

  // En haut : trois cercles qui frappent, un carré qui tourne ; un trait au sommet de l'arche arrête la bille.
  for (const [x, y] of CIRCLES) p.bumper(x, y);
  const square = p.add(new Rotor({ name: 'carre', x: SQUARE.x, y: SQUARE.y, arms: 4, length: SQUARE.half * Math.SQRT2 - 0.003, r: 0.003, hub: SQUARE.half * 0.98, free: true, drag: 0.5, inertia: 1.9e-5, voice: 'rouage', angle: 0.3 }));
  p.wall([X(0), 1.2095], [X(0), 1.1725]);
  const B = BEAM;
  p.shell([[B.x - B.foot, B.y - 0.014], [B.x, B.y + 0.019], [B.x + B.foot, B.y - 0.014], [B.x - B.foot, B.y - 0.014]], 0, 0.05, 'plastic');

  p.track('diagonale', RAMPS.diagonale, { half: 0.0245, wireFrom: 0.31 });
  p.track('droite', RAMPS.droite, { half: 0.0245, wireFrom: 0.33 });
  p.spinner('tourniquet', 0.034, 0.755);
  p.sensor('orbite-g', 0.034, 0.88, 0.02, 0.008);
  p.sensor('orbite-d', 0.5235, 0.925, 0.028, 0.008);
  for (const n of ['diagonale', 'droite']) { p.on(`${n}-entree`, n, 0.04); p.on(n, n, 0.3); }

  p.engine = wheel(p);
  p.device((dt, w) => p.engine.tend(dt, w));
  // Le chaud et le froid : la table penche davantage, ou s'apaise. −1 froid, +1 chaud.
  p.heat = 0;
  p.device((dt, w) => { if (p.heat && !w.dead) for (const b of w.balls) if (!b.held && !b.captive && !b.track && !b.deep) b.vy -= p.heat * (p.heat > 0 ? 0.28 : 0.3) * dt; });
  p.places = { note: [B.x, B.y], ...Object.fromEntries(['jaune', 'rouge', 'bleu'].map((k, i) => [k, FORMS[i][0].map((v, j) => (v + FORMS[i][1][j]) / 2)])), arc: [ARC.x, ARC.y - ARC.length], point: [P.x, P.y], grille: [G.x, 0.7], battement: [ARC.x, ARC.y - ARC.length], carre: [SQUARE.x, SQUARE.y], concert: [G.x, 0.72] };
  return Object.assign(p, { arc, grid, square });
}

/** Le grand cercle : il prend la bille en haut de la diagonale et roule sur la ligne, que les deux batteurs inclinent. Trois notes à passer dans l'ordre. */
function wheel(p) {
  const B = BEAM, R = RIDE, ramp = p.ramps.diagonale;
  return {
    kind: 'cercle', at: [B.x, B.y], r: B.wheel, out: false, rise: 0, ball: null, u: -B.travel, v: 0, tilt: 0.05, clock: 0, seed: 0, tune: [0, 1, 2], got: 0, hits: [-9, -9, -9], misses: [-9, -9, -9], leaving: 0, sung: -9, left: 0,
    /** Centre du cercle, au-dessus de la ligne penchée. */
    spot() { const c = Math.cos(this.tilt), s = Math.sin(this.tilt), h = B.wheel + 0.003; return [B.x + this.u * c + h * s, B.y, B.z - this.u * s + h * c]; },
    roll(dt, push) {
      this.tilt += (push * R.lean - this.tilt) * Math.min(1, dt * 9);
      this.v += R.pull * this.tilt * dt;
      this.v *= Math.exp(-0.55 * dt);
      this.u += this.v * dt;
      if (Math.abs(this.u) > B.travel) { this.u = Math.sign(this.u) * B.travel; this.v *= -0.18; }
    },
    tend(dt, world) {
      if (this.ball && this.ball.held !== this) this.ball = null;
      this.rise += clamp((this.out ? 1 : 0) - this.rise, -dt / 0.4, dt / 0.4);
      if (this.ball) return;
      // Seul, il revient attendre à gauche.
      this.roll(dt, this.u > -B.travel + 0.002 ? -0.55 : -0.3);
      if (world.dead || this.u > -B.travel + 0.004) return;
      const b = world.balls.find((o) => !o.held && o.track === ramp && o.at > ramp.n * 0.335 && o.at < ramp.n * 0.4);
      if (!b) return;
      b.held = this;
      b.track = null;
      this.seed += 1 + Math.floor(world.time * 997) % 7;
      const r = (k) => { const v = Math.sin((this.seed + k * 1.7) * 91.7) * 4373.13; return v - Math.floor(v); };
      // Trois notes, jamais deux fois la même de suite.
      const first = r(0) < 0.6 ? 0 : 1, second = (first + 1 + (r(1) < 0.4 ? 1 : 0)) % 3, third = (second + 1 + (r(2) < 0.5 ? 1 : 0)) % 3;
      Object.assign(this, { tune: [first, second, third], got: 0, ball: b, clock: 0.55, left: R.time, start: [b.x, b.y, b.z], leaving: 0, v: 0 });
      world.emit('mec', { name: 'cercle', voice: 'gong', ball: b, x: b.x, y: b.y, strength: 0.8 });
    },
    step(b, dt, world) {
      const was = this.u, [l, r] = world.flippers;
      if (this.clock > 0) this.clock -= dt;
      else if (this.leaving) this.roll(dt, this.leaving * 1.5);
      else {
        this.left -= dt;
        const push = (r.pressed ? 1 : 0) - (l.pressed ? 1 : 0);
        this.roll(dt, push || (this.left > R.time - 0.5 ? 0.5 : 0)); // une poussée pour partir
        NOTES.forEach((n, i) => {
          if ((was - n) * (this.u - n) > 0 || was === this.u) return;
          const good = i === this.tune[this.got];
          (good ? this.hits : this.misses)[i] = world.time;
          if (good) this.got++;
          world.emit('mec', { name: good ? 'note' : 'fausse', voice: good ? ['cristal', 'gong', 'corde'][i] : 'verrou', n: i, k: this.got, ball: b, x: B.x + n, y: B.y, strength: good ? 1 : 0.2 });
        });
        if (this.got === 3 || this.left <= 0) { this.leaving = this.u < 0 ? -1 : 1; if (this.got === 3) this.sung = world.time; world.emit('mec', { name: 'cercle-fin', voice: this.got === 3 ? 'cloche' : 'souffle', caught: this.got, ball: b, x: b.x, y: b.y, strength: 0.8 }); }
      }
      const k = soft(clamp(1 - this.clock / 0.55, 0, 1)), c = this.spot(), a = clamp(-this.v * 0.9, -0.7, 0.7), d = B.wheel - 0.0185, q = [c[0] + d * Math.sin(a) * -1, c[1], c[2] - d * Math.cos(a)];
      Object.assign(b, REST, Object.fromEntries(['x', 'y', 'z'].map((n, i) => [n, this.start[i] + (q[i] - this.start[i]) * k])));
      if (!this.leaving || Math.abs(this.u) < B.travel - 0.002 || Math.sign(this.u) !== this.leaving) return;
      this.ball = null;
      // À gauche il rend la bille à la ligne ; à droite il la laisse tomber parmi les cercles.
      if (this.leaving < 0) { const i = Math.round(ramp.n * 0.405), [x, y, z] = ramp.point(i); Object.assign(b, { held: null, x, y, z: z + 0.0137, vx: 0.25, vy: -0.2, vz: 0, track: ramp, at: i }); }
      else Object.assign(b, { held: null, vx: -0.12, vy: -0.42, vz: 0 });
      world.emit('mec', { name: 'cercle-pose', voice: 'verrou', ball: b, side: this.leaving, x: b.x, y: b.y, strength: 0.5 });
      this.leaving = 0;
    },
    press() { return false; }, // on tient les batteurs : voir `step`
    clear() { this.out = false; },
  };
}
/** Arc de côté et grille ouverte : pour ne mesurer que le tracé. */
export const opening = (t) => { t.arc.asked = 1; t.arc.angle = -ARC.max; t.grid.wanted = 1; };

