// Le Voyage dans la Lune : on fait approcher la Lune, elle ouvre la bouche, elle garde les billes dans ses joues ; à la troisième, elle éternue.
// La trappe charge le canon ; la mer porte les billes ; la manivelle remplit la bobine, et la caméra fait ses tours.
import { Game as Base, allDown, money } from '../../kit/game.js';
import { ByMissions } from '../../kit/act.js';
import { WithEngine } from '../../kit/engines.js';

const MAIN = ['orbite-g', 'mer', 'comete', 'lune', 'trappe', 'parapluie', 'orbite-d'];
export const RULES = {
  main: MAIN,
  modes: [
    { name: 'LE CONGRÈS DES SAVANTS', goal: 'LA LUNETTE OU LA TRAPPE', need: 3, time: 65, scene: 'congres', lit: ['lunette', 'trappe', 'comete'] },
    { name: 'SILENCE, ON TOURNE', goal: 'TOURNEZ LA MANIVELLE', need: 22, time: 60, scene: 'camera', lit: ['orbite-d'], by: 'tourniquet' },
    { name: 'LA GROTTE AUX CHAMPIGNONS', goal: 'FAITES-LES POUSSER', need: 18, time: 60, scene: 'champignons', lit: ['mer', 'orbite-g'], by: 'bouee' },
    { name: 'LES SÉLÉNITES', goal: 'UN COUP, UNE FUMÉE', need: 5, time: 65, scene: 'selenites', lit: ['selenite'], by: 'selenite' },
    { name: 'LE CLAIR DE TERRE', goal: 'SUIVEZ LA LUMIÈRE', need: 3, time: 65, scene: 'terre', roam: true },
    { name: 'LE RETOUR DES HÉROS', goal: 'TOUS LES TABLEAUX', need: 7, time: 90, scene: 'parade', each: MAIN },
  ],
  intro: 'obus', modeWon: 'TABLEAU RÉUSSI', extraSub: 'UNE BOBINE DE PLUS',
  up: ['orbite-g', 'orbite-d', 'mer'],
  labels: { comete: ['LA COMÈTE', 250000], parapluie: ['LE PARAPLUIE', 250000], lune: ['LA LUNE', 200000], trappe: ['LA TRAPPE', 150000], mer: ['LA MER DE CARTON', 150000], 'orbite-g': ['TOUR DU STUDIO', 150000], 'orbite-d': ['TOUR DU STUDIO', 150000], lunette: ['LA LUNETTE', 100000], meche: ['LA MÈCHE', 75000] },
  multis: {
    eternuement: { balls: 3, title: 'LA LUNE ÉTERNUE !', sub: 'COMÈTE, PARAPLUIE, TOURS', scene: 'eternue', jack: ['comete', 'parapluie', 'orbite-g', 'orbite-d'], value: 900000, step: 200000, superAfter: 4, superShot: 'lune', superValue: 6000000, superSub: 'SUPER JACKPOT : SA BOUCHE', status: 'ATCHOUM : JACKPOTS' },
    bal: { balls: 2, title: 'LE BAL DES SÉLÉNITES', sub: 'MER, TRAPPE, SÉLÉNITES', scene: 'selenites', jack: ['mer', 'trappe', 'selenite'], value: 500000, step: 200000, status: 'LE BAL : MER, TRAPPE, SÉLÉNITES' },
  },
  ledger: { hole: 'trappe', big: 'eternuement', small: 'bal', names: { missions: 'LES TABLEAUX', grand: 'LE SUPER JACKPOT', petit: 'LE BAL', jouet: 'L’OBUS', adresse: 'L’ADRESSE', folie: 'LA GRANDE FOLIE' } },
  final: { name: 'LA GRANDE PREMIÈRE', sub: 'TOUTE LA TROUPE EN SCÈNE', shot: 'lune', scene: 'parade', balls: 4, lit: ['LA SALLE EST PLEINE', 'LA TRAPPE : ON COMMENCE'], last: 'LA LUNE, POUR LE SALUT !', win: 'TRIOMPHE !', winSub: 'LE PUBLIC EST DEBOUT : 50 000 000', lost: ['LE FILM A CASSÉ', 'ON RECOLLE : LA TRAPPE'] },
};

export const ACT = {
  balls: [24e6, 58e6], dare: 'trappe', need: 6, full: 30, guard: 4, main: MAIN, choices: ['comete', 'lune', 'parapluie'], pick: 'UN TIR, UN BONUS', fall: 'PASSEZ PAR L’IRIS', scene: 'obus',
  missions: [
    { name: 'LE CONGRÈS DES SAVANTS', scene: 'congres', steps: [
      { shots: ['lunette', 'comete'], need: 2, text: 'OBSERVEZ LE CIEL' }, { shots: ['trappe'], text: 'DESCENDEZ À L’ATELIER' }, { shots: ['obus'], do: 'rouse', text: 'DANS L’ŒIL !' }] },
    { name: 'SILENCE, ON TOURNE', scene: 'camera', steps: [
      { shots: ['tourniquet'], need: 8, text: 'TOURNEZ LA MANIVELLE' }, { shots: ['lunette', 'orbite-g', 'orbite-d'], need: 2, text: 'CHANGEZ LE DÉCOR' }, { shots: ['trappe'], text: 'ARRÊT DE CAMÉRA : LA TRAPPE' }] },
    { name: 'SOUS LES ÉTOILES', scene: 'terre', steps: [
      { shots: ['parapluie'], text: 'DESCENDEZ EN PARAPLUIE' }, { shots: ['proie'], need: 4, twist: 'proies', text: 'RÉVEILLEZ LES ÉTOILES' }, { shots: ['lune'], need: 2, text: 'CHATOUILLEZ LA LUNE' }] },
    { name: 'LA GROTTE AUX CHAMPIGNONS', scene: 'champignons', steps: [
      { shots: ['bouee'], need: 6, text: 'FAITES-LES POUSSER' }, { shots: ['selenite'], need: 3, do: 'lift', text: 'LES SÉLÉNITES ATTAQUENT' }, { shots: ['mer', 'parapluie'], need: 1, time: 35, text: 'FUYEZ, PAR MER OU PAR AIR' }] },
    { name: 'AMERRISSAGE', scene: 'mer', steps: [
      { shots: ['mer'], text: 'TOMBEZ À LA MER' }, { shots: ['orbite-g', 'orbite-d'], need: 1, text: 'LE NAVIRE VOUS REMORQUE' }, { shots: ['mer', 'comete', 'parapluie'], order: true, text: 'LE PORT, DANS L’ORDRE' }] },
  ],
  boss: { name: 'LE ROI DES SÉLÉNITES', scene: 'roi', steps: [
    { shots: ['selenite'], need: 3, do: 'lift', text: 'DISPERSEZ SA GARDE' }, { shots: ['trappe'], text: 'ENTREZ DANS SON PALAIS' }, { shots: ['parapluie'], own: true, text: 'UN COUP DE PARAPLUIE' },
    { shots: ['orbite-g', 'mer', 'comete', 'orbite-d'], need: 4, text: 'ILS VOUS POURSUIVENT' }, { shots: ['lune'], own: true, text: 'SAUTEZ DE LA LUNE !' }] },
  twists: { proies: ['LES ÉTOILES À VISAGE', 'TOUCHEZ-EN TROIS'], miroirs: ['LA DOUBLE EXPOSITION', 'TRAVERSEZ-LA DEUX FOIS'], apesanteur: ['ON NE PÈSE PLUS RIEN', 'DEUX GRANDS TIRS'], colosse: ['LE GÉANT DES NEIGES', 'FRAPPEZ-LE TROIS FOIS'] },
  lessons: [
    { name: 'LA LUNE', text: 'Tout droit, au milieu. Bouche ouverte, elle avale la bille.', steps: [{ shots: ['lune'], need: 2, text: 'LA LUNE' }] },
    { name: 'LE PARAPLUIE', text: 'Montez la rampe de droite, avec le batteur gauche. En haut, un batteur choisit où se poser.', steps: [{ shots: ['parapluie'], need: 2, text: 'LE PARAPLUIE' }] },
    { name: 'DANS L’ŒIL', text: 'La trappe charge le canon : tenez un batteur pour le tourner, les deux pour tirer.', steps: [{ shots: ['obus'], do: 'rouse', text: 'DANS L’ŒIL' }] },
    { mission: 0, text: 'Un tableau entier : la lunette, la trappe, et l’obus dans l’œil.' },
    { boss: true, text: 'Renversez le roi des Sélénites en trois billes.' },
  ],
};
export const NOTICE = {
  lead: 'Montreuil, 1902. Un studio de verre, des toiles peintes, et une Lune de plâtre qui n’aime pas qu’on la vise.',
  multis: { eternuement: ['lune', 'Chaque coup fait avancer la Lune d’un cran. Au bout du rail, elle ouvre la bouche et garde la bille dans sa joue. À la troisième, elle éternue tout.'], bal: ['mer', 'Trois Sélénites en fumée, et la mer s’allume : traversez-la, le bal commence.'] },
  engine: ['obus', 'La trappe escamote la bille : la voilà dans le canon. Tenez un batteur pour le tourner, les deux pour tirer sans attendre. La Lune se dandine ; la tache de lumière montre où l’obus tombera. Deux coups sur la mèche, et l’œil paie 5 millions.'],
  more: [['parapluie', 'Le parapluie', 'Il attend en haut de la rampe et descend la bille doucement : batteur gauche, sur la Lune ; batteur droit, sur la Terre, au batteur droit.'], ['tourniquet', 'La manivelle', 'Chaque tour impressionne un peu de pellicule. Bobine pleine : vingt secondes de surimpression, où tous les grands tirs comptent double.'], ['lunette', 'Les tableaux', 'La lunette ou la fin des Sélénites change le décor. Les châssis glissent, une orbite s’ouvre, l’autre se ferme, et le tir du tableau paie double.'], ['mer', 'La mer de carton', 'Quand la houle monte, elle porte la bille jusqu’au fond. Quand elle se retire, elle la rend.']],
};
export const ENGINE = { key: 'obus', name: 'LA MÈCHE EST PRÊTE', sub: 'TRAPPE OU COMÈTE : CHARGEZ', arm: ['meche'], need: 2, span: 45, avoid: [], won: 'EN PLEIN DANS L’ŒIL' };
/** Les quatre tableaux : le nom, et le tir qui y paie double. */
export const TABLEAUX = [['L’OBSERVATOIRE', 'comete'], ['CLAIR DE TERRE', 'parapluie'], ['LE FOND DES MERS', 'mer'], ['LA GRANDE ALCÔVE', 'trappe']];
const REEL = 30, TRICK = 20; // tours pour une bobine ; (s) de surimpression

export class Game extends WithEngine(ByMissions(Base, ACT), ENGINE) {
  constructor(world) { super(world, RULES); }
  fresh() {
    this.shut();
    const { moon } = this.table;
    Object.assign(this, { cheeks: 0, notch: 0, reel: 0, trickUntil: 0, tableau: 0, puffs: 0, seaLit: false, raiseAt: 0, sneezeAt: -9, eyeAt: -9, puffAt: [-9, -9, -9], flipAt: -9, poof: -9, landed: 0, grown: 0 });
    moon.clear();
    this.table.scenery(0);
  }
  ready() {
    super.ready();
    this.table.well.since = 0;
    this.raiseBank('selenite');
    this.skill = { target: Math.floor(this.now * 7) % 3, until: Infinity };
  }
  get trick() { return this.now < this.trickUntil; }

  event(e) {
    if (e.type === 'mec') return this.works(e), true;
    if (e.type === 'drop') return this.puff(e), true;
    if (e.type === 'hole') return this.vanish(e.hole, e.ball), true;
    if (e.type === 'spin') this.crank();
    if (e.type === 'bumper') {
      this.grown = Math.min(1, this.grown + 0.08);
      if (this.skill && Number(e.name.at(-1)) - 1 === this.skill.target) { this.skill = null; this.win('TIR D’ADRESSE', 1500000); }
    }
    return false;
  }
  works(e) {
    const { moon, brolly } = this.table;
    if (e.name === 'lune') return this.shot('lune');
    if (e.name === 'avale') return this.swallow(e.ball);
    if (e.name === 'crache') return this.sound('groan', 0);
    if (e.name === 'charge') {
      this.protect();
      this.say('POINTEZ LE CANON', 'BATTEURS : TOURNER · LES DEUX : FEU', 4, 'canon');
      return this.sound('lock', 1);
    }
    if (e.name === 'tir') return this.sound('fanfare', 0);
    if (e.name === 'oeil') {
      this.eyeAt = this.now;
      this.protect();
      if (!this.nested && !this.multi && !this.mode?.final) this.notch = 3;
      if (this.gear_.on) return; // le mécanisme annonce lui-même
      this.win('DANS L’ŒIL !', 2000000, 'ELLE NE L’AVAIT PAS VU VENIR', 'oeil');
      return this.nested ? this.deal(6) : void 0;
    }
    if (e.name === 'joue') { this.protect(); this.add(400000); this.say('SUR LA JOUE', money(400000), 1.6, 'canon'); return; }
    if (e.name === 'manque') { this.protect(); this.add(100000); this.say('À CÔTÉ…', 'LA LUNE RIT', 1.6, 'canon'); return; }
    if (e.name === 'descente') { this.protect(); if (!this.multi) this.say('EN PARAPLUIE', 'GAUCHE : LA LUNE · DROITE : LA TERRE', 2.6, 'terre'); return; }
    if (e.name === 'cap') { this.sound('step', brolly.route ? 0 : 3); return void (!this.multi && this.say(brolly.route ? 'CAP SUR LA TERRE' : 'CAP SUR LA LUNE', '', 1.2, 'terre')); }
    if (e.name === 'descente-pose') {
      if (e.route === 0) { this.landed = this.now + 2.5; return; }
      this.add(100000);
    }
    void moon;
  }
  _obus(e, keys, q) {
    if (e.type !== 'mec' || !q.on) return;
    if (e.name === 'oeil') this.mastered(5000000, 'ELLE EN PLEURE : 5 000 000');
    if (e.name === 'joue' || e.name === 'manque') { q.until = Math.max(q.until, this.now + 20); this.say(e.name === 'joue' ? 'SUR LA JOUE' : 'À CÔTÉ…', 'RECHARGEZ : TRAPPE OU COMÈTE', 2.2, 'canon'); }
  }

  special(name) {
    const { moon } = this.table;
    if (RULES.main.includes(name)) {
      const k = (this.trick ? 1 : 0) + (!this.nested && TABLEAUX[this.tableau][1] === name ? 1 : 0);
      if (k) this.add(RULES.labels[name][1] * this.combo * k);
    }
    if (name === 'lune') {
      const twice = this.now < this.landed;
      if (twice) { this.landed = 0; this.add(500000); }
      if (this.nested || this.multi || this.mode?.final || this.notch >= 3) return false;
      this.notch = Math.min(3, this.notch + (twice ? 2 : 1));
      if (this.mode) return false;
      this.add(RULES.labels.lune[1]);
      this.say(this.notch < 3 ? (twice ? 'ALUNISSAGE' : 'AÏE !') : 'ELLE OUVRE LA BOUCHE', this.notch < 3 ? `ELLE APPROCHE · ENCORE ${3 - this.notch}` : 'NOURRISSEZ-LA', 1.8, this.notch < 3 ? 'lune' : 'bouche');
      this.sound(this.notch < 3 ? 'step' : 'ready', this.notch);
      return true;
    }
    if (name === 'lunette') {
      if (this.extraLit) { this.extraLit = false; this.extra++; this.say('BILLE EN PLUS', RULES.extraSub, 3, 'jackpot'); this.sound('fanfare', 0); this.turnPage(false); return true; }
      this.turnPage(!this.mode && !this.nested && !this.multi);
      return !this.mode && !this.nested && !this.multi;
    }
    if (name === 'mer' && this.seaLit && !this.nested && !this.multi && !this.mode?.final) { this.seaLit = false; this.progress('mer'); this.begin('bal'); return true; }
    void moon;
    return false;
  }
  /** Le tableau suivant : les châssis glissent. */
  turnPage(tell = true) {
    this.tableau = (this.tableau + 1) % TABLEAUX.length;
    this.table.scenery(this.tableau);
    this.flipAt = this.now;
    if (tell) this.say(`TABLEAU ${this.tableau + 1} SUR 4`, `${TABLEAUX[this.tableau][0]} : ${RULES.labels[TABLEAUX[this.tableau][1]][0]} ×2`, 2.4, 'decor');
  }
  /** La manivelle : un tour, un peu de pellicule. */
  crank() {
    if (this.trick || this.nested) return;
    if (++this.reel < REEL) return;
    this.reel = 0;
    this.trickUntil = this.now + TRICK;
    this.say('SURIMPRESSION', 'GRANDS TIRS ×2', 2.6, 'camera');
    this.sound('mode', 1);
  }
  /** Un Sélénite touché éclate en fumée. */
  puff(e) {
    const i = Number(e.name.at(-1)) - 1;
    this.puffAt[i] = this.now;
    this.add(100000);
    this.sound('drop');
    this.chain('selenite');
    const paid = this.pays('selenite');
    if (!allDown(this.bank('selenite'))) return;
    this.raiseAt = this.now + 1.6;
    this.add(300000);
    if (this.nested || this.multi || this.mode?.final) return;
    this.turnPage(false);
    if (this.seaLit) return;
    this.seaLit = true;
    if (!paid) this.say('TROIS FUMÉES', 'LA MER : LE BAL', 2.4, 'mer');
    this.sound('ready');
  }
  lift() { this.raiseBank('selenite'); this.raiseAt = 0; }

  // ── La trappe : la bille disparaît ici, et reparaît dans le canon
  vanish(h, b) {
    const { cannon } = this.table;
    this.flash.set('trappe', this.now + 1);
    this.poof = this.now;
    this.chain('trappe');
    let wait = 0.35;
    const paid = this.pays('trappe');
    if (!paid && this.modeLit && !this.mode && !(this.multi && this.ready4final)) (this.startMode(), (wait = 2.6));
    else if (!paid) this.add(RULES.labels.trappe[1]);
    if (this.multi || this.open || this.offer || this.mode?.final || cannon.ball) return h.eject(b, Math.max(wait, 1));
    h.eject(b, 9);
    this.after(wait, () => { if (b.held === h && b.phase === 'wait') (cannon.ball ? h.eject(b, 0.3) : cannon.take(b, this.world)); });
  }

  // ── La Lune garde deux billes dans ses joues ; à la troisième, elle éternue
  swallow(b) {
    const { moon } = this.table;
    if (this.nested || this.multi || this.mode?.final) return this.shot('lune');
    this.chain('lune');
    this.progress('lune');
    this.add(500000);
    this.cheeks++;
    this.sound('lock', this.cheeks);
    if (this.cheeks < 3) {
      Object.assign(b, { locked: true, stuffed: true });
      this.notch = 1;
      this.say(this.cheeks === 1 ? 'UNE BILLE DANS LA JOUE' : 'LES DEUX JOUES PLEINES', this.cheeks === 1 ? 'ENCORE DEUX' : 'ENCORE UNE, ELLE ÉTERNUE', 2.8, 'bouche');
      this.saveUntil = Math.max(Number.isFinite(this.saveUntil) ? this.saveUntil : 0, this.now + 10);
      if (!this.playing.length && !this.queue.length) this.serve(true);
      return;
    }
    this.sneeze();
  }
  sneeze() {
    this.cheeks = 0; this.notch = 0;
    this.sneezeAt = this.now;
    this.table.moon.spit(this.world);
    this.begin('eternuement');
  }
  always(now) {
    const { moon, brolly } = this.table, live = !this.over && !this.tilted;
    if (brolly.home && !brolly.ball) brolly.route = 1;
    this.grown = Math.max(0, this.grown - 0.004 * 0.4);
    // Billes gardées, mais plus de partie en cours pour elles : elle les rend.
    if (moon.balls.some((b) => b.stuffed) && (this.multi || this.mode?.final) && now > this.sneezeAt + 0.2) { this.cheeks = 0; moon.spit(this.world); }
    const aims = this.nested && live ? this.aims() : [];
    moon.hungry = live && (this.nested ? aims.includes('lune') || (this.offer && !this.open) : this.multi ? !!this.multi.super && this.multi.kind === 'eternuement' : !this.mode?.final && this.notch >= 3) && !moon.shell && !moon.tease;
    moon.notch = this.over ? 1.5 + 1.5 * Math.sin(now * 0.25) : this.nested ? (aims.includes('lune') || this.offer ? 3 : this.phase) : this.multi || this.mode?.final ? 2 : this.notch;
    if (this.over || this.tilted) return;
    if (this.raiseAt && now > this.raiseAt) this.lift();
  }
  finalBegins() { this.turnPage(false); }
  place() { return this.open ? 'ouvert' : null; }
  where() { return this.trick ? `SURIMPRESSION ×2 · ${Math.ceil(this.trickUntil - this.now)} s` : this.seaLit ? 'LE BAL EST DANS LA MER' : this.notch >= 3 ? `BOUCHE OUVERTE · ${this.cheeks} SUR 3` : `LUNE · ENCORE ${3 - this.notch} · ${this.cheeks} EN JOUE`; }
  wants(shot) {
    if ((shot === 'trappe' || shot === 'comete') && this.gear_.on && !this.multi) return true;
    if (shot === 'lunette' && this.extraLit) return true;
    if (this.multi || this.mode?.final) return null;
    if (shot === 'lune') return this.notch >= 3 ? true : null;
    if (shot === 'mer') return this.seaLit ? true : null;
    if (shot === 'trappe') return this.modeLit && !this.mode ? true : null;
    return null;
  }
  lamp(name, n, blink) {
    if (name.startsWith('pas-')) return this.nested ? 0.05 : this.notch >= n ? (this.notch >= 3 ? blink(4) : 1) : 0.06;
    if (name.startsWith('joue-')) return this.multi?.kind === 'eternuement' ? blink(7) : n <= this.cheeks ? 1 : n === this.cheeks + 1 && this.notch >= 3 ? blink(2) : 0.05;
    if (name.startsWith('bobine-')) return this.trick ? ((this.now * 3 - n * 0.2) % 1 < 0.6 ? 1 : 0.2) : this.reel >= (REEL * n) / 5 ? 1 : 0.06;
    if (name.startsWith('decor-')) return !this.nested && this.tableau === n - 1 ? 0.95 : 0.05;
    if (name.startsWith('selenite-')) return this.bank('selenite')[n - 1].down ? 1 : this.wanted('selenite') ? blink(3) : 0.07;
    if (name === 'meche') return this.gear_.on ? blink(8) : this.gear_.prime ? blink(2) : 0.08;
    return 0.1;
  }
  mood(now) { return 0.8 + 0.05 * Math.sin(now * 23) * Math.sin(now * 3.1) + (this.multi ? 0.5 : 0) + (this.trick ? 0.3 : 0) + 1.2 * Math.exp(-Math.max(0, now - this.eyeAt) * 2.5); }
}
void ACT;
