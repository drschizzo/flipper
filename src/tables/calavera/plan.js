// La Fête des morts : un grand crâne de sucre qui ouvre la mâchoire ; un pont de pétales qui passe derrière lui et monte à
// l'autre monde, un autel dont le dernier étage a ses propres batteurs ; un château de feu dans sa rampe en hélice ;
// quatre squelettes musiciens ; la Catrina, qui prend la bille par la main, la fait valser, et la lâche où dit le batteur.
import { Rod, Wall } from '../../physics/shapes.js';
import { ARCH, AXIS, LEFT, RIGHT, X, arcThrough, at } from '../../kit/cabinet.js';
import { well } from '../../kit/hatch.js';
import { REST, door, onFloor } from '../../kit/mecas.js';
import { Plan } from '../../kit/plan.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** Le cœur de la fleur d'œillet : dans la descente, il s'ouvre. */
export const FLEUR = { x: AXIS, y: 0.415, r: 0.05 };
/** Le crâne : `u` son axe, la mâchoire à `jaw`, la gorge derrière. */
export const SKULL = { u: -0.008, x: X(-0.008), jaw: 0.714, y: 0.739, r: 0.0205, half: 0.0305, back: 0.766, mid: 0.815 };
/** Ce que le crâne recrache : vers le batteur gauche, ou vers le droit. */
export const SPIT = [[-0.15, -1.2], [0.15, -1.2]];
/** Les trois cavaliers de la valse : le crâne, l'autel, les tambours (angles du bras). */
export const WALTZ = [2.8, 0.8, 1.8];
/** Où elle les envoie : la bouche, les offrandes, les tambours. */
export const GUESTS = [[X(-0.008), 0.709], [X(0.148), 0.766], [X(0.05), 1.04]];
export const CATRINA = { x: X(0.082), y: 0.662, r: 0.017, arm: 0.0375 };
/** L'autel : trois marches, et tout en haut l'autre monde. */
export const ALTAR = { x0: X(0.094), x1: X(0.2015), y: 0.768, steps: [[0.768, 0.036], [0.794, 0.06], [0.82, 0.084]] };
export const DECK = { x0: X(0.0615), x1: X(0.1985), y0: 0.82, y1: 1.032, z: 0.084 };
export const TOWER = { x: X(-0.145), y: 0.98, r: 0.0075 };
export const BUMPERS = [[X(-0.037), 1.028], [X(0.05), 1.04], [X(0.004), 1.11]];
/** Estrades des musiciens : [x de la face, y, sens]. */
export const BAND = [[0.0405, 0.5255, 1], [0.0405, 0.4745, 1], [0.5205, 0.5255, -1], [0.5205, 0.4745, -1]];
export const TROUS = ['crane'];
export const RAMPS = {
  petales: at([[-0.0935, 0.628, 0], [-0.0955, 0.7, 0.019], [-0.0965, 0.78, 0.0445], [-0.09, 0.86, 0.07], [-0.058, 0.925, 0.0875], [-0.012, 0.957, 0.0965], [0.035, 0.968, 0.097], [0.073, 0.966, 0.094]]),
  castillo: at([[-0.2055, 0.622, 0], [-0.211, 0.7, 0.016], [-0.2145, 0.79, 0.041], [-0.216, 0.88, 0.064], [-0.211, 0.97, 0.085], [-0.187, 1.03, 0.102], [-0.143, 1.052, 0.1135], [-0.098, 1.032, 0.12], [-0.077, 0.985, 0.1235], [-0.094, 0.932, 0.1235], [-0.14, 0.899, 0.121], [-0.183, 0.862, 0.1165], [-0.204, 0.8, 0.1085], [-0.209, 0.7, 0.0955], [-0.206, 0.58, 0.076], [-0.196, 0.47, 0.057], [-0.18, 0.385, 0.043], [-0.17, 0.345, 0.037], [-0.168, 0.318, 0.034]]),
};

export function build() {
  const p = new Plan();
  p.bottom();
  well(p, { ...FLEUR, depth: 0.03, scale: 0.085, top: 0.61 });
  const S = SKULL, A = ALTAR, D = DECK;

  // Couloir de droite : la calle qui fait le tour du cimetière.
  p.wall([X(0.2085), 0.699], [X(0.2085), 0.92]);
  p.arc(arcThrough([X(0.2085), 0.92], [X(0.1975), 1.02], [X(0.16), 1.095]));
  // Le long de la paroi, un aiguillage de bois mène au château de feu.
  p.wall([0.0405, 0.55], [X(-0.2338), 0.636]);
  // Au sommet de l'arche, un drapeau de tôle : la bille lancée, comme celle qui fait le tour, tombe dans les tambours.
  p.wall([0.1665, 1.1755], [0.1935, 1.137]);
  // À gauche, tout redescend dans l'allée, sous la rampe du château.
  p.wall([LEFT, 0.885], [X(-0.1785), 0.768], { h: 0.026 });
  p.wall([X(-0.1785), 0.768], [X(-0.1775), 0.636], { h: 0.026 });

  // Sous le pont : rien n'y entre, tout glisse vers l'allée.
  p.path([[S.x - 0.0535, 0.812], [X(-0.1225), 0.782], [X(-0.1212), 0.7]], { h: 0.026 });

  // Le crâne : la gorge, puis les joues et l'occiput.
  for (const s of [-1, 1]) p.wall([S.x + s * S.half, S.jaw + 0.006], [S.x + s * S.half, S.back + 0.003]);
  p.wall([S.x - S.half, S.back], [S.x + S.half, S.back], { kind: 'felt' });
  const cheek = [[0.0305, 0.72], [0.0495, 0.748], [0.054, 0.8], [0.044, 0.852], [0.0, 0.886]];
  for (const s of [-1, 1]) p.shell(cheek.map(([u, y]) => [S.x + s * u, y]), 0, 0.034, 'metal');
  const jaw = door(p, 'machoire', [S.x - S.half + 0.001, S.jaw], [S.x + S.half - 0.001, S.jaw], { closed: false, h: 0.032, material: 'target', voice: 'porte', time: 0.22 });
  p.makeHole({ name: 'crane', x: S.x, y: S.y, r: S.r, exit: { at: [S.x, S.jaw - 0.012], v: [...SPIT[0], 0] } });
  p.lid(S.x - 0.05, 0.768, S.x + 0.05, 0.86, 0.06);

  // L'autel : quatre offrandes au pied, les marches au-dessus, et le mur qui le ferme.
  p.bank('offrande', [A.x0 + 0.002, A.y - 0.004], [A.x1 - 0.002, A.y - 0.004], 4);
  p.path([[A.x0 - 0.003, A.y - 0.012], [A.x0 - 0.003, 1.0], [X(0.16), 1.095]]);
  p.wall([A.x0, A.y + 0.018], [X(0.2085), A.y + 0.018], { kind: 'felt' });
  p.wall([A.x1 + 0.0015, 0.698], [A.x1 + 0.0015, A.y + 0.016]);
  A.steps.slice(0, 2).forEach(([y, z], i) => p.decks.push({ x0: A.x0, x1: X(0.2085), y0: y, y1: A.steps[i + 1][0], z, lid: true }));
  p.shell([[A.x0, 0.795], [A.x1, 0.795]], 0.038, 0.058);
  p.shell([[A.x0, 0.821], [A.x1, 0.821]], 0.062, 0.082);

  // Offrandes posées aux deux bouts des marches : la bille descend entre elles.
  for (const u of [0.107, 0.171]) p.shell([[X(u), 0.7705], [X(u), 0.793]], 0.038, 0.056), p.shell([[X(u), 0.7955], [X(u), 0.819]], 0.062, 0.08);

  // L'autre monde : on y arrive par les pétales, on en redescend les marches de l'autel.
  const Z = { z: D.z, h: 0.026 };
  p.decks.push(D);
  p.wall([X(0.0665), 0.862], [X(0.0665), 0.934], Z);
  p.wall([X(0.0665), 0.934], [D.x0, 0.94], Z);
  p.wall([D.x0, 0.994], [D.x0, D.y1], Z);
  p.wall([X(0.1935), 0.862], [X(0.1935), 0.96], Z);
  p.wall([X(0.1935), 0.96], [D.x1, 0.97], Z);
  p.wall([D.x1, 0.97], [D.x1, D.y1], { ...Z, h: 0.034 });
  p.wall([D.x0, D.y1 - 0.003], [D.x1, D.y1 - 0.003], { ...Z, h: 0.05, kind: 'felt' });
  for (const side of [1, -1]) p.flipper({ pivot: [X(side > 0 ? 0.0775 : 0.1825), 0.854], side, name: side > 0 ? 'ciel-g' : 'ciel-d', rest: -28, up: 26, length: 0.0355, r0: 0.0085, r1: 0.0055, height: 0.02, z: D.z, inertia: 0.7e-4, power: 0.3, hold: 0.22, spring: 0.05 });
  [0.091, 0.13, 0.169].forEach((u, i) => p.target(`ancetre-${i + 1}`, [X(u - 0.0155), 1.021], [X(u + 0.0155), 1.021], { z: D.z }));

  p.post([X(0.205), 0.69], [A.x0 - 0.003, 0.751], [S.x - S.half, 0.7135], [S.x + S.half, 0.7135], [X(-0.063), 0.632], [X(-0.1235), 0.628]);
  // Le mât du château de feu.
  p.add(new Rod([TOWER.x, TOWER.y, 0], [TOWER.x, TOWER.y, 0.06], { r: TOWER.r }));
  for (const [x, y] of BUMPERS) p.bumper(x, y);

  // Les musiciens : deux de chaque côté, sur leur estrade. Chacun son mécanisme.
  const out = (x, s) => [x - s * 0.031, x];
  for (const s of [1, -1]) {
    const [wall, f] = out(s > 0 ? BAND[0][0] : BAND[2][0], s);
    p.shoulder([wall, 0.582], [f, 0.556], [wall, 0.551]);
    p.shoulder([wall, 0.424], [f + s * 0.0125, 0.41], [wall, 0.366]);
    p.wall([f, 0.556], [f, 0.5505]); p.wall([f, 0.5015], [f, 0.4985]); p.path([[f, 0.449], [f, 0.443], [f + s * 0.0125, 0.412]]);
  }
  BAND.forEach(([x, y, s], i) => {
    const t = p.target(`musicien-${i + 1}`, [x, y - s * 0.0232], [x, y + s * 0.0232]);
    t.band = i; t.material = 'felt'; // peau tendue : elle amortit, la bille ne repart pas droit entre les batteurs
  });

  p.track('petales', RAMPS.petales, { half: 0.0245, wireFrom: 1, roof: { from: 0.45, h: 0.036 } });
  p.track('castillo', RAMPS.castillo, { half: 0.0275, exitHalf: 0.0225, wireFrom: 0.235 });
  p.spinner('tourniquet', X(-0.151), 0.735, 0.027);
  p.sensor('allee', X(-0.151), 0.785, 0.03, 0.008);
  p.sensor('orbite-d', 0.5265, 0.86, 0.02, 0.008);
  p.on('petales-entree', 'petales', 0.06);
  p.on('petales', 'petales', 0.82);
  p.on('castillo-entree', 'castillo', 0.04);
  p.on('castillo', 'castillo', 0.25);

  p.engine = catrina(p);
  p.device((dt, w) => p.engine.tend(dt, w));
  p.places = { catrina: [CATRINA.x, CATRINA.y], musicien: [BAND[0][0] + 0.01, 0.51], ancetre: [X(0.13), 1.0], tourniquet: [X(-0.151), 0.735] };
  return Object.assign(p, { jaw });
}
/** La Catrina. Sa robe tourne et chasse la bille ; invitée au bal (`out`), elle la prend par la main, et un batteur la lâche. */
function catrina(p) {
  const C = CATRINA, s = p.add(new Wall([C.x, C.y], [C.x, C.y], { z1: 0.045, r: C.r, material: 'target', name: 'robe', moving: true, cool: 0 }));
  const M = {
    kind: 'catrina', at: [C.x, C.y], r: 0.04, out: false, rise: 0, ball: null, angle: 0, omega: 0.8, clock: 0, thrown: null, thrownAt: -9, asked: false, robe: s,
    tend(dt, world) {
      s.cool -= dt;
      this.rise = clamp(this.rise + ((this.out || this.ball ? 1 : -1) * dt) / 0.4, 0, 1);
      if (this.ball && (this.ball.held !== this || !world.balls.includes(this.ball))) this.ball = null;
      const want = this.ball ? 2.3 : 0.7;
      this.omega += (want - this.omega) * Math.min(1, dt * (this.ball ? 5 : 1.1));
      this.angle += this.omega * dt;
      if (this.ball || !this.out || this.rise < 1 || world.dead) return;
      for (const b of world.balls) if (onFloor(b) && Math.hypot(b.x - C.x, b.y - C.y) < 0.04 && world.time > (b.waltz ?? -9) + 1.2) {
        Object.assign(this, { ball: b, clock: 0, asked: false, angle: Math.atan2(b.y - C.y, b.x - C.x), from: [b.x, b.y] });
        b.held = this;
        return world.emit('mec', { name: 'valse', voice: 'corde', ball: b, x: b.x, y: b.y, strength: 1 });
      }
    },
    step(b, dt, world) {
      this.clock += dt;
      const k = Math.min(1, this.clock / 0.25), x = C.x + C.arm * Math.cos(this.angle), y = C.y + C.arm * Math.sin(this.angle);
      Object.assign(b, REST, { x: this.from[0] + (x - this.from[0]) * k, y: this.from[1] + (y - this.from[1]) * k, z: 0.0137 });
      // Un rien trop tôt ? Elle achève son geste.
      if ((this.asked && this.clock > 0.25 && !WALTZ.some((w) => this.late(w) > -0.32 && this.late(w) < 0)) || this.clock > 8.5) this.let(world);
    },
    late(w) { return Math.atan2(Math.sin(this.angle - w), Math.cos(this.angle - w)); },
    /** Elle ouvre la main : la bille part droit devant son bras. Vers le bas, elle la pose seulement. */
    let(world) {
      // Son bras montre un cavalier : la bille lui va droit, même lâchée un quart de seconde trop tard.
      const b = this.ball, k = WALTZ.findIndex((w) => this.late(w) >= 0 && this.late(w) < 0.62), a = k < 0 ? this.angle : Math.atan2(GUESTS[k][1] - b.y, GUESTS[k][0] - b.x), up = Math.sin(a) > -0.15, v = up ? 1.85 : 0.75;
      Object.assign(this, { ball: null, out: false, asked: false, thrown: b, thrownAt: world.time });
      Object.assign(b, { held: null, vx: v * Math.cos(a), vy: v * Math.sin(a), vz: 0, waltz: world.time });
      world.emit('mec', { name: 'lachee', voice: 'souffle', ball: b, x: b.x, y: b.y, strength: 0.8 });
    },
    press() { if (!this.ball) return false; this.asked = true; return true; },
    clear() { this.out = false; if (this.ball?.held === this) Object.assign(this.ball, { held: null, vy: -0.4 }); this.ball = null; },
  };
  // La robe qui tourne : elle ajoute son élan à celui de la bille.
  s.onHit = (b, c, hard, world) => {
    if (s.cool > 0 || hard < 0.12 || world.dead) return;
    s.cool = 0.2;
    const spin = 0.55 + 0.3 * Math.min(1, hard), vn = b.vx * c.nx + b.vy * c.ny, kick = Math.max(vn, 0.42);
    b.vx += (kick - vn) * c.nx - c.ny * spin;
    b.vy += (kick - vn) * c.ny + c.nx * spin;
    M.omega = Math.min(16, M.omega + 5 + 6 * hard);
    world.emit('mec', { name: 'robe', voice: 'souffle', ball: b, strength: hard, x: b.x, y: b.y });
  };
  return M;
}
export const opening = (t) => (t.jaw.closed = false);
