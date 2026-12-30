// Un trou visé doit avaler la bille, même lancée fort ; et la rendre à un batteur, jamais entre les deux.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TABLES, giveBack, swallow } from '../tools/trous.mjs';

for (const [id, names] of Object.entries(TABLES)) for (const name of names) {
  test(`${id} : ${name} avale les tirs directs et rend une bille jouable`, async () => {
    const { build, opening } = await import(`../src/tables/${id}/plan.js`);
    for (const part of swallow(build, opening, name, [1.2, 2.2, 3])) assert.ok(part >= 60, `${part} % des tirs entrent`);
    const { milieu, dehors, coincee } = giveBack(build, opening, name, 12);
    assert.deepEqual([milieu, dehors, coincee], [0, 0, 0], 'au milieu, dehors, coincée');
  });
}
