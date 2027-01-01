// Le grand moment de chaque table : par où l'on y entre, ce que l'on y joue, et ce que l'afficheur en dit.
//  kind, o : une façon de jouer de feats.js, et ses réglages         on : l'événement du mécanisme réveillé qui y mène
//  voice   : ce que l'on entend (audio.js)                            text : [titre, ce que font les boutons]
//  free    : pas besoin de réveiller le mécanisme, l'objet prend la bille de lui-même
//  back    : ce qui reste à faire au mécanisme pour rendre la bille, quand il ne la lâche pas de lui-même
//  won, lost : ce que l'on vient de faire                             rule : ce qu'en dit la page de règles
// Quai numéro 13 a le sien, la serrure du coffre (lock.js), et le décrit lui-même.
import { KINDS } from './feats.js';
import { WithMoment } from './moment.js';

const is = (type, name) => (e) => e.type === type && e.name === name, mec = (name) => is('mec', name), shot = (...list) => (e, keys) => keys.some((k) => list.includes(k)), or = (a, b) => (...q) => a(...q) || b(...q);
export const FEATS = {
  foire: { kind: 'Beat', o: { n: 12, from: 0.95, to: 0.6 }, on: is('train', 'monte'), voice: 'bois', text: ['DANS LE TRAIN FANTÔME', 'FRAPPEZ DU CÔTÉ OÙ ILS SURGISSENT'], won: 'MÊME PAS PEUR', lost: 'ILS VOUS ONT EU', rule: 'le wagon vous emmène dans le tunnel. Des fantômes surgissent à gauche ou à droite : le bouton de leur côté les renvoie, quand ils sont tout près.' },
  automate: { kind: 'Swing', o: { orbit: 0.46, catch_: 0.6, spin: 2.9, rise: 1 }, on: is('aiguille', 'prise'), voice: 'rouage', text: ['DANS LES ROUAGES', 'UN BOUTON : SAUTER À LA ROUE SUIVANTE'], won: 'IL BAT À NOUVEAU', lost: 'LE RESSORT EST À BOUT', rule: 'vous entrez dans le mouvement. La bille tourne avec une roue ; un bouton la fait sauter sur la suivante. L’aiguille bleue dit où elle partirait. Montez jusqu’au rubis.' },
  leviathan: { kind: 'Cross', o: { drift: 0.22, size: 0.33 }, on: or(is('sas', 'ferme'), shot('machoire', 'abime')), voice: 'harpon', text: ['L’ŒIL DU KRAKEN', 'UN BOUTON : LARGEUR · L’AUTRE : HAUTEUR'], won: 'IL LÂCHE PRISE', lost: 'IL S’ENFONCE DANS LE NOIR', rule: 'vous plongez au harpon. Le projecteur balaie l’eau : un bouton arrête sa largeur, l’autre sa hauteur, et le coup part. Touchez l’œil trois fois.' },
  volcan: { kind: 'Cross', o: { fast: [1.7, 2.3], spots: [[-0.475, 0.4167], [0.475, 0.4167], [0, -0.5833]] }, on: shot('temple'), lit: (q) => q.lit, voice: 'pierre', text: ['FACE À L’IDOLE', 'UN BOUTON : LARGEUR · L’AUTRE : HAUTEUR'], won: 'ELLE EST RASSASIÉE', lost: 'ELLE SE RENDORT', rule: 'le totem tourné, le temple vous mène devant l’idole. Deux rais de soleil la balaient ; chaque bouton en arrête un, et la catapulte tire où ils se croisent. Nourrissez la bouche qui brûle.' },
  titan: { kind: 'Dock', o: {}, on: is('capture', 'amarree'), voice: 'vide', text: ['MANŒUVRE D’AMARRAGE', 'GAUCHE, DROITE · LES DEUX : FREINER'], won: 'AMARRAGE RÉUSSI', lost: 'RENDEZ-VOUS MANQUÉ', rule: 'vous pilotez la capsule. Chaque bouton pousse d’un côté et rien ne freine dans le vide ; les deux ensemble ralentissent l’approche. Arrivez droit et lentement.' },
  etoiles: { kind: 'Swing', o: {}, on: or(mec('ciel-prise'), shot('tourbillon', 'grand')), voice: 'astre', text: ['D’UN ASTRE À L’AUTRE', 'UN BOUTON : LÂCHER VERS LE SUIVANT'], won: 'LE CIEL EST À VOUS', lost: 'LE JOUR SE LÈVE', rule: 'vous entrez dans la toile. La bille tourne autour d’un astre ; un bouton la lâche, et le suivant l’attrape si elle part vers lui.' },
  vague: { kind: 'Tube', o: { power: 5, size: 0.54 }, on: mec('lame-prise'), voice: 'vague', text: ['DANS LE ROULEAU', 'GAUCHE, DROITE : PRENEZ DE L’ÉLAN'], won: 'DEBOUT SUR LA VAGUE', lost: 'ELLE VOUS ROULE', rule: 'vous filez dans le rouleau. Les boutons balancent la bille d’une paroi à l’autre ; passez par les trouées de l’écume.' },
  delices: { kind: 'Poise', o: { k: 0, drag: 1.6, push: 4, zone: 0.3, gust: (t, p) => 1.6 * Math.sin(t * 0.7 + 2 * p), goal: (t, p) => 0.62 * Math.sin(t * 1.1 + p) }, on: shot('eden', 'prince', 'harpe', 'sente'), voice: 'bulle', text: ['DANS UNE BULLE', 'RESTEZ DANS LE RAI DE LUMIÈRE'], won: 'LE PARADIS, VU D’EN HAUT', lost: 'LA BULLE ÉCLATE', rule: 'une bulle vous emporte au-dessus du jardin. Un rai de lumière s’y promène : gardez la bulle dedans, elle monte.' },
  opera: { kind: 'Echo', o: {}, on: (e) => e.type === 'target' && e.name.startsWith('tuyau'), voice: 'orgue', text: ['L’ORGUE D’ERIK', 'ÉCOUTEZ, PUIS REJOUEZ'], won: 'IL PLEURE DE JOIE', lost: 'IL REFERME LE CLAVIER', rule: 'vous entrez dans l’orgue. Erik joue un air sur deux tuyaux, à gauche et à droite : rejouez-le. Trois airs, chacun plus long.' },
  terrier: { kind: 'Echo', o: { mirror: true }, on: mec('remontee'), voice: 'tasse', text: ['DE L’AUTRE CÔTÉ DU MIROIR', 'ÉCOUTEZ, PUIS REJOUEZ À L’ENVERS'], won: 'TOUT LE MONDE EST FOU ICI', lost: 'LE THÉ EST FROID', rule: 'le miroir donne un air sur ses deux tasses ; rejouez-le sur les vôtres, à l’envers : sa gauche est votre droite.' },
  foudre: { kind: 'Beat', o: { n: 12, from: 0.95, to: 0.62, both: true }, on: mec('allonge'), back: (M) => { Object.assign(M, { phase: 'rend', t: 0 }); }, voice: 'arc', text: ['QU’ELLE VIVE !', 'L’ARC TOUCHE L’ANNEAU : SON LEVIER'], won: 'ELLE EST VIVANTE !', lost: 'LES FUSIBLES ONT SAUTÉ', rule: 'un arc grimpe entre les cornes, à gauche ou à droite. Quand il touche l’anneau, le bouton de son côté l’envoie dans la bille. Parfois, les deux à la fois.' },
  neon: { kind: 'Rotors', o: {}, on: is('drone', 'prise'), voice: 'drone', text: ['LIVRAISON EXPRESS', 'UN ROTOR PAR BOUTON · LES DEUX : MONTER'], won: 'LIVRÉ À L’HEURE', lost: 'COLIS PERDU', rule: 'vous pilotez le drone entre les tours. Chaque bouton lance un rotor, les deux ensemble font monter, aucun laisse descendre. Passez dans les anneaux.' },
  pixel: { kind: 'Beat', o: { n: 15, from: 0.72, to: 0.44 }, on: or(mec('manette-prise'), shot('borne')), voice: 'pixel', text: ['DANS LA BORNE', 'FRAPPEZ QUAND ILS TOUCHENT LA DALLE'], won: 'MEILLEUR SCORE', lost: 'PARTIE TERMINÉE', rule: 'les envahisseurs descendent sur deux colonnes. Frappez du bon côté quand ils arrivent sur leur dalle.' },
  venise: { kind: 'Poise', o: { k: 2.4, gust: (t, p) => 2.3 * Math.sin(t * 1.7 + p) + 1.2 * Math.sin(t * 3.1) }, free: true, on: mec('gondole'), voice: 'eau', text: ['SUR LE GRAND CANAL', 'GAUCHE, DROITE : REDRESSEZ LA BARQUE'], won: 'VOILÀ LE RIALTO', lost: 'À L’EAU !', rule: 'le clapot couche la gondole ; les boutons la redressent. Gardez-la d’aplomb jusqu’au Rialto.' },
  quichotte: { kind: 'Charge', o: {}, free: true, on: mec('lice'), back: (M, b, w) => { Object.assign(M, { phase: 'retour', freed: w.time + 0.7 }); Object.assign(b, { held: null, vx: 0.1, vy: -0.5 }); }, voice: 'galop', text: ['SUS AUX GÉANTS !', 'DROITE : LEVER LA LANCE · GAUCHE : BAISSER'], won: 'LE GÉANT CHANCELLE', lost: 'CE N’ÉTAIT QU’UN MOULIN', rule: 'vous chargez, la lance à la main. Un bouton la lève, l’autre la baisse : pointez-la sur l’écu que porte l’aile. Deux coups au but sur trois passages.' },
  melies: { kind: 'Cross', o: {}, free: true, on: mec('charge'), back: (M) => { Object.assign(M, { phase: 'meche', clock: 0.5 }); }, voice: 'canon', text: ['EN PLEIN DANS L’ŒIL', 'UN BOUTON : LARGEUR · L’AUTRE : HAUTEUR'], won: 'ELLE EN PLEURE', lost: 'LE RIDEAU TOMBE', rule: 'la bille est dans le canon. Le rond de lumière balaie la toile : un bouton arrête sa largeur, l’autre sa hauteur, et le coup part. Trois fois dans l’œil de la Lune.' },
  calavera: { kind: 'Echo', o: { phrases: [3, 3, 4], beat: 0.38 }, on: mec('valse'), voice: 'crane', text: ['LES CRÂNES CHANTENT', 'ÉCOUTEZ, PUIS REPRENEZ'], won: 'LES MORTS EN REDEMANDENT', lost: 'ILS SE RENDORMENT', rule: 'sur l’autel, deux crânes de sucre se donnent la réplique. Reprenez leur air, bouton gauche et bouton droit.' },
  casino: { kind: 'Drop', o: {}, free: true, on: (e, keys, q) => (e.type === 'jetons' && q.on && q.goal !== null) || (e.type === 'roulette' && e.name === 'lancee'), voice: 'jeton', text: ['LE CYLINDRE', 'UN BOUTON : LAISSER TOMBER LA BILLE'], won: 'LE ZÉRO EST SORTI', lost: 'RIEN NE VA PLUS', rule: 'la bille court sur le bord du cylindre, la roue tourne dans l’autre sens. Un bouton la laisse tomber : trois fois dans la case d’or.' },
  orient: { kind: 'Beat', o: { n: 15, from: 0.95, to: 0.42, swap: true }, free: true, on: shot('foyer', 'gare', 'viaduc'), voice: 'vapeur', text: ['SOUS PRESSION', 'MANIVELLE EN HAUT : SON BOUTON'], won: 'À TOUTE VAPEUR', lost: 'LA CHAUDIÈRE SIFFLE', rule: 'vous roulez au pied des bielles. Quand la manivelle rouge passe sous la pointe d’or, le bouton de son côté donne la vapeur : une roue, puis l’autre, de plus en plus vite.' },
  yaga: { kind: 'Poise', o: { k: 2, gust: (t, p) => 7 * (Math.floor(t * 1.5 + p) % 2 ? 1 : -1) * Math.exp(-((t * 1.5 + p) % 1) * 6) }, on: mec('cime'), voice: 'pas', text: ['SUR LE TOIT DE L’ISBA', 'GAUCHE, DROITE : RESTEZ SUR LE FAÎTE'], won: 'ELLE N’A RIEN VU', lost: 'TOMBÉE DU TOIT', rule: 'vous voilà sur le faîte de l’isba, qui marche à grands pas. Chaque patte qui se pose vous jette de l’autre côté : rattrapez-vous.' },
  nuits: { kind: 'Rise', o: {}, free: true, on: mec('tapis-vole'), back: (M) => { Object.assign(M, { clock: 0, s: 0.72 }); }, voice: 'vent', text: ['AU-DESSUS DE BAGDAD', 'DROITE : MONTER · GAUCHE : DESCENDRE'], won: 'LA VILLE EST À VOS PIEDS', lost: 'LE VENT RETOMBE', rule: 'le tapis file entre les coupoles. Un bouton le fait monter, l’autre descendre : cueillez les lanternes.' },
  babel: { kind: 'Poise', o: { k: -5, drag: 0.1, push: 2.4, zone: 0.3, gust: (t, p) => 1.9 * Math.sin(t * 2.2 + p) }, free: true, on: mec('treuil'), back: (M) => { M.angle = M.goal = 3.05; }, voice: 'corde', text: ['AU BOUT DE LA GRUE', 'GAUCHE, DROITE : CALMEZ LA PIERRE'], won: 'UN ÉTAGE DE PLUS', lost: 'LA CORDE A LÂCHÉ', rule: 'vous montez sur une pierre, au bout de la corde. Elle se balance : poussez à contretemps pour la calmer. Le treuil ne tire que si elle pend droit.' },
  pharaon: { kind: 'Poise', o: { k: 0, drag: 0.5, push: 2.4, zone: 0.26, gust: (t, p) => 1.1 * Math.sin(t * 0.9 + p) }, free: true, on: (e) => e.type === 'mec' && (e.name === 'pesee' || e.name === 'plateau'), back: (M) => { Object.assign(M, { won: true, end: M.clock + 0.5 }); }, voice: 'sable', text: ['LA PESÉE DU CŒUR', 'GAUCHE, DROITE : RESTEZ AU MILIEU'], won: 'LE CŒUR EST PUR', lost: 'LE CŒUR EST LOURD', rule: 'la bille roule sur le fléau d’or, sous les yeux d’Anubis. Penchez-le pour la garder au milieu.' },
  dessau: { kind: 'Echo', o: { chords: true, phrases: [2, 3, 3] }, free: true, on: mec('cercle'), back: (M) => { Object.assign(M, { clock: 0, leaving: 1 }); }, voice: 'forme', text: ['COMPOSITION', 'CERCLE, TRIANGLE · CARRÉ : LES DEUX'], won: 'L’ŒUVRE EST ACHEVÉE', lost: 'DISSONANCE', rule: 'les formes jouent, rejouez-les : le cercle à gauche, le triangle à droite, et le carré des deux mains à la fois.' },
};
const PAUSE = 20, LATE = 55; // (s) de jeu sur la table avant que son grand moment puisse venir ; après quoi le mécanisme se réveille de lui-même

/** Donne à la table `id` son grand moment : il remplace, une fois par partie, ce que faisait son mécanisme. */
export const WithFeat = (Base, id) => class extends WithMoment(Base) {
  start() { super.start(); this.came = null; }
  tick(now) {
    super.tick(now);
    const q = this.gear_;
    if (this.staged && !this.tried && !this.lesson && !FEATS[id].free && this.came !== null && now > this.came + LATE && !q.on && now > q.again && !this.mode && this.playing.length && this.roomy) this.rouse();
  }
  /** Appelé par le mécanisme : vrai si le grand moment prend la main. */
  seize(e, keys, on) {
    const F = FEATS[id], q = this.gear_;
    this.came ??= this.now;
    if (!this.staged || this.tried || this.open || this.multi || this.lesson || this.mode?.final || this.now < this.came + PAUSE) return false;
    if (!(F.free || (F.lit ? F.lit(q) : on)) || !F.on(e, keys, q)) return false;
    const b = e.ball ?? this.playing.find((o) => !o.captive) ?? null, m = new KINDS[F.kind](this, Math.floor(this.now * 1000) + 1, F.o);
    Object.assign(this, { door: b ? [b.x, b.y, Math.max(0.012, b.z)] : [e.x ?? 0.28, e.y ?? 0.6, 0.02], told: m.say });
    m.voice = F.voice;
    q.lit = false;
    this.sound('lock', 1);
    this.say(...F.text, 60, null);
    this.engage(m);
    return true;
  }
  during(m) {
    const F = FEATS[id];
    if (m.say !== this.told && m.live) { this.told = m.say; this.say(m.say === 'dit' ? 'ÉCOUTEZ' : 'À VOUS', F.text[1], 60, null); }
    if (m.mode !== this.shown && (m.won || m.mode === 'perdu')) this.say(m.won ? F.won : F.lost, '', 60, null);
    this.shown = m.mode;
  }
  resume(won) {
    const F = FEATS[id], { engine } = this.table, { ball } = engine;
    engine.clear();
    if (ball?.held) F.back?.(engine, ball, this.world);
    this.protect();
    if (!won) { this.add(1000000); this.stow(); return this.say(F.lost, '1 000 000', 2.2, null); }
    this.mastered(5000000);
    this.say(F.won, '5 000 000', 3, 'jackpot');
    if (this.nested && this.weaken()) this.say(F.won, `${this.plan[2].name} PERD UNE ÉTAPE`, 3.4, 'jackpot');
  }
};
