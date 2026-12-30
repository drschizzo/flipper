// Parties complètes jouées par un robot, avec les vraies règles : billes coincées, durée, ce qui est atteint, coût.
//   node tools/endurance.mjs <table> [secondes] [adresse 0..1]     (réparti sur les cœurs, s'arrête au bout du temps donné)
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import os from 'node:os';
import { World } from '../src/physics/world.js';
import { LANE } from '../src/kit/cabinet.js';

const id = isMainThread ? process.argv[2] : workerData.id;
const { build: buildTable } = await import(`../src/tables/${id}/plan.js`);
const { Game } = await import(`../src/tables/${id}/rules.js`);

function play(seed, skill, stop) {
  let s = seed * 7919 + 13;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  const w = new World(buildTable()), g = new Game(w);
  const seen = {}, stuck = {}, where = {}, music = new Set();
  const see = (k) => (seen[k] = (seen[k] ?? 0) + 1);
  g.start();
  const say = g.say.bind(g);
  g.say = (...a) => { see(`« ${a[0].replace(/[\d ]+$/, '')} »`); say(...a); };
  const st = w.flippers.map(() => ({ aim: rnd(), off: 0 }));
  let rest = 0, launch = 0.5, most = 0, out = 0;
  const t0 = performance.now();
  while (w.time < 1500 && !g.over && performance.now() < stop) {
    for (let i = 0; i < 20; i++) w.step();
    for (const e of w.events) { if (!['hit', 'stop', 'spin'].includes(e.type)) see(e.name ?? e.shape?.name ?? e.type); g.on(e); }
    w.events.length = 0;
    g.update();
    g.sounds.length = 0;
    if (g.music) music.add(g.music);
    if (g.lostStill) { const k = g.lostStill.map((v) => v.toFixed(2)).join(','); stuck[k] = (stuck[k] ?? 0) + 1; g.lostStill = null; }
    most = Math.max(most, w.balls.length);
    for (const b of w.balls) if (!b.held && (!Number.isFinite(b.x) || b.speed > 9 || b.x < -0.03 || b.x > 0.63 || b.y > 1.23 || b.z > 0.36)) { out++; where[`${b.x.toFixed(2)},${b.y.toFixed(2)},${b.z.toFixed(2)}`] = 1; };
    if (w.balls.some((b) => b.x > LANE.wall && b.y < 0.1 && b.speed < 0.05) && !w.plunger.holding && !g.autoAt && w.plunger.auto <= 0 && w.time > rest) { w.plunger.holding = true; launch = 0.62 + 0.38 * rnd(); }
    if (w.plunger.holding && w.plunger.auto <= 0 && w.plunger.pull >= launch) { w.plunger.release(); rest = w.time + 1; } // laisser au poussoir le temps de frapper
    w.flippers.forEach((f, i) => {
      const o = st[i], deep = f.z0 < -0.01, z = f.z0;
      const near = w.balls.some((b) => {
        if (b.held || b.captive || b.deep !== deep || Math.abs(b.z - 0.0135 - z) > 0.03) return false;
        const a = ((b.x - f.px) * f.side) / f.length, h = b.y - f.py;
        return h < f.length * 0.62 && h > -f.length * 0.75 && a > 0.25 + 0.65 * o.aim * (1 - skill * 0.3) && a < 1.12 && b.vy < 0.3;
      });
      if (near && o.off <= 0) { o.off = 0.13; o.aim = rnd(); }
      o.off -= 0.005;
      f.pressed = o.off > 0;
    });
  }
  return { time: w.time, score: g.score, seen, stuck, where, most, out, music: [...music], ms: performance.now() - t0, done: g.done.size, fin: g.over };
}

if (isMainThread) {
  const [budget = 40, skill = 0.6] = process.argv.slice(3).map(Number);
  const n = Math.max(1, os.cpus().length - 3);
  const all = (await Promise.all(Array.from({ length: n }, (_, k) => new Promise((ok, no) => new Worker(new URL(import.meta.url), { workerData: { id, budget, n, k, skill } }).on('message', ok).on('error', no))))).flat();
  const mid = (f) => all.map(f).sort((a, b) => a - b)[all.length >> 1];
  const sum = (f) => all.reduce((t, r) => { for (const [k, v] of Object.entries(f(r))) t[k] = (t[k] ?? 0) + v; return t; }, {});
  console.log({ parties: all.length, finies: all.filter((r) => r.fin).length, minutesJouees: (all.reduce((t, r) => t + r.time, 0) / 60).toFixed(0), dureeMediane: `${mid((r) => r.time).toFixed(0)} s`, scoreMedian: mid((r) => r.score), meilleur: Math.max(...all.map((r) => r.score)), billesMax: Math.max(...all.map((r) => r.most)), sorties: all.reduce((t, r) => t + r.out, 0), ou: Object.keys(sum((r) => r.where)).slice(0, 8), coincees: sum((r) => r.stuck), missionsReussies: all.reduce((t, r) => t + r.done, 0), musiques: [...new Set(all.flatMap((r) => r.music))].join(' '), msParImage: ((all.reduce((t, r) => t + r.ms, 0) / all.reduce((t, r) => t + r.time, 0)) / 60).toFixed(3) });
  console.log(Object.entries(sum((r) => r.seen)).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(' | '));
} else {
  const { budget, n, k, skill } = workerData;
  const out = [];
  const stop = performance.now() + budget * 1000;
  for (let i = k; performance.now() < stop; i += n) out.push(play(i, skill, stop));
  parentPort.postMessage(out);
}
