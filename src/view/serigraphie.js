// L'imprimeur de la maison. Un plateau est du bois nu et cinq encres, une passe par encre, jamais un dégradé.
// On dessine une fois, en couleurs d'encre ; chaque passe ne garde que la sienne et réserve le reste, comme un écran de soie.
// Les encres se calent mal d'un cheveu : ce liseré de bois fait la différence entre un imprimé et une image.
import { Draw } from './draw.js';
import { glyphs } from './lettres.js';

const P = CanvasRenderingContext2D.prototype, real = (k) => Object.getOwnPropertyDescriptor(P, k).set;
const dice = (seed) => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

/** Un dessin qui ne prend que l'encre `ink` : les aplats des autres réservent, leurs traits passent par-dessus. */
function screen(d, ink) {
  const { g } = d, stack = []; let fill = null, stroke = null;
  Object.defineProperty(g, 'fillStyle', { get: () => fill, set: (v) => (fill = v) });
  Object.defineProperty(g, 'strokeStyle', { get: () => stroke, set: (v) => (stroke = v) });
  g.save = () => { stack.push([fill, stroke]); P.save.call(g); };
  g.restore = () => { if (stack.length) [fill, stroke] = stack.pop(); P.restore.call(g); };
  for (const [name, key] of [['fill', 'fillStyle'], ['fillRect', 'fillStyle'], ['stroke', 'strokeStyle'], ['strokeRect', 'strokeStyle']]) g[name] = (...a) => {
    const c = key === 'fillStyle' ? fill : stroke;
    g.globalCompositeOperation = c === ink ? 'source-over' : 'destination-out';
    real(key).call(g, '#000'); P[name].apply(g, a);
  };
  return d;
}
/** Érable du plateau : fil dans la longueur, lames à peine visibles. */
export function maple(g, w, h, seed = 5, [r, v, b] = [216, 176, 122]) {
  const q = dice(seed);
  g.fillStyle = `rgb(${r},${v},${b})`; g.fillRect(0, 0, w, h);
  const n = 7;
  for (let i = 0; i < n; i++) { const k = (q() - 0.5) * 26; g.fillStyle = k > 0 ? `rgba(255,232,190,${k / 110})` : `rgba(96,52,16,${-k / 110})`; g.fillRect((i * w) / n, 0, w / n, h); }
  for (let i = 0; i < w * 1.5; i++) {
    const x = q() * w, y = q() * h, l = h * (0.05 + 0.3 * q()), a = q(), bend = (q() - 0.5) * w * 0.006;
    g.strokeStyle = a < 0.7 ? `rgba(120,70,26,${0.03 + 0.09 * q()})` : `rgba(255,236,200,${0.04 + 0.1 * q()})`; g.lineWidth = w * (0.0002 + 0.0009 * q() * q());
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + bend, y + l / 2, x, y + l); g.stroke();
  }
}
/**
 * Tire une planche. `inks` : { nom: { hex, lays, off: [mm, mm] } } dans l'ordre des passes ; `paint(d)` dessine en noms d'encre
 * (tout autre nom laisse le bois). `lays` : ce que l'encre couvre, de 0 à 1. Rend une toile.
 */
export function pull({ inks, paint, height = 4096, seed = 1831, ground = maple }) {
  const base = new Draw({ height }), out = base.canvas, w = out.width, h = out.height, g = out.getContext('2d'), mm = h / 1225, q = dice(seed);
  g.setTransform(1, 0, 0, 1, 0, 0);
  ground(g, w, h);
  // L'encre ne se pose jamais tout à fait plate : un nuage de manques, le même pour toutes les passes.
  const dust = Object.assign(document.createElement('canvas'), { width: 512, height: 512 }), dg = dust.getContext('2d');
  for (let i = 0; i < 5200; i++) { dg.fillStyle = `rgba(0,0,0,${0.05 + 0.3 * q() ** 3})`; dg.beginPath(); dg.ellipse(q() * 512, q() * 512, 0.3 + 1.1 * q(), 0.3 + 2.6 * q() * q(), 0, 0, 7); dg.fill(); }
  for (const [name, { hex, lays = 0.95, off = [0, 0] }] of Object.entries(inks)) {
    const d = screen(new Draw({ height }), name); d.say = (...a) => glyphs(d.g, ...a);
    paint(d);
    const p = d.canvas, c = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d');
    c.drawImage(p, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = hex; c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'destination-out'; c.fillStyle = c.createPattern(dust, 'repeat'); c.globalAlpha = 0.55; c.save(); c.scale(mm * 0.55, mm * 0.55); c.fillRect(0, 0, w, h); c.restore();
    // L'encre a une épaisseur : un filet clair en haut de chaque aplat, sombre en bas.
    g.globalAlpha = 0.28; g.globalCompositeOperation = 'multiply'; g.drawImage(c.canvas, off[0] * mm, (off[1] + 0.28) * mm);
    g.globalAlpha = lays; g.globalCompositeOperation = 'source-over'; g.drawImage(c.canvas, off[0] * mm, off[1] * mm);
    p.width = c.canvas.width = 0; // vingt mégaoctets rendus à chaque passe
  }
  g.globalAlpha = 1;
  return out;
}
