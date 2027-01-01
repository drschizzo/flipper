// L'envers du flipper : entre deux tables, la bille traverse la machine. Un puits de bois, de bobines et de câbles ; les
// batteurs y sont deux électro-aimants, qui attirent la bille de leur côté. Règles seules : l'image est dans view/guts.js.
import { RADIUS } from '../physics/world.js';
import { GIFTS } from './gifts.js';

export const WIDE = 0.17, HIGH = 0.13; // (m) demi-largeur et demi-hauteur du puits
export const LANES = [-0.11, 0, 0.11], EDGE = 0.052; // (m) trois passages, et où finit celui du milieu
const PARTS = 3, FIRST = 2.2, STEP = 0.98, CHOICE = 1.45; // trois temps : deux bobines, puis un choix, que l'on voit venir de plus loin
const PART = STEP + 2 * CHOICE;
export const LENGTH = FIRST + PART * PARTS - CHOICE + 1; // (m)
export const IN = 1.1, OUT = 1.5; // (s) passer la fenêtre ; se poser sur la table suivante
const CRUISE = 1.3, FASTER = 0.07, FASTEST = 1.35, WEIGHT = 2.6; // (m/s) vitesse de chute, ce qu'un étage y ajoute, la limite ; (m/s²) ce qui la rend après un choc
const PULL = 5.5, DRAG = 6; // (m/s²) force des aimants, (1/s) ce qui arrête la bille quand on les lâche
export const BACK = 0.62; // (m) de la caméra à la bille
const REACH = 0.05; // (m) écart permis pour traverser une bobine
const VALUE = 500000, CLEAN = 5e6;

/** Tirage d'un puits : trois fois deux bobines puis deux bonus au choix. D'abord rien à éviter, puis une cloison, puis deux. */
export function layout(seed, pool = Object.keys(GIFTS)) {
  const r = (k) => { const v = Math.sin((seed + 1) * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
  const ids = pool.map((id, i) => [r(i + 60), id]).sort((a, b) => a[0] - b[0]).map(([, id]) => id), rows = [];
  let lane = 1;
  for (let part = 0; part < PARTS; part++) for (let k = 0; k < 3; k++) {
    const i = rows.length, z = FIRST + PART * part + (k ? STEP : 0) + (k > 1 ? CHOICE : 0), base = { z, part, done: null, at: -9, took: null };
    if (k < 2) {
      const others = [0, 1, 2].filter((l) => l !== lane && (part || Math.abs(l - lane) < 2)); // au début, d'un passage au voisin seulement
      lane = others[Math.floor(r(i) * others.length)];
      const free = [0, 1, 2].filter((l) => l !== lane);
      rows.push({ ...base, spots: [{ lane }], shut: !part ? [] : part < 2 ? [free[Math.floor(r(i + 40) * 2)]] : free });
    } else {
      const wall = Math.floor(r(i) * 3), pair = part < 2 ? ids.slice(2 * part, 2 * part + 2) : [ids.at(-1), ids[0]];
      rows.push({ ...base, gate: true, lit: false, spots: [0, 1, 2].filter((l) => l !== wall).map((l, n) => ({ lane: l, id: pair[n] })), shut: [wall] });
    }
  }
  return rows;
}
export const span = (lane) => [lane ? (lane === 1 ? -EDGE : EDGE) : -WIDE, lane === 2 ? WIDE : lane ? EDGE : -EDGE];

export class Guts {
  /** `game` : la table où l'on arrive ; elle parle, sonne et reçoit les points. `depth` : plus on est bas, plus on tombe vite. */
  constructor(seed, game, depth = 0) {
    const ids = Object.keys(GIFTS).filter((id) => id !== 'foudre' || !game || game.deal); // au Comptoir, aucun tir à offrir
    Object.assign(this, { game, ids, cruise: CRUISE * Math.min(FASTEST, 1 + FASTER * depth), rows: layout(seed, ids), t: 0, x: 0, vx: 0, z: 0, vz: 0.45, cam: -BACK, held: [false, false], chain: 0, taken: 0, clean: true, bag: [], lost: null, gain: 0, out: 0, turn: 0, shock: -9, struck: null, slip: null });
  }
  /** Avancement : 0, dans la fenêtre ; 1, posée en bas. */
  get done() { return this.out >= OUT; }
  get landing() { return this.z >= LENGTH; }
  hold(side, on) {
    if (on && !this.held[side] && !this.landing) this.game.sound('bobine', side);
    this.held[side] = on;
  }
  step(dt) {
    this.t += dt;
    if (this.landing) this.out += dt;
    if (this.t >= IN && this.t - dt < IN) this.offer('DEUX BOBINES POUR L’ALLUMER');
    this.vz = Math.min(this.cruise, this.vz + WEIGHT * dt * (this.t < IN ? 0.5 : 1));
    const { slip } = this; // le courant a sauté : elle glisse vers l'ouverture, quoi qu'on tienne, et il revient la cloison passée
    if (slip && this.z > slip.z) this.slip = null;
    const pull = this.landing || this.slip ? 0 : (this.held[1] ? 1 : 0) - (this.held[0] ? 1 : 0), side = WIDE - RADIUS;
    this.vx += (pull * PULL - this.vx * DRAG) * dt;
    if (this.slip) { const d = this.nearest(slip) - this.x; this.vx = Math.abs(d) < 0.01 ? 0 : Math.sign(d) * 0.55; }
    const was = this.z;
    this.x += this.vx * dt;
    this.z += this.vz * dt;
    this.turn += this.vx * dt / RADIUS;
    if (Math.abs(this.x) > side) {
      if (Math.abs(this.vx) > 0.25) this.game.sound('paroi', Math.sign(this.x));
      this.x = Math.sign(this.x) * side;
      this.vx *= -0.3;
    }
    for (const row of this.rows) if (was < row.z - RADIUS && this.z >= row.z - RADIUS) this.wall(row) || (row.done === null && this.pass(row));
    // La caméra suit sans heurt : au choc, la bille remonte vers elle.
    this.cam += (Math.min(this.z, LENGTH + 2) - BACK + this.vz / 7 - this.cam) * Math.min(1, dt * 7);
  }
  /** L'ouverture la plus proche dans le rang `row`. */
  nearest(row) { return row.spots.map((q) => LANES[q.lane]).reduce((a, x) => (Math.abs(x - this.x) < Math.abs(a - this.x) ? x : a)); }
  /** Les deux bonus du temps en cours, de gauche à droite. */
  get choice() { return this.rows.find((r) => r.gate && r.done === null); }
  offer(sub) { const c = this.choice; if (c) this.game.say(c.spots.map((q) => GIFTS[q.id].name).join(' OU '), sub, 2.6, null); }
  /** Une cloison : la bille rebondit et lâche son dernier bonus ; au second choc, elle glisse d'elle-même vers l'ouverture. */
  wall(row) {
    const hit = row.shut.some((l) => { const [a, b] = span(l); return this.x > a - RADIUS * 0.5 && this.x < b + RADIUS * 0.5; });
    if (!hit) return false;
    this.z = row.z - RADIUS - 1e-6;
    this.vz = -0.5;
    const again = this.struck === row;
    if (again) this.slip = row;
    Object.assign(this, { struck: row, shock: this.t, chain: 0, clean: false });
    this.game.sound('cogne', Math.sign(this.x));
    if (!again && this.bag.length) {
      this.lost = { id: this.bag.pop(), at: this.t, slot: this.bag.length };
      this.game.say('BONUS PERDU', GIFTS[this.lost.id].name, 1.6, null);
    }
    return true;
  }
  pass(row) {
    const { game } = this, spot = row.spots.find((q) => Math.abs(this.x - LANES[q.lane]) < REACH), gate = this.choice;
    row.at = this.t;
    row.done = !!spot && (!row.gate || row.lit);
    row.took = row.done ? spot.lane : null;
    if (row.gate) return this.pick(row, spot);
    if (!row.done) { this.chain = 0; this.clean = false; return void game.say('BOBINE MANQUÉE', 'PAS DE COURANT, PAS DE BONUS', 1.5, null); }
    this.chain++;
    this.taken++;
    this.pay(VALUE);
    game.sound('contact', this.chain);
    const all = this.rows.filter((r) => r.part === row.part && !r.gate);
    if (all.every((r) => r.done)) { gate.lit = true; game.sound('ready'); this.offer('CHOISISSEZ VOTRE CÔTÉ'); }
    else if (all.every((r) => r.done !== false)) this.offer('ENCORE UNE BOBINE');
  }
  pay(n) { this.gain += n; this.game.score += n; }
  /** Le choix : le bonus traversé est à nous, s'il est allumé. */
  pick(row, spot) {
    const { game, bag, ids } = this, next = this.choice;
    if (row.done) {
      bag.push(spot.id);
      game.sound('contact', 9);
      game.say(GIFTS[spot.id].name, GIFTS[spot.id].text, 1.9, null);
    }
    // On ne propose jamais ce que l'on porte déjà.
    if (next) next.spots.forEach((q, i) => { const other = next.spots[1 - i].id; if (bag.includes(q.id)) q.id = ids.find((k) => k !== other && !bag.includes(k) && !row.spots.some((o) => o.id === k)) ?? ids.find((k) => k !== other && !bag.includes(k)); });
    if (next || !this.clean || !row.done) return;
    // Rien manqué, rien touché : la machine rend une bille ; bourse pleine, des points.
    const { purse } = game;
    if (purse && purse.n < purse.max) { purse.n++; purse.won++; game.wonAt = game.now; game.say('PARCOURS PARFAIT', 'UNE BILLE GAGNÉE', 2.8, 'jackpot'); game.sound('gagne'); }
    else { this.pay(CLEAN); game.say('PARCOURS PARFAIT', '5 000 000', 2.8, 'jackpot'); game.sound('fanfare', 0); }
  }
}
