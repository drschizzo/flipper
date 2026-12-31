// Baba Yaga : une isba sur pattes de poule, qui se tourne, se dresse, s'assoit sur la bille et la couve, puis fait un pas
// jusqu'à son autre nid ; un mortier volant, qu'on dirige du batteur ; un bouleau qui plie, et lance la bille au cran où on
// le lâche ; un four ; un vol d'oies-cygnes dont le rail fait le tour du ciel ; une palissade de crânes aux yeux allumés.
import { Rod, Wall } from '../../physics/shapes.js';
import { AXIS, LEFT, X, arcThrough, at } from '../../kit/cabinet.js';
import { well } from '../../kit/hatch.js';
import { REST, door, onFloor } from '../../kit/mecas.js';
import { Plan } from '../../kit/plan.js';
import { Track } from '../../physics/track.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, k) => a + (b - a) * k, soft = (k) => k * k * (3 - 2 * k);
/** Le miroir d'eau, au milieu : dans la descente, il s'ouvre. */
export const MARE = { x: AXIS, y: 0.415, r: 0.05 };
/** Les deux nids de l'isba. `half` : demi-largeur du passage ; `front`, `back` : du seuil au fond. */
export const NIDS = [{ u: -0.0415, x: X(-0.0415) }, { u: 0.0385, x: X(0.0385) }];
export const NID = { y: 0.768, r: 0.0205, half: 0.0325, front: 0.734, back: 0.803 };
/** Le rideau de branches : sa hauteur, le long des deux nids. */
export const RIDEAU = (u) => 0.822 + (u + 0.0755) * 0.27;
/** Où l'isba recrache, par nid : tantôt vers un batteur, tantôt vers l'autre. */
export const SPIT = [[[-0.06, -1.2], [0.28, -1.2]], [[0.05, -1.2], [-0.28, -1.2]]];
export const FOUR = { u: 0.171, x: X(0.171), y: 0.712, r: 0.0205, half: 0.0265, front: 0.68, back: 0.738 };
export const BOUEES = [[X(-0.045), 1.02], [X(0.062), 1.012], [X(0.012), 1.077]];
/** La grosse amanite, contre le flanc gauche. */
export const AMANITE = [0.0345, 0.502];
export const PALIS = { x: 0.5215, ys: [0.5365, 0.5, 0.4635], half: 0.0158 };
/** Le bouleau : son pied, et le bout de sa cime quand il ploie. */
export const BOULEAU = { root: [X(-0.1495), 0.79], at: [X(-0.112), 0.662], r: 0.0235, dwell: 0.62, flight: 0.8 };
export const TROUS = ['nid-a', 'four'];
export const RAMPS = {
  oies: at([[-0.183, 0.626, 0], [-0.1865, 0.7, 0.0125], [-0.188, 0.79, 0.0275], [-0.186, 0.89, 0.0415], [-0.172, 0.98, 0.0525], [-0.135, 1.06, 0.0605], [-0.075, 1.114, 0.0648], [0, 1.137, 0.0662], [0.08, 1.119, 0.0662], [0.145, 1.068, 0.0658], [0.186, 0.99, 0.0648], [0.206, 0.89, 0.0632], [0.2135, 0.78, 0.0605], [0.216, 0.66, 0.0565], [0.217, 0.54, 0.051], [0.216, 0.43, 0.0442], [0.2135, 0.36, 0.038], [0.2125, 0.318, 0.034]]),
  mortier: at([[0.104, 0.626, 0], [0.1055, 0.7, 0.0145], [0.105, 0.78, 0.033], [0.0945, 0.852, 0.05], [0.066, 0.905, 0.064], [0.018, 0.93, 0.0755], [-0.03, 0.934, 0.0835], [-0.066, 0.93, 0.0855]]),
};
/** Le quai du mortier, au bout du pont ; puis ses trois routes. */
export const DOCK = [X(-0.084), 0.929, 0.086];
export const SOUCHE = { x: X(-0.09), y: 0.929, r: 0.0155 };
const START = [[-0.084, 0.929, 0.086], [-0.092, 0.905, 0.114], [-0.075, 0.862, 0.142], [-0.03, 0.838, 0.152], [0.012, 0.835, 0.154]];
export const VOLS = [
  at([...START, [-0.05, 0.775, 0.152], [-0.135, 0.68, 0.14], [-0.182, 0.56, 0.112], [-0.186, 0.45, 0.078], [-0.172, 0.375, 0.046], [-0.168, 0.335, 0.012]]),
  at([...START, [0.075, 0.775, 0.152], [0.13, 0.68, 0.14], [0.155, 0.56, 0.112], [0.16, 0.45, 0.076], [0.165, 0.375, 0.044], [0.168, 0.335, 0.012]]),
  at([...START, [0.05, 0.87, 0.15], [0.05, 0.94, 0.142], [0.025, 1.0, 0.125], [0.01, 1.045, 0.09], [0.008, 1.05, 0.062]]),
];

export function build() {
  const p = new Plan();
  p.bottom();
  well(p, { ...MARE, depth: 0.03, scale: 0.085, top: 0.61 });
  const N = NID, F = FOUR;

  // Les deux sentiers, le long des flancs.
  p.wall([X(0.2105), 0.699], [X(0.2105), 0.92]);
  p.arc(arcThrough([X(0.2105), 0.92], [X(0.1985), 1.02], [X(0.16), 1.095]));
  p.wall([X(-0.2215), 0.664], [X(-0.2215), 0.93], { h: 0.026 });
  // Au sommet, une souche : la bille lancée, comme celle qui fait le tour, tombe dans la clairière.
  p.wall([0.1665, 1.1755], [0.1935, 1.137]);

  // Les nids : trois rangs de troncs, le passage entre eux.
  const uL = -0.0755, uR = 0.0725, sides = [uL, -0.0015, uR];
  sides.forEach((u, i) => p.shell([[X(u), N.front + 0.004], [X(u), RIDEAU(u) - (i ? 0.002 : 0)]], 0, 0.034, 'wood'));
  // Rideau de branches, en pente : on entre dans la clairière, on n'en ressort pas par là ; la bille y glisse vers le fuseau.
  { const a = [X(uR + 0.004), RIDEAU(uR + 0.004)], b = [X(uL), RIDEAU(uL)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); p.add(new Wall(b, a, { z1: 0.034, r: 0.001, oneWay: [-(a[1] - b[1]) / l, (a[0] - b[0]) / l], name: 'branches' })); }
  const huts = NIDS.map(({ x }, i) => {
    const k = 'ab'[i], a = [x - N.half + 0.002, 0], b = [x + N.half - 0.002, 0], line = (y) => [[a[0], y], [b[0], y]];
    const seuil = door(p, 'seuil', ...line(N.front), { closed: true, h: 0.036, material: 'target', voice: 'pierre', time: 0.2 });
    const dos = p.add(new Wall(...line(N.back), { z1: 0.036, r: 0.0015, material: 'felt', moving: true }));
    const hole = p.makeHole({ name: `nid-${k}`, x, y: N.y, r: N.r, exit: { at: [x, N.front - 0.014], v: [...SPIT[i][0], 0] } });
    return { seuil, dos, hole, x };
  });
  // Le pont du mortier, côté clairière : tout glisse vers le fuseau ou vers le sentier.
  p.path([[X(uR), N.back + 0.004], [X(uR + 0.004), 0.866], [X(0.15), 0.9], [X(0.2105), 0.925]], { h: 0.026 });
  p.lid(X(0.14), 0.742, X(0.2105), 0.9, 0.036);

  // Le fuseau : une allée, un tourniquet, entre l'envol des oies et l'isba.
  p.wall([X(-0.1495), 0.668], [X(-0.1495), 0.84], { h: 0.026 });
  p.wall([X(-0.1495), 0.84], [X(-0.2215), 0.93], { h: 0.026 });
  p.spinner('fuseau', X(-0.1125), 0.735, 0.029);
  p.sensor('fuseau-allee', X(-0.1125), 0.79, 0.03, 0.008);
  p.sensor('sentier', 0.0335, 0.86, 0.02, 0.008);
  p.sensor('orbite-d', 0.5265, 0.86, 0.02, 0.008);
  for (const [i, h] of huts.entries()) p.sensor(`clairiere-${i}`, h.x, [0.816, 0.834][i], 0.03, 0.007);

  // Le four : une gueule de briques.
  for (const s of [-1, 1]) p.wall([F.x + s * F.half, F.front], [F.x + s * F.half, F.back + 0.002]);
  p.wall([F.x - F.half, F.back], [F.x + F.half, F.back], { kind: 'felt' });
  p.makeHole({ name: 'four', x: F.x, y: F.y, r: F.r, exit: { at: [F.x, F.front - 0.012], v: [-0.35, -1.15, 0] } });

  // La souche où attend le mortier.
  p.add(new Wall([SOUCHE.x, SOUCHE.y], [SOUCHE.x, SOUCHE.y], { z1: 0.079, r: SOUCHE.r, material: 'wood' }));

  // Flanc gauche : la grosse amanite dans son creux ; flanc droit : la palissade.
  for (const [x, y] of BOUEES) p.bumper(x, y);
  p.bumper(...AMANITE, { kick: 1.05 });
  const f = PALIS.x, wall = f + 0.031;
  p.shoulder([wall, 0.588], [f, 0.561], [wall, 0.556]);
  p.shoulder([wall, 0.424], [f - 0.012, 0.4105], [wall, 0.37]);
  p.shoulder([LEFT, 0.43], [0.034, 0.406], [LEFT, 0.37]);
  p.wall([f, 0.561], [f, 0.5535]); p.path([[f, 0.4465], [f, 0.441], [f - 0.012, 0.4125]]);
  PALIS.ys.forEach((y, i) => { p.target(`crane-${i + 1}`, [f, y + PALIS.half], [f, y - PALIS.half]).material = 'felt'; });

  p.post([X(0.2065), 0.69], [X(-0.2215), 0.658], [X(-0.1495), 0.662], [X(0.0745), 0.632], ...sides.map((u) => [X(u), N.front]));
  p.track('oies', RAMPS.oies, { half: 0.0265, exitHalf: 0.021, wireFrom: 0.2 });
  p.track('mortier', RAMPS.mortier, { half: 0.0237, wireFrom: 1, roof: { from: 0.45, h: 0.036 } });
  p.on('oies-entree', 'oies', 0.05); p.on('oies', 'oies', 0.42);
  p.on('mortier-entree', 'mortier', 0.06); p.on('mortier', 'mortier', 0.84);

  p.isba = isba(huts);
  p.device((dt, w) => p.isba.tend(dt, w));
  p.mortar = mortar();
  p.device((dt, w) => p.mortar.tend(dt, w));
  p.engine = birch(p);
  p.device((dt, w) => p.engine.tend(dt, w));
  p.places = { isba: [X(0), 0.75], clairiere: [X(0), 0.87], tourniquet: [X(-0.1125), 0.735], bouleau: BOULEAU.at, crane: [f - 0.01, 0.5], fuseau: [X(-0.1125), 0.735] };
  return p;
}

/** L'isba. `side` : le nid qu'elle occupe ; `face` 0 (dos) … 1 (de face) ; `up` 0 (assise) … 1 (dressée) ; `walk` : le pas en cours. */
function isba(huts) {
  const H = {
    side: 0, want: false, face: 0, up: 0, walk: 1, brood: false, from: 0, huts,
    get x() { const k = soft(this.walk); return mix(huts[this.from].x, huts[this.side].x, k); },
    get hut() { return huts[this.side]; },
    /** Un pas, jusqu'à l'autre nid ; elle attend que la place soit libre. */
    go() { if (this.walk < 1 || this.moving) return; this.moving = true; },
    tend(dt, world) {
      const open = this.want && !this.brood && this.walk >= 1 && !this.moving;
      this.face = clamp(this.face + ((this.want ? 1 : -1) * dt) / 0.45, 0, 1);
      this.up = clamp(this.up + ((open || this.walk < 1 ? 1 : -1) * dt) / 0.28, 0, 1);
      if (this.walk < 1) {
        this.walk = Math.min(1, this.walk + dt / 0.95);
        if (this.walk === 1) world.emit('mec', { name: 'pas', voice: 'pierre', x: this.x, y: NID.y, strength: 1 });
      } else if (this.moving && !this.hut.hole.balls.length) {
        const to = 1 - this.side, X0 = huts[to].x, busy = huts[to].hole.balls.length || world.balls.some((b) => !b.held && b.z < 0.05 && Math.abs(b.x - X0) < 0.045 && b.y > NID.front - 0.02 && b.y < NID.back + 0.02);
        if (!busy) Object.assign(this, { moving: false, from: this.side, side: to, walk: 0 }), world.emit('mec', { name: 'depart', voice: 'porte', x: this.x, y: NID.y, strength: 0.6 });
      }
      huts.forEach((h, i) => {
        const here = i === this.side, set = here && this.walk > 0.8;
        h.dos.on = here && (this.walk > 0.8); // le fond du nid : son derrière
        h.seuil.closed = set ? !(open && this.face > 0.7) : false;
        h.hole.open = set && open && h.seuil.rise < 0.5;
        // Le nid vide : une bille qui s'y endormirait se fait repousser par la paille.
        if (!here && this.walk >= 1) for (const b of world.balls) if (onFloor(b) && Math.hypot(b.x - h.x, b.y - NID.y) < 0.012 && b.speed < 0.05) { b.held = h.hole; h.hole.catch(b, world); }
        // Une bille passait là quand elle s'est posée : la voilà assise dessus.
        if (set && !h.hole.open && this.walk >= 1) for (const b of world.balls) if (onFloor(b) && Math.abs(b.x - h.x) < NID.half && b.y > NID.front + 0.008 && b.y < NID.back) { b.held = h.hole; h.hole.catch(b, world); }
      });
    },
  };
  return H;
}

/** Le mortier : il attend au bout du pont, prend la bille, s'envole ; un batteur choisit où il la rend. */
function mortar() {
  const paths = VOLS.map((r) => new Track('mortier-vol', r, { wireFrom: 1 }));
  return {
    kind: 'mortier', paths, route: 2, ball: null, s: 0, clock: 0, home: true, picked: false, fork: 0.215,
    at(s = this.s) { const p = paths[this.route], f = clamp(s, 0, 1) * (p.n - 1), i = Math.min(p.n - 2, Math.floor(f)), a = p.point(i), b = p.point(i + 1); return a.map((v, k) => v + (b[k] - v) * (f - i)); },
    /** Un appui, dès l'embarquement : gauche ou droite. Le premier compte. */
    press(right) { if (!this.ball || this.s > this.limit(2)) return false; this.next = right ? 1 : 0; this.picked = true; return true; },
    limit(r) { return (this.fork * paths[0].length) / paths[r].length; },
    tend(dt, world) {
      if (this.ball && (this.ball.held !== this || !world.balls.includes(this.ball))) this.ball = null;
      if (this.ball) return;
      if (!this.home) { this.s = Math.max(0, this.s - dt / 1.1); if (!this.s) { this.home = true; this.route = 2; } return; }
      if (world.dead) return;
      for (const b of world.balls) if (!b.held && b.z > 0.08 && Math.hypot(b.x - DOCK[0], b.y - DOCK[1]) < 0.024) {
        Object.assign(this, { ball: b, clock: 0.35, s: 0, home: false, route: 2, next: 2, picked: false, from: [b.x, b.y, b.z - 0.0135] });
        b.held = this; b.track = null;
        return world.emit('mec', { name: 'embarque', voice: 'pierre', ball: b, x: b.x, y: b.y, strength: 1 });
      }
    },
    step(b, dt, world) {
      const k = clamp(1 - this.clock / 0.35, 0, 1);
      if (this.clock > 0) this.clock -= dt;
      else {
        const near = this.s < this.limit(this.route);
        this.s = Math.min(1, this.s + (dt * (near && this.route === 2 ? 0.115 : 0.4)) / paths[this.route].length);
        // À la fourche, il vire.
        if (this.route === 2 && this.next !== 2 && this.s >= this.limit(2) - 0.012) { this.s = (this.s * paths[2].length) / paths[this.next].length; this.route = this.next; world.emit('mec', { name: 'vire', voice: 'souffle', ball: b, x: b.x, y: b.y, strength: 0.8 }); }
      }
      const p = this.at();
      Object.assign(b, REST, { x: mix(this.from[0], p[0], k), y: mix(this.from[1], p[1], k), z: mix(this.from[2], p[2], k) + 0.0137 });
      if (this.s < 1) return;
      Object.assign(b, { held: null, vx: [0, 0, 0.05][this.route], vy: [-0.4, -0.4, 0.1][this.route], vz: 0 });
      this.ball = null;
      world.emit('mec', { name: 'mortier-pose', voice: 'pierre', ball: b, route: this.route, picked: this.picked, x: b.x, y: b.y, strength: 0.7 });
    },
  };
}

/** Le bouleau. Réveillé (`out`), il ploie jusqu'au sol ; la bille prise dans sa cime, il se tend cran par cran, et un batteur le lâche. */
export const CRANS = ['clairiere', 'mortier', 'oies'];
function birch(p) {
  const oies = p.ramps.oies, land = (k) => { const i = Math.round(k * (oies.n - 1)), a = oies.point(i), b = oies.point(i + 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { to: [a[0], a[1], a[2] + 0.016], v: [((b[0] - a[0]) / l) * 0.7, ((b[1] - a[1]) / l) * 0.7] }; };
  const LAND = [{ to: [X(0.01), 1.05, 0.02], v: [0.1, 0.3] }, { to: [DOCK[0] + 0.014, DOCK[1], DOCK[2] + 0.018], v: [-0.2, 0] }, land(0.46)];
  const M = {
    kind: 'bouleau', at: BOULEAU.at, r: BOULEAU.r, out: false, rise: 0, ball: null, clock: 0, notch: 0, asked: false, fly: 0, whip: 9, thrown: null, thrownAt: -9, land: LAND,
    tend(dt, world) {
      this.whip += dt;
      const bent = this.out || (this.ball && !this.fly);
      this.rise = clamp(this.rise + ((bent ? 1 : -1) * dt) / (bent ? 0.7 : 0.16), 0, 1);
      if (this.ball && (this.ball.held !== this || !world.balls.includes(this.ball))) Object.assign(this, { ball: null, fly: 0 });
      if (this.ball || !this.out || this.rise < 1 || world.dead) return;
      for (const b of world.balls) if (onFloor(b) && Math.hypot(b.x - this.at[0], b.y - this.at[1]) < this.r && world.time > (b.sprung ?? -9) + 1.4) {
        Object.assign(this, { ball: b, clock: 0, notch: 0, asked: false, fly: 0, from: [b.x, b.y] });
        b.held = this;
        return world.emit('mec', { name: 'cime', voice: 'corde', ball: b, x: b.x, y: b.y, strength: 1 });
      }
    },
    /** Où est la cime, au cran courant : plus il est tendu, plus elle recule et descend. */
    step(b, dt, world) {
      this.clock += dt;
      if (this.fly) {
        this.fly = Math.min(1, this.fly + dt / BOULEAU.flight);
        const k = this.fly, L = LAND[this.notch], a = this.from;
        Object.assign(b, REST, { x: mix(a[0], L.to[0], k), y: mix(a[1], L.to[1], k), z: mix(0.02, L.to[2], k) + 0.62 * k * (1 - k) * (this.notch ? 0.62 : 0.5) });
        if (k < 1) return;
        Object.assign(b, { held: null, vx: L.v[0], vy: L.v[1], vz: 0, sprung: world.time });
        Object.assign(this, { ball: null, fly: 0, thrown: b, thrownAt: world.time });
        return world.emit('mec', { name: 'atterrit', voice: 'pierre', ball: b, notch: this.notch, x: b.x, y: b.y, strength: 0.6 });
      }
      const n = Math.floor(this.clock / BOULEAU.dwell) % 4, notch = [0, 1, 2, 1][n];
      if (this.asked && this.clock > 0.2) {
        Object.assign(this, { fly: 1e-6, out: false, whip: 0, from: [b.x, b.y] });
        return world.emit('mec', { name: 'fouette', voice: 'corde', ball: b, notch: this.notch, x: b.x, y: b.y, strength: 1 });
      }
      if (notch !== this.notch) { this.notch = notch; world.emit('mec', { name: 'cran', voice: 'verrou', notch, x: b.x, y: b.y, strength: 0.4 }); }
      const k = Math.min(1, this.clock / 0.2), g = this.at;
      Object.assign(b, REST, { x: mix(this.from[0], g[0], k), y: mix(this.from[1], g[1] - 0.006 * this.notch, k), z: 0.02 });
      if (this.clock > 9) this.asked = true;
    },
    press() { if (!this.ball || this.fly) return false; this.asked = true; return true; },
    clear() { this.out = false; if (this.ball?.held === this) Object.assign(this.ball, { held: null, vy: -0.4 }); Object.assign(this, { ball: null, fly: 0 }); },
  };
  return M;
}
void Rod;
export const opening = (t) => { t.isba.want = true; };
