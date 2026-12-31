// Pièces mobiles du Jardin : les volets, la fraise, la fontaine et sa ronde, les oreilles au couteau, le prince et ses bulles,
// les cordes de la harpe, la tête de l'homme-arbre.
import * as THREE from 'three/webgpu';
import { AXIS, LANE, LEFT, X } from '../../kit/cabinet.js';
import { glassMaterial } from '../../view/materials.js';
import { V, ball3, box, cyl, fuse, hoop, plate, slab, standing, tube, turned } from '../../view/geo.js';
import { signs } from '../../view/bonus.js';
import { hatchway, markers, printed } from '../../view/window.js';
import { globe } from './art.js';
import { BEAST, BERRY, EARS, EGG, FOLD, GLOBE, OWL, PERCHED, POND, PRINCE, RAMPS } from './plan.js';
import { BODY, strung } from './look.js';

const O = AXIS;

/** Bêtes de l'Éden et chouette, en relief sur leur plaque. */
export function face(stage, g, s) {
  const w = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), put = (geo, m) => { const q = stage.add(geo, m, g); q.position.z = 0.0018; return q; };
  if (s.name === 'chouette') {
    stage.add(slab(w, 0.026, 0.003), stage.mat('#5a3f28', { rough: 0.5 }), g);
    const plume = stage.mat('#a98660', { rough: 0.6 }), pale = stage.mat('#e4d2ae', { rough: 0.5 });
    put(fuse(ball3(O, 0.001, -0.0015, 0.0135, { sy: 0.32, sz: 0.84, n: 30 }), ...[-1, 1].map((e) => tube([[O + e * 0.0068, -0.002, 0.007], [O + e * 0.0098, -0.0022, 0.0118]], (u) => 0.0024 * (1.1 - u), { step: 0.0008, sides: 8 }))), plume);
    put(fuse(...[-1, 1].flatMap((e) => [ball3(O + e * 0.0052, -0.0018, 0.002, 0.0058, { sy: 0.5, n: 22 }), tube([[O + e * 0.0175, -0.0005, 0.006], [O + e * 0.0195, -0.0012, -0.002], [O + e * 0.017, -0.0006, -0.0095]], 0.0023, { step: 0.001, sides: 9 })]), ...[-0.005, 0, 0.005].map((d) => ball3(O + d, -0.0028, -0.0088, 0.0016, { sy: 0.5, n: 10 }))), pale);
    put(fuse(...[-1, 1].map((e) => ball3(O + e * 0.0052, -0.0046, 0.0022, 0.0017, { sy: 0.6, n: 14 }))), stage.dark);
    put(ball3(O, -0.0046, -0.0022, 0.0017, { sz: 1.7, n: 12 }), stage.brass);
    stage.owl = stage.lamp(fuse(...[-1, 1].map((e) => hoop(O + e * 0.0052, -0.0042, 0.0022, 0.0031, 0.0007, 'y', { n: 24 }))), [1, 0.72, 0.16], g, 0.3).level;
    g.children.at(-1).position.z = 0.0018;
    return true;
  }
  if (!s.name.startsWith('bete')) return false;
  const i = +s.name.slice(-1) - 1, ivory = stage.mat('#efe4cc', { rough: 0.22 }), coat = [stage.mat('#c9c2ba', { rough: 0.35 }), stage.mat('#e6cf9c', { rough: 0.35 }), stage.mat('#f6f1e6', { rough: 0.25 })][i];
  stage.add(slab(w, 0.026, 0.003), stage.mat(['#4f7f8c', '#6f8a48', '#a83c50'][i], { rough: 0.2 }), g);
  put(tube([[O - w / 2 + 0.0014, -0.0002, -0.0114], [O + w / 2 - 0.0014, -0.0002, -0.0114], [O + w / 2 - 0.0014, -0.0002, 0.0114], [O - w / 2 + 0.0014, -0.0002, 0.0114], [O - w / 2 + 0.0014, -0.0002, -0.0114]], 0.0007, { step: 0.002, sides: 6 }), stage.brass);
  const leg = (u, z = -0.0035) => tube([[O + u, -0.0008, z], [O + u, -0.0008, -0.0098]], 0.0014, { sides: 8 });
  if (i === 0) {
    put(fuse(ball3(O - 0.0015, 0, 0, 0.0064, { sx: 1.25, sy: 0.5, n: 22 }), ball3(O + 0.0066, -0.001, 0.0028, 0.0044, { sy: 0.6, n: 18 }), leg(-0.0068), leg(-0.0028), leg(0.0018), leg(0.0046), tube([[O + 0.0096, -0.0016, 0.002], [O + 0.0114, -0.0018, -0.003], [O + 0.0104, -0.0016, -0.0072]], (u) => 0.0017 * (1.15 - 0.5 * u), { step: 0.0008, sides: 8 })), coat);
    put(ball3(O + 0.0045, -0.0028, 0.0032, 0.0032, { sx: 0.8, sy: 0.3, sz: 1.1, n: 16 }), stage.mat('#d8a0a0', { rough: 0.4 })); put(tube([[O + 0.0092, -0.0032, 0.0004], [O + 0.0125, -0.0034, 0.0006]], 0.0006, { sides: 6 }), ivory);
  } else if (i === 1) {
    put(fuse(ball3(O - 0.002, 0, -0.0022, 0.005, { sx: 1.25, sy: 0.5, n: 20 }), leg(-0.0066, -0.005), leg(-0.004, -0.005), leg(0.0008, -0.005), leg(0.003, -0.005), tube([[O + 0.0025, -0.0008, 0], [O + 0.0048, -0.0012, 0.0052], [O + 0.0062, -0.0014, 0.0088]], (u) => 0.0021 * (1.1 - 0.35 * u), { step: 0.0008, sides: 9 }), ball3(O + 0.0082, -0.0016, 0.0096, 0.0021, { sx: 1.6, sy: 0.7, n: 14 })), coat);
    put(fuse(...[[-0.005, -0.0015], [-0.0018, 0.0002], [0.0008, -0.0028], [-0.003, -0.0042], [0.0042, 0.0036], [0.0055, 0.0068]].map(([a, b]) => ball3(O + a, -0.0026, b, 0.001, { sy: 0.4, n: 9 }))), stage.mat('#9a6a34', { rough: 0.4 }));
  } else {
    put(fuse(ball3(O - 0.0025, 0, -0.001, 0.0052, { sx: 1.35, sy: 0.5, n: 20 }), leg(-0.0078), leg(-0.0052), leg(0.0012), leg(0.0036), tube([[O + 0.0026, -0.0008, 0.0012], [O + 0.0052, -0.0014, 0.005]], 0.0025, { step: 0.0008, sides: 9 }), ball3(O + 0.0078, -0.0016, 0.0054, 0.0021, { sx: 1.7, sy: 0.7, n: 14 })), coat);
    put(tube([[O + 0.0078, -0.0018, 0.0072], [O + 0.0112, -0.0022, 0.0118]], (u) => 0.0009 * (1.15 - 0.8 * u), { step: 0.0006, sides: 7 }), stage.brass); put(tube([[O - 0.0092, -0.001, 0.001], [O - 0.0122, -0.0012, -0.002], [O - 0.0114, -0.0012, -0.0062]], 0.0012, { step: 0.0008, sides: 7 }), stage.mat('#d9838f', { rough: 0.5 }));
  }
  return true;
}

/** Le retable : trois ciels qui se répondent. */
function altar(c, W, H) {
  const at = [0.355, 0.68], r = ((q) => () => (q = (q * 16807) % 2147483647) / 2147483647)(9);
  const sky = (x0, x1, stops) => { const s = c.createLinearGradient(0, 0, 0, H); for (const [t, k] of stops) s.addColorStop(t, k); c.fillStyle = s; c.fillRect(x0 * W, 0, (x1 - x0) * W, H); };
  sky(0, at[0], [[0, '#5f98b8'], [0.45, '#a9cfd6'], [0.62, '#d6e4cc'], [0.75, '#7fa464'], [1, '#5f7f42']]);
  sky(at[0], at[1], [[0, '#6fa4bc'], [0.4, '#bcd8d2'], [0.58, '#e6e6bc'], [0.72, '#a8b860'], [1, '#7f9548']]);
  sky(at[1], 1, [[0, '#080608'], [0.4, '#2a0f0c'], [0.62, '#b03a10'], [0.74, '#4a160a'], [1, '#120a08']]);
  const ridge = (x0, x1, y, a, col, f) => { c.fillStyle = col; c.beginPath(); c.moveTo(x0 * W, H); for (let x = x0 * W; x <= x1 * W; x += 4) c.lineTo(x, H * (y - a * (0.5 + 0.5 * Math.sin(x * f + y * 31)) * (0.6 + 0.4 * Math.sin(x * f * 2.6)))); c.lineTo(x1 * W, H); c.fill(); };
  ridge(0, at[0], 0.66, 0.16, '#7fb0c0', 0.017); ridge(0, at[0], 0.73, 0.08, '#6f9a78', 0.03);
  ridge(at[0], at[1], 0.64, 0.1, '#8fb8bc', 0.021); ridge(at[0], at[1], 0.72, 0.05, '#8fa858', 0.034);
  for (let i = 0; i < 44; i++) { const t = i / 43, x = W * (0.03 + 0.3 * t + 0.012 * Math.sin(i * 1.9)), y = H * (0.36 - 0.2 * Math.sin(t * 6.6) * (1 - 0.4 * t)); c.strokeStyle = '#1c2a34'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 6, y - 3); c.lineTo(x, y); c.lineTo(x + 6, y - 3); c.stroke(); }
  for (const [u, v, s] of [[0.44, 0.24, 1], [0.6, 0.19, 0.8]]) { c.save(); c.translate(u * W, v * H); c.scale(s, s); c.fillStyle = '#b8485a'; c.beginPath(); c.ellipse(0, 0, 24, 9, -0.2, 0, 7); c.fill(); c.fillStyle = '#7f2c3c'; c.beginPath(); c.moveTo(-22, 3); c.lineTo(-40, -10); c.lineTo(-38, 12); c.fill(); c.strokeStyle = '#e8d8a8'; c.lineWidth = 2; c.beginPath(); c.moveTo(4, -6); c.lineTo(8, -34); c.stroke(); c.fillStyle = '#d8a04a'; c.beginPath(); c.arc(8, -38, 6, 0, 7); c.fill(); c.restore(); }
  for (let i = 0; i < 5; i++) { const g = c.createRadialGradient(W * (0.72 + 0.065 * i), H * 0.6, 0, W * (0.72 + 0.065 * i), H * 0.6, H * 0.3); g.addColorStop(0, 'rgba(255,160,50,.75)'); g.addColorStop(1, 'rgba(255,80,10,0)'); c.fillStyle = g; c.fillRect(at[1] * W, 0, W, H); }
  // Ville en feu : pans de murs, pignons, un moulin, des échelles ; aucune ligne droite.
  for (let j = 0; j < 2; j++) for (let i = 0; i < 9; i++) {
    const w = W * (0.026 + 0.016 * r()), x = W * (at[1] + 0.012 + 0.036 * i + 0.012 * j), y = H * (0.7 + 0.07 * j), h = H * (0.07 + 0.15 * r()) * (j ? 0.7 : 1); c.fillStyle = j ? '#0a0505' : '#241009';
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + w * 0.06, y - h); const kind = Math.floor(r() * 3);
    if (kind === 0) { c.lineTo(x + w * 0.5, y - h - w * 0.75); c.lineTo(x + w * 0.94, y - h); } else if (kind === 1) { for (let q = 0; q <= 6; q++) c.lineTo(x + w * (0.08 + 0.14 * q), y - h * (0.72 + 0.34 * r())); } else { c.quadraticCurveTo(x + w * 0.5, y - h - w * 0.9, x + w * 0.94, y - h); }
    c.lineTo(x + w, y); c.fill();
    c.fillStyle = r() > 0.4 ? '#ffb040' : '#ff6a1c'; for (let q = 0; q < 4; q++) if (r() > 0.3) { const a = x + w * (0.25 + 0.45 * (q % 2)), b = y - h * (0.3 + 0.32 * (q >> 1)); c.beginPath(); c.arc(a, b, w * 0.085, Math.PI, 0); c.lineTo(a + w * 0.085, b + w * 0.16); c.lineTo(a - w * 0.085, b + w * 0.16); c.fill(); }
  }
  c.save(); c.translate(W * 0.875, H * 0.4); c.strokeStyle = '#0a0505'; c.lineWidth = 7; c.beginPath(); c.moveTo(0, 0); c.lineTo(-9, H * 0.3); c.moveTo(0, 0); c.lineTo(11, H * 0.3); c.stroke(); c.rotate(0.45); c.lineWidth = 4; for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -62); for (let q = 0; q < 5; q++) { c.moveTo(0, -18 - q * 10); c.lineTo(13, -18 - q * 10); } c.stroke(); } c.restore();
  c.lineCap = 'round'; for (let i = 0; i < 6; i++) { c.strokeStyle = 'rgba(255,214,150,.35)'; c.lineWidth = 3; c.beginPath(); const x = W * (0.74 + 0.05 * i); c.moveTo(x, H * 0.55); c.lineTo(x + W * 0.03 * (i - 2.5), 0); c.stroke(); }
}

/** Panneau d'un volet : `k` 'g' l'Éden en grisaille, 'd' l'Enfer. */
const leafArt = (k) => (c, W, H) => {
  const s = c.createLinearGradient(0, 0, 0, H), blue = k === 'g';
  for (const [t, q] of blue ? [[0, '#2f5a6c'], [0.55, '#8fb4b8'], [1, '#4f7058']] : [[0, '#1a0c0c'], [0.5, '#7a2412'], [1, '#1c100c']]) s.addColorStop(t, q);
  c.fillStyle = s; c.fillRect(0, 0, W, H);
  c.strokeStyle = '#c9963c'; c.lineWidth = H * 0.045; c.strokeRect(H * 0.05, H * 0.05, W - H * 0.1, H * 0.9);
  const ink = blue ? '#e6ecd8' : '#ffb060', x = W / 2, y = H * 0.52, u = H * 0.3;
  c.strokeStyle = c.fillStyle = ink; c.lineWidth = H * 0.028;
  if (blue) { // l'arbre et ses oiseaux
    c.beginPath(); c.moveTo(x, y + u); c.lineTo(x, y - u * 0.2); c.stroke();
    for (let i = 0; i < 15; i++) { const a = i * 2.4, r = u * 0.62 * Math.sqrt(i / 15); c.beginPath(); c.arc(x + r * Math.cos(a) * 1.25, y - u * 0.3 + r * Math.sin(a) * 0.8, u * 0.16, 0, 7); c.fill(); }
    c.fillStyle = '#b8485a'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(x + u * 0.6 * Math.cos(i * 1.9), y - u * (0.3 + 0.35 * Math.sin(i * 2.7)), u * 0.075, 0, 7); c.fill(); }
    c.fillStyle = ink; for (const [m, d] of [[-1, 1.7], [1, 1.7], [-1, 2.9], [1, 2.9]]) { const p = x + m * d * u; c.beginPath(); c.ellipse(p, y + u * 0.2, u * 0.42, u * 0.24, m * 0.25, 0, 7); c.fill(); c.beginPath(); c.arc(p - m * u * 0.42, y - u * 0.12, u * 0.17, 0, 7); c.fill(); c.beginPath(); c.moveTo(p + m * u * 0.3, y + u * 0.2); c.lineTo(p + m * u * 0.85, y - u * 0.05); c.lineTo(p + m * u * 0.7, y + u * 0.42); c.fill(); }
  } else { // flammes, clef de fa et portée
    for (let i = 0; i < 17; i++) { const p = W * (0.06 + 0.055 * i), h = u * (0.7 + 0.5 * Math.abs(Math.sin(i * 1.7))); c.fillStyle = i % 2 ? '#ff7a24' : '#d83c12'; c.beginPath(); c.moveTo(p - u * 0.26, H * 0.93); c.quadraticCurveTo(p - u * 0.2, H * 0.93 - h * 0.6, p, H * 0.93 - h); c.quadraticCurveTo(p + u * 0.24, H * 0.93 - h * 0.5, p + u * 0.26, H * 0.93); c.fill(); }
    c.strokeStyle = '#f0d8a8'; c.lineWidth = H * 0.012; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(W * 0.12, H * (0.18 + 0.09 * i)); c.lineTo(W * 0.88, H * (0.18 + 0.09 * i)); c.stroke(); }
    c.fillStyle = '#f0d8a8'; [1, 0, 2, 1, 3, 2, 1, 0, 2].forEach((n, i) => { const p = W * (0.18 + 0.08 * i), q = H * (0.18 + 0.09 * n); c.save(); c.translate(p, q); c.rotate(0.785); c.fillRect(-H * 0.036, -H * 0.036, H * 0.072, H * 0.072); c.restore(); });
  }
};

const LIGHTS = [['orbite-g', 0.034, 0.672], ['eden', RAMPS.eden[0][0], 0.634], ['cavalcade', RAMPS.cavalcade[0][0], 0.634], ['oeuf', EGG.x, 0.678, 0, 0.03], ['harpe', RAMPS.harpe[0][0], 0.634], ['orbite-d', 0.5265, 0.672]];
const SMALL = [['prince', X(0.105), 0.668, 0, 0.024], ['fraise', BERRY.x, 0.678, 0, 0.018], ['chouette', OWL.x - 0.012, 0.505, 0, 0.012], ['bete', BEAST.x + 0.018, BEAST.y, 0, 0.012], ['sente', X(-0.1115), 0.66, 0, 0.012], ['triptyque', AXIS, 0.634, 0, 0.012], ['volet', X(-0.137), 0.612, 0, 0.012], ['tourniquet', 0.0335, 0.745]];

export function live(stage) {
  const t = stage.table, { brass, dark, steel } = stage, paint = (c, rough = 0.35) => stage.mat(c, { rough }), w = LANE.right - LEFT - 0.004;
  const back = stage.panel(w, 0.246, altar, { px: 1600, level: 0.62 });
  back.mesh.position.copy(V(LEFT + 0.002 + w / 2, 1.4325, 0.161));

  // Volets : un panneau peint, cadre doré, deux paumelles.
  const leaves = [['g', FOLD.left, 1], ['d', FOLD.right, -1]].map(([k, [a, b], s]) => {
    const len = b - a - 0.003, hinge = stage.group(V(s > 0 ? a + 0.0015 : b - 0.0015, FOLD.y, 0.0012)), mid = (s * len) / 2;
    const art = stage.panel(len - 0.005, 0.0275, leafArt(k), { px: 900, level: 0.25 });
    hinge.add(art.mesh); art.mesh.position.set(mid, 0.0165, 0.0021);
    stage.add(slab(len, 0.033, 0.0036).translate(mid, 0.0165, 0), paint(k === 'g' ? '#5a7a78' : '#4a1c14', 0.4), hinge);
    stage.add(fuse(...[0.0012, 0.0318].map((h) => tube([[O + mid - len / 2, -0.0018, h], [O + mid + len / 2, -0.0018, h]], 0.0013, { sides: 7 })), ...[-1, 1].map((e) => tube([[O + mid + (e * len) / 2, -0.0018, 0.001], [O + mid + (e * len) / 2, -0.0018, 0.032]], 0.0013, { sides: 7 })), cyl(O, 0, 0.0165, 0.0026, 0.0026, 0.037, { n: 14 }), ball3(O, 0, 0.0365, 0.0032, { n: 14 })), brass, hinge);
    return { k, s, hinge, art, door: t.leaves[k], swing: 0, hit: 0 };
  });

  // La fraise.
  const fruit = stage.group(V(BERRY.x, BERRY.from, 0)), flesh = stage.group(new THREE.Vector3(0, 0.0195, 0), fruit);
  const shape = [[0, -0.0192], [0.007, -0.0182], [0.0135, -0.0142], [0.0182, -0.0068], [0.0195, 0.001], [0.018, 0.0085], [0.0135, 0.0135], [0.0065, 0.0155], [0, 0.0158]], rad = (z) => { for (let i = 1; i < shape.length; i++) if (z <= shape[i][1]) { const [r0, h0] = shape[i - 1], [r1, h1] = shape[i]; return r0 + ((r1 - r0) * (z - h0)) / (h1 - h0); } return 0; };
  const curve = new THREE.SplineCurve(shape.map(([r, h]) => new THREE.Vector2(r, h))).getPoints(40).map((p) => [Math.max(0, p.x), p.y]);
  stage.add(turned(curve, null, 60), stage.mat('#c41f2c', { rough: 0.13 }), flesh);
  stage.add(fuse(...Array.from({ length: 62 }, (_, i) => { const h = -0.0165 + 0.0295 * ((i + 0.5) / 62), a = i * 2.39996, r = rad(h) + 0.0001; return ball3(O + r * Math.cos(a), r * Math.sin(a), h, 0.0009, { sz: 1.5, n: 7 }); })), paint('#ecd08a', 0.3), flesh);
  stage.add(fuse(...Array.from({ length: 8 }, (_, i) => { const a = i * 0.7854, q = (r, h) => [O + r * Math.cos(a), r * Math.sin(a), h]; return tube([q(0.001, 0.0158), q(0.008, 0.0178), q(0.0145, 0.0152), q(0.0185, 0.0172)], (u) => 0.0004 + 0.0026 * Math.sin(Math.PI * Math.min(1, 0.15 + u * 0.85)), { step: 0.001, sides: 8 }); }), tube([[O, 0, 0.0155], [O + 0.0012, 0.0008, 0.022], [O + 0.0045, 0.002, 0.0268]], 0.0015, { step: 0.001, sides: 8 })), paint('#4f7a34', 0.4), flesh);

  // La fontaine : pied à quatre lobes au ras de l'étang, vasque, flèches roses ; une ronde de bêtes tourne à l'envers.
  const F = stage.group(V(POND.x, POND.y, 0)), rose = stage.mat('#d98590', { rough: 0.2 }), pearl = stage.mat('#efc4c0', { rough: 0.16 });
  stage.add(fuse(turned([[0.0135, 0.0008], [0.0145, 0.004], [0.0118, 0.012], [0.0105, 0.024], [0.0125, 0.032], [0.009, 0.038]], null, 44), ...[0, 1, 2, 3].map((i) => { const a = (i * Math.PI) / 2, q = (r, z) => [O + r * Math.cos(a), r * Math.sin(a), z]; return tube([q(0.0105, 0.031), q(0.0178, 0.0275), q(0.0188, 0.017), q(0.0172, 0.0045)], (u) => 0.0044 - 0.0012 * Math.sin(u * 3.1), { step: 0.0015, sides: 12 }); })), rose, F);
  stage.add(fuse(turned([[0, 0.036], [0.012, 0.0365], [0.026, 0.0405], [0.0375, 0.0475], [0.0385, 0.0492], [0.0365, 0.0492], [0.026, 0.0445], [0.009, 0.0425], [0.0062, 0.05], [0.0052, 0.06], [0.0105, 0.068], [0.0125, 0.0745], [0.0085, 0.082], [0.0042, 0.086], [0.0034, 0.094], [0.0068, 0.0985], [0.0058, 0.105], [0.0022, 0.11], [0.0008, 0.13], [0, 0.131]], null, 60)), pearl, F);
  stage.add(fuse(...Array.from({ length: 6 }, (_, i) => { const a = i * 1.0472, q = (r, z) => [O + r * Math.cos(a), r * Math.sin(a), z]; return tube([q(0.0085, 0.074), q(0.0165, 0.078), q(0.0185, 0.087), q(0.0165, 0.097)], (u) => 0.0021 * (1.15 - u), { step: 0.0012, sides: 8 }); }), ...Array.from({ length: 8 }, (_, i) => { const a = i * 0.7854; return ball3(O + 0.0118 * Math.cos(a), 0.0118 * Math.sin(a), 0.0745, 0.0019, { n: 10 }); })), rose, F);
  stage.add(fuse(hoop(O, 0, 0.0492, 0.0377, 0.0011, 'z', { n: 70 }), hoop(O, 0, 0.0985, 0.0071, 0.0008, 'z', { n: 30 }), ball3(O, 0, 0.1315, 0.0017, { n: 12 })), brass, F);
  const jets = stage.add(fuse(...Array.from({ length: 6 }, (_, i) => { const a = i * 1.0472 + 0.52, q = (r, z) => [O + r * Math.cos(a), r * Math.sin(a), z]; return tube([q(0.0125, 0.0765), q(0.0195, 0.0785), q(0.026, 0.068), q(0.0285, 0.0465)], 0.0011, { step: 0.0015, sides: 7 }); })), glassMaterial([0.8, 0.95, 1], { alpha: 0.5, glow: 0.35 }), F);
  jets.renderOrder = 6;
  const owl = stage.lamp(fuse(...[-1, 1].map((s) => ball3(O + s * 0.0026, -0.0118, 0.0715, 0.0011, { n: 9 }))), [1, 0.7, 0.2], F, 1).level;
  const ring = stage.group(V(POND.x, POND.y, 0.0492)), coats = ['#c89a68', '#f0e6d2', '#8a5a3a', '#a83c50', '#d8d2c4', '#5f7f94', '#caa04a'];
  coats.forEach((c, i) => {
    const g = stage.group(new THREE.Vector3(), ring), a = (i / coats.length) * Math.PI * 2; g.rotation.y = -a;
    const b = stage.group(new THREE.Vector3(0.0315, 0.0085, 0), g); b.rotation.y = Math.PI / 2; b.scale.setScalar(0.92);
    stage.add(fuse(ball3(O, 0, 0, 0.0042, { sx: 1.5, sy: 0.72, sz: 0.85, n: 16 }), tube([[O + 0.0042, 0, 0.001], [O + 0.0074, 0, 0.0062]], 0.0019, { step: 0.001, sides: 8 }), ball3(O + 0.0095, 0, 0.0066, 0.0019, { sx: 1.7, n: 12 }), ...[[-0.0045, 1], [-0.0038, -1], [0.0038, 1], [0.0045, -1]].map(([u, s]) => tube([[O + u, s * 0.0014, -0.002], [O + u + 0.0008 * s, s * 0.0014, -0.0078]], 0.0009, { sides: 6 })), tube([[O - 0.006, 0, 0.001], [O - 0.0085, 0, -0.0035]], 0.0008, { sides: 6 })), paint(c, 0.4), b);
    stage.add(i % 3 === 0 ? tube([[O + 0.0085, 0, 0.008], [O + 0.0115, 0, 0.0152]], (u) => 0.0006 * (1.3 - u), { step: 0.001, sides: 6 }) : fuse(...[-1, 1].map((s) => tube([[O + 0.0082, s * 0.0008, 0.008], [O + 0.0075, s * 0.0032, 0.0122], [O + 0.0095, s * 0.0042, 0.0145]], 0.0006, { step: 0.001, sides: 6 }))), brass, b);
    stage.add(fuse(turned([[0, 0.0032], [0.0026, 0.0045], [0.0034, 0.008], [0.0022, 0.0104], [0, 0.0106]], null, 16)), [flesh.children[0].material, paint('#5a7a3a'), paint('#e08a2e')][i % 3], b);
    b.userData.i = i; ring.userData.beasts = [...(ring.userData.beasts ?? []), b];
  });

  // Les oreilles et leur couteau.
  const E = stage.group(V(EARS.x, EARS.y, 0)), lobe = stage.mat('#dba58c', { rough: 0.32 }), fold = stage.mat('#b8685a', { rough: 0.4 }), L = EARS.length;
  stage.add(fuse(cyl(O, 0, 0.016, 0.0068, 0.0068, 0.029, { n: 28 }), standing([[O - 0.001, 0.0045], [O + L + 0.0015, 0.0165], [O + L - 0.004, 0.0265], [O - 0.001, 0.0285]], -0.0011, 0.0022, { bevel: 0.0009 })), steel, E);
  stage.add(fuse(tube([[O, 0, 0.0165], [O - L, 0, 0.0165]], 0.0041, { sides: 14 })), stage.mat('#3a2418', { rough: 0.3 }), E);
  stage.add(fuse(...[0.35, 0.75].map((u) => ball3(O - L * u, 0, 0.0204, 0.0014, { n: 10 })), hoop(O - L, 0, 0.0165, 0.0041, 0.0008, 'x', { n: 20 })), brass, E);
  for (const s of [-1, 1]) { const q = stage.group(new THREE.Vector3(0, 0.0445, s * -0.0062), E); q.rotation.x = s * 0.28; stage.add(fuse(ball3(O, 0, 0.0015, 0.0135, { sx: 0.86, sy: 0.26, sz: 1.12, n: 30 }), ball3(O - 0.002, 0, -0.0115, 0.0062, { sx: 0.9, sy: 0.42, n: 20 })), lobe, q); stage.add(fuse(tube([[O - 0.004, s * 0.0036, -0.0065], [O + 0.0072, s * 0.0034, -0.001], [O + 0.0082, s * 0.0032, 0.0085], [O, s * 0.0032, 0.0135], [O - 0.0075, s * 0.0032, 0.009], [O - 0.0065, s * 0.0034, 0.001]], 0.0014, { step: 0.0015, sides: 8 }), ball3(O + 0.0005, s * 0.0028, 0.0025, 0.0045, { sy: 0.3, sz: 1.35, n: 16 })), fold, q); }

  // Le prince-oiseau : corps bleu nuit, long cou, bec en ciseaux, chaudron sur la tête ; ses pieds dans deux cruches.
  const Pn = stage.group(V(PERCHED.x, PERCHED.y, PERCHED.z)), skin = stage.mat('#5f8fa8', { rough: 0.32 }), belly = stage.mat('#8fb4bc', { rough: 0.3 });
  stage.add(fuse(ball3(O, 0.001, 0.0175, 0.0165, { sx: 0.92, sy: 0.9, sz: 1.12, n: 32 }), ...[-1, 1].flatMap((s) => [tube([[O + s * 0.0085, -0.008, 0.008], [O + s * 0.0125, -0.0215, 0.0125], [O + s * 0.0125, -0.0235, 0.0005], [O + s * 0.012, -0.022, -0.011]], (u) => 0.0042 - 0.0016 * u, { step: 0.0015, sides: 12 }), tube([[O + s * 0.0125, 0, 0.0265], [O + s * 0.0205, -0.0085, 0.021], [O + s * 0.0175, -0.0175, 0.0175]], (u) => 0.0032 - 0.0011 * u, { step: 0.0015, sides: 10 })])), skin, Pn);
  stage.add(ball3(O, -0.0062, 0.0155, 0.0122, { sx: 0.85, sz: 1.05, n: 26 }), belly, Pn);
  stage.add(fuse(...[-1, 1].map((s) => turned([[0.0036, -0.0225], [0.0058, -0.02], [0.0058, -0.0145], [0.0036, -0.0115], [0.0044, -0.0095]], [O + s * 0.012, -0.022, 0], 22))), stage.mat('#b86a3a', { rough: 0.3 }), Pn);
  const neck = Array.from({ length: 9 }, (_, i) => stage.add(new THREE.SphereGeometry(0.0062 - 0.00015 * i, 20, 14), skin)), head = stage.group(new THREE.Vector3());
  stage.add(fuse(ball3(O, 0, 0, 0.0092, { sx: 0.88, sy: 1.12, n: 26 })), skin, head);
  stage.add(fuse(...[-1, 1].map((s) => ball3(O + s * 0.0068, -0.0032, 0.0028, 0.0026, { n: 14 }))), paint('#f0e4c4', 0.1), head);
  stage.add(fuse(...[-1, 1].map((s) => ball3(O + s * 0.0086, -0.0044, 0.0031, 0.0013, { n: 10 }))), stage.mat('#0e0a08', { rough: 0.05 }), head);
  stage.add(fuse(turned([[0, 0.0065], [0.0078, 0.0062], [0.0102, 0.0095], [0.0108, 0.0165], [0.0094, 0.0185], [0.0112, 0.0195], [0.0112, 0.0206], [0.0088, 0.0206]], null, 34), ...[-1, 1].map((s) => hoop(O + s * 0.0112, 0, 0.0165, 0.0026, 0.0007, 'y', { n: 18 }))), stage.mat([0.16, 0.14, 0.13], { metal: true, rough: 0.45 }), head);
  const horn = stage.mat('#d8a24a', { rough: 0.22 }), beaks = [1, -1].map((s) => { const g = stage.group(new THREE.Vector3(0, -0.0008, 0.0068), head); stage.add(fuse(tube([[O, 0, 0], [O, -0.012, s * 0.0014], [O, -0.0265, -s * 0.0008]], (u) => 0.0046 * (1.08 - u), { step: 0.0012, sides: 12 })), horn, g); return g; });
  const rest = V(PERCHED.x, PERCHED.y - 0.017, 0.188), headAt = rest.clone(), root = V(PERCHED.x, PERCHED.y - 0.003, PERCHED.z + 0.034), spot = new THREE.Vector3(), m1 = new THREE.Vector3();
  // Les bulles.
  const film = glassMaterial([0.62, 0.86, 1], { alpha: 0.12, glow: 0.12 }), bubbles = Array.from({ length: 4 }, () => { const b = stage.add(new THREE.SphereGeometry(0.0182, 40, 26), film); b.renderOrder = 7; b.visible = false; return b; });
  const burst = stage.add(new THREE.TorusGeometry(0.018, 0.0008, 8, 48).rotateX(Math.PI / 2), film); burst.renderOrder = 7;

  // Cordes de la harpe : deux brins qui s'écartent en leur milieu.
  const gut = stage.mat('#f0dcae', { rough: 0.25 }), half = new THREE.CylinderGeometry(0.0011, 0.0011, 1, 7).translate(0, 0.5, 0), up = new THREE.Vector3(0, 1, 0), p0 = new THREE.Vector3(), p1 = new THREE.Vector3(), dir = new THREE.Vector3();
  const strings = strung(t).map(([x, y, z, h]) => ({ a: V(x, y, z), b: V(x, y, h), m: [stage.add(half, gut), stage.add(half, gut)] }));
  const stretch = (m, a, b) => { dir.copy(b).sub(a); const l = dir.length(); m.position.copy(a); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(up, dir.divideScalar(l)); };

  // L'homme-arbre : la tête par-dessus l'épaule, le plateau de meule et la cornemuse.
  const H = [X(0.049), 0.776, 0.1005], J = stage.group(V(...H)), flesh2 = stage.mat('#dcb795', { rough: 0.5 }), bark = stage.mat('#8d7a62', { rough: 0.7 });
  stage.add(fuse(tube([[BODY.x + 0.02, BODY.y - 0.002, 0.092], [X(0.041), 0.789, 0.0935], [H[0], H[1] + 0.004, H[2] - 0.009]], (u) => 0.0092 - 0.0022 * u, { step: 0.002, sides: 18 })), flesh2);
  const skull = new THREE.SphereGeometry(0.0158, 44, 32), sp = skull.attributes.position; for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), y = sp.getY(i), z = sp.getZ(i), k = y < 0 ? 1 - 0.22 * (y / 0.0158) ** 2 : 1; sp.setXYZ(i, x * 0.86 * k, y * 1.12, z * 0.96 * k); } skull.computeVertexNormals();
  stage.add(skull, flesh2, J);
  stage.add(fuse(tube([[O, -0.0142, 0.004], [O + 0.0004, -0.0188, -0.002], [O, -0.0172, -0.0032]], (u) => 0.0015 + 0.0011 * u, { step: 0.0008, sides: 10 }), ...[-1, 1].flatMap((s) => [ball3(O + s * 0.0068, -0.0092, -0.0036, 0.0046, { sy: 0.62, sz: 1.15, n: 20 }), tube([[O + s * 0.0022, -0.0148, 0.0062], [O + s * 0.0058, -0.0148, 0.0074], [O + s * 0.0094, -0.0118, 0.0058]], 0.0011, { step: 0.0008, sides: 7 }), ball3(O + s * 0.0136, -0.0008, 0.001, 0.0036, { sx: 0.4, sz: 1.3, n: 14 })])), flesh2, J);
  const lids = stage.add(fuse(...[-1, 1].map((s) => ball3(O + s * 0.0054, -0.0122, 0.0036, 0.0029, { sy: 0.6, n: 18 }))), paint('#f4ecd8', 0.08), J); void lids;
  const gaze = stage.add(fuse(...[-1, 1].map((s) => ball3(O + s * 0.0054, -0.0139, 0.0034, 0.0013, { sy: 0.5, n: 12 }))), stage.mat('#2a1c14', { rough: 0.05 }), J);
  stage.add(tube([[O - 0.0052, -0.0128, -0.0082], [O - 0.0012, -0.0148, -0.0078], [O + 0.0052, -0.0128, -0.0066]], (u) => 0.0009 + 0.0004 * Math.sin(u * 3.1), { step: 0.0008, sides: 7 }), paint('#a85a50', 0.35), J);
  stage.add(fuse(...Array.from({ length: 13 }, (_, i) => { const a = 0.35 + (i / 12) * 2.44; return tube([[O + 0.0132 * Math.cos(a), 0.0128 * Math.sin(a) - 0.002, 0.009], [O + 0.0155 * Math.cos(a), 0.0152 * Math.sin(a) - 0.002, -0.002], [O + 0.0142 * Math.cos(a), 0.0146 * Math.sin(a) - 0.002, -0.0125]], 0.0027, { step: 0.0015, sides: 8 }); })), stage.mat('#7a5232', { rough: 0.65 }), J);
  const hat = stage.group(new THREE.Vector3(0, 0.0158, -0.0045), J);
  stage.add(turned([[0, 0], [0.0265, 0], [0.0275, 0.0012], [0.0275, 0.0028], [0.0262, 0.0038], [0, 0.0038]], null, 60), stage.mat('#d8c8a8', { rough: 0.5 }), hat);
  stage.add(fuse(hoop(O, 0, 0.002, 0.0276, 0.0008, 'z', { n: 60 })), bark, hat);
  const pipe = stage.group(new THREE.Vector3(0, 0.0038, 0), hat);
  stage.add(fuse(ball3(O, 0, 0.0098, 0.0108, { sx: 1.12, sy: 0.86, sz: 0.92, n: 30 }), ball3(O + 0.0085, 0, 0.0128, 0.0062, { n: 20 })), stage.mat('#d9707e', { rough: 0.22 }), pipe);
  stage.add(fuse(tube([[O - 0.006, 0, 0.017], [O - 0.0125, 0.001, 0.0275], [O - 0.0165, 0.001, 0.0365]], (u) => 0.0014 + 0.0016 * u ** 3, { step: 0.001, sides: 10 }), tube([[O - 0.001, 0.0015, 0.0185], [O - 0.003, 0.004, 0.0335]], (u) => 0.0012 + 0.0012 * u ** 3, { step: 0.001, sides: 9 }), tube([[O + 0.0125, -0.0005, 0.0145], [O + 0.0195, -0.0015, 0.0105], [O + 0.0235, -0.002, 0.0035]], (u) => 0.0014 + 0.001 * u ** 2, { step: 0.001, sides: 9 })), stage.mat('#6a4426', { rough: 0.35 }), pipe);
  const walkers = [0, 1, 2].map((i) => { const g = stage.group(new THREE.Vector3(), hat), b = stage.group(new THREE.Vector3(0.021, 0.0038, 0), g); stage.add(fuse(turned([[0.0031, 0], [0.0027, 0.0055], [0.0013, 0.0092], [0, 0.0095]], null, 14), ball3(O, 0, 0.0104, 0.0021, { n: 12 })), [paint('#4f7f8c'), paint('#a83c50'), paint('#6f8a48')][i], b); stage.add(tube([[O, 0.001, 0.0106], [O, 0.0052, 0.0098]], (u) => 0.0012 * (1.15 - u), { step: 0.0006, sides: 7 }), horn, b); return g; });
  const tavern = stage.lamp(fuse(ball3(BODY.x + 0.001, BODY.y - 0.005, BODY.z + 0.014, 0.0021, { n: 14 })), [1, 0.62, 0.2], undefined, 1).level;

  const print = printed(stage, GLOBE, 6, globe, ['#123040', '#8fd8ff']), open = hatchway(stage, GLOBE, { need: 6, hub: 0.0125, mats: print.mats, rim: brass }), light = markers(stage, [...LIGHTS, ...SMALL]);
  const choose = signs(stage, [[RAMPS.eden[0][0], 0.607], [RAMPS.cavalcade[0][0], 0.607], [RAMPS.harpe[0][0], 0.607]]);
  let look = 0, seenGulp = false;

  return (game, dt) => {
    open(game, dt);
    light(game, dt);
    choose(game, dt);
    print.heat.value = 0.4 + 0.25 * game.panels + 0.12 * Math.sin(stage.time * 2.4);
    const now = stage.time, off = game.tilted ? 0 : 1, wild = !!(game.multi || game.mode?.final), k1 = (r) => 1 - Math.exp(-dt * r);
    // Volets : ils battent, et tremblent sous les coups.
    for (const l of leaves) {
      const goal = 1 - l.door.rise, hit = (game.flash?.get?.('volet') ?? 0) > game.now && goal < 0.5 ? 0.05 * Math.sin(now * 70) : 0;
      l.swing += (goal - l.swing) * k1(18);
      l.hinge.rotation.y = l.s * (Math.PI / 2 - 0.02) * l.swing + l.s * hit;
      l.art.level.value = off * ((game.gear_?.on ? (t.folds.goal === l.k ? 0.7 + 0.5 * Math.sin(now * 8) : 0.3) : 0.3) + 0.05 * Math.sin(now * 3));
    }
    // Fraise.
    const b = t.berry;
    fruit.position.set(b.x - O, -0.046 * b.sink, -b.y);
    flesh.rotation.set(-0.3 * Math.sin(b.roll * 1.6) - b.v * 0.4, b.roll * 0.4, 0.05 * Math.sin(b.roll * 3));
    const squash = 1 - 0.12 * Math.min(1, Math.max(0, b.v) * 1.6); flesh.scale.set(2 - squash, squash, 2 - squash);
    fruit.visible = b.sink < 0.99;
    // Fontaine et ronde.
    F.rotation.y = t.fountain.angle + t.pond.angle * 0.12;
    ring.rotation.y -= dt * (0.5 + (wild ? 1.4 : 0) + Math.min(4, Math.abs(t.fountain.omega) * 0.25));
    ring.userData.beasts.forEach((a) => { const q = now * (wild ? 11 : 5) + a.userData.i * 1.3; a.position.y = 0.0085 + 0.0016 * Math.abs(Math.sin(q)); a.rotation.z = 0.12 * Math.sin(q); });
    owl.value = off * (0.6 + 0.6 * (Math.sin(now * 0.9) > -0.9 ? 1 : 0));
    if (stage.owl) stage.owl.value = off * (game.extraLit ? 1.2 + Math.sin(now * 8) : (Math.sin(now * 0.7) > -0.94 ? 0.5 : 0) + 0.1);
    E.rotation.y = t.ears.angle;
    // Prince : le cou plonge vers la bille, puis se redresse.
    const P = t.prince, prey = P.balls.find((q) => q.ride.phase === 1), down = P.balls.find((q) => q.ride.phase === 2);
    if (prey) spot.copy(V(prey.x, prey.y + 0.013, prey.z + 0.012)); else spot.copy(rest).add(m1.set(0.006 * Math.sin(now * 0.8), 0.003 * Math.sin(now * 1.7), 0));
    headAt.lerp(spot, k1(prey ? 16 : 5));
    head.position.copy(headAt);
    head.rotation.set(prey ? 0.55 : 0.08 * Math.sin(now * 1.1), prey || down ? 0 : 0.5 * Math.sin(now * 0.6), 0);
    const gape = stage.ease('gape', prey ? 0.62 : P.gulp > 0.5 || (game.lockLit && !game.multi) ? 0.16 + 0.12 * Math.sin(now * 6) : 0.03, 14);
    beaks[0].rotation.x = -gape; beaks[1].rotation.x = gape;
    neck.forEach((n, i) => {
      const u = (i + 0.5) / 9, v = 1 - u; m1.copy(root).lerp(headAt, 0.5); m1.y = Math.max(root.y, headAt.y) + 0.004; m1.z -= 0.004;
      n.position.set(0, 0, 0).addScaledVector(root, v * v).addScaledVector(m1, 2 * u * v).addScaledVector(headAt, u * u);
      const bulge = down ? Math.exp(-((n.position.distanceTo(p0.set(down.x - O, down.z, -down.y)) / 0.012) ** 2)) : 0; n.scale.setScalar(1 + 1.5 * bulge);
    });
    seenGulp = !!prey; void seenGulp;
    const afloat = P.balls.filter((q) => q.ride.phase === 3);
    bubbles.forEach((m, i) => { const q = afloat[i]; m.visible = !!q; if (!q) return; m.position.set(q.x - O, q.z, -q.y); const s = Math.min(1, 0.3 + q.ride.t * 2 + (q.ride.fall ? 1 : 0)), wob = 0.03 * Math.sin(now * 5 + i); m.scale.set(s * (1 + wob), s * (1 - wob), s); });
    burst.visible = P.burst > 0; if (P.burst > 0) { burst.position.set(P.spot[0] - O, P.spot[2], -P.spot[1]); burst.scale.setScalar(1 + 1.4 * (1 - P.burst)); }
    // Harpe.
    strings.forEach((s, i) => { const age = game.now - (game.plucked?.[i] ?? -9), a = age >= 0 && age < 2 ? 0.0052 * Math.exp(-age * 3.2) * Math.sin(age * 82) : 0; p1.copy(s.a).lerp(s.b, 0.5); p1.z += a; p1.x -= Math.abs(a) * 0.3; stretch(s.m[0], s.a, p1); stretch(s.m[1], p1, s.b); });
    // L'homme-arbre suit la bille des yeux ; il ne fait face que pour le duel.
    const boss = game.guard || game.boss || game.mode?.final, ball = game.playing?.find((q) => !q.held) ?? null, goal = boss ? 0.12 * Math.sin(now * 2) : ball ? Math.max(-0.75, Math.min(0.75, (ball.x - H[0]) * 3.4)) - 0.1 : -0.55 + 0.25 * Math.sin(now * 0.5);
    look += (goal - look) * k1(3);
    const fed = Math.exp(-Math.max(0, game.now - (game.fedAt ?? -9)) * 1.6);
    J.rotation.set(-0.42 + 0.05 * Math.sin(now * 0.9) - 0.22 * fed * Math.sin(now * 12), look, 0.05 * Math.sin(now * 0.7) + (boss ? 0.06 * Math.sin(now * 9) : 0));
    gaze.position.set(0.0012 * Math.max(-1, Math.min(1, goal - look + Math.sin(now * 0.35))), 0, 0);
    hat.rotation.x = -0.12;
    hat.rotation.z = 0.03 * Math.sin(now * 1.3) + (wild ? 0.05 * Math.sin(now * 8) : 0);
    pipe.scale.set(1, 1 + (wild ? 0.14 * Math.sin(now * 8) : 0.03 * Math.sin(now * 1.6)), 1);
    walkers.forEach((g, i) => { g.rotation.y = now * (wild ? 1.8 : 0.35) + i * 2.1; g.children[0].rotation.x = 0.12 * Math.sin(now * 6 + i * 2); });
    tavern.value = off * (0.8 + 0.2 * Math.sin(now * 9) + 1.6 * fed + (b.eaten ? 0.7 : 0));
  };
}
void PRINCE; void box; void plate;
