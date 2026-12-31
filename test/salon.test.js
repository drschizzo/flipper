// Le salon : la caméra commune des photos, et le relevé de chaque table.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync } from 'node:fs';
import { DESCENT } from '../src/tables/list.js';
import { lens } from '../src/ui/pose.js';
import { releve, shots } from '../src/ui/releve.js';

test('la table entière tient dans la photo, le lointain plus petit que le proche', () => {
  const see = lens();
  for (const [x, y, z] of [[-0.02, -0.05, 0.1], [0.62, -0.05, -0.09], [-0.02, 1.46, 0.3], [0.62, 1.46, 0.3]]) { const [u, v] = see(x, y, z); assert.ok(u > 0 && u < 1 && v > 0 && v < 1, `${x},${y} → ${u.toFixed(2)},${v.toFixed(2)}`); }
  assert.ok(see(0.3, 1.2)[2] < see(0.3, 0)[2]);
  assert.ok(see(0.3, 0.6, 0.3)[1] < see(0.3, 0.6, 0)[1], 'monter, c’est monter à l’image');
});
test('chaque table a sa photo, un relevé fini, et des tirs à montrer', async () => {
  for (const { id } of DESCENT) {
    assert.ok(existsSync(new URL(`../public/vignettes/${id}.webp`, import.meta.url)), id);
    const [{ build }, { RULES }] = await Promise.all([import(`../src/tables/${id}/plan.js`), import(`../src/tables/${id}/rules.js`)]), plan = build();
    for (const [pen, list] of Object.entries(releve(plan))) for (const p of list.flat()) assert.ok(p.length === 3 && p.every(Number.isFinite), `${id} : ${pen}`);
    const list = shots(plan, RULES.labels);
    assert.ok(list.length >= (id === 'comptoir' ? 1 : 5), `${id} : ${list.length} tirs`);
    for (const { name, path } of list) assert.ok(name && path.every((p) => p.every(Number.isFinite)), `${id} : ${name}`);
  }
});
