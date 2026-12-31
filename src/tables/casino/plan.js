// Rien ne va plus : une vraie roulette d'acajou, posée haut à gauche. Le grand escalier y verse la bille ; elle y tourne, ralentit,
// saute de case en case, et le numéro décide de la sortie. Autour : la corniche, le tapis vert et son sabot, le coffre de la
// banque, la machine à sous de 1913, la colonne de jetons, et un troisième batteur sous les bouées.
import { Wall } from '../../physics/shapes.js';
import { ARCH, AXIS, LEFT, RIGHT, X } from '../../kit/cabinet.js';
import { Plan } from '../../kit/plan.js';
import { REST, door } from '../../kit/mecas.js';
import { well } from '../../kit/hatch.js';

export const ROSE = { x: AXIS, y: 0.4125, r: 0.0515 };

/** La roulette. z : dessous de la bille dans une case, au centre ; `tilt` : pente vers le joueur. */
export const WHEEL = { x: 0.166, y: 0.94, z: 0.06, R: 0.098, track: 0.078, ring: 0.06, rise: 0.022, tilt: Math.tan((7 * Math.PI) / 180) };
/** L'ordre des cases ; rouges et noirs ont leur vraie couleur du jeu français. */
export const ORDER = [0, 5, 8, 3, 10, 1, 6, 9, 4, 12, 2, 7, 11];
export const RED = [1, 3, 5, 7, 9, 12];
export const PITCH = (2 * Math.PI) / ORDER.length;
export const STUDS = 8; // losanges de cuivre sur la pente
export const color = (n) => (n === 0 ? 'zero' : RED.includes(n) ? 'rouge' : 'noir');
/** Hauteur du dessous de la bille selon son rayon, à l'angle `a`. */
export const bed = (r, a) => WHEEL.z + WHEEL.rise * Math.max(0, Math.min(1, (r - WHEEL.ring) / (WHEEL.track - WHEEL.ring))) + r * Math.sin(a) * WHEEL.tilt;
const WON = (241 * Math.PI) / 180, LOST = (300 * Math.PI) / 180;

export const SHOE = { x: 0.2325, y: 0.7935, r: 0.0195 };
/** Le tapis des cartes, sur son toit de feutre. */
export const CLOTH = { x0: 0.1195, x1: 0.2005, y0: 0.7, y1: 0.834, z: 0.036 };
export const SAFE = { x: 0.383, y: 0.8255, r: 0.0195, left: 0.35, top: 0.8475, a: [0.352, 0.768], b: [0.421, 0.846] };
export const SLOT = { x: 0.385, y: 1.04, half: 0.042, back: 1.088 };
export const PILE = { x: 0.527, y: 0.652, r: 0.0165 };
export const BUMPERS = [[0.392, 0.93], [0.466, 0.975], [0.477, 0.895]];
export const HIGH = { x: 0.5355, y: 0.742 };
export const PAIR = { x: LEFT + 0.0165, y0: 0.479, y1: 0.531 };
export const ODD = { x: RIGHT - 0.0165, y0: 0.479, y1: 0.531 };

const round = (deg, z, r = 0.262) => [ARCH.x + r * Math.cos((deg * Math.PI) / 180), ARCH.y + r * Math.sin((deg * Math.PI) / 180), z];
export const RAMPS = {
  escalier: [[0.2945, 0.628, 0], [0.2945, 0.7, 0.016], [0.2945, 0.78, 0.036], [0.2945, 0.86, 0.056], [0.293, 0.93, 0.0735], [0.282, 0.985, 0.0855], [0.255, 1.018, 0.093], [0.218, 1.029, 0.0975], [0.186, 1.0215, 0.0985]],
  corniche: [[0.105, 0.625, 0], [0.0895, 0.68, 0.0125], [0.071, 0.74, 0.029], [0.0535, 0.8, 0.0435], [0.043, 0.86, 0.054], [0.0395, 0.93, 0.0615], round(162, 0.068), round(140, 0.0765), round(115, 0.083), round(90, 0.0865), round(65, 0.087), round(42, 0.0855), [0.5325, 1.02, 0.0825], [0.5285, 0.93, 0.078], [0.5265, 0.83, 0.0725], [0.526, 0.72, 0.0665], [0.522, 0.62, 0.0605], [0.511, 0.53, 0.054], [0.496, 0.44, 0.0475], [0.474, 0.382, 0.042], [0.452, 0.342, 0.037], [0.448, 0.317, 0.034]],
  gain: [[0.137, 0.8875, 0.0535], [0.1235, 0.845, 0.0528], [0.1165, 0.79, 0.0522], [0.1165, 0.72, 0.0512], [0.1025, 0.64, 0.0495], [0.077, 0.56, 0.0475], [0.0625, 0.475, 0.0455], [0.0755, 0.392, 0.0415], [0.104, 0.346, 0.037], [0.112, 0.317, 0.034]],
};

const spin = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/**
 * La roulette, bille tenue mais simulée : elle court contre le bord, freine, descend la pente, heurte un losange, ricoche sur les
 * cloisons du cylindre qui tourne à contresens. Au dernier saut elle hésite sur une cloison : le batteur la pousse du râteau.
 */
class Roulette {
  constructor(p) {
    Object.assign(this, { name: 'roulette', deep: false, angle: 0, omega: -0.55, balls: [], rake: 0, side: 1, wins: () => false, last: 0, glow: 0, ball: null, p, was: [] });
  }
  /** Angle du milieu de la case `i`. */
  at(i) { return this.angle + i * PITCH; }
  slot(a) { return ((Math.round((a - this.angle) / PITCH) % ORDER.length) + ORDER.length) % ORDER.length; }
  /** La bille qui hésite, s'il y en a une : ses deux numéros, à gauche et à droite du joueur. */
  get torn() { return this.balls.find((b) => b.wheel.phase === 'doute') ?? null; }
  take(b, world) {
    const dx = b.x - WHEEL.x, dy = b.y - WHEEL.y, r = Math.max(0.03, Math.hypot(dx, dy)), a = Math.atan2(dy, dx), w = (b.vy * dx - b.vx * dy) / (r * r);
    b.held = this;
    b.track = b.branch = null;
    b.wheel = { phase: 'piste', a, r: Math.min(WHEEL.track, r), vr: 0, w: Math.max(9, Math.min(13, Math.abs(w) + 7)), z: b.z - 0.0135, hop: 0, t: 0, i: -1, stud: -1 };
    this.balls.push(b);
    this.omega = -1.5;
    world.emit('roulette', { name: 'lancee', ball: b, x: b.x, y: b.y });
    world.emit('mec', { name: 'cylindre', voice: 'rouage', ball: b, x: b.x, y: b.y, strength: 1 });
  }
  /** Le râteau : la bille qui hésite tombe du côté du batteur pressé. */
  nudge(side, world) {
    const b = this.torn;
    this.rake = 1; this.side = side;
    if (!b || b.wheel.push) return false;
    b.wheel.push = side;
    world.emit('roulette', { name: 'rateau', side, ball: b, x: b.x, y: b.y });
    return true;
  }
  clear() { for (const b of this.balls) if (b.held === this) Object.assign(b, { held: null }); this.balls = []; }
  tend(dt, world) {
    this.balls = this.balls.filter((b) => b.held === this && world.balls.includes(b));
    this.angle += this.omega * dt;
    this.omega += ((this.balls.length ? -1.5 : -0.4) - this.omega) * Math.min(1, dt * 0.7);
    this.rake = Math.max(0, this.rake - dt / 0.35);
    this.glow = Math.max(0, this.glow - dt / 1.6);
    const now = world.flippers.map((f) => f.pressed);
    if (this.torn) for (const s of [1, -1]) if (world.flippers.some((f, i) => f.side === s && now[i] && !this.was[i])) { this.nudge(s, world); break; }
    this.was = now;
    if (world.dead) return;
    for (const b of world.balls) {
      if (b.held || b.captive || b.locked || b.deep) continue;
      // Sous l'escalier : le passage de service ramène au sabot.
      if (!b.track && b.z < 0.03 && b.x > 0.268 && b.x < 0.322 && b.y > 0.7 && b.y < 1.0) { this.p.hole.sabot.send(b, this.p.hole.sabot, 0.4, 0.2); continue; }
      if (b.track === this.p.ramps.escalier && b.at > this.p.ramps.escalier.n - 4) this.take(b, world);
      else if (!b.track && b.z > 0.08 && b.z < 0.17 && Math.hypot(b.x - WHEEL.x, b.y - WHEEL.y) < WHEEL.R + 0.002) this.take(b, world);
    }
  }
  step(b, dt, world) {
    const q = b.wheel, tick = (voice, strength) => world.emit('mec', { name: 'cylindre', voice, ball: b, x: b.x, y: b.y, strength });
    q.t += dt;
    let lift = 0;
    if (q.phase === 'piste') {
      q.w -= (0.5 * q.w + 2.6 + 2.2 * Math.cos(q.a)) * dt; // frottement, et la pente de la table
      q.w = Math.max(3.2, q.w);
      q.a += q.w * dt;
      q.r += (WHEEL.track - q.r) * Math.min(1, dt * 14);
      if (q.w < 6.4) { q.phase = 'pente'; q.vr = 0; }
    } else if (q.phase === 'pente') {
      q.vr += (0.5 * q.w * q.w * q.r - 1.75) * dt * 0.42;
      q.w -= 0.5 * q.w * dt;
      q.r += q.vr * dt;
      q.a += q.w * dt;
      if (q.r > WHEEL.track) { q.r = WHEEL.track; q.vr = -Math.abs(q.vr) * 0.4; }
      const k = Math.floor((q.a / (2 * Math.PI)) * STUDS);
      if (k !== q.stud && q.r < 0.075 && q.r > 0.066) {
        if (q.stud >= 0) { const h = Math.sin(world.time * 911 + b.x * 7000); q.w *= 0.74 + 0.2 * h; q.vr += 0.022 * h; q.kick = 1; tick('cristal', 0.8); }
      }
      q.stud = k;
      if (q.r < WHEEL.ring + 0.0035) { q.phase = 'sauts'; q.i = this.slot(q.a); q.n = 2 + (Math.floor(world.time * 777) % 3); q.hop = 0; q.from = q.a; q.to = this.near(q.i, b) ; q.turn = -1; }
    } else if (q.phase === 'sauts') {
      // Chaque bond passe une ou deux cloisons ; le cylindre, à contresens, emporte la bille.
      const T = 0.15 + 0.02 * q.n;
      q.hop += dt / T;
      const goal = this.at(q.i);
      q.a = q.from + spin(goal - q.from) * Math.min(1, q.hop);
      q.r += (WHEEL.ring - q.r) * Math.min(1, dt * 9);
      lift = 4 * q.hop * (1 - Math.min(1, q.hop)) * (0.004 + 0.0032 * q.n);
      if (q.hop >= 1) {
        tick('rouage', 0.4 + 0.12 * q.n);
        q.hop = 0; q.from = q.a;
        if (--q.n <= 0) { q.sides = this.halves(q); Object.assign(q, { phase: 'doute', t: 0, lean: Math.sin(world.time * 1313) > 0 ? 1 : -1 }); world.emit('roulette', { name: 'doute', ball: b, pair: this.pair(q), x: b.x, y: b.y }); } else q.i = this.near(q.i + (q.n % 2 ? 1 : 2), b);
      }
    } else if (q.phase === 'doute') {
      // En équilibre sur la cloison entre la case i et la suivante.
      const mid = this.at(q.i + 0.5), wob = Math.sin(q.t * 11) * 0.06 * PITCH * 2;
      q.a = q.from = q.from + spin(mid + wob - q.from) * Math.min(1, dt * 16);
      lift = 0.0085;
      if (q.push || q.t > 0.95) {
        // Gauche et droite sont celles de l'annonce, même si le cylindre a tourné depuis.
        const [l, r] = q.sides, i = q.push ? (q.push > 0 ? l : r) : q.lean > 0 ? l : r;
        const free = this.near(i, b);
        Object.assign(q, { phase: 'case', i: free, t: 0, from: q.a });
        this.last = ORDER[free];
        this.glow = 1;
        world.emit('roulette', { name: 'numero', n: ORDER[free], pushed: !!q.push, ball: b, x: b.x, y: b.y });
        tick('verrou', 1);
      }
    } else if (q.phase === 'case') {
      const k = Math.min(1, q.t / 0.16);
      q.a = q.from + spin(this.at(q.i) - q.from) * k;
      if (k === 1) q.from = q.a;
      q.r = WHEEL.ring;
      lift = 0.0085 * (1 - k * k);
      // La case passe au-dessus de sa trappe, gagnante ou perdante.
      const gate = q.won ? WON : LOST;
      if (q.t > 0.45 && q.won !== undefined && Math.abs(spin(this.at(q.i) - gate)) < 0.06) Object.assign(q, { phase: 'chute', t: 0 });
      if (q.t > 0.4 && this.omega > -4.6) this.omega -= 9 * dt;
    } else if (q.phase === 'chute') {
      const k = Math.min(1, q.t / 0.14), g = this.p.ramps.gain;
      if (k === 1) {
        this.balls = this.balls.filter((o) => o !== b);
        if (q.won) {
          const [x, y, z] = g.point(2);
          Object.assign(b, REST, { held: null, x, y, z: z + 0.0145, vx: 0.35 * g.t[6], vy: 0.35 * g.t[7] });
        } else { b.phase = 'wait'; this.p.hole.sabot.send(b, this.p.hole.sabot, 0.55, 0.2); }
        world.emit('roulette', { name: 'rendue', won: q.won, ball: b, x: b.x, y: b.y });
        return;
      }
      if (q.won) { const [x, y, z] = g.point(2); Object.assign(b, REST, { x: b.x + (x - b.x) * k, y: b.y + (y - b.y) * k, z: b.z + (z + 0.0145 - b.z) * k }); } else b.z -= 0.35 * dt;
      return;
    }
    q.kick = Math.max(0, (q.kick ?? 0) - dt * 7);
    const z = bed(q.r, q.a) + lift + 0.004 * Math.sin(Math.PI * q.kick);
    q.z += (z - q.z) * Math.min(1, dt * 60);
    Object.assign(b, REST, { x: WHEEL.x + q.r * Math.cos(q.a), y: WHEEL.y + q.r * Math.sin(q.a), z: q.z + 0.0137 });
    if (q.phase !== 'case') { b.wx = -Math.sin(q.a) * 0; b.wz = q.w; }
  }
  /** Case libre la plus proche de `i`, en avançant. */
  near(i, b) { const n = ORDER.length; let k = ((i % n) + n) % n; while (this.balls.some((o) => o !== b && o.wheel.phase !== 'piste' && o.wheel.phase !== 'pente' && o.wheel.i === k)) k = (k + 1) % n; return k; }
  /** Les deux cases du doute, à gauche puis à droite de l'écran. */
  halves(q) { const i = q.i, j = (q.i + 1) % ORDER.length; return Math.sin(q.a) > 0 ? [j, i] : [i, j]; }
  pair(q) { return this.halves(q).map((k) => ORDER[k]); }
}

/** La colonne de jetons : elle monte jeton à jeton ; frappée, elle s'effondre, d'autant plus fort qu'elle est haute. */
class Pile {
  constructor(p) {
    Object.assign(this, { kind: 'martingale', at: [PILE.x, PILE.y], r: 0.05, out: false, rise: 0, ball: null, n: 5, max: 6, grow: 0, down: 0, scatter: [] });
    const s = (this.shape = p.add(new Wall([PILE.x, PILE.y], [PILE.x, PILE.y], { z1: 0.02, r: PILE.r, material: 'plastic', name: 'jetons', moving: true })));
    s.onHit = (ball, c, hard, world) => {
      if (hard < 0.2 || this.down > 0) return;
      const n = Math.round(this.n);
      this.fell = { n, t: 0, vx: -c.nx, vy: -c.ny };
      this.n = 1; this.down = 0.9;
      world.emit('jetons', { name: 'jetons', n, ball, x: ball.x, y: ball.y });
      world.emit('mec', { name: 'jetons', voice: 'cristal', shape: s, ball, strength: Math.min(2, 0.6 + n / 8), x: ball.x, y: ball.y });
    };
  }
  tend(dt) {
    this.down = Math.max(0, this.down - dt);
    if (this.fell) { this.fell.t += dt; if (this.fell.t > 1.1) this.fell = null; }
    const top = this.out ? 16 : this.max;
    if (!this.down && this.n < top) this.n = Math.min(top, this.n + dt * (this.out ? 1.6 : 0.5));
    else if (this.n > top) this.n = Math.max(top, this.n - dt * 6);
    this.rise += Math.sign((this.out ? 1 : 0) - this.rise) * Math.min(Math.abs((this.out ? 1 : 0) - this.rise), dt / 0.8);
  }
  step() {}
  clear() { this.out = false; this.ball = null; }
}

export function build() {
  const p = new Plan();
  p.bottom();
  well(p, { ...ROSE, depth: 0.03, scale: 0.088, top: 0.61 });

  // Couloir de gauche, qui longe le tambour de la roulette ; derrière elle, une paroi ramène aux bouées.
  p.path([[0.058, 0.655], [0.0515, 0.735], [0.0515, 0.88], [0.0685, 0.925]]);
  p.shell(Array.from({ length: 49 }, (_, i) => { const a = (i / 48) * 2 * Math.PI; return [WHEEL.x + WHEEL.R * Math.cos(a), WHEEL.y + WHEEL.R * Math.sin(a)]; }), 0, 0.034); // le tambour
  p.path([[0.324, 0.64], [0.324, 0.93], [0.3135, 0.985], [0.283, 1.034], [0.235, 1.058], [0.168, 1.0405]], { h: 0.034 });

  // Le sabot, au bout de son allée ; à sa gauche le tapis des cartes, et devant, rouge et noir.
  p.wall([0.2025, 0.693], [0.208, 0.832]);
  p.wall([0.2655, 0.64], [0.2655, 0.832]);
  p.wall([0.206, SHOE.y + 0.0225], [0.2655, SHOE.y + 0.0225], { kind: 'felt' });
  p.makeHole({ name: 'sabot', ...SHOE, out: [-0.02, -1.0] });
  p.bank('couleur', [0.1235, 0.692], [0.1975, 0.692], 2, { gap: 0.005 });
  p.wall([0.1185, 0.655], [0.1185, 0.83]);
  p.post([0.058, 0.65], [0.1185, 0.65], [0.2015, 0.6875]);
  p.lid(CLOTH.x0, CLOTH.y0, CLOTH.x1, CLOTH.y1, CLOTH.z);
  p.lid(0.206, 0.77, 0.2655, 0.834, 0.036);
  p.lid(0.0595, 0.86, 0.118, 0.9, 0.036);

  // Le coffre : un coin blindé, une porte ronde en travers.
  p.wall([SAFE.left, 0.755], [SAFE.left, SAFE.top], { kind: 'felt' });
  p.wall([SAFE.left, SAFE.top], [0.4225, SAFE.top], { kind: 'felt' });
  p.path([[0.324, 0.75], [SAFE.left, 0.755]]);
  p.wall([0.4225, SAFE.top + 0.002], [0.326, 0.885], {}); // ce qui descend derrière roule vers les bouées
  p.post([0.4255, 0.851]);
  p.makeHole({ name: 'coffre', x: SAFE.x, y: SAFE.y, r: SAFE.r, exit: { z: 0.0165, at: [0.3955, 0.7845], v: [-0.44, -1.3, 0] }, clear: () => !vault.closed && vault.rise < 0.05 });
  const vault = door(p, 'porte', SAFE.a, SAFE.b, { h: 0.044, r: 0.003, material: 'metal', voice: 'verrou', time: 0.5 });
  p.lid(SAFE.left, 0.8, 0.414, SAFE.top, 0.05);

  // La machine à sous, dos à l'arche.
  const S = SLOT;
  p.path([[S.x - S.half, S.y - 0.002], [S.x - S.half - 0.002, S.back - 0.012], [S.x, S.back + 0.024], [S.x + S.half + 0.002, S.back - 0.012], [S.x + S.half, S.y - 0.002]], { h: 0.04 });
  p.target('machine', [S.x - S.half + 0.003, S.y - 0.002], [S.x + S.half - 0.003, S.y - 0.002]);
  for (const [x, y] of BUMPERS) p.bumper(x, y);

  // Le batteur du haut, et la niche de la colonne dessous.
  p.shoulder([RIGHT, 0.83], [RIGHT - 0.006, 0.765], [RIGHT, 0.735]);
  p.flipper({ pivot: [HIGH.x, HIGH.y], side: -1, name: 'batteur-haut', length: 0.062, rest: -28, up: 26 });
  p.shoulder([RIGHT, 0.716], [0.522, 0.6735], [RIGHT, 0.64]);
  const pile = (p.engine = new Pile(p));
  p.device((dt) => pile.tend(dt));

  // Pair à gauche, impair à droite.
  p.target('pair', [PAIR.x, PAIR.y0], [PAIR.x, PAIR.y1]);
  p.target('impair', [ODD.x, ODD.y1], [ODD.x, ODD.y0]);
  for (const [w, s] of [[LEFT, 1], [RIGHT, -1]]) {
    p.shoulder([w, 0.574], [w + s * 0.0225, 0.545], [w, 0.539]);
    p.shoulder([w, 0.442], [w + s * 0.018, 0.427], [w, 0.383]);
  }

  const R = RAMPS;
  p.track('escalier', R.escalier, { half: 0.0245, wireFrom: 1 });
  p.track('corniche', R.corniche, { half: 0.0245, wireFrom: 0.5 });
  p.track('gain', R.gain, { wireFrom: 0 });
  const wheel = new Roulette(p);
  p.device((dt, w) => wheel.tend(dt, w));

  p.spinner('tourniquet', 0.034, 0.745);
  p.sensor('orbite-g', 0.034, 0.84, 0.02, 0.008);
  p.sensor('mezzanine', 0.53, 0.815, 0.02, 0.008);
  p.on('escalier-entree', 'escalier', 0.12);
  p.on('escalier', 'escalier', 0.8);
  p.on('corniche-entree', 'corniche', 0.07);
  p.on('corniche', 'corniche', 0.36);
  p.places = { roulette: [WHEEL.x, WHEEL.y], jetons: [PILE.x, PILE.y], martingale: [PILE.x, PILE.y], porte: [SAFE.x, SAFE.y], couleur: [0.1605, 0.692], mezzanine: [0.53, 0.8] };
  return Object.assign(p, { wheel, pile, vault });
}
export const TROUS = ['sabot', 'coffre'];
export const opening = (t) => { t.vault.closed = false; for (const d of t.drops) d.down = true; t.wheel.wins = () => true; };
void X;
