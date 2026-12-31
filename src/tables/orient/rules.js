// Le Rapide d'Orient : de Paris à Constantinople, six étapes, chacune avec sa règle. On monte dans un wagon, on descend à la
// correspondance ; un billet garde la bille à bord ; la plaque tournante distribue les missions et trois voies ; la chaudière tient
// la pression ; à bord, un collier a disparu et chaque voyageur a son alibi.
import { Game as Base, money } from '../../kit/game.js';
import { ByMissions } from '../../kit/act.js';
import { WithEngine } from '../../kit/engines.js';
import { WAYS } from './plan.js';

const MAIN = ['viaduc', 'plaque', 'gare', 'foyer', 'valises', 'wagon'];
/** Les étapes : nom, règle affichée. */
export const VILLES = [
  { nom: 'PARIS', regle: 'BAGAGES : TOUT COMPTE DOUBLE' }, { nom: 'MUNICH', regle: 'BOUÉES : TROIS FOIS PLUS' }, { nom: 'VIENNE', regle: 'LA VALSE : ENCHAÎNEZ SANS HÂTE' },
  { nom: 'BUDAPEST', regle: 'LES VOYAGES PAIENT DOUBLE' }, { nom: 'BELGRADE', regle: 'LA NEIGE PAIE DOUBLE' }, { nom: 'CONSTANTINOPLE', regle: 'TERMINUS : TOUT PAIE DOUBLE' },
];
/** Qui voyage dans chaque wagon. */
export const SUSPECTS = [['LA CANTATRICE', 'ELLE CHANTAIT'], ['LE COLONEL', 'IL DORMAIT'], ['LA VOYANTE', 'ELLE LE SAVAIT'], ['LE DIPLOMATE', 'IL ÉCRIVAIT']];

export const RULES = {
  main: MAIN,
  modes: [
    { name: 'LES BAGAGES', goal: 'TROIS VALISES À BORD', need: 3, time: 60, scene: 'valises', lit: ['valises'], by: 'valise' },
    { name: 'LA NEIGE', goal: 'VIADUC ET PLAQUE', need: 4, time: 60, scene: 'neige', lit: ['viaduc', 'plaque'] },
    { name: 'LA VALSE', goal: 'VIADUC ET GARE', need: 4, time: 65, scene: 'valse', lit: ['viaduc', 'gare'] },
    { name: 'À TOUTE VAPEUR', goal: 'PELLETEZ', need: 40, time: 60, scene: 'chaudiere', lit: ['foyer'], by: 'tourniquet' },
    { name: 'LE COLLIER VOLÉ', goal: 'INTERROGEZ LES WAGONS', need: 3, time: 90, scene: 'collier', lit: ['wagon', 'gare'], by: 'suspect' },
    { name: 'LA LIGNE ENTIÈRE', goal: 'TOUS LES SERVICES', need: 6, time: 90, scene: 'carte', each: MAIN },
  ],
  intro: 'locomotive', modeWon: 'EN VOITURE !', captiveBack: 'BIEN VISÉ', extraSub: 'OFFERTE PAR LA COMPAGNIE',
  up: ['foyer'],
  labels: { viaduc: ['LE VIADUC', 150000], gare: ['LE QUAI', 75000], plaque: ['LA PLAQUE TOURNANTE', 75000], foyer: ['LE FOYER', 75000], valises: ['LES VALISES', 75000], wagon: ['EN VOITURE !', 100000], neige: ['LE TUNNEL DE NEIGE', 150000], telegraphe: ['LE TÉLÉGRAPHE', 75000], horloge: ['L’HORLOGE', 75000] },
  multis: {
    grand: { balls: 3, title: 'LE GRAND DÉPART !', sub: 'VIADUC, GARE, WAGONS', scene: 'locomotive', jack: ['viaduc', 'gare', 'wagon', 'foyer'], value: 150000, step: 30000, superAfter: 7, superShot: 'viaduc', superValue: 1750000, superSub: 'SUPER JACKPOT AU VIADUC', status: 'GRAND DÉPART : JACKPOTS' },
    avalanche: { balls: 2, title: 'AVALANCHE !', sub: 'VIADUC, PLAQUE, VALISES', scene: 'neige', jack: ['viaduc', 'plaque', 'valises'], value: 200000, step: 50000, status: 'AVALANCHE : VIADUC, PLAQUE' },
  },
  ledger: { hole: 'plaque', big: 'grand', small: 'avalanche', names: { missions: 'LES SERVICES', grand: 'LE SUPER JACKPOT', petit: 'L’AVALANCHE', jouet: 'LA PRESSION', adresse: 'L’ADRESSE', folie: 'LA GRANDE FOLIE' } },
  final: { name: 'LA CORNE D’OR', sub: 'TERMINUS EN VUE : TOUS LES TIRS', shot: 'gare', scene: 'terminus', balls: 4, lit: ['CONSTANTINOPLE EN VUE', 'VISEZ LA PLAQUE TOURNANTE'], last: 'ENTREZ EN GARE !', win: 'CONSTANTINOPLE !', winSub: 'À L’HEURE DITE : 50 000 000', lost: ['ARRÊT EN RASE CAMPAGNE', 'RETOUR À LA PLAQUE'] },
};
/** Dans la descente : deux de ces cinq missions, puis l'homme au manteau. */
export const ACT = {
  balls: [18e6, 46e6], dare: 'plaque', need: 6, full: 30, guard: 3, main: MAIN, choices: ['viaduc', 'plaque', 'gare'], pick: 'UN TIR, UN BONUS', fall: 'SAUTEZ EN MARCHE', scene: 'locomotive',
  missions: [
    { name: 'LE COLLIER VOLÉ', scene: 'collier', steps: [
      { shots: ['wagon', 'gare'], need: 1, do: 'summon', text: 'MONTEZ À BORD' }, { shots: ['valises'], need: 2, text: 'FOUILLEZ LES BAGAGES' }, { shots: ['proie'], need: 4, twist: 'proies', text: 'DES PIES L’EMPORTENT !' }, { shots: ['plaque'], text: 'RENDEZ-LE AU CHEF DE TRAIN' }] },
    { name: 'BLOQUÉS PAR LA NEIGE', scene: 'neige', steps: [
      { shots: ['tourniquet'], need: 12, text: 'PELLETEZ, IL FAIT FROID' }, { shots: ['plaque'], text: 'DÉGAGEZ LA PLAQUE' }, { shots: ['bouee'], need: 6, text: 'CASSEZ LA GLACE' }, { shots: ['viaduc'], text: 'PASSEZ LE VIADUC' }] },
    { name: 'LE RETARD', scene: 'horloge', steps: [
      { shots: ['horloge', 'telegraphe'], text: 'TÉLÉGRAPHIEZ L’HEURE' }, { shots: ['foyer'], need: 2, text: 'DU CHARBON !' }, { shots: ['viaduc', 'gare'], time: 45, text: 'BRÛLEZ LES ÉTAPES' }] },
    { name: 'LA VALSE DE VIENNE', scene: 'valse', steps: [
      { shots: ['valises'], need: 3, text: 'DESCENDEZ LES MALLES' }, { shots: ['viaduc', 'gare'], order: true, text: 'UN TOUR À GAUCHE, UN À DROITE' }, { shots: ['plaque'], text: 'TOURNEZ, TOURNEZ' }] },
    { name: 'HAUTE PRESSION', scene: 'chaudiere', steps: [
      { shots: ['foyer'], text: 'OUVREZ LE FOYER' }, { shots: ['vapeur'], need: 1, do: 'rouse', text: 'AMENEZ L’AIGUILLE AU ROUGE' }, { shots: ['gare'], text: 'ET FILEZ PAR LA GARE' }] },
  ],
  boss: { name: 'L’HOMME AU MANTEAU', scene: 'ombre', steps: [
    { shots: ['telegraphe', 'horloge'], need: 1, text: 'DONNEZ L’ALERTE' }, { shots: ['wagon', 'gare'], need: 2, do: 'summon', text: 'SUIVEZ-LE À BORD' }, { shots: ['plaque'], own: true, text: 'AIGUILLEZ-LE SUR UNE VOIE' },
    { shots: ['viaduc', 'foyer', 'valises', 'gare'], need: 5, text: 'IL COURT SUR LES TOITS' }, { shots: ['gare'], own: true, text: 'TERMINUS, MONSIEUR' }] },
  twists: { proies: ['LES PIES VOLEUSES', 'TOUCHEZ-EN TROIS'], miroirs: ['LES GLACES DU SALON', 'TRAVERSEZ-EN DEUX'], tempete: ['LA TEMPÊTE DE NEIGE', 'DEUX GRANDS TIRS'], griffe: ['LA GRUE À CHARBON', 'ARRACHEZ-LUI LA BILLE'], colosse: ['L’HOMME AU MANTEAU', 'FRAPPEZ-LE TROIS FOIS'] },
  lessons: [
    { name: 'LE VIADUC', text: 'Montez la rampe de gauche, avec le batteur droit.', steps: [{ shots: ['viaduc'], need: 2, text: 'LE VIADUC' }] },
    { name: 'LE QUAI', text: 'La rampe du milieu mène au quai : le train du fond y prend la bille. Un batteur choisit où elle descend.', steps: [{ shots: ['gare'], need: 2, text: 'LE QUAI' }] },
    { name: 'CORRESPONDANCE', text: 'La plaque tournante, puis la gare, sans perdre la bille.', same: true, steps: [{ shots: ['plaque'], text: 'LA PLAQUE TOURNANTE' }, { shots: ['gare'], text: 'LA GARE' }] },
    { mission: 3, text: 'Une mission entière : les valises, le viaduc, la gare, la plaque.' },
    { boss: true, text: 'Démasquez l’homme au manteau en trois billes.' },
  ],
};
export const NOTICE = {
  lead: 'Gare de l’Est, 1889. Le train traverse la table : visez un wagon, la bille y monte, et vous choisissez de quel côté elle descend.',
  multis: { grand: ['valises', 'Trois valises font un billet. Avec un billet, la bille reste à bord ; au troisième, le train rend tout : grand départ.'], avalanche: ['plaque', 'Lancez trois fois la bille dans le tunnel de neige, depuis la plaque tournante.'] },
  engine: ['vapeur', 'Trois passages au foyer allument la chaudière. Tourniquet et bouées font monter la pression : amenez l’aiguille au rouge avant qu’elle retombe.'],
  more: [
    ['wagon', 'Le train', 'Il s’arrête en gare à chaque tour. Une bille à bord : batteur gauche, elle descend par le rail gauche ; batteur droit, par le droit. La correspondance allumée paie double.'],
    ['plaque', 'La plaque tournante', 'Elle présente trois voies tour à tour : un batteur lance la bille sur celle qui est en face.'],
    ['gare', 'Le quai', 'La bille attend au bout de la rampe ; le premier wagon libre l’emmène.'],
    ['horloge', 'L’heure', 'Le retard court. L’horloge et le télégraphe le rattrapent : arrivé à l’heure, une étape paie double.'],
    ['foyer', 'La ligne', 'Voyages, viaduc et foyer avancent vers la ville suivante. Chaque ville a sa règle.'],
  ],
};
export const ENGINE = { key: 'vapeur', name: 'SOUS PRESSION', sub: 'L’AIGUILLE AU ROUGE !', arm: ['foyer'], need: 3, span: 45, avoid: [], won: 'LES SOUPAPES CHANTENT' };
const SIDE = { 1: 'GAUCHE', '-1': 'DROITE' };

export class Game extends WithEngine(ByMissions(Base, ACT), ENGINE) {
  constructor(world) { super(world, RULES); }
  fresh() {
    this.shut();
    const { train, plaque, boiler } = this.table;
    Object.assign(this, { stage: 0, miles: 0, late: 4, lateAt: this.now + 20, ticket: false, tickets: 0, lit_: 1, snow: 0, dial_: null, raiseAt: 0, thief: this.dice(4, 3), cleared: new Set(), named: null, namedAt: -9, whistle: -9, arrived: -9, trips: 0, ups_: [] });
    train.clear(); plaque.turning = false; plaque.i = 0; boiler.p = 0.15;
  }
  ready() {
    super.ready();
    this.table.well.since = 0;
    this.table.train.run = true;
    this.skill = { target: Math.floor(this.now * 7) % 3, until: Infinity };
  }
  dice(n, k = 1) { return Math.floor(Math.abs(Math.sin(this.now * 917.3 * k + (this.score ?? 0) * 1e-5 + k)) * 1e6) % n; }
  get ville() { return VILLES[this.stage]; }
  /** Ce que la ville où l'on est multiplie. */
  boost(kind) { return this.stage === 5 || (kind === 'valise' && this.stage === 0) || (kind === 'voyage' && this.stage === 3) || (kind === 'neige' && this.stage === 4) ? 2 : kind === 'bouee' && this.stage === 1 ? 3 : 1; }

  event(e) {
    if (e.type === 'train') return this.traffic(e), true;
    if (e.type === 'drop') return this.luggage(e), true;
    if (e.type === 'spin') { this.table.boiler.stoke(0.03); this.progress('tourniquet'); return false; }
    if (e.type === 'bumper') { this.table.boiler.stoke(0.035); if (this.boost('bouee') > 1) this.add(20000); return false; }
    if (e.type === 'target' && (e.name === 'horloge' || e.name === 'telegraphe')) { this.late = Math.max(0, this.late - (e.name === 'horloge' ? 2 : 1)); this.lateAt = this.now + 20; return false; }
    if (e.type === 'hole') return e.name === 'neige' ? this.snowed(e.hole, e.ball) : this.turntable(e.hole, e.ball), true;
    return false;
  }
  chain(name) { super.chain(name); if (this.stage === 2 && !this.nested) this.comboUntil = this.now + 11; }

  // ── Le train
  /** Une mission l'attend : il se presse, et s'arrête plus longtemps. */
  summon() { this.table.train.call(4); this.table.train.stop = 4.5; }
  get quiet() { return !this.offer && !this.open && !this.bout; }
  traffic(e) {
    const { train } = this.table, b = e.ball;
    if (e.name === 'siffle') { this.whistle = this.now; if (this.now > this.whistledAt + 6 || !this.whistledAt) { this.whistledAt = this.now; this.sound('train'); } return; }
    if (e.name === 'heurt') { this.flash.set('train', this.now + 0.4); this.add(10000); this.sound('drop'); return; }
    if (e.name === 'gare' || e.name === 'part') { if (e.name === 'part') this.sound('step', 1); return; }
    if (e.name === 'quai') return;
    if (e.name === 'monte' || e.name === 'embarque') {
      this.lit_ = this.dice(2, 5) ? 1 : -1;
      this.aboard = this.now;
      if (e.name === 'monte') this.shot('wagon');
      this.question(e.car);
      if (this.ticket && !this.nested && !this.multi && !this.mode?.final) return this.lodge(b);
      if (this.quiet && !this.named_) this.say(`DESCENTE À ${SIDE[this.lit_]}`, 'UN BATTEUR CHOISIT LE CÔTÉ', 2.2, null);
      return;
    }
    if (e.name === 'descend') {
      const right = e.side === this.lit_;
      this.trips++;
      this.protect();
      const won = (right ? 200000 : 75000) * this.boost('voyage');
      this.add(won);
      if (this.quiet && !this.multi && !this.mode) this.say(right ? 'CORRESPONDANCE !' : 'TOUT LE MONDE DESCEND', money(won), 1.5, null);
      this.travel(right ? 2 : 1);
      train.stop = this.mode?.by === 'suspect' ? 4 : 2.6;
    }
  }
  /** Avec un billet, la bille reste dans son compartiment ; à la troisième, le train rend tout. */
  lodge(b) {
    const { train } = this.table;
    this.ticket = false;
    this.raiseAt = this.now + 0.5;
    this.tickets++;
    if (this.tickets < 3) {
      b.locked = true;
      train.kept.add(b);
      this.sound('lock', this.tickets);
      this.say('BILLET COMPOSTÉ', this.tickets < 2 ? 'ELLE RESTE À BORD' : 'ENCORE UN : GRAND DÉPART', 2.8, 'valises');
      this.saveUntil = Math.max(Number.isFinite(this.saveUntil) ? this.saveUntil : 0, this.now + 10);
      if (!this.playing.length && !this.queue.length) this.serve(true);
      return;
    }
    this.release();
    this.begin('grand');
  }
  release() { const { train } = this.table; for (const o of train.kept) o.locked = false; train.kept.clear(); this.tickets = 0; }
  finalBegins() { this.release(); this.ticket = false; }
  /** Interroger le voyageur du wagon où l'on vient de monter. */
  question(i) {
    this.named_ = false;
    if (i < 0 || this.nested || this.multi || this.mode?.by !== 'suspect') return;
    const [who, alibi] = SUSPECTS[i];
    this.named = i; this.namedAt = this.now; this.named_ = true;
    if (i === this.thief && this.cleared.size) { this.mode.count = this.mode.need - 1; this.thief = this.dice(4, 11); this.cleared.clear(); this.add(1000000); this.progress('suspect'); return; }
    this.cleared.add(i);
    this.progress('suspect');
    if (this.mode) this.say(who, `${alibi} · ENCORE ${this.mode.need - this.mode.count}`, 2.6, 'collier');
  }

  // ── La ligne
  travel(n) {
    if (this.nested || this.mode?.final) return;
    this.miles += n;
    if (this.miles < 6) return;
    this.miles = 0;
    const onTime = this.late <= 3, end = this.stage === 4;
    this.stage = (this.stage + 1) % 6;
    this.arrived = this.now;
    this.late = Math.min(9, this.late + 1);
    const won = (end ? 3000000 : 600000) * (onTime ? 2 : 1);
    if (this.multi || this.mode) return this.add(won);
    this.win(this.ville.nom, won, onTime ? `À L’HEURE : ${money(won)}` : this.ville.regle, 'carte');
    if (onTime) this.after(1.8, () => { if (!this.multi && !this.mode && !this.over) this.say(this.ville.nom, this.ville.regle, 2.2, 'carte'); });
  }
  special(name) { if (name === 'viaduc') this.travel(1); if (name === 'foyer') { this.table.boiler.stoke(0.1); this.travel(1); } return false; }

  // ── Les bagages
  luggage(e) {
    const i = e.shape.index;
    this.sound('drop');
    this.chain('valises');
    this.flash.set('valises', this.now + 0.6);
    this.add(75000 * this.boost('valise'));
    if (this.skill?.target === i) this.win('TIR D’ADRESSE', 1500000);
    this.skill = null;
    if (!this.pays('valises')) this.progress('valise');
    if (this.table.drops.every((d) => d.down)) {
      this.add(200000 * this.boost('valise'));
      if (this.nested || this.multi || this.mode?.final) this.raiseAt = this.now + 1;
      else { this.ticket = true; this.raiseAt = this.now + 8; if (!this.mode) this.say('UN BILLET !', 'MONTEZ : ELLE RESTE À BORD', 2.4, 'valises'); this.sound('ready'); }
    }
  }

  // ── La plaque tournante
  turntable(h, b) {
    this.flash.set('plaque', this.now + 1);
    this.chain('plaque');
    const paid = this.pays('plaque');
    if (this.modeLit && !this.mode && !this.multi && (this.ready4final || this.trips + this.bonus > 2)) { this.startMode(); this.protect(); h.out = WAYS[0].out; this.table.plaque.i = 0; return h.eject(b, 2.4); }
    if (this.multi || paid || this.offer || this.open || this.bout || this.dial_ || this.mode?.final) { this.add(75000); this.throw_(h, b, this.dice(2, 4) ? 0 : 2, 0.9); return; }
    this.add(100000);
    this.dial_ = { h, b, until: this.now + 4.2 };
    Object.assign(this.table.plaque, { turning: true, clock: 0, i: this.dice(3, 6) });
    this.prize_ = this.dice(3, 8);
    this.call_();
    this.sound('ready');
  }
  call_() { const i = this.table.plaque.i; this.shown_ = i; this.say(['VOIE OUEST', 'TUNNEL DE NEIGE', 'VOIE EST'][i], i === this.prize_ ? 'PRIORITAIRE : 1 000 000' : 'UN BATTEUR : PARTEZ', 1.1, null); }
  throw_(h, b, i, wait) { const { plaque } = this.table; plaque.i = i; plaque.turning = false; h.out = WAYS[i].out; h.eject(b, wait); this.protect(); }
  dialing(now, press) {
    const d = this.dial_, { plaque } = this.table;
    if (!d) return;
    if (d.b.held !== d.h) { this.dial_ = null; plaque.turning = false; return; }
    if (!press && now < d.until) { if (this.shown_ !== plaque.i) { this.call_(); this.sound('step', plaque.i); } return; }
    this.dial_ = null;
    const i = plaque.i;
    if (press && i === this.prize_) this.win('VOIE PRIORITAIRE', 1000000 * this.boost('neige'), null, 'horloge');
    this.throw_(d.h, d.b, i, 0.25);
  }
  snowed(h, b) {
    this.add(150000 * this.boost('neige'));
    this.flash.set('neige', this.now + 1);
    this.chain('neige');
    this.protect();
    h.balls = h.balls.filter((o) => o !== b);
    this.table.train.board(b, this.world);
    if (this.nested || this.multi || this.mode?.final) return;
    this.snow++;
    if (this.snow >= 3) { this.snow = 0; this.after(0.6, () => { if (!this.multi && !this.over && !this.tilted) this.begin('avalanche'); }); } else if (!this.mode) this.say('LE TUNNEL DE NEIGE', this.snow > 1 ? 'ENCORE UN : AVALANCHE' : 'À TROIS, L’AVALANCHE', 2, 'neige');
  }

  // ── La chaudière
  _vapeur(e, keys, q, M) {
    if (!q.on) return;
    if (M.p >= 0.985) { M.p = 0.3; this.mastered(2000000, 'L’AIGUILLE AU ROUGE'); }
  }
  rouse() { super.rouse(); if (this.gear_.on) this.table.boiler.p = Math.min(0.45, Math.max(0.3, this.table.boiler.p)); }

  tilts() { super.tilts(); this.dial_ = null; this.table.plaque.turning = false; }
  tick(now) {
    super.tick(now);
    const ups = this.world.flippers.map((f) => f.pressed), hit = this.world.flippers.find((f, i) => ups[i] && !this.ups_[i]), { train } = this.table;
    this.ups_ = ups;
    this.dialing(now, hit?.side ?? 0);
    if (hit && (train.riders.some((b) => !train.kept.has(b)) || train.quay.length)) { if (train.side !== hit.side) this.sound('step', 2); train.side = hit.side; }
    if (!this.nested && now > this.lateAt) { this.lateAt = now + 20; this.late = Math.min(12, this.late + 1); }
  }
  always(now) {
    const { train } = this.table;
    if (this.raiseAt && now > this.raiseAt) { this.raiseAt = 0; this.raiseBank('valises'); }
    if (this.over && !this.nested) train.run = true;
    if (this.multi && train.kept.size) this.release();
    train.stop = this.multi ? 1.6 : train.stop;
  }
  paused() { const { train } = this.table; return super.paused() || train.quay.length > 0 || train.riders.some((b) => !train.kept.has(b)); }
  where() {
    const { train } = this.table;
    if (this.dial_) return 'UN BATTEUR : PARTEZ';
    if (train.riders.some((b) => !train.kept.has(b))) return `DESCENTE À ${SIDE[train.side || this.lit_]}`;
    if (this.ticket) return 'BILLET : MONTEZ À BORD';
    return `${this.ville.nom} · ${this.late <= 3 ? 'À L’HEURE' : `RETARD ${this.late} MIN`}`;
  }
  place() { return this.open ? 'ouvert' : null; }
  wants(shot) {
    if (this.gear_.on && shot === 'foyer') return true;
    if (this.ticket && !this.multi && (shot === 'wagon' || shot === 'gare')) return true;
    if (this.multi || this.mode?.final) return null;
    if (shot === 'plaque') return this.modeLit && !this.mode ? true : null;
    return null;
  }
  lamp(name, n, blink) {
    if (name.startsWith('ville-')) return n - 1 === this.stage ? (this.now < this.arrived + 3 ? blink(7) : 1) : n - 1 < this.stage ? 0.45 : 0.05;
    if (name.startsWith('billet-')) return this.multi?.kind === 'grand' ? blink(7) : this.tickets >= n ? 1 : this.ticket && this.tickets + 1 === n ? blink(4) : 0.05;
    if (name.startsWith('neige-')) return this.multi?.kind === 'avalanche' ? blink(7) : this.snow >= n ? 1 : 0.05;
    if (name.startsWith('valise-')) return this.table.drops[n - 1].down ? 1 : this.skill?.target === n - 1 ? blink(6) : 0.08;
    if (name.startsWith('feu-')) return this.gear_.on ? blink(4) : this.gear_.prime >= n ? 1 : 0.06;
    if (name.startsWith('signal-')) { const t = this.table.train, on = t.riders.some((b) => !t.kept.has(b)); return on ? (n === 1) === ((t.side || this.lit_) > 0) ? 1 : 0.05 : 0.05; }
    return 0.1;
  }
  mood(now) { return 0.85 + 0.04 * Math.sin(now * 2.1) + (this.multi ? 0.4 : 0) + 0.5 * Math.exp(-Math.max(0, now - this.whistle) * 1.5) + 0.9 * Math.exp(-Math.max(0, now - this.arrived) * 1.2); }
}
