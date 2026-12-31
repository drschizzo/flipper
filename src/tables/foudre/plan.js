// La Créature : deux rampes qui se croisent derrière une table d'opération hissée entre deux bobines.
import { AXIS, LEFT, RIGHT, X, at, mirror } from '../../kit/cabinet.js';
import { Plan } from '../../kit/plan.js';
import { well } from '../../kit/hatch.js';
import { Arc } from '../../physics/shapes.js';
import { Lit, arcMagnet, lever } from './lit.js';

export const ORB = { x: AXIS, y: 0.415, r: 0.05 };
export const BED = { x: AXIS, y: 0.822, low: 0.062, high: 0.182 };
export const COILS = [-1, 1].map((s) => ({ x: X(s * 0.142), y: 1.0, r: 0.03, top: 0.215 }));
export const JARS = [[X(-0.052), 1.0], [X(0.052), 1.0], [X(0), 0.928]];
export const CRYPT = { x: X(0.1945), y: 0.686, r: 0.0205 };
export const HEARTJAR = { x: X(0.1465), y: 0.652, back: 0.748 };
export const MAGNET = { x: AXIS, y: 0.638 };
export const LEVER = { y: 0.705, half: 0.0385 };
export const TROUS = ['crypte'];
const LEFTWARD = [[-0.1, 0.628, 0], [-0.1, 0.71, 0.018], [-0.0985, 0.8, 0.058], [-0.088, 0.895, 0.094], [-0.05, 1.0, 0.116], [0.012, 1.085, 0.121], [0.09, 1.13, 0.117], [0.165, 1.105, 0.109], [0.215, 1.03, 0.1], [0.236, 0.93, 0.088], [0.241, 0.82, 0.075], [0.24, 0.7, 0.064], [0.236, 0.58, 0.055], [0.224, 0.46, 0.046], [0.2145, 0.38, 0.039], [0.2125, 0.316, 0.034]];
const RIGHTWARD = [[0.1, 0.628, 0], [0.1, 0.71, 0.02], [0.0985, 0.8, 0.066], [0.088, 0.895, 0.115], [0.05, 0.99, 0.153], [-0.012, 1.062, 0.166], [-0.09, 1.1, 0.158], [-0.165, 1.075, 0.142], [-0.215, 1.0, 0.124], [-0.236, 0.9, 0.106], [-0.241, 0.8, 0.09], [-0.24, 0.69, 0.075], [-0.236, 0.58, 0.063], [-0.224, 0.46, 0.05], [-0.2145, 0.38, 0.041], [-0.2125, 0.316, 0.034]];
export const RAMPS = { jacob: at(LEFTWARD), paratonnerre: at(RIGHTWARD) };

export function build() {
  const p = new Plan();
  p.bottom();
  well(p, { ...ORB, depth: 0.03, scale: 0.086, top: 0.61 });

  // Tours extérieurs : on file sous l'arche, ou l'on tombe parmi les bocaux.
  p.wall([X(-0.222), 0.65], [X(-0.222), 0.885]);
  p.wall([X(0.222), 0.65], [X(0.222), 0.835]);
  p.path([[X(-0.222), 0.885], [X(-0.213), 0.918], [X(-0.194), 0.946], [X(-0.163), 0.978]]); // le couloir du laboratoire tourne vers les bocaux
  p.wall([X(0.05), 1.128], [X(0.062), 1.202], { oneWay: [-1, 0.16] }); // clapet : qui vient de gauche tombe parmi les bocaux
  // L'allée du levier, entre les deux rampes, et le puits de la table.
  for (const s of [-1, 1]) p.path([[X(s * 0.0685), 0.668], [X(s * 0.0425), 0.7], [X(s * 0.0425), 0.888]]);
  p.path([[X(-0.1285), 0.86], [X(-0.0525), 0.885], [X(0), 0.9], [X(0.0525), 0.885], [X(0.1285), 0.86], [X(0.222), 0.835]]); // en dos d'âne : à gauche, le laboratoire ; à droite, la ronde
  // Les flancs des rampes ; à gauche, le couloir du laboratoire monte aux bocaux ; à droite, la crypte.
  p.wall([X(-0.1285), 0.655], [X(-0.1285), 0.86]);
  p.wall([X(0.1285), 0.655], [X(0.1285), 0.79]);
  p.wall([X(0.1675), 0.67], [X(0.1675), 0.79]);
  p.wall([X(0.1675), 0.728], [X(0.222), 0.728], { kind: 'none' });
  p.makeHole({ name: 'crypte', ...CRYPT, out: [-0.4, -1.2] });
  p.captive(HEARTJAR.x, HEARTJAR.y, HEARTJAR.back);
  p.lid(X(0.1675), 0.738, X(0.222), 0.828);
  p.lid(X(0.1285), 0.668, X(0.1675), 0.845);

  for (const [x, y] of JARS) p.bumper(x, y);
  for (const c of COILS) p.add(new Arc([c.x, c.y], c.r, 0, 2 * Math.PI, { z0: 0, z1: 0.04 }));

  p.track('jacob', RAMPS.jacob, { half: 0.0245, wireFrom: 0.52, roof: { from: 0.3, h: 0.034 } });
  p.track('paratonnerre', RAMPS.paratonnerre, { half: 0.0245, wireFrom: 0.52, roof: { from: 0.3, h: 0.034 } });

  p.bank('organe', [LEFT + 0.0165, 0.4475], [LEFT + 0.0165, 0.5425], 3);
  p.shoulder([LEFT, 0.607], [LEFT + 0.024, 0.566], [LEFT, 0.556]);
  p.shoulder([LEFT, 0.439], [LEFT + 0.02, 0.418], [LEFT, 0.38]);
  p.shoulder([RIGHT, 0.425], [RIGHT - 0.012, 0.395], [RIGHT, 0.365]);
  p.post(...[-1, 1].flatMap((s) => [[X(s * 0.222), 0.644], [X(s * 0.1285), 0.649], [X(s * 0.0705), 0.663]]), [X(0.1675), 0.664]);

  p.spinner('tourniquet', mirror(0.034), 0.76);
  p.sensor('orbite-g', 0.034, 0.86, 0.02, 0.008);
  p.sensor('orbite-d', mirror(0.034), 0.86, 0.02, 0.008);
  p.sensor('labo', X(-0.175), 0.74, 0.04, 0.008);
  p.on('jacob-entree', 'jacob', 0.045);
  p.on('jacob', 'jacob', 0.33);
  p.on('paratonnerre-entree', 'paratonnerre', 0.045);
  p.on('paratonnerre', 'paratonnerre', 0.33);

  const knife = lever(p, [X(-LEVER.half), LEVER.y], [X(LEVER.half), LEVER.y]), magnet = arcMagnet(p, MAGNET);
  p.engine = new Lit(BED);
  p.device((dt, world) => p.engine.tend(dt, world));
  p.places = { table: [BED.x, BED.y], levier: [BED.x, LEVER.y], orage: [BED.x, BED.y], aimant: [MAGNET.x, MAGNET.y] };
  return Object.assign(p, { knife, field: magnet });
}
export const opening = (p) => { p.knife.closed = false; };
