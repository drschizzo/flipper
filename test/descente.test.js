// La descente : ouvrir, tomber, jouer en bas, remonter. Même partie à toutes les cadences.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Descent, RISE } from '../src/kit/descent.js';
import { World } from '../src/physics/world.js';
import { openings, staticParts } from '../src/view/parts.js';
import * as top from '../src/tables/comptoir/plan.js';
import * as low from '../src/tables/foire/plan.js';
import { Game as Top } from '../src/tables/comptoir/rules.js';
import { Game as Low } from '../src/tables/foire/rules.js';
import * as deep from '../src/tables/automate/plan.js';
import { Game as Deep } from '../src/tables/automate/rules.js';
import { bare, cross, finish, win } from './aide.js';
import * as look from '../src/tables/comptoir/look.js';

const setup = () => {
  const d = new Descent([new Top(new World(top.build())), new Low(new World(low.build()))]);
  d.start();
  let t = 0;
  return { d, a: d.games[0], b: d.games[1], run: (s, hz = 120) => { const end = t + s; while (t < end - 1e-9) d.advance((t = Math.min(end, t + 1 / hz))); } };
};
const hit = (a, n) => a.event({ type: 'target', name: `cible-${n}` });
const open = (a) => { for (const n of [1, 2, 3]) hit(a, n); };
const drop = (s, at = { x: 0.3, y: 0.6 }) => { open(s.a); Object.assign(s.a.world.balls[0], { z: 0.0135, vx: 0, vy: 0, ...at }); };

test('trois cibles ouvrent la fenêtre ; une lame rentrée ne ressort pas quand la bille est perdue', () => {
  const s = setup();
  s.run(0.1);
  s.a.event({ type: 'target', name: 'cible-2' });
  s.a.event({ type: 'target', name: 'cible-2' });
  assert.equal(s.a.blades.size, 1);
  assert.ok(!s.a.open);
  s.a.next();
  assert.equal(s.a.blades.size, 1);
  hit(s.a, 1);
  hit(s.a, 3);
  assert.ok(s.a.open);
});

test('fenêtre ouverte, la bille est aspirée d’où qu’elle soit ; bille posée sur un batteur comprise', () => {
  for (const at of [{ x: 0.06, y: 0.8 }, { x: 0.5, y: 0.9 }, { x: 0.28, y: 0.2 }, { x: 0.1, y: 0.45 }]) {
    const s = setup();
    s.run(0.1);
    drop(s, at);
    for (const f of s.a.world.flippers) f.pressed = true;
    s.run(9);
    assert.ok(s.d.level === 1 || s.d.state === 'plonge', JSON.stringify(at));
  }
});

test('la chute emporte score et billes, reste au-dessus de la table, et finit sur un batteur', () => {
  const s = setup();
  s.run(0.1);
  s.a.ball = 3;
  drop(s);
  const at0 = s.a.score;
  while (s.d.state === 'jeu') s.run(0.01);
  cross(s.d, s.run);
  assert.equal(s.d.level, 1);
  assert.ok(s.b.score >= at0);
  assert.equal(s.b.ball, 1, 'trois billes par acte');
  assert.equal(s.b.playing.length, 1);
  let hit = 0;
  const from = s.b.world.time;
  while (!hit && s.b.world.time < from + 4) { s.b.world.step(); for (const e of s.b.world.events.splice(0)) if (e.type === 'hit' && e.material === 'flipper') hit ||= s.b.world.time - from; }
  assert.ok(hit, 'un batteur en moins de 4 s');
});

test('dernière bille perdue en bas : on remonte, une bille attend au lanceur ; un appui abrège', () => {
  for (const hurry of [false, true]) {
    const s = setup();
    s.run(0.1);
    drop(s);
    while (s.d.level === 0) s.run(0.05);
    s.d.purse.n = 1;
    s.b.saveUntil = 0;
    s.b.kickback = { g: false, d: false };
    Object.assign(s.b.playing[0], { x: 0.28, y: 0.02, vx: 0, vy: -1 });
    let k = 0;
    while (s.d.state !== 'monte' && k++ < 200) s.run(0.05);
    assert.equal(s.d.state, 'monte');
    if (hurry) s.d.press();
    s.run(hurry ? RISE / 4 + 0.1 : RISE + 0.1);
    assert.equal(s.d.level, 0);
    assert.equal(s.d.state, 'jeu');
    assert.equal(s.a.over, false);
    assert.equal(s.a.blades.size, 0);
    assert.equal(s.a.score, 0);
    s.run(0.3);
    assert.ok(s.a.playing[0].x > 0.553);
    drop(s);
    while (s.d.state === 'jeu') s.run(0.01);
    assert.equal(s.d.state, 'plonge', 'on peut retomber');
  }
});

test('mêmes appuis, même descente à 60 et 144 images par seconde', () => {
  const play = (hz) => {
    const s = setup();
    s.run(0.5, hz);
    drop(s);
    s.run(1, hz);
    while (!s.d.level) s.run(0.5, hz);
    s.run(1, hz);
    return JSON.stringify([s.d.level, s.b.score, s.b.world.balls.map((b) => [b.x, b.y, b.vx, b.vy])]);
  };
  assert.equal(play(60), play(144));
});

test('Comptoir : lance-bille, pièces et voyants valides', () => {
  for (const hold of [0.6, 0.75, 0.9]) {
    const s = setup();
    s.run(0.05);
    s.a.world.plunger.holding = true;
    s.run(hold);
    s.a.world.plunger.release();
    s.run(1.6);
    assert.ok(s.a.playing[0].x < 0.553, `tenu ${hold} s`);
  }
  const { parts, table } = staticParts(look);
  for (const [kind, g] of parts) for (const v of g.attributes.position.array) if (!Number.isFinite(v)) assert.fail(kind);
  assert.ok(look.INSERTS.length <= 64);
  assert.equal(new Set(look.INSERTS.map((i) => i.name)).size, look.INSERTS.length);
  for (const i of look.INSERTS) for (const o of openings(table)) assert.ok(Math.hypot(o.x - i.x, o.y - i.y) > o.r + i.r, `${i.name} dans la fenêtre`);
});


/** Trois étages : on arrive à la Foire. */
const setup3 = () => {
  const d = new Descent([new Top(new World(top.build())), new Low(new World(low.build())), new Deep(new World(deep.build()))]);
  d.start();
  let t = 0;
  const s = { d, a: d.games[0], b: d.games[1], c: d.games[2], run: (q, hz = 120) => { const end = t + q; while (t < end - 1e-9) d.advance((t = Math.min(end, t + 1 / hz))); } };
  s.run(0.1);
  drop(s);
  while (d.level === 0) s.run(0.02), bare(d);
  return s;
};
const loose = (g) => g.world.balls.find((b) => !b.captive && !b.locked);

test('mêmes appuis, même descente à trois étages à 60 et 144 images par seconde', () => {
  const play = (hz) => {
    const d = new Descent([new Top(new World(top.build())), new Low(new World(low.build())), new Deep(new World(deep.build()))]);
    d.start();
    let t = 0;
    const run = (q) => { const end = t + q; while (t < end - 1e-9) d.advance((t = Math.min(end, t + 1 / hz))); };
    const s = { d, a: d.games[0], b: d.games[1], run };
    run(0.5); drop(s); while (!d.level) run(0.5);
    win(s.b); Object.assign(loose(s.b), { x: 0.3, y: 0.5, z: 0.0135, vx: 0, vy: 0 });
    while (d.level < 2) run(0.5);
    run(1);
    return JSON.stringify([d.level, d.games[2].score, d.games[2].world.balls.map((b) => [b.x, b.y, b.vx, b.vy])]);
  };
  assert.equal(play(60), play(144));
});

test('Foire : une bille endormie derrière le stand est rendue au lanceur en deux secondes', () => {
  const s = setup3(), b = loose(s.b);
  Object.assign(b, { x: 0.431, y: 0.742, z: 0.0135, vx: 0, vy: 0, vz: 0 });
  s.run(2);
  assert.ok(!s.b.world.balls.includes(b));
  assert.equal(s.b.playing.length + s.b.queue.length, 1);
  assert.equal(s.b.ball, 1);
});

test('Foire : des missions, seulement dans la descente ; elles restent où elles en sont quand la bille est perdue', () => {
  const alone = new Low(new World(low.build()));
  alone.start();
  for (const k of ['passe', 'orbite-g']) alone.on({ type: 'sensor', name: k, ball: { vy: 1 } });
  assert.equal(alone.panels, 0);
  assert.equal(alone.quest, null);
  assert.ok(alone.modeLit, 'seule, elle garde ses missions');
  const g = setup3().b;
  assert.ok(!g.modeLit);
  Object.assign(g, { script: [g.hatch.missions[0], g.hatch.missions[1], g.hatch.boss], step: 0 });
  g.begins();
  assert.deepEqual(g.aims(), ['passe']);
  g.on({ type: 'sensor', name: 'russes', ball: { vy: 1, x: 0.2, y: 0.7 } });
  assert.equal(g.step, 0, 'ce n’est pas le tir attendu');
  g.on({ type: 'sensor', name: 'passe', ball: { vy: 1, x: 0.2, y: 0.7 } });
  assert.equal(g.step, 1);
  assert.equal(g.table.toys.prey.filter((s) => s.out).length, 5, 'les chevaux s’échappent');
  g.next();
  assert.equal(g.step, 1);
  assert.equal(g.quest.steps.filter((s) => s.past).length, 1);
  finish(g);
  assert.equal(g.phase, 1);
  finish(g);
  assert.deepEqual(g.aims(), ['russes', 'tour'], 'la roue veut un ticket');
  for (const k of ['russes', 'tour']) g.hit(k, null, true);
  assert.equal(g.locks, 2, 'deux nacelles se remplissent');
  assert.ok(g.lockLit);
});
test('deuxième chute : les billes en jeu suivent, puis on remonte tout en haut en moins de 4 s', () => {
  const s = setup3();
  for (const x of [0.2, 0.36]) s.b.world.addBall(x, 0.3, 0.0135);
  win(s.b);
  for (const b of [...s.b.world.balls]) if (b.locked) s.b.world.removeBall(b);
  Object.assign(loose(s.b), { x: 0.3, y: 0.5, z: 0.0135, vx: 0, vy: 0 });
  const { score } = s.b;
  while (s.d.level === 1) s.run(0.02), bare(s.d);
  assert.ok(s.c.score >= score);
  assert.equal(s.c.ball, 1);
  s.run(2.6);
  assert.equal(s.c.playing.length + s.c.queue.length, 3);
  s.c.over = true;
  s.run(0.02);
  assert.equal(s.d.state, 'monte');
  assert.ok(s.d.span <= 4);
  let last = 2;
  while (s.d.state === 'monte') { s.run(0.02); assert.ok(s.d.eased() <= last + 1e-9); last = s.d.eased(); }
  assert.equal(s.d.level, 0);
  assert.equal(s.b.panels, 0, 'manège refermé');
  assert.equal(s.a.over, false);
});
