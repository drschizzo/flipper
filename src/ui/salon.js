// Le salon : un puits. Les tables y sont l'une sous l'autre, comme on y tombe ; un fil à plomb passe par chacune. Composer sa
// Descente, c'est enfiler des perles : chaque table choisie prend son numéro d'étage, dans l'ordre où on la touche.
import { Corde, bead, plumb } from './corde.js';
import { PLASMA, el } from './outils.js';
import { planOf, tourOf } from './plans.js';
import { Puits } from './puits.js';
import { Regles } from './regles.js';
import { releve, shots } from './releve.js';
import { LONG, SHORT } from '../tables/list.js';

export function salon(menu, career, aimed, { COUNTER, OPENABLE, TABLES, route }) {
  menu.hidden = false;
  const rules = new Regles(document.getElementById('regles')), left = el('div', '', 'liste'), shaft = el('div', '', 'etages'), file = el('div'), scene = el('canvas', '', 'scene'), string = el('canvas', '', 'corde');
  const opened = OPENABLE.filter((t) => career.open(t)).length, back = career.data.revanche, named = (t) => TABLES.find((q) => q.id === t).title;
  scene.setAttribute('aria-hidden', 'true');
  string.setAttribute('aria-hidden', 'true');
  shaft.append(file);
  left.append(el('h1', 'Le Salon des flippers'), shaft);
  menu.replaceChildren(scene, left, string);
  const link = (text, href, cls = '') => el('a', text, cls, { href });
  let shown = -1, chain = null; // tables enfilées, dans l'ordre ; null : on ne compose pas
  const rows = [COUNTER, ...TABLES].map((t, i) => {
    const counter = !i, open = counter || career.open(t.id), row = el('article', '', open ? '' : 'close'), learnt = counter ? 0 : career.lessons(t.id).filter(Boolean).length;
    const title = el('h2'), name = el('button', t.title, '', { type: 'button' }), sheet = el('div', '', 'fiche'), body = el('div'), acts = el('nav');
    title.append(name);
    name.addEventListener('click', () => { const was = shown; choose(i); if (chain && !counter) thread(t.id); else if (was === i) row.roll?.(); });
    let text = `${t.text} Tombez-y une fois pour l’ouvrir.`;
    if (counter) {
      const why = back ? `Une revanche vous attend : ${named(back.table)}.` : opened < OPENABLE.length ? `Cinq tables tirées au sort, ou votre propre itinéraire. ${opened} table${opened > 1 ? 's' : ''} ouverte${opened > 1 ? 's' : ''} sur ${OPENABLE.length}.` : 'Toutes les tables sont ouvertes. Jusqu’où tomberez-vous ?';
      text = opened ? why : 'Un flipper de café. Au milieu, une petite fenêtre… Chaque table où vous tombez s’ouvre ici.';
      const make = el('button', 'Composer', '', { type: 'button' });
      make.addEventListener('click', compose);
      acts.append(link('Descente au hasard', '?descente'), make);
    } else if (open) {
      text = t.text;
      acts.append(link('Jouer', `?table=${t.id}`), link(`S’entraîner ${learnt}/5`, `?descente&stage=${t.id}`));
    }
    else acts.append(link('Essayer une bille', `?table=${t.id}&essai`));
    body.append(el('small', !counter && career.sealed(t.id) ? `${t.sub} · gardien vaincu` : t.sub), el('p', text));
    {
      const book = el('button', 'Règles', '', { type: 'button' }), ball = el('i');
      book.addEventListener('click', () => rules.show(t.id));
      acts.append(book, ball);
      // La bille roule sous l'action choisie.
      const roll = (o) => { ball.style.transform = `translateX(${o.offsetLeft + o.offsetWidth / 2}px)`; for (const q of acts.children) q.classList.toggle('la', q === o); };
      for (const o of acts.querySelectorAll('a, button')) (o.addEventListener('focus', () => roll(o)), o.addEventListener('pointerenter', () => roll(o)));
      row.roll = () => roll(acts.firstChild);
      const pick = el('nav', '', 'enfile'), put = el('button', '', 'la', { type: 'button' });
      put.addEventListener('click', () => (counter ? leave() : thread(t.id)));
      pick.append(put);
      Object.assign(row, { pick, put });
      body.append(acts, pick);
    }
    sheet.append(body);
    row.append(title, sheet);
    file.append(row);
    return Object.assign(row, { table: t, open, name, acts });
  });
  // La Descente que l'on compose : son compte, et ce qu'on en fait.
  const tray = el('div', '', 'trajet'), count = el('p'), go = link('Partir', '?descente'), dice = el('button', 'Tirer au sort', '', { type: 'button' }), drop = el('button', 'Annuler', '', { type: 'button' });
  tray.append(count, go, dice, drop);
  dice.addEventListener('click', () => { chain = route({ isOpen: (id) => career.open(id) }).slice(1).map((t) => t.id); corde.pluck(0.5, 700); thread(); });
  drop.addEventListener('click', leave);
  go.addEventListener('click', (e) => { if (chain.length < SHORT) return e.preventDefault(); career.data.route = chain; career.save(); });
  function compose() { chain = (career.data.route ?? []).filter((id) => OPENABLE.includes(id)); thread(); choose(1); }
  function leave() { chain = null; thread(); choose(0); }
  /** Enfile la table `id`, ou la retire ; puis redit l'itinéraire. */
  function thread(id = null) {
    if (id) { const at = chain.indexOf(id); if (at >= 0) chain.splice(at, 1); else if (chain.length < LONG) chain.push(id); corde.pluck(0.25 + 0.6 * (shown / rows.length), at >= 0 ? -380 : 520); }
    menu.classList.toggle('compose', !!chain);
    well.all = !!chain;
    rows.forEach((r, i) => {
      const at = chain ? chain.indexOf(r.table.id) : -1;
      r.floor = !chain ? 0 : i ? at + 1 : 0;
      r.classList.toggle('pris', at >= 0 || (!!chain && !i));
      r.put.textContent = !i ? 'Quitter la composition' : at >= 0 ? `Retirer de l’étage ${at + 2}` : chain && chain.length >= LONG ? `${LONG} tables au plus` : `En faire l’étage ${(chain?.length ?? 0) + 2}`;
    });
    if (!chain) return;
    const n = chain.length;
    count.textContent = n < SHORT ? `Touchez les tables dans l’ordre de la chute, ${SHORT} au moins.` : `Le Comptoir, puis ${n} tables.`;
    go.href = `?descente&route=${chain.join()}`;
    go.setAttribute('aria-disabled', n < SHORT);
  }
  left.append(tray, el('footer', matchMedia('(hover: none)').matches ? 'Glissez pour changer d’étage · touchez la table pour son plan' : '↑ ↓ : changer d’étage · Entrée : jouer · R : règles · survolez la table pour son plan'));

  const well = new Puits(scene, rows.map((r) => ({ id: r.table.id, open: r.open })), async (id) => { const [plan, labels] = await Promise.all([planOf(id), tourOf(id)]); return { lines: releve(plan), shots: shots(plan, labels) }; });
  function choose(i, first = false) {
    const to = Math.max(0, Math.min(rows.length - 1, i));
    if (to === shown) return;
    const way = to > shown ? 1 : -1, row = rows[to];
    shown = to;
    rows.forEach((r, k) => { r.classList.toggle('vu', k === to); r.name.setAttribute('aria-expanded', k === to); r.querySelector('.fiche').inert = k !== to; });
    well.go(to, first);
    if (!first) corde.pluck(0.2 + 0.7 * (to / rows.length), 420 * way);
    row.roll?.();
    (chain ? row.put : row.acts.firstChild).focus({ preventScroll: true });
  }
  let from = null, slid = null;
  /** La liste coulisse le long du fil : la table regardée reste à hauteur d'œil. */
  const slide = (dt) => {
    const row = rows[shown], see = shaft.clientHeight, all = file.offsetHeight, max = Math.max(0, all - see), to = Math.max(0, Math.min(max, row.offsetTop + row.offsetHeight / 2 - see * 0.46));
    slid = slid === null || well.calm ? to : slid + (to - slid) * (1 - Math.exp(-dt * 11));
    file.style.transform = `translateY(${-slid.toFixed(2)}px)`;
    shaft.style.setProperty('--haut', `${Math.min(70, slid)}px`);
    shaft.style.setProperty('--bas', `${Math.min(70, Math.max(0, max - slid))}px`);
  };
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
    slide(dt);
    corde.update(dt);
    g.clearRect(0, 0, 60, innerHeight);
    g.lineWidth = 1.1; g.strokeStyle = 'rgba(226,216,196,.6)';
    corde.trace(g);
    const box = shaft.getBoundingClientRect();
    rows.forEach((o, i) => {
      const b = o.name.getBoundingClientRect(), mid = b.top + b.height / 2, at = corde.at(b.top + b.height / 2 + 10), here = i === shown;
      if (!b.height || mid < box.top || mid > box.bottom) return;
      g.globalAlpha = Math.min(1, (slid > 1 ? (mid - box.top) / 60 : 1), (slid < file.offsetHeight - box.height - 1 ? (box.bottom - mid) / 60 : 1));
      if (!chain) return bead(g, at, here ? 7.5 : 4.4, o.open ? 1 : 0, here ? PLASMA : '#b99a63');
      if (!o.floor && i) return bead(g, at, here ? 5.5 : 3, 0, here ? PLASMA : '#6b655a');
      bead(g, at, 9.5, 1, i ? PLASMA : '#b99a63');
      Object.assign(g, { fillStyle: '#0b0c0e', font: '700 12px "Avenir Next", "Segoe UI", "Helvetica Neue", sans-serif', textAlign: 'center' });
      g.fillText(String(o.floor + 1), at[0], at[1] + 4.3);
    });
    g.globalAlpha = 1;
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
    if (e.code === 'KeyR') return void rules.show(rows[shown].table.id);
    if (e.code === 'Escape' && chain) return leave();
    if (e.code === 'Home' || e.code === 'End') return e.preventDefault(), choose(e.code === 'Home' ? 0 : rows.length - 1);
    const down = { ArrowDown: 1, ArrowUp: -1 }[e.code], side = { ArrowRight: 1, ArrowLeft: -1 }[e.code];
    if (!down && !side) return;
    e.preventDefault();
    if (down) return choose(shown + down);
    const all = chain ? [rows[shown].put, go, dice, drop] : [...rows[shown].acts.querySelectorAll('a, button')];
    if (all.length) all[(Math.max(0, all.indexOf(document.activeElement)) + side + all.length) % all.length].focus();
  });
}
