// Pièces mobiles communes : batteurs, billes, cibles, contre-pentes, bouées, tourniquets, éjecteurs, lance-bille.
// Le thème y ajoute les siennes (`theme.live(stage)` rend une fonction appelée à chaque image).
import * as THREE from 'three/webgpu';
import { uniform } from 'three/tsl';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { AXIS, LANE } from '../kit/cabinet.js';
import { RADIUS } from '../physics/world.js';
import { MAX_BALLS, ballMaterial, ballSpots, flipperSpots, lampMaterial, movingMaterial, plainBallMaterial, translite } from './materials.js';
import { frugal } from './regime.js';
import { Shake } from './shake.js';
import { playthings } from './toys.js';
import { aimer } from './aim.js';
import { engines } from './engines.js';
import { V, hull, plate, tube, turned, slab } from './geo.js';

const WHITE = [1, 1, 1];
/** Une pièce telle qu'on l'a posée : visible, sans déplacement, avec son support, sa matière et sa forme. */
const settled = ({ visible, position: p, quaternion: q, scale: s, parent, material, geometry }, home, skin, shape, side) => visible && parent === home && material === skin && material.side === side && !material.transparent && geometry === shape && p.x === 0 && p.y === 0 && p.z === 0 && q.w === 1 && s.x === 1 && s.y === 1 && s.z === 1;
const linear = (hex) => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
export class Stage {
  constructor(scene, world, lights, theme) {
    Object.assign(this, { scene, world, lights, theme, time: 0, uTime: uniform(0), show: {} });
    this.shake = new Shake(this);
    const t = (this.table = world.table);
    const look = { cap: '#f1e8cd', band: '#cf2415', hub: 'brass', ...theme.FLIPPER };
    const steel = (this.steel = this.mat([0.74, 0.74, 0.74], { metal: true, rough: 0.2 }));
    const brass = (this.brass = this.mat([0.9, 0.55, 0.17], { metal: true, rough: 0.2 }));
    this.dark = this.mat([0.1, 0.09, 0.08], { metal: true, rough: 0.5 });
    const ivory = (this.ivory = this.mat([0.88, 0.8, 0.62], { rough: 0.18 }));
    const add = this.add.bind(this), group = this.group.bind(this);

    // Batteurs : fût, jupe de caoutchouc, coiffe de métal.
    const skins = [false, true].map((deep) => ({ cap: this.mat(linear(look.cap), { rough: 0.18, deep }), band: this.mat(linear(look.band), { rough: 0.5, deep }), hub: this.mat(look.hub === 'brass' ? [0.9, 0.55, 0.17] : [0.74, 0.74, 0.74], { metal: true, rough: 0.2, deep }) }));
    this.flippers = world.flippers.map((f) => {
      const g = group(V(f.px, f.py, f.z0));
      const skin = skins[f.z0 < -0.01 ? 1 : 0], k = f.r0 / 0.0125;
      g.scale.y = (f.z1 - f.z0) / 0.024;
      const outline = (cut) => hull([[AXIS, 0, f.r0 - cut], [AXIS + f.length, 0, f.r1 - cut]], 0.0012);
      add(plate(outline(0), 0.0035, 0.0165, { bevel: 0.0011 }), skin.band, g);
      add(plate(outline(0.0021 * k), 0.0014, 0.0226, { bevel: 0.0012 }), skin.cap, g);
      const r = Math.min(1, k);
      add(turned([[0.0062, 0.0235], [0.0062, 0.0252], [0.0052, 0.0262], [0.0022, 0.0262], [0.0018, 0.0256], [0, 0.0256]].map(([a, h]) => [a * r, h]), null, 30), skin.hub, g);
      return g;
    });

    // Billes, chacune avec sa caméra de reflets.
    const ball = new THREE.SphereGeometry(RADIUS, 64, 40);
    this.balls = Array.from({ length: MAX_BALLS }, () => {
      if (frugal) { // sans caméra : huit images de moins par table
        const center = uniform(new THREE.Vector3()), tint = uniform(new THREE.Vector3(1, 1, 1)), mesh = add(ball, plainBallMaterial(tint));
        mesh.visible = false;
        return { mesh, center, tint, ball: null, age: 0 };
      }
      const target = new THREE.CubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
      const camera = new THREE.CubeCamera(0.004, 12, target);
      const center = uniform(new THREE.Vector3()), tint = uniform(new THREE.Vector3(1, 1, 1));
      const mesh = add(ball, ballMaterial(target.texture, center, tint));
      mesh.visible = false;
      scene.add(camera);
      return { mesh, camera, center, tint, ball: null, age: 0 };
    });

    // Cibles à ressort : plaque, et le motif du thème (mire par défaut).
    const eyeRed = (this.mire = this.mat(linear(look.band), { rough: 0.2 }));
    this.targets = t.targets.map((s) => {
      const { a, b, z0 } = s;
      const g = group(V((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z0 + 0.0135));
      g.rotation.y = Math.atan2(b[1] - a[1], b[0] - a[0]);
      if (theme.face?.(this, g, s)) return g;
      add(slab(Math.hypot(b[0] - a[0], b[1] - a[1]), 0.026, 0.003), s.look?.color ? this.mat(linear(s.look.color), { rough: 0.2 }) : ivory, g);
      add(new THREE.CylinderGeometry(0.0085, 0.0085, 0.0008, 28).rotateX(Math.PI / 2).translate(0, 0, 0.0018), eyeRed, g);
      add(new THREE.CylinderGeometry(0.0045, 0.0045, 0.0011, 24).rotateX(Math.PI / 2).translate(0, 0, 0.0019), ivory, g);
      return g;
    });
    // Cibles tombantes. `look.turn` : face tournée vers la droite (1), la gauche (-1) ou le joueur (0).
    this.drops = t.drops.map((s) => {
      const { a, b } = s, turn = Math.atan2(b[1] - a[1], b[0] - a[0]);
      const w = Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.002;
      const g = group(V((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, s.base));
      g.rotation.y = s.look?.flip ? turn + Math.PI : turn;
      if (!theme.dropFace?.(this, g, s, w)) {
        add(slab(w, 0.028, 0.003).translate(0, 0.014, 0), s.look?.color ? this.mat(linear(s.look.color), { rough: 0.2, deep: s.base < -0.01 }) : ivory, g);
        add(new THREE.CylinderGeometry(0.0065, 0.0065, 0.001, 24).rotateX(Math.PI / 2).translate(0, 0.0155, 0.0016), eyeRed, g);
      }
      return { s, g, base: s.base };
    });

    // Bras des contre-pentes, derrière l'élastique.
    this.arms = t.slings.map((s) => {
      const m = [0, 1].map((i) => s.a[i] + s.u[i] / 2);
      const g = group(V(m[0], m[1], 0.0135));
      g.rotation.y = Math.atan2(s.u[1], s.u[0]);
      add(slab(0.014, 0.005, 0.0035), ivory, g);
      const n = m[0] < AXIS ? 1 : -1, l = Math.hypot(s.u[0], s.u[1]);
      g.userData = { home: g.position.clone(), out: new THREE.Vector3((-s.u[1] / l) * n, 0, (-s.u[0] / l) * n) };
      if (g.userData.out.x * n < 0) g.userData.out.negate();
      return g;
    });

    // Anneaux des bouées.
    this.rims = t.bumpers.map((q) => {
      const g = group(V(q.ax, q.ay, q.z));
      g.userData.z = q.z;
      add(turned([[0.0225, 0.031], [0.0295, 0.0312], [0.0302, 0.0322], [0.0295, 0.0334], [0.0225, 0.0336]], null, 44), steel, g);
      for (const s of [1, -1]) add(new THREE.CylinderGeometry(0.0012, 0.0012, 0.032, 10).translate(s * 0.0222, 0.016, 0), steel, g);
      return g;
    });

    // Tourniquets : plaque émaillée sur son fil.
    const enamel = this.mat(linear(look.spinner ?? '#1f7a80'), { rough: 0.15 });
    this.spinners = t.spinners.map((q) => {
      const g = group(V(q.x, q.y, 0.0385));
      add(new THREE.CylinderGeometry(0.0009, 0.0009, q.half * 2, 8).rotateZ(Math.PI / 2), steel, g);
      add(slab(0.036, 0.026, 0.0012), enamel, g);
      for (const s of [1, -1]) for (const h of [-0.0072, 0, 0.0072]) add(slab(0.031, 0.0026, 0.0004).translate(0, h, s * 0.0008), brass, g);
      return g;
    });

    // Doigts éjecteurs au fond des trous, et verrous des rails.
    this.kickers = t.holes.map((h) => {
      const g = group(V(h.x, h.y, h.z ?? 0));
      add(new THREE.CylinderGeometry(0.008, 0.008, 0.05, 20).translate(0, -0.025, 0), steel, g);
      return { h, g };
    });
    this.gates = t.tracks.filter((q) => q.gate).map((q) => {
      const last = Math.round(q.n - 1 - q.gate.back / q.step);
      const [x, y, z] = q.point(last);
      const g = group(V(x, y, z));
      add(new THREE.CylinderGeometry(0.0021, 0.0021, 0.034, 12).translate(0, 0.017, 0), steel, g);
      add(new THREE.SphereGeometry(0.0038, 14, 10).translate(0, 0.035, 0), brass, g);
      return { q, g, y: g.position.y, k: 1 };
    });

    // Lance-bille : tige, embout, ressort, bouton hors du meuble.
    this.plunger = group(new THREE.Vector3());
    add(new THREE.CylinderGeometry(0.0038, 0.0038, 0.16, 18).rotateX(Math.PI / 2).translate(0, 0.0135, 0.082), steel, this.plunger);
    add(new THREE.SphereGeometry(0.007, 20, 14).scale(1, 1, 0.8).translate(0, 0.0135, 0), this.mat([0.05, 0.05, 0.05], { rough: 0.5 }), this.plunger);
    add(new THREE.SphereGeometry(0.0135, 28, 18).translate(0, 0.0135, 0.172), this.mat([0.03, 0.03, 0.03], { rough: 0.1 }), this.plunger);
    const coil = Array.from({ length: 180 }, (_, i) => [LANE.x + 0.0068 * Math.cos(i * 0.5), -0.002 + (i / 180) * 0.036, 0.0135 + 0.0068 * Math.sin(i * 0.5)]);
    this.spring = add(tube(coil, 0.0008, { sides: 6 }), steel);
    this.live = theme.live?.(this) ?? (() => {});
    this.play = playthings(this, theme.id);
    this.engine = engines(this);
  }
  mat(color, o) { return movingMaterial(typeof color === 'string' ? linear(color) : color, { ...o, lights: this.lights }); }
  add(geometry, material, parent = this.scene) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false;
    parent.add(mesh);
    return mesh;
  }
  /**
   * Hors du champ, une pièce ne se dessine pas : les reflets de la bille, filmés face par face, en sautent les deux tiers.
   * Celles que la carte graphique déforme gardent leur passe-droit, comme celles dont la table retouche les sommets.
   */
  weldFirst() {
    this.weldBounds = [];
    this.weldGroups = [];
    const alike = new Map();
    this.scene.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || o.frustumCulled || o.material.positionNode || o.material.vertexNode) return;
      const { geometry: g } = o;
      if (!g.boundingSphere) g.computeBoundingSphere();
      if (!(g.boundingSphere.radius > 0)) return;
      o.frustumCulled = true;
      this.weldBounds.push({ o, at: g.attributes.position, version: g.attributes.position.version });
      if (o.material.transparent || o.renderOrder || o.children.length || !settled(o, o.parent, o.material, g, o.material.side) || Object.keys(g.attributes).sort().join() !== 'normal,position,uv' || g.drawRange.count !== Infinity) return;
      const { skin } = o.material.userData, key = `${o.parent.uuid}${skin ? `${skin.metal}${skin.deep}${o.material.side}` : o.material.uuid}`;
      alike.has(key) ? alike.get(key).push(o) : alike.set(key, [o]);
    });
    for (const list of alike.values()) if (list.length > 1) this.weldAll(list);
  }
  /** Des pièces de même matière, à la teinte près, immobiles sur un même support, se dessinent d'un coup. On garde les originales, au cas où l'une d'elles bougerait. */
  weldAll(list) {
    const { parent, material: first } = list[0], mixed = list.some((o) => o.material !== first), { skin } = first.userData;
    const geometry = mergeGeometries(list.map(({ geometry: g }) => {
      const c = new THREE.BufferGeometry();
      for (const k of ['position', 'normal', 'uv']) c.setAttribute(k, g.attributes[k]);
      return c.setIndex(g.index ?? Array.from({ length: g.attributes.position.count }, (_, i) => i));
    }));
    if (!geometry) return;
    let material = first;
    if (mixed) {
      const skins = new Float32Array(geometry.attributes.position.count * 4);
      let at = 0;
      for (const o of list) for (let i = 0; i < o.geometry.attributes.position.count; i++, at += 4) skins.set(o.material.userData.skin.value, at);
      geometry.setAttribute('skin', new THREE.BufferAttribute(skins, 4));
      this.weldSkins ??= new Map();
      const key = `${skin.metal}${skin.deep}${first.side}`;
      if (!this.weldSkins.has(key)) this.weldSkins.set(key, Object.assign(movingMaterial([1, 1, 1], { metal: skin.metal, deep: skin.deep, lights: this.lights, skins: true }), { side: first.side }));
      material = this.weldSkins.get(key);
    }
    geometry.computeBoundingSphere();
    const whole = new THREE.Mesh(geometry, material);
    parent.add(whole);
    for (const o of list) o.layers.disableAll(); // `visible` reste à la table, qui peut s'en servir
    this.weldGroups.push({ whole, parent, parts: list.map((o) => ({ o, g: o.geometry, m: o.material, side: o.material.side })) });
  }
  /** Une pièce remodelée n'a plus de contour sûr ; une pièce soudée qui bouge, change ou disparaît rend leur liberté aux autres. */
  weldCheck() {
    for (const q of this.weldBounds) if (q.at.version !== q.version || q.o.geometry.attributes.position !== q.at) (q.o.frustumCulled = false), (q.loose = true);
    if (this.weldBounds.some((q) => q.loose)) {
      const loose = new Set(this.weldBounds.filter((q) => q.loose).map((q) => q.o));
      this.weldBounds = this.weldBounds.filter((q) => !q.loose);
      for (const w of this.weldGroups) if (w.parts.some((q) => loose.has(q.o))) this.weldUndo(w);
    }
    for (const w of this.weldGroups) if (!w.done && !w.parts.every((q) => settled(q.o, w.parent, q.m, q.g, q.side))) this.weldUndo(w);
    if (this.weldGroups.some((w) => w.done)) this.weldGroups = this.weldGroups.filter((w) => !w.done);
  }
  weldUndo(w) {
    w.done = true;
    w.whole.removeFromParent();
    w.whole.geometry.dispose();
    for (const { o } of w.parts) o.layers.set(0);
  }
  group(at, parent = this.scene) {
    const g = new THREE.Group();
    g.position.copy(at);
    parent.add(g);
    return g;
  }
  /** Pièce qui se balance quand un choc passe près d'elle. */
  loose(g, o) { return this.shake.loose(g, o); }
  /** Panneau peint ou écran, éclairé de derrière ; `draw(g, w, h)` le dessine. Rend { mesh, level, redraw }. */
  panel(w, h, draw, { px = 512, parent, level = 1 } = {}) {
    const c = document.createElement('canvas');
    c.width = px; c.height = Math.round((px * h) / w);
    const g = c.getContext('2d'), map = new THREE.CanvasTexture(c), glow = uniform(level);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    draw(g, c.width, c.height);
    const mesh = this.add(new THREE.PlaneGeometry(w, h), translite(map, glow), parent);
    return { mesh, level: glow, redraw: (f = draw) => { f(g, c.width, c.height); map.needsUpdate = true; } };
  }
  /** Ampoule ou voyant : { mesh, level }. */
  lamp(geometry, color, parent, level = 0) {
    const u = uniform(level);
    return { mesh: this.add(geometry, lampMaterial(color, u), parent), level: u };
  }
  /** Valeur qui rejoint son but en douceur. */
  ease(k, goal, speed) {
    this.show[k] ??= goal;
    return (this.show[k] += (goal - this.show[k]) * (1 - Math.exp(-this.dt * speed)));
  }

  update(game, dt = 0) {
    const { world, table: t } = this, cab = world.cab;
    this.dt = dt;
    this.time += dt;
    this.uTime.value = this.time % 1000;
    this.scene.position.set(cab.x, 0, -cab.y);
    this.scene.rotation.z = -0.045 * (t.toys?.sway ?? 0); // le roulis se voit comme il se sent
    let spot = 0;
    world.flippers.forEach((f, i) => {
      const g = this.flippers[i];
      g.rotation.y = f.side > 0 ? f.angle : Math.PI - f.angle;
      if (Math.abs(f.z0) > 0.01 || spot > 4) return;
      const tip = V(f.px + f.side * f.length * Math.cos(f.angle), f.py + f.length * Math.sin(f.angle), 0.01);
      flipperSpots.array[spot++].set(g.position.x, 0.01, g.position.z, f.r0);
      flipperSpots.array[spot++].set(tip.x, tip.y, tip.z, f.r1);
    });
    // Chaque bille garde sa place, donc sa caméra, tant qu'elle existe.
    // `guest` : bille en pleine chute entre deux tables ; arrivée, elle garde sa place (`fallen`).
    if (world.balls.some((b) => b.fallen === this.guest)) this.guest = null; // elle est arrivée : la vraie bille prend sa place
    const all = this.guest ? [...world.balls, this.guest] : world.balls;
    for (const b of world.balls) if (b.fallen) { const o = this.balls.find((q) => q.ball === b.fallen); if (o) o.ball = b; b.fallen = null; }
    for (const o of this.balls) if (o.ball && !all.includes(o.ball)) o.ball = null;
    for (const b of all) if (!this.balls.some((o) => o.ball === b)) { const free = this.balls.find((o) => !o.ball); if (free) { free.ball = b; free.age = 1e9; } }
    this.balls.forEach((o, i) => {
      const b = o.ball;
      o.mesh.visible = !!b;
      if (!b) return void ballSpots.array[i].set(0, -9, 0, 0);
      o.mesh.position.copy(V(b.x, b.y, b.z));
      o.mesh.scale.setScalar(b.size ?? 1);
      o.center.value.copy(o.mesh.position);
      o.tint.value.set(...(b.tint ?? WHITE));
      o.mesh.quaternion.set(b.q[0], b.q[2], -b.q[1], b.q[3]);
      ballSpots.array[i].set(o.mesh.position.x, o.mesh.position.y, o.mesh.position.z, RADIUS * (b.size ?? 1));
    });
    // Cibles : la plaque plie sur son pied, et vibre encore après le coup.
    const spring = (s, f, damp) => this.shake.spring(s, f, damp).x;
    t.targets.forEach((s, i) => {
      const g = this.targets[i], a = -spring(s, 16, 0.1), h = (g.userData.home ??= g.position.clone());
      g.rotation.set(a, g.rotation.y, 0, 'YXZ');
      g.position.set(h.x + Math.sin(g.rotation.y) * Math.sin(a) * 0.0135, h.y - (1 - Math.cos(a)) * 0.0135, h.z + Math.cos(g.rotation.y) * Math.sin(a) * 0.0135);
    });
    for (const d of this.drops) {
      if (d.was > 0.5 && d.s.drop <= 0.5) this.shake.spring(d.s, 9, 0.2).kick(-0.12); // relevée, elle dépasse et tremble
      d.was = d.s.drop;
      d.g.position.y = d.base - 0.0285 * d.s.drop + 0.004 * Math.max(0, -spring(d.s, 9, 0.2)) / 0.12 * 0.5;
      d.g.rotation.set(-spring(d.s, 9, 0.2), d.g.rotation.y, 0, 'YXZ');
    }
    t.slings.forEach((s, i) => {
      const { home, out } = this.arms[i].userData;
      this.arms[i].position.copy(home).addScaledVector(out, -0.007 + 0.011 * Math.sin(Math.PI * s.fire));
    });
    t.bumpers.forEach((s, i) => {
      this.rims[i].position.y = s.z - 0.011 * Math.sin(Math.PI * s.fire);
      // Le dôme s'écrase et rebondit, gélatine d'une demi-seconde.
      const k = spring(s, 14, 0.13), dome = this.domes?.[i], c = V(s.ax, s.ay, s.z + 0.0445);
      this.rims[i].scale.set(1 + 0.05 * k, 1, 1 + 0.05 * k);
      if (!dome) return;
      dome.scale.set(1 + 0.09 * k, 1 - 0.24 * k, 1 + 0.09 * k);
      dome.position.set(c.x * (1 - dome.scale.x), c.y * (1 - dome.scale.y), c.z * (1 - dome.scale.z));
    });
    t.spinners.forEach((q, i) => (this.spinners[i].rotation.x = -q.angle));
    for (const { h, g } of this.kickers) g.position.y = (h.z ?? 0) - 0.062 + 0.05 * Math.sin(Math.PI * Math.min(1, h.fire));
    for (const o of this.gates) { o.k += ((o.q.gate.closed ? 1 : 0) - o.k) * (1 - Math.exp(-dt * 25)); o.g.position.y = o.y - 0.032 * (1 - o.k); }
    const p = t.plunger;
    this.plunger.position.copy(V(p.x, p.y, 0));
    this.spring.scale.z = 1 - (p.y0 - p.y) / 0.05;
    this.live(game, dt);
    this.play(game, dt);
    this.engine(game, dt);
    (this.aimer ??= aimer(this))(game, dt);
    this.shake.update(dt);
    this.weldBounds ? this.weldCheck() : this.weldFirst();
  }

  /** Reflets : une bille à la fois. Celles qui roulent passent d'abord ; les autres de temps en temps.
   *  Filmer la table dans les six directions coûte plus que l'image elle-même : on n'en fait que `faces` par image. */
  reflect(renderer, scene, before, after, faces = 3) {
    if (frugal) return;
    let f = this.filming;
    if (!f?.o.mesh.visible) {
      let best = null, top = 0;
      for (const o of this.balls) {
        if (!o.mesh.visible || (o.ball.held && o.ball.z < 0.02)) continue;
        const w = o.age * (o.ball.speed > 0.03 ? 1 : 0.06);
        if (w > top) (top = w), (best = o);
      }
      if (!best) return;
      if (best.age > 1e8) faces = 6; // bille neuve : elle porte encore l'image d'une autre
      best.age = 0;
      best.camera.position.copy(best.mesh.position);
      if (best.camera.coordinateSystem !== renderer.coordinateSystem) (best.camera.coordinateSystem = renderer.coordinateSystem), best.camera.updateCoordinateSystem();
      f = this.filming = { o: best, face: 0 };
    }
    for (const o of this.balls) if (o.mesh.visible) o.age++;
    const { mesh, camera } = f.o, { renderTarget: target } = camera, was = renderer.getRenderTarget();
    mesh.visible = false;
    before();
    for (const last = Math.min(6, f.face + faces); f.face < last; f.face++) {
      target.texture.mipmapsAutoUpdate = f.face === 5;
      renderer.setRenderTarget(target, f.face);
      renderer.render(scene, camera.children[f.face]);
    }
    renderer.setRenderTarget(was);
    after();
    mesh.visible = true;
    if (f.face === 6) this.filming = null;
  }
}
