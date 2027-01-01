// Afficheur à plasma : 160 × 32 points orange. Les petites animations viennent de la table (`SCENES`).
import { money } from './kit/game.js';
import { tinge } from './ui/outils.js';
import { SIZE, compteur } from './view/compteur.js';
import { wide } from './view/lettres.js';
import { Marquise } from './view/marquise.js';
export const COLS = 160, ROWS = 32;
export const W = '#fff', M = '#999', D = '#444';
/** Outils des animations : (g, t depuis le début). */
export const wave = (g, y, a, p, c) => { g.strokeStyle = c; g.beginPath(); for (let x = 0; x <= COLS; x += 2) g.lineTo(x, y + a * Math.sin(x * 0.13 + p)); g.stroke(); };
export const poly = (g, pts, fill, stroke) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (fill) { g.closePath(); g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.stroke(); } };
export const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
export const circle = (g, x, y, r, c) => { g.strokeStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); };
const SHARED = {
  jackpot: (g, t) => { for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2 + t * 1.6; g.fillStyle = i % 2 ? D : '#222'; g.beginPath(); g.moveTo(80, 16); g.lineTo(80 + 100 * Math.cos(a), 16 + 100 * Math.sin(a)); g.lineTo(80 + 100 * Math.cos(a + 0.2), 16 + 100 * Math.sin(a + 0.2)); g.fill(); } },
};

export class Dmd {
  constructor(box, theme, renderer, machine) {
    this.theme = theme;
    this.scenes = { ...SHARED, ...theme.SCENES };
    this.idle = Object.keys(theme.SCENES);
    this.box = box;
    this.canvas = box.querySelector('canvas');
    this.canvas.width = COLS;
    this.canvas.height = ROWS;
    this.g = this.canvas.getContext('2d', { willReadFrequently: true });
    this.house = theme.rails ? new Marquise(theme.HEX, COLS, ROWS) : null; // toutes, sauf le Comptoir
    this.machine = machine;
    if (this.house) { this.block = compteur(renderer); box.append(this.block.canvas); }
    this.key = '';
    this.last = 0;
    this.fit();
    addEventListener('resize', () => this.fit());
  }
  /** Un nombre entier de pixels par point : pas de moiré. */
  fit() {
    if (this.block) {
      const tall = innerWidth / innerHeight < 1.1, w = Math.round(Math.min(420, innerWidth * (tall ? 0.72 : 0.265)));
      this.box.style.setProperty('--large', `${w}px`); this.box.style.setProperty('--haut', `${Math.round((w * SIZE[1]) / SIZE[0])}px`);
      return this.block.size(w, Math.min(3, Math.max(2, devicePixelRatio)));
    }
    const want = Math.min(400, innerWidth * (innerWidth / innerHeight < 1.1 ? 0.7 : 0.25));
    const p = Math.max(2, Math.round((want * devicePixelRatio) / COLS)) / devicePixelRatio;
    this.canvas.style.width = `${COLS * p}px`;
    this.canvas.style.height = `${ROWS * p}px`;
    this.box.style.setProperty('--p', `${p}px`);
  }
  lines(game, now) {
    const m = game.message && now < game.message.until ? game.message : null;
    if (m) return [m.text, m.sub];
    if (!game.over) return [money(game.score), game.status()];
    const pages = [...this.theme.attract, ['APPUYEZ SUR ENTRÉE', 'TROIS BILLES'], ...(game.best ? [['MEILLEUR SCORE', money(game.best)]] : [])];
    return pages[Math.floor(now / 3.2) % pages.length];
  }
  /** La Descente enchaîne des tables sur le même écran : chacune y remet son afficheur. */
  dress() {
    const { box, block, theme } = this;
    if (box.dataset.ink === (block ? theme.id : '')) return;
    box.dataset.ink = block ? theme.id : ''; box.classList.toggle('meca', !!block); this.key = '';
    tinge(block ? theme.HEX.or ?? theme.HEX.creme : ''); this.fit(); Dmd.changed?.();
  }
  /** Le compteur : les tambours à chaque image, le verre dépoli trente fois par seconde. */
  print(game, wall) {
    const { house, block, theme: { HEX: hex } } = this, dt = Math.min(0.05, (wall - (this.was ?? wall)) / 1000), now = game.now; this.was = wall;
    block.wear(hex, hex[this.theme.rails.trim], this.machine.sky.texture); block.count(game.score, dt);
    if (wall - this.last >= 32) {
      this.last = wall;
      const scene = game.scene && now < game.scene.until ? game.scene : null, idle = game.over && !scene ? this.idle[Math.floor(now / 3.2) % this.idle.length] : null, { gauge } = game, text = this.lines(game, now), playing = !game.over && text[0] === money(game.score);
      const key = [this.theme.id, ...(playing ? [text[1]] : text), gauge?.map((q) => Math.round(q.k * 60))].join('|');
      if (scene || idle || key !== block.shown) {
        block.shown = scene || idle ? '' : key;
        const { g, canvas, texture } = block.slide, gold = hex.or ?? hex.creme, up = gauge ? 1.4 : 0;
        house.cut(canvas.width / COLS); g.fillStyle = hex.nuit; g.fillRect(0, 0, canvas.width, canvas.height);
        if (scene || idle) house.scene(g, (pen) => (scene ? this.scenes[scene.kind]?.(pen, now - scene.from) : this.scenes[idle](pen, now % 3.2)));
        const [one, ...more] = playing ? (text[1] ?? '').split(' · ') : [];
        if (playing && more.length && wide(text[1], 1) * 8 > COLS - 9) { house.say(g, one, 10.5 - up, 7.5, gold); house.say(g, more.join(' · '), 22 - up, 7.5, gold); } // trop long pour une ligne
        else if (playing) house.say(g, text[1] ?? '', 16 - up, 10, gold);
        else if (text[1]) { house.say(g, text[0], 11.5 - up, 11.5, hex.creme); house.say(g, text[1], 25.2 - up, 6.2, gold); } else house.say(g, text[0], 16 - up, 14, hex.creme);
        if (gauge) house.gauge(g, gauge);
        texture.needsUpdate = block.dirty = true;
      }
    }
    block.draw(!this.ready); this.ready = true;
  }
  draw(game, wall) {
    this.dress();
    if (this.block) return this.print(game, wall);
    if (wall - this.last < 32) return; // 30 images par seconde suffisent à un afficheur à points
    this.last = wall;
    const now = game.now, { g } = this;
    const scene = game.scene && now < game.scene.until ? game.scene : null;
    const idle = game.over && !scene ? this.idle[Math.floor(now / 3.2) % this.idle.length] : null;
    const text = this.lines(game, now);
    const gauge = game.gauge, key = text.join('|') + (gauge ? gauge.map((q) => Math.round(q.k * 60)).join() : '');
    if (!scene && !idle && key === this.key) return;
    this.key = scene || idle ? '' : key;
    g.fillStyle = '#000';
    g.fillRect(0, 0, COLS, ROWS);
    if (scene) this.scenes[scene.kind]?.(g, now - scene.from);
    else if (idle) this.scenes[idle](g, now % 3.2);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    const put = (t, y, size) => {
      const font = () => (g.font = `bold ${size}px "Arial Narrow", Arial, sans-serif`);
      font();
      while (g.measureText(t).width > COLS - 4 && size > 7) (size--, font());
      g.strokeStyle = '#000';
      g.lineWidth = 4;
      g.strokeText(t, COLS / 2, y);
      g.lineWidth = 1;
      g.fillStyle = '#fff';
      g.fillText(t, COLS / 2, y);
    };
    const up = gauge ? 1.5 : 0;
    text[1] ? (put(text[0], 11 - up, 18 - up), put(text[1], 26 - up, 9)) : put(text[0], 17 - up, 22);
    // Résistance de la fenêtre : trois segments, un par phase, qui fondent.
    if (gauge) {
      let x = 2;
      g.fillStyle = '#000'; g.fillRect(0, 29, COLS, 3);
      for (const { w, k } of gauge) {
        const long = Math.round(w * (COLS - 8));
        g.fillStyle = D; g.fillRect(x, 30, long, 2);
        g.fillStyle = W; g.fillRect(x, 30, Math.ceil(long * k), 2);
        x += long + 2;
      }
    }
    // Gris → plasma orange, en huit niveaux.
    const image = g.getImageData(0, 0, COLS, ROWS), d = image.data;
    for (let i = 0; i < d.length; i += 4) {
      const v = Math.round((d[i] / 255) * 7) / 7;
      d[i] = 34 + 221 * v;
      d[i + 1] = 15 + 143 * v;
      d[i + 2] = 5 + 40 * v * v;
    }
    g.putImageData(image, 0, 0);
  }
}
