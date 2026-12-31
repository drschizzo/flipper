// Pièces mobiles de la Créature : la table et Lui, les chaînes, le levier, les arcs, les bobines, les bocaux, la roue, la Fiancée, le cerf-volant.
import * as THREE from 'three/webgpu';
import { Fn, abs, cameraPosition, dot, normalWorld, normalize, positionWorld, pow, uniform, uv, vec3, vec4 } from 'three/tsl';
import { AXIS, LANE, LEFT, X, mirror } from '../../kit/cabinet.js';
import { glassMaterial } from '../../view/materials.js';
import { V, fuse } from '../../view/geo.js';
import { signs } from '../../view/bonus.js';
import { hatchway, markers, printed } from '../../view/window.js';
import { FONT, iris } from './art.js';
import { ball, bend, cloth, cube, lathe, ringAt, rod, skins, stitch, visage } from './figures.js';
import { BRIDE, GANTRY, KITE, WHEEL } from './look.js';
import { BED, COILS, CRYPT, HEARTJAR, JARS, LEVER, MAGNET, ORB, RAMPS } from './plan.js';

const P3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), VIO = [2.6, 1.7, 7], ICE = [2.2, 3.4, 8], clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/** Arc électrique : deux rubans croisés, un cœur blanc et son halo, rebrisés vingt fois par seconde. */
function spark(stage, { n = 14, color = VIO, w = 0.0052 } = {}) {
  const g = new THREE.BufferGeometry(), idx = [], heat = uniform(0);
  for (const o of [0, 1]) for (let i = 0; i < n; i++) { const a = 2 * (i + o * (n + 1)); idx.push(a, a + 1, a + 3, a, a + 3, a + 2); }
  const pos = new Float32Array((n + 1) * 12), tex = new Float32Array((n + 1) * 8);
  for (let o = 0; o < 2; o++) for (let i = 0; i <= n; i++) { const a = 4 * (i + o * (n + 1)); tex.set([0, i / n, 1, i / n], a); }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(tex, 2)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(pos.length).fill(0.577), 3)); g.setIndex(idx);
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  m.outputNode = Fn(() => { const k = abs(uv().x.mul(2).sub(1)).oneMinus(); return vec4(vec3(...color).mul(pow(k, 2.6)).mul(0.3).add(vec3(1, 0.96, 1).mul(pow(k, 14)).mul(6)).mul(heat), 1); })();
  const mesh = stage.add(g, m);
  mesh.renderOrder = 9; mesh.visible = false;
  let next = 0;
  /** `k` : force ; `amp` : désordre ; `path` : point (0..1) → Vector3. */
  return (k, a, b, amp = 0.16, sag = 0) => {
    mesh.visible = k > 0.02;
    if (!mesh.visible) return;
    heat.value = k * (0.75 + 0.4 * Math.sin(stage.time * 91));
    if (stage.time < next) return;
    next = stage.time + 0.045;
    const d = b.clone().sub(a), L = d.length(), u = d.clone().normalize(), s = Math.abs(u.y) > 0.9 ? P3(1, 0, 0) : P3(0, 1, 0), e1 = u.clone().cross(s).normalize(), e2 = u.clone().cross(e1);
    let p = 0, q = 0;
    for (let i = 0; i <= n; i++) {
      const t = i / n, env = Math.sin(Math.PI * t) ** 0.6;
      p = p * 0.55 + (Math.random() - 0.5) * 1.2; q = q * 0.55 + (Math.random() - 0.5) * 1.2;
      const c = a.clone().addScaledVector(d, t).addScaledVector(e1, p * amp * L * env).addScaledVector(e2, q * amp * L * env); c.y += sag * env;
      for (const [o, e] of [[0, e1], [1, e2]]) { const k = 6 * (i + o * (n + 1)); pos.set([c.x - e.x * w, c.y - e.y * w, c.z - e.z * w, c.x + e.x * w, c.y + e.y * w, c.z + e.z * w], k); }
    }
    g.attributes.position.needsUpdate = true;
  };
}

/** Halo : de la lumière seule, dense au cœur, nulle au bord. */
function aura(level) {
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  m.outputNode = Fn(() => vec4(vec3(0.62, 0.4, 1).mul(pow(abs(dot(normalize(normalWorld), normalize(cameraPosition.sub(positionWorld)))), 3)).mul(level), 1))();
  return m;
}

/** Les trois organes : cire anatomique sur planchette étiquetée. */
export function face(stage, g, s) {
  if (!s.name.startsWith('organe')) return false;
  const w = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), i = s.index ?? 0, wax = (c) => stage.mat(c, { rough: 0.22 }), label = cloth(256, 48, (q, W, H) => { q.fillStyle = '#e6dcc0'; q.fillRect(0, 0, W, H); q.fillStyle = '#1a1420'; q.font = `bold 34px ${FONT}`; q.textAlign = 'center'; q.fillText(['CEREBRUM', 'MANUS', 'OCULUS'][i], W / 2, 36); });
  stage.add(new THREE.BoxGeometry(w, 0.026, 0.0034), stage.mat('#2b1a14', { rough: 0.35 }), g);
  stage.add(fuse(cube(0, 0.0125, 0.0014, w, 0.0012, 0.0016), cube(0, -0.0125, 0.0014, w, 0.0012, 0.0016)), stage.brass, g);
  stage.add(new THREE.PlaneGeometry(w * 0.72, 0.0048).translate(0, -0.0088, 0.0019), stage.mat('#fff', { rough: 0.5, map: label }), g);
  if (i === 0) {
    const pink = wax('#cf9a94'), folds = [];
    stage.add(fuse(ball(-0.0036, 0.0028, 0.0032, 0.0062, 0.95, 1, 0.75), ball(0.0036, 0.0028, 0.0032, 0.0062, 0.95, 1, 0.75), ball(0, -0.0038, 0.0024, 0.0026)), pink, g);
    for (const x of [-1, 1]) for (let q = 0; q < 6; q++) { const r = 0.0012 + q * 0.0008, a = q * 1.7; folds.push(new THREE.TorusGeometry(0.0021, 0.0007, 6, 14, 3.9).rotateZ(a).translate(x * 0.0044 + r * Math.cos(a * 2), 0.003 + r * 1.2 * Math.sin(a * 2), 0.0073 - r * 0.32)); }
    stage.add(fuse(...folds), wax('#b97a78'), g);
  } else if (i === 1) {
    const flesh = skins(stage)[1];
    stage.add(fuse(ball(0, -0.0018, 0.0034, 0.0044, 1.05, 1.05, 0.55), ...[-1.5, -0.5, 0.5, 1.5].flatMap((q) => [rod([q * 0.0021, 0.001, 0.0036], [q * 0.0029, 0.0062, 0.0052], 0.00115, 0.001, 9), rod([q * 0.0029, 0.0062, 0.0052], [q * 0.003, 0.0088 - Math.abs(q) * 0.0008, 0.0036], 0.001, 0.0007, 9), ball(q * 0.0029, 0.0062, 0.0052, 0.00108, 1, 1, 1, 9)]), rod([-0.0034, -0.0024, 0.0036], [-0.0074, 0.0012, 0.005], 0.0014, 0.0009, 9)), flesh, g);
    stage.add(stitch([[-0.0042, -0.0052, 0.0044], [0, -0.0055, 0.0062], [0.0042, -0.0052, 0.0044]], [0, 0, 1], 5, 0.0011), stage.mat('#17131a', { rough: 0.4 }), g);
  } else {
    stage.add(ball(0, 0.002, 0.0022, 0.0082, 1, 1, 0.8, 30), wax('#efe6cf'), g);
    stage.add(ball(0, 0.002, 0.0052, 0.0045, 1, 1, 0.88, 24), wax('#d3a52c'), g);
    stage.add(ball(0, 0.002, 0.0072, 0.0022, 1, 1, 1, 18), stage.mat('#07060a', { rough: 0.05 }), g);
    stage.add(fuse(...[0.4, 1.5, 2.4, 3.7, 5.2].map((a) => bend([[0.0078 * Math.cos(a), 0.002 + 0.0078 * Math.sin(a), 0.0042], [0.0066 * Math.cos(a + 0.12), 0.002 + 0.0066 * Math.sin(a + 0.12), 0.0062], [0.0052 * Math.cos(a - 0.05), 0.002 + 0.0052 * Math.sin(a - 0.05), 0.0074]], 0.00028, { sides: 5 }))), wax('#a32430'), g);
  }
  return true;
}

/** La nuit au-dessus d'Ingolstadt : nuées, tour, Alpes, la foudre. */
function night(c, W, H) {
  const s = c.createLinearGradient(0, 0, 0, H);
  for (const [t, k] of [[0, '#10122c'], [0.35, '#2a2a60'], [0.62, '#6c62b4'], [0.78, '#a99ad8'], [1, '#3a3468']]) s.addColorStop(t, k);
  c.fillStyle = s; c.fillRect(0, 0, W, H);
  let q = 11; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 90; i++) {
    const x = r() * W, y = H * (0.02 + 0.56 * r()), R = 40 + 90 * r(), g = c.createRadialGradient(x, y - R * 0.3, 0, x, y, R), dark = i % 3;
    g.addColorStop(0, dark ? 'rgba(18,18,48,.55)' : 'rgba(176,170,232,.4)'); g.addColorStop(1, 'rgba(18,18,48,0)'); c.fillStyle = g; c.fillRect(x - R, y - R, 2 * R, 2 * R);
    c.lineWidth = 1.1; for (let j = 0; j < 5; j++) { c.beginPath(); c.ellipse(x, y, R * (0.8 - j * 0.1), R * (0.42 - j * 0.05), 0, 3.4 + 0.2 * j, 5.9 - 0.2 * j); c.strokeStyle = 'rgba(214,214,250,.22)'; c.stroke(); }
  }
  const bolt = (x, y, a, n, w) => { for (let i = 0; i < n; i++) { const x1 = x + 16 * Math.cos(a) + 15 * (r() - 0.5), y1 = y + 15; for (const [k, l] of [['rgba(120,90,255,.25)', w * 6], ['rgba(190,176,255,.6)', w * 2.6], ['#fbf8ff', w]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x1, y1); c.lineWidth = l; c.lineCap = 'round'; c.strokeStyle = k; c.stroke(); } x = x1; y = y1; if (w > 1.2 && r() < 0.3) bolt(x, y, r() < 0.5 ? 0.2 : 2.9, 3 + 6 * r(), w * 0.5); } };
  bolt(W * 0.53, 0, 1.75, Math.round((H * 0.66) / 15), 3.4); bolt(W * 0.17, 0, 1.4, Math.round((H * 0.5) / 15), 2); bolt(W * 0.88, 0, 1.7, Math.round((H * 0.42) / 15), 1.8);
  const ridge = (y0, amp, k, f, snow) => { const y = (x) => H * y0 - H * amp * (Math.abs(Math.sin(x * f + y0 * 40)) ** 1.4 + 0.35 * Math.abs(Math.sin(x * f * 2.7))); c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 5) c.lineTo(x, y(x)); c.lineTo(W, H); c.fillStyle = k; c.fill(); if (snow) for (let i = 0; i < 300; i++) { const x = r() * W, a = y(x) + 2 + r() * 34; c.beginPath(); c.moveTo(x, a); c.lineTo(x + 7, a + 13); c.lineWidth = 1.5; c.strokeStyle = 'rgba(226,226,255,.45)'; c.stroke(); } };
  ridge(0.83, 0.17, '#4a4684', 0.0105, true); ridge(0.9, 0.09, '#26244c', 0.017, false);
  // La ville et la tour.
  c.fillStyle = '#0d0d1e';
  for (let i = 0; i < 46; i++) { const x = r() * W, w = 16 + 24 * r(), h = 24 + 34 * r(), y = H * 0.93; c.fillRect(x, y - h, w, h + 90); c.beginPath(); c.moveTo(x - 3, y - h); c.lineTo(x + w / 2, y - h - 18 - 14 * r()); c.lineTo(x + w + 3, y - h); c.fill(); }
  for (const [x, h] of [[0.36, 118], [0.68, 96]]) { const a = x * W, y = H * 0.93; c.fillRect(a - 9, y - h, 18, h); c.beginPath(); c.moveTo(a - 12, y - h); c.lineTo(a, y - h - 58); c.lineTo(a + 12, y - h); c.fill(); }
  c.fillRect(0, H * 0.92, W, H);
  c.fillStyle = '#ffcf72'; for (let i = 0; i < 46; i++) c.fillRect(r() * W, H * (0.87 + 0.06 * r()), 3, 5);
}

const SPOTS = [['orbite-g', 0.034, 0.672], ['labo', X(-0.175), 0.665], ['jacob', RAMPS.jacob[0][0], 0.634], ['table', BED.x, 0.676], ['levier', BED.x, 0.676], ['paratonnerre', RAMPS.paratonnerre[0][0], 0.634], ['crypte', CRYPT.x, 0.642], ['captif', HEARTJAR.x, 0.625], ['organe', 0.046, 0.495], ['orbite-d', mirror(0.034), 0.672], ['tourniquet', mirror(0.034), 0.72]];
export function live(stage) {
  const t = stage.table, { steel, brass, ivory } = stage, M = t.engine;
  const paint = (c, rough = 0.2) => stage.mat(c, { rough }), copper = stage.mat('#c4713c', { metal: true, rough: 0.2 }), iron = stage.mat('#4a4d58', { metal: true, rough: 0.38 }), ink = paint('#17131a', 0.4), wood = paint('#4a2c1c', 0.38), leather = paint('#5a3420', 0.5), china = paint('#ece4d2', 0.1), [sa, sb, sc, sd] = skins(stage);

  const w = LANE.right - LEFT - 0.004, sky = stage.panel(w, 0.265, night, { px: 1500, level: 0.5 });
  sky.mesh.position.copy(V(LEFT + 0.002 + w / 2, 1.4345, 0.1685));

  // ── La table : plateau de bois ferré, chaînes, et Lui, la poitrine ouverte
  const bed = stage.group(V(BED.x, BED.y, BED.low)), linen = paint('#cfc8b4', 0.75);
  stage.add(cube(0, -0.0022, 0, 0.068, 0.0044, 0.124), wood, bed);
  for (const x of [-1, 1]) stage.add(cube(x * 0.0345, -0.002, 0, 0.0022, 0.006, 0.126), iron, bed);
  for (const z of [-0.0625, 0.0625, -0.03, 0.03]) stage.add(cube(0, -0.0045, z, 0.071, 0.0022, 0.0045), iron, bed);
  stage.add(fuse(...[-1, 1].flatMap((x) => [-1, 1].map((z) => ringAt(x * 0.036, 0.0022, z * 0.0495, 0.0032, 0.0011, 0, 18)))), brass, bed);
  // Drap : il couvre les jambes et retombe.
  const sheet = new THREE.PlaneGeometry(0.066, 0.068, 44, 44).rotateX(-Math.PI / 2), sp = sheet.attributes.position;
  for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), z = sp.getZ(i), leg = Math.max(...[-1, 1].map((s) => 0.0118 * Math.sqrt(Math.max(0, 1 - ((x - s * 0.0095) / 0.0115) ** 2)))), out = clamp((Math.abs(x) - 0.024) / 0.009), h = Math.max(leg, 0.0035) + 0.0009 * Math.sin(x * 420 + z * 90) + 0.0008 * Math.sin(z * 330 + x * 160); sp.setY(i, h * (1 - out) + out * (0.001 + 0.0007 * Math.sin(z * 380)) + 0.0014 * Math.exp(-(((z + 0.031) / 0.003) ** 2))); }
  sheet.computeVertexNormals();
  stage.add(sheet.translate(0, 0.0006, 0.0265), linen, bed);
  for (const x of [-1, 1]) { stage.add(ball(x * 0.0095, 0.0062, 0.0585, 0.005, 0.8, 1.25, 0.62, 18), x < 0 ? sa : sc, bed); for (let q = 0; q < 5; q++) stage.add(ball(x * (0.0066 + q * 0.0016), 0.0122 - q * 0.0008, 0.0592, 0.00125 - q * 0.0001, 1, 1.2, 1, 8), x < 0 ? sa : sc, bed); }
  stage.add(bend([[-0.0335, 0.0008, 0.043], [-0.0105, 0.0142, 0.043], [0.0105, 0.0142, 0.043], [0.0335, 0.0008, 0.043]], 0.0013, { sides: 8 }), leather, bed);
  stage.add(ball(0, 0.0045, -0.03, 0.0115, 2.4, 0.62, 1.2, 26), paint('#8f8a80', 0.8), bed); stage.add(ball(0, 0.0125, -0.052, 0.0105, 1.8, 0.7, 0.9, 24), linen, bed);
  // Buste, articulé aux hanches : il se dresse quand il vit.
  const bust = stage.group(P3(0, 0.0045, 0.014), bed), add = (g, m, p = bust) => stage.add(g, m, p);
  add(ball(0, 0.0035, -0.004, 0.0165, 0.98, 0.52, 0.78, 34), sb); // ventre
  add(ball(0, 0.0015, -0.0225, 0.0208, 1.02, 0.3, 0.92, 34), sa); // dos
  for (const x of [-1, 1]) { add(ball(x * 0.0168, 0.0062, -0.0232, 0.0092, 0.62, 0.95, 1.65, 28), x < 0 ? sa : sd); add(ball(x * 0.0128, 0.0052, -0.0385, 0.0088, 1.35, 0.72, 0.62, 24), x < 0 ? sc : sa); add(bend([[x * 0.0028, 0.0105, -0.0405], [x * 0.011, 0.0118, -0.041], [x * 0.0195, 0.0088, -0.0395]], 0.0016, { sides: 9 }), sa); }
  const cage = ball(0, 0.0045, -0.0225, 0.0135, 0.95, 0.42, 1.12, 26);
  add(cage, paint('#4a0f18', 0.12));
  bust.scale.setScalar(1.22);
  // Côtes de laiton, ouvertes : on y couche le cœur (la bille).
  for (const x of [-1, 1]) for (let i = 0; i < 5; i++) { const z = -0.0355 + i * 0.0064, k = 1 - 0.09 * Math.abs(i - 2); add(bend([[x * 0.0162, 0.0095, z], [x * 0.0188 * k, 0.02, z - 0.0006], [x * 0.014 * k, 0.0305, z - 0.0012], [x * 0.0052, 0.0335 * k + 0.0015, z - 0.0016]], (u) => 0.00135 - 0.0005 * u, { sides: 9, step: 0.0015 }), brass); }
  // Sternum fendu : deux longerons où les côtes s'agrafent.
  for (const x of [-1, 1]) add(bend(Array.from({ length: 5 }, (_, i) => [x * 0.0052, 0.0335 * (1 - 0.09 * Math.abs(i - 2)) + 0.0015, -0.0371 + i * 0.0064]), 0.0016, { sides: 10 }), copper);
  const throb = stage.lamp(ball(0, 0.0085, -0.0225, 0.0052, 1, 0.7, 1.15, 20), [0.8, 0.05, 0.07], bust, 0.2).level;
  add(fuse(...[0, 1, 2, 3].map((i) => bend([[0.004 * Math.cos(i * 1.57 + 0.7), 0.0085, -0.0225 + 0.004 * Math.sin(i * 1.57 + 0.7)], [0.009 * Math.cos(i * 1.57 + 0.6), 0.0122, -0.0225 + 0.009 * Math.sin(i * 1.57 + 0.6)], [0.0135 * Math.cos(i * 1.57 + 0.6), 0.009, -0.0225 + 0.0145 * Math.sin(i * 1.57 + 0.6)]], 0.0008, { sides: 7 }))), paint('#7a1a24', 0.2));
  add(stitch([[0, 0.0122, -0.009], [0.0014, 0.0124, -0.003], [0, 0.0112, 0.005]], [0, 1, 0], 6, 0.0019), ink); add(stitch([[-0.0125, 0.0082, -0.0085], [-0.0065, 0.0112, -0.0105], [0, 0.0122, -0.009], [0.0065, 0.0112, -0.0105], [0.0125, 0.0082, -0.0085]], [0, 1, 0], 11, 0.0017), ink);
  add(rod([0, 0.006, -0.0405], [0, 0.0088, -0.0495], 0.0056, 0.0051, 20), sc);
  add(stitch([[-0.0052, 0.0075, -0.0452], [0, 0.0129, -0.0452], [0.0052, 0.0075, -0.0452]], [0, 1, 0], 7, 0.0013), ink);
  const skull = stage.group(P3(0, 0.0092, -0.0545), bust), him = visage(stage, skull, 0.98);
  // Bras : l'un pend, l'autre veut saisir.
  const arms = [-1, 1].map((x) => {
    const a = stage.group(P3(x * 0.0205, 0.0058, -0.0372), bust), k = x < 0 ? [sc, sa] : [sa, sb];
    add(ball(0, 0, 0, 0.0066, 1, 0.92, 1.1, 20), k[0], a); add(rod([0, 0, 0], [x * 0.0038, -0.001, 0.0222], 0.0058, 0.0046, 20), k[0], a);
    add(stitch([[x * 0.0052, 0.0028, 0.0145], [x * 0.0012, 0.0043, 0.0155], [-x * 0.0022, 0.0024, 0.0145]], [0, 1, 0], 5, 0.0013), ink, a);
    const f = stage.group(P3(x * 0.0038, -0.001, 0.0222), a);
    add(ball(0, 0, 0, 0.0047, 1, 1, 1, 18), k[1], f); add(rod([0, 0, 0], [-x * 0.0015, 0.0005, 0.0205], 0.0047, 0.0033, 20), k[1], f); add(ringAt(-x * 0.0013, 0.0004, 0.0178, 0.0044, 0.0012, 0, 22), leather, f);
    const h = stage.group(P3(-x * 0.0015, 0.0005, 0.0212), f);
    add(ball(0, 0.0002, 0.0032, 0.0042, 1, 0.55, 1.15, 18), k[1], h);
    const fingers = [-1.5, -0.5, 0.5, 1.5].map((q) => { const g = stage.group(P3(q * 0.0019, 0.0004, 0.0068), h); add(fuse(rod([0, 0, 0], [q * 0.0003, 0.0005, 0.0042], 0.00115, 0.001, 9), ball(q * 0.0003, 0.0005, 0.0042, 0.00105, 1, 1, 1, 9), rod([q * 0.0003, 0.0005, 0.0042], [q * 0.0004, -0.0006, 0.0078], 0.00095, 0.0007, 9)), k[1], g); return g; });
    add(rod([-x * 0.0034, 0, 0.0012], [-x * 0.0066, 0.001, 0.0058], 0.0013, 0.0009, 9), k[1], h);
    return { a, f, h, fingers };
  });
  // Chaînes : les maillons au-dessus des poulies rentrent dans le treuil.
  const gap = 0.0079, links = Array.from({ length: 27 }, (_, i) => { const one = new THREE.TorusGeometry(0.0031, 0.00105, 7, 14).scale(0.72, 1.45, 1); return { y: 0.0065 + i * gap, m: stage.add(fuse(...[-1, 1].flatMap((x) => [-1, 1].map((z) => one.clone().rotateY(i % 2 ? Math.PI / 2 : 0).translate(x * 0.036, 0.0065 + i * gap, z * 0.0495)))), steel, bed) }; });

  // ── Le grand levier
  const knife = stage.group(V(BED.x, LEVER.y, 0.0535)), blade = stage.group(P3(), knife);
  for (const x of [-1, 1]) { stage.add(cube(x * 0.054, -0.0165, 0, 0.0034, 0.036, 0.0085), copper, blade); stage.add(cube(x * 0.0462, -0.0345, 0, 0.019, 0.0034, 0.0075), copper, blade); stage.add(rod([x * 0.0305, -0.0345, 0], [x * 0.0375, -0.0345, 0], 0.0058, 0.0058, 24), brass, blade); }
  stage.add(lathe([[0.0048, -0.0305], [0.0062, -0.024], [0.0056, -0.012], [0.0068, 0], [0.0056, 0.012], [0.0062, 0.024], [0.0048, 0.0305]], 32).rotateZ(Math.PI / 2).translate(0, -0.0345, 0), paint('#6a1420', 0.12), blade);

  // ── Bouées : ce qui flotte dans les bocaux
  const drift = JARS.map(([x, y], i) => {
    const g = stage.group(V(x, y, 0.024)), pale = stage.mat(['#d8c9a8', '#cfa6a0', '#c9bb86'][i], { rough: 0.3 });
    if (i === 0) { stage.add(ball(0, 0, 0, 0.0092, 1, 1, 0.95, 26), paint('#efe8d2', 0.12), g); stage.add(ball(0, 0, 0.0058, 0.0048, 1, 1, 0.75, 20), paint('#5f8f3a', 0.1), g); stage.add(ball(0, 0, 0.0085, 0.0021), ink, g); stage.add(bend([[0, 0, -0.008], [0.003, -0.004, -0.011], [0, -0.009, -0.009]], 0.0011), paint('#a33a40'), g); }
    if (i === 1) { stage.add(fuse(ball(-0.0042, 0, 0, 0.0074, 0.9, 0.95, 1.25), ball(0.0042, 0, 0, 0.0074, 0.9, 0.95, 1.25)), pale, g); stage.add(fuse(...Array.from({ length: 16 }, (_, q) => new THREE.TorusGeometry(0.0024, 0.0008, 6, 12, 4).rotateX(-1.2).rotateY(q * 1.1).translate(0.0072 * Math.cos(q * 0.785), 0.0045 + 0.0012 * Math.sin(q * 3), 0.0068 * Math.sin(q * 0.785)))), paint('#b57c78', 0.3), g); }
    if (i === 2) { stage.add(ball(0, -0.004, 0, 0.0058, 1, 1.15, 0.6, 20), pale, g); stage.add(fuse(...[-1.5, -0.5, 0.5, 1.5].map((q) => bend([[q * 0.0026, 0, 0], [q * 0.0034, 0.0062, 0.0014], [q * 0.0032, 0.0108 - Math.abs(q) * 0.001, 0.0036]], 0.00125, { sides: 8 })), bend([[-0.005, -0.005, 0], [-0.0092, -0.001, 0.002], [-0.0096, 0.003, 0.003]], 0.0013, { sides: 8 })), pale, g); }
    return g;
  });

  // ── Le cœur dans son bocal
  const heart = stage.group(V(HEARTJAR.x, 0.806, 0.0585)), beat = uniform(0.2);
  const pulse = stage.lamp(fuse(ball(0, -0.0006, 0, 0.0066, 1, 1.12, 0.82, 26), ball(-0.0032, 0.0042, 0.0006, 0.0042, 1, 0.9, 0.9, 18), ball(0.0034, 0.0044, 0, 0.0038, 1, 0.9, 0.9, 18)), [0.62, 0.035, 0.05], heart, 0.2).level;
  stage.add(fuse(bend([[0, 0.006, 0], [0.0008, 0.0098, 0], [0.0042, 0.0108, 0], [0.0062, 0.0082, 0]], 0.0015), bend([[-0.0034, 0.006, 0], [-0.0036, 0.0102, 0.0008]], 0.0013), bend([[-0.004, 0.003, 0.0044], [0, -0.0008, 0.0056], [0.0012, -0.005, 0.0046]], 0.0006, { sides: 7 })), paint('#7c2a3c', 0.2), heart);

  // ── La roue de verre et ses coussins
  const wheel = stage.group(V(WHEEL.x, WHEEL.y, WHEEL.z)), glow = uniform(0.1), pane = stage.add(new THREE.CylinderGeometry(WHEEL.r, WHEEL.r, 0.0032, 64).rotateX(Math.PI / 2), glassMaterial([0.6, 0.75, 1], { alpha: 0.2, glow }), wheel);
  pane.renderOrder = 6;
  stage.add(fuse(new THREE.TorusGeometry(WHEEL.r, 0.0015, 8, 80), lathe([[0.0092, -0.004], [0.0092, 0.004]], 28).rotateX(Math.PI / 2), ...Array.from({ length: 8 }, (_, i) => ball(0.041 * Math.cos((i * Math.PI) / 4), 0.041 * Math.sin((i * Math.PI) / 4), 0.002, 0.0026, 1, 1, 0.6, 12))), brass, wheel);
  stage.add(rod([0, 0, -0.022], [0, 0, 0.026], 0.0022), iron, wheel); stage.add(fuse(cube(0, -0.0095, 0.0255, 0.0042, 0.023, 0.0028), rod([0, -0.02, 0.026], [0, -0.02, 0.041], 0.0032, 0.0028, 16)), wood, wheel);

  // ── La Fiancée sous son voile
  const bride = stage.group(V(BRIDE.x, BRIDE.y, 0.0375)), veil = stage.mat('#e6e2da', { rough: 0.7 }), folds = (pr, n, a) => { const g = new THREE.LatheGeometry(pr.map(([r, y]) => new THREE.Vector2(r, y)), 120), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = Math.atan2(z, x), k = 1 + a * Math.sin(q * n + y * 30) * clamp((0.115 - y) / 0.08) + a * 0.45 * Math.sin(q * (n + 5) - y * 55) * clamp((0.12 - y) / 0.09); p.setX(i, x * k); p.setZ(i, z * k); } g.computeVertexNormals(); return g; };
  stage.add(folds([[0.043, 0], [0.036, 0.012], [0.027, 0.038], [0.0205, 0.062], [0.0175, 0.076], [0.0195, 0.092], [0.0165, 0.103], [0.008, 0.108]], 13, 0.075), veil, bride);
  const face_ = stage.group(P3(0, 0.1215, 0.0035), bride), she = visage(stage, face_, 1.12);
  she.g.rotation.x = Math.PI / 2;
  stage.add(rod([0, 0.1, 0], [0, 0.114, 0.002], 0.0058, 0.005, 18), sa, bride);
  // Cheveux dressés, une mèche blanche de chaque côté : la foudre y est passée.
  const crown = []; for (let i = 0; i < 40; i++) { const q = (i / 40) * 6.2832, r = 0.0088, l = 0.024 + 0.006 * Math.sin(i * 5); crown.push(bend([[r * Math.cos(q), 0.1265, r * 0.9 * Math.sin(q) - 0.001], [1.5 * r * Math.cos(q), 0.1265 + l * 0.55, 1.4 * r * Math.sin(q) - 0.004], [(1.5 + 0.35 * Math.sin(i * 3)) * r * Math.cos(q), 0.1265 + l, 1.2 * r * Math.sin(q) - 0.008]], (u) => 0.0019 * (1.1 - u), { sides: 7, step: 0.003 })); }
  const locks = stage.group(P3(), bride); crown.forEach((g, i) => stage.add(g, i % 20 < 2 ? ivory : ink, locks));
  const shroud = stage.group(P3(), bride);
  stage.add(folds([[0.0445, 0.045], [0.0355, 0.07], [0.0265, 0.095], [0.0205, 0.118], [0.0198, 0.134], [0.0165, 0.148], [0.0085, 0.158], [0, 0.1605]], 11, 0.085), stage.mat('#d9d6dc', { rough: 0.8 }), shroud);

  // ── Le cerf-volant : il tire sur son fil, à l'orbite de droite
  const kite = stage.group(V(KITE.x, KITE.y, KITE.z)), silk = cloth(256, 340, (q, W, H) => { q.fillStyle = '#8e2432'; q.fillRect(0, 0, W, H); q.fillStyle = '#d9c9a0'; q.beginPath(); q.moveTo(W / 2, 0); q.lineTo(W, H * 0.36); q.lineTo(W / 2, H * 0.36); q.fill(); q.beginPath(); q.moveTo(W / 2, H); q.lineTo(0, H * 0.36); q.lineTo(W / 2, H * 0.36); q.fill(); q.strokeStyle = 'rgba(30,14,20,.5)'; q.lineWidth = 3; q.strokeRect(10, 10, W - 20, H - 20); });
  const sail = new THREE.BufferGeometry(); sail.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.026, 0, 0.0205, 0.0065, -0.004, 0, 0.0065, 0.002, -0.0205, 0.0065, -0.004, 0, -0.03, 0], 3)); sail.setAttribute('uv', new THREE.Float32BufferAttribute([0.5, 1, 1, 0.64, 0.5, 0.64, 0, 0.64, 0.5, 0], 2)); sail.setIndex([0, 2, 1, 0, 3, 2, 3, 4, 2, 2, 4, 1]);
  const flat = sail.toNonIndexed(); flat.computeVertexNormals();
  const silky = stage.mat('#fff', { rough: 0.6, map: silk }); silky.side = THREE.DoubleSide; stage.add(flat, silky, kite);
  stage.add(fuse(rod([0, 0.027, -0.0008], [0, -0.031, -0.0008], 0.0011), bend([[-0.021, 0.0065, -0.0048], [0, 0.0065, -0.0005], [0.021, 0.0065, -0.0048]], 0.0011)), wood, kite);
  stage.add(fuse(rod([0, 0.026, 0], [0, 0.04, 0], 0.0011, 0.0005), ball(0, -0.013, 0.012, 0.0022)), copper, kite);
  const tail = Array.from({ length: 6 }, (_, i) => { const g = stage.group(P3(), stage.scene); for (const s of [-1, 1]) stage.add(new THREE.ConeGeometry(0.0034, 0.0075, 4).rotateZ(s * 1.57).translate(s * 0.0036, 0, 0), i % 2 ? paint('#d9c9a0', 0.6) : paint('#8e2432', 0.5), g); return g; });
  const wire = stage.add(new THREE.CylinderGeometry(0.0011, 0.0011, 1, 7).translate(0, 0.5, 0), copper), reel = V(mirror(0.034) + 0.002, 0.768, 0.052);
  stage.add(fuse(rod([-0.0085, 0, 0], [0.0085, 0, 0], 0.0058, 0.0058, 24), ...[-0.0095, 0.0095].map((x) => rod([x - 0.0008, 0, 0], [x + 0.0008, 0, 0], 0.0092, 0.0092, 28))).translate(reel.x, reel.y, reel.z), copper);
  stage.add(rod([reel.x - 0.02, reel.y, reel.z], [reel.x + 0.02, reel.y, reel.z], 0.0014), iron);

  // ── Échelle de Jacob : deux tiges de cuivre le long de la rampe de gauche ; l'arc y monte avec la bille
  const ramp = t.ramps.jacob, side = (at, s, up = 0.0385) => { const i = Math.max(1, Math.min(ramp.n - 2, Math.round(at * (ramp.n - 1)))), [x, y, z] = ramp.point(i), a = ramp.point(i - 1), b = ramp.point(i + 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [x + (s * (b[1] - a[1]) * 0.026) / l, y - (s * (b[0] - a[0]) * 0.026) / l, z + up]; };
  for (const s of [-1, 1]) {
    const path = Array.from({ length: 15 }, (_, i) => side(0.075 + i * 0.0185, s * (0.86 + 0.014 * i), 0.0375 + 0.0008 * i)).map(([x, y, z]) => [x - AXIS, z, -y]);
    stage.add(bend(path, 0.0015, { step: 0.004 }), copper); stage.add(ball(...path.at(-1), 0.0034), copper);
    for (const i of [0, 7, 14]) { const [x, y, z] = path[i]; stage.add(lathe([[0.0042, 0], [0.0042, 0.003], [0.0024, 0.004], [0.0038, 0.0065], [0.0022, 0.0085], [0, 0.0095]], 18).translate(x, y - 0.0095, z), china); }
  }

  // ── Trappe, repères, fenêtres
  const print = printed(stage, ORB, 4, iris, ['#2a1060', '#b49aff']), open = hatchway(stage, ORB, { need: 4, hub: 0.0085, mats: print.mats, rim: copper }), light = markers(stage, SPOTS);
  const choose = signs(stage, [[RAMPS.jacob[0][0], 0.607], [AXIS, 0.6], [RAMPS.paratonnerre[0][0], 0.607]]);
  const halo = COILS.map((c) => { const u = uniform(0), m = stage.add(new THREE.SphereGeometry(0.052, 30, 20).scale(1, 0.62, 1), aura(u)); m.position.copy(V(c.x, c.y, c.top - 0.006)); m.renderOrder = 8; return { m, u }; });
  const gauge = COILS.map((c) => [0, 1, 2].map((i) => stage.lamp(new THREE.TorusGeometry(0.0128, 0.0018, 10, 40).rotateX(Math.PI / 2).translate(...V(c.x, c.y, 0.084 + i * 0.032).toArray()), [0.36, 0.12, 1], undefined, 0).level));
  const S = Object.fromEntries(['ladder', 'magnet', 'strike', 'g', 'd', 'stray', 'cut'].map((k) => [k, spark(stage, { color: k === 'magnet' || k === 'd' ? ICE : VIO, n: k === 'strike' ? 22 : 14, w: k === 'strike' ? 0.0085 : 0.0052 })]));
  const top = COILS.map((c) => V(c.x, c.y, c.top + 0.009)), tip = V(BED.x, (GANTRY.y0 + GANTRY.y1) / 2, GANTRY.z - 0.022), spike = V(BED.x, (GANTRY.y0 + GANTRY.y1) / 2, GANTRY.z + 0.064), sky_ = V(X(0.02), 1.4, 0.36), a = P3(), b = P3();
  let sit = 0, shroudAt = 0, spin = 0;
  return (game, dt) => {
    const now = stage.time, on = game.tilted ? 0 : 1, nested = !!game.nested, zap = clamp(1 - (game.now - game.zapAt) / 0.55), hit = clamp(1 - (stage.world.time - M.struck) / 0.6);
    open(game, dt); light(game, dt); choose(game, dt);
    print.heat.value = 0.35 + 0.3 * (game.panels ?? 0) + 0.12 * Math.sin(now * 2.2);
    // L'orage : lueur lente, éclairs au loin, et le grand coup.
    const far = Math.max(0, Math.sin(now * 0.7) * Math.sin(now * 1.9)) ** 14 * (Math.sin(now * 47) > 0 ? 1 : 0.2);
    sky.level.value = on * (0.42 + 0.7 * far + 2 * hit * (Math.sin(now * 60) > -0.3 ? 1 : 0.3) + 0.35 * M.charge) + 0.08;
    // La table et ses chaînes.
    const z = M.z + (M.phase === 'attend' ? 0.0006 * Math.sin(now * 40) * M.charge : 0);
    bed.position.y = z;
    for (const l of links) l.m.visible = z + l.y < GANTRY.z - 0.009;
    // Lui : il respire ; la foudre le cambre ; en multibille, il s'assied et regarde la bille.
    const awake = game.multi?.name === 'vie' || game.multi?.title === 'IL VIT !' || game.mode?.scene === 'creature' || (nested && (game.fury ?? 0) > game.now) ? 1 : 0, alive = awake || M.patient ? 1 : 0;
    sit += ((awake && !M.patient ? 1 : 0) - sit) * (1 - Math.exp(-dt * 2.2));
    const breath = Math.sin(now * (alive ? 3.4 : 1.1)), arch = hit * (0.16 + 0.06 * Math.sin(now * 70)), foe = game.playing.find((o) => !o.held), gaze = foe ? clamp((foe.x - BED.x) * 3, -0.7, 0.7) : 0.35 * Math.sin(now * 0.6);
    bust.rotation.x = 0.26 + 0.8 * sit + arch + 0.012 * breath; bust.rotation.y = sit * 0.25 * gaze;
    skull.rotation.set(0.3 + 0.2 * sit - arch + 0.03 * breath * alive, 0.1 * Math.sin(now * 0.5) * (1 - sit), sit * -gaze);
    const lid = clamp(sit + (M.patient ? 0.8 : 0) + hit + (nested ? 0.35 : 0) + (game.lives ? 0.4 : 0)), wink = now % 4.7 < 0.13 ? 0 : 1;
    him.lids.forEach((l) => (l.rotation.x = -1.35 * lid * wink)); him.eyes.forEach((e) => (e.value = on * (0.1 + 0.75 * lid)));
    arms.forEach(({ a: arm, f, fingers }, i) => { const s = i ? 1 : -1; arm.rotation.set(-1.25 * sit - (i ? 0.5 : 0.2) * hit - 0.25 * sit * Math.sin(now * 2.2 + i * 2), s * 0.12 * sit, 0); f.rotation.x = -0.15 * sit - 0.7 * hit * Math.abs(Math.sin(now * 31)); fingers.forEach((q, k) => (q.rotation.x = 0.3 + 0.35 * sit * Math.sin(now * 4 + k) + (alive ? 0.25 : 0.12) * Math.max(0, Math.sin(now * 2.3 + k * 0.6 + i * 3)) ** 6 * -2)); });
    const bpm = (game.pulse_ ?? 60) / 60, thump = Math.max(0, Math.sin(now * bpm * 6.2832)) ** 5 + 0.6 * Math.max(0, Math.sin(now * bpm * 6.2832 - 0.9)) ** 7;
    throb.value = on * ((M.patient ? 0.2 : 0.1) + 0.5 * thump * (alive ? 1 : 0.35));
    pulse.value = on * (0.13 + 0.3 * thump + (game.now < game.wild ? 0.4 : 0)); heart.scale.setScalar(1 + 0.14 * thump); heart.rotation.y = 0.3 * Math.sin(now * 0.6); beat.value = thump;
    // Le levier bascule vers le joueur, jusqu'à la verticale.
    blade.rotation.x = -2.85 * (1 - t.knife.rise) ** 1.4;
    S.cut(on * clamp(1 - (game.now - (game.cutAt ?? -9)) / 0.4), V(BED.x - 0.054, LEVER.y, 0.058), V(BED.x + 0.054, LEVER.y, 0.058), 0.12);
    if (t.knife.rise < 0.98 && !t.knife.told) game.cutAt = game.now;
    t.knife.told = t.knife.rise < 0.98;
    // Bobines : anneaux de charge, halo, arcs qui cherchent la terre.
    const full = game.full_ ?? 2, load = [game.coils?.g ?? 0, game.coils?.d ?? 0].map((v, i) => (nested ? (game.phase ?? 0) / 2 : game.lockLit || game.multi ? 1 : v / full) * (i || 1));
    gauge.forEach((l, i) => l.forEach((u, q) => (u.value = on * (load[i] * 3 > q + 0.2 ? 0.3 + 0.1 * Math.sin(now * 9 - q * 1.4) : 0.04))));
    const phase = [0, 1].map((i) => Math.max(0, Math.sin(now * (1.1 + 2.4 * load[i]) + i * 2.4)));
    halo.forEach(({ u, m }, i) => { u.value = on * (0.06 + 0.4 * load[i] + 0.5 * zap) * (0.8 + 0.2 * Math.sin(now * 37 + i)); m.scale.setScalar(1 + 0.03 * Math.sin(now * 21 + i)); });
    const ready = game.lockLit || M.phase === 'attend' || game.gear_?.on, live_ = (i) => on * Math.max(zap, hit, ready ? 0.75 * (phase[i] > 0.35 ? 1 : 0) : load[i] > 0.4 && phase[i] > 0.93 ? 0.7 : 0);
    ['g', 'd'].forEach((k, i) => { a.copy(top[i]); if (M.phase === 'attend' || ready) b.copy(tip); else b.set(top[i].x + 0.055 * Math.cos(now * 3 + i), top[i].y - 0.05, top[i].z + 0.05 * Math.sin(now * 2.3)); S[k](live_(i), a, b, 0.1, 0.012); });
    // Le coup de foudre : du ciel à la pointe, de la boule au cœur.
    S.strike(on * Math.max(hit * 1.6, 0), sky_, spike, 0.09);
    a.copy(tip); b.set(0, z + 0.041, -BED.y - 0.0126); S.stray(on * (hit * 1.5 + (M.phase === 'attend' ? 0.25 + 0.9 * M.charge : 0)), a, b, 0.12);
    // Échelle de Jacob : avec la bille, ou seule de temps en temps.
    const rider = game.playing.find((o) => o.track === ramp && o.at !== undefined), u = rider ? clamp((Array.isArray(rider.at) ? 0 : rider.at) / (rider.at > 1 ? ramp.n : 1), 0, 1) : ((now * 0.32) % 1) * 1.7, climb = rider ? clamp(ladderAt(ramp, rider), 0.075, 0.334) : 0.075 + 0.26 * u, lit = rider ? ladderAt(ramp, rider) < 0.36 : u < 1;
    if (lit) { a.copy(V(...side(climb, -0.95, 0.04))); b.copy(V(...side(climb, 0.95, 0.04))); }
    S.ladder(on * (lit ? (rider ? 1.4 : 0.55 + (game.wanted('jacob') ? 0.45 : 0)) : 0), a, b, 0.11, 0.005);
    // L'aimant.
    const g = t.field, hold = g.ball;
    a.copy(V(MAGNET.x - 0.0685, 0.665, 0.03)); b.copy(hold ? V(hold.x, hold.y, 0.026) : V(MAGNET.x + 0.0685, 0.665, 0.03)); S.magnet(on * (hold ? 1.4 : g.live ? 0.75 : 0), a, b, 0.1);
    // Roue, bocaux, Fiancée, cerf-volant.
    spin += dt * on * (0.5 + 5 * Math.max(...load) + 9 * zap); wheel.rotation.z = -spin; glow.value = on * (0.05 + 0.25 * Math.max(...load) + 0.6 * zap);
    drift.forEach((d, i) => { const k = stage.shake.spring(t.bumpers[i], 9, 0.1).x; d.position.y = 0.024 + 0.0016 * Math.sin(now * 1.2 + i * 2) + 0.004 * k; d.rotation.set(0.4 + 0.16 * Math.sin(now * 0.8 + i), now * 0.25 * (i % 2 ? -1 : 1) + 2.2 * k + i, 0.12 * Math.sin(now + i * 3)); });
    const shown = game.bride || game.multi?.title === 'LA FIANCÉE' || game.mode?.scene === 'fiancee' ? 1 : 0;
    shroudAt += (shown - shroudAt) * (1 - Math.exp(-dt * 2.4));
    shroud.position.y = 0.21 * shroudAt; shroud.position.z = -0.02 * shroudAt; shroud.rotation.z = 0.3 * shroudAt * Math.sin(now * 1.3); shroud.scale.setScalar(Math.max(0.01, 1 - shroudAt)); shroud.visible = shroudAt < 0.95;
    she.lids.forEach((l) => (l.rotation.x = -1.35 * clamp(shroudAt * 1.4 - 0.3) * wink)); she.eyes.forEach((e) => (e.value = on * 0.8 * shroudAt)); face_.rotation.y = shroudAt * (0.5 * Math.sign(Math.sin(now * 0.9)) * Math.min(1, 6 * Math.abs(Math.sin(now * 0.9)))) - 0.25; locks.rotation.y = 0; bride.position.x = BRIDE.x - AXIS;
    const reach = t.spinners[0], pull = clamp(Math.abs(reach?.omega ?? reach?.spin ?? 0) / 30), kx = KITE.x + 0.026 * Math.sin(now * 0.9) + 0.008 * Math.sin(now * 2.7), kz = KITE.z + 0.014 * Math.sin(now * 1.3) + 0.02 * pull;
    kite.position.copy(V(kx, KITE.y, kz)); kite.rotation.set(-0.25, 0.2 * Math.sin(now * 1.1), 0.32 * Math.cos(now * 0.9) - 0.2 + 0.1 * pull * Math.sin(now * 25));
    b.set(0, -0.013, 0.012).applyEuler(kite.rotation).add(kite.position); a.copy(b).sub(reel); wire.position.copy(reel); wire.scale.set(1, a.length(), 1); wire.quaternion.setFromUnitVectors(P3(0, 1, 0), a.normalize());
    tail.forEach((g, i) => { b.set(0, -0.031, 0).applyEuler(kite.rotation).add(kite.position); g.position.set(b.x - 0.004 * i + 0.006 * Math.sin(now * 3.2 - i * 0.8), b.y - 0.0085 * (i + 0.6), b.z + 0.003 * Math.cos(now * 2.6 - i)); g.rotation.z = 0.5 * Math.sin(now * 3.2 - i * 0.8); });
  };
}
/** Où en est la bille sur la rampe, de 0 à 1 : le point du tracé le plus proche. */
function ladderAt(ramp, o) { let best = 0, d0 = 9; for (let i = 0; i < ramp.n; i += 4) { const [x, y, z] = ramp.point(i), d = Math.hypot(o.x - x, o.y - y, o.z - z); if (d < d0) [best, d0] = [i, d]; } return best / (ramp.n - 1); }
