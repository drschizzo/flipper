// Minuit à la foire : grande roue qui emporte les billes, tour en spirale, grand huit, stand de tir, mailloche.
import { Wheel, gallery } from '../../physics/devices.js';
import { ARCH, AXIS, LANE, RIGHT, X, arcThrough, at } from '../../kit/cabinet.js';
import { Plan } from '../../kit/plan.js';
import { well } from '../../kit/hatch.js';
import { engine } from '../../kit/engines.js';

export const WHEEL = { x: X(-0.068), y: 0.802, z: 0.152, radius: 0.09 };
/** Le trou de la roue, en avant de ses nacelles : visible, et ouvert aux tirs des deux batteurs. */
export const BOARD = { x: X(-0.068), y: 0.762, r: 0.0205 };
export const ZORA = { x: X(-0.011), y: 0.672, r: 0.0195 };
export const TOWER = { x: X(0.135), y: 0.955, r: 0.042, turns: 1.75, top: 0.132, pitch: 0.047 };
export const CAPTIVE = { x: X(0.1935), y: 0.642, back: 0.742 };
export const DUCKS = { x0: X(0.029), x1: X(0.093), y: 0.713 };
export const FLOOR_DISC = { x: AXIS, y: 0.43, r: 0.056 };
/** Dans la descente, le plateau tournant s'ouvre sur la table du dessous. */
export const WINDOW = { ...FLOOR_DISC, depth: 0.03, scale: 0.095, top: 0.61 };
export const BUMPERS = [[X(-0.075), 0.957], [X(-0.166), 0.957], [X(-0.117), 1.042]];

// Spirale : la bille arrive par la droite de la tour et en descend dans le sens inverse des aiguilles.
const spiral = () => {
  const { x, y, r, turns, top, pitch } = TOWER, out = [], n = 26;
  for (let i = 0; i <= n; i++) {
    const t = (turns * i) / n, a = t * 2 * Math.PI;
    out.push([x + r * Math.cos(a), y + r * Math.sin(a), top - pitch * t]);
  }
  return out;
};
export const RAMPS = {
  russes: at([[-0.185, 0.628, 0], [-0.186, 0.71, 0.013], [-0.184, 0.8, 0.044], [-0.165, 0.895, 0.082], [-0.113, 0.965, 0.104], [-0.045, 0.99, 0.11], [0.0, 1.022, 0.11], [0.003, 1.068, 0.108], [-0.035, 1.1, 0.104], [-0.1, 1.092, 0.095], [-0.165, 1.047, 0.1], [-0.222, 0.965, 0.082], [-0.246, 0.86, 0.088], [-0.249, 0.74, 0.066], [-0.245, 0.6, 0.066], [-0.226, 0.47, 0.05], [-0.193, 0.385, 0.043], [-0.171, 0.345, 0.037], [-0.168, 0.318, 0.034]]),
  tour: [...at([[0.1355, 0.628, 0], [0.142, 0.71, 0.017], [0.157, 0.8, 0.062], [0.172, 0.885, 0.112]]), ...spiral(), ...at([[0.185, 0.905, 0.045], [0.226, 0.872, 0.046], [0.246, 0.79, 0.05], [0.248, 0.62, 0.05], [0.239, 0.47, 0.045], [0.221, 0.375, 0.038], [0.2125, 0.322, 0.034]])],
  descente: at([[-0.068, 0.818, 0.217], [-0.058, 0.856, 0.211], [-0.02, 0.884, 0.201], [0.06, 0.878, 0.187], [0.14, 0.842, 0.167], [0.192, 0.77, 0.144], [0.202, 0.66, 0.12], [0.2, 0.54, 0.096], [0.189, 0.43, 0.068], [0.173, 0.355, 0.046], [0.168, 0.318, 0.035]]),
};

export function build() {
  const p = new Plan();
  p.bottom();
  p.flipper({ pivot: [X(-0.257), 0.5], side: 1, name: 'batteur-haut', rest: -40, up: 14, length: 0.056, r0: 0.0105, r1: 0.0065, inertia: 1.8e-4, power: 0.95, hold: 0.6, spring: 0.15 });

  // Orbites : la droite fait tout le tour, la gauche s'ouvre sur les manèges.
  p.wall([X(-0.222), 0.65], [X(-0.222), 0.92]);
  p.wall([X(0.222), 0.65], [X(0.222), 0.92]);
  const inner = ARCH.x - X(-0.222);
  p.arc({ center: [ARCH.x, ARCH.y], radius: inner, a0: Math.PI - 0.72, a1: Math.PI });
  p.arc(arcThrough([X(0.222), 0.92], [X(0.165), 1.095], [X(0.022), 1.163]));
  // Bassin des manèges : tout y redescend vers la passe.
  p.wall([X(-0.222), 0.868], [X(-0.153), 0.785]);
  p.wall([X(-0.153), 0.785], [X(-0.153), 0.655]);
  p.wall([X(-0.097), 0.66], [X(-0.097), 0.836]);
  p.wall([X(-0.097), 0.836], [X(0.022), 0.9]);
  p.wall([X(0.022), 0.9], [X(0.022), 1.163]);
  // Couloir de la grande roue, garni au fond.
  p.wall([X(-0.039), 0.7], [X(-0.039), 0.826]);
  p.wall([X(-0.097), 0.79], [X(-0.039), 0.79], { kind: 'felt' });
  // Roulotte de Madame Zora, puis comptoir du tir.
  p.wall([X(-0.039), 0.7], [X(0.016), 0.7], { kind: 'felt' });
  p.wall([X(0.016), 0.665], [X(0.016), 0.745]);
  p.wall([X(0.016), 0.742], [X(0.107), 0.742], { kind: 'felt' });
  p.post([X(-0.222), 0.645], [X(0.222), 0.645], [X(-0.214), 0.626], [X(-0.155), 0.63], [X(-0.097), 0.655], [X(-0.039), 0.692], [X(0.016), 0.66], [X(0.106), 0.626], [X(0.1655), 0.626]);
  p.captive(CAPTIVE.x, CAPTIVE.y, CAPTIVE.back);
  p.lid(X(-0.0385), 0.702, X(0.0155), 0.774, 0.08);
  p.shell([[X(-0.039), 0.774], [X(-0.039), 0.7], [X(0.016), 0.7], [X(0.016), 0.774]], 0.03, 0.08);
  p.lid(X(0.172), 0.69, X(0.223), 0.87);
  p.shoulder([RIGHT, 0.607], [RIGHT - 0.024, 0.566], [RIGHT, 0.556]); // protège les pommes d'amour
  p.shoulder([RIGHT, 0.439], [RIGHT - 0.02, 0.418], [RIGHT, 0.38]);
  p.shoulder([0.01, 0.425], [0.022, 0.395], [0.01, 0.365]);
  p.cover([[X(0.172), 0.69], [X(0.223), 0.7], [X(0.223), 0.87], [X(0.172), 0.85]], [[X(0.214), 0.752], [X(0.214), 0.86], [X(0.18), 0.8]]);
  for (const [x, y] of BUMPERS) p.bumper(x, y);
  p.bank('pomme', [RIGHT - 0.0165, 0.5425], [RIGHT - 0.0165, 0.4475], 3);

  // Canards mécaniques.
  const ducks = gallery({ name: 'canard', ...DUCKS });
  const booth = { pace: 1 };
  for (const d of ducks) (d.owner = booth), p.add(d);

  // Grande roue : elle tourne toujours ; le trou est juste sous ses nacelles.
  p.makeHole({ name: 'roue', ...BOARD, out: [0.04, -1.25] });
  p.makeHole({ name: 'zora', ...ZORA, out: [0.19, -1.39] });
  const wheel = new Wheel({ name: 'grande-roue', ...WHEEL, cabins: 8, speed: 0.95, drop: Math.PI, out: [0.03, 0.45, 0] });
  p.device((dt) => wheel.turn(dt));

  // Plateau tournant, à fleur du bois.
  const disc = { ...FLOOR_DISC, omega: 0, wanted: 0, angle: 0 };
  p.discs.push(disc);
  p.device((dt) => {
    disc.omega += (disc.wanted - disc.omega) * Math.min(1, dt * 1.5);
    if (Math.abs(disc.omega) < 0.02 && !disc.wanted) disc.omega = 0;
    disc.angle += disc.omega * dt;
  });

  well(p, WINDOW);

  p.track('russes', RAMPS.russes, { half: 0.0245, wireFrom: 0.24 });
  p.track('tour', RAMPS.tour, { half: 0.0245, wireFrom: 0.215 });
  p.track('descente', RAMPS.descente, { wireFrom: 0 });
  p.spinner('tourniquet', 0.5265, 0.79);
  p.sensor('orbite-g', 0.034, 0.86, 0.02, 0.008);
  p.sensor('orbite-d', 0.5265, 0.86, 0.02, 0.008);
  p.sensor('passe', X(-0.125), 0.72, 0.026, 0.008);
  p.on('russes-entree', 'russes', 0.04);
  p.on('russes', 'russes', 0.26);
  p.on('tour-entree', 'tour', 0.05);
  p.on('tour', 'tour', 0.27);
  void LANE;
  engine(p, 'train');
  return Object.assign(p, { ducks, booth, wheel, disc });
}
