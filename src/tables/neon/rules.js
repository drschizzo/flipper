// Pluie de néons : une tour à gravir étage par étage, un réseau à forcer bloc par bloc, des taxis qui n'attendent personne.
import { Game as Base, allDown, money } from '../../kit/game.js';
import { ByMissions } from '../../kit/act.js';
import { WithEngine } from '../../kit/engines.js';

const MAIN = ['orbite-g', 'etal', 'passerelle', 'express', 'orbite-d'];
export const RULES = {
  main: MAIN,
  modes: [
    { name: 'LA LIVRAISON', goal: 'CHAUD DEVANT : ÉTAL ET TOUR', need: 3, time: 70, scene: 'nouilles', lit: ['etal', 'ascenseur'] },
    { name: 'LE PIRATAGE', goal: 'FRAPPEZ LES BLOCS DE DONNÉES', need: 6, time: 70, scene: 'code', by: 'donnees' },
    { name: 'LA COURSE DES TOITS', goal: 'PASSERELLE ET VOIE EXPRESS', need: 3, time: 65, scene: 'course', lit: ['passerelle', 'express'] },
    { name: 'LE MARCHÉ DE NUIT', goal: 'FAITES TINTER LES LANTERNES', need: 24, time: 60, scene: 'marche', by: 'bouee' },
    { name: 'LE FANTÔME', goal: 'IL SAUTE D’UN ÉCRAN À L’AUTRE', need: 3, time: 70, scene: 'fantome', roam: true },
    { name: 'L’HEURE DE POINTE', goal: 'TOUTES LES ROUTES', need: 5, time: 80, scene: 'taxi', each: MAIN },
  ],
  intro: 'pluie', modeWon: 'CONTRAT REMPLI', captiveBack: 'EN PLEIN CIRCUIT', extraSub: 'OFFERT PAR LA MAISON',
  up: ['orbite-g', 'orbite-d', 'noyau'],
  labels: { express: ['LA VOIE EXPRESS', 250000], passerelle: ['LA PASSERELLE', 200000], 'orbite-g': ['LE PÉRIPHÉRIQUE', 150000], 'orbite-d': ['LE PÉRIPHÉRIQUE', 150000], etal: ['L’ÉTAL DE NOUILLES', 250000], ascenseur: ['L’ASCENSEUR', 300000], noyau: ['LE NOYAU', 300000], toits: ['LES TOITS', 250000], hologramme: ['L’HOLOGRAMME', 100000], borne: ['LA BORNE', 100000] },
  multis: {
    reseau: { balls: 3, title: 'RÉSEAU OUVERT !', sub: 'RAMPES ET PÉRIPHÉRIQUE : JACKPOT', scene: 'code', jack: ['express', 'passerelle', 'orbite-g', 'orbite-d'], value: 500000, step: 100000, superAfter: 5, superShot: 'ascenseur', superValue: 3500000, superSub: 'SUPER JACKPOT À LA TOUR', status: 'RÉSEAU OUVERT : JACKPOTS' },
    toits: { balls: 2, title: 'PAR-DESSUS LES TOITS', sub: 'TOUR, ÉTAL, VOIE EXPRESS', scene: 'tour', jack: ['ascenseur', 'etal', 'express'], value: 400000, step: 100000, status: 'TOITS : TOUR, ÉTAL, VOIE EXPRESS' },
  },
  ledger: { hole: 'etal', big: 'reseau', small: 'toits', names: { missions: 'LES CONTRATS', grand: 'LE SUPER JACKPOT', petit: 'LES TOITS', jouet: 'LE DRONE', adresse: 'L’ADRESSE', folie: 'LA GRANDE FOLIE' } },
  final: { name: 'LA TOUR S’ÉVEILLE', sub: 'TOUS SES ÉCRANS VOUS REGARDENT', shot: 'ascenseur', scene: 'tour', balls: 4, lit: ['LA TOUR VOUS ATTEND', 'DERNIER ÉTAGE'], last: 'COUPEZ LE COURANT : LA TOUR !', win: 'LA VILLE EST À VOUS', winSub: 'EXTINCTION DES FEUX : 50 000 000', lost: ['LA TOUR RALLUME SES ÉCRANS', 'RETENTEZ VOTRE CHANCE'] },
};

export const ACT = {
  balls: [32e6, 72e6], dare: 'etal', need: 4, full: 21, guard: 6, main: MAIN, choices: ['etal', 'passerelle', 'express'], pick: 'UN TIR, UN BONUS', fall: 'TOMBEZ SOUS LA VILLE', scene: 'pluie',
  arrows: { noyau: ['bloc-1', 'bloc-2', 'bloc-3', 'donnees'], ascenseur: ['drone'] },
  missions: [
    { name: 'LA LIVRAISON', scene: 'nouilles', steps: [
      { shots: ['etal'], do: 'hail', text: 'UNE SOUPE À EMPORTER' }, { shots: ['express', 'passerelle'], need: 2, text: 'ELLE REFROIDIT : ROULEZ' }, { shots: ['ascenseur'], text: 'LE CLIENT EST DANS LA TOUR' }] },
    { name: 'LE PIRATAGE', scene: 'code', steps: [
      { shots: ['borne'], text: 'BRANCHEZ-VOUS À LA BORNE' }, { shots: ['donnees'], need: 4, do: 'raise_', text: 'ENFONCEZ LES BLOCS' }, { shots: ['noyau'], do: 'breach', text: 'LE NOYAU EST NU' }, { shots: ['orbite-g', 'orbite-d'], need: 1, time: 30, fire: true, text: 'DÉCONNECTEZ-VOUS, VITE' }] },
    { name: 'LA COURSE DES TOITS', scene: 'course', steps: [
      { shots: ['passerelle'], text: 'PRENEZ DE LA HAUTEUR' }, { shots: ['toits'], do: 'badge_', text: 'PAR LE TOIT DE LA TOUR' }, { shots: ['express', 'passerelle'], need: 2, time: 45, text: 'SAUTEZ, ENCORE' }] },
    { name: 'LE MARCHÉ DE NUIT', scene: 'marche', steps: [
      { shots: ['bouee'], need: 12, text: 'FAITES TINTER LES LANTERNES' }, { shots: ['enseigne'], need: 3, text: 'RALLUMEZ LES ENSEIGNES' }, { shots: ['drone'], do: 'rouse', text: 'LE DRONE FAIT VOS COURSES' }] },
    { name: 'LE FANTÔME', scene: 'fantome', steps: [
      { shots: ['hologramme'], text: 'IL PORTE UN VISAGE CONNU' }, { shots: ['proie'], need: 4, twist: 'proies', text: 'ARRÊTEZ SES ROBOTS' }, { shots: ['etal'], text: 'IL AVAIT JUSTE FAIM' }] },
  ],
  boss: { name: 'LA TOUR', scene: 'tour', steps: [
    { shots: ['donnees'], need: 3, do: 'raise_', text: 'AVEUGLEZ SES CAMÉRAS' }, { shots: ['noyau'], do: 'breach', text: 'FORCEZ SON NOYAU' }, { shots: ['ascenseur'], do: 'badge_', text: 'MONTEZ' },
    { shots: ['express', 'passerelle', 'orbite-g', 'orbite-d'], need: 5, do: 'flood', text: 'ELLE SE DÉFEND : JACKPOTS' }, { shots: ['etal'], own: true, text: 'COUPEZ LE COURANT' }] },
  twists: { proies: ['LES ROBOTS BALAYEURS', 'TOUCHEZ-EN TROIS'], canon: ['LE CANON À PHOTONS', 'ENTREZ DANS LE CANON'], miroirs: ['LES FLAQUES', 'TRAVERSEZ-LES DEUX FOIS'], colosse: ['LE VIDEUR', 'FRAPPEZ-LE TROIS FOIS'] },
  lessons: [
    { name: 'LA VOIE EXPRESS', text: 'Montez la rampe de droite : un batteur choisit la sortie.', steps: [{ shots: ['express'], need: 2, text: 'LA VOIE EXPRESS' }] },
    { name: 'TROIS ÉTAGES', text: 'Entrez dans la tour : la cabine vous dépose où vous voulez.', steps: [{ shots: ['ascenseur'], need: 2, text: 'L’ASCENSEUR' }] },
    { name: 'UN BLOC DE MOINS', text: 'Frappez le mur trois fois, sans perdre la bille.', same: true, steps: [{ shots: ['donnees'], need: 3, text: 'LE MUR DE DONNÉES' }] },
    { mission: 0, text: 'Un contrat entier : l’étal, les rampes, la tour.' },
    { boss: true, text: 'Éteignez la tour en trois billes.' },
  ],
};

export const ENGINE = { key: 'drone', name: 'LE DRONE EST LIBRE', sub: 'LANCEZ-LUI LA BILLE, AU MILIEU', arm: ['hologramme', 'passerelle'], need: 3, span: 24, avoid: [], won: 'COLIS LIVRÉS' };

export const NOTICE = {
  lead: 'Il pleut depuis onze ans. En bas, le bouillon fume et les taxis klaxonnent ; en haut, la tour ne dort jamais. Montez.',
  multis: { toits: ['ascenseur', 'Chaque voyage ouvre l’étage suivant de la tour : le marché, les serveurs, puis les toits. Au troisième, la seconde bille arrive.'], reseau: ['noyau', 'Frappez les blocs du mur : trois coups en enfoncent un tout à fait, et son voisin cède avec lui. Passez par la brèche jusqu’au noyau, et trois billes déferlent.'] },
  engine: ['drone', 'Trois passages par la passerelle ou l’hologramme, et le drone descend. Lancez-lui la bille, au milieu : il la soulève, et vos deux batteurs le pilotent, à gauche, à droite. Cinq colis sur neuf, et la livraison est payée.'],
  more: [['ascenseur', 'La tour', 'Pendant la montée, un batteur change d’étage : à droite, plus haut ; à gauche, plus bas. Le marché vous jette parmi les lanternes, les serveurs derrière le mur de données, les toits sur le grand rail.'], ['express', 'L’aiguillage', 'La voie express se sépare tout en haut. Batteur gauche : le grand tour, vers la gauche. Batteur droit : l’épingle, vers la droite. La flèche de néon montre la sortie choisie.'], ['etal', 'L’étal', 'Une soupe, et un contrat quand il y en a un. Si un taxi attend au-dessus, il emporte la bille : un batteur choisit la tour ou le marché. Deux tours de périphérique l’appellent.'], ['hologramme', 'L’hologramme', 'Il change de forme toutes les cinq secondes, et sa prime avec lui. La carpe paie, le lotus protège la bille, le chat rallonge le contrat, la foudre double les scores.'], ['borne', 'La borne', 'Elle enfonce un bloc d’un cran à votre place.'], ['enseigne', 'Les enseignes', 'Rallumez les trois : la rue brille, et tout vaut double pendant quinze secondes.']],
};

/** Visages de l'hologramme, dans l'ordre. */
export const FORMS = ['carpe', 'lotus', 'chat', 'foudre'];
const FLOORS = ['', 'LE MARCHÉ', 'LES SERVEURS', 'LES TOITS'];
export class Game extends WithEngine(ByMissions(Base, ACT), ENGINE) {
  constructor(world) { super(world, RULES); }
  fresh() {
    this.shut();
    Object.assign(this, { badge: 1, wait: 0, laps: 0, hailed: false, form: 0, formAt: 0, frozen: 0, rush: 0, signAt: 0, was: [], hitAt: -9, rideAt: -9, breachAt: -9 });
    this.raise_();
  }
  ready() {
    super.ready();
    this.table.well.since = 0;
    this.raiseBank('enseigne');
    this.skill = { target: 'hologramme', until: Infinity };
  }
  add(n) { return super.add(this.rush > this.now ? n * 2 : n); }

  event(e) {
    if (e.type === 'target' && e.name.startsWith('bloc-')) return this.dig(e.shape), true;
    if (e.type === 'drop') return this.sign(), true;
    if (e.type === 'hole' && e.hole.name === 'etal') return this.enter(e.ball), true;
    if (e.type === 'sensor' && e.name === 'noyau') return e.ball.vy > 0.3 && this.table.blocs.some((s) => s.sunk === 3) && !this.inside('noyau', 1) && this.core(), true;
    if (e.type === 'sensor' && e.name === 'toits') return this.roofs(), true;
    if (e.type === 'mec' && e.name === 'ascenseur') return this.board(), true;
    if (e.type === 'mec' && e.name === 'etage') return this.arrive(e.floor), true;
    if (e.type === 'mec' && e.name === 'taxi-pose') return this.land(e), true;
    if (e.type === 'mec') return true;
    return false;
  }
  special(name) {
    if (name === 'orbite-g' || name === 'orbite-d') {
      this.laps++;
      if (this.laps >= 2 && !this.hailed) { this.hailed = true; if (!this.multi && !this.nested) this.after(1.3, () => this.say('UN TAXI SE POSE', 'À L’ÉTAL', 1.6, 'taxi')); }
    }
    if (name === 'borne') return this.plug();
    if (name === 'hologramme') return this.holo();
    return false;
  }

  // ── La tour
  board() {
    const { lift } = this.table;
    this.flash.set('ascenseur', this.now + 1);
    this.rideAt = this.now;
    lift.top = this.nested || this.multi || this.mode ? 3 : this.badge;
    lift.floor = lift.top;
    if (this.nested && this.aims().includes('toits')) lift.floor = 3;
    this.chain('ascenseur');
    if (this.pays('ascenseur')) return;
    this.add(RULES.labels.ascenseur[1]);
    this.say(`ÉTAGE ${lift.floor} : ${FLOORS[lift.floor]}`, lift.top > 1 ? 'LES BATTEURS CHOISISSENT' : 'UN VOYAGE, UN ÉTAGE DE PLUS', 2, 'ascenseur');
  }
  arrive(n) {
    this.saveUntil = Math.max(this.saveUntil ?? 0, this.now + 2.5); // le temps de la voir revenir, pas plus
    this.add(100000 * n);
    if (n === 2) this.table.blocs.forEach((s) => (s.pass = 0.5));
    if (this.nested || this.multi || this.mode?.final) return;
    if (n === 3) return void (this.badge = 1), this.begin('toits');
    if (n === this.badge) { this.badge = n + 1; this.say(`ÉTAGE ${this.badge} OUVERT`, FLOORS[this.badge], 2, 'ascenseur'); this.sound('ready'); }
  }
  roofs() {
    if (this.inside('toits', 2)) return;
    this.add(RULES.labels.toits[1]);
    if (this.nested) this.made = 'toits';
    this.pays('toits');
  }
  badge_() { this.badge = 3; }

  // ── L'étal : contrats, et taxis
  enter(b) {
    const { etal } = this.table.hole;
    this.flash.set('etal', this.now + 1);
    this.chain('etal');
    const fly = this.hailed && !this.table.taxi.ball && this.table.taxi.home;
    let wait = 1.1;
    if (this.pays('etal')) wait = 1.3;
    else if (this.modeLit && !this.mode && !this.multi) (this.startMode(), (wait = 2.4));
    else if (!fly) { this.add(RULES.labels.etal[1]); this.say('L’ÉTAL DE NOUILLES', 'EXTRA PIMENT', 1.6, 'nouilles'); }
    if (!fly) return etal.eject(b, wait);
    // Le taxi se glisse sous l'auvent et repart avec la bille.
    this.hailed = false; this.laps = 0;
    this.after(wait * 0.8, () => {
      if (b.held !== etal) return;
      if (this.over || this.tilted) return etal.eject(b, 0.3);
      etal.balls = etal.balls.filter((o) => o !== b);
      this.table.taxi.route = 0;
      this.table.taxi.take(b, this.world);
      this.add(300000);
      this.say('TAXI !', 'GAUCHE : MARCHÉ · DROITE : TOUR', 2, 'taxi');
    });
  }
  land(e) {
    this.protect();
    if (e.route) return this.add(300000), this.say('LE MARCHÉ', 'GARDEZ LA MONNAIE', 1.4, 'marche');
    Object.assign(e.ball, { z: this.table.ramps.toits.p[2] + 0.0137, vx: 0.35, vy: 0.28, vz: 0 });
    if (!this.multi && !this.nested) this.say('SUR LE TOIT', 'LA VUE EST GRATUITE', 1.4, 'tour');
  }
  hail() { this.hailed = true; }

  // ── Le mur de données
  raise_() { for (const s of this.table.blocs) s.sunk = 0; }
  breach() { this.table.blocs[1].sunk = 3; this.crumble(); }
  /** Un bloc à terre entraîne son voisin : la brèche laisse passer la bille sans la pincer. */
  crumble() { const { blocs } = this.table, s = blocs.find((o) => o.sunk === 3); if (s) blocs[s.index === 1 ? 2 : 1].sunk = 3; }
  dig(s) {
    s.sunk = Math.min(3, s.sunk + 1);
    const { sunk } = s;
    this.crumble();
    this.hitAt = this.now;
    this.add(60000 * sunk);
    this.sound('step', sunk + 1);
    const paid = this.pays('donnees');
    this.progress('donnees');
    if (this.nested && this.aims().includes('donnees')) { this.made = 'donnees'; if (this.table.blocs.every((o) => o.sunk === 3)) this.after(0.8, () => this.raise_()); return; }
    if (paid || this.multi || this.mode) return;
    this.say(s.sunk === 3 ? 'UNE BRÈCHE !' : 'BLOC ENFONCÉ', s.sunk === 3 ? 'PASSEZ JUSQU’AU NOYAU' : `ENCORE ${3 - s.sunk}`, 1.5, 'code');
  }
  core() {
    this.breachAt = this.now;
    this.chain('noyau');
    this.flash.set('noyau', this.now + 1);
    if (this.pays('noyau')) return;
    this.add(RULES.labels.noyau[1]);
    if (this.nested || this.multi || this.mode?.final) return void this.sound('step', 5);
    this.begin('reseau');
    this.after(2, () => this.raise_());
  }
  flood() { this.raise_(); this.begin('reseau'); }
  plug() {
    const s = this.table.blocs.filter((o) => o.sunk < 3).sort((a, b) => b.sunk - a.sunk)[0];
    if (!s || this.multi) return false;
    if (this.nested && this.aims().includes('borne')) return false;
    s.sunk++; this.hitAt = this.now;
    this.crumble();
    this.add(RULES.labels.borne[1]);
    if (!this.nested && !this.mode) this.say('BRANCHÉ', s.sunk === 3 ? 'UNE BRÈCHE S’OUVRE' : 'UN BLOC S’ENFONCE', 1.5, 'code');
    this.sound('lock', 0);
    return !this.nested;
  }

  // ── La rue
  holo() {
    if (this.skill?.target === 'hologramme') { this.skill = null; this.win('TIR D’ADRESSE', 1500000); return true; }
    if (this.extraLit) { this.extraLit = false; this.extra++; this.say('BILLE EN PLUS', RULES.extraSub, 3, 'jackpot'); this.sound('fanfare', 0); return true; }
    if (this.nested) return false;
    this.frozen = this.now + 1.5;
    this.formAt = this.now + 1.5;
    const say = (a, b) => this.multi || this.say(a, b, 1.6, 'fantome');
    switch (FORMS[this.form]) {
      case 'carpe': this.add(750000); say('LA CARPE', money(750000)); break;
      case 'lotus': this.protect(); this.add(200000); say('LE LOTUS', 'BILLE PROTÉGÉE'); break;
      case 'chat': if (this.mode && !this.mode.final) { this.mode.until += 10; say('LE CHAT', '+ 10 SECONDES'); } else { this.add(400000); say('LE CHAT', money(400000)); } break;
      default: this.rush = this.now + 10; say('LA FOUDRE', 'TOUT VAUT DOUBLE');
    }
    this.sound('ready');
    this.turn();
    this.pays('hologramme');
    return true;
  }
  turn() { this.form = (this.form + 1) % FORMS.length; this.formAt = Math.max(this.now, this.frozen) + 5; }
  sign() {
    this.add(100000);
    this.sound('drop');
    const paid = this.pays('enseigne');
    if (!allDown(this.bank('enseigne'))) return;
    this.signAt = this.now + 1;
    this.rush = this.now + 15;
    this.add(300000);
    if (!paid && !this.nested && !this.multi) this.say('LA RUE S’ALLUME', 'TOUT VAUT DOUBLE : 15 s', 2.2, 'marche');
    this.sound('ready');
  }

  always(now) {
    const { lift, taxi, ramps } = this.table, { flippers } = this.world;
    const press = flippers.filter((f, i) => f.pressed && !this.was[i]);
    this.was = flippers.map((f) => f.pressed);
    if (this.over || this.tilted) return;
    for (const f of press) {
      const left = f.side > 0;
      ramps.express.route = left ? 0 : 1;
      if (taxi.ball) { const to = left ? 1 : 0; if (to !== taxi.route && taxi.s <= taxi.fork) { taxi.choose(to); this.sound('lock', 0); this.say(to ? 'TAXI : LE MARCHÉ' : 'TAXI : LA TOUR', '', 1.1, 'taxi'); } }
      if (lift.ball) { const n = lift.floor; lift.choose(clamp(n + (left ? -1 : 1), 1, 3)); if (n !== lift.floor) { this.sound('lock', 0); this.say(`ÉTAGE ${lift.floor}`, FLOORS[lift.floor], 1.2, 'ascenseur'); } }
    }
    if (now > this.formAt) this.turn();
    if (this.signAt && now > this.signAt) (this.signAt = 0), this.raiseBank('enseigne');
  }

  _drone(e, keys, q, M) {
    if (e.type !== 'drone') return;
    if (e.name === 'prise') { this.protect(); this.sound('lock', 1); this.say('PILOTEZ LE DRONE', 'BATTEURS : GAUCHE, DROITE', 3, 'drone'); }
    if (e.name === 'colis') { this.add(150000 * e.n); this.sound('step', e.n); this.say(`COLIS ${e.n} SUR ${M.need}`, money(150000 * e.n), 1, null); }
    if (e.name === 'livre') { this.protect(); this.mastered(5000000, 'CINQ COLIS, ZÉRO RETARD'); }
    if (e.name === 'perdu') { this.protect(); this.add(200000 * e.n); this.say(`${e.n} COLIS SUR ${M.need}`, money(200000 * e.n), 1.8, 'drone'); this.stow(); }
  }
  paused() { return super.paused() || !!(this.table.lift.ball || this.table.taxi.ball); }
  place() { return this.open ? 'ouvert' : null; }
  where() { return this.rush > this.now ? `TOUT VAUT DOUBLE · ${Math.ceil(this.rush - this.now)} s` : this.table.blocs.some((s) => s.sunk === 3) ? 'BRÈCHE OUVERTE : LE NOYAU' : `PROCHAIN ÉTAGE : ${FLOORS[this.badge]}`; }
  wants(shot) {
    if (shot === 'hologramme') return this.extraLit || this.skill?.target === 'hologramme' ? true : null;
    if (this.multi || this.mode?.final) return null;
    if (shot === 'noyau' && this.table.blocs.some((s) => s.sunk === 3)) return true;
    if (shot === 'ascenseur' && !this.mode && this.badge > 1) return true;
    return null;
  }
  lamp(name, n, blink) {
    if (name.startsWith('etage-')) return n < this.badge ? 1 : n === this.badge ? blink(2.4, 0.7) : 0.06;
    if (name.startsWith('bloc-')) return this.table.blocs[n - 1].sunk === 3 ? blink(6) : 0.08 + 0.3 * this.table.blocs[n - 1].sunk;
    if (name.startsWith('enseigne-')) return this.bank('enseigne')[n - 1].down ? 1 : this.wanted('enseigne') ? blink(3) : 0.07;
    if (name === 'taxi') return this.hailed ? blink(4) : this.laps ? 0.5 : 0.06;
    if (name === 'double') return this.rush > this.now ? blink(7) : 0.05;
    if (name === 'fil') return this.nested && this.aims().includes('borne') ? blink(4) : 0.25;
    return 0.1;
  }
  mood(now) { return 0.8 + (Math.sin(now * 27) * Math.sin(now * 1.7) > 0.9 ? -0.3 : 0) + (this.multi ? 0.35 + 0.35 * Math.sin(now * 9) : 0) + (this.rush > now ? 0.25 + 0.15 * Math.sin(now * 12) : 0); }
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
