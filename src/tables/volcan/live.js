// Pièces mobiles du Temple : pont-levis et ses chaînes, serpent, lave, braises, torches, masques.
import * as THREE from 'three/webgpu';
import { uniform } from 'three/tsl';
import { AXIS, LANE, LEFT } from '../../kit/cabinet.js';
import { beamMaterial, lavaMaterial } from '../../view/materials.js';
import { V, ball3, box, fuse, roughen, standing, tube, turned } from '../../view/geo.js';
import { signs } from '../../view/bonus.js';
import { hatchway, lanterns, printed } from '../../view/window.js';
import { sun } from './art.js';
import { CONE, RAMPS, SERPENT, SUN, TEMPLE } from './plan.js';
import { TORCHES, radius } from './look.js';

const O = AXIS;
/** Lune, soleil, jaguar : médaillons en relief. */
export function face(stage, g, s) {
  const w = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]);
  if (!['lune', 'soleil', 'jaguar'].includes(s.name)) return false;
  stage.add(new THREE.BoxGeometry(w, 0.026, 0.003), stage.mat({ lune: '#1a2c5c', soleil: '#a8321a', jaguar: '#0f7a6a' }[s.name], { rough: 0.22 }), g);
  const gold = s.name === 'lune' ? stage.steel : stage.brass, put = (geo, m = gold) => (stage.add(geo, m, g).position.z = 0.0018);
  if (s.name === 'lune') { const pts = []; for (let i = 0; i <= 14; i++) { const a = -1.9 + (3.8 * i) / 14; pts.push([O - 0.0015 + 0.0082 * Math.cos(a + Math.PI), 0.0082 * Math.sin(a + Math.PI)]); } for (let i = 14; i >= 0; i--) { const a = -1.6 + (3.2 * i) / 14; pts.push([O + 0.0016 + 0.0064 * Math.cos(a + Math.PI), 0.0072 * Math.sin(a + Math.PI)]); } put(fuse(standing(pts, -0.0012, 0.0012, { bevel: 0.0003 }))); }
  else if (s.name === 'soleil') put(fuse(standing(Array.from({ length: 24 }, (_, i) => { const a = (i * Math.PI) / 12, r = i % 2 ? 0.0058 : 0.0095; return [O + r * Math.cos(a), r * Math.sin(a)]; }), -0.0012, 0.0012, { bevel: 0.0003 }), ball3(O, -0.0008, 0, 0.0042, { sy: 0.5, n: 20 })));
  else {
    put(fuse(ball3(O, 0, 0, 0.0082, { sy: 0.4, sz: 0.92, n: 26 }), ...[-1, 1].map((e) => ball3(O + e * 0.0068, 0, 0.0072, 0.0033, { sy: 0.5, n: 14 })), ball3(O, -0.0032, -0.0032, 0.0038, { sy: 0.6, sz: 0.7, n: 16 })));
    put(fuse(...[-1, 1].map((e) => ball3(O + e * 0.0034, -0.0032, 0.0014, 0.0015, { n: 10 })), ball3(O, -0.0056, -0.0016, 0.0013, { n: 10 }), ...[-1, 1].flatMap((e) => [[5, 5.4], [5.8, 1], [4.6, -4.2]].map(([a, b]) => ball3(O + e * a * 0.001, -0.0021, b * 0.001, 0.0008, { n: 8 })))), stage.dark);
  }
  return true;
}
/** Masques maudits : bois peint, yeux creux, dents. */
export function dropFace(stage, g, s, w) {
  const c = ['#a8321a', '#0f7a6a', '#c8862a'][s.index];
  stage.add(new THREE.BoxGeometry(w, 0.028, 0.0028).translate(0, 0.014, 0), stage.mat('#3a2010', { rough: 0.5 }), g);
  const shield = [[-0.0115, 0.0245], [-0.0065, 0.027], [0.0065, 0.027], [0.0115, 0.0245], [0.0095, 0.0085], [0.004, 0.002], [-0.004, 0.002], [-0.0095, 0.0085]].map(([a, h]) => [O + a, h]);
  const lift = (geo, m) => (stage.add(geo, m, g).position.z = 0.0014);
  lift(fuse(standing(shield, -0.003, 0.003, { bevel: 0.001 })), stage.mat(c, { rough: 0.3 }));
  lift(fuse(...[-1, 1].map((e) => ball3(O + e * 0.0048, -0.0032, 0.0178, 0.0026, { sy: 0.4, sz: 0.62, n: 16 })), box(O - 0.0055, -0.0042, 0.0062, O + 0.0055, -0.0032, 0.0096)), stage.dark);
  lift(fuse(...[-1, 1].map((e) => tube([[O + e * 0.0015, -0.0037, 0.021], [O + e * 0.0055, -0.0042, 0.0222], [O + e * 0.0092, -0.0035, 0.0205]], 0.0009, { step: 0.001, sides: 7 })), tube([[O, -0.0038, 0.0195], [O, -0.0056, 0.0135], [O, -0.0042, 0.0122]], 0.0013, { step: 0.001, sides: 8 }), ...[0, 1, 2, 3].map((i) => box(O - 0.0048 + i * 0.0026, -0.0048, 0.0066, O - 0.003 + i * 0.0026, -0.004, 0.0092))), stage.ivory);
  return true;
}

function dusk(c, W, H) {
  const s = c.createLinearGradient(0, 0, 0, H);
  for (const [t, k] of [[0, '#0c1838'], [0.35, '#3a2a5a'], [0.6, '#b04a34'], [0.8, '#f0903a'], [1, '#ffd070']]) s.addColorStop(t, k);
  c.fillStyle = s; c.fillRect(0, 0, W, H);
  let q = 7; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(255,240,210,${0.2 + 0.7 * r()})`; c.beginPath(); c.arc(r() * W, r() * H * 0.42, 0.6 + r() * 1.3, 0, 7); c.fill(); }
  const sun = c.createRadialGradient(W * 0.53, H * 0.66, 0, W * 0.53, H * 0.66, W * 0.26); sun.addColorStop(0, 'rgba(255,240,180,.95)'); sun.addColorStop(0.22, 'rgba(255,200,100,.75)'); sun.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = sun; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(${i % 2 ? '255,150,90' : '90,40,70'},.16)`; c.beginPath(); c.ellipse(r() * W, H * (0.3 + 0.35 * r()), W * (0.05 + 0.13 * r()), H * 0.022, 0, 0, 7); c.fill(); }
  const ridge = (y, a, col, f) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 6) c.lineTo(x, H * (y - a * (0.5 + 0.5 * Math.sin(x * f + y * 40)) * (0.6 + 0.4 * Math.sin(x * f * 2.7)) - 0.012 * Math.sin(x * f * 11))); c.lineTo(W, H); c.fill(); };
  ridge(0.74, 0.16, '#7a3a48', 0.0062);
  const pyr = (x, y, w, h, n, k) => { for (let i = 0; i < n; i++) { const u = i / n; c.fillStyle = k[i % 2]; c.fillRect(x - (w / 2) * (1 - u * 0.86), y - (h * (i + 1)) / n, w * (1 - u * 0.86), h / n + 1); } c.fillStyle = k[0]; c.fillRect(x - w * 0.09, y - h * 1.2, w * 0.18, h * 0.2); c.fillRect(x - w * 0.025, y - h, w * 0.05, h); };
  pyr(W * 0.72, H * 0.8, W * 0.2, H * 0.34, 7, ['#5a2c3a', '#6c3642']); pyr(W * 0.33, H * 0.82, W * 0.13, H * 0.22, 6, ['#6a3440', '#7c4048']);
  ridge(0.86, 0.07, '#2c2a34', 0.013); ridge(0.94, 0.05, '#14201c', 0.023);
  c.strokeStyle = '#201820'; c.lineWidth = 2.4; for (const [x, y] of [[0.44, 0.32], [0.48, 0.29], [0.51, 0.34], [0.62, 0.26]]) { c.beginPath(); c.moveTo(x * W - 11, y * H - 5); c.quadraticCurveTo(x * W - 4, y * H - 7, x * W, y * H); c.quadraticCurveTo(x * W + 4, y * H - 7, x * W + 11, y * H - 5); c.stroke(); }
}

/** Une torche orange par grand tir : [tir, x, y, demi-largeur de l'arceau]. */
const FIRES = [['orbite-g', 0.034, 0.672], ['liane', RAMPS.liane[0][0], 0.634], ['temple', TEMPLE.x, 0.66, 0.036], ['volcan', RAMPS.volcan[0][0], 0.634], ['orbite-d', 0.5265, 0.672]];
const FIRE = [[0.0035, 0.036], [0.0095, 0.0405], [0.0118, 0.047], [0.0092, 0.0545], [0.005, 0.0615], [0.0016, 0.0685]];

/** Et la nuit : les petits tirs. */
const NIGHT = [['captif', AXIS - 0.1935, 0.66, 0, 0.018], ['lune', AXIS - 0.096, 0.684, 0, 0.006], ['soleil', AXIS - 0.063, 0.7, 0, 0.006], ['jaguar', AXIS + 0.1925, 0.662, 0, 0.018], ['masque', 0.0165, 0.495, 0, 0.012]];
export function live(stage) {
  const t = stage.table, { brass, dark, ivory, uTime } = stage;
  const paint = (c, rough = 0.3) => stage.mat(c, { rough }), metal = (c, rough = 0.25) => stage.mat(c, { metal: true, rough });
  const w = LANE.right - LEFT - 0.004, sky = stage.panel(w, 0.246, dusk, { px: 1400, level: 0.7 });
  sky.mesh.position.copy(V(LEFT + 0.002 + w / 2, 1.4325, 0.161));

  // Pont-levis : dalle de pierre à glyphes, charnière au ras du plateau, deux chaînes.
  const T = TEMPLE, half = T.half - 0.0015, H = 0.0345, bridge = stage.group(V(T.x, T.front, 0.0008));
  stage.add(roughen(new THREE.BoxGeometry(half * 2, H, 0.0032, 30, 16, 2).translate(0, H / 2, 0), 0.00035, 260, 3), paint('#a48c62', 0.75), bridge);
  stage.add(fuse(...[0.004, 0.0305].map((h) => box(O - half, -0.0022, h - 0.0011, O + half, -0.0014, h + 0.0011)), ...[-1, 1].map((s) => box(O + s * (half - 0.004) - 0.0011, -0.0022, 0.004, O + s * (half - 0.004) + 0.0011, -0.0014, 0.0305)), ...[-1, 1].map((s) => turned([[0.0024, 0], [0.0024, 0.0012], [0, 0.0016]], null, 16).rotateX(Math.PI / 2).translate(s * (half - 0.004), 0.0305, 0.0016))), brass, bridge);
  const step = (a, h, s) => tube([[O + a, -0.0019, h], [O + a, -0.0019, h + 3 * s], [O + a + 3 * s, -0.0019, h + 3 * s], [O + a + 3 * s, -0.0019, h + s], [O + a + 1.6 * s, -0.0019, h + s]], 0.0008, { step: 0.0006, sides: 6 });
  stage.add(fuse(...[-0.0215, -0.0125, 0.0045, 0.0135].map((a) => step(a, 0.0115, 0.0026)), ball3(O, -0.0018, 0.0172, 0.0042, { sy: 0.4, n: 18 })), metal('#c98a34'), bridge);
  const links = [-1, 1].map((s) => ({ s, mesh: stage.add(new THREE.CylinderGeometry(0.0007, 0.0007, 1, 7).translate(0, 0.5, 0), metal('#6a5a40', 0.4)), from: V(T.x + s * (half - 0.004), T.front - 0.004, 0.0445) }));
  const tip = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);

  // Lave : bouche du cratère et cinq coulées dans les plis du cône.
  const heat = uniform(0.6), lava = lavaMaterial(heat, uTime, { scale: 13 });
  const pool = stage.add(new THREE.CircleGeometry(0.0185, 40).rotateX(-Math.PI / 2), lava);
  pool.position.copy(V(CONE.x, CONE.y, CONE.h - 0.009));
  const run = (a0, len, width, seed) => tube(Array.from({ length: 34 }, (_, i) => { const u = i / 33, z = CONE.h + 0.0008 - u * len, a = a0 + 0.24 * Math.sin(u * 7 + seed) * u, r = radius(Math.max(0, z)) + 0.0016; return [CONE.x + r * Math.cos(a), CONE.y + r * Math.sin(a), z]; }), (u) => width * (0.75 + 0.35 * Math.sin(u * 11 + seed) ** 2) * (u > 0.94 ? 1.25 : 1), { step: 0.003, sides: 10 });
  stage.add(fuse(run(-1.9, 0.165, 0.0036, 1), run(-1.1, 0.12, 0.003, 2.4), run(-0.35, 0.15, 0.0034, 4), run(-2.8, 0.13, 0.003, 5.5), run(1.6, 0.1, 0.003, 7)), lava);
  // Braises : elles volent lors des éruptions, crépitent sinon.
  const spark = new THREE.IcosahedronGeometry(0.0021, 1), embers = Array.from({ length: 26 }, (_, i) => { const e = stage.lamp(spark, i % 3 ? [1, 0.32, 0.05] : [1, 0.7, 0.2], undefined, 1); e.mesh.visible = false; return { ...e, v: new THREE.Vector3(), wait: i * 0.07 }; });
  const mouth = V(CONE.x, CONE.y, CONE.h - 0.004);

  // Torches.
  const blaze = uniform(1), flames = TORCHES.flatMap(([x, y, z]) => [[0.0085, 0.036, [2.6, 0.9, 0.18]], [0.0045, 0.022, [3, 2.2, 1]]].map(([r, h, c]) => { const m = stage.add(new THREE.ConeGeometry(r, h, 18, 5, true).translate(0, h / 2, 0), beamMaterial(blaze, c)); m.position.copy(V(x, y, z - 0.002)); m.renderOrder = 8; return m; }));

  // Serpent de jade : deux mâchoires, collerette de plumes, langue qui montre la direction.
  const jade = metal('#2c9a80', 0.22), gold = metal('#d8a040', 0.2), snake = stage.group(V(SERPENT.x, SERPENT.y, SERPENT.z));
  const skull = (flip) => { const g = new THREE.SphereGeometry(0.0205, 36, 20, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.5, 0.74, 0.98), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), k = x > 0 ? 1 - 0.3 * (x / 0.031) ** 2 : 1; p.setXYZ(i, x + 0.004, p.getY(i) * (x > 0 ? 1 - 0.35 * (x / 0.031) : 1), p.getZ(i) * k); } g.computeVertexNormals(); return flip ? g.rotateX(Math.PI) : g; };
  const top = stage.group(new THREE.Vector3(-0.012, 0.0095, 0), snake), low = stage.group(new THREE.Vector3(-0.012, -0.0105, 0), snake);
  stage.add(skull(false), jade, top).position.x = 0.012;
  const jaw = stage.add(skull(true), jade, low); jaw.position.x = 0.012; jaw.scale.y = 0.42;
  stage.add(fuse(...[-1, 1].flatMap((s) => [tube([[O + 0.007, s * 0.0135, 0.0095], [O + 0.0165, s * 0.0148, 0.0118], [O + 0.026, s * 0.011, 0.0085]], 0.0015, { step: 0.002, sides: 9 }), ball3(O + 0.0415, s * 0.0042, 0.0062, 0.0013, { n: 9 })])), gold, top);
  stage.add(fuse(...[-1, 1].flatMap((s) => [tube([[O + 0.0375, s * 0.0085, 0.001], [O + 0.039, s * 0.0085, -0.0035], [O + 0.0372, s * 0.0082, -0.0078]], (u) => 0.0014 * (1.1 - u), { step: 0.001, sides: 8 }), ...[0.012, 0.0185, 0.025, 0.031].map((a) => tube([[O + a, s * (0.0195 - a * 0.22), 0.0005], [O + a, s * (0.0192 - a * 0.22), -0.0036]], (u) => 0.001 * (1.15 - u), { step: 0.001, sides: 6 }))])), ivory, top);
  const eyes = stage.lamp(fuse(...[-1, 1].map((s) => ball3(O + 0.0175, s * 0.0148, 0.0078, 0.0031, { n: 16 }))), [1, 0.55, 0.08], top, 0.4).level;
  stage.add(fuse(...Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (0.06 + (0.88 * i) / 8), q = (r, b) => [O - 0.0065 - b, r * Math.cos(a), 0.001 + r * Math.sin(a)]; return tube([q(0.014, 0), q(0.0235, 0.004), q(0.0305, 0.01)], (u) => 0.0006 + 0.0026 * Math.sin(Math.PI * Math.min(1, u * 0.82 + 0.1)), { step: 0.0015, sides: 8 }); })), paint('#a8321a', 0.35), top);
  const tongue = stage.group(new THREE.Vector3(0.012, -0.0115, 0), snake);
  stage.add(fuse(tube([[O, 0, 0], [O + 0.022, 0, 0.0015], [O + 0.036, 0, 0]], 0.0011, { step: 0.002, sides: 7 }), ...[-1, 1].map((s) => tube([[O + 0.036, 0, 0], [O + 0.043, s * 0.0038, 0.0008]], 0.0007, { step: 0.001, sides: 6 }))), paint('#c02030', 0.2), tongue);
  let angle = Math.PI * 0.93, bite = 0;
  void dark; void LANE;

  // Dans la descente : le soleil du médaillon se fend, et la nuit de Titan luit entre les quartiers.
  const print = printed(stage, SUN, 4, sun, ['#1c0a52', '#7a4cff']), open = hatchway(stage, SUN, { need: 4, hub: 0.0125, mats: print.mats }), light = lanterns(stage, FIRES, FIRE, NIGHT);
  const choose = signs(stage, [[RAMPS.liane[0][0] - 0.004, 0.66, 0.112], [O, 0.7, 0.135], [RAMPS.volcan[0][0] + 0.004, 0.66, 0.112]], 0.86);

  return (game, dt) => {
    open(game, dt);
    light(game, dt);
    choose(game, dt);
    print.heat.value = 0.4 + 0.25 * game.panels + 0.12 * Math.sin(stage.time * 2.4);
    const now = stage.time, off = game.tilted ? 0 : 1, rage = game.multi?.kind === 'eruption' || game.mode?.final;
    // Pont : couché quand il est ouvert ; il tremble sous les coups.
    const shake = Math.exp(-Math.max(0, game.now - (game.roar ?? -9)) * 7) * 0.09 * Math.sin(now * 60) * (1 - t.door.open), o = t.door.open;
    bridge.rotation.x = (o * o * (3 - 2 * o)) * (Math.PI / 2 - 0.035) + Math.abs(shake) - 0.25 * Math.sin(Math.PI * Math.min(1, t.door.fire)) * t.door.fire * (1 - o) * 0.4;
    bridge.updateMatrixWorld();
    for (const l of links) {
      tip.set(l.s * (half - 0.004), 0.0305, 0.002).applyEuler(bridge.rotation).add(bridge.position);
      const d = tip.clone().sub(l.from), len = d.length();
      l.mesh.position.copy(l.from);
      l.mesh.scale.set(1, len, 1);
      l.mesh.quaternion.setFromUnitVectors(up, d.divideScalar(len));
    }
    // Lave et braises.
    const surge = Math.exp(-Math.max(0, game.now - (game.eruptAt ?? -9)) * 0.7);
    heat.value = off * stage.ease('heat', 0.35 + 0.28 * (game.locks ?? 0) + (rage ? 1.1 : 0) + 1.2 * surge, 2.5) * (0.9 + 0.1 * Math.sin(now * 5));
    pool.scale.setScalar(1 + 0.02 * Math.sin(now * 3));
    pool.position.y = CONE.h - 0.009 + 0.0022 * (game.locks ?? 0) + (rage ? 0.004 : 0);
    const count = !off ? 0 : rage || surge > 0.1 ? 26 : 2 + 3 * (game.locks ?? 0);
    embers.forEach((e, i) => {
      if (e.wait > 0) {
        e.wait -= dt;
        if (e.wait > 0 || i >= count) return void (e.wait = Math.max(e.wait, i >= count ? 0.2 : 0));
        const a = i * 2.4 + now * 7, s = (rage ? 0.16 : 0.07) * (0.5 + 0.5 * Math.abs(Math.sin(i * 5 + now)));
        e.mesh.visible = true;
        e.mesh.position.copy(mouth);
        e.v.set(s * Math.cos(a), (rage ? 0.62 : 0.34) * (0.75 + 0.25 * Math.sin(i * 3 + now)), s * Math.sin(a));
        e.t = 0;
        return;
      }
      e.t += dt;
      e.v.y -= 1.9 * dt;
      e.mesh.position.addScaledVector(e.v, dt);
      e.level.value = 1.7 * Math.exp(-e.t * 2.6);
      e.mesh.scale.setScalar(Math.max(0.1, 1 - e.t * 0.9));
      if (e.t > 0.95 || e.mesh.position.y < CONE.h * 0.5) { e.mesh.visible = false; e.wait = 0.05 + 0.5 * Math.abs(Math.sin(i * 7.7 + now)); }
    });
    flames.forEach((m, i) => { const f = Math.sin(now * 11 + i * 1.7) * 0.5 + Math.sin(now * 17.3 + i) * 0.5; m.scale.set(1 + 0.12 * f, 1 + 0.2 * Math.sin(now * 13 + i * 2.2) + 0.1 * f, 1 + 0.12 * f); m.rotation.z = 0.1 * f; });
    blaze.value = off * (2.6 + 0.5 * Math.sin(now * 19)) + 0.05;
    sky.level.value = off * 0.62 + 0.08 + 0.12 * surge;
    // Serpent : il vise quand il tient une bille, sinon il guette.
    const g = game.gun, busy = g?.shown;
    const b = game.playing.find((q) => !q.held), watch = b ? Math.atan2(b.y - SERPENT.y, b.x - SERPENT.x) : Math.PI * 0.95;
    const goal = busy ? game.aim : Math.max(2.45, Math.min(3.5, watch < 0 ? watch + Math.PI * 2 : watch));
    angle += (goal - angle) * (1 - Math.exp(-dt * (busy ? 30 : 3)));
    snake.rotation.y = angle;
    const spit = Math.exp(-Math.max(0, game.now - (game.spatAt ?? -9)) * 6);
    bite += ((busy ? 0.24 : 0.02 + 0.03 * Math.max(0, Math.sin(now * 0.9)) ** 8) + 0.35 * spit - bite) * (1 - Math.exp(-dt * 16));
    top.rotation.z = bite;
    low.rotation.z = -bite * 0.7;
    tongue.position.x = busy ? 0.016 + 0.003 * Math.sin(now * 16) : -0.012 + 0.024 * Math.max(0, Math.sin(now * 1.7)) ** 6;
    eyes.value = off * (busy ? 0.9 + 0.7 * Math.sin(now * 12) : 0.4);
  };
}
