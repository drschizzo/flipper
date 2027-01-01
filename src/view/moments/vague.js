// Dans le rouleau : la bille balance d'une paroi d'eau à l'autre et passe entre les griffes d'écume. Au bout, le mont Fuji.
import * as THREE from 'three/webgpu';
import { clamp as sat, mix as blend, normalWorld, normalize, positionWorld, sin, smoothstep, transformNormalToView, uniform, uv, vec2, vec3 } from 'three/tsl';
import { noise } from '../guts-matter.js';
import { frugal } from '../regime.js';
import { RADIUS, Stage, clamp, ease } from './stage.js';
import { water } from './stuff.js';

const V = 0.72, R = 0.2, FAR = 3.4, PI = Math.PI;
/** La section : une paroi qui monte à gauche, se recourbe et retombe ; à droite, le dos de la vague suivante. */
const shape = (a) => { const k = a < 0 ? 1 + 0.1 * (-a / 2.7) ** 2 : 1 + 0.5 * Math.max(0, (a - 1.25) / 1.2) ** 2; return [R * k * Math.sin(a), R - R * k * Math.cos(a)]; };
const A0 = -3.35, A1 = 2.35;

export default function () {
  const s = new Stage({ sky: 0.5, far: 9, env: 0.5, back: 0xd9c8a0, fov: 58, wide: 0.5 }), t = uniform(0), drift = uniform(0), { r } = s;
  // L'eau : bleu de Prusse, filets clairs dans le sens du courant, lumière à travers la crête.
  const n = frugal ? 60 : 120, m = frugal ? 50 : 150, pos = [], uvs = [], idx = [];
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const a = A0 + ((A1 - A0) * i) / n, z = 0.9 - (FAR + 0.9) * (j / m), [x, y] = shape(a), lip = Math.max(0, (-a - 2.5) / 0.85); pos.push(x + 0.012 * Math.sin(z * 9 + a * 3) * (1 - lip), y + lip * 0.012 * Math.sin(z * 9), z); uvs.push(a, z); }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const p = j * (n + 1) + i; idx.push(p, p + 1, p + n + 1, p + 1, p + n + 2, p + n + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
  const sea = new (frugal ? THREE.MeshStandardNodeMaterial : THREE.MeshPhysicalNodeMaterial)({ roughness: 0.12, metalness: 0, side: THREE.DoubleSide });
  const a = uv().x, z = uv().y.sub(drift), w = water(vec2(a.mul(0.32).add(t.mul(0.09)), z.mul(0.8)), t, 3.4, 0.5), sway = sin(z.mul(4.2)).mul(1.3).add(sin(z.mul(1.7).add(a.mul(2))).mul(2)).add(w.lean.x.mul(5)), lines = smoothstep(0.72, 1, sin(a.mul(27).add(sway).add(t.mul(0.8))).mul(0.5).add(0.5)).mul(0.55).add(smoothstep(0.6, 1, sin(a.mul(83).add(sway.mul(2.3)).add(t.mul(1.1))).mul(0.5).add(0.5)).mul(0.3)), high = smoothstep(-1.2, -3, a), lip = smoothstep(-2.75, -3.2, a), low = smoothstep(1.7, 2.3, a);
  const foam = sat(w.foam.mul(high.mul(0.55).add(0.05)).add(lip.mul(w.foam.mul(0.9).add(0.42))).add(low.mul(w.foam.mul(0.3))), 0, 1);
  sea.colorNode = blend(blend(vec3(0.008, 0.04, 0.105), vec3(0.2, 0.38, 0.44), lines.mul(0.5).add(high.mul(0.12))), vec3(0.86, 0.89, 0.85), foam);
  sea.roughnessNode = foam.mul(0.55).add(0.2);
  sea.normalNode = transformNormalToView(normalize(normalWorld.add(vec3(w.lean.x.mul(0.8), w.lean.y.mul(0.7), w.lean.x.add(w.lean.y).mul(0.75)))));
  sea.emissiveNode = vec3(0.04, 0.3, 0.34).mul(high.mul(0.55).add(0.04)).mul(foam.oneMinus()); // le jour traverse la crête
    const tube = s.mesh(g, sea, s.scene, { receiveShadow: true, frustumCulled: false });
  // Les griffes d'écume : des doigts recourbés, comme sur l'estampe ; un passage reste ouvert.
  const blob = new THREE.IcosahedronGeometry(1, 1), snow = new THREE.MeshStandardNodeMaterial({ color: 0xe9efe6, roughness: 0.78 }), shade = snow;
  const gates = Array.from({ length: 9 }, () => { const q = new THREE.Group(); s.scene.add(q); return q; });
  const claw = (() => { // un doigt : tube effilé qui se recourbe, et sa pointe
    const pts = Array.from({ length: 9 }, (_, i) => { const k = i / 8; return new THREE.Vector3(0.026 * Math.sin(k * 2.2) * k, 0.1 * k - 0.028 * k ** 3, 0.014 * Math.sin(k * 3)); }), c = new THREE.CatmullRomCurve3(pts), q = new THREE.TubeGeometry(c, 12, 1, 7), p = q.attributes.position;
    for (let i = 0; i <= 18; i++) { const at = c.getPointAt(i / 18), rad = 0.0125 * (1 - 0.72 * (i / 18)) * (1 + 0.16 * Math.sin(i * 2.1)); for (let j = 0; j <= 9; j++) { const k = i * 10 + j; p.setXYZ(k, at.x + (p.getX(k) - at.x) * rad, at.y + (p.getY(k) - at.y) * rad, at.z + (p.getZ(k) - at.z) * rad); } }
    q.computeVertexNormals(); return q;
  })();
  const FING = 46, dummy = new THREE.Object3D();
  for (const q of gates) { q.fingers = new THREE.InstancedMesh(claw, snow, FING * 2); q.beads = new THREE.InstancedMesh(blob, snow, FING * 9); q.roots = new THREE.InstancedMesh(blob, shade, FING); for (const o of [q.fingers, q.beads, q.roots]) Object.assign(o, { castShadow: !frugal, receiveShadow: true, frustumCulled: false }), q.add(o); }
  const build = (q, gap, seed) => {
    const d = noise(seed + 5); let f = 0, b = 0, c = 0;
    for (let i = 0; i < FING; i++) {
      const an = -2.45 + (i / (FING - 1)) * 4.4 + 0.08 * (d() - 0.5), open = Math.abs(an - gap) < 0.5, [x, y] = shape(an), nx = -Math.sin(an), ny = Math.cos(an), big = open ? 0 : 0.3 + 0.75 * d() ** 1.4;
      for (const e of [0, 1]) { dummy.position.set(x + 0.016 * e * Math.cos(an), y + 0.016 * e * Math.sin(an), -0.018 * e + 0.05 * (d() - 0.5)); dummy.rotation.set(0.25 * (d() - 0.5), 0, Math.atan2(ny, nx) - PI / 2 + 0.4 * (d() - 0.5)); dummy.scale.setScalar(big * (e ? 0.62 : 1)).multiply(new THREE.Vector3(d() < 0.5 ? -1 : 1, 1, 1)); dummy.updateMatrix(); q.fingers.setMatrixAt(f++, dummy.matrix); }
      dummy.rotation.set(0, 0, 0);
      dummy.position.set(x, y, 0.004); dummy.scale.set(0.011 * big, 0.011 * big, 0.016 * big); dummy.updateMatrix(); q.roots.setMatrixAt(c++, dummy.matrix);
      for (let j = 0; j < 9; j++) { const u = -0.004 + 0.1 * d() ** 1.7, v = 0.03 * (d() - 0.5); dummy.position.set(x + nx * u + v * ny, y + ny * u - v * nx, 0.03 * (d() - 0.5)); dummy.scale.setScalar(big * (0.0016 + 0.0062 * d() ** 3)); dummy.updateMatrix(); q.beads.setMatrixAt(b++, dummy.matrix); }
    }
    for (const o of [q.fingers, q.beads, q.roots]) o.instanceMatrix.needsUpdate = true;
  };
  // Le fond de l'estampe : papier, nuées, le mont enneigé.
  const back = new THREE.Group(); s.scene.add(back);
  const paper = new THREE.MeshBasicNodeMaterial({ fog: false }), h = uv().y; paper.colorNode = blend(blend(vec3(0.85, 0.62, 0.34), vec3(0.5, 0.47, 0.38), smoothstep(0.42, 0.6, h)), vec3(0.14, 0.19, 0.24), smoothstep(0.55, 0.9, h)).mul(0.8);
  s.mesh(new THREE.PlaneGeometry(9, 6), paper, back).position.set(0, 0.6, 0);
  const fuji = new THREE.Shape(); fuji.moveTo(-0.75, 0); fuji.bezierCurveTo(-0.35, 0.06, -0.15, 0.3, -0.055, 0.4); fuji.lineTo(-0.03, 0.392); fuji.lineTo(0, 0.404); fuji.lineTo(0.035, 0.39); fuji.lineTo(0.06, 0.4); fuji.bezierCurveTo(0.16, 0.3, 0.38, 0.06, 0.8, 0);
  const mount = new THREE.MeshBasicNodeMaterial({ fog: false }), hp = positionWorld.y; mount.colorNode = blend(vec3(0.05, 0.13, 0.26), vec3(0.92, 0.91, 0.85), smoothstep(0.3, 0.33, hp.add(sin(positionWorld.x.mul(46)).mul(0.022)).add(sin(positionWorld.x.mul(19)).mul(0.012))));
  const peak = s.mesh(new THREE.ShapeGeometry(fuji, 20), mount, back); peak.position.set(0.1, 0.05, 0.1);
  const sun = s.sun(0xf6f4ec, 1.7, [0.5, 0.75, -0.45], 0.55), fill = s.ambient(0xd9e6ea, 0x123a58, 1.5), end = s.point(0xffe6b0, 3, 1);
  const mist = s.halo([1, 0.92, 0.74], 0.9, 2.2); void fill;
  const spray = s.dust(260, (q) => [(q() - 0.5) * 0.44, 0.02 + q() * 0.4, -q() * 2], [0.9, 0.95, 1], 0.3, 0.0016);
  let keyed = null, tilt = 0;
  return {
    stage: s,
    set(m, dt) {
      const d = V * m.t, [x, y] = shape(m.a), q = (R - RADIUS) / R, Z = -0;
      if (keyed !== m) { keyed = m; gates.forEach((g, i) => build(g, m.marks[i]?.a ?? 0, i * 31 + 7)); }
      t.value = m.t; drift.value = -d; // l'eau défile ; la bille, le ciel et la lumière restent
      const bad = m.t - m.badAt, sh = bad < 0.6 ? Math.exp(-bad * 6) * Math.sin(bad * 48) : 0;
      s.ball.position.set(x * q + 0.006 * sh, R + (y - R) * q, Z);
      gates.forEach((g, i) => { const k = m.marks[i]; g.visible = !!k && k.at - m.t < FAR / V - 0.3 && k.at > m.t - 0.5; if (k) g.position.z = -V * (k.at - m.t); });
      tilt += (-m.a * 0.13 - tilt) * (1 - Math.exp(-dt * 6));
      const left = m.marks.at(-1).at - m.t, win = m.won ? ease(m.since / 0.9) : 0, close = m.mode === 'perdu' ? ease(m.since / 0.8) : 0;
      back.position.z = -FAR - 0.5;
      tube.scale.x = 1 - 0.5 * close; tube.scale.y = 1 - 0.35 * close;
      end.position.set(0, 0.2, -1.7 + 0.7 * win); end.intensity = 0.16 + 0.9 * win;
      mist.h.position.set(0, 0.2, -FAR + 0.3); mist.level.value = 0.28 + 1.4 * win + 0.1 * clamp(1 - left / 10, 0, 1);
      spray.position.z = (d * 1.2) % 1; sun.intensity = 1.7 * (1 - 0.7 * close);
      s.look(x * 0.32, 0.135 + 0.16 * (1 - Math.cos(m.a)) * 0.4, 0.36, x * 0.3, 0.13, -0.6, tilt);
    },
  };
}
