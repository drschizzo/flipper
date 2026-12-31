// Pièces mobiles de l'Opéra : le lustre et sa chaîne, le rideau, la barque, les tuyaux qui chantent, Erik à son clavier.
import * as THREE from 'three/webgpu';
import { uniform } from 'three/tsl';
import { AXIS, LANE, LEFT } from '../../kit/cabinet.js';
import { beamMaterial, glassMaterial } from '../../view/materials.js';
import { V, ball3, box, cyl, fuse, hoop, plate, slab, standing, tube, turned } from '../../view/geo.js';
import { signs } from '../../view/bonus.js';
import { hatchway, markers, printed } from '../../view/window.js';
import { rosace } from './art.js';
import { DOCK, LOGE, LUSTRE, ORGAN, PIPES, RAMPS, ROSE, STAGE, TRAP } from './plan.js';
import { FACADE, HANGER } from './look.js';

const O = AXIS, TAU = Math.PI * 2;

/** Touches de l'orgue et plaque de la loge. */
export function face(stage, g, s) {
  const w = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]);
  if (s.name.startsWith('tuyau')) {
    const i = +s.name.slice(-1) - 1;
    stage.add(slab(w, 0.026, 0.003), stage.mat('#f2e8d2', { rough: 0.16 }), g);
    // Bouche de tuyau en relief : la lèvre, et le biseau noir.
    const lip = [[O - 0.0052, -0.006], [O + 0.0052, -0.006], [O + 0.0052, 0.001], [O, 0.0092], [O - 0.0052, 0.001]];
    stage.add(standing(lip, -0.0014, 0.0014, { bevel: 0.0004 }), stage.brass, g).position.z = 0.0016;
    stage.add(box(O - 0.0042, -0.0024, -0.005, O + 0.0042, -0.0012, -0.0018), stage.dark, g).position.z = 0.0016;
    (stage.mouths ??= [])[i] = stage.lamp(ball3(O, -0.0022, 0.0026, 0.0017, { n: 12 }), [1, 0.72, 0.25], g, 0.2).level;
    stage.mouths[i].at = g.children.at(-1);
    g.children.at(-1).position.z += 0.0016;
    return true;
  }
  if (s.name !== 'loge') return false;
  stage.add(slab(w, 0.026, 0.003), stage.mat('#7d101c', { rough: 0.35 }), g);
  const put = (geo, m) => (stage.add(geo, m, g).position.z = 0.0018), a = w / 2 - 0.002;
  put(fuse(tube([[O - a, -0.0003, -0.0108], [O + a, -0.0003, -0.0108], [O + a, -0.0003, 0.0108], [O - a, -0.0003, 0.0108], [O - a, -0.0003, -0.0108]], 0.0009, { step: 0.002, sides: 7 }), hoop(O, -0.0004, 0, 0.0088, 0.0009, 'y', { n: 34 }), ...[-1, 1].map((e) => tube([[O + e * 0.0125, -0.0003, -0.006], [O + e * 0.0175, -0.0003, 0], [O + e * 0.0125, -0.0003, 0.006]], 0.0008, { step: 0.001, sides: 6 })),
    tube([[O + 0.003, -0.0006, 0.0052], [O - 0.0024, -0.0006, 0.0052], [O - 0.0028, -0.0006, 0.0008], [O + 0.0012, -0.0006, 0.0012], [O + 0.0032, -0.0006, -0.0018], [O + 0.0012, -0.0006, -0.0048], [O - 0.003, -0.0006, -0.004]], 0.00115, { step: 0.0008, sides: 8 })), stage.brass);
  return true;
}
/** Petits rats : une plaque de bois peinte, un rat de bronze qui se dresse. */
export function dropFace(stage, g, s, w) {
  stage.add(slab(w, 0.028, 0.0028).translate(0, 0.014, 0), stage.mat('#2c1c3a', { rough: 0.3 }), g);
  const put = (geo, m) => (stage.add(geo, m, g).position.z = 0.0014), e = s.index === 2 ? -1 : 1;
  put(fuse(tube([[O - w / 2 + 0.0012, -0.0003, 0.0015], [O + w / 2 - 0.0012, -0.0003, 0.0015], [O + w / 2 - 0.0012, -0.0003, 0.0265], [O - w / 2 + 0.0012, -0.0003, 0.0265], [O - w / 2 + 0.0012, -0.0003, 0.0015]], 0.0006, { step: 0.002, sides: 6 })), stage.brass);
  put(fuse(ball3(O, -0.0006, 0.0088, 0.0052, { sy: 0.5, sz: 1.15, n: 20 }), ball3(O + e * 0.0012, -0.0012, 0.0166, 0.0036, { sy: 0.6, n: 18 }), tube([[O + e * 0.002, -0.0022, 0.0168], [O + e * 0.0062, -0.0024, 0.0158]], (u) => 0.0024 * (1.1 - 0.75 * u), { step: 0.0008, sides: 9 }), ...[-0.0014, 0.0022].map((d) => ball3(O + e * d, -0.0012, 0.0206, 0.0017, { sy: 0.4, n: 12 })), tube([[O - e * 0.002, -0.0008, 0.0042], [O - e * 0.0062, -0.0008, 0.0046], [O - e * 0.007, -0.0008, 0.0096], [O - e * 0.0056, -0.0008, 0.013]], (u) => 0.0009 * (1.15 - 0.7 * u), { step: 0.0008, sides: 7 })), stage.mat('#b9a48c', { metal: true, rough: 0.32 }));
  put(ball3(O + e * 0.0024, -0.0034, 0.0176, 0.0007, { n: 8 }), stage.dark);
  return true;
}

/** Le fond : la salle obscure, ses balcons d'or, le plafond peint. */
function house(c, W, H) {
  const s = c.createLinearGradient(0, 0, 0, H);
  for (const [t, k] of [[0, '#2a070c'], [0.4, '#6a1420'], [0.75, '#a8522c'], [1, '#3a0c12']]) s.addColorStop(t, k);
  c.fillStyle = s; c.fillRect(0, 0, W, H);
  const glow = c.createRadialGradient(W / 2, H * 0.5, 0, W / 2, H * 0.5, W * 0.45); glow.addColorStop(0, 'rgba(255,214,130,.8)'); glow.addColorStop(1, 'rgba(255,140,60,0)'); c.fillStyle = glow; c.fillRect(0, 0, W, H);
  for (let j = 0; j < 5; j++) for (let i = 0; i < 26; i++) { const x = ((i + 0.5) / 26) * W, y = H * (0.2 + j * 0.16), w = W / 26 - 6; c.fillStyle = 'rgba(28,4,8,.8)'; c.beginPath(); c.arc(x, y, w / 2, Math.PI, 0); c.lineTo(x + w / 2, y + H * 0.055); c.lineTo(x - w / 2, y + H * 0.055); c.fill(); c.strokeStyle = 'rgba(240,190,100,.8)'; c.lineWidth = 2.4; c.stroke(); }
}

/** Couronne du lustre, dessinée autour de son centre. Les billes se posent dans trois coupes, à 0,036 du centre. */
function chandelier(stage, g) {
  const gold = stage.mat([0.95, 0.63, 0.22], { metal: true, rough: 0.16 }), at = (a, r, z) => [O + r * Math.cos(a), r * Math.sin(a), z], n = 12;
  const metal = [
    turned([[0.0016, 0.034], [0.0034, 0.031], [0.0018, 0.0275], [0.0052, 0.024], [0.0062, 0.02], [0.0026, 0.0165], [0.0026, 0.009], [0.0066, 0.005], [0.0078, 0], [0.0052, -0.006], [0.0022, -0.0095], [0.0034, -0.0125], [0, -0.0155]], null, 30),
    hoop(O, 0, 0.0002, 0.0415, 0.0017, 'z', { n: 84 }), hoop(O, 0, 0.0032, 0.0415, 0.0009, 'z', { n: 84 }), hoop(O, 0, -0.0095, 0.0245, 0.0013, 'z', { n: 60 }), hoop(O, 0, 0.0225, 0.0135, 0.001, 'z', { n: 40 }),
    hoop(O, 0, 0.034, 0.0036, 0.0011, 'x', { n: 24 }),
  ];
  for (let i = 0; i < 6; i++) { const a = ((i + 0.5) / 6) * TAU; metal.push(tube([at(a, 0.006, 0.002), at(a, 0.017, -0.0055), at(a, 0.03, -0.004), at(a, 0.041, 0.0012)], 0.0014, { step: 0.0015, sides: 8 }), tube([at(a, 0.004, 0.0215), at(a, 0.0135, 0.0225)], 0.0009, { sides: 6 })); }
  const candles = [], flames = [], drops = [], chains = [];
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * TAU, [x, y] = at(a, 0.0418, 0);
    if (i % 4 !== 3 && i % 4 !== 0) { candles.push(turned([[0.0016, 0.003], [0.0015, 0.0125], [0, 0.0125]], [x, y, 0], 10)); metal.push(turned([[0.0014, 0.0025], [0.0033, 0.0042], [0.0033, 0.005], [0.0016, 0.0048]], [x, y, 0], 14)); flames.push(turned([[0, 0.0126], [0.0014, 0.015], [0.0009, 0.0178], [0, 0.0205]], [x, y, 0], 10)); }
  }
  for (let i = 0; i < 3; i++) { const a = (i * TAU) / 3; metal.push(hoop(...at(a, 0.036, 0.0095), 0.0098, 0.0009, 'z', { n: 32 }), ...[0, 1, 2, 3].map((k) => { const b = (k * TAU) / 4 + a, c = at(a, 0.036, 0); return tube([[c[0], c[1], 0.004], [c[0] + 0.006 * Math.cos(b), c[1] + 0.006 * Math.sin(b), 0.0052], [c[0] + 0.0098 * Math.cos(b), c[1] + 0.0098 * Math.sin(b), 0.0095]], 0.0008, { step: 0.0012, sides: 6 }); })); }
  // Pampilles : gouttes facettées sous les trois couronnes, et guirlandes de perles de cristal.
  const drop = (x, y, z, r, h) => new THREE.ConeGeometry(r, h, 6, 1).rotateX(Math.PI).translate(x - O, z - h / 2, -y), tip = (x, y, z, r) => new THREE.ConeGeometry(r, r * 1.2, 6, 1).translate(x - O, z + r * 0.6, -y);
  for (const [r, z, k, q, h] of [[0.0415, -0.0032, 30, 0.0014, 0.0082], [0.0245, -0.0122, 20, 0.0013, 0.0075], [0.0135, 0.0205, 12, 0.0013, 0.006]]) for (let i = 0; i < k; i++) { const [x, y] = at((i / k) * TAU, r, 0); drops.push(drop(x, y, z, q, h), tip(x, y, z, q)); }
  drops.push(drop(O, 0, -0.0165, 0.0036, 0.009), tip(O, 0, -0.0165, 0.0036));
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; for (let k = 1; k < 9; k++) { const u = k / 9, sag = 0.0075 * Math.sin(Math.PI * u); chains.push(new THREE.OctahedronGeometry(0.00115).translate((0.0135 + 0.028 * u) * Math.cos(a), 0.0225 - 0.021 * u - sag, -(0.0135 + 0.028 * u) * Math.sin(a))); } }
  stage.add(fuse(...metal), gold, g);
  stage.add(fuse(...candles), stage.mat('#f4ead2', { rough: 0.4 }), g);
  const crystal = glassMaterial([1, 0.93, 0.8], { alpha: 0.24, glow: 0.3 });
  stage.add(fuse(...drops, ...chains), crystal, g).renderOrder = 6;
  return stage.lamp(fuse(...flames), [1, 0.62, 0.24], g, 1.4).level;
}

/** La barque : bordé de bois sombre, fer de proue, fanal. Longue de 5 cm, la bille s'assied au milieu. */
function skiff(stage, g) {
  const rings = 26, seg = 14, pos = [], idx = [], L = 0.029;
  for (let i = 0; i <= rings; i++) { const u = (i / rings) * 2 - 1, w = 0.0172 * Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 2.6)) + 0.0004, h = 0.0092 + 0.0085 * u ** 4; for (let j = 0; j <= seg; j++) { const a = Math.PI * (j / seg), s = Math.sin(a); pos.push(L * u, 0.0006 + h * (1 - s ** 0.45), -w * Math.cos(a) * (0.72 + 0.28 * (1 - s))); if (i < rings && j < seg) { const q = i * (seg + 1) + j; idx.push(q, q + 1, q + seg + 1, q + 1, q + seg + 2, q + seg + 1); } } }
  const hull = new THREE.BufferGeometry(); hull.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); hull.setIndex(idx); hull.computeVertexNormals();
  hull.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  const wood = stage.mat('#2c1a12', { rough: 0.28 }); wood.side = THREE.DoubleSide;
  stage.add(hull, wood, g);
  const edge = (s) => Array.from({ length: 25 }, (_, i) => { const u = (i / 24) * 2 - 1; return [O + L * u, s * (0.0172 * Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 2.6)) + 0.0004), 0.0098 + 0.0085 * u ** 4]; });
  stage.add(fuse(tube(edge(1), 0.0011, { step: 0.002, sides: 8 }), tube(edge(-1), 0.0011, { step: 0.002, sides: 8 }), tube([[O + 0.0285, 0, 0.01], [O + 0.0335, 0, 0.018], [O + 0.0325, 0, 0.026], [O + 0.0365, 0, 0.0295]], 0.0013, { step: 0.001, sides: 8 }), hoop(O + 0.0338, 0, 0.0185, 0.0033, 0.0006, 'x', { n: 18 }), tube([[O - 0.0285, 0, 0.0175], [O - 0.0325, 0, 0.026]], 0.0012, { sides: 8 })), stage.brass, g);
  return stage.lamp(ball3(O + 0.0372, 0, 0.0262, 0.0027, { n: 14 }), [1, 0.62, 0.22], g, 1).level;
}

/** Erik : de dos, à son clavier ; il se retourne quand on le cherche. */
function phantom(stage, g) {
  const black = stage.mat('#0e0a0e', { rough: 0.55 }), wine = stage.mat('#5a0c16', { rough: 0.5 }), bone = stage.mat('#e8d8b4', { rough: 0.35 });
  stage.add(fuse(turned([[0.0175, 0], [0.015, 0.012], [0.0118, 0.026], [0.0128, 0.033], [0.0075, 0.0385], [0, 0.0392]], null, 40)), black, g);
  stage.add(fuse(turned([[0.0132, 0.0335], [0.0124, 0.0372], [0.0092, 0.0412], [0.0078, 0.0412], [0.0104, 0.0368]], null, 40)), wine, g);
  const head = stage.group(new THREE.Vector3(0, 0.0395, 0), g);
  stage.add(fuse(ball3(O, 0, 0.0072, 0.0072, { sx: 0.92, sz: 1.08, n: 24 }), ball3(O, -0.0018, 0.0016, 0.0047, { sx: 0.84, n: 18 })), bone, head);
  stage.add(fuse(...[-1, 1].map((s) => ball3(O + s * 0.0027, -0.0058, 0.0072, 0.0021, { sy: 0.7, n: 14 })), ball3(O, -0.0067, 0.0042, 0.0011, { n: 10 }), ...[-2, -1, 0, 1, 2].map((i) => box(O + i * 0.0011 - 0.0002, -0.0067, -0.0006, O + i * 0.0011 + 0.0002, -0.0052, 0.0016)), turned([[0.0125, 0.0112], [0.0128, 0.0122], [0.0077, 0.0128], [0.0074, 0.0245], [0, 0.025]], null, 40)), black, head);
  stage.add(turned([[0.0079, 0.0128], [0.0078, 0.0152]], null, 36), wine, head);
  const eyes = stage.lamp(fuse(...[-1, 1].map((s) => ball3(O + s * 0.0027, -0.0074, 0.0072, 0.0007, { n: 8 }))), [1, 0.5, 0.1], head, 0).level;
  const arms = [-1, 1].map((s) => { const a = stage.group(new THREE.Vector3(s * 0.011, 0.0335, 0), g); stage.add(fuse(tube([[O, 0, 0], [O + s * 0.0065, 0.002, -0.009], [O + s * 0.0045, 0.0145, -0.0085]], (u) => 0.0046 - 0.0018 * u, { step: 0.0015, sides: 12 })), black, a); stage.add(ball3(O + s * 0.0044, 0.016, -0.0085, 0.0024, { n: 12 }), bone, a); return a; });
  return { head, eyes, arms };
}

const LIGHTS = [['orbite-g', 0.034, 0.672], ['barque', DOCK[0], 0.652, 0, 0.018], ['escalier', RAMPS.escalier[0][0], 0.634], ['scene', STAGE.x, 0.684, 0, 0.026], ['cintres', RAMPS.cintres[0][0], 0.634], ['orbite-d', 0.5265, 0.672]];
const SMALL = [['trappe', TRAP.x, 0.65, 0, 0.02], ['rideau', STAGE.x, 0.684, 0, 0.014], ['loge', LOGE.x - 0.012, 0.505, 0, 0.012], ['orgue', ORGAN.x + 0.018, ORGAN.y, 0, 0.012], ['rat', TRAP.x, 0.642, 0, 0.012], ['tourniquet', 0.5265, 0.745]];

export function live(stage) {
  const t = stage.table, { brass, dark } = stage, w = LANE.right - LEFT - 0.004;
  const back = stage.panel(w, 0.246, house, { px: 1400, level: 0.45 });
  back.mesh.position.copy(V(LEFT + 0.002 + w / 2, 1.4325, 0.161));

  // Le grand jeu : tuyaux d'étain, une bouche allumée par note.
  const tin = stage.mat([0.8, 0.74, 0.62], { metal: true, rough: 0.2 });
  stage.add(fuse(...FACADE.flatMap(([x, y, z, r, h]) => [turned([[r * 0.32, 0], [r, 0.018], [r, h], [r * 0.86, h], [r * 0.86, h - 0.004], [0, h - 0.004]], [x, y, z], 22), standing([[x - r * 0.5, z + 0.03], [x + r * 0.5, z + 0.03], [x, z + 0.03 + r * 1.9]], y - r * 1.02, 0.0008, { bevel: 0.0002 })])), tin);
  stage.add(fuse(...FACADE.map(([x, y, z, r]) => box(x - r * 0.62, y - r * 1.02, z + 0.0225, x + r * 0.62, y - r * 0.6, z + 0.0285))), dark);
  const chant = PIPES.map((_, i) => stage.lamp(fuse(...FACADE.filter((f) => f[5] === i).map(([x, y, z, r]) => box(x - r * 0.52, y - r * 1.08, z + 0.0235, x + r * 0.52, y - r * 0.98, z + 0.0272))), [1, 0.7, 0.26], undefined, 0.15).level);

  // Erik à la console.
  const bench = stage.group(V(O, 1.316, 0.0505)), erik = phantom(stage, bench);
  bench.scale.setScalar(1.45);

  // Le lustre, sa chaîne, son halo.
  const lus = t.lustre, hang = stage.group(V(LUSTRE.x, LUSTRE.y, LUSTRE.z[0])), wheel = stage.group(new THREE.Vector3(), hang), flames = chandelier(stage, wheel);
  const link = Array.from({ length: 26 }, (_, i) => stage.add(hoop(O, 0, 0, 0.0021, 0.0007, i % 2 ? 'x' : 'y', { n: 14 }), brass));
  const halo = uniform(0), beam = stage.add(new THREE.ConeGeometry(0.075, 0.12, 40, 1, true).translate(0, -0.072, 0), beamMaterial(halo, [1.5, 0.95, 0.42]), hang);
  beam.renderOrder = 8;

  // Le rideau : velours plissé, frange d'or ; il se lève en se tassant sous le lambrequin.
  const S = STAGE, half = S.half - 0.002, H = 0.0505, folds = new THREE.PlaneGeometry(2 * half, H, 96, 10).translate(0, -H / 2, 0), P = folds.attributes.position;
  for (let i = 0; i < P.count; i++) { const v = -P.getY(i) / H; P.setZ(i, 0.0021 * (0.7 + 0.3 * v) * Math.sin((P.getX(i) / half) * 25)); }
  folds.computeVertexNormals();
  const velvet = stage.mat('#9c1424', { rough: 0.72 }); velvet.side = THREE.DoubleSide;
  const cloth = stage.group(V(S.x, S.curtain, 0.0512)); stage.add(folds, velvet, cloth);
  stage.add(fuse(tube(Array.from({ length: 60 }, (_, i) => { const x = -half + (2 * half * i) / 59; return [O + x, -0.0021 * Math.sin((x / half) * 25), -H + 0.0024]; }), 0.0013, { step: 0.001, sides: 7 }), tube(Array.from({ length: 60 }, (_, i) => { const x = -half + (2 * half * i) / 59; return [O + x, -0.0021 * Math.sin((x / half) * 25), -H + 0.0062]; }), 0.0007, { step: 0.001, sides: 6 })), brass, cloth);
  const spot = uniform(0), cone = stage.add(new THREE.ConeGeometry(0.028, 0.062, 36, 1, true).translate(0, 0.031, 0), beamMaterial(spot, [1.6, 1.2, 0.7]));
  cone.position.copy(V(S.x, S.y - 0.014, 0.001)); cone.renderOrder = 7;

  // La barque.
  const ferry = stage.group(V(...DOCK, 0)), lantern = skiff(stage, ferry);
  let yaw = Math.PI / 2, knock = 0;

  const print = printed(stage, ROSE, 6, rosace, ['#3a0610', '#ffb040']), open = hatchway(stage, ROSE, { need: 6, hub: 0.0125, mats: print.mats, rim: brass }), light = markers(stage, [...LIGHTS, ...SMALL]);
  const choose = signs(stage, [[DOCK[0], 0.607], [RAMPS.escalier[0][0], 0.607], [RAMPS.cintres[0][0], 0.607]]);

  return (game, dt) => {
    open(game, dt);
    light(game, dt);
    choose(game, dt);
    print.heat.value = 0.4 + 0.25 * game.panels + 0.12 * Math.sin(stage.time * 2.4);
    const now = stage.time, off = game.tilted ? 0 : 1, wild = game.multi || game.mode?.final;
    // Lustre.
    hang.position.y = lus.z;
    hang.rotation.set(lus.tilt * 0.6, 0, lus.tilt);
    wheel.rotation.y = lus.turn;
    flames.value = off * (1.1 + 0.12 * Math.sin(now * 13) * Math.sin(now * 7.3) + 0.35 * lus.notch + (lus.state === 'pose' ? 1.1 : 0) + 1.2 * lus.hit);
    halo.value = off * stage.ease('halo', (game.wanted?.('escalier') && game.lockLit ? 0.2 : 0.07) + 0.06 * lus.notch, 3);
    beam.visible = lus.state === 'haut';
    const top = HANGER[2] + 0.001, foot = lus.z + 0.0365, slack = lus.state === 'chute' || lus.state === 'pose';
    link.forEach((m, i) => { const z = foot + i * 0.0033; m.visible = z < top; m.position.set(LUSTRE.x - O + (slack ? 0.0022 * Math.sin(i * 0.9 + now * 3) : lus.tilt * -0.4 * (z - foot)), z, -LUSTRE.y); });
    // Rideau : le rideau physique s'abaisse, celui-ci monte ; les coups le creusent.
    const o = 1 - t.curtain.rise, k = o * o * (3 - 2 * o);
    if ((game.knocks ?? 0) !== knock) { knock = game.knocks ?? 0; stage.show.punch = 1; }
    const punch = stage.ease('punch', 0, 6);
    cloth.scale.set(1, 1 - 0.8 * k, 1 + 1.1 * k + 0.9 * punch * Math.abs(Math.sin(now * 26)));
    cloth.rotation.x = -0.12 * punch * Math.sin(now * 26);
    spot.value = off * stage.ease('spot', k * (game.wanted?.('scene') ? 0.36 : 0.14), 4);
    // Barque : elle suit sa route, tangue, revient à reculons.
    const b = t.boat, [x, y] = b.at(), [x1, y1] = b.at(Math.min(1, b.s + 0.04)), [x0, y0] = b.at(Math.max(0, b.s - 0.04)), want = Math.atan2(y1 - y0, x1 - x0);
    yaw += (want - yaw) * (1 - Math.exp(-dt * 9));
    ferry.position.set(x - O, 0.0004 + 0.0004 * Math.sin(now * 2.1), -y);
    ferry.rotation.set(0.035 * Math.sin(now * 1.7), yaw, 0, 'YXZ');
    lantern.value = off * (0.9 + 0.25 * Math.sin(now * 11) + (b.ball ? 1.2 : 0));
    // Tuyaux : ceux du flanc et leurs grands frères du fond.
    const organ = t.organ;
    PIPES.forEach((_, i) => { const v = organ.voice[i], call = organ.out && organ.goal === i ? 0.7 + 0.6 * Math.sin(now * 9) : 0; chant[i].value = off * (0.12 + 3 * v + 0.8 * call + (wild ? 0.6 + 0.6 * Math.sin(now * 8 + i * 1.3) : 0)); if (stage.mouths?.[i]) stage.mouths[i].value = off * (0.15 + 3 * v + 1.6 * call); });
    // Erik joue ; il se retourne quand on l'affronte ou qu'une multibille éclate.
    const seen = game.guard || game.boss || game.mode?.final || game.multi?.kind === 'lustre' ? 1 : 0, turn = stage.ease('turn', seen, 2.4), play = stage.ease('play', organ.out || wild ? 1 : 0.18, 3);
    bench.rotation.y = Math.PI * (1 - turn);
    erik.head.rotation.set(0.12 * play * Math.sin(now * 3.1), 0.25 * Math.sin(now * 0.7), 0);
    erik.eyes.value = off * (0.2 + 2.4 * turn);
    erik.arms.forEach((a, i) => (a.rotation.x = -0.25 * play * Math.max(0, Math.sin(now * (6 + i) + i * 2)) - 0.9 * turn * (i ? 0.7 + 0.2 * Math.sin(now * 2) : 0.2)));
  };
}
void cyl; void plate;
