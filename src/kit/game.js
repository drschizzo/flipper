// Règles communes : billes, relance, tilt, enchaînements, missions, multibilles, primes. Une table hérite de `Game`,
// décrit ses missions et ses multibilles, et ajoute ce qui n'appartient qu'à elle.
// Rien d'autre que des états : l'image, le son et l'afficheur lisent `message`, `scene`, `light()`, `music`.
import { DRAIN, LANE } from './cabinet.js';

const BALLS = 3;
export const SEALS = ['missions', 'grand', 'petit', 'jouet', 'adresse', 'folie'];
const SAVE = 14; // (s) relance offerte en début de bille
export const money = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ' ');
/** Des points en peu de signes : 12,5 M. */
export const millions = (n) => `${String(Math.max(0.1, Math.ceil(n / 1e5) / 10)).replace('.', ',')} M`;
export const allDown = (list) => list.every((d) => d.down);

/**
 * Description attendue (`rules`) :
 *  title, main : tirs principaux ; labels : { tir: [texte, points] } ; up : tirs comptés à la montée seulement
 *  modes : [{ name, goal, need, time, scene, lit | by | roam | each }]
 *  multis : { nom: { balls, title, sub, scene, jack: [tirs], value, step, superAfter, superShot, superValue, status } }
 *  final : { name, sub, shot, scene, win, winSub, balls }
 *  ledger : { hole: trou des missions, big, small: multibilles } — six sceaux de nature différente mènent au final
 */
export class Game {
  constructor(world, rules) {
    this.world = world;
    this.table = world.table;
    this.rules = rules;
    this.flash = new Map();
    this.sounds = [];
    this.message = null;
    this.scene = null;
    this.over = true;
    this.best = 0;
    this.reset();
    this.captive();
  }
  get now() { return this.world.time; }
  /** Billes en jeu : ni la captive, ni celles mises de côté. */
  get playing() { return this.world.balls.filter((b) => !b.captive && !b.locked); }
  get multiball() { return !!this.multi; }

  say(text, sub = '', time = 2, scene = null) {
    this.message = { text, sub, until: this.now + time };
    this.scene = scene ? { kind: scene, from: this.now, until: this.now + time } : null;
  }
  sound(kind, level = 0) { this.sounds.push({ kind, level }); }
  add(points) { if (!this.tilted) this.score += points; }

  reset() {
    Object.assign(this, {
      score: 0, ball: 0, extra: 0, multi: null, tilted: false, warnings: 0,
      mode: null, done: new Set(), choice: 0, finals: 0, modeLit: true, multis: 0,
      extraLit: false, inlanes: new Set(), bonus: 0, times: 1, burst: 0, anger: 0,
      queue: [], autoAt: 0, saveUntil: 0, combo: 0, comboUntil: 0, lastShot: null, skill: null, endAt: 0, magnetOff: 0, later: [],
      kickback: { g: true, d: true },
      seals: new Set(), top: 0, ease: { missions: 0, jouet: 0, adresse: 0 }, mystery: false, mysteries: 0, revealed: -9, extraGiven: false, swell: 0, wasNow: this.now,
    });
    this.fresh?.();
  }
  captive() {
    const c = this.table.captiveAt;
    if (c) this.world.addBall(c.x, c.y + 0.02).captive = true;
  }
  start() {
    const { world, table } = this;
    for (const b of [...world.balls]) world.removeBall(b);
    for (const h of Object.values(table.hole)) h.balls = [];
    this.reset();
    this.over = false;
    this.captive();
    this.next();
  }
  next() {
    this.ball++;
    Object.assign(this, { combo: 0, comboUntil: 0, lastShot: null, tilted: false, warnings: 0, saveUntil: Infinity, bonus: 0, times: 1, multi: null, endAt: 0, queue: [], later: [] });
    this.inlanes.clear();
    this.world.dead = false;
    this.ready?.();
    this.serve();
    this.boon?.ball();
    const n = this.purse?.free === false ? this.purse.n : 0; // dans la Descente, on compte ce qui reste
    this.say(n === 1 ? 'DERNIÈRE BILLE' : n ? `ENCORE ${n} BILLES` : `BILLE ${this.ball}`, 'TENEZ ESPACE PUIS LÂCHEZ', 4, this.rules.intro);
    this.sound('serve');
  }

  // ── Mécanismes
  serve(auto = false) { this.queue.push(auto); }
  /** Rend une bille par un autre chemin que le couloir. */
  after(delay, act) { this.later.push({ at: this.now + delay, act }); }
  raiseBank(name) { for (const d of this.table.drops) if (d.bank === name) d.down = false; }
  bank(name) { return this.table.drops.filter((d) => d.bank === name); }
  /** Envoie des billes neuves, sans jamais dépasser `n` billes en jeu. */
  fill(n) {
    const missing = n - this.playing.length - this.queue.length;
    for (let i = 0; i < missing; i++) this.serve(true);
  }
  begin(kind, n = this.rules.multis[kind]?.balls ?? 2, save = 16) {
    const m = this.rules.multis[kind];
    this.multi = { kind, ...m, from: this.now, hits: 0, super: false };
    this.multis++;
    if (this.rules.ledger && kind === this.rules.ledger.small) this.seal('petit');
    if (kind === 'folie') this.seal('folie');
    this.saveUntil = Math.max(Number.isFinite(this.saveUntil) ? this.saveUntil : 0, this.now + save);
    this.fill(n);
    if (!m) return;
    this.say(m.title, m.sub, 4, m.scene);
    this.sound('fanfare', 1);
  }

  // ── Tirs
  shot(name, points) {
    if (this.inside(name)) return;
    const [label, value] = this.rules.labels[name] ?? [name.toUpperCase(), 100000];
    this.chain(name);
    const won = (points ?? value) * this.combo;
    this.add(won);
    this.flash.set(name, this.now + 1);
    this.sound('shot', this.combo);
    if (this.special?.(name) || this.pays(name)) return;
    this.say(this.combo > 1 ? `ENCHAÎNEMENT ×${this.combo}` : label, money(won), 1.6);
  }
  /** Tout ce que ce tir rapporte à la fois : le final, sinon jackpot ET mission. Vrai s'il a payé. */
  pays(name) {
    if (this.final(name)) return true;
    const mission = this.mode && !this.mode.final ? this.mode : null, jack = this.jackpot(name), text = this.message, step = this.progress(name);
    if (jack && step && this.mode === mission) this.say(`${text.text} + MISSION`, `ENCORE ${mission.need - mission.count}`, 2.4, 'jackpot');
    return jack || step;
  }
  /** Un jackpot vaut plus quand autre chose court en même temps. */
  get stacked() { return 1 + (this.mode && !this.mode.final ? 1 : 0) + (this.machine?.on ? 1 : 0); }
  chain(name) {
    this.combo = this.now < this.comboUntil && name !== this.lastShot ? Math.min(7, this.combo + 1) : 1;
    this.comboUntil = this.now + 6;
    this.lastShot = name;
    this.bonus++;
    if (!this.nested && this.rules.ledger) {
      if (this.combo >= this.asks('adresse')) this.seal('adresse');
      if (this.mystery && name === this.rules.ledger.hole) this.reveal();
    }
  }
  /** Un même passage ne compte qu'une fois. */
  inside(name, gap = 0.7) {
    const last = this.flash.get(`tir ${name}`) ?? -1;
    if (this.now < last) return true;
    this.flash.set(`tir ${name}`, this.now + gap);
    return false;
  }
  jackpot(name) {
    const m = this.multi;
    if (!m?.jack) return false;
    if (m.super && name === m.superShot) {
      m.super = false;
      this.win('SUPER JACKPOT', m.superValue * Math.min(4, this.multis) * this.swollen(), null, m.scene, 'super');
      if (this.rules.ledger?.big === m.kind) this.seal('grand');
      return true;
    }
    if (m.super || !m.jack.includes(name)) return false;
    m.hits++;
    if (m.superShot && m.hits % m.superAfter === 0) m.super = true;
    const k = this.stacked, won = (m.value + m.step * m.hits) * k * this.swollen();
    this.win(k > 1 ? `JACKPOT ×${k}` : 'JACKPOT', won, m.super ? m.superSub : null);
    return true;
  }
  /** Un jackpot gonflé d'avance (l'écluse) ne sert qu'une fois. */
  swollen() { const k = this.swell || 1; this.swell = 0; return k; }

  // ── Le registre : six sceaux de nature différente, puis le final. Chaque final gagné relève les exigences.
  asks(key) { return key === 'adresse' ? Math.min(7, 4 + this.finals) - this.ease.adresse : Math.min(key === 'missions' ? 6 : 9, 3 + this.finals) - this.ease[key]; }
  /** Où en est chaque sceau : [fait, demandé]. */
  sealOf(key) {
    if (this.seals.has(key)) return [1, 1];
    if (key === 'missions') return [this.done.size, this.asks(key)];
    if (key === 'jouet') return [this.machine?.wins - this.top, this.asks(key)];
    return [0, 1];
  }
  seal(key) {
    if (this.nested || this.over || !this.rules.ledger || this.mode?.final || this.seals.has(key)) return;
    this.seals.add(key);
    this.add(1000000 * this.seals.size);
    const n = this.seals.size, name = this.rules.ledger.names[key];
    this.after(2.2, () => {
      if (this.mode?.final) return;
      n < 6 ? this.say(`SCEAU ${n} SUR 6`, name, 2.4, 'jackpot') : this.say(...this.rules.final.lit, 5, this.rules.final.scene);
      this.sound(n < 6 ? 'lock' : 'fanfare', n);
    });
    if (n === 6) this.modeLit = true;
  }
  /** Le mécanisme vient d'être réussi, une mission aussi : le compte y est-il ? */
  tally() {
    for (const key of ['missions', 'jouet']) { const [a, b] = this.sealOf(key); if (a >= b) this.seal(key); }
  }
  /** Un pas vers le sceau le plus proche. Rend ce qui a été facilité. */
  nudgeSeal() {
    const near = ['jouet', 'missions', 'adresse'].filter((k) => !this.seals.has(k) && this.asks(k) > (k === 'adresse' ? 2 : 1)).sort((a, b) => { const [p, q] = [this.sealOf(a), this.sealOf(b)]; return q[0] / q[1] - p[0] / p[1]; })[0];
    if (!near) return null;
    this.ease[near]++;
    this.tally();
    return this.rules.ledger.names[near];
  }
  /** Mystère : allumé par les quatre couloirs de retour, pris au trou des missions. */
  reveal() {
    this.mystery = false;
    this.revealed = this.now;
    const n = this.mysteries++, step = n % 2 === 0 ? this.nudgeSeal() : null, now = this.now;
    const lots = [
      () => { this.kickback = { g: true, d: true }; return 'RENVOIS RECHARGÉS'; },
      () => { this.saveUntil = Math.max(Number.isFinite(this.saveUntil) ? this.saveUntil : 0, now + 18); return 'BILLE PROTÉGÉE 15 s'; },
      () => { this.times = Math.min(8, this.times + 2); return `PRIME ×${this.times}`; },
      () => { if (this.extraGiven) return this.add(3000000), money(3000000); this.extraGiven = true; this.extra++; return 'BILLE EN PLUS'; },
      () => { this.swell = 2; return 'PROCHAIN JACKPOT DOUBLÉ'; },
      () => { this.add(2000000); return money(2000000); },
    ];
    this.say('MYSTÈRE', step ? `UN PAS DE MOINS : ${step}` : lots[Math.floor(now * 200) % lots.length](), 2.2, 'jackpot');
    this.sound('fanfare', 0);
  }
  win(text, points, sub = null, scene = 'jackpot', sound = 'jackpot') {
    this.add(points);
    this.say(text, sub ?? money(points), 2.4, scene);
    this.sound(sound);
    this.burst = this.now + 1.2;
  }

  // ── Missions
  get ready4final() { return this.done.size === this.rules.modes.length || this.seals.size === SEALS.length; }
  startMode() {
    // Le mystère s'annonce d'abord.
    if (this.now < this.revealed + 0.1) return this.after(2, () => { if (!this.mode && !this.over && !this.tilted && !this.multi?.final) this.startMode(); });
    const { modes } = this.rules;
    if (this.ready4final) return this.startFinal();
    while (this.done.has(this.choice)) this.choice = (this.choice + 1) % modes.length;
    const e = modes[this.choice];
    this.mode = { ...e, index: this.choice, count: 0, until: this.now + e.time, hit: new Set(), total: 0 };
    this.modeLit = false;
    this.say(e.name, e.goal, 3.6, e.scene);
    this.sound('mode');
    this.modeBegins?.(this.mode);
  }
  roamer() { const m = this.rules.main; return m[Math.floor(this.now / 6) % m.length]; }
  modeShots() {
    const m = this.mode;
    if (!m) return [];
    if (m.roam) return [this.roamer()];
    if (m.each) return m.each.filter((s) => !m.hit.has(s));
    return m.lit ?? [];
  }
  /** `name` : un tir, ou ce qu'attend le champ `by` d'une mission (cible, bouée…). */
  progress(name) {
    const m = this.mode;
    if (!m || m.final) return false;
    if (m.by ? m.by !== name : !this.modeShots().includes(name)) return false;
    m.hit.add(name);
    m.count = Math.min(m.need, m.count + 1);
    const won = m.need > 12 ? 100000 : 400000 + 200000 * m.count;
    m.total += won;
    this.add(won);
    if (m.count >= m.need) {
      this.done.add(m.index);
      this.mode = null;
      this.modeLit = true;
      this.win(this.rules.modeWon ?? 'MISSION RÉUSSIE', 3000000, null, m.scene);
      if (this.done.size === 3) this.extraLit = true;
      this.tally();
      if (this.ready4final) this.say(...this.rules.final.lit, 5, this.rules.final.scene);
      return true;
    }
    this.say(m.name, `${m.goal} · ENCORE ${m.need - m.count}`, 1.8, m.scene);
    this.sound('step', m.count);
    return true;
  }
  startFinal() {
    const f = this.rules.final;
    this.mode = { name: f.name, goal: 'TOUS LES TIRS', final: true, hit: new Set(), until: Infinity, need: this.rules.main.length, count: 0, scene: f.scene };
    this.modeLit = false;
    this.finalBegins?.();
    this.begin('final', f.balls ?? 4, 25);
    this.say(f.name, f.sub, 5, f.scene);
    this.sound('fanfare', 2);
  }
  final(name) {
    const m = this.mode, f = this.rules.final;
    if (!m?.final) return false;
    if (name === f.shot && m.count >= m.need) {
      const grand = this.done.size === this.rules.modes.length; // les six missions : un final deux fois plus grand
      this.finals++;
      this.done.clear();
      this.seals.clear();
      this.ease = { missions: 0, jouet: 0, adresse: 0 };
      this.top = this.machine?.wins ?? 0;
      this.mode = null;
      this.modeLit = true;
      this.multi = this.playing.length > 1 ? { kind: 'fete', from: this.now, hits: 0 } : null;
      this.win(f.win, grand ? 100000000 : 50000000, grand ? 'LES SIX MISSIONS : 100 000 000' : f.winSub, 'jackpot', 'super');
      return true;
    }
    if (!this.rules.main.includes(name) || m.hit.has(name)) return false;
    m.hit.add(name);
    m.count++;
    this.win('TOUCHÉ', 2500000, m.count < m.need ? `ENCORE ${m.need - m.count}` : f.last, f.scene);
    return true;
  }

  /** Une secousse trop forte : la table s'éteint jusqu'à la perte de la bille. */
  tilt() {
    if (this.over || this.tilted) return;
    if (++this.warnings < 3) { this.sound('warning'); return this.say('ATTENTION', `SECOUSSE ${this.warnings} SUR 2`, 1.6); }
    this.tilted = true;
    this.world.dead = true;
    this.multi = null;
    this.mode = null;
    this.modeLit = true;
    this.tilts?.();
    for (const f of this.world.flippers) f.pressed = false;
    this.say('TILT', '', 5);
  }

  on(e) {
    // Les trous rendent toujours la bille, même table éteinte.
    if (e.type === 'hole' && (this.over || this.tilted)) return (this.letGo ?? ((h, b) => h.eject(b, 0.8))).call(this, e.hole, e.ball);
    if (this.over || this.tilted) return;
    if (this.event?.(e)) return;
    const now = this.now;
    switch (e.type) {
      case 'hit':
        if (e.other && e.strength > 0.35 && (e.ball.captive || e.other.captive)) this.captiveHit();
        return;
      case 'sling': return this.add(1010);
      case 'bumper':
        this.add(25000);
        if (!this.progress('bouee')) this.flash.set(e.name, now + 0.2);
        return;
      case 'spin':
        this.add(10000);
        this.progress('tourniquet');
        return;
      case 'target':
        if (e.name !== 'fond-captif') return this.shot(e.name);
        if (!this.inside('fond', 1)) this.win(this.rules.captiveBack ?? 'EN PLEIN DANS LE MILLE', 1000000);
        return;
      case 'tilt': return this.tilt();
      case 'hole': return e.hole.eject(e.ball, 1);
      case 'sensor': return this.sensor(e);
      default:
    }
  }
  captiveHit() {
    if (this.extraLit) {
      this.extraLit = false;
      this.extra++;
      this.say('BILLE EN PLUS', this.rules.extraSub ?? 'BIEN JOUÉ', 3, 'jackpot');
      return this.sound('fanfare', 0);
    }
    this.shot('captif');
  }
  sensor(e) {
    const n = e.name, b = e.ball, now = this.now;
    if (n in this.rules.labels) {
      // Une orbite compte à la montée seulement, pas à la descente ni au lancement.
      if (this.rules.up?.includes(n) && b.vy < 0.3) return;
      return this.shot(n);
    }
    if (n.startsWith('exterieur')) {
      this.add(50000);
      this.flash.set(n, now + 1.5);
      // Renvoi : une bobine sauve la bille du couloir extérieur, une fois, puis se recharge aux couloirs de retour.
      const side = n.at(-1);
      if (this.kickback[side] && b.vy < 0) {
        this.kickback[side] = false;
        b.vy = 2.3;
        b.vx = 0;
        this.say('RENVOI', 'REPRENEZ LA MAIN', 1.4);
        this.world.emit('kick', { name: n, x: b.x, y: b.y, strength: 1 });
      }
    }
    if (n.startsWith('retour')) {
      this.add(10000);
      this.inlanes.add(n);
      if (this.inlanes.size === 4) {
        this.inlanes.clear();
        this.times = Math.min(6, this.times + 1);
        const back = this.bout || (this.kickback.g && this.kickback.d);
        if (!this.bout) this.kickback = { g: true, d: true };
        this.say(`PRIME ×${this.times}`, back ? '' : 'RENVOIS RECHARGÉS', 1.6);
        this.sound('step', this.times);
        if (this.rules.ledger && !this.nested && !this.mystery) { this.mystery = true; this.say(`PRIME ×${this.times}`, `MYSTÈRE : ${this.rules.labels[this.rules.ledger.hole][0]}`, 2.4); }
      }
    }
  }

  update() {
    const { world, table } = this;
    const now = this.now;
    for (const m of table.magnets) if (now > this.magnetOff) m.power = 0;
    this.always?.(now);
    if (this.over || this.hush) return; // `hush` : la Descente a suspendu le temps, sur le seuil
    for (const l of this.later.filter((q) => now >= q.at)) (this.later.splice(this.later.indexOf(l), 1), l.act());
    this.tick?.(now);
    // La bille suivante attend que le couloir soit vide.
    const lane = world.balls.some((b) => b.x > LANE.wall && b.y < 0.5);
    if (this.queue.length && !lane) {
      world.addBall(LANE.x, LANE.rest + 0.001);
      this.autoAt = this.queue.shift() ? now + 0.6 : 0;
    }
    if (this.autoAt && now > this.autoAt) {
      this.autoAt = 0;
      table.plunger.holding = true;
      table.plunger.auto = 0.85;
    }
    if (this.saveUntil === Infinity && this.playing.some((b) => b.x < LANE.wall && b.y > 0.5)) {
      this.saveUntil = now + (this.bout ? 6 : SAVE);
      if (this.skill) this.skill.until = now + 7;
    }
    if (this.skill && now > this.skill.until) this.skill = null;
    // Pendant un multibille, le chrono de la mission attend : jouer les deux à la fois est le meilleur coup.
    if (this.mode && this.multi && Number.isFinite(this.mode.until)) this.mode.until += now - this.wasNow;
    this.wasNow = now;
    if (this.mode && now > this.mode.until) {
      if (!this.away?.() && !this.paused()) {
        this.say('TROP TARD', money(this.mode.total), 2, this.mode.scene);
        this.mode = null;
        this.modeLit = true;
        this.choice = (this.choice + 1) % this.rules.modes.length;
      } else this.mode.until = now + 0.5;
    }
    if (this.endAt) return this.ending(now);

    for (const b of [...world.balls]) {
      if (b.locked || b.held) b.mark = b.lair = null; // portée par un mécanisme, elle peut ressortir où elle est entrée
      if (b.captive || b.locked || b.held) continue;
      const lost = b.y < DRAIN || !Number.isFinite(b.x) || (!b.deep && b.z < -0.05) || b.y > 1.25 || b.x < -0.05 || b.x > 0.65 || b.z < -0.2;
      if (!lost) {
        // Bille immobile hors d'un batteur levé : les bobines tâtonnent, puis on la remplace.
        const cradled = world.flippers.some((f) => f.pressed);
        const waiting = (b.x > LANE.wall && b.y < 0.16) || b === world.table.engine?.ball; // au lanceur, ou tenue par le mécanisme
        // Immobile : à moins de 6 mm du même endroit, même si elle tremble.
        if (cradled || waiting || now < this.magnetOff || !b.mark || Math.hypot(b.x - b.mark.x, b.y - b.mark.y) > 0.006) b.mark = { x: b.x, y: b.y, at: now, tries: 0 };
        const still = now - b.mark.at;
        if (still > 2.5 * (b.mark.tries + 1)) (b.mark.tries++, this.search(b));
        // Filet de sécurité : une bille que les bobines font bouger sans la sortir d'une poche.
        if (cradled || waiting || now < this.magnetOff || !b.lair || Math.hypot(b.x - b.lair.x, b.y - b.lair.y) > 0.035) b.lair = { x: b.x, y: b.y, at: now };
        if (still < 9 && now - b.lair.at < 14) continue;
        this.lostStill = [b.x, b.y, b.z];
      }
      world.removeBall(b);
      this.gone?.(b);
      if (this.redo?.(lost)) continue;
      if (!this.tilted && this.saveUntil !== Infinity && (now < this.saveUntil || !lost || this.open)) { // fenêtre ouverte : la chute est acquise
        this.serve(true);
        if (lost) this.boon?.saved();
        if (!this.multi) (this.say('BILLE SAUVÉE', '', 1.8, this.rules.intro), (this.saveUntil = lost ? Math.min(this.saveUntil, now + 3) : this.saveUntil));
        continue;
      }
      if (lost && !this.tilted && this.playing.length && this.boon?.relay()) { this.serve(true); this.say('LA RELÈVE', 'ELLE REVIENT', 1.4); }
      const left = this.playing.length + this.queue.length;
      if (left === 1 && this.multi) this.calm();
      if (left) continue;
      this.fell?.(b);
      this.sound('drain');
      const won = this.tilted ? 0 : this.bonus * 25000 * this.times;
      this.add(won);
      if (this.mode && !this.mode.final) this.mode.until = Math.max(this.mode.until, now + 25);
      this.endAt = now + (this.tilted ? 1 : 2.6);
      if (!this.tilted) this.say(`PRIME ${money(won)}`, `${this.bonus} TIRS × ${this.times}`, 2.6);
    }
  }
  ending(now) {
    if (now < this.endAt) return;
    const { purse } = this;
    if (this.extra > 0) (this.extra--, this.ball--);
    else if (purse && !purse.free) purse.n--;
    if (purse ? purse.n > 0 : this.ball < (this.short ? 1 : BALLS)) return this.next();
    this.over = true;
    this.endAt = 0;
    const record = this.score > this.best;
    this.best = Math.max(this.best, this.score);
    this.say(record ? 'NOUVEAU RECORD' : 'PARTIE TERMINÉE', money(this.score), 6, 'jackpot');
    this.sound('over');
  }
  /** Fin de multibille. */
  calm() {
    if (this.mode?.final) (this.mode = null, this.modeLit = true, this.say(...this.rules.final.lost, 3, this.rules.final.scene));
    this.multi = null;
    this.calmed?.();
  }
  /** Le chrono d'une mission s'arrête quand la bille est prise dans un mécanisme. */
  paused() { return this.playing.every((b) => b.held || (b.x > LANE.wall && b.y < 0.2)); }
  search() {
    for (const d of this.table.drops) if (!d.name.startsWith('perle')) d.down = false;
    this.world.nudge(0.35, 0.35);
    this.world.unrest = 0;
  }

  get music() {
    if (this.over || this.tilted || this.endAt || this.hush || this.bout) return null; // porte fermée : plus que le battement
    if (this.mode?.final) return 'final';
    if (this.multi) return this.multi.music ?? 'multi';
    return this.place?.() ?? (this.mode ? 'mission' : 'calme');
  }
  /** Ligne du bas de l'afficheur. */
  status() {
    const { mode, multi } = this;
    const left = mode && Number.isFinite(mode.until) ? Math.max(0, Math.ceil(mode.until - this.now)) : 0;
    if (mode) return mode.final ? `${mode.name} · ${mode.need - mode.count} TIRS` : `${mode.goal} · ${mode.need - mode.count} · ${left} s`;
    if (multi) return multi.super ? multi.superSub : multi.status ?? 'MULTIBILLE';
    return this.where?.() ?? `BILLE ${this.ball}${this.times > 1 ? ` · PRIME ×${this.times}` : ''}`;
  }

  /** Vrai si ce tir rapporte quelque chose de particulier en ce moment. */
  wanted(shot) {
    const m = this.multi, f = this.rules.final;
    if (this.mode?.final) return this.mode.count >= this.mode.need ? shot === f.shot : this.rules.main.includes(shot) && !this.mode.hit.has(shot);
    if (this.modeShots().includes(shot) || (this.mystery && shot === this.rules.ledger?.hole)) return true;
    const own = this.wants?.(shot);
    if (own !== undefined && own !== null) return own;
    if (shot === 'captif') return this.extraLit || !!(m?.jack?.includes(shot) && !m.super);
    if (m?.super) return shot === m.superShot;
    return !!m?.jack?.includes(shot);
  }
  /** État d'un voyant (0..1). */
  light(name) {
    const now = this.now;
    const blink = (hz, share = 0.5) => ((now * hz) % 1 < share ? 1 : 0);
    const n = Number(name.at(-1));
    if (this.tilted) return 0;
    if (this.over) return (now * 0.9 + name.length * 0.13 + name.charCodeAt(name.length - 1) * 0.07) % 1 < 0.35 ? 0.9 : 0.08;
    if (now < this.burst) return blink(11);
    if (name.startsWith('fleche-')) {
      const shot = name.slice(7);
      if ((this.flash.get(shot) ?? 0) > now) return blink(9);
      if (this.wanted(shot)) return blink(2.6, 0.6);
      return now < this.comboUntil && this.lastShot !== shot && this.rules.main.includes(shot) ? blink(5, 0.35) * 0.6 : 0.08;
    }
    if ((this.flash.get(name) ?? 0) > now) return blink(9);
    if (name === 'relance') return this.saveUntil === Infinity || this.extra ? 1 : now < this.saveUntil ? blink(this.saveUntil - now < 3 ? 6 : 2.5) : 0;
    if (name.startsWith('mission-')) return this.done.has(n - 1) ? 1 : this.mode?.index === n - 1 ? blink(3) : !this.mode && this.choice === n - 1 && this.modeLit ? blink(1.2) * 0.7 : 0.05;
    if (name.startsWith('retour')) return this.inlanes.has(name) ? 1 : 0.06;
    if (name.startsWith('exterieur')) return this.kickback[name.at(-1)] ? 0.9 : 0.04;
    if (name === 'cap') return this.modeLit && !this.mode ? blink(2) : 0.05;
    if (name === 'extra') return this.extraLit ? blink(2.4) : 0.05;
    return this.lamp?.(name, n, blink) ?? 0.1;
  }
}
