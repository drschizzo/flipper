// L'intérieur des objets vedettes : un décor par table, chargé avec elle.
import { FEATS } from '../../kit/moments.js';
import { KINDS } from '../../kit/feats.js';
import { Keyhole } from '../lock.js';
import { Inside } from './stage.js';

const DECORS = import.meta.glob(['./*.js', '!./index.js', '!./stage.js', '!./stuff.js']), STEP = 0.02;
/** Trois instants de ce que l'on y joue, pour la répétition : en cours, gagné, perdu. */
function samples(id) {
  const { kind, o } = FEATS[id], run = (end) => {
    const m = new KINDS[kind](null, 7, o);
    while (m.t < 4 && m.live | (m.mode === 'entre')) { if (Math.floor(m.t * 2) !== Math.floor((m.t - STEP) * 2)) m.hold(Math.floor(m.t * 2) % 2, true), m.hold(0, false), m.hold(1, false); m.step(STEP); }
    if (!m.live) m.turn('joue');
    if (end) { m.turn(end); m.step(STEP); m.since = 0.5; }
    return m;
  };
  return [run(), run('gagne'), run('perdu')];
}
/** Pour chaque table qui a son grand moment : de quoi le dessiner. `full` : l'image partagée où se peint le décor pendant que l'iris s'ouvre. */
export async function insides(renderer, machines, full) {
  const list = new Map();
  for (const m of machines) {
    const { id } = m.entry, { game } = m;
    if (!game.engage) continue;
    if (!FEATS[id]) list.set(game, new Keyhole(renderer, m, full, game.door));
    else list.set(game, new Inside(renderer, m, full, { ...(await DECORS[`./${id}.js`]()).default(), samples: () => samples(id) }));
    await new Promise((r) => setTimeout(r));
  }
  return list;
}
