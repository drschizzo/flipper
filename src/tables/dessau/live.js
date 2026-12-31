// Pièces mobiles de Dessau : la ligne en équilibre et son cercle, les notes pendues, l'arc, la grille, les trois formes, le
// carré, et au fond la grande composition : huit pièces suspendues qui changent de place à chaque grand tir.
import * as THREE from 'three/webgpu';
import { uniform, vec3 } from 'three/tsl';
import { AXIS, LANE, LEFT, X } from '../../kit/cabinet.js';
import { glassMaterial } from '../../view/materials.js';
import { V, ball3, box, fuse, hoop, plate, standing, tube, turned } from '../../view/geo.js';
import { signs } from '../../view/bonus.js';
import { hatchway, markers, printed } from '../../view/window.js';
import { BLUE, INK, ORANGE, PAPER, PINK, RED, SKY, VIOLET, YELLOW, dot } from './art.js';
import { ARC, BEAM, DOT, FORMS, GRID, NOTES, POINT, RAMPS, SQUARE } from './plan.js';

const O = AXIS, TAU = Math.PI * 2;
const cloth = (paint, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.generateMipmaps = true; return t; };
/** Damier, sur un canevas. */
const squares = (n, m, colors) => (c, w, h) => { for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { c.fillStyle = colors[(i + j) % 2 ? 1 + ((i * 5 + j * 3) % (colors.length - 1)) : 0]; c.fillRect((i * w) / n, (j * h) / m, w / n + 1, h / m + 1); } };

/** La toile du fond : ivoire, un grand soleil pâle, des ombres d'atelier. */
function canvas(c, W, H) {
  c.fillStyle = '#efe6d2'; c.fillRect(0, 0, W, H);
  let q = 91; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (const [x, y, s, k] of [[0.2, 0.45, 0.5, 'rgba(140,180,205,.6)'], [0.82, 0.4, 0.5, 'rgba(240,170,110,.55)'], [0.5, 0.95, 0.42, 'rgba(170,140,185,.4)']]) { const g = c.createRadialGradient(x * W, y * H, 0, x * W, y * H, s * H * 1.3); g.addColorStop(0, k); g.addColorStop(1, k.replace(/[\d.]+\)$/, '0)')); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  c.lineCap = 'round';
  for (let i = 0; i < 1500; i++) { const x = r() * W, y = r() * H, l = W * (0.01 + 0.05 * r()); c.strokeStyle = ['rgba(255,255,255,.12)', 'rgba(120,100,60,.05)', 'rgba(90,110,130,.05)'][i % 3]; c.lineWidth = 0.6 + 3.5 * r(); c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y - l * 0.35); c.stroke(); }
  c.strokeStyle = 'rgba(22,21,15,.75)'; c.lineWidth = 1.6; for (const [a, b, d, e] of [[0.03, 0.9, 0.36, 0.1], [0.97, 0.86, 0.6, 0.06]]) { c.beginPath(); c.moveTo(a * W, b * H); c.lineTo(d * W, e * H); c.stroke(); }
}

/** Places des huit pièces, en quatre compositions : [u, z, tour]. */
const POSES = [
  [[-0.115, 0.242, 0], [0.125, 0.25, 0.2], [-0.205, 0.135, 0.1], [0.205, 0.165, 0], [0.028, 0.255, -0.4], [0.02, 0.238, 0.62], [0.255, 0.255, 0.5], [-0.23, 0.258, -0.12]],
  [[0.13, 0.245, 1.2], [-0.13, 0.238, -0.35], [0.225, 0.14, 0.75], [-0.04, 0.262, 0], [-0.215, 0.235, 0.9], [0.02, 0.246, -0.5], [-0.24, 0.14, 2.2], [0.24, 0.268, 0.1]],
  [[0.005, 0.262, 2.6], [0.22, 0.2, 0.6], [-0.105, 0.238, 2.9], [-0.215, 0.23, 0], [0.13, 0.245, 2.2], [-0.03, 0.25, 0.12], [0.1, 0.238, 3.6], [-0.19, 0.145, 0.32]],
  [[-0.18, 0.225, 3.4], [-0.02, 0.268, -0.8], [0.105, 0.254, -0.45], [0.232, 0.255, 0], [-0.08, 0.238, 3.6], [0.09, 0.244, 1.05], [0.215, 0.155, 1.4], [0.02, 0.246, -0.2]],
];

const BEACONS = [['orbite-g', 0.034, 0.672], ['arc', POINT.x, 0.755, 0, 0.02], ['point', POINT.x, 0.755, 0, 0.02], ['battement', POINT.x, 0.755, 0, 0.02], ['diagonale', RAMPS.diagonale[0][0], 0.634], ['grille', GRID.x, 0.69, 0, 0.026], ['concert', GRID.x, 0.69, 0, 0.026], ['droite', RAMPS.droite[0][0], 0.624], ['orbite-d', 0.5235, 0.672]];
const mid = ([a, b]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const SMALL = [...['jaune', 'rouge', 'bleu'].map((k, i) => [k, mid(FORMS[i])[0] + [-0.008, -0.008, 0.01][i], mid(FORMS[i])[1] - 0.008, 0, 0.02]), ['tourniquet', 0.034, 0.72], ['note', RAMPS.diagonale[0][0], 0.634], ['carre', SQUARE.x, SQUARE.y - 0.03, 0, 0.03]];

export function live(stage) {
  const t = stage.table, E = t.engine, { steel } = stage;
  const paint = (c, rough = 0.16, glow) => stage.mat(c, { rough, ...(glow && { glow }) });
  const black = paint(INK, 0.12), white = paint('#f3ecda', 0.4), red = paint(RED), yellow = paint(YELLOW), blue = paint(BLUE), sky = paint(SKY), violet = paint(VIOLET), orange = paint(ORANGE);
  const lin = (hex) => { const c = new THREE.Color(hex); return vec3(c.r, c.g, c.b); };
  /** Laque qui s'allume avec sa note. */
  const singing = (hex, gain = 1.1) => { const k = uniform(0); return { m: paint(hex, 0.16, lin(hex).mul(k).mul(gain)), k }; };

  const w = LANE.right - LEFT - 0.004, back = stage.panel(w, 0.262, canvas, { px: 1500, level: 0.62 });
  back.mesh.position.copy(V(LEFT + 0.002 + w / 2, 1.4325, 0.168));

  // ── L'équilibre : la ligne, graduée, un contrepoids à chaque bout.
  const B = BEAM, line = stage.group(V(B.x, B.y, B.z));
  stage.add(box(O - B.half, -0.0052, -0.0035, O + B.half, 0.0052, 0.0028), black, line);
  stage.add(fuse(...Array.from({ length: 13 }, (_, i) => box(O - 0.15 + i * 0.025 - 0.0006, -0.0056, i % 3 ? -0.0008 : -0.0032, O - 0.15 + i * 0.025 + 0.0006, 0.0056, 0.0031))), white, line);
  stage.add(fuse(...NOTES.map((u) => box(O + u - 0.002, -0.0058, -0.0034, O + u + 0.002, 0.0058, 0.0032))), red, line);
  stage.add(fuse(tube([[O - 0.143, 0, -0.003], [O - 0.143, 0, -0.0165]], 0.0009, { sides: 6 }), tube([[O + 0.143, 0, -0.003], [O + 0.143, 0, -0.0165]], 0.0009, { sides: 6 }), ball3(O, -0.0065, 0, 0.0042, { sy: 0.5, n: 20 })), steel, line);
  stage.add(ball3(O - 0.143, 0, -0.0238, 0.0076, { n: 28 }), red, line); stage.add(box(O + 0.1365, -0.0065, -0.029, O + 0.1495, 0.0065, -0.016), sky, line);
  // Le grand cercle : une jante laquée, un vitrail bleu derrière la bille, trois rayons d'acier.
  const wheel = stage.group(V(B.x, B.y, B.z + 0.04)), R = B.wheel, rim = singing(BLUE, 0.9);
  stage.add(turned([[R - 0.0036, -0.0072], [R - 0.0004, -0.0078], [R, -0.0072], [R, 0.0072], [R - 0.0004, 0.0078], [R - 0.0036, 0.0072], [R - 0.0036, -0.0072]], null, 84, 0.0003).rotateX(Math.PI / 2), rim.m, wheel);
  stage.add(fuse(hoop(O, -0.0078, 0, R - 0.002, 0.0011, 'y', { n: 84 }), hoop(O, 0.0078, 0, R - 0.002, 0.0011, 'y', { n: 84 })), black, wheel);
  const pane = stage.add(new THREE.CircleGeometry(R - 0.004, 60).translate(0, 0, -0.0168), glassMaterial([0.35, 0.62, 1], { alpha: 0.28 }), wheel); pane.renderOrder = 6;
  stage.add(fuse(...[0, 1, 2].map((i) => { const a = (i * TAU) / 3 + 0.5; return tube([[O + (R - 0.003) * Math.cos(a), 0.0076, (R - 0.003) * Math.sin(a)], [O, 0.0166, 0]], 0.0011, { sides: 7 }); })), steel, wheel);
  stage.add(new THREE.CircleGeometry(0.0118, 40).translate(-0.007, 0.009, -0.0162), red, wheel); stage.add(new THREE.CircleGeometry(0.0062, 32).translate(-0.0045, 0.0112, -0.0159), black, wheel); stage.add(new THREE.CircleGeometry(0.0052, 32).translate(0.0145, -0.0105, -0.0161), yellow, wheel);

  // Trois notes pendues : triangle, carré, cercle, dans l'ordre des couleurs.
  const tri = (r, y, th) => standing([[O - r * 0.95, -r * 0.72], [O + r * 0.95, -r * 0.72], [O, r]], y, th, { bevel: 0.0006 }), disc = (r, th) => turned([[r, -th / 2], [r, th / 2], [0, th / 2]], null, 48, 0.0004).rotateX(Math.PI / 2);
  const notes = NOTES.map((u, i) => {
    const g = stage.group(V(B.x + u, B.y, 0.248)), swing = stage.group(new THREE.Vector3(), g), s = singing([YELLOW, RED, BLUE][i], 2.2);
    stage.add(fuse(tube([[O, 0, 0], [O, 0, -0.0345]], 0.0011, { sides: 6 }), ball3(O, 0, 0, 0.0022, { n: 10 })), steel, swing);
    const body = stage.group(new THREE.Vector3(0, -0.0435, 0), swing);
    stage.add([() => tri(0.0112, -0.002, 0.004), () => box(O - 0.0088, -0.002, -0.0088, O + 0.0088, 0.002, 0.0088), () => disc(0.0098, 0.004)][i](), s.m, body);
    stage.add([() => tri(0.0132, 0.0012, 0.0016), () => box(O - 0.0105, 0.0022, -0.0105, O + 0.0105, 0.0036, 0.0105), () => disc(0.0114, 0.0016).translate(0, 0, -0.0028)][i](), black, body);
    return { swing, body, k: s.k };
  });

  // ── L'arc, pendu à son clou jaune.
  const arc = stage.group(V(ARC.x, ARC.y)), pts = Array.from({ length: 41 }, (_, i) => { const k = i / 20 - 1, a = k * ARC.open, l = ARC.length + ARC.sag * k * k; return [l * Math.sin(a), -l * Math.cos(a)]; }), edge = (d) => pts.map(([x, y], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [O + x + (d * (b[1] - a[1])) / l, y - (d * (b[0] - a[0])) / l]; });
  const cap = (k, s) => { const [x, y] = pts[k], a0 = Math.atan2(edge(0.0046)[k][1] - y, edge(0.0046)[k][0] - O - x); return Array.from({ length: 7 }, (_, i) => { const a = a0 + s * ((i + 1) * Math.PI) / 8; return [O + x + 0.0046 * Math.cos(a), y + 0.0046 * Math.sin(a)]; }); };
  stage.add(plate([...edge(0.0046), ...cap(pts.length - 1, 1), ...edge(-0.0046).reverse(), ...cap(0, 1)], 0.0035, 0.03, { bevel: 0.0009 }), red, arc);
  stage.add(plate([...edge(0.0024), ...edge(-0.0024).reverse()], 0.0335, 0.0012, { bevel: 0.0002 }), black, arc);
  const L = ARC.length; stage.add(fuse(tube([[O, 0, 0.0585], [O, -L * 0.55, 0.0585], [O, -L + 0.002, 0.051], [O, -L, 0.034]], 0.0017, { sides: 9, step: 0.003 }), turned([[0.0052, 0.0555], [0.0052, 0.0615]], null, 24)), black, arc);
  stage.add(turned([[0.0112, 0.0572], [0.0112, 0.0598], [0, 0.0598]], [O, -L * 0.52, 0], 40), sky, arc); stage.add(turned([[0.0056, 0.0598], [0.0056, 0.0608], [0, 0.0608]], [O - 0.0022, -L * 0.52 + 0.002, 0], 30), orange, arc);

  // ── La grille : un damier qui bascule comme un volet.
  const gate = stage.group(V(GRID.x, GRID.front, 0.0315)), gw = 0.0545, gh = 0.0272;
  stage.add(box(O - gw / 2, -0.0002, -gh, O + gw / 2, 0.0024, 0), black, gate); stage.add(tube([[O - gw / 2 - 0.001, 0.001, 0.0002], [O + gw / 2 + 0.001, 0.001, 0.0002]], 0.0017, { sides: 9 }), steel, gate);
  const board = stage.panel(gw - 0.0016, gh - 0.0016, (c, W, H) => { squares(8, 4, [INK, '#f3ecda'])(c, W, H); for (const [i, j, k] of [[1, 0, RED], [4, 1, YELLOW], [6, 3, BLUE], [3, 2, PINK]]) { c.fillStyle = k; c.fillRect((i * W) / 8, (j * H) / 4, W / 8, H / 4); } }, { px: 768, parent: gate, level: 0.5 });
  board.mesh.position.set(0, -gh / 2, 0.0007);

  // ── Triangle, carré, cercle : trois plaques laquées, épaisses, sur un pied d'acier.
  const forms = t.forms.map((s, i) => {
    const [x, y] = mid(FORMS[i]), g = stage.group(V(x, y, 0.0025)), k = singing([YELLOW, RED, BLUE][i], 1.6), q = stage.group(new THREE.Vector3(), g);
    q.scale.set(1.1, 1.06, 1);
    g.rotation.y = Math.atan2(s.b[1] - s.a[1], s.b[0] - s.a[0]);
    stage.add([() => standing([[O - 0.0122, 0.002], [O + 0.0122, 0.002], [O, 0.0292]], -0.0014, 0.0042, { bevel: 0.0008 }), () => box(O - 0.0112, -0.0014, 0.002, O + 0.0112, 0.0028, 0.0254), () => disc(0.0125, 0.0042).translate(0, 0.0148, -0.0007)][i](), k.m, q);
    stage.add([() => disc(0.0042, 0.001).translate(0, 0.0102, 0.0018), () => box(O - 0.0052, -0.0021, 0.0082, O + 0.0052, -0.0012, 0.0192), () => disc(0.0058, 0.001).translate(-0.002, 0.0165, 0.0018)][i](), [black, white, black][i], q);
    stage.add(box(O - 0.0115, -0.0024, -0.0005, O + 0.0115, 0.0034, 0.0022), steel, g);
    return { q, k: k.k };
  });

  // ── Le carré qui tourne.
  const square = stage.group(V(SQUARE.x, SQUARE.y)), h = SQUARE.half, turn = (r) => [0, 1, 2, 3].map((i) => [O + r * Math.SQRT2 * Math.cos((i * TAU) / 4), r * Math.SQRT2 * Math.sin((i * TAU) / 4)]);
  stage.add(plate(turn(h), 0.0025, 0.0275, { bevel: 0.0011 }), red, square); stage.add(plate(turn(h * 0.68), 0.03, 0.0012, { bevel: 0.0002 }), white, square); stage.add(turned([[0.0092, 0.0312], [0.0092, 0.0322], [0, 0.0322]], [O + 0.002, 0.0015, 0], 40), black, square); stage.add(turned([[0.0034, 0.0322], [0.0034, 0.0345], [0, 0.0352]], null, 20), steel, square);

  // ── Le chaud, le froid : deux tubes le long des orbites.
  const strip = (x, c) => stage.lamp(tube([[x, 0.706, 0.0368], [x, x < O ? 0.9 : 0.94, 0.0368]], 0.0017, { sides: 9, step: 0.01 }), c, undefined, 0.1).level;
  const cold = strip(X(-0.2225), [0.16, 0.45, 1]), hot = strip(X(0.2225), [1, 0.22, 0.06]);

  // ── La grande composition suspendue.
  const pieces = [
    ['#cf2a1c', (g, s) => { stage.add(hoop(O, 0, 0, 0.056, 0.0031, 'y', { n: 90, sides: 12 }), black, g); stage.add(new THREE.CircleGeometry(0.0535, 72), glassMaterial([1, 0.3, 0.2], { alpha: 0.42 }), g).renderOrder = 5; stage.add(disc(0.0175, 0.005).translate(0.014, 0.012, 0.003), s.m, g); stage.add(disc(0.0082, 0.003).translate(0.017, 0.015, 0.007), yellow, g); }],
    ['#f3ecda', (g, s) => { stage.add(box(O - 0.036, -0.001, -0.023, O + 0.036, 0.0025, 0.023), black, g); const m = stage.mat('#ffffff', { rough: 0.35, map: cloth(squares(8, 5, [INK, '#f3ecda', '#f3ecda', RED, '#f3ecda', SKY]), 512, 320), glow: vec3(0.8, 0.75, 0.65).mul(s.k) }); stage.add(new THREE.PlaneGeometry(0.0705, 0.0445).translate(0, 0, 0.0012), m, g); }],
    [YELLOW, (g, s) => { stage.add(standing([[O - 0.031, -0.019], [O + 0.031, -0.019], [O + 0.006, 0.036]], -0.002, 0.004), s.m, g); stage.add(disc(0.0072, 0.002).translate(0.003, -0.003, 0.0026), black, g); }],
    [BLUE, (g, s) => { stage.add(disc(0.0265, 0.0045), s.m, g); stage.add(disc(0.0165, 0.002).translate(0.0035, 0.003, 0.003), black, g); stage.add(disc(0.0085, 0.002).translate(0.0062, 0.0055, 0.0045), sky, g); }],
    [ORANGE, (g, s) => { stage.add(fuse(...[0.016, 0.0235, 0.031, 0.0385].map((r) => tube(Array.from({ length: 31 }, (_, i) => { const a = 0.35 + (i / 30) * 2.5; return [O + r * Math.cos(a), 0, r * Math.sin(a) - 0.018]; }), 0.0015, { sides: 8 }))), black, g); stage.add(ball3(O, 0, -0.018, 0.0085, { sy: 0.5, n: 26 }), s.m, g); }],
    [RED, (g, s) => { stage.add(tube([[O - 0.112, 0, 0], [O + 0.112, 0, 0]], (u) => 0.0028 - 0.0016 * u, { sides: 10, step: 0.008 }), black, g); stage.add(ball3(O - 0.112, 0, 0, 0.0098, { n: 28 }), s.m, g); stage.add(ball3(O + 0.112, 0, 0, 0.0056, { n: 20 }), white, g); stage.add(ball3(O + 0.052, 0, 0, 0.0068, { n: 22 }), sky, g); }],
    [PINK, (g, s) => { stage.add(standing(Array.from({ length: 33 }, (_, i) => { const a = (i * Math.PI) / 32; return [O + 0.03 * Math.cos(a), 0.03 * Math.sin(a) - 0.012]; }), -0.002, 0.004), s.m, g); stage.add(tube([[O - 0.036, -0.003, -0.0125], [O + 0.036, -0.003, -0.0125]], 0.0015, { sides: 8 }), black, g); stage.add(ball3(O + 0.012, -0.004, -0.0025, 0.0048, { n: 16 }), violet, g); }],
    [VIOLET, (g, s) => { stage.add(fuse(...[0, 1, 2, 3, 4].map((i) => tube([[O - 0.034, 0, i * 0.0062 - 0.0124], [O + 0.034, 0, i * 0.0062 - 0.0124]], 0.0011, { sides: 7 }))), steel, g); stage.add(fuse(ball3(O - 0.022, -0.001, -0.0062, 0.0042, { n: 16 }), ball3(O + 0.004, -0.001, 0.0062, 0.0042, { n: 16 }), ball3(O + 0.024, -0.001, 0, 0.0042, { n: 16 })), s.m, g); }],
  ].map(([c, make], i) => {
    const y = 1.352 - i * 0.0115, g = stage.group(V(O, y, 0.2)), s = singing(c, 1.5); make(g, s);
    const wire = stage.add(new THREE.CylinderGeometry(0.0009, 0.0009, 1, 6).translate(0, 0.5, 0), steel);
    const [u, z, a] = POSES[0][i];
    return { g, k: s.k, wire, y, now: { u, z, a, vu: 0, vz: 0, va: 0 } };
  });

  // Dans la descente : le grand point s'ouvre.
  const print = printed(stage, DOT, 6, dot, ['#3a1a5a', '#ffd88a']), open = hatchway(stage, DOT, { need: 6, hub: 0.0125, mats: print.mats, rim: steel }), light = markers(stage, [...BEACONS, ...SMALL]);
  const choose = signs(stage, [[RAMPS.diagonale[0][0], 0.606], [GRID.x, 0.65], [RAMPS.droite[0][0], 0.607]]);
  let pose = 0, seen = null, spin = 0, was = E.u;

  return (game, dt) => {
    open(game, dt); light(game, dt); choose(game, dt);
    print.heat.value = 0.4 + 0.25 * game.panels + 0.12 * Math.sin(stage.time * 2.4);
    const now = stage.time, off = game.tilted ? 0 : 1, fade = (at, v) => Math.exp(-Math.max(0, game.now - at) * v), fete = !game.over && (!!game.multi || !!game.mode?.final), heard = game.last ?? { i: 0, at: -9 };

    // Équilibre. Le cercle roule sans glisser sur la ligne.
    line.rotation.z = -E.tilt + 0.012 * Math.sin(now * 0.9);
    const [cx, cy, cz] = E.spot(); wheel.position.copy(V(cx, cy, cz)); spin += (E.u - was) / R; was = E.u; wheel.rotation.z = -spin;
    const sung = Math.exp(-Math.max(0, game.world.time - E.sung) * 1.2);
    rim.k.value = off * (0.05 + (E.ball ? 0.25 : 0) + sung * (0.6 + 0.6 * Math.sin(now * 18)));
    notes.forEach((q, i) => {
      const next = E.ball && E.got < 3 && E.tune[E.got] === i, hit = Math.exp(-Math.max(0, game.world.time - E.hits[i]) * 2.5), miss = Math.exp(-Math.max(0, game.world.time - E.misses[i]) * 5);
      q.k.value = off * ((next ? 0.75 + 0.45 * Math.sin(now * 9) : 0.05) + 1.4 * hit + (game.over ? 0.25 + 0.25 * Math.sin(now * 1.2 + i * 2) : 0));
      q.swing.rotation.z = 0.05 * Math.sin(now * 1.3 + i) + (hit + 0.5 * miss) * 0.5 * Math.sin(now * 13); q.body.rotation.y = 0.35 * Math.sin(now * 0.7 + i * 2) * (next ? 0.2 : 1) + hit * 6; q.body.scale.setScalar(next ? 1.12 + 0.08 * Math.sin(now * 9) : 1);
    });

    arc.rotation.y = t.arc.angle;
    gate.rotation.x = -1.42 * t.grid.open * t.grid.open * (3 - 2 * t.grid.open) - 0.16 * t.grid.fire; board.level.value = off * (0.5 + 0.5 * fade(game.tapAt ?? -9, 5) + (game.concert ? 0.3 : 0));
    forms.forEach((q, i) => { const s = t.forms[i], want = !game.over && !game.multi && (game.nested ? game.aims().includes(['jaune', 'rouge', 'bleu'][i]) : game.mode?.by === 'forme' || game.melody?.[game.at] === i); q.q.rotation.x = -0.4 * s.fire; q.k.value = off * ((want ? 0.32 + 0.2 * Math.sin(now * 5) : 0.03) + 1.3 * fade(game.noteAt?.[i] ?? -9, 4) + (heard.i === i ? 0.9 * fade(heard.at, 6) : 0)); });
    square.rotation.y = t.square.angle;
    cold.value = off * (game.warmth < 0 ? 1.3 + 0.3 * Math.sin(now * 3) : 0.16); hot.value = off * (game.warmth > 0 ? 1.3 + 0.4 * Math.sin(now * 8) : 0.16);

    // Le tableau se recompose : chaque grand tir l'emmène à la composition suivante.
    const mark = game.over ? Math.floor(now / 7) : `${game.lastShot}${game.bonus}`;
    if (mark !== seen) { seen = mark; if (game.over || game.lastShot in POSE_ON) pose = (pose + 1) % POSES.length; }
    pieces.forEach((q, i) => {
      const n = q.now, [u, z, a] = POSES[pose][i], K = 14 - i * 0.6, D = 4.2, beat = heard.i === i ? fade(heard.at, 5) : 0;
      // Suspendues, elles dépassent leur place, reviennent, se calment.
      for (const [k, v, to] of [['u', 'vu', u], ['z', 'vz', z], ['a', 'va', a]]) { let left = dt; while (left > 0) { const h = Math.min(left, 0.01); n[v] += ((to - n[k]) * K - n[v] * D) * h; n[k] += n[v] * h; left -= h; } }
      const x = X(n.u) + 0.0025 * Math.sin(now * 0.6 + i * 1.7), hz = n.z + 0.0015 * Math.sin(now * 0.8 + i);
      q.g.position.copy(V(x, q.y, hz)); q.g.rotation.set(0, 0.22 * Math.sin(now * 0.45 + i * 2.1) + (fete ? 0.35 * Math.sin(now * 2.2 + i) : 0), n.a + 0.03 * Math.sin(now * 0.7 + i) + 0.2 * beat * Math.sin(now * 22)); q.g.scale.setScalar(1 + 0.12 * beat);
      q.wire.position.copy(V(x, q.y + 0.004, hz)); q.wire.scale.y = Math.max(0.001, 0.331 - hz); q.wire.rotation.x = Math.atan2(1.3 - q.y, 0.331 - hz) * -1;
      q.k.value = off * (0.04 + 1.1 * beat + (fete ? 0.25 + 0.25 * Math.sin(now * 5 - i) : 0));
    });
    back.level.value = off * (0.62 + 0.25 * fade(heard.at, 3) * (game.concert ? 1 : 0)) + 0.06;
  };
}
const POSE_ON = { 'orbite-g': 1, 'orbite-d': 1, point: 1, diagonale: 1, droite: 1, grille: 1 };
