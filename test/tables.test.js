// Ce que toute table doit garantir. Une partie par table et par test, dans le même processus : rapide.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { World } from '../src/physics/world.js';
import { openings, signature, staticParts } from '../src/view/parts.js';
import { COUNTER, TABLES } from '../src/tables/list.js';

const only = process.env.TABLE;
// La lumière est calculée d'avance : une pièce déplacée sans `npm run bake` partirait en ligne avec les ombres d'avant.
for (const { id } of [COUNTER, ...TABLES].filter((t) => !only || t.id === only)) test(`${id} : la lumière calculée est celle de cette géométrie`, async () => {
  const [plan, look] = await Promise.all(['plan', 'look'].map((f) => import(`../src/tables/${id}/${f}.js`))), file = new URL(`../public/bake/${id}/table.json`, import.meta.url);
  assert.equal(JSON.parse(readFileSync(file)).signature, signature(staticParts({ ...plan, ...look }).parts), `lancer « npm run bake -- ${id} »`);
});
for (const { id } of TABLES.filter((t) => (!only || t.id === only) && existsSync(new URL(`../src/tables/${t.id}/rules.js`, import.meta.url)))) {
  const { build } = await import(`../src/tables/${id}/plan.js`);
  const { Game, RULES } = await import(`../src/tables/${id}/rules.js`);
  const look = await import(`../src/tables/${id}/look.js`);
  const setup = () => {
    const world = new World(build()), game = new Game(world), names = new Set();
    game.start();
    const run = (s) => { for (let t = 0; t < s; t += 0.01) { world.advance(world.time + 0.01); for (const e of world.events.splice(0)) { names.add(e.name); game.on(e); } game.update(); } };
    run(0.05);
    return { world, game, run, table: world.table, names, mine: () => game.playing[0] };
  };

  test(`${id} : le lance-bille met la bille en jeu, tir moyen ou plein tir`, () => {
    for (const hold of [0.6, 0.75, 0.9]) {
      const { world, run, mine } = setup();
      world.plunger.holding = true;
      run(hold);
      world.plunger.release();
      run(1.6);
      assert.ok(mine().x < 0.553 || mine().held, `tenu ${hold} s : ${mine().x}, ${mine().y}`);
    }
  });

  test(`${id} : chaque mission peut être réussie, puis le final gagné`, () => {
    const t = setup(), { game } = t;
    RULES.modes.forEach((e, i) => {
      game.choice = i;
      game.startMode();
      for (let k = 0; k < 200 && game.mode; k++) {
        t.mine() && Object.assign(t.mine(), { x: 0.28, y: 0.5, z: 0.0135, vx: 0, vy: 0, held: null, deep: false });
        if (e.by) game.progress(e.by);
        else { t.run(0.75); game.shot(game.modeShots()[0]); }
      }
      assert.ok(game.done.has(i), e.name);
      game.multi = null;
    });
    game.startMode();
    assert.equal(game.multi?.kind, 'final');
    for (const s of RULES.main) game.final(s);
    assert.ok(game.mode.count >= game.mode.need);
    game.final(RULES.final.shot);
    assert.equal(game.finals, 1);
  });

  test(`${id} : chaque multibille s'ouvre, paie et se referme`, () => {
    for (const kind of Object.keys(RULES.multis)) {
      const t = setup(), { game } = t, m = RULES.multis[kind];
      Object.assign(t.mine(), { x: 0.28, y: 0.6 });
      t.run(0.05);
      game.begin(kind);
      const before = game.score;
      for (const s of m.jack ?? []) assert.ok(game.jackpot(s) || game.multi.super, `${kind} : ${s}`);
      if (m.superShot) { game.multi.super = true; assert.ok(game.wanted(m.superShot)); game.jackpot(m.superShot); assert.ok(game.score > before); }
      game.calm();
      assert.equal(game.multi, null);
    }
  });

  test(`${id} : tout trou rend la bille, même table éteinte`, () => {
    for (const dead of [false, true]) {
      const all = Object.values(build().hole).filter((h) => !h.hidden).map((h) => h.name);
      for (const name of all) {
        const t = setup(), h = t.table.hole[name];
        t.game.skill = null;
        if (dead) { t.game.tilted = true; t.world.dead = true; }
        const b = t.mine();
        Object.assign(b, { x: h.x, y: h.y, z: (h.z ?? 0) + 0.0135, vx: 0, vy: 0 });
        t.run(0.4);
        assert.ok(b?.held || b?.locked, `${name} l'a prise`);
        for (let i = 0; i < 120 && (b.held || b.locked); i++) t.run(0.1);
        assert.ok(!b.held || b.locked, `${name} ne rend pas la bille`);
      }
    }
  });

  test(`${id} : pièces dessinées sans valeur invalide, voyants et lampes sur le plateau`, () => {
    const { parts, table } = staticParts(look);
    let n = 0;
    for (const [kind, g] of parts) for (const v of g.attributes.position.array) { n++; if (!Number.isFinite(v)) assert.fail(`${kind} : coordonnée invalide`); }
    assert.ok(n / 3 < 420000, `${n / 3} sommets`);
    assert.ok(look.INSERTS.length <= 64);
    assert.equal(new Set(look.INSERTS.map((i) => i.name)).size, look.INSERTS.length, 'noms de voyants en double');
    for (const i of look.INSERTS) {
      assert.ok(i.x > 0.01 && i.x < 0.55 && i.y > 0.05 && i.y < 1.2, i.name);
      for (const o of openings(table)) assert.ok(Math.hypot(o.x - i.x, o.y - i.y) > o.r, `${i.name} tombe dans un trou`);
    }
    for (const s of table.sensors) assert.ok(s.name && (s.track || s.x !== undefined), 'capteur incomplet');
  });
}
