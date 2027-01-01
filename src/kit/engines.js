// Le mécanisme propre à chaque table, et ses règles. Rangé, il n'existe pas pour la bille ; réveillé, il change ce que l'on en fait :
//  train fantôme (la Foire) : un wagon avale la bille et la dépose au batteur du haut
//  aiguille (l'Automate) : elle emporte la bille autour du cadran ; l'heure où on la lâche est la visée
//  écluse (le Léviathan) : elle se remplit sous la bille ; un batteur la vide, l'autre la verse sur le rail
//  totem (le Volcan) : chaque coup tourne la face que paiera le temple
//  amarrage (Titan) : une bille retenue au milieu, à percuter avec une autre
import { Wall } from '../physics/shapes.js';
import { AXIS, RIGHT } from './cabinet.js';
import { touched } from './act.js';
import { money } from './game.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const toward = (v, goal, step) => v + clamp(goal - v, -step, step);
const free = (b) => !b.held && !b.captive && !b.locked && !b.track && !b.deep && b.z < 0.03 && b.z > 0;
const REST = { vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0 };

export const RAIL = { y: 0.585, from: 0.42, to: 0.13, drop: [0.05, 0.562] };
function train() {
  return {
    kind: 'train', out: false, rise: 0, x: RAIL.from, way: -1, v: 0, ball: null, at: 0,
    tend(dt, world) {
      this.rise = toward(this.rise, this.out || this.ball ? 1 : 0, dt / 0.4);
      if (this.ball && this.ball.held !== this) this.ball = null;
      if (this.rise < 1) { if (!this.rise) (this.x = RAIL.from), (this.way = -1); return; }
      this.v = toward(this.v, this.ball ? -0.42 : 0.07 * this.way, dt * 1.6);
      this.x = clamp(this.x + this.v * dt, RAIL.to, RAIL.from);
      if (this.ball) return;
      if (this.x <= RAIL.to) this.way = 1;
      if (this.x >= RAIL.from) this.way = -1;
      for (const b of world.balls) {
        if (!free(b) || Math.hypot(b.x - this.x, b.y - RAIL.y) > 0.031) continue;
        Object.assign(this, { ball: b, at: 0 });
        b.held = this;
        return world.emit('train', { name: 'monte', ball: b, x: this.x, y: RAIL.y, strength: 1 });
      }
    },
    step(b, dt, world) {
      this.at += dt;
      if (this.x > RAIL.to + 0.002 && !this.hop) return void Object.assign(b, REST, { x: b.x + (this.x - b.x) * Math.min(1, dt * 30), y: b.y + (RAIL.y - b.y) * Math.min(1, dt * 30), z: 0.027 });
      // Au bout de la voie, le wagon bascule : la bille saute vers le batteur du haut.
      this.hop = Math.min(1, (this.hop ?? 0) + dt / 0.42);
      const k = this.hop, [x, y] = RAIL.drop;
      Object.assign(b, REST, { x: RAIL.to + (x - RAIL.to) * k, y: RAIL.y + (y - RAIL.y) * k, z: 0.027 - 0.0135 * k + 0.03 * Math.sin(Math.PI * k) });
      if (k < 1) return;
      Object.assign(b, { held: null, vy: -0.08 });
      Object.assign(this, { ball: null, hop: 0, out: false });
      world.emit('train', { name: 'depose', ball: b, x: b.x, y: b.y, strength: 1 });
    },
    clear() { if (this.ball) Object.assign(this.ball, { held: null }); Object.assign(this, { out: false, ball: null, hop: 0 }); },
  };
}

export const DIAL = { x: AXIS, y: 0.415, r: 0.05 };
/** Heures utiles, et le tir qu'elles atteignent (balancier arrêté) : mesurées par `tools/engins.mjs`. */
export const HOURS = [{ at: 8.27, shot: 'escalier', text: '8 H ET QUART' }, { at: 8.8, shot: 'goupille', text: '9 H MOINS DIX' }, { at: 9.23, shot: 'coeur', text: '9 H ET QUART' }, { at: 9.95, shot: 'passe', text: '10 H' }];
export const hourAngle = (h) => Math.PI / 2 - (h * Math.PI) / 6;
function needle(table) {
  return {
    kind: 'aiguille', out: false, rise: 0, ball: null, angle: Math.PI / 2, at: 0, goal: 0,
    get hour() { return (((Math.PI / 2 - this.angle) * 6) / Math.PI % 12 + 12) % 12; },
    tend(dt, world) {
      this.rise = toward(this.rise, this.out || this.ball ? 1 : 0, dt / 0.4);
      if (this.ball && this.ball.held !== this) this.ball = null;
      if (!this.ball) this.angle -= dt * 0.25;
      if (!this.out || this.ball || this.rise < 1 || table.well.open) return;
      for (const b of world.balls) {
        const dx = b.x - DIAL.x, dy = b.y - DIAL.y;
        if (!free(b) || Math.hypot(dx, dy) > 0.047 || b.speed > 2.2 || world.time < (b.thrown ?? -9) + 0.8) continue;
        Object.assign(this, { ball: b, at: 0, angle: Math.atan2(dy, dx) });
        b.held = this;
        return world.emit('aiguille', { name: 'prise', ball: b, x: b.x, y: b.y, strength: 1 });
      }
    },
    step(b, dt, world) {
      this.at += dt;
      this.angle -= (dt * 2 * Math.PI) / 4.4;
      const k = Math.min(1, dt * 14);
      Object.assign(b, REST, { x: b.x + (DIAL.x + DIAL.r * Math.cos(this.angle) - b.x) * k, y: b.y + (DIAL.y + DIAL.r * Math.sin(this.angle) - b.y) * k, z: 0.0135 });
      if (this.at > 0.3) Object.assign(b, { x: DIAL.x + DIAL.r * Math.cos(this.angle), y: DIAL.y + DIAL.r * Math.sin(this.angle) });
      if (this.at > 8.8) this.press(world);
    },
    press(world, side, speed = 2.8) {
      const b = this.ball;
      if (!b || this.at < 0.35) return false;
      Object.assign(b, { held: null, vx: speed * Math.sin(this.angle), vy: -speed * Math.cos(this.angle), thrown: world.time });
      this.ball = null;
      world.emit('kick', { name: 'aiguille', x: b.x, y: b.y, strength: 1 });
      world.emit('aiguille', { name: 'lachee', ball: b, x: b.x, y: b.y, strength: 1 });
      return true;
    },
    clear() { if (this.ball) Object.assign(this.ball, { held: null }); Object.assign(this, { out: false, ball: null }); },
  };
}

export const SAS = { x: 0.034, y: 0.895, spill: [0.04, 0.8, 0.1465], full: 4 };
function lock(table) {
  return {
    kind: 'ecluse', out: false, rise: 0, ball: null, at: 0,
    get level() { return this.ball ? clamp(1 + Math.floor(this.at / 0.85), 1, SAS.full) : 0; },
    tend(dt, world) {
      this.rise = toward(this.rise, this.out || this.ball ? 1 : 0, dt / 0.3);
      if (this.ball && this.ball.held !== this) this.ball = null;
      if (!this.out || this.ball || this.rise < 1) return;
      for (const b of world.balls) {
        if (!free(b) || b.x > 0.062 || Math.abs(b.y - SAS.y) > 0.018 || world.time < (b.thrown ?? -9) + 1) continue;
        Object.assign(this, { ball: b, at: 0 });
        b.held = this;
        return world.emit('sas', { name: 'ferme', ball: b, x: SAS.x, y: SAS.y, strength: 1 });
      }
    },
    step(b, dt, world) {
      const was = this.level;
      this.at += dt;
      const k = Math.min(1, dt * 12);
      Object.assign(b, REST, { x: b.x + (SAS.x - b.x) * k, y: b.y + (SAS.y - b.y) * k, z: 0.0135 + 0.11 * clamp(this.at / 3.4, 0, 1) });
      if (this.level > was) world.emit('sas', { name: 'cran', ball: b, x: SAS.x, y: SAS.y, strength: 0.4 });
      if (this.at > 8) this.leave(world, 'deborde', { z: 0.0135, vy: 1.7 });
    },
    leave(world, name, to) {
      const b = this.ball, { level } = this;
      Object.assign(b, { held: null, thrown: world.time }, to);
      Object.assign(this, { ball: null, last: level });
      world.emit('sas', { name, ball: b, level, x: SAS.x, y: SAS.y, strength: 1 });
      return true;
    },
    /** Batteur gauche : la porte basse. Batteur droit, sas plein : la cuve bascule sur le rail. */
    press(world, side) {
      if (!this.ball || this.at < 0.4) return false;
      if (side < 0) { if (this.level < SAS.full) return false; const [x, y, z] = SAS.spill; return this.leave(world, 'verse', { x, y, z, vy: -0.35, branch: table.ramps.retour }); }
      return this.leave(world, 'vide', { z: 0.0135, vy: -0.9 });
    },
    clear() { if (this.ball) Object.assign(this.ball, { held: null, z: 0.0135 }); Object.assign(this, { out: false, ball: null }); },
  };
}

/** Trapu exprès : le rail de la liane passe juste au-dessus, bas de la bille à 44 mm. */
export const TOTEM = { x: RIGHT - 0.01, y: 0.495, r: 0.018, top: 0.036 };
export const FACES = [['LE SOLEIL', '1 500 000 POINTS'], ['LE JAGUAR', 'LES DEUX RENVOIS'], ['LA PLUIE', 'BILLE PROTÉGÉE 15 s'], ['L’OR', 'UN PAS VERS LE FINAL']];
function totem(p) {
  const s = p.add(new Wall([TOTEM.x, TOTEM.y], [TOTEM.x, TOTEM.y], { z1: TOTEM.top, r: TOTEM.r, material: 'wood', name: 'totem', cool: 0 }));
  const T = {
    kind: 'totem', out: true, rise: 1, face: 0, turn: 0, shape: s, ball: null,
    tend(dt) { s.cool -= dt; this.turn += (this.goal - this.turn) * (1 - Math.exp(-dt * 11)); },
    goal: 0, clear() {},
  };
  s.onHit = (b, c, hard, world) => {
    if (s.cool > 0 || hard < 0.25) return;
    s.cool = 0.35;
    const way = b.y > TOTEM.y ? -1 : 1;
    T.goal += way;
    T.face = ((T.goal % 4) + 4) % 4;
    world.emit('totem', { name: 'totem', ball: b, shape: s, strength: hard, x: b.x, y: b.y });
  };
  return T;
}

export const DOCK = { x: 0.24, y: 0.55, power: 4 };
function dock(p) {
  const m = Object.assign(p.magnet('amarre', DOCK.x, DOCK.y), { buried: true }); // sans pièce dans le décor : le mécanisme se dessine lui-même
  return {
    kind: 'amarrage', out: false, rise: 0, ball: null, shot: null, firedAt: -9, at: 0,
    tend(dt, world) {
      this.rise = toward(this.rise, this.out || this.ball ? 1 : 0, dt / 0.3);
      m.power = 0;
      const b = this.ball;
      if (b) {
        this.at += dt;
        Object.assign(m, { power: DOCK.power, only: b }); // elle seule : sinon il freinerait aussi celle qui vient la percuter
        const gone = !world.balls.includes(b) || b.held || Math.hypot(b.x - DOCK.x, b.y - DOCK.y) > 0.05;
        // Percutée : l'aimant lâche dans l'instant, sinon il garderait l'élan pour lui.
        if (!gone && !(this.at > 0.5 && b.speed > 0.42)) return;
        Object.assign(this, { ball: null, shot: gone && b.held ? null : b, firedAt: world.time, out: false });
        m.power = 0;
        return world.emit('capture', { name: 'lancee', ball: b, x: b.x, y: b.y, strength: 1 });
      }
      if (!this.out || this.rise < 1) return;
      for (const o of world.balls) {
        if (!free(o) || o.speed > 1.7 || Math.hypot(o.x - DOCK.x, o.y - DOCK.y) > 0.036) continue;
        Object.assign(this, { ball: o, at: 0 });
        return world.emit('capture', { name: 'amarree', ball: o, x: o.x, y: o.y, strength: 1 });
      }
    },
    release() { Object.assign(this, { ball: null, out: false }); m.power = 0; },
    clear() { this.release(); this.shot = null; },
  };
}
const MAKE = { train, aiguille: needle, ecluse: lock, totem, amarrage: dock };
/** Pose le mécanisme `kind` dans le plan `p`. */
export function engine(p, kind) {
  p.engine = MAKE[kind](p);
  p.device((dt, world) => p.engine.tend(dt, world));
  return p.engine;
}

/**
 * Règles du mécanisme. `E` : { key, name, sub, arm: [tirs qui le réveillent], need, span (s), avoid: [tirs qu'il gênerait], aim: consigne une fois la bille prise, won: titre }
 * Une étape de mission `{ shots: [E.key], do: 'rouse' }` le réveille elle-même, autant de fois qu'il faut.
 */
export const WithEngine = (Base, E) => class extends Base {
  shut() {
    super.shut();
    Object.assign(this, { gear_: { on: false, prime: 0, wins: 0, until: 0, hot: 0, goal: null, again: 0, faces: new Set(), presses: [] } });
    this.table.engine.clear();
  }
  get machine() { return this.gear_; }
  get spec() { return E; }
  /** Peut-il sortir maintenant ? */
  get roomy() {
    const own = this.nested && this.aims().includes(E.key);
    return !this.over && !this.tilted && !this.open && !this.multi && !this.twist && (own || !(this.nested && (this.task.time || this.task.own || E.avoid?.some((k) => this.aims().includes(k)))));
  }
  rouse() {
    const q = this.gear_;
    if (q.on || E.key === 'totem') return;
    Object.assign(q, { on: true, prime: 0, until: this.now + E.span, hot: 0, goal: null });
    this.table.engine.out = true;
    if (this.message?.until > this.now + 1 && this.nested) return; // la mission parle d'abord
    this.say(E.name, E.sub, 3, null);
    this.sound('mode');
  }
  stow() {
    const q = this.gear_;
    Object.assign(q, { again: q.on ? this.now + 3 : q.again, on: false, hot: 0, goal: null });
    this.table.engine.clear();
  }
  /** Mécanisme réussi. */
  mastered(points, sub = null) {
    const q = this.gear_;
    q.wins++;
    Object.assign(q, { on: false, hot: 0, goal: null, again: this.now + 3 });
    if (E.key !== 'totem') this.table.engine.out = false;
    this.win(E.won, points, sub ?? money(points), null, 'super');
    if (this.nested) { if (this.aims().includes(E.key)) this.hit(E.key, null, true); else this.deal(this.hatch.full * 0.5); }
    else this.tally?.();
  }
  on(e) {
    super.on(e);
    if (this.over || this.tilted) return;
    const q = this.gear_, keys = [this.made, touched(e)].filter(Boolean), M = this.table.engine, { on } = q;
    if (!q.on && E.arm && !(this.now < q.again) && keys.some((k) => E.arm.includes(k)) && this.roomy) {
      if (++q.prime >= E.need) return this.rouse();
      if (!this.nested && !this.mode) this.say(E.name, `ENCORE ${E.need - q.prime}`, 1.4);
    }
    if (this.seize?.(e, keys, on)) return; // son grand moment le remplace (moments.js)
    this[`_${E.key}`]?.(e, keys, q, M); // une table peut décrire le sien elle-même
  }
  _train(e, keys, q) {
    if (e.type === 'train' && e.name === 'monte') { this.protect(); this.say('EN VOITURE !', 'IL VOUS MÈNE AU BATTEUR DU HAUT', 2.4, null); }
    if (e.type === 'train' && e.name === 'depose') { q.hot = this.now + 5; this.protect(); this.say('À VOUS !', 'BATTEUR DU HAUT : LE GRAND HUIT', 2.4, null); this.sound('ready'); }
    if (this.now < q.hot && keys.some((k) => ['russes', 'tour', 'roue', 'zora', 'orbite-g', 'orbite-d'].includes(k))) this.mastered(keys.includes('russes') ? 6000000 : 2500000, keys.includes('russes') ? 'LE GRAND HUIT, D’EN HAUT !' : null);
  }
  _aiguille(e, keys, q, M) {
    if (e.type === 'aiguille' && e.name === 'prise') {
      q.goal = HOURS[Math.floor(this.now * 200) % HOURS.length];
      M.goal = q.goal.at;
      this.stopped = Math.max(this.stopped, this.now + 12); // le balancier s'arrête pour laisser passer
      this.protect();
      this.say('L’AIGUILLE VOUS TIENT', `LÂCHEZ À ${q.goal.text}`, 5, null);
    }
    if (e.type === 'aiguille' && e.name === 'lachee') q.hot = this.now + 2.2;
    if (this.now < q.hot && q.goal && keys.includes(q.goal.shot)) { if (!this.nested) { this.hour = Math.min(12, this.hour + 2); this.noon ||= this.hour === 12; } this.mastered(4000000, 'À L’HEURE JUSTE'); }
  }
  _ecluse(e, keys, q) {
    if (e.type !== 'sas') return;
    if (e.name === 'ferme') { this.protect(); this.say('L’ÉCLUSE SE REMPLIT', 'GAUCHE : VIDER · DROITE : VERSER', 4, null); }
    if (e.name === 'cran') { this.sound('step', this.table.engine.level); if (this.table.engine.level === SAS.full) this.say('L’ÉCLUSE EST PLEINE', 'BATTEUR DROIT, VITE !', 3, null); }
    if (e.name === 'vide') { this.add(300000 * e.level); this.say('VANNE BASSE', money(300000 * e.level), 1.8, null); this.stow(); }
    if (e.name === 'deborde') { this.say('ELLE DÉBORDE…', 'LE LOT EST PERDU', 2, null); this.sound('drain'); this.stow(); }
    if (e.name === 'verse') { this.swell = 2; this.mastered(4000000, this.nested ? null : 'LE PROCHAIN JACKPOT COMPTE DOUBLE'); }
  }
  _totem(e, keys, q, M) {
    if (e.type === 'totem') { this.add(50000); this.sound('step', M.face); if (!this.nested || !this.aims().includes('totem')) this.say(`LE TOTEM : ${FACES[M.face][0]}`, `LE TEMPLE PAIERA : ${FACES[M.face][1]}`, 1.8, null); q.lit = true; }
    if (!q.lit || !keys.includes('temple') || this.multi) return;
    const [name, gift] = FACES[M.face];
    q.lit = false;
    q.faces.add(M.face);
    if (M.face === 0) this.add(1500000);
    if (M.face === 1) this.kickback = { g: true, d: true };
    if (M.face === 2) this.saveUntil = Math.max(Number.isFinite(this.saveUntil) ? this.saveUntil : 0, this.now + 15);
    if (M.face === 3) this.nested ? this.deal(this.hatch.full * 0.4) : this.nudgeSeal?.();
    this.after(1.4, () => this.say(name, gift, 1.8, null));
    if (q.faces.size >= 3) { q.faces.clear(); this.mastered(4000000, 'TROIS FACES HONORÉES'); }
  }
  _amarrage(e, keys, q, M) {
    if (e.type === 'capture' && e.name === 'amarree') {
      this.magnetOff = q.until = this.now + 25;
      if (this.playing.filter((b) => !b.held).length + this.queue.length < 2) this.serve(true);
      this.saveUntil = Math.max(Number.isFinite(this.saveUntil) ? this.saveUntil : 0, this.now + 12);
      this.say('CAPSULE AMARRÉE', 'PERCUTEZ-LA AVEC L’AUTRE BILLE', 4, null);
    }
    if (e.type === 'capture' && e.name === 'lancee') { this.magnetOff = 0; if (!M.shot) return this.stow(); q.hot = this.now + 3; this.say('CAPSULE LANCÉE !', 'OÙ VA-T-ELLE ?', 1.4, null); this.sound('fanfare', 0); }
    if (this.now < q.hot && M.shot && e.ball === M.shot && keys.some((k) => ['titan', 'fusee', 'signal', 'saturne', 'trou', 'orbite-g', 'orbite-d'].includes(k))) { M.shot = null; this.mastered(keys.includes('fusee') ? 8000000 : 4000000, keys.includes('fusee') ? 'AMARRAGE PARFAIT' : null); }
  }
  tick(now) {
    super.tick(now);
    const q = this.gear_, M = this.table.engine, ups = this.world.flippers.map((f) => f.pressed);
    const press = this.world.flippers.filter((f, i) => ups[i] && !q.presses[i]);
    q.presses = ups;
    if (press.length && M.ball && M.press) M.press(this.world, press[0].side);
    if (!q.on) { if (this.nested && this.task?.do === 'rouse' && now > q.again && this.roomy && this.begun === this.task) this.rouse(); return; }
    if (E.key === 'amarrage' && M.ball && !this.queue.length && this.playing.every((b) => b === M.ball || b.held)) M.release(); // elle est seule : on la rend
    if (M.ball) return;
    if (q.hot ? now > q.hot : now > q.until) this.stow();
  }
  surprise() { if (!this.gear_.on) super.surprise(); }
  ready() { super.ready(); this.stow(); }
  tilts() { super.tilts?.(); this.stow(); }
  paused() { return super.paused() || !!this.table.engine.ball; }
};
