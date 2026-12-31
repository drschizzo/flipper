// Les bonus de la descente. Une jauge se charge ; pleine, elle réussit un tir de la mission à votre place. Chaque bonus
// change ce qui la charge, ou ce qui garde la bille. Quatre familles, faites pour se répondre : on se construit une façon de jouer.
import { AXIS, LANE } from './cabinet.js';

/** `tint` : teinte de la bille, et couleur de la famille à l'image. */
export const FAMILIES = {
  nombre: { name: 'NOMBRE', tint: [1, 0.55, 0.62] },
  force: { name: 'FORCE', tint: [1.25, 1.05, 0.72] },
  etincelle: { name: 'ÉTINCELLE', tint: [0.42, 0.72, 1.15] },
  garde: { name: 'GARDE', tint: [0.55, 1.05, 0.62] },
};
/** `more` : ce qu'il devient, choisi une deuxième fois ; `rare` : proposé seulement si l'on porte déjà un bonus de sa famille. */
export const BONUS = {
  jumelle: { family: 'nombre', name: 'JUMELLE', text: 'UNE BILLE DE PLUS À CHAQUE FOIS', more: ['TRIPLETTE', 'DEUX BILLES DE PLUS'] },
  carambole: { family: 'nombre', name: 'CARAMBOLE', text: 'DEUX BILLES SE COGNENT : JAUGE +1', more: ['CARAMBOLE +', 'DEUX BILLES SE COGNENT : JAUGE +2'] },
  releve: { family: 'nombre', name: 'RELÈVE', text: 'EN MULTIBILLE, UNE PERDUE REVIENT', more: ['RELÈVE +', 'ELLE REVIENT PLUS SOUVENT'] },
  essaim: { family: 'nombre', rare: true, name: 'ESSAIM', text: 'TIR RÉUSSI : JAUGE +2 PAR AUTRE BILLE', more: ['GRAND ESSAIM', 'TIR RÉUSSI : +3 PAR AUTRE BILLE'] },
  masse: { family: 'force', name: 'MASSE', text: 'TIR RÉUSSI : JAUGE +2', more: ['ENCLUME', 'TIR RÉUSSI : JAUGE +4'] },
  elan: { family: 'force', name: 'ÉLAN', text: 'TIR À PLEINE VITESSE : JAUGE ×2', more: ['PLEIN ÉLAN', 'PLUS BESOIN D’ALLER SI VITE'] },
  serie: { family: 'force', name: 'SÉRIE', text: 'TIRS ENCHAÎNÉS : JAUGE +2, +4, +6', more: ['LONGUE SÉRIE', 'ENCHAÎNEZ : JUSQU’À +10'] },
  grace: { family: 'force', rare: true, name: 'DOUBLE FRAPPE', text: 'UN TIR SUR TROIS COMPTE DOUBLE', more: ['MARTEAU', 'UN TIR SUR DEUX COMPTE DOUBLE'] },
  foudre: { family: 'etincelle', name: 'FOUDRE', text: 'CHAQUE BOUÉE : JAUGE +1', more: ['ORAGE', 'CHAQUE BOUÉE : JAUGE +2'] },
  fronde: { family: 'etincelle', name: 'FRONDE', text: 'ÉLASTIQUE PUIS TIR RÉUSSI : JAUGE +4', more: ['CATAPULTE', 'ÉLASTIQUE PUIS TIR : JAUGE +8'] },
  dynamo: { family: 'etincelle', name: 'DYNAMO', text: 'LES TOURNIQUETS CHARGENT LA JAUGE', more: ['TURBINE', 'ILS LA CHARGENT PLUS VITE'] },
  arc: { family: 'etincelle', rare: true, name: 'RÉSERVE', text: 'LA JAUGE REPART D’UN TIERS', more: ['GRANDE RÉSERVE', 'LA JAUGE REPART DE LA MOITIÉ'] },
  ressort: { family: 'garde', name: 'RESSORT', text: 'IL SAUVE UNE BILLE AU MILIEU', more: ['DEUX RESSORTS', 'ILS SAUVENT DEUX BILLES'] },
  ralenti: { family: 'garde', name: 'RALENTI', text: 'LE TEMPS RALENTIT PRÈS DES BATTEURS', more: ['GRAND RALENTI', 'LE TEMPS S’ARRÊTE PRESQUE'] },
  renvoi: { family: 'garde', name: 'RENVOI', text: 'COULOIRS EXTÉRIEURS : RENVOI, JAUGE +3', more: ['DOUBLE RENVOI', 'ILS SE RECHARGENT PLUS VITE'] },
  revanche: { family: 'garde', rare: true, name: 'REVANCHE', text: 'BILLE SAUVÉE : JAUGE ×2, 8 SECONDES', more: ['VENDETTA', 'JAUGE ×2, 14 SECONDES'] },
};
export const TOP = 2; // niveaux d'un même bonus
const CROWD = 4; // billes libres au plus : au-delà, on ne lit plus rien
/** Nom et texte du bonus `id`, choisi pour la `n`-ième fois. */
export function named(id, n = 1) {
  const { name, text, more } = BONUS[id];
  return n < 2 ? [name, text] : more;
}
/** Trois bonus différents ; mêmes `seed`, mêmes bonus. L'un prolonge la famille la plus portée, un autre en ouvre une autre. */
export function draw(seed, held = []) {
  let s = (Math.floor(seed) * 48271 + 11) % 2147483647;
  const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647, family = (k) => BONUS[k].family;
  for (let i = 0; i < 3; i++) rnd();
  const count = (f) => held.filter((k) => family(k) === f).length, level = (k) => held.filter((q) => q === k).length;
  const three = [], can = (test = () => true) => Object.keys(BONUS).filter((k) => !three.includes(k) && level(k) < TOP && (!BONUS[k].rare || count(family(k))) && test(k));
  const pick = (list) => {
    if (!list.length) return false;
    const weight = (k) => (BONUS[k].rare ? 1 : 3);
    let r = rnd() * list.reduce((a, k) => a + weight(k), 0);
    three.push(list.find((k) => (r -= weight(k)) <= 0) ?? list.at(-1));
    return true;
  };
  const lead = Object.keys(FAMILIES).reduce((a, f) => (count(f) > count(a) ? f : a));
  if (held.length) pick(can((k) => family(k) === lead));
  // Ensuite, des familles qu'on n'a pas encore devant soi ; à défaut, ce qui reste.
  while (three.length < 3) if (!(!held.length || three.length < 2 ? pick(can((k) => !three.some((q) => family(q) === family(k)))) : false) && !pick(can()) && !pick(Object.keys(BONUS).filter((k) => !three.includes(k)))) break;
  // Mélangés : la place d'une plaque ne dit rien.
  for (let i = 2; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)) % (i + 1); [three[i], three[j]] = [three[j], three[i]]; }
  return three;
}

export const SPRING = { x: AXIS, y: 0.086, half: 0.034 };
const free = (b) => !b.held && !b.captive && !b.locked;

/** Les bonus portés : ils s'ajoutent, d'acte en acte, et suivent la table `game`. */
export class Boon {
  constructor(ids, game) {
    this.ids = [].concat(ids);
    Object.assign(this, { game, left: this.count('ressort'), firedAt: -9, rate: 1, blows: 0, streak: 0, streakTo: 0, last: null, rageTo: -9, zapAt: -9, turns: 0, knockAt: -9, relayAt: -99, spent: {} });
    this.dress();
  }
  /** La bille prend la couleur de la famille la plus portée. */
  dress() {
    const n = (f) => this.ids.filter((k) => BONUS[k].family === f).length;
    this.lead = Object.keys(FAMILIES).reduce((a, f) => (n(f) > n(a) ? f : a));
    this.tint = this.ids.length ? FAMILIES[this.lead].tint : undefined;
  }
  has(id) { return this.ids.includes(id); }
  /** Niveau : combien de fois on l'a choisi. */
  count(id) { return Math.min(TOP, this.ids.filter((k) => k === id).length); }
  get ready() { return this.left > 0; }
  /** Les bonus différents, dans l'ordre où on les a pris. */
  get kinds() { return [...new Set(this.ids)]; }
  get id() { return this.ids.at(-1); }
  get name() { return named(this.id, this.count(this.id))[0]; }
  get text() { return named(this.id, this.count(this.id))[1]; }
  get raging() { return this.game.now < this.rageTo; }

  /** Pris en cours d'acte : il agit tout de suite. */
  take(id) {
    this.ids.push(id);
    this.dress();
    if (id === 'ressort') this.left++;
    if (id === 'jumelle') this.more(1);
  }
  more(n) { const { game: g } = this; for (let i = 0; i < n && g.playing.length + g.queue.length < CROWD; i++) g.serve(true); }
  /** La bille vient d'arriver du dessus. */
  arrive(land) {
    const { game: g } = this;
    for (let i = 0; i < this.count('jumelle'); i++) g.after(0.9 + 0.8 * i, () => { const s = i % 2 ? 1 : -1, b = g.world.addBall(AXIS + s * (land.x - AXIS), land.y, land.z); b.vx = s * land.vx; b.vy = land.vy; });
  }
  /** Une bille neuve attend au lanceur. */
  ball() {
    if (this.game.bout) return; // en prolongations, on joue avec ce qui reste
    this.left = this.count('ressort');
    this.more(this.count('jumelle'));
  }

  /** Ce qu'un tir réussi ajoute à la jauge. Un seul multiplicateur à la fois. */
  force(key, e) {
    const { game: g } = this, now = g.now, at = e?.x !== undefined ? e : e?.ball, b = e?.ball ?? (at && g.playing.reduce((a, o) => (!a || Math.hypot(o.x - at.x, o.y - at.y) < Math.hypot(a.x - at.x, a.y - at.y) ? o : a), null));
    let d = 2 * this.count('masse');
    this.streak = now < this.streakTo && key !== this.last ? this.streak + 1 : 0;
    Object.assign(this, { last: key, streakTo: now + 7 });
    if (this.has('serie')) d += 2 * Math.min(1 + 2 * this.count('serie'), this.streak);
    if (this.has('essaim')) d += (1 + this.count('essaim')) * Math.max(0, Math.min(3, g.playing.length - 1));
    if (b?.charge) { d += 4 * this.count('fronde'); b.charge = 0; }
    if (this.has('elan') && (b?.rush ?? 0) > (this.count('elan') > 1 ? 1.15 : 1.6)) d = this.raging ? d : 2 * d + 2;
    return this.boost(d);
  }
  boost(d) { return this.raging ? 2 * d : d; }
  /** Double frappe : ce tir compte-t-il deux fois ? */
  twice() {
    if (!this.has('grace') || ++this.blows < 4 - this.count('grace')) return false;
    this.blows = 0;
    return true;
  }
  /** Ce qui reste dans la jauge après un tir offert. */
  get kept() { return [0, 1 / 3, 1 / 2][this.count('arc')]; }
  /** Une bille vient d'échapper à la perte. */
  saved() { if (this.has('revanche')) this.rageTo = this.game.now + (this.count('revanche') > 1 ? 14 : 8); }
  /** Relève : cette bille perdue revient-elle ? */
  relay() {
    const now = this.game.now;
    if (!this.has('releve') || this.game.bout || now < this.relayAt + (this.count('releve') > 1 ? 12 : 20)) return false;
    this.relayAt = now;
    this.saved();
    return true;
  }
  /** Chaque événement de la table. */
  feel(e) {
    const { game: g } = this, now = g.now, pay = (n) => g.deal?.(this.boost(n));
    if (e.type === 'bumper' && this.has('foudre') && now > this.zapAt + 0.15) (this.zapAt = now), pay(this.count('foudre'));
    else if (e.type === 'sling' && this.has('fronde')) { const b = g.playing.find((o) => Math.hypot(o.x - e.x, o.y - e.y) < 0.03); if (b) b.charge = 1; }
    else if (e.type === 'spin' && this.has('dynamo')) { if (++this.turns >= (this.count('dynamo') > 1 ? 3 : 5)) (this.turns = 0), pay(1); }
    else if (e.type === 'hit' && e.other && this.has('carambole') && e.strength > 0.35 && free(e.ball) && free(e.other) && now > this.knockAt + 0.5) (this.knockAt = now), pay(this.count('carambole'));
    else if (e.type === 'kick' && (e.name === 'ressort' || e.name?.startsWith('exterieur'))) {
      this.saved();
      if (this.has('renvoi') && e.name !== 'ressort') pay(3);
    }
  }
  tick(dt) {
    const { game: g } = this, balls = g.playing, now = g.now, pulse = Math.sin(now * 14) > 0;
    for (const b of balls) {
      b.rush = Math.max(b.speed, (b.rush ?? 0) * (1 - 5 * dt));
      b.tint = this.raging && pulse ? [0.3, 1.5, 0.45] : b.charge ? (pulse ? [0.5, 0.9, 2.2] : [0.3, 0.5, 1.4]) : this.has('elan') && b.rush > (this.count('elan') > 1 ? 1.15 : 1.6) ? [1.9, 1.7, 1.3] : this.tint;
    }
    if (g.over || g.tilted) return void (this.rate = 1);
    if (this.has('renvoi') && !g.bout) for (const s of ['g', 'd']) {
      if (g.kickback[s]) this.spent[s] = null;
      else if (now > (this.spent[s] ??= now) + (this.count('renvoi') > 1 ? 12 : 20)) g.kickback[s] = true;
    }
    if (this.has('ralenti')) {
      const near = balls.some((b) => !b.held && b.x < LANE.wall && b.y < 0.34 && b.y > 0.07 && b.vy < 0.1 && b.speed > 0.15);
      this.rate += ((near ? 0.62 - 0.12 * this.count('ralenti') : 1) - this.rate) * Math.min(1, dt * 22);
    }
    if (this.has('ressort') && this.ready && now > (Number.isFinite(g.saveUntil) ? g.saveUntil : Infinity)) for (const b of balls) {
      if (b.held || b.vy >= 0 || b.y > SPRING.y || b.y < 0.04 || Math.abs(b.x - SPRING.x) > 0.07) continue;
      this.left--;
      this.firedAt = now;
      Object.assign(b, { vy: 2, vx: (SPRING.x - b.x) * 5 });
      g.world.emit('kick', { name: 'ressort', x: b.x, y: b.y, strength: 1 });
      g.say('LE RESSORT !', 'REPRENEZ LA MAIN', 1.8);
      break;
    }
  }
}
