// La Fête des morts : garnir l'autel ouvre le crâne, qui garde deux billes derrière ses yeux ; la troisième lance la veillée.
// Trois tours de roue embrasent le château de feu ; quatre musiciens réveillés doublent tout ; la Catrina choisit ses cavaliers.
import { Game as Base, allDown, money } from '../../kit/game.js';
import { ByMissions } from '../../kit/act.js';
import { WithEngine } from '../../kit/engines.js';
import { SPIT } from './plan.js';

const MAIN = ['castillo', 'allee', 'petales', 'crane', 'orbite-d'];
export const RULES = {
  main: MAIN,
  modes: [
    { name: 'L’OFFRANDE', goal: 'GARNISSEZ L’AUTEL', need: 4, time: 60, scene: 'autel', lit: ['offrande'], by: 'offrande' },
    { name: 'LA COMPARSA', goal: 'RÉVEILLEZ L’ORCHESTRE', need: 5, time: 60, scene: 'orchestre', lit: ['musicien'], by: 'musicien' },
    { name: 'LE CHEMIN DE FLEURS', goal: 'PÉTALES ET ALLÉE', need: 3, time: 60, scene: 'petales', lit: ['petales', 'allee'] },
    { name: 'PEAUX DE TAMBOUR', goal: 'FRAPPEZ LES TAMBOURS', need: 12, time: 60, scene: 'tambours', by: 'bouee' },
    { name: 'LA PORTEUSE DE COPAL', goal: 'SUIVEZ LA FUMÉE', need: 3, time: 60, scene: 'bougies', roam: true },
    { name: 'TOUT LE VILLAGE', goal: 'FRAPPEZ À CHAQUE PORTE', need: 5, time: 80, scene: 'papel', each: MAIN },
  ],
  intro: 'crane', modeWon: '¡ QUÉ BONITO !', extraSub: 'LE PAIN DES MORTS',
  up: ['orbite-d', 'allee'],
  labels: { castillo: ['LE CHÂTEAU DE FEU', 250000], petales: ['LE PONT DE PÉTALES', 250000], crane: ['LE GRAND CRÂNE', 150000], allee: ['L’ALLÉE FLEURIE', 200000], 'orbite-d': ['LA CALLE', 200000] },
  multis: {
    veillee: { balls: 3, title: 'LA VEILLÉE !', sub: 'TOUS LES CHEMINS : JACKPOT', scene: 'bougies', jack: ['castillo', 'petales', 'allee', 'orbite-d'], value: 900000, step: 200000, superAfter: 4, superShot: 'crane', superValue: 6000000, superSub: 'SUPER JACKPOT AU CRÂNE', status: 'LA VEILLÉE : JACKPOTS' },
    feu: { balls: 2, title: 'LE CHÂTEAU S’EMBRASE', sub: 'LES DEUX RAMPES : JACKPOT', scene: 'castillo', jack: ['castillo', 'petales'], value: 600000, step: 200000, status: 'CHÂTEAU DE FEU : LES RAMPES' },
  },
  ledger: { hole: 'crane', big: 'veillee', small: 'feu', names: { missions: 'LES MISSIONS', grand: 'LE SUPER JACKPOT', petit: 'LE CHÂTEAU DE FEU', jouet: 'LA VALSE', adresse: 'L’ADRESSE', folie: 'LA GRANDE FOLIE' } },
  final: { name: 'LA NUIT DES RETROUVAILLES', sub: 'ILS SONT TOUS LÀ : TOUS LES TIRS', shot: 'crane', scene: 'feux', balls: 4, lit: ['ILS ARRIVENT…', 'VISEZ LE CRÂNE'], last: 'LE CRÂNE, POUR TRINQUER !', win: 'VIVA LA VIDA', winSub: 'À L’AN PROCHAIN ! 50 000 000', lost: ['L’AUBE SE LÈVE', 'RETOUR AU CRÂNE'] },
};

/** Dans la descente : deux de ces cinq missions, puis une dernière danse. */
export const ACT = {
  balls: [22e6, 52e6], dare: 'crane', need: 6, full: 30, guard: 4, main: MAIN, choices: ['petales', 'crane', 'orbite-d'], pick: 'UN TIR, UN BONUS', fall: 'TOMBEZ DANS LA FLEUR', scene: 'crane',
  missions: [
    { name: 'L’AUTEL DE LA FAMILLE', scene: 'autel', steps: [
      { shots: ['offrande'], need: 4, do: 'dress', text: 'GARNISSEZ L’AUTEL' }, { shots: ['petales'], text: 'OUVREZ-LEUR LE CHEMIN' }, { shots: ['ancetre'], need: 1, text: 'SALUEZ UN ANCÊTRE' }, { shots: ['crane'], text: 'UN SUCRE POUR LE CRÂNE' }] },
    { name: 'LA COMPARSA', scene: 'orchestre', steps: [
      { shots: ['musicien'], need: 3, do: 'hush_', text: 'RÉVEILLEZ L’ORCHESTRE' }, { shots: ['bouee'], need: 4, text: 'LES TAMBOURS, PLUS FORT' }, { shots: ['robe'], need: 2, text: 'INVITEZ LA CATRINA' }, { shots: ['orbite-d'], text: 'TOUT LE MONDE DANS LA RUE' }] },
    { name: 'LE CHÂTEAU DE FEU', scene: 'castillo', steps: [
      { shots: ['castillo'], text: 'ALLUMEZ LA MÈCHE' }, { shots: ['tourniquet'], need: 8, text: 'SOUFFLEZ SUR LES BRAISES' }, { shots: ['castillo', 'petales'], need: 2, text: 'QUE LES ROUES TOURNENT' }, { shots: ['crane'], text: 'LE BOUQUET !' }] },
    { name: 'LES MONARQUES', scene: 'monarques', steps: [
      { shots: ['proie'], need: 4, twist: 'proies', text: 'FAITES S’ENVOLER LES PAPILLONS' }, { shots: ['allee'], text: 'SUIVEZ-LES DANS L’ALLÉE' }, { shots: ['petales'], text: 'PORTEZ-LEUR DES FLEURS' }] },
    { name: 'LE PAIN DES MORTS', scene: 'pain', steps: [
      { shots: ['crane'], text: 'LE CRÂNE A FAIM' }, { shots: ['offrande'], need: 3, do: 'dress', text: 'FARINE, SUCRE, FLEUR D’ORANGER' }, { shots: ['bouee'], need: 4, text: 'PÉTRISSEZ LA PÂTE' }, { shots: ['crane'], text: 'SERVEZ CHAUD' }] },
  ],
  boss: { name: 'LA DERNIÈRE DANSE', scene: 'valse', steps: [
    { shots: ['musicien'], need: 2, do: 'hush_', text: 'QUE L’ORCHESTRE JOUE' }, { shots: ['catrina'], need: 1, do: 'rouse', text: 'DANSEZ AVEC LA CATRINA' }, { shots: ['crane'], own: true, text: 'FAITES RIRE LE CRÂNE' },
    { shots: ['castillo', 'petales', 'allee', 'orbite-d'], need: 5, text: 'FAITES-LA TOURNER' }, { shots: ['crane'], own: true, text: 'TIREZ VOTRE CHAPEAU !' }] },
  twists: { proies: ['LES MONARQUES', 'TOUCHEZ-EN TROIS'], canon: ['LE PÉTARDIER', 'UN BATTEUR : FEU'], apesanteur: ['LES ÂMES LÉGÈRES', 'DEUX GRANDS TIRS'], griffe: ['LA MAIN DU SOMMEIL', 'ARRACHEZ-LUI LA BILLE'], colosse: ['LE GÉANT DE LA CALENDA', 'FRAPPEZ-LE TROIS FOIS'] },
  lessons: [
    { name: 'LE PONT DE PÉTALES', text: 'Montez la rampe à gauche du crâne : les deux batteurs y mènent.', steps: [{ shots: ['petales'], need: 2, text: 'LE PONT DE PÉTALES' }] },
    { name: 'LE CHÂTEAU DE FEU', text: 'Montez la rampe tout à gauche, avec le batteur droit.', steps: [{ shots: ['castillo'], need: 2, text: 'LE CHÂTEAU DE FEU' }] },
    { name: 'UNE OFFRANDE, UN CRÂNE', text: 'Deux offrandes, puis le crâne, sans perdre la bille.', same: true, steps: [{ shots: ['offrande'], need: 2, do: 'dress', text: 'DEUX OFFRANDES' }, { shots: ['crane'], text: 'LE CRÂNE' }] },
    { mission: 0, text: 'Une mission entière : l’autel, le pont, un ancêtre, le crâne.' },
    { boss: true, text: 'Menez la dernière danse en trois billes.' },
  ],
};
export const NOTICE = {
  lead: 'Oaxaca, la nuit du 2 novembre. On garnit l’autel, on trace un chemin de fleurs, et ceux qu’on aime reviennent manger, boire et danser.',
  multis: { veillee: ['crane', 'Abattez les quatre offrandes au pied de l’autel : le crâne garde alors la bille. Deux billes allument ses yeux ; la troisième ouvre la veillée.'], feu: ['castillo', 'Chaque montée du château de feu lance une roue. À la troisième, il s’embrase.'] },
  engine: ['catrina', 'Trois musiciens frappés l’invitent. Touchez-la : elle prend la bille par la main et tourne. Un batteur la lâche, droit devant son bras. Le voyant allumé désigne le cavalier qu’elle attend : le crâne, l’autel ou les tambours. Bien lancée : 5 millions ; ailleurs, 1.'],
  more: [['crane', 'Le grand crâne', 'Fermé, trois coups sur les dents l’ouvrent. Quand il mâche, chaque batteur vaut une bouchée, et le dernier frappé choisit de quel côté il recrache.'], ['ancetre', 'L’autre monde', 'Le pont de pétales y monte. Il a ses propres batteurs : les trois portraits salués rechargent les renvois.'], ['musicien', 'L’orchestre', 'Guitare, trompette, contrebasse, tambour : les quatre réveillés, tout compte double pendant 25 s.'], ['offrande', 'Les cierges', 'Autel garni, ancêtres salués, orchestre au complet, valse, mission : chacun en allume un. Six cierges : 6 millions.']],
};
/** Le mécanisme propre à la table. */
export const ENGINE = { key: 'catrina', name: 'LA CATRINA VOUS INVITE', sub: 'TOUCHEZ SA ROBE', arm: ['musicien'], need: 3, span: 40, avoid: [], won: 'QUELLE VALSE !' };
const PARTNERS = [['LE CRÂNE', ['crane']], ['L’AUTEL', ['offrande']], ['LES TAMBOURS', ['bouee']]];
const GOODS = ['DES CIERGES', 'DU PAIN', 'DES FLEURS', 'DU CHOCOLAT'];
const NAMES = ['LA GUITARE', 'LA TROMPETTE', 'LA CONTREBASSE', 'LE TAMBOUR'];
const BAL = 25; // (s) tout compte double
const BITES = 6;

export class Game extends WithEngine(ByMissions(Base, ACT), ENGINE) {
  constructor(world) { super(world, RULES); }
  fresh() {
    this.shut();
    Object.assign(this, { awake: [0, 0, 0, 0], hitAt: [-9, -9, -9, -9], bal: 0, lockLit: false, locks: 0, wheels: 0, wheelAt: -9, candles: 0, candleAt: -9, dressed: 0, raiseAt: 0, souls: new Set(), knocks: 0, jawUntil: 0, chew: null, bites: 0, biteAt: -9, laughAt: -9, partner: 0, petalAt: -9, bandOffAt: 0, danceAt: -9 });
    this.table.jaw.closed = false;
  }
  ready() {
    super.ready();
    this.table.well.since = 0;
    this.skill = { target: Math.floor(this.now * 7) % 4, until: Infinity };
  }
  add(points) { super.add(this.now < this.bal ? 2 * points : points); }

  event(e) {
    if (e.type === 'mec') return this.works(e), true;
    if (e.type === 'drop' && e.name.startsWith('offrande')) return this.offering(Number(e.name.at(-1))), true;
    if (e.type === 'target') {
      const n = Number(e.name.at(-1));
      if (e.name.startsWith('musicien')) return this.wake(n - 1), true;
      if (e.name.startsWith('ancetre')) return this.greet(n), true;
    }
    if (e.type === 'hole') return this.swallow(e.hole, e.ball), true;
    if (e.type === 'sensor' && e.name === 'petales-entree' && e.ball.vy > 0.3) this.petalAt = this.now;
    return false;
  }
  works(e) {
    if (e.name === 'machoire') {
      this.add(20000);
      this.knocks++;
      this.sound('drop');
      if (this.knocks < 3) return this.say('TOC ! TOC !', `ENCORE ${3 - this.knocks} POUR L’OUVRIR`, 1.2);
      this.knocks = 0;
      this.jawUntil = this.now + 15;
      this.laughAt = this.now;
      return this.say('ENTREZ, C’EST OUVERT', 'IL A TOUTES SES DENTS', 2, 'crane');
    }
    if (e.name === 'robe') { this.chain('robe'); this.flash.set('robe', this.now + 0.6); this.danceAt = this.now; this.add(40000); }
  }
  _catrina(e, keys, q) {
    if (e.type === 'mec' && e.name === 'valse') { this.danceAt = this.now; this.protect(); this.say('ELLE VOUS TIENT LA MAIN', `LÂCHEZ VERS ${PARTNERS[this.partner][0]}`, 4, 'valse'); }
    if (e.type === 'mec' && e.name === 'lachee') { q.hot = this.now + 2.4; q.on = true; }
    if (this.now >= q.hot || !q.hot) return;
    const hit = e.type === 'hole' ? 'crane' : keys.find((k) => PARTNERS.some((p) => p[1].includes(k)));
    if (!hit) return;
    const good = PARTNERS[this.partner][1].includes(hit);
    this.candle();
    this.mastered(good ? 5000000 : 1000000, good ? 'LE BON CAVALIER : 5 000 000' : 'UN AUTRE CAVALIER : 1 000 000');
  }
  rouse() { this.partner = Math.floor(this.now * 97) % 3; super.rouse(); }

  special(name) {
    if (name === 'castillo') return this.light_();
    if (name === 'petales' && !this.nested && !this.mode && !this.multi) return false;
    return false;
  }
  /** Une roue du château part ; la troisième met le feu à tout. */
  light_() {
    this.wheelAt = this.now;
    if (this.multi || this.mode?.final) return false;
    this.wheels = Math.min(3, this.wheels + 1);
    if (this.nested) return false;
    if (this.wheels < 3) return this.mode ? false : (this.say(this.wheels === 1 ? 'UNE ROUE TOURNE' : 'DEUX ROUES TOURNENT', `ENCORE ${3 - this.wheels} : LE CHÂTEAU`, 1.8, 'castillo'), true);
    this.wheels = 0;
    this.progress('castillo');
    this.begin('feu');
    this.candle();
    return true;
  }
  /** Un cierge de plus à la couronne du crâne. */
  candle() {
    if (this.nested || this.mode?.final) return;
    this.candles++;
    this.candleAt = this.now;
    if (this.candles < 6) return;
    this.after(1.6, () => { this.candles = 0; this.win('SIX CIERGES ALLUMÉS', 6000000, null, 'bougies', 'super'); this.kickback = { g: true, d: true }; });
  }
  offering(n) {
    this.sound('drop');
    this.chain('offrande');
    this.flash.set('offrande', this.now + 0.6);
    this.add(120000);
    this.progress('offrande');
    const bank = this.bank('offrande'), left = bank.filter((d) => !d.down).length;
    if (left) { if (!this.nested && !this.mode && !this.multi) this.say(`${GOODS[n - 1]} POUR L’AUTEL`, `ENCORE ${left}`, 1.3); return; }
    this.dressed++;
    this.raiseAt = this.now + 2;
    this.add(500000);
    this.sound('ready');
    this.candle();
    if (!this.nested && !this.lockLit && !this.multi && !this.mode?.final) { this.lockLit = true; this.say('L’AUTEL EST GARNI', 'LE CRÂNE GARDE LES BILLES', 2.6, 'autel'); }
    else if (!this.nested) this.say('L’AUTEL EST GARNI', money(500000), 2, 'autel');
  }
  dress() { this.raiseBank('offrande'); this.raiseAt = 0; }
  /** Un musicien ouvre l'œil ; déjà debout, il secoue son voisin d'estrade. */
  wake(i) {
    const mate = i ^ 1, k = this.awake[i] && !this.awake[mate] ? mate : i;
    this.hitAt[i] = this.now;
    this.sound('step', i * 2);
    this.chain('musicien');
    this.flash.set('musicien', this.now + 0.6);
    this.add(this.awake[k] ? 40000 : 120000);
    if (this.skill?.target === i) this.win('TIR D’ADRESSE', 1500000);
    this.skill = null;
    this.progress('musicien');
    if (this.awake[k]) return;
    this.awake[k] = 1;
    this.hitAt[k] = this.now;
    const left = 4 - this.awake.reduce((a, b) => a + b, 0);
    if (left) { if (!this.nested && !this.mode && !this.multi) this.say(`${NAMES[k]} S’ÉVEILLE`, `ENCORE ${left} : LE BAL`, 1.4); return; }
    this.bal = this.now + BAL;
    this.bandOffAt = this.bal;
    this.candle();
    this.sound('fanfare', 0);
    this.say('LE BAL EST OUVERT', 'TOUT COMPTE DOUBLE', 2.6, 'orchestre');
  }
  hush_() { this.awake = [0, 0, 0, 0]; this.bandOffAt = 0; }
  greet(n) {
    this.sound('step', n * 2);
    this.chain('ancetre');
    this.flash.set('ancetre', this.now + 0.6);
    this.add(150000);
    this.souls.add(n);
    this.soulAt = this.now;
    if (this.souls.size < 3) { if (!this.nested && !this.mode && !this.multi) this.say(['LA GRAND-MÈRE SOURIT', 'L’ONCLE LÈVE SON VERRE', 'LE COUSIN APPLAUDIT'][n - 1], `ENCORE ${3 - this.souls.size}`, 1.4, 'ancetres'); return; }
    this.souls.clear();
    this.kickback = { g: true, d: true };
    this.candle();
    this.win('LA FAMILLE EST LÀ', 1000000, 'RENVOIS RECHARGÉS', 'ancetres');
  }

  // ── Le grand crâne : il mâche, il garde, il recrache.
  swallow(h, b) {
    this.flash.set('crane', this.now + 1);
    this.laughAt = this.now;
    this.knocks = 0;
    this.chain('crane');
    const out = (t) => { h.eject(b, t); this.chew = { ball: b, until: this.now + t }; this.bites = 0; h.exit.v = [...SPIT[this.now * 10 % 2 < 1 ? 0 : 1], 0]; };
    if (this.pays('crane')) return out(1.6);
    if (this.extraLit) { this.extraLit = false; this.extra++; this.say('BILLE EN PLUS', RULES.extraSub, 3, 'jackpot'); this.sound('fanfare', 0); return out(2.2); }
    if (this.lockLit && !this.multi && !this.mode?.final) return this.keep(h, b);
    if (this.modeLit && !this.mode && !(this.multi && this.ready4final)) return this.startMode(), out(3);
    this.add(150000);
    if (!this.nested) this.say('LE CRÂNE CROQUE', 'BATTEURS : MÂCHEZ !', 1.8, 'crane');
    out(1.8);
  }
  keep(h, b) {
    this.locks++;
    this.add(500000);
    this.sound('lock', this.locks);
    if (this.locks < 3) {
      b.locked = true;
      this.say(this.locks === 1 ? 'IL OUVRE UN ŒIL' : 'LES DEUX YEUX BRILLENT', this.locks === 1 ? 'ENCORE DEUX BILLES' : 'LA PROCHAINE OUVRE LA VEILLÉE', 2.8, 'crane');
      this.saveUntil = Math.max(Number.isFinite(this.saveUntil) ? this.saveUntil : 0, this.now + 10);
      if (!this.playing.length && !this.queue.length) this.serve(true);
      return;
    }
    this.locks = 0;
    this.lockLit = false;
    h.balls.forEach((o, i) => { o.locked = false; h.eject(o, 2 + i * 1.1); });
    h.exit.v = [...SPIT[0], 0];
    this.begin('veillee');
  }
  /** Une bouchée par coup de batteur ; le dernier dit de quel côté il recrachera. */
  bite(side) {
    const { chew } = this;
    if (!chew || this.now > chew.until) return;
    this.biteAt = this.now;
    this.table.hole.crane.exit.v = [...SPIT[side > 0 ? 0 : 1], 0];
    if (this.bites >= BITES) return;
    this.bites++;
    this.add(50000 * this.bites);
    this.sound('step', this.bites);
  }
  tick(now) {
    super.tick(now);
    const ups = this.world.flippers.slice(0, 2).map((f) => f.pressed);
    ups.forEach((p, i) => { if (p && !this.held_?.[i]) this.bite(i ? -1 : 1); });
    this.held_ = ups;
  }
  get hungry() {
    if (this.tilted) return false;
    if (this.over) return Math.sin(this.now * 0.9) > 0.2;
    if (this.now < this.jawUntil || this.extraLit || this.wanted('crane') || (this.table.engine.ball && this.partner === 0) || (this.table.engine.thrown && this.now < this.table.engine.thrownAt + 1.5)) return true;
    if (this.nested) return !!this.offer || !!this.open || !!this.bout;
    return false;
  }
  always(now) {
    const { jaw, hole } = this.table;
    const busy = hole.crane.balls.some((b) => !b.locked && (b.phase === 'fall' || b.clock > 0.28));
    jaw.closed = busy || !this.hungry;
    if (this.over) return;
    if (this.raiseAt && now > this.raiseAt) { this.raiseAt = 0; this.raiseBank('offrande'); }
    if (this.bandOffAt && now > this.bandOffAt) this.hush_();
  }
  place() { return this.open ? 'ouvert' : null; }
  where() { return this.now < this.bal ? `LE BAL : TOUT ×2 · ${Math.ceil(this.bal - this.now)} s` : this.lockLit ? `LE CRÂNE GARDE · ${this.locks} SUR 3` : 'GARNISSEZ L’AUTEL'; }
  wants(shot) {
    if (shot === 'robe') return this.table.engine.out && !this.table.engine.ball ? true : null;
    if (this.multi || this.mode?.final) return null;
    if (shot === 'offrande') return !this.lockLit;
    if (shot === 'crane') return this.lockLit || (this.modeLit && !this.mode) || this.extraLit ? true : null;
    if (shot === 'castillo') return this.wheels === 2 ? true : null;
    return null;
  }
  lamp(name, n, blink) {
    const E = this.table.engine;
    if (name.startsWith('musicien-')) return this.now < this.bal ? blink(6) : this.awake[n - 1] ? 1 : this.skill?.target === n - 1 ? blink(6) : 0.07;
    if (name.startsWith('oeil-')) return this.multi?.kind === 'veillee' ? blink(7) : n <= this.locks ? 1 : n === this.locks + 1 && this.lockLit ? blink(2) : 0.05;
    if (name.startsWith('roue-')) return this.multi?.kind === 'feu' ? blink(8) : n <= this.wheels ? 1 : n === 3 && this.wheels === 2 ? blink(3) : 0.05;
    if (name.startsWith('valse-')) return (E.out || E.ball) && this.partner === n - 1 ? blink(E.ball ? 8 : 3) : 0.05;
    return 0.1;
  }
  mood(now) { return 0.85 + 0.08 * Math.sin(now * 7.3) * Math.sin(now * 3.1) + (this.multi ? 0.5 : 0) + (now < this.bal ? 0.35 : 0) + 0.9 * Math.exp(-Math.max(0, now - this.candleAt) * 2); }
}
void allDown;
