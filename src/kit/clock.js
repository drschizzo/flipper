// Les règles avancent au même pas fixe quel que soit l'écran : mêmes appuis, même partie, à 60 comme à 120 images/s.
export const TICK = 0.005; // (s) vingt pas de physique

/** Mène la table jusqu'à l'instant `t` ; les règles passent à chaque multiple de TICK. `heard` : événements frais. */
export function advance(world, game, t, heard = () => {}) {
  for (;;) {
    const next = (Math.floor(world.time / TICK + 1e-6) + 1) * TICK;
    if (next > t + 1e-9) break;
    world.advance(next);
    heard(world.events);
    for (const e of world.events) game.on(e);
    world.events.length = 0;
    game.update();
  }
  world.advance(t);
  heard(world.events); // le son n'attend pas le prochain passage des règles
}
