// Une pièce de plus : une fente, une borne, et cinq jeux à la fois. Le mur tombe brique à brique, la borne avale trois billes,
// l'escadre descend, le labyrinthe obéit aux batteurs, et le serpent grandit à chaque tir.
import { Game as Base, money } from '../../kit/game.js';
import { ByMissions } from '../../kit/act.js';
import { WithEngine } from '../../kit/engines.js';
import { BRICKS } from './plan.js';

const MAIN = ['orbite-g', 'fente', 'borne', 'echelle', 'manette', 'orbite-d'];
export const RULES = {
  main: MAIN,
  modes: [
    { name: 'LE MUR', goal: 'CASSEZ LES BRIQUES', need: 8, time: 60, scene: 'mur', lit: ['brique'], by: 'brique' },
    { name: 'L’ESCADRE', goal: 'ABATTEZ LES VAISSEAUX', need: 6, time: 60, scene: 'envahisseurs', lit: ['vaisseau'], by: 'vaisseau' },
    { name: 'LE LABYRINTHE', goal: 'ORBITES, PUIS UNE SORTIE', need: 3, time: 75, scene: 'labyrinthe', lit: ['orbite-d', 'labyrinthe'], by: 'labyrinthe' },
    { name: 'LES PLATEFORMES', goal: 'L’ÉCHELLE ET LA MANETTE', need: 3, time: 60, scene: 'plateformes', lit: ['echelle', 'manette'] },
    { name: 'LE BOLIDE', goal: 'LES DEUX ORBITES', need: 4, time: 60, scene: 'bolide', lit: ['orbite-g', 'orbite-d'] },
    { name: 'LA BORNE FOLLE', goal: 'UN DE CHAQUE', need: 6, time: 90, scene: 'corrompu', each: MAIN },
  ],
  intro: 'piece', modeWon: 'NIVEAU TERMINÉ', extraSub: 'UNE VIE DE PLUS',
  up: ['orbite-g', 'orbite-d'],
  labels: { 'orbite-g': ['TOUR DE CHAUFFE', 150000], 'orbite-d': ['TOUR DE CHAUFFE', 150000], fente: ['UNE PIÈCE DE PLUS', 100000], borne: ['DANS LA BORNE', 150000], echelle: ['LES PLATEFORMES', 250000], manette: ['LA MANETTE', 200000], labyrinthe: ['SORTI DU LABYRINTHE', 100000] },
  multis: {
    partie: { balls: 3, title: 'TROIS JOUEURS !', sub: 'ORBITES ET RAMPES : JACKPOT', scene: 'joueurs', jack: ['orbite-g', 'orbite-d', 'echelle', 'manette'], value: 300000, step: 75000, superAfter: 5, superShot: 'borne', superValue: 2000000, superSub: 'LE MUR TOMBE : LA BORNE !', status: 'TROIS JOUEURS : JACKPOTS' },
    bonus: { balls: 2, title: 'NIVEAU BONUS', sub: 'ÉCHELLE, MANETTE, FENTE', scene: 'labyrinthe', jack: ['echelle', 'manette', 'fente'], value: 600000, step: 250000, status: 'NIVEAU BONUS : RAMPES ET FENTE' },
  },
  ledger: { hole: 'fente', big: 'partie', small: 'bonus', names: { missions: 'LES MISSIONS', grand: 'LE SUPER JACKPOT', petit: 'LE NIVEAU BONUS', jouet: 'LE SERPENT', adresse: 'L’ADRESSE', folie: 'LA GRANDE FOLIE' } },
  final: { name: 'LE DERNIER NIVEAU', sub: 'L’ÉCRAN DÉRAILLE : TOUS LES TIRS', shot: 'fente', scene: 'corrompu', balls: 4, lit: ['LE DERNIER NIVEAU', 'GLISSEZ UNE PIÈCE'], last: 'UNE DERNIÈRE PIÈCE !', win: 'VOUS AVEZ FINI LE JEU', winSub: 'PERSONNE N’Y CROIRA', lost: ['PARTIE TERMINÉE ?', 'UNE PIÈCE POUR CONTINUER'] },
};

/** Dans la descente : deux de ces cinq jeux, puis l'écran qui déraille. */
export const ACT = {
  balls: [36e6, 84e6], dare: 'fente', need: 6, full: 30, guard: 4, main: MAIN, choices: ['fente', 'echelle', 'manette'], pick: 'UN TIR, UN BONUS', fall: 'PLONGEZ DANS LE TUNNEL', scene: 'piece',
  missions: [
    { name: 'LE MUR', scene: 'mur', steps: [
      { shots: ['brique'], need: 5, do: 'raise', text: 'CASSEZ CINQ BRIQUES' }, { shots: ['borne'], do: 'breach', own: true, text: 'ENTREZ DANS LA BORNE' }, { shots: ['echelle', 'manette'], text: 'SORTEZ PAR LES RAMPES' }] },
    { name: 'L’ESCADRE', scene: 'envahisseurs', steps: [
      { shots: ['vaisseau'], need: 4, do: 'rally', text: 'ILS DESCENDENT : TIREZ' }, { shots: ['bouton'], need: 2, text: 'RECHARGEZ : LES BOUTONS' }, { shots: ['proie'], need: 4, twist: 'proies', text: 'CHASSEZ LES BOGUES' }, { shots: ['orbite-g', 'orbite-d'], need: 1, text: 'DÉCROCHEZ, EN ORBITE' }] },
    { name: 'LE LABYRINTHE', scene: 'labyrinthe', steps: [
      { shots: ['orbite-g', 'orbite-d'], need: 1, text: 'PAR UNE ORBITE' }, { shots: ['bouee'], need: 4, text: 'LES GROS BOUTONS ROUGES' }, { shots: ['fente'], text: 'LA FENTE, PAR LE HAUT OU LE BAS' }, { shots: ['manette'], text: 'REPRENEZ LA MANETTE' }] },
    { name: 'LE SERPENT', scene: 'serpent', steps: [
      { shots: ['brique', 'vaisseau'], need: 3, text: 'NOURRISSEZ LE SERPENT' }, { shots: ['serpent'], need: 1, do: 'rouse', text: 'LA MANETTE, ET MENEZ-LE' }, { shots: ['echelle'], text: 'QU’IL MONTE À L’ÉCHELLE' }] },
    { name: 'MEILLEUR SCORE', scene: 'bolide', steps: [
      { shots: ['tourniquet'], need: 10, text: 'FAITES TOURNER LE COMPTEUR' }, { shots: ['echelle', 'manette'], order: true, text: 'L’ÉCHELLE, PUIS LA MANETTE' }, { shots: ['bouton'], need: 3, text: 'SIGNEZ : TROIS BOUTONS' }, { shots: ['fente'], text: 'ET UNE PIÈCE DE PLUS' }] },
  ],
  boss: { name: 'L’ÉCRAN CORROMPU', scene: 'corrompu', steps: [
    { shots: ['brique'], need: 4, do: 'raise', text: 'IL S’EST EMMURÉ' }, { shots: ['vaisseau'], need: 3, do: 'rally', text: 'ABATTEZ SA GARDE' }, { shots: ['orbite-g', 'orbite-d', 'echelle', 'manette'], need: 5, text: 'EFFACEZ-LE LIGNE À LIGNE' },
    { shots: ['fente'], text: 'COUPEZ LE CRÉDIT' }, { shots: ['borne'], do: 'breach', own: true, text: 'DÉBRANCHEZ LA BORNE !' }] },
  twists: { proies: ['LES BOGUES', 'TOUCHEZ-EN TROIS'], miroirs: ['LE PASSAGE SECRET', 'TRAVERSEZ-EN DEUX'], apesanteur: ['GRAVITÉ ZÉRO', 'DEUX GRANDS TIRS'], griffe: ['LA PINCE À PELUCHES', 'ARRACHEZ-LUI LA BILLE'], colosse: ['LE ROI DES PIXELS', 'FRAPPEZ-LE TROIS FOIS'] },
  lessons: [
    { name: 'L’ÉCHELLE', text: 'Montez la rampe du milieu, avec le batteur gauche.', steps: [{ shots: ['echelle'], need: 2, text: 'L’ÉCHELLE' }] },
    { name: 'LA MANETTE', text: 'Montez la rampe de droite, avec le batteur gauche.', steps: [{ shots: ['manette'], need: 2, text: 'LA MANETTE' }] },
    { name: 'CASSER, ENTRER', text: 'Trois briques, puis la borne, sans perdre la bille.', same: true, steps: [{ shots: ['brique'], need: 3, do: 'raise', text: 'TROIS BRIQUES' }, { shots: ['borne'], do: 'breach', own: true, text: 'DANS LA BORNE' }] },
    { mission: 0, text: 'Une mission entière : cinq briques, la borne, les deux rampes.' },
    { boss: true, text: 'Débranchez l’écran en trois billes.' },
  ],
};
export const NOTICE = {
  lead: 'Une salle d’arcade, 1982. Une borne derrière son mur de briques, et cinq jeux qui débordent sur la moquette.',
  multis: { partie: ['borne', 'Démolissez une colonne de briques et entrez dans la borne, ou passez par la sortie droite du labyrinthe. À la troisième bille, la partie se joue à trois.'], bonus: ['labyrinthe', 'Sortez du labyrinthe par ses trois portes : elles restent allumées d’une bille à l’autre.'] },
  engine: ['serpent', 'Trois grands tirs lui donnent faim. La manette retient alors la bille : les batteurs tournent le serpent, à gauche ou à droite. Quatre pastilles, et il paie 4 millions.'],
  more: [['labyrinthe', 'Le labyrinthe', 'Le dernier batteur levé tourne les aiguilles de son côté. Deux fois à gauche : le batteur gauche ; une fois chaque : la fente ; deux fois à droite : la borne.'], ['pastille', 'Les plateformes', 'La bille roule au fond : un batteur la fait sauter. Trois pastilles d’affilée valent 2 millions.'], ['vaisseau', 'L’escadre', 'Elle descend d’un cran toutes les quatre secondes. Plus elle est haute, plus elle paie.'], ['bouton', 'Les trois boutons', 'Tir spécial pendant 20 s : une colonne de briques, ou deux vaisseaux, par coup.'], ['fente', 'La fente', 'Elle compte vos crédits et lance les missions. À dix crédits, une bille en plus.']],
};
/** Le mécanisme propre à la table. */
export const ENGINE = { key: 'serpent', name: 'LE SERPENT A FAIM', sub: 'PRENEZ LA MANETTE', arm: ['orbite-g', 'orbite-d', 'echelle', 'fente', 'borne'], need: 3, span: 40, avoid: ['manette'], won: 'SERPENT REPU' };
const DOORS = ['g', 'm', 'd'], WAY = { g: 'À GAUCHE', m: 'AU MILIEU', d: 'À DROITE' };

export class Game extends WithEngine(ByMissions(Base, ACT), ENGINE) {
  constructor(world) { super(world, RULES); }
  fresh() {
    this.shut();
    Object.assign(this, { credits: 0, coinAt: -9, players: 0, doors: new Set(), doorAt: {}, pressed_: new Set(), special_: 0, wallAt: 0, walls: 0, brokeAt: -9, swallowAt: -9, overrun: -9, leap: 0 });
    const { fleet } = this.table;
    Object.assign(fleet, { wave: -1, cran: 0, clock: 0, back: 0, awake: true });
    fleet.renew();
    this.raise();
  }
  ready() {
    super.ready();
    this.table.well.since = 0;
    this.skill = { target: Math.floor(this.now * 7) % 3, until: Infinity };
    if (!this.nested) this.after(1.2, () => this.skill && this.say(`SORTEZ ${WAY[DOORS[this.skill.target]]}`, 'LES BATTEURS TOURNENT LES AIGUILLES', 3, 'labyrinthe'));
  }
  chain(name) { super.chain(name); this.table.engine.grow(); }
  event(e) {
    if (e.type === 'mec') return this.works(e), true;
    if (e.type === 'target') {
      const n = Number(e.name.at(-1));
      if (e.name.startsWith('brique')) return this.smash(n, e.strength), true;
      if (e.name.startsWith('vaisseau')) return this.down(e.shape), true;
      if (e.name.startsWith('bouton')) return this.push(n), true;
    }
    if (e.type === 'hole') return e.name === 'borne' ? this.swallow(e.hole, e.ball) : this.coin(e.hole, e.ball), true;
    if (e.type === 'sensor' && e.name.startsWith('sortie')) return e.ball.vy < 0 && this.leave(e.name.at(-1)), true;
    return false;
  }
  works(e) {
    if (e.name === 'pastille') {
      this.add(150000 * e.n);
      this.sound('step', e.n + 2);
      this.flash.set('pastille', this.now + 0.6);
      if (e.n === 3) this.win('SANS UNE FAUTE', 2000000, null, 'plateformes');
      else if (!this.multi) this.say(e.n === 1 ? 'HOP !' : 'ET DE DEUX !', money(150000 * e.n), 1, null);
    }
    if (e.name === 'plateformes' && !this.multi && !this.leap++) this.after(0.05, () => this.say('SAUTEZ !', 'UN BATTEUR SOUS CHAQUE PASTILLE', 2.4, 'plateformes'));
    if (e.name === 'invasion') { this.overrun = this.now; if (!this.nested && !this.mode && !this.multi) this.say('ILS SONT PASSÉS', 'ET ILS REMONTENT', 1.6, 'envahisseurs'); }
  }
  _serpent(e, keys, q, M) {
    if (e.type !== 'mec') return;
    if (e.name === 'manette-prise') { this.protect(); this.say('MENEZ LE SERPENT', 'LES BATTEURS LE FONT TOURNER', 3, 'serpent'); this.sound('ready'); }
    if (e.name === 'croque') { this.add(250000 * e.n); this.sound('step', e.n * 2); this.say(`PASTILLE ${e.n} SUR ${M.need}`, money(250000 * e.n), 1.6, 'serpent'); }
    if (e.name === 'serpent-fin') {
      this.protect();
      if (e.won) this.mastered(4000000);
      else { this.say('IL S’EST MORDU', 'LA MANETTE VOUS REND LA BILLE', 2, null); this.sound('groan', 1); this.stow(); }
    }
  }

  // ── Le mur et la borne
  raise() { for (const s of this.table.bricks) s.left = BRICKS.rows; this.wallAt = 0; }
  breach() { for (const s of this.table.bricks) s.left = 0; this.brokeAt = this.now; this.sound('drop'); }
  get rubble() { return this.table.bricks.every((s) => !s.left); }
  smash(n, strength = 1) {
    const s = this.table.bricks[n - 1], force = this.now < this.special_ ? 3 : strength > 2.4 ? 2 : 1, off = Math.min(s.left, force);
    if (!off) return;
    s.left -= off;
    this.brokeAt = this.now;
    this.flash.set('brique', this.now + 0.4);
    this.sound('drop');
    this.chain('brique');
    this.add(40000 * off);
    for (let i = 0; i < off; i++) this.progress('brique');
    if (this.rubble) {
      this.walls++;
      this.add(300000);
      this.sound('ready');
      if (!this.nested) this.say('PLUS UNE BRIQUE', 'LA BORNE EST OUVERTE', 2.4, 'mur');
    } else if (!s.left && !this.nested && !this.mode && !this.multi) this.say('LE MUR EST PERCÉ', 'VISEZ LA BRÈCHE', 1.8, 'mur');
  }
  swallow(h, b) {
    this.swallowAt = this.now;
    this.wallAt = this.now + 3.5; // le mur se rebâtit quand elle est ressortie
    this.shot('borne');
    if (this.nested || this.multi || this.mode?.final) return h.eject(b, 1.2);
    this.players++;
    this.sound('lock', this.players);
    if (this.players < 3) {
      this.after(0.05, () => this.say(`JOUEUR ${this.players} : PRÊT`, `ENCORE ${3 - this.players} POUR LA PARTIE À TROIS`, 2.6, 'joueurs'));
      return h.eject(b, 2);
    }
    this.players = 0;
    this.begin('partie');
    h.eject(b, 1.6);
  }

  // ── La fente
  coin(h, b) {
    this.credits++;
    this.coinAt = this.now;
    this.flash.set('fente', this.now + 1);
    this.chain('fente');
    if (this.credits === 10 && !this.nested) { this.extra++; this.win('DIX CRÉDITS', 1000000, 'UNE BILLE EN PLUS', 'piece'); this.pays('fente'); return h.eject(b, 1.8); }
    if (this.pays('fente')) return h.eject(b, 1.4);
    if (this.modeLit && !this.mode && !(this.multi && this.ready4final)) return this.startMode(), h.eject(b, 2.6);
    this.add(100000);
    if (!this.nested) this.say(`CRÉDITS ${String(this.credits).padStart(2, '0')}`, 'MERCI, REVENEZ VITE', 1.6, 'piece');
    h.eject(b, 1.1);
  }

  // ── L'escadre
  down(s) {
    const { fleet } = this.table, high = 5 - fleet.cran;
    this.hitShip(80000 + 40000 * high);
    if (this.now < this.special_) { const next = fleet.ships.find((o) => !o.down && o.col === s.col) ?? fleet.ships.find((o) => !o.down); if (next) (Object.assign(next, { down: true, on: false, fell: this.now }), this.hitShip(80000)); }
    if (fleet.left) return;
    this.add(750000);
    this.sound('fanfare', 0);
    if (!this.mode && !this.multi && !this.nested) this.say('ESCADRE ABATTUE', money(750000), 2, 'envahisseurs');
  }
  hitShip(points) { this.add(points); this.sound('drop'); this.chain('vaisseau'); this.flash.set('vaisseau', this.now + 0.4); this.progress('vaisseau'); }
  rally() { const { fleet } = this.table; if (fleet.left < 4) fleet.renew(); fleet.cran = 0; }

  push(n) {
    this.add(50000);
    this.sound('step', n);
    this.chain('bouton');
    this.pressed_.add(n);
    if (this.pressed_.size < 3) return void (!this.nested && !this.mode && !this.multi && this.say('BOUTON', `ENCORE ${3 - this.pressed_.size}`, 1.2, null));
    this.pressed_.clear();
    this.special_ = Math.max(this.now, this.special_) + 20;
    this.say('TIR SPÉCIAL', 'TOUT CASSE DOUBLE, 20 s', 2.2, 'mur');
    this.sound('fanfare', 0);
  }

  // ── Le labyrinthe
  leave(door) {
    if (this.now < (this.doorAt[door] ?? -9) + 0.6) return;
    this.doorAt[door] = this.now;
    const first = this.skill && DOORS[this.skill.target] === door;
    this.skill = null;
    this.doors.add(door);
    this.shot('labyrinthe');
    if (first) this.win('TIR D’ADRESSE', 1500000, `SORTI ${WAY[door]}`);
    if (this.doors.size < 3) return;
    if (this.nested || this.multi || this.mode?.final) return;
    this.doors.clear();
    this.begin('bonus');
  }

  always(now) {
    if (this.over) return;
    if (this.multi?.super && this.multi.kind === 'partie' && !this.rubble) this.breach();
    const want = this.multi?.super || (this.nested && this.task?.do === 'breach');
    if (this.wallAt && now > this.wallAt && !want && !this.table.hole.borne.balls.length) this.raise();
  }
  place() { return this.open ? 'ouvert' : null; }
  where() { return this.now < this.special_ ? `TIR SPÉCIAL · ${Math.ceil(this.special_ - this.now)} s` : this.rubble ? 'LA BORNE EST OUVERTE' : this.players ? `JOUEURS PRÊTS : ${this.players} SUR 3` : `CRÉDITS ${String(this.credits).padStart(2, '0')} · CASSEZ LE MUR`; }
  wants(shot) {
    if (shot === 'manette' && this.table.engine.out) return true;
    if (shot === 'borne' && !this.table.bricks.some((s) => !s.left)) return null;
    if (this.multi || this.mode?.final) return null;
    if (shot === 'borne') return true;
    if (shot === 'brique') return !this.rubble;
    if (shot === 'fente') return this.modeLit && !this.mode ? true : null;
    return null;
  }
  lamp(name, n, blink) {
    if (name.startsWith('joueur-')) return this.multi?.kind === 'partie' ? blink(7) : n <= this.players ? 1 : n === this.players + 1 && this.rubble ? blink(3) : 0.05;
    if (name.startsWith('porte-')) { const d = DOORS[n - 1]; return this.now < (this.doorAt[d] ?? -9) + 0.8 ? blink(10) : this.skill?.target === n - 1 ? blink(5) : this.doors.has(d) ? 1 : 0.07; }
    if (name.startsWith('bouton-')) return this.now < this.special_ ? blink(5) : this.pressed_.has(n) ? 1 : 0.08;
    return 0.1;
  }
  mood(now) { return 0.85 + 0.1 * Math.sin(now * 2.3) + (this.multi ? 0.5 : 0) + 0.9 * Math.exp(-Math.max(0, now - this.brokeAt) * 5) + 0.9 * Math.exp(-Math.max(0, now - this.coinAt) * 3); }
}
