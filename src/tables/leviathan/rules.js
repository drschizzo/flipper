// Le Léviathan : missions, combat du kraken, amarrage au quai, plongée dans les Abysses, grue du port.
import { Game as Base, allDown, money } from '../../kit/game.js';
import { ByMissions } from '../../kit/act.js';
import { WithEngine } from '../../kit/engines.js';

const MAIN = ['orbite-g', 'machoire', 'cabine', 'abime', 'orbite-d'];
const modes = [
  { name: 'LE CÂBLE COUPÉ', goal: 'LES DEUX RAMPES', need: 4, time: 50, scene: 'cable', lit: ['machoire', 'abime'] },
  { name: 'LE PHARE AVEUGLE', goal: 'FAITES LE TOUR', need: 3, time: 50, scene: 'phare', lit: ['orbite-g', 'orbite-d'] },
  { name: 'THÉ DE CONTREBANDE', goal: 'HARPONNEZ LES CAISSES', need: 5, time: 55, scene: 'caisses', lit: [], by: 'harpon' },
  { name: 'TEMPÊTE EN VUE', goal: 'TOUCHEZ LES BOUÉES', need: 20, time: 60, scene: 'tempete', lit: ['passe'], by: 'bouee' },
  { name: 'LA BALEINE MÉLOMANE', goal: 'SUIVEZ SON CHANT', need: 3, time: 60, scene: 'baleine', roam: true },
  { name: "L'AMIRAL A LE MAL DE MER", goal: 'TOUS LES TIRS, VITE !', need: 5, time: 70, scene: 'amiral', each: MAIN },
];

export const RULES = {
  main: MAIN,
  modes,
  intro: 'sousmarin',
  modeWon: 'EXPÉDITION RÉUSSIE',
  captiveBack: 'CLOCHE DE PLONGÉE',
  extraSub: 'LE PORT VOUS SALUE',
  up: ['orbite-g', 'orbite-d', 'passe'],
  labels: { machoire: ['LA MÂCHOIRE', 250000], abime: ["L'ABÎME", 250000], 'orbite-g': ['TOUR DU PHARE', 150000], 'orbite-d': ['TOUR DU PHARE', 150000], passe: ['LE BANC AUX BOUÉES', 100000], 'cible-d': ['VIGIE', 100000], captif: ['BILLE CAPTIVE', 200000], cabine: ['CABINE', 100000] },
  multis: {
    plongee: { balls: 3, title: 'PLONGÉE ! PLONGÉE !', sub: 'RAMPES ET TOURS : JACKPOT', scene: 'plongee', jack: ['machoire', 'abime', 'orbite-g', 'orbite-d'], value: 1000000, step: 250000, superAfter: 4, superShot: 'cabine', superValue: 5000000, superSub: 'SUPER JACKPOT À LA CABINE', status: 'PLONGÉE : JACKPOTS' },
    kraken: { balls: 3, title: 'COMBAT DU KRAKEN', sub: 'CHAQUE TENTACULE : JACKPOT', scene: 'kraken', status: 'COMBAT DU KRAKEN', music: 'kraken' },
    tresor: { balls: 2, title: 'LE TRÉSOR', sub: 'PIÈCES D’OR AUX RAMPES', scene: 'tresor', jack: ['machoire', 'abime', 'captif'], value: 750000, step: 500000, status: 'PIÈCES D’OR AUX RAMPES' },
  },
  ledger: { hole: 'cabine', big: 'plongee', small: 'kraken', names: { missions: 'LES MISSIONS', grand: 'LE SUPER JACKPOT', petit: 'LE SECOND MULTIBILLE', jouet: 'L’ÉCLUSE', adresse: 'L’ADRESSE', folie: 'LA GRANDE FOLIE' } },
  final: { name: 'LE RÉVEIL DU LÉVIATHAN', sub: 'IL EST LÀ. TOUS LES TIRS !', shot: 'kraken', scene: 'kraken', balls: 4, lit: ['IL SE RÉVEILLE…', 'ENTREZ DANS LA CABINE'], last: 'VISEZ LA GUEULE !', win: 'LE LÉVIATHAN SALUE', winSub: 'CAPITAINE ! 50 000 000', lost: ['IL SE RENDORT…', 'RETOUR À LA CABINE'] },
};

/** Dans la descente (`nested`) : deux de ces cinq missions, puis le kraken. */
export const ACT = {
  balls: [42e6, 92e6], dare: 'cabine', need: 5, full: 21, guard: 7, main: MAIN, choices: ['machoire', 'cabine', 'abime'], pick: 'UN TIR, UN BONUS', fall: 'TOMBEZ DANS LE HUBLOT', scene: 'plongee',
  arrows: { kraken: ['tentacule', 'gueule'] },
  missions: [
    { name: 'TEMPÊTE EN VUE', scene: 'tempete', steps: [
      { shots: ['cible-d'], text: 'PRÉVENEZ LA VIGIE' }, { shots: ['machoire', 'abime'], twist: 'tempete', text: 'LES DEUX RAMPES, DANS LA TEMPÊTE' }, { shots: ['orbite-g', 'orbite-d'], need: 2, text: 'RALLIEZ LE PHARE' }] },
    { name: 'LES ABYSSES', scene: 'plongee', steps: [
      { shots: ['harpon'], need: 3, text: 'LANCEZ LES TROIS HARPONS' }, { shots: ['cabine'], own: true, do: 'hatchOpen', text: 'PLONGEZ PAR LA CABINE' }, { shots: ['perle'], need: 2, own: true, deep: true, text: 'RAMASSEZ DEUX PERLES' }, { shots: ['machoire'], text: 'RAPPORTEZ-LES PAR LA MÂCHOIRE' }] },
    { name: 'LES CRABES', scene: 'caisses', steps: [
      { shots: ['passe'], text: 'SECOUEZ LE BANC AUX BOUÉES' }, { shots: ['proie'], need: 5, twist: 'proies', text: 'CHASSEZ LES CRABES' }, { shots: ['captif'], text: 'SONNEZ LA CLOCHE DE PLONGÉE' }, { shots: ['cabine'], text: 'FAITES VOTRE RAPPORT' }] },
    { name: 'LE CÂBLE COUPÉ', scene: 'cable', steps: [
      { shots: ['tourniquet'], need: 10, text: 'DÉROULEZ LE CÂBLE' }, { shots: ['machoire', 'orbite-d', 'abime'], order: true, text: 'RACCORDEZ-LE DANS L’ORDRE' }, { shots: ['cabine'], text: 'APPELEZ LA SURFACE' }] },
    { name: 'L’ÉCLUSE', scene: 'plongee', steps: [
      { shots: ['harpon'], need: 2, text: 'DEUX HARPONS : ARMEZ LES VANNES' }, { shots: ['ecluse'], need: 1, do: 'rouse', text: 'REMPLISSEZ L’ÉCLUSE, PUIS VERSEZ', sub: 'ORBITE GAUCHE, BATTEUR DROIT' }, { shots: ['machoire', 'abime'], need: 1, text: 'SORTEZ PAR UNE RAMPE' }] },
  ],
  boss: { name: 'LE KRAKEN', scene: 'kraken', steps: [
    { shots: ['tentacule'], need: 3, do: 'guard', text: 'FRAPPEZ SES TENTACULES' }, { shots: ['gueule'], own: true, do: 'gape', text: 'SA GUEULE EST OUVERTE' },
    { shots: ['machoire', 'abime', 'orbite-g', 'orbite-d', 'tentacule'], need: 6, do: 'wake', text: 'IL ENRAGE : JACKPOTS' }, { shots: ['gueule'], own: true, do: 'gape', text: 'ACHEVEZ-LE : LA GUEULE !' }] },
  twists: { proies: ['LES CRABES', 'TOUCHEZ-EN TROIS'], tempete: ['TEMPÊTE !', 'DEUX GRANDS TIRS MALGRÉ LE ROULIS'], griffe: ['UN TENTACULE VOUS GUETTE', 'ARRACHEZ-LUI LA BILLE'], colosse: ['LE SCAPHANDRIER', 'FRAPPEZ-LE TROIS FOIS'] },
};

/** Le mécanisme propre à la table. */
export const ENGINE = { key: 'ecluse', name: 'L’ÉCLUSE', sub: 'ENTREZ PAR L’ORBITE GAUCHE', arm: ['harpon'], need: 3, span: 30, avoid: ['orbite-g'], won: 'ÉCLUSE DÉVERSÉE' };

export class Game extends WithEngine(ByMissions(Base, ACT), ENGINE) {
  constructor(world) { super(world, RULES); }
  fresh() {
    this.shut();
    Object.assign(this, { lockLit: false, locks: 0, rampHits: 0, fight: 0, lives: [1, 1, 1], jackpots: 0, abyssLit: false, inAbyss: false, treasures: 0, gateUntil: 0, dropsAt: 0 });
    this.table.ramps.abime.route = 0;
    this.table.ramps.quai.gate.closed = true;
    this.table.crane.balls = [];
  }
  ready() {
    super.ready();
    this.table.well.since = 0;
    this.raise();
    this.raiseBank('harpon');
    this.skill = { target: Math.floor(this.now * 7) % 3, until: Infinity };
  }
  raise() { this.table.tentacles.forEach((t, i) => (t.wanted = this.lives[i] > 0 ? 1 : 0)); }
  letGo(h, b) { h.eject(b, 0.8); }
  /** Des profondeurs jusqu'à la gueule du kraken, qui la recrache. */
  spit(b, time = 0.9) {
    const { gueule, arrivee } = this.table.hole;
    arrivee.send(b, gueule, time, 0.4);
  }
  dive(b) {
    const { cabine, arrivee } = this.table.hole;
    cabine.send(b, arrivee, 1.2, 0.5);
    this.inAbyss = true;
    this.abyssLit = false;
    this.raiseBank('harpon');
    for (const p of this.table.pearls) p.down = false;
    this.table.door.wanted = 0;
    this.say('LES ABYSSES', 'TROIS PERLES OUVRENT LE COFFRE', 3.5, 'plongee');
    this.sound('dive');
  }
  special(name) {
    if (name === 'kraken') return false;
    if (name === 'cible-d' && !this.nested && !this.mode && !this.multi) this.choice = (this.choice + 1) % RULES.modes.length;
    if ((name === 'abime' || name === 'machoire') && !this.mode?.final && !this.modeShots().includes(name)) return this.rampForLock();
    return false;
  }
  rampForLock() {
    if (this.nested || this.multi || this.lockLit || this.locks >= 3) return false;
    if (++this.rampHits < 2 + Math.min(2, this.locks)) return false;
    this.rampHits = 0;
    this.lockLit = true;
    this.table.ramps.abime.route = 1;
    this.say('LE SOUS-MARIN ATTEND', "AMARREZ À L'ABÎME", 2.5, 'sousmarin');
    this.sound('ready');
    return true;
  }
  lock(b) {
    b.locked = true;
    this.locks++;
    this.lockLit = false;
    this.table.ramps.abime.route = 0;
    this.add(500000);
    if (this.locks < 3) {
      this.say(`BILLE AMARRÉE ${this.locks}`, `ENCORE ${3 - this.locks} POUR PLONGER`, 2.8, 'sousmarin');
      this.sound('lock', this.locks);
      if (!this.playing.length && !this.queue.length) this.serve(true);
      return;
    }
    // Trois à quai : le verrou s'ouvre, elles tombent l'une après l'autre dans l'orbite.
    this.locks = 0;
    for (const o of this.world.balls) o.locked = false;
    this.table.ramps.quai.gate.closed = false;
    this.gateUntil = this.now + 3;
    this.begin('plongee');
  }

  jackpot(name) {
    if (this.multi?.kind === 'kraken') return false;
    return super.jackpot(name);
  }

  // ── Combat du kraken
  tentacle(e) {
    const i = e.index;
    if (this.lives[i] <= 0) return;
    this.lives[i] = Math.max(0, this.lives[i] - 1);
    this.add(150000);
    this.sound('groan', i);
    this.anger = this.now + 0.8;
    if (this.multi?.kind === 'kraken') this.win('JACKPOT', 1000000 * (1 + this.jackpots), null, 'kraken');
    if (this.lives[i] <= 0) this.table.tentacles[i].wanted = 0;
    const left = this.lives.reduce((a, b) => a + b, 0);
    if (left) return void (!this.nested && this.multi?.kind !== 'kraken' && this.say('TOUCHÉ !', left > 1 ? `ENCORE ${left} COUPS` : 'ENCORE UN COUP', 1.6, 'kraken'));
    if (this.nested) { if (this.phase === 2 && this.multi) this.after(1.5, () => this.phase === 2 && !this.task.own && ((this.lives = [1, 1, 1]), this.raise())); return; }
    this.say('LA GUEULE EST OUVERTE', 'PLONGEZ-Y LA BILLE', 3, 'kraken');
    this.sound('ready');
  }
  get mouth() { return this.lives.every((v) => v <= 0); }
  maw(b) {
    const { gueule } = this.table.hole;
    let wait = 1.2;
    if (!this.final('kraken')) {
      if (this.mode?.final) this.add(500000);
      else if (this.multi?.kind === 'kraken') {
        this.jackpots++;
        if (this.jackpots >= 3) {
          this.win('KRAKEN VAINCU', 15000000, 'IL VOUS TIRE SON CHAPEAU', 'jackpot');
          this.jackpots = 0;
          this.extraLit = true;
        } else this.win('SUPER JACKPOT', 4000000 * this.jackpots, null, 'kraken');
        wait = 2;
      } else if (!this.nested && !this.multi && this.mouth) {
        this.fight++;
        this.jackpots = 0;
        this.begin('kraken');
        wait = 2.6;
      } else this.add(250000);
    }
    this.rearm();
    gueule.eject(b, wait);
  }
  /** Les tentacules reviennent, plus coriaces à chaque combat gagné. */
  rearm() {
    if (this.nested) return void (!this.multi && (this.lives = this.task.shots.includes('tentacule') ? [1, 1, 1] : [0, 0, 0], this.raise()));
    const n = this.multi ? 1 : Math.min(3, 1 + this.fight);
    this.lives = [n, n, n];
    this.raise();
  }

  cabin(b) {
    const { cabine } = this.table.hole;
    this.flash.set('cabine', this.now + 1);
    this.chain('cabine');
    if (this.abyssLit && !this.inAbyss) return this.dive(b);
    if (this.pays('cabine')) return cabine.eject(b, 1.4);
    if (this.modeLit && !this.mode && !(this.multi && this.ready4final)) {
      this.startMode();
      return cabine.eject(b, 3);
    }
    this.add(100000);
    this.say('CABINE', 'LE CAPITAINE EST SORTI', 1.4);
    cabine.eject(b, 1);
  }
  shotQuiet(name) {
    this.combo = this.now < this.comboUntil && name !== this.lastShot ? Math.min(7, this.combo + 1) : 1;
    this.comboUntil = this.now + 7;
    this.lastShot = name;
    this.bonus++;
  }

  tilts() { super.tilts(); this.table.tentacles.forEach((t) => (t.wanted = 0)); }
  modeBegins(e) { if (e.by === 'harpon') this.raiseBank('harpon'); }
  finalBegins() {
    this.lives = [1, 1, 1];
    this.raise();
  }

  event(e) {
    if (e.type === 'drop') return this.drop(e), true;
    if (e.type === 'tentacle') return this.tentacle(e), true;
    if (e.type === 'hole') return (e.name === 'cabine' ? this.cabin(e.ball) : e.name === 'gueule' ? this.maw(e.ball) : 0), true;
    return e.type === 'sensor' && this.passage(e);
  }
  /** Le kraken enrage : trois billes contre lui, et l'aimant du gardien. */
  wake() { this.begin('kraken'); this.lives = [1, 1, 1]; this.raise(); }
  guard() { this.fight = 0; this.lives = [1, 1, 1]; this.raise(); }
  /** Plus rien ne barre sa gueule. */
  gape() { this.lives = [0, 0, 0]; this.raise(); }
  /** La cabine mène aux Abysses. */
  hatchOpen() { this.abyssLit = !this.inAbyss; if (this.inAbyss) this.hit('cabine', null, true); }
  /** Remonté sans ses perles : il faut replonger. */
  tick(now) {
    super.tick(now);
    if (this.nested && !this.offer && !this.open && this.task.deep && !this.inAbyss) { this.step--; this.begins(true); this.say('ENCORE UNE PLONGÉE', this.task.text, 2.4); }
  }
  drop(e) {
    this.add(75000);
    this.sound('drop');
    if (e.name.startsWith('perle')) {
      if (allDown(this.table.pearls)) {
        this.table.door.wanted = 1;
        this.say('LE COFFRE S’OUVRE', 'VITE, ENTREZ-Y', 3, 'tresor');
        this.sound('ready');
      } else this.say('UNE PERLE', money(75000), 1.2, 'tresor');
      return;
    }
    if (this.skill && Number(e.name.at(-1)) - 1 === this.skill.target && this.now < this.skill.until) this.win('TIR D’ADRESSE', 1500000);
    this.skill = null;
    this.progress('harpon');
    if (!allDown(this.table.drops)) return;
    this.dropsAt = this.now + 0.7;
    if (!this.nested && !this.abyssLit && !this.inAbyss) {
      this.abyssLit = true;
      this.say('TROIS HARPONS', 'LA CABINE MÈNE AUX ABYSSES', 2.6, 'plongee');
      this.sound('ready');
    }
  }
  passage(e) {
    const n = e.name, b = e.ball, now = this.now;
    if (n === 'quai') { if (this.lockLit && !b.locked) this.lock(b); return true; }
    if (n === 'gardien') {
      // L'aimant retient la bille un instant pendant le combat.
      if ((this.multi?.kind === 'kraken' || this.mode?.final) && now > this.magnetOff + 6 && b.speed < 2.4) {
        this.magnetOff = now + 0.9;
        this.table.magnets[0].power = 1;
        this.sound('magnet');
      }
      return true;
    }
    if (n === 'coffre') {
      if (!this.inAbyss || this.table.door.open < 0.5) return true;
      this.inAbyss = false;
      this.treasures++;
      this.win('LE TRÉSOR', 5000000 * this.treasures, 'LA GRUE LE REMONTE', 'tresor');
      this.table.door.wanted = 0;
      this.table.crane.take(b);
      if (this.treasures === 2) this.extraLit = true;
      if (!this.multi && !this.nested) this.begin('tresor');
      return true;
    }
    if (n === 'fond') {
      this.inAbyss = false;
      this.table.door.wanted = 0;
      // Une perle au moins : la grue vous repêche. Sinon, le kraken recrache la bille.
      if (this.table.pearls.some((p) => p.down)) (this.say('LA GRUE', 'VOUS REPÊCHE', 2.4, 'sousmarin'), this.table.crane.take(b));
      else (this.say('REMONTÉE', 'LE KRAKEN VOUS RECRACHE', 2, 'plongee'), this.spit(b));
      return true;
    }
    return false;
  }
  always(now) {
    if (this.gateUntil && now > this.gateUntil) (this.table.ramps.quai.gate.closed = true), (this.gateUntil = 0);
    if (this.dropsAt && now > this.dropsAt) (this.dropsAt = 0), this.raiseBank('harpon');
    // Rien ne se dresse devant la gueule quand elle recrache.
    if (!this.over && !this.tilted) this.table.tentacles.forEach((t, i) => (t.wanted = this.lives[i] > 0 && !this.table.hole.gueule.balls.length ? 1 : 0));
  }
  gone(b) { if (b.deep) this.inAbyss = false; }
  calmed() { this.rearm(); }
  away() { return this.inAbyss; }
  place() { return this.open ? 'ouvert' : this.inAbyss ? 'abysses' : null; }
  where() {
    return this.inAbyss ? 'LES ABYSSES' : null;
  }

  wants(shot) {
    const m = this.multi;
    if (shot === 'kraken') return m?.kind === 'kraken' || this.mouth;
    if (shot === 'cabine') return this.abyssLit || (this.modeLit && !this.mode) || !!m?.super;
    if (shot === 'abime' && this.lockLit) return true;
    return null;
  }
  lamp(name, n, blink) {
    if (name.startsWith('tentacule-')) return this.lives[n - 1] > 0 ? blink(1.4 + n * 0.1, 0.6) : 1;
    if (name.startsWith('harpon-')) return this.table.drops[n - 1].down ? 1 : this.skill?.target === n - 1 ? blink(6) : this.mode?.by === 'harpon' ? blink(2.6) : 0.06;
    if (name.startsWith('quai-')) return n <= this.locks ? 1 : n === this.locks + 1 && this.lockLit ? blink(3) : 0.05;
    if (name === 'plongee') return this.abyssLit ? blink(3) : 0.05;
    return 0.1;
  }
  /** Lueur des abysses (groupe de lumière 3). */
  mood(now) {
    return 0.75 + 0.2 * Math.sin(now * 2.1) + (this.table.tentacles.some((s) => s.cool > 0) ? 1.4 : 0) + (this.multi?.kind === 'kraken' ? 0.5 : 0) + (this.inAbyss ? 0.35 : 0);
  }
}
