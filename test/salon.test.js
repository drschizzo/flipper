// Le salon : la caméra commune des photos, et le relevé de chaque table.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync, readFileSync } from 'node:fs';
import { COUNTER, TABLES } from '../src/tables/list.js';
import { TEINTES } from '../src/ui/teintes.js';
import { ALPHABET } from '../src/view/lettres.js';
import { POCHOIRS } from '../tools/pochoirs.js';
import { Rail, Roule } from '../src/ui/rail.js';
import { lens } from '../src/ui/pose.js';
import { releve, shots } from '../src/ui/releve.js';

test('la table entière tient dans la photo, le lointain plus petit que le proche', () => {
  const see = lens();
  for (const [x, y, z] of [[-0.02, -0.05, 0.1], [0.62, -0.05, -0.09], [-0.02, 1.46, 0.3], [0.62, 1.46, 0.3]]) { const [u, v] = see(x, y, z); assert.ok(u > 0 && u < 1 && v > 0 && v < 1, `${x},${y} → ${u.toFixed(2)},${v.toFixed(2)}`); }
  assert.ok(see(0.3, 1.2)[2] < see(0.3, 0)[2]);
  assert.ok(see(0.3, 0.6, 0.3)[1] < see(0.3, 0.6, 0)[1], 'monter, c’est monter à l’image');
});
test('chaque table a sa photo, un relevé fini, et des tirs à montrer', async () => {
  for (const { id } of TABLES) {
    assert.ok(existsSync(new URL(`../public/vignettes/${id}.webp`, import.meta.url)), id);
    const [{ build }, { RULES, TOUR }] = await Promise.all([import(`../src/tables/${id}/plan.js`), import(`../src/tables/${id}/rules.js`)]), plan = build();
    for (const [pen, list] of Object.entries(releve(plan))) for (const p of list.flat()) assert.ok(p.length === 3 && p.every(Number.isFinite), `${id} : ${pen}`);
    const list = shots(plan, TOUR ?? RULES.labels);
    assert.ok(list.length >= 5, `${id} : ${list.length} tirs`);
    for (const { name, path } of list) assert.ok(name && path.every((p) => p.every(Number.isFinite)), `${id} : ${name}`);
  }
});
test('le salon a les couleurs des tables, et la police de quoi écrire leurs noms', () => {
  for (const { id } of TABLES) {
    const ink = readFileSync(new URL(`../src/tables/${id}/encre.js`, import.meta.url), 'utf8'), [, wire, trim] = ink.match(/rails = \{ wire: '(\w+)', trim: '(\w+)' \}/), hex = (k) => ink.match(new RegExp(`\\b${k}: \\{ hex: '(#\\w{6})'`))[1];
    assert.deepEqual(TEINTES[id], [hex(wire), hex(trim)], id);
  }
  const said = [COUNTER, ...TABLES].map((t) => t.title).join('') + 'One more table? Descente Composer Recommencer Tout effacer Jouer S’entraîner 0123456789/5 Essayer une bille Règles Quitter la composition Retirer de l’étage Pas encore rencontrée tables au plus En faire la proie, à sa place tout en bas Partir Tirer au sort Annuler Trop tôt · ms Trop tard Juste Rester Tomber Leçon acquise L’épreuve vous résiste vous garde garde sa clef La grande folie Étage 2 Une bille à gagner';
  for (const c of said.toUpperCase()) assert.ok(ALPHABET.G[c] || ALPHABET.MARKS[c], `« ${c} » manque`);
});
test('la bille du rail s’arrête au cran visé, en tombant comme en remontant ; le rail se calme', () => {
  globalThis.matchMedia ??= () => ({ matches: false });
  const b = new Roule(), rail = new Rail();
  b.update(0.016, 100);
  for (const goal of [600, 80, 110, 96]) { b.go(); for (let i = 0; i < 150; i++) b.update(0.016, goal); assert.ok(b.held && b.y === goal, `${goal} : ${b.y}`); }
  rail.hang(30, 0, 800); rail.pluck(0.5, 1100); rail.update(0.016); assert.ok(!rail.still);
  for (let i = 0; i < 180; i++) rail.update(0.016);
  assert.ok(rail.still && rail.u.every(Number.isFinite));
});
test('chaque table encrée a son motif au pochoir, et ses deux photos', () => {
  for (const { id } of TABLES) {
    assert.ok(POCHOIRS[id], id);
    for (const n of ['eteint', 'allume']) assert.ok(existsSync(new URL(`../public/decors/${id}-${n}.webp`, import.meta.url)), `${id}-${n}`);
  }
});
test('la liste laisse passer la souris vers la table, mais ses boutons la gardent', () => {
  const css = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(css, /#menu \.liste \{[^}]*pointer-events: none/);
  assert.match(css, /#menu \.liste :is\(a, button\) \{[^}]*pointer-events: auto/);
});
