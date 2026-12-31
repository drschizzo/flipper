// Le fil à plomb : toute l'interface de jeu tient sur une corde, au bord gauche de l'écran. Elle tremble là où la bille cogne.
// Chaque étape est une perle ; seule celle à faire est écrite. La mission se déplie quelques secondes quand elle change.
import { SEALS, millions } from '../kit/game.js';
import { BONE, PLASMA, phrase } from './outils.js';
import { Corde, bead, plumb } from './corde.js';

const X = 30, WIDE = 216, OPEN = 3.6; // (px) (px) (s)
const FONT = '"Avenir Next", "Segoe UI", "Helvetica Neue", sans-serif';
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
    Object.assign(this, { canvas, above, g: canvas.getContext('2d'), corde: new Corde(), key: null, openUntil: 0, open: 0, beads: [], lit: 0, flash: [], t: 0, ball: '', floor: 0, was: 'jeu' });
    this.fit();
    addEventListener('resize', () => this.fit());
  }
  fit() {
    const r = Math.min(2, devicePixelRatio), top = this.above.getBoundingClientRect().bottom + 6;
    this.wide = innerWidth / innerHeight > 1.02;
    this.canvas.hidden = !this.wide;
    this.canvas.width = 270 * r; this.canvas.height = innerHeight * r;
    this.canvas.style.height = `${innerHeight}px`;
    this.g.setTransform(r, 0, 0, r, 0, 0);
    this.corde.hang(X, top, innerHeight - top - 62);
  }
  /** Un choc sur la table : la corde le reçoit à la même hauteur que lui. */
  feel(e) {
    const hard = e.type === 'bumper' ? 2.4 : e.type === 'sling' ? 2 : e.type === 'shove' ? 4 : e.type === 'kick' ? 2.6 : e.type === 'hit' ? (e.strength ?? 0) - 0.7 : e.type === 'coil' ? 0.5 : 0;
    if (hard <= 0) return;
    const at = Math.max(0.06, Math.min(0.97, 1 - (e.y ?? 0.2) / 1.35));
    this.corde.pluck(at, (e.x > 0.28 ? -1 : 1) * Math.min(4, hard) * 190);
  }
  /** Déplie la mission un moment. */
  show(time = OPEN) { this.openUntil = this.t + time; }
  draw(game, play, dt) {
    if (!this.wide) return;
    const { g, corde } = this, now = (this.t += dt), s = strand(game), H = innerHeight;
    // En chute, rien ne tire plus sur le fil ; en remontée, il pèse.
    corde.g = play.state === 'plonge' ? -0.35 : play.state === 'monte' ? 2.4 : 1;
    if (this.was !== play.state) { this.was = play.state; corde.pluck(0.8, 900, 700); }
    corde.update(dt);
    if (s && s.key !== this.key) (this.key = s.key), s.key && (this.show(), corde.pluck(0.2, 420));
    this.open = ease(this.open, now < this.openUntil || game.offer ? 1 : 0, dt, 7);
    g.clearRect(0, 0, 270, H);
    const open = this.open, top = 26 + 58 * open, gap = 21 + 21 * open;
    // La corde ; sa partie allumée, depuis le plomb, est la jauge du tir offert.
    g.lineJoin = 'round';
    g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.45)'; corde.trace(g);
    g.lineWidth = 1.1; g.strokeStyle = 'rgba(226,216,196,.72)'; corde.trace(g);
    const was = this.lit;
    this.lit = ease(this.lit, s?.charge ?? 0, dt, 6);
    if (was > 0.8 && (s?.charge ?? 0) < 0.3) (this.flash.push(now), (this.lit = 0), corde.pluck(0.5, 700)); // tir offert : l'éclair remonte
    if (this.lit > 0.01) {
      g.save();
      g.shadowColor = PLASMA; g.shadowBlur = 9; g.lineWidth = 2; g.strokeStyle = PLASMA;
      corde.trace(g, corde.span * (1 - this.lit), corde.span);
      g.restore();
    }
    this.flash = this.flash.filter((t) => now - t < 0.7);
    for (const t of this.flash) { const k = 1 - (now - t) / 0.6; g.save(); g.lineWidth = 3; g.strokeStyle = '#fff3d6'; g.shadowColor = PLASMA; g.shadowBlur = 16; corde.trace(g, Math.max(0, corde.span * k), Math.min(corde.span, corde.span * (k + 0.16))); g.restore(); }
    if (s) this.strand(g, s, open, top, gap, now, dt);
    this.foot(g, game, play);
  }
  text(g, lines, x, y, size, color, weight = 500, lead = 1.22) {
    g.font = `${weight} ${size}px ${FONT}`;
    g.fillStyle = color;
    g.shadowColor = 'rgba(0,0,0,.95)'; g.shadowBlur = 5;
    lines.forEach((l, i) => { g.fillText(l, x, y + i * size * lead); g.fillText(l, x, y + i * size * lead); });
    g.shadowBlur = 0;
  }
  strand(g, s, open, top, gap, now, dt) {
    const { corde } = this, x = X + 18, y0 = corde.y;
    const read = Math.max(0, open * 2 - 1); // les textes s'effacent avant que les perles ne se resserrent
    if (read > 0.02 && (s.title || s.tag)) {
      g.globalAlpha = read;
      this.text(g, [s.tag], x, y0 + 20, 12, PLASMA, 600);
      g.font = `600 19px ${FONT}`;
      this.text(g, s.title ? wrap(g, s.title, WIDE).slice(0, 2) : [], x, y0 + 41, 19, '#fff7e6', 600, 1.1);
      g.globalAlpha = 1;
    }
    let y = top + (open > 0.02 && s.title.length > 24 ? 16 * open : 0);
    s.beads.forEach((b, i) => {
      const o = (this.beads[i] ??= { k: 0, y, past: b.past });
      if (b.past && !o.past) (this.ring = { i, at: now }), corde.pluck(o.y / corde.span, 650);
      o.past = b.past;
      o.k = ease(o.k, b.k, dt);
      o.y = ease(o.y, y, dt, 14);
      const at = corde.at(o.y), r = b.now ? 6 : 4.2;
      if (b.now) { g.save(); g.shadowColor = PLASMA; g.shadowBlur = 10 + 5 * Math.sin(now * 4); bead(g, at, r, o.k, PLASMA); g.restore(); } else bead(g, at, r, b.past ? 1 : o.k, b.past ? '#b99a63' : 'rgba(226,216,196,.8)');
      if (this.ring?.i === i && now - this.ring.at < 0.8) { const k = (now - this.ring.at) / 0.8; g.globalAlpha = 1 - k; g.lineWidth = 2; g.strokeStyle = '#fff3d6'; g.beginPath(); g.arc(...at, 6 + 34 * k, 0, 7); g.stroke(); g.globalAlpha = 1; }
      const seen = b.now ? 1 : read;
      if (seen > 0.02) {
        g.globalAlpha = seen * (b.past ? 0.5 : 1);
        g.font = `${b.now ? 600 : 500} ${b.now ? 15 : 14}px ${FONT}`;
        const extra = [b.count, b.time ? `${b.time} s` : ''].filter(Boolean).join('  '), lines = wrap(g, b.text, WIDE), size = b.now ? 15 : 14;
        this.text(g, lines, x, at[1] + 5, size, b.now ? '#fff7e6' : BONE, b.now ? 600 : 500);
        if (extra) this.text(g, [extra], x, at[1] + 5 + lines.length * size * 1.22, b.now ? 15 : 13, PLASMA, 700);
        g.globalAlpha = 1;
        y += (lines.length - 1 + (extra ? 1 : 0)) * size * 1.2 * seen;
      }
      y += gap;
    });
    this.beads.length = s.beads.length;
    // Ce qui passe : une surprise, une mission. Une perle bleue, plus bas.
    this.guest = ease(this.guest ?? 0, s.twist ? 1 : 0, dt, 8);
    if (s.twist) this.last = s.twist;
    if (this.guest > 0.02 && this.last) {
      const t = this.last, at = corde.at(y + 26), size = 14;
      g.globalAlpha = this.guest;
      bead(g, at, 5.4, t.k, '#8fd0ff');
      g.font = `600 ${size}px ${FONT}`;
      const lines = wrap(g, t.text, WIDE);
      this.text(g, lines, x, at[1] + 5, size, '#dff1ff', 600);
      this.text(g, [[t.count, t.time ? `${t.time} s` : ''].filter(Boolean).join('  ')], x, at[1] + 5 + lines.length * size * 1.22, 14, '#8fd0ff', 700);
      g.globalAlpha = 1;
    }
    const note = [s.note, s.foot].filter(Boolean);
    if (note.length && (read > 0.02 || s.foot)) {
      g.globalAlpha = s.foot ? 0.85 : read * 0.85;
      g.font = `500 12.5px ${FONT}`;
      this.text(g, note.flatMap((n) => wrap(g, n, WIDE - 16)), x, corde.at(y + 84)[1], 12.5, '#c9bfa9', 500, 1.3);
      g.globalAlpha = 1;
    }
  }
  /** Au bout : les billes qui restent, enfilées, et le plomb, gravé de l'étage. */
  foot(g, game, play) {
    const { corde } = this, end = corde.at(corde.span), up = corde.at(corde.span - 16), lean = -Math.atan2(end[0] - up[0], end[1] - up[1]);
    // Dans la Descente, la bourse passe de table en table. Une bille gagnée descend le long du fil et rejoint les autres.
    const purse = play.state === 'monte' ? null : play.purse, left = game.over ? 0 : purse ? purse.n - 1 : Math.max(0, 3 - game.ball) + (game.extra ?? 0), slot = (i) => corde.span - 14 - 13 * i;
    if (purse && purse.won > (this.won ?? 0)) (this.slide = this.t), corde.pluck(0.35, 900);
    this.won = purse?.won ?? 0;
    for (let i = 0; i < Math.min(5, left); i++) {
      const drop = i === left - 1 ? Math.min(1, (this.t - (this.slide ?? -9)) / 0.7) ** 2 : 1, [x, y] = corde.at(slot(i) - (1 - drop) * corde.span * 0.6), m = g.createRadialGradient(x - 1.8, y - 2, 0.4, x, y, 5.4);
      m.addColorStop(0, '#fff'); m.addColorStop(0.35, '#aeb4ba'); m.addColorStop(1, '#23272b');
      g.fillStyle = m; g.beginPath(); g.arc(x, y, 5.2, 0, 7); g.fill();
    }
    // La suivante, creuse, se remplit avec les points faits ici.
    const goal = purse && !purse.free ? game.goal ?? null : null;
    if (goal !== null) {
      const at = corde.at(slot(left) - 8), k = Math.max(0, Math.min(1, game.gain / goal));
      g.save();
      g.fillStyle = '#0b0c0e'; g.beginPath(); g.arc(...at, 7.5, 0, 7); g.fill();
      g.beginPath(); g.arc(...at, 6.4, 0, 7); g.clip();
      g.fillStyle = PLASMA; g.fillRect(at[0] - 7, at[1] + 6.4 - 12.8 * k, 14, 13);
      g.restore();
      g.lineWidth = 1.4; g.strokeStyle = BONE; g.beginPath(); g.arc(...at, 6.8, 0, 7); g.stroke();
      this.text(g, [millions(game.lacks)], at[0] + 16, at[1] + 5, 13, game.bout ? PLASMA : BONE, 600);
    }
    plumb(g, end, 13, lean);
    if (play.entries?.length || game.nested) {
      const floor = String((play.depth ?? 0) + 1);
      this.text(g, [`Étage ${floor}`], end[0] + 22, end[1] + 21, 13, BONE, 600);
    }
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
