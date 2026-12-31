// Pièces mobiles du Tombeau scellé : le cercueil et ses trois couvercles, le masque ; le sable qui coule ; les dalles ; le scarabée ;
// la balance et sa plume ; les miroirs de cuivre et leur rayon ; les têtes des vases ; la barque du soleil sur la corniche.
import * as THREE from 'three/webgpu';
import { texture, uniform, uv as tuv, vec3 } from 'three/tsl';
import { AXIS, LANE, LEFT, X } from '../../kit/cabinet.js';
import { V, ball3, box, cyl, fuse, hoop, slab, standing, tube, turned } from '../../view/geo.js';
import { Draw } from '../../view/draw.js';
import { signs } from '../../view/bonus.js';
import { hatchway, markers, printed } from '../../view/window.js';
import { soleil } from './art.js';
import { LANTERN, MIRRORS, SLABZ, SUN } from './look.js';
import { BLANC, BLEU, CLAIR, NOIR, NUIT, OCRE, OR, ROUGE, STUC, VERT, cartouche, figure, glyph, khekher, ladder } from './paint.js';
import { DISQUE, JARS, LAUNCH, PATH, PIT, RAMPS, SCALE, SHAFT, SLABS, TOMB, inTomb } from './plan.js';

const O = AXIS, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = (k) => k * k * (3 - 2 * k), gauss = (x, y, a, b, sx, sy) => Math.exp(-(((x - a) / sx) ** 2) - ((y - b) / sy) ** 2);
const rand = (seed) => { let q = seed; return () => (q = (q * 16807) % 2147483647) / 2147483647; };
/** Peint une surface de w × h mètres, comme une paroi : origine en bas à gauche. */
const painted = (w, h, px, draw, seed = 5) => {
  const d = new Draw({ height: 16, ink: NOIR, cream: BLANC, line: OR, seed }), k = px / w;
  d.canvas.width = px; d.canvas.height = Math.round(h * k); d.g.setTransform(k, 0, 0, -k, 0, h * k);
  draw(d, w, h);
  return Object.assign(new THREE.CanvasTexture(d.canvas), { colorSpace: THREE.SRGBColorSpace, anisotropy: 8 });
};
const grain = (d, w, h, n, dark = 'rgba(50,28,12,.14)', pale = 'rgba(255,238,200,.12)') => { for (let i = 0; i < n; i++) { d.g.fillStyle = d.rnd() > 0.5 ? dark : pale; const s = 0.0002 + 0.0009 * d.rnd(); d.g.fillRect(d.rnd() * w, d.rnd() * h, s, s); } };

// ── Le cercueil
const CW = 0.0342, CH = 0.158, CD = 0.029, BASE = TOMB.h + 0.0047;
/** Silhouette : demi-largeur et profondeur, des pieds (0) au sommet de la coiffe (1). */
const SHAPE = [[0, 0.6, 0.86], [0.05, 0.63, 0.98], [0.09, 0.6, 0.96], [0.13, 0.54, 0.62], [0.22, 0.57, 0.56], [0.36, 0.67, 0.64], [0.5, 0.8, 0.7], [0.62, 0.95, 0.76], [0.7, 1, 0.78], [0.755, 0.96, 0.72], [0.795, 0.75, 0.66], [0.84, 0.69, 0.7], [0.89, 0.7, 0.76], [0.94, 0.63, 0.68], [0.975, 0.46, 0.5], [0.993, 0.24, 0.26], [1, 0.02, 0.02]];
const shapeAt = (t, k) => { let i = 1; while (i < SHAPE.length - 1 && SHAPE[i][0] < t) i++; const P = (j) => SHAPE[clamp(j, 0, SHAPE.length - 1)], [p, a, b, q] = [P(i - 2), P(i - 1), P(i), P(i + 1)], h = b[0] - a[0], u = clamp((t - a[0]) / h, 0, 1), m0 = ((b[k] - p[k]) / (b[0] - p[0] || 1)) * h, m1 = ((q[k] - a[k]) / (q[0] - a[0] || 1)) * h; return Math.max(0.01, (2 * u ** 3 - 3 * u * u + 1) * a[k] + (u ** 3 - 2 * u * u + u) * m0 + (-2 * u ** 3 + 3 * u * u) * b[k] + (u ** 3 - u * u) * m1); };
/** Saillie du visage, des mains croisées, de la barbe (x en demi-largeurs, t en hauteurs). */
const carve = (x, t) => 0.1 * gauss(x, t, 0, 0.885, 0.36, 0.055) + 0.13 * gauss(x, t, 0, 0.878, 0.07, 0.016) + 0.05 * gauss(x, t, 0, 0.856, 0.12, 0.008) - 0.05 * (gauss(x, t, 0.17, 0.896, 0.1, 0.009) + gauss(x, t, -0.17, 0.896, 0.1, 0.009)) + 0.1 * gauss(x, t, 0, 0.815, 0.065, 0.028) + 0.1 * (gauss(x, t, 0.2, 0.655, 0.16, 0.02) + gauss(x, t, -0.2, 0.675, 0.16, 0.02));
/** Une coque : a0..a1, l'angle balayé (0 à droite, π/2 devant, π à gauche) ; `side` : charnière à gauche (-1), à droite (1), ou aucune. */
function shell(k, a0, a1, side, inside, n = 22, m = 110, high = k) {
  const pos = [], uv = [], idx = [], thin = inside ? 0.94 : 1;
  for (let j = 0; j <= m; j++) {
    const t = j / m, w = CW * k * shapeAt(t, 1) * thin, d = CD * k * shapeAt(t, 2) * thin;
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n, c = Math.cos(a), s = Math.sin(a), x = w * Math.sign(c) * Math.abs(c) ** 0.9, front = s > 0 ? carve(x / (CW * k), t) * CD * k * Math.min(1, s * 1.4) * (inside ? 0.4 : 1) : 0;
      pos.push(x - (side || 0) * CW * k, CH * high * t, d * Math.sign(s) * Math.abs(s) ** 0.86 + front); uv.push(inside ? 1 - (a0 >= Math.PI ? (TAU - a) : a) / Math.PI : 0.5 + (0.5 * x) / (CW * k), t);
    }
  }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const p = j * (n + 1) + i, q = p + n + 1; inside ? idx.push(p, p + 1, q, p + 1, q + 1, q) : idx.push(p, q, p + 1, p + 1, q, q + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const N = g.attributes.normal, P = g.attributes.position; let sum = 0; for (let i = 0; i < N.count; i++) sum += N.getZ(i) * Math.sin(a0 + ((a1 - a0) * (i % (n + 1))) / n) ; void P;
  if ((sum < 0) !== inside) { const x = g.index.array; for (let i = 0; i < x.length; i += 3) [x[i + 1], x[i + 2]] = [x[i + 2], x[i + 1]]; g.computeVertexNormals(); }
  return g;
}
/** Le décor d'un couvercle : coiffe rayée, visage, collier, bras croisés, plumes, colonne de signes. */
function lidArt({ base, line, a, b, skin, ink = NOIR, plume = [a, base, b] }) {
  const W = 2 * CW, H = CH, c = CW;
  return painted(W, H, 900, (d) => {
    const { g } = d, w = 0.0005; g.fillStyle = base; g.fillRect(0, 0, W, H);
    // Plumage, des chevilles aux coudes.
    for (let r = 26; r >= 0; r--) { const y = 0.012 + r * 0.0034; for (let i = -9; i <= 9; i++) { const x = c + (i + (r % 2) * 0.5) * 0.0042; d.curve([[x - 0.0021, y + 0.004], [x - 0.0019, y + 0.0008], [x, y - 0.0012], [x + 0.0019, y + 0.0008], [x + 0.0021, y + 0.004]]).fill(plume[(r + Math.abs(i)) % plume.length]).stroke(line, 0.00045); } }
    // Pieds : deux déesses en ailes simplifiées.
    g.fillStyle = base; g.fillRect(0, 0, W, 0.0135); ladder(d, [0, 0.0142], [W, 0.0142], 0.0018, 20); for (let i = 0; i < 5; i++) glyph(d, ['ouas', 'ankh', 'ouas', 'ankh', 'ouas'][i], c - 0.0176 + i * 0.0088, 0.0072, 0.0092, { ink });
    // Colonne centrale.
    d.path([[c, 0.0165], [c, 0.0935]]).stroke(ink, 0.0112).stroke(line, 0.0104).stroke(BLANC, 0.0088); ['plume', 'eau', 'djed', 'kheper', 'corbeille', 'caille', 'ankh', 'soleil'].forEach((q, i) => glyph(d, q, c, 0.0885 - i * 0.0094, 0.0077, { ink: '#2a1a10' }));
    // Collier large.
    for (let r = 0; r < 8; r++) { const R = 0.0305 - r * 0.0026; d.path(Array.from({ length: 41 }, (_, i) => { const q = Math.PI + (i * Math.PI) / 40; return [c + R * Math.cos(q) * 1.06, 0.1262 + R * 0.72 * Math.sin(q)]; }), true).fill([a, line, b, base, VERT, line, a, base][r]).stroke(ink, 0.0003); if (r % 2 === 0) for (let i = 1; i < 24; i++) { const q = Math.PI + (i * Math.PI) / 24; d.disc(c + (R - 0.0012) * 1.06 * Math.cos(q), 0.1262 + (R - 0.0012) * 0.72 * Math.sin(q), 0.0005).fill(line); } }
    // Bras croisés, la crosse et le fléau.
    for (const s of [-1, 1]) { const top = s > 0 ? 0.1075 : 0.1035; d.curve([[c - s * 0.031, 0.099], [c - s * 0.018, top - 0.0055], [c + s * 0.008, top]]).stroke(ink, 0.0092).stroke(skin, 0.0082); d.path([[c - s * 0.0025, top - 0.0052], [c - s * 0.0005, top + 0.0032]]).stroke(ink, 0.0028).stroke(line, 0.002); }
    d.curve([[c - 0.0065, 0.088], [c + 0.0085, 0.1085], [c + 0.0185, 0.122], [c + 0.0255, 0.1215], [c + 0.0245, 0.115]]).stroke(ink, 0.0026).stroke(a, 0.0019); d.curve([[c + 0.0065, 0.088], [c - 0.0085, 0.1085], [c - 0.019, 0.1225]]).stroke(ink, 0.0026).stroke(line, 0.0019); for (let i = 0; i < 3; i++) d.curve([[c - 0.019, 0.1225], [c - 0.0235 - i * 0.0014, 0.1185 + i * 0.0014], [c - 0.0262 - i * 0.001, 0.1075 + i * 0.0025]]).stroke(ink, 0.0017).stroke(i % 2 ? line : a, 0.0011);
    // Coiffe rayée, retombant sur la poitrine.
    for (const s of [-1, 1]) { const p = [[c + s * 0.0112, 0.1585], [c + s * 0.0342, 0.1585], [c + s * 0.0342, 0.131], [c + s * 0.0215, 0.1225], [c + s * 0.0195, 0.1085], [c + s * 0.0098, 0.1085], [c + s * 0.0118, 0.125]]; g.save(); d.path(p, true).fill(line); g.clip(); for (let i = 0; i < 24; i++) d.path([[c + s * 0.006, 0.1045 + i * 0.0026], [c + s * 0.036, 0.1025 + i * 0.0026 - 0.004]]).stroke(a, 0.0013); g.restore(); d.path(p, true).stroke(ink, w); }
    d.path([[c - 0.0165, 0.1475], [c - 0.0165, 0.159], [c + 0.0165, 0.159], [c + 0.0165, 0.1475]], true).fill(line); for (let i = -7; i <= 7; i++) d.path([[c + i * 0.0024, 0.1485], [c + i * 0.0017, 0.159]]).stroke(a, 0.0011); d.path([[c - 0.0135, 0.1482], [c + 0.0135, 0.1482]]).stroke(ink, 0.0023).stroke(line, 0.0017);
    // Visage.
    d.curve([[c - 0.0118, 0.1478], [c - 0.0122, 0.1385], [c - 0.0088, 0.1305], [c, 0.1268], [c + 0.0088, 0.1305], [c + 0.0122, 0.1385], [c + 0.0118, 0.1478]], true).fill(skin).stroke(ink, w);
    for (const s of [-1, 1]) { const q = (x, y) => [c + s * x, y]; d.curve([q(0.0024, 0.1409), q(0.0058, 0.1432), q(0.0094, 0.1411), q(0.0058, 0.1396)], true).fill(BLANC).stroke(NOIR, 0.0007); d.disc(...q(0.0058, 0.1415), 0.0014).fill('#120c08'); d.path([q(0.0092, 0.1411), q(0.0122, 0.1408)]).stroke(a, 0.0009); d.curve([q(0.0018, 0.1448), q(0.0056, 0.1465), q(0.0112, 0.1445)]).stroke(a, 0.001); d.curve([q(0.0005, 0.1372), q(0.0021, 0.1366), q(0.0024, 0.138)]).stroke('rgba(60,26,8,.6)', 0.0004); }
    d.curve([[c - 0.0038, 0.1338], [c - 0.0012, 0.1347], [c, 0.1343], [c + 0.0012, 0.1347], [c + 0.0038, 0.1338], [c, 0.1325]], true).fill('rgba(120,40,20,.55)'); d.path([[c - 0.0037, 0.1338], [c + 0.0037, 0.1338]]).stroke('rgba(50,16,6,.75)', 0.0004);
    d.path([[c - 0.0019, 0.127], [c + 0.0019, 0.127], [c + 0.0024, 0.1175], [c, 0.1155], [c - 0.0024, 0.1175]], true).fill(a).stroke(ink, 0.0004); for (let i = 0; i < 6; i++) d.path([[c - 0.002, 0.1185 + i * 0.0015], [c + 0.002, 0.1185 + i * 0.0015]]).stroke(line, 0.0004);
    grain(d, W, H, 9000);
  });
}
const insideArt = () => painted(2 * CW, CH, 700, (d, W, H) => {
  d.g.fillStyle = NUIT; d.g.fillRect(0, 0, W, H);
  for (let j = 0; j < 30; j++) for (let i = 0; i < 12; i++) d.star(0.002 + i * 0.006 + (j % 2) * 0.003, 0.003 + j * 0.0055, 0.0021, 5, Math.PI / 2, 0.36).fill('#e9bb52');
  for (const s of [-1, 1]) { d.path([[W / 2 + s * 0.0165, 0.022], [W / 2 + s * 0.0165, 0.108]]).stroke(OR, 0.0235).stroke(STUC, 0.022); figure(d, W / 2 + s * 0.0185, 0.026, 0.066, { dir: -s, head: 'dame', dress: s > 0 ? ROUGE : VERT, skin: OCRE, crown: s > 0 ? 'trone' : 'disque', hold: 'ankh' }); }
  grain(d, W, H, 3000);
});
function coffin(stage) {
  const { tomb } = stage.table, [cx, cy] = inTomb(0, 0.0355), root = stage.group(V(cx, cy, BASE)), rock = stage.group(new THREE.Vector3(), root), lit = uniform(0.06), dark = uniform(0.05);
  root.rotation.y = TOMB.turn;
  const skin = (o, metal, rough) => { const map = lidArt(o); return stage.mat('#fff', { map, metal, rough, glow: texture(map, tuv()).rgb.mul(lit) }); };
  const mats = [
    skin({ base: '#20140c', line: '#dfa63c', a: '#a03a22', b: '#2f6f86', skin: '#c98a3a', plume: ['#20140c', '#6d2a18', '#20140c', '#24485a'] }, false, 0.22),
    skin({ base: '#c9d0d6', line: '#f1f3f2', a: '#28497c', b: '#7d8c98', skin: '#e8ebea', plume: ['#c9d0d6', '#8b9aa6', '#dfe4e6'] }, true, 0.24),
    skin({ base: '#f0b23a', line: '#ffd773', a: '#1c3f86', b: '#b23a22', skin: '#ffc44e', plume: ['#f0b23a', '#1c3f86', '#f0b23a', '#b23a22'] }, true, 0.2),
  ];
  const inMap = insideArt(), lining = stage.mat('#fff', { map: inMap, rough: 0.6, glow: texture(inMap, tuv()).rgb.mul(dark) }), rimOf = [stage.mat('#6b4422', { rough: 0.5 }), stage.mat('#d5dade', { metal: true, rough: 0.25 }), stage.mat([0.95, 0.66, 0.22], { metal: true, rough: 0.2 })];
  const sizes = [1, 0.865, 0.74], turns = [1.95, 1.62, 1.28], tall = [1, 0.955, 0.91], lift = (h) => (1 - h) * 0.885 * CH;
  const lids = sizes.map((k, i) => {
    const H = tall[i], box = stage.group(new THREE.Vector3(0, lift(H), 0), rock), edge = (h) => { const pts = []; for (let j = 0; j <= 70; j++) { const t = j / 70; pts.push(new THREE.Vector3(h * CW * k * shapeAt(t, 1) * 0.985, CH * H * t, 0)); } return pts; };
    if (i) stage.add(slab(2 * 0.57 * CW * k, lift(H), 1.6 * CD * k).translate(0, -lift(H) / 2, 0), rimOf[i], box);
    stage.add(shell(k, Math.PI, TAU, 0, false, 22, 110, H), mats[i], box); stage.add(shell(k, Math.PI, TAU, 0, true, 22, 110, H), lining, box);
    for (const h of [-1, 1]) stage.add(tube(edge(h), 0.0011, { sides: 7 }), rimOf[i], box);
    const leaves = [-1, 1].map((s) => {
      const g = stage.group(new THREE.Vector3(s * CW * k, 0, 0.0004), box), a = s < 0 ? [Math.PI / 2, Math.PI] : [0, Math.PI / 2];
      stage.add(shell(k, ...a, s, false, 22, 110, H), mats[i], g); stage.add(shell(k, ...a, s, true, 22, 110, H), lining, g);
      // Feuillure : la tranche du couvercle, au milieu et sur le côté.
      const mid = []; for (let j = 0; j <= 80; j++) { const t = j / 80; mid.push(new THREE.Vector3(-s * CW * k + s * 0.0004, CH * H * t, (CD * shapeAt(t, 2) + carve(0, t) * CD) * k * 0.972)); }
      stage.add(tube(mid, 0.0007, { sides: 6 }), rimOf[i], g); stage.add(tube(edge(s).map((p) => p.clone().add(new THREE.Vector3(-s * CW * k, 0, 0.0008))), 0.0009, { sides: 6 }), rimOf[i], g);
      return { g, s };
    });
    return { box, leaves, i };
  });
  // Le roi : bandelettes, réseau de perles, et le masque.
  const k = 0.625, K = 0.87, sit = lift(K), king = stage.group(new THREE.Vector3(0, sit, 0.001), rock);
  stage.add(slab(2 * 0.57 * CW * k, sit, 1.5 * CD * k).translate(0, -sit / 2, 0), rimOf[2], king);
  const maskMap = lidArt({ base: '#d9c79c', line: '#ffcf5e', a: '#17418f', b: '#a8351f', skin: '#ffc64f', plume: ['#dccba2', '#d2bf92', '#e3d4ae'] }), hot = uniform(0.12);
  stage.add(shell(k, 0, Math.PI, 0, false, 44, 130, K), stage.mat('#fff', { map: maskMap, metal: true, rough: 0.16, glow: texture(maskMap, tuv()).rgb.mul(hot) }), king);
  const eye = [-1, 1].map((s) => stage.lamp(new THREE.SphereGeometry(0.00085, 14, 10).scale(1.3, 1, 0.7).translate(s * 0.0058 * k, 0.1415 * K, 0.0287 * k), [1, 0.45, 0.1], king, 0.1).level);
  const cobra = tube([[O, -0.0232 * k, 0.1475 * K], [O, -0.0272 * k, 0.1503 * K], [O, -0.0262 * k, 0.1532 * K], [O, -0.0292 * k, 0.1562 * K]], (t) => 0.0016 * k * (1 + 0.9 * Math.sin(Math.PI * t)), { sides: 9, step: 0.0008 });
  stage.add(cobra, rimOf[2], king);
  // Porte du caveau, sous le cercueil : elle descend dans le sol.
  const gw = TOMB.half * 2 - 0.004, gh = TOMB.h - 0.0004, gateMap = painted(gw, gh, 700, (d, w, h) => { d.g.fillStyle = '#c8a065'; d.g.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) { const q = i * 0.0026; d.path([[q + 0.001, 0], [q + 0.001, h - q * 0.7 - 0.001], [w - q - 0.001, h - q * 0.7 - 0.001], [w - q - 0.001, 0]]).stroke(NOIR, 0.0014).stroke([ROUGE, OCRE, BLEU, OCRE, VERT][i], 0.0009); } d.path([[w / 2, 0], [w / 2, h]]).stroke(NOIR, 0.0005); glyph(d, 'oudjat', w / 2 - 0.0098, h * 0.62, 0.0135); glyph(d, 'oudjat', w / 2 + 0.0098, h * 0.62, 0.0135, { flip: -1 }); for (const s of [-1, 1]) { glyph(d, 'djed', w / 2 + s * 0.0045, h * 0.24, 0.0115); glyph(d, 'ankh', w / 2 + s * 0.0135, h * 0.24, 0.0115); } grain(d, w, h, 2600); });
  const [gx, gy] = inTomb(0, 0.0002), gate = stage.group(V(gx, gy, 0)); gate.rotation.y = TOMB.turn;
  stage.add(new THREE.BoxGeometry(gw, gh, 0.0036).translate(0, gh / 2, -0.0016), stage.mat('#fff', { map: gateMap, rough: 0.75, glow: texture(gateMap, tuv()).rgb.mul(dark) }), gate);
  const pit = stage.lamp(new THREE.PlaneGeometry(gw, gh).translate(0, gh / 2, -TOMB.deep + 0.006), [1, 0.6, 0.2], gate, 0.1); pit.mesh.position.set(0, 0, 0);
  const leafGate = gate.children[0];
  let heat = 0;
  return (game, dt) => {
    const now = stage.time, awake = tomb.hungry || tomb.ball ? 1 : 0; heat += (awake - heat) * (1 - Math.exp(-dt * 4));
    king.visible = tomb.open[2] > 0.01;
    lids.forEach(({ box, leaves, i }) => { const o = tomb.open[i]; box.visible = !i || tomb.open[i - 1] > 0.01; const a = turns[i] * (smooth(o) + 0.05 * Math.sin(o * Math.PI * 3) * (1 - o)); for (const { g, s } of leaves) g.rotation.y = s * a; });
    rock.rotation.set(-0.05 * tomb.shake * Math.sin(now * 38), 0, 0.03 * tomb.shake * Math.sin(now * 31));
    king.position.z = 0.001 + 0.004 * heat; king.position.y = sit + 0.0012 * heat * Math.sin(now * 2);
    for (const e of eye) e.value = game.tilted ? 0 : 0.06 + heat * (0.42 + 0.2 * Math.sin(now * 7)) + 2 * Math.exp(-Math.max(0, game.now - (game.wokeAt ?? -9)) * 1.4);
    lit.value = game.tilted ? 0.01 : 0.07 + 0.42 * stage.ease('ors', tomb.glow, 3); hot.value = lit.value + 0.1 + 0.25 * heat; dark.value = 0.07 + 0.1 * tomb.open[0];
    leafGate.position.y = -(gh + 0.002) * smooth(tomb.gate); pit.level.value = 0.05 + 0.5 * tomb.gate * (0.8 + 0.2 * Math.sin(now * 13));
  };
}

// ── Le sable de l'escalier
const slope = (() => { const P = RAMPS.escalier; return (y) => { for (let i = 1; i < P.length; i++) if (y <= P[i][1]) { const t = clamp((y - P[i - 1][1]) / (P[i][1] - P[i - 1][1]), 0, 1); return P[i - 1][2] + (P[i][2] - P[i - 1][2]) * t; } return 0.1; }; })();
function dune(stage) {
  const { sand } = stage.table, NX = 22, NY = 74, Y0 = 0.6485, Y1 = 0.88, w = 0.0222, rnd = rand(9), bump = Array.from({ length: (NX + 1) * (NY + 1) }, () => rnd() - 0.5);
  const map = painted(0.05, 0.23, 512, (d, a, b) => { d.g.fillStyle = '#d6ae69'; d.g.fillRect(0, 0, a, b); for (let i = 0; i < 26000; i++) { d.g.fillStyle = ['rgba(120,78,34,.35)', 'rgba(255,232,180,.45)', 'rgba(196,140,70,.5)', 'rgba(70,44,20,.28)'][i & 3]; d.g.fillRect(d.rnd() * a, d.rnd() * b, 0.0003, 0.0003); } }), mat = stage.mat('#fff', { map, rough: 0.95, glow: texture(map, tuv()).rgb.mul(0.2) });
  const g = new THREE.PlaneGeometry(1, 1, NX, NY), p = g.attributes.position; { const q = g.index.array; for (let i = 0; i < q.length; i += 3) [q[i + 1], q[i + 2]] = [q[i + 2], q[i + 1]]; } const mesh = stage.add(g, mat);
  let seen = -1;
  const shape = (l) => {
    const crest = l < 1 ? 0.0195 * l : 0.0165 + 0.003 * l, end = 0.7 + 0.052 * l;
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
      const y = Y0 + ((Y1 - Y0) * j) / NY, u = (i / NX) * 2 - 1, toe = 0.6515 + 0.003 * u * u + 0.0016 * Math.sin(u * 5), rise = smooth(clamp((y - toe) / 0.021, 0, 1)), fall = clamp((end - y) / (end - toe - 0.02), 0, 1) ** 0.8, h = crest * rise * fall * (1 - 0.3 * u * u * (0.5 + 0.5 * Math.sin(y * 90))) + (rise * fall > 0.02 ? 0.0011 * bump[j * (NX + 1) + i] : 0);
      p.setXYZ(j * (NX + 1) + i, X(0) + u * w - AXIS, slope(y) + h - 0.0015 + 0.0027 * Math.min(1, h / 0.002), -y); g.attributes.uv.setXY(j * (NX + 1) + i, i / NX, j / NY);
    }
    p.needsUpdate = g.attributes.uv.needsUpdate = true; g.computeVertexNormals();
  };
  const seed = new THREE.SphereGeometry(0.0011, 7, 5), tone = stage.mat('#ddb873', { rough: 0.9, glow: vec3(0.17, 0.11, 0.05) }), grains = Array.from({ length: 34 }, (_, i) => ({ m: stage.add(seed, tone), a: rnd() * 2 - 1, v: 0.25 + 0.75 * rnd(), l: rnd() * 0.35, i }));
  return (game) => {
    if (Math.abs(sand.seen - seen) > 0.004) { seen = sand.seen; shape(Math.max(0, seen)); }
    mesh.visible = seen > 0.02;
    const age = stage.world.time - sand.hitAt;
    for (const q of grains) { const t = (age - q.l) / 0.9; q.m.visible = t > 0 && t < 1; if (!q.m.visible) continue; const y = 0.66 - 0.034 * q.v * t * 1.4, h = 0.02 * (1 - t) ** 1.6 * q.v; q.m.position.copy(V(X(0) + q.a * (0.018 + 0.016 * t * q.v), y, 0.0011 + h)); }
    void game;
  };
}

// ── Les dalles : quatre éclats, qui se fendent puis tombent dans le puits
function floorSlabs(stage) {
  const rock = ['#c39d64', '#b9925a', '#cba66d', '#bd9760'].map((c) => stage.mat(c, { rough: 0.8 })), line = stage.mat('#8e3322', { rough: 0.7 });
  const list = stage.table.slabs.map((s, n) => {
    const root = stage.group(V(s.x, s.y, 0)), cuts = [0.3 + n, 1.95 + n, 3.3 + n, 4.9 + n], bits = cuts.map((a, i) => {
      const b = cuts[(i + 1) % 4] + (i === 3 ? TAU : 0), m = (a + b) / 2, off = [0.0016 * Math.cos(n * 2), 0.0016 * Math.sin(n * 2)], r = SHAFT - 0.0003, sh = new THREE.Shape(); sh.moveTo(off[0], off[1]);
      for (let j = 0; j <= 14; j++) { const q = a + ((b - a) * j) / 14; sh.lineTo(r * Math.cos(q), r * Math.sin(q)); if (j < 1 || j > 13) continue; }
      sh.closePath();
      const g = stage.group(new THREE.Vector3(), root); stage.add(new THREE.ExtrudeGeometry(sh, { depth: 0.0034, bevelEnabled: true, bevelSize: 0.0003, bevelThickness: 0.0003, bevelSegments: 1 }).rotateX(-Math.PI / 2).translate(0, -0.0032, 0), rock[(i + n) % 4], g);
      const arcs = [0.0152, 0.0132].map((R) => tube(Array.from({ length: 12 }, (_, j) => { const q = a + 0.06 + ((b - a - 0.12) * j) / 11; return [O + R * Math.cos(q), R * Math.sin(q), 0.00055]; }), 0.0004, { sides: 5 })); stage.add(fuse(...arcs), line, g);
      return { g, m, i };
    });
    return { s, bits };
  });
  return () => { for (const { s, bits } of list) { const crack = stage.ease(`fente${s.i}`, s.worn ? 1 : 0, 14), f = s.fall; for (const { g, m, i } of bits) { const t = clamp(f * 1.25 - i * 0.08, 0, 1); g.position.set(0.0004 * crack * Math.cos(m) - 0.004 * t * Math.cos(m), -0.0011 * crack * ((i % 3) / 2) - 0.066 * t * t, -0.0004 * crack * Math.sin(m) + 0.004 * t * Math.sin(m)); g.rotation.set(0.05 * crack * Math.sin(i * 2) + t * (1.1 - i * 0.3), 0, 0.05 * crack * Math.cos(i * 3) + t * (i - 1.5) * 0.7); g.visible = t < 0.99; } } };
}

// ── Le scarabée : il marche à reculons et roule la bille, comme le vrai
function scarab(stage) {
  const { beetle } = stage.table, lapis = stage.mat('#1d4f9e', { rough: 0.12 }), gold = stage.mat([0.95, 0.66, 0.22], { metal: true, rough: 0.2 }), turq = stage.mat('#2f9c92', { rough: 0.15 }), red = stage.mat('#a5351f', { rough: 0.2 });
  const g = stage.group(V(PATH.x0, PATH.y, 0)), b = stage.group(new THREE.Vector3(0, 0.0065, 0), g);
  // La tête est vers -x : ses pattes arrière tiennent la bille, vers +x.
  for (const s of [-1, 1]) stage.add(new THREE.SphereGeometry(0.0118, 30, 20, 0, Math.PI).scale(1.15, 0.74, 0.86).rotateY(s > 0 ? 0 : Math.PI).translate(0.0022, 0, s * 0.0003), lapis, b);
  stage.add(fuse(tube([[O - 0.0095, 0, 0.0049], [O - 0.003, 0, 0.0084], [O + 0.004, 0, 0.0087], [O + 0.012, 0, 0.0055], [O + 0.0158, 0, 0]], 0.0007, { sides: 7, step: 0.001 }), tube(Array.from({ length: 16 }, (_, i) => { const a = -1.35 + (i / 15) * 2.7; return [O - 0.0072 - 0.0008 * Math.cos(a), 0.0096 * Math.sin(a), 0.0076 * Math.cos(a) * 0.86]; }), 0.0008, { sides: 7 }), hoop(O + 0.0022, 0, 0, 0.0118, 0.0011, 'z', { n: 44 })), gold, b).scale.set(1, 1, 1);
  stage.add(new THREE.SphereGeometry(0.0088, 26, 18).scale(0.66, 0.78, 1.02).translate(-0.0118, 0.0002, 0), turq, b);
  stage.add(new THREE.SphereGeometry(0.0062, 22, 14).scale(0.72, 0.6, 0.95).translate(-0.0182, -0.0012, 0), gold, b);
  stage.add(fuse(...[-2, -1, 0, 1, 2].map((i) => tube([[O - 0.0212, i * 0.0019, -0.0016], [O - 0.0236 + 0.0005 * Math.abs(i), i * 0.0025, -0.0022]], (t) => 0.0009 - 0.0005 * t, { sides: 6 }))), gold, b);
  for (const s of [-1, 1]) stage.add(new THREE.SphereGeometry(0.0013, 12, 8).translate(-0.0192, 0.0014, s * 0.0036), red, b);
  const legs = [-1, 1].flatMap((s) => [[-0.0125, -0.0075, 0.0125, -0.0235], [-0.002, 0.0, 0.019, -0.0015], [0.0085, 0.0165, 0.0135, 0.021]].map(([x, kx, ky, fx], i) => { const l = stage.group(new THREE.Vector3(x, 0.0002, s * 0.0085), b); stage.add(tube([[O, 0, 0], [O + kx - x, -s * (ky - 0.0085), i === 2 ? 0.0055 : 0.0028], [O + fx - x, -s * (ky - (i === 2 ? 0.0095 : 0.0062)), i === 2 ? 0.0078 : -0.0058]], (t) => 0.0014 - 0.0006 * t, { sides: 8, step: 0.0012 }), gold, l); return { l, s, i }; }));
  // Le tir où il lancerait : une pointe de lumière sur le chemin.
  const sh = new THREE.Shape(); sh.moveTo(-0.0085, 0); sh.lineTo(0, 0.017); sh.lineTo(0.0085, 0); sh.lineTo(0, 0.0045); sh.closePath();
  const tip = stage.lamp(new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2), [1, 0.75, 0.3], undefined, 0);
  return () => {
    const { x, phase, clock } = beetle, up = beetle.ball ? (phase === 'sort' ? smooth(clamp(clock / 0.4, 0, 1)) : 1) : beetle.rise, w = beetle.walk * 13;
    g.visible = up > 0.03; tip.mesh.visible = beetle.ready;
    if (beetle.ready) { const q = beetle.aim; tip.mesh.position.copy(V(X(q[0]), PATH.y + 0.021, 0.0009)); tip.mesh.rotation.y = -q[2]; tip.level.value = 0.8 + 0.5 * Math.sin(stage.time * 12); }
    if (!g.visible) return;
    g.position.copy(V(x - 0.0045, PATH.y, -0.026 * (1 - up))); g.rotation.z = 0.35 * (1 - up);
    b.position.y = 0.0068 + 0.0005 * Math.sin(w * 2); b.rotation.set(0.04 * Math.sin(w), 0.04 * Math.sin(w * 0.5), -0.06);
    for (const { l, s, i } of legs) { const q = w + i * 2.1 + (s > 0 ? Math.PI : 0); l.rotation.set(0, (i === 2 ? 0.12 : 0.3) * Math.sin(q) * s, 0.16 * Math.max(0, Math.cos(q))); }
  };
}

// ── La balance de la pesée
function balance(stage) {
  const { scale } = stage.table, { x, y, z, arm, pan, r } = SCALE, gold = stage.mat([0.95, 0.66, 0.22], { metal: true, rough: 0.18 }), lapis = stage.mat('#1d4f9e', { rough: 0.2 }), red = stage.mat('#a5351f', { rough: 0.25 }), white = stage.mat('#fbf4e0', { rough: 0.6, glow: vec3(0.13, 0.115, 0.085) }), shade = stage.mat('#cbbd98', { rough: 0.7 });
  const beam = stage.group(V(x, y - 0.0068, z)), rod = (t) => 0.0021 + 0.0016 * Math.sin(Math.PI * t);
  stage.add(fuse(tube(Array.from({ length: 31 }, (_, i) => { const u = i / 15 - 1; return [O + u * arm, 0, 0.0022 * (1 - u * u)]; }), rod, { sides: 12 }), ...[-1, 1].map((s) => hoop(O + s * arm, 0, 0, 0.0033, 0.0011, 'y', { n: 22 })), cyl(O, 0, 0.001, 0.0056, 0.0056, 0.0052, { axis: 'y', n: 28 })), gold, beam);
  for (const s of [-1, 1]) { stage.add(fuse(...[0.26, 0.55, 0.8].map((u) => hoop(O + s * u * arm, 0, 0.0022 * (1 - u * u), rod(0.5 + u / 2) + 0.0004, 0.0009, 'x', { n: 20 }))), u2(s) ? lapis : red, beam); }
  // Aiguille et cadran : la justesse se lit là.
  stage.add(tube([[O, -0.0042, 0.001], [O, -0.0042, -0.0225]], (t) => 0.0015 - 0.0009 * t, { sides: 8 }), red, beam);
  const dial = stage.group(V(x, y - 0.0095, z)), gems = Array.from({ length: 9 }, (_, i) => { const a = -Math.PI / 2 + (i - 4) * 0.115; return stage.lamp(new THREE.SphereGeometry(0.00155, 12, 9).translate(0.0275 * Math.cos(a), 0.0275 * Math.sin(a), 0), Math.abs(i - 4) < 2 ? [0.3, 1, 0.55] : [1, 0.42, 0.14], dial, 0.1).level; });
  stage.add(tube(Array.from({ length: 21 }, (_, i) => { const a = -Math.PI / 2 + (i - 10) * 0.055; return [O + 0.0275 * Math.cos(a), 0.0016, 0.0275 * Math.sin(a)]; }), 0.0012, { sides: 7 }), gold, dial);
  const long = z - pan, pans = [-1, 1].map((s) => {
    const g = stage.group(V(x + s * arm, y - 0.0068, z)); // pendu au bout du fléau
    stage.add(turned([[0.004, -long - 0.0026], [r * 0.7, -long - 0.0016], [r, -long + 0.0034], [r + 0.0008, -long + 0.0042], [r - 0.0008, -long + 0.0036], [r * 0.7, -long - 0.0004], [0, -long - 0.0012]], null, 52, 0.0002), gold, g).material.side = THREE.DoubleSide;
    stage.add(fuse(...[0.5, 2.6, 4.7].map((a) => tube([[O, 0, -0.003], [O + r * 0.62 * Math.cos(a), r * 0.62 * Math.sin(a), -long * 0.55], [O + r * Math.cos(a), r * Math.sin(a), -long + 0.004]], 0.0011, { sides: 7, step: 0.006 })), hoop(O, 0, -0.0036, 0.0022, 0.0009, 'x', { n: 16 })), gold, g);
    return { g, s };
  });
  // La plume de Maât, debout dans son plateau.
  const f = stage.group(new THREE.Vector3(0, -long - 0.0004, 0), pans[0].g), sh = new THREE.Shape(), P = [[-0.0014, 0], [-0.0092, 0.012], [-0.0108, 0.032], [-0.007, 0.049], [0.0015, 0.0585], [0.0105, 0.0565], [0.0132, 0.049], [0.0102, 0.0455], [0.0088, 0.03], [0.007, 0.013], [0.0014, 0]];
  const curve = new THREE.CatmullRomCurve3(P.map(([a, b]) => new THREE.Vector3(a, b, 0)), true, 'centripetal').getPoints(70); curve.forEach((q, i) => { const n = i % 4 < 2 ? 1 : 0.93; i ? sh.lineTo(q.x * n, q.y) : sh.moveTo(q.x, q.y); });
  stage.add(new THREE.ExtrudeGeometry(sh, { depth: 0.0007, bevelEnabled: true, bevelSize: 0.0003, bevelThickness: 0.0004, bevelSegments: 2 }).translate(0, 0.002, 0), white, f);
  stage.add(fuse(...Array.from({ length: 13 }, (_, i) => { const q = 0.006 + i * 0.0037; return tube([[O - 0.0004, -0.0015, q], [O - 0.0062 - 0.002 * Math.sin((i / 12) * 3), -0.0015, q + 0.006]], 0.00045, { sides: 4 }); }), ...Array.from({ length: 13 }, (_, i) => { const q = 0.006 + i * 0.0037; return tube([[O, -0.0015, q], [O + 0.0052 + 0.002 * Math.sin((i / 12) * 3), -0.0015, q + 0.0055]], 0.00045, { sides: 4 }); })), shade, f);
  stage.add(tube([[O, -0.001, -0.0002], [O - 0.0006, -0.0012, 0.028], [O + 0.004, -0.0012, 0.0555]], (t) => 0.0012 - 0.0007 * t, { sides: 7, step: 0.003 }), gold, f);
  return (game) => {
    const t = scale.tilt, now = stage.time, live = scale.phase === 'pese';
    beam.rotation.z = -t; beam.position.y = z;
    for (const { g, s } of pans) { g.position.copy(V(x + s * arm * Math.cos(t), y - 0.0068 + 0.0068, z - s * arm * Math.sin(t))); g.rotation.z = clamp(-scale.spin * 0.05, -0.12, 0.12); }
    f.rotation.set(0.05 * Math.sin(now * 1.3), 0.35 + 0.1 * Math.sin(now * 0.8), 0.06 * Math.sin(now * 1.7));
    const fill = live ? clamp(scale.just / scale.need, 0, 1) : 0, at = 4 - t / 0.115;
    gems.forEach((u, i) => { u.value = game.tilted ? 0 : live ? (Math.abs(i - at) < 0.62 ? 1.4 : Math.abs(i - 4) < 1.5 ? 0.12 + 0.9 * fill : 0.08) : scale.out ? 0.25 + 0.35 * Math.max(0, Math.sin(now * 5 - Math.abs(i - 4))) : 0.06; });
  };
}
const u2 = (s) => s < 0;

// ── Les miroirs de cuivre et le rayon
function sunlight(stage) {
  const copper = stage.mat([0.92, 0.5, 0.26], { metal: true, rough: 0.05 }), rim = stage.mat([0.95, 0.66, 0.22], { metal: true, rough: 0.2 }), [tx, ty] = inTomb(0, 0.004), pts = [SUN, ...MIRRORS, [tx, ty, 0.152]].map((p) => V(...p));
  const mirrors = MIRRORS.map((_, i) => {
    const at = pts[i + 1], g = stage.group(at), R = i === 2 ? 0.0135 : 0.0175, into = pts[i].clone().sub(at).normalize(), out = pts[i + 2].clone().sub(at).normalize(), n = into.add(out).normalize();
    stage.add(new THREE.CylinderGeometry(R, R, 0.0016, 56).rotateX(Math.PI / 2), copper, g); stage.add(new THREE.TorusGeometry(R, 0.0014, 10, 56), rim, g);
    stage.add(fuse(tube([[O, 0, -R], [O, 0, -R - 0.004]], 0.0021, { sides: 9 })), rim, g);
    const yaw = Math.atan2(n.x, n.z), pitch = -Math.asin(n.y); return { g, yaw, pitch, i };
  });
  const sum = (a, b, color, w) => { const heat = uniform(0), m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), q = tuv().x.mul(Math.PI).sin().abs(); void q; m.colorNode = vec3(...color).mul(heat); const l = a.distanceTo(b), g = new THREE.CylinderGeometry(w, w, l, 16, 1, true), mesh = stage.add(g, m); mesh.position.copy(a).lerp(b, 0.5); mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); mesh.renderOrder = 8; return { heat, mesh }; };
  const rays = pts.slice(1).map((b, i) => [[0.0011, 1], [0.0032, 0.22], [0.0062, 0.07]].map(([w, k]) => ({ ...sum(pts[i], b, [1.5, 1.02, 0.46], w), k })));
  const spot = stage.lamp(new THREE.SphereGeometry(0.0052, 20, 12).scale(1, 1, 0.3), [1, 0.78, 0.4], undefined, 0); spot.mesh.position.copy(pts[4]); spot.mesh.rotation.y = TOMB.turn;
  return (game) => {
    const suns = game.suns ?? [0, 0, 0], on = game.sun, off = game.tilted;
    mirrors.forEach(({ g, yaw, pitch, i }) => { const k = stage.ease(`miroir${i}`, suns[i] || on ? 1 : 0, 5), idle = 0.9 + 0.12 * Math.sin(stage.time * 0.6 + i); g.rotation.set(pitch * k + 0.12 * (1 - k), yaw * k + (yaw + idle * (i % 2 ? -1 : 1)) * (1 - k), 0, 'YXZ'); });
    let go = off ? 0 : 1; // le rayon s'arrête au premier miroir qui n'est pas tourné
    rays.forEach((list, i) => { if (i) go *= suns[i - 1] || on ? 1 : 0; const k = stage.ease(`rayon${i}`, go, 7) * (on ? 0.55 : 0.26) * (0.92 + 0.08 * Math.sin(stage.time * 3 + i)); for (const { heat, mesh, k: q } of list) { heat.value = k * q; mesh.visible = k > 0.004; } });
    spot.level.value = 1.6 * stage.ease('impact', on && !off ? 1 : 0, 5); spot.mesh.visible = spot.level.value > 0.02;
  };
}

// ── Les têtes des vases : l'homme, le chacal, le faucon
function jars(stage) {
  const chalk = stage.mat('#f0e2c2', { rough: 0.35 }), ink = stage.mat('#17120e', { rough: 0.25 }), lapis = stage.mat('#1d4a8c', { rough: 0.25 }), gold = stage.mat([0.95, 0.66, 0.22], { metal: true, rough: 0.2 }), skin = stage.mat('#b9683c', { rough: 0.4 }), jackal = stage.mat('#28211c', { rough: 0.24 }), hawk = stage.mat('#d8b070', { rough: 0.4 });
  const B = (r, a, b, c, x, y, z) => new THREE.SphereGeometry(r, 26, 18).scale(a, b, c).translate(x, y, z);
  const wig = (g, m) => { stage.add(new THREE.LatheGeometry(new THREE.SplineCurve([[0.0166, 0.0016], [0.0178, 0.0045], [0.0172, 0.0095], [0.0158, 0.017], [0.0132, 0.0232], [0.0085, 0.0274], [0.0004, 0.0287]].map(([a, b]) => new THREE.Vector2(a, b))).getPoints(30), 48).scale(1, 1, 0.88).translate(0, 0, -0.0026), m, g); stage.add(fuse(...[-1, 1].map((s) => tube([[O + s * 0.0105, -0.0066, 0.022], [O + s * 0.0138, -0.0082, 0.013], [O + s * 0.0116, -0.0125, 0.0035]], (t) => 0.0042 - 0.0004 * t, { sides: 12, step: 0.002 }))), m, g); stage.add(fuse(...[0.0045, 0.0075].flatMap((h) => [-1, 1].map((s) => hoop(O + s * 0.0121, -0.0118 + (h - 0.0045) * 0.5, h, 0.0043, 0.0007, 'z', { n: 18 })))), gold, g); };
  const eyes = (g, x, y, z, k = 1) => { for (const s of [-1, 1]) { stage.add(B(0.0021 * k, 1.35, 0.72, 0.5, s * x, y, z), chalk, g); stage.add(B(0.0012 * k, 0.9, 0.95, 0.5, s * x, y, z + 0.0008), ink, g); stage.add(tube([[O + s * (x - 0.0026), -z - 0.0004, y - 0.0003], [O + s * x, -z - 0.001, y + 0.0016], [O + s * (x + 0.0034), -z + 0.0018, y + 0.0009]], 0.0005, { sides: 6, step: 0.0008 }), ink, g); } };
  const make = [
    (g) => { wig(g, lapis); stage.add(B(0.0102, 0.92, 1.12, 0.9, 0, 0.0142, 0.0062), skin, g); stage.add(B(0.0022, 0.7, 1.35, 1, 0, 0.0128, 0.0158), skin, g); stage.add(B(0.0021, 1.4, 0.42, 0.7, 0, 0.0082, 0.0144), stage.mat('#8d4427', { rough: 0.4 }), g); eyes(g, 0.0039, 0.0158, 0.0141, 1.12); stage.add(fuse(...[-1, 1].map((s) => tube([[O + s * 0.0016, -0.0154, 0.0195], [O + s * 0.0042, -0.0148, 0.0199], [O + s * 0.0072, -0.0126, 0.0186]], 0.0005, { sides: 6, step: 0.0008 }))), ink, g); for (const s of [-1, 1]) stage.add(B(0.0026, 0.5, 1.1, 0.8, s * 0.0096, 0.0148, 0.0052), skin, g); },
    (g) => { wig(g, lapis); stage.add(B(0.0092, 0.95, 1.05, 0.95, 0, 0.0185, 0.0055), jackal, g); stage.add(tube([[O, -0.0095, 0.0168], [O, -0.0175, 0.0142], [O, -0.0248, 0.0128]], (t) => 0.0056 - 0.0028 * t, { sides: 16, step: 0.0014 }), jackal, g); stage.add(B(0.0028, 1, 0.9, 1, 0, 0.013, 0.0248), jackal, g); stage.add(B(0.0015, 1.2, 0.8, 0.8, 0, 0.0142, 0.0271), ink, g); eyes(g, 0.0047, 0.0202, 0.0124, 0.85); for (const s of [-1, 1]) { stage.add(tube([[O + s * 0.0052, -0.001, 0.0245], [O + s * 0.0074, 0, 0.034], [O + s * 0.0072, 0.0004, 0.0425]], (t) => 0.0004 + 0.0036 * Math.sin(Math.PI * Math.min(1, 0.3 + 0.68 * t)), { sides: 12, step: 0.0012 }), jackal, g); stage.add(tube([[O + s * 0.0058, -0.0036, 0.0265], [O + s * 0.0074, -0.0032, 0.0375]], (t) => 0.0014 * (1 - 0.7 * t), { sides: 8, step: 0.002 }), gold, g); } },
    (g) => { wig(g, lapis); stage.add(B(0.0102, 0.95, 1.05, 0.98, 0, 0.0172, 0.0058), hawk, g); stage.add(tube([[O, -0.0145, 0.0178], [O, -0.0195, 0.0168], [O, -0.0205, 0.0122]], (t) => 0.0037 * (1 - 0.82 * t), { sides: 14, step: 0.0008 }), ink, g); eyes(g, 0.0052, 0.0195, 0.0134); for (const s of [-1, 1]) stage.add(tube([[O + s * 0.0056, -0.0141, 0.0178], [O + s * 0.0062, -0.0142, 0.0142], [O + s * 0.0048, -0.0141, 0.0112]], (t) => 0.0011 * (1 - 0.5 * t), { sides: 7, step: 0.001 }), ink, g); },
  ];
  const list = JARS.map(([x, y], i) => { const g = stage.group(V(x, y, 0.0436)); g.scale.setScalar(1.08); make[i](g); return { g, i, x, y }; });
  return () => {
    if (stage.domes) for (const d of stage.domes) d.visible = false;
    for (const { g, i, x, y } of list) { const s = stage.table.bumpers[i], k = stage.shake.spring(s, 14, 0.13).x, b = stage.world.balls.reduce((a, q) => (q.held ? a : !a || Math.hypot(q.x - x, q.y - y) < Math.hypot(a.x - x, a.y - y) ? q : a), null), look = b && b.y < 1.2 ? clamp(Math.atan2(b.x - x, y - b.y), -1.1, 1.1) : 0.5 * Math.sin(stage.time * 0.5 + i * 2); g.rotation.set(0.12 * k, stage.ease(`tete${i}`, look, 5), 0.06 * k); g.position.y = 0.0436 + 0.004 * Math.max(0, k) ; g.scale.set(1.08 + 0.06 * k, 1.08 - 0.12 * k, 1.08 + 0.06 * k); }
  };
}

// ── La paroi du fond, et la barque du soleil sur la corniche
function wallArt(d, w, h) {
  const { g } = d; g.fillStyle = STUC; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) d.glow(d.rnd() * w, d.rnd() * h, 0.02 + 0.06 * d.rnd(), d.rnd() > 0.5 ? 'rgba(255,240,205,.25)' : 'rgba(128,84,40,.2)');
  g.fillStyle = '#7c3423'; g.fillRect(0, 0, w, 0.032); ladder(d, [0, 0.035], [w, 0.035], 0.0052, 70); d.path([[0, 0.04], [w, 0.04]]).stroke(NOIR, 0.0012);
  khekher(d, 0, w, 0.186, 0.022, 36); ladder(d, [0, 0.182], [w, 0.182], 0.005, 70); d.path([[0, 0.1765], [w, 0.1765]]).stroke(BLEU, 0.0042); for (let i = 0; i < 46; i++) d.star(0.006 + i * 0.0124, 0.1765, 0.0018, 5, Math.PI / 2, 0.36).fill(OR);
  const y = 0.041, H = 0.102, cast = [[0.055, 1, 'homme', { hold: 'offrande' }], [0.103, 1, 'dame', { dress: BLANC, skin: OCRE, hold: 'haut' }], [0.15, 1, 'chacal', { hold: 'ankh' }], [0.197, 1, 'roi', { hold: 'plume', crown: null }], [0.36, -1, 'faucon', { crown: 'double' }], [0.408, -1, 'dame', { dress: ROUGE, skin: OCRE, crown: 'trone', hold: 'haut' }], [0.456, -1, 'ibis', { hold: 'plume' }], [0.505, -1, 'homme', { hold: 'offrande' }]];
  for (const [x, dir, head, o] of cast) { figure(d, x, y, H, { dir, head, ...o }); for (let i = 0; i < 3; i++) glyph(d, ['roseau', 'eau', 'soleil', 'caille', 'bouche', 'ka', 'plume', 'pain'][(i * 3 + Math.round(x * 100)) % 8], x - dir * 0.021, 0.158 - i * 0.0105, 0.009, { flip: dir }); }
  // Le juge, debout dans son naos ; devant lui, les quatre fils sur leur lotus.
  const c = 0.279; d.path([[c - 0.027, y], [c - 0.027, 0.158], [c + 0.027, 0.158], [c + 0.027, y]], true).fill('#f3e6c0').stroke(NOIR, 0.0052).stroke(OR, 0.0034); for (let i = 0; i < 9; i++) d.curve([[c - 0.028 + i * 0.007, 0.16], [c - 0.029 + i * 0.007, 0.168], [c - 0.025 + i * 0.007, 0.168]]).stroke(NOIR, 0.0026).stroke([BLEU, ROUGE, VERT][i % 3], 0.0016);
  d.curve([[c - 0.013, y], [c - 0.0165, y + 0.05], [c - 0.017, y + 0.073], [c - 0.006, y + 0.081], [c + 0.006, y + 0.081], [c + 0.017, y + 0.073], [c + 0.0165, y + 0.05], [c + 0.013, y]], true).fill(BLANC).stroke(NOIR, 0.001); for (let i = 0; i < 5; i++) d.path([[c - 0.015, y + 0.01 + i * 0.011], [c + 0.015, y + 0.016 + i * 0.011]]).stroke('rgba(120,80,40,.4)', 0.0006); d.oval(c, y + 0.09, 0.0072, 0.0092).fill(VERT).stroke(NOIR, 0.0009); d.curve([[c - 0.0072, y + 0.094], [c - 0.0062, y + 0.105], [c, y + 0.1145], [c + 0.0062, y + 0.105], [c + 0.0072, y + 0.094]], true).fill('#fffaf0').stroke(NOIR, 0.0009); for (const s of [-1, 1]) { d.path([[c + s * 0.014, y + 0.062], [c - s * 0.004, y + 0.057]]).stroke(NOIR, 0.0058).stroke(VERT, 0.0046); d.disc(c + s * 0.0028, y + 0.0915, 0.0011).fill(NOIR); }
  for (const x of [0.236, 0.322]) { cartouche(d, x, 0.108, 0.0175, 0.066, ['soleil', 'corbeille', 'kha', 'kheper']); glyph(d, 'oudjat', x, 0.16, 0.017, { flip: x < c ? 1 : -1 }); d.path([[x - 0.008, y], [x + 0.008, y], [x + 0.004, y + 0.012], [x - 0.004, y + 0.012]], true).fill(OCRE).stroke(NOIR, 0.0008); for (const q of [-1, 0, 1]) d.curve([[x, y + 0.012], [x + q * 0.005, y + 0.02], [x + q * 0.008, y + 0.0265]]).stroke(NOIR, 0.003).stroke([ROUGE, CLAIR, ROUGE][q + 1], 0.002); }
  // Manques et suie.
  for (let i = 0; i < 16; i++) { const x = d.rnd() * w, q = 0.03 + 0.15 * d.rnd(), r = 0.002 + 0.006 * d.rnd(); d.path(Array.from({ length: 9 }, (_, j) => { const a = (j * TAU) / 9, s = r * (0.6 + 0.7 * d.rnd()); return [x + s * 1.5 * Math.cos(a), q + s * Math.sin(a)]; }), true).fill('#b48e58').stroke('rgba(80,50,24,.6)', 0.0004); }
  grain(d, w, h, 16000);
}
function chamberWall(stage) {
  const w = LANE.right - LEFT - 0.004, h = 0.215, map = painted(w, h, 2800, wallArt, 23), lamp = uniform(0.3), warm = tuv().sub(0.5).mul(vec3(1.5, 1.5, 0).xy).length().oneMinus().clamp(0, 1).mul(0.8).add(0.25);
  const m = stage.mat('#fff', { map, rough: 0.9, glow: texture(map, tuv()).rgb.mul(vec3(1, 0.74, 0.44)).mul(warm).mul(lamp) }), mesh = stage.add(new THREE.PlaneGeometry(w, h), m); mesh.position.copy(V(LEFT + 0.002 + w / 2, 1.4325, SLABZ + h / 2));
  return (game) => { lamp.value = game.tilted ? 0.03 : (game.curse ? 0.14 : 0.32) + 0.03 * Math.sin(stage.time * 11) * Math.sin(stage.time * 3.7) + 0.35 * (stage.show.ors ?? 0); };
}
function solarBoat(stage) {
  const gold = stage.mat([0.95, 0.66, 0.22], { metal: true, rough: 0.2 }), hull = stage.mat('#1d4a8c', { rough: 0.25 }), red = stage.mat('#a5351f', { rough: 0.3 }), white = stage.mat('#efe2c0', { rough: 0.4 }), z = SLABZ + 0.2285, y = 1.2415, g = stage.group(V(X(0), y, z)), L = 0.052;
  const keel = Array.from({ length: 41 }, (_, i) => { const u = i / 20 - 1; return [O + u * L, 0, 0.0052 + 0.022 * Math.max(0, Math.abs(u) - 0.55) ** 1.5 * 2.6]; });
  stage.add(tube(keel, (t) => 0.0014 + 0.0046 * Math.sin(Math.PI * t) ** 0.7, { sides: 14 }).scale(1, 0.8, 1.35), hull, g); stage.add(fuse(...[-1, 1].map((s) => tube(keel.map(([a, b, c], i) => { const t = i / 40; return [a, b + s * (0.0009 + 0.0056 * Math.sin(Math.PI * t) ** 0.7), c * 0.8 + 0.0022 * Math.sin(Math.PI * t)]; }), 0.0008, { sides: 6 })), ...[-1, 1].map((s) => tube([[O + s * L, 0, 0.0136], [O + s * (L + 0.001), 0, 0.0205], [O + s * (L - 0.005), 0, 0.0245]], (t) => 0.0014 + 0.0016 * t, { sides: 9, step: 0.0012 }))), gold, g);
  // Naos, disque, et deux rames.
  stage.add(fuse(...[-1, 1].flatMap((s) => [-1, 1].map((q) => tube([[O + s * 0.0125, q * 0.0042, 0.0075], [O + s * 0.0125, q * 0.0042, 0.0265]], 0.0012, { sides: 7 }))), box(O - 0.0155, -0.006, 0.0265, O + 0.0155, 0.006, 0.0285), hoop(O, -0.0002, 0.0175, 0.0082, 0.0012, 'y', { n: 34 })), gold, g);
  const sun = stage.lamp(new THREE.SphereGeometry(0.0074, 26, 18).scale(1, 1, 0.5).translate(0, 0.0175, 0), [1, 0.42, 0.12], g, 0.5).level;
  for (const [u, m] of [[-0.027, red], [0.027, white]]) { stage.add(turned([[0.0032, 0.0065], [0.0026, 0.0125], [0.0036, 0.0185], [0.0012, 0.0205], [0, 0.0208]], [O + u, 0, 0], 16, 0.0002), m, g); stage.add(ball3(O + u, -0.0002, 0.0232, 0.0024, { n: 14 }), red, g); stage.add(ball3(O + u, 0.0007, 0.0242, 0.0025, { n: 14 }), stage.show.perruque ??= stage.mat('#1b1511', { rough: 0.3 }), g); }
  const oar = stage.group(new THREE.Vector3(0.036, 0.012, 0.006), g); stage.add(fuse(tube([[O, 0, 0.012], [O + 0.004, 0, -0.012]], 0.0011, { sides: 7 }), box(O + 0.0022, -0.0009, -0.0195, O + 0.0072, 0.0009, -0.0105, 0.01)), gold, oar);
  return (game) => { const now = stage.time, hour = game.over ? (now / 26) % 1 : clamp(((game.nested ? game.step ?? 0 : game.seals?.size ?? 0) + 0.5) / 6, 0, 1); g.position.x = stage.ease('nef', -0.19 + 0.38 * hour, game.over ? 3 : 0.6); g.position.y = z + 0.0008 * Math.sin(now * 1.6); g.rotation.z = 0.02 * Math.sin(now * 1.6); oar.rotation.z = 0.22 * Math.sin(now * 1.6); sun.value = game.tilted ? 0.02 : 0.45 + 0.1 * Math.sin(now * 2) + 0.7 * (stage.show.ors ?? 0); };
}
/** La lampe à pétrole de l'archéologue. */
function lantern(stage) {
  const [x, y, z] = LANTERN, tin = stage.mat('#8f3a24', { rough: 0.35 }), { brass } = stage, g = stage.group(V(x, y, z + 0.0014)), glass = stage.lamp(turned([[0.0078, 0.0205], [0.0112, 0.0265], [0.0118, 0.0325], [0.0092, 0.0405], [0.0072, 0.0445]], null, 32, 0.0002), [1, 0.62, 0.24], g, 0.2).level;
  stage.add(turned([[0.0152, 0], [0.0158, 0.002], [0.0158, 0.0115], [0.0125, 0.0148], [0.0082, 0.0162], [0.0082, 0.0205], [0, 0.0205]], null, 40), tin, g); stage.add(turned([[0.0092, 0.0445], [0.0098, 0.0465], [0.0072, 0.0505], [0.0072, 0.0545], [0.0088, 0.0555], [0, 0.0592]], null, 32), tin, g);
  stage.add(fuse(...[-1, 1].map((s) => tube([[O + s * 0.0125, 0, 0.0125], [O + s * 0.0178, 0, 0.0235], [O + s * 0.0172, 0, 0.042], [O + s * 0.0088, 0, 0.0522]], 0.0015, { sides: 8, step: 0.003 })), tube([[O - 0.0165, 0, 0.0445], [O - 0.013, 0.001, 0.0655], [O, 0.0016, 0.0735], [O + 0.013, 0.001, 0.0655], [O + 0.0165, 0, 0.0445]], 0.0011, { sides: 7, step: 0.003 }), hoop(O, 0, 0.033, 0.0128, 0.0008, 'z', { n: 30 }), cyl(O + 0.0142, -0.004, 0.0175, 0.0024, 0.0024, 0.003, { axis: 'y', n: 14 })), brass, g);
  return (game) => { glass.value = game.tilted ? 0.02 : 0.75 * (0.9 + 0.1 * Math.sin(stage.time * 23) * Math.sin(stage.time * 7)) * (game.curse ? 0.35 + 0.25 * Math.sin(stage.time * 31) : 1); };
}
/** Sur le puits, la boîte de senet et ses pions ; à côté du cercueil, une dalle de texte. */
function furniture(stage) {
  const w = 0.056, h = 0.0205, box_ = 0.0085, [x, y] = [X(0.1815), 0.7475], top = painted(w, h, 900, (d, a, b) => { d.g.fillStyle = '#6b3d1e'; d.g.fillRect(0, 0, a, b); const cw = (a - 0.003) / 10, ch = (b - 0.003) / 3; for (let i = 0; i < 10; i++) for (let j = 0; j < 3; j++) { const u = 0.0015 + cw * (i + 0.5), v = 0.0015 + ch * (j + 0.5); d.path([[u - cw * 0.42, v - ch * 0.42], [u + cw * 0.42, v - ch * 0.42], [u + cw * 0.42, v + ch * 0.42], [u - cw * 0.42, v + ch * 0.42]], true).fill('#2f8f94').stroke('#e7d3a0', 0.0003); if (j === 0 && i > 4 && i < 10) glyph(d, ['ankh', 'eau', 'plume', 'ka', 'soleil'][i - 5], u, v, 0.0044); } grain(d, a, b, 1500); });
  const g = stage.group(V(x, y, 0.0512)); g.rotation.y = 0.12; stage.add(slab(w + 0.0024, box_, h + 0.0024).translate(0, box_ / 2, 0), stage.mat('#5a3218', { rough: 0.35 }), g); stage.add(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2).translate(0, box_ + 0.0003, 0), stage.mat('#fff', { map: top, rough: 0.4, glow: texture(top, tuv()).rgb.mul(0.3) }), g);
  const ivory = stage.mat('#f0e4c8', { rough: 0.3, glow: vec3(0.22, 0.19, 0.13) }), jet = stage.mat('#1d1713', { rough: 0.25 }), cw = (w - 0.003) / 10, ch = (h - 0.003) / 3;
  [[0, 1], [2, 2], [3, 0], [5, 1], [8, 2], [1, 0], [4, 2], [6, 0], [7, 1]].forEach(([i, j], q) => stage.add(q < 5 ? turned([[0.0019, 0], [0.002, 0.0008], [0.0008, 0.0048], [0.0012, 0.0055], [0, 0.0066]], [O - w / 2 + 0.0015 + cw * (i + 0.5), -h / 2 + 0.0015 + ch * (j + 0.5), box_ + 0.0004], 18, 0.0002) : turned([[0.0018, 0], [0.0014, 0.0011], [0.0019, 0.0024], [0, 0.0029]], [O - w / 2 + 0.0015 + cw * (i + 0.5), -h / 2 + 0.0015 + ch * (j + 0.5), box_ + 0.0004], 18, 0.0002), q < 5 ? ivory : jet, g));
  const sw = 0.0265, sh = 0.092, stele = painted(sw, sh, 420, (d, a, b) => { d.g.fillStyle = '#cda668'; d.g.fillRect(0, 0, a, b); for (const u of [0, 1, 2, 3]) d.path([[0.0012 + u * ((a - 0.0024) / 3), 0.001], [0.0012 + u * ((a - 0.0024) / 3), b - 0.001]]).stroke('#8e3322', 0.0004); const N = ['roseau', 'caille', 'eau', 'soleil', 'djed', 'bouche', 'ankh', 'vipere', 'plume', 'jambe', 'kheper', 'pain', 'ouas']; for (let c = 0; c < 3; c++) for (let r = 0; r < 11; r++) glyph(d, N[(c * 5 + r * 3) % N.length], a / 6 + (c * a) / 3, b - 0.0052 - r * 0.0082, 0.0068, { tone: '#4d2b14' }); grain(d, a, b, 2500); });
  const s = stage.group(V(X(-0.1845), 0.7685, 0.0356)); s.rotation.y = 0.12; stage.add(new THREE.PlaneGeometry(sw, sh).rotateX(-Math.PI / 2), stage.mat('#fff', { map: stele, rough: 0.9, glow: texture(stele, tuv()).rgb.mul(0.42) }), s);
  return () => {};
}
/** Un filet de sable, qui tombe du plafond quand le sol a cédé. */
function trickle(stage) {
  const seed = new THREE.SphereGeometry(0.0009, 6, 4), tone = stage.mat('#ddb873', { rough: 0.9, glow: vec3(0.17, 0.11, 0.05) }), rnd = rand(4), list = Array.from({ length: 30 }, () => ({ m: stage.add(seed, tone), l: rnd(), a: rnd() * 2 - 1, b: rnd() * 2 - 1 }));
  return (game) => { const s = stage.table.slabs.find((q) => q.fall > 0.02 && q.back), age = s ? stage.world.time - (s.back - 9) : 9; for (const q of list) { const t = ((age * 1.5 + q.l) % 1), on = !!s && age < 1.6; q.m.visible = on; if (on) q.m.position.copy(V(s.x + q.a * 0.016, s.y + q.b * 0.016, 0.03 * (1 - t) ** 0.7 - 0.05 * t * t)); } void game; };
}

// ── Cibles : le sceau d'argile, les miroirs du flanc droit
export function face(stage, g, s) {
  const w = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]);
  if (s.name === 'sceau') {
    const map = painted(w, 0.028, 420, (d, a, b) => { d.g.fillStyle = '#7d4a2c'; d.g.fillRect(0, 0, a, b); grain(d, a, b, 1800); cartouche(d, a / 2, b / 2, 0.0132, 0.0225, ['chacal', 'eau', 'ankh'], { fill: '#8f5836', edge: '#5b3018', tone: '#4b2612' }); d.path([[a / 2 + 0.002, b], [a / 2 + 0.0045, b * 0.6], [a / 2 + 0.001, b * 0.4], [a / 2 + 0.005, 0]]).stroke('rgba(30,14,6,.8)', 0.0004); });
    stage.add(new THREE.BoxGeometry(w, 0.028, 0.0034), stage.mat('#fff', { map, rough: 0.8, glow: texture(map, tuv()).rgb.mul(0.05) }), g);
    stage.add(fuse(tube([[O - w / 2, -0.0024, 0.0045], [O, -0.0028, 0.0062], [O + w / 2, -0.0024, 0.0045]], 0.0013, { sides: 7, step: 0.002 }), tube([[O - w / 2, -0.0024, -0.0045], [O, -0.0028, -0.0062], [O + w / 2, -0.0024, -0.0045]], 0.0013, { sides: 7, step: 0.002 })), stage.mat('#c2a46a', { rough: 0.8 }), g);
    return true;
  }
  if (s.name.startsWith('miroir-')) {
    const copper = (stage.show.cuivre ??= stage.mat([0.92, 0.5, 0.26], { metal: true, rough: 0.08 })), gold = (stage.show.dorure ??= stage.mat([0.95, 0.66, 0.22], { metal: true, rough: 0.2 }));
    stage.add(slab(w, 0.028, 0.0026), stage.mat('#1c3f78', { rough: 0.3 }), g);
    stage.add(new THREE.CylinderGeometry(0.0096, 0.0096, 0.0014, 48).rotateX(Math.PI / 2).scale(1.12, 0.94, 1).translate(0, 0.0032, 0.0021), copper, g);
    const q = stage.add(fuse(hoop(O, 0, 0, 0.0096, 0.001, 'y', { n: 44 })), gold, g); q.scale.set(1.12, 0.94, 1); q.position.set(0, 0.0032, 0.0026);
    stage.add(fuse(tube([[O, -0.0026, -0.0062], [O, -0.0026, -0.0125]], 0.0016, { sides: 9 }), ...[-1, 1].map((e) => tube([[O, -0.0026, -0.0068], [O + e * 0.004, -0.0026, -0.0072], [O + e * 0.0052, -0.0026, -0.0098]], (t) => 0.0014 - 0.0004 * t, { sides: 7, step: 0.001 }))), gold, g);
    return true;
  }
  return false;
}
const BEACONS = [['orbite-g', 0.034, 0.7], ['sceau', X(-0.183), 0.685], ['sarcophage', TOMB.x - 0.004, 0.695], ['escalier', X(0), 0.634], ['sable', X(0), 0.634], ['barque', X(0.08), 0.628], ['puits', PIT.x, 0.7], ['orbite-d', 0.5265, 0.7], ['miroir', 0.512, 0.523], ['dalle', ...SLABS[0]], ['sistre', 0.034, 0.77]];
export function live(stage) {
  const run = [chamberWall, coffin, dune, floorSlabs, scarab, balance, sunlight, jars, solarBoat, lantern, furniture, trickle].map((f) => f(stage));
  const print = printed(stage, DISQUE, 6, soleil, ['#6a2a10', '#ffd890']), open = hatchway(stage, DISQUE, { need: 6, hub: 0.0125, mats: print.mats }), light = markers(stage, BEACONS);
  const choose = signs(stage, [[X(-0.093), 0.612], [X(0), 0.607], [X(0.0735), 0.607]]);
  void LAUNCH; void standing;
  return (game, dt) => {
    open(game, dt); light(game, dt); choose(game, dt);
    print.heat.value = 0.4 + 0.25 * game.panels + 0.12 * Math.sin(stage.time * 2.4);
    for (const f of run) f(game, dt);
  };
}
