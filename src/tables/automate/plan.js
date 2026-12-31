// Le Grand Automate : un étage à deux batteurs, un balancier devant le cœur, un engrenage à fleur de plateau.
import { Mover } from '../../physics/shapes.js';
import { pendulum } from '../../physics/devices.js';
import { ARCH, AXIS, LEFT, RIGHT, X, arcThrough, at } from '../../kit/cabinet.js';
import { Plan } from '../../kit/plan.js';
import { well } from '../../kit/hatch.js';
import { engine } from '../../kit/engines.js';

export const HEART = { x: AXIS, y: 0.79, r: 0.021 };
export const PENDULUM = { x: AXIS, y: 0.727, swing: 0.034, period: 1.7, r: 0.0125, top: 0.178 };
export const DECK = { x0: X(-0.214), x1: X(-0.04), y0: 0.8, y1: 1.042, z: 0.088 };
export const GEAR = { x: X(0.118), y: 0.925, r: 0.04 };
export const CLOCK = { x: AXIS, y: 0.415, r: 0.056 };
export const CAPTIVE = { x: X(0.1935), y: 0.642, back: 0.742 };
export const BUMPERS = [[X(0.07), 0.995], [X(0.17), 0.985], [X(0.121), 1.058]];
export const RAMPS = {
  escalier: at([[-0.1355, 0.628, 0], [-0.15, 0.7, 0.014], [-0.181, 0.78, 0.05], [-0.2, 0.86, 0.083], [-0.205, 0.93, 0.097], [-0.19, 0.977, 0.101], [-0.158, 0.984, 0.094]]),
  chaine: at([[0.1355, 0.628, 0], [0.139, 0.71, 0.015], [0.141, 0.8, 0.052], [0.131, 0.885, 0.095], [0.1, 0.96, 0.126], [0.05, 1.02, 0.143], [-0.04, 1.075, 0.146], [-0.12, 1.08, 0.143], [-0.19, 1.02, 0.138], [-0.233, 0.925, 0.13], [-0.249, 0.8, 0.113], [-0.247, 0.62, 0.086], [-0.226, 0.46, 0.062], [-0.193, 0.385, 0.048], [-0.171, 0.345, 0.039], [-0.168, 0.318, 0.035]]),
};

export function build() {
  const p = new Plan();
  p.bottom();
  p.flipper({ pivot: [X(0.257), 0.5], side: -1, name: 'batteur-haut', rest: -40, up: 14, length: 0.056, r0: 0.0105, r1: 0.0065, inertia: 1.8e-4, power: 0.95, hold: 0.6, spring: 0.15 });
  // Orbites.
  p.wall([X(-0.222), 0.65], [X(-0.222), 0.92]);
  p.wall([X(0.222), 0.65], [X(0.222), 0.92]);
  const inner = ARCH.x - X(-0.222);
  p.arc({ center: [ARCH.x, ARCH.y], radius: inner, a0: Math.acos((X(0.031) - ARCH.x) / inner), a1: Math.PI });
  p.arc(arcThrough([X(0.222), 0.92], [X(0.208), 1.02], [X(0.165), 1.095]));
  p.post([X(-0.222), 0.645], [X(0.222), 0.645], [X(-0.1655), 0.626], [X(-0.1055), 0.626], [X(0.1055), 0.626], [X(0.1655), 0.626], [X(-0.048), 0.692], [X(0.048), 0.692]);
  p.captive(CAPTIVE.x, CAPTIVE.y, CAPTIVE.back);
  p.target('cible-g', [X(-0.213), 0.645], [X(-0.169), 0.632]);
  p.cover([[X(0.172), 0.69], [X(0.223), 0.7], [X(0.223), 0.87], [X(0.172), 0.82]], [[X(0.214), 0.752], [X(0.214), 0.86], [X(0.18), 0.8]]);
  p.lid(X(-0.221), 0.643, X(-0.17), 0.7);
  p.lid(X(0.17), 0.69, X(0.223), 0.87);
  // Sous l'étage : une niche garnie d'une rangée de goupilles. La bille tombée de l'étage y atterrit.
  p.wall([X(-0.114), 0.65], [X(-0.144), 0.808]);
  p.wall([X(-0.144), 0.808], [X(-0.048), 0.808], { kind: 'felt' });
  p.bank('goupille', [X(-0.137), 0.797], [X(-0.053), 0.797], 3);
  // Couloir du cœur, que balaie le balancier.
  p.wall([X(-0.048), 0.698], [X(-0.048), 0.832]);
  p.wall([X(0.048), 0.698], [X(0.048), 0.832]);
  p.wall([X(-0.048), 0.832], [X(0.048), 0.832], { kind: 'felt' });
  const bob = p.add(new Mover({ x: PENDULUM.x, y: PENDULUM.y, r: PENDULUM.r, z1: 0.036, reach: [PENDULUM.swing, 0.004], material: 'metal', name: 'balancier', cool: 0 }));
  pendulum(bob, PENDULUM);
  const swing = bob.step;
  bob.step = (dt) => { bob.cool -= dt; swing(dt); };
  bob.onHit = (b, c, hard, world) => {
    if (bob.cool > 0 || hard < 0.3) return;
    bob.cool = 0.4;
    world.emit('tic', { name: 'balancier', shape: bob, strength: hard, x: b.x, y: b.y });
  };
  // Bassin des bouées et engrenage.
  p.wall([X(0.048), 0.832], [X(0.031), 1.163]);
  p.wall([X(0.222), 0.868], [X(0.111), 0.758]);
  for (const [x, y] of BUMPERS) p.bumper(x, y);
  const gear = { ...GEAR, omega: 0, wanted: 0, angle: 0 };
  p.discs.push(gear);
  p.device((dt) => {
    gear.omega += (gear.wanted - gear.omega) * Math.min(1, dt * 2);
    gear.angle += gear.omega * dt;
  });
  p.shoulder([LEFT, 0.607], [0.034, 0.566], [LEFT, 0.556]);
  p.shoulder([RIGHT, 0.425], [RIGHT - 0.012, 0.395], [RIGHT, 0.365]);
  well(p, { ...CLOCK, depth: 0.03, scale: 0.095, top: 0.61 }); // dans la descente, le cadran s'ouvre
  p.bank('rouage', [0.0265, 0.4475], [0.0265, 0.5425], 4);

  // L'étage.
  const D = DECK, Z = { z: D.z, h: 0.028 };
  p.decks.push(D);
  p.wall([X(-0.167), 0.846], [X(-0.17), 0.95], Z);
  p.wall([D.x1, 0.803], [D.x1, 1.036], { ...Z, h: 0.038 });
  p.wall([X(-0.2), 1.036], [D.x1, 1.036], { ...Z, h: 0.046, kind: 'felt' });
  for (const side of [1, -1]) p.flipper({ pivot: [X(side > 0 ? -0.155 : -0.05), 0.838], side, name: side > 0 ? 'etage-g' : 'etage-d', rest: -28, up: 26, length: 0.0355, r0: 0.0085, r1: 0.0055, height: 0.02, z: D.z, inertia: 0.7e-4, power: 0.3, hold: 0.22, spring: 0.05 });
  [-0.127, -0.0935, -0.06].forEach((u, i) => p.target(`cloche-${i + 1}`, [X(u - 0.0125), 1.027], [X(u + 0.0125), 1.027], { z: D.z }));

  p.track('escalier', RAMPS.escalier, { half: 0.0245, wireFrom: 1 });
  p.track('chaine', RAMPS.chaine, { half: 0.0245, wireFrom: 0.27 });
  p.makeHole({ name: 'coeur', ...HEART, out: [-0.55, -1.12], clear: () => bob.gain < 0.5 || (Math.sin(bob.phase) > 0.6 && Math.cos(bob.phase) > 0) });
  p.spinner('tourniquet', 0.034, 0.79);
  p.sensor('orbite-g', 0.034, 0.86, 0.02, 0.008);
  p.sensor('orbite-d', 0.5265, 0.86, 0.02, 0.008);
  p.sensor('passe', X(0.08), 0.735, 0.028, 0.008);
  p.on('escalier-entree', 'escalier', 0.06);
  p.on('escalier', 'escalier', 0.9);
  p.on('chaine-entree', 'chaine', 0.05);
  p.on('chaine', 'chaine', 0.28);
  engine(p, 'aiguille');
  return Object.assign(p, { bob, gear });
}
export const opening = (t) => (t.bob.gain = 0);
