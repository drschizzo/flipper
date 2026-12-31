// Fin de manche : ce qui a manqué, montré sur l'épure de la table, et deux réponses, une par batteur.
import { Epure } from './epure.js';
import { el, phrase } from './outils.js';

export class Bilan {
  constructor(root, answer) { Object.assign(this, { root, answer, shown: null }); }
  draw(b, table) {
    if (b !== this.shown) this.write((this.shown = b), table);
    if (b) this.root.classList.toggle('pret', b.at >= 1);
  }
  write(b, table) {
    const { root } = this;
    root.hidden = !b;
    document.body.classList.toggle('bilan', !!b);
    if (!b) return;
    const text = el('div', '', 'texte'), choices = el('div', '', 'choix'), epure = new Epure(table);
    for (const [side, q, arrow] of [['g', b.left, 'Batteur gauche'], ['d', b.right, 'Batteur droit']]) {
      const button = el('button', '', side, { type: 'button', tabIndex: -1 }); // le clavier passe par les batteurs
      button.append(el('small', arrow), el('span', phrase(q.label)));
      button.addEventListener('click', () => this.answer(side));
      choices.append(button);
    }
    text.append(el('small', b.tag), el('h2', b.title), ...(b.name ? [el('h3', phrase(b.name))] : []), ...b.lines.map((t) => el('p', t)), choices);
    epure.show(b.shot);
    epure.losses(b.lost ?? {});
    root.replaceChildren(epure.svg, text);
  }
}
