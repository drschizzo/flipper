// La carrière : le gardien d'une table garde sa clef. Toutes se prêtent pour une bille. Rencontrée en Descente (la bille s'y
// est posée), on s'y entraîne ; conquise (son gardien battu en Descente), on y joue quand on veut. Rien n'y donne de puissance.
const KEY = 'salon.carriere';
export const LESSONS = 5;
/** Cercles : les tables moyennes entrent au tirage après trois clefs, les plus retorses après huit. */
export const CIRCLES = [0, 3, 8];
export const circle = (keys) => CIRCLES.filter((n) => keys >= n).length;

export class Career {
  /** `ids` : tables que l'on peut ouvrir ; `store` : localStorage, ou null si le navigateur n'en donne pas. */
  constructor(ids, store = null) {
    Object.assign(this, { ids, store });
    let data = null;
    try { data = JSON.parse(store?.getItem(KEY) ?? 'null'); } catch { /* illisible : on repart de zéro */ }
    if (data?.v === 1) {
      // Première règle : tomber ouvrait. Rien ne se referme, mais ces gardiens-là ont encore leur clef.
      for (const t of Object.values(data.tables)) { if (t.atteinte) t.libre = true; if (t.sceau) t.clef = true; }
      this.data = Object.assign(data, { v: 2, echec: null });
      this.save();
    } else if (data?.v !== 2) {
      // On jouait déjà avant la carrière : rien de ce qui était ouvert ne se referme.
      let old = !store;
      try { old ||= ['descente', ...ids].some((id) => store.getItem(`${id}.record`)); } catch { old = true; }
      this.fresh(old);
    } else this.data = data;
  }
  /** Une carrière neuve ; les records restent. `all` : tout reste jouable. */
  fresh(all = false) {
    this.data = { v: 2, tables: {}, revanche: null, echec: null };
    if (all) for (const id of this.ids) this.data.tables[id] = { atteinte: true, libre: true };
    this.save(); // tout de suite : le premier record de la carrière ne doit pas passer pour un ancien
  }
  save() { try { this.store?.setItem(KEY, JSON.stringify(this.data)); } catch { /* navigation privée */ } }
  of(id) { return (this.data.tables[id] ??= {}); }
  /** Jouable quand on veut ; rencontrée ; conquise. */
  open(id) { const t = this.data.tables[id]; return !!(t?.libre || t?.clef); }
  met(id) { return this.open(id) || !!this.data.tables[id]?.atteinte; }
  won(id) { return !!this.data.tables[id]?.clef; }
  /** Combien de clefs. */
  get keys() { return this.ids.filter((id) => this.won(id)).length; }
  sealed(id) { return !!this.data.tables[id]?.sceau; }
  /** Leçons acquises, dans l'ordre : [vrai, faux…]. */
  lessons(id) { return Array.from({ length: LESSONS }, (_, i) => !!this.data.tables[id]?.lecons?.[i]); }
  /** Première leçon qui reste, à partir de `from` ; -1 : toutes acquises. */
  nextLesson(id, from = 0) { const l = this.lessons(id); for (let k = 0; k < LESSONS; k++) if (!l[(from + k) % LESSONS]) return (from + k) % LESSONS; return -1; }
  /** La bille s'est posée sur `id`. Vrai si c'est la première fois. */
  reach(id) {
    if (!this.ids.includes(id) || this.data.tables[id]?.atteinte) return false;
    this.of(id).atteinte = true;
    this.save();
    return true;
  }
  /** Gardien battu en Descente : la clef est à nous, même si l'on perd ensuite. Vrai si c'est la première fois. */
  conquer(id, night = false) {
    this.seal(id);
    if (night) this.mark(id, 'nuit');
    if (!this.ids.includes(id) || this.won(id)) return false;
    Object.assign(this.of(id), { atteinte: true, clef: true });
    if (this.data.echec?.id === id) this.data.echec = null;
    this.save();
    return true;
  }
  /** Marques gravées sur une table conquise : `nuit`, son gardien battu de nuit ; `final`, son final gagné. */
  mark(id, key) { if (!this.ids.includes(id) || this.data.tables[id]?.[key]) return; this.of(id)[key] = true; this.save(); }
  marks(id) { const t = this.data.tables[id] ?? {}; return ['clef', 'nuit', 'final'].filter((k) => t[k]); }
  /** Raccourci vers le gardien, gagné à l'épreuve ou en Descente. Vrai si c'est la première fois. */
  seal(id) {
    if (!this.ids.includes(id) || this.sealed(id)) return false;
    this.of(id).sceau = true;
    this.save();
    return true;
  }
  learn(id, i) {
    const l = this.lessons(id);
    l[i] = true;
    this.of(id).lecons = l.map(Number);
    if (this.data.echec?.id === id) this.data.echec.n = 1; // on s'y est préparé : elle revient
    this.save();
  }
  /** Battu sur `id` par la mission de rang `mission` : elle reviendra. */
  lose(id, mission) {
    this.data.derniere = id;
    const { echec } = this.data;
    this.data.echec = this.won(id) || !this.ids.includes(id) ? null : { id, n: echec?.id === id ? echec.n + 1 : 1 };
    if (mission >= 0) Object.assign(this.data, { revanche: { table: id, mission } }), (this.of(id).mission = mission);
    this.save();
  }
  /** La table qui vous a battu revient au tirage ; après deux défaites de suite contre elle, elle cède sa place une fois. */
  get hunt() { const e = this.data.echec; return e && e.n < 2 ? e.id : null; }
  get tired() { const e = this.data.echec; return e && e.n >= 2 ? e.id : null; }
  /** La revanche qui attend sur `id` ; elle ne sert qu'une fois. */
  revenge(id) {
    const r = this.data.revanche;
    if (r?.table !== id) return null;
    this.data.revanche = null;
    this.save();
    return r.mission;
  }
}
