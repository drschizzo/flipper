// Une table du film, sans image : la vraie physique et les vraies règles, une bille lâchée, un robot aux batteurs.
import { World } from '../../src/physics/world.js';
import { TICK, advance } from '../../src/kit/clock.js';
export const LEAD = 1; // (s) la table tourne déjà avant que la bille n'arrive

/** Prépare la partie : tout est dit par `shot` = { x, y, vx, vy, seed, open }. `s` : secondes depuis l'arrivée. */
export class Take {
  constructor(game, shot) {
    Object.assign(this, { game, shot, world: game.world, s: -LEAD, events: [], fell: null, ball: null, zero: LEAD });
    Object.assign(game, { nested: true, lap: 0 });
    game.start();
    Object.assign(game, { queue: [], saveUntil: 1e9, skill: null, message: null });
    let r = (shot.seed * 7919 + 13) >>> 0;
    const rnd = () => ((r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 2 ** 32);
    this.hands = this.world.flippers.map((f) => ({ f, from: 0.35 + 0.65 * rnd(), off: 0, rnd }));
    this.tick = 0;
  }
  /** Avance jusqu'à `s` ; rend les événements frais. */
  to(s, heard = () => {}) {
    const { world, game, shot } = this, w = game.table.well;
    for (;;) {
      const at = (this.tick + 1) * TICK - LEAD;
      if (at > s + 1e-9) break;
      this.tick++;
      const take = (events) => { for (const e of events) { if (e.taken) continue; e.taken = true; const q = e.time - LEAD; this.events.push(e); e.s = q; heard(e, q); if (e.type === 'plonge' && !this.fell) this.fell = { s: q, x: e.ball.x, y: e.ball.y, z: e.ball.z, vx: e.ball.vx, vy: e.ball.vy, q: [...e.ball.q] }; } };
      advance(world, game, this.tick * TICK, take);
      if (!this.ball && at >= -1e-9) { const b = (this.ball = world.addBall(shot.x, shot.y, 0.0135)); b.vx = shot.vx; b.vy = shot.vy; if (this.q) b.q = [...this.q]; }
      if (this.ball && at >= shot.open && !w.open) Object.assign(w, { open: true, since: shot.since ?? 1 });
      this.play();
    }
    this.s = s;
  }
  play() {
    for (const h of this.hands) {
      const { f } = h, b = this.ball;
      const near = b && !b.held && Math.abs(b.z - 0.0135 - f.z0) < 0.03 && (() => { const a = ((b.x - f.px) * f.side) / f.length, y = b.y - f.py; return y < f.length * 0.62 && y > -f.length * 0.75 && a > h.from && a < 1.12 && b.vy < 0.3; })();
      if (near && h.off <= 0) { h.off = 0.13; h.from = 0.35 + 0.65 * h.rnd(); }
      h.off -= TICK;
      f.pressed = h.off > 0;
    }
  }
}
export const make = async (id) => { const [plan, rules] = await Promise.all([import(`../../src/tables/${id}/plan.js`), import(`../../src/tables/${id}/rules.js`)]); return () => new rules.Game(new World(plan.build())); };

/** Les coups qui s'entendent, regroupés : { s, k (éclat), kind } */
const GLOSS = { bumper: 1.6, sling: 1.5, target: 1.4, drop: 1.6, mec: 1.1, kick: 1.4, hole: 0.9, spin: 0.25 };
export function blows(events, end) {
  const out = [];
  for (const e of events) {
    if (e.s <= 0.03 || e.s > end - 0.02) continue;
    let k = GLOSS[e.type];
    if (e.type === 'hit') { if (!e.shape || e.material === 'playfield' || e.strength < 0.3) continue; k = e.material === 'flipper' ? 1.5 * Math.min(1, e.strength / 1.5) : Math.min(1, e.strength / 1.6); }
    if (!k) continue;
    const l = out.at(-1);
    if (l && e.s - l.s < 0.035) { if (k > l.k) Object.assign(l, { k, kind: e.type === 'hit' ? e.material : e.type }); continue; }
    out.push({ s: e.s, k, kind: e.type === 'hit' ? e.material : e.type });
  }
  return out;
}
