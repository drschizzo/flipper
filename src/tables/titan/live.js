// Pièces mobiles de Titan : tourbillon du trou noir, fusée qui se soulève, Saturne, robot de tôle, lettres.
import * as THREE from 'three/webgpu';
import { uniform } from 'three/tsl';
import { AXIS, LANE, LEFT } from '../../kit/cabinet.js';
import { beamMaterial } from '../../view/materials.js';
import { V, ball3, box, cyl, fuse, hoop, plate, standing, tube, turned } from '../../view/geo.js';
import { signs } from '../../view/bonus.js';
import { hatchway, lanterns, printed } from '../../view/window.js';
import { FONT, orrery } from './art.js';
import { PLANET, ROBOT, ROCKET, well } from './look.js';
import { ORB, PAD, RAMPS, WELL } from './plan.js';

const O = AXIS;
/** Signal : petite parabole en relief ; radio : haut-parleur de tôle. */
export function face(stage, g, s) {
  if (!/^(signal|radio)/.test(s.name)) return false;
  const w = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), radio = s.name.startsWith('radio');
  stage.add(new THREE.BoxGeometry(w, 0.026, 0.003), stage.mat(radio ? '#0f6f78' : '#e8601c', { rough: 0.2 }), g);
  const rim = stage.add(turned([[0.0078, 0], [0.0078, 0.0012], [0.0068, 0.0012], [0.004, -0.0002 + 0.0006], [0, 0.0006]], null, 28).rotateX(Math.PI / 2), stage.steel, g);
  rim.position.z = 0.0015;
  stage.add(new THREE.SphereGeometry(0.0021, 12, 8), radio ? stage.brass : stage.ivory, g).position.z = 0.0036;
  return true;
}
/** Lettres T-I-T-A-N, éclairées de derrière. */
export function dropFace(stage, g, s, w) {
  stage.add(new THREE.BoxGeometry(w, 0.028, 0.003).translate(0, 0.014, 0), stage.mat('#132a52', { rough: 0.2 }), g);
  const p = stage.panel(w - 0.003, 0.025, (c, W, H) => {
    c.fillStyle = '#e8601c'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#f6ecd2'; c.fillRect(W * 0.06, H * 0.06, W * 0.88, H * 0.88);
    c.fillStyle = '#12305e'; c.font = `bold ${H * 0.86}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TITAN'[s.index], W / 2, H * 0.54);
  }, { px: 160, parent: g, level: 0.55 });
  p.mesh.position.set(0, 0.0142, 0.0017);
  return true;
}

/** Ciel du caisson, éclairé par transparence. */
function heaven(c, W, H) {
  const s = c.createLinearGradient(0, 0, 0, H);
  for (const [t, k] of [[0, '#050918'], [0.45, '#101c4a'], [0.75, '#4a2a6a'], [0.93, '#c0563a'], [1, '#f0a050']]) s.addColorStop(t, k);
  c.fillStyle = s; c.fillRect(0, 0, W, H);
  let q = 11; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (const [x, y, d, k] of [[0.3, 0.4, 0.3, 'rgba(60,150,190,.4)'], [0.72, 0.3, 0.28, 'rgba(170,70,200,.45)'], [0.5, 0.65, 0.3, 'rgba(230,90,90,.3)']]) { const g = c.createRadialGradient(x * W, y * H, 0, x * W, y * H, d * W); g.addColorStop(0, k); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  for (let i = 0; i < 620; i++) { const z = r() ** 5; c.fillStyle = `rgba(255,${235 + r() * 20 | 0},${200 + r() * 55 | 0},${0.35 + 0.65 * r()})`; c.beginPath(); c.arc(r() * W, r() * H * 0.85, 0.5 + 2.6 * z, 0, 7); c.fill(); }
  for (const [x, y, d] of [[0.42, 0.2, 26], [0.9, 0.18, 20], [0.12, 0.55, 18], [0.6, 0.5, 14]]) { c.strokeStyle = 'rgba(255,246,220,.9)'; for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4, l = i % 2 ? d * 0.4 : d; c.lineWidth = i % 2 ? 1 : 1.8; c.beginPath(); c.moveTo(x * W - l * Math.cos(a), y * H - l * Math.sin(a)); c.lineTo(x * W + l * Math.cos(a), y * H + l * Math.sin(a)); c.stroke(); } }
}

/** Une balise orange par grand tir : [tir, x, y, demi-largeur de l'arceau]. */
const BEACONS = [['orbite-g', 0.034, 0.672], ['fusee', PAD.x, 0.688, 0.031], ['saturne', RAMPS.saturne[0][0], 0.634], ['trou', RAMPS.trou[0][0], 0.634], ['orbite-d', 0.5265, 0.672]];
const BEACON = [[0.003, 0.0365], [0.0085, 0.039], [0.0112, 0.0445], [0.0112, 0.0505], [0.0078, 0.0585], [0.0022, 0.067]];

/** Et la nuit : les petits tirs. */
const NIGHT = [['titan', AXIS - 0.158, 0.7, 0, 0.012], ['signal', AXIS - 0.006, 0.664, 0, 0.014], ['passe', AXIS + 0.081, 0.7, 0.024], ['captif', AXIS + 0.1935, 0.66, 0, 0.018], ['radio', 0.5445, 0.495, 0, 0.012]];
export function live(stage) {
  const t = stage.table, { steel, dark, ivory } = stage;
  const paint = (c, rough = 0.18) => stage.mat(c, { rough }), metal = (c, rough = 0.22) => stage.mat(c, { metal: true, rough });
  const orange = paint('#e8601c'), cream = paint('#f4ecd8'), alu = metal('#c9ced4'), teal = paint('#0f6f78');

  const w = LANE.right - LEFT - 0.004, sky = stage.panel(w, 0.25, heaven, { px: 1400, level: 0.75 });
  sky.mesh.position.copy(V(LEFT + 0.002 + w / 2, 1.4325, 0.161));

  // Tourbillon : cinq bras de lumière plaqués sur l'entonnoir, qui tournent plus vite quand une bille y tombe.
  const vortex = stage.group(V(WELL.x, WELL.y, 0));
  const arm = (turn, twist, r) => tube(Array.from({ length: 70 }, (_, i) => { const u = i / 69, q = WELL.r1 * 0.985 + (WELL.r0 * 1.02 - WELL.r1 * 0.985) * u, a = turn + twist * u ** 1.25; return [O + q * Math.cos(a), q * Math.sin(a), well(q) + 0.00005]; }), r, { sides: 6 });
  const violet = stage.lamp(fuse(...[0, 1, 2].map((i) => arm((i * 2 * Math.PI) / 3, 5.2, (u) => 0.0011 * (1.1 - 0.5 * u)))), [0.55, 0.18, 1], vortex, 0.5).level;
  const amber = stage.lamp(fuse(...[0, 1, 2].map((i) => arm(1.05 + (i * 2 * Math.PI) / 3, 5.2, (u) => 0.0007 * (1.1 - 0.5 * u)))), [1, 0.42, 0.1], vortex, 0.5).level;
  const throat = stage.lamp(fuse(hoop(WELL.x, WELL.y, WELL.z - WELL.depth + 0.0015, WELL.r0 + 0.0012, 0.0011, 'z', { n: 48 })), [0.7, 0.4, 1], undefined, 0.8).level;

  // Fusée : fuselage galbé à damier, ailerons, hublots ; elle se soulève sur sa flamme.
  const R = ROCKET, craft = stage.group(V(R.x, R.y, R.z));
  const line = [[0.0115, 0], [0.0165, 0.004], [0.022, 0.024], [0.0248, 0.05], [0.0246, 0.075], [0.021, 0.1], [0.0142, 0.124], [0.0062, 0.143], [0.0016, 0.152], [0, 0.153]];
  const cut = (a, b) => line.slice(a, b + 1);
  stage.add(fuse(turned(cut(0, 4), null, 56)), cream, craft);
  stage.add(fuse(turned(cut(6, 9), null, 56)), orange, craft);
  const quarter = (i0, m) => stage.add(fuse(...[0, 1, 2, 3, 4].map((i) => { const g = new THREE.LatheGeometry(cut(4, 6).map(([r, h]) => new THREE.Vector2(r, h)), 6, ((2 * i + i0) / 10) * Math.PI * 2, (Math.PI * 2) / 10); return g; })), m, craft);
  quarter(0, orange); quarter(1, cream);
  stage.add(fuse(...[[0.0221, 0.0245], [0.0247, 0.0745], [0.0147, 0.1238]].map(([r, h]) => hoop(O, 0, h, r, 0.0011, 'z', { n: 56 })), tube([[O, 0, 0.152], [O, 0, 0.175]], 0.0007, { sides: 7 }), ball3(O, 0, 0.176, 0.0019, { n: 12 }), turned([[0.0135, -0.007], [0.0095, 0.001], [0.0085, 0.001], [0.0123, -0.007]], null, 32)), steel, craft);
  const fin = standing([[O + 0.0195, 0.045], [O + 0.034, 0.024], [O + 0.0415, 0], [O + 0.043, -0.012], [O + 0.037, -0.011], [O + 0.0325, 0.004], [O + 0.017, 0.014]], -0.0013, 0.0026, { bevel: 0.0007 });
  for (let i = 0; i < 3; i++) stage.add(fin, orange, craft).rotation.y = (i * Math.PI * 2) / 3 + 0.52;
  const portholes = stage.lamp(fuse(...[0.062, 0.041].map((h) => cyl(O, -0.0246, h, 0.0062, 0.0062, 0.0022, { axis: 'y', n: 26 }))), [1, 0.72, 0.32], craft, 0.6).level;
  stage.add(fuse(...[0.062, 0.041].map((h) => hoop(O, -0.0256, h, 0.0067, 0.0011, 'y', { n: 28 }))), steel, craft);
  const burn = uniform(0), flame = stage.add(new THREE.ConeGeometry(0.012, 0.075, 24, 1, true).rotateX(Math.PI).translate(0, -0.0445, 0), beamMaterial(burn, [3.2, 1.5, 0.5]), craft);
  const core = stage.add(new THREE.ConeGeometry(0.006, 0.042, 20, 1, true).rotateX(Math.PI).translate(0, -0.028, 0), beamMaterial(burn, [3.4, 3, 2.4]), craft);
  flame.renderOrder = core.renderOrder = 8;

  // Saturne : bandes peintes, anneaux d'aluminium.
  const P = PLANET, saturn = stage.group(V(P.x, P.y, P.z));
  saturn.rotation.set(0.42, 0, -0.32);
  const globe = stage.group(new THREE.Vector3(), saturn), tones = ['#c98a4a', '#e8c48a', '#b8702c', '#f0d8a8', '#d89a50', '#e8b870', '#a86428', '#e0b070', '#c98a4a'].map((c) => paint(c, 0.25));
  tones.forEach((m, i) => stage.add(new THREE.SphereGeometry(P.r, 56, 8, 0, Math.PI * 2, (i * Math.PI) / 9, Math.PI / 9), m, globe));
  for (const [a, b, m] of [[1.32, 1.52, cream], [1.55, 1.8, stage.mat('#d8a860', { metal: true, rough: 0.3 })], [1.85, 2.02, teal]]) stage.add(turned([[P.r * a, -0.0006], [P.r * b, -0.0006], [P.r * b, 0.0006], [P.r * a, 0.0006], [P.r * a, -0.0006]], null, 110), m, saturn);
  const beads = stage.lamp(fuse(...Array.from({ length: 24 }, (_, i) => { const a = (i * Math.PI) / 12; return ball3(O + P.r * 2.05 * Math.cos(a), P.r * 2.05 * Math.sin(a), 0, 0.0017, { n: 8 }); })), [1, 0.66, 0.25], saturn, 0.8).level;

  // Robot de tôle : il dodeline, lève les bras au jackpot ; son antenne bat la seconde.
  const B = ROBOT, robot = stage.group(V(B.x, B.y, B.z + 0.0035));
  robot.scale.setScalar(0.92);
  stage.add(fuse(box(O - 0.0095, -0.005, 0, O - 0.002, 0.006, 0.004), box(O + 0.002, -0.005, 0, O + 0.0095, 0.006, 0.004), cyl(O - 0.0055, 0, 0.009, 0.0028, 0.0028, 0.012, { n: 16 }), cyl(O + 0.0055, 0, 0.009, 0.0028, 0.0028, 0.012, { n: 16 })), alu, robot);
  stage.add(plate([[O - 0.0125, -0.0085], [O + 0.0125, -0.0085], [O + 0.0125, 0.0085], [O - 0.0125, 0.0085]], 0.0145, 0.024, { bevel: 0.002 }), teal, robot);
  stage.add(fuse(box(O - 0.0085, -0.0095, 0.0225, O + 0.0085, -0.0084, 0.0345)), cream, robot);
  const dials = [[-0.005, [1, 0.25, 0.1]], [0, [1, 0.75, 0.2]], [0.005, [0.3, 1, 0.5]]].map(([u, c]) => stage.lamp(new THREE.SphereGeometry(0.0016, 12, 9).translate(u, 0.0315, 0.0096), c, robot, 0.3).level);
  stage.add(fuse(...Array.from({ length: 5 }, (_, i) => box(O - 0.007, -0.0101, 0.0238 + i * 0.0012, O + 0.007, -0.0094, 0.0243 + i * 0.0012))), dark, robot);
  const neck = stage.group(new THREE.Vector3(0, 0.0395, 0), robot);
  stage.add(fuse(cyl(O, 0, 0.0015, 0.0042, 0.0042, 0.004, { n: 18 })), steel, neck);
  stage.add(plate([[O - 0.0088, -0.0072], [O + 0.0088, -0.0072], [O + 0.0088, 0.0072], [O - 0.0088, 0.0072]], 0.0035, 0.0145, { bevel: 0.0022 }), alu, neck);
  const eyes = stage.lamp(fuse(...[-1, 1].map((s) => cyl(O + s * 0.0039, -0.0074, 0.0125, 0.0024, 0.0024, 0.0016, { axis: 'y', n: 18 }))), [1, 0.62, 0.15], neck, 1).level;
  stage.add(fuse(box(O - 0.0045, -0.0078, 0.0062, O + 0.0045, -0.007, 0.0082), tube([[O, 0, 0.018], [O, 0, 0.026]], 0.0006, { sides: 6 }), ...[-1, 1].map((s) => cyl(O + s * 0.0096, 0, 0.011, 0.003, 0.0022, 0.0022, { axis: 'x', n: 16 }))), orange, neck);
  const beacon = stage.lamp(new THREE.SphereGeometry(0.0021, 14, 10).translate(0, 0.0275, 0), [1, 0.15, 0.08], neck, 0.5).level;
  const arms = [-1, 1].map((s) => {
    const a = stage.group(new THREE.Vector3(s * 0.0146, 0.0345, 0), robot);
    stage.add(fuse(ball3(O, 0, 0, 0.0033, { n: 16 }), tube([[O, 0, 0], [O + s * 0.0012, -0.001, -0.0175]], 0.002, { sides: 12 }), ...[0.005, 0.009, 0.013].map((h) => hoop(O + s * 0.0005, 0, -h, 0.0023, 0.0005, 'z', { n: 16 }))), alu, a);
    stage.add(fuse(...[-1, 1].map((q) => tube([[O + s * 0.0012, -0.001, -0.0175], [O + s * 0.0012 + q * 0.0032, -0.001, -0.0205], [O + s * 0.0012 + q * 0.0018, -0.001, -0.0245]], 0.0009, { step: 0.001, sides: 7 }))), orange, a);
    return a;
  });
  let lift = 0;
  void ivory;
  // Dans la descente : la planète du médaillon s'ouvre, et c'est un néon de café qui luit entre les quartiers.
  const night = (d) => { d.disc(ORB.x, ORB.y, 0.06).fill('#0a1c3e'); orrery(d); };
  const print = printed(stage, ORB, 6, night, ['#4a0806', '#ff3a20']), open = hatchway(stage, ORB, { need: 6, hub: 0.0125, mats: print.mats, rim: steel }), light = lanterns(stage, BEACONS, BEACON, NIGHT);
  const choose = signs(stage, [[PAD.x - 0.014, 0.672, 0.118], [RAMPS.saturne[0][0] - 0.002, 0.672, 0.118], [RAMPS.trou[0][0] + 0.007, 0.672, 0.118]], 0.8);

  return (game, dt) => {
    open(game, dt);
    light(game, dt);
    choose(game, dt);
    print.heat.value = 0.4 + 0.25 * game.panels + 0.12 * Math.sin(stage.time * 2.4);
    const now = stage.time, off = game.tilted ? 0 : 1, inWell = game.playing.some((b) => !b.track && Math.hypot(b.x - WELL.x, b.y - WELL.y) < WELL.r1 && b.z > 0.02);
    const spin = stage.ease('spin', !off ? 0 : game.multi?.kind === 'horizon' ? 7 : inWell ? 9 : game.lockLit ? 2.6 : 0.9, 2.5);
    vortex.rotation.y -= dt * spin;
    const hot = game.wanted('trou') || inWell || game.multi?.kind === 'horizon' ? 1 : 0.35, pulse = 0.85 + 0.15 * Math.sin(now * 4);
    violet.value = off * stage.ease('violet', hot, 5) * pulse * 0.85;
    amber.value = off * stage.ease('amber', hot * 0.8, 5) * 0.8;
    throat.value = off * (0.4 + 0.9 * stage.show.violet);
    // Moteurs : une bouffée à chaque départ, un vol tenu pendant les multibilles.
    const puff = Math.exp(-Math.max(0, game.now - (game.launchAt ?? -9)) * 1.6), fly = game.over || !off ? 0 : game.multi ? 1 : 0;
    const want = fly * (0.03 + 0.006 * Math.sin(now * 2.1));
    lift += (want - lift) * (1 - Math.exp(-dt * 1.6));
    const thrust = Math.max(fly, puff > 0.02 && game.launchAt > 0 ? puff : 0);
    burn.value += (thrust * (3.2 + 0.7 * Math.sin(now * 53) + 0.5 * Math.sin(now * 37)) - burn.value) * (1 - Math.exp(-dt * 14));
    flame.scale.set(1, 0.55 + 0.45 * thrust + 0.06 * Math.sin(now * 61), 1);
    flame.visible = core.visible = burn.value > 0.03;
    craft.position.y = R.z + lift + 0.0007 * thrust * Math.sin(now * 70);
    craft.rotation.set(0.02 * fly * Math.sin(now * 1.7), 0, 0.02 * fly * Math.sin(now * 1.2));
    portholes.value = off * (0.55 + 0.4 * thrust);
    globe.rotation.y += dt * 0.35;
    saturn.rotation.z = -0.32 + 0.05 * Math.sin(now * 0.5);
    beads.value = off * (game.multi?.kind === 'anneaux' ? 0.4 + 1.1 * (Math.floor(now * 9) % 2) : 0.35 + 0.35 * (game.rings ?? 0));
    sky.level.value = off * 0.75 + 0.08;
    const joy = stage.ease('joy', game.now < game.burst || game.multi ? 1 : 0, 7), b = game.playing.find((o) => !o.held);
    neck.rotation.y = stage.ease('gaze', b ? Math.max(-0.9, Math.min(0.9, (b.x - B.x) * 3.5)) : 0.6 * Math.sin(now * 0.6), 4);
    neck.rotation.z = 0.09 * Math.sin(now * (2 + 4 * joy));
    arms.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.set(-0.35 * Math.sin(now * 2.2 + i * Math.PI) * (1 - joy), 0, s * (0.1 + joy * (2.5 + 0.3 * Math.sin(now * 13 + i * 2)))); });
    eyes.value = off * (0.7 + 0.6 * joy);
    beacon.value = off * (now % 1 < 0.14 ? 1.6 : 0.08);
    dials.forEach((l, i) => (l.value = off * (Math.sin(now * (3 + i * 1.7) + i) > 0 ? 0.9 : 0.12)));
    void t;
  };
}
