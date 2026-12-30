// Les étages profonds : Léviathan et Volcan, avec leurs bonus.
import test from 'node:test';
import assert from 'node:assert/strict';
import { AGAIN, DIVE, Descent, RISE } from '../src/kit/descent.js';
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
import { BONUS, draw } from '../src/kit/bonus.js';

const hit = (a, n) => a.event({ type: 'target', name: `cible-${n}` });
const open = (a, id) => { for (const n of [1, 2]) hit(a, n); a.offerAt = 0; if (id) a.offer[2] = id; hit(a, 3); };
const drop = (s, at = { x: 0.3, y: 0.6 }, id = 'double') => { open(s.a, id); Object.assign(s.a.world.balls[0], { z: 0.0135, vx: 0, vy: 0, ...at }); };
const part = (s, id = 'ressort') => { for (const k of ['orbite-g', 'orbite-d', 'russes']) s.b.orange(k); s.b.offerAt = 0; s.b.offer[2] = id; s.b.orange('tour'); };
const loose = (g) => g.world.balls.find((b) => !b.captive && !b.locked);
const setup3 = (id = 'double') => {
  const d = new Descent([new Top(new World(top.build())), new Low(new World(low.build())), new Deep(new World(deep.build()))]);
  d.start();
  let t = 0;
  const s = { d, a: d.games[0], b: d.games[1], c: d.games[2], run: (q, hz = 120) => { const end = t + q; while (t < end - 1e-9) d.advance((t = Math.min(end, t + 1 / hz))); } };
  s.run(0.1);
  drop(s, undefined, id);
  while (d.level === 0) s.run(0.02);
  return s;
};

/** Quatre étages : on arrive au Léviathan avec trois bonus. */
const play4 = (last = 'quai', hz = 120, more = []) => {
  const d = new Descent([new Top(new World(top.build())), new Low(new World(low.build())), new Deep(new World(deep.build())), new Sea(new World(sea.build())), ...more]);
  d.start();
  let t = 0;
  const run = (q) => { const end = t + q; while (t < end - 1e-9) d.advance((t = Math.min(end, t + 1 / hz))); };
  const s = { d, a: d.games[0], b: d.games[1], c: d.games[2], e: d.games[3], run };
  const fall = (g) => { Object.assign(loose(g), { x: 0.3, y: 0.5, z: 0.0135, vx: 0, vy: 0 }); run(5); };
  run(0.5); drop(s, undefined, 'docile'); run(5);
  part(s, 'ressort'); fall(s.b);
  for (const k of ['orbite-g', 'orbite-d', 'escalier']) s.c.orange(k);
  s.c.offerAt = 0; s.c.offer[1] = last; s.c.orange('coeur');
  fall(s.c);
  return s;
};
test('Automate : son cadran ne s’ouvre que dans la descente, un quart d’heure par globe', () => {
  const alone = new Deep(new World(deep.build()));
  alone.start();
  for (const k of ['orbite-g', 'orbite-d']) alone.on({ type: 'sensor', name: k, ball: { vy: 1 } });
  assert.equal(alone.panels, 0);
  assert.ok(alone.hour > 0, 'l’heure avance toujours');
  alone.nested = true;
  alone.on({ type: 'sensor', name: 'chaine', ball: { vy: 1 } });
  assert.equal(alone.panels, 1);
  alone.next();
  assert.equal(alone.panels, 1);
});
test('quatrième étage : trois bonus, deux billes à quai qui y restent, et la troisième fait plonger', () => {
  const s = play4();
  assert.equal(s.d.level, 3);
  assert.deepEqual(s.e.boon.ids, ['docile', 'ressort', 'quai']);
  const docked = s.e.world.balls.filter((b) => b.locked);
  assert.equal(docked.length, 2);
  assert.ok(docked.every((b) => b.speed < 0.02 && b.z > 0.12), 'garées sur le rail');
  const [x, y, z] = s.e.table.ramps.quai.point(20), b = s.e.world.addBall(x, y, z + 0.0137);
  Object.assign(b, { branch: s.e.table.ramps.quai, vx: -0.6, vy: 0.25 });
  s.run(2);
  assert.equal(s.e.multi?.kind, 'plongee');
  s.e.over = true;
  s.run(0.02);
  assert.equal(s.d.state, 'monte');
  assert.ok(s.d.span <= 4);
  s.run(4);
  assert.equal(s.d.level, 0);
  assert.equal(s.b.panels + s.c.panels, 0, 'tout est refermé');
});
test('double au Léviathan ; tirage du troisième bonus', () => {
  const s = play4('double');
  s.e.lives = [2, 2, 2];
  s.e.tentacle({ index: 0 });
  assert.equal(s.e.lives[0], 0);
  for (let i = 0; i < 300; i++) for (const held of [['bord', 'jumelle'], ['jumelle', 'midi'], ['docile', 'ralenti'], ['double', 'ressort'], ['ralenti', 'double']]) {
    const three = draw(i * 31, 'leviathan', held);
    assert.equal(new Set(three).size, 3);
    assert.ok(three.every((k) => BONUS[k] && !held.includes(k) && (!BONUS[k].at || BONUS[k].at === 'leviathan')), three.join());
  }
});
test('mêmes appuis, même descente à quatre étages à 60 et 144 images par seconde', () => {
  const end = (hz) => { const s = play4('jumelle', hz); return JSON.stringify([s.d.level, s.e.score, s.e.world.balls.map((b) => [b.x, b.y, b.vx, b.vy])]); };
  assert.equal(end(60), end(144));
});

/** Cinq étages : le sceau du Léviathan est ouvert, la bille roule encore en haut. */
const play5 = (last = 'lave', hz = 120) => {
  const s = play4('double', hz, [new Fire(new World(fire.build()))]);
  s.f = s.d.games[4];
  for (const k of ['orbite-g', 'orbite-d', 'machoire']) s.e.orange(k);
  assert.ok(!s.e.offer, 'il faut les cinq fanaux');
  s.e.orange('abime');
  assert.ok(s.e.offer);
  s.e.offerAt = 0; s.e.offer[1] = last; s.e.orange('cabine');
  Object.assign(loose(s.e), { x: 0.3, y: 0.55, z: 0.0135, vx: 0, vy: 0 });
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
test('cinquième étage : quatre bonus, deux billes dans la spirale, l’éruption à la troisième, remontée en 4 s', () => {
  const s = play5();
  s.run(7);
  assert.equal(s.d.level, 4);
  assert.deepEqual(s.f.boon.ids, ['docile', 'ressort', 'double', 'lave']);
  const kept = s.f.world.balls.filter((b) => b.locked);
  assert.equal(kept.length, 2);
  assert.ok(kept.every((b) => b.speed < 0.02 && b.z > 0.08));
  assert.equal(s.f.table.ramps.volcan.gate.closed, true);
  s.f.latch({ locked: false });
  assert.equal(s.f.multi?.kind, 'eruption');
  s.f.over = true;
  s.run(0.02);
  assert.equal(s.d.state, 'monte');
  assert.ok(s.d.span <= 4);
  s.run(4.1);
  assert.equal(s.d.level, 0);
  assert.equal(s.b.panels + s.c.panels + s.e.panels, 0);
});
test('quatrième bonus : toujours trois choix différents, quels que soient les trois portés', () => {
  const ids = Object.keys(BONUS).filter((k) => !['lave'].includes(k));
  for (const a of ids) for (const b of ids) for (const c of ids) {
    if (new Set([a, b, c]).size < 3 || [a, b, c].filter((k) => BONUS[k].at).length > 1) continue;
    for (let i = 0; i < 6; i++) {
      const three = draw(i * 131, 'volcan', [a, b, c]);
      assert.equal(new Set(three).size, 3, [a, b, c, '→', ...three].join());
      assert.ok(three.every((k) => BONUS[k] && ![a, b, c].includes(k)));
    }
  }
});
test('une bille n’est rendue qu’aux deux premières plongées', () => {
  const s = setup3();
  s.b.ball = 2; part(s);
  Object.assign(loose(s.b), { x: 0.3, y: 0.5, z: 0.0135, vx: 0, vy: 0 });
  s.run(5);
  assert.equal(s.c.ball, 1);
  const q = play5();
  q.e.ball = 2;
  q.run(7);
  assert.equal(q.f.ball, 2);
});
test('mêmes appuis, même descente à cinq étages à 60 et 144 images par seconde', () => {
  const end = (hz) => { const s = play5('jumelle', hz); s.run(7); return JSON.stringify([s.d.level, s.f.score, s.f.world.balls.map((b) => [b.x, b.y, b.vx, b.vy])]); };
  assert.equal(end(60), end(144));
});
