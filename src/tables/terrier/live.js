// Pièces mobiles du Terrier : table à thé, théière, chat qui s'efface, cartes-soldats, flamant, rosiers, montre, Reine, chenille.
import * as THREE from 'three/webgpu';
import { uniform } from 'three/tsl';
import { AXIS, LANE, LEFT, X } from '../../kit/cabinet.js';
import { glassMaterial } from '../../view/materials.js';
import { V, fuse, standing } from '../../view/geo.js';
import { signs } from '../../view/bonus.js';
import { hatchway, markers, printed } from '../../view/window.js';
import { FONT, dial } from './art.js';
import { ball, bend, cube, hare, lathe, ringAt, rod } from './figures.js';
import { BRANCH, GLASS, MUSHROOM, QUEEN, RABBIT } from './look.js';
import { BURROW, CAPTIVE, DIAL, POT, RAMPS, SPOUT, TEA } from './plan.js';

const P3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), INK = '#231a14', RED = '#a8242e';
/** Toile peinte, prête à envelopper une pièce. */
function cloth(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  return Object.assign(new THREE.CanvasTexture(c), { colorSpace: THREE.SRGBColorSpace, anisotropy: 8, wrapS: THREE.RepeatWrapping });
}
const heart = (g, x, y, r) => { g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 0.4, y + r * 0.4, x - r, y, x - r, y - r * 0.4); g.bezierCurveTo(x - r, y - r, x - r * 0.15, y - r, x, y - r * 0.45); g.bezierCurveTo(x + r * 0.15, y - r, x + r, y - r, x + r, y - r * 0.4); g.bezierCurveTo(x + r, y, x + r * 0.4, y + r * 0.4, x, y + r); g.fill(); };
const suit = (g, k, x, y, r) => {
  g.fillStyle = k % 2 ? INK : RED;
  if (k === 0) return heart(g, x, y, r);
  if (k === 2) { g.beginPath(); g.moveTo(x, y - r * 1.1); g.lineTo(x + r * 0.75, y); g.lineTo(x, y + r * 1.1); g.lineTo(x - r * 0.75, y); g.fill(); return; }
  if (k === 1) { g.save(); g.translate(x, y); g.scale(1, -1); heart(g, 0, r * 0.12, r * 0.95); g.restore(); } else for (const [a, b] of [[0, -0.5], [-0.5, 0.22], [0.5, 0.22]]) { g.beginPath(); g.arc(x + a * r, y + b * r, r * 0.46, 0, 7); g.fill(); }
  g.beginPath(); g.moveTo(x, y); g.lineTo(x + r * 0.32, y + r * 1.1); g.lineTo(x - r * 0.32, y + r * 1.1); g.fill();
};

/** Rosiers à repeindre ; le chat a sa pancarte. */
export function face(stage, g, s) {
  const w = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]);
  if (s.name.startsWith('rose-')) {
    const leaf = stage.mat('#456a2f', { rough: 0.7 }), deep = stage.mat('#2f4d24', { rough: 0.8 });
    stage.add(new THREE.BoxGeometry(w, 0.024, 0.003), deep, g);
    for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.0026 * Math.sqrt(i); stage.add(ball(r * Math.cos(a) * 1.05, r * Math.sin(a) * 0.86, 0.0022, 0.0031, 1, 0.55, 0.45, 9).rotateZ(0), leaf, g); }
    const rose = (m, p) => { for (const [x, y, r] of [[-0.0062, 0.0035, 0.0052], [0.0062, 0.0052, 0.0046], [0.001, -0.0055, 0.005]]) { stage.add(ball(x, y, 0.0042, r, 1, 1, 0.62, 18), m, p); for (const q of [0.78, 0.5, 0.24]) stage.add(new THREE.TorusGeometry(r * q, r * 0.13, 6, 18, 4.6).rotateZ(q * 9).translate(x, y, 0.0042 + r * (0.62 * Math.sqrt(1 - q * q) + 0.02)), m, p); } };
    const white = stage.group(P3(), g), red = stage.group(P3(), g);
    rose(stage.mat('#f4ecdc', { rough: 0.5 }), white); rose(stage.mat('#b3141f', { rough: 0.3 }), red);
    (stage.roses ??= []).push({ n: Number(s.name.at(-1)), white, red });
    return true;
  }
  if (s.name !== 'chat') return false;
  const map = cloth(512, 340, (c, W, H) => {
    c.fillStyle = '#e9d3a2'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(90,55,25,.35)'; for (let i = 0; i < 26; i++) { c.beginPath(); for (let x = 0; x <= W; x += 16) c.lineTo(x, i * 14 + 5 * Math.sin(x * 0.02 + i)); c.stroke(); }
    c.fillStyle = INK; c.textAlign = 'center'; c.font = `bold 104px ${FONT}`; c.fillText('PAR ICI', W / 2, 140); c.fillText('PAR LÀ', W / 2, 275);
    c.lineWidth = 12; c.strokeStyle = INK; c.strokeRect(12, 12, W - 24, H - 24);
  });
  stage.add(new THREE.BoxGeometry(w, 0.026, 0.0034), stage.mat('#7a4a26', { rough: 0.5 }), g);
  stage.add(new THREE.PlaneGeometry(w - 0.003, 0.0235).translate(0, 0, 0.0019), stage.mat('#fff', { rough: 0.35, map }), g);
  return true;
}

/** Fond : la campagne de l'échiquier, un soir d'or, gravée puis lavée d'aquarelle. */
function country(c, W, H) {
  const s = c.createLinearGradient(0, 0, 0, H);
  for (const [t, k] of [[0, '#7fa3a8'], [0.28, '#c9c79c'], [0.55, '#f3cf86'], [0.72, '#f0b565'], [1, '#d99a4e']]) s.addColorStop(t, k);
  c.fillStyle = s; c.fillRect(0, 0, W, H);
  let q = 5; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  const sun = [W * 0.47, H * 0.5], glow = c.createRadialGradient(...sun, 0, ...sun, H * 0.95);
  glow.addColorStop(0, 'rgba(255,246,214,1)'); glow.addColorStop(0.16, 'rgba(255,232,170,.85)'); glow.addColorStop(1, 'rgba(255,200,110,0)');
  c.fillStyle = glow; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(70,45,22,.36)';
  for (let i = 0; i < 150; i++) { const a = (i / 150) * 6.2832; c.lineWidth = 1 + (i % 3) * 0.7; c.beginPath(); c.moveTo(sun[0] + H * 0.19 * Math.cos(a), sun[1] + H * 0.19 * Math.sin(a)); c.lineTo(sun[0] + H * (0.3 + 0.5 * r()) * Math.cos(a), sun[1] + H * (0.3 + 0.5 * r()) * Math.sin(a)); c.stroke(); }
  c.fillStyle = '#fff3cd'; c.beginPath(); c.arc(...sun, H * 0.16, 0, 7); c.fill(); c.lineWidth = 2.5; c.strokeStyle = 'rgba(90,55,25,.7)'; c.stroke();
  // Nuages : bourrelets cernés, hachés dessous.
  for (const [x, y, k] of [[0.13, 0.2, 1], [0.78, 0.17, 1.25], [0.3, 0.1, 0.7], [0.93, 0.36, 0.8]]) for (let i = 0; i < 9; i++) {
    const a = x * W + (i - 4) * 30 * k, b = y * H - 24 * k * Math.sin((i / 8) * 3.14) + 8 * r(), R = (20 + 15 * Math.sin((i / 8) * 3.14)) * k;
    c.beginPath(); c.arc(a, b, R, 0, 7); c.fillStyle = 'rgba(255,248,228,.92)'; c.fill(); c.beginPath(); c.arc(a, b, R, 3.4, 6.0); c.lineWidth = 2; c.strokeStyle = 'rgba(60,40,24,.6)'; c.stroke();
    for (let j = 0; j < 6; j++) { c.beginPath(); c.arc(a, b, R * (0.95 - j * 0.12), 0.5, 2.2); c.lineWidth = 1.1; c.strokeStyle = 'rgba(60,60,70,.4)'; c.stroke(); }
  }
  // Collines en damier, l'une derrière l'autre.
  const hill = (y0, amp, f, ph, k0, k1, size) => {
    const y = (x) => y0 * H - amp * H * (Math.sin((x / W) * f + ph) + 0.35 * Math.sin((x / W) * f * 2.7 + ph));
    c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 6) c.lineTo(x, y(x)); c.lineTo(W, H); c.closePath(); c.fillStyle = k0; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
    c.save(); c.clip();
    for (let j = 0; j < 9; j++) for (let i = -2; i < W / size + 2; i++) if ((i + j) % 2) { const top = (x) => y(x) + size * 0.42 * (j ** 1.35) * 0.62, x0 = i * size + j * 9; c.beginPath(); c.moveTo(x0, top(x0)); c.lineTo(x0 + size, top(x0 + size)); const u = (x) => y(x) + size * 0.42 * ((j + 1) ** 1.35) * 0.62; c.lineTo(x0 + size + 9, u(x0 + size)); c.lineTo(x0 + 9, u(x0)); c.closePath(); c.fillStyle = k1; c.fill(); }
    c.strokeStyle = 'rgba(35,26,20,.38)'; for (let i = 0; i < 240; i++) { const x = r() * W, a = y(x) + r() * 90; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, a); c.quadraticCurveTo(x + 22, a + 5, x + 40, a + 18); c.stroke(); }
    c.restore();
    return y;
  };
  hill(0.66, 0.045, 7, 0.4, '#9fb27a', '#c9c88c', 26);
  const y2 = hill(0.76, 0.05, 5.2, 2.2, '#7d9a4e', '#b7bd6e', 40);
  for (let i = 0; i < 26; i++) { const x = r() * W, R = 10 + 16 * r(), y = y2(x) + 6; c.fillStyle = ['#4f7038', '#3f5f38', '#6b8a3c'][i % 3]; c.beginPath(); c.arc(x, y - R, R, 0, 7); c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); for (let j = 0; j < 5; j++) { c.beginPath(); c.arc(x, y - R, R * (0.3 + 0.14 * j), -0.6, 1.3); c.lineWidth = 1.2; c.strokeStyle = 'rgba(25,18,12,.6)'; c.stroke(); } c.fillStyle = INK; c.fillRect(x - 1.5, y - 2, 3, 12); }
  hill(0.9, 0.04, 6.4, 4.4, '#5d7f35', '#8fa552', 62);
}

/** Tous les tirs : [tir, x, y, , hauteur]. */
const SPOTS = [['orbite-g', 0.034, 0.672], ['miroir', RAMPS.miroir[0][0], 0.634], ['terrier', BURROW.x, 0.676], ['gouter', TEA.x, 0.69], ['theiere', RAMPS.theiere[0][0], 0.634], ['chat', X(-0.188), 0.665], ['captif', CAPTIVE.x, 0.625], ['rose', 0.046, 0.495], ['carte', TEA.x, 0.69]];
export function live(stage) {
  const t = stage.table, { steel, brass, ivory } = stage, tea = t.tea;
  const paint = (c, rough = 0.2) => stage.mat(c, { rough }), gold = stage.mat('#e3a94a', { metal: true, rough: 0.18 }), china = paint('#f7f2e8', 0.08), blue = paint('#2f5688', 0.1), ink = paint(INK, 0.3);

  const w = LANE.right - LEFT - 0.004, sky = stage.panel(w, 0.25, country, { px: 1500, level: 0.62 });
  sky.mesh.position.copy(V(LEFT + 0.002 + w / 2, 1.4325, 0.161));

  // ── La table à thé
  const table = stage.group(V(TEA.x, TEA.y, 0.0004)), top = cloth(1024, 1024, (c, W) => {
    const m = W / 2, ring = (r, k) => { c.beginPath(); c.arc(m, m, r * m, 0, 7); c.fillStyle = k; c.fill(); };
    ring(1, '#2f5688'); ring(0.975, '#f6eedb'); ring(0.94, '#b8c9d6'); ring(0.925, '#f6eedb');
    for (let i = 0; i < 24; i++) { const a = (i * Math.PI) / 12; c.save(); c.translate(m, m); c.rotate(a); c.strokeStyle = '#2f5688'; c.lineWidth = 4; c.beginPath(); c.ellipse(0, -m * 0.84, 34, 26, 0, 3.3, 6.1); c.stroke(); c.fillStyle = '#2f5688'; c.beginPath(); c.arc(0, -m * 0.855, 6, 0, 7); c.fill(); c.restore(); }
    // Entre les tasses : tartes, tartines, cuillères.
    for (let i = 0; i < 3; i++) { c.save(); c.translate(m, m); c.rotate((i * 2 * Math.PI) / 3 + Math.PI / 3 + Math.PI / 2); c.translate(0, -m * 0.6); c.shadowColor = 'rgba(40,25,10,.5)'; c.shadowBlur = 14; c.shadowOffsetY = 6; c.fillStyle = '#fbf7ee'; c.beginPath(); c.arc(0, 0, 82, 0, 7); c.fill(); c.shadowColor = 'transparent'; c.strokeStyle = '#2f5688'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 72, 0, 7); c.stroke(); for (const [a, b] of [[-26, 10], [26, 10], [0, -30]]) { c.fillStyle = '#c98a44'; c.beginPath(); for (let q = 0; q < 20; q++) { const z = q * 0.314, R = q % 2 ? 24 : 27; c.lineTo(a + R * Math.cos(z), b + R * Math.sin(z)); } c.fill(); c.fillStyle = '#a5182a'; c.beginPath(); c.arc(a, b, 17, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(a - 6, b - 6, 4, 0, 7); c.fill(); } c.restore(); }
    ring(0.25, '#2f5688'); ring(0.235, '#f6eedb'); ring(0.2, '#a8242e');
    c.fillStyle = '#f6eedb'; for (let i = 0; i < 8; i++) { c.save(); c.translate(m, m); c.rotate((i * Math.PI) / 4); heart(c, 0, -62, 20); c.restore(); }
  });
  stage.add(new THREE.CircleGeometry(TEA.r, 72).rotateX(-Math.PI / 2), stage.mat('#fff', { rough: 0.25, map: top }), table);
  stage.add(lathe([[0.0085, 0], [0.0062, 0.004], [0.0032, 0.0075], [0.0022, 0.02], [0.004, 0.022], [0.0034, 0.0265], [0, 0.028]], 24), gold, table);
  const tones = ['#2f5688', '#a8242e', '#3f7a4e'];
  const cups = tea.cups.map((c, i) => {
    const g = stage.group(P3()), map = cloth(1024, 256, (q, W, H) => {
      q.fillStyle = '#fbf6ea'; q.fillRect(0, 0, W, H); q.fillStyle = tones[i]; q.fillRect(0, 0, W, 16); q.fillRect(0, 226, W, 12);
      for (let k = 0; k < 16; k++) { const x = (k + 0.5) * 64, y = 118; q.fillStyle = tones[i]; if (k % 2) suit(q, [2, 0, 3][i], x, y, 24), (q.fillStyle = tones[i]); else { for (let a = 0; a < 6; a++) { q.beginPath(); q.ellipse(x + 20 * Math.cos(a * 1.047), y + 20 * Math.sin(a * 1.047), 13, 7, a * 1.047, 0, 7); q.fill(); } q.fillStyle = '#d9a03c'; q.beginPath(); q.arc(x, y, 8, 0, 7); q.fill(); } }
      q.strokeStyle = tones[i]; q.lineWidth = 3; q.beginPath(); for (let x = 0; x <= W; x += 8) q.lineTo(x, 190 + 9 * Math.sin((x / 64) * Math.PI)); q.stroke();
    });
    const wall = Array.from({ length: 13 }, (_, k) => { const u = k / 12; return [0.0112 + 0.0113 * Math.sin((u * Math.PI) / 2) ** 0.75, 0.0055 + 0.0385 * u]; });
    stage.add(lathe([[0.0085, 0.0012], [0.0225, 0.0024], [0.0262, 0.0042], [0.0225, 0.0036], [0.0085, 0.003]], 52), china, g);
    stage.add(ringAt(0, 0.0042, 0, 0.0258, 0.0006, Math.PI / 2, 52), paint(tones[i], 0.1), g);
    const bowl = stage.group(P3(), g);
    stage.add(new THREE.LatheGeometry(wall.map(([a, b]) => new THREE.Vector2(a, b)), 60), stage.mat('#fff', { rough: 0.08, map }), bowl);
    stage.add(new THREE.LatheGeometry([[0, 0.0225], [0.013, 0.0228], [0.0172, 0.029], [0.0205, 0.0415], [0.0212, 0.0438]].map(([a, b]) => new THREE.Vector2(a, b)).reverse(), 52), china, bowl);
    stage.add(lathe([[0.0092, 0.002], [0.0088, 0.0045], [0.0114, 0.0065]], 40), china, bowl);
    stage.add(ringAt(0, 0.0439, 0, 0.0219, 0.0009, Math.PI / 2, 60), gold, bowl);
    stage.add(bend([[0.0205, 0.035, 0], [0.0285, 0.0375, 0], [0.0325, 0.029, 0], [0.0275, 0.0185, 0], [0.0192, 0.0165, 0]], 0.0017), china, bowl);
    const brew = stage.lamp(new THREE.CircleGeometry(0.0183, 40).rotateX(-Math.PI / 2).translate(0, 0.0315, 0), [0.62, 0.24, 0.05], bowl, 0.12);
    return { c, g, bowl, brew };
  });

  // ── La théière : elle bascule et verse la bille
  const pot = stage.group(V(POT.x, POT.y + 0.008, 0.1095)), body = stage.group(P3(), pot);
  const glaze = cloth(1536, 512, (q, W, H) => {
    q.fillStyle = '#fbf6ea'; q.fillRect(0, 0, W, H);
    q.fillStyle = '#2f5688'; q.fillRect(0, 0, W, 26); q.fillRect(0, 60, W, 7); q.fillRect(0, H - 70, W, 9);
    // Un paysage de porcelaine : pont, saule, îlots, deux oiseaux.
    for (let k = 0; k < 3; k++) { const x = k * 512; q.strokeStyle = q.fillStyle = '#2f5688'; q.lineWidth = 6; q.beginPath(); q.moveTo(x + 60, 330); q.quadraticCurveTo(x + 150, 255, x + 240, 330); q.stroke(); q.beginPath(); q.moveTo(x + 60, 350); q.quadraticCurveTo(x + 150, 280, x + 240, 350); q.stroke(); for (let i = 0; i < 9; i++) { q.beginPath(); q.moveTo(x + 70 + i * 20, 330 - 60 * Math.sin((i + 0.5) * 0.35)); q.lineTo(x + 70 + i * 20, 350 - 50 * Math.sin((i + 0.5) * 0.35)); q.lineWidth = 3; q.stroke(); }
      q.lineWidth = 9; q.beginPath(); q.moveTo(x + 330, 370); q.quadraticCurveTo(x + 310, 260, x + 370, 180); q.stroke(); q.lineWidth = 3; for (let i = 0; i < 26; i++) { const a = x + 300 + i * 6.4, b = 172 + 22 * Math.sin(i * 0.5); q.beginPath(); q.moveTo(a, b); q.quadraticCurveTo(a + 10 * Math.sin(i), b + 60, a - 6, b + 90 + 24 * Math.sin(i * 1.7)); q.stroke(); }
      q.beginPath(); q.ellipse(x + 400, 384, 90, 13, 0, 0, 7); q.fill(); q.beginPath(); q.ellipse(x + 40, 374, 60, 10, 0, 0, 7); q.fill(); for (const [a, b] of [[150, 150], [205, 128]]) { q.lineWidth = 6; q.beginPath(); q.moveTo(x + a - 26, b - 12); q.quadraticCurveTo(x + a - 8, b - 16, x + a, b); q.quadraticCurveTo(x + a + 8, b - 16, x + a + 26, b - 12); q.stroke(); } }
  });
  const belly = Array.from({ length: 21 }, (_, i) => { const u = i / 20, a = -1.12 + 2.3 * u; return new THREE.Vector2(0.0345 * Math.cos(a) ** 0.85, 0.0245 + 0.0262 * Math.sin(a)); });
  stage.add(new THREE.LatheGeometry(belly, 72), stage.mat('#fff', { rough: 0.07, map: glaze }), body);
  stage.add(lathe([[0.018, -0.0008], [0.0185, 0.0012], [0.0165, 0.0026]], 48), gold, body);
  stage.add(lathe([[0.0145, 0.0482], [0.0148, 0.0494], [0.0118, 0.0532], [0.006, 0.0558], [0.0026, 0.0566], [0.0024, 0.0585], [0.0046, 0.0608], [0.0044, 0.0634], [0, 0.0652]], 48), china, body);
  stage.add(fuse(ringAt(0, 0.0492, 0, 0.0146, 0.0009, Math.PI / 2, 48), ringAt(0, 0.0566, 0, 0.0032, 0.0009, Math.PI / 2, 24)), gold, body);
  const nose = [[0, 0.013, 0.029], [0, 0.0145, 0.041], [0, 0.0245, 0.0485], [0, 0.0385, 0.056], [0, 0.0425, 0.0605]];
  stage.add(bend(nose, (u) => 0.0098 - 0.0045 * Math.sin(Math.min(1, u * 1.15) * 1.57) + 0.0016 * u, { sides: 20 }), china, body);
  stage.add(ringAt(0, 0.0431, 0.0612, 0.0066, 0.0011, 0.95, 28), gold, body);
  stage.add(bend([[-0.029, 0.037, -0.006], [-0.049, 0.043, -0.01], [-0.055, 0.028, -0.011], [-0.045, 0.0125, -0.009], [-0.03, 0.0125, -0.006]], 0.0029, { sides: 14 }), china, body);
  void SPOUT;

  // ── Le chat : des tranches rayées, qui s'effacent de la queue à la tête ; reste le sourire
  const cat = stage.group(V(BRANCH.x, BRANCH.y - 0.004, BRANCH.z + 0.0075)), pelt = (c, a, b) => stage.mat('#fff', { rough: 0.85, map: cloth(512, 512, (q, W, H) => { q.fillStyle = c; q.fillRect(0, 0, W, H); for (let i = 0; i < 9000; i++) { const x = (i * 197.3) % W, y = (i * 61.7 + (i % 13) * 37) % H, d = 7 + (i % 7); q.strokeStyle = i % 2 ? a : b; q.lineWidth = 1.3; q.beginPath(); q.moveTo(x, y); q.lineTo(x + d * 0.35 * Math.sin(i), y + d); q.stroke(); } }) });
  const ginger = pelt('#bb7433', 'rgba(236,176,104,.55)', 'rgba(110,56,20,.5)'), stripe = pelt('#64371b', 'rgba(150,92,52,.5)', 'rgba(36,18,8,.55)'), cream = pelt('#ead6b0', 'rgba(255,246,226,.6)', 'rgba(170,132,88,.45)');
  const pieces = [], piece = (at, order) => { const g = stage.group(P3(...at), cat); pieces.push({ g, order, k: 1 }); return g; };
  const girth = (u) => 0.0178 * (Math.sin(Math.PI * (0.035 + 0.87 * u)) ** 0.5) * (1 + 0.1 * Math.cos(u * 7));
  const NS = 15, cuts = [0]; // tranches : larges rousses, minces rayures
  for (let i = 0; i < NS; i++) cuts.push(cuts[i] + (i % 2 ? 0.55 : 1.05));
  for (let i = 0; i < NS; i++) {
    const [u0, u1] = [cuts[i] / cuts[NS], cuts[i + 1] / cuts[NS]], L = 0.07, m = (u0 + u1) / 2, g = piece([-0.044 + L * m, 0.0118, 0], 4 + i * 0.86), skin = i % 2 ? stripe : ginger;
    stage.add(new THREE.LatheGeometry(Array.from({ length: 6 }, (_, k) => { const u = u0 + ((u1 - u0) * k) / 5; return new THREE.Vector2(girth(u) * (i % 2 ? 0.995 : 1), (u - m) * L); }), 40).rotateZ(-Math.PI / 2).scale(1, 0.94, 1.04), skin, g);
    for (const [u, s] of [[u0, -1], [u1, 1]]) stage.add(new THREE.CircleGeometry(girth(u) * 0.995, 30).rotateY((s * Math.PI) / 2).scale(1, 0.94, 1.04).translate((u - m) * L, 0, 0), skin, g);
  }
  // Queue pendante, en anneaux ; pattes.
  const tail = Array.from({ length: 10 }, (_, i) => { const u = i / 9, a = u * 2.5; return [-0.0385 - 0.0155 * Math.sin(a), 0.012 - 0.036 * u + 0.004 * Math.sin(a * 2), 0.007 + 0.005 * u]; });
  for (let i = 0; i < 9; i++) { const [a, b] = [tail[i], tail[i + 1]], g = piece(a, i * 0.45), d = b.map((v, k) => v - a[k]); stage.add(rod([0, 0, 0], d, 0.0046 - 0.0001 * i, 0.0045 - 0.0001 * i, 16), i % 2 ? stripe : ginger, g); stage.add(ball(...d, 0.0046 - 0.0001 * i, 1, 1, 1, 14), i === 8 ? cream : i % 2 ? stripe : ginger, g); }
  for (const [x, z, o] of [[-0.0285, 0.0105, 5], [0.0165, 0.0135, 13], [0.0265, 0.0115, 14]]) { const g = piece([x, 0.0045, z], o); if (x < 0) stage.add(ball(0, 0.0045, 0, 0.0115, 1.05, 0.95, 0.7, 24), ginger, g); stage.add(rod([0, 0, 0], [0.003, -0.0085, 0.004], 0.0056, 0.0044, 16), ginger, g); stage.add(ball(0.0036, -0.0098, 0.0062, 0.0049, 1, 0.72, 1.25, 18), cream, g); }
  const head = stage.group(P3(0.0345, 0.0215, 0.009), cat), mask = stage.group(P3(), head);
  stage.add(ball(0, 0, 0, 0.0192, 1.18, 0.95, 0.9, 40), ginger, mask);
  for (const x of [-1, 1]) {
    stage.add(new THREE.ConeGeometry(0.0072, 0.0125, 4, 1).rotateY(0.78).scale(1, 1, 0.55).rotateZ(-x * 0.35).translate(x * 0.0142, 0.0188, -0.001), ginger, mask);
    stage.add(new THREE.ConeGeometry(0.0046, 0.0085, 4, 1).rotateY(0.78).scale(1, 1, 0.4).rotateZ(-x * 0.35).translate(x * 0.014, 0.0182, 0.0019), cream, mask);
    stage.add(ball(x * 0.0078, -0.0035, 0.0118, 0.0078, 1.15, 0.85, 0.75, 24), cream, mask);
    for (let k = 0; k < 3; k++) { stage.add(bend([[x * (0.004 + k * 0.0042), 0.0162 - k * 0.0022, 0.0078 - k * 0.0012], [x * (0.0048 + k * 0.005), 0.0112 - k * 0.0014, 0.0122 - k * 0.0019]], 0.0011, { sides: 7 }), stripe, mask); stage.add(rod([x * 0.0095, -0.0025 - k * 0.0016, 0.0165], [x * 0.032, 0.001 - k * 0.0042, 0.0155], 0.0003, 0.00018, 5), ivory, mask); }
  }
  stage.add(ball(0, 0.0012, 0.0172, 0.0023, 1.2, 0.8, 0.8, 14), paint('#a85a52', 0.4), mask);
  const eyes = [-1, 1].map((x) => { const e = stage.lamp(ball(x * 0.0082, 0.0056, 0.0125, 0.0042, 1.05, 1.02, 0.72, 24), [0.9, 0.85, 0.12], head, 0.5); stage.add(ball(x * 0.0078, 0.0056, 0.0152, 0.0017, 0.6, 1.7, 0.5, 14), ink, head); return e.level; });
  // Le sourire : un croissant de dents éclairées, cerné d'encre.
  const grin = (u, r, d = 0) => { const a = -1.12 + 2.24 * u; return [0.0172 * Math.sin(a) * r, 0.0068 - 0.0162 * Math.cos(a) * r, 0.0208 - 0.0095 * Math.abs(Math.sin(a)) ** 2.2 + d]; };
  const teeth = new THREE.BufferGeometry(), pos = [], idx = [], n = 30;
  for (let i = 0; i <= n; i++) { const u = i / n, f = Math.sin(Math.PI * u) ** 0.6; pos.push(...grin(u, 1 + 0.02 * f), ...grin(u, 1 - 0.3 * f)); if (i < n) { const a = 2 * i; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3, a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  teeth.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); teeth.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); teeth.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2)); teeth.setIndex(idx);
  const smile = stage.lamp(teeth, [1, 0.93, 0.7], head, 0.35).level;
  stage.add(fuse(bend(Array.from({ length: 13 }, (_, i) => grin(i / 12, 1.015, 0.0002)), 0.0009, { sides: 7 }), bend(Array.from({ length: 13 }, (_, i) => grin(i / 12, 1 - 0.3 * Math.sin((Math.PI * i) / 12) ** 0.6, 0.0002)), 0.0007, { sides: 7 }), ...Array.from({ length: 11 }, (_, i) => { const u = (i + 1) / 12, f = Math.sin(Math.PI * u) ** 0.6; return rod(grin(u, 1, 0.0002), grin(u, 1 - 0.3 * f, 0.0002), 0.00035, 0.00035, 5); })), ink, head);

  // ── Les cartes-soldats
  const NAMES = ['cœur', 'pique', 'carreau', 'trèfle'];
  const squad = t.cards.map((s, i) => {
    const g = stage.group(P3()), k = i % 4, tint = paint(['#a8242e', '#2b2b38', '#b8492c', '#2f4a38'][k], 0.4), map = cloth(256, 340, (q, W, H) => {
      q.fillStyle = '#fbf3e0'; q.fillRect(0, 0, W, H); q.strokeStyle = INK; q.lineWidth = 5; q.strokeRect(8, 8, W - 16, H - 16);
      for (const [x, y] of [[0.3, 0.24], [0.7, 0.24], [0.5, 0.5], [0.3, 0.76], [0.7, 0.76]]) suit(q, k, x * W, y * H, 30);
    });
    stage.add(new THREE.BoxGeometry(0.0205, 0.0262, 0.0016).translate(0, 0.0172, 0), ivory, g);
    stage.add(new THREE.PlaneGeometry(0.0202, 0.0259).translate(0, 0.0172, 0.0009), stage.mat('#fff', { rough: 0.3, map }), g);
    stage.add(new THREE.PlaneGeometry(0.0202, 0.0259).rotateY(Math.PI).translate(0, 0.0172, -0.0009), tint, g);
    stage.add(fuse(...[-1, 1].flatMap((x) => [rod([x * 0.005, 0.0045, 0], [x * 0.0052, 0, 0], 0.0013), ball(x * 0.0055, 0.0006, 0.0018, 0.0017, 1, 0.6, 1.6, 10), rod([x * 0.0102, 0.0255, 0], [x * 0.0135, 0.0185, 0.003], 0.0013, 0.0011)])), tint, g);
    stage.add(ball(0, 0.0345, 0.0004, 0.0047, 0.92, 1.05, 0.95, 18), paint('#e8bd98', 0.5), g);
    stage.add(fuse(ball(-0.0017, 0.0352, 0.0045, 0.0006, 1, 1, 1, 7), ball(0.0017, 0.0352, 0.0045, 0.0006, 1, 1, 1, 7)), ink, g);
    stage.add(lathe([[0.0052, 0.0372], [0.0054, 0.0384], [0.0034, 0.0405], [0.0012, 0.0425], [0, 0.0428]], 20), tint, g);
    stage.add(fuse(rod([0.0138, 0.002, 0.0034], [0.0138, 0.047, 0.0034], 0.0007), new THREE.ConeGeometry(0.0019, 0.0062, 4).translate(0.0138, 0.05, 0.0034)), i % 2 ? steel : gold, g);
    void NAMES;
    return { s, g };
  });

  // ── Le flamant : son cou est le maillet
  const bird = stage.flippers[2];
  if (bird) {
    const pink = paint('#e58a8e', 0.6), rose = paint('#c9545f', 0.6), L = t.flippers[2].length;
    bird.children.forEach((m, i) => (m.material = i === 0 ? rose : i === 1 ? pink : gold));
    stage.add(fuse(ball(-0.004, 0.0405, 0, 0.0158, 1.25, 0.82, 0.95, 28), ball(-0.021, 0.0425, 0, 0.0085, 1.5, 0.5, 0.75, 18)), pink, bird);
    for (const z of [-1, 1]) stage.add(ball(-0.007, 0.042, z * 0.0115, 0.0115, 1.5, 0.62, 0.42, 20), rose, bird);
    stage.add(bend([[0.006, 0.041, 0], [0.018, 0.0465, 0], [0.028, 0.04, 0], [0.038, 0.0315, 0], [L - 0.008, 0.0305, 0]], (u) => 0.0058 - 0.0022 * u, { sides: 14 }), pink, bird);
    stage.add(ball(L - 0.004, 0.0315, 0, 0.0062, 1.2, 0.95, 0.9, 20), pink, bird);
    stage.add(bend([[L + 0.002, 0.032, 0], [L + 0.0085, 0.0305, 0], [L + 0.0115, 0.0255, 0]], (u) => 0.0032 - 0.0022 * u, { sides: 10 }), ink, bird);
    for (const z of [-1, 1]) stage.add(ball(L - 0.003, 0.0333, z * 0.0048, 0.0011, 1, 1, 1, 9), ink, bird);
  }

  // ── La montre : l'aiguille de bleu trempé
  const M = t.engine, print = printed(stage, DIAL, 4, dial, ['#5a1a06', '#ff9a3a']), open = hatchway(stage, DIAL, { need: 4, hub: 0.0085, mats: print.mats, rim: gold }), light = markers(stage, SPOTS);
  const choose = signs(stage, [[RAMPS.miroir[0][0], 0.607], [TEA.x, 0.632], [RAMPS.theiere[0][0], 0.607]]);
  const hand = stage.group(V(DIAL.x, DIAL.y, 0)), steelBlue = stage.mat([0.08, 0.16, 0.42], { metal: true, rough: 0.16 });
  const needle = (z) => standingHand(z);
  stage.add(needle(), steelBlue, hand);
  stage.add(lathe([[0.0066, -0.002], [0.0066, 0.0045], [0.0045, 0.0068], [0.0022, 0.0074], [0, 0.0074]], 28), gold, hand);

  // ── Le miroir : une peau d'eau que la bille ride
  const ripple = uniform(0.1), film = stage.add(new THREE.CircleGeometry(GLASS.r - 0.004, 60), glassMaterial([0.55, 0.85, 1], { alpha: 0.13, glow: ripple }));
  film.position.copy(V(GLASS.x, GLASS.y, GLASS.z));
  film.renderOrder = 7;

  // ── La Reine de cœur, au balcon de cartes
  const queen = stage.group(V(QUEEN.x, QUEEN.y, 0.036)), black = paint('#1d1a20', 0.4), scarlet = paint('#a8242e', 0.35), skin = paint('#e6b48e', 0.5), ermine = paint('#f4eddc', 0.7);
  const gown = cloth(1024, 512, (q, W, H) => { for (let i = 0; i < 12; i++) { q.fillStyle = ['#a8242e', '#1d1a20', '#d9a03c', '#1d1a20'][i % 4]; q.fillRect((i * W) / 12, 0, W / 12 + 1, H); if (i % 4 === 0) for (let j = 0; j < 4; j++) { q.fillStyle = '#f2d9a0'; q.save(); q.translate((i + 0.5) * (W / 12), H * (0.16 + j * 0.23)); q.scale(1, -1); heart(q, 0, 0, 24 - 3 * j); q.restore(); } } q.fillStyle = '#f4eddc'; q.fillRect(0, 0, W, 44); q.fillStyle = INK; for (let i = 0; i < 40; i++) q.fillRect(i * 26, 14, 6, 16); });
  stage.add(new THREE.LatheGeometry([[0.047, 0], [0.0455, 0.012], [0.038, 0.034], [0.0265, 0.058], [0.0165, 0.076]].map(([a, b]) => new THREE.Vector2(a, b)), 60), stage.mat('#fff', { rough: 0.45, map: gown }), queen);
  const bust = stage.group(P3(0, 0.074, 0), queen);
  stage.add(lathe([[0.0165, 0], [0.0205, 0.012], [0.0212, 0.022], [0.0155, 0.031], [0.0075, 0.0345]], 40), scarlet, bust);
  stage.add(lathe([[0.0205, 0.0215], [0.0232, 0.0265], [0.0175, 0.0335], [0.009, 0.0365]], 40), ermine, bust);
  stage.add(fuse(...[0.006, 0.012, 0.018].map((y) => ball(0, y, 0.0195 + 0.001 * Math.sin(y * 200), 0.0018, 1, 1, 0.7, 12))), gold, bust);
  const face_ = stage.group(P3(0, 0.0365, 0), bust);
  stage.add(fuse(ball(0, 0.0155, 0, 0.0165, 1, 1.08, 0.94, 36), ball(0, 0.0128, 0.0155, 0.0036, 0.9, 1.1, 1.1, 16), ball(0, 0.0032, 0.0085, 0.0082, 1.15, 0.7, 0.8, 20)), skin, face_);
  for (const x of [-1, 1]) { stage.add(ball(x * 0.0085, 0.0098, 0.0118, 0.0036, 1, 0.9, 0.5, 14), paint('#cf6a5a', 0.5), face_); stage.add(ball(x * 0.0058, 0.0195, 0.0138, 0.0027, 1.15, 0.85, 0.6, 16), ermine, face_); stage.add(ball(x * 0.0052, 0.0192, 0.0155, 0.0012, 1, 1, 1, 10), ink, face_); stage.add(bend([[x * 0.0022, 0.0222, 0.0158], [x * 0.0062, 0.0252, 0.0146], [x * 0.0105, 0.0255, 0.0118]], 0.0011, { sides: 8 }), ink, face_); stage.add(fuse(ball(x * 0.0178, 0.0165, -0.002, 0.0072, 0.75, 1.3, 1, 18), ball(x * 0.018, 0.0052, -0.001, 0.0058, 0.8, 1, 1, 16)), black, face_); }
  const mouth = stage.group(P3(0, 0.0066, 0.0138), face_);
  stage.add(ball(0, 0, 0, 0.0036, 1.25, 1, 0.5, 18), paint('#5a0c14', 0.3), mouth);
  stage.add(new THREE.TorusGeometry(0.0038, 0.0009, 8, 22).scale(1.2, 1, 0.8).translate(0, 0, 0.0008), scarlet, mouth);
  stage.add(lathe([[0.0118, 0.0285], [0.0125, 0.0302], [0.0118, 0.0325]], 40), gold, face_);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.2832, c = Math.cos(a), s = Math.sin(a); stage.add(rod([0.0118 * c, 0.032, 0.0118 * s], [0.0142 * c, 0.0425, 0.0142 * s], 0.0022, 0.0005, 6), gold, face_); stage.add(ball(0.0143 * c, 0.0434, 0.0143 * s, 0.0017, 1, 1, 1, 10), i % 3 ? ermine : scarlet, face_); }
  const limbs = [-1, 1].map((x) => { const a = stage.group(P3(x * 0.0205, 0.0245, 0.002), bust); stage.add(rod([0, 0, 0], [x * 0.0075, -0.013, 0.007], 0.0068, 0.0056, 18), x < 0 ? scarlet : black, a); stage.add(rod([x * 0.0075, -0.013, 0.007], [x * 0.003, -0.012, 0.0235], 0.0052, 0.004, 18), x < 0 ? black : scarlet, a); stage.add(ringAt(x * 0.0032, -0.012, 0.0232, 0.0042, 0.0013, 0, 20), ermine, a); stage.add(ball(x * 0.0024, -0.0118, 0.0262, 0.0036, 1, 0.9, 1.1, 16), skin, a); return a; });
  stage.add(rod([-0.0022, -0.0115, 0.0285], [-0.002, -0.0105, 0.0365], 0.0014, 0.0011, 9), skin, limbs[0]);
  stage.add(fuse(rod([0.0024, -0.032, 0.0275], [0.0024, 0.02, 0.0245], 0.0013), ball(0.0024, 0.0225, 0.0243, 0.0036, 1, 1, 0.6, 14)), gold, limbs[1]);
  // Une garde de grandes cartes en éventail derrière elle.
  for (let i = -2; i <= 2; i++) { const map = cloth(256, 372, (q, W, H) => { q.fillStyle = '#f7ecd2'; q.fillRect(0, 0, W, H); q.strokeStyle = i % 2 ? INK : RED; q.lineWidth = 8; q.strokeRect(12, 12, W - 24, H - 24); suit(q, (i + 4) % 4, W / 2, H * 0.3, 62); for (let j = 0; j < 14; j++) { q.lineWidth = 1.5; q.strokeStyle = 'rgba(35,26,20,.35)'; q.beginPath(); q.moveTo(20, 30 + j * 24); q.lineTo(W - 20, 40 + j * 24); q.stroke(); } }), g = stage.group(V(QUEEN.x + i * 0.0085, QUEEN.y + 0.062 + 0.004 * i, 0.03)); g.rotation.z = -i * 0.24; stage.add(new THREE.BoxGeometry(0.066, 0.096, 0.0015).translate(0, 0.108, -0.001), ermine, g); stage.add(new THREE.PlaneGeometry(0.0655, 0.0955).translate(0, 0.108, 0), stage.mat('#fff', { rough: 0.35, map }), g); }

  // ── Le Lapin, qui regarde l'heure ; la chenille, qui fume
  const herald = stage.group(V(RABBIT.x, RABBIT.y, 0.036)), rab = hare(stage, herald, 2.55);
  const M_ = MUSHROOM, grub = stage.group(V(M_.x, M_.y - 0.006, 0.1345)), green = paint('#5b8a78', 0.45), pale = paint('#9cc0a0', 0.5);
  const path = (u) => [0.034 - 0.07 * u + 0.016 * Math.sin(u * 5), 0.007 + 0.046 * Math.max(0, u - 0.48) ** 1.25 * 1.9, 0.006 * Math.cos(u * 5)];
  const segs = Array.from({ length: 11 }, (_, i) => { const u = i / 10, g = stage.group(P3(...path(u)), grub); stage.add(ball(0, 0, 0, 0.0074 + 0.002 * Math.sin(u * 3.1), 0.85, 1, 1, 20), i % 2 ? pale : green, g); if (i > 1) for (const z of [-1, 1]) stage.add(ball(0.0005, -0.004, z * 0.0072, 0.0016, 1, 1, 1, 8), pale, g); return g; });
  const wise = segs.at(-1);
  stage.add(ball(-0.002, 0.0105, 0.0015, 0.0088, 1, 1.02, 0.95, 24), pale, wise);
  for (const x of [-1, 1]) { stage.add(ball(-0.002 + x * 0.0036, 0.0125, 0.0088, 0.0017, 1, 0.75, 0.7, 12), ink, wise); stage.add(bend([[-0.002 + x * 0.003, 0.0185, 0], [-0.002 + x * 0.0065, 0.0255, 0.001], [-0.002 + x * 0.0095, 0.0265, 0.003]], 0.0007, { sides: 6 }), green, wise); }
  // Narguilé : flacon de verre, fourneau qui rougeoie, tuyau.
  const pipe = stage.group(V(M_.x + 0.034, M_.y - 0.024, 0.128));
  stage.add(lathe([[0.0062, 0.018], [0.0032, 0.021], [0.0024, 0.036], [0.0052, 0.038], [0.0046, 0.0425]], 24), gold, pipe);
  stage.add(lathe([[0.004, 0], [0.0088, 0.0035], [0.0098, 0.0095], [0.006, 0.0165], [0.0045, 0.0185]], 32), blue, pipe);
  const ember = stage.lamp(ball(0, 0.0428, 0, 0.0036, 1, 0.55, 1, 14), [1, 0.28, 0.05], pipe, 0.7).level;
  stage.add(bend([[0.0045, 0.022, 0.002], [0.012, 0.012, 0.012], [-0.004, 0.006, 0.022], [-0.03, 0.02, 0.021], [-0.058, 0.043, 0.024], [-0.068, 0.046, 0.026]], 0.0011, { sides: 7 }), scarlet, pipe);
  const fog = uniform(0.5), rings = Array.from({ length: 4 }, () => { const m = stage.add(new THREE.TorusGeometry(0.008, 0.0021, 10, 30), glassMaterial([0.95, 0.92, 0.85], { alpha: 0.22, glow: fog })); m.renderOrder = 8; return m; });

  let tilt = 0;
  return (game, dt) => {
    const now = stage.time, on = game.tilted ? 0 : 1, nested = !!game.nested;
    open(game, dt); light(game, dt); choose(game, dt);
    print.heat.value = 0.35 + 0.25 * (game.panels ?? 0) + 0.1 * Math.sin(now * 2.2);
    sky.level.value = 0.1 + 0.55 * on;
    // Table et tasses : elles tournent sur elles-mêmes, tintent au choc, se penchent pour verser.
    table.rotation.y = tea.angle;
    cups.forEach(({ c, g, bowl, brew }, i) => {
      const [x, y] = tea.spot(i), k = stage.shake.spring(c, 11, 0.12);
      c.tip *= Math.exp(-dt * 3);
      g.position.copy(V(x, y, 0.0004));
      g.rotation.y = nested ? now * 0.7 + i * 2.1 : tea.angle * 1.7 + i * 2.1;
      if (c.fire > 0.85 && !c.rung) k.kick(0.16);
      c.rung = c.fire > 0.85;
      // Penchée vers le joueur : l'axe du monde, ramené dans le repère de la tasse qui tourne.
      const lean = 0.5 * c.tip + k.x * 0.55, a = g.rotation.y;
      bowl.rotation.set(lean * Math.cos(a), 0, lean * Math.sin(a));
      brew.mesh.visible = !c.ball;
      brew.level.value = on * (0.1 + 0.05 * Math.sin(now * 3 + i) + (game.lockLit && Math.floor(now * 5) % 3 === i ? 0.5 : 0));
    });
    tilt += (tea.tilt - tilt) * (1 - Math.exp(-dt * 14));
    body.rotation.x = 0.42 * tilt + 0.012 * Math.sin(now * 9) * (tea.queue.length ? 1 : 0);
    // Le chat : `fade` de 0 à 4.
    const gone = nested ? (game.phase === 2 ? 22 : 0) : [0, 5, 11, 17.5, 30][game.fade ?? 0];
    for (const p of pieces) { const goal = p.order < gone ? 0 : 1; p.k += (goal - p.k) * (1 - Math.exp(-dt * 5)); p.g.visible = p.k > 0.02; p.g.scale.setScalar(p.k); }
    const m = stage.ease('mask', gone > 20 ? 0 : 1, 4); mask.visible = m > 0.02; mask.scale.setScalar(Math.max(0.01, m));
    const alone = 1 - m, b = game.playing.find((o) => !o.held);
    head.rotation.y = stage.ease('gaze', b ? Math.max(-0.7, Math.min(0.7, (b.x - BRANCH.x) * 2.4)) : 0.4 * Math.sin(now * 0.5), 3);
    head.rotation.x = 0.36 + (b ? 0.12 * Math.max(-1, Math.min(1, (0.6 - b.y) * 2)) : 0); head.rotation.z = 0.1 * Math.sin(now * 0.8);
    const wink = (now % 5.3) < 0.14 ? 0.05 : 1;
    eyes.forEach((e, i) => (e.value = on * wink * ((i && game.now < game.burst ? 0 : 0.42) + 0.5 * alone * (0.7 + 0.3 * Math.sin(now * 2)))));
    smile.value = on * (0.3 + 0.75 * alone * (0.8 + 0.2 * Math.sin(now * 3)) + (game.wanted('chat') ? 0.25 + 0.25 * Math.sin(now * 6) : 0));
    pieces.slice(NS, NS + 9).forEach((p, i) => (p.g.rotation.z = 0.02 * i * Math.sin(now * 1.4 - i * 0.3)));
    // Cartes : au pas ; abattues, elles tombent à la renverse.
    for (const { s, g } of squad) {
      g.visible = s.front || s.fall < 0.99;
      g.position.copy(V(s.x, s.y, s.front ? 0.0012 + 0.0016 * Math.abs(Math.sin(now * 7 * t.guard.pace + s.index)) * (s.down ? 0 : 1) : -0.045));
      const edge = Math.min(s.at, (s.box ? 1 : 1) * Math.max(0, 0.102 - s.at));
      g.scale.setScalar(Math.max(0.05, Math.min(1, 0.2 + edge * 55)));
      g.rotation.set(-1.5 * s.fall, 0, 0.07 * Math.sin(now * 7 * t.guard.pace + s.index) * (1 - s.fall));
    }
    for (const r of stage.roses ?? []) { const red = nested ? (game.now < (game.flash.get('rose') ?? -1)) : game.painted?.has(r.n); r.red.visible = !!red; r.white.visible = !red; }
    // La montre : couchée dans l'émail, ou dressée devant la bille ; au repos, elle marque les secondes, à rebours.
    hand.rotation.y = M.out || M.rise > 0 ? M.hand.angle : (M.hand.angle += dt * 0.12);
    hand.position.y = -0.0062 + 0.0205 * M.rise;
    hand.scale.y = 1 + 1.4 * M.rise;
    hand.visible = !nested || !game.open;
    const near = game.playing.some((o) => o.track === t.ramps.miroir && Math.abs(o.y - GLASS.y) < 0.03 && o.x < AXIS);
    ripple.value += ((near ? 1.6 : on * (game.wanted('miroir') ? 0.35 + 0.2 * Math.sin(now * 5) : 0.12 + 0.03 * Math.sin(now * 1.7))) - ripple.value) * (1 - Math.exp(-dt * (near ? 30 : 3)));
    film.scale.set(1 + 0.004 * Math.sin(now * 9) * ripple.value, 1, 1);
    // La Reine : le doigt levé ; elle hurle quand on touche ses cartes, ou en gardien.
    const cross = stage.ease('rage', game.over || !on ? 0 : game.now < (game.fury ?? 0) || game.mode?.scene === 'reine' ? 1 : game.now < (game.flash.get('carte') ?? -1) + 0.6 ? 0.8 : game.multi ? 0.6 : 0.12, 6);
    limbs[0].rotation.x = -0.35 - 0.95 * cross + 0.22 * cross * Math.sin(now * 13); limbs[1].rotation.x = -0.15 - 0.3 * cross * Math.abs(Math.sin(now * 6));
    mouth.scale.set(1, 0.35 + cross * (0.9 + 0.5 * Math.sin(now * 17)), 1);
    face_.rotation.set(0.08 - 0.1 * cross, 0.25 * Math.sin(now * 0.7) - 0.25 + 0.1 * cross * Math.sin(now * 21), 0.04 * cross * Math.sin(now * 19));
    queen.position.y = 0.036 + 0.004 * cross * Math.abs(Math.sin(now * 8));
    // Lapin : il consulte sa montre, tape du pied, sursaute au but.
    const hurry = game.mode || game.gear_?.on ? 1 : 0;
    rab.arms[1].rotation.x = -0.55 - 0.35 * Math.sin(now * (1.2 + 2 * hurry)); rab.head.rotation.x = 0.18 + 0.12 * Math.sin(now * (1.2 + 2 * hurry)); rab.head.rotation.y = 0.35 * Math.sin(now * 0.45);
    rab.ears.forEach((e, i) => (e.rotation.x = -0.12 + 0.12 * Math.sin(now * 2.2 + i))); herald.position.y = 0.036 + 0.01 * hurry * Math.abs(Math.sin(now * 5));
    segs.forEach((g, i) => { const [x, y, z] = path(i / 10); g.position.set(x, y + 0.0012 * Math.sin(now * 1.6 - i * 0.7), z); });
    ember.value = on * (0.45 + 0.5 * Math.max(0, Math.sin(now * 0.8)));
    rings.forEach((r, i) => { const u = (now * 0.16 + i / 4) % 1; r.position.copy(V(M_.x - 0.03 + 0.05 * u + 0.006 * Math.sin(u * 9 + i), M_.y - 0.02, 0.2 + 0.075 * u)); r.scale.setScalar(0.45 + 1.5 * u); r.rotation.set(1.25, 0.3 * Math.sin(i + u * 3), 0); r.visible = on && u < 0.93; });
    fog.value = 0.28;
  };
}
/** Aiguille ajourée, pointe en pique, couchée à plat le long de +x. */
function standingHand() {
  const o = [[-0.013, -0.0026], [-0.007, -0.0016], [0.018, -0.0013], [0.022, -0.0042], [0.027, -0.0052], [0.031, -0.003], [0.0432, 0], [0.031, 0.003], [0.027, 0.0052], [0.022, 0.0042], [0.018, 0.0013], [-0.007, 0.0016], [-0.013, 0.0026]];
  return standing(o.map(([x, z]) => [AXIS + x, z]), 0, 0.0034, { bevel: 0.0007 }).rotateX(-Math.PI / 2).translate(0, 0.0063, 0);
}
