// Entrée : le salon (choix de la table), ou la table demandée par l'adresse (?table=…).
import { Career } from './career.js';
import { COUNTER, OPENABLE, TABLES } from './tables/list.js';
import { panne } from './ui/panne.js';
import { watch } from './ui/plein.js';
watch();
const params = new URLSearchParams(location.search), id = params.get('table');
let store = null;
try { store = localStorage; } catch { /* sans mémoire, tout est ouvert */ }
const career = new Career(OPENABLE, store);
// Une table se joue librement une fois son gardien battu en Descente ; toutes se prêtent pour une bille (`&libre` : pour le développement).
const known = TABLES.some((t) => t.id === id), allowed = known && (career.open(id) || params.has('libre') || params.has('essai'));
/** Un morceau du jeu manque (coupure, ou page gardée d'avant une mise en ligne), ou son démarrage échoue. */
const lost = (e) => { panne('Le jeu n’a pas pu démarrer. Vérifiez la connexion, puis rechargez la page.'); throw e; };
if (params.has('descente') || allowed) import('./main.js').catch(lost);
else {
  for (const n of ['view', 'dmd', 'fil', 'keys', 'wait']) document.getElementById(n).hidden = true;
  import('./ui/salon.js').then(({ salon }) => salon(document.getElementById('menu'), career, known ? id : null, { COUNTER, OPENABLE, TABLES })).catch(lost);
}
