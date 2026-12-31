// Pièces mobiles de la salle d'arcade : briques, escadre, aiguilles, pastilles, manches, jeton, et tous les écrans.
import * as THREE from 'three/webgpu';
import { AXIS, LANE, LEFT, X } from '../../kit/cabinet.js';
import { glassMaterial } from '../../view/materials.js';
import { V, ball3, box, cyl, fuse, hoop, slab, tube, turned } from '../../view/geo.js';
import { signs } from '../../view/bonus.js';
import { hatchway, markers, printed } from '../../view/window.js';
import { eye } from './art.js';
import { MARQUEE, SCREEN, SLOT, STICK } from './look.js';
import { BLADE, CAB, COIN, DALLE, FLAP, HOPS, NODES, RAMPS, TUNNEL } from './plan.js';
import { LOW, WALL, crt, paintScreen, paintSlab, paintWall, which } from './screens.js';
import { TINTS, pixels, size, write } from './sprites.js';

const O = AXIS;
/** Cube de plastique : arêtes à peine adoucies. */
const cube = (x, y, z, s, d = s) => { const g = slab(s - s * 0.05, s - s * 0.05, d - s * 0.05, 1, 1, 1, s * 0.07); return g.translate(x, y, z); };
/** Dessin en cubes, dans le repère d'un groupe : x à droite, y en haut, face vers +z ; pied en y = 0. */
export function model(stage, name, parent, s, deep = 3, dress = {}) {
  const [w] = size(name), by = {}, g = stage.group(new THREE.Vector3(), parent);
  for (const [i, j, c] of pixels(name)) (by[c] ??= []).push(cube((i - w / 2 + 0.5) * s, (j + 0.5) * s, 0, s, s * deep));
  for (const [c, l] of Object.entries(by)) stage.add(fuse(...l), dress[c] ?? stage.mat(TINTS[c], { rough: 0.16 }), g);
  return g;
}

export function face(stage, g, s) {
  if (s.brick) {
    const w = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) + 0.002, col = stage.group(new THREE.Vector3(0, -0.0165, 0), g);
    ['#ffcb1f', '#ff7f1e', '#e8263a'].forEach((c, i) => {
      const m = stage.mat(c, { rough: 0.14 });
      stage.add(fuse(slab(w, 0.0098, 0.0105).translate(0, 0.0062 + i * 0.0104, -0.0037), slab(w - 0.008, 0.0044, 0.001).translate(0, 0.0062 + i * 0.0104, 0.0018)), m, col);
    });
    (stage.show.columns ??= [])[s.brick - 1] = { s, col, y: 0, v: 0, left: s.left };
    return true;
  }
  if (s.name.startsWith('bouton')) {
    const n = Number(s.name.at(-1)) - 1, c = [[1, 0.1, 0.1], [1, 0.72, 0.08], [0.1, 0.5, 1]][n], ring = (p, seg = 40) => turned(p, null, seg).rotateX(Math.PI / 2);
    stage.add(slab(0.0285, 0.0265, 0.0026), stage.mat('#191524', { rough: 0.2 }), g);
    stage.add(ring([[0.0126, 0.001], [0.0126, 0.0034], [0.0116, 0.0044], [0.0098, 0.0044], [0.0098, 0.002]]), stage.mat('#f3f0e6', { rough: 0.16 }), g);
    const l = stage.lamp(ring([[0.0095, 0.0025], [0.0095, 0.0064], [0.0088, 0.0074], [0.0062, 0.0068], [0, 0.0062]]), c, g, 0.25);
    (stage.show.buttons ??= [])[n] = l.level;
    return true;
  }
  return false;
}

const BEACONS = [['orbite-g', 0.034, 0.665], ['fente', COIN.x, 0.645, 0.022], ['borne', X(0.006), 0.655, 0.04], ['echelle', RAMPS.echelle[0][0], 0.632], ['manette', RAMPS.manette[0][0], 0.632], ['orbite-d', 0.5265, 0.665]];
const NIGHT = [['brique', X(0.006), 0.664, 0, 0.05], ['vaisseau', X(-0.1645), 0.652, 0, 0.046], ['bouton', 0.531, 0.495, 0, 0.012], ['serpent', RAMPS.manette[0][0], 0.632], ['labyrinthe', NODES[0][0], 0.99, 0, 0.03], ['tourniquet', 0.5265, 0.72]];
export function live(stage) {
  const t = stage.table, { steel } = stage;
  const paint = (c, rough = 0.16) => stage.mat(c, { rough }), chrome = stage.mat([0.78, 0.8, 0.84], { metal: true, rough: 0.07 });
  const low = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

  // Le mur du fond et l'écran de la borne.
  const w = LANE.right - LEFT - 0.004, [far, farG] = low(...WALL), [near, nearG] = low(...LOW);
  const wall = stage.panel(w, 0.245, (g, W, H) => { g.fillStyle = '#070616'; g.fillRect(0, 0, W, H); }, { px: WALL[0] * 4, level: 0.8 });
  wall.mesh.position.copy(V(LEFT + 0.002 + w / 2, 1.4335, 0.159));
  const grid = (g, W, H) => { g.imageSmoothingEnabled = false; g.drawImage(far, 0, 0, W, H); g.fillStyle = 'rgba(0,0,0,.22)'; const s = W / WALL[0]; for (let y = 0; y < WALL[1]; y++) g.fillRect(0, (y + 0.8) * (H / WALL[1]), W, H / WALL[1] * 0.2); for (let x = 0; x < WALL[0]; x++) g.fillRect((x + 0.8) * s, 0, 0.2 * s, H); };
  const S = SCREEN, tubeScreen = stage.panel(S.w, S.h, (g, W, H) => { g.fillStyle = '#04040a'; g.fillRect(0, 0, W, H); }, { px: 720, level: 1.9 });
  const bulge = (geo, d) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i) / (S.w / 2), b = p.getY(i) / (S.h / 2); p.setZ(i, d * (1 - 0.5 * a * a - 0.5 * b * b)); } geo.computeVertexNormals(); return geo; };
  tubeScreen.mesh.geometry = bulge(new THREE.PlaneGeometry(S.w, S.h, 20, 14), 0.0024);
  const pose = (m, lift = 0) => { m.position.copy(V(CAB.x, S.y - 0.0004 - lift, S.z)); m.rotation.x = -S.tilt; };
  pose(tubeScreen.mesh);
  const pane = stage.add(bulge(new THREE.PlaneGeometry(S.w + 0.001, S.h + 0.001, 20, 14), 0.0028), glassMaterial([0.8, 0.9, 1], { alpha: 0.03 })); pose(pane, 0.0004); pane.renderOrder = 6;
  const sign = stage.panel(MARQUEE.w, MARQUEE.h, (g, W, H) => {
    const c = g.createLinearGradient(0, 0, 0, H); c.addColorStop(0, '#ffcb1f'); c.addColorStop(0.5, '#ff7f1e'); c.addColorStop(1, '#e52b86'); g.fillStyle = c; g.fillRect(0, 0, W, H);
    const s = W / 116; for (let i = 0; i < 24; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.14)' : 'rgba(90,10,80,.16)'; g.fillRect(i * 5 * s, 0, 2.5 * s, H); }
    write(g, 'UNE PIÈCE DE PLUS', W / 2 + s * 0.8, 10.8 * s, s, '#3a0a3e'); write(g, 'UNE PIÈCE DE PLUS', W / 2, 10 * s, s, '#fffbe8');
  }, { px: 696, level: 1 });
  sign.mesh.position.copy(V(CAB.x, MARQUEE.y - 0.0008, MARQUEE.z)); 

  // La dalle de carreaux, à fleur de moquette.
  const slabW = DALLE.cols * DALLE.cell, dalle = stage.panel(slabW, DALLE.rows * DALLE.cell, (g, W, H) => { g.fillStyle = '#050409'; g.fillRect(0, 0, W, H); }, { px: 19 * 36, level: 0.95 });
  dalle.mesh.rotation.x = -Math.PI / 2; dalle.mesh.position.copy(V(DALLE.x, DALLE.y, 0.0007));

  // Le jeton du monnayeur, et le compteur de crédits.
  const coin = stage.group(V(SLOT.x, SLOT.y - 0.0008, SLOT.z + 0.004)), gold = stage.mat([0.98, 0.7, 0.24], { metal: true, rough: 0.16 });
  stage.add(fuse(turned([[0, -0.0012], [0.0112, -0.0012], [0.0118, -0.0006], [0.0118, 0.0006], [0.0112, 0.0012], [0, 0.0012]], null, 48).rotateZ(Math.PI / 2), hoop(O, 0, 0, 0.0092, 0.0007, 'x', { n: 40 }), ...[[0, 0.0035], [0, -0.0035]].map(([, z]) => box(O - 0.0016, -0.0036, z - 0.001, O + 0.0016, 0.0036, z + 0.001))), gold, coin);
  const count = stage.panel(0.034, 0.0072, (g, W, H) => { g.fillStyle = '#100306'; g.fillRect(0, 0, W, H); }, { px: 272, level: 1.1 });
  count.mesh.position.copy(V(SLOT.x, SLOT.y - 0.0008, 0.0785));
  let shown = -1;

  // L'escadre.
  const ships = t.fleet.ships.map((s) => {
    const g = stage.group(V(0.2, 0.7, 0)), lamp = stage.lamp(new THREE.BoxGeometry(0.001, 0.001, 0.001), [1, 0.3, 0.2], g, 0.6), m = model(stage, s.row ? 'voilier' : 'guetteur', g, 0.00305, 3);
    lamp.mesh.geometry = cube(0, s.row ? 0.00305 * 5.5 : 0.00305 * 3.5, 0.0033, 0.0031, 0.004); m.position.y = 0.0022;
    return { s, g, m, lamp: lamp.level, y: 0, spin: 0 };
  });
  // Éclats de brique : une poignée de cubes, en pluie.
  const chips = Array.from({ length: 27 }, (_, i) => ({ m: stage.add(cube(0, 0, 0, 0.0046), paint(['#ffcb1f', '#ff7f1e', '#e8263a'][i % 3])), from: -9, p: [0, 0, 0], v: [0, 0, 0], r: i }));
  let next = 0;
  const burst = (x, y, z, n, now, row = 0) => { for (let i = 0; i < n; i++) { let c; for (let k = 0; k < 3; k++) { c = chips[next++ % chips.length]; if (next % 3 === row) break; } const a = i * 2.4 + now; Object.assign(c, { from: now, p: [x + 0.012 * Math.sin(i * 5), y - 0.004, z], v: [0.16 * Math.cos(a), -0.12 - 0.12 * Math.abs(Math.sin(a * 1.7)), 0.28 + 0.16 * Math.abs(Math.sin(a * 3.1))] }); } };

  // Aiguilles du labyrinthe : lame chromée, filet de lumière, axe jaune.
  const blades = NODES.map(([x, y]) => {
    const g = stage.group(V(x, y, 0));
    stage.add(fuse(box(O + 0.003, -0.0018, 0.003, O + BLADE, 0.0018, 0.03)), chrome, g);
    const l = stage.lamp(fuse(box(O + 0.006, -0.001, 0.0301, O + BLADE - 0.001, 0.001, 0.0308)), [0.25, 0.6, 1], g, 0.8).level;
    stage.add(turned([[0.0066, 0.001], [0.0066, 0.03], [0.0075, 0.0312], [0.0075, 0.0338], [0.005, 0.0356], [0, 0.0356]], null, 30), paint('#ffcb1f'), g);
    return { g, l };
  });
  const [f0, f1] = FLAP, flap = stage.group(V(...f1)), fl = Math.hypot(f1[0] - f0[0], f1[1] - f0[1]), rest = Math.atan2(f0[1] - f1[1], f0[0] - f1[0]);
  stage.add(fuse(slab(fl - 0.003, 0.026, 0.0014).translate(fl / 2, 0.0165, 0), cyl(O + 0.0012, 0, 0.018, 0.0017, 0.0017, 0.034, { n: 12 })), paint('#e52b86'), flap);
  let swing = 0;

  // Pastilles des plateformes, manche de la manette.
  const dots = HOPS.map((h) => { const [x, y, z] = t.rail.path.point(Math.round(h * (t.rail.path.n - 1))), g = stage.group(V(x, y, z + 0.05)); const l = stage.lamp(new THREE.SphereGeometry(0.0058, 22, 16), [1, 0.82, 0.3], g, 1); stage.add(hoop(O, 0, 0, 0.0092, 0.0008, 'y', { n: 30 }), chrome, g); return { g, l: l.level }; });
  const stick = stage.group(V(STICK.x, STICK.y, STICK.z));
  stage.add(fuse(tube([[O, 0, 0], [O, 0, 0.03]], 0.0021, { sides: 12 }), turned([[0.0062, 0.0005], [0.0036, 0.005], [0.0026, 0.0062]], null, 24)), steel, stick);
  stage.add(ball3(O, 0, 0.0365, 0.0094, { n: 30 }), paint('#e8263a', 0.08), stick);

  // Dans la descente : le fond du tunnel s'ouvre.
  const print = printed(stage, TUNNEL, 6, eye, ['#1a0a4a', '#ff2f8d']), open = hatchway(stage, TUNNEL, { need: 6, hub: 0.0125, mats: print.mats, rim: chrome }), light = markers(stage, [...BEACONS, ...NIGHT]);
  const choose = signs(stage, [[COIN.x, 0.612], [RAMPS.echelle[0][0], 0.607], [X(0.187), 0.607]]);
  let tick = 0, tock = 0, tack = 0, tilt = 0, nod = 0, kind = 'piece';

  return (game, dt) => {
    open(game, dt);
    light(game, dt);
    choose(game, dt);
    print.heat.value = 0.4 + 0.25 * game.panels + 0.12 * Math.sin(stage.time * 2.4);
    const now = game.now, time = stage.time, off = game.tilted ? 0 : 1, k = (v) => 1 - Math.exp(-dt * v), E = t.engine;
    // Écrans : chacun à sa cadence.
    if (time > tick) { tick = time + 1 / 14; kind = which(game, now); paintScreen(nearG, game, now, kind); tubeScreen.redraw(crt(near)); }
    if (time > tock) { tock = time + 1 / 12; dalle.redraw((g, W, H) => paintSlab(g, W, H, game, now)); }
    if (time > tack) { tack = time + 1 / 7; paintWall(farG, game, now, kind); wall.redraw(grid); }
    tubeScreen.level.value = off * (1.9 + 0.08 * Math.sin(time * 47) + 0.7 * Math.exp(-Math.max(0, now - (game.swallowAt ?? -9)) * 2.5));
    sign.level.value = off * (0.9 + (game.multi ? 0.4 * Math.sin(time * 14) : 0) + (Math.sin(time * 1.7) > 0.985 ? -0.5 : 0));
    dalle.level.value = off * 0.95; wall.level.value = off * 0.8 + 0.04;
    if (shown !== (game.credits ?? 0)) { shown = game.credits ?? 0; count.redraw((g, W, H) => { g.fillStyle = '#100306'; g.fillRect(0, 0, W, H); write(g, `CRÉDIT ${String(shown).padStart(2, '0')}`, W / 2, H * 0.3, W / 60, '#ff3a2a'); }); }
    count.level.value = off * 1.1;
    // Jeton : il tourne dans sa fente ; une bille avalée le fait tomber.
    const drop = now - (game.coinAt ?? -9), fall = drop < 0.35 ? drop / 0.35 : drop < 1.1 ? Math.max(0, 1 - (drop - 0.6) / 0.5) : 0;
    coin.position.y = SLOT.z + 0.004 - 0.05 * fall ** 2 + 0.0006 * Math.sin(time * 2); coin.visible = fall < 0.9; coin.rotation.y = 0.22 * Math.sin(time * 1.4) + (drop < 0.35 ? drop * 20 : 0);
    // Briques : la colonne s'enfonce d'un cran, et vibre.
    stage.show.columns.forEach((c) => {
      if (c.s.left < c.left) burst((c.s.a[0] + c.s.b[0]) / 2, c.s.a[1], 0.008 + c.left * 0.0098, 5 * (c.left - c.s.left), time, c.left - 1);
      c.left = c.s.left;
      const goal = -(3 - c.s.left) * 0.0104 - (c.s.left ? 0 : 0.004);
      c.v += ((goal - c.y) * 900 - c.v * 34) * Math.min(dt, 0.02); c.y += c.v * Math.min(dt, 0.02);
      c.col.position.y = -0.0165 + Math.min(0.0012, c.y);
    });
    for (const c of chips) { const u = time - c.from; c.m.visible = u < 0.9; if (u > 0.9) continue; const z = c.p[2] + c.v[2] * u - 2.6 * u * u; c.m.position.copy(V(c.p[0] + c.v[0] * u, c.p[1] + c.v[1] * u, z < 0.0025 ? 0.0025 : z)); c.m.rotation.set(u * 9 + c.r, u * 7, u * 5); c.m.scale.setScalar(Math.min(1, (0.9 - u) * 4)); }
    // Escadre : deux pas alternés ; touché, un vaisseau bascule et s'enfonce.
    const step = Math.floor(time * 2.2) % 2;
    for (const q of ships) {
      const { s } = q, gone = now - s.fell;
      q.y += ((s.down ? -0.034 : 0) - q.y) * k(s.down ? 9 : 5);
      q.g.position.copy(V(s.ax + 0.009, s.ay, q.y)); q.g.visible = q.y > -0.031;
      q.m.position.y = 0.0022 + 0.0014 * (step ^ (s.col % 2)); q.m.rotation.set(s.down ? -Math.min(1, gone * 5) * 0.8 : 0, 0, s.down ? 0 : 0.05 * (step ? 1 : -1));
      q.lamp.value = off * (s.down ? 2.4 * Math.exp(-gone * 5) : 0.35 + 0.25 * Math.sin(time * 4 + s.index) + 0.15 * t.fleet.cran);
    }
    blades.forEach((b, i) => { b.g.rotation.y = t.maze.blades[i].angle; b.l.value = off * (0.7 + 1.6 * Math.exp(-Math.max(0, now - t.maze.since) * 4)); });
    const close = game.world.balls.some((b) => !b.held && b.z < 0.04 && Math.hypot(b.x - (f0[0] + f1[0]) / 2, b.y - (f0[1] + f1[1]) / 2) < 0.042 && b.vy > 0);
    swing += ((close ? -0.75 : 0) - swing) * k(close ? 30 : 9); flap.rotation.y = rest + swing;
    // Pastilles.
    dots.forEach((d, i) => { const taken = t.rail.riders.some((b) => b.ride.got[i]); d.g.visible = !taken && !(now < t.rail.caught[i] + 0.4); d.g.rotation.y = time * 2 + i; d.g.scale.setScalar(1 + 0.08 * Math.sin(time * 5 + i)); d.l.value = off * (t.rail.riders.length ? 1.3 + 0.5 * Math.sin(time * 14) : 0.42); });
    // Manche : il suit les batteurs, ou le serpent quand on le mène.
    const press = t.flippers.reduce((a, f) => a + (f.pressed ? -f.side : 0), 0), lead = E.ball ? E.dir : [Math.sign(press) * 0.8, 0];
    tilt += (lead[0] * 0.36 - tilt) * k(18); nod += (lead[1] * 0.36 - nod) * k(18); stick.rotation.set(-nod, 0, -tilt);
    stage.show.buttons.forEach((l, i) => (l.value = off * (now < (game.special_ ?? 0) ? 0.8 + 0.6 * Math.sin(time * 9 + i * 2) : game.pressed_?.has(i + 1) ? 1.2 : 0.28 + 0.08 * Math.sin(time * 1.6 + i))));
  };
}
