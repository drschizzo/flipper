// Rien ne va plus : on mise (rouge, noir, pair, impair, et le plein que fait défiler le tourniquet), on monte l'escalier, et le
// numéro parle. Le sabot joue une vraie main de vingt-et-un ; le coffre garde les billes ; la colonne de jetons gonfle la mise.
import { Game as Base, money } from '../../kit/game.js';
import { ByMissions } from '../../kit/act.js';
import { WithEngine } from '../../kit/engines.js';
import { ORDER, color } from './plan.js';

const MAIN = ['orbite-g', 'corniche', 'sabot', 'escalier', 'coffre', 'jetons'];
export const RULES = {
  main: MAIN,
  modes: [
    { name: 'LE SYSTÈME', goal: 'TROIS LANCERS DE ROULETTE', need: 3, time: 90, scene: 'roulette', lit: ['escalier'], by: 'numero' },
    { name: 'LE SALON PRIVÉ', goal: 'SABOT ET JETONS', need: 4, time: 60, scene: 'cartes', lit: ['sabot', 'jetons'] },
    { name: 'LE RALLYE', goal: 'CORNICHE ET COULOIR', need: 4, time: 60, scene: 'auto', lit: ['corniche', 'orbite-g'] },
    { name: 'LES BANDITS MANCHOTS', goal: 'FAITES TOURNER LES ROULEAUX', need: 18, time: 60, scene: 'rouleaux', lit: ['machine'], by: 'bouee' },
    { name: 'LE TRICHEUR', goal: 'IL CHANGE DE TABLE', need: 3, time: 60, scene: 'dame', roam: true },
    { name: 'LE GRAND JEU', goal: 'TOUS LES SALONS', need: 6, time: 80, scene: 'jetons', each: MAIN },
  ],
  intro: 'roulette', modeWon: 'FAITES CHARLEMAGNE !', captiveBack: 'TOUT LE TAPIS !', extraSub: 'POURBOIRE DE LA MAISON',
  up: ['orbite-g'],
  labels: { escalier: ['LE GRAND ESCALIER', 100000], corniche: ['LA CORNICHE', 200000], sabot: ['LE SABOT', 100000], coffre: ['LE COFFRE', 500000], jetons: ['LA COLONNE', 100000], 'orbite-g': ['LE PROMENOIR', 150000], machine: ['LE BANDIT MANCHOT', 200000], pair: ['PAIR', 75000], impair: ['IMPAIR', 75000] },
  multis: {
    banque: { balls: 3, title: 'LE COFFRE A SAUTÉ !', sub: 'ESCALIER, CORNICHE, SABOT', scene: 'dynamite', jack: ['escalier', 'corniche', 'sabot', 'orbite-g'], value: 400000, step: 100000, superAfter: 4, superShot: 'coffre', superValue: 4000000, superSub: 'SUPER JACKPOT AU COFFRE', status: 'BANQUE OUVERTE : JACKPOTS' },
    chemin: { balls: 2, title: 'CHEMIN DE FER', sub: 'SABOT, JETONS, CORNICHE', scene: 'cartes', jack: ['sabot', 'jetons', 'corniche'], value: 300000, step: 100000, status: 'CHEMIN DE FER : SABOT, JETONS' },
  },
  ledger: { hole: 'sabot', big: 'banque', small: 'chemin', names: { missions: 'LES SALONS', grand: 'LE SUPER JACKPOT', petit: 'LE CHEMIN DE FER', jouet: 'LA MARTINGALE', adresse: 'L’ADRESSE', folie: 'LA GRANDE FOLIE' } },
  final: { name: 'LE DRAP NOIR', sub: 'LA BANQUE SAUTE : TOUS LES TIRS', shot: 'escalier', scene: 'drap', balls: 4, lit: ['LA BANQUE TREMBLE', 'VISEZ LE SABOT'], last: 'TOUT SUR LE ZÉRO : L’ESCALIER !', win: 'LA BANQUE A SAUTÉ', winSub: 'ON VOILE LA TABLE : 50 000 000', lost: ['LA MAISON RESPIRE', 'RETOUR AU SABOT'] },
};
/** Dans la descente : deux de ces cinq missions, puis celui qui n'a jamais perdu. */
export const ACT = {
  balls: [20e6, 48e6], dare: 'sabot', need: 6, full: 30, guard: 4, main: MAIN, choices: ['corniche', 'sabot', 'escalier'], pick: 'UN TIR, UN BONUS', fall: 'PLONGEZ SOUS LE TAPIS', scene: 'roulette',
  missions: [
    { name: 'LE SYSTÈME DU PROFESSEUR', scene: 'roulette', steps: [
      { shots: ['pair', 'impair'], text: 'COUVREZ PAIR ET IMPAIR' }, { shots: ['couleur'], need: 2, text: 'PUIS UNE COULEUR' }, { shots: ['tourniquet'], need: 8, text: 'CHERCHEZ VOTRE PLEIN' }, { shots: ['escalier'], text: 'RIEN NE VA PLUS' }] },
    { name: 'L’AS DANS LA MANCHE', scene: 'cartes', steps: [
      { shots: ['sabot'], text: 'OBSERVEZ SES MAINS' }, { shots: ['proie'], need: 4, twist: 'proies', text: 'SES AS S’ENVOLENT' }, { shots: ['corniche', 'orbite-g'], need: 1, time: 35, text: 'IL FUIT EN AUTO !' }, { shots: ['sabot'], text: 'RENDEZ-LUI SES CARTES' }] },
    { name: 'MINUIT AU COFFRE', scene: 'dynamite', steps: [
      { shots: ['porte'], need: 3, do: 'seal_', text: 'ÉCOUTEZ LA SERRURE' }, { shots: ['bouee'], need: 5, text: 'FAITES DU BRUIT AILLEURS' }, { shots: ['coffre'], do: 'blast', text: 'ENTREZ DANS LE COFFRE' }, { shots: ['corniche'], text: 'PAR LA CORNICHE, VITE' }] },
    { name: 'LE RALLYE DE LA RIVIERA', scene: 'auto', steps: [
      { shots: ['tourniquet'], need: 8, text: 'LANCEZ LE MOTEUR' }, { shots: ['orbite-g', 'corniche'], order: true, text: 'LE PROMENOIR, LA CORNICHE' }, { shots: ['bouee'], need: 5, text: 'LES LACETS DE LA TURBIE' }, { shots: ['corniche'], text: 'L’ARRIVÉE EST EN HAUT' }] },
    { name: 'UNE NUIT DE CHANCE', scene: 'jetons', steps: [
      { shots: ['couleur'], need: 3, text: 'JETEZ VOS LOUIS' }, { shots: ['jetons'], need: 2, text: 'RAMASSEZ LA COLONNE' }, { shots: ['martingale'], need: 1, do: 'rouse', text: 'TENTEZ LA MARTINGALE' }, { shots: ['escalier'], text: 'ET TOUT SUR LA ROULETTE' }] },
  ],
  boss: { name: 'LE BARON ZÉRO', scene: 'drap', steps: [
    { shots: ['couleur'], need: 3, text: 'SUIVEZ SA MISE' }, { shots: ['sabot', 'corniche', 'escalier'], order: true, text: 'TROIS, SEPT, AS' }, { shots: ['coffre'], own: true, do: 'blast', text: 'PRENEZ SA RÉSERVE' },
    { shots: ['orbite-g', 'corniche', 'sabot', 'jetons'], need: 6, text: 'IL DOUBLE : TOUS LES SALONS' }, { shots: ['escalier'], own: true, text: 'TOUT SUR LE ZÉRO !' }] },
  twists: { proies: ['LES CARTES VOLENT', 'TOUCHEZ-EN TROIS'], canon: ['LE CANON DE MIDI', 'VISEZ UN GRAND TIR'], miroirs: ['LE SALON DES GLACES', 'TRAVERSEZ-EN DEUX'], griffe: ['LE GRAND RÂTEAU', 'ARRACHEZ-LUI LA BILLE'], colosse: ['LA DAME DE PIQUE', 'FRAPPEZ-LA TROIS FOIS'] },
  lessons: [
    { name: 'LE GRAND ESCALIER', text: 'Montez la rampe du milieu : elle verse la bille dans la roulette.', steps: [{ shots: ['escalier'], need: 2, text: 'LE GRAND ESCALIER' }] },
    { name: 'LA CORNICHE', text: 'Montez la rampe de gauche, avec le batteur droit.', steps: [{ shots: ['corniche'], need: 2, text: 'LA CORNICHE' }] },
    { name: 'FAITES VOS JEUX', text: 'Deux mises, puis l’escalier, sans perdre la bille.', same: true, steps: [{ shots: ['couleur', 'pair', 'impair'], need: 2, text: 'DEUX MISES' }, { shots: ['escalier'], text: 'L’ESCALIER' }] },
    { mission: 0, text: 'Une mission entière : pair, impair, une couleur, le plein, l’escalier.' },
    { boss: true, text: 'Ruinez le baron en trois billes.' },
  ],
};
export const NOTICE = {
  lead: 'Monte-Carlo, 1913. Misez avant de lancer : la bille monte l’escalier, tombe dans la roulette, et son numéro décide de la sortie.',
  multis: { banque: ['porte', 'Trois coups ouvrent la porte ; le coffre garde alors la bille. Recommencez : à la seconde, il saute.'], chemin: ['sabot', 'Gagnez trois mains de vingt-et-un, ou faites 21 du premier coup.'] },
  engine: ['martingale', 'Trois fois la colonne de jetons, et elle monte jusqu’au plafond. Chaque coup double la mise ; au quatrième, elle vaut 4 millions.'],
  more: [
    ['roulette', 'La roulette', 'Une mise gagnée paie et rend la bille par le rail de gauche ; perdue, elle ressort au pied du sabot. Quand la bille hésite entre deux cases, un batteur la pousse du râteau : gauche ou droite.'],
    ['couleur', 'Les mises', 'Rouge et noir au milieu, pair et impair sur les flancs. Le tourniquet fait défiler votre plein : s’il sort, 3 millions.'],
    ['sabot', 'Le vingt-et-un', 'Deux cartes, puis à vous : batteur gauche, carte ; batteur droit, vous restez.'],
    ['machine', 'Le bandit manchot', 'Chaque bouée avance un rouleau. Trois figures semblables : le bac se vide.'],
    ['mezzanine', 'La mezzanine', 'Le tour par la gauche mène au batteur du haut. Son coup suivant compte double.'],
  ],
};
export const ENGINE = { key: 'martingale', name: 'LA MARTINGALE', sub: 'FRAPPEZ LA COLONNE, DOUBLEZ', arm: ['jetons'], need: 3, span: 45, avoid: [], won: 'LA MARTINGALE PASSE' };
/** Les figures des rouleaux. */
export const REELS = ['7', 'cloche', 'cerise', 'citron', 'fer', 'etoile'];
const FACE = { 7: 'TROIS SEPT', cloche: 'TROIS CLOCHES', cerise: 'TROIS CERISES', citron: 'TROIS CITRONS', fer: 'TROIS FERS À CHEVAL', etoile: 'TROIS ÉTOILES' };
const BETS = ['rouge', 'noir', 'pair', 'impair'];
const word = { rouge: 'ROUGE', noir: 'NOIR', pair: 'PAIR', impair: 'IMPAIR', plein: 'PLEIN' };
const total = (hand) => { let t = hand.reduce((s, c) => s + Math.min(10, c.v === 1 ? 11 : c.v), 0), a = hand.filter((c) => c.v === 1).length; while (t > 21 && a--) t -= 10; return t; };

export class Game extends WithEngine(ByMissions(Base, ACT), ENGINE) {
  constructor(world) { super(world, RULES); }
  fresh() {
    this.shut();
    Object.assign(this, { bets: new Set(), full_: 7, stake: 150000, raiseAt: 0, spun: 0, result: null, resultAt: -9, hand: [], bank_: [], deal_: null, hands: 0, cracks: 0, locked_: 0, openUntil: 0, reels: [0, 1, 2], reelAt: [-9, -9, -9], threeAt: -9, high: 0, chips: 0, blastAt: -9, ups_: [] });
    this.table.wheel.clear();
    this.table.vault.closed = true;
  }
  ready() {
    super.ready();
    this.table.well.since = 0;
    this.skill = { target: Math.floor(this.now * 7) % 2, until: Infinity };
  }
  dice(n, k = 1) { return Math.floor(Math.abs(Math.sin(this.now * 917.3 * k + this.score * 1e-5 + k)) * 1e6) % n; }

  event(e) {
    if (e.type === 'roulette') return this.croupier(e), true;
    if (e.type === 'jetons') return this.pile(e), true;
    if (e.type === 'mec') { if (e.name === 'porte') this.knock(); return true; }
    if (e.type === 'drop') return this.wager(e.shape.index ? 'noir' : 'rouge', e.shape.index), true;
    if (e.type === 'target' && (e.name === 'pair' || e.name === 'impair')) { this.bet(e.name); return false; }
    if (e.type === 'target' && e.name === 'machine') { this.arm(); return false; }
    if (e.type === 'spin') this.full_ = (this.full_ + 1) % ORDER.length;
    if (e.type === 'bumper') this.reel(Number(e.name.at(-1)) - 1);
    if (e.type === 'hole') return e.name === 'coffre' ? this.strongbox(e.hole, e.ball) : this.shoe(e.hole, e.ball), true;
    if (e.type === 'sensor' && e.name === 'mezzanine') { if (e.ball.vy < 0 && !e.ball.track) this.high = this.now + 5; return true; }
    return false;
  }

  // ── Les mises
  bet(kind) {
    const fresh = !this.bets.has(kind);
    this.bets.add(kind);
    this.stake = Math.min(2000000, this.stake + (fresh ? 50000 : 25000));
    return fresh;
  }
  wager(kind, i) {
    this.sound('drop');
    this.chain('couleur');
    this.flash.set('couleur', this.now + 0.6);
    this.add(75000);
    const fresh = this.bet(kind);
    if (this.skill?.target === i) this.win('TIR D’ADRESSE', 1500000);
    this.skill = null;
    this.raiseAt = this.now + 1.6;
    this.progress('couleur');
    if (!this.nested && !this.mode && !this.multi) this.say(fresh ? `MISE SUR ${word[kind]}` : `${word[kind]}, ENCORE`, `EN JEU : ${money(this.stake)}`, 1.4);
  }
  pile(e) {
    const n = e.n;
    this.chips += n;
    this.stake = Math.min(2000000, this.stake + 25000 * n);
    this.shot('jetons', 25000 * n);
    if (!this.nested && !this.mode && !this.multi && !this.gear_.on) this.say(`${n} JETONS`, `EN JEU : ${money(this.stake)}`, 1.4, 'jetons');
  }
  _martingale(e, keys, q) {
    if (e.type !== 'jetons' || !q.on) return;
    if (q.goal === null) { q.goal = 0; return; } // le coup qui l'a réveillée ne compte pas
    q.goal++;
    const won = 150000 * 2 ** q.goal;
    if (q.goal >= 4) return this.mastered(won, `SEIZE FOIS LA MISE : ${money(won)}`);
    this.add(won);
    q.until = Math.max(q.until, this.now + 12);
    this.say(`MISE ×${2 ** q.goal}`, `ENCORE ${4 - q.goal} COUPS`, 1.8, 'jetons');
    this.sound('step', q.goal * 2);
  }
  rouse() { super.rouse(); if (this.gear_.on && this.nested) this.gear_.goal = 0; }

  // ── La roulette
  croupier(e) {
    if (e.name === 'lancee') {
      if (!this.bets.size) this.bets.add('rouge'); // la maison mise pour vous
      if (!this.multi && !this.offer && !this.open) this.say('RIEN NE VA PLUS', `${[...this.bets].map((k) => word[k]).join(', ')} · PLEIN ${this.full_}`, 3, 'roulette');
      this.sound('ready');
    }
    if (e.name === 'doute') { this.sound('warning'); if (!this.offer && !this.open) this.say(`${e.pair[0]}  OU  ${e.pair[1]} ?`, 'UN BATTEUR : LE RÂTEAU', 1.4, null); }
    if (e.name === 'rateau') this.sound('step', 3);
    if (e.name === 'numero') this.number(e.n, e.ball);
    if (e.name === 'rendue') this.protect();
  }
  number(n, ball) {
    const hue = color(n), won = [];
    if (n && this.bets.has(hue)) won.push(hue);
    if (n && this.bets.has(n % 2 ? 'impair' : 'pair')) won.push(n % 2 ? 'impair' : 'pair');
    const full = n === this.full_;
    this.result = { n, hue, won, full };
    this.resultAt = this.now;
    this.spun++;
    ball.wheel.won = won.length > 0 || full;
    const call = n ? `${n}, ${word[hue]}, ${n % 2 ? 'IMPAIR' : 'PAIR'}` : 'ZÉRO';
    this.bets.clear();
    this.progress('numero');
    if (full) this.win(`${call} : EN PLEIN !`, 3000000 + this.stake, null, 'roulette', 'super');
    else if (won.length) {
      const pay = this.stake * won.length;
      this.shot('roulette', pay);
      if (!this.offer && !this.open) this.say(call, `${won.map((k) => word[k]).join(' ET ')} : ${money(pay)}`, 2.6, 'roulette');
      this.sound('jackpot');
    } else { this.add(100000); this.stake = Math.max(150000, Math.round(this.stake / 1e5) * 5e4); if (!this.offer && !this.open) this.say(call, n ? 'LA BANQUE RAMASSE' : 'TOUT POUR LA MAISON', 2.2, null); this.sound('groan', 0); }
    if (full || won.length > 1) this.stake = Math.max(150000, Math.round(this.stake / 2e5) * 1e5);
  }

  // ── Le vingt-et-un : deux cartes, puis carte ou reste
  card() { return { v: 1 + this.dice(13, 3 + this.hand.length + 5 * this.bank_.length), s: this.dice(4, 7 + this.hand.length), at: this.now }; }
  shoe(h, b) {
    this.flash.set('sabot', this.now + 1);
    this.chain('sabot');
    const paid = this.pays('sabot');
    if (this.modeLit && !this.mode && !this.multi && (this.ready4final || this.spun + this.hands + this.chips > 0)) { this.startMode(); this.protect(); return h.eject(b, 2.4); }
    if (this.multi || paid || this.offer || this.open || this.bout || this.deal_ || this.mode?.final) { this.add(150000); return h.eject(b, 0.9); }
    this.add(100000);
    this.hand = []; this.bank_ = [];
    this.deal_ = { b, h, at: this.now + 0.25, state: 'donne', until: 0 };
    if (!this.nested || this.now > this.message?.until - 1.5) this.say('LE SABOT', 'LE CROUPIER DISTRIBUE', 1.4, 'cartes');
  }
  /** La main avance toute seule ; seuls « carte » et « reste » sont au joueur. */
  dealing(now, press) {
    const d = this.deal_, t = total(this.hand);
    if (!d) return;
    if (d.b.held !== d.h) return void (this.deal_ = null);
    if (d.state === 'donne' && now > d.at) {
      this.hand.push(this.card()); this.sound('step', this.hand.length);
      d.at = now + 0.42;
      if (this.hand.length === 1) this.bank_.push({ ...this.card(), v: 2 + this.dice(9, 11) });
      if (this.hand.length === 2) { if (total(this.hand) === 21) return this.settle('BLACKJACK !', 2000000, true); this.ask(); }
    } else if (d.state === 'choix') {
      if (press === 1) { this.hand.push(this.card()); this.sound('step', this.hand.length); const n = total(this.hand); if (n > 21) return this.settle(`${n} : VOUS SAUTEZ`, 0); if (n === 21 || this.hand.length === 5) return this.stay_(); this.ask(); } else if (press === -1 || now > d.until) this.stay_();
    } else if (d.state === 'banque' && now > d.at) {
      const k = total(this.bank_);
      if (k < 17 && this.bank_.length < 5) { this.bank_.push(this.card()); this.sound('step', 0); d.at = now + 0.45; } else if (k > 21) this.settle(`${t} : LA BANQUE SAUTE`, 800000);
      else if (t > k) this.settle(`${t} CONTRE ${k} : GAGNÉ`, 500000 + 100000 * Math.max(0, t - 16));
      else if (t === k) this.settle(`${t} PARTOUT : ÉGALITÉ`, 200000, false, true);
      else this.settle(`${t} CONTRE ${k} : PERDU`, 0);
    }
  }
  ask() { const d = this.deal_; Object.assign(d, { state: 'choix', until: this.now + 3 }); this.say(`VOUS AVEZ ${total(this.hand)}`, 'GAUCHE : CARTE · DROITE : RESTE', 3, null); }
  stay_() { Object.assign(this.deal_, { state: 'banque', at: this.now + 0.35 }); }
  settle(text, points, natural = false, even = false) {
    const { b, h } = this.deal_;
    this.deal_ = null;
    this.handAt = this.now;
    this.protect();
    h.eject(b, 1.1);
    if (!points || even) { this.add(points || 50000); this.say(text, even ? 'CHACUN REPREND SA MISE' : 'LE RÂTEAU PASSE', 1.8, null); return this.sound('groan', 0); }
    this.hands += natural ? 3 : 1;
    this.win(text, points, null, 'cartes');
    if (this.nested) return this.deal(4);
    if (this.hands >= 3 && !this.multi && !this.mode?.final) { this.hands = 0; this.after(1, () => { if (!this.multi && !this.over && !this.tilted) this.begin('chemin'); }); } else if (this.hands < 3) this.after(1.9, () => { if (!this.multi && !this.mode) this.say(this.hands > 1 ? 'DEUX MAINS GAGNÉES' : 'UNE MAIN GAGNÉE', this.hands > 1 ? 'ENCORE UNE : CHEMIN DE FER' : 'À TROIS : CHEMIN DE FER', 1.8, null); });
  }

  // ── Le coffre
  get unlocked() { return !this.table.vault.closed; }
  knock() {
    if (this.unlocked) return;
    this.add(75000);
    this.sound('drop');
    this.flash.set('porte', this.now + 0.5);
    this.chain('porte');
    this.cracks++;
    if (this.nested) return;
    if (this.cracks < 3) return void (!this.mode && !this.multi && this.say('LA SERRURE CLIQUETTE', this.cracks < 2 ? 'ENCORE DEUX COUPS' : 'ENCORE UN COUP', 1.5));
    this.unlock(25);
    this.say('LE COFFRE EST OUVERT', this.locked_ ? 'UNE BILLE : IL SAUTE' : 'IL GARDE DEUX BILLES', 2.4, 'dynamite');
    this.sound('ready');
  }
  unlock(span) { this.cracks = 3; this.openUntil = this.now + span; this.table.vault.closed = false; }
  /** Pour une mission : la porte est ouverte, et le reste. */
  blast() { this.blastAt = this.now; this.unlock(Infinity); this.sound('fanfare', 0); }
  seal_() { this.cracks = 0; this.openUntil = 0; this.table.vault.closed = true; }
  strongbox(h, b) {
    this.flash.set('coffre', this.now + 1);
    this.chain('coffre');
    const paid = this.pays('coffre');
    if (this.over || this.nested || paid || this.multi || this.mode?.final) {
      if (!paid) { this.add(300000); if (!this.nested) this.say('LE COFFRE', money(300000), 1.6, 'dynamite'); }
      if (!this.multi && !this.nested) this.seal_();
      return h.eject(b, 1);
    }
    this.add(400000);
    this.sound('lock', this.locked_ + 1);
    this.seal_();
    if (!this.locked_) {
      this.locked_ = 1;
      b.locked = true;
      this.say('UNE BILLE AU COFFRE', 'LA PROCHAINE LE FAIT SAUTER', 2.8, 'dynamite');
      this.saveUntil = Math.max(Number.isFinite(this.saveUntil) ? this.saveUntil : 0, this.now + 10);
      if (!this.playing.length && !this.queue.length) this.serve(true);
      return;
    }
    this.explode(b);
  }
  explode() {
    this.locked_ = 0;
    this.blastAt = this.now;
    this.unlock(4);
    const { coffre } = this.table.hole;
    coffre.balls.forEach((o, i) => { o.locked = false; coffre.eject(o, 1.2 + 0.7 * i); });
    this.begin('banque');
    this.world.emit('mec', { name: 'explosion', voice: 'tonnerre', x: coffre.x, y: coffre.y, strength: 1.6 });
  }
  finalBegins() { this.unlock(Infinity); this.blastAt = this.now; for (const o of this.table.hole.coffre.balls) if (o.locked) { o.locked = false; this.table.hole.coffre.eject(o, 1.5); } this.locked_ = 0; }
  calmed() { this.seal_(); }
  tilts() { super.tilts(); this.deal_ = null; }

  // ── Le bandit manchot
  reel(i) {
    this.reels[i] = (this.reels[i] + 1) % REELS.length;
    this.reelAt[i] = this.now;
    this.lineUp();
  }
  arm() { this.armAt = this.now; for (let i = 0; i < 3; i++) { this.reels[i] = (this.reels[i] + 1 + this.dice(5, i + 2)) % REELS.length; this.reelAt[i] = this.now + 0.25 * i; } if (this.dice(4, 9) === 0) this.reels.fill(this.reels[0]); this.lineUp(); }
  lineUp() {
    const [a, b, c] = this.reels;
    if (a !== b || b !== c || this.now < this.threeAt + 1) return;
    this.threeAt = this.now;
    this.win(FACE[REELS[a]], a ? 1000000 : 3000000, null, 'rouleaux');
  }
  special(name) {
    if (this.now < this.high && ['machine', 'jetons', 'escalier', 'orbite-g', 'corniche'].includes(name)) { this.high = 0; this.add(500000); }
    return false;
  }

  tick(now) {
    super.tick(now);
    const ups = this.world.flippers.map((f) => f.pressed), hit = this.world.flippers.find((f, i) => ups[i] && !this.ups_[i]);
    this.ups_ = ups;
    this.dealing(now, hit?.side ?? 0);
  }
  always(now) {
    const { wheel, vault, hole, pile } = this.table;
    for (const b of wheel.balls) if (b.wheel.phase === 'case' && b.wheel.t > 0.6 && b.wheel.won === undefined) b.wheel.won = false;
    void pile;
    if (this.raiseAt && now > this.raiseAt) { this.raiseAt = 0; this.raiseBank('couleur'); }
    // La porte ne se referme pas sur une bille qu'elle doit encore rendre.
    if (this.openUntil === Infinity && !this.multi && !this.nested && !this.mode?.final) this.openUntil = now + 2;
    if (!vault.closed && now > this.openUntil && !this.multi && !hole.coffre.balls.some((b) => !b.locked)) this.seal_();
    if (this.multi?.kind === 'banque' && !this.over) { const on = this.multi.super; if (on && vault.closed) this.unlock(Infinity); }
    if (vault.closed && hole.coffre.balls.some((b) => !b.locked)) vault.closed = false;
  }
  paused() { return super.paused() || this.table.wheel.balls.length > 0; }
  where() {
    if (this.deal_) return 'GAUCHE : CARTE · DROITE : RESTE';
    if (this.unlocked) return `COFFRE OUVERT · ${Math.max(0, Math.ceil(this.openUntil - this.now))} s`;
    const b = [...this.bets].map((k) => word[k][0] + word[k].slice(1).toLowerCase());
    return b.length ? `${b.join(' ').toUpperCase()} · ${money(this.stake)}` : 'FAITES VOS JEUX';
  }
  place() { return this.open ? 'ouvert' : null; }
  wants(shot) {
    if (this.table.pile.out && shot === 'jetons') return true;
    if (shot === 'coffre' && this.unlocked && !this.multi) return true;
    if (this.multi || this.mode?.final) return null;
    if (shot === 'escalier') return this.bets.size > 1 ? true : null;
    if (shot === 'sabot') return this.modeLit && !this.mode ? true : null;
    return null;
  }
  lamp(name, n, blink) {
    if (name.startsWith('mise-')) return this.now < this.resultAt + 2.4 && this.result?.won.includes(BETS[n - 1]) ? blink(7) : this.bets.has(BETS[n - 1]) ? 1 : this.skill?.target === n - 1 ? blink(6) : 0.07;
    if (name.startsWith('verrou-')) return this.unlocked ? blink(5) : this.cracks >= n ? 1 : 0.06;
    if (name.startsWith('garde-')) return this.multi?.kind === 'banque' ? blink(7) : this.locked_ >= n ? 1 : 0.05;
    if (name.startsWith('double-')) return this.gear_.on ? ((this.gear_.goal ?? 0) >= n ? 1 : blink(3)) : this.gear_.prime >= n ? 1 : 0.05;
    if (name.startsWith('main-')) return this.multi?.kind === 'chemin' ? blink(6) : this.hands >= n ? 1 : 0.06;
    return 0.1;
  }
  mood(now) { return 0.85 + 0.05 * Math.sin(now * 2.3) + (this.multi ? 0.45 : 0) + (this.table.wheel.balls.length ? 0.25 : 0) + 1.6 * Math.exp(-Math.max(0, now - this.blastAt) * 2.2); }
}
export { total };
