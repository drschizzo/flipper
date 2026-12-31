// Point, ligne, plan : chaque forme a sa note. Tout ce qu'on touche s'inscrit sur une partition, que la table rejoue.
// Le froid apaise la pente, le chaud l'emballe et double tout ; l'arc bat, le triangle tient la ligne, le cercle roule.
import { Game as Base, money } from '../../kit/game.js';
import { ByMissions } from '../../kit/act.js';
import { WithEngine } from '../../kit/engines.js';

const MAIN = ['orbite-g', 'point', 'diagonale', 'grille', 'droite', 'orbite-d'];
export const HUES = ['jaune', 'rouge', 'bleu'];
const SHAPES = ['LE TRIANGLE', 'LE CARRÉ', 'LE CERCLE'], SHORT = ['JAUNE', 'ROUGE', 'BLEU'];
export const RULES = {
  main: MAIN,
  modes: [
    { name: 'JAUNE-ROUGE-BLEU', goal: 'FRAPPEZ LES TROIS FORMES', need: 4, time: 60, scene: 'formes', lit: ['droite'], by: 'forme' },
    { name: 'QUELQUES CERCLES', goal: 'LES CERCLES DU HAUT', need: 14, time: 60, scene: 'cercles', lit: ['orbite-g', 'orbite-d'], by: 'bouee' },
    { name: 'BALANCEMENT', goal: 'FAITES BATTRE L’ARC', need: 10, time: 60, scene: 'arc', lit: ['point'], by: 'battement' },
    { name: 'SUR LES POINTES', goal: 'LA DIAGONALE, LA DROITE', need: 3, time: 60, scene: 'lignes', lit: ['diagonale', 'droite'] },
    { name: 'ACCENT EN ROSE', goal: 'SUIVEZ LA LUEUR', need: 3, time: 60, scene: 'rose', roam: true },
    { name: 'COMPOSITION', goal: 'LES SIX GRANDS TIRS', need: 6, time: 80, scene: 'composition', each: MAIN },
  ],
  intro: 'formes', modeWon: 'TOILE ACHEVÉE', extraSub: 'AU CŒUR DU POINT',
  up: ['orbite-g', 'orbite-d'],
  labels: { diagonale: ['LA DIAGONALE', 1200000], droite: ['LA DROITE', 1400000], grille: ['LA GRILLE', 700000], point: ['LE POINT', 900000], 'orbite-g': ['LE FROID', 700000], 'orbite-d': ['LE CHAUD', 800000], arc: ['L’ARC', 500000] },
  multis: {
    fugue: { balls: 3, title: 'FUGUE À TROIS VOIX', sub: 'LIGNES, POINT, COULEURS', scene: 'cercles', jack: ['diagonale', 'droite', 'point', 'orbite-g', 'orbite-d'], value: 1200000, step: 300000, superAfter: 4, superShot: 'grille', superValue: 7000000, superSub: 'SUPER JACKPOT À LA GRILLE', status: 'FUGUE : JACKPOTS' },
    duo: { balls: 2, title: 'CANON À DEUX VOIX', sub: 'LES LIGNES ET LA GRILLE', scene: 'lignes', jack: ['diagonale', 'droite', 'grille'], value: 900000, step: 300000, status: 'CANON : LIGNES, GRILLE' },
  },
  ledger: { hole: 'grille', big: 'fugue', small: 'duo', names: { missions: 'LES TOILES', grand: 'LE SUPER JACKPOT', petit: 'LE CANON', jouet: 'L’ÉQUILIBRE', adresse: 'L’ADRESSE', folie: 'LA GRANDE FOLIE' } },
  final: { name: 'POINT, LIGNE, PLAN', sub: 'LE TABLEAU ENTIER', shot: 'grille', scene: 'composition', balls: 4, lit: ['LA GRANDE TOILE', 'FRAPPEZ LA GRILLE'], last: 'SIGNEZ : LA GRILLE !', win: 'LE TABLEAU CHANTE', winSub: 'ACCORD PARFAIT : 50 000 000', lost: ['LA TOILE SE TAIT', 'REPRENEZ LE PINCEAU'] },
};

/** Dans la descente : deux de ces cinq toiles, puis le grand contraste. */
export const ACT = {
  balls: [55e6, 125e6], dare: 'grille', need: 6, full: 30, guard: 4, main: MAIN, choices: ['diagonale', 'grille', 'droite'], pick: 'UN TIR, UN BONUS', fall: 'PLONGEZ DANS LE POINT', scene: 'formes',
  missions: [
    { name: 'LA TOILE BLANCHE', scene: 'composition', steps: [
      { shots: ['point'], text: 'POSEZ UN POINT' }, { shots: ['diagonale', 'droite'], text: 'TIREZ DEUX LIGNES' }, { shots: HUES, text: 'JAUNE, ROUGE, BLEU' }, { shots: ['concert'], do: 'raise', text: 'ÉCOUTEZ : LA GRILLE' }] },
    { name: 'BALANCEMENT', scene: 'arc', steps: [
      { shots: ['arc'], need: 2, text: 'POUSSEZ L’ARC' }, { shots: ['battement'], need: 10, text: 'QU’IL BATTE DIX FOIS' }, { shots: ['note'], need: 3, text: 'DIAGONALE : TROIS NOTES' }, { shots: ['orbite-g'], text: 'APAISEZ TOUT : LE FROID' }] },
    { name: 'TENSIONS', scene: 'contraste', steps: [
      { shots: ['orbite-d'], text: 'RÉCHAUFFEZ LA TOILE' }, { shots: ['droite', 'diagonale'], need: 2, text: 'TENDEZ LES LIGNES' }, { shots: ['orbite-g'], text: 'REFROIDISSEZ-LA' }, { shots: ['grille'], need: 2, text: 'LA GRILLE CÈDE' }] },
    { name: 'QUELQUES CERCLES', scene: 'cercles', steps: [
      { shots: ['orbite-g', 'orbite-d'], need: 1, text: 'MONTEZ AUX CERCLES' }, { shots: ['bouee'], need: 8, text: 'FAITES-LES SONNER' }, { shots: ['proie'], need: 3, twist: 'proies', text: 'CUEILLEZ LES POINTS' }, { shots: ['point'], text: 'LE POINT FINAL' }] },
    { name: 'IMPROVISATION', scene: 'lignes', steps: [
      { shots: ['droite'], text: 'UN TRAIT : LA DROITE' }, { shots: ['rouge', 'bleu', 'jaune'], need: 2, text: 'DEUX TACHES DE COULEUR' }, { shots: ['diagonale'], text: 'UN TRAIT : LA DIAGONALE' }, { shots: ['tourniquet'], need: 8, text: 'FAITES TOURNER LE TRAIT' }] },
  ],
  boss: { name: 'LE GRAND CONTRASTE', scene: 'contraste', steps: [
    { shots: ['orbite-g', 'orbite-d'], text: 'LE FROID ET LE CHAUD' }, { shots: HUES, text: 'LES TROIS COULEURS' }, { shots: ['diagonale', 'droite'], text: 'CROISEZ LES LIGNES' },
    { shots: MAIN, need: 6, text: 'TOUT SE HEURTE : PARTOUT !' }, { shots: ['point'], own: true, text: 'UN SEUL POINT, NOIR' }] },
  twists: { proies: ['LES POINTS', 'TOUCHEZ-EN TROIS'], miroirs: ['PLANS DE VERRE', 'RICOCHEZ TROIS FOIS'], apesanteur: ['SANS PESANTEUR', 'LA TOILE FLOTTE'], colosse: ['LE CONTREPOIDS', 'FRAPPEZ-LE TROIS FOIS'] },
  lessons: [
    { name: 'LA DROITE', text: 'Montez la rampe de droite, avec le batteur gauche.', steps: [{ shots: ['droite'], need: 2, text: 'LA DROITE' }] },
    { name: 'LA DIAGONALE', text: 'Montez la rampe du milieu, avec le batteur droit : le cercle attend la bille au sommet.', steps: [{ shots: ['diagonale'], need: 2, text: 'LA DIAGONALE' }] },
    { name: 'TENIR L’ÉQUILIBRE', text: 'Dans le cercle, tenez un batteur : la ligne penche de ce côté. Passez sous la note qui brille.', steps: [{ shots: ['diagonale'], text: 'LA DIAGONALE' }, { shots: ['note'], need: 2, text: 'DEUX NOTES' }] },
    { mission: 0, text: 'Une toile entière : un point, deux lignes, trois formes, puis on l’écoute.' },
    { boss: true, text: 'Tenez tête au grand contraste en trois billes.' },
  ],
};
export const NOTICE = {
  lead: 'Dessau, 1926. Un tableau abstrait dont chaque forme bouge et sonne : la bille est le point, les rampes sont les lignes.',
  multis: { fugue: ['point', 'L’arc cache le point rouge : frappez-le, il s’écarte sept secondes, et la voie s’ouvre. Le point garde la première bille, puis la deuxième ; la troisième lance la fugue.'], duo: ['jaune', 'Rejouez la mélodie que les trois formes annoncent, dans l’ordre. Une mélodie sur deux lance le canon.'] },
  engine: ['cercle', 'La diagonale mène au grand cercle, posé sur une ligne en équilibre. Tenez un batteur : la ligne penche de ce côté. Passez sous la note qui brille, trois fois : 5 millions. Trois coups sur l’arc, et tout double.'],
  more: [['concert', 'La partition', 'Tout ce que vous touchez s’écrit. Trois coups ouvrent la grille : la table rejoue votre musique, et paie chaque note.'], ['orbite-g', 'Le froid', 'La pente s’adoucit 12 secondes, une toile en cours gagne 8 secondes.'], ['orbite-d', 'Le chaud', 'La pente se raidit 12 secondes, et tout compte double.'], ['bouee', 'Les trois cercles', 'Au sommet : toutes les billes lancées y tombent.'], ['carre', 'Le carré', 'Il tourne sous les coups ; chaque tour paie.']],
};
/** Le mécanisme propre à la table. */
export const ENGINE = { key: 'cercle', name: 'ÉQUILIBRE PARFAIT', sub: 'LA DIAGONALE : TOUT DOUBLE', arm: ['arc'], need: 3, span: 40, avoid: [], won: 'ACCORD PARFAIT !' };
const LIMIT = 16; // notes sur la partition

export class Game extends WithEngine(ByMissions(Base, ACT), ENGINE) {
  constructor(world) { super(world, RULES); }
  fresh() {
    this.shut();
    Object.assign(this, { voices: 0, taps: 0, up_: false, concert: null, heard: 0, part: [], melody: [0, 1, 2], at: 0, songs: 0, warmth: 0, warmUntil: 0, noteAt: [-9, -9, -9], last: { i: 0, at: -9 }, tapAt: -9, turns: this.table.square.turns, asideUntil: 0, kept: 0, wrongAt: -9 });
    this.table.arc.asked = 0;
    this.table.grid.wanted = 0;
    this.table.heat = 0;
  }
  ready() {
    super.ready();
    this.table.well.since = 0;
    this.warmUntil = 0;
    this.skill = { target: 'carre', until: Infinity };
  }
  /** Tout compte double quand la toile est chaude. */
  add(points) { super.add(this.warmth > 0 ? points * 2 : points); }
  event(e) {
    if (e.type === 'mec') return this.works(e), true;
    if (e.type === 'target' && e.name.startsWith('forme')) return this.touch(Number(e.name.at(-1)) - 1), true;
    if (e.type === 'bumper') this.write(3 + Number(e.name.at(-1)) - 1);
    if (e.type === 'hole') return e.name === 'grille' ? this.sink(e.ball) : this.enter(e.ball), true;
    return false;
  }
  works(e) {
    if (this.skill?.target === e.name) { this.skill = null; this.win('TIR D’ADRESSE', 1500000); }
    if (e.name === 'carre') { this.add(30000); this.flash.set('carre', this.now + 0.6); this.chain('carre'); }
    if (e.name === 'arc') { this.asideUntil = this.now + 7; this.shot('arc'); }
    if (e.name === 'battement') { this.add(20000); this.write(e.side > 0 ? 6 : 7); this.chain('battement'); this.progress('battement'); }
    if (e.name === 'cercle') { this.protect(); if (!this.multi) this.say('LE CERCLE ROULE', 'TENEZ UN BATTEUR : LA LIGNE PENCHE', 2.2, null); }
    if (e.name === 'note') { this.add(750000 * (this.gear_.on ? 2 : 1)); this.write(e.n); this.sound('step', 2 + e.k * 2); this.chain('note'); this.progress('note'); if (e.k < 3 && !this.multi) this.say(['UNE NOTE', 'DEUX NOTES'][e.k - 1], `PUIS LE ${SHORT[this.table.engine.tune[e.k]]}`, 1.5, null); }
    if (e.name === 'cercle-pose') this.protect();
  }
  _cercle(e, keys, q) {
    if (e.type !== 'mec' || e.name !== 'cercle-fin') return;
    if (e.caught === 3) return this.mastered(q.on ? 10000000 : 5000000, q.on ? 'ÉQUILIBRE PARFAIT : 10 000 000' : null);
    if (q.on) this.stow();
  }
  /** Ce qui bat ou tourne tout seul compte, mais n'enchaîne pas. */
  chain(name) { if (name === 'note' || name === 'battement' || name === 'carre') return void (this.made = name); super.chain(name); }

  special(name) {
    if (name === 'grille') return this.tap();
    if (name === 'orbite-g' || name === 'orbite-d') this.temper(name === 'orbite-d' ? 1 : -1);
    return false;
  }
  // ── Le chaud et le froid
  temper(way) {
    this.warmth = way;
    this.warmUntil = this.now + 12;
    if (way < 0 && this.mode && !this.mode.final) this.mode.until += 8;
    this.after(0.05, () => { if (!this.mode && !this.multi && !this.nested) this.say(way > 0 ? 'LE CHAUD' : 'LE FROID', way > 0 ? 'PENTE RAIDE : TOUT DOUBLE' : 'LA PENTE S’APAISE', 2, 'contraste'); });
  }

  // ── La partition
  /** Une note s'écrit : 0 à 2 les formes, 3 à 5 les cercles, 6 et 7 l'arc. */
  write(i) {
    this.last = { i, at: this.now };
    this.part.push(i);
    if (this.part.length > LIMIT) this.part.shift();
  }
  tap() {
    this.tapAt = this.now;
    if (this.pays('grille')) return true;
    if (this.nested) { this.taps = Math.min(3, this.taps + 1); return false; }
    if (this.modeLit && !this.mode && !(this.multi && this.ready4final)) return this.startMode(), this.warm(), true;
    this.warm();
    if (this.up_) this.say('LA GRILLE S’OUVRE', 'ENTREZ : LE CONCERT', 2.6, 'grille');
    else if (!this.multi) this.say('LA GRILLE', `ENCORE ${3 - this.taps}`, 1.6, 'grille');
    return true;
  }
  warm() { if (this.up_ || this.nested) return; if (++this.taps >= 3) { this.up_ = true; this.sound('ready'); } }
  raise() { this.up_ = true; }
  /** La bille est derrière la grille : la table rejoue ce qu'on a joué. */
  sink(b) {
    const { grille } = this.table.hole, own = this.nested && this.aims().includes('concert');
    this.flash.set('grille', this.now + 1);
    super.chain('grille');
    this.tapAt = this.now;
    if (!own && this.pays('grille')) return grille.eject(b, 1.4);
    if (!own && (!this.up_ || this.multi || this.nested || this.mode?.final)) return this.add(150000), grille.eject(b, 1);
    const notes = this.part.length > 3 ? [...this.part] : [0, 1, 2, 1, 0];
    this.concert = { ball: b, notes, i: 0, next: this.now + 1.1, total: 0 };
    this.say('CONCERT', `VOTRE PARTITION : ${notes.length} NOTES`, 1.6 + notes.length * 0.19, 'partition');
  }
  play(now) {
    const c = this.concert;
    if (now < c.next) return;
    if (c.i < c.notes.length) {
      const n = c.notes[c.i++];
      this.last = { i: n, at: now };
      this.add(200000);
      c.total += 200000 * (this.warmth > 0 ? 2 : 1);
      this.sound('step', n);
      c.next = now + 0.19;
      return;
    }
    this.concert = null;
    Object.assign(this, { up_: false, taps: 0, part: [] });
    this.heard++;
    this.win('BRAVO', 1000000 * c.notes.length / 4, `${c.notes.length} NOTES : ${money(c.total + 250000 * c.notes.length)}`, 'partition');
    if (this.nested && this.aims().includes('concert')) { this.made = 'concert'; this.hit('concert', { x: c.ball.x, y: c.ball.y }); }
    this.table.hole.grille.eject(c.ball, 1.1);
  }

  // ── Les trois formes : une mélodie à rejouer
  touch(i) {
    this.sound('step', i * 2);
    this.add(500000);
    this.noteAt[i] = this.now;
    this.flash.set(`forme-${i + 1}`, this.now + 0.6);
    this.write(i);
    this.chain(HUES[i]);
    if (this.progress('forme') || this.nested || this.mode?.final) return;
    if (i !== this.melody[this.at]) {
      this.at = i === this.melody[0] ? 1 : 0;
      this.wrongAt = this.now;
      if (!this.mode && !this.multi) this.say(SHAPES[i], `LA MÉLODIE VEUT ${SHORT[this.melody[this.at]]}`, 1.6, 'formes');
      return;
    }
    this.at++;
    if (this.at < this.melody.length) { if (!this.multi) this.say(SHAPES[i], `PUIS ${SHORT[this.melody[this.at]]} · ${this.at} SUR ${this.melody.length}`, 1.6, 'formes'); return; }
    const n = this.melody.length;
    this.songs++;
    this.at = 0;
    // Trois notes, puis quatre, puis cinq ; jamais deux fois la même de suite.
    const long = Math.min(5, 3 + Math.floor(this.songs / 2)), r = (k) => Math.floor(Math.abs(Math.sin(this.now * 31.7 + k * 12.9)) * 997);
    this.melody = [r(0) % 3];
    for (let k = 1; k < long; k++) this.melody.push((this.melody[k - 1] + 1 + (r(k) % 2)) % 3);
    this.win('MÉLODIE', 1000000 * n, null, 'formes');
    if (this.songs % 2 === 0 && !this.multi) this.after(1.4, () => { if (!this.multi && !this.over && !this.tilted && !this.mode?.final) this.begin('duo'); });
  }

  // ── Le point : la bille en plus, ou une voix de la fugue
  enter(b) {
    const { point } = this.table.hole;
    this.flash.set('point', this.now + 1);
    super.chain('point');
    if (this.extraLit && !this.nested) { this.extraLit = false; this.extra++; this.say('BILLE EN PLUS', RULES.extraSub, 3, 'jackpot'); this.sound('fanfare', 0); return point.eject(b, 1.4); }
    const paid = this.pays('point'), busy = this.multi || this.nested || this.mode?.final;
    if (busy) { if (!paid) this.add(400000); return point.eject(b, paid ? 1.4 : 1); }
    this.voices++;
    this.add(1300000);
    this.sound('lock', this.voices);
    if (this.voices < 3) {
      b.locked = true;
      if (!paid) this.say(this.voices === 1 ? 'PREMIÈRE VOIX' : 'DEUXIÈME VOIX', this.voices === 1 ? 'LE POINT LA GARDE' : 'ENCORE UNE : LA FUGUE', 2.8, 'point');
      this.saveUntil = Math.max(Number.isFinite(this.saveUntil) ? this.saveUntil : 0, this.now + 10);
      if (!this.playing.length && !this.queue.length) this.serve(true);
      return;
    }
    this.voices = 0;
    point.balls.forEach((o, i) => { o.locked = false; point.eject(o, 1.2 + i * 1.1); });
    this.begin('fugue');
  }

  always(now) {
    const { arc, grid, hole, square } = this.table, aims = this.nested ? this.aims() : [], live = !this.over && !this.tilted;
    if (!live || now > this.warmUntil) this.warmth = 0;
    this.table.heat = this.warmth;
    // Frappé, l'arc reste un moment de côté ; quand le point est demandé, il s'écarte de lui-même.
    const beats = this.mode?.by === 'battement' || aims.includes('battement') || aims.includes('arc'), aside = !beats && !this.mode?.final && now < this.asideUntil;
    arc.asked = live && (aside || (this.nested ? aims.includes('point') : this.extraLit || this.voices === 2 || (this.wanted('point') && !!(this.mode || this.multi)))) ? 1 : 0;
    grid.wanted = live && (this.nested ? aims.includes('concert') : this.up_ && !this.multi && !this.mode?.final) ? 1 : 0;
    for (const h of [hole.grille, hole.point]) for (const b of h.balls) if (b.phase === 'fall' && !b.locked && this.concert?.ball !== b && b.clock < -1.5) h.eject(b, 0.2);
    if (!live) { this.concert = null; return; }
    if (this.concert) this.play(now);
    for (; this.turns < square.turns; this.turns++) this.add(20000);
  }
  tilts() { super.tilts?.(); this.concert = null; }
  gone(b) { if (this.concert?.ball === b) this.concert = null; }
  paused() { return super.paused() || !!this.concert; }
  place() { return this.open ? 'ouvert' : null; }
  where() { return this.up_ ? 'LA GRILLE EST OUVERTE' : this.warmth ? (this.warmth > 0 ? 'CHAUD : TOUT DOUBLE' : 'FROID : PENTE DOUCE') : `MÉLODIE : ${this.melody.slice(this.at).map((i) => SHORT[i]).join(', ')}`; }
  wants(shot) {
    if (this.multi || this.mode?.final) return null;
    if (shot === 'point') return this.extraLit || this.voices === 2 ? true : null;
    if (shot === 'grille') return this.up_ || (this.modeLit && !this.mode) ? true : null;
    if (shot === 'diagonale') return this.gear_?.on ? true : null;
    return null;
  }
  lamp(name, n, blink) {
    if (name.startsWith('forme-')) { const a = this.nested ? this.aims() : null; return a ? (a.includes(HUES[n - 1]) ? blink(3) : 0.08) : this.mode?.by === 'forme' ? blink(4) : this.melody[this.at] === n - 1 ? blink(2.4, 0.8) : 0.08; }
    if (name.startsWith('voix-')) return this.multi?.kind === 'fugue' ? blink(7) : n <= this.voices ? 1 : n === this.voices + 1 ? blink(1.4, 0.4) : 0.06;
    if (name.startsWith('trame-')) return this.up_ ? blink(4) : n <= this.taps ? 1 : 0.06;
    if (name === 'froid') return this.warmth < 0 ? blink(3) : 0.12;
    if (name === 'chaud') return this.warmth > 0 ? blink(5) : 0.12;
    if (name === 'carre') return this.skill?.target === 'carre' ? blink(5) : 0.12 + 0.88 * Math.min(1, Math.abs(this.table.square.omega) / 10);
    return 0.1;
  }
  mood(now) { return 0.9 + 0.05 * Math.sin(now * 1.1) + (this.multi ? 0.35 : 0) + 0.5 * Math.exp(-Math.max(0, now - this.last.at) * 5) + (this.concert ? 0.3 : 0); }
}
