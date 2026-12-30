// Quels tirs sont possibles, et avec quelle marge : bille calée puis relâchée, bille qui arrive du couloir de retour,
// pour chaque batteur du bas ; l'appui est essayé toutes les 3 ms. La marge est la durée totale des appuis qui réussissent.
//   node tools/tirs.mjs <table> [détail]
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { DT, World } from '../src/physics/world.js';
import { AXIS, X } from '../src/kit/cabinet.js';

const id = isMainThread ? process.argv[2] : workerData.id;
export const STEP = 3;
if (isMainThread) {
  const jobs = [];
  for (const side of [0, 1]) for (const feed of ['calée', 'couloir']) for (const part of [0, 1]) jobs.push({ id, side, feed, part });
  const all = await Promise.all(jobs.map((workerData) => new Promise((ok, no) => new Worker(new URL(import.meta.url), { workerData }).on('message', ok).on('error', no))));
  const sum = {};
  for (const r of all.flat()) for (const n of r.seen) (sum[n] ??= {})[r.key] = (sum[n][r.key] ?? 0) + STEP;
  console.log('durée des appuis gagnants (ms) :', id);
  console.table(Object.fromEntries(Object.entries(sum).sort((a, b) => a[0].localeCompare(b[0]))));
  if (process.argv[3]) for (const r of all.flat()) console.log(r.key, r.d, 'v', r.v.toFixed(2), 'angle', r.angle.toFixed(0), 'haut', r.top.toFixed(2), r.seen.join(' '));
} else {
  const { side, feed, part } = workerData;
  const { build } = await import(`../src/tables/${id}/plan.js`);
  const { opening } = await import(`../src/tables/${id}/plan.js`);
  const run = (w, s, each) => { for (let i = 0; i < s / DT; i++) { w.step(); if (each?.(w) === false) break; } };
  const out = [];
  const [from, to] = feed === 'calée' ? [600, 1100] : [240, 760];
  for (let d = from + part * STEP; d <= to; d += 2 * STEP) {
    const w = new World(build());
    opening?.(w.table); // mécanismes escamotés, pour ne mesurer que le tracé
    run(w, 0.8);
    const f = w.flippers[side], m = side ? 1 : -1;
    let b;
    if (feed === 'calée') {
      f.pressed = true;
      run(w, 0.1);
      b = w.addBall(AXIS + m * 0.104, 0.2);
      run(w, 1.2);
      f.pressed = false;
    } else {
      b = w.addBall(X(m * 0.168), 0.3);
      b.vy = -0.55;
    }
    run(w, d / 1000);
    f.pressed = true;
    let v = 0, angle = 0;
    run(w, 0.06, () => { if (b.speed > v) { v = b.speed; angle = (Math.atan2(b.vy, b.vx) * 180) / Math.PI; } });
    f.pressed = false;
    w.events.length = 0;
    let top = 0;
    const t0 = w.time, seen = new Set();
    // Le premier tir atteint compte : pas ce que la bille touche ensuite par hasard.
    run(w, 2.2, () => {
      top = Math.max(top, b.y);
      for (const e of w.events) if (!['hit', 'stop', 'spin', 'out', 'kick', 'sling', 'bumper'].includes(e.type)) seen.add(e.name ?? e.shape?.name ?? e.type);
      w.events.length = 0;
      return !(b.held || (b.vy < -0.2 && !b.track && b.y < 0.55 && w.time > t0 + 0.2));
    });
    out.push({ key: `${side ? 'droit' : 'gauche'} ${feed}`, d, v, angle, top, seen: [...seen] });
  }
  parentPort.postMessage(out);
}
