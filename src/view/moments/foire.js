// Le train fantôme : un wagon à tampons roule dans le noir, les épouvantails jaillissent des deux côtés, et l'on riposte.
import * as THREE from 'three/webgpu';
import { Kit, cut, disc, lathe, plate, pose, screw, slab, spring, tube } from '../guts-parts.js';
import { Stage, clamp, ease } from './stage.js';

const V = 0.5, HALF = 0.2, ROOF = 0.36, L = 0.4, MODS = 9, PI = Math.PI; // (m/s) ; demi-largeur, plafond, pas du tunnel
const plankTint = ['#5b4632', '#4a3a2c', '#64503a', '#3f342b', '#574030'];

function bay(r) {
  const k = new Kit();
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) k.add(`woody:${plankTint[Math.floor(r() * 5)]}`, slab(0.008, 0.3 + 0.1 * r(), 0.088, 0.0014), s * (HALF + 0.006 + 0.003 * r()), 0.17, -(0.06 + i * 0.097 + 0.004 * r()), 0, 0, 0.012 * (r() - 0.5));
    k.add('woody:#35271c', slab(0.022, 0.4, 0.022, 0.003), s * (HALF - 0.008), 0.18, 0);
    for (const y of [0.08, 0.27]) k.put(screw(), pose(s * (HALF - 0.02), y, 0, 0, 0, s * PI / 2));
    k.add('woodz:#3c2c1f', slab(0.016, 0.02, L * 0.98, 0.002), s * (HALF - 0.004), 0.055, -L / 2);
    k.add('woodx:#35271c', slab(0.085, 0.018, 0.018, 0.002), s * (HALF - 0.045), ROOF - 0.045, 0, 0, 0, -s * 0.78);
  }
  k.add('woodx:#35271c', slab(2 * HALF + 0.02, 0.024, 0.024, 0.003), 0, ROOF, 0);
  for (let i = 0; i < 4; i++) k.add(`woodx:${plankTint[Math.floor(r() * 5)]}`, slab(2 * HALF + 0.02, 0.006, 0.092, 0.0014), 0, ROOF + 0.02 + 0.003 * r(), -(0.05 + i * 0.1), 0.02 * (r() - 0.5));
  for (let i = 0; i < 4; i++) k.add('woodx:#463526', slab(0.17, 0.011, 0.03, 0.002), 0.006 * (r() - 0.5), -0.0285, -(0.05 + 0.1 * i), 0, 0.05 * (r() - 0.5));
  for (const s of [-1, 1]) {
    const rail = new THREE.Shape([[-0.0055, 0], [0.0055, 0], [0.0055, 0.0016], [0.0012, 0.003], [0.0012, 0.009], [0.0034, 0.0105], [0.0034, 0.0135], [-0.0034, 0.0135], [-0.0034, 0.0105], [-0.0012, 0.009], [-0.0012, 0.003], [-0.0055, 0.0016]].map((p) => new THREE.Vector2(...p)));
    k.add('cast:#8f8a84', cut(rail, L, 0.0002), s * 0.05, -0.0235, -L);
    k.add('steel', slab(0.0042, 0.0006, L, 0.0002), s * 0.05, -0.0098, -L / 2);
    for (let i = 0; i < 4; i++) for (const e of [-1, 1]) k.add('iron', disc(0.0024, 0.0022, 7), s * 0.05 + e * 0.008, -0.023, -(0.05 + 0.1 * i));
  }
  k.add('sand:#3a3029', slab(2 * HALF + 0.04, 0.02, L, 0.001), 0, -0.043, -L / 2);
  for (let i = 0; i < 70; i++) k.add('stone:#4d443c', new THREE.DodecahedronGeometry(0.003 + 0.006 * r(), 0).scale(1, 0.7, 1.2), (r() * 2 - 1) * HALF * 0.95, -0.031, -r() * L, r() * 6, r() * 6);
  // Une douille, son fil, et des toiles d'araignée.
  k.add('black', lathe([[0.001, 0.016], [0.006, 0.014], [0.0075, 0.004], [0.0075, 0]], 14), -0.13, ROOF - 0.045, -0.2);
  k.add('black', tube([[-0.13, ROOF - 0.03, -0.2], [-0.12, ROOF - 0.012, -0.24], [-0.17, ROOF - 0.006, -0.3], [-0.19, ROOF - 0.012, -L]], 0.0014, 16, 6), 0, 0, 0);
  for (let i = 0; i < 9; i++) { const a = (i / 8) * PI / 2; k.add('#8d8a86 .9', tube([[HALF - 0.02, ROOF - 0.02, -0.012], [HALF - 0.02 - 0.05 * Math.cos(a), ROOF - 0.02 - 0.05 * Math.sin(a), -0.02], [HALF - 0.02 - 0.095 * Math.cos(a), ROOF - 0.02 - 0.095 * Math.sin(a), -0.012]], 0.00025, 6, 3)); }
  for (const q of [0.03, 0.055, 0.08]) k.add('#8d8a86 .9', tube(Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * PI / 2, w = q * (i % 2 ? 0.93 : 1); return [HALF - 0.02 - w * Math.cos(a), ROOF - 0.02 - w * Math.sin(a), -0.017]; }), 0.0002, 24, 3));
  return k;
}
/** Le wagon : tôle laquée, filets de laiton, tampons de cuir sur ressort. */
function wagon() {
  const k = new Kit(), s = new THREE.Shape();
  s.moveTo(-0.05, 0); s.lineTo(0.045, 0); s.bezierCurveTo(0.075, 0.004, 0.08, 0.03, 0.058, 0.034); s.bezierCurveTo(0.03, 0.036, 0.022, 0.02, 0, 0.021); s.bezierCurveTo(-0.018, 0.022, -0.026, 0.034, -0.04, 0.04); s.bezierCurveTo(-0.06, 0.044, -0.064, 0.006, -0.05, 0);
  for (const e of [-1, 1]) {
    k.add('#8e1519 .2', cut(s, 0.005, 0.0012), e * 0.036 - 0.0025, 0, 0, 0, PI / 2);
    k.add('brass', tube([[0.05, 0.0295], [0.03, 0.031], [0.012, 0.0225], [-0.006, 0.0215], [-0.024, 0.031], [-0.043, 0.041]].map(([z, y]) => [e * 0.0362, y, -z]), 0.0016, 30, 8));
    k.add('#e7c25c .3 .2', tube([[0.05, 0.012], [0.02, 0.008], [-0.02, 0.008], [-0.045, 0.014]].map(([z, y]) => [e * 0.0398, y, -z]), 0.0009, 20, 6));
    for (const z of [-0.032, 0.032]) { k.add('cast:#6f6a66', disc(0.012, 0.005, 26), e * 0.05 + (e > 0 ? 0 : 0.005) - 0.0025, -0.001, z, 0, 0, PI / 2); k.add('steel', disc(0.0042, 0.008, 16), e * 0.055, -0.001, z, 0, 0, PI / 2); }
  }
  k.add('#4f0c10 .35', slab(0.07, 0.004, 0.095, 0.001), 0, 0.002, 0);
  k.add('cloth:#5d1216', slab(0.066, 0.006, 0.07, 0.0025), 0, 0.0065, 0.004);
  k.add('#8e1519 .2', lathe([[0, 0.034], [0.014, 0.033], [0.027, 0.026], [0.034, 0.014], [0.036, 0]].reverse(), 30), 0, 0.001, -0.046, -0.2);
  k.add('brass', lathe([[0.0105, 0], [0.0125, 0.002], [0.0125, 0.01], [0.0108, 0.0115], [0.0095, 0.009]], 26), 0, 0.028, -0.066, -PI / 2);
  k.add('cloth:#5d1216', slab(0.066, 0.018, 0.008, 0.0035), 0, 0.012, 0.05, -0.16);
  return k;
}
function buffer(s) {
  const k = new Kit();
  k.add('steel', spring(0.0052, 0.0009, 0.03, 6), 0, 0, 0, 0, 0, -s * PI / 2);
  k.add('brass', disc(0.0024, 0.032, 12), 0, 0, 0, 0, 0, -s * PI / 2);
  k.add('fibre', lathe([[0, 0.014], [0.007, 0.0132], [0.0125, 0.009], [0.0135, 0.0045], [0.011, 0], [0, 0]].reverse(), 26), s * 0.03, 0, 0, 0, 0, -s * PI / 2);
  k.add('brass', lathe([[0.0112, 0], [0.0142, 0.0016], [0.0142, 0.0036], [0.0136, 0.0046]], 26), s * 0.03, 0, 0, 0, 0, -s * PI / 2);
  return k;
}
const skull = (k, y, tint = '#cfc1a0') => {
  const g = new THREE.SphereGeometry(0.026, 30, 22), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { let [x, h, z] = [p.getX(i), p.getY(i), p.getZ(i)]; const low = clamp(-h / 0.026, 0, 1); x *= 1 - 0.42 * low; z *= h < 0 ? 1 - 0.1 * low : 1.06; h *= h < 0 ? 1.18 : 0.96; for (const s of [-1, 1]) { const d = Math.hypot(x - s * 0.0095, h + 0.001); if (z > 0) z -= 0.0105 * Math.exp(-((d / 0.0062) ** 4)); } if (z > 0) z -= 0.005 * Math.exp(-(((Math.hypot(x * 1.6, h + 0.0125)) / 0.0045) ** 4)); p.setXYZ(i, x, h, z); }
  g.computeVertexNormals();
  k.add(`plaster:${tint}`, g, 0, y, 0);
  for (let i = -3; i <= 3; i++) for (const d of [0, 1]) k.add('#d8ccaa .4', slab(0.0034, 0.0058, 0.003, 0.0011), i * 0.0036, y - 0.0235 - 0.0068 * d, 0.0165 - 0.0009 * i * i, 0.1);
  k.add(`plaster:${tint}`, new THREE.TorusGeometry(0.0145, 0.0042, 8, 20, PI), 0, y - 0.0275, 0.003, PI / 2 + 0.15, 0, 0);
};
/** Trois épouvantails de bois et d'étoffe, montés sur leur bras articulé. */
function spook(kind) {
  const k = new Kit();
  if (kind === 0) { // le squelette au haut-de-forme
    skull(k, 0.155);
    k.add('#17130f .45', lathe([[0, 0.05], [0.019, 0.05], [0.0195, 0.048], [0.0175, 0.006], [0.018, 0.002], [0.032, 0.0035], [0.033, 0.0012], [0.03, 0], [0, 0]].reverse(), 30), 0, 0.172, -0.002, -0.14, 0, 0.1);
    k.add('red', lathe([[0.0182, 0.004], [0.0186, 0.012], [0.0184, 0.012]], 30), 0, 0.172, -0.002, -0.14, 0, 0.1);
    for (let i = 0; i < 9; i++) k.add('plaster:#c9bb98', disc(0.0045, 0.0062, 12), 0, 0.055 + i * 0.0083, 0);
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) k.add('plaster:#c9bb98', tube([[0, 0.112 - i * 0.0095, -0.002], [s * 0.021, 0.111 - i * 0.0098, 0.004], [s * (0.024 - 0.0012 * i), 0.1055 - i * 0.0098, 0.015], [s * 0.006, 0.1005 - i * 0.0098, 0.022]], 0.0021, 18, 7));
    for (const s of [-1, 1]) k.add('plaster:#c9bb98', tube([[s * 0.022, 0.116, 0], [s * 0.048, 0.1, 0.02], [s * 0.04, 0.13, 0.055]], 0.0033, 16, 8)), [-1, 0, 1].forEach((i) => k.add('plaster:#c9bb98', tube([[s * 0.04, 0.13, 0.055], [s * 0.04 + i * 0.006, 0.142, 0.064], [s * 0.038 + i * 0.008, 0.139, 0.076]], 0.0015, 8, 6)));
  } else if (kind === 1) { // le drap
    const pts = [[0.085, 0], [0.076, 0.035], [0.06, 0.08], [0.046, 0.115], [0.036, 0.14], [0.031, 0.165], [0.024, 0.185], [0.012, 0.197], [0, 0.2]], g = lathe(pts, 72), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], a = Math.atan2(z, x), low = clamp(1 - y / 0.15, 0, 1), f = 1 + low * (0.15 * Math.sin(a * 9) + 0.07 * Math.sin(a * 17 + 1)); p.setXYZ(i, x * f, y + low * 0.012 * Math.sin(a * 5), z * f * 0.8); }
    g.computeVertexNormals();
    k.add('cloth:#c4bda8', g, 0, 0.0, 0);
    for (const s of [-1, 1]) k.add('#050505 .9', new THREE.SphereGeometry(0.0085, 16, 12).scale(0.8, 1.25, 0.35), s * 0.0115, 0.158, 0.0245), k.add('cloth:#c4bda8', tube([[s * 0.03, 0.125, 0.01], [s * 0.052, 0.12, 0.035], [s * 0.045, 0.132, 0.07]], 0.0115, 16, 12));
    k.add('#050505 .9', new THREE.SphereGeometry(0.009, 16, 12).scale(0.8, 1.6, 0.35), 0, 0.131, 0.031);
  } else { // le diable de la boîte à ressort
    const g = new THREE.SphereGeometry(0.03, 30, 22).scale(0.92, 1.08, 0.95);
    k.add('plaster:#9c2118', g, 0, 0.15, 0);
    k.add('plaster:#9c2118', new THREE.ConeGeometry(0.0065, 0.03, 14), 0, 0.146, 0.037, PI / 2 + 0.35);
    for (const s of [-1, 1]) { k.add('#e8dfc4 .3', new THREE.SphereGeometry(0.0078, 16, 12), s * 0.0115, 0.1565, 0.0225); k.add('#0a0805 .2', new THREE.SphereGeometry(0.0038, 12, 8), s * 0.0108, 0.156, 0.0292); k.add('#120c0a .8', tube([[s * 0.003, 0.163, 0.029], [s * 0.012, 0.17, 0.0265], [s * 0.022, 0.1725, 0.019]], 0.002, 10, 6)); k.add('#c9a24e .35 .3', tube([[s * 0.014, 0.176, 0], [s * 0.026, 0.19, 0], [s * 0.026, 0.208, 0.006]], 0.0042, 14, 9)); }
    k.add('#120303 .5', new THREE.TorusGeometry(0.0155, 0.0032, 8, 22, PI), 0, 0.1435, 0.0215, -0.35, 0, PI);
    for (let i = -3; i <= 3; i++) k.add('#e8dfc4 .35', slab(0.0034, 0.0052, 0.002, 0.0006), i * 0.0038, 0.1295 + 0.0011 * i * i, 0.0265 - 0.0008 * i * i);
    k.add('cloth:#caa23a', lathe([[0, 0.124], [0.018, 0.12], [0.046, 0.112], [0.05, 0.107], [0.02, 0.11], [0, 0.108]].reverse(), 24), 0, 0, 0);
    k.add('steel', spring(0.02, 0.0018, 0.108, 7), 0, 0, 0);
  }
  return k;
}
/** Le bras en ciseaux qui le pousse. */
function arm() {
  const k = new Kit();
  for (let i = 0; i < 4; i++) for (const e of [-1, 1]) k.add('woodx:#8a6a44', slab(0.055, 0.007, 0.004, 0.001), -0.02 - i * 0.034, 0.03, e * 0.0028, 0, 0, e * 0.72), k.add('brass', disc(0.0022, 0.012, 9), -0.02 - i * 0.034, 0.03, -0.006, PI / 2);
  return k;
}

export default function () {
  const s = new Stage({ sky: 0.06, far: 6, env: 0.9, back: 0x020202 }), r = s.r, bays = [0, 1, 2].map(() => bay(r).merged());
  s.fog(0x040303, 0.7, 2.9);
  s.ambient(0x8a7a9a, 0x5a4030, 0.16);
  const mods = Array.from({ length: MODS }, (_, i) => s.put(bays[i % 3], s.scene, { cast: i < 8 }));
  const bulbs = Array.from({ length: 3 }, () => ({ l: s.point(0xff9a48, 1.1, 1.7), h: s.halo([1, 0.52, 0.2], 0.16), b: s.mesh(new THREE.SphereGeometry(0.0095, 16, 12), s.lit(0xffa850, 7)) }));
  const car = new THREE.Group();
  s.scene.add(car);
  s.put(wagon(), car);
  const arms = [-1, 1].map((e) => { const g = s.put(buffer(e), car); g.position.set(e * 0.034, 0.017, -0.012); return g; });
  const kits = [0, 1, 2].map((i) => spook(i).merged()), lever = arm().merged(), SPOTS = [[0.0095, 0.154, 0.0135], [0.0115, 0.158, 0.027], [0.0108, 0.156, 0.03]];
  const eyeGlow = [[1, 0.16, 0.05], [0.35, 1, 0.5], [1, 0.75, 0.1]];
  const ghosts = Array.from({ length: 10 }, (_, i) => {
    const g = new THREE.Group(), kind = i % 3, tilt = new THREE.Group(), [x, y, z] = SPOTS[kind];
    s.put(kits[kind], tilt); s.put(lever, g).rotation.y = 0;
    g.add(tilt); s.scene.add(g);
    return { g, tilt, eyes: [-1, 1].map((e) => { const h = s.halo(eyeGlow[kind], 0.034, 2, tilt); h.h.position.set(e * x, y, z + 0.004); return h; }) };
  });
  const lamp = s.spot(0xffd9a0, { power: 1.4, angle: 0.85, far: 3.4, decay: 0.8 }), front = s.halo([1, 0.8, 0.5], 0.09), flash = s.point(0xffe6b8, 0.7);
  // La sortie : deux vantaux peints, et la lumière de la foire derrière.
  const gates = [-1, 1].map((e) => { const k = new Kit(); k.add('plaster:#7d1a17', slab(HALF, 0.4, 0.01, 0.002), -e * HALF / 2, 0.16, 0); for (let i = 0; i < 5; i++) k.add('gilt:#e0ab48', slab(HALF * 0.9, 0.007, 0.004, 0.001), -e * HALF / 2, 0.01 + 0.08 * i, 0.007); k.add('gilt:#e0ab48', new THREE.TorusGeometry(0.05, 0.004, 8, 30), -e * HALF / 2, 0.17, 0.006); const g = s.put(k); return g; });
  const day = new THREE.Group(), out = s.point(0xffc27a, 2.4, 1), bulb = new THREE.InstancedMesh(new THREE.SphereGeometry(0.006, 8, 6), s.lit(0xffb765, 6), 132);
  s.scene.add(day); day.add(new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), s.lit(0x1a1e46, 0.5)), bulb);
  for (let i = 0; i < 132; i++) { const a = (i / 48) * 2 * PI, spoke = i - 48, q = i < 48 ? 0.34 : 0.05 + 0.041 * (spoke % 7), b = i < 48 ? a : (Math.floor(spoke / 7) / 12) * 2 * PI; bulb.setMatrixAt(i, pose(q * Math.cos(b), 0.16 + q * Math.sin(b), 0.1)); }
  let jolt = 0, way = 0, cam = [0, 0.1];
  return {
    stage: s,
    set(m, dt, fresh) {
      const d = V * m.t, z = -d, hitAgo = m.t - m.goodAt, missAgo = m.t - m.badAt;
      if (fresh) (jolt = 0), (way = 0);
      way += ((hitAgo < 0.25 ? (m.side ? 1 : -1) * 0.5 : 0) - way) * (1 - Math.exp(-dt * 12));
      jolt = missAgo < 0.6 ? Math.exp(-missAgo * 7) * Math.sin(missAgo * 46) : 0;
      const rattle = 0.0007 * Math.sin(m.t * 31) + 0.0005 * Math.sin(m.t * 47);
      car.position.set(0.006 * jolt + 0.004 * way, rattle, z);
      car.rotation.set(0, 0, -0.07 * way + 0.12 * jolt);
      s.ball.position.set(car.position.x + 0.006 * way + 0.004 * jolt, 0.023 + rattle, z + 0.006);
      const first = Math.floor((d - 0.6) / L);
      mods.forEach((q, i) => { const n = first + ((((i - first) % MODS) + MODS) % MODS); q.position.z = -n * L; });
      bulbs.forEach((b, i) => { const step = 2 * L, n = Math.floor((d - 0.2) / step), at = n + ((((i - n) % 3) + 3) % 3), q = -at * step - 0.2, buzz = Math.sin(m.t * 40 + at * 9) > 0.93 || (missAgo < 0.5 && Math.sin(m.t * 90) > 0) ? 0.25 : 1; b.l.position.set(-0.115, ROOF - 0.07, q); b.b.position.set(-0.13, ROOF - 0.052, q); b.h.h.position.copy(b.b.position); b.l.intensity = 0.15 * buzz; b.b.material.level.value = 7 * buzz; b.h.level.value = 0.5 * buzz; });
      arms.forEach((g, i) => { const k = hitAgo < 0.3 && m.side === i ? Math.sin(Math.PI * Math.min(1, hitAgo / 0.26)) : missAgo < 0.3 && m.side === i && m.held[i] ? 0.6 * Math.sin(Math.PI * Math.min(1, missAgo / 0.26)) : 0; g.scale.x = 0.55 + 1.15 * k; });
      // Les épouvantails : l'œil s'allume dans le noir, puis ils se jettent.
      const near = m.marks.filter((q) => q.at > m.t - 0.9).slice(0, ghosts.length);
      for (const g of ghosts) g.g.visible = false;
      for (const q of near) {
        const g = ghosts[m.marks.indexOf(q) % ghosts.length], e = q.side ? 1 : -1, left = q.at - m.t, peek = ease((1.9 - left) / 0.5), come = 0.34 * peek + 0.66 * ease(1 - clamp((left - 0.02) / 0.38, 0, 1)), struck = q.done === true ? m.t - q.hitAt : -1;
        g.g.visible = left < 2.6;
        g.g.position.set(e * (HALF + 0.07 - 0.165 * come + (struck >= 0 ? 0.13 * ease(struck / 0.25) : 0)), 0.005 - 0.02 * (1 - come), -(V * q.at + 0.055));
        g.g.rotation.y = -e * (PI / 2) * (1 - 0.72 * come);
        g.g.rotation.set(0, e < 0 ? 0.95 - 0.5 * come : -0.95 + 0.5 * come, 0);
        g.tilt.rotation.set(0.42 * come - (struck >= 0 ? 1.25 * ease(struck / 0.2) : 0), 0, -e * (struck >= 0 ? 0.5 * ease(struck / 0.2) : 0) + 0.05 * Math.sin(m.t * 24) * come);
        for (const h of g.eyes) h.level.value = struck >= 0 ? 0 : 3.2 * ease((2 - left) / 0.5);
      }
      flash.position.set((m.side ? 1 : -1) * 0.09, 0.05, z - 0.03);
      flash.intensity = hitAgo < 0.5 ? 0.16 * Math.exp(-hitAgo * 9) : 0;
      const end = V * (m.marks.at(-1).at + 0.35) + (m.won ? 0 : 0.35), open = m.won ? ease(m.since / 0.45) : 0;
      gates.forEach((g, i) => { g.position.set((i ? 1 : -1) * HALF, 0, -end); g.rotation.y = (i ? 1 : -1) * 1.75 * open; g.visible = end - d < 3; });
      day.position.set(0, 0.02, -end - 1.5); day.visible = open > 0; bulb.rotation.z = 0;
      out.position.set(0, 0.18, -end - 0.2); out.intensity = 0.9 * open;
      cam[0] += ((m.side ? -1 : 1) * 0.012 * (hitAgo < 0.4 ? 1 : 0) - cam[0]) * (1 - Math.exp(-dt * 5));
      const dark = m.mode === 'perdu' ? 1 - 0.85 * ease(m.since / 0.4) : 1;
      lamp.position.set(car.position.x, 0.05, z - 0.07); lamp.target.position.set(0.02 * Math.sin(m.t * 0.8), 0.06, z - 0.8);
      lamp.intensity = 2.2 * dark * (missAgo < 0.4 ? 0.5 + 0.5 * Math.sign(Math.sin(missAgo * 60)) : 1);
      front.h.position.set(car.position.x, 0.035, z - 0.082); front.level.value = 0.25 * dark;
      s.look(cam[0] + 0.002 * Math.sin(m.t * 5), 0.126 + rattle, z + 0.27, 0, 0.082, z - 0.42, 0.02 * jolt);
    },
  };
}
