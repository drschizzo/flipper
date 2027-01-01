// Dans la serrure du coffre, en image. La caméra plonge sur la molette de la table, l'iris s'ouvre, et l'on roule derrière la
// bille entre des disques de laiton. La lumière vient du coffre, devant, par les encoches ; et du gardien, derrière.
import * as THREE from 'three/webgpu';
import { abs, clamp, float, positionWorld, smoothstep, uniform } from 'three/tsl';
import { RADIUS } from '../physics/world.js';
import { BOLT, GATES, Lock } from '../kit/lock.js';
import { IN, OUT } from '../kit/moment.js';
import { V } from './geo.js';
import { veilMaterial } from './materials.js';
import { chrome, haloMaterial, matters, noise } from './guts-matter.js';
import { pose } from './guts-parts.js';
import { APART, AXLE, FLOOR, HALF, PIVOT, ROOF, SIZES, THICK, brake, frame, gear, hoard, latch, metals, pawl, wheel } from './lock-parts.js';
import { frugal } from './regime.js';

const BACK = 0.43, EYE = 0.05; // (m) de la caméra à la bille ; sa hauteur
const ease = (t) => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const TAU = 2 * Math.PI;

export class Keyhole {
  /** `m` : la table du coffre ; `full` : l'image où se dessine la serrure tant que l'iris est ouvert à moitié. `door` : centre de la molette. */
  constructor(renderer, m, full, door) {
    const scene = (this.scene = new THREE.Scene());
    scene.background = new THREE.Color(0x030303);
    Object.assign(this, { renderer, m, full, camera: new THREE.PerspectiveCamera(50, 1, 0.004, 9), fly: new THREE.PerspectiveCamera(30, 1, 0.01, 30), run: null, cam: 0, close: [0, 0], swing: 0 });
    this.door = V(...door);
    this.near = { at: V(door[0], door[1] - 0.06, door[2] + 0.004), by: V(door[0], door[1] - 0.24, door[2] + 0.13) };
    const veil = (this.veil = veilMaterial());
    veil.mesh = Object.assign(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), veil.material), { renderOrder: 999, frustumCulled: false, visible: false });
    m.scene.add(veil.mesh);

    const gap = clamp(float(HALF).sub(abs(positionWorld.x)).min(positionWorld.y.sub(FLOOR)).min(float(ROOF).sub(positionWorld.y)), 0, 0.2), shade = smoothstep(-0.006, 0.07, gap).mul(0.62).add(0.38);
    const mats = matters([], shade);
    Object.assign(mats, metals(shade, mats.dirt));
    const put = (kit, parent = scene) => { const g = new THREE.Group(); for (const [name, geometry] of kit) g.add(Object.assign(new THREE.Mesh(geometry, mats[name]), { castShadow: !frugal, receiveShadow: true })); parent.add(g); return g; };
    put(frame(GATES, BOLT));
    put(hoard(BOLT));
    this.bolt = put(latch());
    this.bolt.position.z = -BOLT;
    const wheels = [wheel(0), wheel(1)], brakes = [brake(0), brake(1)], click = pawl(), cogs = [gear(0.052, 36, 'zinc'), gear(0.034, 24, 'steel'), gear(0.024, 17, 'brass')];
    this.sets = GATES.map((g) => [0, 1].map((side) => {
      const z = -(g + side * APART), s = side ? 1 : -1, R = SIZES[side], w = put(wheels[side]), b = put(brakes[side]), p = put(click), [px, py] = PIVOT(side), a = Math.PI / 2 - s * 0.62;
      w.position.set(0, AXLE, z);
      b.position.set(px, py, z);
      p.position.set((R + 0.0262) * Math.cos(a), AXLE + (R + 0.0262) * Math.sin(a), z);
      p.rotation.z = a - Math.PI / 2;
      // Un train d'engrenages sur la paroi, mené par le disque.
      const train = [[cogs[0], 0.17, 0.02, 1], [cogs[1], 0.17 + 0.0815, 0.03, -1.5], [cogs[2], 0.17 + 0.0815 + 0.032, 0.0745, 2.1]].map(([kit, d, y, ratio]) => { const q = put(kit); q.position.set(s * (HALF - 0.013), y, -(g - d)); q.rotation.set(0, -s * Math.PI / 2, 0, 'YXZ'); return { q, ratio: ratio * s }; });
      return { w, b, p, tilt: a - Math.PI / 2, train, z };
    }));

    // La bille, et ce qu'elle reflète.
    if (frugal) this.ball = new THREE.Mesh(new THREE.SphereGeometry(RADIUS, 32, 20), new THREE.MeshStandardNodeMaterial({ color: 0xffffff, roughness: 0.1, metalness: 1, emissive: 0xc4c2be, emissiveIntensity: 0.06 }));
    else {
      this.eyeball = new THREE.CubeCamera(RADIUS + 0.0004, 4, new THREE.CubeRenderTarget(192, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }));
      this.ball = new THREE.Mesh(new THREE.SphereGeometry(RADIUS, 64, 40), chrome(this.eyeball.renderTarget.texture, 0.12));
      scene.add(this.eyeball);
    }
    this.ball.castShadow = true;
    scene.add(this.ball, this.camera);

    // Lumières : la torche du gardien, qui porte les ombres ; une lampe derrière chaque encoche ; l'or ; l'éclat d'un frein.
    const point = (color, far, decay = 1.6) => { const l = new THREE.PointLight(color, 0, far, decay); scene.add(l); return l; };
    const torch = new THREE.SpotLight(0xe9f0ff, 0, 5, 0.78, 0.8, 1.1);
    torch.castShadow = !frugal;
    torch.shadow.mapSize.set(2048, 2048);
    Object.assign(torch.shadow, { bias: -0.0005, normalBias: 0.0008, radius: 3 });
    torch.shadow.camera.near = 0.05; torch.shadow.camera.far = 4;
    scene.add(torch, torch.target);
    this.lamps = { torch, way: point(0xffb066, 1.3), top: point(0xffc890, 0.9), gold: point(0xffca78, 4, 1.2), spark: point(0xffe0b0, 0.8) };
    const plane = new THREE.PlaneGeometry(1, 1), halo = (color, power) => { const level = uniform(0), h = Object.assign(new THREE.Mesh(plane, haloMaterial(level, color, power)), { renderOrder: 6, frustumCulled: false }); scene.add(h); return { h, level }; };
    this.way = halo([1, 0.62, 0.27], 2.2);
    const r = noise(77), n = frugal ? 60 : 260, dust = Object.assign(new THREE.InstancedMesh(plane, haloMaterial(uniform(0.13), [1, 0.85, 0.65], 2), n), { frustumCulled: false, renderOrder: 6 });
    for (let i = 0; i < n; i++) dust.setMatrixAt(i, pose((r() * 2 - 1) * HALF * 0.9, FLOOR + r() * (ROOF - FLOOR), -(r() * BOLT), 0, 0, 0, 0.0008 + 0.0018 * r() ** 3));
    scene.add(dust);
  }
  /** Les métaux se renvoient la serrure elle-même, filmée une fois. */
  film() {
    const run = Object.assign(new Lock(), { mode: 'joue', z: GATES[0] - 0.034, clock: 5 }), probe = new THREE.PMREMGenerator(this.renderer);
    this.set(run, 0.016);
    this.lamps.torch.intensity = 1.3;
    this.ball.visible = this.way.h.visible = false;
    this.scene.environment = probe.fromScene(this.scene, 0, 0.01, 9, { size: 256, position: new THREE.Vector3(0.02, 0.07, -(GATES[0] - 0.3)) }).texture;
    this.scene.environmentIntensity = 1.5;
    this.ball.visible = this.way.h.visible = true;
  }
  set(run, dt) {
    const { camera, lamps, ball, close } = this, z = run.z;
    if (this.run !== run) Object.assign(this, { run, cam: z - BACK });
    this.cam += (z - BACK - this.cam) * (1 - Math.exp(-dt * 9));
    const { cam } = this;
    ball.position.set(0, 0, -z);
    ball.rotation.x = -run.turn;
    run.discs.forEach((pair, i) => pair.forEach((d, side) => {
      const { w, b, p, tilt, train } = this.sets[i][side], s = side ? 1 : -1, bite = d.caught || d.grip;
      const shudder = Math.exp(-(run.t - d.bite) * 16) * Math.sin((run.t - d.bite) * 130) * (d.caught ? 0.006 : 0.016);
      w.rotation.z = d.a * TAU + shudder;
      const key = (d.grab ??= 0), goal = bite ? 1 : 0;
      d.grab = key + (goal - key) * (1 - Math.exp(-dt * 45));
      b.rotation.z = -s * 0.075 * (1 - d.grab);
      p.rotation.z = tilt + s * 0.2 * Math.exp(-Math.max(0, run.t - d.beat) * 22) * (d.beat < 0 ? 0 : 1);
      for (const t of train) t.q.rotation.z = d.a * TAU * t.ratio;
    }));
    // La caméra se baisse pour passer elle aussi par les encoches.
    const thread = Math.max(0, ...GATES.map((g) => 1 - ease((Math.abs(cam - g - APART / 2 - THICK / 2) - 0.045) / 0.15)), 1 - ease((cam - 0.0) / 0.16), ease((cam - BOLT + 0.2) / 0.15));
    const open = run.mode === 'gagne' ? ease(run.since / 0.4) : 0, high = 0.006 + (EYE - 0.006) * (1 - thread), jolt = Math.exp(-(run.t - run.passed) * 9);
    const fright = run.mode === 'perdu' ? 1 - ease(run.since / 0.5) : 0;
    camera.position.set(0.004 * Math.sin(run.t * 0.9) * (1 - thread) + 0.004 * fright * Math.sin(run.t * 70), high + 0.0016 * jolt * Math.sin(run.t * 80), -cam);
    camera.lookAt(0, 0.012 + 0.07 * (1 - thread), -(cam + BACK));
    this.bolt.position.y = 0.19 * open;

    const { near } = run, wait = run.mode === 'joue', g = GATES[Math.min(run.gate, 2)], caught = run.mode === 'perdu' ? ease(run.since / 0.12) : 0;
    // La torche balance au pas du gardien ; plus il approche, plus elle porte.
    this.swing += dt * (3.2 + 3 * near);
    const sway = 1 - 0.75 * caught;
    lamps.torch.position.set(-0.05 + 0.05 * Math.sin(this.swing) * sway, 0.085 + 0.02 * Math.cos(this.swing * 2) * sway, -(cam + 0.02)); // devant les paliers déjà franchis : rien ne lui fait écran
    lamps.torch.target.position.set(0.09 * Math.sin(this.swing + 0.4) * sway, 0.06, -(cam + 0.7));
    lamps.torch.intensity = 0.42 + 1.1 * near ** 2 + 2.6 * caught;
    const both = wait && run.pair.every((d) => d.caught) ? 1 : 0, lit = run.mode === 'passe' ? 1 : both;
    lamps.way.position.set(0, 0.012, -(g + APART + 0.15));
    lamps.way.intensity = 0.055 + 0.05 * lit;
    this.way.h.position.set(0, 0.006, -(g + APART + 0.13));
    this.way.h.scale.setScalar(0.16);
    this.way.level.value = (z < g + 0.15 ? 2 + 2.5 * lit : 0);
    lamps.top.position.set(0.05, 0.235, -(g - 0.2));
    lamps.top.intensity = 0.028;
    lamps.gold.position.set(0, 0.2, -(BOLT + 0.95));
    lamps.gold.intensity = 0.4 + 1.5 * open;
    const last = run.pair?.reduce((a, d) => (d.bite > a.bite ? d : a)), since = last ? run.t - last.bite : 9;
    if (last) lamps.spark.position.set((last.side ? 1 : -1) * (SIZES[last.side] - 0.01), AXLE, -(g - 0.05));
    lamps.spark.intensity = last?.caught ? 0.16 * Math.exp(-since * 5) : 0.03 * Math.exp(-since * 9);
  }
  mirror(faces) {
    const { eyeball: c, renderer, ball, scene } = this;
    if (!c) return;
    c.position.copy(ball.position);
    c.updateMatrixWorld();
    if (c.coordinateSystem !== renderer.coordinateSystem) (c.coordinateSystem = renderer.coordinateSystem), c.updateCoordinateSystem();
    const was = renderer.getRenderTarget(), { shadow } = this.lamps.torch;
    ball.visible = shadow.autoUpdate = false;
    for (let i = 0; i < faces; i++) {
      const f = (this.face = ((this.face ?? -1) + 1) % 6);
      c.renderTarget.texture.mipmapsAutoUpdate = f === 5;
      renderer.setRenderTarget(c.renderTarget, f);
      renderer.render(scene, c.children[f]);
    }
    renderer.setRenderTarget(was);
    ball.visible = shadow.autoUpdate = true;
  }
  draw(post, scenePass, run, dt) {
    const { m, renderer, camera, fly, veil, full, scene } = this, aspect = m.camera.aspect;
    const u = run.t / IN, o = run.out / OUT, out = run.leaving;
    const iris = out ? 1 - Math.min(1, o / 0.42) : Math.max(0, Math.min(1, (u - 0.42) / 0.5)), k = out ? 1 - ease((o - 0.4) / 0.6) : ease(u / 0.6);
    if (iris > 0) {
      this.set(run, dt);
      Object.assign(camera, { aspect, fov: Math.max(50, Math.min(84, (2 * Math.atan(0.42 / aspect) * 180) / Math.PI)) });
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      this.mirror(iris < 1 ? 1 : 2);
    }
    if (iris >= 1) {
      Object.assign(scenePass, { scene, camera });
      return post.render();
    }
    // La table, d'un œil qui plonge vers la molette ; la serrure paraît dans l'iris.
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
    if (!this.scene.environment) this.film();
    const culled = [];
    this.scene.traverse((o) => { if (o.isMesh && o.frustumCulled) culled.push(o), (o.frustumCulled = false); });
    for (const q of [{ t: IN * 0.2 }, { t: IN * 0.7, z: 0.2 }, { t: 4, z: GATES[1] - 0.034, gate: 1, mode: 'joue' }, { t: 9, z: BOLT + 0.3, gate: 3, mode: 'gagne', since: 0.6 }, { t: 9, out: OUT * 0.2, z: BOLT + 0.5, gate: 3, mode: 'gagne', since: 1 }]) {
      this.draw(post, scenePass, Object.assign(new Lock(), q), 0.016);
      await drawn();
    }
    for (const o of culled) o.frustumCulled = true;
    this.run = null;
  }
}
