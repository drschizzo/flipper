// Le Temple du Volcan : un pont-levis de pierre à abattre, un rail qui s'enroule autour du volcan et garde trois billes,
// une tête de serpent qui recrache la bille au signal du joueur.
import { Wall } from '../../physics/shapes.js';
import { ARCH, AXIS, LEFT, RIGHT, X, arcThrough, at } from '../../kit/cabinet.js';
import { Plan } from '../../kit/plan.js';
import { well } from '../../kit/hatch.js';
import { engine } from '../../kit/engines.js';

/** Le soleil du médaillon : dans la descente, il s'ouvre sur Titan. */
export const SUN = { x: AXIS, y: 0.415, r: 0.0525 };
export const TEMPLE = { x: AXIS, y: 0.788, r: 0.0225, half: 0.0325, front: 0.706, back: 0.835 };
export const CONE = { x: X(-0.115), y: 0.985, r: 0.05, h: 0.176, turn: 0.07 };
export const SERPENT = { x: X(0.247), y: 0.582, z: 0.05 };
export const CAPTIVE = { x: X(-0.1935), y: 0.642, back: 0.742 };
export const BUMPERS = [[X(0.068), 0.985], [X(0.15), 0.985], [X(0.109), 1.062]];

/** Spirale : elle arrive par le fond, fait un tour et quart autour du cône et repart le long du flanc gauche. */
const loop = [[90, 0.143], [135, 0.1405], [180, 0.1375], [225, 0.1345], [270, 0.131], [315, 0.1235], [360, 0.114], [405, 0.106], [450, 0.0995], [495, 0.0955]].map(([a, z]) => {
  const q = (a * Math.PI) / 180;
  return [CONE.x + CONE.turn * Math.cos(q), CONE.y + CONE.turn * Math.sin(q), z];
});
export const RAMPS = {
  volcan: [...at([[0.1355, 0.628, 0], [0.137, 0.7, 0.024], [0.136, 0.78, 0.066], [0.128, 0.86, 0.106], [0.1, 0.945, 0.13], [0.045, 1.015, 0.14], [-0.03, 1.052, 0.1435]]), ...loop, ...at([[-0.187, 0.985, 0.0925], [-0.212, 0.93, 0.089], [-0.238, 0.84, 0.084], [-0.249, 0.72, 0.078], [-0.246, 0.59, 0.069], [-0.228, 0.47, 0.058], [-0.195, 0.39, 0.046], [-0.172, 0.345, 0.038], [-0.168, 0.317, 0.034]])],
  liane: at([[-0.1355, 0.628, 0], [-0.141, 0.7, 0.02], [-0.138, 0.775, 0.049], [-0.107, 0.837, 0.066], [-0.05, 0.866, 0.069], [0.005, 0.873, 0.067], [0.06, 0.876, 0.063], [0.125, 0.868, 0.058], [0.178, 0.848, 0.055], [0.216, 0.802, 0.052], [0.238, 0.735, 0.05], [0.247, 0.65, 0.048], [0.241, 0.53, 0.045], [0.217, 0.43, 0.041], [0.187, 0.37, 0.037], [0.17, 0.338, 0.035], [0.168, 0.317, 0.034]]),
};
export const GATE = 0.79; // (m) avant la sortie : le verrou de la spirale

export function build() {
  const p = new Plan();
  p.bottom();
  well(p, { ...SUN, depth: 0.03, scale: 0.09, top: 0.61 });
  // Orbites.
  p.wall([X(-0.222), 0.65], [X(-0.222), 0.92]);
  p.wall([X(0.222), 0.65], [X(0.222), 0.92]);
  p.arc({ center: [ARCH.x, ARCH.y], radius: ARCH.x - X(-0.222), a0: Math.PI / 2, a1: Math.PI });
  p.arc(arcThrough([X(0.222), 0.92], [X(0.165), 1.095], [ARCH.x, ARCH.y + ARCH.x - X(-0.222)]));
  // Temple : couloir de pierre, idole au fond, pont-levis devant.
  const T = TEMPLE;
  for (const s of [-1, 1]) p.wall([T.x + s * T.half, T.front], [T.x + s * T.half, T.back]);
  p.wall([T.x - T.half, 0.812], [T.x + T.half, 0.812], { kind: 'felt' });
  p.makeHole({ name: 'temple', x: T.x, y: T.y, r: T.r, out: [-0.37, -0.76] });
  const door = p.target('porte', [T.x - T.half + 0.002, T.front], [T.x + T.half - 0.002, T.front]);
  p.targets.pop(); // dessiné par le thème : il bascule
  Object.assign(door, { moving: true, open: 0, wanted: 0 });
  const timers = door.step;
  door.step = (dt, world) => {
    timers(dt);
    // Le pont ne se relève pas sous une bille.
    const covered = !door.wanted && world?.balls.some((b) => !b.held && b.z < 0.04 && Math.abs(b.x - T.x) < T.half && b.y > T.front - 0.055 && b.y < 0.812);
    const goal = covered ? 1 : door.wanted;
    door.open += Math.sign(goal - door.open) * Math.min(Math.abs(goal - door.open), dt / 0.55);
    door.on = door.open < 0.25;
  };
  // Lune et soleil, à gauche du temple ; jaguar, à droite de la rampe.
  p.target('lune', [X(-0.099), 0.664], [X(-0.077), 0.676]);
  p.target('soleil', [X(-0.068), 0.681], [X(-0.046), 0.693]);
  p.target('jaguar', [X(0.177), 0.648], [X(0.208), 0.648]);
  p.post([X(-0.034), 0.7], [X(0.034), 0.7], [X(-0.106), 0.628], [X(-0.165), 0.628], [X(0.106), 0.628], [X(0.165), 0.628], [X(0.222), 0.645], [X(-0.222), 0.645], [X(-0.0725), 0.6805]);
  p.captive(CAPTIVE.x, CAPTIVE.y, CAPTIVE.back);
  // Masques : trois cibles tombantes sur le flanc gauche, en face du serpent.
  p.bank('masque', [0.0265, 0.4475], [0.0265, 0.5425], 3);
  p.shoulder([LEFT, 0.6], [LEFT + 0.0165, 0.556], [LEFT, 0.55]);
  p.shoulder([LEFT, 0.44], [LEFT + 0.0165, 0.434], [LEFT, 0.385]);
  p.shoulder([RIGHT, 0.622], [RIGHT - 0.026, 0.578], [RIGHT, 0.545]);
  p.shoulder([RIGHT, 0.439], [RIGHT - 0.02, 0.418], [RIGHT, 0.38]);

  // Volcan, bouées, et guides : tout ce qui passe derrière revient par le couloir de droite du temple.
  p.add(new Wall([CONE.x, CONE.y], [CONE.x, CONE.y], { z0: 0, z1: 0.085, r: CONE.r, material: 'wood', name: 'cone' }));
  for (const [x, y] of BUMPERS) p.bumper(x, y);
  p.wall([X(-0.222), 0.9], [X(0.037), 0.835], { h: 0.024 });
  p.path([[X(0.222), 0.9], [X(0.1125), 0.79], [X(0.1095), 0.712]], { h: 0.024 });
  p.lid(X(-0.222), 0.65, X(-0.165), 0.86);
  p.lid(X(0.164), 0.656, X(0.222), 0.87);
  p.cover([[X(0.171), 0.664], [X(0.223), 0.664], [X(0.223), 0.87], [X(0.178), 0.83]], [[X(0.214), 0.71], [X(0.214), 0.855], [X(0.184), 0.77]]);
  p.cover([[X(-0.223), 0.7], [X(-0.172), 0.69], [X(-0.18), 0.85], [X(-0.223), 0.87]], [[X(-0.214), 0.752], [X(-0.214), 0.86], [X(-0.186), 0.8]]);

  // Serpent : la bille avalée par l'idole monte dans sa gueule ; les règles la font partir.
  p.makeHole({ name: 'serpent', hidden: true, x: SERPENT.x, y: SERPENT.y, open: false, exit: { z: SERPENT.z, at: [SERPENT.x, SERPENT.y], v: [-2.6, 0, 0] } });

  p.track('liane', RAMPS.liane, { half: 0.0245, wireFrom: 0.2 });
  p.track('volcan', RAMPS.volcan, { half: 0.0245, wireFrom: 0.22, gate: GATE });
  p.ramps.volcan.gate.closed = false;
  p.spinner('tourniquet', 0.5265, 0.79);
  p.sensor('orbite-g', 0.034, 0.86, 0.02, 0.008);
  p.sensor('orbite-d', 0.5265, 0.86, 0.02, 0.008);
  p.sensor('passe', X(0.073), 0.72, 0.028, 0.008);
  p.on('liane-entree', 'liane', 0.05);
  p.on('liane', 'liane', 0.2);
  p.on('volcan-entree', 'volcan', 0.04);
  p.on('volcan', 'volcan', 0.27);
  p.on('verrou', 'volcan', 0.52);
  engine(p, 'totem');
  return Object.assign(p, { door });
}
/** Pont baissé : pour mesurer le tir au temple. */
export const opening = (t) => (t.door.wanted = 1);
