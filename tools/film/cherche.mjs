// Cherche, table par table, une belle partie : la vraie physique, les vraies règles, un robot aux batteurs, à vitesse réelle. Rien n'est
// plié à la musique ; on joue beaucoup, et on garde la prise que l'on aurait envie de revoir.   node tools/film/cherche.mjs [secondes] [table…]
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { writeFileSync } from 'node:fs';
import os from 'node:os';
import TAKES from './prises.js';
import { PLAYED } from './partition.js';
import { Take, door, make } from './simule.js';
import { crossing, stay } from './dedans.js';

const LAND = { lo: [0.12, 0.5], hi: [0.44, 0.95] };
/** Joue une prise ; rend sa note, ou null. */
function play(id, build, shot, inside) {
  const game = build(), w = game.table.well, at = inside ? door(id, game.table.places) : null;
  if (Math.hypot(shot.x - w.x, shot.y - w.y) < w.r + 0.03) return null;
  const take = new Take(game, shot); take.to(0.0001);
  const b = take.ball; if (b.contacts > 1 || b.track) return null;
  let low = 9, high = 0, left = 9, right = 0, hidden = 0, slow = 0, near = { d: 9, s: 0 }, pulled = 0;
  for (let s = 0.02; s < 9.5 && !take.fell; s += 0.02) {
    take.to(s);
    if (!game.world.balls.includes(b) || b.y < 0.02 || b.x > 0.555) return null;
    (low = Math.min(low, b.y)), (high = Math.max(high, b.y)), (left = Math.min(left, b.x)), (right = Math.max(right, b.x));
    if (b.held && !take.fell) hidden += 0.02;
    else if (Math.hypot(b.vx, b.vy) < 0.18 && s > 0.5) slow += 0.02;
    if (w.open && w.since > 0.3) pulled += 0.02;
    if (at && s > 1.2 && s < 4) { const d = Math.hypot(b.x - at[0], b.y - at[1]); if (d < near.d) near = { d, s }; }
  }
  const { fell, events } = take;
  if (!fell || fell.s < (inside ? 3.6 : 4.2) || events.some((e) => e.type === 'tilt' || e.type === 'shove') || (inside && (near.d > 0.075 || fell.s - near.s < 1.2 || fell.s - near.s > 4))) return null;
  // Ce qui plaît : deux ou trois vrais coups de batteur, des bouées, des cibles, tout le plateau ; ni attente, ni bille aspirée.
  let bats = 0, last = -1, hits = 0; const kinds = {}, aims = new Set();
  for (const e of events) {
    if (e.s < 0.05) continue;
    if (e.type === 'hit' && e.material === 'flipper' && e.strength > 0.9 && e.s - last > 0.25) (bats++), (last = e.s);
    if (['bumper', 'sling', 'target', 'drop', 'mec', 'kick', 'spin'].includes(e.type)) { kinds[e.type] = (kinds[e.type] ?? 0) + 1; if (e.type !== 'spin') hits++; if (e.type === 'target') aims.add(e.name); }
  }
  if (!bats) return null;
  const v = 1.6 * Math.min(3, bats) + 0.5 * Math.min(6, hits) + 1.2 * Object.keys(kinds).length + 0.8 * Math.min(3, aims.size) + 3 * (high - low) + 2 * (right - left) - 3 * hidden - 2.5 * slow - 1.5 * pulled - 1.6 * Math.max(0, fell.s - 5.6) - 18 * (inside ? near.d : 0) + Math.min(1.5, Math.hypot(fell.vx, fell.vy));
  return { v, shot, secs: fell.s, door: inside ? near.s : undefined, fell, told: `${bats} batteurs, ${JSON.stringify(kinds)}, caché ${hidden.toFixed(1)}, lent ${slow.toFixed(1)}, aspirée ${pulled.toFixed(1)}` };
}

if (isMainThread) {
  const [secs = 50, ...ids] = process.argv.slice(2), todo = PLAYED.filter(([id]) => !ids.length || ids.includes(id)), cores = Math.min(8, os.cpus().length - 2), book = { plays: { ...TAKES.plays }, stays: {} }, found = {};
  await Promise.all(Array.from({ length: cores }, (_, k) => new Promise((ok, no) => new Worker(new URL(import.meta.url), { workerData: { secs: Number(secs) / todo.length, todo, k } })
    .on('message', ({ id, best }) => { if (best && (!found[id] || best.v > found[id].v)) found[id] = best; }).on('exit', ok).on('error', no))));
  Object.assign(book.plays, found);
  for (const [id, o] of PLAYED) { if (o?.dedans) book.stays[id] = stay(id); if (o?.envers) book.cross = crossing(); }
  writeFileSync(new URL('./prises.js', import.meta.url), `// Écrit par cherche.mjs\nexport default ${JSON.stringify(book, null, 1)};\n`);
  for (const [id] of todo) { const b = found[id]; console.log(id.padEnd(10), b ? `${b.v.toFixed(1)}  ${b.secs.toFixed(2)} s  ${b.told}${b.door ? `, objet à ${b.door.toFixed(2)} s` : ''}` : '—'); }
  console.log('dans les objets', book.stays, 'machine', book.cross);
} else {
  const { secs, todo, k } = workerData;
  for (const [id, o] of todo) {
    const build = await make(id);
    let best = null, r = (k * 104729 + 17) >>> 0;
    const rnd = () => ((r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 2 ** 32), until = performance.now() + secs * 1000;
    while (performance.now() < until) {
      // Elle arrive doucement, n'importe où au milieu : la pente fait le reste.
      const a = rnd() * 6.283, v = 0.1 + 0.5 * rnd(), near = best && rnd() < 0.3;
      const shot = { x: LAND.lo[0] + (LAND.hi[0] - LAND.lo[0]) * rnd(), y: LAND.lo[1] + (LAND.hi[1] - LAND.lo[1]) * rnd(), vx: v * Math.cos(a), vy: v * Math.sin(a), seed: Math.floor(rnd() * 1e6), open: id === 'comptoir' ? 99 : 3 + 3 * rnd(), since: 0 };
      const b = play(id, build, near ? { ...best.shot, seed: rnd() < 0.5 ? shot.seed : best.shot.seed, open: id === 'comptoir' ? 99 : rnd() < 0.5 ? shot.open : best.shot.open } : shot, !!o?.dedans);
      if (b && (!best || b.v > best.v)) best = b;
    }
    parentPort.postMessage({ id, best });
  }
}
