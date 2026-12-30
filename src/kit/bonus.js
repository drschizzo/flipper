// Les bonus de la descente : on en touche un pour tomber, il agit dès l'arrivée sur la table du dessous.
import { AXIS, LANE } from './cabinet.js';

/** `play` : change la façon de jouer ; les autres font aller plus vite. `tint` : teinte de la bille ; `at` : proposé pour cette seule table ;
 *  `more` : ce qu'il devient, choisi une deuxième fois. */
export const BONUS = {
  jumelle: { name: 'JUMELLE', text: 'DEUX BILLES À CHAQUE FOIS', play: true, tint: [1, 0.62, 0.5], more: ['TRIPLETTE', 'TROIS BILLES À CHAQUE FOIS'] },
  docile: { name: 'DOCILE', text: 'EN L’AIR, VOS BATTEURS LA DÉVIENT', play: true, tint: [0.45, 0.8, 1], more: ['TRÈS DOCILE', 'ILS LA DÉVIENT PLUS FORT'] },
  ralenti: { name: 'RALENTI', text: 'LE TEMPS RALENTIT PRÈS DES BATTEURS', play: true, tint: [0.72, 1, 0.72], more: ['GRAND RALENTI', 'LE TEMPS S’ARRÊTE PRESQUE'] },
  double: { name: 'DOUBLE', text: 'CHAQUE COUP COMPTE DEUX FOIS', tint: [1, 0.76, 0.28], more: ['TRIPLE', 'CHAQUE COUP COMPTE TROIS FOIS'] },
  bord: { name: 'À BORD', text: 'ENCORE UNE BILLE DANS LA ROUE !', at: 'foire' },
  midi: { name: 'DIX HEURES', text: 'DEUX TIRS, ET MIDI SONNE', at: 'automate' },
  quai: { name: 'À QUAI', text: 'ENCORE UNE BILLE, ET L’ON PLONGE', at: 'leviathan' },
  lave: { name: 'LAVE', text: 'ENCORE UNE BILLE, ET IL EXPLOSE', at: 'volcan' },
  gouffre: { name: 'GOUFFRE', text: 'ENCORE UNE BILLE, ET IL REND TOUT', at: 'titan' },
  tournee: { name: 'TOURNÉE', text: 'UNE LAME EST DÉJÀ RENTRÉE', at: 'comptoir' },
  ressort: { name: 'RESSORT', text: 'IL SAUVE UNE BILLE AU MILIEU', more: ['DEUX RESSORTS', 'ILS SAUVENT DEUX BILLES'] },
};
export const TOP = 3; // niveaux d'un même bonus
/** Nom et texte du bonus `id`, choisi pour la `n`-ième fois. */
export function named(id, n = 1) {
  const { name, text, more } = BONUS[id];
  return n < 2 || !more ? [name, text] : n < 3 ? more : [`${more[0]} +`, more[1]];
}
/** Trois bonus différents pour la table `to`, d'abord ceux que l'on ne porte pas, dont un de chaque sorte ; mêmes `seed`, mêmes bonus. */
export function draw(seed, to = 'foire', held = []) {
  let s = (Math.floor(seed) * 48271 + 11) % 2147483647;
  const pick = (list) => list.splice((s = (s * 48271) % 2147483647) % list.length, 1)[0];
  // Porté, un bonus d'une seule table a son équivalent sur la suivante : pas deux fois.
  const ahead = held.some((k) => BONUS[k].at);
  const all = Object.keys(BONUS).filter((k) => !held.includes(k) && (!BONUS[k].at || (BONUS[k].at === to && !ahead)));
  // On les a presque tous : ceux que l'on porte reviennent, un niveau plus haut.
  const again = Object.keys(BONUS).filter((k) => BONUS[k].more && held.includes(k)), level = (k) => held.filter((q) => q === k).length;
  if (all.length < 3) all.push(...again.filter((k) => level(k) < TOP));
  if (all.length < 3) all.push(...again.filter((k) => !all.includes(k)));
  const play = all.filter((k) => BONUS[k].play), fast = all.filter((k) => !BONUS[k].play), three = [pick(play.length ? play : fast), pick(fast.length ? fast : play)];
  three.push(pick([...play, ...fast]));
  return [pick(three), pick(three), pick(three)];
}

export const SPRING = { x: AXIS, y: 0.086, half: 0.034 };

/** Les bonus portés : ils s'ajoutent d'étage en étage, et suivent la table `game`. */
export class Boon {
  constructor(ids, game) {
    this.ids = [].concat(ids);
    Object.assign(this, { game, left: this.count('ressort'), firedAt: -9, rate: 1 });
    this.tint = this.ids.filter((k) => k !== 'jumelle').map((k) => BONUS[k].tint).filter(Boolean).at(-1);
  }
  has(id) { return this.ids.includes(id); }
  /** Niveau : combien de fois on l'a choisi. */
  count(id) { return Math.min(TOP, this.ids.filter((k) => k === id).length); }
  /** Le ressort est-il armé ? */
  get ready() { return this.left > 0; }
  /** Les bonus différents, dans l'ordre où on les a pris. */
  get kinds() { return [...new Set(this.ids)]; }
  /** Le dernier choisi. */
  get id() { return this.ids.at(-1); }
  get name() { return named(this.id, this.count(this.id))[0]; }
  get text() { return named(this.id, this.count(this.id))[1]; }
  get hits() { return 1 + this.count('double'); }
  /** La bille vient d'arriver du dessus. */
  arrive(land) {
    const { game: g } = this;
    for (let i = 0; i < this.count('jumelle'); i++) g.after(0.9 + 0.8 * i, () => { const s = i % 2 ? 1 : -1, b = g.world.addBall(AXIS + s * (land.x - AXIS), land.y, land.z); b.vx = s * land.vx; b.vy = land.vy; });
    if (this.ids.some((k) => BONUS[k].at)) g.aboard?.();
  }
  /** Une bille neuve attend au lanceur. */
  ball() {
    this.left = this.count('ressort');
    for (let i = this.count('jumelle'); i--; ) this.game.serve(true);
  }
  tick(dt) {
    const { game: g } = this, balls = g.playing;
    for (const b of balls) if (!b.known) {
      b.known = true;
      b.tint = this.tint ?? (this.has('jumelle') && balls.length > 1 ? BONUS.jumelle.tint : undefined);
    }
    if (g.over || g.tilted) return void (this.rate = 1);
    if (this.has('docile')) {
      const on = (side) => g.world.flippers.some((f) => f.side === side && f.pressed), push = (on(-1) ? 1 : 0) - (on(1) ? 1 : 0);
      if (push) for (const b of balls) if (!b.held && !b.track && b.y > 0.3 && b.x < LANE.wall) b.vx += (1.4 + this.count('docile')) * push * dt;
    }
    if (this.has('ralenti')) {
      const near = balls.some((b) => !b.held && b.x < LANE.wall && b.y < 0.34 && b.y > 0.07 && b.vy < 0.1 && b.speed > 0.15);
      this.rate += ((near ? 0.62 - 0.12 * this.count('ralenti') : 1) - this.rate) * Math.min(1, dt * 22);
    }
    if (this.has('ressort') && this.ready && g.now > (Number.isFinite(g.saveUntil) ? g.saveUntil : Infinity)) for (const b of balls) {
      if (b.held || b.vy >= 0 || b.y > SPRING.y || b.y < 0.04 || Math.abs(b.x - SPRING.x) > 0.07) continue;
      this.left--;
      this.firedAt = g.now;
      Object.assign(b, { vy: 2, vx: (SPRING.x - b.x) * 5 });
      g.world.emit('kick', { name: 'ressort', x: b.x, y: b.y, strength: 1 });
      g.say('LE RESSORT !', 'REPRENEZ LA MAIN', 1.8);
      break;
    }
  }
}
