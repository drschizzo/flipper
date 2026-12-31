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
import { BONUS, Boon, TOP, draw, named } from '../src/kit/bonus.js';
import { finish, win } from './aide.js';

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
    const g = d.game;
    if (d.level) win(g, id);
    else { for (const k of [1, 2]) g.orange(k); g.offerAt = 0; if (id) g.offer[1] = id; g.orange(2); }
    assert.ok(g.open);
    Object.assign(loose(g), { x: 0.3, y: 0.5, z: 0.0135, vx: 0, vy: 0 });
    for (let i = 0; i < 800 && d.game === g; i++) run(0.02);
  };
  return { d, run, fall };
};
test('deuxième tour : on remonte d’au plus un tour en 4 s, chaque fenêtre ouverte au passage, et la pente redescend', () => {
  for (const [level, lap] of [[0, 1], [2, 1], [5, 3]]) {
    const { d, run } = loop(level, lap, ['masse']);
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
test('mêmes appuis, même tour bouclé à 60 et 144 images par seconde', () => {
  const end = (hz) => { const s = loop(5, 0, ['jumelle'], hz); s.run(0.5); const g = s.d.game; win(g, 'foudre'); Object.assign(loose(g), { x: 0.3, y: 0.5, z: 0.0135, vx: 0, vy: 0 }); s.run(6); const { d } = s; return JSON.stringify([d.depth, d.game.score, d.game.world.balls.map((b) => [b.x, b.y, b.vx, b.vy])]); };
  assert.equal(end(60), end(144));
});
test('fenêtre ouverte : une bille perdue est relancée, même sans protection', () => {
  const { d, run } = loop(5, 0, ['masse']), g = d.game;
  win(g);
  g.sure = true; // il ne reste pas
  g.saveUntil = 0;
  Object.assign(loose(g), { x: 0.28, y: 0.02, z: 0.0135, vx: 0, vy: -1 });
  run(0.3);
  assert.equal(g.over, false);
  assert.ok(g.playing.length + g.queue.length >= 1);
  for (let i = 0; i < 400 && d.game === g; i++) run(0.02);
  assert.equal(d.depth, 6, 'et elle tombe');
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
    assert.equal(d.game.boon.ids.length, 11);
    assert.ok(loose(d.game));
    d.game.over = true; // perdue : on remonte, puis on retombe dans le même tour
    for (let i = 0; i < 1000 && d.state !== 'plonge'; i++) run(0.02);
    assert.equal(d.state, 'plonge');
    run(DIVE + 0.2);
    d.game.over = true;
    d.state = 'jeu'; d.level = 0; d.lap = 0;
  }
});

test('Titan contient le Comptoir : plus raide, trois billes, un tour de plus, et l’on garde ses bonus', () => {
  const s = loop(5, 0, ['ralenti', 'ressort', 'jumelle']), { d } = s, flat = d.games[0].world.gy, { score } = d.game;
  s.fall('masse');
  assert.equal(d.level, 0);
  assert.equal(d.lap, 1);
  assert.equal(d.depth, 6);
  assert.equal(d.game.ball, 1);
  assert.ok(d.game.score >= score + 50e6);
  assert.ok(d.game.world.gy < flat, 'pente plus raide');
  assert.equal(d.game.boon.name, 'ENCLUME');
  assert.ok(d.games.slice(1).every((g) => !g.panels), 'les fenêtres d’en dessous sont closes');
  s.fall('arc');
  assert.equal(d.depth, 7);
  assert.equal(d.game.panels, 0);
  assert.ok(d.game.needOf({ shots: ['proie'], need: 4 }) > 4, 'au deuxième tour, les missions demandent davantage');
});
test('tirages sans fin : toujours trois bonus différents, deux niveaux au plus, un rare jamais seul', () => {
  for (let seed = 0; seed < 150; seed++) {
    const held = [];
    for (let i = 0; i < 40; i++) {
      const three = draw(seed * 61 + i, held);
      assert.equal(new Set(three).size, 3, held.join());
      assert.ok(three.every((k) => !BONUS[k].rare || held.some((h) => BONUS[h].family === BONUS[k].family)));
      held.push(three[seed % 3]);
      const boon = new Boon(held, { now: 0 });
      assert.ok(boon.name && boon.text && boon.kinds.length <= 16 && boon.count(three[0]) <= TOP);
    }
  }
  assert.deepEqual([1, 2, 3].map((n) => named('jumelle', n)[0]), ['JUMELLE', 'TRIPLETTE', 'TRIPLETTE']);
});
test('deux jumelles : trois billes ; deux ressorts : deux sauvetages', () => {
  const { d, run } = loop(0, 1, ['jumelle', 'jumelle', 'ressort', 'ressort']);
  d.game.boon.arrive({ x: 0.31, y: 0.6, z: 0.0135, vx: 0.12, vy: -0.12 });
  run(2);
  assert.equal(d.game.playing.length, 3);
  assert.equal(d.game.boon.left, 2);
});
const PLANS = [low, deep, sea, fire, moon];
test('chaque étape de chaque mission peut être jouée : ses tirs existent, et un repère les montre', () => {
  for (const level of [1, 2, 3, 4, 5]) {
    const { d } = loop(level, 0), g = d.game, t = g.table, known = new Set([t.engine.kind, ...Object.keys(g.rules.labels), ...t.drops.map((q) => q.bank), ...t.targets.map((q) => q.name.replace(/-\d$/, '')), ...Object.keys(t.hole), 'bouee', 'tourniquet', 'canard', 'proie', 'tentacule', 'porte', 'perle']);
    for (const m of [...g.hatch.missions, g.hatch.boss]) {
      assert.ok(m.steps.length >= 2 && !m.steps[0].time, m.name);
      for (const s of m.steps) {
        for (const k of s.shots) assert.ok(known.has(k), `${m.name} : ${k}`);
        assert.ok(s.text.length <= 34, s.text);
        if (s.do) assert.equal(typeof g[s.do], 'function', s.do);
      }
    }
    assert.ok(g.hatch.boss.steps.at(-1).own, 'le coup final ne s’offre pas');
    assert.ok(PLANS[level - 1]);
  }
});
test('un acte : deux missions différentes, le gardien, un bonus après la première et un à la fin', () => {
  for (const level of [1, 2, 3, 4, 5]) for (const lap of [0, 1]) {
    const { d, run } = loop(level, lap), g = d.game;
    run(0.1);
    assert.notEqual(g.plan[0], g.plan[1]);
    assert.equal(g.panels, 0);
    finish(g);
    assert.ok(g.offer && g.panels > 1);
    g.offerAt = 0; g.choose(0); g.chosenAt = -9; g.present(g.now);
    assert.equal(g.phase, 1);
    assert.equal(g.boon.ids.length, 1);
    finish(g);
    assert.equal(g.phase, 2);
    assert.equal(g.mission, g.hatch.boss);
    while (!g.multi && !g.world.balls.some((b) => b.locked) && !g.offer) g.hit(g.aims()[0], null, true), g.begun !== g.task && g.begins();
    assert.ok(!g.offer, `${level} : le gardien appelle des billes`);
    for (const b of [...g.world.balls]) if (!b.captive && !b.locked && !b.held) Object.assign(b, { x: 0.3, y: 0.6, vx: 0, vy: 0 });
    run(3);
    assert.ok(g.playing.length + g.queue.length >= 1 && !g.over);
  }
});
test('dans l’ordre : seul le tir attendu compte ; en retard, on revient d’une étape', () => {
  const { d, run } = loop(5, 0), g = d.game, m = g.hatch.missions.find((q) => q.steps[0].order);
  g.script = [m, g.hatch.missions[0], g.hatch.boss];
  g.begins();
  assert.deepEqual(g.aims(), ['orbite-g']);
  g.on({ type: 'sensor', name: 'trou', ball: { vy: 1 } });
  assert.equal(g.left, 4);
  g.on({ type: 'sensor', name: 'orbite-g', ball: { vy: 1 } });
  assert.deepEqual(g.aims(), ['saturne']);
  while (!g.task.time) g.hit(g.aims()[0], null, true);
  g.dueAt = g.now;
  Object.assign(loose(g), { x: 0.3, y: 0.6, z: 0.0135 });
  run(0.05);
  assert.deepEqual(g.aims(), ['passe']);
});
test('la jauge pleine offre un tir, jamais le coup final', () => {
  const { d, run } = loop(1, 0), g = d.game;
  run(0.1);
  const from = g.step * 10 + g.made_;
  g.deal(99);
  assert.ok(g.step * 10 + g.made_ > from);
  assert.equal(g.charge, 0);
  assert.equal(g.wounds.at(-1).zap, true);
  Object.assign(g, { phase: 2, step: g.hatch.boss.steps.length - 1, giftAt: -9 });
  g.begins();
  g.deal(99);
  assert.equal(g.offer, null);
  assert.equal(g.charge, g.hatch.full, 'elle attend');
});
test('les bonus chargent la jauge, et se répondent', () => {
  const gain = (ids, set = () => {}) => {
    const { d, run } = loop(5, 0, ids), g = d.game, b = loose(g);
    g.script = [g.hatch.missions[0], g.hatch.missions[1], g.hatch.boss];
    g.begins();
    void run;
    const at = { x: b.x, y: b.y };
    set(g, b, at);
    const from = g.charge;
    g.on({ type: 'target', name: 'radio-1', ...at });
    return g.charge - from;
  };
  assert.equal(gain(['ressort']), 1);
  assert.equal(gain(['masse', 'masse']), 5);
  assert.equal(gain(['elan'], (g, b) => (b.rush = 2)), 3);
  assert.equal(gain(['fronde'], (g, b, at) => g.on({ type: 'sling', ...at })), 5);
  assert.equal(gain(['revanche', 'elan', 'masse'], (g, b) => { b.rush = 2; g.boon.saved(); }), 5, 'un seul multiplicateur');
  assert.equal(gain(['essaim'], (g) => { g.world.addBall(0.2, 0.5, 0.0135); g.world.addBall(0.35, 0.4, 0.0135); }), 5);
  const { d } = loop(5, 0, ['foudre', 'arc']), g = d.game, shape = g.table.bumpers[0];
  g.on({ type: 'bumper', name: shape.name, shape, x: shape.ax, y: shape.ay, strength: 1 });
  assert.equal(g.charge, 1);
  g.deal(99);
  assert.equal(g.charge, Math.floor(g.hatch.full / 3), 'la réserve');
});
test('sans choix, les bouées finissent par choisir', () => {
  const { d } = loop(2, 0, ['ressort']), g = d.game;
  finish(g);
  g.offerAt = g.now - 9;
  g.on({ type: 'sling', name: 'sling-g', x: 0.1, y: 0.3 });
  assert.ok(g.chosen);
});

// ── Surprises
test('chaque surprise surgit, se touche et s’en va', () => {
  for (const level of [1, 2, 3, 4, 5]) for (const kind of Object.keys(loop(level, 0).d.game.hatch.twists)) {
    const { d, run } = loop(level, 0), g = d.game, { toys } = g.table, b = loose(g);
    run(0.1);
    g.twist && g.dismiss();
    Object.assign(b, { x: 0.5745, y: 0.076, vx: 0, vy: 0 });
    g.conjure(kind);
    run(0.8);
    const out = { proies: () => toys.prey.some((s) => s.on), canon: () => toys.gun.rise === 1, miroirs: () => toys.mirrors.rise === 1, griffe: () => toys.claw.rise === 1, colosse: () => toys.colossus.on, tempete: () => toys.roll > 0.9, apesanteur: () => g.world.ease < 0.5 }[kind];
    assert.ok(out(), `${level} ${kind}`);
    g.dismiss();
    run(1);
    assert.ok(!out(), `${level} ${kind} rentre`);
    assert.ok(Math.abs(g.world.gx) < 1e-6 && g.world.ease === 1);
  }
});
test('le canon prend la bille, un batteur la tire ; un miroir la rend de l’autre côté', () => {
  const { d, run } = loop(1, 0), g = d.game, { toys } = g.table, b = loose(g);
  run(0.1);
  Object.assign(b, { x: 0.5745, y: 0.076, vx: 0, vy: 0 });
  g.conjure('canon');
  run(0.6);
  Object.assign(b, { x: toys.gun.x, y: toys.gun.y - 0.06, z: 0.0135, vx: 0, vy: 1 });
  run(0.4);
  assert.equal(b.held, toys.gun);
  g.world.flippers[0].pressed = true;
  run(0.03);
  assert.equal(b.held, null);
  assert.ok(b.vy > 1.5);
  g.dismiss();
  Object.assign(b, { x: 0.5745, y: 0.076, vx: 0, vy: 0, z: 0.0135 });
  g.conjure('miroirs');
  run(0.6);
  Object.assign(b, { x: toys.mirrors.spots[0].x, y: toys.mirrors.spots[0].y - 0.05, z: 0.0135, vx: 0, vy: 1.5 });
  run(0.05);
  assert.ok(b.x > 0.33 && b.vy > 1, `${b.x}`);
});
test('la griffe tient la bille ; marteler les batteurs l’en arrache', () => {
  const { d, run } = loop(3, 0), g = d.game, { toys } = g.table, b = loose(g);
  run(0.1);
  g.conjure('griffe');
  for (let i = 0; i < 200 && !toys.claw.ball; i++) { Object.assign(b, { x: 0.28, y: 0.56, z: 0.0135, vx: 0, vy: 0, held: null }); run(0.02); }
  assert.equal(b.held, toys.claw);
  for (let i = 0; i < 8; i++) { g.world.flippers[0].pressed = true; run(0.03); g.world.flippers[0].pressed = false; run(0.03); }
  assert.equal(b.held, null);
  assert.ok(!g.twist, 'surprise réussie');
});
