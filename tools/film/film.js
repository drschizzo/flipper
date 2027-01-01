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
import TAKES from './prises.js';
import { END, GLIDE, STAGES as PLAN, local } from './partition.js';
import { Crossing, Visit } from './dedans.js';
import { IN } from '../../src/kit/moment.js';
import { insides } from '../../src/view/moments/index.js';
import { veilMaterial } from '../../src/view/materials.js';
import { LEAD, Take, door } from './simule.js';

const params = new URLSearchParams(location.search), W = Number(params.get('w') ?? 1080), H = Number(params.get('h') ?? 1350), FINE = Number(params.get('fin') ?? 1.5), FPS = 60;
const FROM = Number(params.get('de') ?? 0), TO = Math.min(END, Number(params.get('a') ?? END));
// Les tables du film, puis la première encore : la dernière chute y ramène.
const STAGES = [...PLAN, { ...PLAN[0], loop: true }, { ...PLAN[1], beyond: true }].map((q, i) => ({
  ...q, i, take: q.glide ? null : TAKES.plays[q.id],
  ...(q.loop || q.beyond ? { t0: END + q.t0, t1: Infinity, t2: Infinity, dedans: null, envers: false } : {}),
}));
const which = (t) => { let i = 0; while (STAGES[i + 1] && t >= STAGES[i + 1].t0 - 1e-9) i++; return i; };
for (const q of STAGES) { if (q.dedans) q.visit = new Visit(q); if (q.envers) q.cross = new Crossing(q); }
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

// ── L'intérieur des objets, et la machine
const room = { beheld: new Map() }, stub = (id) => ({ entry: { id }, game: { engage: () => {} }, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(34, W / H) });
for (const q of list) if (q.visit) for (const [k, { id }] of q.visit.scenes.entries()) {
  globalThis.etat = `dedans ${id}`;
  const m = k ? stub(id) : M[q.i], [inside] = (await insides(renderer, [m], dive.full)).values(), veil = (inside.iris = veilMaterial());
  veil.mesh = Object.assign(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), veil.material), { renderOrder: 1000, frustumCulled: false, visible: false });
  inside.stage.scene.add(veil.mesh);
  if (!k) { const d = door(id, m.table.places); m.game.door = d.length > 2 ? d : [...d, 0.02]; }
  room.beheld.set(`${q.i}/${k}`, inside);
}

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
const smooth = (t) => t * t * (3 - 2 * t);
/** Avancement de la chute sous la table `q`. Celle qui mène à la longue chute libre en prend la vitesse ; la dernière s'amortit. */
function fall(q, t) {
  const u = Math.max(0, Math.min(1, (t - q.t1) / (q.t2 - q.t1))), low = STAGES[q.i + 1];
  if (q.glide) return low?.loop ? 1 - (1 - u) ** ((q.t2 - q.t1) / GLIDE) : u;
  return low?.glide ? u ** ((q.t2 - q.t1) / GLIDE) : smooth(u);
}
/** Où la bille se pose : la prise choisie, ou droit dans la fenêtre pour les tables qu'on ne fait que traverser. */
const landOf = (q) => (q.take ? q.take.shot : { x: M[q.i].table.well.x, y: M[q.i].table.well.y + 0.02, vx: 0, vy: 0 });

// Le trajet de chaque bille, joué d'avance sur une table neuve : la caméra le connaît, et le suit sans à-coups.
const { World } = await import('../../src/physics/world.js');
for (const q of list) {
  const l = landOf(q);
  if (!q.take) { q.trace = [[0, l.x, l.y, 0.0135]]; continue; }
  const m = M[q.i], plan = await import(`../../src/tables/${q.id}/plan.js`), take = new Take(new m.theme.Game(new World(plan.build())), q.take.shot);
  q.trace = [];
  const end = q.take.secs;
  for (let u = 0; u <= end; u += 1 / 120) { take.to(u + 1e-6); q.trace.push([u, take.ball.x, take.ball.y, take.ball.z]); }
  take.to(end + 0.01);
  q.fell = take.fell;
  if (!take.fell || Math.abs(take.fell.s - end) > 0.002) globalThis.panne = `${q.id} : la prise ne se rejoue pas (${take.fell?.s} au lieu de ${end})`;
}
/** Caméra de la table `q`, `u` secondes après l'arrivée : elle regarde là où la bille va et vient. */
const PORTRAIT = W / H < 1;
const TIPS = [0.84, 0.74, 0.7, 0.78, 0.72, 0.8, 0.7], TURNS = [0.05, 0.16, -0.15, 0.13, -0.16, 0.15, -0.13]; // hauteur du regard et biais, table après table
/** Le regard accompagne le jeu sans le mimer : la bille court dans l'image, la caméra ne fait que dériver vers elle. */
function look(q, u) {
  const sig = 0.5, tr = q.trace, n = tr.length;
  let sx = 0, sy = 0, sw = 0;
  for (let k = -24; k <= 24; k++) {
    const w = Math.exp(-((k / 10) ** 2) / 2), p = tr[Math.max(0, Math.min(n - 1, Math.round((u + (k / 10) * sig) * 120)))];
    sx += w * p[1]; sy += w * p[2]; sw += w;
  }
  const x = sx / sw, y = sy / sw, v = Math.max(0, u), n2 = q.loop || q.i === 0 ? 0 : 1 + ((q.i - 1) % 6);
  const at = q.glide ? [AXIS + 0.62 * (x - AXIS), 0.13 + 0.74 * y, 0] : [AXIS + 0.58 * (x - AXIS), 0.17 + 0.68 * y, 0];
  const turn = q.glide ? 0.1 * Math.sin(q.i * 0.7) : TURNS[n2] * Math.cos(Math.min(3, v * 0.35)), tip = q.glide ? 0.76 : TIPS[n2], far = q.glide ? 0.95 : PORTRAIT ? 0.84 : 0.74;
  return { eye: [at[0] + far * Math.cos(tip) * Math.sin(turn), at[1] - far * Math.cos(tip) * Math.cos(turn), far * Math.sin(tip)], at };
}
function aim(q, t) {
  const m = M[q.i], c = m.camera, { eye, at } = look(q, Math.max(0, local(q, Math.min(t, q.t1))));
  Object.assign(c, { fov: PORTRAIT ? 34 : 30, aspect: W / H, near: 0.05 });
  c.position.copy(V(...eye));
  c.lookAt(V(...at));
  c.updateProjectionMatrix();
  c.updateMatrixWorld();
}

/** Un léger roulis : d'un côté puis de l'autre, et un seul, très lent, pendant toute la chute libre. */
const G0 = PLAN.find((q) => q.glide).t0;
const roll = (q, e, t) => (q.glide ? 0.28 * Math.sin((2 * Math.PI * (t - G0)) / (END - G0)) : 0.16 * (q.i % 2 ? 1 : -1) * Math.sin(Math.PI * e) ** 2);
/** Pose le regard de la chute, vrille comprise. */
function gaze(q, e, t = clock ?? q.t1) {
  const p = P[q.i];
  p.place(e, W / H);
  if (e <= 0) { p.over.near = 0.05; p.over.updateProjectionMatrix(); }
  if (e > 0 || q.glide) for (const c of [p.eye, p.over]) c.rotateZ(roll(q, e, t)), c.updateProjectionMatrix(), c.updateMatrixWorld();
  return p;
}
/** La bille entre deux tables, dans le repère de celle du dessous. Elle part avec l'élan qu'elle avait dans la fenêtre, et arrive avec celui qu'elle
 *  aura sur le plateau : rien ne la prend ni ne la pose. Sur la longue chute, elle passe de fenêtre en fenêtre, toujours à la même distance. */
const T3 = [0, 1, 2, 3].map(() => new THREE.Vector3()), HIGH = 0.62; // part de la distance au plateau, en chute libre
function guest(q, t) {
  const low = STAGES[q.i + 1], w = M[q.i].table.well, land = landOf(low), T = q.t2 - q.t1, u = Math.min(1, (t - q.t1) / T), e = fall(q, t), { eye } = P[q.i], far = gaze(q, e, t).gaze(eye, false).far;
  const from = q.fell ?? { ...landOf(q), z: 0.0135, q: q.was ?? [0, 0, 0, 1] }, b = (q.guest ??= { vx: 0, vy: 0, vz: 0, speed: 1, falling: true, q: [...from.q] });
  // Où elle est à l'écran au départ et à l'arrivée, vers où elle y va, à quelle profondeur, et de quelle grosseur.
  const H1 = 0.02, seen = (x, y, z, size, e2, t2) => {
    gaze(q, e2, t2); eye.updateMatrixWorld();
    const f = P[q.i].gaze(eye, false).far, a = V(x, y, z), d = a.clone().applyMatrix4(eye.matrixWorldInverse), n = a.project(eye);
    return { x: n.x, y: n.y, k: -d.z / f, a: size / -d.z };
  };
  const end = (at, size, e2, t2) => { const [p, n] = [0, H1].map((h) => seen(...at(h), size, e2, t2)); return { ...p, vx: (n.x - p.x) / H1, vy: (n.y - p.y) / H1 }; };
  const s0 = (q.ends ??= end((h) => [HEART.x + (from.x + from.vx * h - w.x) / w.scale, HEART.y + (from.y + from.vy * h - w.y) / w.scale, (from.z + w.depth) / w.scale], 1 / w.scale, 1e-6, q.t1));
  const s1 = (q.endz ??= end((h) => [land.x + land.vx * h, land.y + land.vy * h, 0.0135], 1, 1, q.t2));
  gaze(q, e, t); eye.updateMatrixWorld();
  // L'élan du départ s'éteint contre le bord de la fenêtre ; celui de l'arrivée est déjà le bon quand elle touche le plateau.
  const now = t - q.t1, left = q.t2 - t, h = (p, v, r, z) => (p + (r - p) * (q.glide || low.glide ? u : u * u * (3 - 2 * u)) + v * now * Math.exp(-now / 0.06) * (1 - u) - z * left * Math.exp(-left / 0.3) * u);
  const X = h(s0.x, s0.vx, s1.x, s1.vx), Y = h(s0.y, s0.vy, s1.y, s1.vy);
  // Près de l'œil à mi-chute, puis elle tombe : la hauteur est une parabole, comme pour tout ce qui tombe.
  const up0 = q.glide ? 1 : 0, up1 = low.glide ? 1 : 0, arc = up0 && up1 ? 1 : up1 ? 1 - (1 - u) ** 2 : up0 ? 1 - u * u : 4 * u * (1 - u), k = s0.k + (s1.k - s0.k) * u, depth = far * (k + (HIGH - k) * arc * (up0 || up1 ? 1 : 0.9));
  b.size = s0.a ** (1 - u) * s1.a ** u * (1 + 0.9 * arc) * depth;
  // Le rayon de l'œil qui passe par ce point de l'écran, à cette profondeur.
  const [p, d] = T3; p.set(X, Y, 0.5).unproject(eye); d.copy(p).applyMatrix4(eye.matrixWorldInverse); d.multiplyScalar(depth / -d.z).applyMatrix4(eye.matrixWorld);
  [b.x, b.y, b.z] = [d.x + AXIS, -d.z, d.y];
  const a = (1.6 * (t - q.t1)) / 2, s = Math.sin(a), r = [s * 0.8, s * 0.6, 0, Math.cos(a)], [x, y, z, o] = from.q;
  b.q = [r[3] * x + r[0] * o + r[1] * z - r[2] * y, r[3] * y - r[0] * z + r[1] * o + r[2] * x, r[3] * z + r[0] * y - r[1] * x + r[2] * o, r[3] * o - r[0] * x - r[1] * y - r[2] * z];
  low.was = b.q;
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
function fill(i, camera, zone, level, slid = null) {
  const p = P[i], { portal } = M[i].moving, low = M[i + 1];
  if (!portal) return;
  portal.gain.value = 0;
  if (!p || !low || level >= small.length) return;
  const b = box(p, camera);
  if (b[0] > 1 || b[1] > 1 || b[0] + b[2] < 0 || b[1] + b[3] < 0 || b[2] > 6 || b[2] <= 0) return;
  const c = under(p, camera);
  sheet(low, i + 1, c, b, level + 1, small[level], false);
  portal.map.value = small[level].texture;
  if (slid) { const s = box(p, slid); portal.box.value.set(...s); } // l'image est décalée : la machine et la table du fond partagent leur point de fuite
  else portal.box.value.set((b[0] - zone[0]) / zone[2], (b[1] - zone[1]) / zone[3], b[2] / zone[2], b[3] / zone[3]);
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
// En entrant dans la machine, la bille part du bord de la fenêtre où elle est tombée, à sa taille, et non du milieu en gros plan.
const settle = dive.tunnel.set.bind(dive.tunnel);
dive.tunnel.set = (run, dt, inn) => {
  settle(run, dt, inn);
  const q = list.find((o) => o.cross?.run === run), { ball } = dive.tunnel, k = 1 - inn;
  ball.scale.setScalar(1 - 0.72 * k);
  if (!q?.fell) return;
  const w = M[q.i].table.well, near = (v) => (v / w.r) * 0.0135 * k;
  ball.position.x += near(q.fell.x - w.x); ball.position.y += near(q.fell.y - w.y);
};
/** La table du bas, au fond de la machine : ses fenêtres aussi sont vivantes. */
for (const q of list) if (q.cross && P[q.i]) P[q.i].under = (image, near) => {
  const p = P[q.i], { low, eye } = p, straight = eye.clone();
  straight.clearViewOffset(); straight.updateProjectionMatrix(); straight.updateMatrixWorld();
  fill(q.i + 1, straight, WHOLE, 1, eye);
  low.wear(); low.playfield.material = near ? low.glossy : low.matte;
  const hide = (v) => { for (const o of low.room.children) if (o.userData.ceiling) o.visible = v; low.pane.visible = v; };
  hide(false); renderer.setRenderTarget(image); renderer.render(low.scene, eye); renderer.setRenderTarget(null); hide(true);
};
/** Dans l'objet vedette, ou sur le chemin. */
function visit(q, t, dt) {
  const m = M[q.i], own = room.beheld.get(`${q.i}/0`), { i, run, next, iris } = q.visit.at(t), now = room.beheld.get(`${q.i}/${i}`), through = iris > 0 ? room.beheld.get(`${q.i}/${i + 1}`) : null, shown = own.stage;
  if (through) {
    const { stage } = through, v = now.iris;
    through.set(next, dt); stage.aspect(W / H); stage.mirror(renderer, 6);
    dive.full.setSize(renderer.domElement.width, renderer.domElement.height);
    renderer.setRenderTarget(dive.full); renderer.render(stage.scene, stage.camera); renderer.setRenderTarget(null);
    v.map.value = dive.full.texture; v.aspect.value = W / H; v.center.value.set(0.5, 0.5); v.radius.value = 0.95 * iris ** 1.6; v.mesh.visible = true;
  }
  // La fenêtre de la table suit l'œil qui plonge.
  const reflect = m.reflect; m.reflect = (n) => { reflect.call(m, n); fill(q.i, own.fly, WHOLE, 0); };
  const was = own.decor; Object.assign(own, { stage: now.stage, decor: now.decor });
  // Un seul miroir pour toutes les billes : on le refait en entier dès que l'on change de décor.
  if (through || q.visit.mirrored !== i || run.t < IN || run.out) { now.set(run, 0); now.stage.aspect(W / H); now.stage.mirror(renderer, 6); q.visit.mirrored = i; }
  own.draw(post, scenePass, run, dt);
  Object.assign(own, { stage: shown, decor: was });
  m.reflect = reflect;
  now.iris.mesh.visible = false;
}
/** De très haut, la bille ne refléterait que le vide, et paraîtrait noire : elle reflète la table où elle tombe, vue d'un peu plus bas. */
function gleam(m) {
  const o = m.moving.balls.find((b) => b.ball && b.ball === m.moving.guest);
  if (!o) return m.reflect(6);
  const p = o.mesh.position, x = p.x, y = p.y, z = p.z, c = o.center.value.clone();
  p.set(Math.max(-0.2, Math.min(0.2, x)), Math.min(0.28, y), Math.max(-0.95, Math.min(-0.25, z)));
  o.center.value.copy(p);
  m.reflect(6);
  p.set(x, y, z); o.center.value.copy(c);
}
function draw(q, t, e, dt = 1 / 60) {
  if (q.visit && t > q.visit.T[0] && t < q.visit.T[3]) return visit(q, t, dt);
  if (q.cross && t >= q.t1) {
    const low = STAGES[q.i + 1], l = landOf(low), b = q.cross.ball, run = q.cross.to(t);
    b.goal = { x: l.x, y: l.y, z: 0.0135 };
    q.guest = b;
    return dive.tunnel.draw(post, scenePass, P[q.i], run, b, dt);
  }
  const top = M[q.i], low = M[q.i + 1], p = P[q.i], { portal } = top.moving;
  if (!p) { top.playfield.material = top.glossy; portal.gain.value = 0; top.reflect(6); top.wear(); Object.assign(scenePass, { scene: top.scene, camera: top.camera }); return post.render(); }
  const { veil } = p;
  gaze(q, e, t);
  const b = box(p, p.over), open = Math.max(0, (e - 0.42) / 0.4), veiled = open > 0;
  if (e > 0) {
    gleam(low);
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
  q.run = new Take(M[q.i].game, q.take ? { ...q.take.shot } : { x: 0, y: 0, vx: 0, vy: 0, seed: 1, open: 1e9 });
  if (!q.take) q.run.ball = {}; // on ne fait que la traverser
}
let clock = null, now = 0;
function step(t) {
  const dt = clock === null ? 1 / 60 : Math.max(1e-4, t - clock);
  clock = t;
  now = which(t);
  for (let i = now; i <= Math.min(last, now + 3); i++) aim(STAGES[i], t);
  for (let i = Math.max(first, now - 1); i <= Math.min(last, now + 3); i++) {
    const q = STAGES[i], m = M[i], falling = t >= q.t1 && t < q.t2;
    if (i < now) continue;
    const s = local(q, t);
    if (!(i === now + 1 && STAGES[now].cross && t >= STAGES[now].t1)) m.moving.guest = null; // au sortir de la machine, c'est le puits qui la pose
    if (s > -LEAD) {
      const prev = STAGES[i - 1];
      const had = q.run.ball;
      if (prev?.guest) q.run.q = prev.guest.q;
      const leap = q.visit && t > q.visit.T[0] && t < q.visit.T[3];
      q.run.to(s, (e) => { if (!leap && (q.take || e.type !== 'hit')) m.moving.shake.feel(e); });
      if (!had && q.run.ball && prev?.guest) q.run.ball.fallen = prev.guest;
    }
    if (t >= q.t1 && q.run.ball && m.game.world.balls.includes(q.run.ball)) m.game.world.removeBall(q.run.ball);
    if (q.id === 'comptoir') m.lit = 1; // ses trois cibles ouvrent la fenêtre, comme dans le jeu
    else m.game.ajar = q.glide || t > q.t0 + 0.1;
    if (i === now + 1 && t >= STAGES[now].t1 && !STAGES[now].cross) m.moving.guest = guest(STAGES[now], t);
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
  const v = q0.visit?.T, moving = v && ((t > v[0] - 0.02 && t < v[1]) || (t > v[2] - 0.02 && t < v[3] + 0.02)), inner = v && t >= v[1] && t <= v[2];
  subs ??= moving ? 20 : inner ? 12 : q0.cross && quickly ? 32 : quickly ? 24 : 8;
  for (let k = 0; k < subs; k++) {
    const u = t + ((k / subs) * (q0.cross && quickly ? 0.35 : 0.6)) / FPS, was = clock ?? u;
    step(u);
    frameNo.value = (n * 7 + k * 31) % 997;
    const q = STAGES[now];
    draw(q, u, u >= q.t1 ? fall(q, u) : 0, Math.max(1e-4, u - was));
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
for (const q of list) {
  if (q.cross && P[q.i]) { aim(q, q.t1); aim(STAGES[q.i + 1], q.t2); const { under } = P[q.i]; P[q.i].under = () => {}; await dive.tunnel.rehearse(post, scenePass, P[q.i], lap); P[q.i].under = under; }
  if (q.visit) for (const k of q.visit.scenes.keys()) { const o = room.beheld.get(`${q.i}/${k}`); if (k) { o.set(o.decor.samples()[0], 0.016); o.stage.film(renderer); o.run = null; continue; } aim(q, q.visit.T[0]); const g = M[q.i].game.door; await o.rehearse(post, scenePass, lap); M[q.i].game.door = g; }
}
globalThis.etat = 'prêt';
