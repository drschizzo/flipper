// Entrée : le salon (choix de la table), ou la table demandée par l'adresse (?table=…).
import { Career } from './career.js';
import { DESCENT, OPENABLE, TABLES } from './tables/list.js';
const params = new URLSearchParams(location.search), id = params.get('table');
let store = null;
try { store = localStorage; } catch { /* sans mémoire, tout est ouvert */ }
const career = new Career(OPENABLE, store);
// Une table se joue librement une fois atteinte dans la carrière (`&libre` : pour le développement).
const known = TABLES.some((t) => t.id === id), allowed = known && (career.open(id) || params.has('libre'));
if (params.has('descente') || allowed) import('./main.js').catch((e) => { document.getElementById('wait').textContent ||= String(e); throw e; });
else {
  const menu = document.getElementById('menu');
  for (const n of ['view', 'dmd', 'keys', 'wait']) document.getElementById(n).hidden = true;
  menu.hidden = false;
  const go = document.createElement('a');
  go.href = '?descente';
  go.id = 'dive';
  const next = OPENABLE.find((t) => !career.open(t)), r = career.data.revanche, named = (t) => TABLES.find((q) => q.id === t).title;
  go.innerHTML = '<small>Carrière</small><h2>La Descente</h2><span></span>';
  go.lastChild.textContent = r ? `Une revanche vous attend : ${named(r.table)}.` : next && career.open(OPENABLE[0]) ? `Prochaine table à ouvrir : ${named(next)}, étage ${DESCENT.findIndex((t) => t.id === next) + 1}.` : next ? 'Un flipper de café, tout simple. Au milieu, une petite fenêtre… Chaque table où vous tombez s’ouvre au salon.' : 'Les cinq tables sont ouvertes. Jusqu’où tomberez-vous ?';
  menu.querySelector('ul').before(go);
  for (const t of OPENABLE.map((q) => TABLES.find((o) => o.id === q))) {
    const open = career.open(t.id), floor = DESCENT.indexOf(t) + 1, learnt = career.lessons(t.id).filter(Boolean).length;
    const li = document.createElement('li'), a = document.createElement(open ? 'a' : 'div'), img = document.createElement('img'), box = document.createElement('div');
    li.className = open ? '' : 'close';
    a.className = 'carte';
    if (open) a.href = `?table=${t.id}`;
    img.src = `vignettes/${t.id}.jpg`;
    img.alt = '';
    const lines = open ? [['h2', t.title], ['small', `${t.sub}${career.sealed(t.id) ? ' · gardien vaincu' : ''}`], ['span', t.text]] : [['h2', t.title], ['small', `Étage ${floor} de la Descente`], ['span', 'Tombez-y une fois en carrière pour l’ouvrir.']];
    for (const [tag, text] of lines) { const e = document.createElement(tag); e.textContent = text; box.append(e); }
    a.append(img, box);
    li.append(a);
    if (open) {
      const train = document.createElement('a');
      train.className = 'stage';
      train.href = `?descente&stage=${t.id}`;
      train.textContent = `S’entraîner · ${learnt} leçon${learnt > 1 ? 's' : ''} sur 5`;
      li.append(train);
    }
    if (known && t.id === id) li.classList.add('vise');
    menu.querySelector('ul').append(li);
  }
  menu.querySelector('a').focus({ preventScroll: true });
  addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.code];
    if (!step) return;
    const all = [...menu.querySelectorAll('a')];
    all[(all.indexOf(document.activeElement) + step + all.length) % all.length].focus();
  });
}
