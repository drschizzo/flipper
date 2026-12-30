// Ce qui s'est passé avant une défaite : tirs demandés, essayés, trop courts ; et par où les billes sont parties.
const CLIMB = 1.5; // (s) d'une entrée de rampe à son sommet
const LANEWAY = 1.6; // (s) d'un couloir extérieur au fond

export class Watch {
  constructor() { Object.assign(this, { shots: new Map(), lost: { milieu: 0, gauche: 0, droite: 0, tilt: 0 }, pending: null, outer: null, misses: 0 }); }
  of(key) { if (!this.shots.has(key)) this.shots.set(key, { tries: 0, short: 0 }); return this.shots.get(key); }
  /** `aims` : tirs demandés à cet instant ; `got` : ce qui vient d'être touché. */
  feel(e, aims, got, now) {
    if (e.type === 'sensor') {
      const ramp = e.name.endsWith('-entree') ? e.name.slice(0, -7) : null;
      if (ramp && e.ball.vy > 0 && aims.includes(ramp) && !this.pending) this.pending = { key: ramp, until: now + CLIMB };
      if (e.name.startsWith('exterieur')) this.outer = { side: e.name.at(-1) === 'g' ? 'gauche' : 'droite', until: now + LANEWAY };
    }
    const won = got.find((k) => aims.includes(k));
    if (won) { this.of(won).tries++; this.misses = 0; if (this.pending?.key === won) this.pending = null; }
    else if (got.some((k) => k !== 'bouee' && k !== 'tourniquet')) this.misses++;
  }
  tick(now) {
    if (!this.pending || now < this.pending.until) return;
    const s = this.of(this.pending.key);
    s.tries++; s.short++;
    this.misses++;
    this.pending = null;
  }
  drain(now, tilted = false) {
    this.lost[tilted ? 'tilt' : this.outer && now < this.outer.until ? this.outer.side : 'milieu']++;
    this.outer = this.pending = null;
    this.misses++;
  }
  /** « milieu 2 · couloir gauche 1 » */
  get ways() { const n = { milieu: 'au milieu', gauche: 'couloir gauche', droite: 'couloir droit', tilt: 'tilt' }; return Object.entries(this.lost).filter(([, v]) => v).map(([k, v]) => `${n[k]} ${v}`).join(' · '); }
}
