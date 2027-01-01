// Ce que partagent les tests de la descente.
import assert from 'node:assert/strict';

/** Mène une mission à son terme, tir après tir. */
export function finish(g) {
  const { phase } = g;
  for (let i = 0; i < 200 && !g.open && g.phase === phase; i++) {
    if (g.begun !== g.task) g.begins();
    g.hit(g.aims()[0], null, true);
  }
}
/** Mène un acte à son terme : deux missions et le gardien ; la fenêtre s'ouvre. */
export function win(g) {
  for (let i = 0; i < 4 && !g.open; i++) finish(g);
  assert.ok(g.open, 'le gardien vaincu, la fenêtre s’ouvre');
}
/** Dans la machine, rien ne reste en poche : la table d'après se joue sans bonus. */
export const bare = (d) => { if (d.run) d.run.bag = []; };
/** Laisse la bille traverser la machine jusqu'à la table du dessous. */
export function cross(d, run) {
  for (let i = 0; i < 1600 && d.state === 'plonge'; i++) run(0.02);
  assert.equal(d.state, 'jeu', 'elle est arrivée en bas');
}
