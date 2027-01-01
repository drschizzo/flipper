// Dans la serrure du coffre : trois paires de disques de laiton barrent la route de la bille. Chacun tourne, et cliquette ;
// les crans qui précèdent son encoche sonnent creux. Batteur gauche, batteur droit : à chacun son frein. Les deux encoches
// devant la bille, elle passe. Le gardien revient : ses pas donnent le temps. Règles seules : l'image est dans view/lock.js.
import { RADIUS } from '../physics/world.js';
import { OUT } from './moment.js';

export const TEETH = 12, TURN = 1 / TEETH; // crans d'un tour
export const PITCH = 0.62; // (m) d'une paire à l'autre
export const GATES = [0.5, 0.5 + PITCH, 0.5 + 2 * PITCH], BOLT = GATES[2] + 0.5; // (m) où sont les disques, puis le pêne
export const REST = 0.034; // (m) la bille attend contre le disque
const LIMIT = 13; // (s) avant le retour du gardien
const EARLY = 0.75, LATE = 0.6; // (crans) avance et retard permis
const GRIP = 0.2, SPIN = 0.3; // (s) un frein serré tient au moins cela ; un disque lâché met cela à se relancer
const FAR = 0.8; // (tours) où est l'encoche quand le disque part
/** Tours par seconde, à gauche puis à droite ; null : ce disque est déjà ouvert. Une main, l'autre, puis les deux. */
const PLAN = [[0.4, null], [null, -0.44], [0.42, -0.5]];

export class Lock {
  /** `game` : elle sonne. `turn` : 1 ou -1, le sens de tous les disques. */
  constructor(game = null, turn = 1) {
    const discs = PLAN.map((pair) => pair.map((w, side) => ({ side, w: (w ?? 0) * turn, a: w === null ? 0 : -Math.sign(w * turn) * FAR, v: 0, on: false, free: w === null, caught: w === null, grip: false, until: 0, beat: -9, bite: -9, missed: -9 })));
    Object.assign(this, { game, discs, t: 0, clock: 0, gate: 0, z: -0.55, vz: 0, turn: 0, mode: 'entre', since: 0, held: [false, false], out: 0, steps: 0, stepAt: 0.5, passed: -9 });
  }
  get won() { return this.mode === 'gagne'; }
  /** Le moment est joué : on ressort. */
  get leaving() { return this.out > 0; }
  get done() { return this.out >= OUT; }
  /** 0 : le gardien est loin ; 1 : il est là. */
  get near() { return Math.min(1, this.clock / LIMIT); }
  get pair() { return this.discs[this.gate] ?? null; }
  ring(kind, level = 0) { this.game?.sound(kind, level); }
  /** Crans qui restent avant que l'encoche ne soit devant la bille ; négatif, elle vient de passer. */
  left(d) { return -Math.sign(d.w) * d.a * TEETH; }
  hold(side, on) {
    const fresh = on && !this.held[side], d = this.pair?.[side];
    this.held[side] = on;
    if (!fresh || !d || d.free || !d.on || this.mode !== 'joue') return;
    const k = this.left(d);
    Object.assign(d, { grip: true, until: this.t + GRIP, bite: this.t, v: 0, caught: k <= EARLY && k >= -LATE });
    if (!d.caught) d.missed = this.t;
    this.ring(d.caught ? 'encoche' : 'frein', side);
  }
  step(dt) {
    this.t += dt;
    this.since += dt;
    this.turn += (this.vz * dt) / RADIUS;
    if (this.leaving) return void (this.out += dt);
    this[this.mode](dt);
  }
  /** Elle roule dans le fourreau, puis vient buter contre le premier disque. */
  entre(dt) { if (this.roll(GATES[0] - REST, 1.5, dt)) this.wake(); }
  roll(to, fast, dt) {
    this.vz = Math.min(fast, this.vz + 6 * dt);
    this.z += this.vz * dt;
    if (this.z < to) return false;
    Object.assign(this, { z: to, vz: 0 });
    return true;
  }
  wake() {
    Object.assign(this, { mode: 'joue', since: 0 });
    this.ring('bute');
    for (const d of this.pair) d.on = true;
    this.hint?.(this.gate);
  }
  joue(dt) {
    this.tread(dt);
    for (const d of this.pair) this.spin(d, dt);
    if (this.pair.every((d) => d.caught && this.t > d.bite + 0.09)) {
      Object.assign(this, { mode: 'passe', since: 0, passed: this.t });
      return this.ring('passe', this.gate);
    }
    if (this.clock >= LIMIT) { Object.assign(this, { mode: 'perdu', since: 0, vz: 0 }); this.ring('pris'); }
  }
  spin(d, dt) {
    if (d.free) return;
    if (d.grip && !this.held[d.side] && this.t >= d.until) Object.assign(d, { grip: false, caught: false });
    if (d.caught) return void (d.a *= Math.exp(-dt * 40)); // le frein la cale bien en face
    if (d.grip) return;
    d.v = Math.min(1, d.v + dt / SPIN);
    const was = Math.floor(d.a * TEETH + 0.5);
    d.a += d.w * d.v * dt;
    const now = Math.floor(d.a * TEETH + 0.5);
    if (now !== was) {
      d.beat = this.t;
      const k = Math.round(this.left(d));
      this.ring('cran', { side: d.side, near: k >= 0 && k < 4 ? 4 - k : 0 }); // de loin, 0 ; puis 1, 2, 3, et 4 devant la bille
    }
    if (this.left(d) < -(TEETH - FAR * TEETH)) d.a -= Math.sign(d.w); // un tour de plus
  }
  /** Le gardien : des pas de plus en plus proches. Ils continuent pendant que la bille passe, mais le temps, non. */
  tread(dt) {
    this.clock += dt;
    if (this.clock < this.stepAt) return;
    this.stepAt = this.clock + 0.95 - 0.4 * this.near;
    this.ring('pas', { near: this.near, foot: this.steps++ % 2 });
  }
  passe(dt) {
    const last = this.gate === GATES.length - 1;
    if (!this.roll(last ? BOLT - REST : GATES[this.gate + 1] - REST, 1.25, dt)) return;
    this.gate++;
    if (!last) return this.wake();
    Object.assign(this, { mode: 'gagne', since: 0 });
    this.ring('pene');
  }
  /** Le pêne se retire ; la bille file vers la lumière. */
  gagne(dt) {
    if (this.since > 0.45) this.roll(BOLT + 2, 1.6, dt);
    if (this.since > 1.15) this.out = dt;
  }
  /** Une lampe dans le dos, et la serrure la recrache. */
  perdu(dt) {
    if (this.since > 0.3) { this.vz = Math.max(-2, this.vz - 7 * dt); this.z += this.vz * dt; }
    if (this.since > 0.95) this.out = dt;
  }
}
