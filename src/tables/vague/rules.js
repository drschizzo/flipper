// La Grande Vague : charger les barques pour approcher le Fuji, dompter la lame, collectionner les trente-six vues.
import { Game as Base } from '../../kit/game.js';
import { ByMissions } from '../../kit/act.js';
import { WithEngine } from '../../kit/engines.js';
import { WithFeat } from '../../kit/moments.js';

const MAIN = ['orbite-g', 'crete', 'fuji', 'vent', 'orbite-d'];
export const VIEWS36 = 36;
export const RULES = {
  main: MAIN,
  modes: [
    { name: 'LES PÊCHEURS', goal: 'CHARGEZ LES BARQUES', need: 5, time: 60, scene: 'barques', lit: ['barque'], by: 'barque' },
    { name: 'LA MARÉE', goal: 'ÉCHELLE ET CRÊTE', need: 3, time: 55, scene: 'maree', lit: ['maree', 'crete'] },
    { name: 'TRENTE-SIX VUES', goal: 'CHANGEZ DE POINT DE VUE', need: 5, time: 75, scene: 'fuji', each: MAIN },
    { name: 'L’ÉCUME', goal: 'FRAPPEZ LA LAME', need: 5, time: 55, scene: 'ecume', lit: ['ecume'] },
    { name: 'LE VENT DU SUD', goal: 'FAITES TOURNER', need: 22, time: 60, scene: 'vent', lit: ['moulin', 'orbite-g'], by: 'tourniquet' },
    { name: 'LE PONT DES FLEURS', goal: 'PASSEZ PAR LE HAUT', need: 3, time: 55, scene: 'pont', lit: ['crete', 'vent'] },
  ],
  intro: 'vague', modeWon: 'PLANCHE IMPRIMÉE', extraSub: 'UN RAMEUR DE PLUS',
  up: ['orbite-g', 'orbite-d'],
  labels: { crete: ['SOUS LA CRÊTE', 250000], vent: ['LE VENT DU SUD', 250000], fuji: ['LE MONT FUJI', 300000], 'orbite-g': ['LA CÔTE', 150000], 'orbite-d': ['LA CÔTE', 150000], moulin: ['LE MOULIN', 150000], ecume: ['L’ÉCUME', 75000], maree: ['L’ÉCHELLE DE MARÉE', 100000], vue: ['UNE VUE', 75000], cachet: ['LE CACHET ROUGE', 200000] },
  multis: {
    deferle: { balls: 3, title: 'LA GRANDE VAGUE', sub: 'RAMPES ET CÔTE : JACKPOT', scene: 'vague', jack: ['crete', 'vent', 'orbite-g', 'orbite-d'], value: 1000000, step: 250000, superAfter: 4, superShot: 'fuji', superValue: 6000000, superSub: 'SUPER JACKPOT : LE FUJI', status: 'GRANDE VAGUE : JACKPOTS' },
    peche: { balls: 2, title: 'PÊCHE MIRACULEUSE', sub: 'BARQUES ET MOULIN : JACKPOT', scene: 'barques', jack: ['barque', 'moulin', 'vent'], value: 500000, step: 150000, status: 'PÊCHE : BARQUES, MOULIN, VENT' },
  },
  ledger: { hole: 'fuji', big: 'deferle', small: 'peche', names: { missions: 'LES PLANCHES', grand: 'LE SUPER JACKPOT', petit: 'LA PÊCHE MIRACULEUSE', jouet: 'LA LAME DOMPTÉE', adresse: 'L’ADRESSE', folie: 'LA GRANDE FOLIE' } },
  final: { name: 'LA LAME DE FOND', sub: 'TOUS LES TIRS, SANS CHAVIRER', shot: 'fuji', scene: 'vague', balls: 4, lit: ['LA MER SE RETIRE…', 'VISEZ LE FUJI'], last: 'RENTREZ PAR LE FUJI !', win: 'LA MER EST À VOUS', winSub: 'TOUS LES RAMEURS SONT RENTRÉS', lost: ['LA MER SE CALME…', 'RETOUR AU FUJI'] },
};

/** Dans la descente : deux de ces cinq planches, puis la lame de fond. */
export const ACT = {
  balls: [55e6, 120e6], dare: 'vent', need: 6, full: 48, guard: 4, main: MAIN, fall: 'TOMBEZ DANS LE CACHET', scene: 'vague',
  missions: [
    { name: 'LES PÊCHEURS', scene: 'barques', steps: [
      { shots: ['barque'], need: 3, text: 'CHARGEZ TROIS BARQUES' }, { shots: ['fuji'], text: 'LA VOIE EST LIBRE : LE FUJI' }, { shots: ['proie'], need: 4, twist: 'proies', text: 'CHASSEZ LES PLUVIERS' }, { shots: ['vent'], text: 'RENTREZ AVEC LE VENT' }] },
    { name: 'LA MARÉE', scene: 'maree', steps: [
      { shots: ['maree'], text: 'LISEZ L’ÉCHELLE DE MARÉE' }, { shots: ['orbite-g', 'orbite-d'], text: 'LES DEUX CÔTES' }, { shots: ['ecume'], need: 3, text: 'ELLE MONTE : L’ÉCUME' }, { shots: ['crete'], time: 30, text: 'SOUS LA CRÊTE, VITE' }] },
    { name: 'TRENTE-SIX VUES', scene: 'fuji', steps: [
      { shots: ['vue'], need: 3, text: 'TROIS CROQUIS SUR LE VIF' }, { shots: ['crete', 'fuji', 'vent'], text: 'TROIS POINTS DE VUE' }, { shots: ['cachet'], text: 'SIGNEZ : LE CACHET ROUGE' }] },
    { name: 'LA LAME', scene: 'vague', steps: [
      { shots: ['ecume'], need: 2, text: 'RÉVEILLEZ LA LAME' }, { shots: ['lame'], need: 1, do: 'rouse', text: 'DANS LE CREUX, PUIS À LA CRÊTE' }, { shots: ['crete', 'vent'], need: 2, twist: 'tempete', text: 'DEUX RAMPES DANS LE GROS TEMPS' }] },
    { name: 'LE VENT DU SUD', scene: 'vent', steps: [
      { shots: ['tourniquet'], need: 12, text: 'QU’IL SOUFFLE : MOULIN, TOURNIQUET' }, { shots: ['orbite-g', 'crete', 'vent', 'orbite-d'], order: true, text: 'SUIVEZ LE VENT' }, { shots: ['bouee'], need: 5, text: 'CINQ LANTERNES' }] },
  ],
  boss: { name: 'LA LAME DE FOND', scene: 'vague', steps: [
    { shots: ['barque'], need: 3, text: 'METTEZ LES BARQUES À L’ABRI' }, { shots: ['crete', 'vent'], text: 'PRENEZ DE LA HAUTEUR' }, { shots: ['fuji'], own: true, do: 'wake', text: 'LE FUJI VEUT UNE BILLE' },
    { shots: ['crete', 'vent', 'orbite-g', 'orbite-d'], need: 6, text: 'ELLE DÉFERLE : JACKPOTS' }, { shots: ['fuji'], own: true, text: 'FRANCHISSEZ-LA : LE FUJI !' }] },
  twists: { proies: ['LES PLUVIERS', 'TOUCHEZ-EN TROIS'], tempete: ['GROS TEMPS', 'DEUX GRANDS TIRS DANS LA HOULE'], griffe: ['LA PIEUVRE', 'ARRACHEZ-LUI LA BILLE'], colosse: ['LE DARUMA', 'FRAPPEZ-LE TROIS FOIS'] },
  lessons: [
    { name: 'SOUS LA CRÊTE', text: 'La rampe de gauche, jusqu’au demi-tour, au pied de la lame. Batteur droit.', steps: [{ shots: ['crete'], need: 2, text: 'SOUS LA CRÊTE' }] },
    { name: 'LE VENT DU SUD', text: 'La rampe de droite passe derrière la lame. Batteur gauche.', steps: [{ shots: ['vent'], need: 2, text: 'LE VENT DU SUD' }] },
    { name: 'LES BARQUES ET LE FUJI', text: 'Chargez trois barques : elles s’enfoncent. Visez alors le Fuji.', same: true, steps: [{ shots: ['barque'], need: 3, text: 'TROIS BARQUES' }, { shots: ['fuji'], text: 'LE FUJI' }] },
    { mission: 3, text: 'Une mission entière : réveillez la lame, et lâchez la bille à la crête.' },
    { boss: true, text: 'Franchissez la lame de fond en trois billes.' },
  ],
};

/** Le mécanisme propre à la table. */
export const ENGINE = { key: 'lame', name: 'LA LAME SE DRESSE', sub: 'UNE BILLE DANS SON CREUX', arm: ['ecume'], need: 3, span: 24, avoid: [], won: 'LAME DOMPTÉE' };

export const NOTICE = {
  lead: 'Au large de Kanagawa, 1831. La houle incline doucement la table ; au loin, tout petit, le mont Fuji.',
  multis: { deferle: ['fuji', 'Chargez les trois barques : elles s’enfoncent et découvrent le Fuji. Il garde deux billes ; à la troisième, la vague déferle.'], peche: ['moulin', 'Passez quatre fois au moulin.'] },
  engine: ['lame', 'Trois coups dans l’écume la dressent. Entrez dans son creux : elle soulève la bille. À la crête, quand l’écume s’allume, un batteur la jette sur le rail du haut ; trop tôt ou trop tard, elle s’écroule.'],
  more: [['barque', 'Les trois barques', 'Un coup charge une barque, elle s’enfonce. Les trois chargées, le Fuji est ouvert 25 s.'], ['maree', 'L’échelle de marée', 'Trois coups : marée haute. Tous les tirs comptent double pendant 25 s, et la houle forcit.'], ['vue', 'Les trente-six vues', 'Chaque tir en ajoute une, une cible aussi. À la douzième, à la vingt-quatrième et à la trente-sixième, une prime.'], ['cachet', 'Le cachet rouge', 'Pendant une mission : 8 s de plus. Sinon, il choisit la suivante.']],
};

export class Game extends WithFeat(WithEngine(ByMissions(Base, ACT), ENGINE), 'vague') {
  constructor(world) { super(world, RULES); }
  fresh() {
    this.shut();
    Object.assign(this, { kept: 0, load: [false, false, false], loadAt: [0, 0, 0], ebbUntil: 0, resetAt: 0, views: 0, albums: 0, tide: 0, highUntil: 0, grist: 0, wheel: 0, fujiAt: -9, foamAt: -9 });
    for (const b of this.table.boats ?? []) b.sunk = false;
  }
  ready() { super.ready(); this.skill = { target: Math.floor(this.now * 7) % 3, until: Infinity }; }
  letGo(h, b) { b.locked = false; h.eject(b, 0.8); }
  /** La voie du Fuji est-elle dégagée ? */
  get clear() { return this.load.every(Boolean); }
  event(e) {
    if (e.type === 'hole') return this.fuji(e.hole, e.ball), true;
    if (e.type === 'target') {
      const key = e.name.replace(/-\d$/, '');
      if (key === 'vue') { if (this.inside(e.name, 0.4)) return true; this.flash.set(e.name, this.now + 0.8); this.see(1); }
      if (key === 'ecume') this.foamAt = this.now;
      if (key === 'vue' || key === 'ecume') return this.shot(key), true;
    }
    if (e.type !== 'mec') return false;
    if (e.name.startsWith('barque-')) this.boat(e.shape);
    if (e.name === 'moulin-roue') this.add(15000);
    return true;
  }
  /** Marée haute : tout compte double. */
  add(points) { super.add(points * (this.now < this.highUntil ? 2 : 1)); }
  chain(name) { super.chain(name); if (name in RULES.labels && name !== 'vue') this.see(1); }
  /** Une vue de plus dans l'album. */
  see(n) {
    if (this.over || this.tilted) return;
    const was = Math.floor(this.views / 12);
    this.views += n;
    const now = Math.floor(this.views / 12);
    if (now === was) return;
    const full = this.views >= VIEWS36, won = full ? 10000000 : 1500000 * now;
    if (full) (this.views = 0), this.albums++;
    this.add(won);
    if (this.nested) this.deal(ACT.full * (full ? 0.5 : 0.2));
    this.after(1.5, () => { this.say(full ? 'TRENTE-SIX VUES' : `${now * 12} VUES`, full ? 'L’ALBUM EST COMPLET : 10 000 000' : `PRIME ${now === 1 ? '1 500 000' : '3 000 000'}`, 2.2, 'fuji'); this.sound(full ? 'super' : 'ready'); });
  }
  boat(s) {
    this.add(50000);
    this.sound('step', s.i);
    this.made = 'barque';
    if (this.multi?.kind === 'peche') { if (this.inside('barque', 0.6)) return; this.jackpot('barque'); s.sunk = true; return void this.after(2.5, () => (s.sunk = this.load[s.i])); }
    if (this.skill && s.i === this.skill.target && this.now < this.skill.until) this.win('BELLE MANŒUVRE', 1500000);
    this.skill = null;
    if (this.load[s.i]) return;
    this.load[s.i] = s.sunk = true;
    this.loadAt[s.i] = this.now;
    const task = this.progress('barque');
    if (this.clear) {
      this.ebbUntil = this.now + 25;
      this.add(300000);
      this.sound('ready');
      if (!this.nested) this.say('LA VOIE EST LIBRE', this.multi ? 'LE FUJI' : `LE FUJI GARDE UNE BILLE · ${this.kept + 1} SUR 3`, 2.4, 'fuji');
    } else if (!task && !this.nested) this.say('BARQUE CHARGÉE', `ENCORE ${this.load.filter((v) => !v).length}`, 1.4, 'barques');
  }
  /** Les barques reviennent. */
  flow() { this.load.fill(false); this.ebbUntil = 0; for (const b of this.table.boats) b.sunk = false; }
  special(name) {
    if (name === 'maree') return this.rise(), false;
    if (name === 'cachet' && this.mode && !this.mode.final) { this.mode.until += 8; this.say('LE CACHET ROUGE', '+ 8 SECONDES', 1.6, this.mode.scene); return true; }
    if (name === 'cachet' && !this.nested && !this.multi) { do this.choice = (this.choice + 1) % RULES.modes.length; while (this.done.has(this.choice) && !this.ready4final); this.say('AUTRE PLANCHE', RULES.modes[this.choice].name, 1.8, 'fuji'); return true; }
    if (this.nested || name !== 'moulin' || this.multi || this.mode?.final) return false;
    if (++this.grist < 4) return this.mode ? false : (this.say('LE MOULIN', `ENCORE ${4 - this.grist} POUR LA PÊCHE`, 1.6, 'vent'), true);
    this.grist = 0;
    this.flow();
    this.begin('peche');
    return true;
  }
  rise() {
    if (this.now < this.highUntil) return;
    if (++this.tide < 3) return;
    this.tide = 0;
    this.highUntil = this.now + 25;
    this.after(0.9, () => { this.say('MARÉE HAUTE', 'TOUT COMPTE DOUBLE', 2.4, 'maree'); this.sound('fanfare', 0); });
  }
  /** Le Fuji : missions, super jackpot, bille en plus, et les billes qu'il garde. */
  fuji(h, b) {
    this.fujiAt = this.now;
    this.flash.set('fuji', this.now + 1);
    const free = this.clear;
    this.chain('fuji');
    if (this.extraLit) { this.extraLit = false; this.extra++; this.say('BILLE EN PLUS', RULES.extraSub, 3, 'jackpot'); this.sound('fanfare', 0); return h.eject(b, 2); }
    if (this.pays('fuji')) return free && !this.multi && this.flow(), h.eject(b, 1.4);
    if ((free || (this.nested && this.kept === 2)) && !this.multi && !this.mode?.final && (!this.nested || this.kept === 2)) {
      this.flow();
      if (++this.kept >= 3) {
        this.kept = 0;
        [...h.balls].forEach((o, i) => { o.locked = false; h.eject(o, 1.8 + 1.2 * i); });
        return this.begin('deferle');
      }
      b.locked = true;
      this.say(this.kept === 1 ? 'LE FUJI LA GARDE' : 'DEUX SOUS LA NEIGE', this.kept === 1 ? 'ENCORE DEUX BILLES' : 'LA PROCHAINE FAIT DÉFERLER', 2.8, 'fuji');
      this.sound('lock', this.kept);
      this.saveUntil = Math.max(Number.isFinite(this.saveUntil) ? this.saveUntil : 0, this.now + 10);
      if (this.modeLit && !this.mode && !this.ready4final) this.after(2.8, () => { if (!this.mode && !this.multi && !this.over && !this.tilted) this.startMode(); });
      return this.serve(true);
    }
    if (this.modeLit && !this.mode && !(this.multi && this.ready4final)) return this.startMode(), h.eject(b, 3);
    this.add(300000);
    this.say('LE MONT FUJI', '300 000', 1.8, 'fuji');
    h.eject(b, 1.2);
  }
  /** La lame de fond approche : deux billes dorment sous la neige. */
  wake() {
    const h = this.table.hole.fuji;
    for (let i = this.kept; i < 2; i++) {
      const b = this.world.addBall(h.x, h.y, h.z - 0.05);
      Object.assign(b, { locked: true, known: true, held: h, phase: 'fall', clock: 0 });
      h.balls.push(b);
    }
    this.kept = 2;
  }
  _lame(e, keys, q) {
    if (e.type !== 'mec') return;
    if (e.name === 'lame-prise') { this.protect(); this.say('ELLE VOUS SOULÈVE', 'ATTENDEZ LA CRÊTE…', 3, 'vague'); this.sound('groan', 1); }
    if (e.name === 'lame-crete') { this.say('MAINTENANT !', 'UN BATTEUR', 1.2, 'vague'); this.sound('ready'); }
    if (e.name === 'lame-tot') { this.protect(); this.say('TROP TÔT', 'ATTENDEZ QUE L’ÉCUME S’ALLUME', 2, null); this.add(200000); if (this.nested) return void (q.until = Math.max(q.until, this.now + 12)); this.stow(); }
    if (e.name === 'lame-tombe') { this.protect(); this.say('ELLE S’ÉCROULE', 'TROP TARD', 2, 'ecume'); this.sound('drain'); this.stow(); }
    if (e.name === 'lame-jet') { this.protect(); this.mastered(5000000, 'PAR-DESSUS LES BARQUES'); }
    void keys;
  }
  always(now) {
    const { boats, swell, mill } = this.table;
    // Le moulin compte ses quarts de tour comme un tourniquet.
    if (!this.over && !this.tilted) { const n = Math.floor((mill.sum / Math.PI) * 2); if (n > this.wheel) { this.add(5000 * Math.min(4, n - this.wheel)); this.on({ type: 'spin', name: 'moulin-roue', x: mill.x, y: mill.y, strength: 0.3 }); } this.wheel = n; }
    const aimed = !this.over && !this.tilted && (this.nested ? this.aims().includes('fuji') : this.mode?.final || (this.multi?.super && this.multi.superShot === 'fuji') || this.modeShots().includes('fuji') || this.extraLit);
    if (this.ebbUntil && now > this.ebbUntil && !aimed && !this.table.hole.fuji.balls.some((b) => !b.locked)) this.flow();
    // Tant qu'on demande des barques, une barque pleine rentre au port et revient vide.
    if (!aimed && !this.over && (this.nested ? this.aims() : this.modeShots()).includes('barque')) this.loadAt.forEach((t, i) => { if (this.load[i] && now > t + 1.4) this.load[i] = false; });
    if (this.multi?.kind !== 'peche') for (const b of boats) b.sunk = aimed || this.load[b.i];
    const rough = this.multi?.kind === 'deferle' || this.mode?.final ? 0.34 : now < this.highUntil ? 0.28 : this.table.engine.out ? 0.2 : 0.1;
    swell.force = this.tilted ? 0 : rough;
  }
  calmed() { this.flow(); }
  where() { return this.now < this.highUntil ? `MARÉE HAUTE ×2 · ${Math.ceil(this.highUntil - this.now)} s` : this.clear ? `LE FUJI EST OUVERT · ${Math.max(0, Math.ceil(this.ebbUntil - this.now))} s` : `${this.views} VUE${this.views > 1 ? 'S' : ''} SUR ${VIEWS36}`; }
  wants(shot) {
    if (shot === 'barque') return !this.clear && !this.multi;
    if (this.multi) return null;
    if (shot === 'fuji') return this.clear || this.extraLit ? true : null;
    if (shot === 'moulin') return this.grist === 3 ? true : null;
    if (shot === 'maree') return this.tide === 2 ? true : null;
    return null;
  }
  lamp(name, n, blink) {
    if (name.startsWith('barque-')) return this.load[n - 1] ? 1 : this.skill?.target === n - 1 ? blink(6) : 0.07;
    if (name.startsWith('neige-')) return this.multi?.kind === 'deferle' ? blink(7) : n <= this.kept ? 1 : n === this.kept + 1 && this.clear ? blink(2) : 0.05;
    if (name.startsWith('maree-')) return this.now < this.highUntil ? blink(3 + n) : n <= this.tide ? 1 : 0.06;
    if (name.startsWith('grain-')) return this.multi?.kind === 'peche' ? blink(7) : n <= this.grist ? 1 : 0.06;
    if (name.startsWith('album-')) return this.views >= n * 12 - 0.5 ? 1 : Math.floor(this.views / 12) === n - 1 ? 0.1 + 0.7 * ((this.views % 12) / 12) : 0.05;
    return 0.1;
  }
  mood(now) { return 0.75 + 0.12 * Math.sin(now * 1.1) + (this.multi ? 0.5 : 0) + (this.table.engine.ball ? 0.5 : 0) + 1.1 * Math.exp(-Math.max(0, now - this.fujiAt) * 2); }
}
