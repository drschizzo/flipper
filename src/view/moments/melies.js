// Le canon de toile peinte : un projecteur de poursuite balaie la Lune ; on l'arrête sur son œil, et l'obus part.
import * as THREE from 'three/webgpu';
import { Kit, cut, disc, lathe, slab, tube } from '../guts-parts.js';
import { Stage, clamp, ease, mix } from './stage.js';

const PI = Math.PI, FAR = -1.25, UX = 0.43, UY = 0.33, MID = 0.33, MOON = 0.3, EYE = [0.108, 0.075]; // (m) où se tient la Lune ; son œil droit
const round = (n, put) => { for (let i = 0; i < n; i++) put((i / n) * 2 * PI, i); };
/** Un visage de plâtre : arcades, nez, joues, bouche qui fait la moue, cratères. */
function face() {
  const g = new THREE.SphereGeometry(MOON, 180, 130, 0, PI), p = g.attributes.position, bump = (x, y, a, b, sx, sy, k) => k * Math.exp(-(((x - a) / sx) ** 2 + ((y - b) / sy) ** 2));
  const pits = [[-0.2, 0.13, 0.03], [-0.02, 0.22, 0.024], [0.19, -0.12, 0.028], [-0.19, -0.13, 0.022], [0.02, -0.235, 0.026], [0.2, 0.17, 0.018], [-0.235, 0.0, 0.02], [0.08, 0.245, 0.016]];
  for (let i = 0; i < p.count; i++) {
    const [x, y] = [p.getX(i), p.getY(i)]; let z = p.getZ(i) * 0.55;
    for (const e of [-1, 1]) { z += bump(x, y, e * 0.108, 0.13, 0.07, 0.02, 0.03); z -= bump(x, y, e * EYE[0], EYE[1], 0.052, 0.03, 0.055); z += bump(x, y, e * 0.13, -0.05, 0.062, 0.05, 0.032); z -= bump(x, y, e * 0.07, -0.085, 0.012, 0.04, 0.012); }
    z += bump(x, y, 0, 0.035, 0.022, 0.07, 0.03) + bump(x, y, 0, -0.022, 0.034, 0.026, 0.056) - bump(x, y, 0, -0.056, 0.05, 0.008, 0.014);
    z += bump(x, y, 0, -0.096, 0.058, 0.011, 0.034) + bump(x, y, 0, -0.127, 0.046, 0.013, 0.036) - bump(x, y, 0, -0.111, 0.062, 0.006, 0.03) + bump(x, y, 0, -0.185, 0.05, 0.03, 0.028);
    for (const [a, b, q] of pits) { const d = Math.hypot(x - a, y - b) / q; z += 0.011 * Math.exp(-(((d - 1) / 0.28) ** 2)) - 0.013 * Math.exp(-((d / 0.75) ** 4)); }
    p.setZ(i, z + 0.0025 * Math.sin(x * 70 + Math.sin(y * 50)) * Math.sin(y * 61));
  }
  g.computeVertexNormals();
  return g;
}
/** Une nuée de carton : des boules qui se chevauchent, découpées d'un seul trait. */
const cloud = (w, seed) => { const q = new THREE.Shape(), lumps = Array.from({ length: 7 }, (_, i) => [-w / 2 + (w * (i + 0.5)) / 7, w * (0.085 + 0.05 * Math.sin(((i + 0.5) / 7) * PI) + 0.02 * Math.sin(seed + i * 4)), w * (0.05 * Math.sin(((i + 0.5) / 7) * PI) + 0.014 * Math.cos(seed * 2 + i * 3))]), n = 90; q.moveTo(-w / 2, -0.04 * w); for (let i = 0; i <= n; i++) { const x = -w / 2 + (w * i) / n; q.lineTo(x, Math.max(0, ...lumps.map(([a, R, y]) => (Math.abs(x - a) < R ? y + Math.sqrt(R * R - (x - a) ** 2) : 0)))); } q.lineTo(w / 2, -0.04 * w); q.bezierCurveTo(w * 0.3, -w * 0.1, -w * 0.3, -w * 0.1, -w / 2, -0.04 * w); return q; };

export default function () {
  const s = new Stage({ sky: 0.14, far: 9, env: 0.8, back: 0x0b0d14, fov: 50, wide: 0.5 }), { r } = s;
  // La toile de fond, ses étoiles de carton, ses nuées sur châssis.
  const c = Object.assign(document.createElement('canvas'), { width: 1024, height: 640 }), g = c.getContext('2d'), sky = g.createLinearGradient(0, 0, 0, 640);
  sky.addColorStop(0, '#0f1a30'); sky.addColorStop(0.55, '#2b4259'); sky.addColorStop(1, '#8c8468'); g.fillStyle = sky; g.fillRect(0, 0, 1024, 640);
  for (let i = 0; i < 1900; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '230,214,170' : '8,12,24'},${0.015 + 0.04 * r()})`; g.beginPath(); g.ellipse(r() * 1024, r() * 640, 10 + 80 * r(), 2 + 10 * r(), 0.25 * (r() - 0.5), 0, 7); g.fill(); }
  for (let i = 1; i < 6; i++) { g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(i * 171, 0, 2, 640); g.fillStyle = 'rgba(255,240,200,.07)'; g.fillRect(i * 171 + 2, 0, 3, 640); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const drop = s.mesh(new THREE.PlaneGeometry(4.4, 2.75), new THREE.MeshStandardNodeMaterial({ map: t, roughness: 0.9 }), s.scene, { receiveShadow: true }); drop.position.set(0, 0.55, FAR - 0.7);
  const star = new THREE.Shape(); round(10, (a, i) => { const q = i % 2 ? 0.011 : 0.028; i ? star.lineTo(q * Math.sin(a), q * Math.cos(a)) : star.moveTo(0, q); });
  const k = new Kit();
  for (let i = 0; i < 26; i++) { const x = (r() - 0.5) * 3, y = -0.05 + 1.15 * r(), q = 0.7 + 0.9 * r(); if (Math.hypot(x, y - MID) < 0.5) continue; k.add('gilt:#e7bd63', cut(star, 0.006, 0.0012), x, y, FAR - 0.5 + 0.2 * r(), 0, 0, r(), q); k.add('#6b5f4a .9', disc(0.0009, 1.2, 5), x, y + 0.02 * q, FAR - 0.47); }
  for (const [x, y, z, w, n, hue] of [[-0.8, -0.02, -0.35, 1.0, 1, '#7d8a96'], [0.78, -0.05, -0.3, 1.1, 3, '#8b969c'], [-0.1, -0.16, 0.16, 1.1, 5, '#a9ada4'], [0.68, -0.15, 0.3, 0.8, 8, '#c4c1ae'], [-0.7, -0.14, 0.34, 0.75, 11, '#c4c1ae']]) { k.add(`${hue} .85`, cut(cloud(w, n), 0.008, 0.002), x, y, FAR + z); k.add('#efe8d2 .8', tube(cloud(w, n).getPoints(8).slice(0, 92).map((q) => [q.x, q.y, 0.006]), 0.003, 180, 6), x, y, FAR + z + 0.004); k.add('woody:#6a5138', slab(0.02, 0.5, 0.014, 0.003), x - w * 0.2, y - 0.2, FAR + z - 0.014); }
  // Le plancher de scène et la rampe.
  for (let i = 0; i < 22; i++) k.add(`woodz:${['#5f432b', '#553b26', '#694b30'][i % 3]}`, slab(0.097, 0.014, 3, 0.002), -1.05 + i * 0.1, -0.2 + 0.0015 * r(), -0.9);
  // Le canon : gouttière de bronze ouverte, cerclée, sur son affût.
  s.put(k);
  const gun = new THREE.Group(), b = new Kit(); s.scene.add(gun);
  const half = new THREE.LatheGeometry([[0.024, 0], [0.024, 0.02], [0.0205, 0.03], [0.0205, 0.3], [0.0245, 0.31], [0.0245, 0.326], [0.0225, 0.332], [0.0165, 0.33], [0.0165, 0], [0.024, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 30, PI / 2 + 0.35, PI - 0.7 + 0);
  b.add('#a9742e .32 1', half, 0, 0, 0.06, -PI / 2);
  for (const z of [0.045, -0.06, -0.17]) b.add('#c79a48 .24 1', new THREE.TorusGeometry(0.0235, 0.003, 10, 30, PI - 0.5), 0, 0, z, 0, 0, PI + 0.25);
  for (const e of [-1, 1]) { b.add('#c79a48 .24 1', disc(0.012, 0.012, 24), e * 0.022 + (e > 0 ? 0 : -0.012), -0.008, -0.03, 0, 0, -PI / 2); b.add('woodz:#54331d', slab(0.012, 0.036, 0.2, 0.004), e * 0.041, -0.03, 0.0); }
  b.add('#c79a48 .24 1', lathe([[0, 0], [0.0035, 0.002], [0.0022, 0.011], [0.004, 0.015], [0, 0.0195]], 14), 0, 0.006, -0.262);
  s.put(b, gun);
  // La Lune.
  const moon = new THREE.Group(); s.scene.add(moon);
  const head = new Kit(); head.add('#ddd3b4 .82', face()); s.put(head, moon);
  const eyes = [-1, 1].map((e) => { const q = new THREE.Group(), v = new Kit(); q.position.set(e * EYE[0], EYE[1], 0.098); v.add('#ece4cc .22', new THREE.SphereGeometry(0.034, 36, 24).scale(1.15, 0.8, 0.7)); moon.add(q); s.put(v, q); const iris = new THREE.Group(), w = new Kit(); w.add('#2b4a55 .2', new THREE.SphereGeometry(0.0155, 24, 16).scale(1, 1, 0.42), 0, 0, 0.0195); w.add('#060606 .15', new THREE.SphereGeometry(0.0085, 20, 12).scale(1, 1, 0.5), 0, 0, 0.023); q.add(iris); s.put(w, iris); const lid = new Kit(); lid.add('#d3c8a6 .82', new THREE.SphereGeometry(0.0365, 34, 16, 0, 2 * PI, 0, PI / 2).scale(1.16, 0.84, 0.75)); const l = s.put(lid, q); return { q, iris, l }; });
  const halo = s.halo([0.95, 0.88, 0.66], 1.25, 1.7, moon); halo.h.position.z = -0.12;
  // La poursuite : son rond de lumière, et son cône dans la poussière.
  const follow = s.spot(0xfff2cf, { power: 5, angle: 0.06, far: 4, decay: 0, soft: 0.25, near: 0.1 }); follow.position.set(0.5, 0.75, 0.6);
  const ringM = s.lit(0xffedb8, 1.3), ring = s.mesh(new THREE.RingGeometry(0.066, 0.0695, 60), ringM); ring.renderOrder = 6; ringM.depthTest = false; ringM.transparent = true;
  const cross = [0, 1].map((i) => { const q = s.mesh(new THREE.PlaneGeometry(i ? 0.03 : 0.0022, i ? 0.0022 : 0.03), ringM); q.renderOrder = 6; return q; });
  for (let i = 0; i < 9; i++) { const x = -0.8 + 0.2 * i, h = s.halo([1, 0.66, 0.34], 0.12, 2.4); h.h.position.set(x, -0.17, -0.55); h.level.value = 0.55; } const foot = [-0.55, 0.55].map((x) => { const l = s.point(0xffb56a, 2.6, 1.2); l.position.set(x, -0.1, -0.55); return l; });
  const top = s.spot(0xbfd3ff, { at: [-0.7, 1.3, 0.1], to: [0, 0.25, FAR], power: 2.4, angle: 0.6, far: 4, decay: 0.5, shadow: false }), fill = s.ambient(0x8fa6c8, 0x5a4632, 0.42); void fill;
  const smoke = Array.from({ length: 12 }, () => s.halo([0.85, 0.84, 0.8], 0.1, 1.5)), flash = s.point(0xffc27a, 1.2, 1.4);
  const M = new THREE.Vector3(), from = new THREE.Vector3(0, 0, -0.02);
  let px = 0, py = 0, mx = 0, my = 0;
  return {
    stage: s,
    set(m, dt, fresh) {
      const [tx, ty] = m.target, tell = (u, v) => [u * UX, MID + v * UY];
      // La Lune se déplace pour présenter son œil ; touchée, elle grimace, puis s'esquive.
      const last = m.last, hurt = last?.hit ? m.t - last.at : 9, [gx, gy] = hurt < 0.6 || m.won ? tell(last.x, last.y) : tell(tx, ty), rate = fresh ? 1 : 1 - Math.exp(-dt * 6);
      mx += (gx - EYE[0] - mx) * rate; my += (gy - EYE[1] - my) * rate;
      const squash = hurt < 1.2 ? Math.exp(-hurt * 4) : 0;
      moon.position.set(mx + 0.006 * Math.sin(hurt * 40) * squash, my, FAR); moon.rotation.set(0.03 * Math.sin(m.t), 0.05 * Math.sin(m.t * 0.7), 0.05 * Math.sin(m.t * 0.9) + 0.1 * squash);
      const [ax, ay] = tell(m.u, m.v); px = ax; py = ay;
      for (const [i, e] of eyes.entries()) { const struck = i === 1 && (hurt < 1.2 || m.won); e.iris.rotation.set(clamp((my + EYE[1] - ay) * 1.1, -0.4, 0.4), clamp((ax - mx) * 1.1, -0.5, 0.5), 0); e.l.rotation.x = struck ? 1.2 : mix(-0.55, 0.5, clamp(squash + 0.12 + (Math.sin(m.t * 1.7) > 0.985 ? 0.9 : 0), 0, 1)); }
      const aimZ = FAR + 0.14;
      M.set(px, py, aimZ); gun.lookAt(M.x, M.y, M.z); gun.rotateY(PI);
      const shot = m.shot, fly = shot ? clamp((m.t - shot.at) / m.o.fly, 0, 1) : 0, recoil = shot ? Math.exp(-(m.t - shot.at) * 9) : 0;
      gun.position.set(0, 0, 0).addScaledVector(M.clone().normalize(), -0.03 * recoil);
      if (shot) { const [x, y] = tell(shot.u, shot.v); s.ball.position.set(mix(from.x, x, fly), mix(from.y, y, fly) + 0.09 * Math.sin(PI * fly), mix(from.z, aimZ, fly)); }
      else if (hurt < 0.6 || m.won) s.ball.position.set(moon.position.x + EYE[0], moon.position.y + EYE[1], aimZ + 0.005);
      else if (last && !last.hit && m.t - last.at < 0.35) { const q = (m.t - last.at) / 0.35, [x, y] = tell(last.u, last.v); s.ball.position.set(x + 0.1 * q, y - 0.5 * q * q, aimZ + 0.16 * q); }
      else { const back = last ? ease((m.t - last.at - 0.35) / 0.25) : 1; s.ball.position.copy(M).normalize().multiplyScalar(0.02 - 0.06 * (1 - back)); }
      follow.target.position.set(px, py, FAR); follow.intensity = m.mode === 'perdu' ? 0.2 : 4.2;
      ring.position.set(px, py, aimZ + 0.02); cross[0].position.copy(ring.position); cross[1].position.copy(ring.position); ring.scale.setScalar(m.o.size / 0.3 * 0.9 + 0.1 * Math.sin(m.t * 6)); ring.visible = cross[0].visible = cross[1].visible = !m.won;
      cross[0].scale.y = m.fixed[0] ? 24 : 1; cross[1].scale.x = m.fixed[1] ? 24 : 1; // la hauteur et la largeur déjà réglées se tendent d'un fil de lumière
      const ago = shot ? m.t - shot.at : 9, dir = M.clone().normalize();
      smoke.forEach((h, i) => { const q = clamp(ago / 0.8 - i * 0.03, 0, 1); h.h.position.copy(dir).multiplyScalar(0.27 + 0.16 * q * (1 + i * 0.15)).add(new THREE.Vector3(0.05 * Math.sin(i * 5) * q, 0.05 * q + 0.04 * Math.cos(i * 3) * q, 0)); h.h.scale.setScalar(0.04 + 0.2 * q); h.level.value = ago < 0.8 ? 0.28 * (1 - q) : 0; });
      flash.position.copy(dir).multiplyScalar(0.3); flash.intensity = ago < 0.4 ? 0.7 * Math.exp(-ago * 14) : 0;
      halo.level.value = 0.28 + 0.5 * (m.won ? ease(m.since / 0.4) : squash);
      const low = m.mode === 'perdu' ? 0.25 : 1; foot.forEach((l) => { l.intensity = 0.75 * low; }); top.intensity = 2.4 * low;
      s.look(0.05 * m.u * 0.5 + 0.1, 0.145, 0.33 + 0.02 * recoil - (m.won ? 0.15 * ease(m.since / 1.2) : 0), 0.02, 0.185, -0.7);
    },
  };
}
