// Le Grand Automate : chaque tir avance l'heure ; à midi, le cœur sonne. Le carillon se joue à l'étage.
import { Game as Base, allDown } from '../../kit/game.js';
import { ByShots } from '../../kit/hatch.js';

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
  final: { name: 'L’AUTOMATE S’ÉVEILLE', sub: 'IL SE LÈVE. TOUS LES TIRS !', shot: 'coeur', scene: 'automate', balls: 4, lit: ['SES YEUX S’OUVRENT…', 'VISEZ LE CŒUR'], last: 'DONNEZ-LUI SON CŒUR !', win: 'IL VOUS SALUE', winSub: 'MAÎTRE HORLOGER ! 50 000 000', lost: ['LE RESSORT EST À BOUT…', 'RETOUR AU CŒUR'] },
};

/** Dans la descente (`nested`) : cinq globes orange, quatre quarts d'heure, et le cadran est ouvert. */
const HATCH = { need: 4, keys: MAIN, asks: 4, dark: ['cible-g', 'goupille', 'passe', 'captif', 'rouage'], choices: ['escalier', 'coeur', 'chaine'], to: 'leviathan', opens: 'UN QUART D’HEURE', what: 'GLOBES ORANGE', pick: 'UN GLOBE, UN BONUS', scene: 'horloge' };

export class Game extends ByShots(Base, HATCH) {
  constructor(world) { super(world, RULES); }
  fresh() { this.shut(); Object.assign(this, { hour: 0, bells: new Set(), rung: [-9, -9, -9], stopped: 0, oil: 0, up: null, bow: 0, bankAt: { goupille: 0, rouage: 0 } }); }
  ready() {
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
    if (!this.multi && !this.mode?.final && other && ON_CLOCK.includes(name) && this.hour < 12) {
      this.hour = Math.min(12, this.hour + (this.combo > 2 ? 2 : 1) * this.hits);
      this.sound('lock', this.hour % 3);
      this.noon = this.hour === 12;
    }
  }
  /** Bonus « dix heures » : deux tirs, et midi sonne. */
  aboard() { this.hour = 10; }
  special(name) {
    if (name === 'cible-g' && !this.mode && !this.multi) { do this.choice = (this.choice + 1) % RULES.modes.length; while (this.done.has(this.choice) && !this.ready4final); }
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
    if (this.jackpot('coeur') || this.final('coeur')) return coeur.eject(b, 1.4);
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
    this.say('LE CŒUR BAT', `IL EST ${this.hour} H`, 1.6, 'horloge');
    coeur.eject(b, 1.1);
  }
  bell(s, i) {
    this.rung[i] = this.now;
    this.sound('step', i + 2);
    this.add(100000);
    if (this.multi) return void (this.inside('cloche', 0.3) || this.jackpot('cloche'));
    this.bells.add(i);
    if (this.hits > 1) this.bells.add([0, 1, 2].find((k) => !this.bells.has(k)) ?? i);
    if (this.bells.size < 3) return this.say(['DING', 'DONG', 'DANG'][i], `ENCORE ${3 - this.bells.size} CLOCHE${this.bells.size === 1 ? 'S' : ''}`, 1.4, 'cloches');
    this.bells.clear();
    if (this.mode?.final) return this.add(1000000);
    this.begin('carillon');
  }
  pin(e) {
    const bank = e.shape.bank;
    this.add(75000);
    this.sound('drop');
    if (this.hits > 1) { const o = this.bank(bank).find((d) => !d.down); if (o) o.down = true; }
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
    bob.gain = this.over ? 1 : now < this.stopped || hole.coeur.balls.length ? 0 : 1;
    gear.wanted = this.tilted ? 0 : this.over ? 1 : now < this.oil ? 14 : this.multi ? -9 : 3.5;
    if (this.over) return;
    for (const n of ['goupille', 'rouage']) if (this.bankAt[n] && now > this.bankAt[n]) (this.bankAt[n] = 0), this.raiseBank(n);
  }
  /** Le carillon se gagne à l'étage : la musique le sait. */
  get upstairs() { return this.playing.some((b) => !b.held && b.z > 0.085 && !b.track && b.y > 0.79 && b.y < 1.04 && b.x < 0.24); }
  place() { return this.open ? 'ouvert' : this.upstairs ? 'etage' : null; }
  where() { return this.nested && (this.open || this.offer) ? (this.open ? 'TOMBEZ DANS L’HORLOGE' : 'CHOISISSEZ VOTRE BONUS') : this.upstairs ? 'À L’ÉTAGE : TROIS CLOCHES' : this.now < this.oil ? `HUILE · BARILLETS ×4 · ${Math.ceil(this.oil - this.now)} s` : this.nested ? `${this.left} GLOBES ORANGE${this.hour ? ` · ${this.hour} H` : ''}` : this.hour ? `BILLE ${this.ball} · ${this.hour} H` : null; }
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
