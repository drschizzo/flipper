// Pièces mobiles : le ciel qui tourne, l'astre et ses couronnes de pâte, le croissant, le cyprès, la cloche, les onze étoiles.
import * as THREE from 'three/webgpu';
import { uniform } from 'three/tsl';
import { AXIS, LANE, LEFT, X } from '../../kit/cabinet.js';
import { beamMaterial } from '../../view/materials.js';
import { V, ball3, box, cyl, fuse, hoop, slab, tube, turned } from '../../view/geo.js';
import { signs } from '../../view/bonus.js';
import { hatchway, markers, printed } from '../../view/window.js';
import { sunflower } from './art.js';
import { ASTRE, CRESCENT, HOME, TOWER, strands } from './look.js';
import { CYPRESS, FLOWER, MOON, RAMPS, STARS, SWIRLS } from './plan.js';
import { cover, dice, disc, heaven, hex, touch } from './pate.js';

const O = AXIS;
const canvas = (c) => Object.assign(new THREE.CanvasTexture(c), { colorSpace: THREE.SRGBColorSpace, anisotropy: 8 });
/** La cloche : une petite cloche de bronze en relief ; la chambre : une croisée. */
export function face(stage, g, s) {
  const w = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), bell = s.name === 'cloche';
  stage.add(slab(w, 0.026, 0.003), stage.mat(bell ? '#1d3f9c' : '#f2b91c', { rough: 0.25 }), g);
  if (bell) {
    const b = stage.add(turned([[0.0092, -0.0075], [0.0088, -0.006], [0.0058, -0.001], [0.0046, 0.004], [0.0026, 0.0072], [0, 0.0078]], null, 28).scale(1, 1, 0.42), stage.brass, g);
    b.position.z = 0.0016;
    stage.add(new THREE.SphereGeometry(0.0022, 14, 10).translate(0, -0.0082, 0.003), stage.steel, g);
    return true;
  }
  stage.add(slab(0.019, 0.0185, 0.0016).translate(0, 0, 0.0018), stage.mat('#2f7a4a', { rough: 0.3 }), g);
  const glass = stage.lamp(fuse(...[-1, 1].flatMap((a) => [-1, 1].map((b) => new THREE.BoxGeometry(0.0068, 0.0066, 0.0008).translate(a * 0.0041, b * 0.004, 0.0028)))), [1, 0.72, 0.2], g, 0.5);
  (stage.panes ??= []).push(glass.level);
  return true;
}
/** Iris : chaque cible porte une fleur, peinte à la brosse. */
export function dropFace(stage, g, s, w) {
  stage.add(slab(w, 0.028, 0.003).translate(0, 0.014, 0), stage.mat('#17306a', { rough: 0.25 }), g);
  const p = stage.panel(w - 0.0022, 0.0258, (c, Wd, H) => {
    const rnd = dice(17 + s.index * 5), k = H / 26, t = (pts, wd, col) => touch(c, pts.map(([a, b]) => [Wd / 2 + a * k, H - b * k]), wd * k, hex(col), rnd);
    c.fillStyle = '#e6b63a'; c.fillRect(0, 0, Wd, H);
    for (let i = 0; i < 70; i++) { const y = rnd() * 26, x = (rnd() - 0.5) * 26; t([[x, y], [x + 2, y + 0.4], [x + 4, y]], 1.5, rnd() > 0.5 ? '#f3cf5c' : '#d99a24'); }
    for (const [a, b, r] of [[-5, 11, -3], [0, 13, 1], [5, 10, 4], [-2.5, 9, -7], [3, 9, 8]]) t([[r * 0.25, 0], [a * 0.7, b * 0.55], [a + r * 0.3, b]], 1.7, rnd() > 0.5 ? '#2f7a4a' : '#5a9a4a');
    for (const [a, b, l, q] of [[-1, 0.2, 7.5, 3], [1, 0.2, 7.5, 3], [-0.75, -1, 7, 3.2], [0.75, -1, 7, 3.2], [0, 1, 7.4, 3.4], [0, -1, 7, 3.4]]) { const m = Math.hypot(a, b); for (const z of [-0.5, 0.5, 0]) t([[z * 1.6, 15], [(a / m) * l * 0.55 + z * q * 0.8, 15 + (b / m) * l * 0.55], [(a / m) * l, 15 + (b / m) * l]], q * 0.6, ['#4a3ab0', '#6f5ad0', '#8f86e6'][(rnd() * 3) | 0]); }
    t([[0, 13], [0, 15.5]], 2, '#ffd83e'); t([[-1.6, 12.6], [-2.4, 11]], 1.2, '#ffe88a'); t([[1.6, 12.6], [2.4, 11]], 1.2, '#ffe88a');
  }, { px: 200, parent: g, level: 0.5 });
  p.mesh.position.set(0, 0.0142, 0.0017);
  return true;
}
/** Les astres de la toile du fond : [u, z, rayon]. */
const HALOS = [[-0.13, 0.205, 0.022], [-0.075, 0.245, 0.018], [-0.09, 0.165, 0.017], [-0.028, 0.258, 0.016], [-0.012, 0.205, 0.015], [0.045, 0.262, 0.018], [0.085, 0.215, 0.017], [0.128, 0.262, 0.018], [0.165, 0.205, 0.016], [0.205, 0.25, 0.019], [0.262, 0.215, 0.02]];
const BEACONS = [['orbite-g', 0.034, 0.672], ['toits', RAMPS.toits[0][0], 0.634], ['spirale', RAMPS.spirale[0][0], 0.634], ['lune', MOON.x, 0.69], ['orbite-d', 0.5265, 0.672]];
const NIGHT = [['tourbillon', X(-0.061), 0.655], ['cloche', X(-0.001), 0.656, 0, 0.014], ['chambre', X(-0.1955), 0.652, 0, 0.014], ['iris', 0.032, 0.495, 0, 0.012], ['tourniquet', 0.034, 0.745], ['tourniquet', 0.5265, 0.745]];

export function live(stage) {
  const t = stage.table, { steel, brass } = stage;
  const paint = (c, rough = 0.3) => stage.mat(c, { rough });

  // La toile du fond, avec ses onze astres ; chacun s'allume avec son voyant.
  const w = LANE.right - LEFT - 0.004, h = 0.25, z0 = 0.036, back = stage.panel(w, h, (c, Wd, H) => {
    const rnd = dice(6), k = Wd / w;
    c.setTransform(k, 0, 0, -k, 0, H);
    c.fillStyle = '#142a78'; c.fillRect(0, 0, w, h);
    const at = heaven({ swirls: [{ x: 0.225, y: 0.15, r: 0.05 }, { x: 0.33, y: 0.125, r: 0.034, way: -1 }], stars: HALOS.map(([u, z, r]) => ({ x: X(u) - LEFT - 0.002, y: z - z0, r })), scale: 0.6 });
    cover(c, [-0.01, 0, w + 0.01, h], 2600, { len: 0.03, w: 0.0056, at, rnd });
    cover(c, [-0.01, 0, w + 0.01, h], 6500, { len: 0.019, w: 0.003, at, rnd });
  }, { px: 2048, level: 0.8 });
  back.mesh.position.copy(V(LEFT + 0.002 + w / 2, 1.4325, z0 + h / 2));
  const lights = HALOS.map(([u, z, r]) => {
    const g = stage.group(V(X(u), 1.4295, z)), core = stage.lamp(ball3(O, 0, 0, r * 0.2, { sy: 0.5, n: 18 }), [1, 0.86, 0.4], g, 0.2).level;
    return { core };
  });

  // Les trois tourbillons : disques de toile, à fleur de plateau, cerclés de laiton.
  const discs = SWIRLS.map((s, i) => {
    const map = canvas(disc(i ? 700 : 1200, { warm: true, seed: 5 + i * 3, n: i ? 900 : 1700, w: i ? 0.085 : 0.056, len: i ? 0.4 : 0.32 })), R = s.r * 0.94;
    const g = stage.group(V(s.x, s.y, 0.0005));
    stage.add(new THREE.CircleGeometry(R, 72).rotateX(-Math.PI / 2), stage.mat('#fff', { rough: 0.35, map }), g);
    stage.add(turned([[R + 0.0016, 0], [R + 0.0012, 0.0006], [R - 0.0008, 0.0006], [R - 0.0012, 0]], null, 80), brass, stage.group(V(s.x, s.y, 0.0003)));
    return g;
  });
  // Autour du grand : onze perles de verre, une par pas du moteur.
  const beads = Array.from({ length: STARS }, (_, i) => { const a = Math.PI / 2 - (i / STARS) * Math.PI * 2, R = SWIRLS[0].r * 0.94 + 0.0042; return stage.lamp(ball3(SWIRLS[0].x + R * Math.cos(a), SWIRLS[0].y + R * Math.sin(a), 0.0008, 0.0024, { sz: 0.55, n: 14 }), [1, 0.78, 0.25], undefined, 0.1).level; });

  // L'astre : un cœur de verre, trois couronnes de touches en relief qui tournent chacune à son pas.
  const star = stage.group(V(ASTRE.x, ASTRE.y, ASTRE.z)); star.rotation.x = 0.62;
  const core = stage.lamp(new THREE.SphereGeometry(0.0125, 32, 22), [1, 0.74, 0.22], star, 1).level;
  stage.add(fuse(hoop(O, 0, 0, 0.0142, 0.0012, 'z', { n: 40 })), brass, star);
  const crown = (r, n, len, wd, tones, seed) => {
    const g = stage.group(new THREE.Vector3(), star), rnd = dice(seed), lists = tones.map(() => []);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, R = r + 0.0036 * (rnd() - 0.5), l = len * (0.8 + 0.4 * rnd()), up = 0.0016 * (rnd() - 0.5);
      lists[i % tones.length].push(tube(Array.from({ length: 9 }, (_, j) => { const u = j / 8, e = a + (l / R) * u, q = R + 0.0055 * u; return [O + q * Math.cos(e), q * Math.sin(e), up + 0.0012 * Math.sin(Math.PI * u)]; }), (u) => 0.0005 + wd * Math.sin(Math.PI * Math.min(1, 0.1 + 0.9 * u)) ** 0.7, { sides: 8 }));
    }
    lists.forEach((l, i) => stage.add(fuse(...l), tones[i], g));
    // Un cercle de laiton porte les touches.
    stage.add(hoop(O, 0, -0.0016, r + 0.0022, 0.0011, 'z', { n: 72 }), brass, g);
    return g;
  };
  const crowns = [
    crown(0.0225, 11, 0.0145, 0.0036, [paint('#ffd83e'), paint('#fff0a0'), paint('#f0a01a')], 3),
    crown(0.039, 16, 0.0185, 0.0039, [paint('#f6e58a'), paint('#9cc8d0'), paint('#ffd040')], 7),
    crown(0.056, 21, 0.0205, 0.0041, [paint('#3f7fcb'), paint('#1d3f9c'), paint('#b9d8e0')], 11),
  ];

  // Le croissant : deux lames de laiton doré, peintes en touches ; il s'incline pour avaler, et porte les billes gardées.
  const M = CRESCENT, moon = stage.group(V(M.x, M.y, M.z)), horn = stage.group(new THREE.Vector3(), moon);
  stage.add(fuse(tube([[O, 0.004, -M.z + 0.038], [O, 0.004, -M.r * 0.9]], 0.0021, { sides: 12 }), turned([[0.008, 0], [0.008, 0.0024], [0.0036, 0.0044]], [O, 0.004, -M.z + 0.0385], 24)), brass, moon);
  const rim = (f, n = 40) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
  const gilt = [paint('#f2ab1a', 0.22), paint('#ffd23c', 0.22), paint('#ffec94', 0.25)], tips = 0.62, skins = [[], [], []];
  const crescent = (u, v) => { const a = tips + u * (Math.PI * 2 - 2 * tips), th = 0.0132 * Math.sin(Math.PI * u) ** 0.75, r = M.r - th * v; return [r * Math.cos(a), r * Math.sin(a), th]; };
  for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) {
    const u0 = (i + (j % 2) * 0.5) / 9.5, u1 = Math.min(1, u0 + 0.17), v = 0.12 + j * 0.2;
    skins[(i + j) % 3].push(tube(rim((q) => { const u = u0 + (u1 - u0) * q, [x, z, th] = crescent(u, v + 0.12 * Math.sin(Math.PI * q)); return [O + x, -0.0052 * Math.sin(Math.PI * Math.min(1, v)) * (th / 0.0132) - 0.0008, z]; }, 10), (q) => 0.0004 + 0.0031 * Math.sin(Math.PI * Math.min(1, 0.08 + 0.92 * q)) ** 0.7 * Math.min(1, 0.25 + Math.sin(Math.PI * u0) * 1.2), { sides: 8 }));
  }
  skins.forEach((l, i) => stage.add(fuse(...l), gilt[i], horn));
  stage.add(fuse(tube(rim((u) => { const [x, z] = crescent(u, 0); return [O + x, 0.0012, z]; }, 60), 0.0017, { sides: 9 })), brass, horn);
  const pearls = [0.36, 0.5, 0.64].map((u) => { const [x, z] = crescent(u, 1.75); return stage.lamp(ball3(O + x, -0.001, z, 0.0036, { n: 18 }), [1, 0.82, 0.36], horn, 0.1).level; });
  const beam = uniform(0), ray = stage.add(new THREE.CylinderGeometry(0.012, 0.024, 0.07, 32, 1, true).translate(0, 0.036, 0), beamMaterial(beam, [2.2, 1.5, 0.5]), stage.group(V(MOON.x, MOON.y, 0))); ray.renderOrder = 8;

  // Le cyprès : il suit sa racine ; la cime, plus souple, prend du retard et s'incline.
  const tree = stage.group(V(CYPRESS.rest, CYPRESS.y, 0)), bend = [];
  stage.add(turned([[0.0135, 0.001], [0.0135, 0.0035], [0.007, 0.0055], [0.0052, 0.02]], null, 28), paint('#5a3a1c'), tree);
  const greens = [paint('#1f5a34', 0.7), paint('#0f3426', 0.7), paint('#5f8436', 0.7)];
  for (const [k, z, hh, r, n] of [[0, 0.012, 0.052, 0.0165, 52], [1, 0.044, 0.046, 0.0125, 42], [2, 0.074, 0.044, 0.0082, 30]]) {
    const g = stage.group(new THREE.Vector3(0, k ? [0, 0.032, 0.03][k] : 0.012, 0), k ? bend[k - 1] : tree); bend.push(g);
    strands(O, 0, 0, hh, r, k * 2 + 1, n).forEach((l, i) => stage.add(fuse(...l), greens[i], g));
    stage.add(turned([[r * 0.4, 0], [r * 0.72, hh * 0.18], [r * 0.7, hh * 0.45], [r * 0.3, hh * 0.8], [0, hh * 0.95]], null, 18), greens[1], g);
    void z;
  }
  let lean = 0, leanV = 0;

  // La cloche, dans son beffroi.
  const T = TOWER, bell = stage.group(V(T.x, T.y, 0.0862));
  stage.add(fuse(turned([[0.0088, -0.0172], [0.0084, -0.0158], [0.0058, -0.0096], [0.005, -0.004], [0.003, -0.0012], [0, -0.0008]], null, 32), cyl(O, 0, -0.0004, 0.0012, 0.0012, 0.024, { axis: 'x', n: 10 })), brass, bell);
  const clapper = stage.group(new THREE.Vector3(0, -0.003, 0), bell);
  stage.add(fuse(ball3(O, 0, -0.0152, 0.0026, { n: 14 }), tube([[O, 0, 0], [O, 0, -0.0145]], 0.0008, { sides: 6 })), steel, clapper);
  // Fenêtres de la maison jaune.
  const m = (HOME.x0 + HOME.x1) / 2, windows = [-0.0115, 0.0115].map((u) => stage.lamp(box(m + u - 0.0038, HOME.y0 - 0.0008, 0.0466, m + u + 0.0038, HOME.y0 + 0.0004, 0.0578), [1, 0.66, 0.16], undefined, 0.5).level);

  // Dans la descente : le cœur du tournesol s'ouvre, une braise d'orange entre les graines.
  const print = printed(stage, FLOWER, 6, (d) => { d.disc(FLOWER.x, FLOWER.y, 0.08).fill('#c97a14'); sunflower(d.g); }, ['#4a1c02', '#ff9a20']), open = hatchway(stage, FLOWER, { need: 6, hub: 0.0125, mats: print.mats, rim: brass });
  const light = markers(stage, [...BEACONS, ...NIGHT]), choose = signs(stage, [[RAMPS.toits[0][0], 0.607], [RAMPS.spirale[0][0], 0.607], [MOON.x, 0.607]]);

  return (game, dt) => {
    open(game, dt); light(game, dt); choose(game, dt);
    const now = stage.time, off = game.tilted ? 0 : 1, E = t.engine, way = t.sky.way, joy = stage.ease('joy', game.now < game.burst || game.multi ? 1 : 0, 6);
    print.heat.value = 0.4 + 0.25 * game.panels + 0.12 * Math.sin(now * 2.4);
    // Le ciel : les disques suivent la physique, l'astre suit le ciel.
    const drive = stage.ease('drive', E.ball ? 2.6 + 0.35 * E.clock : E.out ? 1.8 : 1, 3);
    t.swirls.forEach((s, i) => (discs[i].rotation.y += dt * 1.15 * s.power * (i ? 1.2 : drive)));
    const spin = stage.ease('spin', off * way * (0.5 + 0.5 * drive + 0.9 * joy), 2.2);
    crowns.forEach((g, i) => { g.rotation.y += dt * spin * [1.5, -0.85, 0.55][i]; g.rotation.x = 0.07 * Math.sin(now * (0.7 + i * 0.23) + i); g.rotation.z = 0.07 * Math.cos(now * (0.6 + i * 0.19) + i * 2); });
    star.position.y = ASTRE.z + 0.0018 * Math.sin(now * 0.8);
    core.value = off * (0.42 + 0.08 * Math.sin(now * 3.1) + 0.5 * joy + (E.ball ? 0.06 * E.lit : 0));
    beads.forEach((l, i) => (l.value = off * (E.ball ? (i < E.lit ? 1.4 : 0.08) : E.out ? 0.35 + 0.9 * (Math.floor(now * 9 * way) % STARS === (way > 0 ? i : i - STARS + 1) || (((Math.floor(now * 9) % STARS) + STARS) % STARS) === i ? 1 : 0) : 0.12 + 0.12 * Math.sin(now * 1.3 + i))));
    lights.forEach((q, i) => (q.core.value = off * (game.over ? 0.35 + 0.35 * Math.sin(now * 1.6 + i * 1.7) : 0.12 + 1.1 * game.sky(i + 1))));
    back.level.value = off * (0.7 + 0.12 * joy) + 0.08;
    // La lune.
    const gulp = Math.exp(-Math.max(0, game.now - (game.moonAt ?? -9)) * 2.2) * (game.moonAt > 0 ? 1 : 0), full = game.kept ?? 0;
    horn.rotation.set(0.05 * Math.sin(now * 0.9) + 0.5 * gulp * Math.sin((game.now - game.moonAt) * 7), 0.12 * Math.sin(now * 0.5), 0.42 + 0.06 * Math.sin(now * 0.7));
    pearls.forEach((l, i) => (l.value = off * (game.multi?.kind === 'nuit' ? 0.3 + 1.2 * ((Math.floor(now * 7) + i) % 2) : i < full ? 1.2 : game.lockLit && i === full ? 0.35 + 0.6 * (Math.sin(now * 6) > 0 ? 1 : 0) : 0.06)));
    beam.value = off * (stage.ease('beam', game.wanted('lune') ? 0.16 : 0, 4) + 0.5 * gulp);
    ray.visible = beam.value > 0.01;
    // Le cyprès : ressort amorti derrière sa racine.
    tree.position.x = t.tree.x - AXIS;
    const hit = Math.max(0, 0.35 - (game.now - (game.bentAt ?? -9))) * 1.4, goal = -t.tree.vx * 0.9 + 0.1 * Math.sin(now * 2.1) * (0.3 + t.tree.amp) + hit * Math.sin(now * 38) * 0.3;
    leanV += (-120 * (lean - goal) - 9 * leanV) * dt; lean = Math.max(-0.5, Math.min(0.5, lean + leanV * dt));
    bend.forEach((g, i) => (g.rotation.z = lean * (0.35 + 0.35 * i) + 0.025 * Math.sin(now * 3.3 + i * 1.4)));
    // La cloche.
    const rung = game.now - (game.bellAt ?? -9), amp = 0.95 * Math.exp(-Math.max(0, rung) * 1.1) * (rung < 6 ? 1 : 0);
    bell.rotation.z = amp * Math.sin(rung * 10.5); clapper.rotation.z = -0.8 * amp * Math.sin(rung * 10.5 - 0.7);
    const home = off * stage.ease('home', game.wanted('chambre') ? 1.25 : 0.55, 3) * (0.94 + 0.06 * Math.sin(now * 11) * Math.sin(now * 7.3));
    windows.forEach((l) => (l.value = home)); stage.panes?.forEach((l) => (l.value = home));
  };
}
