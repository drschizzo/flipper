// Entrée : le salon (choix de la table), ou la table demandée par l'adresse (?table=…).
import { TABLES } from './tables/list.js';
const params = new URLSearchParams(location.search), id = params.get('table');
if (params.has('descente') || TABLES.some((t) => t.id === id)) import('./main.js').catch((e) => { document.getElementById('wait').textContent ||= String(e); throw e; });
else {
  const menu = document.getElementById('menu');
  for (const n of ['view', 'dmd', 'keys', 'wait']) document.getElementById(n).hidden = true;
  menu.hidden = false;
  const go = document.createElement('a');
  go.href = '?descente';
  go.id = 'dive';
  go.innerHTML = '<h2>La Descente</h2><span>Un flipper de café, tout simple. Au milieu, une petite fenêtre…</span>';
  menu.querySelector('ul').before(go);
  for (const t of TABLES) {
    const li = document.createElement('li'), a = document.createElement('a'), img = document.createElement('img'), box = document.createElement('div');
    a.href = `?table=${t.id}`;
    img.src = `vignettes/${t.id}.jpg`;
    img.alt = '';
    for (const [tag, text] of [['h2', t.title], ['small', t.sub], ['span', t.text]]) { const e = document.createElement(tag); e.textContent = text; box.append(e); }
    a.append(img, box);
    li.append(a);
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
