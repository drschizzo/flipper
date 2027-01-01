// Dans le mouvement : la bille tient dans l'encoche d'une roue, puis saute sur la suivante, jusqu'au rubis qui bat tout en haut.
import * as THREE from 'three/webgpu';
import { Kit, cut, disc, lathe, pose, screw, slab, tube } from '../guts-parts.js';
import { RADIUS, Stage, clamp, ease } from './stage.js';

const PI = Math.PI, U = 0.21, TEETH = 12;
const GOLD = '#c8963f .24 1', PALE = '#d9b767 .2 1', BLUED = '#1d3566 .22 1', STEEL = '#b9bec6 .2 1';
/** Une roue : dents (ou encoches rondes à la taille de la bille), jante, rais galbés, moyeu, rubis. */
function wheel(R, n, { nest = false, arms = 5, deep = 0.011, tooth = 0.007 } = {}) {
  const q = new THREE.Shape(), k = new Kit(), N = n * (nest ? 22 : 8);
  for (let i = 0; i <= N; i++) { const a = (i / N) * 2 * PI, f = (((i / N) * n) % 1 + 1) % 1; let rad; if (nest) { const d = (f > 0.5 ? 1 - f : f) * (2 * PI / n) * R, b = RADIUS + 0.0006; rad = d < b ? R - Math.sqrt(b * b - d * d) : R + 0.0055 * Math.min(1, (d - b) / 0.004); } else rad = R + (f < 0.18 ? 0 : f < 0.34 ? tooth * (f - 0.18) / 0.16 : f < 0.62 ? tooth : f < 0.78 ? tooth * (0.78 - f) / 0.16 : 0); i ? q.lineTo(rad * Math.cos(a), rad * Math.sin(a)) : q.moveTo(rad, 0); }
  const inner = R - (nest ? 0.029 : 0.014), hub = R * 0.24; for (let i = 0; i < arms; i++) { const a = (i / arms) * 2 * PI + 0.1, b = ((i + 1) / arms) * 2 * PI - 0.1, h = new THREE.Path(), c = (a + b) / 2, w = (b - a) * 0.26; h.absarc(0, 0, inner, a, b, false); h.quadraticCurveTo((inner + hub) * 0.5 * Math.cos(c + w), (inner + hub) * 0.5 * Math.sin(c + w), hub * Math.cos(c + 0.16), hub * Math.sin(c + 0.16)); h.lineTo(hub * Math.cos(c - 0.16), hub * Math.sin(c - 0.16)); h.quadraticCurveTo((inner + hub) * 0.5 * Math.cos(c - w), (inner + hub) * 0.5 * Math.sin(c - w), inner * Math.cos(a), inner * Math.sin(a)); q.holes.push(h); }
  k.add(GOLD, cut(q, deep, 0.0008), 0, 0, -deep / 2); k.add(PALE, new THREE.TorusGeometry(inner + 0.005, 0.0011, 6, 80), 0, 0, deep / 2 + 0.0006); k.add(PALE, new THREE.TorusGeometry(hub * 0.84, 0.0013, 6, 50), 0, 0, deep / 2 + 0.0006);
  k.add(STEEL, lathe([[0.0095, -0.02], [0.0095, 0.008], [0.0062, 0.011], [0.0062, 0.02], [0, 0.021]].map(([a, b]) => [a, b]), 26), 0, 0, 0, PI / 2); for (let i = 0; i < 3; i++) k.put(screw(), pose(hub * 0.58 * Math.cos(i * 2.094), hub * 0.58 * Math.sin(i * 2.094), deep / 2 + 0.0006, PI / 2));
  return k;
}
export default function () {
  const s = new Stage({ sky: 0.3, far: 8, env: 1.5, back: 0x0c0806, fov: 48, wide: 0.44 }), { r } = s; s.fog(0x160e08, 1, 3.4);
  // La platine : laiton perlé, ponts vissés, et derrière elle d'autres rouages.
  const c = Object.assign(document.createElement('canvas'), { width: 512, height: 512 }), g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512); for (let y = -1; y < 17; y++) for (let x = -1; x < 17; x++) { const X = x * 32 + (y % 2 ? 16 : 0), Y = y * 32, q = g.createConicGradient(0.4, X, Y); for (let i = 0; i <= 12; i++) q.addColorStop(i / 12, i % 2 ? '#a8a8a8' : '#686868'); g.fillStyle = q; g.beginPath(); g.arc(X, Y, 23, 0, 7); g.fill(); g.strokeStyle = 'rgba(40,40,40,.35)'; g.stroke(); }
  const perl = new THREE.CanvasTexture(c); perl.wrapS = perl.wrapT = THREE.RepeatWrapping; perl.repeat.set(9, 14); perl.anisotropy = 8; const plate = new THREE.MeshStandardNodeMaterial({ color: 0x9a7f52, metalness: 1, roughness: 0.62, bumpMap: perl, bumpScale: 1.2, roughnessMap: perl });
  const back = s.mesh(new THREE.PlaneGeometry(1.9, 3.0), plate, s.scene, { receiveShadow: true }); back.position.set(0, 0.55, -0.13);
  const k = new Kit(), bridge = (x, y, L, a) => { const q = new THREE.Shape(), w = 0.026; q.moveTo(-L / 2, -w * 0.6); q.quadraticCurveTo(0, -w * 1.5, L / 2, -w * 0.6); q.absarc(L / 2, 0, w, -PI / 2, PI / 2, false); q.quadraticCurveTo(0, w * 0.5, -L / 2, w); q.absarc(-L / 2, 0, w, PI / 2, 1.5 * PI, false); const M = pose(x, y, -0.126, 0, 0, a); k.add(STEEL, cut(q, 0.014, 0.0016), M); for (const e of [-1, 1]) { const at = new THREE.Vector3(e * L / 2, 0, 0.0155).applyMatrix4(M); k.put(screw(), pose(at.x, at.y, at.z, PI / 2).multiply(new THREE.Matrix4().makeScale(2.4, 2.4, 2.4))); } const at = new THREE.Vector3(0, -w * 0.2, 0.0155).applyMatrix4(M); k.add(PALE, new THREE.TorusGeometry(0.0095, 0.0022, 8, 26), at.x, at.y, at.z); k.add('ruby', new THREE.SphereGeometry(0.0082, 20, 12).scale(1, 1, 0.5), at.x, at.y, at.z); };
  s.mats.ruby = new THREE.MeshPhysicalNodeMaterial({ color: 0x8c0716, roughness: 0.06, clearcoat: 1, emissive: 0x6a0210, emissiveIntensity: 0.5 });
  for (const [x, y, L, a] of [[-0.34, 0.12, 0.28, 0.5], [0.33, 0.36, 0.26, -0.7], [-0.3, 0.62, 0.3, -0.35], [0.32, 0.9, 0.28, 0.6], [-0.33, 1.14, 0.26, 0.8], [0.36, -0.08, 0.24, 0.2]]) bridge(x, y, L, a);
  for (const e of [-1, 1]) for (let i = 0; i < 4; i++) k.add(PALE, lathe([[0.012, 0], [0.02, 0.006], [0.02, 0.016], [0.011, 0.024], [0.0095, 0.1], [0.011, 0.176], [0.02, 0.184], [0.02, 0.196], [0.012, 0.2], [0, 0.205]], 26), e * 0.5, -0.2 + i * 0.48, -0.13, PI / 2);
  for (const e of [-1, 1]) k.add('woody:#5b3219', slab(0.1, 3, 0.2, 0.01), e * 0.72, 0.55, -0.05); s.put(k);
  const bg = Array.from({ length: 11 }, (_, i) => { const e = i % 2 ? 1 : -1, R = 0.06 + 0.07 * r(), q = s.put(wheel(R, Math.round(R * 300), { arms: 4 + (i % 3), deep: 0.006, tooth: 0.008 })); q.position.set(e * (0.24 + 0.16 * r()), -0.25 + i * 0.16, -0.095 + 0.022 * (i % 3)); q.w = (i % 2 ? 1 : -1) * (0.05 / R); return q; });
  // Les six roues du chemin, posées au premier passage : leur place vient des règles.
  const path = Array.from({ length: 6 }, () => { const g2 = new THREE.Group(); s.scene.add(g2); s.put(wheel(0.46 * U, TEETH, { nest: true }).merged(), g2); const h = s.halo([1, 0.72, 0.34], 0.3, 2.2, g2); h.h.position.z = -0.03; return { g: g2, h, rot: 0 }; });
  const ruby = s.mesh(new THREE.IcosahedronGeometry(0.026, 1), new THREE.MeshPhysicalNodeMaterial({ color: 0xa00818, roughness: 0.04, clearcoat: 1, flatShading: true, emissive: 0xff1020, emissiveIntensity: 0.3 })), rh = s.halo([1, 0.16, 0.14], 0.5, 2.2), rl = s.point(0xff3a30, 0.9, 1.4); const claw = new Kit(); for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * PI; claw.add(PALE, tube([[0.03 * Math.cos(a), 0.03 * Math.sin(a), -0.02], [0.031 * Math.cos(a), 0.031 * Math.sin(a), 0.004], [0.021 * Math.cos(a), 0.021 * Math.sin(a), 0.0165]], 0.0028, 14, 8)); } claw.add(PALE, new THREE.TorusGeometry(0.031, 0.004, 10, 44), 0, 0, -0.006); const crown = s.put(claw);
  // L'aiguille bleue dit où partirait la bille.
  const nq = new THREE.Shape(); nq.moveTo(0.02, -0.0016); nq.lineTo(0.05, -0.0026); nq.lineTo(0.05, -0.008); nq.lineTo(0.072, 0); nq.lineTo(0.05, 0.008); nq.lineTo(0.05, 0.0026); nq.lineTo(0.02, 0.0016); const nk = new Kit(); nk.add(BLUED, cut(nq, 0.0016, 0.0004), 0, 0, 0.012); const needle = s.put(nk), glint = s.lit(0x7fb0ff, 0.9), dots = Array.from({ length: 6 }, (_, i) => { const d = s.mesh(new THREE.SphereGeometry(0.0022, 10, 8), glint); d.at = i; return d; });
  // Le balancier, la bielle qui bat.
  const bal = new THREE.Group(), bk = new Kit(); bk.add(GOLD, new THREE.TorusGeometry(0.1, 0.0065, 12, 90)); for (let i = 0; i < 3; i++) bk.add(GOLD, slab(0.2, 0.009, 0.005, 0.0015), 0, 0, 0, 0, 0, (i * PI) / 3); for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; bk.add(STEEL, disc(0.0045, 0.008, 12), 0.108 * Math.cos(a), 0.108 * Math.sin(a), 0, 0, 0, a - PI / 2); } bk.add(BLUED, tube(Array.from({ length: 150 }, (_, i) => { const a = i * 0.2, q = 0.012 + 0.00032 * i; return [q * Math.cos(a), q * Math.sin(a), 0.01]; }), 0.0008, 300, 5)); s.put(bk, bal); s.scene.add(bal); bal.position.set(0.3, 0.62, -0.05);
  const key = s.spot(0xfff0dc, { power: 1.9, angle: 0.7, far: 3.2, decay: 0.4 }), cool = s.point(0x9fc4ff, 1.4, 1.2), warm = s.point(0xffa85c, 1.4, 1.2); s.ambient(0xe8ecf6, 0x9a8468, 1.5);
  s.dust(110, (z) => [(z() - 0.5) * 0.9, z() * 1.3 - 0.1, 0.02 + 0.2 * z()], [1, 0.84, 0.55], 0.1); s.probe = new THREE.Vector3(0, 0.3, 0.3);
  let cx = 0, cy = 0;
  return {
    stage: s,
    set(m, dt, fresh) {
      if (fresh) path.forEach((p, i) => { const q = m.stars[i]; p.g.visible = !!q; if (q) p.g.position.set(q.x * U, q.y * U, 0); p.rot = i * 0.4; p.last = false; });
      const end = m.stars.at(-1), top = m.won ? 1 : 0, still = m.mode === 'perdu' ? 1 - ease(m.since / 0.6) : 1;
      path.forEach((p, i) => { const way = i % 2 ? -1 : 1, here = i === m.at && !m.fly, pitch = (2 * PI) / TEETH; if (here) { if (!p.last) p.off = Math.round((m.a - p.rot) / pitch) * pitch; p.rot = m.a - p.off; } else p.rot += way * m.o.spin * dt * still; p.last = here; p.g.rotation.z = p.rot; const next = i === m.at + 1 && !m.won; p.h.level.value = next ? 0.34 + 0.1 * Math.sin(m.t * 6) : here ? 0.1 : 0.02; });
      const spin = m.won ? 5 : 1; bg.forEach((q) => { q.rotation.z += q.w * dt * 3 * spin * still; }); bal.rotation.z = 2.1 * Math.sin(m.t * 5) * still;
      ruby.position.set(end.x * U, end.y * U, 0.022); crown.position.copy(ruby.position); ruby.rotation.y = m.t * 0.6; const beat = Math.exp(-((m.t * 1.2) % 1) * 5); rh.h.position.copy(ruby.position); rh.level.value = 0.2 + 0.25 * beat + 1.1 * top * ease(m.since / 0.3); rl.position.copy(ruby.position).z += 0.08; rl.intensity = 0.07 + 0.06 * beat + 0.12 * top; ruby.material.emissiveIntensity = 0.3 + 0.8 * beat + 3 * top;
      const fall = m.mode === 'perdu' ? m.since : 0, x = m.x * U, y = m.y * U - 2.2 * fall * fall; s.ball.position.set(x, y, m.fly ? 0.004 : 0);
      const on = !m.fly && !m.won && m.mode !== 'perdu', dir = m.a + (m.way * PI) / 2; needle.visible = on; needle.position.set(x, y, 0.006); needle.rotation.z = dir; dots.forEach((d, i) => { d.visible = on; const q = 0.085 + 0.022 * i; d.position.set(x + q * Math.cos(dir), y + q * Math.sin(dir), 0.018); d.scale.setScalar(1 - 0.12 * i); });
      const a = m.stars[m.at], b = m.stars[Math.min(m.at + 1, m.stars.length - 1)], tx = ((a.x + b.x) / 2) * U, ty = (a.y * 0.45 + b.y * 0.55) * U, rate = fresh ? 1 : 1 - Math.exp(-dt * 3.2); cx += (tx - cx) * rate; cy += (ty - cy) * rate;
      key.position.set(cx - 0.35, cy + 0.5, 1.2); key.target.position.set(cx, cy, 0); cool.position.set(cx + 0.35, cy - 0.05, 0.5); cool.intensity = 0.14; warm.position.set(cx - 0.35, cy - 0.15, 0.5); warm.intensity = 0.14;
      s.look(cx * 0.6 + 0.07, cy - 0.07, 0.47 - 0.1 * clamp(top * m.since, 0, 1), cx * 0.8, cy + 0.01, 0);
    },
  };
}
