// Les surprises à l'image : proies de chaque table, canon, miroirs, griffe. Même modèle pour toutes, habillé par la table.
import * as THREE from 'three/webgpu';
import { Fn, atan, float, length, mix, sin, smoothstep, uniform, uv, vec3, vec4 } from 'three/tsl';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { AXIS } from '../kit/cabinet.js';
import { beamMaterial } from './materials.js';
import { V, tube, turned } from './geo.js';

const ball = (x, y, z, r, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 22, 16).scale(sx, sy, sz).translate(x, y, z);
const rod = (a, b, r0, r1 = r0) => {
  const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), d = q.clone().sub(p), g = new THREE.CylinderGeometry(r1, r0, d.length(), 10);
  return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())).translate(...p.add(q).multiplyScalar(0.5).toArray());
};
/** Dans chaque groupe, les pièces d'une même matière n'en font plus qu'une : bien moins à dessiner. */
function weld(root) {
  const groups = [];
  root.traverse((o) => o.children.length && groups.push(o));
  for (const g of groups) {
    const by = new Map();
    for (const m of g.children) if (m.isMesh && !m.children.length && m.position.lengthSq() === 0 && m.renderOrder === 0) by.set(m.material, [...(by.get(m.material) ?? []), m]);
    for (const list of by.values()) if (list.length > 1) { list[0].geometry = mergeGeometries(list.map((m) => { const q = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); return q; })); g.remove(...list.slice(1)); }
  }
}
/** Chaque proie regarde vers +x, posée sur y = 0. Rend ce qui bouge en courant. */
const PREY = {
  foire(s, g, i) {
    const coat = s.mat(['#f6ead0', '#c8102e', '#2c5aa0', '#f0c040', '#7a2f86'][i % 5], { rough: 0.2 }), gold = s.brass, dark = s.mat('#2a1710', { rough: 0.4 });
    s.add(ball(0, 0.02, 0, 0.0088, 1.45, 0.95, 0.85), coat, g);
    s.add(rod([0.009, 0.023, 0], [0.0165, 0.036, 0], 0.005, 0.0034), coat, g);
    s.add(ball(0.0195, 0.0365, 0, 0.0042, 1.65, 0.95, 0.8), coat, g);
    s.add(rod([0.006, 0.03, 0], [0.014, 0.042, 0], 0.0024, 0.0015), dark, g); // crinière
    s.add(rod([-0.012, 0.024, 0], [-0.021, 0.013, 0], 0.0028, 0.001), dark, g);
    s.add(ball(-0.001, 0.0275, 0, 0.0056, 1.2, 0.5, 1.15), gold, g);
    const legs = [[0.008, 1], [0.008, -1], [-0.008, 1], [-0.008, -1]].map(([x, z]) => { const l = s.group(new THREE.Vector3(x, 0.017, z * 0.0045), g); s.add(rod([0, 0, 0], [0.002, -0.017, 0], 0.0025, 0.0016), coat, l); return l; });
    return (t) => { legs.forEach((l, k) => (l.rotation.z = 0.65 * Math.sin(t * 17 + (k % 3 ? 0 : Math.PI)))); g.position.y += 0.0035 * Math.abs(Math.sin(t * 8.5)); };
  },
  automate(s, g) {
    const body = s.mat([0.82, 0.44, 0.24], { metal: true, rough: 0.28 }), steel = s.steel;
    s.add(ball(0, 0.0095, 0, 0.0105, 1.45, 0.92, 1), body, g);
    s.add(ball(0.0175, 0.0085, 0, 0.002), s.mat('#e04a5a', { rough: 0.2 }), g);
    for (const z of [-1, 1]) { s.add(new THREE.CylinderGeometry(0.0052, 0.0052, 0.0012, 20).rotateZ(Math.PI / 2 - 0.3).translate(0.006, 0.0195, z * 0.0065), s.brass, g); s.add(ball(0.0125, 0.0125, z * 0.0045, 0.0014), s.dark, g); }
    s.add(tube([[AXIS - 0.014, 0, 0.008], [AXIS - 0.022, 0.003, 0.01], [AXIS - 0.03, -0.003, 0.016]], 0.0009, { sides: 6 }), steel, g);
    const key = s.group(new THREE.Vector3(-0.003, 0.018, 0), g);
    s.add(rod([0, 0, 0], [0, 0.008, 0], 0.0011), steel, key);
    for (const z of [-1, 1]) s.add(new THREE.TorusGeometry(0.0034, 0.0011, 8, 18).rotateY(Math.PI / 2).translate(0, 0.0105, z * 0.0036), steel, key);
    return (t) => { key.rotation.y = t * 6; g.rotation.x = 0.06 * Math.sin(t * 24); };
  },
  leviathan(s, g) {
    const shell = s.mat('#d8432a', { rough: 0.24 }), pale = s.mat('#f0b48a', { rough: 0.3 });
    s.add(ball(0, 0.0105, 0, 0.0112, 1, 0.62, 1.35), shell, g);
    for (const z of [-1, 1]) { s.add(rod([0.007, 0.014, z * 0.004], [0.009, 0.0215, z * 0.005], 0.0009), pale, g); s.add(ball(0.009, 0.0225, z * 0.005, 0.0021), s.dark, g); }
    const claws = [-1, 1].map((z) => { const c = s.group(new THREE.Vector3(0.007, 0.011, z * 0.013), g); s.add(rod([0, 0, 0], [0.009, 0.004, z * 0.004], 0.0022), shell, c); s.add(ball(0.0135, 0.006, z * 0.005, 0.0052, 1.35, 0.8, 0.75), shell, c); s.add(ball(0.018, 0.0078, z * 0.0035, 0.003, 1.4, 0.7, 0.6), pale, c); return c; });
    const legs = [-1, 1].flatMap((z) => [-0.007, 0, 0.007].map((x) => { const l = s.group(new THREE.Vector3(x, 0.009, z * 0.012), g); s.add(rod([0, 0, 0], [0, 0.003, z * 0.008], 0.0014), shell, l); s.add(rod([0, 0.003, z * 0.008], [0, -0.009, z * 0.013], 0.0014, 0.0007), shell, l); return l; }));
    return (t) => { legs.forEach((l, k) => (l.rotation.y = 0.35 * Math.sin(t * 22 + k * 2.1))); claws.forEach((c, k) => (c.rotation.z = 0.25 + 0.25 * Math.sin(t * 5 + k * 2))); };
  },
  volcan(s, g) {
    const shell = s.mat([0.1, 0.62, 0.42], { metal: true, rough: 0.2 }), dark = s.mat('#14181c', { rough: 0.25 });
    for (const z of [-1, 1]) s.add(ball(-0.002, 0.0075, z * 0.0044, 0.0104, 1.25, 0.95, 0.72), shell, g);
    s.add(ball(0.0125, 0.008, 0, 0.0062, 0.8, 0.85, 1.15), s.brass, g);
    s.add(rod([0.016, 0.009, 0.002], [0.0235, 0.013, 0.004], 0.0011, 0.0006), dark, g);
    s.add(rod([0.016, 0.009, -0.002], [0.0235, 0.013, -0.004], 0.0011, 0.0006), dark, g);
    const legs = [-1, 1].flatMap((z) => [-0.008, 0, 0.008].map((x) => { const l = s.group(new THREE.Vector3(x, 0.006, z * 0.009), g); s.add(rod([0, 0, 0], [x * 0.3, 0.002, z * 0.007], 0.0012), dark, l); s.add(rod([x * 0.3, 0.002, z * 0.007], [x * 0.5, -0.006, z * 0.011], 0.0012, 0.0006), dark, l); return l; }));
    return (t) => legs.forEach((l, k) => (l.rotation.y = 0.4 * Math.sin(t * 26 + (k % 2) * Math.PI)));
  },
  titan(s, g) {
    const hull = s.mat([0.74, 0.78, 0.82], { metal: true, rough: 0.18 });
    s.add(turned([[0.0045, 0.0085], [0.0165, 0.0135], [0.0175, 0.0148], [0.0165, 0.016], [0.0075, 0.0195]], null, 36), hull, g);
    s.lamp(ball(0, 0.019, 0, 0.0075, 1, 0.95, 1), [0.25, 1, 0.45], g, 0.35);
    const ring = s.group(new THREE.Vector3(), g);
    for (let k = 0; k < 6; k++) s.lamp(ball(0.0145 * Math.cos(k * 1.0472), 0.0128, 0.0145 * Math.sin(k * 1.0472), 0.0016), [1, 0.35, 0.1], ring, 0.7);
    return (t) => { ring.rotation.y = t * 4; g.position.y += 0.006 + 0.003 * Math.sin(t * 5); g.rotation.x = 0.16 * Math.sin(t * 3.1); };
  },
};
const LOOK = {
  foire: { gun: '#c8102e', mirror: [[0.75, 0.3, 1], [0.2, 0.7, 1]] },
  automate: { gun: '#7a4a22', mirror: [[1, 0.6, 0.15], [0.2, 0.9, 0.7]] },
  leviathan: { gun: '#1f5a66', mirror: [[0.1, 0.8, 0.8], [0.3, 0.5, 1]] },
  volcan: { gun: '#5b4636', mirror: [[1, 0.35, 0.1], [0.3, 1, 0.4]] },
  titan: { gun: '#c9ced4', mirror: [[0.6, 0.25, 1], [0.15, 0.6, 1]] },
};

/** Miroir tourbillonnant ; `k` : éclat. */
function swirl(color, k, time) {
  const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
  m.colorNode = Fn(() => {
    const p = uv().sub(0.5).mul(2), r = length(p), a = atan(p.y, p.x);
    const arms = sin(a.mul(3).add(r.mul(9)).sub(time.mul(5))).mul(0.5).add(0.5);
    return mix(vec3(...color).mul(arms.mul(1.7).add(0.25)), vec3(2.2), smoothstep(0.42, 0.0, r)).mul(smoothstep(1.0, 0.8, r).mul(0.75).add(0.25)).mul(k);
  })();
  return m;
}
/** Halo au sol. */
function halo(color, k) {
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  m.outputNode = Fn(() => { const r = length(uv().sub(0.5)).mul(2); return vec4(vec3(...color).mul(smoothstep(1, 0.35, r)).mul(k), float(1)); })();
  return m;
}

export function playthings(stage, id) {
  const { toys } = stage.world.table;
  if (!toys || !PREY[id]) return () => {};
  const look = LOOK[id], flat = (r) => new THREE.PlaneGeometry(2 * r, 2 * r).rotateX(-Math.PI / 2);
  // Proies : un halo au sol pour ne jamais les perdre de vue.
  const glow = uniform(0), prey = toys.prey.map((s, i) => {
    const g = stage.group(V(s.x, s.y)), body = stage.group(new THREE.Vector3(), g), spot = stage.add(flat(0.028).translate(0, 0.0007, 0), halo([1.3, 0.95, 0.3], glow), g);
    spot.renderOrder = 2;
    const run = PREY[id](stage, body, i);
    weld(body);
    body.scale.setScalar(1.18);
    return { s, g, body, spot, run, yaw: 0 };
  });
  // Canon : socle, affût, fût qui tourne ; ouvert vers le joueur tant qu'il attend.
  const { gun } = toys, base = stage.group(V(gun.x, gun.y)), carriage = stage.group(new THREE.Vector3(), base), barrel = stage.group(new THREE.Vector3(0, 0.02, 0), carriage), skin = stage.mat(look.gun, { rough: 0.24 });
  stage.add(turned([[0.03, 0], [0.03, 0.0035], [0.026, 0.0055], [0, 0.0055]], null, 44), stage.brass, base);
  for (const z of [-1, 1]) { stage.add(new THREE.CylinderGeometry(0.0135, 0.0135, 0.004, 28).rotateX(Math.PI / 2).translate(0, 0.0175, z * 0.0225), skin, carriage); stage.add(new THREE.TorusGeometry(0.0135, 0.0017, 8, 32).translate(0, 0.0175, z * 0.0225), stage.brass, carriage); }
  const lathe = new THREE.LatheGeometry([[0.0175, 0.044], [0.0205, 0.044], [0.0215, 0.041], [0.0205, 0.038], [0.0185, 0.036], [0.0195, 0], [0.0205, -0.013], [0.0165, -0.022], [0.006, -0.026], [0.0055, -0.031], [0, -0.032]].map(([r, y]) => new THREE.Vector2(r, y)), 36).rotateZ(-Math.PI / 2);
  stage.add(lathe, skin, barrel);
  for (const x of [-0.006, 0.03]) stage.add(new THREE.TorusGeometry(0.0202, 0.0014, 8, 40).rotateY(Math.PI / 2).translate(x, 0, 0), stage.brass, barrel);
  const mouth = stage.lamp(new THREE.CircleGeometry(0.0172, 32).rotateY(Math.PI / 2).translate(0.0425, 0, 0), [1, 0.5, 0.1], barrel, 0.4);
  const sight = uniform(0), ray = stage.add(new THREE.PlaneGeometry(0.42, 0.02).rotateX(-Math.PI / 2).translate(0.26, 0.003, 0), (() => {
    const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    m.outputNode = Fn(() => { const p = uv(), dash = smoothstep(0.35, 0.5, sin(p.x.mul(60).sub(stage.uTime.mul(14)))), edge = smoothstep(0.5, 0.2, p.y.sub(0.5).abs()); return vec4(vec3(3, 1.9, 0.5).mul(dash).mul(edge).mul(p.x.oneMinus()).mul(sight), float(1)); })();
    return m;
  })(), carriage);
  ray.renderOrder = 3;
  const lure = uniform(0);
  stage.add(flat(0.05).translate(0, 0.0008, 0), halo([1.4, 0.8, 0.2], lure), base).renderOrder = 2;
  // Miroirs : deux cadres dressés.
  const power = uniform(0), frames = toys.mirrors.spots.map((m, i) => {
    const g = stage.group(V(m.x, m.y));
    stage.add(new THREE.CircleGeometry(0.0215, 48).scale(1, 1.2, 1).translate(0, 0.027, 0), swirl(look.mirror[i], power, stage.uTime), g);
    stage.add(new THREE.TorusGeometry(0.0228, 0.0026, 12, 64).scale(1, 1.2, 1).translate(0, 0.027, 0), stage.brass, g);
    for (let k = 0; k < 6; k++) stage.lamp(ball(0.0228 * Math.cos(k * 1.0472), 0.027 + 0.0274 * Math.sin(k * 1.0472), 0.0028, 0.0024), look.mirror[1 - i], g, 0.9);
    stage.add(flat(0.045).translate(0, 0.0008, 0), halo(look.mirror[i], power), g).renderOrder = 2;
    g.rotation.x = -0.28;
    return g;
  });
  // Griffe : tentacules qui se referment, ou soucoupe au rayon tracteur.
  const { claw } = toys, grab = stage.group(V(claw.x, claw.y)), pull = uniform(0), fingers = [];
  stage.add(flat(0.04).translate(0, 0.0009, 0), halo(id === 'titan' ? [0.3, 1.6, 0.6] : [1.6, 0.3, 0.12], pull), grab).renderOrder = 2;
  if (id === 'titan') {
    const ship = stage.group(new THREE.Vector3(0, 0.1, 0), grab);
    ship.scale.setScalar(2.1);
    fingers.push({ ship, run: PREY.titan(stage, ship) });
    stage.add(new THREE.CylinderGeometry(0.008, 0.03, 0.1, 40, 1, true).translate(0, 0.055, 0), beamMaterial(pull, [0.3, 1.6, 0.6]), grab).renderOrder = 7;
  } else {
    const flesh = stage.mat([0.62, 0.17, 0.12], { rough: 0.22 }), cup = stage.mat('#f0c8a0', { rough: 0.35 });
    for (let k = 0; k < 5; k++) {
      const arm = stage.group(new THREE.Vector3(), grab), hinge = stage.group(new THREE.Vector3(0.026, 0, 0), arm);
      arm.rotation.y = (k * 2 * Math.PI) / 5;
      const spine = [[0, -0.02], [0.004, 0.012], [0.003, 0.032], [-0.006, 0.05], [-0.018, 0.058]], r = [0.0068, 0.0062, 0.005, 0.0036, 0.002];
      for (let i = 1; i < 5; i++) stage.add(rod([...spine[i - 1], 0], [...spine[i], 0], r[i - 1], r[i]), flesh, hinge), stage.add(ball(...spine[i], 0, r[i]), flesh, hinge), stage.add(ball(spine[i][0] - r[i] * 0.8, spine[i][1], 0, r[i] * 0.55), cup, hinge);
      fingers.push({ hinge });
    }
  }
  for (const g of [base, grab, ...frames]) weld(g);
  return (game, dt) => {
    const now = stage.world.time, t = stage.time, soft = (k) => k * k * (3 - 2 * k);
    glow.value = 0.35 + 0.12 * Math.sin(t * 6);
    for (const p of prey) {
      const { s, g, body } = p, since = now - s.fled, gone = since >= 0 && since < 0.6;
      g.visible = s.rise > 0 || gone;
      if (!g.visible) continue;
      p.spot.visible = !gone;
      if (gone) { // touchée, elle s'envole en tournoyant
        g.position.copy(V(s.x + s.dir[0] * since * 0.35, s.y + s.dir[1] * since * 0.35, 0));
        body.position.y = 0.35 * since - 0.5 * since * since;
        body.rotation.set(since * 11, p.yaw, since * 8);
        body.scale.setScalar(1.18 * Math.max(0.01, 1 - since / 0.6));
        continue;
      }
      g.position.copy(V(s.x, s.y, 0));
      body.scale.setScalar(1.18 * soft(s.rise));
      body.position.y = 0; body.rotation.set(0, 0, 0);
      if (Math.hypot(s.vx, s.vy) > 0.01) { const want = Math.atan2(s.vy, s.vx), d = Math.atan2(Math.sin(want - p.yaw), Math.cos(want - p.yaw)); p.yaw += d * Math.min(1, dt * 9); }
      p.run(s.t);
      body.rotation.y = p.yaw;
    }
    base.visible = gun.rise > 0;
    if (base.visible) {
      base.position.y = -0.07 * (1 - soft(gun.rise));
      const held = !!gun.ball, kick = Math.max(0, 1 - (now - gun.fired) / 0.2), aim = held ? gun.aim : -Math.PI / 2;
      carriage.rotation.y += Math.atan2(Math.sin(aim - carriage.rotation.y), Math.cos(aim - carriage.rotation.y)) * (held && gun.at > 0.35 ? 1 : Math.min(1, dt * 14));
      barrel.rotation.z = held ? 0.16 : -0.1;
      barrel.position.x = -0.012 * kick;
      mouth.level.value = held ? 0.9 + 0.4 * Math.sin(t * 20) : 0.35 + 0.25 * Math.sin(t * 5);
      sight.value += ((held ? 1 : 0) - sight.value) * Math.min(1, dt * 10);
      lure.value = held ? 0 : 0.45 + 0.25 * Math.sin(t * 5);
    }
    const m = toys.mirrors;
    for (const g of frames) { g.visible = m.rise > 0; g.scale.setScalar(Math.max(0.01, soft(m.rise)) * (1 + 0.16 * Math.exp(-(now - m.at) * 7))); }
    power.value = m.rise * (0.8 + 1.4 * Math.exp(-Math.max(0, now - m.at) * 5));
    grab.visible = claw.rise > 0;
    if (grab.visible) {
      grab.position.copy(V(claw.x, claw.y, 0));
      pull.value = claw.rise * (claw.ball ? 1.6 : 0.6 + 0.3 * Math.sin(t * 9));
      const shut = claw.ball ? 1 : 0;
      grab.userData.k = (grab.userData.k ?? 0) + (shut - (grab.userData.k ?? 0)) * Math.min(1, dt * 12);
      for (const f of fingers) {
        if (f.ship) { f.ship.position.y = 0.1 + 0.12 * (1 - soft(claw.rise)); f.run(t); continue; }
        f.hinge.position.y = -0.065 * (1 - soft(claw.rise));
        f.hinge.rotation.z = -0.5 + 0.62 * grab.userData.k + 0.08 * Math.sin(t * 7 + f.hinge.id) + (claw.ball ? 0.05 * Math.sin(t * 40) : 0);
      }
    }
  };
}
