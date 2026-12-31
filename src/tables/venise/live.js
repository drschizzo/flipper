// Pièces mobiles de Venise : gondole et gondolier, masques qui se retournent, Maures à la cloche, lion ailé, noria,
// porte d'eau, Bucentaure, eau haute, feux du Rédempteur.
import * as THREE from 'three/webgpu';
import { Fn, cameraPosition, clamp, dot, exp, float, mix, mx_noise_float, normalize, pmremTexture, positionWorld, pow, reflect, sin, smoothstep, uniform, vec2, vec3, vec4 } from 'three/tsl';
import { AXIS, LANE, LEFT, X } from '../../kit/cabinet.js';
import { beamMaterial, env, glassMaterial } from '../../view/materials.js';
import { V, ball3, box, cyl, fuse, hoop, plate, slab, standing, tube, turned } from '../../view/geo.js';
import { signs } from '../../view/bonus.js';
import { hatchway, markers, printed } from '../../view/window.js';
import { FONT, moon } from './art.js';
import { CLOCK, SHIP, STATUE, lagoon as shore } from './look.js';
import { BRIDGE, FLAP, LION, MOON, QUAY, RAMPS, TIDE, WHEEL } from './plan.js';

const O = AXIS;
const gauss = (x, y, a, b, sx, sy) => Math.exp(-(((x - a) / sx) ** 2) - ((y - b) / sy) ** 2);
/** Visage de papier mâché, de face (+z) : nez, arcades, lèvres. */
function visage(w, h, deep) {
  const R = 18, S = 40, pos = [], idx = [];
  const at = (x, y) => deep * (0.92 * Math.sqrt(Math.max(0, 1 - 0.92 * (x * x + y * y))) + 0.62 * gauss(x, y, 0, -0.08, 0.13, 0.26) + 0.2 * gauss(x, y, 0, 0.36, 0.5, 0.1) - 0.36 * (gauss(x, y, -0.4, 0.14, 0.2, 0.12) + gauss(x, y, 0.4, 0.14, 0.2, 0.12)) + 0.22 * gauss(x, y, 0, -0.5, 0.2, 0.08) - 0.12 * gauss(x, y, 0, -0.51, 0.24, 0.02) + 0.12 * (gauss(x, y, -0.5, -0.2, 0.22, 0.2) + gauss(x, y, 0.5, -0.2, 0.22, 0.2)));
  pos.push(0, 0, at(0, 0));
  for (let i = 1; i <= R; i++) for (let j = 0; j < S; j++) { const a = (j / S) * Math.PI * 2, r = i / R, x = r * Math.cos(a), y = r * Math.sin(a), jaw = 1 - 0.2 * Math.max(0, -y) ** 1.6; pos.push((x * jaw * w) / 2, (y * h) / 2, at(x, y)); }
  for (let j = 0; j < S; j++) { idx.push(0, 1 + j, 1 + ((j + 1) % S)); for (let i = 0; i < R - 1; i++) { const [p, q] = [1 + i * S + j, 1 + i * S + ((j + 1) % S)]; idx.push(p, p + S, q, q, p + S, q + S); } }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2));
  return g;
}
/** Tête de lion, de face (+z) : front, arcades, mufle, gueule ouverte. */
function lionMask(s) {
  const R = 22, S = 48, pos = [], idx = [], g2 = gauss;
  const at = (x, y) => 0.5 * Math.sqrt(Math.max(0, 1 - 0.9 * (x * x + y * y))) + 0.34 * g2(x, y, 0, -0.12, 0.3, 0.3) + 0.26 * g2(x, y, 0, 0.28, 0.17, 0.42) + 0.17 * (g2(x, y, -0.36, 0.33, 0.24, 0.1) + g2(x, y, 0.36, 0.33, 0.24, 0.1)) - 0.24 * (g2(x, y, -0.36, 0.12, 0.17, 0.12) + g2(x, y, 0.36, 0.12, 0.17, 0.12)) + 0.2 * (g2(x, y, -0.2, -0.24, 0.17, 0.14) + g2(x, y, 0.2, -0.24, 0.17, 0.14)) + 0.13 * g2(x, y, 0, -0.03, 0.15, 0.08) - 0.5 * g2(x, y, 0, -0.52, 0.27, 0.13) + 0.24 * g2(x, y, 0, -0.78, 0.26, 0.1) + 0.1 * (g2(x, y, -0.62, -0.1, 0.2, 0.25) + g2(x, y, 0.62, -0.1, 0.2, 0.25));
  pos.push(0, 0, at(0, 0) * s);
  for (let i = 1; i <= R; i++) for (let j = 0; j < S; j++) { const a = (j / S) * Math.PI * 2, r = i / R, x = r * Math.cos(a), y = r * Math.sin(a); pos.push(x * s * 0.92, y * s, at(x, y) * s); }
  for (let j = 0; j < S; j++) { idx.push(0, 1 + j, 1 + ((j + 1) % S)); for (let i = 0; i < R - 1; i++) { const [p, q] = [1 + i * S + j, 1 + i * S + ((j + 1) % S)]; idx.push(p, p + S, q, q, p + S, q + S); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2));
  // Crinière : trois rangs de mèches en flammes.
  const locks = [];
  for (const [n, r0, l, z, w] of [[17, 0.74, 0.62, 0.3, 0.17], [19, 0.86, 0.78, 0.12, 0.19], [15, 0.6, 0.5, 0.46, 0.13]]) for (let i = 0; i < n; i++) { const a = ((i + (w > 0.18 ? 0.5 : 0)) * Math.PI * 2) / n + 0.1, low = Math.sin(a) < -0.55 && w < 0.15; if (low) continue; const p = (q, b) => [O + s * (r0 + l * q) * Math.cos(a + b) * 0.95, -s * (z + 0.12 * Math.sin(q * 3) - 0.3 * q * q), s * (r0 + l * q) * Math.sin(a + b)]; locks.push(tube([p(-0.25, 0), p(0.2, 0.07), p(0.6, 0.02), p(1, -0.16)], (u) => s * w * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, u * 0.8 + 0.2))) * (1 - 0.85 * u ** 2.2), { sides: 9, step: s * 0.12 })); }
  return { face: g, locks: fuse(...locks) };
}
const almond = (x, y, z, w, h) => { const s = new THREE.Shape(); s.moveTo(-w, 0); s.quadraticCurveTo(0, h * 1.5, w, h * 0.15); s.quadraticCurveTo(0, -h, -w, 0); return new THREE.ShapeGeometry(s, 10).translate(x, y, z); };
const plumes = (n, r, l) => Array.from({ length: n }, (_, i) => { const a = (i / (n - 1) - 0.5) * 1.7; return tube([[O + r * Math.sin(a), 0, 0.0115 + r * 0.4 * Math.cos(a)], [O + (r + l * 0.6) * Math.sin(a), 0.0008, 0.0115 + (r * 0.4 + l * 0.75) * Math.cos(a)], [O + (r + l * 1.15) * Math.sin(a * 1.15), -0.0016, 0.0115 + (r * 0.4 + l) * Math.cos(a * 1.25)]], (t) => 0.0004 + 0.0021 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.9)), { sides: 7, step: 0.0012 }); });

/** Masques, cloche, verres. */
export function face(stage, g, s) {
  if (s.mask) {
    const spin = stage.group(new THREE.Vector3(0, 0.0015, 0), g), skin = visage(0.0215, 0.027, 0.0066), hole = stage.mat('#070506', { rough: 0.5 });
    const looks = [[stage.mat('#f3ead6', { rough: 0.22 }), stage.mat(s.mask % 2 ? '#a81c2c' : '#1c7f78', { rough: 0.45 }), stage.mat('#b3202c', { rough: 0.3 })], [stage.mat([0.95, 0.64, 0.22], { metal: true, rough: 0.2 }), stage.mat(s.mask % 2 ? '#1c7f78' : '#a81c2c', { rough: 0.45 }), stage.mat([0.6, 0.3, 0.1], { metal: true, rough: 0.3 })]];
    looks.forEach(([m, feather, lip], i) => {
      const q = stage.group(new THREE.Vector3(), spin);
      q.rotation.y = i * Math.PI;
      const h = stage.group(new THREE.Vector3(0, 0, 0.0008), q);
      stage.add(skin, m, h);
      stage.add(fuse(almond(-0.0042, 0.0019, 0.0056, 0.0027, 0.0016), almond(0.0042, 0.0019, 0.0056, 0.0027, 0.0016).scale(1, 1, 1)), hole, h);
      stage.add(fuse(...[-1, 1].flatMap((s) => [new THREE.TorusGeometry(0.0031, 0.00036, 6, 26).scale(1, 0.62, 1).translate(s * 0.0042, 0.0019, 0.0057), tube([[O + s * 0.0014, -0.0062, 0.0052], [O + s * 0.0046, -0.0062, 0.0062], [O + s * 0.0076, -0.0052, 0.0052]], 0.0004, { sides: 5, step: 0.001 }), new THREE.OctahedronGeometry(0.0013).scale(0.7, 1.3, 0.5).translate(s * 0.0056, -0.0036, 0.0058)])), i ? lip : stage.brass, h);
      stage.add(fuse(ball3(O, -0.0068, -0.0067, 0.0021, { sx: 1.25, sz: 0.55, n: 14 })), lip, h);
      stage.add(fuse(...plumes(7, 0.0042, 0.0085)), feather, h);
      stage.add(fuse(ball3(O, -0.0058, 0.0112, 0.0017, { n: 12 }), ...[-1, 1].map((k) => ball3(O + k * 0.0035, -0.0053, 0.0104, 0.0011, { n: 10 }))), stage.brass, h);
    });
    stage.add(fuse(cyl(O, 0, -0.0145, 0.0016, 0.0016, 0.006, { n: 12 })), stage.brass, g);
    (stage.show.masks ??= [])[s.mask - 1] = { spin, turn: 0, v: 0 };
    return true;
  }
  if (s.name === 'cloche') {
    const w = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]);
    stage.add(slab(w, 0.022, 0.0034).translate(0, -0.002, 0), stage.mat('#1b3f86', { rough: 0.2 }), g);
    const gold = stage.mat([0.95, 0.66, 0.24], { metal: true, rough: 0.2 });
    stage.add(fuse(tube([[O - w / 2 + 0.002, -0.002, -0.0112], [O - w / 2 + 0.002, -0.002, 0.0072], [O + w / 2 - 0.002, -0.002, 0.0072], [O + w / 2 - 0.002, -0.002, -0.0112]], 0.0009, { sides: 7, closed: true }), hoop(O, -0.0021, -0.002, 0.0074, 0.0009, 'y', { n: 32 }), ...Array.from({ length: 12 }, (_, i) => ball3(O + 0.0074 * Math.cos(i * 0.5236), -0.0026, -0.002 + 0.0074 * Math.sin(i * 0.5236), 0.0009, { n: 8 })), ...[-1, 1].map((k) => ball3(O + k * 0.0135, -0.002, -0.002, 0.0026, { sy: 0.5, n: 12 })), tube([[O, -0.0024, -0.002], [O, -0.0024, 0.0035]], 0.0008, { sides: 6 }), tube([[O, -0.0024, -0.002], [O + 0.0036, -0.0024, -0.0008]], 0.0008, { sides: 6 })), gold, g);
    return true;
  }
  if (s.name.startsWith('verre')) {
    const n = Number(s.name.at(-1)) - 1, w = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), c = [[1, 0.14, 0.08], [1, 0.56, 0.1], [0.12, 0.85, 0.4]][n];
    stage.add(slab(w, 0.026, 0.0026), stage.mat('#14100f', { rough: 0.16 }), g);
    stage.add(hoop(O, 0, 0, 0.0099, 0.0011, 'y', { n: 34 }), stage.brass, g).position.z = 0.0016;
    const l = stage.lamp(new THREE.SphereGeometry(0.0092, 28, 18).scale(1, 1, 0.42).translate(0, 0, 0.0014), c, g, 0.16);
    stage.add(new THREE.SphereGeometry(0.0097, 28, 18).scale(1, 1, 0.5).translate(0, 0, 0.0016), glassMaterial([1, 1, 1], { alpha: 0.05 }), g).renderOrder = 7;
    (stage.show.glass ??= [])[n] = l.level;
    return true;
  }
  return false;
}

/** Ciel du fond : nuit bleue sur la lagune, nuées, lune basse. */
function heaven(c, W, H) {
  const s = c.createLinearGradient(0, 0, 0, H);
  for (const [t, k] of [[0, '#071126'], [0.4, '#13305a'], [0.68, '#3f4a78'], [0.85, '#b06a5c'], [1, '#f2b070']]) s.addColorStop(t, k);
  c.fillStyle = s; c.fillRect(0, 0, W, H);
  let q = 17; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(255,244,220,${0.25 + 0.6 * r()})`; c.beginPath(); c.arc(r() * W, r() * H * 0.55, 0.5 + 1.3 * r() ** 4, 0, 7); c.fill(); }
  const mx = W * 0.4, my = H * 0.3, g = c.createRadialGradient(mx, my, 0, mx, my, H * 0.75);
  for (const [t, k] of [[0, 'rgba(255,240,196,.75)'], [0.14, 'rgba(255,226,160,.3)'], [1, 'rgba(255,220,150,0)']]) g.addColorStop(t, k);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#fff4d2'; c.beginPath(); c.arc(mx, my, H * 0.075, 0, 7); c.fill();
  // Nuées en longues touches.
  for (let i = 0; i < 900; i++) { const y = H * (0.28 + 0.6 * r()), x = r() * W, l = W * (0.02 + 0.09 * r()), band = Math.sin(y * 0.045 + Math.sin(x * 0.004) * 1.7); if (band < 0.1) continue; const low = y / H; c.strokeStyle = low > 0.62 ? `rgba(${250},${170 + 40 * r() | 0},${120 + 40 * r() | 0},.13)` : `rgba(${120 + 80 * low | 0},${140 + 40 * r() | 0},190,.1)`; c.lineWidth = 2 + 7 * r(); c.lineCap = 'round'; c.beginPath(); c.moveTo(x - l / 2, y); c.quadraticCurveTo(x, y - 5 * r(), x + l / 2, y + 2); c.stroke(); }
}

/** Eau : reflets de la salle sur une onde ; `edge` : jusqu'où elle descend (y de la table), `level` 0..1. */
function waterMaterial(time, edge, level, tone = [0.012, 0.12, 0.105]) {
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
  m.outputNode = Fn(() => {
    const p = vec2(positionWorld.x, positionWorld.z).toVar(), t = time;
    const h = (q) => sin(q.x.mul(61).add(t.mul(1.7))).mul(sin(q.y.mul(83).sub(t.mul(2.1)))).mul(0.5).add(mx_noise_float(vec3(q.mul(46), t.mul(0.55))).mul(0.9)).add(mx_noise_float(vec3(q.mul(120), t.mul(0.9))).mul(0.4));
    const e = 0.0016, a = h(p).toVar();
    const n = normalize(vec3(a.sub(h(p.add(vec2(e, 0)))).mul(1.5), 1, a.sub(h(p.add(vec2(0, e)))).mul(1.5))).toVar();
    const v = normalize(cameraPosition.sub(positionWorld)).toVar(), nv = clamp(dot(n, v), 0.02, 1);
    const f = float(0.04).add(pow(nv.oneMinus(), 5).mul(0.96));
    const sky = pmremTexture(env.texture, reflect(v.negate(), n), float(0.06)).rgb.min(7);
    const y = p.y.negate(), rim = edge.add(mx_noise_float(vec3(p.x.mul(16), t.mul(0.3), 3)).mul(0.028)).add(sin(p.x.mul(40).add(t)).mul(0.004));
    const inside = smoothstep(0, 0.012, y.sub(rim)).toVar();
    const foam = exp(y.sub(rim).sub(0.007).abs().mul(-230)).mul(mx_noise_float(vec3(p.mul(260), t)).mul(0.6).add(0.75)).mul(inside);
    const depth = smoothstep(0, 0.2, y.sub(rim)).toVar();
    const web = pow(mx_noise_float(vec3(p.mul(74), t.mul(0.5))).abs().oneMinus(), 14).mul(pow(mx_noise_float(vec3(p.mul(31).add(5), t.mul(0.35))).abs().oneMinus(), 3)).toVar();
    const body = vec3(...tone).mul(a.mul(0.7).add(1)).add(vec3(0.16, 0.42, 0.34).mul(web).mul(0.55)).add(vec3(0.5, 0.62, 0.55).mul(foam));
    const al = clamp(mix(float(0.14), float(0.34), depth).add(f).add(web.mul(0.22)).add(foam.mul(0.6)), 0, 0.94).mul(inside).mul(smoothstep(0.02, 0.2, level));
    return vec4(body.add(sky.mul(f)).mul(1), al);
  })();
  return m;
}

/** Coque de gondole : sections le long de +y, proue vers le fond ; `t` −1 (poupe) à 1 (proue). */
function hull() {
  const N = 44, M = 14, len = 0.092, pos = [], idx = [], rim = [[], []], inner = [];
  const half = (t) => 0.0158 * (1 - Math.abs(t) ** 2.5) ** 0.8 + 0.0006, keel = (t) => 0.0012 + (t > 0 ? 0.018 * t ** 4 : 0.009 * t ** 4), sheer = (t) => 0.0098 + (t > 0 ? 0.02 * t ** 3.2 : 0.0125 * Math.abs(t) ** 3);
  for (let i = 0; i <= N; i++) {
    const t = -1 + (2 * i) / N, y = 0.0215 + (t * len) / 2, b = half(t), k = keel(t), s = sheer(t);
    for (let j = 0; j <= M; j++) { const a = (j / M) * Math.PI, x = -b * Math.cos(a) * (0.86 + 0.14 * Math.abs(Math.cos(a))); pos.push(x, k + (s - k) * Math.abs(Math.cos(a)) ** 1.7, -y); }
    rim[0].push([O - b, y, s]); rim[1].push([O + b, y, s]);
    if (t > -0.6 && t < 0.6) inner.push([t, b, y]);
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const p = i * (M + 1) + j, q = p + M + 1; idx.push(p, q, p + 1, q, q + 1, p + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2));
  const floor = plate([...inner.map(([, b, y]) => [O + b * 0.62, y]), ...[...inner].reverse().map(([, b, y]) => [O - b * 0.62, y])], 0.0062, 0.001, { bevel: 0.0002 });
  const deck = (a, b) => { const l = Array.from({ length: 9 }, (_, i) => a + ((b - a) * i) / 8), y = (t) => 0.0215 + (t * len) / 2, p2 = [], id = []; l.forEach((t) => p2.push(-half(t), sheer(t), -y(t), 0, sheer(t) + 0.0012, -y(t), half(t), sheer(t), -y(t))); for (let i = 0; i < 8; i++) for (const o of [0, 1]) { const p = i * 3 + o; id.push(p, p + 1, p + 3, p + 1, p + 4, p + 3); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p2, 3)); q.setIndex(id); q.computeVertexNormals(); q.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((p2.length / 3) * 2).fill(0), 2)); return q; };
  return { shell: g, rim, floor, decks: [deck(0.42, 1), deck(-1, -0.72)] };
}
/** Petit bonhomme, debout sur z = 0, face à −y : habits, peau, ceinture, chapeau. */
const sailor = (k = 1) => ({
  legs: fuse(...[-1, 1].map((s) => tube([[O + s * 0.0021 * k, 0, 0], [O + s * 0.0019 * k, 0, 0.011 * k]], 0.0019 * k, { sides: 10 }))),
  coat: fuse(turned([[0.0036 * k, 0.0105 * k], [0.0033 * k, 0.0135 * k], [0.0046 * k, 0.0205 * k], [0.0026 * k, 0.0232 * k], [0, 0.0235 * k]], null, 20)),
  sash: fuse(turned([[0.0037 * k, 0.0118 * k], [0.0038 * k, 0.0138 * k]], null, 20), tube([[O + 0.0036 * k, -0.001 * k, 0.013 * k], [O + 0.0046 * k, -0.0014 * k, 0.0075 * k]], 0.0009 * k, { sides: 6 })),
  head: fuse(ball3(O, 0, 0.0262 * k, 0.003 * k, { sz: 1.12, n: 18 }), ball3(O, -0.003 * k, 0.026 * k, 0.0007 * k, { n: 8 })),
  hat: fuse(turned([[0.0058 * k, 0.028 * k], [0.006 * k, 0.0285 * k], [0.0033 * k, 0.029 * k], [0.0031 * k, 0.0316 * k], [0, 0.0319 * k]], null, 26)),
});

const BEACONS = [['orbite-g', 0.034, 0.672], ['rialto', RAMPS.rialto[0][0], 0.634], ['canal', QUAY.x, 0.672, 0.026], ['soupirs', RAMPS.soupirs[0][0], 0.634], ['lion', LION.x, 0.628, 0.026], ['orbite-d', 0.5265, 0.672]];
const NIGHT = [['masque', X(-0.088), 0.66, 0, 0.034], ['masque', X(0.018), 0.66, 0, 0.034], ['cloche', X(0.074), 0.655, 0, 0.012], ['captif', X(-0.195), 0.66, 0, 0.018], ['verre', 0.029, 0.495, 0, 0.012], ['gondole', QUAY.x, 0.672, 0.026], ['tourniquet', 0.034, 0.72], ['tourniquet', 0.5265, 0.745]];
export function live(stage) {
  const t = stage.table, { steel, brass, dark } = stage;
  const paint = (c, rough = 0.18) => stage.mat(c, { rough }), metal = (c, rough = 0.22) => stage.mat(c, { metal: true, rough });
  const gold = metal([0.95, 0.66, 0.24], 0.2), lacquer = paint('#0d0b0d', 0.1), red = paint('#a81c28', 0.3), bronze = metal([0.46, 0.27, 0.15], 0.32), linen = paint('#f0e8d8', 0.5), skin = paint('#d9a07c', 0.5), white = paint('#efe6d2', 0.35);

  const w = LANE.right - LEFT - 0.004, sky = stage.panel(w, 0.25, heaven, { px: 1400, level: 0.75 });
  sky.mesh.position.copy(V(LEFT + 0.002 + w / 2, 1.4325, 0.161));

  // La gondole et son gondolier.
  const craft = stage.group(V(QUAY.x, QUAY.y, 0)), H = hull();
  stage.add(H.shell, lacquer, craft); H.shell && (craft.children[0].material.side = THREE.DoubleSide);
  stage.add(fuse(...H.decks), lacquer, craft);
  stage.add(H.floor, red, craft);
  stage.add(fuse(...H.rim.map((r) => tube(r, 0.0008, { sides: 7 }))), gold, craft);
  // Fer de proue : six dents, une pour chaque quartier.
  stage.add(fuse(tube([[O, 0.0645, 0.022], [O, 0.0705, 0.0325], [O, 0.0722, 0.0405], [O, 0.0695, 0.0455], [O, 0.0655, 0.0462]], (u) => 0.0017 - 0.0004 * u, { sides: 9, step: 0.0015 }), ...Array.from({ length: 6 }, (_, i) => box(O - 0.0007, 0.0715, 0.0245 + i * 0.0026, O + 0.0007, 0.0795 - i * 0.0003, 0.0258 + i * 0.0026))), steel, craft);
  stage.add(fuse(ball3(O - 0.0118, 0.012, 0.0125, 0.0018, { n: 10 }), ball3(O + 0.0118, 0.012, 0.0125, 0.0018, { n: 10 }), tube([[O - 0.0118, 0.012, 0.009], [O - 0.0118, 0.012, 0.0165]], 0.0007, { sides: 6 }), tube([[O + 0.0118, 0.012, 0.009], [O + 0.0118, 0.012, 0.0165]], 0.0007, { sides: 6 })), gold, craft);
  const man = stage.group(new THREE.Vector3(0, 0.0165, -0.043), craft), who = sailor(1.28);
  stage.add(who.legs, dark, man); stage.add(who.coat, linen, man); stage.add(who.sash, red, man); stage.add(who.head, skin, man); stage.add(who.hat, paint('#e2c27a', 0.6), man);
  stage.add(turned([[0.0043, 0.0366], [0.0044, 0.0384]], null, 26), red, man);
  const oar = stage.group(new THREE.Vector3(0.0062, 0.0225, 0.001), man);
  stage.add(fuse(tube([[O, 0.004, 0.0105], [O + 0.0062, 0.016, -0.0325]], 0.001, { sides: 7 }), box(O + 0.0046, 0.0145, -0.04, O + 0.0072, 0.0172, -0.026)), paint('#8a5a30', 0.4), oar);
  const arms = [-1, 1].map((s) => stage.add(tube([[O + s * 0.0055, 0, 0.0245], [O + s * 0.0065 + 0.002, -0.003, 0.0205], [O + 0.0062, -0.0035, 0.0225 + s * 0.003]], 0.0014, { sides: 8 }), linen, man)); void arms;
  // Lanterne : allumée quand un passager attend ; sa couleur dit le canal.
  stage.add(fuse(tube([[O - 0.009, 0.05, 0.015], [O - 0.009, 0.05, 0.031]], 0.0009, { sides: 6 }), turned([[0.0036, 0.0385], [0.0014, 0.0412], [0, 0.0412]], [O - 0.009, 0.05, 0], 6)), brass, craft);
  const lamps = [[1, 0.42, 0.08], [0.12, 0.5, 1]].map((c) => stage.lamp(turned([[0.0022, 0.031], [0.0036, 0.0385]], [O - 0.009, 0.05, 0], 6), c, craft, 0.2));

  // La porte d'eau, entre les deux quais.
  const [g0, g1] = QUAY.gate, sluice = stage.group(V((g0[0] + g1[0]) / 2, (g0[1] + g1[1]) / 2, 0));
  sluice.rotation.y = Math.atan2(g1[1] - g0[1], g1[0] - g0[0]);
  const wide = Math.hypot(g1[0] - g0[0], g1[1] - g0[1]);
  for (const s of [-1, 1]) { stage.add(slab(wide / 2 - 0.001, 0.025, 0.0034).translate((s * wide) / 4, 0.0125, 0), paint('#1f5a50', 0.35), sluice); stage.add(fuse(box(O + (s > 0 ? 0.0015 : -wide / 2 + 0.0015), -0.0024, 0.006, O + (s > 0 ? wide / 2 - 0.0015 : -0.0015), -0.0016, 0.0085), box(O + (s > 0 ? 0.0015 : -wide / 2 + 0.0015), -0.0024, 0.017, O + (s > 0 ? wide / 2 - 0.0015 : -0.0015), -0.0016, 0.0195), hoop(O + s * 0.006, -0.0032, 0.0135, 0.0022, 0.0006, 'y', { n: 16 })), brass, sluice); }

  // Noria : quatre palettes de bois peint, moyeu d'or.
  const noria = stage.group(V(WHEEL.x, WHEEL.y, 0));
  stage.add(fuse(...[0, 1, 2, 3].map((i) => { const a = (i * Math.PI) / 2, c = Math.cos(a), s = Math.sin(a); return fuse(tube([[O + 0.005 * c, 0.005 * s, 0.026], [O + WHEEL.length * c, WHEEL.length * s, 0.026]], 0.0016, { sides: 8 }), tube([[O + 0.005 * c, 0.005 * s, 0.009], [O + WHEEL.length * c, WHEEL.length * s, 0.009]], 0.0016, { sides: 8 })); })), brass, noria);
  for (let i = 0; i < 4; i++) stage.add(slab(0.0165, 0.021, 0.0022).translate(0.0195, 0.0175, 0), i % 2 ? paint('#f1e4c4', 0.3) : paint('#a81c28', 0.3), noria).rotation.y = (i * Math.PI) / 2;
  stage.add(turned([[0.0068, 0.001], [0.0068, 0.028], [0.0085, 0.0295], [0.0085, 0.032], [0.004, 0.0345], [0.0022, 0.0385], [0, 0.039]], null, 30), gold, noria);

  // Clapet du bassin : une lame de laiton sur son axe.
  const [f0, f1] = FLAP, flap = stage.group(V(...f0)), fl = Math.hypot(f1[0] - f0[0], f1[1] - f0[1]);
  flap.rotation.y = Math.atan2(f1[1] - f0[1], f1[0] - f0[0]);
  stage.add(fuse(slab(fl - 0.004, 0.026, 0.0014).translate(fl / 2, 0.0165, 0), cyl(O + 0.0015, 0, 0.018, 0.0016, 0.0016, 0.034, { n: 12 })), brass, flap);
  let swing = 0;

  // Tour de l'Horloge : cadran d'or et d'émail, deux Maures de bronze, la grande cloche.
  const c = CLOCK, dial = stage.panel(0.05, 0.05, (q, W) => {
    const m = W / 2; q.fillStyle = '#e4dac4'; q.fillRect(0, 0, W, W);
    for (const [r, k] of [[0.49, '#c9963c'], [0.465, '#123a7c'], [0.375, '#d9a441'], [0.36, '#0e2f68'], [0.17, '#d9a441'], [0.155, '#154a94']]) { q.fillStyle = k; q.beginPath(); q.arc(m, m, r * W, 0, 7); q.fill(); }
    q.fillStyle = '#ffe2a0'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = `bold ${W * 0.07}px ${FONT}`;
    ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((s, i) => { const a = (i * Math.PI) / 6; q.save(); q.translate(m + 0.42 * W * Math.sin(a), m - 0.42 * W * Math.cos(a)); q.rotate(a); q.fillText(s, 0, 0); q.restore(); });
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6 + 0.26, x = m + 0.262 * W * Math.sin(a), y = m - 0.262 * W * Math.cos(a); q.beginPath(); for (let j = 0; j < 16; j++) { const b = (j * Math.PI) / 8, r = (j % 2 ? 0.012 : 0.034) * W; q.lineTo(x + r * Math.cos(b), y + r * Math.sin(b)); } q.fill(); }
    for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8; q.strokeStyle = '#ffd888'; q.lineWidth = W * 0.008; q.beginPath(); q.moveTo(m, m); q.lineTo(m + 0.13 * W * Math.cos(a), m + 0.13 * W * Math.sin(a)); q.stroke(); }
  }, { px: 512, level: 0.75 });
  dial.mesh.position.copy(V(c.x, c.y - 0.003, c.z + 0.0845));
  stage.add(hoop(c.x, c.y - 0.003, c.z + 0.0845, 0.0246, 0.0019, 'y', { n: 56 }), gold);
  stage.add(fuse(...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => box(c.x + sx * 0.0235 - 0.0022, c.y - 0.0036, c.z + 0.0845 + sz * 0.0235 - 0.0022, c.x + sx * 0.0235 + 0.0022, c.y - 0.0028, c.z + 0.0845 + sz * 0.0235 + 0.0022)))), white);
  const hand = stage.group(V(c.x, c.y - 0.0052, c.z + 0.0845));
  stage.add(fuse(tube([[O, 0, -0.005], [O, 0, 0.0185]], (u) => 0.0011 - 0.0005 * u, { sides: 7, step: 0.003 }), ball3(O, -0.0004, 0.0125, 0.0025, { sy: 0.4, n: 14 }), ball3(O, 0, 0, 0.0021, { n: 12 })), gold, hand);
  const top = c.z + 0.174, bell = stage.group(V(c.x, c.y + 0.012, top + 0.0355));
  stage.add(turned([[0.0148, -0.0265], [0.0142, -0.0235], [0.0108, -0.0165], [0.0094, -0.006], [0.0066, -0.001], [0, 0]], null, 44), metal([0.7, 0.46, 0.2], 0.22), bell);
  stage.add(fuse(hoop(O, 0, -0.0238, 0.0143, 0.0009, 'z', { n: 44 }), hoop(O, 0, -0.0085, 0.0099, 0.0007, 'z', { n: 40 })), gold, bell);
  stage.add(fuse(tube([[c.x - 0.0215, c.y + 0.02, top], [c.x - 0.0215, c.y + 0.02, top + 0.034], [c.x, c.y + 0.02, top + 0.043], [c.x + 0.0215, c.y + 0.02, top + 0.034], [c.x + 0.0215, c.y + 0.02, top]], 0.0013, { sides: 8, step: 0.004 }), tube([[c.x, c.y + 0.02, top + 0.0425], [c.x, c.y + 0.012, top + 0.0355]], 0.0013, { sides: 8 })), dark);
  const moors = [-1, 1].map((s) => {
    const m = stage.group(V(c.x + s * 0.0255, c.y + 0.008, top)), q = sailor(1.3);
    stage.add(fuse(q.legs, q.coat, q.head, turned([[0.0053, 0.0152], [0.0066, 0.0112]], null, 18), hoop(O, 0, 0.0362, 0.0036, 0.0011, 'z', { n: 20 })), bronze, m);
    const h = stage.group(new THREE.Vector3(0, 0.0245, 0), m);
    stage.add(fuse(...[-1, 1].map((k) => tube([[O + k * 0.0052, 0, 0.0045], [O - s * 0.0045, -0.0042, 0.001]], 0.0015, { sides: 8 })), tube([[O + s * 0.001, -0.0042, -0.004], [O - s * 0.011, -0.0042, 0.012]], 0.0009, { sides: 7 }), cyl(O - s * 0.0115, -0.0042, 0.0128, 0.0026, 0.0026, 0.007, { axis: 'x', n: 14 })), bronze, h);
    return { m, h, s };
  });
  // La cloche du quai, qu'on voit tinter sous le nez de la bille.
  const small = stage.group(V(X(0.0765), 0.742, 0.082));
  stage.add(turned([[0.0124, -0.0205], [0.0118, -0.018], [0.0088, -0.0125], [0.0078, -0.0045], [0.0052, -0.0006], [0, 0]], null, 40), metal([0.78, 0.5, 0.22], 0.2), small);
  stage.add(fuse(hoop(O, 0, -0.0182, 0.0119, 0.0008, 'z', { n: 40 }), ball3(O, 0, -0.0215, 0.0026, { n: 12 })), gold, small);
  stage.add(fuse(...[-1, 1].map((s) => tube([[X(0.0765) + s * 0.0165, 0.742, 0.0445], [X(0.0765) + s * 0.0165, 0.742, 0.08], [X(0.0765) + s * 0.009, 0.742, 0.0868], [X(0.0765), 0.742, 0.0875]], 0.0015, { sides: 8 })), ball3(X(0.0765), 0.742, 0.0895, 0.0025, { n: 12 }), tube([[X(0.0765), 0.742, 0.0875], [X(0.0765), 0.742, 0.081]], 0.0012, { sides: 7 })), brass);

  // Le lion ailé, sur sa colonne ; sous lui, la bouche de pierre qui avale les lettres.
  const S = STATUE, beast = stage.group(V(S.x, S.y + 0.012, S.z)), body = gold;
  beast.rotation.y = -0.5; beast.scale.setScalar(1.12);
  stage.add(fuse(ball3(O, 0, 0.0125, 0.0058, { sx: 1.75, sz: 0.95, n: 24 }), ball3(O - 0.0078, 0, 0.0145, 0.0062, { sx: 0.95, sz: 1.1, n: 22 }), ...[[-0.0085, -0.0032], [-0.0075, 0.0032], [0.0078, -0.0032], [0.0085, 0.0032]].map(([x, y]) => tube([[O + x, y, 0.0125], [O + x * 1.02, y, 0.006], [O + x * 1.03 - 0.0012, y, 0.0012]], (u) => 0.0027 - 0.0009 * u, { sides: 10, step: 0.002 })), ...[[-0.0105, -0.0032], [-0.0095, 0.0032], [0.0062, -0.0032], [0.0069, 0.0032]].map(([x, y]) => ball3(O + x, y, 0.0014, 0.0022, { sx: 1.3, sz: 0.7, n: 12 })), tube([[O + 0.0095, 0, 0.014], [O + 0.0155, 0, 0.0125], [O + 0.018, 0.001, 0.0175], [O + 0.0165, 0.001, 0.0225]], 0.0011, { sides: 8, step: 0.0015 }), ball3(O + 0.0163, 0.001, 0.0235, 0.0021, { n: 12 })), body, beast);
  const muzzle = stage.group(new THREE.Vector3(-0.0118, 0.0195, 0), beast);
  const small2 = lionMask(0.0056), snout = stage.group(new THREE.Vector3(), muzzle); snout.rotation.y = -Math.PI / 2;
  stage.add(small2.face, body, snout); stage.add(small2.locks, body, snout);
  const eyes = stage.lamp(fuse(...[-1, 1].map((q) => ball3(O - 0.0031, q * 0.0019, 0.0008, 0.0006, { n: 8 }))), [1, 0.4, 0.1], muzzle, 0.2).level;
  const feather = standing([[O, 0], [O - 0.001, 0.0085], [O + 0.0035, 0.0175], [O + 0.0125, 0.0235], [O + 0.025, 0.0245], [O + 0.0225, 0.0205], [O + 0.0245, 0.0185], [O + 0.0205, 0.0155], [O + 0.0218, 0.0132], [O + 0.0172, 0.0108], [O + 0.0178, 0.0082], [O + 0.0128, 0.0062], [O + 0.0122, 0.0036], [O + 0.0075, 0.0004]], -0.0007, 0.0014, { bevel: 0.0004 });
  const ribs = fuse(...Array.from({ length: 5 }, (_, i) => tube([[O + 0.003 + i * 0.0005, -0.0009, 0.005 + i * 0.003], [O + 0.012 + i * 0.002, -0.0009, 0.0068 + i * 0.0038]], 0.0006, { sides: 5 })));
  const wings = [-1, 1].map((q) => { const m = stage.group(new THREE.Vector3(-0.0045, 0.0165, -q * 0.0046), beast); stage.add(feather, body, m); stage.add(ribs, body, m); stage.add(ribs, body, m).position.z = -0.0018; return m; });
  const maw = stage.group(V(LION.x, 0.6805, 0.0395));
  const head = lionMask(0.0128);
  stage.add(head.face, gold, maw); stage.add(head.locks, gold, maw);
  const glare = stage.lamp(fuse(...[-1, 1].map((q) => ball3(O + q * 0.0043, -0.0072, 0.0016, 0.0009, { sx: 1.3, sy: 0.7, n: 10 }))), [1, 0.36, 0.08], maw, 0.3).level;
  const throat = stage.lamp(fuse(ball3(O, -0.0022, -0.0066, 0.0031, { sx: 1.1, sy: 0.6, sz: 0.55, n: 18 })), [1, 0.2, 0.05], maw, 0.2).level;

  // Le Bucentaure : galère d'or du Doge, à l'ancre dans la lagune ; elle prend le large les soirs de fête.
  const B = SHIP, galley = stage.group(V(B.x, B.y, B.z)), side = (y0, z0, z1) => standing([[O - 0.062, z1 + 0.012], [O - 0.058, z0 + 0.007], [O - 0.045, z0], [O + 0.044, z0], [O + 0.06, z0 + 0.009], [O + 0.076, z1 + 0.004], [O + 0.058, z1], [O - 0.034, z1], [O - 0.045, z1 + 0.005]], y0, 0.0022, { bevel: 0.0005 });
  stage.add(fuse(side(-0.0135, 0, 0.0135), side(0.0113, 0, 0.0135), box(O - 0.046, -0.0125, 0.001, O + 0.046, 0.0125, 0.0115)), red, galley);
  stage.add(fuse(...[-0.0142, 0.0142].flatMap((y) => [tube([[O - 0.058, y, 0.0085], [O - 0.045, y, 0.0022], [O + 0.044, y, 0.0022], [O + 0.06, y, 0.0105]], 0.0009, { sides: 7, step: 0.004 }), tube([[O - 0.061, y, 0.0255], [O - 0.045, y, 0.0188], [O - 0.034, y, 0.0138], [O + 0.058, y, 0.0138], [O + 0.076, y, 0.0178]], 0.0011, { sides: 7, step: 0.004 }), ...Array.from({ length: 13 }, (_, i) => ball3(O - 0.036 + i * 0.0066, y, 0.0085, 0.0021, { sy: 0.5, n: 10 }))]), tube([[O + 0.072, 0, 0.0165], [O + 0.09, 0, 0.0215], [O + 0.1, 0, 0.026]], 0.0011, { sides: 7 }), ball3(O + 0.078, 0, 0.0215, 0.0036, { n: 14 })), gold, galley);
  stage.add(fuse(...Array.from({ length: 9 }, (_, i) => [-0.0118, 0.0118].map((y) => tube([[O - 0.036 + i * 0.0096, y, 0.0135], [O - 0.036 + i * 0.0096, y, 0.0275]], 0.0009, { sides: 7 }))).flat()), gold, galley);
  stage.add(fuse(...Array.from({ length: 11 }, (_, i) => { const a = Math.PI - (i * Math.PI) / 10; return tube([[O - 0.04, 0.0134 * Math.cos(a), 0.0275 + 0.0072 * Math.sin(a)], [O + 0.045, 0.0134 * Math.cos(a), 0.0275 + 0.0072 * Math.sin(a)]], 0.0023, { sides: 6 }); })), red, galley);
  stage.add(fuse(...[-0.04, -0.012, 0.016, 0.045].map((x) => tube(Array.from({ length: 13 }, (_, i) => { const a = Math.PI - (i * Math.PI) / 12; return [O + x, 0.0156 * Math.cos(a), 0.0275 + 0.0094 * Math.sin(a)]; }), 0.0009, { sides: 6 }))), gold, galley);
  const cabin = stage.lamp(box(O - 0.036, -0.0095, 0.0145, O + 0.041, 0.0095, 0.0265), [1, 0.5, 0.14], galley, 0.25).level;
  const oars = Array.from({ length: 11 }, (_, i) => { const m = stage.group(new THREE.Vector3(-0.036 + i * 0.0079, 0.0075, 0.0138), galley); stage.add(tube([[O, 0.002, 0.0006], [O + 0.0012, -0.0195, -0.0105]], 0.0009, { sides: 6 }), paint('#d8b070', 0.4), m); return m; });
  const flag = stage.group(new THREE.Vector3(-0.05, 0.018, 0), galley);
  stage.add(tube([[O, 0, 0], [O, 0, 0.032]], 0.0009, { sides: 6 }), gold, flag);
  const cloth = stage.add(new THREE.PlaneGeometry(0.019, 0.0115, 12, 1).translate(-0.0098, 0.0255, 0), red, flag); cloth.material.side = THREE.DoubleSide;
  const calm = cloth.geometry.attributes.position.array.slice();

  // La lagune du fond, puis l'eau haute sur le plateau.
  const always = uniform(1), none = uniform(-9);
  const lagoon = stage.add(shore(0.0405), waterMaterial(stage.uTime, none, always, [0.014, 0.1, 0.115]));
  lagoon.renderOrder = 1;
  const edge = uniform(TIDE.low), level = uniform(0);
  const flood = stage.add(new THREE.PlaneGeometry(0.541, 0.93).rotateX(-Math.PI / 2).translate(LEFT + 0.2715 - AXIS, 0.0072, -0.745), waterMaterial(stage.uTime, edge, level));
  flood.renderOrder = 4;

  // Feux d'artifice, au-dessus de la place.
  const burst = Array.from({ length: 4 }, (_, i) => {
    const m = stage.group(V(X([-0.17, 0.06, 0.2, -0.05][i]), 1.422, [0.225, 0.262, 0.245, 0.27][i])), k = uniform(0);
    const c = [[1, 0.7, 0.2], [1, 0.2, 0.25], [0.3, 0.9, 0.6], [0.9, 0.8, 1]][i], rays = [];
    for (let j = 0; j < 22; j++) { const a = (j * Math.PI * 2) / 22, q = j % 2 ? 0.7 : 1; rays.push(tube([[O + 0.35 * q * Math.cos(a), 0, 0.35 * q * Math.sin(a)], [O + q * Math.cos(a), 0, q * Math.sin(a)]], (u) => 0.008 + 0.034 * u ** 3, { sides: 5, step: 0.09 })); }
    stage.add(fuse(...rays), beamMaterial(k, c.map((v) => v * 3)), m).renderOrder = 6;
    return { m, k, from: -9 - i, i };
  });

  // Dans la descente : la lune du bassin s'ouvre.
  const night = (d) => moon(d);
  const print = printed(stage, MOON, 6, night, ['#0a2a4a', '#ffe08a']), open = hatchway(stage, MOON, { need: 6, hub: 0.0125, mats: print.mats, rim: brass }), light = markers(stage, [...BEACONS, ...NIGHT]);
  const choose = signs(stage, [[RAMPS.rialto[0][0], 0.607], [QUAY.x, 0.607], [LION.x - 0.012, 0.607]]);
  let turn = 0;

  return (game, dt) => {
    open(game, dt);
    light(game, dt);
    choose(game, dt);
    print.heat.value = 0.4 + 0.25 * game.panels + 0.12 * Math.sin(stage.time * 2.4);
    const now = stage.time, off = game.tilted ? 0 : 1, k = (v) => 1 - Math.exp(-dt * v), E = t.engine, { boat, tide } = t, fete = !game.over && (!!game.multi || !!game.mode?.final);
    // Gondole : elle suit son canal, roule, et le gondolier rame.
    const [x, y] = boat.at(), [x1, y1] = boat.at(Math.min(1, boat.s + 0.03)), [x0, y0] = boat.at(Math.max(0, boat.s - 0.03)), busy = !boat.home, lift = 0.0035 * tide.level;
    craft.position.copy(V(x, y, 0.0004 + lift + 0.0005 * Math.sin(now * 1.9)));
    const want = Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2;
    craft.rotation.set(0.012 * Math.sin(now * 1.3), craft.rotation.y + Math.atan2(Math.sin(want - craft.rotation.y), Math.cos(want - craft.rotation.y)) * k(9), 0.035 * Math.sin(now * 1.7) + (busy ? 0.03 * Math.sin(now * 5) : 0));
    const row = busy && (!boat.ball || boat.clock <= 0) ? 1 : 0.12;
    oar.rotation.set(0.42 * row * Math.sin(now * 5), 0, 0.12 * row * Math.cos(now * 5));
    man.rotation.set(0.14 * row * Math.sin(now * 5 + 0.5), stage.ease('regard', boat.ball ? 0 : 0.4 * Math.sin(now * 0.7), 3), 0);
    const wish = E.out ? E.wish : -1;
    lamps.forEach((l, i) => { l.mesh.visible = wish < 0 ? i === 0 : i === wish; l.level.value = off * (wish < 0 ? 0.3 : 0.9 + 0.5 * Math.sin(now * 7)); });
    sluice.position.y = -0.0262 * (1 - t.vanne.rise);
    noria.rotation.y = t.noria.angle;
    const near = game.world.balls.some((b) => !b.held && b.z < 0.04 && Math.hypot(b.x - (f0[0] + f1[0]) / 2, b.y - (f0[1] + f1[1]) / 2) < 0.042 && b.vy > 0);
    swing += ((near ? 0.75 : 0) - swing) * k(near ? 30 : 9);
    flap.rotation.y = Math.atan2(f1[1] - f0[1], f1[0] - f0[0]) + swing;
    // Masques : un ressort les retourne.
    stage.show.masks.forEach((m, i) => {
      const goal = game.over ? (Math.floor(now * 0.7 + i * 0.25) % 4 === 0 ? 1 : 0) : game.gold?.[i] ? 1 : 0;
      m.v += ((goal * Math.PI - m.turn) * 190 - m.v * 13) * Math.min(dt, 0.02); m.turn += m.v * Math.min(dt, 0.02);
      m.spin.rotation.y = m.turn + 0.05 * Math.sin(now * 1.4 + i);
    });
    stage.show.glass.forEach((l, i) => (l.value = off * (game.now < game.blown ? 0.8 + 0.5 * Math.sin(now * 9 + i * 2) : game.glass?.has(i + 1) ? 1.1 : 0.22 + 0.08 * Math.sin(now * 1.5 + i))));
    // L'heure : un coup pour chaque Maure, et la cloche vibre.
    const since = game.now - (game.bellAt ?? -9), ring = Math.exp(-Math.max(0, since - 0.12) * 1.5) * (since > 0.12 && since < 6 ? 1 : 0);
    moors.forEach(({ m, h, s }, i) => { const u = since - i * 0.42, hit = u > 0 && u < 0.7 ? Math.sin(Math.min(1, u / 0.18) * Math.PI * 0.5) * Math.exp(-Math.max(0, u - 0.18) * 7) : 0, party = fete ? 0.5 + 0.5 * Math.sin(now * 6 + i * Math.PI) : 0; m.rotation.y = -s * (0.3 - 0.62 * Math.max(hit, party * 0.8)); h.rotation.x = 0.25 * Math.max(hit, party); });
    bell.rotation.z = 0.16 * ring * Math.sin(since * 24) + (fete ? 0.12 * Math.sin(now * 6) : 0);
    small.rotation.x = 0.55 * ring * Math.sin(since * 21);
    turn += ((game.strokes ?? 0) * -0.5236 - (now * 0.02) % 6.2832 - turn) * k(5);
    hand.rotation.z = turn;
    // Lion : ses ailes battent quand il avale, son œil s'allume quand il veut une lettre.
    const roar = Math.exp(-Math.max(0, game.now - (game.roarAt ?? -9)) * 1.1), fly = Math.max(roar, fete ? 0.5 : 0);
    wings.forEach((m, i) => { const q = i ? -1 : 1; m.rotation.set(q * (0.42 + 0.12 * Math.sin(now * 1.1) + fly * 0.75 * Math.sin(now * 15)), 0, 0.04 * Math.sin(now * 1.1)); });
    muzzle.rotation.y = 0.3 * Math.sin(now * 0.6); beast.position.y = STATUE.z + 0.004 * fly * Math.max(0, Math.sin(now * 15));
    const hungry = !game.over && game.wanted('lion') ? 1 : 0;
    eyes.value = off * (0.2 + 0.8 * hungry + 1.2 * roar);
    glare.value = off * (0.25 + hungry * (0.5 + 0.4 * Math.sin(now * 6)) + 1.4 * roar);
    throat.value = off * (0.12 + 0.35 * hungry + 1.6 * roar);
    maw.scale.setScalar(1 + 0.12 * roar * Math.abs(Math.sin(now * 18)));
    // Bucentaure.
    const sail = stage.ease('cap', fete ? 1 : 0, 0.5);
    galley.position.copy(V(B.x + 0.05 * sail * Math.sin(now * 0.35), B.y, B.z - 0.004 + 0.0012 * Math.sin(now * 1.1)));
    galley.rotation.set(0, 0, 0.028 * Math.sin(now * 0.9));
    oars.forEach((m, i) => m.rotation.set(0.22 * (0.25 + sail) * Math.sin(now * 2.6 + i * 0.12), 0.3 * (0.2 + sail) * Math.cos(now * 2.6 + i * 0.12), 0));
    cabin.value = off * (0.35 + 0.06 * Math.sin(now * 7) + 0.7 * sail);
    const p = cloth.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.0026 * Math.sin(calm[i * 3] * 420 + now * 7) * Math.min(1, -calm[i * 3] / 0.012)); p.needsUpdate = true;
    // Eau haute.
    edge.value = tide.edge; level.value = tide.level; flood.visible = tide.level > 0.02; flood.position.y = 0.0035 * tide.level;
    // Feux.
    const joy = game.now < game.burst || game.mode?.final || game.multi?.kind === 'carnaval';
    for (const b of burst) {
      if (now - b.from > 1.5 + b.i * 0.23 && joy && !game.over) b.from = now;
      const u = now - b.from; b.m.visible = u < 1.4; if (u > 1.4) continue;
      b.m.scale.setScalar(0.052 * (1 - Math.exp(-u * 4.5)) + 0.002); b.m.position.y += -0.004 * u * dt; b.k.value = off * 0.8 * Math.exp(-u * 2.6);
    }
    sky.level.value = off * 0.75 + 0.08;
  };
}
void BRIDGE;
