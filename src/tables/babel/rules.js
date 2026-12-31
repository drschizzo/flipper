// La Tour de Babel : chaque charge de briques, de pierre ou de bois élève la tour. Plus elle monte, plus la rampe mène haut ;
// au sommet, le ciel se fâche : tout s'écroule, trois billes, et les langues se brouillent. Puis on rebâtit.
import { Game as Base, money } from '../../kit/game.js';
import { ByMissions } from '../../kit/act.js';
import { WithEngine } from '../../kit/engines.js';
import { FLOORS } from './plan.js';

const MAIN = ['orbite-g', 'spirale', 'porte', 'aqueduc', 'barque', 'treuil'];
export const RULES = {
  main: MAIN,
  modes: [
    { name: 'LES TAILLEURS', goal: 'FENDEZ LES PIERRES', need: 4, time: 60, scene: 'pierre', lit: ['pierre'], by: 'pierre' },
    { name: 'LA FOURNÉE', goal: 'ATTISEZ LES FOURS', need: 14, time: 60, scene: 'four', lit: ['quai'], by: 'bouee' },
    { name: 'LE PORT D’ANVERS', goal: 'DÉCHARGEZ LA BARQUE', need: 4, time: 60, scene: 'barque', lit: ['barque', 'port'], by: 'barque' },
    { name: 'LA CORVÉE', goal: 'SPIRALE ET AQUEDUC', need: 3, time: 60, scene: 'tour', lit: ['spirale', 'aqueduc'] },
    { name: 'NEMROD INSPECTE', goal: 'SUIVEZ LE ROI', need: 3, time: 60, scene: 'roi', roam: true },
    { name: 'TOUS LES MÉTIERS', goal: 'UN TIR DE CHAQUE', need: 6, time: 80, scene: 'ouvriers', each: MAIN },
  ],
  intro: 'tour', modeWon: 'OUVRAGE REÇU !', extraSub: 'UN MAÇON DE PLUS',
  up: ['orbite-g', 'quai'],
  labels: { 'orbite-g': ['LE CHEMIN DE RONDE', 200000], spirale: ['LA SPIRALE', 300000], porte: ['LA PORTE', 200000], aqueduc: ['L’AQUEDUC', 250000], barque: ['LA BARQUE', 150000], treuil: ['LA ROUE À ÉCUREUIL', 300000], pierre: ['LA CARRIÈRE', 100000], port: ['LE PORT', 50000] },
  multis: {
    chute: { balls: 3, title: 'LA TOUR S’ÉCROULE !', sub: 'TROIS BILLES : JACKPOTS', scene: 'chute', jack: ['orbite-g', 'spirale', 'aqueduc', 'treuil'], value: 600000, step: 100000, superAfter: 4, superShot: 'porte', superValue: 3500000, superSub: 'SUPER JACKPOT À LA PORTE', status: 'ÉCROULEMENT : JACKPOTS' },
    corvee: { balls: 2, title: 'DEUX ÉQUIPES', sub: 'BARQUE, PIERRES : JACKPOT', scene: 'ouvriers', jack: ['barque', 'pierre', 'aqueduc'], value: 450000, step: 75000, status: 'DEUX ÉQUIPES : PORT ET CARRIÈRE' },
  },
  ledger: { hole: 'porte', big: 'chute', small: 'corvee', names: { missions: 'LES OUVRAGES', grand: 'LE SUPER JACKPOT', petit: 'LES DEUX ÉQUIPES', jouet: 'LE TREUIL', adresse: 'L’ADRESSE', folie: 'LA GRANDE FOLIE' } },
  final: { name: 'UNE SEULE LANGUE', sub: 'TOUS LES MÉTIERS ENSEMBLE', shot: 'porte', scene: 'langue', balls: 4, lit: ['ILS SE COMPRENNENT ENFIN', 'RENDEZ-VOUS À LA PORTE'], last: 'POSEZ LA CLEF DE VOÛTE', win: 'LA TOUR TIENT !', winSub: 'TOUTE LA TERRE PARLE', lost: ['ILS NE S’ENTENDENT PLUS', 'RETOUR À LA PORTE'] },
};
export const ACT = {
  balls: [40e6, 95e6], dare: 'porte', need: 6, full: 30, guard: 4, main: MAIN, choices: ['spirale', 'porte', 'aqueduc'], pick: 'UN TIR, UN BONUS', fall: 'DESCENDEZ AUX FONDATIONS', scene: 'tour',
  missions: [
    { name: 'BRIQUES ET BITUME', scene: 'barque', steps: [
      { shots: ['barque'], need: 2, text: 'DÉCHARGEZ LA BARQUE' }, { shots: ['treuil', 'aqueduc'], text: 'HISSEZ LES BRIQUES' }, { shots: ['spirale', 'aqueduc'], text: 'PORTEZ-LES LÀ-HAUT' }] },
    { name: 'LA PIERRE D’ANGLE', scene: 'pierre', steps: [
      { shots: ['pierre'], need: 2, do: 'quarry', text: 'FENDEZ DEUX BLOCS' }, { shots: ['porte'], text: 'POSEZ-LA SOUS LA PORTE' }, { shots: ['aqueduc', 'orbite-g'], text: 'APPELEZ LES MAÇONS' }] },
    { name: 'QUE LE FEU PRENNE', scene: 'four', steps: [
      { shots: ['bouee'], need: 4, text: 'ALLUMEZ LES FOURS' }, { shots: ['porte'], text: 'ENFOURNEZ' }, { shots: ['proie'], need: 3, twist: 'proies', text: 'CHASSEZ LES OIES' }] },
    { name: 'NEMROD VISITE LE CHANTIER', scene: 'roi', steps: [
      { shots: ['orbite-g', 'spirale'], text: 'LE CHEMIN DE RONDE' }, { shots: ['barque', 'porte'], text: 'MONTREZ-LUI LE PORT' }, { shots: ['aqueduc', 'spirale'], need: 1, time: 40, text: 'ET LA VUE, D’EN HAUT' }] },
    { name: 'JUSQU’AUX NUAGES', scene: 'tour', steps: [
      { shots: ['spirale', 'aqueduc'], text: 'UN ÉTAGE' }, { shots: ['pierre', 'barque'], need: 2, do: 'quarry', text: 'DES PIERRES, DES BRIQUES' }, { shots: ['spirale', 'treuil', 'aqueduc'], text: 'UN AUTRE ÉTAGE' }, { shots: ['porte'], text: 'LA CLEF DE VOÛTE' }] },
  ],
  boss: { name: 'LA COLÈRE DU CIEL', scene: 'chute', steps: [
    { shots: ['bouee'], need: 4, text: 'LE VENT TOURNE : LES FOURS' }, { shots: ['barque', 'pierre'], need: 2, do: 'quarry', text: 'ÉTAYEZ LES MURS' }, { shots: ['spirale', 'aqueduc'], own: true, do: 'crack', text: 'ELLE SE FEND : MONTEZ' },
    { shots: ['orbite-g', 'spirale', 'aqueduc', 'treuil', 'barque'], need: 4, text: 'SAUVEZ TOUS LES MÉTIERS' }, { shots: ['porte'], own: true, text: 'TENEZ LA PORTE !' }] },
  twists: { proies: ['LES OIES DU MARCHÉ', 'TOUCHEZ-EN TROIS'], griffe: ['LA GRANDE LOUVE', 'BATTEURS : LIBÉREZ LA BILLE'], tempete: ['LE VENT DE L’ESCAUT', 'DEUX GRANDS TIRS'], colosse: ['NEMROD EN PERSONNE', 'FRAPPEZ-LE TROIS FOIS'] },
  lessons: [
    { name: 'LA SPIRALE', text: 'Du batteur droit, la rampe de gauche. Elle s’enroule autour de la tour.', steps: [{ shots: ['spirale'], need: 2, text: 'LA SPIRALE' }] },
    { name: 'LA PORTE', text: 'Tout droit, au pied de la tour ; les deux batteurs y arrivent.', steps: [{ shots: ['porte'], need: 2, text: 'LA PORTE DE LA TOUR' }] },
    { name: 'LA ROUE À ÉCUREUIL', text: 'Du batteur gauche, le couloir de droite. Puis gauche, droite, gauche, droite : marchez.', same: true, steps: [{ shots: ['barque'], need: 1, text: 'LA BARQUE' }, { shots: ['treuil'], text: 'LA ROUE : MARCHEZ' }] },
    { mission: 0, text: 'Une mission entière : la barque, le treuil, puis une rampe.' },
    { boss: true, text: 'Tenez tête au ciel en trois billes.' },
  ],
};
export const NOTICE = {
  lead: 'Anvers, 1563. On bâtit une tour qui touche le ciel, et chaque tir y porte sa pierre. Au sommet, elle s’écroule ; on recommence.',
  multis: { chute: ['spirale', 'Élevez cinq étages : la rampe va alors jusqu’au sommet. Une bille là-haut, et tout s’écroule.'], corvee: ['treuil', 'Videz la barque en trois coups, puis passez par la roue à écureuil.'] },
  engine: ['treuil', 'La roue à écureuil tient la bille. Marchez : batteur gauche, batteur droit, à tour de rôle. Montée en moins de 2,7 s, elle vaut double ; barque vidée, 4 millions.'],
  more: [['spirale', 'La tour', 'Trois charges font un étage. À deux étages, la rampe mène à la terrasse ; à cinq, au sommet.'], ['barque', 'La barque', 'Elle va d’un quai à l’autre. Chaque coup décharge des briques ; vide, elle repart et une autre accoste.'], ['pierre', 'La carrière', 'Deux blocs à fendre, une charge chacun.'], ['porte', 'La porte', 'Elle donne les ouvrages, et la bille en plus quand elle est allumée.'], ['orbite-g', 'Les langues brouillées', 'Après l’écroulement, chaque grand tir compte aussi pour un autre, qu’on ne vous a pas dit.']],
};
export const ENGINE = { key: 'treuil', name: 'LA ROUE VOUS ATTEND', sub: 'À DROITE, PUIS MARCHEZ !', arm: ['barque'], need: 3, span: 45, avoid: [], won: 'HISSEZ HAUT !' };
export const COST = 3; // charges par étage
const BABBLE = 30; // (s) de confusion
/** La tour en douze langues, dans des lettres que l'afficheur sait écrire. */
export const TONGUES = [
  ['TURRIS', 'LATIN'], ['TOREN', 'FLAMAND'], ['ΠΥΡΓΟΣ', 'GREC'], ['TORRE', 'CASTILLAN'], ['TURM', 'ALLEMAND'], ['БАШНЯ', 'RUSSE'], ['TOWER', 'ANGLAIS'], ['WIEŻA', 'POLONAIS'], ['KULE', 'TURC'], ['MNARA', 'SWAHILI'], ['TORNI', 'FINNOIS'], ['DORREA', 'BASQUE'],
];
const FLOOR = ['', 'PREMIER ÉTAGE', 'DEUXIÈME ÉTAGE', 'TROISIÈME ÉTAGE', 'QUATRIÈME ÉTAGE', 'CINQUIÈME ÉTAGE', 'SIXIÈME ÉTAGE'];

export class Game extends WithEngine(ByMissions(Base, ACT), ENGINE) {
  constructor(world) { super(world, RULES); }
  fresh() {
    this.shut();
    Object.assign(this, { loads: 0, babbleUntil: 0, word: 0, fallAt: -9, builtAt: -9, crackAt: -9, doorAt: -9, hoistAt: -9, stoneAt: 0, crewLit: false, falls: 0, cargoAt: -9 });
    this.table.tour.floors = 0;
    this.table.barge.load = 3;
  }
  ready() {
    super.ready();
    this.table.well.since = 0;
    this.skill = { target: 'barque', until: Infinity };
  }
  /** Les langues sont-elles brouillées ? */
  get babble() { return !this.over && !this.tilted && !this.mode?.final && (this.now < this.babbleUntil || this.multi?.kind === 'chute'); }
  get floors() { return this.table.tour.floors; }
  get level() { return this.table.tour.level; }
  event(e) {
    if (e.type === 'mec') return this.works(e), true;
    if (e.type === 'drop') return this.stone(e), true;
    if (e.type === 'hole') return this.gate(e.hole, e.ball), true;
    if (e.type === 'sensor' && ['quai', 'port', 'terrasse', 'degres'].includes(e.name)) return e.name === 'terrasse' && this.add(300000), e.name === 'degres' && this.protect(), true;
    return false;
  }
  works(e) {
    if (e.name === 'barque') return this.unload(e);
    if (e.name === 'sommet') return this.fall();
    if (e.name === 'treuil') { this.protect(); this.say(this.gear_.on || this.crewLit ? 'LES BRIQUES D’ABORD !' : 'MARCHEZ !', 'GAUCHE, DROITE, GAUCHE…', 5, 'roue'); this.sound('ready'); }
    if (e.name === 'pas' && e.good) { this.sound('step', e.step); this.add(10000 * e.step); }
    if (e.name === 'hisse') this.hoist(e);
  }
  hoist(e) {
    this.hoistAt = this.now;
    this.protect();
    if (/MARCHEZ|BRIQUES D/.test(this.message?.text ?? '')) this.message.until = this.now;
    if (this.crewLit && !this.nested && !this.multi && !this.mode?.final) { this.crewLit = false; this.stow(); this.lay(2); return this.begin('corvee'); }
    this.shot('treuil', e.quick ? 2 * RULES.labels.treuil[1] : undefined);
    if (e.quick) this.sound('fanfare', 0);
    this.lay(e.quick ? 3 : 2);
  }
  _treuil(e, keys, q) {
    if (e.type !== 'mec' || e.name !== 'hisse' || !q.on) return;
    if (e.quick) this.mastered(4000000, 'AU PAS DE COURSE');
    else this.mastered(2000000, 'PLUS VITE, LA PROCHAINE FOIS');
  }
  /** Un tir ; quand les langues sont brouillées, il compte aussi pour un autre. */
  shot(name, points) {
    super.shot(name, points);
    if (name === 'spirale') this.lay(2);
    if (name === 'aqueduc') this.lay(1);
    if (!this.babble || !MAIN.includes(name) || this.echoing || this.nested || this.inside(`babil ${name}`, 0.4)) return;
    const other = MAIN[(MAIN.indexOf(name) + 1 + (this.word % 4)) % MAIN.length], [w, tongue] = TONGUES[this.word++ % TONGUES.length];
    this.echoing = true;
    this.pays(other);
    this.echoing = false;
    this.add(150000);
    this.say(w, `${tongue} : ${RULES.labels[other][0]}`, 2.2, 'langue');
    this.sound('step', this.word % 7);
  }
  /** Une charge arrive sur le chantier. */
  lay(n = 1) {
    if (this.over || this.tilted || this.multi?.kind === 'chute' || this.now < this.fallAt + 3 || this.floors >= FLOORS - 1) return;
    this.loads += n;
    if (this.loads < COST) return;
    this.loads -= COST;
    const t = this.table.tour, was = t.level, f = ++t.floors;
    this.builtAt = this.now;
    this.add(150000 * f);
    if (f === FLOORS - 1) this.loads = 0;
    const quiet = this.nested || this.multi || this.echoing;
    this.after(0.6, () => {
      this.sound('fanfare', 0);
      if (quiet && t.level < 2) return;
      if (t.level === 2 && was < 2) return this.say('LE SOMMET EST OUVERT', 'PAR LA SPIRALE', 3.4, 'tour');
      this.say(FLOOR[f], t.level > was ? 'LA RAMPE MONTE À LA TERRASSE' : `ENCORE ${FLOORS - 1 - f} JUSQU’AU SOMMET`, 2.2, 'tour');
    });
  }
  /** Au sommet : tout s'écroule. */
  fall() {
    this.fallAt = this.now;
    this.falls++;
    this.loads = 0;
    this.protect();
    this.win('TROP HAUT !', 2500000, null, 'chute');
    this.sound('groan', 2);
    this.after(1.1, () => { this.table.tour.floors = 0; });
    this.after(2.2, () => {
      this.babbleUntil = this.now + BABBLE;
      if (this.nested) { this.add(2000000); return this.say('TOUT S’ÉCROULE', 'ON RECOMMENCE', 2.4, 'chute'); }
      if (!this.multi && !this.mode?.final) this.begin('chute');
    });
  }
  unload(e) {
    void e;
    const b = this.table.barge;
    this.cargoAt = this.now;
    if (this.skill) this.win('TIR D’ADRESSE', 1500000);
    this.skill = null;
    this.flash.delete('tir barque');
    if (this.inside('coque', 0.6)) return;
    this.shot('barque');
    this.lay(1);
    if (b.load > 0) b.load--;
    if (b.load) return;
    this.add(400000);
    this.after(1.4, () => { b.gone = 1.6; });
    this.after(2.2, () => { b.load = 3; });
    if (this.nested || this.multi || this.mode?.final) return;
    this.crewLit = true;
    this.after(1.2, () => { if (this.crewLit) this.say('BARQUE VIDÉE', 'ROUE : SECONDE BILLE', 2.6, 'barque'); this.sound('ready'); });
  }
  quarry() { this.raiseBank('pierre'); this.stoneAt = 0; }
  crack() { this.crackAt = this.now; this.sound('groan', 2); }
  stone(e) {
    void e;
    this.sound('drop');
    this.shot('pierre');
    this.lay(1);
    const list = this.bank('pierre'), left = list.filter((d) => !d.down).length;
    if (left) return;
    this.stoneAt = this.now + 4;
    this.add(300000);
  }
  gate(h, b) {
    if (this.now < this.fallAt + 3) return h.eject(b, 0.4); // tombée du sommet : les gravats la rendent
    this.doorAt = this.now;
    this.flash.set('porte', this.now + 1);
    this.chain('porte');
    this.lay(1);
    if (this.extraLit) { this.extraLit = false; this.extra++; this.say('BILLE EN PLUS', RULES.extraSub, 3, 'jackpot'); this.sound('fanfare', 0); return h.eject(b, 2); }
    if (this.pays('porte')) return this.murmur('porte'), h.eject(b, 1.4);
    if (this.modeLit && !this.mode && !(this.multi && this.ready4final)) return this.startMode(), h.eject(b, 3);
    this.add(200000);
    if (!this.nested) this.say('LA PORTE', this.floors ? `${this.floors} ÉTAGE${this.floors > 1 ? 'S' : ''} AU-DESSUS DE VOUS` : 'ON CREUSE LES FONDATIONS', 1.8, 'porte');
    this.murmur('porte');
    h.eject(b, 1.2);
  }
  /** La porte n'est pas passée par `shot` : elle bafouille aussi. */
  murmur() { if (this.babble && !this.nested) this.add(250000); }
  always(now) {
    const t = this.table;
    if (this.over) return;
    if (this.stoneAt && now > this.stoneAt) this.quarry();
    if (this.babbleUntil && now > this.babbleUntil && !this.multi) { this.babbleUntil = 0; if (!this.nested) this.say('ON REBÂTIT', 'APPORTEZ DES BRIQUES', 2.4, 'ouvriers'); }
    void t;
  }
  place() { return this.open ? 'ouvert' : null; }
  where() {
    if (this.babble) return `${TONGUES[Math.floor(this.now / 1.6) % TONGUES.length][0]} ?`;
    if (this.level === 2) return 'SPIRALE : LE SOMMET';
    if (this.crewLit) return 'ROUE : SECONDE BILLE';
    return `${this.floors} ÉTAGE${this.floors > 1 ? 'S' : ''} · ${'▪'.repeat(this.loads)}${'▫'.repeat(COST - this.loads)}`;
  }
  wants(shot) {
    if (this.multi || this.mode?.final) return null;
    if (shot === 'treuil') return this.crewLit || this.gear_.on ? true : null;
    if (shot === 'spirale') return this.level === 2 ? true : null;
    if (shot === 'porte') return (this.modeLit && !this.mode) || this.extraLit ? true : null;
    if (shot === 'pierre' || shot === 'barque') return this.floors < 2;
    return null;
  }
  lamp(name, n, blink) {
    if (name.startsWith('etage-')) return this.now < this.fallAt + 3 ? ((this.now * 9 - n) % 2 < 1 ? 1 : 0) : this.floors >= n ? 1 : this.floors === n - 1 ? 0.12 + 0.3 * (this.loads / COST) + (this.level === 2 ? blink(4) : 0) : 0.05;
    if (name.startsWith('pierre-')) return this.bank('pierre')[n - 1].down ? 1 : 0.07;
    if (name.startsWith('charge-')) return this.table.barge.load >= n ? 0.9 : 0.05;
    if (name === 'equipe') return this.crewLit ? blink(3) : 0.05;
    if (name === 'langues') return this.babble ? blink(5) : 0.05;
    return 0.1;
  }
  mood(now) { return 0.8 + 0.1 * Math.sin(now * 0.7) + (this.babble ? 0.35 + 0.25 * Math.sin(now * 7) : 0) + 1.3 * Math.exp(-Math.max(0, now - this.fallAt) * 0.8); }
}
void money;
