// Ce que la table ressent : chaque choc de la bille part en onde dans les pièces fixes (plaques, rampes, élastiques),
// fait balancer le décor, et lance quelques étincelles. Rien ici ne touche à la physique : la bille et les batteurs
// restent exacts. Sous 35 Hz : au-delà, 120 images par seconde hacheraient le mouvement.
import * as THREE from 'three/webgpu';
import { Fn, Loop, cos, dot, exp, instancedBufferAttribute, length, positionGeometry, sin, smoothstep, uniform, uniformArray, uv, vec3 } from 'three/tsl';
import { AXIS } from '../kit/cabinet.js';
import { V } from './geo.js';

const N = 6, LIFE = 0.7; // chocs suivis à la fois, et leur durée (s)
const blank = () => Array.from({ length: N }, () => new THREE.Vector4(0, 0, 0, 9));
/** Chocs de la table en cours de dessin : (x, y, z, âge) puis (poussée d'élastique xyz, force des plaques). */
const at = uniformArray(blank()), push = uniformArray(blank().map((v) => v.set(0, 0, 0, 0)));
const count = uniform(0, 'int'), sway = uniform(0);

/** Déplacement d'un sommet, et de combien sa normale penche : les reflets tremblent plus que la pièce elle-même. */
const KINDS = {
  plaque: { a: 0.0026, f: 22, t: 0.14, s: 0.06 },
  rampe: { a: 0.0013, f: 18, t: 0.2, s: 0.08 },
};
export function tremor(kind) {
  const p = positionGeometry;
  const back = smoothstep(1.27, 1.3, p.z.negate()); // derrière l'arche : le décor, qui balance d'un bloc
  const move = Fn(() => {
    const sum = vec3(0).toVar();
    Loop(count, ({ i }) => {
      const q = at.element(i), k = push.element(i), d = p.sub(q.xyz), l2 = dot(d, d);
      if (kind === 'elastique') sum.addAssign(k.xyz.mul(exp(l2.div(-(0.026 ** 2)))).mul(exp(q.w.div(-0.07))).mul(cos(q.w.mul(2 * Math.PI * 24))));
      else { const { a, f, t, s } = KINDS[kind]; sum.addAssign(vec3(0, k.w.mul(a).mul(exp(q.w.div(-t))).mul(sin(q.w.mul(2 * Math.PI * f))).mul(exp(l2.div(-(s * s)))), 0)); }
    });
    if (kind === 'elastique') return sum;
    return sum.mul(smoothstep(0.012, 0.036, p.y)).mul(back.oneMinus()).add(vec3(sway.mul(p.y.max(0)).mul(back), 0, 0));
  });
  const tilt = kind === 'elastique' ? null : Fn(() => {
    const sum = vec3(0).toVar(), { a, f, t, s } = KINDS[kind];
    Loop(count, ({ i }) => {
      const q = at.element(i), k = push.element(i), d = p.sub(q.xyz).toVar();
      sum.addAssign(vec3(d.x, 0, d.z).mul(k.w.mul(a * 5 / (s * s)).mul(exp(q.w.div(-t))).mul(sin(q.w.mul(2 * Math.PI * f))).mul(exp(dot(d, d).div(-(s * s))))));
    });
    return sum.mul(back.oneMinus());
  });
  return { move: move(), tilt: tilt?.() };
}

/** Ressort amorti : `kick` lui donne de la vitesse, `x` revient à zéro en oscillant. */
export class Spring {
  constructor(f, damp) { Object.assign(this, { w: 2 * Math.PI * f, damp, x: 0, v: 0 }); }
  /** `x` : jusqu'où ce coup l'enverrait. */
  kick(x) { this.v += x * this.w; }
  step(dt) {
    if (Math.abs(this.x) + Math.abs(this.v / this.w) < 1e-6) return (this.x = this.v = 0);
    const n = Math.max(1, Math.ceil(dt / 0.002)), h = dt / n;
    for (let i = 0; i < n; i++) { this.v -= (this.w * this.w * this.x + 2 * this.damp * this.w * this.v) * h; this.x += this.v * h; }
    return this.x;
  }
}

const SPARKS = 48;
/** Une table et ce qu'elle encaisse. */
export class Shake {
  constructor(stage) {
    this.stage = stage;
    this.blows = Array.from({ length: N }, () => ({ at: new THREE.Vector4(0, 0, 0, 9), push: new THREE.Vector4(), from: -9, shape: null }));
    this.decor = new Spring(7, 0.09);
    this.hung = []; // pièces suspendues : { g, spring, axis, amp, x, y, home }
    this.springs = new Map();
    // Étincelles : des carrés qui font face, éteints par une taille nulle.
    const geo = new THREE.PlaneGeometry(1, 1), m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    this.heat = new THREE.InstancedBufferAttribute(new Float32Array(SPARKS * 3), 3);
    m.colorNode = instancedBufferAttribute(this.heat).mul(exp(length(uv().sub(0.5)).mul(2).pow(2).mul(-5)));
    this.mesh = new THREE.InstancedMesh(geo, m, SPARKS);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 8;
    this.sparks = Array.from({ length: SPARKS }, () => ({ life: 0, p: new THREE.Vector3(), v: new THREE.Vector3(), c: [1, 1, 1] }));
    this.dirty = true;
    stage.scene.add(this.mesh);
  }
  spring(key, f, damp) { let s = this.springs.get(key); if (!s) this.springs.set(key, (s = new Spring(f, damp))); return s; }
  /** Pièce suspendue ou plantée au bout d'une tige : elle se balance quand un choc passe près d'elle. */
  loose(g, { f = 4, damp = 0.06, amp = 0.1, axis = 'z' } = {}) { this.hung.push({ g, spring: new Spring(f, damp), amp, axis, home: g.rotation[axis] }); return g; }

  blow(e, force, rubber = null) {
    const F = Math.min(1, force), now = this.stage.world.time;
    let b = this.blows.find((q) => e.shape && q.shape === e.shape && now - q.from < 0.06);
    b ??= this.blows.reduce((a, q) => (q.push.w * Math.exp((q.from - now) / 0.15) + q.push.length() * (now - q.from > LIFE ? 0 : 0.01) < a.push.w * Math.exp((a.from - now) / 0.15) ? q : a));
    const p = V(e.x, e.y, e.z ?? 0.02);
    b.at.set(p.x, p.y, p.z, 0);
    b.push.set(...(rubber ?? [0, 0, 0]), F);
    Object.assign(b, { from: now, shape: e.shape ?? null });
    // Le décor et ce qui pend le sentent aussi, de moins en moins loin.
    this.decor.kick(0.012 * F * (Math.sin(now * 977) > 0 ? 1 : -1));
    for (const h of this.hung) { const d = Math.hypot(h.g.position.x - p.x, h.g.position.z - p.z); if (d < 0.35) h.spring.kick(h.amp * F * Math.exp(-d / 0.09) * (h.g.position.x > p.x ? -1 : 1)); }
  }
  burst(x, y, z, n, speed, color) {
    if (y < 0.2) return; // près des batteurs, seule la bille doit attirer l'œil
    for (let i = 0; i < n; i++) {
      const s = this.sparks.reduce((a, q) => (q.life < a.life ? q : a)), a = Math.random() * 2 * Math.PI, q = speed * (0.5 + Math.random());
      s.life = 0.12 + 0.12 * Math.random();
      s.p.copy(V(x, y, z)); s.v.set(q * Math.cos(a), 0.25 + 0.5 * Math.random(), q * Math.sin(a)); s.c = color;
    }
  }
  /** Un événement de la physique, une seule fois. */
  feel(e) {
    const n = e.nx !== undefined ? V(e.nx + AXIS, e.ny, e.nz) : null, k = e.strength ?? 0;
    switch (e.type) {
      case 'hit': {
        if (e.other) return k > 1 && this.burst(e.x, e.y, 0.02, 4, 0.4, [6, 5, 4]);
        if (k < 0.25 || !e.shape || e.material === 'playfield' || e.material === 'flipper') return;
        const soft = e.material === 'rubber', F = Math.min(1, k / 2.5);
        this.blow(e, F, soft && n ? n.multiplyScalar(-0.0035 * F).toArray() : null);
        if (k > 1.6 && (e.material === 'metal' || e.material === 'steel' || e.material === 'wire')) this.burst(e.x, e.y, e.z, 5, 0.5, [7, 4.5, 2]);
        return;
      }
      case 'bumper': {
        this.blow(e, 1);
        this.spring(e.shape, 14, 0.13).kick(1);
        return this.burst(e.x, e.y, 0.034, 5, 0.6, [8, 4, 1.6]);
      }
      case 'sling': {
        const { a, u } = e.shape, l = Math.hypot(u[0], u[1]), side = a[0] < AXIS ? 1 : -1, d = [(-u[1] / l), u[0] / l], s = Math.sign(d[0] * side) || 1;
        this.blow({ ...e, z: 0.0135 }, 0.9, V(AXIS + d[0] * s * 0.0055, d[1] * s * 0.0055, 0).toArray());
        return;
      }
      case 'target': this.spring(e.shape, 16, 0.1).kick(0.34 * Math.min(1, 0.4 + k / 2.5)); return this.blow(e, 0.6);
      case 'drop': case 'duck': this.spring(e.shape, 9, 0.2).kick(0.2); return this.blow(e, 0.6);
      case 'kick': case 'hole': return this.blow(e, 0.7);
      case 'spin': return this.blow(e, 0.15);
      default:
    }
  }
  /** Place les valeurs de cette table dans les matières partagées. */
  wear() {
    at.array = this.blows.map((b) => b.at);
    push.array = this.blows.map((b) => b.push);
    count.value = this.live ?? 0;
    sway.value = this.decor.x;
  }
  update(dt) {
    const now = this.stage.world.time;
    this.live = 0;
    // Les chocs vivants d'abord : la carte graphique ne parcourt qu'eux.
    this.blows.sort((a, b) => b.from - a.from);
    for (const b of this.blows) { b.at.w = Math.max(0, now - b.from); if (b.at.w < LIFE) this.live++; }
    this.decor.step(dt);
    for (const s of this.springs.values()) s.step(dt);
    for (const h of this.hung) h.g.rotation[h.axis] = h.home + h.spring.step(dt);
    this.fly(dt);
    this.wear();
  }
  fly(dt) {
    const any = this.sparks.some((s) => s.life > 0);
    if (!any && !this.dirty) return;
    this.dirty = any;
    this.sparks.forEach((s, i) => {
      s.life -= dt;
      const on = s.life > 0;
      if (on) { s.v.y -= 5 * dt; s.p.addScaledVector(s.v, dt); if (s.p.y < 0.001) (s.p.y = 0.001), (s.v.y *= -0.4); }
      const g = on ? Math.min(1, s.life / 0.12) : 0;
      M.makeRotationX(-0.95).scale(S.setScalar(on ? 0.0042 : 0)).setPosition(s.p);
      this.mesh.setMatrixAt(i, M);
      this.heat.setXYZ(i, s.c[0] * g, s.c[1] * g, s.c[2] * g);
    });
    this.mesh.instanceMatrix.needsUpdate = this.heat.needsUpdate = true;
  }
}
const M = new THREE.Matrix4(), S = new THREE.Vector3();
