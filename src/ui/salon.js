// Le salon : un puits. Les six tables y sont l'une sous l'autre, comme on y tombe ; un fil à plomb passe par chacune.
import { Corde, bead, plumb } from './corde.js';
import { PLASMA, el } from './outils.js';
import { planOf, tourOf } from './plans.js';
import { Puits } from './puits.js';
import { Regles } from './regles.js';
import { releve, shots } from './releve.js';

export function salon(menu, career, aimed, { DESCENT, OPENABLE, TABLES }) {
  menu.hidden = false;
  const rules = new Regles(document.getElementById('regles')), left = el('div', '', 'liste'), scene = el('canvas', '', 'scene'), string = el('canvas', '', 'corde');
  const next = OPENABLE.find((t) => !career.open(t)), back = career.data.revanche, named = (t) => TABLES.find((q) => q.id === t).title;
  scene.setAttribute('aria-hidden', 'true');
  string.setAttribute('aria-hidden', 'true');
  left.append(el('h1', 'Le Salon des flippers'));
  menu.replaceChildren(scene, left, string);
  const link = (text, href, cls = '') => el('a', text, cls, { href });
  let shown = -1;
  const rows = DESCENT.map((t, i) => {
    const counter = !i, open = counter || career.open(t.id), row = el('article', '', open ? '' : 'close'), learnt = counter ? 0 : career.lessons(t.id).filter(Boolean).length;
    const title = el('h2'), name = el('button', t.title, '', { type: 'button' }), sheet = el('div', '', 'fiche'), body = el('div'), acts = el('nav');
    title.append(name);
    name.addEventListener('click', () => choose(i));
    let text = `Étage ${i + 1}. Tombez-y une fois pour l’ouvrir.`;
    if (counter) {
      const why = back ? `Une revanche vous attend : ${named(back.table)}.` : next ? `Prochaine table à ouvrir : ${named(next)}.` : 'Les cinq tables sont ouvertes. Jusqu’où tomberez-vous ?';
      text = career.open(OPENABLE[0]) ? why : 'Un flipper de café. Au milieu, une petite fenêtre… Chaque table où vous tombez s’ouvre ici.';
      acts.append(link('Commencer la Descente', '?descente'));
    } else if (open) {
      text = t.text;
      acts.append(link('Jouer', `?table=${t.id}`), link(`S’entraîner ${learnt}/5`, `?descente&stage=${t.id}`));
    }
    body.append(el('small', !counter && career.sealed(t.id) ? `${t.sub} · gardien vaincu` : t.sub), el('p', text));
    if (open) {
      const book = el('button', 'Règles', '', { type: 'button' }), ball = el('i');
      book.addEventListener('click', () => rules.show(t.id));
      acts.append(book, ball);
      // La bille roule sous l'action choisie.
      const roll = (o) => { ball.style.transform = `translateX(${o.offsetLeft + o.offsetWidth / 2}px)`; for (const q of acts.children) q.classList.toggle('la', q === o); };
      for (const o of acts.querySelectorAll('a, button')) (o.addEventListener('focus', () => roll(o)), o.addEventListener('pointerenter', () => roll(o)));
      row.roll = () => roll(acts.firstChild);
      body.append(acts);
    }
    sheet.append(body);
    row.append(title, sheet);
    left.append(row);
    return Object.assign(row, { table: t, open, name, acts });
  });
  left.append(el('footer', matchMedia('(hover: none)').matches ? 'Glissez pour changer d’étage · touchez la table pour son plan' : '↑ ↓ : changer d’étage · Entrée : jouer · R : règles · survolez la table pour son plan'));

  const well = new Puits(scene, rows.map((r) => ({ id: r.table.id, open: r.open })), async (id) => { const [plan, labels] = await Promise.all([planOf(id), tourOf(id)]); return { lines: releve(plan), shots: shots(plan, labels) }; });
  function choose(i, first = false) {
    const to = Math.max(0, Math.min(rows.length - 1, i));
    if (to === shown) return;
    const way = to > shown ? 1 : -1, row = rows[to];
    shown = to;
    rows.forEach((r, k) => { r.classList.toggle('vu', k === to); r.name.setAttribute('aria-expanded', k === to); r.querySelector('.fiche').inert = k !== to; });
    well.go(to, first);
    if (!first) corde.pluck(0.25 + 0.1 * to, 420 * way);
    row.roll?.();
    (row.acts.querySelector('a') ?? row.name).focus({ preventScroll: true });
  }
  let from = null;
  const corde = new Corde(44, 20), g = string.getContext('2d');
  const fit = () => {
    const r = Math.min(2, devicePixelRatio), w = innerWidth, h = innerHeight;
    string.width = 60 * r; string.height = h * r;
    g.setTransform(r, 0, 0, r, 0, 0);
    corde.hang(30, -10, h - 24);
    well.fit(w, h, w / h < 1.1);
  };
  addEventListener('resize', fit);
  fit();
  let last = 0;
  requestAnimationFrame(function draw(t) {
    requestAnimationFrame(draw);
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    if (rules.open) return;
    well.frame(dt);
    corde.update(dt);
    g.clearRect(0, 0, 60, innerHeight);
    g.lineWidth = 1.1; g.strokeStyle = 'rgba(226,216,196,.6)';
    corde.trace(g);
    rows.forEach((o, i) => { const b = o.name.getBoundingClientRect(); bead(g, corde.at(b.top + b.height / 2 + 10), i === shown ? 7.5 : 5, o.open ? 1 : 0, i === shown ? PLASMA : '#b99a63'); });
    plumb(g, corde.at(corde.span), 9);
  });
  choose(Math.max(0, rows.findIndex((r) => r.table.id === aimed)), true);

  // Le relevé ne se lève que sous le pointeur ; au doigt, on touche la table pour le lever ou le reposer.
  menu.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; well.over = e.target === scene && well.hit(e.clientX, e.clientY); well.mouse = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1]; });
  document.documentElement.addEventListener('pointerleave', () => (well.over = false));
  scene.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse' && from !== null) well.over = !well.over && well.hit(e.clientX, e.clientY); });
  // Molette, ou doigt : un cran, un étage.
  let sum = 0, quiet = 0;
  menu.addEventListener('wheel', (e) => {
    const now = e.timeStamp;
    if (now - quiet > 220) sum = 0;
    quiet = now;
    if (now < (menu.busy ?? 0)) return;
    sum += e.deltaY;
    if (Math.abs(sum) < 40) return;
    choose(shown + Math.sign(sum));
    sum = 0; menu.busy = now + 420;
  }, { passive: true });
  menu.addEventListener('touchstart', (e) => (from = e.touches[0].clientY), { passive: true });
  menu.addEventListener('touchmove', (e) => { const d = from === null ? 0 : from - e.touches[0].clientY; if (Math.abs(d) > 46) (choose(shown + Math.sign(d)), (from = null)); }, { passive: true });
  addEventListener('keydown', (e) => {
    if (rules.open) return;
    if (e.code === 'KeyR') return void (rows[shown].open && rules.show(rows[shown].table.id));
    const down = { ArrowDown: 1, ArrowUp: -1 }[e.code], side = { ArrowRight: 1, ArrowLeft: -1 }[e.code];
    if (!down && !side) return;
    e.preventDefault();
    if (down) return choose(shown + down);
    const all = [...rows[shown].acts.querySelectorAll('a, button')];
    if (all.length) all[(Math.max(0, all.indexOf(document.activeElement)) + side + all.length) % all.length].focus();
  });
}
