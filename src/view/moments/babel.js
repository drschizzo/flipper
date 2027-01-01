// Sous la grue : la bille monte sur sa pierre le long du chantier ; tant qu'elle se balance, le treuil n'ose pas tirer.
import * as THREE from 'three/webgpu';
import { uv, vec3, mix as blend, smoothstep } from 'three/tsl';
import { Kit, cut, disc, lathe, slab, tube } from '../guts-parts.js';
import { frugal } from '../regime.js';
import { RADIUS, Stage, ease } from './stage.js';

const PI = Math.PI, ROPE = 0.62, UP = 1.15, WALL = -0.62, BIG = 1.5; // corde ; montée ; mur ; rayon de la tour
/** Un étage : arcades profondes, pilastres, corniche, sur un quart de tour. */
function storey(r, H) {
  const k = new Kit(), N = 9, hue = () => ['stone:#c2a57c', 'stone:#b3956c', 'stone:#cdb38c'][Math.floor(r() * 3)];
  for (let i = -N; i <= N; i++) {
    const a = i * 0.118, put = (kind, g, x, y, z) => { const q = new THREE.Matrix4().makeRotationY(a).setPosition(BIG * Math.sin(a), 0, -BIG + BIG * Math.cos(a)), t = new THREE.Matrix4().makeTranslation(x, y, z); k.add(kind, g, q.multiply(t)); };
    const w = 0.177, s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, H); s.lineTo(-w / 2, H); s.lineTo(-w / 2, 0); const h = new THREE.Path(); h.moveTo(-0.05, 0.03); h.lineTo(0.05, 0.03); h.lineTo(0.05, H * 0.5); h.absarc(0, H * 0.5, 0.05, 0, PI); h.lineTo(-0.05, 0.03); s.holes.push(h);
    put(hue(), cut(s, 0.07, 0.003), 0, 0, -0.07);
    put('stone:#6d5a42', slab(w, H, 0.02, 0.002), 0, H / 2, -0.13); put(i % 3 === 0 ? '#1b120a .9' : 'stone:#5a4934', slab(0.05, H * 0.34, 0.01, 0.002), 0, H * 0.3, -0.118);
    put(hue(), slab(0.03, H, 0.03, 0.004), -w / 2, H / 2, 0.006); put(hue(), slab(0.042, 0.02, 0.042, 0.005), -w / 2, 0.01, 0.008); put(hue(), slab(0.042, 0.016, 0.042, 0.004), -w / 2, H - 0.04, 0.008);
    for (let j = 0; j < 7; j++) { const b = (j / 6) * PI; put(hue(), slab(0.017, 0.0225, 0.018, 0.003), 0.06 * Math.cos(b), H * 0.5 + 0.06 * Math.sin(b), 0.004); }
    put(hue(), slab(w + 0.004, 0.026, 0.06, 0.006), 0, H - 0.006, 0.014); for (let j = 0; j < 5; j++) put(hue(), slab(0.014, 0.014, 0.022, 0.002), -w / 2 + 0.02 + j * 0.036, H - 0.026, 0.02);
    if (r() < 0.4) put('bark:#5d6a3a', new THREE.SphereGeometry(0.02, 10, 7).scale(1.3, 0.5, 0.7), 0.05 * (r() - 0.5), H + 0.01, 0.03);
  }
  return k;
}
export default function () {
  const s = new Stage({ sky: 0.4, far: 30, env: 0.8, back: 0xb9c7cc, fov: 52, wide: 0.44 }), { r } = s, H = 0.34;
  s.fog(0xb6bdb4, 2.2, 15);
  const dome = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide, fog: false }), v = uv().y; dome.colorNode = blend(blend(vec3(0.66, 0.6, 0.46), vec3(0.42, 0.52, 0.55), smoothstep(0.49, 0.58, v)), vec3(0.1, 0.21, 0.35), smoothstep(0.55, 0.8, v)).mul(0.9); s.mesh(new THREE.SphereGeometry(24, 40, 30), dome);
  const two = [storey(r, H).merged(), storey(r, H).merged()]; const floors = [-3, -2, -1, 0, 1, 2, 3, 4, 5].map((i) => { const q = s.put(two[((i % 2) + 2) % 2]); q.position.set(0.0, i * H - 0.2, WALL); q.scale.setScalar(1); return q; }); void floors;
  // En bas : la ville, le port, des voiles ; tout petit.
  const low = new Kit(); low.add('sand:#8f8a66', new THREE.CircleGeometry(20, 50).rotateX(-PI / 2), 0, -3.2, 0); low.add('#37606a .2', new THREE.PlaneGeometry(14, 9).rotateX(-PI / 2), -8, -3.18, -2);
  for (let i = 0; i < (frugal ? 260 : 700); i++) { const a = r() * 2 * PI, q = 1.9 + 5 * r(), x = q * Math.cos(a), z = q * Math.sin(a) - 1, w = 0.07 + 0.07 * r(), h = 0.06 + 0.1 * r(); if (x < -3.2 && z < 2) continue; low.add(['#c9b58e .8', '#b79f78 .8', '#d8c9a8 .8'][i % 3], slab(w, h, w * 1.3, 0.004), x, -3.2 + h / 2, z, 0, a); low.add(['#8f4a2e .8', '#7c3f28 .8'][i % 2], new THREE.ConeGeometry(w * 0.86, 0.06, 4), x, -3.2 + h + 0.03, z, 0, a + PI / 4); }
  for (let i = 0; i < 12; i++) { const x = -4 - 4 * r(), z = -4 + 5 * r(); low.add('#5a3d28 .7', new THREE.SphereGeometry(0.1, 12, 6, 0, 2 * PI, PI / 2, PI / 2).scale(1.7, 0.5, 0.6), x, -3.12, z); low.add('#e6dcc0 .8', new THREE.PlaneGeometry(0.16, 0.2), x, -2.98, z, 0, 0.3); } s.put(low, s.scene, { cast: false });
  // L'échafaudage : perches liées, planches ; il encadre la montée.
  const sc = new Kit(); for (const x of [-0.27, 0.27]) for (const z of [-0.12, -0.42]) { sc.add('bark:#8a6b47', tube([[x, -1, z], [x + 0.006, 0, z], [x - 0.004, 1, z], [x, 2.2, z]], 0.011, 60, 9)); for (let y = -3; y < 8; y++) { sc.add('cloth:#b99d6a', lathe([[0.0135, -0.014], [0.0165, -0.006], [0.0165, 0.006], [0.0135, 0.014]], 14), x, y * 0.26 + 0.02, z); } }
  for (let y = -3; y < 8; y++) { const h = y * 0.26 + 0.02; for (const x of [-0.27, 0.27]) { sc.add('bark:#7c5f3e', tube([[x, h, 0.0], [x, h + 0.004, -0.56]], 0.008, 6, 8)); if (y % 2) for (let j = 0; j < 4; j++) sc.add('woodz:#9a7a50', slab(0.034, 0.008, 0.5, 0.002), x + Math.sign(x) * (0.02 + 0.037 * j), h + 0.012, -0.28, 0.008 * (r() - 0.5)); } sc.add('bark:#7c5f3e', tube([[-0.45, h - 0.01, -0.43], [0.45, h + 0.01, -0.43]], 0.007, 6, 8)); }
  s.put(sc);
  // Là-haut : la roue où l'on marche, et sa potence.
  const top = new Kit(); top.add('woodz:#5f4429', slab(0.045, 0.045, 0.85, 0.006), 0, 0, -0.33); top.add('woody:#5f4429', slab(0.04, 0.3, 0.04, 0.005), 0, -0.16, -0.34); top.add('woody:#5f4429', slab(0.03, 0.36, 0.03, 0.005), 0, -0.13, -0.2, 0.85); top.add('woodx:#4b3420', disc(0.045, 0.03, 30), 0.015, -0.05, 0, 0, 0, PI / 2); for (const e of [-1, 1]) top.add('cast:#6b6258', slab(0.006, 0.1, 0.03, 0.002), e * 0.021, -0.04, 0);
  for (const e of [-1, 1]) { top.add('woody:#7a5a36', new THREE.TorusGeometry(0.2, 0.011, 8, 50), 0.1 + e * 0.05, 0.12, -0.52, 0, PI / 2); for (let i = 0; i < 4; i++) top.add('woody:#7a5a36', slab(0.012, 0.4, 0.014, 0.002), 0.1 + e * 0.05, 0.12, -0.52, (i * PI) / 4); } for (let i = 0; i < 30; i++) { const a = (i / 30) * 2 * PI; top.add('woodx:#8a6a42', slab(0.1, 0.006, 0.02, 0.0015), 0.1, 0.12 + 0.196 * Math.cos(a), -0.52 + 0.196 * Math.sin(a), a); }
  const crane = s.put(top);
  // La charge : bloc taillé dans ses cordes, crochet, poulie.
  const load = new THREE.Group(), q = new Kit(); s.scene.add(load); const Y = -ROPE;
  q.add('stone:#cdb592', slab(0.13, 0.055, 0.1, 0.006, 3), 0, Y - RADIUS - 0.03, 0); q.add('stone:#a8906c', new THREE.TorusGeometry(0.0155, 0.004, 8, 30), 0, Y - RADIUS - 0.0025, 0, PI / 2);
  for (const x of [-0.045, 0.045]) { q.add('cloth:#a88d5a', tube([[x, Y - RADIUS - 0.0615, 0.05], [x, Y - RADIUS - 0.063, 0], [x, Y - RADIUS - 0.0615, -0.05]], 0.0045, 12, 8)); for (const z of [-0.0535, 0.0535]) q.add('cloth:#a88d5a', tube([[x, Y - RADIUS - 0.062, z * 0.95], [x, Y - RADIUS - 0.03, z], [x * 0.98, Y - RADIUS, z * 0.94], [x * 0.5, Y + 0.09, z * 0.42], [0, Y + 0.17, 0]], 0.0042, 40, 8)); }
  q.add('cast:#77706a', tube([[0, Y + 0.215, 0], [0, Y + 0.19, 0], [0.013, Y + 0.178, 0], [0.013, Y + 0.162, 0], [0, Y + 0.155, 0], [-0.012, Y + 0.164, 0]], 0.0042, 34, 9)); q.add('cloth:#b99d6a', disc(0.0052, ROPE - 0.21, 10), 0, Y + 0.21, 0); for (let i = 0; i < 40; i++) q.add('cloth:#8f7545', new THREE.TorusGeometry(0.0053, 0.0012, 4, 12), 0, Y + 0.215 + i * 0.01, 0, PI / 2 + 0.5); s.put(q, load);
  const sun = s.sun(0xffe8c4, 3.6, [-0.8, 0.9, 0.75], 0.9), fill = s.ambient(0xaec6dc, 0x9c8258, 1.25); void fill;
  const birds = Array.from({ length: 7 }, (_, i) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.05, 0.012, 0, 0, 0, 0.01, 0, 0, -0.01, 0.05, 0.012, 0, 0, 0, -0.01, 0, 0, 0.01], 3)); const b = s.mesh(g, new THREE.MeshBasicNodeMaterial({ color: 0x2c2a28, side: THREE.DoubleSide })); b.at = i; return b; });
  let y = 0;
  return {
    stage: s,
    set(m, dt, fresh) {
      const goal = UP * (m.share ** 0.9) + (m.won ? 0.12 * ease(m.since / 1) : 0); y = fresh ? goal : y + (goal - y) * (1 - Math.exp(-dt * 5));
      const fall = m.mode === 'perdu' ? ease(m.since / 0.8) : 0, a = m.x * 0.38, h = y - 0.25 * fall, bad = m.t - m.badAt, sh = bad < 0.5 ? 0.008 * Math.exp(-bad * 8) * Math.sin(bad * 60) : 0;
      load.position.set(0, h + ROPE, 0); load.rotation.set(0.03 * Math.sin(m.t * 1.7) * 1, 0.1 * Math.sin(m.t * 0.8), a);
      s.ball.position.set(ROPE * Math.sin(a) * 1, h + ROPE - ROPE * Math.cos(a), 0); s.ball.position.applyAxisAngle(new THREE.Vector3(1, 0, 0), 0); s.ball.position.z = -ROPE * Math.sin(load.rotation.x);
      crane.position.set(0, UP + ROPE + 0.16, 0);
      sun.position.set(-0.8, h + 0.9, 0.75); sun.target.position.set(0, h, -0.3);
      birds.forEach((b, i) => { const w = m.t * (0.3 + 0.03 * i) + i * 0.9; b.position.set(1.8 * Math.cos(w), h - 0.5 + 0.13 * i + 0.1 * Math.sin(w * 2), -0.4 + 1.4 * Math.sin(w) * 0.9 - 0.6); b.rotation.y = -w; b.scale.set(1, 1 + 2 * Math.sin(m.t * 9 + i * 2), 1); });
      s.look(0.11 + sh, h + 0.1, 0.4, 0.3 * ROPE * Math.sin(a) + 0.02, h + 0.045, -0.3, -a * 0.1);
    },
  };
}
