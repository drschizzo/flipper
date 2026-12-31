// La descente jouée par un robot médiocre : combien passent chaque acte, en combien de temps, et billes coincées.
//   (réparti sur les cœurs)   node tools/descente.mjs [parties] [adresse 0..1] [carriere | comptoir | etage2 à etage6 | nuit1 à nuit6 | bonus | paires]
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { World } from '../src/physics/world.js';
import { advance } from '../src/kit/clock.js';
import { AXIS, LANE } from '../src/kit/cabinet.js';
import { BONUS, Boon, FAMILIES, draw } from '../src/kit/bonus.js';
import { LANDING, landing } from '../src/kit/descent.js';
import { touched } from '../src/kit/act.js';
import { DESCENT, readRoute } from '../src/tables/list.js';

/** L'itinéraire joué : celui des tables d'origine, ou `ROUTE=opera,noir,babel,pixel,yaga node tools/descente.mjs 16 0.6 carriere` (cinq tables). */
const WAY = (process.env.ROUTE && readRoute(process.env.ROUTE)) || DESCENT;
const FLOORS = await Promise.all(WAY.map(({ id }) => Promise.all([import(`../src/tables/${id}/plan.js`), import(`../src/tables/${id}/rules.js`)])));
const NAMES = WAY.map((t) => t.title.replace(/^(Le |La |Les |L’)/, '').slice(0, 14));
const SLOTS = 7;
/** Ce que l'on touche selon le moment de l'appui : appris en jouant, un tir après l'autre. */
const learn = () => ({ seen: {}, last: null });
const slot = (f, k) => `${f.side}${f.py > 0.3 ? 'h' : ''}${f.pz ?? ''}${k}`;
/** `skill` : part des coups où il vise vraiment ce que la mission demande ; les autres partent au hasard. */
export function robot(seed, skill = 0.6, mind = learn()) {
  let s = seed * 7919 + 13;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  const st = new Map();
  let launch = 0.8, rest = 0;
  const choose = (g, f) => {
    const aims = g.aims?.() ?? [], random = Math.floor(rnd() * SLOTS);
    if (!aims.length || rnd() > skill) return random;
    let best = random, top = 0;
    for (let k = 0; k < SLOTS; k++) { const q = mind.seen[slot(f, k)], v = q ? aims.reduce((a, n) => a + (q[n] ?? 0), 0) / (q.n + 3) : 0; if (v > top) (top = v), (best = k); }
    return best;
  };
  const play = (g) => {
    const w = g.world, p = w.plunger;
    if (w.balls.some((b) => b.x > LANE.wall && b.y < 0.1 && b.speed < 0.05) && !p.holding && !g.autoAt && p.auto <= 0 && w.time > rest) (p.holding = true), (launch = 0.62 + 0.38 * rnd());
    if (p.holding && p.auto <= 0 && p.pull >= launch) p.release(), (rest = w.time + 1);
    const grip = g.table.toys?.claw.ball || (g.table.toys?.gun.ball && Math.abs(g.table.toys.gun.aim - Math.PI / 2) < 0.3 && rnd() < 0.05);
    // Mécanismes : l'aiguille se lâche à peu près à l'heure dite, l'écluse se verse pleine.
    const M = g.table.engine, wish = M?.ball && ((M.kind === 'aiguille' && g.machine.goal && Math.abs(((M.hour - g.machine.goal.at + 18) % 12) - 6) < 0.1 && rnd() < 0.12) || (M.kind === 'ecluse' && M.level === 4 && rnd() < 0.02)) ? (M.kind === 'ecluse' ? -1 : 1) : 0;
    for (const f of w.flippers) {
      if (!st.has(f)) st.set(f, { k: choose(g, f), off: 0 });
      const o = st.get(f), from = 0.35 + 0.65 * ((o.k + 0.5) / SLOTS);
      const near = w.balls.some((b) => {
        if (b.held || b.captive || Math.abs(b.z - 0.0135 - f.z0) > 0.03) return false;
        const a = ((b.x - f.px) * f.side) / f.length, h = b.y - f.py;
        return h < f.length * 0.62 && h > -f.length * 0.75 && a > from && a < 1.12 && b.vy < 0.3;
      });
      if (wish === f.side && o.off <= 0) o.off = 0.1;
      if (near && o.off <= 0) {
        const q = (mind.seen[slot(f, o.k)] ??= { n: 0 });
        q.n++;
        mind.last = { q, until: w.time + 1.6 };
        o.off = 0.13;
        o.k = choose(g, f);
      }
      o.off -= 0.005;
      f.pressed = o.off > 0 || (!!grip && Math.floor(w.time * 7) % 2 === 0);
    }
  };
  /** Le premier objet touché après un coup lui revient. */
  play.watch = (events, g) => {
    for (const e of events) {
      const name = touched(e) ?? (e.type === 'sensor' && e.name in g.rules.labels && e.ball.vy > 0 ? e.name : null);
      if (!name || !mind.last || g.world.time > mind.last.until) continue;
      mind.last.q[name] = (mind.last.q[name] ?? 0) + 1;
      if (name !== 'bouee' && name !== 'tourniquet') mind.last = null;
    }
  };
  return play;
}
/** Le Comptoir seul : quand la fenêtre s'ouvre, quand on tombe, et avec quelle bille. */
function counter(seed, skill, limit = 240) {
  const g = new FLOORS[0][1].Game(new World(FLOORS[0][0].build())), play = robot(seed, skill), run = { lames: [], coincees: [], fin: 0, chute: null, bille: 0 };
  g.start();
  for (let t = 0.005; t < limit; t += 0.005) {
    advance(g.world, g, t, (events) => { for (const e of events) if (e.type === 'plonge') run.chute = t; });
    if (g.blades.size > run.lames.length) run.lames.push(t);
    if (g.lostStill) run.coincees.push(g.lostStill.map((v) => +v.toFixed(2)).join());
    g.lostStill = null;
    run.bille = g.ball;
    run.fin = t;
    if (run.chute || g.over) break;
    play(g);
  }
  return run;
}
/** L'arrivée à la Foire : la bille lâchée en LANDING touche-t-elle un batteur, et après combien de temps ? */
function arrival(seed, skill, land, [plan, rules] = FLOORS[1], slope = 6.5) {
  const g = new rules.Game(new World(plan.build())), play = robot(seed, skill);
  g.world.setSlope(slope);
  let t = (seed % 12) * 0.37;
  advance(g.world, g, t);
  g.start();
  g.queue = [];
  const from = t, b = g.world.addBall(land.x, land.y, land.z);
  b.vx = land.vx; b.vy = land.vy;
  let hit = null, side = 0;
  for (; t < from + 6 && !hit; t += 0.005) {
    advance(g.world, g, t, (events) => { for (const e of events) if (e.type === 'hit' && e.material === 'flipper') (hit = t - from), (side = e.shape.side); });
    if (b.y < 0.05) break;
  }
  return { hit, side, vitesse: b.speed, x: b.x };
}
/** Bonus en poche après `n` choix : deux robots sur trois suivent la famille la plus portée, l'autre prend au hasard. */
function pockets(seed, n) {
  const ids = [];
  for (let k = 0; k < n; k++) {
    const three = draw(seed * 37 + k * 5, ids), of = (id) => ids.filter((q) => BONUS[q].family === BONUS[id].family).length;
    ids.push(seed % 3 ? three.reduce((a, b) => (of(b) > of(a) ? b : a)) : three[(seed + k) % 3]);
  }
  return ids;
}
const minds = {};
/** Le joueur connaît déjà la table : deux minutes d'échauffement, sans mission. */
function warmed(level) {
  if (minds[level]) return minds[level];
  const mind = (minds[level] = learn()), [plan, rules] = FLOORS[level], g = new rules.Game(new World(plan.build())), play = robot(99, 0, mind);
  g.start();
  for (let t = 0; t < 150; t += 0.005) { advance(g.world, g, t, (ev) => play.watch(ev, g)); if (g.over) g.start(); play(g); }
  return mind;
}
/** Un acte entier, de l'arrivée à la chute ou à la dernière bille perdue. */
/** `purse` : la bourse commune d'une Descente entière ; `stays(g)` : ce que répond le robot sur le seuil. */
function act(seed, skill, level, ids, { lap = 0, limit = 480, purse = null, stays = () => false, floor = level } = {}) {
  const [plan, rules] = FLOORS[level], depth = lap * 6 + floor;
  const g = new rules.Game(new World(plan.build())), play = robot(seed, skill, warmed(level)), land = landing(seed);
  const run = { phases: [], coincees: [], chute: null, silence: 0, foule: 0, etapes: [], surprises: [0, 0] };
  Object.assign(g, { nested: true, night: lap % 2 === 1, lap, purse });
  g.world.setSlope(Math.min(8, 6.5 + 0.5 * lap));
  let t = seed * 0.37; // chaque partie, d'autres missions
  advance(g.world, g, t);
  const from = t;
  g.start();
  Object.assign(g, { queue: [], saveUntil: t + 1.7 + Math.max(5, 14 - 2 * (depth - 1)), boon: new Boon(ids, g) });
  Object.assign(g.world.addBall(land.x, land.y, land.z), { vx: land.vx, vy: land.vy });
  g.boon.arrive(land);
  let quiet = t, wounds = 0, step = null, since = t, twist = null;
  for (; t < from + limit && !g.over && !run.chute; t += 0.005) {
    advance(g.world, g, t, (events) => { for (const e of events) if (e.type === 'plonge' && !run.chute) {
        run.porte ??= [t - from, g.gain, purse?.n];
        if (!g.tempted || !stays(g)) { run.chute = t - from; continue; }
        run.reste = { n: purse.n, at: t, manque: g.lacks, tier: g.tier };
        g.stay(e.ball, landing(Math.round(t * 200)));
      } play.watch(events, g); });
    g.boon.tick(0.005);
    if (g.phase > run.phases.length) run.phases.push(t - from);
    if (g.begun !== step) { if (step) run.etapes.push([`${step.text}`, t - since]); step = g.begun; since = t; }
    if (g.twist !== twist) { if (g.twist && !g.twist.step) run.surprises[0]++; else if (twist && !twist.step && twist.count >= twist.need) run.surprises[1]++; twist = g.twist; }
    const at = g.wounds.at(-1);
    if (at !== wounds || g.offer || g.open || !g.playing.some((b) => b.x < LANE.wall)) (wounds = at), (quiet = t);
    run.silence = Math.max(run.silence, t - quiet);
    if (g.playing.length >= 4) run.foule += 0.005;
    if (g.lostStill) run.coincees.push(g.lostStill.map((v) => +v.toFixed(2)).join() + (g.open ? '*' : ''));
    g.lostStill = null;
    play(g);
  }
  if (run.reste) Object.assign(run.reste, { duree: t - run.reste.at, gagnees: g.tier - run.reste.tier, perdues: run.reste.n + g.tier - run.reste.tier - purse.n });
  if (step && !run.chute) run.etapes.push([`${step.text} (ÉCHEC)`, t - since]);
  run.ids = [...g.boon.ids, ...(g.chosen ?? g.prize ? [g.chosen ?? g.prize] : [])];
  return Object.assign(run, { gain: g.gain, paliers: g.tier, fin: t - from, offerts: g.gifts, bille: g.ball, phase: g.phase });
}
const POLICIES = { tombe: () => false, reste: () => true, prudent: (g) => g.purse.n > 1 };
/** Une Descente entière, de la Foire à Titan, avec la même bourse. */
function career(seed, skill, policy) {
  const purse = { n: 3, max: 5, won: 0, free: false }, acts = [];
  let ids = pockets(seed, 1);
  for (let level = 1; level < 6; level++) {
    const run = act(seed * 7 + level, skill, level, ids, { purse, stays: POLICIES[policy], limit: 900 });
    acts.push({ level, chute: run.chute, fin: run.fin, porte: run.porte, gain: run.gain, paliers: run.paliers, reste: run.reste, n: purse.n });
    if (!run.chute) break;
    ids = run.ids;
  }
  return { policy, acts };
}
/** Ce qu'il y a à jouer : [nom, étage, tour, bonus]. */
function jobs(only, n) {
  const list = [], add = (nom, level, lap, ids) => { for (let i = 0; i < n; i++) list.push({ nom, level, lap, i, ids: typeof ids === 'function' ? ids(i) : ids }); };
  const m = /^(etage|nuit)(\d)$/.exec(only ?? '');
  if (m) { const level = m[2] - 1, lap = m[1] === 'nuit' ? 1 : 0; add(`${NAMES[level]}${lap ? ', la nuit' : ''}`, level, lap, (i) => pockets(i, lap * 11 + Math.max(0, 2 * level - 1))); }
  // Chaque table de l'itinéraire comme premier étage, avec la vraie bourse : la part des premiers gardiens battus.
  if (only === 'gardiens') for (let level = 1; level < FLOORS.length; level++) { add(NAMES[level], level, 0, (i) => pockets(i, 1)); for (const q of list.slice(-n)) q.first = true; }
  if (!only) for (let level = 1; level < 6; level++) add(NAMES[level], level, 0, (i) => pockets(i, 2 * level - 1));
  if (only === 'bonus') { add('sans', 2, 0, []); for (const id of Object.keys(BONUS)) add(`${id} ×2`, 2, 0, [id, id]); }
  if (only === 'paires') for (const f of Object.keys(FAMILIES)) { const ids = Object.keys(BONUS).filter((k) => BONUS[k].family === f); add(`${f} entière`, 3, 0, ids); }
  return list;
}
if (isMainThread && process.argv[1] === fileURLToPath(import.meta.url)) {
  const [n = 60, skill = 0.6] = process.argv.slice(2, 4).map(Number), only = process.argv[4], cores = Math.max(1, os.cpus().length - 2);
  const all = (await Promise.all(Array.from({ length: cores }, (_, k) => new Promise((ok, no) => new Worker(new URL(import.meta.url), { workerData: { n, skill, cores, k, only } }).on('message', ok).on('error', no))))).reduce((a, b) => Object.fromEntries(Object.keys(a).map((q) => [q, [...a[q], ...b[q]]])));
  const at = (l, q = 0.5) => { const s = l.filter((v) => v !== undefined).sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(q * s.length))]?.toFixed(0); };
  if (only === 'carriere') for (const policy of Object.keys(POLICIES)) {
    const l = all.descentes.filter((r) => r.policy === policy), acts = l.flatMap((r) => r.acts), stay = acts.filter((a) => a.reste), M = (v) => (v / 1e6).toFixed(0), mid = (q, p = 0.5) => q.sort((a, b) => a - b)[Math.floor(p * q.length)] ?? 0;
    console.log(policy.padEnd(8), l.length, 'parties · atteignent', [2, 3, 4, 5, 6].map((k) => `${k === 6 ? 'tour 2' : NAMES[k]} ${Math.round((100 * l.filter((r) => r.acts.filter((a) => a.chute).length >= k - 1).length) / l.length)} %`).join(', '), `· durée ${(mid(l.map((r) => r.acts.reduce((a, q) => a + q.fin, 0))) / 60).toFixed(1)} min`);
    for (let k = 1; k < 6; k++) { const a = acts.filter((q) => q.level === k), p = a.filter((q) => q.porte); if (p.length) console.log(`   ${NAMES[k].padEnd(10)} à la porte ${p.length}/${a.length}, points ${M(mid(p.map((q) => q.porte[1]), 0.2))}/${M(mid(p.map((q) => q.porte[1])))}/${M(mid(p.map((q) => q.porte[1]), 0.8))} M, billes ${(p.reduce((s, q) => s + q.porte[2], 0) / p.length).toFixed(1)}, paliers ${(a.reduce((s, q) => s + q.paliers, 0) / a.length).toFixed(2)}`); }
    if (stay.length) console.log(`   restent ${stay.length} : gagnent ${Math.round((100 * stay.filter((a) => a.reste.gagnees).length) / stay.length)} %, billes +${(stay.reduce((s, a) => s + a.reste.gagnees, 0) / stay.length).toFixed(2)} −${(stay.reduce((s, a) => s + a.reste.perdues, 0) / stay.length).toFixed(2)}, finissent là ${Math.round((100 * stay.filter((a) => !a.chute).length) / stay.length)} %, ${mid(stay.map((a) => a.reste.duree)).toFixed(0)} s, il manquait ${M(mid(stay.map((a) => a.reste.manque)))} M`);
  }
  const by = (list) => list.reduce((o, r) => ((o[r.nom] ??= []).push(r), o), {});
  for (const [nom, l] of Object.entries(by(all.haut))) { const d = l.filter((r) => r.chute); console.log(nom, { parties: l.length, plongent: `${Math.round((100 * d.length) / l.length)} %`, chute: at(d.map((r) => r.chute)), coincees: l.flatMap((r) => r.coincees).join(' ') }); }
  for (const [nom, l] of Object.entries(by(all.actes))) {
    const d = l.filter((r) => r.chute), time = l.reduce((a, r) => a + r.fin, 0), steps = {}, stuck = l.flatMap((r) => r.coincees);
    for (const [k, v] of l.flatMap((r) => r.etapes)) (steps[k] ??= []).push(v);
    console.log(nom.padEnd(16), `passent ${String(Math.round((100 * d.length) / l.length)).padStart(3)} % · durée ${at(d.map((r) => r.chute))} s (9 sur 10 : ${at(d.map((r) => r.chute), 0.9)}) · phases ${[0, 1].map((i) => at(l.map((r) => r.phases[i]))).join(', ')} · silence ${at(l.map((r) => r.silence))} (${at(l.map((r) => r.silence), 0.9)}) · perdus en phase ${[0, 1, 2].map((p) => l.filter((r) => !r.chute && r.phase === p).length).join('/')} · tirs offerts ${(l.reduce((a, r) => a + r.offerts, 0) / l.length).toFixed(1)} · surprises ${l.reduce((a, r) => a + r.surprises[1], 0)}/${l.reduce((a, r) => a + r.surprises[0], 0)} · foule ${Math.round((100 * l.reduce((a, r) => a + r.foule, 0)) / time)} %${stuck.length ? ` · coincées ${stuck.slice(0, 6).join(' ')}` : ''}`);
    if (only !== 'bonus') console.log('   ', Object.entries(steps).sort((a, b) => at(b[1]) - at(a[1])).map(([k, v]) => `${k} ${at(v)} s ×${v.length}`).join(' · '));
  }
  for (const [nom, l] of Object.entries(by(all.bas))) console.log('Arrivée', nom, `${l.filter((r) => r.hit).length}/${l.length} sur un batteur`);
} else if (!isMainThread) {
  const { n, skill, cores, k, only } = workerData, haut = [], bas = [], actes = [], descentes = [];
  if (only === 'carriere') Object.keys(POLICIES).flatMap((p) => Array.from({ length: n }, (_, i) => [i, p])).forEach(([i, p], j) => { if (j % cores === k) descentes.push(career(i, skill, p)); });
  if (only === 'comptoir') {
    for (let i = k; i < n; i += cores) haut.push({ nom: 'Comptoir', ...counter(i, skill) });
    for (let i = k; i < 120; i += cores) FLOORS.forEach((f, j) => bas.push({ nom: NAMES[j], ...arrival(i, skill, landing(i), f) }));
  }
  jobs(only, n).forEach((q, j) => { if (j % cores === k) actes.push({ nom: q.nom, ...act(q.i, skill, q.level, q.ids, { lap: q.lap, limit: only === 'bonus' ? 150 : q.first ? 900 : 480, ...(q.first ? { floor: 1, purse: { n: 3, max: 5, won: 0, free: false } } : {}) }) }); });
  parentPort.postMessage({ haut, bas, actes, descentes });
}
