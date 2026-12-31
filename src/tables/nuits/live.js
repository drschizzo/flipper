// Pièces mobiles des Mille et Une Nuits : la lampe et son génie de fumée, le tapis volant et ses lanternes, la meule,
// le cheval d'ébène, l'astrolabe, les jarres à voleurs, l'œuf et l'oiseau Roc, le sablier de la nuit.
import * as THREE from 'three/webgpu';
import { Fn, abs, cameraPosition, clamp, dot, float, mix, mx_noise_float, normalWorld, normalize, positionLocal, positionWorld, pow, sin, smoothstep, uniform, vec3, vec4 } from 'three/tsl';
import { AXIS, LANE, LEFT, X } from '../../kit/cabinet.js';
import { beamMaterial, glassMaterial } from '../../view/materials.js';
import { V, ball3, box, cyl, fuse, hoop, plate, slab, tube, turned } from '../../view/geo.js';
import { signs } from '../../view/bonus.js';
import { hatchway, markers, printed } from '../../view/window.js';
import { CREAM, FONT, GOLD, INK, LAPIS, RED, TURQ, ngon, pool, starOf } from './art.js';
import { GLASS, IWAN, persian } from './look.js';
import { ASTRO, BASIN, CAVE, DOCK, EGG, HORSE, JARS, LAMP, RAMPS, STONE } from './plan.js';
import { bone, carve, egg, limb, local, melt, skin } from './sculpt.js';

const O = AXIS, TAU = Math.PI * 2;
/** Peau d'un volume, à poser dans un groupe. */
const shape = (f, [a, b, c, d, e, g], step) => skin(local(f), [O + a, b, c, O + d, e, g], step);
const both = (f) => [f(-1), f(1)];

/** Fumée sculptée : on voit au travers, les bords s'épaississent, des volutes montent dedans. */
function smoke(time, level, { deep = [0.008, 0.06, 0.42], light = [0.3, 0.8, 1.5], sway = 0.0016 } = {}) {
  const p = positionLocal, wave = vec3(sin(p.y.mul(95).sub(time.mul(3.1))).mul(sway), 0, sin(p.y.mul(80).sub(time.mul(2.6)).add(1.4)).mul(sway)).mul(smoothstep(0.075, 0.0, p.y).mul(1.4).add(0.12));
  const make = () => { const m = new THREE.MeshBasicNodeMaterial({ transparent: true }); m.positionNode = p.add(wave); return m; };
  const front = make(), veil = make();
  veil.colorWrite = false;
  front.depthFunc = THREE.LessEqualDepth;
  front.outputNode = Fn(() => {
    const v = normalize(cameraPosition.sub(positionWorld)).toVar(), nv = clamp(dot(normalize(normalWorld), v), 0, 1).toVar(), q = p.mul(vec3(105, 62, 105)).sub(vec3(0, time.mul(1.5), 0)).toVar();
    const curl = mx_noise_float(q.add(mx_noise_float(q.mul(0.6)).mul(1.8))).mul(0.5).add(0.5).toVar(), rim = pow(nv.oneMinus(), 2.1).toVar();
    const sun = clamp(dot(normalize(normalWorld), normalize(vec3(-0.45, 0.75, 0.5))), 0, 1);
    const c = mix(vec3(...deep), vec3(...light), rim.mul(0.75).add(sun.mul(0.42)).add(pow(curl, 3).mul(0.55)).min(1.25));
    const a = clamp(rim.mul(0.5).add(curl.mul(0.34)).add(0.46).add(sun.mul(0.12)), 0, 0.95).mul(smoothstep(0.0, 0.014, p.y).mul(0.7).add(0.3));
    return vec4(c.mul(level), a.mul(clamp(level.mul(2.5), 0, 1)));
  })();
  return { front, veil };
}
const djinn = () => {
  const arm = (s) => limb([[s * 0.0215, 0, 0.0845, 0.0074], [s * 0.0335, -0.002, 0.0705, 0.0058], [s * 0.0305, -0.014, 0.0735, 0.0044], [s * 0.0285, -0.0185, 0.0772, 0.0036]]), hand = (s) => melt(0.002, egg([s * 0.028, -0.0205, 0.0795], [0.0043, 0.0042, 0.0022]), bone([s * 0.0255, -0.0225, 0.08], [s * 0.0225, -0.024, 0.0832], 0.0014, 0.001), bone([s * 0.0285, -0.024, 0.08], [s * 0.028, -0.0272, 0.0832], 0.0014, 0.001), bone([s * 0.0315, -0.0225, 0.08], [s * 0.034, -0.025, 0.0828], 0.0014, 0.001));
  const trunk = melt(0.007, limb([[0.0, 0, 0.0, 0.0016], [0.0055, 0, 0.01, 0.0036], [-0.0052, 0.001, 0.022, 0.0068], [0.0032, 0.001, 0.036, 0.0102], [0, 0, 0.05, 0.0118]]), egg([0, 0, 0.0625], [0.0142, 0.0098, 0.0145]), egg([-0.0085, -0.0045, 0.0785], [0.0112, 0.0082, 0.0088]), egg([0.0085, -0.0045, 0.0785], [0.0112, 0.0082, 0.0088]), egg([0, 0.003, 0.078], [0.0205, 0.0092, 0.013]), ...both((s) => egg([s * 0.0212, 0, 0.0855], [0.0082, 0.0076, 0.0078])), bone([0, 0, 0.088], [0, -0.002, 0.099], 0.0058, 0.0052));
  const head = melt(0.0032, egg([0, -0.003, 0.1065], [0.0076, 0.0086, 0.0098]), egg([0, -0.0082, 0.1005], [0.0052, 0.0044, 0.0042]), bone([0, -0.0112, 0.1085], [0, -0.0132, 0.1045], 0.0011, 0.0017), ...both((s) => bone([s * 0.0012, -0.0107, 0.1108], [s * 0.0058, -0.0088, 0.1122], 0.0014, 0.001)), ...both((s) => egg([s * 0.0078, -0.001, 0.1065], [0.0014, 0.0026, 0.0036])), limb([[0, -0.0098, 0.0965, 0.0034], [0.0004, -0.0135, 0.0905, 0.0026], [-0.0008, -0.0145, 0.0845, 0.0017], [0.0012, -0.0132, 0.0795, 0.0006]]), ...both((s) => limb([[s * 0.0022, -0.0122, 0.1018, 0.0013], [s * 0.0068, -0.0108, 0.0995, 0.0011], [s * 0.0102, -0.0098, 0.1022, 0.0004]])), limb([[0, 0.001, 0.1145, 0.0052], [0.0022, 0.003, 0.122, 0.0042], [-0.0024, 0.0045, 0.1305, 0.0026], [0.0012, 0.0055, 0.138, 0.0005]]), limb([[0, 0.005, 0.111, 0.0044], [-0.0042, 0.0085, 0.117, 0.0028], [-0.0075, 0.009, 0.1245, 0.0005]]), limb([[0, 0.005, 0.111, 0.0044], [0.0052, 0.0085, 0.1155, 0.0026], [0.0095, 0.009, 0.1215, 0.0005]]));
  const eyes = (x, y, z) => Math.min(egg([-0.0033, -0.0108, 0.1078], [0.0017, 0.0022, 0.0012])(x, y, z), egg([0.0033, -0.0108, 0.1078], [0.0017, 0.0022, 0.0012])(x, y, z));
  return carve(0.0008, melt(0.0035, trunk, head, arm(-1), arm(1), hand(-1), hand(1)), eyes);
};
const horseBody = () => melt(0.0035, egg([0, 0, 0.0285], [0.0165, 0.0058, 0.0068]), egg([0.0118, 0, 0.0295], [0.0078, 0.0056, 0.0082]), egg([-0.0122, 0, 0.0295], [0.0082, 0.006, 0.0082]), limb([[0.0135, 0, 0.033, 0.0056], [0.0195, 0, 0.0425, 0.0041], [0.0215, 0, 0.0505, 0.0033]]), limb([[0.0212, 0, 0.0512, 0.0036], [0.0265, 0, 0.0478, 0.0028], [0.031, 0, 0.0435, 0.0019]]), ...both((s) => bone([0.0202, s * 0.0014, 0.0535], [0.0198, s * 0.0018, 0.0572], 0.0011, 0.0003)),
  ...both((s) => limb([[0.0135, s * 0.0032, 0.026, 0.0034], [0.0205, s * 0.0034, 0.0205 + s * 0.0012, 0.0021], [0.0262 + s * 0.0015, s * 0.0034, 0.0128 + s * 0.0012, 0.0013], [0.0295 + s * 0.0015, s * 0.0034, 0.011 + s * 0.0012, 0.0017]])), ...both((s) => limb([[-0.0145, s * 0.0034, 0.0265, 0.0042], [-0.0192, s * 0.0036, 0.0205, 0.0025], [-0.0248 - s * 0.0015, s * 0.0036, 0.0148, 0.0014], [-0.0302 - s * 0.0015, s * 0.0036, 0.0112, 0.0017]])), limb([[-0.0195, 0, 0.0325, 0.0019], [-0.0255, 0, 0.0352, 0.0026], [-0.0312, 0, 0.0312, 0.0021], [-0.0335, 0, 0.0245, 0.0005]]));
const oil = () => carve(0.0012, melt(0.0045, egg([0, 0, 0.0135], [0.0165, 0.0125, 0.0086]), limb([[0.012, 0, 0.0135, 0.0062], [0.0215, 0, 0.0165, 0.004], [0.029, 0, 0.0222, 0.0032], [0.0335, 0, 0.0265, 0.0038]]), bone([0, 0, 0.004], [0, 0, 0.0065], 0.0052, 0.0042)), bone([0.0335, 0, 0.0275], [0.034, 0, 0.0335], 0.0024, 0.0034));
const bird = () => melt(0.005, egg([0, 0, 0.026], [0.0115, 0.0105, 0.0165]), egg([0, -0.005, 0.031], [0.0098, 0.0078, 0.0115]), limb([[0, -0.002, 0.038, 0.0068], [0, -0.003, 0.048, 0.0048], [0, -0.0055, 0.0555, 0.0052]]), limb([[0, -0.0095, 0.0555, 0.0032], [0, -0.0145, 0.0535, 0.0018], [0, -0.0165, 0.0495, 0.0004]]), ...both((s) => limb([[s * 0.005, -0.001, 0.0135, 0.0048], [s * 0.0055, -0.002, 0.0055, 0.0022]])));

/** Tapis noué, tel qu'on le voit d'en haut. */
export function weave(c, w, h) {
  const r = (x, y, a, b, k) => { c.fillStyle = k; c.fillRect(x * w, y * h, a * w, b * h); };
  r(0, 0, 1, 1, '#b98a34'); r(0.02, 0.03, 0.96, 0.94, '#7c1422'); r(0.05, 0.075, 0.9, 0.85, '#10265c'); r(0.115, 0.17, 0.77, 0.66, '#e2b256'); r(0.125, 0.185, 0.75, 0.63, '#9c1c2c');
  const star = (x, y, R, n, k, q = 0.5) => { c.fillStyle = k; c.beginPath(); for (let i = 0; i < 2 * n; i++) { const a = (i * Math.PI) / n, s = i % 2 ? R * q : R; c.lineTo(x * w + s * w * Math.cos(a), y * h + s * w * Math.sin(a)); } c.fill(); };
  for (let i = 0; i < 17; i++) for (const y of [0.123, 0.877]) star(0.083 + i * 0.0521, y, 0.018, 4, i % 2 ? '#f0dca8' : '#1a9aa0', 0.5);
  for (let i = 0; i < 9; i++) for (const x of [0.083, 0.917]) star(x, 0.18 + i * 0.08, 0.018, 4, i % 2 ? '#f0dca8' : '#1a9aa0', 0.5);
  const loz = (s, k) => { c.fillStyle = k; c.beginPath(); for (let i = 0; i < 48; i++) { const a = (i * TAU) / 48, q = s * (1 + 0.1 * Math.cos(a * 8)); c.lineTo(w * (0.5 + 0.3 * q * Math.cos(a)), h * (0.5 + 0.255 * q * Math.sin(a))); } c.fill(); };
  loz(1.08, '#e2b256'); loz(1, '#10265c'); loz(0.72, '#e2b256'); loz(0.66, '#157e88'); star(0.5, 0.5, 0.105, 8, '#f0dca8', 0.62); star(0.5, 0.5, 0.06, 8, '#9c1c2c', 0.62);
  for (const x of [0.175, 0.825]) for (const y of [0.26, 0.74]) { star(x, y, 0.045, 8, '#e2b256', 0.6); star(x, y, 0.025, 4, '#10265c', 0.5); }
  for (let i = 0; i < 140; i++) { c.fillStyle = i % 2 ? 'rgba(255,240,200,.05)' : 'rgba(0,0,0,.1)'; c.fillRect(0, (i / 140) * h, w, h / 280); }
}
const cloth = (paint, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.generateMipmaps = true; return t; };

/** Mosaïque du portail : champ d'azur, rinceaux d'or, bandeau d'étoiles. */
function portal(c, w, h) {
  c.fillStyle = '#142f78'; c.fillRect(0, 0, w, h);
  const flower = (x, y, r, k) => { c.fillStyle = k; for (let i = 0; i < 6; i++) { const a = (i * TAU) / 6; c.beginPath(); c.arc(x + r * 0.62 * Math.cos(a), y + r * 0.62 * Math.sin(a), r * 0.42, 0, 7); c.fill(); } c.fillStyle = '#ffe08a'; c.beginPath(); c.arc(x, y, r * 0.34, 0, 7); c.fill(); };
  c.lineCap = 'round';
  for (const m of [-1, 1]) for (let j = 0; j < 4; j++) { const x = w / 2 + m * w * 0.335, y = h * (0.9 - j * 0.2); for (const [k, l] of [['#f0c860', w * 0.011], ['#39b3b0', w * 0.004]]) { c.strokeStyle = k; c.lineWidth = l; c.beginPath(); for (let i = 0; i < 40; i++) { const a = i * 0.2, r = w * 0.066 * (1 - i / 44); c.lineTo(x + (j % 2 ? 1 : -1) * r * Math.cos(a), y - r * Math.sin(a)); } c.stroke(); } flower(x, y, w * 0.03, ['#fbeecb', '#39b3b0'][j % 2]); }
  for (const m of [-1, 1]) for (const [u, v, r] of [[0.11, 0.33, 0.055], [0.23, 0.28, 0.045]]) { c.strokeStyle = '#f0c860'; c.lineWidth = w * 0.01; c.beginPath(); for (let i = 0; i < 36; i++) { const a = i * 0.21, q = r * w * (1 - i / 40); c.lineTo(w / 2 + m * (u * w + q * Math.cos(a)), v * h - q * Math.sin(a)); } c.stroke(); flower(w / 2 + m * u * w, v * h, w * 0.022, '#c8364a'); }
  // Bandeau du haut et montants.
  c.fillStyle = '#157e88'; c.fillRect(0, 0, w, h * 0.17); c.fillRect(0, 0, w * 0.075, h); c.fillRect(w * 0.925, 0, w * 0.075, h);
  const st = (x, y, r, k) => { c.fillStyle = k; c.beginPath(); starOf(ngon(x, y, r, 8, Math.PI / 8), 1.178).forEach((q) => c.lineTo(...q)); c.fill(); };
  for (let i = 0; i < 8; i++) { st(w * (0.0625 + i * 0.125), h * 0.085, w * 0.062, '#fbeecb'); st(w * (0.0625 + i * 0.125), h * 0.085, w * 0.044, '#17357e'); st(w * (0.0625 + i * 0.125), h * 0.085, w * 0.018, '#f0c860'); }
  for (const x of [0.0375, 0.9625]) for (let i = 0; i < 9; i++) st(w * x, h * (0.22 + i * 0.092), w * 0.03, i % 2 ? '#f0c860' : '#fbeecb');
  c.strokeStyle = '#d9a035'; c.lineWidth = w * 0.008; c.strokeRect(w * 0.078, h * 0.175, w * 0.844, h);
}
/** Les cibles des syllabes : un carreau de céramique peint. */
export function face(stage, g, s) {
  if (s.syllable === undefined) return false;
  const w = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), h = 0.0265;
  stage.add(slab(w, h, 0.003).translate(0, 0, -0.0006), stage.mat('#10265c', { rough: 0.15 }), g);
  const p = stage.panel(w - 0.0016, h - 0.0016, (c, W, H) => {
    c.fillStyle = LAPIS; c.fillRect(0, 0, W, H); c.strokeStyle = GOLD; c.lineWidth = H * 0.05; c.strokeRect(H * 0.05, H * 0.05, W - H * 0.1, H * 0.9);
    c.save(); c.translate(W / 2, H / 2); const draw = (q, k, l) => { c.beginPath(); q.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); if (k) { c.fillStyle = k; c.fill(); } c.strokeStyle = l; c.lineWidth = H * 0.018; c.stroke(); };
    draw(starOf(ngon(0, 0, H * 0.62, 12, 0), 1.309), TURQ, CREAM); draw(ngon(0, 0, H * 0.4, 12, 0.13), INK, GOLD); c.restore();
    c.fillStyle = '#ffe9b0'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${H * 0.44}px ${FONT}`; c.fillText(['SÉ', 'SA', 'ME'][s.syllable], W / 2, H * 0.53);
  }, { px: 512, parent: g, level: 0.5 });
  p.mesh.position.z = 0.0011;
  (stage.show.words ??= [])[s.syllable] = p.level;
  return true;
}

function night(c, W, H) {
  const s = c.createLinearGradient(0, 0, 0, H);
  for (const [t, k] of [[0, '#060d2c'], [0.45, '#12296a'], [0.8, '#2f5aa6'], [1, '#c98a62']]) s.addColorStop(t, k);
  c.fillStyle = s; c.fillRect(0, 0, W, H);
  let q = 77; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 420; i++) { c.fillStyle = `rgba(255,240,205,${0.25 + 0.7 * r()})`; c.beginPath(); c.arc(r() * W, r() ** 1.3 * H * 0.8, 0.5 + 1.7 * r() ** 4, 0, 7); c.fill(); }
  const x = W * 0.625, y = H * 0.2, g = c.createRadialGradient(x, y, 0, x, y, H * 0.6); g.addColorStop(0, 'rgba(255,232,170,.6)'); g.addColorStop(1, 'rgba(255,220,150,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.beginPath(); c.arc(x, y, H * 0.115, 0, 7); c.clip(); c.fillStyle = '#ffeab4'; c.fillRect(0, 0, W, H); c.fillStyle = '#16307a'; c.beginPath(); c.arc(x + H * 0.055, y - H * 0.03, H * 0.1, 0, 7); c.fill(); c.restore();
}

const BEACONS = [['orbite-g', 0.034, 0.672], ['captif', EGG.x, 0.65, 0, 0.018], ['caverne', CAVE.x, 0.672, 0, 0.02], ['tapis', RAMPS.tapis[0][0], 0.656], ['lampe', LAMP.x, 0.69, 0, 0.026], ['voeu', LAMP.x, 0.69, 0, 0.026], ['route', RAMPS.route[0][0], 0.634], ['orbite-d', 0.5235, 0.672]];
const NIGHT = [['se', 0.034, 0.51, 0, 0.012], ['sa', X(-0.0315), 0.68, 0, 0.012], ['me', 0.526, 0.51, 0, 0.012], ['bouee', X(0.146), 0.745, 0, 0.026], ['tourniquet', 0.034, 0.72], ['lanterne', RAMPS.tapis[0][0], 0.656]];

export function live(stage) {
  const t = stage.table, { brass, dark, ivory } = stage, E = t.engine;
  const paint = (c, rough = 0.18) => stage.mat(c, { rough }), metal = (c, rough = 0.22) => stage.mat(c, { metal: true, rough });
  const gold = metal([0.95, 0.66, 0.24], 0.2), copper = metal([0.86, 0.42, 0.2], 0.2), ebony = paint('#171013', 0.12), garnet = paint('#9c1c2c', 0.3), turq = paint('#1798a0', 0.16), lapis = paint('#17357e', 0.14), rock = paint('#b99a8c', 0.7), pale = paint('#e8d8bc', 0.6);

  const w = LANE.right - LEFT - 0.004, sky = stage.panel(w, 0.25, night, { px: 1400, level: 0.75 });
  sky.mesh.position.copy(V(LEFT + 0.002 + w / 2, 1.4325, 0.161));

  // ── La lampe sur son socle, qui s'élève avec elle.
  const dais = stage.group(V(LAMP.x, 0, 0));
  stage.add(slab(0.0565, 0.0285, 0.0032).translate(0, 0.0155, -LAMP.front - 0.0012), lapis, dais);
  const tiles = stage.panel(0.0545, 0.0265, (c, W, H) => {
    c.fillStyle = TURQ; c.fillRect(0, 0, W, H); const s = H / 2; c.lineJoin = 'round';
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) for (const [x, y, r, n, a, k] of [[(i + 0.35) * s, j * s, s / 2 / Math.cos(Math.PI / 8), 8, Math.PI / 8, LAPIS], [(i + 0.85) * s, (j + 0.5) * s, (s / Math.cos(Math.PI / 8)) * Math.sin(Math.PI / 8) / Math.SQRT2, 4, 0, RED]]) { const p = starOf(ngon(x, y, r, n, a), 1.178); c.beginPath(); p.forEach((q) => c.lineTo(...q)); c.closePath(); c.fillStyle = k; c.fill(); c.strokeStyle = INK; c.lineWidth = s * 0.11; c.stroke(); c.strokeStyle = CREAM; c.lineWidth = s * 0.075; c.stroke(); if (n === 8) { c.fillStyle = GOLD; c.beginPath(); c.arc(x, y, s * 0.09, 0, 7); c.fill(); } }
    c.strokeStyle = GOLD; c.lineWidth = H * 0.07; c.strokeRect(0, 0, W, H);
  }, { px: 768, parent: dais, level: 0.42 });
  tiles.mesh.position.set(0, 0.0155, -LAMP.front + 0.0006);
  stage.add(fuse(plate(ngon(O, 0.75, 0.0325, 8, Math.PI / 8), 0.0305, 0.0035, { bevel: 0.0008 })), lapis, dais);
  stage.add(fuse(hoop(O, 0.75, 0.0341, 0.0246, 0.0011, 'z', { n: 56 }), ...Array.from({ length: 8 }, (_, i) => ball3(O + 0.0287 * Math.cos((i * TAU) / 8), 0.75 + 0.0287 * Math.sin((i * TAU) / 8), 0.0348, 0.0021, { sz: 0.6, n: 12 }))), gold, dais);
  const lampe = stage.group(new THREE.Vector3(-0.0035, 0.034, -0.748), dais);
  stage.add(shape(oil(), [-0.021, -0.017, -0.003, 0.042, 0.017, 0.034], 0.0009), copper, lampe);
  stage.add(fuse(turned([[0.0092, 0], [0.0092, 0.0012], [0.0052, 0.0028], [0.0042, 0.0042]], null, 36), turned([[0.0098, 0.0196], [0.0102, 0.0207], [0.0092, 0.0216], [0.0068, 0.0248], [0.0028, 0.0272], [0.0016, 0.0282], [0.0026, 0.0298], [0.002, 0.0318], [0, 0.0328]], null, 36), hoop(O, 0, 0.0135, 0.01665, 0.0006, 'z', { n: 60 }).scale(1, 1, 0.765), tube([[O - 0.0148, 0, 0.017], [O - 0.0225, 0, 0.0255], [O - 0.03, 0, 0.0225], [O - 0.0295, 0, 0.0135], [O - 0.0215, 0, 0.0092], [O - 0.0145, 0, 0.0105]], 0.0015, { sides: 10, step: 0.0015 }), ball3(O - 0.0245, 0, 0.0262, 0.0022, { n: 12 })), gold, lampe);
  stage.add(fuse(...Array.from({ length: 20 }, (_, i) => { const a = (i * TAU) / 20; return tube([[O + 0.0162 * Math.cos(a), 0.0123 * Math.sin(a), 0.0152], [O + 0.0145 * Math.cos(a), 0.011 * Math.sin(a), 0.0178]], 0.00055, { sides: 5 }); })), gold, lampe);
  const wick = stage.lamp(ball3(O + 0.0337, 0, 0.0295, 0.0024, { sz: 0.5, n: 12 }), [0.35, 0.7, 1], lampe, 0.3).level;

  // Le portail du palais : mosaïque de céramique autour de l'arc.
  { const { x0, x1, y0, z0, z1 } = IWAN, xm = (x0 + x1) / 2, half = 0.026, H = z1 + 0.0055 - z0, sh = new THREE.Shape([[-half, 0], [-half, H], [half, H], [half, 0], [0.0165, 0], ...persian(0, 0.021, 0.0165, 0.019).reverse(), [-0.0165, 0]].map(([a, b]) => new THREE.Vector2(a, b))), g = new THREE.ShapeGeometry(sh, 20), p = g.attributes.position, uvs = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uvs.setXY(i, (p.getX(i) + half) / (2 * half), p.getY(i) / H);
    stage.add(g, stage.mat('#ffffff', { rough: 0.16, map: cloth(portal, 1024, Math.round((1024 * H) / (2 * half))) })).position.copy(V(xm, y0 + 0.0008, z0)); }

  // ── Le génie : un seul volume de fumée, ses anneaux et ses cornes d'or, trois vœux au-dessus de ses mains.
  const spirit = stage.group(new THREE.Vector3(0.0337, 0.0295, 0), lampe), power = uniform(0), mist = smoke(stage.uTime, power), soul = shape(djinn(), [-0.043, -0.031, -0.004, 0.043, 0.0165, 0.142], 0.00115);
  const back = stage.add(soul, mist.veil, spirit), body = stage.add(soul, mist.front, spirit);
  back.renderOrder = 8; body.renderOrder = 9;
  const jewels = stage.group(new THREE.Vector3(), spirit);
  stage.add(fuse(...both((s) => tube([[O + s * 0.0048, -0.0035, 0.1135], [O + s * 0.0098, -0.0042, 0.1172], [O + s * 0.0122, -0.0052, 0.1235], [O + s * 0.0098, -0.0066, 0.1288]], (u) => 0.0019 * (1 - u) ** 0.7 + 0.0002, { sides: 9, step: 0.001 })), ...both((s) => { const g = new THREE.TorusGeometry(0.0053, 0.0011, 8, 28).rotateX(Math.PI / 2).rotateZ(s * 0.35).rotateX(-1.05); return g.translate(s * 0.0312, 0.0734, 0.0125); }), ...both((s) => new THREE.TorusGeometry(0.0021, 0.00045, 7, 18).rotateY(Math.PI / 2).translate(s * 0.0086, 0.1015, 0.001))), gold, jewels);
  stage.add(new THREE.TorusGeometry(0.0125, 0.0012, 8, 48).rotateX(Math.PI / 2).scale(1.02, 1, 0.8).translate(0, 0.0535, -0.0005), gold, jewels);
  const gaze = stage.lamp(fuse(...both((s) => ball3(O + s * 0.0033, -0.0104, 0.1078, 0.0011, { sx: 1.35, sy: 0.6, sz: 0.8, n: 12 }))), [1, 0.86, 0.45], jewels, 1).level;
  const orbs = [[1, 0.68, 0.12], [0.15, 0.95, 0.5], [1, 0.3, 0.55]].map((c, i) => {
    const g = stage.group(new THREE.Vector3(), spirit), core = [() => fuse(turned([[0.0052, -0.0007], [0.0056, 0], [0.0052, 0.0007]], null, 28).rotateX(Math.PI / 2), hoop(O, 0, 0, 0.0038, 0.0004, 'y', { n: 24 })), () => new THREE.OctahedronGeometry(0.0058).scale(0.8, 1.15, 0.8), () => fuse(ball3(O - 0.0026, 0, 0, 0.0029, { n: 16 }), ball3(O + 0.0026, 0, 0, 0.0029, { n: 16 }))][i]();
    const l = stage.lamp(core, c, g, 0.5).level;
    stage.add(new THREE.SphereGeometry(0.0085, 28, 18), glassMaterial([0.9, 0.95, 1], { alpha: 0.04 }), g).renderOrder = 11;
    return { g, l };
  });
  // Filet de fumée au repos.
  const wisp = uniform(0.4), trail = smoke(stage.uTime, wisp, { sway: 0.0034 }), thread = stage.group(new THREE.Vector3(0.0337, 0.03, 0), lampe);
  stage.add(tube([[O, 0, 0], [O + 0.004, 0, 0.012], [O - 0.003, 0, 0.026], [O + 0.0025, 0, 0.042], [O - 0.001, 0, 0.056]], (u) => 0.0009 + 0.0034 * Math.sin(Math.PI * u) ** 1.4, { sides: 12, step: 0.0018 }), trail.front, thread).renderOrder = 7;

  // ── Le tapis volant.
  const rug = stage.group(V(DOCK.x, DOCK.y, DOCK.z)), RW = 0.052, RH = 0.037, NX = 26, NY = 18, sheet = new THREE.PlaneGeometry(RW, RH, NX, NY).rotateX(-Math.PI / 2), rest = sheet.attributes.position.array.slice();
  const wool = stage.mat('#ffffff', { rough: 0.75, map: cloth(weave, 1024, 728) }); wool.side = THREE.DoubleSide;
  stage.add(sheet, wool, rug);
  const fringe = [], thread2 = new THREE.CylinderGeometry(0.0006, 0.0003, 0.0052, 5).rotateZ(Math.PI / 2);
  for (const s of [-1, 1]) for (let i = 0; i < 15; i++) { const m = stage.add(thread2, pale, rug); fringe.push([m, s, -RH / 2 + 0.0015 + (i * (RH - 0.003)) / 14]); }
  const corner = [-1, 1].flatMap((a) => [-1, 1].map((b) => [stage.add(fuse(ball3(O, 0, 0, 0.0017, { n: 10 }), turned([[0.0015, -0.0068], [0.0011, -0.0014]], null, 10)), gold, rug), a, b]));
  const lift = (x, z, now, air) => 0.0011 + (0.0024 + 0.003 * air) * Math.sin(x * 105 - now * (3 + 4 * air)) + (0.0009 + 0.0016 * air) * Math.sin(z * 150 + now * 3.4) + 0.0035 * air * (Math.abs(z) / (RH / 2)) ** 2;
  // Trois lanternes de laiton ajouré.
  const lantern = () => fuse(turned([[0, 0.0305], [0.0016, 0.028], [0.0032, 0.0262], [0.0088, 0.0208], [0.0092, 0.0198]], null, 8), turned([[0.0092, -0.0006], [0.0088, -0.0018], [0.0046, -0.0072], [0.0012, -0.0096], [0, -0.0118]], null, 8), hoop(O, 0, 0.0332, 0.0027, 0.0006, 'y', { n: 18 }), ...Array.from({ length: 8 }, (_, i) => { const a = ((i + 0) * TAU) / 8, b = ((i + 1) * TAU) / 8, p = (q, r, z) => [O + r * Math.sin(q), -r * Math.cos(q), z]; return fuse(tube([p(a, 0.0091, -0.0004), p(a, 0.0091, 0.02)], 0.00065, { sides: 6 }), tube([p(a, 0.0091, 0.002), p((a + b) / 2, 0.0086, 0.0098), p(a, 0.0091, 0.0178)], 0.00055, { sides: 5 }), tube([p(b, 0.0091, 0.002), p((a + b) / 2, 0.0086, 0.0098), p(b, 0.0091, 0.0178)], 0.00055, { sides: 5 })); }));
  const lights = E.gates.map((_, i) => { const g = stage.group(V(O, 1, 0.2)); stage.add(lantern(), gold, g); const l = stage.lamp(turned([[0.0062, 0.001], [0.0074, 0.0098], [0.0062, 0.0186]], null, 16), [[1, 0.6, 0.14], [0.2, 0.85, 1], [1, 0.3, 0.3]][i], g, 0.7).level, k = uniform(0); const halo = stage.add(new THREE.SphereGeometry(0.027, 24, 16).translate(0, 0.0095, 0), beamMaterial(k, [[3, 1.8, 0.5], [0.6, 2.4, 3], [3, 0.9, 0.8]][i]), g); halo.renderOrder = 6; g.visible = false; return { g, l, k, s: 0 }; });

  // ── La meule de la caverne.
  const wheel = stage.group(V(CAVE.x, STONE.y, STONE.r));
  stage.add(fuse(turned([[STONE.r - 0.0012, -0.0036], [STONE.r, -0.0024], [STONE.r, 0.0024], [STONE.r - 0.0012, 0.0036], [0.0225, 0.0036], [0.0215, 0.0026], [0.0135, 0.0026], [0.0125, 0.0038], [0, 0.0038]], null, 56, 0.0004).rotateX(Math.PI / 2), turned([[STONE.r - 0.0012, 0], [0, 0.0001]], null, 40).rotateX(-Math.PI / 2).translate(0, 0, -0.0036)), rock, wheel);
  stage.add(fuse(...Array.from({ length: 12 }, (_, i) => { const a = (i * TAU) / 12; return tube([[O + 0.0232 * Math.cos(a), -0.0037, 0.0232 * Math.sin(a)], [O + 0.0295 * Math.cos(a), -0.0037, 0.0295 * Math.sin(a)]], 0.0008, { sides: 6 }); }), ...Array.from({ length: 3 }, (_, i) => { const a = Math.PI / 2 - (i * TAU) / 3; return ball3(O + 0.0175 * Math.cos(a), -0.0026, 0.0175 * Math.sin(a), 0.0029, { sy: 0.5, n: 16 }); }), hoop(O, -0.0038, 0, 0.0088, 0.0009, 'y', { n: 36 })), gold, wheel);
  const seal = stage.lamp(new THREE.ExtrudeGeometry(new THREE.Shape(starOf(ngon(0, 0, 0.0078, 8, 0), 1.178).map(([x, y]) => new THREE.Vector2(x, y))), { depth: 0.0012, bevelEnabled: false }).translate(0, 0, 0.0034), [1, 0.58, 0.14], wheel, 0.2).level;

  // ── Le cheval d'ébène, sur son mât.
  const horse = stage.group(V(HORSE.x, HORSE.y, 0)), steed = stage.group(new THREE.Vector3(), horse);
  stage.add(shape(horseBody(), [-0.037, -0.009, 0.006, 0.036, 0.009, 0.06], 0.0009), ebony, steed);
  stage.add(fuse(tube([[O + 0.0165, -0.0005, 0.0405], [O + 0.0185, 0, 0.0485], [O + 0.0195, 0, 0.0535]], 0.0017, { sides: 8, step: 0.002 }), ...Array.from({ length: 7 }, (_, i) => tube([[O + 0.0128 + i * 0.0011, 0, 0.0385 + i * 0.0023], [O + 0.0098 + i * 0.0011, 0.0004, 0.0405 + i * 0.0025], [O + 0.0084 + i * 0.0012, 0.0002, 0.0385 + i * 0.0024]], (u) => 0.0013 * (1 - u * 0.8), { sides: 6, step: 0.0015 })), hoop(O + 0.0278, 0, 0.0468, 0.0029, 0.0005, 'x', { n: 18 }), ...both((s) => tube([[O + 0.0278, s * 0.0029, 0.0468], [O + 0.0205, s * 0.0038, 0.0445], [O + 0.0115, s * 0.0045, 0.0395]], 0.00045, { sides: 5 })), ...both((s) => ball3(O + 0.0242, s * 0.0029, 0.0505, 0.0007, { n: 8 })), hoop(O + 0.0095, 0, 0.029, 0.0083, 0.0008, 'x', { n: 30 }).scale(1, 1.02, 0.74)), gold, steed);
  stage.add(fuse(skin(carve(0.001, egg([O - 0.001, 0, 0.0305], [0.0085, 0.0072, 0.0078]), (x, y, z) => Math.min(z - 0.0295, 0.0355 - z + 0.02)), [O - 0.011, -0.009, 0.026, O + 0.009, 0.009, 0.041], 0.0008)), garnet, steed);
  stage.add(fuse(turned([[0.0105, 0], [0.0105, 0.0012], [0.0062, 0.0028], [0.0032, 0.006], [0.0024, 0.0085], [0.0024, 0.0235]], null, 28)), gold, horse);
  stage.add(fuse(turned([[0.0021, 0.035], [0.0021, 0.066], [0.0036, 0.0672], [0.0042, 0.07], [0.0026, 0.0735], [0, 0.0765]], null, 22), tube([[O - 0.0062, 0, 0.0455], [O + 0.0062, 0, 0.0455]], 0.0008, { sides: 7 }), ...both((s) => ball3(O + s * 0.0062, 0, 0.0455, 0.0014, { n: 10 }))), gold, horse);

  // ── L'astrolabe : mère, tympan gravé, araignée ajourée.
  const astro = stage.group(V(ASTRO.x, ASTRO.y, 0));
  const plateMap = cloth((c, W) => { const m = W / 2; c.fillStyle = '#0e2458'; c.fillRect(0, 0, W, W); c.strokeStyle = '#e0ae4c'; for (const r of [0.47, 0.44, 0.33, 0.2]) { c.lineWidth = W * 0.005; c.beginPath(); c.arc(m, m, r * W, 0, 7); c.stroke(); } c.save(); c.beginPath(); c.arc(m, m, 0.44 * W, 0, 7); c.clip(); for (let i = 1; i < 9; i++) { c.lineWidth = W * 0.0028; c.beginPath(); c.arc(m, m - W * (0.05 + i * 0.045), W * (0.06 * i), 0, 7); c.stroke(); } for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; c.beginPath(); c.moveTo(m, m); c.lineTo(m + W * 0.44 * Math.cos(a), m + W * 0.44 * Math.sin(a)); c.stroke(); } c.restore(); for (let i = 0; i < 60; i++) { const a = (i * TAU) / 60; c.lineWidth = W * (i % 5 ? 0.0024 : 0.006); c.beginPath(); c.moveTo(m + W * 0.44 * Math.cos(a), m + W * 0.44 * Math.sin(a)); c.lineTo(m + W * 0.47 * Math.cos(a), m + W * 0.47 * Math.sin(a)); c.stroke(); } }, 1024, 1024);
  stage.add(new THREE.CircleGeometry(ASTRO.r, 72).rotateX(-Math.PI / 2).translate(0, 0.0004, 0), stage.mat('#ffffff', { rough: 0.2, map: plateMap }), astro);
  const flat = (pts, r) => tube(pts, r, { sides: 6, step: 0.0015 }).scale(1, 0.45, 1).translate(0, 0.0006, 0), circle = (x, y, r, a0 = 0, a1 = TAU) => Array.from({ length: 41 }, (_, i) => [O + x + r * Math.cos(a0 + ((a1 - a0) * i) / 40), y + r * Math.sin(a0 + ((a1 - a0) * i) / 40), 0]);
  stage.add(fuse(flat(circle(0, 0, 0.0418), 0.0011), flat(circle(0, 0.0118, 0.0232), 0.0011), flat(circle(0, 0, 0.0355, 3.5, 5.92), 0.0009), flat([[O - 0.0415, 0, 0], [O + 0.0415, 0, 0]], 0.0009), flat([[O, -0.0352, 0], [O, 0.0415, 0]], 0.0009), ...[[-0.0285, 0.017, 2.2], [0.0275, 0.021, 0.8], [-0.0205, -0.0215, 4.2], [0.0215, -0.0205, 5.1], [0.0085, -0.0165, 5.6], [-0.0105, 0.0165, 1.9], [0.0105, 0.0195, 1.1], [-0.0305, -0.0065, 3.3], [0.0315, -0.0055, 6.1]].map(([x, y, a]) => { const p = (r, o) => [O + x + r * Math.cos(a + o), y + r * Math.sin(a + o), 0]; return flat([p(-0.006, 0.5), p(-0.0015, 0.9), p(0.0015, -0.5), p(0.0075, 0)], (u) => 0.0013 * (1 - u) ** 0.8 + 0.0003); }), turned([[0.0036, 0.0006], [0.0036, 0.0011], [0, 0.0014]], null, 22)), gold, astro);

  // ── Couvercles des jarres, et le voleur caché.
  const lids = JARS.map(([x, y], i) => {
    const g = stage.group(V(x, y, 0.0565)), m = [paint('#c4702c'), turq, paint('#8e1a2c')][i];
    const top = stage.group(new THREE.Vector3(), g); stage.add(turned([[0.0146, 0], [0.0152, 0.0012], [0.0138, 0.0032], [0.0082, 0.0062], [0.0032, 0.0076], [0.0022, 0.0088]], null, 36), m, top); stage.add(fuse(ball3(O, 0, 0.0108, 0.0028, { n: 16 }), hoop(O, 0, 0.0016, 0.0148, 0.0007, 'z', { n: 40 })), gold, top);
    const who = stage.group(new THREE.Vector3(0, -0.02, 0), g);
    stage.add(fuse(ball3(O, -0.0005, 0.0015, 0.0066, { sz: 1.12, n: 22 }), ball3(O, -0.0068, 0.0008, 0.0012, { sz: 1.3, n: 10 })), paint('#c98d64', 0.5), who);
    stage.add(fuse(hoop(O, 0, 0.0056, 0.0062, 0.0024, 'z', { n: 26 }), hoop(O, 0, 0.0082, 0.0046, 0.0024, 'z', { n: 24 }), ball3(O, 0, 0.0098, 0.0036, { n: 14 })), [pale, garnet, turq][i], who);
    stage.add(fuse(ball3(O, -0.0052, -0.0036, 0.0036, { sx: 1.25, sz: 0.8, n: 14 })), dark, who); stage.add(fuse(...both((s) => ball3(O + s * 0.0024, -0.0062, 0.0026, 0.0009, { n: 8 }))), ebony, who);
    const glow = stage.lamp(turned([[0.0128, -0.0006], [0.0128, 0.0006]], null, 32), [[1, 0.5, 0.12], [0.2, 0.9, 0.9], [1, 0.25, 0.2]][i], g, 0.2).level;
    return { top, who, glow };
  });

  // ── L'œuf du Roc, et l'oiseau perché sur la porte de l'ouest.
  const eggs = stage.group(V(EGG.x, 0.7, 0.0405)), shellLight = uniform(0);
  stage.add(turned(Array.from({ length: 19 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 18; return [0.0104 * Math.cos(a) * (1 - 0.13 * Math.sin(a)), 0.0118 + 0.0136 * Math.sin(a)]; }), null, 36, 0), stage.mat('#f2e4c4', { rough: 0.28, glow: vec3(1, 0.6, 0.2).mul(shellLight).mul(clamp(dot(normalize(normalWorld), vec3(0, 0.3, 0.95)), 0, 1).mul(0.6).add(0.2)) }), eggs);
  stage.add(fuse(...Array.from({ length: 16 }, (_, i) => { const a = i * 2.4, h = 0.004 + ((i * 7) % 16) * 0.0011, r = 0.0104 * Math.sqrt(Math.max(0, 1 - ((h - 0.0118) / 0.0136) ** 2)) * (1 - 0.13 * ((h - 0.0118) / 0.0136)); return ball3(O + r * Math.cos(a), r * Math.sin(a), h, 0.0009 + 0.0004 * (i % 3), { sz: 0.8, n: 8 }); })), paint('#8a6a9a', 0.5), eggs);
  const roc = stage.group(V(X(-0.17), 1.284, 0.0935)); roc.scale.setScalar(1.15);
  stage.add(shape(bird(), [-0.017, -0.02, 0, 0.017, 0.014, 0.064], 0.0012), garnet, roc);
  stage.add(fuse(...both((s) => ball3(O + s * 0.0034, -0.0092, 0.0568, 0.001, { n: 8 })), tube([[O, -0.0092, 0.0558], [O, -0.0148, 0.0537], [O, -0.0168, 0.0492]], (u) => 0.0033 * (1 - u) + 0.0004, { sides: 9, step: 0.001 }), ...[-0.5, 0, 0.5].map((a) => tube([[O, -0.003, 0.06], [O + 0.006 * a, 0.002, 0.068], [O + 0.016 * a, 0.007, 0.0735]], (u) => 0.0009 + 0.0011 * u, { sides: 6, step: 0.0015 })), ...both((s) => fuse(...[-0.5, 0, 0.5].map((a) => tube([[O + s * 0.0055, -0.002, 0.004], [O + s * 0.0055 + 0.004 * a, -0.0075, 0.0012]], 0.0011, { sides: 6 }))))), gold, roc);
  const plume = (n, r, l, spread, c0) => fuse(...Array.from({ length: n }, (_, i) => { const a = c0 + (i / (n - 1) - 0.5) * spread, L = l * (1 - 0.25 * Math.abs(i / (n - 1) - 0.35)); return tube([[O + r * Math.cos(a), 0, r * Math.sin(a)], [O + (r + L * 0.55) * Math.cos(a), 0.0014, (r + L * 0.55) * Math.sin(a)], [O + (r + L) * Math.cos(a - 0.1), 0, (r + L) * Math.sin(a - 0.1)]], (u) => 0.0006 + 0.0024 * Math.sin(Math.PI * Math.min(1, 0.15 + u * 0.88)), { sides: 7, step: 0.003 }).scale(1, 1, 0.45); }));
  const wings = both((s) => { const g = stage.group(new THREE.Vector3(s * 0.0085, 0.036, -0.002), roc), q = stage.group(new THREE.Vector3(), g); if (s < 0) q.rotation.y = Math.PI; stage.add(plume(9, 0.006, 0.04, 1.5, 0.05), turq, q); stage.add(plume(7, 0.004, 0.024, 1.3, 0.15).translate(0, 0, 0.0022), gold, q); stage.add(plume(6, 0.001, 0.0135, 1.3, 0.3).translate(0, 0, 0.004), garnet, q); return g; });
  const tail = stage.group(new THREE.Vector3(0, 0.017, -0.009), roc); stage.add(plume(7, 0.002, 0.05, 1.1, -Math.PI / 2 + 0.2), turq, tail); stage.add(plume(6, 0.002, 0.034, 0.9, -Math.PI / 2 + 0.2).translate(0, 0, 0.0022), gold, tail);

  // ── Le sablier : deux ampoules de verre, le sable descend avec la nuit.
  const G = GLASS, hour = stage.group(V(G.x, G.y, G.z + G.h / 2)), hh = G.h / 2 - 0.0045, curve = (u) => 0.0014 + 0.0136 * Math.sin(Math.PI * Math.min(1, u * 0.93)) ** 0.72;
  const bulbs = (s) => turned(Array.from({ length: 25 }, (_, i) => [curve(i / 24), s * (0.0002 + (i / 24) * hh)]), null, 40, 0);
  for (const s of [-1, 1]) stage.add(bulbs(s), glassMaterial([0.85, 0.95, 1], { alpha: 0.07 }), hour).renderOrder = 7;
  const grain = stage.mat('#e8b85c', { rough: 0.7, glow: vec3(0.5, 0.26, 0.05) }), pile = (from, to) => { const p = Array.from({ length: 15 }, (_, i) => { const u = from + ((to - from) * i) / 14; return [curve(u) * 0.93, u * hh]; }); return new THREE.LatheGeometry([new THREE.Vector2(0, p[0][1]), ...p.map(([r, z]) => new THREE.Vector2(r, z)), new THREE.Vector2(0, p[14][1] + 0.0006)], 36); };
  // Vingt niveaux, taillés d'avance.
  const heaps = [0, 1].map((low) => Array.from({ length: 21 }, (_, i) => { const u = i / 20; if (!i) return null; const g = low ? pile(1 - 0.72 * u, 1).scale(1, -1, 1) : pile(0.02, 0.02 + 0.74 * u); g.computeVertexNormals(); const m = stage.add(g, grain, hour); m.material.side = THREE.DoubleSide; m.visible = false; return m; }));
  const rain = stage.add(new THREE.CylinderGeometry(0.0006, 0.0006, hh * 0.95, 8).translate(0, -hh * 0.48, 0), grain, hour);

  // Dans la descente : le bassin s'ouvre.
  const print = printed(stage, BASIN, 6, pool, ['#0a2a6a', '#ffe08a']), open = hatchway(stage, BASIN, { need: 6, hub: 0.0125, mats: print.mats, rim: brass }), light = markers(stage, [...BEACONS, ...NIGHT]);
  const choose = signs(stage, [[RAMPS.tapis[0][0], 0.628], [LAMP.x, 0.65], [RAMPS.route[0][0], 0.607]]);
  void bone; void box; void cyl; void ivory; void abs; void float;

  return (game, dt) => {
    open(game, dt);
    light(game, dt);
    choose(game, dt);
    print.heat.value = 0.4 + 0.25 * game.panels + 0.12 * Math.sin(stage.time * 2.4);
    const now = stage.time, off = game.tilted ? 0 : 1, k = (v) => 1 - Math.exp(-dt * v), fete = !game.over && (!!game.multi || !!game.mode?.final), P = sheet.attributes.position;

    // Lampe et génie.
    const up = t.lamp.open, rub = Math.exp(-Math.max(0, game.now - (game.rubAt ?? -9)) * 3.2);
    dais.position.y = 0.05 * up * up * (3 - 2 * up);
    lampe.rotation.set(0, 0.16 * Math.sin(now * 0.7), 0.05 * up * Math.sin(now * 1.7) + 0.16 * rub * Math.sin(now * 38));
    const w = game.wish, show = game.over ? 0.5 + 0.5 * Math.sin(now * 0.45) : w ? 1 : game.now < (game.freeAt ?? -9) + 6 ? 1.18 : game.multi?.kind === 'genies' || game.mode?.final ? 0.92 : game.up_ || (game.nested && game.aims().includes('voeu')) ? 0.62 : Math.min(0.5, (game.rubs ?? 0) * 0.16 + (game.size ?? 0) * 0.08);
    const size = stage.ease('genie', show * off, w ? 5 : 2.2);
    spirit.visible = size > 0.06; spirit.scale.setScalar(Math.max(0.01, size)); power.value = Math.min(1, size * 1.7) * (0.85 + 0.35 * (w ? 1 : 0) + 0.08 * Math.sin(now * 3));
    spirit.rotation.y = -lampe.rotation.y + 0.16 * Math.sin(now * 0.8) - 0.22; spirit.position.set(0.0337, 0.0295 + 0.0015 * Math.sin(now * 1.3), 0);
    thread.visible = size < 0.2; wisp.value = off * (0.35 + 0.5 * rub) * (1 - Math.min(1, size * 5)); wick.value = off * (0.3 + 0.9 * size + rub);
    gaze.value = 0.8 + 0.6 * Math.max(0, Math.sin(now * 2.2)) + (w ? 0.8 : 0); jewels.visible = size > 0.25;
    orbs.forEach(({ g, l }, i) => { const got = game.granted?.includes(i), mine = w?.i === i, a = now * 0.5 + (i * TAU) / 3, s = stage.ease(`voeu${i}`, w ? (mine ? 1.75 : got ? 0.001 : 0.8) : got ? 0.65 : 0.001, 8); g.visible = s > 0.03; g.scale.setScalar(s); g.position.set(...(w ? [(i - 1) * 0.029, 0.098 + (mine ? 0.013 : 0) + (i === 1 ? 0.052 : 0), 0.026] : [0.036 * Math.cos(a), 0.092 + 0.004 * Math.sin(a * 2), 0.036 * Math.sin(a)])); g.rotation.y = now * (mine ? 3 : 1); l.value = mine ? 1.2 + 0.5 * Math.sin(now * 9) : 0.4; });
    tiles.level.value = off * (0.42 + 0.6 * rub);

    // Tapis : il respire à quai, il ondule en vol.
    const air = E.ball || E.back > 0 ? 1 : 0, fl = stage.ease('vol', air, 4), sat = E.ball ? 1 : 0;
    rug.position.copy(V(E.x, E.y, E.z + 0.002 + 0.0012 * Math.sin(now * 2)));
    rug.rotation.set(0.05 * fl, 0, 0); rug.rotation.z = -1.35 * E.lean * fl; rug.rotation.y = stage.ease('cap', -0.9 * E.lean, 5) + 0.05 * Math.sin(now * 0.9);
    const h = (x, z) => lift(x, z, now, fl) - 0.0042 * sat * Math.exp(-(x * x + z * z) / 0.00016);
    for (let i = 0; i < P.count; i++) P.setY(i, h(rest[i * 3], rest[i * 3 + 2]));
    P.needsUpdate = true; sheet.computeVertexNormals();
    for (const [m, s, z] of fringe) { m.position.set(s * (RW / 2 + 0.0024), h((s * RW) / 2, z) - 0.0006, z); m.rotation.z = s * (-0.25 + 0.35 * Math.sin(now * 5 + z * 200) * fl); }
    for (const [m, a, b] of corner) { m.position.set((a * RW) / 2, h((a * RW) / 2, (b * RH) / 2) - 0.001, (b * RH) / 2); m.rotation.z = 0.4 * fl * Math.sin(now * 4 + a + b * 2) - E.lean; }
    lights.forEach((q, i) => { const g = E.gates[i], on = E.ball && g.got >= 0 && (!g.got || now * 0 + game.world.time < g.at + 0.35); q.s += ((on ? 1 : 0) - q.s) * k(on ? 7 : 10); q.g.visible = q.s > 0.02; q.g.scale.setScalar(1.35 * q.s * (g.got > 0 ? 1.5 : 1) + 0.001); if (E.ball) q.g.position.copy(V(g.x, g.y, E.height((DOCK.y - g.y) / (DOCK.y - 0.335) * 0.94 + 0.06) + 0.012 + 0.002 * Math.sin(now * 2 + i))); q.g.rotation.y = now * 0.6 + i; q.l.value = off * (0.75 + 0.2 * Math.sin(now * 8 + i) + (g.got > 0 ? 1.5 : 0)); q.k.value = 0.5 + (g.got > 0 ? 1.5 : 0); });

    // Meule : elle roule sans glisser.
    const roll = t.stone.roll, shake = Math.exp(-Math.max(0, game.world.time - t.stone.struck) * 9);
    wheel.position.x = CAVE.x - AXIS - roll * STONE.way + 0.0009 * shake * Math.sin(now * 70); wheel.rotation.z = (roll * STONE.way) / STONE.r;
    seal.value = off * (game.sesame ? 0.8 + 0.4 * Math.sin(now * 6) : 0.12 + 0.28 * (game.word ?? 0) + shake);

    horse.rotation.y = t.horse.angle; const run = Math.min(1, Math.abs(t.horse.omega) / 9); steed.position.y = 0.0022 * run * Math.sin(now * 19); steed.rotation.z = 0.09 * run * Math.cos(now * 19) + 0.015 * Math.sin(now * 1.1);
    astro.rotation.y = t.astro.angle;

    // Jarres.
    lids.forEach((q, i) => { const hot = !game.over && game.thief === i, pop = game.found === i ? Math.max(0, 1 - Math.max(0, game.now - game.foundAt) / 1.3) : 0, r = Math.min(1, pop * 2.4), tick = hot ? Math.max(0, Math.sin(now * 2.3)) ** 6 : 0; q.top.position.set(0, 0.0205 * r + 0.0016 * tick * Math.abs(Math.sin(now * 40)), -0.004 * r); q.top.rotation.set(-0.5 * r, now * 0, 0.07 * tick * Math.sin(now * 40)); q.who.position.y = -0.02 + 0.0265 * r; q.who.visible = r > 0.02; q.who.rotation.y = 0.6 * Math.sin(now * 9) * r; q.glow.value = off * (0.12 + (hot ? 0.75 * (0.6 + 0.4 * Math.sin(now * 5)) : 0) + 1.4 * pop + 1.2 * Math.max(0, t.bumpers[i].fire ?? 0)); });

    // Œuf, Roc.
    const crack = Math.exp(-Math.max(0, game.now - (game.eggAt ?? -9)) * 1.6), want = !game.over && (game.extraLit || game.gear_?.prime > 0 || game.wanted?.('captif')) ? 1 : 0;
    eggs.rotation.set(0.12 * crack * Math.sin(now * 23), 0, 0.03 * want * Math.sin(now * 11) + 0.22 * crack * Math.sin(now * 19)); shellLight.value = off * (0.1 + 0.5 * want * (0.5 + 0.5 * Math.sin(now * 4)) + 1.1 * crack);
    const fly = Math.max(crack, fete ? 0.55 : 0, game.mode?.scene === 'roc' ? 0.5 : 0);
    wings.forEach((g, i) => { const s = i ? 1 : -1; g.rotation.set(0, s * (0.75 - 0.6 * fly), s * (-0.55 + 0.05 * Math.sin(now * 1.2) + fly * (0.75 + 0.55 * Math.sin(now * 11)))); });
    roc.position.y = 0.0935 + 0.014 * fly * (0.6 + 0.4 * Math.sin(now * 11 + 1)); roc.rotation.y = 0.35 * Math.sin(now * 0.5) * (1 - fly); tail.rotation.x = 0.35 - 0.2 * fly * Math.sin(now * 11);

    // Sablier.
    const sand = stage.ease('sable', game.over ? 0.5 + 0.5 * Math.cos(now * 0.2) : game.sand, 3), step = Math.round(sand * 20);
    heaps[0].forEach((m, i) => m && (m.visible = i === step)); heaps[1].forEach((m, i) => m && (m.visible = i === 20 - step)); rain.visible = step > 0 && (game.over || game.sand < 0.999); rain.scale.x = rain.scale.z = 0.8 + 0.3 * Math.sin(now * 40);
    const dawn = Math.exp(-Math.max(0, game.now - (game.lapse ?? -9)) * 1.4); hour.rotation.z = Math.PI * (dawn > 0.02 && dawn < 0.98 ? Math.round(dawn) - dawn : 0) * 0;
    stage.show.words.forEach((l, i) => (l.value = off * (0.4 + (game.sesame ? 0.35 + 0.3 * Math.sin(now * 6 - i) : i < (game.word ?? 0) ? 0.6 : i === game.word ? 0.25 + 0.2 * Math.sin(now * 5) : 0))));
    sky.level.value = off * (0.75 + 1.1 * dawn) + 0.08;
  };
}
