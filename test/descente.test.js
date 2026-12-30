// La descente : ouvrir, tomber, jouer en bas, remonter. Même partie à toutes les cadences.
import test from 'node:test';
import assert from 'node:assert/strict';
import { AGAIN, DIVE, Descent, RISE } from '../src/kit/descent.js';
import { World } from '../src/physics/world.js';
import { openings, staticParts } from '../src/view/parts.js';
import * as top from '../src/tables/comptoir/plan.js';
import * as low from '../src/tables/foire/plan.js';
import { Game as Top } from '../src/tables/comptoir/rules.js';
import { Game as Low } from '../src/tables/foire/rules.js';
import * as deep from '../src/tables/automate/plan.js';
import { Game as Deep } from '../src/tables/automate/rules.js';
import { BONUS, FAMILIES, draw } from '../src/kit/bonus.js';
import { finish, win } from './aide.js';
import * as look from '../src/tables/comptoir/look.js';

const setup = () => {
  const d = new Descent([new Top(new World(top.build())), new Low(new World(low.build()))]);
  d.start();
  let t = 0;
  return { d, a: d.games[0], b: d.games[1], run: (s, hz = 120) => { const end = t + s; while (t < end - 1e-9) d.advance((t = Math.min(end, t + 1 / hz))); } };
};
const hit = (a, n) => a.event({ type: 'target', name: `cible-${n}` });
const open = (a, id) => { for (const n of [1, 2]) hit(a, n); a.offerAt = 0; if (id) a.offer[2] = id; hit(a, 3); };
const drop = (s, at = { x: 0.3, y: 0.6 }, id = 'masse') => { open(s.a, id); Object.assign(s.a.world.balls[0], { z: 0.0135, vx: 0, vy: 0, ...at }); };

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
  s.a.offerAt = 0;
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
  let last = 1 / s.d.well.scale;
  for (let i = 0; s.d.state === 'plonge'; i++) {
    const { ball: b, t, span } = s.d;
    assert.ok(b.size <= last + 1e-9, 'elle ne fait que rapetisser');
    last = b.size;
    if (t > span / 2) assert.ok(b.x > 0.05 && b.x < 0.5 && b.y > 0.3 && b.y < 1, `${b.x}, ${b.y}`);
    s.run(0.01);
  }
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
    s.b.ball = 3;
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
    assert.equal(s.d.span, AGAIN);
    assert.ok(AGAIN < DIVE);
  }
});

test('mêmes appuis, même descente à 60 et 144 images par seconde', () => {
  const play = (hz) => {
    const s = setup();
    s.run(0.5, hz);
    drop(s);
    s.run(6, hz);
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

/** Tombe à la Foire avec le bonus voulu. */
const fall = (id) => { const s = setup(); s.run(0.1); drop(s, undefined, id); while (s.d.level === 0) s.run(0.02); return s; };

test('jumelle : deux billes à l’arrivée, puis à chaque bille', () => {
  const s = fall('jumelle');
  s.run(1.1);
  assert.equal(s.b.playing.length, 2);
  s.b.next();
  assert.equal(s.b.queue.length, 2);
});
test('ressort : sauve une bille au milieu, une seule fois par bille', () => {
  const s = fall('ressort'), b = s.b.playing[0];
  s.b.saveUntil = 0;
  const lose = () => { Object.assign(b, { x: 0.29, y: 0.1, z: 0.0135, vx: 0, vy: -1 }); s.run(0.3); return b.y; };
  assert.ok(lose() > 0.2);
  assert.ok(!s.b.boon.ready);
  assert.ok(lose() < 0.1);
  s.b.boon.ball();
  assert.ok(s.b.boon.ready);
});

/** Trois étages : on arrive à la Foire avec `id`. */
const setup3 = (id = 'masse') => {
  const d = new Descent([new Top(new World(top.build())), new Low(new World(low.build())), new Deep(new World(deep.build()))]);
  d.start();
  let t = 0;
  const s = { d, a: d.games[0], b: d.games[1], c: d.games[2], run: (q, hz = 120) => { const end = t + q; while (t < end - 1e-9) d.advance((t = Math.min(end, t + 1 / hz))); } };
  s.run(0.1);
  drop(s, undefined, id);
  while (d.level === 0) s.run(0.02);
  return s;
};
const part = (s, id = 'ressort') => win(s.b, id);
const loose = (g) => g.world.balls.find((b) => !b.captive && !b.locked);

test('mêmes appuis, même descente à trois étages à 60 et 144 images par seconde', () => {
  const play = (hz) => {
    const d = new Descent([new Top(new World(top.build())), new Low(new World(low.build())), new Deep(new World(deep.build()))]);
    d.start();
    let t = 0;
    const run = (q) => { const end = t + q; while (t < end - 1e-9) d.advance((t = Math.min(end, t + 1 / hz))); };
    const s = { d, a: d.games[0], b: d.games[1], run };
    run(0.5); drop(s, undefined, 'jumelle'); run(6);
    part(s); Object.assign(loose(s.b), { x: 0.3, y: 0.5, z: 0.0135, vx: 0, vy: 0 });
    run(6);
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

test('tirage : trois bonus différents ; le premier montre trois familles, un rare attend sa famille', () => {
  const seen = new Set();
  for (let i = 0; i < 300; i++) {
    const three = draw(i * 37);
    three.forEach((k) => seen.add(k));
    assert.equal(new Set(three).size, 3);
    assert.equal(new Set(three.map((k) => BONUS[k].family)).size, 3);
    assert.ok(three.every((k) => !BONUS[k].rare));
    for (const id of Object.keys(BONUS)) assert.ok(draw(i * 31, [id]).some((k) => BONUS[k].family === BONUS[id].family), `${id} se prolonge`);
  }
  assert.equal(seen.size, 12);
  assert.equal(Object.keys(FAMILIES).length, 4);
});
test('le coup d’avant ne choisit pas ; ralenti : le temps ralentit puis repart', () => {
  const s = setup();
  s.run(0.1);
  hit(s.a, 1); hit(s.a, 3); hit(s.a, 3);
  assert.ok(s.a.offer && !s.a.open);
  s.run(1);
  const want = s.a.offer[0];
  hit(s.a, 1);
  assert.ok(s.a.open);
  assert.equal(s.a.chosen, want);
  const r = fall('ralenti');
  Object.assign(r.b.playing[0], { x: 0.28, y: 0.32, vx: 0, vy: -0.4 });
  r.run(0.15);
  assert.ok(r.d.rate < 0.65);
  Object.assign(r.b.playing[0], { x: 0.28, y: 0.6, vx: 0, vy: 0.4 });
  r.run(0.3);
  assert.ok(r.d.rate > 0.97);
});
test('Foire : des missions, seulement dans la descente ; elles restent où elles en sont quand la bille est perdue', () => {
  const alone = new Low(new World(low.build()));
  alone.start();
  for (const k of ['passe', 'orbite-g']) alone.on({ type: 'sensor', name: k, ball: { vy: 1 } });
  assert.equal(alone.panels, 0);
  assert.equal(alone.quest, null);
  assert.ok(alone.modeLit, 'seule, elle garde ses missions');
  const g = setup3('ressort').b;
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
  g.offerAt = 0; g.ball = 3; g.offer[1] = 'foudre';
  g.on({ type: 'hole', name: 'roue', hole: g.table.hole.roue, ball: g.playing[0] ?? g.world.addBall(0.3, 0.6, 0.0135) });
  assert.equal(g.chosen, 'foudre');
  assert.ok(g.boon.has('foudre'), 'il agit tout de suite');
  assert.ok(!g.open);
  g.chosenAt = -9; g.present(g.now);
  assert.equal(g.phase, 1);
  assert.equal(g.ball, 2, 'une bille rendue');
  finish(g);
  assert.deepEqual(g.aims(), ['russes', 'tour'], 'la roue veut un ticket');
  for (const k of ['russes', 'tour']) g.hit(k, null, true);
  assert.equal(g.locks, 2, 'deux nacelles se remplissent');
  assert.ok(g.lockLit);
});
test('deuxième chute : les bonus s’ajoutent, les billes en jeu suivent, puis on remonte tout en haut en moins de 4 s', () => {
  const s = setup3('ralenti');
  for (const x of [0.2, 0.36]) s.b.world.addBall(x, 0.3, 0.0135);
  win(s.b, 'renvoi', 'masse');
  for (const b of [...s.b.world.balls]) if (b.locked) s.b.world.removeBall(b);
  Object.assign(loose(s.b), { x: 0.3, y: 0.5, z: 0.0135, vx: 0, vy: 0 });
  const { score } = s.b;
  while (s.d.level === 1) s.run(0.02);
  assert.deepEqual(s.c.boon.ids, ['ralenti', 'masse', 'renvoi']);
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
