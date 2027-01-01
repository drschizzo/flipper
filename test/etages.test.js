// Les étages profonds : Léviathan et Volcan.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Descent } from '../src/kit/descent.js';
import { World } from '../src/physics/world.js';
import * as top from '../src/tables/comptoir/plan.js';
import * as low from '../src/tables/foire/plan.js';
import { Game as Top } from '../src/tables/comptoir/rules.js';
import { Game as Low } from '../src/tables/foire/rules.js';
import * as deep from '../src/tables/automate/plan.js';
import { Game as Deep } from '../src/tables/automate/rules.js';
import * as sea from '../src/tables/leviathan/plan.js';
import { Game as Sea } from '../src/tables/leviathan/rules.js';
import * as fire from '../src/tables/volcan/plan.js';
import { Game as Fire } from '../src/tables/volcan/rules.js';
import { win } from './aide.js';

const hit = (a, n) => a.event({ type: 'target', name: `cible-${n}` });
const open = (a) => { for (const n of [1, 2, 3]) hit(a, n); };
const drop = (s, at = { x: 0.3, y: 0.6 }) => { open(s.a); Object.assign(s.a.world.balls[0], { z: 0.0135, vx: 0, vy: 0, ...at }); };
const loose = (g) => g.world.balls.find((b) => !b.captive && !b.locked);
/** Quatre étages : on arrive au Léviathan. */
const play4 = (hz = 120, more = []) => {
  const d = new Descent([new Top(new World(top.build())), new Low(new World(low.build())), new Deep(new World(deep.build())), new Sea(new World(sea.build())), ...more]);
  d.start();
  let t = 0;
  const run = (q) => { const end = t + q; while (t < end - 1e-9) d.advance((t = Math.min(end, t + 1 / hz))); };
  const s = { d, a: d.games[0], b: d.games[1], c: d.games[2], e: d.games[3], run };
  const fall = (g) => { g.sure = true; Object.assign(loose(g), { x: 0.3, y: 0.5, z: 0.0135, vx: 0, vy: 0 }); while (d.game === g) run(0.02); run(0.5); };
  run(0.5); drop(s); while (!d.level) run(0.02);
  win(s.b); fall(s.b);
  win(s.c);
  fall(s.c);
  return s;
};
test('mêmes appuis, même descente à quatre étages à 60 et 144 images par seconde', () => {
  const end = (hz) => { const s = play4(hz); return JSON.stringify([s.d.level, s.e.score, s.e.world.balls.map((b) => [b.x, b.y, b.vx, b.vy])]); };
  assert.equal(end(60), end(144));
});

/** Cinq étages : le sceau du Léviathan est ouvert, la bille roule encore en haut. */
const play5 = (hz = 120) => {
  const s = play4(hz, [new Fire(new World(fire.build()))]);
  s.f = s.d.games[4];
  win(s.e);
  Object.assign(loose(s.e), { x: 0.3, y: 0.55, z: 0.0135, vx: 0, vy: 0 });
  s.e.sure = true;
  return s;
};
test('Léviathan : la bille tombe par le hublot, traverse les Abysses et passe le sceau', () => {
  const s = play5(), b = loose(s.e);
  let lowest = 1, last = b.z;
  while (s.d.state === 'jeu') {
    s.run(0.01);
    if (s.d.state !== 'jeu' || !b.drop) continue;
    assert.ok(b.z <= last + 1e-9);
    lowest = Math.min(lowest, last = b.z);
    assert.ok(Math.hypot(b.x - sea.PORT.x, b.y - sea.PORT.y) < sea.PORT.r);
  }
  assert.ok(lowest < sea.DEEP.z + 0.03, `${lowest}`);
  assert.equal(s.d.state, 'plonge');
});
test('Léviathan : une bille déjà aux Abysses passe aussi par le sceau', () => {
  const s = play5(), b = loose(s.e);
  Object.assign(b, { x: 0.35, y: 0.5, z: sea.DEEP.z + 0.0135, deep: true });
  s.run(2.5);
  assert.ok(s.d.state === 'plonge' || s.d.level === 4);
});
test('mêmes appuis, même descente à cinq étages à 60 et 144 images par seconde', () => {
  const end = (hz) => { const s = play5(hz); while (s.d.level < 4) s.run(0.02); s.run(1); return JSON.stringify([s.d.level, s.f.score, s.f.world.balls.map((b) => [b.x, b.y, b.vx, b.vy])]); };
  assert.equal(end(60), end(144));
});

test('au Volcan, trois billes neuves ; perdu, on remonte d’un trait, toutes fenêtres closes', () => {
  const s = play5();
  while (s.d.level < 4) s.run(0.02);
  assert.equal(s.f.ball, 1);
  s.f.over = true;
  s.run(0.02);
  assert.equal(s.d.state, 'monte');
  assert.ok(s.d.span <= 4);
  s.run(4.1);
  assert.equal(s.d.level, 0);
  assert.equal(s.b.panels + s.c.panels + s.e.panels, 0);
});
