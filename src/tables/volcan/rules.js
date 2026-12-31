// Le Temple du Volcan : abattre le pont, nourrir l'idole, viser avec le serpent, et trois billes pour l'éruption.
import { Game as Base, allDown } from '../../kit/game.js';
import { ByMissions } from '../../kit/act.js';
import { WithEngine } from '../../kit/engines.js';
import { GATE, SERPENT } from './plan.js';

const MAIN = ['orbite-g', 'liane', 'temple', 'volcan', 'orbite-d'];
export const RULES = {
  main: MAIN,
  modes: [
    { name: 'LA BOULE DE PIERRE', goal: 'COUREZ ! PAR LES SENTIERS', need: 3, time: 60, scene: 'rocher', lit: ['orbite-g', 'orbite-d', 'passe'] },
    { name: 'LE PONT DE LIANES', goal: 'TRAVERSEZ AVANT QU’IL CÈDE', need: 2, time: 60, scene: 'lianes', lit: ['liane'] },
    { name: 'LES TAMBOURS', goal: 'RÉPONDEZ À LA JUNGLE', need: 15, time: 65, scene: 'tambours', lit: ['passe'], by: 'bouee' },
    { name: 'LES MASQUES MAUDITS', goal: 'ABATTEZ-LES', need: 4, time: 70, scene: 'masques', by: 'masque' },
    { name: 'LE FEU SACRÉ', goal: 'SUIVEZ LA FLAMME', need: 3, time: 70, scene: 'feu', roam: true },
    { name: 'LE TRÉSOR DU ROI', goal: 'TOUTES LES SALLES', need: 5, time: 80, scene: 'tresor', each: MAIN },
  ],
  intro: 'jungle', modeWon: 'ÉPREUVE RÉUSSIE', captiveBack: 'LE ROCHER CÈDE !', extraSub: 'UN GUIDE VOUS REJOINT',
  up: ['orbite-g', 'orbite-d', 'passe'],
  labels: { liane: ['PONT DE LIANES', 200000], volcan: ['LES FLANCS DU VOLCAN', 250000], 'orbite-g': ['LE SENTIER', 150000], 'orbite-d': ['LE SENTIER', 150000], passe: ['VERS LES TAMBOURS', 100000], captif: ['LE ROCHER', 200000], jaguar: ['LE JAGUAR', 100000], temple: ['LE SANCTUAIRE', 250000] },
  multis: {
    eruption: { balls: 3, title: 'ÉRUPTION !', sub: 'RAMPES ET SENTIERS : JACKPOT', scene: 'volcan', jack: ['liane', 'volcan', 'orbite-g', 'orbite-d'], value: 1000000, step: 250000, superAfter: 4, superShot: 'temple', superValue: 6000000, superSub: 'SUPER JACKPOT AU TEMPLE', status: 'ÉRUPTION : JACKPOTS' },
    eclipse: { balls: 2, title: 'ÉCLIPSE', sub: 'LIANES, ROCHER, TAMBOURS', scene: 'eclipse', jack: ['liane', 'captif', 'passe'], value: 600000, step: 250000, status: 'ÉCLIPSE : LIANES, ROCHER, TAMBOURS' },
  },
  ledger: { hole: 'temple', big: 'eruption', small: 'eclipse', names: { missions: 'LES MISSIONS', grand: 'LE SUPER JACKPOT', petit: 'LE SECOND MULTIBILLE', jouet: 'LE TOTEM', adresse: 'L’ADRESSE', folie: 'LA GRANDE FOLIE' } },
  final: { name: 'LA COLÈRE DU VOLCAN', sub: 'TOUT S’ÉCROULE. TOUS LES TIRS !', shot: 'temple', scene: 'volcan', balls: 4, lit: ['LA MONTAGNE GRONDE…', 'ENTREZ DANS LE TEMPLE'], last: 'L’IDOLE D’OR ! AU TEMPLE !', win: 'L’IDOLE EST À VOUS', winSub: 'SORTIE HÉROÏQUE ! 50 000 000', lost: ['LE TEMPLE SE REFERME…', 'RETENTEZ VOTRE CHANCE'] },
};

/** Dans la descente (`nested`) : deux de ces cinq missions, puis l'idole. */
export const ACT = {
  balls: [35e6, 77e6], dare: 'temple', need: 4, full: 21, guard: 6, main: MAIN, choices: ['liane', 'temple', 'volcan'], pick: 'UN TIR, UN BONUS', fall: 'TOMBEZ DANS LE SOLEIL', scene: 'eclipse',
  arrows: { eclipse: ['lune', 'soleil'], temple: ['porte'] },
  missions: [
    { name: 'LE FEU SACRÉ', scene: 'feu', steps: [
      { shots: ['jaguar'], text: 'RÉVEILLEZ LE JAGUAR' }, { shots: ['volcan'], text: 'PRENEZ LE FEU AU VOLCAN' }, { shots: ['temple'], time: 30, fire: true, text: 'PORTEZ-LE AU TEMPLE, VITE' }, { shots: ['orbite-g', 'orbite-d'], need: 2, text: 'FUYEZ PAR LES SENTIERS' }] },
    { name: 'LES MASQUES MAUDITS', scene: 'masques', steps: [
      { shots: ['masque'], need: 3, text: 'ABATTEZ LES TROIS MASQUES' }, { shots: ['temple'], text: 'L’IDOLE VEUT UNE BILLE' }, { shots: ['masque'], need: 2, text: 'DEUX MASQUES, AVEC LE SERPENT' }, { shots: ['liane'], text: 'FUYEZ PAR LES LIANES' }] },
    { name: 'L’ÉCLIPSE', scene: 'eclipse', steps: [
      { shots: ['lune', 'soleil'], text: 'TOUCHEZ LA LUNE ET LE SOLEIL' }, { shots: ['liane', 'volcan'], need: 1, twist: 'tempete', text: 'LA TERRE TREMBLE : UNE RAMPE' }, { shots: ['captif'], text: 'FAITES CÉDER LE ROCHER' }] },
    { name: 'LES SCARABÉES', scene: 'jungle', steps: [
      { shots: ['passe'], text: 'LE COULOIR DES TAMBOURS' }, { shots: ['proie'], need: 5, twist: 'proies', text: 'ÉCRASEZ LES SCARABÉES' }, { shots: ['liane', 'volcan'], text: 'BRÛLEZ LE NID : LES RAMPES' }] },
    { name: 'LE TOTEM', scene: 'masques', steps: [
      { shots: ['totem'], need: 2, text: 'FAITES TOURNER LE TOTEM' }, { shots: ['temple'], text: 'HONOREZ SA FACE AU TEMPLE' }, { shots: ['liane', 'volcan'], need: 1, text: 'EMPORTEZ SON SECRET' }] },
  ],
  boss: { name: 'L’IDOLE', scene: 'masques', steps: [
    { shots: ['porte'], need: 3, do: 'guard', text: 'ABATTEZ LE PONT DE PIERRE' }, { shots: ['temple'], text: 'ENTREZ DANS LE TEMPLE' }, { shots: ['volcan', 'liane'], need: 1, own: true, do: 'wake', text: 'UNE RAMPE : NOURRISSEZ LE VOLCAN' },
    { shots: ['liane', 'volcan', 'orbite-g', 'orbite-d'], need: 5, do: 'erupt', text: 'ÉRUPTION : JACKPOTS' }, { shots: ['temple'], own: true, text: 'PRENEZ L’IDOLE D’OR !' }] },
  twists: { proies: ['LES SCARABÉES', 'TOUCHEZ-EN TROIS'], tempete: ['TREMBLEMENT DE TERRE', 'DEUX GRANDS TIRS SANS TOMBER'], canon: ['LA CATAPULTE', 'ENTREZ DANS LA CATAPULTE'], colosse: ['LE GARDIEN DE PIERRE', 'FRAPPEZ-LE TROIS FOIS'] },
};

/** Le mécanisme propre à la table. */
export const ENGINE = { key: 'totem', name: 'LE TOTEM', won: 'LE TOTEM EST APAISÉ' };

export class Game extends WithEngine(ByMissions(Base, ACT), ENGINE) {
  constructor(world) { super(world, RULES); }
  fresh() {
    this.shut();
    Object.assign(this, { knocks: 0, stones: 1, opened: false, lockLit: true, locks: 0, gateUntil: 0, passing: null, sky: new Set(), phases: 0, drums: 0, bankAt: 0, gun: null, spatAt: -9, eruptAt: -9, was: [], roar: -9 });
    if (this.nested) this.lockLit = false;
    this.table.ramps.volcan.gate.closed = false;
  }
  ready() {
    super.ready();
    this.table.well.since = 0;
    this.raiseBank('masque');
    this.skill = { target: Math.floor(this.now * 7) % 2 ? 'lune' : 'soleil', until: Infinity };
  }

  event(e) {
    if (e.type === 'target' && e.name === 'porte') return this.knock(), true;
    if (e.type === 'target' && (e.name === 'lune' || e.name === 'soleil')) return this.star(e.name), true;
    if (e.type === 'drop') return this.mask(e), true;
    if (e.type === 'hole' && e.hole.name === 'temple') return this.enter(e.ball), true;
    if (e.type === 'hole') return true;
    if (e.type === 'sensor' && e.name === 'verrou') return this.latch(e.ball), true;
    if (e.type === 'bumper' && this.now < this.drums) this.add(75000);
    return false;
  }
  special(name) {
    if (name !== 'jaguar') return false;
    if (this.mode && !this.mode.final) { this.mode.until += 8; this.say('LE JAGUAR VEILLE', '+ 8 SECONDES', 1.6, 'jungle'); return true; }
    if (this.multi || this.nested) return false;
    do this.choice = (this.choice + 1) % RULES.modes.length; while (this.done.has(this.choice) && !this.ready4final);
    this.say('AUTRE PISTE', RULES.modes[this.choice].name, 1.8, 'jungle');
    return true;
  }

  // ── Pont-levis et idole
  knock() {
    this.add(100000);
    this.knocks++;
    this.sound('groan', this.knocks);
    this.roar = this.now;
    if (this.knocks < this.stones) return this.say('LE PONT TREMBLE', `ENCORE ${this.stones - this.knocks} COUP${this.stones - this.knocks > 1 ? 'S' : ''}`, 1.6, 'pont');
    this.opened = true;
    this.say('LE PONT S’ABAISSE', 'ENTREZ DANS LE TEMPLE', 2.4, 'pont');
    this.sound('ready');
  }
  enter(b) {
    const { temple } = this.table.hole;
    this.flash.set('temple', this.now + 1);
    this.chain('temple');
    if (this.opened) { this.opened = false; this.knocks = 0; this.stones = Math.min(3, this.stones + 1); }
    let wait = 0.9;
    if (this.pays('temple')) wait = 1.2;
    else if (this.modeLit && !this.mode && !(this.multi && this.ready4final)) (this.startMode(), (wait = 2.6));
    else (this.add(250000), this.say('L’IDOLE AVALE', 'LE SERPENT RECRACHE', 1.6, 'masques'));
    if (this.gun || this.mode?.final) return temple.eject(b, wait);
    temple.send(b, this.table.hole.serpent, 9999);
    this.gun = { ball: b, at: this.now + wait, until: this.now + wait + 6 };
  }
  /** Gueule du serpent : la tête balaie, un batteur la fait cracher. */
  get aim() { const g = this.gun, t = g ? Math.max(0, this.now - g.at) : 0; return ((174 - 22 * Math.cos(t * 1.9)) * Math.PI) / 180; }
  aiming(now) {
    const { flippers } = this.world, press = flippers.some((f, i) => f.pressed && !this.was[i]);
    this.was = flippers.map((f) => f.pressed);
    const g = this.gun;
    if (!g) return;
    const { serpent } = this.table.hole, b = g.ball;
    if (b.held !== serpent) return void (this.gun = null);
    if (now < g.at) return;
    if (!g.shown) { g.shown = true; if (!this.over && !this.tilted) { this.say('LE SERPENT VISE', 'UN BATTEUR : IL CRACHE', 3, 'serpent'); this.sound('lock', 1); } }
    b.x = SERPENT.x; b.y = SERPENT.y; b.z = SERPENT.z;
    if (g.fired || !(now > g.until || this.over || this.tilted || (press && now > g.at + 0.25))) return;
    g.fired = true;
    const a = this.aim;
    serpent.exit.v = [3.1 * Math.cos(a), 3.1 * Math.sin(a), 0.1];
    b.phase = 'wait';
    b.clock = 0;
    this.spatAt = now;
    if (Number.isFinite(this.saveUntil)) this.saveUntil = Math.max(this.saveUntil, now + 4);
    this.sound('shot', 2);
  }
  /** L'idole appelle le volcan : deux billes attendent dans la spirale, la troisième fait sauter le bouchon. */
  guard() { Object.assign(this, { knocks: 0, stones: 3, opened: false }); }
  wake() {
    const { volcan } = this.table.ramps, last = Math.round(volcan.n - 1 - GATE / volcan.step);
    for (const back of [0.004, 0.033].slice(this.locks)) {
      const [x, y, z] = volcan.point(last - Math.round(back / volcan.step));
      Object.assign(this.world.addBall(x, y, z + 0.0137), { locked: true, known: true });
    }
    Object.assign(this, { locks: 2, lockLit: true });
    volcan.gate.closed = true;
  }
  mask(e) {
    this.add(100000);
    this.sound('drop');
    this.progress('masque');
    if (this.now - this.spatAt < 1.3) this.win('VENIN MORTEL', 1000000);
    void e;
    if (!allDown(this.bank('masque'))) return;
    this.bankAt = this.now + 1;
    this.add(500000);
    if (!this.nested && !this.lockLit && !this.multi && !this.mode?.final) { this.lockLit = true; this.say('LA LAVE REMONTE', 'TROIS BILLES : ÉRUPTION', 2.6, 'volcan'); this.sound('ready'); }
  }
  star(name) {
    this.add(75000);
    this.sound('step', name === 'lune' ? 2 : 4);
    this.flash.set(name === 'lune' ? 'phase-1' : 'phase-2', this.now + 0.5);
    if (this.skill?.target === name) this.win('TIR D’ADRESSE', 1500000);
    this.skill = null;
    this.sky.add(name);
    if (this.sky.size < 2) return;
    this.sky.clear();
    this.phases++;
    this.drums = Math.max(this.now, this.drums) + 22;
    if (!this.nested && this.phases % 2 === 0 && !this.multi && !this.mode?.final) return this.begin('eclipse');
    this.say('LUNE ET SOLEIL', 'TAMBOURS ×4', 2.2, 'eclipse');
    this.sound('fanfare', 0);
  }

  // ── Spirale : trois billes attendent, la troisième fait sauter le bouchon.
  latch(b) {
    if (b.locked) return;
    const { gate } = this.table.ramps.volcan;
    if (this.multi || this.mode?.final) {
      if (!this.locks || !gate.closed) return;
      // Échappement : elle prend la dernière place, la première s'en va.
      const lead = this.world.balls.filter((o) => o.locked).sort((p, q) => q.at - p.at)[0];
      if (!lead) return;
      lead.locked = false;
      b.locked = true;
      this.passing = { ball: lead, at: lead.at, until: this.now + 1.5 };
      return;
    }
    if (!this.lockLit) return;
    this.locks++;
    this.add(500000);
    this.sound('lock', this.locks);
    if (this.locks < 3) {
      b.locked = true;
      this.say(this.locks === 1 ? 'LE VOLCAN GRONDE' : 'LA LAVE MONTE', `ENCORE ${3 - this.locks} BILLE${this.locks === 1 ? 'S' : ''}`, 2.6, 'volcan');
      this.saveUntil = Math.max(Number.isFinite(this.saveUntil) ? this.saveUntil : 0, this.now + 10);
      if (!this.playing.length && !this.queue.length) this.serve(true);
      return;
    }
    this.erupt();
  }
  /** Le bouchon saute : toutes les billes gardées redescendent. */
  erupt() {
    if (!this.lockLit) return;
    this.locks = 0;
    this.lockLit = false;
    this.eruptAt = this.now;
    this.gateUntil = this.now + 4;
    for (const o of this.world.balls) o.locked = false;
    this.begin('eruption');
  }
  always(now) {
    const { gate } = this.table.ramps.volcan, { door, hole } = this.table;
    this.aiming(now);
    if (this.passing) { const p = this.passing; if (now > p.until || p.ball.track !== this.table.ramps.volcan || p.ball.at > p.at + 5) this.passing = null; }
    // Une bille arrivée au verrou juste quand il se fermait compte aussi.
    if (gate.closed && !this.passing && !this.over && !this.tilted) for (const b of this.world.balls) if (!b.locked && b.track === this.table.ramps.volcan && b.at > 244 && b.at < 265 && b.speed < 0.05) this.latch(b);
    gate.closed = !this.passing && now > this.gateUntil && (this.locks > 0 || (this.lockLit && !this.multi && !this.mode?.final && !this.over && !this.tilted));
    door.wanted = this.opened || (this.nested && this.offer) || hole.temple.balls.length || (this.nested ? !this.aims().includes('porte') : false) || (!this.over && !this.tilted && this.wanted('temple')) ? 1 : 0;
    if (this.over) return;
    if (this.bankAt && now > this.bankAt) (this.bankAt = 0), this.raiseBank('masque');
  }
  /** Partie finie : le verrou lâche les billes gardées à la partie suivante. */
  paused() { return super.paused() || !!this.gun; }
  place() { return this.open ? 'ouvert' : this.gun?.shown ? 'serpent' : null; }
  where() { return this.now < this.drums ? `TAMBOURS ×4 · ${Math.ceil(this.drums - this.now)} s` : this.lockLit ? `VOLCAN · ${this.locks} SUR 3` : 'LES MASQUES RÉVEILLENT LE VOLCAN'; }
  wants(shot) {
    if (this.multi || this.mode?.final) return null;
    if (shot === 'volcan') return this.lockLit ? true : null;
    if (shot === 'eclipse') return this.sky.size ? true : null;
    return null;
  }
  light(name) {
    if (name === 'fleche-temple' && !this.over && !this.tilted && this.now > this.burst && this.modeLit && !this.mode && !this.multi) return (this.now * 2.2) % 1 < 0.6 ? 1 : 0;
    return super.light(name);
  }
  lamp(name, n, blink) {
    if (name.startsWith('pierre-')) return this.table.door.wanted ? blink(5) : n > this.stones ? 0.03 : n <= this.knocks ? 1 : 0.14;
    if (name.startsWith('masque-')) return this.bank('masque')[n - 1].down ? 1 : !this.lockLit && !this.multi ? blink(2.2) * 0.7 : 0.07;
    if (name.startsWith('lave-')) return this.multi?.kind === 'eruption' ? blink(8) : n <= this.locks ? 1 : n === this.locks + 1 && this.lockLit ? blink(2.4) : 0.05;
    if (name.startsWith('phase-')) { const s = n === 1 ? 'lune' : 'soleil'; return this.sky.has(s) ? 1 : this.skill?.target === s ? blink(6) : 0.07; }
    return 0.1;
  }
  mood(now) { return 0.7 + 0.12 * Math.sin(now * 2.1) + 0.08 * Math.sin(now * 7.3) + 0.22 * this.locks + (this.multi?.kind === 'eruption' || this.mode?.final ? 0.8 + 0.3 * Math.sin(now * 9) : 0) + 1.2 * Math.exp(-Math.max(0, now - this.eruptAt)); }
}
