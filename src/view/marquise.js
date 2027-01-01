// Ce que projette le verre dépoli du compteur (view/compteur.js). Les annonces sont dans
// nos lettres ; les petites scènes, tramées dans les encres de la table.
import { glyphs, wide } from './lettres.js';

const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: w === 160 })]; };
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

export class Marquise {
  constructor(hex, cols, rows) {
    Object.assign(this, { hex, cols, rows, u: 0 });
    [this.small, this.pen] = canvas(cols, rows);
    const [n, r, o] = [hex.nuit, hex.rouge, hex.or ?? hex.creme].map(rgb);
    this.ramp = Array.from({ length: 8 }, (_, i) => (i < 1 ? n : i < 4 ? mix(n, r, 0.08 + i * 0.15) : i < 6 ? r : o)); // gris de la scène → encre
  }
  /** La trame est dessinée une fois par taille d'écran. */
  cut(u) {
    if (this.u === u) return;
    this.u = u;
    const { hex, cols, rows } = this;
    let g; [this.mask, g] = canvas(cols * u, rows * u); g.fillStyle = hex.nuit; g.fillRect(0, 0, cols * u, rows * u); g.globalCompositeOperation = 'destination-out'; g.beginPath();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const a = (x + 0.5) * u, b = (y + 0.5) * u; g.moveTo(a + 0.44 * u, b); g.arc(a, b, 0.44 * u, 0, 7); } g.fill();
  }
  say(g, t, y, size, color) {
    const { u, cols, hex } = this, s = t.replace(/\s/g, ' '), h = Math.min(size, (cols - 9) / wide(s, 1)), put = (c, weight) => glyphs(g, s, (cols * u) / 2, y * u, h * u, c, { down: true, weight });
    put(hex.nuit, 0.24 + 2.6 / h); put(color, 0.2);
  }
  /** `paint` dessine la scène en gris, en 160 × 32 ; on la tire en couleurs. */
  scene(g, paint) {
    const { small, pen, cols, rows, u, ramp } = this;
    pen.fillStyle = '#000'; pen.fillRect(0, 0, cols, rows); paint(pen);
    const image = pen.getImageData(0, 0, cols, rows), d = image.data;
    for (let i = 0; i < d.length; i += 4) { const c = ramp[Math.round((d[i] / 255) * 7)]; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; }
    pen.putImageData(image, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(small, 0, 0, cols * u, rows * u); g.drawImage(this.mask, 0, 0);
  }
  gauge(g, list) {
    const { u, cols, rows, hex } = this; let x = 3;
    for (const { w, k } of list) { const long = w * (cols - 10); g.fillStyle = '#ffffff30'; g.fillRect(x * u, (rows - 2.4) * u, long * u, 1.8 * u); g.fillStyle = hex.rouge; g.fillRect(x * u, (rows - 2.4) * u, long * k * u, 1.8 * u); x += long + 2; }
  }
}
