// L'amarrage : une capsule, une gare dans le vide, et rien pour freiner. Les jets poussent ; la porte s'ouvre à qui arrive doucement.
import * as THREE from 'three/webgpu';
import { Kit, cut, disc, lathe, plate, pose, screw, slab, tube } from '../guts-parts.js';
import { Stage, clamp, ease } from './stage.js';
import { frugal } from '../regime.js';

const PI = Math.PI, WIDE = 0.17, LONG = 1.15;
const WHITE = '#d9d6cc .42 .05', RED = '#b3261b .4 .05', DARK = '#23272e .5 .4';
const round = (n, R, put, from = 0) => { for (let i = 0; i < n; i++) { const a = from + (i / n) * 2 * PI; put(R * Math.cos(a), R * Math.sin(a), a, i); } };
/** Une planète peinte sur toile : bandes, tempêtes, grain. */
function planet(w, h, bands, seed, rough) {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d');
  let q = seed; const r = () => ((q = (q * 16807) % 2147483647) - 1) / 2147483646;
  for (let y = 0; y < h; y++) { const k = y / h, i = Math.floor((k + 0.012 * Math.sin(k * 90)) * bands.length * 0.999); g.fillStyle = bands[clamp(i, 0, bands.length - 1)]; g.fillRect(0, y, w, 1); }
  g.filter = 'blur(3px)'; g.drawImage(c, 0, 0); g.filter = 'none';
  for (let i = 0; i < 2600; i++) { const y = r() * h, l = 10 + 90 * r(); g.fillStyle = `rgba(${r() < 0.5 ? '255,238,206' : '92,48,18'},${0.02 + 0.06 * r()})`; g.beginPath(); g.ellipse(r() * w, y, l, 0.6 + rough * r(), 0, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}
function station() {
  const k = new Kit();
  // Le fût, ses viroles rivetées, ses bandes peintes.
  for (const [z, R, L, hue] of [[-0.1, 0.17, 0.1, WHITE], [-0.2, 0.174, 0.016, 'zinc'], [-0.3, 0.17, 0.1, RED], [-0.4, 0.174, 0.016, 'zinc'], [-0.6, 0.17, 0.2, WHITE]]) k.add(hue, lathe([[R - 0.003, 0], [R, 0.003], [R, L - 0.003], [R - 0.003, L]], 72), 0, 0, z, PI / 2);
  for (const z of [-0.012, -0.088, -0.212, -0.288]) round(44, 0.1712, (x, y, a) => k.add('steel', new THREE.SphereGeometry(0.0021, 6, 4, 0, 2 * PI, 0, PI / 2), x, y, z, 0, 0, a - PI / 2));
  // La face : anneau, cône d'accueil, pétales, joint.
  k.add(WHITE, lathe([[0.17, 0], [0.171, 0.003], [0.168, 0.008], [0.122, 0.014], [0.12, 0.012]], 72), 0, 0, -0.002, PI / 2);
  k.add('steel', lathe([[0.06, -0.05], [0.064, -0.048], [0.112, 0.006], [0.121, 0.016], [0.124, 0.012]].map(([x, y]) => [x, y]).reverse(), 72), 0, 0, 0, PI / 2);
  k.add('black', new THREE.TorusGeometry(0.0615, 0.0046, 12, 60), 0, 0, -0.046);
  k.add('zinc', new THREE.TorusGeometry(0.1215, 0.0035, 10, 72), 0, 0, 0.0145);
  round(24, 0.146, (x, y, a) => k.put(screw(), pose(x, y, 0.0085, PI / 2, 0, 0)));
  round(6, 0.146, (x, y, a) => k.add(RED, slab(0.018, 0.034, 0.003, 0.001), x, y, 0.009, 0, 0, a), PI / 6);
  round(3, 0.088, (x, y, a) => { const q = new THREE.Shape(); q.moveTo(-0.014, -0.014); q.lineTo(0.014, -0.014); q.lineTo(0.009, 0.026); q.quadraticCurveTo(0, 0.034, -0.009, 0.026); q.lineTo(-0.014, -0.014); k.add('#c9a24a .3 1', cut(q, 0.004, 0.0008), x, y, 0.004, 0, 0.5, 0); }, PI / 2);
  // Mâts, antennes, échelle de coupée, réservoirs.
  for (const e of [-1, 1]) {
    for (let i = 0; i < 6; i++) { const x = e * (0.2 + i * 0.07); k.add('zinc', tube([[x, 0.02, -0.16], [x + e * 0.07, -0.02, -0.16]], 0.0022, 2, 6)); k.add('zinc', tube([[x, -0.02, -0.16], [x + e * 0.07, 0.02, -0.16]], 0.0022, 2, 6)); }
    for (const y of [-0.021, 0.021]) k.add('zinc', tube([[e * 0.17, y, -0.16], [e * 0.66, y, -0.16]], 0.0034, 2, 8));
    for (let i = 0; i < 4; i++) for (const d of [-1, 1]) { k.add('#16213f .22 .3', slab(0.078, 0.17, 0.004, 0.001), e * (0.33 + 0.086 * i), d * 0.115, -0.16); k.add('silver', slab(0.08, 0.0022, 0.0052, 0.0006), e * (0.33 + 0.086 * i), d * 0.115, -0.16); for (let j = -2; j <= 2; j++) k.add('silver', slab(0.0012, 0.17, 0.005, 0.0004), e * (0.33 + 0.086 * i) + j * 0.0155, d * 0.115, -0.16); }
    k.add(WHITE, new THREE.SphereGeometry(0.03, 26, 18), e * 0.125, e * 0.155, -0.06); k.add('zinc', disc(0.012, 0.02, 20), e * 0.1, e * 0.128, -0.06, 0, 0, -e * 0.7);
  }
  k.add('zinc', tube([[0.02, 0.168, -0.09], [0.03, 0.26, -0.1]], 0.0028, 2, 8));
  k.add(WHITE, lathe([[0, 0], [0.02, 0.0025], [0.04, 0.011], [0.054, 0.024], [0.053, 0.0255], [0.039, 0.0135], [0.019, 0.005], [0, 0.0028]], 40), 0.03, 0.262, -0.1, 1.1, 0.3, 0);
  k.add('steel', disc(0.0016, 0.04, 8), 0.03, 0.262, -0.1, 1.1, 0.3, 0);
  for (let i = 0; i < 9; i++) k.add('steel', tube([[-0.02, 0.173, -0.03 - i * 0.02], [-0.02, 0.182, -0.03 - i * 0.02], [-0.045, 0.1785, -0.03 - i * 0.02], [-0.045, 0.1665, -0.03 - i * 0.02]], 0.0014, 14, 6));
  return k;
}
/** La capsule : un berceau de tubes qui porte la bille, quatre tuyères. */
function cradle() {
  const k = new Kit();
  k.add('#c9a24a .3 1', new THREE.TorusGeometry(0.0195, 0.0022, 10, 44), 0, 0, 0.004);
  k.add('zinc', new THREE.TorusGeometry(0.0165, 0.0016, 10, 40), 0, 0, 0.0125);
  round(3, 0.018, (x, y) => k.add('zinc', tube([[x, y, 0.003], [x * 1.12, y * 1.12, -0.008], [x * 0.72, y * 0.72, -0.021]], 0.0015, 14, 7)), PI / 2);
  k.add('steel', new THREE.TorusGeometry(0.0128, 0.0017, 10, 36), 0, 0, -0.0215);
  for (const e of [-1, 1]) { k.add(WHITE, slab(0.014, 0.011, 0.014, 0.003), e * 0.0285, 0, 0.005); k.add('gun', lathe([[0.0016, 0], [0.0018, 0.002], [0.0042, 0.009], [0.0037, 0.009], [0.0012, 0.002]], 18), e * 0.0352, 0, 0.005, 0, 0, -e * PI / 2); k.add('gun', lathe([[0.0016, 0], [0.0018, 0.002], [0.0042, 0.009], [0.0037, 0.009], [0.0012, 0.002]], 18), e * 0.0285, 0, -0.0015, -PI / 2); k.add(RED, slab(0.0142, 0.0026, 0.0142, 0.0008), e * 0.0285, 0.0042, 0.005); }
  return k;
}
export default function () {
  const s = new Stage({ sky: 0.08, far: 30, env: 0.55, back: 0x010207, fov: 46, wide: 0.4 }), { r } = s;
  const gate = s.put(station());
  const ship = new THREE.Group(); s.scene.add(ship); s.put(cradle(), ship);
  // La cible : une croix en relief, au fond du cône, et la trappe.
  const t = new Kit(); t.add(DARK, disc(0.058, 0.006, 60), 0, 0, -0.058, PI / 2); for (const a of [0, PI / 2]) t.add('#efe9d8 .5', slab(0.07, 0.0045, 0.003, 0.0008), 0, 0, -0.049, 0, 0, a); t.add('#efe9d8 .5', new THREE.TorusGeometry(0.03, 0.0019, 8, 50), 0, 0, -0.0505); t.add('#efe9d8 .5', new THREE.TorusGeometry(0.048, 0.0013, 8, 60), 0, 0, -0.0505);
  const hatch = [-1, 1].map((e) => { const q = new Kit(), d = new THREE.Shape(); d.absarc(0, 0, 0.0585, -PI / 2, PI / 2, e < 0); d.lineTo(0, -0.0585); void e; q.add(DARK, cut(d, 0.006, 0.0008), 0, 0, -0.06); const g = new THREE.Group(); gate.add(g); return s.put(q, g) && g; });
  const sight = s.put(t, gate); sight.children.forEach((c) => (c.castShadow = false));
  const inner = s.mesh(new THREE.CircleGeometry(0.058, 50), s.lit(0xffc888, 2.6), gate); inner.position.z = -0.075;
  const lamps = Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * 2 * PI, b = s.mesh(new THREE.SphereGeometry(0.0042, 12, 8), s.lit(0xffb04a, 2), gate), h = s.halo([1, 0.62, 0.25], 0.05, 2.2, gate); b.position.set(0.133 * Math.cos(a), 0.133 * Math.sin(a), 0.0145); h.h.position.copy(b.position).setZ(0.022); return { b, h, x: Math.cos(a) }; });
  const jets = [-1, 1].map((e) => { const g = new THREE.Group(), l = []; for (let i = 0; i < 7; i++) { const h = s.halo([0.75, 0.88, 1], 0.014 + 0.008 * i, 2, g); h.h.position.x = e * (0.046 + 0.0105 * i); l.push(h); } ship.add(g); return l; });
  const retro = [-1, 1].map((e) => { const g = new THREE.Group(), l = []; for (let i = 0; i < 6; i++) { const h = s.halo([0.8, 0.9, 1], 0.012 + 0.007 * i, 2, g); h.h.position.set(e * 0.0285, 0, -0.011 - 0.009 * i); l.push(h); } ship.add(g); return l; });
  // Saturne, ses anneaux, et les étoiles.
  const sky = new THREE.Group(); s.scene.add(sky);
  const globe = s.mesh(new THREE.SphereGeometry(3.1, 90, 60), new THREE.MeshStandardNodeMaterial({ map: planet(1024, 512, ['#7b5a3a', '#a8815a', '#d0ab78', '#e2c491', '#c99c64', '#e6cfa0', '#d9b57c', '#f0dcb2', '#cda26a', '#e0bf8a', '#b98a58', '#d2ad7c', '#94704a', '#6f5138'], 7, 2), roughness: 1, emissive: 0x2a1a0c, emissiveIntensity: 0.25 }), sky);
  globe.position.set(-5.2, 3.2, -14); globe.rotation.set(0.35, 0, 0.42);
  const ringC = Object.assign(document.createElement('canvas'), { width: 1024, height: 8 }), rg = ringC.getContext('2d');
  for (let x = 0; x < 1024; x++) { const k = x / 1024, gap = Math.abs(k - 0.64) < 0.022 ? 0.05 : 1, a = gap * (0.35 + 0.5 * Math.abs(Math.sin(k * 41) * Math.sin(k * 97 + 1))) * Math.min(1, k * 7) * Math.min(1, (1 - k) * 12); rg.fillStyle = `rgba(${222 - 50 * k},${192 - 40 * k},${146 - 20 * k},${a})`; rg.fillRect(x, 0, 1, 8); }
  const ringT = new THREE.CanvasTexture(ringC); ringT.colorSpace = THREE.SRGBColorSpace;
  const rings = new THREE.RingGeometry(3.9, 7, 140, 1), uv = rings.attributes.uv, rp = rings.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (Math.hypot(rp.getX(i), rp.getY(i)) - 3.9) / 3.1, 0.5);
  const disk = s.mesh(rings, new THREE.MeshBasicNodeMaterial({ map: ringT, transparent: true, side: THREE.DoubleSide, depthWrite: false }), sky); disk.position.copy(globe.position); disk.rotation.set(-1.22, 0.32, 0);
  const n = frugal ? 300 : 1400, stars = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.011, 0), s.lit(0xe8eeff, 1.5), n), M = new THREE.Matrix4(); stars.frustumCulled = false;
  for (let i = 0; i < n; i++) { const a = (r() - 0.5) * 3.2, b = (r() - 0.5) * 2.2, k = 0.35 + 1.7 * r() ** 6; stars.setMatrixAt(i, M.makeScale(k, k, k).setPosition(22 * Math.sin(a), 22 * Math.sin(b), -22 * Math.cos(a) * Math.cos(b))); } sky.add(stars);
  const sun = s.sun(0xfff2dc, 3.6, [-0.5, 0.42, 0.62], 0.75, [0, 0, -0.1]), glow = s.point(0xffc080, 1.2, 1.3); void sun;
  s.ambient(0x3a4a78, 0x3a2a18, 0.5);
  glow.position.set(0, 0, -0.02);
  let roll = 0, jolt = -9;
  return {
    stage: s,
    set(m, dt, fresh) {
      if (fresh) (roll = 0), (jolt = -9);
      if (m.rebound) jolt = m.rebound;
      const x = m.x * WIDE, z = 0.012 + m.z * LONG - (m.won ? 0.03 * ease(m.since / 0.5) : 0), hit = m.t - jolt, sh = hit < 0.8 ? Math.exp(-hit * 6) * Math.sin(hit * 44) : 0;
      const back = m.rebound && hit < 0.7 ? 1 - ease(hit / 0.7) : 0, Z = z - 0.45 * LONG * back; // le rebond se voit : elle recule depuis la porte
      roll += (-m.push * 0.16 - roll) * (1 - Math.exp(-dt * 5));
      ship.position.set(x, 0, Z); ship.rotation.set(0.12 * sh, 0, roll + 0.25 * sh);
      s.ball.position.set(x, 0, Z);
      const blow = [m.live && m.held[1] && !m.brake, m.live && m.held[0] && !m.brake];
      jets.forEach((l, i) => l.forEach((h, j) => { h.level.value = blow[i] ? (0.55 - 0.06 * j) * (0.75 + 0.25 * Math.sin(m.t * 90 + j)) : Math.max(0, h.level.value - dt * 3); }));
      retro.forEach((l) => l.forEach((h, j) => { h.level.value = m.brake ? (0.5 - 0.06 * j) * (0.75 + 0.25 * Math.sin(m.t * 90 + j)) : Math.max(0, h.level.value - dt * 3); }));
      const open = m.won ? ease((m.since - 0.25) / 0.5) : 0, lined = m.live && Math.abs(m.x) < m.o.size;
      hatch.forEach((g, i) => { g.position.x = (i ? 1 : -1) * 0.062 * open; }); sight.visible = open < 0.04; inner.visible = open > 0;
      // Les feux du quai : ils virent au vert quand on est dans l'axe, clignotent si l'on arrive trop vite.
      const fast = m.live && m.vz > m.o.soft && Math.sin(m.t * 26) > 0;
      for (const q of lamps) { const c = m.won || lined ? [0.25, 1, 0.5] : [1, 0.55, 0.16], k = m.mode === 'perdu' ? 0.05 : fast ? 0.15 : 1; q.b.material.level.value = 2.4 * k; q.b.material.color.setRGB(...c); q.h.level.value = 0.55 * k; }
      glow.intensity = 0.018 + 0.3 * open;
      s.look(x * 0.86, 0.062 + 0.004 * Math.sin(m.t * 0.7), Z + 0.27, x * 0.5, 0.008, Z - 0.5 - 0.2 * m.z, roll * 0.25);
    },
  };
}
