// Quai numéro 13 : écouter un coffre, suivre un homme par une porte à tambour, choisir sa station, et trois billes pour le casse.
import { Game as Base, allDown, money } from '../../kit/game.js';
import { ByMissions } from '../../kit/act.js';
import { WithEngine } from '../../kit/engines.js';
import { OUT, WithMoment } from '../../kit/moment.js';
import { Lock } from '../../kit/lock.js';
import { SAFE } from './plan.js';

const MAIN = ['orbite-g', 'metro', 'echelle', 'bureau', 'orbite-d'];
export const RULES = {
  main: MAIN,
  modes: [
    { name: 'LA CLIENTE', goal: 'ELLE MENT : LES RUELLES', need: 3, time: 60, scene: 'cliente', lit: ['orbite-g', 'orbite-d', 'passe'] },
    { name: 'LA FILATURE', goal: 'FAITES TOURNER LA PORTE', need: 6, time: 60, scene: 'tambour', lit: ['tambour'], by: 'filature' },
    { name: 'LE CHANTAGE', goal: 'L’ARGENT EST DANS LES CAISSES', need: 4, time: 70, scene: 'caisses', by: 'caisse' },
    { name: 'LE TÉMOIN', goal: 'IL CHANGE DE PLANQUE', need: 3, time: 70, scene: 'fenetre', roam: true },
    { name: 'LE DERNIER MÉTRO', goal: 'PAR LES HAUTEURS', need: 3, time: 65, scene: 'metro', lit: ['metro', 'echelle'] },
    { name: 'LA TOURNÉE DES INDICS', goal: 'TOUTES LES ADRESSES', need: 5, time: 80, scene: 'ruelle', each: MAIN },
  ],
  intro: 'ruelle', modeWon: 'AFFAIRE CLASSÉE', captiveBack: 'EN PLEIN DANS LE MILLE', extraSub: 'UN AMI VOUS DEVAIT ÇA',
  up: ['orbite-g', 'orbite-d', 'passe', 'tambour'],
  labels: { metro: ['LE MÉTRO AÉRIEN', 250000], echelle: ['L’ÉCHELLE DE SECOURS', 200000], 'orbite-g': ['LA RUELLE', 150000], 'orbite-d': ['LA RUELLE', 150000], tambour: ['LA PORTE À TAMBOUR', 100000], passe: ['LE PASSAGE', 100000], bureau: ['LE BUREAU', 250000], coffre: ['LE COFFRE', 500000], temoin: ['LE TÉMOIN', 100000], telephone: ['ALLÔ ?', 100000] },
  multis: {
    casse: { balls: 3, title: 'LE CASSE !', sub: 'MÉTRO, ÉCHELLE, RUELLES : JACKPOT', scene: 'coffre', jack: ['metro', 'echelle', 'orbite-g', 'orbite-d'], value: 1000000, step: 250000, superAfter: 4, superShot: 'coffre', superValue: 6000000, superSub: 'SUPER JACKPOT AU COFFRE', status: 'LE CASSE : JACKPOTS' },
    descente: { balls: 2, title: 'DESCENTE DE POLICE', sub: 'TAMBOUR, PASSAGE, BUREAU', scene: 'police', jack: ['tambour', 'passe', 'bureau'], value: 600000, step: 250000, status: 'DESCENTE : TAMBOUR, PASSAGE, BUREAU' },
  },
  ledger: { hole: 'bureau', big: 'casse', small: 'descente', names: { missions: 'LES AFFAIRES', grand: 'LE SUPER JACKPOT', petit: 'LA DESCENTE', jouet: 'LA COMBINAISON', adresse: 'L’ADRESSE', folie: 'LA GRANDE FOLIE' } },
  final: { name: 'L’HOMME AU CHAPEAU', sub: 'IL EST SUR LE QUAI. TOUS LES TIRS !', shot: 'coffre', scene: 'chapeau', balls: 4, lit: ['IL VOUS ATTEND…', 'AU QUAI NUMÉRO 13'], last: 'IL SE CACHE DANS LE COFFRE !', win: 'L’AFFAIRE EST CLOSE', winSub: 'SOUS SON CHAPEAU : 50 000 000', lost: ['IL S’ÉVANOUIT DANS LA BRUME', 'RETENTEZ VOTRE CHANCE'] },
};

export const ACT = {
  balls: [32e6, 72e6], dare: 'bureau', need: 4, full: 21, guard: 6, main: MAIN, fall: 'TOMBEZ DANS L’ÉGOUT', scene: 'ruelle',
  arrows: { coffre: ['molette', 'combinaison'], tambour: ['filature'] },
  missions: [
    { name: 'LA CLIENTE', scene: 'cliente', steps: [
      { shots: ['temoin'], text: 'UN NOM, DERRIÈRE LA FENÊTRE' }, { shots: ['metro'], text: 'ELLE PREND LE MÉTRO' }, { shots: ['orbite-g', 'orbite-d'], need: 2, text: 'ELLE A MENTI : LES RUELLES' }, { shots: ['bureau'], text: 'ELLE EST DANS VOTRE BUREAU' }] },
    { name: 'LA FILATURE', scene: 'tambour', steps: [
      { shots: ['tambour'], need: 2, text: 'SUIVEZ-LE DANS L’HÔTEL' }, { shots: ['projecteur'], need: 2, do: 'track', text: 'GARDEZ-LE DANS LA LUMIÈRE' }, { shots: ['passe', 'echelle'], need: 1, text: 'IL FILE : PASSAGE OU ÉCHELLE' }] },
    { name: 'LE CHANTAGE', scene: 'caisses', steps: [
      { shots: ['telephone'], do: 'ring', text: 'DÉCROCHEZ LE TÉLÉPHONE' }, { shots: ['caisse'], need: 3, text: 'L’ARGENT EST SUR LE QUAI' }, { shots: ['coffre'], text: 'METTEZ-LE AU COFFRE' }] },
    { name: 'LE CASSE', scene: 'coffre', steps: [
      { shots: ['molette'], need: 2, text: 'FAITES TOURNER LA MOLETTE' }, { shots: ['combinaison'], do: 'rouse', text: 'ÉCOUTEZ LA SERRURE' }, { shots: ['coffre'], text: 'VIDEZ LE COFFRE' }, { shots: ['metro', 'echelle'], need: 1, time: 30, fire: true, text: 'FILEZ PAR LES TOITS, VITE' }] },
    { name: 'LE TÉMOIN', scene: 'fenetre', steps: [
      { shots: ['temoin'], text: 'IL A TOUT VU : SA FENÊTRE' }, { shots: ['proie'], need: 4, twist: 'proies', text: 'CHASSEZ LES RATS DU QUAI' }, { shots: ['bureau'], text: 'QU’IL SIGNE SA DÉPOSITION' }] },
  ],
  boss: { name: 'L’HOMME AU CHAPEAU', scene: 'chapeau', steps: [
    { shots: ['tambour'], need: 2, text: 'IL ENTRE À L’HÔTEL' }, { shots: ['molette'], need: 3, do: 'seal_', text: 'IL S’ENFERME AU COFFRE' }, { shots: ['coffre'], text: 'OUVREZ, C’EST FINI' },
    { shots: ['metro', 'echelle', 'orbite-g', 'orbite-d'], need: 5, do: 'chase', text: 'IL S’ENFUIT : JACKPOTS' }, { shots: ['bureau'], own: true, text: 'PASSEZ-LUI LES MENOTTES' }] },
  twists: { proies: ['LES RATS DU QUAI', 'TOUCHEZ-EN TROIS'], canon: ['LE REVOLVER', 'ENTREZ DANS LE BARILLET'], miroirs: ['LE PALAIS DES GLACES', 'TRAVERSEZ-LE DEUX FOIS'], colosse: ['LE PORTE-FLINGUE', 'FRAPPEZ-LE TROIS FOIS'] },
  lessons: [
    { name: 'LE DERNIER MÉTRO', text: 'Montez la rampe de gauche : la rame vous attend en gare.', steps: [{ shots: ['metro'], need: 2, text: 'LE MÉTRO AÉRIEN' }] },
    { name: 'LA PORTE À TAMBOUR', text: 'Poussez les battants : ils choisissent la sortie.', steps: [{ shots: ['tambour'], need: 2, text: 'LA PORTE À TAMBOUR' }] },
    { name: 'TROIS CHIFFRES', text: 'La molette deux fois, puis le coffre, sans perdre la bille.', same: true, steps: [{ shots: ['molette'], need: 2, text: 'LA MOLETTE' }, { shots: ['coffre'], text: 'LE COFFRE' }] },
    { mission: 0, text: 'Une affaire entière : la fenêtre, le métro, les ruelles, le bureau.' },
    { boss: true, text: 'Passez les menottes à l’homme au chapeau en trois billes.' },
  ],
};

export const ENGINE = { key: 'combinaison', name: 'LA SERRURE PARLE', sub: 'LANCEZ LA BILLE SUR LE COFFRE', arm: ['passe', 'tambour'], need: 3, span: 24, avoid: ['molette', 'coffre'], won: 'LE COFFRE A PARLÉ' };

export const NOTICE = {
  lead: 'La nuit, la pluie, un quai. Une cliente qui ment, un coffre qui garde un secret, et un homme dont on ne voit que le chapeau.',
  multis: { casse: ['coffre', 'Chaque coup sur la porte du coffre donne un chiffre de la combinaison ; du bon côté de la molette, la flèche rouge, il en donne deux. Au troisième, la porte s’ouvre : entrez.'], descente: ['telephone', 'Éventrez les trois caisses du quai : le téléphone sonne. Vous avez trente secondes pour décrocher.'] },
  engine: ['combinaison', 'Trois passages par la porte à tambour ou par le passage, et la serrure se laisse écouter. Lancez la bille sur la porte : vous entrez avec elle dans la serrure. Chaque batteur y freine un disque ; quand le cliquetis sonne creux, l’encoche arrive. Ouvrez les trois passages avant le retour du gardien : en Descente, l’homme au chapeau perd une étape. Ensuite, dans la même partie, la molette tourne seule, et un batteur l’arrête trois fois sur le trait rouge.'],
  more: [['tambour', 'La porte à tambour', 'La bille pousse les battants et sort à gauche ou à droite. Du côté allumé, vous tenez votre homme : prime doublée à chaque fois.'], ['metro', 'Le métro aérien', 'La rame prend la bille en gare. Avant l’embranchement, un batteur change l’aiguille : à droite, le terminus et le batteur droit ; à gauche, le dépôt, parmi les réverbères.'], ['bureau', 'Le bureau', 'Pour une affaire nouvelle, le barillet tourne : chaque coup de batteur passe à la chambre suivante. Puis le revolver vous rend la bille.'], ['projecteur', 'Le projecteur', 'Une bille passée dans sa lumière double le grand tir qui suit, pendant trois secondes.'], ['temoin', 'Le témoin', 'Pendant une affaire : 8 s de plus. Sinon, il change la suivante. Il donne aussi la bille en plus, quand elle est allumée.']],
};

const HOUR = (h) => String(h || 12).padStart(2, '0');
export class Game extends WithMoment(WithEngine(ByMissions(Base, ACT), ENGINE)) {
  constructor(world) { super(world, RULES); }
  fresh() {
    this.shut();
    Object.assign(this, { digits: 0, side: 1, opened: false, ringing: 0, crateAt: 0, spotted: 0, trail: -1, tails: 1, turned: this.table.door.turns, chamber: 0, was: [], bangAt: -9, struckAt: -9, openAt: -9 });
    this.table.beam.follow = false;
  }
  ready() {
    super.ready();
    this.table.well.since = 0;
    this.raiseBank('caisse');
    this.skill = { target: 'temoin', until: Infinity };
  }

  event(e) {
    if (e.type === 'target' && e.name === 'molette') return this.knock(e), true;
    if (e.type === 'drop') return this.crate(), true;
    if (e.type === 'hole' && e.hole.name === 'bureau') return this.enter(e.ball), true;
    if (e.type === 'hole' && e.hole.name === 'coffre') return this.crack(e.ball), true;
    if (e.type === 'sensor' && e.name.startsWith('hall-')) return e.ball.vy > 0 && !this.inside(e.name, 1.2) && this.exit(e.name.at(-1) === 'g' ? -1 : 1), true;
    if (e.type === 'faisceau') return this.caught(), true;
    if (e.type === 'mec' && e.name === 'rame') return this.board(), true;
    if (e.type === 'mec' && e.name === 'rame-pose') return e.route === 1 && (this.add(300000), this.say('LE DÉPÔT', 'SOUS LES RÉVERBÈRES', 1.4, null)), true;
    if (e.type === 'mec') return true;
    return false;
  }
  special(name) {
    if (this.now < this.spotted && RULES.main.includes(name)) {
      this.spotted = 0;
      const won = RULES.labels[name][1] * this.combo;
      this.add(won);
      if (!this.multi && !this.nested) this.after(1.2, () => this.say('SOUS LE PROJECTEUR ×2', money(won * 2), 1.6, null));
    }
    if (name === 'telephone' && this.ringing) return this.answer(), true;
    if (name !== 'temoin') return false;
    if (this.skill?.target === 'temoin') { this.skill = null; this.win('TIR D’ADRESSE', 1500000); return true; }
    if (this.extraLit) { this.extraLit = false; this.extra++; this.say('BILLE EN PLUS', RULES.extraSub, 3, 'jackpot'); this.sound('fanfare', 0); return true; }
    if (this.mode && !this.mode.final) { this.mode.until += 8; this.say('LE TÉMOIN PARLE', '+ 8 SECONDES', 1.6, 'fenetre'); return true; }
    if (this.multi || this.nested || this.mode) return false;
    this.nextCase(1);
    this.say('AUTRE PISTE', RULES.modes[this.choice].name, 1.8, 'fenetre');
    return true;
  }
  nextCase(way) {
    const n = RULES.modes.length;
    for (let k = 0; k < n; k++) { this.choice = (this.choice + way + n) % n; if (!this.done.has(this.choice)) return; }
  }

  // ── Le coffre
  knock(e) {
    const { dial } = this.table, good = dial.way === this.side;
    this.add(good ? 200000 : 100000);
    this.struckAt = this.now;
    this.sound('step', this.digits + 1);
    if (this.opened) return;
    this.digits = Math.min(3, this.digits + (good ? 2 : 1));
    this.side = -this.side;
    void e;
    if (this.digits < 3) return this.say(good ? 'CLIC… CLIC…' : 'CLIC…', `ENCORE ${3 - this.digits} CHIFFRE${this.digits < 2 ? 'S' : ''}`, 1.6, 'molette');
    this.unlock();
  }
  unlock() {
    Object.assign(this, { opened: true, digits: 3, openAt: this.now });
    this.sound('ready');
    if (!this.nested || this.aims().includes('coffre')) this.say('LE COFFRE S’OUVRE', 'ENTREZ, ET VITE', 2.4, 'coffre');
  }
  crack(b) {
    const { coffre } = this.table.hole;
    this.flash.set('coffre', this.now + 1);
    this.chain('coffre');
    Object.assign(this, { opened: false, digits: 0 });
    if (this.pays('coffre')) return coffre.eject(b, 1.2);
    if (!this.nested && !this.multi && !this.mode?.final) return this.begin('casse'), coffre.eject(b, 2.2);
    this.add(RULES.labels.coffre[1]);
    this.say('LE COFFRE', 'LIASSES, COLLIER, REVOLVER', 1.8, 'coffre');
    coffre.eject(b, 1.2);
  }
  seal_() { Object.assign(this, { digits: 0, opened: false }); }
  chase() { this.begin('casse'); }

  // ── Le bureau : le barillet choisit l'affaire, le revolver rend la bille
  enter(b) {
    const { bureau } = this.table.hole;
    this.flash.set('bureau', this.now + 1);
    this.chain('bureau');
    let wait = 0.9;
    if (this.pays('bureau')) wait = 1.3;
    else if (this.modeLit && !this.mode && this.ready4final) (this.multi || (this.startMode(), (wait = 2.4)));
    else if (this.modeLit && !this.mode) {
      while (this.done.has(this.choice)) this.nextCase(1);
      Object.assign(this, { chamber: this.now + 3 });
      this.offerCase();
      wait = 4.4;
    } else (this.add(RULES.labels.bureau[1]), this.say('LE BUREAU', 'UN VERRE, UNE ADRESSE', 1.6, 'cliente'));
    this.bangAt = this.now + wait;
    bureau.eject(b, wait);
  }
  offerCase() { this.say(RULES.modes[this.choice].name, 'BATTEUR : UNE AUTRE AFFAIRE', 1.6, 'barillet'); this.sound('step', this.choice); }

  // ── L'hôtel
  exit(side) {
    const good = side === this.trail;
    this.trail = -this.trail;
    if (!good) return this.add(50000);
    const won = 150000 * this.tails;
    this.tails = Math.min(16, this.tails * 2);
    this.add(won);
    this.flash.set(side < 0 ? 'hall-1' : 'hall-2', this.now + 0.8);
    if (!this.multi && !this.nested && !this.mode) this.say('VOUS LE TENEZ', money(won), 1.4, 'tambour');
    this.sound('step', 3);
  }
  /** Projecteur : la bille y est entrée. */
  caught() {
    if (this.nested && this.aims().includes('projecteur')) { if (!this.inside('projecteur', 2.2)) { this.made = 'projecteur'; this.add(150000); } return; }
    if (this.inside('faisceau', 2)) return;
    this.spotted = this.now + 3;
  }
  track() { this.table.beam.follow = true; }
  board() {
    this.protect();
    this.table.train.route = 0;
    if (!this.multi) this.say('EN VOITURE !', 'BATTEUR GAUCHE : LE DÉPÔT', 2, 'metro');
  }

  // ── Le quai
  crate() {
    this.add(100000);
    this.sound('drop');
    const paid = this.pays('caisse');
    if (!allDown(this.bank('caisse'))) return;
    this.crateAt = this.now + 1;
    this.add(400000);
    if (paid || this.nested || this.multi || this.mode?.final) return;
    this.ring();
    this.say('LE TÉLÉPHONE SONNE', 'DÉCROCHEZ !', 2.4, 'telephone');
  }
  ring() { this.ringing = this.now + 30; this.sound('ready'); }
  answer() {
    this.ringing = 0;
    if (!this.nested && !this.multi && !this.mode?.final) return this.begin('descente');
    this.add(500000);
    this.say('ON RACCROCHE', money(500000), 1.6, 'telephone');
  }

  always(now) {
    const { dial, train, beam, door } = this.table, { flippers } = this.world, aims = this.nested ? this.aims() : [];
    const press = flippers.filter((f, i) => f.pressed && !this.was[i]);
    this.was = flippers.map((f) => f.pressed);
    dial.wanted = this.opened || (this.nested ? aims.includes('coffre') : !this.over && !this.tilted && this.wanted('coffre')) ? 1 : 0;
    if (aims.includes('molette') || aims.includes('combinaison')) dial.wanted = 0;
    beam.on = !this.over && !this.tilted;
    beam.follow = aims.includes('projecteur');
    if (this.over || this.tilted) return void (train.route = 0);
    for (const f of press) {
      if (train.ball) { const to = f.side > 0 ? 1 : 0; if (to !== train.route && train.s <= train.fork) { train.choose(to); this.sound('lock', 0); this.say(to ? 'AIGUILLE : LE DÉPÔT' : 'AIGUILLE : LE TERMINUS', '', 1.1, 'metro'); } }
      else if (now < this.chamber && this.table.hole.bureau.balls.length) { this.nextCase(f.side > 0 ? -1 : 1); this.offerCase(); }
    }
    if (this.chamber && now > this.chamber) { this.chamber = 0; if (this.modeLit && !this.mode && !this.multi?.final) this.startMode(); }
    for (; this.turned < door.turns; this.turned++) { this.add(20000); this.progress('filature'); }
    if (this.ringing && now > this.ringing) this.ringing = 0;
    if (this.crateAt && now > this.crateAt) (this.crateAt = 0), this.raiseBank('caisse');
  }

  _combinaison(e, keys, q, M) {
    if (e.type !== 'combinaison') return;
    const next = () => this.say(`CHIFFRE ${M.digit + 1} : LE ${HOUR(M.goal[M.digit])}`, 'UN BATTEUR ARRÊTE LA MOLETTE', 7, 'molette');
    if (e.name === 'prise' && this.staged && !this.tried) return this.listen(e.ball);
    if (e.name === 'prise') { this.protect(); this.sound('lock', 1); next(); }
    if (e.name === 'cran' || e.name === 'rate') {
      this.sound(e.name === 'cran' ? 'step' : 'warning', e.n * 2);
      if (e.n < 3) next(); else this.say(M.got.every(Boolean) ? 'CLAC !' : 'ELLE SE TAIT…', '', 1.2, 'molette');
    }
    if (e.name === 'ouverte') { this.protect(); this.mastered(5000000, 'TROIS CHIFFRES JUSTES'); if (!this.nested) this.unlock(); }
    if (e.name === 'perdue') { this.protect(); this.add(400000 * e.good); this.say(`${e.good} CHIFFRE${e.good > 1 ? 'S' : ''} SUR 3`, money(400000 * e.good), 1.8, 'molette'); this.stow(); }
  }
  // ── Le grand moment : la bille entre dans la serrure
  /** Centre de la molette : c'est par là qu'on entre. */
  get door() { return [SAFE.x, SAFE.front - 0.004, 0.051]; }
  listen(b) {
    const m = new Lock(this, Math.floor(this.now * 200) % 2 ? 1 : -1);
    m.hint = (i) => this.say(...[['ÉCOUTEZ', 'BATTEUR GAUCHE : FREINEZ À L’ENCOCHE'], ['L’AUTRE MAIN', 'BATTEUR DROIT : FREINEZ À L’ENCOCHE'], ['LES DEUX', 'TENEZ L’UN, ARRÊTEZ L’AUTRE']][i], 60, null);
    this.home = [b.x, b.y, b.z];
    this.sound('lock', 1);
    this.say('DANS LA SERRURE', 'LE GARDIEN FAIT SA RONDE', 60, null);
    this.engage(m);
  }
  /** La table est arrêtée : la bille monte à la molette, puis, la serrure vaincue, la porte s'ouvre. */
  during(m) {
    if (m.since <= 0.006 && (m.mode === 'gagne' || m.mode === 'perdu')) this.say(...(m.won ? ['CLAC !', 'LE COFFRE S’OUVRE'] : ['LE GARDIEN !', 'LA SERRURE SE TAIT']), 60, null);
    const { ball } = this.table.engine, [x, y, z] = this.home, k = Math.min(1, m.t / 0.5) ** 2;
    if (ball) Object.assign(ball, m.leaving ? { x, y, z } : { x: x + (SAFE.x - x) * k, y: y + (SAFE.front - 0.012 - y) * k, z: z + (0.051 - z) * k });
    if (m.won && m.leaving) this.table.dial.open = Math.max(0, Math.min(1, (m.out / OUT - 0.5) / 0.5));
  }
  resume(won) {
    const M = this.table.engine, b = M.ball;
    Object.assign(M, { ball: null, out: false, done: 0 });
    if (b) Object.assign(b, { held: null, vx: -0.2, vy: -0.5 });
    this.protect();
    if (!won) { this.add(1000000); this.say('LE GARDIEN !', 'LA SERRURE SE TAIT', 2.2, null); return this.stow(); }
    this.mastered(5000000);
    if (!this.nested) this.unlock();
    else if (this.weaken((s) => s.do === 'seal_')) this.say('LE COFFRE A PARLÉ', 'L’HOMME AU CHAPEAU PERD UNE ÉTAPE', 3.4, 'jackpot');
  }
  tilts() { super.tilts?.(); Object.assign(this, { opened: false, digits: 0, ringing: 0, chamber: 0 }); }
  paused() { return super.paused() || !!this.table.train.ball; }
  place() { return this.open ? 'ouvert' : null; }
  where() { return this.ringing ? `LE TÉLÉPHONE SONNE · ${Math.ceil(this.ringing - this.now)} s` : this.opened ? 'LE COFFRE EST OUVERT' : `COMBINAISON · ${this.digits} SUR 3`; }
  wants(shot) {
    if (shot === 'coffre' && this.opened && !this.multi && !this.mode?.final) return true;
    if (shot === 'temoin') return this.extraLit || this.skill?.target === 'temoin' ? true : null;
    if (this.multi || this.mode?.final) return null;
    if (shot === 'telephone') return this.ringing > 0;
    return null;
  }
  light(name) {
    if (name === 'fleche-bureau' && !this.over && !this.tilted && !this.nested && this.now > this.burst && this.modeLit && !this.mode && !this.multi) return (this.now * 2.2) % 1 < 0.6 ? 1 : 0;
    return super.light(name);
  }
  lamp(name, n, blink) {
    if (name.startsWith('chiffre-')) return this.opened ? blink(5) : n <= this.digits ? 1 : 0.06;
    if (name === 'sens-1' || name === 'sens-2') return !this.opened && !this.multi && !this.table.dial.wanted && (n === 1 ? -1 : 1) === this.side ? blink(2.2, 0.7) : 0.04;
    if (name.startsWith('caisse-')) return this.bank('caisse')[n - 1].down ? 1 : this.wanted('caisse') ? blink(3) : 0.07;
    if (name.startsWith('hall-')) return (n === 1 ? -1 : 1) === this.trail ? 0.95 : 0.05;
    if (name === 'sonnerie') return this.ringing ? blink(9) : this.nested && this.aims().includes('telephone') ? blink(4) : 0.05;
    if (name === 'faisceau') return this.now < this.spotted ? blink(7) : 0.05;
    return 0.1;
  }
  mood(now) { return 0.75 + (Math.sin(now * 31) * Math.sin(now * 2.3) > 0.86 ? -0.45 : 0) + (this.multi ? 0.35 + 0.35 * Math.sin(now * 9) : 0) + 0.5 * Math.exp(-3 * Math.max(0, now - this.bangAt)) * (now > this.bangAt); }
}
