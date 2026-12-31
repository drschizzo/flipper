// Pièces mobiles de Baba Yaga : l'isba sur ses pattes de poule, le mortier et sa passagère, le bouleau qui ploie, les
// oies-cygnes, les crânes-lanternes, les trois cavaliers et leur ciel, le chat du poêle, la poupée, l'Oiseau de feu.
import * as THREE from 'three/webgpu';
import { uniform, vec3 } from 'three/tsl';
import { AXIS, LANE, LEFT, X } from '../../kit/cabinet.js';
import { beamMaterial } from '../../view/materials.js';
import { V, box, cyl, fuse, hoop, slab, tube, turned } from '../../view/geo.js';
import { signs } from '../../view/bonus.js';
import { hatchway, markers, printed } from '../../view/window.js';
import { pond } from './art.js';
import { ball, pipe, rod, swan } from './figures.js';
import { mesh } from './look.js';
import { AMANITE, BOUEES, BOULEAU, FOUR, MARE, NID, NIDS, PALIS, RAMPS, RIDEAU } from './plan.js';

const O = AXIS, TAU = Math.PI * 2, UP = new THREE.Vector3(0, 1, 0);
const v3 = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), soft = (k) => k * k * (3 - 2 * k);
/** Boîte en repère local : centre (x, y, z), taille. */
const brick = (x, y, z, w, h, d) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
/** Planche découpée, de face, épaisse de `t`. */
const cutout = (pts, t, z = 0, holes = []) => {
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  for (const [x, y, r] of holes) { const h = new THREE.Path(); h.absarc(x, y, r, 0, TAU, true); s.holes.push(h); }
  return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelSize: t * 0.18, bevelThickness: t * 0.18, bevelOffset: -t * 0.18, bevelSegments: 1, curveSegments: 10 }).translate(0, 0, z);
};
/** Membre : un cylindre d'un mètre, étiré de a à b. */
const limb = (r0, r1, n = 12) => new THREE.CylinderGeometry(r1, r0, 1, n).translate(0, 0.5, 0);
const tmp = v3(0, 0, 0);
const stretch = (m, a, b) => { tmp.copy(b).sub(a); const l = tmp.length() || 1e-6; m.position.copy(a); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(UP, tmp.divideScalar(l)); };

/** Faisceau : un cône ouvert, sans fond. */
const shaft = (a, b, r0, r1, n = 16) => { const p = v3(...a), q = v3(...b), d = q.clone().sub(p); return new THREE.CylinderGeometry(r1, r0, d.length(), n, 1, true).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize())).translate(...p.add(q).multiplyScalar(0.5).toArray()); };
const skullBone = (r) => fuse(ball(0, 0, 0, r, 0.94, 1, 1.04, 24), ball(0, -r * 0.7, r * 0.34, r * 0.55, 1, 0.68, 0.95, 16), ...[-1, 1].map((s) => ball(s * r * 0.6, -r * 0.34, r * 0.52, r * 0.3, 1.1, 0.6, 1, 10)));
const skullDark = (r) => fuse(...[-1, 1].map((s) => ball(s * r * 0.39, -r * 0.06, r * 0.72, r * 0.31, 1, 1.05, 0.7, 14)), rod([0, -r * 0.26, r * 0.96], [0, -r * 0.48, r * 0.9], r * 0.05, r * 0.13, 6), ...[-2, -1, 0, 1, 2].map((i) => brick(i * r * 0.15, -r * 0.86, r * 0.8 - Math.abs(i) * r * 0.05, r * 0.03, r * 0.3, r * 0.12)));

/** Cibles de la palissade : un os plat où un crâne est sculpté ; ses yeux s'allument avec la lanterne. */
export function face(stage, g, s) {
  if (!s.name.startsWith('crane')) return false;
  const w = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), i = Number(s.name.at(-1)) - 1, bone = stage.mat('#e9dfc6', { rough: 0.45 }), dark = stage.mat('#1c120c', { rough: 0.6 }), red = stage.mat('#a8261c', { rough: 0.35 });
  stage.add(slab(w, 0.027, 0.0028), stage.mat('#7a4a26', { rough: 0.5 }), g);
  stage.add(fuse(...[-1, 1].map((k) => brick(0, k * 0.0118, 0.0016, w - 0.001, 0.0022, 0.0012))), red, g);
  const f = stage.group(v3(0, 0.0012, -0.0012), g); f.scale.z = 0.62;
  stage.add(skullBone(0.0086), bone, f); stage.add(skullDark(0.0086), dark, f);
  (stage.show.sockets ??= [])[i] = stage.lamp(fuse(...[-1, 1].map((k) => ball(k * 0.00335, -0.0005, 0.0071, 0.0015, 1, 1, 0.7, 10))), [1, 0.62, 0.1], f, 0.1).level;
  return true;
}

// ── Les trois ciels : le jour blanc, le soleil rouge, la nuit noire. Aplats et contours.
const SKIES = [
  { bands: ['#8fb4c4', '#b4ced4', '#d6e2de', '#f2ead2'], cloud: '#f6f4ea', line: '#4a6a78', hills: ['#8aa9ac', '#5f8a86', '#356055'], orb: ['#fff6d6', '#f6dc98'], at: [0.5, 0.42, 0.13] },
  { bands: ['#7a2430', '#b03a2a', '#d96a30', '#f0b050'], cloud: '#f2c890', line: '#4a1418', hills: ['#8a3a34', '#5a2830', '#2c1c28'], orb: ['#ffdf8a', '#e8442a'], at: [0.5, 0.5, 0.2] },
  { bands: ['#0a1430', '#122248', '#1e3860', '#3a5a78'], cloud: '#4a6a8a', line: '#060c1c', hills: ['#24425a', '#162e40', '#0b1c26'], orb: ['#f6f0d0', '#c8d2d8'], at: [0.5, 0.4, 0.12] },
];
const sky = (S, night) => (c, W, H) => {
  let q = 17; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, disk = (x, y, a, k) => { c.fillStyle = k; c.beginPath(); c.arc(x, y, a, 0, 7); c.fill(); };
  c.lineJoin = c.lineCap = 'round'; c.fillStyle = S.bands[0]; c.fillRect(0, 0, W, H);
  S.bands.slice(1).forEach((k, i) => { c.fillStyle = k; c.beginPath(); c.moveTo(0, H); for (let j = 0; j <= 80; j++) c.lineTo((j * W) / 80, H * (0.24 + 0.17 * i) + H * 0.018 * Math.sin(j * 0.31 + i * 2)); c.lineTo(W, H); c.fill(); c.strokeStyle = S.line; c.globalAlpha = 0.35; c.lineWidth = 2; c.stroke(); c.globalAlpha = 1; });
  if (night) for (let i = 0; i < 120; i++) { const x = r() * W, y = r() * H * 0.7, a = 1 + 2.4 * r() ** 3; c.fillStyle = '#f6ecc0'; c.beginPath(); for (let j = 0; j < 8; j++) { const b = (j * Math.PI) / 4, l = j % 2 ? a * 0.4 : a * 1.5; c[j ? 'lineTo' : 'moveTo'](x + l * Math.cos(b), y + l * Math.sin(b)); } c.fill(); }
  const [ox, oy, or] = [S.at[0] * W, S.at[1] * H, S.at[2] * H * 1.25];
  for (let i = 0; i < 28; i++) { const a = (i * TAU) / 28, l = or * (i % 2 ? 1.5 : 1.95); c.fillStyle = i % 2 ? S.orb[1] : S.orb[0]; c.globalAlpha = night ? 0.25 : 0.7; c.beginPath(); c.moveTo(ox + or * Math.cos(a - 0.09), oy + or * Math.sin(a - 0.09)); c.lineTo(ox + l * Math.cos(a), oy + l * Math.sin(a)); c.lineTo(ox + or * Math.cos(a + 0.09), oy + or * Math.sin(a + 0.09)); c.fill(); c.globalAlpha = 1; }
  disk(ox, oy, or, S.line); disk(ox, oy, or * 0.965, S.orb[1]); disk(ox, oy, or * 0.84, S.orb[0]);
  // Nuages en volutes.
  for (const [u, v, k] of [[0.1, 0.24, 1.1], [0.27, 0.5, 0.8], [0.73, 0.46, 0.9], [0.9, 0.22, 1.15], [0.62, 0.16, 0.7], [0.4, 0.14, 0.65]]) {
    const x = u * W, y = v * H, s = k * H * 0.09, P = [[-1.7, 0.1, 0.55], [-0.9, -0.2, 0.8], [0, -0.45, 1], [1, -0.15, 0.8], [1.8, 0.15, 0.5]];
    for (const [a, b, l] of P) disk(x + a * s, y + b * s, l * s + 3, S.line); c.fillStyle = S.line; c.fillRect(x - 2.2 * s, y + 0.1 * s, 4.4 * s, 0.5 * s + 3);
    for (const [a, b, l] of P) disk(x + a * s, y + b * s, l * s, S.cloud); c.fillStyle = S.cloud; c.fillRect(x - 2.2 * s, y + 0.1 * s, 4.4 * s, 0.5 * s);
    c.strokeStyle = S.line; c.lineWidth = 2.6; for (const [a, b, l] of P.slice(1, 4)) { c.beginPath(); for (let i = 0; i <= 22; i++) { const t = i / 22, d = l * s * 0.72 * (1 - 0.8 * t), e = -2.8 + t * 6; c[i ? 'lineTo' : 'moveTo'](x + a * s + d * Math.cos(e), y + b * s + d * Math.sin(e)); } c.stroke(); }
  }
  // Collines de sapins, trois rangs.
  S.hills.forEach((k, j) => { const y0 = H * (0.72 + 0.09 * j), n = 46 - 8 * j; c.fillStyle = k; c.strokeStyle = S.line; c.lineWidth = 2; for (let i = 0; i <= n; i++) { const x = (i * W) / n, h = H * (0.11 + 0.05 * Math.abs(Math.sin(i * 1.7 + j))), w = (W / n) * 0.62, y = y0 + H * 0.03 * Math.sin(i * 0.3 + j * 2); c.beginPath(); c.moveTo(x, y - h); for (let e = 1; e <= 4; e++) { c.lineTo(x + (w * e) / 4, y - h + (h * e) / 4); c.lineTo(x + (w * e) / 4 * 0.6, y - h + (h * e) / 4); } c.lineTo(x, y + 4); for (let e = 4; e >= 1; e--) { c.lineTo(x - (w * e) / 4 * 0.6, y - h + (h * e) / 4); c.lineTo(x - (w * e) / 4, y - h + (h * e) / 4); } c.closePath(); c.fill(); c.stroke(); } c.fillRect(0, y0 - 2, W, H); });
};

const BEACONS = [['sentier', 0.0335, 0.672], ['oies', RAMPS.oies[0][0], 0.634], ['fuseau-allee', X(-0.1125), 0.68], ['isba', X(0), 0.72], ['mortier', RAMPS.mortier[0][0], 0.634], ['four', FOUR.x, 0.676], ['orbite-d', 0.5265, 0.7], ['crane', PALIS.x - 0.012, 0.512], ['clairiere', X(0), 0.87], ['tourniquet', X(-0.1125), 0.72]];

/** Un cheval et son cavalier, long de 0,045, tournés vers +x. Rend (temps, allure 0…1). */
function horseman(stage, g, { coat, mane, cape, trim, skin }) {
  const m = (c, rough = 0.5) => stage.mat(c, { rough }), H = m(coat, 0.4), M = m(mane, 0.6), C = m(cape, 0.55), T = m(trim, 0.3), S = m(skin, 0.5), dark = m('#1a1412', 0.4), gold = stage.mat([0.9, 0.62, 0.24], { metal: true, rough: 0.25 });
  const b = stage.group(v3(0, 0.0265, 0), g);
  stage.add(fuse(ball(-0.0005, 0, 0, 0.0085, 1.62, 0.86, 0.72, 24), ball(-0.0098, 0.0014, 0, 0.0072, 1.02, 1, 0.82, 18), ball(0.0088, 0.001, 0, 0.0068, 1, 1.05, 0.8, 18)), H, b);
  const neck = stage.group(v3(0.0108, 0.0032, 0), b);
  stage.add(fuse(rod([-0.001, -0.002, 0], [0.0072, 0.0118, 0], 0.0056, 0.0031, 14), ball(0.0076, 0.0132, 0, 0.0034, 1.1, 1, 0.85, 14), rod([0.0076, 0.0134, 0], [0.0142, 0.0088, 0], 0.0031, 0.0019, 12), ball(0.0145, 0.0086, 0, 0.0021, 1, 0.9, 0.9, 10), ...[-1, 1].map((s) => rod([0.0062, 0.0155, s * 0.0016], [0.0058, 0.0194, s * 0.002], 0.0011, 0.0002, 6))), H, neck);
  stage.add(fuse(...Array.from({ length: 7 }, (_, i) => { const u = i / 6; return ball(-0.0042 + 0.0088 * u, 0.0025 + 0.0128 * u, 0, 0.0029 - 0.0008 * u, 0.75, 1.15, 0.5, 10); })), M, neck);
  stage.add(fuse(...[-1, 1].map((s) => ball(0.0088, 0.0142, s * 0.0028, 0.0006, 1, 1, 1, 8))), dark, neck);
  stage.add(fuse(...[-1, 1].map((s) => pipe([[0.0126, 0.0088, s * 0.0024], [0.006, 0.0062, s * 0.004], [-0.0042, 0.0078, s * 0.0028]], 0.0005, { sides: 5 })), new THREE.TorusGeometry(0.0026, 0.0005, 5, 16).rotateY(Math.PI / 2).rotateZ(-0.6).translate(0.0122, 0.0102, 0)), T, neck);
  const tail = stage.group(v3(-0.0165, 0.0035, 0), b); stage.add(pipe([[0, 0, 0], [-0.005, 0.0018, 0], [-0.009, -0.003, 0], [-0.0105, -0.012, 0], [-0.013, -0.017, 0]], (t) => 0.0014 + 0.0024 * Math.sin(Math.PI * Math.min(1, t * 1.15 + 0.1)), { step: 0.0015 }), M, tail);
  // Caparaçon brodé.
  stage.add(new THREE.CylinderGeometry(0.0074, 0.0078, 0.012, 24, 1, true, -1.9, 3.8).rotateZ(Math.PI / 2).rotateX(0).scale(1, 1, 0.92), Object.assign(C, { side: THREE.DoubleSide }), b);
  const legs = [[0.0088, 0.0026], [0.0088, -0.0026], [-0.0112, 0.0028], [-0.0112, -0.0028]].map(([x, z], i) => {
    const u = stage.group(v3(x, -0.0028, z), b); stage.add(rod([0, 0.001, 0], [0, -0.0115, 0], i < 2 ? 0.003 : 0.0038, 0.0017, 10), H, u);
    const l = stage.group(v3(0, -0.0112, 0), u); stage.add(fuse(ball(0, 0, 0, 0.0018, 1, 1, 1, 8), rod([0, 0, 0], [0, -0.0098, 0], 0.0014, 0.0013, 8)), H, l); stage.add(rod([0.0002, -0.0095, 0], [0.0006, -0.0123, 0], 0.0015, 0.0021, 9), dark, l); return { u, l, i };
  });
  const man = stage.group(v3(-0.0012, 0.0068, 0), b);
  stage.add(turned([[0.0044, 0], [0.0036, 0.004], [0.0046, 0.0102], [0.0034, 0.0132], [0.0014, 0.0142]], null, 20).scale(0.8, 1, 1), H, man); stage.add(fuse(turned([[0.0041, 0.0028], [0.0042, 0.0046]], null, 20).scale(0.84, 1, 1.02), ...[0.0066, 0.0088, 0.011].map((y) => rod([0.0032, y, -0.0022], [0.0032, y, 0.0022], 0.0005, 0.0005, 6))), T, man);
  stage.add(fuse(...[-1, 1].map((s) => rod([0, 0.0015, s * 0.0035], [0.0042, -0.0082, s * 0.0074], 0.0026, 0.0017, 10)), ...[-1, 1].map((s) => rod([0, 0.0118, s * 0.0044], [0.0062, 0.0062, s * 0.005], 0.0018, 0.0014, 8))), C, man); stage.add(fuse(...[-1, 1].map((s) => ball(0.0056, -0.0093, s * 0.0075, 0.0018, 1.5, 0.8, 0.9, 8)), ...[-1, 1].map((s) => ball(0.0068, 0.0058, s * 0.0048, 0.0014, 1, 1, 1, 8))), dark, man);
  const head = stage.group(v3(0, 0.0176, 0), man); stage.add(ball(0, 0, 0, 0.0033, 0.95, 1.05, 0.92, 16), S, head); stage.add(turned([[0.0036, 0.0008], [0.0034, 0.0024], [0.0022, 0.0052], [0.0006, 0.0082], [0.0002, 0.0112]], null, 18), T, head); stage.add(fuse(turned([[0.0039, 0.0002], [0.004, 0.0014], [0.0036, 0.002]], null, 20)), gold, head);
  stage.add(fuse(rod([-0.007, 0.001, 0.0062], [0.012, 0.024, 0.0062], 0.0006, 0.0006, 6), rod([0.012, 0.024, 0.0062], [0.0142, 0.0268, 0.0062], 0.0016, 0.0001, 6)), gold, man);
  const N = 9, K = 5, pos = new Float32Array(N * K * 3), idx = []; for (let i = 0; i < N - 1; i++) for (let j = 0; j < K - 1; j++) { const a = i * K + j; idx.push(a, a + 1, a + K, a + 1, a + K + 1, a + K); }
  const cg = mesh(Array.from(pos), idx), cm = stage.add(cg, C, man); cm.frustumCulled = false;
  return (t, v) => {
    const w = t * 13, s = Math.sin(w); b.position.y = 0.0265 + 0.0022 * v * Math.abs(Math.sin(w / 2 + 0.4)); b.rotation.z = 0.1 * v * Math.sin(w);
    legs.forEach(({ u, l, i }) => { const p = w + [0, 0.7, 2.7, 3.4][i]; u.rotation.z = v * 0.85 * Math.sin(p); l.rotation.z = (i < 2 ? -1 : -1) * v * (0.55 + 0.55 * Math.cos(p)); });
    neck.rotation.z = -0.12 * v * s + (1 - v) * (0.05 * Math.sin(t * 0.9) - 0.05); tail.rotation.z = -0.55 * v + 0.1 * Math.sin(t * (2 + 8 * v)); man.rotation.z = -0.12 * v - 0.08 * v * s;
    const P = cg.attributes.position; for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) { const u = i / (N - 1), q = (j / (K - 1) - 0.5) * 2, lift = 0.35 + 0.95 * v; P.setXYZ(i * K + j, -0.0028 - 0.019 * u * Math.sin(lift), 0.0128 - 0.017 * u * Math.cos(lift) + 0.0014 * v * Math.sin(w * 0.9 - u * 5 + q) * u, q * (0.0036 + 0.0055 * u) + 0.0006 * Math.sin(q * 6)); } P.needsUpdate = true; cg.computeVertexNormals();
  };
}

export function live(stage) {
  const t = stage.table, show = stage.show, { brass, steel } = stage;
  const paint = (c, rough = 0.45) => stage.mat(c, { rough }), gold = stage.mat([0.92, 0.62, 0.22], { metal: true, rough: 0.24 });
  const log = paint('#9a5f30', 0.6), log2 = paint('#7f4a24', 0.65), old = paint('#4a2d18', 0.7), end = paint('#d2a266', 0.65), white = paint('#f2ead8', 0.5), red = paint('#a8261c', 0.35), blue = paint('#2f6f98', 0.4), snow = stage.mat('#e8eff2', { rough: 0.55, glow: vec3(0.02, 0.026, 0.032) }), moss = paint('#5a7a30', 0.8), black = paint('#120e0c', 0.5), bone = stage.mat('#ece2c8', { rough: 0.45, glow: vec3(0.085, 0.072, 0.05) }), bark = paint('#ece6d6', 0.5), straw = paint('#c49a50', 0.7), leafy = paint('#d8b036', 0.55), skin = paint('#c98f64', 0.5);

  // ── Le ciel.
  const wide = LANE.right - LEFT - 0.004, pics = SKIES.map((S, i) => { const c = document.createElement('canvas'); c.width = 1400; c.height = Math.round((1400 * 0.25) / wide); sky(S, i === 2)(c.getContext('2d'), c.width, c.height); return c; });
  const back = stage.panel(wide, 0.25, (g) => g.drawImage(pics[2], 0, 0), { px: 1400, level: 0.7 }); back.mesh.position.copy(V(LEFT + 0.002 + wide / 2, 1.4325, 0.161));
  let from = 2, to = 2, fade = 1;

  // ── L'isba. Son devant regarde +z ; W et D : demi-largeur et demi-profondeur.
  const W = 0.0262, D = 0.0235, HW = 0.0262, isba = stage.group(v3(0, 0, 0)), hut = stage.group(v3(0, 0, 0), isba);
  {
    const n = 7, r = HW / n / 2 + 0.00012, A = [], B = [], E = [];
    for (let i = 0; i < n; i++) {
      const y = r + i * 2 * r * 0.985, L = i % 2 ? A : B, o = 0.0036;
      for (const s of [-1, 1]) { // façades, puis côtés, décalés d'un demi-rondin
        if (s > 0 && i < 5) for (const k of [-1, 1]) { L.push(rod([k * 0.0072, y, D], [k * (W + o), y, D], r, r, 10)); E.push(rod([k * (W + o), y, D], [k * (W + o + 0.0002), y, D], r * 0.86, r * 0.86, 10)); }
        else { L.push(rod([-W - o, y, s * D], [W + o, y, s * D], r, r, 10)); for (const k of [-1, 1]) E.push(rod([k * (W + o), y, s * D], [k * (W + o + 0.0002), y, s * D], r * 0.86, r * 0.86, 10)); }
        const z = y + r; if (i < n - 1) { L.push(rod([s * W, z, -D - o], [s * W, z, D + o], r, r, 10)); for (const k of [-1, 1]) E.push(rod([s * W, z, k * (D + o)], [s * W, z, k * (D + o + 0.0002)], r * 0.86, r * 0.86, 10)); }
      }
    }
    stage.add(fuse(...A), log, hut); stage.add(fuse(...B), log2, hut); stage.add(fuse(...E), end, hut);
    stage.add(fuse(brick(0, HW * 0.5, 0, 2 * W - 0.003, HW, 2 * D - 0.004), brick(0, -0.0008, 0, 2 * W + 0.006, 0.0022, 2 * D + 0.006)), old, hut);
    // Pignons, puis le toit : des bardeaux en rangs, la neige, le faîtage à tête de cheval.
    const R = 0.0275, over = 0.0052, wid = W + 0.0078, slope = Math.hypot(wid, R), ang = Math.atan2(R, wid);
    for (const s of [-1, 1]) stage.add(cutout([[-W, 0], [W, 0], [0, R * (W / wid)]], 0.002, 0).rotateY(s > 0 ? 0 : Math.PI).translate(0, HW + 0.0022, s * (D - 0.001)), log, hut);
    const Sa = [], Sb = [], rows = 7; for (const s of [-1, 1]) for (let j = 0; j < rows; j++) for (let i = 0; i < 9; i++) { const u = ((j + 0.55) / rows) * slope, z = -D - over + ((i + 0.5 + (j % 2) * 0.24) * 2 * (D + over)) / 9.4, g = brick(0, 0, 0, slope / rows * 1.35, 0.0011, (2 * (D + over)) / 9.8).rotateZ(-0.09).translate(u, 0.0012 + 0.0002 * ((i * 7 + j * 3) % 4), 0).rotateZ(-ang); if (s < 0) g.rotateY(Math.PI); ((i * 5 + j * 3) % 4 ? Sa : Sb).push(g.translate(0, HW + R + 0.0006, z)); }
    stage.add(fuse(...Sa), old, hut); stage.add(fuse(...Sb), log2, hut);
    // Neige : un coussin sur chaque pan, bord ondulé.
    const cushion = (s) => { const NU = 14, NV = 20, pos = [], idx = []; for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) { const v = j / NV, reach = 0.6 + 0.09 * Math.sin(v * 9 + s) + 0.05 * Math.sin(v * 23), u = (i / NU) * slope * reach, e = Math.min(1, (1 - i / NU) * 5) * Math.min(1, Math.min(v, 1 - v) * 9), z = (v - 0.5) * 2 * (D + over - 0.0006), h = 0.0022 + 0.0026 * Math.sqrt(Math.max(0, e)) * (1 + 0.15 * Math.sin(u * 700 + v * 11)); pos.push(s * (u * Math.cos(ang) + h * Math.sin(ang)), -u * Math.sin(ang) + h * Math.cos(ang), z); } for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; if (s > 0) idx.push(a, a + 1, b, a + 1, b + 1, b); else idx.push(a, b, a + 1, a + 1, b, b + 1); } return mesh(pos, idx).translate(0, HW + R + 0.0008, 0); };
    stage.add(fuse(cushion(1), cushion(-1)), snow, hut);
    stage.add(fuse(rod([0, HW + R + 0.0032, -D - over - 0.001], [0, HW + R + 0.0032, D + over + 0.0015], 0.0019, 0.0019, 10), cutout([[-0.0014, 0], [0.0042, 0.001], [0.0052, 0.0062], [0.0092, 0.0058], [0.0098, 0.0078], [0.0056, 0.0112], [0.0048, 0.0134], [0.0036, 0.0116], [0.0008, 0.0092], [-0.0016, 0.004]], 0.0022, -0.0011).rotateY(-Math.PI / 2).translate(0, HW + R + 0.0025, D + over - 0.002)), log, hut);
    // Rives découpées : dents de scie blanches, liseré rouge, « serviette » au centre.
    for (const s of [-1, 1]) {
      const lace = [], trim = [];
      for (const k of [-1, 1]) { const P = [[0, 0.001]], m = 9; P.push([slope + 0.002, 0.001], [slope + 0.002, -0.0028]); for (let i = m; i > 0; i--) { const a = ((i - 0.5) * slope) / m, w = slope / m; P.push([a + w * 0.36, -0.003], [a, -0.0056], [a - w * 0.36, -0.003]); } P.push([0, -0.0028]); const g = cutout(P.reverse(), 0.0013, 0, Array.from({ length: m }, (_, i) => [((i + 0.5) * slope) / m, -0.0016, 0.0007])).rotateZ(-ang); if (k < 0) g.applyMatrix4(new THREE.Matrix4().makeScale(-1, 1, 1)); if (k < 0) { const ix = g.index ?? null, p = g.attributes.position; if (!ix) { for (const at of Object.values(g.attributes)) for (let i = 0; i < at.count; i += 3) for (let c = 0; c < at.itemSize; c++) { const v = at.getComponent(i + 1, c); at.setComponent(i + 1, c, at.getComponent(i + 2, c)); at.setComponent(i + 2, c, v); } } void p; } lace.push(g); trim.push(rod([0, 0.0012, 0.0008], [k * wid * 1.03, 0.0012 - R * 1.03, 0.0008], 0.0009, 0.0009, 8)); }
      const place = (g) => { if (s < 0) g.rotateY(Math.PI); return g.translate(0, HW + R + 0.0012, s * (D + over + 0.0002)); };
      stage.add(fuse(...lace.map(place)), white, hut); stage.add(fuse(...trim.map(place)), red, hut);
      stage.add(place(cutout([[-0.0024, 0], [-0.0024, -0.0125], [-0.0012, -0.0112], [0, -0.0138], [0.0012, -0.0112], [0.0024, -0.0125], [0.0024, 0]].reverse(), 0.0013, 0.0008, [[0, -0.0042, 0.0011], [0, -0.0082, 0.0008]])), blue, hut);
    }
    // Fenêtres : cadres bleus et blancs, frontons, carreaux allumés.
    const frame = (x, y, z, yaw, k = 1) => { const at = (g) => g.scale(k, k, 1).rotateY(yaw).translate(x, y, z); stage.add(fuse(...[[-0.0042, 0, 0.0016, 0.0098], [0.0042, 0, 0.0016, 0.0098]].map(([a, b, w, h]) => at(brick(a, b, 0.0012, w, h, 0.0024))), at(cutout([[-0.0062, 0.0046], [0.0062, 0.0046], [0.0068, 0.0064], [0.0034, 0.0076], [0, 0.0104], [-0.0034, 0.0076], [-0.0068, 0.0064]], 0.002, 0.0006, [[0, 0.0072, 0.0009]])), at(cutout([[-0.0056, -0.0046], [-0.0062, -0.0062], [-0.0026, -0.0066], [0, -0.0084], [0.0026, -0.0066], [0.0062, -0.0062], [0.0056, -0.0046]], 0.002, 0.0006))), white, hut); stage.add(fuse(at(brick(0, 0, 0.0022, 0.0007, 0.0092, 0.0008)), at(brick(0, 0.0012, 0.0022, 0.0068, 0.0007, 0.0008)), at(brick(0, -0.0052, 0.0026, 0.0126, 0.001, 0.0026))), red, hut); return at(brick(0, 0, 0.001, 0.0068, 0.0092, 0.0008)); };
    show.panes = stage.lamp(fuse(frame(-0.0172, 0.0132, D + 0.0014, 0), frame(0.0172, 0.0132, D + 0.0014, 0)), [1, 0.62, 0.2], hut, 1).level;
    show.sides = stage.lamp(fuse(frame(W + 0.0014, 0.0138, 0, Math.PI / 2, 1.1), frame(-W - 0.0014, 0.0138, 0, -Math.PI / 2, 1.1), frame(0, 0.0148, -D - 0.0014, Math.PI, 1.15)), [1, 0.55, 0.16], hut, 0.6).level;
    show.attic = stage.lamp(new THREE.CircleGeometry(0.0026, 20).translate(0, HW + 0.0088, D + 0.0014), [1, 0.62, 0.2], hut, 0.6).level; stage.add(new THREE.TorusGeometry(0.003, 0.0008, 7, 24).translate(0, HW + 0.0088, D + 0.0014), red, hut);
    // La porte : un battant, de la lumière derrière ; le perron.
    show.hall = stage.lamp(brick(0, 0.0096, D - 0.0008, 0.0128, 0.0184, 0.0006), [1, 0.5, 0.14], hut, 0.5).level;
    stage.add(fuse(brick(-0.0074, 0.0098, D + 0.0014, 0.0018, 0.0198, 0.003), brick(0.0074, 0.0098, D + 0.0014, 0.0018, 0.0198, 0.003), cutout([[-0.0098, 0.0194], [0.0098, 0.0194], [0.0092, 0.0216], [0, 0.0252], [-0.0092, 0.0216]], 0.0024, D + 0.0004, [[0, 0.0222, 0.0009]])), red, hut);
    const leaf = (show.leaf = stage.group(v3(-0.0064, 0, D + 0.0016), hut)); stage.add(fuse(...[0, 1, 2, 3].map((i) => brick(0.0017 + i * 0.0031, 0.0098, 0, 0.0029, 0.0186, 0.0014))), blue, leaf); stage.add(fuse(brick(0.0063, 0.0044, 0.0009, 0.0122, 0.0016, 0.0008), brick(0.0063, 0.0152, 0.0009, 0.0122, 0.0016, 0.0008), ball(0.0108, 0.0098, 0.0014, 0.0011, 1, 1, 1, 10)), gold, leaf);
    stage.add(fuse(brick(0, -0.0012, D + 0.006, 0.0195, 0.0018, 0.0092), brick(0, -0.0036, D + 0.0098, 0.0165, 0.0014, 0.0034)), log2, hut); stage.add(fuse(...[-1, 1].map((k) => turned([[0.0009, 0], [0.0013, 0.0024], [0.0008, 0.004], [0.0012, 0.0066], [0.0004, 0.0084]], null, 10).translate(k * 0.0088, 0, D + 0.0098))), white, hut);
    // Cheminée, mousse aux angles.
    stage.add(fuse(brick(0.0148, HW + 0.02, -0.008, 0.0066, 0.022, 0.0066), brick(0.0148, HW + 0.0312, -0.008, 0.0082, 0.0018, 0.0082)), white, hut); stage.add(brick(0.0148, HW + 0.0322, -0.008, 0.0042, 0.0006, 0.0042), black, hut);
    let q = 3; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647; stage.add(fuse(...Array.from({ length: 34 }, () => { const a = rnd() * 4 | 0, k = rnd() * 2 - 1, y = rnd() ** 2 * 0.008, p = a < 2 ? [(a ? 1 : -1) * (W + 0.0014), y, k * D] : [k * W, y, (a - 2 ? 1 : -1) * (D + 0.0014)]; return a === 3 && Math.abs(k) < 0.45 ? ball(W, 0.002, D, 0.0016, 1, 0.7, 1, 7) : ball(...p, 0.0016 + 0.001 * rnd(), 1, 0.65, 1, 8); })), moss, hut);
  }
  // Pattes : cuisse emplumée, tarse écailleux, trois doigts et l'ergot.
  const scaly = paint('#d99a2c', 0.42), claw = paint('#2c1c10', 0.3), down = paint('#b8562a', 0.75), plume = paint('#8c3a1c', 0.75);
  const legs = [-1, 1].map((s) => {
    const thigh = stage.group(v3(0, 0, 0), isba), shin = stage.group(v3(0, 0, 0), isba), foot = stage.group(v3(0, 0, 0), isba);
    stage.add(turned([[0.0022, 0], [0.0062, 0.1], [0.0076, 0.32], [0.0062, 0.62], [0.0036, 0.9], [0.002, 1]], null, 18), down, thigh);
    stage.add(fuse(...Array.from({ length: 30 }, (_, i) => { const u = 0.12 + 0.8 * (i / 30), a = i * 2.4, R = 0.0074 * Math.sin(Math.PI * (0.18 + 0.72 * u)) + 0.0006; return new THREE.SphereGeometry(1, 8, 6).scale(0.0021, 0.115, 0.0011).rotateX(0.006).translate(0, u, R).rotateY(a); })), plume, thigh);
    stage.add(limb(0.0024, 0.0019), scaly, shin); stage.add(fuse(...Array.from({ length: 9 }, (_, i) => new THREE.SphereGeometry(1, 10, 6).scale(0.0025, 0.05, 0.0025).translate(0, 0.08 + i * 0.105, 0.0002))), paint('#c4801e', 0.4), shin); stage.add(ball(0, 0, 0, 0.0033, 1, 1, 1, 14), scaly, foot);
    const joint = stage.add(ball(0, 0, 0, 0.0031, 1, 1, 1, 14), scaly, isba);
    const toes = [[-0.55, 0.0145], [0, 0.0165], [0.55, 0.0145], [Math.PI, 0.0088]]; stage.add(fuse(...toes.flatMap(([a, l]) => { const p = (k, y) => [l * k * Math.sin(a), y, l * k * Math.cos(a)]; return [rod([0, 0, 0], p(0.5, 0.0012), 0.0022, 0.0018, 10), ball(...p(0.5, 0.0012), 0.0019, 1, 1, 1, 10), rod(p(0.5, 0.0012), p(0.95, -0.0012), 0.0018, 0.0014, 10), ball(...p(0.95, -0.0012), 0.0015, 1, 1, 1, 8)]; })), scaly, foot);
    stage.add(fuse(...toes.map(([a, l]) => { const p = (k, y) => [l * k * Math.sin(a), y, l * k * Math.cos(a)]; return rod(p(0.96, -0.0008), p(1.24, -0.0028), 0.0011, 0.0001, 7); })), claw, foot);
    return { s, thigh, shin, foot, joint };
  });
  const pose = (yaw, lift, feet) => {
    hut.rotation.y = yaw; hut.position.y = lift; const f = v3(Math.sin(yaw), 0, Math.cos(yaw)), side = v3(Math.cos(yaw), 0, -Math.sin(yaw)), A = 0.03, B = 0.037;
    legs.forEach((l, i) => {
      const hip = side.clone().multiplyScalar(l.s * 0.0165).addScaledVector(f, -0.001).setY(lift + 0.002), [dx, dy, dz] = feet[i], foot = side.clone().multiplyScalar(l.s * 0.0232).addScaledVector(f, 0.0015).add(v3(dx, 0.0042 + dy, dz)), d = foot.clone().sub(hip), L = Math.min(A + B - 0.0002, d.length()), a = (A * A - B * B + L * L) / (2 * L), h = Math.sqrt(Math.max(0, A * A - a * a)); d.normalize();
      const pole = f.clone().multiplyScalar(-1).addScaledVector(side, l.s * 0.55); pole.addScaledVector(d, -pole.dot(d)).normalize(); const knee = hip.clone().addScaledVector(d, a).addScaledVector(pole, h); knee.y = Math.max(0.006, knee.y);
      stretch(l.thigh, hip, knee); stretch(l.shin, knee, foot); l.joint.position.copy(knee); l.foot.position.copy(foot); l.foot.rotation.set(0, yaw, 0);
    });
  };
  // Portillons et fonds des deux nids ; les œufs peints.
  const wickets = NIDS.map(({ x }, i) => {
    const g = stage.group(V(x, NID.front, 0)), b = stage.group(V(x, NID.back, 0)), h = NID.half - 0.0022, n = 8;
    stage.add(fuse(...Array.from({ length: n }, (_, j) => { const u = -h + ((j + 0.5) * 2 * h) / n, w = h / n - 0.0004; return cutout([[u - w, 0], [u + w, 0], [u + w, 0.027], [u, 0.0335], [u - w, 0.027]], 0.0022, -0.0011); })), white, g); stage.add(fuse(...[0.0075, 0.021].map((y) => brick(0, y, 0.0018, 2 * h, 0.0032, 0.0014))), red, g); stage.add(fuse(...Array.from({ length: n }, (_, j) => ball(-h + ((j + 0.5) * 2 * h) / n, 0.0142, 0.0014, 0.0013, 1, 1, 0.6, 8))), blue, g);
    stage.add(fuse(...Array.from({ length: 9 }, (_, j) => rod([-h + ((j + 0.5) * 2 * h) / 9, 0, 0], [-h + ((j + 0.5) * 2 * h) / 9, 0.032 + 0.0015 * Math.sin(j * 2), 0], 0.0033, 0.003, 9))), log2, b); return { g, b, i };
  });
  const eggs = [-1, 1].map((s, i) => { const g = stage.group(v3(0, 0, 0)); stage.add(ball(0, 0.0082, 0, 0.0068, 1, 1.28, 1, 24), i ? red : white, g); stage.add(fuse(...[-0.0032, 0.0032].map((y) => new THREE.TorusGeometry(Math.sqrt(1 - (y / 0.0087) ** 2) * 0.0068, 0.0005, 6, 30).rotateX(Math.PI / 2).translate(0, 0.0082 + y, 0)), ...Array.from({ length: 10 }, (_, j) => ball(0.0069 * Math.cos(j * 0.628), 0.0082 + 0.0012 * (j % 2 ? 1 : -1), 0.0069 * Math.sin(j * 0.628), 0.0009, 1, 1, 1, 6))), i ? gold : red, g); return { g, s, k: 0 }; });

  // ── Le rideau de branches.
  const strands = Array.from({ length: 21 }, (_, i) => { const u = -0.0735 + i * 0.0072, g = stage.group(V(X(u), RIDEAU(u), 0.0455)); g.rotation.order = 'YXZ'; g.rotation.y = Math.atan(0.27); const L = 0.0385 + 0.003 * Math.sin(i * 3), A = []; for (let j = 0; j < 7; j++) A.push(new THREE.SphereGeometry(1, 8, 5).scale(0.0023, 0.0037, 0.0007).rotateZ((j % 2 ? 1 : -1) * 0.6).translate((j % 2 ? 1 : -1) * 0.0018, -0.005 - j * 0.0051, 0.0004 * Math.sin(j))); stage.add(rod([0, 0, 0], [0, -L, 0], 0.0009, 0.0005, 6), old, g); stage.add(fuse(...A), i % 3 ? moss : leafy, g); return { g, x: X(u), y: RIDEAU(u), k: 0, v: 0, i }; });

  // ── Le mortier, et Baba Yaga dedans.
  const mortar = stage.group(v3(0, 0, 0)), tub = stage.group(v3(0, 0, 0), mortar), oak = paint('#7a4a26', 0.5), iron = stage.mat('#4a4644', { metal: true, rough: 0.45 });
  stage.add(turned([[0, 0.0002], [0.0125, 0], [0.0135, 0.0018], [0.0122, 0.004], [0.0142, 0.0075], [0.0188, 0.0165], [0.0206, 0.0258], [0.0212, 0.0274], [0.0196, 0.0284], [0.0176, 0.0268], [0.0158, 0.014], [0.0132, 0.0032], [0, 0.0024]], null, 44), oak, tub); stage.add(fuse(hoop(O, 0, 0.0106, 0.0165, 0.0009, 'z', { n: 44 }), hoop(O, 0, 0.0218, 0.02, 0.001, 'z', { n: 44 })), iron, tub);
  stage.add(fuse(...Array.from({ length: 12 }, (_, i) => { const a = (i * TAU) / 12; return ball(0.0188 * Math.cos(a), 0.0163, 0.0188 * Math.sin(a), 0.0015, 1, 1, 1, 8); })), gold, tub);
  const witch = stage.group(v3(0, 0.019, -0.0135), mortar), shawl = paint('#7a1f2c', 0.6), skirt = paint('#2a4a3a', 0.65), hair = paint('#cfc9be', 0.6), cloth = paint('#c8862a', 0.55);
  stage.add(turned([[0.0078, 0], [0.0086, 0.006], [0.0092, 0.0125], [0.0078, 0.02], [0.0044, 0.0235], [0.002, 0.0246]], null, 24).scale(1, 1, 0.78), shawl, witch); stage.add(turned([[0.0094, -0.002], [0.0088, 0.0055]], null, 24).scale(1, 1, 0.8), skirt, witch);
  stage.add(fuse(...Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (0.02 + (0.96 * i) / 12); return rod([0.0088 * Math.cos(a), 0.0128, 0.0072 * Math.sin(a)], [0.0098 * Math.cos(a), 0.0088, 0.0082 * Math.sin(a)], 0.0007, 0.0002, 5); }), ...[-1, 0, 1].map((i) => ball(i * 0.004, 0.0168, 0.0066 - 0.0008 * Math.abs(i), 0.0012, 1, 1, 0.5, 8))), cloth, witch);
  const crone = stage.group(v3(0, 0.0262, 0.0036), witch);
  stage.add(fuse(ball(0, 0.0044, 0, 0.0062, 0.92, 1.08, 0.94, 22), rod([0, 0.0044, 0.0052], [0, 0.0012, 0.0122], 0.0021, 0.0011, 10), ball(0, 0.0011, 0.0122, 0.0013, 1, 1, 1, 8), ball(0, -0.0018, 0.0046, 0.0026, 1, 0.8, 1.1, 10), ...[-1, 1].map((s) => ball(s * 0.0034, 0.0026, 0.0042, 0.0022, 1, 0.9, 0.8, 10))), skin, crone); stage.add(fuse(...[-1, 1].map((s) => rod([s * 0.0042, 0.0074, 0.0046], [s * 0.0012, 0.0062, 0.0062], 0.0009, 0.0005, 6)), ...[-1, 1].map((s) => pipe([[s * 0.0052, 0.0072, 0.0028], [s * 0.0066, 0.001, 0.0032], [s * 0.0062, -0.0062, 0.0042]], 0.0011, { sides: 6 }))), hair, crone);
  stage.add(fuse(...[-1, 1].map((s) => ball(s * 0.0024, 0.0052, 0.0056, 0.001, 1, 1, 0.6, 9))), black, crone); show.gaze = stage.lamp(fuse(...[-1, 1].map((s) => ball(s * 0.0024, 0.0052, 0.0062, 0.0005, 1, 1, 0.6, 7))), [0.6, 1, 0.3], crone, 0.8).level;
  { const N = 26, K = 12, pos = [], idx = []; for (let i = 0; i <= K; i++) for (let j = 0; j <= N; j++) { const p = (i / K) * 1.95, a = Math.PI * (-0.28 - 1.44 * (j / N)) , r = 0.0076 * (1 + 0.05 * Math.sin(j * 3) * (i / K)); pos.push(r * Math.sin(p) * Math.cos(a) * 0.98, 0.0048 + r * Math.cos(p) * 1.1, r * Math.sin(p) * Math.sin(a) * 1.02); } for (let i = 0; i < K; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, b = a + N + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); } const kerchief = stage.mat('#b3261c', { rough: 0.5 }); kerchief.side = THREE.DoubleSide; stage.add(mesh(pos, idx), kerchief, crone); stage.add(fuse(ball(0, -0.0034, 0.0042, 0.0018, 1.2, 0.8, 0.9, 10), rod([0, -0.0036, 0.0044], [-0.0032, -0.0078, 0.0062], 0.0013, 0.0018, 7), rod([0, -0.0036, 0.0044], [0.003, -0.0082, 0.0062], 0.0013, 0.0018, 7)), kerchief, crone); }
  const armR = stage.group(v3(0.0078, 0.0192, 0.0008), witch), armL = stage.group(v3(-0.0078, 0.0192, 0.0008), witch);
  for (const [a, s] of [[armR, 1], [armL, -1]]) { stage.add(fuse(ball(0, 0, 0, 0.0034, 1, 0.9, 0.9, 12), rod([0, 0, 0], [s * 0.0092, -0.0068, 0.0034], 0.0032, 0.0025, 12)), shawl, a); stage.add(fuse(rod([s * 0.0092, -0.0068, 0.0034], [s * 0.0128, -0.0028, 0.0092], 0.0015, 0.0013, 8), ball(s * 0.013, -0.0026, 0.0096, 0.002, 1, 1, 1, 10)), skin, a); }
  stage.add(fuse(rod([0.0152, -0.027, 0.0122], [0.0118, 0.018, 0.0078], 0.0014, 0.0014, 10), turned([[0, -0.001], [0.003, 0], [0.0036, 0.004], [0.0026, 0.0095], [0.0014, 0.013]], null, 16).translate(0.0155, -0.035, 0.0126)), oak, armR); // le pilon
  const broom = stage.group(v3(-0.013, -0.0026, 0.0096), armL); stage.add(rod([0.002, 0.014, 0.004], [-0.006, -0.021, -0.014], 0.0011, 0.0012, 8), end, broom); stage.add(fuse(...Array.from({ length: 22 }, (_, i) => { const a = i * 2.4, q = 0.0052 * Math.sqrt(i / 22); return rod([-0.006, -0.021, -0.014], [-0.0105 + q * Math.cos(a), -0.0375 + 0.002 * Math.sin(i), -0.0245 + q * Math.sin(a)], 0.0008, 0.0004, 5); }), new THREE.TorusGeometry(0.0021, 0.0007, 6, 14).rotateX(Math.PI / 2.6).translate(-0.0066, -0.0236, -0.0156)), straw, broom);
  const gust = uniform(0), wind = stage.group(v3(0, 0, 0), mortar); stage.add(fuse(...Array.from({ length: 14 }, (_, i) => { const a = i * 0.45, r = 0.009 + 0.0008 * i; return shaft([r * 1.5 * Math.cos(a + 0.7), -0.02 - 0.0024 * i, r * 1.5 * Math.sin(a + 0.7)], [r * Math.cos(a), -0.001 - 0.0014 * i, r * Math.sin(a)], 0.001, 0.0022, 6); })), beamMaterial(gust, [1.6, 2.6, 3]), wind).renderOrder = 6;

  // ── Le bouleau : quatorze tronçons articulés.
  const E = t.engine, SEG = 15, root = V(...BOULEAU.root, 0), tip0 = V(...BOULEAU.at, 0);
  const birch = Array.from({ length: SEG }, (_, i) => {
    const g = stage.group(v3(0, 0, 0)), r = (k) => 0.0046 * (1 - 0.72 * k), a = r(i / SEG), b = r((i + 1) / SEG); stage.add(fuse(limb(a, b, 14), new THREE.SphereGeometry(b, 12, 8).scale(1, b / 0.0125, 1).translate(0, 1, 0)), bark, g);
    stage.add(fuse(...Array.from({ length: 4 }, (_, j) => { const q = i * 2.1 + j * 1.9, l = a * (0.45 + 0.3 * Math.sin(i * 3 + j)); return new THREE.SphereGeometry(1, 8, 5).scale(l, 0.05, 0.0006).translate(0, 0.14 + j * 0.23, a * 0.985 - (a - b) * (0.14 + j * 0.23)).rotateY(q); })), black, g); return g;
  });
  const sprays = Array.from({ length: 13 }, (_, i) => { const g = stage.group(v3(0, 0, 0)), A = [], B = [], a = i * 2.4, l = 0.02 - 0.0006 * i; const p = (u) => [l * u * Math.cos(a), 0.007 * u - 0.017 * u * u, l * u * Math.sin(a)]; stage.add(pipe([p(0), p(0.35), p(0.7), p(1)], 0.0006, { sides: 5 }), old, g); for (let j = 0; j < 9; j++) { const u = 0.3 + 0.085 * j, [x, y, z] = p(u); (j % 3 ? A : B).push(new THREE.SphereGeometry(1, 8, 5).scale(0.0019, 0.0027, 0.0006).rotateX(j).rotateY(j * 2.1).translate(x + 0.0022 * Math.sin(j * 5), y - 0.002, z + 0.0022 * Math.cos(j * 5))); } stage.add(fuse(...A), leafy, g); stage.add(fuse(...B), moss, g); return { g, at: 7 + (i * 7.6) / 13, i }; });
  const sling = stage.group(v3(0, 0, 0)); stage.add(fuse(new THREE.TorusGeometry(0.0158, 0.0012, 8, 36).rotateX(Math.PI / 2), ...Array.from({ length: 8 }, (_, i) => { const a = (i * TAU) / 8; return pipe([[0.0158 * Math.cos(a), 0, 0.0158 * Math.sin(a)], [0.0145 * Math.cos(a), -0.008, 0.0145 * Math.sin(a)], [0.008 * Math.cos(a), -0.0145, 0.008 * Math.sin(a)]], 0.0007, { sides: 5 }); }), ...[0, 1, 2].map((i) => rod([0.0158 * Math.cos(i * 2.094), 0, 0.0158 * Math.sin(i * 2.094)], [0, 0.021, 0], 0.0006, 0.0006, 5))), straw, sling);
  const curveAt = (k, wag, pull, u) => { // k : 0 dressé, 1 ployé
    const up = v3(root.x + 0.004 * u + wag * u * u, 0.155 * u, root.z + 0.35 * wag * u * u), T = v3(tip0.x, 0.047 - 0.003 * pull, tip0.z + 0.006 * pull), h = 0.142 - 0.006 * pull, q = 1 - u, bent = v3(0, 0, 0).addScaledVector(root, q * q * q).addScaledVector(v3(root.x - 0.002, h, root.z), 3 * q * q * u).addScaledVector(v3(T.x + (root.x - T.x) * 0.25, h * 1.02, T.z + (root.z - T.z) * 0.3), 3 * q * u * u).addScaledVector(T, u * u * u); return up.lerp(bent, k);
  };

  // ── Les oies-cygnes, sur leurs perchoirs au-dessus du rail.
  const rail = t.ramps?.oies ?? t.tracks.find((q) => q.name === 'oies'), spot = (s) => { const i = clamp(Math.round(s * (rail.n - 1)), 0, rail.n - 2), a = rail.point(i), b = rail.point(i + 1); return { p: V(a[0], a[1], a[2]), yaw: Math.atan2(b[1] - a[1], b[0] - a[0]) }; };
  const geese = [0.3, 0.4, 0.5].map((s, i) => { const { p, yaw } = spot(s), g = stage.group(p.clone().setY(p.y + 0.056)); g.rotation.y = yaw; const n = v3(Math.sin(yaw), 0, Math.cos(yaw)).multiplyScalar(-0.0235), a = p.clone().add(n).setY(p.y + 0.004), c = p.clone().setY(p.y + 0.0475); stage.add(pipe([a.toArray(), [a.x, p.y + 0.03, a.z], [a.x * 0.6 + c.x * 0.4, p.y + 0.044, a.z * 0.6 + c.z * 0.4], c.toArray()], 0.0013, { sides: 8 }), brass); return { g, s, home: g.position.clone(), yaw, beat: swan(stage, g, { k: 1.05 }), i, k: 0 }; });

  // ── Les crânes-lanternes.
  const lanterns = PALIS.ys.map((y, i) => { const g = stage.group(V(PALIS.x + 0.0158, y, 0.0525)); g.rotation.order = 'YXZ'; g.rotation.y = -0.75 + 0.14 * (i - 1); g.rotation.x = -0.6; const h = stage.group(v3(0, 0, 0), g); stage.add(skullBone(0.0082), bone, h); stage.add(skullDark(0.0082), black, h); stage.add(rod([0, -0.016, -0.001], [0, -0.004, 0], 0.0022, 0.0022, 10), bone, g); const eye = stage.lamp(fuse(...[-1, 1].map((s) => ball(s * 0.0032, -0.0005, 0.0069, 0.0016, 1, 1, 0.8, 12))), [1, 0.6, 0.1], h, 0).level, heat = uniform(0); stage.add(fuse(...[-1, 1].map((s) => shaft([s * 0.008, -0.004, 0.034], [s * 0.0032, -0.0005, 0.0075], 0.0052, 0.0011, 14))), beamMaterial(heat, [6, 3.2, 0.7]), h).renderOrder = 6; return { h, eye, heat, i }; });

  // ── Le poêle : la braise, et le chat.
  const ember = stage.lamp(fuse(...Array.from({ length: 16 }, (_, i) => ball((((i * 7) % 16) / 15 - 0.5) * 0.04, 0.0026 + 0.0012 * Math.sin(i * 3), -((i * 5) % 7) * 0.0012, 0.0026, 1.2, 0.7, 1, 8))), [1, 0.24, 0.03], undefined, 0.4); ember.mesh.position.copy(V(FOUR.x, FOUR.back - 0.006, 0));
  const fur = paint('#1d1a1e', 0.7), cat = stage.group(V(X(0.167), 0.757, 0.0517)); cat.rotation.y = -0.35; cat.scale.setScalar(1.12);
  stage.add(fuse(ball(0, 0.0058, 0, 0.0062, 1.7, 0.92, 1.05, 24), ball(-0.0062, 0.0055, 0.0006, 0.006, 1.1, 0.95, 1.1, 18), ...[-1, 1].map((s) => rod([0.0075, 0.0022, s * 0.0028], [0.0142, 0.0014, s * 0.0036], 0.0021, 0.0017, 10))), fur, cat); stage.add(fuse(...[-1, 1].map((s) => ball(0.0146, 0.0014, s * 0.0036, 0.0019, 1.2, 0.8, 1, 10))), white, cat);
  const chat = stage.group(v3(0.0105, 0.0112, 0), cat); stage.add(fuse(ball(0, 0, 0, 0.005, 0.95, 0.92, 1.05, 20), ball(0.0035, -0.0014, 0, 0.0024, 1, 0.8, 1.2, 12), ...[-1, 1].map((s) => new THREE.ConeGeometry(0.0019, 0.0044, 8).translate(-0.0004, 0.0056, s * 0.0029))), fur, chat); stage.add(fuse(ball(0.0056, -0.0009, 0, 0.0007, 1, 0.8, 1.2, 8), ...[-1, 1].map((s) => ball(0.0046, -0.0022, s * 0.0012, 0.0013, 1, 0.8, 1, 8))), white, chat); const pupils = stage.lamp(fuse(...[-1, 1].map((s) => ball(0.0041, 0.0011, s * 0.002, 0.0011, 0.6, 1, 1, 10))), [0.55, 0.9, 0.2], chat, 0.6); stage.add(new THREE.TorusGeometry(0.0043, 0.0008, 7, 24).rotateY(Math.PI / 2).rotateZ(0.5).translate(-0.0022, -0.0032, 0), gold, chat);
  const tail = stage.group(v3(-0.0125, 0.0045, 0), cat); stage.add(pipe([[0, 0, 0], [-0.005, -0.001, 0.003], [-0.007, -0.004, 0.009], [-0.004, -0.0095, 0.012], [0.001, -0.0128, 0.0118]], (u) => 0.0018 - 0.0006 * u, { step: 0.0015 }), fur, tail);

  // ── La poupée de Vassilissa, dans son creux de mousse.
  const doll = stage.group(V(0.0275, 0.3965, 0.03)); doll.rotation.y = 0.5; doll.scale.setScalar(1.05);
  stage.add(turned([[0.0088, 0.0002], [0.0092, 0.0018], [0.0068, 0.009], [0.0042, 0.0156], [0.003, 0.018]], null, 28), red, doll); stage.add(fuse(hoop(O, 0, 0.003, 0.009, 0.0007, 'z', { n: 34 }), hoop(O, 0, 0.0052, 0.0083, 0.0005, 'z', { n: 34 })), gold, doll); stage.add(turned([[0.0074, 0.0032], [0.0058, 0.0105], [0.0044, 0.0145]], null, 20).scale(0.62, 1, 0.5).translate(0, 0, 0.0046), white, doll);
  const nod = stage.group(v3(0, 0.0208, 0), doll); stage.add(ball(0, 0, 0, 0.0056, 1, 1, 0.95, 22), blue, nod); stage.add(ball(0, -0.0002, 0.0017, 0.0045, 0.94, 0.98, 0.95, 20), paint('#efc9a2', 0.5), nod); stage.add(fuse(...[-1, 1].map((s) => ball(s * 0.0016, 0.0004, 0.0058, 0.0005, 1, 1.2, 0.5, 8))), black, nod); stage.add(fuse(...[-1, 1].map((s) => ball(s * 0.0024, -0.001, 0.0053, 0.0008, 1, 1, 0.4, 8)), ball(0, -0.0018, 0.0058, 0.0006, 1.3, 0.6, 0.5, 8)), red, nod); stage.add(pipe([[-0.0032, 0.0026, 0.0042], [0, 0.0034, 0.0052], [0.0032, 0.0026, 0.0042]], 0.0008, { sides: 6 }), straw, nod);
  const wave = [-1, 1].map((s) => { const a = stage.group(v3(s * 0.0036, 0.0148, 0), doll); stage.add(rod([0, 0, 0], [s * 0.0052, -0.0058, 0.0014], 0.0019, 0.0015, 10), white, a); stage.add(ball(s * 0.0055, -0.0064, 0.0015, 0.0015, 1, 1, 1, 10), paint('#efc9a2', 0.5), a); return a; });
  const candle = stage.lamp(turned([[0, 0], [0.0014, 0.0018], [0.0011, 0.0042], [0, 0.0085]], null, 10), [1, 0.55, 0.14], undefined, 0); candle.mesh.position.copy(V(0.0385, 0.4055, 0.0375)); stage.add(turned([[0.0022, 0], [0.0021, 0.0072], [0, 0.007]], [0.0385, 0.4055, 0.03], 14), white);

  // ── Les cavaliers, dans la trouée.
  const riders = [{ coat: '#f2efe4', mane: '#d6d8d4', cape: '#dfe6e6', trim: '#d9a83a', skin: '#e4bc94' }, { coat: '#a8281a', mane: '#d9782a', cape: '#7a1218', trim: '#e8b23c', skin: '#dca67c' }, { coat: '#17161d', mane: '#2e2c3a', cape: '#2c2a58', trim: '#8a94b8', skin: '#94a2b8' }].map((c, i) => { const g = stage.group(v3(0, 0, 0)); g.scale.setScalar(1.18); return { g, beat: horseman(stage, g, c), i, u: 0, v: 0 }; });

  // ── L'Oiseau de feu, au faîte d'un pin mort.
  const pole = V(X(0), 1.372, 0), bird = stage.group(v3(pole.x, 0.158, pole.z)); stage.add(tube([[X(0.004), 1.374, 0.045], [X(-0.002), 1.373, 0.1], [X(0), 1.372, 0.15]], (u) => 0.0052 - 0.0022 * u, { sides: 10 }), old); stage.add(fuse(...[[0.1, 1, 0.028], [0.122, -1, 0.024], [0.078, -1, 0.02]].map(([z, s, l]) => pipe([[pole.x, z, pole.z], [pole.x + s * l * 0.6, z + 0.004, pole.z + 0.003], [pole.x + s * l, z + 0.012, pole.z + 0.004]], (u) => 0.0022 - 0.0014 * u, { sides: 7 }))), old); stage.add(fuse(ball(pole.x + 0.018, 0.1075, pole.z + 0.003, 0.0045, 1.8, 0.5, 0.9), ball(pole.x - 0.016, 0.1285, pole.z + 0.003, 0.004, 1.7, 0.5, 0.9)), snow);
  const flame = stage.mat([0.86, 0.13, 0.02], { rough: 0.28, glow: vec3(0.14, 0.02, 0.002) }), ember2 = stage.mat([1, 0.5, 0.08], { metal: true, rough: 0.25, glow: vec3(0.1, 0.035, 0.003) });
  stage.add(fuse(ball(0, 0.0085, 0, 0.0082, 0.86, 1.28, 0.92, 24), ball(0, 0.0168, 0.0024, 0.005, 1, 1.35, 1, 16)), flame, bird); stage.add(fuse(...Array.from({ length: 22 }, (_, i) => { const a = (i % 7 - 3) * 0.36, y = 0.003 + 0.0036 * Math.floor(i / 7); return ball(0.0074 * Math.sin(a), y + 0.001 * (i % 2), 0.0074 * Math.cos(a), 0.0016, 1, 1.3, 0.5, 8); })), ember2, bird);
  const crest = stage.group(v3(0, 0.0235, 0.004), bird); stage.add(ball(0, 0, 0, 0.0043, 0.95, 1, 1.08, 18), flame, crest); stage.add(rod([0, -0.0004, 0.0036], [0, -0.0014, 0.0088], 0.0015, 0.0002, 8), gold, crest); stage.add(fuse(...[-1, 1].map((s) => ball(s * 0.0032, 0.0009, 0.0024, 0.0008, 1, 1, 1, 8))), black, crest); stage.add(fuse(...[-2, -1, 0, 1, 2].flatMap((i) => [rod([0, 0.003, 0], [i * 0.0026, 0.0098 - Math.abs(i) * 0.0008, -0.001], 0.0004, 0.0004, 5), ball(i * 0.0026, 0.0102 - Math.abs(i) * 0.0008, -0.001, 0.0011, 1, 1, 1, 8)])), ember2, crest);
  const quill = (l, w) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(w * 0.35, l * 0.3, w * 1.1, l * 0.62, w * 0.72, l * 0.9); s.quadraticCurveTo(w * 0.3, l * 1.06, 0, l * 1.05); s.quadraticCurveTo(-w * 0.3, l * 1.06, -w * 0.72, l * 0.9); s.bezierCurveTo(-w * 1.1, l * 0.62, -w * 0.35, l * 0.3, 0, 0); return new THREE.ExtrudeGeometry(s, { depth: 0.0006, bevelEnabled: true, bevelSize: 0.0003, bevelThickness: 0.0003, bevelSegments: 1, curveSegments: 10 }); };
  const tails = Array.from({ length: 6 }, (_, i) => { const g = stage.group(v3(0, 0.0045, -0.0055 - 0.0009 * Math.abs(i - 2.5)), bird), l = 0.052 - 0.0022 * Math.abs(i - 2.5); stage.add(quill(l, 0.0086), i % 2 ? flame : ember2, g); stage.add(fuse(rod([0, 0, 0.001], [0, l * 0.8, 0.001], 0.0007, 0.0004, 6), new THREE.TorusGeometry(0.0053, 0.0006, 6, 24).translate(0, l * 0.82, 0.0014)), gold, g); const eye = stage.lamp(new THREE.CircleGeometry(0.0049, 24).translate(0, l * 0.82, 0.0014), [1, 0.36, 0.05], g, 0.1).level, core = stage.lamp(new THREE.CircleGeometry(0.0021, 18).translate(0, l * 0.82, 0.002), [0.2, 0.75, 1], g, 0.1).level; return { g, eye, core, i }; });
  const wings = [-1, 1].map((s) => { const g = stage.group(v3(s * 0.006, 0.0145, -0.001), bird); stage.add(fuse(...Array.from({ length: 7 }, (_, i) => quill(0.026 - 0.0017 * i, 0.0032).rotateZ(-s * (0.15 + 0.24 * i)).translate(s * 0.0014 * i * 0.5, -0.0006 * i, -0.0005 * i))), flame, g); stage.add(fuse(...Array.from({ length: 6 }, (_, i) => quill(0.0145 - 0.001 * i, 0.0028).rotateZ(-s * (0.2 + 0.27 * i)).translate(0, 0, 0.0009))), ember2, g); return { g, s }; });
  const halo = uniform(0); const aura = stage.group(v3(0, 0.03, -0.012), bird); stage.add(fuse(...Array.from({ length: 24 }, (_, i) => { const a = (i * TAU) / 24, l = i % 2 ? 0.07 : 0.092; return shaft([l * Math.cos(a), l * Math.sin(a), 0], [0.012 * Math.cos(a), 0.012 * Math.sin(a), 0], 0.0055, 0.0012, 7); })), beamMaterial(halo, [6, 2, 0.35]), aura).renderOrder = 6;

  // ── Les amanites : chapeau laqué rouge, verrues blanches, une lueur quand elles frappent ; dévidoir du fuseau.
  const caps = [...BOUEES, AMANITE].map(([x, y], i) => {
    const g = stage.group(V(x, y, 0.0445)), R = 0.0245, Z = 0.0225, P = [[0, 0, 0.0036], ...Array.from({ length: 5 }, (_, j) => [0.48 + 0.06 * (j % 2), j * 1.257 + i, 0.0028 + 0.0008 * Math.sin(j * 3)]), ...Array.from({ length: 10 }, (_, j) => [0.82 + 0.06 * (j % 2), j * 0.628 + i * 2 + 0.3, 0.0017 + 0.0005 * Math.sin(j * 5)])], heat = uniform(0);
    stage.add(turned([[0.0205, -0.0004], [R * 0.985, 0.0002], [R, 0.0022], ...Array.from({ length: 12 }, (_, j) => { const a = ((j + 1) / 12) * Math.PI / 2; return [R * Math.cos(a), 0.0022 + Z * Math.sin(a)]; })], null, 44), stage.mat('#b3140c', { rough: 0.16, glow: vec3(0.9, 0.05, 0.01).mul(heat) }), g);
    stage.add(fuse(...P.map(([q, a, r]) => { const c = Math.sqrt(1 - q * q); return new THREE.SphereGeometry(r, 12, 8).scale(1, 0.55, 1).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, v3((q * Math.cos(a)) / R, c / Z, (q * Math.sin(a)) / R).normalize())).translate(R * q * Math.cos(a), 0.0024 + Z * c, R * q * Math.sin(a)); })), stage.mat('#f4ecd8', { rough: 0.7, glow: vec3(0.5, 0.3, 0.16).mul(heat) }), g); return { g, heat, k: 0, v: 0 };
  });
  { const g = stage.spinners[0]; g.children.forEach((c, i) => (c.visible = i === 0)); stage.add(fuse(...[0, Math.PI / 2].map((a) => slab(0.034, 0.024, 0.0014).rotateX(a))), log, g); stage.add(turned([[0.0006, -0.0225], [0.0014, -0.02], [0.0016, -0.0155], [0.0062, -0.009], [0.0074, 0], [0.0062, 0.009], [0.0016, 0.0155], [0.0014, 0.02], [0.0006, 0.0225]], null, 22).rotateZ(Math.PI / 2), white, g); stage.add(fuse(...Array.from({ length: 9 }, (_, i) => new THREE.TorusGeometry(0.0075 - 0.00008 * (i - 4) ** 2, 0.0006, 5, 22).rotateY(Math.PI / 2 + 0.12 * (i % 2 ? 1 : -1)).translate((i - 4) * 0.0017, 0, 0))), red, g); stage.add(fuse(...[-1, 1].flatMap((s) => [-1, 1].map((k) => brick(s * 0.0142, k * 0.0072, 0, 0.0036, 0.003, 0.002)))), red, g); }

  // Dans la descente : la mare s'ouvre.
  const print = printed(stage, MARE, 6, pond, ['#0a4a5a', '#c8f4ff']), open = hatchway(stage, MARE, { need: 6, hub: 0.0125, mats: print.mats, rim: brass }), light = markers(stage, BEACONS), choose = signs(stage, [[RAMPS.oies[0][0], 0.607], [X(0), 0.64], [0.5265, 0.607]]);
  void steel; void cyl; void box; let lookYaw = 0, last = v3(0, 0, 0), vel = v3(0, 0, 0);

  return (game, dt) => {
    open(game, dt); light(game, dt); choose(game, dt);
    print.heat.value = 0.4 + 0.25 * game.panels + 0.12 * Math.sin(stage.time * 2.4);
    const now = stage.time, off = game.tilted ? 0 : 1, k = (v) => 1 - Math.exp(-dt * v), age = (at) => Math.max(0, game.now - (at ?? -9)), kick = (at, v) => Math.exp(-age(at) * v);
    const final = !!game.mode?.final, couvee = game.multi?.kind === 'couvee', envol = game.multi?.kind === 'envol', idle = !!game.over;
    // Le ciel suit les cavaliers ; sans eux, la nuit claire.
    const riding = age(game.rideAt) < 20 && game.rider >= 0, want = idle ? [2, 0, 1][Math.floor(now / 14) % 3] : final ? 1 : riding ? game.rider : 2;
    if (want !== to && fade >= 1) { from = to; to = want; fade = 0; }
    if (fade < 1) { fade = Math.min(1, fade + dt / 0.9); if (fade >= 1 || (show.frame = (show.frame ?? 0) + 1) % 4 === 0) back.redraw((g) => { g.globalAlpha = 1; g.drawImage(pics[from], 0, 0); g.globalAlpha = soft(fade); g.drawImage(pics[to], 0, 0); g.globalAlpha = 1; }); }
    back.level.value = off * [0.62, 0.7, 0.75][to] + 0.05;

    // L'isba : elle tourne, se dresse, marche, s'assoit, tremble quand elle couve.
    const H = t.isba, turning = Math.sin(Math.PI * clamp(H.face)), knock = kick(game.knockAt, 7), spit = kick(game.spitAt, 6), sit = H.brood || H.hut.hole.balls.some((b) => !b.locked), walk = H.walk < 1 ? H.walk : 0, dir = Math.sign(H.huts[H.side].x - H.huts[H.from].x) || 1;
    const dance = couvee || final ? 1 : 0, up = stage.ease('leve', clamp(Math.max(H.up, turning, dance * 0.6)), 14), lift = 0.031 + 0.028 * up + 0.012 * Math.sin(Math.PI * walk) + 0.007 * knock * Math.abs(Math.sin(now * 22)) + 0.012 * spit + (sit ? 0.0011 * Math.sin(now * 15) : 0.0009 * Math.sin(now * 1.8) * up) + dance * 0.004 * Math.abs(Math.sin(now * 7));
    const yaw = (1 - soft(clamp(H.face))) * Math.PI + (up > 0.5 && !walk ? 0.05 * Math.sin(now * 0.9) : 0); isba.position.set(H.x - O, 0, -NID.y);
    const step = [0, 1].map((i) => { const lead = (i ? 1 : -1) * (Math.cos(yaw) >= 0 ? 1 : -1) === dir, a = walk ? clamp(lead ? walk / 0.55 : (walk - 0.45) / 0.55) : 1, span = H.huts[H.side].x - H.huts[H.from].x, x = walk ? H.huts[H.from].x + span * soft(a) - H.x : 0, rise = walk ? 0.045 * Math.sin(Math.PI * a) : 0, spin = turning * 0.009 * Math.max(0, Math.sin(now * 24 + i * Math.PI)); return [x, rise + spin + dance * 0.006 * Math.max(0, Math.sin(now * 7 + i * Math.PI)), 0]; });
    pose(yaw, lift, step); hut.rotation.x = 0.1 * spit - 0.05 * knock; hut.rotation.z = -dir * 0.13 * Math.sin(Math.PI * 2 * walk) + 0.03 * dance * Math.sin(now * 7) + (sit ? 0.022 * Math.sin(now * 9.5) : 0);
    const warm = off * (0.75 + 0.1 * Math.sin(now * 9) * Math.sin(now * 3.7) + 0.7 * knock + 0.6 * dance * (0.5 + 0.5 * Math.sin(now * 9)) + (sit ? 0.45 * (0.5 + 0.5 * Math.sin(now * 9.5)) : 0)), blink = now % 5.3 < 0.13 ? 0.15 : 1;
    show.panes.value = warm * blink; show.attic.value = warm * 0.8; show.sides.value = warm * 0.75; show.hall.value = off * (0.35 + 0.9 * clamp(H.face)); show.leaf.rotation.y = -stage.ease('battant', H.want && H.face > 0.7 && !H.brood ? 1.9 : 0.04, 9);
    wickets.forEach(({ g, b, i }) => { const h = H.huts[i]; g.position.y = -0.0345 * (1 - h.seuil.rise); g.visible = h.seuil.rise > 0.02; g.rotation.x = -0.12 * knock * (i === H.side ? Math.sin(now * 40) : 0); const e = stage.ease(`fond${i}`, h.dos.on ? 1 : 0, 12); b.position.y = -0.035 * (1 - e); b.visible = e > 0.02; });
    eggs.forEach((e, i) => { e.k += (((couvee ? age(game.multi?.since ?? game.spitAt) < 0 : game.locks > i) ? 1 : 0) - e.k) * k(8); e.g.visible = e.k > 0.03; e.g.scale.setScalar(Math.max(0.01, e.k)); e.g.position.set(H.x - O + e.s * 0.0215, 0.002, -NID.y - 0.017); e.g.rotation.z = 0.1 * Math.sin(now * (2 + 5 * game.locks) + i * 2); });
    for (const s of strands) { let push = 0; for (const b of game.world.balls) if (b.z < 0.05) { const d = Math.hypot(b.x - s.x, b.y - s.y); if (d < 0.02) push += (1 - d / 0.02) * clamp(b.vy * 2, -1.4, 1.4) * 60; } s.v += (-s.k * 90 - s.v * 4.5 + push) * Math.min(dt, 0.02); s.k = clamp(s.k + s.v * Math.min(dt, 0.02), -1.3, 1.3); s.g.rotation.x = -s.k + 0.03 * Math.sin(now * 1.3 + s.i * 0.8); }

    // Le mortier vole ; elle rame de son pilon, et balaie sa trace.
    const M = t.mortar, p = M.at(), here = V(p[0], p[1], p[2]), flying = M.ball ? 1 : 0, air = stage.ease('vol', flying || !M.home ? 1 : 0, 5); vel.copy(here).sub(last).divideScalar(Math.max(dt, 1e-3)); last.copy(here);
    mortar.position.copy(here); mortar.position.y += 0.0012 * air * Math.sin(now * 8); const sp = Math.hypot(vel.x, vel.z); if (sp > 0.03 && flying) { const a = Math.atan2(vel.x, vel.z); lookYaw += Math.atan2(Math.sin(a - lookYaw), Math.cos(a - lookYaw)) * k(6); } else lookYaw += Math.atan2(Math.sin(0.35 - lookYaw), Math.cos(0.35 - lookYaw)) * k(3);
    mortar.rotation.set(0, lookYaw, 0); tub.rotation.set(0.12 * air * clamp(sp * 2), 0, 0.06 * air * Math.sin(now * 6)); witch.rotation.set(0.14 * air + 0.04 * Math.sin(now * 1.6), 0, 0.05 * Math.sin(now * 2.2)); crone.rotation.set(0.05 * Math.sin(now * 1.3), stage.ease('tete', flying ? 0 : 0.7 * Math.sin(now * 0.45), 4), 0.08 * Math.sin(now * 2.9) * (1 + air)); armR.rotation.set(air * 0.6 * Math.sin(now * 7) - 0.1, 0, -0.1 - 0.25 * air); armL.rotation.set(-0.1 + air * 0.3 * Math.sin(now * 7 + 1), 0.4 * air * Math.sin(now * 5), 0.1); show.gaze.value = off * (0.5 + 1.2 * air); gust.value = off * air * (0.6 + 0.2 * Math.sin(now * 21)); wind.rotation.y = now * 9; wind.visible = air > 0.04;

    // Le bouleau ploie, se tend au cran, fouette.
    const taut = stage.ease('cran', E.ball && !E.fly ? E.notch : 0, 14), bendK = soft(E.rise), lash = Math.exp(-E.whip * 2.6), wag = 0.055 * lash * Math.cos(E.whip * 17) * (1 - bendK) - (0.004 * Math.sin(now * 1.1)), jig = E.ball && !E.fly ? 0.0008 * Math.sin(now * 40) * (1 + taut) : 0; const P = Array.from({ length: SEG + 1 }, (_, i) => { const q = curveAt(bendK, wag, taut, i / SEG); q.x += jig * (i / SEG); return q; });
    birch.forEach((g, i) => stretch(g, P[i], P[i + 1])); for (const s of sprays) { const i = Math.min(SEG, Math.floor(s.at)), q = P[i], n = P[Math.min(SEG, i + 1)]; s.g.position.copy(q).lerp(n, s.at - i); s.g.rotation.set(0.12 * Math.sin(now * 1.7 + s.i) + 0.5 * lash * Math.sin(E.whip * 19 + s.i), 0.1 * Math.sin(now * 0.8 + s.i), 0.5 * lash * Math.cos(E.whip * 17)); s.g.scale.setScalar(0.92 + 0.3 * lash); }
    sling.position.copy(P[SEG]).y -= 0.021; sling.visible = bendK > 0.25; sling.scale.setScalar(0.4 + 0.6 * bendK); sling.rotation.y = 0.2 * Math.sin(now * 1.4);

    // Les oies : endormies, éveillées, ou la nuée en ronde.
    for (const o of geese) { const wake = envol || final || (idle && Math.floor(now * 0.3) % 5 === o.i) || game.geese > o.i ? 1 : 0; o.k += (wake - o.k) * k(4); const tour = stage.ease('ronde', envol || final ? 1 : 0, 1.5), s = (now * 0.13 + o.i * 0.09 + 0.1) % 1; if (tour > 0.02) { const a = spot(0.12 + 0.85 * s), fly = a.p.setY(a.p.y + 0.06 + 0.014 * Math.sin(now * 2 + o.i)); o.g.position.copy(o.home).lerp(fly, tour); const d = a.yaw - o.yaw; o.g.rotation.y = o.yaw + Math.atan2(Math.sin(d), Math.cos(d)) * tour; } else { o.g.position.copy(o.home); o.g.position.y += o.k * (0.004 + 0.003 * Math.sin(now * 2.3 + o.i)) + 0.012 * kick(game.gooseAt, 2) * o.k; o.g.rotation.y = o.yaw; } o.beat(now + o.i * 0.4, 0.06 + 0.94 * o.k * (0.55 + 0.45 * tour)); }

    // Les crânes regardent la bille.
    lanterns.forEach(({ h, eye, heat, i }) => { const lit = idle ? (Math.floor(now * 1.5) % 5 > i ? 1 : 0) : final || game.eyes?.[i] ? 1 : 0, e = stage.ease(`oeil${i}`, lit, 8), hit = kick(game.eyeAt?.[i], 5), f = 1 + 0.12 * Math.sin(now * 17 + i * 2); eye.value = off * (0.1 + 1.5 * e * f + 1.2 * hit); heat.value = off * 0.5 * e * f; if (show.sockets?.[i]) show.sockets[i].value = off * (0.08 + 1.2 * e + hit); h.rotation.set(-0.3 * hit * Math.cos(now * 24), 0.35 * Math.sin(now * 0.6 + i), 0.05 * Math.sin(now * 1.7 + i)); });

    // Le poêle et le chat.
    const glow = kick(game.fireAt, 1.4); ember.level.value = off * (0.35 + 0.2 * (game.fire ?? 0) + 0.12 * Math.sin(now * 7) * Math.sin(now * 2.9) + 1.5 * glow);
    { const b = game.world.balls.find((q) => !q.held), a = b ? clamp(Math.atan2(-(b.y - 0.757), b.x - X(0.167)), -2.6, -0.3) : -1.1; chat.rotation.set(0, stage.ease('chat', -a - 0.9 + 0.2 * Math.sin(now * 0.7), 3), 0.12 * Math.sin(now * 0.9) - 0.1); chat.position.y = 0.0112 + 0.004 * glow; } pupils.mesh.scale.y = now % 4.1 < 0.16 ? 0.1 : 1; pupils.level.value = off * (0.55 + glow); tail.rotation.y = 0.35 * Math.sin(now * 1.3); cat.scale.y = 1.12 * (1 + 0.025 * Math.sin(now * 1.9) + 0.18 * glow);

    // La poupée : assise tant qu'elle a faim ; nourrie, elle veille et fait signe.
    const awake = stage.ease('poupee', game.doll || final || idle ? 1 : 0, 4), hop = kick(game.dollAt, 1.6); doll.position.y = 0.03 + 0.009 * hop * Math.abs(Math.sin(now * 9)); nod.rotation.set(0.5 * (1 - awake), 0.35 * awake * Math.sin(now * 1.1), 0.12 * Math.sin(now * 2.1) * awake); wave[0].rotation.z = 0.1; wave[1].rotation.z = awake * (2 + 0.45 * Math.sin(now * 7) * (0.35 + hop)); candle.level.value = off * awake * (1.1 + 0.16 * Math.sin(now * 13)); candle.mesh.visible = awake > 0.05;

    // Les cavaliers : au pas dans la trouée ; appelé, l'un traverse toute la lisière.
    for (const r of riders) { const on = !idle && riding && game.rider === r.i, a = age(game.rideAt), run = idle ? 1 : on ? clamp(a / 3.4) : 0, home = -0.092 + 0.092 * r.i, loop = idle ? ((now * 0.055 + r.i * 0.23) % 1) * 0.66 - 0.33 : null; let u = home, v = 0; if (loop !== null) { u = loop; v = 0.85; } else if (on && run < 1) { const w = home + 0.66 * run; u = w > 0.33 ? w - 0.66 : w; v = 1; } r.v += (v - r.v) * k(9); r.g.position.copy(V(X(u), 1.292 + 0.012 * (r.i - 1), 0.0475)); r.g.rotation.y = 0.0 - 0.25 * (1 - r.v); r.beat(now + r.i * 0.7, r.v); }

    // L'Oiseau de feu : une ocelle par plume gagnée ; au final, il s'embrase.
    const blaze = stage.ease('oiseau', final ? 1 : game.ready4final ? 0.55 : 0, 3), flare = kick(game.plumeAt, 1.6), fan = 0.2 + 0.05 * Math.sin(now * 1.2) + 0.2 * blaze + 0.08 * flare;
    tails.forEach(({ g, eye, core, i }) => { const lit = idle ? (Math.floor(now * 2) % 9 > i ? 1 : 0) : final || (game.plumes ?? 0) > i ? 1 : 0, e = stage.ease(`plume${i}`, lit, 6); g.rotation.set(-0.28 + 0.05 * Math.sin(now * 2 + i), 0, -(i - 2.5) * (fan + 0.1)); eye.value = off * (0.12 + 1.35 * e + 0.8 * flare); core.value = off * (0.08 + 1.1 * e); });
    wings.forEach(({ g, s }) => { g.rotation.set(0.1, s * 0.35 * (1 - blaze), -s * (1.75 - 1.15 * Math.max(blaze, flare * 0.8) + (0.1 + 0.4 * blaze) * Math.sin(now * (2 + 7 * blaze)))); }); crest.rotation.set(0.1 * Math.sin(now * 1.1), 0.6 * Math.sin(now * 0.7), 0); bird.position.y = 0.158 + 0.01 * blaze + 0.004 * blaze * Math.sin(now * 9); halo.value = off * (0.75 * blaze * (0.8 + 0.2 * Math.sin(now * 11)) + 0.6 * flare); aura.rotation.z = now * 0.35; aura.visible = halo.value > 0.02;
caps.forEach((c, i) => { const b = t.bumpers[i], h = Math.min(dt, 0.02); c.v += (-c.k * 900 - c.v * 14 + (b.fire > 0 ? 420 : 0)) * h; c.k = clamp(c.k + c.v * h, -0.6, 0.6); c.g.scale.set(1 + 0.14 * c.k, 1 - 0.42 * c.k, 1 + 0.14 * c.k); c.heat.value += (off * (b.fire > 0 ? 1.4 : game.glows?.(i) ? 0.45 + 0.3 * Math.sin(now * 5) : 0.03) - c.heat.value) * k(b.fire > 0 ? 45 : 7); });
  };
}
