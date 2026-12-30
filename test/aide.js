// Ce que partagent les tests de la descente.
import assert from 'node:assert/strict';

/** Mène une mission à son terme, tir après tir. */
export function finish(g) {
  const { phase } = g;
  for (let i = 0; i < 200 && !g.offer && g.phase === phase; i++) {
    if (g.begun !== g.task) g.begins();
    g.hit(g.aims()[0], null, true);
  }
}
/** Mène un acte à son terme : deux missions et le gardien, un premier bonus `mid`, puis `id`, et la fenêtre s'ouvre. */
export function win(g, id, mid = 'masse') {
  for (let i = 0; i < 9 && !(g.phase === 2 && g.offer); i++) {
    if (!g.offer) { finish(g); continue; }
    g.offerAt = 0; g.offer[0] = mid;
    assert.ok(g.choose(0));
    g.chosenAt = -9;
    g.present(g.now);
  }
  assert.ok(g.offer, 'le gardien vaincu, le choix est proposé');
  g.offerAt = 0;
  if (id) g.offer[1] = id;
  assert.ok(g.orange(g.hatch.choices[1]));
  assert.ok(g.open);
}
