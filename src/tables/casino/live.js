// Pièces mobiles : le cylindre et son tourniquet, le croupier et son râteau, les cartes qui volent du sabot, la porte du coffre,
// les rouleaux et le bras du bandit manchot, la colonne de jetons, et une torpédo rouge qui longe la terrasse.
import * as THREE from 'three/webgpu';
import { texture, uniform, uv, vec3 } from 'three/tsl';
import { AXIS, LANE, LEFT } from '../../kit/cabinet.js';
import { beamMaterial } from '../../view/materials.js';
import { V, ball3, box, cyl, fuse, hoop, plate, sector, slab, standing, tube, turned } from '../../view/geo.js';
import { signs } from '../../view/bonus.js';
import { hatchway, markers, printed } from '../../view/window.js';
import { rosette } from './art.js';
import { CLOTH, ODD, ORDER, PAIR, PILE, PITCH, RAMPS, ROSE, SAFE, SHOE, SLOT, WHEEL, color } from './plan.js';
import { canvas, drawBack, drawCard, suit } from './suits.js';

const O = AXIS, TAU = Math.PI * 2, HUE = { zero: '#16683f', rouge: '#a3121a', noir: '#100e0c' };
const image = (w, h, paint) => Object.assign(new THREE.CanvasTexture(canvas(w, h, paint)), { colorSpace: THREE.SRGBColorSpace, anisotropy: 16 });
const serif = 'Didot, "Bodoni 72", Georgia, serif';
const smooth = (u) => { const k = Math.max(0, Math.min(1, u)); return k * k * (3 - 2 * k); };

/** Plaques d'ivoire gravées PAIR et IMPAIR ; fente à jetons du bandit manchot. */
export function face(stage, g, s) {
  const w = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), put = (geo, m) => (stage.add(geo, m, g).position.z = 0.0018);
  if (s.name === 'machine') {
    stage.add(slab(w, 0.026, 0.003), stage.mat('#7d0f16', { rough: 0.24 }), g);
    put(fuse(tube([[O - w / 2 + 0.003, -0.0003, -0.0102], [O + w / 2 - 0.003, -0.0003, -0.0102], [O + w / 2 - 0.003, -0.0003, 0.0102], [O - w / 2 + 0.003, -0.0003, 0.0102], [O - w / 2 + 0.003, -0.0003, -0.0102]], 0.0011, { step: 0.002, sides: 7 }), hoop(O, -0.0003, 0, 0.0082, 0.0013, 'y', { n: 36 }), ...[-1, 1].flatMap((e) => [tube([[O + e * 0.0125, -0.0004, 0.0055], [O + e * 0.019, -0.0004, 0.0022], [O + e * 0.026, -0.0004, 0.0058], [O + e * 0.0305, -0.0004, 0.001]], 0.0011, { step: 0.001, sides: 7 }), tube([[O + e * 0.0125, -0.0004, -0.0055], [O + e * 0.019, -0.0004, -0.0022], [O + e * 0.026, -0.0004, -0.0058], [O + e * 0.0305, -0.0004, -0.001]], 0.0011, { step: 0.001, sides: 7 })])), stage.brass);
    put(box(O - 0.0011, -0.0012, -0.0052, O + 0.0011, 0.0002, 0.0052), stage.dark);
    return true;
  }
  if (s.name !== 'pair' && s.name !== 'impair') return false;
  stage.add(slab(w, 0.026, 0.003), stage.mat('#0f4a33', { rough: 0.3 }), g);
  const map = image(1024, Math.round((1024 * 0.0215) / (w - 0.005)), (c, W, H) => {
    c.fillStyle = '#f3e8cc'; c.fillRect(0, 0, W, H); c.strokeStyle = '#a3161e'; c.lineWidth = 12; c.strokeRect(26, 26, W - 52, H - 52); c.lineWidth = 4; c.strokeRect(46, 46, W - 92, H - 92);
    c.fillStyle = '#15201b'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${H * 0.5}px ${serif}`; c.fillText(s.name === 'pair' ? 'PAIR' : 'IMPAIR', W / 2, H * 0.53);
    c.fillStyle = '#a3161e'; for (const x of [0.105, 0.895]) suit(c, 'carreau', W * x, H / 2, H * 0.14);
  });
  put(new THREE.PlaneGeometry(w - 0.005, 0.0215), stage.mat('#fff', { rough: 0.18, map }));
  put(tube([[O - w / 2 + 0.0016, 0, -0.0114], [O + w / 2 - 0.0016, 0, -0.0114], [O + w / 2 - 0.0016, 0, 0.0114], [O - w / 2 + 0.0016, 0, 0.0114], [O - w / 2 + 0.0016, 0, -0.0114]], 0.0011, { step: 0.002, sides: 7 }), stage.brass);
  return true;
}
/** Rouge et noir : le losange du tapis, en émail sur drap vert. */
export function dropFace(stage, g, s, w) {
  stage.add(slab(w, 0.028, 0.0028).translate(0, 0.014, 0), stage.mat('#135238', { rough: 0.4 }), g);
  const put = (geo, m, z = 0.0014) => (stage.add(geo, m, g).position.z = z), a = w / 2 - 0.0018;
  put(tube([[O - a, 0, 0.0018], [O + a, 0, 0.0018], [O + a, 0, 0.0262], [O - a, 0, 0.0262], [O - a, 0, 0.0018]], 0.001, { step: 0.002, sides: 7 }), stage.brass);
  const lozenge = (k) => [[O - 0.0155 * k, 0.014], [O, 0.014 - 0.0102 * k], [O + 0.0155 * k, 0.014], [O, 0.014 + 0.0102 * k]];
  put(standing(lozenge(1.1), -0.0008, 0.0012, { bevel: 0.0003 }), stage.brass);
  put(standing(lozenge(0.94), -0.0018, 0.002, { bevel: 0.0005 }), stage.mat(s.index ? '#0e0c0b' : '#b3121c', { rough: 0.12 }));
  return true;
}

/** Le fond : le soir sur la baie, feux de la côte, un yacht, premières étoiles. */
function evening(c, W, H) {
  const s = c.createLinearGradient(0, 0, 0, H); for (const [t, k] of [[0, '#25345f'], [0.3, '#5c5488'], [0.52, '#c9786f'], [0.66, '#f2b478'], [0.7, '#ffe0a4']]) s.addColorStop(t, k);
  c.fillStyle = s; c.fillRect(0, 0, W, H);
  const h = H * 0.7, sun = c.createRadialGradient(W * 0.27, h, 0, W * 0.27, h, W * 0.36); sun.addColorStop(0, 'rgba(255,236,180,.95)'); sun.addColorStop(0.12, 'rgba(255,206,130,.7)'); sun.addColorStop(1, 'rgba(255,150,90,0)'); c.fillStyle = sun; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) { const y = H * 0.4 * Math.abs(Math.sin(i * 7.7)) ** 1.6; c.fillStyle = `rgba(255,246,220,${0.75 * (1 - y / (H * 0.42))})`; c.beginPath(); c.arc((i * 137.5) % W, y, 1 + (i % 3) * 0.6, 0, 7); c.fill(); }
  for (const [x, y, w, a] of [[0.12, 0.38, 0.2, 0.5], [0.56, 0.3, 0.26, 0.4], [0.86, 0.43, 0.2, 0.5], [0.38, 0.5, 0.16, 0.6]]) { const q = c.createLinearGradient(0, H * (y - 0.03), 0, H * (y + 0.03)); q.addColorStop(0, `rgba(255,190,150,${a})`); q.addColorStop(1, 'rgba(150,90,130,.15)'); c.fillStyle = q; c.beginPath(); c.ellipse(W * x, H * y, W * w * 0.5, H * 0.022, 0, 0, 7); c.fill(); }
  // Mer.
  const m = c.createLinearGradient(0, h, 0, H); m.addColorStop(0, '#d99a78'); m.addColorStop(0.2, '#5a7c93'); m.addColorStop(1, '#16384f'); c.fillStyle = m; c.fillRect(0, h, W, H - h);
  for (let i = 0; i < 46; i++) { const y = h + 3 + ((i * 5.3) % (H - h)), w = 14 + 60 * Math.abs(Math.sin(i * 3.1)); c.fillStyle = `rgba(255,214,150,${0.55 - 0.4 * ((y - h) / (H - h))})`; c.fillRect(W * 0.27 - w / 2 + 30 * Math.sin(i * 2.2), y, w, 2.4); }
  // La côte : collines, lumières.
  for (const [k, y0, amp, seed] of [['#584a72', 0.6, 0.09, 1.3], ['#2f3450', 0.655, 0.07, 4.1]]) { c.fillStyle = k; c.beginPath(); c.moveTo(W * 0.52, h); for (let i = 0; i <= 60; i++) { const u = i / 60; c.lineTo(W * (0.5 + 0.5 * u), H * (y0 + 0.1 - (0.1 + amp * (1 + 0.4 * Math.sin(u * 9 + seed) + 0.2 * Math.sin(u * 23 + seed))) * smooth(u * 2.4))); } c.lineTo(W, h); c.fill(); }
  for (let i = 0; i < 80; i++) { const u = (i * 0.618) % 1; c.fillStyle = i % 5 ? '#ffe2a0' : '#ffb070'; c.fillRect(W * (0.62 + 0.38 * u), h - 4 - 30 * Math.abs(Math.sin(i * 4.7)) * u, 3, 3); }
  // Un yacht à l'ancre, pavoisé.
  const x = W * 0.42, y = h + H * 0.055; c.fillStyle = '#f6ecd8'; c.beginPath(); c.moveTo(x - 60, y - 12); c.lineTo(x + 66, y - 16); c.lineTo(x + 46, y + 6); c.lineTo(x - 46, y + 6); c.fill(); c.fillStyle = '#8c5a34'; c.fillRect(x - 24, y - 24, 44, 10); c.strokeStyle = '#3a2a2a'; c.lineWidth = 2.5; for (const u of [-16, 18]) { c.beginPath(); c.moveTo(x + u, y - 22); c.lineTo(x + u, y - 72); c.stroke(); } for (let i = 0; i < 15; i++) { c.fillStyle = ['#a3161e', '#f6ecd8', '#1c4a7a'][i % 3]; const u = i / 14, v = Math.abs(u - 0.5) < 0.2 ? -70 : -70 + 56 * (Math.abs(u - 0.5) - 0.2) / 0.3; c.fillRect(x - 58 + 120 * u, y + v, 6, 7); }
}

/** Le cylindre : disque numéroté, cloisons, cône d'acajou, tourniquet à quatre branches. Centré sur l'origine. */
function cylinder(stage, spin) {
  const Z = WHEEL.z - 0.0002, R = 0.0736, N = ORDER.length, at = (a, r, z) => [O + r * Math.cos(a), r * Math.sin(a), z];
  const map = image(2048, 2048, (c, W) => {
    const k = W / 2 / R; c.translate(W / 2, W / 2); c.scale(k, -k);
    c.fillStyle = '#3c140a'; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill();
    ORDER.forEach((q, i) => {
      const a = i * PITCH, h = PITCH / 2;
      c.beginPath(); c.arc(0, 0, R, a - h, a + h); c.arc(0, 0, 0.03, a + h, a - h, true); c.closePath(); c.fillStyle = HUE[color(q)]; c.fill();
      // Ombre du creux.
      c.beginPath(); c.arc(0, 0, R, a - h, a + h); c.arc(0, 0, 0.0475, a + h, a - h, true); c.closePath(); c.fillStyle = 'rgba(0,0,0,.28)'; c.fill();
      c.save(); c.rotate(a - Math.PI / 2); c.translate(0, 0.0388); c.scale(0.0001, -0.0001); c.fillStyle = '#fbf0d2'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold 138px ${serif}`; c.fillText(String(q), 0, 6); c.restore();
      c.strokeStyle = '#e2b25a'; c.lineWidth = 0.0009; c.beginPath(); c.moveTo(0.03 * Math.cos(a + h), 0.03 * Math.sin(a + h)); c.lineTo(R * Math.cos(a + h), R * Math.sin(a + h)); c.stroke();
    });
    c.strokeStyle = '#e2b25a'; c.lineWidth = 0.0012; c.beginPath(); c.arc(0, 0, 0.0308, 0, 7); c.stroke();
  });
  const top = stage.add(new THREE.CircleGeometry(R, 104).rotateX(-Math.PI / 2), stage.mat('#fff', { rough: 0.16, map, glow: texture(map, uv()).rgb.mul(0.4) }), spin);
  top.position.y = Z;
  const gold = stage.mat([0.95, 0.66, 0.26], { metal: true, rough: 0.15 }), metal = [hoop(O, 0, Z + 0.0006, 0.0472, 0.0012, 'z', { n: 90 }), hoop(O, 0, Z + 0.001, 0.0728, 0.0014, 'z', { n: 104 })];
  for (let i = 0; i < N; i++) { const a = (i + 0.5) * PITCH, c = Math.cos(a), s = Math.sin(a), o = [[0.0472, -0.0009], [0.0728, -0.0009], [0.0728, 0.0009], [0.0472, 0.0009]].map(([r, d]) => [O + r * c - d * s, r * s + d * c]); metal.push(plate(o, Z, 0.0074, { bevel: 0.0005 })); }
  // Tourniquet.
  metal.push(turned([[0.0142, Z + 0.0125], [0.0148, Z + 0.0145], [0.0092, Z + 0.0168], [0.0062, Z + 0.021], [0.0058, Z + 0.027], [0.0086, Z + 0.0295], [0.0092, Z + 0.0325], [0.0056, Z + 0.0355], [0.0032, Z + 0.0395], [0.0052, Z + 0.0435], [0.0036, Z + 0.0475], [0.0014, Z + 0.05], [0, Z + 0.0505]], [O, 0, 0], 40));
  for (let i = 0; i < 4; i++) { const a = i * 1.5708 + 0.4; metal.push(tube([at(a, 0.006, Z + 0.031), at(a, 0.0165, Z + 0.0315), at(a, 0.0215, Z + 0.0335)], 0.0015, { step: 0.0015, sides: 9 }), ball3(...at(a, 0.0232, Z + 0.0346), 0.0031, { n: 18 })); }
  stage.add(fuse(...metal), gold, spin);
  stage.add(turned([[0.0302, Z], [0.0302, Z + 0.0022], [0.0225, Z + 0.0085], [0.0146, Z + 0.0135], [0.0092, Z + 0.0145]], [O, 0, 0], 72), stage.mat('#5c1f10', { rough: 0.12 }), spin);
  // Le numéro sorti : sa case s'éclaire ; le plein joué : un filet d'or autour du chiffre.
  const wedge = (r0, r1, z, t) => { const h = PITCH / 2 - 0.05, o = []; for (let i = 0; i <= 8; i++) o.push([O + r1 * Math.cos(-h + (2 * h * i) / 8), r1 * Math.sin(-h + (2 * h * i) / 8)]); for (let i = 8; i >= 0; i--) o.push([O + r0 * Math.cos(-h + (2 * h * i) / 8), r0 * Math.sin(-h + (2 * h * i) / 8)]); return plate(o, z, t, { bevel: 0.0001 }); };
  const win = stage.group(new THREE.Vector3(), spin), full = stage.group(new THREE.Vector3(), spin);
  const winLight = stage.lamp(fuse(wedge(0.049, 0.0525, Z + 0.0003, 0.0009), wedge(0.0685, 0.0712, Z + 0.0003, 0.0009)), [1, 0.86, 0.5], win, 0).level;
  const o = [], h = PITCH / 2 - 0.07; for (let i = 0; i <= 8; i++) o.push([O + 0.0452 * Math.cos(-h + (2 * h * i) / 8), 0.0452 * Math.sin(-h + (2 * h * i) / 8), Z + 0.0009]); for (let i = 8; i >= 0; i--) o.push([O + 0.0326 * Math.cos(-h + (2 * h * i) / 8), 0.0326 * Math.sin(-h + (2 * h * i) / 8), Z + 0.0009]);
  const fullLight = stage.lamp(tube([...o, o[0]], 0.00085, { sides: 6 }), [1, 0.72, 0.2], full, 0.6).level;
  return { win, full, winLight, fullLight };
}

/** Le croupier : habit noir, plastron, moustache cirée ; le râteau s'étend sur la roulette. */
function dealer(stage, g) {
  const black = stage.mat('#15131a', { rough: 0.5 }), white = stage.mat('#f7f1e2', { rough: 0.4, glow: vec3(0.4, 0.36, 0.28) }), skin = stage.mat('#e2b48c', { rough: 0.45, glow: vec3(0.32, 0.19, 0.11) }), hair = stage.mat('#241610', { rough: 0.3 }), red = stage.mat('#a3121a', { rough: 0.35 });
  stage.add(fuse(turned([[0.0092, 0], [0.0088, 0.006], [0.0078, 0.012], [0.0094, 0.0205], [0.0096, 0.0242], [0.006, 0.0272], [0, 0.028]], [O, 0, 0], 30)), black, g);
  stage.add(fuse(standing([[O - 0.0044, 0.0262], [O, 0.0118], [O + 0.0044, 0.0262]], -0.0101, 0.0022, { bevel: 0.0005 })), white, g);
  stage.add(fuse(ball3(O - 0.0018, -0.0098, 0.0255, 0.0014, { sx: 1.4, n: 10 }), ball3(O + 0.0018, -0.0098, 0.0255, 0.0014, { sx: 1.4, n: 10 })), red, g);
  const head = stage.group(new THREE.Vector3(0, 0.028, 0), g);
  stage.add(fuse(ball3(O, 0, 0.0062, 0.0056, { sz: 1.18, n: 24 }), ball3(O, -0.0056, 0.0056, 0.0012, { n: 10 }), turned([[0.0026, -0.002], [0.0026, 0.002]], [O, 0, 0], 16)), skin, head);
  stage.add(fuse(ball3(O, 0.0014, 0.0092, 0.0056, { sz: 0.75, n: 20 }), ...[-1, 1].flatMap((s) => [tube([[O, -0.0058, 0.0038], [O + s * 0.0022, -0.0058, 0.0034], [O + s * 0.0042, -0.0048, 0.0048]], (u) => 0.0009 * (1.2 - 0.8 * u), { step: 0.0006, sides: 7 }), ball3(O + s * 0.0021, -0.0052, 0.0071, 0.0007, { n: 8 }), ball3(O + s * 0.0054, 0.0004, 0.0062, 0.0011, { sz: 1.6, n: 9 })])), hair, head);
  const arm = stage.group(new THREE.Vector3(-0.0085, 0.0232, 0), g);
  stage.add(fuse(tube([[O, 0, 0], [O - 0.006, -0.002, -0.0055], [O - 0.013, 0.002, -0.0025]], (u) => 0.0032 - 0.0011 * u, { step: 0.0012, sides: 12 })), black, arm);
  stage.add(fuse(ball3(O - 0.0145, 0.0028, -0.002, 0.0021, { n: 14 })), white, arm);
  // Le râteau : manche de citronnier, palette d'acajou.
  stage.add(fuse(tube([[O - 0.006, -0.0045, -0.0062], [O - 0.052, 0.021, 0.0085]], 0.0012, { sides: 9 })), stage.mat('#d9a55c', { rough: 0.3 }), arm);
  const blade = box(O - 0.0085, -0.0012, -0.0045, O + 0.0085, 0.0012, 0.0045).rotateY(0.53).translate(-0.0535, 0.0078, -0.0218);
  stage.add(blade, stage.mat('#6a2412', { rough: 0.25 }), arm);
  const other = stage.add(fuse(tube([[O + 0.0085, 0, 0.0232], [O + 0.0132, -0.003, 0.0165], [O + 0.0098, -0.0085, 0.0125]], (u) => 0.0032 - 0.0011 * u, { step: 0.0012, sides: 12 })), black, g);
  void other;
  return { head, arm };
}

/** Rouleaux : six figures peintes sur ivoire. */
function strip(c, W, H) {
  const cell = W / 6; // une figure tous les sixièmes, dans la largeur : la bande est enroulée
  c.fillStyle = '#f6ecd2'; c.fillRect(0, 0, W, H);
  const draws = [
    () => { c.fillStyle = '#b3121c'; c.font = `bold ${cell * 0.95}px ${serif}`; c.fillText('7', 0, cell * 0.05); c.lineWidth = 4; c.strokeStyle = '#3a0a0c'; c.strokeText('7', 0, cell * 0.05); },
    () => { c.fillStyle = '#e0a53a'; c.beginPath(); c.moveTo(-34, 26); c.quadraticCurveTo(-24, 14, -22, -8); c.quadraticCurveTo(-18, -36, 0, -38); c.quadraticCurveTo(18, -36, 22, -8); c.quadraticCurveTo(24, 14, 34, 26); c.closePath(); c.fill(); c.strokeStyle = '#5a3410'; c.lineWidth = 4; c.stroke(); c.beginPath(); c.arc(0, 32, 8, 0, 7); c.fillStyle = '#5a3410'; c.fill(); },
    () => { c.strokeStyle = '#2f6a34'; c.lineWidth = 5; c.beginPath(); c.moveTo(-17, 16); c.quadraticCurveTo(-10, -20, 12, -36); c.quadraticCurveTo(14, -8, 19, 14); c.stroke(); for (const [x, y] of [[-18, 20], [19, 18]]) { c.fillStyle = '#c0141f'; c.beginPath(); c.arc(x, y, 17, 0, 7); c.fill(); c.strokeStyle = '#4a0a10'; c.lineWidth = 3; c.stroke(); c.fillStyle = 'rgba(255,230,220,.8)'; c.beginPath(); c.arc(x - 5, y - 6, 4, 0, 7); c.fill(); } },
    () => { c.save(); c.rotate(-0.5); c.fillStyle = '#eec52e'; c.beginPath(); c.ellipse(0, 0, 36, 24, 0, 0, 7); c.fill(); c.strokeStyle = '#6a5210'; c.lineWidth = 4; c.stroke(); c.beginPath(); c.moveTo(34, -5); c.lineTo(45, 0); c.lineTo(34, 5); c.fill(); c.restore(); },
    () => { c.strokeStyle = '#1c2c58'; c.lineWidth = 17; c.beginPath(); c.arc(0, -4, 25, 2.5, 6.92); c.stroke(); c.fillStyle = '#f6ecd2'; for (let i = 0; i < 6; i++) { const a = 2.75 + i * 0.78; c.beginPath(); c.arc(25 * Math.cos(a), -4 + 25 * Math.sin(a), 3, 0, 7); c.fill(); } },
    () => { c.fillStyle = '#167046'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 16 : 40; c.lineTo(r * Math.cos(a), r * Math.sin(a)); } c.closePath(); c.fill(); c.strokeStyle = '#0a2c1a'; c.lineWidth = 4; c.stroke(); },
  ];
  c.textAlign = 'center'; c.textBaseline = 'middle';
  draws.forEach((f, i) => { c.save(); c.translate((i + 0.5) * cell, H / 2); c.rotate(-Math.PI / 2); const k = Math.min(cell / 100, H / 100); c.scale(k, k); f(); c.restore(); c.fillStyle = 'rgba(120,80,40,.4)'; c.fillRect(i * cell - 1.5, 0, 3, H); });
}

const LIGHTS = [['orbite-g', 0.034, 0.672], ['corniche', 0.105, 0.634], ['sabot', SHOE.x, 0.696], ['escalier', RAMPS.escalier[0][0], 0.63], ['coffre', 0.402, 0.782, 0, 0.02]];
const SMALL = [['couleur', 0.1605, 0.668, 0, 0.012], ['pair', PAIR.x + 0.014, 0.505, 0, 0.012], ['impair', ODD.x - 0.014, 0.505, 0, 0.012], ['jetons', PILE.x - 0.012, PILE.y, 0, 0.02], ['porte', 0.402, 0.782, 0, 0.018], ['machine', SLOT.x, SLOT.y - 0.012, 0, 0.014], ['tourniquet', 0.034, 0.72]];

export function live(stage) {
  const t = stage.table, { brass, dark } = stage, w = LANE.right - LEFT - 0.004;
  const back = stage.panel(w, 0.246, evening, { px: 1500, level: 0.5 });
  back.mesh.position.copy(V(LEFT + 0.002 + w / 2, 1.4325, 0.161));

  // Roulette, penchée comme son tambour.
  const seat = stage.group(V(WHEEL.x, WHEEL.y, 0)); seat.rotation.x = Math.atan(WHEEL.tilt);
  const spin = stage.group(new THREE.Vector3(), seat), rotor = cylinder(stage, spin);
  const post = stage.group(V(0.246, 0.826, CLOTH.z + 0.0015)), man = dealer(stage, post);
  post.scale.setScalar(1.12); post.rotation.y = 0.35;

  // Cartes : une planche de cinquante-deux, une face et un dos par carte.
  const CW = 0.0212, CH = 0.0305, atlas = image(13 * 200, 4 * 288, (c) => { c.fillStyle = '#f7f0df'; c.fillRect(0, 0, 2600, 1152); for (let s = 0; s < 4; s++) for (let v = 0; v < 13; v++) drawCard(c, v * 200, s * 288, 200, 288, v + 1, s); }), verso = image(256, 368, (c, W, H) => { c.fillStyle = '#f7f0df'; c.fillRect(0, 0, W, H); drawBack(c, 0, 0, W, H); });
  const front = stage.mat('#fff', { rough: 0.32, map: atlas, glow: texture(atlas, uv()).rgb.mul(0.62) }), rear = stage.mat('#fff', { rough: 0.32, map: verso, glow: texture(verso, uv()).rgb.mul(0.55) });
  const cards = Array.from({ length: 10 }, (_, i) => {
    const g = stage.group(new THREE.Vector3()), f = new THREE.PlaneGeometry(CW, CH).rotateX(-Math.PI / 2), r = new THREE.PlaneGeometry(CW, CH).rotateX(Math.PI / 2);
    stage.add(f, front, g).position.y = 0.00025; stage.add(r, rear, g).position.y = -0.00025;
    return { g, f, key: '', bank: i > 4, i: i % 5, k: 0 };
  });
  const paint = (q, c) => { const uv = q.f.attributes.uv, u0 = (c.v - 1) / 13, v0 = 1 - (c.s + 1) / 4; [[0, 1], [1, 1], [0, 0], [1, 0]].forEach(([a, b], n) => uv.setXY(n, u0 + a / 13, v0 + b / 4)); uv.needsUpdate = true; };
  const IDLE = [[{ v: 1, s: 0, at: -9 }, { v: 11, s: 1, at: -9 }], [{ v: 12, s: 0, at: -9 }, { v: 7, s: 3, at: -9 }]];

  // Porte du coffre : une dalle d'acier, le volant au milieu ; elle s'escamote dans le plateau.
  const [a, b] = [SAFE.a, SAFE.b], len = Math.hypot(b[0] - a[0], b[1] - a[1]), door = stage.group(V((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)), turn = Math.atan2(b[1] - a[1], b[0] - a[0]);
  door.rotation.y = turn;
  const steel = stage.mat([0.55, 0.57, 0.58], { metal: true, rough: 0.28 }), green = stage.mat('#173a30', { rough: 0.22 });
  stage.add(box(O - len / 2 + 0.001, -0.0028, 0.0004, O + len / 2 - 0.001, 0.0028, 0.0442), green, door);
  stage.add(fuse(tube([[O - len / 2 + 0.0055, -0.0032, 0.0045], [O + len / 2 - 0.0055, -0.0032, 0.0045], [O + len / 2 - 0.0055, -0.0032, 0.04], [O - len / 2 + 0.0055, -0.0032, 0.04], [O - len / 2 + 0.0055, -0.0032, 0.0045]], 0.0012, { sides: 7 }), hoop(O, -0.0032, 0.0222, 0.0172, 0.0013, 'y', { n: 48 })), brass, door);
  stage.add(fuse(cyl(O, -0.0036, 0.0222, 0.0158, 0.0158, 0.0026, { axis: 'y', n: 48 }), ...[-1, 1].flatMap((e) => [0.012, 0.0222, 0.0324].map((z) => cyl(O + e * 0.0325, -0.0032, z, 0.0032, 0.0032, 0.003, { axis: 'y', n: 18 })))), steel, door);
  const hand = stage.group(new THREE.Vector3(0, 0.0222, 0.0062), door);
  stage.add(fuse(hoop(O, 0, 0, 0.0095, 0.0014, 'y', { n: 40 }), cyl(O, 0, 0, 0.0032, 0.0032, 0.0052, { axis: 'y', n: 22 }), ...[0, 1, 2, 3, 4].flatMap((i) => { const q = (i / 5) * TAU; return [tube([[O, 0, 0], [O + 0.0125 * Math.cos(q), 0, 0.0125 * Math.sin(q)]], 0.0012, { sides: 8 }), ball3(O + 0.0132 * Math.cos(q), 0, 0.0132 * Math.sin(q), 0.0021, { n: 12 })]; })), brass, hand);
  const treasure = stage.lamp(new THREE.CircleGeometry(0.03, 36).rotateX(-Math.PI / 2).translate(0, 0, 0), [1, 0.62, 0.18], stage.group(V(SAFE.x + 0.004, SAFE.y - 0.004, -0.06)), 0).level;

  // Rouleaux et bras.
  const R = 0.0138, y0 = SLOT.y + 0.0016, tape = image(1536, 256, strip), reels = [-0.0207, 0, 0.0207].map((u) => { const g = stage.group(V(SLOT.x + u, y0 + R + 0.0012, 0.0522)), m = new THREE.CylinderGeometry(R, R, 0.0172, 60, 1, true).rotateZ(Math.PI / 2); stage.add(m, stage.mat('#fff', { rough: 0.3, map: tape }), g); return { g, turn: 0 }; });
  const pay = stage.lamp(fuse(...[-0.0207, 0, 0.0207].map((u) => box(SLOT.x + u - 0.0085, y0 - 0.0004, 0.0392, SLOT.x + u + 0.0085, y0 + 0.0008, 0.0402)), ...[-0.0207, 0, 0.0207].map((u) => box(SLOT.x + u - 0.0085, y0 - 0.0004, 0.0646, SLOT.x + u + 0.0085, y0 + 0.0008, 0.0656))), [1, 0.76, 0.36], undefined, 0.6).level;
  const arm = stage.group(V(SLOT.x + SLOT.half + 0.0048, y0 + 0.014, 0.051));
  stage.add(fuse(tube([[O, 0, 0], [O + 0.001, 0, 0.0165], [O + 0.0006, 0, 0.0285]], (u) => 0.0021 - 0.0006 * u, { step: 0.002, sides: 10 }), cyl(O - 0.0004, 0, 0, 0.0038, 0.0038, 0.0042, { axis: 'x', n: 20 })), brass, arm);
  stage.add(ball3(O + 0.0006, 0, 0.0318, 0.0044, { n: 22 }), stage.mat('#b3121c', { rough: 0.08 }), arm);

  // Colonne de jetons.
  const HC = 0.0034, tones = ['#a3121a', '#1c2c58', '#0f4a33', '#6b2f7a'].map((c) => stage.mat(c, { rough: 0.3 })), ivory = stage.mat('#f6ecd2', { rough: 0.3 });
  const prof = [[0.0148, 0.0002], [0.0162, 0.0006], [0.0162, HC - 0.0006], [0.0148, HC - 0.0002]], disc = (k) => fuse(...Array.from({ length: 16 }, (_, i) => i).filter((i) => (i % 4 === 0) === k).map((i) => sector(prof, [O, 0, 0], i, 16, 3)));
  const edge = disc(false), mark = disc(true), lid = turned([[0.0149, HC - 0.0002], [0.0112, HC - 0.0002], [0.0108, HC], [0.0092, HC], [0.0088, HC - 0.0003], [0, HC - 0.0003]], [O, 0, 0], 40), hub = turned([[0.0112, HC - 0.0001], [0.0108, HC + 0.0001], [0.0095, HC + 0.0001], [0.0091, HC - 0.0001]], [O, 0, 0], 40);
  const chips = Array.from({ length: 16 }, (_, i) => { const g = stage.group(V(PILE.x, PILE.y, i * HC)), m = tones[i < 6 ? i % 2 : i % 4]; stage.add(edge, m, g); stage.add(mark, ivory, g); stage.add(lid, m, g); stage.add(hub, brass, g); return { g, dx: 0.0008 * Math.sin(i * 5.1), dy: 0.0008 * Math.cos(i * 3.7), a: i * 0.73, v: 0.09 + 0.07 * Math.abs(Math.sin(i * 7.3)), d: Math.sin(i * 4.9) * 1.1, up: 0.32 + 0.24 * Math.abs(Math.cos(i * 2.9)) }; });

  // La torpédo.
  const car = stage.group(V(0.1, 1.2685, 0.0385)), paintwork = stage.mat('#a3121a', { rough: 0.1 }), chrome = stage.steel ?? brass;
  car.scale.setScalar(1.25);
  stage.add(fuse(box(O - 0.0205, -0.0056, 0.0042, O + 0.0085, 0.0056, 0.0102), box(O + 0.0085, -0.0046, 0.0045, O + 0.0205, 0.0046, 0.0098), box(O - 0.0205, -0.0056, 0.0102, O - 0.0185, 0.0056, 0.0138), box(O - 0.0072, -0.0056, 0.0102, O - 0.0056, 0.0056, 0.0134), ...[-1, 1].map((s) => tube([[O - 0.0205, s * 0.0072, 0.0072], [O - 0.0142, s * 0.0072, 0.0098], [O - 0.0075, s * 0.0072, 0.0042], [O + 0.0045, s * 0.0072, 0.0042], [O + 0.0122, s * 0.0072, 0.0096], [O + 0.0188, s * 0.0072, 0.0082]], 0.0013, { step: 0.0012, sides: 7 }))), paintwork, car);
  stage.add(fuse(box(O - 0.0182, -0.0046, 0.0098, O - 0.0112, 0.0046, 0.0112), box(O - 0.005, -0.0046, 0.0098, O + 0.0012, 0.0046, 0.0112), box(O - 0.0062, -0.0046, 0.0104, O - 0.0044, 0.0046, 0.0142)), stage.mat('#5a2f18', { rough: 0.45 }), car);
  stage.add(fuse(box(O + 0.0204, -0.0042, 0.0042, O + 0.0216, 0.0042, 0.0108), ...[-1, 1].map((s) => ball3(O + 0.0212, s * 0.0052, 0.0088, 0.0019, { n: 14 })), tube([[O + 0.0088, -0.0052, 0.0102], [O + 0.0074, -0.0052, 0.0152], [O + 0.0074, 0.0052, 0.0152], [O + 0.0088, 0.0052, 0.0102]], 0.0006, { sides: 6 }), hoop(O + 0.0042, -0.0022, 0.0135, 0.0019, 0.0004, 'x', { n: 16 })), chrome, car);
  const wheels = [[-0.0138, -1], [-0.0138, 1], [0.0138, -1], [0.0138, 1]].map(([x, s]) => { const g = stage.group(new THREE.Vector3(x, 0.0046, s * 0.0068), car); stage.add(hoop(O, 0, 0, 0.0039, 0.0009, 'y', { n: 26 }), dark, g); stage.add(fuse(...Array.from({ length: 5 }, (_, i) => tube([[O - 0.0036 * Math.cos(i * 0.6283), 0, -0.0036 * Math.sin(i * 0.6283)], [O + 0.0036 * Math.cos(i * 0.6283), 0, 0.0036 * Math.sin(i * 0.6283)]], 0.0004, { sides: 5 }))), brass, g); return g; });
  stage.add(fuse(ball3(O - 0.0025, -0.002, 0.0168, 0.0021, { n: 14 }), ball3(O - 0.015, 0.0012, 0.0162, 0.0021, { n: 14 })), stage.mat('#e2b48c', { rough: 0.5 }), car);
  stage.add(fuse(turned([[0.0021, 0.0108], [0.0026, 0.0142], [0, 0.0158]], [O - 0.0025, -0.002, 0], 14), ball3(O - 0.0025, -0.002, 0.0178, 0.0021, { sz: 0.6, n: 12 })), stage.mat('#6b5a3a', { rough: 0.6 }), car);
  stage.add(fuse(turned([[0.0021, 0.0108], [0.0027, 0.0138], [0, 0.0154]], [O - 0.015, 0.0012, 0], 14), turned([[0.0044, 0.0172], [0.0024, 0.0178], [0.0021, 0.019], [0, 0.0194]], [O - 0.015, 0.0012, 0], 20)), stage.mat('#f3e2c0', { rough: 0.5 }), car);
  const scarf = stage.add(tube([[O - 0.0165, 0.0012, 0.0158], [O - 0.022, 0.002, 0.0168], [O - 0.0275, 0.0008, 0.0158], [O - 0.032, 0.0022, 0.017]], 0.0009, { step: 0.001, sides: 7 }), stage.mat('#2f8c93', { rough: 0.5 }), car);
  const lights = uniform(1), ray = stage.add(new THREE.ConeGeometry(0.0085, 0.05, 28, 1, true).rotateZ(Math.PI / 2).translate(0.047, 0.0075, 0), beamMaterial(lights, [1.6, 1.3, 0.8]), car); ray.renderOrder = 7;

  const print = printed(stage, ROSE, 6, rosette, ['#2a0608', '#ffc050']), open = hatchway(stage, ROSE, { need: 6, hub: 0.0125, mats: print.mats, rim: brass }), light = markers(stage, [...LIGHTS, ...SMALL]);
  const choose = signs(stage, [[0.1085, 0.6035], [SHOE.x - 0.005, 0.645], [RAMPS.escalier[0][0] + 0.003, 0.6045]]);
  let drive = 0.1, speed = 0.05;

  return (game, dt) => {
    open(game, dt); light(game, dt); choose(game, dt);
    print.heat.value = 0.4 + 0.25 * game.panels + 0.12 * Math.sin(stage.time * 2.4);
    const now = stage.time, off = game.tilted ? 0 : 1, wild = game.multi || game.mode?.final, W = t.wheel;
    // Roulette.
    spin.rotation.y = W.angle;
    const n = game.result ? ORDER.indexOf(game.result.n) : -1, fresh = game.now - (game.resultAt ?? -9);
    rotor.win.rotation.y = n * PITCH;
    rotor.winLight.value = off * (n >= 0 && fresh < 3.2 ? 1.6 + 1.4 * Math.sin(fresh * 16) : 0);
    rotor.full.rotation.y = ORDER.indexOf(game.full_ ?? 7) * PITCH;
    rotor.fullLight.value = off * (0.9 + 0.35 * Math.sin(now * 4));
    // Croupier : il suit la bille des yeux ; le râteau pousse à gauche ou à droite.
    const b = W.balls[0], look = b ? Math.atan2(b.x - post.position.x - O, 0.03) * -0.5 - 0.35 : -0.3 + 0.35 * Math.sin(now * 0.5);
    man.head.rotation.y = stage.ease('look', look, 7);
    man.head.rotation.x = W.torn ? 0.18 : 0.05;
    const push = W.rake > 0 ? Math.sin(Math.PI * W.rake) : 0;
    man.arm.rotation.y = stage.ease('rake', W.balls.length ? 0.1 : -0.35, 5) + 0.42 * push * (W.side > 0 ? 1 : -1);
    man.arm.rotation.z = -0.05 * push;
    // Cartes.
    const sx = 0.1885 - O, sz = -0.8215, hands = game.hand?.length || game.deal_ ? [game.hand, game.bank_] : IDLE;
    for (const q of cards) {
      const c = hands[q.bank ? 1 : 0][q.i], key = c ? `${c.v}/${c.s}/${c.at}` : '';
      if (key !== q.key) { if (c) paint(q, c); q.key = key; }
      q.g.visible = !!c;
      if (!c) continue;
      const k = c.at < 0 ? 1 : smooth((game.now - c.at) / 0.34), x = 0.1475 + q.i * 0.0088 - O, y = -(q.bank ? 0.7885 : 0.7285), lift = 0.0398 + q.i * 0.0006;
      q.g.position.set(sx + (x - sx) * k, lift + 0.021 * Math.sin(Math.PI * k), sz + (y - sz) * k);
      q.g.rotation.set(0, 0.03 * Math.sin(q.i * 3 + (q.bank ? 1 : 0)), Math.PI * (1 - smooth(k * 1.6 - 0.5)));
    }
    // Coffre.
    door.position.y = -(1 - t.vault.rise) * 0.0462;
    hand.rotation.z = stage.ease('dial', (game.cracks ?? 0) * -1.9, 8);
    treasure.value = off * stage.ease('gold', t.vault.closed ? 0.1 : 1.6 + 0.5 * Math.sin(now * 9), 5);
    // Rouleaux : chacun rejoint sa figure, un tour de plus à chaque élan.
    reels.forEach((q, i) => { const want = (game.reels?.[i] ?? i) / 6, late = game.now < (game.reelAt?.[i] ?? -9); if (late) q.turn += dt * 2.6; else { const d = ((want - q.turn) % 1 + 1) % 1; q.turn += Math.min(d, dt * (0.35 + 3.4 * d)); } q.g.rotation.x = q.turn * TAU + ZERO; });
    pay.value = off * (game.now < (game.threeAt ?? -9) + 2.4 ? 1.5 + 1.5 * Math.sin(now * 22) : wild ? 0.8 + 0.5 * Math.sin(now * 8) : 0.45);
    const pull = game.now - (game.armAt ?? -9); arm.rotation.x = pull < 0.9 ? 1.25 * Math.sin(Math.PI * Math.min(1, pull / 0.9)) ** 0.8 : 0;
    // Jetons.
    const P = t.pile, fell = P.fell;
    chips.forEach((q, i) => {
      if (fell && i >= 1 && i < fell.n) {
        const s = fell.t, out = Math.atan2(fell.vy, fell.vx) + q.d, r = q.v * s * (1 - 0.3 * s), z = Math.max(-0.02 * Math.max(0, s - 0.75) * 9, i * HC + q.up * s - 2.6 * s * s, 0);
        q.g.visible = s < 1.05;
        const px = Math.min(0.545, PILE.x + r * Math.cos(out)), py = PILE.y + r * Math.sin(out);
        q.g.position.copy(V(px, py, s > 0.8 ? -0.012 * (s - 0.8) / 0.25 : z));
        q.g.rotation.set(z > 0.001 ? s * 11 + i : 0, q.a + s * 5, z > 0.001 ? s * 7 : 0);
        return;
      }
      const on = i < P.n - 0.02;
      q.g.visible = on;
      q.g.position.copy(V(PILE.x + q.dx, PILE.y + q.dy, i * HC - (i > P.n - 1 && on ? 0 : 0)));
      q.g.scale.y = Math.min(1, Math.max(0.05, P.n - i));
      q.g.rotation.set(0, q.a, 0);
    });
    // La torpédo longe la terrasse, plus vite quand on court la corniche.
    const rush = game.mode?.scene === 'auto' || game.task?.shots?.includes('corniche') || wild ? 0.3 : 0.075;
    speed += (rush - speed) * Math.min(1, dt * 1.5);
    drive = (drive + dt * speed) % 0.86;
    car.position.x = -0.13 - O + drive; car.position.y = 0.0385 + 0.0003 * Math.abs(Math.sin(now * 17));
    car.visible = car.position.x + O > LEFT + 0.03 && car.position.x + O < LANE.right - 0.034;
    wheels.forEach((g) => (g.rotation.z -= (dt * speed) / 0.0049));
    scarf.rotation.x = 0.4 * Math.sin(now * 13);
    lights.value = off * 0.7;
  };
}
/** Décalage qui met la première figure en face du joueur. */
const ZERO = 0;
