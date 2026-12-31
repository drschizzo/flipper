// Une table de la descente (`nested`) est un acte : deux missions, tirées parmi celles de la table, puis son gardien.
// Une mission se joue comme sur un vrai flipper : des tirs à réussir dans l'ordre annoncé, un certain nombre de fois.
// Entre-temps, des surprises surgissent sur le plateau ; réussies, elles offrent un tir. Les bonus chargent une jauge qui en offre aussi.
import { Boon, named } from './bonus.js';
import { Hatched } from './hatch.js';
import { millions, money } from './game.js';
import { Watch } from './watch.js';

const LULL = 20, SPAN = 24; // (s) entre deux surprises, et durée de l'une
const WAIT = 8; // (s) sans choix, les bouées choisissent
const GIFT = 5; // (s) au moins entre deux tirs offerts
/** Ce que chaque surprise attend : [ce qu'il faut toucher, combien de fois]. `tir` : n'importe quel grand tir. */
const TWISTS = { proies: ['proie', 3], canon: ['tir', 1], miroirs: ['portail', 2], tempete: ['tir', 2], apesanteur: ['tir', 2], griffe: ['griffe', 1], colosse: ['colosse', 3] };
const HOP = 0.55, GRACE = 4; // (s) du seuil au plateau, puis bille protégée : c'est tout
const LURE = 20; // un tir allumé paie cette part du second palier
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
 *  balls : [points faits ici qui rendent une bille, puis une autre] ; dare : aussi la sortie des prolongations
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
    Object.assign(this, { base: 0, tier: 0, bout: null, sure: false, unpaid: null, prize: null, hush: false, warded: 0, lured: null, phase: 0, script: null, step: 0, count: 0, hits: new Set(), charge: 0, giftAt: -9, wounds: [], twist: null, twistAt: this.now, dueAt: 0, doneAt: -9, gifts: 0, won: new Set(), roused: 0, mad: false, lesson: null, learnt: false, revenge: null, again: null, sealed: false, seen: new Watch(), report: null, redoAt: 0 });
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
    if (this.bout) return [...this.bout.lit];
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
    if (this.offer || this.open || this.bout) return void (this.report = null);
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
    if (this.bout) return (act.need - 0.3) * Math.max(0, Math.min(1, (this.gain - this.bout.from) / (this.goal - this.bout.from))); // la porte se rouvre à mesure
    if (!this.nested || !this.script) return 0;
    const n = this.mission.steps.length, k = this.offer ? 1 : (this.step + this.made_ / this.needOf()) / n;
    return Math.min(act.need - 0.3, (act.need * (this.phase + k)) / 3);
  }
  get woke() { return this.nested && this.phase === 2 && this.step > 0; }

  start() { super.start(); if (this.nested) this.twistAt = this.now; }
  /** Première image de l'acte, ou d'une nouvelle étape. */
  begins(late = false) {
    const s = this.task;
    Object.assign(this, { count: 0, hits: new Set(), warded: 0, begun: s, dueAt: s.time ? this.now + s.time : 0, doneAt: this.now });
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
    if (this.bout) return this.overtime(e);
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
    if (!this.nested || this.offer || this.open || this.bout || this.over || this.tilted || (this.lesson && !this.lesson.boss)) return;
    this.charge = Math.min(act.full, this.charge + d);
    if (this.charge >= act.full) this.gift();
  }
  /** Un tir offert : celui que la mission attend. Jamais le coup final. */
  gift() {
    if (this.now < this.giftAt + GIFT || this.bout) return false;
    if (this.task.own && this.now > this.saveUntil && !this.multi) { // le coup du gardien ne s'offre pas : la bille est protégée, une fois ; on n'attend pas les points à l'abri
      if (this.warded++) return (this.charge = 0), false;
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
    this.begins();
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

  // ── Les billes de la Descente : trois pour toutes les tables ; chacune en rend deux, à deux scores faits sur elle
  /** Points faits sur cette table. */
  get gain() { return this.score - this.base; }
  get goals() { return (act.balls ?? []).map((v) => v * (1 + 0.25 * (this.lap ?? 0))); }
  /** Prochain palier ; null : cette table a tout donné. */
  get goal() { return this.nested && this.purse && !this.over ? this.goals[this.tier] ?? null : null; }
  get lacks() { return Math.max(0, (this.goal ?? 0) - this.gain); }
  /** Bourse pleine : le palier reste dû. */
  get flush() { return this.purse.n >= this.purse.max; }
  earn() {
    while (this.goal !== null && !this.flush && this.gain >= this.goal) {
      this.tier++;
      this.purse.n++;
      this.purse.won++;
      this.wonAt = this.now;
      this.say('UNE BILLE GAGNÉE', `VOUS EN AVEZ ${this.purse.n}`, 3, 'jackpot');
      this.sound('gagne');
      if (this.bout) this.reopen(this.goal === null || this.flush);
    }
  }
  /** Sur le seuil, y a-t-il une bille à gagner en restant ? */
  get tempted() { return !!this.nested && this.goal !== null && !this.sure && !this.flush; }
  get exit() { return this.rules.labels[act.dare]?.[0] ?? act.dare; }
  /** Rester : la porte claque, la bille revient vers un batteur, `to`. Plus de jauge, de surprise ni de seconde bille. */
  stay(b, to) {
    const { world, table } = this, from = [b.x, b.y, b.z];
    for (const o of this.playing) if (o !== b && (o.frozen || o.sunk || !o.held)) world.removeBall(o);
    if (this.multi) this.calm();
    this.dismiss();
    Object.assign(table.well, { open: false, since: 0 });
    const lit = act.main.filter((k) => k !== act.dare);
    Object.assign(this, { hush: false, prize: this.chosen ?? this.prize, chosen: null, offer: null, queue: [], endAt: 0, charge: 0, dueAt: 0, saveUntil: this.now + HOP + GRACE, bout: { lit: this.unpaid ?? new Set(lit), all: lit, value: Math.round(this.goals.at(-1) / LURE / 1e5) * 1e5, from: this.gain, beat: this.now + 0.8 } });
    let t = 0;
    b.frozen = b.sunk = false;
    b.held = { step: (o, dt) => {
      t = Math.min(HOP, t + dt);
      const u = t / HOP, k = u * u * (3 - 2 * u);
      Object.assign(o, { x: from[0] + (to.x - from[0]) * k, y: from[1] + (to.y - from[1]) * k, z: from[2] + (to.z - from[2]) * k + 0.05 * Math.sin(Math.PI * u), vx: to.vx, vy: to.vy, vz: 0 });
      if (u >= 1) o.held = null;
    } };
    this.say('LA PORTE SE FERME', `ENCORE ${millions(this.lacks)} POUR UNE BILLE`, 3, null);
    this.sound('claque');
  }
  /** Un coup, en prolongations : tir allumé, sortie, ou rien. */
  overtime(e) {
    const { bout } = this, keys = [this.made, touched(e)];
    if (keys.includes(act.dare)) return this.reopen(false); // la question sera reposée : on n'en sort jamais par accident
    if (!this.made || !bout.lit.delete(this.made)) return;
    this.add(bout.value);
    this.flash.set(this.made, this.now + 1);
    this.wounds.push({ key: this.made, from: e, d: 4, at: this.now });
    if (this.wounds.length > 12) this.wounds.shift();
    if (!bout.lit.size) bout.lit = new Set(bout.all);
    if (this.lacks) this.say(`+ ${money(bout.value)}`, `ENCORE ${millions(this.lacks)}`, 1.6);
    this.sound('step', 6 - bout.lit.size);
  }
  /** Le cœur bat, plus vite près du but et sur la dernière bille. */
  pulse(now) {
    const { bout } = this;
    if (now < bout.beat) return;
    bout.beat = now + (this.purse.n === 1 ? 0.62 : 0.95) - 0.2 * Math.max(0, Math.min(1, (this.gain - bout.from) / (this.goal - bout.from)));
    this.sound('coeur');
  }
  /** La porte se rouvre. `sure` : on tombe sans plus de question. */
  reopen(sure) {
    Object.assign(this, { unpaid: this.bout?.lit ?? null, bout: null, sure, saveUntil: Math.max(Number.isFinite(this.saveUntil) ? this.saveUntil : 0, this.now + 12), burst: this.now + 0.9 });
    Object.assign(this.table.well, { open: true, since: 0 });
    if (this.wonAt !== this.now) this.say('LA PORTE SE ROUVRE', 'LAISSEZ-VOUS TOMBER !', 4, act.scene);
    this.sound('ready');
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
    if (this.lesson || this.multi || this.playing.length !== 1 || this.queue.length || (this.nested && (this.task.time || this.bout || this.lured === this.task))) return;
    const kinds = this.nested ? Object.keys(act.twists).filter((k) => k !== this.lastTwist && !this.mission.steps.some((q) => q.twist === k)) : this.fair.filter((k) => !this.won.has(k)), kind = kinds[Math.floor(this.now * 200) % kinds.length];
    if (!kind) return;
    this.lastTwist = kind;
    this.roused = 0;
    if (this.nested) this.protect(), this.task.own && (this.lured = this.task); // devant le dernier coup, une seule : on n'amasse pas à l'abri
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
    if (this.purse) this.earn();
    if (this.nested) {
      this.present(now);
      if (this.offer || this.open || this.learnt) return;
      this.seen.tick(now);
      if (this.coach) for (const b of this.coach.tick(now, this.world, this.aims())) this.sound('top', b);
      if (this.begun !== this.task) this.begins();
      if (this.bout) return this.pulse(now);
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
    if (this.bout) return `ENCORE ${millions(this.lacks)} · UNE BILLE`;
    if (this.offer) return 'CHOISISSEZ VOTRE BONUS';
    const n = this.needOf();
    return n > 1 ? `${this.task.text} · ${this.made_}/${n}` : this.task.text;
  }
  /** Jauge du tir offert, de 0 à 1. */
  get gauge() { return this.nested && !this.over && !this.offer && !this.open && !this.bout ? [{ w: 1, k: this.charge / act.full }] : null; }
  /** La mission, étape par étape, pour le panneau. */
  get quest() {
    if (this.over) return null;
    if (!this.nested) return this.twist && { act: 'ATTRACTION', title: act.twists[this.twist.kind][0], charge: null, steps: [{ text: this.table.toys.gun.ball ? 'VISEZ, PUIS FEU' : this.table.toys.claw.ball ? 'MARTELEZ LES BATTEURS !' : act.twists[this.twist.kind][1], need: this.twist.need, done: this.twist.count, now: true, time: Number.isFinite(this.twist.until) ? Math.max(0, Math.ceil(this.twist.until - this.now)) : 0 }], hint: `${this.won.size} sur ${this.fair.length} avant la Grande Folie` };
    if (this.bout) return { act: 'LA PORTE EST FERMÉE', title: 'UNE BILLE À GAGNER', steps: [{ text: `TIRS ALLUMÉS : ${millions(this.bout.value).slice(0, -2)} MILLIONS CHACUN`, need: 1, done: 0, now: true, past: false, time: 0 }], hint: null, twist: null, foot: null, exit: this.exit, charge: null, ball: this.ball };
    const rest = Math.max(0, Math.ceil(this.dueAt - this.now)), t = this.twist && !this.twist.step ? this.twist : null;
    return {
      act: this.lesson ? `LEÇON ${this.lesson.index + 1} SUR 5` : this.phase === 2 ? 'LE GARDIEN' : this.mission === this.again ? 'REVANCHE' : `MISSION ${this.phase + 1} SUR 2`, title: this.open ? 'LA FENÊTRE EST OUVERTE' : this.offer ? 'CHOISISSEZ UN BONUS' : this.mission.name,
      steps: this.open ? [] : this.offer ? this.picks : this.mission.steps.map((s, i) => ({ text: s.text, need: this.needOf(s), done: i < this.step ? this.needOf(s) : i === this.step ? this.made_ : 0, now: i === this.step, past: i < this.step, time: i === this.step && this.dueAt ? rest : 0 })),
      hint: this.open ? (this.tempted ? null : act.fall) : this.offer ? 'Visez l’un des trois médaillons éclairés' : this.lesson ? this.lesson.text : this.dares ? `Ou défiez le gardien tout de suite : ${this.rules.labels[act.dare]?.[0] ?? ''}` : null,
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
    if (this.bout && name === `fleche-${act.dare}`) return 0.7 + 0.3 * Math.sin(this.now * 3); // la sortie respire, les tirs payants clignotent
    const shot = name.slice(7), lit = this.isOrange(shot) || (!this.offer && act.arrows?.[shot]?.some((k) => this.isOrange(k)));
    return lit ? ((this.now * 2.6) % 1 < 0.6 ? 1 : 0.1) : (this.flash.get(shot) ?? 0) > this.now ? 0.6 : 0.03;
  }
  /** Un repère flotte-t-il au-dessus de `key` ? */
  posted(key) { return !this.offer && this.isOrange(key); }
};
