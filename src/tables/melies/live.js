// Pièces mobiles du Voyage dans la Lune : le visage de plâtre qui grimace, le canon et son obus, les vagues, les châssis peints,
// les champignons qui poussent, le parapluie, la manivelle, la roue des étoiles, les fumées de coton.
import * as THREE from 'three/webgpu';
import { AXIS, LANE, LEFT, X } from '../../kit/cabinet.js';
import { V, ball3, box, cyl, fuse, hoop, plate, slab, standing, tube, turned } from '../../view/geo.js';
import { Draw } from '../../view/draw.js';
import { poolMaterial } from '../../view/materials.js';
import { signs } from '../../view/bonus.js';
import { hatchway, markers, printed } from '../../view/window.js';
import { texture, uniform, uv as tuv } from 'three/tsl';
import { iris, visage } from './art.js';
import { CAMERA, HANG, SLABZ, SPY, WHEEL } from './look.js';
import { CANNON, FLATS, IRIS, LUNE, MUSHROOMS, RAMPS, SEA, TRAP } from './plan.js';

const O = AXIS, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), gauss = (x, y, a, b, sx, sy) => Math.exp(-(((x - a) / sx) ** 2) - ((y - b) / sy) ** 2);
/** Toile peinte sur un canvas, prise comme matière. */
const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return Object.assign(new THREE.CanvasTexture(c), { colorSpace: THREE.SRGBColorSpace, anisotropy: 8 }); };
const rand = (seed) => { let q = seed; return () => (q = (q * 16807) % 2147483647) / 2147483647; };

// ── Le visage
const R = LUNE.r, NR = 34, NS = 84, EYE = [LUNE.eye[0] / R, (LUNE.eye[1] - LUNE.z) / R];
/** Relief du visage au point (x, y) du disque unité. m : { open, smile, wince, left, right, brow }. */
function relief(x, y, m) {
  const r2 = x * x + y * y, side = x < 0 ? m.left : m.right;
  let h = 0.5 * Math.sqrt(Math.max(0, 1 - 0.93 * r2));
  h += 0.1 * gauss(x, y, 0, 0.66, 0.6, 0.24); // front
  h += 0.1 * (gauss(x, y, -EYE[0], 0.5 + 0.05 * m.brow, 0.23, 0.075) + gauss(x, y, EYE[0], 0.5 + 0.05 * m.brow - 0.05 * m.wince, 0.23, 0.075)); // arcades
  h -= 0.17 * (gauss(x, y, -EYE[0], EYE[1], 0.2, 0.15) + gauss(x, y, EYE[0], EYE[1], 0.2, 0.15)); // orbites
  h += 0.27 * gauss(x, y, 0, 0.02, 0.1, 0.24) + 0.16 * gauss(x, y, 0, -0.12, 0.14, 0.09) + 0.06 * (gauss(x, y, -0.12, -0.13, 0.06, 0.06) + gauss(x, y, 0.12, -0.13, 0.06, 0.06)); // nez
  const lift = 0.05 * m.smile + 0.05 * m.wince;
  h += (0.13 + 0.26 * side) * gauss(x, y, Math.sign(x || 1) * (0.5 + 0.05 * side), -0.2 + lift - 0.05 * side, 0.23 + 0.09 * side, 0.19 + 0.09 * side); // joues
  h -= 0.05 * (gauss(x, y, -0.3, -0.27, 0.05, 0.16) + gauss(x, y, 0.3, -0.27, 0.05, 0.16)); // sillons
  // Bouche : deux lèvres autour d'une fente, qui s'ouvre en rond et recule.
  const my = -0.46 - 0.05 * m.open, bend = (0.22 * m.smile - 0.1 * m.wince) * x * x * 4, yy = y - my - bend, w = 0.29 - 0.05 * m.open, gap = 0.012 + 0.2 * m.open, q = Math.sqrt((x / w) ** 2 + (yy / (gap + 0.075)) ** 2);
  if (q < 1.6) h += 0.09 * Math.exp(-(((q - 0.92) / 0.24) ** 2)) * (Math.abs(x) < w * 1.2 ? 1 : 0.4);
  const inside = 1 - Math.sqrt((x / (w * 0.94)) ** 2 + (yy / gap) ** 2);
  if (inside > 0) h -= Math.min(0.62 * m.open + 0.05, inside * (2.2 * m.open + 0.14));
  h += 0.1 * gauss(x, y, 0, -0.8, 0.26, 0.13); // menton
  // Cratères de crème, sur le front et les tempes.
  for (const [a, b, s] of [[-0.62, 0.5, 0.1], [0.68, 0.45, 0.085], [0.12, 0.82, 0.08], [-0.28, 0.8, 0.055], [-0.78, -0.02, 0.07], [0.8, 0.02, 0.06], [0.5, 0.72, 0.05], [0.62, -0.62, 0.07], [-0.6, -0.66, 0.06]]) { const d = Math.hypot(x - a, y - b) / s; h += d < 2 ? 0.03 * Math.exp(-(((d - 1) / 0.28) ** 2)) - 0.045 * Math.exp(-((d / 0.7) ** 2)) : 0; }
  h += 0.006 * Math.sin(x * 23 + y * 11) * Math.sin(y * 27 - x * 7);
  return h * 0.72;
}
function moonFace() {
  const pos = new Float32Array((1 + NR * NS) * 3), uv = [0.5, 0.5], idx = [], at = [[0, 0]];
  for (let i = 1; i <= NR; i++) for (let j = 0; j < NS; j++) { const a = (j / NS) * Math.PI * 2, r = i / NR; at.push([r * Math.cos(a), r * Math.sin(a)]); uv.push(0.5 + 0.5 * r * Math.cos(a), 0.5 + 0.5 * r * Math.sin(a)); }
  for (let j = 0; j < NS; j++) { idx.push(0, 1 + j, 1 + ((j + 1) % NS)); for (let i = 0; i < NR - 1; i++) { const [p, q] = [1 + i * NS + j, 1 + i * NS + ((j + 1) % NS)]; idx.push(p, p + NS, q, q, p + NS, q + NS); } }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const map = g.attributes.uv, w0 = 0.29, g0 = 0.087;
  const set = (m) => { const w = 0.29 - 0.05 * m.open, gap = 0.087 + 0.2 * m.open, my = -0.46 - 0.05 * m.open; at.forEach(([x, y], i) => {
    const bend = (0.22 * m.smile - 0.1 * m.wince) * x * x * 4, yy = y - my - bend, q = Math.hypot(x / w, yy / gap), k = Math.max(0, Math.min(1, (2.3 - q) / 1.1)), u = (x * w0) / w, v = -0.46 + 0.44 * u * u + (yy * g0) / gap;
    map.setXY(i, 0.5 + 0.5 * (x + (u - x) * k), 0.5 + 0.5 * (y + (v - y) * k)); pos[3 * i] = x * R; pos[3 * i + 1] = y * R; pos[3 * i + 2] = relief(x, y, m) * R; }); g.attributes.position.needsUpdate = map.needsUpdate = true; g.computeVertexNormals(); };
  return { g, set };
}
/** Le fard : plâtre crème, ombres sépia, joues roses, lèvres peintes, sourcils au charbon. */
const greasepaint = () => canvas(1024, 1024, (g, W) => {
  const S = W / 2, p = (x, y) => [S + S * x, S - S * y], rnd = rand(9);
  const s = g.createRadialGradient(S, S * 0.9, S * 0.1, S, S, S); s.addColorStop(0, '#fffaec'); s.addColorStop(0.62, '#fbf0d6'); s.addColorStop(1, '#dcc79c'); g.fillStyle = s; g.fillRect(0, 0, W, W);
  const spot = (x, y, rx, ry, c) => { const [a, b] = p(x, y); g.save(); g.translate(a, b); g.scale(rx * S, ry * S); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, c); q.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };
  for (let i = 0; i < 1500; i++) { const a = rnd() * 7, r = Math.sqrt(rnd()), x = r * Math.cos(a), y = r * Math.sin(a), k = 0.02 + 0.06 * rnd(); spot(x, y, k * 1.6, k, rnd() > 0.5 ? 'rgba(255,250,232,.16)' : 'rgba(150,120,80,.06)'); }
  for (const m of [-1, 1]) { spot(m * EYE[0], EYE[1] + 0.02, 0.27, 0.2, 'rgba(70,46,30,.62)'); spot(m * 0.52, -0.2, 0.28, 0.22, 'rgba(222,96,112,.62)'); spot(m * 0.13, -0.16, 0.1, 0.09, 'rgba(110,70,44,.4)'); spot(m * 0.31, -0.3, 0.07, 0.2, 'rgba(110,76,48,.42)'); }
  spot(0, -0.62, 0.3, 0.06, 'rgba(90,60,40,.45)');
  g.lineCap = 'round';
  for (const m of [-1, 1]) for (let i = 0; i < 46; i++) { const t = i / 45, x = m * (0.14 + 0.46 * t), y = 0.52 + 0.1 * Math.sin(t * 2.9) - 0.1 * t + 0.012 * (rnd() - 0.5), [a, b] = p(x, y), [c, e] = p(x + m * 0.05, y + 0.05 - 0.05 * t); g.strokeStyle = 'rgba(48,32,22,.8)'; g.lineWidth = 5 + 5 * Math.sin(Math.PI * Math.min(1, t + 0.15)); g.beginPath(); g.moveTo(a, b); g.lineTo(c, e); g.stroke(); }
  { // Lèvres peintes, sombres au milieu : la carte suit la bouche quand elle s'ouvre.
    const N = 60; for (let i = 0; i < N; i++) { const q = 1.06 * (1 - i / N); g.beginPath(); for (let j = 0; j <= 48; j++) { const a = (j / 48) * Math.PI * 2, x = 0.29 * q * Math.cos(a), yy = 0.087 * q * Math.sin(a) * (1 - 0.12 * Math.exp(-((x / 0.05) ** 2)) * (Math.sin(a) > 0 ? 1 : 0)), [c, e] = p(x, -0.46 + 0.44 * x * x + yy); j ? g.lineTo(c, e) : g.moveTo(c, e); } const k = Math.min(1, q * 1.15); g.fillStyle = `rgba(${70 + 128 * k | 0},${14 + 44 * k | 0},${24 + 56 * k | 0},${i < 8 ? 0.16 : 0.5})`; g.fill(); }
  }
  for (const [a, b, r] of [[-0.62, 0.5, 0.1], [0.68, 0.45, 0.085], [0.12, 0.82, 0.08], [-0.28, 0.8, 0.055], [-0.78, -0.02, 0.07], [0.8, 0.02, 0.06], [0.5, 0.72, 0.05], [0.62, -0.62, 0.07], [-0.6, -0.66, 0.06]]) { spot(a, b, r * 0.9, r * 0.9, 'rgba(96,70,42,.6)'); const [c, e] = p(a, b); g.strokeStyle = 'rgba(255,250,234,.75)'; g.lineWidth = 5; g.beginPath(); g.arc(c, e, r * S, 0.6, 3.6); g.stroke(); }
});
const FACES = { // [ouverture, sourire, crispation, sourcils], durée (s)
  aie: [[0.42, -0.5, 1, 0.4], 0.9], rire: [[0.32, 1, 0.45, 0.6], 2.4], oeil: [[0.62, -0.9, 1, -0.5], 1.9], atchoum: [[0.95, -0.3, 1, 0.3], 0.55], mange: [[0.1, 0.5, 0.3, 0.2], 1.2], calme: [[0, 0.5, 0, 0], 0],
};
function moon(stage) {
  const { moon: M } = stage.table, { brass } = stage;
  const paint = greasepaint(), warm = uniform(0.1), plaster = stage.mat('#efe2c4', { rough: 0.62, map: paint, glow: texture(paint, tuv()).rgb.mul(warm) }), cream = stage.mat('#f6ead0', { rough: 0.5 }), black = stage.mat('#120c0a', { rough: 0.5 }), ivory = stage.mat('#fbf5e4', { rough: 0.12 }), wood = stage.mat('#6e4c2c', { rough: 0.5 }), pink = stage.mat('#c9566a', { rough: 0.35 });
  const root = stage.group(V(LUNE.x, LUNE.far)), head = stage.group(new THREE.Vector3(0, LUNE.z, LUNE.thick - 0.021), root), F = moonFace();
  stage.add(F.g, plaster, head);
  // Pourtour de crème fouettée : deux cordons poussés à la douille, torsadés, un peu inégaux.
  const pipe = (r0, r1, z, n, seed) => {
    const N = 360, M = 14, pos = [], idx = [];
    for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI * 2, u = (a * n) / (Math.PI * 2), f = u - Math.floor(u), swell = 0.72 + 0.42 * Math.sin(Math.PI * f) ** 0.7 + 0.1 * Math.sin(a * 5 + seed) + 0.07 * Math.sin(a * 13 + seed * 2);
      for (let j = 0; j <= M; j++) { const b = (j / M) * Math.PI * 2, rr = r1 * swell * (1 + 0.1 * Math.cos(b * 5 - u * 5)), q = r0 + rr * Math.cos(b); pos.push(q * Math.cos(a), q * Math.sin(a), z + rr * 0.9 * Math.sin(b)); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const p = i * (M + 1) + j, q = p + M + 1; idx.push(p, q, p + 1, q, q + 1, p + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2)); return g;
  };
  cream.side = THREE.DoubleSide;
  stage.add(pipe(R * 1.0, 0.0072, 0.0045, 30, 1), cream, head); stage.add(pipe(R * 1.045, 0.0066, -0.002, 27, 4), cream, head);
  stage.add(turned([[R * 1.02, 0.004], [R * 1.05, -0.003], [R * 0.98, -0.0085], [0, -0.0105]], null, 60).rotateX(Math.PI / 2), stage.mat('#b9a57e', { rough: 0.8 }), head).material.side = THREE.DoubleSide;
  // Gorge, langue, quatre dents.
  const mouthY = -0.485 * R;
  stage.add(new THREE.SphereGeometry(0.0165, 24, 16).scale(1, 0.82, 0.35).translate(0, mouthY, 0.0045), black, head);
  const tongue = stage.add(new THREE.SphereGeometry(0.0095, 20, 14).scale(1.05, 0.5, 0.7), pink, head), teeth = stage.add(fuse(...[-1.5, -0.5, 0.5, 1.5].map((i) => slab(0.0048, 0.0052, 0.0022).translate(i * 0.0052, 0, -0.0004 * i * i))), ivory, head);
  // Yeux : globe, iris, paupières de plâtre.
  const eyes = [-1, 1].map((s) => {
    const g = stage.group(new THREE.Vector3(s * LUNE.eye[0], LUNE.eye[1] - LUNE.z, 0.0165), head), globe = stage.group(new THREE.Vector3(), g), r = 0.0096;
    stage.add(new THREE.SphereGeometry(r, 30, 20), ivory, globe);
    stage.add(new THREE.SphereGeometry(r * 1.012, 30, 20, 0, Math.PI * 2, 0, 0.52).rotateX(Math.PI / 2), stage.mat('#3f7f7c', { rough: 0.1 }), globe);
    stage.add(new THREE.SphereGeometry(r * 1.022, 24, 16, 0, Math.PI * 2, 0, 0.27).rotateX(Math.PI / 2), black, globe);
    stage.add(new THREE.SphereGeometry(r * 1.03, 12, 8, 0, Math.PI * 2, 0, 0.085).rotateX(Math.PI / 2 - 0.3).rotateY(0.25), stage.lamp(new THREE.SphereGeometry(0.0001), [1, 1, 0.95], globe, 0.4).mesh.material, globe);
    const lids = [0, 1].map((low) => { const q = stage.group(new THREE.Vector3(), g); stage.add(new THREE.SphereGeometry(r * 1.09, 30, 16, 0, Math.PI * 2, 0, Math.PI / 2), stage.show.lid ??= stage.mat('#dcc49c', { rough: 0.55 }), q).material.side = THREE.DoubleSide; stage.add(new THREE.TorusGeometry(r * 1.09, 0.0006, 6, 34).rotateX(Math.PI / 2), black, q); q.scale.y = low ? -1 : 1; return q; });
    return { g, globe, lids, s };
  });
  // Chariot : plateau, roues, montant, et deux nuages de carton.
  stage.add(fuse(box(O - 0.037, -0.013, 0.0052, O + 0.037, 0.017, 0.0092), box(O - 0.0045, 0.0035, 0.009, O + 0.0045, 0.0095, 0.06), tube([[O - 0.03, 0.012, 0.009], [O, 0.0095, 0.05]], 0.0019, { sides: 7 }), tube([[O + 0.03, 0.012, 0.009], [O, 0.0095, 0.05]], 0.0019, { sides: 7 })), wood, root);
  const wheels = [-1, 1].flatMap((s) => [-0.008, 0.012].map((y) => { const g = stage.group(new THREE.Vector3(s * 0.024, 0.0052, -y), root); stage.add(fuse(cyl(O, 0, 0, 0.0047, 0.0047, 0.0026, { axis: 'x', n: 24 }), ...[0, 1, 2].map((i) => { const a = (i * Math.PI) / 3; return tube([[O - 0.0016, 0.0032 * Math.cos(a), 0.0032 * Math.sin(a)], [O + 0.0016, 0.0032 * Math.cos(a), 0.0032 * Math.sin(a)]], 0.0007, { sides: 5 }); })), brass, g); return g; }));
  const puffy = (x0, w, h, s) => { const p = [[O + x0 - w, 0.0095]]; for (let i = 0; i < 4; i++) for (let j = 0; j <= 7; j++) { const c = O + x0 - w + ((i + 0.5) * w) / 2, a = Math.PI - (j * Math.PI) / 7, t = h * [0.55, 0.95, 0.8, 0.45][s > 0 ? i : 3 - i]; p.push([c + (w / 4) * 1.12 * Math.cos(a), 0.0095 + t * 0.7 + (w / 4) * Math.sin(a)]); } p.push([O + x0 + w, 0.0095]); return p; };
  for (const [x, w, h, s, y] of [[-0.03, 0.028, 0.02, -1, -0.0145], [0.031, 0.026, 0.018, 1, -0.0145]]) { const p = puffy(x, w, h, s); stage.add(standing(p, y, 0.0018, { bevel: 0.0004 }), stage.mat('#e9dcbc', { rough: 0.7 }), root); stage.add(tube(p.slice(1, -1).map(([a, b]) => [a, y - 0.0003, b]), 0.0009, { sides: 6 }), stage.mat(s > 0 ? '#d77f92' : '#5fb3a9', { rough: 0.5 }), root); }

  const P = { open: 0, smile: 0.25, wince: 0, brow: 0, left: 0, right: 0 }, key = () => Object.values(P).map((v) => v.toFixed(3)).join();
  let was = '', chew = 0, blink = 3;
  F.set(P);
  return (game, dt) => {
    const now = stage.time, W = game.world.time, k = (v) => 1 - Math.exp(-dt * v), age = W - M.face.at, [shape, span] = FACES[M.face.kind] ?? FACES.calme, on = age < span;
    root.position.copy(V(M.x, M.y));
    wheels.forEach((w) => (w.rotation.x = -M.y / 0.0047));
    const goal = on ? [...shape] : [0, 0.5 + 0.15 * Math.sin(now * 0.6), 0, 0.15 * Math.sin(now * 0.9)];
    if (M.hungry) goal[0] = Math.max(goal[0], 0.92 + 0.08 * Math.sin(now * 7));
    else goal[0] = Math.max(goal[0], M.open);
    if (M.face.kind === 'rire' && on) goal[0] += 0.12 * Math.sin(now * 19);
    if (M.face.kind === 'mange' && on) (chew = Math.sin(now * 16)), (goal[0] = 0.1 + 0.08 * chew);
    if (M.shell) (goal[0] = 0.62), (goal[2] = 1), (goal[1] = -0.9);
    const stuffed = M.balls.filter((b) => b.stuffed).length, party = game.multi?.kind === 'eternuement';
    ['open', 'smile', 'wince', 'brow'].forEach((n, i) => (P[n] += (goal[i] - P[n]) * k(n === 'open' ? 17 : 11)));
    P.left += ((stuffed > 0 ? 1 : M.face.kind === 'mange' && on ? 0.4 + 0.3 * chew : 0) - P.left) * k(9); P.right += ((stuffed > 1 ? 1 : M.face.kind === 'mange' && on ? 0.4 - 0.3 * chew : 0) - P.right) * k(9);
    if (Math.abs(P.left) < 0.002) P.left = 0;
    const id = key(); if (id !== was) (was = id), F.set(P);
    tongue.position.set(0, mouthY - 0.0055 - 0.004 * P.open, 0.0085 + 0.007 * P.open); tongue.visible = teeth.visible = P.open > 0.25;
    teeth.position.set(0, mouthY + 0.0002 + 0.0098 * P.open, 0.0125);
    // Regard : la bille la plus proche, ou le canon.
    const b = game.world.balls.find((o) => !o.captive && !o.locked && o.held !== M && o.x < 0.55 && o.y > 0.2), gx = b ? clamp((b.x - M.x) * 3.2, -0.6, 0.6) : 0.4 * Math.sin(now * 0.7), gy = b ? clamp((M.y - b.y) * 0.9, 0.05, 0.55) : 0.12;
    if (now > blink) blink = now + 2.2 + 2.5 * Math.abs(Math.sin(now * 13));
    const shut = blink - now > 2.1 && blink - now > 0 && now % 5 < 4 ? 0 : 0, wink = Math.max(0, 1 - Math.abs(blink - now - 0.09) / 0.09);
    for (const e of eyes) {
      e.globe.rotation.y += (gx - e.globe.rotation.y) * k(9); e.globe.rotation.x += (gy - e.globe.rotation.x) * k(9);
      const roll = M.face.kind === 'aie' && on ? age * 14 : 0; if (roll) { e.globe.rotation.y = 0.5 * Math.cos(roll); e.globe.rotation.x = 0.5 * Math.sin(roll); }
      const hit = M.shell && e.s > 0, close = clamp(Math.max(P.wince * 0.62, wink, shut, party ? 0.3 + 0.3 * Math.sin(now * 9) : 0), 0, 1), wide = M.freeze || M.hungry ? 0.34 : 0;
      e.globe.visible = !hit; e.g.scale.setScalar(1 + (M.freeze ? 0.12 : 0));
      e.lids[0].rotation.x = -0.62 + 1.28 * close - wide; e.lids[1].rotation.x = 0.72 - 0.5 * close + wide * 0.5;
    }
    warm.value = (game.tilted ? 0 : 0.1 + 0.05 * Math.sin(now * 2)) + (M.hungry ? 0.1 + 0.08 * Math.sin(now * 7) : 0) + 0.25 * M.shake;
    const s = M.shake; head.rotation.set(-0.16 * s * Math.sin(now * 38), 0.1 * Math.sin(now * 0.8) + 0.1 * s * Math.sin(now * 31), 0.05 * Math.sin(now * 1.1) + (M.tease ? 0.13 * Math.sin(now * 2.5) : 0) + (party ? 0.08 * Math.sin(now * 11) : 0));
    const swell = 1 + 0.035 * P.left + 0.035 * P.right + (M.face.kind === 'atchoum' && on ? 0.08 * Math.sin(Math.min(1, age / 0.2) * Math.PI) : 0);
    head.scale.set(swell, 1 + 0.02 * s * Math.sin(now * 44), swell);
  };
}

/** Bouffée de coton : des boules blanches qui gonflent et s'effacent. */
function cotton(stage, n = 11, seed = 3) {
  const g = stage.group(new THREE.Vector3()), rnd = rand(seed), m = stage.show.cotton ??= stage.mat('#efe8d8', { rough: 0.9 });
  const list = Array.from({ length: n }, () => { const a = rnd() * 7, r = 0.3 + 0.7 * rnd(), q = stage.add(new THREE.SphereGeometry(0.35 + 0.35 * rnd(), 14, 10), m, g); return { q, d: [r * Math.cos(a), 0.25 + 0.9 * rnd(), r * Math.sin(a)], s: 0.6 + 0.5 * rnd() }; });
  g.visible = false;
  /** u : âge 0..1 ; size : rayon (m). */
  return (at, u, size) => {
    g.visible = u > 0 && u < 1; if (!g.visible) return;
    if (at) g.position.copy(at);
    const out = 1 - (1 - u) ** 3; g.scale.setScalar(size);
    for (const { q, d, s } of list) { q.position.set(d[0] * out * 1.1, d[1] * out * 1.2, d[2] * out * 1.1); q.scale.setScalar(Math.max(0.001, s * Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.9)) ** 0.7)); }
  };
}
const SHELL = [[0.0168, -0.017], [0.0174, -0.0155], [0.0174, 0.006], [0.0158, 0.014], [0.0112, 0.0225], [0.005, 0.0278], [0, 0.0292]];
function shell(stage) {
  const g = stage.group(new THREE.Vector3()), bronze = stage.mat([0.62, 0.38, 0.17], { metal: true, rough: 0.28 }), q = stage.group(new THREE.Vector3(), g); q.rotation.x = -Math.PI / 2; // la pointe vers le fond
  stage.add(turned([[0, -0.017], ...SHELL], null, 34, 0.0003), bronze, q);
  stage.add(fuse(...[-0.012, 0.0045].map((h) => hoop(O, 0, h, 0.0175, 0.0009, 'z', { n: 36 })), ...Array.from({ length: 12 }, (_, i) => ball3(O + 0.0175 * Math.cos(i * 0.5236), 0.0175 * Math.sin(i * 0.5236), -0.004, 0.0009, { n: 6 }))), stage.brass, q);
  // Culot : cuvette, boulons et bossage.
  stage.add(fuse(hoop(O, 0, -0.0172, 0.0142, 0.0014, 'z', { n: 36 }), hoop(O, 0, -0.0172, 0.0068, 0.0011, 'z', { n: 28 }), ball3(O, 0, -0.0168, 0.0042, { sz: 0.6, n: 16 }), ...Array.from({ length: 10 }, (_, i) => ball3(O + 0.0106 * Math.cos(i * 0.6283), 0.0106 * Math.sin(i * 0.6283), -0.0172, 0.0013, { n: 8 }))), stage.brass, q);
  g.visible = false; g.scale.setScalar(0.82);
  return g;
}
function cannon(stage) {
  const { cannon: K, moon: M } = stage.table, bronze = stage.mat([0.6, 0.4, 0.2], { metal: true, rough: 0.26 }), wood = stage.mat('#6e4a2a', { rough: 0.45 }), iron = stage.mat([0.2, 0.19, 0.18], { metal: true, rough: 0.4 }), { brass, dark } = stage;
  const root = stage.group(V(CANNON.x, CANNON.y, CANNON.z)), barrel = stage.group(new THREE.Vector3(), root);
  // Affût : deux flasques, roues à rayons.
  for (const s of [-1, 1]) {
    stage.add(standing([[O - 0.03, -0.0185], [O - 0.026, -0.012], [O - 0.008, 0.001], [O + 0.006, 0.001], [O + 0.021, -0.012], [O + 0.021, -0.0185]], -0.0012, 0.0024, { bevel: 0.0005 }).rotateY(Math.PI / 2).translate(s * 0.0172, 0, 0), wood, root);
    const w = stage.group(new THREE.Vector3(s * 0.0205, -0.0065, -0.004), root);
    stage.add(fuse(hoop(O, 0, 0, 0.0112, 0.0014, 'x', { n: 40 }), ...Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return tube([[O, 0, 0], [O, 0.0108 * Math.cos(a), 0.0108 * Math.sin(a)]], 0.0009, { sides: 6 }); }), cyl(O, 0, 0, 0.0026, 0.0026, 0.004, { axis: 'x', n: 14 })), wood, w);
    stage.add(hoop(O, 0, 0, 0.0124, 0.0007, 'x', { n: 40 }), iron, w);
  }
  const L = CANNON.long, B = CANNON.back, along = (g) => g.rotateX(-Math.PI / 2);
  stage.add(along(turned([[0, -B], [0.0125, -B], [0.0162, -B + 0.004], [0.0168, -B + 0.02], [0.0158, 0], [0.0148, 0.03], [0.0138, 0.07], [0.0136, L - 0.008], [0.0158, L - 0.006], [0.0162, L], [0.0128, L], [0.0124, L - 0.02], [0, L - 0.021]], null, 46, 0.0005)), bronze, barrel);
  stage.add(along(fuse(...[-B + 0.0045, -B + 0.0205, 0.0, 0.031, 0.071].map((h, i) => turned([[[0.0166, 0.0172, 0.0162, 0.0151, 0.0141][i], h - 0.0018], [[0.018, 0.0185, 0.0175, 0.0163, 0.0153][i], h - 0.001], [[0.018, 0.0185, 0.0175, 0.0163, 0.0153][i], h + 0.001], [[0.0166, 0.0172, 0.0162, 0.0151, 0.0141][i], h + 0.0018]], null, 46)))), brass, barrel);
  stage.add(along(new THREE.CylinderGeometry(0.0122, 0.0122, 0.0015, 30).translate(0, L - 0.0195, 0)), dark, barrel);
  // Étoile et croissant en relief sur la volée.
  stage.add(fuse(standing(Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.0022 : 0.0054; return [O + r * Math.cos(a), r * Math.sin(a)]; }), 0, 0.0014, { bevel: 0.0003 })).rotateX(-Math.PI / 2).translate(0, 0.0154, -0.017), brass, barrel);
  const door = stage.group(new THREE.Vector3(-0.0125, 0, B), barrel); // culasse sur sa charnière
  stage.add(fuse(cyl(O + 0.0125, 0, 0, 0.0138, 0.0138, 0.004, { axis: 'y', n: 36 }), hoop(O + 0.0125, -0.0022, 0, 0.0092, 0.0011, 'y', { n: 28 }), tube([[O + 0.0045, -0.004, 0], [O + 0.0205, -0.004, 0]], 0.0013, { sides: 7 }), ball3(O + 0.0125, -0.0045, 0, 0.0028, { n: 12 })), brass, door);
  const fuseRope = Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [O + 0.004 * Math.sin(t * 5), 0.034 - 0.014 * t, 0.017 + 0.013 * Math.sin(t * 2.4)]; });
  stage.add(tube(fuseRope, 0.0008, { sides: 6 }), stage.mat('#d8c49a', { rough: 0.8 }), barrel);
  const spark = stage.lamp(new THREE.OctahedronGeometry(0.0032), [1, 0.62, 0.2], barrel, 2), halo = uniform(0), glow = stage.add(new THREE.CircleGeometry(0.02, 28), poolMaterial(halo, [1, 0.6, 0.2]), barrel);
  glow.renderOrder = 6;
  const capsule = shell(stage), aim = stage.group(new THREE.Vector3()), lit = uniform(0), pool = stage.add(new THREE.CircleGeometry(0.0165, 40), poolMaterial(lit, [0.55, 1, 0.92]), aim), cross = stage.lamp(fuse(...[0, 1, 2, 3].map((i) => { const a = (i * Math.PI) / 2; return tube([[O + 0.0105 * Math.cos(a), 0, 0.0105 * Math.sin(a)], [O + 0.0165 * Math.cos(a), 0, 0.0165 * Math.sin(a)]], 0.0011, { sides: 6 }); }), hoop(O, 0, 0, 0.0132, 0.0011, 'y', { n: 36 })), [0.4, 1, 0.9], aim, 1);
  pool.renderOrder = 6;
  const splash = stage.group(new THREE.Vector3()), cream = stage.mat('#f6ead0', { rough: 0.35 });
  stage.add(fuse(...Array.from({ length: 15 }, (_, i) => { const a = i * 0.4189, r = 0.0135 + 0.0024 * Math.sin(i * 2.7); return new THREE.SphereGeometry(0.0036 + 0.0011 * Math.sin(i * 1.9), 12, 9).scale(1.25, 0.8, 0.75).rotateZ(a).translate(r * Math.cos(a), r * Math.sin(a), 0.001); }), ...[[-0.006, -0.026, 0.0026], [0.004, -0.032, 0.002], [0.0095, -0.022, 0.0022]].map(([x, y, r]) => new THREE.SphereGeometry(r, 12, 10).scale(0.8, 1.7, 0.7).translate(x, y, 0.002))), cream, splash);
  const muzzle = cotton(stage, 13, 7), breech = cotton(stage, 9, 11), hurt = cotton(stage, 9, 17);
  let shot = -9, load = -9, phase = 'vide', hitAt = -9;
  return (game, dt) => {
    const now = stage.time;
    if (K.phase !== phase) { if (K.phase === 'vol') shot = now; if (K.phase === 'charge') load = now; if (phase === 'vol') hitAt = now; phase = K.phase; }
    const yaw = K.yaw, back = K.kick;
    root.rotation.y = -yaw;
    barrel.rotation.x = 0.245 + 0.05 * back; barrel.position.z = 0.017 * back;
    door.rotation.y = -1.9 * stage.ease('culasse', K.phase === 'vide' || (K.phase === 'charge' && K.clock > 0.25) ? (K.out || K.phase === 'charge' ? 1 : 0) : 0, 12);
    const w = K.wick, burn = K.phase === 'meche', f = fuseRope[Math.round((1 - w) * 12)];
    spark.mesh.visible = burn; glow.visible = burn; if (burn) { spark.mesh.position.set(f[0] - O, f[2], -f[1]); glow.position.set(f[0] - O, f[2] + 0.001, -f[1] + 0.003); spark.mesh.rotation.set(now * 31, now * 23, 0); spark.level.value = 2 + 1.5 * Math.sin(now * 57); halo.value = 0.9 + 0.5 * Math.sin(now * 43); }
    // La tache de lumière : où l'obus tombera.
    aim.visible = burn || K.phase === 'charge';
    if (aim.visible) { const off = K.mark - M.x, on = Math.abs(off - LUNE.eye[0]) < 0.0175; aim.position.copy(V(K.mark, M.front - (Math.abs(off) < LUNE.r ? 0.034 : -0.01), LUNE.eye[1])); lit.value = (on ? 1.3 : 0.6) + 0.25 * Math.sin(now * (on ? 22 : 8)); cross.level.value = on ? 1.6 : 0.7; aim.scale.setScalar(on ? 0.9 : 1.05); }
    // L'obus : autour de la bille, en vol et dans l'œil.
    const b = K.phase === 'vol' ? K.ball : M.shell; capsule.visible = !!b;
    if (b) { capsule.position.copy(V(b.x, b.y, b.z)); const u = K.phase === 'vol' ? 1 - K.clock / 0.42 : 1; capsule.rotation.set(0.34 - 0.75 * u, -yaw, K.phase === 'vol' ? now * 4 : 0, 'YXZ'); if (M.shell) { capsule.rotation.set(-0.5, 0.62, 0, 'YXZ'); } }
    splash.visible = !!M.shell; if (M.shell) { splash.position.copy(V(M.x + LUNE.eye[0], M.front - 0.006, LUNE.eye[1])); splash.scale.setScalar(Math.min(1, (now - hitAt) * 9) || 1); }
    const [mx, my, mz] = K.muzzle; muzzle(V(mx, my + 0.012, mz), (now - shot) / 0.95, 0.034); breech(V(CANNON.x, CANNON.y - 0.03, CANNON.z + 0.004), (now - load - 0.3) / 0.7, 0.021); hurt(V(M.x + LUNE.eye[0], M.front - 0.02, LUNE.eye[1]), M.shell ? (now - hitAt) / 0.8 : 2, 0.018);
  };
}

/** La mer : onze lames de carton découpé, dans leurs fentes. */
function sea(stage) {
  const { sea: S } = stage.table, n = 11, w = SEA.x1 - SEA.x0 - 0.006, tones = ['#2f7f7a', '#4a9c92', '#7cbcae'].map((c) => stage.mat(c, { rough: 0.55 })), foam = stage.mat('#f4ecd6', { rough: 0.6 }), slot = stage.mat('#14100c', { rough: 0.7 });
  const list = Array.from({ length: n }, (_, i) => {
    const y = SEA.y0 + 0.004 + (i * (SEA.y1 - SEA.y0 - 0.008)) / (n - 1), g = stage.group(V((SEA.x0 + SEA.x1) / 2, y)), top = Array.from({ length: 41 }, (_, j) => { const x = -w / 2 + (w * j) / 40; return [O + x, 0.0155 + 0.0068 * Math.abs(Math.sin(((x / w) * 4.5 + (i % 2) * 0.5) * Math.PI)) ** 0.8]; });
    const q = stage.group(new THREE.Vector3(), g);
    stage.add(standing([[O - w / 2, -0.012], ...top, [O + w / 2, -0.012]], -0.0009, 0.0018, { bevel: 0.0004 }), tones[i % 3], q);
    stage.add(tube(top.map(([x, z]) => [x, -0.0009, z]), 0.0011, { sides: 6 }), foam, q);
    stage.add(tube(top.map(([x, z]) => [x, -0.0011, z - 0.0062]), 0.0006, { sides: 5 }), foam, q);
    stage.add(box(O - w / 2 - 0.001, -0.0022, 0.0001, O + w / 2 + 0.001, 0.0022, 0.0005), slot, g);
    return { y, q, k: 0 };
  });
  return (game, dt) => {
    const balls = game.world.balls.filter((b) => !b.held && b.z < 0.03 && b.x > SEA.x0 - 0.01 && b.x < SEA.x1 + 0.01), f = Math.abs(S.tide);
    for (const [i, o] of list.entries()) {
      const wave = 0.5 + 0.5 * Math.sin(SEA.k * o.y - S.time * 9 * Math.sign(S.tide || 1));
      // Elles s'effacent sous la bille, et se dressent derrière elle.
      const near = Math.min(1, ...balls.map((b) => clamp((Math.abs(b.y - o.y) - 0.013) / 0.014, 0, 1)));
      const goal = (0.3 + 0.7 * f * wave) * near; o.k += (goal - o.k) * (1 - Math.exp(-dt * (goal < o.k ? 40 : 14)));
      o.q.position.set(0.0045 * Math.sin(S.time * 2.6 + i * 1.7), -0.0235 * (1 - o.k), 0);
    }
  };
}

/** Quatre toiles de fond : l'observatoire, le clair de Terre, le fond des mers, la grande alcôve. */
const SCENERY = [
  (g, W, H) => { g.fillStyle = '#3c3126'; g.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) { g.fillStyle = '#f3e6c4'; g.fillRect((i * 97) % W, (i * 53) % (H * 0.7), 3, 3); } g.fillStyle = '#d9c69c'; g.beginPath(); g.arc(W * 0.5, H, H * 0.62, Math.PI, 0); g.fill(); g.fillStyle = '#1d1711'; g.fillRect(W * 0.47, H * 0.36, W * 0.06, H * 0.64); g.strokeStyle = '#6d5a40'; g.lineWidth = 4; for (let i = 1; i < 6; i++) { g.beginPath(); g.ellipse(W * 0.5, H, H * 0.12 * i, H * 0.62, 0, Math.PI, 0); g.stroke(); } g.save(); g.translate(W * 0.5, H * 0.62); g.rotate(-0.8); g.fillStyle = '#d9a441'; g.fillRect(-10, -10, H * 0.62, 20); g.fillRect(H * 0.5, -14, H * 0.14, 28); g.restore(); },
  (g, W, H) => { g.fillStyle = '#2a2119'; g.fillRect(0, 0, W, H); g.fillStyle = '#5fb3a9'; g.beginPath(); g.arc(W * 0.5, H * 0.42, H * 0.3, 0, 7); g.fill(); g.fillStyle = '#d9c08a'; for (const [x, y, a, b] of [[0.44, 0.34, 0.1, 0.12], [0.55, 0.42, 0.07, 0.16], [0.46, 0.58, 0.06, 0.05]]) { g.beginPath(); g.ellipse(W * x, H * y, H * a, H * b, 0.4, 0, 7); g.fill(); } g.fillStyle = '#b8ab8e'; g.beginPath(); g.moveTo(0, H); for (let i = 0; i <= 12; i++) g.lineTo((i * W) / 12, H * (0.86 - 0.14 * ((i * 7) % 5) / 4)); g.lineTo(W, H); g.fill(); },
  (g, W, H) => { const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, '#8fcabf'); s.addColorStop(1, '#1f5a56'); g.fillStyle = s; g.fillRect(0, 0, W, H); g.lineWidth = 7; for (let i = 0; i < 9; i++) { g.strokeStyle = i % 2 ? '#d77f92' : '#2f7f7a'; g.beginPath(); for (let j = 0; j <= 12; j++) g.lineTo(W * (0.06 + i * 0.11) + 12 * Math.sin(j * 0.9 + i), H - (j * H * (0.3 + 0.3 * ((i * 5) % 4) / 3)) / 12); g.stroke(); } g.fillStyle = '#f0c46a'; for (const [x, y] of [[0.3, 0.3], [0.62, 0.42], [0.78, 0.22]]) { g.beginPath(); g.ellipse(W * x, H * y, 26, 13, 0, 0, 7); g.moveTo(W * x - 22, H * y); g.lineTo(W * x - 46, H * y - 15); g.lineTo(W * x - 46, H * y + 15); g.fill(); } },
  (g, W, H) => { g.fillStyle = '#7a2f44'; g.fillRect(0, 0, W, H); for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? '#8e3d54' : '#64243a'; g.fillRect((i * W) / 14, 0, W / 14, H); } g.fillStyle = '#1d1711'; g.beginPath(); g.arc(W * 0.5, H * 0.52, H * 0.34, Math.PI, 0); g.lineTo(W * 0.5 + H * 0.34, H); g.lineTo(W * 0.5 - H * 0.34, H); g.fill(); g.strokeStyle = '#d9a441'; g.lineWidth = 12; g.beginPath(); g.arc(W * 0.5, H * 0.52, H * 0.34, Math.PI, 0); g.stroke(); g.fillStyle = '#f3e6c4'; for (let i = 0; i < 5; i++) { const a = Math.PI / 2 + (i * Math.PI * 2) / 5; void a; } g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 24 : 58; g.lineTo(W * 0.5 + r * Math.cos(a), H * 0.7 + r * Math.sin(a)); } g.fill(); },
];
/** Châssis : toile tendue sur bois, qui coulisse hors du plancher ; elle pivote pour laisser redescendre. */
function flats(stage) {
  const { flats: D } = stage.table, wood = stage.mat('#a87c4c', { rough: 0.6 }), maps = SCENERY.map((draw) => canvas(512, 384, (g, W, H) => { draw(g, W, H); g.strokeStyle = 'rgba(20,14,8,.6)'; g.lineWidth = 10; g.strokeRect(0, 0, W, H); for (let i = 0; i < 300; i++) { g.fillStyle = i % 2 ? 'rgba(255,246,220,.06)' : 'rgba(0,0,0,.08)'; g.fillRect((i * 131) % W, 0, 2, H); } })), mats = maps.map((map) => Object.assign(stage.mat('#fff', { rough: 0.7, map }), { side: THREE.DoubleSide }));
  const list = FLATS.map(([a, b], i) => {
    const hinge = i ? b : a, end = i ? a : b, w = Math.hypot(b[0] - a[0], b[1] - a[1]), h = 0.047, root = stage.group(V(...(a[0] < b[0] ? a : b)));
    const [p, q] = a[0] < b[0] ? [a, b] : [b, a], turn = Math.atan2(q[1] - p[1], q[0] - p[0]); void hinge; void end;
    root.rotation.y = turn;
    const g = stage.group(new THREE.Vector3(), root), cloth = SCENERY.map((_, k) => stage.add(new THREE.PlaneGeometry(w - 0.003, h - 0.003).translate(w / 2, h / 2, 0.0013), mats[k], g));
    stage.add(fuse(box(O, -0.0008, 0, O + 0.003, 0.0018, h), box(O + w - 0.003, -0.0008, 0, O + w, 0.0018, h), box(O, -0.0008, h - 0.003, O + w, 0.0018, h), box(O, -0.0008, 0, O + w, 0.0018, 0.003), tube([[O + 0.002, 0.0014, 0.003], [O + w - 0.002, 0.0014, h - 0.003]], 0.0011, { sides: 6 })), wood, g);
    stage.add(box(O - 0.002, -0.0026, 0.0001, O + w + 0.002, 0.0026, 0.0006), stage.show.fente ??= stage.mat('#14100c', { rough: 0.7 }), root);
    return { g, cloth, s: D[i], i, mid: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], swing: 0 };
  });
  return (game, dt) => {
    for (const o of list) {
      const push = o.s.on && game.world.balls.some((b) => !b.held && b.z < 0.05 && b.vy < 0 && Math.hypot(b.x - o.mid[0], b.y - o.mid[1]) < 0.034);
      o.swing += ((push ? 1 : 0) - o.swing) * (1 - Math.exp(-dt * (push ? 34 : 7)));
      o.g.position.y = -0.05 * (1 - o.s.rise); o.g.visible = o.s.rise > 0.01; o.g.rotation.x = 1.15 * o.swing;
      const page = ((game.tableau ?? 0) + (o.i ? 0 : 0)) % 4; o.cloth.forEach((m, k) => (m.visible = k === page));
    }
  };
}

/** Chapeaux des champignons : ils poussent à chaque coup. */
function mushrooms(stage) {
  const { bumpers } = stage.table, tones = ['#c9536c', '#4aa79c', '#d99c3c'].map((c) => stage.mat(c, { rough: 0.32 })), dot = stage.mat('#f7efd9', { rough: 0.5 }), gill = stage.mat('#e8d6ac', { rough: 0.7 });
  const top = (r) => 0.0195 * Math.sqrt(Math.max(0, 1 - (r / 0.0365) ** 2)) + 0.0075 * Math.exp(-((r / 0.012) ** 2));
  const list = MUSHROOMS.map(([x, y], i) => {
    const g = stage.group(V(x, y, 0.0455));
    stage.add(turned([...Array.from({ length: 5 }, (_, j) => [0.0335 + 0.003 * Math.sin((j / 4) * 1.57), -0.0042 + j * 0.0011]), ...Array.from({ length: 17 }, (_, j) => { const r = 0.0364 * Math.cos((j / 16) * 1.5708); return [r, 0.0012 + top(r)]; })], null, 52, 0.0001), tones[i], g);
    stage.add(turned([[0.0205, -0.0012], [0.0335, -0.0042]], null, 48), gill, g).material.side = THREE.DoubleSide;
    stage.add(fuse(...Array.from({ length: 30 }, (_, j) => { const a = (j * Math.PI) / 15; return tube([[O + 0.0212 * Math.cos(a), 0.0212 * Math.sin(a), -0.0024], [O + 0.0332 * Math.cos(a), 0.0332 * Math.sin(a), -0.0046]], 0.0008, { sides: 4 }); })), stage.show.lame ??= stage.mat('#b99f6c', { rough: 0.7 }), g);
    stage.add(fuse(...Array.from({ length: 12 }, (_, j) => { const a = j * 2.4 + i, r = 0.006 + 0.0265 * Math.sqrt((j + 0.3) / 12), s = 0.0024 + 0.0018 * ((j * 7) % 5) / 4; return ball3(O + r * Math.cos(a), r * Math.sin(a), 0.0008 + top(r), s, { sz: 0.45, n: 12 }); })), dot, g);
    return { g, i };
  });
  return (game) => {
    if (stage.domes) for (const d of stage.domes) d.visible = false;
    for (const { g, i } of list) { const s = bumpers[i], k = stage.shake.spring(s, 14, 0.13).x, grow = stage.ease('champi', game.grown ?? 0, 4); g.scale.set(1 + 0.1 * grow + 0.1 * k, 1 + 0.75 * grow - 0.3 * k, 1 + 0.1 * grow + 0.1 * k); g.position.y = 0.0455 + 0.009 * grow; g.rotation.set(0.04 * Math.sin(stage.time * 1.3 + i * 2), 0, 0.04 * Math.cos(stage.time * 1.1 + i)); }
  };
}

function umbrella(stage) {
  const { brolly } = stage.table, { brass, steel } = stage, g = stage.group(new THREE.Vector3()), dome = stage.group(new THREE.Vector3(0, 0.05, 0), g), tones = [stage.mat('#c9536c', { rough: 0.5 }), stage.mat('#f1e6cb', { rough: 0.6 })], n = 10;
  for (const c of [0, 1]) {
    const pos = [], idx = []; for (let i = c; i < n; i += 2) { const o = pos.length / 3, S = 8, T = 9; for (let a = 0; a <= S; a++) for (let b = 0; b <= T; b++) { const t = b / T, q = ((i + a / S) / n) * Math.PI * 2, edge = Math.sin((a / S) * Math.PI), r = 0.0335 * Math.sin(t * 1.42) * (1 - 0.06 * edge * t), h = 0.0175 * Math.cos(t * 1.42) - 0.0045 * t * t * (1 - edge) ; pos.push(r * Math.cos(q), h, r * Math.sin(q)); } for (let a = 0; a < S; a++) for (let b = 0; b < T; b++) { const p = o + a * (T + 1) + b, u = p + T + 1; idx.push(p, u, p + 1, u, u + 1, p + 1); } }
    const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); m.setIndex(idx); m.computeVertexNormals(); m.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2)); tones[c].side = THREE.DoubleSide; stage.add(m, tones[c], dome);
  }
  stage.add(fuse(...Array.from({ length: n }, (_, i) => { const a = (i * 2 * Math.PI) / n; return tube(Array.from({ length: 8 }, (_, j) => { const t = j / 7; return [O + 0.0332 * Math.sin(t * 1.42) * Math.cos(a), 0.0332 * Math.sin(t * 1.42) * Math.sin(a), 0.0172 * Math.cos(t * 1.42) - 0.0046 * t * t]; }), 0.0006, { sides: 5 }); })), brass, dome);
  stage.add(fuse(tube([[O, 0, 0.03], [O, 0, HANG - 0.002]], 0.0011, { sides: 7 }), ball3(O, 0, 0.069, 0.0021, { n: 12 }), hoop(O, 0, HANG, 0.0034, 0.0011, 'x', { n: 20 })), brass, g);
  // Panier : un anneau sous la bille, trois suspentes.
  stage.add(fuse(hoop(O, 0, 0.0045, 0.0112, 0.0011, 'z', { n: 36 }), hoop(O, 0, 0.0015, 0.006, 0.0009, 'z', { n: 24 }), ...[0.5, 2.6, 4.7].map((a) => tube([[O + 0.0112 * Math.cos(a), 0.0112 * Math.sin(a), 0.0045], [O + 0.0155 * Math.cos(a), 0.0155 * Math.sin(a), 0.016], [O + 0.0085 * Math.cos(a), 0.0085 * Math.sin(a), 0.029], [O, 0, 0.0335]], 0.0008, { sides: 6, step: 0.003 }))), steel, g);
  let last = [0, 0];
  return (game, dt) => {
    const [x, y, z] = brolly.at(), now = stage.time, fly = brolly.ball ? 1 : 0, open = stage.ease('ombrelle', fly || !brolly.home ? 1 : 0.42, 6);
    g.position.copy(V(x, y, z));
    const vx = (x - last[0]) / Math.max(dt, 0.004), vy = (y - last[1]) / Math.max(dt, 0.004); last = [x, y];
    g.rotation.set(stage.ease('ombx', clamp(-vy * 0.5, -0.3, 0.3), 5) + 0.04 * Math.sin(now * 2.1), 0, stage.ease('omby', clamp(-vx * 0.5, -0.3, 0.3), 5) + 0.05 * Math.sin(now * 1.7));
    dome.scale.set(open, 1.35 - 0.35 * open, open);
  };
}

/** Une étoile à visage, ronde de carton peint : face dessinée. */
const starFace = (tone) => canvas(256, 256, (g, W) => { const d = new Draw({ height: 64 }); d.canvas.width = d.canvas.height = W; d.g.setTransform(W / 2, 0, 0, -W / 2, W / 2, W / 2); d.g.fillStyle = tone; d.g.fillRect(-1, -1, 2, 2); d.star(0, 0, 0.98, 5, Math.PI / 2, 0.5).fill('#f4e4b6'); d.disc(0, 0, 0.47).fill('#fdf3d8').stroke('#1d1711', 0.03); visage(d, 0, 0, 0.45); g.drawImage(d.canvas, 0, 0); });
function wheel(stage) {
  const g = stage.group(V(WHEEL.x, WHEEL.y, WHEEL.z)), { brass } = stage, wood = stage.mat('#8d6a42', { rough: 0.6 }), maps = ['#f0bc58', '#ea7f9a', '#5fc4ba'].map((c) => stage.mat('#fff', { rough: 0.5, map: starFace(c) })), gilt = stage.mat([0.86, 0.6, 0.24], { metal: true, rough: 0.3 });
  stage.add(fuse(hoop(O, 0, 0, WHEEL.r, 0.0019, 'y', { n: 80 }), hoop(O, 0, 0, WHEEL.r * 0.42, 0.0014, 'y', { n: 50 }), ...Array.from({ length: 7 }, (_, i) => { const a = (i * 2 * Math.PI) / 7; return tube([[O, 0, 0], [O + WHEEL.r * Math.cos(a), 0, WHEEL.r * Math.sin(a)]], 0.0015, { sides: 7 }); })), wood, g);
  stage.add(fuse(cyl(O, -0.002, 0, 0.0075, 0.0075, 0.007, { axis: 'y', n: 28 }), ball3(O, -0.006, 0, 0.0042, { n: 16 })), brass, g);
  stage.add(fuse(tube([[WHEEL.x, WHEEL.y + 0.006, WHEEL.z], [WHEEL.x - 0.026, WHEEL.y + 0.012, 0.037]], 0.0023, { sides: 7 }), tube([[WHEEL.x, WHEEL.y + 0.006, WHEEL.z], [WHEEL.x + 0.026, WHEEL.y + 0.012, 0.037]], 0.0023, { sides: 7 })), wood);
  const stars = Array.from({ length: 7 }, (_, i) => {
    const a = (i * 2 * Math.PI) / 7, q = stage.group(new THREE.Vector3(WHEEL.r * Math.cos(a), WHEEL.r * Math.sin(a), 0.004), g), S = 0.0205, pts = Array.from({ length: 10 }, (_, j) => { const b = Math.PI / 2 + (j * Math.PI) / 5, r = j % 2 ? S * 0.5 : S; return [r * Math.cos(b), r * Math.sin(b)]; });
    stage.add(standing(pts.map(([x, y]) => [O + x * 1.06, y * 1.06]), -0.0008, 0.0016, { bevel: 0.0004 }), gilt, q);
    const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), f = new THREE.ShapeGeometry(s), p = f.attributes.position, uv = f.attributes.uv; for (let j = 0; j < p.count; j++) uv.setXY(j, 0.5 + p.getX(j) / (2 * S), 0.5 + p.getY(j) / (2 * S));
    stage.add(f.translate(0, 0, 0.0014), maps[i % 3], q);
    const l = stage.lamp(new THREE.SphereGeometry(0.0022, 12, 8).translate(0, S * 1.12, 0.001), [1, 0.75, 0.35], q, 0.2).level;
    return { q, l };
  });
  let turn = 0;
  return (game, dt) => { const w = 0.12 + (game.multi ? 0.9 : 0) + (game.mode?.final ? 0.8 : 0); turn += w * dt; g.rotation.z = turn; const lit = game.over ? 7 : game.nested ? Math.round((game.panels / 6) * 7) : 1 + (game.seals?.size ?? 0); stars.forEach(({ q, l }, i) => { q.rotation.z = -turn + 0.12 * Math.sin(stage.time * 1.4 + i); l.value = game.tilted ? 0 : i < lit ? 0.9 + 0.3 * Math.sin(stage.time * 3 + i) : 0.08; }); };
}
function crank(stage) {
  const { x, y, z } = CAMERA, { brass } = stage, spin = stage.table.spinners[0], g = stage.group(V(x - 0.0205, y - 0.004, z - 0.006)), wood = stage.mat('#2a1a10', { rough: 0.3 });
  stage.add(fuse(cyl(O, 0, 0, 0.004, 0.004, 0.005, { axis: 'x', n: 18 }), tube([[O - 0.003, 0, 0], [O - 0.003, 0, 0.0175]], 0.0014, { sides: 7 })), brass, g); stage.add(cyl(O - 0.0085, 0, 0.0175, 0.0024, 0.0024, 0.011, { axis: 'x', n: 14 }), wood, g);
  const lens = stage.lamp(new THREE.SphereGeometry(0.0062, 20, 12).scale(1, 1, 0.3), [0.7, 0.9, 1], null ?? undefined, 0.1); lens.mesh.position.copy(V(x, y - 0.043, z + 0.004));
  let a = 0, was = spin?.angle ?? 0, v = 0;
  return (game, dt) => { const s = spin?.angle ?? 0, d = s - was; was = s; v += (Math.min(18, (Math.abs(d) / Math.max(dt, 0.004)) * 0.6 + (game.trick || game.over ? 7 : 0.5)) - v) * (1 - Math.exp(-dt * 5)); a += v * dt; g.rotation.x = a; lens.level.value = game.trick ? 0.6 + 0.5 * Math.sin(a * 2) : 0.12; };
}
function spyglass(stage) {
  const g = stage.group(V(SPY.x, SPY.y, SPY.z)), q = stage.group(new THREE.Vector3(), g);
  stage.add(turned([[0.0048, -0.024], [0.0052, -0.022], [0.0046, -0.018], [0.0046, 0.004], [0.0056, 0.005], [0.0056, 0.0075], [0.0062, 0.026], [0.0078, 0.028], [0.0078, 0.031], [0.0062, 0.031], [0.0058, 0.027], [0, 0.0265]], null, 30, 0.0003).rotateX(-Math.PI / 2), stage.brass, q);
  stage.add(turned([[0.005, -0.0165], [0.0053, -0.004], [0.005, 0.003]], null, 28).rotateX(-Math.PI / 2), stage.mat('#5d2434', { rough: 0.35 }), q);
  const target = stage.table.targets.find((t) => t.name === 'lunette');
  return () => { const { moon: M } = stage.table, yaw = Math.atan2(M.x - SPY.x, M.y - SPY.y), k = stage.shake.spring(target, 16, 0.1).x; g.rotation.y = -yaw * 0.8 + 0.08 * Math.sin(stage.time * 0.7); q.rotation.x = 0.42 + 0.06 * Math.sin(stage.time * 0.9) + 0.8 * k; };
}
/** Ciel du fond : toile peinte, tachée, bordée de sa couture ; étoiles, voie lactée, ballon et planète. */
function heaven(c, W, H) {
  const s = c.createLinearGradient(0, 0, 0, H), rnd = rand(31);
  for (const [t, k] of [[0, '#241c15'], [0.45, '#54432f'], [0.8, '#a88c5e'], [1, '#d8c08c']]) s.addColorStop(t, k);
  c.fillStyle = s; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { const y = rnd() * H; c.strokeStyle = rnd() > 0.5 ? 'rgba(255,240,206,.06)' : 'rgba(16,10,6,.1)'; c.lineWidth = 1 + 3 * rnd(); c.beginPath(); c.moveTo(0, y); for (let j = 1; j <= 12; j++) c.lineTo((j * W) / 12, y + 5 * Math.sin(j * 0.9 + i)); c.stroke(); }
  const blot = (x, y, r, k) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, k); g.addColorStop(1, k.replace(/[\d.]+\)$/, '0)')); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
  blot(W * 0.2, H * 0.62, H * 0.55, 'rgba(216,96,126,.42)'); blot(W * 0.82, H * 0.6, H * 0.6, 'rgba(63,168,158,.42)'); blot(W * 0.5, H * 0.5, H * 0.7, 'rgba(255,226,160,.4)');
  for (let i = 0; i < 380; i++) { const x = rnd() * W, y = H * 0.85 * rnd() ** 1.3, r = 0.8 + 3.2 * rnd() ** 4; c.fillStyle = rnd() < 0.12 ? '#f2a3b4' : rnd() < 0.15 ? '#a6e4da' : '#fff0cc'; c.beginPath(); for (let j = 0; j < 8; j++) { const a = (j * Math.PI) / 4, q = j % 2 ? r * 0.35 : r * 1.5; c.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } c.fill(); }
  // Croissant endormi à gauche, Saturne à droite.
  const mx = W * 0.17, my = H * 0.34, r = H * 0.15; c.fillStyle = '#f6e6b8'; c.beginPath(); c.arc(mx, my, r, 0.9, 5.4); c.arc(mx + r * 0.55, my - r * 0.02, r * 0.86, 5.05, 1.2, true); c.fill(); c.strokeStyle = '#4a3624'; c.lineWidth = 3; c.beginPath(); c.arc(mx - r * 0.42, my - r * 0.12, r * 0.13, 0.3, 2.8); c.stroke();
  const sx = W * 0.86, sy = H * 0.28; c.fillStyle = '#e3b765'; c.beginPath(); c.arc(sx, sy, H * 0.085, 0, 7); c.fill(); for (const [q, k] of [[0.2, '#8fd0c4'], [0.165, '#f2dca6']]) { c.strokeStyle = k; c.lineWidth = H * 0.018; c.beginPath(); c.ellipse(sx, sy, H * q, H * q * 0.26, -0.3, -0.25, Math.PI + 0.25); c.stroke(); }
}

// ── Les toiles du fond : papier peint sur bois découpé. Au milieu, une par tableau ; elle sort de sa rainure.
const cutout = (stage, list, y, w, h, draw, px = 5200) => {
  const map = canvas(Math.round(w * px), Math.round(h * px), (g, W, H) => { g.save(); g.translate(0, H); g.scale(W / w, -H / h); draw(g, w, h); g.restore(); const rnd = rand(77); for (let i = 0; i < 900; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,246,220,.07)' : 'rgba(30,18,8,.09)'; g.fillRect(rnd() * W, rnd() * H, 2 + 26 * rnd(), 1.5); } });
  const s = new THREE.Shape(list.map(([a, b]) => new THREE.Vector2(a, b))), f = new THREE.ShapeGeometry(s, 24), p = f.attributes.position, uv = f.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w, p.getY(i) / h);
  const g = stage.group(V(0, y, SLABZ)); g.position.x = 0;
  const side = new THREE.ExtrudeGeometry(s, { depth: 0.0024, bevelEnabled: false }).translate(0, 0, -0.0026);
  stage.add(side, stage.show.tranche ??= stage.mat('#c9ab78', { rough: 0.7 }), g);
  stage.add(f, Object.assign(stage.mat('#fff', { rough: 0.75, map, glow: texture(map, tuv()).rgb.mul(0.06) }), {}), g);
  return g;
};
const INKY = '#241a12', trace = (g, pts, c, w, close) => { g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); if (close) g.closePath(); g.strokeStyle = c; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.stroke(); };
const fillOf = (g, pts, c) => { g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.fillStyle = c; g.fill(); };
const circleOf = (x, y, r, n = 40, a0 = 0, a1 = Math.PI * 2, ry = r) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [x + r * Math.cos(a), y + ry * Math.sin(a)]; });
/** Pics gravés : chaque versant a ses tailles, l'ombre à droite. */
const rocks = (tops, w, tone, tint) => [[[0, 0], ...tops, [w, 0]], (g, W, H) => {
  g.fillStyle = tone; g.fillRect(0, 0, W, H);
  const rnd = rand(13);
  for (let i = 0; i < tops.length - 1; i++) {
    const [a, b] = [tops[i], tops[i + 1]], down = b[1] < a[1], poly = [a, b, [b[0], 0], [a[0], 0]];
    fillOf(g, poly, down ? 'rgba(74,54,34,.62)' : 'rgba(255,246,220,.3)');
    g.save(); g.beginPath(); poly.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.clip();
    for (let k = 0; k < 34; k++) { const t = k / 34, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, l = 0.012 + 0.03 * rnd(); trace(g, [[x, y], [x + (down ? 0.35 : -0.35) * l, y - l * 0.6], [x + (down ? 0.5 : -0.5) * l, y - l]], down ? 'rgba(30,20,12,.55)' : 'rgba(80,58,36,.4)', 0.0004 + 0.0004 * rnd()); }
    g.restore();
  }
  for (let i = 0; i < 9; i++) { const x = W * (0.06 + 0.88 * rnd()), y = 0.008 + 0.028 * rnd(), r = 0.004 + 0.006 * rnd(); fillOf(g, circleOf(x, y, r, 26, 0, 7, r * 0.5), 'rgba(50,34,20,.75)'); trace(g, circleOf(x, y, r, 26, 2.8, 6.6, r * 0.5), '#fff2d2', 0.0009); }
  const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, tint); s.addColorStop(1, 'rgba(255,255,255,0)'); g.globalCompositeOperation = 'multiply'; g.fillStyle = s; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
  trace(g, tops, INKY, 0.0022); trace(g, tops, '#fff0cc', 0.0011);
}];
const MID = 0.25;
const TABLES = [
  // L'observatoire : coupole entrouverte, grande lunette, galerie de zinc.
  [() => [[0, 0], [0, 0.02], [0.05, 0.02], [0.05, 0.03], [0.062, 0.03], ...circleOf(0.125, 0.03, 0.055, 30, Math.PI, 0, 0.042), [0.188, 0.03], [0.2, 0.03], [0.2, 0.02], [MID, 0.02], [MID, 0]], (g, w, h) => {
    g.fillStyle = '#cdb98f'; g.fillRect(0, 0, w, h); fillOf(g, circleOf(0.125, 0.03, 0.055, 40, Math.PI, 0, 0.042), '#7fb6ac'); for (let i = -5; i <= 5; i++) trace(g, Array.from({ length: 12 }, (_, j) => { const a = (j / 11) * Math.PI / 2; return [0.125 + 0.055 * Math.sin((i * Math.PI) / 12) * Math.cos(a), 0.03 + 0.042 * Math.sin(a)]; }), 'rgba(36,26,18,.6)', 0.0006);
    fillOf(g, [[0.116, 0.03], [0.119, 0.072], [0.131, 0.072], [0.134, 0.03]], '#1c1510'); g.save(); g.translate(0.125, 0.044); g.rotate(1.05); g.fillStyle = '#e0a94a'; g.fillRect(-0.012, -0.003, 0.036, 0.006); g.fillRect(0.019, -0.0042, 0.007, 0.0084); g.restore();
    for (let i = 0; i < 24; i++) { const x = 0.004 + i * 0.0105; g.fillStyle = i % 2 ? '#8a7350' : '#5c4830'; g.fillRect(x, 0.002, 0.006, 0.014); fillOf(g, circleOf(x + 0.003, 0.0145, 0.003, 12, 0, Math.PI), '#ffd98a'); } trace(g, [[0, 0.02], [0.05, 0.02]], INKY, 0.0016); trace(g, [[0.2, 0.02], [w, 0.02]], INKY, 0.0016); trace(g, [[0.05, 0.03], [0.2, 0.03]], '#d9607c', 0.0024); trace(g, circleOf(0.125, 0.03, 0.0545, 40, Math.PI, 0, 0.0415), INKY, 0.0014); }],
  // Clair de Terre : le globe se lève derrière les cratères.
  [() => [[0, 0], [0, 0.012], [0.03, 0.02], [0.06, 0.013], [0.078, 0.018], ...circleOf(0.125, 0.026, 0.044, 34, Math.PI + 0.1, -0.1), [0.17, 0.016], [0.195, 0.023], [0.225, 0.013], [MID, 0.017], [MID, 0]], (g, w, h) => {
    g.fillStyle = '#8d7a5c'; g.fillRect(0, 0, w, h); fillOf(g, circleOf(0.125, 0.026, 0.0445), '#4fb3a8'); for (const [x, y, a, b] of [[0.108, 0.046, 0.013, 0.012], [0.119, 0.026, 0.008, 0.016], [0.142, 0.044, 0.014, 0.01], [0.147, 0.026, 0.008, 0.013]]) { fillOf(g, circleOf(x, y, a, 9, 0.3, 6.6, b), '#ecd291'); trace(g, circleOf(x, y, a, 9, 0.3, 6.6, b), INKY, 0.0007); } for (let i = 1; i < 6; i++) trace(g, circleOf(0.125, 0.026, 0.0445 * Math.abs(Math.cos(i * 0.52)), 30, 0, 7, 0.0445), 'rgba(36,26,18,.3)', 0.0005); trace(g, circleOf(0.125, 0.026, 0.0438), '#fff0cc', 0.0013);
    const hills = [[0, 0.012], [0.03, 0.02], [0.06, 0.013], [0.09, 0.02], [0.125, 0.014], [0.16, 0.021], [0.195, 0.023], [0.225, 0.013], [w, 0.017]]; fillOf(g, [[0, 0], ...hills, [w, 0]], '#cbb78d'); trace(g, hills, INKY, 0.002); trace(g, hills, '#fff0cc', 0.001); for (let i = 0; i < 10; i++) { const x = 0.014 + i * 0.0245; fillOf(g, circleOf(x, 0.0065, 0.0062, 20, 0, 7, 0.0026), '#5c4830'); trace(g, circleOf(x, 0.0065, 0.0062, 20, 2.8, 6.6, 0.0026), '#fff0cc', 0.0008); } }],
  // Le fond des mers : vagues en frise, algues, poissons.
  [() => [[0, 0], [0, 0.05], ...Array.from({ length: 61 }, (_, i) => [(i * MID) / 60, 0.052 + 0.008 * Math.abs(Math.sin((i / 60) * Math.PI * 6))]), [MID, 0]], (g, w, h) => {
    const s = g.createLinearGradient(0, 0, 0, 0.06); s.addColorStop(0, '#1f5f5a'); s.addColorStop(1, '#8fd0c4'); g.fillStyle = s; g.fillRect(0, 0, w, h); for (let k = 0; k < 4; k++) trace(g, Array.from({ length: 61 }, (_, i) => [(i * w) / 60, 0.052 - k * 0.0055 + 0.008 * Math.abs(Math.sin((i / 60) * Math.PI * 6 + k * 0.8))]), k ? 'rgba(255,248,224,.45)' : '#fff6da', k ? 0.0008 : 0.0026);
    for (let i = 0; i < 17; i++) trace(g, Array.from({ length: 12 }, (_, j) => [0.008 + i * 0.0148 + 0.0024 * Math.sin(j * 0.9 + i), j * (0.0016 + 0.0013 * ((i * 5) % 4) / 3)]), i % 3 ? '#e08098' : '#d9b15a', 0.0022); for (const [x, y, q, c] of [[0.045, 0.034, 1, '#f3c765'], [0.1, 0.026, -1, '#f0a0b2'], [0.155, 0.036, 1, '#fff0cc'], [0.212, 0.028, -1, '#f3c765']]) { const fish = [...circleOf(x, y, 0.0085, 24, 0, 7, 0.0045)]; fillOf(g, [[x - q * 0.007, y], [x - q * 0.0145, y + 0.0045], [x - q * 0.0145, y - 0.0045]], c); fillOf(g, fish, c); trace(g, fish, INKY, 0.0008); fillOf(g, circleOf(x + q * 0.0048, y + 0.001, 0.0011, 10), INKY); trace(g, [[x + q * 0.0015, y + 0.0035], [x, y], [x + q * 0.0015, y - 0.0035]], INKY, 0.0006); } }],
  // La grande alcôve : le palais des Sélénites, son trône et ses arcs.
  [() => [[0, 0], [0, 0.03], [0.012, 0.044], [0.024, 0.03], [0.04, 0.03], [0.055, 0.052], [0.07, 0.034], [0.086, 0.034], [0.1, 0.05], [0.125, 0.072], [0.15, 0.05], [0.164, 0.034], [0.18, 0.034], [0.195, 0.052], [0.21, 0.03], [0.226, 0.03], [0.238, 0.044], [MID, 0.03], [MID, 0]], (g, w, h) => {
    g.fillStyle = '#c0607a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { g.fillStyle = i % 2 ? 'rgba(60,16,30,.25)' : 'rgba(255,220,200,.14)'; g.fillRect(i * 0.0098, 0, 0.0049, h); } for (const [x, r, t] of [[0.012, 0.008, 0.016], [0.055, 0.011, 0.02], [0.195, 0.011, 0.02], [0.238, 0.008, 0.016], [0.125, 0.021, 0.028]]) { const a = [[x - r, 0], [x - r, t], ...circleOf(x, t, r, 20, Math.PI, 0), [x + r, 0]]; fillOf(g, a, '#2a1420'); trace(g, a, '#f0c368', 0.0018); }
    fillOf(g, [[0.114, 0], [0.114, 0.026], [0.118, 0.034], [0.125, 0.039], [0.132, 0.034], [0.136, 0.026], [0.136, 0]], '#e0a94a'); fillOf(g, [[0.118, 0.008], [0.118, 0.025], [0.132, 0.025], [0.132, 0.008]], '#4fb3a8'); for (let i = 0; i < 9; i++) { const x = 0.03 + i * 0.0238; fillOf(g, Array.from({ length: 10 }, (_, j) => { const a = Math.PI / 2 + (j * Math.PI) / 5, r = j % 2 ? 0.0012 : 0.0028; return [x + r * Math.cos(a), 0.026 + r * Math.sin(a)]; }), '#ffe4a6'); } trace(g, [[0, 0.03], [0.012, 0.044], [0.024, 0.03], [0.04, 0.03], [0.055, 0.052], [0.07, 0.034], [0.086, 0.034], [0.1, 0.05], [0.125, 0.072], [0.15, 0.05], [0.164, 0.034], [0.18, 0.034], [0.195, 0.052], [0.21, 0.03], [0.226, 0.03], [0.238, 0.044], [w, 0.03]], '#ffe4a6', 0.0014); }],
];
function backdrop(stage) {
  const put = (u, [list, draw], w, h, y) => { const g = cutout(stage, list, y, w, h, draw); g.position.x = u; return g; };
  put(-0.267, rocks([[0, 0.05], [0.02, 0.083], [0.034, 0.068], [0.052, 0.104], [0.072, 0.07], [0.09, 0.09], [0.108, 0.052], [0.128, 0.064], [0.15, 0.03], [0.176, 0.02]], 0.2, '#d8c49a', 'rgba(216,96,126,.75)'), 0.2, 0.108, 1.376);
  put(0.085, rocks([[0, 0.018], [0.022, 0.052], [0.043, 0.042], [0.066, 0.088], [0.082, 0.068], [0.106, 0.112], [0.128, 0.08], [0.148, 0.098], [0.17, 0.064], [0.196, 0.078], [0.218, 0.05]], 0.224, '#d8c49a', 'rgba(63,168,158,.8)'), 0.224, 0.116, 1.376);
  const scenes = TABLES.map(([shape, draw]) => put(0.012 - MID / 2, [shape(), draw], MID, 0.076, 1.318));
  // Nuages de tarlatane, sur la première rainure ; ils passent.
  const puffs = [[-0.1, 0.092, 0.034, '#e58fa3'], [0.085, 0.08, 0.03, '#6fc4b9']].map(([u, w, h, c], q) => { const top = []; for (let i = 0; i < 5; i++) for (let j = 0; j <= 8; j++) { const a = Math.PI - (j * Math.PI) / 8, r = w / 10; top.push([Math.max(0, Math.min(w, (i + 0.5) * (w / 5) + r * 1.08 * Math.cos(a))), h * (0.5 + 0.5 * Math.sin((Math.PI * (i + 0.5)) / 5)) - r + r * Math.sin(a)]); } const g = put(u - w / 2, [[[0, 0], ...top, [w, 0]], (g, W, H) => { const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, c); s.addColorStop(1, '#fff3d6'); g.fillStyle = s; g.fillRect(0, 0, W, H); for (let i = 0; i < 5; i++) for (let k = 1; k < 4; k++) trace(g, circleOf((i + 0.5) * (W / 5), H * 0.42, (W / 10) * (1 - k * 0.22), 18, 0.2, 2.9), 'rgba(80,50,34,.4)', 0.0006); trace(g, top, INKY, 0.0018); trace(g, top, '#fffaf0', 0.0009); }], w, h, 1.262); return { g, u: u - w / 2, q }; });
  // Sacs de lest : ils se balancent.
  const rope = stage.mat('#c2a878', { rough: 0.8 }), sack = stage.mat('#b1946a', { rough: 0.8 }), tie = stage.mat('#6f5836', { rough: 0.7 });
  const bags = [[-0.115, 0.075], [-0.088, 0.062], [0.108, 0.066]].map(([u, l]) => { const g = stage.group(V(X(u), 1.3, 0.246)); stage.add(tube([[O, 0, 0], [O, 0, -l]], 0.0011, { sides: 6 }), rope, g); stage.add(turned([[0.0012, 0.0006 - l], [0.0024, -0.003 - l], [0.0064, -0.0095 - l], [0.007, -0.017 - l], [0.0048, -0.0225 - l], [0, -0.0235 - l]].reverse(), null, 20), sack, g); stage.add(hoop(O, 0, -l - 0.0028, 0.0024, 0.0009, 'z', { n: 16 }), tie, g); return g; });
  return (game, dt) => {
    const now = stage.time, page = game.over ? Math.floor(now / 7) % 4 : (game.tableau ?? 0) % 4;
    scenes.forEach((g, i) => { const k = stage.ease(`toile${i}`, i === page ? 1 : 0, i === page ? 3.2 : 6); g.visible = k > 0.01; g.position.y = SLABZ - 0.078 * (1 - k) + 0.0008 * Math.sin(now * 1.9) * k; });
    puffs.forEach(({ g, u, q }) => (g.position.x = u + 0.026 * Math.sin(now * 0.23 + q * 2)));
    bags.forEach((g, i) => { g.rotation.z = 0.07 * Math.sin(now * (1.3 + 0.2 * i) + i); g.rotation.x = 0.05 * Math.sin(now * 1.1 + i * 2); });
  };
}

// ── Cibles
export function face(stage, g, s) {
  const w = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]);
  if (s.name === 'lunette') {
    stage.add(slab(w, 0.026, 0.0028), stage.mat('#2b2119', { rough: 0.3 }), g);
    stage.add(fuse(hoop(O, 0, 0, 0.0102, 0.0012, 'y', { n: 36 }), ...[-1, 1].map((q) => ball3(O + q * (w / 2 - 0.0032), -0.0002, 0.0092, 0.0011, { n: 8 })), ...[-1, 1].map((q) => ball3(O + q * (w / 2 - 0.0032), -0.0002, -0.0092, 0.0011, { n: 8 }))), stage.brass, g).position.z = 0.0018;
    stage.add(new THREE.SphereGeometry(0.0096, 26, 16).scale(1, 1, 0.34).translate(0, 0, 0.001), stage.mat('#f6ecd2', { rough: 0.12 }), g); stage.add(new THREE.SphereGeometry(0.0052, 22, 14).scale(1, 1, 0.34).translate(0, 0, 0.0029), stage.mat('#3f8f88', { rough: 0.1 }), g); stage.add(new THREE.SphereGeometry(0.0026, 16, 10).scale(1, 1, 0.34).translate(0, 0, 0.0041), stage.mat('#0d0a08', { rough: 0.08 }), g);
    return true;
  }
  if (s.name === 'meche') {
    stage.add(slab(w, 0.026, 0.0028), stage.mat('#5d2434', { rough: 0.35 }), g);
    stage.add(fuse(tube([[O - w / 2 + 0.002, -0.0016, -0.011], [O - w / 2 + 0.002, -0.0016, 0.011], [O + w / 2 - 0.002, -0.0016, 0.011], [O + w / 2 - 0.002, -0.0016, -0.011]], 0.0008, { sides: 6, closed: true })), stage.brass, g);
    stage.add(tube(Array.from({ length: 44 }, (_, i) => { const t = i / 43, a = t * 15, r = 0.0026 + 0.0052 * (1 - t); return t > 0.96 ? [O + 0.0095, -0.0028, 0.0045] : [O - 0.006 + r * Math.cos(a), -0.0026, -0.001 + r * Math.sin(a)]; }).slice(0, 41), 0.0009, { sides: 6 }), stage.mat('#e2cf9f', { rough: 0.7 }), g);
    const flame = new THREE.Shape(); flame.moveTo(0, -0.0075); flame.bezierCurveTo(0.0068, -0.0055, 0.0052, 0.001, 0.0005, 0.0085); flame.bezierCurveTo(0, 0.0025, -0.0068, 0.001, 0, -0.0075);
    stage.show.flamme = stage.lamp(new THREE.ExtrudeGeometry(flame, { depth: 0.0012, bevelEnabled: true, bevelSize: 0.0004, bevelThickness: 0.0004, curveSegments: 14 }).translate(0.0125, 0, 0.0016), [1, 0.46, 0.12], g, 0.2).level;
    return true;
  }
  return false;
}
/** Un Sélénite : casque à crête, pinces, os peints. */
export function dropFace(stage, g, s, w) {
  const skin = stage.mat('#5f8f6a', { rough: 0.42 }), bone = stage.mat('#efe6cc', { rough: 0.5 }), dark = stage.mat('#17130f', { rough: 0.3 }), rose = stage.mat('#c9536c', { rough: 0.4 }), e = s.index % 2 ? -1 : 1, put = (geo, m) => (stage.add(geo, m, g).position.z = 0.0013);
  stage.add(slab(w, 0.028, 0.0026).translate(0, 0.014, 0), stage.mat(['#3a3026', '#4a2430', '#1f4a46'][s.index], { rough: 0.4 }), g);
  put(fuse(tube([[O - w / 2 + 0.0014, -0.0002, 0.0014], [O + w / 2 - 0.0014, -0.0002, 0.0014], [O + w / 2 - 0.0014, -0.0002, 0.0266], [O - w / 2 + 0.0014, -0.0002, 0.0266], [O - w / 2 + 0.0014, -0.0002, 0.0014]], 0.0006, { sides: 6 })), stage.brass);
  put(fuse(ball3(O, -0.0008, 0.0195, 0.0042, { sz: 1.15, sy: 0.6, n: 18 }), ball3(O, -0.0006, 0.0112, 0.0045, { sz: 1.15, sy: 0.55, n: 18 }), ...[-1, 1].flatMap((k) => [tube([[O + k * 0.0032, -0.0012, 0.0138], [O + k * 0.0074, -0.0018, 0.0122 + 0.003 * k * e], [O + k * 0.0088, -0.0024, 0.017 + 0.003 * k * e]], 0.0011, { sides: 7, step: 0.0015 }), tube([[O + k * 0.0018, -0.0012, 0.0078], [O + k * (0.0042 + 0.001 * e), -0.0024, 0.0052], [O + k * 0.0032, -0.0014, 0.0022]], 0.0013, { sides: 7, step: 0.0015 }), tube([[O + k * 0.0088, -0.0024, 0.017 + 0.003 * k * e], [O + k * 0.0112, -0.0024, 0.0186 + 0.003 * k * e], [O + k * 0.0102, -0.0024, 0.021 + 0.003 * k * e]], (t) => 0.001 - 0.0005 * t, { sides: 6, step: 0.001 }), tube([[O + k * 0.0088, -0.0024, 0.017 + 0.003 * k * e], [O + k * 0.007, -0.0024, 0.019 + 0.003 * k * e], [O + k * 0.0084, -0.0024, 0.021 + 0.003 * k * e]], (t) => 0.001 - 0.0005 * t, { sides: 6, step: 0.001 })])), skin);
  put(fuse(...[-2, -1, 0, 1, 2].map((i) => tube([[O + i * 0.0011, -0.0012, 0.0232], [O + i * 0.0021, -0.0014, 0.0262]], (t) => 0.0007 - 0.0004 * t, { sides: 5 })), tube([[O, -0.0034, 0.0196], [O + e * 0.0004, -0.0046, 0.0182], [O, -0.0038, 0.0172]], 0.0006, { sides: 5 })), rose);
  put(fuse(...[0.0094, 0.0112, 0.013].map((z) => tube([[O - 0.0024, -0.0028, z - 0.0005], [O, -0.0036, z], [O + 0.0024, -0.0028, z - 0.0005]], 0.0005, { sides: 5, step: 0.0008 })), ...[-1, 1].map((k) => ball3(O + k * 0.0017, -0.0032, 0.0204, 0.0012, { sy: 0.5, n: 10 }))), bone);
  put(fuse(...[-1, 1].map((k) => ball3(O + k * 0.0017, -0.0038, 0.0204, 0.0006, { n: 8 }))), dark);
  return true;
}

const BEACONS = [['orbite-g', 0.034, 0.7], ['mer', (SEA.x0 + SEA.x1) / 2, 0.69], ['comete', RAMPS.comete[0][0], 0.634], ['lune', LUNE.x, 0.79], ['trappe', TRAP.x, 0.69], ['parapluie', RAMPS.parapluie[0][0], 0.634], ['orbite-d', 0.5265, 0.7], ['lunette', X(0.199), 0.685], ['selenite', 0.515, 0.512], ['meche', LEFT + 0.07, 0.511], ['tourniquet', 0.5265, 0.76]];
export function live(stage) {
  const { brass } = stage, w = LANE.right - LEFT - 0.004, sky = stage.panel(w, 0.25, heaven, { px: 1400, level: 0.62 });
  sky.mesh.position.copy(V(LEFT + 0.002 + w / 2, 1.4325, 0.161));
  const run = [backdrop, moon, cannon, sea, flats, mushrooms, umbrella, wheel, crank, spyglass].map((f) => f(stage));
  const print = printed(stage, IRIS, 6, iris, ['#6a3a14', '#ffe2a0']), open = hatchway(stage, IRIS, { need: 6, hub: 0.0125, mats: print.mats, rim: brass }), light = markers(stage, BEACONS);
  const choose = signs(stage, [[RAMPS.comete[0][0], 0.607], [LUNE.x, 0.607], [RAMPS.parapluie[0][0], 0.607]]);
  const vanish = cotton(stage, 12, 23), puffs = stage.table.drops.map((s, i) => ({ s, f: cotton(stage, 10, 31 + i) }));
  void plate;
  return (game, dt) => {
    open(game, dt); light(game, dt); choose(game, dt);
    print.heat.value = 0.4 + 0.25 * game.panels + 0.12 * Math.sin(stage.time * 2.4);
    for (const f of run) f(game, dt);
    const age = (t, span) => { const u = (game.now - (t ?? -9)) / span; return u >= 0 && u < 1 ? Math.max(u, 0.001) : 2; };
    vanish(V(TRAP.x, TRAP.y, 0.012), age(game.poof, 0.8), 0.022);
    puffs.forEach(({ s, f }, i) => f(V((s.a[0] + s.b[0]) / 2 - 0.004, (s.a[1] + s.b[1]) / 2, 0.012), age(game.puffAt?.[i], 0.85), 0.021));
    stage.show.flamme.value = game.tilted ? 0 : game.gear_?.on ? 1.2 + 0.6 * Math.sin(stage.time * 31) : 0.25 + 0.08 * Math.sin(stage.time * 9);
    sky.level.value = game.tilted ? 0.06 : 0.62 + 0.04 * Math.sin(stage.time * 17) * Math.sin(stage.time * 2.3);
  };
}
