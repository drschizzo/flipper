// Le grand moment de Quai numéro 13 : la bille dans la serrure du coffre.
import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/physics/world.js';
import { Descent } from '../src/kit/descent.js';
import { Conductor } from '../src/kit/moment.js';
import { advance } from '../src/kit/clock.js';
import { Lock } from '../src/kit/lock.js';
import * as A from '../src/tables/comptoir/plan.js';
import * as Ar from '../src/tables/comptoir/rules.js';
import * as N from '../src/tables/noir/plan.js';
import * as Nr from '../src/tables/noir/rules.js';
import { finish } from './aide.js';

const play = (pilot, turn = 1, dt = 0.005) => { const m = new Lock(null, turn); for (let i = 0; i < 40 / dt && !m.leaving; i++) { pilot(m); m.step(dt); } return m; };
/** Freine chaque disque `late` crans après l'encoche, et le tient. */
const hand = (late = 0) => (m) => { for (const s of [0, 1]) { const d = m.pair?.[s]; if (!d || m.mode !== 'joue') m.hold(s, false); else if (!d.free && !d.grip && d.on && m.left(d) <= -late && m.left(d) > -late - 0.3) m.hold(s, true); } };
/** Un joueur : il vise l'encoche au bruit, avec un écart de `sd` secondes ; il relâche s'il s'est trompé. */
function human(sd, seed) {
  let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, n = () => Math.sqrt(-2 * Math.log(r())) * Math.cos(6.283 * r()), goal = new Map();
  return (m) => { for (const side of [0, 1]) {
    const d = m.pair?.[side]; if (!d || m.mode !== 'joue' || d.free) { m.hold(side, false); continue; }
    if (d.grip) { if (!d.caught && m.t > d.bite + 0.35) m.hold(side, false), goal.delete(d); continue; }
    const other = m.pair[1 - side]; if (side && !other.caught) continue; // une main après l'autre
    if (!goal.has(d)) goal.set(d, n() * sd * 12 * Math.abs(d.w));
    const k = m.left(d), g = goal.get(d); if (k <= g && k > g - 0.4) m.hold(side, true);
  } };
}

test('freiner chaque disque sur son encoche ouvre le coffre en moins de quinze secondes, dans les deux sens', () => {
  for (const turn of [1, -1]) for (const late of [-0.6, 0, 0.3]) { const m = play(hand(late), turn); assert.ok(m.won, `${turn} ${late}`); assert.ok(m.t < 15, `${m.t}`); }
});
test('sans écouter, rien ne s’ouvre : attendre, tenir ou marteler ne suffit pas', () => {
  for (const p of [() => {}, (m) => [0, 1].forEach((s) => m.hold(s, true)), (m) => [0, 1].forEach((s) => m.hold(s, m.t % 0.16 < 0.08))]) { const m = play(p); assert.ok(!m.won); assert.ok(m.t < 24); }
});
test('un joueur attentif gagne souvent, un maladroit une fois sur deux', () => {
  const rate = (sd) => { let n = 0; for (let i = 1; i <= 300; i++) n += play(human(sd, i * 7919)).won; return n / 300; };
  const [good, poor] = [rate(0.05), rate(0.17)];
  console.log(`réussite : ${good.toFixed(2)} à 50 ms, ${rate(0.11).toFixed(2)} à 110 ms, ${poor.toFixed(2)} à 170 ms`);
  assert.ok(good > 0.9); assert.ok(poor < 0.85);
});

function table(nested) {
  const make = (P, R) => { const w = new World(P.build()); P.opening?.(w.table); return new R.Game(w); };
  const games = nested ? [make(A, Ar), make(N, Nr)] : [make(N, Nr)];
  const play = nested ? new Descent(games, true) : { level: 0, state: 'jeu', games, game: games[0], start: () => games[0].start() };
  return { play, games };
}
function seat(g) { g.rouse(); const M = g.table.engine, b = g.world.addBall(M.at[0], M.at[1], 0.0135); M.out = true; return b; }

test('en Descente : la table s’arrête, la réussite ôte une étape au gardien, et cela n’arrive qu’une fois', () => {
  const { play: d, games } = table(true), c = new Conductor(d), g = games[1];
  d.start();
  let t = 0; const go = (s, each) => { for (let i = 0; i < s / 0.0167; i++) { each?.(); c.advance((t += 0.0167), () => {}); } };
  go(0.5);
  Object.assign(d, { level: 1 }); games[0].over = true; g.purse = d.purse; g.start(); g.queue = [];
  const steps = g.plan[2].steps.length;
  seat(g); go(0.2);
  assert.ok(g.moment, 'la bille collée à la porte entre dans la serrure');
  const at = g.world.time;
  go(1); assert.equal(g.world.time, at, 'la table attend');
  for (let i = 0; i < 2000 && g.moment; i++) { hand()(g.moment); go(0.0167); }
  assert.ok(!g.moment); go(0.1);
  assert.equal(g.plan[2].steps.length, steps - 1);
  assert.ok(!g.plan[2].steps.some((s) => s.do === 'seal_'));
  assert.ok(g.world.time - at < 0.5);
  for (const o of [...g.world.balls]) if (!o.captive) g.world.removeBall(o);
  seat(g); go(0.2);
  assert.ok(!g.moment, 'la fois d’après, trois chiffres sur la molette');
  finish(g);
});
test('manqué, la bille revient sur la table sans rien perdre ; à 60 ou à 144 images, même partie', () => {
  const end = (fps) => {
    const { play: p, games: [g] } = table(false); p.advance = (t, h) => advance(g.world, g, t, h); const c = new Conductor(p);
    g.start(); g.queue = []; for (const o of [...g.world.balls]) if (!o.captive) g.world.removeBall(o);
    c.advance(0.01, () => {}); seat(g);
    let seen = false; for (let t = 0.02; t < 19; t += 1 / fps) { c.advance(t, () => {}); seen ||= !!g.moment; }
    assert.ok(seen && !g.moment);
    c.advance(19, () => {});
    assert.equal(g.playing.length + g.queue.length, 1);
    return [g.score, g.world.time.toFixed(4)];
  };
  assert.deepEqual(end(60), end(144));
});
