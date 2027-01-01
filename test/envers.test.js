// L'envers du flipper : on traverse la machine entre deux tables ; les batteurs y sont des aimants.
import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/physics/world.js';
import { advance } from '../src/kit/clock.js';
import { Descent } from '../src/kit/descent.js';
import { Guts, LANES, layout, LENGTH } from '../src/kit/guts.js';
import { Gifts } from '../src/kit/gifts.js';
import * as A from '../src/tables/comptoir/plan.js';
import * as Ar from '../src/tables/comptoir/rules.js';
import * as B from '../src/tables/foire/plan.js';
import * as Br from '../src/tables/foire/rules.js';

const mute = (deal = () => {}) => ({ deal, score: 0, now: 0, purse: { n: 3, max: 5, won: 0 }, said: [], say(...a) { this.said.push(a[0]); }, sound() {} });
/** Traverse un puits avec un pilote : (puits) → côté tenu, ou null. */
const cross = (seed, pilot, depth = 0, game = mute()) => { const g = new Guts(seed, game, depth); for (let i = 0; i < 12000 && !g.done; i++) { const s = pilot(g); for (const k of [0, 1]) g.hold(k, s === k); g.step(0.005); } return g; };
const to = (g, x) => { const d = x - g.x - g.vx * 0.12; return Math.abs(d) < 0.012 ? null : d > 0 ? 1 : 0; };
const aim = (n) => (g) => { const r = g.rows.find((q) => q.z > g.z); return r ? to(g, LANES[(r.spots[n] ?? r.spots[0]).lane]) : null; };

test('tout puits se traverse sans faute, même au plus profond : trois bonus différents et une bille', () => {
  for (const depth of [0, 9]) for (let s = 0; s < 60; s++) for (const n of [0, 1]) {
    for (const r of layout(s)) assert.ok(r.spots.every((q) => !r.shut.includes(q.lane)));
    const g = cross(s, aim(n), depth);
    assert.equal(new Set(g.bag).size, 3, `tirage ${s} : ${g.bag}`);
    assert.ok(g.clean);
    assert.equal(g.game.purse.n, 4);
    assert.ok(g.t < 15, `${g.t} s`);
  }
});
test('ce que l’on porte n’est jamais reproposé, et le Comptoir ne propose pas la foudre', () => {
  for (let s = 0; s < 60; s++) for (const n of [0, 1]) {
    // La deuxième partie est manquée : rien n'y est gagné.
    const late = cross(s, (g) => { const r = g.rows.find((q) => q.z > g.z); return r?.part === 1 ? to(g, LANES[[0, 1, 2].find((l) => !r.spots.some((q) => q.lane === l) && !r.shut.includes(l)) ?? 1]) : aim(n)(g); });
    assert.equal(new Set(late.bag).size, late.bag.length, `tirage ${s} : ${late.bag}`);
    const top = cross(s, (g) => { assert.ok(g.rows.every((r) => r.spots.every((q) => q.id !== 'foudre'))); return aim(n)(g); }, 6, mute(null));
    assert.equal(new Set(top.bag).size, 3);
  }
});
test('sans rien faire, ou en tenant un seul côté, on arrive toujours en bas, sans bille gagnée', () => {
  for (let s = 0; s < 60; s++) for (const p of [() => null, () => 0, () => 1]) { const g = cross(s, p); assert.ok(g.done, `tirage ${s}, bloqué à ${g.z} sur ${LENGTH}`); assert.ok(g.t < 25); assert.equal(g.game.purse.n, 3); }
});
test('une bobine manquée laisse le bonus éteint ; un choc fait lâcher le dernier, une seule fois par cloison', () => {
  const miss = cross(4, (g) => (g.z < g.rows[0].z ? to(g, LANES[g.rows[0].spots[0].lane] ? 0 : 0.11) : aim(0)(g)));
  assert.equal(miss.bag.length, 2);
  const seed = 4, at = layout(seed).findIndex((r, i) => i > 2 && r.shut.length), hit = cross(seed, (g) => { const r = g.rows[at]; return g.z > g.rows[at - 1].z && g.z < r.z && !g.slip ? to(g, LANES[r.shut[0]]) : aim(0)(g); });
  assert.ok(!hit.clean);
  assert.equal(hit.lost.slot, 0);
  assert.ok(hit.bag.length <= 2);
});
test('points doublés : tout ce que l’on marque compte deux fois', () => {
  const g = { now: 0, score: 1000, playing: [], over: false }, b = new Gifts(['double'], g);
  b.tick(0.005); g.score += 500; b.tick(0.005); b.tick(0.005);
  assert.equal(g.score, 2000);
});
/** La Foire, une bille en jeu, avec ces bonus. */
const foire = (...ids) => {
  const g = new Br.Game(new World(B.build())), w = g.world;
  Object.assign(g, { nested: true, purse: { n: 3, max: 5, won: 0 } });
  g.start(); g.queue = [];
  g.boon = new Gifts(ids, g);
  const b = w.addBall(0.3, 0.6, 0.0135);
  return { g, b, run: (s) => { for (const end = w.time + s; w.time < end - 1e-9; ) { advance(w, g, w.time + 0.005); g.boon.tick(); } } };
};
test('jumelle : une bille de plus à l’arrivée, puis à chaque bille ; jamais plus de quatre', () => {
  const { g, run } = foire('jumelle');
  g.boon.arrive({ x: 0.31, y: 0.6, z: 0.0135, vx: 0.12, vy: -0.12 });
  run(1);
  assert.equal(g.playing.length, 2);
  for (const b of g.playing) b.held = { step() {} };
  g.world.addBall(0.2, 0.7, 0.0135);
  g.boon.ball();
  assert.equal(g.queue.length, 1);
  g.boon.ball();
  assert.equal(g.playing.length + g.queue.length, 4);
});
test('foudre : huit bouées offrent un tir ; renvoi : le couloir se réarme ; ressort : une bille sauvée, une seule', () => {
  const z = foire('foudre'), s = z.g.table.bumpers[0], from = z.g.gifts;
  z.run(0.1);
  for (let i = 0; i < 8; i++) { z.g.on({ type: 'bumper', name: s.name, shape: s, x: s.ax, y: s.ay, strength: 1 }); z.g.boon.zapAt = -9; }
  assert.equal(z.g.gifts, from + 1);
  const r = foire('renvoi');
  r.b.held = { step() {} };
  r.g.kickback.g = false;
  r.run(19); assert.ok(!r.g.kickback.g);
  r.run(2); assert.ok(r.g.kickback.g);
  const { g, b, run } = foire('ressort');
  g.saveUntil = 0;
  const lose = () => { Object.assign(b, { x: 0.29, y: 0.1, z: 0.0135, vx: 0, vy: -1 }); run(0.3); return b.y; };
  assert.ok(lose() > 0.2);
  assert.ok(!g.boon.ready);
  assert.ok(lose() < 0.1);
  g.boon.ball();
  assert.ok(g.boon.ready);
});
test('dans la Descente : du Comptoir à la Foire par la machine, points gardés, bille posée, batteurs rendus', () => {
  const games = [[A, Ar], [B, Br]].map(([p, r]) => new r.Game(new World(p.build()))), d = new Descent(games, true);
  d.entries = [{ id: 'comptoir', title: 'Le Comptoir' }, { id: 'foire', title: 'Minuit à la foire' }];
  let t = 0; const go = (s) => { for (const end = t + s; t < end; t += 1 / 60) d.advance(t); };
  d.start(); go(0.5);
  d.dive(games[0].playing[0] ?? games[0].world.addBall(0.28, 0.5, 0.0135));
  assert.equal(d.steer(1, true), true);
  assert.ok(games[1].world.flippers.every((f) => !f.pressed));
  const from = games[1].score;
  for (let i = 0; i < 40 && d.run; i++) go(0.5);
  assert.ok(!d.run, 'elle est sortie du puits');
  assert.equal(d.level, 1);
  assert.equal(games[1].playing.length, 1);
  assert.ok(games[1].score >= from);
  assert.ok(games[1].saveUntil > games[1].now + 4, 'elle arrive protégée');
  assert.ok(games[1].world.flippers.some((f) => f.pressed), 'le bouton tenu lève son batteur');
  assert.equal(d.steer(1, false), false);
});
