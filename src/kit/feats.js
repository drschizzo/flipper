// Ce que l'on joue dans un grand moment : onze façons d'employer deux boutons (la douzième, la serrure, est dans lock.js).
// Chacune se gagne en dix à quinze secondes et se perd sans dommage. Règles seules, au pas fixe ; l'image est dans view/moments/.
import { IN, OUT } from './moment.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** Hasard tiré d'une graine : même partie, même tirage. */
const dice = (seed) => { let s = (Math.floor(seed) % 2147483646) + 1; return () => ((s = (s * 48271) % 2147483647) - 1) / 2147483646; };

class Feat {
  constructor(game, seed, { limit = 15, need = 1, ...o } = {}) {
    Object.assign(this, { game, r: dice(seed), limit, need, o, t: 0, clock: 0, mode: 'entre', since: 0, out: 0, held: [false, false], got: 0, goodAt: -9, badAt: -9, side: 0 });
    for (let i = 0; i < 4; i++) this.r();
  }
  get won() { return this.mode === 'gagne'; }
  get leaving() { return this.out > 0; }
  get done() { return this.out >= OUT; }
  /** Ce qui presse : 0, rien ; 1, c'est fini. */
  get near() { return Math.min(1, this.clock / this.limit); }
  get live() { return this.mode === 'joue'; }
  ring(what, n = 0) { this.game?.sound('exploit', { what, n, voice: this.voice }); }
  turn(mode) { Object.assign(this, { mode, since: 0 }); }
  win() { this.turn('gagne'); this.ring('gagne'); }
  lose() { this.turn('perdu'); this.ring('perdu'); }
  good(level = this.got) { this.goodAt = this.t; this.ring('bon', level); }
  bad() { this.badAt = this.t; this.ring('faux'); }
  hold(side, on) {
    const fresh = on && !this.held[side];
    this.held[side] = on;
    if (fresh && this.live) { this.side = side; this.press?.(side); }
  }
  /** Ce que poussent les deux boutons : -1, 0 ou 1. */
  get push() { return this.live ? (this.held[1] ? 1 : 0) - (this.held[0] ? 1 : 0) : 0; }
  step(dt) {
    this.t += dt;
    this.since += dt;
    if (this.leaving) return void ((this.out += dt), this.idle?.(dt));
    if (this.mode === 'entre') { this.idle?.(dt); if (this.t >= IN) this.turn('joue'), this.open?.(); return; }
    if (!this.live) { this.idle?.(dt); if (this.since > (this.won ? 1.25 : 0.95)) this.out = dt; return; }
    this.clock += dt;
    this.play(dt);
    if (this.live && this.clock >= this.limit) this.lose();
  }
}

/** Écouter, puis rejouer. `phrases` : longueurs ; `mirror` : rejouer à l'envers, main pour main ; `chords` : des notes se prennent à deux mains. */
export class Echo extends Feat {
  constructor(game, seed, o) {
    super(game, seed, { limit: 21, phrases: [2, 3, 4], beat: 0.46, ...o });
    const { phrases, chords } = this.o;
    Object.assign(this, { need: phrases.length, airs: phrases.map((n) => this.air(n, chords)), k: 0, i: 0, say: 'dit', next: IN + 0.35, lit: [-9, -9], mine: [-9, -9], hand: null, tone: 0 });
  }
  air(n, chords) {
    const a = Array.from({ length: n }, () => (chords && this.r() < 0.34 ? 2 : this.r() < 0.5 ? 0 : 1));
    if (a.every((v) => v === a[0])) a[n - 1] = a[0] === 1 ? 0 : 1; // jamais une seule touche
    return a;
  }
  get air_() { return this.airs[Math.min(this.k, this.need - 1)]; }
  sing(note, mine) { for (const s of [0, 1]) if (note === 2 || note === s) this[mine ? 'mine' : 'lit'][s] = this.t; this.ring('note', { note, step: this.i, mine }); }
  press(side) {
    if (this.say !== 'redit') return;
    if (this.hand) { if (this.hand.side !== side) this.strike(2); return; }
    if (this.o.chords) this.hand = { side, at: this.t };
    else this.strike(side);
  }
  strike(note) {
    this.hand = null;
    const want = this.air_[this.i], asked = this.o.mirror && want < 2 ? 1 - want : want;
    this.sing(note, true);
    this.quiet = this.t;
    if (note !== asked) { this.bad(); return void Object.assign(this, { say: 'dit', i: 0, next: this.t + 0.75 }); }
    if (++this.i < this.air_.length) return;
    this.got = ++this.k;
    if (this.k >= this.need) return this.win();
    this.good();
    Object.assign(this, { say: 'dit', i: 0, next: this.t + 0.7 });
  }
  play() {
    if (this.hand && this.t > this.hand.at + 0.07) this.strike(this.hand.side);
    if (!this.live) return;
    if (this.say === 'redit') { if (this.t > this.quiet + 3) Object.assign(this, { say: 'dit', i: 0, next: this.t }); return; } // il a oublié : on lui rejoue l'air
    if (this.t < this.next) return;
    if (this.i < this.air_.length) { this.sing(this.air_[this.i++], false); this.next = this.t + this.o.beat * (1 - 0.1 * this.k); return; }
    Object.assign(this, { say: 'redit', i: 0, quiet: this.t, hand: null });
  }
}

/** Frapper au bon moment : des coups arrivent à gauche ou à droite. `swap` : un côté après l'autre ; `both` : parfois les deux. */
export class Beat extends Feat {
  constructor(game, seed, o) {
    super(game, seed, { n: 12, faults: 4, from: 0.85, to: 0.52, window: 0.15, lead: 1.5, ...o });
    const { n, from, to, swap, both, lead } = this.o, marks = [];
    let at = IN + lead, side = this.r() < 0.5 ? 0 : 1;
    for (let i = 0; i < n; i++) {
      side = swap ? 1 - side : this.r() < 0.5 ? 0 : 1;
      const two = both && i > 2 && i % 4 === 3;
      for (const s of two ? [0, 1] : [side]) marks.push({ at, side: s, i, done: null, hitAt: -9, two });
      at += from + (to - from) * (i / (n - 1));
    }
    Object.assign(this, { marks, need: marks.length, limit: at + 2, missed: 0 });
  }
  get near() { return Math.min(1, this.missed / (this.o.faults + 1)); }
  press(side) {
    const m = this.marks.find((q) => q.side === side && q.done === null && Math.abs(this.t - q.at) <= this.o.window);
    if (!m) return this.fault(null, side);
    Object.assign(m, { done: true, hitAt: this.t });
    this.got++;
    this.goodAt = this.t;
    this.ring('coup', { side, i: m.i });
  }
  fault(m, side) {
    if (m) Object.assign(m, { done: false, hitAt: this.t });
    this.missed++;
    this.badAt = this.t;
    this.ring('rate', side);
    if (this.missed > this.o.faults) this.lose();
  }
  play() {
    for (const m of this.marks) if (this.live && m.done === null && this.t > m.at + this.o.window) this.fault(m, m.side);
    if (this.live && this.marks.every((m) => m.done !== null)) this.win();
  }
}

/** Viser en deux gestes : le viseur balaie ; un bouton fixe sa largeur, l'autre sa hauteur, et le coup part. */
export class Cross extends Feat {
  constructor(game, seed, o) {
    super(game, seed, { need: 3, limit: 17, fast: [2.1, 1.7], size: 0.3, drift: 0, fly: 0.5, ...o });
    Object.assign(this, { u: 0, v: 0, fixed: [false, false], phase: [this.r() * 6, this.r() * 6], shot: null, shots: 0, last: null });
    this.aim();
  }
  aim() {
    const { spots } = this.o;
    if (spots) return void (this.base = spots[(this.at_ = ((this.at_ ?? Math.floor(this.r() * spots.length)) + 1) % spots.length)]); // des cibles à places fixes
    const a = (this.turnA = (this.turnA ?? this.r() * 6) + 2.1 + this.r()); this.base = [0.62 * Math.cos(a), 0.55 * Math.sin(a)];
  }
  get target() { const { drift } = this.o, t = this.t; return [this.base[0] + drift * Math.sin(t * 0.9), this.base[1] + drift * 0.6 * Math.sin(t * 1.3 + 1)]; }
  press(side) {
    if (this.shot || this.fixed[side]) return;
    this.fixed[side] = true;
    this.ring('cale', side);
    if (this.fixed[0] && this.fixed[1]) { this.shot = { at: this.t, u: this.u, v: this.v, hit: null, n: this.shots++ }; this.ring('tir'); }
  }
  idle(dt) { this.sweep(dt); }
  sweep(dt) {
    const quick = 1 + 0.12 * this.got;
    for (const k of [0, 1]) if (!this.fixed[k]) this.phase[k] += this.o.fast[k] * quick * dt;
    this.u = Math.sin(this.phase[0]); this.v = 0.9 * Math.sin(this.phase[1]);
  }
  play(dt) {
    this.sweep(dt);
    const s = this.shot;
    if (!s || this.t < s.at + this.o.fly) return;
    const [x, y] = this.target;
    s.hit = Math.hypot(s.u - x, s.v - y) < this.o.size;
    Object.assign(this, { shot: null, last: { ...s, at: this.t, x, y }, fixed: [false, false] });
    if (!s.hit) return this.bad();
    if (++this.got >= this.need) return this.win();
    this.good();
    this.aim();
  }
}

/** La charge : on porte une lance ; à gauche elle plonge, à droite elle se lève. Trois passages, deux coups au but. */
export class Charge extends Feat {
  constructor(game, seed, o) {
    super(game, seed, { need: 2, limit: 30, passes: 3, span: 3.1, size: 0.3, ...o });
    Object.assign(this, { y: -0.2, vy: 0, pass: 0, at: IN + this.o.span + 0.3, phase: this.r() * 6, hits: [] });
  }
  get near() { return this.pass / this.o.passes; }
  /** Chemin fait dans ce passage, de 0 à 1. */
  get run() { return clamp(1 - (this.at - this.t) / this.o.span, 0, 1); }
  goal(t = this.t) { return 0.62 * Math.sin(t * 1.5 + this.phase); }
  play(dt) {
    this.vy += (this.push * 7 - 0.6 - this.vy * 3.2) * dt;
    this.y = clamp(this.y + this.vy * dt, -1, 1);
    if (Math.abs(this.y) === 1) this.vy = 0;
    if (this.t < this.at) return;
    const hit = Math.abs(this.y - this.goal()) < this.o.size;
    this.hits.push(hit);
    this.struck = { at: this.t, y: this.y, hit };
    this.pass++;
    this.at = this.t + this.o.span;
    if (hit) this.got++, this.good(); else this.bad();
    if (this.got >= this.need) this.win();
    else if (this.pass >= this.o.passes || this.got + this.o.passes - this.pass < this.need) this.lose();
  }
}

/** Lâcher au bon instant : la bille court dans un sens, la roue dans l'autre ; un bouton la fait tomber. */
export class Drop extends Feat {
  constructor(game, seed, o) {
    super(game, seed, { need: 3, limit: 16, ball: 2.3, wheel: -1.1, fall: 0.5, size: 0.36, ...o });
    Object.assign(this, { a: this.r() * 6, b: this.r() * 6, fallAt: null, landed: null, rest: 0 });
  }
  /** Écart entre la case d'or et l'endroit où tomberait la bille lâchée maintenant. */
  get off() { const { ball, wheel, fall } = this.o, d = this.a + ball * fall * 0.8 - (this.b + wheel * fall); return Math.atan2(Math.sin(d), Math.cos(d)); }
  press() { if (this.fallAt === null && !this.landed) { this.fallAt = this.t; this.ring('cale', 1); } }
  idle(dt) { this.move(dt); }
  move(dt) {
    const { ball, wheel, fall } = this.o;
    this.b += wheel * dt;
    if (this.landed) this.a += wheel * dt;
    else this.a += ball * dt * (this.fallAt === null ? 1 : 1 - 0.4 * clamp((this.t - this.fallAt) / fall, 0, 1));
  }
  /** 0 : en haut, sur le bord ; 1 : dans la case. */
  get down() { return this.landed ? 1 : this.fallAt === null ? 0 : clamp((this.t - this.fallAt) / this.o.fall, 0, 1); }
  play(dt) {
    this.move(dt);
    if (this.landed) { if (this.t > this.landed.at + 0.75) this.landed = null; return; }
    if (this.fallAt === null || this.t < this.fallAt + this.o.fall) return;
    const d = Math.atan2(Math.sin(this.a - this.b), Math.cos(this.a - this.b)), hit = Math.abs(d) < this.o.size;
    Object.assign(this, { fallAt: null, landed: { at: this.t, hit } });
    if (!hit) return this.bad();
    if (++this.got >= this.need) return this.win();
    this.good();
  }
}

/** Tenir en équilibre : rester `hold` secondes dans la zone. `k` : ce qui fait pencher (négatif, ce qui ramène) ; `gust(t, r)` : ce qui dérange ; `goal(t)` : la zone peut bouger. */
export class Poise extends Feat {
  constructor(game, seed, o) {
    super(game, seed, { limit: 15, hold_: 6, k: 2.2, drag: 1.1, push: 5.5, zone: 0.36, spills: 3, gust: () => 0, goal: () => 0, ...o });
    Object.assign(this, { x: 0, v: 0, kept: 0, spilt: 0, phase: this.r() * 6, tick: 0 });
  }
  get centre() { return this.o.goal(this.t, this.phase); }
  get inside() { return Math.abs(this.x - this.centre) < this.o.zone; }
  get share() { return Math.min(1, this.kept / this.o.hold_); }
  play(dt) {
    const { k, drag, push, gust, hold_, spills } = this.o;
    this.v += (k * this.x + this.push * push + gust(this.t, this.phase) - drag * this.v) * dt;
    this.x += this.v * dt;
    if (Math.abs(this.x) >= 1) {
      Object.assign(this, { x: Math.sign(this.x) * 0.98, v: -Math.sign(this.x) * 0.9, kept: Math.max(0, this.kept - 1) });
      this.bad();
      if (++this.spilt >= spills) return this.lose();
    }
    if (!this.inside) return;
    this.kept += dt;
    if (Math.floor(this.kept) > this.tick) this.ring('bon', this.tick = Math.floor(this.kept));
    if (this.kept >= hold_) this.win();
  }
}

/** Passages successifs à franchir : { at, hit } et la place de chacun. Commun à trois façons de piloter. */
class Course extends Feat {
  constructor(game, seed, o) {
    super(game, seed, { n: 8, miss: 3, gap: 1.25, first: 1.9, ...o });
    const { n, gap, first } = this.o;
    this.marks = Array.from({ length: n }, (_, i) => ({ at: IN + first + gap * i, hit: null, ...this.place(i) }));
    Object.assign(this, { need: n - this.o.miss, limit: IN + first + gap * n, lost: 0 });
  }
  get near() { return Math.min(1, this.lost / (this.o.miss + 1)); }
  get nextMark() { return this.marks.find((m) => m.hit === null) ?? null; }
  play(dt) {
    this.fly(dt);
    const m = this.nextMark;
    if (!m || this.t < m.at) return;
    m.hit = this.through(m);
    m.hitAt = this.t;
    if (m.hit) { this.got++; this.good(); } else { this.lost++; this.bad(); }
    if (this.lost > this.o.miss) return this.lose();
    if (m === this.marks.at(-1)) this.win();
  }
}
/** Le rouleau : un tube où la bille balance ; il faut prendre de l'élan, d'une paroi à l'autre. */
export class Tube extends Course {
  constructor(game, seed, o) { super(game, seed, { n: 9, miss: 3, gap: 1.12, first: 2.1, g: 8.2, power: 4.4, drag: 0.32, size: 0.48, ...o }); Object.assign(this, { a: 0, w: 0 }); }
  place(i) { this.way ??= this.r() < 0.5 ? -1 : 1; return { a: (i % 2 ? 1 : -1) * this.way * Math.min(1.25, 0.5 + 0.14 * i) }; }
  idle(dt) { this.fly(dt); }
  fly(dt) {
    const { g, power, drag } = this.o;
    this.w += (-g * Math.sin(this.a) + this.push * power - drag * this.w) * dt;
    this.a += this.w * dt;
    if (Math.abs(this.a) > 1.9) (this.a = Math.sign(this.a) * 1.9), (this.w *= -0.2);
  }
  through(m) { return Math.abs(this.a - m.a) < this.o.size; }
}
/** Deux rotors : chaque bouton porte d'un côté ; les deux font monter, aucun laisse tomber. */
export class Rotors extends Course {
  constructor(game, seed, o) { super(game, seed, { n: 8, miss: 3, gap: 1.35, first: 2, lift: 4.6, tilt: 2.6, g: 3.6, drag: 1.9, size: 0.42, ...o }); Object.assign(this, { x: 0, y: 0, vx: 0, vy: 0 }); }
  place(i) { const a = this.r() * 6.283; return { x: (i ? 0.66 : 0.35) * Math.cos(a), y: (i ? 0.46 : 0.2) * Math.sin(a) }; }
  fly(dt) {
    const { lift, tilt, g, drag } = this.o, [l, r] = this.held;
    this.vx += ((r ? tilt : 0) - (l ? tilt : 0) - drag * this.vx) * dt;
    this.vy += ((l || r ? lift : 0) + (l && r ? lift * 0.7 : 0) - g - drag * this.vy) * dt;
    this.x = clamp(this.x + this.vx * dt, -1, 1);
    this.y = clamp(this.y + this.vy * dt, -0.8, 0.8);
    if (Math.abs(this.y) === 0.8) this.vy = 0;
  }
  through(m) { return Math.hypot(this.x - m.x, this.y - m.y) < this.o.size; }
}
/** Monter, plonger : un bouton pour chaque. */
export class Rise extends Course {
  constructor(game, seed, o) { super(game, seed, { n: 9, miss: 3, gap: 1.15, first: 1.9, power: 7, drag: 3.4, size: 0.34, ...o }); Object.assign(this, { y: 0, vy: 0 }); }
  place(i) { this.up = i ? -Math.sign(this.up) * (0.3 + 0.45 * this.r()) : 0.3; return { y: this.up }; }
  fly(dt) { const { power, drag } = this.o; this.vy += (this.push * power - drag * this.vy) * dt; this.y = clamp(this.y + this.vy * dt, -1, 1); }
  through(m) { return Math.abs(this.y - m.y) < this.o.size; }
}

/** S'amarrer : dans le vide, rien ne freine. Un bouton pousse d'un côté, l'autre de l'autre ; les deux freinent l'approche. */
export class Dock extends Feat {
  constructor(game, seed, o) {
    super(game, seed, { limit: 17, power: 0.62, size: 0.2, soft: 0.2, ...o });
    const s = this.r() < 0.5 ? -1 : 1;
    Object.assign(this, { x: 0.75 * s, vx: -0.1 * s, z: 1, vz: 0.14, hits: 0 });
  }
  get brake() { return this.live && this.held[0] && this.held[1]; }
  play(dt) {
    const { power, size, soft } = this.o;
    this.vx += this.push * power * dt;
    this.x += this.vx * dt;
    if (Math.abs(this.x) > 1.1) (this.x = Math.sign(this.x) * 1.1), (this.vx *= -0.4);
    this.vz = clamp(this.vz + (this.brake ? -0.22 : 0.045) * dt, 0.03, 0.34);
    this.z -= this.vz * dt;
    if (this.z > 0) return;
    if (Math.abs(this.x) < size && this.vz < soft && Math.abs(this.vx) < 0.34) { this.got = 1; this.z = 0; return this.win(); }
    this.hits++;
    Object.assign(this, { z: 0.02, rebound: this.t, vx: this.vx * 0.5 });
    this.z = 0.45; this.vz = 0.1; // elle rebondit, et se représente
    this.bad();
  }
}

/** D'un astre à l'autre : la bille tourne autour de l'un ; un bouton la lâche, le suivant l'attrape si l'on a bien visé. */
export class Swing extends Feat {
  constructor(game, seed, o) {
    super(game, seed, { need: 5, limit: 18, orbit: 0.36, catch_: 0.5, spin: 3.3, speed: 2.1, ...o });
    let x = 0, y = 0;
    this.stars = [{ x, y }];
    const way = this.r() < 0.5 ? -1 : 1;
    for (let i = 0; i < this.need; i++) {
      if (this.o.rise) (x = i % 2 ? 0 : 0.8 * way * (i % 4 ? 1 : -1)), (y += 1);
      else (x += 1.15), (y = clamp(y + (this.r() - 0.5) * 1.5, -0.6, 0.6));
      this.stars.push({ x, y });
    }
    Object.assign(this, { at: 0, a: 2, way: 1, fly: null, x: 0, y: 0 });
    this.round(0);
  }
  round(dt) { const s = this.stars[this.at], { orbit, spin } = this.o; this.a += this.way * spin * dt; this.x = s.x + orbit * Math.cos(this.a); this.y = s.y + orbit * Math.sin(this.a); }
  idle(dt) { if (!this.fly) this.round(dt); }
  press() {
    if (this.fly) return;
    const { speed } = this.o;
    this.fly = { at: this.t, vx: -this.way * Math.sin(this.a) * speed, vy: this.way * Math.cos(this.a) * speed };
    this.ring('tir');
  }
  play(dt) {
    if (!this.fly) return this.round(dt);
    this.x += this.fly.vx * dt; this.y += this.fly.vy * dt;
    const n = this.stars[this.at + 1], d = Math.hypot(this.x - n.x, this.y - n.y), moving = (this.x - n.x) * this.fly.vx + (this.y - n.y) * this.fly.vy;
    if (d < this.o.catch_ && (moving >= 0 || d < this.o.orbit)) {
      this.at++; this.got++;
      this.way = this.o.rise ? -this.way : Math.sign((this.x - n.x) * this.fly.vy - (this.y - n.y) * this.fly.vx) || 1; // deux roues qui se suivent tournent à l'inverse
      this.a = Math.atan2(this.y - n.y, this.x - n.x);
      this.fly = null;
      if (this.got >= this.need) return this.win();
      return this.good();
    }
    if (this.t > this.fly.at + 0.95) { this.fly = null; this.bad(); }
  }
}

export const KINDS = { Beat, Charge, Cross, Dock, Drop, Echo, Poise, Rise, Rotors, Swing, Tube };
