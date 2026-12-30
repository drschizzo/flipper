// La descente : des tables emboîtées, jouées d'un seul trait. On tombe de l'une dans la suivante par sa fenêtre ; la
// dernière contient la première, et l'on recommence un tour, plus raide. La dernière bille perdue, on remonte tout en haut. Rien d'autre que des états : l'image lit `state`, `eased()` et `ball`.
import { advance, TICK } from './clock.js';
import { AXIS, LANE } from './cabinet.js';
import { Boon } from './bonus.js';
import { money } from './game.js';

export const DIVE = 2.4, AGAIN = 1.7, RISE = 2.6; // (s) première plongée, suivantes, remontée
const BALLS = 3, PITCH = 6.5, STEEPER = 0.5, STEEPEST = 8; // (°) pente du plateau, ce qu'un tour y ajoute, et la limite
const HELD = ['docile', 'ralenti', 'ressort', 'double', 'jumelle']; // bonus d'une partie d'essai
const LOOP = 50e6; // points d'un tour bouclé
/** Ce que l'afficheur annonce pendant la chute vers chaque étage. */
const FLOORS = [{ title: 'LE COMPTOIR, ENCORE ?', scene: 'zinc' }, { title: 'MINUIT À LA FOIRE', scene: 'huit' }, { title: 'LE GRAND AUTOMATE', scene: 'rouages' }, { title: 'LE LÉVIATHAN', scene: 'plongee' }, { title: 'LE TEMPLE DU VOLCAN', scene: 'volcan' }, { title: 'CAP SUR TITAN', scene: 'fusee' }];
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
    Object.assign(this, { games, loop, tour: loop && tour >= 2 ? Math.min(9, Math.floor(tour)) : 1, land: LANDING, level: 0, lap: 0, state: 'jeu', t: 0, span: 1, ball: null, dives: 0, hurry: 1, wait: 0, deepest: 0, crowd: 0 });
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
    if (this.state !== 'jeu' || !this.game.over) return;
    this.wait = 0;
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
    const g = this.game;
    g.start();
    Object.assign(g, { queue: [], boon: new Boon(HELD, g) });
    g.sounds.length = 0;
    this.dive(g.world.addBall(g.table.well.x, g.table.well.y, 0.0135));
  }
  /** Tout en haut, une partie neuve. */
  again() {
    if (this.tour > 1) return this.skip();
    Object.assign(this, { level: 0, lap: 0, state: 'jeu', hurry: 1 });
    const [g] = this.games;
    g.boon = null;
    g.world.setSlope(g.table.slope ?? PITCH);
    this.dusk();
    g.start();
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
      if (fell && this.state === 'jeu') this.dive(fell); // toutes les tables sont au même instant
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
    const { game: from, next: to, well: w } = this, floor = FLOORS[this.under], depth = this.depth, wrap = !this.under;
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
    const { score, ball } = from;
    from.over = true;
    from.queue = [];
    to.boon = null;
    to.world.setSlope(Math.min(STEEPEST, (to.table.slope ?? PITCH) + STEEPER * (this.lap + (wrap ? 1 : 0))));
    to.start();
    const ids = [...(from.boon?.ids ?? []), from.chosen].filter(Boolean), boon = (to.boon = ids.length ? new Boon(ids, to) : null);
    this.ball.tint = boon?.tint;
    // Une bille rendue aux deux premières plongées et à chaque tour bouclé ; sinon, on garde ce que l'on a, et la bille est
    // protégée de moins en moins longtemps.
    Object.assign(to, { queue: [], score: score + (wrap ? LOOP : 0), ball: depth < 2 || wrap ? Math.max(1, ball - 1) : ball, saveUntil: to.now + this.span + Math.max(5, 14 - 2 * depth), skill: null });
    to.sounds.length = 0;
    to.say(boon?.name ?? 'VOUS TOMBEZ…', boon?.text ?? floor.title, this.span + 2.4, floor.scene);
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
      if (depth && g.over) {
        this.state = 'monte';
        this.t = 0;
        this.span = Math.min(4, RISE * (1 + 0.25 * (depth - 1)));
        this.from = this.level + (this.lap ? this.games.length : 0); // de plus bas encore, un tour suffit à l'image
        this.hurry = 1;
        this.last = g.score;
        if (!g.message || g.message.until < g.now + this.span) g.say('ON REMONTE', money(g.score), this.span + 0.5);
      } else if (!depth && g.over && g.ball >= BALLS && !g.queue.length) {
        // Perdu dès la première table : la partie suivante repart d'elle-même.
        if ((this.wait += dt) > 2.4) (this.wait = 0), this.again();
      }
      return;
    }
    this.t += dt * this.hurry;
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
      this.again();
    }
  }
}
