// Pièces mobiles du quai : porte et molette du coffre, tambour de l'hôtel, rame, projecteur, revolver, enseignes, caisses.
import * as THREE from 'three/webgpu';
import { uniform } from 'three/tsl';
import { AXIS, LANE, LEFT, X } from '../../kit/cabinet.js';
import { beamMaterial, glassMaterial, poolMaterial } from '../../view/materials.js';
import { V, ball3, box, cyl, fuse, hoop, plate, slab, tube, turned } from '../../view/geo.js';
import { signs } from '../../view/bonus.js';
import { hatchway, markers, printed } from '../../view/window.js';
import { FONT, manhole } from './art.js';
import { REVOLVER } from './look.js';
import { BUREAU, DRUM, HOURS, PLAQUE, SAFE, TOWER } from './plan.js';

const O = AXIS, TAU = Math.PI * 2;
const drawn = (stage, W, H, draw, o = {}) => {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  draw(c.getContext('2d'), W, H);
  return stage.mat('#ffffff', { rough: 0.35, ...o, map: Object.assign(new THREE.CanvasTexture(c), { colorSpace: THREE.SRGBColorSpace, anisotropy: 8 }) });
};

/** La fenêtre du témoin, et le téléphone mural. */
export function face(stage, g, s) {
  const w = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]);
  if (s.name === 'temoin') {
    stage.add(slab(w + 0.003, 0.03, 0.004).translate(0, 0.0015, -0.0005), stage.mat('#2a2d33', { rough: 0.4 }), g);
    const p = stage.panel(w - 0.002, 0.024, (c, W, H) => {
      c.fillStyle = '#eef2fb'; c.fillRect(0, 0, W, H);
      const q = c.createRadialGradient(W * 0.5, H * 0.45, 4, W * 0.5, H * 0.5, H * 0.75); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(1, 'rgba(120,128,142,1)'); c.fillStyle = q; c.fillRect(0, 0, W, H);
      c.fillStyle = '#08090b'; c.beginPath(); c.arc(W * 0.52, H * 0.5, H * 0.15, 0, 7); c.fill(); c.beginPath(); c.ellipse(W * 0.52, H * 1.02, H * 0.3, H * 0.4, 0, 0, 7); c.fill();
      for (let i = 0; i < 9; i++) c.fillRect(0, (i * H) / 9, W, H * 0.045);
      c.fillRect(W * 0.47, 0, W * 0.05, H); c.strokeStyle = '#08090b'; c.lineWidth = W * 0.06; c.strokeRect(0, 0, W, H);
    }, { px: 220, parent: g, level: 0.9 });
    p.mesh.position.set(0, 0.0012, 0.0019);
    stage.witness = p.level;
    return true;
  }
  if (s.name !== 'telephone') return false;
  const black = stage.mat('#0c0d10', { rough: 0.16 }), silver = stage.steel;
  stage.add(slab(w, 0.028, 0.003), silver, g);
  stage.add(slab(w - 0.004, 0.024, 0.0035).translate(0, 0, 0.0008), black, g);
  stage.add(turned([[0.0082, 0], [0.0082, 0.0022], [0.0062, 0.0032], [0, 0.0032]], null, 32).rotateX(Math.PI / 2).translate(0.004, -0.0005, 0.0024), silver, g);
  for (let i = 0; i < 9; i++) { const a = 0.6 + i * 0.58; stage.add(new THREE.CylinderGeometry(0.0011, 0.0011, 0.0006, 10).rotateX(Math.PI / 2).translate(0.004 + 0.0052 * Math.cos(a), -0.0005 + 0.0052 * Math.sin(a), 0.0057), black, g); }
  const hand = (stage.handset = stage.group(new THREE.Vector3(-0.0115, 0, 0.0048), g));
  stage.add(tube([[O, 0, -0.0095], [O, -0.0026, -0.006], [O, -0.0026, 0.006], [O, 0, 0.0095]], 0.0019, { step: 0.0015, sides: 10 }), black, hand);
  for (const q of [-1, 1]) stage.add(new THREE.CylinderGeometry(0.0033, 0.0027, 0.0036, 18).rotateX(Math.PI / 2).translate(0, q * 0.0098, -0.0004), black, hand);
  stage.ring = stage.lamp(new THREE.SphereGeometry(0.0021, 14, 10).translate(0.0148, 0.0095, 0.0034), [1, 0.08, 0.05], g, 0.05).level;
  return true;
}
/** Caisses de bois gris, cerclées, au pochoir. */
export function dropFace(stage, g, s, w) {
  const plank = stage.mat('#8d9096', { rough: 0.75 }), iron = stage.mat('#2b2e34', { metal: true, rough: 0.4 });
  stage.add(slab(w - 0.002, 0.027, 0.0125).translate(0, 0.0138, -0.0052), plank, g);
  const skin = drawn(stage, 256, 220, (c, W, H) => {
    let q = 5 + s.index * 31; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 4; i++) { const v = 150 + 40 * r(); c.fillStyle = `rgb(${v},${v + 1},${v + 4})`; c.fillRect(0, (i * H) / 4, W, H / 4 - 3); for (let j = 0; j < 26; j++) { c.fillStyle = `rgba(20,22,26,${0.05 + 0.13 * r()})`; c.fillRect(r() * W, (i * H) / 4 + (r() * H) / 4, 30 + r() * 110, 1.4); } c.fillStyle = '#17191d'; c.fillRect(0, ((i + 1) * H) / 4 - 3, W, 3); }
    c.fillStyle = '#24272d'; c.fillRect(0, 0, 26, H); c.fillRect(W - 26, 0, 26, H);
    c.fillStyle = '#c9ced6'; for (const x of [13, W - 13]) for (const y of [24, H / 2, H - 24]) { c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); }
    c.fillStyle = '#0c0d10'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${s.index === 1 ? 104 : 46}px ${FONT}`; c.fillText(['RHUM', '13', 'BIJOUX'][s.index], W / 2, H / 2 + 4, W - 66);
  }, { rough: 0.7 });
  stage.add(new THREE.PlaneGeometry(w - 0.003, 0.0255).translate(0, 0.0138, 0.0013), skin, g);
  for (const x of [-1, 1]) stage.add(slab(0.0018, 0.0275, 0.0132).translate(x * (w / 2 - 0.0035), 0.0139, -0.0052), iron, g);
  return true;
}

/** Le ciel du port, éclairé par transparence. */
function heaven(c, W, H) {
  const s = c.createLinearGradient(0, 0, 0, H);
  for (const [t, k] of [[0, '#08090c'], [0.45, '#24272e'], [0.8, '#7b818d'], [1, '#c6ccd8']]) s.addColorStop(t, k);
  c.fillStyle = s; c.fillRect(0, 0, W, H);
  let q = 19; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  const glow = (x, y, d, k) => { const g = c.createRadialGradient(x, y, 0, x, y, d); g.addColorStop(0, k); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); };
  glow(W * 0.47, H * 0.36, H * 1.1, 'rgba(235,240,252,.5)');
  c.fillStyle = '#f6f8fd'; c.beginPath(); c.arc(W * 0.47, H * 0.36, H * 0.17, 0, 7); c.fill();
  c.fillStyle = 'rgba(150,156,168,.35)'; for (const [x, y, d] of [[-0.05, -0.04, 0.045], [0.05, 0.03, 0.06], [-0.02, 0.08, 0.03]]) { c.beginPath(); c.arc(W * 0.47 + x * H, H * 0.36 + y * H, d * H, 0, 7); c.fill(); }
  for (let i = 0; i < 26; i++) { const x = r() * W, y = H * (0.16 + 0.5 * r()), l = W * (0.08 + 0.17 * r()), v = 30 + 150 * r() | 0; c.fillStyle = `rgba(${v},${v + 3},${v + 10},.16)`; c.beginPath(); c.ellipse(x, y, l, H * 0.026, 0, 0, 7); c.fill(); }
  // Ville : trois rangs de tours, de la brume au noir.
  for (const [n, base, v] of [[40, 0.5, 104], [30, 0.36, 58], [22, 0.24, 20]]) for (let i = 0; i < n; i++) {
    const w = (W / n) * (0.7 + 0.9 * r()), h = H * (base * (0.5 + 0.8 * r())), x = (i * W) / n;
    c.fillStyle = `rgb(${v},${v + 2},${v + 7})`; c.fillRect(x, H - h, w, h);
    if (r() > 0.6) { c.fillRect(x + w * 0.3, H - h - H * 0.05, w * 0.4, H * 0.06); c.fillRect(x + w * 0.49, H - h - H * 0.13, 2, H * 0.1); }
    c.fillStyle = `rgba(246,249,255,${0.45 + 0.4 * r()})`; for (let a = 4; a < w - 5; a += 8) for (let b = 7; b < h - 6; b += 11) if (r() > 0.77) c.fillRect(x + a, H - h + b, 3.4, 5);
  }
  c.strokeStyle = 'rgba(245,248,255,.13)'; c.lineWidth = 1; for (let i = 0; i < 420; i++) { const x = r() * W, y = r() * H, l = 12 + 26 * r(); c.beginPath(); c.moveTo(x, y); c.lineTo(x - l * 0.22, y + l); c.stroke(); }
}
const neon = (text, { flip = 0, size = 0.74 } = {}) => (c, W, H) => {
  c.fillStyle = '#060506'; c.fillRect(0, 0, W, H);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = c.lineCap = 'round'; c.font = `bold ${H * size}px ${FONT}`;
  for (const [w, k, b] of [[H * 0.1, 'rgba(255,24,16,.55)', H * 0.22], [H * 0.055, '#ff2a1c', H * 0.1], [H * 0.02, '#ffd9d2', 0]]) { c.shadowColor = '#ff1c10'; c.shadowBlur = b; c.strokeStyle = k; c.lineWidth = w; c.strokeText(text, W / 2, H * 0.54 + flip, W * 0.88); }
  c.shadowBlur = 0;
};

/** Repères : [tir, x, y, , hauteur]. */
const MARKS = [['orbite-g', 0.034, 0.672], ['metro', X(-0.157), 0.634], ['tambour', DRUM.x, 0.7], ['passe', X(-0.0465), 0.7], ['coffre', SAFE.x, 0.69], ['molette', SAFE.x, 0.69], ['echelle', X(0.073), 0.634], ['bureau', BUREAU.x, 0.69], ['temoin', X(0.208), 0.655], ['orbite-d', 0.5265, 0.672], ['caisse', 0.5265, 0.508], ['telephone', 0.0345, 0.51], ['tourniquet', 0.034, 0.745], ['projecteur', AXIS, 0.68]];

export function live(stage) {
  const { steel, dark } = stage, t = stage.table;
  // Pas de laiton sur ce quai.
  stage.scene.traverse((o) => { if (o.material === stage.brass) o.material = steel; });
  stage.brass = steel;
  const paint = (c, rough = 0.18) => stage.mat(c, { rough }), metal = (c, rough = 0.24) => stage.mat(c, { metal: true, rough });
  const black = paint('#0c0d10'), pearl = paint('#d9dce1'), gun = metal('#5a6069'), silver = metal('#c3c8cf'), lip = paint('#a80f18');
  const w = LANE.right - LEFT - 0.004, sky = stage.panel(w, 0.25, heaven, { px: 1500, level: 0.75 });
  sky.mesh.position.copy(V(LEFT + 0.002 + w / 2, 1.4325, 0.161));

  // Tablier : cartouche émaillé noir par-dessus la tôle grise.
  const plaque = stage.panel(0.2, 0.05, (c, W, H) => {
    c.fillStyle = '#0b0c0f'; c.fillRect(0, 0, W, H); c.strokeStyle = '#d5d9e0'; c.lineWidth = 7; c.strokeRect(16, 16, W - 32, H - 32); c.lineWidth = 2.5; c.strokeRect(32, 32, W - 64, H - 64);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#eef0f4'; c.font = `bold 128px ${FONT}`; c.fillText('QUAI NUMÉRO', W * 0.43, H * 0.43, W * 0.6); c.fillStyle = '#e0202a'; c.font = `bold 236px ${FONT}`; c.fillText('13', W * 0.835, H * 0.52);
    c.fillStyle = '#9aa1ac'; c.font = `52px ${FONT}`; c.fillText('LA NUIT, TOUS LES CHAPEAUX SONT GRIS', W * 0.43, H * 0.73, W * 0.62);
  }, { px: 1600, level: 0.5 });
  plaque.mesh.visible = !stage.theme.apronInk; // le tablier imprimé porte déjà le titre
  plaque.mesh.rotation.x = -Math.PI / 2;
  plaque.mesh.position.copy(V(AXIS - 0.002, 0.0035, 0.0396));

  // Enseigne de l'hôtel, numéro du quai sur le toit de l'entrepôt.
  const hotel = stage.panel(0.066, 0.0235, neon('HÔTEL'), { px: 640, level: 1.3 });
  hotel.mesh.position.copy(V(DRUM.x, DRUM.y + DRUM.r + 0.0155, 0.06275));
  const digit = (pts) => tube(pts.map(([x, z]) => [O + x, 0, z]), 0.0021, { step: 0.0015, sides: 9 });
  const number = stage.group(V(X(-0.18), 1.268, 0.136));
  const thirteen = stage.lamp(fuse(digit([[-0.024, 0.03], [-0.017, 0.037], [-0.017, 0]]), digit([[-0.004, 0.034], [0.004, 0.038], [0.013, 0.036], [0.0165, 0.029], [0.012, 0.0215], [0.004, 0.0195]]), digit([[0.004, 0.0195], [0.0135, 0.018], [0.0185, 0.01], [0.014, 0.002], [0.004, -0.0005], [-0.005, 0.004]])), [0.8, 0.012, 0.01], number, 0.8).level;
  stage.add(fuse(tube([[O - 0.031, 0.004, -0.006], [O + 0.026, 0.004, -0.006]], 0.0014, { sides: 7 }), ...[-0.027, 0, 0.022].map((x) => tube([[O + x, 0.004, -0.03], [O + x, 0.004, 0.036]], 0.0012, { sides: 7 }))), gun, number);

  // Porte à tambour : trois vantaux vitrés.
  const door = stage.group(V(DRUM.x, DRUM.y)), pane = glassMaterial([0.8, 0.86, 0.95], { alpha: 0.2 });
  for (let i = 0; i < 3; i++) {
    const g = stage.group(new THREE.Vector3(), door);
    g.rotation.y = (i * TAU) / 3;
    const a = O + 0.004, b = O + DRUM.arm;
    stage.add(fuse(tube([[a, 0, 0.0025], [b, 0, 0.0025], [b, 0, 0.0305], [a, 0, 0.0305]], 0.0014, { sides: 8, closed: true }), tube([[a, 0, 0.013], [b, 0, 0.013]], 0.0011, { sides: 7 }), tube([[b - 0.006, 0.0022, 0.0105], [b - 0.006, 0.0022, 0.021]], 0.0011, { sides: 7 })), silver, g);
    const q = stage.add(new THREE.PlaneGeometry(DRUM.arm - 0.005, 0.0275).translate((DRUM.arm + 0.004) / 2, 0.0165, 0), pane.material ?? pane, g);
    q.renderOrder = 6;
  }
  stage.add(new THREE.CylinderGeometry(0.0042, 0.0042, 0.031, 20).translate(0, 0.0165, 0), gun, door);

  // Porte du coffre : elle monte entre ses crémaillères. Volant à cinq branches, disque gradué, repère rouge.
  const S = SAFE, vault = stage.group(V(S.x, S.front, 0));
  stage.add(slab(0.0655, 0.0845, 0.0075).translate(0, 0.0445, -0.0036), black, vault);
  stage.add(fuse(...[[0.0585, 0.0775]].map(([a, b]) => tube([[O - a / 2, -0.0007, 0.0445 - b / 2], [O + a / 2, -0.0007, 0.0445 - b / 2], [O + a / 2, -0.0007, 0.0445 + b / 2], [O - a / 2, -0.0007, 0.0445 + b / 2]], 0.0008, { sides: 7, closed: true })), ...[[-1, 0], [1, 0], [-1, 1], [1, 1]].map(([x, z]) => ball3(O + x * 0.0245, -0.0008, z ? 0.0785 : 0.0105, 0.0022, { n: 14 }))), silver, vault);
  const dialAt = stage.group(new THREE.Vector3(0, 0.051, 0.0006), vault), dial = stage.group(new THREE.Vector3(), dialAt);
  stage.add(turned([[0.0268, 0], [0.0268, 0.0024], [0.0252, 0.0032], [0.0245, 0.0032]], null, 60).rotateX(Math.PI / 2), silver, dialAt);
  const scale = drawn(stage, 1024, 1024, (c, W) => {
    c.fillStyle = '#e4e7ec'; c.fillRect(0, 0, W, W); c.translate(W / 2, W / 2); c.fillStyle = '#0a0b0d'; c.beginPath(); c.arc(0, 0, W * 0.285, 0, 7); c.fill();
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = '#0a0b0d';
    for (let i = 0; i < 60; i++) { c.save(); c.rotate((i * TAU) / 60); c.lineWidth = i % 5 ? 4 : 11; c.beginPath(); c.moveTo(0, -W * 0.485); c.lineTo(0, -W * (i % 5 ? 0.465 : 0.45)); c.stroke(); if (i % 5 === 0) { c.fillStyle = '#0a0b0d'; c.font = `bold 92px ${FONT}`; c.fillText(String(i / 5 || 12), 0, -W * 0.375); } c.restore(); }
  }, { rough: 0.25 });
  stage.add(new THREE.CircleGeometry(0.0246, 60).translate(0, 0, 0.0026), scale, dial);
  stage.add(fuse(...Array.from({ length: 5 }, (_, i) => { const a = (i * TAU) / 5 + 0.3; return fuse(tube([[O, -0.0045, 0], [O + 0.0135 * Math.cos(a), -0.0085, 0.0135 * Math.sin(a)]], 0.0014, { sides: 8 }), ball3(O + 0.0145 * Math.cos(a), -0.0088, 0.0145 * Math.sin(a), 0.0027, { n: 14 })); }), turned([[0.0075, 0.0026], [0.0075, 0.0072], [0.0052, 0.0098], [0, 0.0104]], null, 30).rotateX(Math.PI / 2)), silver, dial);
  const mark = stage.group(new THREE.Vector3(), dial), goal = stage.lamp(new THREE.CircleGeometry(0.0032, 24).translate(0, 0.0212, 0.0032), [1, 0.05, 0.035], mark, 0).level;
  const pointer = stage.lamp(new THREE.ConeGeometry(0.0031, 0.0075, 4).rotateX(Math.PI).translate(0, 0.0282, 0.0036), [1, 0.05, 0.035], dialAt, 0.7).level;
  const loot = stage.lamp(new THREE.PlaneGeometry(0.056, 0.03).translate(0, 0.0175, 0), [0.95, 0.97, 1], stage.group(V(S.x, S.back - 0.0025, 0)), 0).level;
  const cogs = [-1, 1].map((s) => { const g = stage.group(V(S.x + s * 0.0365, S.front - 0.0045, 0.096)); stage.add(new THREE.CylinderGeometry(0.0052, 0.0052, 0.0052, 24).rotateX(Math.PI / 2), silver, g); for (let i = 0; i < 10; i++) stage.add(slab(0.0019, 0.0026, 0.0052).translate(0, 0.0061, 0).rotateZ((i * TAU) / 10), silver, g); stage.add(slab(0.0085, 0.0018, 0.0058), dark, g); return g; });
  // Les trois chiffres, sur le toit : des tambours sous verre.
  let shown = '';
  const reel = (list) => (c, W, H) => { c.fillStyle = '#050506'; c.fillRect(0, 0, W, H); list.forEach((s, i) => { const x = (i * W) / 3 + W * 0.02, k = W / 3 - W * 0.04, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6f747e'); g.addColorStop(0.5, '#f4f6fa'); g.addColorStop(1, '#6f747e'); c.fillStyle = s ? g : '#1a1c21'; c.fillRect(x, H * 0.09, k, H * 0.82); c.fillStyle = s ? '#0a0b0d' : '#565b65'; c.font = `bold ${H * 0.66}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s || '–', x + k / 2, H * 0.54, k * 0.86); }); };
  const reels = stage.panel(0.063, 0.04, reel(['', '', '']), { px: 600, level: 0.75 });
  reels.mesh.rotation.x = -Math.PI / 2 + 0.16;
  reels.mesh.position.copy(V(S.x, 0.766, 0.1045));

  // Bureau : porte vitrée, et l'ombre du détective qui fait les cent pas.
  const B = BUREAU, glass = stage.panel(2 * B.half - 0.013, 0.0455, (c, W, H) => {
    const q = c.createRadialGradient(W * 0.5, H * 0.35, 8, W * 0.5, H * 0.5, W * 0.62); q.addColorStop(0, '#ffffff'); q.addColorStop(1, '#8b93a2'); c.fillStyle = q; c.fillRect(0, 0, W, H);
    c.fillStyle = '#0a0b0d'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${H * 0.2}px ${FONT}`; c.fillText('ENQUÊTES', W / 2, H * 0.36, W * 0.84); c.font = `${H * 0.13}px ${FONT}`; c.fillText('ET DISCRÉTION', W / 2, H * 0.58, W * 0.7); c.fillRect(W * 0.2, H * 0.7, W * 0.6, 3);
  }, { px: 512, level: 0.8 });
  glass.mesh.position.copy(V(B.x, B.back + 0.0004, 0.062));
  const shade = stage.group(V(B.x, B.back + 0.0001, 0.0395)), ghost = new THREE.Shape();
  [[-0.0085, 0], [-0.0088, 0.012], [-0.0035, 0.0165], [-0.0035, 0.0205], [-0.0085, 0.0215], [-0.0045, 0.0232], [-0.0038, 0.0292], [0.0034, 0.0295], [0.0044, 0.0232], [0.0088, 0.0222], [0.0038, 0.0205], [0.0036, 0.0165], [0.009, 0.012], [0.009, 0]].forEach(([x, y], i) => ghost[i ? 'lineTo' : 'moveTo'](x, y));
  const veil = new THREE.MeshBasicNodeMaterial({ color: 0x15181d, transparent: true, opacity: 0.62, depthWrite: false });
  stage.add(new THREE.ShapeGeometry(ghost), veil, shade).renderOrder = 4;

  // Revolver : canon vers le joueur, barillet à six chambres ; la chambre rouge est l'affaire à prendre.
  const R = REVOLVER, colt = stage.group(V(...R.muzzle, R.z)), body = stage.group(new THREE.Vector3(), colt);
  colt.rotation.y = R.turn;
  const rod = (a, b, r0, r1 = r0) => cyl(O + (a + b) / 2, 0, 0, r1, r0, Math.abs(b - a), { axis: 'x', n: 26 });
  stage.add(fuse(rod(-0.036, 0, 0.0052), rod(-0.0045, 0.0008, 0.0062), box(O - 0.036, -0.0016, -0.0095, O - 0.004, 0.0016, -0.004), box(O - 0.036, -0.001, 0.0048, O - 0.001, 0.001, 0.0066), box(O - 0.0022, -0.0008, 0.006, O + 0.0002, 0.0008, 0.0095), box(O - 0.068, -0.0032, 0.0098, O - 0.034, 0.0032, 0.0128), box(O - 0.068, -0.0032, -0.0128, O - 0.034, 0.0032, -0.0095), box(O - 0.0705, -0.0042, -0.0125, O - 0.0605, 0.0042, 0.0128)), silver, body);
  stage.add(cyl(O + 0.0009, 0, 0, 0.0034, 0.0034, 0.0006, { axis: 'x', n: 22 }), dark, body);
  stage.add(plate([[O - 0.066, -0.004], [O - 0.0885, -0.004], [O - 0.0885, 0.004], [O - 0.066, 0.004]], 0, 0.0245, { bevel: 0.0016 }).rotateZ(-0.62).translate(-0.0105, -0.052, 0), black, body);
  stage.add(hoop(O - 0.056, 0, -0.0165, 0.0072, 0.0012, 'y', { n: 28 }), silver, body);
  const hammer = stage.group(new THREE.Vector3(-0.068, 0.009, 0), body);
  stage.add(slab(0.0034, 0.0125, 0.003).translate(-0.0012, 0.005, 0), silver, hammer);
  const barrel = stage.group(new THREE.Vector3(-0.0475, 0, 0), body);
  stage.add(new THREE.CylinderGeometry(0.0122, 0.0122, 0.0215, 36).rotateZ(Math.PI / 2), metal('#8b929c', 0.18), barrel);
  const rounds = Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 2 - (i * TAU) / 6, p = [0.0079 * Math.sin(a), 0.0079 * Math.cos(a)]; stage.add(new THREE.CylinderGeometry(0.0033, 0.0033, 0.0006, 18).rotateZ(Math.PI / 2).translate(0.011, p[0], p[1]), dark, barrel); stage.add(new THREE.CapsuleGeometry(0.0021, 0.0085, 4, 10).rotateZ(Math.PI / 2).translate(-0.001, p[0] * 1.42, p[1] * 1.42), dark, barrel); return stage.lamp(new THREE.CylinderGeometry(0.0024, 0.0024, 0.0008, 16).rotateZ(Math.PI / 2).translate(0.0113, p[0], p[1]), i < 0 ? [1, 1, 1] : [1, 0.07, 0.045], barrel, 0).level; });
  const blast = uniform(0), flash = stage.add(new THREE.ConeGeometry(0.017, 0.06, 22, 1, true).rotateZ(Math.PI / 2).translate(0.031, 0, 0), beamMaterial(blast, [3, 2.8, 2.6]), colt);
  flash.renderOrder = 8;

  // La rame : une caisse noire à filet d'argent, toit ouvert au milieu, lampe de tête.
  const car = stage.group(new THREE.Vector3()), L = 0.027, D = 0.0168;
  stage.add(fuse(...[-1, 1].map((s) => box(O - L, s * D - 0.0011, -0.0035, O + L, s * D + 0.0011, 0.0105)), ...[-1, 1].map((s) => box(O + s * L - 0.0011, -D, -0.0035, O + s * L + 0.0011, D, 0.0085)), ...[-1, 1].map((s) => box(O - L - 0.001, s * 0.0142 - 0.0042, 0.0325, O + L + 0.001, s * 0.0142 + 0.0042, 0.0352))), black, car);
  stage.add(fuse(...[-1, 1].flatMap((s) => [-L, -L / 3, L / 3, L].map((x) => box(O + x - 0.0013, s * D - 0.0011, 0.01, O + x + 0.0013, s * D + 0.0011, 0.033))), ...[-1, 1].map((s) => box(O - L, s * (D + 0.0013) - 0.0004, 0.0068, O + L, s * (D + 0.0013) + 0.0004, 0.0084)), ...[-1, 1].flatMap((s) => [-1, 1].map((q) => cyl(O + q * 0.0155, s * 0.0128, -0.0036, 0.0046, 0.0046, 0.0022, { axis: 'y', n: 22 })))), silver, car);
  const windows = stage.lamp(fuse(...[-1, 1].map((s) => box(O - L + 0.002, s * 0.0106 - 0.0006, 0.0316, O + L - 0.002, s * 0.0106 + 0.0006, 0.0326))), [0.95, 0.97, 1], car, 0.9).level;
  const head = stage.lamp(fuse(cyl(O + L + 0.0016, 0, 0.0052, 0.0034, 0.0034, 0.0014, { axis: 'x', n: 20 })), [1, 1, 1], car, 0.6).level;
  const tail = stage.lamp(fuse(...[-1, 1].map((s) => ball3(O - L - 0.0014, s * 0.0122, 0.0045, 0.0018, { n: 12 }))), [1, 0.06, 0.04], car, 0.7).level;

  // Projecteur : la lyre pivote, le faisceau descend jusqu'à sa tache.
  const T = TOWER, lamp = stage.group(V(T.x, T.y, T.z)), yoke = stage.group(new THREE.Vector3(), lamp);
  stage.add(turned([[0.0055, -0.0175], [0.0055, -0.0145], [0, -0.0145]], null, 24), gun, lamp);
  stage.add(fuse(cyl(O, 0, 0, 0.0128, 0.0142, 0.024, { axis: 'y', n: 40 }), hoop(O, -0.0118, 0, 0.0142, 0.0017, 'y', { n: 40 }), cyl(O, 0.0145, 0, 0.0085, 0.0118, 0.006, { axis: 'y', n: 32 }), ...[-0.004, 0.002, 0.008].map((y) => hoop(O, y, 0, 0.0136, 0.0009, 'y', { n: 36 }))), black, yoke);
  const lens = stage.lamp(new THREE.CircleGeometry(0.0128, 40).translate(0, 0, 0.0125), [1, 1, 1], yoke, 1.4).level;
  const ray = uniform(0), cone = stage.add(new THREE.ConeGeometry(1, 1, 48, 1, true).translate(0, -0.5, 0), beamMaterial(ray, [0.86, 0.92, 1.05])), spot = uniform(0), pool = stage.add(new THREE.CircleGeometry(t.beam.r * 1.25, 48).rotateX(-Math.PI / 2), poolMaterial(spot, [1.1, 1.16, 1.3]));
  cone.renderOrder = 7; pool.renderOrder = 3;
  const down = new THREE.Vector3(0, -1, 0);

  const print = printed(stage, PLAQUE, 6, (d) => { d.disc(PLAQUE.x, PLAQUE.y, 0.06).fill('#0b0c0f'); manhole(d); }, ['#3a0406', '#ff2a1e']), open = hatchway(stage, PLAQUE, { need: 6, hub: 0.0125, mats: print.mats, rim: steel }), light = markers(stage, MARKS), fair = signs(stage);
  void pearl; void lip;

  return (game, dt) => {
    open(game, dt); light(game, dt); fair(game, dt);
    print.heat.value = 0.4 + 0.25 * game.panels + 0.12 * Math.sin(stage.time * 2.4);
    const now = stage.time, off = game.tilted ? 0 : 1, M = t.engine, g = game.now;
    sky.level.value = 0.08 + off * 0.72;
    plaque.level.value = 0.05 + off * 0.42;
    // Tubes fatigués : la première lettre hésite.
    const buzz = Math.sin(now * 31) * Math.sin(now * 2.3) > 0.86 ? 0.35 : 1;
    hotel.level.value = off * (game.wanted('tambour') ? 1.5 + 0.5 * Math.sin(now * 9) : 1.25) * buzz;
    thirteen.value = off * (game.multi || game.mode?.final ? 0.8 + 0.5 * Math.sin(now * 10) : 0.75);
    if (stage.witness) stage.witness.value = off * (game.wanted('temoin') ? 0.9 + 0.7 * (Math.sin(now * 8) > 0 ? 1 : 0) : 0.65);
    if (stage.ring) stage.ring.value = off * (game.ringing ? (Math.sin(now * 40) > 0 ? 1.8 : 0.2) : 0.05);
    if (stage.handset) stage.handset.rotation.z = game.ringing && !game.over ? 0.12 * Math.sin(now * 70) * (Math.sin(now * 4) > -0.3 ? 1 : 0) : 0;
    door.rotation.y = t.door.angle;

    // Coffre
    const q = t.dial, held = !!M.ball, k = q.open * q.open * (3 - 2 * q.open);
    vault.position.y = 0.0475 * k;
    vault.position.z = -S.front + 0.0006 * Math.max(0, 1 - (g - game.struckAt) * 5) * Math.sin(now * 90);
    cogs.forEach((c, i) => (c.rotation.z = (i ? 1 : -1) * k * 7.8));
    dial.rotation.z = held ? -M.angle : -q.angle;
    mark.rotation.z = -(M.goal[M.digit] ?? 0) * (TAU / HOURS);
    mark.visible = held && M.digit < 3;
    goal.value = held ? (Math.abs(M.off) < 0.46 ? 2.4 : 0.9) : 0;
    pointer.value = off * (held ? 1.4 : M.out ? 0.9 + 0.8 * Math.sin(now * 8) : 0.55);
    loot.value = off * k * (0.55 + 0.12 * Math.sin(now * 6));
    const list = held || M.done ? [0, 1, 2].map((i) => (i < M.got.length ? (M.got[i] ? String(M.goal[i] || 12).padStart(2, '0') : '✕') : '')) : [7, 12, 3].map((n, i) => (i < game.digits ? String(n).padStart(2, '0') : ''));
    if (list.join() !== shown) (shown = list.join(), reels.redraw(reel(list)));
    reels.level.value = off * 0.75;

    // Bureau et revolver
    glass.level.value = off * (0.62 + 0.25 * (game.wanted('bureau') || (game.modeLit && !game.mode) ? 1 : 0));
    const walk = Math.sin(now * 0.42);
    shade.position.x = V(B.x, 0).x + 0.0165 * walk;
    shade.scale.x = Math.cos(now * 0.42) > 0 ? 1 : -1;
    const since = g - game.bangAt, bang = since > 0 ? Math.exp(-since * 9) : 0, cocked = game.bangAt > g ? 1 : 0;
    blast.value = off * bang * 2.6; flash.visible = bang > 0.03;
    body.position.x = -0.009 * bang; body.rotation.z = 0.16 * bang;
    hammer.rotation.z = stage.ease('hammer', cocked, 9) * 0.7;
    barrel.rotation.x = stage.ease('barrel', (game.choice * TAU) / 6 + (game.multis ?? 0) * TAU, 9);
    rounds.forEach((l, i) => (l.value = off * (game.done.has(i) ? 0.12 : i === game.choice ? (game.now < game.chamber ? 1.2 + 0.8 * Math.sin(now * 12) : 0.75) : 0.02)));

    // Rame
    const n = t.train, p = n.at(), path = n.path, i = Math.min(path.n - 1, Math.round(n.s * (path.n - 1))) * 3;
    car.position.copy(V(p[0], p[1], p[2] + 0.0004 * Math.sin(now * 55) * (n.home ? 0 : 1)));
    car.rotation.set(0, Math.atan2(path.t[i + 1], path.t[i]), 0);
    car.rotateZ(Math.asin(path.t[i + 2]));
    windows.value = off * (n.ball ? 1.3 : 0.8); head.value = off * (n.home ? 0.5 : 1.7); tail.value = off * 0.8;

    // Projecteur
    const b = t.beam, from = lamp.position, to = V(b.x, b.y, 0), dir = to.clone().sub(from), far = dir.length(), on = b.on || game.over ? off : 0;
    dir.normalize();
    yoke.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
    cone.position.copy(from).addScaledVector(dir, 0.012);
    cone.quaternion.setFromUnitVectors(down, dir);
    cone.scale.set(b.r * 0.95, far, b.r * 0.95);
    pool.position.set(to.x, 0.0012, to.z);
    const hot = game.now < game.spotted || b.follow ? 1 : 0;
    ray.value = on * stage.ease('ray', 0.05 + 0.05 * hot, 6);
    spot.value = on * stage.ease('spot', 0.34 + 0.4 * hot, 6);
    lens.value = on * 1.8 + 0.05;
  };
}
