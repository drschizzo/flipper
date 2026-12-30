// La carrière : ce que la descente a ouvert, ce que l'entraînement a acquis, et la mission qui attend sa revanche.
// Rien n'y donne de puissance : une table atteinte s'ouvre, un gardien battu allume un raccourci, une défaite revient.
const KEY = 'salon.carriere';
export const LESSONS = 5;

export class Career {
  /** `ids` : tables que l'on peut ouvrir ; `store` : localStorage, ou null si le navigateur n'en donne pas. */
  constructor(ids, store = null) {
    Object.assign(this, { ids, store });
    let data = null;
    try { data = JSON.parse(store?.getItem(KEY) ?? 'null'); } catch { /* illisible : on repart de zéro */ }
    if (data?.v !== 1) {
      data = { v: 1, tables: {}, revanche: null };
      // On jouait déjà avant la carrière : rien de ce qui était ouvert ne se referme.
      let old = !store;
      try { old ||= ['descente', ...ids].some((id) => store.getItem(`${id}.record`)); } catch { old = true; }
      if (old) for (const id of ids) data.tables[id] = { atteinte: true };
      this.data = data;
      this.save(); // tout de suite : le premier record de la carrière ne doit pas passer pour un ancien
    }
    this.data = data;
  }
  save() { try { this.store?.setItem(KEY, JSON.stringify(this.data)); } catch { /* navigation privée */ } }
  of(id) { return (this.data.tables[id] ??= {}); }
  open(id) { return !!this.data.tables[id]?.atteinte; }
  sealed(id) { return !!this.data.tables[id]?.sceau; }
  /** Leçons acquises, dans l'ordre : [vrai, faux…]. */
  lessons(id) { return Array.from({ length: LESSONS }, (_, i) => !!this.data.tables[id]?.lecons?.[i]); }
  /** Première leçon qui reste, à partir de `from` ; -1 : toutes acquises. */
  nextLesson(id, from = 0) { const l = this.lessons(id); for (let k = 0; k < LESSONS; k++) if (!l[(from + k) % LESSONS]) return (from + k) % LESSONS; return -1; }
  /** La bille s'est posée sur `id`. Vrai si c'est la première fois. */
  reach(id) {
    if (!this.ids.includes(id) || this.open(id)) return false;
    this.of(id).atteinte = true;
    this.save();
    return true;
  }
  /** Gardien battu, en carrière ou à l'épreuve. Vrai si c'est la première fois. */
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
    this.save();
  }
  /** Battu sur `id` par la mission de rang `mission` : elle reviendra. */
  lose(id, mission) {
    this.data.derniere = id;
    if (mission >= 0) Object.assign(this.data, { revanche: { table: id, mission } }), (this.of(id).mission = mission);
    this.save();
  }
  /** La revanche qui attend sur `id` ; elle ne sert qu'une fois. */
  revenge(id) {
    const r = this.data.revanche;
    if (r?.table !== id) return null;
    this.data.revanche = null;
    this.save();
    return r.mission;
  }
}
