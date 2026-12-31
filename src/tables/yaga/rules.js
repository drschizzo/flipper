// Baba Yaga : trois crânes allumés, et l'isba couve les billes ; la troisième éclôt. Trois vols d'oies lâchent la nuée.
// Le mortier emporte la bille où dit le batteur ; le bouleau la lance au cran où on le lâche ; trois cavaliers passent,
// blanc, rouge, noir, et changent ce qui compte double ; au four cuit le pain de la poupée, qui veille sur une bille.
import { Game as Base, money } from '../../kit/game.js';
import { ByMissions } from '../../kit/act.js';
import { WithEngine } from '../../kit/engines.js';
import { CRANS, SPIT } from './plan.js';

const MAIN = ['sentier', 'oies', 'isba', 'mortier', 'orbite-d'];
export const RULES = {
  main: MAIN,
  modes: [
    { name: 'LA PALISSADE', goal: 'ALLUMEZ LES CRÂNES', need: 4, time: 60, scene: 'crane', lit: ['crane'], by: 'crane' },
    { name: 'LE FUSEAU D’ARGENT', goal: 'FILEZ, FILEZ !', need: 25, time: 60, scene: 'fuseau', lit: ['fuseau-allee'], by: 'tourniquet' },
    { name: 'LES CHAMPIGNONS', goal: 'SECOUEZ LES AMANITES', need: 14, time: 60, scene: 'foret', by: 'bouee' },
    { name: 'LE MORTIER', goal: 'PAR LES AIRS', need: 3, time: 70, scene: 'mortier', lit: ['mortier', 'oies'] },
    { name: 'LA PELOTE DE LAINE', goal: 'SUIVEZ LE FIL', need: 3, time: 60, scene: 'poupee', roam: true },
    { name: 'AU BOUT DU MONDE', goal: 'TOUS LES CHEMINS', need: 5, time: 85, scene: 'cavaliers', each: MAIN },
  ],
  intro: 'isba', modeWon: 'FINE BESOGNE !', extraSub: 'LA SORCIÈRE EST BONNE',
  up: ['orbite-d', 'sentier'],
  labels: { sentier: ['LE SENTIER BLANC', 250000], oies: ['LES OIES-CYGNES', 700000], isba: ['L’ISBA', 200000], mortier: ['LE MORTIER VOLANT', 400000], 'orbite-d': ['LE CHEMIN NOIR', 500000], 'fuseau-allee': ['LE FUSEAU', 120000], clairiere: ['LA CLAIRIÈRE', 120000], four: ['LE FOUR', 200000] },
  multis: {
    couvee: { balls: 3, title: 'LA COUVÉE ÉCLÔT !', sub: 'TOUS LES CHEMINS : JACKPOT', scene: 'couvee', jack: ['sentier', 'oies', 'mortier', 'orbite-d'], value: 1300000, step: 300000, superAfter: 4, superShot: 'isba', superValue: 9000000, superSub: 'SUPER JACKPOT DANS L’ISBA', status: 'LA COUVÉE : JACKPOTS' },
    envol: { balls: 2, title: 'LA NUÉE S’ENVOLE', sub: 'OIES ET MORTIER : JACKPOT', scene: 'oies', jack: ['oies', 'mortier'], value: 1000000, step: 300000, status: 'LA NUÉE : OIES ET MORTIER' },
  },
  ledger: { hole: 'isba', big: 'couvee', small: 'envol', names: { missions: 'LES MISSIONS', grand: 'LE SUPER JACKPOT', petit: 'LA NUÉE', jouet: 'LE BOULEAU', adresse: 'L’ADRESSE', folie: 'LA GRANDE FOLIE' } },
  final: { name: 'L’OISEAU DE FEU', sub: 'IL SE POSE : TOUS LES TIRS', shot: 'isba', scene: 'plume', balls: 4, lit: ['UNE LUEUR DANS LES BOIS…', 'VISEZ L’ISBA'], last: 'L’ISBA, POUR SA PLUME !', win: 'LA PLUME D’OR', winSub: 'LA FORÊT S’EMBRASE : 50 000 000', lost: ['IL S’EST ENVOLÉ', 'RETOUR À L’ISBA'] },
};

/** Dans la descente : deux de ces cinq missions, puis la sorcière. */
export const ACT = {
  balls: [30e6, 72e6], dare: 'isba', need: 6, full: 30, guard: 4, main: MAIN, choices: ['oies', 'isba', 'orbite-d'], pick: 'UN TIR, UN BONUS', fall: 'TOMBEZ DANS LA MARE', scene: 'isba',
  missions: [
    { name: 'CHERCHER DU FEU', scene: 'crane', steps: [
      { shots: ['crane'], need: 3, text: 'ALLUMEZ TROIS CRÂNES' }, { shots: ['fuseau-allee', 'clairiere'], need: 1, text: 'TRAVERSEZ LA CLAIRIÈRE' }, { shots: ['four'], text: 'RANIMEZ LE FOUR' }, { shots: ['isba'], text: 'RAPPORTEZ LA FLAMME' }] },
    { name: 'LES TROIS CAVALIERS', scene: 'cavaliers', steps: [
      { shots: ['sentier'], text: 'LE BLANC : LE JOUR SE LÈVE' }, { shots: ['oies', 'mortier'], need: 1, text: 'LE ROUGE : LE SOLEIL MONTE' }, { shots: ['orbite-d'], text: 'LE NOIR : LA NUIT TOMBE' }] },
    { name: 'LES OIES-CYGNES', scene: 'oies', steps: [
      { shots: ['proie'], need: 4, twist: 'proies', text: 'CHASSEZ LES OIES' }, { shots: ['oies'], text: 'SUIVEZ LEUR VOL' }, { shots: ['four'], text: 'CACHEZ-VOUS DANS LE FOUR' }] },
    { name: 'LE MÉNAGE DE LA SORCIÈRE', scene: 'poupee', steps: [
      { shots: ['tourniquet'], need: 10, text: 'FILEZ LA LAINE' }, { shots: ['bouee'], need: 5, text: 'CUEILLEZ LES CHAMPIGNONS' }, { shots: ['four'], text: 'ENFOURNEZ LE PAIN' }, { shots: ['isba'], text: 'TOUT EST PRÊT, MAÎTRESSE' }] },
    { name: 'LA GRANDE FORÊT', scene: 'foret', steps: [
      { shots: ['bouee'], need: 4, text: 'SOUS LES AMANITES' }, { shots: ['bouleau'], need: 1, do: 'rouse', text: 'FAITES PLOYER LE BOULEAU' }, { shots: ['mortier', 'oies'], need: 1, text: 'PAR-DESSUS LES ARBRES' }] },
  ],
  boss: { name: 'BABA YAGA', scene: 'mortier', steps: [
    { shots: ['crane'], need: 3, text: 'VOLEZ-LUI SES LANTERNES' }, { shots: ['isba'], own: true, text: 'ENTREZ CHEZ ELLE' }, { shots: ['mortier', 'oies', 'sentier', 'orbite-d'], need: 4, text: 'FUYEZ PAR LES BOIS' },
    { shots: ['four'], text: 'AU FOUR, LA SORCIÈRE !' }, { shots: ['isba'], own: true, text: 'L’ISBA EST À VOUS' }] },
  twists: { proies: ['LES OIES SAUVAGES', 'TOUCHEZ-EN TROIS'], canon: ['LE GROS POÊLE', 'UN BATTEUR : FEU'], griffe: ['LA PATTE DE POULE', 'ARRACHEZ-LUI LA BILLE'], miroirs: ['LES DEUX PUITS', 'ENTREZ PAR L’UN, SORTEZ PAR L’AUTRE'], colosse: ['L’OURS DE LA FORÊT', 'FRAPPEZ-LE TROIS FOIS'] },
  lessons: [
    { name: 'LE MORTIER VOLANT', text: 'Montez la rampe à droite de l’isba : les deux batteurs y mènent.', steps: [{ shots: ['mortier'], need: 2, text: 'LE MORTIER VOLANT' }] },
    { name: 'LES OIES-CYGNES', text: 'Montez la rampe de gauche, avec le batteur droit.', steps: [{ shots: ['oies'], need: 2, text: 'LES OIES-CYGNES' }] },
    { name: 'DU FEU, PUIS L’ISBA', text: 'Deux crânes, puis l’isba, sans perdre la bille.', same: true, steps: [{ shots: ['crane'], need: 2, text: 'DEUX CRÂNES' }, { shots: ['isba'], text: 'L’ISBA' }] },
    { mission: 0, text: 'Une mission entière : les crânes, la clairière, le four, l’isba.' },
    { boss: true, text: 'Échappez à la sorcière en trois billes.' },
  ],
};
export const NOTICE = {
  lead: 'Au plus profond de la forêt, une isba court sur des pattes de poule. Il faut lui parler poliment : tourne le dos aux arbres, le devant vers moi.',
  multis: { couvee: ['isba', 'Allumez les yeux des trois crânes : l’isba s’assoit sur la bille et la couve. Deux œufs l’attendent ; au troisième, tout éclôt.'], envol: ['oies', 'Chaque passage du rail réveille une oie-cygne. À la troisième, la nuée s’envole.'] },
  engine: ['bouleau', 'Dix coups d’amanite font ployer le bouleau. Il prend la bille dans sa cime et se tend, cran par cran : clairière, mortier, oies. Un batteur le lâche. Au cran éclairé : 7 millions ; ailleurs, 1,5.'],
  more: [['isba', 'L’isba', 'De dos, trois coups la font tourner. Après chaque bille rendue, elle fait un pas jusqu’à son autre nid, et le passage qu’elle quitte mène à la clairière.'], ['mortier', 'Le mortier', 'Il s’envole avec la bille. Un batteur choisit de quel côté il la pose : suivez la flèche allumée, 1 million.'], ['orbite-d', 'Les cavaliers', 'Le blanc prend le sentier, le rouge suit les oies, le noir prend le chemin de droite. Chacun double ses tirs pendant 20 s ; les trois : 3 millions.'], ['four', 'Le four', 'Trois fournées : la poupée de Vassilissa veille, et rapporte la prochaine bille perdue.']],
};
/** Le mécanisme propre à la table. */
export const ENGINE = { key: 'bouleau', name: 'LE BOULEAU SE PENCHE', sub: 'POSEZ LA BILLE DANS SA CIME', arm: ['bouee'], need: 10, span: 40, avoid: [], won: 'QUEL COUP DE FOUET !' };
const WHERE = ['LA CLAIRIÈRE', 'LE MORTIER', 'LES OIES'];
export const RIDERS = [
  { key: 'sentier', name: 'LE CAVALIER BLANC', sub: 'LE JOUR : CRÂNES ET FUSEAU ×2', twice: ['crane', 'fuseau-allee', 'clairiere'] },
  { key: 'oies', name: 'LE CAVALIER ROUGE', sub: 'LE SOLEIL : LES RAMPES ×2', twice: ['oies', 'mortier'] },
  { key: 'orbite-d', name: 'LE CAVALIER NOIR', sub: 'LA NUIT : ISBA ET FOUR ×2', twice: ['isba', 'four'] },
];
const RIDE = 20; // (s) un cavalier passé change ce qui compte
const FACING = 15; // (s) elle reste de face après trois coups

export class Game extends WithEngine(ByMissions(Base, ACT), ENGINE) {
  constructor(world) { super(world, RULES); }
  fresh() {
    this.shut();
    Object.assign(this, { eyes: [0, 0, 0], eyeAt: [-9, -9, -9], lockLit: false, locks: 0, geese: 0, gooseAt: -9, plumes: 0, plumeAt: -9, knocks: 0, knockAt: -9, faceUntil: 0, spitAt: -9, rides: new Set(), rider: -1, rideAt: -99, fire: 0, fireAt: -9, doll: false, dollAt: -9, landing: 0, course: 0, courseAt: -9, side_: 0 });
    Object.assign(this.table.isba, { brood: false });
    this.table.isba.want = false;
  }
  ready() {
    super.ready();
    this.table.well.since = 0;
    this.skill = { target: Math.floor(this.now * 7) % 3, until: Infinity };
  }
  shot(name, points) {
    const twice = this.doubles(name) ? 2 : 1, value = points ?? RULES.labels[name]?.[1] ?? 100000;
    super.shot(name, value * twice);
  }
  doubles(name) { return this.now < this.rideAt + RIDE && !!RIDERS[this.rider]?.twice.includes(name); }

  event(e) {
    if (e.type === 'mec') return this.works(e), true;
    if (e.type === 'target' && e.name.startsWith('crane')) return this.lantern(Number(e.name.at(-1)) - 1), true;
    if (e.type === 'hole') return e.hole.name === 'four' ? this.bake(e.hole, e.ball) : this.enter(e.hole, e.ball), true;
    if (e.type === 'sensor' && e.name.startsWith('clairiere')) { if (e.ball.vy > 0.2) { this.shot('clairiere'); if (this.skill?.target === 0) this.skill = null; } return true; }
    if (e.type === 'sensor' && e.name === 'fuseau-allee') { if (e.ball.vy > 0.2) this.shot('fuseau-allee'); return true; }
    return false;
  }
  works(e) {
    if (e.name === 'seuil') {
      this.add(25000);
      this.knocks++;
      this.knockAt = this.now;
      this.sound('drop');
      if (this.knocks < 3) return this.say(this.knocks === 1 ? 'ISBA, PETITE ISBA…' : 'TOURNE LE DOS À LA FORÊT', this.knocks === 1 ? 'ENCORE 2 COUPS' : 'ENCORE UN', 1.4);
      this.knocks = 0;
      this.faceUntil = this.now + FACING;
      return this.say('LE DEVANT VERS MOI !', 'LA PORTE EST OUVERTE', 2.2, 'isba');
    }
    if (e.name === 'embarque') {
      this.course = Math.floor(this.now * 131) % 2;
      this.courseAt = this.now;
      this.protect();
      return this.say('ELLE VOUS EMPORTE !', this.course ? 'BATTEUR DROIT !' : 'BATTEUR GAUCHE !', 2.6, 'mortier');
    }
    if (e.name === 'mortier-pose') {
      this.courseAt = -9;
      if (e.route < 2) { this.protect(); if (e.route === this.course) return this.win('BIEN PILOTÉ', 1000000, 'LE MORTIER VOUS OBÉIT', 'mortier'); }
      return this.add(100000);
    }
    if (e.name === 'pas') { this.sound('drop'); if (!this.message || this.message.until < this.now) this.say('L’ISBA A MARCHÉ', 'ELLE A DEUX NIDS', 1.2); }
  }
  _bouleau(e, keys, q, M) {
    if (e.type !== 'mec') return;
    if (e.name === 'cime') { this.landing = Math.floor(this.now * 97) % 3; this.protect(); this.say('LE BOULEAU VOUS TIENT', `LÂCHEZ AU CRAN : ${WHERE[this.landing]}`, 4, 'bouleau'); }
    if (e.name === 'cran') this.sound('step', e.notch * 3);
    if (e.name !== 'atterrit') return;
    this.protect();
    const good = e.notch === this.landing;
    this.plume();
    this.mastered(good ? 7000000 : 1500000, good ? `${WHERE[e.notch]} : 7 000 000` : `${WHERE[e.notch]} : 1 500 000`);
    void M; void CRANS;
  }

  special(name) {
    const r = RIDERS.findIndex((o) => o.key === name);
    if (r >= 0) this.gallop(r);
    if (name === 'oies') return this.honk();
    return false;
  }
  /** Un cavalier traverse la clairière : la lumière change, et ce qui compte double avec elle. */
  gallop(r) {
    if (this.now < this.rideAt + 1.5) return;
    Object.assign(this, { rider: r, rideAt: this.now });
    if (this.nested || this.mode?.final) return;
    this.rides.add(r);
    this.after(1.7, () => {
      if (this.over || this.tilted) return;
      if (this.rides.size < 3) { if (!this.mode && !this.multi) this.say(RIDERS[r].name, RIDERS[r].sub, 2, 'cavaliers'); return; }
      this.rides.clear();
      this.plume();
      this.win('UN JOUR ENTIER A PASSÉ', 3000000, 'LE BLANC, LE ROUGE, LE NOIR', 'cavaliers');
    });
  }
  honk() {
    this.gooseAt = this.now;
    if (this.multi || this.mode?.final) return false;
    this.geese = Math.min(3, this.geese + 1);
    if (this.nested) return false;
    if (this.geese < 3) return this.mode ? false : (this.say(this.geese === 1 ? 'UNE OIE S’ÉVEILLE' : 'DEUX OIES BATTENT DES AILES', `ENCORE ${3 - this.geese} : LA NUÉE`, 1.8, 'oies'), true);
    this.geese = 0;
    this.progress('oies');
    this.begin('envol');
    this.plume();
    return true;
  }
  /** Une plume de feu de plus, au faîte du grand sapin. */
  plume() {
    if (this.nested || this.mode?.final) return;
    this.plumes++;
    this.plumeAt = this.now;
    if (this.plumes < 6) return;
    this.after(1.6, () => { this.plumes = 0; this.win('SIX PLUMES DE FEU', 8000000, null, 'plume', 'super'); });
  }
  /** Un crâne de la palissade ; déjà allumé, il passe le feu à son voisin. */
  lantern(i) {
    const k = this.eyes[i] ? this.eyes.findIndex((v) => !v) : i;
    this.eyeAt[i] = this.now;
    this.sound('step', i * 2);
    this.chain('crane');
    this.flash.set('crane', this.now + 0.6);
    this.add((k < 0 ? 60000 : 150000) * (this.doubles('crane') ? 2 : 1));
    if (this.skill) { if (this.skill.target === i) this.win('TIR D’ADRESSE', 2000000); this.skill = null; }
    this.progress('crane');
    if (k < 0) return;
    this.eyes[k] = 1;
    this.eyeAt[k] = this.now;
    const left = 3 - this.eyes.reduce((a, b) => a + b, 0), quiet = this.nested || this.mode || this.multi;
    if (left) { if (!quiet) this.say(left === 2 ? 'UN CRÂNE S’ALLUME' : 'DEUX CRÂNES S’ALLUMENT', `ENCORE ${left}`, 1.4); return; }
    this.add(600000);
    this.sound('ready');
    this.plume();
    this.after(2.5, () => { this.eyes = [0, 0, 0]; });
    if (this.nested) return;
    if (!this.lockLit && !this.multi && !this.mode?.final) { this.lockLit = true; this.say('LA PALISSADE FLAMBOIE', 'L’ISBA VEUT COUVER', 2.6, 'couvee'); }
    else this.say('LA PALISSADE FLAMBOIE', money(600000), 2, 'crane');
  }

  // ── Le four : on ranime, on enfourne, et la poupée mange à sa faim.
  bake(h, b) {
    this.flash.set('four', this.now + 1);
    this.fireAt = this.now;
    this.chain('four');
    this.add(200000 * (this.doubles('four') ? 2 : 1));
    this.side_ ^= 1;
    h.exit.v = this.side_ ? [-0.35, -1.15, 0] : [-0.67, -1.15, 0];
    const paid = this.pays('four');
    h.eject(b, 1.3);
    if (this.nested) { if (!paid) this.say('LE FOUR RONFLE', money(200000), 1.4, 'four'); return; }
    this.fire = Math.min(3, this.fire + 1);
    if (this.fire < 3) { if (!paid) this.say(this.fire === 1 ? 'LA PÂTE LÈVE' : 'LA CROÛTE DORE', `ENCORE ${3 - this.fire}`, 1.6, 'four'); return; }
    this.after(1.2, () => { this.fire = 0; });
    this.plume();
    this.doll = true;
    this.dollAt = this.now;
    this.win('LE PAIN EST CUIT', 1500000, 'LA POUPÉE VEILLE SUR VOUS', 'poupee');
  }
  /** La poupée de Vassilissa rapporte une bille, une fois. */
  redo(lost) {
    if (super.redo?.(lost)) return true;
    if (!lost || !this.doll || this.multi || this.over || this.tilted || this.now < this.saveUntil || this.playing.length) return false;
    this.doll = false;
    this.dollAt = this.now;
    this.serve(true);
    this.say('LA POUPÉE LA RAPPORTE', 'NE PLEURE PAS, VASSILISSA', 2.6, 'poupee');
    return true;
  }

  // ── L'isba : elle s'assoit, elle couve, elle rend, elle fait un pas.
  enter(h, b) {
    const H = this.table.isba;
    if (h !== H.hut.hole) return h.eject(b, 0.6);
    this.flash.set('isba', this.now + 1);
    this.knocks = 0;
    this.faceUntil = 0;
    H.brood = true;
    this.chain('isba');
    const out = (t) => {
      this.side_ ^= 1;
      h.exit.v = [...SPIT[H.side][this.side_], 0];
      h.eject(b, t);
      this.after(t - 0.25, () => { H.brood = false; this.spitAt = this.now; });
      this.after(t + 0.7, () => { if (!this.mode?.final) H.go(); });
    };
    if (this.pays('isba')) return out(1.8);
    if (this.extraLit) { this.extraLit = false; this.extra++; this.say('BILLE EN PLUS', RULES.extraSub, 3, 'jackpot'); this.sound('fanfare', 0); return out(2.2); }
    if (this.lockLit && !this.multi && !this.mode?.final) return this.keep(h, b);
    if (this.modeLit && !this.mode && !(this.multi && this.ready4final)) return this.startMode(), out(3);
    this.add(200000 * (this.doubles('isba') ? 2 : 1));
    if (!this.nested) this.say('ELLE S’ASSOIT DESSUS', 'PUIS ELLE CHANGE D’AVIS', 1.8, 'isba');
    out(1.8);
  }
  keep(h, b) {
    const H = this.table.isba;
    this.locks++;
    this.add(600000);
    this.sound('lock', this.locks);
    if (this.locks < 3) {
      b.locked = true;
      this.say(this.locks === 1 ? 'ELLE COUVE UN ŒUF' : 'ELLE COUVE DEUX ŒUFS', this.locks === 1 ? 'ENCORE DEUX BILLES' : 'LA PROCHAINE ÉCLÔT', 2.8, 'couvee');
      this.saveUntil = Math.max(Number.isFinite(this.saveUntil) ? this.saveUntil : 0, this.now + 10);
      this.after(1.6, () => { H.brood = false; });
      if (!this.playing.length && !this.queue.length) this.serve(true);
      return;
    }
    this.locks = 0;
    this.lockLit = false;
    h.balls.forEach((o, i) => { o.locked = false; h.eject(o, 2 + i * 1.1); });
    h.exit.v = [...SPIT[H.side][0], 0];
    this.after(1.8, () => { this.spitAt = this.now; H.brood = false; });
    this.after(5.6, () => H.go());
    this.begin('couvee');
  }
  tick(now) {
    super.tick(now);
    const ups = this.world.flippers.slice(0, 2).map((f) => f.pressed);
    ups.forEach((p, i) => { if (p && !this.held_?.[i]) this.table.mortar.press(i === 1); });
    this.held_ = ups;
  }
  get hungry() {
    if (this.tilted) return false;
    if (this.over) return Math.sin(this.now * 0.7) > 0;
    if (this.now < this.faceUntil || this.extraLit || this.lockLit && !this.multi || this.wanted('isba')) return true;
    if (this.nested) return !!this.offer || !!this.open || !!this.bout;
    return false;
  }
  always() { this.table.isba.want = this.hungry || this.table.isba.brood; }
  place() { return this.open ? 'ouvert' : null; }
  where() { return this.now < this.rideAt + RIDE && !this.lockLit ? RIDERS[this.rider].sub : this.lockLit ? `L’ISBA COUVE · ${this.locks} SUR 3` : 'ALLUMEZ LES TROIS CRÂNES'; }
  wants(shot) {
    if (shot === 'bouleau') return this.table.engine.out && !this.table.engine.ball ? true : null;
    if (this.multi || this.mode?.final) return null;
    if (shot === 'crane') return !this.lockLit;
    if (shot === 'isba') return this.lockLit || (this.modeLit && !this.mode) || this.extraLit ? true : null;
    if (shot === 'oies') return this.geese === 2 ? true : null;
    if (shot === 'four') return this.fire === 2 ? true : null;
    return null;
  }
  lamp(name, n, blink) {
    const E = this.table.engine, on = this.now < this.rideAt + RIDE;
    if (name.startsWith('crane-')) return this.eyes[n - 1] ? 1 : this.skill?.target === n - 1 ? blink(6) : 0.07;
    if (name.startsWith('oeuf-')) return this.multi?.kind === 'couvee' ? blink(7) : n <= this.locks ? 1 : n === this.locks + 1 && this.lockLit ? blink(2) : 0.05;
    if (name.startsWith('oie-')) return this.multi?.kind === 'envol' ? blink(8) : n <= this.geese ? 1 : n === 3 && this.geese === 2 ? blink(3) : 0.05;
    if (name.startsWith('cavalier-')) return on && this.rider === n - 1 ? blink(4) : this.rides.has(n - 1) ? 1 : 0.06;
    if (name.startsWith('pain-')) return n <= this.fire ? 1 : 0.05;
    if (name.startsWith('cran-')) return E.ball ? (this.landing === n - 1 ? blink(9) : E.notch === n - 1 ? 0.6 : 0.05) : 0.05;
    if (name.startsWith('vol-')) return this.table.mortar.ball && this.course === n - 1 ? blink(9) : 0.05;
    if (name === 'poupee') return this.doll ? 1 : 0.05;
    return 0.1;
  }
  mood(now) { const n = now < (this.rideAt ?? -99) + RIDE ? [0.3, 0.2, -0.3][this.rider] : 0; return 0.85 + n + 0.06 * Math.sin(now * 5.3) * Math.sin(now * 2.1) + (this.multi ? 0.5 : 0) + 0.9 * Math.exp(-Math.max(0, now - (this.plumeAt ?? -9)) * 2); }
}
