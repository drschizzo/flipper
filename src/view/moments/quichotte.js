// La charge : au galop sur la plaine, lance au poing, contre trois moulins dont une aile tend un écu en travers du chemin.
import * as THREE from 'three/webgpu';
import { uv, vec3, mix as blend, smoothstep } from 'three/tsl';
import { Kit, cut, disc, lathe, pose, slab, tube } from '../guts-parts.js';
import { frugal } from '../regime.js';
import { RADIUS, Stage, clamp, ease } from './stage.js';

const V = 0.62, PI = Math.PI, REACH = 0.36, ARM = 0.42, HIGH = 0.13, GAIN = 0.1;
const round = (n, put) => { for (let i = 0; i < n; i++) put((i / n) * 2 * PI, i); };
function tower(r) {
  const k = new Kit(), body = new THREE.CylinderGeometry(0.135, 0.175, 0.62, 48, 20), p = body.attributes.position;
  for (let i = 0; i < p.count; i++) { const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], a = Math.atan2(z, x), q = 1 + 0.012 * Math.sin(a * 5 + y * 11) + 0.007 * Math.sin(a * 13 - y * 31); p.setXYZ(i, x * q, y, z * q); }
  body.computeVertexNormals();
  k.add('plaster:#e6dcc4', body, 0, 0.27, 0);
  round(46, (a) => { const y = r() * 0.14, R = 0.178 - 0.065 * (y / 0.62); k.add('stone:#a08f72', slab(0.032 + 0.02 * r(), 0.017 + 0.008 * r(), 0.012, 0.004), R * Math.cos(a), y - 0.03, R * Math.sin(a), 0, -a + PI / 2); });
  k.add('woody:#3b2a1c', lathe([[0.155, 0], [0.16, 0.006], [0.12, 0.055], [0.06, 0.115], [0.01, 0.15], [0, 0.152]], 40), 0, 0.575, 0);
  for (let j = 0; j < 6; j++) round(26 - 3 * j, (a) => { const q = 0.158 - 0.024 * j; k.add(['#4a3524 .8', '#3d2b1d .8', '#574030 .8'][Math.floor(r() * 3)], slab(0.034, 0.004, 0.034, 0.001), q * Math.cos(a), 0.586 + 0.0205 * j + 0.0016 * r(), q * Math.sin(a), 0, -a + PI / 2, 0).valueOf(); });
  k.add('woody:#54301c', slab(0.07, 0.13, 0.012, 0.003), 0, 0.03, 0.172); k.add('woodx:#2f1f14', slab(0.086, 0.014, 0.018, 0.003), 0, 0.1, 0.172);
  for (const [a, y] of [[0.2, 0.34], [-0.5, 0.45], [0.75, 0.47]]) { const q = 0.158 - 0.065 * (y / 0.62) + 0.012; k.add('#0d0906 .9', slab(0.03, 0.038, 0.012, 0.002), q * Math.sin(a), y, q * Math.cos(a), 0, a); k.add('woodx:#3b2a1c', slab(0.04, 0.006, 0.018, 0.001), q * Math.sin(a), y + 0.022, q * Math.cos(a), 0, a); }
  return k;
}
/** Le croisillon : quatre ailes de lattes et de toile ; la première tient l'écu. */
function sails(r) {
  const k = new Kit();
  k.add('woody:#3b2a1c', disc(0.02, 0.05, 18), 0, 0, -0.02, PI / 2);
  for (let i = 0; i < 4; i++) {
    const q = new Kit(), L = i ? 0.36 : ARM;
    q.add('woodx:#4b3422', slab(L, 0.013, 0.013, 0.002), L / 2, 0, 0);
    if (i) {
      for (let j = 0; j < 11; j++) q.add('woody:#6b4d31', slab(0.005, 0.088, 0.005, 0.001), 0.075 + j * 0.027, 0.044, 0.005);
      for (const y of [0.03, 0.06, 0.086]) q.add('woodx:#6b4d31', slab(L - 0.07, 0.0045, 0.0045, 0.001), (L + 0.07) / 2 - 0.002, y, 0.009);
      const c = new THREE.PlaneGeometry(0.27, 0.078, 16, 6), p = c.attributes.position; for (let n = 0; n < p.count; n++) p.setZ(n, 0.007 * Math.sin(((p.getX(n) + 0.135) / 0.27) * PI) * Math.sin(((p.getY(n) + 0.039) / 0.078) * PI) + 0.0025 * Math.sin(p.getX(n) * 60)); c.computeVertexNormals();
      q.add('cloth:#c9b48c', c, 0.21, 0.046, 0.0125); const b = c.clone(); b.index.array.reverse(); b.computeVertexNormals(); q.add('cloth:#b09b75', b, 0.21, 0.046, 0.0122);
    }
    k.put(q, pose(0, 0, 0, 0, 0, (i * PI) / 2));
  }
  void r;
  return k;
}
function shield() {
  const k = new Kit();
  k.add('woody:#7a2b1d', lathe([[0, 0.012], [0.03, 0.0105], [0.052, 0.005], [0.056, 0.002], [0.056, 0], [0, 0]].reverse(), 44), 0, 0, 0, PI / 2);
  k.add('#c9a24a .3 1', new THREE.TorusGeometry(0.0555, 0.0042, 10, 50), 0, 0, 0.003);
  k.add('plaster:#e8ddc0', new THREE.TorusGeometry(0.035, 0.0055, 6, 44).scale(1, 1, 0.5), 0, 0, 0.0095);
  k.add('#c9a24a .3 1', lathe([[0, 0.013], [0.007, 0.011], [0.0125, 0.004], [0.0145, 0]].reverse(), 26), 0, 0, 0.011, PI / 2);
  round(12, (a) => k.add('#c9a24a .3 1', new THREE.SphereGeometry(0.0026, 8, 6), 0.046 * Math.cos(a), 0.046 * Math.sin(a), 0.0075));
  return k;
}
function lance() {
  const k = new Kit(), L = REACH + 0.06;
  k.add('woody:#8a5a34', lathe([[0.0052, 0], [0.0066, 0.03], [0.0058, 0.07], [0.0066, 0.09], [0.0036, L - 0.03], [0.0032, L - 0.03]], 18));
  k.add('#c3c7cc .22 1', lathe([[0.0038, 0], [0.0044, 0.003], [0.0075, 0.012], [0.0045, 0.028], [0, 0.046]], 16), 0, L - 0.032, 0);
  k.add('#c3c7cc .22 1', lathe([[0.006, 0], [0.017, 0.006], [0.027, 0.0045], [0.028, 0.0065], [0.016, 0.0105], [0.0062, 0.018]], 32), 0, 0.072, 0);
  for (let i = 0; i < 5; i++) k.add('#8e1d18 .5', tube(Array.from({ length: 16 }, (_, j) => { const a = (j / 15) * 2 * PI; return [0.0064 * Math.cos(a), 0.1 + i * 0.045 + (j / 15) * 0.022, 0.0064 * Math.sin(a)]; }), 0.0014, 22, 5));
  return k;
}
export default function () {
  const s = new Stage({ sky: 0.3, far: 14, env: 0.8, back: 0xe0a765, fov: 50, wide: 0.44 }), { r } = s;
  s.fog(0xb98f63, 1.8, 9);
  const dome = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide, fog: false }), h = uv().y; dome.colorNode = blend(blend(vec3(0.8, 0.46, 0.22), vec3(0.62, 0.52, 0.42), smoothstep(0.5, 0.56, h)), vec3(0.09, 0.19, 0.36), smoothstep(0.54, 0.72, h)).mul(0.72);
  const sky = s.mesh(new THREE.SphereGeometry(11, 40, 30), dome);
  // La plaine : terre, ornières, cailloux, chaumes ; elle se répète sous le galop.
  const LEN = 1.6, tile = () => {
    const k = new Kit(), g = new THREE.PlaneGeometry(7, LEN, 110, 26).rotateX(-PI / 2), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const [x, z] = [p.getX(i), p.getZ(i)], rut = Math.exp(-(((Math.abs(x) - 0.045) / 0.016) ** 2)), w = (2 * PI * z) / LEN; p.setY(i, -0.008 * rut + 0.02 * smooth(Math.abs(x), 0.16, 0.6) * (1 + Math.sin(x * 9 + Math.sin(w)) * 0.6) + 0.0035 * Math.sin(x * 47 + 2 * w) * smooth(Math.abs(x), 0.02, 0.1)); }
    g.computeVertexNormals();
    k.add('sand:#9c8260', g, 0, -RADIUS, -LEN / 2);
    for (let i = 0; i < 150; i++) { const x = (r() - 0.5) * 2.6; if (Math.abs(x) < 0.02) continue; k.add('stone:#a07c52', new THREE.DodecahedronGeometry(0.003 + 0.009 * r() ** 2, 0).scale(1.2, 0.7, 1), x, -RADIUS + 0.001 + 0.016 * smooth(Math.abs(x), 0.16, 0.6), -r() * LEN, r() * 6, r() * 6); }
    const blade = new THREE.ConeGeometry(0.0013, 0.05, 4);
    for (let i = 0; i < (frugal ? 60 : 210); i++) { const x = (r() < 0.5 ? -1 : 1) * (0.12 + 1.1 * r()), z = -r() * LEN; for (let j = 0; j < 5; j++) k.add(['#c89a45 .9', '#a97c34 .9', '#8c7a3c .9'][j % 3], blade, x + 0.01 * (r() - 0.5), 0.008, z + 0.01 * (r() - 0.5), 0.5 * (r() - 0.5), 0, 0.5 * (r() - 0.5), 0.6 + 0.8 * r()); }
    return k.merged();
  };
  const smooth = (x, a, b) => ease((x - a) / (b - a)), ground = [tile(), tile()], tiles = Array.from({ length: 6 }, (_, i) => s.put(ground[i % 2], s.scene, { cast: i < 3 }));
  const hills = new Kit(); for (let i = 0; i < 9; i++) { const g = new THREE.SphereGeometry(1, 26, 12, 0, 2 * PI, 0, PI / 2).scale(1.6 + r(), 0.3 + 0.24 * r(), 0.9); hills.add('sand:#8f6a4a', g, -6 + i * 1.5, -0.12, -6.6 - r()); } const far = s.put(hills, s.scene, { cast: false });
  const T = tower(r).merged(), W = sails(r).merged(), E = shield().merged();
  const mills = [0, 1, 2].map((i) => { const g = new THREE.Group(), side = i % 2 ? -1 : 1; s.scene.add(g); s.put(T, g); const rotor = new THREE.Group(); rotor.position.set(0, HIGH + 0.0, 0.205); g.add(rotor); s.put(W, rotor); const e = new THREE.Group(); s.put(E, e); rotor.add(e); e.position.set(ARM, 0, 0.012); g.position.x = side * ARM; g.rotation.y = 0; if (side > 0) rotor.scale.x = -1; return { g, rotor, e, side, off: 0 }; });
  // Le cavalier : une selle d'osier et de cuir qui porte la bille, l'écu au bras, la lance.
  const rider = new THREE.Group(); s.scene.add(rider);
  const seat = new Kit(); seat.add('cloth:#6b3a22', lathe([[0.006, 0], [0.019, 0.002], [0.0225, 0.008], [0.021, 0.0105], [0.0165, 0.0065], [0.006, 0.0035]], 34), 0, -RADIUS - 0.0055, 0); for (let i = 0; i < 20; i++) { const a = (i / 20) * 2 * PI; seat.add('#c9a24a .3 1', new THREE.SphereGeometry(0.0011, 6, 5), 0.0222 * Math.cos(a), -RADIUS + 0.0028, 0.0222 * Math.sin(a)); }
  for (const e of [-1, 1]) { seat.add('woodz:#6b4528', slab(0.006, 0.006, 0.075, 0.002), e * 0.017, -RADIUS - 0.006, -0.004); seat.add('woody:#54351f', new THREE.TorusGeometry(0.0135, 0.0022, 8, 30), e * 0.025, -RADIUS - 0.0065, 0.02, 0, PI / 2); seat.add('cast:#77716b', new THREE.TorusGeometry(0.0155, 0.0011, 6, 30), e * 0.025, -RADIUS - 0.0065, 0.02, 0, PI / 2); for (let i = 0; i < 4; i++) seat.add('woody:#54351f', slab(0.002, 0.027, 0.002, 0.0006), e * 0.025, -RADIUS - 0.0065, 0.02, (i * PI) / 4); }
  s.put(seat, rider);
  const pole = new THREE.Group(); rider.add(pole); pole.position.set(0.026, 0.004, 0.02); const shaft = s.put(lance(), pole); shaft.rotation.x = -PI / 2;
  const sun = s.sun(0xffc98a, 3.6, [-0.75, 0.5, -0.1], 0.7), fill = s.ambient(0x8fb0dc, 0x8a6444, 1.0); void fill;
  const puff = Array.from({ length: 14 }, () => s.halo([0.95, 0.72, 0.45], 0.1, 1.6)), chips = s.put((() => { const k = new Kit(); k.add('woody:#a8713f', slab(0.03, 0.004, 0.004, 0.001)); return k; })(), s.scene); chips.visible = false;
  let lean = 0;
  return {
    stage: s,
    set(m, dt, fresh) {
      if (fresh) { lean = m.y; for (const q of mills) q.off = 0; }
      const d = V * m.t, z = -d, gallop = m.t * 2 * PI * 2.1, bob = 0.005 * Math.abs(Math.sin(gallop / 2)), hit = m.struck ? m.t - m.struck.at : 9, kick = hit < 0.6 ? Math.exp(-hit * 7) : 0;
      lean += (m.y - lean) * (1 - Math.exp(-dt * 22));
      rider.position.set(0, bob, z + 0.016 * kick); rider.rotation.x = 0.03 * Math.sin(gallop);
      s.ball.position.set(0, bob + 0.001, z + 0.016 * kick);
      pole.rotation.set(Math.atan2(HIGH + lean * GAIN - 0.01, REACH) + 0.25 * kick * (m.struck?.hit ? 1 : 0.2), 0.072, 0);
      const T0 = m.struck ? m.struck.at : m.at, first = m.at - m.pass * m.o.span; void T0;
      mills.forEach((q, i) => {
        const at = first + i * m.o.span, p = -V * at - REACH, past = i < m.pass, was = m.hits[i], ago = m.t - at;
        q.g.position.z = p - 0.217; q.g.position.y = 0;
        // L'aile qui tient l'écu monte et descend ; touchée, elle part en tournant.
        const goal = m.goal(past ? at : m.t) * GAIN, a = Math.asin(clamp(goal / ARM, -0.9, 0.9));
        const spin = past ? (was ? 5.2 * (1 - Math.exp(-ago * 2.2)) + 0.6 * ago : 0.35 * (1 - Math.exp(-ago * 3))) : 0;
        q.rotor.rotation.z = (q.side > 0 ? -1 : 1) * (a + spin);
        q.e.rotation.z = -q.rotor.rotation.z * (q.side > 0 ? -1 : 1);
        q.g.visible = p < z + 0.5 && p > z - 5;
      });
      const n = Math.floor((d - 0.5) / LEN); tiles.forEach((q, i) => { q.position.z = -(n + ((((i - n) % 6) + 6) % 6)) * LEN; });
      far.position.z = z; sky.position.set(0, 0, z); sun.position.set(-0.75, 0.5, z - 0.5); sun.target.position.set(0, 0, z - 0.4);
      puff.forEach((q, i) => { const k = (m.t * 1.3 + i / 14) % 1; q.h.position.set(0.05 * Math.sin(i * 7), -0.004 + 0.03 * k, z + 0.02 + 0.3 * k); q.h.scale.setScalar(0.03 + 0.12 * k); q.level.value = 0.09 * (1 - k) * Math.min(1, k * 8); });
      s.look(0.055 - 0.02 * kick, 0.105 + bob * 0.6, z + 0.3, 0.008, 0.092, z - 0.5, 0.012 * Math.sin(gallop / 2));
    },
  };
}
