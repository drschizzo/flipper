// Pièces mobiles de la Manche : le grand moulin et le géant qui dort dedans, Quichotte à la lance, Sancho sur son grison,
// les moutons, le plat à barbe, l'auberge qui se croit un château, les moulins de la crête et leur ciel.
import * as THREE from 'three/webgpu';
import { uniform } from 'three/tsl';
import { AXIS, LANE, LEFT, X } from '../../kit/cabinet.js';
import { V, ball3, box, cyl, fuse, hoop, slab, standing, tube, turned } from '../../view/geo.js';
import { signs } from '../../view/bonus.js';
import { hatchway, markers, printed } from '../../view/window.js';
import { FONT, sun } from './art.js';
import { HOUSE, LAND, RIDGE, ground, land } from './look.js';
import { BASIN, INN, LANCE, MILL, MILLS, RAMPS, SANCHO, SUN } from './plan.js';

const O = AXIS, TAU = Math.PI * 2;
export const face = () => false;
const TITLES = [['AMADIS', 'DE GAULE', '#6e2018'], ['TIRANT', 'LE BLANC', '#234a7c'], ['PALMERIN', 'D’OLIVE', '#2c4f36']];
/** Romans de chevalerie : plats de cuir, titre et fleuron d'or. */
export function dropFace(stage, g, s, w) {
  const [a, b, c] = TITLES[s.index % 3];
  stage.add(slab(w, 0.028, 0.0034).translate(0, 0.014, 0), stage.mat(c, { rough: 0.35 }), g);
  stage.add(slab(w - 0.0016, 0.0008, 0.0026).translate(0, 0.0283, 0), stage.mat('#ecdfba', { rough: 0.7 }), g);
  const p = stage.panel(w - 0.0008, 0.0272, (q, W, H) => {
    q.fillStyle = c; q.fillRect(0, 0, W, H);
    const shade = q.createLinearGradient(0, 0, W, H); shade.addColorStop(0, 'rgba(255,220,170,.22)'); shade.addColorStop(1, 'rgba(0,0,0,.4)'); q.fillStyle = shade; q.fillRect(0, 0, W, H);
    q.strokeStyle = q.fillStyle = '#eec465'; q.lineWidth = 5; q.strokeRect(13, 13, W - 26, H - 26); q.lineWidth = 2; q.strokeRect(22, 22, W - 44, H - 44);
    q.textAlign = 'center'; q.textBaseline = 'middle';
    let h = 48; do q.font = `bold ${h--}px ${FONT}`; while (q.measureText(a).width > W - 60); q.fillText(a, W / 2, H * 0.2);
    h = 32; do q.font = `${h--}px ${FONT}`; while (q.measureText(b).width > W - 66); q.fillText(b, W / 2, H * 0.32);
    // Fleuron : un heaume, une épée, un olivier.
    q.save(); q.translate(W / 2, H * 0.66); q.lineWidth = 6; q.lineCap = 'round'; q.beginPath();
    if (s.index === 0) { q.arc(0, -4, 34, Math.PI, 0); q.lineTo(34, 34); q.lineTo(-34, 34); q.closePath(); q.moveTo(-30, 4); q.lineTo(30, 4); q.moveTo(0, 4); q.lineTo(0, 34); q.moveTo(0, -38); q.quadraticCurveTo(30, -74, 52, -36); }
    if (s.index === 1) { q.moveTo(0, -62); q.lineTo(0, 46); q.moveTo(-28, 18); q.lineTo(28, 18); q.moveTo(-9, -46); q.lineTo(0, -64); q.lineTo(9, -46); }
    if (s.index === 2) { q.moveTo(0, 52); q.lineTo(0, -46); for (let i = 0; i < 5; i++) for (const m of [-1, 1]) { q.moveTo(0, 30 - i * 19); q.quadraticCurveTo(m * 26, 22 - i * 19, m * (38 - i * 5), 2 - i * 19); } }
    q.stroke(); q.restore();
  }, { px: 256, parent: g, level: 0.72 });
  p.mesh.position.set(0, 0.0141, 0.0019);
  return true;
}

/** Ciel de midi sur la Manche ; `mad` : le même, quand on a trop lu. */
function heaven(c, W, H, mad) {
  const s = c.createLinearGradient(0, 0, 0, H);
  for (const [t, k] of mad ? [[0, '#1a0f24'], [0.4, '#5c1c22'], [0.75, '#c0522a'], [1, '#f0b060']] : [[0, '#1f57a8'], [0.45, '#4d8ccc'], [0.8, '#a9cde6'], [1, '#f4e6c4']]) s.addColorStop(t, k);
  c.fillStyle = s; c.fillRect(0, 0, W, H);
  let q = mad ? 23 : 11; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  const ink = mad ? 'rgba(30,8,12,' : 'rgba(18,48,104,';
  // Ciel gravé : de longues tailles horizontales.
  for (let y = 2; y < H * 0.8; y += 5) { c.strokeStyle = `${ink}${0.42 * (1 - y / H)})`; c.lineWidth = 1.9 * (1 - y / H) + 0.3; c.beginPath(); for (let x = 0; x <= W; x += 24) c.lineTo(x, y + 2 * Math.sin(x * 0.011 + y * 0.09)); c.stroke(); }
  const puff = (x, y, R) => { const g = c.createRadialGradient(x - R * 0.35, y - R * 0.4, R * 0.1, x, y, R); for (const [t, k] of mad ? [[0, '#ffd08a'], [0.6, '#b0502e'], [1, '#5a1c20']] : [[0, '#ffffff'], [0.65, '#f4ecd8'], [1, '#b9cbdc']]) g.addColorStop(t, k); c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill(); c.strokeStyle = `${ink}.5)`; c.lineWidth = 1.6; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(x, y, R * (0.95 - i * 0.09), 0.1 + i * 0.08, 1.7 - i * 0.1); c.stroke(); } };
  const heap = (x, y, R) => { for (const [a, b, k] of [[-1.5, 0.3, 0.55], [1.5, 0.3, 0.5], [-0.8, -0.1, 0.75], [0.8, 0, 0.7], [0, -0.35, 0.9], [-0.4, 0.4, 0.6], [0.5, 0.42, 0.6]]) puff(x + a * R, y + b * R, R * k); };
  if (!mad) { heap(W * 0.14, H * 0.36, 62); heap(W * 0.83, H * 0.3, 74); heap(W * 0.5, H * 0.18, 42); heap(W * 0.33, H * 0.6, 30); heap(W * 0.68, H * 0.62, 34); return; }
  // Trois géants se lèvent derrière la crête.
  const giant = (x, y, k, m) => {
    c.save(); c.translate(x, y); c.scale(k * m, k); c.lineJoin = c.lineCap = 'round';
    const fill = c.createLinearGradient(-70, -260, 90, 60); for (const [t, q] of [[0, '#ffd694'], [0.5, '#e07a3e'], [1, '#6e1f22']]) fill.addColorStop(t, q);
    const shape = (p, w = 3) => { c.beginPath(); p.forEach((v, i) => (v.length === 2 ? c[i ? 'lineTo' : 'moveTo'](...v) : c.quadraticCurveTo(...v))); c.closePath(); c.fillStyle = fill; c.fill(); c.strokeStyle = '#3c0d14'; c.lineWidth = w; c.stroke(); };
    const cut = (p, n, dx, dy) => { c.strokeStyle = 'rgba(60,13,20,.6)'; for (let i = 0; i < n; i++) { c.lineWidth = 2.6 * (1 - i / n) + 0.4; c.beginPath(); c.moveTo(p[0] + dx * i, p[1] + dy * i); c.quadraticCurveTo(p[2] + dx * i, p[3] + dy * i, p[4] + dx * i, p[5] + dy * i); c.stroke(); } };
    // Massue levée, bras noués, torse, tête à grande barbe, bonnet de meunier.
    shape([[-112, -236], [-150, -300, -128, -356], [-104, -372, -92, -346], [-88, -300, -92, -232]]);
    shape([[-40, -122], [-92, -150, -128, -170], [-140, -196, -122, -232], [-108, -250, -84, -236], [-82, -214, -92, -190], [-60, -172, -30, -152]]); cut([-124, -176, -96, -160, -60, -142], 5, 3, 7);
    shape([[40, -122], [96, -116, 128, -96], [158, -120, 160, -160], [146, -184, 128, -166], [128, -142, 116, -128], [80, -150, 34, -152]]);
    shape([[-50, -136], [0, -160, 50, -136], [92, -110, 80, -20], [84, 30, 70, 90], [-70, 90], [-84, 30, -80, -20], [-92, -110, -50, -136]]);
    cut([-66, -60, -34, -34, -4, -62], 6, 0, 9); cut([4, -62, 38, -34, 68, -60], 6, 0, 9); cut([76, -40, 60, 20, 66, 80], 9, -5, 0);
    shape([[-36, -186], [-40, -232, 0, -236], [40, -232, 36, -186], [34, -160, 0, -152], [-34, -160, -36, -186]]);
    c.fillStyle = '#fff0c4'; c.strokeStyle = '#3c0d14'; c.lineWidth = 2; for (const e of [-14, 14]) { c.beginPath(); c.ellipse(e, -196, 7, 4, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(e - 13, -208 + (e > 0 ? 6 : 0)); c.lineTo(e + 13, -208 + (e > 0 ? 0 : 6)); c.lineWidth = 5; c.stroke(); c.lineWidth = 2; }
    c.beginPath(); c.moveTo(-3, -196); c.quadraticCurveTo(-9, -180, 2, -178); c.stroke();
    c.fillStyle = '#7e2a20'; c.beginPath(); c.moveTo(-37, -186); c.quadraticCurveTo(-20, -168, 0, -172); c.quadraticCurveTo(20, -168, 37, -186); c.quadraticCurveTo(46, -130, 0, -96); c.quadraticCurveTo(-46, -130, -37, -186); c.fill(); c.stroke();
    c.strokeStyle = '#ffc27a'; c.lineWidth = 1.6; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(i * 7, -166); c.quadraticCurveTo(i * 8.5, -136, i * 3, -108); c.stroke(); }
    shape([[-46, -214], [0, -234, 46, -214], [20, -262, 0, -296], [-20, -262, -46, -214]]); cut([-30, -222, -14, -250, -2, -284], 6, 7, 0);
    c.restore();
  };
  heap(W * 0.5, H * 0.16, 40); giant(W * 0.52, H * 0.72, 0.7, 1); giant(W * 0.17, H * 0.86, 1.12, 1); giant(W * 0.83, H * 0.88, 1.2, -1);
}

/** La plaine vue de haut : parcelles, sillons, haies, chemin ; l'ombre au pied des moulins. */
function fields(c, W, H) {
  let q = 71; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, k = W / (LAND.x1 - LAND.x0), at = (x, y) => [(x - LAND.x0) * k, H - (y - LAND.y0) * k];
  const kinds = [['#e0b257', '#a8742a'], ['#c07a42', '#7a4420'], ['#ecca7e', '#b88a3c'], ['#b0683a', '#6e3a1c'], ['#a9a45a', '#6c6a30'], ['#d8b06a', '#96682e'], ['#dc9a4a', '#955a20']], seeds = Array.from({ length: 74 }, (_, i) => [r() * W, r() * H, i % kinds.length, r() * 3.14]);
  c.fillStyle = '#d8b06a'; c.fillRect(0, 0, W, H); c.lineJoin = c.lineCap = 'round';
  for (const s of seeds) {
    let p = [[0, 0], [W, 0], [W, H], [0, H]];
    for (const o of seeds) { if (o === s) continue; const mx = (s[0] + o[0]) / 2, my = (s[1] + o[1]) / 2, nx = o[0] - s[0], ny = o[1] - s[1], side = ([x, y]) => (x - mx) * nx + (y - my) * ny, out = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length], d = side(a), e = side(b); if (d <= 0) out.push(a); if (d * e < 0) { const t = d / (d - e); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }); p = out; }
    if (p.length < 3) continue;
    const [fill, ink] = kinds[s[2]], path = () => { c.beginPath(); p.forEach((a, i) => { const b = p[(i + 1) % p.length], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; i ? c.quadraticCurveTo(...a, ...m) : c.moveTo(...m); }); const m = [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2]; c.quadraticCurveTo(...p[0], ...m); c.closePath(); };
    path(); c.fillStyle = fill; c.fill(); c.save(); path(); c.clip(); c.translate(s[0], s[1]); c.rotate(s[3]);
    for (let y = -420; y < 420; y += s[2] % 2 ? 13 : 8) { c.strokeStyle = ink; c.globalAlpha = 0.6; c.lineWidth = s[2] % 2 ? 4 : 2; c.beginPath(); for (let x = -420; x <= 420; x += 30) c.lineTo(x, y + 4 * Math.sin(x * 0.012 + s[0])); c.stroke(); }
    c.restore(); path(); c.globalAlpha = 1; c.strokeStyle = '#6d7038'; c.lineWidth = 7; c.stroke(); c.strokeStyle = '#4a3a1c'; c.lineWidth = 1.6; c.stroke();
  }
  for (const [w, col] of [[30, '#7a5a30'], [25, '#f0dcae'], [3, '#c8a468']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40; c.lineTo(...at(X(-0.02 - 0.09 * t + 0.03 * Math.sin(t * 6)), 1.2 + 0.18 * t)); } c.stroke(); }
  const shade = (x, y, rad) => { const [a, b] = at(x, y), g = c.createRadialGradient(a, b, 0, a, b, rad * k); g.addColorStop(0, 'rgba(50,25,8,.75)'); g.addColorStop(0.55, 'rgba(50,25,8,.4)'); g.addColorStop(1, 'rgba(50,25,8,0)'); c.fillStyle = g; c.fillRect(a - rad * k, b - rad * k, 2 * rad * k, 2 * rad * k); };
  for (const [u, y, s] of RIDGE) shade(X(u) + 0.004, y - 0.004, 0.03 * s); shade(X(0.178), 1.385, 0.045); shade(X(0.095), 1.402, 0.036);
  for (let i = 0; i < 30; i++) shade(X(0.045 + (i % 6) * 0.026 + (((i / 6) | 0) % 2) * 0.013), 1.262 + ((i / 6) | 0) * 0.0235, 0.0085);
}
/** Aile de moulin, pointe en bas (−z) : bras, lattes, toile gonflée. `r0`, `r1` : du moyeu au bout ; `w` : largeur. */
const lattice = (r0, r1, w, e = 0.0011, bars = 7) => fuse(
  ...Array.from({ length: bars + 1 }, (_, i) => { const z = -(r0 + ((r1 - r0) * i) / bars); return tube([[O, 0, z], [O + w, 0, z]], e, { sides: 6 }); }),
  ...[0.36, 0.7, 1].map((k) => tube([[O + w * k, 0, -r0], [O + w * k, 0, -r1]], e, { sides: 6 })),
);
const canvas = (r0, r1, w, belly = 0.0024) => {
  const g = new THREE.PlaneGeometry(w, r1 - r0, 10, 16).translate(w / 2, -(r0 + r1) / 2, 0), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w, v = (-p.getY(i) - r0) / (r1 - r0); p.setZ(i, -belly * Math.sin(Math.PI * u) * (0.6 + 0.4 * Math.sin(Math.PI * v)) - 0.0013 - 0.0003 * (1 + Math.sin(v * 44))); }
  g.computeVertexNormals();
  return g;
};
const limb = (p, r0, r1 = r0, o = {}) => tube(p, (t) => r0 + (r1 - r0) * t, { sides: 12, ...o });

const BEACONS = [['chevauchee', RAMPS.chevauchee[0][0], 0.64], ['lice', LANCE.at, 0.705, 0.02], ['moulin', MILL.x, 0.722, 0.02], ['sierra', RAMPS.sierra[0][0], 0.64], ['auberge', INN.x, 0.64], ['orbite-d', 0.5265, 0.7]];
const NIGHT = [['livre', X(0.07), 0.69, 0, 0.014], ['petits', X(-0.0755), 0.74, 0, 0.012], ['mouton', 0.034, 0.515, 0, 0.012], ['tourniquet', 0.5265, 0.755], ['sancho', SANCHO.x, SANCHO.y - 0.04, 0, 0.03], ['plat', BASIN.x, BASIN.y - 0.06, 0, 0.03]];

export function live(stage) {
  const t = stage.table, { steel, brass, dark } = stage;
  const paint = (c, rough = 0.4) => stage.mat(c, { rough }), metal = (c, rough = 0.22) => stage.mat(c, { metal: true, rough });
  const gold = metal([0.95, 0.66, 0.24], 0.18), lime = paint('#efe8d8', 0.6), oak = paint('#8a5a30', 0.5), umber = paint('#4a2d1a', 0.5), linen = paint('#f3e7c9', 0.65), madder = paint('#94271f', 0.35), indigo = paint('#2c4f92', 0.4), skin = paint('#d9a37c', 0.5), iron = metal([0.32, 0.31, 0.3], 0.34), armor = metal([0.72, 0.75, 0.78], 0.24);
  const both = (m) => ((m.side = THREE.DoubleSide), m);
  const lamp = (geo, c, parent, k) => stage.lamp(geo, c, parent, k).level;

  // Le ciel de la Manche, et derrière lui celui des géants.
  const w = LANE.right - LEFT - 0.004, sky = stage.panel(w, 0.24, (c, W, H) => heaven(c, W, H, false), { px: 1400, level: 0.9 }), fury = stage.panel(w, 0.24, (c, W, H) => heaven(c, W, H, true), { px: 1400, level: 0.9 }), veil = uniform(0);
  sky.mesh.position.copy(V(LEFT + 0.002 + w / 2, 1.4335, 0.168));
  fury.mesh.position.copy(V(LEFT + 0.002 + w / 2, 1.4325, 0.168));
  fury.mesh.material.transparent = true; fury.mesh.material.opacityNode = veil; fury.mesh.renderOrder = 1;

  // La plaine, peinte : pièces de terre, sillons au burin, chemin de poussière.
  { const q = ground(150, 110), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q.pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(q.uv, 2)); g.setIndex(q.idx); g.computeVertexNormals();
    const c = document.createElement('canvas'); c.width = 2048; c.height = Math.round((2048 * (LAND.y1 - LAND.y0)) / (LAND.x1 - LAND.x0)); fields(c.getContext('2d'), c.width, c.height);
    const map = Object.assign(new THREE.CanvasTexture(c), { colorSpace: THREE.SRGBColorSpace, anisotropy: 8 }); stage.add(g, stage.mat('#fff', { rough: 0.9, map })); }

  // ── Le grand moulin
  const T = { x: MILL.x, y: MILL.tower };
  const cap = stage.group(V(T.x, T.y, 0.1012)), straw = [paint('#b98d47', 0.8), paint('#a0763a', 0.8), paint('#cda55c', 0.8)];
  const cone = (h) => 0.0425 * (1 - h / 0.064) ** 0.86;
  stage.add(turned([[0.0405, 0], [cone(0.006) - 0.0016, 0.006], [cone(0.02) - 0.002, 0.02], [cone(0.04) - 0.002, 0.04], [0.0022, 0.061], [0, 0.062]], null, 40), straw[1], cap);
  const strands = [[], [], []];
  for (let i = 0; i < 168; i++) { const a = (i * TAU) / 168, row = i % 3, h0 = [-0.0026, 0.0135, 0.031][row], h1 = [0.024, 0.042, 0.0625][row], q = 0.0012 * Math.sin(i * 7.3); strands[(i * 5) % 3].push(tube(Array.from({ length: 5 }, (_, j) => { const h = h0 + ((h1 - h0) * j) / 4 + (j ? 0 : q), r = cone(Math.max(0, h)) + 0.0011 * (1 - j / 5) + 0.0004; return [O + r * Math.cos(a), r * Math.sin(a), h]; }), (u) => 0.0014 - 0.0005 * u, { sides: 5 })); }
  strands.forEach((l, i) => stage.add(fuse(...l), straw[i], cap));
  stage.add(fuse(hoop(O, 0, 0.0135, cone(0.0135) + 0.0016, 0.0011, 'z', { n: 60 }), hoop(O, 0, 0.0305, cone(0.0305) + 0.0016, 0.0011, 'z', { n: 50 })), oak, cap);
  stage.add(fuse(turned([[0.0036, 0.058], [0.0044, 0.0605], [0.002, 0.066], [0, 0.0665]], null, 18)), umber, cap);
  const vane = stage.group(new THREE.Vector3(0, 0.0665, 0), cap);
  stage.add(fuse(tube([[O, 0, 0], [O, 0, 0.013]], 0.0011, { sides: 6 }), standing([[O - 0.011, 0.0085], [O + 0.004, 0.0085], [O + 0.004, 0.007], [O + 0.0105, 0.0098], [O + 0.004, 0.0126], [O + 0.004, 0.0111], [O - 0.011, 0.0125], [O - 0.0075, 0.0105]], -0.0005, 0.001, { bevel: 0 })), gold, vane);
  // Yeux : deux lucarnes de chaume, qui s'ouvrent.
  const eyes = [-1, 1].map((m) => {
    const g = stage.group(new THREE.Vector3(m * 0.0165, 0.0265, 0.0205), cap); g.scale.setScalar(1.18);
    stage.add(ball3(O, 0, 0, 0.0082, { sy: 0.8, n: 26 }), linen, g);
    const iris = stage.group(new THREE.Vector3(0, 0, 0), g), glow = lamp(ball3(O, -0.0046, 0, 0.0043, { sy: 0.72, n: 20 }), [1, 0.42, 0.06], iris, 0.6);
    stage.add(ball3(O, -0.0068, 0, 0.0018, { sy: 0.7, n: 14 }), dark, iris);
    const lid = stage.group(new THREE.Vector3(), g), shell = new THREE.SphereGeometry(0.0089, 30, 14, 0, TAU, 0, Math.PI / 2).scale(1, 1, 0.86);
    const low = stage.group(new THREE.Vector3(), g);
    stage.add(shell, straw[1], lid); stage.add(fuse(...Array.from({ length: 13 }, (_, i) => { const a = -0.1 + (i * (Math.PI + 0.2)) / 12; return tube([[O, -0.0006, 0.0093], [O + 0.0064 * Math.cos(a), -0.0056 * Math.sin(a), 0.0068], [O + 0.0094 * Math.cos(a), -0.0083 * Math.sin(a), 0.0004]], 0.0009, { sides: 5 }); })), straw[2], lid);
    stage.add(shell.clone().rotateX(Math.PI), straw[0], low);
    const brow = stage.group(new THREE.Vector3(0, 0.0098, 0.0036), g);
    stage.add(fuse(...Array.from({ length: 9 }, (_, i) => { const u = (i - 4) * 0.0024; return tube([[O + u, 0.002, 0], [O + u * 1.12, -0.0036, 0.0016], [O + u * 1.3, -0.0066, -0.0012]], (k) => 0.0017 - 0.0011 * k, { sides: 6 }); })), umber, brow);
    return { lid, low, iris, glow, brow, m };
  });
  // Bouche : deux vantaux dans le crépi, et derrière, des dents de bois.
  const rFront = (z) => 0.0394 - ((z - 0.037) / 0.0615) * 0.0028;
  const mouth = stage.group(V(T.x, T.y - rFront(0.068), 0.068)), mw = 0.0135, half = 0.0098;
  const lips = Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * TAU; return [O + mw * Math.cos(a), 0.0028 * (Math.cos(a) ** 2) - 0.0002, half * Math.sin(a) * (Math.sin(a) > 0 ? 0.8 : 1)]; });
  stage.add(tube(lips, 0.0016, { sides: 8 }), oak, mouth);
  const throat = lamp(new THREE.CircleGeometry(1, 40).scale(mw - 0.0006, half * 0.88, 1).translate(0, -0.0006, -0.0012), [1, 0.2, 0.04], mouth, 0.1);
  stage.add(new THREE.CircleGeometry(1, 40).scale(mw - 0.0006, half * 0.9, 1).translate(0, -0.0006, -0.002), dark, mouth);
  const fangs = [1, -1].map((m) => { const g = stage.group(new THREE.Vector3(0, 0, 0.0004), mouth); stage.add(fuse(...Array.from({ length: 6 }, (_, i) => { const x = (i - 2.5) * 0.0039, h = half * (m > 0 ? 0.78 : 0.95) * Math.sqrt(Math.max(0.1, 1 - (x / mw) ** 2)); return slab(0.0031, 0.0046, 0.0016).translate(x, m * (h - 0.0022), 0); })), linen, g); return g; });
  const doors = [-1, 1].map((m) => { const g = stage.group(new THREE.Vector3(m * mw, 0, 0.001), mouth), s = new THREE.Shape(); s.moveTo(-m * mw + m * 0.0002, -half * 0.96); for (let i = 0; i <= 14; i++) { const a = -Math.PI / 2 + (i / 14) * Math.PI, z = Math.sin(a); s.lineTo(m * (mw - 0.0006) * Math.cos(a) - m * mw, half * (z > 0 ? 0.78 : 0.96) * z); } s.closePath(); const e = new THREE.ExtrudeGeometry(s, { depth: 0.0011, bevelEnabled: false }); stage.add(e, both(paint('#7b4c28', 0.5)), g); stage.add(fuse(box(O - m * mw + (m > 0 ? 0.0004 : -0.0104), -0.0019, 0.0024, O - m * mw + (m > 0 ? 0.0104 : -0.0004), -0.0011, 0.0036), box(O - m * mw + (m > 0 ? 0.0004 : -0.0104), -0.0019, -0.0046, O - m * mw + (m > 0 ? 0.0104 : -0.0004), -0.0011, -0.0034)), iron, g); return g; });
  // Bras : repliés derrière la tour tant qu'on a sa raison.
  const arms = [-1, 1].map((m) => {
    const root = stage.group(V(T.x + m * 0.02, T.y + 0.0215, 0.084)), upper = stage.group(new THREE.Vector3(), root), elbow = stage.group(new THREE.Vector3(m * 0.044, 0, 0), upper), hand = stage.group(new THREE.Vector3(m * 0.04, 0, 0), elbow);
    stage.add(fuse(ball3(O, 0, 0, 0.0112, { n: 24 }), limb([[O, 0, 0], [O + m * 0.014, 0, 0.002], [O + m * 0.032, 0, 0.0008], [O + m * 0.044, 0, 0]], 0.0098, 0.0076, { step: 0.003 }), ball3(O + m * 0.017, 0, 0.0036, 0.0095, { sx: 1.35, n: 22 })), lime, upper);
    stage.add(fuse(ball3(O, 0, 0, 0.0082, { n: 20 }), limb([[O, 0, 0], [O + m * 0.013, 0, 0], [O + m * 0.034, 0, 0]], 0.0088, 0.0058)), lime, elbow);
    stage.add(fuse(turned([[0.0066, 0], [0.0084, 0.0012], [0.0084, 0.0072], [0.0066, 0.0084]], null, 24)).rotateZ(-m * Math.PI / 2).translate(m * 0.026, 0, 0), indigo, elbow);
    stage.add(fuse(hoop(O + m * 0.0272, 0, 0, 0.0085, 0.0009, 'x', { n: 26 }), hoop(O + m * 0.0332, 0, 0, 0.0085, 0.0009, 'x', { n: 26 })), gold, elbow);
    // Le poing : paume, quatre doigts, le pouce.
    stage.add(fuse(ball3(O + m * 0.0052, 0, 0, 0.0078, { sy: 0.86, n: 22 }), ...[-1.5, -0.5, 0.5, 1.5].map((i) => limb([[O + m * 0.0088, 0.0036, i * 0.0037], [O + m * 0.0138, -0.0006, i * 0.0039], [O + m * 0.0104, -0.0064, i * 0.0037], [O + m * 0.0054, -0.0062, i * 0.0035]], 0.0023, 0.0021, { step: 0.0015 })), limb([[O + m * 0.002, -0.005, 0.006], [O + m * 0.0068, -0.0094, 0.0042], [O + m * 0.0106, -0.0088, 0.0006]], 0.0025, 0.0021, { step: 0.0015 })), lime, hand);
    if (m > 0) { stage.add(limb([[O + 0.008, -0.0036, -0.015], [O + 0.008, -0.0036, 0.012], [O + 0.0085, -0.0036, 0.034], [O + 0.009, -0.0036, 0.05]], 0.0026, 0.0068, { step: 0.004 }), oak, hand); stage.add(fuse(ball3(O + 0.009, -0.0036, 0.05, 0.0068, { n: 18 })), oak, hand); stage.add(fuse(...Array.from({ length: 12 }, (_, i) => { const a = i * 2.4, z = 0.028 + i * 0.002, r = 0.0045 + i * 0.0002; return ball3(O + 0.0087 + r * Math.cos(a), -0.0036 + r * Math.sin(a), z, 0.0014, { n: 8 }); })), iron, hand); }
    return { m, root, upper, elbow, hand };
  });
  // Arbre, moyeu — le nez — et les quatre ailes.
  const hub = stage.group(V(MILL.x, MILL.y, MILL.z));
  stage.add(fuse(cyl(O, 0.03, 0, 0.0046, 0.0052, 0.058, { axis: 'y', n: 22 })), umber, hub);
  stage.add(fuse(turned([[0.0092, 0], [0.0098, 0.002], [0.0098, 0.0088], [0.0078, 0.011], [0.0052, 0.0135], [0, 0.0145]], null, 28).rotateX(Math.PI / 2).translate(0, 0, -0.004)), oak, hub);
  stage.add(fuse(hoop(O, 0.0014, 0, 0.0098, 0.0009, 'y', { n: 30 }), hoop(O, -0.0042, 0, 0.0098, 0.0009, 'y', { n: 30 })), iron, hub);
  const R = MILL.r, cup = 0.0149;
  const wing = {
    pole: fuse(limb([[O, 0, 0], [O, 0, -R + cup + 0.0006]], 0.0032, 0.0021), ...[-1, 1].map((q) => tube([[O, 0, -R + cup + 0.004], [O + 0.0042, q * 0.0072, -R + cup + 0.0004], [O + cup, q * 0.0072, -R + 0.0004]], 0.0013, { sides: 7 }))),
    grid: lattice(0.021, R - cup - 0.0015, 0.0215), cloth: canvas(0.021, R - cup - 0.0015, 0.0215),
    scoop: (() => { const pos = [], idx = [], n = 16; for (let i = 0; i <= n; i++) { const a = 0.14 - (i / n) * 2.0; for (const q of [-1, 1]) pos.push(cup * Math.cos(a), -R + cup * Math.sin(a), q * 0.0074); if (i) { const o = (i - 1) * 2; idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2)); return g; })(),
    cup: fuse(...[-1, 1].map((q) => tube(Array.from({ length: 17 }, (_, i) => { const a = 0.14 - (i / 16) * 2.0; return [O + cup * Math.cos(a), q * 0.0076, -R + cup * Math.sin(a)]; }), 0.0012, { sides: 7 })), ...[0.14, -0.86, -1.86].map((a) => tube([[O + (cup + 0.0008) * Math.cos(a), -0.0078, -R + (cup + 0.0008) * Math.sin(a)], [O + (cup + 0.0008) * Math.cos(a), 0.0078, -R + (cup + 0.0008) * Math.sin(a)]], 0.0012, { sides: 7 }))),
    patch: fuse(slab(0.0075, 0.009, 0.0005).rotateZ(0.2).translate(0.0112, -0.043, -0.0009)),
  };
  const sails = Array.from({ length: 4 }, (_, i) => {
    const g = stage.group(new THREE.Vector3(), hub); g.rotation.z = (i * Math.PI) / 2;
    stage.add(wing.pole, oak, g); stage.add(wing.grid, oak, g); stage.add(wing.cup, iron, g); stage.add(wing.scoop, both(paint('#a06a38', 0.5)), g); stage.add(wing.cloth, both(paint(i % 2 ? '#f3e7c9' : '#ead9b0', 0.7)), g);
    if (i === 1 || i === 2) stage.add(wing.patch, i === 1 ? madder : indigo, g);
    return g;
  }); void sails;

  // ── Quichotte sur Rossinante, cheval de parade sur sa planche à roulettes
  const K = { x: LANCE.home, y: LANCE.y + 0.0035 }, ride = stage.group(V(K.x, K.y, 0)), nag = paint('#d9ccb2', 0.55), hoof = paint('#3a2a1e', 0.4), mane = paint('#6d5236', 0.7);
  stage.add(slab(0.05, 0.0028, 0.017).translate(0.0005, 0.0062, 0), oak, ride); stage.add(slab(0.0505, 0.0009, 0.0175).translate(0.0005, 0.0066, 0), gold, ride);
  const wheels = [-0.018, 0.019].map((x) => { const g = stage.group(new THREE.Vector3(x, 0.0042, 0), ride); stage.add(fuse(...[-1, 1].map((q) => cyl(O, q * 0.0094, 0, 0.0041, 0.0041, 0.0016, { axis: 'y', n: 20 })), cyl(O, 0, 0, 0.001, 0.001, 0.0185, { axis: 'y', n: 8 })), madder, g); stage.add(fuse(...[-1, 1].flatMap((q) => [0, 1, 2].map((i) => slab(0.0066, 0.0007, 0.0003).rotateZ((i * Math.PI) / 3).translate(0, 0, q * 0.0104)))), gold, g); return g; });
  const horse = stage.group(new THREE.Vector3(0, 0.0076, 0), ride);
  const P = (x, z, y = 0) => [O + x, y, z];
  stage.add(fuse(
    limb([P(-0.0165, 0.0222), P(-0.012, 0.0226), P(-0.003, 0.0212), P(0.007, 0.0216), P(0.0118, 0.0238)], 0.0056, 0.005, { step: 0.0012 }), ball3(O - 0.0148, 0, 0.0218, 0.0061, { sy: 0.88, n: 22 }), ball3(O + 0.0098, 0, 0.0216, 0.0058, { sy: 0.82, n: 20 }),
    limb([P(0.0105, 0.024), P(0.0152, 0.0305), P(0.0186, 0.0368), P(0.0212, 0.0408)], 0.0046, 0.0027, { step: 0.0012 }), ball3(O + 0.0217, 0, 0.0406, 0.0031, { sy: 0.78, n: 16 }), limb([P(0.0214, 0.041), P(0.0258, 0.0368), P(0.0292, 0.0328)], 0.0028, 0.0018, { step: 0.0012 }), ball3(O + 0.0294, 0, 0.0325, 0.0021, { sy: 0.9, n: 14 }),
    ...[-1, 1].map((q) => limb([P(0.0199, 0.0424, q * 0.0014), P(0.0196, 0.0466, q * 0.0021)], 0.0011, 0.0005)),
    ...[[0.0112, 1, 0.003], [0.0092, -1, -0.0016]].map(([x, q, o]) => limb([P(x, 0.0195, q * 0.0034), P(x + o, 0.0118, q * 0.0036), P(x + o * 0.4, 0.0056, q * 0.0036), P(x + o * 0.9, 0.0008, q * 0.0036)], 0.0028, 0.0012, { step: 0.0012 })),
    ...[[-0.0152, 1, 0.0022], [-0.0172, -1, -0.001]].map(([x, q, o]) => limb([P(x, 0.0205, q * 0.0034), P(x + 0.0008 + o, 0.0132, q * 0.004), P(x - 0.0032 + o, 0.0082, q * 0.0038), P(x - 0.0012 + o, 0.0008, q * 0.0038)], 0.004, 0.0012, { step: 0.0012 })),
  ), nag, horse);
  stage.add(fuse(...[[0.0139, 1], [0.0078, -1], [-0.0142, 1], [-0.0194, -1]].map(([x, q]) => cyl(O + x, q * 0.0037, 0.001, 0.0018, 0.0014, 0.0022, { n: 12 })), ...[-1, 1].map((q) => ball3(O + 0.0236, q * 0.0021, 0.0402, 0.0006, { n: 8 })), ...[-1, 1].map((q) => ball3(O + 0.0303, q * 0.0011, 0.0326, 0.0005, { n: 8 }))), hoof, horse);
  stage.add(fuse(...Array.from({ length: 9 }, (_, i) => { const k = i / 8, x = 0.0104 + 0.0098 * k, z = 0.0285 + 0.0148 * k; return tube([P(x, z), P(x - 0.0024, z + 0.0006, 0.0008), P(x - 0.0042, z - 0.0034, 0.0014)], (u) => 0.0011 - 0.0007 * u, { sides: 6 }); }), tube([P(-0.0202, 0.0238), P(-0.0236, 0.0212), P(-0.0246, 0.0136), P(-0.0232, 0.0072)], (u) => 0.001 + 0.0016 * Math.sin(Math.PI * u) , { sides: 8, step: 0.0015 })), mane, horse);
  // Côtes, bride, housse.
  stage.add(fuse(...Array.from({ length: 5 }, (_, i) => tube(Array.from({ length: 9 }, (_, j) => { const a = -1.9 + (j * 3.8) / 8; return P(-0.0066 + i * 0.0023 - 0.0006 * Math.cos(a), 0.0212 - 0.0051 * Math.cos(a), 0.0052 * Math.sin(a) * 0.94); }), 0.00045, { sides: 5 }))), paint('#b9a888', 0.6), horse);
  stage.add(fuse(hoop(O + 0.0262, 0, 0.0365, 0.0028, 0.0005, 'x', { n: 18 }), ...[-1, 1].map((q) => tube([P(0.0268, 0.0355, q * 0.0025), P(0.0168, 0.0312, q * 0.0052), P(0.0064, 0.0352, q * 0.0028)], 0.0005, { sides: 5 })), turned([[0.0061, -0.0052], [0.0066, -0.004], [0.0062, 0.0034]], null, 24).rotateZ(Math.PI / 2).translate(-0.0012, 0.0212, 0)), madder, horse);
  const don = stage.group(new THREE.Vector3(-0.002, 0.026, 0), horse);
  stage.add(fuse(limb([P(0, 0.001), P(0.0004, 0.0075), P(0.001, 0.0145), P(0.0012, 0.018)], 0.0036, 0.003, { step: 0.0014 }), ball3(O + 0.0012, 0, 0.0122, 0.0046, { sy: 0.92, sz: 1.15, n: 22 }), ...[-1, 1].flatMap((q) => [limb([P(0.0002, 0.0012, q * 0.003), P(0.0062, -0.0032, q * 0.0062), P(0.0052, -0.0132, q * 0.0066)], 0.0024, 0.0014, { step: 0.0012 }), ball3(O + 0.0062, q * 0.0062, -0.0032, 0.0022, { n: 14 }), ball3(O + 0.0066, q * 0.0066, -0.0146, 0.0017, { sx: 1.8, n: 12 }), ball3(O + 0.0008, q * 0.0045, 0.0158, 0.0025, { n: 14 })]), limb([P(0.0008, 0.0155, 0.0046), P(-0.0012, 0.0098, 0.0064), P(0.0062, 0.0086, 0.0052)], 0.0017, 0.0014, { step: 0.0012 }), limb([P(0.0008, 0.0155, -0.0046), P(-0.0014, 0.0096, -0.0066), P(0.0058, 0.0105, -0.007)], 0.0017, 0.0014, { step: 0.0012 })), armor, don);
  const head = stage.group(new THREE.Vector3(0.0016, 0.0212, 0), don);
  stage.add(fuse(ball3(O, 0, 0.0018, 0.0027, { sy: 0.85, sz: 1.35, n: 18 }), limb([P(0.0022, 0.0022), P(0.004, 0.0009)], 0.0008, 0.0006), limb([P(-0.0004, -0.0034), P(-0.0004, 0)], 0.0015)), skin, head);
  stage.add(fuse(limb([P(0.0018, -0.0006), P(0.0032, -0.0036), P(0.004, -0.0068)], 0.0014, 0.0003, { step: 0.001 }), ...[-1, 1].map((q) => limb([P(0.0026, 0.0006, q * 0.0004), P(0.0042, 0.0002, q * 0.0024), P(0.0048, 0.0014, q * 0.0032)], 0.0005, 0.0002)), ball3(O - 0.001, 0, 0.0022, 0.0027, { sy: 0.95, sz: 1.2, n: 14 })), paint('#a89f92', 0.7), head);
  stage.add(turned([[0.0056, 0.0042], [0.0058, 0.0046], [0.0034, 0.0056], [0.0026, 0.0082], [0, 0.009]], null, 26), gold, head);
  // L'écu, à son bras gauche, vers nous.
  const shield = stage.group(new THREE.Vector3(0.0052, 0.0088, 0.0088), don); shield.rotation.y = 0.35;
  stage.add(new THREE.CylinderGeometry(0.0062, 0.0056, 0.0012, 28).scale(0.86, 1, 1).rotateX(Math.PI / 2), madder, shield); stage.add(fuse(new THREE.TorusGeometry(0.006, 0.0006, 7, 32).scale(0.86, 1, 1).translate(0, 0, 0.0005), ball3(O, -0.0008, 0, 0.0014, { n: 12 }), slab(0.0005, 0.0092, 0.0004).translate(0, 0, 0.0008), slab(0.0078, 0.0005, 0.0004).translate(0, 0, 0.0008)), gold, shield);
  const lance = stage.group(new THREE.Vector3(0.0058, 0.0365, 0.0074), horse);
  stage.add(limb([P(-0.02, 0), P(0.033, 0)], 0.0012, 0.0011), oak, lance);
  stage.add(fuse(turned([[0.0011, 0], [0.0034, 0.0014], [0.0014, 0.0062]], null, 20).rotateZ(-Math.PI / 2).translate(0.0016, 0, 0), limb([P(0.0325, 0), P(0.0355, 0), P(0.0405, 0)], 0.0016, 0.0003)), steel, lance);
  const pennon = stage.add(new THREE.PlaneGeometry(0.0115, 0.0058, 12, 1).translate(0.0245, -0.0032, 0), both(paint('#94271f', 0.5)), lance), rest = pennon.geometry.attributes.position.array.slice();

  // ── Sancho, son grison, et la barrière qu'ils poussent en tournant
  const S = SANCHO, turn = stage.group(V(S.x, S.y, 0)), ash = paint('#9a9084', 0.65), pale = paint('#ded3bf', 0.6);
  stage.add(fuse(turned([[0.0064, 0], [0.0064, 0.026], [0.0135, 0.0285], [0.0142, 0.0302], [0.0142, 0.032], [0, 0.0322]], null, 34)), oak, turn);
  stage.add(fuse(hoop(O, 0, 0.0303, 0.0143, 0.0009, 'z', { n: 40 })), gold, turn);
  stage.add(fuse(...[0.0085, 0.0225].map((z) => slab(S.length - 0.004, 0.0058, 0.0026).translate(S.length / 2 + 0.002, z, 0)), ...[0.013, 0.036, 0.0595].map((x) => slab(0.0046, 0.0235, 0.0038).translate(x, 0.0148, 0)), cyl(O + S.length - 0.001, 0, 0.0148, 0.0036, 0.0036, 0.0262, { n: 18 })), oak, turn);
  for (const [i, m] of [madder, linen, madder, linen].entries()) stage.add(fuse(slab(0.0115, 0.0044, 0.0032).translate(0.0185 + i * 0.0125, 0.0225, 0)), m, turn);
  const ass = stage.group(new THREE.Vector3(-0.001, 0.0322, 0), turn); ass.rotation.y = Math.PI;
  stage.add(fuse(ball3(O, 0, 0.0155, 0.0066, { sx: 1.75, sy: 0.92, n: 26 }), limb([P(0.0085, 0.0178), P(0.0132, 0.0232), P(0.0154, 0.0262)], 0.0046, 0.0032, { step: 0.0012 }), limb([P(0.0152, 0.0268), P(0.0192, 0.0238), P(0.0224, 0.0208)], 0.0036, 0.0026, { step: 0.0012 }), ...[[0.0078, 1], [0.0066, -1], [-0.0078, 1], [-0.0066, -1]].map(([x, q]) => limb([P(x, 0.0128, q * 0.0036), P(x + 0.0004, 0.0064, q * 0.0038), P(x, 0.0008, q * 0.0038)], 0.003, 0.0015, { step: 0.0015 })), tube([P(-0.0112, 0.0172), P(-0.0136, 0.0138), P(-0.0134, 0.0088)], 0.0008, { sides: 6 })), ash, ass);
  const ears = [-1, 1].map((q) => { const g = stage.group(new THREE.Vector3(0.0142, 0.0288, -q * 0.0018), ass); stage.add(fuse(limb([P(0, 0), P(-0.0012, 0.0052, q * 0.0008), P(-0.0008, 0.0102, q * 0.0016)], 0.0017, 0.0005, { step: 0.001 })), ash, g); return g; });
  stage.add(fuse(ball3(O + 0.0226, 0, 0.0204, 0.0028, { sy: 0.95, n: 16 }), ball3(O + 0.001, 0, 0.0106, 0.0046, { sx: 2, sy: 0.7, sz: 0.55, n: 18 })), pale, ass);
  stage.add(fuse(...[-1, 1].flatMap((q) => [ball3(O + 0.0172, q * 0.0028, 0.0262, 0.0007, { n: 8 }), ball3(O + 0.0244, q * 0.0014, 0.0206, 0.0005, { n: 8 })]), ball3(O - 0.0134, 0, 0.0078, 0.0013, { sz: 1.6, n: 10 })), hoof, ass);
  stage.add(fuse(...[-1, 1].map((q) => ball3(O - 0.0062, q * 0.0066, 0.0148, 0.0046, { sy: 0.55, sz: 1.05, n: 18 })), slab(0.0085, 0.0011, 0.0135).translate(-0.0062, 0.0221, 0)), paint('#b9792e', 0.7), ass);
  const man = stage.group(new THREE.Vector3(0.0012, 0.0212, 0), ass);
  stage.add(fuse(ball3(O, 0, 0.0055, 0.0061, { sz: 1.06, n: 24 }), ...[-1, 1].map((q) => limb([P(0, 0.0098, q * 0.0046), P(0.0028, 0.0056, q * 0.0068), P(0.0072, 0.0052, q * 0.0032)], 0.0019, 0.0015, { step: 0.0012 }))), linen, man);
  stage.add(fuse(turned([[0.0062, 0.0038], [0.0065, 0.0048], [0.0062, 0.0062]], null, 24)), madder, man); stage.add(fuse(...[-1, 1].map((q) => limb([P(0, 0.0014, q * 0.0042), P(0.0052, -0.001, q * 0.0076), P(0.0046, -0.0085, q * 0.0078)], 0.0028, 0.0019, { step: 0.0012 }))), umber, man);
  const noggin = stage.group(new THREE.Vector3(0.0006, 0.0142, 0), man);
  stage.add(fuse(ball3(O, 0, 0, 0.0036, { n: 20 }), ball3(O + 0.0036, 0, -0.0002, 0.0011, { n: 10 }), ...[-1, 1].map((q) => ball3(O + 0.0076 - 0.0006, q * 0.0032, -0.0092, 0.0017, { n: 10 }))), skin, noggin);
  stage.add(fuse(ball3(O + 0.0002, 0, -0.0012, 0.0036, { sz: 0.8, n: 16 }), ...[-1, 1].map((q) => ball3(O + 0.0029, q * 0.0013, 0.0011, 0.0005, { n: 8 }))), hoof, noggin);
  stage.add(turned([[0.0074, 0.0021], [0.0077, 0.0026], [0.0039, 0.0033], [0.0035, 0.0064], [0.002, 0.0074], [0, 0.0076]], null, 28), umber, noggin);

  // ── Moutons : boules de laine sur pattes noires ; la folie leur met un casque et une pique
  const fleece = (k) => fuse(ball3(O, 0, 0.0128, 0.0082, { sy: 1.28, n: 20 }), ...Array.from({ length: 34 }, (_, i) => { const a = i * 2.39996, z = 1 - (2 * (i + 0.5)) / 34, r = Math.sqrt(1 - z * z); return ball3(O + 0.0081 * r * Math.cos(a), 0.0105 * r * Math.sin(a), 0.0128 + 0.0076 * z, 0.0028 + 0.0005 * Math.sin(i * k), { n: 10 }); }), ball3(O, 0.0118, 0.0196, 0.0036, { n: 12 })), wool = paint('#f2ebdb', 0.85), coal = paint('#2b221d', 0.6);
  const flock = t.sheep.map((s, i) => {
    const g = stage.group(V(s.x, s.y, 0)), roll = stage.group(new THREE.Vector3(0, 0.0045, 0), g), b = stage.group(new THREE.Vector3(0, -0.0045, 0), roll);
    stage.add(fleece(7 + i), wool, b);
    stage.add(fuse(ball3(O, 0.0156, 0.0172, 0.0035, { sy: 1.4, n: 16 }), ...[-1, 1].map((q) => ball3(O + q * 0.0043, 0.0136, 0.0188, 0.0018, { sx: 1.5, sz: 0.6, n: 10 })), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([q, o]) => limb([[O + q * 0.0042, o * 0.0062, 0.0075], [O + q * 0.0042, o * 0.0062, 0.0004]], 0.0014, 0.0012))), coal, b);
    stage.add(fuse(...[-1, 1].map((q) => ball3(O + q * 0.0022, 0.0186, 0.0186, 0.0007, { n: 8 }))), linen, b);
    const war = stage.group(new THREE.Vector3(0, 0.0205, -0.0128), b);
    stage.add(fuse(turned([[0.0052, 0], [0.0054, 0.0005], [0.0037, 0.0012], [0.003, 0.0036], [0, 0.0048]], null, 20)), steel, war); stage.add(tube([[O + 0.006, -0.012, -0.016], [O + 0.006, -0.012, 0.018]], 0.0011, { sides: 7 }), oak, war); stage.add(fuse(turned([[0.0022, 0.018], [0, 0.0245]], [O + 0.006, -0.012, 0], 8)), steel, war); stage.add(standing([[O + 0.006, 0.0165], [O + 0.0175, 0.0132], [O + 0.006, 0.0098]], -0.0123, 0.0006, { bevel: 0 }), i % 2 ? indigo : madder, war);
    return { s, g, roll, war };
  });

  // ── L'armet de Mambrin : un plat à barbe de laiton, son échancrure tournée vers nous
  const B = BASIN, dish = stage.group(V(B.x, B.y, B.z)), kk = B.depth / (1 / B.r0 - 1 / B.r1), low = (r) => -kk * (1 / Math.max(B.r0, r) - 1 / B.r1);
  const bowl = (() => {
    const N = 128, pos = [], idx = [], rows = [];
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * TAU, d = Math.abs(Math.atan2(Math.sin(a + 0.79), Math.cos(a + 0.79))), cut = 1 - Math.min(1, Math.max(0, (d - 0.5) / 0.24)), s = cut * cut * (3 - 2 * cut), rim = 0.019 * (1 - s) + 0.0006, wide = 0.0125 * (1 - s) + 0.0012;
      const p = [[B.r0, low(B.r0) - 0.0016], [B.r0, low(B.r0)]]; for (let j = 1; j <= 14; j++) { const r = B.r0 + (B.r1 - B.r0) * (j / 14) ** 1.3; p.push([r, low(r)]); }
      for (let j = 1; j <= 4; j++) p.push([B.r1 + 0.0012 * (j / 4) ** 2, rim * (j / 4)]);
      p.push([B.r1 + 0.003 + wide * 0.5, rim + 0.0012], [B.r1 + 0.002 + wide, rim + 0.0007], [B.r1 + 0.0026 + wide, rim], [B.r1 + 0.002 + wide, rim - 0.0008], [B.r1 + 0.0034, rim - 0.0008], [B.r1 + 0.0016, 0], [B.r1 * 0.7, low(B.r1 * 0.7) - 0.0016], [B.r0 * 1.3, low(B.r0 * 1.3) - 0.0016], [B.r0, low(B.r0) - 0.0016]);
      rows.push(p.length); for (const [r, z] of p) pos.push(r * Math.cos(a), z, -r * Math.sin(a));
    }
    const m = rows[0]; for (let i = 0; i < N; i++) for (let j = 0; j < m - 1; j++) { const p = i * m + j, q = p + m; idx.push(p, q, p + 1, q, q + 1, p + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2)); return g;
  })();
  stage.add(bowl, both(metal([0.95, 0.66, 0.24], 0.14)), dish);
  stage.add(fuse(...Array.from({ length: 26 }, (_, i) => { const a = -0.79 + 0.92 + (i * (TAU - 1.84)) / 25; return ball3(O + (B.r1 + 0.0085) * Math.cos(a), (B.r1 + 0.0085) * Math.sin(a), 0.0208, 0.0011, { n: 8 }); })), brass, dish);
  const halo = lamp(hoop(O, 0, 0.0006, B.r1 - 0.0016, 0.0009, 'z', { n: 70, arc: TAU }), [1, 0.72, 0.2], dish, 0.1);

  // ── L'auberge : deux tourelles de château lui poussent quand la folie monte
  const H = HOUSE, keeps = [[H.x0 + 0.0095, 0.758, 1], [H.x1 - 0.0105, 0.7025, 0.86]].map(([x, y, k], i) => {
    const g = stage.group(V(x, y, 0.034)), slate = paint('#4d6f9c', 0.5), stone = paint('#d5c4a0', 0.65); g.scale.set(k, 1, k);
    stage.add(fuse(turned([[0.0092, 0], [0.0086, 0.058], [0.0102, 0.0605], [0.0102, 0.0645], [0, 0.0645]], null, 26), ...Array.from({ length: 8 }, (_, j) => { const a = (j * TAU) / 8; return slab(0.0036, 0.0036, 0.0026).rotateY(a + Math.PI / 2).translate(0.0092 * Math.cos(a), 0.066, -0.0092 * Math.sin(a)); })), stone, g);
    stage.add(turned([[0.0076, 0.0645], [0.0074, 0.066], [0.0008, 0.0845], [0, 0.085]], null, 24), slate, g); stage.add(fuse(tube([[O, 0, 0.084], [O, 0, 0.097]], 0.0011, { sides: 6 }), ball3(O, 0, 0.0975, 0.0016, { n: 10 })), gold, g);
    const flag = stage.group(new THREE.Vector3(0, 0.0915, 0), g); stage.add(standing([[O + 0.0008, 0.0032], [O + 0.0125, 0.0016], [O + 0.0086, 0], [O + 0.0125, -0.0018], [O + 0.0008, -0.0034]], -0.0004, 0.0008, { bevel: 0 }), i ? indigo : madder, flag);
    lamp(slab(0.0024, 0.0062, 0.0008).translate(0, 0.047, 0.0088), [1, 0.62, 0.2], g, 0.8);
    return { g, flag, home: 0.034 };
  });
  const flame = stage.group(V(X(0.066), 0.882, 0.0335 + 0.0225)), fire = lamp(ball3(O, 0, 0.0018, 0.0019, { sz: 2, n: 14 }), [1, 0.62, 0.16], flame, 1);

  // ── Les petits moulins, et ceux de la crête
  const small = { frame: fuse(...Array.from({ length: 4 }, (_, i) => fuse(tube([[O, 0, 0], [O, 0, -0.0275]], 0.0013, { sides: 7 }), lattice(0.0085, 0.0272, 0.0074, 0.0009, 4)).rotateZ((i * Math.PI) / 2))), cloth: fuse(...Array.from({ length: 4 }, (_, i) => canvas(0.0085, 0.0272, 0.0074, 0.0009).rotateZ((i * Math.PI) / 2))) };
  const vanes = MILLS.map(([x, y]) => {
    const g = stage.group(V(x, y - 0.0305, 0.0525)); stage.add(small.frame, umber, g); stage.add(small.cloth, both(paint('#f3e7c9', 0.7)), g); stage.add(ball3(O, -0.001, 0, 0.0031, { n: 14 }), gold, g);
    stage.add(cyl(x, y - 0.024, 0.0525, 0.0016, 0.0016, 0.0125, { axis: 'y', n: 12 }), umber);
    const look = [-1, 1].map((m) => lamp(ball3(x + m * 0.0078, y - 0.0205, 0.0585, 0.0031, { sy: 0.6, n: 14 }), [1, 0.16, 0.03], undefined, 0)), pupils = stage.add(fuse(...[-1, 1].map((m) => ball3(x + m * 0.0074, y - 0.0222, 0.0585, 0.0012, { sy: 0.6, n: 10 }))), dark), scowl = stage.add(fuse(...[-1, 1].map((m) => limb([[x + m * 0.0024, y - 0.0232, 0.0612], [x + m * 0.013, y - 0.0196, 0.0656]], 0.0016, 0.0011))), umber);
    return { g, look, pupils, scowl, x, y, v: 1, a: x * 40 };
  });
  const far = RIDGE.map(([u, y, s]) => { const x = X(u), k = s * 1.35, g = stage.group(V(x, y - 0.0145 * k, land(x, y) + 0.034 * k)); g.scale.setScalar(k * 0.78); stage.add(small.frame, umber, g); stage.add(small.cloth, linen, g); return { g, v: 0.5 + s * 0.6, a: u * 30 }; });

  // Dans la descente : le soleil s'ouvre.
  const print = printed(stage, SUN, 6, (d) => sun(d), ['#7a2408', '#ffd060']), open = hatchway(stage, SUN, { need: 6, hub: 0.0125, mats: print.mats, rim: brass }), light = markers(stage, [...BEACONS, ...NIGHT]);
  const choose = signs(stage, [[RAMPS.chevauchee[0][0], 0.607], [MILL.x, 0.66], [INN.x, 0.612]]);
  let gust = 0, dust = -9, fell = -9, rolled = 0;

  return (game, dt) => {
    open(game, dt); light(game, dt); choose(game, dt);
    print.heat.value = 0.4 + 0.25 * game.panels + 0.12 * Math.sin(stage.time * 2.4);
    const now = stage.time, off = game.tilted ? 0 : 1, k = (v) => 1 - Math.exp(-dt * v), E = t.engine, M = t.mill, mad = game.giants ? 1 : 0, fever = game.over ? 0.5 + 0.5 * Math.sin(now * 0.4) : game.fever ?? 0;
    const wake = stage.ease('geant', game.over ? (Math.sin(now * 0.33) > 0.2 ? 1 : 0) : mad, 2.6), warm = stage.ease('folie', fever, 1.4);
    veil.value = Math.max(0, Math.min(1, wake * 1.05 - 0.02)); fury.mesh.visible = wake > 0.03; sky.level.value = off * 0.86 + 0.08; fury.level.value = off * (0.9 + 0.12 * Math.sin(now * 5)) + 0.08;
    // Le géant : il s'ébroue sous la folie, ouvre les yeux, sort les bras ; frappé, il chancelle.
    const hurt = Math.exp(-Math.max(0, game.now - Math.max(game.hitAt ?? -9, M.last)) * 3.2), look = game.world.balls.find((b) => !b.held && b.y < 0.75), aim = look ? Math.max(-1, Math.min(1, (look.x - MILL.x) / 0.16)) : Math.sin(now * 0.7), peep = Math.max(wake, 0.42 * Math.max(0, warm - 0.45) * (Math.sin(now * 1.3) > 0.3 ? 1 : 0.35));
    hub.rotation.z = -M.angle;
    cap.rotation.set(0.05 * wake * Math.sin(now * 1.7) + 0.1 * hurt * wake, 0.2 * wake * aim, 0.03 * wake * Math.sin(now * 2.3) + 0.05 * hurt * Math.sin(now * 40));
    vane.rotation.y = 0.5 * Math.sin(now * 0.4) + 1.2 * Math.sin(now * 0.13);
    for (const e of eyes) {
      const blink = now % 3.7 < 0.13 ? 0.2 : 1, o = peep * blink;
      e.lid.rotation.x = -1.25 * o; e.low.rotation.x = 0.85 * o;
      e.iris.rotation.set(0.25 * wake, 0.45 * aim, 0);
      e.glow.value = off * (0.35 + 0.9 * wake + 1.4 * hurt * wake);
      e.brow.rotation.z = e.m * (0.1 + 0.42 * wake); e.brow.position.y = 0.0098 + 0.0022 * peep - 0.0014 * wake;
    }
    const roar = wake * (0.55 + 0.45 * Math.max(0, Math.sin(now * 2.1)) + 0.4 * hurt);
    doors.forEach((g, i) => (g.rotation.y = (i ? 1 : -1) * -2.35 * Math.min(1, wake * 1.2)));
    throat.value = off * (0.05 + roar); fangs[0].position.y = 0.0016 * (1 - roar); fangs[1].position.y = -0.0016 * roar + 0.001;
    for (const a of arms) {
      const { m } = a, q = wake * wake * (3 - 2 * wake), beat = Math.sin(now * 3.1 + (m > 0 ? 0 : 1.4));
      a.root.position.x = T.x - AXIS + m * (0.012 + 0.0225 * q); a.root.visible = q > 0.02;
      a.upper.rotation.z = m * (-1.45 + q * (1.95 + 0.16 * beat)) ; a.elbow.rotation.z = m * (2.75 - q * (1.7 - 0.3 * beat - 0.5 * hurt)); a.hand.rotation.z = m * 0.2 * beat * q; a.root.scale.setScalar(0.62 + 0.38 * q);
    }
    // Le chevalier : il couche sa lance quand la bille attend, puis charge ; à terre, il se relève.
    const ready = E.phase === 'garde', going = E.phase === 'charge', tilt = Math.exp(-Math.max(0, game.now - (game.fallAt ?? -9)) * 1.6) * (game.now - (game.fallAt ?? -9) < 4 ? 1 : 0), down = stage.ease('lance', ready || going ? 1 : 0, going ? 30 : 11);
    ride.position.copy(V(K.x + 0.052 * E.x, K.y, 0)); wheels.forEach((g) => (g.rotation.z = (-0.052 * E.x) / 0.0041));
    const step = ready ? 0.5 + 0.5 * Math.sin(now * 9) : 0;
    horse.rotation.z = 0.05 * step + 0.22 * Math.sin(Math.PI * Math.min(1, E.x * 1.2)) * (going ? 1 : 0.2) + (E.rise ? 0.02 * Math.sin(now * 6) : 0); horse.position.y = 0.0076 + 0.0016 * step;
    don.rotation.z = 0.03 * Math.sin(now * 1.1) - 0.16 * down + 0.9 * tilt; don.rotation.x = -0.5 * tilt; head.rotation.y = 0.35 * Math.sin(now * 0.8) * (1 - down);
    lance.rotation.z = 1.2 * (1 - down) - 0.5 * down + 0.02 * Math.sin(now * 2);
    const p = pennon.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.0016 * Math.sin(rest[i * 3] * 620 - now * 9) * Math.max(0, (rest[i * 3] - 0.019) / 0.011)); p.needsUpdate = true;
    if ((game.chargeAt ?? -9) > dust) { dust = game.chargeAt; stage.shake.burst(K.x, LANCE.y, 0.006, 10, 0.5, [1.6, 1.1, 0.6]); }
    if ((game.hitAt ?? -9) > fell) { fell = game.hitAt; stage.shake.burst(MILL.x, MILL.y, 0.03, 16, 0.9, [8, 5, 2]); }
    // Sancho et le grison.
    turn.rotation.y = t.donkey.angle;
    const bray = Math.exp(-Math.max(0, game.now - (game.brayAt ?? -9)) * 1.8); ass.rotation.z = 0.16 * bray * Math.sin(now * 17); ass.position.y = 0.0322 + 0.003 * bray * Math.abs(Math.sin(now * 17));
    ears.forEach((g, i) => (g.rotation.set((i ? -1 : 1) * (0.1 + 0.5 * bray), 0, 0.2 * Math.sin(now * 1.9 + i * 2) + 0.6 * bray))); man.rotation.x = 0.12 * Math.sin(now * 1.2) + 0.2 * bray * Math.sin(now * 23); noggin.rotation.y = 0.5 * Math.sin(now * 0.9);
    // Le troupeau.
    for (const { s, g, roll, war } of flock) {
      const f = s.fall, walk = s.on && !s.down ? Math.sin(s.at * 900) : 0;
      g.position.copy(V(s.x, s.y, 0.0008 * Math.abs(walk) - 0.021 * Math.max(0, f - 0.55) / 0.45)); g.visible = f < 0.98;
      const want = s.front ? 0 : Math.PI; g.rotation.y += (want - g.rotation.y) * k(7); roll.rotation.z = -1.5 * Math.min(1, f * 1.6) + 0.05 * walk;
      war.scale.setScalar(Math.max(0.001, warm > 0.5 ? Math.min(1, (warm - 0.5) * 3) : 0)); war.visible = warm > 0.52;
    }
    if ((game.dustAt ?? -9) > rolled) { rolled = game.dustAt; const s = t.sheep.find((q) => q.down && q.fall < 0.5); if (s) stage.shake.burst(s.x + 0.008, s.y, 0.012, 7, 0.4, [2.4, 2.2, 1.8]); }
    // L'armet vibre et luit.
    const ring = Math.exp(-Math.max(0, game.now - (game.helmAt ?? -9)) * 1.7); dish.rotation.set(0.035 * ring * Math.sin(now * 31), 0, 0.035 * ring * Math.cos(now * 31)); halo.value = off * (0.08 + 1.2 * ring + (game.now < (game.helmUntil ?? 0) ? 0.5 + 0.35 * Math.sin(now * 8) : 0));
    // Tourelles.
    keeps.forEach(({ g, flag, home }, i) => { const u = Math.max(0, Math.min(1, warm * 1.5 - 0.25 - i * 0.2)); g.position.y = home - 0.099 * (1 - u); g.visible = u > 0.02; flag.rotation.y = 0.35 * Math.sin(now * 3 + i); });
    flame.scale.set(1 + 0.1 * Math.sin(now * 23), 1 + 0.14 * Math.sin(now * 17), 1); fire.value = off * (1 + 0.2 * Math.sin(now * 13) * Math.sin(now * 7));
    // Petits moulins : le coup les emballe ; géants, ils ont des yeux.
    gust = Math.max(gust * Math.exp(-dt * 0.8), 0);
    vanes.forEach((q, i) => { const hot = game.world.balls.some((b) => b.z < 0.05 && Math.hypot(b.x - q.x, b.y - q.y) < 0.043); if (hot) q.v = 16; q.v += ((1.4 + 2 * wake) - q.v) * k(0.9); q.a += q.v * dt; q.g.rotation.z = -q.a; q.look.forEach((l) => (l.value = off * wake * (0.8 + 0.3 * Math.sin(now * 6 + i)))); q.pupils.visible = q.scowl.visible = wake > 0.4; });
    for (const q of far) { q.a += q.v * (1 + 2.4 * wake) * dt; q.g.rotation.z = -q.a; }
  };
}
