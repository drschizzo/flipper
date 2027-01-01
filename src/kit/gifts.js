// Les bonus de la Descente, gagnés dans l'envers du flipper. Cinq seulement, une phrase chacun, un effet que l'on voit ; ils
// valent pour la table où l'on arrive, puis tout est à regagner au passage suivant.
import { AXIS } from './cabinet.js';

/** `enamel` : sa couleur, la même partout ; `glow` : celle de ses ampoules. */
export const GIFTS = {
  jumelle: { name: 'JUMELLE', text: 'UNE BILLE DE PLUS EN JEU', enamel: ['#c42a66', '#3f0a22'], glow: [1, 0.2, 0.42] },
  double: { name: 'POINTS ×2', text: 'TOUT COMPTE DOUBLE', enamel: ['#c89a22', '#3d2a06'], glow: [1, 0.72, 0.16] },
  foudre: { name: 'FOUDRE', text: 'HUIT BOUÉES : UN TIR OFFERT', enamel: ['#2f78e0', '#0a1c48'], glow: [0.2, 0.52, 1] },
  renvoi: { name: 'RENVOI', text: 'LES CÔTÉS RENDENT LA BILLE', enamel: ['#2c9c5e', '#07311d'], glow: [0.16, 1, 0.42] },
  ressort: { name: 'RESSORT', text: 'IL SAUVE UNE BILLE AU MILIEU', enamel: ['#7c50d8', '#1d0f45'], glow: [0.55, 0.3, 1] },
};
export const SPRING = { x: AXIS, y: 0.086, half: 0.034 };
const STRIKES = 8, CROWD = 4; // bouées qui remplissent la jauge d'un tir offert ; billes en jeu au plus : au-delà, on ne lit plus rien
const REST = 20; // (s) avant qu'un couloir qui a servi se réarme

/** Ce que l'on porte sur la table `game`. */
export class Gifts {
  constructor(ids, game) { Object.assign(this, { ids: [...ids], game, left: 0, firedAt: -9, zapAt: -9, spent: {}, seen: null }); this.wind(); }
  has(id) { return this.ids.includes(id); }
  get name() { return this.ids.length > 1 ? `${this.ids.length} BONUS` : GIFTS[this.ids[0]].name; }
  get text() { return this.ids.length > 1 ? this.ids.map((k) => GIFTS[k].name).join(' · ') : GIFTS[this.ids[0]].text; }
  /** Le ressort est-il bandé ? */
  get ready() { return this.left > 0; }
  wind() { this.left = this.has('ressort') ? 1 : 0; }
  /** La bille vient d'arriver du dessus : sa jumelle la suit. */
  arrive(land) {
    const { game: g } = this;
    if (this.has('jumelle')) g.after(0.9, () => Object.assign(g.world.addBall(2 * AXIS - land.x, land.y, land.z), { vx: -land.vx, vy: land.vy }));
  }
  /** Une bille neuve attend au lanceur ; en prolongations, on joue avec ce qui reste. */
  ball() {
    const { game: g } = this;
    if (g.bout) return;
    this.wind();
    if (this.has('jumelle') && g.playing.length + g.queue.length < CROWD) g.serve(true);
  }
  /** Chaque événement de la table. */
  feel(e) {
    const { game: g } = this;
    if (e.type !== 'bumper' || !this.has('foudre') || g.now < this.zapAt + 0.15) return;
    this.zapAt = g.now;
    g.deal(Math.ceil(g.hatch.full / STRIKES));
  }
  tick() {
    const { game: g } = this, { now } = g;
    if (this.has('double')) {
      if (g.score > (this.seen ??= g.score)) g.score += g.score - this.seen;
      this.seen = g.score;
    }
    if (g.over || g.tilted) return;
    if (this.has('renvoi') && !g.bout) for (const s of ['g', 'd']) {
      if (g.kickback[s]) this.spent[s] = null;
      else if (now > (this.spent[s] ??= now) + REST) g.kickback[s] = true;
    }
    if (!this.ready || now <= (Number.isFinite(g.saveUntil) ? g.saveUntil : Infinity)) return;
    const b = g.playing.find((o) => !o.held && o.vy < 0 && o.y <= SPRING.y && o.y >= 0.04 && Math.abs(o.x - SPRING.x) <= 0.07);
    if (!b) return;
    this.left--;
    this.firedAt = now;
    Object.assign(b, { vy: 2, vx: (SPRING.x - b.x) * 5 });
    g.world.emit('kick', { name: 'ressort', x: b.x, y: b.y, strength: 1 });
    g.say('LE RESSORT !', 'REPRENEZ LA MAIN', 1.8);
  }
}
