// Le Léviathan : tentacules, tête et mâchoire du kraken, coffre, sous-marin, phare et grue.
import * as THREE from 'three/webgpu';
import { uniform } from 'three/tsl';
import { AXIS } from '../../kit/cabinet.js';
import { beamMaterial, eyeMaterial, lampMaterial, portMaterial } from '../../view/materials.js';
import { V, arc, box, plate, tube, turned } from '../../view/geo.js';
import { CHEST_DOOR, CRANE, DEEP, HATCH_R, MAW, PORT, RAMPS, TENTACLES } from './plan.js';
import { LIGHTHOUSE, SUB, krakenHead } from './look.js';

/** Harpon en relief sur les cibles tombantes. */
export function dropFace(stage, g, s, w) {
  const { ivory, dark, mire } = stage;
  stage.add(new THREE.BoxGeometry(w, 0.028, 0.003).translate(0, 0.014, 0), ivory, g);
  stage.add(new THREE.BoxGeometry(0.0016, 0.018, 0.0008).translate(0, 0.0115, 0.0018), dark, g);
  stage.add(new THREE.ConeGeometry(0.0042, 0.0085, 4).scale(1, 1, 0.25).translate(0, 0.0215, 0.0018), mire, g);
  return true;
}
export const live = (stage) => {
  const o = new Beasts(stage);
  return (game, dt) => o.update(game, dt);
};

class Beasts {
  constructor(stage) {
    this.stage = stage;
    this.scene = stage.scene;
    this.world = stage.world;
    const t = stage.table, { steel, brass, dark, ivory } = stage;
    const mat = stage.mat.bind(stage), add = stage.add.bind(stage), group = stage.group.bind(stage);
    const copper = mat([0.86, 0.3, 0.13], { metal: true, rough: 0.2 });
    const deepRed = mat([0.62, 0.05, 0.03], { rough: 0.4, deep: true });
    const deepBrass = mat([0.9, 0.55, 0.17], { metal: true, rough: 0.2, deep: true });
    const glass = add(new THREE.CircleGeometry(PORT.r, 96).rotateX(-Math.PI / 2).translate(PORT.x - AXIS, 0, -PORT.y), portMaterial());
    glass.renderOrder = 2;

    // Tentacules : anneaux de cuivre emboîtés, ventouses de laiton, pointe enroulée. Une trappe à deux volets chacun.
    const N = (this.links = 15);
    const link = turned([[0.86, -0.62], [0.98, -0.5], [1, -0.2], [1, 0.25], [0.93, 0.5], [0.8, 0.6]], null, 32);
    const joint = turned([[0.78, -0.75], [0.78, 0.75]], null, 20);
    const sucker = new THREE.TorusGeometry(0.42, 0.15, 8, 18).translate(0, 0, 1.02);
    const lid = mat([0.8, 0.45, 0.16], { metal: true, rough: 0.3 });
    this.tentacles = TENTACLES.map((T, i) => {
      const g = group(V(T.x, T.y, 0));
      g.rotation.y = (i - 1) * 0.55;
      const rings = [[link, copper], [joint, dark], [sucker, brass]].map(([geo, m]) => {
        const q = new THREE.InstancedMesh(geo, m, N);
        q.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        q.frustumCulled = false;
        g.add(q);
        return q;
      });
      const lids = [1, -1].map((s) => {
        const pivot = group(V(T.x + s * (HATCH_R - 0.0006), T.y, -0.0002));
        const a = arc([AXIS, 0], HATCH_R - 0.0006, s > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 ? Math.PI / 2 : (3 * Math.PI) / 2, 0.002);
        add(plate(a, -0.0014, 0.0014, { bevel: 0.0002 }), lid, pivot).position.x = -s * (HATCH_R - 0.0006);
        return pivot;
      });
      return { g, rings, lids, T, i };
    });

    // Tête : elle respire, se dresse sous les coups, et ses yeux suivent la bille.
    this.anger = uniform(0);
    this.head = group(V(AXIS, 0.877, 0.012));
    add(krakenHead(), copper, this.head);
    this.eyes = [1, -1].map((s) => {
      const at = new THREE.Vector3(s * 0.027, 0.064, 0.0295);
      add(new THREE.TorusGeometry(0.0125, 0.0028, 10, 30).rotateY(s * 0.42).translate(at.x, at.y, at.z), brass, this.head);
      const eye = add(new THREE.SphereGeometry(0.0112, 26, 18), eyeMaterial(this.anger), this.head);
      eye.position.copy(at);
      return eye;
    });
    // Mâchoire : volet denté qui ferme la gorge tant que les tentacules la gardent.
    this.jaw = group(V(MAW.x, 0.799, 0.0325));
    const jaw = [...arc([AXIS, 0], 0.039, Math.PI, 2 * Math.PI, 0.004)];
    add(plate(jaw, -0.0012, 0.0024, { bevel: 0.0005 }), copper, this.jaw);
    for (let i = 1; i < 10; i++) {
      const a = Math.PI * (1 + i / 10);
      add(new THREE.ConeGeometry(0.0026, 0.009, 10).rotateX(Math.PI / 2).translate(0.037 * Math.cos(a), 0, -0.037 * Math.sin(a) + 0.003), ivory, this.jaw);
    }

    // Perles : cibles tombantes du fond.
    const pearl = mat([0.95, 0.9, 0.86], { rough: 0.08, deep: true });
    this.pearls = t.pearls.map((s) => {
      const g = group(V((s.a[0] + s.b[0]) / 2, s.a[1], s.base));
      add(new THREE.BoxGeometry(s.b[0] - s.a[0] + 0.002, 0.028, 0.003).translate(0, 0.014, 0), deepRed, g);
      add(new THREE.SphereGeometry(0.0068, 24, 16).scale(1, 1, 0.6).translate(0, 0.0155, 0.002), pearl, g);
      add(new THREE.TorusGeometry(0.0078, 0.001, 8, 26).translate(0, 0.0155, 0.0018), deepBrass, g);
      return { s, g };
    });

    // Coffre et sa porte.
    const [a, b] = CHEST_DOOR;
    this.door = group(V(AXIS, a[1], DEEP.z));
    add(new THREE.BoxGeometry(b[0] - a[0] - 0.003, 0.028, 0.0026).translate(0, 0.014, 0), deepBrass, this.door);
    for (let i = -2; i <= 2; i++) add(new THREE.BoxGeometry(0.0022, 0.026, 0.0036).translate(i * 0.0095, 0.014, 0), mat([0.35, 0.17, 0.07], { rough: 0.4, deep: true }), this.door);
    this.lid = group(V(AXIS, 0.584, DEEP.z + 0.045));
    add(new THREE.CylinderGeometry(0.011, 0.011, 0.052, 24, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2).rotateX(Math.PI / 2).translate(0, 0, 0.011), mat([0.35, 0.17, 0.07], { rough: 0.4, deep: true }), this.lid);
    this.gold = uniform(0);
    this.coins = add(new THREE.SphereGeometry(0.022, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.35, 0.45).translate(0, 0, 0), lampMaterial([1, 0.62, 0.16], this.gold));
    this.coins.position.copy(V(AXIS, 0.573, DEEP.z + 0.045));

    // Aiguillage de la rampe Abîme et verrou du quai.
    const end = RAMPS.abime.at(-1);
    this.switch = group(V(end[0], end[1], end[2]));
    add(new THREE.BoxGeometry(0.03, 0.012, 0.0012).translate(-0.012, 0.012, 0), brass, this.switch);
    add(new THREE.CylinderGeometry(0.0022, 0.0022, 0.03, 12).translate(0.002, 0.004, 0), steel, this.switch);
    // Sous-marin : hélice et hublots, un par bille amarrée.
    this.propeller = group(V(SUB.x + 0.095, SUB.y, SUB.z));
    for (let i = 0; i < 4; i++) add(new THREE.SphereGeometry(0.0095, 14, 8).scale(0.12, 1, 0.42).translate(0, 0.0095, 0).rotateY(0.5).rotateX((i * Math.PI) / 2), brass, this.propeller);
    add(new THREE.SphereGeometry(0.0042, 14, 10), brass, this.propeller);
    this.portholes = [-0.04, 0, 0.04].map((u) => {
      const level = uniform(0);
      const r = 0.03 * (1 - Math.abs(u / 0.092) ** 2.6) ** 0.62;
      const m = add(new THREE.SphereGeometry(0.009, 22, 12).scale(1, 1, 0.3), lampMaterial([1, 0.7, 0.32], level));
      m.position.copy(V(SUB.x + u, SUB.y - r + 0.001, SUB.z + 0.002));
      return level;
    });

    // Phare : lanterne et double faisceau.
    this.beamLevel = uniform(1);
    this.beam = group(V(LIGHTHOUSE.x, LIGHTHOUSE.y, LIGHTHOUSE.lamp));
    add(new THREE.CylinderGeometry(0.0085, 0.0085, 0.022, 24), lampMaterial([1, 0.75, 0.4], this.beamLevel), this.beam);
    for (const s of [1, -1]) {
      const cone = add(new THREE.CylinderGeometry(0.008, 0.075, 0.5, 40, 1, true).translate(0, -0.25, 0).rotateZ((s * Math.PI) / 2), beamMaterial(this.beamLevel), this.beam);
      cone.renderOrder = 8;
    }

    // Grue : flèche en treillis, chariot, câble et mâchoire à trois doigts.
    const iron = mat('#a33422', { rough: 0.35 });
    this.jib = group(V(CRANE.x, CRANE.y, CRANE.z));
    const L = 0.255;
    for (const [y, z] of [[0.0055, 0], [-0.0055, 0], [0, 0.011]]) add(tube([[AXIS - 0.05, y, z], [AXIS + L, y, z]], 0.0013, { sides: 8 }), iron, this.jib);
    for (let i = 0; i < 15; i++) {
      const x = AXIS - 0.045 + i * 0.02;
      for (const [a, b] of [[[x, 0.0055, 0], [x + 0.01, 0, 0.011]], [[x + 0.01, 0, 0.011], [x + 0.02, 0.0055, 0]], [[x, -0.0055, 0], [x + 0.01, 0, 0.011]], [[x, 0.0055, 0], [x, -0.0055, 0]]]) add(tube([a, b], 0.0007, { sides: 5 }), iron, this.jib);
    }
    add(box(AXIS - 0.062, -0.01, -0.012, AXIS - 0.034, 0.01, 0.006), dark, this.jib);
    this.trolley = group(new THREE.Vector3(), this.jib);
    add(box(AXIS - 0.008, -0.008, -0.004, AXIS + 0.008, 0.008, 0.002), brass, this.trolley);
    this.cable = add(new THREE.CylinderGeometry(0.0006, 0.0006, 1, 6).translate(0, -0.5, 0), dark, this.trolley);
    this.claw = group(new THREE.Vector3(), this.trolley);
    add(turned([[0.0005, 0.03], [0.004, 0.028], [0.005, 0.02], [0.007, 0.0165], [0.003, 0.0155]], null, 20), steel, this.claw);
    this.fingers = [0, 1, 2].map((i) => {
      const hinge = group(new THREE.Vector3(), this.claw);
      hinge.rotation.y = (i * Math.PI * 2) / 3;
      const pivot = group(new THREE.Vector3(0.005, 0.0175, 0), hinge);
      add(tube([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.0085, -0.006, 0), new THREE.Vector3(0.0106, -0.0175, 0), new THREE.Vector3(0.0072, -0.0265, 0)], 0.0011, { step: 0.002, sides: 7 }), steel, pivot);
      return pivot;
    });
    this.m = new THREE.Matrix4();
    this.q = new THREE.Quaternion();
    this.look = new THREE.Vector3(0, -0.1, 0.5);
    this.show = { switch: 0, jaw: 0, rise: 0, grip: 0 };
    this.time = 0;
  }

  update(game, dt) {
    const t = this.stage.table;
    this.time += dt;
    const ease = (k, goal, speed) => (this.show[k] += (goal - this.show[k]) * (1 - Math.exp(-dt * speed)));
    for (const q of this.tentacles) this.poseTentacle(q, t.tentacles[q.i]);
    this.poseHead(game, t, dt, ease);
    for (const p of this.pearls) p.g.position.y = p.s.base - 0.0285 * p.s.drop;
    this.door.position.y = DEEP.z - 0.029 * t.door.open;
    this.lid.rotation.x = 1.25 * t.door.open;
    this.gold.value = 0.1 + t.door.open * (0.7 + 0.3 * Math.sin(this.time * 9));
    this.switch.rotation.y = -0.16 + 0.42 * ease('switch', t.ramps.abime.route, 22);
    this.propeller.rotation.x -= dt * (game.multi?.kind === 'plongee' ? 26 : 1.4);
    this.portholes.forEach((l, i) => (l.value += ((i < game.locks ? 1 : i === game.locks && game.lockLit ? 0.5 + 0.5 * Math.sin(this.time * 8) : 0.03) - l.value) * (1 - Math.exp(-dt * 10))));
    this.beam.rotation.y += dt * (game.mode?.scene === 'phare' ? 3.4 : 0.9);
    this.beamLevel.value = game.tilted ? 0 : 1;
    const c = t.crane;
    this.jib.rotation.y = c.angle;
    this.trolley.position.x = c.reach;
    const drop = c.z - c.hook;
    this.cable.scale.y = Math.max(0.001, drop - 0.028);
    this.claw.position.y = -drop;
    const grip = ease('grip', c.balls.length && c.clock > -0.12 ? 1 : 0, 12);
    for (const f of this.fingers) f.rotation.z = 0.5 * (1 - grip);
  }

  poseHead(game, t, dt, ease) {
    const now = this.time;
    const angry = game.now < (game.anger ?? 0) ? 1 : 0;
    const fight = game.multi?.kind === 'kraken' || game.mode?.final;
    this.anger.value += ((angry || fight ? 1 : 0) - this.anger.value) * (1 - Math.exp(-dt * 7));
    ease('rise', fight ? 1 : angry * 0.8, 6);
    const sway = t.tentacles.reduce((a, s) => a + s.sway[0], 0);
    this.head.position.y = 0.012 + 0.012 * this.show.rise + 0.0015 * Math.sin(now * 1.3);
    this.head.rotation.set(-0.05 + 0.1 * this.show.rise + 0.02 * Math.sin(now * 1.3), 0.05 * Math.sin(now * 0.6), sway * 0.6 + 0.02 * Math.sin(now * 0.83) + angry * 0.05 * Math.sin(now * 38));
    const b = game.playing.filter((o) => !o.held).sort((p, q) => p.y - q.y)[0];
    const goal = b ? V(b.x, Math.min(b.y, 0.74), b.z) /* jamais derrière sa tête */ : V(AXIS + 0.12 * Math.sin(now * 0.5), 0.3, 0.05);
    this.look.lerp(goal, 1 - Math.exp(-dt * 9));
    this.head.updateMatrixWorld();
    for (const eye of this.eyes) eye.lookAt(this.scene.localToWorld(this.look.clone()));
    ease('jaw', game.mouth || t.hole.gueule.balls.length ? 1 : 0, 9);
    this.jaw.rotation.x = 1.35 * (1 - this.show.jaw) - 0.35 * this.show.jaw;
  }

  poseTentacle(o, s) {
    const N = this.links;
    const R = o.T.r;
    const time = this.world.time + o.i * 1.7;
    const p = new THREE.Vector3(0, -(1 - s.rise) * 0.1 - 0.012, 0);
    const up = new THREE.Vector3(0, 1, 0);
    const dir = new THREE.Vector3(0, 1, 0);
    const turn = new THREE.Quaternion();
    const scale = new THREE.Vector3();
    const axis = new THREE.Vector3(1, 0, 0);
    const size = o.T.height / 0.062;
    for (let k = 0; k < N; k++) {
      const u = k / (N - 1);
      const r = R * (k < 6 ? 1 - 0.018 * k : 0.91 * (1 - (k - 5) / (N - 4)) ** 0.75 + 0.02);
      const h = r * 1.02 * size;
      // Le tronc reste droit (c'est lui que la bille frappe) ; la pointe s'enroule et respire.
      const curl = k < 5 ? 0 : (0.2 + 0.05 * (k - 5)) * (0.85 + 0.15 * Math.sin(time * 1.7 + k * 0.4));
      turn.setFromAxisAngle(axis, curl);
      dir.applyQuaternion(turn).normalize();
      const d = dir.clone().add(new THREE.Vector3(s.sway[0], 0, -s.sway[1]).multiplyScalar(u * 2.2)).normalize();
      this.q.setFromUnitVectors(up, d);
      p.addScaledVector(d, h * 0.62);
      this.m.compose(p, this.q, scale.set(r, r * size, r));
      for (const i of o.rings) i.setMatrixAt(k, this.m);
      p.addScaledVector(d, h * 0.62);
    }
    for (const i of o.rings) i.instanceMatrix.needsUpdate = true;
    o.g.visible = s.rise > 0.005;
    const open = Math.min(1, s.rise * 5) * 1.5;
    o.lids[0].rotation.z = open;
    o.lids[1].rotation.z = -open;
  }

}
void turned;
