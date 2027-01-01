// Ce qui se joue hors des tables : l'intérieur des objets vedettes, et la traversée de la machine. Les vraies règles du jeu, jouées par
// un robot, à leur vitesse. Rien que des nombres : l'image (film.js) et le son (bruits.mjs) rejouent la même chose.
import { FEATS } from '../../src/kit/moments.js';
import { KINDS } from '../../src/kit/feats.js';
import { IN } from '../../src/kit/moment.js';
import { Guts, LANES } from '../../src/kit/guts.js';
import { PILOTS, gauss } from '../../test/pilotes.js';

const TICK = 1 / 1920, SLOPPY = 0.03; // (s) pas de calcul, assez fin pour le flou de mouvement ; imprécision de la main
const SEED = { foire: 11, opera: 11 };
class Scene {
  constructor(id, from = 0) {
    Object.assign(this, { id, from, log: [], now: 0 });
    const { kind, o, voice } = FEATS[id];
    this.run = Object.assign(new KINDS[kind]({ sound: (what, level) => this.log.push({ t: this.now, kind: what, level }) }, SEED[id], o), { voice });
    this.pilot = PILOTS[kind](SLOPPY, gauss(3));
  }
  to(t) {
    const m = this.run;
    while (m.t + TICK <= t - this.from + 1e-9) { this.now = this.from + m.t + TICK; if (m.live) this.pilot(m); m.step(TICK); }
  }
}
/** Combien de temps on reste dans l'objet de `id` : on en sort juste après un coup réussi. */
export function stay(id) {
  const s = new Scene(id), { kind } = FEATS[id], good = [];
  s.to(IN + 9);
  for (const e of s.log) if (e.level?.what === (kind === 'Beat' ? 'coup' : 'bon')) good.push(e.t - IN);
  return good.find((g) => g > 4.2) + 0.35;
}
/** Une visite : on plonge dans l'objet de la table, on y joue, on revient. */
export class Visit {
  constructor(q) { this.T = q.dedans; this.scenes = [new Scene(q.id, this.T[0])]; }
  at(t) {
    const [s] = this.scenes, { T } = this, m = s.run;
    s.to(Math.min(t, T[2]));
    if (t > T[2]) { if (!m.leaving) { if (!m.won) m.turn('gagne'); m.out = 1e-6; } s.to(t); }
    return { i: 0, run: m, next: null, iris: 0 };
  }
}

/** La traversée de la machine : le puits du jeu, mené par un robot qui tient un aimant ou l'autre. */
const DEPTH = 6; // étage : plus on est bas, plus elle tombe vite
const steer = (g) => { const r = g.rows.find((q) => q.z > g.z); if (!r) return null; const d = LANES[r.spots.reduce((a, p) => (Math.abs(LANES[p.lane] - g.x) < Math.abs(LANES[a] - g.x) ? p.lane : a), r.spots[0].lane)] - g.x - g.vx * 0.12; return Math.abs(d) < 0.012 ? null : d > 0 ? 1 : 0; };
export class Crossing {
  constructor(q) {
    this.log = []; this.now = this.t0 = q.t1;
    this.run = new Guts(5, { score: 0, deal: true, say() {}, sound: (kind, level) => this.log.push({ t: this.now, kind, level }) }, DEPTH);
    this.ball = { x: 0.28, y: 0.6, z: 0.02, size: 1, q: [0, 0, 0, 1], vx: 0, vy: 0, vz: 0, speed: 1, falling: true };
  }
  to(t) {
    const { run } = this;
    while (run.t + TICK <= t - this.t0 + 1e-9 && !run.done) { this.now = this.t0 + run.t + TICK; const s = steer(run); for (const k of [0, 1]) run.hold(k, s === k); run.step(TICK); }
    const a = 2.2 * (t - this.t0), s = Math.sin(a);
    this.ball.q = [s * 0.8, s * 0.6, 0, Math.cos(a)];
    return run;
  }
}
/** Ce que dure la traversée. */
export function crossing() { const c = new Crossing({ t1: 0 }); let t = 0; while (!c.run.done && t < 30) c.to((t += 1 / 240)); return t; }
