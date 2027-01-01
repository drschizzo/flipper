// La page de règles d'une table. Tout ce qui est chiffré vient des règles jouées ; survoler une ligne montre le tir sur l'épure.
import { COUNTER, TABLES } from '../tables/list.js';
import { Epure } from './epure.js';
import { planOf } from './plans.js';
import { COMMON, KEYS, NOTICE } from './notice.js';
import { el, phrase, short } from './outils.js';
import { FEATS } from '../kit/moments.js';

const RULEBOOKS = import.meta.glob('../tables/*/rules.js');
const list = (parts) => (parts.length < 2 ? parts.join('') : `${parts.slice(0, -1).join(', ')} et ${parts.at(-1)}`);

export class Regles {
  constructor(root, onClose = () => {}) {
    Object.assign(this, { root, onClose, id: null });
    root.addEventListener('click', (e) => { if (e.target === root) this.close(); });
    addEventListener('keydown', (e) => {
      if (root.hidden) return;
      if (e.code === 'Escape' || e.code === 'KeyR') this.close();
      else if (e.code === 'ArrowDown' || e.code === 'ArrowUp') return void this.body?.scrollBy({ top: e.code === 'ArrowDown' ? 90 : -90 });
      else if (e.code === 'Tab' || e.code === 'Enter' || e.code === 'Space') return e.stopImmediatePropagation();
      e.preventDefault();
      e.stopImmediatePropagation();
    }, true);
  }
  get open() { return !this.root.hidden; }
  close() { this.root.hidden = true; this.onClose(); this.from?.focus?.({ preventScroll: true }); }
  async show(id) {
    this.from = document.activeElement;
    this.root.hidden = false;
    if (this.id !== id) {
      const [plan, book] = await Promise.all([planOf(id), RULEBOOKS[`../tables/${id}/rules.js`]()]);
      this.id = id;
      this.write(id, plan, book);
    }
    this.body.scrollTop = 0;
    this.body.focus({ preventScroll: true });
  }
  write(id, plan, { RULES, ACT, ENGINE, NOTICE: own }) {
    const entry = [...TABLES, COUNTER].find((t) => t.id === id), epure = new Epure(plan), N = NOTICE[id] ?? own;
    const body = (this.body = el('div', '', 'texte', { tabIndex: 0 })), view = el('div', '', 'plan'), caption = el('p', '', 'legende');
    view.append(epure.svg, caption);
    const show = (keys, name) => { const any = epure.show(keys); caption.textContent = any ? name : ''; };
    /** Une ligne : un nom, ce qu'il paie, une explication ; et le tir qu'elle montre. */
    const row = (name, value, text, keys) => {
      const r = el('div', '', 'ligne'), head = el('h3', name);
      if (value) head.append(el('b', value));
      r.append(head);
      if (text) for (const t of [text].flat()) r.append(el('p', t));
      if (keys && [keys].flat().some(Boolean)) {
        r.classList.add('montre');
        r.addEventListener('pointerenter', () => { this.pin?.classList.remove('vu'); (this.pin = r).classList.add('vu'); show(keys, name); });
      }
      return r;
    };
    const part = (title, intro, rows) => { const s = el('section'); s.append(el('h2', title)); if (intro) s.append(el('p', intro)); s.append(...rows); body.append(s); };
    const label = (k) => phrase(RULES.labels[k]?.[0] ?? { cloche: 'les cloches', kraken: 'la gueule du kraken', tentacule: 'les tentacules' }[k] ?? k).toLowerCase().replace(/\b(zora|saturne)\b/, (n) => n[0].toUpperCase() + n.slice(1));
    const quoted = (k) => `« ${phrase(RULES.labels[k][0])} »`, full = (t) => phrase(t).replace(/([^!?…])$/, '$1.');
    const names = (keys) => list([...new Set(keys.map(label))]);

    const head = el('header');
    head.append(el('small', entry.sub ?? ''), el('h1', entry.title));
    if (!N) { // le Comptoir : une seule chose à faire
      head.append(el('p', 'Un flipper de café, tout simple : trois cibles, une fenêtre. Touchez les trois cibles et la fenêtre s’ouvre au milieu. Tombez-y : la table suivante est dessous.', 'chapeau'), el('p', 'Trois billes pour toute la Descente. Au premier Comptoir, une bille perdue ne coûte rien ; dès la table suivante, elles comptent.'));
      body.append(head);
    } else {
      const { ledger, final } = RULES;
      head.append(el('p', N.lead, 'chapeau'));
      body.append(head);
      part('Le but', `Trois billes. Réunissez six sceaux, ou réussissez les six missions : ${phrase(final.name)} s’allume au tir ${quoted(ledger.hole)}. Le final vaut 50 millions, 100 avec les six missions, puis tout recommence, un cran plus dur.`, [
        row(phrase(ledger.names.missions), '3', 'Trois missions réussies.', ledger.hole),
        row(phrase(ledger.names.grand), '', `Celui de ${phrase(RULES.multis[ledger.big].title.replace(/ !.*/, ''))}.`, RULES.multis[ledger.big].superShot),
        row(phrase(ledger.names.petit), '', phrase(RULES.multis[ledger.small].title), N.multis[ledger.small][0]),
        row(phrase(ledger.names.jouet), '3', 'Trois fois réussi.', N.engine[0]),
        row(phrase(ledger.names.adresse), '×4', 'Quatre tirs différents enchaînés.', RULES.main),
        row(phrase(ledger.names.folie), '', 'Les trois attractions gagnées, puis tout à la fois.', null),
      ]);
      part('Les tirs', '', Object.entries(RULES.labels).map(([k, [n, v]]) => row(phrase(n) + (k === 'orbite-g' ? ', à gauche' : k === 'orbite-d' ? ', à droite' : ''), short(v), '', k)));
      part('Les missions', `Le tir ${quoted(ledger.hole)} en donne une quand son voyant est allumé. Une mission ratée revient plus tard.`, RULES.modes.map((m) => row(phrase(m.name), `${m.need} fois · ${m.time} s`, full(m.goal), m.each ?? m.lit ?? (m.by === 'masque' ? 'masque' : null))));
      part('Les multibilles', '', Object.entries(N.multis).map(([k, [shot, how]]) => {
        const m = RULES.multis[k], pay = m.jack ? `Jackpots : ${names(m.jack)}, ${short(m.value)}, et ${short(m.step)} de plus à chaque fois.` : null;
        return row(phrase(m.title), `${m.balls} billes`, [how, pay, m.superShot ? `Après ${m.superAfter} jackpots, super jackpot au tir ${quoted(m.superShot)} : ${short(m.superValue)}, multiplié à chaque multibille.` : null].filter(Boolean), [shot, ...(m.jack ?? [])]);
      }));
      part('Le mécanisme', '', [row(phrase(ENGINE.name), '', N.engine[1], N.engine[0])]);
      if (FEATS[id]) part('Le grand moment', `Une fois par partie, l’objet vedette vous prend, et la caméra avec : ${FEATS[id].rule}`, [row('Réussi', '5 M', 'Dans la Descente, le gardien perd en plus une étape.', null), row('Manqué', '1 M', 'La bille revient en jeu, sans rien perdre.', null)]);
      part('Le reste du plateau', '', N.more.map(([k, n, t]) => row(n, '', t, k)));
      const fair = Object.entries(ACT.twists).filter(([k]) => k !== 'colosse');
      part('Les attractions', 'Trois grands tirs, puis une bouée : quelque chose surgit sur le plateau. Les trois gagnées déclenchent la Grande Folie : trois billes, tout à la fois.', fair.map(([, [n, t]]) => row(phrase(n), '', full(t), null)));
      const steps = (m) => m.steps.map((s, i) => `${i + 1}. ${phrase(s.text)}${s.need > 1 ? ` (${s.need})` : ''}`);
      part('Dans la Descente', 'Deux de ces cinq missions, puis le gardien, qui ouvre la fenêtre vers la table du dessous. La jauge du fil monte à chaque coup ; pleine, elle joue un tir pour vous.', [...ACT.missions.map((m) => row(phrase(m.name), '', steps(m), m.steps.flatMap((s) => s.shots))), row(phrase(ACT.boss.name), 'gardien', steps(ACT.boss), ACT.boss.steps.flatMap((s) => s.shots))]);
      part('Les billes de la Descente', 'Trois pour toutes les tables, cinq au plus. Chaque table en rend deux, à deux scores faits sur elle : la bille creuse du fil se remplit jusqu’au prochain.', [
        row('Première bille', short(ACT.balls[0]), '', null), row('Seconde bille', short(ACT.balls[1]), 'Un quart de plus à chaque tour.', null),
        row('Tomber ou rester', '', `Gardien battu, la bille s’arrête au bord de la fenêtre. Batteur droit : elle tombe. Batteur gauche : la porte claque et vous jouez la bille suivante, presque sans protection ; les grands tirs allumés paient gros. Le tir ${quoted(ACT.dare)} rouvre la porte et repose la question.`, ACT.dare),
      ]);
      part('Toujours vrai', '', COMMON.map(([n, t]) => row(n, '', t, n === 'Le mystère' ? ledger.hole : n === 'La bille en plus' ? 'captif' : null)));
    }
    part('Les touches', '', [(() => { const d = el('dl'); for (const [k, t] of KEYS) d.append(el('dt', k), el('dd', t)); return d; })()]);
    const close = el('button', 'Fermer', 'fermer', { type: 'button' });
    close.addEventListener('click', () => this.close());
    this.root.replaceChildren(view, body, close);
  }
}
