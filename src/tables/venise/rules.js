// Carnaval de Venise : quatre masques d'or ouvrent le Rialto, qui garde deux billes sous ses arcades ; la troisième lâche le carnaval.
// L'eau monte avec la noria et les tourniquets ; la gondole mène la bille où dit le batteur.
import { Game as Base, money } from '../../kit/game.js';
import { ByMissions } from '../../kit/act.js';
import { WithEngine } from '../../kit/engines.js';
import { WithFeat } from '../../kit/moments.js';
import { LOCK } from './plan.js';

const MAIN = ['orbite-g', 'rialto', 'canal', 'soupirs', 'lion', 'orbite-d'];
export const RULES = {
  main: MAIN,
  modes: [
    { name: 'LE BAL MASQUÉ', goal: 'RETOURNEZ LES MASQUES', need: 8, time: 60, scene: 'bal', lit: ['masque'], by: 'masque' },
    { name: 'SOUS LES PLOMBS', goal: 'RÉVEILLEZ LE PRISONNIER', need: 3, time: 60, scene: 'plombs', lit: ['captif', 'soupirs'] },
    { name: 'LE MAÎTRE VERRIER', goal: 'SOUFFLEZ LE VERRE', need: 18, time: 60, scene: 'verre', lit: ['canal'], by: 'bouee' },
    { name: 'LA RÉGATE', goal: 'GRAND CANAL ET ORBITES', need: 4, time: 60, scene: 'regate', lit: ['orbite-g', 'canal', 'orbite-d'] },
    { name: 'LA LETTRE ANONYME', goal: 'SUIVEZ LE COURRIER', need: 3, time: 60, scene: 'lion', roam: true },
    { name: 'LE BUCENTAURE', goal: 'SALUEZ TOUTE LA VILLE', need: 6, time: 80, scene: 'bucentaure', each: MAIN },
  ],
  intro: 'gondole', modeWon: 'BRAVISSIMO', captiveBack: 'LE PLOMB CÈDE !', extraSub: 'CADEAU DU DOGE',
  up: ['orbite-g', 'orbite-d'],
  labels: { rialto: ['LE RIALTO', 250000], soupirs: ['PONT DES SOUPIRS', 250000], canal: ['LE GRAND CANAL', 200000], lion: ['LA BOUCHE DU LION', 150000], 'orbite-g': ['TOUR DE LAGUNE', 150000], 'orbite-d': ['TOUR DE LAGUNE', 150000], captif: ['LE PRISONNIER', 200000], cloche: ['LES MAURES FRAPPENT', 100000] },
  multis: {
    carnaval: { balls: 3, title: 'LE CARNAVAL !', sub: 'PONTS ET CANAL : JACKPOT', scene: 'bal', jack: ['rialto', 'soupirs', 'canal', 'orbite-g', 'orbite-d'], value: 1000000, step: 250000, superAfter: 4, superShot: 'lion', superValue: 6000000, superSub: 'SUPER JACKPOT AU LION', status: 'CARNAVAL : JACKPOTS' },
    serenade: { balls: 2, title: 'SÉRÉNADE À DEUX', sub: 'SOUPIRS, CANAL, PRISONNIER', scene: 'gondole', jack: ['soupirs', 'canal', 'captif'], value: 600000, step: 250000, status: 'SÉRÉNADE : SOUPIRS, CANAL, CELLULE' },
  },
  ledger: { hole: 'lion', big: 'carnaval', small: 'serenade', names: { missions: 'LES MISSIONS', grand: 'LE SUPER JACKPOT', petit: 'LE SECOND MULTIBILLE', jouet: 'LA GONDOLE', adresse: 'L’ADRESSE', folie: 'LA GRANDE FOLIE' } },
  final: { name: 'LA NUIT DU RÉDEMPTEUR', sub: 'FEUX SUR LA LAGUNE : TOUS LES TIRS', shot: 'lion', scene: 'feux', balls: 4, lit: ['LA FÊTE EST PRÊTE', 'VISEZ LE LION'], last: 'LE LION, POUR LE BOUQUET !', win: 'VENISE EST À VOUS', winSub: 'SÉRÉNISSIME ! 50 000 000', lost: ['LES FEUX S’ÉTEIGNENT', 'RETOUR AU LION'] },
};

/** Dans la descente : deux de ces cinq missions, puis celui qui ne se démasque pas. */
export const ACT = {
  balls: [44e6, 100e6], dare: 'lion', need: 6, full: 30, guard: 4, main: MAIN, fall: 'PLONGEZ DANS LA LUNE', scene: 'gondole',
  missions: [
    { name: 'LE BAL MASQUÉ', scene: 'bal', steps: [
      { shots: ['masque'], need: 4, do: 'veil', text: 'RETOURNEZ LES MASQUES' }, { shots: ['cloche'], text: 'SONNEZ MINUIT' }, { shots: ['proie'], need: 4, twist: 'proies', text: 'ENVOLEZ LES PIGEONS' }, { shots: ['rialto'], text: 'PARTEZ PAR LE RIALTO' }] },
    { name: 'L’ÉVASION DES PLOMBS', scene: 'plombs', steps: [
      { shots: ['captif'], need: 2, text: 'PRÉVENEZ LE PRISONNIER' }, { shots: ['soupirs'], text: 'PAR LE PONT DES SOUPIRS' }, { shots: ['canal'], time: 35, text: 'UNE GONDOLE, VITE !' }, { shots: ['orbite-g', 'orbite-d'], need: 1, text: 'GAGNEZ LA LAGUNE' }] },
    { name: 'LE MAÎTRE VERRIER', scene: 'verre', steps: [
      { shots: ['verre'], need: 3, text: 'CUEILLEZ LE VERRE' }, { shots: ['bouee'], need: 4, text: 'SOUFFLEZ À MURANO' }, { shots: ['tourniquet'], need: 10, text: 'FAITES TOURNER LA CANNE' }, { shots: ['lion'], text: 'LIVREZ LE PALAIS' }] },
    { name: 'LA RÉGATE', scene: 'regate', steps: [
      { shots: ['orbite-g', 'canal', 'orbite-d'], order: true, text: 'LE PARCOURS, DANS L’ORDRE' }, { shots: ['gondole'], need: 1, do: 'rouse', text: 'SUIVEZ LA LANTERNE' }, { shots: ['rialto'], text: 'L’ARRIVÉE EST AU RIALTO' }] },
    { name: 'ACQUA ALTA', scene: 'maree', steps: [
      { shots: ['tourniquet'], need: 8, text: 'LA MARÉE MONTE' }, { shots: ['rialto', 'soupirs'], do: 'flood', text: 'AU SEC, SUR LES DEUX PONTS' }, { shots: ['cloche'], need: 2, text: 'SONNEZ L’ALARME' }, { shots: ['lion'], text: 'AVERTISSEZ LE PALAIS' }] },
  ],
  boss: { name: 'LE MASQUE SANS VISAGE', scene: 'masque', steps: [
    { shots: ['masque'], need: 4, do: 'veil', text: 'DÉMASQUEZ SES COMPLICES' }, { shots: ['lion'], text: 'DÉNONCEZ-LE AU LION' }, { shots: ['rialto'], own: true, do: 'wake', text: 'BARREZ-LUI LE RIALTO' },
    { shots: ['soupirs', 'canal', 'orbite-g', 'orbite-d'], need: 6, text: 'IL FUIT : TOUS LES CANAUX' }, { shots: ['rialto'], own: true, text: 'ARRACHEZ SON MASQUE !' }] },
  twists: { proies: ['LES PIGEONS', 'TOUCHEZ-EN TROIS'], miroirs: ['LA GALERIE DES GLACES', 'TRAVERSEZ-EN DEUX'], tempete: ['COUP DE SIROCCO', 'DEUX GRANDS TIRS'], griffe: ['LA MAIN GANTÉE', 'ARRACHEZ-LUI LA BILLE'], colosse: ['LE DOCTEUR DE LA PESTE', 'FRAPPEZ-LE TROIS FOIS'] },
  lessons: [
    { name: 'LE RIALTO', text: 'Montez la rampe de gauche, avec le batteur droit.', steps: [{ shots: ['rialto'], need: 2, text: 'LE RIALTO' }] },
    { name: 'LES SOUPIRS', text: 'Montez la rampe de droite, avec le batteur gauche.', steps: [{ shots: ['soupirs'], need: 2, text: 'LE PONT DES SOUPIRS' }] },
    { name: 'EN GONDOLE', text: 'Trois masques, puis le canal, sans perdre la bille.', same: true, steps: [{ shots: ['masque'], need: 3, do: 'veil', text: 'TROIS MASQUES' }, { shots: ['canal'], text: 'LE CANAL' }] },
    { mission: 0, text: 'Une mission entière : les masques, minuit, les pigeons, le Rialto.' },
    { boss: true, text: 'Démasquez-le en trois billes.' },
  ],
};
export const NOTICE = {
  lead: 'Venise, 1757, une nuit de carnaval. Le Rialto retient vos billes, une gondole les promène, et l’eau monte.',
  multis: { carnaval: ['rialto', 'Retournez les quatre masques côté or : le Rialto s’ouvre et garde la bille sous ses arcades. À la troisième, le carnaval commence.'], serenade: ['soupirs', 'Pendant l’acqua alta, passez le pont des Soupirs.'] },
  engine: ['gondole', 'Trois coups de cloche appellent un passager. Sa lanterne montre un canal : quand la gondole part, batteur gauche pour Murano, batteur droit pour l’Arsenal. Au bon canal, la course paie 5 millions.'],
  more: [['canal', 'Le Grand Canal', 'Passager ou non, la gondole emporte la bille. À gauche, elle la jette aux verreries ; à droite, elle la confie au batteur de l’Arsenal, et le coup suivant paie 2 millions.'], ['noria', 'L’acqua alta', 'La noria et les tourniquets font monter l’eau. Haute, elle porte la bille, et le canal paie triple.'], ['verre', 'Les trois verres', 'Les bouées paient quatre fois plus pendant 25 s.'], ['captif', 'Le prisonnier', 'Trois coups le font évader. Il donne aussi la bille en plus, quand elle est allumée.'], ['cloche', 'Les Maures', 'Pendant une mission, ils donnent 8 s de plus.']],
};
/** Le mécanisme propre à la table. */
export const ENGINE = { key: 'gondole', name: 'UN PASSAGER', sub: 'PRENEZ LE CANAL', arm: ['cloche'], need: 3, span: 40, avoid: [], won: 'À BON PORT' };
const FULL = 26; // crans de marée
const HIGH = 28; // (s) d'eau haute

export class Game extends WithFeat(WithEngine(ByMissions(Base, ACT), ENGINE), 'venise') {
  constructor(world) { super(world, RULES); }
  fresh() {
    this.shut();
    Object.assign(this, { gold: [0, 0, 0, 0], veilAt: 0, lockLit: !this.nested, locks: 0, gateUntil: 0, water: 0, highUntil: 0, glass: new Set(), blown: 0, knocks: 0, freeAt: -9, strokes: 0, bellAt: -9, arsenal: 0, turned: 0, roarAt: -9, bowAt: -9 });
    Object.assign(this.table.tide, { wanted: 0 });
    this.table.ramps.rialto.gate.closed = false;
  }
  ready() {
    super.ready();
    this.table.well.since = 0;
    this.skill = { target: Math.floor(this.now * 7) % 4, until: Infinity };
  }
  event(e) {
    if (e.type === 'mec') return this.works(e), true;
    if (e.type === 'target') {
      const n = Number(e.name.at(-1));
      if (e.name.startsWith('masque')) return this.unmask(n), true;
      if (e.name.startsWith('verre')) return this.blow(n), true;
      if (e.name === 'cloche') this.toll();
    }
    if (e.type === 'spin') this.rise(1);
    if (e.type === 'bumper' && this.now < this.blown) this.add(75000);
    if (e.type === 'hole') return this.mouth(e.hole, e.ball), true;
    if (e.type === 'sensor' && e.name === 'verrou') return this.latch(e.ball), true;
    return false;
  }
  works(e) {
    if (e.name === 'noria') { this.add(20000); this.rise(2); }
    if (e.name === 'gondole') {
      this.flash.set('gondole', this.now + 1);
      this.shot('canal', this.high ? 600000 : undefined);
      if (!this.gear_.on && !this.multi) this.say('EN GONDOLE', 'GAUCHE : MURANO · DROITE : ARSENAL', 2.6, null);
    }
    if (e.name === 'rame') this.sound('step', this.table.boat.route * 2);
    if (e.name === 'gondole-pose' && e.route === 1) { this.arsenal = this.now + 6; this.say('À L’ARSENAL', 'AU BATTEUR DU HAUT !', 2, null); }
  }
  _gondole(e, keys, q, M) {
    if (e.type === 'mec' && e.name === 'gondole' && q.on) { this.protect(); this.say('PASSAGER À BORD', M.wish ? 'DROITE : À L’ARSENAL !' : 'GAUCHE : À MURANO !', 3, 'gondole'); }
    if (e.type === 'mec' && e.name === 'gondole-pose' && q.on) {
      if (e.route === M.wish) this.mastered(5000000, 'COURSE PARFAITE : 5 000 000');
      else { this.add(500000); this.say('MAUVAIS CANAL', 'LE PASSAGER PROTESTE', 2, null); this.sound('groan', 1); }
    }
    if (this.now < this.arsenal && keys.some((k) => MAIN.includes(k) || k === 'verre' || k === 'masque') && !keys.includes('canal')) { this.arsenal = 0; this.win('COUP DE L’ARSENAL', 2000000); }
  }
  rouse() { this.table.engine.wish = Math.floor(this.now * 97) % 2; super.rouse(); if (this.table.engine.out) this.say('UN PASSAGER ATTEND', this.table.engine.wish ? 'IL VA À L’ARSENAL' : 'IL VA À MURANO', 3, 'gondole'); }

  special(name) {
    if (name === 'cloche' && this.mode && !this.mode.final) { this.mode.until += 8; this.say('LES MAURES FRAPPENT', '+ 8 SECONDES', 1.6, this.mode.scene); return true; }
    if (name === 'captif' && !this.nested) {
      if (++this.knocks % 3 === 0) { this.freeAt = this.now; this.kickback = { g: true, d: true }; this.pays(name); this.win('IL S’EST ÉVADÉ !', 3000000, 'PARIS, 1757 : IL EN FERA UN LIVRE', 'plombs'); return true; }
      return false;
    }
    if (name === 'soupirs' && !this.nested && this.high && !this.multi && !this.mode?.final) { this.progress('soupirs'); this.begin('serenade'); return true; }
    return false;
  }
  /** Un masque frappé montre sa face d'or. */
  unmask(n) {
    this.sound('drop');
    this.turned = this.now;
    this.chain('masque');
    this.flash.set('masque', this.now + 0.6);
    this.add(this.gold[n - 1] ? 40000 : 100000);
    if (this.skill?.target === n - 1) this.win('TIR D’ADRESSE', 1500000);
    this.skill = null;
    this.progress('masque');
    if (this.gold[n - 1]) return;
    this.gold[n - 1] = 1;
    const left = 4 - this.gold.reduce((a, b) => a + b, 0);
    if (left) { if (!this.nested && !this.mode && !this.multi) this.say('BAS LES MASQUES', `ENCORE ${left}`, 1.4); return; }
    this.veilAt = this.now + 2.5;
    this.add(500000);
    this.sound('ready');
    if (!this.nested && !this.lockLit && !this.multi && !this.mode?.final) { this.lockLit = true; this.say('LE RIALTO EST OUVERT', 'TROIS BILLES : LE CARNAVAL', 2.6, 'rialto'); }
    else if (!this.nested) this.say('QUATRE MASQUES D’OR', money(500000), 2, 'bal');
  }
  veil() { this.gold = [0, 0, 0, 0]; this.veilAt = 0; }
  blow(n) {
    this.add(60000);
    this.sound('step', n);
    this.glass.add(n);
    this.chain('verre');
    if (this.glass.size < 3) return void (!this.nested && !this.mode && !this.multi && this.say('VERRE DE MURANO', `ENCORE ${3 - this.glass.size}`, 1.2, 'verre'));
    this.glass.clear();
    this.blown = Math.max(this.now, this.blown) + 25;
    this.say('LE LUSTRE S’ALLUME', 'VERRERIES ×4', 2.4, 'verre');
    this.sound('fanfare', 0);
  }
  toll() { this.strokes++; this.bellAt = this.now; }
  get high() { return this.now < this.highUntil; }
  rise(n) {
    if (this.high || this.mode?.final) return;
    this.water += n;
    if (this.water >= FULL && !this.nested) this.flood();
  }
  /** L'eau haute. */
  flood() {
    this.water = 0;
    this.highUntil = this.now + (this.nested ? 40 : HIGH);
    this.say('ACQUA ALTA', this.nested ? 'L’EAU VOUS PORTE' : 'SOUPIRS : LA SÉRÉNADE', 3, 'maree');
    this.sound('mode', 1);
  }
  mouth(h, b) {
    this.flash.set('lion', this.now + 1);
    this.roarAt = this.now;
    this.chain('lion');
    if (this.pays('lion')) return h.eject(b, 1.4);
    if (this.modeLit && !this.mode && !(this.multi && this.ready4final)) return this.startMode(), h.eject(b, 3);
    this.add(150000);
    if (!this.nested) this.say('LA BOUCHE DU LION', 'IL A LU VOTRE LETTRE', 1.6, 'lion');
    h.eject(b, 1.2);
  }

  // ── Le Rialto garde deux billes ; la troisième ouvre le bal.
  latch(b) {
    if (b.locked) return;
    const { gate } = this.table.ramps.rialto;
    if (this.multi || this.mode?.final) {
      // La fête a déjà commencé : celles qui attendaient la rejoignent.
      if (!this.locks) return;
      this.locks = 0;
      this.gateUntil = this.now + 3;
      for (const o of this.world.balls) o.locked = false;
      return this.say('LE PONT SE VIDE', 'ELLES VOUS REJOIGNENT', 2, 'rialto');
    }
    if (!this.lockLit || !gate.closed) return;
    this.locks++;
    this.add(500000);
    this.sound('lock', this.locks);
    if (this.locks < 3) {
      b.locked = true;
      this.say(this.locks === 1 ? 'UNE BILLE AU RIALTO' : 'DEUX SOUS LES ARCADES', this.locks === 1 ? 'ENCORE DEUX' : 'LA PROCHAINE OUVRE LE BAL', 2.8, 'rialto');
      this.saveUntil = Math.max(Number.isFinite(this.saveUntil) ? this.saveUntil : 0, this.now + 10);
      if (!this.playing.length && !this.queue.length) this.serve(true);
      return;
    }
    this.locks = 0;
    this.lockLit = false;
    this.gateUntil = this.now + 4;
    for (const o of this.world.balls) o.locked = false;
    this.begin('carnaval');
  }
  get bar() { const { rialto } = this.table.ramps; return Math.round(rialto.n - 1 - LOCK / rialto.step); }
  /** Le gardien : deux billes attendent déjà sur le pont. */
  wake() {
    const { rialto } = this.table.ramps;
    for (const back of [0.004, 0.033].slice(this.locks)) {
      const [x, y, z] = rialto.point(this.bar - Math.round(back / rialto.step));
      Object.assign(this.world.addBall(x, y, z + 0.0137), { locked: true, known: true });
    }
    Object.assign(this, { locks: 2, lockLit: true });
    rialto.gate.closed = true;
  }
  always(now) {
    const { rialto } = this.table.ramps, { gate } = rialto, { tide } = this.table;
    for (const b of this.world.balls) if (b.locked && !b.held && b.track !== rialto && b.z < 0.06) b.locked = false;
    if (gate.closed && !this.over && !this.tilted) for (const b of this.world.balls) if (!b.locked && b.track === rialto && b.at > this.bar - 18 && b.at < this.bar + 3 && b.speed < 0.05) this.latch(b);
    gate.closed = now > this.gateUntil && (this.locks > 0 || (this.lockLit && !this.multi && !this.mode?.final && !this.over && !this.tilted));
    tide.wanted = this.over ? 0 : this.high && !this.tilted ? 1 : 0.3 * Math.min(1, this.water / FULL);
    if (this.over) return;
    if (this.veilAt && now > this.veilAt) this.veil();
  }
  place() { return this.open ? 'ouvert' : null; }
  where() { return this.high ? `ACQUA ALTA · ${Math.ceil(this.highUntil - this.now)} s` : this.now < this.blown ? `VERRERIES ×4 · ${Math.ceil(this.blown - this.now)} s` : this.lockLit ? `RIALTO OUVERT · ${this.locks} SUR 3` : 'QUATRE MASQUES D’OR : LE RIALTO'; }
  wants(shot) {
    if (shot === 'canal' && this.table.engine.out) return true;
    if (this.multi || this.mode?.final) return null;
    if (shot === 'masque') return !this.lockLit;
    if (shot === 'rialto') return this.lockLit ? true : null;
    if (shot === 'soupirs') return this.high ? true : null;
    if (shot === 'lion') return this.modeLit && !this.mode ? true : null;
    return null;
  }
  lamp(name, n, blink) {
    if (name.startsWith('masque-')) return this.gold[n - 1] ? 1 : this.skill?.target === n - 1 ? blink(6) : 0.07;
    if (name.startsWith('pont-')) return this.multi?.kind === 'carnaval' ? blink(7) : n <= this.locks ? 1 : n === this.locks + 1 && this.lockLit ? blink(2) : 0.05;
    if (name.startsWith('maree-')) return this.high ? ((this.now * 3 - n * 0.2) % 1 < 0.6 ? 1 : 0.2) : this.water >= (FULL * n) / 5 ? 1 : 0.06;
    if (name.startsWith('verre-')) return this.now < this.blown ? blink(5) : this.glass.has(n) ? 1 : 0.08;
    if (name.startsWith('cle-')) return this.now < this.freeAt + 2 ? blink(8) : this.knocks % 3 >= n ? 1 : 0.06;
    if (name.startsWith('course-')) return this.table.engine.out && this.table.engine.wish === n - 1 ? blink(3) : this.table.boat.ball && this.table.boat.route === n - 1 ? 1 : 0.05;
    return 0.1;
  }
  mood(now) { return 0.8 + 0.12 * Math.sin(now * 1.1) + (this.multi ? 0.55 : 0) + (this.now < this.blown ? 0.4 : 0) + 1.1 * Math.exp(-Math.max(0, now - this.bellAt) * 2); }
}
