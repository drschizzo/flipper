// Le Tombeau scellé : trois couvercles à ouvrir, un coup chacun ; le quatrième réveille le masque et lâche les billes.
// L'escalier se dégage, les dalles cèdent, le scarabée rapporte, les miroirs amènent le soleil, et la balance juge.
import { Game as Base } from '../../kit/game.js';
import { ByMissions } from '../../kit/act.js';
import { WithEngine } from '../../kit/engines.js';

const MAIN = ['orbite-g', 'sarcophage', 'escalier', 'barque', 'puits', 'orbite-d'];
export const RULES = {
  main: MAIN,
  modes: [
    { name: 'DÉBLAYEZ LE COULOIR', goal: 'LE SABLE, PUIS L’ESCALIER', need: 4, time: 65, scene: 'sable', lit: ['sable', 'escalier'] },
    { name: 'LES QUATRE FILS D’HORUS', goal: 'LES VASES CANOPES', need: 10, time: 60, scene: 'canopes', lit: ['orbite-g', 'orbite-d'], by: 'bouee' },
    { name: 'LE SOLEIL DE MIDI', goal: 'TOURNEZ LES MIROIRS', need: 3, time: 65, scene: 'miroirs', lit: ['miroir'], by: 'miroir' },
    { name: 'LA PESÉE DE L’ÂME', goal: 'LA BARQUE MÈNE À LA BALANCE', need: 2, time: 65, scene: 'balance', lit: ['barque'] },
    { name: 'LE LIVRE DES PORTES', goal: 'SUIVEZ LA LAMPE', need: 3, time: 65, scene: 'portes', roam: true },
    { name: 'LES DOUZE HEURES DE LA NUIT', goal: 'TOUS LES CHEMINS', need: 6, time: 90, scene: 'barque', each: MAIN },
  ],
  intro: 'scarabee', modeWon: 'CHAMBRE OUVERTE', extraSub: 'UNE LAMPE DE PLUS',
  up: ['orbite-g', 'orbite-d'],
  labels: { sarcophage: ['LE CERCUEIL', 250000], escalier: ['L’ESCALIER', 250000], barque: ['LA BARQUE SOLAIRE', 280000], puits: ['LE PUITS', 150000], 'orbite-g': ['LE TOUR DE LA TOMBE', 180000], 'orbite-d': ['LE TOUR DE LA TOMBE', 180000], miroir: ['LE MIROIR', 100000], sceau: ['LE SCEAU', 150000] },
  multis: {
    masque: { balls: 3, title: 'LE MASQUE D’OR', sub: 'ESCALIER, BARQUE, TOURS', scene: 'masque', jack: ['escalier', 'barque', 'orbite-g', 'orbite-d'], value: 600000, step: 120000, superAfter: 5, superShot: 'sarcophage', superValue: 5000000, superSub: 'SUPER JACKPOT : LE CERCUEIL', status: 'LE MASQUE : JACKPOTS' },
    tresor: { balls: 2, title: 'LA SALLE DU TRÉSOR', sub: 'PUITS, SCEAU, MIROIRS', scene: 'tresor', jack: ['puits', 'sceau', 'miroir', 'sarcophage'], value: 500000, step: 120000, status: 'LE TRÉSOR : PUITS, SCEAU, MIROIRS' },
  },
  ledger: { hole: 'puits', big: 'masque', small: 'tresor', names: { missions: 'LES CHAMBRES', grand: 'LE SUPER JACKPOT', petit: 'LE TRÉSOR', jouet: 'LA PLUME', adresse: 'L’ADRESSE', folie: 'LA GRANDE FOLIE' } },
  final: { name: 'LA SORTIE AU JOUR', sub: 'LE SOLEIL ENTRE DANS LA TOMBE', shot: 'sarcophage', scene: 'soleil', balls: 4, lit: ['TOUS LES SCEAUX SONT BRISÉS', 'LE PUITS : SORTEZ AU JOUR'], last: 'LE CERCUEIL : RENDEZ-LUI SON NOM !', win: 'SON NOM VIVRA', winSub: 'POUR DES MILLIONS D’ANNÉES : 50 000 000', lost: ['LA NUIT EST RETOMBÉE', 'RALLUMEZ LA LAMPE : LE PUITS'] },
};

export const ACT = {
  balls: [60e6, 140e6], dare: 'puits', need: 6, full: 34, guard: 4, main: MAIN, choices: ['sarcophage', 'escalier', 'barque'], pick: 'UN TIR, UN BONUS', fall: 'PASSEZ PAR LE DISQUE', scene: 'scarabee',
  missions: [
    { name: 'LA DOUZIÈME MARCHE', scene: 'sable', steps: [
      { shots: ['sable'], need: 2, do: 'bury', text: 'FRAPPEZ LE SABLE' }, { shots: ['escalier'], do: 'clear', text: 'DESCENDEZ L’ESCALIER' }, { shots: ['sceau', 'puits'], text: 'LE SCEAU, OU LE PUITS' }] },
    { name: 'LE POIDS DU CŒUR', scene: 'balance', steps: [
      { shots: ['sarcophage'], need: 2, text: 'DEMANDEZ SON CŒUR' }, { shots: ['balance'], do: 'rouse', text: 'TENEZ LE FLÉAU DROIT' }, { shots: ['orbite-g', 'orbite-d', 'puits'], need: 1, text: 'FUYEZ LA DÉVOREUSE' }] },
    { name: 'LE SOLEIL DE MIDI', scene: 'miroirs', steps: [
      { shots: ['miroir', 'sceau'], need: 3, text: 'LES MIROIRS, OU LE SCEAU' }, { shots: ['barque'], text: 'SUIVEZ LE SOLEIL' }, { shots: ['sarcophage'], need: 2, text: 'LE RAYON OUVRE LE BOIS' }] },
    { name: 'LES GARDIENS', scene: 'canopes', steps: [
      { shots: ['bouee'], need: 5, text: 'LES VASES CANOPES' }, { shots: ['proie'], need: 4, twist: 'proies', text: 'LES CHATS SONT RÉVEILLÉS' }, { shots: ['escalier', 'barque'], do: 'clear', need: 1, time: 40, text: 'REMONTEZ, VITE' }] },
    { name: 'SOUS LES DALLES', scene: 'dalles', steps: [
      { shots: ['orbite-g', 'orbite-d'], need: 1, text: 'FAITES LE TOUR' }, { shots: ['dalle'], do: 'crack', text: 'LE SOL VA CÉDER' }, { shots: ['puits', 'sceau', 'miroir'], need: 2, text: 'CHERCHEZ LA SORTIE' }] },
  ],
  boss: { name: 'LE SERPENT DE LA NUIT', scene: 'serpent', steps: [
    { shots: ['barque'], text: 'MONTEZ DANS LA BARQUE' }, { shots: ['miroir', 'sceau'], need: 3, text: 'MIROIRS, SCEAU : AVEUGLEZ-LE' }, { shots: ['escalier'], do: 'clear', own: true, text: 'PASSEZ SOUS SES ANNEAUX' },
    { shots: ['orbite-g', 'puits', 'barque', 'orbite-d'], need: 4, text: 'QUATRE COUPS DE LANCE' }, { shots: ['sarcophage'], own: true, text: 'LE SOLEIL SE LÈVE !' }] },
  twists: { proies: ['LES CHATS DE LA TOMBE', 'TOUCHEZ-EN TROIS'], miroirs: ['LES FAUSSES PORTES', 'TRAVERSEZ-LES DEUX FOIS'], tempete: ['LE VENT DE SABLE', 'DEUX GRANDS TIRS'], colosse: ['LE COLOSSE', 'FRAPPEZ-LE TROIS FOIS'] },
  lessons: [
    { name: 'LE CERCUEIL', text: 'À gauche, avec le batteur droit. Chaque coup ouvre un couvercle.', steps: [{ shots: ['sarcophage'], need: 2, text: 'LE CERCUEIL' }] },
    { name: 'LE SABLE', text: 'Au milieu : frappez le sable, il s’écoule et découvre l’escalier.', steps: [{ shots: ['sable'], do: 'bury', need: 2, text: 'LE SABLE' }, { shots: ['escalier'], do: 'clear', text: 'L’ESCALIER' }] },
    { name: 'LA PLUME', text: 'La rampe de droite mène à la balance. Chaque batteur appuie sur son plateau : tenez le fléau droit.', steps: [{ shots: ['balance'], do: 'rouse', text: 'LA BALANCE' }] },
    { mission: 0, text: 'Une chambre entière : le sable, l’escalier, puis le sceau ou le puits.' },
    { boss: true, text: 'Traversez la nuit et repoussez le serpent en trois billes.' },
  ],
};
export const NOTICE = {
  lead: 'Vallée des Rois, 1922. Une tombe que personne n’a jamais ouverte, un roi dont le nom a été effacé, et une lampe à pétrole.',
  multis: { masque: ['sarcophage', 'Trois couvercles, un coup chacun. Le quatrième coup trouve le masque : trois billes sortent de la tombe.'], tresor: ['dalle', 'Chaque dalle cède au deuxième passage. La deuxième effondrée, on tombe dans la salle du trésor.'] },
  engine: ['balance', 'Deux coups sur le sceau d’argile, et la balance s’éveille. Montez par la barque : votre bille pèse contre la plume. Le batteur gauche appuie sur le plateau gauche, le droit sur le droit. Tenez le fléau droit deux secondes et demie : 8 millions.'],
  more: [['sable', 'L’escalier', 'Il dort sous le sable. Trois coups, ou deux bien appuyés, et les marches sont libres pour trois montées.'], ['scarabee', 'Le scarabée', 'Il rapporte la bille tombée sous les dalles, et la pousse devant tous les tirs. Un batteur, et il la lance droit devant lui.'], ['miroir', 'Les miroirs', 'Trois miroirs de cuivre, sur le flanc droit. Alignés, ils portent le soleil jusqu’au cercueil : vingt-cinq secondes où chaque couvercle paie triple, et s’ouvre deux par deux.'], ['sistre', 'La malédiction', 'Faites sonner le sistre à gauche : vingt tours, et la règle s’inverse. Le tir maudit éteint tout, les autres paient triple.']],
};
export const ENGINE = { key: 'balance', name: 'LA BALANCE S’ÉVEILLE', sub: 'MONTEZ PAR LA BARQUE', arm: ['sceau'], need: 2, span: 45, avoid: [], won: 'PLUS LÉGER QUE LA PLUME' };
const RINGS = 24, CURSE = 20, NOON = 25, CLIMBS = 3;

export class Game extends WithEngine(ByMissions(Base, ACT), ENGINE) {
  constructor(world) { super(world, RULES); }
  fresh() {
    this.shut();
    const { tomb, sand, slabs } = this.table;
    Object.assign(this, { lids: 0, rings: 0, curseUntil: 0, cursed: 0, suns: [0, 0, 0], sunUntil: 0, fallen: new Set(), climbs: 0, wokeAt: -9, justAt: -9, crumbleAt: -9, curseAt: -9, breakAt: -9, kickAt: -9, name: 0 });
    tomb.clear();
    sand.level = 3;
    slabs.forEach((s) => Object.assign(s, { worn: 0, back: 0, on: null }));
  }
  ready() {
    super.ready();
    this.table.well.since = 0;
    this.skill = { target: Math.floor(this.now * 7) % 3, until: Infinity };
  }
  get sun() { return this.now < this.sunUntil; }
  get curse() { return this.now < this.curseUntil; }
  get cursedShot() { return this.curse ? MAIN[this.cursed] : null; }

  event(e) {
    if (e.type === 'mec') return this.works(e), true;
    if (e.type === 'hole') return this.descend(e.hole, e.ball), true;
    if (e.type === 'spin') this.ring();
    if (e.type === 'target') {
      if (e.name.startsWith('miroir-')) return this.mirror(Number(e.name.at(-1)) - 1), true;
      if (e.name === 'sceau') this.breakAt = this.now;
    }
    if (e.type === 'bumper' && this.skill && Number(e.name.at(-1)) - 1 === this.skill.target) { this.skill = null; this.win('TIR D’ADRESSE', 2500000); }
    return false;
  }
  works(e) {
    const { sand } = this.table;
    if (e.name === 'sarcophage') { this.protect(); return this.shot('sarcophage'); } // il renvoie droit au milieu : la bille est gardée
    if (e.name === 'momie') return this.unveil();
    if (e.name === 'sable') {
      if (sand.level <= 0) return;
      sand.level = Math.max(0, sand.level - (e.strength > 1.6 ? 2 : 1)); sand.hitAt = this.now; this.crumbleAt = this.now;
      this.chain('sable'); this.add(100000); this.sound('drop');
      const paid = this.pays('sable');
      if (!sand.level) { this.climbs = 0; this.add(400000); this.sound('ready'); if (!paid && !this.multi) this.say('LES MARCHES !', 'L’ESCALIER EST LIBRE', 2, 'sable'); }
      else if (!paid && !this.multi && !this.nested) this.say('LE SABLE COULE', `ENCORE ${sand.level}`, 1.2, 'sable');
      return;
    }
    if (e.name === 'fissure') { this.add(25000); return; }
    if (e.name === 'dalle') { this.add(150000); this.chain('dalle'); this.pays('dalle'); return; }
    if (e.name === 'chute') return this.collapse(e.slab);
    if (e.name === 'scarabee') { this.protect(); if (!this.multi) this.say('LE SCARABÉE POUSSE', 'UN BATTEUR : IL LANCE', 2.6, 'scarabee'); return; }
    if (e.name === 'lance') { this.kickAt = this.now; this.protect(); this.add(50000); return this.sound('lock', 0); }
    if (e.name === 'plateau' || e.name === 'rendue') { this.protect(); this.add(100000); return; }
    if (e.name === 'pesee') { this.protect(); return void this.say('VOTRE BILLE CONTRE LA PLUME', 'BATTEURS : TENEZ DROIT', 3, 'balance'); }
    if (e.name === 'juste') {
      this.justAt = this.now; this.protect();
      this.chain('balance'); this.pays('balance');
      if (!this.gear_.on && !this.nested) this.win('LE CŒUR EST PUR', 3000000, 'LA PLUME N’A PAS BOUGÉ', 'balance');
      return;
    }
    if (e.name === 'lourd') { this.protect(); this.add(200000); this.say('TROP LOURD', 'LA DÉVOREUSE ATTEND', 1.8, 'balance'); }
  }
  _balance(e, keys, q) {
    if (e.type !== 'mec' || !q.on) return;
    if (e.name === 'juste') this.mastered(8000000, 'LE CŒUR EST PUR : 8 000 000');
    if (e.name === 'lourd') q.until = Math.max(q.until, this.now + 20);
  }

  special(name) {
    if (MAIN.includes(name)) this.hex(name);
    if (name === 'escalier' && ++this.climbs >= CLIMBS && !this.nested) { this.climbs = 0; this.after(1.5, () => { if (!this.nested) this.table.sand.level = 3; }); }
    if (name === 'sarcophage') {
      if (this.nested || this.multi || this.mode?.final || this.lids >= 3) return false;
      const step = this.sun ? 2 : 1;
      this.lids = Math.min(3, this.lids + step);
      this.add(RULES.labels.sarcophage[1] * (this.sun ? 3 : 1));
      this.sound(this.lids < 3 ? 'step' : 'ready', this.lids);
      if (this.mode) return false;
      this.say(['', 'LE BOIS S’OUVRE', 'L’ARGENT S’OUVRE', 'L’OR S’OUVRE'][this.lids], this.lids < 3 ? `ENCORE ${3 - this.lids} ${this.lids < 2 ? 'COUVERCLES' : 'COUVERCLE'}` : 'ENTREZ DANS LE CERCUEIL', 2, 'cercueil');
      return true;
    }
    if (name === 'sceau' && this.extraLit) { this.extraLit = false; this.extra++; this.say('BILLE EN PLUS', RULES.extraSub, 3, 'jackpot'); this.sound('fanfare', 0); return true; }
    return false;
  }
  /** Le masque : la bille est entrée. */
  unveil() {
    if (this.nested || this.multi || this.mode?.final) return this.shot('sarcophage');
    this.chain('sarcophage'); this.progress('sarcophage');
    this.wokeAt = this.now;
    this.lids = 3; this.add(1000000);
    this.begin('masque');
  }
  /** Le sistre : vingt-quatre tours, et la règle s'inverse. */
  ring() {
    if (this.nested || this.multi || this.curse || this.mode) return;
    if (++this.rings < RINGS) return;
    Object.assign(this, { rings: 0, curseAt: this.now, curseUntil: this.now + CURSE, cursed: Math.floor(this.now * 13) % MAIN.length });
    this.say('LA MALÉDICTION', 'LE TIR ÉCLAIRÉ EST MAUDIT', 3, 'serpent');
    this.sound('groan', 1);
  }
  hex(name) {
    if (!this.curse) return;
    if (name === this.cursedShot) { this.curseUntil = 0; this.say('MAUDIT !', 'LA LAMPE S’ÉTEINT', 2, 'serpent'); return this.sound('groan', 0); }
    this.add(RULES.labels[name][1] * 2 * this.combo);
    this.cursed = (this.cursed + 2) % MAIN.length;
  }
  mirror(i) {
    this.add(100000); this.sound('step', i);
    this.suns[i] = 1; this.chain('miroir');
    this.pays('miroir');
    if (this.sun || !this.suns.every(Boolean)) return;
    this.sunUntil = this.now + NOON; this.add(750000);
    if (!this.multi && !this.nested && !this.mode) this.say('LE SOLEIL ENTRE', 'CERCUEIL ×3, DEUX PAR DEUX', 2.6, 'miroirs');
    this.sound('ready');
  }
  /** Une dalle s'effondre sous la bille. */
  collapse(i) {
    this.protect(); this.add(250000); this.sound('drop');
    if (this.nested || this.multi || this.mode?.final) return;
    this.fallen.add(i);
    if (this.fallen.size < 2) return void this.say('LE SOL CÈDE', 'ENCORE UNE DALLE', 2, 'dalles');
    this.fallen.clear(); this.progress('dalle'); this.begin('tresor');
  }
  startMode() { super.startMode(); if (this.mode?.scene === 'sable') this.bury(); }
  bury() { this.table.sand.level = 3; }
  clear() { this.table.sand.level = 0; this.climbs = -99; }
  crack() { for (const s of this.table.slabs) if (!s.worn) s.worn = 1; }

  // ── Le puits : une chambre s'ouvre
  descend(h, b) {
    this.flash.set('puits', this.now + 1);
    this.chain('puits');
    if (this.curse) this.hex('puits');
    this.protect();
    let wait = 0.7;
    const paid = this.pays('puits');
    if (!paid && this.modeLit && !this.mode && !(this.multi && this.ready4final)) (this.startMode(), (wait = 2.6));
    else if (!paid) this.add(RULES.labels.puits[1]);
    h.eject(b, Math.max(wait, this.multi || this.open || this.offer || this.mode?.final ? 1 : 0));
  }
  always(now) {
    const { tomb, sand } = this.table, live = !this.over && !this.tilted;
    if (this.multi?.kind === 'masque') this.lids = 3;
    else if (this.was_ === 'masque') this.lids = 0;
    this.was_ = this.multi?.kind;
    if (!this.sun && this.suns.every(Boolean) && now > this.sunUntil) this.suns = [0, 0, 0];
    const aims = this.nested && live ? this.aims() : [];
    tomb.lids = this.over ? 1 + Math.floor((now / 3) % 3) : this.nested ? (this.offer || this.open || aims.includes('sarcophage') ? 3 : this.phase) : this.mode?.final ? 3 : this.lids;
    tomb.hungry = live && !this.open && (this.nested ? aims.includes('sarcophage') && this.phase === 2 : this.multi ? this.multi.kind === 'masque' && !!this.multi.super : !this.mode?.final && this.lids >= 3 && tomb.open[2] > 0.6);
    tomb.glow = this.sun ? 1 : 0;
    if (this.nested && !aims.includes('sable') && (aims.includes('escalier') || this.offer)) sand.level = 0;
    if (!this.nested && (this.multi || this.mode?.final) && sand.level) sand.level = 0;
  }
  finalBegins() { this.sunUntil = this.now + 60; this.suns = [1, 1, 1]; }
  place() { return this.open ? 'ouvert' : null; }
  where() { return this.curse ? `MALÉDICTION · ${Math.ceil(this.curseUntil - this.now)} s` : this.sun ? `PLEIN SOLEIL · ${Math.ceil(this.sunUntil - this.now)} s` : this.lids >= 3 ? 'LE CERCUEIL EST OUVERT' : `COUVERCLES ${this.lids} SUR 3 · DALLES ${this.fallen.size} SUR 2`; }
  wants(shot) {
    if (this.curse && MAIN.includes(shot)) return shot === this.cursedShot;
    if (shot === 'barque' && this.gear_.on && !this.multi) return true;
    if (shot === 'sceau' && this.extraLit) return true;
    if (this.multi || this.mode?.final) return null;
    if (shot === 'sarcophage') return this.sun || this.lids >= 3 ? true : null;
    if (shot === 'puits') return this.modeLit && !this.mode ? true : null;
    return null;
  }
  lamp(name, n, blink) {
    if (name.startsWith('couvercle-')) return this.nested ? 0.05 : this.lids >= n ? (this.lids >= 3 ? blink(4) : 1) : 0.06;
    if (name.startsWith('dalle-')) return this.fallen.has(n - 1) ? 1 : this.table.slabs[n - 1].worn ? blink(3) : 0.07;
    if (name.startsWith('miroir-')) return this.sun ? blink(5) : this.suns[n - 1] ? 1 : this.wanted('miroir') ? blink(3) : 0.07;
    if (name.startsWith('sistre-')) return this.curse ? blink(6) : this.rings >= (RINGS * n) / 4 - 0.5 ? 1 : 0.06;
    if (name.startsWith('sable-')) return this.table.sand.level >= n ? 0.9 : 0.05;
    if (name === 'sceau') return this.gear_.on ? blink(8) : this.gear_.prime ? blink(2) : 0.08;
    return 0.1;
  }
  mood(now) { return (this.curse ? 0.35 : 0.72) + 0.06 * Math.sin(now * 11) * Math.sin(now * 3.7) + (this.multi ? 0.5 : 0) + (this.sun ? 0.45 : 0) + 1.2 * Math.exp(-Math.max(0, now - this.wokeAt) * 1.8); }
}
