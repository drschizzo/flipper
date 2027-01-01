// Cherche, table par table, une vraie trajectoire dont les chocs tombent sur les notes.   node tools/film/cherche.mjs [secondes par table] [table…]
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { MELODY, STAGES, time } from './partition.js';
import { Take, blows, make } from './simule.js';

const OUT = new URL('./prises.json', import.meta.url).pathname;
/** Accorde les chocs aux notes : [score, [[s, t], …]] ; le temps du film s'étire un peu entre deux chocs. */
export function tune(hits, notes, end, leave, [lo, hi]) {
  // états : (choc, note) ; départ (0, 0), arrivée (chute, départ)
  const E = [{ s: 0, k: 0 }, ...hits, { s: end, k: 0 }], N = [{ t: 0, w: 0 }, ...notes.filter((n) => n.t < leave - 0.04), { t: leave, w: 0 }];
  const best = E.map(() => N.map(() => null));
  best[0][0] = { v: 0, from: null };
  for (let e = 1; e < E.length; e++) for (let n = 1; n < N.length; n++) {
    if ((e === E.length - 1) !== (n === N.length - 1)) continue;
    let missed = 0;
    for (let p = e - 1; p >= 0; p--) {
      for (let m = n - 1; m >= 0; m--) {
        const b = best[p][m]; if (!b) continue;
        const r = (E[e].s - E[p].s) / (N[n].t - N[m].t); if (r < lo || r > hi) continue;
        const v = b.v + E[e].k * (0.5 + N[n].w) + (E[e].k > 0.3 ? N[n].w * 0.8 : 0) - missed - 0.25 * Math.abs(Math.log(r)) - 0.0;
        if (!best[e][n] || v > best[e][n].v) best[e][n] = { v, from: [p, m] };
      }
      missed += 1.3 * E[p].k + 0.05;
    }
  }
  const last = best.at(-1).at(-1);
  if (!last) return null;
  const path = [];
  for (let e = E.length - 1, n = N.length - 1; ; ) { path.unshift([E[e].s, N[n].t, E[e].kind ?? null]); const f = best[e][n].from; if (!f) break; [e, n] = f; }
  return { v: last.v, path };
}
const notesOf = ({ at, leave }) => { const t0 = time(at), l = []; for (let b = at + 0.5; b < leave; b += 0.5) { const m = MELODY.find((q) => q.b === b); l.push({ t: time(b) - t0, w: m ? (m.d > 0.5 ? 1.25 : 1) : 0.45 }); } return l; };

if (isMainThread && process.argv[1] === fileURLToPath(import.meta.url)) {
  const [secs = 60, ...ids] = process.argv.slice(2), book = existsSync(OUT) ? JSON.parse(readFileSync(OUT)) : {}, cores = Math.min(9, os.cpus().length - 1);
  const todo = STAGES.filter((q) => q.next - q.at > 1 && (!ids.length || ids.includes(q.id)));
  await Promise.all(Array.from({ length: cores }, (_, k) => new Promise((ok, no) => new Worker(new URL(import.meta.url), { workerData: { secs: Number(secs), todo, k, cores } })
    .on('message', ({ id, best }) => { if (best && (!book[id] || best.v > book[id].v || ids.includes('neuf'))) { book[id] = best; } }).on('exit', ok).on('error', no))));
  writeFileSync(OUT, JSON.stringify(book, null, 1));
  for (const { id } of todo) { const b = book[id]; console.log(id.padEnd(10), b ? `${b.v.toFixed(1)}  ${b.path.map(([s, t, k]) => `${t.toFixed(2)}${k ? ':' + k : ''}`).join(' ')}` : '—'); }
} else if (!isMainThread) {
  const { secs, todo, k } = workerData;
  for (const stage of todo) {
    const { id, at, leave } = stage, build = await make(id), notes = notesOf(stage), span = time(leave) - time(at), long = span > 0.9, lim = long ? [0.62, 1.6] : [0.5, 2.6], max = span * lim[1];
    let best = null, r = (k * 104729 + 17) >>> 0;
    const rnd = () => ((r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 2 ** 32);
    const until = performance.now() + secs * 1000;
    while (performance.now() < until) {
      const game = build(), w = game.table.well, a = rnd() * 2 * Math.PI, v = (long ? 0.4 : 0.8) + 2 * rnd(), near = best && rnd() < 0.45;
      const shot = near ? { ...best.shot, x: best.shot.x + 0.004 * (rnd() - 0.5), y: best.shot.y + 0.004 * (rnd() - 0.5), vx: best.shot.vx * (0.95 + 0.1 * rnd()), vy: best.shot.vy * (0.95 + 0.1 * rnd()), open: rnd() < 0.5 ? best.shot.open : span * (0.4 + 0.7 * rnd()), seed: rnd() < 0.7 ? best.shot.seed : Math.floor(rnd() * 1e6) }
        : { x: 0.05 + 0.46 * rnd(), y: 0.25 + 0.8 * rnd(), vx: v * Math.cos(a), vy: v * Math.sin(a), seed: Math.floor(rnd() * 1e6), open: span * (long ? 0.45 + 0.6 * rnd() : 0.3 * rnd()) };
      shot.since = 1 + 5 * rnd();
      if (near && rnd() < 0.5) shot.since = best.shot.since;
      if (Math.hypot(shot.x - w.x, shot.y - w.y) < w.r + 0.02) continue;
      const take = new Take(game, shot);
      take.to(0.0001);
      const b = take.ball, free = b.contacts <= 1 && !b.track && b.z < 0.02; if (!free) continue;
      let low = b.y, high = b.y, hidden = 0, bad = false;
      for (let s = 0.02; s < max && !take.fell; s += 0.02) { take.to(s); low = Math.min(low, b.y); high = Math.max(high, b.y); if (b.held && !take.fell) hidden += 0.02; if (!game.world.balls.includes(b) || b.y < 0.03 || b.x > 0.555) { bad = true; break; } }
      if (bad || !take.fell || take.events.some((e) => e.type === 'shove' || e.type === 'tilt')) continue;
      const m = tune(blows(take.events, take.fell.s), notes, take.fell.s, span, lim); if (!m) continue;
      const kinds = new Set(m.path.map((q) => q[2]).filter(Boolean));
      m.v += 0.6 * kinds.size + 5 * (high - low) - 5 * hidden;
      if (!best || m.v > best.v) best = { v: m.v, shot, path: m.path, fell: take.fell };
    }
    parentPort.postMessage({ id, best });
  }
}
