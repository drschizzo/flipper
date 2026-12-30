// Une table de la descente (`nested`) est un acte : deux missions, tirées parmi celles de la table, puis son gardien.
// Une mission se joue comme sur un vrai flipper : des tirs à réussir dans l'ordre annoncé, un certain nombre de fois.
// Entre-temps, des surprises surgissent sur le plateau ; réussies, elles offrent un tir. Les bonus chargent une jauge qui en offre aussi.
import { Boon } from './bonus.js';
import { Hatched } from './hatch.js';

const LULL = 20, SPAN = 24; // (s) entre deux surprises, et durée de l'une
const WAIT = 8; // (s) sans choix, les bouées choisissent
const GIFT = 5; // (s) au moins entre deux tirs offerts
/** Ce que chaque surprise attend : [ce qu'il faut toucher, combien de fois]. `tir` : n'importe quel grand tir. */
const TWISTS = { proies: ['proie', 3], canon: ['tir', 1], miroirs: ['portail', 2], tempete: ['tir', 2], apesanteur: ['tir', 2], griffe: ['griffe', 1] };

/** Ce qu'a touché la bille, en un mot. */
export function touched(e) {
  switch (e.type) {
    case 'drop': return e.shape.bank ?? e.name.replace(/-\d$/, '');
    case 'target': return e.name.replace(/-\d$/, '');
    case 'duck': return 'canard';
    case 'spin': return 'tourniquet';
    case 'bumper': return 'bouee';
    case 'tic': return 'balancier';
    case 'tentacle': return 'tentacule';
    case 'hole': return e.name ?? e.hole.name;
    case 'proie': case 'portail': case 'griffe': return e.name;
    default: return null;
  }
}

/**
 * `act` décrit celui de la table, en plus des textes de `Hatched` :
 *  main : grands tirs ; full : jauge d'un tir offert ; guard : (s) de bille protégée après chaque étape réussie ou surprise ; arrows : { flèche: [clés qu'elle montre aussi] }
 *  missions : [{ name, scene, steps }] ; boss : pareil ; twists : { surprise: [nom, consigne] }
 *  Une étape : { shots, text } ; `need` : autant de fois en tout, sinon chacun une fois ; `order` : l'un après l'autre ;
 *  `time` : (s) sinon on revient à l'étape d'avant ; `twist` : surprise qui dure toute l'étape ; `do` : méthode de la table appelée
 *  au début ; `own` : jamais offerte ; `fire` : la bille brûle.
 */
export const ByMissions = (Base, act) => class extends Hatched(Base, act) {
  shut() {
    super.shut();
    Object.assign(this, { phase: 0, script: null, step: 0, count: 0, hits: new Set(), charge: 0, giftAt: -9, wounds: [], twist: null, twistAt: this.now, dueAt: 0, doneAt: -9, gifts: 0 });
    this.table.toys.clear(this.world);
  }
  /** Dans la descente, une seule chose à faire à la fois : pas les missions de la table seule. */
  get modeLit() { return !this.nested && this.litMode; }
  set modeLit(v) { this.litMode = v; }

  // ── La mission en cours
  /** Deux missions différentes, puis le gardien ; pas les mêmes que la fois d'avant. */
  get plan() {
    if (this.script) return this.script;
    const { missions, boss } = act, n = missions.length, i = Math.floor(this.now * 200 + (this.lap ?? 0) * 7) % n;
    let a = missions[(this.lastFirst ?? -1) === i ? (i + 1) % n : i];
    const rest = missions.filter((m) => m !== a), b = rest[Math.floor(this.now * 37) % rest.length];
    this.lastFirst = missions.indexOf(a);
    return (this.script = [a, b, boss]);
  }
  get keys() { return []; } // ni quartiers ni cibles fixes : ce sont les missions qui ouvrent
  get mission() { return this.plan[this.phase]; }
  get task() { return this.mission.steps[this.step]; }
  /** Combien de fois en tout, pour l'étape `s` ; un peu plus à chaque tour. */
  needOf(s = this.task) { return s.need ? Math.round(s.need * (1 + (s.need > 1 ? 0.35 * Math.min(6, this.lap ?? 0) : 0))) : s.shots.length; }
  get made_() { return this.task.need ? this.count : this.hits.size; }
  get left() { return Math.max(0, this.needOf() - this.made_); }
  /** Les tirs à réussir maintenant. */
  aims() {
    if (!this.nested || this.over || this.tilted || this.offer || this.open) return [];
    const s = this.task, rest = s.need ? s.shots : s.shots.filter((k) => !this.hits.has(k));
    return s.order ? rest.slice(0, 1) : rest;
  }
  isOrange(key) { return this.offer || this.open ? super.isOrange(key) : this.aims().includes(key); }
  wanted(shot) { return this.nested ? this.isOrange(shot) : super.wanted(shot); }
  glows() { return this.nested && this.aims().includes('bouee'); }
  get panels() {
    if (this.open || this.ajar) return act.need;
    if (!this.nested || !this.script) return 0;
    const n = this.mission.steps.length, k = this.offer ? 1 : (this.step + this.made_ / this.needOf()) / n;
    return Math.min(act.need - 0.3, (act.need * (this.phase + k)) / 3);
  }
  get woke() { return this.nested && this.phase === 2 && this.step > 0; }

  start() { super.start(); if (this.nested) this.twistAt = this.now; }
  /** Première image de l'acte, ou d'une nouvelle étape. */
  begins(late = false) {
    const s = this.task;
    Object.assign(this, { count: 0, hits: new Set(), begun: s, dueAt: s.time ? this.now + s.time : 0, doneAt: this.now });
    if (this.twist?.step) this.dismiss();
    if (s.do) this[s.do]?.();
    if (s.twist) this.conjure(s.twist, true);
    if (late) return;
    this.step ? this.say(s.text, s.sub ?? this.mission.name, 2.6, this.mission.scene) : this.say(this.mission.name, s.text, 3.4, this.mission.scene);
    this.sound(this.step ? 'ready' : this.phase === 2 ? 'groan' : 'mode', 1);
  }

  on(e) {
    this.made = null;
    super.on(e);
    if (!this.nested || this.over || this.tilted) return;
    if (this.offer) {
      const late = this.now > this.offerAt + WAIT && (e.type === 'bumper' || e.type === 'sling');
      if (!this.chosen && !this.open) late ? this.choose(Math.max(0, this.told)) : this.made && act.choices.includes(this.made) && this.choose(act.choices.indexOf(this.made));
      return;
    }
    if (this.open) return;
    const keys = [this.made, touched(e)].filter(Boolean), aims = this.aims(), key = keys.find((k) => aims.includes(k));
    if (e.type === 'canon') this.say('VISEZ !', 'UN BATTEUR : FEU', 3, null);
    if (e.type === 'griffe' && e.name === 'prise') { this.say(act.twists.griffe[0], 'MARTELEZ LES BATTEURS !', 4, null); this.sound('groan', 2); }
    if (this.twist && !this.twist.step) this.follow(keys, e);
    else if (!this.twist && this.now > this.twistAt + LULL && (e.type === 'bumper' || e.type === 'sling' || (this.made && !key))) this.surprise(e);
    if (key) this.hit(key, e);
    else if (this.made && act.main.includes(this.made)) this.deal(2), this.sound('step', 0); // un beau tir n'est jamais perdu
    if (!this.offer) this.boon?.feel(e);
  }
  chain(name) { super.chain(name); this.made = name; }

  /** Un tir de la mission est réussi ; `gift` : offert, un éclair le fait à votre place. */
  hit(key, e, gift = false) {
    const s = this.task, times = !gift && s.need && this.boon?.twice() ? 2 : 1;
    this.hits.add(key);
    this.count += times;
    this.add(250000 * times);
    this.bonus++;
    this.flash.set(key, this.now + 1);
    this.wounds.push({ key, from: e, d: 3, at: this.now, zap: gift });
    if (this.wounds.length > 12) this.wounds.shift();
    const { left } = this;
    this.sound(gift ? 'lock' : 'step', Math.min(6, this.made_));
    if (!gift) this.deal(1 + (this.boon?.force(key, e) ?? 0), e);
    if (this.offer || this.begun !== s) return; // la jauge vient d'offrir la suite
    if (!left) return this.advance_();
    this.say(gift ? 'TIR OFFERT' : s.text, `ENCORE ${left}`, 1.6);
  }
  protect() { this.saveUntil = Math.max(this.saveUntil ?? 0, this.now + act.guard); }
  advance_() {
    this.protect();
    this.burst = this.now + 0.5;
    if (this.step + 1 < this.mission.steps.length) return this.step++, this.begins();
    this.pass();
  }
  /** La jauge monte de `d` ; pleine, elle offre un tir. */
  deal(d) {
    if (!this.nested || this.offer || this.open || this.over || this.tilted) return;
    this.charge = Math.min(act.full, this.charge + d);
    if (this.charge >= act.full) this.gift();
  }
  /** Un tir offert : celui que la mission attend. Jamais le coup final. */
  gift() {
    if (this.now < this.giftAt + GIFT) return false;
    if (this.task.own && this.now > this.saveUntil && !this.multi) { // le coup du gardien ne s'offre pas : la bille est protégée
      Object.assign(this, { charge: 0, giftAt: this.now });
      this.protect();
      this.say('BILLE PROTÉGÉE', this.task.text, 2);
      return true;
    }
    if (!this.giftable) return false;
    this.charge = Math.floor(act.full * (this.boon?.kept ?? 0));
    this.giftAt = this.now;
    this.gifts++;
    this.protect();
    const [key] = this.aims(), b = this.playing[0];
    this.hit(key, b ? { x: b.x, y: b.y } : null, true);
    return true;
  }
  get giftable() { return this.aims().length > 0 && !this.task.own && this.playing.some((b) => !b.held); }

  /** Mission accomplie. */
  pass() {
    this.dismiss();
    this.burst = this.now + 0.8;
    this.add(3000000);
    this.dueAt = 0;
    if (this.phase !== 1) return this.propose();
    this.proceed();
  }
  proceed() {
    this.phase++;
    this.step = 0;
    const back = this.ball > 1;
    if (back) this.ball--;
    this.begins();
    if (back) this.after(3.6, () => this.say('UNE BILLE RENDUE', 'MISSION RÉUSSIE', 1.6));
  }
  choose(i) {
    if (this.phase === 2) return super.choose(i);
    if (this.now < this.offerAt) return false;
    const id = this.offer[i];
    Object.assign(this, { chosen: id, chosenAt: this.now });
    (this.boon ??= new Boon([], this)).take(id);
    this.add(500000);
    this.say(this.boon.name, this.boon.text, 2.6);
    this.sound('fanfare', 0);
    return true;
  }

  // ── Surprises
  conjure(kind, step = false) {
    const { toys } = this.table, [key, need] = TWISTS[kind];
    this.twist = { kind, key, need, count: 0, step, until: step ? Infinity : this.now + SPAN };
    if (kind === 'proies') toys.prey.forEach((s, i) => (s.out = i < (step ? 5 : 4)));
    if (kind === 'canon') toys.gun.out = true;
    if (kind === 'griffe') Object.assign(toys.claw, { out: true, x: 0.28, y: 0.56 });
    if (kind === 'miroirs') toys.mirrors.out = true;
    if (kind === 'tempete') toys.storm = 1;
    if (kind === 'apesanteur') toys.float = 1;
  }
  /** Réveillée par la bille, au hasard de celles de la table. */
  surprise() {
    if (this.multi || this.playing.length !== 1 || this.queue.length || this.task.time) return;
    const kinds = Object.keys(act.twists).filter((k) => k !== this.lastTwist && !this.mission.steps.some((q) => q.twist === k)), kind = kinds[Math.floor(this.now * 200) % kinds.length];
    this.lastTwist = kind;
    this.protect();
    this.conjure(kind);
    this.say(...act.twists[kind], 3, null);
    this.sound('mode');
  }
  dismiss() {
    if (!this.twist) return;
    this.twist = null;
    this.twistAt = this.now;
    this.table.toys.clear(this.world);
  }
  follow(keys, e) {
    const t = this.twist, big = this.made && act.main.includes(this.made);
    if (t.kind === 'griffe' && e.type === 'griffe' && e.name === 'lachee') return this.dismiss();
    const yes = t.key === 'tir' ? big && (t.kind !== 'canon' || this.now < this.table.toys.gun.fired + 3.5) : keys.includes(t.key);
    if (!yes) return;
    if (++t.count < t.need) return this.say(act.twists[t.kind][0], `ENCORE ${t.need - t.count}`, 1.5);
    this.dismiss();
    this.add(1000000);
    this.say('BIEN JOUÉ !', 'UN TIR OFFERT', 2);
    this.sound('fanfare', 0);
    this.after(0.7, () => { if (this.giftable) (this.giftAt = -9), this.gift(); else this.deal(act.full * 0.6); });
  }

  tick(now) {
    super.tick?.(now);
    if (!this.nested) return;
    this.present(now);
    if (this.offer || this.open) return;
    if (this.begun !== this.task) this.begins();
    const { toys } = this.table, ups = this.world.flippers.map((f) => f.pressed), press = ups.some((p, i) => p && !this.wasUp?.[i]);
    this.wasUp = ups;
    if (toys.gun.ball && ((press && toys.gun.at > 0.25) || toys.gun.at > 7)) toys.gun.fire(this.world);
    if (toys.claw.ball && press) toys.claw.pulls++, this.sound('step', toys.claw.pulls % 6);
    // Le canon d'une mission revient tant qu'elle dure ; celui d'une surprise ne sert qu'une fois.
    if (this.twist?.kind === 'canon' && !toys.gun.out && !toys.gun.ball && now > toys.gun.fired + 4) this.twist.step ? (toys.gun.out = true) : this.dismiss();
    if (this.twist?.kind === 'proies' && this.twist.step) toys.prey.forEach((s) => { if (!s.out && !s.rise && now > s.fled + 5) s.out = true; });
    if (this.twist && !this.twist.step && now > this.twist.until && !toys.gun.ball && !toys.claw.ball) this.dismiss();
    if (this.charge >= act.full) this.gift();
    if (this.dueAt && now > this.dueAt) {
      if (this.paused() || this.away?.()) this.dueAt = now + 0.5;
      else { this.step--; this.begins(true); this.say('TROP TARD', this.task.text, 2.4); this.sound('warning'); }
    }
  }
  /** Le chrono d'une étape ne court pas quand la bille est prise. */
  present(now) {
    if (this.chosen && !this.open) {
      if (now < this.chosenAt + 1.6) return;
      Object.assign(this, { offer: null, chosen: null });
      return this.proceed();
    }
    super.present(now);
  }
  /** Bille perdue : une surprise s'en va avec elle, la mission reste où elle en est. */
  ready() { if (this.nested && this.twist && !this.twist.step) this.dismiss(); }

  // ── Ce que l'on montre
  status() {
    if (!this.nested) return super.status();
    if (this.open) return act.fall;
    if (this.offer) return 'CHOISISSEZ VOTRE BONUS';
    const n = this.needOf();
    return n > 1 ? `${this.task.text} · ${this.made_}/${n}` : this.task.text;
  }
  /** Jauge du tir offert, de 0 à 1. */
  get gauge() { return this.nested && !this.over && !this.offer && !this.open ? [{ w: 1, k: this.charge / act.full }] : null; }
  /** La mission, étape par étape, pour le panneau. */
  get quest() {
    if (!this.nested || this.over) return null;
    const rest = Math.max(0, Math.ceil(this.dueAt - this.now)), t = this.twist && !this.twist.step ? this.twist : null;
    return {
      act: this.phase === 2 ? 'LE GARDIEN' : `MISSION ${this.phase + 1} SUR 2`, title: this.open ? 'LA FENÊTRE EST OUVERTE' : this.offer ? 'CHOISISSEZ UN BONUS' : this.mission.name,
      steps: this.open || this.offer ? [] : this.mission.steps.map((s, i) => ({ text: s.text, need: this.needOf(s), done: i < this.step ? this.needOf(s) : i === this.step ? this.made_ : 0, now: i === this.step, past: i < this.step, time: i === this.step && this.dueAt ? rest : 0 })),
      hint: this.open ? act.fall : this.offer ? 'Visez l’une des trois cartes' : null,
      twist: t && { name: act.twists[t.kind][0], text: this.table.toys.gun.ball ? 'VISEZ UN GRAND TIR, PUIS FEU' : this.table.toys.claw.ball ? 'MARTELEZ LES BATTEURS !' : act.twists[t.kind][1], left: Math.max(0, Math.ceil(t.until - this.now)), count: t.count, need: t.need },
      charge: this.charge / act.full, ball: this.ball,
    };
  }
  /** Les flèches du plateau montrent les tirs de la mission, et rien d'autre. */
  light(name) {
    if (!this.nested || !name.startsWith('fleche-') || this.over || this.tilted || this.now < this.burst) return super.light(name);
    const shot = name.slice(7), lit = this.isOrange(shot) || (!this.offer && act.arrows?.[shot]?.some((k) => this.isOrange(k)));
    return lit ? ((this.now * 2.6) % 1 < 0.6 ? 1 : 0.1) : (this.flash.get(shot) ?? 0) > this.now ? 0.6 : 0.03;
  }
  /** Un repère flotte-t-il au-dessus de `key` ? */
  posted(key) { return !this.offer && this.isOrange(key); }
};
