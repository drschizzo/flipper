// Le fil du jeu : toute l'interface tient sur un rail de fils, au bord gauche de l'écran, laqué comme ceux de la table. Il vibre là où
// la bille cogne. Chaque étape est un voyant, allumé quand elle est faite ; seule celle à faire est écrite. En bas, les billes qui restent
// attendent sur le lance-bille, que l'on voit se tirer. La mission se déplie quelques secondes quand elle change.
import { SEALS, millions } from '../kit/game.js';
import { BONE, PLASMA, phrase } from './outils.js';
import { objets } from './objets.js';
import { BALL, LANCE, Rail, Roule, ball, lamp, lance } from './rail.js';
import { TEINTES } from './teintes.js';

const X = 28, LAMP = 60, TEXT = 78, WIDE = 198, OPEN = 3.6; // (px) (px) (s)
const TITLE = 'Salon, "Avenir Next", sans-serif', FONT = '"Avenir Next", "Segoe UI", "Helvetica Neue", sans-serif';
const ease = (v, goal, dt, k = 9) => v + (goal - v) * (1 - Math.exp(-dt * k));
const wrap = (g, text, wide) => { const out = ['']; for (const w of text.split(' ')) { const l = out.at(-1), t = l ? `${l} ${w}` : w; g.measureText(t).width > wide && l ? out.push(w) : (out[out.length - 1] = t); } return out; };

/** Ce que le fil montre : { key, tag, title, beads: [{ text, count, time, k, now, past }], charge, twist, note }. */
export function strand(game) {
  if (game.over) return null;
  const q = game.quest;
  if (q && (game.nested || q.charge === null)) return {
    key: `${q.act}|${q.title}`, tag: phrase(q.act), title: phrase(q.title), charge: q.charge, note: q.hint ? phrase(q.hint) : '', foot: q.exit ? `Pour rouvrir la porte : ${phrase(q.exit)}` : q.foot,
    beads: q.steps.map((s) => ({ text: phrase(s.text), count: s.need > 1 && !s.past ? `${s.done}/${s.need}` : '', time: s.time, k: s.past ? 1 : s.need > 1 ? s.done / s.need : 0, now: s.now, past: s.past })),
    twist: q.twist && { text: phrase(q.twist.text), count: q.twist.need > 1 ? `${q.twist.count}/${q.twist.need}` : '', time: q.twist.left, k: q.twist.count / q.twist.need },
  };
  const { ledger } = game.rules;
  if (!ledger) return { key: '', tag: '', title: '', charge: null, beads: [], twist: null, note: '' };
  const m = game.mode, final = m?.final, left = m && Number.isFinite(m.until) ? Math.max(0, Math.ceil(m.until - game.now)) : 0;
  return {
    key: `${game.seals.size}|${game.mystery}`, tag: 'Six sceaux, puis le final', title: '', charge: null, note: game.mystery ? `Mystère allumé : ${phrase(game.rules.labels[ledger.hole][0])}` : '',
    beads: SEALS.map((k) => { const [a, b] = game.sealOf(k); return { text: phrase(ledger.names[k]), count: b > 1 ? `${Math.min(a, b)}/${b}` : '', time: 0, k: a / b, past: a >= b, now: false }; }),
    twist: m && !final ? { text: phrase(m.goal), count: `${m.count}/${m.need}`, time: left, k: m.count / m.need } : null,
  };
}

export class Fil {
  constructor(canvas, above) {
    Object.assign(this, { canvas, above, g: canvas.getContext('2d'), rail: new Rail(0.95), o: null, fall: new Roule(), key: null, openUntil: 0, open: 0, beads: [], lit: 0, flash: [], t: 0, ball: '', floor: 0, was: 'jeu' });
    objets().then((o) => (this.o = o));
    for (const w of [500, 700]) document.fonts.load(`${w} 15px Salon`);
    this.fit();
    addEventListener('resize', () => this.fit());
  }
  fit() {
    const r = Math.min(2, devicePixelRatio), top = this.above.getBoundingClientRect().bottom + 6;
    this.wide = innerWidth / innerHeight > 1.02;
    this.canvas.hidden = !this.wide;
    this.canvas.width = 290 * r; this.canvas.height = innerHeight * r;
    this.canvas.style.height = `${innerHeight}px`;
    this.g.setTransform(r, 0, 0, r, 0, 0);
    this.rail.hang(X, top, innerHeight - top - LANCE * this.rail.mm - 14);
  }
  /** Un choc sur la table : le rail le reçoit à la même hauteur que lui. */
  feel(e) {
    const hard = e.type === 'bumper' ? 2.4 : e.type === 'sling' ? 2 : e.type === 'shove' ? 4 : e.type === 'kick' ? 2.6 : e.type === 'hit' ? (e.strength ?? 0) - 0.7 : e.type === 'coil' ? 0.5 : 0;
    if (hard <= 0) return;
    const at = Math.max(0.06, Math.min(0.97, 1 - (e.y ?? 0.2) / 1.35));
    this.rail.pluck(at, (e.x > 0.28 ? -1 : 1) * Math.min(4, hard) * 190);
  }
  /** Déplie la mission un moment. */
  show(time = OPEN) { this.openUntil = this.t + time; }
  draw(game, play, dt, id) {
    if (!this.wide || !this.o) return;
    const { g, rail, o } = this, now = (this.t += dt), s = play.run || game.moment ? null : strand(game), H = innerHeight;
    if (this.was !== play.state) { this.was = play.state; rail.pluck(0.8, 900); }
    rail.update(dt);
    if (s && s.key !== this.key) (this.key = s.key), s.key && (this.show(), rail.pluck(0.2, 420));
    this.open = ease(this.open, now < this.openUntil ? 1 : 0, dt, 7);
    g.clearRect(0, 0, 290, H);
    const open = this.open, top = 26 + 58 * open, gap = 24 + 18 * open;
    // Le rail ; la lumière qui y monte, depuis le lance-bille, est la jauge du tir offert.
    rail.back(g, (TEINTES[id] ?? TEINTES.comptoir)[0]);
    const was = this.lit;
    this.lit = ease(this.lit, s?.charge ?? 0, dt, 6);
    if (was > 0.8 && (s?.charge ?? 0) < 0.3) (this.flash.push(now), (this.lit = 0), rail.pluck(0.5, 700)); // tir offert : l'éclair remonte
    if (this.lit > 0.01) this.beam(g, rail.span * (1 - this.lit), rail.span, PLASMA, 0.8);
    this.flash = this.flash.filter((t) => now - t < 0.7);
    for (const t of this.flash) { const k = 1 - (now - t) / 0.6; this.beam(g, Math.max(0, rail.span * k), Math.min(rail.span, rail.span * (k + 0.16)), '#fff3d6', 1); }
    if (s) this.strand(g, s, open, top, gap, now, dt);
    this.foot(g, game, play, dt);
    rail.front(g);
  }
  /** De la lumière dans le rail, de `a` à `b` px du haut. */
  beam(g, a, b, color, alpha) {
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = alpha; g.shadowColor = color; g.shadowBlur = 12; g.lineWidth = 3; g.lineCap = 'round'; g.strokeStyle = color; g.beginPath();
    for (let s = a; s <= b; s += 8) g.lineTo(...this.rail.at(s));
    g.stroke(); g.restore();
  }
  text(g, lines, x, y, size, color, weight = 500, lead = 1.22, font = FONT) {
    g.font = `${weight} ${size}px ${font}`;
    g.fillStyle = color;
    g.shadowColor = 'rgba(0,0,0,.95)'; g.shadowBlur = 5;
    lines.forEach((l, i) => { g.fillText(l, x, y + i * size * lead); g.fillText(l, x, y + i * size * lead); });
    g.shadowBlur = 0;
  }
  strand(g, s, open, top, gap, now, dt) {
    const { rail, o: objs } = this, x = TEXT, y0 = rail.y, at = (s) => { const q = rail.at(s); return [q[0] + LAMP - X, q[1]]; };
    const read = Math.max(0, open * 2 - 1); // les textes s'effacent avant que les perles ne se resserrent
    if (read > 0.02 && (s.title || s.tag)) {
      g.globalAlpha = read;
      this.text(g, [s.tag], x, y0 + 20, 12, PLASMA, 600);
      g.font = `700 16px ${TITLE}`;
      const title = s.title ? wrap(g, s.title, WIDE).slice(0, 2) : [];
      this.tall = title.length > 1;
      this.text(g, title, x, y0 + 41, 16, '#fff7e6', 700, 1.25, TITLE);
      g.globalAlpha = 1;
    }
    let y = top + (open > 0.02 && this.tall ? 18 * open : 0);
    s.beads.forEach((b, i) => {
      const o = (this.beads[i] ??= { k: 0, y, past: b.past });
      if (b.past && !o.past) (this.ring = { i, at: now }), rail.pluck(o.y / rail.span, 650);
      o.past = b.past;
      o.k = ease(o.k, b.k, dt);
      o.y = ease(o.y, y, dt, 14);
      const p = at(o.y);
      // Comme sur un plateau : allumé, c'est fait ; celui qui clignote est à faire.
      rail.arm(g, p[1], p[0]);
      lamp(g, objs, p, b.now ? 9 : 7.5, b.past ? 0.9 : b.now ? 0.5 + 0.45 * Math.sin(now * 5) : 0.45 * o.k, PLASMA);
      if (this.ring?.i === i && now - this.ring.at < 0.8) { const k = (now - this.ring.at) / 0.8; g.globalAlpha = 1 - k; g.lineWidth = 2; g.strokeStyle = '#fff3d6'; g.beginPath(); g.arc(...p, 8 + 32 * k, 0, 7); g.stroke(); g.globalAlpha = 1; }
      const seen = b.now ? 1 : read;
      if (seen > 0.02) {
        g.globalAlpha = seen * (b.past ? 0.5 : 1);
        g.font = `${b.now ? 600 : 500} ${b.now ? 15 : 14}px ${FONT}`;
        const extra = [b.count, b.time ? `${b.time} s` : ''].filter(Boolean).join('  '), lines = wrap(g, b.text, WIDE), size = b.now ? 15 : 14;
        this.text(g, lines, x, p[1] + 5, size, b.now ? '#fff7e6' : BONE, b.now ? 600 : 500);
        if (extra) this.text(g, [extra], x, p[1] + 5 + lines.length * size * 1.22, b.now ? 15 : 13, PLASMA, 700);
        g.globalAlpha = 1;
        y += (lines.length - 1 + (extra ? 1 : 0)) * size * 1.2 * seen;
      }
      y += gap;
    });
    this.beads.length = s.beads.length;
    // Ce qui passe : une surprise, une mission. Un voyant bleu, plus bas.
    this.guest = ease(this.guest ?? 0, s.twist ? 1 : 0, dt, 8);
    if (s.twist) this.last = s.twist;
    if (this.guest > 0.02 && this.last) {
      const t = this.last, p = at(y + 26), size = 14;
      g.globalAlpha = this.guest;
      rail.arm(g, p[1], p[0]);
      lamp(g, objs, p, 8.5, 0.35 + 0.6 * t.k, '#5fb4ff');
      g.font = `600 ${size}px ${FONT}`;
      const lines = wrap(g, t.text, WIDE);
      this.text(g, lines, x, p[1] + 5, size, '#dff1ff', 600);
      this.text(g, [[t.count, t.time ? `${t.time} s` : ''].filter(Boolean).join('  ')], x, p[1] + 5 + lines.length * size * 1.22, 14, '#8fd0ff', 700);
      g.globalAlpha = 1;
    }
    const note = [s.note, s.foot].filter(Boolean);
    if (note.length && (read > 0.02 || s.foot)) {
      g.globalAlpha = s.foot ? 0.85 : read * 0.85;
      g.font = `500 12.5px ${FONT}`;
      this.text(g, note.flatMap((n) => wrap(g, n, WIDE - 16)), x, rail.y + y + 84, 12.5, '#c9bfa9', 500, 1.3);
      g.globalAlpha = 1;
    }
  }
  /** Au bout : les billes qui restent, posées sur le lance-bille ; à côté, l'étage. */
  foot(g, game, play, dt) {
    const { rail, o, fall } = this, pull = game.table.plunger?.pull ?? 0;
    this.pull = pull ? pull : ease(this.pull ?? 0, 0, dt, 40);
    if (this.cocked > 0.25 && !pull) rail.pluck(0.95, 1100 * this.cocked);
    this.cocked = pull;
    const { mm } = rail, sink = 20 * mm * this.pull, end = rail.at(rail.span);
    // Dans la Descente, la bourse passe de table en table. Une bille gagnée roule le long du rail et rejoint les autres.
    const purse = play.state === 'monte' ? null : play.purse, left = game.over ? 0 : purse ? purse.n - 1 : Math.max(0, 3 - game.ball) + (game.extra ?? 0), slot = (i) => rail.span - mm * BALL * (1 + 2 * i) + sink;
    if (purse && purse.won > (this.won ?? 0)) (fall.y = 0), (fall.v = 0), fall.go(), rail.pluck(0.35, 900);
    this.won = purse?.won ?? 0;
    lance(g, o, end, this.pull, mm);
    const n = Math.min(5, left);
    fall.update(dt, slot(n - 1), rail.calm);
    for (let i = 0; i < n; i++) { const s = i === n - 1 ? fall.y : slot(i), q = rail.at(s); ball(g, o, [q[0], rail.y + s], mm); }
    // La suivante : un voyant qui s'éclaire avec les points faits ici.
    const goal = purse && !purse.free ? game.goal ?? null : null;
    if (goal !== null) {
      const at = [rail.at(slot(n))[0] + LAMP - X, rail.y + slot(n)], k = Math.max(0, Math.min(1, game.gain / goal));
      rail.arm(g, at[1], at[0]);
      lamp(g, o, at, 8.5, k, PLASMA);
      this.text(g, [millions(game.lacks)], TEXT, at[1] + 5, 13, game.bout ? PLASMA : BONE, 600);
    }
    if (play.entries?.length || game.nested) this.text(g, [`Étage ${(play.depth ?? 0) + 1}`], end[0] + 24, end[1] + LANCE * mm - 7, 13, BONE, 700, 1.22, TITLE);
  }
}

/** Le seuil d'une table : la réponse de chaque batteur, écrite à son pied. Pâle tant qu'elle ne compte pas encore. */
export class Seuil {
  constructor(left, right) { Object.assign(this, { nodes: [left, right], on: null }); }
  draw(play, game, camera, V) {
    const on = play.state === 'seuil';
    if (on !== this.on) (this.on = on), this.nodes.forEach((n) => (n.hidden = !on));
    if (!on) return;
    const pair = game.world.flippers.filter((f) => !f.pz && f.py < 0.3).sort((a, b) => a.px - b.px);
    this.nodes.forEach((n, i) => {
      const f = pair.at(-i), p = V(f.px, f.py - 0.045, 0.02).project(camera);
      n.classList.toggle('pret', play.t >= 0.6);
      n.style.transform = `translate(${((p.x + 1) / 2) * innerWidth}px, ${Math.min(innerHeight - 44, ((1 - p.y) / 2) * innerHeight)}px) translate(${i ? '-60%' : '-40%'}, 0)`;
    });
  }
}

/** Le verdict de l'aide au tir, écrit au pied du batteur : de combien, et dans quel sens. */
export class Verdict {
  constructor(node) { Object.assign(this, { node, seen: null }); }
  draw(coach, game, camera, V) {
    const v = game.over || game.learnt ? null : coach?.verdict ?? null;
    if (v !== this.seen) {
      this.seen = v;
      this.node.hidden = !v;
      if (v) (this.node.textContent = v.off ? `${v.off < 0 ? 'Trop tôt' : 'Trop tard'} · ${Math.max(1, Math.abs(v.off))} ms` : 'Juste'), (this.node.dataset.juste = !v.off);
    }
    if (!v) return;
    const p = V(v.x, v.y - 0.03, 0.02).project(camera);
    this.node.style.transform = `translate(${((p.x + 1) / 2) * innerWidth}px, ${Math.min(innerHeight - 34, ((1 - p.y) / 2) * innerHeight)}px) translate(-50%, 0)`;
  }
}
