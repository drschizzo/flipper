// Pièces mobiles de la foire : grande roue, canards, manège du fond, mailloche, plateau tournant, boule de cristal.
import * as THREE from 'three/webgpu';
import { AXIS, X } from '../../kit/cabinet.js';
import { glassMaterial } from '../../view/materials.js';
import { V, ball3, box, cyl, fuse, hoop, plate, sector, standing, tube, turned } from '../../view/geo.js';
import { CAROUSEL, STRIKER } from './look.js';
import { signs } from '../../view/bonus.js';
import { hatchway, lanterns } from '../../view/window.js';
import { FLOOR_DISC, RAMPS, WHEEL } from './plan.js';
import { uniform } from 'three/tsl';

const O = AXIS; // les pièces d'un groupe sont tracées autour de (AXIS, 0, 0)

/** Pomme d'amour sur chaque cible tombante. */
export function dropFace(stage, g, s, w) {
  const f = (stage.apple ??= { card: stage.mat('#f3e3bb', { rough: 0.25 }), red: stage.mat('#c4101c', { rough: 0.06 }), stick: stage.mat('#b98445', { rough: 0.6 }) });
  stage.add(new THREE.BoxGeometry(w, 0.028, 0.003).translate(0, 0.014, 0), f.card, g);
  stage.add(new THREE.BoxGeometry(0.002, 0.012, 0.0012).translate(0, 0.0065, 0.0018), f.stick, g);
  stage.add(new THREE.SphereGeometry(0.0072, 24, 16).scale(1, 0.95, 0.45).translate(0, 0.0175, 0.0018), f.red, g);
  return true;
}
const horseShape = () => fuse(
  ball3(O, 0, 0.011, 0.0042, { sx: 2, n: 16 }), tube([[O + 0.006, 0, 0.012], [O + 0.0095, 0, 0.0175], [O + 0.0105, 0, 0.021]], (t) => 0.0028 - 0.001 * t, { step: 0.0015, sides: 9 }),
  tube([[O + 0.0095, 0, 0.0215], [O + 0.0155, 0, 0.0185]], (t) => 0.0021 - 0.0006 * t, { sides: 8 }),
  ...[[0.0055, 0.0085], [0.0045, 0.0015], [-0.0055, -0.009], [-0.0065, -0.0035]].map(([a, b], i) => tube([[O + a, (i % 2 ? 1 : -1) * 0.0018, 0.0095], [O + (a + b) / 2, (i % 2 ? 1 : -1) * 0.002, 0.0045], [O + b, (i % 2 ? 1 : -1) * 0.002, 0]], 0.0011, { step: 0.002, sides: 6 })),
  tube([[O - 0.0078, 0, 0.0125], [O - 0.0115, 0, 0.0105], [O - 0.012, 0, 0.0055]], (t) => 0.0012 * (1.2 - t), { step: 0.0015, sides: 6 }),
);

/** Un lampion orange par grand tir : [tir, x, y]. */
const LANTERNS = [['orbite-g', 0.034, 0.672], ['russes', RAMPS.russes[0][0], 0.634], ['roue', WHEEL.x, 0.7], ['tour', RAMPS.tour[0][0], 0.634], ['orbite-d', 0.5265, 0.672]];

/** Et la nuit : les petits tirs. */
const NIGHT = [['passe', X(-0.125), 0.7], ['zora', X(-0.011), 0.645, 0.0255], ['canard', X(0.052), 0.705, 0, 0.03], ['captif', X(0.1935), 0.66, 0, 0.018], ['pomme', 0.5445, 0.495, 0, 0.012]];
export function live(stage) {
  const t = stage.table, { steel, brass, dark } = stage;
  const paint = (c, rough = 0.18) => stage.mat(c, { rough });
  const red = paint('#a91f22'), cream = paint('#efdfb8'), blue = paint('#1d3f86'), gold = stage.mat('#e8a53c', { metal: true, rough: 0.2 });

  // Grande roue : deux jantes, rayons, traverses ; huit nacelles qui restent d'aplomb.
  const { x, y, z, radius: R } = WHEEL, N = t.wheel.cabins;
  const wheel = stage.group(V(x, y, z));
  const rims = [], spokes = [], bulbs = [];
  for (const s of [-0.0205, 0.0205]) {
    rims.push(hoop(O, s, 0, R, 0.0021, 'y', { n: 96 }), hoop(O, s, 0, R * 0.62, 0.0011, 'y', { n: 72 }));
    for (let i = 0; i < 2 * N; i++) {
      const a = (i * Math.PI) / N, q = (r, b = a) => [O + r * Math.sin(b), s, -r * Math.cos(b)];
      spokes.push(tube([q(0.008), q(R)], i % 2 ? 0.0006 : 0.0012, { sides: 6 }));
      if (i % 2) spokes.push(tube([q(R * 0.62), q(R, a + Math.PI / N)], 0.0005, { sides: 5 }));
      bulbs.push(ball3(O + (R + 0.0008) * Math.sin(a + 0.2), s - Math.sign(-s) * 0.0022, -(R + 0.0008) * Math.cos(a + 0.2), 0.0021, { n: 8 }), ball3(O + (R + 0.0008) * Math.sin(a), s - Math.sign(-s) * 0.0022, -(R + 0.0008) * Math.cos(a), 0.0021, { n: 8 }));
    }
  }
  stage.add(fuse(...rims), red, wheel);
  stage.add(fuse(...spokes), cream, wheel);
  stage.add(fuse(cyl(O, 0, 0, 0.0085, 0.0085, 0.05, { axis: 'y' }), ...Array.from({ length: N }, (_, i) => { const a = (i * 2 * Math.PI) / N; return cyl(O + R * Math.sin(a), 0, -R * Math.cos(a), 0.0013, 0.0013, 0.044, { axis: 'y', n: 10 }); })), brass, wheel);
  const wheelLight = stage.lamp(fuse(...bulbs), [1, 0.62, 0.25], wheel, 1).level;
  const tub = fuse(turned([[0.004, -0.0165], [0.011, -0.0155], [0.0168, -0.009], [0.0186, -0.001], [0.0176, -0.001], [0.0158, -0.0085], [0.0104, -0.0144]], null, 28));
  const trim = fuse(hoop(O, 0, -0.001, 0.0181, 0.0009, 'z'), ...[-1, 1].map((s) => tube([[O + s * 0.018, 0, -0.001], [O + s * 0.018, 0, 0.021]], 0.0008, { sides: 6 })));
  const hood = fuse(turned([[0.0195, 0.0205], [0.0175, 0.0225], [0.008, 0.0275], [0, 0.029]], null, 24));
  const cabins = Array.from({ length: N }, (_, i) => {
    const g = stage.group(new THREE.Vector3());
    const c = [red, blue, paint('#d98a1e'), paint('#2c7d5a')][i % 4];
    stage.add(tub, c, g); stage.add(trim, gold, g); stage.add(hood, i % 2 ? cream : c, g);
    return g;
  });

  // Canards de tôle : ils défilent, basculent, se relèvent sous le comptoir.
  const body = [[-0.0115, 0.0085], [-0.0125, 0.0145], [-0.008, 0.0135], [0.001, 0.014], [0.0025, 0.0185], [0.001, 0.0225], [0.0035, 0.0265], [0.0078, 0.0262], [0.0095, 0.0228], [0.0138, 0.0208], [0.0092, 0.0192], [0.0098, 0.0125], [0.0065, 0.007], [-0.006, 0.0065]].map(([a, b]) => [O + a, b]);
  const duck = standing(body, -0.0015, 0.003, { bevel: 0.0007 }), wing = standing([[-0.006, 0.0105], [0.0035, 0.0118], [0.001, 0.0082], [-0.004, 0.0078]].map(([a, b]) => [O + a, b]), -0.0025, 0.005, { bevel: 0.0005 }), foot = fuse(cyl(O, 0, 0.0035, 0.0014, 0.0014, 0.009, { n: 8 }));
  const yellow = paint('#eab221'), eye = fuse(ball3(O + 0.0058, -0.0014, 0.0232, 0.0011, { n: 8 }));
  const ducks = t.ducks.map((s) => { const g = stage.group(new THREE.Vector3()); stage.add(duck, yellow, g); stage.add(wing, paint('#d9731c'), g); stage.add(foot, steel, g); stage.add(eye, dark, g); return { s, g }; });

  // Plateau tournant : quartiers peints, étoile de laiton.
  const disc = stage.group(V(FLOOR_DISC.x, FLOOR_DISC.y, 0));
  const pie = (i0) => fuse(...Array.from({ length: 8 }, (_, i) => sector([[FLOOR_DISC.r, 0.0003], [0.02, 0.00031]], [O, 0, 0], 2 * i + i0, 16, 6)));
  const whole = stage.group(new THREE.Vector3(), disc); // table seule
  stage.add(pie(0), red, whole); stage.add(pie(1), cream, whole);
  stage.add(fuse(turned([[0.0205, 0.00035], [0.02, 0.0006], [0.012, 0.0006], [0, 0.0006]], null, 48)), blue, whole);
  const star = Array.from({ length: 16 }, (_, i) => { const a = (i * Math.PI) / 8, r = i % 2 ? 0.0075 : 0.018; return [O + r * Math.cos(a), r * Math.sin(a)]; });
  stage.add(plate(star, 0.0005, 0.0004, { bevel: 0.0001 }), gold, whole);
  // Dans la descente, le moyeu est un œil de verre, et les quartiers s'ouvrent sur la table du dessous.
  const open = hatchway(stage, FLOOR_DISC, { hub: 0.019, mats: [red, cream], parent: disc }), light = lanterns(stage, LANTERNS, undefined, NIGHT);
  const choose = signs(stage, [[RAMPS.russes[0][0] - 0.004, 0.66, 0.112], [AXIS - 0.004, 0.72, 0.135], [RAMPS.tour[0][0] + 0.004, 0.66, 0.112]], 0.86);

  // Manège du fond : douze chevaux qui montent et descendent.
  const C = CAROUSEL, ride = stage.group(V(C.x, C.y, C.z));
  stage.add(fuse(turned([[C.r, 0], [C.r, 0.008], [0, 0.008]], null, 48)), red, ride);
  stage.add(fuse(hoop(O, 0, 0.008, C.r, 0.0014, 'z', { n: 60 }), hoop(O, 0, 0.074, C.r + 0.003, 0.0018, 'z', { n: 60 }), turned([[0.012, 0.008], [0.0095, 0.03], [0.012, 0.074]], null, 24)), gold, ride);
  const canopy = (i0) => fuse(...Array.from({ length: 8 }, (_, i) => sector([[C.r + 0.003, 0.074], [C.r * 0.6, 0.089], [0.006, 0.112], [0, 0.116]], [O, 0, 0], 2 * i + i0, 16)));
  stage.add(canopy(0), blue, ride); stage.add(canopy(1), cream, ride);
  const lights = stage.lamp(fuse(...Array.from({ length: 18 }, (_, i) => { const a = (i * Math.PI) / 9; return ball3(O + (C.r + 0.0045) * Math.cos(a), (C.r + 0.0045) * Math.sin(a), 0.0725, 0.0026, { n: 9 }); })), [1, 0.7, 0.3], ride, 1).level;
  const horse = horseShape(), coats = [cream, paint('#3a2418'), paint('#c07a3a')];
  const horses = Array.from({ length: 9 }, (_, i) => {
    const a = (i * 2 * Math.PI) / 9, r = i % 2 ? C.r * 0.62 : C.r * 0.82, arm = stage.group(new THREE.Vector3(r * Math.cos(a), 0.012, r * Math.sin(a)), ride);
    arm.rotation.y = -a - Math.PI / 2;
    stage.add(fuse(cyl(O, 0, 0.031, 0.0007, 0.0007, 0.062, { n: 8 })), brass, arm);
    const m = stage.add(horse, coats[i % 3], arm);
    m.scale.setScalar(1.25);
    return m;
  });

  // Mailloche : colonne de voyants, palet, cloche.
  const S = STRIKER, span = S.z1 - S.z0 - 0.02;
  const gauge = Array.from({ length: 10 }, (_, i) => stage.lamp(box(S.x - 0.011, S.y - 0.0018, S.z0 + (span * i) / 10, S.x + 0.011, S.y - 0.0002, S.z0 + (span * (i + 0.72)) / 10), i > 7 ? [1, 0.15, 0.1] : i > 4 ? [1, 0.6, 0.12] : [0.3, 1, 0.4]).level);
  const bell = stage.group(V(S.x, S.y - 0.004, S.z1 + 0.006));
  stage.add(fuse(turned([[0.0145, -0.012], [0.0125, -0.008], [0.0095, 0.002], [0.004, 0.0075], [0, 0.0085]], null, 32)), brass, bell);
  const puck = stage.add(fuse(cyl(O, 0, 0, 0.005, 0.005, 0.006, { n: 20 })), red);

  // Boule de cristal sur le toit de Zora.
  const mist = uniform(0.4);
  const orb = stage.add(new THREE.SphereGeometry(0.0128, 32, 22), glassMaterial([0.55, 1, 0.8], { alpha: 0.3, glow: mist }));
  orb.position.copy(V(AXIS - 0.0115, 0.722, 0.0975));
  orb.renderOrder = 7;
  stage.add(turned([[0.009, 0.082], [0.0095, 0.085], [0.006, 0.0868], [0.0072, 0.089]], [AXIS - 0.0115, 0.722, 0], 24), gold);
  let height = 0, speed = 0, swing = 0;

  return (game, dt) => {
    const now = stage.time;
    wheel.rotation.z = -t.wheel.angle;
    cabins.forEach((g, i) => { const [a, b, c] = t.wheel.spot(t.wheel.angle + (i * 2 * Math.PI) / N); g.position.copy(V(a, b, c)); });
    wheelLight.value = game.tilted ? 0.05 : game.multi?.kind === 'roue' ? 0.4 + 1.2 * (Math.floor(now * 10) % 2) : game.lockLit ? 0.7 + 0.6 * Math.sin(now * 6) : 0.8;
    for (const { s, g } of ducks) {
      g.visible = s.front;
      g.position.copy(V(s.x, s.y, -0.004));
      g.scale.setScalar(Math.min(1, 0.15 + 9 * Math.min(s.at, 0.07 - s.at) / 0.07));
      g.rotation.set(-1.45 * s.fall, 0, 0.09 * Math.sin(now * 5 + s.index * 2));
    }
    disc.rotation.y = t.disc.angle;
    whole.visible = !game.nested;
    open(game, dt);
    light(game, dt);
    choose(game, dt); // table seule : aucun choix, plaques cachées
    const pace = game.multi ? 1.9 : game.mode?.scene === 'chevaux' ? 2.6 : 0.6;
    ride.rotation.y += dt * stage.ease('ride', pace, 1.5);
    horses.forEach((m, i) => (m.position.y = 0.012 + 0.008 * Math.sin(now * 2.4 * stage.show.ride + i * 2.1)));
    lights.value = game.tilted ? 0.05 : 0.9;
    // Le palet part au coup, retombe sous son poids.
    if (game.now - (game.struckAt ?? -9) < 0.05 && speed <= 0.1) speed = Math.sqrt(2 * 1.6 * span * (game.strength ?? 0) * 1.05);
    height += speed * dt; speed -= 1.6 * dt;
    if (height < 0) (height = 0), (speed = 0);
    if (height > span) (height = span), (speed = -0.1), (swing = 1);
    puck.position.copy(V(S.x, S.y - 0.006, S.z0 + height));
    gauge.forEach((l, i) => (l.value += ((height > (span * i) / 10 + 0.002 ? 1.2 : 0.06 + (game.wanted('captif') && Math.floor(now * 9) % 10 === i ? 0.9 : 0)) - l.value) * (1 - Math.exp(-dt * 22))));
    swing *= Math.exp(-dt * 2.2);
    bell.rotation.z = swing * 0.35 * Math.sin(now * 30);
    mist.value += ((game.table.hole.zora.balls.length ? 1.6 + 0.6 * Math.sin(now * 11) : game.modeLit && !game.mode ? 0.7 + 0.25 * Math.sin(now * 2.4) : 0.25) - mist.value) * (1 - Math.exp(-dt * 6));
  };
}
