// Le plateau d'un grand moment : la scène où l'on entre, sa caméra, sa bille, ses lampes. Chaque table y monte son décor, et
// `Inside` y mène depuis la table : la caméra plonge sur l'objet vedette, un iris s'ouvre, et l'on est dedans.
import * as THREE from 'three/webgpu';
import { float, uniform } from 'three/tsl';
import { RADIUS } from '../../physics/world.js';
import { IN, OUT } from '../../kit/moment.js';
import { V } from '../geo.js';
import { veilMaterial } from '../materials.js';
import { chrome, haloMaterial, matters, noise } from '../guts-matter.js';
import { pose } from '../guts-parts.js';
import { frugal } from '../regime.js';
import { stuff } from './stuff.js';

export const ease = (t) => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const mix = (a, b, t) => a + (b - a) * t;
export { RADIUS };
let eye = null; // une seule image des reflets de la bille : on n'est jamais dans deux objets à la fois
const plane = new THREE.PlaneGeometry(1, 1);

const SHADE = 1024; // assez fin de si près ; une Descente garde jusqu'à huit décors
export class Stage {
  /** `shade` : ombre des recoins ; `sky` : clarté ajoutée aux reflets de la bille ; `fov`, `wide` : champ en hauteur, et largeur à garder sur un téléphone. */
  constructor({ shade = float(1), sky = 0.15, fov = 50, wide = 0.42, back = 0x030303, far = 12, env = 1 } = {}) {
    Object.assign(this, { scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(fov, 1, 0.005, far), fov, wide, env, shade, mats: matters([], shade), r: noise(77), probe: null, shadows: [] });
    this.scene.background = new THREE.Color(back);
    if (frugal) this.ball = new THREE.Mesh(new THREE.SphereGeometry(RADIUS, 32, 20), new THREE.MeshStandardNodeMaterial({ color: 0xffffff, roughness: 0.1, metalness: 1, emissive: 0xc4c2be, emissiveIntensity: 0.06 }));
    else {
      eye ??= new THREE.CubeRenderTarget(192, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
      this.eyeball = new THREE.CubeCamera(RADIUS + 0.0004, far, eye);
      this.ball = new THREE.Mesh(new THREE.SphereGeometry(RADIUS, 64, 40), chrome(eye.texture, sky));
      this.scene.add(this.eyeball);
    }
    this.ball.castShadow = true;
    this.scene.add(this.ball, this.camera);
  }
  /** Pose une pièce ; les matières peintes se font à la première demande. */
  put(kit, parent = this.scene, { cast = true, take = true } = {}) {
    const g = new THREE.Group();
    for (const [name, geometry] of kit.merged?.() ?? kit) g.add(Object.assign(new THREE.Mesh(geometry, (this.mats[name] ??= stuff(name, this.shade))), { castShadow: cast && !frugal, receiveShadow: take }));
    parent?.add(g);
    return g;
  }
  mesh(geometry, material, parent = this.scene, more = {}) { const m = Object.assign(new THREE.Mesh(geometry, material), more); parent.add(m); return m; }
  point(color, far = 2, decay = 1.6, power = 0) { const l = new THREE.PointLight(color, power, far, decay); this.scene.add(l); return l; }
  /** Une lampe qui porte ombre ; `to` : ce qu'elle éclaire. */
  spot(color, { at = [0, 1, 0], to = [0, 0, 0], power = 1, angle = 0.6, far = 5, decay = 1.1, soft = 0.7, shadow = true, near = 0.05 } = {}) {
    const l = new THREE.SpotLight(color, power, far, angle, soft, decay);
    l.position.set(...at); l.target.position.set(...to);
    if (shadow && !frugal) { l.castShadow = true; l.shadow.mapSize.set(SHADE, SHADE); Object.assign(l.shadow, { bias: -0.0005, normalBias: 0.001, radius: 3 }); Object.assign(l.shadow.camera, { near, far }); this.shadows.push(l); }
    this.scene.add(l, l.target);
    return l;
  }
  sun(color, power, at, span = 1, to = [0, 0, 0]) {
    const l = new THREE.DirectionalLight(color, power), d = Math.hypot(...at);
    l.position.set(at[0] + to[0], at[1] + to[1], at[2] + to[2]); l.target.position.set(...to);
    if (!frugal) { l.castShadow = true; l.shadow.mapSize.set(SHADE, SHADE); Object.assign(l.shadow, { bias: -0.0004, normalBias: 0.002, radius: 3 }); Object.assign(l.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 0.01, far: d + 2 * span }); this.shadows.push(l); }
    this.scene.add(l, l.target);
    return l;
  }
  ambient(up, down, power) { const l = new THREE.HemisphereLight(up, down, power); this.scene.add(l); return l; }
  fog(color, near, far) { this.scene.fog = new THREE.Fog(color, near, far); }
  /** Lumière sans matière : lueur d'une lampe. */
  halo(color, size = 0.1, power = 2.4, parent = this.scene) {
    const level = uniform(0), material = haloMaterial(level, color, power);
    material.fog = false;
    const h = this.mesh(plane, material, parent, { renderOrder: 6, frustumCulled: false });
    h.scale.setScalar(size);
    return { h, level };
  }
  /** Une surface qui brûle, et le réglage de son éclat. */
  lit(color, power = 1) { const level = uniform(power), m = new THREE.MeshBasicNodeMaterial(), c = new THREE.Color(color); m.colorNode = uniform(c).mul(level); return Object.assign(m, { level }); }
  dust(n, where, color = [1, 0.85, 0.65], level = 0.13, size = 0.0008) {
    const k = frugal ? Math.ceil(n / 4) : n, { r } = this, material = haloMaterial(uniform(level), color, 2);
    material.fog = false;
    const d = Object.assign(new THREE.InstancedMesh(plane, material, k), { frustumCulled: false, renderOrder: 6 });
    for (let i = 0; i < k; i++) d.setMatrixAt(i, pose(...where(r, i), 0, 0, 0, size * (1 + 2.2 * r() ** 3)));
    this.scene.add(d);
    return d;
  }
  look(px, py, pz, tx, ty, tz, roll = 0) { const c = this.camera; c.position.set(px, py, pz); c.lookAt(tx, ty, tz); if (roll) c.rotateZ(roll); }
  /** Les reflets de tout le décor : lui-même, filmé une fois. */
  film(renderer) {
    const probe = new THREE.PMREMGenerator(renderer), hidden = [];
    this.scene.traverse((o) => { if (o.visible && (o === this.ball || o.renderOrder === 6)) hidden.push(o), (o.visible = false); });
    this.scene.environment = probe.fromScene(this.scene, 0, 0.01, this.camera.far, { size: 256, position: this.probe ?? this.ball.position.clone().add(new THREE.Vector3(0, 0.05, 0)) }).texture;
    this.scene.environmentIntensity = this.env;
    for (const o of hidden) o.visible = true;
    probe.dispose();
  }
  /** La bille renvoie ce qui l'entoure : quelques faces par image. */
  mirror(renderer, faces) {
    const { eyeball: c, ball, scene, shadows } = this;
    if (!c || !ball.visible) return;
    c.position.copy(ball.getWorldPosition(c.position));
    c.updateMatrixWorld();
    if (c.coordinateSystem !== renderer.coordinateSystem) (c.coordinateSystem = renderer.coordinateSystem), c.updateCoordinateSystem();
    const was = renderer.getRenderTarget();
    ball.visible = false;
    for (const l of shadows) l.shadow.autoUpdate = false;
    for (let i = 0; i < faces; i++) {
      const f = (this.face = ((this.face ?? -1) + 1) % 6);
      c.renderTarget.texture.mipmapsAutoUpdate = f === 5;
      renderer.setRenderTarget(c.renderTarget, f);
      renderer.render(scene, c.children[f]);
    }
    renderer.setRenderTarget(was);
    ball.visible = true;
    for (const l of shadows) l.shadow.autoUpdate = true;
  }
  aspect(aspect) {
    const { camera, fov, wide } = this;
    Object.assign(camera, { aspect, fov: Math.max(fov, Math.min(88, (2 * Math.atan(wide / aspect) * 180) / Math.PI)) });
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
}

export class Inside {
  /** `m` : la table ; `full` : l'image où se dessine le décor tant que l'iris est à moitié ouvert ; `decor` : { stage, set, samples }. */
  constructor(renderer, m, full, decor) {
    Object.assign(this, { renderer, m, full, decor, stage: decor.stage, fly: new THREE.PerspectiveCamera(30, 1, 0.01, 30), run: null });
    this.through([0.28, 0.6, 0.02]);
    const veil = (this.veil = veilMaterial());
    veil.mesh = Object.assign(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), veil.material), { renderOrder: 999, frustumCulled: false, visible: false });
    m.scene.add(veil.mesh);
  }
  /** Par où l'on entre : l'endroit du plateau où l'œil plonge. */
  through(door) { this.door = V(...door); this.near = { at: V(door[0], door[1] - 0.06, door[2] + 0.004), by: V(door[0], door[1] - 0.24, door[2] + 0.13) }; }
  set(run, dt) { const fresh = this.run !== run; this.run = run; this.decor.set(run, dt, fresh); }
  draw(post, scenePass, run, dt) {
    const { m, renderer, fly, veil, full, stage } = this, { scene, camera } = stage, aspect = m.camera.aspect;
    const u = run.t / IN, o = run.out / OUT, out = run.leaving;
    if (run !== this.seen) (this.seen = run), m.game.door && this.through(m.game.door);
    const iris = out ? 1 - Math.min(1, o / 0.42) : Math.max(0, Math.min(1, (u - 0.42) / 0.5)), k = out ? 1 - ease((o - 0.4) / 0.6) : ease(u / 0.6);
    if (iris > 0) {
      this.set(run, dt);
      stage.aspect(aspect);
      stage.mirror(renderer, iris < 1 ? 1 : 2);
    }
    if (iris >= 1) {
      Object.assign(scenePass, { scene, camera });
      return post.render();
    }
    // La table, d'un œil qui plonge vers l'objet ; le décor paraît dans l'iris.
    const a = m.camera.position, b = this.near.by, c = this.near.at, q = (x, y, z) => (1 - k) ** 2 * x + 2 * k * (1 - k) * y + k * k * z;
    fly.position.set(q(a.x, b.x, c.x), q(a.y, b.y, c.y), q(a.z, b.z, c.z));
    fly.lookAt(this.door);
    fly.quaternion.slerpQuaternions(m.camera.quaternion, fly.quaternion.clone(), ease(k * 1.6));
    Object.assign(fly, { aspect, fov: m.camera.fov + ((aspect < 1 ? 70 : 52) - m.camera.fov) * k });
    fly.updateProjectionMatrix();
    fly.updateMatrixWorld();
    if (iris > 0) {
      const W = (this.raw ??= new THREE.Vector2()), at = this.door.clone().project(fly);
      renderer.getDrawingBufferSize(W);
      if (full.width !== W.x || full.height !== W.y) full.setSize(W.x, W.y);
      renderer.setRenderTarget(full);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      veil.map.value = full.texture;
      veil.aspect.value = aspect;
      veil.center.value.set(at.x / 2 + 0.5, 0.5 - at.y / 2);
      veil.radius.value = 1.25 * Math.max(1, aspect) * iris ** 1.8;
      veil.mesh.visible = true;
    }
    m.playfield.material = m.glossy;
    m.reflect(2);
    m.wear();
    m.pane.visible = k < 0.05;
    Object.assign(scenePass, { scene: m.scene, camera: fly });
    post.render();
    veil.mesh.visible = false;
    m.pane.visible = true;
  }
  /** Derrière le rideau : chaque façon de dessiner sert une fois. */
  async rehearse(post, scenePass, drawn) {
    const { scene } = this.stage, runs = this.decor.samples();
    if (!scene.environment) this.set(runs[0], 0.016), this.stage.film(this.renderer);
    const put = [];
    scene.traverse((o) => { if (o.isMesh) put.push([o, o.visible, o.frustumCulled]), Object.assign(o, { visible: true, frustumCulled: false }); });
    for (const [i, at] of [{ t: IN * 0.2, out: 0 }, { t: IN * 0.7, out: 0 }, {}, {}, { out: OUT * 0.2 }].entries()) {
      const run = runs[i % runs.length], was = { t: run.t, out: run.out };
      this.draw(post, scenePass, Object.assign(run, at), 0.016);
      Object.assign(run, was);
      await drawn();
    }
    for (const [o, visible, culled] of put) Object.assign(o, { visible, frustumCulled: culled });
    this.run = null;
  }
}
