// La table n'est plus dans une salle, elle est encastrée dans la machine. Le décor est l'envers du flipper
// (view/guts-parts.js), photographié deux fois à l'ouverture, depuis l'œil du joueur : ampoules éteintes, puis seules allumées.
// Le jeu mélange les deux : rien de plus à dessiner à chaque image, et la machine s'éclaire quand on marque.
import * as THREE from 'three/webgpu';
import { Fn, float, positionWorld, smoothstep, texture, uniform, vec2, vec4 } from 'three/tsl';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { haloMaterial, jewelMaterial, matters, noise } from './guts-matter.js';
import * as parts from './guts-parts.js';
import { pose } from './guts-parts.js';
import { frugal } from './regime.js';
import { atOnce } from './warm.js';

const PX = frugal ? [1024, 576] : [2048, 1152], EYE = [0.012, 1.06, 0.62], LOOK = [0.012, 0, -0.52], FOV = 74;
const DEEP = -0.17, IN = 0.335, OUT = 1.02, NEAR = 0.55, LONG = 2.35, K = 1.3; // (m) fond de la caisse, bords, longueur ; grossissement des pièces
const HUES = [0xa8231a, 0xd9ccab, 0x1f4a86, 0xc9921a, 0x2a6238, 0x1c1814, 0xb9591a, 0x5f4380, 0x7a4a2a, 0x8f9a9c].map((c) => new THREE.Color(c));
const STOCK = {
  relay: { make: () => parts.relay(5), foot: [0.036, 0.068] }, solenoid: { make: () => parts.solenoid(1), foot: [0.04, 0.1], turn: Math.PI / 2 }, stepper: { make: () => parts.stepper(6), foot: [0.104, 0.12] },
  transformer: { make: () => parts.transformer(8), foot: [0.1, 0.07] }, fuses: { make: () => parts.fuses(11), foot: [0.074, 0.072] }, motor: { make: () => parts.motor(9), foot: [0.104, 0.064] }, lamp: { make: () => parts.lamp(), foot: [0.026, 0.016] },
};
const ORDER = ['relay', 'solenoid', 'lamp', 'stepper', 'relay', 'lamp', 'fuses', 'solenoid', 'motor', 'lamp', 'relay', 'transformer', 'lamp', 'solenoid'];
/** Les faces de la caisse : repère (u en travers, y vers nous, -z au loin) et largeur. */
const FACES = [
  { m: pose(-(IN + OUT) / 2, DEEP, NEAR), wide: OUT - IN, floor: -1 }, { m: pose((IN + OUT) / 2, DEEP, NEAR), wide: OUT - IN, floor: 1 },
  { m: pose(-OUT, DEEP + 0.3, NEAR, 0, 0, -Math.PI / 2), wide: 0.6 }, { m: pose(OUT, DEEP + 0.3, NEAR, 0, 0, Math.PI / 2), wide: 0.6 },
];

function plan(r) {
  return FACES.map(({ wide }) => {
    const set = [], lanes = Math.max(2, Math.round(wide / 0.17)), step = wide / lanes;
    for (let l = 0; l < lanes; l++) {
      let z = 0.03 + 0.08 * r(), i = Math.floor(r() * ORDER.length);
      const u = (l + 0.5) * step - wide / 2;
      while (z < LONG - 0.1) {
        const kind = ORDER[i++ % ORDER.length], { foot } = STOCK[kind], long = kind === 'solenoid' ? 0.1 : foot[1];
        set.push({ kind, u: u + (r() - 0.5) * 0.02, z: z + (long * K) / 2, turn: (STOCK[kind].turn ?? 0) + (r() < 0.5 && kind !== 'relay' ? Math.PI : 0), foot });
        z += long * K + 0.012 + 0.03 * r();
      }
    }
    return { set, looms: Array.from({ length: lanes - 1 }, (_, l) => (l + 1) * step - wide / 2) };
  });
}
const drift = (u, z) => u + 0.008 * Math.sin(z * 3.1 + u * 20) + 0.004 * Math.sin(z * 9 + u * 7);

/** Ombre des pièces (rouge) et lumière des ampoules (vert), peintes sur le bois. */
function shades({ wide, floor }, { set, looms }) {
  const c = Object.assign(document.createElement('canvas'), { width: 2048, height: 512 }), g = c.getContext('2d'), sx = 2048 / LONG, sy = 512 / wide, X = (z) => z * sx, Y = (u) => (u + wide / 2) * sy;
  g.fillStyle = '#f00'; g.fillRect(0, 0, 2048, 512);
  for (const q of set) { const side = q.kind !== 'solenoid' && Math.abs(Math.sin(q.turn)) > 0.5, [w, l] = (side ? [q.foot[1], q.foot[0]] : q.foot).map((v) => v * K); for (let k = 7; k >= 0; k--) { const e = 0.005 * k; g.fillStyle = `rgba(0,0,0,${k ? 0.13 : 0.5})`; g.beginPath(); g.roundRect(X(q.z - l / 2 - e), Y(q.u - w / 2 - e), (l + 2 * e) * sx, (w + 2 * e) * sy, 3 + 2 * k); g.fill(); } }
  for (const u of looms) for (let k = 5; k > 0; k--) { g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = (0.014 + 0.008 * k) * sy; g.beginPath(); for (let z = 0; z <= LONG; z += 0.05) g.lineTo(X(z), Y(drift(u, z))); g.stroke(); }
  // La table fait de l'ombre à ce qu'elle surplombe.
  if (floor) { const at = floor < 0 ? 512 : 0, q = g.createLinearGradient(0, at, 0, at - floor * -1 * 0.24 * sy); q.addColorStop(0, 'rgba(0,0,0,.96)'); q.addColorStop(0.35, 'rgba(0,0,0,.6)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 2048, 512); }
  g.globalCompositeOperation = 'lighter';
  for (const q of set) if (q.kind === 'lamp') { g.save(); g.translate(X(q.z), Y(q.u)); g.scale(sx, sy); const d = g.createRadialGradient(0, 0, 0.004, 0, 0, 0.2); d.addColorStop(0, 'rgb(0,225,0)'); d.addColorStop(0.2, 'rgb(0,120,0)'); d.addColorStop(0.5, 'rgb(0,42,0)'); d.addColorStop(1, 'rgb(0,0,0)'); g.fillStyle = d; g.fillRect(-0.2, -0.2, 0.4, 0.4); g.restore(); }
  return Object.assign(new THREE.CanvasTexture(c), { anisotropy: 8, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
}

function build() {
  const r = noise(4711), scene = new THREE.Scene(), plans = plan(r), maps = FACES.map((f, i) => shades(f, plans[i])), mats = matters(maps, float(0.95)), rows = new Map(), models = new Map(), wires = [];
  mats.jewel = jewelMaterial(mats.glow);
  const put = (m, kind) => { Object.assign(m, { castShadow: kind !== 'glass' && kind !== 'hot', receiveShadow: kind !== 'glass' && kind !== 'hot', renderOrder: kind === 'glass' ? 3 : 0, frustumCulled: false }); scene.add(m); return m; };
  const model = (kind) => { if (!models.has(kind)) { const k = (STOCK[kind]?.make ?? parts[kind])(0); models.set(kind, { tags: k.tags, meshes: k.merged() }); } return models.get(kind); };
  const lay = (kind, m) => { if (!rows.has(kind)) rows.set(kind, []); rows.get(kind).push(m); return model(kind); };
  const hue = () => HUES[Math.floor(r() * HUES.length)];
  const cord = (pts, radius, seg, sides, a, b, deep = 1) => {
    const curve = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(curve, seg, radius, sides), n = g.attributes.position.count, long = curve.getLength(), { uv } = g.attributes, fill = (c) => { const v = new Float32Array(3 * n); for (let i = 0; i < n; i++) v.set([c.r, c.g, c.b], 3 * i); return new THREE.BufferAttribute(v, 3); };
    for (let i = 0; i < n; i++) uv.setX(i, uv.getX(i) * long);
    g.setAttribute('hue', fill(a)); g.setAttribute('trace', fill(b)); g.setAttribute('deep', new THREE.BufferAttribute(new Float32Array(n).fill(deep), 1));
    wires.push(g);
  };
  const boards = mats.wallsOf(), halos = [];
  FACES.forEach(({ m: home, wide }, f) => {
    const { set, looms } = plans[f], g = new THREE.PlaneGeometry(wide, LONG).rotateX(-Math.PI / 2).translate(0, 0, -LONG / 2), { position: p, uv } = g.attributes, place = new Float32Array(2 * p.count);
    for (let i = 0; i < p.count; i++) { const u = p.getX(i), z = -p.getZ(i); uv.setXY(i, z / 0.92 + f * 0.31, u / 0.46 + 0.5 + f * 0.27); place[2 * i] = z / LONG; place[2 * i + 1] = 1 - (u + wide / 2) / wide; }
    g.setAttribute('place', new THREE.BufferAttribute(place, 2));
    const wall = put(new THREE.Mesh(g, boards[f])); wall.applyMatrix4(home); wall.castShadow = false;
    for (const q of set) {
      const local = pose(q.u, 0, -q.z, 0, q.turn, 0, K), at = home.clone().multiply(local), { tags } = lay(q.kind, at);
      if (q.kind === 'stepper') lay('wipers', at.clone().multiply(pose(0, 0, 0, 0, r() * 6.3)));
      if (q.kind === 'lamp') halos.push(new THREE.Vector3(q.u, 0.03, -q.z).applyMatrix4(home));
      const to = looms.reduce((a, b) => (Math.abs(b - q.u) < Math.abs(a - q.u) ? b : a)), take = Math.min(tags.length, q.kind === 'lamp' ? 1 : 4);
      for (let k = 0; k < take; k++) {
        const a = tags[Math.floor((k * tags.length) / take)].clone().applyMatrix4(local), z1 = a.z - (0.05 + 0.06 * r()), u1 = drift(to, -z1), dir = Math.sign(u1 - a.x) || 1, y = 0.006 + 0.008 * r();
        cord([a, new THREE.Vector3(a.x + dir * 0.005, a.y + 0.008, a.z - 0.002), new THREE.Vector3(a.x + (u1 - a.x) * 0.45, Math.max(y, a.y * 0.45), a.z - 0.02), new THREE.Vector3(u1 - dir * 0.016, y + 0.005, z1 + 0.02), new THREE.Vector3(u1 - dir * 0.004, 0.014, z1)].map((v) => v.applyMatrix4(home)), 0.0017, 20, 5, hue(), hue());
      }
    }
    for (const u of looms) {
      for (let k = 0; k < 11; k++) { const ring = k < 3 ? [0.0042, k * 2.09] : [0.0108, (k - 3) * 0.785], a = hue(), b = r() < 0.6 ? hue() : a, pts = []; for (let i = 0; i <= 60; i++) { const z = (i / 60) * LONG, t = ring[1] + 0.9 * Math.sin(z * 1.3 + f) + z * 0.5; pts.push(new THREE.Vector3(drift(u, z) + ring[0] * Math.cos(t), 0.016 + ring[0] * Math.sin(t), -z).applyMatrix4(home)); } cord(pts, 0.0036, 180, 6, a, b, k < 3 ? 0.5 : 1); }
      for (let z = 0.05, i = 0; z < LONG; z += 0.13, i++) lay(i % 5 ? 'lacing' : 'clip', home.clone().multiply(pose(drift(u, z), 0, -z, 0, 0, 0, K)));
    }
  });
  // Le fond de la caisse : une planche, et le noir au-delà.
  const end = put(new THREE.Mesh(new THREE.PlaneGeometry(2 * OUT, 0.7), mats.wood)); end.position.set(0, DEEP + 0.35, NEAR - LONG);
  for (const [kind, list] of rows) for (const [name, g] of model(kind).meshes) { const m = put(new THREE.InstancedMesh(g, mats[name], list.length), name); list.forEach((q, i) => m.setMatrixAt(i, q)); }
  put(new THREE.Mesh(mergeGeometries(wires), mats.cord), 'cord');
  const veil = put(new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), haloMaterial(mats.glow.mul(0.35)), halos.length), 'glass'), tip = new THREE.Quaternion();
  const key = new THREE.SpotLight(0xffd2a0, 2.1, 6, 0.95, 0.9, 1.4); key.position.set(-0.35, 1.15, -2.1); key.target.position.set(0.05, DEEP, -0.7); // rasante, du fond : de longues ombres viennent vers nous
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow, { bias: -0.0006, normalBias: 0.001, radius: 3 }); key.shadow.camera.near = 0.3; key.shadow.camera.far = 5;
  const rim = new THREE.PointLight(0x9db4e0, 0.09, 4, 1.5); rim.position.set(1.0, 0.9, -1.2);
  scene.add(key, key.target, rim);
  return { scene, glow: mats.glow, lights: [key, rim], face: (camera) => { tip.copy(camera.quaternion); halos.forEach((p, i) => veil.setMatrixAt(i, new THREE.Matrix4().compose(p, tip, new THREE.Vector3(0.17, 0.17, 0.17)))); } , maps };
}

/** Photographie le nid ; rend, par table, le sol à poser dessous et l'éclat de ses ampoules. */
const shots = new WeakMap(); // une seule prise pour toutes les tables d'une partie ; chacune garde l'éclat de ses ampoules
export const nest = (renderer) => { if (!shots.has(renderer)) shots.set(renderer, atOnce(() => film(renderer))); return shots.get(renderer)(); };
function film(renderer) {
  const { scene, glow, lights, face, maps } = build(), camera = new THREE.PerspectiveCamera(FOV, PX[0] / PX[1], 0.05, 12), was = { on: renderer.shadowMap.enabled, type: renderer.shadowMap.type, target: renderer.getRenderTarget() };
  camera.position.set(...EYE); camera.lookAt(...LOOK); camera.updateMatrixWorld(); face(camera);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const probe = new THREE.PMREMGenerator(renderer), seen = (glow.value = 0.5, probe.fromScene(scene, 0, 0.02, 12, { size: 256, position: new THREE.Vector3(0.6, 0.15, -0.6) }));
  scene.environment = seen.texture;
  const shoot = () => { const t = new THREE.RenderTarget(...PX, { type: THREE.HalfFloatType, samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 4 }); renderer.setRenderTarget(t); renderer.render(scene, camera); return t; };
  glow.value = 0; scene.environmentIntensity = 0.1;
  const dark = shoot();
  glow.value = 0.8; scene.environmentIntensity = 0.0; for (const l of lights) l.intensity = 0;
  const lit = shoot();
  renderer.setRenderTarget(was.target);
  Object.assign(renderer.shadowMap, { enabled: was.on, type: was.type });
  // Il ne reste que les deux photos.
  scene.traverse((o) => { o.geometry?.dispose(); if (o.isInstancedMesh) o.dispose(); }); for (const m of maps) m.dispose(); lights[0].shadow.dispose?.(); seen.dispose(); probe.dispose();
  const eye = uniform(camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse));
  return () => {
    const level = uniform(1), m = new THREE.MeshBasicNodeMaterial();
    m.colorNode = Fn(() => {
      const p = eye.mul(vec4(positionWorld, 1)), at = vec2(p.x.div(p.w).mul(0.5).add(0.5), float(0.5).sub(p.y.div(p.w).mul(0.5))).toVar(), q = at.sub(0.5).abs().mul(2);
      const edge = smoothstep(1, 0.86, q.x).mul(smoothstep(1, 0.9, q.y)).mul(smoothstep(-0.05, 0.05, p.w));
      return texture(dark.texture, at).rgb.mul(0.5).add(texture(lit.texture, at).rgb.mul(level)).mul(edge);
    })();
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(7, 7).rotateX(-Math.PI / 2).translate(0, -0.12, -1), m);
    return { floor, level };
  };
}
