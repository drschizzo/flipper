// Les étages profonds : Léviathan et Volcan, avec leurs bonus.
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
const open = (a, id) => { for (const n of [1, 2]) hit(a, n); a.offerAt = 0; if (id) a.offer[2] = id; hit(a, 3); };
const drop = (s, at = { x: 0.3, y: 0.6 }, id = 'masse') => { open(s.a, id); Object.assign(s.a.world.balls[0], { z: 0.0135, vx: 0, vy: 0, ...at }); };
const loose = (g) => g.world.balls.find((b) => !b.captive && !b.locked);
/** Quatre étages : on arrive au Léviathan avec trois bonus. */
const play4 = (last = 'jumelle', hz = 120, more = []) => {
  const d = new Descent([new Top(new World(top.build())), new Low(new World(low.build())), new Deep(new World(deep.build())), new Sea(new World(sea.build())), ...more]);
  d.start();
  let t = 0;
  const run = (q) => { const end = t + q; while (t < end - 1e-9) d.advance((t = Math.min(end, t + 1 / hz))); };
  const s = { d, a: d.games[0], b: d.games[1], c: d.games[2], e: d.games[3], run };
  const fall = (g) => { g.sure = true; Object.assign(loose(g), { x: 0.3, y: 0.5, z: 0.0135, vx: 0, vy: 0 }); run(5); };
  run(0.5); drop(s, undefined, 'ralenti'); run(5);
  win(s.b, 'ressort'); fall(s.b);
  win(s.c, last, 'serie');
  fall(s.c);
  return s;
};
test('mêmes appuis, même descente à quatre étages à 60 et 144 images par seconde', () => {
  const end = (hz) => { const s = play4('jumelle', hz); return JSON.stringify([s.d.level, s.e.score, s.e.world.balls.map((b) => [b.x, b.y, b.vx, b.vy])]); };
  assert.equal(end(60), end(144));
});

/** Cinq étages : le sceau du Léviathan est ouvert, la bille roule encore en haut. */
const play5 = (last = 'foudre', hz = 120) => {
  const s = play4('masse', hz, [new Fire(new World(fire.build()))]);
  s.f = s.d.games[4];
  win(s.e, last, 'elan');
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
  assert.ok(s.d.path.p[2] < 1, 'elle repart de la fenêtre, pas du plateau');
});
test('Léviathan : une bille déjà aux Abysses passe aussi par le sceau', () => {
  const s = play5(), b = loose(s.e);
  Object.assign(b, { x: 0.35, y: 0.5, z: sea.DEEP.z + 0.0135, deep: true });
  s.run(2.5);
  assert.ok(s.d.state === 'plonge' || s.d.level === 4);
});
test('mêmes appuis, même descente à cinq étages à 60 et 144 images par seconde', () => {
  const end = (hz) => { const s = play5('jumelle', hz); s.run(7); return JSON.stringify([s.d.level, s.f.score, s.f.world.balls.map((b) => [b.x, b.y, b.vx, b.vy])]); };
  assert.equal(end(60), end(144));
});

test('au Volcan, on porte les bonus des quatre actes : deux par table après le Comptoir', () => {
  const s = play5();
  s.run(7);
  assert.equal(s.d.level, 4);
  assert.deepEqual(s.f.boon.ids, ['ralenti', 'masse', 'ressort', 'serie', 'masse', 'elan', 'foudre']);
  assert.equal(s.f.boon.name, 'FOUDRE');
  assert.equal(s.f.ball, 1);
  s.f.over = true;
  s.run(0.02);
  assert.equal(s.d.state, 'monte');
  assert.ok(s.d.span <= 4);
  s.run(4.1);
  assert.equal(s.d.level, 0);
  assert.equal(s.b.panels + s.c.panels + s.e.panels, 0);
});
