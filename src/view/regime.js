// Mode léger, pour les téléphones modestes : mêmes tables, mêmes règles, même lumière précalculée, moins de reflets.
// Il se choisit au salon et se lit une fois, à l'ouverture de la page. Éteint, aucun programme graphique ne change.
const KEY = 'salon.leger', page = typeof location !== 'undefined';
const asked = page ? new URLSearchParams(location.search).get('leger') : null; // `&leger=1` ou `&leger=0` : pour comparer
const kept = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };

export const frugal = asked !== null ? asked !== '0' : page && kept();
/** Retient le choix ; il vaut pour la prochaine page. Faux si le navigateur ne retient rien. */
export function choose(on) { try { on ? localStorage.setItem(KEY, '1') : localStorage.removeItem(KEY); return true; } catch { return false; } }
