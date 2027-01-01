// La Nuit étoilée : onze étoiles à allumer, une lune qui garde les billes, un ciel que les batteurs retournent.
import { Game as Base, allDown } from '../../kit/game.js';
import { ByMissions } from '../../kit/act.js';
import { WithEngine } from '../../kit/engines.js';
import { WithFeat } from '../../kit/moments.js';
import { STARS } from './plan.js';

const MAIN = ['orbite-g', 'toits', 'spirale', 'lune', 'orbite-d'];
const SWIRL = ['grand', 'couchant', 'levant'];
export const RULES = {
  main: MAIN,
  modes: [
    { name: 'LA GRANDE OURSE', goal: 'ALLUMEZ DES ÉTOILES', need: 7, time: 60, scene: 'ourse', lit: ['tourbillon', 'spirale', 'toits'], by: 'astre' },
    { name: 'LE MISTRAL', goal: 'LES TOURNIQUETS', need: 25, time: 60, scene: 'mistral', lit: ['orbite-g', 'orbite-d'], by: 'tourniquet' },
    { name: 'LE VILLAGE ENDORMI', goal: 'SONNEZ LA CLOCHE', need: 4, time: 55, scene: 'village', lit: ['cloche'] },
    { name: 'LES IRIS', goal: 'CUEILLEZ-LES', need: 6, time: 60, scene: 'iris', lit: ['iris'], by: 'iris' },
    { name: 'LA CHAMBRE JAUNE', goal: 'RENTREZ PAR LES TOITS', need: 3, time: 60, scene: 'chambre', lit: ['chambre', 'toits'] },
    { name: 'LETTRES À THÉO', goal: 'UNE À CHAQUE TIR', need: 5, time: 75, scene: 'lettre', each: MAIN },
  ],
  intro: 'ciel', modeWon: 'TOILE ACHEVÉE', extraSub: 'UN TUBE DE BLEU EN PLUS',
  up: ['orbite-g', 'orbite-d', 'tourbillon'],
  labels: { spirale: ['LA SPIRALE', 250000], toits: ['PAR-DESSUS LES TOITS', 250000], lune: ['LA LUNE', 200000], 'orbite-g': ['LE COUCHANT', 150000], 'orbite-d': ['LE LEVANT', 150000], tourbillon: ['LA RUE DU VILLAGE', 150000], cloche: ['LA CLOCHE', 100000], chambre: ['LA CHAMBRE JAUNE', 100000] },
  multis: {
    nuit: { balls: 3, title: 'LA NUIT ÉTOILÉE', sub: 'RAMPES ET ORBITES : JACKPOT', scene: 'ciel', jack: ['spirale', 'toits', 'orbite-g', 'orbite-d'], value: 1000000, step: 250000, superAfter: 4, superShot: 'lune', superValue: 6000000, superSub: 'SUPER JACKPOT : LA LUNE', status: 'NUIT ÉTOILÉE : JACKPOTS' },
    terrasse: { balls: 2, title: 'TERRASSE DU CAFÉ', sub: 'CLOCHE, SPIRALE, RUE : JACKPOT', scene: 'cafe', jack: ['cloche', 'spirale', 'tourbillon'], value: 600000, step: 200000, status: 'TERRASSE : CLOCHE, SPIRALE, RUE' },
  },
  ledger: { hole: 'lune', big: 'nuit', small: 'terrasse', names: { missions: 'LES TOILES', grand: 'LE SUPER JACKPOT', petit: 'LA TERRASSE DU CAFÉ', jouet: 'LE CIEL EN MARCHE', adresse: 'L’ADRESSE', folie: 'LA GRANDE FOLIE' } },
  final: { name: 'LE CIEL TOUT ENTIER', sub: 'TOUS LES TIRS, TOUTES LES ÉTOILES', shot: 'lune', scene: 'ciel', balls: 4, lit: ['LA NUIT VOUS ATTEND', 'VISEZ LA LUNE'], last: 'ET MAINTENANT, LA LUNE !', win: 'LE TABLEAU EST FINI', winSub: 'IL N’EST PAS À VENDRE : 50 000 000', lost: ['L’AUBE SE LÈVE…', 'RETOUR À LA LUNE'] },
};

/** Dans la descente : deux de ces cinq toiles, puis le ciel tout entier. */
export const ACT = {
  balls: [54e6, 118e6], dare: 'lune', need: 6, full: 15, guard: 8, main: MAIN, fall: 'TOMBEZ DANS LE TOURNESOL', scene: 'ciel',
  missions: [
    { name: 'LA GRANDE OURSE', scene: 'ourse', steps: [
      { shots: ['tourbillon'], need: 2, text: 'PAR LA RUE, JUSQU’AU CIEL' }, { shots: ['spirale', 'toits'], text: 'LES DEUX RAMPES' }, { shots: ['ciel'], need: 1, do: 'rouse', text: 'METTEZ LE CIEL EN MARCHE' }, { shots: ['lune'], text: 'DÉCROCHEZ LA LUNE' }] },
    { name: 'LE MISTRAL', scene: 'mistral', steps: [
      { shots: ['tourniquet'], need: 9, text: 'IL SE LÈVE : TOURNIQUETS' }, { shots: ['orbite-g', 'orbite-d'], twist: 'tempete', text: 'LES DEUX ORBITES, DANS LE VENT' }, { shots: ['cloche'], need: 2, text: 'IL FAIT SONNER LA CLOCHE' }, { shots: ['toits'], text: 'PAR-DESSUS LES TOITS' }] },
    { name: 'LE VILLAGE ENDORMI', scene: 'village', steps: [
      { shots: ['chambre'], text: 'UNE FENÊTRE EST ALLUMÉE' }, { shots: ['cloche'], need: 3, text: 'RÉVEILLEZ LE CLOCHER' }, { shots: ['toits', 'spirale'], need: 2, text: 'DEUX RAMPES AU-DESSUS DES TOITS' }, { shots: ['lune'], time: 30, text: 'LA LUNE, AVANT L’AUBE' }] },
    { name: 'LES IRIS', scene: 'iris', steps: [
      { shots: ['iris'], need: 3, text: 'CUEILLEZ TROIS IRIS' }, { shots: ['bouee'], need: 4, text: 'QUATRE TOURNESOLS' }, { shots: ['spirale'], text: 'MONTEZ PAR LA SPIRALE' }] },
    { name: 'LA CHAMBRE JAUNE', scene: 'chambre', steps: [
      { shots: ['orbite-g', 'toits', 'spirale', 'orbite-d'], order: true, text: 'LE CHEMIN DE LA MAISON' }, { shots: ['proie'], need: 3, twist: 'proies', text: 'CHASSEZ LES CORBEAUX' }, { shots: ['chambre', 'lune'], need: 1, text: 'RENTREZ VOUS COUCHER' }] },
  ],
  boss: { name: 'LE CIEL TOUT ENTIER', scene: 'ciel', steps: [
    { shots: ['iris'], need: 2, text: 'DEUX IRIS POUR LE PEINTRE' }, { shots: ['spirale', 'toits'], text: 'MONTEZ AU CIEL, DEUX FOIS' }, { shots: ['lune'], own: true, do: 'wake', text: 'LA LUNE VEUT UNE BILLE' },
    { shots: ['spirale', 'toits', 'orbite-g', 'orbite-d'], need: 4, text: 'LA NUIT ÉTOILÉE : JACKPOTS' }, { shots: ['lune'], own: true, text: 'SIGNEZ LE TABLEAU : LA LUNE !' }] },
  twists: { proies: ['LES CORBEAUX', 'TOUCHEZ-EN TROIS'], tempete: ['COUP DE MISTRAL', 'DEUX GRANDS TIRS DANS LE VENT'], miroirs: ['LES DEUX TOILES', 'ENTREZ PAR L’UNE, DEUX FOIS'], colosse: ['LE GRAND TOURNESOL', 'FRAPPEZ-LE TROIS FOIS'] },
  lessons: [
    { name: 'LA SPIRALE', text: 'La rampe du milieu, jusqu’en haut : elle tourne autour du grand tourbillon.', steps: [{ shots: ['spirale'], need: 2, text: 'LA SPIRALE' }] },
    { name: 'LES TOITS', text: 'La rampe de gauche passe au-dessus du village. Batteur droit.', steps: [{ shots: ['toits'], need: 2, text: 'LES TOITS' }] },
    { name: 'LA RUE ET LA LUNE', text: 'Attendez que le cyprès se redresse, passez par la rue, puis visez la lune.', same: true, steps: [{ shots: ['tourbillon'], text: 'LA RUE DU VILLAGE' }, { shots: ['lune'], text: 'LA LUNE' }] },
    { mission: 0, text: 'Une mission entière : la rue, les rampes, le ciel, la lune.' },
    { boss: true, text: 'Peignez le ciel tout entier en trois billes.' },
  ],
};

/** Le mécanisme propre à la table. */
export const ENGINE = { key: 'ciel', name: 'LE CIEL SE MET EN MARCHE', sub: 'UNE BILLE DANS LE GRAND TOURBILLON', arm: ['tourbillon', 'grand'], need: 3, span: 26, avoid: [], won: 'LE CIEL EST À VOUS' };

export const NOTICE = {
  lead: 'Saint-Rémy, juin 1889, par la fenêtre. Trois tourbillons entraînent la bille ; chaque batteur retourne le ciel de son côté.',
  multis: { nuit: ['lune', 'Quatre iris, ou les onze étoiles, réveillent la lune. Elle garde alors deux billes ; à la troisième, elle les rend toutes, et la nuit commence.'], terrasse: ['spirale', 'Montez trois fois la spirale.'] },
  engine: ['ciel', 'Trois passages dans la rue ou dans le grand tourbillon l’arment. La bille y tourne, une étoile s’allume à chaque pas, le prix monte. Un batteur la lâche ; à la onzième étoile, vite, ou le ciel la laisse filer.'],
  more: [['cloche', 'Le clocher', 'Trois coups endorment le vent : le cyprès se tient droit pendant 20 s, la rue est libre.'], ['iris', 'Les quatre iris', 'Cueillis, ils réveillent la lune.'], ['chambre', 'La chambre jaune', 'Pendant une mission : 8 s de plus. Sinon, elle choisit la mission suivante.'], ['tourbillon', 'La rue du village', 'Elle mène au ciel. Le cyprès s’y couche par rafales : attendez qu’il se redresse.']],
};

export class Game extends WithFeat(WithEngine(ByMissions(Base, ACT), ENGINE), 'etoiles') {
  constructor(world) { super(world, RULES); }
  fresh() { this.shut(); Object.assign(this, { lockLit: !this.nested, kept: 0, turns: 0, stars: 0, nights: 0, tolls: 0, tollAt: -9, calmUntil: 0, bankAt: 0, starAt: -9, moonAt: -9, bentAt: -9, bellAt: -9 }); }
  ready() {
    super.ready();
    this.raiseBank('iris');
    this.bankAt = 0;
    this.skill = { target: SWIRL[Math.floor(this.now * 7) % 3], until: Infinity };
  }
  letGo(h, b) { b.locked = false; h.eject(b, 0.8); }
  event(e) {
    if (e.type === 'drop') return this.iris(), true;
    if (e.type === 'hole') return this.moon(e.hole, e.ball), true;
    if (e.type === 'target' && e.name === 'cloche') return this.toll(), false;
    if (e.type !== 'mec') return false;
    if (SWIRL.includes(e.name)) this.swirl(e);
    if (e.name === 'cypres') { this.bentAt = this.now; this.add(20000); this.table.tree.wind ? this.say('LE CYPRÈS PLIE', 'ATTENDEZ QU’IL SE REDRESSE', 1.2) : this.say('LE CYPRÈS', '20 000', 1); }
    return true;
  }
  /** Une étoile de plus ; la onzième achève la nuit. */
  star(n = 1) {
    if (this.multi?.kind === 'nuit') return this.add(50000 * n);
    this.progress('astre');
    this.starAt = this.now;
    this.stars = Math.min(STARS, this.stars + n);
    this.add(50000 * this.stars);
    if (this.stars < STARS) return;
    this.stars = 0;
    this.nights++;
    this.win('ONZE ÉTOILES', 3000000 * Math.min(4, this.nights), this.lockLit || this.nested ? null : 'LA LUNE SE RÉVEILLE', 'ciel');
    if (!this.nested && !this.multi) this.lockLit = true;
    if (this.nested) this.deal(ACT.full * 0.4);
  }
  swirl({ name }) {
    if (this.inside(`ciel ${name}`, 2.2)) return;
    this.made = name;
    this.star();
    this.flash.set(name, this.now + 1);
    if (this.skill?.target === name && this.now < this.skill.until) this.win('COUP DE PINCEAU', 1500000);
    this.skill = null;
    if (!this.message || this.now > this.message.until) this.say({ grand: 'LE GRAND TOURBILLON', couchant: 'TOURBILLON DU COUCHANT', levant: 'TOURBILLON DU LEVANT' }[name], `ÉTOILE ${this.stars || STARS} SUR ${STARS}`, 1.4, 'ciel');
    this.sound('step', this.stars % 7);
  }
  special(name) {
    if (name === 'spirale' || name === 'toits') this.star();
    if (name === 'chambre' && this.mode && !this.mode.final && !this.modeShots().includes('chambre')) { this.mode.until += 8; this.say('LA CHAMBRE JAUNE', '+ 8 SECONDES', 1.6, this.mode.scene); return true; }
    if (name === 'chambre' && !this.nested && !this.mode && !this.multi) { do this.choice = (this.choice + 1) % RULES.modes.length; while (this.done.has(this.choice) && !this.ready4final); this.say('AUTRE TOILE', RULES.modes[this.choice].name, 1.8, 'chambre'); return true; }
    if (this.nested || name !== 'spirale' || this.multi || this.mode?.final || ++this.turns < 3) return false;
    this.turns = 0;
    this.progress('spirale');
    this.begin('terrasse');
    return true;
  }
  /** Le clocher : trois coups, et le vent tombe. */
  toll() {
    if (this.now < this.tollAt + 0.5) return;
    this.tollAt = this.bellAt = this.now;
    if (++this.tolls < 3) return;
    this.tolls = 0;
    this.calmUntil = this.now + 20;
    this.after(0.9, () => this.say('LE VENT TOMBE', 'LA RUE EST LIBRE', 2, 'village'));
  }
  iris() {
    this.add(75000);
    this.sound('drop');
    this.progress('iris');
    const list = this.bank('iris');
    if (!allDown(list)) return void (this.mode?.by === 'iris' || this.nested || this.say('UN IRIS', `ENCORE ${list.filter((d) => !d.down).length}`, 1.2, 'iris'));
    this.bankAt = this.now + (this.nested || this.mode?.by === 'iris' ? 3 : 10);
    this.add(500000);
    if (!this.nested && !this.lockLit && !this.multi) (this.lockLit = true), this.say('LE BOUQUET', 'LA LUNE SE RÉVEILLE', 2.6, 'lune');
    else if (!this.nested) this.say('LE BOUQUET', '500 000', 2, 'iris');
    this.sound('ready');
  }
  /** La lune : missions, bille en plus, super jackpot, et les billes qu'elle garde. */
  moon(h, b) {
    this.moonAt = this.now;
    this.flash.set('lune', this.now + 1);
    this.chain('lune');
    if (this.extraLit) { this.extraLit = false; this.extra++; this.say('BILLE EN PLUS', RULES.extraSub, 3, 'jackpot'); this.sound('fanfare', 0); return h.eject(b, 2); }
    if (this.pays('lune')) return h.eject(b, 1.4);
    if (this.lockLit && !this.multi && !this.mode?.final) {
      this.kept++;
      if (this.kept >= 3) {
        // Elles redescendent l'une après l'autre par le rayon de lune.
        this.kept = 0;
        this.lockLit = false;
        [...h.balls].forEach((o, i) => { o.locked = false; h.eject(o, 1.8 + 1.2 * i); });
        return this.begin('nuit');
      }
      b.locked = true;
      this.lockLit = false;
      this.say(this.kept === 1 ? 'LA LUNE LA GARDE' : 'DEUX DANS LA LUNE', this.kept === 1 ? 'ENCORE DEUX BILLES' : 'LA PROCHAINE OUVRE LA NUIT', 2.8, 'lune');
      this.sound('lock', this.kept);
      this.saveUntil = Math.max(Number.isFinite(this.saveUntil) ? this.saveUntil : 0, this.now + 10);
      // La mission proposée ne se perd pas : elle commence avec la bille suivante.
      if (this.modeLit && !this.mode && !this.ready4final) this.after(2.8, () => { if (!this.mode && !this.multi && !this.over && !this.tilted) this.startMode(); });
      return this.serve(true);
    }
    if (this.modeLit && !this.mode && !(this.multi && this.ready4final)) return this.startMode(), h.eject(b, 3);
    this.add(200000);
    this.say('RAYON DE LUNE', '200 000', 1.8, 'lune');
    h.eject(b, 1.2);
  }
  /** La nuit approche : deux billes dorment déjà dans la lune, elle en veut une troisième. */
  wake() {
    const h = this.table.hole.lune;
    for (let i = this.kept; i < 2; i++) {
      const b = this.world.addBall(h.x, h.y, h.z - 0.05);
      Object.assign(b, { locked: true, known: true, held: h, phase: 'fall', clock: 0 });
      h.balls.push(b);
    }
    Object.assign(this, { kept: 2, lockLit: true });
  }
  _ciel(e, keys, q, M) {
    if (e.type !== 'mec') return;
    if (e.name === 'ciel-prise') { this.protect(); this.say('LE CIEL VOUS TIENT', 'UN BATTEUR : LÂCHER', 5, 'ciel'); }
    if (e.name === 'ciel-etoile') { this.sound('step', e.lit % 7); this.say(e.lit === STARS ? 'ONZE ÉTOILES !' : `${e.lit} ÉTOILE${e.lit > 1 ? 'S' : ''}`, e.lit === STARS ? 'LÂCHEZ TOUT, VITE' : `${(e.lit * 400000).toLocaleString('fr-FR').replace(/\s/g, ' ')}`, 1.2, 'ciel'); }
    if (e.name === 'ciel-perdue') { this.say('TROP GOURMAND', 'LE CIEL SE REFERME', 2, null); this.sound('drain'); this.protect(); this.stow(); }
    if (e.name === 'ciel-lachee') {
      this.protect();
      if (e.lit < 4 && !this.nested) { this.add(400000 * e.lit); this.say('TROP TÔT', 'QUATRE ÉTOILES AU MOINS', 2, null); return this.stow(); }
      this.nested || this.star(Math.min(3, Math.ceil(e.lit / 4)));
      this.mastered(400000 * e.lit + (e.lit === STARS ? 3600000 : 0), e.lit === STARS ? 'ONZE ÉTOILES : 8 000 000' : null);
    }
    void M; void keys; void q;
  }
  always(now) {
    const { tree, sky, engine } = this.table;
    if (this.bankAt && now > this.bankAt) (this.bankAt = 0), this.raiseBank('iris');
    // Le vent : il tombe quand la cloche a sonné, et quand une étape demande la rue en premier.
    const calm = now < this.calmUntil, wild = this.multi?.kind === 'nuit' || engine.out || this.mode?.by === 'tourniquet';
    tree.wind = this.over || this.tilted ? 0.35 : calm ? 0 : 1;
    sky.force = this.tilted ? 0 : wild ? 1.15 : 0.75;
  }
  calmed() { if (!this.nested) this.lockLit = false; }
  where() { return this.now < this.calmUntil ? `VENT TOMBÉ · ${Math.ceil(this.calmUntil - this.now)} s` : this.lockLit ? `LUNE ÉVEILLÉE · ${this.kept} SUR 3` : `${this.stars} ÉTOILE${this.stars > 1 ? 'S' : ''} SUR ${STARS}`; }
  wants(shot) {
    if (shot === 'iris') return !this.lockLit && !this.multi;
    if (this.multi) return null;
    if (shot === 'lune') return (this.modeLit && !this.mode) || this.lockLit || this.extraLit ? true : null;
    if (shot === 'spirale') return this.turns === 2 ? true : null;
    return null;
  }
  /** Où luit la n-ième étoile : pendant que le ciel tient la bille, ce sont les siennes. */
  sky(n) {
    const M = this.table.engine;
    if (this.multi?.kind === 'nuit' || this.mode?.final) return 0.55 + 0.45 * Math.sin(this.now * 5 + n * 1.9);
    if (M.ball) return n <= M.lit ? 1 : 0.06;
    return n <= this.stars ? 0.85 + 0.15 * Math.sin(this.now * 2 + n * 2.3) : 0.06;
  }
  lamp(name, n, blink) {
    if (name.startsWith('etoile-')) return this.sky(Number(name.split('-')[1]));
    if (name.startsWith('iris-')) return this.bank('iris')[n - 1].down ? 1 : 0.07;
    if (name.startsWith('lune-')) return this.multi?.kind === 'nuit' ? blink(7) : n <= this.kept ? 1 : n === this.kept + 1 && this.lockLit ? blink(2) : 0.05;
    if (name.startsWith('tour-')) return this.multi?.kind === 'terrasse' ? blink(7) : n <= this.turns ? 1 : 0.06;
    if (name.startsWith('glas-')) return this.now < this.calmUntil ? blink(3) : n <= this.tolls ? 1 : 0.07;
    return 0.1;
  }
  mood(now) { return 0.75 + 0.12 * Math.sin(now * 0.9) + (this.multi ? 0.55 : 0) + (this.table.engine.ball ? 0.6 : 0) + 1.2 * Math.exp(-Math.max(0, now - this.moonAt) * 2); }
}
