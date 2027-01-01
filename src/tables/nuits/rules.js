// Les Mille et Une Nuits : chaque mission est un conte, que l'aube interrompt et que la nuit suivante reprend où il en était.
// Trois syllabes roulent la meule de la caverne, qui garde deux billes ; frottée trois fois, la lampe s'élève et le génie exauce.
import { Game as Base, money } from '../../kit/game.js';
import { ByMissions } from '../../kit/act.js';
import { WithEngine } from '../../kit/engines.js';
import { WithFeat } from '../../kit/moments.js';

const MAIN = ['orbite-g', 'caverne', 'tapis', 'lampe', 'route', 'orbite-d'];
export const WISHES = [['L’OR', 'UNE PLUIE DE DINARS'], ['LA CHANCE', 'BILLE ET RENVOIS PROTÉGÉS'], ['UN COMPAGNON', 'MULTIBILLE DES GÉNIES']];
const WORDS = ['se', 'sa', 'me'], SAID = ['SÉ…', 'SÉSA…', 'SÉSAME !'];
export const RULES = {
  main: MAIN,
  modes: [
    { name: 'SINDBAD LE MARIN', goal: 'SEPT VOYAGES : LES GRANDS TOURS', need: 4, time: 55, scene: 'mer', lit: ['orbite-g', 'route', 'orbite-d'] },
    { name: 'LES QUARANTE VOLEURS', goal: 'FOUILLEZ LES JARRES', need: 20, time: 55, scene: 'jarres', lit: ['orbite-d'], by: 'bouee' },
    { name: 'LE CHEVAL D’ÉBÈNE', goal: 'FAITES-LE GALOPER', need: 14, time: 60, scene: 'cheval', lit: ['orbite-g', 'orbite-d'], by: 'cheval' },
    { name: 'LE PÊCHEUR ET LE GÉNIE', goal: 'LA LAMPE OU L’ŒUF', need: 4, time: 60, scene: 'lampe', lit: ['lampe', 'captif'] },
    { name: 'LE PRINCE AU TAPIS', goal: 'SUIVEZ LA PRINCESSE', need: 3, time: 60, scene: 'tapis', roam: true },
    { name: 'LA VILLE DE CUIVRE', goal: 'FRANCHISSEZ SES SIX PORTES', need: 6, time: 80, scene: 'ville', each: MAIN },
  ],
  intro: 'nuit', modeWon: 'FIN DU CONTE', captiveBack: 'LE ROC S’ENVOLE !', extraSub: 'UN DON DU CALIFE',
  up: ['orbite-g', 'orbite-d'],
  labels: { tapis: ['LE SOMMET', 900000], route: ['LA ROUTE DE LA SOIE', 1000000], lampe: ['LA LAMPE', 600000], caverne: ['LA CAVERNE', 1000000], 'orbite-g': ['PORTE DE DAMAS', 600000], 'orbite-d': ['PORTE DE KOUFA', 700000], captif: ['L’ŒUF DU ROC', 800000] },
  multis: {
    voleurs: { balls: 3, title: 'LES QUARANTE VOLEURS', sub: 'TAPIS, SOIE, PORTES : JACKPOT', scene: 'jarres', jack: ['tapis', 'route', 'caverne', 'orbite-g', 'orbite-d'], value: 1000000, step: 250000, superAfter: 4, superShot: 'lampe', superValue: 6000000, superSub: 'SUPER JACKPOT À LA LAMPE', status: 'LES VOLEURS : JACKPOTS' },
    genies: { balls: 2, title: 'DEUX GÉNIES', sub: 'LAMPE, SOIE, CAVERNE', scene: 'genie', jack: ['lampe', 'route', 'caverne'], value: 700000, step: 250000, status: 'GÉNIES : LAMPE, SOIE, CAVERNE' },
  },
  ledger: { hole: 'lampe', big: 'voleurs', small: 'genies', names: { missions: 'LES CONTES', grand: 'LE SUPER JACKPOT', petit: 'LES DEUX GÉNIES', jouet: 'LE TAPIS VOLANT', adresse: 'L’ADRESSE', folie: 'LA GRANDE FOLIE' } },
  final: { name: 'LA MILLE ET UNIÈME NUIT', sub: 'TOUS LES CONTES À LA FOIS', shot: 'lampe', scene: 'aube', balls: 4, lit: ['LA DERNIÈRE NUIT', 'FROTTEZ LA LAMPE'], last: 'LA LAMPE, AVANT L’AUBE !', win: 'LE ROI PARDONNE', winSub: 'ELLE VIVRA : 50 000 000', lost: ['L’AUBE L’INTERROMPT', 'À LA NUIT PROCHAINE'] },
};

/** Dans la descente : deux de ces cinq contes, puis le roi des génies. */
export const ACT = {
  balls: [46e6, 108e6], dare: 'lampe', need: 6, full: 30, guard: 4, main: MAIN, fall: 'PLONGEZ DANS LE BASSIN', scene: 'nuit',
  missions: [
    { name: 'SÉSAME, OUVRE-TOI', scene: 'caverne', steps: [
      { shots: WORDS, order: true, do: 'unsay', text: 'DITES SÉ, SA, ME' }, { shots: ['caverne'], text: 'ENTREZ DANS LA CAVERNE' }, { shots: ['bouee'], need: 6, text: 'LES VOLEURS : AUX JARRES !' }, { shots: ['route'], text: 'FUYEZ PAR LA ROUTE' }] },
    { name: 'SINDBAD ET LE ROC', scene: 'roc', steps: [
      { shots: ['captif'], text: 'FRAPPEZ L’ŒUF GÉANT' }, { shots: ['tapis'], text: 'GRIMPEZ AU SOMMET' }, { shots: ['griffe'], need: 1, twist: 'griffe', text: 'ARRACHEZ-VOUS À SES SERRES' }, { shots: ['orbite-g', 'orbite-d'], need: 2, text: 'REPRENEZ LA MER' }] },
    { name: 'LE CHEVAL D’ÉBÈNE', scene: 'cheval', steps: [
      { shots: ['route'], text: 'ARRIVEZ À LA COUR' }, { shots: ['orbite-g', 'orbite-d'], need: 1, text: 'EN SELLE' }, { shots: ['tourniquet'], need: 10, text: 'TOURNEZ LA CHEVILLE' }, { shots: ['proie'], need: 3, twist: 'proies', text: 'SUIVEZ LES GAZELLES' }] },
    { name: 'LE TAPIS DU PRINCE', scene: 'tapis', steps: [
      { shots: ['orbite-d', 'route'], need: 1, text: 'MARCHANDEZ AU SOUK' }, { shots: ['lanterne'], need: 3, text: 'TAPIS : TROIS LANTERNES' }, { shots: ['lampe'], text: 'RENTREZ AU PALAIS' }] },
    { name: 'LE PÊCHEUR ET LE GÉNIE', scene: 'genie', steps: [
      { shots: ['lampe'], need: 2, do: 'doze', text: 'FROTTEZ LA LAMPE' }, { shots: ['voeu'], do: 'awake', text: 'QU’IL EXAUCE UN VŒU' }, { shots: ['se', 'me'], text: 'ENFERMEZ-LE : SÉ ET ME' }] },
  ],
  boss: { name: 'LE ROI DES GÉNIES', scene: 'genie', steps: [
    { shots: ['lampe'], need: 3, do: 'doze', text: 'RÉVEILLEZ-LE' }, { shots: ['tapis', 'route'], text: 'ÉCHAPPEZ À SA FUMÉE' }, { shots: ['caverne'], own: true, do: 'open_', text: 'VOLEZ LE SCEAU' },
    { shots: MAIN, need: 6, text: 'IL SE DÉCHAÎNE : PARTOUT !' }, { shots: ['lampe'], own: true, do: 'doze', text: 'SCELLEZ LA LAMPE !' }] },
  twists: { proies: ['LES GAZELLES', 'TOUCHEZ-EN TROIS'], tempete: ['TEMPÊTE DE SABLE', 'DEUX GRANDS TIRS'], griffe: ['LES SERRES DU ROC', 'ARRACHEZ-LUI LA BILLE'], colosse: ['LE CAVALIER DE CUIVRE', 'FRAPPEZ-LE TROIS FOIS'] },
  lessons: [
    { name: 'LE SOMMET', text: 'Montez la rampe de gauche, avec le batteur droit : le tapis vous attend.', steps: [{ shots: ['tapis'], need: 2, text: 'LE SOMMET' }] },
    { name: 'LA ROUTE DE LA SOIE', text: 'Montez la rampe de droite, avec le batteur gauche.', steps: [{ shots: ['route'], need: 2, text: 'LA ROUTE DE LA SOIE' }] },
    { name: 'PILOTER LE TAPIS', text: 'En vol, tenez un batteur pour pencher de son côté. Cueillez deux lanternes.', steps: [{ shots: ['tapis'], text: 'LE SOMMET' }, { shots: ['lanterne'], need: 2, text: 'DEUX LANTERNES' }] },
    { mission: 0, text: 'Un conte entier : trois syllabes, la caverne, les jarres, la route.' },
    { boss: true, text: 'Scellez le roi des génies en trois billes.' },
  ],
};
export const NOTICE = {
  lead: 'Bagdad, la mille et unième nuit. Shéhérazade raconte ; l’aube l’interrompt, et le conte reprend plus tard là où il s’était arrêté.',
  multis: { voleurs: ['caverne', 'Dites SÉ, SA, ME dans l’ordre : la meule roule. La caverne garde la première bille, puis la deuxième ; à la troisième, les quarante voleurs reviennent.'], genies: ['lampe', 'C’est le troisième vœu : un compagnon.'] },
  engine: ['vol', 'La rampe de gauche mène au tapis. En vol, tenez le batteur gauche ou droit pour pencher de ce côté, lâchez pour filer droit. Trois lanternes : chacune paie, les trois ensemble 5 millions. Deux coups sur l’œuf lèvent un vent favorable : tout double.'],
  more: [['voeu', 'Les trois vœux', 'Frottez la lampe trois fois : elle s’élève, le puits s’ouvre. Dedans, batteur gauche pour changer de vœu, batteur droit pour l’exiger. Les trois exaucés, le génie est libre : 10 millions.'], ['bouee', 'Les quarante jarres', 'Un voleur se cache dans l’une des trois : son couvercle tremble. Il compte pour cinq. À quarante, 5 millions.'], ['astrolabe', 'L’astrolabe', 'Il tourne dans le sens du dernier batteur touché et dévie la bille vers le cheval ou vers le souk.'], ['cheval', 'Le cheval d’ébène', 'Plus il galope, plus il paie.'], ['captif', 'L’œuf du Roc', 'Il donne la bille en plus, quand elle est allumée.']],
};
/** Le mécanisme propre à la table. */
export const ENGINE = { key: 'vol', name: 'LE VENT SE LÈVE', sub: 'AU TAPIS : TOUT DOUBLE', arm: ['captif'], need: 2, span: 40, avoid: [], won: 'TROIS LANTERNES !' };

export class Game extends WithFeat(WithEngine(ByMissions(Base, ACT), ENGINE), 'nuits') {
  constructor(world) { super(world, RULES); }
  fresh() {
    this.shut();
    Object.assign(this, { tales: {}, rubs: 0, up_: false, wish: null, granted: [], size: 0, word: 0, sesame: false, caves: 0, robbers: 0, thief: 0, foundAt: -9, lapse: -9, rides: 0, turns: this.table.horse.turns, waked: 0, rubAt: -9, wishAt: -9, freeAt: -9, eggAt: -9, stolen: 0, was: [], kept: 0 });
    Object.assign(this.table.stone, { said: 0, wanted: 0 });
    this.table.lamp.wanted = 0;
  }
  ready() {
    super.ready();
    this.table.well.since = 0;
    this.skill = { target: Math.floor(this.now * 7) % 2 ? 'cheval' : 'astrolabe', until: Infinity };
  }
  event(e) {
    if (e.type === 'mec') return this.works(e), true;
    if (e.type === 'target' && e.name.startsWith('syllabe')) return this.speak(Number(e.name.at(-1)) - 1), true;
    if (e.type === 'bumper') this.jar(Number(e.name.at(-1)) - 1);
    if (e.type === 'hole') return e.name === 'lampe' ? this.sink(e.ball) : this.enter(e.ball), true;
    if (e.type === 'hit' && e.other && e.strength > 0.35 && (e.ball.captive || e.other.captive)) this.eggAt = this.now;
    return false;
  }
  works(e) {
    if (this.skill?.target === e.name) { this.skill = null; this.win('TIR D’ADRESSE', 1500000); }
    if (e.name === 'cheval') { this.add(30000); this.flash.set('cheval', this.now + 0.6); }
    if (e.name === 'astrolabe') { this.add(25000); this.flash.set('astrolabe', this.now + 0.6); }
    if (e.name === 'meule' && !this.nested && !this.multi && !this.mode && !this.inside('meule', 3)) this.say('LA MEULE EST MUETTE', `DITES « ${['SÉ', 'SA', 'ME'][this.word] ?? 'SÉ'} »`, 1.8, 'caverne');
    if (e.name === 'tapis-vole') { this.rides++; this.protect(); if (!this.multi) this.say('LE TAPIS S’ENVOLE', 'TENEZ UN BATTEUR : IL PENCHE', 2.2, null); }
    if (e.name === 'lanterne') { this.add(500000 * (this.gear_.on ? 2 : 1)); this.sound('step', 2 + e.n * 2); this.chain('lanterne'); this.progress('lanterne'); }
    if (e.name === 'tapis-pose') this.protect();
  }
  _vol(e, keys, q) {
    if (e.type !== 'mec' || e.name !== 'tapis-pose') return;
    const { caught } = e;
    if (caught === 3) return this.mastered(q.on ? 10000000 : 5000000, q.on ? 'VENT FAVORABLE : 10 000 000' : null);
    if (caught && !this.multi) this.say(caught > 1 ? 'DEUX LANTERNES' : 'UNE LANTERNE', money(500000 * caught * (q.on ? 2 : 1)), 1.6, null);
    if (q.on) this.stow();
  }
  chain(name) { if (name === 'lanterne') return void (this.made = name); super.chain(name); }

  special(name) {
    if (name === 'lampe') return this.rub();
    if (name === 'captif' && this.mode && !this.mode.final && this.mode.name !== RULES.modes[3].name) { this.mode.until += 8; this.say('LE ROC RETIENT LA NUIT', '+ 8 SECONDES', 1.6, 'roc'); return true; }
    return false;
  }
  /** On frotte la lampe. Elle lance un conte, ou réveille son hôte. */
  rub() {
    this.rubAt = this.now;
    if (this.pays('lampe')) return true;
    if (this.nested) { this.rubs = Math.min(3, this.rubs + 1); return false; }
    if (this.modeLit && !this.mode && !(this.multi && this.ready4final)) return this.startMode(), this.warm(), true;
    this.warm();
    if (this.up_) this.say('LA LAMPE S’ÉLÈVE', 'ENTREZ DESSOUS', 2.6, 'lampe');
    else if (!this.multi) this.say('VOUS FROTTEZ LA LAMPE', `ENCORE ${3 - this.rubs}`, 1.6, 'lampe');
    return true;
  }
  warm() { if (this.up_ || this.nested) return; if (++this.rubs >= 3) { this.up_ = true; this.sound('ready'); } }
  /** La bille est tombée sous la lampe : le génie sort, un vœu à choisir. */
  sink(b) {
    const { lampe } = this.table.hole;
    this.flash.set('lampe', this.now + 1);
    this.chain('lampe');
    this.rubAt = this.now;
    const own = this.nested && this.aims().includes('voeu');
    if (!own && this.pays('lampe') | 0) return lampe.eject(b, 1.4);
    if (!own && (!this.up_ || this.multi || this.nested || this.mode?.final)) return this.add(150000), lampe.eject(b, 1);
    const left = [0, 1, 2].filter((i) => !this.granted.includes(i));
    this.wish = { ball: b, i: left[0], left, from: this.now, until: this.now + 7, said: -1 };
    this.wishAt = this.now;
    this.sound('fanfare', 0);
    this.say('ORDONNE, MAÎTRE', 'GAUCHE : CHANGER · DROITE : VOULOIR', 2, 'genie');
  }
  turn_() { const w = this.wish; w.i = w.left[(w.left.indexOf(w.i) + 1) % w.left.length]; this.sound('step', w.i * 2); w.said = -1; }
  grant() {
    const { wish } = this, k = wish.i, own = this.nested;
    this.wish = null;
    this.wishAt = this.now;
    Object.assign(this, { up_: false, rubs: 0 });
    this.granted.push(k);
    this.size = this.granted.length;
    if (k === 0) this.win('DES PLUIES D’OR', 3000000, null, 'genie');
    if (k === 1) { this.kickback = { g: true, d: true }; this.saveUntil = Math.max(Number.isFinite(this.saveUntil) ? this.saveUntil : 0, this.now + 20); this.win('LA CHANCE EST À VOUS', 1000000, 'BILLE ET RENVOIS PROTÉGÉS', 'genie'); }
    if (k === 2 && !own) this.begin('genies');
    if (k === 2 && own) this.deal(this.hatch.full * 0.5);
    if (own) this.made = 'voeu', this.aims().includes('voeu') && this.hit('voeu', { x: wish.ball.x, y: wish.ball.y });
    this.table.hole.lampe.eject(wish.ball, 1.1);
    if (this.granted.length < 3) return;
    this.granted = [];
    this.freeAt = this.now;
    this.after(2.6, () => this.win('LE GÉNIE EST LIBRE', 10000000, 'TROIS VŒUX : 10 000 000', 'genie', 'super'));
  }

  // ── Sésame
  speak(i) {
    this.sound('step', i * 2);
    this.add(150000);
    this.flash.set(`syllabe-${i + 1}`, this.now + 0.6);
    this.chain(WORDS[i]);
    if (this.nested) { const at = this.aims().indexOf(WORDS[i]); if (at >= 0) this.table.stone.said = Math.min(3, i + 1); return; }
    if (this.sesame || this.mode?.final) return;
    if (i !== this.word) { if (!this.mode && !this.multi) this.say('LA MONTAGNE ÉCOUTE…', `ELLE ATTEND « ${['SÉ', 'SA', 'ME'][this.word]} »`, 1.6, 'caverne'); return; }
    this.word++;
    this.table.stone.said = this.word;
    this.table.stone.struck = this.now;
    this.world.emit('mec', { name: 'meule-roule', voice: 'pierre', x: 0.14, y: 0.75, strength: 1 });
    if (this.word < 3) return void this.say(SAID[i], `PUIS « ${['SÉ', 'SA', 'ME'][this.word]} »`, 1.8, 'caverne');
    this.sesame = true;
    this.add(1500000);
    this.sound('ready');
    this.say('SÉSAME, OUVRE-TOI !', this.multi ? 'JACKPOT DANS LA CAVERNE' : this.caves === 2 ? 'ENTREZ : ILS REVIENNENT' : 'LA CAVERNE EST OUVERTE', 2.6, 'caverne');
  }
  unsay() { Object.assign(this.table.stone, { said: 0 }); }
  doze() { this.rubs = 0; }
  awake() { this.up_ = true; }
  open_() { this.say('LE SCEAU DE SALOMON', 'DANS LA CAVERNE', 2.6, 'caverne'); }
  mute() { Object.assign(this, { word: 0, sesame: false }); this.table.stone.said = 0; }
  enter(b) {
    const { caverne } = this.table.hole;
    this.flash.set('caverne', this.now + 1);
    this.chain('caverne');
    const paid = this.pays('caverne'), busy = this.multi || this.nested || this.mode?.final;
    if (busy || !this.sesame) { if (!paid) this.add(300000); if (this.multi) this.mute(); return caverne.eject(b, paid ? 1.4 : 1); }
    this.mute();
    this.caves++;
    this.add(3000000);
    this.sound('lock', this.caves);
    if (this.caves < 3) {
      b.locked = true;
      this.say(this.caves === 1 ? 'LE TRÉSOR VOUS GARDE' : 'DEUX DANS LA CAVERNE', this.caves === 1 ? 'ENCORE DEUX BILLES' : 'LA PROCHAINE : LES VOLEURS', 2.8, 'caverne');
      this.saveUntil = Math.max(Number.isFinite(this.saveUntil) ? this.saveUntil : 0, this.now + 10);
      if (!this.playing.length && !this.queue.length) this.serve(true);
      return;
    }
    this.spill(1.2);
    this.begin('voleurs');
  }
  /** La caverne rend tout ce qu'elle gardait. */
  spill(delay = 0.4) {
    this.caves = 0;
    this.table.hole.caverne.balls.forEach((o, i) => { o.locked = false; this.table.hole.caverne.eject(o, delay + i * 1.1); });
  }

  // ── Les jarres
  jar(i) {
    const found = i === this.thief && this.now > this.foundAt + 0.4;
    this.robbers += found ? 5 : 1;
    if (found) {
      this.foundAt = this.now; this.found = i;
      this.thief = (i + 1 + Math.floor(this.now * 53) % 2) % 3;
      this.add(150000);
      this.sound('drop');
    }
    if (this.robbers < 40) { if (found && !this.nested && !this.mode && !this.multi) this.say('UN VOLEUR !', `${this.robbers} SUR 40`, 1.3, 'jarres'); return; }
    this.robbers = 0;
    this.stolen++;
    this.win('QUARANTE JARRES', 5000000, null, 'jarres');
  }

  // ── Le conte s'interrompt à l'aube
  modeBegins(m) {
    const old = this.tales[m.index];
    if (old) { Object.assign(m, { count: old.count, hit: new Set(old.hit), total: old.total }); this.say('LE CONTE REPREND', m.name, 3, m.scene); }
    this.toldAt = this.now;
  }
  dawnBreaks() {
    const m = this.mode;
    this.tales[m.index] = { count: m.count, hit: [...m.hit], total: m.total };
    this.lapse = this.now;
    Object.assign(this, { mode: null, modeLit: true, choice: (this.choice + 1) % RULES.modes.length });
    this.say('L’AUBE SE LÈVE', m.count ? `LA SUITE DEMAIN : ${m.count} SUR ${m.need}` : 'ELLE SE TAIT', 2.8, 'aube');
    this.sound('groan', 1);
  }
  /** Part de nuit qui reste au conte, 1 à 0. */
  get sand() { const m = this.mode; return this.nested ? (this.dueAt ? clamp01((this.dueAt - this.now) / (this.task?.time || 1)) : 1) : m && !m.final && Number.isFinite(m.until) ? clamp01((m.until - this.now) / m.time) : 1; }

  always(now) {
    const { stone, lamp, hole, horse } = this.table, { flippers } = this.world, aims = this.nested ? this.aims() : [], live = !this.over && !this.tilted;
    const press = flippers.map((f, i) => f.pressed && !this.was[i]);
    this.was = flippers.map((f) => f.pressed);
    const ask = live && (this.nested ? aims.includes('caverne') || (!!this.bout && this.bout.lit.has('caverne')) : this.wanted('caverne') && !!(this.mode || this.multi));
    stone.wanted = live && (this.sesame || ask) ? 1 : 0;
    lamp.wanted = live && (this.nested ? aims.includes('voeu') : this.up_ && !this.multi && !this.mode?.final) ? 1 : 0;
    for (const h of [hole.lampe, hole.caverne]) for (const b of h.balls) if (b.phase === 'fall' && !b.locked && this.wish?.ball !== b && b.clock < -1.5) h.eject(b, 0.2);
    if (this.over && this.wish) this.wish = null;
    if (!live) return;
    if (this.wish) {
      const w = this.wish;
      if (now > w.from + 0.35) {
        if (press[0]) this.turn_();
        if (press[1] || now > w.until) this.grant();
      }
      if (this.wish && w.said !== w.i && now > w.from + 1.2) { w.said = w.i; this.say(WISHES[w.i][0], this.nested && w.i === 2 ? 'LA JAUGE SE REMPLIT' : WISHES[w.i][1], 6, 'genie'); }
    }
    for (; this.turns < horse.turns; this.turns++) { this.add(20000); this.progress('cheval'); }
  }
  tick(now) {
    const m = this.mode;
    if (m && !m.final && !this.multi && now > m.until - 0.02 && !this.paused()) this.dawnBreaks();
    super.tick(now);
  }
  tilts() { super.tilts?.(); this.wish = null; }
  gone(b) { if (this.wish?.ball === b) this.wish = null; }
  paused() { return super.paused() || !!this.wish; }
  place() { return this.open ? 'ouvert' : null; }
  where() { return this.up_ ? 'LA LAMPE EST OUVERTE' : this.sesame ? 'LA CAVERNE EST OUVERTE' : `DITES « ${['SÉ', 'SA', 'ME'][this.word]} » · JARRES ${this.robbers} SUR 40`; }
  wants(shot) {
    if (this.multi || this.mode?.final) return null;
    if (shot === 'caverne') return this.sesame ? true : null;
    if (shot === 'lampe') return this.up_ || (this.modeLit && !this.mode) ? true : null;
    if (shot === 'tapis') return this.gear_?.on ? true : null;
    return null;
  }
  lamp(name, n, blink) {
    if (name.startsWith('syllabe-')) { const a = this.nested ? this.aims() : null; return a ? (a.includes(WORDS[n - 1]) ? blink(3) : 0.06) : this.sesame ? blink(4) : n <= this.word ? 1 : n === this.word + 1 ? blink(1.8, 0.65) : 0.06; }
    if (name.startsWith('tresor-')) return this.multi?.kind === 'voleurs' ? blink(7) : n <= this.caves ? 1 : n === this.caves + 1 && this.sesame ? blink(2.4) : 0.05;
    if (name.startsWith('frotte-')) return this.up_ ? blink(4) : n <= this.rubs ? 1 : 0.06;
    if (name.startsWith('voeu-')) return this.wish ? (this.wish.i === n - 1 ? blink(5, 0.7) : 0.05) : this.now < this.freeAt + 4 ? blink(8) : this.granted.includes(n - 1) ? 1 : 0.06;
    if (name === 'cheval') return this.skill?.target === 'cheval' ? blink(5) : 0.12 + 0.88 * Math.min(1, Math.abs(this.table.horse.omega) / 8);
    if (name === 'astre') return this.skill?.target === 'astrolabe' ? blink(5) : 0.3;
    return 0.1;
  }
  mood(now) { return 0.85 + 0.08 * Math.sin(now * 1.3) + (this.multi ? 0.45 : 0) + (this.wish ? 0.8 : 0) + 1.2 * Math.exp(-Math.max(0, now - this.wishAt) * 1.6); }
}
const clamp01 = (v) => Math.max(0, Math.min(1, v));
