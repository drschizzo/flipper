// Le Comptoir : un flipper de café tout simple. Trois cibles, trois bouées, et une vitre ronde au milieu.
import { AXIS, LEFT, X, mirror } from '../../kit/cabinet.js';
import { Plan } from '../../kit/plan.js';
import { well } from '../../kit/hatch.js';

/** La fenêtre : `depth`, distance du verre à la table du dessous ; `scale`, la taille de celle-ci. */
export const WINDOW = { x: AXIS, y: 0.462, r: 0.078, depth: 0.03, scale: 0.125 };
export const BUMPERS = [[X(-0.095), 0.945], [X(0.095), 0.945], [X(0), 1.045]];
export const BLOCK = [[LEFT, 0.735], [0.088, 0.612], [LEFT, 0.53]];
export const ISLE = [[X(-0.052), 0.748], [X(0), 0.822], [X(0.052), 0.748]];
const flip = ([x, y]) => [mirror(x), y];
/** Cibles orange, de gauche à droite : [a, b], la face à droite de a → b. */
const face = (t) => [LEFT + 0.078 * t + 0.0035, 0.53 + 0.082 * t - 0.0035];
export const TARGETS = [[face(0.18), face(0.9)], [[X(-0.043), 0.7445], [X(0.043), 0.7445]], [flip(face(0.9)), flip(face(0.18))]];

export function build() {
  const p = new Plan();
  p.bottom();
  p.shoulder(...BLOCK);
  p.shoulder(...BLOCK.map(flip));
  p.shoulder(...ISLE);
  p.wall(ISLE[0], ISLE[2]);
  p.post([0.09, 0.61], flip([0.09, 0.61]), ISLE[0], ISLE[2]);
  TARGETS.forEach(([a, b], i) => p.target(`cible-${i + 1}`, a, b));
  for (const [x, y] of BUMPERS) p.bumper(x, y);
  p.cutouts.push({ x: WINDOW.x, y: WINDOW.y, r: WINDOW.r });

  well(p, WINDOW);
  return p;
}
