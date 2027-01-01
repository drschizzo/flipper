import * as THREE from 'three/webgpu';
import { Fn, float, length, mix, pass, screenUV, smoothstep, uniform, vec3, vec4, agxToneMapping, renderOutput, screenCoordinate, fract, sin, dot, vec2 } from 'three/tsl';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import { useBakery } from './view/bakery.js';
import { DT } from './physics/world.js';
import { advance } from './kit/clock.js';
import { Descent } from './kit/descent.js';
import { warm } from './view/warm.js';
import { LANE } from './kit/cabinet.js';
import { load, pack } from './machine.js';
import { Dive, target } from './view/dive.js';
import { insides } from './view/moments/index.js';
import { Conductor } from './kit/moment.js';
import { roomReady } from './view/room.js';
import { Sound, prepare } from './audio.js';
import { Dmd } from './dmd.js';
import { Bilan } from './ui/bilan.js';
import { honours } from './view/bonus.js';
import { Fil, Verdict, Seuil } from './ui/fil.js';
import { Regles } from './ui/regles.js';
import { broken, panne } from './ui/panne.js';
import { V } from './view/geo.js';
import { frugal } from './view/regime.js';
import { plainImage } from './view/image.js';
import { Career } from './career.js';
import { OPENABLE, TABLES, readRoute, route } from './tables/list.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
// Une table seule, ou la descente : des tables emboîtées dans la même page.
const nested = params.has('descente');
let store = null;
try { store = localStorage; } catch { /* sans mémoire, la carrière dure le temps de la page */ }
const career = new Career(OPENABLE, store), trial = params.has('essai');
/** Ce que la carrière permet (`&libre` : tout, pour le développement). */
const may = params.has('libre') ? {} : { open: (id) => career.open(id), met: (id) => career.met(id) }, stage = params.get('stage');
const chosen = readRoute(params.get('route'), may);
const entries = nested ? chosen ?? route({ won: (id) => career.won(id), free: (id) => career.open(id), must: [(may.met?.(stage) ?? stage) ? stage : career.hunt].filter(Boolean), avoid: career.tired }) : [TABLES.find((t) => t.id === params.get('table'))];
const fail = (text, how) => { panne(text, how); throw new Error(text); };
document.title = nested ? 'La Descente' : entries[0].title;
if (!navigator.gpu) fail('Ce jeu demande un navigateur récent avec WebGPU (Chrome, Edge ou Safari 26).', { reload: false });

const renderer = new THREE.WebGPURenderer({ canvas: $('view'), antialias: false, powerPreference: 'high-performance' });
await renderer.init();
// WebGPU annoncé, mais sans carte qui réponde : Three se rabat sur WebGL 2, où nos images ne se calculent pas.
if (!renderer.backend.isWebGPUBackend) fail('La carte graphique ne répond pas à WebGPU. Vérifiez que l’accélération matérielle du navigateur est active, puis rechargez.');
// Carte perdue en route (pilote relancé, mémoire pleine) : plus rien ne se dessine, la partie s'arrête là.
const lose = renderer.onDeviceLost;
renderer.onDeviceLost = (info) => { lose.call(renderer, info); renderer.setAnimationLoop(null); globalThis.jeu?.sound.sleep(true); panne('La carte graphique s’est arrêtée, et la partie avec elle.'); };
renderer.toneMapping = THREE.NoToneMapping;
useBakery(renderer);
const programs = warm(renderer);
await roomReady();

/** Durée d'une étape du chargement, lue par tools/cadence.mjs. */
const step = (name, from) => performance.measure(name, { start: from, end: performance.now() });
let began = performance.now();
step('moteur', 0);
const machines = [];
const breathe = () => new Promise((r) => setTimeout(r));
const files = entries.map(pack);
for (const [i, entry] of entries.entries()) {
  const m = await load(entry, renderer, fail, files[i]);
  machines.push(m);
  // Ses programmes se préparent déjà pendant que la table suivante se construit.
  if (nested) m.film(true);
  m.film();
  await breathe();
}
step('tables', began);
const RECORD = nested ? (Number(params.get('tour')) >= 2 ? 'descente.essai' : 'descente.record') : `${entries[0].id}.record`;
try { for (const m of machines) m.game.best = Number(localStorage.getItem(RECORD)) || 0; } catch { /* navigation privée : pas de mémoire */ }
const games = machines.map((m) => m.game);
/** Ce qui mène la partie : la descente, ou une table toute seule. */
const play = nested ? new Descent(games, true, Number(params.get('tour'))) : { level: 0, state: 'jeu', games, game: games[0], start: () => games[0].start(), press() {}, eased: () => 0, advance: (t, heard) => advance(games[0].world, games[0], t, heard) };
if (nested && play.tour === 1) {
  Object.assign(play, { career, entries, redraw: chosen ? null : () => location.assign('?descente') });
}
if (nested) play.entries = entries;
if (trial) games[0].short = true; // une bille, pour voir
const lead = new Conductor(play);
const dive = nested ? new Dive(renderer, machines, play) : null;
/** L'intérieur de l'objet vedette de chaque table, où se jouent les grands moments. */
const inside = await insides(renderer, machines, dive?.full ?? target(8, 8));
const engraved = nested ? null : honours(machines[0].moving);
engraved?.(career.marks(entries[0].id));
let view = Number(params.get('vue') ?? 0);

// ── Image finale
const exposure = uniform(1.75);
const frameNo = uniform(0);
const post = new THREE.RenderPipeline(renderer);
const scenePass = pass(machines[0].scene, machines[0].camera, { samples: frugal ? 0 : 4, type: THREE.HalfFloatType });
const color = scenePass.getTextureNode('output');
const glow = frugal ? null : bloom(color, 0.16, 0.55, 1.6);
post.outputColorTransform = false;
post.outputNode = frugal ? plainImage(color, exposure) : Fn(() => {
  const q = screenUV.sub(0.5), far = length(q);
  // Objectif : les couleurs se séparent à peine dans les coins, la lumière forte déborde un peu, et le verre voile les noirs.
  const split = q.mul(far.mul(far)).mul(0.0032);
  const c = vec3(color.sample(screenUV.add(split)).r, color.g, color.sample(screenUV.sub(split)).b).add(glow.rgb.mul(vec3(1.12, 0.95, 0.82))).toVar();
  c.mulAssign(mix(float(1), float(0.6), smoothstep(0.35, 0.9, far)));
  c.addAssign(vec3(0.0016, 0.0015, 0.0019));
  // Pellicule : contraste d'un appareil photo, sans la saturation d'un dessin.
  const film = agxToneMapping(c, exposure).toVar();
  const l = dot(film, vec3(0.2126, 0.7152, 0.0722)).toVar();
  film.assign(mix(vec3(l), film, 1.22));
  film.assign(mix(film, film.mul(film).mul(vec3(3).sub(film.mul(2))), 0.6).max(0));
  const grain = fract(sin(dot(screenCoordinate.xy.add(frameNo), vec2(12.9898, 78.233))).mul(43758.5453)).sub(0.5).mul(l.sqrt().oneMinus().mul(0.007).add(0.005));
  return renderOutput(vec4(film.add(grain), 1), THREE.NoToneMapping, THREE.SRGBColorSpace);
})();
void vec3;

let PIXELS = frugal ? 0.75e6 : { haute: 3.4e6, moyenne: 2.1e6, basse: 1.2e6 }[params.get('qualite') ?? 'haute'] ?? 3.4e6;
function resize() {
  const [w, h] = [innerWidth, innerHeight];
  if (frugal) return renderer.setPixelRatio(Math.min(devicePixelRatio, Math.sqrt(PIXELS / (w * h)))), renderer.setSize(w, h, false);
  // Même budget de pixels partout : un écran ordinaire calcule plus fin qu'il n'affiche, et ses bords s'adoucissent.
  renderer.setPixelRatio(Math.min(Math.max(2, devicePixelRatio), Math.sqrt(PIXELS / (w * h))));
  renderer.setSize(w, h, false);
}
addEventListener('resize', resize);
let late = 0;
/** Mode léger : deux secondes de suite sous 55 images/s à cause de la carte graphique, et l'image s'allège d'un quart. */
function relieve(median, cpu) {
  late = median > 18.2 && cpu < 13 ? late + 1 : 0;
  if (late < 2 || PIXELS <= 0.3e6) return;
  late = 0;
  PIXELS = Math.max(0.3e6, PIXELS * 0.75);
  resize();
}
resize();

// ── Commandes : chaque appui est daté, et appliqué au pas de calcul de son instant exact
const sound = new Sound(machines[0].theme.songs, machines[0].entry.id);
const queue = [];
const at0 = { real: 0, sim: 0 };
const LEFT_KEYS = new Set(['ShiftLeft', 'ArrowLeft', 'KeyQ', 'KeyA']);
const RIGHT_KEYS = new Set(['ShiftRight', 'ArrowRight', 'KeyM', 'KeyL']);
const push = (time, act) => queue.push({ time, act });
const flip = (side, on) => () => {
  // Un bouton lève tous les batteurs de son côté, à l'étage aussi, et sur les deux tables pendant une chute.
  const magnet = play.steer?.(side, on), lock = lead.steer(side, on);
  for (const g of games) for (const f of g.world.flippers) if ((f.side > 0 ? 0 : 1) === side) f.pressed = on && !magnet && !lock && !g.tilted && (!g.over || play.state === 'plonge');
};
const hold = () => { if (play.state === 'jeu' && !lead.moment) play.game.table.plunger.holding = true; };
const let_go = () => { for (const g of games) if (g.table.plunger.holding) g.table.plunger.release(); };
const down = new Set();
let paused = false;
const rules = new Regles($('regles'));
function key(e, on) {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const c = e.code;
  if (on && down.has(c)) return e.preventDefault();
  on ? down.add(c) : down.delete(c);
  if (on) (sound.start(), play.press());
  const t = e.timeStamp;
  // Le bilan, ou le seuil d'une table, attend une réponse : chaque batteur en est une. Un batteur déjà tenu ne répond pas.
  if ((play.bilan || play.state === 'seuil') && on && (LEFT_KEYS.has(c) || RIGHT_KEYS.has(c))) return e.preventDefault(), push(t, () => play.answer(LEFT_KEYS.has(c) ? 'g' : 'd'));
  if (LEFT_KEYS.has(c)) push(t, flip(0, on));
  else if (RIGHT_KEYS.has(c)) push(t, flip(1, on));
  else if (c === 'Space' || c === 'ArrowDown') push(t, on ? hold : let_go);
  else if (!on) return;
  else if (c === 'Enter') push(t, () => play.start());
  else if (c === 'KeyF') push(t, () => play.game.world.nudge(1, 0.25));
  else if (c === 'KeyJ') push(t, () => play.game.world.nudge(-1, 0.25));
  else if (c === 'ArrowUp') push(t, () => play.game.world.nudge(0, 1));
  else if (c === 'Escape') location.search = '';
  else if (c === 'KeyT') push(t, () => play.skipLesson?.());
  else if (c === 'KeyR') release(), rules.show(machines[play.level].entry.id);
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
  for (const g of games) for (const f of g.world.flippers) f.pressed = false;
  for (const side of [0, 1]) play.steer?.(side, false), lead.steer(side, false);
  let_go();
};
addEventListener('blur', release);
document.addEventListener('visibilitychange', () => { if (document.hidden) release(); sound.sleep(document.hidden); });
// Tactile : moitié gauche, moitié droite ; en bas à droite, le lance-bille.
const fingers = new Map();
$('view').addEventListener('pointerdown', (e) => {
  sound.start();
  play.press();
  if (play.bilan || play.state === 'seuil') return e.pointerType === 'mouse' ? undefined : push(e.timeStamp, () => play.answer(e.clientX < innerWidth / 2 ? 'g' : 'd'));
  if (play.game.over) return push(e.timeStamp, () => play.start());
  if (e.pointerType === 'mouse') return;
  const lane = play.game.world.balls.some((b) => b.x > LANE.wall && b.y < 0.12) && e.clientX > innerWidth / 2 && e.clientY > innerHeight * 0.6;
  const act = lane ? 'lance' : e.clientX < innerWidth / 2 ? 0 : 1;
  fingers.set(e.pointerId, act);
  push(e.timeStamp, lane ? hold : flip(act, true));
});
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (e) => {
  if (!fingers.has(e.pointerId)) return;
  const act = fingers.get(e.pointerId);
  fingers.delete(e.pointerId);
  push(e.timeStamp, act === 'lance' ? let_go : flip(act, false));
});

// ── Boucle
const dmds = machines.map((m) => new Dmd($('dmd'), m.theme, renderer, m));
const fil = new Fil($('fil'), $('dmd')), verdict = new Verdict($('verdict')), seuil = new Seuil($('rester'), $('tomber')), bilan = new Bilan($('bilan'), (side) => push(performance.now(), () => play.answer(side)));
Dmd.changed = () => fil.fit();
let shown = 0;
const meter = { times: [], phys: 0, cpu: 0, n: 0, since: 0 };
let last = 0, known = false, turn = 0;
/** Chaque événement s'entend une fois, dès qu'il existe. */
const heard = (events, g) => { const { shake } = machines[g ? games.indexOf(g) : 0].moving; for (const e of events) if (!e.felt) (e.felt = true), shake.feel(e), (!g || g === play.game) && fil.feel(e); if (g && g !== play.game && play.state !== 'plonge') return; for (const e of events) if (!e.heard) (e.heard = true), sound.event(e); };
function simulate(now) {
  // L'image montre l'instant présent ; après une pause ou un blocage, le temps perdu n'est pas rattrapé.
  if (now - at0.real > 100 || !at0.real) at0.real = now;
  const base = at0.sim, start = at0.real;
  queue.sort((a, b) => a.time - b.time);
  while (queue.length && queue[0].time <= now) {
    const q = queue.shift();
    lead.advance(base + Math.max(0, q.time - start) / 1000, heard);
    q.act();
  }
  lead.advance(base + (now - start) / 1000, heard);
  at0.real = now;
  at0.sim = base + (now - start) / 1000;
}
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
  const t0 = performance.now();
  const still = paused || rules.open; // lire les règles arrête la partie
  if (!still && !globalThis.__stop) {
    simulate(t0);
    for (const g of games) for (const s of g.sounds.splice(0)) {
      sound.game(s);
      if (!nested && !trial && g.finals) career.mark(entries[0].id, 'final'), engraved(career.marks(entries[0].id));
      if (s.kind === 'over' && !play.stage && !trial) try { for (const o of games) o.best = g.best; localStorage.setItem(RECORD, g.best); } catch { /* idem */ }
    }
  } else at0.real = 0;
  const t1 = performance.now();
  // Table entendue et affichée : celle du dessous dès que l'on tombe.
  const heardAt = play.state === 'plonge' ? play.under : play.level, m = machines[heardAt], { game } = m;
  sound.roll(still || lead.moment || play.state !== 'jeu' ? [] : game.world.balls.filter((b) => !b.held));
  // Une table qu'on ne voit pas ne se met à jour qu'une image sur huit, chacune à son tour ; en remontant, on les traverse toutes.
  turn++;
  for (const [i, q] of machines.entries()) {
    q.late = Math.min(0.05, (q.late ?? 0) + dt);
    if (i !== play.level && i !== play.under && play.state !== 'monte' && (turn + i) % 8) continue;
    q.update(q.late);
    q.aim(q.late, view, innerWidth / innerHeight);
    q.late = 0;
  }
  sound.setMusic(still || lead.moment || (play.run && !play.run.landing) ? null : game.music, m.theme.songs, m.entry.id, nested ? entries[(heardAt + 1) % entries.length].id : null);
  if (heardAt !== shown) (shown = heardAt), (dmds[shown].key = '');
  dmds[shown].draw(game, now);
  fil.draw(game, play, still ? 0 : dt, m.entry.id);
  verdict.draw(game.coach, game, m.camera, V);
  seuil.draw(play, game, m.camera, V);
  bilan.draw(play.bilan ?? null, game.table);
  // Les touches se montrent au début, puis il ne reste que celle des règles.
  if (!known && game.now > 14 && !game.over) (known = true), $('keys').classList.add('bref');
  document.body.classList.toggle('moment', !!lead.moment);
  frameNo.value = (frameNo.value + 7) % 997;
  if (lead.moment) inside.get(play.game).draw(post, scenePass, lead.moment, dt);
  else if (dive) dive.draw(post, scenePass);
  else {
    Object.assign(scenePass, { scene: m.scene, camera: m.camera });
    m.reflect();
    m.wear();
    post.render();
  }
  const t2 = performance.now();
  if (last) meter.times.push(now - last);
  meter.phys += t1 - t0;
  meter.cpu += t2 - t0;
  meter.n++;
  if (now - meter.since > 1000) {
    const s = meter.times.sort((a, b) => a - b);
    const q = (p) => s[Math.min(s.length - 1, Math.floor(p * s.length))]?.toFixed(1);
    globalThis.__mesures = { ips: +((1000 * meter.n) / (now - meter.since)).toFixed(1), median: q(0.5), pire1: q(0.99), max: q(1), physique: +(meter.phys / meter.n).toFixed(2), processeur: +(meter.cpu / meter.n).toFixed(2), taille: `${$('view').width}×${$('view').height}` };
    if (frugal && !still) relieve(Number(q(0.5)), meter.cpu / meter.n);
    if (!$('stats').hidden) { const m = globalThis.__mesures; $('stats').textContent = `${m.ips} images/s\nimage la plus lente ${m.max} ms\nphysique ${m.physique} ms\nprocesseur ${m.processeur} ms\n${m.taille}`; }
    Object.assign(meter, { times: [], phys: 0, cpu: 0, n: 0, since: now });
  }
  last = now;
}

globalThis.jeu = { lead, inside, programs, machines, play, dive, games, renderer, sound, exposure, DT, setView: (v) => (view = v), get game() { return play.game; }, get world() { return play.game.world; }, frame, post };
// Répétition derrière le rideau : tout est dessiné une fois, même ce qui est caché ou hors champ, et l'on attend la
// carte graphique. Sans cela, elle prépare ses programmes pendant la partie et l'image se fige à la première visite.
const drawn = () => renderer.backend.device?.queue.onSubmittedWorkDone();
const light = () => { for (const m of machines) { if (nested) m.film(true); m.film(); } };
async function rehearse(done) {
  for (const m of [...machines].reverse()) {
    const put = [];
    m.wear();
    m.scene.traverse((o) => { put.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; });
    Object.assign(scenePass, { scene: m.scene, camera: m.camera });
    post.render();
    for (const [o, visible, culled] of put) Object.assign(o, { visible, frustumCulled: culled });
    await done();
  }
  await dive?.rehearse(post, scenePass, done);
  for (const i of inside.values()) await i.rehearse(post, scenePass, done);
}
// D'abord pour demander tous les programmes, jusqu'à ce qu'il n'en manque plus ; puis pour de bon.
began = performance.now();
for (let round = 0, had = -1; round < 5 && had !== programs.asked; round++) {
  had = programs.asked;
  if (round) light(); // la première photo est prise : chaque table l'a faite en arrivant
  await rehearse(breathe);
  await programs.settle((k) => { if (!round) $('wait').firstElementChild.firstChild.data = `Mise en lumière… ${Math.floor(100 * k)} %`; });
}
step('programmes', began);
began = performance.now();
light();
prepare(); // les bruits se calculent derrière le rideau
await rehearse(drawn);
{
  for (let i = 0; i < 3; i++) { frame(performance.now()); await drawn(); }
  Object.assign(meter, { times: [], phys: 0, cpu: 0, n: 0, since: performance.now() });
  last = at0.real = 0;
}
step('répétition', began);
// Entraînement choisi au salon : la première leçon qui reste.
const school = play.career ? entries.findIndex((t) => t.id === params.get('stage')) : -1;
if (school > 0 && play.career.met(entries[school].id)) play.train(school, Math.max(0, play.career.nextLesson(entries[school].id)));
if (!broken) renderer.setAnimationLoop(frame), $('wait').classList.add('done');
