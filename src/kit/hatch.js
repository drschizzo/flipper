// La fenêtre vers la table du dessous. Au Comptoir, trois cibles l'ouvrent ; plus bas, ce sont les missions d'un acte (`act.js`).
import { toys } from './toys.js';

const FALL = 0.3; // (s) du plateau à une fenêtre percée au fond
const STILL = { step() {} }; // la descente emmène la bille : plus rien ici ne la touche
/** Le puits : ouvert, il attire la bille, de près d'abord, puis de partout au bout de quelques secondes.
 *  `top` : au-delà, les couloirs la plaqueraient contre une paroi ; la pente la ramène d'elle-même.
 *  `z`, `mouth` : fenêtre percée dans un plateau inférieur, et ouverture par laquelle on y tombe d'en haut. */
export function well(p, { top = Infinity, z = 0, mouth = null, ...window }) {
  toys(p);
  const w = (p.well = { ...window, z, mouth, open: false, since: 0 });
  // Par l'ouverture, une vraie chute : elle garde son élan et finit dans la fenêtre du fond.
  const drop = { step(b, dt, world) {
    const f = b.drop;
    f.t = Math.min(FALL, f.t + dt);
    const u = f.t / FALL, k = u * u * (3 - 2 * u);
    b.x = f.x + f.vx * f.t * (1 - k) + (w.x - f.x) * k;
    b.y = f.y + f.vy * f.t * (1 - k) + (w.y - f.y) * k;
    b.z = f.z + (z + 0.0135 - f.z) * u * u;
    if (u >= 1) { world.emit('plonge', { ball: b, x: b.x, y: b.y }); Object.assign(b, { held: STILL, sunk: true }); }
  } };
  p.device((dt, world) => {
    if (!w.open || world.dead) return;
    w.since += dt;
    const reach = 0.13 + 0.22 * w.since, pull = 0.7 + Math.min(2.4, 0.55 * w.since);
    for (const b of world.balls) {
      if (b.held || b.captive || b.track || b.x > 0.553) continue;
      const low = b.z < z + 0.03, q = low ? w : mouth ?? w, dx = q.x - b.x, dy = q.y - b.y, d = Math.hypot(dx, dy);
      if (!low && mouth && d < q.r - 0.008 && b.z < 0.03) { b.drop = { t: 0, x: b.x, y: b.y, z: b.z, vx: b.vx, vy: b.vy }; b.held = drop; continue; }
      if (d < q.r - 0.006 && low) { world.emit('plonge', { ball: b, x: b.x, y: b.y }); Object.assign(b, { held: STILL, sunk: true }); continue; }
      // Dans les couloirs du bas, elle la plaquerait contre une paroi : la pente la ramène d'abord aux batteurs.
      if (d > reach || b.y > top || (z > -0.01 || !low ? b.y < 0.365 && Math.abs(dx) > 0.08 : false)) continue;
      b.vx += ((pull * dx) / d - 0.5 * b.vx) * dt;
      b.vy += ((pull * dy) / d - 0.5 * b.vy) * dt;
    }
  });
  return w;
}

/**
 * Règles de la fenêtre. `hatch` décrit celle de la table :
 *  need : quartiers ; keys : tirs orange ; opens, what, fall : textes
 */
export const Hatched = (Base, hatch) => class extends Base {
  /** Un quartier ouvert le reste jusqu'à la fin de la partie, même si la bille est perdue. */
  shut() {
    this.blades = new Map(); // tir → instant où son quartier s'est ouvert
    Object.assign(this, { ajar: false });
    Object.assign(this.table.well, { open: false, since: 0 });
  }
  get hatch() { return hatch; }
  get keys() { return hatch.keys; }
  get open() { return this.table.well.open; }
  /** Quartiers ouverts. `ajar` : la descente repasse par cette fenêtre, en remontant. */
  get panels() { return this.open || this.ajar ? hatch.need : this.blades.size; }
  /** Tirs orange qui restent. */
  get left() { return hatch.need - this.blades.size; }
  /** Ce tir brille-t-il orange ? */
  isOrange(key) { return !this.open && this.keys.includes(key) && !this.blades.has(key); }
  /** Un tir orange a été réussi. Vrai s'il a compté. */
  orange(key) {
    if (!this.isOrange(key)) return false;
    this.blades.set(key, this.now);
    this.add(500000);
    this.bonus++;
    this.sound('step', this.blades.size * 2);
    const { left } = this;
    if (left) return this.say(hatch.opens, `ENCORE ${left} ${(this.night && hatch.whatDark) || hatch.what}`, 2.4, hatch.scene), true;
    return this.openUp(), true;
  }
  /** La fenêtre s'ouvre. */
  openUp() {
    for (const k of this.keys) if (this.blades.size < hatch.need && !this.blades.has(k)) this.blades.set(k, this.now);
    this.add(500000);
    this.bonus++;
    Object.assign(this.table.well, { open: true, since: 0 });
    this.saveUntil = Math.max(Number.isFinite(this.saveUntil) ? this.saveUntil : 0, this.now + 12); // la victoire ne se perd pas au fond
    this.burst = this.now + 0.9;
    this.say('LA FENÊTRE EST OUVERTE', 'LAISSEZ-VOUS TOMBER !', 6, hatch.scene === 'verre' ? 'chute' : hatch.scene);
    this.sound('fanfare', 0);
    return true;
  }
};
