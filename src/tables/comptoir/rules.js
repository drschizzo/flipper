// Le Comptoir : toucher les trois cibles ouvre la fenêtre, et l'on tombe dans la table du dessous.
import { Game as Base } from '../../kit/game.js';
import { Hatched } from '../../kit/hatch.js';

export const RULES = {
  main: [], modes: [], multis: {}, intro: 'verre',
  labels: { 'cible-1': ['BIEN VISÉ', 100000], 'cible-2': ['BIEN VISÉ', 100000], 'cible-3': ['BIEN VISÉ', 100000] },
  final: { shot: '', lost: ['', ''] },
};
/** Ce que le salon montre de la table, dans l'ordre où l'on joue. */
export const TOUR = { 'cible-1': ['La cible de gauche'], 'cible-2': ['La cible du fond'], 'cible-3': ['La cible de droite'], bouee: ['Les bouées, pour les points'], fenetre: ['La fenêtre s’ouvre : tombez'] };
export const BLADES = 3;

const HATCH = { need: BLADES, keys: [1, 2, 3], choices: [1, 2, 3], opens: 'LA FENÊTRE S’OUVRE', what: 'CIBLES À TOUCHER', whatDark: 'BOUÉES À TOUCHER', pick: 'UNE CIBLE, UN BONUS', scene: 'verre' };

export class Game extends Hatched(Base, HATCH) {
  constructor(world) { super(world, RULES); }
  fresh() { this.shut(); }
  ready() { this.table.well.since = 0; }
  event(e) {
    // La nuit, ce sont les bouées qui brillent ; les cibles ne servent plus qu'à choisir.
    if (e.type === 'bumper' && this.night && !this.offer) this.orange(e.shape.index + 1);
    if (e.type !== 'target') return false;
    if (this.night && !this.offer ? true : !this.orange(Number(e.name.at(-1))) && !this.offer) this.add(20000);
    return true;
  }
  tick(now) { this.present(now); }
  /** Bouée `i` à toucher ? */
  glows(i) { return !!this.night && !this.offer && this.isOrange(i + 1); }
  wants(shot) { return shot.startsWith('cible-') ? !(this.night && !this.offer) && this.isOrange(Number(shot.at(-1))) : null; }
  /** Pointillés de la cible à la fenêtre : la lumière y court quand la lame rentre. */
  lamp(name, n, blink) {
    if (!name.startsWith('fil-')) return 0.1;
    const from = this.blades.get(Number(name[4])), step = n - 1;
    if (this.open) return (this.now * 2.2 - step / 3 + 9) % 1 < 0.4 ? 1 : 0.12;
    if (from === undefined) return 0.05;
    const t = this.now - from - step * 0.13;
    return t < 0 ? 0.05 : Math.max(0.35, 1.6 - t * 1.5);
  }
  place() { return this.open ? 'ouvert' : null; }
  where() { return this.open ? 'TOMBEZ DANS LA FENÊTRE' : this.offer ? 'CHOISISSEZ VOTRE BONUS' : `BILLE ${this.ball} · ${this.left} ${this.night ? HATCH.whatDark : HATCH.what}`; }
  /** Le panneau, comme dans les tables du dessous : ici, une seule chose à faire. */
  get quest() {
    if (!this.nested || this.over) return null;
    const what = this.night ? 'TOUCHEZ LES TROIS BOUÉES' : 'TOUCHEZ LES TROIS CIBLES', done = BLADES - this.left;
    return { act: 'POUR COMMENCER', title: this.open ? 'LA FENÊTRE EST OUVERTE' : this.offer ? 'CHOISISSEZ UN BONUS' : 'LE COMPTOIR', charge: null, steps: this.open || this.offer ? [] : [{ text: what, need: BLADES, done, now: true }], hint: this.open ? 'Laissez-vous tomber dans la fenêtre' : this.offer ? 'Visez l’une des trois cibles' : null };
  }
  mood(now) { return this.open ? 1 + 0.35 * Math.sin(now * 8) : 0.9 + 0.1 * Math.sin(now * 1.3); }
}
