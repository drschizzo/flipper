// Le Grand Automate : chaque tir avance l'heure ; à midi, le cœur sonne. Le carillon se joue à l'étage.
import { Game as Base, allDown } from '../../kit/game.js';
import { ByMissions } from '../../kit/act.js';
import { WithEngine } from '../../kit/engines.js';
import { WithFeat } from '../../kit/moments.js';

const MAIN = ['orbite-g', 'escalier', 'coeur', 'chaine', 'orbite-d'];
const ON_CLOCK = [...MAIN, 'captif', 'passe', 'cible-g'];
export const RULES = {
  main: MAIN,
  modes: [
    { name: 'LE RESSORT A SAUTÉ', goal: 'ESCALIER ET CHAÎNE', need: 3, time: 55, scene: 'ressort', lit: ['escalier', 'chaine'] },
    { name: 'IL MANQUE UNE HEURE', goal: 'FAITES LE TOUR DU CADRAN', need: 3, time: 50, scene: 'horloge', lit: ['orbite-g', 'orbite-d'] },
    { name: 'GRAINS DE SABLE', goal: 'SECOUEZ LES BARILLETS', need: 20, time: 60, scene: 'sable', lit: ['passe'], by: 'bouee' },
    { name: 'LES TIROIRS SECRETS', goal: 'ENFONCEZ LES GOUPILLES', need: 5, time: 60, scene: 'tiroirs', lit: ['goupille'], by: 'goupille' },
    { name: 'LA LETTRE SANS FIN', goal: 'SUIVEZ SA PLUME', need: 3, time: 60, scene: 'lettre', roam: true },
    { name: 'LE GRAND REMONTAGE', goal: 'TOUS LES ORGANES', need: 5, time: 75, scene: 'rouages', each: MAIN },
  ],
  intro: 'rouages', modeWon: 'MÉCANISME RÉPARÉ', captiveBack: 'COUP DE MARTEAU !', extraSub: 'L’HORLOGER VOUS EN DOIT UNE',
  up: ['orbite-g', 'orbite-d', 'passe'],
  labels: { escalier: ['L’ESCALIER', 200000], chaine: ['LA CHAÎNE', 250000], 'orbite-g': ['TOUR DE CADRAN', 150000], 'orbite-d': ['TOUR DE CADRAN', 150000], passe: ['LES BARILLETS', 100000], captif: ['LE MARTEAU', 200000], 'cible-g': ['LE REMONTOIR', 100000], coeur: ['LE CŒUR', 150000] },
  multis: {
    midi: { balls: 3, title: 'DOUZE COUPS !', sub: 'RAMPES ET TOURS : JACKPOT', scene: 'horloge', jack: ['escalier', 'chaine', 'orbite-g', 'orbite-d'], value: 1000000, step: 250000, superAfter: 4, superShot: 'coeur', superValue: 6000000, superSub: 'SUPER JACKPOT AU CŒUR', status: 'DOUZE COUPS : JACKPOTS' },
    carillon: { balls: 2, title: 'LE CARILLON', sub: 'LES CLOCHES SONNENT L’OR', scene: 'cloches', jack: ['cloche', 'chaine', 'captif'], value: 600000, step: 250000, status: 'CARILLON : CLOCHES ET CHAÎNE' },
  },
  ledger: { hole: 'coeur', big: 'midi', small: 'carillon', names: { missions: 'LES MISSIONS', grand: 'LE SUPER JACKPOT', petit: 'LE SECOND MULTIBILLE', jouet: 'L’AIGUILLE', adresse: 'L’ADRESSE', folie: 'LA GRANDE FOLIE' } },
  final: { name: 'L’AUTOMATE S’ÉVEILLE', sub: 'IL SE LÈVE. TOUS LES TIRS !', shot: 'coeur', scene: 'automate', balls: 4, lit: ['SES YEUX S’OUVRENT…', 'VISEZ LE CŒUR'], last: 'DONNEZ-LUI SON CŒUR !', win: 'IL VOUS SALUE', winSub: 'MAÎTRE HORLOGER ! 50 000 000', lost: ['LE RESSORT EST À BOUT…', 'RETOUR AU CŒUR'] },
};

/** Dans la descente (`nested`) : deux de ces cinq missions, puis le balancier. */
export const ACT = {
  balls: [37e6, 80e6], dare: 'coeur', need: 4, full: 15, guard: 8, main: MAIN, fall: 'TOMBEZ DANS L’HORLOGE', scene: 'horloge',
  missions: [
    { name: 'LE CARILLON', scene: 'cloches', steps: [
      { shots: ['escalier'], text: 'MONTEZ L’ESCALIER' }, { shots: ['cloche'], need: 2, text: 'FAITES SONNER LES CLOCHES', sub: 'AVEC LES BATTEURS DU HAUT' }, { shots: ['chaine'], text: 'REMONTEZ LA CHAÎNE' }] },
    { name: 'LES SOURIS MÉCANIQUES', scene: 'rouages', steps: [
      { shots: ['rouage'], need: 2, text: 'ENFONCEZ DEUX ROUAGES' }, { shots: ['proie'], need: 4, twist: 'proies', text: 'ATTRAPEZ LES SOURIS' }, { shots: ['captif'], text: 'UN COUP DE MARTEAU' }, { shots: ['coeur'], text: 'RENDEZ LA CLÉ AU CŒUR' }] },
    { name: 'LE TOUR DU CADRAN', scene: 'horloge', steps: [
      { shots: ['orbite-g', 'escalier', 'chaine', 'orbite-d'], order: true, text: 'DANS LE SENS DE L’HORLOGE' }, { shots: ['coeur'], text: 'L’HEURE SONNE AU CŒUR' }] },
    { name: 'LE CANON DE MIDI', scene: 'ressort', steps: [
      { shots: ['passe'], text: 'LE COULOIR DES BARILLETS' }, { shots: ['bouee'], need: 6, text: 'SECOUEZ LES BARILLETS' }, { shots: ['escalier', 'chaine', 'coeur', 'orbite-g', 'orbite-d'], need: 2, twist: 'canon', text: 'TIREZ AU CANON' }] },
    { name: 'L’HEURE JUSTE', scene: 'horloge', steps: [
      { shots: ['rouage'], need: 2, text: 'REMONTEZ L’AIGUILLE' }, { shots: ['aiguille'], need: 1, do: 'rouse', text: 'LÂCHEZ LA BILLE À L’HEURE DITE' }, { shots: ['coeur'], text: 'METTEZ LE CŒUR À L’HEURE' }] },
  ],
  boss: { name: 'LE BALANCIER', scene: 'balancier', steps: [
    { shots: ['goupille'], need: 3, do: 'guard', text: 'BLOQUEZ-LE : TROIS GOUPILLES' }, { shots: ['coeur'], own: true, text: 'LA VOIE DU CŒUR EST LIBRE' },
    { shots: ['escalier', 'chaine', 'orbite-g', 'orbite-d'], need: 5, do: 'wake', text: 'MIDI SONNE : JACKPOTS' }, { shots: ['coeur'], own: true, do: 'halt', text: 'ARRÊTEZ LE CŒUR !' }] },
  twists: { proies: ['LES SOURIS MÉCANIQUES', 'TOUCHEZ-EN TROIS'], canon: ['LE CANON DE MIDI', 'ENTREZ DANS LE CANON'], miroirs: ['LES TIROIRS SECRETS', 'TRAVERSEZ DEUX FOIS UN TIROIR'], colosse: ['LE SOLDAT DE PLOMB', 'FRAPPEZ-LE TROIS FOIS'] },
};

/** Le mécanisme propre à la table. */
export const ENGINE = { key: 'aiguille', name: 'L’AIGUILLE AIMANTÉE', sub: 'PASSEZ LA BILLE SUR LE CADRAN', arm: ['rouage'], need: 4, span: 22, won: 'HEURE JUSTE' };

export class Game extends WithFeat(WithEngine(ByMissions(Base, ACT), ENGINE), 'automate') {
  constructor(world) { super(world, RULES); }
  fresh() { this.shut(); Object.assign(this, { hour: 0, bells: new Set(), rung: [-9, -9, -9], stopped: 0, oil: 0, up: null, bow: 0, bankAt: { goupille: 0, rouage: 0 } }); }
  ready() {
    super.ready();
    this.table.well.since = 0;
    this.raiseBank('goupille');
    this.raiseBank('rouage');
    this.skill = { target: Math.floor(this.now * 7) % 4, until: Infinity };
  }
  add(points) { super.add(points); }

  event(e) {
    if (e.type === 'tic') return this.add(25000), this.sound('step', 2), true;
    if (e.type === 'drop') return this.pin(e), true;
    if (e.type === 'target' && e.name.startsWith('cloche')) return this.bell(e.shape, Number(e.name.at(-1)) - 1), true;
    if (e.type === 'hole') return this.heart(e.ball), true;
    if (e.type === 'bumper' && this.now < this.oil) this.add(75000);
    return false;
  }
  /** L'heure avance à chaque tir différent du précédent. */
  chain(name) {
    const other = name !== this.lastShot;
    super.chain(name);
    if (!this.nested && !this.multi && !this.mode?.final && other && ON_CLOCK.includes(name) && this.hour < 12) {
      this.hour = Math.min(12, this.hour + (this.combo > 2 ? 2 : 1));
      this.sound('lock', this.hour % 3);
      this.noon = this.hour === 12;
    }
  }
  /** Le balancier s'affole : il est midi. */
  wake() { this.begin('midi'); this.bow = this.now + 4; }
  guard() { this.raiseBank('goupille'); }
  /** Le balancier s'écarte pour le coup final. */
  halt() { this.stopped = this.now + 25; }
  special(name) {
    if (name === 'cible-g' && !this.nested && !this.mode && !this.multi) { do this.choice = (this.choice + 1) % RULES.modes.length; while (this.done.has(this.choice) && !this.ready4final); }
    if (!this.noon || this.multi) return false;
    this.noon = false;
    this.say('IL EST MIDI', 'LE CŒUR VA SONNER', 2.8, 'horloge');
    this.sound('ready');
    return true;
  }
  heart(b) {
    const { coeur } = this.table.hole;
    this.flash.set('coeur', this.now + 1);
    this.chain('coeur');
    if (this.multi || this.mode?.final ? this.pays('coeur') : false) return coeur.eject(b, 1.4);
    if (this.hour >= 12 && !this.multi && !this.mode?.final) {
      this.hour = 0;
      this.noon = false;
      this.begin('midi');
      this.bow = this.now + 4;
      return coeur.eject(b, 2.6);
    }
    if (this.progress('coeur')) return coeur.eject(b, 1.4);
    if (this.modeLit && !this.mode && !(this.multi && this.ready4final)) return this.startMode(), coeur.eject(b, 3);
    this.add(150000);
    this.say('LE CŒUR BAT', this.nested ? '' : `IL EST ${this.hour} H`, 1.6, 'horloge');
    coeur.eject(b, 1.1);
  }
  bell(s, i) {
    this.rung[i] = this.now;
    this.sound('step', i + 2);
    this.add(100000);
    if (this.multi) return void (this.inside('cloche', 0.3) || this.jackpot('cloche'));
    this.bells.add(i);
    if (this.bells.size < 3) return this.say(['DING', 'DONG', 'DANG'][i], `ENCORE ${3 - this.bells.size} CLOCHE${this.bells.size === 1 ? 'S' : ''}`, 1.4, 'cloches');
    this.bells.clear();
    if (this.nested) return this.add(1000000);
    if (this.mode?.final) return this.add(1000000);
    this.begin('carillon');
  }
  pin(e) {
    const bank = e.shape.bank;
    this.add(75000);
    this.sound('drop');
    if (bank === 'goupille') {
      this.progress('goupille');
      if (!allDown(this.bank(bank))) return;
      this.bankAt.goupille = this.now + 0.8;
      this.stopped = this.now + 18;
      this.say('BALANCIER BLOQUÉ', 'LA VOIE DU CŒUR EST LIBRE', 2.6, 'balancier');
      return this.sound('ready');
    }
    if (this.skill && e.shape.index === this.skill.target && this.now < this.skill.until) this.win('TIR D’ADRESSE', 1500000);
    this.skill = null;
    if (!allDown(this.bank(bank))) return;
    this.bankAt.rouage = this.now + 0.8;
    this.oil = Math.max(this.now, this.oil) + 25;
    this.say('UNE GOUTTE D’HUILE', 'BARILLETS ×4', 2.4, 'rouages');
    this.sound('fanfare', 0);
  }
  always(now) {
    const { bob, gear, hole } = this.table;
    bob.gain = this.over ? 1 : now < this.stopped || (this.nested && this.task.own) || hole.coeur.balls.length ? 0 : 1;
    gear.wanted = this.tilted ? 0 : this.over ? 1 : now < this.oil ? 14 : this.multi ? -9 : 3.5;
    if (this.over) return;
    for (const n of ['goupille', 'rouage']) if (this.bankAt[n] && now > this.bankAt[n]) (this.bankAt[n] = 0), this.raiseBank(n);
  }
  /** Le carillon se gagne à l'étage : la musique le sait. */
  get upstairs() { return this.playing.some((b) => !b.held && b.z > 0.085 && !b.track && b.y > 0.79 && b.y < 1.04 && b.x < 0.24); }
  place() { return this.open ? 'ouvert' : this.upstairs ? 'etage' : null; }
  where() { return this.upstairs ? 'À L’ÉTAGE : TROIS CLOCHES' : this.now < this.oil ? `HUILE · BARILLETS ×4 · ${Math.ceil(this.oil - this.now)} s` : this.hour ? `BILLE ${this.ball} · ${this.hour} H` : null; }
  wants(shot) {
    if (shot === 'coeur') return (this.hour >= 12 && !this.multi) || (this.modeLit && !this.mode) || !!this.multi?.super;
    if (shot === 'escalier' && !this.multi && this.bells.size) return true;
    return null;
  }
  lamp(name, n, blink) {
    if (name.startsWith('heure-')) { const h = Number(name.slice(6)); return this.multi?.kind === 'midi' ? (Math.floor(this.now * 14) % 12 === h - 1 ? 1 : 0.1) : this.hour >= 12 ? blink(3) : h <= this.hour ? 1 : 0.05; }
    if (name.startsWith('rouage-')) return this.bank('rouage')[n - 1].down ? 1 : this.skill?.target === n - 1 ? blink(6) : 0.07;
    if (name.startsWith('cloche-')) return this.bells.has(n - 1) || this.now < this.rung[n - 1] + 0.6 ? 1 : this.multi?.kind === 'carillon' ? blink(4) : 0.06;
    if (name === 'huile') return this.now < this.oil ? blink(4) : 0.05;
    if (name === 'blocage') return this.now < this.stopped ? blink(this.stopped - this.now < 4 ? 7 : 3) : 0.05;
    return 0.1;
  }
  mood(now) { const beat = Math.max(0, Math.sin(now * 5.2)) ** 6; return 0.8 + 0.5 * beat + (this.multi ? 0.5 : 0); }
}
