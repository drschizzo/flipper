import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/physics/world.js';
import { CAPTIVE, build as buildTable } from '../src/tables/leviathan/plan.js';
import { Game, RULES } from '../src/tables/leviathan/rules.js';

const EXPEDITIONS = RULES.modes;

const setup = () => {
  const world = new World(buildTable());
  const game = new Game(world);
  game.start();
  const run = (s) => {
    for (let t = 0; t < s; t += 0.01) {
      world.advance(world.time + 0.01);
      for (const e of world.events.splice(0)) game.on(e);
      game.update();
    }
  };
  run(0.05);
  const mine = () => game.playing[0];
  const place = (x, y) => Object.assign(mine(), { x, y, vx: 0, vy: 0 });
  const shoot = (name) => { run(0.8); game.on({ type: 'sensor', name, ball: { vy: 1 } }); };
  const lose = () => game.playing.forEach((b) => Object.assign(b, { x: 0.28, y: -0.1, deep: false }));
  return { world, game, run, mine, place, shoot, lose, table: world.table };
};
/** Envoie la bille dans un trou et attend qu'il l'ait prise. */
const into = (t, name) => { const h = t.table.hole[name]; t.place(h.x, h.y); t.run(0.3); assert.equal(t.mine().held, h, name); };

test('le lance-bille met la bille en jeu, plein tir comme tir moyen', () => {
  for (const hold of [0.6, 0.9]) {
    const { world, run, mine } = setup();
    world.plunger.holding = true;
    run(hold);
    world.plunger.release();
    run(1.2);
    assert.ok(mine().x < 0.5, `tenu ${hold} s : ${mine().x}`);
  }
});

test('trois billes, prime de fin de bille, puis fin de partie', () => {
  const { game, run, lose, shoot } = setup();
  shoot('machoire');
  for (let i = 1; i <= 3; i++) {
    assert.equal(game.ball, i);
    game.saveUntil = 0;
    const before = game.score;
    lose();
    run(3);
    if (i === 1) assert.equal(game.score, before + 25000);
  }
  assert.ok(game.over);
});

test('la relance rend la bille perdue trop tôt', () => {
  const { world, game, run, lose, mine } = setup();
  game.saveUntil = world.time + 5;
  lose();
  run(2.6);
  assert.equal(game.ball, 1);
  assert.ok(mine().y > 0.2, 'lancée toute seule');
});

test('la cabine lance une expédition, les bons tirs la réussissent', () => {
  const t = setup();
  into(t, 'cabine');
  assert.equal(t.game.mode.name, EXPEDITIONS[0].name);
  for (const s of ['machoire', 'abime', 'machoire', 'abime']) t.shoot(s);
  assert.ok(t.game.done.has(0) && !t.game.mode && t.game.modeLit);
});

test('chaque expédition peut être réussie, et les six éveillent le Léviathan', () => {
  const t = setup(), { game } = t;
  EXPEDITIONS.forEach((e, i) => {
    game.choice = i;
    game.startMode();
    for (let k = 0; k < 200 && game.mode; k++) {
      if (e.by) game.progress(e.by);
      else { t.run(0.8); const s = game.modeShots()[0]; game.shot(s); }
    }
    assert.ok(game.done.has(i), e.name);
  });
  t.place(0.28, 0.5);
  into(t, 'cabine');
  assert.ok(game.mode.final && game.multi.kind === 'final');
  for (const s of ['orbite-g', 'machoire', 'abime', 'orbite-d', 'cabine']) { t.run(0.8); game.shot(s); }
  game.final('kraken');
  assert.equal(game.finals, 1);
  assert.equal(game.done.size, 0);
});

test('expédition ratée : le temps passe, on peut recommencer', () => {
  const t = setup();
  t.game.startMode();
  t.place(0.2, 0.5);
  t.game.mode.until = t.world.time + 0.2;
  t.run(0.4);
  assert.ok(!t.game.mode && t.game.modeLit && t.game.done.size === 0);
});

test('trois billes amarrées pour de vrai, puis la plongée', () => {
  const t = setup(), { game, table } = t;
  game.roused = -99; // sans attraction : la griffe pourrait saisir la bille en route
  for (let n = 1; n <= 3; n++) {
    for (let k = 0; k < 12 && !game.lockLit; k++) t.shoot(k % 2 ? 'machoire' : 'abime');
    assert.equal(table.ramps.abime.route, 1);
    const b = t.mine();
    Object.assign(b, { x: table.ramps.abime.p[0], y: 0.6, z: 0.0135, vx: 0, vy: 2.8, vz: 0, wx: 0, wy: 0, wz: 0 });
    t.run(2.5);
    if (n < 3) { assert.equal(game.locks, n); assert.ok(b.locked); assert.ok(game.playing.length + game.queue.length > 0, 'une autre bille arrive'); }
  }
  assert.equal(game.multi.kind, 'plongee');
  t.run(1);
  assert.ok(game.playing.length >= 3);
});

test('combat du kraken : trois tentacules, la gueule, trois billes', () => {
  const t = setup(), { game } = t;
  for (let i = 0; i < 3; i++) game.on({ type: 'tentacle', index: i });
  assert.ok(game.mouth);
  into(t, 'gueule');
  assert.equal(game.multi.kind, 'kraken');
  t.run(6);
  assert.ok(game.playing.length >= 2 && !t.table.hole.gueule.balls.length, 'recrachée');
  game.saveUntil = 0;
  while (game.playing.length > 1 || game.queue.length) { game.queue.length = 0; if (game.playing.length > 1) t.world.removeBall(game.playing[1]); }
  game.calm();
  assert.deepEqual(game.lives, [2, 2, 2]);
});

test('Abysses : harpons, cabine, plongeon, puis retour par la gueule', () => {
  const t = setup(), { game, table } = t;
  for (const d of table.drops) { d.down = true; game.on({ type: 'drop', name: d.name, shape: d }); }
  assert.ok(game.abyssLit);
  t.place(table.hole.cabine.x, table.hole.cabine.y);
  t.run(2.2);
  const b = t.mine();
  assert.ok(b.deep && !b.held && game.inAbyss, 'en bas');
  for (const p of table.pearls) p.down = false;
  Object.assign(b, { x: 0.28, y: 0.33, vx: 0, vy: 0 });
  t.run(0.1);
  assert.equal(b.held, table.hole.gueule);
  t.run(2.2);
  assert.ok(!b.deep && !b.held && b.z > -0.02 && !game.inAbyss, 'remontée');
});

test('la grue repêche la bille et la dépose sur le rail de la Mâchoire', () => {
  const t = setup(), { game, table } = t;
  const b = t.mine();
  game.dive(b);
  t.run(2.2);
  table.pearls[0].down = true;
  Object.assign(b, { x: 0.28, y: 0.33, vx: 0, vy: 0 });
  t.run(0.1);
  assert.equal(b.held, table.crane);
  let rail = false;
  for (let i = 0; i < 60; i++) { t.run(0.1); rail ||= b.track === table.ramps.machoire; }
  assert.ok(rail && !b.held && b.y < 0.6, `rail ${rail}, (${b.x}, ${b.y}, ${b.z})`);
});

test('le trésor ouvre une multibille', () => {
  const t = setup(), { game, table } = t;
  const b = t.mine();
  game.dive(b);
  for (const p of table.pearls) { p.down = true; game.on({ type: 'drop', name: p.name, shape: p }); }
  t.run(2.2);
  Object.assign(b, { x: 0.28, y: 0.568, vx: 0, vy: 0 });
  t.run(0.05);
  assert.equal(game.multi?.kind, 'tresor');
  assert.equal(game.treasures, 1);
});

test('enchaîner deux tirs différents multiplie, répéter le même non', () => {
  const t = setup();
  t.game.shot('machoire', 1000);
  t.run(0.8);
  t.game.shot('machoire', 1000);
  assert.equal(t.game.score, 2000);
  t.run(0.8);
  t.game.shot('abime', 1000);
  assert.equal(t.game.score, 4000);
});

test('la bille captive reste chez elle, même frappée fort', () => {
  const t = setup();
  t.place(CAPTIVE.x, 0.55);
  t.mine().vy = 3;
  t.run(2);
  const c = t.world.balls.find((b) => b.captive);
  assert.ok(Math.abs(c.x - CAPTIVE.x) < 0.02 && c.y > CAPTIVE.y && c.y < CAPTIVE.back, `(${c.x}, ${c.y})`);
  assert.ok(t.game.score > 0);
});

test('une claque ne fait pas tilter, secouer sans arrêt oui', () => {
  const { world, game, run } = setup();
  world.nudge(1, 0.2);
  run(1.2);
  assert.equal(game.warnings, 0);
  for (let i = 0; i < 30 && !game.tilted; i++) {
    world.nudge(i % 2 ? 1 : -1, 1);
    run(0.2);
  }
  assert.ok(game.tilted);
});
