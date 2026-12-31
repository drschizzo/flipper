// Les trous tiennent-ils leur promesse ? Un tir direct y entre-t-il, à toute vitesse, et la bille rendue est-elle jouable ?
//   node tools/trous.mjs [table…]
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { DT, World } from '../src/physics/world.js';
import { AXIS } from '../src/kit/cabinet.js';

import { existsSync } from 'node:fs';
import { TABLES as ALL } from '../src/tables/list.js';

/** Trous que l'on vise, par table ; une table récente les nomme elle-même : `export const TROUS = [...]` dans son plan. */
export const TABLES = { foire: ['roue', 'zora'], automate: ['coeur'], leviathan: ['cabine', 'gueule'], volcan: ['temple'], titan: ['fusee'] };
for (const { id } of ALL) if (!TABLES[id] && existsSync(new URL(`../src/tables/${id}/plan.js`, import.meta.url))) { const { TROUS } = await import(`../src/tables/${id}/plan.js`); if (TROUS) TABLES[id] = TROUS; }
export const SPEEDS = [0.8, 1.2, 1.6, 2, 2.4, 2.8, 3.2];
/** Part des tirs avalés, par vitesse : visés du batteur vers le trou, à ±8 mm près. Un tir arrêté en route par une pièce voisine n'est pas un refus du trou :
 *  il ne compte pas, mais un tiers des tirs au moins doit arriver. */
export function swallow(build, opening, name, speeds = SPEEDS) {
  return speeds.map((v) => {
    let won = 0, n = 0;
    for (const from of [-0.07, 0, 0.07]) for (const off of [-0.008, -0.004, 0, 0.004, 0.008]) {
      const w = new World(build()), h = w.table.hole[name];
      opening?.(w.table);
      for (let i = 0; i < 0.8 / DT; i++) w.step();
      const x = AXIS + from, y = h.y - 0.2, tx = h.x + off, l = Math.hypot(tx - (h.x + (x - h.x) * 0.35), 0.2), sx = h.x + (x - h.x) * 0.35;
      const b = w.addBall(sx, y, 0.0135);
      Object.assign(b, { vx: (v * (tx - sx)) / l, vy: (v * 0.2) / l, wx: (-v * 0.2) / l / 0.0135, wy: (v * (tx - sx)) / l / 0.0135 });
      let gone = false, near = false;
      for (let i = 0; i < 1.6 / DT && !b.held && !gone; i++) { w.step(); near ||= b.z < 0.03 && Math.hypot(b.x - h.x, b.y - h.y) < 0.06; gone = b.y < h.y - 0.21 && b.vy < 0; }
      if (near) n++;
      if (b.held?.name === name) won++;
    }
    return n < 5 ? 0 : Math.round((100 * won) / n);
  });
}
/** Bille rendue, joueur immobile : sur quel batteur arrive-t-elle, ou file-t-elle au milieu ? */
export function giveBack(build, opening, name, n = 24) {
  const out = { gauche: 0, droit: 0, milieu: 0, dehors: 0, coincee: 0 }, late = [];
  for (let k = 0; k < n; k++) {
    const w = new World(build()), h = w.table.hole[name];
    opening?.(w.table);
    for (let i = 0; i < (0.6 + k * 0.071) / DT; i++) w.step();
    const b = w.addBall(h.x, h.y, 0.0135);
    let t = 0, asked = false, where = 'coincee', from = 0;
    for (; t < 9; t += DT) {
      w.step();
      if (b.held === h && !asked) (asked = true), h.eject(b, 0.4);
      if (asked && !b.held && !from) { from = t; if (!h.exit) for (const [q, s] of [['vx', 12.9], ['vy', 78.2]]) b[q] += 0.02 * Math.abs(b.vy) * Math.sin(k * s); } // jamais deux fois exactement pareil
      const [l, r] = w.flippers;
      if (!b.held && b.z < 0.03 && b.y < 0.19) {
        const hit = [l, r].find((f) => { const a = ((b.x - f.px) * f.side) / f.length; return a > 0.05 && a < 1.0 && b.y - f.py < 0.03 && b.y > f.py - 0.07; });
        if (hit) { where = hit === l ? 'gauche' : 'droit'; break; }
      }
      if (b.y < 0.1) { where = Math.abs(b.x - AXIS) < 0.09 ? 'milieu' : 'dehors'; break; }
    }
    out[where]++;
    late.push(t - from);
  }
  return { ...out, secondes: +(late.sort((a, b) => a - b)[n >> 1]).toFixed(1) };
}
if (isMainThread && process.argv[1]?.endsWith('trous.mjs')) {
  const want = process.argv.slice(2), jobs = Object.entries(TABLES).filter(([t]) => !want.length || want.includes(t)).flatMap(([id, l]) => l.map((name) => ({ trous: 1, id, name })));
  const all = await Promise.all(jobs.map((workerData) => new Promise((ok, no) => new Worker(new URL(import.meta.url), { workerData }).on('message', ok).on('error', no))));
  console.table(Object.fromEntries(all.map((r) => [`${r.id} ${r.name}`, { ...Object.fromEntries(SPEEDS.map((v, i) => [`${v} m/s`, r.in[i]])), ...r.out }])));
} else if (workerData?.trous) {
  const { build, opening } = await import(`../src/tables/${workerData.id}/plan.js`);
  parentPort.postMessage({ ...workerData, in: swallow(build, opening, workerData.name), out: giveBack(build, opening, workerData.name) });
}
