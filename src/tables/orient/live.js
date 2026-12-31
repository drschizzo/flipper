// Pièces mobiles : la locomotive, son tender et ses quatre voitures à verrière, la vapeur, la plaque tournante, l'aiguille de la
// chaudière, le feu, les sémaphores, l'horloge du quai, la neige qui tombe sur les Alpes.
import * as THREE from 'three/webgpu';
import { Fn, cameraPosition, clamp, dot, float, mix, mx_noise_float, normalWorld, normalize, positionLocal, positionWorld, pow, smoothstep, texture, uniform, uv, vec3, vec4 } from 'three/tsl';
import { AXIS, LANE, LEFT } from '../../kit/cabinet.js';
import { glassMaterial } from '../../view/materials.js';
import { V, ball3, box, cyl, fuse, hoop, plate, slab, standing, tube, turned } from '../../view/geo.js';
import { signs } from '../../view/bonus.js';
import { hatchway, markers, printed } from '../../view/window.js';
import { FONT, rosette } from './art.js';
import { GAUGE } from './look.js';
import { CARS, CHAUDIERE, FOYER, HORLOGE, LINE, NEIGE, PLAQUE, QUAI, RAMPS, ROSE, TELEGRAPHE, VALISES } from './plan.js';

const O = AXIS, TAU = Math.PI * 2;
const image = (w, h, paint) => { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); return Object.assign(new THREE.CanvasTexture(c), { colorSpace: THREE.SRGBColorSpace, anisotropy: 16 }); };
const write = (c, s, x, y, size, color, weight = 'bold') => { c.fillStyle = color; c.font = `${weight} ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); };

/** Cadran d'émail : chiffres romains, chemin de fer des minutes. */
const dial = (c, W) => {
  const r = W / 2; c.translate(r, r); c.fillStyle = '#f8f0dc'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.strokeStyle = '#13244a'; c.lineWidth = r * 0.03; c.beginPath(); c.arc(0, 0, r * 0.9, 0, 7); c.stroke();
  for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU; c.lineWidth = r * (i % 5 ? 0.012 : 0.04); c.beginPath(); c.moveTo(r * 0.9 * Math.cos(a), r * 0.9 * Math.sin(a)); c.lineTo(r * 0.82 * Math.cos(a), r * 0.82 * Math.sin(a)); c.stroke(); }
  ['XII', 'III', 'VI', 'IX'].forEach((s, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 2; write(c, s, r * 0.6 * Math.cos(a), r * 0.6 * Math.sin(a), r * 0.34, '#13244a'); });
};
/** Les deux cibles des flancs : le télégraphe et l'horloge, plaques d'émail. */
export function face(stage, g, s) {
  if (s.name !== 'telegraphe' && s.name !== 'horloge') return false;
  const w = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), put = (geo, m, z = 0.0018) => (stage.add(geo, m, g).position.z = z), clock = s.name === 'horloge';
  stage.add(slab(w, 0.026, 0.003), stage.mat('#13244a', { rough: 0.22 }), g);
  const map = image(1024, Math.round((1024 * 0.0215) / (w - 0.005)), (c, W, H) => {
    c.fillStyle = '#f3e8cc'; c.fillRect(0, 0, W, H); c.strokeStyle = clock ? '#8a1a18' : '#13244a'; c.lineWidth = 12; c.strokeRect(22, 22, W - 44, H - 44); c.lineWidth = 4; c.strokeRect(42, 42, W - 84, H - 84);
    if (clock) { c.save(); c.translate(W / 2 - H * 0.39, H * 0.11); dial(c, H * 0.78); c.restore(); write(c, 'À L’', W * 0.17, H * 0.52, H * 0.24, '#8a1a18'); write(c, 'HEURE', W * 0.83, H * 0.52, H * 0.2, '#8a1a18'); }
    else { write(c, 'TÉLÉGRAPHE', W / 2, H * 0.4, H * 0.3, '#13244a'); c.fillStyle = '#8a1a18'; let x = W * 0.2; for (const q of '-- --- .-. ... .') { if (q === '-') { c.fillRect(x, H * 0.68, 44, 13); x += 60; } else if (q === '.') { c.beginPath(); c.arc(x + 7, H * 0.68 + 6.5, 7.5, 0, 7); c.fill(); x += 30; } else x += 28; } }
  });
  put(new THREE.PlaneGeometry(w - 0.005, 0.0215), stage.mat('#fff', { rough: 0.18, map }));
  put(tube([[O - w / 2 + 0.0016, 0, -0.0114], [O + w / 2 - 0.0016, 0, -0.0114], [O + w / 2 - 0.0016, 0, 0.0114], [O - w / 2 + 0.0016, 0, 0.0114], [O - w / 2 + 0.0016, 0, -0.0114]], 0.0011, { step: 0.002, sides: 7 }), stage.brass);
  return true;
}
const TRUNKS = [['#7a3a1c', '#4a2010', 'PARIS', '#13244a'], ['#1f3d34', '#6a3a1c', 'VIENNE', '#8a1a18'], ['#6d1f1a', '#3a1a10', 'STAMBOUL', '#1f5a52']];
/** Les valises : cuir, courroies, coins de laiton, étiquette d'hôtel. */
export function dropFace(stage, g, s, w) {
  const [skin, strap, town, ink] = TRUNKS[s.index % 3], put = (geo, m, z = 0) => (stage.add(geo, m, g).position.z = z);
  const map = image(1024, 740, (c, W, H) => {
    c.fillStyle = skin; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 5200; i++) { c.fillStyle = i % 2 ? 'rgba(255,220,180,.05)' : 'rgba(0,0,0,.09)'; c.beginPath(); c.ellipse(W * Math.abs(Math.sin(i * 12.9898) * 43.7 % 1), H * Math.abs(Math.sin(i * 78.233) * 43.7 % 1), 5, 3, i, 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(240,210,160,.65)'; c.lineWidth = 5; c.setLineDash([18, 11]); c.strokeRect(34, 34, W - 68, H - 68); c.setLineDash([]);
    c.save(); c.translate(W / 2, H * 0.53); c.rotate([-0.05, 0.04, -0.03][s.index % 3]); c.fillStyle = '#f3e6c4'; c.beginPath(); c.roundRect(-235, -150, 470, 300, 24); c.fill(); c.strokeStyle = ink; c.lineWidth = 13; c.beginPath(); c.roundRect(-216, -131, 432, 262, 14); c.stroke();
    c.fillStyle = ink; c.fillRect(-216, 34, 432, 72); write(c, 'BAGAGES', 0, 72, 48, '#f3e6c4'); write(c, town, 0, -48, town.length > 6 ? 78 : 106, ink); c.restore();
  });
  stage.add(slab(w, 0.0265, 0.003).translate(0, 0.0133, 0), stage.mat(skin, { rough: 0.5 }), g);
  put(new THREE.PlaneGeometry(w - 0.002, 0.0245).translate(0, 0.0133, 0), stage.mat('#fff', { rough: 0.45, map }), 0.00165);
  put(fuse(...[-1, 1].map((e) => box(O + e * w * 0.37 - 0.0017, -0.0004, 0.0003, O + e * w * 0.37 + 0.0017, 0.0022, 0.0265)), tube([[O - 0.0058, 0, 0.0262], [O - 0.005, 0, 0.0288], [O + 0.005, 0, 0.0288], [O + 0.0058, 0, 0.0262]], 0.0012, { step: 0.001, sides: 7 })), stage.mat(strap, { rough: 0.5 }), 0.0016);
  const a = w / 2 - 0.002;
  put(fuse(...[-1, 1].flatMap((e) => [box(O + e * w * 0.37 - 0.0024, -0.0003, 0.0196, O + e * w * 0.37 + 0.0024, 0.0008, 0.0232), ...[0.0018, 0.0246].map((z) => ball3(O + e * a, 0, z, 0.0023, { sy: 0.5, n: 12 }))])), stage.brass, 0.003);
  return true;
}

/** Vapeur : des boules qui s'effilochent. */
function puffs(stage, n) {
  const geo = new THREE.SphereGeometry(1, 26, 18);
  return Array.from({ length: n }, (_, i) => {
    const level = uniform(0), seed = uniform(i * 3.7), m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
    m.outputNode = Fn(() => {
      const nv = clamp(dot(normalize(normalWorld), normalize(cameraPosition.sub(positionWorld))), 0, 1).toVar(), q = positionLocal.mul(1.7).add(vec3(seed, stage.uTime.mul(0.35), seed)).toVar();
      const w = mx_noise_float(q.add(mx_noise_float(q.mul(1.9)).mul(0.8))).mul(0.5).add(0.5), up = normalWorld.y.mul(0.5).add(0.5);
      return vec4(mix(vec3(0.3, 0.32, 0.42), vec3(0.95, 0.86, 0.76), up), smoothstep(0.42, 1.25, nv.mul(0.95).add(w.mul(0.62))).mul(pow(nv, float(1.4))).mul(level).min(0.7));
    })();
    const mesh = stage.add(geo, m); mesh.visible = false; mesh.renderOrder = 6;
    return { mesh, level, age: 9, life: 1, v: new THREE.Vector3(), size: 1 };
  });
}

/** Roue à rayons, dans le plan de la voie, centrée sur l'origine. */
const wheel = (r, y, spokes) => [hoop(O, y, 0, r - 0.0008, 0.0009, 'y', { n: 28, sides: 7 }), cyl(O, y, 0, r * 0.26, r * 0.26, 0.0022, { axis: 'y', n: 14 }), ...Array.from({ length: spokes }, (_, i) => { const a = (i / spokes) * TAU; return tube([[O, y, 0], [O + (r - 0.001) * Math.cos(a), y, (r - 0.001) * Math.sin(a)]], 0.0006, { sides: 5 }); })];
function locomotive(stage, M) {
  const g = stage.group(new THREE.Vector3()), Z = 0.0238, R = 0.0092;
  // Châssis, chaudière et ses cercles, boîte à fumée, abri.
  stage.add(fuse(box(O - 0.0315, -0.0088, 0.0098, O + 0.0295, 0.0088, 0.0125), box(O + 0.028, -0.0128, 0.0082, O + 0.0308, 0.0128, 0.0135)), M.red, g);
  stage.add(cyl(O + 0.0045, 0, Z, R, R, 0.036, { axis: 'x', n: 40 }), M.navy, g);
  stage.add(fuse(cyl(O + 0.0252, 0, Z, R + 0.0004, R + 0.0004, 0.0076, { axis: 'x', n: 40 }), turned([[0.0036, 0.031], [0.0032, 0.0345], [0.0028, 0.042], [0.0042, 0.0452], [0.005, 0.0476], [0.0046, 0.0482]], [O + 0.0244, 0, 0], 26), box(O - 0.0312, -0.0138, 0.0368, O - 0.0112, 0.0138, 0.0386, 0.006)), M.black, g);
  stage.add(fuse(box(O - 0.0295, -0.0132, 0.012, O - 0.0135, -0.0118, 0.0245), box(O - 0.0295, 0.0118, 0.012, O - 0.0135, 0.0132, 0.0245), box(O - 0.0148, -0.0128, 0.012, O - 0.0133, 0.0128, 0.0305), ...[-0.0288, -0.0142].flatMap((u) => [-0.0125, 0.0125].map((y) => box(O + u - 0.0009, y - 0.0009, 0.024, O + u + 0.0009, y + 0.0009, 0.037))), box(O - 0.0125, -0.0136, 0.0128, O + 0.022, -0.0088, 0.0145), box(O - 0.0125, 0.0088, 0.0128, O + 0.022, 0.0136, 0.0145)), M.navy, g);
  const ringAt = (u, r = R + 0.0002) => hoop(O + u, 0, Z, r, 0.0007, 'x', { n: 40, sides: 7 });
  stage.add(fuse(...[-0.0115, -0.003, 0.0075, 0.021].map((u) => ringAt(u)), ringAt(0.0292, R - 0.0006), turned([[0.0048, 0.032], [0.0046, 0.0355], [0.0034, 0.0388], [0.0012, 0.0402], [0, 0.0404]], [O + 0.0025, 0, 0], 26), turned([[0.0024, 0.032], [0.002, 0.0365], [0.0028, 0.0378], [0.001, 0.0402]], [O - 0.0075, 0, 0], 18), hoop(O + 0.0244, 0, 0.0476, 0.0046, 0.0008, 'z', { n: 28 }), cyl(O + 0.0296, 0, Z, 0.0016, 0.0016, 0.0026, { axis: 'x', n: 14 }), tube([[O + 0.0302, 0, Z], [O + 0.0304, 0.0038, Z + 0.0022]], 0.0006, { sides: 6 }),
    ...[-1, 1].flatMap((s) => [tube([[O - 0.0125, s * 0.0096, Z + 0.0036], [O + 0.027, s * 0.0099, Z + 0.0032]], 0.0007, { sides: 6 }), tube([[O - 0.0125, s * 0.0137, 0.0146], [O + 0.022, s * 0.0137, 0.0146]], 0.0007, { sides: 6 }), cyl(O + 0.0318, s * 0.0082, 0.0112, 0.0024, 0.0024, 0.0018, { axis: 'x', n: 18 }), cyl(O + 0.0225, s * 0.0118, 0.0092, 0.0033, 0.0033, 0.0092, { axis: 'x', n: 20 })])), M.gold, g);
  // Fanaux.
  const lamp = stage.lamp(fuse(...[-0.0078, 0.0078].map((y) => cyl(O + 0.0325, y, 0.0172, 0.0021, 0.0021, 0.001, { axis: 'x', n: 18 }))), [1, 0.84, 0.5], g, 2); stage.add(fuse(...[-0.0078, 0.0078].map((y) => cyl(O + 0.0304, y, 0.0172, 0.0026, 0.0026, 0.0038, { axis: 'x', n: 18 }))), M.gold, g);
  const fire = stage.lamp(box(O - 0.0132, -0.004, 0.0165, O - 0.0126, 0.004, 0.0225).translate(-0.0022, 0, 0), [1, 0.42, 0.1], g, 1);
  const wheels = [[0.0195, 0.0048], [0.0075, 0.0084], [-0.0115, 0.0084], [-0.0255, 0.0048]].map(([u, r]) => { const w = stage.group(new THREE.Vector3(u, r + 0.0008, 0), g); stage.add(fuse(...wheel(r, -0.0098, r > 0.006 ? 10 : 7), ...wheel(r, 0.0098, r > 0.006 ? 10 : 7)), M.red, w); return { w, r }; });
  const rods = [-1, 1].map((s) => stage.add(fuse(box(O - 0.0128, s * 0.0116 - 0.0006, -0.0011, O + 0.0088, s * 0.0116 + 0.0006, 0.0011), ...[-0.0115, 0.0075].map((u) => cyl(O + u, s * 0.0118, 0, 0.0018, 0.0018, 0.0018, { axis: 'y', n: 14 }))), stage.steel, g));
  // Attelage, tabliers de la cabine.
  return { g, lamp, fire, wheels, rods };
}
function tender(stage, M) {
  const g = stage.group(new THREE.Vector3()), h = 0.0155;
  stage.add(fuse(box(O - h, -0.0128, 0.0098, O + h, 0.0128, 0.012), box(O - h, -0.013, 0.012, O + h, -0.0116, 0.0252), box(O - h, 0.0116, 0.012, O + h, 0.013, 0.0252), box(O - h, -0.012, 0.012, O - h + 0.0014, 0.012, 0.0252), box(O + h - 0.0014, -0.012, 0.012, O + h, 0.012, 0.021)), M.navy, g);
  stage.add(fuse(tube([[O - h, -0.0131, 0.0254], [O + h, -0.0131, 0.0254]], 0.0009, { sides: 7 }), tube([[O - h, 0.0131, 0.0254], [O + h, 0.0131, 0.0254]], 0.0009, { sides: 7 }), tube([[O - h, -0.0132, 0.0254], [O - h, 0.0132, 0.0254]], 0.0009, { sides: 7 }), tube([[O - h + 0.002, -0.0134, 0.0145], [O + h - 0.002, -0.0134, 0.0145], [O + h - 0.002, -0.0134, 0.0222], [O - h + 0.002, -0.0134, 0.0222], [O - h + 0.002, -0.0134, 0.0145]], 0.0006, { sides: 5 }), tube([[O - h + 0.002, 0.0134, 0.0145], [O + h - 0.002, 0.0134, 0.0145], [O + h - 0.002, 0.0134, 0.0222], [O - h + 0.002, 0.0134, 0.0222], [O - h + 0.002, 0.0134, 0.0145]], 0.0006, { sides: 5 })), M.gold, g);
  const coal = []; for (let i = 0; i < 70; i++) { const a = i * 2.39996, q = Math.sqrt(i / 70), x = q * Math.cos(a), y = q * Math.sin(a), s = new THREE.IcosahedronGeometry(0.0017 + 0.0008 * ((i * 7) % 5) / 5, 0).rotateX(i).rotateZ(i * 1.7), v = V(O + x * 0.0128, y * 0.0108, 0.0235 + 0.0052 * (1 - q * q)); coal.push(s.translate(v.x, v.y, v.z)); }
  stage.add(fuse(...coal), stage.mat('#17181d', { rough: 0.35 }), g);
  const wheels = [-0.009, 0.009].map((u) => { const w = stage.group(new THREE.Vector3(u, 0.0056, 0), g); stage.add(fuse(...wheel(0.0048, -0.0098, 7), ...wheel(0.0048, 0.0098, 7)), M.red, w); return { w, r: 0.0048 }; });
  return { g, wheels };
}
const NAMES = ['PULLMAN', 'SALON', 'RESTAURANT', 'FOURGON'];
/** Une voiture : caisse bleu nuit à filets de laiton, montants, verrière ; la bille voyage au milieu, sur du velours. */
function coach(stage, M, i) {
  const g = stage.group(new THREE.Vector3()), L = CARS[2 + i] / 2, W = 0.0149, last = i === 3;
  const map = image(1536, 264, (c, w, h) => {
    c.fillStyle = '#13244a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e6b95c'; c.lineWidth = 9; c.strokeRect(22, 20, w - 44, h - 40); c.lineWidth = 3; c.strokeRect(40, 38, w - 80, h - 76);
    const s = ['VOITURE-LITS', 'SALON', 'RESTAURANT', 'BAGAGES'][i]; write(c, s, w / 2, h * 0.53, 118, '#f2d693');
    for (const e of [-1, 1]) { c.save(); c.translate(w / 2 + e * 610, h / 2); c.strokeStyle = '#f2d693'; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, 54, 0, 7); c.stroke(); write(c, String(i + 1), 0, 6, 78, '#f2d693'); c.restore(); }
  });
  stage.add(fuse(box(O - L, -W + 0.0008, 0.0062, O + L, W - 0.0008, 0.0078), ...[-1, 1].map((s) => box(O - L, Math.min(s * W, s * (W - 0.0012)), 0.0078, O + L, Math.max(s * W, s * (W - 0.0012)), 0.0186, 0.01)), ...[-1, 1].map((s) => box(Math.min(O + s * L, O + s * (L - 0.0013)), -W, 0.0078, Math.max(O + s * L, O + s * (L - 0.0013)), W, 0.0205))), M.navy, g);
  for (const s of [-1, 1]) { const p = stage.add(new THREE.PlaneGeometry(2 * L - 0.001, 0.0102), stage.mat('#fff', { rough: 0.2, map, glow: texture(map, uv()).rgb.mul(0.28) }), g); p.position.set(0, 0.0132, -s * (W + 0.0003)); if (s > 0) p.rotation.y = Math.PI; }
  stage.add(box(O - L + 0.0014, -W + 0.0014, 0.0078, O + L - 0.0014, W - 0.0014, 0.0084), stage.mat('#8a1420', { rough: 0.6 }), g);
  // Montants et arceaux de laiton.
  const metal = [], posts = 6; for (let j = 0; j < posts; j++) { const u = O - L + 0.0011 + ((2 * L - 0.0022) * j) / (posts - 1); metal.push(tube([[u, -W + 0.0008, 0.018], [u, -W + 0.0008, 0.0292], [u, -W * 0.72, 0.0352], [u, 0, 0.0377], [u, W * 0.72, 0.0352], [u, W - 0.0008, 0.0292], [u, W - 0.0008, 0.018]], 0.0009, { sides: 7 })); }
  for (const s of [-1, 1]) for (const [y, z, r] of [[W - 0.0004, 0.0188, 0.001], [W - 0.0008, 0.0294, 0.0011]]) metal.push(tube([[O - L, s * y, z], [O + L, s * y, z]], r, { sides: 7 }));
  metal.push(tube([[O - L, 0, 0.0379], [O + L, 0, 0.0379]], 0.001, { sides: 7 }));
  for (const e of [-1, 1]) metal.push(cyl(O + e * (L + 0.0014), 0, 0.0082, 0.0012, 0.0012, 0.0034, { axis: 'x', n: 10 }), ...[-0.0085, 0.0085].map((y) => cyl(O + e * (L + 0.0008), y, 0.0092, 0.0019, 0.0019, 0.0018, { axis: 'x', n: 14 })));
  stage.add(fuse(...metal), M.gold, g);
  // Lampes à abat-jour, contre les cloisons.
  const light = stage.lamp(fuse(...[-1, 1].flatMap((e) => [-1, 1].map((s) => turned([[0.0021, 0.0218], [0.0011, 0.0246]], [O + e * (L - 0.0042), s * (W - 0.0042), 0], 12)))), [1, 0.62, 0.28], g, 1.2).level;
  // Verrière.
  const P = [[-W + 0.0008, 0.0294], [-W * 0.72, 0.0352], [0, 0.0377], [W * 0.72, 0.0352], [W - 0.0008, 0.0294]], pos = [], idx = []; for (const [y, z] of P) for (const e of [-1, 1]) pos.push(e * (L - 0.0008), z, -y); for (let j = 0; j < 4; j++) { const a = 2 * j; idx.push(a, a + 1, a + 3, a, a + 3, a + 2); }
  const roof = new THREE.BufferGeometry(); roof.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); roof.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(20), 2)); roof.setIndex(idx); roof.computeVertexNormals();
  const pane = stage.add(roof, glassMaterial([0.75, 0.9, 1.1], { alpha: 0.07 }), g); pane.renderOrder = 5;
  // Lanterne : verte, on monte ; rouge en queue.
  const free = stage.lamp(fuse(...[-1, 1].map((s) => ball3(O, s * (W + 0.0004), 0.0214, 0.0017, { n: 12 }))), [0.25, 1, 0.45], g, 1).level;
  if (last) stage.lamp(fuse(...[-0.0095, 0.0095].map((y) => ball3(O - L - 0.0008, y, 0.0225, 0.0018, { n: 12 }))), [1, 0.12, 0.06], g, 1.6);
  const wheels = [-L + 0.0095, L - 0.0095].map((u) => { const w = stage.group(new THREE.Vector3(u, 0.0056, 0), g); stage.add(fuse(...wheel(0.0046, -0.0094, 7), ...wheel(0.0046, 0.0094, 7)), M.black, w); return { w, r: 0.0046 }; });
  return { g, light, free, wheels };
}

/** La nuit d'hiver à l'ouest, le couchant sur la Corne d'Or à l'est. */
function sky(c, W, H) {
  const a = c.createLinearGradient(0, 0, W, 0); for (const [t, k] of [[0, '#0e1c44'], [0.35, '#2c4680'], [0.58, '#8a6a98'], [0.76, '#e88a5e'], [1, '#f8c276']]) a.addColorStop(t, k); c.fillStyle = a; c.fillRect(0, 0, W, H);
  const d = c.createLinearGradient(0, 0, 0, H); d.addColorStop(0, 'rgba(8,14,40,.62)'); d.addColorStop(0.7, 'rgba(8,14,40,0)'); c.fillStyle = d; c.fillRect(0, 0, W, H);
  const sx = W * 0.7, sy = H * 0.52, s = c.createRadialGradient(sx, sy, 0, sx, sy, W * 0.3); s.addColorStop(0, 'rgba(255,240,190,1)'); s.addColorStop(0.16, 'rgba(255,214,130,.8)'); s.addColorStop(1, 'rgba(255,150,80,0)'); c.fillStyle = s; c.fillRect(0, 0, W, H); c.fillStyle = '#fff0c0'; c.beginPath(); c.arc(sx, sy, W * 0.036, 0, 7); c.fill();
  for (let i = 0; i < 170; i++) { const x = W * 0.56 * ((i * 0.61803) % 1), y = H * 0.6 * ((i * 0.7548777 + 2 + 0.31 * Math.sin(i)) % 1); c.fillStyle = `rgba(255,248,225,${0.85 * (1 - x / (W * 0.6))})`; c.beginPath(); c.arc(x, y, 0.8 + (i % 4) * 0.5, 0, 7); c.fill(); }
  c.fillStyle = '#f6efd6'; c.beginPath(); c.arc(W * 0.16, H * 0.2, W * 0.016, 0, 7); c.fill(); c.fillStyle = '#12224c'; c.beginPath(); c.arc(W * 0.167, H * 0.185, W * 0.0145, 0, 7); c.fill();
  for (const [x, y, w, k] of [[0.52, 0.3, 0.2, 'rgba(240,160,130,.55)'], [0.84, 0.24, 0.26, 'rgba(255,190,130,.6)'], [0.66, 0.4, 0.22, 'rgba(255,205,140,.55)'], [0.93, 0.42, 0.16, 'rgba(255,214,150,.6)'], [0.4, 0.44, 0.18, 'rgba(150,120,170,.5)']]) for (let i = 0; i < 3; i++) { c.fillStyle = k; c.beginPath(); c.ellipse(W * (x + 0.02 * (i - 1)), H * (y + 0.018 * (i - 1)), W * w * (0.5 - 0.12 * Math.abs(i - 1)), H * 0.011, 0, 0, 7); c.fill(); }
  // Une dernière chaîne, bleue, puis les collines d'Asie.
  for (const [k, y0, amp, f, x0, x1] of [['#2a3d70', 0.62, 0.2, 7, 0, 0.62], ['#a85c5c', 0.72, 0.05, 11, 0.5, 1]]) { c.fillStyle = k; c.beginPath(); c.moveTo(W * x0, H); for (let i = 0; i <= 80; i++) { const u = i / 80, e = Math.sin(Math.PI * Math.min(1, u * 1.02)) ** 0.5; c.lineTo(W * (x0 + (x1 - x0) * u), H * (y0 - amp * e * (0.55 + 0.45 * Math.abs(Math.sin(u * f * 3 + Math.sin(u * 23)))))); } c.lineTo(W * x1, H); c.fill(); }
}

const LIGHTS = [['viaduc', 0.122, 0.68], ['plaque', PLAQUE.x, 0.765], ['gare', RAMPS.gare[0][0], 0.765], ['foyer', FOYER.x + 0.004, 0.775], ['wagon', 0.28, LINE - 0.03]];
const SMALL = [['valises', 0.414, 0.78, 0, 0.02], ['neige', NEIGE.x, 0.888, 0, 0.02], ['telegraphe', TELEGRAPHE.x + 0.014, 0.505, 0, 0.012], ['horloge', HORLOGE.x - 0.014, 0.505, 0, 0.012], ['tourniquet', FOYER.x, 0.77]];

export function live(stage) {
  const t = stage.table, { brass, steel } = stage, w = LANE.right - LEFT - 0.004;
  const back = stage.panel(w, 0.246, sky, { px: 1600, level: 0.55 }); back.mesh.position.copy(V(LEFT + 0.002 + w / 2, 1.4335, 0.161));
  const M = { navy: stage.mat('#1a3264', { rough: 0.16, glow: vec3(0.006, 0.011, 0.026) }), red: stage.mat('#93201a', { rough: 0.3, glow: vec3(0.03, 0.004, 0.003) }), black: stage.mat('#1a1c22', { rough: 0.28 }), gold: stage.mat([0.95, 0.66, 0.26], { metal: true, rough: 0.16 }) };

  // Le convoi.
  const loco = locomotive(stage, M), coal = tender(stage, M), cars = [0, 1, 2, 3].map((i) => coach(stage, M, i)), convoy = [loco, coal, ...cars];
  const steam = puffs(stage, 30); let puff = 0, next = 0;
  const blow = (x, y, z, vx, vy, vz, size, life, power) => { const p = steam[next++ % steam.length]; p.mesh.position.set(x, y, z); p.v.set(vx, vy, vz); Object.assign(p, { age: 0, life, size, power }); };

  // La plaque tournante : fonte, garde-corps, deux tronçons de rail, une flèche de laiton.
  const table = stage.group(V(PLAQUE.x, PLAQUE.y, 0)), ring = [];
  stage.add(turned([[0.0312, 0.0002], [0.0312, 0.0008], [0.0205, 0.0008], [0.0205, 0.0002]], [O, 0, 0], 72), stage.mat('#3b4250', { rough: 0.45 }), table);
  for (let i = 0; i < 36; i++) { const a = (i / 36) * TAU; ring.push(ball3(O + 0.0296 * Math.cos(a), 0.0296 * Math.sin(a), 0.0009, 0.0007, { sz: 0.6, n: 7 })); }
  ring.push(hoop(O, 0, 0.0009, 0.0309, 0.0007, 'z', { n: 72, sides: 6 }), hoop(O, 0, 0.0009, 0.0208, 0.0007, 'z', { n: 60, sides: 6 }));
  stage.add(fuse(...ring), brass, table);
  stage.add(fuse(...[-1, 1].flatMap((s) => [[-0.0298, -0.0192], [0.0192, 0.0298]].map(([a, b]) => box(O + a, s * GAUGE - 0.0008, 0.0008, O + b, s * GAUGE + 0.0008, 0.0016)))), steel, table);
  const way = stage.lamp(plate([[O + 0.0215, -0.0052], [O + 0.0292, 0], [O + 0.0215, 0.0052], [O + 0.0236, 0]], 0.0009, 0.0007, { bevel: 0.0001 }), [1, 0.78, 0.34], table, 0.3).level;

  // L'aiguille de la chaudière et le feu du foyer.
  const needle = stage.group(V(CHAUDIERE.x, CHAUDIERE.y, 0)); stage.add(plate([[O - 0.0052, -0.0011], [O + 0.0185, -0.0002], [O + 0.0185, 0.0002], [O - 0.0052, 0.0011]], 0.0008, 0.0006, { bevel: 0.0001 }), stage.mat('#9c1712', { rough: 0.25 }), needle); stage.add(turned([[0.0027, 0.0006], [0.0027, 0.0014], [0.0016, 0.0021], [0, 0.0021]], [O, 0, 0], 22), brass, needle);
  const hearth = stage.lamp(standing(Array.from({ length: 21 }, (_, i) => { const a = (i / 20) * Math.PI; return [O + 0.0212 * Math.cos(a), 0.0344 + 0.0126 * Math.sin(a)]; }), 0, 0.001, { bevel: 0.0001 }), [1, 0.4, 0.1], stage.group(V(0.3275, 0.866, 0)), 1).level;

  // Sémaphores au couronnement des tunnels.
  const arms = [[0.0665, 1], [0.4935, -1]].map(([x, s]) => {
    const g = stage.group(V(x, 0.7705, 0.0565));
    stage.add(fuse(turned([[0.0034, 0], [0.0034, 0.0014], [0.0013, 0.0032], [0.0011, 0.0345], [0.0022, 0.036], [0, 0.0395]], [O, 0, 0], 14)), M.black, g);
    const a = stage.group(new THREE.Vector3(0, 0.031, 0.0016), g); stage.add(box(O - 0.0018, -0.0005, -0.0018, O + 0.0155, 0.0005, 0.0018), stage.mat('#b3201a', { rough: 0.25 }), a); stage.add(box(O + 0.0112, -0.0009, -0.0018, O + 0.0128, 0.0009, 0.0018), stage.ivory, a); a.scale.x = -s;
    return { a, s, stop: stage.lamp(ball3(O, -0.0022, 0.0255, 0.0019, { n: 12 }), [1, 0.14, 0.06], g, 1).level, go: stage.lamp(ball3(O, -0.0022, 0.0205, 0.0019, { n: 12 }), [0.2, 1, 0.42], g, 0).level };
  });

  // L'horloge du quai, suspendue à son arc de fonte.
  const gz = 0.0805, qx = QUAI[0]; stage.add(fuse(tube([[qx - 0.0435, 1.2015, gz], [qx - 0.0435, 1.2015, gz + 0.032], [qx - 0.028, 1.2015, gz + 0.049], [qx, 1.2015, gz + 0.055], [qx + 0.028, 1.2015, gz + 0.049], [qx + 0.0435, 1.2015, gz + 0.032], [qx + 0.0435, 1.2015, gz]], 0.0016, { step: 0.003, sides: 9 }), tube([[qx - 0.0435, 1.2015, gz + 0.036], [qx + 0.0435, 1.2015, gz + 0.036]], 0.0011, { sides: 7 })), M.black);
  const clock = stage.group(V(qx, 1.1985, gz + 0.0585)), face_ = image(512, 512, dial), bg = (geo, m, z) => (stage.add(geo, m, clock).position.z = z);
  stage.add(fuse(cyl(O, 0.002, 0, 0.0118, 0.0118, 0.006, { axis: 'y', n: 44 }), hoop(O, -0.0012, 0, 0.0114, 0.0012, 'y', { n: 48 }), turned([[0.0024, 0.0118], [0.0016, 0.0142], [0.0024, 0.0155], [0, 0.0185]], [O, 0.0018, 0], 14)), M.gold, clock);
  bg(new THREE.CircleGeometry(0.0106, 44), stage.mat('#fff', { rough: 0.3, map: face_, glow: texture(face_, uv()).rgb.mul(0.85) }), 0.0017);
  const hands = [[0.0085, 0.0006, 0.0021], [0.0056, 0.0009, 0.0024]].map(([l, r, z]) => { const g = stage.group(new THREE.Vector3(0, 0, z), clock); stage.add(box(O - r, -0.0002, -0.0014, O + r, 0.0002, l), stage.dark, g); return g; });
  const plaqueMap = image(1024, 170, (c, W, H) => { c.fillStyle = '#13244a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#f2d693'; c.lineWidth = 9; c.strokeRect(12, 12, W - 24, H - 24); write(c, 'GARE DE L’EST', W / 2, H * 0.54, 100, '#fbf1d6'); });
  { const p = stage.add(new THREE.PlaneGeometry(0.066, 0.011), stage.mat('#fff', { rough: 0.2, map: plaqueMap, glow: texture(plaqueMap, uv()).rgb.mul(0.4) })); p.position.copy(V(qx, 1.1996, gz + 0.036)); stage.add(box(qx - 0.0338, 1.2, gz + 0.0296, qx + 0.0338, 1.2024, gz + 0.0424), M.gold); }

  // La neige sur les Alpes.
  const flakes = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.0006, 1), new THREE.MeshBasicMaterial({ color: '#dfe9f8' }), 90), m4 = new THREE.Matrix4(); flakes.frustumCulled = false; stage.scene.add(flakes);

  const print = printed(stage, ROSE, 6, rosette, ['#0b1730', '#ffc050']), open = hatchway(stage, ROSE, { need: 6, hub: 0.0112, mats: print.mats, rim: brass }), light = markers(stage, [...LIGHTS, ...SMALL]);
  const choose = signs(stage, [[0.119, 0.62], [0.173, 0.62], [0.227, 0.62]]);
  const p0 = new THREE.Vector3();

  return (game, dt) => {
    open(game, dt); light(game, dt); choose(game, dt);
    print.heat.value = 0.4 + 0.25 * game.panels + 0.12 * Math.sin(stage.time * 2.4);
    const now = stage.time, off = game.tilted ? 0 : 1, wild = game.multi || game.mode?.final, T = t.train, lift = T.leg === 'fond' ? 0.0016 : 0;
    // Chaque voiture se pose sur ses deux bogies ; sous la montagne, on ne la voit plus.
    convoy.forEach((c, i) => {
      const q = T.car(i), half = CARS[i] / 2;
      let on = !!q;
      if (q) {
        const [a, b] = q, x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2;
        if (T.leg === 'fond') on = x - half > 0.052 && x + half < 0.546 && (x + half > 0.104) && (x - half < 0.498);
        c.g.position.set(x - O, (a[2] + b[2]) / 2 + 0.0006 + lift + (T.v > 0.02 ? 0.00025 * Math.sin(now * 23 + i * 1.9) : 0), -y);
        c.g.rotation.y = Math.atan2(a[1] - b[1], a[0] - b[0]);
        for (const k of c.wheels) k.w.rotation.z -= (dt * T.v) / k.r;
      }
      c.g.visible = on;
      if (i > 1) { const b = T.seats[i]; c.light.value = off * (b ? 2 + (T.kept.has(b) ? 0.6 * Math.sin(now * 5) : 0) : 1); c.free.value = off * (b ? 0 : T.leg === 'front' ? 1.4 + 0.8 * Math.sin(now * 7) : 0.5); }
    });
    const turn = loco.wheels[1].w.rotation.z; loco.rods.forEach((r, i) => r.position.set(0.0045 * Math.cos(turn + i * 1.57), 0.0092 + 0.0045 * Math.sin(turn + i * 1.57), 0));
    loco.fire.level.value = off * (1 + 0.5 * Math.sin(now * 11) + t.boiler.p); loco.lamp.level.value = off * 2.4;
    // Vapeur : au rythme des roues, un long jet quand elle siffle.
    puff -= dt * (1.2 + T.v * 62);
    const whistle = game.now < (game.whistle ?? -9) + 0.9;
    if (loco.g.visible && puff <= 0) { puff = 1; p0.set(0.0244, 0.05, 0).applyQuaternion(loco.g.quaternion).add(loco.g.position); if (T.leg === 'front' && T.s < 0.06) p0.y = -1; else blow(p0.x, p0.y, p0.z, 0.018 * Math.sin(now * 13.7), 0.042 + 0.016 * Math.sin(now * 9.1), 0.016 * Math.sin(now * 17.3), (0.0085 + 0.0045 * Math.min(1, T.v * 3)) * (T.leg === 'front' ? 0.62 : 1), T.leg === 'front' ? 0.65 : 1.5, T.leg === 'front' ? 0.5 : 0.85); }
    if (whistle && stage.last !== game.whistle) { stage.last = game.whistle; for (let i = 0; i < 3; i++) blow(0.0455 - O + 0.004 * i, 0.03 + i * 0.006, -0.752, 0.03 * (i - 1), 0.05, 0.05, 0.009, 0.8, 0.6); }
    for (const p of steam) { p.age += dt; const u = p.age / p.life; p.mesh.visible = u < 1 && p.mesh.position.y > 0; if (!p.mesh.visible) continue; p.mesh.position.addScaledVector(p.v, dt); p.v.multiplyScalar(1 - dt * 0.6); p.mesh.scale.setScalar(p.size * (0.55 + 1.7 * u)); p.level.value = p.power * Math.sin(Math.PI * Math.min(1, 0.12 + 0.88 * u)) ** 0.8; }
    // Plaque, aiguille, feu.
    table.rotation.y = t.plaque.angle; way.value = off * (t.plaque.turning ? 2 + Math.sin(now * 12) : 0.6);
    const heat = t.boiler.p; needle.rotation.y = Math.PI * (1.25 - 1.5 * stage.ease('steam', heat, 9)) + (heat > 0.7 ? 0.03 * Math.sin(now * 41) : 0);
    hearth.value = off * (0.35 + 1.5 * heat + 0.25 * Math.sin(now * 9.7) * Math.sin(now * 6.1) + (game.gear_?.on ? 0.8 : 0));
    // Sémaphores : le bras tombe quand la voie est libre au train.
    const busy = T.leg === 'front' || (T.leg === 'ouest' && T.clock > T.wait - 1.2);
    arms.forEach((q) => { const k = stage.ease(`bras${q.s}`, busy ? 0.75 : 0, 6); q.a.rotation.z = q.s * k; q.go.value = off * (k > 0.4 ? 2 : 0.05); q.stop.value = off * (k > 0.4 ? 0.05 : 1.8); });
    // L'heure : l'aiguille avance avec le retard.
    const late = stage.ease('late', game.late ?? 4, 3); hands[0].rotation.z = -TAU * (0.5 + late / 60) ; hands[1].rotation.z = -TAU * (7.5 + late / 60) / 12;
    for (let i = 0; i < 90; i++) { const u = (i * 0.618) % 1, f = (now * (0.05 + 0.03 * ((i * 7) % 5) / 5) + i * 0.137) % 1; m4.makeTranslation(0.018 + 0.235 * u - O + 0.006 * Math.sin(now * 0.9 + i), 0.17 * (1 - f) + 0.03, -(1.0 + 0.4 * ((i * 0.381) % 1))); flakes.setMatrixAt(i, m4); }
    flakes.instanceMatrix.needsUpdate = true;
    back.level.value = off * (0.55 + (wild ? 0.2 : 0));
  };
}
void VALISES; void NAMES;
