// La serrure du coffre : ses pièces. Laiton tourné et gravé, acier fraisé, fibre rouge. Repère : la bille roule à l'origine,
// vers -Z ; l'arbre des disques passe au-dessus d'elle, à la hauteur AXLE.
import * as THREE from 'three/webgpu';
import { abs, atan, attribute, clamp, cos, float, mix, normalMap, positionGeometry, positionWorld, smoothstep, texture, uv, vec2, vec3 } from 'three/tsl';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Kit, cut, disc, hole, lathe, plate, pose, screw, slab, spring, tube } from './guts-parts.js';
import { lattice, matter, noise } from './guts-matter.js';
import { TEETH } from '../kit/lock.js';
import { frugal } from './regime.js';

const PI = Math.PI;
export const AXLE = 0.092; // (m) de la bille à l'arbre
export const SIZES = [0.118, 0.15], THICK = 0.014, APART = 0.032; // (m) rayon du disque de gauche, devant, et de droite, derrière
export const HALF = 0.225, FLOOR = -0.082, ROOF = 0.3; // (m) l'intérieur de la caisse
const SLOT = 0.0185;

// ── Matières
/** Gravure commune aux disques : soixante traits, douze chiffres, et les sillons du tour. */
function engraved() {
  const size = frugal ? 512 : 1024, c = Object.assign(document.createElement('canvas'), { width: size, height: size }), g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#000'; g.fillRect(0, 0, size, size);
  g.translate(size / 2, size / 2); g.strokeStyle = g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 60; i++) {
    g.save(); g.rotate((i / 60) * 2 * PI);
    g.lineWidth = size * (i % 5 ? 0.0028 : 0.006);
    g.beginPath(); g.moveTo(0, -size * 0.482); g.lineTo(0, -size * (i % 5 ? 0.462 : 0.448)); g.stroke();
    if (i % 5 === 0 && i !== 30) { g.font = `600 ${size * 0.05}px "Helvetica Neue", Arial, sans-serif`; g.fillText(String(i / 5 || 12), 0, -size * 0.421); }
    g.restore();
  }
  g.lineWidth = size * 0.0022;
  for (const r of [0.392, 0.386]) { g.beginPath(); g.arc(0, 0, size * r, 0, 7); g.stroke(); }
  const ink = g.getImageData(0, 0, size, size).data, turn = lattice(1400, 3, 311), coarse = lattice(160, 3, 313), stain = lattice(5, 5, 317), fine = lattice(22, 22, 331), r = noise(337);
  const cuts = Array.from({ length: 34 }, () => [r(), r(), r() * PI, 0.03 + 0.16 * r()]);
  return matter(size, size, 1.5, (u, v) => {
    const k = ink[4 * (Math.min(size - 1, Math.floor(v * size)) * size + Math.min(size - 1, Math.floor(u * size)))] / 255, d = Math.hypot(u - 0.5, v - 0.5);
    const line = turn(d * 1400, 0), wide = coarse(d * 160, 1), t = Math.max(0, stain(u * 5, v * 5) * 0.7 + fine(u * 22, v * 22) * 0.3 - 0.42) / 0.58;
    let cut = 0;
    for (const [x, y, a, l] of cuts) { const dx = u - x, dy = v - y; if (Math.abs(dx * Math.cos(a) + dy * Math.sin(a)) < l / 2 && Math.abs(dy * Math.cos(a) - dx * Math.sin(a)) < 0.0009) cut = 1; }
    const q = (0.84 + 0.1 * line + 0.08 * wide - 0.3 * t + 0.12 * cut) * (1 - 0.9 * k);
    return [0.86 * q, (0.6 - 0.05 * t) * q, (0.25 - 0.05 * t) * q, 0.5 + 0.1 * line + 0.1 * wide - 0.5 * k - 0.14 * cut, 0.2 + 0.07 * line + 0.34 * t + 0.35 * k - 0.05 * cut];
  });
}
/** Acier fraisé : passes de fraise en arcs, huile, rayures. */
function milled() {
  const size = frugal ? 256 : 512, r = noise(401), oil = lattice(4, 4, 403), fine = lattice(20, 20, 409), grain = lattice(200, 200, 419);
  const cuts = Array.from({ length: 40 }, () => [r(), r(), r() * PI, 0.05 + 0.3 * r()]);
  return matter(size, size, 1.3, (u, v) => {
    const row = Math.floor(v * 4), x = u, y = v * 4 - row - 0.5, arc = Math.sin((x * 64 + Math.sqrt(Math.max(0, 0.6 - y * y)) * 9 * (row % 2 ? 1 : -1)) * 2 * PI), edge = Math.abs(y) > 0.485 ? 1 : 0, t = Math.max(0, oil(u * 4, v * 4) * 0.65 + fine(u * 20, v * 20) * 0.35 - 0.45) / 0.55, g = grain(u * 200, v * 200);
    let cut = 0;
    for (const [cx, cy, a, l] of cuts) { const dx = u - cx, dy = v - cy; if (Math.abs(dx * Math.cos(a) + dy * Math.sin(a)) < l / 2 && Math.abs(dy * Math.cos(a) - dx * Math.sin(a)) < 0.0016) cut = 1; }
    const q = 0.42 + 0.014 * arc - 0.12 * edge - 0.22 * t + 0.14 * cut;
    return [q * 0.97, q * 0.99, q * 1.05, 0.5 + 0.045 * arc - 0.25 * edge - 0.25 * cut, 0.3 + 0.05 * arc + 0.3 * t + 0.08 * g + 0.1 * edge];
  });
}
/** Les deux matières propres à la serrure, en plus de celles du puits. `near` : l'ombre des recoins. */
export function metals(near, dirt) {
  const Std = THREE.MeshStandardNodeMaterial, face = engraved(), steel = milled(), at = attribute('face', 'vec2');
  const brass = new Std({ metalness: 1 }), map = texture(face.color, at), bump = texture(face.bump, at);
  // Un disque passé au tour renvoie la lumière en éventail : il reste en place quand le disque tourne.
  const a = atan(positionWorld.y.sub(AXLE), positionWorld.x), fan = clamp(abs(cos(a.sub(2.2))), 0, 1).pow(7).mul(0.95).add(clamp(abs(cos(a.sub(0.5))), 0, 1).pow(16).mul(0.5)), flat = smoothstep(0.7, 0.95, abs(positionGeometry.z.mul(0).add(attribute('flat', 'float'))));
  const soil = smoothstep(0.45, 0.9, texture(dirt, positionGeometry.xy.mul(7)).r);
  brass.colorNode = mix(map.rgb, map.rgb.mul(vec3(0.42, 0.3, 0.2)), soil.mul(0.55)).mul(mix(float(1), fan.add(0.62), flat)).mul(near);
  brass.roughnessNode = clamp(bump.b.add(soil.mul(0.2)), 0.08, 1);
  brass.normalNode = normalMap(vec3(bump.rg, 1), vec2(0.55));
  brass.aoNode = near;
  const mill = new Std({ metalness: 1 }), sb = texture(steel.bump, uv()), dust = smoothstep(0.4, 0.9, texture(dirt, uv().mul(0.7)).r);
  mill.colorNode = texture(steel.color, uv()).rgb.mul(near).mul(dust.mul(0.45).oneMinus());
  mill.roughnessNode = clamp(sb.b.add(dust.mul(0.25)), 0.1, 1);
  mill.normalNode = normalMap(vec3(sb.rg, 1), vec2(0.5));
  mill.aoNode = near;
  return { brassy: brass, mill };
}

// ── Pièces
/** Secteur d'anneau, de l'angle `a` à `b`. */
function kidney(r0, r1, a, b) {
  const p = new THREE.Path(), m = (r0 + r1) / 2, h = (r1 - r0) / 2;
  p.absarc(0, 0, r1, a, b, false);
  p.absarc(m * Math.cos(b), m * Math.sin(b), h, b, b + PI, false);
  p.absarc(0, 0, r0, b, a, true);
  p.absarc(m * Math.cos(a), m * Math.sin(a), h, a + PI, a + 2 * PI, false);
  return p;
}
const arcs = (shape, h, bevel, seg = 40) => new THREE.ExtrudeGeometry(shape, { depth: h - 2 * bevel, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: seg }).translate(0, 0, bevel);
/** Coordonnées de gravure et repère « face plate », sommet par sommet. */
function etch(g, R) {
  const p = g.attributes.position, n = g.attributes.normal, face = new Float32Array(2 * p.count), flat = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) { face[2 * i] = 0.5 + p.getX(i) / (2 * R); face[2 * i + 1] = 0.5 + p.getY(i) / (2 * R); flat[i] = Math.abs(n.getZ(i)); }
  g.setAttribute('face', new THREE.BufferAttribute(face, 2)); g.setAttribute('flat', new THREE.BufferAttribute(flat, 1));
  return g;
}
/** Un disque à encoche, face vers nous à z = 0. Douze crans au bord, où tombe le cliquet ; l'encoche est en bas, gainée d'acier. */
export function wheel(side) {
  const R = SIZES[side], q = new Kit(), s = new THREE.Shape(), rim = [];
  const edge = Math.asin(SLOT / R);
  for (let i = 0; i <= 720; i++) {
    const a = -PI / 2 + edge + (i / 720) * (2 * PI - 2 * edge), k = (((a + PI / 2) / (2 * PI)) * TEETH) % 1, d = Math.min(k, 1 - k) / TEETH * 2 * PI * R;
    const r = R - (d < 0.0042 ? 0.0046 * (1 - d / 0.0042) : 0);
    rim.push(new THREE.Vector2(r * Math.cos(a), r * Math.sin(a)));
  }
  s.setFromPoints(rim);
  s.lineTo(-SLOT, -AXLE);
  s.absarc(0, -AXLE, SLOT, PI, 0, true);
  s.closePath();
  const n = side ? 5 : 4, gap = 0.62;
  for (let i = 0; i < n; i++) { const from = -PI / 2 + gap, w = (2 * PI - 2 * gap) / n; s.holes.push(kidney(0.042, side ? 0.083 : 0.07, from + i * w + 0.2, from + (i + 1) * w - 0.2)); }
  s.holes.push(hole(0, 0, 0.0125));
  const body = etch(arcs(s, THICK, 0.0013), R).translate(0, 0, -THICK);
  // Moyeu, bague d'acier, vis ; gaine de l'encoche et ses deux repères rouges.
  q.add('brass', lathe([[0.0125, 0], [0.0335, 0], [0.0335, 0.0028], [0.0315, 0.0045], [0.026, 0.0052], [0.0245, 0.0085], [0.0228, 0.0098], [0.0125, 0.0098]].flatMap((p, i, l) => (i && i < l.length - 1 ? [p, p] : [p])).reverse(), 56), 0, 0, 0, PI / 2);
  q.add('steel', lathe([[0.0118, 0.0098], [0.0122, 0.0125], [0.0178, 0.0125], [0.0188, 0.0112], [0.0188, 0.0096]], 48), 0, 0, 0, PI / 2);
  for (let i = 0; i < 4; i++) { const a = PI / 4 + (i * PI) / 2; q.put(screw(), pose(0.0285 * Math.cos(a), 0.0285 * Math.sin(a), 0.0046, PI / 2, 0, 0, 0.9)); }
  const liner = new THREE.Shape(), deep = -Math.sqrt(R * R - SLOT * SLOT) + 0.001;
  liner.moveTo(-SLOT - 0.0034, deep); liner.lineTo(-SLOT - 0.0034, -AXLE); liner.absarc(0, -AXLE, SLOT + 0.0034, PI, 0, true); liner.lineTo(SLOT + 0.0034, deep); liner.lineTo(SLOT - 0.0004, deep); liner.lineTo(SLOT - 0.0004, -AXLE); liner.absarc(0, -AXLE, SLOT - 0.0004, 0, PI, false); liner.lineTo(-SLOT + 0.0004, deep); liner.closePath();
  q.add('steel', arcs(liner, THICK + 0.0032, 0.0006, 20), 0, 0, -THICK - 0.0016);
  const r0 = R - 0.0235;
  for (const k of [-1, 1]) { const m = new THREE.Shape(), a = -PI / 2 + k * (edge + 0.075); m.absarc(0, 0, R - 0.0035, Math.min(a, a + k * 0.1), Math.max(a, a + k * 0.1), false); m.absarc(0, 0, r0, Math.max(a, a + k * 0.1), Math.min(a, a + k * 0.1), true); m.closePath(); q.add('red', arcs(m, 0.0016, 0.0004, 8), 0, 0, -0.0004); }
  return q.merged().set('brassy', body);
}
/** Le frein d'un disque : patin de fibre rouge sur un levier d'acier. Origine : son axe. Il serre vers le centre. */
export const PIVOT = (side) => [(side ? 1 : -1) * (SIZES[side] + 0.05), 0.012];
export function brake(side) {
  const q = new Kit(), R = SIZES[side], k = side ? 1 : -1, [px, py] = PIVOT(side), at = (x, y) => [k * (x - px * k), y - py]; // au repos, dessiné à droite
  const shoe = new THREE.Shape(); shoe.absarc(0, 0, R + 0.0115, -0.33, 0.33, false); shoe.absarc(0, 0, R + 0.0006, 0.33, -0.33, true); shoe.closePath();
  const back = new THREE.Shape(); back.absarc(0, 0, R + 0.0185, -0.36, 0.36, false); back.absarc(0, 0, R + 0.0112, 0.36, -0.36, true); back.closePath();
  const set = new THREE.Matrix4().makeTranslation(...at(0, AXLE), 0).multiply(new THREE.Matrix4().makeRotationZ(side ? 0 : PI));
  const put = (kind, g, z) => q.add(kind, g.translate(0, 0, z), set);
  put('brake', arcs(shoe, 0.016, 0.0008, 20), -THICK / 2 - 0.008);
  put('steel', arcs(back, 0.019, 0.0012, 20), -THICK / 2 - 0.0095);
  // Levier coudé, de l'axe au patin, et au-delà jusqu'au ressort.
  const arm = new THREE.Shape(), w = 0.0095, pts = [[0, 0], [k * 0.012, 0.045], at(k * (R + 0.022), AXLE), [k * 0.004, 0.14], [k * 0.012, 0.166]].map((p) => new THREE.Vector2(...p)), left = [], right = [];
  const curve = new THREE.SplineCurve(pts);
  for (let i = 0; i <= 30; i++) { const p = curve.getPoint(i / 30), t = curve.getTangent(i / 30), h = w * (1 - 0.35 * (i / 30)); left.push(new THREE.Vector2(p.x - t.y * h, p.y + t.x * h)); right.unshift(new THREE.Vector2(p.x + t.y * h, p.y - t.x * h)); }
  arm.setFromPoints([...left, ...right]);
  q.add('gun', arcs(arm, 0.009, 0.0014), 0, 0, -THICK / 2 - 0.0045);
  for (const z of [0.0035, -0.0135]) q.add('steel', disc(0.0145, 0.006, 32, 0.0012), 0, 0, z - THICK / 2 + 0.003, PI / 2);
  q.add('steel', disc(0.0072, 0.03, 6, 0.0012), 0, 0, -THICK / 2 - 0.013, PI / 2);
  for (const y of [-0.019, 0.019]) q.put(screw(), pose(...at(k * (R + 0.0225), AXLE + y), THICK / 2 - 0.0115, PI / 2, 0, 0, 1.1));
  return q.merged();
}
/** Cliquet : il saute à chaque cran. Origine : son axe ; le bec pointe vers -Y. */
export function pawl() {
  const q = new Kit(), s = new THREE.Shape(); s.moveTo(-0.006, 0.004); s.absarc(0, 0, 0.0075, 2.5, 0.4, true); s.lineTo(0.0052, -0.022); s.lineTo(0.0005, -0.0305); s.lineTo(-0.0042, -0.022); s.closePath();
  q.add('steel', arcs(s, 0.009, 0.0009), 0, 0, -0.0115);
  q.add('brass', disc(0.0048, 0.013, 24, 0.0008), 0, 0, -0.0125, PI / 2);
  q.put(screw(), pose(0, 0, 0.0005, PI / 2, 0, 0, 0.85));
  return q.merged();
}
/** Roue dentée, plate, face vers +Z. */
export function gear(R, n, kind) {
  const s = new THREE.Shape(), q = new Kit(), m = (2 * PI) / n;
  for (let i = 0; i < n; i++) for (const [f, r] of [[0, R - 0.0045], [0.2, R - 0.004], [0.33, R], [0.56, R], [0.69, R - 0.004]]) { const a = (i + f) * m; s[i + f ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a)); }
  s.holes.push(hole(0, 0, 0.005));
  if (R > 0.03) for (let i = 0; i < 5; i++) s.holes.push(hole(R * 0.55 * Math.cos(i * 1.2566), R * 0.55 * Math.sin(i * 1.2566), R * 0.19));
  q.add(kind, arcs(s, 0.008, 0.0008, 16));
  q.add('steel', lathe([[0.0115, 0.008], [0.0115, 0.0115], [0.0095, 0.013], [0.0045, 0.013], [0.0045, 0.019], [0.003, 0.0205], [0, 0.0205]].flatMap((p, i) => (i ? [p, p] : [p])), 28), 0, 0, 0, PI / 2);
  return q.merged();
}
/** Bande fraisée : boîte aux arêtes cassées dont le grain garde partout la même échelle. */
function slate(w, h, d, r = 0.003) {
  const g = slab(w, h, d, r, 2), p = g.attributes.position, n = g.attributes.normal, t = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], [a, b, c] = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))]; a > b && a > c ? t.setXY(i, z / 0.3, y / 0.3) : b > c ? t.setXY(i, z / 0.3, x / 0.3) : t.setXY(i, x / 0.3, y / 0.3); }
  return g;
}
/** Tout ce qui ne bouge pas : la caisse, les membrures, l'arbre, la voie, le fourreau d'entrée, la porte du fond. */
export function frame(gates, bolt) {
  const q = new Kit(), from = 0.04, to = bolt + 0.05, mid = -(from + to) / 2, long = to - from, high = ROOF - FLOOR, cy = (ROOF + FLOOR) / 2;
  for (const s of [-1, 1]) q.add('mill', slate(0.02, high + 0.04, long), s * (HALF + 0.01), cy, mid);
  q.add('mill', slate(2 * HALF + 0.04, 0.02, long), 0, FLOOR - 0.01, mid).add('mill', slate(2 * HALF + 0.04, 0.02, long), 0, ROOF + 0.01, mid);
  // Membrures et rivets ; sur les côtés, des plaques rapportées.
  for (let d = from + 0.08, i = 0; d < to - 0.05; d += 0.155, i++) {
    for (const s of [-1, 1]) {
      q.add('gun', slab(0.014, high, 0.02, 0.003, 2), s * (HALF - 0.006), cy, -d);
      for (let y = FLOOR + 0.03; y < ROOF - 0.01; y += 0.05) q.add('steel', new THREE.SphereGeometry(0.0042, 12, 6, 0, 2 * PI, 0, PI / 2).scale(1, 0.6, 1), s * (HALF - 0.013), y, -d, 0, 0, s * PI / 2);
      if (i % 2) { q.add('mill', slate(0.008, 0.13, 0.105, 0.002), s * (HALF - 0.003), 0.15, -d - 0.0775); for (const [y, z] of [[0.095, 0.035], [0.205, 0.035], [0.095, 0.12], [0.205, 0.12]]) q.put(screw(), pose(s * (HALF - 0.0072), y, -d - z, 0, 0, s * PI / 2, 1.2)); }
    }
    q.add('gun', slab(2 * HALF, 0.012, 0.02, 0.003, 2), 0, ROOF - 0.005, -d).add('gun', slab(2 * HALF, 0.01, 0.02, 0.003, 2), 0, FLOOR + 0.004, -d);
  }
  // À chaque paire son arbre, court, ses bagues, et le palier qui le porte.
  for (const g of gates) {
    const z = -(g + APART + 0.05);
    q.add('steel', lathe([[0, -0.034], [0.005, -0.0335], [0.0088, -0.0315], [0.0112, -0.028], [0.0112, 0.12]].flatMap((p, i) => (i > 2 ? [p, p] : [p])), 40), 0, AXLE, -g, -PI / 2);
    q.add('brass', disc(0.0162, 0.0075, 6, 0.0014), 0, AXLE, -(g - 0.021), -PI / 2);
    const web = new THREE.Shape(), w = 0.03;
    web.moveTo(-0.05, ROOF - AXLE); web.lineTo(-w, 0.09); web.lineTo(-w, 0.03); web.lineTo(-0.07, 0.016); web.lineTo(-HALF, 0.022); web.lineTo(-HALF, -0.014); web.lineTo(-0.07, -0.012); web.absarc(0, 0, 0.034, PI + 0.5, 2 * PI - 0.5, false); web.lineTo(0.07, -0.012); web.lineTo(HALF, -0.014); web.lineTo(HALF, 0.022); web.lineTo(0.07, 0.016); web.lineTo(w, 0.03); web.lineTo(w, 0.09); web.lineTo(0.05, ROOF - AXLE); web.closePath();
    web.holes.push(hole(0, 0.13, 0.014));
    q.add('gun', arcs(web, 0.022, 0.0025, 24), 0, AXLE, z - 0.011);
    q.add('steel', lathe([[0.0115, 0], [0.0235, 0], [0.0235, 0.004], [0.0215, 0.0055], [0.0115, 0.0055]].flatMap((p, i) => (i ? [p, p] : [p])).reverse(), 48), 0, AXLE, z + 0.011, PI / 2);
    for (const x of [-0.19, -0.11, 0.11, 0.19]) q.put(screw(), pose(x, AXLE + 0.004, z + 0.0112, PI / 2, 0, x * 40, 1.5));
  }
  // La voie : deux joncs d'acier sur leurs traverses, interrompus là où passent les disques.
  const ends = [-1.2, ...gates.flatMap((g) => [g - 0.014, g + APART + THICK + 0.012]), bolt + 0.9];
  for (let i = 0; i < ends.length; i += 2) {
    const [a, b] = [ends[i], ends[i + 1]];
    for (const s of [-1, 1]) q.add('steel', disc(0.0044, b - a, 18, 0.0012), s * 0.0102, -0.0152, -a, -PI / 2);
    for (let d = a + 0.03; d < b; d += 0.115) if (d > from && d < to) {
      const foot = new THREE.Shape(); foot.moveTo(-0.03, FLOOR); foot.lineTo(0.03, FLOOR); foot.lineTo(0.03, FLOOR + 0.006); foot.lineTo(0.012, FLOOR + 0.012); foot.lineTo(0.0155, -0.0172); foot.absarc(0.0102, -0.0152, 0.0052, 0, PI, true); foot.lineTo(0.004, -0.028); foot.lineTo(-0.004, -0.028); foot.absarc(-0.0102, -0.0152, 0.0052, 0, PI, true); foot.lineTo(-0.0155, -0.0172); foot.lineTo(-0.012, FLOOR + 0.012); foot.lineTo(-0.03, FLOOR + 0.006); foot.closePath();
      q.add('gun', arcs(foot, 0.01, 0.0012, 12), 0, 0, -d);
      for (const s of [-1, 1]) q.put(screw(), pose(s * 0.0235, FLOOR + 0.0068, -d + 0.005, 0, d * 30, 0, 0.9));
    }
  }
  // Ressorts et tringles des freins, au pied des parois.
  for (const g of gates) for (const side of [0, 1]) {
    const k = side ? 1 : -1, d = g + side * APART + THICK / 2;
    q.add('steel', spring(0.0068, 0.0011, 0.055, 9), k * (HALF - 0.058), 0.176, -d, 0, 0, -k * PI / 2).add('gun', slab(0.014, 0.03, 0.03, 0.003, 2), k * (HALF - 0.006), 0.176, -d);
    q.add('gun', slab(0.07, 0.014, 0.02, 0.003, 2), k * (HALF - 0.03), 0.012, -d - 0.022);
  }
  // Fourreau d'entrée : un tube rayé, cerclé de laiton.
  const bore = lathe([[0.05, 0], [0.05, 1.3]], 48), t = bore.attributes.uv;
  for (let i = 0; i < t.count; i++) t.setXY(i, t.getX(i) * 2, t.getY(i) * 3);
  { const ix = bore.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; const n = bore.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); }
  q.add('mill', bore, 0, 0.022, 1.25, -PI / 2);
  for (let d = -1.15; d < 0; d += 0.16) q.add('brass', new THREE.TorusGeometry(0.05, 0.0032, 10, 48), 0, 0.022, -d);
  const mouth = new THREE.Shape(); mouth.moveTo(-HALF, FLOOR); mouth.lineTo(HALF, FLOOR); mouth.lineTo(HALF, ROOF); mouth.lineTo(-HALF, ROOF); mouth.closePath(); mouth.holes.push(hole(0, 0.022, 0.05));
  q.add('gun', arcs(mouth, 0.02, 0.002, 32), 0, 0, -0.05);
  // Porte du fond : une ouverture ronde à gradins, où coulisse le pêne.
  const door = mouth.clone(); door.holes = [hole(0, 0.02, 0.082)];
  q.add('gun', arcs(door, 0.05, 0.003, 48), 0, 0, -(bolt + 0.085));
  q.add('steel', lathe([[0.066, -0.01], [0.066, 0.05], [0.07, 0.054], [0.084, 0.054], [0.086, 0.052], [0.086, 0.044], [0.1, 0.044], [0.102, 0.042], [0.102, 0.034]].flatMap((p, i) => (i ? [p, p] : [p])).reverse(), 72), 0, 0.02, -(bolt + 0.085), PI / 2);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 2 * PI + 0.3; q.add('steel', disc(0.0085, 0.009, 6, 0.0014), 0.118 * Math.cos(a), 0.02 + 0.118 * Math.sin(a), -(bolt + 0.036), PI / 2).add('steel', disc(0.0045, 0.014, 20), 0.118 * Math.cos(a), 0.02 + 0.118 * Math.sin(a), -(bolt + 0.036), PI / 2); }
  return q.merged();
}
/** Le pêne : un cylindre d'acier poli, en travers de la route. */
export function latch() {
  const q = new Kit();
  q.add('steel', disc(0.034, 0.2, 64, 0.005), 0, -0.03, 0);
  for (const y of [0.1, 0.125]) q.add('brass', disc(0.0375, 0.012, 64, 0.0022), 0, y, 0);
  return q.merged();
}
/** L'intérieur du coffre : lingots, liasses, velours. */
export function hoard(bolt) {
  const q = new Kit(), r = noise(83), z0 = bolt + 0.1, bar = (() => { const g = slab(0.052, 0.018, 0.108, 0.0026, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) (p.setX(i, p.getX(i) * 0.84), p.setZ(i, p.getZ(i) * 0.93)); g.computeVertexNormals(); return g; })();
  const wrapG = slab(0.0467, 0.0092, 0.016, 0.0006, 1), note = slab(0.046, 0.0087, 0.099, 0.0008, 1);
  for (const s of [-1, 1]) {
    q.add('velvet', slab(0.01, 0.5, 1.5, 0.002, 1), s * 0.27, 0.1, -(z0 + 0.75));
    for (const y of [-0.045, 0.105]) q.add('gun', slab(0.15, 0.012, 1.3, 0.003, 2), s * 0.195, y, -(z0 + 0.72));
    for (let d = 0.12; d < 1.3; d += 0.122) {
      const cash = Math.floor(d / 0.122) % 3 === 2;
      for (let row = 0; row < 4; row++) for (let k = 0; k < 3 - (row >> 1); k++) {
        const x = s * (0.145 + 0.052 * (k + (row >> 1) * 0.5)), y = -0.03 + 0.0188 * row, turn = (r() - 0.5) * 0.06;
        if (cash) for (const h of [-0.0047, 0.0047]) { const t = (r() - 0.5) * 0.12, e = (r() - 0.5) * 0.006; q.add('note', note, x + e, y + h, -(z0 + d), 0, t).add('lace', wrapG, x + e, y + h, -(z0 + d), 0, t); }
        else q.add('gold', bar, x, y, -(z0 + d), 0, turn);
      }
      for (let k = 0; k < 3; k++) q.add(cash ? 'gold' : 'note', cash ? bar : note, s * (0.15 + 0.053 * k), 0.12, -(z0 + d), 0, (r() - 0.5) * 0.1);
    }
  }
  // Au fond, une pyramide.
  for (let row = 0; row < 9; row++) for (let k = 0; k < 10 - row; k++) q.add('gold', bar, (k - (9 - row) / 2) * 0.056, FLOOR + 0.011 + 0.0186 * row, -(z0 + 1.32 + 0.01 * r()), 0, (r() - 0.5) * 0.05);
  q.add('mill', slate(0.6, 0.01, 1.5, 0.002), 0, FLOOR - 0.005, -(z0 + 0.75)).add('velvet', slab(0.6, 0.01, 1.5, 0.002, 1), 0, 0.34, -(z0 + 0.75)).add('velvet', slab(0.6, 0.5, 0.01, 0.002, 1), 0, 0.1, -(z0 + 1.5));
  return q.merged();
}
