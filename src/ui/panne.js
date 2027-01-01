// Une panne qui empêche de jouer : elle se dit, et se répare d'un geste. Rien ici ne dépend du reste du jeu.
/** Vrai dès qu'une panne est affichée. */
export let broken = false;
/** Arrête tout sur un message, avec de quoi recharger la page. La première panne est la bonne : les suivantes en découlent. */
export function panne(text, { reload = true } = {}) {
  if (broken) return;
  broken = true;
  const wait = document.getElementById('wait'), p = document.createElement('p');
  p.setAttribute('role', 'alert');
  p.append(text);
  if (reload) {
    const b = document.createElement('button');
    b.textContent = 'Recharger';
    b.onclick = () => location.reload();
    p.append(document.createElement('br'), b);
    wait.replaceChildren(p);
    b.focus();
  } else wait.replaceChildren(p);
  wait.hidden = false;
  wait.classList.remove('done');
}
