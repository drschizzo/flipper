import * as THREE from 'three/webgpu';
import { Fn, float, length, mix, pass, screenUV, smoothstep, uniform, vec3, vec4, acesFilmicToneMapping, renderOutput, screenCoordinate, fract, sin, dot, vec2 } from 'three/tsl';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import { useBakery } from './view/bakery.js';
import { World, DT } from './physics/world.js';
import { AXIS, BACK, H, LANE, W } from './kit/cabinet.js';
import { domes, openings, signature, staticParts } from './view/parts.js';
import { apronArt, cardsArt } from './view/draw.js';
import { domeMaterial, env, insertLevels, insertMaterial, levels, playfieldMaterial, staticMaterial, translite, useTheme, varnishMirror } from './view/materials.js';
import { Stage } from './view/stage.js';
import { buildRoom } from './view/room.js';
import { V } from './view/geo.js';
import { Sound } from './audio.js';
import { Dmd } from './dmd.js';
import { TABLES } from './tables/list.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const entry = TABLES.find((t) => t.id === params.get('table'));
const fail = (text) => { $('wait').textContent = text; throw new Error(text); };
document.title = entry.title;
if (!navigator.gpu) fail('Ce jeu demande un navigateur récent avec WebGPU (Chrome, Edge ou Safari 26).');

const renderer = new THREE.WebGPURenderer({ canvas: $('view'), antialias: false, powerPreference: 'high-performance' });
await renderer.init();
renderer.toneMapping = THREE.NoToneMapping;
useBakery(renderer);

const themes = import.meta.glob('./tables/*/index.js');
const theme = { ...(await themes[`./tables/${entry.id}/index.js`]()), id: entry.id };
const { INSERTS } = theme;
useTheme(theme);

// ── Lumière précalculée
const { parts, table } = staticParts(theme);
const [info, floorData, pieceData] = await Promise.all([
  fetch(`bake/${theme.id}/table.json`).then((r) => r.json()),
  fetch(`bake/${theme.id}/plateau.bin`).then((r) => r.arrayBuffer()),
  fetch(`bake/${theme.id}/pieces.bin`).then((r) => r.arrayBuffer()),
]).catch(() => fail('Lumière précalculée absente : lancer « npm run bake ».'));
// En ligne, seul le nombre de sommets compte : d'un navigateur à l'autre, le dernier chiffre des sinus peut changer.
const stale = import.meta.env.DEV ? info.signature !== signature(parts) : JSON.stringify(info.kinds) !== JSON.stringify([...parts].map(([kind, g]) => [kind, g.attributes.position.count]));
if (stale) fail('La table a changé depuis le calcul de la lumière : lancer « npm run bake ».');
const lights = Array.from({ length: info.groups }, (_, g) => {
  const n = info.nx * info.ny * 4;
  const t = new THREE.DataTexture(new Uint16Array(floorData, g * n * 2, n), info.nx, info.ny, THREE.RGBAFormat, THREE.HalfFloatType);
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
});

// ── Scène
const scene = new THREE.Scene();
const room = buildRoom(theme.LAMPS);
scene.add(room);
const board = new THREE.Group(); // la table : elle bouge quand on la secoue
scene.add(board);
const probe = new THREE.PMREMGenerator(renderer);
const probeRoom = new THREE.Scene();
const roomTwin = buildRoom(theme.LAMPS);
probeRoom.add(roomTwin);
const probeTarget = probe.fromScene(probeRoom, 0, 0.05, 20, { size: 256 });
env.texture = probeTarget.texture;

const canvasMap = (c, aniso = 16) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
};
const artwork = theme.art();
const maps = { art: canvasMap(artwork), apron: canvasMap(apronArt({ ...entry, font: theme.font, motif: theme.motif })), cards: canvasMap(cardsArt(theme.cards, { font: theme.font, ...theme.paper })), plastics: theme.plastics ? canvasMap(theme.plastics()) : null };
let at = 0;
for (const [kind, g] of parts) {
  const n = g.attributes.position.count;
  const buffer = new THREE.InterleavedBuffer(new Uint8Array(pieceData, at * 16, n * 16), 16);
  for (let k = 0; k < 4; k++) g.setAttribute(`light${k}`, new THREE.InterleavedBufferAttribute(buffer, 4, k * 4, true));
  at += n;
  const m = new THREE.Mesh(g, staticMaterial(kind, info.range, maps));
  m.name = kind;
  if (kind === 'clear') m.renderOrder = 5;
  if (kind === 'edge') m.renderOrder = 6;
  board.add(m);
}
const outline = new THREE.Shape([[0.001, -0.05], [W, -0.05], [W, H], [0.001, H]].map(([x, y]) => new THREE.Vector2(x - AXIS, y)));
for (const { x, y, r } of openings(table)) outline.holes.push(new THREE.Path().absarc(x - AXIS, y, r, 0, Math.PI * 2, true));
const mirror = varnishMirror();
board.add(mirror.target);
const glossy = playfieldMaterial(maps.art, lights, { mirror });
const matte = playfieldMaterial(maps.art, lights);
const playfield = new THREE.Mesh(new THREE.ShapeGeometry(outline, 48).rotateX(-Math.PI / 2), glossy);
board.add(playfield);

// Fronton éclairé, derrière la table : l'affiche de la machine. On le voit surtout dans les chromes.
const back = uniform(1);
{
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 800;
  const g = c.getContext('2d'), a = artwork;
  g.drawImage(a, 0, a.height * 0.12, a.width, a.width * 0.78, 0, 0, 1024, 800);
  const dim = g.createLinearGradient(0, 0, 0, 800);
  dim.addColorStop(0, 'rgba(0,0,0,.65)'); dim.addColorStop(0.45, 'rgba(0,0,0,.1)'); dim.addColorStop(1, 'rgba(0,0,0,.6)');
  g.fillStyle = dim; g.fillRect(0, 0, 1024, 800);
  g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 22; g.strokeStyle = '#120a06'; g.fillStyle = '#ffd98a';
  let size = 150;
  do g.font = `bold ${size--}px ${theme.font ?? 'Georgia, serif'}`; while (g.measureText(entry.title.toUpperCase()).width > 930);
  g.strokeText(entry.title.toUpperCase(), 512, 190); g.fillText(entry.title.toUpperCase(), 512, 190);
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.03, 0.44), translite(canvasMap(c), back));
  poster.position.copy(V(W / 2, BACK + 0.012, 0.56));
  board.add(poster);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(W + 0.03, 0.52, 0.12), new THREE.MeshBasicNodeMaterial({ color: 0x0b0705 }));
  frame.position.copy(V(W / 2, BACK + 0.075, 0.56));
  board.add(frame);
}

const inserts = (() => {
  const pos = [], uvs = [], tint = [], data = [], idx = [];
  INSERTS.forEach((q, i) => {
    const c = new THREE.Color(q.color), R = q.r * 1.2, a = q.arrow ?? 0, b = pos.length / 3;
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const k = q.arrow === undefined ? R : R * 1.38;
      const p = V(q.x + k * (u * Math.cos(a) - v * Math.sin(a)), q.y + k * (u * Math.sin(a) + v * Math.cos(a)), 0.00012);
      pos.push(p.x, p.y, p.z); uvs.push((u + 1) / 2, (v + 1) / 2); tint.push(c.r, c.g, c.b); data.push(i, q.arrow === undefined ? 0 : 1, k / 1.2, a);
    }
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  });
  const g = new THREE.BufferGeometry();
  for (const [n, d, s] of [['position', pos, 3], ['uv', uvs, 2], ['tint', tint, 3], ['info', data, 4]]) g.setAttribute(n, new THREE.Float32BufferAttribute(d, s));
  g.setIndex(idx);
  const m = new THREE.Mesh(g, insertMaterial(lights));
  m.renderOrder = 1;
  board.add(m);
  return m;
})();
void inserts;

const world = new World(table);
const game = new theme.Game(world);
try { game.best = Number(localStorage.getItem(`${theme.id}.record`)) || 0; } catch { /* navigation privée : pas de mémoire */ }
const flashes = table.bumpers.map(() => uniform(0));
for (const [kind, g] of theme.noDomes ? [] : domes(table)) {
  const i = Number(kind.at(-1));
  const m = new THREE.Mesh(g, domeMaterial(flashes[i], theme.DOMES?.[i % theme.DOMES.length]));
  m.renderOrder = 3;
  board.add(m);
}
const moving = new Stage(board, world, lights, theme);

// ── Caméra : la table entière, vue du joueur
const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 30);
const VIEWS = [
  { eye: [AXIS + 0.012, -0.62, 1.06], look: [AXIS + 0.012, 0.52, 0] },
  { eye: [AXIS + 0.012, -0.5, 0.76], look: [AXIS + 0.012, 0.47, 0] },
  ...theme.VIEWS,
  { eye: [AXIS, -0.12, 0.17], look: [AXIS, 0.2, 0.0], fov: 40 },
];
/** Point de vue rapproché que la table impose par moments (étage du dessous, plateau du haut). */
const PEEK = theme.PEEK ?? { eye: [AXIS, 0, 0.5], look: [AXIS, 0.4, 0], fov: 35, when: () => false };
let peek = 0, widest = 45, tilt = 0;
const FRAME = [[-0.018, -0.07, 0.07], [0.6205, -0.07, 0.07], [-0.018, -0.045, 0.1], [0.6205, -0.045, 0.1], ...theme.TOP];
let view = Number(params.get('vue') ?? 0);
const follow = new THREE.Vector2();
function placeCamera(dt) {
  const v = VIEWS[view % VIEWS.length];
  const b = game.playing.reduce((m, o) => (!m || o.y < m.y ? o : m), null);
  const goal = b && !v.fov ? [(b.x - AXIS) * 0.05, (b.y - 0.45) * 0.045] : [0, 0];
  const k = 1 - Math.exp(-dt * 2.2);
  follow.x += (goal[0] - follow.x) * k;
  follow.y += (goal[1] - follow.y) * k;
  const under = PEEK.when(game);
  peek += ((under ? 1 : 0) - peek) * (1 - Math.exp(-dt * 3.2));
  const w = peek * peek * (3 - 2 * peek), blend = (p, q) => p + (q - p) * w;
  camera.position.copy(V(blend(v.eye[0] + follow.x, PEEK.eye[0]), blend(v.eye[1] + follow.y, PEEK.eye[1]), blend(v.eye[2], PEEK.eye[2])));
  camera.lookAt(V(blend(v.look[0] + follow.x * 0.6, PEEK.look[0]), blend(v.look[1] + follow.y, PEEK.look[1]), blend(v.look[2], PEEK.look[2])));
  if (v.fov) camera.fov = v.fov;
  else {
    // Champ : tout le jeu dans la fenêtre, centré en hauteur, quelle que soit sa forme.
    let wide = widest;
    if (w < 0.002) {
      let tan = 0;
      for (let turn = 0; turn < 2; turn++) {
        camera.updateMatrixWorld();
        let low = Infinity, high = -Infinity;
        tan = 0;
        for (const [x, y, z] of FRAME) {
          const p = V(x, y, z).applyMatrix4(camera.matrixWorldInverse);
          const a = Math.atan2(p.y, -p.z);
          low = Math.min(low, a);
          high = Math.max(high, a);
          tan = Math.max(tan, Math.abs(p.y / p.z), Math.abs(p.x / p.z) / camera.aspect);
        }
        if (turn === 0) camera.rotateX(tilt = (low + high) / 2);
      }
      wide = widest = (2 * Math.atan(tan * 1.012) * 180) / Math.PI;
    } else camera.rotateX(tilt * (1 - w));
    camera.fov = blend(wide, PEEK.fov);
  }
  camera.updateProjectionMatrix();
}

// ── Image finale
const exposure = uniform(1.3);
const frameNo = uniform(0);
const post = new THREE.RenderPipeline(renderer);
const scenePass = pass(scene, camera, { samples: 4, type: THREE.HalfFloatType });
const color = scenePass.getTextureNode('output');
const glow = bloom(color, 0.16, 0.55, 1.6);
post.outputColorTransform = false;
post.outputNode = Fn(() => {
  const c = color.rgb.add(glow.rgb).toVar();
  c.assign(mix(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), c, 1.16).max(0)); // la courbe de film délave : on le compense avant
  const q = screenUV.sub(0.5);
  c.mulAssign(mix(float(1), float(0.55), smoothstep(0.35, 0.85, length(q))));
  const film = acesFilmicToneMapping(c, exposure);
  const grain = fract(sin(dot(screenCoordinate.xy.add(frameNo), vec2(12.9898, 78.233))).mul(43758.5453)).sub(0.5).mul(0.006);
  return renderOutput(vec4(film.add(grain), 1), THREE.NoToneMapping, THREE.SRGBColorSpace);
})();
void vec3;

const PIXELS = { haute: 3.4e6, moyenne: 2.1e6, basse: 1.2e6 }[params.get('qualite') ?? 'haute'] ?? 3.4e6;
function resize() {
  const [w, h] = [innerWidth, innerHeight];
  renderer.setPixelRatio(Math.min(devicePixelRatio, Math.sqrt(PIXELS / (w * h))));
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
}
addEventListener('resize', resize);
resize();

// ── Commandes : chaque appui est daté, et appliqué au pas de calcul de son instant exact
const sound = new Sound(theme.songs);
const queue = [];
const at0 = { real: 0, sim: 0 };
const LEFT_KEYS = new Set(['ShiftLeft', 'ArrowLeft', 'KeyQ', 'KeyA']);
const RIGHT_KEYS = new Set(['ShiftRight', 'ArrowRight', 'KeyM', 'KeyL']);
const push = (time, act) => queue.push({ time, act });
const flip = (side, on) => () => {
  // Un bouton lève tous les batteurs de son côté, à l'étage aussi.
  for (const f of world.flippers) if ((f.side > 0 ? 0 : 1) === side) f.pressed = on && !game.tilted && !game.over;
};
const down = new Set();
let paused = false;
function key(e, on) {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const c = e.code;
  if (on && down.has(c)) return e.preventDefault();
  on ? down.add(c) : down.delete(c);
  if (on) sound.start();
  const t = e.timeStamp;
  if (LEFT_KEYS.has(c)) push(t, flip(0, on));
  else if (RIGHT_KEYS.has(c)) push(t, flip(1, on));
  else if (c === 'Space' || c === 'ArrowDown') push(t, () => (on ? (table.plunger.holding = true) : table.plunger.release()));
  else if (!on) return;
  else if (c === 'Enter') push(t, () => game.over && game.start());
  else if (c === 'KeyF') push(t, () => world.nudge(1, 0.25));
  else if (c === 'KeyJ') push(t, () => world.nudge(-1, 0.25));
  else if (c === 'ArrowUp') push(t, () => world.nudge(0, 1));
  else if (c === 'Escape') location.search = '';
  else if (c === 'KeyC') view++;
  else if (c === 'KeyP') paused = !paused;
  else if (c === 'KeyN') sound.toggleMusic();
  else if (c === 'KeyI') $('stats').hidden = !$('stats').hidden;
  else return;
  e.preventDefault();
}
addEventListener('keydown', (e) => key(e, true));
addEventListener('keyup', (e) => key(e, false));
const release = () => {
  down.clear();
  for (const f of world.flippers) f.pressed = false;
  if (table.plunger.holding) table.plunger.release();
};
addEventListener('blur', release);
document.addEventListener('visibilitychange', () => document.hidden && release());
// Tactile : moitié gauche, moitié droite ; en bas à droite, le lance-bille.
const fingers = new Map();
$('view').addEventListener('pointerdown', (e) => {
  sound.start();
  if (game.over) return push(e.timeStamp, () => game.start());
  if (e.pointerType === 'mouse') return;
  const lane = world.balls.some((b) => b.x > LANE.wall && b.y < 0.12) && e.clientX > innerWidth / 2 && e.clientY > innerHeight * 0.6;
  const act = lane ? 'lance' : e.clientX < innerWidth / 2 ? 0 : 1;
  fingers.set(e.pointerId, act);
  push(e.timeStamp, lane ? () => (table.plunger.holding = true) : flip(act, true));
});
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (e) => {
  if (!fingers.has(e.pointerId)) return;
  const act = fingers.get(e.pointerId);
  fingers.delete(e.pointerId);
  push(e.timeStamp, act === 'lance' ? () => table.plunger.release() : flip(act, false));
});

// ── Boucle
const dmd = new Dmd($('dmd'), theme);
const meter = { times: [], phys: 0, cpu: 0, n: 0, since: 0 };
let last = 0;
function drainEvents() {
  for (const e of world.events) {
    sound.event(e);
    game.on(e);
  }
  world.events.length = 0;
}
function simulate(now) {
  // L'image montre l'instant présent ; après une pause ou un blocage, le temps perdu n'est pas rattrapé.
  if (now - at0.real > 100 || !at0.real) at0.real = now;
  const base = at0.sim, start = at0.real;
  queue.sort((a, b) => a.time - b.time);
  while (queue.length && queue[0].time <= now) {
    const q = queue.shift();
    world.advance(base + Math.max(0, q.time - start) / 1000);
    q.act();
  }
  world.advance(base + (now - start) / 1000);
  at0.real = now;
  at0.sim = base + (now - start) / 1000;
}
const ease = (g, goal, k) => (levels.array[g] += (goal - levels.array[g]) * k);
function showLights(dt) {
  const k = 1 - Math.exp(-dt * 14);
  const off = game.tilted ? 0 : 1;
  ease(0, game.tilted ? 0.35 : 1, k * 0.4);
  const now = world.time;
  const show = now < (game.burst ?? 0) ? 0.25 + 1.5 * (Math.floor(now * 14) % 2) : game.away?.() && game.playing.length === 1 ? 0.35 : game.multiball ? 0.75 + 0.5 * Math.sin(now * 9) ** 2 : 1.15;
  ease(1, off * show, now < (game.burst ?? 0) ? 1 - Math.exp(-dt * 45) : k);
  const hit = Math.max(0, ...table.bumpers.map((b) => b.fire));
  ease(2, off * (0.3 + 1.6 * hit), 1 - Math.exp(-dt * 40));
  ease(3, off * (game.mood?.(now) ?? 1), k);
  back.value += ((game.tilted ? 0.05 : 0.95 + 0.25 * Math.sin(now * 1.7) ** 8) - back.value) * k;
  table.bumpers.forEach((b, i) => (flashes[i].value += ((b.fire > 0 ? 1 : 0.06 * off) - flashes[i].value) * (1 - Math.exp(-dt * 45))));
  INSERTS.forEach((q, i) => (insertLevels.array[i] += (game.light(q.name) - insertLevels.array[i]) * (1 - Math.exp(-dt * 30))));
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
  const t0 = performance.now();
  if (!paused && !globalThis.__stop) {
    simulate(t0);
    drainEvents();
    game.update();
    for (const s of game.sounds.splice(0)) {
      sound.game(s);
      if (s.kind === 'over') try { localStorage.setItem(`${theme.id}.record`, game.best); } catch { /* idem */ }
    }
  } else at0.real = 0;
  const t1 = performance.now();
  sound.roll(paused ? [] : world.balls.filter((b) => !b.held));
  showLights(dt);
  moving.update(game, dt);
  placeCamera(dt);
  sound.setMusic(paused ? null : game.music);
  dmd.draw(game, now);
  frameNo.value = (frameNo.value + 7) % 997;
  moving.reflect(renderer, scene, () => (playfield.material = matte), () => (playfield.material = glossy));
  post.render();
  const t2 = performance.now();
  if (last) meter.times.push(now - last);
  meter.phys += t1 - t0;
  meter.cpu += t2 - t0;
  meter.n++;
  if (now - meter.since > 1000) {
    const s = meter.times.sort((a, b) => a - b);
    const q = (p) => s[Math.min(s.length - 1, Math.floor(p * s.length))]?.toFixed(1);
    globalThis.__mesures = { ips: +((1000 * meter.n) / (now - meter.since)).toFixed(1), median: q(0.5), pire1: q(0.99), max: q(1), physique: +(meter.phys / meter.n).toFixed(2), processeur: +(meter.cpu / meter.n).toFixed(2), taille: `${$('view').width}×${$('view').height}` };
    if (!$('stats').hidden) { const m = globalThis.__mesures; $('stats').textContent = `${m.ips} images/s\nimage la plus lente ${m.max} ms\nphysique ${m.physique} ms\nprocesseur ${m.processeur} ms\n${m.taille}`; }
    Object.assign(meter, { times: [], phys: 0, cpu: 0, n: 0, since: now });
  }
  last = now;
}

// La sonde filme la table éclairée : les métaux se reflètent les uns les autres, et non une salle vide.
moving.update(game, 0.001);
showLights(10);
playfield.material = matte;
moving.balls.forEach((o) => (o.mesh.visible = false));
probe.fromScene(scene, 0, 0.01, 20, { size: 256, position: V(AXIS, 0.56, 0.22), renderTarget: probeTarget });
playfield.material = glossy;

globalThis.jeu = { theme, world, game, table, camera, renderer, moving, sound, peek: () => peek, playfield, exposure, DT, setView: (v) => (view = v), scene, VIEWS };
// Répétition derrière le rideau : tout est dessiné une fois, même ce qui est caché ou hors champ, et l'on attend la
// carte graphique. Sans cela, elle prépare ses programmes pendant la partie et l'image se fige à la première visite.
const drawn = () => renderer.backend.device?.queue.onSubmittedWorkDone();
{
  const put = [];
  scene.traverse((o) => { put.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; });
  post.render();
  for (const [o, visible, culled] of put) Object.assign(o, { visible, frustumCulled: culled });
  await drawn();
  for (let i = 0; i < 3; i++) { frame(performance.now()); await drawn(); }
  Object.assign(meter, { times: [], phys: 0, cpu: 0, n: 0, since: performance.now() });
  last = at0.real = 0;
}
renderer.setAnimationLoop(frame);
$('wait').classList.add('done');
