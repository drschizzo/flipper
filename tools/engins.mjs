// Où mène l'aiguille de l'Automate selon l'heure où on la lâche ; et ce que fait la bille au sortir de chaque mécanisme.
//   node tools/engins.mjs
import { DT, World } from '../src/physics/world.js';
import { DIAL, hourAngle, TOTEM, DOCK, RAIL, SAS } from '../src/kit/engines.js';
import { touched } from '../src/kit/act.js';
const run = (w, s, each) => { for (let i = 0; i < s / DT; i++) { w.step(); if (each && i % 20 === 0) { if (each(w.events) === false) break; w.events.length = 0; } } };
const first = (e) => touched(e) ?? (e.type === 'sensor' && !/entree|^retour|^ext|^couloir|gardien/.test(e.name) ? e.name : null);
const load = async (id) => import(`../src/tables/${id}/plan.js`);
{
  const { build, opening } = await load('automate'), seen = {};
  for (let h = 6.5; h <= 11.5; h += 0.05) {
    const w = new World(build()); opening(w.table); run(w, 0.2);
    const M = w.table.engine, b = w.addBall(DIAL.x, DIAL.y + 0.05);
    Object.assign(M, { out: true, rise: 1, ball: b, at: 1, angle: hourAngle(h) }); b.held = M; M.step(b, 0, w); w.events.length = 0; M.press(w); w.events.length = 0;
    let got = null; run(w, 1.6, (ev) => { for (const e of ev) got ??= first(e); return !got; });
    (seen[got ?? '—'] ??= []).push(h.toFixed(2));
  }
  console.log('aiguille', Object.fromEntries(Object.entries(seen).map(([k, l]) => [k, l.join(' ')])));
}
{
  const { build, opening } = await load('foire'), seen = {};
  for (let d = 100; d < 1500; d += 10) {
    const w = new World(build()); opening?.(w.table); run(w, 0.2);
    const b = w.addBall(RAIL.drop[0], RAIL.drop[1], 0.0135); b.vy = -0.08;
    const f = w.flippers.find((q) => q.name === 'batteur-haut' || q.length < 0.06); let got = null, t = 0;
    run(w, 2.6, (ev) => { t += 0.005; f.pressed = t > d / 1000 && t < d / 1000 + 0.15; for (const e of ev) if (t > d / 1000) got ??= first(e); return !got; });
    (seen[got ?? '—'] ??= []).push(d);
  }
  console.log('train, batteur du haut (ms)', Object.fromEntries(Object.entries(seen).map(([k, l]) => [k, l.length > 12 ? `${l.length} appuis` : l.join(' ')])));
}
{
  const { build } = await load('leviathan'); const w = new World(build()); run(w, 0.8);
  const M = w.table.engine; M.out = true; run(w, 0.5);
  const b = w.addBall(0.034, 0.7); b.vy = 2; const log = []; let poured = 0;
  run(w, 9, (ev) => { for (const e of ev) if (e.type === 'sas' || (e.type === 'sensor' && poured)) log.push(`${(w.time).toFixed(1)}:${e.name}`); if (M.level === 4 && !poured) poured = M.press(w, -1); });
  console.log('écluse', log.join(' '), 'bille', b.x.toFixed(3), b.y.toFixed(3)); void SAS;
}
{
  const { build } = await load('volcan'); let stuck = 0, hit = 0;
  for (let i = 0; i < 40; i++) { const w = new World(build()); run(w, 0.1); const b = w.addBall(0.42 + 0.003 * i, 0.66 - 0.004 * (i % 10)); b.vx = 0.1 * (i % 5); b.vy = -0.2 * (i % 3); run(w, 6, (ev) => { for (const e of ev) if (e.type === 'totem') hit++; return b.y > 0.3; }); if (b.y > 0.3) stuck++; }
  console.log('totem : touché', hit, 'coincées', stuck, 'sur 40'); void TOTEM;
}
{
  const { build } = await load('titan'), seen = {}; let caught = 0;
  for (let i = 0; i < 24; i++) {
    const w = new World(build()); run(w, 0.2); const M = w.table.engine; M.out = true; run(w, 0.4);
    const a = w.addBall(DOCK.x + 0.01, DOCK.y + 0.05); a.vy = -0.4; run(w, 1.5); if (!M.ball) continue; caught++;
    const off = -0.012 + 0.001 * i, b = w.addBall(0.24 + off - 0.03, 0.3); b.vx = 0.25; b.vy = 2.6; let got = null;
    run(w, 2, (ev) => { for (const e of ev) if (M.shot && e.ball === M.shot) got ??= first(e); return !got; });
    seen[got ?? '—'] = (seen[got ?? '—'] ?? 0) + 1;
  }
  console.log('amarrage : prises', caught, 'sur 24 ; la capsule va vers', seen);
}
