// Trois billes pour toute la Descente : ce qu'on perd, ce qu'on regagne, et le choix sur le seuil.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Career } from '../src/career.js';
import { advance } from '../src/kit/clock.js';
import { Descent, landing } from '../src/kit/descent.js';
import { World } from '../src/physics/world.js';
import { DESCENT, OPENABLE } from '../src/tables/list.js';
import { win } from './aide.js';

const kits = await Promise.all(DESCENT.map(async ({ id }) => [await import(`../src/tables/${id}/plan.js`), await import(`../src/tables/${id}/rules.js`)]));
const setup = () => {
  const d = new Descent(kits.map(([plan, { Game }]) => new Game(new World(plan.build()))), true);
  Object.assign(d, { career: new Career(OPENABLE, null), entries: DESCENT });
  d.start();
  let t = 0;
  const run = (q) => { const end = t + q; while (t < end - 1e-9) d.advance((t = Math.min(end, t + 1 / 120))); };
  run(0.1);
  return { d, run };
};
const loose = (g) => g.world.balls.find((b) => !b.captive && !b.locked);
const until = (s, test, max = 12) => { for (let i = 0; i < max * 50 && !test(); i++) s.run(0.02); assert.ok(test()); };
/** Perd la bille en jeu, et laisse venir la suivante. */
const lose = (s) => { const g = s.d.game; Object.assign(g, { saveUntil: 0, queue: [] }); for (const b of g.playing) Object.assign(b, { held: null, x: 0.28, y: -0.2, vx: 0, vy: -1 }); s.run(3.2); };
/** À la Foire, la bille à peine posée. */
const foire = () => { const s = setup(), g = s.d.game; for (const k of [1, 2]) g.orange(k); g.offerAt = 0; g.orange(2); Object.assign(loose(g), { x: 0.3, y: 0.5, z: 0.0135, vx: 0, vy: 0 }); until(s, () => s.d.level === 1); return s; };
/** Sur le seuil de la Foire, gardien battu. */
const door = (points = 0) => { const s = foire(), g = s.d.game; win(g, 'arc'); g.score = g.base + points; Object.assign(loose(g), { x: 0.28, y: 0.5, z: 0.0135, vx: 0, vy: 0, held: null }); until(s, () => s.d.state !== 'jeu'); return s; };

test('au premier Comptoir, une bille perdue ne coûte rien', () => {
  const s = setup();
  for (let i = 0; i < 5; i++) lose(s);
  assert.equal(s.d.level, 0);
  assert.ok(!s.d.game.over);
  assert.equal(s.d.purse.n, 3);
});
test('la bourse suit de table en table, et la troisième bille perdue finit la Descente', () => {
  const s = foire(), g = s.d.game;
  lose(s);
  assert.equal(s.d.purse.n, 2);
  win(g); g.sure = true;
  Object.assign(loose(g) ?? g.world.addBall(0.28, 0.5, 0.0135), { x: 0.28, y: 0.5, z: 0.0135, vx: 0, vy: 0, held: null });
  until(s, () => s.d.level === 2);
  assert.equal(s.d.purse.n, 2, 'rien n’est rendu en arrivant');
  lose(s);
  assert.ok(!s.d.game.over);
  lose(s);
  assert.ok(s.d.game.over && s.d.bilan);
  assert.ok(s.d.bilan.lines.some((l) => /pour gagner une bille/.test(l)));
});
test('deux paliers par table, comptés sur ses propres points ; bourse pleine, le palier reste dû', () => {
  const s = foire(), g = s.d.game;
  assert.equal(g.gain, 0, 'les points d’en haut ne comptent pas');
  g.add(g.goals[0] - 1); s.run(0.05);
  assert.equal(s.d.purse.n, 3);
  g.add(1); s.run(0.05);
  assert.equal(s.d.purse.n, 4);
  s.d.purse.n = 5;
  g.add(g.goals[1]); s.run(0.05);
  assert.equal(s.d.purse.n, 5);
  assert.ok(g.goal, 'encore dû');
  s.d.purse.n = 4; s.run(0.05);
  assert.equal(s.d.purse.n, 5);
  assert.equal(g.goal, null, 'cette table a tout donné');
});
test('seuil : le temps se suspend ; pas de réponse tout de suite ; sans réponse, on tombe', () => {
  const s = door();
  assert.equal(s.d.state, 'seuil');
  assert.ok(s.d.career.sealed('foire'), 'le gardien battu est acquis');
  assert.ok(!s.d.answer('g'), 'un appui parti trop tôt ne compte pas');
  s.run(1);
  assert.equal(s.d.state, 'seuil');
  until(s, () => s.d.level === 2);
  assert.ok(s.d.game.boon.has('arc'), 'le bonus choisi suit');
});
test('rien à gagner : on tombe sans question', () => {
  assert.equal(door(500e6).d.state, 'plonge');
});
test('rester : porte fermée, tirs allumés, bille gagnée, la porte se rouvre ; le bonus suit', () => {
  const s = door(), g = s.d.game;
  s.run(0.7);
  assert.ok(s.d.answer('g'));
  assert.ok(g.bout && !g.open);
  s.run(1);
  assert.equal(g.playing.length, 1);
  assert.ok(!loose(g).held && loose(g).z < 0.03, 'elle est revenue sur le plateau');
  assert.equal(g.gauge, null);
  const had = g.score, [shot] = g.aims();
  g.on({ type: 'sensor', name: 'tour', ball: { vy: 1, x: 0.3, y: 0.7 } });
  assert.ok(shot && g.score >= had + g.bout.value);
  assert.ok(!g.aims().includes('tour'), 'payé, il s’éteint');
  const n = s.d.purse.n;
  Object.assign(loose(g), { x: 0.28, y: 0.95, vx: 0, vy: 0.5 }); // loin de la fenêtre
  g.add(g.lacks); s.run(0.05);
  assert.equal(s.d.purse.n, n + 1);
  assert.ok(g.open && !g.bout, 'la porte se rouvre');
  assert.ok(g.tempted, 'il reste un palier : la question reviendra');
  g.add(500e6); s.run(0.05);
  assert.ok(!g.tempted);
  Object.assign(loose(g), { x: 0.28, y: 0.5, z: 0.0135, vx: 0, vy: 0, held: null });
  until(s, () => s.d.level === 2);
  assert.ok(s.d.game.boon.has('arc'));
});
test('en restant, le tir de sortie rouvre la porte et repose la question : on ne sort pas par accident', () => {
  const s = door(), g = s.d.game;
  s.run(0.7); s.d.answer('g'); s.run(1);
  g.on({ type: 'hole', name: 'roue', hole: g.table.hole.roue, ball: loose(g) });
  assert.ok(g.open && g.tempted);
  until(s, () => s.d.state === 'seuil');
  s.run(0.7);
  assert.ok(s.d.answer('d'));
  until(s, () => s.d.level === 2);
});
test('en restant, la dernière bille perdue finit la Descente, porte ouverte derrière soi', () => {
  const s = door(), g = s.d.game;
  s.run(0.7); s.d.answer('g'); s.run(1);
  s.d.purse.n = 1;
  lose(s);
  assert.ok(g.over && s.d.bilan);
  assert.ok(s.d.bilan.lines.includes('La porte était ouverte.'));
});
test('chaque table a sa sortie et ses deux paliers ; de chacune on peut rester, puis repartir par la sortie', () => {
  for (let level = 1; level < 6; level++) {
    const [plan, { ACT, Game }] = kits[level], { id } = DESCENT[level], [a, b] = ACT.balls;
    assert.ok(a > 0 && b > a && ACT.main.includes(ACT.dare), id);
    const g = new Game(new World(plan.build())), w = g.table.well;
    Object.assign(g, { nested: true, purse: { n: 3, max: 5, won: 0, free: false } });
    g.start();
    g.queue = [];
    let t = 0, fell = null;
    const run = (test, max) => { for (const end = t + max; t < end && !test(); t += 0.005) advance(g.world, g, t, (ev) => { for (const e of ev) if (e.type === 'plonge') fell ??= e.ball; }); };
    win(g);
    g.world.addBall(w.x, w.y + 0.03, (w.z ?? 0) + 0.0135);
    run(() => fell, 4);
    assert.ok(fell && g.tempted, id);
    g.stay(fell, landing(level));
    fell = null;
    run(() => false, 0.7);
    const [ball] = g.playing;
    assert.ok(ball && !ball.held && ball.z > 0 && ball.z < 0.04 && ball.y > 0.3, `${id} : ${ball?.y}, ${ball?.z}`);
    const hole = g.table.hole[ACT.dare];
    g.on(hole ? { type: 'hole', name: ACT.dare, hole, ball } : { type: 'sensor', name: ACT.dare, ball: { ...ball, vy: 1 } });
    assert.ok(g.open && g.tempted, `${id} : la sortie`);
  }
});
