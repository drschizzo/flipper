// Afficheur à plasma : 160 × 32 points orange. Les petites animations viennent de la table (`SCENES`).
import { money } from './kit/game.js';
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
  constructor(box, theme) {
    this.theme = theme;
    this.scenes = { ...SHARED, ...theme.SCENES };
    this.idle = Object.keys(theme.SCENES);
    this.box = box;
    this.canvas = box.querySelector('canvas');
    this.canvas.width = COLS;
    this.canvas.height = ROWS;
    this.g = this.canvas.getContext('2d', { willReadFrequently: true });
    this.key = '';
    this.last = 0;
    this.fit();
    addEventListener('resize', () => this.fit());
  }
  /** Un nombre entier de pixels par point : pas de moiré. */
  fit() {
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
  draw(game, wall) {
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
