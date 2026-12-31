// Pièces mobiles de Babel : la tour qui sort de terre étage par étage et qui s'écroule, son peuple d'ouvriers, la barque de briques,
// la roue à écureuil, le cabestan à bœuf, les banderoles des langues brouillées, la mer et le ciel d'Anvers.
import * as THREE from 'three/webgpu';
import { normalWorld, positionWorld, smoothstep, texture, uniform, uv } from 'three/tsl';
import { AXIS, LANE, LEFT, X } from '../../kit/cabinet.js';
import { Parts, V, at3, ball3, box, cyl, fuse, hoop, plate, slab, standing, tube, turned } from '../../view/geo.js';
import { signs } from '../../view/bonus.js';
import { hatchway, markers, printed } from '../../view/window.js';
import { FONT, seal } from './art.js';
import { LAND, SHIPS, ground, land, shore, worker } from './look.js';
import { DOCK, KILNS, PORTE, RAMPS, SEAL, TOWER, WHEEL } from './plan.js';
import { TONGUES } from './rules.js';

const O = AXIS, TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), soft = (v) => { const k = clamp(v); return k * k * (3 - 2 * k); };
export const face = () => false;
/** Blocs de la carrière : pierre rose dégrossie, trois coins de fer dans la fente. */
export function dropFace(stage, g, s, w) {
  const i = s.index ?? 0;
  stage.add(slab(w, 0.0265, 0.0062, 6, 4, 1).translate(0, 0.01325, -0.0005), stage.mat(i ? '#d9b088' : '#e2c49a', { rough: 0.85 }), g);
  const p = stage.panel(w - 0.0016, 0.0248, (q, W, H) => {
    q.fillStyle = i ? '#d2a37c' : '#dcb98c'; q.fillRect(0, 0, W, H);
    let r = 31 + i * 57; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; q.lineCap = 'round';
    for (let n = 0; n < 900; n++) { const x = rnd() * W, y = rnd() * H, l = 6 + rnd() * 16; q.strokeStyle = ['rgba(255,238,205,.35)', 'rgba(120,72,40,.3)', 'rgba(196,128,92,.4)'][n % 3]; q.lineWidth = 1 + rnd() * 2.4; q.beginPath(); q.moveTo(x, y); q.lineTo(x + l * 0.6, y + l); q.stroke(); }
    // Marque de tâcheron, et la ligne de fente.
    q.strokeStyle = '#6b3a22'; q.lineWidth = 6; q.strokeRect(7, 7, W - 14, H - 14);
    const m = W / 2; q.beginPath(); q.moveTo(m - 6, 6); for (let n = 1; n < 9; n++) q.lineTo(m + (n % 2 ? 7 : -6), (n * H) / 9); q.lineTo(m + 3, H - 6); q.lineWidth = 7; q.strokeStyle = '#3a1c10'; q.stroke(); q.lineWidth = 2; q.strokeStyle = 'rgba(255,230,190,.8)'; q.translate(5, 0); q.stroke(); q.translate(-5, 0);
    q.lineWidth = 7; q.strokeStyle = '#8a4a2c'; q.beginPath(); for (const a of i ? [[-70, 40, -40, -10, -10, 40], [-58, 22, -22, 22]] : [[-66, 40, -66, -14], [-66, -14, -30, -14], [-66, 14, -40, 14]]) for (let n = 0; n < a.length; n += 2) q[n ? 'lineTo' : 'moveTo'](m + a[n] * (W / 256), H / 2 + a[n + 1]); q.stroke();
  }, { px: 256, parent: g, level: 0.62 });
  p.mesh.position.set(0, 0.0132, 0.00275);
  stage.add(fuse(...[-0.0028, 0, 0.0028].map((x) => slab(0.0017, 0.0042, 0.0026).translate(x * 0.001 + (x ? Math.sign(x) * 0.0004 : 0), 0.0215 + x * 2, 0.0034))), stage.dark, g);
  return true;
}

/** Ciel laiteux sur l'Escaut ; `storm` : celui de la colère. */
function heaven(c, W, H, storm) {
  const s = c.createLinearGradient(0, 0, 0, H);
  for (const [t, k] of storm ? [[0, '#151a26'], [0.35, '#343a48'], [0.62, '#74604e'], [0.75, '#d98d4c'], [1, '#6a5a48']] : [[0, '#5f8ba0'], [0.3, '#93b3b4'], [0.58, '#cfd6c0'], [0.76, '#f0e2bc'], [1, '#c9cfb0']]) s.addColorStop(t, k);
  c.fillStyle = s; c.fillRect(0, 0, W, H);
  let q = storm ? 77 : 19; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, f = (x, y) => Math.sin(x * 0.0061 + 2.1 * Math.sin(y * 0.021)) + 0.6 * Math.sin(x * 0.017 - y * 0.03 + 1.3) + 0.4 * Math.sin(x * 0.041 + y * 0.05);
  c.lineCap = 'round';
  // Nuages en longues touches de pinceau, éclairés d'en haut à gauche.
  for (let i = 0; i < 9000; i++) {
    const x = r() * W, y = r() * H * 0.72, v = f(x, y), l = 14 + r() * 46; if (v < 0.25) continue;
    const up = f(x - 14, y - 16) < v - 0.12, dark = f(x + 12, y + 14) < v - 0.12;
    c.strokeStyle = storm ? (dark ? 'rgba(255,170,90,.13)' : up ? 'rgba(130,140,160,.18)' : 'rgba(22,24,34,.2)') : up ? 'rgba(255,250,232,.3)' : dark ? 'rgba(126,140,140,.2)' : 'rgba(236,232,212,.2)';
    c.lineWidth = 3 + r() * 9; c.beginPath(); c.moveTo(x - l, y + 2); c.quadraticCurveTo(x, y - 5 + r() * 5, x + l, y + r() * 4); c.stroke();
  }
  // L'horizon de mer, une côte lointaine, des voiles.
  const h = H * 0.79; c.fillStyle = storm ? '#3c4a4c' : '#8fb0a4'; c.fillRect(W * 0.42, h, W, H); const g = c.createLinearGradient(0, h, 0, H); g.addColorStop(0, storm ? 'rgba(230,150,80,.45)' : 'rgba(250,244,214,.55)'); g.addColorStop(1, 'rgba(70,120,116,.5)'); c.fillStyle = g; c.fillRect(W * 0.42, h, W, H);
  const coast = (y, col, a, k, foot) => { // la côte : elle finit en pointe sur la mer, et rejoint la grève de la ville
    c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W * a; x += 6) { const e = soft((W * a - x) / (W * 0.22)); c.lineTo(x, h + 2 - e * (k - (y - h) + k * 0.6 * Math.sin(x * 0.013 + k) + k * 0.3 * Math.sin(x * 0.05))); }
    c.lineTo(W * a, h + 3); c.bezierCurveTo(W * (a * 0.5 + foot * 0.5), h + 4, W * (foot + 0.03), h + 12, W * foot, h + 60); c.lineTo(W * foot, H); c.fill(); };
  coast(h + 3, storm ? '#4a4c50' : '#a5b9ae', 0.98, 13, 0.62); coast(h + 7, storm ? '#40403c' : '#8ea387', 0.76, 19, 0.58); coast(h + 16, storm ? '#38342c' : '#8c9468', 0.62, 24, 0.545);
  for (let i = 0; i < 90; i++) { const x = r() * W * 0.5, y = h - 4 - r() * 14; c.fillStyle = storm ? '#2e2a28' : ['#a9825e', '#8d6a50', '#c4a27a'][i % 3]; const w = 4 + r() * 6; c.fillRect(x, y, w, 9); c.beginPath(); c.moveTo(x - 1, y); c.lineTo(x + w / 2, y - 6); c.lineTo(x + w + 1, y); c.fill(); if (i % 11 === 0) { c.fillRect(x + 1, y - 16, 4, 20); c.beginPath(); c.moveTo(x, y - 16); c.lineTo(x + 3, y - 32); c.lineTo(x + 6, y - 16); c.fill(); } }
  for (let i = 0; i < 13; i++) { const x = W * (0.6 + 0.39 * r()), y = h + 2 + r() * 10, k = 3 + r() * 5; c.fillStyle = storm ? '#c8b090' : '#f7efd8'; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 2.6 * k); c.quadraticCurveTo(x + k * 1.6, y - k, x + k, y); c.fill(); c.fillStyle = '#5a4030'; c.fillRect(x - k * 0.5, y, k * 1.9, 1.8); }
  if (!storm) for (let i = 0; i < 16; i++) { const x = W * (0.3 + 0.4 * r()), y = H * (0.2 + 0.35 * r()), k = 3 + r() * 4; c.strokeStyle = 'rgba(50,50,50,.75)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - k, y - k * 0.4); c.quadraticCurveTo(x - k * 0.3, y - k * 0.6, x, y); c.quadraticCurveTo(x + k * 0.3, y - k * 0.6, x + k, y - k * 0.4); c.stroke(); }
}
/** Le sol du fond : rues d'ocre, jardins, grève, et la mer du Nord. */
function coast(c, W, H) {
  let q = 71; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, sx = (LAND.x1 - LAND.x0) / W, sy = (LAND.y1 - LAND.y0) / H;
  c.fillStyle = '#c3a274'; c.fillRect(0, 0, W, H); c.lineCap = 'round';
  for (const [n, l, w] of [[16000, 26, 12], [42000, 13, 4], [26000, 8, 1.8]]) for (let i = 0; i < n; i++) {
    const x = r() * W, y = r() * H, wx = LAND.x0 + x * sx, wy = LAND.y1 - y * sy, d = wx - shore(wy), k = (r() - 0.5) * 34; let col, a = 0.05;
    if (d > 0) { const e = clamp(d * 9); col = [150 - 62 * e, 186 - 44 * e, 168 - 28 * e]; if (r() < 0.12) col = [226, 236, 214]; }
    else if (d > -0.007) col = [232, 214, 172];
    else { const v = Math.sin(wx * 90 + 2 * Math.sin(wy * 40)) + Math.sin(wy * 110); col = v > 1 ? [128, 134, 78] : v < -1 ? [204, 158, 112] : [198, 168, 122]; a = r() * 3; }
    c.strokeStyle = `rgb(${col.map((v) => Math.round(clamp(v + k, 0, 255))).join()})`; c.lineWidth = w * (0.6 + r() * 0.7); const t = l * (0.5 + r()); c.beginPath(); c.moveTo(x - t * Math.cos(a), y - t * Math.sin(a)); c.lineTo(x + t * Math.cos(a), y + t * Math.sin(a)); c.stroke();
  }
  for (const [lw, col, o] of [[9, 'rgba(250,246,226,.85)', 0.001], [3, 'rgba(250,246,226,.6)', 0.006], [2.5, 'rgba(90,70,40,.6)', -0.0012]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let y = 0; y <= H; y += 8) c.lineTo((shore(LAND.y1 - y * sy) + o - LAND.x0) / sx, y); c.stroke(); }
}

const BEACONS = [['orbite-g', 0.0505, 0.69], ['spirale', RAMPS.spirale[0][0], 0.64], ['porte', PORTE.x, 0.73], ['aqueduc', RAMPS.aqueduc[0][0], 0.64], ['barque', X(0.15), 0.755], ['treuil', WHEEL.x, 0.72]];
const NIGHT = [['pierre', X(0.0035), 0.725, 0, 0.012], ['quai', X(0.16), 0.88], ['port', X(0.15), 0.7], ['tourniquet', 0.0505, 0.74]];
/** Étages : rayon, hauteur, nombre de travées. */
const TIERS = [[0.0585, 0.019, 26], [0.0532, 0.0188, 24], [0.0478, 0.018, 22], [0.0424, 0.017, 20], [0.0368, 0.0152, 18], [0.0275, 0.0095, 14]], FOOT = 0.0221;
const COL = { a: '#c98455', b: '#bb7148', c: '#d69a68', pier: '#d8a470', trim: '#e6bf84', core: '#94402a', rib: '#ad5236', dark: '#3a1d12', floor: '#cda468' };

export function live(stage) {
  const t = stage.table, { steel, brass, dark } = stage;
  const paint = (c, rough = 0.5) => stage.mat(c, { rough }), both = (m) => ((m.side = THREE.DoubleSide), m), lamp = (geo, c, parent, k) => stage.lamp(geo, c, parent, k).level;
  const oak = paint('#8a5a30', 0.55), umber = paint('#4b3020', 0.55), rope = paint('#b08c54', 0.8), red = paint('#9c3322', 0.5), sail = paint('#efe2c2', 0.7);
  // Un nuancier : toutes les pièces mates d'un même groupe tiennent en un seul dessin.
  const N = 64, shades = [], chart = document.createElement('canvas'); chart.width = N; chart.height = 1;
  const pen = chart.getContext('2d'), chartMap = Object.assign(new THREE.CanvasTexture(chart), { colorSpace: THREE.SRGBColorSpace, magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter, generateMipmaps: false }), fill = uniform(0.3), dyed = stage.mat('#fff', { rough: 0.8, map: chartMap }), n = normalWorld,
    // Le plateau est à l'ombre sous la tour : ses pièces reçoivent le jour du panneau, qui vient de la gauche.
    lit = stage.mat('#fff', { rough: 0.8, map: chartMap, glow: texture(chartMap, uv()).rgb.mul(fill).mul(n.y.mul(0.55).add(0.75).add(n.x.mul(-0.55)).add(n.z.mul(0.2)).max(0.12)) });
  const dye = (g, color) => { let i = shades.indexOf(color); if (i < 0) { i = shades.push(color) - 1; pen.fillStyle = color; pen.fillRect(i, 0, 1, 1); chartMap.needsUpdate = true; } const u = new Float32Array(g.attributes.position.count * 2).fill(0.5); for (let j = 0; j < u.length; j += 2) u[j] = (i + 0.5) / N; g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); return g; };
  /** Bâtit avec l'interface de `parts`, et rend une seule pièce teinte. */
  const model = (parent, make, mat = dyed) => { const list = [], k = { add: (kind, ...gs) => gs.flat().forEach((g) => list.push(dye(g, kind.split('#')[1] ? `#${kind.split('#')[1]}` : '#3a3632'))) }; make(k); return stage.add(fuse(...list), mat, parent); };

  // ── Le ciel et la mer
  const w = LANE.right - LEFT - 0.004, sky = stage.panel(w, 0.24, (c, W, H) => heaven(c, W, H, false), { px: 1400, level: 0.9 }), wrath = stage.panel(w, 0.24, (c, W, H) => heaven(c, W, H, true), { px: 1400, level: 0.9 }), veil = uniform(0);
  sky.mesh.position.copy(V(LEFT + 0.002 + w / 2, 1.4335, 0.168)); wrath.mesh.position.copy(V(LEFT + 0.002 + w / 2, 1.4325, 0.168));
  wrath.mesh.material.transparent = true; wrath.mesh.material.opacityNode = veil; wrath.mesh.renderOrder = 1;
  const bolts = [[-0.17, 5], [0.06, 9], [0.2, 13]].map(([u, q]) => { let x = X(u), z = 0.284; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, p = [[x, 1.4315, z]]; while (z > 0.1) { x += (r() - 0.5) * 0.02; z -= 0.006 + r() * 0.01; p.push([x, 1.4315, z]); } return stage.lamp(tube(p, 0.0011, { sides: 5 }), [0.9, 0.95, 1], undefined, 0); });
  { const q = ground(150, 110), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q.pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(q.uv, 2)); g.setIndex(q.idx); g.computeVertexNormals();
    const c = document.createElement('canvas'); c.width = 2048; c.height = Math.round((2048 * (LAND.y1 - LAND.y0)) / (LAND.x1 - LAND.x0)); coast(c.getContext('2d'), c.width, c.height);
    const map = Object.assign(new THREE.CanvasTexture(c), { colorSpace: THREE.SRGBColorSpace, anisotropy: 8 }); stage.add(g, stage.mat('#fff', { rough: 0.7, map, glow: texture(map, uv()).rgb.mul(fill).mul(smoothstep(1.27, 1.2, positionWorld.z.negate())).mul(0.9) })); }
  /** Voile gonflée. */
  const bulge = (w, h, d) => { const g = new THREE.PlaneGeometry(w, h, 10, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i) / w, b = p.getY(i) / h; p.setZ(i, d * (1 - 4 * a * a) * (0.6 + 0.4 * Math.cos(b * 3))); } g.computeVertexNormals(); return g; };
  const canvas = both(sail);
  const fleet = SHIPS.map(([u, y, s, a], i) => {
    const x = X(u), g = stage.group(V(x, y, land(x, y) + 0.0004)); g.scale.setScalar(s); g.rotation.y = a;
    model(g, (k) => { for (const [z, m, h] of [[0.0002, 0.78, 0.0026], [0.0026, 0.92, 0.0026], [0.005, 1, 0.0018]]) k.add(z > 0.004 ? '#c89a4c' : '#6f4326', plate([[O - 0.013 * m, -0.0038 * m], [O + 0.008 * m, -0.0044 * m], [O + 0.0165 * m, 0], [O + 0.008 * m, 0.0044 * m], [O - 0.013 * m, 0.0038 * m]], z, h, { bevel: 0.0003 })); k.add('#7d4d2c', box(O - 0.0138, -0.0034, 0.0066, O - 0.0066, 0.0034, 0.0106)); k.add('#4b3020', tube([[O + 0.001, 0, 0.006], [O + 0.001, 0, 0.033]], 0.0011, { sides: 6 }), tube([[O - 0.0095, 0, 0.0095], [O - 0.0095, 0, 0.0225]], 0.0009, { sides: 5 }), tube([[O + 0.013, 0, 0.0064], [O + 0.0225, 0, 0.0105]], 0.0009, { sides: 5 })); k.add(i % 2 ? '#9c3322' : '#3f6478', standing([[O + 0.001, 0.0342], [O - 0.007, 0.0328], [O + 0.001, 0.0312]], -0.0003, 0.0006, { bevel: 0 })); });
    stage.add(fuse(bulge(0.0135, 0.0125, 0.0042).rotateY(Math.PI / 2 - 0.5).translate(0.0018, 0.0225, 0), bulge(0.007, 0.0075, 0.0022).rotateY(Math.PI / 2 - 0.5).translate(-0.0092, 0.0168, 0)), canvas, g);
    return { g, y: g.position.y, i };
  });

  // ── La tour : chaque étage est rentré dans celui du dessous, et en sort
  const T = TOWER, root = stage.group(V(T.x, T.y, FOOT)), GAP = [-1.32, -0.42]; // le pan inachevé, côté port : on voit la brique
  const bay = (w, h, d) => {
    const s = new THREE.Shape([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]].map(([a, b]) => new THREE.Vector2(a, b))), a = w * 0.31, y0 = h * 0.06, y1 = h * 0.36, hole = new THREE.Path();
    hole.moveTo(-a, y0); hole.lineTo(a, y0); hole.lineTo(a, y1); hole.absarc(0, y1, a, 0, Math.PI, false); hole.lineTo(-a, y0); s.holes.push(hole);
    for (const m of [-1, 1]) { const o = new THREE.Path(), b = w * 0.11, x = m * w * 0.17, z = h * 0.7; o.moveTo(x - b, z); o.lineTo(x + b, z); o.lineTo(x + b, z + h * 0.1); o.absarc(x, z + h * 0.1, b, 0, Math.PI, false); o.lineTo(x - b, z); s.holes.push(o); }
    return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 7 }).translate(0, 0, -d);
  };
  const round = (g, r, a) => g.translate(0, 0, r).rotateY(a + Math.PI / 2), out = (r, a, z) => [O + r * Math.cos(a), r * Math.sin(a), z];
  let parent = root;
  const tiers = TIERS.map(([r, h, n], i) => {
    const g = stage.group(new THREE.Vector3(), parent), last = i === TIERS.length - 1, next = last ? 0.0205 : TIERS[i + 1][0] + 0.0014, W = (TAU * r) / n, core = Math.max(next - 0.0008, r - 0.0062), step = TAU / n;
    parent = stage.group(new THREE.Vector3(0, h, 0), g);
    model(g, (k) => {
      k.add(COL.dark, turned([[r - 0.0032, 0], [r - 0.0032, h * 0.52]], null, 48)); k.add(COL.core, turned([[r - 0.0032, h * 0.52], [r - 0.0032, h - 0.0006]], null, 48));
      for (let j = 0; j < n; j++) {
        const a = -Math.PI / 2 + (j + 0.5) * step, bare = i > 0 && a > GAP[0] - 0.05 * i && a < GAP[1] + 0.04 * i;
        if (!bare) k.add(COL['abcab'[(j * 7 + i * 3) % 5]], round(bay(W * 1.012, h - 0.001, 0.0024), r * Math.cos(step / 2), a));
        else { // la brique à nu : une voûte par travée, et les pierres d'attente en gradins
          k.add(COL.rib, round(slab(0.0024, h * (0.62 + 0.3 * ((j * 3) % 4) / 3), 0.0042).translate(0, h * 0.4, -0.0012), r - 0.0008, a - step / 2));
          k.add(COL.rib, round(new THREE.TorusGeometry(W * 0.3, 0.0011, 6, 12, Math.PI).translate(0, h * 0.42, 0), r - 0.0028, a));
          for (let q = 0; q < 3; q++) if ((j + q + i) % 3) k.add(q % 2 ? COL.b : COL.c, round(slab(W * 0.42, 0.0032, 0.0026).translate(W * 0.2 * (q - 1), 0.0024 + q * 0.0043, 0), r - 0.001, a));
        }
        if (!bare || j % 2) k.add(COL.pier, round(slab(0.0021, h * 0.95, 0.0038).translate(0, h * 0.475, 0), r, a - step / 2));
      }
      k.add(COL.trim, turned([[r - 0.001, h * 0.6], [r + 0.0011, h * 0.61], [r + 0.0011, h * 0.645], [r - 0.001, h * 0.655]], null, 60)); k.add(COL.trim, turned([[r - 0.003, h - 0.0024], [r + 0.0022, h - 0.0014], [r + 0.0024, h - 0.0002], [r - 0.001, h]], null, 60)); k.add(COL.floor, turned([[r - 0.0005, h - 0.00005], [next, h - 0.00005]], null, 60));
      // Sur la terrasse : tas de pierres, échelles, perches d'échafaudage.
      for (let j = 0; j < 9; j++) { const a = j * 0.698 + i * 0.4, q = (r + next) / 2 + 0.0004; if (j % 3 === 0) k.add(COL.trim, slab(0.0028, 0.0019, 0.0022).rotateY(a * 3).translate(q * Math.cos(a), h + 0.0009, -q * Math.sin(a)), slab(0.0022, 0.0017, 0.0022).rotateY(a).translate((q + 0.0002) * Math.cos(a + 0.06), h + 0.0009, -q * Math.sin(a + 0.06))); }
      if (last) for (let j = 0; j < 14; j++) { const a = j * step; k.add(j % 2 ? COL.c : COL.a, slab(0.0046, 0.0022 + 0.0019 * ((j * 5) % 3), 0.0032).rotateY(a + Math.PI / 2).translate(0.0225 * Math.cos(a), h + 0.0012, -0.0225 * Math.sin(a))); }
    }, lit);
    // Son peuple : une ronde qui tourne sur la terrasse.
    const crew = stage.group(new THREE.Vector3(0, h, 0), g), q = (r + (last ? 0.0205 : next)) / 2 + (last ? 0.0012 : 0.0006), m = last ? 4 : 9 - i;
    model(crew, (k) => { for (let j = 0; j < m; j++) { const a = (j * TAU) / m + 0.5 * Math.sin(j * 5 + i); worker(k, ...out(q, a, 0), { h: 0.0078, pose: j % 4, coat: j + i, turn: a + (i % 2 ? 1 : -1) * Math.PI / 2 }); } }, lit);
    const ribs = stage.group(new THREE.Vector3(), g); // échafaudage : des perches dressées devant le mur, le temps de bâtir
    model(ribs, (k) => { for (let j = 0; j < 10; j++) { const a = (j * TAU) / 10 + 0.13; k.add('#b98a52', tube([out(r + 0.0034, a, 0.0004), out(r + 0.0034, a, h + 0.0036)], 0.00095, { sides: 5 })); if (j % 2) k.add('#a8783f', slab(0.0014, 0.0009, r * 0.5).rotateY(a + 0.314).translate((r + 0.0038) * 0.95 * Math.cos(a + 0.314), h * 0.8, -(r + 0.0038) * 0.95 * Math.sin(a + 0.314))); } }, lit);
    return { g, crew, ribs, r, h, i, k: 0 };
  });
  // Fissures : elles s'ouvrent quand la tour devient trop haute, la braise dedans.
  const cracks = [[-1.95, 0], [-1.72, 1], [-1.42, 0], [-2.3, 2], [-0.3, 1]].map(([a, i]) => { const [r, h] = TIERS[i]; return stage.lamp(tube(Array.from({ length: 8 }, (_, j) => out(r + 0.0014, a + 0.055 * (j % 2 ? 1 : -1) + 0.015 * Math.sin(j * 7), 0.001 + (j * (h - 0.002)) / 7)), 0.0011, { sides: 5 }), [1, 0.34, 0.06], tiers[i].g, 0); });
  // La grue du sommet : mât, flèche, petite roue, charge au bout du câble.
  const crane = stage.group(new THREE.Vector3(), root), jib = stage.group(new THREE.Vector3(0, 0.0115, 0), crane), hook = stage.group(new THREE.Vector3(0.0195, 0.0105, 0), jib);
  model(crane, (k) => { k.add('#7d5230', tube([[O, 0, 0], [O, 0, 0.013]], 0.0013, { sides: 7 }), ...[0, 1, 2].map((j) => tube([out(0.0058, j * 2.094, 0), out(0.0008, j * 2.094, 0.008)], 0.001, { sides: 5 }))); }, lit);
  model(jib, (k) => { k.add('#8a5a30', tube([[O - 0.0095, 0, 0.0005], [O + 0.0195, 0, 0.0115]], 0.0012, { sides: 7 }), tube([[O, 0, 0], [O + 0.0085, 0, 0.0072]], 0.001, { sides: 5 })); k.add('#a8783f', hoop(O - 0.0075, 0, 0.0005, 0.0062, 0.001, 'y', { sides: 6, n: 20 }), ...[0, 1, 2].map((j) => tube([[O - 0.0075 + 0.006 * Math.cos(j * 1.047), 0, 0.0005 + 0.006 * Math.sin(j * 1.047)], [O - 0.0075 - 0.006 * Math.cos(j * 1.047), 0, 0.0005 - 0.006 * Math.sin(j * 1.047)]], 0.0009, { sides: 5 }))); }, lit);
  model(hook, (k) => { k.add('#b08c54', tube([[O, 0, 0], [O, 0, -0.0105]], 0.0009, { sides: 5 })); k.add(COL.trim, slab(0.0048, 0.0032, 0.0034).translate(0, -0.012, 0)); }, lit);
  // Les gravats : des blocs qui dégringolent les terrasses.
  const rubble = Array.from({ length: 30 }, (_, i) => { const g = stage.group(V(T.x, T.y, 0)), s = 0.0036 + 0.0032 * ((i * 7) % 5) / 5; stage.add(dye(slab(s * 1.5, s, s), [COL.a, COL.core, COL.c, COL.trim][i % 4]), lit, g); g.visible = false; return { g, i, p: new THREE.Vector3(), v: new THREE.Vector3(), on: false }; });

  // La porte : la lueur de la forge, dedans, et deux porteurs qui entrent.
  const gate = stage.panel(0.05, 0.042, (c, W, H) => {
    c.fillStyle = '#1a0c06'; c.fillRect(0, 0, W, H);
    // La nef de la tour : des voûtes en enfilade, la forge au bout.
    for (let i = 0; i < 6; i++) { const k = 1 - i * 0.145, x = W / 2, w = W * 0.47 * k, y = H * (0.99 - i * 0.045), v = H * 0.5 * k; c.fillStyle = [`#5a2a18`, '#6e3520', '#87431f', '#a9561f', '#d0762a', '#f2a443'][i]; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x - w, y - v * 0.75); c.arc(x, y - v * 0.75, w, Math.PI, 0); c.lineTo(x + w, y); c.fill(); c.strokeStyle = 'rgba(20,8,2,.75)'; c.lineWidth = 9 - i; c.stroke(); }
    const g = c.createRadialGradient(W / 2, H * 0.62, 2, W / 2, H * 0.62, W * 0.34); g.addColorStop(0, 'rgba(255,236,170,1)'); g.addColorStop(0.3, 'rgba(255,160,60,.75)'); g.addColorStop(1, 'rgba(255,90,20,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#1c0c06'; for (const [a, h] of [[-0.2, 0.3], [0.13, 0.25], [0.24, 0.34]]) { const x = W * (0.5 + a), y = H * 0.93, q = H * h; c.fillRect(x - q * 0.13, y - q * 0.75, q * 0.26, q * 0.75); c.beginPath(); c.arc(x, y - q * 0.86, q * 0.13, 0, 7); c.fill(); c.fillRect(x - q * 0.2, y - q * 1.2, q * 0.42, q * 0.22); }
  }, { px: 384, level: 0.5 }); gate.mesh.position.copy(V(PORTE.x, 0.8224, 0.0212));

  // ── La barque
  const hull = stage.group(V(DOCK.x0, DOCK.y, 0)), deck = stage.group(new THREE.Vector3(0, 0.004, 0), hull);
  model(deck, (k) => {
    const out = (m, z, h) => plate([[O - 0.0205 * m, -0.0062 * m], [O - 0.0145 * m, -0.0098 * m], [O + 0.0125 * m, -0.0098 * m], [O + 0.0238 * m, 0], [O + 0.0125 * m, 0.0098 * m], [O - 0.0145 * m, 0.0098 * m], [O - 0.0205 * m, 0.0062 * m]], z, h, { bevel: 0.0005 });
    k.add('#5a3520', out(0.84, -0.0035, 0.0034)); k.add('#7d4d2c', out(0.93, -0.0002, 0.0036)); k.add('#8f5a33', out(1, 0.0032, 0.0034)); k.add('#c89a4c', out(1.02, 0.0064, 0.0012)); k.add('#a87a48', out(0.86, 0.0072, 0.0009));
    k.add('#4b3020', tube([[O + 0.0235, 0, 0.0055], [O + 0.0262, 0, 0.0125]], 0.0016, { sides: 7 }), tube([[O - 0.0175, 0, 0.007], [O - 0.0175, 0, 0.0345]], 0.0013, { sides: 7 })); k.add('#9c3322', standing([[O - 0.0168, 0.034], [O - 0.0062, 0.0312], [O - 0.0168, 0.0282]], -0.0003, 0.0007, { bevel: 0 }));
    worker(k, O - 0.0128, 0, 0.0078, { h: 0.0135, pose: 1, coat: 1 });
  });
  const stacks = [-0.0052, 0.0032, 0.0112].map((x, i) => { const g = stage.group(new THREE.Vector3(x, 0.0081, 0), deck); model(g, (k) => { for (let z = 0; z < 3 - (i === 2 ? 1 : 0); z++) for (let a = 0; a < 2; a++) for (let b = 0; b < 3; b++) k.add(['#b8583a', '#a54a30', '#c66a48'][(z + a * 2 + b + i) % 3], slab(0.0036, 0.0021, 0.0042).translate((a - 0.5) * 0.0038, 0.0011 + z * 0.0022, (b - 1) * 0.0044)); }); return g; });
  const cargo = stage.group(new THREE.Vector3()); model(cargo, (k) => { for (let i = 0; i < 6; i++) k.add(['#b8583a', '#c66a48'][i % 2], slab(0.0042, 0.0024, 0.005).translate(((i % 2) - 0.5) * 0.0045, (i >> 1) * 0.0025, 0)); k.add('#b08c54', tube([[O, 0, 0.004], [O, 0, 0.016]], 0.0009, { sides: 5 })); });

  // ── La roue à écureuil : un tambour où l'on marche, huit bras qui portent la bille du quai jusqu'au rail
  const Wh = WHEEL, drum = stage.group(V(Wh.x, Wh.y, Wh.z)), R0 = 0.0245;
  stage.add(fuse(...[-1, 1].flatMap((m) => [hoop(O, m * 0.0076, 0, R0, 0.0015, 'y', { n: 44 }), hoop(O, m * 0.0076, 0, R0 - 0.0052, 0.0009, 'y', { n: 40, sides: 7 }), ...Array.from({ length: 4 }, (_, i) => { const a = (i * Math.PI) / 4; return tube([[O + R0 * Math.cos(a), m * 0.0076, R0 * Math.sin(a)], [O - R0 * Math.cos(a), m * 0.0076, -R0 * Math.sin(a)]], 0.0011, { sides: 7 }); })])), oak, drum);
  stage.add(fuse(...Array.from({ length: 24 }, (_, i) => { const a = (i * TAU) / 24; return slab(0.0052, 0.0009, 0.0148).rotateZ(a + Math.PI / 2).translate((R0 - 0.0004) * Math.cos(a), (R0 - 0.0004) * Math.sin(a), 0); })), rope, drum);
  stage.add(cyl(O, 0, 0, 0.0034, 0.0034, 0.022, { axis: 'y', n: 18 }), umber, drum); stage.add(fuse(cyl(O, -0.0118, 0, 0.0021, 0.0021, 0.0016, { axis: 'y', n: 14 })), brass, drum);
  const fork = fuse(...[-1, 1].map((m) => tube([[O, m * 0.0052, 0], [O + 0.0085, m * 0.0052, 0.0135], [O + 0.0205, m * 0.0052, 0.0138], [O + 0.0265, m * 0.0052, 0.0095]], 0.0011, { sides: 7, step: 0.0015 })), tube([[O + 0.0262, -0.0052, 0.0098], [O + 0.0262, 0.0052, 0.0098]], 0.0011, { sides: 7 }), cyl(O, 0, 0, 0.0017, 0.0017, 0.0135, { axis: 'y', n: 12 }));
  const arms = Array.from({ length: 8 }, (_, i) => { const g = stage.group(new THREE.Vector3(), drum); stage.add(fork, steel, g); return { g, a: (i * TAU) / 8 }; });
  const walkers = [-1, 1].map((m) => { const g = stage.group(V(Wh.x + m * 0.0052, Wh.y - 0.0004, Wh.z - R0 + 0.0022)), leg = [-1, 1].map((q) => { const l = stage.group(new THREE.Vector3(0, 0.0062, q * 0.0011), g); model(l, (k) => k.add('#5a4330', tube([[O, 0, 0], [O, 0, -0.0062]], 0.0011, { sides: 6 }))); return l; });
    model(g, (k) => { k.add(m > 0 ? '#9c3322' : '#3f6478', tube([[O, 0, 0.0056], [O - 0.0008, 0, 0.0095], [O - 0.0016, 0, 0.0128]], (u) => 0.0026 - 0.0008 * u, { sides: 8 }), tube([[O - 0.001, 0, 0.0118], [O - 0.0052, 0, 0.0098]], 0.0009, { sides: 6 })); k.add('#dcaa84', ball3(O - 0.002, 0, 0.0152, 0.0019, { n: 10 })); k.add('#efe6d0', ball3(O - 0.0016, 0, 0.0161, 0.0018, { sz: 0.7, n: 10 })); }); return { g, leg, m }; });

  // ── Le cabestan : un bœuf tourne, sa corde tire ce qui monte au sommet
  const CAB = [X(-0.104), 0.7225], post = stage.group(V(CAB[0], CAB[1], 0.0362)), ox = stage.group(new THREE.Vector3(), post);
  model(post, (k) => { k.add('#7d5230', turned([[0.0042, 0], [0.0036, 0.004], [0.0036, 0.0105], [0.0046, 0.0125], [0, 0.0135]], null, 18)); k.add('#b08c54', ...[0, 1, 2, 3].map((i) => hoop(O, 0, 0.0052 + i * 0.0015, 0.0038, 0.0009, 'z', { sides: 6, n: 18 }))); });
  const legs = [];
  model(ox, (k) => { k.add('#7d5230', tube([[O, 0, 0.0102], [O + 0.0098, 0, 0.0092]], 0.001, { sides: 6 })); k.add('#c98f5c', ball3(O + 0.0098, 0, 0.0066, 0.0031, { sy: 1.75, n: 14 }), ball3(O + 0.0098, 0.0066, 0.0082, 0.0019, { sy: 1.3, n: 12 })); k.add('#efe6d0', ...[-1, 1].map((m) => tube([[O + 0.0098 + m * 0.0012, 0.0068, 0.0094], [O + 0.0098 + m * 0.0034, 0.0076, 0.0112]], 0.0007, { sides: 5 }))); worker(k, O + 0.0098, -0.0088, 0, { h: 0.0088, pose: 1, coat: 2, turn: Math.PI / 2 }); });
  for (const [a, b] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) { const l = stage.group(new THREE.Vector3(0.0098 + a * 0.0014, 0.0045, -b * 0.0034), ox); model(l, (k) => k.add('#a87244', tube([[O, 0, 0], [O, 0, -0.0044]], 0.0009, { sides: 5 }))); legs.push([l, a * b]); }

  // ── Les langues brouillées : des banderoles de parchemin tournent autour de la tour, chacune dit « tour » à sa façon
  const scrolls = TONGUES.slice(0, 8).map(([word], i) => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const q = c.getContext('2d'); q.fillStyle = '#f3e6c4'; q.fillRect(0, 0, 512, 128); for (let n = 0; n < 160; n++) { q.fillStyle = `rgba(150,104,50,${0.05 + 0.05 * ((n * 7) % 3)})`; q.fillRect((n * 97) % 512, (n * 53) % 128, 22, 2); } q.strokeStyle = '#9c3322'; q.lineWidth = 5; for (const y of [10, 118]) { q.beginPath(); q.moveTo(0, y); q.lineTo(512, y); q.stroke(); }
    q.fillStyle = '#33200f'; q.textAlign = 'center'; q.textBaseline = 'middle'; let h = 78; do q.font = `bold ${h--}px ${FONT}`; while (q.measureText(word).width > 400); q.fillText(word, 256, 68);
    const map = Object.assign(new THREE.CanvasTexture(c), { colorSpace: THREE.SRGBColorSpace, anisotropy: 8 }), geo = new THREE.PlaneGeometry(0.052, 0.013, 36, 1), p = geo.attributes.position;
    for (let j = 0; j < p.count; j++) { const x = p.getX(j), e = Math.max(0, Math.abs(x) - 0.0185), s = Math.sign(x); p.setZ(j, 0.0028 * Math.sin(x * 190) - 1.1 * e); p.setX(j, x - s * e * 0.7); p.setY(j, p.getY(j) + 0.0011 * Math.sin(x * 130)); } geo.computeVertexNormals();
    const g = stage.group(V(T.x, T.y, 0.1)); stage.add(geo, both(stage.mat('#fff', { rough: 0.75, map })), g); return { g, i };
  });
  const flames = KILNS.map(([x, y]) => { const g = stage.group(V(x, y - 0.0242, 0.0052)); return { g, l: lamp(standing([[O - 0.0036, 0], [O + 0.0036, 0], [O + 0.0024, 0.0062], [O + 0.0009, 0.0042], [O, 0.0102], [O - 0.0014, 0.0052], [O - 0.0028, 0.0072]], 0, 0.0007, { bevel: 0 }), [1, 0.62, 0.16], g, 1) }; });

  // Dans la descente : la tour vue d'en haut s'ouvre par quartiers.
  const print = printed(stage, SEAL, 6, (d) => seal(d), ['#7a2408', '#ffd060']), open = hatchway(stage, SEAL, { need: 6, hub: 0.0125, mats: print.mats, rim: brass }), light = markers(stage, [...BEACONS, ...NIGHT]);
  const choose = signs(stage, [[X(-0.1445), 0.612], [X(-0.0585), 0.634], [X(0.0505), 0.612]]);
  let fell = -9, built = -9, wheel = 0, off0 = 0, hit = -9, stone = 0, from = new THREE.Vector3(), ramp = 0;

  return (game, dt) => {
    open(game, dt); light(game, dt); choose(game, dt);
    print.heat.value = 0.4 + 0.25 * game.panels + 0.12 * Math.sin(stage.time * 2.4);
    const now = stage.time, on = game.tilted ? 0 : 1, E = t.engine, B = t.barge, W = t.tour, since = game.now - (game.fallAt ?? -9), shaking = since < 3.4 && since >= 0 ? Math.min(1, since * 2.5) * clamp((3.4 - since) / 0.9) : 0;
    const crack = game.now - (game.crackAt ?? -9) < 14 && game.crackAt > 0 ? 1 : 0, angry = stage.ease('colere', game.babble || shaking || crack ? 1 : W.level === 2 ? 0.42 : 0, 1.6);
    veil.value = angry; wrath.mesh.visible = angry > 0.02; const bolt = game.babble && Math.sin(now * 1.7) * Math.sin(now * 2.9 + 1) > 0.8 ? 0.7 * Math.abs(Math.sin(now * 40)) : 0; sky.level.value = on * 0.86 + 0.08; wrath.level.value = on * (0.8 + bolt) + 0.08; bolts.forEach((l, i) => { const lit = bolt > 0.12 && Math.floor(now * 1.3) % 3 === i; l.mesh.visible = lit; l.level.value = on * bolt * 4; }); fill.value = on * (0.3 + 0.2 * bolt) + 0.03;
    // La tour : `rise` étages dehors ; au repos (partie finie), elle se bâtit et se défait toute seule.
    if (game.over) ramp += (3 + 2.4 * Math.sin(now * 0.16) - ramp) * (1 - Math.exp(-dt * 0.8)); else ramp = W.rise;
    let top = 0;
    for (const s of tiers) {
      const u = soft(ramp - s.i); s.k = u; top += s.h * u; s.g.position.y = (s.i ? 0 : 0) - s.h * (1 - u) - 0.0004 * (1 - u);
      const lean = shaking * (0.022 + 0.013 * s.i); s.g.rotation.set(lean * Math.sin(now * 23 + s.i * 1.7), 0, lean * Math.cos(now * 19 + s.i * 2.3)); s.g.position.x = shaking * 0.0012 * Math.sin(now * 47 + s.i);
      s.crew.visible = u > 0.96 && !shaking && (ramp < s.i + 1.02 || true); s.crew.rotation.y += dt * (s.i % 2 ? -1 : 1) * (game.multi ? 0.5 : 0.16); s.crew.position.y = s.h + 0.0004 * Math.abs(Math.sin(now * 7 + s.i));
      const site = clamp(1 - Math.abs(ramp - s.i - 0.75) * 1.4); s.ribs.visible = u > 0.05 && ramp < s.i + 1.5; s.ribs.scale.y = 1; void site;
    }
    crane.position.y = top + 0.0004; crane.visible = !shaking; jib.rotation.y = 0.9 * Math.sin(now * 0.35) + 2.2 * Math.sin(now * 0.11); hook.scale.y = 0.75 + 0.35 * Math.sin(now * 0.8); jib.children[0].rotation.x = 0;
    cracks.forEach((l, i) => (l.mesh.visible = (l.level.value = on * Math.max(shaking * 3, crack * (0.8 + 0.5 * Math.sin(now * 9 + i)), W.level === 2 ? 0.25 + 0.3 * Math.sin(now * 3 + i) : 0)) > 0.01));
    if ((game.fallAt ?? -9) > fell) { fell = game.fallAt; for (const q of rubble) { const a = q.i * 2.4, r = 0.016 + 0.038 * ((q.i * 5) % 7) / 7; q.on = true; q.age = -0.35 - q.i * 0.045; q.p.set(T.x - AXIS + r * Math.cos(a), 0.075 + 0.05 * ((q.i * 3) % 5) / 5, -T.y - r * Math.sin(a)); q.v.set(0.13 * Math.cos(a), 0.12, -0.13 * Math.sin(a)); } }
    for (const q of rubble) { if (q.on) { q.age += dt; if (q.age > 0) { q.v.y -= 1.5 * dt; q.p.addScaledVector(q.v, dt); if (q.p.y < 0.034 && q.v.y < 0) { q.v.y *= -0.35; q.v.x *= 0.6; q.v.z *= 0.6; q.p.y = 0.034; } q.g.rotation.set(q.age * 9, q.age * 5, q.age * 7); if (q.i % 5 === 0 && q.age < dt * 1.5) stage.shake.burst(q.p.x + AXIS, -q.p.z, q.p.y, 6, 0.5, [2.6, 1.9, 1.2]); } if (q.age > 1.9) q.on = false; } q.g.visible = q.on && q.age > 0; q.g.position.copy(q.p); q.g.scale.setScalar(clamp((1.9 - (q.age ?? 0)) * 3, 0.01)); }
    if ((game.builtAt ?? -9) > built) { built = game.builtAt; stage.shake.burst(T.x, T.y - 0.05, 0.04, 14, 0.6, [2.6, 2, 1.2]); }
    gate.level.value = 0.04 + on * (0.42 + 0.08 * Math.sin(now * 11) + 1.6 * Math.exp(-Math.max(0, game.now - (game.doorAt ?? -9)) * 1.8) + (game.modeLit && !game.mode ? 0.45 + 0.35 * Math.sin(now * 6) : 0));
    if ((game.stoneAt ?? 0) !== stone) stone = game.stoneAt;

    // La barque : elle tangue ; vidée, elle plonge et reparaît chargée.
    const dip = B.gone > 0 ? Math.sin(Math.PI * clamp(1 - B.gone / 1.6)) : 0; hull.position.copy(V(B.x, B.y, -0.052 * dip)); deck.rotation.set(0.35 * B.roll * 0.4 + 0.04 * Math.sin(now * 1.9), 0, 0.035 * Math.sin(now * 1.4) + 0.05 * dip); deck.position.y = 0.004 + 0.0007 * Math.sin(now * 2.2) + 0.0006 * (3 - B.load);
    stacks.forEach((g, i) => (g.visible = B.load > 2 - i));
    if ((game.cargoAt ?? -9) > hit) { hit = game.cargoAt; from = V(B.x, B.y, 0.02); stage.shake.burst(B.x, B.y, 0.014, 9, 0.6, [3, 1.3, 0.7]); }
    const go = clamp((game.now - (game.cargoAt ?? -9)) / 1.05); cargo.visible = go > 0 && go < 1; if (cargo.visible) { const k = soft(go), end = V(T.x, T.y, FOOT + top + 0.012); cargo.position.lerpVectors(from, end, k); cargo.position.y += 0.085 * Math.sin(Math.PI * k); cargo.rotation.y = 4 * k; }

    // La roue : quand elle tient la bille, un bras se cale dessous.
    if (E.ball) { const want = E.angle, cur = wheel + off0, near = Math.round((cur - want) / (TAU / 8)) * (TAU / 8); off0 += (near + want - cur) * (1 - Math.exp(-dt * 22)); } wheel = E.turn; const turn = wheel + off0;
    drum.rotation.z = -turn;
    for (const q of arms) {
      // Position voulue sur le tour, 0 en bas, vers la gauche ; à droite, contre le mur, les bras se couchent.
      const a = q.a + turn, side = Math.sin(a), fold = soft((-side - 0.05) / 0.3) * 0.98 + 0, r = R0; void r;
      const th = q.a; q.g.position.set(-R0 * Math.sin(th), -R0 * Math.cos(th), 0); q.g.rotation.z = -th - Math.PI / 2 - fold * 1.05; q.g.scale.setScalar(1 - 0.3 * fold);
    }
    const pace = E.ball ? 7 + 9 * clamp((E.goal - E.angle) * 3) : 3.2; walkers.forEach(({ g, leg, m }) => { stage.show[`pas${m}`] = (stage.show[`pas${m}`] ?? 0) + dt * pace; const p = stage.show[`pas${m}`] + m; leg.forEach((l, i) => (l.rotation.z = 0.62 * Math.sin(p + i * Math.PI))); g.position.y = Wh.z - R0 + 0.0024 + 0.0006 * Math.abs(Math.sin(p)); });

    // Le cabestan et son bœuf.
    ox.rotation.y -= dt * (0.45 + 3.4 * clamp((W.pull ?? 0) * 2)); legs.forEach(([l, s]) => (l.rotation.x = 0.5 * s * Math.sin(now * (5 + 14 * clamp(W.pull ?? 0)))));
    // Les banderoles.
    const speak = stage.ease('langues', game.babble && since > 2 ? 1 : 0, 2.2);
    for (const { g, i } of scrolls) { g.visible = speak > 0.03; if (!g.visible) continue; const a = (i * TAU) / 8 + now * 0.42, r = 0.03 + 0.062 * speak; g.position.copy(V(T.x + r * Math.cos(a), T.y + r * 0.8 * Math.sin(a), 0.152 + 0.016 * Math.sin(a) + 0.007 * Math.sin(now * 1.7 + i * 2.1))); g.rotation.set(-0.5, 0.45 * Math.cos(a), 0.12 * Math.sin(now * 1.3 + i)); g.scale.setScalar(speak); }
    flames.forEach(({ g, l }, i) => { g.scale.set(1, 0.85 + 0.25 * Math.sin(now * 17 + i * 2) * Math.sin(now * 7 + i), 1); l.value = on * (0.9 + 0.4 * Math.sin(now * 13 + i)); });
    for (const { g, y, i } of fleet) { g.position.y = y + 0.0009 * Math.sin(now * (1.3 + 2 * angry) + i * 2); g.rotation.z = (0.05 + 0.1 * angry) * Math.sin(now * (1.1 + 1.5 * angry) + i); g.rotation.x = 0.05 * Math.sin(now * 0.9 + i * 3); }
  };
}
void at3; void Parts;
