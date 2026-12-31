// Le mécanisme de chaque table, le registre des sceaux, le cumul et l'aide au tir.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DT, World } from '../src/physics/world.js';
import { advance } from '../src/kit/clock.js';
import { Coach } from '../src/kit/coach.js';
import { DIAL, DOCK, RAIL, SAS, TOTEM, hourAngle } from '../src/kit/engines.js';
import { SEALS } from '../src/kit/game.js';

const TABLES = ['foire', 'automate', 'leviathan', 'volcan', 'titan'];
async function play(id, nested = false) {
  const [{ build }, { Game }] = await Promise.all([import(`../src/tables/${id}/plan.js`), import(`../src/tables/${id}/rules.js`)]);
  const w = new World(build()), g = new Game(w);
  g.nested = nested;
  g.start();
  for (const b of [...w.balls]) if (!b.captive) w.removeBall(b);
  Object.assign(g, { queue: [], saveUntil: 1e9 });
  const go = (s, each) => { for (let t = w.time + s; w.time < t;) { advance(w, g, w.time + 0.005); if (each?.() === false) return true; } return false; };
  return { w, g, go, M: w.table.engine };
}
const press = (w, side, on) => { for (const f of w.flippers) if (f.side === side) f.pressed = on; };

test('foire : le train avale la bille et la dépose sur le batteur du haut', async () => {
  const { w, g, go, M } = await play('foire');
  for (let i = 0; i < 3; i++) g.on({ type: 'duck', name: 'canard' });
  assert.ok(M.out && g.machine.on, 'trois tirs réveillent le train');
  go(0.6);
  const b = w.addBall(M.x, RAIL.y + 0.05);
  b.vy = -0.3;
  assert.ok(go(3, () => !M.ball), 'elle monte à bord');
  assert.ok(go(4, () => !!M.ball), 'elle en descend');
  assert.ok(Math.hypot(b.x - RAIL.drop[0], b.y - RAIL.drop[1]) < 0.02);
  g.on({ type: 'sensor', name: 'russes', ball: Object.assign(b, { vy: 1 }) });
  assert.equal(g.machine.wins, 1);
});
test('automate : l’aiguille emporte la bille, et l’heure où on la lâche décide du tir', async () => {
  const { w, g, go, M } = await play('automate');
  Object.assign(M, { out: true, rise: 1 });
  g.machine.on = true; g.machine.until = 99;
  const b = w.addBall(DIAL.x + 0.02, DIAL.y);
  assert.ok(go(1, () => !M.ball), 'elle est prise');
  const { goal } = g.machine;
  assert.ok(go(9, () => Math.abs(((M.hour - goal.at + 18) % 12) - 6) > 0.03), 'l’heure voulue arrive');
  press(w, 1, true); go(0.1); press(w, 1, false);
  assert.ok(!b.held, 'un batteur la lâche');
  go(1.8);
  assert.equal(g.machine.wins, 1, `lâchée à ${goal.at}, elle atteint ${goal.shot}`);
});
test('automate : laissée à elle-même, l’aiguille rend la bille', async () => {
  const { w, go, M } = await play('automate');
  Object.assign(M, { out: true, rise: 1 });
  const b = w.addBall(DIAL.x, DIAL.y + 0.03);
  go(1);
  assert.equal(M.ball, b);
  assert.ok(go(10, () => !!b.held));
  assert.ok(Number.isFinite(hourAngle(9)));
});
test('léviathan : l’écluse pleine se verse sur le rail ; trop tôt, elle se vide', async () => {
  for (const [side, wait, wins] of [[-1, 3.2, 1], [1, 1, 0]]) {
    const { w, g, go, M } = await play('leviathan');
    g.rouse();
    go(0.5);
    const b = w.addBall(SAS.x, 0.7);
    b.vy = 2;
    assert.ok(go(2, () => !M.ball), 'elle entre');
    go(wait);
    press(w, side, true); go(0.05); press(w, side, false);
    assert.ok(!b.held);
    assert.equal(g.machine.wins, wins);
    if (wins) { assert.ok(go(1.5, () => b.track !== w.table.ramps.retour), 'elle prend le rail'); assert.ok(go(3, () => b.y > 0.3), 'et revient aux batteurs'); }
  }
});
test('volcan : le totem tourne d’un quart à chaque coup, le temple paie sa face', async () => {
  const { w, g, go, M } = await play('volcan');
  const seen = new Set();
  for (let k = 0; k < 3; k++) {
    const b = w.addBall(TOTEM.x - 0.06, TOTEM.y - 0.03);
    b.vx = 1.6; b.vy = 0.5;
    const was = M.goal;
    go(0.4);
    assert.notEqual(M.goal, was, 'il tourne');
    seen.add(M.face);
    g.flash.clear();
    g.chain('temple'); g.on({ type: 'jeton' }); // le tir du temple, sans la bille
    g._totem({ type: 'hole' }, ['temple'], g.machine, M);
    w.removeBall(b);
  }
  assert.equal(seen.size, 3);
  assert.equal(g.machine.wins, 1);
});
test('titan : la capsule amarrée part au choc d’une autre bille, et seulement alors', async () => {
  const { w, g, go, M } = await play('titan');
  g.rouse();
  go(0.5);
  const a = w.addBall(DOCK.x + 0.01, DOCK.y + 0.04);
  a.vy = -0.3;
  assert.ok(go(2, () => !M.ball), 'elle est retenue');
  g.queue = [];
  const b = w.addBall(DOCK.x - 0.002, 0.42);
  b.vy = 0.001; b.held = { step() {} };
  go(3);
  assert.equal(M.ball, a, 'elle tient');
  Object.assign(b, { held: null, vy: 2.4 });
  assert.ok(go(1, () => !!M.ball));
  assert.ok(a.vy > 0.8, `elle file (${a.vy.toFixed(2)} m/s)`);
});
test('volcan : la bille du rail de la liane passe au-dessus du totem', async () => {
  const { w, M } = await play('volcan');
  for (const v of [2, 2.3, 2.6]) {
    const b = w.addBall(w.table.ramps.liane.p[0], 0.6);
    b.vy = v;
    let high = false, t = 0;
    for (; t < 8 && b.y > (high ? 0.42 : 0.3); t += DT) (w.step(), (high ||= b.track && b.x > M.shape.ax - 0.04 && b.y < 0.55));
    assert.ok(high && t < 8, `lancée à ${v} m/s : ${b.x.toFixed(3)}, ${b.y.toFixed(3)}`);
    w.removeBall(b);
  }
});
test('titan : la capsule amarrée attend son tir, le filet anti-blocage ne la retire pas', async () => {
  const { w, g, go, M } = await play('titan');
  g.rouse();
  go(0.6);
  const b = w.addBall(DOCK.x, DOCK.y + 0.01);
  go(45, () => {
    for (const o of w.balls) if (o !== b && !o.captive) Object.assign(o, { x: 0.2, y: 0.3, z: 0.0135, vx: 0, vy: 0.3 * Math.sin(40 * w.time), vz: 0 }); // l'autre reste en jeu, loin d'elle
  });
  assert.ok(w.balls.includes(b) && M.ball === b);
});
test('rangé, aucun mécanisme ne touche la bille ; et la bille perdue le range', async () => {
  for (const id of TABLES) {
    const { g, M } = await play(id);
    if (id === 'volcan') continue;
    assert.ok(!M.out && !M.ball, id);
    g.rouse();
    assert.ok(M.out, id);
    g.ready();
    assert.ok(!M.out && !g.machine.on, id);
  }
});
test('six sceaux de nature différente allument le final ; le gagner les efface et relève les exigences', async () => {
  for (const id of TABLES) {
    const { g } = await play(id);
    assert.equal(g.ready4final, false);
    for (const k of SEALS) g.seal(k);
    assert.ok(g.ready4final, id);
    g.startMode();
    assert.ok(g.mode.final, id);
    const need = g.asks('missions');
    for (const s of [...g.rules.main]) { g.flash.clear(); g.pays(s); }
    g.pays(g.rules.final.shot);
    assert.equal(g.finals, 1, id);
    assert.equal(g.seals.size, 0);
    assert.equal(g.asks('missions'), need + 1);
  }
});
test('un tir paie à la fois le jackpot et la mission ; le chrono attend pendant un multibille', async () => {
  const { g, go } = await play('foire');
  g.choice = 1;
  g.startMode(); // Vertige : russes et tour
  g.begin('roue');
  const { score } = g, left = g.mode.until - g.now;
  g.shot('russes');
  assert.equal(g.mode.count, 1);
  assert.equal(g.multi.hits, 1);
  assert.ok(g.score - score > 2 * 1250000, 'le jackpot double pendant une mission');
  g.queue = [];
  go(2);
  assert.ok(Math.abs(g.mode.until - g.now - left) < 0.1, 'chrono arrêté');
});
test('mystère : les quatre couloirs l’allument, le trou des missions le donne', async () => {
  const { g } = await play('automate');
  for (const n of ['g', 'g2', 'd', 'd2']) g.sensor({ name: `retour-${n}`, ball: { vy: -1 } });
  assert.ok(g.mystery && g.wanted('coeur'));
  g.chain('coeur');
  assert.equal(g.mystery, false);
  assert.equal(g.mysteries, 1);
  assert.equal(g.asks('jouet') + g.asks('missions') + g.asks('adresse'), 9, 'un pas de moins');
});
test('aide au tir : trois tops, puis le verdict, trop tôt ou trop tard', async () => {
  const { w } = await play('foire'), c = new Coach({ tour: { g: [[0.2, 0.7, 0.8, 24]] } }), f = w.flippers[0];
  const b = { x: f.px + 0.1 * f.length, y: f.py + 0.01, z: 0.0135, vx: 0.1, vy: -0.05 };
  w.balls = [b];
  const beats = [];
  let t = 1;
  for (; b.x < f.px + 0.8 * f.length; t += 0.005) { beats.push(...c.tick(t, w, ['tour'])); b.vx += 0.344 * 0.005; b.x += b.vx * 0.005; }
  assert.deepEqual(beats, [0, 0, 1]);
  const judge = (u) => { c.judged = -9; f.pressed = false; c.tick(t += 1, w, ['tour']); b.x = f.px + u * f.length; f.pressed = true; c.tick(t += 0.005, w, ['tour']); return Math.sign(c.verdict.off); };
  assert.deepEqual([judge(0.5), judge(0.75), judge(0.95)], [-1, 0, 1]);
  void DT;
});
