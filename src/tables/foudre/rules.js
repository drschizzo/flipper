// La Créature : les rampes chargent les bobines, le levier ouvre l'allée, la table hisse la bille dans l'orage, la crypte donne les missions.
import { Game as Base, allDown, money } from '../../kit/game.js';
import { ByMissions } from '../../kit/act.js';
import { WithEngine } from '../../kit/engines.js';

const MAIN = ['orbite-g', 'jacob', 'table', 'paratonnerre', 'orbite-d'];
export const RULES = {
  main: MAIN,
  modes: [
    { name: 'LE CIMETIÈRE', goal: 'TOURS ET LABORATOIRE', need: 4, time: 55, scene: 'tombes', lit: ['orbite-g', 'orbite-d', 'labo'] },
    { name: 'DES PIÈCES DÉTACHÉES', goal: 'ABATTEZ LES ORGANES', need: 5, time: 55, scene: 'organes', lit: ['organe'] },
    { name: 'LE CERF-VOLANT', goal: 'DÉROULEZ LE FIL', need: 25, time: 60, scene: 'eclair', lit: ['orbite-d'], by: 'tourniquet' },
    { name: 'LA FIANCÉE', goal: 'LES DEUX BOBINES', need: 4, time: 55, scene: 'fiancee', lit: ['jacob', 'paratonnerre'] },
    { name: 'LA POURSUITE SUR LA GLACE', goal: 'SUIVEZ SES TRACES', need: 3, time: 60, scene: 'glace', roam: true },
    { name: 'LA FOULE ET LES TORCHES', goal: 'TENEZ TOUTES LES PORTES', need: 5, time: 80, scene: 'foule', each: MAIN },
  ],
  intro: 'eclair', modeWon: 'L’EXPÉRIENCE RÉUSSIT', captiveBack: 'IL BAT !', extraSub: 'UNE SECONDE VIE',
  up: ['orbite-g', 'orbite-d', 'labo'],
  labels: { 'orbite-g': ['LA RONDE DE NUIT', 150000], labo: ['LES BOCAUX', 150000], jacob: ['L’ÉCHELLE DE JACOB', 250000], levier: ['LE LEVIER', 100000], table: ['LA TABLE', 250000], paratonnerre: ['LE PARATONNERRE', 250000], crypte: ['LA CRYPTE', 100000], captif: ['LE CŒUR', 150000], organe: ['UN ORGANE', 75000], 'orbite-d': ['LE FIL DU CERF-VOLANT', 150000] },
  multis: {
    vie: { balls: 3, title: 'IL VIT !', sub: 'TROIS BILLES : JACKPOTS', scene: 'creature', jack: ['jacob', 'paratonnerre', 'orbite-g', 'orbite-d'], value: 1200000, step: 300000, superAfter: 4, superShot: 'table', superValue: 6000000, superSub: 'SUPER JACKPOT SUR LA TABLE', status: 'IL VIT : JACKPOTS' },
    fiancee: { balls: 2, title: 'LA FIANCÉE', sub: 'ORGANES, CŒUR, BOCAUX', scene: 'fiancee', jack: ['organe', 'captif', 'labo'], value: 600000, step: 200000, superAfter: 5, superShot: 'crypte', superValue: 5000000, superSub: 'SUPER JACKPOT À LA CRYPTE', status: 'LA FIANCÉE : JACKPOTS' },
  },
  ledger: { hole: 'crypte', big: 'vie', small: 'fiancee', names: { missions: 'LES EXPÉRIENCES', grand: 'LE SUPER JACKPOT', petit: 'LA FIANCÉE', jouet: 'L’ORAGE', adresse: 'L’ADRESSE', folie: 'LA GRANDE FOLIE' } },
  final: { name: 'LA BANQUISE', sub: 'IL VOUS ATTEND AU PÔLE', shot: 'table', scene: 'glace', balls: 4, lit: ['UNE LETTRE DU PÔLE…', 'DESCENDEZ À LA CRYPTE'], last: 'SUR LA TABLE, UNE DERNIÈRE FOIS', win: 'IL PARDONNE', winSub: 'PERDU DANS LA NUIT : 50 000 000', lost: ['LA GLACE SE REFERME…', 'RETOUR À LA CRYPTE'] },
};

/** Dans la descente (`nested`) : deux de ces cinq missions, puis la Créature. */
export const ACT = {
  balls: [56e6, 122e6], dare: 'table', need: 6, full: 48, guard: 4, main: MAIN, choices: ['jacob', 'table', 'paratonnerre'], pick: 'UN TIR, UN BONUS', fall: 'LE SOL S’OUVRE', scene: 'eclair',
  missions: [
    { name: 'LE CIMETIÈRE', scene: 'tombes', steps: [
      { shots: ['crypte'], text: 'OUVREZ LA CRYPTE' }, { shots: ['proie'], need: 4, twist: 'proies', text: 'CHASSEZ LES CORBEAUX' }, { shots: ['orbite-g', 'orbite-d'], need: 2, text: 'FUYEZ LE GUET : DEUX TOURS' }] },
    { name: 'DES PIÈCES DÉTACHÉES', scene: 'organes', steps: [
      { shots: ['organe'], need: 3, text: 'CHOISISSEZ TROIS ORGANES' }, { shots: ['captif'], text: 'LE CŒUR BAT ENCORE', sub: 'FRAPPEZ LE BOCAL DE DROITE' }, { shots: ['crypte'], text: 'RECOUSEZ LE TOUT À LA CRYPTE' }] },
    { name: 'L’ORAGE', scene: 'eclair', steps: [
      { shots: ['tourniquet'], need: 12, text: 'LÂCHEZ LE CERF-VOLANT', sub: 'LE TOURNIQUET DE DROITE' }, { shots: ['jacob', 'paratonnerre'], order: false, text: 'CHARGEZ LES DEUX BOBINES' }, { shots: ['orage'], need: 1, do: 'storm', text: 'SUR LA TABLE ! UN BATTEUR APPELLE LA FOUDRE' }] },
    { name: 'LA FIANCÉE', scene: 'fiancee', steps: [
      { shots: ['labo'], text: 'FOUILLEZ LES BOCAUX' }, { shots: ['levier'], do: 'shutKnife', text: 'ABATTEZ LE LEVIER' }, { shots: ['jacob', 'paratonnerre'], need: 3, text: 'DONNEZ TOUT LE COURANT' }] },
    { name: 'LA POURSUITE SUR LA GLACE', scene: 'glace', steps: [
      { shots: ['orbite-g', 'orbite-d'], need: 2, twist: 'tempete', text: 'SUIVEZ SES TRACES DANS LA NEIGE' }, { shots: ['jacob', 'paratonnerre'], need: 2, time: 45, text: 'LA GLACE CÈDE : DEUX RAMPES' }, { shots: ['captif'], text: 'SON CŒUR, ENFIN' }] },
  ],
  boss: { name: 'LA CRÉATURE', scene: 'creature', steps: [
    { shots: ['levier'], do: 'shutKnife', text: 'RALLUMEZ LE LABORATOIRE' }, { shots: ['jacob', 'paratonnerre'], need: 3, text: 'CHARGEZ LES BOBINES À BLOC' },
    { shots: ['orbite-g', 'orbite-d', 'labo', 'crypte'], need: 2, do: 'rage', text: 'IL SE LÈVE : TENEZ-LE À DISTANCE' }, { shots: ['table'], own: true, do: 'openKnife', text: 'RENDEZ-LUI LA FOUDRE' }] },
  twists: { proies: ['LES CORBEAUX', 'TOUCHEZ-EN TROIS'], tempete: ['LA TEMPÊTE', 'DEUX GRANDS TIRS'], griffe: ['LA MAIN SANS MAÎTRE', 'LAISSEZ-LA VOUS PRENDRE'], colosse: ['LA CRÉATURE', 'FRAPPEZ-LA TROIS FOIS'] },
  lessons: [
    { name: 'L’ÉCHELLE DE JACOB', text: 'Montez la rampe de gauche jusqu’en haut.', steps: [{ shots: ['jacob'], need: 2, text: 'L’ÉCHELLE DE JACOB' }] },
    { name: 'LE PARATONNERRE', text: 'Montez la rampe de droite, la plus haute : tirez fort.', steps: [{ shots: ['paratonnerre'], need: 2, text: 'LE PARATONNERRE' }] },
    { name: 'LE LEVIER, PUIS LA TABLE', text: 'Abattez le levier, puis couchez la bille sur la table, sans la perdre.', same: true, steps: [{ shots: ['levier'], do: 'shutKnife', text: 'LE LEVIER' }, { shots: ['table'], do: 'openKnife', text: 'LA TABLE' }] },
    { mission: 2, text: 'Une mission entière : le cerf-volant, les bobines, puis la foudre au bon moment.' },
    { boss: true, text: 'Battez la Créature en trois billes.' },
  ],
};
export const ENGINE = { key: 'orage', name: 'L’ORAGE EST LÀ', sub: 'COUCHEZ LA BILLE SUR LA TABLE', arm: ['captif', 'labo', 'organe'], need: 4, span: 28, avoid: ['levier', 'crypte'], won: 'FOUDROYÉ' };
export const NOTICE = {
  lead: 'Ingolstadt, 1818. Les rampes chargent deux bobines, un levier ouvre l’allée, la table hisse la bille dans l’orage. La crypte donne les missions.',
  multis: {
    vie: ['table', 'Chaque rampe charge une bobine : deux montées de chaque côté, puis trois. Les deux pleines, abattez le levier et couchez la bille sur la table : la foudre en fait trois.'],
    fiancee: ['labo', 'Abattez les trois organes, puis montez le couloir des bocaux.'],
  },
  engine: ['orage', 'Quatre coups aux organes, au cœur ou au couloir des bocaux l’appellent, et le levier s’abat seul. La bille couchée monte dans l’orage : le ciel se charge et se décharge. Appuyez sur un batteur quand l’éclair est au plus fort. De 2 à 10 millions.'],
  more: [
    ['levier', 'Le grand levier', 'Il barre l’allée de la table. Un coup l’abat ; il se relève quand la table a rendu la bille.'],
    ['aimant', 'L’aimant à arc', 'Six bocaux frappés le mettent sous tension : il attrape la bille devant l’allée. Un batteur coupe le courant, et elle part tout droit.'],
    ['organe', 'Les trois organes', 'Le cerveau, la main, l’œil. Complets, ils ouvrent la fiancée, au couloir des bocaux.'],
    ['captif', 'Le cœur dans son bocal', 'Il bat plus vite à chaque coup. À 120, tout compte double pendant 20 s.'],
  ],
};
const SAID = ['« J’AI VU SON ŒIL S’OUVRIR »', '« UNE NUIT DE NOVEMBRE… »', '« QUI ÉTAIS-JE ? »', '« MAUDIT CRÉATEUR ! »'];

export class Game extends WithEngine(ByMissions(Base, ACT), ENGINE) {
  constructor(world) { super(world, RULES); }
  fresh() {
    Object.assign(this, { coils: { g: 0, d: 0 }, lockLit: false, lives: 0, bride: false, jars: 0, pulse_: 60, wild: 0, bankAt: 0, keepOpen: false, fury: 0, said: 0, zapAt: -9, ups_: [] });
    this.shut();
    this.table.field.clear();
    this.table.knife.closed = true;
  }
  ready() {
    super.ready();
    this.table.well.since = 0;
    this.raiseBank('organe');
    this.table.knife.closed = !this.keepOpen;
    this.skill = { target: Math.floor(this.now * 7) % 3, until: Infinity };
  }
  add(points) { super.add(points * (this.now < this.wild ? 2 : 1)); }
  /** Ce qu'il faut à chaque bobine. */
  get full_() { return 2 + Math.min(1, this.lives); }

  event(e) {
    if (e.type === 'drop') return this.organ(e), true;
    if (e.type === 'hole') return this.crypt(e), true;
    if (e.type === 'bumper') this.jar();
    if (e.type !== 'mec') return false;
    if (e.name === 'levier') { this.zapAt = this.now; this.shot('levier'); }
    if (e.name === 'allonge') this.laid(e.ball);
    if (e.name === 'foudre') this.struck(e);
    if (e.name === 'rendue') { this.protect(); this.after(0.8, () => this.latch()); }
    if (e.name === 'arc') { this.protect(); this.say('L’ARC VOUS TIENT', 'UN BATTEUR COUPE LE COURANT', 2.6, null); this.sound('magnet'); }
    if (e.name === 'coupure') this.sound('shot', 2);
    return true;
  }
  /** Le levier se relève, sauf si la table reste demandée. */
  latch() { if (!this.keepOpen && !this.lockLit && !this.gear_.on && !(this.multi?.super && this.multi.superShot === 'table') && !this.mode?.final) this.table.knife.closed = true; }
  shutKnife() { this.keepOpen = false; this.table.knife.closed = true; }
  openKnife() { this.keepOpen = true; this.table.knife.closed = false; }
  storm() { this.openKnife(); this.rouse(); }
  rage() { this.fury = this.now + 60; }
  begins(late) { if (!['openKnife', 'storm'].includes(this.task.do)) this.keepOpen = false; super.begins(late); }

  special(name) {
    if (this.nested) return false;
    const side = { jacob: 'g', paratonnerre: 'd' }[name];
    if (side && !this.multi && !this.lockLit && !this.modeShots().includes(name)) {
      const k = this.full_, c = this.coils;
      if (c[side] >= k) return false;
      c[side]++;
      this.zapAt = this.now;
      if (c.g >= k && c.d >= k) {
        this.lockLit = true;
        this.table.knife.closed = false;
        this.say('LES BOBINES SONT PLEINES', 'COUCHEZ LA BILLE SUR LA TABLE', 3, 'eclair');
        this.sound('ready');
      } else this.say(side === 'g' ? 'BOBINE GAUCHE' : 'BOBINE DROITE', c[side] >= k ? 'PLEINE ! À L’AUTRE' : `ENCORE ${k - c[side]}`, 2, 'eclair'), this.sound('step', c.g + c.d);
      return true;
    }
    if (name === 'labo' && this.bride && !this.multi && !this.mode?.final) {
      this.bride = false;
      this.begin('fiancee');
      return true;
    }
    if (name === 'captif') this.beat();
    return false;
  }
  /** Le cœur : chaque coup l'emballe. */
  beat() {
    if (this.now < this.wild) return;
    this.pulse_ += 15;
    if (this.pulse_ < 120) return;
    this.pulse_ = 60;
    this.wild = this.now + 20;
    this.after(1.2, () => { this.say('TACHYCARDIE', 'TOUT COMPTE DOUBLE', 2.6, 'organes'); this.sound('fanfare', 0); });
  }
  /** La bille est couchée sur la table. */
  laid(b) {
    this.keepOpen = this.nested && this.keepOpen;
    this.protect();
    this.chain('table');
    this.flash.set('table', this.now + 1);
    this.sound('shot', this.combo);
    if (this.table.engine.manual) return this.say('ELLE MONTE…', 'FRAPPEZ QUAND LE CIEL EST BLANC', 4.5, 'eclair');
    if (this.lockLit && !this.multi && !this.mode?.final) return this.say('ELLE MONTE…', 'RETENEZ VOTRE SOUFFLE', 2.6, 'eclair');
    if (this.pays('table')) return;
    this.add(250000 * this.combo);
    if (!this.nested) this.say('LA TABLE MONTE', 'LES RAMPES CHARGENT LES BOBINES', 2, 'eclair');
    void b;
  }
  struck(e) {
    this.zapAt = this.now;
    this.burst = this.now + 0.7;
    this.sound('groan', 2);
    if (e.manual && this.gear_.on) {
      const won = Math.round((2 + 8 * e.power ** 2) * 10) * 100000;
      this.mastered(won, e.power > 0.93 ? 'EN PLEIN CŒUR : ' + money(won) : null);
      return;
    }
    if (!this.lockLit || this.multi || this.nested || this.mode?.final) return;
    this.lockLit = false;
    this.lives++;
    this.coils = { g: 0, d: 0 };
    // La foudre saute aux deux bobines : chacune rend une bille, par la rampe qui l'entoure.
    for (const id of ['jacob', 'paratonnerre']) this.leap(id);
    this.begin('vie', 3, 20);
  }
  /** Une bille naît au sommet d'une rampe. */
  leap(id) {
    const t = this.table.ramps[id], i = Math.round(0.45 * t.n), [x, y, z] = t.point(i), b = this.world.addBall(x, y, z + 0.0145);
    Object.assign(b, { vx: 0.5 * t.t[3 * i], vy: 0.5 * t.t[3 * i + 1], vz: 0.5 * t.t[3 * i + 2], known: true });
    return b;
  }
  jar() {
    if (this.table.field.live) return;
    if (++this.jars < 6) return;
    this.jars = 0;
    this.table.field.live = true;
    if (!this.nested) this.say('AIMANT SOUS TENSION', 'IL GUETTE LA BILLE', 1.8, null);
    this.sound('magnet');
  }
  organ(e) {
    if (this.skill && e.shape.index === this.skill.target && this.now < this.skill.until) this.win('TIR D’ADRESSE', 2000000);
    this.skill = null;
    this.sound('drop');
    this.add(75000);
    this.flash.set('organe', this.now + 0.6);
    if (!this.pays('organe') && !this.nested && !this.multi) this.say(['LE CERVEAU', 'LA MAIN', 'L’ŒIL'][e.shape.index], 'ÉTIQUETÉ', 1.3, 'organes');
    if (!allDown(this.bank('organe'))) return;
    this.bankAt = this.now + 0.9;
    if (this.nested || this.multi || this.bride) return;
    this.bride = true;
    this.say('LE CORPS EST COMPLET', 'LA FIANCÉE EST AUX BOCAUX', 2.8, 'fiancee');
    this.sound('ready');
  }
  crypt({ name, hole, ball }) {
    if (name !== 'crypte') return void hole.eject(ball, 0.8);
    this.flash.set('crypte', this.now + 1);
    this.chain('crypte');
    if (this.pays('crypte')) return hole.eject(ball, 1.4);
    if (this.modeLit && !this.mode && !(this.multi && this.ready4final)) return this.startMode(), hole.eject(ball, 3);
    this.add(100000 * this.combo);
    if (!this.nested) this.say('LA CRYPTE', SAID[this.said++ % SAID.length], 1.9, 'tombes');
    this.sound('shot', this.combo);
    hole.eject(ball, 1.2);
  }
  _orage(e, keys, q, M) {
    if (e.type === 'mec' && e.name === 'allonge' && M.manual) q.until = this.now + 14;
    if (q.on && !M.patient) this.table.knife.closed = false;
  }
  /** La foudre a frappé : si elle n'a pas été appelée, la mission l'a quand même vue. */
  tick(now) {
    super.tick(now);
    const { field } = this.table, ups = this.world.flippers.map((f) => f.pressed);
    if (ups.some((p, i) => p && !this.ups_[i])) field.drop(this.world);
    this.ups_ = ups;
    if (this.bankAt && now > this.bankAt) (this.bankAt = 0), this.raiseBank('organe');
    if ((this.keepOpen || this.lockLit) && !this.table.engine.patient) this.table.knife.closed = false;
  }
  stow() { super.stow(); this.latch?.(); }
  /** Couchée sur la table, la bille ne se perd pas : les chronos l'attendent. */
  paused() { return super.paused() || !!this.table.engine.patient; }
  place() { return this.open ? 'ouvert' : null; }
  tilts() { super.tilts(); this.table.field.clear(); this.fury = 0; }
  wants(shot) {
    const s = !!(this.multi?.super && this.multi.superShot === shot);
    if (shot === 'table') return this.lockLit || this.gear_.on || s;
    if (shot === 'labo') return (this.bride && !this.multi) || null;
    if (shot === 'crypte') return (this.modeLit && !this.mode) || s;
    if ((shot === 'jacob' || shot === 'paratonnerre') && !this.multi && !this.mode && !this.lockLit) return null;
    return null;
  }
  lamp(name, n, blink) {
    const { g, d } = this.coils;
    if (name.startsWith('bobine-g')) return this.lockLit ? blink(5) : g >= n ? 1 : g === n - 1 && n <= this.full_ ? 0.3 * blink(1.6) + 0.05 : 0.04;
    if (name.startsWith('bobine-d')) return this.lockLit ? blink(5) : d >= n ? 1 : d === n - 1 && n <= this.full_ ? 0.3 * blink(1.6) + 0.05 : 0.04;
    if (name.startsWith('organe-')) return this.bank('organe')[n - 1].down ? 1 : this.skill?.target === n - 1 ? blink(6) : 0.08;
    if (name === 'aimant') return this.table.field.live ? blink(7) : 0.05 + this.jars * 0.08;
    if (name === 'pouls') return this.now < this.wild ? blink(6) : 0.1 + 0.8 * Math.max(0, Math.sin(this.now * (this.pulse_ / 60) * 6.283)) ** 6;
    if (name === 'orage') return this.gear_.on ? blink(5) : 0.05 + (0.6 * this.gear_.prime) / ENGINE.need;
    return 0.1;
  }
  where() {
    if (this.now < this.wild) return `TACHYCARDIE ×2 · ${Math.ceil(this.wild - this.now)} s`;
    return null;
  }
  mood(now) {
    const z = now - this.zapAt, zap = z < 0.5 ? 2.2 * Math.max(0, Math.sin(z * 60)) * (1 - z * 2) : 0;
    return 0.75 + 0.12 * Math.sin(now * 1.3) + 0.1 * Math.sin(now * 23) * Math.sin(now * 3.1) + zap + (this.multi ? 0.5 * Math.sin(now * 8) ** 2 : 0);
  }
}
