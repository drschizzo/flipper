// L'envers du flipper : ses pièces, celles d'une vraie machine électromécanique. Chacune est rangée par matière, prête à être
// posée en série ; `y` s'éloigne de la paroi, `z` suit le puits. `tags` : les cosses où les fils viennent se souder.
import * as THREE from 'three/webgpu';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { HIGH } from '../kit/guts.js';
import { LABELS } from './guts-matter.js';

const PI = Math.PI;
export const pose = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, k = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(k, k, k));

/** Teinte, rugosité, métal, fleurs de zinc. */
const SKINS = {
  zinc: [0xc4c7ca, 0.42, 1, 1], steel: [0xb4b9bf, 0.2, 1, 0], brass: [0xcf9a3e, 0.24, 1, 0], silver: [0xf0ede6, 0.14, 1, 0], iron: [0x3c3836, 0.5, 1, 0],
  gun: [0x565c66, 0.38, 1, 0.35], gold: [0xe2a63a, 0.2, 1, 0], brake: [0x8f2014, 0.72, 0, 0], red: [0xa8141a, 0.32, 0, 0], note: [0xaab393, 0.86, 0, 0], velvet: [0x4a0a10, 0.95, 0, 0],
  bake: [0x34130b, 0.24, 0, 0], black: [0x100e0e, 0.3, 0, 0], fibre: [0x7c3b20, 0.68, 0, 0], rubber: [0x14110f, 0.85, 0, 0], lace: [0xc9b88f, 0.8, 0, 0], kraft: [0x7d5730, 0.62, 0, 0],
};
/** Une teinte écrite sur place : `#7a3320 .5 0`, soit couleur, rugosité, métal. */
const inline = (kind) => { if (kind[0] !== '#') return null; const [c, rough = 0.6, metal = 0, zinc = 0] = kind.split(' '); return [new THREE.Color(c), +rough, +metal, +zinc]; };
/** Des géométries rangées par matière ; `stone:#c8b48a`, une matière peinte et sa teinte. */
export class Kit {
  constructor() { this.lists = new Map(); this.tags = []; }
  add(kind, g, ...at) {
    const c = new THREE.BufferGeometry();
    for (const k of ['position', 'normal', 'uv']) c.setAttribute(k, g.attributes[k].clone());
    c.setIndex(g.index ? Array.from(g.index.array) : Array.from({ length: g.attributes.position.count }, (_, i) => i));
    c.applyMatrix4(at[0]?.isMatrix4 ? at[0] : pose(...at));
    if (!this.lists.has(kind)) this.lists.set(kind, []);
    this.lists.get(kind).push(c);
    return this;
  }
  /** Une autre pièce, entière, posée dans celle-ci. */
  put(kit, m) {
    for (const [kind, list] of kit.lists) for (const g of list) this.add(kind, g, m);
    this.tags.push(...kit.tags.map((t) => t.clone().applyMatrix4(m)));
    return this;
  }
  tag(x, y, z) { this.tags.push(new THREE.Vector3(x, y, z)); }
  /** Les matières simples n'en font qu'une, `skin` : teinte et fini rangés par sommet. Dix fois moins à dessiner. */
  merged() {
    const out = new Map(), put = (k, g) => (out.get(k) ?? out.set(k, []).get(k)).push(g);
    for (const [kind, list] of this.lists) for (const g of list) {
      const s = SKINS[kind] ?? inline(kind), [stuff, hue] = kind.split(':'), n = g.attributes.position.count;
      if (!s && !hue) { put(kind, g); continue; }
      const tone = new Float32Array(3 * n), c = new THREE.Color(s ? s[0] : hue);
      for (let i = 0; i < n; i++) tone.set([c.r, c.g, c.b], 3 * i);
      g.setAttribute('tone', new THREE.BufferAttribute(tone, 3));
      if (!s) { put(stuff, g); continue; }
      const finish = new Float32Array(3 * n);
      for (let i = 0; i < n; i++) finish.set(s.slice(1), 3 * i);
      g.setAttribute('finish', new THREE.BufferAttribute(finish, 3));
      put('skin', g);
    }
    return new Map([...out].map(([k, l]) => [k, mergeGeometries(l)]));
  }
}

// ── Formes
const slab = (w, h, d, r = Math.min(w, h, d) * 0.3, n = 1) => new RoundedBoxGeometry(w, h, d, n, r);
const lathe = (pts, n = 28) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n);
/** Pièce tournée aux arêtes cassées, debout, posée à y = 0. */
const disc = (r, h, n = 28, c = Math.min(r, h) * 0.18) => {
  // Chaque facette a ses propres points : les arêtes restent franches, et la lumière y accroche.
  const P = [[0, 0], [r - c, 0], [r, c], [r, h - c], [r - c, h], [0, h]];
  return mergeGeometries(P.slice(1).map((b, i) => lathe([P[i], b], n)));
};
const tube = (pts, r, seg = 24, sides = 7) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => (p.isVector3 ? p : new THREE.Vector3(...p)))), seg, r, sides);
const spring = (R, r, long, turns) => tube(Array.from({ length: turns * 10 + 1 }, (_, i) => [R * Math.cos((i / 10) * 2 * PI), (i / (turns * 10)) * long, R * Math.sin((i / 10) * 2 * PI)]), r, turns * 14, 5);
const cut = (shape, h, bevel = 0.0003) => new THREE.ExtrudeGeometry(shape, { depth: h - 2 * bevel, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 14 }).translate(0, 0, bevel);
const hole = (x, y, r) => new THREE.Path().absarc(x, y, r, 0, 2 * PI, true);
/** Contour arrondi, centré. */
function plate(w, h, r, holes = []) {
  const s = new THREE.Shape(), [x, y] = [w / 2, h / 2];
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, PI / 2, PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, PI, 1.5 * PI);
  for (const q of holes) s.holes.push(hole(...q));
  return s;
}
/** Case `i` de la planche d'étiquettes, sur une géométrie dont les uv vont de 0 à 1. */
const label = (g, i) => { const uv = g.attributes.uv, [cx, cy] = [i % LABELS, Math.floor(i / LABELS)]; for (let k = 0; k < uv.count; k++) uv.setXY(k, (cx + 0.03 + 0.94 * uv.getX(k)) / LABELS, 1 - (cy + 0.27 + 0.46 * (1 - uv.getY(k))) / LABELS); return g; };

const screw = (() => { let k; return () => (k ??= (() => { // tête ronde fendue, sur sa rondelle
  const q = new Kit();
  q.add('steel', lathe([[0, 0.0022], [0.0014, 0.00205], [0.0025, 0.0014], [0.0029, 0.0005], [0.0029, 0.0004], [0.0041, 0.0004], [0.0043, 0.0002], [0.0043, 0]].reverse(), 16));
  q.add('iron', slab(0.005, 0.0005, 0.0009, 0.0001, 1), 0, 0.00205, 0, 0, 0.7);
  return q;
})()); })();
const solder = (q, x, y, z) => { q.add('silver', new THREE.SphereGeometry(0.0021, 8, 6), x, y, z); q.tag(x, y, z); };

/** Bobine sur son corps : joues, fil émaillé, papier, étiquette, cosses. Debout, de y = 0 à `h`. */
function reel(q, m, r, h, mark, lug = true) {
  const k = new Kit();
  for (const y of [0, h - 0.0024]) k.add('black', disc(r * 1.24, 0.0024, 30, 0.0007), 0, y, 0);
  const wound = lathe(Array.from({ length: 11 }, (_, i) => [r * (1 + 0.022 * Math.sin((i / 10) * PI)), 0.0024 + ((h - 0.0048) * i) / 10]), 36);
  k.add('copper', wound);
  k.add('lace', new THREE.CylinderGeometry(r * 1.035, r * 1.035, h * 0.46, 32, 1, true), 0, h / 2, 0);
  if (mark !== undefined) k.add('paper', label(new THREE.CylinderGeometry(r * 1.05, r * 1.05, h * 0.42, 14, 1, true, -1, 2), mark), 0, h / 2, 0, 0, PI, 0);
  k.add('steel', disc(r * 0.34, h + 0.003, 16, 0.0005), 0, -0.0015, 0);
  if (lug) for (const s of [-1, 1]) {
    k.add('brass', slab(0.0034, 0.0075, 0.0006, 0.0002, 1), s * r * 0.55, h + 0.003, r * 0.95);
    k.add('copper', tube([[s * r * 0.55, h + 0.004, r * 0.95], [s * r * 0.75, h + 0.002, r * 1.15], [s * r * 0.6, h - 0.004, r * 1.02]], 0.0005, 8, 4));
    solder(k, s * r * 0.55, h + 0.005, r * 0.97);
  }
  return q.put(k, m);
}

export { cut, disc, hole, lathe, plate, reel, screw, slab, spring, tube };

// ── Pièces
/** Électro-aimant à noyau plongeur, sur son étrier : ce qui claque derrière chaque batteur. */
export function solenoid(mark) {
  const q = new Kit(), long = 0.044, up = 0.0225;
  q.add('zinc', cut(plate(0.088, 0.036, 0.004, [[-0.038, 0.01, 0.0022], [0.038, -0.01, 0.0022]]), 0.002), 0, 0, 0, -PI / 2);
  for (const s of [-1, 1]) {
    const e = new THREE.Shape(); e.moveTo(-0.017, 0); e.lineTo(0.017, 0); e.lineTo(0.017, 0.028); e.absarc(0.007, 0.03, 0.01, 0, PI / 2); e.lineTo(-0.007, 0.04); e.absarc(-0.007, 0.03, 0.01, PI / 2, PI); e.lineTo(-0.017, 0); e.holes.push(hole(0, up, 0.0062));
    q.add('zinc', cut(e, 0.0022), s * (long / 2 + 0.0012) - 0.0011, 0.001, 0, 0, PI / 2);
    q.put(screw(), pose(s * 0.0375, 0.002, -s * 0.0105, 0, s));
    q.add('zinc', disc(0.0018, 0.002, 10), s * (long / 2 + 0.002), 0.034, 0.008, 0, 0, -s * PI / 2);
  }
  reel(q, pose(long / 2, up, 0, 0, 0, PI / 2), 0.0142, long, mark);
  // Noyau, ressort de rappel, biellette et son axe.
  q.add('steel', disc(0.0047, 0.026, 18, 0.0008), long / 2, up, 0, 0, 0, -PI / 2);
  q.add('steel', spring(0.0066, 0.0006, 0.018, 7), long / 2 + 0.002, up, 0, 0, 0, -PI / 2);
  q.add('steel', disc(0.0085, 0.0014, 18), long / 2 + 0.0195, up, 0, 0, 0, -PI / 2);
  q.add('bake', cut(plate(0.026, 0.01, 0.0045, [[-0.008, 0, 0.0015], [0.008, 0, 0.0015]]), 0.0024), long / 2 + 0.034, up, -0.0012);
  q.add('brass', disc(0.0016, 0.008, 10), long / 2 + 0.026, up, -0.004, PI / 2);
  // Diode de protection, d'une cosse à l'autre.
  q.add('black', disc(0.0017, 0.006, 10), -long / 2 - 0.006, up + 0.012, 0.003, PI / 2);
  q.add('silver', disc(0.00175, 0.0011, 10, 0.0001), -long / 2 - 0.006, up + 0.012, 0.007, PI / 2);
  return q;
}
/** Relais : bobine, palette, deux piles de lames de contact. */
export function relay(mark) {
  const q = new Kit();
  q.add('zinc', slab(0.031, 0.0018, 0.06, 0.0006), 0, 0.0012, 0.002);
  q.add('zinc', slab(0.031, 0.027, 0.0018, 0.0006), 0, 0.0135, -0.027);
  reel(q, pose(0, 0.0022, -0.0125), 0.0088, 0.0195, undefined, false);
  q.add('zinc', cut(plate(0.026, 0.036, 0.003, [[0, 0.006, 0.0016]]), 0.0016), 0, 0.0262, -0.0095, -PI / 2 + 0.045);
  q.add('steel', spring(0.0021, 0.0004, 0.017, 9), 0.0115, 0.008, -0.0295);
  if (mark !== undefined) q.add('paper', label(new THREE.PlaneGeometry(0.021, 0.0125), mark), 0, 0.0285, -0.013, -PI / 2 + 0.045);
  for (const s of [-1, 1]) {
    const x = s * 0.0085;
    for (let i = 0; i < 5; i++) {
      const y = 0.0052 + 0.0044 * i, down = i % 2 ? -0.035 : 0.02;
      q.add('brass', slab(0.0058, 0.00042, 0.043, 0.0001, 1), x, y, 0.029, down);
      q.add('silver', new THREE.SphereGeometry(0.0017, 10, 5, 0, 2 * PI, 0, PI / 2).scale(1, 0.7, 1), x, y + (i % 2 ? 0.0008 : 0.0001), 0.047, i % 2 ? PI : 0);
      q.add('fibre', slab(0.0105, 0.0034, 0.0098, 0.0004, 1), x, y + 0.0021, 0.0125);
      if (i % 2 === 0) { q.add('brass', slab(0.0026, 0.0004, 0.008, 0.0001, 1), x + s * 0.0035, y, 0.0045); solder(q, x + s * 0.0035, y + 0.0006, 0.0015); }
    }
    q.put(screw(), pose(x, 0.028, 0.0125, 0, s * 2, 0, 0.8));
    q.add('bake', slab(0.0022, 0.02, 0.003, 0.0005, 1), x - s * 0.0012, 0.016, 0.0405);
  }
  return q;
}
/** Compteur pas à pas : plateau de plots en trois couronnes, roue à rochet, cliquet et sa bobine. */
export function stepper(mark) {
  const q = new Kit(), y0 = 0.02;
  q.add('zinc', cut(plate(0.1, 0.116, 0.008, [[0.042, 0.05, 0.0024], [-0.042, -0.05, 0.0024], [0.03, -0.044, 0.007]]), 0.0018), 0, 0.0002, 0, -PI / 2);
  for (const [x, z] of [[-0.031, -0.031], [0.031, -0.031], [-0.031, 0.031], [0.031, 0.031]]) { q.add('brass', disc(0.0032, y0 - 0.002, 6, 0.0003), x, 0.002, z); q.put(screw(), pose(x, y0 + 0.0036, z, 0, x * 60)); }
  for (const [x, z] of [[0.043, 0.051], [-0.043, 0.051], [0.043, -0.051], [-0.043, -0.051]]) q.put(screw(), pose(x, 0.002, z, 0, z * 40));
  q.add('fibre', disc(0.0455, 0.0034, 56, 0.0006), 0, y0, 0);
  for (const [r, n] of [[0.0405, 30], [0.0335, 24], [0.0265, 18]]) {
    q.add('brass', new THREE.TorusGeometry(r, 0.0011, 5, 64).scale(1, 1, 0.35), 0, y0 + 0.0035, 0, PI / 2);
    for (let i = 0; i < n; i++) q.add('silver', new THREE.SphereGeometry(0.0016, 7, 4, 0, 2 * PI, 0, PI / 2).scale(1, 0.75, 1), r * Math.cos((i / n) * 2 * PI), y0 + 0.0034, r * Math.sin((i / n) * 2 * PI));
  }
  const teeth = new THREE.Shape(); for (let i = 0; i < 30; i++) for (const [f, r] of [[0, 0.0172], [0.75, 0.0208], [0.92, 0.0206]]) { const a = ((i + f) / 30) * 2 * PI; teeth[i + f ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a)); }
  teeth.holes.push(hole(0, 0, 0.004));
  for (let i = 0; i < 5; i++) teeth.holes.push(hole(0.0115 * Math.cos(i * 1.257), 0.0115 * Math.sin(i * 1.257), 0.0028));
  q.add('steel', cut(teeth, 0.002), 0, y0 + 0.007, 0, -PI / 2);
  // Cliquet, son ressort, et la bobine qui le tire.
  q.add('zinc', slab(0.006, 0.0016, 0.034, 0.0006), 0.0235, y0 + 0.0088, 0.012, 0, 0.14);
  q.add('steel', spring(0.0018, 0.00038, 0.02, 11), 0.028, y0 + 0.009, 0.026, PI / 2);
  if (mark !== undefined) q.add('paper', label(new THREE.PlaneGeometry(0.026, 0.0145), mark), -0.032, 0.0024, 0.047, -PI / 2);
  for (const s of [-1, 0, 1]) solder(q, -0.012 + s * 0.008, y0 + 0.001, -0.047);
  return q;
}
/** Les balais du compteur : ils tournent d'un cran à chaque contact. */
export function wipers() {
  const q = new Kit(), y = 0.0305;
  q.add('steel', disc(0.0068, 0.006, 24, 0.0008), 0, y - 0.0005, 0).add('brass', disc(0.0034, 0.01, 6, 0.0004), 0, y, 0);
  for (const a of [0, 2.094, 4.189]) {
    const k = new Kit(), r = a ? (a < 3 ? 0.0335 : 0.0265) : 0.0405;
    k.add('bake', slab(0.009, 0.0022, 0.02, 0.0008), 0, y + 0.0022, 0.011);
    for (const x of [-0.0022, 0.0022]) k.add('brass', tube([[x, y + 0.003, 0.012], [x, y + 0.0022, 0.02], [x, y - 0.0035, r - 0.002], [x, y - 0.0072, r]], 0.00075, 12, 5));
    k.put(screw(), pose(0, y + 0.0033, 0.013, 0, 1, 0, 0.7));
    q.put(k, pose(0, 0, 0, 0, a));
  }
  return q;
}
/** Ampoule n° 44 à baïonnette : culot, pattes, verre, filament. */
export function lamp() {
  const q = new Kit();
  q.add('zinc', slab(0.026, 0.0011, 0.0095, 0.0004, 1), 0.006, 0.0007, 0).add('zinc', slab(0.0011, 0.012, 0.0085, 0.0004, 1), 0.0085, 0.0065, 0);
  q.put(screw(), pose(0.0148, 0.001, 0, 0, 0.4, 0, 0.75));
  q.add('fibre', disc(0.0068, 0.0018, 20), 0, 0.0012, 0);
  q.add('brass', lathe([[0.0062, 0.0028], [0.0066, 0.0032], [0.0066, 0.0112], [0.0071, 0.0117], [0.0071, 0.0125], [0.0064, 0.0128], [0.0061, 0.0126]], 22));
  for (const s of [-1, 1]) q.add('brass', disc(0.0009, 0.002, 8), s * 0.0063, 0.0098, 0, 0, 0, -s * PI / 2);
  q.add('silver', disc(0.0052, 0.004, 18), 0, 0.0115, 0);
  q.add('glass', lathe([[0.0049, 0.0145], [0.0053, 0.0165], [0.0057, 0.02], [0.0056, 0.0238], [0.0047, 0.0268], [0.0029, 0.0286], [0, 0.0292]], 22));
  for (const s of [-1, 1]) q.add('silver', tube([[s * 0.0014, 0.0145, 0], [s * 0.0024, 0.0185, 0], [s * 0.003, 0.0222, 0]], 0.00022, 6, 4));
  q.add('hot', tube(Array.from({ length: 19 }, (_, i) => [-0.003 + (0.006 * i) / 18, 0.0222 + 0.0013 * Math.sin((i / 18) * PI) + 0.0004 * Math.sin(i * 1.9), 0.0004 * Math.cos(i * 1.9)]), 0.00036, 36, 5));
  q.tag(-0.004, 0.003, 0);
  return q;
}
/** Transformateur : tôles empilées, bobinage sous papier, bornier. */
export function transformer(mark) {
  const q = new Kit();
  for (let i = 0; i < 15; i++) q.add('iron', slab(0.082 - 0.0006 * (i % 2), 0.066, 0.0025, 0.0003, 1), 0, 0.037, -0.0196 + 0.0028 * i);
  for (const s of [-1, 1]) {
    // Le bobinage : papier kraft, spires qui dépassent aux deux bouts, ruban de toile, plaque.
    q.add('kraft', slab(0.052, 0.036, 0.015, 0.006, 4), 0, 0.037, s * 0.027);
    for (const y of [0.0165, 0.0575]) for (let i = 0; i < 3; i++) q.add('copper', tube([[-0.023, y + 0.0016 * i - 0.0016, s * 0.022], [-0.021, y + 0.0016 * i - 0.0016, s * 0.0325], [0.021, y + 0.0016 * i - 0.0016, s * 0.0325], [0.023, y + 0.0016 * i - 0.0016, s * 0.022]], 0.0009, 12, 6));
    for (const x of [-0.0175, 0.0175]) q.add('lace', slab(0.0065, 0.0372, 0.0157, 0.006, 4), x, 0.037, s * 0.0271);
    q.add('paper', label(new THREE.PlaneGeometry(0.026, 0.0145), 9), 0, 0.037, s * 0.0347, 0, s > 0 ? 0 : PI);
    for (const [x, y] of [[-0.034, 0.011], [0.034, 0.011], [-0.034, 0.063], [0.034, 0.063]]) q.add('steel', disc(0.0045, 0.0036, 6, 0.0005), x, y, s * 0.0205, s * PI / 2).add('steel', disc(0.0024, 0.007, 12), x, y, s * 0.0205, s * PI / 2);
    q.add('zinc', slab(0.1, 0.0026, 0.016, 0.0008), 0, 0.0014, s * 0.013);
    for (const x of [-0.045, 0.045]) q.put(screw(), pose(x, 0.0026, s * 0.013, 0, x * 90));
  }
  q.add('paper', label(new THREE.PlaneGeometry(0.048, 0.027), mark), 0, 0.0705, 0, -PI / 2);
  q.add('black', slab(0.062, 0.007, 0.012, 0.001), 0, 0.0725, -0.026);
  for (let i = 0; i < 5; i++) { q.put(screw(), pose(-0.024 + 0.012 * i, 0.076, -0.026, 0, i, 0, 0.8)); solder(q, -0.024 + 0.012 * i, 0.0765, -0.033); }
  return q;
}
/** Porte-fusibles : trois tubes de verre dans leurs pinces. */
export function fuses(mark) {
  const q = new Kit();
  q.add('black', slab(0.072, 0.006, 0.07, 0.0012), 0, 0.0034, 0);
  for (const x of [-0.021, 0, 0.021]) {
    q.add('glass', new THREE.CylinderGeometry(0.0032, 0.0032, 0.024, 18, 1, true), x, 0.0138, -0.006, PI / 2);
    q.add('silver', tube([[x, 0.0138, -0.017], [x, 0.0131, -0.006], [x, 0.0138, 0.005]], 0.0002, 8, 4));
    for (const s of [-1, 1]) {
      const z = -0.006 + s * 0.013;
      q.add('silver', disc(0.0035, 0.0062, 18), x, 0.0138, z - 0.0031, PI / 2);
      for (const k of [-1, 1]) q.add('brass', slab(0.0006, 0.011, 0.0058, 0.0002, 1), x + k * 0.0039, 0.0115, z, 0, 0, k * 0.1);
      q.add('brass', slab(0.0084, 0.0008, 0.0145, 0.0003, 1), x, 0.0068, z + s * 0.004);
      q.put(screw(), pose(x, 0.0072, z + s * 0.0085, 0, x * 99, 0, 0.72));
    }
    solder(q, x, 0.0085, -0.031);
  }
  q.add('paper', label(new THREE.PlaneGeometry(0.036, 0.014), mark), 0, 0.0066, 0.0275, -PI / 2);
  return q;
}
/** Moteur de comptage : carter, arbre, cames crantées et leurs contacts. */
export function motor(mark) {
  const q = new Kit(), y = 0.034;
  q.add('zinc', slab(0.1, 0.002, 0.06, 0.0008), 0, 0.0012, 0);
  q.add('zinc', slab(0.0024, 0.052, 0.05, 0.001), -0.011, 0.027, 0).add('zinc', slab(0.0024, 0.052, 0.05, 0.001), 0.045, 0.027, 0);
  q.add('paint', lathe([[0, 0], [0.021, 0], [0.0225, 0.0015], [0.0225, 0.024], [0.021, 0.0265], [0.009, 0.0275], [0.008, 0.031], [0, 0.031]], 36), -0.0125, y, 0, 0, 0, PI / 2);
  q.add('steel', disc(0.0032, 0.066, 14), -0.013, y, 0, 0, 0, -PI / 2);
  for (let i = 0; i < 5; i++) {
    const s = new THREE.Shape(), n = [6, 10, 3, 8, 5][i];
    for (let k = 0; k < 72; k++) { const a = (k / 72) * 2 * PI, r = ((k * n) / 72) % 1 < 0.28 ? 0.0165 : 0.0195; s[k ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a)); }
    s.holes.push(hole(0, 0, 0.0033));
    q.add(i % 2 ? 'fibre' : 'bake', cut(s, 0.0042, 0.0004), -0.004 + 0.0092 * i, y, 0, 0, PI / 2);
    for (const k of [0, 1]) q.add('brass', slab(0.0046, 0.0004, 0.036, 0.0001, 1), -0.002 + 0.0092 * i, y + 0.0208 + 0.0038 * k, 0.006, 0.05 - 0.04 * k);
    q.add('fibre', slab(0.007, 0.01, 0.008, 0.0005, 1), -0.002 + 0.0092 * i, y + 0.021, 0.022);
    solder(q, -0.002 + 0.0092 * i, y + 0.0245, 0.0275);
  }
  for (const x of [-0.044, 0.049]) q.put(screw(), pose(x, 0.002, 0.024)), q.put(screw(), pose(x, 0.002, -0.024));
  q.add('paper', label(new THREE.CylinderGeometry(0.0228, 0.0228, 0.017, 16, 1, true, -0.9, 1.8), mark), -0.025, y, 0, 0, 0, PI / 2);
  return q;
}
/** Dos d'un voyant : pastille de plastique teinté dans son trou, douille au-dessus. */
export function jewel() {
  const q = new Kit();
  q.add('zinc', new THREE.TorusGeometry(0.0134, 0.0011, 8, 36), 0, 0.0008, 0, PI / 2);
  // Le plastique moulé : des côtes en étoile, qui cassent la lumière.
  const g = lathe([[0.0125, 0.0002], [0.0122, 0.002], [0.0105, 0.0034], [0.007, 0.0042], [0.0035, 0.0045], [0, 0.0046]], 72), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), d = Math.hypot(p.getX(i), p.getZ(i)); p.setY(i, p.getY(i) + 0.0009 * Math.abs(Math.sin(a * 9)) * Math.min(1, d / 0.006) * (d < 0.0123 ? 1 : 0)); }
  g.computeVertexNormals();
  q.add('jewel', g);
  return q;
}
/** Collier de faisceau. */
export function clip() {
  const q = new Kit();
  q.add('zinc', new THREE.TorusGeometry(0.0128, 0.0011, 6, 20, PI).scale(1, 1.05, 3.4), 0, 0.004, 0);
  q.add('zinc', slab(0.012, 0.0012, 0.0075, 0.0004, 1), 0.018, 0.0008, 0);
  q.put(screw(), pose(0.0195, 0.0014, 0, 0, 0.9, 0, 0.8));
  return q;
}
/** Un tour de fil ciré autour du faisceau. */
export const lacing = () => new Kit().add('lace', new THREE.TorusGeometry(0.0118, 0.00075, 5, 22), 0, 0.0125, 0).add('lace', new THREE.TorusGeometry(0.0118, 0.00075, 5, 22), 0, 0.0125, 0.0018).add('lace', new THREE.SphereGeometry(0.0017, 7, 5), 0.004, 0.0238, 0.0009);

/** La bobine à traverser, vue dans l'axe : joue de fibre, fil, chemise de laiton, dix ampoules, quatre tirants jusqu'aux parois. */
export function hoop(mark) {
  const q = new Kit(), inner = 0.037, outer = 0.06, deep = 0.05;
  const cheek = () => { const s = new THREE.Shape(); s.absarc(0, 0, outer, 0, 2 * PI); s.holes.push(hole(0, 0, inner)); for (let i = 0; i < 10; i++) s.holes.push(hole(0.0485 * Math.cos((i / 10) * 2 * PI), 0.0485 * Math.sin((i / 10) * 2 * PI), 0.0062)); return cut(s, 0.004, 0.0006); };
  q.add('bake', cheek(), 0, 0, 0).add('bake', cheek(), 0, 0, -deep);
  const wind = lathe(Array.from({ length: 9 }, (_, i) => [0.054 + 0.0012 * Math.sin((i / 8) * PI), (i / 8) * (deep - 0.005)]), 64);
  { const uv = wind.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 3); }
  q.add('copper', wind, 0, 0, -deep + 0.004, PI / 2);
  q.add('brass', lathe([[inner, -0.002], [inner - 0.0016, -0.0012], [inner - 0.0016, deep + 0.0052], [inner, deep + 0.006], [inner + 0.0022, deep + 0.0052], [inner + 0.0022, deep + 0.004]].reverse(), 64), 0, 0, -deep, PI / 2);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * 2 * PI, x = 0.0485 * Math.cos(a), y = 0.0485 * Math.sin(a);
    q.add('brass', lathe([[0.0062, 0], [0.0067, 0.0008], [0.0062, 0.0034], [0.0056, 0.0036]], 18), x, y, 0.003, PI / 2);
    q.add('glass', new THREE.SphereGeometry(0.0054, 16, 10, 0, 2 * PI, 0, PI * 0.6).scale(1, 1.25, 1), x, y, 0.0055, PI / 2);
    q.add('hot', new THREE.TorusGeometry(0.0022, 0.0005, 5, 14, 4.4), x, y, 0.0085, 0, 0, a);
  }
  q.add('paper', label(new THREE.PlaneGeometry(0.034, 0.0165), mark), 0.0001, -0.0715, 0.0062);
  q.add('zinc', slab(0.04, 0.022, 0.0016, 0.0006), 0, -0.0715, 0.005);
  for (const s of [-1]) { // sur pieds : au-dessus, la vue reste libre
    for (const x of [-0.03, 0.03]) {
      const y0 = Math.sqrt(0.0575 ** 2 - x * x), tall = HIGH - y0;
      q.add('steel', disc(0.0026, tall, 12, 0.0004), x, s > 0 ? y0 : -HIGH, -0.012);
      q.add('steel', disc(0.0052, 0.004, 6, 0.0006), x, s * (HIGH - 0.0045) - 0.002, -0.012).add('zinc', slab(0.018, 0.016, 0.0035, 0.001), x, s * (y0 - 0.002), -0.012);
      q.add('zinc', disc(0.0085, 0.0012, 20), x, s > 0 ? HIGH - 0.0014 : -HIGH + 0.0002, -0.012);
    }
  }
  return q;
}
/** Cloison basse : tôle martelée, ouïes, rivets, cornières, relais boulonnés sur sa face. On voit par-dessus. `wide` : sa largeur. */
export const LOW = { tall: 0.158, y: -HIGH + 0.079 };
export function panel(wide, mark) {
  const q = new Kit(), tall = LOW.tall, n = Math.max(2, Math.round(wide / 0.022));
  const s = plate(wide - 0.002, tall, 0.003);
  for (const y of [-0.066, -0.053, -0.04]) for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * (wide * 0.72 / Math.max(1, n - 1)), h = new THREE.Path(), w = Math.min(0.0068, wide * 0.05); h.moveTo(x - w, y - 0.0022); h.absarc(x + w, y, 0.0022, -PI / 2, PI / 2, false); h.absarc(x - w, y, 0.0022, PI / 2, 1.5 * PI, false); s.holes.push(h); }
  q.add('paint', cut(s, 0.0035, 0.0007), 0, 0, -0.0035);
  for (const e of [-1, 1]) {
    q.add('zinc', slab(0.0022, tall, 0.024, 0.0008), e * (wide / 2 - 0.0012), 0, -0.009).add('zinc', slab(0.012, tall, 0.0018, 0.0007), e * (wide / 2 - 0.0068), 0, 0.0008);
    for (let i = 0; i < 6; i++) q.add('steel', new THREE.SphereGeometry(0.0024, 12, 6, 0, 2 * PI, 0, PI / 2).scale(1, 0.62, 1), e * (wide / 2 - 0.0068), (i - 2.5) * 0.027, 0.0016, PI / 2);
  }
  q.add('paper', label(new THREE.PlaneGeometry(Math.min(0.062, wide * 0.6), Math.min(0.034, wide * 0.33)), mark), 0, 0.058, 0.0012);
  q.add('brass', slab(wide - 0.001, 0.005, 0.0065, 0.002, 2), 0, tall / 2, -0.0018);
  for (const x of [-1, 1]) for (const y of [-1, 1]) q.put(screw(), pose(x * Math.min(0.036, wide * 0.36), 0.058 + y * 0.012, 0.0006, PI / 2, 0, 0, 0.6));
  const m = wide > 0.1 ? [-0.026, 0.026] : [0];
  m.forEach((x, i) => q.put(relay(4 + ((mark + i) % 4)), pose(x, 0.008, 0.0006, PI / 2)));
  return q;
}
/** Médaille d'un bonus : flan de laiton à tranche cannelée ; la face d'émail se pose dessus. */
export function medal(r = 0.034) {
  const q = new Kit(), rim = [[r, -0.0022], [r + 0.0022, -0.0016], [r + 0.0026, 0], [r + 0.0022, 0.0016], [r - 0.0008, 0.0026], [r - 0.0016, 0.0014]];
  q.add('brass', lathe(rim, 72), 0, 0, 0, PI / 2);
  q.add('brass', new THREE.CircleGeometry(r + 0.001, 48), 0, 0, -0.002, 0, PI);
  for (let i = 0; i < 48; i++) { const a = (i / 48) * 2 * PI; q.add('brass', slab(0.0011, 0.0014, 0.0036, 0.0004, 1), (r + 0.0026) * Math.cos(a), (r + 0.0026) * Math.sin(a), 0, 0, 0, a); }
  return q;
}
/** La réglette : ce que l'on porte, sous les yeux. Trois places dans une barre de laiton brossé. */
export function rail() {
  const q = new Kit();
  q.add('iron', slab(0.128, 0.0055, 0.004, 0.0018, 3), 0, -0.0145, -0.003).add('brass', slab(0.128, 0.0016, 0.0044, 0.0007, 2), 0, -0.0112, -0.003);
  for (const x of [-0.038, 0, 0.038]) q.add('iron', new THREE.TorusGeometry(0.0146, 0.0011, 8, 40), x, 0, -0.0024);
  for (const x of [-0.058, 0.058]) q.put(screw(), pose(x, -0.0145, -0.001, PI / 2, 0, x * 50, 0.55));
  return q;
}
