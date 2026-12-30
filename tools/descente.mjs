// Descentes jouées par un robot médiocre : combien plongent, en combien de temps, et billes coincées au Comptoir.
//   (réparti sur les cœurs)   node tools/descente.mjs [parties] [adresse 0..1] [comptoir | etage2 | etage3 | etage4 | etage5 | etage6 | tour2 | nuit2 à nuit6 | bonus]
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { World } from '../src/physics/world.js';
import { advance } from '../src/kit/clock.js';
import { AXIS, LANE } from '../src/kit/cabinet.js';
import { BONUS, Boon, draw } from '../src/kit/bonus.js';
import { LANDING, landing } from '../src/kit/descent.js';
import * as top from '../src/tables/comptoir/plan.js';
import * as topRules from '../src/tables/comptoir/rules.js';
import * as low from '../src/tables/foire/plan.js';
import * as lowRules from '../src/tables/foire/rules.js';
import * as deep from '../src/tables/automate/plan.js';
import * as deepRules from '../src/tables/automate/rules.js';
import * as sea from '../src/tables/leviathan/plan.js';
import * as seaRules from '../src/tables/leviathan/rules.js';
import * as fire from '../src/tables/volcan/plan.js';
import * as fireRules from '../src/tables/volcan/rules.js';
import * as moon from '../src/tables/titan/plan.js';
import * as moonRules from '../src/tables/titan/rules.js';

const plans = { top };
const IDS = [null, ...Object.keys(BONUS)];
export function robot(seed, skill = 0.6) {
  let s = seed * 7919 + 13;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  const st = new Map();
  let launch = 0.8, rest = 0;
  return (g) => {
    const w = g.world, p = w.plunger;
    if (w.balls.some((b) => b.x > LANE.wall && b.y < 0.1 && b.speed < 0.05) && !p.holding && !g.autoAt && p.auto <= 0 && w.time > rest) (p.holding = true), (launch = 0.62 + 0.38 * rnd());
    if (p.holding && p.auto <= 0 && p.pull >= launch) p.release(), (rest = w.time + 1);
    for (const f of w.flippers) {
      if (!st.has(f)) st.set(f, { aim: rnd(), off: 0 });
      const o = st.get(f);
      const near = w.balls.some((b) => {
        if (b.held || b.captive || Math.abs(b.z - 0.0135 - f.z0) > 0.03) return false;
        const a = ((b.x - f.px) * f.side) / f.length, h = b.y - f.py;
        return h < f.length * 0.62 && h > -f.length * 0.75 && a > 0.25 + 0.65 * o.aim * (1 - skill * 0.3) && a < 1.12 && b.vy < 0.3;
      });
      if (near && o.off <= 0) (o.off = 0.13), (o.aim = rnd());
      o.off -= 0.005;
      f.pressed = o.off > 0;
    }
  };
}
/** Le Comptoir seul : quand la fenêtre s'ouvre, quand on tombe, et avec quelle bille. */
function counter(seed, skill, limit = 240) {
  const g = new topRules.Game(new World(top.build())), play = robot(seed, skill), run = { lames: [], coincees: [], fin: 0, chute: null, bille: 0 };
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
function arrival(seed, skill, land, [plan, rules] = [low, lowRules], slope = 6.5) {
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
/** La Foire avec un bonus : premier multibille, durée, score. */
function fair(seed, skill, id, limit = 150) {
  const g = new lowRules.Game(new World(low.build())), play = robot(seed, skill);
  const land = landing(seed);
  g.start();
  Object.assign(g, { queue: [], ball: 2, saveUntil: 14, boon: id ? new Boon(id, g) : null });
  Object.assign(g.world.addBall(land.x, land.y, land.z), { vx: land.vx, vy: land.vy });
  g.boon?.arrive(land);
  const run = { multi: null, coincees: [] };
  let t = 0;
  for (; t < limit && !g.over; t += 0.005) {
    advance(g.world, g, t);
    g.boon?.tick(0.005);
    if (g.multi) run.multi ??= t;
    if (g.lostStill) run.coincees.push(g.lostStill.map((v) => +v.toFixed(2)).join());
    g.lostStill = null;
    play(g);
  }
  return Object.assign(run, { id, fin: t, score: g.score, missions: g.done.size });
}
/** Un étage de la descente, avec `ids` en poche : la Foire (jusqu'à la chute) ou l'Automate (jusqu'à la fin). */
function floor(seed, skill, ids, [plan, rules], ball, limit = 240, slope = 6.5, night = false) {
  const g = new rules.Game(new World(plan.build())), play = robot(seed, skill), land = landing(seed), run = { lames: [], coincees: [], chute: null, ids: ids.join('+') };
  Object.assign(g, { nested: true, night });
  g.world.setSlope(slope);
  g.start();
  Object.assign(g, { queue: [], ball, saveUntil: Math.max(6.7, 17.7 - 2 * ids.length), boon: new Boon(ids, g) });
  Object.assign(g.world.addBall(land.x, land.y, land.z), { vx: land.vx, vy: land.vy });
  g.boon.arrive(land);
  let t = 0;
  for (; t < limit && !g.over && !run.chute; t += 0.005) {
    advance(g.world, g, t, (events) => { for (const e of events) if (e.type === 'plonge') run.chute ??= t; });
    g.boon.tick(0.005);
    if (g.nested && g.panels > run.lames.length) run.lames.push(t);
    if (g.multi) run.multi ??= t;
    if (g.lostStill) run.coincees.push(g.lostStill.map((v) => +v.toFixed(2)).join() + (g.open ? '*' : ''));
    g.lostStill = null;
    play(g);
  }
  return Object.assign(run, { fin: t, choix: g.chosen });
}
if (isMainThread && process.argv[1] === fileURLToPath(import.meta.url)) {
  // Troisième argument, facultatif : « comptoir », « etage2 » (la Foire ouverte), « etage3 » (l'Automate ouvert), « etage4 » (le Léviathan ouvert), « etage5 » (le Volcan ouvert), « etage6 » (Titan ouvert), « tour2 » (le Comptoir, plus raide), ou les seuls bonus à mesurer à la Foire (« bord,sans »).
  const [n = 90, skill = 0.6] = process.argv.slice(2, 4).map(Number), only = process.argv[4], cores = Math.max(1, os.cpus().length - 3);
  const all = (await Promise.all(Array.from({ length: cores }, (_, k) => new Promise((ok, no) => new Worker(new URL(import.meta.url), { workerData: { n, skill, cores, k, only } }).on('message', ok).on('error', no))))).reduce((a, b) => Object.fromEntries(Object.keys(a).map((q) => [q, [...a[q], ...b[q]]])));
  const mid = (l) => l.sort((a, b) => a - b)[l.length >> 1]?.toFixed(1);
  const dove = all.haut.filter((r) => r.chute);
  if (all.haut.length) console.log('Comptoir', { parties: n, plongent: `${Math.round((100 * dove.length) / n)} %`, chuteMediane: mid(dove.map((r) => r.chute)), lames: [0, 1, 2].map((i) => mid(all.haut.filter((r) => r.lames[i]).map((r) => r.lames[i]))), attenteApresOuverture: mid(dove.map((r) => r.chute - r.lames[2])), billes: [1, 2, 3].map((q) => dove.filter((r) => r.bille === q).length), finSansPlonger: mid(all.haut.filter((r) => !r.chute).map((r) => r.fin)), coincees: all.haut.flatMap((r) => r.coincees) });
  for (const id of IDS) { const l = all.foire.filter((r) => r.id === id), m = l.filter((r) => r.multi); if (l.length) console.log('Foire', (id ?? 'sans').padEnd(8), `multibille ${m.length}/${l.length} à ${mid(m.map((r) => r.multi))} s, durée ${mid(l.map((r) => r.fin))} s, score ${(mid(l.map((r) => r.score)) / 1e6).toFixed(1)} M, coincées ${l.flatMap((r) => r.coincees).join(' ') || 0}`); }
  for (const [nom, l] of [['Foire vers Automate', all.etage2], ['Automate vers Léviathan', all.etage3], ['Léviathan vers Volcan', all.etage4], ['Volcan vers Titan', all.etage5], ['Titan vers Comptoir', all.etage6], ['Comptoir, tour 2', all.tour2], [`Tour de nuit, ${only}`, all.nuit]]) if (l.length) {
    const d = l.filter((r) => r.chute), m = l.filter((r) => r.multi);
    console.log(nom, { parties: l.length, plongent: `${Math.round((100 * d.length) / l.length)} %`, chute: mid(d.map((r) => r.chute)), lames: [0, 1, 2, 3, 4].map((i) => mid(l.filter((r) => r.lames[i]).map((r) => r.lames[i]))), attente: mid(d.map((r) => r.chute - r.lames.at(-1))), multibille: `${m.length} à ${mid(m.map((r) => r.multi))} s`, duree: mid(l.map((r) => r.fin)), coincees: l.flatMap((r) => r.coincees).join(' ') });
  }
  const by = {};
  for (const r of all.bas) (by[r.nom] ??= []).push(r);
  for (const [nom, l] of Object.entries(by)) console.log('Arrivée', nom, `${l.filter((r) => r.hit).length}/${l.length} sur un batteur, après`, mid(l.filter((r) => r.hit).map((r) => r.hit)), 's, côtés', l.map((r) => (r.hit ? (r.side > 0 ? 'g' : 'd') : '-')).join(''));
} else if (!isMainThread) {
  const { n, skill, cores, k, only } = workerData, all = !only || only === 'comptoir', haut = [], bas = [], foire = [];
  IDS.filter((id) => !only || only.split(',').includes(id ?? 'sans')).forEach((id, j) => { for (let i = 0; i < 24; i++) if ((i + j) % cores === k) foire.push(fair(i, skill, id)); });
  if (all) for (let i = k; i < n; i += cores) haut.push(counter(i, skill));
  const spots = [LANDING, ...[-0.09, -0.05, 0, 0.05, 0.09].flatMap((u) => [-0.12, 0.12].map((vx) => ({ ...LANDING, x: AXIS + u, vx })))];
  if (all) for (let i = k; i < 120; i += cores) bas.push({ nom: 'du jeu', ...arrival(i, skill, landing(i)) });
  if (all) spots.forEach((land, j) => { for (let i = 0; i < 6; i++) if ((j * 6 + i) % cores === k) bas.push({ nom: j ? `${(land.x - AXIS).toFixed(2)} ${land.vx}` : 'retenue', ...arrival(i, skill, land) }); });
  const etage2 = [], etage3 = [], etage4 = [], etage5 = [], etage6 = [], tour2 = [], held = Object.keys(BONUS).filter((id) => !BONUS[id].at || BONUS[id].at === 'foire');
  if (only === 'etage2') for (let i = k; i < n; i += cores) etage2.push(floor(i, skill, [held[i % held.length]], [low, lowRules], 1));
  if (only === 'etage3') for (let i = k; i < n; i += cores) { etage3.push(floor(i, skill, [held[i % held.length], ['midi', 'ressort', 'jumelle', 'double'].find((id, q) => q >= i % 3 && id !== held[i % held.length])], [deep, deepRules], 1)); }
  if (only === 'etage3') for (let i = k; i < 120; i += cores) bas.push({ nom: 'Automate', ...arrival(i, skill, landing(i), [deep, deepRules]) });
  if (only === 'etage4') for (let i = k; i < n; i += cores) { const three = [held[i % held.length]]; for (const to of ['automate', 'leviathan']) three.push(draw(i * 37 + three.length, to, three)[i % 3]); etage4.push(floor(i, skill, three, [sea, seaRules], 2)); }
  if (only === 'etage4') for (let i = k; i < 120; i += cores) bas.push({ nom: 'Léviathan', ...arrival(i, skill, landing(i), [sea, seaRules]) });
  if (only === 'etage5') for (let i = k; i < n; i += cores) { const four = [held[i % held.length]]; for (const to of ['automate', 'leviathan', 'volcan']) four.push(draw(i * 37 + four.length, to, four)[i % 3]); etage5.push(floor(i, skill, four, [fire, fireRules], 2)); }
  if (only === 'etage5') for (let i = k; i < 120; i += cores) bas.push({ nom: 'Volcan', ...arrival(i, skill, landing(i), [fire, fireRules]) });
  const carried = (i, floors) => { const ids = [held[i % held.length]]; for (const to of floors) ids.push(draw(i * 37 + ids.length, to, ids)[i % 3]); return ids; };
  const down = ['automate', 'leviathan', 'volcan', 'titan'];
  if (only === 'etage6') for (let i = k; i < n; i += cores) etage6.push(floor(i, skill, carried(i, down), [moon, moonRules], 2));
  if (only === 'etage6') for (let i = k; i < 120; i += cores) bas.push({ nom: 'Titan', ...arrival(i, skill, landing(i), [moon, moonRules]) });
  if (only === 'tour2') for (let i = k; i < n; i += cores) tour2.push(floor(i, skill, carried(i, [...down, 'comptoir']), [top, topRules], 2, 240, 7, true));
  if (only === 'tour2') for (let i = k; i < 120; i += cores) for (const slope of [7, 8]) bas.push({ nom: `Comptoir ${slope}°`, ...arrival(i, skill, landing(i), [top, topRules], slope) });
  // « nuit2 » à « nuit6 » : le même étage au deuxième tour, de nuit, plus raide, un tour de bonus en poche.
  const nights = { nuit2: [low, lowRules], nuit3: [deep, deepRules], nuit4: [sea, seaRules], nuit5: [fire, fireRules], nuit6: [moon, moonRules] }, nuit = [];
  if (nights[only]) for (let i = k; i < n; i += cores) nuit.push(floor(i, skill, carried(i, [...down, 'comptoir', 'foire']), nights[only], 2, 200, 7, true));
  parentPort.postMessage({ nuit, haut, bas, foire, etage2, etage3, etage4, etage5, etage6, tour2 });
}
