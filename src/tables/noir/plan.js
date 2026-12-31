// Quai numéro 13 : un coffre dont la bille tourne la molette, une porte à tambour qui choisit pour vous, un métro aérien
// qui prend la bille en gare et la mène où l'on veut, un projecteur qui fouille le quai.
import { Wall } from '../../physics/shapes.js';
import { ARCH, AXIS, LEFT, RIGHT, X, arcThrough, at } from '../../kit/cabinet.js';
import { Plan } from '../../kit/plan.js';
import { well } from '../../kit/hatch.js';
import { Nacelle, REST, Rotor, onFloor } from '../../kit/mecas.js';

/** La plaque d'égout du médaillon : dans la descente, elle s'ouvre. */
export const PLAQUE = { x: AXIS, y: 0.415, r: 0.0515 };
export const SAFE = { x: X(0.0105), y: 0.786, r: 0.0225, half: 0.0325, front: 0.715, back: 0.812, deep: 0.868, wide: 0.0405, h: 0.104 };
export const DRUM = { x: X(-0.1085), y: 0.765, r: 0.0368, arm: 0.0325 };
export const BUREAU = { x: X(0.1665), y: 0.728, r: 0.021, half: 0.0335, front: 0.692, back: 0.757, exit: { z: 0.052, at: [X(0.16), 0.668], v: [-0.62, -1.35, 0] } };
export const BUMPERS = [[X(0.052), 0.972], [X(0.14), 1.0], [X(0.079), 1.07]];
export const STATION = { x: X(-0.196), y: 0.985, z: 0.097 };
export const TOWER = { x: X(0.247), y: 1.262, z: 0.19 };
export const RAMPS = {
  metro: at([[-0.157, 0.628, 0], [-0.1745, 0.71, 0.015], [-0.188, 0.8, 0.05], [-0.196, 0.89, 0.085], [-0.2, 0.95, 0.0985], [-0.197, 0.99, 0.0985], [-0.185, 1.035, 0.0965]]),
  echelle: at([[0.073, 0.628, 0], [0.0815, 0.71, 0.018], [0.089, 0.8, 0.063], [0.085, 0.875, 0.101], [0.056, 0.938, 0.125], [0.0, 0.968, 0.134], [-0.065, 0.955, 0.133], [-0.125, 0.905, 0.129], [-0.182, 0.83, 0.122], [-0.226, 0.745, 0.11], [-0.247, 0.645, 0.093], [-0.244, 0.535, 0.073], [-0.223, 0.445, 0.056], [-0.191, 0.375, 0.044], [-0.1705, 0.338, 0.037], [-0.168, 0.316, 0.034]]),
};
const TRUNK = at([[-0.185, 1.035, 0.0965], [-0.15, 1.09, 0.098], [-0.085, 1.125, 0.1], [-0.01, 1.137, 0.101]]);
export const LINES = [
  [...TRUNK, ...at([[0.08, 1.13, 0.102], [0.16, 1.085, 0.102], [0.219, 1.0, 0.1], [0.246, 0.89, 0.094], [0.251, 0.77, 0.084], [0.246, 0.63, 0.07], [0.229, 0.5, 0.055], [0.199, 0.405, 0.044], [0.174, 0.352, 0.037], [0.168, 0.322, 0.034]])],
  [...TRUNK, ...at([[0.035, 1.105, 0.096], [0.028, 1.06, 0.078], [-0.01, 1.03, 0.055], [-0.05, 1.012, 0.025], [-0.075, 1.0, 0.006]])],
];
export const HOURS = 12; // chiffres de la molette
const TAU = Math.PI * 2;

export function build() {
  const p = new Plan();
  p.bottom();
  well(p, { ...PLAQUE, depth: 0.03, scale: 0.088, top: 0.61 });
  // Ruelles : le toit est ouvert au milieu, une bille lente y tombe parmi les réverbères.
  p.wall([X(-0.222), 0.652], [X(-0.222), 0.92]);
  p.wall([X(0.222), 0.652], [X(0.222), 0.92]);
  p.arc({ center: [ARCH.x, ARCH.y], radius: ARCH.x - X(-0.222), a0: (118 * Math.PI) / 180, a1: Math.PI });
  const east = arcThrough([X(0.222), 0.92], [X(0.165), 1.095], [ARCH.x, ARCH.y + ARCH.x - X(-0.222)]);
  p.arc({ ...east, a1: east.a0 + (east.a1 - east.a0) * 0.56 });

  // Porte à tambour : trois battants dans une cage de verre, une entrée, deux sorties.
  const D = DRUM, rad = (a) => (a * Math.PI) / 180, edge = (a) => [D.x + D.r * Math.cos(rad(a)), D.y + D.r * Math.sin(rad(a))];
  p.arc({ center: [D.x, D.y], radius: D.r, a0: rad(-52), a1: rad(6) }, { h: 0.032 });
  p.arc({ center: [D.x, D.y], radius: D.r, a0: rad(174), a1: rad(232) }, { h: 0.032 });
  p.wall(edge(90), [D.x, D.y + D.r + 0.03]);
  p.post(edge(90));
  p.door = p.add(new Rotor({ name: 'tambour', x: D.x, y: D.y, arms: 3, length: D.arm, r: 0.0018, hub: 0.0045, free: true, drag: 0.55, voice: 'porte', angle: 0.5 }));
  // Une bille lente appuie sur un battant sans le frapper : la porte tourne alors d'elle-même et la met dehors.
  p.device((dt, world) => {
    const w = p.door, b = world.balls.find((o) => onFloor(o) && o.speed < 0.3 && Math.hypot(o.x - D.x, o.y - D.y) < D.r + 0.006);
    if (!b) return void (w.stay = Math.max(0, (w.stay ?? 0) - dt));
    w.stay = (w.stay ?? 0) + dt;
    // Au seuil du haut, la porte lui présente un compartiment vide ; dedans, elle tourne vers la rue, par le plus court.
    // Rien n'avance depuis longtemps : elle repart dans l'autre sens.
    const dx = b.x - D.x, dy = b.y - D.y, back = Math.floor(w.stay / 1.6) % 2, third = (2 * Math.PI) / 3;
    let v = (dx < 0 ? 1 : -1) * (back ? -1 : 1) * (1.3 + Math.min(1.5, w.stay * 0.3));
    if (dy > 0.006 && Math.hypot(dx, dy) > 0.027 && !back) { const e = Math.atan2(dy, dx) + third / 2 - w.angle; v = Math.max(-2.5, Math.min(2.5, (e - third * Math.round(e / third)) * 6)); }
    w.omega += Math.max(-1, Math.min(1, (v - w.omega) * 4)) * 16 * dt;
  });
  p.sensor('tambour', D.x, D.y - D.r - 0.004, 0.022, 0.006);
  p.sensor('hall-g', ...edge(136), 0.014, 0.012);
  p.sensor('hall-d', ...edge(44), 0.014, 0.012);
  p.wall([X(-0.222), 0.925], edge(172), { h: 0.024 });

  // Coffre : un couloir d'acier, la porte devant, l'or au fond.
  const S = SAFE;
  for (const s of [-1, 1]) p.wall([S.x + s * S.half, S.front], [S.x + s * S.half, S.back + 0.012]);
  p.wall([S.x - S.half, S.back], [S.x + S.half, S.back], { kind: 'felt' });
  p.makeHole({ name: 'coffre', x: S.x, y: S.y, r: S.r, out: [-0.36, -0.74] });
  p.shell([[S.x - S.wide, 0.828], [S.x - S.wide, S.deep]], 0, S.h, 'metal');
  const dial = p.target('molette', [S.x - S.half + 0.002, S.front], [S.x + S.half - 0.002, S.front]);
  p.targets.pop(); // dessinée par le thème
  Object.assign(dial, { moving: true, open: 0, wanted: 0, angle: 0, omega: 0 });
  const tick = dial.step, struck = dial.onHit;
  dial.step = (dt, world) => {
    tick(dt);
    const under = !dial.wanted && world?.balls.some((b) => !b.held && b.z < 0.04 && Math.abs(b.x - S.x) < S.half && b.y > S.front - 0.03 && b.y < S.back);
    const goal = under || world?.balls.some((b) => b.held === p.hole.coffre) ? 1 : dial.wanted;
    dial.open += Math.sign(goal - dial.open) * Math.min(Math.abs(goal - dial.open), dt / 0.7);
    dial.on = dial.open < 0.2;
    dial.omega *= Math.exp(-1.7 * dt);
    dial.angle += dial.omega * dt;
  };
  // Frappée à droite de l'axe, la molette tourne à droite ; à gauche, à gauche.
  dial.onHit = (b, c, hard, world) => { if (dial.cool <= 0 && hard >= 0.12) { dial.way = b.x >= S.x ? 1 : -1; dial.omega = dial.way * (5 + 7 * Math.min(1, hard)); } struck(b, c, hard, world); };
  p.dial = dial;
  p.sensor('passe', X(-0.0465), 0.74, 0.024, 0.008);
  // Derrière : tout redescend à gauche, vers le tambour ou le passage.
  p.wall([X(0.222), 0.94], [S.x - S.wide, S.deep], { h: 0.024 });
  p.wall([S.x - S.wide, S.deep], [S.x - S.half, 0.826], { h: 0.03 });

  // Bureau du détective, au bout de l'impasse ; la bille en ressort par le canon du revolver.
  const B = BUREAU;
  for (const s of [-1, 1]) p.wall([B.x + s * B.half, B.front], [B.x + s * B.half, B.back + 0.012]);
  p.wall([B.x - B.half, B.back], [B.x + B.half, B.back], { kind: 'felt' });
  p.wall([X(0.1035), 0.654], [B.x - B.half, B.front]); // ferme le coin contre la rampe
  p.makeHole({ name: 'bureau', x: B.x, y: B.y, r: B.r, out: [0, 0], exit: B.exit });
  p.target('temoin', [X(0.2005), 0.676], [X(0.2205), 0.664]);
  p.lid(X(0.199), 0.675, X(0.222), 0.92);
  p.lid(X(0.055), 0.771, X(0.199), 0.895);
  p.lid(X(-0.222), 0.65, X(-0.2035), 0.86);
  p.post([X(-0.222), 0.645], [X(0.222), 0.645], [S.x - S.half, 0.708], [S.x + S.half, 0.708], [B.x - B.half, 0.683], edge(-52), edge(232), [X(0.0445), 0.63], [X(-0.1285), 0.63]);

  // Quai : trois caisses à droite, la cabine du téléphone à gauche.
  p.bank('caisse', [RIGHT - 0.0165, 0.5555], [RIGHT - 0.0165, 0.4605], 3);
  p.shoulder([RIGHT, 0.622], [RIGHT - 0.025, 0.579], [RIGHT, 0.561]);
  p.shoulder([RIGHT, 0.455], [RIGHT - 0.02, 0.432], [RIGHT, 0.385]);
  p.target('telephone', [LEFT + 0.0165, 0.49], [LEFT + 0.0165, 0.53]);
  p.shoulder([LEFT, 0.582], [LEFT + 0.0165, 0.54], [LEFT, 0.535]);
  p.shoulder([LEFT, 0.486], [LEFT + 0.0165, 0.48], [LEFT, 0.41]);

  for (const [x, y] of BUMPERS) p.bumper(x, y);
  p.track('metro', RAMPS.metro, { half: 0.0245, wireFrom: 1, gate: 0.02, roof: { from: 0.5, h: 0.034 } });
  p.track('echelle', RAMPS.echelle, { half: 0.0245, wireFrom: 0.2 });
  p.spinner('tourniquet', 0.034, 0.79);
  p.sensor('orbite-g', 0.034, 0.86, 0.02, 0.008);
  p.sensor('orbite-d', 0.5265, 0.86, 0.02, 0.008);
  p.on('metro-entree', 'metro', 0.1);
  p.on('metro', 'metro', 0.72);
  p.on('echelle-entree', 'echelle', 0.05);
  p.on('echelle', 'echelle', 0.24);

  // Métro aérien : la rame attend en gare, prend la bille, et un batteur change l'aiguille avant l'embranchement.
  const line = p.ramps.metro, car = (p.train = new Nacelle({ name: 'rame', dock: [STATION.x, STATION.y], open: false, routes: LINES, speed: 0.62, out: [[0, -0.42, -0.05], [-0.12, -0.3, 0]], back: 1.3, wait: 0.55, fork: 0.24 }));
  p.device((dt, world) => {
    car.tend(dt, world);
    if (!car.home || car.ball) return;
    const b = world.balls.find((o) => !o.held && o.track === line && o.at > line.n - 13);
    if (b) car.take(b, world);
  });

  // Projecteur : la tache balaie le quai ; `follow` : elle traque la bille.
  const beam = (p.beam = { x: AXIS, y: 0.7, r: 0.046, on: true, follow: false, at: 0, inside: new Set() });
  p.device((dt, world) => {
    beam.at += dt;
    const t = beam.at, b = beam.follow ? world.balls.find((o) => !o.held && !o.captive && o.x < 0.55 && o.y > 0.35) : null;
    const goal = b ? [b.x, b.y] : [AXIS + 0.19 * Math.sin(t * 0.61), 0.66 + 0.17 * Math.sin(t * 0.43 + 1)], k = 1 - Math.exp(-dt * (b ? 1.1 : 2));
    beam.x += (goal[0] - beam.x) * k; beam.y += (goal[1] - beam.y) * k;
    if (!beam.on || world.dead) return;
    for (const o of world.balls) {
      const near = onFloor(o) && Math.hypot(o.x - beam.x, o.y - beam.y) < beam.r;
      if (near && !beam.inside.has(o)) { beam.inside.add(o); world.emit('faisceau', { name: 'projecteur', ball: o, x: o.x, y: o.y, strength: 0.4 }); }
      else if (!near && beam.inside.has(o) && Math.hypot(o.x - beam.x, o.y - beam.y) > beam.r * 1.5) beam.inside.delete(o);
    }
    for (const o of [...beam.inside]) if (!world.balls.includes(o)) beam.inside.delete(o);
  });

  p.engine = combination(p);
  p.device((dt, world) => p.engine.tend(dt, world));
  p.places = { projecteur: [AXIS, 0.68], combinaison: p.engine.at, filature: [D.x, D.y], 'hall-g': edge(136), 'hall-d': edge(44) };
  return p;
}

/** La combinaison : un aimant plaque la bille contre la porte ; la molette tourne seule, un batteur l'arrête. Trois chiffres. */
function combination(p) {
  const S = SAFE, spin = [1.9, -2.3, 2.7];
  return {
    kind: 'combinaison', at: [S.x, S.front - 0.0165], r: 0.03, out: false, rise: 0, ball: null, angle: 0, goal: [0, 0, 0], got: [], clock: 0, wait: 0, done: 0,
    get digit() { return this.got.length; },
    /** Chiffre sous le repère. */
    get hour() { return (((Math.round((-this.angle / TAU) * HOURS) % HOURS) + HOURS) % HOURS); },
    tend(dt, world) {
      this.rise += (Math.max(-1, Math.min(1, (this.out || this.ball ? 1 : 0) - this.rise)) * dt) / 0.25;
      if (this.ball && this.ball.held !== this) this.ball = null;
      if (this.ball || !this.out || world.dead || p.dial.open > 0.05) return;
      for (const b of world.balls) if (onFloor(b) && Math.hypot(b.x - S.x, b.y - this.at[1]) < 0.026) {
        b.held = this;
        const r = (k) => Math.floor((((world.time * 997 + k * 5.3) % 1) + 1) * HOURS) % HOURS;
        Object.assign(this, { ball: b, from: [b.x, b.y], clock: 0, wait: 0.5, got: [], done: 0, goal: [r(1), r(2), r(3)] });
        return world.emit('combinaison', { name: 'prise', ball: b, x: b.x, y: b.y, strength: 1 });
      }
    },
    /** Écart au chiffre cherché (rad). */
    get off() { const a = this.angle + (this.goal[this.digit] / HOURS) * TAU; return Math.atan2(Math.sin(a), Math.cos(a)); },
    press(world) {
      if (this.done || this.wait > 0 || !this.ball) return;
      const ok = Math.abs(this.off) < 0.46;
      if (ok) this.angle = -(this.goal[this.digit] / HOURS) * TAU;
      this.got.push(ok);
      this.wait = 0.45; this.clock = 0;
      world.emit('combinaison', { name: ok ? 'cran' : 'rate', n: this.got.length, x: S.x, y: S.front, strength: ok ? 1 : 0.5 });
      if (this.got.length === 3) this.done = 0.6;
    },
    step(b, dt, world) {
      const [x, y] = this.at, k = Math.min(1, dt * 20);
      Object.assign(b, REST, { x: b.x + (x - b.x) * k, y: b.y + (y - b.y) * k, z: 0.0135 });
      if (this.done) {
        if ((this.done -= dt) > 0) return;
        const won = this.got.every(Boolean);
        Object.assign(this, { ball: null, out: false, done: 0 });
        Object.assign(b, { held: null, vx: -0.2, vy: -0.5 });
        return world.emit('combinaison', { name: won ? 'ouverte' : 'perdue', good: this.got.filter(Boolean).length, ball: b, x: b.x, y: b.y, strength: 1 });
      }
      if (this.wait > 0) return void (this.wait -= dt);
      this.angle += spin[this.digit] * dt;
      if ((this.clock += dt) > 7) this.press(world);
    },
    clear() {
      if (this.ball?.held === this) Object.assign(this.ball, { held: null, vy: -0.4 });
      Object.assign(this, { out: false, ball: null, done: 0 });
    },
  };
}
export const TROUS = ['bureau', 'coffre'];
/** Coffre ouvert : pour mesurer le tir. */
export const opening = (t) => (t.dial.wanted = 1);
void Wall; void at;
