// Plan d'une table : chaque appel pose la forme physique et note ce qu'il faut dessiner. L'image et la lumière sont
// construites depuis ce même objet : rien ne peut être vu sans être touché, ni touché sans être vu.
import { Arc, Flipper, Plunger, Rod, Wall } from '../physics/shapes.js';
import { Hole, Spinner, dropTarget } from '../physics/devices.js';
import { Track } from '../physics/track.js';
import { ARCH, AXIS, H, LANE, LEFT, W, X, mirror } from './cabinet.js';

export const SLING = [[X(-0.141), 0.34], [X(-0.141), 0.25], [X(-0.092), 0.2155]];
export const GUIDE = [[0.0445, 0.335], [0.0445, 0.2469], [X(-0.1035), 0.1707]];
export const SPLIT = [[X(-0.1905), 0.264], [X(-0.1905), 0.33]]; // sépare les deux couloirs de retour
export const BUMPER_R = 0.0235;
const timers = (s, span) => (s.step = (dt) => ((s.cool -= dt), (s.fire = Math.max(0, s.fire - dt / span))));

export class Plan {
  constructor() {
    Object.assign(this, { width: W, height: H, slope: 6.5, shapes: [], tracks: [], ramps: {}, sensors: [], flippers: [], slings: [], bumpers: [], targets: [], drops: [], holes: [], hole: {}, magnets: [], discs: [], decks: [], spinners: [], under: null });
    // À dessiner :
    Object.assign(this, { rails: [], arcs: [], shoulders: [], posts: [], covers: [], slingShapes: [], cutouts: [] });
  }
  add(shape) {
    this.shapes.push(shape);
    return shape;
  }
  /** Paroi droite. kind : steel, side (flanc du meuble), lane (bois), felt (fond garni, arrête la bille), none (invisible). */
  wall(a, b, { kind = 'steel', r, h = 0.034, z = 0, ...extra } = {}) {
    this.rails.push({ a, b, kind, r, h, z });
    return this.add(new Wall(a, b, { z0: z, z1: z + (kind === 'side' ? 0.25 : h), r: r ?? 0.001, material: { side: 'wood', lane: 'wood', felt: 'felt' }[kind] ?? 'metal', ...extra }));
  }
  /** Suite de parois. */
  path(points, o) {
    for (let i = 1; i < points.length; i++) this.wall(points[i - 1], points[i], o);
  }
  arc({ center, radius, a0, a1 }, { kind = 'steel', h = 0.034, z = 0 } = {}) {
    this.arcs.push({ center, radius, a0, a1, kind, h, z });
    return this.add(new Arc(center, radius, a0, a1, { z0: z, z1: z + (kind === 'arch' ? 0.25 : h) }));
  }
  /** Coin de bois en saillie sur une paroi. */
  shoulder(a, b, c) {
    this.shoulders.push([a, b, c]);
    for (const [p, q] of [[a, b], [b, c]]) this.add(new Wall(p, q, { z1: 0.03 }));
  }
  post(...points) {
    for (const [x, y] of points) {
      this.posts.push([x, y]);
      this.add(new Rod([x, y, 0], [x, y, 0.03], { r: 0.0048 }));
    }
  }
  /** Colonne qui porte un rail jusqu'à la hauteur `top` : la bille bute dessus comme sur un poteau. */
  stand(x, y, top) {
    this.posts.push([x, y, top]);
    this.add(new Rod([x, y, 0], [x, y, 0.03], { r: 0.0048 }));
  }
  /** Plaque imprimée au-dessus d'une poche fermée. */
  cover(outline, screws) {
    this.covers.push({ outline, screws });
  }

  /** Toit d'une poche fermée : une bille tombée d'un rail y roule et revient au jeu. */
  /** Murs d'une maisonnette dessinée ailleurs : la bille cogne dessus au lieu de la traverser. */
  shell(points, z0, z1, material = 'wood') {
    for (let i = 1; i < points.length; i++) this.add(new Wall(points[i - 1], points[i], { z0, z1, r: 0.001, material }));
  }
  lid(x0, y0, x1, y1, z = 0.036) {
    this.decks.push({ x0, y0, x1, y1, z, lid: true });
  }

  /** Flancs, arche, couloir de lancement, contre-pentes, couloirs de retour et batteurs : le bas de table commun. */
  bottom() {
    this.wall([LEFT, 0], [LEFT, ARCH.y], { kind: 'side' });
    this.wall([LANE.right, 0], [LANE.right, ARCH.y], { kind: 'side' });
    this.wall([LANE.wall, 0], [LANE.wall, LANE.top], { kind: 'lane', r: 0.0025 });
    this.arc({ center: [ARCH.x, ARCH.y], radius: ARCH.r, a0: 0, a1: Math.PI }, { kind: 'arch', h: 0.046 });
    for (const m of [(p) => p, ([x, y]) => [mirror(x), y]]) {
      this.wall(m(GUIDE[0]), m(GUIDE[1]));
      this.wall(m(GUIDE[1]), m(GUIDE[2]));
      this.wall(m(SPLIT[0]), m(SPLIT[1]), { r: 0.0015 });
      this.post(m([0.0445, 0.341]), m([X(-0.1905), 0.336]));
    }
    for (const side of [1, -1]) this.sling(side);
    this.flipper({ pivot: [X(-0.0915), 0.15], side: 1, name: 'batteur-g' });
    this.flipper({ pivot: [X(0.0915), 0.15], side: -1, name: 'batteur-d' });
    this.plunger = new Plunger({ x: LANE.x, y: LANE.rest - 0.0205, speed: 3.15 });
    // Portillon du couloir : on en sort, on n'y revient pas.
    this.add(new Wall([LANE.wall, LANE.top], [LANE.right, LANE.top + 0.018], { z1: 0.034, r: 0.001, oneWay: [-0.42, 0.907], name: 'portillon' }));
    this.add(new Wall([LANE.wall, 0.045], [LANE.right, 0.045], { z1: 0.034 }));
    this.sensor('couloir', LANE.x, 0.09, 0.016, 0.03);
    this.sensor('exterieur-g', 0.027, 0.27, 0.016, 0.008);
    this.sensor('exterieur-d', mirror(0.027), 0.27, 0.016, 0.008);
    for (const [n, u] of [['g2', -0.2125], ['g', -0.168], ['d', 0.168], ['d2', 0.2125]]) this.sensor(`retour-${n}`, X(u), 0.3, 0.018, 0.008);
  }
  flipper(def) {
    const f = new Flipper(def);
    this.flippers.push(f);
    return f;
  }
  /** Contre-pente : un triangle d'élastiques, dont la face vers les batteurs frappe la bille. */
  sling(side) {
    const P = SLING.map(([x, y]) => [side > 0 ? x : mirror(x), y, 0.0135]);
    this.slingShapes.push({ side, points: P });
    this.add(new Rod(P[0], P[1], { r: 0.0052 }));
    this.add(new Rod(P[1], P[2], { r: 0.0052 }));
    const face = this.add(new Rod(P[0], P[2], { r: 0.0052, name: side > 0 ? 'sling-g' : 'sling-d', cool: 0, fire: 0 }));
    timers(face, 0.09);
    face.onHit = (b, c, hard, world) => {
      if (world.dead || face.cool > 0 || hard < 0.22 || c.t < 0.12 || c.t > 0.88) return;
      face.cool = 0.12;
      face.fire = 1;
      const kick = 1.55 * (0.75 + 0.25 * Math.sin(Math.PI * c.t));
      const vn = b.vx * c.nx + b.vy * c.ny;
      b.vx += (kick - vn) * c.nx;
      b.vy += (kick - vn) * c.ny;
      world.emit('sling', { name: face.name, shape: face, strength: kick, x: b.x, y: b.y });
    };
    this.slings.push(face);
  }
  bumper(x, y, { z = 0, r = BUMPER_R, kick: power = 1.35 } = {}) {
    const i = this.bumpers.length;
    const s = this.add(new Wall([x, y], [x, y], { z0: z, z1: z + 0.035, r, material: 'plastic', name: `bouee-${i + 1}`, cool: 0, fire: 0, index: i, z }));
    timers(s, 0.11);
    s.onHit = (b, c, hard, world) => {
      if (world.dead || s.cool > 0) return;
      s.cool = 0.06;
      s.fire = 1;
      const vn = b.vx * c.nx + b.vy * c.ny;
      const kick = Math.max(vn, power + 0.25 * Math.min(1, hard));
      b.vx += (kick - vn) * c.nx;
      b.vy += (kick - vn) * c.ny;
      world.emit('bumper', { name: s.name, shape: s, strength: kick, x: b.x, y: b.y });
    };
    this.bumpers.push(s);
    return s;
  }
  /** Cible à ressort. Le côté jouable est à droite de a → b vu d'en haut… la face est dessinée vers les batteurs. */
  target(name, a, b, { z = 0, ...look } = {}) {
    const s = this.add(new Wall(a, b, { z0: z + 0.003, z1: z + 0.03, r: 0.0015, material: 'target', name, cool: 0, fire: 0, a, b, look }));
    timers(s, 0.12);
    s.onHit = (ball, c, hard, world) => {
      if (s.cool > 0 || hard < 0.12) return;
      s.cool = 0.15;
      s.fire = 1;
      world.emit('target', { name, shape: s, strength: hard, ball, x: ball.x, y: ball.y });
    };
    this.targets.push(s);
    return s;
  }
  /** Rangée de cibles tombantes ; `n` cibles de a à b, nommées `nom-1`… */
  bank(name, a, b, n, { z = 0, gap = 0.004, ...look } = {}) {
    const row = Array.from({ length: n }, (_, i) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = (l + gap) / n;
      const q = (t) => [a[0] + ((b[0] - a[0]) * t) / l, a[1] + ((b[1] - a[1]) * t) / l];
      const [p0, p1] = [q(i * w), q(i * w + w - gap)];
      return this.add(dropTarget(p0, p1, { name: `${name}-${i + 1}`, z, a: p0, b: p1, bank: name, index: i, look, base: z }));
    });
    this.drops.push(...row);
    return row;
  }
  makeHole({ name, hidden = false, ...o }) {
    const h = new Hole({ name, hidden, ...o });
    h.hidden = hidden;
    this.hole[name] = h;
    if (!hidden) this.holes.push(h);
    return h;
  }
  magnet(name, x, y) {
    const m = { name, x, y, power: 0 };
    this.magnets.push(m);
    return m;
  }
  spinner(name, x, y, half = 0.023) {
    const s = new Spinner({ name, x, y, half });
    this.spinners.push(s);
    this.device((dt, world) => s.step(dt, world));
    return s;
  }
  /** Bille captive entre deux poteaux ; `back` : cible du fond. */
  captive(x, y, back, { half = 0.0163, name = 'fond-captif' } = {}) {
    this.captiveAt = { x, y, back };
    for (const s of [1, -1]) {
      this.wall([x + s * half, y + 0.008], [x + s * half, back + 0.003]);
      this.post([x + s * 0.0152, y]);
    }
    this.target(name, [x - 0.013, back], [x + 0.013, back]);
  }
  track(name, points, o) {
    const t = new Track(name, points, o);
    this.tracks.push(t);
    this.ramps[name] = t;
    return t;
  }
  sensor(name, x, y, hx, hy, more) {
    this.sensors.push({ name, x, y, hx, hy, ...more });
  }
  on(name, track, at) {
    this.sensors.push({ name, track: this.ramps[track], at });
  }
  /** Mécanisme sans forme : appelé à chaque pas. */
  device(step) {
    this.shapes.push({ on: false, box: [0, 0, 0, 0], step, query: () => false });
  }
}
void AXIS;
