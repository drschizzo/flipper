// Le salon : un puits. Les tables y sont l'une sous l'autre, comme on y tombe ; un rail de fils passe par chacune, où roule
// une bille ; un voyant par table, allumé quand on a sa clef. Composer sa Descente, c'est allumer les siens : chaque table choisie prend son numéro d'étage, dans l'ordre où on la touche.
import { objets } from './objets.js';
import { LANCE, Rail, Roule, ball, gate, lamp, lance, plaque } from './rail.js';
import { TEINTES } from './teintes.js';
import { PLASMA, el } from './outils.js';
import { choose as setFull, offered, wanted } from './plein.js';
import { planOf, tourOf } from './plans.js';
import { Puits } from './puits.js';
import { Regles } from './regles.js';
import { releve, shots } from './releve.js';
import { choose as setFrugal, frugal } from '../view/regime.js';
import { CIRCLES, circle } from '../career.js';
import { LONG, SHORT, deal, ready, thread as tie } from '../tables/list.js';

export function salon(menu, career, aimed, { COUNTER, OPENABLE, TABLES }) {
  menu.hidden = false;
  const rules = new Regles(document.getElementById('regles')), left = el('div', '', 'liste'), shaft = el('div', '', 'etages'), file = el('div'), scene = el('canvas', '', 'scene'), string = el('canvas', '', 'corde');
  const may = { open: (id) => career.open(id), met: (id) => career.met(id) }, { keys, hunt } = career, ring = circle(keys), named = (t) => TABLES.find((q) => q.id === t).title;
  scene.setAttribute('aria-hidden', 'true');
  string.setAttribute('aria-hidden', 'true');
  shaft.append(file);
  left.append(el('h1', 'One more table?', '', { lang: 'en' }), shaft);
  menu.replaceChildren(scene, left, string);
  const link = (text, href, cls = '') => el('a', text, cls, { href });
  let shown = -1, chain = null; // tables enfilées, dans l'ordre ; null : on ne compose pas
  const many = (n, word) => `${n} ${word}${n > 1 ? 's' : ''}`;
  /** Ce que dit le Comptoir : où l'on en est de la chasse aux clefs. */
  const news = () => {
    if (!OPENABLE.some(may.met)) return 'Un flipper de café. Au milieu, une petite fenêtre… Chaque table du dessous a son gardien ; battez-le, la table est à vous.';
    const next = CIRCLES[ring] - keys, far = keys === OPENABLE.length ? endless() : ring < 3 ? `Encore ${many(next, 'clef')}, et ${ring === 1 ? 'un deuxième cercle s’ouvre' : 'le dernier cercle s’ouvre'}.` : `${many(OPENABLE.length - keys, 'gardien')} ${OPENABLE.length - keys > 1 ? 'tiennent' : 'tient'} encore.`;
    return hunt ? `${named(hunt)} vous attend : son gardien a gardé sa clef. ${far}` : far;
  };
  const endless = () => {
    const nights = OPENABLE.filter((id) => !career.marks(id).includes('nuit')).length, finals = OPENABLE.filter((id) => !career.marks(id).includes('final')).length;
    return nights || finals ? `Toutes les clefs sont à vous.${nights ? ` ${many(nights, 'gardien')} à battre de nuit.` : ''}${finals ? ` ${many(finals, 'final')} à gagner.` : ''}` : 'Clefs, nuits, finals : tout est gravé. Jusqu’où tomberez-vous ?';
  };
  const MARKS = { clef: 'à vous', nuit: 'battue de nuit', final: 'final gagné' };
  const rows = [COUNTER, ...TABLES].map((t, i) => {
    const counter = !i, open = counter || career.open(t.id), met = counter || career.met(t.id), won = counter || career.won(t.id), marks = counter ? [] : career.marks(t.id);
    const row = el('article', '', open ? '' : met ? 'close' : 'close ombre'), learnt = counter ? 0 : career.lessons(t.id).filter(Boolean).length;
    const title = el('h2'), name = el('button', t.title, '', { type: 'button' }), sheet = el('div', '', 'fiche'), body = el('div'), acts = el('nav'), said = el('p');
    title.append(name);
    name.addEventListener('click', () => { const was = shown; choose(i); if (chain && !counter) thread(t.id); else if (was === i) row.roll?.(); });
    let { text } = t, anew = null;
    if (counter) {
      text = news();
      acts.append(link('Descente', '?descente'));
      if (OPENABLE.filter(may.open).length >= SHORT) {
        const make = el('button', 'Composer', '', { type: 'button' });
        make.addEventListener('click', compose);
        acts.append(make);
      }
      if (OPENABLE.some(may.met)) {
        // Deux gestes : le premier dit ce qu'on perd, le second le fait ; s'en aller annule.
        anew = el('button', 'Recommencer', '', { type: 'button' });
        const calm = () => { anew.textContent = 'Recommencer'; said.textContent = text; };
        anew.addEventListener('click', () => {
          if (anew.textContent === 'Tout effacer') return career.fresh(), location.assign('?');
          anew.textContent = 'Tout effacer';
          said.textContent = 'Une carrière neuve : clefs, leçons et marques s’effacent, il ne reste qu’une bille par table. Les records restent.';
        });
        anew.addEventListener('blur', calm);
      }
    } else {
      const train = () => link(`S’entraîner ${learnt}/5`, `?descente&stage=${t.id}`);
      if (open) acts.append(link('Jouer', `?table=${t.id}`), train());
      else acts.append(...(met ? [train()] : []), link('Essayer une bille', `?table=${t.id}&essai`));
      if (!met) text = t.rang > ring ? `${t.text} Elle attend dans ${t.rang === 2 ? 'le deuxième' : 'le dernier'} cercle : encore ${many(CIRCLES[t.rang - 1] - keys, 'clef')}.` : `${t.text} Tombez-y en Descente pour vous y entraîner.`;
      else if (!won) text = `${t.text} ${open ? 'Son gardien tient encore.' : 'Battez son gardien en Descente : elle est à vous.'}`;
    }
    said.textContent = text;
    const sub = counter ? `${many(keys, 'clef')} sur ${OPENABLE.length}` : [t.sub, ...marks.map((k) => MARKS[k])].join(' · ');
    body.append(el('small', sub), said);
    {
      const book = el('button', 'Règles', '', { type: 'button' }), ball = el('i');
      book.addEventListener('click', () => rules.show(t.id));
      acts.append(book, ...(anew ? [anew] : []), ball);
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
    return Object.assign(row, { table: t, open, met, won, marks, name, acts });
  });
  // La Descente que l'on compose : son compte, et ce qu'on en fait.
  const tray = el('div', '', 'trajet'), count = el('p'), go = link('Partir', '?descente'), dice = el('button', 'Tirer au sort', '', { type: 'button' }), drop = el('button', 'Annuler', '', { type: 'button' });
  tray.append(count, go, dice, drop);
  dice.addEventListener('click', () => { chain = deal(may); rail.pluck(0.5, 700); thread(); });
  drop.addEventListener('click', leave);
  go.addEventListener('click', (e) => { if (!ready(chain, may.open)) return e.preventDefault(); career.data.route = chain; career.save(); });
  function compose() { chain = (career.data.route ?? []).reduce((c, id) => (c.includes(id) ? c : tie(c, id, may)), []); thread(); choose(1); }
  function leave() { chain = null; thread(); choose(0); }
  /** Enfile la table `id`, ou la retire ; puis redit l'itinéraire. */
  function thread(id = null) {
    if (id) { const was = chain; chain = tie(chain, id, may); if (chain !== was) rail.pluck(0.25 + 0.6 * (shown / rows.length), chain.length < was.length ? -380 : 520); }
    menu.classList.toggle('compose', !!chain);
    const base = chain?.filter(may.open) ?? [], prey = chain?.find((id) => !may.open(id));
    rows.forEach((r, i) => {
      const at = chain ? chain.indexOf(r.table.id) : -1;
      r.floor = !chain ? 0 : i ? at + 1 : 0;
      r.classList.toggle('pris', at >= 0 || (!!chain && !i));
      const full = r.met && (r.open ? chain?.length >= LONG : base.length >= LONG);
      r.put.textContent = !i ? 'Quitter la composition' : at >= 0 ? `Retirer de l’étage ${at + 2}` : !r.met ? 'Pas encore rencontrée' : full ? `${LONG} tables au plus` : r.open ? `En faire l’étage ${base.length + 2}` : prey ? 'En faire la proie, à sa place' : 'En faire la proie, tout en bas';
      r.put.setAttribute('aria-disabled', !!i && at < 0 && (!r.met || full));
    });
    if (!chain) return;
    const fit = ready(chain, may.open);
    count.textContent = !fit ? `Enfilez ${SHORT} tables ouvertes au moins, puis, si vous voulez, une proie : une table rencontrée, dont le gardien tient encore.` : prey ? `Le Comptoir, ${many(base.length, 'table')}, et ${named(prey)} pour proie.` : `Le Comptoir, puis ${many(base.length, 'table')}.`;
    go.href = `?descente&route=${chain.join()}`;
    go.setAttribute('aria-disabled', !fit);
  }
  // Mode léger : le choix vaut pour toutes les parties, jusqu'à ce qu'on en change.
  const foot = el('footer'), ease = el('button', '', 'leger', { type: 'button' }), why = el('small');
  let eased = frugal;
  const tell = (kept = true) => {
    ease.textContent = `Mode léger : ${eased ? 'oui' : 'non'}`;
    ease.setAttribute('aria-pressed', eased);
    why.textContent = !kept ? 'Ce navigateur ne retient pas les réglages.' : eased ? 'Moins de reflets, image plus fluide.' : 'Pour un téléphone, ou si l’image saccade.';
  };
  ease.addEventListener('click', () => { const kept = setFrugal(!eased); if (kept) eased = !eased; tell(kept); });
  tell();
  // Plein écran : proposé au doigt seulement, là où le navigateur le permet.
  const wide = el('button', '', 'leger', { type: 'button' });
  const say = () => { wide.textContent = `Plein écran : ${wanted() ? 'oui' : 'non'}`; wide.setAttribute('aria-pressed', wanted()); };
  wide.addEventListener('click', () => { setFull(!wanted()); say(); });
  say();
  foot.append(...(offered ? [wide] : []), ease, why, el('span', matchMedia('(hover: none)').matches ? 'Glissez pour changer d’étage · touchez la table pour son plan' : '↑ ↓ : changer d’étage · Entrée : jouer · R : règles · survolez la table pour son plan'));
  left.append(tray, foot);

  const well = new Puits(scene, rows.map((r) => ({ id: r.table.id, light: r.open ? 1 : r.met ? 0.62 : 0.34 })), async (id) => { const [plan, labels] = await Promise.all([planOf(id), tourOf(id)]); return { lines: releve(plan), shots: shots(plan, labels) }; });
  function choose(i, first = false) {
    const to = Math.max(0, Math.min(rows.length - 1, i));
    if (to === shown) return;
    const way = to > shown ? 1 : -1, row = rows[to];
    shown = to;
    rows.forEach((r, k) => { r.classList.toggle('vu', k === to); r.name.setAttribute('aria-expanded', k === to); r.querySelector('.fiche').inert = k !== to; });
    well.go(to, first);
    if (!first) { fall.go(); rail.pluck(way > 0 ? 0.45 : 0.95, 420 * way); if (way < 0) pull = 1; } // vers le haut, c'est un coup de lance-bille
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
  const rail = new Rail(), fall = new Roule(), g = string.getContext('2d');
  let o = null, pull = 0;
  objets().then((all) => { o = all; for (const r of rows) r.style.setProperty('--plaque', `url(${plaque(o, TEINTES[r.table.id][1])})`); });
  const fit = () => {
    const r = Math.min(2, devicePixelRatio), w = innerWidth, h = innerHeight;
    const tall = w / h < 1.1;
    rail.mm = tall ? 0.9 : 1.2;
    string.width = 110 * r; string.height = h * r;
    g.setTransform(r, 0, 0, r, 0, 0);
    rail.hang(tall ? 24 : 32, 0, h - LANCE * rail.mm - 16, tall ? 40 : 60);
    well.fit(w, h, tall);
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
    rail.update(dt);
    g.clearRect(0, 0, 110, innerHeight);
    if (!o) return;
    rail.back(g, '#b9b3a8', slid);
    const box = shaft.getBoundingClientRect();
    let goal = 0;
    rows.forEach((q, i) => {
      const b = q.name.getBoundingClientRect(), mid = b.top + b.height / 2, at = [rail.at(mid)[0] + (rail.mm > 1 ? 44 : 34), mid], here = i === shown;
      if (here) goal = mid;
      if (!b.height || mid < box.top || mid > box.bottom) return;
      g.globalAlpha = Math.min(1, (slid > 1 ? (mid - box.top) / 60 : 1), (slid < file.offsetHeight - box.height - 1 ? (box.bottom - mid) / 60 : 1));
      rail.arm(g, mid, at[0]);
      if (!chain) return lamp(g, o, at, here ? 9 : 7, q.won ? 1 : here ? 0.45 : q.open ? 0.22 : 0, PLASMA);
      if (!q.floor && i) return lamp(g, o, at, here ? 9 : 7, 0, PLASMA);
      lamp(g, o, at, 11, 1, PLASMA, String(q.floor + 1));
    });
    g.globalAlpha = 1;
    fall.update(dt, goal, rail.calm);
    pull *= Math.exp(-dt * 16);
    gate(g, o, [rail.at(goal)[0], goal], rail.mm);
    ball(g, o, [rail.at(fall.y)[0], fall.y], rail.mm);
    lance(g, o, rail.at(rail.span), pull, rail.mm);
    rail.front(g);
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
