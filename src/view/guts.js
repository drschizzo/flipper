// L'envers du flipper, en image : un puits de contreplaqué où courent les câbles, entre bobines, relais et ampoules. La vraie
// table du dessous est au fond, dessinée du même œil que dans une chute ordinaire (view/dive.js) : le raccord tombe juste.
// Le puits s'étend vers -Z ; ses éclairages sont de vraies lampes, car tout y bouge.
import * as THREE from 'three/webgpu';
import { positionLocal, screenUV, texture, uniform, vec3, vec4 } from 'three/tsl';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RADIUS } from '../physics/world.js';
import { HEART, smooth } from '../kit/descent.js';
import { BACK, Guts, HIGH, IN, LANES, LENGTH, OUT, WIDE, span } from '../kit/guts.js';
import { GIFTS } from '../kit/gifts.js';
import { badge } from './bonus.js';
import { V } from './geo.js';
import { bulbMaterials, chrome, haloMaterial, jewelMaterial, matters, noise } from './guts-matter.js';
import * as parts from './guts-parts.js';
import { pose } from './guts-parts.js';
import { frugal } from './regime.js';

const GAP = 0.55; // (distances de jeu) du bout du puits à la table, en plus du recul normal de la caméra
const FIELD = 46; // (°)
const START = -0.7, LONG = LENGTH - START; // le puits commence derrière la caméra
const CHUNKS = 6, CHUNK = LONG / CHUNKS, SEEN = 6.2; // tronçons : on ne dessine que ceux qu'on peut voir
const EYE = 0.07; // (m) hauteur de la caméra : elle passe au-dessus des cloisons et des bobines
const WARM = [1, 0.5, 0.17];
const P = new THREE.Vector3();
/** Une fois la bille passée, bobines et cloisons s'escamotent dans le plancher : rien ne cache la suite. */
const sink = (row, t) => (row.done === null ? 0 : -0.3 * Math.max(0, Math.min(1, (t - row.at - 0.06) / 0.3)) ** 2);
/** Les parois : distance à l'axe, demi-largeur, tour. Sol, droite, plafond, gauche. */
const SIDES = [[HIGH, WIDE, 0], [WIDE, HIGH, Math.PI / 2], [HIGH, WIDE, Math.PI], [WIDE, HIGH, -Math.PI / 2]];
/** Repère posé sur la paroi : `y` vers l'intérieur, `u` en travers, `z` la profondeur. */
const on = (wall, u, z, turn = 0) => new THREE.Matrix4().makeRotationZ(SIDES[wall][2]).multiply(pose(u, -SIDES[wall][0], -z, 0, turn));
const HUES = [0xa8231a, 0xd9ccab, 0x1f4a86, 0xc9921a, 0x2a6238, 0x1c1814, 0xb9591a, 0x5f4380, 0x7a4a2a, 0x8f9a9c].map((c) => new THREE.Color(c));

/** Ce qui garnit les parois : `long` le long du puits, `foot` son empreinte, `high` réservé au sol et au plafond. */
const STOCK = {
  relay: { make: (i) => parts.relay(4 + (i % 4)), long: 0.078, foot: [0.036, 0.068], across: 3, pitch: 0.034 },
  solenoid: { make: (i) => parts.solenoid(i % 4), long: 0.15, foot: [0.04, 0.1], turn: Math.PI / 2, across: 2, pitch: 0.046 },
  stepper: { make: (i) => parts.stepper(4 + (i % 4)), long: 0.135, foot: [0.104, 0.12], across: 1 },
  lamps: { long: 0.17 },
  transformer: { make: () => parts.transformer(8), long: 0.12, foot: [0.1, 0.07], across: 1, high: true },
  fuses: { make: () => parts.fuses(11), long: 0.09, foot: [0.074, 0.072], across: 1 },
  motor: { make: () => parts.motor(9), long: 0.085, foot: [0.104, 0.064], across: 1, high: true },
};
const ORDER = ['solenoid', 'relay', 'stepper', 'lamps', 'relay', 'fuses', 'solenoid', 'lamps', 'transformer', 'relay', 'motor', 'solenoid', 'stepper', 'relay', 'lamps'];

/** Plan de câblage : quoi, où. Le même à chaque visite. */
function plan() {
  const r = noise(4711), set = [], lamps = [];
  for (const wall of [0, 1, 2, 3]) for (const side of [-1, 1]) {
    const half = SIDES[wall][1], mid = side * (wall % 2 ? 0.077 : 0.104);
    let at = Math.floor(r() * ORDER.length), z = START + 0.05 + 0.1 * r();
    while (z < LENGTH - 0.2) {
      const kind = ORDER[at++ % ORDER.length], q = STOCK[kind];
      if (q.high && wall % 2) continue;
      const across = wall % 2 && q.across > 1 ? q.across - 1 : q.across ?? 1;
      if (kind === 'lamps') for (let i = 0; i < 3; i++) {
        const u = mid + (i % 2 ? 0.02 : -0.02) * side, w = z + 0.03 + 0.05 * i;
        lamps.push({ wall, u, z: w });
        set.push({ kind: 'lamp', wall, u, z: w, turn: side > 0 ? 0 : Math.PI, foot: [0.026, 0.016] }, { kind: 'jewel', wall, u: u - side * 0.034, z: w, turn: 0, foot: [0.03, 0.03] });
      } else for (let i = 0; i < across; i++) set.push({ kind, wall, u: Math.max(-half + 0.03, Math.min(half - 0.03, mid + (i - (across - 1) / 2) * q.pitch || mid)), z: z + q.long / 2, turn: (q.turn ?? 0) + (r() < 0.5 && kind !== 'relay' ? Math.PI : 0), foot: q.foot });
      z += q.long + 0.014 + 0.03 * r();
    }
  }
  return { set, lamps };
}
/** Le faisceau d'une paroi serpente à peine, entre les deux rangées. */
const loom = (wall, z) => 0.009 * Math.sin(z * 1.7 + wall * 2.1) + 0.004 * Math.sin(z * 4.3 + wall);

/** Ombre des pièces (rouge) et lumière des ampoules (vert) sur une paroi, peintes d'avance. */
function shades(wall, { set, lamps }) {
  const c = document.createElement('canvas'), W = (c.width = frugal ? 2048 : 4096), H = (c.height = 128), half = SIDES[wall][1], g = c.getContext('2d'), X = (z) => ((z - START) / LONG) * W, Y = (u) => ((u + half) / (2 * half)) * H, mx = W / LONG, my = H / (2 * half);
  g.fillStyle = '#f00'; g.fillRect(0, 0, W, H);
  for (const [y0, y1] of [[0, H * 0.26], [H, H * 0.74]]) { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, 'rgba(0,0,0,.72)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H); }
  for (const q of set) if (q.wall === wall) {
    const turned = Math.abs(Math.sin(q.turn)) > 0.5, [w, l] = q.kind === 'solenoid' || !turned ? q.foot : [q.foot[1], q.foot[0]];
    for (let k = 7; k >= 0; k--) { const e = 0.0035 * k; g.fillStyle = `rgba(0,0,0,${k ? 0.13 : 0.5})`; g.beginPath(); g.roundRect(X(q.z - l / 2 - e), Y(q.u - w / 2 - e), (l + 2 * e) * mx, (w + 2 * e) * my, 2 + 1.5 * k); g.fill(); }
  }
  g.lineJoin = 'round';
  for (let k = 6; k > 0; k--) { g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = (0.012 + 0.006 * k) * my; g.beginPath(); for (let z = START; z <= LENGTH; z += 0.05) g.lineTo(X(z), Y(loom(wall, z))); g.stroke(); }
  for (let z = START + 1.2; z < LENGTH; z += 1.95) { g.fillStyle = 'rgba(0,0,0,.85)'; g.fillRect(X(z), 0, 1.5, H); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(X(z) - 3, 0, 8, H); }
  g.globalCompositeOperation = 'lighter';
  for (const q of lamps) if (q.wall === wall) {
    g.save(); g.translate(X(q.z), Y(q.u)); g.scale(mx, my);
    const d = g.createRadialGradient(0, 0, 0.004, 0, 0, 0.15); d.addColorStop(0, 'rgb(0,225,0)'); d.addColorStop(0.2, 'rgb(0,120,0)'); d.addColorStop(0.5, 'rgb(0,42,0)'); d.addColorStop(1, 'rgb(0,0,0)');
    g.fillStyle = d; g.fillRect(-0.15, -0.15, 0.3, 0.3); g.restore();
  }
  const t = new THREE.CanvasTexture(c);
  Object.assign(t, { anisotropy: 8, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  return t;
}

export class Tunnel {
  constructor(renderer, full) {
    Object.assign(this, { renderer, full });
    renderer.shadowMap.enabled = !frugal; // seules les lampes du puits portent ombre : les tables n'en ont pas
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const scene = (this.scene = new THREE.Scene()), r = noise(977), box = (this.box = new THREE.Group());
    scene.add(box);
    this.camera = new THREE.PerspectiveCamera(FIELD, 1, 0.012, 30);
    // Le fond : la table du dessous, telle qu'elle vient d'être dessinée.
    const back = new THREE.MeshBasicNodeMaterial({ depthTest: false, depthWrite: false });
    back.vertexNode = vec4(positionLocal.xy, 0, 1);
    back.colorNode = texture(full.texture, screenUV).rgb;
    this.behind = Object.assign(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), back), { renderOrder: -10, frustumCulled: false });
    scene.add(this.behind);

    const layout = plan(), mats = (this.mats = matters(SIDES.map((_, wall) => shades(wall, layout))));
    this.glow = mats.glow;
    mats.jewel = jewelMaterial(mats.glow);
    const clear = new Set(['glass', 'hot']);
    const solid = (m, kind) => Object.assign(m, { castShadow: !clear.has(kind), receiveShadow: !clear.has(kind), renderOrder: kind === 'glass' ? 3 : 0 });
    this.chunks = Array.from({ length: CHUNKS }, () => { const g = new THREE.Group(); box.add(g); return g; });
    const chunk = (z) => Math.max(0, Math.min(CHUNKS - 1, Math.floor((z - START) / CHUNK)));

    // Parois
    mats.wallsOf().forEach((material, wall) => {
      const half = SIDES[wall][1], g = new THREE.PlaneGeometry(2 * half, LONG, 1, 40).rotateX(-Math.PI / 2), p = g.attributes.position, n = p.count, uv = g.attributes.uv, place = new Float32Array(2 * n);
      for (let i = 0; i < n; i++) { const u = p.getX(i), d = START + LONG / 2 - p.getZ(i); uv.setXY(i, d / 0.92 + wall * 0.31, u / 0.46 + 0.5 + wall * 0.27); place[2 * i] = (d - START) / LONG; place[2 * i + 1] = 1 - (u + half) / (2 * half); }
      g.setAttribute('place', new THREE.BufferAttribute(place, 2));
      const m = new THREE.Mesh(g, material);
      m.applyMatrix4(on(wall, 0, START + LONG / 2));
      m.receiveShadow = true;
      box.add(m);
      // Un cadre d'acier ferme la caisse, là où l'on en sort.
      const lip = solid(new THREE.Mesh(new parts.Kit().add('zinc', new RoundedBoxGeometry(2 * half + 0.05, 0.012, 0.03, 2, 0.002)).merged().get('skin'), mats.skin), 'skin');
      lip.applyMatrix4(on(wall, 0, LENGTH - 0.012).multiply(pose(0, 0.004, 0)));
      box.add(lip);
    });

    // Pièces : chaque sorte est modelée une fois, puis posée en série dans son tronçon.
    const models = new Map(), rows = new Map(), make = { lamp: parts.lamp, jewel: parts.jewel, clip: parts.clip, lacing: parts.lacing, wipers: parts.wipers };
    const model = (kind, look) => { const key = `${kind}${look}`; if (!models.has(key)) { const k = (make[kind] ?? STOCK[kind].make)(look); models.set(key, { tags: k.tags, meshes: k.merged() }); } return models.get(key); };
    const lay = (kind, look, z, m) => { const key = `${chunk(z)}|${kind}${look}`; if (!rows.has(key)) rows.set(key, { at: chunk(z), kind, look, list: [] }); rows.get(key).list.push(m); return model(kind, look); };
    const wires = this.chunks.map(() => []);
    const cord = (pts, radius, seg, sides, z, a, b, deep = 1) => {
      const curve = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(curve, seg, radius, sides), n = g.attributes.position.count, long = curve.getLength(), uv = g.attributes.uv;
      for (let i = 0; i < n; i++) uv.setX(i, uv.getX(i) * long);
      const fill = (c) => { const v = new Float32Array(3 * n); for (let i = 0; i < n; i++) v.set([c.r, c.g, c.b], 3 * i); return new THREE.BufferAttribute(v, 3); };
      g.setAttribute('hue', fill(a)); g.setAttribute('trace', fill(b)); g.setAttribute('deep', new THREE.BufferAttribute(new Float32Array(n).fill(deep), 1));
      wires[chunk(z)].push(g);
    };
    const hue = () => HUES[Math.floor(r() * HUES.length)];
    layout.set.forEach((q) => {
      const at = on(q.wall, q.u, q.z, q.turn), look = 0, { tags } = lay(q.kind, look, q.z, at);
      if (q.kind === 'stepper') lay('wipers', 0, q.z, at.clone().multiply(pose(0, 0, 0, 0, r() * 6.3)));
      // De chaque cosse, un fil rejoint le faisceau de sa paroi.
      const home = on(q.wall, 0, 0), inverse = home.clone().invert(), take = Math.min(tags.length, q.kind === 'relay' ? 3 : q.kind === 'lamp' ? 1 : 4);
      for (let k = 0; k < take; k++) {
        const a = tags[Math.floor((k * tags.length) / take)].clone().applyMatrix4(at).applyMatrix4(inverse), z1 = a.z - (0.045 + 0.05 * r()), y = Math.max(0.006, 0.004 + 0.006 * r()), u1 = loom(q.wall, -z1), dir = Math.sign(u1 - a.x) || 1;
        const pts = [a, new THREE.Vector3(a.x + dir * 0.004, a.y + 0.006 + 0.004 * r(), a.z - 0.002), new THREE.Vector3(a.x + (u1 - a.x) * 0.45, Math.max(y, a.y * 0.45), a.z - 0.012 - 0.012 * r()), new THREE.Vector3(u1 - dir * 0.014, y + 0.004, z1 + 0.018), new THREE.Vector3(u1 - dir * 0.004, 0.012, z1)].map((p) => p.applyMatrix4(home));
        cord(pts, 0.00125, 26, 6, q.z, hue(), hue());
      }
    });
    // Faisceaux : dix fils liés au fil ciré, tenus par des colliers.
    for (const wall of [0, 1, 2, 3]) {
      for (let k = 0; k < 11; k++) {
        const ring = k < 3 ? [0.0032, k * 2.09] : [0.0083, (k - 3) * 0.785], a = hue(), b = r() < 0.6 ? hue() : a;
        for (let c = 0; c < CHUNKS; c++) {
          const pts = [], z0 = START + c * CHUNK;
          for (let i = 0; i <= 44; i++) { const z = z0 + (i / 44) * CHUNK, t = ring[1] + 0.9 * Math.sin(z * 1.3 + wall) + z * 0.5, wob = 1 + 0.12 * Math.sin(z * 9 + k * 1.7); pts.push(new THREE.Vector3(loom(wall, z) + ring[0] * wob * Math.cos(t), 0.0125 + ring[0] * wob * Math.sin(t), -z).applyMatrix4(on(wall, 0, 0))); }
          cord(pts, 0.0028, 132, 7, z0 + 0.01, a, b, k < 3 ? 0.5 : 1);
        }
      }
      for (let z = START + 0.05, i = 0; z < LENGTH - 0.03; z += 0.115, i++) lay(i % 5 ? 'lacing' : 'clip', 0, z, on(wall, loom(wall, z), z));
    }
    this.spinners = [];
    for (const { at, kind, look, list } of rows.values()) for (const [name, g] of model(kind, look).meshes) {
      const m = solid(new THREE.InstancedMesh(g, mats[name], list.length), name);
      list.forEach((q, i) => m.setMatrixAt(i, q));
      m.frustumCulled = false;
      if (kind === 'lacing' || kind === 'jewel') m.castShadow = false;
      this.chunks[at].add(m);
      if (kind === 'wipers') this.spinners.push({ m, list });
    }
    wires.forEach((list, i) => { const m = solid(new THREE.Mesh(mergeGeometries(list), mats.cord), 'cord'); m.frustumCulled = false; this.chunks[i].add(m); });

    // Halos des ampoules : la poussière de la caisse les fait voir. Toujours de face, la caméra regarde le long du puits.
    const veil = new THREE.PlaneGeometry(1, 1), soft = haloMaterial(this.glow.mul(0.3)), O = new THREE.Vector3();
    this.chunks.forEach((group, i) => {
      const mine = layout.lamps.filter((q) => chunk(q.z) === i), m = new THREE.InstancedMesh(veil, soft, Math.max(1, mine.length));
      mine.forEach((q, k) => { O.set(0, 0.022, 0).applyMatrix4(on(q.wall, q.u, q.z)); m.setMatrixAt(k, pose(O.x, O.y, O.z + 0.004, 0, 0, 0, 0.12)); });
      Object.assign(m, { frustumCulled: false, renderOrder: 6, count: mine.length });
      group.add(m);
    });
    {
      const n = frugal ? 120 : 420, m = new THREE.InstancedMesh(veil, haloMaterial(uniform(0.16), [1, 0.8, 0.55], 2), n);
      for (let i = 0; i < n; i++) m.setMatrixAt(i, pose((r() * 2 - 1) * WIDE * 0.95, (r() * 2 - 1) * HIGH * 0.95, -(START + r() * LONG), 0, 0, 0, 0.0008 + 0.0022 * r() ** 3));
      Object.assign(m, { frustumCulled: false, renderOrder: 6 });
      box.add(this.dust = m);
    }

    // Ce que l'on joue : les bobines à traverser et les cloisons. Leur place change à chaque puits.
    const rows0 = new Guts(0, null).rows, built = (kit, more = {}) => { const g = new THREE.Group(); for (const [name, geometry] of kit) g.add(Object.assign(solid(new THREE.Mesh(geometry, more[name] ?? mats[name]), name), { frustumCulled: false })); box.add(g); return g; };
    const hoops = [0, 1, 2, 3].map((i) => parts.hoop(i).merged()), panels = [0, 1, 2].map((lane) => { const [a, b] = span(lane); return { x: (a + b) / 2, kit: parts.panel(b - a, 8 + ((lane * 2) % 4)).merged() }; });
    // Les faces d'émail, une par bonus : éclairées par-derrière quand le courant passe.
    this.faces = Object.fromEntries(Object.entries(GIFTS).map(([id]) => {
      const c = Object.assign(document.createElement('canvas'), { width: 256, height: 256 });
      badge(c.getContext('2d'), 256, 256, id);
      const map = new THREE.CanvasTexture(c);
      Object.assign(map, { colorSpace: THREE.SRGBColorSpace, anisotropy: 8 });
      return [id, map];
    }));
    const blank = this.faces.jumelle, coin = parts.medal().merged(), disk = new THREE.CircleGeometry(0.0338, 48);
    const face = (parent, geometry, z) => {
      const map = texture(blank), level = uniform(0.2), m = new THREE.MeshStandardNodeMaterial({ roughness: 0.18, metalness: 0 });
      m.colorNode = map.rgb.mul(0.7);
      m.emissiveNode = map.rgb.mul(level);
      parent.add(Object.assign(new THREE.Mesh(geometry, m), {})).children.at(-1).position.z = z;
      return { map, level };
    };
    let made = 0;
    this.rings = rows0.map((row) => row.spots.map(() => {
      const hot = uniform(0.6), tint = uniform(new THREE.Color(...WARM)), hue = vec3(tint), g = built(hoops[made++ % 4], bulbMaterials(hot, hue)), halo = new THREE.InstancedMesh(veil, haloMaterial(hot.mul(0.1), hue), 10);
      for (let k = 0; k < 10; k++) halo.setMatrixAt(k, pose(0.0485 * Math.cos((k / 10) * 2 * Math.PI), 0.0485 * Math.sin((k / 10) * 2 * Math.PI), 0.012, 0, 0, 0, 0.062));
      Object.assign(halo, { frustumCulled: false, renderOrder: 6 });
      g.add(halo);
      if (!row.gate) return { g, hot, tint };
      const medal = built(coin);
      return { g, hot, tint, medal, ...face(medal, disk, 0.0012) };
    }));
    // La réglette suit la caméra : trois places, ce que l'on porte, ce que l'on vient de perdre.
    this.rail = new THREE.Group();
    this.camera.add(this.rail);
    scene.add(this.camera);
    const bare = (kit, parent) => { for (const [name, geometry] of kit) parent.add(new THREE.Mesh(geometry, mats[name])); };
    bare(parts.rail().merged(), this.rail);
    const small = parts.medal(0.0128).merged(), dot = new THREE.CircleGeometry(0.0127, 40);
    this.slots = [-0.038, 0, 0.038].map((x) => { const g = new THREE.Group(); g.position.x = x; bare(small, g); this.rail.add(g); return { g, x, ...face(g, dot, 0.0005), k: 0 }; });
    this.walls = this.rings.map(() => panels.map(({ x, kit }) => { const g = built(kit); g.position.set(x, parts.LOW.y, 0); return g; }));

    // La bille : de l'acier poli, qui reflète le puits tel qu'il est autour d'elle.
    if (frugal) this.ball = new THREE.Mesh(new THREE.SphereGeometry(RADIUS, 32, 20), new THREE.MeshStandardNodeMaterial({ color: 0xffffff, roughness: 0.1, metalness: 1, emissive: 0xc4c2be, emissiveIntensity: 0.13 }));
    else {
      const image = new THREE.CubeRenderTarget(192, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
      this.eyeball = new THREE.CubeCamera(0.0136, 5, image);
      this.ball = new THREE.Mesh(new THREE.SphereGeometry(RADIUS, 64, 40), chrome(image.texture));
      scene.add(this.eyeball);
    }
    this.ball.castShadow = true;
    box.add(this.ball);
    // Étincelles d'un contact.
    this.sparks = Object.assign(new THREE.InstancedMesh(veil, haloMaterial(uniform(9), [1, 0.72, 0.35], 1.6), 30), { frustumCulled: false, renderOrder: 7, visible: false });
    this.flight = Array.from({ length: 30 }, () => { const a = r() * 6.283, v = 0.12 + 0.5 * r(); return [v * Math.cos(a), v * Math.sin(a), -0.9 * r(), 0.0018 + 0.0035 * r()]; });
    box.add(this.sparks);

    // Lampes : la baladeuse, qui porte les ombres ; les deux aimants ; la prochaine bobine ; l'éclair d'un contact ; la bille.
    const light = (color, far, decay = 1.7) => { const l = new THREE.PointLight(color, 0, far, decay); box.add(l); return l; };
    const key = new THREE.SpotLight(0xffe2c2, 0, 4.2, 0.95, 0.75, 1.35);
    key.castShadow = !frugal;
    key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow, { bias: -0.0006, normalBias: 0.0006, radius: 3 });
    key.shadow.camera.near = 0.03; key.shadow.camera.far = 4.2;
    box.add(key, key.target);
    this.lamps = { key, left: light(0x6fa8ff, 1.3), right: light(0x6fa8ff, 1.3), next: light(0xffb066, 1.6), flash: light(0xffe2b0, 2.2), halo: light(0xdfeaff, 0.45, 1.6) };
    Object.assign(this, { pull: [0, 0], spin: 0, look: { x: 0, y: 0 } });
  }
  /** Reflets : les métaux du puits se renvoient le puits lui-même, filmé une fois. */
  film() {
    const probe = new THREE.PMREMGenerator(this.renderer), run = new Guts(3, null);
    Object.assign(run, { z: 2.6, cam: 2.6 - BACK, chain: 3 });
    this.set(run, 0.016, 1);
    for (const g of this.chunks) g.visible = true;
    this.behind.visible = this.ball.visible = false;
    this.scene.environment = null;
    const seen = probe.fromScene(this.scene, 0, 0.01, 12, { size: 256, position: new THREE.Vector3(0, 0, -2.75) });
    this.scene.environment = seen.texture;
    this.scene.environmentIntensity = 0.95;
    this.behind.visible = this.ball.visible = true;
  }
  /** Tout à sa place pour l'instant `run` ; `inn` : 0, la fenêtre s'ouvre ; 1, on est dans le puits. */
  set(run, dt, inn) {
    const { lamps, ball, box, camera, look } = this;
    if (this.run !== run) {
      Object.assign(this, { run, spin: 0 });
      look.x = 0;
    }
    box.scale.set(1 + 5 * (1 - inn), 1 + 5 * (1 - inn), 1); // les parois se resserrent autour de nous
    this.chunks.forEach((g, i) => { const z0 = START + i * CHUNK; g.visible = z0 + CHUNK > run.cam - 0.25 && z0 < run.cam + SEEN; });
    const next = run.rows.find((q) => q.done === null), shock = Math.exp(-(run.t - run.shock) * 7);
    run.rows.forEach((row, i) => {
      const since = run.t - row.at, near = this.all || (row.z > run.cam - 0.2 && row.z < run.cam + SEEN), down = sink(row, run.t), turn = run.rows.indexOf(next);
      this.walls[i].forEach((w, lane) => { w.visible = this.all || (near && down > -0.3 && row.shut.includes(lane)); w.position.z = -row.z; w.position.y = parts.LOW.y + down; });
      this.rings[i].forEach((ring, n) => {
        const { g, hot, tint, medal } = ring, spot = row.spots[n], x = LANES[spot.lane], mine = row.took === spot.lane;
        g.visible = near && down > -0.3;
        // La prochaine bobine palpite, la suivante attend, les autres veillent ; un choix sans courant reste noir.
        hot.value = row.done !== null ? (mine ? 1.2 + 6 * Math.exp(-since * 5) : 0.03) : row.gate ? (row.lit ? 2.3 + 0.7 * Math.sin(run.t * 7) : 0.1) : i === turn ? 3.4 + 1.4 * Math.sin(run.t * 9) : i === turn + 1 ? 2 : 1;
        g.position.set(x, down, -row.z - (mine ? 0.004 * Math.exp(-since * 9) * Math.sin(since * 70) : 0));
        if (!medal) return;
        tint.value.setRGB(...GIFTS[spot.id].glow);
        ring.map.value = this.faces[spot.id];
        // Prise, la médaille part avec la bille, puis file à la réglette.
        const fly = mine ? Math.min(1, since / 0.45) : 0;
        medal.visible = g.visible && (mine ? fly < 1 : row.done === null || down > -0.3);
        medal.position.set(x + (run.x - x) * fly, mine ? 0.05 * Math.sin(fly * 2.6) : down, mine ? -run.z - 0.02 : -row.z - 0.012);
        medal.rotation.set(0, mine ? since * 26 : row.lit ? 0.35 * Math.sin(run.t * 2.4 + n * 2) : 0, 0);
        medal.scale.setScalar(1 - 0.75 * smooth(fly));
        ring.level.value = mine || (row.lit && row.done === null) ? 1.15 : row.done === null ? 0.42 : 0.05;
      });
    });
    this.slots.forEach((s, i) => {
      const { lost } = run, fall = lost?.slot === i && !run.bag[i] ? run.t - lost.at : 9, id = run.bag[i] ?? (fall < 0.8 ? lost.id : null);
      s.k += ((run.bag[i] ? 1 : 0) - s.k) * (1 - Math.exp(-dt * 9));
      s.g.visible = !!id || !!this.all;
      if (!id) return;
      s.map.value = this.faces[id];
      s.level.value = run.bag[i] ? 0.55 + 1.6 * (1 - s.k) : 0.3;
      const f = run.bag[i] ? 0 : fall;
      s.g.position.set(s.x + 0.05 * f, 0.09 * f - 0.55 * f * f, 0.001);
      s.g.rotation.set(run.bag[i] ? 0 : f * 9, run.bag[i] ? (1 - s.k) * 6 : 0, f * 4);
      s.g.scale.setScalar(run.bag[i] ? Math.min(1, s.k * 1.05) : 1);
    });
    this.glow.value = 0.24 + 0.05 * run.chain; // les parois veillent : c'est le jeu qui brille
    // Les compteurs avancent d'un cran à chaque bobine traversée.
    const goal = run.taken * 0.2094;
    if (Math.abs(goal - this.spin) > 0.001) {
      this.spin += (goal - this.spin) * (1 - Math.exp(-dt * 30));
      const turn = pose(0, 0, 0, 0, this.spin), q = this.step ??= new THREE.Matrix4();
      for (const { m, list } of this.spinners) { list.forEach((at, i) => m.setMatrixAt(i, q.multiplyMatrices(at, turn))); m.instanceMatrix.needsUpdate = true; }
    }
    const y = 0.004 * Math.sin(run.t * 2.1);
    ball.position.set(run.x, y, -run.z);
    ball.visible = !run.landing;
    for (const s of [0, 1]) this.pull[s] += ((run.held[s] && !run.landing && !run.slip ? 1 : 0) - this.pull[s]) * (1 - Math.exp(-dt * 22));
    // La caméra reste haute et presque au milieu : elle voit par-dessus les cloisons les deux rangs qui viennent.
    look.x += (run.x * 0.3 - look.x) * (1 - Math.exp(-dt * 5));
    const leave = 1 - smooth(Math.max(0, Math.min(1, (run.z - LENGTH + 1) / 0.95))), up = inn * leave, eye = look.x * leave + run.x * 0.97 * (1 - leave);
    const high = 0.016 + (EYE - 0.016) * up;
    camera.position.set(eye + 0.0025 * shock * Math.sin(run.t * 90), high + 0.003 * shock * Math.cos(run.t * 77), -run.cam);
    camera.rotation.set(-0.012 - 0.04 * up, 0, -run.vx * 0.025);
    const show = smooth(Math.max(0, Math.min(1, (run.t - IN) / 0.4))) * leave;
    this.rail.visible = show > 0.01;
    this.rail.scale.setScalar(0.66);
    this.rail.position.set(0, -0.092 - 0.06 * (1 - show), -0.26);
    this.rail.rotation.x = -0.25;
    const at = (l, x, yy, z, power) => { l.position.set(x, yy, -z); l.intensity = power; };
    at(lamps.key, eye - 0.03, high + 0.018, run.cam - 0.03, 0.62);
    lamps.key.target.position.set(eye * 0.4 + 0.02, -0.02, -run.cam - 1.3);
    at(lamps.left, -WIDE + 0.045, 0.03, run.z + 0.04, 0.2 * this.pull[0]);
    at(lamps.right, WIDE - 0.045, 0.03, run.z + 0.04, 0.2 * this.pull[1]);
    if (next) at(lamps.next, next.gate ? (LANES[next.spots[0].lane] + LANES[next.spots[1].lane]) / 2 : LANES[next.spots[0].lane], 0, next.z - 0.05, next.gate ? (next.lit ? 0.06 : 0.03) : 0.13); else lamps.next.intensity = 0;
    const last = run.rows.findLast((q) => q.done), since = last ? run.t - last.at : 9;
    at(lamps.flash, run.x, 0.03, run.z, 0.28 * Math.exp(-since * 6));
    at(lamps.halo, run.x, y + 0.045, run.z - 0.06, 0.012);
    this.sparks.visible = since < 0.5;
    if (this.sparks.visible) {
      this.flight.forEach(([vx, vy, vz, size], i) => this.sparks.setMatrixAt(i, pose(LANES[last.took] + 0.036 * Math.sign(vx) * Math.min(1, Math.abs(vx) * 4) + vx * since, 0.036 * Math.sign(vy) * Math.min(1, Math.abs(vy) * 4) + vy * since - 0.6 * since * since, -last.z + vz * since, 0, 0, 0, size * Math.max(0, 1 - since * 2))));
      this.sparks.instanceMatrix.needsUpdate = true;
    }
  }
  /** La bille filme ce qui l'entoure : deux faces par image, assez pour ce qu'elle montre. */
  mirror(faces = 2) {
    const { eyeball: c, renderer, ball, scene, behind } = this;
    if (!c || !ball.visible) return;
    c.position.copy(ball.position);
    c.updateMatrixWorld();
    if (c.coordinateSystem !== renderer.coordinateSystem) (c.coordinateSystem = renderer.coordinateSystem), c.updateCoordinateSystem();
    const was = renderer.getRenderTarget(), had = behind.visible;
    ball.visible = behind.visible = false;
    const { shadow } = this.lamps.key; // les ombres de l'image servent aussi au reflet
    shadow.autoUpdate = false;
    for (let i = 0; i < faces; i++) {
      const f = (this.face = ((this.face ?? -1) + 1) % 6);
      c.renderTarget.texture.mipmapsAutoUpdate = f === 5;
      renderer.setRenderTarget(c.renderTarget, f);
      renderer.render(scene, c.children[f]);
    }
    renderer.setRenderTarget(was);
    ball.visible = true; behind.visible = had;
    shadow.autoUpdate = true;
  }
  /** `passage` : la fenêtre que l'on franchit (view/dive.js), avec la table du dessus et celle du dessous. */
  draw(post, scenePass, passage, run, ball, dt) {
    const { renderer, full, camera, scene } = this, { top, low, eye } = passage, { portal } = top.moving, W = this.raw ??= new THREE.Vector2();
    renderer.getDrawingBufferSize(W);
    if (full.width !== W.x || full.height !== W.y) full.setSize(W.x, W.y);
    const enter = Math.min(1, run.t / IN), inn = smooth(enter), out = Math.min(1, run.out / OUT), aspect = low.camera.aspect;
    this.set(run, dt, inn);
    if (passage.deeper) (passage.deeper.lit = 0), passage.deeper.dark();
    // La table du fond, à sa vraie distance : le reste du puits, puis le vide.
    const a = passage.gaze(top.camera, true).far, b = passage.gaze(low.camera, false).far;
    const far = run.landing ? 1 + (GAP + BACK) * (1 - out) ** 2 : 1 + GAP + Math.max(BACK, LENGTH - run.cam), deep = Math.log(a / (far * b)) / Math.log(a / b);
    passage.place(deep * inn, aspect);
    const pos = eye.position.clone(), quat = eye.quaternion.clone(), { fov, near } = eye;
    passage.place(0.86 * inn, aspect);
    const [x, y, w, h] = passage.box(); // la fenêtre du dessus, à l'écran
    eye.position.copy(pos); eye.quaternion.copy(quat);
    Object.assign(eye, { fov, near });
    eye.updateProjectionMatrix();
    eye.updateMatrixWorld();
    // Un même point de fuite pour la table et le puits : il part de la fenêtre et gagne le milieu de l'écran.
    const heart = P.copy(V(HEART.x, HEART.y, 0)).project(eye), hx = heart.x / 2 + 0.5, hy = 0.5 - heart.y / 2, set = smooth(out);
    const cx = (x + w / 2) * (1 - inn) + 0.5 * inn, cy = (y + h / 2) * (1 - inn) + 0.5 * inn, gx = cx + (hx - cx) * set, gy = cy + (hy - cy) * set;
    eye.setViewOffset(W.x, W.y, (hx - gx) * W.x, (hy - gy) * W.y, W.x, W.y);
    camera.aspect = aspect;
    camera.fov = aspect < 1 ? 66 : FIELD;
    camera.setViewOffset(W.x, W.y, (0.5 - gx) * W.x, (0.5 - gy) * W.y, W.x, W.y);
    camera.updateMatrixWorld();
    this.mirror(this.all ? 6 : enter < 1 ? 1 : 2); // à l'ouverture, l'image porte déjà deux tables et le puits
    low.moving.guest = run.landing ? this.hand(run, ball, eye, out) : null;
    top.moving.guest = null;
    const shiny = run.landing;
    if (shiny) low.reflect(2);
    passage.under(full, shiny);
    this.behind.visible = enter >= 1;
    if (enter < 1) {
      // Le puits par-dessus la table du fond, puis la table du dessus autour de la fenêtre.
      const { autoClear } = renderer;
      renderer.setRenderTarget(full);
      renderer.autoClear = false;
      renderer.clearDepth();
      renderer.render(scene, camera);
      renderer.autoClear = autoClear;
      renderer.setRenderTarget(null);
      const e = 0.86 * inn, open = Math.max(0, (e - 0.42) / 0.4), v = passage.veil;
      portal.map.value = full.texture;
      portal.box.value.set(0, 0, 1, 1);
      v.gain.value = portal.gain.value = 1 + 0.9 * (1 - inn) ** 2;
      if (!open) top.reflect(2);
      top.wear();
      top.playfield.material = open ? top.matte : top.glossy;
      v.mesh.visible = open > 0;
      top.pane.visible = !open;
      v.map.value = full.texture;
      v.aspect.value = aspect;
      v.center.value.set(x + w / 2, y + h / 2);
      v.radius.value = (h / 2) * 0.96 + open ** 2 * 2.6;
      Object.assign(scenePass, { scene: top.scene, camera: passage.over });
      post.render();
      v.mesh.visible = false;
      top.pane.visible = true;
      return;
    }
    passage.dark();
    Object.assign(scenePass, { scene, camera });
    post.render();
  }
  /** D'un monde à l'autre : la bille quitte le puits au point de l'écran où elle était, et rejoint sa route au-dessus de la table. */
  hand(run, ball, eye, out) {
    if (this.left !== run) {
      this.left = run;
      const { camera } = this;
      camera.updateProjectionMatrix();
      const at = new THREE.Vector3(run.x, 0, -run.z), d = camera.position.z - at.z;
      this.from = { x: at.project(camera).x, y: at.y, r: RADIUS / (d * Math.tan((camera.fov * Math.PI) / 360)) };
    }
    const { from } = this, k = smooth(Math.min(1, out / 0.8)), near = 0.45;
    const p = new THREE.Vector3(from.x, from.y, 0.5).unproject(eye).sub(eye.position).normalize(), ahead = new THREE.Vector3(0, 0, -1).applyQuaternion(eye.quaternion);
    p.multiplyScalar(near / p.dot(ahead)).add(eye.position);
    const o = V(0, 0, 0), size = (from.r * near * Math.tan((eye.fov * Math.PI) / 360)) / RADIUS;
    const start = { x: p.x - o.x, y: -(p.z - o.z), z: p.y };
    const { goal } = ball;
    return Object.assign(ball, { x: start.x + (goal.x - start.x) * k, y: start.y + (goal.y - start.y) * k, z: start.z + (goal.z - start.z) * k, size: size + (1 - size) * k });
  }
  /** Derrière le rideau : l'entrée, le puits et la sortie se dessinent une fois. */
  async rehearse(post, scenePass, passage, drawn) {
    if (!this.scene.environment) this.film();
    const ball = { goal: { x: 0.28, y: 0.6, z: 0.02 }, x: 0.28, y: 0.6, z: 0.02, size: 1, q: [0, 0, 0, 1], vx: 0, vy: 0, vz: 0, speed: 1, falling: true };
    for (const [t, z, out, all] of [[0.1, 0.1, 0, true], [IN * 0.8, 1, 0], [IN + 1, 3, 0, true], [IN + 1, 8, 0], [9, LENGTH + 0.5, 0.7]]) {
      this.all = !!all; // une fois, tout se dessine : rien ne se prépare pendant la chute
      const run = Object.assign(new Guts(5, null), { t, z, out, cam: z - BACK });
      this.draw(post, scenePass, passage, run, ball, 0.016);
      await drawn();
    }
    this.all = false;
    this.run = this.left = null;
    passage.low.moving.guest = null;
  }
}
