// Ce qu'une table doit tenir pour être un étage de n'importe quelle Descente : sa fenêtre, ses missions, ses leçons, sa sortie, ses règles écrites.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { Career, circle } from '../src/career.js';
import { advance } from '../src/kit/clock.js';
import { Descent, landing } from '../src/kit/descent.js';
import { LESSONS } from '../src/kit/lessons.js';
import { World } from '../src/physics/world.js';
import { COUNTER, OPENABLE, TABLES, deal, readRoute, ready, route, thread } from '../src/tables/list.js';
import { place } from '../src/ui/epure.js';
import { NOTICE as SHARED } from '../src/ui/notice.js';
import { releve, shots } from '../src/ui/releve.js';
import { win } from './aide.js';

const there = TABLES.filter((t) => (!process.env.TABLE || t.id === process.env.TABLE) && existsSync(new URL(`../src/tables/${t.id}/rules.js`, import.meta.url)));
const kit = async (id) => [await import(`../src/tables/${id}/plan.js`), await import(`../src/tables/${id}/rules.js`)];
const ANYWHERE = new Set(['proie', 'tourniquet', 'portail', 'colosse', 'griffe', 'perle', 'balancier']);
const memory = (o = {}) => ({ getItem: (k) => o[k] ?? null, setItem: (k, v) => (o[k] = String(v)) });
/** Une Descente de deux étages : le Comptoir et la table. */
const setup = async (entries) => {
  const kits = await Promise.all(entries.map((t) => kit(t.id)));
  const d = new Descent(kits.map(([plan, { Game }]) => new Game(new World(plan.build()))), true), career = new Career(OPENABLE, memory());
  Object.assign(d, { career, entries });
  d.start();
  let t = 0;
  const run = (q) => { const end = t + q; while (t < end - 1e-9) d.advance((t = Math.min(end, t + 1 / 120))); };
  run(0.1);
  return { d, career, run };
};

for (const table of there) {
  const { id } = table;
  test(`${id} : cinq missions et un gardien ; tout ce qu'elles demandent existe et se fait`, async () => {
    const [plan, { ACT, RULES, ENGINE, Game }] = await kit(id);
    assert.equal(ACT.missions.length, 5);
    assert.ok(ACT.balls[0] > 0 && ACT.balls[1] > ACT.balls[0] && ACT.main.includes(ACT.dare) && ACT.choices.length === 3);
    assert.ok(ACT.twists.colosse && Object.keys(ACT.twists).length >= 4, 'trois attractions et le colosse');
    const g = new Game(new World(plan.build()));
    for (const m of [...ACT.missions, ACT.boss]) for (const s of m.steps) {
      assert.ok(s.text && s.shots.length, m.name);
      if (s.do) assert.equal(typeof g[s.do], 'function', `${m.name} : ${s.do}`);
    }
    assert.ok(g.table.well && g.table.engine && ENGINE.key === g.table.engine.kind, 'fenêtre et mécanisme');
    assert.ok(RULES.multis[RULES.ledger.big].superShot && RULES.multis[RULES.ledger.small]);
  });
  test(`${id} : on y tombe, on bat le gardien, on peut rester, sortir, et tomber plus bas`, async () => {
    const [plan, { ACT, Game }] = await kit(id), g = new Game(new World(plan.build())), w = g.table.well;
    Object.assign(g, { nested: true, purse: { n: 3, max: 5, won: 0, free: false } });
    g.start(); g.queue = [];
    let t = 0, fell = null;
    const run = (stop, max) => { for (const end = t + max; t < end && !stop(); t += 0.005) advance(g.world, g, t, (ev) => { for (const e of ev) if (e.type === 'plonge') fell ??= e.ball; }); };
    win(g);
    g.world.addBall(w.x, w.y + 0.03, (w.z ?? 0) + 0.0135);
    run(() => fell, 4);
    assert.ok(fell && g.tempted, 'la fenêtre avale la bille');
    g.stay(fell, landing(3)); fell = null;
    run(() => false, 0.7);
    const [ball] = g.playing;
    assert.ok(ball && !ball.held && ball.z > 0 && ball.z < 0.04 && ball.y > 0.3, 'elle revient sur le plateau');
    const hole = g.table.hole[ACT.dare];
    g.on(hole ? { type: 'hole', name: ACT.dare, hole, ball } : { type: 'sensor', name: ACT.dare, ball: { ...ball, vy: 1 } });
    assert.ok(g.open && g.tempted, 'la sortie rouvre la porte');
  });
  test(`${id} : cinq leçons, qui se réussissent et scellent la table`, async () => {
    const s = await setup([COUNTER, table]), list = s.d.games[1].hatch.lessons ?? LESSONS[id];
    assert.equal(list.length, 5);
    assert.ok(list[4].boss && list[3].mission !== undefined);
    list.forEach((_, i) => {
      s.d.train(1, i); s.run(0.3);
      const g = s.d.game;
      assert.ok(g.aims().length, `leçon ${i + 1}`);
      for (let k = 0; k < 60 && !g.learnt; k++) { g.hit(g.aims()[0], {}); s.run(0.02); }
      s.run(2.2);
      assert.ok(s.career.lessons(id)[i], `leçon ${i + 1}`);
    });
    assert.ok(s.career.sealed(id) && !s.career.won(id));
  });
  test(`${id} : règles écrites, chaque tir cité a sa place, et le salon sait la dessiner`, async () => {
    const [{ build }, { RULES, ACT, ENGINE, NOTICE, TOUR }] = await kit(id), plan = build(), N = SHARED[id] ?? NOTICE;
    const keys = [...Object.keys(RULES.labels), ...N.more.map((q) => q[0]), N.engine[0], ...Object.values(N.multis).map((q) => q[0]), ...Object.values(RULES.multis).flatMap((m) => m.jack ?? []), ...[...ACT.missions, ACT.boss].flatMap((m) => m.steps.flatMap((s) => s.shots))];
    for (const k of new Set(keys)) {
      if (ANYWHERE.has(k)) continue;
      const p = place(plan, k);
      assert.ok(p?.at?.every(Number.isFinite), `${k} n'a pas de place (plan.places)`);
      assert.ok(p.at[0] > 0 && p.at[0] < 0.6 && p.at[1] > 0.3 && p.at[1] < 1.25, `${k} hors du plateau`);
    }
    assert.deepEqual(Object.keys(N.multis).sort(), Object.keys(RULES.multis).filter((k) => k !== 'folie').sort());
    assert.equal(N.engine[0], ENGINE.key);
    for (const [pen, list] of Object.entries(releve(plan))) for (const p of list.flat()) assert.ok(p.length === 3 && p.every(Number.isFinite), pen);
    const seen = shots(plan, TOUR ?? RULES.labels);
    assert.ok(seen.length >= 5 && seen.every((q) => q.path.every((p) => p.every(Number.isFinite))));
  });
}
test('itinéraire : cinq tables sans doublon, trois gardiens à battre, la première simple à conquérir, et chaque cercle à son heure', () => {
  const by = (id) => TABLES.find((t) => t.id === id);
  for (let k = 0; k < 600; k++) {
    const won = new Set(OPENABLE.filter(() => Math.random() < (k % 200) / 200)), left = OPENABLE.filter((id) => !won.has(id)), ring = circle(won.size), prey = k % 3 === 1 ? left[0] : null, tired = k % 3 === 2 ? left[0] : null;
    const r = route({ won: (id) => won.has(id), must: prey ? [prey] : [], avoid: tired }), ids = r.map((t) => t.id);
    assert.equal(ids[0], 'comptoir');
    assert.equal(new Set(ids).size, 6);
    for (let i = 3; i < 6; i++) assert.ok(r[i].rang >= r[i - 1].rang);
    const there = left.filter((id) => (by(id).rang <= ring && id !== tired) || id === prey);
    assert.ok(ids.slice(1).filter((id) => !won.has(id)).length >= Math.min(3, there.length), ids.join());
    if (there.some((id) => by(id).rang === 1)) assert.ok(!won.has(ids[1]) && r[1].rang === 1, 'le premier étage est à la portée de tous');
    for (const t of r.slice(1)) assert.ok(t.rang <= ring || won.has(t.id) || t.id === prey);
    if (prey) assert.ok(ids.includes(prey));
    if (tired) assert.ok(!ids.includes(tired));
  }
});
test('composer : des tables ouvertes, et une seule proie, tout en bas', () => {
  const may = { open: (id) => ['foire', 'opera', 'volcan'].includes(id), met: (id) => id !== 'titan' };
  let c = [];
  for (const id of ['titan', 'automate', 'foire', 'leviathan', 'opera']) c = thread(c, id, may);
  assert.deepEqual(c, ['foire', 'opera', 'leviathan']);
  assert.ok(ready(c, may.open) && !ready(['foire', 'leviathan'], may.open));
  assert.deepEqual(thread(c, 'foire', may), ['opera', 'leviathan']);
  assert.ok(readRoute(c.join(), may));
  for (const bad of ['leviathan,foire,opera', 'foire,opera,titan', 'foire,automate', 'foire,opera,automate,leviathan']) assert.equal(readRoute(bad, may), null, bad);
  for (let k = 0; k < 50; k++) assert.ok(readRoute(deal(may).join(), may));
});
test('itinéraire écrit dans l’adresse', () => {
  assert.deepEqual(readRoute('titan,foire').map((t) => t.id), ['comptoir', 'titan', 'foire']);
  for (const bad of [null, '', 'foire', 'foire,foire', 'foire,nulle']) assert.equal(readRoute(bad), null);
});
