// Pièces mobiles de la Fête des morts : le grand crâne de sucre, la Catrina, les quatre musiciens, les roues du
// château de feu, le papier picado, les pétales du pont, les portraits et les offrandes peintes.
import * as THREE from 'three/webgpu';
import { uniform, vec3 } from 'three/tsl';
import { AXIS, LANE, LEFT, X } from '../../kit/cabinet.js';
import { beamMaterial } from '../../view/materials.js';
import { V, ball3, box, cyl, fuse, hoop, plate, slab, tube, turned } from '../../view/geo.js';
import { signs } from '../../view/bonus.js';
import { hatchway, markers, printed } from '../../view/window.js';
import { heart } from './art.js';
import { ball, monarch, rod } from './figures.js';
import { CHURCH, marigold, mesh } from './look.js';
import { ALTAR, BAND, CATRINA, DECK, FLEUR, RAMPS, SKULL, TOWER } from './plan.js';

const O = AXIS, TAU = Math.PI * 2;
const gauss = (x, y, a, b, sx, sy) => Math.exp(-(((x - a) / sx) ** 2) - ((y - b) / sy) ** 2);
/** Une image peinte, posée sur une plaque. */
const tile = (stage, w, h, draw, rough = 0.35) => {
  const c = document.createElement('canvas'); c.width = 384; c.height = Math.round((384 * h) / w);
  const g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round'; draw(g, c.width, c.height);
  return stage.mat('#fff', { rough, map: Object.assign(new THREE.CanvasTexture(c), { colorSpace: THREE.SRGBColorSpace, anisotropy: 8 }) });
};
const disk = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const daisy = (g, x, y, r, a, b) => { for (let i = 0; i < 12; i++) { const q = (i * TAU) / 12; g.fillStyle = i % 2 ? a : b; g.beginPath(); g.ellipse(x + r * 0.62 * Math.cos(q), y + r * 0.62 * Math.sin(q), r * 0.42, r * 0.2, q, 0, 7); g.fill(); } disk(g, x, y, r * 0.28, '#7a2a08'); };

// ── Le crâne
const R3 = [0.0505, 0.056, 0.058];
/** Point du crâne dans la direction (x, y) du visage ; `back` : l'occiput. */
const skin = (x, y, back = false, lift = 0) => {
  const q = Math.min(1, x * x + y * y), z = Math.sqrt(1 - q) * (back ? -1 : 1), s = Math.max(0, Math.min(1, (-y - 0.12) / 0.8)), thin = 1 - 0.3 * s * s * (3 - 2 * s), f = back ? 0 : Math.min(1, z * 3);
  const h = f * (-0.36 * (gauss(x, y, -0.4, -0.08, 0.2, 0.21) + gauss(x, y, 0.4, -0.08, 0.2, 0.21)) + 0.12 * (gauss(x, y, -0.42, 0.2, 0.26, 0.1) + gauss(x, y, 0.42, 0.2, 0.26, 0.1)) + 0.07 * gauss(x, y, 0, -0.1, 0.1, 0.2)
    - 0.34 * (gauss(x, y, -0.07, -0.42, 0.075, 0.11) + gauss(x, y, 0.07, -0.42, 0.075, 0.11)) + 0.2 * (gauss(x, y, -0.64, -0.4, 0.2, 0.13) + gauss(x, y, 0.64, -0.4, 0.2, 0.13)) + 0.3 * gauss(x, y, 0, -0.78, 0.42, 0.2) - 0.1 * (gauss(x, y, -0.62, -0.72, 0.13, 0.14) + gauss(x, y, 0.62, -0.72, 0.13, 0.14)));
  return [R3[0] * x * thin * (1 - 0.06 * gauss(x, y, Math.sign(x) * 0.9, 0.05, 0.25, 0.25)), Math.max(-0.05, R3[1] * y), R3[2] * (z + h) + lift];
};
const cranium = () => {
  const N = 96, M = 44, pos = [], idx = [];
  // De l'avant (pôle +z) vers l'arrière.
  for (let j = 0; j <= M; j++) { const t = (j / M) * Math.PI, r = Math.sin(t), back = t > Math.PI / 2; for (let i = 0; i < N; i++) { const a = (i * TAU) / N; pos.push(...skin(r * Math.cos(a) * 0.99999, r * Math.sin(a) * 0.99999, back)); } }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const p = j * N + i, q = j * N + ((i + 1) % N); idx.push(p, p + N, q, q, p + N, q + N); }
  return mesh(pos, idx);
};
/** Glaçage : un cordon de sucre qui suit l'os. Les points sont en (x, y) du visage. */
const icing = (pts, r) => tube(pts.map(([x, y]) => { const p = skin(x, y, false, r * 0.35); return new THREE.Vector3(...p); }), r, { sides: 8, step: 0.0016 });
const dots = (pts, r) => pts.map(([x, y]) => { const p = skin(x, y, false, r * 0.2); return ball(p[0], p[1], p[2], r, 1, 1, 1, 10); });
const petal = (l, w, t) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(w, l * 0.25, w * 1.1, l * 0.8, 0.12 * w, l); s.lineTo(-0.12 * w, l); s.bezierCurveTo(-w * 1.1, l * 0.8, -w, l * 0.25, 0, 0); return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelSize: t * 0.6, bevelThickness: t * 0.6, bevelSegments: 2, curveSegments: 8 }); };
const flowerHead = (n, l, w, t, r0 = 0.002, lean = 0.3) => fuse(...Array.from({ length: n }, (_, i) => petal(l, w, t).rotateX(lean).translate(0, r0, 0).rotateZ((i * TAU) / n)));

/** Un petit crâne pour les figures : os et creux. */
const smallSkull = (r) => ({
  bone: fuse(ball(0, 0, 0, r, 0.94, 1, 1, 20), ball(0, -r * 0.72, r * 0.3, r * 0.56, 1, 0.62, 1, 14)),
  dark: fuse(...[-1, 1].map((s) => ball(s * r * 0.4, -r * 0.05, r * 0.74, r * 0.27, 1, 1.05, 0.7, 12)), ball(0, -r * 0.42, r * 0.86, r * 0.12, 0.9, 1.3, 0.7, 8), box(O - r * 0.36, -r * 0.92, -r * 0.8, O + r * 0.36, -r * 0.7, -r * 0.72), ...[-1, 0, 1].map((i) => box(O + i * r * 0.2 - r * 0.03, -r * 0.94, -r * 0.94, O + i * r * 0.2 + r * 0.03, -r * 0.7, -r * 0.58))),
});

/** Cibles : panneau d'instrument de chaque musicien, portrait de chaque ancêtre. */
export function face(stage, g, s) {
  const w = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), n = Number(s.name.at(-1)), gold = stage.mat([0.95, 0.66, 0.24], { metal: true, rough: 0.22 });
  if (s.name.startsWith('musicien')) {
    const wood = stage.mat(['#b5702c', '#1a1014', '#7a2f16', '#f0e2c4'][n - 1], { rough: 0.2 }), hole = stage.mat('#120808', { rough: 0.6 }), white = stage.mat('#f6efe2', { rough: 0.3 });
    stage.add(slab(w, 0.026, 0.003), wood, g);
    const q = stage.group(new THREE.Vector3(0, 0, 0.0016), g);
    if (n === 1) { // table de guitare : rosace, six cordes
      stage.add(cyl(O, 0, 0, 0.0088, 0.0088, 0.0004, { axis: 'y', n: 36 }), hole, q); stage.add(fuse(hoop(O, 0, 0, 0.0096, 0.0009, 'y'), hoop(O, 0, 0, 0.0116, 0.0005, 'y')), white, q);
      stage.add(box(O + 0.017, -0.0024, -0.0085, O + 0.0205, 0, 0.0085), hole, q);
      const c = stage.group(new THREE.Vector3(0, 0, 0.0014), q); stage.add(fuse(...Array.from({ length: 5 }, (_, i) => rod([-w / 2 + 0.001, -0.0066 + i * 0.0033, 0], [w / 2 - 0.003, -0.0066 + i * 0.0033, 0], 0.0006, 0.0006, 6))), gold, c); (stage.show.strings ??= [])[0] = c;
    } else if (n === 2) { // trois pistons, et le pavillon
      stage.add(fuse(tube([[O - w / 2 + 0.002, -0.0012, 0.0055], [O + 0.004, -0.0012, 0.0055], [O + 0.0105, -0.0012, 0.0008], [O + 0.004, -0.0012, -0.0055], [O - w / 2 + 0.004, -0.0012, -0.0055]], 0.0014, { sides: 9, step: 0.0015 }), turned([[0.0098, 0], [0.0094, 0.001], [0.0052, 0.0016], [0.003, 0.0005]], null, 34).rotateX(Math.PI / 2).translate(0.0142, 0, 0.0006)), gold, q);
      (stage.show.pistons ??= []).push(...[-1, 0, 1].map((i) => stage.add(fuse(cyl(O - 0.0088 + i * 0.0052, -0.0016, 0, 0.0021, 0.0021, 0.014, { n: 16 }), cyl(O - 0.0088 + i * 0.0052, -0.0016, 0.0088, 0.0024, 0.0024, 0.0016, { n: 16 })), gold, q)));
    } else if (n === 3) { // ouïes et chevalet de contrebasse
      stage.add(fuse(...[-1, 1].map((k) => fuse(tube([[O + k * 0.0125, -0.0002, 0.0082], [O + k * 0.0102, -0.0002, 0.0072], [O + k * 0.0112, -0.0002, 0.0018], [O + k * 0.0128, -0.0002, -0.0046], [O + k * 0.0106, -0.0002, -0.0074]], 0.0009, { sides: 7, step: 0.001 }), ball3(O + k * 0.0128, -0.0002, 0.0072, 0.0015, { n: 10 }), ball3(O + k * 0.0104, -0.0002, -0.0066, 0.0015, { n: 10 })))), hole, q);
      stage.add(box(O - 0.0068, -0.0018, -0.0058, O + 0.0068, 0, -0.0034), stage.mat('#e2b878', { rough: 0.4 }), q);
      const c = stage.group(new THREE.Vector3(0, 0, 0.0018), q); stage.add(fuse(...[-1.5, -0.5, 0.5, 1.5].map((i) => rod([i * 0.0032, -0.012, 0], [i * 0.0026, 0.012, 0], 0.0007, 0.0007, 6))), white, c); (stage.show.strings ??= [])[1] = c;
    } else { // caisse claire vue de face : cordes en zigzag, cercles rouges
      const red = stage.mat('#c8202c', { rough: 0.3 }), teal = stage.mat('#0f9aa0', { rough: 0.3 });
      stage.add(slab(w - 0.0008, 0.0135, 0.0008), teal, q); stage.add(fuse(...[-1, 1].map((k) => box(O - w / 2, -0.0016, k * 0.0092 - 0.0022, O + w / 2, 0.0002, k * 0.0092 + 0.0022))), red, q);
      stage.add(tube(Array.from({ length: 15 }, (_, i) => [O - w / 2 + 0.0015 + (i * (w - 0.003)) / 14, -0.0012, i % 2 ? 0.0074 : -0.0074]), 0.0008, { sides: 6 }), white, q);
    }
    return true;
  }
  if (s.name.startsWith('ancetre')) {
    const coat = ['#3a2430', '#20262c', '#4a3018'][n - 1], pic = tile(stage, w - 0.004, 0.022, (c, W, H) => {
      const r = c.createRadialGradient(W / 2, H * 0.42, H * 0.1, W / 2, H / 2, W * 0.62); r.addColorStop(0, '#f2dfb6'); r.addColorStop(0.7, '#c79a62'); r.addColorStop(1, '#6a4426'); c.fillStyle = r; c.fillRect(0, 0, W, H);
      c.fillStyle = coat; c.beginPath(); c.moveTo(W * 0.14, H); c.quadraticCurveTo(W * 0.2, H * 0.7, W * 0.42, H * 0.66); c.lineTo(W * 0.58, H * 0.66); c.quadraticCurveTo(W * 0.8, H * 0.7, W * 0.86, H); c.fill();
      if (n === 1) { c.fillStyle = '#efe6d8'; c.beginPath(); c.ellipse(W / 2, H * 0.36, W * 0.175, H * 0.29, 0, 0, 7); c.fill(); disk(c, W / 2, H * 0.09, H * 0.085, '#e4d8c6'); }
      if (n === 3) { c.fillStyle = '#2a170e'; c.beginPath(); c.ellipse(W / 2, H * 0.33, W * 0.155, H * 0.25, 0, 0, 7); c.fill(); }
      c.fillStyle = '#d3a06c'; c.fillRect(W * 0.455, H * 0.52, W * 0.09, H * 0.2); c.beginPath(); c.ellipse(W / 2, H * 0.42, W * 0.13, H * 0.235, 0, 0, 7); c.fill();
      c.fillStyle = '#2a170e'; for (const k of [-1, 1]) { disk(c, W / 2 + k * W * 0.05, H * 0.4, W * 0.0125, '#2a170e'); c.lineWidth = W * 0.012; c.strokeStyle = n === 1 ? '#a8987c' : '#2a170e'; c.beginPath(); c.arc(W / 2 + k * W * 0.05, H * 0.37, W * 0.032, -2.5, -0.6); c.stroke(); }
      c.strokeStyle = '#7a3a20'; c.lineWidth = W * 0.012; c.beginPath(); c.arc(W / 2, H * 0.49, W * 0.052, 0.45, 2.7); c.stroke();
      if (n === 2) { c.strokeStyle = '#20120c'; c.lineWidth = W * 0.026; c.beginPath(); c.moveTo(W * 0.42, H * 0.51); c.quadraticCurveTo(W * 0.46, H * 0.46, W * 0.5, H * 0.49); c.quadraticCurveTo(W * 0.54, H * 0.46, W * 0.58, H * 0.51); c.stroke(); c.fillStyle = '#d8bc84'; c.beginPath(); c.ellipse(W / 2, H * 0.215, W * 0.3, H * 0.065, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(W / 2, H * 0.14, W * 0.115, H * 0.125, 0, 0, 7); c.fill(); c.fillStyle = '#5a2c18'; c.fillRect(W * 0.388, H * 0.165, W * 0.224, H * 0.035); }
      if (n === 1) { c.fillStyle = '#e8dcc4'; c.beginPath(); c.moveTo(W * 0.36, H * 0.68); c.lineTo(W * 0.5, H * 0.86); c.lineTo(W * 0.64, H * 0.68); c.lineTo(W * 0.5, H * 0.73); c.fill(); }
      if (n === 3) { c.fillStyle = '#efe4cc'; c.fillRect(W * 0.42, H * 0.67, W * 0.16, H * 0.06); c.fillStyle = '#a8202c'; c.beginPath(); c.moveTo(W * 0.43, H * 0.72); c.lineTo(W * 0.57, H * 0.82); c.lineTo(W * 0.57, H * 0.72); c.lineTo(W * 0.43, H * 0.82); c.fill(); }
    });
    stage.add(slab(w, 0.026, 0.0026), stage.mat('#4a2412', { rough: 0.3 }), g);
    stage.add(new THREE.PlaneGeometry(w - 0.005, 0.0212).translate(0, 0, 0.00145), pic, g);
    stage.add(fuse(tube([[O - w / 2 + 0.0016, -0.0014, -0.0116], [O - w / 2 + 0.0016, -0.0014, 0.0116], [O + w / 2 - 0.0016, -0.0014, 0.0116], [O + w / 2 - 0.0016, -0.0014, -0.0116]], 0.0013, { sides: 8, closed: true }), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => ball3(O + a * (w / 2 - 0.0018), -0.0018, b * 0.0114, 0.0021, { n: 10 })))), gold, g);
    (stage.show.halo ??= [])[n - 1] = stage.lamp(fuse(...[-1, 1].map((k) => ball3(O + k * (w / 2 - 0.0018), -0.0032, 0.0114, 0.0014, { n: 10 }))), [1, 0.6, 0.18], g, 0.3).level;
    return true;
  }
  return false;
}
/** Offrandes : quatre ex-voto peints sur fer-blanc. */
export function dropFace(stage, g, s, w) {
  const n = Number(s.name.at(-1)), base = ['#0f6f7c', '#b0125c', '#143a5a', '#8a2f14'][n - 1], pic = tile(stage, w - 0.004, 0.0235, (c, W, H) => {
    const r = c.createLinearGradient(0, 0, 0, H); r.addColorStop(0, base); r.addColorStop(1, '#1a0a18'); c.fillStyle = r; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 18; i++) { const a = (i * TAU) / 18; c.fillStyle = 'rgba(255,196,80,.28)'; c.beginPath(); c.moveTo(W / 2, H * 0.46); c.lineTo(W / 2 + W * Math.cos(a), H * 0.46 + W * Math.sin(a)); c.lineTo(W / 2 + W * Math.cos(a + 0.17), H * 0.46 + W * Math.sin(a + 0.17)); c.fill(); }
    if (n === 1) for (const [x, h] of [[0.26, 0.42], [0.5, 0.56], [0.74, 0.42]]) { c.fillStyle = '#f6efe2'; c.fillRect(W * x - W * 0.055, H * (0.9 - h), W * 0.11, H * h); disk(c, W * x, H * (0.83 - h), W * 0.13, 'rgba(255,170,50,.4)'); c.fillStyle = '#ffd35a'; c.beginPath(); c.moveTo(W * x, H * (0.68 - h)); c.quadraticCurveTo(W * x + W * 0.075, H * (0.86 - h), W * x, H * (0.9 - h)); c.quadraticCurveTo(W * x - W * 0.075, H * (0.86 - h), W * x, H * (0.68 - h)); c.fill(); }
    if (n === 2) { disk(c, W / 2, H * 0.56, W * 0.33, '#a8601f'); disk(c, W / 2, H * 0.53, W * 0.3, '#c98436'); c.strokeStyle = '#efc078'; c.lineWidth = W * 0.085; for (const a of [0.7, 2.44]) { c.beginPath(); c.moveTo(W / 2 - W * 0.26 * Math.cos(a), H * 0.53 - W * 0.26 * Math.sin(a)); c.lineTo(W / 2 + W * 0.26 * Math.cos(a), H * 0.53 + W * 0.26 * Math.sin(a)); c.stroke(); } disk(c, W / 2, H * 0.52, W * 0.085, '#f6d090'); }
    if (n === 3) { for (const [x, y, q, a, b] of [[0.3, 0.62, 0.23, '#f0820f', '#ffbe35'], [0.7, 0.62, 0.23, '#ffbe35', '#f0820f'], [0.5, 0.36, 0.27, '#f0820f', '#ffd46a']]) daisy(c, W * x, H * y, W * q, a, b); }
    if (n === 4) { c.fillStyle = '#5fd0c8'; c.beginPath(); c.moveTo(W * 0.26, H * 0.42); c.quadraticCurveTo(W * 0.26, H * 0.86, W * 0.5, H * 0.87); c.quadraticCurveTo(W * 0.74, H * 0.86, W * 0.74, H * 0.42); c.fill(); c.strokeStyle = '#5fd0c8'; c.lineWidth = W * 0.065; c.beginPath(); c.arc(W * 0.77, H * 0.57, W * 0.1, -1.4, 1.6); c.stroke(); c.fillStyle = '#3a180c'; c.beginPath(); c.ellipse(W / 2, H * 0.42, W * 0.23, H * 0.075, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,240,220,.75)'; c.lineWidth = W * 0.035; for (const x of [0.4, 0.5, 0.6]) { c.beginPath(); c.moveTo(W * x, H * 0.33); c.bezierCurveTo(W * x + W * 0.09, H * 0.25, W * x - W * 0.09, H * 0.17, W * x + W * 0.02, H * 0.08); c.stroke(); } }
  });
  stage.add(slab(w, 0.028, 0.003).translate(0, 0.014, 0), stage.mat([0.86, 0.62, 0.28], { metal: true, rough: 0.3 }), g);
  stage.add(new THREE.PlaneGeometry(w - 0.0042, 0.0232).translate(0, 0.0142, 0.0017), pic, g);
  return true;
}

/** Ciel du fond : nuit de novembre sur la vallée, montagnes, étoiles filantes de petits ballons. */
function heaven(c, W, H) {
  const s = c.createLinearGradient(0, 0, 0, H); for (const [t, k] of [[0, '#0b0a26'], [0.42, '#241748'], [0.7, '#5a2358'], [0.88, '#b8483c'], [1, '#f0913c']]) s.addColorStop(t, k); c.fillStyle = s; c.fillRect(0, 0, W, H);
  let q = 23; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 420; i++) { c.fillStyle = `rgba(255,240,214,${0.2 + 0.7 * r()})`; c.beginPath(); c.arc(r() * W, r() ** 1.3 * H * 0.7, 0.5 + 1.4 * r() ** 5, 0, 7); c.fill(); }
  const mx = W * 0.235, my = H * 0.27, g = c.createRadialGradient(mx, my, 0, mx, my, H * 0.62); for (const [t, k] of [[0, 'rgba(255,232,190,.6)'], [0.18, 'rgba(255,190,150,.22)'], [1, 'rgba(255,160,140,0)']]) g.addColorStop(t, k); c.fillStyle = g; c.fillRect(0, 0, W, H);
  disk(c, mx, my, H * 0.095, '#fff0d0'); for (const [x, y, k] of [[-0.03, -0.02, 0.022], [0.028, 0.012, 0.03], [-0.008, 0.045, 0.018]]) disk(c, mx + x * H, my + y * H, k * H, 'rgba(214,176,140,.5)');
  for (const [b, a, k, f] of [[0.76, 0.1, '#3a1c4c', 5], [0.84, 0.08, '#28123a', 8], [0.92, 0.05, '#180a26', 13]]) { c.fillStyle = k; c.beginPath(); c.moveTo(0, H); for (let i = 0; i <= 90; i++) { const u = i / 90; c.lineTo(u * W, H * (b - a * (0.55 * Math.sin(u * f + f) + 0.3 * Math.sin(u * f * 2.7) + 0.15 * Math.sin(u * f * 6.1)))); } c.lineTo(W, H); c.fill(); }
  for (let i = 0; i < 70; i++) disk(c, r() * W, H * (0.88 + 0.1 * r()), 1 + 1.6 * r(), `rgba(255,${170 + 60 * r() | 0},90,.85)`);
}

/** Une feuille de papier picado : bord festonné, jours découpés. */
const picado = (w, h) => {
  const s = new THREE.Shape(), n = 5, d = h * 0.17; s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0);
  for (let i = n - 1; i >= 0; i--) for (let j = 0; j <= 6; j++) { const a = (j * Math.PI) / 6; s.lineTo(-w / 2 + ((i + 0.5) * w) / n + (w / n / 2) * Math.cos(a), -h + d - d * Math.sin(a)); }
  s.closePath();
  const cut = (x, y, rx, ry, m = 14) => { const p = new THREE.Path(); for (let i = 0; i <= m; i++) { const a = -(i * TAU) / m; p[i ? 'lineTo' : 'moveTo'](x + rx * Math.cos(a), y + ry * Math.sin(a)); } s.holes.push(p); };
  // Au centre, un crâne qui rit ; autour, une rosace.
  for (const m of [-1, 1]) cut(m * w * 0.085, -h * 0.4, w * 0.055, h * 0.07); cut(0, -h * 0.5, w * 0.024, h * 0.028, 6); for (let i = -2; i <= 2; i++) cut(i * w * 0.05, -h * 0.605, w * 0.016, h * 0.032, 6);
  for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12 + 0.26; cut(w * 0.31 * Math.cos(a), -h * 0.46 + h * 0.29 * Math.sin(a), w * 0.043, h * 0.04, 8); }
  for (let i = 0; i < 6; i++) cut(-w * 0.4 + i * w * 0.16, -h * 0.075, w * 0.03, h * 0.028, 4); for (let i = 0; i < n; i++) cut(-w / 2 + ((i + 0.5) * w) / n, -h * 0.87, w * 0.032, h * 0.035, 8);
  return new THREE.ShapeGeometry(s, 2);
};

const BEACONS = [['castillo', RAMPS.castillo[0][0], 0.634], ['allee', X(-0.151), 0.672], ['petales', RAMPS.petales[0][0], 0.634], ['crane', SKULL.x, 0.682, 0.026], ['orbite-d', 0.5265, 0.672]];
const NIGHT = [['robe', CATRINA.x, CATRINA.y - 0.02], ['catrina', CATRINA.x, CATRINA.y - 0.02], ['musicien', 0.062, 0.5], ['musicien', 0.498, 0.5], ['offrande', X(0.148), 0.745, 0, 0.026], ['ancetre', X(0.13), 0.985, 0, 0.088], ['tourniquet', X(-0.151), 0.72]];

/** Un squelette de fête, debout, haut de 0,066. Rend tête, buste et bras articulés. */
function calaca(stage, at, { coat, trim, legs, hat, skirt, scale = 1 }) {
  const m = (c, rough = 0.45) => stage.mat(c, { rough }), bone = m('#f4ead4', 0.35), dark = m('#140c10', 0.6), g = stage.group(at);
  g.scale.setScalar(scale);
  if (skirt) stage.add(turned([[0.0118, 0], [0.0112, 0.002], [0.0078, 0.016], [0.0042, 0.0275]], null, 28), m(skirt), g);
  else { stage.add(fuse(...[-1, 1].map((s) => rod([s * 0.0036, 0.0025, 0], [s * 0.0026, 0.0275, 0], 0.0026, 0.0024))), m(legs), g); stage.add(fuse(...[-1, 1].map((s) => ball(s * 0.0038, 0.0016, 0.0018, 0.0026, 1, 0.65, 1.6, 12))), dark, g); }
  const body = stage.group(new THREE.Vector3(0, 0.0275, 0), g);
  stage.add(turned([[0.0042, 0], [0.0044, 0.006], [0.0062, 0.016], [0.0054, 0.0188], [0.0018, 0.02]], null, 22).scale(1, 1, 0.72), m(coat), body);
  // Chemise ouverte sur les côtes.
  stage.add(fuse(...Array.from({ length: 4 }, (_, i) => new THREE.TorusGeometry(0.0033 - i * 0.0003, 0.0006, 6, 14, Math.PI).rotateX(Math.PI / 2).rotateX(-0.15).translate(0, 0.0155 - i * 0.0028, 0.0017))), bone, body);
  stage.add(fuse(ball(0, 0.0004, 0, 0.0046, 1.02, 0.34, 0.8, 18), ...[-1, 1].map((s) => ball(s * 0.0062, 0.0168, 0, 0.0027, 1, 0.8, 1, 12)), ball(0, 0.0186, 0.0032, 0.0016, 1.7, 0.7, 0.6, 10)), m(trim), body);
  const head = stage.group(new THREE.Vector3(0, 0.0205, 0.0004), body), k = smallSkull(0.0068), up = stage.group(new THREE.Vector3(0, 0.0072, 0), head);
  stage.add(rod([0, -0.0015, 0], [0, 0.003, 0], 0.0013), bone, head); stage.add(k.bone, bone, up); stage.add(k.dark, dark, up);
  if (hat) { stage.add(turned([[0.0148, 0.0068], [0.0152, 0.0074], [0.0138, 0.0066], [0.0068, 0.0052], [0.0058, 0.0112], [0.0036, 0.0148], [0, 0.0154]], null, 34), m(hat), up); stage.add(fuse(hoop(O, 0, 0.0074, 0.0146, 0.0007, 'z', { n: 36 }), hoop(O, 0, 0.0064, 0.0068, 0.0009, 'z', { n: 26 })), m(trim), up); }
  else stage.add(fuse(...Array.from({ length: 7 }, (_, i) => { const a = Math.PI * (0.1 + (0.8 * i) / 6); return marigold(O + 0.0062 * Math.cos(a), -0.0016, 0.0052 * Math.sin(a) + 0.0012, 0.0031, i, [Math.cos(a), -0.5, 1]); })), m('#f28a0e'), up);
  const arm = (s, elbow, hand) => { const a = stage.group(new THREE.Vector3(s * 0.0064, 0.0165, 0), body); stage.add(rod([0, 0, 0], elbow, 0.0024, 0.002), m(coat), a); stage.add(fuse(rod(elbow, hand, 0.0011), ball(...hand, 0.0019, 1, 1, 1, 10)), bone, a); return a; };
  return { g, body, head, up, arm, bone, dark, m };
}

export function live(stage) {
  const t = stage.table, { brass } = stage;
  const paint = (c, rough = 0.4) => stage.mat(c, { rough }), metal = (c, rough = 0.22) => stage.mat(c, { metal: true, rough }), gold = metal([0.95, 0.66, 0.24], 0.2);
  const sugar = stage.mat('#fff6e6', { rough: 0.3, glow: vec3(0.15, 0.128, 0.1) }), magenta = paint('#d5176e', 0.35), turq = paint('#0f9aa0', 0.35), mari = paint('#f28a0e', 0.6), sun = paint('#ffb325', 0.5), leaf = paint('#2f7a3c', 0.45), black = paint('#140c10', 0.35), lime = paint('#efe5cf', 0.5), violet = paint('#6a2a8c', 0.4);
  const show = stage.show;

  const w = LANE.right - LEFT - 0.004, sky = stage.panel(w, 0.25, heaven, { px: 1600, level: 0.8 });
  sky.mesh.position.copy(V(LEFT + 0.002 + w / 2, 1.4325, 0.161));

  // ── Le grand crâne de sucre. Il pivote sur sa nuque quand il ouvre la bouche.
  const S = SKULL, hinge = stage.group(V(S.x, S.jaw + 0.098, 0.052)), tilt = stage.group(new THREE.Vector3(0, 0.0125, 0.0425), hinge);
  tilt.rotation.x = -0.46;
  stage.add(cranium(), sugar, tilt);
  const teeth = (y, r) => fuse(...Array.from({ length: 9 }, (_, i) => { const p = skin((i - 4) * 0.118, y + 0.022 * (i - 4) ** 2, false, 0.0004); return ball(p[0], p[1] - 0.0035, p[2] - 0.0016, r, 0.98, 1.65, 0.8, 14); }));
  stage.add(teeth(-0.8, 0.0034), paint('#fffaf0', 0.15), tilt);
  stage.add(fuse(ball(-0.0036, -0.0236, 0.0452, 0.0036, 0.8, 1.35, 0.5, 14), ball(0.0036, -0.0236, 0.0452, 0.0036, 0.8, 1.35, 0.5, 14)), black, tilt);
  // Glaçage : volutes aux tempes, points autour des yeux, cœur au front, feuillage aux pommettes.
  const swirl = (m, x, y, r, turn, way) => Array.from({ length: 22 }, (_, i) => { const a = turn + way * i * 0.3, q = r * (1 - i / 25); return [m * (x + q * Math.cos(a)), y + q * Math.sin(a)]; });
  const both = (f) => [-1, 1].flatMap(f);
  stage.add(fuse(...both((m) => [icing(swirl(m, 0.66, 0.36, 0.15, -2.2, 1), 0.0013), icing(swirl(m, 0.3, 0.7, 0.13, -0.6, -1), 0.0013), icing([[m * 0.12, 0.24], [m * 0.3, 0.33], [m * 0.52, 0.3], [m * 0.68, 0.16]], 0.0015)]), ...dots(both((m) => Array.from({ length: 5 }, (_, i) => [m * (0.1 + 0.082 * i), -0.655 + 0.013 * i * i])), 0.0014)), magenta, tilt);
  stage.add(fuse(...dots(both((m) => Array.from({ length: 15 }, (_, i) => { const a = (i * TAU) / 15; return [m * (0.4 + 0.27 * Math.cos(a)), -0.08 + 0.275 * Math.sin(a)]; })), 0.0017), ...both((m) => [icing([[m * 0.8, -0.05], [m * 0.76, -0.24], [m * 0.6, -0.4]], 0.0013)])), turq, tilt);
  stage.add(fuse(...both((m) => [[0.5, -0.42, 0.7], [0.68, -0.32, 0.2], [0.4, -0.54, 1.1]].map(([x, y, a]) => { const p = skin(m * x, y, false, 0.0004); return petal(0.0075, 0.0022, 0.0006).rotateZ(-m * (a + 0.9)).translate(...p); }))), leaf, tilt);
  { const p = skin(0, 0.42, false, 0.0002), f = stage.group(new THREE.Vector3(...p), tilt); f.rotation.x = -0.38; stage.add(flowerHead(8, 0.0078, 0.0026, 0.0007, 0.0016, 0.18), magenta, f); stage.add(flowerHead(8, 0.005, 0.0018, 0.0007, 0.0012, 0.32).rotateZ(0.39).translate(0, 0, 0.001), sun, f); stage.add(ball(0, 0, 0.0016, 0.0022), turq, f); }
  for (const m of [-1, 1]) { const p = skin(m * 0.62, -0.4, false, 0.0006), f = stage.group(new THREE.Vector3(...p), tilt); f.rotation.set(0.1, m * 0.62, 0); stage.add(flowerHead(7, 0.0056, 0.002, 0.0006, 0.0012, 0.25), mari, f); stage.add(ball(0, 0, 0.001, 0.0018), magenta, f); }
  // Les yeux : deux fleurs qui s'allument et tournent.
  const eyes = [-1, 1].map((m) => {
    const p = skin(m * 0.4, -0.08), at = stage.group(new THREE.Vector3(p[0] * 1.03, p[1], p[2] + 0.0072), tilt); at.rotation.y = m * 0.4; at.rotation.x = -0.04;
    stage.add(new THREE.SphereGeometry(0.0138, 30, 14).scale(1, 1.04, 0.3).translate(0, 0, -0.0046), black, at);
    const spin = stage.group(new THREE.Vector3(), at);
    const outer = stage.lamp(flowerHead(10, 0.0112, 0.0033, 0.0006, 0.0016, 0.3), [1, 0.1, 0.36], spin, 0.2).level, inner = stage.lamp(flowerHead(8, 0.0068, 0.0023, 0.0006, 0.0012, 0.42).translate(0, 0, 0.0016), [1, 0.5, 0.08], spin, 0.2).level;
    const heart = stage.lamp(ball(0, 0, 0.0034, 0.0025), [1, 0.86, 0.42], at, 0.4).level;
    return { spin, outer, inner, heart, m };
  });
  // Couronne : un tortil d'œillets et six cierges.
  const crown = stage.group(new THREE.Vector3(0, 0.0335, -0.004), tilt); crown.rotation.x = 0.46;
  const [ct, st] = [Math.cos(0.46), Math.sin(0.46)], onRing = (a, dy = 0) => {
    // Où le bandeau, horizontal, touche le crâne incliné.
    const d = [Math.cos(a) / R3[0], (-st * Math.sin(a)) / R3[1], (ct * Math.sin(a)) / R3[2]], c = [0, 0.0335 / R3[1], -0.004 / R3[2]], A = d.reduce((q, v) => q + v * v, 0), B = d.reduce((q, v, i) => q + v * c[i], 0), D = c.reduce((q, v) => q + v * v, 0) - 1, r = (-B + Math.sqrt(B * B - A * D)) / A + 0.0012;
    return [r * Math.cos(a), dy, r * Math.sin(a)];
  };
  stage.add(tube(Array.from({ length: 60 }, (_, i) => new THREE.Vector3(...onRing((i * TAU) / 60))), 0.0036, { sides: 8, closed: true }), leaf, crown);
  { const A = [], B = []; for (let i = 0; i < 30; i++) { const a = (i * TAU) / 30, p = onRing(a, 0.001 + 0.0012 * (i % 2)); (i % 3 === 1 ? B : A).push(marigold(O + p[0] * 1.05, -p[2] * 1.05, p[1], 0.0056 + 0.0007 * Math.sin(i * 2), i, [Math.cos(a), -Math.sin(a), 0.7])); } stage.add(fuse(...A), mari, crown); stage.add(fuse(...B), sun, crown); }
  const candles = Array.from({ length: 6 }, (_, i) => {
    const a = Math.PI * (0.06 + (0.88 * i) / 5), p = onRing(a, 0.002), h = 0.0195 + 0.004 * Math.sin((Math.PI * i) / 5), g = stage.group(new THREE.Vector3(p[0] * 0.98, p[1] + 0.003, p[2] * 0.98), crown);
    stage.add(turned([[0.0036, 0], [0.0034, 0.002], [0.003, 0.004], [0.0029, h - 0.001], [0.0023, h], [0, h - 0.0006]], null, 16), i % 2 ? magenta : lime, g);
    stage.add(turned([[0.0034, 0.0028], [0.0052, 0.0044], [0.005, 0.005], [0.003, 0.0044]], null, 20), gold, g); stage.add(rod([0, h - 0.001, 0], [0, h + 0.0015, 0], 0.0004), black, g);
    const flame = stage.group(new THREE.Vector3(0, h + 0.0012, 0), g), l = stage.lamp(turned([[0, 0], [0.0017, 0.0022], [0.0015, 0.0045], [0.0006, 0.0078], [0, 0.0098]], null, 12), [1, 0.52, 0.12], flame, 1), core = stage.lamp(turned([[0, 0.0006], [0.0009, 0.002], [0.0006, 0.0045], [0, 0.0058]], null, 8).translate(0, 0, 0.0012), [1, 0.86, 0.5], flame, 1.4);
    return { flame, l: l.level, core: core.level, k: 0 };
  });
  // La mâchoire : elle monte du plateau et ferme la bouche.
  const jaw = stage.group(V(S.x, S.jaw, 0)), bow = (u) => [O + u * 0.0305, -0.0032 * (1 - u * u) + 0.0008, 0];
  stage.add(fuse(tube(Array.from({ length: 15 }, (_, i) => { const u = -1 + i / 7; return [bow(u)[0], bow(u)[1], 0.0085 + 0.0042 * u * u]; }), (u) => 0.0078 - 0.0012 * Math.abs(2 * u - 1), { sides: 14 })), sugar, jaw);
  stage.add(fuse(...Array.from({ length: 9 }, (_, i) => { const u = (i - 4) / 4.6, b = bow(u); return ball3(b[0], b[1] - 0.0006, 0.0208 + 0.0028 * u * u, 0.0034, { sx: 0.92, sy: 0.75, sz: 1.75, n: 14 }); })), paint('#fffaf0', 0.15), jaw);
  stage.add(fuse(tube(Array.from({ length: 15 }, (_, i) => { const u = -1 + i / 7; return [bow(u)[0], bow(u)[1] - 0.0066, 0.0118 + 0.0044 * u * u]; }), 0.0011, { sides: 7 }), ...[-1, 1].map((m) => ball3(O + m * 0.012, -0.0098, 0.0072, 0.0018, { n: 10 }))), magenta, jaw);
  { const f = stage.group(new THREE.Vector3(0, 0.0072, 0.0104), jaw); stage.add(flowerHead(6, 0.0046, 0.0017, 0.0005, 0.001, 0.2), turq, f); stage.add(ball(0, 0, 0.001, 0.0015), sun, f); }
  const throat = stage.lamp(box(S.x - S.half + 0.003, S.back - 0.0048, 0.003, S.x + S.half - 0.003, S.back - 0.0038, 0.029), [1, 0.08, 0.2], undefined, 0.3).level;

  // ── La Catrina
  const K = CATRINA, lady = stage.group(V(K.x, K.y, 0));
  const robe = (prof, n, deep) => { const N = 96, pos = [], idx = [], M = prof.length; for (const [r, z, f] of prof) for (let i = 0; i < N; i++) { const a = (i * TAU) / N, q = r * (1 + deep * f * Math.cos(a * n + z * 60)); pos.push(q * Math.cos(a), z, q * Math.sin(a)); } for (let j = 0; j < M - 1; j++) for (let i = 0; i < N; i++) { const p = j * N + i, q = j * N + ((i + 1) % N); idx.push(p, p + N, q, q, p + N, q + N); } return mesh(pos, idx); };
  const skirtM = paint('#8a1f8c', 0.32), under = paint('#e81f7c', 0.35), lace = paint('#fff4e2', 0.45);
  stage.add(robe([[0.0212, 0.0008, 1], [0.0188, 0.006, 0.9], [0.0168, 0.0125, 0.7], [0.0148, 0.016, 0.6]], 14, 0.075), under, lady);
  stage.add(robe([[0.0182, 0.0118, 1], [0.0158, 0.018, 0.8], [0.0136, 0.0255, 0.6], [0.0122, 0.0285, 0.5]], 13, 0.075), skirtM, lady);
  stage.add(robe([[0.0154, 0.0248, 1], [0.0118, 0.032, 0.7], [0.0078, 0.041, 0.4], [0.0052, 0.0465, 0]], 11, 0.08), under, lady);
  stage.add(fuse(...[[0.0214, 0.0012, 14, 0.075], [0.0184, 0.0122, 13, 0.075], [0.0156, 0.0252, 11, 0.08]].map(([r, z, n, d]) => tube(Array.from({ length: 96 }, (_, i) => { const a = (i * TAU) / 96, q = r * (1 + d * Math.cos(a * n + z * 60)); return new THREE.Vector3(q * Math.cos(a), z, q * Math.sin(a)); }), 0.00115, { sides: 6, closed: true }))), lace, lady);
  stage.add(turned([[0.0053, 0.0455], [0.0047, 0.049], [0.0068, 0.058], [0.0074, 0.0625], [0.0056, 0.0655], [0.002, 0.0672]], null, 28).scale(1, 1, 0.8), skirtM, lady);
  stage.add(fuse(turned([[0.0056, 0.0452], [0.006, 0.047], [0.0054, 0.0488]], null, 26), ...Array.from({ length: 5 }, (_, i) => ball(0, 0.0515 + i * 0.0026, 0.0052 + i * 0.00022, 0.0008, 1, 1, 1, 8))), gold, lady);
  stage.add(robe([[0.0072, 0.0638, 1], [0.0062, 0.0662, 0.6], [0.0028, 0.0682, 0]], 10, 0.12), lace, lady);
  const lhead = stage.group(new THREE.Vector3(0, 0.0692, 0.0006), lady), ls = smallSkull(0.0084), face1 = stage.group(new THREE.Vector3(0, 0.0086, 0), lhead);
  stage.add(rod([0, -0.003, 0], [0, 0.003, 0], 0.0016), sugar, lhead); stage.add(ls.bone, sugar, face1); stage.add(ls.dark, black, face1);
  stage.add(fuse(...[-1, 1].flatMap((m) => Array.from({ length: 8 }, (_, i) => { const a = (i * TAU) / 8; return ball(m * 0.0034 + 0.0031 * Math.cos(a), -0.0004 + 0.0032 * Math.sin(a), 0.0074 - 0.0009 * Math.abs(Math.cos(a)), 0.0007, 1, 1, 1, 7); }))), magenta, face1);
  const hat = stage.group(new THREE.Vector3(0, 0.0052, -0.0006), face1); hat.rotation.set(-0.42, 0, -0.16); hat.scale.setScalar(0.9);
  stage.add(robe([[0.0002, 0.0072, 0], [0.0076, 0.0068, 0], [0.0084, 0.001, 0], [0.0165, 0.0004, 0.3], [0.0255, 0.0016, 1], [0.0258, 0.0009, 1], [0.0165, -0.0005, 0.3], [0.0078, -0.0004, 0]].reverse(), 3, 0.05), paint('#3f1450', 0.4), hat);
  stage.add(robe([[0.0088, 0.0036, 0], [0.0089, 0.001, 0]], 3, 0), magenta, hat);
  // Plumes d'autruche : une tige qui retombe, des barbes échancrées de part et d'autre.
  const quill = (from, a, l, rise, fall, m, w = 0.0062) => {
    const N = 40, pos = [], idx = [], at = (u) => [from[0] + l * u * Math.cos(a), from[1] + rise * Math.sin(Math.PI * 0.62 * u) - fall * u ** 3, from[2] + l * u * Math.sin(a)];
    for (let i = 0; i <= N; i++) { const u = i / N, p = at(u), h = w * Math.sin(Math.PI * Math.min(1, 0.1 + u * 0.88)) ** 0.6 * (i % 2 ? 1 : 0.72); for (const q of [-1, 0, 1]) pos.push(p[0] - q * h * Math.sin(a), p[1] - Math.abs(q) * h * 0.42 + 0.0004, p[2] + q * h * Math.cos(a)); }
    for (let i = 0; i < N; i++) for (const o of [0, 1]) { const p = i * 3 + o; idx.push(p, p + 1, p + 3, p + 1, p + 4, p + 3); }
    m.side = THREE.DoubleSide; stage.add(fuse(mesh(pos, idx), tube(Array.from({ length: 16 }, (_, i) => new THREE.Vector3(...at(i / 15)).add(new THREE.Vector3(0, 0.0008, 0))), 0.0006, { sides: 5 })), m, hat);
  };
  quill([-0.004, 0.004, 0.003], 2.7, 0.0265, 0.0125, 0.009, stage.mat('#fff4e2', { rough: 0.6 })); quill([-0.004, 0.005, -0.002], 3.45, 0.025, 0.0135, 0.008, stage.mat('#12a3a8', { rough: 0.6 })); quill([-0.001, 0.005, -0.005], 4.1, 0.021, 0.013, 0.006, stage.mat('#ff7ab0', { rough: 0.6 }), 0.0054);
  { const A = [], B = []; [[0.0088, 0.0035, 0.0052], [0.005, 0.0035, 0.0088], [0.0108, 0.0035, 0.0006], [0.0004, 0.0035, 0.0102]].forEach(([x, y, z], i) => (i % 2 ? B : A).push(marigold(O + x, -z, y, 0.0044 - 0.0003 * i, i, [x * 40, -z * 40, 0.7]))); stage.add(fuse(...A), mari, hat); stage.add(fuse(...B), magenta, hat); }
  // Le bras tendu, et l'autre qui tient l'éventail.
  const reach = stage.group(new THREE.Vector3(0.0066, 0.0632, 0), lady), hand = K.arm - 0.0066;
  stage.add(fuse(ball(0, 0, 0, 0.0036, 1, 0.9, 1, 14), rod([0, 0, 0], [hand * 0.45, -0.011, 0], 0.0028, 0.0022)), skirtM, reach); stage.add(fuse(rod([hand * 0.45, -0.011, 0], [hand - 0.002, -0.031, 0], 0.0013), ...[-1, 0, 1].map((i) => rod([hand - 0.002, -0.031, 0], [hand + 0.0015 - Math.abs(i) * 0.001, -0.0348, i * 0.003], 0.0007))), sugar, reach); stage.add(robe([[0.0034, -0.0118, 1], [0.0022, -0.0095, 0]], 8, 0.12).rotateZ(0.7).translate(hand * 0.45 - 0.0075, -0.001, 0), lace, reach);
  const fanArm = stage.group(new THREE.Vector3(-0.0066, 0.0632, 0), lady);
  stage.add(fuse(ball(0, 0, 0, 0.0036, 1, 0.9, 1, 14), rod([0, 0, 0], [-0.0068, -0.0092, 0.002], 0.0028, 0.0022)), skirtM, fanArm); stage.add(rod([-0.0068, -0.0092, 0.002], [-0.0058, -0.002, 0.0098], 0.0013), sugar, fanArm);
  const fan = stage.group(new THREE.Vector3(-0.0058, -0.0014, 0.01), fanArm); stage.add(fuse(...Array.from({ length: 9 }, (_, i) => petal(0.0125, 0.0018, 0.0003).rotateZ((i - 4) * 0.24))), turq, fan); stage.add(new THREE.TorusGeometry(0.0124, 0.0005, 6, 24, 1.92).rotateZ(Math.PI / 2 - 0.96), gold, fan);

  // ── Les musiciens
  const outfits = [{ coat: '#b3122e', trim: '#ffb325', legs: '#1a1220', hat: '#c98c3c' }, { coat: '#0f7f8a', trim: '#f6efe2', legs: '#14202c', hat: '#3a1c12' }, { coat: '#6a2a8c', trim: '#ffb325', legs: '#1a1220', hat: '#d8b070' }, { coat: '#f0e2c4', trim: '#d5176e', skirt: '#d5176e' }];
  const wood = paint('#b5702c', 0.2), rose = paint('#6d2a12', 0.18), ply = paint('#e9c58a', 0.25);
  const band = BAND.map(([x, y, s], i) => {
    const c = calaca(stage, V(x - s * 0.0165, y, 0.0372), { ...outfits[i], scale: 1.12 }); c.g.rotation.y = s * 0.62;
    if (i === 0) {
      const gt = stage.group(new THREE.Vector3(0.0006, 0.0088, 0.0064), c.body); gt.rotation.z = 0.32;
      stage.add(fuse(cyl(O - 0.0035, 0, 0, 0.0072, 0.0072, 0.0036, { axis: 'y', n: 28 }), cyl(O + 0.0045, 0, 0, 0.0054, 0.0054, 0.0036, { axis: 'y', n: 26 })), wood, gt); stage.add(cyl(O + 0.001, -0.0019, 0, 0.0024, 0.0024, 0.0005, { axis: 'y', n: 20 }), black, gt); stage.add(fuse(box(O + 0.008, -0.0022, -0.0012, O + 0.026, -0.0002, 0.0012), box(O + 0.0255, -0.0022, -0.002, O + 0.031, -0.0002, 0.002), box(O - 0.0072, -0.0024, -0.0028, O - 0.006, -0.0018, 0.0028)), rose, gt); stage.add(fuse(...[-1, 0, 1].map((k) => rod([-0.0066, k * 0.0009, 0.0026], [0.0268, k * 0.0007, 0.0026], 0.0003, 0.0003, 5))), gold, gt);
      const a = c.arm(-1, [-0.0072, -0.0062, 0.003], [-0.002, -0.0095, 0.0092]), b = c.arm(1, [0.0078, -0.0058, 0.0024], [0.0116, -0.0008, 0.0082]); return { ...c, a, b, tool: gt };
    }
    if (i === 1) {
      const h = stage.group(new THREE.Vector3(0, 0.0036, 0.0072), c.up);
      stage.add(fuse(tube([[O, 0, 0], [O, -0.0155, 0.0004]], 0.0009, { sides: 8 }), turned([[0.0009, 0], [0.0013, 0.003], [0.0026, 0.0056], [0.0058, 0.0074], [0.0062, 0.0078], [0.0054, 0.0077], [0.002, 0.0058], [0, 0.0042]], null, 26).rotateX(Math.PI / 2).translate(0, 0.0004, 0.0152), tube([[O, -0.005, 0.0004], [O, -0.0055, -0.0038], [O, -0.0125, -0.0038], [O, -0.013, 0.0004]], 0.0008, { sides: 7 }), ...[0, 1, 2].map((k) => cyl(O, -0.0068 - k * 0.0021, -0.0012, 0.0009, 0.0009, 0.0068, { n: 10 }))), gold, h); h.position.y = -0.0048;
      const a = c.arm(-1, [-0.0056, -0.004, 0.0056], [0.003, 0.0046, 0.0145]), b = c.arm(1, [0.0056, -0.004, 0.0056], [-0.003, 0.0046, 0.0165]); return { ...c, a, b, tool: h };
    }
    if (i === 2) {
      const db = stage.group(new THREE.Vector3(0.0085, 0, 0.0078), c.g); db.rotation.set(-0.12, -0.2, -0.1);
      stage.add(fuse(cyl(O, 0, 0.0145, 0.0098, 0.0098, 0.0056, { axis: 'y', n: 30 }), cyl(O, 0, 0.0275, 0.0074, 0.0074, 0.0056, { axis: 'y', n: 28 }), box(O - 0.0062, -0.0028, 0.0165, O + 0.0062, 0.0028, 0.0275)), rose, db); stage.add(fuse(box(O - 0.0014, -0.0046, 0.0295, O + 0.0014, -0.0022, 0.0575), box(O - 0.0036, -0.0034, 0.0165, O + 0.0036, -0.0028, 0.0182), ball3(O, -0.003, 0.0592, 0.0024, { n: 12 })), black, db); stage.add(fuse(...[-1, 1].map((k) => tube([[O + k * 0.0052, -0.0029, 0.0232], [O + k * 0.0044, -0.0029, 0.0198], [O + k * 0.0056, -0.0029, 0.016]], 0.0006, { sides: 6 }))), black, db); stage.add(fuse(...[-1, 0, 1].map((k) => rod([k * 0.0012, 0.0112, 0.0036], [k * 0.0008, 0.0565, 0.0051], 0.0004, 0.0004, 5))), gold, db);
      const a = c.arm(-1, [-0.0066, -0.0072, 0.004], [0.0012, -0.0135, 0.0128]), b = c.arm(1, [0.0068, 0.0015, 0.0035], [0.0042, 0.0092, 0.0068]); stage.add(rod([-0.0035, -0.0138, 0.0135], [0.0192, -0.0112, 0.0142], 0.0006, 0.0005, 6), ply, a); return { ...c, a, b, tool: db };
    }
    const dr = stage.group(new THREE.Vector3(0, 0.0012, 0.0118), c.body); dr.rotation.x = 0.18;
    stage.add(turned([[0.0082, -0.0052], [0.0085, 0], [0.0082, 0.0052]], null, 32), turq, dr); stage.add(fuse(turned([[0.0078, 0.0053], [0, 0.0056]], null, 30)), lime, dr); stage.add(fuse(hoop(O, 0, 0.0052, 0.0084, 0.0009, 'z', { n: 32 }), hoop(O, 0, -0.0052, 0.0084, 0.0009, 'z', { n: 32 })), paint('#c8202c', 0.3), dr); stage.add(tube(Array.from({ length: 21 }, (_, k) => { const q = (k * TAU) / 20; return [O + 0.0088 * Math.cos(q), 0.0088 * Math.sin(q), k % 2 ? 0.0046 : -0.0046]; }), 0.0005, { sides: 5 }), lime, dr);
    const a = c.arm(-1, [-0.0062, -0.0062, 0.0042], [-0.0036, -0.0044, 0.0108]), b = c.arm(1, [0.0062, -0.0062, 0.0042], [0.0036, -0.0044, 0.0108]); [a, b].forEach((q, k) => stage.add(fuse(rod([k ? 0.0036 : -0.0036, -0.0044, 0.0108], [k ? -0.0036 : 0.0036, -0.0066, 0.0148], 0.0007, 0.0006, 6), ball(k ? -0.0036 : 0.0036, -0.0066, 0.0148, 0.0013, 1, 1, 1, 8)), ply, q)); return { ...c, a, b, tool: dr };
  });
  // Une chandelle devant chaque musicien : elle s'allume quand il s'éveille.
  const wake = BAND.map(([x, y, s]) => { const g = stage.group(V(x - s * 0.0042, y - 0.0165, 0.0372)); stage.add(turned([[0.0026, 0], [0.0024, 0.0082], [0, 0.0079]], null, 12), lime, g); return stage.lamp(turned([[0, 0.0084], [0.0015, 0.0102], [0.0012, 0.0126], [0, 0.0168]], null, 9), [1, 0.55, 0.14], g, 0.1); });

  // ── Le château de feu : trois roues, et leurs gerbes.
  const wheels = [[0.092, 0.0275, 7], [0.1405, 0.031, 8], [0.189, 0.0255, 7]].map(([z, r, n], i) => {
    const m = stage.group(V(TOWER.x, TOWER.y - 0.0245 + i * 0.0035, z)), heat = uniform(0), rays = [], tubes = [[], []], tips = [];
    stage.add(fuse(hoop(O, 0, 0, r * 0.62, 0.0011, 'y', { n: 34 }), ...Array.from({ length: n }, (_, j) => { const a = (j * TAU) / n; return rod([0, 0, 0], [r * 0.9 * Math.cos(a), r * 0.9 * Math.sin(a), 0], 0.0011, 0.0009, 7); })), paint('#d7b26a', 0.5), m); stage.add(ball(0, 0, 0.0008, 0.0034), gold, m);
    for (let j = 0; j < n; j++) {
      const a = (j * TAU) / n, p = [r * 0.9 * Math.cos(a), r * 0.9 * Math.sin(a), 0.001], d = [-Math.sin(a), Math.cos(a)], q = (u) => [p[0] - d[0] * u, p[1] - d[1] * u, 0.001];
      tubes[j % 2].push(rod(q(-0.0062), q(0.0052), 0.0022, 0.0022, 10)); tips.push(ball(...q(0.0062), 0.0021, 1, 1, 1, 9));
      for (let e = 0; e < 4; e++) { const v = (e - 1.5) * 0.2, l = 0.017 + 0.011 * ((j * 3 + e * 5) % 4) / 3, c = [-(d[0] * Math.cos(v) - d[1] * Math.sin(v)), -(d[0] * Math.sin(v) + d[1] * Math.cos(v))], f = q(0.006); rays.push(rod([f[0] + c[0] * l * 1.15, f[1] + c[1] * l * 1.15, 0.001 + 0.0025 * Math.sin(e * 2)], f, 0.0013, 0.0009, 5)); }
    }
    stage.add(fuse(...tubes[0]), magenta, m); stage.add(fuse(...tubes[1]), i % 2 ? sun : turq, m);
    const tip = stage.lamp(fuse(...tips), [1, 0.72, 0.3], m, 0).level; stage.add(fuse(...rays), beamMaterial(heat, [[7, 2.5, 0.35], [7, 1.1, 1.6], [2.6, 4.2, 2.2]][i]), m).renderOrder = 6;
    return { m, heat, tip, a: i, v: 0 };
  });
  const bouquet = stage.group(V(TOWER.x, TOWER.y, 0.233)), blaze = uniform(0); stage.add(fuse(...Array.from({ length: 26 }, (_, i) => { const a = (i * TAU) / 26, q = 0.55 + 0.45 * ((i * 7) % 5) / 4, l = 0.048 * q; return rod([l * Math.cos(a) * 0.95, 0.004 + l * (0.35 + 0.9 * Math.abs(Math.sin(a * 1.5))), l * Math.sin(a) * 0.4], [0, 0, 0], 0.0014, 0.0009, 5); })), beamMaterial(blaze, [7, 2.8, 0.5]), bouquet).renderOrder = 6;

  // ── Papier picado : trois guirlandes ; elles frémissent quand passe une bille.
  const tints = ['#e2187a', '#12a3a8', '#f59a16', '#7a35a8', '#e23a2a', '#2f9a4a'].map((c) => { const m = paint(c, 0.6); m.side = THREE.DoubleSide; return m; }), sheet = picado(0.036, 0.029), flags = [];
  const garland = (a, b, sag, n, k = 1, shift = 0) => {
    const at = (u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u - sag * 4 * u * (1 - u)], turn = Math.atan2(b[1] - a[1], b[0] - a[0]);
    stage.add(tube(Array.from({ length: 25 }, (_, i) => at(i / 24)), 0.0011, { sides: 6 }), lime);
    for (let i = 0; i < n; i++) { const p = at((i + 0.5) / n), g = stage.group(V(...p)); g.rotation.order = 'YXZ'; g.rotation.y = turn; g.scale.setScalar(k); stage.add(sheet, tints[(i + shift) % tints.length], g); flags.push({ g, x: p[0], y: p[1], k: 0, v: 0, i: flags.length }); }
  };
  garland([X(-0.262), 1.2, 0.178], [X(0.03), 1.262, 0.208], 0.02, 7); garland([X(0.03), 1.262, 0.208], [X(0.262), 1.16, 0.172], 0.018, 6, 1, 3);
  for (const [x, y, z] of [[X(-0.262), 1.2, 0.178], [X(0.03), 1.262, 0.208], [X(0.262), 1.16, 0.172]]) { stage.add(tube([[x, y, 0.036], [x, y, z + 0.004]], 0.0018, { sides: 9 }), paint('#7a3c1c', 0.4)); stage.add(marigold(x, y, z + 0.004, 0.0058, 1), mari); }

  // ── Les pétales du pont : une traînée de lumière, du plateau à l'autre monde.
  const P = RAMPS.petales, curve = new THREE.CatmullRomCurve3(P.map(([x, y, z]) => new THREE.Vector3(x, y, z)), false, 'centripetal');
  const glow = Array.from({ length: 16 }, (_, i) => { const u = 0.1 + (0.84 * i) / 15, p = curve.getPoint(u), d = curve.getTangent(u), l = Math.hypot(d.x, d.y); return stage.lamp(fuse(ball3(p.x - (0.0272 * d.y) / l, p.y + (0.0272 * d.x) / l, p.z + 0.0235, 0.0026, { n: 10 })), [1, 0.42, 0.06], undefined, 0.1).level; });

  // Monarques posés sur l'arche et le crâne ; ils s'envolent quand la fête monte.
  const flock = [[X(0.075), 1.028, 0.146], [X(0.186), 1.028, 0.146], [X(0.128), 1.03, 0.168], [X(-0.17), 0.97, 0.232], [S.x + 0.02, 0.85, 0.14]].map((p, i) => { const g = stage.group(V(...p)); return { g, home: g.position.clone(), beat: monarch(stage, g, 0.82), i }; });

  // Feux d'artifice, au-dessus du bourg.
  const burst = Array.from({ length: 4 }, (_, i) => {
    const m = stage.group(V(X([-0.19, 0.0, 0.21, -0.08][i]), 1.424, [0.225, 0.262, 0.245, 0.27][i])), k = uniform(0), c = [[1, 0.6, 0.14], [1, 0.12, 0.44], [0.16, 0.9, 0.9], [1, 0.84, 0.5]][i], rays = [];
    for (let j = 0; j < 24; j++) { const a = (j * TAU) / 24, q = j % 2 ? 0.7 : 1; rays.push(tube([[O + 0.35 * q * Math.cos(a), 0, 0.35 * q * Math.sin(a)], [O + q * Math.cos(a), 0, q * Math.sin(a)]], (u) => 0.008 + 0.034 * u ** 3, { sides: 5, step: 0.09 })); }
    stage.add(fuse(...rays), beamMaterial(k, c.map((v) => v * 3)), m).renderOrder = 6; return { m, k, from: -9 - i, i };
  });

  // Dans la descente : le cœur de l'œillet s'ouvre.
  const print = printed(stage, FLEUR, 6, heart, ['#6a0a2e', '#ffd27a']), open = hatchway(stage, FLEUR, { need: 6, hub: 0.0125, mats: print.mats, rim: brass }), light = markers(stage, [...BEACONS, ...NIGHT]);
  const choose = signs(stage, [[RAMPS.petales[0][0], 0.607], [SKULL.x, 0.64], [0.5265, 0.607]]);
  let turn = 0;

  return (game, dt) => {
    open(game, dt); light(game, dt); choose(game, dt);
    print.heat.value = 0.4 + 0.25 * game.panels + 0.12 * Math.sin(stage.time * 2.4);
    const now = stage.time, off = game.tilted ? 0 : 1, k = (v) => 1 - Math.exp(-dt * v), E = t.engine, q = Math.min(dt, 0.02), age = (at) => game.now - (at ?? -9);
    const veil = game.multi?.kind === 'veillee', feu = game.multi?.kind === 'feu', final = !!game.mode?.final, ball = game.now < (game.bal ?? 0), joy = !game.over && (!!game.multi || final || ball);
    // Crâne : il ouvre, il mâche, il rit.
    const up = t.jaw.rise, inside = t.hole.crane.balls.some((b) => !b.locked), bite = Math.exp(-Math.max(0, age(game.biteAt)) * 9), laugh = Math.max(0, 1 - Math.max(0, age(game.laughAt)) / 1.4), chewing = inside ? 0.5 + 0.5 * Math.sin(now * 13) : 0;
    const gape = Math.max(0.02, (1 - up) * 0.21) + 0.05 * laugh * Math.abs(Math.sin(now * 17)) - 0.06 * bite + 0.035 * chewing;
    hinge.rotation.x = stage.ease('gape', -gape, 22) + 0.008 * Math.sin(now * 1.1);
    hinge.rotation.z = 0.02 * Math.sin(now * 0.8) + 0.05 * laugh * Math.sin(now * 13) + (joy ? 0.03 * Math.sin(now * 5) : 0);
    jaw.position.y = -0.0335 * (1 - up) + (up > 0.6 ? 0.0025 * bite - 0.003 * chewing : 0);
    const lit = [Math.max(veil || final ? 1 : 0, game.locks >= 1 ? 1 : 0), Math.max(veil || final ? 1 : 0, game.locks >= 2 ? 1 : 0)], want = !game.over && game.hungry ? 0.4 : 0;
    eyes.forEach((e, i) => { const v = (joy ? 3 : 0.35) + 3.4 * lit[i] + 6 * laugh + 9 * bite; e.a = (e.a ?? 0) + e.m * v * dt; e.spin.rotation.z = e.a; const l = off * (0.2 + 0.3 * want * (1 + Math.sin(now * 5)) + 0.8 * lit[i] + 1.1 * laugh + 0.7 * bite + (game.over ? 0.25 + 0.2 * Math.sin(now * 1.6 + i) : 0)); e.outer.value += (l * 0.5 - e.outer.value) * k(14); e.inner.value += (l * 0.6 - e.inner.value) * k(14); e.heart.value = 0.16 + l * 0.6; });
    throat.value = off * (0.015 + 0.03 * (1 - up) + 0.16 * laugh + 0.2 * bite);
    candles.forEach((c, i) => { const on = game.over ? (Math.floor(now * 1.2) % 8 > i ? 1 : 0) : final || veil ? 1 : i < game.candles ? 1 : 0; c.k += ((on ? 1 : 0) - c.k) * k(5); const f = 1 + 0.14 * Math.sin(now * 13 + i * 2.1) + 0.08 * Math.sin(now * 23 + i); c.flame.scale.set(c.k * (2 - f), c.k * f * (1 + 0.6 * Math.exp(-Math.max(0, age(game.candleAt)) * 3)), c.k); c.flame.visible = c.k > 0.03; c.flame.rotation.set(-hinge.rotation.x * 1.2, 0, 0.12 * Math.sin(now * 3.1 + i) - hinge.rotation.z * 2); c.l.value = 1.1 * c.k; c.core.value = 1.7 * c.k; });
    // La Catrina.
    const invite = Math.max(E.rise, E.ball ? 1 : 0);
    lady.rotation.y = E.angle; lady.position.y = 0.0008 * Math.abs(Math.sin(now * 4)) * (1 + 2 * invite);
    reach.rotation.z = stage.ease('bras', invite ? 0 : 0.95 + 0.12 * Math.sin(now * 1.7), 7); fan.rotation.set(0.25 * Math.sin(now * (3 + 5 * invite)), 0, 0.2 * Math.sin(now * 2.1)); fanArm.rotation.set(0.62 - 0.14 * Math.sin(now * 1.9), 0, -0.25);
    { const d = Math.atan2(Math.sin(-E.angle), Math.cos(-E.angle)); lhead.rotation.set(-0.22 + 0.08 * Math.sin(now * 1.4), stage.ease('regard', Math.abs(d) < 1.7 ? d : 0.3 * Math.sin(now), 6), 0.1 * Math.sin(now * 2.2)); } lady.scale.x = lady.scale.z = 1 + 0.035 * Math.min(1, E.omega / 8);
    // Les musiciens : endormis, tête basse ; éveillés, ils jouent.
    band.forEach((m, i) => {
      const on = (game.over ? (Math.floor(now * 0.4) % 4) >= i : game.awake?.[i] || final) ? 1 : 0, a = (m.k = (m.k ?? 0) + (on - (m.k ?? 0)) * k(5)), hit = Math.exp(-Math.max(0, age(game.hitAt?.[i])) * 5), b = now * (ball || final ? 9.5 : 6.5) + i * 0.8, s = Math.sin(b);
      m.body.rotation.set((1 - a) * 0.42 - 0.3 * hit, 0, a * 0.09 * Math.sin(b / 2)); m.head.rotation.set((1 - a) * 0.75 - 0.35 * hit, a * 0.28 * Math.sin(b / 4), a * 0.16 * Math.sin(b / 2)); m.g.position.y = 0.0372 + a * 0.0022 * Math.abs(s) + 0.006 * hit;
      if (i === 0) { m.a.rotation.set(a * 0.25 * s, 0, 0); m.b.rotation.z = a * 0.12 * Math.sin(b / 4); }
      if (i === 1) { m.tool.rotation.x = -a * (0.18 + 0.12 * Math.sin(b / 4)); m.tool.visible = true; m.a.rotation.x = m.b.rotation.x = -0.1 - a * 0.25 + (1 - a) * 0.5; }
      if (i === 2) { m.a.rotation.set(0, a * 0.42 * Math.sin(b / 2), 0); m.b.rotation.x = a * 0.12 * Math.sin(b / 4); }
      if (i === 3) { m.a.rotation.x = -a * 0.7 * Math.max(0, s); m.b.rotation.x = -a * 0.7 * Math.max(0, -s); }
      wake[i].level.value = off * a * (1.1 + 0.15 * Math.sin(now * 12 + i)); wake[i].mesh.visible = a > 0.05;
    });
    show.strings?.forEach((c, i) => { const h = Math.exp(-Math.max(0, age(game.hitAt?.[i ? 2 : 0])) * 3.5); c.position[i ? 'x' : 'y'] = 0.0011 * h * Math.sin(now * 150); });
    show.pistons?.forEach((p, i) => { const h = Math.exp(-Math.max(0, age(game.hitAt?.[1])) * 3); p.position.y = -0.0024 * h * Math.max(0, Math.sin(now * 26 + i * 2.1)); });
    show.halo?.forEach((l, i) => (l.value = off * (game.souls?.has(i + 1) ? 1.3 : 0.18 + 1.2 * Math.exp(-Math.max(0, age(game.soulAt)) * 2.5))));
    // Le château : une roue par montée, toutes au feu.
    wheels.forEach((o, i) => { const on = feu || final || (game.over && Math.floor(now * 0.25) % 4 > i) || game.wheels > i || (age(game.wheelAt) < 2.4 && game.wheels === 0 && age(game.wheelAt) >= 0) ? 1 : 0; o.v += ((on ? 7.5 + (feu ? 5 : 0) + 6 * Math.exp(-Math.max(0, age(game.wheelAt)) * 1.4) : 0) - o.v) * k(on ? 2.2 : 0.9); o.a += (i % 2 ? -1 : 1) * o.v * dt; o.m.rotation.z = -Math.abs(1) * o.a; o.m.scale.x = i % 2 ? -1 : 1; const h = Math.min(1, o.v / 6) * off; o.heat.value = h * (0.42 + 0.14 * Math.sin(now * 31 + i)); o.tip.value = h * 1.5; });
    const top = off * Math.max(feu || final ? 0.45 + 0.2 * Math.sin(now * 19) : 0, 1.1 * Math.exp(-Math.max(0, age(game.wheelAt)) * 1.8)); blaze.value = top; bouquet.visible = top > 0.02; bouquet.rotation.y = now * 2.4;
    // Papier : la bille qui passe le soulève.
    for (const f of flags) { let push = 0; for (const b of game.world.balls) if (!b.held) { const d = Math.hypot(b.x - f.x, b.y - f.y); if (d < 0.09) push += (1 - d / 0.09) * Math.min(3, Math.hypot(b.vx, b.vy)) * 9; } f.v += (-f.k * 60 - f.v * 3.2 + push + 5 * Math.sin(now * 1.3 + f.i * 0.7) + 2.5 * Math.sin(now * 3.1 + f.i * 1.9) + (joy ? 8 * Math.sin(now * 6 + f.i) : 0)) * q; f.k += f.v * q; f.g.rotation.x = Math.max(-1.1, Math.min(1.1, f.k)); f.g.rotation.z = 0.05 * Math.sin(now * 1.7 + f.i); }
    // Le pont s'allume pétale à pétale.
    const run = age(game.petalAt), call = !game.over && game.wanted?.('petales'); glow.forEach((l, i) => { const u = i / 15; l.value = off * (0.12 + 1.5 * Math.exp(-(((run * 1.25 - u) / 0.12) ** 2)) + 0.5 * Math.exp(-Math.max(0, run - u * 0.8) * 1.2) * (run > u * 0.8 ? 1 : 0) + (call ? 0.9 * Math.max(0, Math.sin(now * 5 - i * 0.55)) ** 3 : 0) + (game.over ? 0.6 * Math.max(0, Math.sin(now * 2 - i * 0.4)) ** 4 : 0)); });
    // Monarques.
    const fly = stage.ease('vol', joy ? 1 : 0, 0.8); turn += dt * (0.5 + fly);
    for (const { g, home, beat, i } of flock) { const a = turn * (0.8 + 0.1 * i) + i * 1.9, r = 0.05 * fly; g.position.set(home.x + r * Math.cos(a), home.y + fly * (0.028 + 0.012 * Math.sin(a * 2.3)), home.z + r * Math.sin(a)); g.rotation.y = fly > 0.05 ? -a - Math.PI / 2 : i * 1.7 + 0.4 * Math.sin(now * 0.4 + i); beat(now + i, 0.18 + 0.9 * fly); }
    // Feux.
    const party = !game.over && (final || veil || feu);
    for (const b of burst) { if (now - b.from > 1.5 + b.i * 0.23 && party) b.from = now; const u = now - b.from; b.m.visible = u < 1.4; if (u > 1.4) continue; b.m.scale.setScalar(0.052 * (1 - Math.exp(-u * 4.5)) + 0.002); b.k.value = off * 0.8 * Math.exp(-u * 2.6); }
    sky.level.value = off * 0.8 + 0.08;
  };
}
void ALTAR; void DECK; void CHURCH; void plate;
