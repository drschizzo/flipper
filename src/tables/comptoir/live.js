// Pièces mobiles du Comptoir : les trois lames de la fenêtre, sa vitre, les cibles orange et l'enseigne.
import * as THREE from 'three/webgpu';
import { AXIS, X } from '../../kit/cabinet.js';
import { glassMaterial, portalMaterial } from '../../view/materials.js';
import { V, cyl, fuse, plate, tube } from '../../view/geo.js';
import { signs } from '../../view/bonus.js';
import { WINDOW } from './plan.js';

const { x: CX, y: CY, r: R } = WINDOW;
/** Lame i : un tiers de l'iris, percé au centre. Elle rentre sous le bois, du côté de sa cible. */
const SIDES = [Math.PI * (5 / 6), Math.PI / 2, Math.PI / 6];
const blade = (a) => {
  const out = [], half = Math.PI / 3 - 0.012, hole = 0.02;
  // Bord intérieur en croissant, comme les lames d'un diaphragme.
  for (let i = 0; i <= 10; i++) { const t = -half + (2 * half * i) / 10; out.push([AXIS + (hole + 0.006 * (i / 10)) * Math.cos(a - t), (hole + 0.006 * (i / 10)) * Math.sin(a - t)]); }
  for (let i = 0; i <= 30; i++) { const t = -half + (2 * half * i) / 30; out.push([AXIS + (R + 0.006) * Math.cos(a + t), (R + 0.006) * Math.sin(a + t)]); }
  return out;
};
export function live(stage) {
  const { steel } = stage, gold = stage.mat([0.95, 0.6, 0.2], { rough: 0.22 });
  const blades = SIDES.map((a, i) => {
    const g = stage.group(V(CX, CY, -0.0062 - 0.0012 * i));
    stage.add(plate(blade(a), 0, 0.0009, { bevel: 0.0002 }), gold, g);
    // Nervures gravées et rivet.
    for (const s of [-0.62, -0.2, 0.2, 0.62]) stage.add(fuse(tube([[AXIS + 0.034 * Math.cos(a + s), 0.034 * Math.sin(a + s), 0.001], [AXIS + 0.07 * Math.cos(a + s * 0.94), 0.07 * Math.sin(a + s * 0.94), 0.001]], 0.0007, { sides: 6 })), stage.dark, g);
    stage.add(fuse(cyl(AXIS + 0.03 * Math.cos(a), 0.03 * Math.sin(a), 0.0014, 0.0032, 0.0026, 0.0012)), steel, g);
    return { g, a, k: 0 };
  });
  // La table du dessous, vue par la fenêtre : `portal` est une image que la descente tient à jour.
  const portal = (stage.portal = portalMaterial());
  portal.mesh = stage.add(new THREE.CircleGeometry(R + 0.0115, 96).rotateX(-Math.PI / 2), portal.material);
  portal.mesh.position.copy(V(CX, CY, -0.0105));
  const pane = stage.add(new THREE.CircleGeometry(R, 96).rotateX(-Math.PI / 2), glassMaterial([0.9, 0.97, 1], { alpha: 0.03 }));
  pane.position.copy(V(CX, CY, -0.0002));
  pane.renderOrder = 2;

  // Enseigne au néon : BAR.
  const u0 = X(-0.062), z0 = 0.158, y = 1.418, h = 0.05;
  const stroke = (pts) => tube(pts.map(([a, b]) => [u0 + a, y, z0 + b * h]), 0.0021, { step: 0.002, sides: 8 });
  const letters = fuse(
    stroke([[0, 0], [0, 1]]), stroke([[0, 1], [0.017, 0.98], [0.024, 0.78], [0.017, 0.56], [0, 0.54]]), stroke([[0, 0.54], [0.021, 0.5], [0.029, 0.26], [0.021, 0.02], [0, 0]]),
    stroke([[0.044, 0], [0.06, 1]]), stroke([[0.06, 1], [0.076, 0]]), stroke([[0.05, 0.36], [0.07, 0.36]]),
    stroke([[0.092, 0], [0.092, 1]]), stroke([[0.092, 1], [0.112, 0.97], [0.12, 0.76], [0.112, 0.52], [0.092, 0.5]]), stroke([[0.104, 0.5], [0.122, 0]]),
  );
  const sign = stage.lamp(letters, [1, 0.07, 0.04], undefined, 1).level;

  // Le choix : une plaque au-dessus de chaque cible.
  const choose = signs(stage, [[0.078, 0.6, 0.078], [AXIS, 0.795, 0.078], [2 * AXIS - 0.078, 0.6, 0.078]]);

  return (game, dt) => {
    const now = stage.time;
    choose(game, dt);
    blades.forEach((b, i) => {
      const goal = game.ajar || game.blades.has(i + 1) ? 1 : 0;
      b.k += (goal - b.k) * (1 - Math.exp(-dt * (goal ? 7 : 5)));
      const s = b.k * (R * 1.32 + 0.004);
      b.g.position.set(V(CX, CY, 0).x + s * Math.cos(b.a), b.g.position.y, V(CX, CY, 0).z - s * Math.sin(b.a));
      b.g.visible = b.k < 0.995;
    });
    pane.visible = !game.open && !game.ajar;
    const flicker = Math.sin(now * 37) > 0.93 && Math.sin(now * 0.7) > 0.8 ? 0.35 : 1;
    sign.value = game.tilted ? 0.03 : flicker * 0.42;
    for (const { n, lamp } of stage.oranges) lamp.value += ((game.tilted ? 0 : game.over ? 0.35 : game.wanted(`cible-${n}`) ? 0.62 + 0.38 * Math.sin(now * 7) : 0.015) - lamp.value) * (1 - Math.exp(-dt * 14));
  };
}
/** Cibles orange : elles brillent tant qu'il faut les toucher, puis s'éteignent. */
export function face(stage, g, s) {
  const n = Number(s.name.at(-1)), l = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]);
  stage.add(new THREE.BoxGeometry(l, 0.026, 0.003), stage.steel, g);
  const lamp = stage.lamp(new THREE.BoxGeometry(l - 0.007, 0.0195, 0.0014).translate(0, 0, 0.0019), [1, 0.24, 0.015], g, 0.4).level;
  (stage.oranges ??= []).push({ n, lamp });
  return true;
}
