// La page de règles dit vrai : chaque tir a sa place sur l'épure, chaque multibille son explication.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { place } from '../src/ui/epure.js';
import { NOTICE } from '../src/ui/notice.js';
import { phrase, short } from '../src/ui/outils.js';

const ANYWHERE = new Set(['proie', 'tourniquet', 'portail', 'colosse', 'griffe', 'perle', 'balancier']); // ils courent, ou sont partout
test('chaque tir cité par les règles se trouve sur le plan', async () => {
  for (const id of Object.keys(NOTICE)) {
    const [{ build }, { RULES, ACT, ENGINE }] = await Promise.all([import(`../src/tables/${id}/plan.js`), import(`../src/tables/${id}/rules.js`)]), plan = build(), N = NOTICE[id];
    const keys = [...Object.keys(RULES.labels), ...N.more.map((q) => q[0]), N.engine[0], ...Object.values(N.multis).map((q) => q[0]), ...Object.values(RULES.multis).flatMap((m) => m.jack ?? []), ...[...ACT.missions, ACT.boss].flatMap((m) => m.steps.flatMap((s) => s.shots))];
    for (const k of new Set(keys)) {
      if (ANYWHERE.has(k)) continue;
      const p = place(plan, k);
      assert.ok(p?.at?.every(Number.isFinite), `${id} : ${k}`);
      assert.ok(p.at[0] > 0 && p.at[0] < 0.6 && p.at[1] > 0.3 && p.at[1] < 1.25, `${id} : ${k} hors du plateau`);
    }
    assert.deepEqual(Object.keys(N.multis).sort(), Object.keys(RULES.multis).filter((k) => k !== 'folie').sort(), `${id} : multibilles`);
    assert.equal(N.engine[0], ENGINE.key);
    assert.ok(RULES.multis[RULES.ledger.big].superShot, `${id} : le sceau du super jackpot peut se gagner`);
    assert.equal(ACT.missions.length, 5);
  }
});
test('les capitales de l’afficheur deviennent des phrases', () => {
  assert.equal(phrase('CONSULTEZ MADAME ZORA'), 'Consultez madame Zora');
  assert.equal(phrase('L’ÉCLUSE'), 'L’écluse');
  assert.equal(phrase('T-I-T-A-N'), 'T-I-T-A-N');
  assert.equal(short(1500000), '1,5 M');
});
