// Cap sur Titan : le trou noir garde deux billes ; la troisième fait tout ressortir par la fusée, en salve.
import { Game as Base, allDown } from '../../kit/game.js';
import { ByMissions } from '../../kit/act.js';
import { WithEngine } from '../../kit/engines.js';
import { WithFeat } from '../../kit/moments.js';

const MAIN = ['orbite-g', 'fusee', 'saturne', 'trou', 'orbite-d'];
export const RULES = {
  main: MAIN,
  modes: [
    { name: 'LE PLEIN DE CARBURANT', goal: 'FAITES TOURNER LES POMPES', need: 25, time: 55, scene: 'carburant', lit: ['orbite-g', 'orbite-d'], by: 'tourniquet' },
    { name: 'PLUIE DE MÉTÉORES', goal: 'CASSEZ LES ASTÉROÏDES', need: 18, time: 60, scene: 'meteores', lit: ['titan'], by: 'bouee' },
    { name: 'MISE EN ORBITE', goal: 'FAITES LE TOUR', need: 3, time: 50, scene: 'orbite', lit: ['orbite-g', 'orbite-d'] },
    { name: 'LE ROBOT PERDU', goal: 'SUIVEZ SON SIGNAL', need: 3, time: 60, scene: 'robot', roam: true },
    { name: 'RENDEZ-VOUS SPATIAL', goal: 'SATURNE ET TROU NOIR', need: 4, time: 60, scene: 'rendezvous', lit: ['saturne', 'trou'] },
    { name: 'LA GRANDE TRAVERSÉE', goal: 'TOUS LES RELAIS', need: 5, time: 75, scene: 'fusee', each: MAIN },
  ],
  intro: 'fusee', modeWon: 'MISSION ACCOMPLIE', captiveBack: 'IMPACT DIRECT !', extraSub: 'UN ÉQUIPAGE DE RÉSERVE',
  up: ['orbite-g', 'orbite-d', 'passe'],
  labels: { saturne: ['ANNEAUX DE SATURNE', 250000], trou: ['VERS LE TROU NOIR', 250000], 'orbite-g': ['EN ORBITE', 150000], 'orbite-d': ['EN ORBITE', 150000], captif: ['MÉTÉORE', 200000], signal: ['SIGNAL REÇU', 100000], passe: ['COULOIR DES COMÈTES', 150000], fusee: ['LA FUSÉE', 150000] },
  multis: {
    horizon: { balls: 3, title: 'HORIZON FRANCHI !', sub: 'RAMPES ET ORBITES : JACKPOT', scene: 'trou', jack: ['saturne', 'trou', 'orbite-g', 'orbite-d'], value: 1000000, step: 250000, superAfter: 4, superShot: 'fusee', superValue: 6000000, superSub: 'SUPER JACKPOT À LA FUSÉE', status: 'HORIZON : JACKPOTS' },
    anneaux: { balls: 2, title: 'LES ANNEAUX CHANTENT', sub: 'SATURNE ET MÉTÉORE : JACKPOT', scene: 'saturne', jack: ['saturne', 'captif', 'fusee'], value: 600000, step: 250000, status: 'ANNEAUX : SATURNE, FUSÉE, MÉTÉORE' },
  },
  ledger: { hole: 'fusee', big: 'horizon', small: 'anneaux', names: { missions: 'LES MISSIONS', grand: 'LE SUPER JACKPOT', petit: 'LE SECOND MULTIBILLE', jouet: 'L’AMARRAGE', adresse: 'L’ADRESSE', folie: 'LA GRANDE FOLIE' } },
  final: { name: 'ATTERRISSAGE SUR TITAN', sub: 'TOUS LES MOTEURS, TOUS LES TIRS !', shot: 'fusee', scene: 'titan', balls: 4, lit: ['TITAN EN VUE…', 'VISEZ LA FUSÉE'], last: 'RENTREZ À LA FUSÉE !', win: 'TITAN EST À VOUS', winSub: 'PREMIER PAS ! 50 000 000', lost: ['ORBITE MANQUÉE…', 'RETOUR À LA FUSÉE'] },
};
const POCKET = { x0: 0.06, x1: 0.193, y0: 0.692, y1: 0.93 };

/** Dans la descente (`nested`) : deux de ces cinq missions, puis le trou noir, et la boucle est bouclée. */
export const ACT = {
  balls: [56e6, 122e6], dare: 'trou', need: 6, full: 48, guard: 4, main: MAIN, fall: 'TOMBEZ DANS LA PLANÈTE', scene: 'orbite',
  missions: [
    { name: 'PREMIER CONTACT', scene: 'robot', steps: [
      { shots: ['radio'], need: 3, text: 'ÉCOUTEZ LA RADIO' }, { shots: ['signal'], text: 'RÉPONDEZ AU SIGNAL' }, { shots: ['proie'], need: 5, twist: 'proies', text: 'REPOUSSEZ LES SOUCOUPES' }, { shots: ['fusee'], text: 'RETOUR À LA FUSÉE' }] },
    { name: 'MOTEURS COUPÉS', scene: 'fusee', steps: [
      { shots: ['fusee'], text: 'DÉCOLLEZ' }, { shots: ['saturne', 'trou'], twist: 'apesanteur', text: 'LES DEUX RAMPES, SANS PESANTEUR' }, { shots: ['tourniquet'], need: 14, text: 'RELANCEZ LES MOTEURS' }, { shots: ['orbite-g', 'orbite-d'], need: 2, text: 'DEUX ORBITES' }] },
    { name: 'PLUIE DE MÉTÉORES', scene: 'meteores', steps: [
      { shots: ['titan'], need: 5, text: 'ABATTEZ T-I-T-A-N' }, { shots: ['bouee'], need: 4, text: 'CASSEZ LES ASTÉROÏDES' }, { shots: ['captif'], text: 'RENVOYEZ LE MÉTÉORE' }, { shots: ['saturne'], text: 'À L’ABRI DES ANNEAUX' }] },
    { name: 'RENDEZ-VOUS SPATIAL', scene: 'rendezvous', steps: [
      { shots: ['orbite-g', 'saturne', 'trou', 'orbite-d'], order: true, text: 'SUIVEZ LES BALISES' }, { shots: ['passe'], text: 'LE COULOIR DES COMÈTES' }, { shots: ['fusee'], time: 30, text: 'ARRIMAGE : LA FUSÉE, VITE' }] },
    { name: 'SORTIE DANS L’ESPACE', scene: 'rendezvous', steps: [
      { shots: ['radio'], need: 2, text: 'APPELEZ LA CAPSULE' }, { shots: ['amarrage'], need: 1, do: 'rouse', text: 'AMARREZ-LA, PUIS PERCUTEZ-LA' }, { shots: ['fusee'], text: 'L’ÉQUIPAGE RENTRE' }] },
  ],
  boss: { name: 'LE TROU NOIR', scene: 'trou', steps: [
    { shots: ['titan'], need: 3, text: 'TROIS LETTRES LE RÉVEILLENT' }, { shots: ['fusee'], text: 'ARMEZ LA FUSÉE' }, { shots: ['trou'], own: true, do: 'wake', text: 'NOURRISSEZ-LE D’UNE BILLE' },
    { shots: ['saturne', 'fusee', 'orbite-g', 'orbite-d'], need: 6, text: 'HORIZON FRANCHI : JACKPOTS' }, { shots: ['trou'], own: true, text: 'REFERMEZ LE TROU NOIR !' }] },
  twists: { proies: ['LES SOUCOUPES', 'TOUCHEZ-EN TROIS'], apesanteur: ['APESANTEUR', 'DEUX GRANDS TIRS EN FLOTTANT'], miroirs: ['TROUS DE VER', 'TRAVERSEZ-EN DEUX'], griffe: ['RAYON TRACTEUR', 'ARRACHEZ-LUI LA BILLE'], colosse: ['LE ROBOT FOU', 'FRAPPEZ-LE TROIS FOIS'] },
};

/** Le mécanisme propre à la table. */
export const ENGINE = { key: 'amarrage', name: 'L’AMARRAGE', sub: 'UNE BILLE LENTE AU MILIEU', arm: ['radio'], need: 3, span: 22, avoid: ['fusee'], won: 'AMARRAGE RÉUSSI' };

export class Game extends WithFeat(WithEngine(ByMissions(Base, ACT), ENGINE), 'titan') {
  constructor(world) { super(world, RULES); }
  fresh() { this.shut(); Object.assign(this, { lockLit: !this.nested, soute: 0, rings: 0, waves: new Set(), boost: 0, bankAt: 0, inside_: 0, launchAt: -9, fellAt: -9, crates: 0 }); }
  ready() {
    super.ready();
    this.table.well.since = 0;
    this.raiseBank('titan');
    this.skill = { target: Math.floor(this.now * 7) % 5, until: Infinity };
  }
  /** Table éteinte : le puits rejoint toujours le pas de tir. */
  letGo(h, b) {
    if (h.name === 'puits') return h.send(b, this.table.hole.fusee, 0.6, 0.2);
    h.eject(b, 0.8);
  }
  event(e) {
    if (e.type === 'drop') return this.letter(e), true;
    if (e.type === 'hole') return e.hole.name === 'puits' ? this.swallow(e.hole, e.ball) : this.rocket(e.ball), true;
    if (e.type === 'spin' && this.now < this.boost) this.add(40000);
    if (e.type === 'target' && e.name.startsWith('radio')) return this.radio(Number(e.name.at(-1))), true;
    if (e.type === 'kick' && e.name === 'fusee') this.launchAt = this.now;
    return false;
  }
  special(name) {
    if (name === 'passe' && this.mode && !this.mode.final) { this.mode.until += 8; this.say('COULOIR DES COMÈTES', '+ 8 SECONDES', 1.6, this.mode.scene); return true; }
    if (name === 'signal' && !this.nested && !this.mode && !this.multi) { do this.choice = (this.choice + 1) % RULES.modes.length; while (this.done.has(this.choice) && !this.ready4final); this.say('CAP CHANGÉ', RULES.modes[this.choice].name, 1.8, 'orbite'); return true; }
    if (this.nested || name !== 'saturne' || this.multi || this.mode?.final) return false;
    this.rings++;
    if (this.rings < 3) return false;
    this.rings = 0;
    this.progress('saturne');
    this.begin('anneaux');
    return true;
  }
  /** Le pas de tir : missions, super jackpot, puis le départ à la verticale. */
  rocket(b) {
    const { fusee } = this.table.hole;
    this.flash.set('fusee', this.now + 1);
    this.chain('fusee');
    if (this.pays('fusee')) return fusee.eject(b, 1.4);
    if (this.modeLit && !this.mode && !(this.multi && this.ready4final)) return this.startMode(), fusee.eject(b, 3);
    this.add(150000);
    this.say('3… 2… 1…', 'MISE À FEU', 1.8, 'fusee');
    fusee.eject(b, 1.8);
  }
  swallow(h, b) {
    const { fusee } = this.table.hole;
    this.fellAt = this.now;
    this.add(200000);
    if (this.lockLit && !this.multi && !this.mode?.final) {
      this.soute++;
      if (this.soute === 3) {
        // Elles ressortent l'une après l'autre par la fusée.
        this.soute = 0;
        this.lockLit = false;
        [...h.balls].forEach((o, i) => { o.locked = false; h.send(o, fusee, 1.8 + 1.1 * i, 0.3); });
        return this.begin('horizon');
      }
      b.locked = true;
      this.lockLit = false;
      this.say(this.soute === 1 ? 'AVALÉE !' : 'DEUX DANS LE NOIR', this.soute === 1 ? 'ENCORE DEUX BILLES' : 'LA PROCHAINE OUVRE L’HORIZON', 2.8, 'trou');
      this.sound('lock', this.soute);
      this.saveUntil = Math.max(Number.isFinite(this.saveUntil) ? this.saveUntil : 0, this.now + 10);
      return this.serve(true);
    }
    if (!this.message || this.now > this.message.until) this.say('TROU DE VER', 'SORTIE PAR LA FUSÉE', 1.8, 'trou');
    h.send(b, fusee, 0.9, 0.3);
  }
  /** L'horizon approche : deux billes tournent au fond du trou noir, il en veut une troisième. */
  wake() {
    this.raiseBank('titan');
    const { puits } = this.table.hole;
    for (let i = this.soute; i < 2; i++) {
      const b = this.world.addBall(puits.x, puits.y, puits.z - 0.05);
      Object.assign(b, { locked: true, known: true, held: puits, phase: 'fall', clock: 0 });
      puits.balls.push(b);
    }
    Object.assign(this, { soute: 2, lockLit: true });
  }
  letter(e) {
    this.add(75000);
    this.sound('drop');
    if (this.skill && e.shape.index === this.skill.target && this.now < this.skill.until) this.win('TIR D’ADRESSE', 1500000);
    this.skill = null;
    if (!allDown(this.bank('titan'))) return;
    this.bankAt = this.now + 14;
    this.flash.set('titan', this.now + 2);
    this.add(500000);
    if (this.nested) this.bankAt = this.now + 9;
    if (!this.nested && !this.lockLit && !this.multi) (this.lockLit = true), this.say('T-I-T-A-N', 'LE TROU NOIR EST OUVERT', 2.6, 'trou');
    else this.say('T-I-T-A-N', 'CHAMP D’ASTÉROÏDES OUVERT', 2.4, 'meteores');
    this.sound('ready');
  }
  radio(n) {
    this.add(50000);
    this.sound('step', n);
    this.waves.add(n);
    if (this.waves.size < 3) return this.say('BIP BIP', `ENCORE ${3 - this.waves.size}`, 1.2, 'robot');
    this.waves.clear();
    this.boost = Math.max(this.now, this.boost) + 25;
    this.say('MOTEURS À FOND', 'TOURNIQUETS ×5', 2.4, 'carburant');
    this.sound('fanfare', 0);
  }
  /** Bille derrière la rangée : on ne referme pas sur elle, et on lui rouvre au besoin. */
  get trapped() { return this.world.balls.some((b) => !b.held && !b.track && b.z < 0.05 && b.x > POCKET.x0 && b.x < POCKET.x1 && b.y > POCKET.y0 + (b.x - POCKET.x0) * 0.3 && b.y < POCKET.y1); }
  always(now) {
    if (!this.trapped) this.inside_ = 0;
    else if (!this.inside_) this.inside_ = now;
    else if (now - this.inside_ > 7) for (const d of this.bank('titan')) if (!d.down) (d.down = true), (this.bankAt = now + 5);
    if (this.bankAt && now > this.bankAt && !this.trapped) (this.bankAt = 0), this.raiseBank('titan');
  }
  search(b) {
    if (this.trapped) { for (const d of this.bank('titan')) d.down = true; this.bankAt = this.now + 5; this.world.nudge(0.35, 0.35); return; }
    super.search(b);
  }
  place() { return this.open ? 'ouvert' : null; }
  where() { return this.now < this.boost ? `MOTEURS À FOND · ${Math.ceil(this.boost - this.now)} s` : this.lockLit ? `TROU NOIR OUVERT · ${this.soute} SUR 3` : this.soute ? 'T-I-T-A-N ROUVRE LE TROU' : null; }
  wants(shot) {
    if (shot === 'titan') return !this.lockLit && !this.multi;
    if (this.multi) return null;
    if (shot === 'fusee') return this.modeLit && !this.mode ? true : null;
    if (shot === 'trou') return this.lockLit ? true : null;
    if (shot === 'saturne') return this.rings === 2 ? true : null;
    return null;
  }
  lamp(name, n, blink) {
    if (name.startsWith('titan-')) return this.bank('titan')[n - 1].down ? 1 : this.skill?.target === n - 1 ? blink(6) : 0.07;
    if (name.startsWith('soute-')) return this.multi?.kind === 'horizon' ? blink(7) : n <= this.soute ? 1 : n === this.soute + 1 && this.lockLit ? blink(2) : 0.05;
    if (name.startsWith('anneau-')) return this.multi?.kind === 'anneaux' ? blink(7) : n <= this.rings ? 1 : 0.06;
    if (name.startsWith('radio-')) return this.waves.has(n) ? 1 : 0.08;
    if (name === 'moteurs') return this.now < this.boost ? blink(6) : 0.05;
    return 0.1;
  }
  mood(now) { return 0.75 + 0.15 * Math.sin(now * 1.3) + (this.multi ? 0.6 : 0) + 1.4 * Math.exp(-Math.max(0, now - this.fellAt) * 2.2); }
}
