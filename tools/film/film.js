// Le film : une chute sans fin, d'une table dans l'autre, en un seul plan. Rendu image par image, sans temps réel :
// `film.shoot(n)` rend l'image n en JPEG. Menée par capture.mjs.
import * as THREE from 'three/webgpu';
import { Fn, attribute, uv, dot, float, fract, length, mix, pass, screenCoordinate, screenUV, sin, smoothstep, uniform, vec2, vec3, vec4, agxToneMapping, renderOutput } from 'three/tsl';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import { useBakery } from '../../src/view/bakery.js';
import { roomReady } from '../../src/view/room.js';
import { load } from '../../src/machine.js';
import { Dive } from '../../src/view/dive.js';
import { V } from '../../src/view/geo.js';
import { AXIS } from '../../src/kit/cabinet.js';
import { HEART } from '../../src/kit/descent.js';
import { COUNTER, TABLES } from '../../src/tables/list.js';
import { END, STAGES as PLAN, time } from './partition.js';
import { LEAD, Take } from './simule.js';

const params = new URLSearchParams(location.search), W = Number(params.get('w') ?? 1080), H = Number(params.get('h') ?? 1350), FINE = Number(params.get('fin') ?? 1.5), FPS = 60;
const FROM = Number(params.get('de') ?? 0), TO = Math.min(END, Number(params.get('a') ?? END));
const book = await fetch('/tools/film/prises.json').then((r) => r.json());
// Les tables du film, puis la première encore : la dernière chute y ramène.
const STAGES = [...PLAN, { ...PLAN[0], loop: true }, { ...PLAN[1], beyond: true }].map((q, i, all) => {
  const t0 = q.beyond ? END + time(q.at) : q.loop ? END : time(q.at), t2 = i === all.length - 3 ? END : time(q.next), t1 = q.next - q.at === 1 ? t0 : time(q.leave);
  return { ...q, i, t0, t1: q.loop || q.beyond ? Infinity : t1, t2: q.loop || q.beyond ? Infinity : t2, quick: q.next - q.at, take: book[q.id] ?? null };
});
const which = (t) => { let i = 0; while (STAGES[i + 1] && t >= STAGES[i + 1].t0 - 1e-9) i++; return i; };
const first = which(Math.max(0, FROM - 1.3)), last = Math.min(STAGES.length - 1, which(TO - 1e-6) + 4);

const renderer = new THREE.WebGPURenderer({ canvas: document.getElementById('view'), antialias: false, powerPreference: 'high-performance' });
await renderer.init();
renderer.toneMapping = THREE.NoToneMapping;
renderer.setPixelRatio(1);
renderer.setSize(Math.round(W * FINE), Math.round(H * FINE), false);
useBakery(renderer);
await roomReady();
const M = [], list = STAGES.slice(first, last + 1);
for (const q of list) {
  globalThis.etat = `table ${q.id}`;
  const m = await load([COUNTER, ...TABLES].find((t) => t.id === q.id), renderer, (e) => { globalThis.panne = e; throw new Error(e); });
  m.game.nested = true;
  m.film();
  M[q.i] = m;
  await new Promise((r) => setTimeout(r));
}
// Le fronton éclairé et son titre se renvoyaient à l'envers sur le bois verni : filmé, on dirait un défaut. Le miroir du plateau l'ignore.
const posters = Object.values(M).map((m) => { let o; m.scene.traverse((c) => { if (c.geometry?.type === 'PlaneGeometry' && Math.abs(c.geometry.parameters.height - 0.44) < 1e-6 && Math.abs(c.position.y - 0.56) < 1e-6) o = c; }); if (!o) throw new Error('fronton introuvable'); return o; });
const render = renderer.render.bind(renderer);
renderer.render = (scene, camera) => {
  if (!scene.name?.includes('[ Reflector ]')) return render(scene, camera);
  posters.forEach((o) => (o.visible = false));
  render(scene, camera);
  posters.forEach((o) => (o.visible = true));
};
const play = { state: 'plonge', ball: null, depth: 0, loop: false, level: 0 };
const dive = new Dive(renderer, list.map((q) => M[q.i]), play), P = [];
dive.passages.forEach((p, k) => (P[first + k] = p));

// ── Image finale : celle du jeu, à peine plus de halo
const exposure = uniform(1.95), frameNo = uniform(0), post = new THREE.RenderPipeline(renderer);
const scenePass = pass(M[first].scene, M[first].camera, { samples: 4, type: THREE.HalfFloatType }), color = scenePass.getTextureNode('output'), glow = bloom(color, 0.24, 0.6, 1.4);
post.outputColorTransform = false;
post.outputNode = Fn(() => {
  const q = screenUV.sub(0.5), far = length(q), split = q.mul(far.mul(far)).mul(0.004);
  const c = vec3(color.sample(screenUV.add(split)).r, color.g, color.sample(screenUV.sub(split)).b).add(glow.rgb.mul(vec3(1.12, 0.95, 0.82))).toVar();
  c.mulAssign(mix(float(1), float(0.58), smoothstep(0.38, 0.9, far)));
  c.addAssign(vec3(0.0016, 0.0015, 0.0019));
  const film = agxToneMapping(c, exposure).toVar(), l = dot(film, vec3(0.2126, 0.7152, 0.0722)).toVar();
  film.assign(mix(vec3(l), film, 1.28));
  film.assign(mix(film, film.mul(film).mul(vec3(3).sub(film.mul(2))), 0.6).max(0));
  const grain = fract(sin(dot(screenCoordinate.xy.add(frameNo), vec2(12.9898, 78.233))).mul(43758.5453)).sub(0.5).mul(0.008);
  return renderOutput(vec4(film.add(grain), 1), THREE.NoToneMapping, THREE.SRGBColorSpace);
})();

// ── La chorégraphie
/** Seconde de la table `q` à l'instant `t` du film : étirée entre deux chocs, pour que chacun tombe sur sa note. */
function local(q, t) {
  const u = t - q.t0, path = q.take?.path;
  if (u <= 0 || !path) return u;
  for (let i = 1; i < path.length; i++) if (u <= path[i][1]) { const [s0, t0] = path[i - 1], [s1, t1] = path[i]; return s0 + ((s1 - s0) * (u - t0)) / (t1 - t0); }
  return path.at(-1)[0] + u - path.at(-1)[1];
}
const inverse = (q, s) => { const { path } = q.take; for (let i = 1; i < path.length; i++) if (s <= path[i][0]) { const [s0, t0] = path[i - 1], [s1, t1] = path[i]; return t0 + ((t1 - t0) * (s - s0)) / (s1 - s0); } return path.at(-1)[1]; };
const smooth = (t) => t * t * (3 - 2 * t);
/** Avancement de la chute sous la table `q`. */
function fall(q, t) {
  const u = Math.max(0, Math.min(1, (t - q.t1) / (q.t2 - q.t1)));
  if (STAGES[q.i + 1]?.loop) return ending(u);
  const flat = q.quick === 1 ? 1 : q.quick === 2 ? 0.45 : 0;
  return smooth(u) * (1 - flat) + u * flat;
}
/** La dernière : elle ralentit, reste suspendue, puis tombe pour de bon. */
const KEYS = [[0, 0], [0.13, 0.5], [0.62, 0.6], [1, 1]];
function ending(u) {
  const v = [4.6, 0.35, 0.35, 0.0];
  let i = 0; while (i < KEYS.length - 2 && u > KEYS[i + 1][0]) i++;
  const [a, p] = KEYS[i], [b, q] = KEYS[i + 1], h = b - a, s = (u - a) / h;
  return (2 * s ** 3 - 3 * s * s + 1) * p + (s ** 3 - 2 * s * s + s) * h * v[i] + (3 * s * s - 2 * s ** 3) * q + (s ** 3 - s * s) * h * v[i + 1];
}
/** Où la bille se pose : la prise choisie, ou droit dans la fenêtre pour les tables qu'on ne fait que traverser. */
const landOf = (q) => (q.take ? { ...q.take.shot, rate: q.take.path[1][0] / q.take.path[1][1] } : { x: M[q.i].table.well.x, y: M[q.i].table.well.y + 0.02, vx: 0, vy: -0.3, rate: 1 });

// Le trajet de chaque bille, joué d'avance sur une table neuve : la caméra le connaît, et le suit sans à-coups.
const { World } = await import('../../src/physics/world.js');
for (const q of list) {
  const l = landOf(q);
  if (!q.take) { q.trace = [[0, l.x, l.y, 0.0135]]; continue; }
  const m = M[q.i], plan = await import(`../../src/tables/${q.id}/plan.js`), take = new Take(new m.theme.Game(new World(plan.build())), q.take.shot);
  q.trace = [];
  const { path } = q.take, end = path.at(-1)[1];
  for (let u = 0; u <= end; u += 1 / 120) { take.to(local(q, q.t0 + u) + 1e-6); q.trace.push([u, take.ball.x, take.ball.y, take.ball.z]); }
  take.to(path.at(-1)[0] + 0.01);
  q.fell = take.fell;
  if (!take.fell || Math.abs(take.fell.s - q.take.fell.s) > 0.002) globalThis.panne = `${q.id} : la prise ne se rejoue pas (${take.fell?.s} au lieu de ${q.take.fell.s})`;
}
/** Caméra de la table `q`, `u` secondes après l'arrivée : elle regarde là où la bille va et vient. */
const PORTRAIT = W / H < 1;
const TIPS = [0.84, 0.66, 0.6, 0.72, 0.62, 0.8, 0.64], TURNS = [0.05, 0.24, -0.26, 0.2, -0.24, 0.26, -0.22]; // hauteur du regard et biais, table après table
function look(q, u) {
  const sig = Math.min(0.42, 0.2 + 0.1 * (q.t1 - q.t0 || 0)), tr = q.trace, n = tr.length;
  let sx = 0, sy = 0, sw = 0;
  for (let k = -24; k <= 24; k++) {
    const v = u + (k / 10) * sig, w = Math.exp(-((k / 10) ** 2) / 2), p = tr[Math.max(0, Math.min(n - 1, Math.round(v * 120)))];
    sx += w * p[1]; sy += w * p[2]; sw += w;
  }
  const x = sx / sw, y = sy / sw, still = q.loop || q.i === 0 ? 1 : 0;
  const v = Math.max(0, u), at = [AXIS + 0.62 * (x - AXIS), 0.13 + 0.74 * y, 0], n2 = still ? 0 : 1 + ((q.i - 1) % 6), turn = TURNS[n2] * Math.cos(Math.min(2.6, v) * 0.9) + 0.25 * (x - AXIS), tip = TIPS[n2], far = (PORTRAIT ? 0.9 : 0.8) * (1 - 0.03 * Math.sin(42 * v) * Math.exp(-v / 0.07));
  return { eye: [at[0] + far * Math.cos(tip) * Math.sin(turn), at[1] - far * Math.cos(tip) * Math.cos(turn), far * Math.sin(tip)], at };
}
function aim(q, t) {
  const m = M[q.i], c = m.camera, { eye, at } = look(q, Math.max(0, Math.min(t, q.t1) - q.t0));
  Object.assign(c, { fov: PORTRAIT ? 34 : 30, aspect: W / H, near: 0.05 });
  c.position.copy(V(...eye));
  c.lookAt(V(...at));
  c.updateProjectionMatrix();
  c.updateMatrixWorld();
}

/** La chute vrille : une fois à droite, une fois à gauche. */
let lull = 0; // avancement en temps de la dernière chute
const roll = (q, e) => STAGES[q.i + 1].loop ? (e > 0.001 && e < 0.9999 ? 0.75 * Math.sin(Math.PI * lull ** 0.8) : 0) : (q.quick === 1 ? 0.3 : 0.42) * (q.i % 2 ? 1 : -1) * Math.sin(Math.PI * e) ** 2;
/** Pose le regard de la chute, vrille comprise. */
function gaze(q, e) {
  const p = P[q.i];
  p.place(e, W / H);
  if (e <= 0) { p.over.near = 0.05; p.over.updateProjectionMatrix(); }
  else for (const c of [p.eye, p.over]) c.rotateZ(roll(q, e)), c.updateProjectionMatrix(), c.updateMatrixWorld();
  return p;
}
/** La bille entre deux tables, dans le repère de celle du dessous : elle garde sa place à l'écran, passe au premier plan, puis se pose. */
const T3 = [0, 1, 2, 3].map(() => new THREE.Vector3());
function guest(q, t) {
  const low = STAGES[q.i + 1], w = M[q.i].table.well, land = landOf(low), u = Math.min(1, (t - q.t1) / (q.t2 - q.t1)), e = fall(q, t), { eye } = gaze(q, e), far = P[q.i].gaze(eye, false).far;
  const from = q.fell ?? { ...landOf(q), z: 0.0135, q: [0, 0, 0, 1] }, b = (q.guest ??= { vx: 0, vy: 0, vz: 0, speed: 1, falling: true, q: [...from.q] });
  // Où elle est à l'écran au départ et à l'arrivée, à quelle profondeur, et de quelle grosseur.
  const end = (x, y, z, size, e2) => {
    gaze(q, e2); eye.updateMatrixWorld();
    const f = P[q.i].gaze(eye, false).far, a = V(x, y, z), d = a.clone().applyMatrix4(eye.matrixWorldInverse), n = a.project(eye);
    return { x: n.x, y: n.y, k: -d.z / f, a: size / -d.z };
  };
  const s0 = (q.ends ??= end(HEART.x + (from.x - w.x) / w.scale, HEART.y + (from.y - w.y) / w.scale, (from.z + w.depth) / w.scale, 1 / w.scale, 1e-6)), s1 = (q.endz ??= end(land.x, land.y, 0.0135, 1, 1));
  gaze(q, e); eye.updateMatrixWorld();
  const hang = low.loop, c = smooth(u), swell = Math.sin(Math.PI * (hang ? Math.min(1, u * 1.02) : u)), m0 = q.quick === 1 ? 2.2 : 1, m1 = low.quick === 1 ? 2.2 : 1;
  const mid = hang ? 0.9 * swell : 0.35 * swell, X = (s0.x + (s1.x - s0.x) * c) * (1 - mid), Y = (s0.y + (s1.y - s0.y) * c) * (1 - mid) + (hang ? 0.16 * swell : 0);
  const depth = far * (s0.k + (s1.k - s0.k) * u) * (1 - 0.45 * Math.max(0, swell)), grow = (m0 + (m1 - m0) * u) * (1 + (hang ? 1.5 : q.quick === 1 ? 0.4 : 2.2) * swell ** 1.5);
  b.size = s0.a ** (1 - u) * s1.a ** u * grow * depth;
  // Le rayon de l'œil qui passe par ce point de l'écran, à cette profondeur.
  const [p, d] = T3; p.set(X, Y, 0.5).unproject(eye); d.copy(p).applyMatrix4(eye.matrixWorldInverse); d.multiplyScalar(depth / -d.z).applyMatrix4(eye.matrixWorld);
  [b.x, b.y, b.z] = [d.x + AXIS, -d.z, d.y];
  const a = ((hang ? 1.2 : 5) * (t - q.t1)) / 2, s = Math.sin(a), r = [s * 0.8, s * 0.6, 0, Math.cos(a)], [x, y, z, o] = from.q;
  b.q = [r[3] * x + r[0] * o + r[1] * z - r[2] * y, r[3] * y - r[0] * z + r[1] * o + r[2] * x, r[3] * z + r[0] * y - r[1] * x + r[2] * o, r[3] * o - r[0] * x - r[1] * y - r[2] * z];
  return b;
}

// ── Dessin : chaque fenêtre montre la vraie table du dessous, dont la fenêtre montre la suivante, et ainsi de suite
const target = (w, h) => { const t = new THREE.RenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 }); t.depthTexture = new THREE.DepthTexture(w, h); return t; };
const small = [1024, 512, 128].map((n) => target(n, n)), full = target(renderer.domElement.width, renderer.domElement.height), tmp = new THREE.Vector3();
/** Rectangle à l'écran de la fenêtre de `p`, vue par `camera`. */
function box(p, camera) {
  let [x0, y0, x1, y1] = [9, 9, -9, -9];
  for (const r of p.rim) { tmp.copy(r).project(camera); const x = tmp.x / 2 + 0.5, y = 0.5 - tmp.y / 2; (x0 = Math.min(x0, x)), (x1 = Math.max(x1, x)), (y0 = Math.min(y0, y)), (y1 = Math.max(y1, y)); }
  return [x0, y0, x1 - x0, y1 - y0];
}
const under = (p, camera) => { const c = camera.clone(); c.clearViewOffset(); c.position.sub(p.origin).divideScalar(p.well.scale); c.near = camera.near / p.well.scale > 0.05 ? 0.05 : camera.near / p.well.scale; c.far = 60; c.updateProjectionMatrix(); c.updateMatrixWorld(); return c; };
const SIZE = 4096;
/** Dessine dans la fenêtre de `i` la table `i + 1`, vue par `camera` (qui regarde `i`) ; `zone` : la part de l'écran où `i` est dessinée. */
function fill(i, camera, zone, level) {
  const p = P[i], { portal } = M[i].moving, low = M[i + 1];
  if (!portal) return;
  portal.gain.value = 0;
  if (!p || !low || level >= small.length) return;
  const b = box(p, camera);
  if (b[0] > 1 || b[1] > 1 || b[0] + b[2] < 0 || b[1] + b[3] < 0 || b[2] > 6 || b[2] <= 0) return;
  const c = under(p, camera);
  sheet(low, i + 1, c, b, level + 1, small[level], false);
  portal.map.value = small[level].texture;
  portal.box.value.set((b[0] - zone[0]) / zone[2], (b[1] - zone[1]) / zone[3], b[2] / zone[2], b[3] / zone[3]);
  portal.gain.value = 1.9 * (M[i].lit ?? 1);
}
function sheet(m, i, camera, zone, level, into, near) {
  fill(i, camera, zone, level);
  if (near) camera.clearViewOffset(); else camera.setViewOffset(SIZE, (SIZE * H) / W, zone[0] * SIZE, (zone[1] * SIZE * H) / W, zone[2] * SIZE, (zone[3] * SIZE * H) / W);
  camera.updateProjectionMatrix();
  m.wear();
  m.playfield.material = near ? m.glossy : m.matte;
  for (const o of m.room.children) if (o.userData.ceiling) o.visible = false;
  m.pane.visible = false;
  renderer.setRenderTarget(into);
  renderer.render(m.scene, camera);
  renderer.setRenderTarget(null);
  m.pane.visible = true;
  for (const o of m.room.children) if (o.userData.ceiling) o.visible = true;
}
const WHOLE = [0, 0, 1, 1];
function draw(q, t, e) {
  const top = M[q.i], low = M[q.i + 1], p = P[q.i], { portal } = top.moving;
  if (!p) { top.playfield.material = top.glossy; portal.gain.value = 0; top.reflect(6); top.wear(); Object.assign(scenePass, { scene: top.scene, camera: top.camera }); return post.render(); }
  const { veil } = p;
  gaze(q, e);
  const b = box(p, p.over), open = Math.max(0, (e - 0.42) / 0.4), veiled = open > 0;
  if (e > 0) {
    low.reflect(6);
    p.eye.clearViewOffset(); p.eye.updateProjectionMatrix(); p.eye.updateMatrixWorld();
    sheet(low, q.i + 1, p.eye, WHOLE, 1, full, true);
    portal.map.value = full.texture;
    portal.box.value.set(0, 0, 1, 1);
    veil.gain.value = 1 + 0.9 * (1 - e) ** 2;
    portal.gain.value = veil.gain.value;
  } else fill(q.i, p.over, WHOLE, 0);
  if (!veiled) top.reflect(e > 0 ? 2 : 6);
  top.wear();
  top.playfield.material = veiled ? top.matte : top.glossy;
  veil.mesh.visible = veiled;
  top.pane.visible = !veiled;
  veil.map.value = full.texture;
  veil.aspect.value = W / H;
  veil.center.value.set(b[0] + b[2] / 2, b[1] + b[3] / 2);
  veil.radius.value = (b[3] / 2) * 0.96 + open ** 2 * 2.6;
  Object.assign(scenePass, { scene: top.scene, camera: p.over });
  post.render();
  veil.mesh.visible = false;
  top.pane.visible = true;
}


// ── Le temps
for (const q of list) {
  q.run = new Take(M[q.i].game, q.take ? { ...q.take.shot, open: q.take.shot.open } : { x: 0, y: 0, vx: 0, vy: 0, seed: 1, open: 1e9 });
  if (!q.take) q.run.ball = {}; // on ne fait que la traverser
}
let clock = null, now = 0;
function step(t) {
  const dt = clock === null ? 1 / 60 : Math.max(1e-4, t - clock);
  clock = t;
  now = which(t);
  if (STAGES[now + 1]?.loop) lull = Math.max(0, Math.min(1, (t - STAGES[now].t1) / (STAGES[now].t2 - STAGES[now].t1)));
  for (let i = now; i <= Math.min(last, now + 3); i++) aim(STAGES[i], t);
  for (let i = Math.max(first, now - 1); i <= Math.min(last, now + 3); i++) {
    const q = STAGES[i], m = M[i], falling = t >= q.t1 && t < q.t2;
    if (i < now) continue;
    const s = local(q, t);
    m.moving.guest = null;
    if (s > -LEAD) {
      const prev = STAGES[i - 1];
      const had = q.run.ball;
      if (prev?.guest) q.run.q = prev.guest.q;
      q.run.to(s, (e) => { if (q.take || e.type !== 'hit') m.moving.shake.feel(e); });
      if (!had && q.run.ball && prev?.guest) q.run.ball.fallen = prev.guest;
    }
    if (t >= q.t1 && q.run.ball && m.game.world.balls.includes(q.run.ball)) m.game.world.removeBall(q.run.ball);
    // La fenêtre : le Comptoir ouvre ses trois quartiers sur trois chocs, les suivantes s'ouvrent à l'arrivée.
    if (q.id === 'comptoir') { const hits = q.take.path.slice(1, -1).map((k) => k[1]); for (let k = 0; k < 3; k++) if (t - q.t0 >= hits[Math.min(hits.length - 1, k)] - 0.001) m.game.blades.set(k + 1, 0); m.lit = 1; }
    else m.game.ajar = q.quick <= 4 || t > q.t0 + 0.1;
    if (i === now + 1 && t >= STAGES[now].t1) m.moving.guest = guest(STAGES[now], t);
    m.moving.time = 20 + t - q.t0 - dt; // la même horloge pour la première table et son retour
    m.update(dt);
  }
}
const lap = () => renderer.backend.device.queue.onSubmittedWorkDone();
/** L'image `n`, floue de son propre mouvement : `subs` instants pendant que l'obturateur est ouvert. */
const sum = document.createElement('canvas'); sum.width = W; sum.height = H;
const pen = sum.getContext('2d', { colorType: 'float16', willReadFrequently: false });
pen.imageSmoothingQuality = 'high';
async function shoot(n, subs = null) {
  const t = n / FPS, q0 = STAGES[which(t)], quickly = t > q0.t1 - 0.01;
  subs ??= quickly ? 32 : 8;
  for (let k = 0; k < subs; k++) {
    const u = t + ((k / subs) * 0.6) / FPS;
    step(u);
    frameNo.value = (n * 7 + k * 31) % 997;
    const q = STAGES[now];
    draw(q, u, u >= q.t1 ? fall(q, u) : 0);
    pen.globalAlpha = 1 / (k + 1);
    pen.drawImage(renderer.domElement, 0, 0, W, H);
    if (k % 4 === 3) await lap();
  }
  const blob = await new Promise((r) => sum.toBlob(r, 'image/jpeg', 0.97));
  await fetch(`${params.get('port') ? `http://127.0.0.1:${params.get('port')}` : ''}/${String(n).padStart(5, '0')}.jpg`, { method: 'POST', mode: 'no-cors', body: await blob.arrayBuffer() });
}
/** Laisse les tables s'éveiller avant l'image `n`, sans rien dessiner. */
function wake(n, secs = 1.2) { for (let k = Math.round(secs * 60); k > 0; k--) step(n / FPS - k / 60); }
globalThis.film = { shoot, wake, STAGES, M, P, step, draw, frames: Math.round(END * FPS), exposure };
globalThis.etat = 'prêt';
