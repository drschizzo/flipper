// Le Fantôme de l'Opéra : trois coups lèvent le rideau, le lustre garde les billes puis tombe, la barque choisit sa rive,
// et l'orgue veut entendre son air.
import { Game as Base, allDown, money } from '../../kit/game.js';
import { ByMissions } from '../../kit/act.js';
import { WithEngine } from '../../kit/engines.js';

const MAIN = ['orbite-g', 'barque', 'escalier', 'scene', 'cintres', 'orbite-d'];
/** Do, ré, mi, fa, sol : la hauteur de chaque tuyau, en demi-tons. */
export const NOTES = [0, 2, 4, 5, 7];
const NAMES = ['DO', 'RÉ', 'MI', 'FA', 'SOL'];
/** Les airs que l'orgue réclame : le Dies iræ d'abord, puis deux autres que tout le monde a dans l'oreille. */
export const AIRS = [
  { name: 'DIES IRÆ', notes: [3, 2, 3, 1] }, { name: 'DIES IRÆ, LA SUITE', notes: [2, 0, 1, 1] },
  { name: 'FRÈRE JACQUES', notes: [0, 1, 2, 0] }, { name: 'AU CLAIR DE LA LUNE', notes: [0, 0, 1, 2] },
];
const KNOCKS = 3, TRIPS = 4, VISITS = 5;

export const RULES = {
  main: MAIN,
  modes: [
    { name: 'LA LOGE N° 5', goal: 'RENDEZ-LA AU FANTÔME', need: 2, time: 60, scene: 'loge', lit: ['loge'] },
    { name: 'LE BAL MASQUÉ', goal: 'FAITES TOURNER LES MASQUES', need: 20, time: 60, scene: 'bal', lit: ['barque', 'orbite-g'], by: 'bouee' },
    { name: 'FAUST', goal: 'JOUEZ L’AIR DES BIJOUX', need: 4, time: 60, scene: 'orgue', lit: ['orgue'], by: 'note' },
    { name: 'LE LAC SOUTERRAIN', goal: 'TRAVERSEZ LE LAC', need: 3, time: 55, scene: 'lac', lit: ['barque', 'cintres'], by: 'barque' },
    { name: 'LA CHAMBRE DES SUPPLICES', goal: 'SUIVEZ LE BON REFLET', need: 3, time: 65, scene: 'miroirs', roam: true },
    { name: 'CHRISTINE A DISPARU', goal: 'FOUILLEZ TOUT L’OPÉRA', need: 6, time: 90, scene: 'lac', each: MAIN },
  ],
  intro: 'rideau', modeWon: 'BRAVO ! BRAVO ! BIS !', captiveBack: 'DANS LE MILLE', extraSub: 'VINGT MILLE FRANCS PAR MOIS',
  up: ['orbite-g', 'orbite-d'],
  labels: { escalier: ['LE GRAND ESCALIER', 200000], cintres: ['LES CINTRES', 250000], barque: ['LA BARQUE', 200000], scene: ['LA SCÈNE', 200000], 'orbite-g': ['LE COULOIR DES LOGES', 150000], 'orbite-d': ['LE FOYER DE LA DANSE', 150000], trappe: ['LA TRAPPE', 250000], loge: ['LA LOGE N° 5', 150000], rat: ['PETIT RAT', 75000], rideau: ['LE RIDEAU', 50000], orgue: ['L’ORGUE', 75000], lustre: ['LE LUSTRE', 100000] },
  multis: {
    lustre: { balls: 3, title: 'LE LUSTRE TOMBE !', sub: 'TROIS BILLES : JACKPOTS', scene: 'lustre', jack: ['lustre', 'escalier', 'cintres', 'barque', 'trappe'], value: 900000, step: 200000, superAfter: 4, superShot: 'scene', superValue: 5000000, superSub: 'SUPER JACKPOT EN SCÈNE', status: 'LE LUSTRE : JACKPOTS' },
    bal: { balls: 2, title: 'LE BAL MASQUÉ', sub: 'LES MASQUES GONFLENT LE JACKPOT', scene: 'bal', jack: ['barque', 'orbite-g', 'orbite-d', 'cintres'], value: 500000, step: 150000, superAfter: 4, superShot: 'escalier', superValue: 4000000, superSub: 'LA MORT ROUGE SUR L’ESCALIER', status: 'BAL MASQUÉ : JACKPOTS' },
  },
  ledger: { hole: 'scene', big: 'lustre', small: 'bal', names: { missions: 'LES MISSIONS', grand: 'LE SUPER JACKPOT', petit: 'LE BAL MASQUÉ', jouet: 'L’ORGUE', adresse: 'L’ADRESSE', folie: 'LA GRANDE FOLIE' } },
  final: { name: 'DON JUAN TRIOMPHANT', sub: 'L’ŒUVRE D’ERIK : TOUS LES TIRS', shot: 'scene', scene: 'orgue', balls: 4, lit: ['ERIK VOUS INVITE…', 'LA SCÈNE VOUS ATTEND'], last: 'LE RIDEAU SE LÈVE : EN SCÈNE !', win: 'L’OPÉRA EST À VOUS', winSub: 'RAPPELS SANS FIN : 50 000 000', lost: ['LA SALLE SE VIDE…', 'RETOUR EN SCÈNE'] },
};

/** Dans la descente (`nested`) : deux de ces cinq missions, puis Erik. */
export const ACT = {
  balls: [26e6, 74e6], dare: 'scene', need: 5, full: 10, guard: 8, main: MAIN, choices: ['barque', 'escalier', 'cintres'], pick: 'UN TIR, UN BONUS', fall: 'TOMBEZ DANS LA ROSACE', scene: 'rideau',
  missions: [
    { name: 'LA LOGE N° 5', scene: 'loge', steps: [
      { shots: ['loge'], need: 1, text: 'FRAPPEZ À LA LOGE N° 5' }, { shots: ['escalier', 'cintres'], need: 2, text: 'MONTEZ AU BALCON, DEUX FOIS', sub: 'UNE RAMPE, AU CHOIX' }, { shots: ['scene'], text: 'SALUEZ LE FANTÔME, EN SCÈNE' }] },
    { name: 'LE BAL MASQUÉ', scene: 'bal', steps: [
      { shots: ['barque'], text: 'EN BARQUE JUSQU’AU BAL', sub: 'BATTEUR DROIT : LE BAL' }, { shots: ['bouee'], need: 8, text: 'FAITES TOURNER LES MASQUES' }, { shots: ['escalier'], text: 'LA MORT ROUGE SUR L’ESCALIER' }] },
    { name: 'FAUST', scene: 'rideau', steps: [
      { shots: ['rideau'], need: 3, text: 'FRAPPEZ LES TROIS COUPS' }, { shots: ['orgue'], need: 3, do: 'rouse', text: 'DONNEZ TROIS NOTES' }, { shots: ['scene'], text: 'CHANTEZ : ENTREZ EN SCÈNE' }] },
    { name: 'LES DESSOUS', scene: 'lac', steps: [
      { shots: ['rat'], need: 3, do: 'muster', text: 'ÉCARTEZ LES TROIS PETITS RATS' }, { shots: ['trappe'], text: 'PASSEZ PAR LA TRAPPE' }, { shots: ['barque'], text: 'TRAVERSEZ LE LAC' }] },
    { name: 'LA CHAMBRE DES SUPPLICES', scene: 'miroirs', steps: [
      { shots: ['trappe', 'barque'], need: 1, text: 'DESCENDEZ CHEZ ERIK', sub: 'LA TRAPPE OU LA BARQUE' }, { shots: ['portail'], need: 2, twist: 'miroirs', text: 'TRAVERSEZ LES MIROIRS' }, { shots: ['orbite-g', 'orbite-d'], need: 1, text: 'FUYEZ PAR UN COULOIR' }] },
  ],
  boss: { name: 'ERIK', scene: 'erik', steps: [
    { shots: ['barque', 'cintres'], need: 2, text: 'CHERCHEZ ERIK SUR LE LAC' }, { shots: ['escalier'], own: true, do: 'wake', text: 'SOUS LE LUSTRE…', sub: 'MONTEZ LE GRAND ESCALIER' },
    { shots: ['cintres', 'barque', 'orbite-g', 'orbite-d'], need: 3, text: 'IL TOMBE ! TROIS GRANDS TIRS' }, { shots: ['scene'], own: true, text: 'DÉMASQUEZ ERIK, EN SCÈNE' }] },
  twists: { proies: ['LES RATS DES CAVES', 'TOUCHEZ-EN TROIS'], miroirs: ['LA CHAMBRE DES MIROIRS', 'TRAVERSEZ DEUX FOIS UN MIROIR'], apesanteur: ['LE VOL DES SYLPHIDES', 'DEUX GRANDS TIRS EN VOLANT'], colosse: ['LA MORT ROUGE', 'FRAPPEZ-LA TROIS FOIS'] },
  lessons: [
    { name: 'LE GRAND ESCALIER', text: 'Montez la rampe du milieu jusqu’au palier.', steps: [{ shots: ['escalier'], need: 2, text: 'LE GRAND ESCALIER' }] },
    { name: 'LES CINTRES', text: 'Montez la rampe de droite : elle verse la bille dans la barque.', steps: [{ shots: ['cintres'], need: 2, text: 'LES CINTRES' }] },
    { name: 'LES TROIS COUPS', text: 'Frappez trois fois le rideau, puis entrez en scène, sans perdre la bille.', same: true, steps: [{ shots: ['rideau'], need: 3, text: 'LES TROIS COUPS' }, { shots: ['scene'], text: 'EN SCÈNE' }] },
    { mission: 0, text: 'Une mission entière : la loge n° 5, deux rampes, puis la scène.' },
    { boss: true, text: 'Démasquez Erik en trois billes.' },
  ],
};

/** Le mécanisme propre à la table. */
export const ENGINE = { key: 'orgue', name: 'L’ORGUE D’ERIK', sub: 'ÉCOUTEZ, PUIS REJOUEZ SON AIR', arm: ['barque', 'trappe', 'loge'], need: 2, span: 34, avoid: ['loge'], won: 'L’AIR EST JOUÉ' };

/** Les règles écrites. */
export const NOTICE = {
  lead: 'Paris, 1881. Un lustre garde les billes au-dessus du grand escalier ; quelqu’un, dans les murs, tient la chaîne.',
  multis: { lustre: ['escalier', 'Quand la flèche de l’escalier est allumée, le lustre hisse la bille et descend d’un cran. À la troisième, il tombe et les rend toutes. L’orgue rallume la flèche.'], bal: ['barque', 'Quatre traversées du lac.'] },
  engine: ['orgue', 'La barque, la trappe et la loge l’éveillent. Il joue quatre notes ; rejouez-les sur les cinq tuyaux. Une note voisine passe, la note juste paie double, et à chaque erreur il devient plus indulgent.'],
  more: [
    ['rideau', 'Les trois coups', 'Frappez trois fois le rideau : il se lève, et la scène donne les missions.'],
    ['barque', 'La barque', 'En route, un batteur choisit la rive : à gauche la grotte, qui frappe un coup au rideau ; à droite le bal, où les masques comptent double.'],
    ['trappe', 'La trappe', 'Trois petits rats la gardent. Elle passe sous les planches et vous rend en scène, rideau levé.'],
    ['loge', 'La loge n° 5', 'Elle est réservée. Cinq visites : le prochain jackpot double. Trois missions réussies y allument la bille en plus.'],
  ],
};

export class Game extends WithEngine(ByMissions(Base, ACT), ENGINE) {
  constructor(world) { super(world, RULES); }
  fresh() {
    Object.assign(this, { knocks: 0, lockLit: true, pipes: new Set(), trips: 0, visits: 0, waltz: 0, curtainUp: false, ratsAt: 0, playedAt: -9, air: 0, applause: 0, faceAt: -9 });
    this.shut();
    const { lustre, boat, curtain } = this.table;
    lustre.clear();
    Object.assign(boat, { ball: null, s: 0, home: true, route: 0 });
    curtain.closed = true;
  }
  ready() {
    super.ready();
    this.table.well.since = 0;
    this.raiseBank('rat');
    this.skill = { until: Infinity };
  }

  // ── Ce qui arrive
  event(e) {
    if (e.type === 'drop' && e.shape.bank === 'rat') return this.rat(e), true;
    if (e.type === 'hole') return (e.name === 'trappe' ? this.below(e.hole, e.ball) : this.stage(e.ball)), true;
    if (e.type === 'target' && e.name.startsWith('tuyau')) return this.note(Number(e.name.at(-1)) - 1), true;
    if (e.type === 'target' && e.name === 'loge') return this.box(), true;
    if (e.type === 'sensor' && e.name === 'escalier') return this.climb(e.ball), true;
    if (e.type === 'bumper') this.mask();
    if (e.type === 'mec') return this.works(e), true;
    return false;
  }
  works(e) {
    if (e.name === 'rideau') return this.knock();
    if (e.name === 'lustre') { if (!this.jackpot('lustre')) this.add(100000); return this.flash.set('lustre', this.now + 0.6); }
    if (e.name === 'chute') { this.burst = this.now + 1.4; this.world.nudge?.(0.12, 0.1); return; }
    if (e.name === 'barque') return this.embark();
    if (e.name === 'barque-pose') return this.land(e.route);
  }

  // ── La scène
  /** Le rideau doit-il être levé ? */
  get wantsStage() {
    if (this.over || this.tilted) return false;
    if (this.nested) return !!this.bout || this.isOrange('scene') || !!(this.multi?.super && this.multi.superShot === 'scene');
    return this.knocks >= KNOCKS || !!this.mode?.final || this.ready4final || this.modeShots().includes('scene') || !!(this.multi?.super && this.multi.superShot === 'scene') || (!!this.multi && this.multi.kind === 'folie');
  }
  knock() {
    if (this.inside('rideau', 0.25)) return;
    this.chain('rideau');
    this.add(50000 * this.combo);
    this.flash.set('rideau', this.now + 0.5);
    this.sound('top', 0);
    if (this.nested || this.wantsStage) return;
    this.knocks++;
    if (this.knocks < KNOCKS) return this.say(this.knocks === 1 ? 'UN COUP…' : 'DEUX COUPS…', 'LES TROIS COUPS LÈVENT LE RIDEAU', 1.6, 'rideau');
    this.say('LE RIDEAU SE LÈVE', 'EN SCÈNE !', 2.4, 'rideau');
    this.sound('ready');
  }
  stage(b) {
    const { scene } = this.table.hole;
    if (this.inside('scene', 0.5)) return scene.eject(b, 0.8); // sortie des dessous
    this.flash.set('scene', this.now + 1);
    this.chain('scene');
    this.applause = this.now + 2.5;
    this.knocks = 0;
    if (this.pays('scene')) return scene.eject(b, 1.4);
    if (this.modeLit && !this.mode && !(this.multi && this.ready4final)) return this.startMode(), scene.eject(b, 3);
    this.add(200000 * this.combo);
    this.say('EN SCÈNE', ['« ELLE CHANTE À DÉCROCHER LE LUSTRE »', '« PLACE AU THÉÂTRE ! »', '« LE FANTÔME EST DANS LA SALLE »'][this.bonus % 3], 1.8, 'rideau');
    scene.eject(b, 1.3);
  }
  rat(e) {
    this.add(75000);
    this.sound('drop');
    this.flash.set('rat', this.now + 0.5);
    if (!allDown(this.bank('rat'))) return this.nested ? undefined : this.say('PETIT RAT', `ENCORE ${this.bank('rat').filter((d) => !d.down).length} DEVANT LA TRAPPE`, 1.4);
    this.ratsAt = 0;
    this.say('LA TRAPPE EST LIBRE', 'PASSEZ SOUS LES PLANCHES', 2.2, 'trappe');
    this.sound('ready');
    void e;
  }
  muster() { this.raiseBank('rat'); }
  /** La trappe : la bille file sous les planches et ressort en scène, rideau levé. */
  below(h, b) {
    this.flash.set('trappe', this.now + 1);
    this.chain('trappe');
    this.inside('scene', 4);
    this.ratsAt = this.now + 3;
    h.send(b, this.table.hole.scene, 1.5, 0.4);
    if (this.pays('trappe')) return;
    this.add(250000 * this.combo);
    if (!this.nested) this.knocks = Math.max(this.knocks, KNOCKS - 1);
    this.say('SOUS LES PLANCHES', this.nested ? '' : 'UN COUP, ET LE RIDEAU SE LÈVE', 2, 'trappe');
    this.sound('shot', this.combo);
  }
  /** Table éteinte : le rideau se lève aussi pour rendre la bille. */
  letGo(h, b) { h.eject(b, 0.8); }

  // ── Le lustre
  climb(b) {
    if (this.inside('escalier')) return;
    const { lustre } = this.table;
    if (this.lockLit && !this.multi && !this.mode?.final && lustre.state === 'haut') return this.hang(b);
    // Chaque montée change la volée.
    this.table.ramps.escalier.route ^= 1;
    this.flash.delete('tir escalier');
    this.shot('escalier');
  }
  hang(b) {
    const { lustre } = this.table;
    lustre.take(b, this.world);
    this.flash.set('escalier', this.now + 1);
    this.chain('escalier');
    this.progress('escalier');
    this.add(500000);
    this.lockLit = false;
    this.pipes.clear();
    const n = lustre.balls.length;
    if (n < 3) {
      b.locked = true;
      this.say(n === 1 ? 'LE LUSTRE DESCEND' : 'LA CHAÎNE GRINCE…', `${n === 1 ? 'DEUX BILLES ENCORE' : 'ENCORE UNE BILLE'}`, 2.8, 'lustre');
      this.sound('lock', n);
      if (!this.playing.length && !this.queue.length) this.serve(true);
      return;
    }
    this.say('« ELLE CHANTE CE SOIR…', '…À DÉCROCHER LE LUSTRE »', 1.4, 'lustre');
    this.sound('groan', 1);
    this.after(1.15, () => {
      for (const o of lustre.balls) o.locked = false;
      lustre.fall();
      this.begin('lustre', 3, 20);
    });
  }
  /** Le gardien : deux billes sont déjà dans la couronne, il attend la troisième. */
  wake() {
    const { lustre } = this.table;
    if (lustre.state !== 'haut') Object.assign(lustre, { state: 'haut' });
    while (lustre.balls.length < 2) {
      const b = this.world.addBall(lustre.x, lustre.y, lustre.z + 0.03);
      lustre.take(b, null);
      Object.assign(b, { locked: true, clock: 0.85 });
    }
    this.lockLit = true;
  }
  calmed() {
    this.table.lustre.hoist();
    this.pipes.clear();
    this.say('LE RIDEAU TOMBE', 'ON RACCROCHE LE LUSTRE', 2, 'rideau');
  }

  // ── Le lac
  embark() {
    this.shot('barque');
    if (this.nested || this.multi || this.mode) return;
    if (this.message?.until <= this.now + 1.7) this.say('SUR LE LAC', 'GAUCHE : LA GROTTE · DROITE : LE BAL', 2.4, 'lac');
  }
  land(route) {
    this.add(150000);
    if (route) { this.waltz = this.now + 15; if (!this.nested && !this.multi) this.say('LE BAL', 'LES MASQUES COMPTENT DOUBLE', 1.8, 'bal'); }
    else if (!this.nested && !this.wantsStage && !this.multi) { this.knocks++; this.say('LA GROTTE D’ERIK', this.knocks >= KNOCKS ? 'LE RIDEAU SE LÈVE' : 'IL FRAPPE UN COUP AU RIDEAU', 1.8, 'lac'); this.sound('top', 0); }
    if (this.nested || this.multi || this.mode?.final) return;
    if (++this.trips < TRIPS) return;
    this.trips = 0;
    this.begin('bal');
  }
  mask() {
    if (this.now < this.waltz) this.add(50000);
    if (this.multi?.kind === 'bal') this.multi.value += 15000;
  }

  // ── La loge et l'orgue
  box() {
    if (this.extraLit) return void this.captiveHit();
    this.shot('loge');
    if (this.nested || ++this.visits < VISITS) return;
    this.visits = 0;
    this.swell = 2;
    this.win('VINGT MILLE FRANCS', 1500000, 'LE PROCHAIN JACKPOT DOUBLE', 'loge');
  }
  /** Un tuyau parle : vraie note, sur l'échelle de do. */
  sing(i) {
    this.table.organ.play(i);
    this.sound('step', NOTES[i] / 2);
    this.playedAt = this.now;
  }
  note(i) {
    if (this.inside(`tuyau ${i}`, 0.25)) return;
    this.sing(i);
    this.add(75000);
    this.flash.set('orgue', this.now + 0.5);
    this.chain('orgue');
    if (this.progress('note') || this.gear_.on) return;
    if (this.nested || this.multi || this.lockLit) return this.nested ? undefined : this.say(NAMES[i], '', 0.8);
    // Une gamme rallume le lustre ; un tuyau déjà pris passe la main à son voisin.
    const next = [i, i + 1, i - 1, i + 2, i - 2, i + 3, i - 3, i + 4, i - 4].find((k) => k >= 0 && k < 5 && !this.pipes.has(k));
    if (next !== undefined) this.pipes.add(next);
    const left = this.asked - this.pipes.size;
    if (left > 0) return this.say(NAMES[i], `ENCORE ${left} POUR ÉCLAIRER LE LUSTRE`, 1.6, 'orgue');
    this.lockLit = true;
    this.say('LE LUSTRE S’ALLUME', 'MONTEZ LE GRAND ESCALIER', 2.6, 'lustre');
    this.sound('ready');
  }
  /** Notes qu'il faut pour rallumer le lustre. */
  get asked() { return Math.min(5, 1 + this.table.lustre.balls.length + this.finals); }

  rouse() {
    if (this.gear_.on) return;
    super.rouse();
    const q = this.gear_;
    if (!q.on) return;
    q.goal = { air: AIRS[this.air++ % AIRS.length], k: 0, wide: 1, sure: 0 };
    this.after(1.4, () => this.recite());
  }
  /** L'orgue joue ce qui reste de l'air, puis montre le tuyau attendu. */
  recite() {
    const q = this.gear_;
    if (!q.on || !q.goal) return;
    const { goal } = q;
    this.table.organ.goal = -1;
    const rest = goal.air.notes.slice(goal.k);
    rest.forEach((n, i) => this.after(i * 0.42, () => q.on && q.goal === goal && this.sing(n)));
    this.after(rest.length * 0.42 + 0.2, () => { if (q.on && q.goal === goal) this.table.organ.goal = goal.air.notes[goal.k]; });
  }
  _orgue(e, keys, q, M) {
    if (!q.on || !q.goal || e.type !== 'target' || !e.name.startsWith('tuyau')) return;
    const { goal } = q, i = Number(e.name.at(-1)) - 1, want = goal.air.notes[goal.k], far = Math.abs(i - want);
    if (this.now < (goal.wait ?? 0)) return;
    goal.wait = this.now + 0.3;
    if (far > goal.wide) {
      goal.wide++;
      this.say('FAUSSE NOTE', `IL ATTENDAIT ${NAMES[want]}`, 1.8, 'orgue');
      this.sound('warning');
      this.after(0.9, () => this.recite());
      return;
    }
    goal.k++;
    goal.sure += far ? 0 : 1;
    q.until = Math.max(q.until, this.now + 16);
    this.add(far ? 250000 : 500000);
    if (goal.k < goal.air.notes.length) {
      M.goal = goal.air.notes[goal.k];
      return this.say(far ? 'PRESQUE JUSTE' : `${NAMES[i]} : JUSTE !`, `NOTE ${goal.k + 1} SUR 4 : ${NAMES[M.goal]}`, 1.8, 'orgue');
    }
    goal.air.notes.forEach((n, k) => this.after(0.3 + 0.3 * k, () => this.sing(n)));
    this.lockLit = true;
    this.mastered(2500000 + 1000000 * goal.sure, `${goal.air.name} : LE LUSTRE S’ALLUME`);
    M.goal = -1;
  }

  // ── À chaque image
  always(now) {
    super.always?.(now);
    const { curtain, hole, lustre } = this.table;
    // Une bille sous la scène, ou table éteinte : le rideau se lève pour la rendre.
    curtain.closed = !(this.wantsStage || hole.scene.balls.length > 0);
    if (this.tilted && lustre.state === 'pose') lustre.hoist();
  }
  tick(now) {
    super.tick(now);
    const { boat, lustre } = this.table;
    if (this.ratsAt && now > this.ratsAt) { this.ratsAt = 0; if (!(this.nested && this.aims().includes('trappe'))) this.raiseBank('rat'); }
    // Dans une mission qui demande la trappe, les rats se rangent.
    if (this.nested && this.aims().includes('trappe')) for (const d of this.bank('rat')) d.down = true;
    // En barque, les batteurs tiennent la rame.
    if (boat.ball && boat.s <= boat.fork) this.world.flippers.slice(0, 2).forEach((f, i) => { if (f.pressed && !this.oars?.[i] && boat.route !== i) { boat.choose(i); this.sound('top', i); if (!this.nested && !this.multi && !this.mode) this.say(i ? 'CAP SUR LE BAL' : 'CAP SUR LA GROTTE', '', 1.2, 'lac'); } });
    this.oars = this.world.flippers.slice(0, 2).map((f) => f.pressed);
    if (lustre.state === 'pose' && !this.multi && !lustre.balls.length) lustre.hoist();
  }
  place() { return this.open ? 'ouvert' : null; }
  tilts() { super.tilts?.(); this.table.lustre.balls.forEach((b) => (b.locked = true)); }
  wants(shot) {
    if (shot === 'scene') return this.wantsStage && !this.mode;
    if (shot === 'rideau') return !this.wantsStage && !this.nested;
    if (shot === 'escalier') return (this.lockLit && !this.multi) || !!(this.multi?.jack?.includes(shot) && !this.multi.super) || !!(this.multi?.super && this.multi.superShot === shot);
    if (shot === 'orgue') return this.gear_.on || (!this.lockLit && !this.multi) || null;
    if (shot === 'loge') return this.extraLit || null;
    if (shot === 'trappe') return (allDown(this.bank('rat')) && !this.multi) || null;
    return null;
  }
  lamp(name, n, blink) {
    const { organ, lustre } = this.table;
    if (name.startsWith('tuyau-')) return organ.voice[n - 1] > 0.25 ? 1 : this.gear_.on ? (organ.goal === n - 1 ? blink(4) : 0.06) : this.pipes.has(n - 1) ? 1 : 0.06;
    if (name.startsWith('coup-')) return n <= this.knocks || this.wantsStage ? 1 : 0.06;
    if (name.startsWith('bougie-')) return n <= lustre.balls.length ? 1 : n === lustre.balls.length + 1 && this.lockLit ? blink(2.6) : 0.05;
    if (name.startsWith('rive-')) return n <= this.trips ? 1 : 0.06;
    if (name.startsWith('rat-')) return this.bank('rat')[n - 1].down ? 1 : 0.07;
    return 0.1;
  }
  where() { return this.now < this.waltz ? `BAL : MASQUES ×2 · ${Math.ceil(this.waltz - this.now)} s` : null; }
  mood(now) { return 0.8 + 0.12 * Math.sin(now * 2.3) + 0.08 * Math.sin(now * 7.1) + (this.multi ? 0.6 * Math.sin(now * 6) ** 2 : 0); }
}
void money;
