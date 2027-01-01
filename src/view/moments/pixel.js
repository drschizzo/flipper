// Dans le tube de la borne : les envahisseurs descendent sur deux colonnes, et la bille les fait éclater au passage de la ligne.
import * as THREE from 'three/webgpu';
import { positionWorld, smoothstep, uniform, vec3, abs, fract, mix as blend } from 'three/tsl';
import { Kit, lathe, slab, tube } from '../guts-parts.js';
import { frugal } from '../regime.js';
import { RADIUS, Stage, clamp, ease } from './stage.js';

const PI = Math.PI, P = 0.0118, V = 0.62, X = 0.125, LEAD = 3.4, PARTS = 46;
const SHAPES = [['00100000100', '00010001000', '00111111100', '01101110110', '11111111111', '10111111101', '10100000101', '00011011000'], ['000011110000', '011111111110', '111111111111', '111001100111', '111111111111', '000110011000', '001101101100', '110000000011'], ['00011000', '00111100', '01111110', '11011011', '11111111', '00100100', '01011010', '10100101']];
const CELLS = SHAPES.map((rows) => rows.flatMap((row, y) => [...row].flatMap((c, x) => (c === '1' ? [[(x - (row.length - 1) / 2) * P, (3.5 - y) * P]] : []))));
const HUES = [0xff3f6e, 0x38d9ff, 0xffc933, 0x8dff4f, 0xb667ff];
const inv = (k) => { let h = Math.imul(k ^ 0x9e37, 0x85ebca6b); h ^= h >>> 13; return ((h >>> 0) % 10007) / 10007; };
export default function () {
  const s = new Stage({ sky: 0.2, far: 9, env: 1, back: 0x04050c, fov: 52, wide: 0.44 }), { r } = s, go = uniform(0); s.fog(0x070a1c, 1.3, 4.6);
  // Le sol de verre : une trame de phosphore qui défile.
  const floorM = new THREE.MeshStandardNodeMaterial({ color: 0x05070f, roughness: 0.14, metalness: 0.2 }), p = positionWorld, line = (v, w) => smoothstep(0.5 - w, 0.5, abs(fract(v).sub(0.5))), gx = line(p.x.mul(8), 0.035), gz = line(p.z.sub(go).mul(8), 0.045);
  floorM.emissiveNode = blend(vec3(0.02, 0.24, 0.5), vec3(0.6, 0.06, 0.45), smoothstep(-0.2, -3.2, p.z)).mul(gx.max(gz)).mul(1.1); const floor = s.mesh(new THREE.PlaneGeometry(6, 8).rotateX(-PI / 2), floorM, s.scene, { receiveShadow: true }); floor.position.set(0, -0.085, -3.2);
  // Un relief de cubes de part et d'autre.
  const cube = new Kit().add('brass', slab(1, 1, 1, 0.09, 1)).merged().values().next().value, N = frugal ? 360 : 720, Mat = frugal ? THREE.MeshStandardNodeMaterial : THREE.MeshPhysicalNodeMaterial, hillM = new Mat({ color: 0x1b2352, roughness: 0.3 }); if (!frugal) Object.assign(hillM, { clearcoat: 0.6, clearcoatRoughness: 0.15 });
  const hill = new THREE.InstancedMesh(cube, hillM, N), d = new THREE.Object3D(), C = new THREE.Color(), S = 0.085, DEEP = Math.floor(N / 18); { let i = 0; for (let z = 0; z < DEEP; z++) for (let x = 0; x < 18; x++) { const e = x < 9 ? -1 : 1, q = x % 9, h = 0.02 + 0.09 * q * (0.25 + 0.75 * (0.5 + 0.5 * Math.sin(z * 2 * PI / DEEP * 3 + q * 0.8 + e))) * (0.6 + 0.6 * r()); d.position.set(e * (0.33 + q * S), -0.085 + h / 2, -z * S); d.scale.set(S * 0.97, h, S * 0.97); d.updateMatrix(); hill.setMatrixAt(i, d.matrix); C.setHSL(0.63 + 0.17 * (q / 9), 0.62, 0.2 + 0.16 * Math.min(1, h * 2)); hill.setColorAt(i, C); i++; } } hill.frustumCulled = false; hill.receiveShadow = true; hillM.color.set(0xffffff); s.scene.add(hill); const hill2 = hill.clone(); s.scene.add(hill2); const SPAN = DEEP * S;
  // La vitre bombée du tube, vue de l'intérieur, et la salle au-dehors.
  const room = Array.from({ length: 22 }, () => { const h = s.halo([[1, 0.3, 0.45], [0.3, 0.7, 1], [1, 0.75, 0.3], [0.6, 0.4, 1]][Math.floor(r() * 4)], 0.5 + 0.9 * r(), 0.9); h.h.position.set((r() - 0.5) * 5.4, 0.25 + 1.9 * r(), -5.6); h.level.value = 0.16 + 0.14 * r(); return h; });
  const bez = new Kit(), frame = new THREE.Shape(), rr = (q, w, h, c) => { q.moveTo(-w + c, -h); q.lineTo(w - c, -h); q.quadraticCurveTo(w, -h, w, -h + c); q.lineTo(w, h - c); q.quadraticCurveTo(w, h, w - c, h); q.lineTo(-w + c, h); q.quadraticCurveTo(-w, h, -w, h - c); q.lineTo(-w, -h + c); q.quadraticCurveTo(-w, -h, -w + c, -h); return q; }; rr(frame, 4, 2.6, 0.2); frame.holes.push(rr(new THREE.Path(), 1.75, 1.1, 0.35)); bez.add('#14161d .5', new THREE.ExtrudeGeometry(frame, { depth: 0.1, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 4 }), 0, 0.95, -4.4); s.put(bez); const edge = s.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rr(new THREE.Shape(), 1.72, 1.07, 0.35).getPoints(14).map((q) => new THREE.Vector3(q.x, q.y + 0.95, -4.26)), true), 200, 0.012, 8, true), s.lit(0x54c8ff, 1.3)); edge.material.fog = false;
  // Les envahisseurs : des cubes laqués qui brillent, un seul dessin pour tous.
  const alienM = new Mat({ color: 0xffffff, roughness: 0.28 }); if (!frugal) Object.assign(alienM, { clearcoat: 0.8, clearcoatRoughness: 0.1 }); const alien = new THREE.InstancedMesh(cube, alienM, 9 * PARTS); alien.frustumCulled = false; alien.castShadow = !frugal; for (let i = 0; i < 9 * PARTS; i++) alien.setColorAt(i, C.set(HUES[0])); s.scene.add(alien); alienM.emissiveNode = vec3(0.0); const glows = Array.from({ length: 9 }, () => s.halo([1, 1, 1], 0.34, 2));
  // Deux dalles où les frapper.
  const pads = [-1, 1].map((e) => { const lit = s.lit(0x59d4ff, 0.6), g = new THREE.Group(); g.position.set(e * X, -0.083, 0); for (const [x, z, w, q] of [[0, 0.055, 0.16, 0.005], [0, -0.055, 0.16, 0.005], [0.0775, 0, 0.005, 0.11], [-0.0775, 0, 0.005, 0.11]]) s.mesh(new THREE.BoxGeometry(w, 0.003, q), lit, g).position.set(x, 0, z); const h = s.halo([0.35, 0.8, 1], 0.4, 2, g), l = s.point(0x59d4ff, 0.8, 1.4); l.position.set(e * X, 0.02, 0.08); s.scene.add(g); return { lit, h, l, e }; });
  const dock = new Kit(); dock.add('#c9ced8 .22 1', lathe([[0.034, 0], [0.036, 0.004], [0.03, 0.011], [0.018, 0.016], [0.0125, 0.0165], [0.0125, 0.012], [0, 0.012]], 44), 0, -0.085, 0); dock.add('#ff3f6e .25', new THREE.TorusGeometry(0.0315, 0.0022, 8, 50), 0, -0.0765, 0, PI / 2); for (const e of [-1, 1]) dock.add('#c9ced8 .22 1', tube([[e * 0.03, -0.083, 0], [e * 0.07, -0.083, 0]], 0.003, 4, 8)); s.put(dock);
  s.spot(0xdfe8ff, { at: [-0.25, 0.8, 0.5], to: [0, -0.05, -0.2], power: 3.4, angle: 0.55, far: 3, decay: 0.4 }); const pinks = s.point(0xff4fa0, 2, 1); pinks.position.set(0.5, 0.35, -0.5); pinks.intensity = 0.35; s.ambient(0x93a6ff, 0x3a2a66, 0.9);
  const sx = [-1, 1];
  return {
    stage: s,
    set(m, dt, fresh) {
      const run = m.t * V; go.value = run; const q = run % SPAN; hill.position.z = q + 0.4; hill2.position.z = q + 0.4 - SPAN;
      let n = 0, u = 0; const near = [0, 0], over = m.mode === 'perdu' ? ease(m.since / 0.8) : 0; glows.forEach((g) => (g.level.value = 0));
      for (const c of m.marks) { const left = c.at - m.t, ago = c.done === null ? -1 : m.t - c.hitAt; if (left > LEAD || n >= 9 || ago > (c.done ? 0.9 : 0.5)) continue; const cells = CELLS[c.i % 3], e = sx[c.side], z = c.done ? -V * (c.at - c.hitAt) : -left * V, hop = 0.006 * (Math.floor(m.t * 5 + c.i) % 2), hue = HUES[c.i % 5]; C.set(hue); glows[n].h.position.set(e * X, 0.0, z); glows[n].h.material.opacity = 1; if (c.done === null) { near[c.side] = Math.max(near[c.side], clamp(1 - left / 0.55, 0, 1)); }
        cells.forEach(([x, y], i) => { d.rotation.set(0, 0, 0); if (c.done) { const a = inv(i * 7 + c.i * 131) * 6.283, k = 0.16 + 0.5 * inv(i * 13 + c.i * 57), up = 0.5 + 0.9 * inv(i * 3 + c.i * 19); d.position.set(e * X + x + k * Math.cos(a) * ago * 1.3 + e * 0.3 * ago, Math.max(-0.079, y + 0.0 + up * ago - 2.1 * ago * ago), z + k * Math.sin(a) * ago * 1.3 - 0.35 * ago); d.rotation.set(ago * 9 * k, ago * 7, ago * 11 * k); d.scale.setScalar(P * 0.94 * (1 - ease((ago - 0.45) / 0.45))); } else { d.position.set(e * X + x, y - 0.018 + hop, z); d.scale.setScalar(P * 0.95 * (c.done === false ? 1 - ease(ago / 0.4) : 1)); } d.updateMatrix(); alien.setMatrixAt(u, d.matrix); alien.setColorAt(u++, C); }); n++; }
      d.scale.setScalar(0); d.position.set(0, -9, 0); d.updateMatrix(); for (let i = u; i < 9 * PARTS; i++) alien.setMatrixAt(i, d.matrix); alien.instanceMatrix.needsUpdate = alien.instanceColor.needsUpdate = true;
      const hit = [0, 1].map((e) => m.marks.filter((c) => c.side === e && c.done).at(-1)), press = [0, 1].map((e) => (hit[e] ? m.t - hit[e].hitAt : 9)); pads.forEach((b, i) => { const f = Math.exp(-press[i] * 7); b.lit.level.value = (0.45 + 1.5 * near[i] + 4 * f) * (1 - 0.8 * over); b.h.level.value = 0.04 + 0.22 * near[i] + 0.7 * f; b.l.intensity = 0.03 + 0.07 * near[i] + 0.35 * f; });
      // La bille file frapper, et revient à son socle.
      const i = press[0] < press[1] ? 0 : 1, a = press[i], k = a < 0.07 ? ease(a / 0.07) : 1 - ease((a - 0.07) / 0.2), rest = -0.085 + 0.012 + RADIUS; s.ball.position.set(a < 0.3 ? sx[i] * X * k : 0, rest + (a < 0.3 ? 0.05 * k + 0.03 * Math.sin(PI * clamp(a / 0.27, 0, 1)) : 0) - 0.3 * over, -0.02 * (a < 0.3 ? k : 0)); if (m.won) s.ball.position.y += 0.12 * ease(m.since / 0.8);
      room.forEach((h, j) => { h.level.value = (0.15 + 0.05 * Math.sin(m.t * 0.8 + j)) * (1 + (m.won ? 1.4 : 0)); }); const bad = m.t - m.badAt, sh = bad < 0.3 ? 0.006 * (Math.floor(bad * 40) % 2 ? 1 : -1) * (1 - bad / 0.3) : 0; s.look(sh, 0.115, 0.42, 0, 0.0, -0.35);
    },
  };
}
