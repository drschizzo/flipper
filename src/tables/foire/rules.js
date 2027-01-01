// Minuit à la foire : la grande roue garde les billes, Zora donne les missions, les canards ouvrent la parade.
import { Game as Base, allDown, money } from '../../kit/game.js';
import { ByMissions } from '../../kit/act.js';
import { WithEngine } from '../../kit/engines.js';
import { WithFeat } from '../../kit/moments.js';

const MAIN = ['orbite-g', 'russes', 'roue', 'tour', 'orbite-d'];
export const DUCKS_NEEDED = 10;
export const RULES = {
  main: MAIN,
  modes: [
    { name: 'LES CANARDS SE REBIFFENT', goal: 'ABATTEZ LES CANARDS', need: 6, time: 55, scene: 'canards', lit: ['canard'], by: 'plomb' },
    { name: 'VERTIGE', goal: 'GRAND HUIT ET TOBOGGAN', need: 4, time: 55, scene: 'huit', lit: ['russes', 'tour'] },
    { name: 'LES CHEVAUX S’ÉCHAPPENT', goal: 'FAITES TOURNER LES MANÈGES', need: 20, time: 60, scene: 'chevaux', lit: ['passe'], by: 'bouee' },
    { name: 'LA FEMME À BARBE EST RASÉE', goal: 'RATTRAPEZ LE BARBIER', need: 3, time: 50, scene: 'barbe', lit: ['orbite-g', 'orbite-d'] },
    { name: 'LE MAGICIEN A DISPARU', goal: 'SUIVEZ SON CHAPEAU', need: 3, time: 60, scene: 'magie', roam: true },
    { name: 'MINUIT MOINS CINQ', goal: 'TOUTES LES ATTRACTIONS', need: 5, time: 75, scene: 'minuit', each: MAIN },
  ],
  intro: 'huit', modeWon: 'BRAVO ! UN LOT !', captiveBack: 'DING ! LA CLOCHE !', extraSub: 'LE PATRON EST GÉNÉREUX',
  up: ['orbite-g', 'orbite-d', 'passe'],
  labels: { russes: ['LE GRAND HUIT', 250000], tour: ['LE TOBOGGAN', 250000], 'orbite-g': ['TOUR DE NUIT', 150000], 'orbite-d': ['TOUR DE NUIT', 150000], passe: ['LES MANÈGES', 100000], captif: ['MAILLOCHE', 150000], roue: ['LA GRANDE ROUE', 200000], zora: ['MADAME ZORA', 100000], canard: ['CANARD', 75000] },
  multis: {
    roue: { balls: 3, title: 'LA ROUE S’EMBALLE !', sub: 'TROIS BILLES : JACKPOTS', scene: 'roue', jack: ['russes', 'tour', 'orbite-g', 'orbite-d'], value: 1000000, step: 250000, superAfter: 4, superShot: 'roue', superValue: 5000000, superSub: 'SUPER JACKPOT À LA ROUE', status: 'GRANDE ROUE : JACKPOTS' },
    parade: { balls: 2, title: 'LA PARADE', sub: 'CANARDS ET RAMPES : JACKPOTS', scene: 'canards', jack: ['canard', 'russes', 'tour'], value: 500000, step: 200000, superAfter: 6, superShot: 'zora', superValue: 4000000, superSub: 'SUPER JACKPOT CHEZ ZORA', status: 'LA PARADE : JACKPOTS' },
  },
  ledger: { hole: 'zora', big: 'roue', small: 'parade', names: { missions: 'LES MISSIONS', grand: 'LE SUPER JACKPOT', petit: 'LE SECOND MULTIBILLE', jouet: 'LE TRAIN FANTÔME', adresse: 'L’ADRESSE', folie: 'LA GRANDE FOLIE' } },
  final: { name: 'MINUIT SONNE', sub: 'DOUZE COUPS. TOUS LES TIRS !', shot: 'roue', scene: 'minuit', balls: 4, lit: ['IL EST MINUIT…', 'ZORA VOUS ATTEND'], last: 'LE DERNIER TOUR DE ROUE !', win: 'ROI DE LA FOIRE', winSub: 'FEU D’ARTIFICE ! 50 000 000', lost: ['LES LAMPIONS S’ÉTEIGNENT…', 'RETOUR CHEZ ZORA'] },
};

/** Dans la descente (`nested`) : deux de ces cinq missions, puis la grande roue. */
export const ACT = {
  balls: [28e6, 80e6], dare: 'roue', need: 4, full: 10, guard: 8, main: MAIN, fall: 'TOMBEZ DANS LE MANÈGE', scene: 'chevaux',
  missions: [
    { name: 'LES CHEVAUX S’ÉCHAPPENT', scene: 'chevaux', steps: [
      { shots: ['passe'], text: 'OUVREZ LES MANÈGES', sub: 'LE COULOIR DES BOUÉES' }, { shots: ['proie'], need: 4, twist: 'proies', text: 'RATTRAPEZ LES CHEVAUX' }, { shots: ['russes', 'tour'], need: 1, text: 'RAMENEZ-LES PAR UNE RAMPE' }] },
    { name: 'L’HOMME-CANON', scene: 'huit', steps: [
      { shots: ['pomme'], need: 3, text: 'ABATTEZ LES TROIS POMMES' }, { shots: ['russes', 'tour', 'roue', 'orbite-g', 'orbite-d'], need: 2, twist: 'canon', text: 'TIREZ-VOUS DANS UNE ATTRACTION' }, { shots: ['captif'], text: 'UN COUP DE MAILLOCHE' }] },
    { name: 'LES CARTES DE ZORA', scene: 'magie', steps: [
      { shots: ['zora'], text: 'CONSULTEZ MADAME ZORA' }, { shots: ['orbite-g', 'russes', 'tour'], order: false, text: 'TIREZ SES TROIS CARTES' }, { shots: ['zora'], text: 'PAYEZ LA VOYANTE' }] },
    { name: 'LE GRAND TOUR', scene: 'huit', steps: [
      { shots: ['canard'], need: 2, text: 'ABATTEZ DEUX CANARDS' }, { shots: ['russes', 'tour'], need: 2, text: 'DEUX RAMPES, AU CHOIX' }, { shots: ['orbite-g', 'orbite-d'], need: 2, text: 'DEUX TOURS DE NUIT' }] },
    { name: 'LE TRAIN FANTÔME', scene: 'huit', steps: [
      { shots: ['passe', 'captif'], need: 1, text: 'RÉVEILLEZ LE CHEF DE GARE', sub: 'LES MANÈGES OU LA MAILLOCHE' }, { shots: ['train'], need: 1, do: 'rouse', text: 'DANS LE WAGON, PUIS UN GRAND TIR' }, { shots: ['zora'], text: 'RENDEZ SA LANTERNE À ZORA' }] },
  ],
  boss: { name: 'LA GRANDE ROUE', scene: 'roue', steps: [
    { shots: ['russes', 'tour'], need: 2, text: 'DEUX RAMPES : UN TICKET' }, { shots: ['roue'], own: true, do: 'wake', text: 'MONTEZ DANS LA ROUE', sub: 'ELLE VOUS ATTEND' },
    { shots: ['russes', 'tour', 'orbite-g', 'orbite-d'], need: 3, text: 'ELLE S’EMBALLE : JACKPOTS' }, { shots: ['roue'], own: true, text: 'ARRÊTEZ LA ROUE !' }] },
  twists: { proies: ['LES CHEVAUX S’ÉCHAPPENT', 'TOUCHEZ-EN TROIS'], canon: ['L’HOMME-CANON', 'ENTREZ DANS LE CANON'], miroirs: ['LE PALAIS DES GLACES', 'TRAVERSEZ DEUX FOIS UN MIROIR'], colosse: ['MONSIEUR LOYAL', 'FRAPPEZ-LE TROIS FOIS'] },
};

/** Le mécanisme propre à la table. */
export const ENGINE = { key: 'train', name: 'LE TRAIN FANTÔME', sub: 'LANCEZ LA BILLE DANS LE WAGON', arm: ['passe', 'captif', 'canard'], need: 3, span: 22, avoid: ['zora', 'tour', 'russes'], won: 'TRAIN PRIS' };

export class Game extends WithFeat(WithEngine(ByMissions(Base, ACT), ENGINE), 'foire') {
  constructor(world) { super(world, RULES); }
  fresh() {
    Object.assign(this, { tickets: 0, lockLit: false, locks: 0, ducks: 0, strength: 0, struckAt: -9, frenzy: 0, bankAt: 0 });
    this.shut();
    const { wheel, disc } = this.table;
    wheel.balls = [];
    wheel.taken.clear();
    disc.wanted = 0;
  }
  ready() {
    super.ready();
    this.table.well.since = 0;
    this.raiseBank('pomme');
    this.skill = { target: Math.floor(this.now * 7) % 3, until: Infinity };
  }
  add(points) { super.add(points * (this.now < this.frenzy ? 2 : 1)); }

  event(e) {
    if (e.type === 'duck') return this.duck(), true;
    if (e.type === 'drop') return this.apple(e), true;
    if (e.type === 'hole') return (e.name === 'roue' ? this.board(e.ball) : this.zora(e.ball)), true;
    // La mailloche mesure le coup porté à la bille captive.
    if (e.type === 'hit' && e.other && (e.ball.captive || e.other.captive) && e.strength > 0.35) this.hammer(e.strength);
    return false;
  }
  hammer(v) {
    if (this.now < this.struckAt + 0.6) return;
    this.struckAt = this.now;
    this.strength = Math.min(1, v / 3);
    this.add(Math.round(this.strength * 10) * 25000);
  }
  special(name) {
    if (!this.nested && (name === 'russes' || name === 'tour') && !this.multi && !this.lockLit && this.locks < 3 && !this.modeShots().includes(name)) {
      if (++this.tickets < 2 + Math.min(2, this.locks)) return false;
      this.tickets = 0;
      this.lockLit = true;
      this.say('TICKET GAGNÉ', 'MONTEZ DANS LA GRANDE ROUE', 2.6, 'roue');
      this.sound('ready');
      return true;
    }
    return false;
  }
  board(b) {
    const { wheel } = this.table;
    this.flash.set('roue', this.now + 1);
    this.chain('roue');
    wheel.take(b);
    if (this.lockLit && !this.multi && !this.mode?.final) return this.keep(b);
    if (this.pays('roue')) return;
    this.add(200000 * this.combo);
    this.say('LA GRANDE ROUE', this.lockLit || this.nested ? '' : 'LES RAMPES DONNENT UN TICKET', 1.8, 'roue');
    this.sound('shot', this.combo);
  }
  keep(b) {
    b.stay = b.locked = true;
    this.lockLit = false;
    this.locks++;
    this.add(500000);
    if (this.locks < 3) {
      this.say(`NACELLE ${this.locks}`, `ENCORE ${3 - this.locks} À BORD`, 2.8, 'roue');
      this.sound('lock', this.locks);
      if (!this.playing.length && !this.queue.length) this.serve(true);
      return;
    }
    this.locks = 0;
    for (const o of this.world.balls) if (o.locked) o.stay = o.locked = false;
    this.begin('roue', 3, 20);
  }
  /** La roue s'emballe : deux nacelles se remplissent, et elle attend la troisième bille. */
  wake() {
    const { wheel } = this.table, turn = (2 * Math.PI) / wheel.cabins;
    for (const i of [2, 6, 4, 0].filter((k) => ![...wheel.taken.values()].includes(k)).slice(0, 2 - this.locks)) {
      const [x, y, z] = wheel.spot(wheel.angle + i * turn), b = this.world.addBall(x, y, z);
      wheel.take(b);
      wheel.taken.set(b, i);
      Object.assign(b, { phase: 'ride', start: -i * turn, stay: true, locked: true, known: true });
    }
    this.locks = 2;
    this.lockLit = true;
  }
  zora(b) {
    const { zora } = this.table.hole;
    this.flash.set('zora', this.now + 1);
    this.chain('zora');
    if (this.pays('zora')) return zora.eject(b, 1.4);
    if (this.modeLit && !this.mode && !(this.multi && this.ready4final)) return this.startMode(), zora.eject(b, 3);
    this.add(100000);
    this.say('MADAME ZORA', ['« JE VOIS… UNE BILLE »', '« MÉFIEZ-VOUS DU MILIEU »', '« VOUS REVIENDREZ »'][this.bonus % 3], 1.8, 'magie');
    zora.eject(b, 1.2);
  }
  duck() {
    this.sound('drop');
    this.add(75000);
    this.flash.set('canard', this.now + 0.5);
    if (this.final('canard')) return;
    if (this.multi) return void this.jackpot('canard');
    if (this.progress('plomb')) return;
    if (this.nested) return;
    if (++this.ducks >= DUCKS_NEEDED) { this.ducks = 0; return this.begin('parade'); }
    this.say('COUIC !', `${DUCKS_NEEDED - this.ducks} AVANT LA PARADE`, 1.3, 'canards');
  }
  apple(e) {
    this.add(75000);
    this.sound('drop');
    if (this.skill && e.shape.index === this.skill.target && this.now < this.skill.until) this.win('TIR D’ADRESSE', 1500000);
    this.skill = null;
    if (!allDown(this.bank('pomme'))) return;
    this.bankAt = this.now + 0.8;
    this.frenzy = Math.max(this.now, this.frenzy) + 20;
    this.say('FRÉNÉSIE', 'TOUT COMPTE DOUBLE', 2.6, 'huit');
    this.sound('fanfare', 0);
  }
  tick(now) {
    if (this.bankAt && now > this.bankAt) (this.bankAt = 0), this.raiseBank('pomme');
    super.tick(now);
    this.stray(now);
    this.table.disc.wanted = this.open ? 0 : this.multi ? -11 : now < this.frenzy ? 9 : 0;
    this.table.booth.pace = this.mode?.by === 'plomb' || this.woke ? 2 : this.multi?.kind === 'parade' ? 1.7 : 1;
  }
  /** Derrière le stand, sous le toboggan, c'est un cul-de-sac : la bille qui s'y endort est rendue tout de suite. */
  stray(now) {
    for (const b of this.playing) {
      const lost = !b.held && !b.track && b.z < 0.03 && b.x > 0.24 && b.x < 0.5 && b.y > 0.7 && b.y < 0.8 && b.speed < 0.06;
      if (!lost) { b.asleep = null; continue; }
      b.asleep ??= now;
      if (now - b.asleep < 1) continue;
      this.world.removeBall(b);
      this.serve(true);
      this.say('BILLE ÉGARÉE', 'LA FOIRE VOUS LA REND', 1.8, 'huit');
    }
  }
  place() { return this.open ? 'ouvert' : null; }
  tilts() { super.tilts(); this.table.disc.wanted = 0; }
  wants(shot) {
    if (shot === 'roue') return this.lockLit || !!(this.multi?.super && this.multi.superShot === 'roue');
    if (shot === 'zora') return (this.modeLit && !this.mode) || !!(this.multi?.super && this.multi.superShot === 'zora');
    return null;
  }
  lamp(name, n, blink) {
    if (name.startsWith('pomme-')) return this.bank('pomme')[n - 1].down ? 1 : this.skill?.target === n - 1 ? blink(6) : 0.08;
    if (name.startsWith('nacelle-')) return n <= this.locks ? 1 : n === this.locks + 1 && this.lockLit ? blink(3) : 0.05;
    if (name.startsWith('plomb-')) return this.ducks >= n * 2 ? 1 : this.ducks === n * 2 - 1 ? 0.45 : 0.05;
    if (name === 'frenesie') return this.now < this.frenzy ? blink(5) : 0.05;
    if (name === 'manege') return this.table.disc.wanted ? blink(4) : 0.05;
    return 0.1;
  }
  where() {
    return this.now < this.frenzy ? `FRÉNÉSIE ×2 · ${Math.ceil(this.frenzy - this.now)} s` : null;
  }
  mood(now) { return 0.85 + 0.15 * Math.sin(now * 1.6) + (this.multi ? 0.6 * Math.sin(now * 7) ** 2 : 0) + (now < this.frenzy ? 0.4 : 0); }
}
void money;
