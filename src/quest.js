// Panneau de la mission en cours : ses étapes dans l'ordre, celle à faire, la surprise du moment et la jauge du tir offert.
const el = (tag, text = '', cls = '') => Object.assign(document.createElement(tag), { textContent: text, className: cls });

export class Quest {
  constructor(root, above) { Object.assign(this, { root, above, key: '', bar: null }); }
  draw(game) {
    const q = game.quest ?? null, { charge, ...rest } = q ?? {}, key = q ? JSON.stringify(rest) : '';
    if (key !== this.key) { this.key = key; this.write(q); }
    if (q && this.bar && this.shown !== charge) this.bar.style.width = `${100 * (this.shown = charge)}%`;
  }
  write(q) {
    const { root } = this;
    root.hidden = !q;
    document.body.classList.toggle('quete', !!q && q.charge !== null); // l'aide des touches reste au Comptoir
    if (!q) return;
    root.style.top = `${this.above.getBoundingClientRect().bottom + 34}px`;
    const list = el('ol');
    for (const s of q.steps) {
      const li = el('li', '', s.now ? 'now' : s.past ? 'past' : '');
      li.append(el('span', s.text));
      const count = s.need > 1 && !s.past ? `${s.done}/${s.need}` : '';
      if (count || s.time) li.append(el('b', s.time ? `${s.time} s` : count));
      list.append(li);
    }
    root.replaceChildren(el('small', q.act), el('h2', q.title), list);
    if (q.hint) root.append(el('p', q.hint));
    if (q.foot) root.append(el('small', q.foot, 'foot'));
    if (q.twist) {
      const box = el('div', '', 'twist'), head = el('strong');
      head.append(el('span', q.twist.name), el('span', `${q.twist.left} s`));
      box.append(head, `${q.twist.text}${q.twist.need > 1 ? ` · ${q.twist.count}/${q.twist.need}` : ''}`);
      root.append(box);
    }
    this.bar = null;
    if (q.charge === null) return;
    const jauge = el('div', 'Tir offert', 'jauge'), track = el('i');
    track.append((this.bar = el('u')));
    this.shown = -1;
    jauge.append(track);
    root.append(jauge);
  }
}

/** Fin de manche : ce qui s'est passé, et deux réponses, une par batteur. */
export class Bilan {
  constructor(root, answer) { Object.assign(this, { root, answer, shown: null }); }
  draw(b) {
    if (b !== this.shown) this.write((this.shown = b));
    if (b) this.root.classList.toggle('pret', b.at >= 1);
  }
  write(b) {
    const { root } = this;
    root.hidden = !b;
    document.body.classList.toggle('bilan', !!b);
    if (!b) return;
    const choices = el('div', '', 'choix');
    for (const [side, q, arrow] of [['g', b.left, 'Batteur gauche'], ['d', b.right, 'Batteur droit']]) {
      const button = el('button');
      button.type = 'button';
      button.tabIndex = -1; // le clavier passe par les batteurs
      button.append(el('small', arrow), el('span', q.label));
      button.addEventListener('click', () => this.answer(side));
      choices.append(button);
    }
    root.replaceChildren(el('small', b.tag), el('h2', b.title), ...(b.name ? [el('h3', b.name)] : []), ...b.lines.map((t) => el('p', t)), choices);
  }
}
