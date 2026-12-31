// La carrière : tomber ouvre une table, perdre propose de s'entraîner, s'entraîner ramène à la carrière.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Career } from '../src/career.js';
import { Descent } from '../src/kit/descent.js';
import { LESSONS } from '../src/kit/lessons.js';
import { Watch } from '../src/kit/watch.js';
import { World } from '../src/physics/world.js';
import { DESCENT, OPENABLE } from '../src/tables/list.js';
import { win } from './aide.js';

const memory = (o = {}) => ({ o, getItem: (k) => o[k] ?? null, setItem: (k, v) => (o[k] = String(v)) });
const kits = await Promise.all(DESCENT.map(async ({ id }) => [await import(`../src/tables/${id}/plan.js`), await import(`../src/tables/${id}/rules.js`)]));
const setup = (store = memory()) => {
  const career = new Career(OPENABLE, store), d = new Descent(kits.map(([plan, { Game }]) => new Game(new World(plan.build()))), true);
  Object.assign(d, { career, entries: DESCENT });
  d.start();
  let t = 0;
  const run = (q) => { const end = t + q; while (t < end - 1e-9) d.advance((t = Math.min(end, t + 1 / 120))); };
  run(0.1);
  return { d, career, run, store };
};
/** Tombe du Comptoir à la Foire. */
const fall = ({ d, run }) => { const g = d.game; for (const k of [1, 2]) g.orange(k); g.offerAt = 0; g.orange(2); Object.assign(g.world.balls.find((b) => !b.captive), { x: 0.3, y: 0.5, z: 0.0135, vx: 0, vy: 0 }); for (let i = 0; i < 800 && d.game === g; i++) run(0.02); };
/** Perd toutes les billes de la table en cours. */
const lose = ({ d, run }) => { for (let i = 0; i < 400 && !d.game.over; i++) { d.game.saveUntil = 0; d.game.ball = 3; if (d.purse) d.purse.n = 1; for (const b of d.game.playing) Object.assign(b, { x: 0.28, y: -0.2, vx: 0, vy: -1 }); run(0.05); } run(0.05); };
/** Bat le gardien de la table en cours, et tombe dans la suivante. */
const beat = (s, open) => { const g = s.d.game; if (!open) win(g); g.score = g.base + 500e6; Object.assign(g.world.balls.find((b) => !b.captive && !b.locked), { x: 0.28, y: 0.5, z: 0.0135, vx: 0, vy: 0, held: null }); for (let i = 0; i < 800 && s.d.game === g; i++) s.run(0.02); };
/** Réussit l'étape demandée, jusqu'au bout. */
const ace = ({ d, run }) => { const g = d.game; for (let i = 0; i < 60 && !g.learnt; i++) { g.hit(g.aims()[0], {}); run(0.02); } };

test('première visite : tout est fermé ; un ancien joueur garde ses tables, et le premier record ne trompe pas', () => {
  const store = memory();
  assert.ok(OPENABLE.every((id) => !new Career(OPENABLE, store).open(id)));
  store.setItem('descente.record', '5000');
  assert.ok(!new Career(OPENABLE, store).open('foire'), 'un record gagné depuis n’ouvre rien');
  assert.ok(OPENABLE.every((id) => new Career(OPENABLE, memory({ 'foire.record': '10' })).open(id)));
  assert.equal(new Career(OPENABLE, memory({ 'foire.record': '10' })).keys, 0, 'mais les gardiens ont leur clef');
  assert.ok(new Career(OPENABLE, null).open('titan'), 'sans mémoire, rien n’est fermé');
  assert.ok(!new Career(OPENABLE, memory({ 'salon.carriere': '{abîmé' })).open('titan'));
});
test('carrière de la première règle : rien ne se referme, les gardiens battus le restent', () => {
  const store = memory({ 'salon.carriere': JSON.stringify({ v: 1, tables: { foire: { atteinte: true, sceau: true }, opera: { atteinte: true }, titan: {} }, revanche: null }) });
  for (const c of [new Career(OPENABLE, store), new Career(OPENABLE, store)]) assert.deepEqual([c.open('foire'), c.won('foire'), c.open('opera'), c.won('opera'), c.met('titan')], [true, true, true, false, false]);
});
test('tomber sur une table la rencontre ; battre son gardien la donne, pour de bon, même si l’on perd ensuite', () => {
  const s = setup();
  fall(s);
  assert.equal(s.d.level, 1);
  const read = () => new Career(OPENABLE, s.store);
  assert.ok(read().met('foire') && !read().open('foire') && !read().met('automate'));
  win(s.d.game);
  s.run(0.1);
  assert.ok(read().won('foire') && read().open('foire'));
  assert.deepEqual(read().marks('foire'), ['clef']);
  beat(s, true);
  assert.equal(s.d.level, 2);
  lose(s);
  assert.match(s.d.bilan.lines.join(), /Conquise : /);
  assert.ok(read().won('foire'));
});
test('la table qui vous bat revient ; deux défaites de suite, elle cède sa place une fois', () => {
  const c = new Career(OPENABLE, memory());
  c.lose('opera', 0);
  assert.equal(c.hunt, 'opera');
  c.lose('opera', 0);
  assert.deepEqual([c.hunt, c.tired], [null, 'opera']);
  c.learn('opera', 0);
  assert.equal(c.hunt, 'opera', 'on s’y est entraîné : elle revient');
  c.lose('foire', 0);
  assert.deepEqual([c.hunt, c.tired], ['foire', null]);
  c.conquer('foire', true);
  assert.deepEqual([c.hunt, c.marks('foire')], [null, ['clef', 'nuit']]);
  c.fresh();
  assert.ok(!c.met('foire') && c.keys === 0);
});
test('après une conquête, on repart sur un autre tirage', () => {
  const s = setup();
  let asked = 0;
  s.d.redraw = () => asked++;
  fall(s); beat(s); lose(s); s.run(1.1);
  assert.equal(s.d.bilan.right.label, 'NOUVEAU TIRAGE');
  s.d.answer('d');
  s.run(8);
  assert.equal(asked, 1);
});
test('perdre : on reste sur la table ; un batteur entraîne, l’autre repart ; la mission revient une fois', () => {
  const s = setup();
  fall(s);
  const lost = s.d.game.mission;
  lose(s);
  assert.ok(s.d.bilan, 'le bilan est affiché');
  assert.ok(!s.d.answer('d'), 'pas de réponse dans la première seconde');
  s.run(1.1);
  assert.equal(s.d.level, 1);
  assert.match(s.d.bilan.left.label, /ENTRAÎNER/);
  assert.ok(s.d.answer('d'));
  s.run(6);
  assert.equal(s.d.level, 0);
  assert.ok(!s.d.game.over && !s.d.bilan);
  fall(s);
  assert.equal(s.d.game.mission, lost);
  assert.equal(s.d.game.quest.act, 'REVANCHE');
  assert.equal(s.career.data.revanche, null);
});
test('entraînement : billes sans fin, leçon acquise, puis retour à la carrière', () => {
  const s = setup();
  fall(s); lose(s); s.run(1.1);
  assert.ok(s.d.answer('g'));
  const { i } = s.d.stage, g = s.d.game, best = g.best;
  for (let k = 0; k < 5; k++) { for (const b of g.playing) Object.assign(b, { x: 0.28, y: -0.2, vy: -1 }); g.saveUntil = 0; s.run(1.5); }
  assert.ok(!g.over && g.playing.length === 1, 'la bille revient toujours');
  ace(s);
  s.run(3);
  assert.ok(s.career.lessons('foire')[i]);
  assert.equal(s.d.bilan.title, 'Leçon acquise');
  assert.equal(g.best, best);
  s.run(1.1);
  s.d.answer('d');
  s.run(6);
  assert.equal(s.d.level, 0);
  assert.equal(s.d.stage, null);
});
test('chaque leçon de chaque table se réussit, et l’épreuve ouvre un raccourci sans donner la table', () => {
  const s = setup();
  for (let level = 1; level < 6; level++) {
    const id = DESCENT[level].id;
    LESSONS[id].forEach((_, i) => {
      s.d.train(level, i);
      s.run(0.3);
      assert.ok(s.d.game.aims().length, `${id} ${i + 1}`);
      ace(s);
      s.run(2.2);
      assert.ok(s.career.lessons(id)[i], `${id}, leçon ${i + 1}`);
    });
    assert.ok(s.career.sealed(id) && !s.career.won(id));
  }
});
test('même bille : la perdre ramène à la première étape', () => {
  const s = setup(), g = s.d.games[1];
  s.d.train(1, 2);
  s.run(0.2);
  g.hit(g.aims()[0], {});
  s.run(0.1);
  assert.equal(g.step, 1);
  g.saveUntil = 0;
  for (const b of g.playing) Object.assign(b, { x: 0.28, y: -0.2, vy: -1 });
  s.run(1.5);
  assert.equal(g.step, 0);
});
test('table scellée : au début de la seconde mission, un tir mène droit au gardien', () => {
  const s = setup();
  s.career.seal('foire');
  fall(s);
  const g = s.d.game;
  assert.equal(g.dares, null);
  g.proceed();
  assert.equal(g.phase, 1);
  const dare = g.dares;
  assert.ok(dare);
  assert.ok(!g.aims().includes(dare));
  g.table.devices ??= null;
  g.on({ type: 'hole', name: dare, ball: g.playing[0] });
  assert.equal(g.phase, 2);
});
test('relevé : une rampe entamée sans sommet est un tir trop court', () => {
  const w = new Watch(), up = { type: 'sensor', name: 'tour-entree', ball: { vy: 1 } };
  w.feel(up, ['tour'], [], 0); w.tick(1); w.tick(2);
  w.feel(up, ['tour'], [], 3); w.feel({ type: 'sensor', name: 'tour', ball: { vy: 1 } }, ['tour'], ['tour'], 3.5); w.tick(6);
  assert.deepEqual(w.of('tour'), { tries: 2, short: 1 });
  w.feel({ type: 'sensor', name: 'exterieur-g', ball: { vy: -1 } }, [], [], 7);
  w.drain(7.5); w.drain(20);
  assert.equal(w.ways, 'au milieu 1 · couloir gauche 1');
});
