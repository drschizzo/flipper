// Titan et la boucle : la dernière table contient la première, un tour plus raide.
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
import * as moon from '../src/tables/titan/plan.js';
import { Game as Moon } from '../src/tables/titan/rules.js';
import { Boon, TOP, named } from '../src/kit/bonus.js';
import { BONUS, draw } from '../src/kit/bonus.js';

const loose = (g) => g.world.balls.find((b) => !b.captive && !b.locked);

/** La boucle entière : on joue la table `level` du tour `lap`, `held` en poche. */
const loop = (level, lap, held = [], hz = 120) => {
  const d = new Descent([[Top, top], [Low, low], [Deep, deep], [Sea, sea], [Fire, fire], [Moon, moon]].map(([G, plan]) => new G(new World(plan.build()))), true);
  d.start();
  let t = 0;
  const run = (q) => { const end = t + q; while (t < end - 1e-9) d.advance((t = Math.min(end, t + 1 / hz))); };
  run(0.1);
  if (level || lap) { d.games[0].over = true; Object.assign(d, { level, lap }); d.dusk(); d.game.start(); Object.assign(d.game, { queue: [], ball: 2, boon: new Boon(held, d.game) }); d.game.world.addBall(0.3, 0.5, 0.0135); }
  /** Ouvre la fenêtre avec le bonus `id`, et tombe. */
  const fall = (id) => {
    const g = d.game, { keys } = g, { choices } = g.hatch;
    for (const k of keys.slice(0, g.asked)) g.orange(k);
    assert.ok(g.offer, 'le choix est proposé');
    g.offerAt = 0;
    if (id) g.offer[1] = id;
    g.orange(choices[1]);
    assert.ok(g.open);
    Object.assign(loose(g), { x: 0.3, y: 0.5, z: 0.0135, vx: 0, vy: 0 });
    for (let i = 0; i < 800 && d.game === g; i++) run(0.02);
  };
  return { d, run, fall };
};
test('Volcan : quatre quartiers, seulement dans la descente ; il tombe sur Titan, deux billes dans le trou noir', () => {
  const alone = new Fire(new World(fire.build()));
  alone.start();
  alone.on({ type: 'sensor', name: 'orbite-g', ball: { vy: 1 } });
  assert.equal(alone.panels, 0);
  const s = loop(4, 0, ['docile', 'ressort', 'double', 'jumelle']);
  s.fall('gouffre');
  const { d } = s, g = d.game;
  assert.equal(d.level, 5);
  const { puits } = g.table.hole;
  assert.equal(puits.balls.length, 2);
  s.run(1);
  assert.equal(puits.balls.filter((b) => b.locked).length, 2, 'elles y restent');
  Object.assign(loose(g), { x: puits.x, y: puits.y, z: 0.0135, vx: 0, vy: 0, vz: 0 });
  s.run(0.6);
  assert.equal(g.multi?.kind, 'horizon');
  s.run(6);
  assert.equal(puits.balls.length, 0, 'il rend tout');
});
test('Titan : les cinq grands tirs puis un choix ; il contient le Comptoir, plus raide, une bille rendue, un tour de plus', () => {
  const s = loop(5, 0, ['docile', 'ressort', 'double', 'jumelle', 'gouffre']), { d } = s, flat = d.games[0].world.gy;
  for (const k of ['orbite-g', 'fusee', 'saturne', 'trou']) d.game.orange(k);
  assert.ok(!d.game.offer);
  const { score } = d.game;
  s.fall('double');
  assert.equal(d.level, 0);
  assert.equal(d.lap, 1);
  assert.equal(d.depth, 6);
  assert.equal(d.game.ball, 1);
  assert.ok(d.game.score >= score + 50e6);
  assert.ok(d.game.world.gy < flat, 'pente plus raide');
  assert.equal(d.game.hits, 3);
  assert.equal(d.game.boon.name, 'TRIPLE');
  assert.equal(d.game.blades.size, 1, 'le gouffre a son équivalent : une lame rentrée');
  assert.ok(d.games.slice(1).every((g) => !g.panels), 'les fenêtres d’en dessous sont closes');
  s.fall();
  assert.equal(d.depth, 7);
  assert.equal(d.game.panels, 0);
});
test('deuxième tour : on remonte d’au plus un tour en 4 s, chaque fenêtre ouverte au passage, et la pente redescend', () => {
  for (const [level, lap] of [[0, 1], [2, 1], [5, 3]]) {
    const { d, run } = loop(level, lap, ['double']);
    d.game.over = true;
    run(0.01);
    assert.equal(d.state, 'monte');
    assert.ok(d.span <= 4);
    assert.ok(d.game.message.until >= d.game.now + d.span - 0.1, 'l’afficheur montre autre chose que l’accueil');
    let last = d.eased();
    assert.ok(last <= level + 6);
    while (d.state === 'monte') {
      run(0.01);
      const e = d.eased(), i = Math.floor(e);
      assert.ok(e <= last + 1e-9);
      if (d.state === 'monte' && e < d.from - 0.6 && e > 0.01 && (e % 1 > 0.62)) assert.ok(d.games[i % 6].panels, `fenêtre ${i} à ${e}`);
      last = e;
    }
    assert.equal(d.depth, 0);
    assert.equal(d.game.boon, null);
    assert.equal(d.game.world.gy, new World(top.build()).gy);
    assert.ok(d.games.every((g) => !g.panels && !g.ajar));
  }
});
test('tirages sans fin : toujours trois bonus différents, et les niveaux s’arrêtent au troisième', () => {
  const to = ['foire', 'automate', 'leviathan', 'volcan', 'titan', 'comptoir'];
  for (let seed = 0; seed < 150; seed++) {
    const held = [];
    for (let i = 0; i < 30; i++) {
      const three = draw(seed * 61 + i, to[i % 6], held);
      assert.equal(new Set(three).size, 3, held.join());
      assert.ok(three.every((k) => BONUS[k] && (!BONUS[k].at || (BONUS[k].at === to[i % 6] && !held.some((h) => BONUS[h].at)))));
      const boon = new Boon([...held, three[seed % 3]], {});
      assert.ok(boon.name && boon.text && boon.kinds.length <= 6 && boon.hits <= TOP + 1);
      held.push(three[seed % 3]);
    }
  }
  assert.deepEqual([1, 2, 3].map((n) => named('jumelle', n)[0]), ['JUMELLE', 'TRIPLETTE', 'TRIPLETTE +']);
});
test('deux jumelles : trois billes ; deux ressorts : deux sauvetages', () => {
  const { d, run } = loop(0, 1, ['jumelle', 'jumelle', 'ressort', 'ressort']);
  d.game.boon.arrive({ x: 0.31, y: 0.6, z: 0.0135, vx: 0.12, vy: -0.12 });
  run(2);
  assert.equal(d.game.playing.length, 3);
  assert.equal(d.game.boon.left, 2);
});
test('mêmes appuis, même tour bouclé à 60 et 144 images par seconde', () => {
  const end = (hz) => { const s = loop(5, 0, ['jumelle'], hz); s.run(0.5); s.d.game.orange('orbite-g'); const g = s.d.game; for (const k of ['fusee', 'saturne', 'trou', 'orbite-d']) g.orange(k); g.offerAt = 0; g.orange('trou'); Object.assign(loose(g), { x: 0.3, y: 0.5, z: 0.0135, vx: 0, vy: 0 }); s.run(6); const { d } = s; return JSON.stringify([d.depth, d.game.score, d.game.world.balls.map((b) => [b.x, b.y, b.vx, b.vy])]); };
  assert.equal(end(60), end(144));
});
test('fenêtre ouverte : une bille perdue est relancée, même sans protection', () => {
  const { d, run } = loop(5, 0, ['double']), g = d.game;
  for (const k of ['orbite-g', 'fusee', 'saturne', 'trou', 'orbite-d']) g.orange(k);
  g.offerAt = 0; g.orange('trou');
  g.saveUntil = 0;
  Object.assign(loose(g), { x: 0.28, y: 0.02, z: 0.0135, vx: 0, vy: -1 });
  run(0.3);
  assert.equal(g.ball, 2);
  assert.equal(g.playing.length + g.queue.length, 1);
  for (let i = 0; i < 400 && d.game === g; i++) run(0.02);
  assert.equal(d.depth, 6, 'et elle tombe');
});
test('un tour sur deux se joue de nuit, avec d’autres tirs orange', () => {
  const { d } = loop(5, 0, ['ressort']);
  assert.ok(!d.game.night);
  assert.ok(d.next.night, 'le Comptoir vu dans Titan est déjà dans la nuit');
  for (let i = 1; i < 6; i++) {
    const { d: n } = loop(i, 1, ['ressort']), g = n.game;
    n.dusk();
    assert.ok(g.night);
    for (const k of g.hatch.keys) assert.equal(g.isOrange(k), false, `${g.rules.id ?? i} : ${k} dort`);
    for (const k of g.keys.slice(0, g.asked)) assert.ok(g.orange(k));
    assert.ok(g.offer, 'et le choix du bonus vient');
    assert.ok(g.hatch.choices.every((k) => g.isOrange(k)));
  }
});
test('la nuit, les petites cibles comptent vraiment en jeu', () => {
  const small = [[1, 'pomme'], [2, 'goupille'], [3, 'harpon'], [4, 'masque'], [5, 'titan']];
  for (const [i, bank] of small) {
    const { d } = loop(i, 1, ['ressort']), g = d.game;
    d.dusk();
    const shape = g.bank(bank)[0];
    shape.down = true;
    g.on({ type: 'drop', name: shape.name, shape, strength: 1, x: 0.3, y: 0.5 });
    assert.ok(g.blades.has(bank), bank);
  }
});
test('adresse d’essai : chaque partie commence en tombant dans le tour demandé', () => {
  const make = (tour) => new Descent([[Top, top], [Low, low], [Deep, deep], [Sea, sea], [Fire, fire], [Moon, moon]].map(([G, plan]) => new G(new World(plan.build()))), true, tour);
  assert.equal(make(NaN).tour, 1);
  assert.equal(make(1).tour, 1);
  const d = make(2);
  let t = 0;
  const run = (q) => { for (const end = t + q; t < end; ) d.advance((t += 1 / 120)); };
  run(0.1);
  for (let game = 0; game < 2; game++) {
    d.start();
    assert.equal(d.state, 'plonge');
    run(DIVE + 0.2);
    assert.equal(d.depth, 6);
    assert.ok(d.game.night && d.next.night);
    assert.equal(d.game.ball, 1);
    assert.equal(d.game.boon.ids.length, 5);
    assert.ok(loose(d.game));
    d.game.over = true; // perdue : on remonte, puis on retombe dans le même tour
    for (let i = 0; i < 1000 && d.state !== 'plonge'; i++) run(0.02);
    assert.equal(d.state, 'plonge');
    run(DIVE + 0.2);
    d.game.over = true;
    d.state = 'jeu'; d.level = 0; d.lap = 0;
  }
});
