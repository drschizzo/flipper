// La plongée. La table du dessous est vraie : elle est dessinée du même œil, dix fois plus loin, et sa fenêtre en
// montre l'image. La caméra s'en approche jusqu'à son point de vue normal : le raccord tombe juste de lui-même.
import * as THREE from 'three/webgpu';
import { HEART } from '../kit/descent.js';
import { V } from './geo.js';
import { veilMaterial } from './materials.js';
import { gear } from './bonus.js';
import { frugal } from './regime.js';
import { Tunnel } from './guts.js';

export const target = (w, h) => {
  const t = new THREE.RenderTarget(w, h, { type: THREE.HalfFloatType, samples: frugal ? 0 : 4 });
  t.depthTexture = new THREE.DepthTexture(w, h);
  return t;
};
const RAW = new THREE.Vector2(), P = new THREE.Vector3();

/** Le passage d'une table à celle du dessous. `deeper` : le passage suivant, s'il y en a un. */
class Passage {
  constructor(renderer, [top, low], play, full, deeper) {
    Object.assign(this, { renderer, top, low, play, full, deeper, lit: 0 });
    this.small = target(...(frugal ? [256, 256] : [448, 448])); // en jeu : la seule fenêtre
    this.eye = new THREE.PerspectiveCamera(30, 1, 0.05, 40);
    this.over = new THREE.PerspectiveCamera(30, 1, 0.05, 30);
    const veil = (this.veil = veilMaterial());
    veil.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), veil.material);
    Object.assign(veil.mesh, { renderOrder: 999, frustumCulled: false, visible: false });
    top.scene.add(veil.mesh);
    const w = (this.well = top.table.well);
    this.origin = V(w.x, w.y, -w.depth).addScaledVector(V(HEART.x, HEART.y, 0), -w.scale);
    this.rim = Array.from({ length: 24 }, (_, i) => V(w.x + (w.r + 0.004) * Math.cos((i * Math.PI) / 12), w.y + (w.r + 0.004) * Math.sin((i * Math.PI) / 12), w.z));
  }
  /** Un regard, dans le repère de la table du dessous : point visé sur son plateau, distance, direction, champ. */
  gaze(camera, outside) {
    camera.updateMatrixWorld();
    const s = outside ? this.well.scale : 1, from = camera.position.clone();
    if (outside) from.sub(this.origin).divideScalar(s);
    const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion), far = -from.y / dir.y;
    return { at: from.addScaledVector(dir, far), dir, far, fov: camera.fov };
  }
  /** Place les deux caméras pour l'avancement `e` : 0, on joue en haut ; 1, on joue en bas. */
  place(e, aspect) {
    const { eye, over, well } = this, a = this.gaze(this.top.camera, true), b = this.gaze(this.low.camera, false);
    const size = well.scale ** -(1 - e), u = (1 / well.scale - size) / (1 / well.scale - 1);
    const at = a.at.lerp(b.at, u), dir = a.dir.lerp(b.dir, e).normalize(), far = a.far ** (1 - e) * b.far ** e;
    eye.position.copy(at).addScaledVector(dir, -far);
    eye.lookAt(at);
    over.position.copy(eye.position).multiplyScalar(well.scale).add(this.origin);
    over.quaternion.copy(eye.quaternion);
    for (const c of [eye, over]) Object.assign(c, { fov: a.fov + (b.fov - a.fov) * e, aspect });
    eye.near = 0.05 * size;
    over.near = 0.05 * size * well.scale;
    eye.clearViewOffset();
    over.updateProjectionMatrix();
    over.updateMatrixWorld();
  }
  /** Rectangle de la fenêtre à l'écran (0..1, depuis le haut). */
  box() {
    let [x0, y0, x1, y1] = [1, 1, 0, 0];
    for (const p of this.rim) {
      P.copy(p).project(this.over);
      const x = P.x / 2 + 0.5, y = 0.5 - P.y / 2;
      (x0 = Math.min(x0, x)), (x1 = Math.max(x1, x)), (y0 = Math.min(y0, y)), (y1 = Math.max(y1, y));
    }
    return [x0, y0, x1 - x0, y1 - y0];
  }
  /** La table du dessous dans `image`, sans les plafonniers, qui passeraient entre elle et nous. */
  under(image, near) {
    const { renderer, low, eye } = this;
    low.wear();
    low.playfield.material = near ? low.glossy : low.matte;
    for (const o of low.room.children) if (o.userData.ceiling) o.visible = false;
    low.pane.visible = false;
    renderer.setRenderTarget(image);
    renderer.render(low.scene, eye);
    renderer.setRenderTarget(null);
    low.pane.visible = true;
    for (const o of low.room.children) if (o.userData.ceiling) o.visible = true;
  }
  draw(post, scenePass, e, moving, first) {
    const { renderer, top, low, eye, veil, play } = this, { portal } = top.moving;
    low.moving.guest = play.ball;
    top.moving.guest = null;
    // De si loin, la fenêtre de la table du dessous reste noire : elle s'allume à l'arrivée.
    if (this.deeper) Object.assign(this.deeper, { lit: 0 }), this.deeper.dark();
    this.lit = first || !moving ? Math.min(1, this.lit + (first ? 1 : 0.02)) : play.state === 'monte' ? Math.min(1, e / 0.25) : 1;
    const aspect = low.camera.aspect;
    this.place(e, aspect);
    const [x, y, w, h] = this.box(), near = moving;
    renderer.getDrawingBufferSize(RAW);
    const image = near ? this.full : this.small;
    // En jeu, la fenêtre se redessine une image sur deux : elle est petite et lointaine, et le regard bouge à peine.
    const skip = !near && this.drawn && (frugal ? (this.turn = ((this.turn ?? 0) + 1) % 10) !== 0 : (this.odd = !this.odd)); // en mode léger, une sur dix
    this.drawn = !near;
    if (near && (image.width !== RAW.x || image.height !== RAW.y)) image.setSize(RAW.x, RAW.y);
    if (near) portal.box.value.set(0, 0, 1, 1);
    else if (!skip) {
      eye.setViewOffset(RAW.x, RAW.y, x * RAW.x, y * RAW.y, w * RAW.x, h * RAW.y);
      portal.box.value.set(x, y, w, h);
    }
    eye.updateProjectionMatrix();
    if (near) low.reflect(2); // deux tables à la fois : chacune sa part
    if (!skip) this.under(image, near);
    portal.map.value = image.texture;
    veil.gain.value = 1 + 0.9 * (1 - e) ** 2;
    portal.gain.value = veil.gain.value * this.lit; // vue de loin, elle doit briller assez pour attirer l'œil
    // Le bord de la fenêtre sort du cadre : le voile prend le relais, et couvre tout avant l'arrivée.
    const open = Math.max(0, (e - 0.42) / 0.4), veiled = moving && open > 0;
    if (!veiled) top.reflect(near ? 2 : skip ? 3 : 1); // les reflets avancent surtout quand la fenêtre se repose : chaque image coûte pareil
    top.wear();
    top.playfield.material = veiled ? top.matte : top.glossy;
    veil.mesh.visible = veiled;
    top.pane.visible = !veiled;
    veil.map.value = this.full.texture;
    veil.aspect.value = aspect;
    veil.center.value.set(x + w / 2, y + h / 2);
    veil.radius.value = (h / 2) * 0.96 + open ** 2 * 2.6;
    Object.assign(scenePass, { scene: top.scene, camera: this.over });
    post.render();
    veil.mesh.visible = false;
    top.pane.visible = true;
  }
  /** Sa fenêtre noircit, et ne tient plus l'image commune, où l'on va dessiner. */
  dark() { this.drawn = false; this.top.moving.portal.map.value = this.small.texture; this.top.moving.portal.gain.value = 0; }
}

/** Le puits entier : une table par étage, un passage entre deux. */
export class Dive {
  constructor(renderer, machines, play) {
    Object.assign(this, { machines, play, gears: machines.map((m, i) => (i || play.loop ? gear(m.moving) : null)) });
    const full = (this.full = target(8, 8)); // pendant la chute : tout l'écran
    this.passages = [];
    for (let i = machines.length - 2; i >= 0; i--) this.passages[i] = new Passage(renderer, [machines[i], machines[i + 1]], play, full, this.passages[i + 1]);
    // La dernière table contient la première.
    if (play.loop) this.passages.push(new Passage(renderer, [machines.at(-1), machines[0]], play, full, this.passages[0]));
    if (play.loop) this.passages.at(-2).deeper = this.passages.at(-1);
    this.tunnel = new Tunnel(renderer, full); // un seul puits pour toutes les chutes
  }
  /** Le passage que l'on voit, et l'avancement dans celui-ci. La profondeur compte les tours. */
  where(d = this.play.eased()) {
    const n = this.passages.length, i = this.play.state === 'plonge' ? this.play.depth : Math.floor(d), k = this.play.loop ? i % n : Math.min(n - 1, i);
    return [k, this.play.loop ? d - i : d - k];
  }
  draw(post, scenePass, depth) {
    const { play, machines } = this, [i, e] = this.where(depth), moving = play.state !== 'jeu' || (e > 0 && e < 1);
    machines.forEach((m, k) => this.gears[k]?.(m.game, m.moving.dt ?? 0));
    if (play.run) return this.tunnel.draw(post, scenePass, this.passages[i], play.run, play.ball, machines[play.under].moving.dt ?? 0.016);
    if (moving || play.level <= i) return this.passages[i].draw(post, scenePass, e, moving, play.depth === 0);
    // Tout en bas, sans la boucle : une table comme une autre.
    const m = machines.at(-1);
    m.moving.guest = null;
    m.playfield.material = m.glossy;
    m.reflect();
    m.wear();
    Object.assign(scenePass, { scene: m.scene, camera: m.camera });
    post.render();
  }
  /** Derrière le rideau : chaque façon de dessiner sert une fois, pour que la première chute ne se fige pas. */
  async rehearse(post, scenePass, drawn) {
    for (const [i, p] of this.passages.entries()) for (const e of frugal ? [0, 0.6] : [0, 0.3, 0.6, 0.9, 0.999]) { p.draw(post, scenePass, e, e > 0, i === 0); await drawn(); }
    await this.tunnel?.rehearse(post, scenePass, this.passages[0], drawn);
    this.passages.forEach((p) => (p.lit = 0));
  }
}
