// Les cinq mécanismes à l'image : wagon fantôme, aiguille aimantée, écluse, totem, amarrage.
import * as THREE from 'three/webgpu';
import { uniform } from 'three/tsl';
import { DIAL, DOCK, RAIL, SAS, TOTEM, hourAngle } from '../kit/engines.js';
import { V, turned } from './geo.js';
import { glassMaterial, poolMaterial } from './materials.js';

const cube = (x, y, z, w, h, d) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const ball = (x, y, z, r, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 22, 16).scale(sx, sy, sz).translate(x, y, z);
const wheel = (x, y, z, r, w) => new THREE.CylinderGeometry(r, r, w, 22).rotateX(Math.PI / 2).translate(x, y, z);
const loop = (r, t, n = 64) => new THREE.TorusGeometry(r, t, 8, n).rotateX(Math.PI / 2);
const disc = (r) => new THREE.CircleGeometry(r, 48).rotateX(-Math.PI / 2);

const DRAW = {
  train(s, M) {
    const red = s.mat('#8c1620', { rough: 0.16 }), black = s.mat('#17131a', { rough: 0.3 }), bone = s.mat('#ece4cd', { rough: 0.45 });
    const g = s.group(V(RAIL.from, RAIL.y)), fire = uniform(0), eyes = [];
    // Wagon ouvert : la bille s'y assoit. Une tête de mort en proue.
    for (const z of [-0.0185, 0.0185]) s.add(cube(0, 0.0155, z, 0.046, 0.017, 0.003), red, g), s.add(cube(0, 0.0245, z, 0.049, 0.0022, 0.0042), s.brass, g);
    s.add(cube(0.0225, 0.019, 0, 0.003, 0.026, 0.038), red, g);
    s.add(cube(0, 0.0065, 0, 0.046, 0.003, 0.036), black, g);
    for (const x of [-0.014, 0.014]) for (const z of [-0.0205, 0.0205]) s.add(wheel(x, 0.0056, z, 0.0056, 0.0026), s.brass, g), s.add(wheel(x, 0.0056, z * 1.05, 0.0024, 0.003), black, g);
    s.add(ball(-0.0275, 0.0175, 0, 0.0092, 0.85, 1.05, 1), bone, g);
    s.add(cube(-0.0305, 0.0095, 0, 0.007, 0.005, 0.009), bone, g);
    for (const z of [-0.0036, 0.0036]) eyes.push(s.lamp(ball(-0.0342, 0.0185, z, 0.0024), [0.4, 1, 0.35], g, 1).level);
    const pool = s.add(disc(0.05), poolMaterial(fire, [0.35, 1, 0.3]), g);
    pool.position.y = 0.0015; pool.renderOrder = 3;
    // La voie, encastrée dans le plateau.
    const rails = s.group(V(0, RAIL.y));
    for (const dz of [-0.0185, 0.0185]) s.add(cube((RAIL.from + RAIL.to) / 2, 0.0006, dz, RAIL.from - RAIL.to + 0.05, 0.0009, 0.0013), s.steel, rails);
    return (game, dt) => {
      const u = M.rise * M.rise * (3 - 2 * M.rise);
      rails.visible = g.visible = M.rise > 0.01;
      g.position.set(V(M.x, 0).x, -0.045 * (1 - u) + 0.0006 * Math.abs(Math.sin(s.time * 24)) * u, -RAIL.y);
      g.rotation.z = -0.5 * Math.sin(Math.PI * (M.hop ?? 0));
      fire.value = u * (0.35 + 0.25 * Math.sin(s.time * 9));
      for (const e of eyes) e.value = 0.8 + 0.5 * Math.sin(s.time * 13);
    };
  },
  aiguille(s, M) {
    const g = s.group(V(DIAL.x, DIAL.y, 0.0026)), arm = s.group(new THREE.Vector3(), g), hot = uniform(0), right = uniform(0), blue = s.mat([0.1, 0.2, 0.55], { metal: true, rough: 0.16 });
    // Aiguille Breguet : tige, pomme évidée où la bille se prend.
    s.add(cube(0.017, 0, 0, 0.038, 0.0018, 0.0032), blue, arm);
    s.add(cube(-0.011, 0, 0, 0.018, 0.0018, 0.0046), blue, arm);
    s.add(loop(0.0142, 0.0017), blue, arm).position.x = DIAL.r;
    s.add(turned([[0.0062, -0.0012], [0.0062, 0.002], [0.004, 0.0038], [0, 0.0042]], null, 30), s.brass, g);
    const halo = s.add(disc(0.026), poolMaterial(hot, [0.35, 0.6, 1.4]), arm);
    halo.position.set(DIAL.r, -0.0012, 0); halo.renderOrder = 3;
    // L'heure demandée : une lumière verte sur le cercle, et la flèche du départ.
    const mark = s.group(new THREE.Vector3(), g), spot = s.add(disc(0.02), poolMaterial(right, [0.25, 1.5, 0.45]), mark);
    spot.position.set(DIAL.r, -0.0009, 0); spot.renderOrder = 4;
    const tip = new THREE.Shape([[-0.006, 0], [0.006, 0], [0, 0.017]].map(([x, y]) => new THREE.Vector2(x, y)));
    const arrow = s.lamp(new THREE.ShapeGeometry(tip).rotateX(-Math.PI / 2), [0.25, 1, 0.4], mark, 0);
    arrow.mesh.position.set(DIAL.r, 0.0004, 0.02); // dans le sens des aiguilles
    arrow.mesh.rotation.y = Math.PI;
    return (game, dt) => {
      const u = M.rise, held = !!M.ball;
      g.visible = u > 0.01;
      g.position.y = 0.0026 - 0.012 * (1 - u);
      arm.rotation.y = M.angle;
      hot.value = u * (held ? 1.3 : 0.5 + 0.3 * Math.sin(s.time * 6));
      mark.visible = held && !!game.machine?.goal;
      if (!mark.visible) return;
      mark.rotation.y = hourAngle(game.machine.goal.at);
      const near = Math.abs(((M.hour - game.machine.goal.at + 18) % 12) - 6) < 0.09;
      right.value = near ? 2.4 : 0.8 + 0.3 * Math.sin(s.time * 8);
      arrow.level.value = near ? 1.4 : 0.5;
    };
  },
  ecluse(s, M) {
    const g = s.group(V(SAS.x, SAS.y)), gates = [-1, 1].map((k) => { const q = s.group(new THREE.Vector3(0, 0, k * 0.02), g); s.add(cube(0, 0.018, 0, 0.044, 0.036, 0.0028), s.mat('#2f5a4c', { rough: 0.4 }), q); for (const y of [0.008, 0.02, 0.032]) s.add(cube(0, y, k * 0.0018, 0.045, 0.0022, 0.0014), s.brass, q); return q; });
    // La cuve de verre, l'eau qui monte, et ses quatre crans.
    const tank = glassMaterial([0.55, 0.95, 0.9], { alpha: 0.1 }), water = glassMaterial([0.1, 0.75, 0.7], { alpha: 0.5, glow: uniform(1.1) });
    const glass = s.add(new THREE.CylinderGeometry(0.0205, 0.0205, 0.13, 40, 1, true).translate(0, 0.065, 0), tank.material ?? tank, g);
    const sea = s.add(new THREE.CylinderGeometry(0.0195, 0.0195, 1, 40).translate(0, 0.5, 0), water.material ?? water, g);
    glass.renderOrder = 6; sea.renderOrder = 5;
    const marks = [0, 1, 2, 3].map((i) => { const l = s.lamp(loop(0.0212, 0.0011, 48), [0.2, 1, 0.8], g, 0); l.mesh.position.y = 0.03 + i * 0.03; return l; });
    return () => {
      const u = M.rise, level = M.level;
      g.visible = u > 0.01;
      g.position.y = -0.14 * (1 - u);
      gates[0].position.y = -0.036 * (M.ball ? 0 : 1); // la porte du bas attend la bille
      const h = M.ball ? 0.02 + 0.108 * Math.min(1, M.at / 3.4) : 0.004;
      sea.scale.y += (h - sea.scale.y) * 0.25;
      marks.forEach((l, i) => (l.level.value = i < level ? (level === SAS.full ? 0.9 + 0.7 * Math.sin(s.time * 22) : 0.9) : 0.06));
    };
  },
  totem(s, M) {
    const wood = s.mat('#6b4326', { rough: 0.62 }), dark = s.mat('#3b2414', { rough: 0.7 }), PAINT = [['#e8a11c', [1, 0.6, 0.05]], ['#c4461a', [1, 0.25, 0.05]], ['#1c7fa8', [0.1, 0.6, 1]], ['#d9b23a', [1, 0.85, 0.3]]];
    const g = s.group(V(TOTEM.x, TOTEM.y)), post = s.group(new THREE.Vector3(), g);
    post.scale.y = TOTEM.top / 0.07;
    s.add(turned([[0.0195, 0], [0.0195, 0.0045], [0.0175, 0.006], [0, 0.006]], null, 40), s.brass, g);
    s.add(new THREE.CylinderGeometry(0.0158, 0.0165, 0.066, 28).translate(0, 0.037, 0), wood, post);
    for (const y of [0.0095, 0.066]) s.add(loop(0.0163, 0.0016, 40), dark, post).position.y = y;
    // Quatre visages : la face payante est celle que voit le joueur.
    const faces = PAINT.map(([c, glow], i) => {
      const q = s.group(new THREE.Vector3(), post), p = s.mat(c, { rough: 0.35 });
      q.rotation.y = (i * Math.PI) / 2;
      s.add(ball(0, 0.041, 0.0118, 0.0125, 0.92, 1.45, 0.62), p, q);
      s.add(cube(0, 0.038, 0.0196, 0.0042, 0.011, 0.0042), dark, q);
      s.add(cube(0, 0.0275, 0.0182, 0.0115, 0.0036, 0.0026), dark, q);
      s.add(cube(0, 0.0535, 0.0172, 0.017, 0.0032, 0.0034), dark, q);
      for (const x of [-1, 1]) s.add(ball(x * 0.0142, 0.047, 0.0065, 0.0042, 0.6, 1.5, 0.6), i % 2 ? s.brass : p, q);
      if (i === 0) for (let k = -2; k <= 2; k++) s.add(new THREE.ConeGeometry(0.0021, 0.0095, 8).translate(0, 0.0125, 0).rotateZ(-k * 0.42).translate(0, 0.058, 0.0135), p, q);
      if (i === 1) for (const x of [-1, 1]) s.add(new THREE.ConeGeometry(0.0034, 0.009, 10).translate(x * 0.0075, 0.066, 0.0125), p, q);
      if (i === 2) for (const x of [-0.006, 0, 0.006]) s.add(ball(x, 0.0205, 0.0185, 0.0018, 0.8, 1.9, 0.8), s.steel, q);
      if (i === 3) s.add(turned([[0.0135, 0.063], [0.0148, 0.074], [0.0125, 0.074]], null, 28), s.brass, q);
      return [-1, 1].map((x) => s.lamp(ball(x * 0.0048, 0.0465, 0.0188, 0.0023), glow, q, 0.1).level);
    });
    const lit = uniform(0), pool = s.add(disc(0.045), poolMaterial(lit, [1, 0.6, 0.15]), g);
    pool.position.y = 0.0016; pool.renderOrder = 3;
    return (game) => {
      post.rotation.y = -(M.turn * Math.PI) / 2;
      const on = game.machine?.lit && !game.over;
      faces.forEach((l, i) => l.forEach((e) => (e.value = i === M.face ? (on ? 0.9 + 0.4 * Math.sin(s.time * 6) : 0.35) : 0.05)));
      lit.value = on ? 0.4 : 0;
    };
  },
  amarrage(s, M) {
    const g = s.group(V(DOCK.x, DOCK.y)), ringLevel = uniform(0), hull = s.mat([0.66, 0.69, 0.73], { metal: true, rough: 0.2 }), red = s.mat('#c2321e', { rough: 0.25 });
    s.add(turned([[0.0215, 0.0002], [0.0215, 0.0016], [0.0185, 0.0024], [0.0168, 0.0004]], null, 60), hull, g);
    const pool = s.add(disc(0.052), poolMaterial(ringLevel, [0.4, 0.8, 1.6]), g);
    pool.position.y = 0.0014; pool.renderOrder = 3;
    // Trois mâchoires d'amarrage : elles se referment, basses, sous l'équateur de la bille.
    const jaws = [0, 1, 2].map((i) => { const q = s.group(new THREE.Vector3(), g); q.rotation.y = (i * 2 * Math.PI) / 3 + Math.PI / 2; const c = s.group(new THREE.Vector3(), q); s.add(cube(0, 0.0032, 0, 0.012, 0.0044, 0.007), red, c); s.add(cube(-0.0052, 0.0052, 0, 0.0026, 0.0052, 0.0078), hull, c); return c; });
    const lamps = Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return s.lamp(ball(0.0262 * Math.cos(a), 0.0012, 0.0262 * Math.sin(a), 0.0015), [0.4, 0.8, 1], g, 0).level; });
    return () => {
      g.visible = M.rise > 0.01;
      g.position.y = -0.012 * (1 - M.rise);
      const held = !!M.ball;
      jaws.forEach((c) => (c.position.x += ((held ? 0.0195 : 0.0285) - c.position.x) * 0.2));
      lamps.forEach((l, i) => (l.value = held ? 0.7 + 0.7 * Math.sin(s.time * 14) : (Math.floor(s.time * 14) % 12 === i ? 1.4 : 0.12)));
      ringLevel.value = M.rise * (held ? 0.9 : 0.45 + 0.25 * Math.sin(s.time * 5));
    };
  },
};
/** Où montrer le mécanisme quand une mission le demande : [clef, x, y]. */
export const ENGINE_SPOT = { train: ['train', RAIL.from - 0.02, RAIL.y], aiguille: ['aiguille', DIAL.x, DIAL.y + DIAL.r], ecluse: ['ecluse', 0.034, 0.672], totem: ['totem', TOTEM.x - 0.02, TOTEM.y], amarrage: ['amarrage', DOCK.x, DOCK.y] };
export function engines(stage) {
  const M = stage.world.table.engine;
  return M && DRAW[M.kind] ? DRAW[M.kind](stage, M) : () => {}; // les autres sont dessinés par leur table
}
