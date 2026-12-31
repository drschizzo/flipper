// La descente : des tables emboîtées, jouées d'un seul trait. On tombe de l'une dans la suivante par sa fenêtre ; la
// dernière contient la première, et l'on recommence un tour, plus raide. La dernière bille perdue, on remonte tout en haut. Rien d'autre que des états : l'image lit `state`, `eased()` et `ball`.
import { advance, TICK } from './clock.js';
import { AXIS, LANE } from './cabinet.js';
import { Boon } from './bonus.js';
import { millions, money } from './game.js';
import { AIMS } from './aims.js';
import { Coach } from './coach.js';
import { LESSONS, lessonFor } from './lessons.js';
import { circle } from '../career.js';

export const DIVE = 2.4, AGAIN = 1.7, RISE = 2.6; // (s) première plongée, suivantes, remontée
const BALLS = 3, PITCH = 6.5, STEEPER = 0.5, STEEPEST = 8; // (°) pente du plateau, ce qu'un tour y ajoute, et la limite
const HELD = ['foudre', 'masse', 'fronde', 'renvoi', 'arc', 'jumelle', 'elan', 'foudre', 'ressort', 'serie', 'grace']; // bonus d'une partie d'essai
const PURSE = 5; // billes au plus, celle en jeu comprise
const DOOR = 0.6, WAIT = 5; // (s) sur le seuil : avant qu'une réponse compte, et avant que la bille tombe d'elle-même
const COUNTER = 5e6; // points qu'on emporte du Comptoir, au plus : on n'y perd rien, on n'y amasse rien
const STILL = { step() {} };
const LOOP = 50e6; // points d'un tour bouclé
/** Centre de la table du dessous, posé sous le centre de la fenêtre. */
export const HEART = { x: AXIS, y: 0.66 };
/** Arrivée : une bille lente, juste au-dessus des batteurs. */
export const LANDING = { x: AXIS, y: 0.6, z: 0.0135, vx: -0.12, vy: -0.12 };
/** Point d'arrivée d'une plongée : jamais deux fois le même premier tir, mais toujours vers un batteur (vérifié au robot). */
export function landing(seed) {
  const r = (k) => { const v = Math.sin((seed + 1) * k) * 43758.5453; return v - Math.floor(v); };
  const right = r(12.9898) < 0.5, u = right ? r(78.233) * 0.05 - 0.05 : r(78.233) * 0.066 - 0.016; // plus à gauche, elle ricoche et file au milieu
  return { ...LANDING, x: AXIS + u, vx: right ? 0.12 : -0.12 };
}
const smooth = (t) => t * t * (3 - 2 * t);

export class Descent {
  /** `loop` : la dernière table s'ouvre sur la première. `tour` : pour essayer, chaque partie commence en tombant dans ce tour. */
  constructor(games, loop = false, tour = 1) {
    Object.assign(this, { games, loop, tour: loop && tour >= 2 ? Math.min(9, Math.floor(tour)) : 1, land: LANDING, level: 0, lap: 0, state: 'jeu', t: 0, span: 1, ball: null, dives: 0, hurry: 1, deepest: 0, crowd: 0, purse: null, poised: null, owed: null, career: null, redraw: null, prizes: [], entries: [], bilan: null, stage: null });
    games.slice(0, loop ? undefined : -1).forEach((g) => (g.nested = true)); // sans la boucle, la dernière n'a pas de fenêtre
  }
  get game() { return this.games[this.level]; }
  /** La table du dessous : celle où l'on tombe. */
  get next() { return this.games[this.under]; }
  get under() { return (this.level + 1) % this.games.length; }
  /** Fenêtres franchies depuis la première table, tours compris. */
  get depth() { return this.lap * this.games.length + this.level; }
  get well() { return this.game.table.well; }
  start() {
    if (this.bilan) return this.answer('d');
    if (this.stage && this.state === 'jeu') return this.climb(); // de l'entraînement, on repart en carrière quand on veut
    if (this.state !== 'jeu' || !this.game.over) return;
    this.again();
  }
  /** Un tour sur deux se joue de nuit : autre lumière, autres tirs orange. La table du dessous s'y prépare déjà. */
  dusk() {
    const dark = (lap) => lap % 2 === 1;
    this.game.night = dark(this.lap);
    if (this.next) this.next.night = dark(this.lap + (this.under ? 0 : 1));
  }
  /** Partie d'essai : la chute qui ouvre le tour voulu, avec les bonus qu'on aurait en poche. */
  skip() {
    Object.assign(this, { level: this.games.length - 1, lap: this.tour - 2, state: 'jeu', hurry: 1 });
    this.games.forEach((g) => (g.over = true));
    this.dusk();
    this.fund();
    const g = this.game;
    g.start();
    Object.assign(g, { queue: [], boon: new Boon(HELD, g) });
    g.sounds.length = 0;
    this.dive(g.world.addBall(g.table.well.x, g.table.well.y, 0.0135));
  }
  /** Une bourse neuve : trois billes pour toute la Descente. Au premier Comptoir, une bille perdue ne coûte rien. */
  fund(free = false) {
    const purse = { n: BALLS, max: PURSE, won: 0, free };
    for (const g of this.games) g.purse = purse;
    Object.assign(this, { purse, owed: null });
  }
  /** Tout en haut, une partie neuve. */
  again() {
    if (this.tour > 1) return this.skip();
    Object.assign(this, { level: 0, lap: 0, state: 'jeu', hurry: 1, bilan: null, stage: null, prizes: [] });
    for (const g of this.games) g.coach = null;
    const [g] = this.games;
    Object.assign(g, { boon: null, lap: 0 });
    g.world.setSlope(g.table.slope ?? PITCH);
    this.dusk();
    this.fund(true);
    g.start();
  }
  id(level = this.level) { return this.entries[level]?.id; }
  /** Entraînement : la leçon `i` de la table `level`, tout de suite, sans repasser par le haut. */
  train(level, i) {
    const g = this.games[level], id = this.id(level), lesson = this.lessonsOf(level, id)[i];
    for (const o of this.games) (o.purse = this.purse = null), o !== g && (o.over = true);
    Object.assign(this, { level, lap: 0, state: 'jeu', hurry: 1, bilan: null, stage: { level, i, best: g.best } });
    Object.assign(g, { boon: null, lap: 0, revenge: null });
    g.world.setSlope(g.table.slope ?? PITCH);
    this.dusk();
    g.start();
    g.coach = new Coach(AIMS[id]);
    g.teach(lesson, i, this.career?.of(id).mission ?? null);
    g.drop = () => { const l = landing(Math.round(g.now * 200)), b = g.world.addBall(l.x, l.y, l.z); b.vx = l.vx; b.vy = l.vy; g.saveUntil = Math.max(Number.isFinite(g.saveUntil) ? g.saveUntil : 0, g.now + 6); };
    Object.assign(g, { queue: [], skill: null });
    g.sounds.length = 0;
    g.drop();
    g.say(g.lesson.name, `LEÇON ${i + 1} SUR 5`, 3, null);
  }
  /** Leçon suivante, sans attendre d'avoir réussi celle-ci. */
  skipLesson() { if (this.stage && this.state === 'jeu') this.train(this.stage.level, (this.stage.i + 1) % this.lessonsOf(this.stage.level).length); }
  /** Ce qu'on affiche une fois la partie perdue, ou la leçon finie : à chaque batteur sa réponse. */
  reckon(won = false) {
    const g = this.game, id = this.id(), { career, stage } = this, again = { label: this.spent ? 'NOUVEAU TIRAGE' : 'REPARTIR', go: 'haut' };
    const done = career.lessons(id), next = (i) => ({ label: `${done[i] ? 'REFAIRE' : 'LEÇON'} ${i + 1} : ${this.lessonName(id, i)}`, go: i });
    if (stage) {
      g.best = stage.best; // l'entraînement n'entre pas au tableau des records
      const to = won ? career.nextLesson(id, stage.i + 1) : stage.i;
      this.bilan = { at: 0, tag: `Entraînement, ${this.entries[this.level].title}`, title: won ? 'Leçon acquise' : 'L’épreuve vous résiste', name: g.lesson.name, shot: won ? null : g.report?.shot ?? null, lines: [`Leçons acquises : ${done.filter(Boolean).length} sur 5`, ...(won && g.lesson.boss ? ['En Descente, un raccourci mène maintenant droit au gardien. C’est là qu’il rend sa clef.'] : [])], left: next(to < 0 ? stage.i : to), right: { ...again, label: this.spent ? 'NOUVEAU TIRAGE' : 'REPARTIR EN CARRIÈRE' } };
      return;
    }
    const r = g.report, i = r?.phase === 2 && done.slice(0, 4).every(Boolean) ? 4 : lessonFor(this.lessonsOf(this.level, id), r?.shot, done);
    const { goal, lacks } = this.owed ?? {};
    career.lose(id, r && r.phase < 2 ? r.mission : -1);
    if (this.spent) again.label = 'NOUVEAU TIRAGE';
    const lines = [], mine = career.won(id);
    if (this.prizes.length) lines.push(`${this.prizes.length > 1 ? 'Conquises' : 'Conquise'} : ${this.prizes.join(', ')}.`);
    if (r) lines.push(`Il manquait : ${r.text.toLowerCase()}${r.need > 1 ? ` (${r.done} sur ${r.need})` : ''}`);
    if (r?.label && r.tries >= 3) lines.push(`${r.label} : ${r.tries} essais${r.short ? `, ${r.short} trop court${r.short > 1 ? 's' : ''}` : ''}`);
    if (g.bout) lines.push('La porte était ouverte.');
    if (goal) lines.push(`Il manquait ${millions(lacks)} de points pour gagner une bille.`);
    if (g.seen?.ways) lines.push(`Billes perdues : ${g.seen.ways}`);
    if (r && r.phase < 2) lines.push('Cette mission reviendra à votre prochain passage : prenez votre revanche.');
    this.bilan = { at: 0, tag: `Étage ${this.depth + 1} · ${money(g.score)} points`, title: `${this.entries[this.level].title} ${mine ? 'vous garde' : 'garde sa clef'}`, name: r?.name ?? '', lines, shot: r?.shot ?? null, lost: g.seen?.lost, left: { label: `S’ENTRAÎNER : ${this.lessonName(id, i)}`, go: i }, right: again };
  }
  /** Les leçons d'une table : les siennes, ou celles du tableau commun. */
  lessonsOf(level, id = this.id(level)) { return this.games[level].hatch.lessons ?? LESSONS[id]; }
  lessonName(id, i) { const l = this.lessonsOf(this.level, id)[i], act = this.games[this.level].hatch; return l.boss ? 'L’ÉPREUVE' : l.name ?? act.missions[this.career.of(id).mission ?? l.mission].name; }
  /** `side` : 'g' ou 'd', le batteur pressé. */
  answer(side) {
    if (this.state === 'seuil') return this.settle(side);
    const b = this.bilan;
    if (!b || b.at < 1) return false;
    this.bilan = null;
    const { go } = side === 'g' ? b.left : b.right;
    if (go !== 'haut') this.train(this.level, go);
    else this.climb();
    return true;
  }
  /** Cet itinéraire a donné ce qu'il avait, ou sa table vous résiste : au prochain départ, un autre tirage. */
  get spent() { return !!this.redraw && (this.prizes.length > 0 || !!this.career?.tired); }
  /** La bille est sur le seuil. S'il reste une bille à gagner ici, le temps se suspend et le joueur répond. */
  arrive(b) {
    const g = this.game;
    if (!g.tempted) return this.dive(b);
    Object.assign(this, { state: 'seuil', t: 0, poised: b });
    g.hush = true;
    for (const o of g.playing) if (o !== b && !o.held) Object.assign(o, { held: STILL, frozen: true });
    for (const f of g.world.flippers) f.pressed = false;
    g.say('TOMBER OU RESTER ?', `ENCORE ${millions(g.lacks)} POUR UNE BILLE`, DOOR + WAIT, null);
    g.sound('lock');
  }
  /** Batteur gauche : rester ; batteur droit : tomber. */
  settle(side) {
    if (this.state !== 'seuil' || this.t < DOOR) return false;
    const g = this.game, b = this.poised;
    Object.assign(this, { state: 'jeu', poised: null });
    g.hush = false;
    if (side === 'g') return g.stay(b, landing(Math.round(g.now * 200))), true;
    for (const o of g.playing) if (o.frozen) Object.assign(o, { held: null, frozen: false });
    this.dive(b);
    return true;
  }
  /** On remonte tout en haut, puis une carrière neuve commence. */
  climb() {
    const g = this.game;
    g.over = true;
    this.stage = null;
    this.state = 'monte';
    this.t = 0;
    this.span = Math.min(4, RISE * (1 + 0.25 * (this.depth - 1)));
    this.from = this.level + (this.lap ? this.games.length : 0); // de plus bas encore, un tour suffit à l'image
    this.hurry = 1;
    this.last = g.score;
    if (!g.message || g.message.until < g.now + this.span) g.say('ON REMONTE', money(g.score), this.span + 0.5);
  }
  /** Vitesse du temps : 1, ou moins quand un bonus le ralentit. */
  get rate() { return this.state === 'jeu' && this.depth ? this.game.boon?.rate ?? 1 : 1; }
  /** Un appui abrège la remontée. */
  press() { if (this.state === 'monte') this.hurry = 4; }

  advance(t, heard = () => {}) {
    const { games } = this;
    for (;;) {
      const next = (Math.floor(games[0].world.time / TICK + 1e-6) + 1) * TICK;
      if (next > t + 1e-9) break;
      let fell = null;
      for (const g of games) advance(g.world, g, next, (events) => { heard(events, g); if (g === this.game) for (const e of events) if (e.type === 'plonge') fell ??= e.ball; });
      if (fell && this.state === 'jeu') this.arrive(fell); // toutes les tables sont au même instant
      this.tick(TICK);
    }
    for (const g of games) advance(g.world, g, t, (events) => heard(events, g));
  }

  /** Point de la table, vu depuis celle du dessous. */
  below([x, y, z]) {
    const w = this.well;
    return [HEART.x + (x - w.x) / w.scale, HEART.y + (y - w.y) / w.scale, (z + w.depth) / w.scale];
  }
  dive(b) {
    const { game: from, next: to, well: w } = this, entry = this.entries[this.under], depth = this.depth, wrap = !this.under;
    this.state = 'plonge';
    this.t = 0;
    this.span = this.dives++ ? AGAIN : DIVE;
    this.deepest = Math.max(this.deepest, depth + 1);
    this.land = landing(Math.round(from.now * 200));
    // Trajectoire dans le repère de la table du dessous : part avec la vitesse de la bille, finit doucement au plateau.
    const v = [b.vx, b.vy, -0.12].map((q) => Math.max(-3, Math.min(3, (q / w.scale) * this.span)));
    this.path = { p: this.below([b.x, b.y, b.z]), v };
    this.ball = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, q: [...b.q], size: 1 / w.scale, speed: 1, falling: true };
    // En plein multibille, les autres suivent : deux au plus.
    this.crowd = Math.min(2, from.playing.filter((o) => o !== b && o.x < LANE.wall).length);
    from.world.removeBall(b);
    w.open = false;
    const score = depth ? from.score : Math.min(COUNTER, from.score);
    from.over = true;
    from.queue = [];
    Object.assign(to, { boon: null, lap: this.lap + (wrap ? 1 : 0) });
    to.world.setSlope(Math.min(STEEPEST, (to.table.slope ?? PITCH) + STEEPER * (this.lap + (wrap ? 1 : 0))));
    to.start();
    const ids = [...(from.boon?.ids ?? []), from.chosen ?? from.prize].filter(Boolean), boon = (to.boon = ids.length ? new Boon(ids, to) : null);
    this.ball.tint = boon?.tint;
    if (this.career && to.teach) Object.assign(to, { revenge: this.career.revenge(this.id(this.under)), sealed: this.career.sealed(this.id(this.under)) });
    // La bille qui arrive est protégée, de moins en moins longtemps.
    if (this.purse) this.purse.free = false;
    Object.assign(to, { queue: [], score: score + (wrap ? LOOP : 0), saveUntil: to.now + this.span + Math.max(5, 14 - 2 * depth), skill: null });
    to.base = to.score; // ses paliers comptent ce que l'on fait sur elle
    to.sounds.length = 0;
    to.say(boon?.name ?? 'VOUS TOMBEZ…', boon?.text ?? `${(entry?.title ?? '').toUpperCase()}${wrap ? ', ENCORE ?' : ''}`, this.span + 2.4, entry?.scene);
    to.sound('dive');
    this.move();
  }
  /** Profondeur de l'image : 0, la première table ; 1, la deuxième ; entre deux, on tombe ou l'on remonte. */
  eased() {
    const t = Math.min(1, this.t / this.span);
    return this.state === 'plonge' ? this.depth + smooth(t) : this.state === 'monte' ? this.from * (1 - smooth(t)) : this.depth;
  }
  /** En remontant, chaque fenêtre est ouverte le temps d'y passer, puis se referme derrière nous. */
  windows() {
    const d = this.eased(), n = this.games.length;
    this.games.forEach((g, i) => {
      if (d < i + n - 1) g.night = false; // en haut, il fait jour
      const k = i + (i + n < this.from ? n : 0), at = d > i + 1.6 && k > i ? k : i; // son prochain passage
      g.ajar = !!g.nested && at < this.from && d > at + (at ? 0.6 : 0) && !(i === this.level && d > this.from - 0.5);
    });
  }
  move() {
    const { path: { p, v }, land, ball: b, well } = this, t = Math.min(1, this.t / this.span);
    const end = [land.x, land.y, land.z], slow = [land.vx, land.vy, 0].map((q) => q * this.span);
    // Elle se place au-dessus du plateau dès la mi-chute (`k`), puis suit déjà sa route d'arrivée.
    const q = (i, k) => {
      const s = Math.min(1, t / k), aim = end[i] - slow[i] * (1 - k), h = [2 * s ** 3 - 3 * s * s + 1, s ** 3 - 2 * s * s + s, 3 * s * s - 2 * s ** 3, s ** 3 - s * s];
      return s < 1 ? h[0] * p[i] + h[1] * v[i] * k + h[2] * aim + h[3] * slow[i] * k : end[i] - slow[i] * (1 - t);
    };
    // Elle reste grosse et haute, au premier plan, et ne se pose qu'à la fin : c'est le monde qui grandit autour d'elle.
    b.size = well.scale ** -(1 - smooth(t) ** 2.2);
    [b.x, b.y, b.z] = [q(0, 0.5), q(1, 0.5), Math.max(0.0135 * b.size, land.z + (p[2] - land.z) * (1 - t ** 2.6))];
  }
  tick(dt) {
    const { game: g, depth } = this;
    if (this.state === 'jeu') {
      if (depth) g.boon?.tick(dt);
      if (this.level && g.open && !this.stage && this.career?.conquer(this.id(), this.lap % 2 === 1)) this.prizes.push((this.prize = this.entries[this.level].title)); // la clef est à nous, même si l'on reste et que l'on perd
      if (depth && !g.over && g.goal !== undefined) this.owed = g.goal === null ? null : { goal: g.goal, lacks: g.lacks };
      if (this.stage && g.learnt && !g.over && g.now > g.burst + 1.2) {
        this.career?.learn(this.id(), this.stage.i);
        if (g.lesson.boss) this.career?.seal(this.id());
        g.over = true;
        if (this.career) return this.reckon(true);
      }
      if (depth && g.over) {
        if (!this.career || !g.teach) return this.climb();
        if (!this.bilan) this.reckon();
        this.bilan.at += dt;
      }
      return;
    }
    this.t += dt * this.hurry;
    if (this.state === 'seuil') return void (this.t > DOOR + WAIT && this.settle('d'));
    if (this.state === 'plonge') {
      this.move();
      if (this.t < this.span) return;
      const { land, next: low } = this, b = low.world.addBall(land.x, land.y, land.z);
      b.vx = land.vx; b.vy = land.vy;
      b.q = [...this.ball.q];
      b.fallen = this.ball; // l'image garde la même bille
      this.ball = null;
      this.game.shut?.(); // quittée, elle se referme : un tour plus bas, on la retrouvera close
      this.level = this.under;
      this.state = 'jeu';
      if (!this.level) this.lap++;
      this.dusk();
      const { prize } = this, ring = prize && circle(this.career.keys) > circle(this.career.keys - 1), met = this.career?.reach(this.id());
      this.prize = null;
      if (prize) low.after(2.2, () => { low.say(prize.toUpperCase(), ring ? 'EST À VOUS · UN NOUVEAU CERCLE S’OUVRE' : 'EST À VOUS : JOUEZ-LA QUAND VOUS VOULEZ', 3.6, 'jackpot'); low.sound('fanfare', 0); });
      else if (met && !this.career.won(this.id())) low.after(2.2, () => low.say('SON GARDIEN A LA CLEF', 'BATTEZ-LE : LA TABLE EST À VOUS', 3.2));
      low.boon?.arrive(land);
      if (!this.level) {
        low.after(2.4, () => low.say(`TOUR ${this.lap + 1}`, this.game.night ? 'LA NUIT TOMBE, LA PENTE MONTE' : 'LE JOUR SE LÈVE, LA PENTE MONTE', 3.5, 'chute'));
        low.sound('fanfare', 0);
      }
      for (let i = 0; i < this.crowd; i++) low.after(1.5 + 0.7 * i, () => { const side = i % 2 ? 1 : -1, o = low.world.addBall(AXIS + side * (land.x - AXIS), land.y, land.z); o.vx = side * land.vx; o.vy = land.vy; });
    } else {
      this.windows();
      if (this.t < this.span) return;
      for (const q of this.games) q.ajar = false;
      if (this.spent) { if (!this.gone) this.redraw(); this.gone = true; return; } // la page se recharge sur d'autres tables
      this.again();
    }
  }
}
