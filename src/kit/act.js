// Une table de la descente (`nested`) est un acte : deux missions, tirées parmi celles de la table, puis son gardien.
// Une mission se joue comme sur un vrai flipper : des tirs à réussir dans l'ordre annoncé, un certain nombre de fois.
// Entre-temps, des surprises surgissent sur le plateau ; réussies, elles offrent un tir. Les bonus chargent une jauge qui en offre aussi.
import { Boon, named } from './bonus.js';
import { Hatched } from './hatch.js';
import { Watch } from './watch.js';

const LULL = 20, SPAN = 24; // (s) entre deux surprises, et durée de l'une
const WAIT = 8; // (s) sans choix, les bouées choisissent
const GIFT = 5; // (s) au moins entre deux tirs offerts
/** Ce que chaque surprise attend : [ce qu'il faut toucher, combien de fois]. `tir` : n'importe quel grand tir. */
const TWISTS = { proies: ['proie', 3], canon: ['tir', 1], miroirs: ['portail', 2], tempete: ['tir', 2], apesanteur: ['tir', 2], griffe: ['griffe', 1], colosse: ['colosse', 3] };
const ROUSE = 3; // grands tirs entre deux attractions, quand la table se joue seule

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
    case 'totem': return 'totem';
    case 'proie': case 'portail': case 'griffe': case 'colosse': return e.name;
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
  constructor(world, rules, ...rest) {
    // Les attractions réunies : tout surgit à la fois.
    rules.multis.folie ??= { balls: 3, title: 'LA GRANDE FOLIE', sub: 'TOUT SURGIT : JACKPOTS', scene: act.scene ?? rules.intro, jack: ['proie', 'colosse', ...act.main], value: 750000, step: 150000, superAfter: 8, superShot: 'colosse', superValue: 8000000, superSub: `SUPER JACKPOT : ${act.twists.colosse[0]}`, status: 'LA GRANDE FOLIE : JACKPOTS' };
    super(world, rules, ...rest);
  }
  shut() {
    super.shut();
    Object.assign(this, { phase: 0, script: null, step: 0, count: 0, hits: new Set(), charge: 0, giftAt: -9, wounds: [], twist: null, twistAt: this.now, dueAt: 0, doneAt: -9, gifts: 0, won: new Set(), roused: 0, mad: false, lesson: null, learnt: false, revenge: null, again: null, sealed: false, seen: new Watch(), report: null, redoAt: 0 });
    this.table.toys.clear(this.world);
  }
  /** Dans la descente, une seule chose à faire à la fois : pas les missions de la table seule. */
  get modeLit() { return !this.nested && this.litMode; }
  set modeLit(v) { this.litMode = v; }

  // ── La mission en cours
  /** Deux missions différentes, puis le gardien ; pas les mêmes que la fois d'avant. */
  get plan() {
    if (this.script) return this.script;
    const { missions, boss } = act, n = missions.length, i = this.revenge ?? Math.floor(this.now * 200 + (this.lap ?? 0) * 7) % n;
    let a = missions[this.revenge === null && (this.lastFirst ?? -1) === i ? (i + 1) % n : i];
    this.again = this.revenge === null ? null : a;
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
    if (this.learnt) return [];
    if (!this.nested || this.over || this.tilted || this.offer || this.open) return [];
    const s = this.task, rest = s.need ? s.shots : s.shots.filter((k) => !this.hits.has(k));
    return s.order ? rest.slice(0, 1) : rest;
  }
  /** Table scellée : au début de la seconde mission, un tir de plus défie le gardien tout de suite. */
  get dares() { return this.sealed && !this.lesson && this.phase === 1 && !this.step && !this.made_ && !this.offer && !this.open ? act.dare : null; }
  isOrange(key) { return this.offer || this.open ? super.isOrange(key) : this.aims().includes(key) || (this.dares === key && this.nested && !this.over && !this.tilted); }

  // ── Entraînement
  /** Joue `lesson` au lieu de l'acte : un tir, un enchaînement, une mission, ou le gardien. `mission` : celle qui vous a battu. */
  teach(lesson, index, mission = null) {
    const m = lesson.boss ? act.boss : lesson.steps ? { name: lesson.name, scene: act.scene, steps: lesson.steps } : act.missions[mission ?? lesson.mission];
    const back = mission !== null && lesson.mission !== undefined && mission !== lesson.mission; // une autre mission que celle du tableau
    Object.assign(this, { lesson: { ...lesson, ...(back && { text: 'La mission qui vous a battu, en entier.' }), index, name: lesson.boss ? `L’ÉPREUVE : ${m.name}` : m.name }, script: [m, m, m], phase: lesson.boss ? 2 : 0 });
  }
  /** À l'entraînement, une bille perdue revient tout de suite, vers un batteur ; l'épreuve se joue en trois billes. */
  redo(lost) {
    if (!this.lesson || this.lesson.boss || this.learnt || this.over) return false;
    if (lost) this.seen.drain(this.now, this.tilted);
    if (this.playing.length || this.queue.length) return true;
    this.tilted = this.world.dead = false;
    if (this.twist && !this.twist.step) this.dismiss();
    if (this.lesson.same && (this.step || this.made_)) { this.step = 0; this.begins(true); this.say('ON REPREND', this.task.text, 1.8); }
    this.after(0.8, () => this.drop?.());
    return true;
  }
  /** Dernière bille d'une manche : on retient où l'on en était. */
  fell() {
    if (!this.nested || this.lesson) return void this.seen.drain(this.now, this.tilted);
    this.seen.drain(this.now, this.tilted);
    if (this.offer || this.open) return void (this.report = null);
    const was = this.tilted;
    this.tilted = false;
    const s = this.task, [shot] = this.aims(), q = this.seen.shots.get(shot);
    this.tilted = was;
    this.report = { phase: this.phase, mission: act.missions.indexOf(this.mission), name: this.mission.name, text: s.text, done: this.made_, need: this.needOf(), shot, label: this.rules.labels[shot]?.[0] ?? null, tries: q?.tries ?? 0, short: q?.short ?? 0 };
  }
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
    if (this.over || this.tilted) return;
    if (!this.nested) return this.stroll(e);
    if (this.offer) {
      const late = this.now > this.offerAt + WAIT && (e.type === 'bumper' || e.type === 'sling');
      if (!this.chosen && !this.open) late ? this.choose(Math.max(0, this.told)) : this.made && act.choices.includes(this.made) && this.choose(act.choices.indexOf(this.made));
      return;
    }
    if (this.open) return;
    const keys = [this.made, touched(e)].filter(Boolean), aims = this.aims(), key = keys.find((k) => aims.includes(k));
    this.explain(e);
    this.seen.feel(e, aims, keys, this.now);
    if (!key && this.dares && keys.includes(this.dares)) {
      Object.assign(this, { phase: 2, step: 0 });
      this.protect();
      return this.begins();
    }
    if (this.twist && !this.twist.step) this.follow(keys, e);
    else if (!this.twist && this.now > this.twistAt + LULL && (e.type === 'bumper' || e.type === 'sling' || (this.made && !key))) this.surprise(e);
    if (key) this.hit(key, e);
    else if (this.made && act.main.includes(this.made)) this.deal(2), this.sound('step', 0); // un beau tir n'est jamais perdu
    if (!this.offer) this.boon?.feel(e);
  }
  chain(name) { super.chain(name); this.made = name; }
  /** Ce qu'il faut faire quand un jouet tient la bille, ou encaisse. */
  explain(e) {
    if (e.type === 'canon') this.say('VISEZ !', 'UN BATTEUR : FEU', 3, null);
    if (e.type === 'griffe' && e.name === 'prise') { this.say(act.twists.griffe[0], 'MARTELEZ LES BATTEURS !', 4, null); this.sound('groan', 2); }
    if (e.type === 'colosse') this.sound('groan', 1), this.add(150000);
  }

  // ── Table seule : une collection d'attractions, puis toutes à la fois
  /** Les trois attractions de la table ; le colosse vient en plus. */
  get fair() { return Object.keys(act.twists).filter((k) => k !== 'colosse').slice(0, 3); }
  /** Pour les fenêtres du plateau. */
  get collection() { return this.nested ? null : this.fair.map((kind) => ({ kind, name: act.twists[kind][0], done: this.won.has(kind) || this.mad, on: this.twist?.kind === kind })); }
  stroll(e) {
    const keys = [this.made, touched(e)].filter(Boolean);
    this.explain(e);
    if (this.mad) return void (keys.some((k) => k === 'proie' || k === 'colosse') && this.jackpot(keys.at(-1)));
    if (this.twist) return this.follow(keys, e);
    if (this.made && act.main.includes(this.made)) this.roused++;
    if (this.roused >= ROUSE && !this.mode && !this.lesson && (e.type === 'bumper' || e.type === 'sling' || e.type === 'spin' || this.made)) this.surprise();
  }
  /** Une attraction gagnée ; la dernière déclenche la Grande Folie. */
  collect(kind) {
    this.won.add(kind);
    const left = this.fair.filter((k) => !this.won.has(k)).length;
    this.win(act.twists[kind][0], 2500000, left ? `GAGNÉ ! ENCORE ${left} AVANT LA FOLIE` : 'LES TROIS SONT À VOUS…', null);
    if (!left) this.after(1.8, () => { if (!this.multi && !this.over && !this.tilted) this.unleash(); });
  }
  unleash() {
    const { toys } = this.table;
    this.mad = true;
    this.begin('folie');
    toys.prey.forEach((s) => (s.out = true));
    Object.assign(toys.colossus, { out: true, hits: 0 });
  }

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
    if (!this.nested || this.offer || this.open || this.over || this.tilted || (this.lesson && !this.lesson.boss)) return;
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
    if (this.lesson) { this.learnt = true; this.say('LEÇON ACQUISE', this.lesson.name, 3, 'jackpot'); return this.sound('fanfare', 1); }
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
    if (kind === 'colosse') Object.assign(toys.colossus, { out: true, hits: 0 });
    if (kind === 'griffe') Object.assign(toys.claw, { out: true, x: 0.28, y: 0.56 });
    if (kind === 'miroirs') toys.mirrors.out = true;
    if (kind === 'tempete') toys.storm = 1;
    if (kind === 'apesanteur') toys.float = 1;
  }
  /** Réveillée par la bille, au hasard de celles de la table. */
  surprise() {
    if (this.lesson || this.multi || this.playing.length !== 1 || this.queue.length || (this.nested && this.task.time)) return;
    const kinds = this.nested ? Object.keys(act.twists).filter((k) => k !== this.lastTwist && !this.mission.steps.some((q) => q.twist === k)) : this.fair.filter((k) => !this.won.has(k)), kind = kinds[Math.floor(this.now * 200) % kinds.length];
    if (!kind) return;
    this.lastTwist = kind;
    this.roused = 0;
    if (this.nested) this.protect();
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
    if (!this.nested) return this.lesson ? undefined : this.collect(t.kind);
    this.add(1000000);
    this.say('BIEN JOUÉ !', 'UN TIR OFFERT', 2);
    this.sound('fanfare', 0);
    this.after(0.7, () => { if (this.giftable) (this.giftAt = -9), this.gift(); else this.deal(act.full * 0.6); });
  }

  tick(now) {
    super.tick?.(now);
    if (this.nested) {
      this.present(now);
      if (this.offer || this.open || this.learnt) return;
      this.seen.tick(now);
      if (this.coach) for (const b of this.coach.tick(now, this.world, this.aims())) this.sound('top', b);
      if (this.begun !== this.task) this.begins();
    }
    const { toys } = this.table, ups = this.world.flippers.map((f) => f.pressed), press = ups.some((p, i) => p && !this.wasUp?.[i]);
    this.wasUp = ups;
    if (toys.gun.ball && ((press && toys.gun.at > 0.25) || toys.gun.at > 7)) toys.gun.fire(this.world);
    if (toys.claw.ball && press) toys.claw.pulls++, this.sound('step', toys.claw.pulls % 6);
    // Le canon d'une mission revient tant qu'elle dure ; celui d'une surprise ne sert qu'une fois.
    if (this.twist?.kind === 'canon' && !toys.gun.out && !toys.gun.ball && now > toys.gun.fired + 4) this.twist.step ? (toys.gun.out = true) : this.dismiss();
    if (this.twist?.kind === 'proies' && this.twist.step) toys.prey.forEach((s) => { if (!s.out && !s.rise && now > s.fled + 5) s.out = true; });
    if (this.twist && !this.twist.step && now > this.twist.until && !toys.gun.ball && !toys.claw.ball) this.dismiss();
    if (this.mad) {
      if (this.multi?.kind !== 'folie') { this.mad = false; this.won.clear(); this.roused = 0; toys.clear(this.world); }
      else for (const s of toys.prey) if (!s.out && !s.rise && now > s.fled + 4) s.out = true;
    }
    if (!this.nested) return;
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
  ready() { if (this.twist && !this.twist.step) this.dismiss(); }

  // ── Ce que l'on montre
  status() {
    if (!this.nested) return this.twist ? `${act.twists[this.twist.kind][0]} · ENCORE ${this.twist.need - this.twist.count}` : super.status();
    if (this.open) return act.fall;
    if (this.offer) return 'CHOISISSEZ VOTRE BONUS';
    const n = this.needOf();
    return n > 1 ? `${this.task.text} · ${this.made_}/${n}` : this.task.text;
  }
  /** Jauge du tir offert, de 0 à 1. */
  get gauge() { return this.nested && !this.over && !this.offer && !this.open ? [{ w: 1, k: this.charge / act.full }] : null; }
  /** La mission, étape par étape, pour le panneau. */
  get quest() {
    if (this.over) return null;
    if (!this.nested) return this.twist && { act: 'ATTRACTION', title: act.twists[this.twist.kind][0], charge: null, steps: [{ text: this.table.toys.gun.ball ? 'VISEZ, PUIS FEU' : this.table.toys.claw.ball ? 'MARTELEZ LES BATTEURS !' : act.twists[this.twist.kind][1], need: this.twist.need, done: this.twist.count, now: true, time: Number.isFinite(this.twist.until) ? Math.max(0, Math.ceil(this.twist.until - this.now)) : 0 }], hint: `${this.won.size} sur ${this.fair.length} avant la Grande Folie` };
    const rest = Math.max(0, Math.ceil(this.dueAt - this.now)), t = this.twist && !this.twist.step ? this.twist : null;
    return {
      act: this.lesson ? `LEÇON ${this.lesson.index + 1} SUR 5` : this.phase === 2 ? 'LE GARDIEN' : this.mission === this.again ? 'REVANCHE' : `MISSION ${this.phase + 1} SUR 2`, title: this.open ? 'LA FENÊTRE EST OUVERTE' : this.offer ? 'CHOISISSEZ UN BONUS' : this.mission.name,
      steps: this.open ? [] : this.offer ? this.picks : this.mission.steps.map((s, i) => ({ text: s.text, need: this.needOf(s), done: i < this.step ? this.needOf(s) : i === this.step ? this.made_ : 0, now: i === this.step, past: i < this.step, time: i === this.step && this.dueAt ? rest : 0 })),
      hint: this.open ? act.fall : this.offer ? 'Visez l’un des trois médaillons éclairés' : this.lesson ? this.lesson.text : this.dares ? `Ou défiez le gardien tout de suite : ${this.rules.labels[act.dare]?.[0] ?? ''}` : null,
      twist: t && { name: act.twists[t.kind][0], text: this.table.toys.gun.ball ? 'VISEZ UN GRAND TIR, PUIS FEU' : this.table.toys.claw.ball ? 'MARTELEZ LES BATTEURS !' : act.twists[t.kind][1], left: Math.max(0, Math.ceil(t.until - this.now)), count: t.count, need: t.need },
      foot: this.lesson ? 'T : leçon suivante · Entrée : repartir en carrière' : null,
      charge: this.lesson && !this.lesson.boss ? null : this.charge / act.full, ball: this.ball,
    };
  }
  /** Les trois bonus proposés, de gauche à droite, avec leur effet. */
  get picks() { return this.offer.map((id, i) => { const [name, text] = named(id, this.chosen ? Math.max(1, this.rank(id) - 1) : this.rank(id)); return { text: `${name} · ${text}`, need: 1, done: 0, now: this.chosen ? this.chosen === id : this.told === i, past: false, time: 0 }; }); }
  /** Les flèches du plateau montrent les tirs de la mission, et rien d'autre. */
  light(name) {
    if (!this.nested || !name.startsWith('fleche-') || this.over || this.tilted || this.now < this.burst) return super.light(name);
    const shot = name.slice(7), lit = this.isOrange(shot) || (!this.offer && act.arrows?.[shot]?.some((k) => this.isOrange(k)));
    return lit ? ((this.now * 2.6) % 1 < 0.6 ? 1 : 0.1) : (this.flash.get(shot) ?? 0) > this.now ? 0.6 : 0.03;
  }
  /** Un repère flotte-t-il au-dessus de `key` ? */
  posted(key) { return !this.offer && this.isOrange(key); }
};
