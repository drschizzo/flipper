// Carnaval de Venise : le Rialto enjambe le canal et retient les billes ; dessous, une gondole embarque la vôtre et le
// batteur choisit le canal ; des masques se retournent, la marée monte, un prisonnier attend sous les Plombs.
import { Rod, Wall } from '../../physics/shapes.js';
import { ARCH, AXIS, LEFT, RIGHT, X, at } from '../../kit/cabinet.js';
import { well } from '../../kit/hatch.js';
import { Nacelle, Rotor, door, onFloor } from '../../kit/mecas.js';
import { Plan } from '../../kit/plan.js';

/** La lune dans le bassin : dans la descente, elle s'ouvre. */
export const MOON = { x: AXIS, y: 0.415, r: 0.0505 };
export const LION = { x: X(0.192), y: 0.656, r: 0.0215 };
export const QUAY = { x: X(-0.035), y: 0.748, half: 0.0245, front: 0.69, gate: [[X(-0.0595), 0.8145], [X(-0.0105), 0.829]] };
export const CELL = { x: X(-0.195), y: 0.642, back: 0.742 };
export const BUMPERS = [[X(-0.175), 0.905], [X(-0.088), 0.968], [X(-0.158), 1.032]];
export const WHEEL = { x: X(-0.022), y: 1.012, length: 0.026 };
export const BRIDGE = { x: X(-0.02), y: 0.885, half: 0.1, z: 0.12 };
export const FLAP = [[0.0492, 1.0655], [0.0702, 0.995]];
export const TROUS = ['lion'];
export const LOCK = 0.72; // (m) avant la sortie : la grille du Rialto
export const TIDE = { low: 1.24, high: 0.3 }; // jusqu'où l'eau descend sur le plateau

export const RAMPS = {
  rialto: at([[-0.142, 0.628, 0], [-0.145, 0.7, 0.02], [-0.142, 0.775, 0.062], [-0.122, 0.84, 0.1], [-0.08, 0.879, 0.1205], [-0.025, 0.888, 0.127], [0.05, 0.886, 0.1235], [0.12, 0.876, 0.119], [0.185, 0.842, 0.11], [0.23, 0.77, 0.098], [0.248, 0.68, 0.085], [0.247, 0.58, 0.071], [0.228, 0.46, 0.055], [0.195, 0.385, 0.043], [0.171, 0.345, 0.037], [0.168, 0.318, 0.034]]),
  soupirs: at([[0.1285, 0.628, 0], [0.133, 0.7, 0.014], [0.139, 0.79, 0.044], [0.142, 0.87, 0.073], [0.134, 0.94, 0.095], [0.1, 1.012, 0.113], [0.04, 1.064, 0.126], [-0.04, 1.083, 0.132], [-0.115, 1.068, 0.129], [-0.18, 1.015, 0.12], [-0.224, 0.93, 0.108], [-0.247, 0.83, 0.096], [-0.25, 0.71, 0.082], [-0.246, 0.59, 0.069], [-0.227, 0.47, 0.054], [-0.194, 0.388, 0.043], [-0.171, 0.345, 0.037], [-0.168, 0.318, 0.034]]),
};
const quay = [QUAY.x, QUAY.y, 0.002];
/** Les deux canaux, qui se séparent sous le pont : à gauche les verreries, à droite l'Arsenal et son batteur. */
export const CANALS = [
  [quay, ...at([[-0.035, 0.81, 0.002], [-0.036, 0.87, 0.002], [-0.055, 0.915, 0.002], [-0.095, 0.932, 0.002], [-0.128, 0.945, 0.002]])],
  [quay, ...at([[-0.035, 0.81, 0.002], [-0.034, 0.87, 0.002], [-0.005, 0.915, 0.002], [0.07, 0.938, 0.002], [0.16, 0.95, 0.002], [0.21, 0.955, 0.002], [0.2455, 0.925, 0.002]])],
];

export function build() {
  const p = new Plan();
  p.bottom();
  well(p, { ...MOON, depth: 0.03, scale: 0.086, top: 0.61 });
  p.flipper({ pivot: [X(0.257), 0.5], side: -1, name: 'batteur-haut', rest: -40, up: 14, length: 0.056, r0: 0.0105, r1: 0.0065, inertia: 1.8e-4, power: 0.95, hold: 0.6, spring: 0.15 });

  // Orbites ; celle de gauche s'ouvre sur le bassin, dont toute l'eau s'en va par là.
  p.wall([X(-0.222), 0.655], [X(-0.222), 0.768]);
  p.wall([X(0.222), 0.65], [X(0.222), 0.905]);
  p.arc({ center: [ARCH.x, ARCH.y], radius: ARCH.x - X(-0.222), a0: 0.62, a1: 1.45 });
  // Clapet : qui vient du lanceur ou de la droite tombe aux verreries ; qui monte par la gauche passe.
  p.add(new Wall(...FLAP, { z1: 0.034, r: 0.0012, oneWay: [0.5, 0.866], name: 'clapet' }));
  // Le quai : un long mur en pente, percé d'une porte d'eau.
  const [g0, g1] = QUAY.gate;
  p.wall([X(-0.222), 0.768], g0);
  p.wall(g1, [X(0.222), 0.905], { h: 0.024 });
  const vanne = door(p, 'vanne', g0, g1, { h: 0.026, time: 0.3, voice: 'eau' });
  for (const s of [-1, 1]) p.wall([QUAY.x + s * QUAY.half, QUAY.front + 0.004], s < 0 ? g0 : g1);
  // Pile du Rialto.
  p.add(new Rod([X(-0.122), 0.872, 0], [X(-0.122), 0.872, 0.05], { r: 0.0075 }));
  p.add(new Rod([X(0.082), 0.9, 0], [X(0.082), 0.9, 0.05], { r: 0.0075 }));

  // Les quatre masques, en entonnoir de part et d'autre du canal.
  const mask = (i, a, b) => Object.assign(p.target(`masque-${i}`, a, b), { mask: i });
  mask(1, [X(-0.112), 0.662], [X(-0.0885), 0.674]);
  mask(2, [X(-0.0865), 0.675], [X(-0.063), 0.687]);
  mask(3, [X(-0.007), 0.687], [X(0.0165), 0.675]);
  mask(4, [X(0.0185), 0.674], [X(0.042), 0.662]);
  // La cloche, au pied de la tour.
  p.target('cloche', [X(0.055), 0.668], [X(0.0935), 0.668]);
  p.post([X(-0.0605), 0.6935], [X(-0.0095), 0.6935], [X(-0.1165), 0.6555], [X(0.049), 0.6595], [X(0.0995), 0.6525], [X(0.1035), 0.628], [X(0.158), 0.628], [X(-0.1665), 0.628], [X(-0.1165), 0.63], [X(0.222), 0.645], [X(-0.222), 0.648]);
  // Le prisonnier des Plombs.
  p.captive(CELL.x, CELL.y, CELL.back);
  // La bouche du lion.
  p.wall([X(0.1625), 0.634], [X(0.1625), 0.75]);
  p.wall([X(0.1625), 0.684], [X(0.222), 0.684], { kind: 'felt' });
  p.makeHole({ name: 'lion', ...LION, out: [-0.4, -1.15] });
  // Toits des maisons : rien n'y reste.
  p.lid(X(-0.114), 0.664, X(-0.0605), 0.8);
  p.lid(X(-0.0095), 0.664, X(0.104), 0.84);
  p.lid(X(0.1625), 0.686, X(0.222), 0.87);
  p.lid(X(-0.222), 0.66, X(-0.168), 0.77);

  // Verre soufflé : trois cibles sur le flanc gauche, en face du batteur de l'Arsenal.
  for (let i = 0; i < 3; i++) p.target(`verre-${i + 1}`, [LEFT + 0.0165, 0.4475 + i * 0.033], [LEFT + 0.0165, 0.4475 + i * 0.033 + 0.0285]);
  p.shoulder([LEFT, 0.596], [LEFT + 0.025, 0.562], [LEFT, 0.548]);
  p.shoulder([LEFT, 0.444], [LEFT + 0.03, 0.418], [LEFT, 0.375]);
  p.shoulder([RIGHT, 0.44], [RIGHT - 0.026, 0.41], [RIGHT, 0.365]);

  for (const [x, y] of BUMPERS) p.bumper(x, y);
  // La noria : la bille la fait tourner, elle élève l'eau.
  const noria = p.add(new Rotor({ name: 'noria', x: WHEEL.x, y: WHEEL.y, arms: 4, length: WHEEL.length, r: 0.003, free: true, drag: 0.5, voice: 'eau', angle: 0.4 }));

  p.track('rialto', RAMPS.rialto, { half: 0.0245, wireFrom: 0.225, gate: LOCK });
  p.ramps.rialto.gate.closed = false;
  p.track('soupirs', RAMPS.soupirs, { half: 0.0245, wireFrom: 0.2 });
  p.spinner('tourniquet-g', 0.034, 0.72);
  p.spinner('tourniquet-d', 0.5265, 0.79);
  p.sensor('orbite-g', 0.034, 0.86, 0.02, 0.008);
  p.sensor('orbite-d', 0.5265, 0.86, 0.02, 0.008);
  p.on('rialto-entree', 'rialto', 0.04);
  p.on('rialto', 'rialto', 0.24);
  p.on('verrou', 'rialto', 0.35);
  p.on('soupirs-entree', 'soupirs', 0.04);
  p.on('soupirs', 'soupirs', 0.26);

  // La gondole. Elle prend toute bille qui monte le canal ; `out` : un passager attend, et la course compte.
  const boat = new Nacelle({ name: 'gondole', dock: [QUAY.x, QUAY.y], reach: 0.0255, routes: CANALS, speed: 0.17, out: [[-0.35, 0.15, 0], [0, -0.35, 0]], fork: 0.33, back: 1.6, wait: 0.45, voice: 'eau' });
  const engine = {
    kind: 'gondole', at: [QUAY.x, QUAY.y - 0.03], r: 0.03, out: false, rise: 0, boat, wish: 0,
    get ball() { return boat.ball; },
    tend(dt, world) {
      if (boat.ball && !world.balls.includes(boat.ball)) Object.assign(boat, { ball: null, home: true, s: 0 });
      this.rise += Math.sign((this.out ? 1 : 0) - this.rise) * Math.min(Math.abs((this.out ? 1 : 0) - this.rise), dt / 0.4);
      vanne.closed = boat.home || (boat.s > 0.75 && !!boat.ball);
      boat.open = !world.balls.some((b) => onFloor(b) && b.vy < -0.25 && Math.hypot(b.x - QUAY.x, b.y - QUAY.y) < 0.04);
      boat.tend(dt, world);
    },
    step(b, dt, world) { boat.step(b, dt, world); },
    press(world, side) { const r = side > 0 ? 0 : 1; if (!boat.ball || boat.s > boat.fork) return false; boat.choose(r); world.emit('mec', { name: 'rame', voice: 'eau', ball: boat.ball, x: boat.ball.x, y: boat.ball.y, strength: 0.4 }); return true; },
    clear() { this.out = false; }, // la course en cours s'achève
  };
  p.engine = engine;
  p.device((dt, w) => engine.tend(dt, w));

  // L'eau haute : `level` 0..1. Là où elle passe, la bille s'allège, et le courant la ramène vers le quai.
  const tide = { level: 0, wanted: 0, get edge() { return TIDE.low + (TIDE.high - TIDE.low) * this.level; } };
  p.device((dt, w) => {
    tide.level += Math.sign(tide.wanted - tide.level) * Math.min(Math.abs(tide.wanted - tide.level), dt / 2.5);
    if (tide.level < 0.05 || w.dead) return;
    for (const b of w.balls) {
      if (!onFloor(b) || b.y < tide.edge || b.x > 0.553) continue;
      const deep = Math.min(1, (b.y - tide.edge) / 0.12) * tide.level;
      b.vy += 0.42 * deep * dt; // portée : la pente pèse presque moitié moins
      const drag = Math.exp(-0.16 * deep * dt);
      b.vx *= drag; b.vy *= drag;
    }
  });
  p.places = { canal: [QUAY.x, QUAY.y - 0.05], noria: [WHEEL.x, WHEEL.y] };
  return Object.assign(p, { boat, vanne, noria, tide });
}
