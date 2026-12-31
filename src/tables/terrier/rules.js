// Le Terrier du lapin : le miroir met un couvert, la théière sert les billes dans les tasses, le terrier donne les missions.
import { Game as Base, money } from '../../kit/game.js';
import { ByMissions } from '../../kit/act.js';
import { WithEngine } from '../../kit/engines.js';

const MAIN = ['orbite-g', 'miroir', 'terrier', 'gouter', 'theiere'];
const TALL = 1.17; // les batteurs, après une bouchée de gâteau
export const RULES = {
  main: MAIN,
  modes: [
    { name: 'LA COURSE AU CAUCUS', goal: 'COURSE ET MIROIR', need: 3, time: 55, scene: 'lapin', lit: ['orbite-g', 'miroir'] },
    { name: 'PEIGNEZ LES ROSES', goal: 'ROSIERS ET CARTES', need: 4, time: 55, scene: 'roses', lit: ['rose', 'carte'] },
    { name: 'UN THÉ DE FOUS', goal: 'FAITES TINTER LES TASSES', need: 18, time: 60, scene: 'the', lit: ['gouter'], by: 'bouee' },
    { name: 'QUI A VOLÉ LES TARTES ?', goal: 'ABATTEZ LES JURÉS', need: 5, time: 55, scene: 'cartes', lit: ['carte'] },
    { name: 'LE CHAT SE MOQUE', goal: 'SUIVEZ LE SOURIRE', need: 3, time: 60, scene: 'chat', roam: true },
    { name: 'QU’ON LUI COUPE LA TÊTE', goal: 'PARTOUT À LA FOIS', need: 5, time: 75, scene: 'reine', each: MAIN },
  ],
  intro: 'lapin', modeWon: 'CALLOU, CALLAY !', captiveBack: 'LE HÉRISSON PASSE L’ARCEAU', extraSub: 'UN CADEAU DE NON-ANNIVERSAIRE',
  up: ['orbite-g', 'gouter'],
  labels: { 'orbite-g': ['LA COURSE AU CAUCUS', 150000], chat: ['LE CHAT DU CHESHIRE', 100000], miroir: ['À TRAVERS LE MIROIR', 250000], terrier: ['LE TERRIER', 150000], gouter: ['UNE PLACE À TABLE', 200000], theiere: ['LA THÉIÈRE', 250000], captif: ['LE HÉRISSON', 150000], rose: ['UNE ROSE ROUGE', 75000], carte: ['UNE CARTE À TERRE', 75000] },
  multis: {
    the: { balls: 3, title: 'UN THÉ DE FOUS !', sub: 'TROIS BILLES : JACKPOTS', scene: 'the', jack: ['miroir', 'theiere', 'gouter', 'orbite-g'], value: 1000000, step: 250000, superAfter: 4, superShot: 'terrier', superValue: 5000000, superSub: 'SUPER JACKPOT AU TERRIER', status: 'THÉ DE FOUS : JACKPOTS' },
    croquet: { balls: 2, title: 'LE CROQUET DE LA REINE', sub: 'ROSES, HÉRISSON, CARTES', scene: 'croquet', jack: ['rose', 'captif', 'carte'], value: 500000, step: 200000, superAfter: 5, superShot: 'miroir', superValue: 4000000, superSub: 'SUPER JACKPOT AU MIROIR', status: 'CROQUET : JACKPOTS' },
  },
  ledger: { hole: 'terrier', big: 'the', small: 'croquet', names: { missions: 'LES MISSIONS', grand: 'LE SUPER JACKPOT', petit: 'LE CROQUET', jouet: 'LA MONTRE', adresse: 'L’ADRESSE', folie: 'LA GRANDE FOLIE' } },
  final: { name: 'LE RÉVEIL', sub: 'CE N’EST QU’UN JEU DE CARTES !', shot: 'terrier', scene: 'reine', balls: 4, lit: ['« RÉVEILLE-TOI ! »', 'LE TERRIER VOUS ATTEND'], last: 'PAR LE TERRIER, VITE !', win: 'QUEL DRÔLE DE RÊVE', winSub: 'UN APRÈS-MIDI D’OR : 50 000 000', lost: ['LES CARTES RETOMBENT…', 'RETOUR AU TERRIER'] },
};

/** Dans la descente (`nested`) : deux de ces cinq missions, puis la Reine de cœur. */
export const ACT = {
  balls: [28e6, 80e6], dare: 'terrier', need: 4, full: 10, guard: 8, main: MAIN, choices: ['miroir', 'gouter', 'theiere'], pick: 'UN TIR, UN BONUS', fall: 'TOMBEZ, TOMBEZ, TOMBEZ', scene: 'lapin',
  missions: [
    { name: 'BUVEZ-MOI, MANGEZ-MOI', scene: 'potion', steps: [
      { shots: ['bouee'], need: 4, text: 'BUVEZ LE THÉ', sub: 'TAPEZ DANS LES TASSES' }, { shots: ['chat'], text: 'DEMANDEZ VOTRE CHEMIN AU CHAT' }, { shots: ['miroir', 'theiere'], need: 2, do: 'grow', text: 'VOUS GRANDISSEZ : DEUX RAMPES' }] },
    { name: 'IL EST TOUJOURS SIX HEURES', scene: 'montre', steps: [
      { shots: ['theiere'], text: 'SERVEZ-VOUS PAR LA THÉIÈRE' }, { shots: ['montre'], need: 1, do: 'rouse', text: 'RÉGLEZ LA MONTRE, PUIS UN GRAND TIR' }, { shots: ['gouter'], text: 'CHANGEZ DE PLACE', sub: 'ENTRE LES CARTES' }] },
    { name: 'LE CROQUET DE LA REINE', scene: 'croquet', steps: [
      { shots: ['rose'], need: 2, text: 'PEIGNEZ LES ROSES EN ROUGE' }, { shots: ['captif'], text: 'TAPEZ LE HÉRISSON' }, { shots: ['orbite-g'], text: 'UN TOUR, JUSQU’AU FLAMANT' }] },
    { name: 'QUI A VOLÉ LES TARTES ?', scene: 'cartes', steps: [
      { shots: ['carte'], need: 3, text: 'BOUSCULEZ LE JURY' }, { shots: ['proie'], need: 3, twist: 'proies', text: 'RATTRAPEZ LE LAPIN' }, { shots: ['terrier'], text: 'CACHEZ LES TARTES AU TERRIER' }] },
    { name: 'LES CONSEILS DE LA CHENILLE', scene: 'fumee', steps: [
      { shots: ['chat'], text: '« QUI ES-TU ? »', sub: 'LE CHAT RÉPOND POUR VOUS' }, { shots: ['miroir', 'theiere'], order: false, text: 'UN CÔTÉ, PUIS L’AUTRE' }, { shots: ['orbite-g', 'terrier'], need: 1, text: 'FILEZ PAR LA GAUCHE' }] },
  ],
  boss: { name: 'LA REINE DE CŒUR', scene: 'reine', steps: [
    { shots: ['carte'], need: 3, text: 'ABATTEZ SA GARDE' }, { shots: ['miroir', 'theiere'], need: 2, text: 'TRAVERSEZ L’ÉCHIQUIER' },
    { shots: ['orbite-g', 'miroir', 'gouter', 'theiere'], need: 2, do: 'rage', text: '« QU’ON LUI COUPE LA TÊTE ! »' }, { shots: ['terrier'], own: true, text: 'RÉVEILLEZ-VOUS : LE TERRIER' }] },
  twists: { proies: ['LE LAPIN EST EN RETARD', 'TOUCHEZ-EN TROIS'], miroirs: ['DE L’AUTRE CÔTÉ', 'TRAVERSEZ DEUX FOIS UN MIROIR'], apesanteur: ['LA CHUTE SANS FIN', 'DEUX GRANDS TIRS'], colosse: ['L’ŒUF SUR SON MUR', 'FAITES-LE TOMBER : TROIS COUPS'] },
  lessons: [
    { name: 'LE MIROIR', text: 'Montez la rampe de gauche jusqu’en haut.', steps: [{ shots: ['miroir'], need: 2, text: 'LE MIROIR' }] },
    { name: 'LA THÉIÈRE', text: 'Montez la rampe de droite : la théière vous verse dans une tasse.', steps: [{ shots: ['theiere'], need: 2, text: 'LA THÉIÈRE' }] },
    { name: 'PAR LE TERRIER', text: 'Une rampe, puis le terrier, sans perdre la bille.', same: true, steps: [{ shots: ['miroir', 'theiere'], need: 1, text: 'UNE RAMPE' }, { shots: ['terrier'], text: 'LE TERRIER' }] },
    { mission: 0, text: 'Une mission entière : les tasses, le chat, puis deux rampes avec de grands batteurs.' },
    { boss: true, text: 'Battez la Reine de cœur en trois billes.' },
  ],
};
export const ENGINE = { key: 'montre', name: 'LA MONTRE DU LAPIN', sub: 'LANCEZ L’AIGUILLE AVEC LA BILLE', arm: ['rose', 'carte', 'chat'], need: 4, span: 24, avoid: ['captif'], won: 'À L’HEURE' };
export const NOTICE = {
  lead: 'Un après-midi d’or, au fond d’un terrier. Le miroir met les couverts, la théière sert vos billes dans les tasses, le terrier donne les missions.',
  multis: {
    the: ['theiere', 'Le miroir met un couvert (une montée, puis deux). Le couvert mis, montez à la théière : la tasse garde la bille. À la troisième, les tasses renversent tout.'],
    croquet: ['captif', 'Peignez les trois rosiers en rouge, puis frappez le hérisson.'],
  },
  engine: ['montre', 'Quatre coups aux rosiers, aux cartes ou au chat la réveillent. Lancez l’aiguille avec la bille ; un batteur la freine. Elle paie l’heure qu’elle marque, 500 000 par heure, au prochain grand tir.'],
  more: [
    ['chat', 'Le chat du Cheshire', 'Chaque coup en efface un morceau. Quand il ne reste que le sourire, le terrier paie trois millions.'],
    ['carte', 'Les cartes-soldats', 'Elles défilent devant la table à thé et s’abattent sous le coup. Passez entre deux pour vous asseoir.'],
    ['rose', 'Les rosiers', 'Face au flamant, le petit batteur de droite : la bille qui redescend du tour lui est servie.'],
    ['bouee', 'Mangez-moi', 'Vingt tasses frappées, et vos batteurs grandissent pendant 25 s.'],
    ['miroir', 'L’échiquier', 'Chaque grand tir différent du précédent avance le pion d’une case. À la huitième, il devient Reine : tout compte double 25 s.'],
  ],
};

const CAT = ['« NOUS SOMMES TOUS FOUS, ICI »', 'LA QUEUE S’EN VA…', 'LE CORPS S’EFFACE…', 'IL NE RESTE QUE LE SOURIRE'];
const FALLS = ['« SUIS-JE ENCORE EN LONGITUDE ? »', 'DES ÉTAGÈRES, UN POT DE CONFITURE…', '« LES CHATS MANGENT-ILS LES RATS ? »'];
const HOURS = ['', 'UNE HEURE', 'DEUX HEURES', 'TROIS HEURES', 'QUATRE HEURES', 'CINQ HEURES', 'SIX HEURES', 'SEPT HEURES', 'HUIT HEURES', 'NEUF HEURES', 'DIX HEURES', 'ONZE HEURES', 'MIDI'];

export class Game extends WithEngine(ByMissions(Base, ACT), ENGINE) {
  constructor(world) { super(world, RULES); }
  fresh() {
    Object.assign(this, { mirrors: 0, lockLit: false, locks: 0, painted: new Set(), croquet: false, fade: 0, pawn: 0, trod: null, crowned: 0, sips: 0, tall: 0, malletAt: -9, falls: 0, ups_: [], fury: 0 });
    this.shut();
    this.table.tea.clear();
    Object.assign(this.table.guard, { pace: 1, bow: false });
  }
  ready() {
    super.ready();
    this.table.well.since = 0;
    this.skill = { target: Math.floor(this.now * 7) % 3, until: Infinity };
  }
  add(points) { super.add(points * (this.now < this.crowned ? 2 : 1)); }

  event(e) {
    if (e.type === 'hole') return this.fallIn(e), true;
    if (e.type === 'mec') {
      if (e.name === 'carte') this.shot('carte');
      if (e.name === 'tasse') this.served(e.ball);
      return true;
    }
    if (e.type === 'bumper') this.sip();
    if (e.type === 'sensor' && e.name === 'maillet') this.malletAt = this.now;
    if (e.type === 'target' && e.name.startsWith('rose-')) return this.paint(Number(e.name.at(-1))), true;
    return false;
  }
  /** Un grand tir différent du précédent avance le pion d'une case. */
  chain(name) {
    super.chain(name);
    if (this.nested || !MAIN.includes(name) || name === this.trod || this.now < this.crowned) return;
    this.trod = name;
    if (++this.pawn < 8) return;
    this.pawn = 0;
    this.crowned = this.now + 25;
    this.after(1.5, () => { this.say('HUITIÈME CASE : VOUS VOILÀ REINE', 'TOUT COMPTE DOUBLE', 2.8, 'reine'); this.sound('fanfare', 0); });
  }
  special(name) {
    if (this.nested) return false;
    if (name === 'miroir' && !this.multi && !this.lockLit && this.locks < 3 && !this.modeShots().includes(name)) {
      if (++this.mirrors < (this.locks ? 2 : 1)) return false;
      this.mirrors = 0;
      this.lockLit = true;
      this.say('UN COUVERT DE PLUS', 'MONTEZ À LA THÉIÈRE', 2.6, 'the');
      this.sound('ready');
      return true;
    }
    if (name === 'chat' && !this.modeShots().includes(name) && !this.multi) {
      this.fade = Math.min(4, this.fade + 1);
      this.say(CAT[this.fade - 1], this.fade === 4 ? 'LE TERRIER PAIE 3 000 000' : '', 2.2, 'chat');
      return true;
    }
    if (name === 'captif' && this.croquet && !this.multi && !this.mode?.final) {
      this.croquet = false;
      this.painted.clear();
      this.begin('croquet');
      return true;
    }
    return false;
  }
  /** La bille est dans sa tasse. */
  served(b) {
    if (!this.lockLit || this.multi || this.nested || this.mode?.final) return;
    this.lockLit = false;
    this.locks++;
    this.add(500000);
    b.locked = true;
    if (this.locks < 3) {
      this.say(`COUVERT ${this.locks}`, `ENCORE ${3 - this.locks} À TABLE`, 2.8, 'the');
      this.sound('lock', this.locks);
      if (!this.playing.length && !this.queue.length) this.serve(true);
      return;
    }
    this.locks = 0;
    this.table.tea.free();
    this.begin('the', 3, 20);
  }
  sip() {
    if (this.nested) return;
    if (++this.sips < 20) return;
    this.sips = 0;
    this.grow();
    this.say('MANGEZ-MOI', 'VOS BATTEURS GRANDISSENT', 2.6, 'potion');
    this.sound('fanfare', 0);
  }
  grow() { this.tall = this.now + (this.nested ? 40 : 25); }
  /** La Reine enrage : sa garde court. */
  rage() { this.fury = this.now + 60; }
  paint(n) {
    const mallet = this.now < this.malletAt + 2.5;
    if (this.skill && n - 1 === this.skill.target && this.now < this.skill.until) this.win('TIR D’ADRESSE', 1500000);
    this.skill = null;
    if (mallet) { this.add(250000); this.flash.set('maillet', this.now + 1); }
    this.shot('rose');
    if (this.nested || this.painted.has(n) || this.multi) return;
    this.painted.add(n);
    this.flash.set(`rose-${n}`, this.now + 1);
    if (this.painted.size < 3 || this.croquet) return void (mallet && !this.mode && this.say('UN COUP DE FLAMANT', money(250000), 1.6, 'croquet'));
    this.croquet = true;
    this.say('LES ROSES SONT ROUGES', 'FRAPPEZ LE HÉRISSON', 2.8, 'croquet');
    this.sound('ready');
  }
  /** Le terrier : la bille descend, et ressort par l'arbre du chat. */
  fallIn({ name, hole, ball }) {
    if (name !== 'terrier') return void hole.eject(ball, 0.6);
    const out = (t) => this.letGo(hole, ball, t);
    this.flash.set('terrier', this.now + 1);
    this.chain('terrier');
    if (this.fade === 4 && !this.nested) { this.fade = 0; this.win('LE SOURIRE VOUS SUIT', 3000000, null, 'chat'); this.pays('terrier'); return out(1.6); }
    if (this.pays('terrier')) return out(1.2);
    if (this.modeLit && !this.mode && !(this.multi && this.ready4final)) return this.startMode(), out(3);
    this.add(150000 * this.combo);
    if (!this.nested) this.say('VOUS TOMBEZ…', FALLS[this.falls++ % 3], 1.9, 'lapin');
    this.sound('shot', this.combo);
    out(1);
  }
  letGo(h, b, time = 0.8) {
    const { arbre } = this.table.hole;
    if (h === arbre) return h.eject(b, 0.5);
    h.send(b, arbre, time);
  }
  _montre(e, keys, q, M) {
    if (e.type === 'mec' && e.name === 'remontee') {
      q.until = this.now + 14;
      this.protect();
      this.say('TIC TAC TIC TAC', 'UN BATTEUR ARRÊTE L’AIGUILLE', 2.6, 'montre');
    }
    if (e.type === 'mec' && e.name === 'heure') {
      q.goal = e.hour;
      q.hot = this.now + 9;
      this.say(e.hour === 6 ? 'SIX HEURES : LE THÉ !' : `IL EST ${HOURS[e.hour]}`, `UN GRAND TIR : ${money(e.hour * 500000)}`, 3, 'montre');
      this.sound('ready');
    }
    if (this.now < q.hot && this.made && MAIN.includes(this.made)) this.mastered(q.goal * 500000, q.goal === 12 ? 'MIDI PILE !' : null);
    void M;
  }
  always(now) {
    super.always?.(now);
    // Une bouchée de gâteau : les deux batteurs s'allongent, puis reviennent.
    const goal = !this.over && now < this.tall ? TALL : 1;
    for (const f of this.world.flippers.slice(0, 2)) {
      f.long ??= f.length;
      const k = f.length / f.long + Math.max(-0.003, Math.min(0.003, goal - f.length / f.long));
      if (Math.abs(k * f.long - f.length) < 1e-7) continue;
      f.length = k * f.long;
      f.b = (f.r0 - f.r1) / f.length;
      f.k = Math.sqrt(1 - f.b * f.b);
      const m = f.length + f.r0;
      f.box = [f.px - m, f.py - m, f.px + m, f.py + m];
    }
  }
  tick(now) {
    super.tick(now);
    const { guard, tea, engine } = this.table, ups = this.world.flippers.map((f) => f.pressed);
    if (ups.some((p, i) => p && !this.ups_[i])) engine.brake();
    this.ups_ = ups;
    if (this.gear_.on && (this.open || this.offer)) this.stow();
    guard.pace = now < this.fury ? 2.1 : this.mode?.scene === 'cartes' || this.multi?.kind === 'croquet' ? 1.6 : 1;
    tea.speed = this.multi?.kind === 'the' || this.mode?.by === 'bouee' ? 2.2 : 1.1;
  }
  place() { return this.open ? 'ouvert' : null; }
  tilts() { super.tilts(); this.fury = this.tall = 0; }
  wants(shot) {
    if (shot === 'theiere') return this.lockLit || null;
    if (shot === 'captif' && this.croquet && !this.multi) return true;
    if (shot === 'terrier') return (this.modeLit && !this.mode) || this.fade === 4 || !!(this.multi?.super && this.multi.superShot === 'terrier');
    return null;
  }
  lamp(name, n, blink) {
    if (name.startsWith('couvert-')) return n <= this.locks ? 1 : n === this.locks + 1 && this.lockLit ? blink(3) : 0.05;
    if (name.startsWith('rose-')) return this.painted.has(n) ? 1 : this.skill?.target === n - 1 ? blink(6) : 0.07;
    if (name.startsWith('echec-')) return this.now < this.crowned ? blink(4 + n * 0.3) : n <= this.pawn ? 1 : n === this.pawn + 1 ? 0.25 + 0.3 * blink(1.4) : 0.05;
    if (name === 'potion') return this.now < this.tall ? blink(4) : 0.05 + 0.5 * (this.sips / 20);
    if (name === 'sourire') return this.fade === 4 ? blink(2.5) : 0.05 + this.fade * 0.18;
    return 0.1;
  }
  where() {
    if (this.now < this.crowned) return `REINE : TOUT DOUBLE · ${Math.ceil(this.crowned - this.now)} s`;
    if (this.now < this.tall) return `GRANDS BATTEURS · ${Math.ceil(this.tall - this.now)} s`;
    return null;
  }
  mood(now) { return 0.9 + 0.1 * Math.sin(now * 1.1) + (this.multi ? 0.5 * Math.sin(now * 6) ** 2 : 0) + (now < this.crowned ? 0.4 : 0); }
}
