// Don Quichotte : les romans lui montent à la tête. La folie pleine, les moulins deviennent des géants : le grand moulin ouvre
// alors le combat à trois billes. Le reste du temps, on charge à la lance, on disperse les moutons, on coiffe un plat à barbe.
import { Game as Base, allDown, money } from '../../kit/game.js';
import { ByMissions } from '../../kit/act.js';
import { WithEngine } from '../../kit/engines.js';

const MAIN = ['chevauchee', 'lice', 'moulin', 'sierra', 'auberge', 'orbite-d'];
export const RULES = {
  main: MAIN,
  modes: [
    { name: 'LES DEUX ARMÉES', goal: 'DISPERSEZ LES MOUTONS', need: 5, time: 60, scene: 'moutons', lit: ['mouton'], by: 'mouton' },
    { name: 'CENT BRAS ET PLUS', goal: 'FRAPPEZ LES PETITS MOULINS', need: 15, time: 60, scene: 'moulin', lit: ['petits'], by: 'bouee' },
    { name: 'ARMÉ CHEVALIER', goal: 'LA LICE ET LE MOULIN', need: 3, time: 60, scene: 'lance', lit: ['lice', 'moulin'] },
    { name: 'LA PÉNITENCE', goal: 'SIERRA ET CHEVAUCHÉE', need: 3, time: 60, scene: 'sierra', lit: ['sierra', 'chevauchee'] },
    { name: 'DULCINÉE DU TOBOSO', goal: 'ELLE EST AILLEURS', need: 3, time: 60, scene: 'dulcinee', roam: true },
    { name: 'L’ÎLE DE BARATARIA', goal: 'SANCHO GOUVERNE : TOUT', need: 6, time: 80, scene: 'ane', each: MAIN },
  ],
  intro: 'moulin', modeWon: 'HAUT FAIT !', extraSub: 'BAUME DE FIERABRAS',
  up: ['orbite-d', 'petits'],
  labels: { chevauchee: ['LA CHEVAUCHÉE', 250000], lice: ['LA LICE', 150000], moulin: ['LE GRAND MOULIN', 200000], sierra: ['SIERRA MORENA', 250000], auberge: ['L’AUBERGE', 150000], 'orbite-d': ['LA ROUTE DU TOBOSO', 150000], petits: ['LES PETITS MOULINS', 100000], mouton: ['UN MOUTON À TERRE', 75000] },
  multis: {
    geants: { balls: 3, title: 'CE SONT DES GÉANTS !', sub: 'TROIS BILLES : JACKPOTS', scene: 'geant', jack: ['chevauchee', 'lice', 'sierra', 'orbite-d'], value: 700000, step: 150000, superAfter: 4, superShot: 'moulin', superValue: 4000000, superSub: 'SUPER JACKPOT AU MOULIN', status: 'GÉANTS : JACKPOTS' },
    troupeau: { balls: 2, title: 'ALIFANFARON ATTAQUE', sub: 'MOUTONS, RAMPES : JACKPOT', scene: 'moutons', jack: ['mouton', 'sierra', 'chevauchee'], value: 400000, step: 100000, status: 'TROUPEAU : MOUTONS ET RAMPES' },
  },
  ledger: { hole: 'auberge', big: 'geants', small: 'troupeau', names: { missions: 'LES HAUTS FAITS', grand: 'LE SUPER JACKPOT', petit: 'LE TROUPEAU', jouet: 'LA LANCE', adresse: 'L’ADRESSE', folie: 'LA GRANDE FOLIE' } },
  final: { name: 'LA BLANCHE LUNE', sub: 'DERNIER DUEL : TOUS LES TIRS', shot: 'auberge', scene: 'lune', balls: 4, lit: ['UN CHEVALIER VOUS DÉFIE', 'RENDEZ-VOUS À L’AUBERGE'], last: 'RENTREZ AU VILLAGE', win: 'ALONSO QUIJANO LE BON', winSub: 'IL A RETROUVÉ LA RAISON', lost: ['VOUS AVEZ MORDU LA POUSSIÈRE', 'RETOUR À L’AUBERGE'] },
};
export const ACT = {
  balls: [20e6, 45e6], dare: 'auberge', need: 6, full: 30, guard: 4, main: MAIN, choices: ['chevauchee', 'moulin', 'auberge'], pick: 'UN TIR, UN BONUS', fall: 'PLONGEZ DANS LE SOLEIL', scene: 'moulin',
  missions: [
    { name: 'LA VEILLÉE D’ARMES', scene: 'livres', steps: [
      { shots: ['livre'], need: 3, do: 'shelve', text: 'LISEZ TROIS ROMANS' }, { shots: ['auberge'], text: 'UN CHÂTEAU ! ENTREZ' }, { shots: ['lice'], text: 'SOYEZ ARMÉ CHEVALIER' }] },
    { name: 'TRENTE OU QUARANTE GÉANTS', scene: 'moulin', steps: [
      { shots: ['bouee'], need: 4, text: 'PROVOQUEZ LES PETITS' }, { shots: ['lance'], need: 1, do: 'rouse', text: 'LANCE EN ARRÊT : CHARGEZ' }, { shots: ['moulin'], text: 'SUS AU PLUS GRAND' }] },
    { name: 'LES DEUX ARMÉES', scene: 'moutons', steps: [
      { shots: ['mouton'], need: 4, do: 'muster', text: 'CHARGEZ LES MOUTONS' }, { shots: ['chevauchee'], text: 'FUYEZ LES BERGERS' }, { shots: ['proie'], need: 3, twist: 'proies', text: 'RATTRAPEZ LES POULES' }] },
    { name: 'L’ARMET DE MAMBRIN', scene: 'plat', steps: [
      { shots: ['sierra'], text: 'PASSEZ LA SIERRA MORENA' }, { shots: ['moulin'], text: 'UNE AILE VOUS EMPORTE' }, { shots: ['orbite-d', 'chevauchee'], need: 1, time: 40, text: 'RATTRAPEZ LE BARBIER' }] },
    { name: 'CLAVILÈGNE LE VÉLOCE', scene: 'cheval', steps: [
      { shots: ['chevauchee'], text: 'ENFOURCHEZ LE CHEVAL DE BOIS' }, { shots: ['tourniquet'], need: 6, text: 'TOURNEZ LA CHEVILLE' }, { shots: ['sierra', 'chevauchee'], text: 'VOLEZ, LES YEUX BANDÉS' }, { shots: ['auberge'], text: 'ATTERRISSEZ' }] },
  ],
  boss: { name: 'LE GÉANT BRIARÉE', scene: 'geant', steps: [
    { shots: ['bouee'], need: 4, text: 'COUPEZ-LUI DES BRAS' }, { shots: ['lice'], text: 'DÉFIEZ-LE SUR LA LICE' }, { shots: ['moulin'], own: true, do: 'giant', text: 'IL SE LÈVE : FRAPPEZ' },
    { shots: ['chevauchee', 'sierra', 'orbite-d', 'lice'], need: 4, text: 'TENEZ BON : TOUTES LES ROUTES' }, { shots: ['moulin'], own: true, text: 'ABATTEZ LE GÉANT !' }] },
  twists: { proies: ['LES POULES DE L’AUBERGE', 'TOUCHEZ-EN TROIS'], miroirs: ['LE CHEVALIER AUX MIROIRS', 'TRAVERSEZ-EN DEUX'], tempete: ['LE VENT SE LÈVE', 'DEUX GRANDS TIRS'], colosse: ['CARACULIAMBRO', 'FRAPPEZ-LE TROIS FOIS'] },
  lessons: [
    { name: 'LE GRAND MOULIN', text: 'Tout droit, sous les ailes. L’une d’elles emporte la bille.', steps: [{ shots: ['moulin'], need: 2, text: 'LE GRAND MOULIN' }] },
    { name: 'LA SIERRA', text: 'Montez la rampe de droite ; les deux batteurs y arrivent.', steps: [{ shots: ['sierra'], need: 2, text: 'LA SIERRA MORENA' }] },
    { name: 'LA CHARGE', text: 'Livre, puis lice. Un batteur fait charger : visez l’instant où une aile est en bas.', same: true, steps: [{ shots: ['livre'], do: 'shelve', need: 1, text: 'UN ROMAN' }, { shots: ['lice'], text: 'LA LICE' }] },
    { mission: 0, text: 'Une mission entière : trois romans, l’auberge, la lice.' },
    { boss: true, text: 'Abattez le géant en trois billes.' },
  ],
};
export const NOTICE = {
  lead: 'La Manche, 1605. Un gentilhomme a trop lu. Le grand moulin emporte les billes, et le chevalier les lui envoie à la lance.',
  multis: { geants: ['moulin', 'Livres, charges et petits moulins font monter la folie. Pleine, les moulins se changent en géants pendant 40 s : visez alors le grand moulin.'], troupeau: ['mouton', 'Couchez les quatre moutons, puis passez la Sierra Morena.'] },
  engine: ['lance', 'La lice retient la bille devant Rossinante. Un batteur, et il charge : si une aile passe en bas au même instant, le coup porte. Après trois livres, il vaut 4 millions.'],
  more: [['moulin', 'Le grand moulin', 'Il monte la bille et la jette dans l’armet de Mambrin. Le tir suivant paie triple.'], ['sancho', 'Sancho et son âne', 'En travers du chemin du haut, il envoie la bille une fois aux petits moulins, une fois au batteur de droite. Le bousculer rend 5 s de folie ou de mission.'], ['livre', 'Les romans', 'Trois livres abattus : la folie monte d’un coup, et la lance s’arme.'], ['auberge', 'L’auberge', 'Elle donne les missions, et la bille en plus quand elle est allumée.'], ['mouton', 'Les moutons', 'Quatre à terre : 1 million, et la Sierra ouvre une seconde bille.']],
};
export const ENGINE = { key: 'lance', name: 'LA LANCE EST PRÊTE', sub: 'À LA LICE !', arm: ['livre'], need: 3, span: 45, avoid: [], won: 'LE COUP A PORTÉ' };
export const MAD = 24; // folie pleine
const SPELL = 40; // (s) de géants

export class Game extends WithEngine(ByMissions(Base, ACT), ENGINE) {
  constructor(world) { super(world, RULES); }
  fresh() {
    this.shut();
    Object.assign(this, { folly: 0, giantsUntil: 0, helmUntil: 0, helmAt: -9, flockAt: 0, flockLit: false, routs: 0, booksAt: 0, brayAt: -9, chargeAt: -9, hitAt: -9, fallAt: -9, dustAt: -9, innAt: -9 });
    for (const s of this.table.sheep) s.down = false;
  }
  ready() {
    super.ready();
    this.table.well.since = 0;
    this.skill = { target: 'mouton', until: Infinity };
  }
  /** Les moulins sont-ils des géants, en ce moment ? */
  get giants() { return !this.over && !this.tilted && (this.now < this.giantsUntil || this.multi?.kind === 'geants' || !!this.mode?.final || (this.nested && this.woke)); }
  /** La folie, de 0 à 1. */
  get fever() { return this.giants ? 1 : this.folly / MAD; }
  event(e) {
    if (e.type === 'mec') return this.works(e), true;
    if (e.type === 'duck') return this.sheep(e), true;
    if (e.type === 'drop') return this.read(e), true;
    if (e.type === 'hole') return this.inn(e.hole, e.ball), true;
    if (e.type === 'bumper') { this.rave(0.35); if (this.giants) this.add(50000); }
    if (e.type === 'sensor') {
      if (e.name === 'plat') return this.helm(), true;
      if (e.name === 'sancho-g' || e.name === 'sancho-d') { const d = this.table.donkey; d.side = e.name === 'sancho-d' ? 1 : 0; d.turnAt = this.now + 1; return true; }
    }
    return false;
  }
  works(e) {
    if (e.name === 'lice') { this.shot('lice'); this.protect(); this.after(0.05, () => this.table.engine.ball && this.say(this.gear_.on ? 'LANCE EN ARRÊT' : 'EN GARDE !', 'UN BATTEUR : CHARGEZ', 5, 'lance')); }
    if (e.name === 'charge') { this.chargeAt = this.now; this.sound('ready'); }
    if (e.name === 'pied') { this.rave(1.5); this.protect(); this.shot('moulin'); }
    if (e.name === 'cueillie' && this.now < this.giantsUntil && !this.multi && !this.nested && !this.mode?.final) { this.giantsUntil = 0; this.begin('geants'); }
    if (e.name === 'sancho') this.bray(e);
  }
  _lance(e, keys, q) {
    if (e.type !== 'mec') return;
    if (e.name === 'touche') {
      this.hitAt = this.now;
      this.rave(4);
      this.sound('fanfare', 0);
      if (q.on || (this.nested && this.aims().includes('lance'))) this.mastered(4000000, 'EN PLEIN DANS L’AILE');
      else this.win('LE COUP A PORTÉ', 1500000, null, 'lance');
    }
    if (e.name === 'chute') { this.fallAt = this.now; this.rave(2); this.add(200000); this.protect(); this.say('DÉSARÇONNÉ', 'VISEZ L’INSTANT OÙ L’AILE PASSE', 2.4, 'chute'); this.sound('groan', 1); }
  }
  /** Le tir qui suit l'armet paie triple. */
  shot(name, points) {
    const crowned = this.now < this.helmUntil && !this.inside(`armet ${name}`, 0.05) && MAIN.includes(name) && name !== 'moulin';
    if (crowned) { this.helmUntil = 0; points = 3 * (points ?? RULES.labels[name][1]); }
    super.shot(name, points);
    if (crowned) { this.add(500000); this.sound('fanfare', 0); }
  }
  helm() {
    if (this.inside('plat', 1.5)) return;
    this.helmAt = this.now;
    this.helmUntil = this.now + 14;
    this.made = 'plat';
    this.add(250000);
    this.say('L’ARMET DE MAMBRIN', 'PROCHAIN GRAND TIR ×3', 2.2, 'plat');
    this.sound('lock', 1);
  }
  /** La folie monte ; pleine, les moulins se dressent. */
  rave(n) {
    if (this.giants || this.nested || this.multi) return;
    this.folly = Math.min(MAD, this.folly + n);
    if (this.folly < MAD) return;
    this.folly = 0;
    this.giantsUntil = this.now + SPELL;
    this.after(1.2, () => { if (this.now < this.giantsUntil) { this.say('DES GÉANTS !', 'VISEZ LE GRAND MOULIN', 3.4, 'geant'); this.sound('mode', 2); } });
  }
  giant() { this.sound('groan', 2); }
  shelve() { this.raiseBank('livre'); this.booksAt = 0; }
  muster() { for (const s of this.table.sheep) s.down = false; this.flockAt = 0; }
  read(e) {
    this.sound('drop');
    this.add(75000);
    this.chain('livre');
    this.rave(1.5);
    const list = this.bank('livre'), left = list.filter((d) => !d.down).length;
    if (left) return void (this.nested || this.mode || this.multi || this.say(['AMADIS DE GAULE', 'TIRANT LE BLANC', 'PALMERIN D’OLIVE'][e.shape.index], `ENCORE ${left} ROMAN${left > 1 ? 'S' : ''}`, 1.4, 'livres'));
    this.booksAt = this.now + 4;
    this.add(500000);
    this.rave(3);
  }
  sheep() {
    this.dustAt = this.now;
    this.rave(0.5);
    if (this.skill) this.win('TIR D’ADRESSE', 1500000);
    this.skill = null;
    this.flash.delete('tir mouton');
    this.shot('mouton');
    if (!this.table.sheep.every((s) => s.down)) return;
    this.flockAt = this.now + 2.5;
    this.routs++;
    this.add(1000000);
    this.after(1.2, () => {
      if (!this.nested && !this.multi && !this.mode?.final) { this.flockLit = true; this.say('L’ARMÉE EN DÉROUTE', 'SIERRA : SECONDE BILLE', 2.6, 'moutons'); } else this.say('L’ARMÉE EN DÉROUTE', money(1000000), 2, 'moutons');
      this.sound('ready');
    });
  }
  bray(e) {
    void e;
    if (this.inside('ane', 1)) return;
    this.brayAt = this.now;
    this.add(100000);
    this.made = 'sancho';
    if (this.now < this.giantsUntil) { this.giantsUntil += 5; return this.say('MAIS, MONSIEUR…', 'GÉANTS : + 5 SECONDES', 1.6, 'ane'); }
    if (this.mode && !this.mode.final) { this.mode.until += 5; return this.say('SANCHO PATIENTE', '+ 5 SECONDES', 1.6, 'ane'); }
    if (!this.nested && !this.multi) this.say('HI-HAN !', 'SANCHO CHANGE DE CÔTÉ', 1.4, 'ane');
  }
  special(name) {
    if (name === 'sierra' && this.flockLit && !this.nested && !this.multi && !this.mode?.final) { this.flockLit = false; this.progress('sierra'); this.begin('troupeau'); return true; }
    return false;
  }
  inn(h, b) {
    this.innAt = this.now;
    this.flash.set('auberge', this.now + 1);
    this.chain('auberge');
    if (this.extraLit) { this.extraLit = false; this.extra++; this.say('BILLE EN PLUS', RULES.extraSub, 3, 'jackpot'); this.sound('fanfare', 0); return h.eject(b, 2); }
    if (this.pays('auberge')) return h.eject(b, 1.4);
    if (this.modeLit && !this.mode && !(this.multi && this.ready4final)) return this.startMode(), h.eject(b, 3);
    this.add(150000);
    if (!this.nested) this.say('L’AUBERGE', 'QUEL BEAU CHÂTEAU !', 1.8, 'auberge');
    h.eject(b, 1.2);
  }
  always(now) {
    const { mill, flock, sheep } = this.table;
    mill.base = this.giants ? 2.3 : 1.55;
    flock.pace = this.over ? 0.5 : this.multi?.kind === 'troupeau' ? 1.7 : 1;
    if (this.over) return;
    if (this.booksAt && now > this.booksAt) this.shelve();
    if (this.flockAt && now > this.flockAt) this.muster();
    if (this.giantsUntil && now > this.giantsUntil && !this.multi) { this.giantsUntil = 0; this.say('DES MOULINS…', 'CE N’ÉTAIENT QUE DES MOULINS', 2.4, 'moulin'); this.sound('drain'); }
    void sheep;
  }
  search() { super.search(); }
  place() { return this.open ? 'ouvert' : null; }
  where() { return this.now < this.giantsUntil ? `GÉANTS ! LE MOULIN · ${Math.ceil(this.giantsUntil - this.now)} s` : this.flockLit ? 'SIERRA : SECONDE BILLE' : `FOLIE ${Math.floor(100 * this.fever)} %`; }
  wants(shot) {
    if (shot === 'lice' && this.table.engine.out) return true;
    if (this.multi || this.mode?.final) return null;
    if (shot === 'moulin') return this.now < this.giantsUntil ? true : null;
    if (shot === 'sierra') return this.flockLit ? true : null;
    if (shot === 'auberge') return (this.modeLit && !this.mode) || this.extraLit ? true : null;
    if (shot === 'livre') return !this.table.engine.out && !this.giants;
    return null;
  }
  lamp(name, n, blink) {
    if (name.startsWith('livre-')) return this.bank('livre')[n - 1].down ? 1 : 0.07;
    if (name.startsWith('mouton-')) return this.multi?.kind === 'troupeau' ? blink(6) : this.table.sheep.filter((s) => s.down).length >= n ? 1 : 0.07;
    if (name.startsWith('folie-')) return this.giants ? ((this.now * 3 - n * 0.16) % 1 < 0.6 ? 1 : 0.15) : this.fever >= n / 9 ? 1 : this.fever > (n - 1) / 9 ? 0.45 : 0.05;
    if (name === 'armet') return this.now < this.helmUntil ? blink(4) : 0.05;
    if (name === 'troupeau') return this.flockLit ? blink(3) : 0.05;
    return 0.1;
  }
  mood(now) { return 0.8 + 0.1 * Math.sin(now * 0.8) + (this.giants ? 0.5 + 0.2 * Math.sin(now * 4) : 0) + 1.1 * Math.exp(-Math.max(0, now - this.hitAt) * 2); }
}
