// Sur le cylindre : la bille court sous la corniche, la roue tourne à l'inverse. Lâchée au bon instant, elle tombe dans l'or.
import * as THREE from 'three/webgpu';
import { Kit, cut, disc, lathe, pose, slab, tube } from '../guts-parts.js';
import { RADIUS, Stage, ease } from './stage.js';

const PI = Math.PI, N = 37, STEP = (2 * PI) / N, TOP = 0.345, LOW = 0.212; // rayons : la corniche, les cases
const ORDER = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26], RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
/** La couronne des numéros, gravée et laquée. */
function crown() {
  const c = Object.assign(document.createElement('canvas'), { width: 4096, height: 128 }), g = c.getContext('2d'), w = 4096 / N;
  for (let i = 0; i < N; i++) { const gold = i < 3 || i > N - 3, n = ORDER[i]; g.fillStyle = gold ? '#c8912c' : n === 0 ? '#1c6b3c' : RED.has(n) ? '#8f1216' : '#121112'; g.fillRect(i * w, 0, w + 1, 128); g.fillStyle = gold ? '#2a1606' : '#f0e4c4'; g.font = 'bold 74px Georgia, serif'; g.textAlign = 'center'; g.fillText(n, (i + 0.5) * w, 90); g.fillStyle = '#d3a549'; g.fillRect(i * w - 2, 0, 4, 128); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 16;
  return t;
}
export default function () {
  const s = new Stage({ sky: 0.2, far: 8, env: 0.9, back: 0x0a0504, fov: 52, wide: 0.44 }), { r } = s, bowl = new Kit();
  // La cuvette : acajou verni, filet de laiton, losanges.
  const wall = [[0.222, 0.008], [0.25, 0.017], [0.29, 0.032], [0.325, 0.05], [0.338, 0.056], [0.3455, 0.061], [0.352, 0.071], [0.3535, 0.084], [0.348, 0.094], [0.352, 0.1], [0.37, 0.105], [0.41, 0.103], [0.425, 0.095], [0.43, 0.07], [0.43, -0.03]];
  bowl.add('woody:#6b2412', lathe(wall.slice().reverse(), 140));
  bowl.add('brass', new THREE.TorusGeometry(0.3495, 0.0017, 8, 160), 0, 0.0965, 0, PI / 2); bowl.add('brass', new THREE.TorusGeometry(0.411, 0.0017, 8, 160), 0, 0.1037, 0, PI / 2); bowl.add('brass', new THREE.TorusGeometry(0.2235, 0.0019, 8, 140), 0, 0.0085, 0, PI / 2);
  for (let i = 0; i < 48; i++) { const a = (i / 48) * 2 * PI; bowl.add(i % 2 ? 'woody:#2d120a' : 'gilt:#d9a748', slab(0.011, 0.0012, 0.011, 0.0004), 0.39 * Math.cos(a), 0.1046, 0.39 * Math.sin(a), 0, -a + PI / 4); }
  for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * PI + 0.2, R = 0.283, y = 0.031, q = new Kit(); q.add('silver', new THREE.OctahedronGeometry(0.0105, 0).scale(i % 2 ? 0.55 : 1.5, 0.55, i % 2 ? 1.5 : 0.55)); bowl.put(q, pose(R * Math.cos(a), y, R * Math.sin(a), 0, -a, 0.36)); }
  s.put(bowl);
  // Le cylindre : fond de case, séparations, cône de bois, tourelle.
  const wheel = new THREE.Group(), k = new Kit(); s.scene.add(wheel);
  for (let i = 0; i < N; i++) {
    const a = i * STEP, gold = i < 3 || i > N - 3, q = new Kit(), n = ORDER[i], f = new THREE.Shape(); f.absarc(0, 0, 0.2215, -STEP / 2, STEP / 2, false); f.absarc(0, 0, 0.158, STEP / 2, -STEP / 2, true);
    q.add(gold ? 'gilt:#f0bb52' : n === 0 ? '#1b6a3c .3' : RED.has(n) ? '#98161a .28' : '#111012 .28', cut(f, 0.003, 0.0004), 0, -0.006, 0, -PI / 2);
    k.put(q, pose(0, 0, 0, 0, -a)); const b = a + STEP / 2;
    k.add('brass', slab(0.062, 0.014, 0.0022, 0.0009), 0.19 * Math.cos(b), 0.0035, 0.19 * Math.sin(b), 0, -b);
  }
  k.add('brass', lathe([[0.1565, -0.006], [0.1565, 0.011], [0.158, 0.0125], [0.16, 0.011], [0.16, -0.006]], 120));
  k.add('woody:#7c2c15', lathe([[0.1185, 0.0215], [0.1, 0.027], [0.07, 0.035], [0.04, 0.043], [0.026, 0.05]].reverse().map(([x, y]) => [x, y]).reverse(), 100));
  for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * PI; k.add('gilt:#d9a748', slab(0.07, 0.0016, 0.0022, 0.0006), 0.078 * Math.cos(a), 0.0335, 0.078 * Math.sin(a), 0, -a, -0.225); }
  k.add('brass', lathe([[0.03, 0.044], [0.0315, 0.052], [0.02, 0.058], [0.0125, 0.066], [0.0115, 0.085], [0.017, 0.092], [0.0185, 0.099], [0.013, 0.106], [0.0075, 0.112], [0.0095, 0.119], [0.0085, 0.127], [0, 0.132]], 44));
  for (let i = 0; i < 4; i++) { const a = (i / 4) * 2 * PI; k.add('brass', tube([[0.012 * Math.cos(a), 0.095, 0.012 * Math.sin(a)], [0.045 * Math.cos(a), 0.0925, 0.045 * Math.sin(a)]], 0.0034, 4, 10)); k.add('brass', new THREE.SphereGeometry(0.0078, 20, 14), 0.05 * Math.cos(a), 0.0925, 0.05 * Math.sin(a)); }
  s.put(k, wheel);
  const ring = new THREE.RingGeometry(0.1185, 0.158, 148, 1).rotateX(-PI / 2), uv = ring.attributes.uv, rp = ring.attributes.position;
  for (let i = 0; i < uv.count; i++) { const a = Math.atan2(rp.getZ(i), rp.getX(i)), j = i % 149; uv.setXY(i, j / 148 * 1 + 0, Math.hypot(rp.getX(i), rp.getZ(i)) > 0.14 ? 1 : 0); uv.setX(i, 0.5 / N + (j < 148 ? ((((-(j / 148)) % 1) + 1) % 1) || (j ? 0 : 1) : 0)); rp.setY(i, Math.hypot(rp.getX(i), rp.getZ(i)) > 0.14 ? 0.0125 : 0.0215); void a; }
  ring.computeVertexNormals();
  const glaze = new THREE.MeshPhysicalNodeMaterial({ map: crown(), roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.1, side: THREE.DoubleSide });
  s.mesh(ring, glaze, wheel, { receiveShadow: true });
  const gold = [-2, -1, 0, 1, 2].map((i) => { const h = s.halo([1, 0.72, 0.28], 0.07, 2, wheel), a = i * STEP; h.h.position.set(0.19 * Math.cos(a), 0.016, 0.19 * Math.sin(a)); h.h.rotation.x = -PI / 2; return h; }), beam = s.point(0xffc35a, 0.5, 1.4);
  // Le salon derrière : lustre, appliques, tentures.
  const room = new Kit(); for (let i = 0; i < 30; i++) { const a = (i / 30) * 2 * PI; room.add(i % 5 === 2 ? 'gilt:#b98a3a' : 'cloth:#4a0f12', new THREE.CylinderGeometry(0.16, 0.18, 2.4, 14), 2.3 * Math.cos(a), 0.7, 2.3 * Math.sin(a)); } room.add('cloth:#123d2a', disc(2.4, 0.02, 60), 0, -0.05, 0); s.put(room, s.scene, { cast: false });
  const bulb = new THREE.InstancedMesh(new THREE.SphereGeometry(0.02, 10, 8), s.lit(0xffc77a, 6), 76), M = new THREE.Matrix4();
  for (let i = 0; i < 76; i++) { const tier = i < 40 ? 0 : i < 64 ? 1 : 2, n = [40, 24, 12][tier], a = (i / n) * 2 * PI, R = [0.62, 0.42, 0.2][tier]; bulb.setMatrixAt(i, M.makeTranslation(R * Math.cos(a), 1.35 + 0.16 * tier, R * Math.sin(a))); } bulb.frustumCulled = false; s.scene.add(bulb);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 2 * PI, h = s.halo([1, 0.7, 0.36], 0.55, 2.4); h.h.position.set(2.05 * Math.cos(a), 0.62, 2.05 * Math.sin(a)); h.h.lookAt(0, 0.3, 0); h.level.value = 0.9; }
  s.spot(0xffdfae, { at: [0.25, 1.25, 0.2], to: [0, 0, 0], power: 3.4, angle: 0.5, far: 3, decay: 0.8 }); s.ambient(0xffd9a8, 0x3a1410, 0.5);
  void r;
  let eye = null;
  return {
    stage: s,
    set(m, dt, fresh) {
      const dn = m.down, R = dn < 1 ? TOP - RADIUS - 0.002 - (TOP - LOW - RADIUS) * ease(dn) : LOW - 0.022, lift = dn > 0 && dn < 1 ? 0.014 * Math.abs(Math.sin(dn * PI * 3)) * (1 - dn) : 0, y = dn < 1 ? 0.0755 - 0.066 * ease(dn) ** 0.9 + lift : 0.0115 + (m.landed ? 0.01 * Math.abs(Math.sin((m.t - m.landed.at) * 22)) * Math.exp(-(m.t - m.landed.at) * 9) : 0);
      s.ball.position.set(R * Math.cos(m.a), y, R * Math.sin(m.a));
      wheel.rotation.y = -m.b;
      const spin = m.a - 0.0;
      if (fresh || eye === null) eye = spin;
      let gap = spin - eye; gap = Math.atan2(Math.sin(gap), Math.cos(gap)); eye += gap * (1 - Math.exp(-dt * 14));
      const good = m.t - m.goodAt, won = m.won ? ease(m.since / 0.5) : 0, low = m.mode === 'perdu' ? 0.15 : 1;
      gold.forEach((h, i) => { h.level.value = low * (0.3 + 0.06 * Math.sin(m.t * 5 + i) + 1.3 * Math.exp(-good * 3) + 1.4 * won); });
      beam.position.set(0.19 * Math.cos(m.b), 0.05, 0.19 * Math.sin(m.b)); beam.intensity = low * (0.025 + 0.1 * Math.exp(-good * 3) + 0.14 * won);
      // L'œil suit la bille de derrière, par-dessus la corniche : la case d'or arrive en face.
      const a = eye - 0.72, q = 0.425 - 0.05 * won, b = eye + 0.3;
      s.look(q * Math.cos(a), 0.17 - 0.03 * won, q * Math.sin(a), 0.2 * Math.cos(b), 0.016, 0.2 * Math.sin(b), 0.06);
    },
  };
}
