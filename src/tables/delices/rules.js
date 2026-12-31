// Le Jardin des délices : deux volets qui ne s'ouvrent jamais longtemps ensemble, une fraise à pousser jusqu'à l'homme-arbre,
// un prince-oiseau qui met les billes en bulles, et une harpe à jouer d'un trait.
import { Game as Base } from '../../kit/game.js';
import { ByMissions } from '../../kit/act.js';
import { WithEngine } from '../../kit/engines.js';

const MAIN = ['orbite-g', 'eden', 'cavalcade', 'oeuf', 'harpe', 'orbite-d'];
/** Ce que chaque volet ferme. */
const WING = { g: ['eden', 'sente'], d: ['prince', 'harpe', 'corde', 'oreilles'] };
const SIDE = { g: 'L’ÉDEN', d: 'L’ENFER' };
/** Gamme de la harpe, en demi-tons : pentatonique, aucune fausse note. */
export const SCALE = [0, 3, 5, 7, 10, 12];
const TUNES = 4, KNOCKS = 2, CALLS = 5;

export const RULES = {
  main: MAIN,
  modes: [
    { name: 'LE TROISIÈME JOUR', goal: 'REPEUPLEZ L’ÉDEN', need: 4, time: 60, scene: 'eden', lit: ['bete'], by: 'bete' },
    { name: 'LA CAVALCADE', goal: 'FAITES LE TOUR DE L’ÉTANG', need: 3, time: 60, scene: 'cavalcade', lit: ['cavalcade', 'orbite-g', 'orbite-d'] },
    { name: 'LES FRUITS GÉANTS', goal: 'FAITES ÉCLATER LES FRUITS', need: 16, time: 60, scene: 'fruits', lit: ['sente', 'orbite-g'], by: 'bouee' },
    { name: 'L’ENFER MUSICAL', goal: 'FAITES SONNER LA HARPE', need: 3, time: 60, scene: 'harpe', lit: ['harpe'] },
    { name: 'LA NEF DES FOUS', goal: 'SUIVEZ LE FOU', need: 4, time: 70, scene: 'nef', roam: true },
    { name: 'LE TRIPTYQUE ENTIER', goal: 'PARCOUREZ LES TROIS PANNEAUX', need: 6, time: 90, scene: 'triptyque', each: MAIN },
  ],
  intro: 'triptyque', modeWon: 'PANNEAU ACHEVÉ', captiveBack: 'DANS LE MILLE', extraSub: 'LA CHOUETTE L’AVAIT VUE',
  up: ['orbite-g', 'orbite-d'],
  labels: { eden: ['LA RAMPE DE L’ÉDEN', 200000], cavalcade: ['LA CAVALCADE', 250000], harpe: ['LA HARPE', 200000], oeuf: ['L’ŒUF CREUX', 200000], 'orbite-g': ['LE VOL D’OISEAUX', 150000], 'orbite-d': ['LES POISSONS VOLANTS', 150000], sente: ['LA SENTE DE L’ÉTANG', 150000], prince: ['LE PRINCE-OISEAU', 200000], chouette: ['LA CHOUETTE', 150000], fraise: ['LA FRAISE', 50000], bete: ['LES BÊTES', 75000], volet: ['LE VOLET', 50000], corde: ['UNE CORDE', 25000], oreilles: ['LES OREILLES AU COUTEAU', 75000], fontaine: ['LA FONTAINE', 50000] },
  multis: {
    bulles: { balls: 3, title: 'LES BULLES CRÈVENT !', sub: 'TROIS BILLES : JACKPOTS', scene: 'prince', jack: ['eden', 'cavalcade', 'harpe', 'prince', 'orbite-g'], value: 900000, step: 200000, superAfter: 4, superShot: 'oeuf', superValue: 5000000, superSub: 'SUPER JACKPOT DANS L’ŒUF', status: 'LES BULLES : JACKPOTS' },
    musique: { balls: 2, title: 'L’ENFER MUSICAL', sub: 'CHAQUE CORDE GONFLE LE JACKPOT', scene: 'harpe', jack: ['harpe', 'prince', 'orbite-d', 'eden'], value: 500000, step: 150000, superAfter: 4, superShot: 'cavalcade', superValue: 4000000, superSub: 'SUPER JACKPOT : CAVALCADE', status: 'ENFER MUSICAL : JACKPOTS' },
  },
  ledger: { hole: 'oeuf', big: 'bulles', small: 'musique', names: { missions: 'LES MISSIONS', grand: 'LE SUPER JACKPOT', petit: 'L’ENFER MUSICAL', jouet: 'LE TRIPTYQUE', adresse: 'L’ADRESSE', folie: 'LA GRANDE FOLIE' } },
  final: { name: 'LE JARDIN DES DÉLICES', sub: 'LE TRIPTYQUE S’OUVRE EN GRAND', shot: 'oeuf', scene: 'arbre', balls: 4, lit: ['LES TROIS PANNEAUX…', 'L’HOMME-ARBRE VOUS ATTEND'], last: 'IL TOURNE LA TÊTE : DANS L’ŒUF !', win: 'LE JARDIN EST À VOUS', winSub: 'DÉLICES SANS FIN : 50 000 000', lost: ['LE JARDIN SE REFERME…', 'RETOUR À L’ŒUF'] },
};

/** Dans la descente (`nested`) : deux de ces cinq missions, puis l'homme-arbre. */
export const ACT = {
  balls: [34e6, 95e6], dare: 'oeuf', need: 5, full: 10, guard: 8, main: MAIN, choices: ['eden', 'cavalcade', 'harpe'], pick: 'UN TIR, UN BONUS', fall: 'TOMBEZ DANS LE GLOBE', scene: 'triptyque',
  missions: [
    { name: 'L’ÉDEN', scene: 'eden', steps: [
      { shots: ['bete'], need: 2, text: 'SALUEZ DEUX BÊTES' }, { shots: ['eden', 'sente'], need: 2, text: 'PAR LE VOLET DE GAUCHE, DEUX FOIS', sub: 'LA RAMPE OU LA SENTE' }, { shots: ['chouette'], text: 'RÉVEILLEZ LA CHOUETTE' }] },
    { name: 'LA CAVALCADE', scene: 'cavalcade', steps: [
      { shots: ['cavalcade'], text: 'EN SELLE : LA CAVALCADE' }, { shots: ['orbite-g', 'orbite-d'], need: 2, text: 'DEUX TOURS DE PISTE' }, { shots: ['cavalcade'], text: 'ENCORE UN TOUR D’ÉTANG' }] },
    { name: 'LES FRUITS', scene: 'fruits', steps: [
      { shots: ['fraise'], need: 2, text: 'POUSSEZ LA FRAISE' }, { shots: ['bouee', 'fontaine'], need: 9, text: 'FAITES ÉCLATER LES FRUITS' }, { shots: ['oeuf'], text: 'NOURRISSEZ L’HOMME-ARBRE', sub: 'DROIT DANS L’ŒUF' }] },
    { name: 'L’ENFER MUSICAL', scene: 'harpe', steps: [
      { shots: ['harpe'], need: 2, text: 'JOUEZ DE LA HARPE, DEUX FOIS' }, { shots: ['prince'], text: 'LE PRINCE A FAIM', sub: 'L’ENFER OU LA CAVALCADE' }, { shots: ['orbite-d', 'orbite-g'], text: 'FUYEZ PAR UN COULOIR' }] },
    { name: 'LA NEF DES FOUS', scene: 'nef', steps: [
      { shots: ['triptyque'], need: 2, do: 'rouse', text: 'FRANCHISSEZ LES VOLETS', sub: 'CHAQUE BATTEUR TIRE LE SIEN' }, { shots: ['cavalcade', 'eden', 'harpe'], need: 1, text: 'UNE RAMPE, AU CHOIX' }, { shots: ['oeuf'], text: 'ACCOSTEZ DANS L’ŒUF' }] },
  ],
  boss: { name: 'L’HOMME-ARBRE', scene: 'arbre', steps: [
    { shots: ['eden', 'harpe'], need: 2, text: 'IL REGARDE AILLEURS : UNE RAMPE' }, { shots: ['prince'], own: true, do: 'wake', text: 'LE PRINCE TIENT DEUX BULLES', sub: 'DONNEZ-LUI LA TROISIÈME' },
    { shots: ['cavalcade', 'eden', 'orbite-g', 'orbite-d'], need: 3, text: 'IL SE RETOURNE ! TROIS GRANDS TIRS' }, { shots: ['oeuf'], own: true, text: 'AU CŒUR DE L’ŒUF' }] },
  twists: { proies: ['LES POISSONS À PATTES', 'TOUCHEZ-EN TROIS'], canon: ['LE PORC-ÉPIC', 'TIREZ SES PIQUANTS'], tempete: ['LE VENT DE L’ENFER', 'DEUX GRANDS TIRS SOUS LES RAFALES'], colosse: ['LE LAPIN CHASSEUR', 'FRAPPEZ-LE TROIS FOIS'] },
  lessons: [
    { name: 'LA CAVALCADE', text: 'Montez la rampe du milieu : elle mène au prince-oiseau.', steps: [{ shots: ['cavalcade'], need: 2, text: 'LA CAVALCADE' }] },
    { name: 'LA HARPE', text: 'Montez la rampe de droite d’un trait, pour en faire sonner les cordes.', steps: [{ shots: ['harpe'], need: 2, text: 'LA HARPE' }] },
    { name: 'LA FRAISE', text: 'Poussez la fraise jusqu’à l’homme-arbre, puis entrez dans l’œuf, sans perdre la bille.', same: true, steps: [{ shots: ['fraise'], need: 2, text: 'POUSSEZ LA FRAISE' }, { shots: ['oeuf'], text: 'DANS L’ŒUF' }] },
    { mission: 0, text: 'Une mission entière : deux bêtes, le volet de gauche, puis la chouette.' },
    { boss: true, text: 'Battez l’homme-arbre en trois billes.' },
  ],
};

/** Le mécanisme propre à la table. */
export const ENGINE = { key: 'triptyque', name: 'LE TRIPTYQUE', sub: 'CHAQUE BATTEUR TIRE SON VOLET', arm: ['chouette', 'oeuf', 'eden'], need: 2, span: 32, avoid: ['prince', 'harpe', 'eden'], won: 'LE TRIPTYQUE EST PEINT' };

/** Les règles écrites. */
export const NOTICE = {
  lead: 'Bois-le-Duc, vers 1500. L’Éden à gauche, l’Enfer à droite : un tir réussi referme son volet et ouvre l’autre.',
  multis: { bulles: ['prince', 'Les bêtes de l’Éden lui ouvrent le bec : le prince-oiseau garde la bille suivante dans une bulle. À la troisième, toutes crèvent.'], musique: ['harpe', 'Quatre passages sur la harpe.'] },
  engine: ['triptyque', 'La chouette, l’œuf et l’Éden l’éveillent. Un seul volet reste ouvert : celui du dernier batteur pressé. Passez trois fois ; du côté demandé, le passage paie double.'],
  more: [
    ['volet', 'Les volets', 'Fermé, un volet cède au deuxième coup. Il laisse toujours sortir la bille.'],
    ['fraise', 'La fraise géante', 'Chaque coup la pousse. Attendez trop, elle redescend. Gobée par l’homme-arbre, elle libère l’œuf, qui donne les missions.'],
    ['prince', 'Le prince-oiseau', 'La cavalcade et l’Enfer mènent à son bec. Il rend la bille dans une bulle, qui crève au bord de l’étang : la fontaine l’emporte vers les fruits.'],
    ['chouette', 'La chouette', 'Cinq visites : le prochain jackpot double. Trois missions réussies y allument la bille en plus.'],
  ],
};

export class Game extends WithEngine(ByMissions(Base, ACT), ENGINE) {
  constructor(world) { super(world, RULES); }
  fresh() {
    Object.assign(this, { wing: 'g', raps: 0, lockLit: true, beasts: new Set(), tunes: 0, visits: 0, plucked: [], chord: { from: -9, n: 0 }, fedAt: -9, lookAt: null, both: 0 });
    this.shut();
    const { berry, prince } = this.table;
    prince.clear();
    berry.clear();
  }
  ready() {
    super.ready();
    this.table.well.since = 0;
    this.skill = { until: Infinity };
  }

  // ── Ce qui arrive
  event(e) {
    if (e.type === 'hole') return this.hatchling(e.ball), true;
    if (e.type === 'target' && e.name.startsWith('bete')) return this.beast(Number(e.name.at(-1)) - 1), true;
    if (e.type === 'target' && e.name === 'chouette') return this.owl(), true;
    if (e.type === 'sensor' && e.name.startsWith('corde')) return this.pluck(Number(e.name.at(-1)) - 1, e.ball), true;
    if (e.type === 'sensor' && e.name === 'harpe') return this.tune(), true;
    if (e.type === 'sensor' && e.name === 'eden') return this.cross('g', 'eden'), true;
    if (e.type === 'sensor' && e.name === 'sente') { if (e.ball?.vy > 0.2) this.cross('g', 'sente'); return true; }
    if (e.type === 'mec') return this.works(e), true;
    return false;
  }
  works(e) {
    if (e.name.startsWith('volet')) return this.rap(e.name.at(-1));
    if (e.name === 'fraise') return this.push();
    if (e.name === 'gobe') return this.fed();
    if (e.name === 'prince') return this.swallow(e.ball);
    if (e.name === 'bulle') { this.sound('top', 1); return; }
    if (e.name === 'oreilles') { this.flash.set('oreilles', this.now + 0.5); return this.add(75000); }
    if (e.name === 'fontaine') { this.flash.set('fontaine', this.now + 0.5); this.add(50000); this.progress('bouee'); this.sound('step', 5); }
  }

  // ── Les volets
  /** Tirs que l'on attend derrière un volet. */
  asked(k) {
    const wish = (s) => WING[k].includes(s);
    if (this.nested) return this.offer || this.aims().some(wish) || this.dares && WING[k].includes(this.dares);
    return !!this.mode && !this.mode.final && this.modeShots().some(wish);
  }
  get folds() {
    if (this.over || this.tilted || this.multi || this.mode?.final || this.now < this.both) return 'gd';
    const need = ['g', 'd'].filter((k) => this.asked(k)).join('');
    return need.includes(this.wing) ? need : need + this.wing;
  }
  /** Un tir a franchi l'aile `k` : elle se referme, l'autre s'ouvre. */
  cross(k, shot) {
    this.shot(shot);
    this.turn(k);
  }
  turn(k) {
    if (this.wing !== k) return;
    this.wing = k === 'g' ? 'd' : 'g';
    this.raps = 0;
    if (!this.table.folds.out) this.sound('drop');
  }
  rap(k) {
    if (this.inside(`volet ${k}`, 0.25)) return;
    this.flash.set('volet', this.now + 0.5);
    this.add(50000);
    if (this.table.folds.out || this.folds.includes(k)) return;
    this.sound('top', 0);
    if (++this.raps < KNOCKS) return this.nested ? undefined : this.say(`${SIDE[k]} EST FERMÉ`, 'FRAPPEZ ENCORE', 1.5, 'triptyque');
    this.raps = 0;
    this.both = this.now + 14;
    this.say('LES DEUX VOLETS CÈDENT', 'TOUT EST OUVERT, 14 SECONDES', 2, 'triptyque');
    this.sound('ready');
  }

  // ── La fraise et l'œuf
  get wantsEgg() {
    if (this.over || this.tilted) return true;
    if (this.nested) return !!this.bout || this.isOrange('oeuf') || !!(this.multi?.super && this.multi.superShot === 'oeuf');
    return !!this.mode?.final || this.ready4final || this.modeShots().includes('oeuf') || !!(this.multi?.super && this.multi.superShot === 'oeuf') || (!!this.multi && this.multi.kind === 'folie');
  }
  push() {
    if (this.inside('fraise', 0.2)) return;
    this.chain('fraise');
    this.add(50000 * this.combo);
    this.flash.set('fraise', this.now + 0.5);
    this.shot('fraise');
  }
  fed() {
    this.fedAt = this.now;
    this.flash.set('oeuf', this.now + 1.5);
    this.add(250000);
    if (!this.nested) this.say('L’HOMME-ARBRE A GOBÉ LA FRAISE', 'L’ŒUF EST OUVERT', 2.4, 'arbre');
    this.sound('ready');
  }
  hatchling(b) {
    const { oeuf } = this.table.hole;
    this.flash.set('oeuf', this.now + 1);
    this.chain('oeuf');
    this.fedAt = this.now;
    this.fedOut = this.now + 2;
    if (this.pays('oeuf')) return oeuf.eject(b, 1.4);
    if (this.modeLit && !this.mode && !(this.multi && this.ready4final)) return this.startMode(), oeuf.eject(b, 3);
    this.add(200000 * this.combo);
    this.say('DANS L’ŒUF CREUX', ['ON Y TIENT TAVERNE', 'UNE ÉCHELLE, UNE LANTERNE, TROIS BUVEURS', 'IL VOUS REGARDE PAR-DESSUS L’ÉPAULE'][this.bonus % 3], 1.8, 'arbre');
    oeuf.eject(b, 1.3);
  }
  letGo(h, b) { h.eject(b, 0.8); }

  // ── Le prince-oiseau et ses bulles
  swallow(b) {
    const { prince } = this.table;
    this.turn('d');
    if (this.lockLit && !this.multi && !this.mode?.final && !this.tilted && !this.over) return this.bubble(b);
    this.shot('prince');
  }
  bubble(b) {
    const { prince } = this.table;
    prince.keep(b);
    this.flash.set('prince', this.now + 1);
    this.chain('prince');
    this.progress('prince');
    this.add(500000);
    this.lockLit = false;
    this.beasts.clear();
    const n = prince.kept.length;
    if (n < 3) {
      b.locked = true;
      this.say(n === 1 ? 'LE PRINCE EN FAIT UNE BULLE' : 'DEUX BULLES EN L’AIR', n === 1 ? 'DEUX ENCORE' : 'LA TROISIÈME LES CRÈVE TOUTES', 2.8, 'prince');
      this.sound('lock', n);
      if (!this.playing.length && !this.queue.length) this.serve(true);
      return;
    }
    this.say('LE PRINCE A TROP MANGÉ…', '', 1.4, 'prince');
    this.sound('groan', 1);
    this.after(1.6, () => {
      for (const o of prince.balls) o.locked = false;
      prince.release();
      this.begin('bulles', 3, 20);
    });
  }
  /** Le gardien : deux bulles flottent déjà, il attend la troisième. */
  wake() {
    const { prince } = this.table;
    while (prince.kept.length < 2) {
      const b = this.world.addBall(...prince.track.point(prince.track.n - 1).map((v, i) => v + (i === 2 ? 0.08 : 0)));
      prince.take(b, null);
      Object.assign(b.ride, { phase: 3, t: 0 });
      prince.keep(b);
      b.locked = true;
    }
    this.lockLit = true;
  }
  calmed() {
    this.beasts.clear();
    this.say('LE JARDIN SE CALME', 'LE PRINCE DIGÈRE', 2, 'eden');
  }
  beast(i) {
    if (this.inside(`bete ${i}`, 0.25)) return;
    this.shot('bete', 75000);
    this.flash.set(`bete-${i + 1}`, this.now + 0.5);
    this.calledAt = { i, at: this.now };
    if (this.nested || this.multi || this.lockLit) return;
    // Une bête déjà venue passe le relais à sa voisine.
    const next = [i, (i + 1) % 3, (i + 2) % 3].find((k) => !this.beasts.has(k));
    if (next !== undefined) this.beasts.add(next);
    const left = Math.min(3, 1 + this.table.prince.kept.length + this.finals) - this.beasts.size;
    if (left > 0) return this.say(['L’ÉLÉPHANT', 'LA GIRAFE', 'LA LICORNE'][i], `ENCORE ${left} POUR OUVRIR LE BEC`, 1.6, 'eden');
    this.lockLit = true;
    this.say('LE PRINCE A FAIM', 'L’ENFER OU LA CAVALCADE', 2.6, 'prince');
    this.sound('ready');
  }
  owl() {
    if (this.extraLit) return void this.captiveHit();
    this.shot('chouette');
    if (this.nested || ++this.visits < CALLS) return;
    this.visits = 0;
    this.swell = 2;
    this.win('LA CHOUETTE A TOUT VU', 1500000, 'LE PROCHAIN JACKPOT DOUBLE', 'eden');
  }

  // ── La harpe
  pluck(i, b) {
    if (!(b?.vy > 0)) return;
    this.plucked[i] = this.now;
    this.sound('step', SCALE[i] / 2);
    this.add(25000);
    if (this.now > this.chord.from + 1.6) this.chord = { from: this.now, n: 0 };
    this.chord.n++;
    if (this.multi?.kind === 'musique') this.multi.value += 10000;
  }
  tune() {
    if (this.inside('harpe')) return;
    const fast = this.now - this.chord.from < 0.24 && this.chord.n >= 6;
    this.flash.delete('tir harpe');
    this.shot('harpe');
    this.turn('d');
    if (fast) { this.add(500000); this.after(0.7, () => !this.multi && this.say('GLISSANDO !', 'SIX CORDES D’UN TRAIT', 1.6, 'harpe')); }
    if (this.nested || this.multi || this.mode?.final) return;
    if (++this.tunes < TUNES) return;
    this.tunes = 0;
    this.begin('musique');
  }

  // ── Le triptyque
  rouse() {
    if (this.gear_.on) return;
    super.rouse();
    const q = this.gear_, M = this.table.folds;
    if (!q.on) return;
    q.goal = { n: 0, side: 'g', sure: 0 };
    M.side = this.wing;
    M.goal = 'g';
  }
  _triptyque(e, keys, q, M) {
    if (!q.on || !q.goal) return;
    const k = keys.some((s) => ['eden', 'sente'].includes(s)) ? 'g' : keys.some((s) => ['prince', 'harpe'].includes(s)) ? 'd' : null;
    if (!k || this.now < (q.goal.wait ?? 0)) return;
    const { goal } = q, right = goal.side === k;
    goal.wait = this.now + 2.5;
    goal.n++;
    goal.sure += right;
    goal.side = k === 'g' ? 'd' : 'g';
    M.goal = goal.side;
    q.until = Math.max(q.until, this.now + 18);
    this.add(right ? 600000 : 300000);
    if (goal.n < 3) return this.say(right ? `${SIDE[k]} EST PEINT` : `${SIDE[k]}, PAR SURPRISE`, `VOLET ${goal.n} SUR 3 · À ${goal.side === 'g' ? 'GAUCHE' : 'DROITE'} !`, 2, 'triptyque');
    this.both = this.now + 12;
    this.lockLit = true;
    this.mastered(2500000 + 1000000 * goal.sure, 'LE PRINCE A FAIM : UNE BULLE DE PLUS');
    M.goal = null;
  }

  // ── À chaque image
  always(now) {
    super.always?.(now);
    const { berry, folds, prince, hole } = this.table;
    folds.want = this.folds;
    folds.free = !!this.multi || this.tilted || this.over;
    // La fraise s'efface devant les tirs qui en ont besoin ; sinon elle repousse après chaque passage dans l'œuf.
    if (this.wantsEgg || hole.oeuf.balls.length) berry.eaten = true;
    else if (berry.eaten && this.fedOut && now > this.fedOut) { this.fedOut = 0; berry.eaten = false; }
    else if (berry.eaten && !this.fedOut && this.hidden) this.fedOut = now + 0.5;
    this.hidden = this.wantsEgg;
    if (this.tilted) prince.release();
  }
  tick(now) {
    super.tick(now);
    const { folds } = this.table;
    // Réveillé, le triptyque obéit aux batteurs.
    const down = this.world.flippers.slice(0, 2).map((f) => f.pressed);
    if (folds.out) down.forEach((on, i) => { if (on && !this.hands?.[i] && folds.press(i)) this.sound('drop'); });
    this.hands = down;
  }
  place() { return this.open ? 'ouvert' : null; }
  wants(shot) {
    if (shot === 'oeuf') return (!this.multi && !this.mode && this.table.berry.eaten) || null;
    if (shot === 'fraise') return (!this.multi && !this.mode && !this.table.berry.eaten) || null;
    if (shot === 'prince') return (this.lockLit && !this.multi) || null;
    if (shot === 'bete') return (!this.lockLit && !this.multi) || null;
    if (shot === 'triptyque') return this.gear_.on || null;
    if (shot === 'chouette') return this.extraLit || null;
    return null;
  }
  lamp(name, n, blink) {
    const { prince, folds, berry } = this.table;
    if (name.startsWith('bete-')) return this.beasts.has(n - 1) || this.lockLit ? 1 : blink(1.6, 0.5) * 0.7;
    if (name.startsWith('bulle-')) return n <= prince.kept.length ? 1 : n === prince.kept.length + 1 && this.lockLit ? blink(2.6) : 0.05;
    if (name.startsWith('note-')) return n <= this.tunes ? 1 : 0.06;
    if (name.startsWith('pousse-')) return berry.eaten || berry.s >= n / 3 - 0.05 ? 1 : 0.06;
    if (name === 'volet-g' || name === 'volet-d') { const k = name.at(-1); return folds.out ? (folds.goal === k ? blink(4) : folds.opened(k) ? 0.7 : 0.05) : folds.opened(k) ? 1 : 0.05; }
    return 0.1;
  }
  where() { return !this.multi && this.now < this.both ? `LES DEUX VOLETS · ${Math.ceil(this.both - this.now)} s` : null; }
  mood(now) { return 0.82 + 0.1 * Math.sin(now * 1.4) + 0.06 * Math.sin(now * 5.3) + (this.multi ? 0.6 * Math.sin(now * 5) ** 2 : 0); }
}
