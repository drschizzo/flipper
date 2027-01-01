// Entrée : le salon (choix de la table), ou la table demandée par l'adresse (?table=…).
import { Career } from './career.js';
import { COUNTER, OPENABLE, TABLES } from './tables/list.js';
import { watch } from './ui/plein.js';
watch();
const params = new URLSearchParams(location.search), id = params.get('table');
let store = null;
try { store = localStorage; } catch { /* sans mémoire, tout est ouvert */ }
const career = new Career(OPENABLE, store);
// Une table se joue librement une fois son gardien battu en Descente ; toutes se prêtent pour une bille (`&libre` : pour le développement).
const known = TABLES.some((t) => t.id === id), allowed = known && (career.open(id) || params.has('libre') || params.has('essai'));
if (params.has('descente') || allowed) import('./main.js').catch((e) => { document.getElementById('wait').textContent ||= String(e); throw e; });
else {
  for (const n of ['view', 'dmd', 'fil', 'keys', 'wait']) document.getElementById(n).hidden = true;
  import('./ui/salon.js').then(({ salon }) => salon(document.getElementById('menu'), career, known ? id : null, { COUNTER, OPENABLE, TABLES }));
}
