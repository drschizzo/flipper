// Pièces mobiles de la mégapole : cabine et étages de la tour, aiguille de la voie express, blocs de données, taxis,
// hologramme, drone et ses colis, écrans, enseignes, vapeur.
import * as THREE from 'three/webgpu';
import { uniform } from 'three/tsl';
import { AXIS, LANE, LEFT, X } from '../../kit/cabinet.js';
import { beamMaterial, glassMaterial, poolMaterial } from '../../view/materials.js';
import { V, ball3, box, cyl, fuse, hoop, slab, tube, turned } from '../../view/geo.js';
import { signs } from '../../view/bonus.js';
import { hatchway, markers, printed } from '../../view/window.js';
import { FONT, grand } from './art.js';
import { sign } from './look.js';
import { BUMPERS, ETAL, GRILLE, HOLO, MUR, RAMPS, TOUR } from './plan.js';
import { FORMS } from './rules.js';

const O = AXIS, TAU = Math.PI * 2;
const PINK = [1, 0.07, 0.42], CYAN = [0.04, 0.68, 1], AMB = [1, 0.42, 0.05], GRN = [0.06, 1, 0.4], WHITE = [0.85, 0.92, 1];
const canvas = (W, H, draw) => { const c = document.createElement('canvas'); c.width = W; c.height = H; draw(c.getContext('2d'), W, H); return Object.assign(new THREE.CanvasTexture(c), { colorSpace: THREE.SRGBColorSpace, anisotropy: 8 }); };
/** Signe au néon : halo, tube, âme blanche. */
const scribe = (c, seed, x, y, s, color, w = 0.09) => { c.lineCap = c.lineJoin = 'round'; for (const [k, l, b] of [[color, w, s * 0.28], ['rgba(255,255,255,.9)', w * 0.32, 0]]) { c.strokeStyle = k; c.lineWidth = s * l; c.shadowColor = color; c.shadowBlur = b; for (const p of sign(seed)) { c.beginPath(); p.forEach(([a, q], i) => c[i ? 'lineTo' : 'moveTo'](x + (a - 0.5) * s, y + (0.5 - q) * s)); c.stroke(); } } c.shadowBlur = 0; };

export function face(stage, g, s) {
  const w = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]);
  if (s.name === 'hologramme') {
    stage.add(slab(w + 0.002, 0.03, 0.004).translate(0, 0.0015, -0.0005), stage.mat('#20223a', { rough: 0.3 }), g);
    const p = stage.panel(w - 0.002, 0.025, (c, W, H) => { c.fillStyle = '#0c0920'; c.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 6) { c.fillStyle = 'rgba(120,220,255,.12)'; c.fillRect(0, y, W, 2); } c.strokeStyle = '#8feaff'; c.lineWidth = 7; for (const r of [0.13, 0.25, 0.37]) { c.beginPath(); c.arc(W / 2, H / 2, H * r, 0, 7); c.stroke(); } c.fillStyle = '#fff'; c.beginPath(); c.arc(W / 2, H / 2, H * 0.055, 0, 7); c.fill(); }, { px: 220, parent: g, level: 0.8 });
    p.mesh.position.set(0, 0.0012, 0.0019);
    stage.eye = p.level;
    return true;
  }
  if (s.name !== 'borne') return false;
  stage.add(slab(w, 0.028, 0.003), stage.steel, g);
  stage.add(slab(w - 0.003, 0.025, 0.0035).translate(0, 0, 0.0008), stage.mat('#12142a', { rough: 0.2 }), g);
  const p = stage.panel(w - 0.008, 0.0125, (c, W, H) => { c.fillStyle = '#03140d'; c.fillRect(0, 0, W, H); c.fillStyle = '#2dff9a'; c.font = `bold ${H * 0.5}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ACCÈS', W / 2, H * 0.36, W * 0.8); for (let i = 0; i < 16; i++) c.fillRect(W * 0.08 + i * W * 0.053, H * 0.68, W * 0.034, H * 0.05 + ((i * 37) % 11) * H * 0.018); }, { px: 400, parent: g, level: 0.8 });
  p.mesh.position.set(0, 0.0048, 0.0031);
  for (let i = 0; i < 5; i++) stage.add(slab(0.0034, 0.0034, 0.0014).translate(-0.0105 + i * 0.0052, -0.0068, 0.003), i === 4 ? stage.mat('#ff3a9c', { rough: 0.3 }) : stage.mat('#c8cfdf', { rough: 0.4 }), g);
  stage.jack = stage.lamp(new THREE.TorusGeometry(0.0022, 0.0006, 8, 22).translate(0.0105, -0.0068, 0.0042), GRN, g, 0.4).level;
  return true;
}
/** Enseignes de trottoir : caisson noir, un signe au néon, un liseré. */
export function dropFace(stage, g, s, w) {
  const color = ['#ff2f9e', '#ffae2a', '#22d6ff'][s.index], rgb = [PINK, AMB, CYAN][s.index];
  stage.add(slab(w - 0.001, 0.0275, 0.006).translate(0, 0.0138, -0.0022), stage.mat('#10101d', { rough: 0.2 }), g);
  const p = stage.panel(w - 0.0045, 0.024, (c, W, H) => { c.fillStyle = '#0a0816'; c.fillRect(0, 0, W, H); scribe(c, [70, 82, 93][s.index], W * 0.3, H * 0.5, H * 0.66, color); c.fillStyle = color; c.font = `bold ${H * 0.23}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(['NUIT', 'THÉ', 'BAINS'][s.index], W * 0.72, H * 0.34, W * 0.42); for (let i = 0; i < 3; i++) { c.globalAlpha = 0.8 - i * 0.22; c.fillRect(W * 0.53, H * (0.54 + i * 0.12), W * (0.38 - i * 0.08), H * 0.045); } c.globalAlpha = 1; }, { px: 420, parent: g, level: 0.9 });
  p.mesh.position.set(0, 0.0138, 0.0011);
  stage.lamp(new THREE.TorusGeometry(1, 0.05, 6, 4).rotateZ(Math.PI / 4).scale(0.0112 * ((w - 0.002) / 0.0225), 0.0112 * 1.12, 0.012).translate(0, 0.0138, 0.0011), rgb, g, 0.6);
  return true;
}

/** Ciel de ville : brume rose en bas, tours, écrans géants, pluie. */
function heaven(c, W, H) {
  const s = c.createLinearGradient(0, 0, 0, H);
  for (const [t, k] of [[0, '#070614'], [0.35, '#15103a'], [0.7, '#4a1b66'], [1, '#c2347e']]) s.addColorStop(t, k);
  c.fillStyle = s; c.fillRect(0, 0, W, H);
  let q = 29; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  const glow = (x, y, d, k) => { const g = c.createRadialGradient(x, y, 0, x, y, d); g.addColorStop(0, k); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); };
  glow(W * 0.2, H * 0.75, H * 0.8, 'rgba(30,170,255,.5)'); glow(W * 0.78, H * 0.7, H * 0.85, 'rgba(255,60,150,.5)'); glow(W * 0.5, H, H * 0.7, 'rgba(255,170,80,.4)');
  for (const [n, base, [a, b, d], k] of [[34, 0.78, [74, 44, 118], 0.8], [26, 0.58, [36, 25, 74], 0.72], [18, 0.4, [14, 12, 34], 0.66]]) for (let i = 0; i < n; i++) {
    const w = (W / n) * (0.6 + 0.8 * r()), h = H * base * (0.45 + 0.75 * r()), x = (i * W) / n;
    c.fillStyle = `rgb(${a},${b},${d})`; c.fillRect(x, H - h, w, h); if (r() > 0.5) c.fillRect(x + w * 0.45, H - h - H * 0.09, 3, H * 0.1);
    const tint = ['#6fe6ff', '#ff8fd0', '#ffd08a', '#e6eeff'][Math.floor(r() * 4)]; c.fillStyle = tint; c.globalAlpha = 0.75; for (let u = 5; u < w - 6; u += 9) for (let v = 8; v < h - 6; v += 11) if (r() > k) c.fillRect(x + u, H - h + v, 5, 4); c.globalAlpha = 1;
  }
  // Écrans géants et enseignes debout.
  for (const [x, y, s, k, n, seed] of [[0.09, 0.2, 0.15, '#ff3aa6', 3, 101], [0.335, 0.12, 0.13, '#22d6ff', 3, 113], [0.605, 0.18, 0.14, '#ffae2a', 3, 127], [0.9, 0.12, 0.16, '#ff3aa6', 3, 139]]) for (let i = 0; i < n; i++) scribe(c, seed + i, W * x, H * (y + 0.06 + i * s * 1.2), H * s, k);
  c.strokeStyle = 'rgba(200,225,255,.16)'; c.lineWidth = 1.2; for (let i = 0; i < 520; i++) { const x = r() * W, y = r() * H, l = 10 + 24 * r(); c.beginPath(); c.moveTo(x, y); c.lineTo(x - l * 0.2, y + l); c.stroke(); }
}
/** Les quatre visages de l'hologramme, en lignes de lumière. */
const FACES = {
  carpe: (c, S) => { c.beginPath(); c.moveTo(S * 0.16, S * 0.45); c.bezierCurveTo(S * 0.3, S * 0.16, S * 0.6, S * 0.2, S * 0.74, S * 0.45); c.bezierCurveTo(S * 0.8, S * 0.5, S * 0.88, S * 0.32, S * 0.94, S * 0.24); c.bezierCurveTo(S * 0.9, S * 0.45, S * 0.92, S * 0.6, S * 0.95, S * 0.72); c.bezierCurveTo(S * 0.86, S * 0.62, S * 0.8, S * 0.52, S * 0.74, S * 0.53); c.bezierCurveTo(S * 0.6, S * 0.76, S * 0.3, S * 0.74, S * 0.16, S * 0.45); c.fill(); c.stroke(); for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(S * (0.36 + i * 0.09), S * 0.47, S * 0.1, -1.1, 1.1); c.stroke(); } c.beginPath(); c.moveTo(S * 0.42, S * 0.24); c.quadraticCurveTo(S * 0.55, S * 0.06, S * 0.62, S * 0.27); c.stroke(); c.beginPath(); c.arc(S * 0.26, S * 0.42, S * 0.022, 0, 7); c.stroke(); },
  lotus: (c, S) => { for (const [a, l, w] of [[-1.25, 0.36, 0.1], [1.25, 0.36, 0.1], [-0.78, 0.42, 0.12], [0.78, 0.42, 0.12], [-0.36, 0.46, 0.12], [0.36, 0.46, 0.12], [0, 0.5, 0.13]]) { c.save(); c.translate(S * 0.5, S * 0.74); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-S * w * 1.6, -S * l * 0.55, 0, -S * l); c.quadraticCurveTo(S * w * 1.6, -S * l * 0.55, 0, 0); c.fill(); c.stroke(); c.restore(); } for (const r of [0.2, 0.32]) { c.beginPath(); c.ellipse(S * 0.5, S * 0.8, S * r, S * r * 0.22, 0, 0, 7); c.stroke(); } },
  chat: (c, S) => { c.beginPath(); c.moveTo(S * 0.24, S * 0.16); c.lineTo(S * 0.4, S * 0.31); c.quadraticCurveTo(S * 0.5, S * 0.28, S * 0.6, S * 0.31); c.lineTo(S * 0.76, S * 0.16); c.bezierCurveTo(S * 0.86, S * 0.5, S * 0.76, S * 0.76, S * 0.5, S * 0.8); c.bezierCurveTo(S * 0.24, S * 0.76, S * 0.14, S * 0.5, S * 0.24, S * 0.16); c.fill(); c.stroke(); for (const q of [-1, 1]) { c.beginPath(); c.ellipse(S * (0.5 + q * 0.13), S * 0.48, S * 0.055, S * 0.04, 0, 0, 7); c.stroke(); c.beginPath(); c.moveTo(S * (0.5 + q * 0.13), S * 0.44); c.lineTo(S * (0.5 + q * 0.13), S * 0.52); for (const y of [0.6, 0.65]) { c.moveTo(S * (0.5 + q * 0.12), S * y); c.lineTo(S * (0.5 + q * 0.38), S * (y - 0.03)); } c.stroke(); } c.beginPath(); c.moveTo(S * 0.47, S * 0.59); c.lineTo(S * 0.53, S * 0.59); c.lineTo(S * 0.5, S * 0.63); c.closePath(); c.moveTo(S * 0.5, S * 0.63); c.lineTo(S * 0.5, S * 0.68); c.stroke(); },
  foudre: (c, S) => { c.beginPath(); [[0.6, 0.08], [0.28, 0.53], [0.47, 0.53], [0.38, 0.9], [0.74, 0.4], [0.54, 0.4]].forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](S * x, S * y)); c.closePath(); c.fill(); c.stroke(); for (const r of [0.44]) for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12; c.beginPath(); c.moveTo(S * (0.5 + r * 0.92 * Math.cos(a)), S * (0.5 + r * 0.92 * Math.sin(a))); c.lineTo(S * (0.5 + r * 1.06 * Math.cos(a)), S * (0.5 + r * 1.06 * Math.sin(a))); c.stroke(); } },
};
const TINT = { carpe: '#ff8a3a', lotus: '#ff5cc0', chat: '#5fe9ff', foudre: '#fff07a' };

const MARKS = [['orbite-g', 0.034, 0.672], ['hologramme', X(-0.208), 0.655], ['etal', ETAL.x, 0.69], ['passerelle', X(-0.073), 0.634], ['ascenseur', TOUR.x, 0.69], ['noyau', X(0.08), 0.715], ['bloc', X(0.08), 0.715], ['donnees', X(0.08), 0.715], ['express', X(0.157), 0.634], ['orbite-d', 0.5265, 0.672], ['enseigne', 0.5265, 0.508], ['borne', 0.0345, 0.51], ['tourniquet', 0.5265, 0.745], ['toits', TOUR.x, 0.69], ['bouee', X(-0.09), 0.94]];

export function live(stage) {
  const { steel } = stage, t = stage.table;
  stage.scene.traverse((o) => { if (o.material === stage.brass) o.material = steel; });
  stage.brass = steel;
  const paint = (c, rough = 0.18) => stage.mat(c, { rough }), metal = (c, rough = 0.24) => stage.mat(c, { metal: true, rough });
  const inky = paint('#0e0f1a'), silver = metal('#c4cbdb'), gun = metal('#5a6072'), yellow = paint('#ffbf17'), white = paint('#eef2ff');
  const screen = (w, h, px, level, draw) => stage.panel(w, h, draw, { px, level });
  const w = LANE.right - LEFT - 0.004, sky = screen(w, 0.25, 1600, 0.8, heaven);
  sky.mesh.position.copy(V(LEFT + 0.002 + w / 2, 1.4325, 0.161));

  // Tablier : une enseigne lumineuse couchée.
  const plaque = stage.panel(0.2, 0.05, (c, W, H) => {
    c.fillStyle = '#0a0918'; c.fillRect(0, 0, W, H); c.strokeStyle = '#22d6ff'; c.lineWidth = 6; c.shadowColor = '#22d6ff'; c.shadowBlur = 24; c.strokeRect(20, 20, W - 40, H - 40);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.font = `bold 170px ${FONT}`;
    for (const [k, l, b] of [['#ff2f9e', 13, 40], ['#ffe1f1', 4, 0]]) { c.strokeStyle = k; c.shadowColor = '#ff2f9e'; c.shadowBlur = b; c.lineWidth = l; c.strokeText('PLUIE DE NÉONS', W / 2, H * 0.44, W * 0.78); }
    c.shadowBlur = 0; c.fillStyle = '#9fb0e8'; c.font = `54px ${FONT}`; c.fillText('MÉGAPOLE  ·  NIVEAU 0  ·  2099', W / 2, H * 0.78, W * 0.72);
    scribe(c, 5, 105, H / 2, 105, '#22d6ff'); scribe(c, 17, W - 105, H / 2, 105, '#22d6ff');
  }, { px: 1600, level: 0.55 });
  plaque.mesh.rotation.x = -Math.PI / 2; plaque.mesh.visible = !stage.theme.apronInk; // le tablier imprimé porte déjà le titre
  plaque.mesh.position.copy(V(AXIS - 0.002, 0.0035, 0.0396));

  // ── La tour : cabine, témoins d'étage, écran de façade.
  const T = TOUR, lift = stage.group(V(T.x, T.y)), pane = glassMaterial([0.5, 0.85, 1], { alpha: 0.1 });
  stage.add(fuse(cyl(O, 0, -0.0016, 0.0232, 0.0232, 0.0026, { n: 44 }), hoop(O, 0, 0.0008, 0.0228, 0.0012, 'z', { n: 44 }), ...[0.75, 2.39, 1.57].map((a) => tube([[O + 0.0215 * Math.cos(a), 0.0215 * Math.sin(a), 0], [O + 0.0215 * Math.cos(a), 0.0215 * Math.sin(a), 0.034]], 0.0013, { sides: 7 }))), silver, lift);
  stage.add(cyl(O, 0, 0.0358, 0.0232, 0.0212, 0.0036, { n: 44 }), inky, lift);
  const cabin = stage.lamp(fuse(hoop(O, 0, 0.0332, 0.0195, 0.0011, 'z', { n: 44 }), cyl(O, 0, 0.0332, 0.0075, 0.0075, 0.0008, { n: 24 })), CYAN, lift, 0.9).level;
  const rope = stage.add(new THREE.CylinderGeometry(0.0008, 0.0008, 1, 6).translate(0, 0.5, 0), gun), drum = stage.group(V(T.x, 0.785, 0.2015));
  stage.add(fuse(...Array.from({ length: 5 }, (_, i) => box(O - 0.0066, -0.0008 - 0.0032, -0.0006, O + 0.0066, 0.0008 - 0.0032, 0.0006).rotateZ((i * Math.PI) / 5))), gun, drum);
  for (const s of [-1, 1]) { const q = stage.add(new THREE.PlaneGeometry(0.056, 0.105).translate(0, 0.095, 0), pane, stage.group(V(T.x + s * 0.0315, 0.782))); q.rotation.y = Math.PI / 2; q.renderOrder = 6; }
  const rings = [1, 2, 3].map((n) => stage.lamp(tube([[T.x - 0.0335, 0.812, T.floors[n] - 0.0015], [T.x - 0.0335, 0.7502, T.floors[n] - 0.0015], [T.x + 0.0335, 0.7502, T.floors[n] - 0.0015], [T.x + 0.0335, 0.812, T.floors[n] - 0.0015]], 0.0013, { sides: 7 }), [GRN, CYAN, PINK][n - 1], undefined, 0.1).level);
  const board = screen(0.03, 0.0225, 300, 1, () => {});
  board.mesh.position.copy(V(T.x, 0.7495, 0.0285 + 0.021));
  const back = stage.add(slab(0.034, 0.026, 0.003), inky); back.position.copy(V(T.x, 0.7515, 0.0495));
  let shown = -1;
  const crown = stage.lamp(fuse(hoop(T.x - T.wide + 0.02, 0.852, 0.2315, 0.0085, 0.0013, 'z', { n: 32 }), hoop(T.x - T.wide + 0.02, 0.852, 0.2435, 0.0062, 0.0012, 'z', { n: 32 })), PINK, undefined, 1).level;

  // ── Aiguille de la voie express : une flèche de néon qui pivote au-dessus de la fourche.
  const [fx, fy, fz] = RAMPS.rocade[0], needle = stage.group(V(fx + 0.0265, fy + 0.012, fz + 0.034)), arrow = stage.group(new THREE.Vector3(), needle);
  stage.add(cyl(O, 0, -0.018, 0.0016, 0.0016, 0.036, { n: 10 }), gun, needle); stage.add(cyl(O, 0, 0, 0.0142, 0.0142, 0.0035, { n: 36 }), inky, needle);
  const point = (list) => fuse(...list.map((l) => tube(l.map(([a, b]) => [O + a, b, 0.0032]), 0.0012, { sides: 7 })));
  const dart = stage.lamp(point([[[0, -0.0095], [0, 0.0095]], [[-0.0055, 0.0035], [0, 0.0098], [0.0055, 0.0035]]]), CYAN, arrow, 1);
  // La lame qui ferme l'une des deux sorties.
  const blade = stage.group(V(fx - 0.003, fy + 0.006, fz + 0.012)); stage.add(tube([[O, 0, 0], [O, 0.024, 0]], 0.0017, { sides: 8 }), silver, blade);

  // ── Mur de données : trois blocs, trois crans chacun ; écran au-dessus.
  const M = MUR, bw = (M.x1 - M.x0) / M.n - 0.0014;
  const blocs = t.blocs.map((s, i) => {
    const g = stage.group(V(s.x, M.y));
    stage.add(slab(bw, M.h, 0.0085).translate(0, M.h / 2, -0.0045), paint('#0c1a1c', 0.15), g);
    stage.add(fuse(tube([[O - bw / 2 + 0.001, -0.0002, 0.0012], [O + bw / 2 - 0.001, -0.0002, 0.0012], [O + bw / 2 - 0.001, -0.0002, M.h - 0.0012], [O - bw / 2 + 0.001, -0.0002, M.h - 0.0012]], 0.001, { sides: 6, closed: true })), silver, g);
    const p = stage.panel(bw - 0.005, M.h - 0.006, (c, W, H) => { c.fillStyle = '#02110c'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(45,255,154,.3)'; c.lineWidth = 2; for (let y = 0; y < H; y += H / 9) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } scribe(c, 150 + i * 13, W / 2, H * 0.36, W * 0.56, '#2dff9a', 0.1); c.fillStyle = '#9dffd2'; for (let y = 0; y < 3; y++) { let x = W * 0.12; for (let q = 0; x < W * 0.84; q++) { const l = W * (0.04 + 0.05 * ((q * 7 + y * 5 + i * 3) % 4)); c.fillRect(x, H * (0.7 + y * 0.085), l, H * 0.035); x += l + W * 0.03; } } }, { px: 300, parent: g, level: 0.9 });
    p.mesh.position.set(0, M.h / 2, 0.0002);
    const notch = [0, 1, 2].map((k) => stage.lamp(new THREE.BoxGeometry(bw * 0.24, 0.0011, 0.0016).translate((k - 1) * bw * 0.3, M.h + 0.0002, -0.003), GRN, g, 0.1).level);
    return { s, g, level: p.level, notch, hit: 0, was: 0 };
  });
  const code = screen(M.x1 - M.x0 + 0.001, 0.0265, 640, 0.9, () => {});
  code.mesh.position.copy(V((M.x0 + M.x1) / 2, M.y + 0.0004, 0.0618));
  const drops = Array.from({ length: 40 }, (_, i) => [(i * 37) % 40, (i * 53) % 97, 24 + ((i * 29) % 40)]);
  const falling = (time, open) => (c, W, H) => {
    c.fillStyle = open ? '#210414' : '#02100b'; c.fillRect(0, 0, W, H);
    for (const [i, o, v] of drops) for (let j = 0; j < 5; j++) { const y = ((time * v + o * 3 - j * 11) % (H + 50)) - 10; c.fillStyle = j ? `rgba(${open ? '255,70,160' : '45,255,154'},${0.75 - j * 0.15})` : '#eafff5'; c.fillRect((i / 40) * W + 2, y, 4 + ((i * 7 + j * 5 + Math.floor(time * 5)) % 3) * 3, 7); }
    c.fillStyle = open ? 'rgba(33,4,20,.72)' : 'rgba(2,16,11,.72)'; c.fillRect(W * 0.17, H * 0.2, W * 0.66, H * 0.6);
    c.font = `bold ${H * 0.52}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = open ? '#ff7cc4' : '#7dffc4'; c.fillText(open ? 'BRÈCHE' : 'RÉSEAU', W / 2, H * 0.53, W * 0.6);
  };
  let drawnAt = -9;

  // ── Taxis : le nôtre, et trois qui passent au loin.
  const taxi = (parent) => {
    const g = stage.group(new THREE.Vector3(), parent);
    stage.add(turned([[0.0135, -0.004], [0.0172, 0.001], [0.0168, 0.007], [0.0148, 0.0092], [0.0142, 0.0092], [0.0142, 0.0055], [0.0135, 0.0045]], null, 36).scale(1.62, 1, 1), yellow, g);
    stage.add(turned([[0.0148, 0.0002], [0.0178, 0.0022], [0.0178, 0.0036]], null, 36).scale(1.62, 1, 1), inky, g);
    stage.add(fuse(...[-1, 1].flatMap((s) => [-0.0105, 0.0105].map((x) => tube([[O + x, s * 0.0132, 0.0088], [O + x * 0.72, s * 0.0092, 0.0302]], 0.0012, { sides: 7 })))), silver, g);
    stage.add(turned([[0.0125, 0.0296], [0.0118, 0.0325], [0.007, 0.0342], [0, 0.0346]], null, 32).scale(1.05, 1, 0.92), yellow, g);
    const top = stage.lamp(slab(0.0125, 0.0045, 0.0045).translate(0, 0.0368, 0), AMB, g, 1).level;
    const beam = stage.lamp(fuse(...[-1, 1].map((s) => ball3(O + 0.0262, s * 0.0068, 0.0032, 0.0021, { n: 12 }))), WHITE, g, 1.4).level;
    stage.lamp(fuse(...[-1, 1].map((s) => ball3(O - 0.0262, s * 0.0068, 0.0032, 0.0018, { n: 12 }))), [1, 0.05, 0.04], g, 0.9);
    stage.lamp(fuse(...[-0.017, 0.017].map((x) => hoop(O + x, 0, -0.0042, 0.0052, 0.0011, 'z', { n: 24 }))), CYAN, g, 1.1);
    return { g, top, beam };
  };
  const cab = taxi(), far = [[1.262, 0.152, 0.052, 0, 0.62], [1.279, 0.183, -0.041, 0.4, 0.5], [1.325, 0.243, 0.066, 0.7, 0.46]].map(([y, z, v, o, s]) => { const q = taxi(); q.g.scale.setScalar(s); return { ...q, y, z, v, o }; });

  // ── Hologramme.
  const films = FORMS.map((f) => canvas(320, 320, (c, S) => { c.fillStyle = '#000'; c.fillRect(0, 0, S, S); c.strokeStyle = TINT[f]; c.fillStyle = `${TINT[f]}38`; c.lineWidth = 9; c.lineJoin = c.lineCap = 'round'; c.shadowColor = TINT[f]; c.shadowBlur = 14; FACES[f](c, S); c.shadowBlur = 0; c.fillStyle = 'rgba(0,0,0,.42)'; for (let y = 0; y < S; y += 7) c.fillRect(0, y, S, 2.4); }));
  const holo = stage.group(V(HOLO.x + 0.001, 0.69, 0.0435)), ghost = new THREE.MeshBasicNodeMaterial({ map: films[0], transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }), sprite = stage.add(new THREE.PlaneGeometry(0.041, 0.041).translate(0, 0.0215, 0), ghost, holo);
  sprite.renderOrder = 9; ghost.toneMapped = false;
  const ray = uniform(0.6), fan = stage.add(new THREE.ConeGeometry(0.019, 0.034, 30, 1, true).rotateX(Math.PI).translate(0, 0.0135, 0), beamMaterial(ray, [0.5, 0.9, 1.3]), holo); fan.renderOrder = 7;

  // ── Drone : quatre rotors, un aimant, une pince de lumière. Colis : petites boîtes aux couleurs des boutiques.
  const N = t.engine, drone = stage.group(V(N.x, N.at[1], 0.1)), body = stage.group(new THREE.Vector3(), drone);
  stage.add(fuse(cyl(O, 0, 0, 0.0125, 0.0105, 0.0075, { n: 32 }), ...[0.785, 2.356, 3.927, 5.498].map((a) => tube([[O + 0.009 * Math.cos(a), 0.009 * Math.sin(a), 0.001], [O + 0.0265 * Math.cos(a), 0.0265 * Math.sin(a), 0.0045]], 0.0017, { sides: 8 }))), yellow, body);
  stage.lamp(fuse(...[0.785, 2.356, 3.927, 5.498].map((a) => hoop(O + 0.0265 * Math.cos(a), 0.0265 * Math.sin(a), 0.0045, 0.0118, 0.0008, 'z', { n: 32 }))), CYAN, body, 1.2);
  stage.add(fuse(cyl(O, 0, -0.0068, 0.0062, 0.0092, 0.0062, { n: 28 }), ...[0.785, 2.356, 3.927, 5.498].flatMap((a) => [cyl(O + 0.0265 * Math.cos(a), 0.0265 * Math.sin(a), 0.004, 0.0024, 0.0024, 0.008, { n: 14 }), hoop(O + 0.0265 * Math.cos(a), 0.0265 * Math.sin(a), 0.0065, 0.0118, 0.0009, 'z', { n: 32 })])), silver, body);
  const props = [0.785, 2.356, 3.927, 5.498].map((a, i) => { const g = stage.group(new THREE.Vector3(0.0265 * Math.cos(a), 0.0086, -0.0265 * Math.sin(a)), body); stage.add(slab(0.0212, 0.0007, 0.0024), white, g); return { g, way: i % 2 ? 1 : -1 }; });
  const iris = stage.lamp(fuse(ball3(O, -0.0108, 0.001, 0.0032, { n: 16 }), hoop(O, 0, -0.0098, 0.0072, 0.001, 'z', { n: 30 })), PINK, body, 1).level;
  const pull = uniform(0), lure = stage.add(new THREE.ConeGeometry(0.028, 0.085, 34, 1, true).translate(0, -0.052, 0), beamMaterial(pull, [1.6, 0.35, 1]), drone), spot = uniform(0), pool = stage.add(new THREE.CircleGeometry(0.036, 40).rotateX(-Math.PI / 2), poolMaterial(spot, [1.3, 0.25, 0.8]));
  lure.renderOrder = 7; pool.renderOrder = 3;
  const boxes = Array.from({ length: 5 }, (_, i) => { const g = stage.group(new THREE.Vector3()); stage.add(slab(0.016, 0.0125, 0.016), paint(['#ff3a9c', '#22cdf2', '#ffae2a', '#8c5bff', '#eef2ff'][i], 0.35), g); stage.add(fuse(box(O - 0.0083, -0.0014, -0.0065, O + 0.0083, 0.0014, 0.0065), box(O - 0.0014, -0.0083, -0.0065, O + 0.0014, 0.0083, 0.0065)), white, g); const halo = stage.lamp(new THREE.TorusGeometry(0.0145, 0.0009, 8, 32).rotateX(Math.PI / 2).translate(0, -0.0085, 0), CYAN, g, 1); g.visible = false; return { g, halo: halo.level }; });

  // ── Vapeur de l'étal, et lanterne qui se balance.
  const mist = canvas(128, 128, (c, S) => { const g = c.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); g.addColorStop(0, 'rgba(255,226,196,.55)'); g.addColorStop(1, 'rgba(255,226,196,0)'); c.fillStyle = g; c.fillRect(0, 0, S, S); });
  const puffs = Array.from({ length: 9 }, (_, i) => { const m = new THREE.MeshBasicNodeMaterial({ map: mist, transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending }), q = stage.add(new THREE.PlaneGeometry(0.026, 0.026), m); q.renderOrder = 8; return { m, q, o: i / 9, x: ETAL.x + (i % 2 ? -0.021 : -0.0065) }; });

  const print = printed(stage, GRILLE, 6, (d) => { d.disc(GRILLE.x, GRILLE.y, 0.06).fill('#0b0918'); grand(d); }, ['#3a0626', '#ff3aa6']), open = hatchway(stage, GRILLE, { need: 6, hub: 0.0125, mats: print.mats, rim: steel }), light = markers(stage, MARKS), fair = signs(stage);
  void BUMPERS; void silver;

  return (game, dt) => {
    open(game, dt); light(game, dt); fair(game, dt);
    print.heat.value = 0.4 + 0.25 * game.panels + 0.12 * Math.sin(stage.time * 2.4);
    const now = stage.time, off = game.tilted ? 0 : 1, L = t.lift, k = (n, v, s = 8) => stage.ease(n, v, s);
    sky.level.value = 0.08 + off * 0.66;
    plaque.level.value = off * (0.5 + 0.06 * Math.sin(now * 40) * (Math.sin(now * 1.3) > 0.9 ? 1 : 0));

    // Tour
    lift.position.y = L.z;
    rope.position.copy(V(T.x, T.y, L.z + 0.036)); rope.scale.y = Math.max(0.001, 0.2015 - L.z - 0.036);
    drum.rotation.z = -L.z * 130;
    cabin.value = off * (L.ball ? 1.5 + 0.4 * Math.sin(now * 10) : 0.8);
    rings.forEach((r, i) => { const n = i + 1; r.value = off * (L.ball && L.floor === n ? (Math.sin(now * 16) > 0 ? 2 : 0.4) : n < game.badge ? 0.85 : n === game.badge ? 0.4 + 0.35 * Math.sin(now * 4) : 0.06); });
    const f = L.ball ? L.floor : game.badge;
    if (f !== shown) (shown = f), board.redraw((c, W, H) => { c.fillStyle = '#060818'; c.fillRect(0, 0, W, H); c.fillStyle = '#22d6ff'; c.beginPath(); c.moveTo(W * 0.12, H * 0.62); c.lineTo(W * 0.25, H * 0.3); c.lineTo(W * 0.38, H * 0.62); c.fill(); c.font = `bold ${H * 0.82}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.shadowColor = '#22d6ff'; c.shadowBlur = 22; c.fillText(String(f), W * 0.68, H * 0.54); c.shadowBlur = 0; });
    board.level.value = off * (game.wanted('ascenseur') ? 1 + 0.4 * Math.sin(now * 9) : 0.85);
    crown.value = off * (game.mode?.final || game.multi ? 1.2 + Math.sin(now * 11) : 0.55 + 0.4 * Math.max(0, Math.sin(now * 2)));

    // Aiguille : à gauche, le grand tour ; à droite, l'épingle.
    const r = k('route', t.ramps.express.route, 14);
    arrow.rotation.y = 0.75 - 1.75 * r; blade.rotation.y = -0.5 + 0.95 * r;
    dart.level.value = off * (t.ramps.express.route ? 1.1 : 1.1) * (game.wanted('express') ? 1 + 0.6 * Math.sin(now * 9) : 1);

    // Mur
    for (const b of blocs) {
      if (b.s.fire > b.was) b.hit = 1; b.was = b.s.fire; b.hit = Math.max(0, b.hit - dt * 5);
      b.g.position.y = -(M.h + 0.0012) * b.s.depth; b.g.position.z = -M.y - 0.0016 * b.hit;
      b.level.value = off * (0.75 + 1.6 * b.hit + (game.wanted('donnees') ? 0.35 * Math.sin(now * 8) : 0));
      b.notch.forEach((n, i) => (n.value = off * (i < b.s.sunk ? 1.4 : 0.05)));
    }
    if (now > drawnAt + 0.066) (drawnAt = now), code.redraw(falling(now, t.blocs.some((s) => s.sunk === 3)));
    code.level.value = off * 0.8;

    // Taxis
    const X_ = t.taxi, p = X_.at(), q = X_.at(Math.min(1, X_.s + 0.02)), rest = X_.home ? 1 : X_.ball ? Math.max(0, X_.clock / X_.wait) : Math.max(0, 1 - X_.s * 9), here = k('cab', game.hailed || !X_.home ? 1 : 0, 2.2);
    const a = Math.hypot(q[0] - p[0], q[1] - p[1]) > 0.002 && X_.s > 0.02 ? Math.atan2(q[1] - p[1], q[0] - p[0]) : 0;
    cab.g.position.copy(V(p[0] - 0.2 * (1 - here), p[1] + 0.1 * (1 - here), p[2] + 0.088 * rest * rest + 0.1 * (1 - here) + 0.0012 * Math.sin(now * 3)));
    cab.g.visible = here > 0.02;
    cab.yaw = (cab.yaw ?? 0) + Math.atan2(Math.sin(a - (cab.yaw ?? 0)), Math.cos(a - (cab.yaw ?? 0))) * Math.min(1, dt * 7);
    cab.g.rotation.y = X_.ball || X_.home ? cab.yaw : cab.yaw + 0;
    cab.top.value = off * (X_.ball ? 0.5 : 1 + 0.6 * Math.sin(now * 7)); cab.beam.value = off * 1.4;
    for (const o of far) { const u = (((now * o.v + o.o) % 1.4) + 1.4) % 1.4; o.g.position.copy(V(LEFT - 0.1 + u * 0.56, o.y, o.z + 0.004 * Math.sin(now * 1.7 + o.o * 9))); o.g.rotation.y = o.v > 0 ? 0 : Math.PI; o.g.visible = off > 0 && u > 0.22 && u < 1.2; }

    // Hologramme
    if (ghost.map !== films[game.form]) (ghost.map = films[game.form]), (stage.flick = now);
    const born = Math.min(1, (now - (stage.flick ?? 0)) * 3), jam = Math.sin(now * 47) * Math.sin(now * 3.1) > 0.82 ? 0.45 : 1;
    ghost.opacity = off * born * jam * (game.now < game.frozen ? 1.6 : 1.1);
    sprite.scale.set(0.3 + 0.7 * born, 1.5 - 0.5 * born, 1); holo.rotation.y = 0.32 * Math.sin(now * 0.9);
    ray.value = off * 0.7 * jam;
    if (stage.eye) stage.eye.value = off * (game.wanted('hologramme') ? 0.9 + 0.7 * Math.sin(now * 8) : 0.65);
    if (stage.jack) stage.jack.value = off * (0.5 + 0.5 * Math.sin(now * 5));

    // Drone
    const e = N.rise * N.rise * (3 - 2 * N.rise), up = N.ball ? N.z : 0;
    drone.position.copy(V(N.x, N.at[1] + 0.2 * (1 - e), 0.075 + 0.012 * up + 0.3 * (1 - e) + 0.002 * Math.sin(now * 3.3)));
    drone.visible = N.rise > 0.01; body.scale.setScalar(1.3);
    body.rotation.z = -1.1 * N.v; body.rotation.x = 0.05 * Math.sin(now * 2.7);
    for (const o of props) o.g.rotation.y += o.way * dt * 46;
    iris.value = off * (N.ball ? 1.8 : 0.9 + 0.7 * Math.sin(now * 7));
    pull.value = off * e * (N.ball ? 0.5 * (1 - up) + 0.1 : 0.42 + 0.14 * Math.sin(now * 6)); spot.value = off * e * (N.ball ? 0 : 0.8 + 0.25 * Math.sin(now * 6)); pool.visible = N.rise > 0.01;
    pool.position.copy(V(N.x, N.at[1], 0.0012));
    boxes.forEach((o, i) => { const g = N.goods.filter((c) => c.i % 5 === i).at(-1); o.g.visible = !!g && (!g.state || g.age < 0.35); if (!o.g.visible) return; const z = g.state ? 1 - g.age / 0.35 : Math.min(1, g.age * 4); o.g.position.copy(V(g.x, g.y, 0.05 + (g.state > 0 ? 0.05 * (1 - z) : g.state < 0 ? -0.045 * (1 - z) : 0))); o.g.rotation.y = now * 1.6 + i; o.g.scale.setScalar(Math.max(0.01, g.state < 0 ? 1 : z)); o.halo.value = off * 1.3; });

    // Vapeur
    for (const o of puffs) { const u = (now * 0.32 + o.o) % 1; o.q.position.copy(V(o.x + 0.006 * Math.sin(u * 5 + o.o * 20), ETAL.back + 0.004, 0.047 + 0.075 * u)); o.q.scale.setScalar(0.4 + 1.3 * u); o.m.opacity = off * 0.2 * Math.sin(Math.PI * u) ** 1.2; if (stage.camera) o.q.quaternion.copy(stage.camera.quaternion); }
  };
}
