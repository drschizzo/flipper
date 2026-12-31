// Aide au tir de l'entraînement : où la bille doit être sur le batteur à l'instant de l'appui, et dans combien de temps elle y sera.
// Les zones viennent de `aims.js`, mesurées dans la vraie physique. Trois tops réguliers précèdent l'instant juste ; après le tir, l'écart.
const ALIAS = { porte: 'temple', tentacule: 'gueule' }; // ce qui se vise comme un tir mesuré
const PULL = 0.344; // (m/s²) accélération d'une bille qui roule sur un batteur au repos, comptée à l'horizontale
export const BEAT = 0.17; // (s) entre deux tops
const JUDGE = 0.9; // (s) au moins entre deux verdicts

export class Coach {
  /** `aims` : { tir: { g | d: [[vitesse, de, à, marge]] } } */
  constructor(aims = {}) { Object.assign(this, { aims, marks: [], verdict: null, beat: 0, was: [], judged: -9 }); }
  data(shot) { return this.aims[shot] ?? this.aims[ALIAS[shot]] ?? null; }
  /** Zone du batteur `side` pour une bille qui roule à la vitesse `v`. */
  zone(shot, side, v) {
    const list = this.data(shot)?.[side];
    if (!list) return null;
    const i = list.findIndex((q) => q[0] >= v), a = list[i < 0 ? list.length - 1 : Math.max(0, i - 1)], b = list[i < 0 ? list.length - 1 : i];
    const k = a === b ? 0 : (v - a[0]) / (b[0] - a[0]);
    return { from: a[1] + (b[1] - a[1]) * k, to: a[2] + (b[2] - a[2]) * k, wide: a[3] + (b[3] - a[3]) * k };
  }
  /** Le meilleur des tirs demandés, pour ce batteur. */
  best(shots, side, v) {
    let top = null;
    for (const shot of shots) { const z = this.zone(shot, side, v); if (z && z.wide > (top?.wide ?? 0)) top = { ...z, shot }; }
    return top;
  }
  /** À chaque pas des règles. Rend les tops à faire entendre : 0, 0, puis 1 à l'instant d'appuyer. */
  tick(now, world, shots) {
    const beats = [];
    const pair = [1, -1].map((side) => world.flippers.find((f) => f.side === side && f.z0 > -0.01 && f.z0 < 0.03 && f.length > 0.065));
    const goals = pair.map((_, i) => this.best(shots, i ? 'd' : 'g', 0.15)), top = Math.max(0, ...goals.map((g) => g?.wide ?? 0));
    let eta = null;
    this.marks = pair.map((f, i) => {
      const goal = goals[i];
      if (!f || !goal) return (this.was[i] = !!f?.pressed), null;
      const mark = { f, from: goal.from, to: goal.to, shot: goal.shot, at: null, eta: null, main: goal.wide > 0.6 * top };
      const b = world.balls.find((o) => { const u = ((o.x - f.px) * f.side) / f.length, h = o.y - f.py; return !o.held && !o.captive && !o.track && Math.abs(o.z - 0.0135) < 0.01 && u > -0.35 && u < 1.15 && h < 0.075 && h > -0.05 && Math.abs(o.vy) < 1.2; });
      const press = f.pressed && !this.was[i];
      this.was[i] = f.pressed;
      if (!b) return mark;
      const u = ((b.x - f.px) * f.side) / f.length, v = Math.max(0, b.vx * f.side);
      mark.at = u;
      // La vitesse à l'arrivée déplace la zone : deux passes suffisent.
      let z = goal, t = 0;
      for (let k = 0; k < 3; k++) {
        const d = ((z.from + z.to) / 2 - u) * f.length, fast = Math.sqrt(Math.max(0, v * v + 2 * PULL * d));
        t = d > 0 ? (fast - v) / PULL : d / Math.max(0.05, v);
        z = this.zone(goal.shot, i ? 'd' : 'g', d > 0 ? fast : v);
      }
      Object.assign(mark, { from: z.from, to: z.to });
      const rolling = !f.pressed && f.angle < f.rest + 0.05;
      if (rolling && v > 0.02) mark.eta = t;
      if (press && v > 0.02 && now > this.judged + JUDGE) {
        const off = u < z.from ? (u - z.from) * f.length / Math.max(0.05, v) : u > z.to ? (u - z.to) * f.length / Math.max(0.05, v) : 0;
        this.judged = now;
        this.verdict = { off: Math.round(off * 1000), side: f.side, x: f.px + f.side * 0.03, y: f.py, at: now, until: now + 1.5 };
      }
      if (mark.eta !== null && (eta === null || mark.eta < eta)) eta = mark.eta;
      return mark;
    });
    // Tops : 2, 1, 0 temps avant l'instant juste.
    if (eta === null || eta > 2.6 * BEAT) this.beat = 0;
    else {
      while (this.beat < 2 && eta <= (2 - this.beat) * BEAT) { if (eta > (1 - this.beat) * BEAT + 0.05) beats.push(0); this.beat++; }
      if (this.beat === 2 && eta <= 0) { if (eta > -0.06) beats.push(1); this.beat = 3; }
    }
    if (this.verdict && now > this.verdict.until) this.verdict = null;
    return beats;
  }
}
