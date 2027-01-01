// Au sabord du sous-marin : le projecteur fouille l'eau noire, le kraken rôde, et le harpon vise son œil.
import * as THREE from 'three/webgpu';
import { clamp as sat, mix as blend, normalView, pow, positionWorld, sin, smoothstep, uniform, vec3 } from 'three/tsl';
import { Kit, disc, lathe, screw, pose, slab, tube } from '../guts-parts.js';
import { frugal } from '../regime.js';
import { Stage, clamp, ease, mix } from './stage.js';

const PI = Math.PI, FAR = -1.15, UX = 0.4, UY = 0.28, MID = 0.06, ORB = 0.085;
const round = (n, put) => { for (let i = 0; i < n; i++) put((i / n) * 2 * PI, i); };
/** Un bras : tube effilé, deux rangs de ventouses ; `bend` lui donne sa courbe. */
function arm(len, R, curl, seed) {
  const N = 46, S = 18, P = [], pos = [], uvs = [], idx = [], q = new THREE.Vector3(), side = new THREE.Vector3(), T = new THREE.Vector3(), up = new THREE.Vector3(0, 0, 1);
  let x = 0, y = 0, a = PI / 2;
  for (let i = 0; i <= N; i++) { P.push(new THREE.Vector3(x, y, 0.05 * Math.sin(i * 0.16 + seed))); const d = len / N; a += curl * (0.25 + 2.6 * (i / N) ** 2.4) * d * 9 + 0.16 * Math.sin(i * 0.3 + seed) * d * 9; x += Math.cos(a) * d; y += Math.sin(a) * d; }
  const cups = new Kit();
  for (let i = 0; i <= N; i++) {
    T.copy(P[Math.min(N, i + 1)]).sub(P[Math.max(0, i - 1)]).normalize(); side.crossVectors(T, up).normalize(); const nz = new THREE.Vector3().crossVectors(side, T), rad = R * (1 - 0.9 * (i / N)) * (1 + 0.05 * Math.sin(i * 1.9));
    for (let j = 0; j <= S; j++) { const b = (j / S) * 2 * PI, flat = Math.sin(b) > 0.3 ? 0.8 : 1; q.copy(P[i]).addScaledVector(side, Math.cos(b) * rad).addScaledVector(nz, Math.sin(b) * rad * flat); pos.push(q.x, q.y, q.z); uvs.push(j / S, i / N); }
    if (i % 2 === 0 && i < N - 4) for (const e of [-1, 1]) { const w = rad * 0.42, c = P[i].clone().addScaledVector(side, e * rad * 0.42).addScaledVector(nz, rad * 0.8), M = new THREE.Matrix4().makeBasis(side, T, nz).setPosition(c); cups.add('#d9a890 .3', new THREE.TorusGeometry(w * 0.72, w * 0.32, 7, 16), M); cups.add('#6b2f30 .4', new THREE.CircleGeometry(w * 0.7, 14), M); }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const p = i * (S + 1) + j; idx.push(p, p + 1, p + S + 1, p + 1, p + S + 2, p + S + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
  return { g, cups };
}
function head() {
  const g = new THREE.SphereGeometry(0.34, 90, 70), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { let [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)]; const tall = y > 0 ? 1.7 : 0.8; z *= 0.5; const d = Math.hypot(x, y); z -= 0.085 * Math.exp(-((d / 0.088) ** 4)); z += 0.045 * Math.exp(-(((d - 0.115) / 0.026) ** 2)); z += 0.008 * Math.sin(x * 46 + Math.sin(y * 38) * 1.4) * Math.sin(y * 41); p.setXYZ(i, x * (1 - 0.14 * Math.max(0, y) / 0.34), y * tall, z); }
  g.computeVertexNormals();
  return g;
}
export default function () {
  const s = new Stage({ sky: 0.1, far: 9, env: 0.7, back: 0x062128, fov: 52, wide: 0.5 }), { r } = s, t = uniform(0);
  s.fog(0x062128, 0.7, 3.4);
  // La peau : mouillée, tachetée, qui change de couleur avec l'humeur.
  const mood = uniform(0), skin = new (frugal ? THREE.MeshStandardNodeMaterial : THREE.MeshPhysicalNodeMaterial)({ roughness: 0.34, metalness: 0 }), w = positionWorld, spot = smoothstep(0.1, 0.75, sin(w.x.mul(61).add(sin(w.y.mul(43)).mul(1.7))).mul(sin(w.y.mul(57).add(sin(w.x.mul(39)).mul(1.5))))), edge = pow(sat(normalView.z, 0, 1).oneMinus(), 2.5);
  skin.colorNode = blend(blend(vec3(0.36, 0.085, 0.06), vec3(0.58, 0.24, 0.15), spot), vec3(0.56, 0.5, 0.42), mood);
  skin.emissiveNode = vec3(0.02, 0.1, 0.11).mul(edge);
  if (!frugal) Object.assign(skin, { clearcoat: 0.8, clearcoatRoughness: 0.22 });
  const beast = new THREE.Group(); s.scene.add(beast);
  s.mesh(head(), skin, beast, { castShadow: !frugal, receiveShadow: true }).position.set(0, 0, -0.1);
  const arms = [[-0.17, -0.2, 1.25, 0.07, 1.1, 1.25], [0.18, -0.2, 1.3, 0.07, -1.1, -1.25], [-0.09, -0.26, 1.1, 0.062, -1, 2.75], [0.11, -0.26, 1.05, 0.062, 1, -2.7], [-0.24, -0.1, 1.2, 0.056, -1.0, 1.75], [0.25, -0.1, 1.2, 0.056, 1.0, -1.75], [-0.2, 0.0, 1.15, 0.05, -1.2, 0.75], [0.21, 0.0, 1.15, 0.05, 1.2, -0.75]].map(([x, y, L, R, curl, turn], i) => { const g = new THREE.Group(), a = arm(L, R, curl, i * 2.1); s.mesh(a.g, skin, g, { castShadow: !frugal, receiveShadow: true }); s.put(a.cups, g, { cast: false }); g.position.set(x, y, -0.16 + 0.03 * (i % 3)); g.rotation.z = turn; beast.add(g); return { g, turn, i }; });
  // L'œil : globe humide, iris d'or strié, pupille en barre, paupières.
  const orb = new THREE.Group(); beast.add(orb); orb.position.z = -0.035;
  const iris = Object.assign(document.createElement('canvas'), { width: 512, height: 512 }), g = iris.getContext('2d');
  g.fillStyle = '#d8cfae'; g.fillRect(0, 0, 512, 512); const gr = g.createRadialGradient(256, 256, 20, 256, 256, 190); gr.addColorStop(0, '#f3b32a'); gr.addColorStop(0.6, '#c8741a'); gr.addColorStop(0.92, '#4a2208'); gr.addColorStop(1, '#171008'); g.fillStyle = gr; g.beginPath(); g.arc(256, 256, 190, 0, 7); g.fill();
  for (let i = 0; i < 260; i++) { const a = r() * 6.283, p = 60 + 40 * r(), q = 130 + 55 * r(); g.strokeStyle = `rgba(${r() < 0.5 ? '255,214,110' : '70,28,6'},${0.15 + 0.35 * r()})`; g.lineWidth = 1 + 2 * r(); g.beginPath(); g.moveTo(256 + p * Math.cos(a), 256 + p * Math.sin(a)); g.lineTo(256 + q * Math.cos(a + 0.05), 256 + q * Math.sin(a + 0.05)); g.stroke(); }
  g.fillStyle = '#060404'; g.beginPath(); g.ellipse(256, 262, 118, 40, 0, 0, 7); g.fill();
  const im = new THREE.CanvasTexture(iris); im.colorSpace = THREE.SRGBColorSpace; im.anisotropy = 8;
  const ball = new THREE.SphereGeometry(ORB, 48, 32), uv = ball.attributes.uv, bp = ball.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, bp.getZ(i) > 0 ? 0.5 + bp.getX(i) / (2 * ORB) : 0.01, 0.5 + bp.getY(i) / (2 * ORB));
  const wet = new (frugal ? THREE.MeshStandardNodeMaterial : THREE.MeshPhysicalNodeMaterial)({ map: im, roughness: 0.16, emissiveMap: im, emissive: 0xffffff, emissiveIntensity: 0.14 }); if (!frugal) Object.assign(wet, { clearcoat: 1, clearcoatRoughness: 0.04 });
  const globe = s.mesh(ball, wet, orb), lids = [1, -1].map((e) => { const l = s.mesh(new THREE.SphereGeometry(ORB * 1.05, 40, 18, 0, 2 * PI, 0, PI / 2), skin, orb); l.scale.y = e; return l; });
  // Le sabord de laiton et le canon à harpon.
  const k = new Kit();
  k.add('cast:#7d6c4e', lathe([[0.142, 0], [0.144, 0.012], [0.154, 0.018], [0.178, 0.017], [0.186, 0.008], [0.5, 0.006], [0.5, 0]].reverse(), 80), 0, 0.07, 0.13, PI / 2);
  round(18, (a) => { k.add('brass', lathe([[0, 0.0065], [0.0035, 0.0062], [0.006, 0.0035], [0.0064, 0]].reverse(), 6), 0.166 * Math.cos(a), 0.07 + 0.166 * Math.sin(a), 0.147, PI / 2); });
  s.put(k);
  const gun = new THREE.Group(), b = new Kit(); s.scene.add(gun);
  const half = new THREE.LatheGeometry([[0.0225, 0], [0.0225, 0.016], [0.0195, 0.022], [0.0195, 0.17], [0.0235, 0.178], [0.0235, 0.19], [0.0165, 0.19], [0.0165, 0], [0.0225, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 30, PI / 2 + 0.3, PI - 0.6);
  b.add('#b98638 .28 1', half, 0, 0, 0.045, -PI / 2); for (const e of [-1, 1]) { b.add('steel', tube([[e * 0.021, -0.004, 0.04], [e * 0.024, -0.004, -0.06], [e * 0.021, -0.004, -0.14]], 0.0022, 16, 7)); b.add('gun', slab(0.01, 0.014, 0.05, 0.003), e * 0.027, -0.008, 0.02); b.add('#b98638 .28 1', disc(0.009, 0.007, 20), e * 0.032 + (e > 0 ? 0 : -0.007), -0.008, 0.02, 0, 0, -PI / 2); }
  b.add('#b98638 .28 1', lathe([[0.03, -0.09], [0.026, -0.08], [0.012, -0.07], [0.01, -0.03]], 30), 0, 0, 0.01); for (let i = 0; i < 2; i++) b.put(screw(), pose(0, 0.0, 0.05, PI / 2));
  s.put(b, gun);
  // Le faisceau : un cône de lumière dans l'eau trouble ; son rond fouille la bête.
  const level = uniform(0.2), coneM = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false }); coneM.colorNode = vec3(0.34, 0.75, 0.72).mul(level).mul(pow(sat(normalView.z.abs(), 0, 1), 2.2)).mul(smoothstep(FAR - 0.1, 0.25, positionWorld.z).mul(0.8).add(0.1)).mul(sin(positionWorld.y.mul(19).add(t)).mul(0.14).add(0.86));
  const cone = new THREE.Group(), cm = s.mesh(new THREE.CylinderGeometry(0.014, 0.1, 1, 40, 1, true).translate(0, -0.5, 0).rotateX(PI / 2), coneM, cone); cm.renderOrder = 6; s.scene.add(cone);
  const lamp = s.spot(0xd9fff2, { power: 7, angle: 0.095, far: 4, decay: 0, soft: 0.5, near: 0.1 }); lamp.position.set(-0.17, 0.19, 0.06);
  const lensR = s.lit(0xbdfff0, 1.1), mark = [0, 1].map((i) => { const q = s.mesh(new THREE.PlaneGeometry(i ? 0.03 : 0.002, i ? 0.002 : 0.03), lensR); q.renderOrder = 6; lensR.depthTest = false; lensR.transparent = true; return q; });
  const cold = s.spot(0xa8e4e0, { at: [0.35, 1.3, 0.2], to: [0, 0, FAR], power: 9, angle: 0.8, far: 5, decay: 0.5, shadow: false }), rim = s.point(0x2fe0c8, 2, 1.1), fill = s.ambient(0x7fc4c8, 0x2a4a48, 1.5), warm = s.point(0xffb066, 0.9, 1.5); void cold; void fill;
  warm.position.set(0.2, 0.16, 0.3); warm.intensity = 0.3; rim.position.set(-0.6, 0.2, FAR - 0.3);
  const silt = s.dust(420, (q) => [(q() - 0.5) * 1.9, (q() - 0.5) * 1.2, FAR + q() * 1.3], [0.6, 0.95, 0.9], 0.3, 0.0016);
  const ink = Array.from({ length: 10 }, () => { const q = s.mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicNodeMaterial({ color: 0x010304, transparent: true, opacity: 0, depthWrite: false })); q.renderOrder = 5; return q; }), bubbles = Array.from({ length: 16 }, () => s.halo([0.7, 1, 0.95], 0.02, 1.2));
  const M = new THREE.Vector3(); let bx = 0, by = 0, lid = 0;
  return {
    stage: s,
    set(m, dt, fresh) {
      t.value = m.t;
      const tell = (u, v) => [u * UX, MID + v * UY], last = m.last, hurt = last?.hit ? m.t - last.at : 9, [gx, gy] = hurt < 0.45 || m.won ? tell(last.x, last.y) : tell(...m.target);
      const rate = fresh ? 1 : 1 - Math.exp(-dt * 7); bx += (gx - bx) * rate; by += (gy - by) * rate;
      const pain = hurt < 1.5 ? Math.exp(-hurt * 3) : 0, away = m.won ? ease((m.since - 0.3) / 1) : 0, rage = m.mode === 'perdu' ? ease(m.since / 0.6) : 0;
      beast.position.set(bx + 0.012 * pain * Math.sin(hurt * 50), by - 0.3 * away, FAR - 0.9 * away + 0.55 * rage); beast.scale.setScalar(1.18); beast.rotation.z = 0.06 * Math.sin(m.t * 0.7) + 0.15 * pain; mood.value = pain * 0.8;
      for (const a of arms) { a.g.rotation.z = a.turn + 0.13 * Math.sin(m.t * 1.1 + a.i * 1.3) + (a.turn > 0 ? 0.5 : -0.5) * pain - (a.turn > 0 ? 0.35 : -0.35) * rage; a.g.rotation.x = 0.2 * Math.sin(m.t * 0.8 + a.i) + 0.35 * rage; }
      const [px, py] = tell(m.u, m.v), aimZ = FAR + 0.06; M.set(px, py, aimZ);
      globe.rotation.set(clamp((by - py) * 0.9, -0.4, 0.4), clamp((px - bx) * 0.9, -0.5, 0.5), 0);
      const shut = hurt < 0.9 || m.won ? 1 : Math.sin(m.t * 1.3) > 0.98 ? 1 : 0.16; lid += (shut - lid) * (1 - Math.exp(-dt * 16)); lids.forEach((l, i) => { l.rotation.x = (i ? -1 : 1) * mix(-0.75, 0.55, lid) * (i ? -1 : 1) * (i ? -1 : 1); });
      gun.lookAt(M); gun.rotateY(PI);
      const shot = m.shot, ago = shot ? m.t - shot.at : 9, fly = shot ? clamp(ago / m.o.fly, 0, 1) : 0, dir = M.clone().normalize(), recoil = shot ? Math.exp(-ago * 9) : 0; gun.position.copy(dir).multiplyScalar(-0.025 * recoil);
      if (shot) { const [x, y] = tell(shot.u, shot.v); s.ball.position.set(x * fly, y * fly, mix(0, aimZ, fly)); }
      else if (hurt < 0.35 || m.won) s.ball.position.set(beast.position.x, beast.position.y, beast.position.z + 0.055 + 0.1 * clamp(hurt - 0.1, 0, 1));
      else if (last && !last.hit && m.t - last.at < 0.3) { const [x, y] = tell(last.u, last.v), q = (m.t - last.at) / 0.3; s.ball.position.set(x, y - 0.14 * q * q, aimZ - 0.4 * q); }
      else s.ball.position.copy(dir).multiplyScalar(0.005);
      lamp.target.position.copy(M); lamp.intensity = 6.5 * (rage ? 0.4 : 1); cone.position.copy(lamp.position); cone.lookAt(M); cone.scale.z = M.distanceTo(lamp.position); cone.rotateY(PI); level.value = 0.12;
      for (const q of mark) q.position.set(px, py, aimZ + 0.05), (q.visible = !m.won); mark[0].scale.y = m.fixed[0] ? 24 : 1; mark[1].scale.x = m.fixed[1] ? 24 : 1;
      ink.forEach((q, i) => { const k = clamp(hurt / 1.3 - i * 0.02, 0, 1); q.visible = hurt < 1.4; q.material.opacity = 0.5 * (1 - k) * Math.min(1, k * 12); q.position.set(bx + 0.2 * k * Math.cos(i * 2.4), by + 0.16 * k * Math.sin(i * 2.4) - 0.04 * k, FAR + 0.06 + 0.1 * k); q.scale.setScalar(0.02 + 0.12 * k); });
      bubbles.forEach((h, i) => { const k = (m.t * (0.3 + 0.03 * i) + i * 0.37) % 1; h.h.position.set(-0.24 + 0.032 * i + 0.01 * Math.sin(m.t * 3 + i), -0.2 + 0.6 * k, -0.25 - 0.03 * (i % 5)); h.h.scale.setScalar(0.006 + 0.009 * ((i * 7) % 5) / 5); h.level.value = 0.5 * Math.sin(k * PI); });
      silt.position.set(0.02 * Math.sin(m.t * 0.4), 0.02 * Math.sin(m.t * 0.3), 0); rim.intensity = 0.8;
      s.look(0.03 + 0.01 * Math.sin(m.t * 0.6), 0.085 + 0.006 * Math.sin(m.t * 0.9), 0.34, 0.01, 0.045, -0.7, 0.02 * Math.sin(m.t * 0.5));
    },
  };
}
