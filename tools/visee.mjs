// Où doit être la bille sur le batteur à l'instant de l'appui, pour chaque tir : c'est ce que montre l'aide de l'entraînement.
// Bille calée puis relâchée, et bille du couloir de retour à trois vitesses ; l'appui est essayé toutes les 2 ms. À relancer
// quand un plan ou la physique change.   node tools/visee.mjs [table…]   → src/kit/aims.js
import { existsSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { DT, World } from '../src/physics/world.js';
import { AXIS, X } from '../src/kit/cabinet.js';
import { touched } from '../src/kit/act.js';
import { TABLES as LIST } from '../src/tables/list.js';

const ids = LIST.map((t) => t.id).filter((id) => existsSync(new URL(`../src/tables/${id}/plan.js`, import.meta.url)));
const want = process.argv.slice(2), TABLES = want.length ? want : ids, STEP = 2, FEEDS = [0, 0.35, 0.55, 0.85];
if (isMainThread) {
  const jobs = [];
  for (const id of TABLES) for (const side of [0, 1]) for (const feed of FEEDS) for (const part of [0, 1]) jobs.push({ id, side, feed, part });
  const all = [], turn = async () => { for (let j; (j = jobs.shift()); ) all.push({ ...j, list: await new Promise((ok, no) => new Worker(new URL(import.meta.url), { workerData: j }).on('message', ok).on('error', no)) }); };
  await Promise.all(Array.from({ length: Math.max(1, os.cpus().length - 2) }, turn));
  const { AIMS: aims } = await import('../src/kit/aims.js'); // les tables non demandées gardent les leurs
  for (const id of TABLES) {
    const table = (aims[id] = {});
    for (const side of [0, 1]) for (const feed of FEEDS) {
      const list = all.filter((q) => q.id === id && q.side === side && q.feed === feed).flatMap((q) => q.list).sort((a, b) => a.d - b.d);
      for (const shot of new Set(list.flatMap((q) => q.seen))) {
        // Le plus long intervalle d'appuis qui réussissent, un raté d'un pas toléré.
        let best = [], run = [], miss = 0;
        for (const q of list) { if (q.seen.includes(shot)) (run.push(q), (miss = 0)); else if (++miss > 1) run = []; if (run.length > best.length) best = [...run]; }
        if (best.length < 4) continue;
        const r = (v) => Math.round(v * 1000) / 1000, lo = Math.min(best[0].u, best.at(-1).u), hi = Math.max(best[0].u, best.at(-1).u);
        ((table[shot] ??= {})[side ? 'd' : 'g'] ??= []).push([r(best[best.length >> 1].v), r(lo), r(hi), best.length * STEP]);
      }
    }
    for (const s of Object.values(table)) for (const l of Object.values(s)) l.sort((a, b) => a[0] - b[0]);
  }
  writeFileSync(new URL('../src/kit/aims.js', import.meta.url), `// Écrit par tools/visee.mjs. { table: { tir: { g | d (batteur): [[vitesse le long du batteur (m/s), de, à (part de sa longueur), marge (ms)]] } } }\nexport const AIMS = ${JSON.stringify(aims).replace(/("(?:foire|automate|leviathan|volcan|titan)":)/g, '\n  $1')};\n`);
  for (const [id, t] of Object.entries(aims)) console.log(id, Object.entries(t).map(([k, s]) => `${k} ${Object.entries(s).map(([c, l]) => `${c}[${l.map((q) => `${q[0]}:${q[1]}-${q[2]}/${q[3]}ms`).join(' ')}]`).join(' ')}`).join('\n   '));
} else {
  const { id, side, feed, part } = workerData, { build, opening } = await import(`../src/tables/${id}/plan.js`), m = side ? 1 : -1, out = [];
  const run = (w, s, each) => { for (let i = 0; i < s / DT; i++) { w.step(); if (each?.(w) === false) return false; } return true; };
  const [from, to] = feed ? [120, 900] : [500, 1150];
  for (let d = from + part * STEP; d <= to; d += 2 * STEP) {
    const w = new World(build());
    opening?.(w.table);
    run(w, 0.3);
    const f = w.flippers[side];
    let b;
    if (feed) (b = w.addBall(X(m * 0.168), 0.3)), (b.vy = -feed);
    else { f.pressed = true; run(w, 0.1); b = w.addBall(AXIS + m * 0.104, 0.2); run(w, 1.2); f.pressed = false; }
    run(w, d / 1000);
    const u = ((b.x - f.px) * f.side) / f.length, v = b.vx * f.side, h = b.y - f.py;
    if (u < 0.1 || u > 1.15 || h > 0.05 || h < -0.06) continue;
    f.pressed = true;
    run(w, 0.06);
    f.pressed = false;
    w.events.length = 0;
    const t0 = w.time, seen = [];
    run(w, 1.7, () => {
      for (const e of w.events) { const n = touched(e) ?? (e.type === 'sensor' && !/-entree$|^retour|^exterieur|^couloir/.test(e.name) && (b.vy > 0 || b.track) ? e.name : null); if (n) seen.push(n); }
      w.events.length = 0;
      return !(seen.length && !b.track) && !(b.held || (b.vy < -0.2 && !b.track && b.y < 0.55 && w.time > t0 + 0.2));
    });
    out.push({ d, u, v, seen: seen.slice(0, 1) });
  }
  parentPort.postMessage(out);
}
