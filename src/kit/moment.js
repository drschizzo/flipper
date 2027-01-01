// Un grand moment : la caméra entre dans l'objet vedette de la table, et l'on y joue autrement, avec les deux mêmes boutons.
// Pendant ce temps, toutes les tables s'arrêtent ; elles reprennent ensuite où elles en étaient. Sans chef d'orchestre
// (`staged`), comme au banc d'essai, la table garde son mécanisme ordinaire.
import { TICK } from './clock.js';

export const IN = 1.15, OUT = 1.35; // (s) entrer dans l'objet ; en ressortir

/** Ajoute à une table son grand moment : un par partie. Elle l'ouvre par `engage`, et `resume(won)` en tire les conséquences. */
export const WithMoment = (Base) => class extends Base {
  start() { Object.assign(this, { moment: null, tried: false }); super.start(); }
  engage(moment) { Object.assign(this, { moment, tried: true }); }
};

/** Mène la partie à travers les grands moments. */
export class Conductor {
  constructor(play) {
    Object.assign(this, { play, lag: 0, t: 0, hands: [false, false] });
    for (const g of play.games) g.staged = true;
  }
  get moment() { return this.play.game.moment ?? null; }
  /** Vrai : le bouton commande le grand moment, et non les batteurs. */
  steer(side, on) {
    this.hands[side] = on;
    if (!this.moment) return false;
    this.moment.hold(side, on);
    return true;
  }
  /** `t` : le temps du joueur. Celui des tables prend du retard, à chaque moment, de sa durée. */
  advance(t, heard) {
    for (;;) {
      const next = (Math.floor(this.t / TICK + 1e-6) + 1) * TICK;
      if (next > t + 1e-9) break;
      this.t = next;
      if (this.moment) this.lag += TICK, this.beat();
      else this.play.advance(next - this.lag, heard);
    }
    if (!this.moment) this.play.advance(t - this.lag, heard);
  }
  beat() {
    const { game } = this.play, m = game.moment;
    m.step(TICK);
    game.during?.(m);
    if (!m.done) return;
    game.moment = null;
    game.resume(m.won);
    for (const f of game.world.flippers) f.pressed = !!this.hands[f.side > 0 ? 0 : 1] && !game.tilted; // un bouton encore tenu redevient un batteur
  }
}
