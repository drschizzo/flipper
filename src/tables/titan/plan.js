// Cap sur Titan : un puits de gravité où la bille tourne avant de tomber, une fusée qui l'emporte à la verticale,
// un champ d'astéroïdes derrière cinq cibles.
import { Bowl } from '../../physics/shapes.js';
import { ARCH, AXIS, LEFT, RIGHT, X, arcThrough, at } from '../../kit/cabinet.js';
import { Plan } from '../../kit/plan.js';
import { well } from '../../kit/hatch.js';
import { engine } from '../../kit/engines.js';

/** La planète du médaillon : dans la descente, elle s'ouvre… sur le Comptoir. */
export const ORB = { x: AXIS, y: 0.415, r: 0.0505 };
export const PAD = { x: X(-0.052), y: 0.752, r: 0.0205 };
export const WELL = { x: X(0.105), y: 0.95, z: 0.09, r0: 0.0185, r1: 0.061, depth: 0.05, rim: 0.034, notch: { angle: -0.78, half: 0.62, rim: 0.013 } };
export const CAPTIVE = { x: X(0.1935), y: 0.642, back: 0.742 };
export const BUMPERS = [[X(-0.155), 0.792], [X(-0.19), 0.88], [X(-0.118), 0.88]];
export const LAUNCH = { z: 0.163, at: [X(-0.056), 0.787] };
export const RAMPS = {
  saturne: at([[0.035, 0.628, 0], [0.033, 0.71, 0.018], [0.024, 0.8, 0.061], [0.002, 0.885, 0.1], [-0.035, 0.96, 0.124], [-0.066, 1.035, 0.133], [-0.045, 1.1, 0.136], [0.03, 1.128, 0.136], [0.12, 1.103, 0.132], [0.198, 1.02, 0.124], [0.238, 0.9, 0.108], [0.249, 0.77, 0.088], [0.245, 0.62, 0.069], [0.226, 0.48, 0.054], [0.193, 0.39, 0.043], [0.171, 0.345, 0.037], [0.168, 0.318, 0.034]]),
  trou: at([[0.1255, 0.628, 0], [0.134, 0.71, 0.016], [0.146, 0.8, 0.057], [0.151, 0.86, 0.092], [0.1515, 0.9, 0.1025]]),
  retour: at([[-0.052, 0.788, 0.146], [-0.1, 0.804, 0.142], [-0.168, 0.797, 0.133], [-0.225, 0.735, 0.118], [-0.248, 0.62, 0.097], [-0.241, 0.5, 0.075], [-0.215, 0.42, 0.057], [-0.186, 0.37, 0.046], [-0.17, 0.338, 0.038], [-0.168, 0.316, 0.034]]),
};

export function build() {
  const p = new Plan();
  p.bottom();
  well(p, { ...ORB, depth: 0.03, scale: 0.086, top: 0.61 });
  p.flipper({ pivot: [X(-0.257), 0.5], side: 1, name: 'batteur-haut', rest: -40, up: 14, length: 0.056, r0: 0.0105, r1: 0.0065, inertia: 1.8e-4, power: 0.95, hold: 0.6, spring: 0.15 });
  // Orbites : le tour complet, dans les deux sens.
  p.wall([X(-0.222), 0.655], [X(-0.222), 0.92]);
  p.wall([X(0.222), 0.65], [X(0.222), 0.92]);
  p.arc({ center: [ARCH.x, ARCH.y], radius: ARCH.x - X(-0.222), a0: Math.PI / 2, a1: Math.PI });
  p.arc(arcThrough([X(0.222), 0.92], [X(0.165), 1.095], [ARCH.x, ARCH.y + ARCH.x - X(-0.222)]));
  // Champ d'astéroïdes : une poche fermée par les cinq cibles T-I-T-A-N.
  p.wall([X(-0.222), 0.95], [X(-0.085), 0.915], { kind: 'felt' }); // en pente : rien ne s'y pose
  p.wall([X(-0.085), 0.712], [X(-0.085), 0.915]);
  for (const [x, y] of BUMPERS) p.bumper(x, y);
  p.bank('titan', [X(-0.215), 0.664], [X(-0.092), 0.702], 5);
  // Pas de tir.
  p.wall([X(-0.02), 0.7], [X(-0.02), 0.812]);
  p.wall([X(-0.085), 0.781], [X(-0.02), 0.781], { kind: 'felt' });
  p.makeHole({ name: 'fusee', ...PAD, out: [0, 0], exit: { z: LAUNCH.z, at: LAUNCH.at, v: [-0.42, 0.13, 0] } });
  // Entre les rampes : une cible et un couloir.
  p.target('signal', [X(-0.0145), 0.652], [X(0.0025), 0.65]);
  // Couloir des comètes, entre les rampes ; deux guides y ramènent toute bille tombée derrière elles.
  p.wall([X(-0.02), 0.812], [X(-0.02), 0.84]);
  p.wall([X(-0.02), 0.84], [X(0.061), 0.757], { h: 0.024 });
  p.path([[X(0.222), 0.9], [X(0.112), 0.79], [X(0.106), 0.735]], { h: 0.024 });
  p.wall([X(-0.085), 0.89], [X(-0.02), 0.84], { h: 0.024 });
  p.wall([X(-0.02), 0.7], [X(-0.0165), 0.658]); // ferme le dos de la cible
  p.lid(X(-0.02), 0.656, X(0.009), 0.79);
  p.cover([[X(-0.0205), 0.664], [X(0.0075), 0.664], [X(0.0075), 0.735], [X(-0.0205), 0.768]], [[X(-0.012), 0.676], [X(-0.012), 0.745]]);
  p.sensor('passe', X(0.081), 0.72, 0.024, 0.008);
  p.post([X(-0.222), 0.648], [X(0.222), 0.645], [X(-0.0855), 0.704], [X(-0.02), 0.69], [X(0.0055), 0.628], [X(0.155), 0.628]);
  p.captive(CAPTIVE.x, CAPTIVE.y, CAPTIVE.back);
  p.cover([[X(0.172), 0.69], [X(0.223), 0.7], [X(0.223), 0.87], [X(0.18), 0.85]], [[X(0.214), 0.752], [X(0.214), 0.86], [X(0.186), 0.8]]);
  // Radio : trois cibles à ressort sur le flanc droit.
  for (let i = 0; i < 3; i++) p.target(`radio-${i + 1}`, [RIGHT - 0.0165, 0.4475 + i * 0.033 + 0.0285], [RIGHT - 0.0165, 0.4475 + i * 0.033]);
  p.shoulder([RIGHT, 0.607], [RIGHT - 0.024, 0.566], [RIGHT, 0.556]);
  p.shoulder([RIGHT, 0.439], [RIGHT - 0.02, 0.418], [RIGHT, 0.38]);
  p.shoulder([LEFT, 0.425], [LEFT + 0.012, 0.395], [LEFT, 0.365]);

  // Trou noir : l'entonnoir, et sous lui le puits qui rejoint le pas de tir par un conduit.
  p.add(new Bowl({ ...WELL, name: 'entonnoir' }));
  p.makeHole({ name: 'puits', x: WELL.x, y: WELL.y, r: 0.0215, out: [0, -0.6] });
  p.track('saturne', RAMPS.saturne, { half: 0.0245, wireFrom: 0.24 });
  p.track('trou', RAMPS.trou, { half: 0.0245, wireFrom: 1, roof: { from: 0.45, h: 0.033 } });
  p.lid(X(0.165), 0.65, X(0.223), 0.87);
  p.track('retour', RAMPS.retour, { wireFrom: 0 });
  p.spinner('tourniquet-g', 0.034, 0.79);
  p.spinner('tourniquet-d', 0.5265, 0.79);
  p.sensor('orbite-g', 0.034, 0.86, 0.02, 0.008);
  p.sensor('orbite-d', 0.5265, 0.86, 0.02, 0.008);
  p.on('saturne-entree', 'saturne', 0.04);
  p.on('saturne', 'saturne', 0.25);
  p.on('trou-entree', 'trou', 0.1);
  p.on('trou', 'trou', 0.85);
  engine(p, 'amarrage');
  return p;
}
