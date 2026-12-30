// Pièces mobiles de l'Automate : balancier, aiguilles, rouages, cœur, et l'écrivain lui-même.
import * as THREE from 'three/webgpu';
import { AXIS } from '../../kit/cabinet.js';
import { V, ball3, box, cyl, fuse, gearOutline, hoop, plate, tube, turned } from '../../view/geo.js';
import { FIGURE } from './look.js';
import { signs } from '../../view/bonus.js';
import { hatchway, lanterns } from '../../view/window.js';
import { CLOCK, GEAR, HEART, PENDULUM, RAMPS } from './plan.js';

const O = AXIS;
/** Cloche en relief sur les cibles de l'étage. */
export function face(stage, g, s) {
  if (!s.name.startsWith('cloche')) return false;
  stage.add(new THREE.BoxGeometry(0.025, 0.026, 0.003), stage.mat('#0d4a3a', { rough: 0.2 }), g);
  const bell = stage.add(turned([[0.0088, -0.0085], [0.0076, -0.0055], [0.0058, 0.002], [0.003, 0.0065], [0, 0.0072]], null, 24), stage.brass, g);
  bell.position.z = 0.005;
  stage.add(new THREE.SphereGeometry(0.002, 12, 8).translate(0, -0.0095, 0.005), stage.steel, g);
  return true;
}
/** Tête de goupille, ou petit rouage. */
export function dropFace(stage, g, s, w) {
  const wood = (stage.oak ??= stage.mat('#6a3218', { rough: 0.35 }));
  stage.add(new THREE.BoxGeometry(w, 0.028, 0.003).translate(0, 0.014, 0), s.bank === 'goupille' ? wood : stage.ivory, g);
  if (s.bank === 'goupille') stage.add(new THREE.SphereGeometry(0.0068, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, 0.6).translate(0, 0.0165, 0.0014), stage.brass, g);
  else stage.add(plate(gearOutline(O, 0, 0.0082, 11, 0.0019), 0, 0.0012, { bevel: 0.0002, holes: [{ x: O, y: 0, r: 0.0024 }] }).rotateX(Math.PI / 2).translate(0, 0.016, 0.0014), stage.brass, g);
  return true;
}
const wheelShape = (r, n, h, spokes = 5) => {
  const holes = Array.from({ length: spokes }, (_, i) => { const a = (i / spokes) * Math.PI * 2; return { x: O + r * 0.52 * Math.cos(a), y: r * 0.52 * Math.sin(a), r: r * 0.2 }; });
  return fuse(plate(gearOutline(O, 0, r, n, Math.min(0.006, r * 0.12)), 0, h, { bevel: h * 0.15, holes }), turned([[r * 0.17, h], [r * 0.16, h * 1.7], [r * 0.06, h * 1.9], [0, h * 1.9]], null, 24));
};

/** Le cadran d'émail, comme sur le plateau, mais posé sur quatre quartiers mobiles. */
function dial() {
  const c = document.createElement('canvas'), N = (c.width = c.height = 1024), g = c.getContext('2d'), k = N / 2 / CLOCK.r;
  g.translate(N / 2, N / 2);
  const disc = (r, color) => { g.beginPath(); g.arc(0, 0, r * k, 0, 7); g.fillStyle = color; g.fill(); };
  g.fillStyle = '#f3ead0'; g.fillRect(-N, -N, 2 * N, 2 * N);
  g.strokeStyle = '#d19a3f'; g.lineWidth = 7;
  g.beginPath(); g.arc(0, 0, 0.0365 * k, 0, 7); g.stroke();
  g.fillStyle = '#12241e'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${0.0112 * k}px Didot, "Bodoni 72", Georgia, serif`;
  ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((s, i) => { g.save(); g.rotate((i * Math.PI) / 6); g.fillText(s, 0, -0.0463 * k); g.restore(); });
  disc(0.023, '#d19a3f'); disc(0.022, '#0d4a3a');
  // Les coupes entre les quarts d'heure.
  g.strokeStyle = 'rgba(18,36,30,.75)'; g.lineWidth = 5;
  g.beginPath(); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; g.moveTo(0, 0); g.lineTo(N * Math.cos(a), N * Math.sin(a)); } g.stroke();
  const map = new THREE.CanvasTexture(c);
  Object.assign(map, { colorSpace: THREE.SRGBColorSpace, anisotropy: 8 });
  return map;
}
/** Un globe orange par grand tir : [tir, x, y, demi-largeur de l'arceau]. */
const GLOBES = [['orbite-g', 0.034, 0.672], ['escalier', RAMPS.escalier[0][0], 0.634], ['coeur', O, 0.69, 0.045], ['chaine', RAMPS.chaine[0][0], 0.634], ['orbite-d', 0.5265, 0.672]];
const GLOBE = Array.from({ length: 11 }, (_, i) => { const a = -1.25 + (i * 2.5) / 10; return [0.0128 * Math.cos(a), 0.0495 + 0.0128 * Math.sin(a)]; });

/** Et la nuit : les petits tirs. */
const NIGHT = [['cible-g', AXIS - 0.188, 0.652, 0, 0.006], ['goupille', AXIS - 0.095, 0.765, 0.04], ['passe', AXIS + 0.08, 0.7], ['captif', AXIS + 0.1935, 0.66, 0, 0.018], ['rouage', 0.0165, 0.495, 0, 0.012]];
export function live(stage) {
  const t = stage.table, { steel, brass, dark, ivory } = stage;
  const paint = (c, rough = 0.2) => stage.mat(c, { rough }), metal = (c, rough = 0.22) => stage.mat(c, { metal: true, rough });
  const green = paint('#0d4a3a'), wax = paint('#e9c7a8', 0.42), black = paint('#0d0d10', 0.25), copper = metal('#c8693a');

  // Balancier : tige compensée et lentille.
  const P = PENDULUM, L = P.top - 0.022, rod = stage.group(V(P.x, P.y, P.top));
  stage.add(fuse(...[-0.004, 0.004].map((u) => tube([[O + u, 0, -0.004], [O + u, 0, -L + 0.012]], 0.0011, { sides: 8 })), tube([[O, 0, 0], [O, 0, -L]], 0.0014, { sides: 8 })), steel, rod);
  stage.add(fuse(cyl(O, 0, -0.045, 0.0068, 0.0068, 0.003, { n: 16 }), cyl(O, 0, -0.1, 0.0068, 0.0068, 0.003, { n: 16 }), cyl(O, 0, -0.006, 0.0068, 0.0068, 0.0035, { n: 16 })), copper, rod);
  stage.add(new THREE.SphereGeometry(0.019, 40, 24).scale(1, 1, 0.42).translate(0, -L, 0), brass, rod);
  stage.add(fuse(hoop(O, 0, -L, 0.019, 0.0013, 'y'), cyl(O, 0, -L - 0.019, 0.0032, 0.0012, 0.006, { n: 14 })), steel, rod);
  stage.add(fuse(cyl(O, 0, -L, P.r * 0.72, P.r * 0.72, 0.022, { n: 26 })), copper, rod);

  // Horloge : deux aiguilles affleurantes, un axe.
  const hand = (l, w) => plate([[O - w * 0.6, -0.007], [O + w * 0.6, -0.007], [O + w * 0.55, l * 0.55], [O + w * 1.7, l * 0.68], [O, l], [O - w * 1.7, l * 0.68], [O - w * 0.55, l * 0.55]], 0, 0.0005, { bevel: 0.0001 });
  const at = V(CLOCK.x, CLOCK.y, 0.0004);
  const big = stage.group(at.clone()), small = stage.group(at.clone());
  stage.add(hand(0.052, 0.0024), stage.mat('#101820', { metal: true, rough: 0.3 }), big);
  stage.add(hand(0.034, 0.0031), stage.mat('#7c1f1c', { rough: 0.25 }), small);
  const pin = stage.group(at.clone());
  stage.add(turned([[0.0055, 0.0005], [0.005, 0.0009], [0, 0.001]], null, 24), brass, pin);
  // Dans la descente : le cadran s'ouvre par quarts d'heure sur la table du dessous.
  const open = hatchway(stage, CLOCK, { hub: 0.0175, mats: [stage.mat('#f3ead0', { rough: 0.16, map: dial() })] }), light = lanterns(stage, GLOBES, GLOBE, NIGHT);
  const choose = signs(stage, [[RAMPS.escalier[0][0] - 0.004, 0.66, 0.112], [O, 0.7, 0.135], [RAMPS.chaine[0][0] + 0.004, 0.66, 0.112]], 0.86);

  // Engrenage à fleur de plateau, et rouages du fond et du flanc.
  const gear = stage.group(V(GEAR.x, GEAR.y, 0));
  stage.add(fuse(turned([[GEAR.r, 0.0003], [0, 0.0003]], null, 72)), copper, gear);
  stage.add(plate(gearOutline(O, 0, GEAR.r * 0.93, 26, 0.003), 0.0003, 0.0004, { bevel: 0.0001, holes: Array.from({ length: 6 }, (_, i) => ({ x: O + 0.021 * Math.cos(i * 1.0472), y: 0.021 * Math.sin(i * 1.0472), r: 0.0082 })) }), brass, gear);
  const train = [];
  const mesh = (x, y, z, r, n, h, m, ratio, up = false) => {
    const g = stage.group(V(x, y, z)), s = stage.group(new THREE.Vector3(), g);
    if (up) g.rotation.x = Math.PI / 2; // debout, face au joueur
    stage.add(wheelShape(r, n, h, r > 0.03 ? 6 : 5), m, s);
    train.push({ s, ratio });
  };
  mesh(O - 0.196, 1.418, 0.135, 0.068, 36, 0.007, brass, 1, true); mesh(O - 0.108, 1.412, 0.1, 0.031, 16, 0.006, steel, -36 / 16, true); mesh(O - 0.155, 1.41, 0.232, 0.04, 21, 0.006, copper, -36 / 21, true);
  mesh(O + 0.236, 1.418, 0.15, 0.062, 33, 0.007, copper, -1, true); mesh(O + 0.163, 1.412, 0.092, 0.036, 19, 0.006, brass, 33 / 19, true); mesh(O + 0.176, 1.41, 0.232, 0.036, 19, 0.006, steel, 33 / 19, true);
  mesh(O + 0.199, 0.79, 0.042, 0.021, 18, 0.004, brass, 1.4); mesh(O + 0.206, 0.826, 0.042, 0.0165, 14, 0.004, steel, (-1.4 * 18) / 14); mesh(O + 0.19, 0.75, 0.042, 0.021, 18, 0.004, copper, -1.4);

  // Le cœur : un rubis serti derrière le trou.
  const ruby = new THREE.SphereGeometry(0.0145, 32, 22), p = ruby.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setXYZ(i, x * 1.12, y + Math.abs(x) * 0.62 - 0.0045, p.getZ(i) * 0.55); }
  ruby.computeVertexNormals();
  const heart = stage.lamp(ruby, [1, 0.03, 0.08], undefined, 0.5);
  heart.mesh.position.copy(V(HEART.x, HEART.y + 0.041, 0.046));

  // L'écrivain : tête de cire, yeux de verre, moustache, haut-de-forme, bras à la plume.
  const F = FIGURE, head = stage.group(V(F.x, F.y - 0.002, F.z + 0.138));
  const skull = new THREE.SphereGeometry(0.021, 40, 30), q = skull.attributes.position;
  for (let i = 0; i < q.count; i++) {
    let [x, y, z] = [q.getX(i), q.getY(i), q.getZ(i)];
    const front = Math.max(0, z / 0.021), nose = Math.exp(-((x / 0.0035) ** 2) - ((y + 0.001) / 0.006) ** 2) * 0.0055 * front, brow = Math.exp(-(((Math.abs(x) - 0.0075) / 0.006) ** 2) - ((y - 0.0055) / 0.0028) ** 2) * 0.0018 * front, sock = Math.exp(-(((Math.abs(x) - 0.0078) / 0.0045) ** 2) - ((y - 0.001) / 0.0035) ** 2) * 0.003 * front;
    const chin = y < 0 ? 1 - 0.28 * (y / 0.021) ** 2 : 1;
    q.setXYZ(i, x * 0.86 * chin, y * 1.16, z * 0.93 + nose + brow - sock);
  }
  skull.computeVertexNormals();
  stage.add(skull.translate(0, 0.022, 0), wax, head);
  stage.add(fuse(cyl(O, 0, -0.001, 0.0095, 0.0088, 0.014, { n: 20 })), ivory, head);
  const eyes = [-1, 1].map((s) => { const e = stage.group(new THREE.Vector3(s * 0.0074, 0.0232, 0.0147), head); stage.add(new THREE.SphereGeometry(0.0037, 20, 14), paint('#f4f1ea', 0.05), e); return stage.lamp(new THREE.SphereGeometry(0.0018, 14, 10).translate(0, 0, 0.0027), [0.2, 1, 0.65], e, 0.25).level; });
  const eyeGroups = head.children.filter((c) => c.isGroup);
  for (const s of [-1, 1]) {
    stage.add(tube([new THREE.Vector3(0, 0.0128, 0.0208), new THREE.Vector3(s * 0.006, 0.0126, 0.0202), new THREE.Vector3(s * 0.0112, 0.0148, 0.0162), new THREE.Vector3(s * 0.0125, 0.0178, 0.0148)], (u) => 0.0019 * (1.15 - u), { step: 0.0012, sides: 9 }), black, head);
    stage.add(new THREE.SphereGeometry(0.0048, 16, 12).scale(0.5, 1, 0.8).translate(s * 0.018, 0.022, 0.0005), wax, head);
    stage.add(new THREE.SphereGeometry(0.0055, 16, 12).scale(0.5, 1.6, 1).translate(s * 0.0168, 0.0305, 0.0002), black, head);
  }
  const jaw = stage.add(new THREE.BoxGeometry(0.0085, 0.003, 0.004).translate(0, 0.0078, 0.0168), paint('#a34a3e', 0.4), head);
  const hat = stage.group(new THREE.Vector3(0, 0.038, 0), head);
  stage.add(fuse(turned([[0.0285, 0], [0.029, 0.001], [0.0282, 0.002], [0.0186, 0.0025], [0.0178, 0.012], [0.0186, 0.034], [0.0192, 0.037], [0.0182, 0.0378], [0, 0.0378]], null, 44)), black, hat);
  stage.add(turned([[0.0186, 0.003], [0.01825, 0.0085]], null, 44), paint('#8c1f22'), hat);
  const shoulder = stage.group(V(F.x + 0.0425, F.y, F.z + 0.114));
  stage.add(tube([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.012, -0.024, 0.006)], (u) => 0.0108 - 0.0015 * u, { step: 0.004, sides: 14 }), green, shoulder);
  const elbow = stage.group(new THREE.Vector3(0.012, -0.024, 0.006), shoulder);
  stage.add(new THREE.SphereGeometry(0.0094, 18, 14), green, elbow);
  stage.add(tube([new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.016, -0.02, 0.03)], (u) => 0.0092 - 0.0022 * u, { step: 0.004, sides: 14 }), green, elbow);
  stage.add(new THREE.SphereGeometry(0.0066, 18, 14).scale(1, 0.8, 1.2).translate(-0.02, -0.0235, 0.036), wax, elbow);
  stage.add(tube([new THREE.Vector3(-0.022, -0.034, 0.04), new THREE.Vector3(-0.0185, -0.01, 0.041), new THREE.Vector3(-0.007, 0.018, 0.038)], (u) => (u < 0.35 ? 0.0007 : 0.0026 * Math.sin(Math.PI * Math.min(1, (u - 0.3) / 0.72)) + 0.0005), { step: 0.002, sides: 8 }), ivory, elbow);
  let hour = 0, turn = 0;
  void box; void ball3; void dark; void jaw;

  return (game, dt) => {
    const now = stage.time, bob = t.bob;
    open(game, dt);
    light(game, dt);
    choose(game, dt);
    // Cadran ouvert : plus rien ne barre le puits.
    const hands = stage.ease('aiguilles', game.nested && game.panels >= game.hatch.need ? 0 : 1, 6);
    for (const g of [big, small, pin]) { g.visible = hands > 0.02; g.scale.setScalar(Math.max(0.02, hands)); g.position.y = at.y + (game.nested ? 0.0007 : 0); }
    rod.rotation.z = Math.asin(Math.max(-0.5, Math.min(0.5, (bob.x - P.x) / L)));
    gear.rotation.y = t.gear.angle;
    turn += dt * stage.ease('train', game.tilted ? 0 : game.multi ? 1.6 : 0.45, 1.5);
    for (const { s, ratio } of train) s.rotation.y = turn * ratio;
    // L'aiguille avance d'un cran par tir ; à midi elle s'affole.
    const goal = game.multi?.kind === 'midi' ? hour + dt * 9 : (game.hour ?? 0);
    hour += (goal - hour) * (game.multi?.kind === 'midi' ? 1 : 1 - Math.exp(-dt * 7));
    if (hour > 24) hour -= 12;
    small.rotation.y = (-hour * Math.PI) / 6;
    big.rotation.y = -hour * Math.PI * 2;
    const beat = Math.max(0, Math.sin(now * 5.2)) ** 6, hot = game.wanted('coeur') || t.hole.coeur.balls.length;
    heart.level.value = game.tilted ? 0.02 : (hot ? 0.8 : 0.3) + (hot ? 1.3 : 0.5) * beat;
    heart.mesh.scale.setScalar(1 + 0.07 * beat);
    // Il écrit ; quand on gagne, il relève la tête et soulève son chapeau.
    const bow = stage.ease('bow', game.now < Math.max(game.bow ?? 0, game.burst ?? 0) || game.mode?.final ? 1 : 0, 5);
    const b = game.playing.find((o) => !o.held), look = b ? (b.x - F.x) * 1.6 : 0.3 * Math.sin(now * 0.4);
    head.rotation.set(0.3 * (1 - bow) - 0.05 + 0.03 * Math.sin(now * 1.1), stage.ease('look', Math.max(-0.6, Math.min(0.6, look)), 5) * (0.35 + 0.65 * bow), 0.05 * Math.sin(now * 0.7));
    hat.position.y = 0.038 + 0.02 * bow * (0.6 + 0.4 * Math.sin(now * 6));
    hat.rotation.z = -0.35 * bow;
    eyeGroups.forEach((e) => (e.rotation.y = stage.show.look * 0.5));
    for (const e of eyes) e.value = game.mode?.final || game.multi ? 1.4 : 0.35 + 0.5 * bow;
    const write = (1 - bow) * (game.tilted ? 0 : 1);
    shoulder.rotation.set(-0.6 * bow + 0.05 * write * Math.sin(now * 7), 0.12 * write * Math.sin(now * 1.3), 0.6 * bow);
    elbow.rotation.set(-1.1 * bow, 0.12 * write * Math.sin(now * 9.1), 0.04 * write * Math.sin(now * 13));
  };
}
