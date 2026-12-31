// Les règles à pas fixe : la cadence de l'écran ne change rien à la partie.
import { existsSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { advance } from '../src/kit/clock.js';
import { World } from '../src/physics/world.js';
import { TABLES } from '../src/tables/list.js';

for (const { id } of TABLES.filter((t) => existsSync(new URL(`../src/tables/${t.id}/rules.js`, import.meta.url)))) test(`${id} : mêmes appuis, même partie à 60, 120 et 144 images par seconde`, async () => {
  const plan = await import(`../src/tables/${id}/plan.js`), rules = await import(`../src/tables/${id}/rules.js`);
  const play = (hz) => {
    const world = new World(plan.build()), game = new rules.Game(world), acts = [];
    game.start();
    for (let k = 0; k < 5; k++) acts.push([1 + k * 4, () => (world.plunger.holding = true)], [1.9 + k * 4, () => world.plunger.release()]);
    for (let k = 0; k < 40; k++) for (const side of [1, -1]) for (const on of [true, false]) acts.push([2.5 + k * 0.45 + (side > 0 ? 0 : 0.17) + (on ? 0 : 0.12), () => world.flippers.forEach((f) => f.side === side && (f.pressed = on))]);
    acts.sort((a, b) => a[0] - b[0]);
    for (let i = 1; i <= 20 * hz; i++) {
      while (acts.length && acts[0][0] <= i / hz) { const [t, act] = acts.shift(); advance(world, game, t); act(); }
      advance(world, game, i / hz);
    }
    advance(world, game, 20.0001);
    return JSON.stringify([game.score, world.balls.map((b) => [b.x, b.y, b.z, b.vx, b.vy])]);
  };
  const first = play(60);
  assert.equal(play(120), first);
  assert.equal(play(144), first);
});
