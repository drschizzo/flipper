// Les Mille et Une Nuits : à gauche la montagne, sa caverne, le nid du Roc et le tapis qui attend au sommet ; au centre la
// lampe ; à droite le souk aux jarres, et la route de la soie qui se noue au-dessus d'un astrolabe tournant.
import { Mover, Wall } from '../../physics/shapes.js';
import { AXIS, LEFT, RIGHT, X, at } from '../../kit/cabinet.js';
import { Plan } from '../../kit/plan.js';
import { well } from '../../kit/hatch.js';
import { REST, Rotor, onFloor } from '../../kit/mecas.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), soft = (t) => t * t * (3 - 2 * t);
/** Le bassin du jardin : dans la descente, il s'ouvre. */
export const BASIN = { x: AXIS, y: 0.415, r: 0.0505 };
export const EGG = { x: X(-0.198), y: 0.642, back: 0.728 };
export const CAVE = { x: X(-0.143), y: 0.78, r: 0.0205, half: 0.0335, front: 0.752, back: 0.828 };
/** La meule qui ferme la caverne : elle roule vers la gauche, d'un tiers par syllabe. */
export const STONE = { y: 0.7545, r: 0.0315, way: 0.054 };
export const LAMP = { x: X(0.0125), y: 0.764, r: 0.0205, half: 0.0295, front: 0.711, back: 0.792 };
export const DOCK = { x: X(-0.178), y: 0.893, z: 0.109 };
export const ASTRO = { x: X(0.062), y: 1.0, r: 0.043 };
export const HORSE = { x: X(-0.112), y: 1.045, length: 0.033 };
export const JARS = [[X(0.19), 0.692], [X(0.1685), 0.79], [X(0.19), 0.887]];
export const SYLLABLES = [[[LEFT + 0.0165, 0.4925], [LEFT + 0.0165, 0.5275]], [[X(-0.0455), 0.689], [X(-0.0175), 0.689]], [[RIGHT - 0.0165, 0.4925], [RIGHT - 0.0165, 0.5275]]];
export const TROUS = ['lampe', 'caverne'];

export const RAMPS = {
  tapis: at([[-0.0735, 0.662, 0], [-0.075, 0.72, 0.0165], [-0.0785, 0.785, 0.0475], [-0.089, 0.85, 0.08], [-0.114, 0.887, 0.0985], [-0.146, 0.897, 0.107], [-0.178, 0.893, 0.109]]),
  route: at([[0.0752, 0.628, 0], [0.0765, 0.7, 0.0175], [0.0835, 0.78, 0.05], [0.107, 0.86, 0.079], [0.129, 0.935, 0.102], [0.124, 1.012, 0.125], [0.083, 1.066, 0.142], [0.03, 1.06, 0.156], [-0.007, 1.01, 0.1625], [0.005, 0.946, 0.162], [0.056, 0.91, 0.1605], [0.122, 0.902, 0.1575], [0.185, 0.893, 0.149], [0.229, 0.854, 0.135], [0.2485, 0.785, 0.117], [0.251, 0.685, 0.097], [0.247, 0.58, 0.077], [0.23, 0.47, 0.058], [0.197, 0.39, 0.045], [0.173, 0.345, 0.037], [0.168, 0.318, 0.034]]),
  ruisseau: at([[-0.143, 0.79, 0.09], [-0.172, 0.765, 0.0865], [-0.212, 0.72, 0.079], [-0.238, 0.65, 0.07], [-0.246, 0.565, 0.0615], [-0.231, 0.472, 0.0525], [-0.198, 0.392, 0.044], [-0.173, 0.345, 0.037], [-0.168, 0.318, 0.034]]),
};
export const FLIGHT = { time: 5, wide: 0.15, reach: 0.04, gates: [0.79, 0.655, 0.52], end: 0.335 };

export function build() {
  const p = new Plan();
  p.bottom();
  well(p, { ...BASIN, depth: 0.03, scale: 0.086, top: 0.61 });

  // La montagne : le nid, la caverne, et la pente qui ramène tout au souk.
  p.wall([X(-0.222), 0.69], [X(-0.222), 0.945]);
  p.wall([X(-0.222), 0.945], [X(0.0435), 0.866], { h: 0.024 });
  p.wall([X(0.0435), 0.866], [X(0.0435), 0.802], { h: 0.024 });
  p.wall([X(0.0435), 0.802], [X(0.1125), 0.7655], { h: 0.024 });
  // Bille captive aux poteaux plus écartés que d'ordinaire : elle dépasse mieux, on la touche plus franchement.
  p.captiveAt = { ...EGG };
  for (const s of [1, -1]) { p.wall([EGG.x + s * 0.0163, EGG.y + 0.008], [EGG.x + s * 0.0163, EGG.back + 0.003]); p.post([EGG.x + s * 0.0168, EGG.y + 0.001]); }
  p.target('fond-captif', [EGG.x - 0.013, EGG.back], [EGG.x + 0.013, EGG.back]);
  const C = CAVE;
  for (const s of [-1, 1]) p.wall([C.x + s * C.half, s > 0 ? 0.712 : 0.695], [C.x + s * C.half, C.back + 0.006]);
  p.wall([C.x - C.half, C.back], [C.x + C.half, C.back], { kind: 'felt' });
  p.makeHole({ name: 'caverne', x: C.x, y: C.y, r: C.r, out: [0, 0], exit: { z: 0.105, at: [X(-0.1475), 0.7875], v: [-0.34, -0.33, 0] } });
  // La meule. `said` : syllabes dites, 0 à 3 ; `wanted` : grande ouverte.
  const stone = p.add(new Wall([C.x - C.half + 0.002, STONE.y], [C.x + C.half - 0.002, STONE.y], { z1: 0.06, r: 0.004, material: 'wood', name: 'meule', moving: true, roll: 0, said: 0, wanted: 0, struck: -9 }));
  stone.step = (dt, world) => {
    const inside = world?.balls.some((b) => (!b.held && !b.captive && b.z < 0.05 && Math.abs(b.x - C.x) < C.half && b.y > C.front - 0.026 && b.y < C.back) || b.held === p.hole.caverne);
    const goal = stone.wanted || (inside && stone.roll > 0.5) ? 1 : Math.min(0.62, stone.said * 0.22);
    stone.roll += Math.sign(goal - stone.roll) * Math.min(Math.abs(goal - stone.roll), dt / 0.9);
    stone.on = stone.roll < 0.86;
  };
  stone.onHit = (b, c, hard, world) => { if (hard < 0.25 || world.time < stone.struck + 0.3) return; stone.struck = world.time; world.emit('mec', { name: 'meule', voice: 'pierre', shape: stone, ball: b, strength: hard, x: b.x, y: b.y }); };

  // La lampe : on frotte son socle ; éveillée, elle flotte, et le puits est dessous.
  const L = LAMP;
  for (const s of [-1, 1]) p.wall([L.x + s * L.half, 0.704], [L.x + s * L.half, L.back + 0.008]);
  p.wall([L.x - L.half, L.back], [L.x + L.half, L.back], { kind: 'felt' });
  p.makeHole({ name: 'lampe', x: L.x, y: L.y, r: L.r, out: [-0.39, -0.82] });
  const lamp = p.target('lampe', [L.x - L.half + 0.002, L.front], [L.x + L.half - 0.002, L.front]);
  p.targets.pop(); // dessinée par le thème
  Object.assign(lamp, { moving: true, wanted: 0, open: 0 });
  const tick = lamp.step;
  lamp.step = (dt, world) => {
    tick(dt);
    const inside = lamp.open > 0.5 && world?.balls.some((b) => (!b.held && b.z < 0.04 && Math.abs(b.x - L.x) < L.half && b.y > L.front - 0.028 && b.y < L.back) || b.held === p.hole.lampe);
    const goal = inside ? 1 : lamp.wanted;
    lamp.open += Math.sign(goal - lamp.open) * Math.min(Math.abs(goal - lamp.open), dt / 0.5);
    lamp.on = lamp.open < 0.3;
  };

  // Les trois syllabes : une sur chaque flanc, une au milieu.
  SYLLABLES.forEach(([a, b], i) => Object.assign(p.target(`syllabe-${i + 1}`, a, b), { syllable: i }));
  p.post([X(-0.222), 0.6835], [C.x - C.half - 0.0008, 0.689], [X(-0.1005), 0.672], [X(-0.1085), 0.7065], [X(-0.0165), 0.6985], [X(0.0425), 0.697], [X(0.1035), 0.637]);
  p.lid(X(-0.222), 0.655, X(-0.18), 0.74);
  p.lid(X(-0.222), 0.757, X(-0.112), 0.94);
  p.lid(X(-0.11), 0.79, X(0.0425), 0.905);
  p.lid(X(-0.049), 0.694, X(-0.0175), 0.8);
  for (const s of [1, -1]) {
    const x = s > 0 ? LEFT : RIGHT;
    p.shoulder([x, 0.585], [x + s * 0.0165, 0.5415], [x, 0.5365]);
    p.shoulder([x, 0.4865], [x + s * 0.0165, 0.4815], [x, 0.415]);
  }

  for (const [x, y] of JARS) p.bumper(x, y);
  // Le cheval d'ébène galope autour de son mât quand on le lance.
  const horse = p.add(new Rotor({ name: 'cheval', x: HORSE.x, y: HORSE.y, arms: 2, length: HORSE.length, r: 0.0042, hub: 0.008, free: true, drag: 0.45, inertia: 1.7e-5, voice: 'rouage', angle: 0.6 }));

  // L'astrolabe : il tourne sans arrêt ; le dernier batteur touché décide du sens.
  const astro = { ...ASTRO, omega: 0, wanted: 7, angle: 0, inside: new Set() };
  p.discs.push(astro);
  p.device((dt, world) => {
    const f = world.flippers;
    if (!world.dead) for (let i = 0; i < 2; i++) if (f[i].pressed && !f[i].wasA) astro.wanted = i ? 7 : -7;
    for (let i = 0; i < 2; i++) f[i].wasA = f[i].pressed;
    astro.omega += ((world.dead ? 0.01 : astro.wanted) - astro.omega) * Math.min(1, dt * 6);
    astro.angle += astro.omega * dt;
    for (const b of world.balls) {
      const near = onFloor(b) && Math.hypot(b.x - astro.x, b.y - astro.y) < astro.r;
      if (near && !astro.inside.has(b)) { astro.inside.add(b); world.emit('mec', { name: 'astrolabe', voice: 'rouage', ball: b, x: b.x, y: b.y, strength: 0.7 }); }
      else if (!near && astro.inside.has(b) && Math.hypot(b.x - astro.x, b.y - astro.y) > astro.r + 0.02) astro.inside.delete(b);
    }
    for (const b of [...astro.inside]) if (!world.balls.includes(b)) astro.inside.delete(b);
  });

  p.track('tapis', RAMPS.tapis, { half: 0.0245, wireFrom: 1, gate: 0.004, roof: { from: 0.45, h: 0.034 } });
  p.track('route', RAMPS.route, { half: 0.0245, wireFrom: 0.2 });
  p.track('ruisseau', RAMPS.ruisseau, { wireFrom: 0 });
  p.spinner('tourniquet', 0.034, 0.75);
  p.sensor('orbite-g', 0.034, 0.87, 0.02, 0.008);
  p.sensor('orbite-d', 0.5235, 0.925, 0.028, 0.008);
  p.on('tapis-entree', 'tapis', 0.06);
  p.on('tapis', 'tapis', 0.66);
  p.on('route-entree', 'route', 0.04);
  p.on('route', 'route', 0.27);

  p.engine = carpet(p);
  p.device((dt, w) => p.engine.tend(dt, w));
  p.places = { lanterne: [DOCK.x, DOCK.y], se: [0.03, 0.51], sa: [X(-0.0315), 0.685], me: [0.53, 0.51], lampe: [LAMP.x, 0.7], meule: [CAVE.x, 0.74], voeu: [LAMP.x, 0.72], astrolabe: [ASTRO.x, ASTRO.y], cheval: [HORSE.x, HORSE.y] };
  return Object.assign(p, { stone, lamp, horse, astro });
}

/** Le tapis volant : il prend la bille au sommet, descend vers le joueur en ondulant ; les deux batteurs le penchent. Trois lanternes à cueillir. */
function carpet(p) {
  const F = FLIGHT, ramp = p.ramps.tapis;
  return {
    kind: 'vol', at: [DOCK.x, DOCK.y], r: 0.034, out: false, rise: 0, ball: null, x: DOCK.x, y: DOCK.y, z: DOCK.z, vx: 0, s: 0, clock: 0, back: 0, lean: 0, held: 0, seed: 0,
    gates: F.gates.map((y) => ({ y, x: AXIS, got: 0, at: -9 })),
    /** Hauteur du vol à l'avancement s. */
    height(s) { return s < 0.2 ? DOCK.z + 0.085 * soft(s / 0.2) : 0.207 - 0.155 * soft((s - 0.2) / 0.8); },
    tend(dt, world) {
      if (this.ball && this.ball.held !== this) this.ball = null;
      this.rise += clamp((this.out ? 1 : 0) - this.rise, -dt / 0.4, dt / 0.4);
      if (this.ball) return;
      if (this.back > 0) { // il rentre seul, en longeant le ciel
        this.back = Math.max(0, this.back - dt / 1.5);
        const k = soft(1 - this.back), [x, y, z] = this.from;
        Object.assign(this, { x: x + (DOCK.x - x) * k, y: y + (DOCK.y - y) * k, z: z + (DOCK.z - z) * k + 0.1 * Math.sin(Math.PI * k), lean: this.lean * Math.exp(-3 * dt) });
        return;
      }
      if (world.dead) return;
      const b = world.balls.find((o) => !o.held && o.track === ramp && o.at > ramp.n - 7);
      if (!b) return;
      b.held = this;
      b.track = null;
      this.seed += 1 + Math.floor(world.time * 997) % 7;
      const r = (k) => { const v = Math.sin((this.seed + k * 1.7) * 91.7) * 4373.13; return v - Math.floor(v); };
      // Chaque lanterne reste à portée de la précédente.
      let x = -0.112;
      this.gates.forEach((g, i) => { x = clamp(x + (r(i) < 0.5 && x > -0.06 ? -1 : 1) * (0.055 + 0.055 * r(i + 5)), -0.115, 0.115); Object.assign(g, { x: X(x), got: 0 }); });
      this.gates[0].x = X(-0.112); // sur sa pente naturelle : celle-là s'offre
      Object.assign(this, { ball: b, s: 0, clock: 0.5, vx: 0, start: [b.x, b.y, b.z], caught: 0 });
      world.emit('mec', { name: 'tapis-vole', voice: 'souffle', ball: b, x: b.x, y: b.y, strength: 1 });
    },
    step(b, dt, world) {
      if (this.clock > 0) this.clock -= dt;
      else this.s = Math.min(1, this.s + dt / F.time);
      const { s } = this, was = this.y, [l, r] = world.flippers, push = (r.pressed ? 1 : 0) - (l.pressed ? 1 : 0), go = clamp((s - 0.04) / 0.16, 0, 1);
      this.held = push;
      // Lâché, il file droit ; tenu, il dérive de plus en plus vite.
      this.vx += (push * 0.25 * go - this.vx) * Math.min(1, dt * (push ? 7 : 11));
      if (s > 0.02 && s < 0.2 && !push) this.vx += (0.12 - this.vx) * Math.min(1, dt * 5);
      const tight = soft(clamp((s - 0.72) / 0.28, 0, 1)); // au bout, le couloir se resserre vers les batteurs
      this.x = clamp(this.x + this.vx * dt, X(-0.19 + 0.105 * tight), X(F.wide - 0.065 * tight));
      this.y = DOCK.y + (F.end - DOCK.y) * (s < 0.12 ? s * s / 0.24 : (s - 0.06) / 0.94);
      if (this.x > X(-0.06) && this.y > 0.885) this.x = X(-0.06);
      this.z = this.height(s);
      this.lean += (this.vx - this.lean) * Math.min(1, dt * 8);
      this.gates.forEach((g, i) => {
        if (!(was > g.y && this.y <= g.y)) return;
        const ok = Math.abs(this.x - g.x) < F.reach;
        Object.assign(g, { got: ok ? 1 : -1, at: world.time });
        if (ok) this.caught++;
        world.emit('mec', { name: ok ? 'lanterne' : 'manquee', voice: ok ? 'cristal' : 'souffle', n: i, ball: b, x: this.x, y: this.y, strength: ok ? 1 : 0.3 });
      });
      const k = clamp(1 - this.clock / 0.5, 0, 1), q = [this.x, this.y, this.z + 0.0155];
      Object.assign(b, REST, Object.fromEntries(['x', 'y', 'z'].map((c, i) => [c, this.start[i] + (q[i] - this.start[i]) * k])));
      if (s < 1) return;
      // Il se pose vers le batteur le plus proche.
      const side = this.x < AXIS ? -1 : 1;
      Object.assign(b, { held: null, vx: clamp((AXIS + side * 0.068 - this.x) * 3.2, -0.35, 0.35), vy: -0.32, vz: -0.05 });
      Object.assign(this, { ball: null, from: [this.x, this.y, this.z], back: 1 });
      world.emit('mec', { name: 'tapis-pose', voice: 'souffle', ball: b, caught: this.caught, x: b.x, y: b.y, strength: 0.6 });
    },
    press() { return false; }, // on tient les batteurs : voir `step`
    clear() { this.out = false; }, // le vol en cours s'achève
  };
}
/** Caverne et lampe ouvertes : pour ne mesurer que le tracé. */
export const opening = (t) => { t.stone.wanted = 1; t.stone.roll = 1; t.lamp.wanted = 1; };
void Mover;
