// Le Léviathan : plan de la table. Seule source pour la physique, l'image et le calcul de lumière.
import { Wall } from '../../physics/shapes.js';
import { Crane, dropTarget } from '../../physics/devices.js';
import { ARCH, AXIS, LEFT, RIGHT, X, arcThrough, at, mirror } from '../../kit/cabinet.js';
import { Plan } from '../../kit/plan.js';
import { well } from '../../kit/hatch.js';
import { engine } from '../../kit/engines.js';

// Le kraken : trois tentacules barrent sa gueule.
export const TENTACLES = [-0.032, 0, 0.032].map((u) => ({ x: X(u), y: 0.7, r: 0.0135, height: u ? 0.05 : 0.062 }));
export const MAW = { x: AXIS, y: 0.775, r: 0.021 };
export const CABIN = { x: X(-0.079), y: 0.664, r: 0.0195 };
export const MAGNET = { x: AXIS, y: 0.615 };
export const CAPTIVE = { x: X(-0.1935), y: 0.642, back: 0.742, half: 0.0163 };
export const CRANE = { x: X(0.02), y: 1.315, z: 0.262, pick: [X(0.066), 1.255, 0.1], drop: [X(0.052), 1.093, 0.1175] };
export const SPINNER = { x: 0.034, y: 0.79, half: 0.023 };

// Les Abysses : second plateau, sous un hublot percé dans le premier.
export const HATCH_R = 0.0148;
export const PORT = { x: AXIS, y: 0.395, r: 0.105 };
export const DEEP = { z: -0.085, x0: X(-0.104), x1: X(0.104), y0: 0.325, y1: 0.592 };
export const DEEP_FLIPPERS = [1, -1].map((side) => ({ pivot: [X(-0.0525 * side), 0.392], side, name: side > 0 ? 'abysse-g' : 'abysse-d', rest: -28, up: 26, length: 0.0355, r0: 0.0085, r1: 0.0055, height: 0.02, z: DEEP.z, inertia: 0.7e-4, power: 0.3, hold: 0.22, spring: 0.05 }));
export const PEARLS = [-0.066, 0, 0.066].map((u, i) => ({ name: `perle-${i + 1}`, a: [X(u - 0.0165), 0.535 + (u ? 0 : 0.012)], b: [X(u + 0.0165), 0.535 + (u ? 0 : 0.012)] }));
export const CHEST = { x: AXIS, y: 0.568, r: 0.018 };
export const CHEST_DOOR = [[X(-0.0285), 0.552], [X(0.0285), 0.552]];

/** Dans la descente : un sceau de pierre au fond des Abysses. Le hublot s'escamote, et l'on tombe à travers les deux plateaux. */
export const SEAL = { x: AXIS, y: 0.469, r: 0.052, z: DEEP.z };

export const RAMPS = {
  machoire: at([[-0.1355, 0.628, 0], [-0.138, 0.71, 0.014], [-0.14, 0.8, 0.045], [-0.137, 0.9, 0.08], [-0.108, 1.0, 0.099], [-0.04, 1.072, 0.106], [0.05, 1.093, 0.104], [0.14, 1.068, 0.099], [0.207, 1.0, 0.093], [0.24, 0.9, 0.084], [0.249, 0.77, 0.073], [0.245, 0.62, 0.061], [0.226, 0.48, 0.05], [0.193, 0.39, 0.042], [0.171, 0.345, 0.037], [0.168, 0.318, 0.034]]),
  abime: at([[0.1355, 0.628, 0], [0.139, 0.71, 0.015], [0.141, 0.8, 0.052], [0.131, 0.885, 0.095], [0.1, 0.955, 0.126], [0.05, 0.99, 0.143]]),
  retour: at([[0.05, 0.99, 0.143], [-0.04, 0.998, 0.145], [-0.12, 0.97, 0.14], [-0.19, 0.91, 0.132], [-0.235, 0.82, 0.12], [-0.248, 0.7, 0.103], [-0.245, 0.58, 0.084], [-0.226, 0.46, 0.065], [-0.193, 0.385, 0.05], [-0.171, 0.345, 0.04], [-0.168, 0.318, 0.035]]),
  quai: at([[0.05, 0.99, 0.143], [-0.01, 1.008, 0.1455], [-0.07, 1.055, 0.144], [-0.125, 1.088, 0.139], [-0.172, 1.092, 0.133], [-0.192, 1.083, 0.13]]),
};


export function build() {
  const p = new Plan();
  p.bottom();
  p.flipper({ pivot: [X(0.257), 0.5], side: -1, name: 'batteur-haut', rest: -40, up: 14, length: 0.056, r0: 0.0105, r1: 0.0065, inertia: 1.8e-4, power: 0.95, hold: 0.6, spring: 0.15 });
  for (const f of DEEP_FLIPPERS) p.flipper(f);

  // Orbites.
  p.wall([X(-0.222), 0.65], [X(-0.222), 0.92]);
  p.wall([X(0.222), 0.65], [X(0.222), 0.92]);
  p.arc({ center: [ARCH.x, ARCH.y], radius: ARCH.x - X(-0.222), a0: Math.acos((X(0.031) - ARCH.x) / (ARCH.x - X(-0.222))), a1: Math.PI });
  p.arc(arcThrough([X(0.222), 0.92], [X(0.208), 1.02], [X(0.165), 1.095]));
  p.post([X(-0.222), 0.645], [X(0.222), 0.65], [X(-0.1655), 0.626], [X(-0.1055), 0.626], [X(0.1055), 0.626], [X(0.1655), 0.626], [X(-0.05), 0.7], [X(0.05), 0.7]);
  p.captive(CAPTIVE.x, CAPTIVE.y, CAPTIVE.back);
  p.lid(X(-0.222), 0.65, X(-0.165), 0.86);
  // Cabine : le fond de feutre au-dessus du trou. Joues et gorge du kraken.
  p.wall([X(-0.1105), 0.692], [X(-0.05), 0.7], { kind: 'felt' });
  p.wall([X(-0.05), 0.705], [X(-0.05), 0.803]);
  p.shell([[X(-0.05), 0.835], [X(-0.05), 0.712], [X(-0.109), 0.712], [X(-0.109), 0.8], [X(-0.05), 0.835]], 0, 0.068);
  p.lid(X(-0.109), 0.712, X(-0.05), 0.803, 0.068);
  p.lid(X(-0.109), 0.694, X(-0.05), 0.712, 0.034);
  p.wall([X(0.05), 0.705], [X(0.05), 0.803]);
  p.wall([X(-0.05), 0.803], [X(0.05), 0.803], { kind: 'felt' });
  // Bassin des bouées : ses bords ramènent tout vers le couloir central.
  p.wall([X(0.05), 0.803], [X(0.031), 1.163]);
  p.wall([X(0.222), 0.868], [X(0.111), 0.758]);
  p.shoulder([LEFT, 0.607], [0.034, 0.566], [LEFT, 0.556]); // protège la rangée de harpons
  p.shoulder([RIGHT, 0.425], [RIGHT - 0.012, 0.395], [RIGHT, 0.365]);
  p.cover([[X(-0.223), 0.7], [X(-0.17), 0.69], [X(-0.17), 0.85], [X(-0.223), 0.87]], [[X(-0.214), 0.752], [X(-0.214), 0.86], [X(-0.177), 0.84]]);
  p.cover([[X(0.172), 0.65], [X(0.223), 0.662], [X(0.223), 0.865], [X(0.172), 0.812]], [[X(0.18), 0.665], [X(0.214), 0.674], [X(0.214), 0.848]]);
  for (const [x, y] of [[X(0.078), 0.93], [X(0.168), 0.955], [X(0.117), 1.032]]) p.bumper(x, y);
  p.target('cible-d', [X(0.169), 0.632], [X(0.213), 0.645]);
  p.bank('harpon', [0.0265, 0.4475], [0.0265, 0.5425], 3);

  // Tentacules : des tiges qui montent de leur trappe, poussées par un moteur à came (0,7 s de course).
  const tentacles = TENTACLES.map((T, i) => {
    const s = p.add(new Wall([T.x, T.y], [T.x, T.y], { z0: -0.1, z1: -0.02, r: T.r, material: 'tentacle', name: `tentacule-${i + 1}`, index: i, moving: true, rise: 0, wanted: 1, cool: 0, sway: [0, 0], swing: [0, 0] }));
    s.step = (dt, world) => {
      s.cool -= dt;
      // Il n'essaie pas de sortir sous une bille, ni sur celle qui est dans la gueule.
      const covered = s.rise < 0.4 && world.balls.some((b) => !b.held && b.z < 0.03 && b.y > T.y - 0.03 && b.y < 0.81 && Math.abs(b.x - AXIS) < 0.05);
      const goal = covered ? 0 : s.wanted;
      s.rise += Math.sign(goal - s.rise) * Math.min(Math.abs(goal - s.rise), dt / (goal ? 0.7 : 0.35));
      s.z1 = -0.004 + s.rise * T.height;
      s.on = s.rise > 0.02;
      for (let k = 0; k < 2; k++) {
        s.swing[k] += (-420 * s.sway[k] - 7 * s.swing[k]) * dt;
        s.sway[k] += s.swing[k] * dt;
      }
    };
    s.onHit = (b, c, hard, world) => {
      if (s.cool > 0 || hard < 0.2) return;
      s.cool = 0.2;
      s.swing[0] -= c.nx * hard * 2.2;
      s.swing[1] -= c.ny * hard * 2.2;
      world.emit('tentacle', { shape: s, index: i, strength: hard, x: b.x, y: b.y });
    };
    return s;
  });

  well(p, { ...SEAL, depth: 0.03 - DEEP.z, scale: 0.09, top: 0.61, mouth: PORT });
  // Les Abysses.
  const Z = { z0: DEEP.z, z1: DEEP.z + 0.05 };
  const D = DEEP;
  const deepRails = [
    [[D.x0, D.y0], [D.x0, D.y1]], [[D.x1, D.y0], [D.x1, D.y1]], [[D.x0, D.y1], [D.x1, D.y1]],
    [[D.x0, 0.434], [X(-0.0615), 0.4075]], [[D.x1, 0.434], [X(0.0615), 0.4075]],
    [[X(-0.0285), 0.592], [X(-0.0285), 0.552]], [[X(0.0285), 0.592], [X(0.0285), 0.552]],
  ];
  for (const [a, b] of deepRails) p.add(new Wall(a, b, { ...Z, z1: DEEP.z + 0.032, r: 0.001 }));
  const pearls = PEARLS.map((q, i) => p.add(dropTarget(q.a, q.b, { name: q.name, z: DEEP.z, index: i, a: q.a, b: q.b, base: DEEP.z, look: {} })));

  const door = p.add(new Wall(...CHEST_DOOR, { ...Z, z1: DEEP.z + 0.032, r: 0.0015, material: 'plastic', name: 'porte', moving: true, open: 0, wanted: 0 }));
  door.step = (dt) => {
    door.open += Math.sign(door.wanted - door.open) * Math.min(Math.abs(door.wanted - door.open), dt / 0.4);
    door.on = door.open < 0.5;
  };


  // Rampes, aiguillage et quai.
  p.track('machoire', RAMPS.machoire, { half: 0.0245, wireFrom: 0.42 });
  p.track('abime', RAMPS.abime, { half: 0.0245, wireFrom: 1, after: RAMPS.retour[1] });
  p.track('retour', RAMPS.retour, { wireFrom: 0, before: RAMPS.abime.at(-2) });
  p.track('quai', RAMPS.quai, { wireFrom: 0, before: RAMPS.abime.at(-2), gate: 0.002 });
  p.ramps.abime.branches = [p.ramps.retour, p.ramps.quai];
  p.ramps.retour.branchOf = p.ramps.quai.branchOf = p.ramps.abime;

  p.makeHole({ name: 'cabine', ...CABIN, out: [0.26, -0.59] });
  p.makeHole({ name: 'gueule', ...MAW, out: [-0.13, -1.24] });
  // Arrivée des Abysses, et cale du port, d'où la grue remonte une bille : deux trous que l'on ne voit pas.
  p.makeHole({ name: 'arrivee', hidden: true, x: X(0.083), y: 0.47, deep: true, z: DEEP.z, out: [-0.35, 0.55], open: false });
  // La grue du port dépose la bille sur le rail de la Mâchoire.
  const crane = new Crane({ name: 'grue', ...CRANE });
  p.device((dt) => crane.idle(dt));
  p.magnet('gardien', MAGNET.x, MAGNET.y);
  p.spinner('tourniquet', SPINNER.x, SPINNER.y, SPINNER.half);
  p.cutouts.push(PORT, ...TENTACLES.map(({ x, y }) => ({ x, y, r: HATCH_R })));

  p.sensor('orbite-g', 0.034, 0.86, 0.02, 0.008);
  p.sensor('orbite-d', 0.5265, 0.86, 0.02, 0.008);
  p.sensor('passe', X(0.08), 0.72, 0.028, 0.008);
  p.sensor('gardien', AXIS, MAGNET.y, 0.03, 0.03);
  p.on('machoire-entree', 'machoire', 0.06);
  p.on('machoire', 'machoire', 0.42);
  p.on('abime-entree', 'abime', 0.12);
  p.on('abime', 'abime', 0.93);
  p.on('quai', 'quai', 0.5);
  p.sensor('coffre', CHEST.x, CHEST.y, 0.027, 0.011, { deep: true });
  p.sensor('fond', AXIS, 0.34, 0.11, 0.012, { deep: true });
  engine(p, 'ecluse');
  return Object.assign(p, { under: { z: DEEP.z }, deepRails, tentacles, pearls, door, crane });
}
void mirror;

/** Tentacules baissés : pour mesurer les tirs. */
export const opening = (t) => t.tentacles.forEach((s) => (s.wanted = 0));
